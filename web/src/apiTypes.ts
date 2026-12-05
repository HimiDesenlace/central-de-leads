import type { Lead, LeadInput, LeadStats, LeadStatus } from "../../shared/lead.ts";

export interface LeadFilters {
  status?: LeadStatus;
  q?: string;
  due?: "today" | "overdue";
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly details: { field: string; message: string }[] = [],
  ) {
    super(message);
  }
}

/** O que a tela precisa. Implementado pela API HTTP (padrão) e pelo modo demonstração (localStorage). */
export interface LeadApi {
  listLeads(filters: LeadFilters): Promise<Lead[]>;
  stats(): Promise<LeadStats>;
  createLead(input: LeadInput): Promise<Lead>;
  updateLead(id: number, input: Partial<LeadInput>): Promise<Lead>;
  deleteLead(id: number): Promise<void>;
}
