// Points de reprise : npm run reprise -- 4
//
// Place votre copie dans l'état « fin de l'Atelier 4 » (et de tous les précédents), pour démarrer
// l'atelier suivant même si celui-ci n'est pas terminé. Vos fichiers remplacés sont d'abord
// sauvegardés dans .reprises-sauvegardes/.
//
//   2, 3, 4, 5, 6   fin de l'atelier
//   3a              la spec des conflits complète (Atelier 3 bloqué à la spec)
//   p1, p2, p3      projet final : spec et plan · tests rouges · domaine au vert
//
// Les paquets sont volontairement illisibles (compressés) : l'agent ne doit pas y « trouver
// la réponse » pendant que vous travaillez.

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const ORDRE = ['02', '03a', '03', '04', '05', '06', 'p1', 'p2', 'p3'];
const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = String(process.argv[2] ?? '').toLowerCase();
const id = /^\d$/.test(arg) ? `0${arg}` : /^\da$/.test(arg) ? `0${arg}` : arg;

if (!ORDRE.includes(id)) {
  console.error('Usage : npm run reprise -- N   (N parmi : 2, 3a, 3, 4, 5, 6, p1, p2, p3)');
  console.error('Exemple : npm run reprise -- 4   → état de fin de l’Atelier 4, pour démarrer l’Atelier 5.');
  process.exit(1);
}

const horodatage = new Date().toISOString().replace(/[:.]/g, '-');
const sauvegarde = join(racine, '.reprises-sauvegardes', `avant-reprise-${id}-${horodatage}`);
let remplaces = 0;
let ecrits = 0;

for (const etape of ORDRE.slice(0, ORDRE.indexOf(id) + 1)) {
  const fichier = join(racine, 'reprises', `fin-${etape}.paquet`);
  if (!existsSync(fichier)) {
    console.error(`Paquet manquant : reprises/fin-${etape}.paquet`);
    process.exit(1);
  }
  const brut = readFileSync(fichier, 'utf8').replace(/\s+/g, '');
  const paquet = JSON.parse(gunzipSync(Buffer.from(brut, 'base64')).toString('utf8'));
  for (const [chemin, contenu] of Object.entries(paquet.fichiers)) {
    const cible = join(racine, ...chemin.split('/'));
    if (existsSync(cible)) {
      if (readFileSync(cible, 'utf8').replace(/\r\n/g, '\n') === contenu) continue;
      const copie = join(sauvegarde, ...chemin.split('/'));
      mkdirSync(dirname(copie), { recursive: true });
      copyFileSync(cible, copie);
      remplaces++;
    }
    mkdirSync(dirname(cible), { recursive: true });
    writeFileSync(cible, contenu);
    ecrits++;
    console.log(`  ✔ ${chemin}  (${etape})`);
  }
}

console.log(`\nReprise ${arg} appliquée : ${ecrits} fichier(s) écrit(s).`);
if (remplaces > 0) console.log(`Vos ${remplaces} fichier(s) remplacé(s) sont sauvegardés dans ${sauvegarde}`);
console.log('Pensez à commiter cet état (git add -A && git commit -m "reprise"), puis notez dans JOURNAL.md ce qui a coincé.');
