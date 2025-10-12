README: Esperança - Chatbot de Justiça Multiportas
1. Visão Geral
O projeto Esperança é um Chatbot de Inteligência Artificial (IA) desenvolvido para atuar como assistente virtual de serviços públicos, inicialmente focado na Bahia. Sua missão é traduzir direitos e mostrar os passos claros para resolver problemas de forma acessível para todos.
O objetivo central é a redução da sobrecarga do sistema judiciário e a orientação do cidadão sobre as diversas formas de resolução de conflitos (Justiça Multiportas), que incluem meios autocompositivos (conciliação e mediação), órgãos administrativos e canais digitais, para além do ajuizamento de ações judiciais.
O projeto visa solucionar o problema da linguagem complexa, a dificuldade no acesso à informação e a falta de acessibilidade que separam o cidadão da Justiça.
1.1. Contexto e Impacto
O desenvolvimento do Esperança está alinhado com o Desafio 1 do Hackathon+ TJBA Nº 01/2025, que busca soluções para a dificuldade do cidadão em ter acesso a todas as formas de justiça.
O Brasil é um país com alta litigiosidade (39 milhões de novos processos registrados em 2024 e 93,8 milhões em estoque), e o Judiciário consome R$ 132,8 bilhões anualmente (equivalente a 1,2% do PIB). Soluções como o Esperança são urgentes.
O nome "Esperança" inspira-se sutilmente na história de Esperança Garcia, a escrava que escreveu uma petição.
2. Funcionalidades Chave
1. Tradução de Direitos e Passos Claros: Traduz informações complexas sobre direitos e mostra o caminho acessível para resolver problemas.
2. Busca e Diagnóstico Simplificado: Utiliza uma Pergunta Central clara ("Qual é o seu problema?") e um campo de busca simplificado por palavras-chave (ex: "luz", "dívida", "vizinho").
3. Mapeamento de Soluções (Multiportas): Direciona o usuário para o canal mais adequado, utilizando um banco de dados atualizado com agências reguladoras, câmaras de mediação e arbitragem.
4. Acessibilidade Ampliada: Inclui navegação por voz e Libras (Língua Brasileira de Sinais). O sistema de Libras utiliza um avatar tridimensional que traduz o conteúdo. O design incorpora um Botão de Áudio para ouvir o texto.
5. Pedagogia do Diálogo: A interação evita jargões jurídicos (estilo "bancário") e adota perguntas de problematização ("O que você já fez para tentar resolver?") para envolver o usuário e guiar o encaminhamento.
6. Dados Jurídicos (Potencial Futuro): Previsão de integração com dados processuais públicos, possivelmente utilizando a API Pública do Datajud para acesso a metadados de processos judiciais de todo o Brasil ou prototipação de buscas de precedentes jurídicos com IA (usando o Gemini).
3. Arquitetura e Tecnologia
O projeto segue uma abordagem de AI-Driven Development (Desenvolvimento Orientado por IA), utilizando a metodologia PREVICE (Planejamento, Revisão, Execução, Validação e Confirmação).
Componente
Tecnologia/Conceito
Detalhes
IA (NLP/Geração)
Google Gemini API
Serviço baseado em nuvem para respostas inteligentes e conversacionais.
Desenvolvimento/Frontend
Next.js / TypeScript
Framework React para construir aplicações web rápidas e escaláveis. O projeto no ambiente de desenvolvimento Lovable utiliza TypeScript (extensão .tsx).
Protótipo Rápido
Lovable / Vibe Coding
Ferramenta utilizada para prototipação de alta fidelidade e aceleração do desenvolvimento.
Banco de Dados/Backend
Supabase
Backend como serviço (Baas) usado para autenticação e dados na prototipagem.
Arquitetura
Camada de Abstração e MOC (Mock Data)
Estrutura essencial para todas as chamadas de API, permitindo alternar facilmente entre dados fictícios (MOC) — utilizados para prototipar sem integrar ao backend real — e o backend real.
Design/UX
Acessibilidade, Alto Contraste
Prioriza clareza e legibilidade (corpo do texto em sans-serif). Inspiração visual sutil em "papel antigo" ou "pergaminho" para títulos (fonte serif como Merriweather ou Lora).
Acessibilidade
VLibras (Potencial)
O VLibras é um software público brasileiro que traduz conteúdos em português para Libras através de um avatar 3D, sendo uma solução de código aberto.
4. Requisitos de Segurança e Conformidade (Compliance)
O projeto, especialmente por lidar com acesso à justiça e dados de cidadãos, deve aderir a rigorosos padrões de segurança e conformidade:
4.1. Lei Geral de Proteção de Dados (LGPD)
A organização deve identificar e atender aos requisitos relativos à preservação da privacidade e proteção de Dados Pessoais (DP).
• É crucial o tratamento seguro de dados pessoais sensíveis.
• O agente de tratamento (setor público) deve fornecer informações claras, precisas e facilmente acessíveis sobre o tratamento dos dados, em conformidade com os princípios da transparência e do livre acesso.
• É garantido o direito de o titular solicitar acesso a informações sobre o tratamento de seus dados pessoais.
4.2. Lei de Acesso à Informação (LAI)
O Estado tem o dever de garantir o direito de acesso à informação, que deve ser franqueada de forma transparente, clara e em linguagem de fácil compreensão. As informações devem ser disponibilizadas mediante procedimentos objetivos e ágeis.
4.3. Normas de Segurança (ISO/IEC 27001 e 27002)
As regras para o desenvolvimento seguro de software e sistemas devem ser aplicadas.
• Codificação Segura (8.28): Princípios de codificação segura devem ser aplicados para reduzir vulnerabilidades. É proibido o uso de senhas no código-fonte e de técnicas de design inseguras.
• Gestão de Configuração (8.9): As configurações de segurança de hardware, software e redes devem ser estabelecidas, documentadas e monitoradas.
• Segregação de Ambientes (8.31): Ambientes de desenvolvimento, testes e produção devem ser separados e protegidos para evitar o comprometimento do ambiente de produção.
• Controle de Acesso ao Código-Fonte (8.4): O acesso deve ser gerido de forma adequada para evitar a introdução de funcionalidades não autorizadas.
• Proteção de Propriedade Intelectual (5.32): Deve-se utilizar software adquirido apenas de fontes conhecidas e confiáveis.
5. Instalação e Execução
O projeto é baseado em tecnologias web modernas (Next.js/TypeScript).
1. Ferramentas: O desenvolvimento inicial foi realizado usando a ferramenta de AI Coding Lovable.
2. Exportação: Após a prototipação e validação, o projeto deve ser exportado para um repositório Git (ex: GitHub), garantindo o versionamento de código e a independência do ambiente de prototipação.
3. Configuração de Backend: A integração com o backend real (Supabase, ou outro) deve ser feita somente após a validação do protótipo, aproveitando a Camada de Abstração previamente construída para alternar as requisições de MOC para o backend de forma segura.
