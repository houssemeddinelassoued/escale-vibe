# Atelier 5 · L’agent teste l’interface : trouver le bogue, écrire le test

**Individuel · 45 min** · Module 6

**Objectif.** Brancher **Playwright MCP**, faire parcourir la réservation à l’agent, lui faire trouver le bogue d’interface, puis le figer dans un **test e2e** avant la correction.

**Livrables.** La déclaration MCP versionnée · `tests/e2e/reservation.spec.ts` · une ligne dans `JOURNAL.md`.

## Avant de commencer

`npx playwright install chromium` (une fois). L’interface a besoin de l’Atelier 2 (disponibilités) : sinon `npm run reprise -- 4`.

## Étapes

| Temps | Étape |
|---|---|
| 0–10 min | **Brancher.** Déclarez `@playwright/mcp` (ci-dessous), `npm run dev`, vérifiez que les outils `browser_*` apparaissent. |
| 10–25 min | **Explorer.** *« Ouvre http://localhost:5173, réserve la Salle Rhône demain à 12:00, puis essaie un créneau complet. Décris ce que tu vois. »* |
| 25–35 min | **Figer.** Un test e2e qui reproduit le bogue (bouton actif sur un créneau complet), rouge, commité. Lancez-le : `npx playwright test tests/e2e`. |
| 35–45 min | **Corriger.** Le correctif, le test passe au vert ; l’agent revérifie dans le navigateur. `npm run test:atelier5`. |

## Déclarer Playwright MCP

- **Copilot** : `.vscode/mcp.json` → `{ "servers": { "playwright": { "command": "npx", "args": ["@playwright/mcp@latest"] } } }`
- **Claude Code** : `.mcp.json` → `{ "mcpServers": { "playwright": { … } } }` ou `claude mcp add playwright -- npx @playwright/mcp@latest`
- **Codex** : `.codex/config.toml` → `[mcp_servers.playwright]`, `command = "npx"`, `args = ["@playwright/mcp@latest"]`

Le test e2e tourne contre une API à l’horloge figée (dimanche 6 décembre 2026) : utilisez l’URL `/?espace=rhone&date=2026-12-07`.

## Critères

- `npm run test:atelier5` vert (déclaration, votre e2e, l’e2e du contrat, aucun jeton).
- Votre test e2e était rouge avant le correctif.
- Aucun jeton dans le dépôt.

## Si vous êtes bloqué

`npm run reprise -- 5`.
