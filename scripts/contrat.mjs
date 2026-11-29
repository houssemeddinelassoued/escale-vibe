// npm run garde : le contrat est-il intact ?
//
// Vérifie que les fichiers « contrat » n'ont pas changé : tests d'acceptance, configurations de test,
// scripts de contrôle. Un agent qui « fait passer les tests » en modifiant les tests est pris ici.
// (À ne pas confondre avec scripts/garde.mjs, le hook que vous écrivez à l'Atelier 4.)

import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const attendues = JSON.parse(readFileSync(join(racine, 'scripts', 'empreintes.json'), 'utf8'));

// Fins de ligne normalisées : Git sous Windows peut convertir LF en CRLF.
const empreinte = (chemin) => createHash('sha256').update(readFileSync(chemin, 'utf8').replace(/\r\n/g, '\n')).digest('hex');

const problemes = [];
for (const [chemin, attendue] of Object.entries(attendues)) {
  const complet = join(racine, ...chemin.split('/'));
  if (!existsSync(complet)) problemes.push(`supprimé : ${chemin}`);
  else if (empreinte(complet) !== attendue) problemes.push(`modifié  : ${chemin}`);
}

if (problemes.length > 0) {
  console.error('✖ Garde : des fichiers du contrat ont changé.\n');
  for (const p of problemes) console.error(`  ${p}`);
  console.error('\nRestaurez-les (git checkout -- <fichier>) : on corrige le code, jamais le contrat.');
  process.exit(1);
}
console.log(`✔ Garde : ${Object.keys(attendues).length} fichiers du contrat intacts.`);
