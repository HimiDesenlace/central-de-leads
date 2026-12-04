import { LEAD_STATUSES, STATUS_LABELS, type LeadStats, type LeadStatus } from "../../../shared/lead.ts";

interface Props {
  stats: LeadStats | null;
  value: LeadStatus | undefined;
  onChange: (status: LeadStatus | undefined) => void;
}

export function StatusTabs({ stats, value, onChange }: Props) {
  return (
    <nav className="tabs" aria-label="Filtrar por status">
      <button className={`tab ${value === undefined ? "is-active" : ""}`} onClick={() => onChange(undefined)}>
        Todos <span className="count">{stats?.total ?? 0}</span>
      </button>
      {LEAD_STATUSES.map((status) => (
        <button
          key={status}
          className={`tab ${value === status ? "is-active" : ""}`}
          onClick={() => onChange(status)}
        >
          <span className={`dot dot-${status}`} aria-hidden />
          {STATUS_LABELS[status]} <span className="count">{stats?.byStatus[status] ?? 0}</span>
        </button>
      ))}
    </nav>
  );
}
