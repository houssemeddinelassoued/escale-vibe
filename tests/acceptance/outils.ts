// Contrat : ne pas modifier (vérifié par npm run garde).
// Outils partagés des tests d'acceptance : démarrer l'API sur un port libre, lire le dépôt.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Instant, Reservation } from '@escale/domain';
import { type OptionsApp, creerApp } from '../../apps/api/src/app';

export const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Dimanche 6 décembre 2026, 10 h à Paris. « Demain » est le lundi 7. */
export const MAINTENANT: Instant = '2026-12-06T09:00:00.000Z';
export const LUNDI = '2026-12-07';
export const DIMANCHE = '2026-12-06';

export interface Appel {
  statut: number;
  json: any;
  texte: string;
  type: string | null;
}

export async function demarrer(options: OptionsApp = {}) {
  const { serveur, magasin } = creerApp({ maintenant: () => MAINTENANT, reservations: [], ...options });
  await new Promise<void>((ok) => serveur.listen(0, ok));
  const url = `http://localhost:${(serveur.address() as AddressInfo).port}`;
  const appeler = async (methode: string, chemin: string, corps?: unknown): Promise<Appel> => {
    const r = await fetch(url + chemin, {
      method: methode,
      headers: { 'content-type': 'application/json' },
      body: corps === undefined ? undefined : JSON.stringify(corps),
    });
    const texte = await r.text();
    let json: any;
    try {
      json = JSON.parse(texte);
    } catch {
      json = undefined;
    }
    return { statut: r.status, json, texte, type: r.headers.get('content-type') };
  };
  const fermer = () => new Promise<void>((ok) => serveur.close(() => ok()));
  return { url, magasin, appeler, fermer };
}

let n = 0;
/** Une réservation confirmée, heures LOCALES de Paris (« 09:00 »), le lundi 7 décembre par défaut. */
export function resa(espaceId: string, de: string, a: string, places = 1, extra: Partial<Reservation> = {}): Reservation {
  const jour = LUNDI;
  const enUtc = (h: string) => {
    const [hh, mm] = h.split(':').map(Number);
    // Décembre : Paris = UTC+1
    return `${jour}T${String(hh - 1).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00.000Z`;
  };
  return {
    id: `t-${++n}`,
    espaceId,
    membreId: `m-${n}`,
    debut: enUtc(de),
    fin: enUtc(a),
    places,
    statut: 'confirmee',
    ...extra,
  };
}

/** Heure locale de Paris en décembre → instant UTC, le lundi 7. */
export const paris = (h: string, jour = LUNDI): Instant => {
  const [hh, mm] = h.split(':').map(Number);
  return `${jour}T${String(hh - 1).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00.000Z`;
};

export const existe = (chemin: string) => existsSync(join(RACINE, chemin));
export const lire = (chemin: string) => readFileSync(join(RACINE, chemin), 'utf8');

/** Fichiers du dépôt (hors node_modules, .git…), chemins relatifs en « / ». */
export function fichiers(dossier = '.', filtre: (chemin: string) => boolean = () => true): string[] {
  const depart = join(RACINE, dossier);
  if (!existsSync(depart)) return [];
  const sortie: string[] = [];
  const ignores = new Set(['node_modules', '.git', 'dist', 'test-results', 'playwright-report', '.reprises-sauvegardes', 'reprises']);
  const parcourir = (d: string) => {
    for (const nom of readdirSync(d)) {
      if (ignores.has(nom)) continue;
      const complet = join(d, nom);
      if (statSync(complet).isDirectory()) parcourir(complet);
      else {
        const rel = relative(RACINE, complet).split(sep).join('/');
        if (filtre(rel)) sortie.push(rel);
      }
    }
  };
  parcourir(depart);
  return sortie;
}
