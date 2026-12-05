import { describe, expect, it } from "vitest";
import { openDatabase } from "../../server/src/db.ts";
import { LeadRepository } from "../../server/src/repository.ts";
import { demoLeads } from "../../server/src/seed.ts";
import { ApiError } from "../src/apiTypes.ts";
import { LOCAL_KEY, compareLeads, createLocalApi } from "../src/localApi.ts";
import type { Lead } from "../../shared/lead.ts";

const NOW = new Date(2026, 0, 15, 10, 0, 0);
const clock = () => NOW;

function memory() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
}

/** A API real (SQLite em memória) com os mesmos leads de demonstração. */
function realRepo() {
  const repo = new LeadRepository(openDatabase(":memory:"), clock);
  for (const lead of demoLeads(NOW)) repo.create(lead);
  return repo;
}

const ids = (leads: Lead[]) => leads.map((l) => l.id);

describe("modo demonstração (localStorage) segue as regras da API real", () => {
  it("semeia os mesmos leads fictícios na primeira visita", async () => {
    const s = memory();
    const local = createLocalApi(s, clock);
    const list = await local.listLeads({});
    expect(list).toHaveLength(8);
    expect(s.m.has(LOCAL_KEY)).toBe(true);
    expect(list.every((l) => !l.contact || l.contact.endsWith(".example"))).toBe(true);
  });

  it("lista, filtra e ordena igual ao SQLite", async () => {
    const repo = realRepo();
    const local = createLocalApi(memory(), clock);
    const cases = [{}, { status: "em_contato" as const }, { due: "today" as const }, { due: "overdue" as const }, { q: "demo" }, { q: "fornecedores" }];
    for (const f of cases) expect(ids(await local.listLeads(f)), JSON.stringify(f)).toEqual(ids(repo.list(f)));
  });

  it("diferença conhecida: a busca local ignora maiúsculas também com acento (o LIKE do SQLite só faz isso em ASCII)", async () => {
    const local = createLocalApi(memory(), clock);
    expect(ids(await local.listLeads({ q: "REUNIÃO" }))).toEqual([8, 4, 3]);
    expect(realRepo().list({ q: "REUNIÃO" })).toEqual([]);
  });

  it("conta por status, hoje e atrasados igual ao SQLite", async () => {
    expect(await createLocalApi(memory(), clock).stats()).toEqual(realRepo().stats());
  });

  it("cria e atualiza com a mesma validação (Zod) e os mesmos padrões", async () => {
    const local = createLocalApi(memory(), clock);
    const created = await local.createLead({ name: "  Lead Exemplo ", channel: "email", company: " " });
    expect(created).toMatchObject({ id: 9, name: "Lead Exemplo", status: "novo", company: null, notes: "" });
    const updated = await local.updateLead(created.id, { status: "em_contato" });
    expect(updated).toMatchObject({ status: "em_contato", notes: "", name: "Lead Exemplo" });
    await expect(local.createLead({ name: "A", channel: "email" })).rejects.toMatchObject({ details: [{ field: "name" }] });
    await expect(local.updateLead(created.id, {})).rejects.toBeInstanceOf(ApiError);
    await expect(local.updateLead(999, { notes: "x" })).rejects.toThrow("Lead não encontrado");
    await expect(local.listLeads({ due: "ontem" as never })).rejects.toBeInstanceOf(ApiError);
  });

  it("exclui, persiste entre instâncias e restaura a demo", async () => {
    const s = memory();
    const a = createLocalApi(s, clock);
    await a.deleteLead(1);
    await expect(a.deleteLead(1)).rejects.toThrow("Lead não encontrado");
    const b = createLocalApi(s, clock);
    expect(await b.listLeads({})).toHaveLength(7);
    b.reset();
    expect(await b.listLeads({})).toHaveLength(8);
  });

  it("recomeça com a demo se o dado guardado estiver corrompido", async () => {
    const s = memory();
    s.setItem(LOCAL_KEY, "{quebrado");
    expect(await createLocalApi(s, clock).listLeads({})).toHaveLength(8);
  });

  it("ordena: sem follow-up por último; empate pelo mais recente", () => {
    const base = { id: 0, name: "x", company: null, contact: null, channel: "email", status: "novo", notes: "", createdAt: "" } as const;
    const a: Lead = { ...base, id: 1, nextFollowUp: null, updatedAt: "2026-01-02" };
    const b: Lead = { ...base, id: 2, nextFollowUp: "2026-01-10", updatedAt: "2026-01-01" };
    const c: Lead = { ...base, id: 3, nextFollowUp: "2026-01-10", updatedAt: "2026-01-03" };
    expect([a, b, c].sort(compareLeads).map((l) => l.id)).toEqual([3, 2, 1]);
  });
});
