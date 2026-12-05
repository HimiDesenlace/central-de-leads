/**
 * Backup em JSON: exportar os dados salvos no navegador e restaurar depois
 * (ou levar para outro computador). Lógica pura e validada.
 */
export interface Backup<T> {
  app: string;
  versao: number;
  exportadoEm: string;
  dados: T;
}

export type RestoreResult<T> = { ok: true; data: T; exportedAt: string } | { ok: false; error: string };

export const BACKUP_VERSION = 1;

export function createBackup<T>(app: string, data: T, now: Date = new Date()): string {
  const b: Backup<T> = { app, versao: BACKUP_VERSION, exportadoEm: now.toISOString(), dados: data };
  return JSON.stringify(b, null, 2);
}

export function backupFileName(app: string, now: Date = new Date()): string {
  const d = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return `${app}-backup-${d}.json`;
}

/** `validate` devolve os dados limpos ou null se o formato não for o esperado. */
export function parseBackup<T>(raw: string, app: string, validate: (d: unknown) => T | null): RestoreResult<T> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "O arquivo não é um JSON válido." };
  }
  const b = parsed as Partial<Backup<unknown>>;
  if (!b || typeof b !== "object" || typeof b.app !== "string") return { ok: false, error: "Arquivo sem o cabeçalho de backup." };
  if (b.app !== app) return { ok: false, error: `Este backup é de outro app (${b.app}).` };
  if (typeof b.versao !== "number" || b.versao > BACKUP_VERSION) return { ok: false, error: "Versão de backup não suportada." };
  const data = validate(b.dados);
  if (data === null) return { ok: false, error: "Os dados do backup estão em formato inesperado." };
  return { ok: true, data, exportedAt: typeof b.exportadoEm === "string" ? b.exportadoEm : "" };
}
