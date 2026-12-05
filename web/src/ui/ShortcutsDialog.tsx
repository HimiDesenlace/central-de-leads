import { useEffect, useRef } from "react";
import { CloseIcon } from "./icons.tsx";

export interface ShortcutHelp {
  key: string;
  label: string;
}

/** Ajuda com os atalhos de teclado e o botão para rever as dicas de primeiro uso. */
export function ShortcutsDialog({ open, onClose, items, onTour }: { open: boolean; onClose: () => void; items: ShortcutHelp[]; onTour?: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal?.();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="ui-dialog" aria-labelledby="ui-shortcuts-title" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="ui-dialog-head">
        <h2 id="ui-shortcuts-title">Atalhos e ajuda</h2>
        <button type="button" className="ui-icon-btn" aria-label="Fechar" onClick={onClose}><CloseIcon /></button>
      </div>
      <ul className="ui-shortcuts">
        {items.map((i) => (
          <li key={i.key}><kbd className="ui-kbd">{i.key === " " ? "Espaço" : i.key.toUpperCase()}</kbd><span>{i.label}</span></li>
        ))}
        <li><kbd className="ui-kbd">Esc</kbd><span>Fechar esta janela</span></li>
      </ul>
      <p className="ui-dialog-note">Os atalhos não funcionam enquanto você digita num campo.</p>
      {onTour && (
        <button type="button" className="ui-btn" onClick={() => { onClose(); onTour(); }}>Rever as dicas de primeiro uso</button>
      )}
    </dialog>
  );
}
