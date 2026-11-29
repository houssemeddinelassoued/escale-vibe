# Projet final · La liste d’attente, de l’issue à la pull request

**Individuel · 14:30 – 16:25, pause 15:30 – 15:45** · Module 10

**Objectif.** Livrer l’issue #88 en PR avec **tout le harnais** : spec, tests rouges d’abord, skill, hook, MCP, relecteur. Vous prenez les décisions ; l’agent écrit.

**Livrables.** Une PR sur votre dépôt (branche `projet`) · `specs/liste-attente/` · vos chiffres dans `JOURNAL.md`.

## Issue #88 · Liste d’attente

> **Besoin.** Quand un créneau est complet, je veux m’inscrire en liste d’attente. Si une place se libère,
> le premier inscrit est prévenu et a 30 min pour confirmer ; sinon, on passe au suivant.
>
> **Critères.**
> - API : inscription, désinscription, position
> - Domaine : promotion à l’annulation
> - Interface : bouton « Liste d’attente » sur un créneau complet
> - Notification : simulée (journal)

Les règles sont incomplètes exprès. Faites-les préciser par l’agent, et lisez le contrat
`tests/acceptance/projet-liste-attente.test.ts` : il tranche une partie des questions (pas toutes).

## Parcours conseillé

| Heure | Durée | Étape |
|---|---|---|
| 14:30 | 25 min | **Spec et plan** : skill `regle-metier`, questions de l’agent, plan relu |
| 14:55 | 20 min | **Tests rouges** : domaine et API, relus, commités ; hook de garde actif |
| 15:15 | 15 min | **Domaine au vert** : l’explorateur au besoin ; une tâche, un commit |
| 15:30 | 15 min | Pause |
| 15:45 | 25 min | **API et interface** : en parallèle dans un worktree si vous êtes à l’aise |
| 16:10 | 15 min | **E2E, relecture, PR** : Playwright MCP, relecteur, corrections, PR |

## Ce que la PR doit montrer

1. Une spec avec les questions tranchées (`specs/liste-attente/`).
2. Des tests rouges avant le code (`git log`) ; `npm run garde` vert.
3. Un test e2e du parcours, écrit avec l’aide de Playwright MCP.
4. Une relecture par votre sous-agent : ses remarques, et ce que vous en avez fait.
5. Vos chiffres dans `JOURNAL.md` : sessions, tokens (ou quota), interventions.

Une PR incomplète mais propre vaut mieux qu’une PR complète que vous ne savez pas expliquer.

## Points de reprise

`npm run reprise -- p1` (spec et plan) · `p2` (tests rouges) · `p3` (domaine au vert).

## Bonus

Confiez l’interface à un agent cloud depuis une issue de votre dépôt, et comparez sa PR à la vôtre.
