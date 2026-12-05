# 0002 — `node:sqlite` com repositório e relógio injetáveis

Registrada em 05/12/2026 · Situação: aceita

## Contexto

Eu queria praticar SQL explícito e evitar dependência nativa para compilar.

## Decisão

- Banco com `node:sqlite` (Node 22.13+), SQL escrito à mão e mapeamento em `toLead`.
- `createApp(repo)` recebe o repositório; os testes da API usam banco em memória.
- O repositório recebe `now()`: "hoje" e "atrasado" são determinísticos nos testes.

## Alternativas consideradas

- ORM (Prisma/Drizzle): menos SQL para escrever, mais uma camada para aprender e configurar.
- `better-sqlite3`: exige compilação nativa.

## Consequências

- Mapeamento manual de linhas; em troca, nenhuma dependência nativa.
