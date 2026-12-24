const posicaoAtual = () =>
  new Promise((resolver, rejeitar) => {
    navigator.geolocation.getCurrentPosition(resolver, rejeitar, { timeout: 10_000, maximumAge: 600_000 });
  });

// Só roda quando a pessoa pede. As coordenadas vão arredondadas (cerca de 1 km)
// ao OpenStreetMap, o bastante para achar o município.
export async function descobrirCidade() {
  let coords;
  try {
    ({ coords } = await posicaoAtual());
  } catch {
    throw new Error('Não consegui ver sua localização. Se quiser, escreva o nome da sua cidade.');
  }

  let endereco;
  try {
    const busca = new URLSearchParams({
      format: 'jsonv2',
      zoom: 10,
      'accept-language': 'pt-BR',
      lat: coords.latitude.toFixed(2),
      lon: coords.longitude.toFixed(2),
    });
    const resposta = await fetch(`https://nominatim.openstreetmap.org/reverse?${busca}`);
    ({ address: endereco } = await resposta.json());
  } catch {
    throw new Error('Não consegui descobrir sua cidade. Se quiser, escreva o nome dela.');
  }

  const cidade = endereco?.city ?? endereco?.town ?? endereco?.village ?? endereco?.municipality;
  if (!cidade || endereco.state !== 'Bahia') {
    throw new Error('Parece que você está fora da Bahia. Eu só conheço bem os serviços daqui.');
  }
  return cidade;
}
