# Esperança

<img src="public/img/esperanca.webp" alt="Ilustração da Esperança, mulher negra de turbante e roupa brancos" width="180" align="right">

A pessoa conta um problema com as próprias palavras, falando ou escrevendo, e a Esperança mostra qual serviço público da Bahia pode resolver e como falar com ele. Ela começa pelo caminho mais simples (Procon, ouvidoria, conciliação) e deixa o processo judicial para quando ele é mesmo necessário. Essa é a ideia da **Justiça Multiportas**.

O projeto nasceu no Hackathon+ TJBA nº 01/2025, no Desafio 1: ampliar o acesso do cidadão às várias formas de justiça. O nome homenageia **Esperança Garcia**, mulher negra escravizada que, em 1770, escreveu uma petição denunciando os maus-tratos que sofria.

> É um protótipo. Não é um serviço oficial do TJBA e não substitui advogado nem Defensoria Pública.

## O que ela faz

- Conversa por texto ou voz, lê as respostas em voz alta e traz o VLibras para tradução em Libras.
- Indica o órgão certo usando uma lista de contatos com fonte e data de conferência.
- Mostra essa mesma lista, com busca por assunto, em "Telefones e serviços". A página funciona mesmo se a IA estiver fora do ar.
- Adapta a orientação à cidade, se a pessoa quiser informar a localização.
- Encaminha primeiro os casos urgentes: 190, Ligue 180 e CVV. O prompt proíbe sugerir mediação em caso de violência contra a mulher.

## Rodar

Precisa do [Node.js](https://nodejs.org) 22 ou mais novo e de uma chave do Gemini, criada no [Google AI Studio](https://aistudio.google.com/apikey).

```bash
npm install
cp .env.example .env   # preencha a GEMINI_API_KEY
npm start              # http://localhost:3000
```

`npm run dev` reinicia o servidor a cada mudança e `npm test` roda os testes, que não usam a chave nem a internet.

## Como funciona

```
public/              páginas, estilos e JavaScript do navegador, sem etapa de build
server/index.js      lê o .env e sobe o servidor
server/app.js        rotas, validação e limite de mensagens
server/prompt.js     instruções da Esperança
server/canais.json   contatos dos órgãos
server/gemini.js     chamada ao Gemini
test/                testes do servidor
```

O navegador envia a conversa para `POST /api/chat`. O servidor valida, junta as instruções com a lista de contatos e chama o Gemini. As instruções ficam só no servidor, então o navegador não consegue trocá-las.

### Atualizar um contato

Edite `server/canais.json` e atualize `fonte` e `conferido`. O contato muda na conversa e na página de serviços ao mesmo tempo. Telefones públicos mudam: vale reconferir a lista de tempos em tempos.

## Privacidade e segurança

- O servidor não grava conversas. Elas existem só na página aberta, e a pessoa pode baixá-las em texto.
- O texto da conversa é enviado ao Google (Gemini). No reconhecimento de voz, o navegador pode usar um serviço do fabricante dele.
- A localização só é pedida quando a pessoa toca no botão, e vai arredondada em cerca de 1 km ao [Nominatim](https://nominatim.org), com dados © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright).
- As respostas do modelo são higienizadas antes de aparecer na tela, e há limite de mensagens por minuto e por conversa.
- A chave do Gemini fica no `.env`, que não vai para o git.

Antes de um uso real com o público faltam, pelo menos: avaliação das respostas por profissionais do Direito, análise de impacto pela LGPD e contatos das unidades do interior.

## Histórico

- **v1, outubro de 2025:** protótipo apresentado no hackathon. O código original está no commit "Extrai o código do zip para o repositório".
- **v2, dezembro de 2026:** a versão atual, com servidor, contatos e páginas refeitos.

## Licença

[GPL-3.0](LICENSE)
