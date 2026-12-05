# 0004 — Docker e Render para a versão completa

Registrada em 05/12/2026 · Situação: aceita

## Contexto

A versão com API precisa de um lugar para rodar e de um jeito reproduzível de subir.

## Decisão

- Dockerfile em dois estágios: o build clona o `kit-ui-portfolio` na tag `v1.0.0`, gera o front e o runtime fica em `node:24` slim com healthcheck em `/api/health`.
- `render.yaml` (plano gratuito): sem disco persistente, o SQLite fica em `/tmp` e a API recria os leads fictícios a cada reinício.
- O CI constrói a imagem e testa o `/api/health`.

## Alternativas consideradas

- Plano pago com disco: desnecessário para demonstração.

## Consequências

- Dados da versão no Render são efêmeros, e isso está escrito no blueprint e no README.
