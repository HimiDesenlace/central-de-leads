import type { Lead, LeadInput, LeadStats } from "../../shared/lead.ts";
import { ApiError, type LeadApi, type LeadFilters } from "./apiTypes.ts";
import { createLocalApi } from "./localApi.ts";

export { ApiError, type LeadApi, type LeadFilters };

/**
 * Modo demonstração: ligado no build do GitHub Pages (VITE_DEMO_MODE=true, ver .env.pages),
 * onde não existe API. Os dados ficam só neste navegador.
 */
export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";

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

export const httpApi: LeadApi = {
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

export const localApi = DEMO_MODE ? createLocalApi(localStorage) : null;
export const api: LeadApi = localApi ?? httpApi;
