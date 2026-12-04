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

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error ?? `Erro ${res.status}`, body.details);
  return body as T;
}

export const api = {
  listLeads(filters: LeadFilters): Promise<Lead[]> {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
    const qs = params.toString();
    return http(`/api/leads${qs ? `?${qs}` : ""}`);
  },
  stats: (): Promise<LeadStats> => http("/api/leads/stats"),
  createLead: (input: LeadInput): Promise<Lead> =>
    http("/api/leads", { method: "POST", body: JSON.stringify(input) }),
  updateLead: (id: number, input: Partial<LeadInput>): Promise<Lead> =>
    http(`/api/leads/${id}`, { method: "PATCH", body: JSON.stringify(input) }),
  deleteLead: (id: number): Promise<void> => http(`/api/leads/${id}`, { method: "DELETE" }),
};
