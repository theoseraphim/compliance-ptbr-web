# Compliance que fala português (web)

> **Cenário 100% FICTÍCIO** (Hacklab Glina 2026, Desafio 7). Não é orientação de investimento.

Interface do assistente de compliance: o avaliador abre o link, sem login e sem instalar nada, e em menos de 1 minuto vê **resposta com fonte**, **"não sei, vou chamar alguém"** e os **números da avaliação**.

- **Repositório principal (server, com corpus, gabarito e avaliação):** https://github.com/joaocoelho77/compliance-que-fala-portugues
- **Demo:** `TODO(web)` (Cloudflare Pages)

## Stack

Vite 8, React 19 + TypeScript (strict), Tailwind CSS 4, react-router 8, TanStack Query 5, zod 4, tipos gerados do contrato OpenAPI com openapi-typescript. Testes com Vitest + Testing Library. Node 22 (`.nvmrc`).

## Como rodar

Com o server rodando em `localhost:8000` (repositório irmão, `uvicorn app.main:app --port 8000`):

```bash
npm ci            # ou npm install na primeira vez
npm run dev       # http://localhost:5173 (proxy de /api e /health para localhost:8000)
```

Outros comandos: `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, `npm run licenses`.

## Contrato da API

`contracts/openapi.yaml` é **cópia** do `server/contracts/openapi.yaml` (nunca editar aqui). `src/api/schema.d.ts` é gerado (`npm run gen:api`).

- Mudou o contrato no server? `npm run sync:contract` (copia de `../server` e regenera os tipos) e commite os dois arquivos.
- `npm run check:contract` falha se `schema.d.ts` não corresponder ao contrato (roda no CI).
- O web **nunca** chama `/api/v1/admin/*` e não guarda segredo: tudo em `VITE_*` é público no bundle.

## Variáveis de ambiente

Ver [.env.example](.env.example). `VITE_API_URL` vazio usa a mesma origem (proxy do Vite em desenvolvimento).

## Deploy (Cloudflare Pages)

Conectar este repositório, branch `main`. Build command `npm ci && npm run build`; output `dist`; variável `NODE_VERSION=22`; variáveis `VITE_*` no painel. `public/_redirects` garante as rotas da SPA; `public/_headers` define CSP e outros cabeçalhos (`TODO(web)`: colocar a URL do server em `connect-src`). No server, `CORS_ORIGINS` deve receber exatamente a URL do Pages. Plano B: Vercel Hobby.

## Telas

| Rota | O que mostra | Situação |
|---|---|---|
| `/` | Chat: perguntas sugeridas (Regras, "Não sei", Pegadinhas), data de referência, respostas com status, citações, avisos e encaminhamento | pronta |
| `/documentos` e `/documentos/:docId/:versao` | Documentos fictícios com selo Vigente/Futuro/Histórico; documento completo com âncora por item | pronta |
| `/como-funciona` | Três compromissos e avaliação (numerador/denominador) | esqueleto `TODO(web)` |
| `/seguranca` | Botão de simulação de ataque (dados sintéticos) e últimos alertas | esqueleto `TODO(web)` |

## Licenças

Licença do projeto: [MIT](LICENSE). Dependências de produção: [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) (gerado com `npm run licenses`; nenhuma GPL, AGPL ou LGPL). Observação: `lightningcss` (dependência de **build** do Tailwind 4) é **MPL-2.0**; não vai no bundle servido. Imagens da Lina, se usadas, **não** são cobertas pela licença MIT (`TODO(web)`, decisão 5 pendente; a pasta `public/lina/` está vazia).

## Uso de IA

A estrutura inicial foi gerada pelo Claude Code a partir da especificação do time e revisada pelo time em pull request.

## Trabalho pendente por frente

<!-- gerado com: grep -rn "TODO(" src public .github README.md -->

### web

- `src/components/layout/Footer.tsx:25`: crédito da Lina (imagens fora da licença MIT), se a decisão 5 for usar.
- `src/pages/ComoFuncionaPage.tsx:11`: diagrama do fluxo (SVG estático, igual ao da seção 1 do arquivo 06), seção
- `src/pages/SegurancaPage.tsx:7`: revisar textos, layout da lista de alertas e estados de erro.
- `public/_headers:2`: trocar https://SERVIDOR.example pela URL pública do server (a mesma de VITE_API_URL) antes do deploy.
- `.github/workflows/ci.yml:28`: remover continue-on-error quando o server publicar contracts/openapi.yaml na main.
- Lina (decisão 5): se aprovada, PNGs em `public/lina/`, avatar no estado vazio e no `HandoffNotice`, crédito no rodapé.
- Links reais da demo e do repositório web (README e `VITE_REPO_WEB_URL`).
- Teste manual antes da entrega: 375 px e desktop, só teclado, leitor de tela em uma resposta de cada status.
