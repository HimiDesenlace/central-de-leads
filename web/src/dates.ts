/** Data local de hoje no formato YYYY-MM-DD. */
export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** "2026-01-15" -> "15/01" (com o ano só quando for diferente do atual). */
export function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return y === String(new Date().getFullYear()) ? `${d}/${m}` : `${d}/${m}/${y}`;
}

export type DueState = "overdue" | "today" | "upcoming" | "none";

export function dueState(iso: string | null, today = todayIso()): DueState {
  if (!iso) return "none";
  if (iso < today) return "overdue";
  if (iso === today) return "today";
  return "upcoming";
}
