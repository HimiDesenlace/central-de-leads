import { MoonIcon, SunIcon } from "./icons.tsx";
import type { ResolvedTheme } from "./theme.ts";

export function ThemeToggle({ theme, onToggle }: { theme: ResolvedTheme; onToggle: () => void }) {
  const dark = theme === "dark";
  return (
    <button type="button" className="ui-icon-btn ui-theme-toggle" onClick={onToggle} aria-pressed={dark} aria-label={dark ? "Mudar para tema claro (atalho T)" : "Mudar para tema escuro (atalho T)"} title={dark ? "Tema claro (T)" : "Tema escuro (T)"}>
      <span className="ui-theme-icon" key={theme}>{dark ? <SunIcon /> : <MoonIcon />}</span>
    </button>
  );
}
