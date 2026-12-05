import { useCallback, useEffect, useState } from "react";
import { THEME_KEY, nextTheme, parseTheme, resolveTheme, type ResolvedTheme, type ThemeChoice } from "./theme.ts";

const media = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null);

function read(): ThemeChoice {
  try {
    return parseTheme(localStorage.getItem(THEME_KEY));
  } catch {
    return "sistema";
  }
}

/** Aplica o tema em <html data-theme>, guarda a escolha e acompanha o sistema quando a escolha é "sistema". */
export function useTheme(): { theme: ResolvedTheme; choice: ThemeChoice; toggle: () => void } {
  const [choice, setChoice] = useState<ThemeChoice>(read);
  const [prefersDark, setPrefersDark] = useState(() => media()?.matches ?? false);
  const theme = resolveTheme(choice, prefersDark);

  useEffect(() => {
    const m = media();
    if (!m) return;
    const on = (e: MediaQueryListEvent) => setPrefersDark(e.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const toggle = useCallback(() => {
    setChoice(() => {
      const next = nextTheme(theme);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        /* navegação privada: segue sem salvar */
      }
      return next;
    });
  }, [theme]);

  return { theme, choice, toggle };
}
