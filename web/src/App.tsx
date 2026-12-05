import { useCallback, useEffect, useState } from "react";
import type { Lead, LeadInput, LeadStats, LeadStatus } from "../../shared/lead.ts";
import { DEMO_MODE, api, localApi, type LeadFilters } from "./api.ts";
import { StatsCards } from "./components/StatsCards.tsx";
import { StatusTabs } from "./components/StatusTabs.tsx";
import { LeadTable } from "./components/LeadTable.tsx";
import { LeadForm } from "./components/LeadForm.tsx";
import { AppBar, ShortcutsDialog, useToast, useShortcuts, useTheme } from "kit-ui-portfolio";

const STATUS_TEXT: Record<LeadStatus, string> = {
  novo: "novo",
  em_contato: "em contato",
  reuniao_agendada: "reunião agendada",
  no_show: "no-show",
  perdido: "perdido",
};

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
  const { theme, toggle: toggleTheme } = useTheme();
  const [help, setHelp] = useState(false);
  const notify = useToast();
  const shortcuts = [
    { key: "n", label: "Novo lead", run: () => setEditing({ mode: "create" }) },
    { key: "/", label: "Buscar leads", run: () => document.querySelector<HTMLInputElement>(".search")?.focus() },
    { key: "t", label: "Alternar tema claro / escuro", run: toggleTheme },
    { key: "?", label: "Abrir esta ajuda", run: () => setHelp(true) },
  ];
  useShortcuts(editing ? [] : shortcuts);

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
    notify(editing?.mode === "edit" ? `${input.name} atualizado.` : `${input.name} entrou no pipeline.`);
    setEditing(null);
    await refresh();
  }

  async function handleDelete(lead: Lead) {
    if (!confirm(`Excluir o lead "${lead.name}"?`)) return;
    await api.deleteLead(lead.id);
    notify(`${lead.name} excluído.`, "info");
    setEditing(null);
    await refresh();
  }

  async function handleQuickStatus(lead: Lead, next: LeadStatus) {
    try {
      await api.updateLead(lead.id, { status: next });
      notify(`${lead.name}: ${STATUS_TEXT[next]}.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Não consegui mudar o status.", "erro");
    }
    await refresh();
  }

  return (
    <div className="layout">
      <AppBar name="Central de Leads" mark="CL" theme={theme} onTheme={toggleTheme} onHelp={() => setHelp(true)}>
        <button className="btn btn-primary" onClick={() => setEditing({ mode: "create" })} title="Novo lead (N)">
          + Novo lead
        </button>
      </AppBar>

      <main className="content" id="conteudo" tabIndex={-1}>
        <div className="intro">
          <h1>Pipeline e follow-ups do dia</h1>
          <p>
            {DEMO_MODE
              ? "Leads fictícios de exemplo, guardados só neste navegador."
              : "Leads fictícios de exemplo, gravados num SQLite local pela API Node."}
          </p>
        </div>
        {DEMO_MODE && localApi && (
          <div className="demo-banner" role="note">
            <strong>Modo demonstração.</strong> Esta versão online não tem servidor: os leads ficam no
            localStorage do seu navegador e somem se você limpar os dados do site. A versão completa
            (API Node + SQLite) roda com <code>npm run dev</code> ou no Render.
            <button
              className="btn btn-ghost"
              onClick={async () => {
                localApi?.reset();
                await refresh();
              }}
            >
              Restaurar dados de exemplo
            </button>
          </div>
        )}
        <StatsCards stats={stats} activeDue={due} onSelectDue={setDue} />

        <section className="panel" aria-live="polite">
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

          {error && (
            <div className="alert" role="alert">
              {error}. A API está rodando? (<code>npm run dev</code>)
              <button className="link" onClick={() => void refresh()}>tentar de novo</button>
            </div>
          )}
          {loading ? (
            <div className="loading-rows" aria-busy="true" aria-label="Carregando leads">
              {[0, 1, 2, 3].map((i) => <span key={i} className="ui-skeleton" />)}
            </div>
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
      <ShortcutsDialog open={help} onClose={() => setHelp(false)} items={shortcuts} />
    </div>
  );
}
