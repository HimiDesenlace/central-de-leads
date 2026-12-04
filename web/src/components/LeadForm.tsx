import { useState, type FormEvent } from "react";
import {
  CHANNEL_LABELS,
  LEAD_CHANNELS,
  LEAD_STATUSES,
  STATUS_LABELS,
  type Lead,
  type LeadChannel,
  type LeadInput,
  type LeadStatus,
} from "../../../shared/lead.ts";
import { ApiError } from "../api.ts";

interface Props {
  lead?: Lead;
  onSave: (input: LeadInput) => Promise<void>;
  onCancel: () => void;
  onDelete?: () => void;
}

export function LeadForm({ lead, onSave, onCancel, onDelete }: Props) {
  const [form, setForm] = useState({
    name: lead?.name ?? "",
    company: lead?.company ?? "",
    contact: lead?.contact ?? "",
    channel: lead?.channel ?? ("whatsapp" as LeadChannel),
    status: lead?.status ?? ("novo" as LeadStatus),
    nextFollowUp: lead?.nextFollowUp ?? "",
    notes: lead?.notes ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      await onSave({ ...form, nextFollowUp: form.nextFollowUp || null });
    } catch (err) {
      if (err instanceof ApiError && err.details.length) {
        setErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message])));
      } else {
        setErrors({ form: err instanceof Error ? err.message : "Erro ao salvar" });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={lead ? "Editar lead" : "Novo lead"}>
      <form className="drawer" onSubmit={submit}>
        <header className="drawer-head">
          <h2>{lead ? "Editar lead" : "Novo lead"}</h2>
          <button type="button" className="btn btn-ghost" onClick={onCancel} aria-label="Fechar">✕</button>
        </header>

        <label>
          Nome *
          <input value={form.name} onChange={(e) => set("name", e.target.value)} autoFocus />
          {errors.name && <small className="error">{errors.name}</small>}
        </label>
        <div className="row">
          <label>
            Empresa
            <input value={form.company} onChange={(e) => set("company", e.target.value)} />
          </label>
          <label>
            Contato
            <input value={form.contact} onChange={(e) => set("contact", e.target.value)} placeholder="e-mail ou telefone" />
          </label>
        </div>
        <div className="row">
          <label>
            Canal
            <select value={form.channel} onChange={(e) => set("channel", e.target.value as LeadChannel)}>
              {LEAD_CHANNELS.map((c) => <option key={c} value={c}>{CHANNEL_LABELS[c]}</option>)}
            </select>
          </label>
          <label>
            Status
            <select value={form.status} onChange={(e) => set("status", e.target.value as LeadStatus)}>
              {LEAD_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </select>
          </label>
        </div>
        <label>
          Próximo follow-up
          <input type="date" value={form.nextFollowUp} onChange={(e) => set("nextFollowUp", e.target.value)} />
          {errors.nextFollowUp && <small className="error">{errors.nextFollowUp}</small>}
        </label>
        <label>
          Notas
          <textarea rows={5} value={form.notes} onChange={(e) => set("notes", e.target.value)} />
        </label>
        {errors.form && <div className="alert">{errors.form}</div>}

        <footer className="drawer-foot">
          {onDelete && <button type="button" className="btn btn-danger" onClick={onDelete}>Excluir</button>}
          <span className="spacer" />
          <button type="button" className="btn" onClick={onCancel}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Salvando…" : "Salvar"}</button>
        </footer>
      </form>
    </div>
  );
}
