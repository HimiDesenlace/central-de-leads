import { useEffect, useRef } from "react";
import { matchShortcut, type Shortcut } from "./shortcuts.ts";

export function useShortcuts(list: Shortcut[]): void {
  const ref = useRef(list);
  ref.current = list;
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const s = matchShortcut(e, ref.current);
      if (!s) return;
      e.preventDefault();
      s.run();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
}
