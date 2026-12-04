import { describe, expect, it } from "vitest";
import { openDatabase } from "../src/db.ts";
import { LeadRepository } from "../src/repository.ts";
import { createLeadSchema } from "../src/validation.ts";
import { demoLeads, seedIfEmpty } from "../src/seed.ts";

describe("dados de demonstração", () => {
  it("são válidos segundo o mesmo schema da API", () => {
    for (const lead of demoLeads()) {
      expect(() => createLeadSchema.parse(lead)).not.toThrow();
    }
  });

  it("só populam o banco quando ele está vazio", () => {
    const repo = new LeadRepository(openDatabase(":memory:"));
    expect(seedIfEmpty(repo)).toBe(demoLeads().length);
    expect(seedIfEmpty(repo)).toBe(0);
    expect(repo.count()).toBe(demoLeads().length);
  });
});
