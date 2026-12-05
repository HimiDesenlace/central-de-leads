import { useCallback, useState } from "react";
import { initialTour, tourKey, tourReducer, type TourAction, type TourState } from "./tour.ts";

export function useTour(app: string, total: number) {
  const key = tourKey(app);
  const [state, setState] = useState<TourState>(() => {
    try {
      return initialTour(localStorage.getItem(key));
    } catch {
      return { open: false, index: 0 };
    }
  });
  const dispatch = useCallback(
    (a: TourAction) =>
      setState((s) => {
        const next = tourReducer(s, a, total);
        if (!next.open) {
          try {
            localStorage.setItem(key, "visto");
          } catch {
            /* sem armazenamento: o tour volta na próxima visita */
          }
        }
        return next;
      }),
    [key, total],
  );
  return { state, next: () => dispatch("next"), back: () => dispatch("back"), close: () => dispatch("close"), restart: () => dispatch("restart") };
}
