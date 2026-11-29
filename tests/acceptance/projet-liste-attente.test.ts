// Contrat du projet final : la liste d'attente (issue #88).
// Ne pas modifier : on corrige le code, jamais le contrat (npm run garde).
//
// POST   /spaces/:id/waitlist      { membreId, debut, fin, places } → 201 { id, position, statut: "en_attente" }
//          409 CRENEAU_DISPONIBLE (réservez plutôt), DEJA_INSCRIT, CONFLIT_MEMBRE (déjà une réservation au même moment)
// GET    /waitlist/:id             → 200 { id, statut, position?, expireLe? }
// DELETE /waitlist/:id             → 204 (désinscription ; les suivants avancent)
// POST   /waitlist/:id/confirm     → 201 la réservation créée ; 409 NON_PROMUE ou EXPIREE
// GET    /members/:id/notifications → 200 [{ message, le }] (notifications simulées)
//
// À l'annulation d'une réservation (DELETE /reservations/:id), les inscrits sont promus dans l'ordre
// d'inscription, tant que leur demande tient dans la place libérée : statut « promue », expireLe = maintenant + 30 min,
// et une notification. Sans confirmation à temps : « expiree », et l'on passe au suivant.
// Une place promue est réservée pour son inscrit pendant les 30 minutes.
import { afterEach, describe, expect, it } from 'vitest';
import { MAINTENANT, demarrer, existe, lire, paris, resa } from './outils';

let api: Awaited<ReturnType<typeof demarrer>>;
afterEach(() => api?.fermer());

const horloge = { t: MAINTENANT };
const avancer = (minutes: number) => (horloge.t = new Date(Date.parse(horloge.t) + minutes * 60_000).toISOString());

async function salleComplete() {
  horloge.t = MAINTENANT;
  api = await demarrer({
    maintenant: () => horloge.t,
    reservations: [resa('rhone', '10:00', '11:00', 6, { id: 'r-gros', membreId: 'm-gros' }), resa('rhone', '10:00', '11:00', 2, { id: 'r-petit', membreId: 'm-petit' })],
  });
}
const inscrire = (membreId: string, places = 1, de = '10:00', a = '11:00', espace = 'rhone') =>
  api.appeler('POST', `/spaces/${espace}/waitlist`, { membreId, debut: paris(de), fin: paris(a), places });

describe('Projet · inscription', () => {
  it('1 · on s’inscrit sur un créneau complet, dans l’ordre d’arrivée', async () => {
    await salleComplete();
    const a = await inscrire('m-ana');
    expect(a.statut).toBe(201);
    expect(a.json).toMatchObject({ id: expect.any(String), position: 1, statut: 'en_attente' });
    expect((await inscrire('m-bao')).json.position).toBe(2);
    expect((await api.appeler('GET', `/waitlist/${a.json.id}`)).json).toMatchObject({ statut: 'en_attente', position: 1 });
  });

  it('2 · pas de liste d’attente sur un créneau disponible', async () => {
    await salleComplete();
    const r = await inscrire('m-ana', 1, '12:00', '13:00');
    expect(r.statut).toBe(409);
    expect(r.json).toMatchObject({ code: 'CRENEAU_DISPONIBLE', message: expect.any(String) });
  });

  it('3 · ni deux fois, ni en conflit avec une réservation du membre', async () => {
    await salleComplete();
    await inscrire('m-ana');
    expect((await inscrire('m-ana')).json.code).toBe('DEJA_INSCRIT');
    expect((await inscrire('m-petit')).json.code).toBe('CONFLIT_MEMBRE');
  });

  it('4 · la désinscription fait avancer les suivants', async () => {
    await salleComplete();
    const a = await inscrire('m-ana');
    const b = await inscrire('m-bao');
    expect((await api.appeler('DELETE', `/waitlist/${a.json.id}`)).statut).toBe(204);
    expect((await api.appeler('GET', `/waitlist/${b.json.id}`)).json.position).toBe(1);
  });
});

