/**
 * MODO DEMONSTRAÇÃO (GitHub Pages): a mesma interface da API, só que gravando no
 * localStorage do navegador. Existe porque o Pages só serve arquivos estáticos; a
 * versão completa (API Node + SQLite) roda localmente ou no Render (ver render.yaml).
 *
 * Usa os mesmos schemas Zod da API e as mesmas regras de filtro, ordenação e contagem
 * do LeadRepository; test/web/localApi.test.ts roda os dois lado a lado para garantir isso.
 */
import { ZodError } from "zod";
import { LEAD_STATUSES, type Lead, type LeadInput, type LeadStats, type LeadStatus } from "../../shared/lead.ts";
import { createLeadSchema, listQuerySchema, updateLeadSchema } from "../../server/src/validation.ts";
import { demoLeads } from "../../server/src/seed.ts";
import { toIsoDate } from "../../server/src/repository.ts";
import { ApiError, type LeadApi, type LeadFilters } from "./apiTypes.ts";

export const LOCAL_KEY = "central-de-leads:demo:v1";
const CLOSED: LeadStatus[] = ["perdido"];

interface Stored {
  nextId: number;
  leads: Lead[];
}

type KV = Pick<Storage, "getItem" | "setItem">;

function asApiError(err: unknown): never {
  if (err instanceof ZodError) {
    throw new ApiError(
      "Dados inválidos",
      err.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })),
    );
  }
  throw err;
}

/** Ordem do SQL: sem follow-up por último, depois data crescente, depois o mais recente. */
export function compareLeads(a: Lead, b: Lead): number {
  if ((a.nextFollowUp === null) !== (b.nextFollowUp === null)) return a.nextFollowUp === null ? 1 : -1;
  if (a.nextFollowUp !== b.nextFollowUp) return a.nextFollowUp! < b.nextFollowUp! ? -1 : 1;
  return a.updatedAt === b.updatedAt ? 0 : a.updatedAt < b.updatedAt ? 1 : -1;
}

export function createLocalApi(storage: KV, now: () => Date = () => new Date()): LeadApi & { reset(): void } {
  function seed(): Stored {
    const ts = now().toISOString();
    const leads = demoLeads(now()).map((d, i): Lead => ({
      id: i + 1,
      name: d.name,
      company: d.company ?? null,
      contact: d.contact ?? null,
      channel: d.channel,
      status: d.status,
      nextFollowUp: d.nextFollowUp ?? null,
      notes: d.notes,
      createdAt: ts,
      updatedAt: ts,
    }));
    return { nextId: leads.length + 1, leads };
  }
  function load(): Stored {
    try {
      const s = JSON.parse(storage.getItem(LOCAL_KEY) ?? "null") as Stored | null;
      if (s && Array.isArray(s.leads) && Number.isInteger(s.nextId)) return s;
    } catch {
      /* dado corrompido: recomeça com a demo */
    }
    const fresh = seed();
    save(fresh);
    return fresh;
  }
  function save(s: Stored) {
    storage.setItem(LOCAL_KEY, JSON.stringify(s));
  }
  const find = (s: Stored, id: number) => s.leads.find((l) => l.id === id);

  return {
    async listLeads(filters: LeadFilters) {
      let query;
      try {
        query = listQuerySchema.parse(filters);
      } catch (e) {
        asApiError(e);
      }
      const today = toIsoDate(now());
      const q = query.q?.toLowerCase();
      return load()
        .leads.filter((l) => !query.status || l.status === query.status)
        .filter((l) => !q || [l.name, l.company ?? "", l.notes].some((t) => t.toLowerCase().includes(q)))
        .filter((l) => query.due !== "today" || (l.nextFollowUp === today && !CLOSED.includes(l.status)))
        .filter((l) => query.due !== "overdue" || (l.nextFollowUp !== null && l.nextFollowUp < today && !CLOSED.includes(l.status)))
        .sort(compareLeads);
    },
    async stats(): Promise<LeadStats> {
      const today = toIsoDate(now());
      const leads = load().leads;
      const byStatus = Object.fromEntries(LEAD_STATUSES.map((s) => [s, 0])) as Record<LeadStatus, number>;
      for (const l of leads) byStatus[l.status] += 1;
      const open = leads.filter((l) => !CLOSED.includes(l.status));
      return {
        total: leads.length,
        byStatus,
        dueToday: open.filter((l) => l.nextFollowUp === today).length,
        overdue: open.filter((l) => l.nextFollowUp !== null && l.nextFollowUp < today).length,
      };
    },
    async createLead(input: LeadInput) {
      let data;
      try {
        data = createLeadSchema.parse(input);
      } catch (e) {
        asApiError(e);
      }
      const s = load();
      const ts = now().toISOString();
      const lead: Lead = {
        id: s.nextId,
        name: data.name,
        company: data.company ?? null,
        contact: data.contact ?? null,
        channel: data.channel,
        status: data.status,
        nextFollowUp: data.nextFollowUp ?? null,
        notes: data.notes,
        createdAt: ts,
        updatedAt: ts,
      };
      save({ nextId: s.nextId + 1, leads: [...s.leads, lead] });
      return lead;
    },
    async updateLead(id: number, input: Partial<LeadInput>) {
      let data;
      try {
        data = updateLeadSchema.parse(input);
      } catch (e) {
        asApiError(e);
      }
      const s = load();
      const current = find(s, id);
      if (!current) throw new ApiError("Lead não encontrado");
      const merged: Lead = {
        ...current,
        ...data,
        company: (data.company === undefined ? current.company : data.company) ?? null,
        contact: (data.contact === undefined ? current.contact : data.contact) ?? null,
        nextFollowUp: (data.nextFollowUp === undefined ? current.nextFollowUp : data.nextFollowUp) ?? null,
        updatedAt: now().toISOString(),
      };
      save({ ...s, leads: s.leads.map((l) => (l.id === id ? merged : l)) });
      return merged;
    },
    async deleteLead(id: number) {
      const s = load();
      if (!find(s, id)) throw new ApiError("Lead não encontrado");
      save({ ...s, leads: s.leads.filter((l) => l.id !== id) });
    },
    reset() {
      save(seed());
    },
  };
}
