import { fileURLToPath } from 'node:url';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { canais, montarInstrucao, separarEncerramento } from './prompt.js';

export const MAX_PERGUNTAS = 15;
const MAX_CARACTERES = { usuario: 2000, esperanca: 8000 };
const CIDADE_VALIDA = /^[\p{L}][\p{L}\s'’-]{1,59}$/u;

const caminho = (relativo) => fileURLToPath(new URL(relativo, import.meta.url));

// Devolve a mensagem de erro, ou null se o pedido estiver certo.
export function validarPedido({ mensagens, cidade } = {}) {
  if (!Array.isArray(mensagens) || mensagens.length === 0) return 'Envie pelo menos uma mensagem.';
  if (mensagens.length > MAX_PERGUNTAS * 2 - 1) return 'Esta conversa chegou ao limite. Comece uma nova.';
  // A conversa começa e termina com o usuário, e os autores se alternam.
  if (mensagens.length % 2 === 0) return 'A última mensagem precisa ser do usuário.';
  for (const [i, mensagem] of mensagens.entries()) {
    const autor = i % 2 === 0 ? 'usuario' : 'esperanca';
    if (mensagem?.autor !== autor) return 'A ordem das mensagens está errada.';
    if (typeof mensagem.texto !== 'string' || !mensagem.texto.trim()) return 'Há uma mensagem vazia.';
    if (mensagem.texto.length > MAX_CARACTERES[autor]) {
      return `Mensagem muito longa. Use até ${MAX_CARACTERES[autor]} caracteres.`;
    }
  }
  // A cidade entra na instrução do modelo, então só passa o que parece nome de cidade.
  if (cidade != null && !(typeof cidade === 'string' && CIDADE_VALIDA.test(cidade))) return 'Cidade inválida.';
  return null;
}

export function criarApp({ gerarResposta, trustProxy = 0, limitePorMinuto = 12 }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', trustProxy);

  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    });
    next();
  });

  app.use(express.static(caminho('../public'), { extensions: ['html'] }));
  app.get('/vendor/marked.js', (req, res) => res.sendFile(caminho('../node_modules/marked/lib/marked.esm.js')));
  app.get('/vendor/purify.js', (req, res) =>
    res.type('js').sendFile(caminho('../node_modules/dompurify/dist/purify.es.mjs')),
  );

  app.get('/api/canais', (req, res) => res.json(canais));

  const limitador = rateLimit({
    windowMs: 60_000,
    limit: limitePorMinuto,
    standardHeaders: true,
    legacyHeaders: false,
    message: { erro: 'Muitas mensagens em pouco tempo. Espere um minuto e tente de novo.' },
  });

  app.post('/api/chat', limitador, express.json({ limit: '200kb' }), async (req, res) => {
    const erro = validarPedido(req.body);
    if (erro) return res.status(400).json({ erro });

    const { mensagens, cidade } = req.body;
    try {
      const resposta = await gerarResposta({ instrucao: montarInstrucao(cidade), mensagens });
      const { texto, encerramento } = separarEncerramento(resposta);
      if (!texto) throw new Error('O modelo devolveu uma resposta vazia.');

      const perguntas = (mensagens.length + 1) / 2;
      res.json({ texto, encerramento: encerramento ?? (perguntas >= MAX_PERGUNTAS ? 'limite' : null) });
    } catch (falha) {
      // O conteúdo da conversa nunca vai para o log, só o erro.
      console.error('Falha no /api/chat:', falha.name, falha.message);
      const lotado = falha.status === 429 || falha.status === 503;
      res.status(lotado ? 503 : 502).json({
        erro: lotado
          ? 'Tem muita gente falando comigo agora. Tente de novo em um minuto.'
          : 'Não consegui responder agora. Tente de novo em instantes.',
      });
    }
  });

  // JSON malformado ou grande demais.
  app.use((falha, req, res, next) => {
    if (res.headersSent) return next(falha);
    res.status(falha.status ?? 500).json({ erro: 'Não entendi o pedido.' });
  });

  return app;
}
