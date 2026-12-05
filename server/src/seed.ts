import type { LeadRepository } from "./repository.ts";
import { toIsoDate } from "./repository.ts";
import type { CreateLeadData } from "./validation.ts";

/** Data relativa a hoje (ex.: +2 = depois de amanhã), para a demo sempre parecer "viva". */
function inDays(offset: number, from = new Date()): string {
  const date = new Date(from);
  date.setDate(date.getDate() + offset);
  return toIsoDate(date);
}

/**
 * Dados FICTÍCIOS de demonstração. Nomes, empresas e contatos foram inventados
 * (só domínios .example, nenhum telefone) e não representam clientes reais.
 */
export function demoLeads(from = new Date()): CreateLeadData[] {
  return [
    { name: "Ana Exemplo", company: "Loja Demo Utilidades", contact: "ana@loja-demo.example", channel: "whatsapp", status: "novo", nextFollowUp: inDays(0, from), notes: "Quer entender como importar a primeira carga de utilidades domésticas." },
    { name: "Bruno Fictício", company: "Demo Autopeças", contact: "bruno@autopecas-demo.example", channel: "ligacao", status: "em_contato", nextFollowUp: inDays(-1, from), notes: "Pediu retorno com exemplos de fornecedores. Follow-up atrasado." },
    { name: "Carla Teste", company: "Ateliê Modelo", contact: "carla@atelie-modelo.example", channel: "linkedin", status: "reuniao_agendada", nextFollowUp: inDays(2, from), notes: "Reunião de diagnóstico marcada. Enviar lembrete na véspera." },
    { name: "Diego Amostra", company: "Distribuidora Exemplo", contact: "diego@distribuidora-exemplo.example", channel: "whatsapp", status: "no_show", nextFollowUp: inDays(1, from), notes: "Não apareceu na reunião. Tentar reagendar com dois horários." },
    { name: "Elisa Demo", company: "Café Fictício", contact: "elisa@cafe-ficticio.example", channel: "email", status: "perdido", nextFollowUp: null, notes: "Sem orçamento neste semestre. Reavaliar no próximo ano." },
    { name: "Fábio Protótipo", company: "Tech Demo Ltda", contact: "fabio@tech-demo.example", channel: "indicacao", status: "em_contato", nextFollowUp: inDays(0, from), notes: "Indicado por cliente demo. Interesse em eletrônicos." },
    { name: "Gabriela Simulada", company: "Pet Shop Exemplo", contact: "gabi@pet-exemplo.example", channel: "whatsapp", status: "novo", nextFollowUp: inDays(3, from), notes: "" },
    { name: "Henrique Placeholder", company: "Ferragens Demo", contact: "henrique@ferragens-demo.example", channel: "ligacao", status: "reuniao_agendada", nextFollowUp: inDays(-2, from), notes: "Confirmar se a reunião ainda está de pé." },
  ];
}

export function seedIfEmpty(repo: LeadRepository): number {
  if (repo.count() > 0) return 0;
  const leads = demoLeads();
  for (const lead of leads) repo.create(lead);
  return leads.length;
}
