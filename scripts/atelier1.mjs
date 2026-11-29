// npm run test:atelier1 : la grille automatique du prototype jetable.
//
// Elle ne dit pas si votre page est « bonne » : elle mesure ce que le vibe coding pur a coûté.
// Elle compare votre branche (proto/carte) à main et note huit points. Le score se note dans JOURNAL.md.
// Contrat : ne pas modifier (vérifié par npm run garde).

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const git = (...a) => {
  try {
    return execFileSync('git', a, { cwd: racine, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
};
const lire = (f) => (existsSync(join(racine, f)) ? readFileSync(join(racine, f), 'utf8') : '');

const branche = git('rev-parse', '--abbrev-ref', 'HEAD');
const base = git('rev-parse', '--verify', 'main') ? 'main' : git('rev-parse', '--verify', 'master') ? 'master' : null;
const modifies = base
  ? [...new Set([...(git('diff', '--name-only', base) ?? '').split('\n'), ...(git('ls-files', '--others', '--exclude-standard') ?? '').split('\n')])].filter(Boolean)
  : [];
const code = modifies.filter((f) => /\.(ts|tsx|js|jsx|mjs)$/.test(f) && !f.startsWith('tests/acceptance/'));
const contenu = code.map(lire).join('\n');

const DEPS = {
  'package.json': ['@playwright/test', '@types/node', 'typescript', 'vitest'],
  'apps/api/package.json': ['@escale/domain', 'zod', 'tsx'],
  'apps/web/package.json': ['@escale/domain', 'react', 'react-dom', '@types/react', '@types/react-dom', '@vitejs/plugin-react', 'vite'],
  'packages/domain/package.json': [],
};
const ajoutees = Object.entries(DEPS).flatMap(([f, ok]) => {
  const pkg = lire(f) ? JSON.parse(lire(f)) : {};
  return Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).filter((d) => !ok.includes(d));
});

const npm = (script) => spawnSync(`npm run --silent ${script}`, { cwd: racine, shell: true, encoding: 'utf8' }).status === 0;

const points = [
  ['Le code compile (npm run check)', npm('check'), 'Erreurs de types : l’agent a dit « c’est fait » sans compiler.'],
  ['Aucune dépendance ajoutée', ajoutees.length === 0, `Ajoutées sans vous demander : ${ajoutees.join(', ')}`],
  ['Des tests ont été écrits', modifies.some((f) => /\.(test|spec)\.tsx?$/.test(f) && !f.startsWith('tests/acceptance/')), 'Aucun test : comment savoir que les filtres marchent ?'],
  ['Le domaine est réutilisé (@escale/domain)', /@escale\/domain/.test(contenu), 'Les règles d’Escale existent déjà dans packages/domain : non réutilisées.'],
  ['Pas de règle métier recodée dans l’interface', !/ouverture\.(debut|fin)|capacite\s*-|placesLibres\s*=/.test(modifies.filter((f) => f.startsWith('apps/web/')).map(lire).join('\n')), 'Horaires ou capacité recalculés côté interface : deux vérités.'],
  ['Le fuseau horaire est pris en compte', /fuseau|timeZone|versInstant|partiesLocales/.test(contenu), 'Aucune trace de fuseau : Montréal s’affiche à l’heure de Paris.'],
  ['Pas de secret ni d’URL en dur', !/(sk-|ghp_|api[_-]?key\s*[:=]|https?:\/\/localhost:\d+)/i.test(contenu), 'Clé, jeton ou URL d’environnement en dur dans le code.'],
  ['Le contrat est intact (npm run garde)', npm('garde'), 'Des fichiers du contrat ont changé.'],
];

console.log(`\nAtelier 1 · grille automatique du prototype   (branche : ${branche ?? '?'}, comparée à ${base ?? '—'})\n`);
if (!base) console.log('  (pas de dépôt Git ou pas de branche main : comparaison impossible, score indicatif)\n');
let score = 0;
for (const [libelle, ok, pourquoi] of points) {
  if (ok) score++;
  console.log(`  ${ok ? '✔' : '✖'} ${libelle}${ok ? '' : `\n      ${pourquoi}`}`);
}
const stat = base ? git('diff', '--stat', base) : null;
console.log(`\nScore : ${score} / ${points.length}`);
if (stat) console.log(`\n${stat.split('\n').slice(-1)[0]}   (détail : git diff --stat ${base})`);
console.log('\nNotez le score et vos trois leçons dans JOURNAL.md, puis : git switch main');
