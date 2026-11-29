// Contrat de l'Atelier 6 : l'export iCal (issue #57) et vos deux sous-agents en lecture seule.
// Ne pas modifier : on corrige le code, jamais le contrat (npm run garde).
//
// GET /members/:id/reservations.ics → 200, text/calendar, RFC 5545 :
//  - lignes terminées par CRLF ; BEGIN:VCALENDAR, VERSION:2.0, PRODID, END:VCALENDAR ;
//  - un VEVENT par réservation CONFIRMÉE du membre, avec UID (unique), DTSTAMP, SUMMARY ;
//  - DTSTART / DTEND en heure locale de l'espace avec TZID (ex. DTSTART;TZID=Europe/Paris:20261207T090000) ;
//  - texte échappé : « , » → « \, », « ; » → « \; », « \ » → « \\ ».
import { afterEach, describe, expect, it } from 'vitest';
import { demarrer, existe, fichiers, lire, resa } from './outils';

let api: Awaited<ReturnType<typeof demarrer>>;
afterEach(() => api?.fermer());

const reservations = () => [
  resa('croix-rousse', '09:00', '10:30', 10, { id: 'r-cr', membreId: 'm-moi' }),
  resa('plateau', '15:00', '16:00', 2, { id: 'r-mtl', membreId: 'm-moi' }),
  resa('rhone', '14:00', '15:00', 1, { id: 'r-ann', membreId: 'm-moi', statut: 'annulee' }),
  resa('rhone', '14:00', '15:00', 1, { id: 'r-autre', membreId: 'm-autre' }),
];
const evenements = (ics: string) => ics.split('BEGIN:VEVENT').slice(1).map((e) => e.split('END:VEVENT')[0]);

describe('Atelier 6 · export iCal', () => {
  it('1 · un calendrier RFC 5545, lignes en CRLF', async () => {
    api = await demarrer({ reservations: reservations() });
    const r = await api.appeler('GET', '/members/m-moi/reservations.ics');
    expect(r.statut).toBe(200);
    expect(r.type).toMatch(/^text\/calendar/);
    expect(r.texte.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(r.texte.trimEnd().endsWith('END:VCALENDAR')).toBe(true);
    expect(r.texte).toMatch(/\r\nVERSION:2\.0\r\n/);
    expect(r.texte).toMatch(/\r\nPRODID:/);
    expect(r.texte.replace(/\r\n/g, '')).not.toMatch(/\n/);
  });

  it('2 · un événement par réservation confirmée du membre', async () => {
    api = await demarrer({ reservations: reservations() });
    const ics = (await api.appeler('GET', '/members/m-moi/reservations.ics')).texte;
    const ev = evenements(ics);
    expect(ev).toHaveLength(2);
    const uids = ev.map((e) => /\r\nUID:(.+)\r\n/.exec(e)?.[1]);
    expect(new Set(uids).size).toBe(2);
    for (const e of ev) expect(e).toMatch(/\r\nDTSTAMP:\d{8}T\d{6}Z\r\n/);
  });

  it('3 · heures locales avec TZID, y compris à Montréal', async () => {
    api = await demarrer({ reservations: reservations() });
    const ics = (await api.appeler('GET', '/members/m-moi/reservations.ics')).texte;
    expect(ics).toContain('DTSTART;TZID=Europe/Paris:20261207T090000');
    expect(ics).toContain('DTEND;TZID=Europe/Paris:20261207T103000');
    // 15:00 à Paris = 14:00 UTC = 09:00 à Montréal
    expect(ics).toContain('DTSTART;TZID=America/Toronto:20261207T090000');
  });

  it('4 · le texte est échappé (une virgule dans le nom de la salle)', async () => {
    api = await demarrer({ reservations: reservations() });
    const ics = (await api.appeler('GET', '/members/m-moi/reservations.ics')).texte;
    expect(ics).toMatch(/\r\nSUMMARY:Salle Croix-Rousse\\, 2e étage/);
  });

  it('5 · un membre sans réservation reçoit un calendrier vide', async () => {
    api = await demarrer({ reservations: reservations() });
    const r = await api.appeler('GET', '/members/m-personne/reservations.ics');
    expect(r.statut).toBe(200);
    expect(evenements(r.texte)).toHaveLength(0);
  });
});

/** Un sous-agent est en lecture seule si ses outils ne permettent ni d'écrire ni d'exécuter librement. */
function lectureSeule(f: string): boolean {
  const t = lire(f);
  if (f.endsWith('.toml')) return /sandbox_mode\s*=\s*"read-only"/.test(t);
  const outils = /^tools:\s*(.+)$/m.exec(t)?.[1];
  if (!outils) return false;
  if (f.startsWith('.claude/')) return !/\b(Edit|Write|MultiEdit|NotebookEdit)\b/.test(outils) && !/\bBash\b(?!\()/.test(outils);
  return !/edit|execute|runCommands|terminal|createFile|write/i.test(outils);
}

describe('Atelier 6 · les sous-agents', () => {
  const agents = [
    ...fichiers('.claude/agents', (f) => f.endsWith('.md')),
    ...fichiers('.github/agents', (f) => f.endsWith('.agent.md')),
    ...fichiers('.codex/agents', (f) => f.endsWith('.toml')),
  ];

  it('6 · un explorateur et un relecteur sont définis, en lecture seule', () => {
    for (const role of ['explor', 'relect']) {
      const candidats = agents.filter((f) => f.split('/').pop()?.toLowerCase().includes(role));
      expect(candidats.length, `aucun fichier d’agent « ${role}… » (.claude/agents, .github/agents ou .codex/agents)`).toBeGreaterThan(0);
      expect(candidats.filter(lectureSeule), `${candidats.join(', ')} : retirez les outils d’écriture et d’exécution`).not.toHaveLength(0);
    }
  });

  it('7 · la description dit quand déléguer', () => {
    const decrits = agents.filter((f) => /description\s*[:=]\s*\S.{20,}/.test(lire(f)));
    expect(decrits.length).toBeGreaterThanOrEqual(2);
    expect(existe('JOURNAL.md')).toBe(true);
  });
});
