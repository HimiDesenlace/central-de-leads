import { openDatabase } from "./db.ts";
import { LeadRepository } from "./repository.ts";
import { demoLeads } from "./seed.ts";

// Recria o banco só com os dados de demonstração.
const db = openDatabase(process.env.DATABASE_PATH ?? "data/central-de-leads.db");
db.exec("DELETE FROM leads; DELETE FROM sqlite_sequence WHERE name = 'leads';");
const repo = new LeadRepository(db);
for (const lead of demoLeads()) repo.create(lead);
console.log(`${repo.count()} leads de demonstração inseridos.`);
