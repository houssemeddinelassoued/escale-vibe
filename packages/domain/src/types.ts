import type { Instant } from './time';

export type TypeEspace = 'poste' | 'bureau' | 'salle';

export interface Espace {
  id: string;
  nom: string;
  type: TypeEspace;
  /** Nombre de personnes accueillies. */
  capacite: number;
  /** true : plusieurs réservations peuvent se partager l'espace dans la limite de la capacité.
   *  false : l'espace est privatisé, une seule réservation à la fois. */
  partage: boolean;
  /** Fuseau IANA de l'espace : les horaires sont exprimés dans ce fuseau. */
  fuseau: string;
  ouverture: {
    /** 1 = lundi … 7 = dimanche */
    jours: number[];
    /** « 08:00 », heure locale */
    debut: string;
    /** « 20:00 », heure locale */
    fin: string;
  };
  /** Prix d'une heure, en centimes d'euro (jamais de flottants pour l'argent). */
  tarifHoraireCentimes: number;
}

export type StatutReservation = 'confirmee' | 'annulee';

export interface Reservation {
  id: string;
  espaceId: string;
  membreId: string;
  debut: Instant;
  fin: Instant;
  places: number;
  statut: StatutReservation;
}

export interface Demande {
  espaceId: string;
  membreId: string;
  debut: Instant;
  fin: Instant;
  places: number;
}

export type CodeRefus = 'DUREE_INVALIDE' | 'DANS_LE_PASSE' | 'HORS_HORAIRES' | 'PLACES_INVALIDES' | 'CAPACITE_DEPASSEE' | 'CRENEAU_OCCUPE';

export type Verdict = { ok: true } | { ok: false; code: CodeRefus; message: string };
