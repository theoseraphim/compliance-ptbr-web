# THJK Compliance · web

> **Cenário 100% FICTÍCIO** (Hacklab Glina 2026, Desafio 7). Não é orientação de investimento.

Interface do **THJK Compliance** (desafio "Compliance que fala português"), do **THJK Team** (Théo, João, Kaique e Henrique): chat com a Lina, área do atendente, suporte, documentos, avaliação e segurança. O avaliador abre o link, sem login e sem instalar nada, e em menos de 1 minuto vê **resposta com fonte**, **"não sei, vou chamar alguém"** e os **números da avaliação**.

- **Repositório principal (server: RAG, guardrails, modelos, avaliação):** https://github.com/theoseraphim/compliance-ptbr-server
- **Demo:** https://compliance-ptbr-web.vercel.app/
- **Vídeo pitch:** [Assista à apresentação do THJK Compliance](https://www.youtube.com/watch?v=c6KSmL_wxSQ)
- **API em produção:** https://compliance-ptbr-server-production.up.railway.app/
- **Health check:** https://compliance-ptbr-server-production.up.railway.app/health

## Telas

| Rota | O que faz |
|---|---|
| `/` Chat | **Streaming com observabilidade**: enquanto a resposta é gerada, a Lina mostra cada etapa da pipeline ao vivo; depois, "Ver rastreamento" abre o painel com **Trace** (waterfall de spans com atributos), **Logs** e **Métricas** (latência, tokens, trechos, citações válidas, score de injeção). Se o server não tiver `/api/v1/chat/stream`, cai para `/api/v1/chat`. Conversas salvas no navegador (nova, trocar, apagar), perguntas sugeridas (Regras, "Não sei", Pegadinhas), data da consulta com atalhos para as versões antiga e futura, resposta com status, conclusão, limite da informação, avisos de versão e chips de citação (painel com o trecho literal), copiar, avaliar útil/não útil e **acompanhar o atendimento humano** quando a resposta é encaminhada. |
| `/material` | **Material e casos de teste**: os documentos do cenário (versões e vigência) com perguntas por documento, e 26 casos do conjunto de avaliação (dev) por comportamento (resposta com fonte, cálculo, vários documentos, troca de versão por data, conflito, "não sei", fora do escopo, prompt injection), com o esperado e um botão "Testar no chat" que já envia com a data certa. |
| `/hackathon` | O desafio, a tabela "item do enunciado → onde está", entregáveis, critérios de avaliação, diferenciais, time e datas. |
| `/suporte` | Como usar em 3 passos, **as 20 perguntas mais comuns** (clicar pergunta no chat), dúvidas sobre o assistente, abrir chamado com a equipe e "Meus atendimentos". |
| `/atendimento` | **Área do atendente**: fila com filtros por status, detalhe (pergunta, resposta do assistente, motivo, fontes), conversa com o cliente com respostas rápidas, assumir/resolver/reabrir e o **registro de respostas** (log mascarado). |
| `/documentos` e `/documentos/:docId/:versao` | Documentos fictícios com selo Vigente/Futuro/Histórico na data escolhida; documento completo com âncora por item. |
| `/como-funciona` | Três compromissos, o caminho de uma pergunta, os três níveis do desafio com onde cada item está na demo, avaliação (numerador/denominador), testes contra manipulação, limitações e uso de IA. |
| `/seguranca` | Proteções da API, simulação de ataque com dados sintéticos e alertas de incidente legíveis. |

**Modo demonstração do atendimento:** com o server em `ATENDIMENTO_ABERTO=true`, a área do atendente abre sem login e cada visitante vê só os atendimentos do próprio navegador. Dá para testar o caminho completo sozinho: perguntar algo que a base não responde, abrir a área do atendente, responder e ver a resposta aparecer no chat. Com `ATENDIMENTO_ABERTO=false`, a área pede o token de atendente.

## Visual

Tema claro e escuro (botão no topo: claro, escuro ou igual ao sistema; aplicado antes da primeira pintura por `public/tema.js`). As cores são tokens em `src/index.css` (azul-petróleo e laranja queimado da paleta da Lina) e o tema escuro troca os mesmos tokens, então os componentes não usam `dark:`. Componentes base em `src/components/ui/`: `Card`/`CardRecurso`/`CardNumero`, `PageHeader` (faixa com uma pose da Lina), `Toast` (avisos de copiar, avaliação, atendimento aberto, servidor acordado, simulação de ataque), `Icone` (ícones próprios em SVG) e `Lina`. As imagens da Lina (kit oficial do Hacklab Glina para participantes, fora da licença MIT) ficam em `public/lina/` em WebP.

## Stack

Vite 8, React 19 + TypeScript (strict), Tailwind CSS 4, react-router 8, TanStack Query 5, zod 4, tipos gerados do contrato OpenAPI com openapi-typescript. Testes com Vitest + Testing Library. Node 24 e npm 11 ou superior (`.nvmrc`), exigidos pela ferramenta de licenças do CI. Lista completa do que baixar, com versões e licenças: [dependencias.json](dependencias.json).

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

A solução encontra-se publicada:

- Frontend: Vercel.
- Backend: Railway.
- Modelo: openai/gpt-oss-120b via Groq.
- Demonstração acessível pelo navegador, sem instalação ou cadastro.

A demo depende de uma API pública. A configuração da Vercel usa Node 24, instala com `npm ci`, executa `npm run build` e serve `dist`. As rotas da SPA apontam para `index.html`.

1. Confira que `GET /health` na origem HTTPS do server devolve o JSON da API. Defina essa origem em `VITE_API_URL` no projeto Vercel.
2. Acrescente a mesma origem a `connect-src` em `public/_headers` (Pages) e `vercel.json` (Vercel). O build confere a igualdade das políticas e, na Vercel, exige a origem configurada.
3. Configure `CORS_ORIGINS` no server com a origem exata do frontend. Após publicar, abra diretamente `/seguranca`, verifique o cabeçalho CSP da página e gere um alerta sintético. Confirme no navegador o POST com HTTP 200 e o alerta na lista.
4. Registre o endereço verificado nos dois READMEs. As variáveis `VITE_*` são públicas.

Referências oficiais: [headers na Vercel](https://vercel.com/docs/project-configuration/vercel-json#headers) e [arquivo _headers no Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/headers/).

## Licenças

Licença do projeto: [MIT](LICENSE). Dependências de produção: [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) (`npm run licenses`; nenhuma GPL, AGPL ou LGPL). `lightningcss` (dependência de **build** do Tailwind 4) é **MPL-2.0** e não vai no bundle servido. As imagens oficiais da Lina utilizadas no projeto estão em `public/lina/` e ficam fora da licença MIT.

## Uso de IA

A estrutura e as telas foram geradas pelo Claude Code a partir da especificação do time e revisadas pelo time em pull request.

## Validação técnica

Resultados da verificação local realizada durante a integração:

- Vitest: 17 testes aprovados em 5 arquivos.
- ESLint: verificação aprovada.
- TypeScript: verificação aprovada.
- Build de produção: concluído.
- Verificação dos cabeçalhos: aprovada.
- Integração com a API: testada na demonstração pública.

Relatórios de avaliação do backend:

- [DEV parcial](https://github.com/theoseraphim/compliance-ptbr-server/blob/main/reports/avaliacao_dev_groq_final.md)
- [Holdout parcial](https://github.com/theoseraphim/compliance-ptbr-server/blob/main/reports/avaliacao_holdout_groq_final.md)

As avaliações com modelo real permanecem incompletas devido a falhas do provedor.

## Melhorias futuras e limitações

- Ampliar os testes manuais de responsividade e acessibilidade.
- Validar a navegação por teclado e leitores de tela.
- Aprimorar o desempenho e reduzir o tamanho do bundle.
- A disponibilidade das respostas depende dos limites do provedor de IA.

## Equipe

THJK Team - Hacklab Glina 2026, Desafio 7.

As contribuições técnicas do backend e a documentação principal estão disponíveis no [repositório principal](https://github.com/theoseraphim/compliance-ptbr-server).
