// npm run tache:mesure : la tâche de référence de l'Atelier 7.
//
// Lance un vieux test de facturation qui échoue, au milieu de 300 lignes de journal.
// Vous demandez ensuite à l'agent : « trouve pourquoi ce test échoue », et vous mesurez
// ce que ça coûte (tokens, tours), sans puis avec l'outil que vous évaluez.
//
//   npm run tache:mesure              lance la tâche
//   npm run tache:mesure -- --reset   remet le module à son état d'origine (avant la mesure B)

import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const module = join(racine, 'tests', 'mesure', 'facturation-legacy.ts');

if (process.argv.includes('--reset')) {
  const brut = readFileSync(join(racine, 'reprises', 'mesure.paquet'), 'utf8').replace(/\s+/g, '');
  writeFileSync(module, gunzipSync(Buffer.from(brut, 'base64')).toString('utf8'));
  console.log('✔ tests/mesure/facturation-legacy.ts remis à son état d’origine. Nouvelle session, même demande.');
  process.exit(0);
}

const r = spawnSync('npx vitest run --config tests/mesure/vitest.config.ts', { cwd: racine, shell: true, stdio: 'inherit' });
console.log('\nÀ vous : dans une session NEUVE de votre agent, demandez « trouve pourquoi ce test échoue ».');
console.log('Notez dans JOURNAL.md : tokens (ou % de contexte), tours, temps, et si la cause trouvée est la bonne.');
process.exitCode = r.status ?? 1;
