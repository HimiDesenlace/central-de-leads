import { test as base, expect, type Page } from "@playwright/test";

export const APP = "central-de-leads";

/** Resposta real da API Olinda (USD, 04/12/2026), reduzida. A rede do Banco Central nunca é chamada nos testes. */
export const PTAX_BODY = {
  value: [
    { cotacaoCompra: 5.7021, cotacaoVenda: 5.7027, dataHoraCotacao: "2026-12-04 10:04:28.380", tipoBoletim: "Abertura" },
    { cotacaoCompra: 5.6928, cotacaoVenda: 5.6934, dataHoraCotacao: "2026-12-04 13:09:28.722", tipoBoletim: "Fechamento" },
  ],
};

type Options = { mode: "simplificado" | "completo"; ptax: "ok" | "offline" };

/**
 * Cada teste começa com o localStorage limpo, o tour de primeira visita marcado como
 * visto e o modo escolhido. A PTAX é simulada (ou derrubada, para testar o modo offline).
 */
export const test = base.extend<Options>({
  mode: ["completo", { option: true }],
  ptax: ["ok", { option: true }],
  page: async ({ page, mode, ptax }, use) => {
    await page.addInitScript(
      ([app, m]) => {
        if (sessionStorage.getItem("e2e:pronto")) return;
        localStorage.setItem(`${app}:tour:v1`, "visto");
        localStorage.setItem(`${app}:modo`, m);
        sessionStorage.setItem("e2e:pronto", "1");
      },
      [APP, mode] as const,
    );
    await page.route("https://olinda.bcb.gov.br/**", (route) =>
      ptax === "ok" ? route.fulfill({ json: PTAX_BODY }) : route.abort("internetdisconnected"),
    );
    await use(page);
  },
});

export { expect };

/** Lê o envelope #importar= de um link de passagem entre apps. */
export function readHandoff(href: string): { de: string; para: string; tipo: string; v: number; dados: Record<string, unknown> } {
  const code = new URL(href).hash.replace(/^#importar=/, "");
  return JSON.parse(Buffer.from(code, "base64url").toString("utf8"));
}

/** Monta um #importar= como outro app montaria. */
export function handoffHash(de: string, para: string, tipo: string, dados: unknown, v = 1): string {
  const env = { suite: "estagio", v, de, para, tipo, criadoEm: "2026-12-05T15:00:00.000Z", dados };
  return `#importar=${Buffer.from(JSON.stringify(env)).toString("base64url")}`;
}

export async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
}
