import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

/**
 * Abre (ou cria) o banco SQLite e aplica o schema.
 * Usa o módulo nativo `node:sqlite` (Node >= 22.13), sem dependências nativas para compilar.
 * Passe ":memory:" para um banco temporário (usado nos testes).
 */
export function openDatabase(path: string): DatabaseSync {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(`
    CREATE TABLE IF NOT EXISTS leads (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      name           TEXT    NOT NULL,
      company        TEXT,
      contact        TEXT,
      channel        TEXT    NOT NULL,
      status         TEXT    NOT NULL DEFAULT 'novo',
      next_follow_up TEXT,
      notes          TEXT    NOT NULL DEFAULT '',
      created_at     TEXT    NOT NULL,
      updated_at     TEXT    NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
    CREATE INDEX IF NOT EXISTS idx_leads_follow_up ON leads(next_follow_up);
  `);
  return db;
}
