/** Dicas de primeiro uso: estado puro do tour (passo atual e se já foi concluído). */
export interface TourStep {
  /** Seletor CSS do elemento destacado (opcional). */
  target?: string;
  title: string;
  body: string;
}

export interface TourState {
  open: boolean;
  index: number;
}

export function tourKey(app: string): string {
  return `${app}:tour:v1`;
}

/** Abre na primeira visita (nada salvo); depois, só quando a pessoa pede. */
export function initialTour(saved: string | null): TourState {
  return { open: saved !== "visto", index: 0 };
}

export type TourAction = "next" | "back" | "close" | "restart";

export function tourReducer(s: TourState, action: TourAction, total: number): TourState {
  switch (action) {
    case "next":
      return s.index + 1 >= total ? { open: false, index: 0 } : { ...s, index: s.index + 1 };
    case "back":
      return { ...s, index: Math.max(0, s.index - 1) };
    case "close":
      return { open: false, index: 0 };
    case "restart":
      return { open: true, index: 0 };
  }
}
