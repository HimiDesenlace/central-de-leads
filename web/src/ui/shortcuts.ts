/** Atalhos de teclado: lógica pura (o hook fica em useShortcuts.ts). */
export interface KeyLike {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  target?: unknown;
}

export interface Shortcut {
  key: string; // tecla como em KeyboardEvent.key (ex.: "m", "?", "/")
  label: string; // o que faz, para a ajuda
  run: () => void;
}

/** Não dispara atalho enquanto a pessoa digita num campo. */
export function isTypingTarget(target: unknown): boolean {
  if (!target || typeof target !== "object") return false;
  const t = target as { tagName?: string; isContentEditable?: boolean; type?: string };
  if (t.isContentEditable) return true;
  const tag = (t.tagName ?? "").toUpperCase();
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  if (tag === "INPUT") return !["checkbox", "radio", "button", "submit", "range", "color", "file"].includes((t.type ?? "text").toLowerCase());
  return false;
}

/** Encontra o atalho da tecla. Combinações com Ctrl/Cmd/Alt ficam para o navegador. */
export function matchShortcut(e: KeyLike, list: Shortcut[]): Shortcut | undefined {
  if (e.ctrlKey || e.metaKey || e.altKey) return undefined;
  if (isTypingTarget(e.target)) return undefined;
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  return list.find((s) => s.key === key);
}
