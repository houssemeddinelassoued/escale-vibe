// Contrat : ne pas modifier (vérifié par npm run garde).
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/*/src/**/*.test.ts', 'apps/*/src/**/*.test.ts', 'tests/acceptance/**/*.test.ts'],
    exclude: ['**/node_modules/**', 'tests/e2e/**', 'tests/mesure/**'],
    testTimeout: 20_000,
    fileParallelism: false,
  },
});
