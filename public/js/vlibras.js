// Avatar de Libras do governo federal (https://www.gov.br/governodigital/pt-br/acessibilidade-e-usuario/vlibras).
document.body.insertAdjacentHTML(
  'beforeend',
  `<div vw class="enabled">
    <div vw-access-button class="active"></div>
    <div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>
  </div>`,
);
const plugin = document.createElement('script');
plugin.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
plugin.onload = () => new window.VLibras.Widget('https://vlibras.gov.br/app');
document.body.append(plugin);
