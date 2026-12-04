import { openDatabase } from "./db.ts";
import { LeadRepository } from "./repository.ts";
import { createApp } from "./app.ts";
import { seedIfEmpty } from "./seed.ts";

const port = Number(process.env.PORT ?? 3333);
const dbPath = process.env.DATABASE_PATH ?? "data/central-de-leads.db";

const repo = new LeadRepository(openDatabase(dbPath));
const seeded = seedIfEmpty(repo);
if (seeded) console.log(`Banco vazio: ${seeded} leads de demonstração inseridos.`);

createApp(repo, { staticDir: "dist/web" }).listen(port, () => {
  console.log(`Central de Leads rodando em http://localhost:${port}`);
});
