import type { Demande, Espace, Reservation, Verdict } from '../types';
import type { Instant } from '../time';

/**
 * La règle des conflits de réservation : une demande est-elle acceptable ?
 *
 * Atelier 3 : à écrire depuis la spec (specs/conflits/), tests d'abord.
 * Le contrat est dans tests/acceptance/a3-conflits.test.ts.
 *
 * Pour l'instant, tout est accepté : c'est le bogue que l'Atelier 3 corrige.
 */
export function verifierDemande(_espace: Espace, _existantes: Reservation[], _demande: Demande, _maintenant: Instant): Verdict {
  return { ok: true };
}
