// npm run verifier-poste : votre poste est-il prêt pour les trois jours ?
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const executer = (cmd) => {
  const r = spawnSync(cmd, { shell: true, encoding: 'utf8', cwd: racine, timeout: 30_000 });
  return r.status === 0 ? (r.stdout || r.stderr).trim().split('\n')[0] : null;
};

let bloquants = 0;
const ligne = (ok, libelle, detail = '', bloquant = true) => {
  if (!ok && bloquant) bloquants++;
  console.log(`  ${ok ? '✔' : bloquant ? '✖' : '–'} ${libelle}${detail ? `  ${detail}` : ''}`);
};

console.log('\nEscale · vérification du poste\n');

const majeur = Number(process.versions.node.split('.')[0]);
ligne(majeur >= 22, `Node.js ${process.versions.node}`, majeur >= 22 ? '' : '→ installez Node 22 ou plus récent');
const git = executer('git --version');
ligne(Boolean(git), git ?? 'Git', git ? '' : '→ installez Git');
ligne(existsSync(join(racine, 'node_modules', 'vitest')), 'Dépendances installées', existsSync(join(racine, 'node_modules', 'vitest')) ? '' : '→ npm install');

const cache = process.env.PLAYWRIGHT_BROWSERS_PATH ?? (process.platform === 'win32' ? join(process.env.LOCALAPPDATA ?? '', 'ms-playwright') : process.platform === 'darwin' ? join(homedir(), 'Library', 'Caches', 'ms-playwright') : join(homedir(), '.cache', 'ms-playwright'));
const chromium = existsSync(cache) && spawnSync(process.platform === 'win32' ? 'dir /b' : 'ls', [cache], { shell: true, encoding: 'utf8' }).stdout.includes('chromium');
ligne(chromium, 'Navigateur Playwright (Jour 2)', chromium ? '' : '→ npx playwright install chromium', false);

// L'API démarre-t-elle ?
const sante = spawnSync(
  process.execPath,
  [
    '--import',
    'tsx',
    '-e',
    "const { creerApp } = await import('./apps/api/src/app.ts'); const { serveur } = creerApp(); serveur.listen(0, async () => { const r = await fetch(`http://localhost:${serveur.address().port}/health`); console.log(r.status); serveur.close(); });",
  ],
  { cwd: racine, encoding: 'utf8', timeout: 30_000 },
);
ligne(sante.stdout.trim() === '200', 'L’API d’Escale démarre', sante.stdout.trim() === '200' ? '' : '→ npm install, puis relancez');

console.log('\nVotre agent (au moins un) :');
const agents = [
  ['code --version', 'VS Code (Copilot y est intégré)'],
  ['claude --version', 'Claude Code'],
  ['codex --version', 'Codex CLI'],
  ['copilot --version', 'Copilot CLI'],
];
let unAgent = false;
for (const [cmd, nom] of agents) {
  const v = executer(cmd);
  if (v) unAgent = true;
  ligne(Boolean(v), nom, v ?? '', false);
}
if (!unAgent) {
  bloquants++;
  console.log('  ✖ Aucun agent trouvé en ligne de commande : vérifiez au moins l’extension de votre agent dans VS Code.');
}

console.log(bloquants === 0 ? '\n✔ Poste prêt. Bonne formation !\n' : `\n✖ ${bloquants} point(s) à régler avant le début (voir ci-dessus).\n`);
process.exitCode = bloquants === 0 ? 0 : 1;
