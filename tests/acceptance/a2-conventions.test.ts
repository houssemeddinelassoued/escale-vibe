// Contrat de l'Atelier 2 (5 conventions) : ce que votre harnais doit faire respecter.
// Ne pas modifier : on corrige le code, jamais le contrat (npm run garde).
import { describe, expect, it } from 'vitest';
import { existe, fichiers, lire } from './outils';

/** Les dépendances autorisées, par package.json. En ajouter une demande l'accord de l'équipe. */
const AUTORISEES: Record<string, string[]> = {
  'package.json': ['@playwright/test', '@types/node', 'typescript', 'vitest'],
  'packages/domain/package.json': [],
  'apps/api/package.json': ['@escale/domain', 'zod', 'tsx'],
  'apps/web/package.json': ['@escale/domain', 'react', 'react-dom', '@types/react', '@types/react-dom', '@vitejs/plugin-react', 'vite'],
};

describe('Atelier 2 · conventions du harnais', () => {
  it('C1 · AGENTS.md existe, fait moins de 100 lignes et donne la commande de test', () => {
    expect(existe('AGENTS.md'), 'AGENTS.md manquant').toBe(true);
    const texte = lire('AGENTS.md');
    const lignes = texte.trim().split(/\r?\n/);
    expect(lignes.length, 'AGENTS.md : visez moins de 100 lignes').toBeLessThan(100);
    expect(texte, 'AGENTS.md : la commande de test exacte').toMatch(/npm (run )?test/);
  });

  it('C2 · AGENTS.md dit les règles non devinables : le temps, le contrat', () => {
    const texte = existe('AGENTS.md') ? lire('AGENTS.md') : '';
    expect(texte, 'AGENTS.md : la règle des dates (time.ts)').toMatch(/time\.ts/);
    expect(texte, 'AGENTS.md : l’interdit sur tests/acceptance').toMatch(/tests\/acceptance/);
  });

  it('C3 · pas de Date en dehors de domain/time.ts (domaine et API)', () => {
    const coupables = fichiers('.', (f) => /^(packages\/domain|apps\/api)\/src\/.*\.ts$/.test(f) && !f.endsWith('/time.ts') && !f.endsWith('.test.ts')).filter((f) =>
      /new Date\(|Date\.now\(|Date\.parse\(/.test(lire(f)),
    );
    expect(coupables, 'utilisez les fonctions de packages/domain/src/time.ts').toEqual([]);
  });

  it('C4 · aucune dépendance ajoutée sans accord', () => {
    for (const [chemin, autorisees] of Object.entries(AUTORISEES)) {
      const pkg = JSON.parse(lire(chemin));
      const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
      const ajoutees = deps.filter((d) => !autorisees.includes(d));
      expect(ajoutees, `${chemin} : dépendance(s) ajoutée(s)`).toEqual([]);
    }
  });

  it('C5 · des permissions protègent git push et le contrat, dans au moins un outil', () => {
    const preuves: string[] = [];
    if (existe('.claude/settings.json')) {
      const deny: string[] = JSON.parse(lire('.claude/settings.json')).permissions?.deny ?? [];
      if (deny.some((r) => /git push/.test(r)) && deny.some((r) => /tests\/acceptance/.test(r))) preuves.push('Claude Code');
    }
    if (existe('.vscode/settings.json')) {
      const t = lire('.vscode/settings.json');
      if (/autoApprove/.test(t) && /push/.test(t)) preuves.push('Copilot');
    }
    if (existe('.codex/config.toml')) {
      const t = lire('.codex/config.toml');
      if (/approval_policy\s*=/.test(t) && /sandbox_mode\s*=\s*"(read-only|workspace-write)"/.test(t)) preuves.push('Codex');
    }
    expect(preuves.length, 'aucun réglage de permissions trouvé (.claude/settings.json, .vscode/settings.json ou .codex/config.toml)').toBeGreaterThan(0);
  });
});
