import { type Instant, versMs } from '../time';

export interface Intervalle {
  debut: Instant;
  fin: Instant;
}

/** Intervalles semi-ouverts [début, fin[ : 9:00–10:00 et 10:00–11:00 ne se chevauchent pas. */
export const chevauche = (a: Intervalle, b: Intervalle): boolean => versMs(a.debut) < versMs(b.fin) && versMs(b.debut) < versMs(a.fin);