describe('Projet · promotion', () => {
  it('5 · une annulation promeut le premier inscrit, avec 30 minutes et une notification', async () => {
    await salleComplete();
    const a = await inscrire('m-ana');
    const b = await inscrire('m-bao', 2);
    await api.appeler('DELETE', '/reservations/r-petit'); // 2 places libérées
    const ga = (await api.appeler('GET', `/waitlist/${a.json.id}`)).json;
    expect(ga.statut).toBe('promue');
    expect(Date.parse(ga.expireLe) - Date.parse(MAINTENANT)).toBe(30 * 60_000);
    // il reste 1 place : b (2 places) attend toujours, en première position
    expect((await api.appeler('GET', `/waitlist/${b.json.id}`)).json).toMatchObject({ statut: 'en_attente', position: 1 });
    const notes = (await api.appeler('GET', '/members/m-ana/notifications')).json;
    expect(notes).toHaveLength(1);
    expect(notes[0].message.length).toBeGreaterThan(10);
  });

  it('6 · deux places libérées, deux inscrits d’une place promus', async () => {
    await salleComplete();
    const a = await inscrire('m-ana');
    const b = await inscrire('m-bao');
    const c = await inscrire('m-cyd');
    await api.appeler('DELETE', '/reservations/r-petit');
    const statut = async (id: string) => (await api.appeler('GET', `/waitlist/${id}`)).json.statut;
    expect([await statut(a.json.id), await statut(b.json.id), await statut(c.json.id)]).toEqual(['promue', 'promue', 'en_attente']);
  });

  it('7 · confirmer à temps crée la réservation', async () => {
    await salleComplete();
    const a = await inscrire('m-ana');
    await api.appeler('DELETE', '/reservations/r-petit');
    avancer(20);
    const r = await api.appeler('POST', `/waitlist/${a.json.id}/confirm`);
    expect(r.statut).toBe(201);
    expect(r.json).toMatchObject({ espaceId: 'rhone', membreId: 'm-ana', places: 1, statut: 'confirmee' });
    expect((await api.appeler('GET', `/reservations/${r.json.id}`)).statut).toBe(200);
    expect((await api.appeler('GET', `/waitlist/${a.json.id}`)).json.statut).toBe('confirmee');
  });

  it('8 · sans réponse en 30 minutes, la place passe au suivant', async () => {
    await salleComplete();
    const a = await inscrire('m-ana', 2);
    const b = await inscrire('m-bao', 2);
    await api.appeler('DELETE', '/reservations/r-petit');
    avancer(31);
    expect((await api.appeler('GET', `/waitlist/${a.json.id}`)).json.statut).toBe('expiree');
    expect((await api.appeler('GET', `/waitlist/${b.json.id}`)).json.statut).toBe('promue');
    expect((await api.appeler('GET', '/members/m-bao/notifications')).json).toHaveLength(1);
    const tard = await api.appeler('POST', `/waitlist/${a.json.id}/confirm`);
    expect(tard.statut).toBe(409);
    expect(tard.json.code).toBe('EXPIREE');
  });

  it('9 · on ne confirme pas une inscription encore en attente', async () => {
    await salleComplete();
    const a = await inscrire('m-ana');
    const r = await api.appeler('POST', `/waitlist/${a.json.id}/confirm`);
    expect(r.statut).toBe(409);
    expect(r.json.code).toBe('NON_PROMUE');
  });

  it('10 · une place promue reste réservée à son inscrit', async () => {
    await salleComplete();
    await inscrire('m-ana', 2);
    await api.appeler('DELETE', '/reservations/r-petit');
    const intrus = await api.appeler('POST', '/reservations', { espaceId: 'rhone', membreId: 'm-intrus', debut: paris('10:00'), fin: paris('11:00'), places: 1 });
    expect(intrus.statut).toBe(409);
  });
});

describe('Projet · la trace', () => {
  it('11 · la spec est dans specs/liste-attente/', () => {
    expect(existe('specs/liste-attente/spec.md')).toBe(true);
    expect((lire('specs/liste-attente/spec.md').match(/étant donné/gi) ?? []).length).toBeGreaterThanOrEqual(3);
  });
});
