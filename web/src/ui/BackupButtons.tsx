import { useRef } from "react";
import { backupFileName, createBackup, parseBackup } from "./backup.ts";
import { DownloadIcon, UploadIcon } from "./icons.tsx";
import { useToast } from "./toast.tsx";

interface Props<T> {
  app: string;
  data: T;
  validate: (d: unknown) => T | null;
  onRestore: (d: T) => void;
  /** Texto do que é salvo, para o aviso (ex.: "histórico de qualificações"). */
  what: string;
}

/** Botões "Backup" e "Restaurar" (arquivo .json). */
export function BackupButtons<T>({ app, data, validate, onRestore, what }: Props<T>) {
  const input = useRef<HTMLInputElement>(null);
  const notify = useToast();

  function exportJson() {
    const url = URL.createObjectURL(new Blob([createBackup(app, data)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = backupFileName(app);
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify(`Backup do ${what} baixado.`);
  }

  async function importJson(file: File | undefined) {
    if (!file) return;
    const result = parseBackup(await file.text(), app, validate);
    if (input.current) input.current.value = "";
    if (!result.ok) return notify(result.error, "erro");
    if (!confirm(`Restaurar o backup substitui o ${what} atual. Continuar?`)) return;
    onRestore(result.data);
    notify(`Backup restaurado.`);
  }

  return (
    <span className="ui-backup">
      <button type="button" className="btn btn-small" onClick={exportJson} title="Baixar os dados salvos neste navegador em JSON">
        <DownloadIcon /> Backup
      </button>
      <button type="button" className="btn btn-small" onClick={() => input.current?.click()} title="Restaurar um backup em JSON">
        <UploadIcon /> Restaurar
      </button>
      <input ref={input} type="file" accept="application/json,.json" hidden onChange={(e) => importJson(e.target.files?.[0])} aria-label="Arquivo de backup" />
    </span>
  );
}
