import {
  CHANNEL_LABELS,
  LEAD_STATUSES,
  STATUS_LABELS,
  type Lead,
  type LeadStatus,
} from "../../../shared/lead.ts";
import { dueState, formatShortDate } from "../dates.ts";

interface Props {
  leads: Lead[];
  onEdit: (lead: Lead) => void;
  onQuickStatus: (lead: Lead, status: LeadStatus) => void;
}

const DUE_LABEL = { overdue: "Atrasado", today: "Hoje", upcoming: "", none: "" } as const;

export function LeadTable({ leads, onEdit, onQuickStatus }: Props) {
  if (leads.length === 0) {
    return <div className="ui-empty"><b>Nenhum lead encontrado com esses filtros.</b><span>Troque a aba de status, limpe a busca ou cadastre um lead novo (N).</span></div>;
  }
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Lead</th>
            <th>Canal</th>
            <th>Status</th>
            <th>Próximo follow-up</th>
            <th>Notas</th>
            <th aria-label="Ações" />
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => {
            const state = lead.status === "perdido" ? "none" : dueState(lead.nextFollowUp);
            return (
              <tr key={lead.id}>
                <td>
                  <div className="lead-name">{lead.name}</div>
                  <div className="muted">{lead.company ?? "Sem empresa"}</div>
                </td>
                <td><span className="chip">{CHANNEL_LABELS[lead.channel]}</span></td>
                <td>
                  <select
                    className={`status-select status-${lead.status}`}
                    value={lead.status}
                    onChange={(e) => onQuickStatus(lead, e.target.value as LeadStatus)}
                    aria-label={`Status de ${lead.name}`}
                  >
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                </td>
                <td>
                  {lead.nextFollowUp ? (
                    <span className={`due due-${state}`}>
                      {formatShortDate(lead.nextFollowUp)}
                      {DUE_LABEL[state] && <em>{DUE_LABEL[state]}</em>}
                    </span>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
                <td className="notes" title={lead.notes}>{lead.notes || <span className="muted">—</span>}</td>
                <td>
                  <button className="btn btn-ghost" onClick={() => onEdit(lead)}>Editar</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
