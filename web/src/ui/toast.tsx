import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { AlertIcon, CheckIcon, CloseIcon, InfoIcon } from "./icons.tsx";

export type ToastKind = "sucesso" | "erro" | "info";
interface Toast {
  id: number;
  kind: ToastKind;
  text: string;
}

type Notify = (text: string, kind?: ToastKind) => void;
const Ctx = createContext<Notify>(() => {});

/** Avisos curtos (copiar, exportar, restaurar). Lidos por leitores de tela via aria-live. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Toast[]>([]);
  const seq = useRef(0);
  const dismiss = useCallback((id: number) => setList((l) => l.filter((t) => t.id !== id)), []);
  const notify = useCallback<Notify>(
    (text, kind = "sucesso") => {
      const id = ++seq.current;
      setList((l) => [...l.slice(-3), { id, kind, text }]);
      window.setTimeout(() => dismiss(id), kind === "erro" ? 6000 : 3200);
    },
    [dismiss],
  );
  const value = useMemo(() => notify, [notify]);
  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="ui-toasts" role="status" aria-live="polite" aria-atomic="false">
        {list.map((t) => (
          <div key={t.id} className={`ui-toast is-${t.kind}`}>
            <span className="ui-toast-icon">{t.kind === "erro" ? <AlertIcon /> : t.kind === "info" ? <InfoIcon /> : <CheckIcon />}</span>
            <span>{t.text}</span>
            <button type="button" className="ui-toast-close" aria-label="Fechar aviso" onClick={() => dismiss(t.id)}>
              <CloseIcon />
            </button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useToast(): Notify {
  return useContext(Ctx);
}

/** Copia para a área de transferência e avisa; se o navegador bloquear, avisa o erro. */
export async function copyWithToast(text: string, notify: Notify, ok = "Copiado para a área de transferência."): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    notify(ok);
    return true;
  } catch {
    notify("Não consegui copiar: o navegador bloqueou a área de transferência.", "erro");
    return false;
  }
}
