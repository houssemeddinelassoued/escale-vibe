import type { Instant } from '@escale/domain';
import type { Magasin } from './magasin';

/** Ce que reçoit chaque module de routes : le stockage et l'horloge (injectable dans les tests). */
export interface Contexte {
  magasin: Magasin;
  maintenant: () => Instant;
}
