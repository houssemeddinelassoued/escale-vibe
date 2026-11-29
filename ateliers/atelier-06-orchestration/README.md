# Atelier 6 · Explorateur, implémenteur, relecteur : l’export iCal

**Individuel · 45 min** · Module 7

**Objectif.** Livrer l’issue #57 avec **deux sous-agents en lecture seule** (explorateur, relecteur), et ouvrir une **pull request** sur votre dépôt qui en garde la trace.

**Livrables.** Deux fichiers d’agents dans votre outil · branche `atelier6` · une PR · les tokens du contexte principal dans `JOURNAL.md`.

## Issue #57 · Exporter mes réservations en iCal

> En tant que membre, je veux ajouter mes réservations à mon agenda.
> `GET /members/:id/reservations.ics` renvoie un calendrier iCal (RFC 5545) de mes réservations confirmées,
> à l’heure locale de chaque espace. Le contrat détaillé est en tête de `tests/acceptance/a6-ical.test.ts`.

## Étapes

| Temps | Étape |
|---|---|
| 0–10 min | **Définir** l’explorateur et le relecteur, outils en lecture seule (ci-dessous). Description : *quand* déléguer. |
| 10–25 min | **Explorer.** *« Délègue à l’explorateur : où et comment exporter les réservations ? Résumé d’une page. »* Puis le plan. |
| 25–40 min | **Implémenter.** Tests rouges, code : skill `regle-metier` et hook de garde actifs. |
| 40–45 min | **Relire et livrer.** Le relecteur relit le diff ; corrections ; PR avec son résumé et ses remarques. |

## Définir un sous-agent en lecture seule

- **Copilot** : `.github/agents/relecteur.agent.md`, en-tête `tools: ['read', 'search']`.
- **Claude Code** : `.claude/agents/relecteur.md`, en-tête `tools: Read, Grep, Glob`.
- **Codex** : `.codex/agents/relecteur.toml`, avec `sandbox_mode = "read-only"` et `developer_instructions` (format récent : vérifiez votre version).

Le nom du fichier contient `explor…` ou `relect…`. Pas de sous-agents utilisables chez vous ? Deux sessions neuves avec la même consigne, et notez la différence.

## Critères

- `npm run test:atelier6` vert.
- Les deux agents sans droit d’écriture.
- La PR contient les remarques du relecteur.

## Si vous êtes bloqué

`npm run reprise -- 6`.
