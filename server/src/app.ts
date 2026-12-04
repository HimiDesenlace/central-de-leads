import express, { type NextFunction, type Request, type Response } from "express";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { ZodError } from "zod";
import type { LeadRepository } from "./repository.ts";
import { createLeadSchema, listQuerySchema, updateLeadSchema } from "./validation.ts";

interface AppOptions {
  /** Pasta com o build do frontend (servida em produção). */
  staticDir?: string;
}

function parseId(raw: string | undefined): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function createApp(repo: LeadRepository, options: AppOptions = {}) {
  const app = express();
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.get("/api/leads", (req, res) => {
    const query = listQuerySchema.parse(req.query);
    res.json(repo.list(query));
  });

  app.get("/api/leads/stats", (_req, res) => {
    res.json(repo.stats());
  });

  app.get("/api/leads/:id", (req, res) => {
    const id = parseId(req.params.id);
    const lead = id ? repo.findById(id) : undefined;
    if (!lead) return void res.status(404).json({ error: "Lead não encontrado" });
    res.json(lead);
  });

  app.post("/api/leads", (req, res) => {
    const data = createLeadSchema.parse(req.body);
    res.status(201).json(repo.create(data));
  });

  app.patch("/api/leads/:id", (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return void res.status(404).json({ error: "Lead não encontrado" });
    const data = updateLeadSchema.parse(req.body);
    const lead = repo.update(id, data);
    if (!lead) return void res.status(404).json({ error: "Lead não encontrado" });
    res.json(lead);
  });

  app.delete("/api/leads/:id", (req, res) => {
    const id = parseId(req.params.id);
    if (!id || !repo.delete(id)) return void res.status(404).json({ error: "Lead não encontrado" });
    res.status(204).end();
  });

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Rota não encontrada" });
  });

  // Em produção a própria API entrega o frontend já compilado.
  if (options.staticDir && existsSync(options.staticDir)) {
    const dir = resolve(options.staticDir);
    app.use(express.static(dir));
    app.get(/.*/, (_req, res) => res.sendFile(resolve(dir, "index.html")));
  }

  // Tratamento central de erros: validação vira 400 com detalhes; o resto vira 500 sem vazar stack.
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ZodError) {
      return void res.status(400).json({
        error: "Dados inválidos",
        details: err.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })),
      });
    }
    if (err instanceof SyntaxError) {
      return void res.status(400).json({ error: "JSON inválido" });
    }
    console.error(err);
    res.status(500).json({ error: "Erro interno" });
  });

  return app;
}
