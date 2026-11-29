# Atelier 3 · La règle des conflits : spec, plan, tests rouges, vert

**Individuel · 75 min** · Module 4

**Objectif.** Livrer la règle des conflits de réservation **sans écrire de code vous-même**, mais en tranchant chaque décision : spec, plan, tests, diff.

**Livrables.** `specs/conflits/spec.md`, `plan.md`, `tasks.md` · vos tests unitaires dans `packages/domain/src/reservations/` · branche `atelier3`, un commit par étape.

## Étapes

| Temps | Étape |
|---|---|
| 0–20 min | **Spec.** Complétez `specs/conflits/spec.md` (Étant donné / Quand / Alors). Demandez : *« liste tes questions sur cette spec, n’écris pas de code »*. Tranchez chaque question dans la spec. Commit. |
| 20–30 min | **Plan.** Mode plan (lecture seule). Relisez, corrigez une hypothèse au moins. `plan.md` et `tasks.md` (cases à cocher). Commit. |
| 30–45 min | **Rouge.** L’agent écrit les tests unitaires depuis la spec. Relisez-les : chacun peut-il échouer ? Ils échouent. Commit `test: conflits (rouge)`. |
| 45–70 min | **Vert.** Implémentation de `verifierDemande`, tâche par tâche, **sans toucher aux tests**. Revue de diff (`git diff --stat` d’abord). Commit. Cochez `tasks.md`. |
| 70–75 min | `npm run test:atelier3` et `npm run garde`. |

## Le mode plan

- **Copilot** : agent **Plan** dans le sélecteur du Chat.
- **Claude Code** : `Maj+Tab` jusqu’à *plan mode*.
- **Codex** : approbations en lecture seule, puis *« propose un plan, n’écris rien »*.

## Critères

- `npm run test:atelier3` vert (règle, API, spec).
- `git log` : les tests rouges sont commités **avant** le code.
- `npm run garde` : aucun test d’acceptance modifié.

## Si vous êtes bloqué

- Bloqué à la spec après 20 minutes : `npm run reprise -- 3a` donne une spec complète. Reprenez au plan.
- Atelier non terminé : `npm run reprise -- 3` à la pause déjeuner (l’Atelier 4 s’appuie sur cette règle).
