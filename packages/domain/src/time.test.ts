import { describe, expect, it } from 'vitest';
import { demain, estDateValide, partiesLocales, versInstant } from './time';

describe('time', () => {
  it('convertit une heure locale de Paris en UTC, hiver comme été', () => {
    expect(versInstant('2026-12-07', '09:00', 'Europe/Paris')).toBe('2026-12-07T08:00:00.000Z');
    expect(versInstant('2026-07-07', '09:00', 'Europe/Paris')).toBe('2026-07-07T07:00:00.000Z');
  });

  it('donne l’heure locale d’un instant', () => {
    const p = partiesLocales('2026-12-07T08:00:00.000Z', 'America/Toronto');
    expect(p).toMatchObject({ date: '2026-12-07', heure: '03:00', jourSemaine: 1 });
  });

  it('valide les dates de calendrier', () => {
    expect(estDateValide('2026-02-29')).toBe(false);
    expect(estDateValide('2028-02-29')).toBe(true);
    expect(estDateValide('07/12/2026')).toBe(false);
  });

  it('calcule le lendemain dans le fuseau de l’espace', () => {
    expect(demain('2026-12-06T23:30:00Z', 'Europe/Paris')).toBe('2026-12-08');
    expect(demain('2026-12-06T09:00:00Z', 'Europe/Paris')).toBe('2026-12-07');
  });
});
