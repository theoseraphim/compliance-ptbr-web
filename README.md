# compliance-ptbr-web

> **Cenário 100% FICTÍCIO** (Hacklab Glina 2026, Desafio 7). Não é orientação de investimento.

Interface do **Compliance que fala português**, do **THJK Team** (Théo, João, Kaique e Henrique): chat com a Lina, área do atendente, suporte, documentos, avaliação e segurança. O avaliador abre o link, sem login e sem instalar nada, e em menos de 1 minuto vê **resposta com fonte**, **"não sei, vou chamar alguém"** e os **números da avaliação**.

- **Repositório principal (server: RAG, guardrails, modelos, avaliação):** https://github.com/theoseraphim/compliance-ptbr-server
- **Demo:** `TODO(web)` (link público, Vercel ou Cloudflare Pages)

## Telas

| Rota | O que faz |
|---|---|
| `/` Chat | Conversas salvas no navegador (nova, trocar, apagar), perguntas sugeridas (Regras, "Não sei", Pegadinhas), data da consulta com atalhos para as versões antiga e futura, resposta com status, conclusão, limite da informação, avisos de versão e chips de citação (painel com o trecho literal), copiar, avaliar útil/não útil e **acompanhar o atendimento humano** quando a resposta é encaminhada. |
| `/suporte` | Como usar em 3 passos, **as 20 perguntas mais comuns** (clicar pergunta no chat), dúvidas sobre o assistente, abrir chamado com a equipe e "Meus atendimentos". |
| `/atendimento` | **Área do atendente**: fila com filtros por status, detalhe (pergunta, resposta do assistente, motivo, fontes), conversa com o cliente com respostas rápidas, assumir/resolver/reabrir e o **registro de respostas** (log mascarado). |
| `/documentos` e `/documentos/:docId/:versao` | Documentos fictícios com selo Vigente/Futuro/Histórico na data escolhida; documento completo com âncora por item. |
| `/como-funciona` | Três compromissos, o caminho de uma pergunta, os três níveis do desafio com onde cada item está na demo, avaliação (numerador/denominador), testes contra manipulação, limitações e uso de IA. |
| `/seguranca` | Proteções da API, simulação de ataque com dados sintéticos e alertas de incidente legíveis. |

**Modo demonstração do atendimento:** com o server em `ATENDIMENTO_ABERTO=true`, a área do atendente abre sem login e cada visitante vê só os atendimentos do próprio navegador. Dá para testar o caminho completo sozinho: perguntar algo que a base não responde, abrir a área do atendente, responder e ver a resposta aparecer no chat. Com `ATENDIMENTO_ABERTO=false`, a área pede o token de atendente.

## Stack

Vite 8, React 19 + TypeScript (strict), Tailwind CSS 4, react-router 8, TanStack Query 5, zod 4, tipos gerados do contrato OpenAPI com openapi-typescript. Testes com Vitest + Testing Library. Node 22 (`.nvmrc`). Lista completa do que baixar, com versões e licenças: [dependencias.json](dependencias.json).

## Como rodar

Estrutura de pastas do time (o web lê o contrato do server ao lado):

```bash
mkdir compliance-ptbr && cd compliance-ptbr
git clone https://github.com/theoseraphim/compliance-ptbr-server.git
git clone https://github.com/theoseraphim/compliance-ptbr-web.git
```

Com o server rodando em `localhost:8000` (ver o README do server):

```bash
cd compliance-ptbr-web
npm ci
npm run dev       # http://localhost:5173 (proxy de /api e /health para localhost:8000)
```

Outros comandos: `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, `npm run licenses`.

## Contrato da API

`contracts/openapi.yaml` é **cópia** do contrato do server (nunca editar aqui). `src/api/schema.d.ts` é gerado (`npm run gen:api`).

- Mudou o contrato no server? `npm run sync:contract` (copia de `../compliance-ptbr-server` e regenera os tipos) e commite os dois arquivos.
- `npm run check:contract` falha se `schema.d.ts` não corresponder ao contrato (roda no CI).
- O web nunca chama `/api/v1/admin/*` e não guarda segredo: tudo em `VITE_*` é público no bundle. O token de atendente (só fora do modo demonstração) fica no `sessionStorage` da aba.

## Variáveis de ambiente

Ver [.env.example](.env.example). `VITE_API_URL` vazio usa a mesma origem (proxy do Vite em desenvolvimento). `VITE_USAR_LINA=true` mostra o nome "Lina".

## Deploy

Site estático: **Vercel** ou **Cloudflare Pages**, conectado a este repositório, branch `main`. Build `npm ci && npm run build`; saída `dist`; `NODE_VERSION=22`; variáveis `VITE_*` no painel. `public/_redirects` (Pages) garante as rotas da SPA; na Vercel, o `vercel.json` já faz o rewrite das rotas e define os cabeçalhos básicos. `public/_headers` define a CSP (`TODO(web)`: colocar a URL do server em `connect-src`). No server, `CORS_ORIGINS` recebe exatamente a URL do site.

## Licenças

Licença do projeto: [MIT](LICENSE). Dependências de produção: [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) (`npm run licenses`; nenhuma GPL, AGPL ou LGPL). `lightningcss` (dependência de **build** do Tailwind 4) é **MPL-2.0** e não vai no bundle servido. Imagens oficiais da Lina não estão incluídas; se forem usadas, ficam fora da licença MIT.

## Uso de IA

A estrutura e as telas foram geradas pelo Claude Code a partir da especificação do time e revisadas pelo time em pull request.

## Trabalho pendente

- `public/_headers`: trocar `https://SERVIDOR.example` pela URL pública do server.
- `.github/workflows/ci.yml`: tirar o `continue-on-error` do passo que compara o contrato com a `main` do server depois do primeiro push.
- Link da demo neste README e no README do server.
- Lina (decisão 5): se as imagens forem liberadas, avatar no estado vazio e no aviso de encaminhamento, com crédito no rodapé (`src/components/layout/Footer.tsx`).
- Teste manual antes da entrega: 375 px e desktop, só teclado, leitor de tela em uma resposta de cada status.
