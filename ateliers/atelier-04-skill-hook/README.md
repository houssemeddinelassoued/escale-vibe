# Atelier 4 · Une skill et un hook, portables entre outils

**Individuel · 50 min** · Module 5

**Objectif.** Transformer la méthode de l’Atelier 3 en **skill `regle-metier`**, et protéger le contrat par un **hook de garde**. Le tout lu par votre outil, et prêt pour les deux autres.

**Livrables.** `.agents/skills/regle-metier/SKILL.md` + `gabarit-spec.md` · `scripts/garde.mjs` complété · la déclaration du hook pour votre outil · une ligne dans `JOURNAL.md`.

## Étapes

| Temps | Étape |
|---|---|
| 0–15 min | **Skill.** `SKILL.md` : `name: regle-metier` et une **description qui dit quand** (« ajouter ou modifier une règle métier d’Escale… avant d’écrire du code dans packages/domain »). Le corps : les étapes de ce matin, courtes. `gabarit-spec.md` à côté, cité dans le corps. |
| 15–30 min | **Test de la skill.** Session neuve : *« ajoute le tarif heures creuses »*. S’est-elle chargée sans être nommée ? Les étapes sont-elles suivies ? Sinon, réécrivez la description. |
| 30–45 min | **Hook.** Complétez `scripts/garde.mjs` (les deux TODO), déclarez-le pour votre outil, provoquez un refus pour de vrai. |
| 45–50 min | `npm run test:atelier4` rejoue des actions piégées contre votre script. |

## Où ranger la skill

- **Copilot** et **Codex** : `.agents/skills/regle-metier/` (Copilot lit aussi `.github/skills/`).
- **Claude Code** : `.claude/skills/regle-metier/` : un lien symbolique vers `.agents/skills/regle-metier` (sous Windows : mode développeur, ou une copie).

## Déclarer le hook

- **Claude Code** : `.claude/settings.json`, `hooks.PreToolUse`, `matcher: "Bash|Edit|Write|MultiEdit"`, commande `node scripts/garde.mjs`. Code de sortie 2 = action bloquée.
- **Copilot** (CLI, agent cloud) : `.github/hooks/garde.json`, `hooks.preToolUse`, `"bash": "node scripts/garde.mjs"`.
- **Codex** (bêta) : `.codex/hooks.json`, `hooks.PreToolUse`, à activer dans la configuration.

Formats relevés le 28 nov. 2026 : vérifiez la documentation de votre version.

## Critères

- `npm run test:atelier4` vert.
- La skill se charge sans être nommée (noté dans `JOURNAL.md`).
- `rm -rf` et l’écriture dans `tests/acceptance/` sont refusés.

## Si vous êtes bloqué

`npm run reprise -- 4`. Un hook exécute du code avec vos droits : lisez celui de la reprise avant de l’activer.
