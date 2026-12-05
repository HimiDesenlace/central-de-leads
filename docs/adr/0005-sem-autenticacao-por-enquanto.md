# 0005 — Sem autenticação por enquanto

Registrada em 05/12/2026 · Situação: aceita

## Contexto

É uma ferramenta de uso individual e de demonstração, com dados fictícios.

## Decisão

- Nenhum login. Se virar uso em equipe, o primeiro passo seria autenticação e dados por usuário (Supabase é uma opção: Postgres + Auth com política por linha).

## Alternativas consideradas

- Implementar login agora: complexidade sem usuário real.

## Consequências

- Não usar com dados reais de clientes.
