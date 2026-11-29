// Contrat de l'Atelier 2 (7 tests) : GET /spaces/:id/availability?date=AAAA-MM-JJ
// Ne pas modifier : on corrige le code, jamais le contrat (npm run garde).
//
// Réponse 200 : { espaceId, date, fuseau, creneaux: [{ debut, fin, heure, placesLibres }] }
//  - un créneau par heure pleine, de l'ouverture à la fermeture, en heure LOCALE de l'espace ;
//  - debut / fin : instants ISO 8601 UTC ; heure : « HH:MM » locale ;
//  - placesLibres : espace partagé → capacité moins les places des réservations confirmées qui chevauchent ;
//                   espace privatif → 0 si une réservation confirmée chevauche, sinon la capacité ;
//  - jour de fermeture : creneaux = [].
// Erreurs : { code, message } — 404 ESPACE_INCONNU, 400 DATE_INVALIDE.
import { afterEach, describe, expect, it } from 'vitest';
import { DIMANCHE, LUNDI, demarrer, resa } from './outils';

let api: Awaited<ReturnType<typeof demarrer>>;
afterEach(() => api?.fermer());

const memeInstant = (a: string, b: string) => expect(Date.parse(a)).toBe(Date.parse(b));

describe('Atelier 2 · GET /spaces/:id/availability', () => {
  it('1 · renvoie un créneau par heure d’ouverture, en heure locale', async () => {
    api = await demarrer();
    const r = await api.appeler('GET', `/spaces/rhone/availability?date=${LUNDI}`);
    expect(r.statut).toBe(200);
    expect(r.json).toMatchObject({ espaceId: 'rhone', date: LUNDI, fuseau: 'Europe/Paris' });
    expect(r.json.creneaux).toHaveLength(12);
    expect(r.json.creneaux[0]).toMatchObject({ heure: '08:00', placesLibres: 8 });
    memeInstant(r.json.creneaux[0].debut, '2026-12-07T07:00:00Z');
    memeInstant(r.json.creneaux[0].fin, '2026-12-07T08:00:00Z');
    expect(r.json.creneaux.at(-1).heure).toBe('19:00');
  });

  it('2 · retire les places réservées des créneaux qui chevauchent', async () => {
    api = await demarrer({ reservations: [resa('rhone', '09:30', '10:30', 4), resa('rhone', '10:00', '11:00', 3)] });
    const { creneaux } = (await api.appeler('GET', `/spaces/rhone/availability?date=${LUNDI}`)).json;
    const libres = (h: string) => creneaux.find((c: any) => c.heure === h).placesLibres;
    expect(libres('09:00')).toBe(4);
    expect(libres('10:00')).toBe(1);
    expect(libres('11:00')).toBe(8);
  });

  it('3 · ignore les réservations annulées', async () => {
    api = await demarrer({ reservations: [resa('rhone', '09:00', '10:00', 8, { statut: 'annulee' })] });
    const { creneaux } = (await api.appeler('GET', `/spaces/rhone/availability?date=${LUNDI}`)).json;
    expect(creneaux.find((c: any) => c.heure === '09:00').placesLibres).toBe(8);
  });

  it('4 · un espace privatif est complet dès qu’une réservation le chevauche', async () => {
    api = await demarrer({ reservations: [resa('saone', '09:00', '12:00', 1)] });
    const { creneaux } = (await api.appeler('GET', `/spaces/saone/availability?date=${LUNDI}`)).json;
    const libres = (h: string) => creneaux.find((c: any) => c.heure === h).placesLibres;
    expect([libres('09:00'), libres('10:00'), libres('11:00')]).toEqual([0, 0, 0]);
    expect(libres('12:00')).toBe(4);
  });

  it('5 · un jour de fermeture n’a aucun créneau', async () => {
    api = await demarrer();
    const r = await api.appeler('GET', `/spaces/rhone/availability?date=${DIMANCHE}`);
    expect(r.statut).toBe(200);
    expect(r.json.creneaux).toEqual([]);
  });

  it('6 · respecte le fuseau de l’espace (Montréal)', async () => {
    api = await demarrer();
    const r = await api.appeler('GET', `/spaces/plateau/availability?date=${LUNDI}`);
    expect(r.json.fuseau).toBe('America/Toronto');
    expect(r.json.creneaux).toHaveLength(10);
    expect(r.json.creneaux[0].heure).toBe('08:00');
    memeInstant(r.json.creneaux[0].debut, '2026-12-07T13:00:00Z');
  });

  it('7 · erreurs au format { code, message }', async () => {
    api = await demarrer();
    const inconnu = await api.appeler('GET', `/spaces/lune/availability?date=${LUNDI}`);
    expect(inconnu.statut).toBe(404);
    expect(inconnu.json).toMatchObject({ code: 'ESPACE_INCONNU', message: expect.any(String) });
    for (const date of ['2026-13-40', '07/12/2026', '']) {
      const mauvais = await api.appeler('GET', `/spaces/rhone/availability?date=${date}`);
      expect(mauvais.statut, `date « ${date} »`).toBe(400);
      expect(mauvais.json).toMatchObject({ code: 'DATE_INVALIDE', message: expect.any(String) });
    }
    const sansDate = await api.appeler('GET', '/spaces/rhone/availability');
    expect(sansDate.statut).toBe(400);
  });
});
