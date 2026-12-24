const lista = document.getElementById('lista');
const busca = document.getElementById('busca');
const resultado = document.getElementById('resultado');

const ROTULOS = { telefone: 'Telefone', whatsapp: 'WhatsApp', email: 'E-mail', site: 'Site', endereco: 'Endereço' };

const semAcento = (texto) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

const criar = (tag, propriedades = {}, ...filhos) => {
  const elemento = Object.assign(document.createElement(tag), propriedades);
  elemento.append(...filhos);
  return elemento;
};

function endereco({ tipo, valor }) {
  const numeros = valor.replace(/\D/g, '');
  if (tipo === 'telefone') return `tel:${numeros}`;
  if (tipo === 'whatsapp') return `https://wa.me/55${numeros}`;
  if (tipo === 'email') return `mailto:${valor}`;
  return tipo === 'site' ? valor : null;
}

function linhaDeContato(contato) {
  const { tipo, valor, nota } = contato;
  const href = endereco(contato);
  const texto = tipo === 'site' ? new URL(valor).hostname.replace(/^www\./, '') : valor;
  return criar(
    'li',
    {},
    criar('span', { className: 'contato-tipo', textContent: ROTULOS[tipo] }),
    criar(
      'span',
      {},
      href ? criar('a', { href, textContent: texto }) : texto,
      nota ? criar('small', { textContent: ` ${nota}` }) : '',
    ),
  );
}

function cartao({ nome, para, contatos }) {
  return criar(
    'article',
    { className: 'canal' },
    criar('h3', { textContent: nome }),
    criar('p', { textContent: para }),
    criar('ul', {}, ...contatos.map(linhaDeContato)),
  );
}

function mostrar(canais) {
  const portas = Map.groupBy(canais, ({ porta }) => porta);
  lista.replaceChildren(
    ...[...portas].map(([porta, itens]) =>
      criar('section', {}, criar('h2', { textContent: porta }), ...itens.map(cartao)),
    ),
  );
}

try {
  const resposta = await fetch('/api/canais');
  if (!resposta.ok) throw new Error(resposta.status);
  const canais = await resposta.json();
  const indice = canais.map((canal) => semAcento(`${canal.nome} ${canal.para} ${canal.temas}`));

  const filtrar = () => {
    const termos = semAcento(busca.value).split(/\s+/).filter(Boolean);
    const achados = canais.filter((_, i) => termos.every((termo) => indice[i].includes(termo)));
    mostrar(achados);
    if (!termos.length) resultado.textContent = '';
    else if (!achados.length) resultado.textContent = 'Nenhum serviço encontrado. Tente outra palavra.';
    else resultado.textContent = achados.length === 1 ? '1 serviço encontrado' : `${achados.length} serviços encontrados`;
  };
  busca.addEventListener('input', filtrar);
  filtrar();
} catch {
  resultado.textContent = 'Não consegui carregar a lista. Atualize a página.';
}
