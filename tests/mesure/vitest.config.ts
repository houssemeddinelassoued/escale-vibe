// Tâche de mesure de l'Atelier 7 : lancée par npm run tache:mesure, jamais par npm test.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    root: 'tests/mesure',
    include: ['facturation.test.ts'],
    reporters: ['verbose'],
  },
});
