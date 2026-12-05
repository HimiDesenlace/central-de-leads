import { useEffect, useRef } from "react";
import { CloseIcon } from "./icons.tsx";
import type { TourState, TourStep } from "./tour.ts";

/** Cartão de dicas de primeiro uso; destaca o elemento do passo atual. */
export function Tour({ steps, state, onNext, onBack, onClose }: { steps: TourStep[]; state: TourState; onNext: () => void; onBack: () => void; onClose: () => void }) {
  const step = steps[state.index];
  const nextRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!state.open || !step?.target) return;
    const el = document.querySelector(step.target);
    if (!el) return;
    el.classList.add("ui-tour-target");
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    return () => el.classList.remove("ui-tour-target");
  }, [state.open, step]);
  useEffect(() => {
    if (state.open) nextRef.current?.focus({ preventScroll: true });
  }, [state.open, state.index]);
  if (!state.open || !step) return null;
  const last = state.index === steps.length - 1;
  return (
    <aside className="ui-tour" role="dialog" aria-modal="false" aria-labelledby="ui-tour-title" onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <div className="ui-tour-head">
        <span className="ui-tour-count">Dica {state.index + 1} de {steps.length}</span>
        <button type="button" className="ui-icon-btn" aria-label="Fechar dicas" onClick={onClose}><CloseIcon /></button>
      </div>
      <h2 id="ui-tour-title">{step.title}</h2>
      <p>{step.body}</p>
      <div className="ui-tour-dots" aria-hidden="true">{steps.map((_, i) => <i key={i} className={i === state.index ? "on" : ""} />)}</div>
      <div className="ui-tour-actions">
        <button type="button" className="ui-btn ui-btn-ghost" onClick={onClose}>Pular</button>
        <span>
          {state.index > 0 && <button type="button" className="ui-btn" onClick={onBack}>Voltar</button>}
          <button ref={nextRef} type="button" className="ui-btn ui-btn-primary" onClick={onNext}>{last ? "Começar" : "Próxima"}</button>
        </span>
      </div>
    </aside>
  );
}
