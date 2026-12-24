// server.js - VERSÃO FINAL COM ORDEM LÓGICA CORRETA

const express = require('express');
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// =======================================================
// 1. CONFIGURAÇÃO E INICIALIZAÇÃO PRIMEIRO
// =======================================================

// Inicializa o Express
const app = express();

// Verifica a API Key e inicializa o Google AI
// ISSO DEVE ACONTECER ANTES DE QUALQUER ROTA SER DEFINIDA
if (!process.env.GEMINI_API_KEY) {
    throw new Error('A variável de ambiente GEMINI_API_KEY não foi definida.');
}
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// =======================================================
// 2. CONFIGURAÇÃO DE MIDDLEWARE
// =======================================================

// Habilita o servidor a receber e enviar JSON
app.use(express.json());

// Serve os arquivos estáticos (HTML, CSS, JS) do diretório atual
app.use(express.static('.'));

// =======================================================
// 3. DEFINIÇÃO DAS ROTAS DA API
// =======================================================

// A rota da API para o chat
app.post('/api/chat', async (req, res) => {
    try {
        const { history, systemInstruction } = req.body;

        if (!history || history.length === 0) {
            return res.status(400).json({ error: "O histórico da conversa está vazio." });
        }

        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash", // Nome do modelo estável e atual
            systemInstruction: systemInstruction,
        });

        const chat = model.startChat({ history: history.slice(0, -1) });
        const lastUserMessage = history[history.length - 1].parts[0].text;
        
        const result = await chat.sendMessage(lastUserMessage);
        const response = result.response;
        const text = response.text();

        res.json({ text });

    } catch (error) {
        console.error("Erro detalhado no endpoint /api/chat:", error);
        res.status(500).json({ error: "Ocorreu um erro no servidor ao processar a mensagem." });
    }
});

// =======================================================
// 4. INICIAR O SERVIDOR
// =======================================================

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando. Acesse http://localhost:${PORT}`);
});