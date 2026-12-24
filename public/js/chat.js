import { marked } from '/vendor/marked.js';
import DOMPurify from '/vendor/purify.js';
import { criarLeitor, criarOuvinte } from './voz.js';
import { descobrirCidade } from './cidade.js';

const $ = (id) => document.getElementById(id);
const mensagens = $('mensagens');
const sugestoes = $('sugestoes');
const formulario = $('formulario');
const entrada = $('entrada');
const microfone = $('microfone');
const enviar = $('enviar');
const leitura = $('leitura');
const aviso = $('aviso');

const BOAS_VINDAS = 'Olá! Eu sou a **Esperança**. Conte seu problema com suas palavras e eu mostro onde resolver na Bahia.';
const EXEMPLOS = ['Minha conta de luz veio muito alta', 'Comprei e veio com defeito', 'Briga com o vizinho', 'Fui demitido e não recebi'];

const historico = [];
let cidade = null;
let ocupado = false;
let encerrada = false;

DOMPurify.addHook('afterSanitizeAttributes', (elemento) => {
  if (elemento.tagName === 'A') {
    elemento.target = '_blank';
    elemento.rel = 'noopener noreferrer';
  }
});

const leitor = criarLeitor();
const ouvinte = criarOuvinte({
  aoOuvir: (texto) => {
    entrada.value = texto;
    perguntar();
  },
  aoMudar: (ouvindo) => {
    microfone.classList.toggle('ouvindo', ouvindo);
    microfone.setAttribute('aria-pressed', ouvindo);
    microfone.setAttribute('aria-label', ouvindo ? 'Parar de ouvir' : 'Falar');
    if (ouvindo) aviso.textContent = 'Estou ouvindo...';
    else if (aviso.textContent === 'Estou ouvindo...') aviso.textContent = '';
  },
  aoFalhar: (texto) => {
    aviso.textContent = texto;
  },
});

function mostrarMensagem(autor, texto) {
  const balao = document.createElement('div');
  balao.className = `balao balao-${autor}`;
  if (autor === 'usuario') {
    balao.textContent = texto;
  } else {
    balao.innerHTML = DOMPurify.sanitize(marked.parse(texto, { breaks: true }), { FORBID_TAGS: ['img', 'style', 'form'] });
    leitor.ler(balao.textContent);
  }
  mensagens.append(balao);
  balao.scrollIntoView({ block: autor === 'usuario' ? 'end' : 'nearest' });
  return balao;
}

function mostrarDigitando() {
  const balao = document.createElement('div');
  balao.className = 'balao balao-esperanca digitando';
  balao.innerHTML = '<span class="so-leitor">Esperança está escrevendo</span><i></i><i></i><i></i>';
  mensagens.append(balao);
  balao.scrollIntoView({ block: 'nearest' });
  return balao;
}

function travar(valor) {
  ocupado = valor;
  enviar.disabled = valor;
  microfone.disabled = valor;
  mensagens.setAttribute('aria-busy', valor);
}

function ajustarAltura() {
  entrada.style.height = 'auto';
  const bordas = entrada.offsetHeight - entrada.clientHeight;
  entrada.style.height = `${entrada.scrollHeight + bordas}px`;
}

function encerrar(motivo) {
  encerrada = true;
  if (motivo === 'limite') {
    aviso.textContent = 'Esta conversa chegou ao limite de mensagens. Você pode começar outra.';
  }
  formulario.hidden = true;
  $('fim').hidden = false;
  mensagens.lastElementChild.scrollIntoView({ block: 'nearest' });
  $('nova').focus({ preventScroll: true });
}

async function perguntar() {
  const texto = entrada.value.trim();
  if (!texto || ocupado || encerrada) return;

  leitor.calar();
  ouvinte?.parar();
  aviso.textContent = '';
  sugestoes.hidden = true;
  entrada.value = '';
  ajustarAltura();

  const balao = mostrarMensagem('usuario', texto);
  const digitando = mostrarDigitando();
  travar(true);

  try {
    const pergunta = { autor: 'usuario', texto };
    const resposta = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mensagens: [...historico, pergunta], cidade }),
    });
    const dados = await resposta.json().catch(() => ({}));
    if (!resposta.ok) throw new Error(dados.erro ?? 'Não consegui responder agora. Tente de novo em instantes.');

    historico.push(pergunta, { autor: 'esperanca', texto: dados.texto });
    digitando.remove();
    mostrarMensagem('esperanca', dados.texto);
    if (dados.encerramento) encerrar(dados.encerramento);
  } catch (erro) {
    // A pergunta volta para o campo, e o histórico fica como estava.
    digitando.remove();
    balao.remove();
    entrada.value = texto;
    ajustarAltura();
    aviso.textContent = erro instanceof TypeError ? 'Sem conexão. Confira a internet e tente de novo.' : erro.message;
  } finally {
    travar(false);
    // No celular, focar o campo abriria o teclado por cima da resposta.
    if (!encerrada && matchMedia('(hover: hover)').matches) entrada.focus();
  }
}

function baixarConversa() {
  const linhas = historico.map(({ autor, texto }) => `${autor === 'usuario' ? 'Você' : 'Esperança'}: ${texto}`);
  const cabecalho = `Conversa com a Esperança, ${new Date().toLocaleString('pt-BR')}`;
  const url = URL.createObjectURL(new Blob([[cabecalho, ...linhas].join('\n\n')], { type: 'text/plain;charset=utf-8' }));
  Object.assign(document.createElement('a'), { href: url, download: 'conversa-esperanca.txt' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function criarSugestao(texto, aoClicar) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.textContent = texto;
  botao.addEventListener('click', () => aoClicar(botao));
  sugestoes.append(botao);
}

async function usarLocalizacao(botao) {
  botao.disabled = true;
  botao.textContent = 'Procurando sua cidade...';
  try {
    cidade = await descobrirCidade();
    botao.textContent = `Você está em ${cidade}`;
  } catch (erro) {
    botao.remove();
    aviso.textContent = erro.message;
  }
}

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  perguntar();
});
entrada.addEventListener('input', ajustarAltura);
entrada.addEventListener('keydown', (evento) => {
  if (evento.key === 'Enter' && !evento.shiftKey && !evento.isComposing) {
    evento.preventDefault();
    perguntar();
  }
});
leitura.addEventListener('click', () => {
  leitura.setAttribute('aria-pressed', leitor.alternar());
});
$('nova').addEventListener('click', () => location.replace('/chat.html'));
$('baixar').addEventListener('click', baixarConversa);

if (!leitor.disponivel) leitura.hidden = true;
if (ouvinte) microfone.addEventListener('click', ouvinte.alternar);
else microfone.hidden = true;

mostrarMensagem('esperanca', BOAS_VINDAS);
for (const exemplo of EXEMPLOS) {
  criarSugestao(exemplo, () => {
    entrada.value = exemplo;
    perguntar();
  });
}
if (navigator.geolocation) criarSugestao('Usar minha localização', usarLocalizacao);

if (location.hash === '#voz') {
  if (ouvinte) ouvinte.alternar();
  else aviso.textContent = 'Este navegador não entende voz. Escreva seu problema aqui embaixo.';
}
