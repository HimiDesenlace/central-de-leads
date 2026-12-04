/**
 * Tipos compartilhados entre a API e o frontend.
 * Manter em um único lugar evita que os dois lados "divirjam" sobre o formato de um lead.
 */
export const LEAD_STATUSES = [
  "novo",
  "em_contato",
  "reuniao_agendada",
  "no_show",
  "perdido",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const STATUS_LABELS: Record<LeadStatus, string> = {
  novo: "Novo",
  em_contato: "Em contato",
  reuniao_agendada: "Reunião agendada",
  no_show: "No-show",
  perdido: "Perdido",
};

export const LEAD_CHANNELS = ["whatsapp", "ligacao", "email", "linkedin", "indicacao"] as const;
export type LeadChannel = (typeof LEAD_CHANNELS)[number];

export const CHANNEL_LABELS: Record<LeadChannel, string> = {
  whatsapp: "WhatsApp",
  ligacao: "Ligação",
  email: "E-mail",
  linkedin: "LinkedIn",
  indicacao: "Indicação",
};

export interface Lead {
  id: number;
  name: string;
  company: string | null;
  contact: string | null;
  channel: LeadChannel;
  status: LeadStatus;
  /** Data do próximo follow-up no formato YYYY-MM-DD (ou null). */
  nextFollowUp: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type LeadInput = Pick<Lead, "name" | "channel"> &
  Partial<Pick<Lead, "company" | "contact" | "status" | "nextFollowUp" | "notes">>;

export interface LeadStats {
  total: number;
  byStatus: Record<LeadStatus, number>;
  /** Leads ativos com follow-up para hoje. */
  dueToday: number;
  /** Leads ativos com follow-up em atraso. */
  overdue: number;
}
