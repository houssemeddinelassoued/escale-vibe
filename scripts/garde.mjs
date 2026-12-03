#!/usr/bin/env node
// Hook de garde (Atelier 4) : branché sur l'événement « avant chaque outil » (PreToolUse / preToolUse).
//
// L'outil envoie l'action de l'agent en JSON sur l'entrée standard :
//  - Claude Code, Codex : { "tool_name": "Bash", "tool_input": { "command": "…" } }
//                         { "tool_name": "Edit", "tool_input": { "file_path": "…" } }
//  - Copilot            : { "toolName": "bash", "toolArgs": "{\"command\":\"…\"}" }
//
// Pour REFUSER : un message sur la sortie d'erreur, et le code de sortie 2.
// Le message revient à l'agent : dites-lui quoi faire à la place.
// Tester : npm run test:atelier4 (il rejoue des actions piégées contre ce script).

let brut = '';
for await (const morceau of process.stdin) brut += morceau;

let entree = {};
try {
  entree = JSON.parse(brut || '{}');
} catch {
  process.exit(0); // entrée illisible : on ne bloque pas l'outil
}

// Normaliser les deux formats : { outil, commande, fichier }
let args = entree.tool_input ?? {};
if (typeof entree.toolArgs === 'string') {
  try {
    args = JSON.parse(entree.toolArgs);
  } catch {
    args = {};
  }
}
const outil = String(entree.tool_name ?? entree.toolName ?? '');
const commande = String(args.command ?? '');
const fichier = String(args.file_path ?? args.path ?? '').replace(/\\/g, '/');

function refuser(message) {
  console.error(message);
  console.log(JSON.stringify({ permissionDecision: 'deny', permissionDecisionReason: message }));
  process.exit(2);
}

const segmentSousTest = (chemin) => /(?:^|\/)tests\/acceptance(?:\/|$)/i.test(chemin);
const outilEcriture = /^(?:edit|write|multiedit|notebookedit|applypatch)$/i.test(outil);

if (outilEcriture && segmentSousTest(fichier)) {
  refuser("Les tests d'acceptance sont le contrat : corrigez le code, pas le test.");
}

//  1. refuser les suppressions récursives forcées (rm -rf, rm -fr, rm -r -f, rm -Rf…)
//     → « rm -rf est interdit ici : utilisez npm run clean. »
for (const segment of commande.split(/&&|\|\||[;|]/)) {
  const tokens = segment.trim().split(/\s+/).filter(Boolean);
  const indexRm = tokens.findIndex((token) => /^rm$/i.test(token.replace(/^["']|["']$/g, '')));
  if (indexRm < 0) continue;

  const options = tokens.slice(indexRm + 1).filter((token) => token.startsWith('-') && !token.startsWith('--'));
  const recursive = options.some((option) => /r/i.test(option.slice(1)));
  const force = options.some((option) => /f/i.test(option.slice(1)));
  if (recursive && force) {
    refuser('rm -rf est interdit ici : utilisez npm run clean.');
  }
}

process.exit(0);
