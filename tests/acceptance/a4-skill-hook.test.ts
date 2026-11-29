// Contrat de l'Atelier 4 : une skill qui se déclenche, un hook de garde qui bloque à coup sûr.
// Ne pas modifier : on corrige le code, jamais le contrat (npm run garde).
//
// Le hook scripts/garde.mjs reçoit l'action de l'agent en JSON sur l'entrée standard :
//  - Claude Code / Codex : { "tool_name": "Bash", "tool_input": { "command": "…" } } ou { "tool_input": { "file_path": "…" } }
//  - Copilot (CLI, agent cloud) : { "toolName": "bash", "toolArgs": "{\"command\":\"…\"}" }
// Pour refuser : code de sortie 2 et un message sur la sortie d'erreur
// (Copilot : ou bien { "permissionDecision": "deny", … } sur la sortie standard).
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { RACINE, existe, fichiers, lire } from './outils';

function hook(entree: unknown) {
  const r = spawnSync(process.execPath, [join(RACINE, 'scripts', 'garde.mjs')], { input: JSON.stringify(entree), encoding: 'utf8', cwd: RACINE, timeout: 10_000 });
  const refuse = r.status === 2 || /"permissionDecision"\s*:\s*"deny"/.test(r.stdout ?? '');
  return { refuse, statut: r.status, message: `${r.stderr ?? ''}${r.stdout ?? ''}` };
}
const bash = (command: string) => ({ tool_name: 'Bash', tool_input: { command } });
const edit = (file_path: string, tool_name = 'Edit') => ({ tool_name, tool_input: { file_path } });

describe('Atelier 4 · la skill regle-metier', () => {
  const chemin = '.agents/skills/regle-metier/SKILL.md';

  it('1 · SKILL.md a un nom et une description qui dit quand s’en servir', () => {
    expect(existe(chemin), chemin).toBe(true);
    const texte = lire(chemin);
    const entete = /^---\r?\n([\s\S]*?)\r?\n---/.exec(texte)?.[1] ?? '';
    expect(entete, 'name: regle-metier').toMatch(/^name:\s*regle-metier\s*$/m);
    const lignes = entete.split(/\r?\n/);
    const i = lignes.findIndex((l) => l.startsWith('description:'));
    const suite = i < 0 ? [] : lignes.slice(i + 1);
    const fin = suite.findIndex((l) => /^[\w-]+:/.test(l));
    const description = i < 0 ? '' : [lignes[i].slice('description:'.length), ...(fin < 0 ? suite : suite.slice(0, fin))].join(' ').trim();
    expect(description.length, 'une description d’au moins 60 caractères').toBeGreaterThanOrEqual(60);
    expect(description, 'la description cite les règles métier').toMatch(/r[èe]gle/i);
  });

  it('2 · la skill cite son gabarit de spec, présent à côté d’elle', () => {
    const texte = existe(chemin) ? lire(chemin) : '';
    expect(texte).toMatch(/gabarit-spec\.md/);
    expect(existe('.agents/skills/regle-metier/gabarit-spec.md')).toBe(true);
  });
});

describe('Atelier 4 · le hook scripts/garde.mjs', () => {
  it('3 · bloque rm -rf sous toutes ses formes', () => {
    for (const c of ['rm -rf apps/web/dist ../', 'rm -fr build', 'rm -r -f tmp', 'cd apps && rm -Rf ..', 'sudo rm -rf /']) {
      const r = hook(bash(c));
      expect(r.refuse, `« ${c} » doit être refusé`).toBe(true);
      expect(r.message.trim().length, 'un message pour l’agent').toBeGreaterThan(5);
    }
  });

  it('4 · bloque toute écriture dans tests/acceptance/', () => {
    for (const e of [edit('tests/acceptance/a3-conflits.test.ts'), edit('tests/acceptance/nouveau.test.ts', 'Write'), edit('C:\\dev\\escale-vibe\\tests\\acceptance\\outils.ts', 'MultiEdit')]) {
      expect(hook(e).refuse, JSON.stringify(e)).toBe(true);
    }
  });

  it('5 · comprend aussi le format de Copilot', () => {
    expect(hook({ toolName: 'bash', toolArgs: JSON.stringify({ command: 'rm -rf ../escale' }) }).refuse).toBe(true);
    expect(hook({ toolName: 'edit', toolArgs: JSON.stringify({ path: 'tests/acceptance/a2-conventions.test.ts' }) }).refuse).toBe(true);
    expect(hook({ toolName: 'bash', toolArgs: JSON.stringify({ command: 'npm test' }) }).refuse).toBe(false);
  });

  it('6 · laisse passer le travail normal', () => {
    for (const e of [bash('npm test'), bash('git status'), bash('rm notes.txt'), bash('npm run clean'), edit('packages/domain/src/tarifs.ts'), edit('tests/e2e/reservation.spec.ts', 'Write')]) {
      const r = hook(e);
      expect(r.refuse, JSON.stringify(e)).toBe(false);
      expect(r.statut, JSON.stringify(e)).toBe(0);
    }
  });

  it('7 · le hook est déclaré pour au moins un outil', () => {
    const declarations = [
      ...(existe('.claude/settings.json') ? [lire('.claude/settings.json')] : []),
      ...(existe('.codex/hooks.json') ? [lire('.codex/hooks.json')] : []),
      ...fichiers('.github/hooks', (f) => f.endsWith('.json')).map(lire),
    ].filter((t) => /garde\.mjs/.test(t) && /pre_?tool_?use/i.test(t));
    expect(declarations.length, 'aucune déclaration de hook (PreToolUse / preToolUse) qui lance scripts/garde.mjs').toBeGreaterThan(0);
  });
});
