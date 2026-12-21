import { defineConfig, devices } from "@playwright/test";

/**
 * Testes de tela (Playwright): abrem o app num navegador de verdade.
 *
 * Por padrão usam o Google Chrome que já está instalado na máquina (channel "chrome"),
 * então não é preciso baixar outro navegador. Para usar o navegador próprio do Playwright:
 *   pnpm --filter @planner/web exec playwright install chromium
 *   PLAYWRIGHT_CHANNEL=chromium pnpm test:telas
 */
const channel = process.env.PLAYWRIGHT_CHANNEL ?? "chrome";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3000",
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "computador",
      use: { ...devices["Desktop Chrome"], channel, viewport: { width: 1440, height: 900 } },
    },
    {
      name: "tablet",
      use: { ...devices["Desktop Chrome"], channel, viewport: { width: 768, height: 1024 } },
    },
    {
      name: "celular",
      use: { ...devices["Desktop Chrome"], channel, viewport: { width: 390, height: 844 } },
    },
  ],
  // Sobe o app sozinho se ele ainda não estiver rodando.
  webServer: {
    command: "pnpm dev",
    url: "http://localhost:3000/entrar",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
