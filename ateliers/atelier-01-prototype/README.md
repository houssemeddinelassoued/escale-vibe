# Atelier 1 · Vibe-coder un prototype, puis le critiquer

**Individuel · 50 min** · Module 2

**Objectif.** Ressentir la vitesse *et* le coût du vibe coding pur : 20 minutes sans lire le code, puis 20 minutes à mesurer ce qu’on a vraiment obtenu.

**Livrables.** Une branche `proto/carte`, jetée à la fin. Trois leçons dans `JOURNAL.md`.

## Étapes

| Temps | Étape |
|---|---|
| 0–2 min | `git switch -c proto/carte` · `npm run dev` |
| 2–22 min | **Vibe pur.** Demandez à votre agent : *« une carte des espaces disponibles, avec filtres par type et par créneau »*. Acceptez tout. Ne lisez pas le code. Relancez s’il casse. |
| 22–25 min | **Arrêt.** `npm run test:atelier1` : notez le score. |
| 25–40 min | **Critique.** Remplissez la grille ci-dessous, puis `git diff --stat main`. |
| 40–50 min | Trois leçons dans `JOURNAL.md`, puis `git switch main`. On jette la branche ; on garde les leçons. |

## La grille

`npm run test:atelier1` vérifie huit points automatiquement. Complétez à la main :

| Question | Votre réponse |
|---|---|
| Combien de fichiers touchés ? Combien de lignes ? | |
| Des dépendances ajoutées ? Lesquelles, et étaient-elles nécessaires ? | |
| Du code dupliqué entre l’interface et `packages/domain` ? | |
| Des tests écrits ? Passent-ils ? | |
| Le fuseau horaire : Montréal s’affiche-t-il à la bonne heure ? | |
| La capacité : une salle pleine est-elle proposée ? | |
| Un secret, une URL, une valeur en dur ? | |
| Pourriez-vous expliquer ce code en revue, ligne par ligne ? | |

## Par outil

- **Copilot** : Chat de VS Code, agent par défaut, approbations manuelles.
- **Claude Code** : `claude` dans le terminal du dépôt, mode par défaut (il demande avant d’écrire).
- **Codex** : extension VS Code ou `codex`, approbations par défaut.

## Si vous êtes bloqué

L’interface ne démarre pas ? `npm install` puis `npm run dev`. Rien ne s’affiche au bout de 10 minutes : notez-le, c’est aussi une leçon.
