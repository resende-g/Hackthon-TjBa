export function criarLeitor() {
  const sintese = window.speechSynthesis;
  let ativo = false;

  const ler = (texto) => {
    if (!ativo || !texto) return;
    const fala = new SpeechSynthesisUtterance(texto);
    fala.lang = 'pt-BR';
    // As vozes carregam depois da página, então a escolha é feita a cada fala.
    const voz = sintese.getVoices().find(({ lang }) => lang.replace('_', '-') === 'pt-BR');
    if (voz) fala.voice = voz;
    sintese.speak(fala);
  };
  const calar = () => sintese?.cancel();

  return {
    disponivel: Boolean(sintese),
    ler,
    calar,
    alternar() {
      ativo = !ativo;
      if (ativo) ler('Vou ler as respostas em voz alta.');
      else calar();
      return ativo;
    },
  };
}

const FALHAS = {
  'not-allowed': 'O microfone está bloqueado. Libere o acesso no navegador ou escreva seu problema.',
  'audio-capture': 'Não encontrei um microfone. Escreva seu problema aqui embaixo.',
  'no-speech': 'Não ouvi nada. Toque no microfone e fale de novo.',
};

// Devolve null quando o navegador não reconhece voz.
export function criarOuvinte({ aoOuvir, aoMudar, aoFalhar }) {
  const Reconhecimento = window.SpeechRecognition ?? window.webkitSpeechRecognition;
  if (!Reconhecimento) return null;

  const reconhecimento = new Reconhecimento();
  reconhecimento.lang = 'pt-BR';
  let ouvindo = false;
  const mudar = (valor) => {
    ouvindo = valor;
    aoMudar(valor);
  };

  reconhecimento.onresult = ({ results }) => aoOuvir(results[0][0].transcript);
  reconhecimento.onend = () => mudar(false);
  reconhecimento.onerror = ({ error }) => {
    if (error !== 'aborted') aoFalhar(FALHAS[error] ?? 'Não consegui ouvir. Tente de novo ou escreva.');
  };

  const parar = () => {
    if (ouvindo) reconhecimento.abort();
  };
  return {
    parar,
    alternar() {
      if (ouvindo) return parar();
      mudar(true);
      reconhecimento.start();
    },
  };
}
