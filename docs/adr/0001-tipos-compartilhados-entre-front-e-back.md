# 0001 — Tipos compartilhados entre front e back

Registrada em 05/12/2026 · Situação: aceita

## Contexto

Status, canais e o formato do lead existem na API e na tela.

## Decisão

- `shared/lead.ts` define tipos, rótulos e listas; front e back importam o mesmo arquivo.

## Alternativas consideradas

- Duplicar os tipos: divergem na primeira mudança.
- Gerar tipos a partir de OpenAPI: exagero para um projeto deste tamanho.

## Consequências

- O TypeScript acusa quando front e back divergem.
