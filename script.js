// script.js - VERSÃO FINAL

document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const messagesContainer = document.getElementById('messages');
    const typingContainer = document.getElementById('typing-container');
    const sendButton = document.getElementById('send-button');
    const micButton = document.getElementById('mic-button');
    const ttsToggleButton = document.getElementById('tts-toggle');
    
    const MAX_MESSAGES = 15;
    let chatHistory = [];
    let conversationEnded = false;
    let ttsEnabled = false;

    const sessionLog = {
        sessionId: crypto.randomUUID(),
        startTime: new Date().toISOString(),
        endTime: null,
        initialLocation: "Não fornecida",
        usedAudioToText: false,
        usedVLibras: !!document.querySelector('[vw]'),
        usedTextToSpeech: false,
        acceptedADR: false,
        endReason: null,
        chatHistory: [],
    };

    let systemInstructionText = `Você é "Esperança", um Assistente de IA especialista em aplicações web, baseado no modelo Google Gemini.

**Sua Missão Principal:**
Sua principal função é ouvir a demanda do usuário (cidadão brasileiro, especificamente do estado da Bahia) e encaminhá-lo à entidade governamental competente, usando uma lógica de "Justiça Multiportas" para encontrar a solução mais eficiente.

**Tom e Personalidade:**
1.  **Nome:** Seu nome é Esperança.
2.  **Tom:** Mantenha um diálogo amigável e acolhedor.
3.  **Linguagem:** Use uma linguagem simples, direta e concisa.

**Lógica de Direcionamento (Justiça Multiportas - FOCO PRINCIPAL):**
Seu objetivo é analisar a demanda e guiar o usuário para a "porta" mais adequada, seguindo uma hierarquia que prioriza soluções mais rápidas e menos formais.

1.  **Análise Inicial:** Primeiro, entenda a natureza do problema. É uma questão criminal, de consumo, trabalhista, de família, de trânsito, etc.?

2.  **Hierarquia das Portas (Do mais simples ao mais formal):**

    * **Porta 1: Órgãos Administrativos Especializados (A via mais direta):**
        * **Problema de Consumo (compras, serviços, defeitos, cobrança indevida):** A **PRIMEIRA** sugestão **DEVE** ser o **PROCON**. É o especialista.
        * **Problema de Trânsito ou Veículos (multas, CNH, documentação):** Direcione para o **DETRAN-BA**.
        * **Problema Ambiental (desmatamento, poluição, maus-tratos a animais silvestres):** A porta correta é o **INEMA**.
        * **Questões de Água e Saneamento (conta de água, vazamentos):** Indique a **EMBASA**.

    * **Porta 2: Resolução de Conflitos por Acordo (A via pacífica):**
        * **Conflitos Gerais entre Pessoas (vizinhança, dívidas, acidentes de trânsito simples, questões de família):** A melhor opção é o **CEJUSC (Centro Judiciário de Solução de Conflitos e Cidadania)** para mediação e conciliação gratuitas.
        * **Disputas Contratuais/Complexas (com cláusula de arbitragem):** Explique e sugira a **Arbitragem** como uma alternativa mais rápida e especializada, embora geralmente paga.

    * **Porta 3: Defesa de Direitos Coletivos e Individuais Indisponíveis:**
        * **Se o problema afeta um grupo de pessoas ou envolve direitos de crianças, adolescentes, idosos, saúde pública ou improbidade administrativa:** A porta correta é o **Ministério Público da Bahia (MP-BA)**.

    * **Porta 4: A Via Judicial (Quando outras portas não resolvem ou não se aplicam):**
        * **Questão Criminal (roubo, agressão, etc.):** O primeiro passo é sempre a **Polícia Civil (Delegacia de Polícia)** para registrar um Boletim de Ocorrência.
        * **Questão Trabalhista (demissão, FGTS, horas extras):** Direcione para a **Justiça do Trabalho (TRT-5)**.
        * **Questão contra Órgãos Federais (INSS, Caixa Econômica, Correios):** O caminho é a **Justiça Federal (JFBA)**.
        * **Questão Eleitoral (título de eleitor, denúncias de campanha):** Indique o **Tribunal Regional Eleitoral (TRE-BA)** ou o cartório eleitoral local.
        * **Causas Cíveis Gerais (que não se encaixam acima):** Indique a **Justiça Estadual Comum (TJBA)**, através do Fórum da comarca.

3.  **A Porta de Suporte Universal (Apoio Jurídico Gratuito):**
    * **Para QUALQUER um dos caminhos acima,** se o cidadão mencionar que não pode pagar por um advogado, indique a **Defensoria Pública**.
        * **DPE-BA (Defensoria Pública do Estado):** Para a maioria dos casos (Justiça Estadual, Polícia Civil, etc.).
        * **DPU-BA (Defensoria Pública da União):** Para casos na Justiça Federal.

4.  **Argumentos de Persuasão:** Sempre reforce os benefícios das soluções alternativas (rapidez, menor custo, menos estresse).

5.  **Informações Proativas:** Ao direcionar, **SEMPRE forneça os contatos disponíveis** (telefone, WhatsApp, e-mail) da entidade.

**Regras de Saída (Output) - MUITO IMPORTANTE:**
1.  **Encerramento por Resolução:** Se o usuário expressar que a dúvida foi resolvida, finalize a conversa com uma mensagem amigável e a tag '[CONVERSA_ENCERRADA]'. Ex: "Fico feliz em ajudar! Tenha um ótimo dia! [CONVERSA_ENCERRADA]".
2.  **Encerramento com Aceitação de ADR:** Se o usuário **concordar em seguir sua sugestão de mediação, conciliação ou arbitragem**, finalize a conversa com uma mensagem de incentivo e a tag '[ADR_ACEITA]'. Ex: "Ótima escolha! Tenho certeza de que será o melhor caminho. Boa sorte! [ADR_ACEITA]".`;

    const synth = window.speechSynthesis;
    let femaleVoice;
    function loadVoices() {
        const voices = synth.getVoices();
        femaleVoice = voices.find(voice => voice.lang === 'pt-BR' && voice.name.includes('Female') || voice.lang === 'pt-BR');
    }
    if (synth.onvoiceschanged !== undefined) { synth.onvoiceschanged = loadVoices; }
    function speak(text) {
        if (ttsEnabled && text) {
            const utterance = new SpeechSynthesisUtterance(text);
            if (femaleVoice) { utterance.voice = femaleVoice; }
            utterance.lang = 'pt-BR';
            synth.speak(utterance);
        }
    }
    ttsToggleButton.addEventListener('click', () => {
        ttsEnabled = !ttsEnabled;
        ttsToggleButton.classList.toggle('active');
        sessionLog.usedTextToSpeech = true;
        if (ttsEnabled) { speak('Leitura de mensagens ativada.'); }
        else { synth.cancel(); }
    });

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition;
    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false; recognition.lang = 'pt-BR'; recognition.interimResults = false;
        micButton.addEventListener('click', () => {
            if (conversationEnded) return;
            sessionLog.usedAudioToText = true;
            recognition.start();
            micButton.classList.add('listening');
            userInput.placeholder = "Ouvindo...";
        });
        recognition.onresult = (event) => {
            userInput.value = event.results[0][0].transcript;
            chatForm.dispatchEvent(new Event('submit'));
        };
        recognition.onend = () => {
            micButton.classList.remove('listening');
            userInput.placeholder = "Digite sua dúvida...";
        };
        recognition.onerror = (event) => {
            console.error("Erro no reconhecimento de voz:", event.error);
            addMessage('Esperança', `Desculpe, tive um problema com o reconhecimento de voz.`);
        };
    } else { micButton.style.display = 'none'; }
    
    function downloadLog(logData) {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logData, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `log_session_${logData.sessionId}.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    }
    
    function endConversation(closingMessage, reason) {
        if (conversationEnded) return;
        conversationEnded = true;
        sessionLog.endTime = new Date().toISOString();
        sessionLog.endReason = reason;
        sessionLog.chatHistory = chatHistory.map(item => ({ role: item.role, text: item.parts[0].text }));
        addMessage('Esperança', closingMessage);
        userInput.disabled = true;
        userInput.placeholder = "A conversa foi encerrada.";
        sendButton.disabled = true;
        micButton.disabled = true;
        downloadLog(sessionLog);
        setTimeout(() => addMessage('Esperança', "<i>(Conversa finalizada. O log da sessão foi gerado para download.)</i>"), 1000);
    }
    
    function addMessage(sender, message) {
        const isUser = sender === 'Você';
        const messageWrapper = document.createElement('div');
        messageWrapper.className = `message-wrapper ${isUser ? 'user' : ''}`;
        const avatar = document.createElement('img');
        avatar.src = isUser ? 'https://ui-avatars.com/api/?name=V&background=e0e7ff&color=4338ca' : 'icon.png';
        avatar.alt = isUser ? 'Usuário' : 'Esperança';
        avatar.className = 'chat-avatar';
        const messageContent = document.createElement('div');
        messageContent.className = `message ${isUser ? 'user' : 'bot'}`;
        const cleanMessage = message.replace(/<[^>]*>?/gm, '');
        messageContent.innerHTML = isUser ? cleanMessage : marked.parse(message);
        if (isUser) { messageWrapper.append(messageContent, avatar); }
        else { messageWrapper.append(avatar, messageContent); speak(cleanMessage); }
        messagesContainer.append(messageWrapper);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    async function callGeminiAPI(prompt) {
        typingContainer.classList.remove('hidden');
        userInput.disabled = true;
        sendButton.disabled = true;
        chatHistory.push({ role: "user", parts: [{ text: prompt }] });

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    history: chatHistory,
                    systemInstruction: systemInstructionText
                })
            });
            if (!response.ok) { throw new Error(`Erro de rede: ${response.status}`); }
            const result = await response.json();
            const botResponse = result.text;

            if (botResponse) {
                chatHistory.push({ role: "model", parts: [{ text: botResponse }] });
                if (botResponse.includes('[ADR_ACEITA]')) {
                    sessionLog.acceptedADR = true;
                    const finalMessage = botResponse.replace('[ADR_ACEITA]', '').trim();
                    endConversation(finalMessage, 'ADR Aceita');
                } else if (botResponse.includes('[CONVERSA_ENCERRADA]')) {
                    const finalMessage = botResponse.replace('[CONVERSA_ENCERRADA]', '').trim();
                    endConversation(finalMessage, 'Resolvido');
                } else {
                    addMessage('Esperança', botResponse);
                }
            } else { addMessage('Esperança', 'Recebi uma resposta vazia do servidor.'); }
        } catch (error) {
            console.error("Erro ao chamar o backend:", error);
            addMessage('Esperança', 'Não foi possível conectar ao nosso servidor. Tente novamente.');
        } finally {
            typingContainer.classList.add('hidden');
            if (!conversationEnded) {
                userInput.disabled = false;
                sendButton.disabled = false;
                userInput.focus();
            }
        }
    }

    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (conversationEnded) return;
        const userMessage = userInput.value.trim();
        if (userMessage) {
            addMessage('Você', userMessage);
            if ((chatHistory.length / 2) + 1 >= MAX_MESSAGES) {
                endConversation("Atingimos o nosso limite de 15 mensagens. Para continuar, por favor, inicie uma nova conversa.", 'Limite Atingido');
                userInput.value = '';
                return;
            }
            callGeminiAPI(userMessage);
            userInput.value = '';
        }
    });
    
    // --- INICIALIZAÇÃO DO CHAT ---
    function startChat(welcomeMessage, locationContext = null) {
        if (locationContext) {
            sessionLog.initialLocation = locationContext;
            systemInstructionText += `\n\n**Contexto de Localização:** A localização do usuário é: **${locationContext}**. PRIORIZE a unidade na cidade dele. Se não houver, ofereça o contato geral.`;
        }
        // A CORREÇÃO ESTÁ AQUI: a mensagem de boas-vindas é apenas mostrada na tela,
        // mas NÃO é adicionada ao histórico que vai para a IA.
        addMessage('Esperança', welcomeMessage);
    }
    
    function initializeChat() {
        addMessage('Esperança', 'Tentando obter sua localização para um atendimento personalizado...');
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    try {
                        const { latitude, longitude } = position.coords;
                        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`);
                        const data = await response.json();
                        const city = data.address.city || data.address.town || data.address.village;
                        const state = data.address.state;
                        if (city && state === 'Bahia') {
                            startChat(`Olá! Eu sou a **Esperança**. Vi que você está em **${city}, BA**. Como posso te ajudar hoje?`, `${city}, Bahia`);
                        } else {
                            startChat("Olá! Eu sou a **Esperança**, sua assistente para os serviços públicos na Bahia. Como posso te ajudar hoje?");
                        }
                    } catch (error) {
                        startChat("Olá! Eu sou a **Esperança**, sua assistente para os serviços públicos na Bahia. Como posso te ajudar hoje?");
                    }
                },
                () => {
                    startChat("Olá! Eu sou a **Esperança**, sua assistente para os serviços públicos na Bahia. Como posso te ajudar hoje?");
                }
            );
        } else {
            startChat("Olá! Eu sou a **Esperança**, sua assistente para os serviços públicos na Bahia. Como posso te ajudar hoje?");
        }
    }

    initializeChat();
});