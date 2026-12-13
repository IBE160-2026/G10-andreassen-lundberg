import { defineConfig, devices } from '@playwright/test'

// Egne porter, slik at E2E-testene kan kjøres mens utviklingsserverne
// (8000/5173) er i bruk. Begge servere startes av Playwright.
const apiPort = Number(process.env.E2E_API_PORT ?? 8110)
const webPort = Number(process.env.E2E_WEB_PORT ?? 5190)

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${webPort}`,
    locale: 'nb-NO',
    timezoneId: 'Europe/Oslo',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: `uv run uvicorn vaktmatch.main:app --port ${apiPort}`,
      cwd: '../backend',
      env: { VAKTMATCH_LLM_PROVIDER: '', VAKTMATCH_EXPLANATION_ADAPTER: 'standard' },
      url: `http://localhost:${apiPort}/api/health`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: `npm run dev -- --port ${webPort} --strictPort`,
      url: `http://localhost:${webPort}`,
      env: { VAKTMATCH_API_URL: `http://localhost:${apiPort}` },
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
})
