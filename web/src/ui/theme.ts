/**
 * Tema claro/escuro compartilhado pelos apps do portfólio.
 * A chave é a mesma em todos os apps: quem escolhe "escuro" num app vê o mesmo nos outros
 * (quando estão publicados no mesmo domínio).
 */
export type ThemeChoice = "claro" | "escuro" | "sistema";
export type ResolvedTheme = "light" | "dark";

export const THEME_KEY = "estagio:tema";

export function parseTheme(raw: string | null | undefined): ThemeChoice {
  return raw === "claro" || raw === "escuro" || raw === "sistema" ? raw : "sistema";
}

/** "sistema" segue o prefers-color-scheme do aparelho. */
export function resolveTheme(choice: ThemeChoice, prefersDark: boolean): ResolvedTheme {
  if (choice === "claro") return "light";
  if (choice === "escuro") return "dark";
  return prefersDark ? "dark" : "light";
}

/** O botão sempre troca para o oposto do que está na tela, gravando uma escolha explícita. */
export function nextTheme(current: ResolvedTheme): ThemeChoice {
  return current === "dark" ? "claro" : "escuro";
}

export const THEME_LABEL: Record<ResolvedTheme, string> = { light: "Tema claro", dark: "Tema escuro" };
