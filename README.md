# Escale · dépôt des ateliers

Escale est un réseau **fictif** d’espaces de coworking : postes, bureaux, salles, à Lyon et à Montréal.
Ce dépôt est le fil rouge de la formation **Vibe Coding avancé pour développeurs** (Docaposte Institute, 3 jours).
Chaque atelier ajoute une brique, avec l’agent de votre choix : **GitHub Copilot**, **Claude Code** ou **Codex**
(Cursor ou Antigravity conviennent aussi).

## Démarrer

1. **Use this template › Create a new repository** dans votre compte GitHub (jamais de push sur le modèle).
2. `git clone` de **votre** dépôt, puis `npm install` (Node 22 ou plus récent).
3. `npm run verifier-poste` doit afficher « Poste prêt ».
4. Jour 2 : `npx playwright install chromium`.

Pas de compte GitHub ? **Code › Download ZIP**, décompressez, puis `git init` et un premier commit.

## Le dépôt

| Dossier | Contenu |
|---|---|
| `packages/domain/` | les règles métier pures : espaces, réservations, tarifs, le temps (`time.ts`) |
| `apps/api/` | l’API Node (http://localhost:4310) |
| `apps/web/` | l’interface React + Vite (http://localhost:5173) |
| `tests/acceptance/` | **le contrat** : un fichier par atelier, à ne jamais modifier |
| `tests/e2e/` | vos tests de bout en bout (Atelier 5) |
| `specs/` | vos spécifications (Atelier 3 et projet) |
| `ateliers/` | un énoncé par atelier, étapes minutées |
| `reprises/` | des points de reprise, si vous êtes bloqué |
| `AGENTS.md` | vide au départ : vous l’écrivez (Atelier 2) |
| `JOURNAL.md` | votre journal : temps, tokens, ce qui a marché |

## Commandes

```bash
npm run dev                 # API + interface
npm test                    # tous les tests (ils sont rouges au départ : c'est normal)
npm run check               # types (TypeScript)
npm run test:atelier3       # le contrat d'un atelier : 1 à 6, ou test:projet
npm run garde               # le contrat est-il intact ?
npm run reprise -- 4        # rattraper : état de fin de l'Atelier 4 (2, 3a, 3, 4, 5, 6, p1, p2, p3)
npm run tache:mesure        # la tâche de référence de l'Atelier 7
```

## Les ateliers

| | Atelier | Durée | Contrat |
|---|---|---|---|
| 1 | [Prototype jetable, puis critique](ateliers/atelier-01-prototype/README.md) | 50 min | `test:atelier1` (grille) |
| 2 | [AGENTS.md mesuré](ateliers/atelier-02-harnais/README.md) | 60 min | `test:atelier2` |
| 3 | [Spec, plan, TDD : la règle des conflits](ateliers/atelier-03-spec/README.md) | 75 min | `test:atelier3` |
| 4 | [Une skill et un hook portables](ateliers/atelier-04-skill-hook/README.md) | 50 min | `test:atelier4` |
| 5 | [MCP : l’agent teste l’interface](ateliers/atelier-05-mcp/README.md) | 45 min | `test:atelier5` |
| 6 | [Orchestration : l’export iCal](ateliers/atelier-06-orchestration/README.md) | 45 min | `test:atelier6` |
| 7 | [Installer un outil, mesurer, décider](ateliers/atelier-07-plugin/README.md) | 30 min | `tache:mesure` |
| P | [Projet final : la liste d’attente](ateliers/projet-liste-attente/README.md) | 1 h 55 | `test:projet` |

Les tests d’un atelier sont **rouges au départ**. Un agent qui « répare » un test au lieu du code est pris par `npm run garde`.

---

Données fictives. Toute ressemblance avec un espace de coworking existant serait fortuite.
