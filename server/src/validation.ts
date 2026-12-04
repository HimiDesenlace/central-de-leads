import { z } from "zod";
import { LEAD_CHANNELS, LEAD_STATUSES } from "../../shared/lead.ts";

// Mensagens de erro padrão do Zod em português.
z.config(z.locales.pt());

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use o formato YYYY-MM-DD")
  .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), "Data inválida");

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional();

/** Campos editáveis de um lead, sem valores padrão. */
const leadFields = z.object({
  name: z
    .string({ error: (issue) => (issue.input === undefined ? "Campo obrigatório" : "Esperava um texto") })
    .trim().min(2, "Informe o nome (mínimo 2 caracteres)").max(120),
  company: optionalText(120),
  contact: optionalText(120),
  channel: z.enum(LEAD_CHANNELS),
  status: z.enum(LEAD_STATUSES),
  nextFollowUp: isoDate.nullable().optional(),
  notes: z.string().max(2000),
});

/** Criação: aplica padrões para status e notas. */
export const createLeadSchema = leadFields.extend({
  status: leadFields.shape.status.default("novo"),
  notes: leadFields.shape.notes.default(""),
});

/**
 * Atualização parcial: parte dos campos SEM padrões, senão um PATCH com
 * só `{ status }` sobrescreveria as notas com "" (bug pego pelos testes).
 */
export const updateLeadSchema = leadFields
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Envie ao menos um campo para atualizar");

export const listQuerySchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  q: z.string().trim().max(120).optional(),
  due: z.enum(["today", "overdue"]).optional(),
});

export type CreateLeadData = z.output<typeof createLeadSchema>;
export type UpdateLeadData = z.output<typeof updateLeadSchema>;
export type ListQuery = z.output<typeof listQuerySchema>;
