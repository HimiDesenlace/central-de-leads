# 0003 — Modo demonstração no GitHub Pages com `localStorage`

Registrada em 05/12/2026 · Situação: aceita

## Contexto

O GitHub Pages só serve arquivos estáticos, mas quem visita o portfólio deveria conseguir usar o app sem instalar nada.

## Decisão

- `build:pages` liga `VITE_DEMO_MODE`: o front troca a API HTTP por `localApi`, que implementa a mesma interface sobre o `localStorage`.
- Um banner diz claramente que é demonstração, onde os dados ficam e oferece "Restaurar dados de exemplo".
- Testes de paridade rodam os mesmos cenários nas duas implementações; a única diferença documentada é que o `LIKE` do SQLite só ignora maiúsculas em ASCII.

## Alternativas consideradas

- Hospedar só a versão com API: o Render gratuito hiberna e demora a acordar.
- Mock Service Worker: mais uma ferramenta para algo que uma interface resolve.

## Consequências

- Duas implementações para manter, protegidas pelos testes de paridade.
- Dados da demo ficam só no navegador de quem testa.
