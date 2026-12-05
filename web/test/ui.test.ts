import { describe, expect, it } from "vitest";
import { THEME_KEY, nextTheme, parseTheme, resolveTheme } from "../src/ui/theme.ts";
import { isTypingTarget, matchShortcut, type Shortcut } from "../src/ui/shortcuts.ts";
import { initialTour, tourKey, tourReducer } from "../src/ui/tour.ts";
import { backupFileName, createBackup, parseBackup } from "../src/ui/backup.ts";

describe("tema", () => {
  it("lê a escolha salva e cai em 'sistema' quando é inválida", () => {
    expect(parseTheme("escuro")).toBe("escuro");
    expect(parseTheme("dark")).toBe("sistema");
    expect(parseTheme(null)).toBe("sistema");
    expect(THEME_KEY).toBe("estagio:tema");
  });
  it("'sistema' segue o prefers-color-scheme; escolha explícita ganha", () => {
    expect(resolveTheme("sistema", true)).toBe("dark");
    expect(resolveTheme("sistema", false)).toBe("light");
    expect(resolveTheme("claro", true)).toBe("light");
    expect(resolveTheme("escuro", false)).toBe("dark");
  });
  it("o botão troca para o oposto do que está na tela", () => {
    expect(nextTheme("dark")).toBe("claro");
    expect(nextTheme("light")).toBe("escuro");
  });
});

describe("atalhos", () => {
  const ran: string[] = [];
  const list: Shortcut[] = [
    { key: "m", label: "modo", run: () => ran.push("m") },
    { key: "?", label: "ajuda", run: () => ran.push("?") },
  ];
  it("acha pela tecla, sem diferenciar maiúscula", () => {
    expect(matchShortcut({ key: "M" }, list)?.label).toBe("modo");
    expect(matchShortcut({ key: "?" }, list)?.label).toBe("ajuda");
    expect(matchShortcut({ key: "x" }, list)).toBeUndefined();
  });
  it("ignora combinações com Ctrl/Cmd/Alt e quando a pessoa digita", () => {
    expect(matchShortcut({ key: "m", ctrlKey: true }, list)).toBeUndefined();
    expect(matchShortcut({ key: "m", metaKey: true }, list)).toBeUndefined();
    expect(matchShortcut({ key: "m", target: { tagName: "INPUT", type: "text" } }, list)).toBeUndefined();
    expect(matchShortcut({ key: "m", target: { tagName: "TEXTAREA" } }, list)).toBeUndefined();
    expect(matchShortcut({ key: "m", target: { tagName: "INPUT", type: "checkbox" } }, list)?.label).toBe("modo");
  });
  it("reconhece campos editáveis", () => {
    expect(isTypingTarget({ isContentEditable: true })).toBe(true);
    expect(isTypingTarget({ tagName: "SELECT" })).toBe(true);
    expect(isTypingTarget({ tagName: "BUTTON" })).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });
});

describe("dicas de primeiro uso", () => {
  it("abre só na primeira visita", () => {
    expect(initialTour(null)).toEqual({ open: true, index: 0 });
    expect(initialTour("visto").open).toBe(false);
    expect(tourKey("app")).toBe("app:tour:v1");
  });
  it("avança, volta sem passar de zero e fecha no último passo", () => {
    let s = initialTour(null);
    s = tourReducer(s, "next", 3);
    s = tourReducer(s, "next", 3);
    expect(s.index).toBe(2);
    expect(tourReducer(s, "next", 3).open).toBe(false);
    expect(tourReducer({ open: true, index: 0 }, "back", 3).index).toBe(0);
    expect(tourReducer({ open: false, index: 0 }, "restart", 3)).toEqual({ open: true, index: 0 });
    expect(tourReducer(s, "close", 3).open).toBe(false);
  });
});

describe("backup em JSON", () => {
  const validate = (d: unknown) => (Array.isArray(d) ? (d as number[]) : null);
  const now = new Date(2026, 11, 5, 10, 0, 0);
  it("ida e volta preserva os dados", () => {
    const raw = createBackup("meu-app", [1, 2, 3], now);
    const r = parseBackup(raw, "meu-app", validate);
    expect(r.ok && r.data).toEqual([1, 2, 3]);
    expect(backupFileName("meu-app", now)).toBe("meu-app-backup-2026-12-05.json");
  });
  it("recusa JSON inválido, outro app, versão futura e dados fora do formato", () => {
    expect(parseBackup("{", "a", validate)).toMatchObject({ ok: false, error: expect.stringContaining("JSON") });
    expect(parseBackup(createBackup("b", [1], now), "a", validate)).toMatchObject({ ok: false, error: expect.stringContaining("outro app") });
    expect(parseBackup(JSON.stringify({ app: "a", versao: 99, dados: [] }), "a", validate).ok).toBe(false);
    expect(parseBackup(createBackup("a", { x: 1 }, now), "a", validate).ok).toBe(false);
    expect(parseBackup(JSON.stringify([1]), "a", validate).ok).toBe(false);
  });
});
