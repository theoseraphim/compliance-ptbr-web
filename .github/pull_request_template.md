## O que muda

<!-- 1 a 3 frases. Qual TODO(web) este PR resolve? -->

## Como testar

<!-- Com o server rodando em localhost:8000: npm run dev e o que clicar. -->

## Checklist

- [ ] `npm run typecheck`, `npm run lint`, `npm run test` e `npm run build` passam
- [ ] Contrato mudou no server? Rodei `npm run sync:contract` e commitei `contracts/openapi.yaml` e `src/api/schema.d.ts`
- [ ] Testado em 375 px e no desktop; navegação só com teclado; status com ícone e texto (nunca só cor)
- [ ] Nenhum segredo em variáveis `VITE_*` (tudo nelas é público)
- [ ] Nenhuma linguagem imprópria (edital 9.2-A (e)); só dados fictícios
