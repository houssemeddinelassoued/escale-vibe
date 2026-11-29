// Contrat de l'Atelier 5 (partie Vitest) : MCP déclaré, test e2e écrit, aucun jeton dans le dépôt.
// La partie navigateur est dans a5-interface.spec.ts (Playwright).
// Ne pas modifier : on corrige le code, jamais le contrat (npm run garde).
import { describe, expect, it } from 'vitest';
import { existe, fichiers, lire } from './outils';

describe('Atelier 5 · MCP et test e2e', () => {
  it('1 · Playwright MCP est déclaré pour au moins un outil', () => {
    const declarations = ['.vscode/mcp.json', '.mcp.json', '.codex/config.toml'].filter((f) => existe(f) && /@playwright\/mcp/.test(lire(f)));
    expect(declarations.length, 'déclarez @playwright/mcp dans .vscode/mcp.json, .mcp.json ou .codex/config.toml').toBeGreaterThan(0);
  });

  it('2 · votre test e2e reproduit le bogue du créneau complet', () => {
    const specs = fichiers('tests/e2e', (f) => f.endsWith('.spec.ts'));
    expect(specs.length, 'un fichier tests/e2e/*.spec.ts').toBeGreaterThan(0);
    expect(specs.some((f) => /toBeDisabled|toHaveAttribute\(\s*['"]disabled/.test(lire(f))), 'une assertion sur le bouton désactivé').toBe(true);
  });

  it('3 · aucun jeton ni secret dans le dépôt', () => {
    const motifs = /(ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|sk-(ant-|proj-)?[A-Za-z0-9_-]{30,}|xox[bpa]-[A-Za-z0-9-]{20,}|AKIA[0-9A-Z]{16})/;
    const texte = (f: string) => /\.(ts|tsx|js|mjs|cjs|json|toml|md|yml|yaml|env|txt|html|css)$/.test(f) || /(^|\/)\.env/.test(f);
    const fuites = fichiers('.', texte).filter((f) => motifs.test(lire(f)));
    expect(fuites, 'des secrets en clair : révoquez-les, puis retirez-les').toEqual([]);
  });
});
