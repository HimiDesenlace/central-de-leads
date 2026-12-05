# Central de Leads

Quadro de leads e follow-ups para a rotina de um SDR (pré-vendas): cadastre leads, mova cada um pelo pipeline e veja na hora quem precisa de contato **hoje** e quem está **atrasado**.

![Tela principal da Central de Leads com contagens, filtros por status e lista de leads](docs/screenshot.png)

> Todos os dados da demonstração são **fictícios** (nomes inventados e e-mails em domínios `.example`; nenhum telefone).

## O problema

Trabalho como SDR e sei que o que mais derruba uma cadência é o follow-up esquecido: o lead pediu retorno na quinta, a quinta passou e ninguém lembrou. Planilha resolve até certo ponto, mas não destaca o que está atrasado nem mostra o funil de forma rápida. A Central de Leads é uma versão enxuta do que eu uso no dia a dia: uma lista priorizada pela data do próximo follow-up.

## Funcionalidades

- Criar, editar e excluir leads (nome, empresa, contato, canal, status, próximo follow-up e notas)
- Pipeline de status: **Novo → Em contato → Reunião agendada → No-show → Perdido**
- Troca rápida de status direto na tabela
- Destaque visual para follow-ups **de hoje** e **atrasados** (leads perdidos não entram nessas contagens)
- Filtro por status (com contagem em cada aba), busca por texto e atalhos "hoje" / "atrasados" nos cards
- Lista ordenada pelo próximo follow-up (leads sem data vão para o fim)
- Validação no backend com mensagens de erro exibidas no formulário
- Tema claro/escuro (salvo no navegador, respeita o tema do sistema), mesma barra e identidade visual dos outros apps do portfólio
- Atalhos de teclado: **N** novo lead, **/** buscar, **T** tema, **?** ajuda
- Avisos (toasts) ao salvar, excluir e trocar status; esqueleto de carregamento e mensagem de erro com "tentar de novo" quando a API não responde

![Formulário lateral para criar um lead](docs/screenshot-form.png)

![Central de Leads no tema escuro](docs/screenshot-escuro.png)

## Stack

| Camada | Tecnologia |
| --- | --- |
| Frontend | React 19 + TypeScript, Vite, CSS puro |
| Backend | Node.js + TypeScript, Express 5, Zod (validação) |
| Banco | SQLite via `node:sqlite` (módulo nativo do Node) |
| Testes | Vitest + Supertest |
| CI | GitHub Actions (tipos, testes e build em Node 22 e 24) |

## Como rodar localmente

Requisito: **Node.js 22.13 ou superior** (por causa do `node:sqlite`).

```bash
npm install
npm run dev        # API em http://localhost:3333 e frontend em http://localhost:5173
```

Na primeira execução o banco `data/central-de-leads.db` é criado e populado com 8 leads de demonstração.

Outros comandos:

```bash
npm test           # testes da API
npm run typecheck  # checagem de tipos (frontend + backend)
npm run build      # build do frontend em dist/web
npm start          # sobe a API servindo o frontend compilado em http://localhost:3333
npm run seed       # recria o banco só com os dados de demonstração
```

Variáveis opcionais estão em [`.env.example`](.env.example) (`PORT`, `DATABASE_PATH`).

## Estrutura

```
shared/lead.ts          tipos e listas de status/canais usados pelo front e pelo back
server/src/db.ts        abertura do SQLite e criação do schema
server/src/repository.ts todo o SQL (consultas parametrizadas)
server/src/validation.ts schemas Zod de entrada
server/src/app.ts       rotas HTTP e tratamento central de erros
server/test/            testes de integração da API
web/src/                app React (componentes em web/src/components)
```

## API

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/leads?status=&q=&due=today\|overdue` | Lista com filtros opcionais |
| GET | `/api/leads/stats` | Contagens por status, de hoje e atrasados |
| GET | `/api/leads/:id` | Um lead |
| POST | `/api/leads` | Cria (`name` e `channel` obrigatórios) |
| PATCH | `/api/leads/:id` | Atualização parcial |
| DELETE | `/api/leads/:id` | Exclui |

Erros de validação voltam como `400` com `{ error, details: [{ field, message }] }`.

## Decisões técnicas

- **Tipos compartilhados** (`shared/lead.ts`): status, canais e o formato do lead existem em um lugar só, então o TypeScript acusa quando front e back divergem.
- **`node:sqlite` em vez de um ORM**: zero dependência nativa para compilar e SQL explícito, que eu queria praticar. A contrapartida é escrever o mapeamento de linhas à mão (`toLead`).
- **Camadas simples**: rotas (`app.ts`) → validação (`validation.ts`) → repositório (`repository.ts`). O `createApp` recebe o repositório, o que permite testar a API inteira com um banco em memória.
- **Relógio injetável**: o repositório recebe uma função `now()`. Nos testes ela é fixa, então "hoje" e "atrasado" são determinísticos.
- **Datas como texto `YYYY-MM-DD`**: ordenam corretamente no SQL e evitam problemas de fuso para uma data sem horário.
- **Sem autenticação**: é uma ferramenta de uso individual/local. Para uso em equipe seria o primeiro item a entrar.
- **Trade-off do `tsx` em produção**: o `npm start` roda o TypeScript direto com `tsx`. Para um projeto de portfólio isso simplifica; num deploy real eu compilaria o backend para JavaScript.

## O que aprendi

- Os testes pegaram um bug real: no `PATCH`, o schema parcial herdava os valores padrão do schema de criação e **apagava as notas** quando eu atualizava só o status. Separei os campos base dos padrões de criação.
- Montar `WHERE` dinâmico sem abrir brecha para SQL injection (sempre `?` + array de parâmetros).
- Organizar estado no React com filtros que disparam nova busca, com debounce na busca por texto.

## Próximos passos

- [ ] Histórico de interações por lead (linha do tempo de contatos)
- [ ] Importar/exportar CSV
- [ ] Autenticação e multiusuário
- [ ] Testes de componentes no frontend (Testing Library)
- [ ] Deploy (ex.: Render/Railway) com banco persistente

---

## English summary

**Central de Leads** is a small full-stack lead and follow-up board for SDRs (sales development reps). It supports CRUD for leads, a status pipeline (new → contacted → meeting booked → no-show → lost), next follow-up dates with "due today" / "overdue" highlighting, status filters with counts, and text search, plus a light/dark theme, keyboard shortcuts and toasts shared with the rest of the portfolio. Built with React + TypeScript (Vite), a Node.js + TypeScript API (Express 5, Zod) and SQLite via `node:sqlite`, with API integration tests (Vitest + Supertest) and GitHub Actions CI. Run with `npm install && npm run dev` (Node 22.13+). All seed data is fictional.

## Licença

[MIT](LICENSE)
