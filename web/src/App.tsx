import { useCallback, useEffect, useState } from "react";
import type { Lead, LeadInput, LeadStats, LeadStatus } from "../../shared/lead.ts";
import { api, type LeadFilters } from "./api.ts";
import { StatsCards } from "./components/StatsCards.tsx";
import { StatusTabs } from "./components/StatusTabs.tsx";
import { LeadTable } from "./components/LeadTable.tsx";
import { LeadForm } from "./components/LeadForm.tsx";

type Editing = { mode: "create" } | { mode: "edit"; lead: Lead } | null;

export function App() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [status, setStatus] = useState<LeadStatus | undefined>();
  const [due, setDue] = useState<LeadFilters["due"]>();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Editing>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const [list, counts] = await Promise.all([
        api.listLeads({ status, due, q: search.trim() || undefined }),
        api.stats(),
      ]);
      setLeads(list);
      setStats(counts);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao carregar os leads");
    } finally {
      setLoading(false);
    }
  }, [status, due, search]);

  useEffect(() => {
    // Pequeno debounce para a busca não disparar uma requisição por tecla.
    const timer = setTimeout(refresh, 200);
    return () => clearTimeout(timer);
  }, [refresh]);

  async function handleSave(input: LeadInput) {
    if (editing?.mode === "edit") await api.updateLead(editing.lead.id, input);
    else await api.createLead(input);
    setEditing(null);
    await refresh();
  }

  async function handleDelete(lead: Lead) {
    if (!confirm(`Excluir o lead "${lead.name}"?`)) return;
    await api.deleteLead(lead.id);
    setEditing(null);
    await refresh();
  }

  async function handleQuickStatus(lead: Lead, next: LeadStatus) {
    await api.updateLead(lead.id, { status: next });
    await refresh();
  }

  return (
    <div className="layout">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden>L</span>
          <div>
            <h1>Central de Leads</h1>
            <p>Pipeline e follow-ups do dia de um SDR</p>
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing({ mode: "create" })}>
          + Novo lead
        </button>
      </header>

      <main className="content">
        <StatsCards stats={stats} activeDue={due} onSelectDue={setDue} />

        <section className="panel">
          <div className="toolbar">
            <StatusTabs stats={stats} value={status} onChange={setStatus} />
            <input
              className="search"
              type="search"
              placeholder="Buscar nome, empresa ou nota…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Buscar leads"
            />
          </div>

          {due && (
            <div className="active-filter">
              Mostrando follow-ups {due === "today" ? "de hoje" : "atrasados"}
              <button className="link" onClick={() => setDue(undefined)}>limpar</button>
            </div>
          )}

          {error && <div className="alert">{error}</div>}
          {loading ? (
            <p className="empty">Carregando…</p>
          ) : (
            <LeadTable
              leads={leads}
              onEdit={(lead) => setEditing({ mode: "edit", lead })}
              onQuickStatus={handleQuickStatus}
            />
          )}
        </section>
      </main>

      {editing && (
        <LeadForm
          lead={editing.mode === "edit" ? editing.lead : undefined}
          onCancel={() => setEditing(null)}
          onSave={handleSave}
          onDelete={editing.mode === "edit" ? () => handleDelete(editing.lead) : undefined}
        />
      )}
    </div>
  );
}
