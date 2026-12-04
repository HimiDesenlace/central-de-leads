import type { DatabaseSync, SQLInputValue } from "node:sqlite";
import { LEAD_STATUSES, type Lead, type LeadStats, type LeadStatus } from "../../shared/lead.ts";
import type { CreateLeadData, ListQuery, UpdateLeadData } from "./validation.ts";

interface LeadRow {
  id: number;
  name: string;
  company: string | null;
  contact: string | null;
  channel: string;
  status: string;
  next_follow_up: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}

function toLead(row: LeadRow): Lead {
  return {
    id: row.id,
    name: row.name,
    company: row.company,
    contact: row.contact,
    channel: row.channel as Lead["channel"],
    status: row.status as LeadStatus,
    nextFollowUp: row.next_follow_up,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Status que não precisam mais de follow-up (saem das contagens de "hoje" e "atrasados"). */
const CLOSED_STATUSES: LeadStatus[] = ["perdido"];

/** Formata uma data local como YYYY-MM-DD. */
export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Camada de acesso a dados. Todo SQL fica aqui, sempre com parâmetros (`?`),
 * nunca com concatenação de valores vindos do usuário.
 */
export class LeadRepository {
  constructor(
    private readonly db: DatabaseSync,
    private readonly now: () => Date = () => new Date(),
  ) {}

  list(query: ListQuery = {}): Lead[] {
    const where: string[] = [];
    const params: SQLInputValue[] = [];
    const today = toIsoDate(this.now());
    const closed = CLOSED_STATUSES.map(() => "?").join(", ");

    if (query.status) {
      where.push("status = ?");
      params.push(query.status);
    }
    if (query.q) {
      where.push("(name LIKE ? OR company LIKE ? OR notes LIKE ?)");
      const like = `%${query.q}%`;
      params.push(like, like, like);
    }
    if (query.due === "today") {
      where.push(`next_follow_up = ? AND status NOT IN (${closed})`);
      params.push(today, ...CLOSED_STATUSES);
    }
    if (query.due === "overdue") {
      where.push(`next_follow_up < ? AND status NOT IN (${closed})`);
      params.push(today, ...CLOSED_STATUSES);
    }

    const sql = `
      SELECT * FROM leads
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY next_follow_up IS NULL, next_follow_up ASC, updated_at DESC
    `;
    const rows = this.db.prepare(sql).all(...params) as unknown as LeadRow[];
    return rows.map(toLead);
  }

  findById(id: number): Lead | undefined {
    const row = this.db.prepare("SELECT * FROM leads WHERE id = ?").get(id) as LeadRow | undefined;
    return row ? toLead(row) : undefined;
  }

  create(data: CreateLeadData): Lead {
    const timestamp = this.now().toISOString();
    const result = this.db
      .prepare(
        `INSERT INTO leads (name, company, contact, channel, status, next_follow_up, notes, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        data.name,
        data.company ?? null,
        data.contact ?? null,
        data.channel,
        data.status,
        data.nextFollowUp ?? null,
        data.notes,
        timestamp,
        timestamp,
      );
    return this.findById(Number(result.lastInsertRowid))!;
  }

  update(id: number, data: UpdateLeadData): Lead | undefined {
    const current = this.findById(id);
    if (!current) return undefined;
    const merged = { ...current, ...data };
    this.db
      .prepare(
        `UPDATE leads
            SET name = ?, company = ?, contact = ?, channel = ?, status = ?,
                next_follow_up = ?, notes = ?, updated_at = ?
          WHERE id = ?`,
      )
      .run(
        merged.name,
        merged.company ?? null,
        merged.contact ?? null,
        merged.channel,
        merged.status,
        merged.nextFollowUp ?? null,
        merged.notes,
        this.now().toISOString(),
        id,
      );
    return this.findById(id);
  }

  delete(id: number): boolean {
    const result = this.db.prepare("DELETE FROM leads WHERE id = ?").run(id);
    return Number(result.changes) > 0;
  }

  count(): number {
    const row = this.db.prepare("SELECT COUNT(*) AS total FROM leads").get() as { total: number };
    return row.total;
  }

  stats(): LeadStats {
    const today = toIsoDate(this.now());
    const byStatus = Object.fromEntries(LEAD_STATUSES.map((s) => [s, 0])) as Record<LeadStatus, number>;
    const rows = this.db
      .prepare("SELECT status, COUNT(*) AS total FROM leads GROUP BY status")
      .all() as { status: LeadStatus; total: number }[];
    for (const row of rows) byStatus[row.status] = row.total;

    const closed = CLOSED_STATUSES.map(() => "?").join(", ");
    const due = this.db
      .prepare(
        `SELECT
           SUM(CASE WHEN next_follow_up = ? THEN 1 ELSE 0 END) AS dueToday,
           SUM(CASE WHEN next_follow_up < ? THEN 1 ELSE 0 END) AS overdue
         FROM leads
         WHERE status NOT IN (${closed})`,
      )
      .get(today, today, ...CLOSED_STATUSES) as { dueToday: number | null; overdue: number | null };

    return {
      total: Object.values(byStatus).reduce((a, b) => a + b, 0),
      byStatus,
      dueToday: due.dueToday ?? 0,
      overdue: due.overdue ?? 0,
    };
  }
}
