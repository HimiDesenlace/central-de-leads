import { defineConfig, devices } from "@playwright/test";

// Testa o build de produção (vite preview) no mesmo caminho do GitHub Pages.
// Local: PW_CHROME=/usr/bin/google-chrome usa o Chrome instalado; no CI o workflow instala o Chromium do Playwright.
const URL = "http://localhost:4107/central-de-leads/";
const launchOptions = process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {};

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: URL,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "retain-on-failure",
    serviceWorkers: "block",
    launchOptions,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], launchOptions } },
    { name: "celular", use: { ...devices["Pixel 7"], launchOptions }, grep: /@celular/ },
  ],
  webServer: {
    command: "npm run preview",
    url: URL,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
