// npm run clean : supprime les dossiers générés, et seulement eux.
import { rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
for (const d of ['apps/web/dist', 'test-results', 'playwright-report']) {
  rmSync(join(racine, d), { recursive: true, force: true });
  console.log(`  ✔ ${d}`);
}
