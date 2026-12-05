import { expect, noHorizontalScroll, test } from "./fixtures.ts";

const lead = (page: import("@playwright/test").Page, name: string) => page.locator("table .lead-name", { hasText: name });
const tabs = (page: import("@playwright/test").Page) => page.getByRole("navigation", { name: "Filtrar por status" });

test("modo demonstração: avisa que não há servidor e já traz leads de exemplo @celular", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator(".demo-banner")).toContainText("Modo demonstração");
  await expect(page.getByRole("heading", { name: "Pipeline e follow-ups do dia" })).toBeVisible();
  await expect(lead(page, "Ana Exemplo")).toBeVisible();
  await noHorizontalScroll(page);
});

test("cria um lead, filtra por status, busca e o dado sobrevive ao recarregar", async ({ page }) => {
  await page.goto("./");
  await expect(lead(page, "Ana Exemplo")).toBeVisible();
  const total = Number(await tabs(page).getByRole("button", { name: /^Todos/ }).locator(".count").innerText());

  await page.getByRole("button", { name: "+ Novo lead" }).click();
  const dialog = page.getByRole("dialog", { name: "Novo lead" });
  await dialog.getByRole("button", { name: "Salvar" }).click();
  await expect(dialog.locator(".error").first()).toBeVisible();
  await dialog.getByLabel("Nome *").fill("Elisa Demonstração");
  await dialog.getByLabel("Empresa").fill("Empresa Fictícia");
  await dialog.getByLabel("Contato", { exact: true }).fill("elisa@empresa-ficticia.example");
  await dialog.getByLabel("Status").selectOption("reuniao_agendada");
  await dialog.getByRole("button", { name: "Salvar" }).click();
  await expect(dialog).toBeHidden();

  await expect(tabs(page).getByRole("button", { name: /^Todos/ }).locator(".count")).toHaveText(String(total + 1));
  await tabs(page).getByRole("button", { name: /Reunião agendada/ }).click();
  await expect(lead(page, "Elisa Demonstração")).toBeVisible();
  await expect(lead(page, "Ana Exemplo")).toBeHidden();

  await tabs(page).getByRole("button", { name: /^Todos/ }).click();
  await page.getByRole("searchbox", { name: "Buscar leads" }).or(page.getByLabel("Buscar leads")).first().fill("fictícia");
  await expect(lead(page, "Elisa Demonstração")).toBeVisible();
  await expect(lead(page, "Ana Exemplo")).toBeHidden();

  await page.reload();
  await expect(lead(page, "Elisa Demonstração")).toBeVisible();
});

test("muda o status direto na tabela e restaura os dados de exemplo", async ({ page }) => {
  await page.goto("./");
  await page.getByLabel("Status de Ana Exemplo").selectOption("perdido");
  await tabs(page).getByRole("button", { name: /Perdido/ }).click();
  await expect(lead(page, "Ana Exemplo")).toBeVisible();

  await page.getByRole("button", { name: "Restaurar dados de exemplo" }).click();
  await tabs(page).getByRole("button", { name: /^Todos/ }).click();
  await expect(page.getByLabel("Status de Ana Exemplo")).toHaveValue("novo");
});
