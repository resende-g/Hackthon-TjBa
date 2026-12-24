import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { criarApp } from './app.js';
import { criarGemini } from './gemini.js';

const env = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(env)) process.loadEnvFile(env);

const { GEMINI_API_KEY, GEMINI_MODEL, PORT = 3000, TRUST_PROXY = 0 } = process.env;
if (!GEMINI_API_KEY) {
  console.error('Falta a GEMINI_API_KEY. Copie .env.example para .env e preencha a chave.');
  process.exit(1);
}

const app = criarApp({
  gerarResposta: criarGemini({ apiKey: GEMINI_API_KEY, model: GEMINI_MODEL || undefined }),
  trustProxy: Number(TRUST_PROXY),
});

app.listen(PORT, (erro) => {
  if (erro) throw erro;
  console.log(`Esperança no ar: http://localhost:${PORT}`);
});
