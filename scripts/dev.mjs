// npm run dev : l'API (http://localhost:4310) et l'interface (http://localhost:5173), ensemble.
// Ctrl+C arrête les deux.
import { spawn } from 'node:child_process';

const lancer = (nom, commande) => {
  const p = spawn(commande, { shell: true, stdio: ['ignore', 'pipe', 'pipe'] });
  const prefixe = (d) =>
    String(d)
      .split(/\r?\n/)
      .filter(Boolean)
      .map((l) => `[${nom}] ${l}`)
      .join('\n');
  p.stdout.on('data', (d) => console.log(prefixe(d)));
  p.stderr.on('data', (d) => console.error(prefixe(d)));
  return p;
};

const enfants = [lancer('api', 'npm run dev -w apps/api'), lancer('web', 'npm run dev -w apps/web')];
const arreter = () => {
  for (const e of enfants) e.kill();
  process.exit(0);
};
process.on('SIGINT', arreter);
process.on('SIGTERM', arreter);
