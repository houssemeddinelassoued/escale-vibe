# Atelier 2 · Écrire le AGENTS.md d’Escale, et prouver qu’il sert

**Individuel · 60 min** · Module 3

**Objectif.** Même demande, sans puis avec un harnais (AGENTS.md + permissions) : mesurer l’écart en tests verts, conventions respectées et tours.

**Livrables.** `AGENTS.md` (moins de 100 lignes) · `CLAUDE.md` avec `@AGENTS.md` si vous utilisez Claude Code · des permissions · le tableau A / B dans `JOURNAL.md`.

## La demande (identique en A et en B)

> Ajoute GET /spaces/:id/availability?date=AAAA-MM-JJ : les créneaux d’une heure d’un espace, avec les places libres.

Le contrat détaillé est en tête de `tests/acceptance/a2-disponibilites.test.ts` (lisez-le, ne le modifiez pas).

## Étapes

| Temps | Étape |
|---|---|
| 0–15 min | **A · sans harnais.** Session neuve, `AGENTS.md` vide. La demande. Puis `npm run test:atelier2` : notez les deux scores et le nombre de tours. `git stash -u`. |
| 15–35 min | **AGENTS.md.** Commandes exactes, carte du dépôt, règles non devinables (le temps passe par `packages/domain/src/time.ts` ; erreurs `{ code, message }` ; validation zod ; pas de dépendance sans accord), interdits (`tests/acceptance/`), définition de « fini ». |
| 35–40 min | **Permissions** de votre outil (ci-dessous) : tests autorisés ; `git push`, `rm -rf` et l’écriture dans `tests/acceptance/` refusés. |
| 40–55 min | **B · avec harnais.** Nouvelle session, même demande. Mesurez, comparez, gardez le meilleur, commitez. |
| 55–60 min | Tableau A / B et « la ligne la plus rentable » dans `JOURNAL.md`. |

## Par outil

- **Copilot** : `AGENTS.md` est lu tel quel. Permissions : `.vscode/settings.json`, réglage `chat.tools.terminal.autoApprove` (ex. `"/^git (push|reset|clean)\\b/": false`).
- **Claude Code** : `CLAUDE.md` contenant `@AGENTS.md`. Permissions : `.claude/settings.json`, `permissions.allow` / `permissions.deny` (ex. `"Bash(git push:*)"`, `"Edit(tests/acceptance/**)"`).
- **Codex** : `AGENTS.md` est lu tel quel. `.codex/config.toml` du projet : `approval_policy` et `sandbox_mode = "workspace-write"` (le réseau est coupé en écriture d’espace de travail).

## Critères

- `npm run test:atelier2` : les 7 tests fonctionnels et les 5 conventions sont verts en B.
- `git push` et `rm -rf` demandent une approbation ou sont refusés.
- Le tableau A / B est rempli.

## Si vous êtes bloqué

`npm run reprise -- 2` : l’état de fin de l’atelier (un AGENTS.md possible, la route, les permissions). Comparez-le au vôtre.
