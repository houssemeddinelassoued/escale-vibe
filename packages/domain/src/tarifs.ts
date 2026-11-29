import type { Espace } from './types';
import { type Instant, minutesEntre } from './time';

/** Prix d'une réservation en centimes : tarif horaire au prorata, arrondi au centime. */
export function calculerPrix(espace: Espace, debut: Instant, fin: Instant, places = 1): number {
  const minutes = minutesEntre(debut, fin);
  const parPlace = Math.round((espace.tarifHoraireCentimes * minutes) / 60);
  return espace.partage ? parPlace * places : parPlace;
}

/** « 24,00 € » */
export const formaterEuros = (centimes: number): string => `${(centimes / 100).toFixed(2).replace('.', ',')} €`;
