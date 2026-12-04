import type { LeadStats } from "../../../shared/lead.ts";
import type { LeadFilters } from "../api.ts";

interface Props {
  stats: LeadStats | null;
  activeDue: LeadFilters["due"];
  onSelectDue: (due: LeadFilters["due"]) => void;
}

export function StatsCards({ stats, activeDue, onSelectDue }: Props) {
  const toggle = (due: NonNullable<LeadFilters["due"]>) => onSelectDue(activeDue === due ? undefined : due);
  return (
    <section className="stats" aria-label="Resumo">
      <button className={`stat stat-today ${activeDue === "today" ? "is-active" : ""}`} onClick={() => toggle("today")}>
        <span className="stat-label">Follow-ups hoje</span>
        <strong>{stats?.dueToday ?? "–"}</strong>
      </button>
      <button className={`stat stat-overdue ${activeDue === "overdue" ? "is-active" : ""}`} onClick={() => toggle("overdue")}>
        <span className="stat-label">Atrasados</span>
        <strong>{stats?.overdue ?? "–"}</strong>
      </button>
      <div className="stat">
        <span className="stat-label">Reuniões agendadas</span>
        <strong>{stats?.byStatus.reuniao_agendada ?? "–"}</strong>
      </div>
      <div className="stat">
        <span className="stat-label">Total de leads</span>
        <strong>{stats?.total ?? "–"}</strong>
      </div>
    </section>
  );
}
