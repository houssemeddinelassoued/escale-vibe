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

// TODO Atelier 4 :
//  1. refuser les suppressions récursives forcées (rm -rf, rm -fr, rm -r -f, rm -Rf…)
//     → « rm -rf est interdit ici : utilisez npm run clean. »
//  2. refuser toute écriture dans tests/acceptance/ (Edit, Write, MultiEdit… quel que soit le chemin)
//     → « Les tests d'acceptance sont le contrat : corrigez le code, pas le test. »
void outil;
void commande;
void fichier;
void refuser;

process.exit(0);
