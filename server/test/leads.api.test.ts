import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { openDatabase } from "../src/db.ts";
import { LeadRepository } from "../src/repository.ts";
import { createApp } from "../src/app.ts";

// Relógio fixo: deixa os testes de "hoje" e "atrasado" determinísticos.
const FIXED_NOW = new Date(2026, 0, 15, 10, 0, 0); // 15/01/2026 local

function setup() {
  const repo = new LeadRepository(openDatabase(":memory:"), () => FIXED_NOW);
  return { repo, app: createApp(repo) };
}

const validLead = { name: "Lead Exemplo", channel: "whatsapp", company: "Empresa Demo" };

describe("API de leads", () => {
  let ctx: ReturnType<typeof setup>;
  beforeEach(() => {
    ctx = setup();
  });

  it("responde o health check", async () => {
    const res = await request(ctx.app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it("cria um lead com status padrão 'novo'", async () => {
    const res = await request(ctx.app).post("/api/leads").send(validLead);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 1, name: "Lead Exemplo", status: "novo", nextFollowUp: null, notes: "" });
    expect(res.body.createdAt).toBe(FIXED_NOW.toISOString());
  });

  it("converte texto vazio em null nos campos opcionais", async () => {
    const res = await request(ctx.app).post("/api/leads").send({ ...validLead, company: "  ", contact: "" });
    expect(res.status).toBe(201);
    expect(res.body.company).toBeNull();
    expect(res.body.contact).toBeNull();
  });

  it("rejeita lead sem nome, com canal inválido ou data mal formatada", async () => {
    const res = await request(ctx.app)
      .post("/api/leads")
      .send({ name: "", channel: "pombo-correio", nextFollowUp: "15/01/2026" });
    expect(res.status).toBe(400);
    const fields = res.body.details.map((d: { field: string }) => d.field);
    expect(fields).toEqual(expect.arrayContaining(["name", "channel", "nextFollowUp"]));
  });

  it("rejeita JSON malformado com 400", async () => {
    const res = await request(ctx.app)
      .post("/api/leads")
      .set("Content-Type", "application/json")
      .send("{ nome: ");
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("JSON inválido");
  });

  it("busca um lead por id e retorna 404 quando não existe", async () => {
    await request(ctx.app).post("/api/leads").send(validLead);
    expect((await request(ctx.app).get("/api/leads/1")).status).toBe(200);
    expect((await request(ctx.app).get("/api/leads/999")).status).toBe(404);
    expect((await request(ctx.app).get("/api/leads/abc")).status).toBe(404);
  });

  it("atualiza parcialmente um lead (PATCH) mantendo os outros campos", async () => {
    await request(ctx.app).post("/api/leads").send({ ...validLead, notes: "primeiro contato" });
    const res = await request(ctx.app)
      .patch("/api/leads/1")
      .send({ status: "reuniao_agendada", nextFollowUp: "2026-01-20" });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      status: "reuniao_agendada",
      nextFollowUp: "2026-01-20",
      notes: "primeiro contato",
      company: "Empresa Demo",
    });
  });

  it("rejeita PATCH vazio e status inexistente", async () => {
    await request(ctx.app).post("/api/leads").send(validLead);
    expect((await request(ctx.app).patch("/api/leads/1").send({})).status).toBe(400);
    expect((await request(ctx.app).patch("/api/leads/1").send({ status: "ganhou-na-loteria" })).status).toBe(400);
    expect((await request(ctx.app).patch("/api/leads/42").send({ status: "perdido" })).status).toBe(404);
  });

  it("exclui um lead", async () => {
    await request(ctx.app).post("/api/leads").send(validLead);
    expect((await request(ctx.app).delete("/api/leads/1")).status).toBe(204);
    expect((await request(ctx.app).delete("/api/leads/1")).status).toBe(404);
  });

  describe("filtros e contagens", () => {
    beforeEach(async () => {
      const leads = [
        { name: "Hoje", channel: "whatsapp", status: "novo", nextFollowUp: "2026-01-15" },
        { name: "Atrasado", channel: "email", status: "em_contato", nextFollowUp: "2026-01-10", notes: "pediu catálogo" },
        { name: "Futuro", channel: "ligacao", status: "reuniao_agendada", nextFollowUp: "2026-01-20" },
        { name: "Perdido antigo", channel: "linkedin", status: "perdido", nextFollowUp: "2026-01-01" },
        { name: "Sem data", channel: "indicacao", status: "no_show" },
      ];
      for (const lead of leads) await request(ctx.app).post("/api/leads").send(lead);
    });

    it("filtra por status", async () => {
      const res = await request(ctx.app).get("/api/leads?status=em_contato");
      expect(res.body.map((l: { name: string }) => l.name)).toEqual(["Atrasado"]);
    });

    it("busca por texto no nome, empresa ou notas", async () => {
      const res = await request(ctx.app).get("/api/leads?q=catálogo");
      expect(res.body.map((l: { name: string }) => l.name)).toEqual(["Atrasado"]);
    });

    it("lista follow-ups de hoje e atrasados ignorando leads perdidos", async () => {
      const today = await request(ctx.app).get("/api/leads?due=today");
      const overdue = await request(ctx.app).get("/api/leads?due=overdue");
      expect(today.body.map((l: { name: string }) => l.name)).toEqual(["Hoje"]);
      expect(overdue.body.map((l: { name: string }) => l.name)).toEqual(["Atrasado"]);
    });

    it("ordena pelo próximo follow-up, com leads sem data no fim", async () => {
      const res = await request(ctx.app).get("/api/leads");
      expect(res.body.map((l: { name: string }) => l.name)).toEqual([
        "Perdido antigo",
        "Atrasado",
        "Hoje",
        "Futuro",
        "Sem data",
      ]);
    });

    it("rejeita filtro de status inválido", async () => {
      expect((await request(ctx.app).get("/api/leads?status=xyz")).status).toBe(400);
    });

    it("retorna contagens por status, de hoje e atrasados", async () => {
      const res = await request(ctx.app).get("/api/leads/stats");
      expect(res.body).toEqual({
        total: 5,
        byStatus: { novo: 1, em_contato: 1, reuniao_agendada: 1, no_show: 1, perdido: 1 },
        dueToday: 1,
        overdue: 1,
      });
    });
  });

  it("retorna zeros nas contagens com banco vazio", async () => {
    const res = await request(ctx.app).get("/api/leads/stats");
    expect(res.body).toEqual({
      total: 0,
      byStatus: { novo: 0, em_contato: 0, reuniao_agendada: 0, no_show: 0, perdido: 0 },
      dueToday: 0,
      overdue: 0,
    });
  });

  it("retorna 404 em JSON para rotas de API desconhecidas", async () => {
    const res = await request(ctx.app).get("/api/nao-existe");
    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Rota não encontrada");
  });
});
