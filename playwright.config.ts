// Contrat : ne pas modifier (vérifié par npm run garde).
// Lance l'API (port 4310) et l'interface (port 5310), puis les tests *.spec.ts :
// tests/acceptance/ (le contrat) et tests/e2e/ (les vôtres).
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  testMatch: ['acceptance/**/*.spec.ts', 'e2e/**/*.spec.ts'],
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:5310', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'npm run start -w apps/api',
      url: 'http://localhost:4310/health',
      env: { PORT: '4310', ESCALE_MAINTENANT: '2026-12-06T09:00:00Z' },
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: 'npm run dev -w apps/web -- --port 5310 --strictPort',
      url: 'http://localhost:5310',
      env: { ESCALE_API: 'http://localhost:4310' },
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
