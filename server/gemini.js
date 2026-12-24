import { GoogleGenAI } from '@google/genai';

const TEMPO_LIMITE_MS = 30_000;

export function criarGemini({ apiKey, model = 'gemini-3.8-flash' }) {
  const ai = new GoogleGenAI({ apiKey });

  return async function gerarResposta({ instrucao, mensagens }) {
    const resposta = await ai.models.generateContent({
      model,
      contents: mensagens.map(({ autor, texto }) => ({
        role: autor === 'usuario' ? 'user' : 'model',
        parts: [{ text: texto }],
      })),
      config: {
        systemInstruction: instrucao,
        abortSignal: AbortSignal.timeout(TEMPO_LIMITE_MS),
      },
    });
    return resposta.text ?? '';
  };
}
