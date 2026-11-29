// Un routeur HTTP minimal, sans dépendance : assez pour une API de formation, lisible en cinq minutes.
import type { IncomingMessage, ServerResponse } from 'node:http';

export interface Requete {
  methode: string;
  chemin: string;
  params: Record<string, string>;
  query: URLSearchParams;
  corps: unknown;
}

export interface Reponse {
  statut: number;
  corps?: unknown;
  /** Corps texte brut (ex. iCal) ; sinon JSON. */
  texte?: string;
  type?: string;
  entetes?: Record<string, string>;
}

export type Gestionnaire = (r: Requete) => Reponse | Promise<Reponse>;

export class Routeur {
  private routes: { methode: string; motif: RegExp; noms: string[]; g: Gestionnaire }[] = [];

  /** route('GET', '/spaces/:id', g) */
  route(methode: string, chemin: string, g: Gestionnaire): void {
    const noms: string[] = [];
    const motif = new RegExp(
      `^${chemin.replace(/[.]/g, '\\.').replace(/:([a-zA-Z]+)/g, (_, n: string) => {
        noms.push(n);
        return '([^/]+)';
      })}$`,
    );
    this.routes.push({ methode, motif, noms, g });
  }

  trouver(methode: string, chemin: string): { g: Gestionnaire; params: Record<string, string> } | { inconnu: true; methodeInterdite: boolean } {
    let memeChemin = false;
    for (const r of this.routes) {
      const m = r.motif.exec(chemin);
      if (!m) continue;
      memeChemin = true;
      if (r.methode !== methode) continue;
      const params: Record<string, string> = {};
      r.noms.forEach((n, i) => (params[n] = decodeURIComponent(m[i + 1])));
      return { g: r.g, params };
    }
    return { inconnu: true, methodeInterdite: memeChemin };
  }
}

/** Erreur API : toujours { code, message }. */
export const erreur = (statut: number, code: string, message: string): Reponse => ({ statut, corps: { code, message } });
export const json = (statut: number, corps: unknown): Reponse => ({ statut, corps });

export async function lireCorps(req: IncomingMessage): Promise<unknown> {
  const morceaux: Buffer[] = [];
  for await (const m of req) morceaux.push(m as Buffer);
  if (morceaux.length === 0) return undefined;
  const brut = Buffer.concat(morceaux).toString('utf8');
  try {
    return JSON.parse(brut);
  } catch {
    return Symbol.for('json-invalide');
  }
}

export function ecrire(res: ServerResponse, r: Reponse): void {
  const entetes: Record<string, string> = { 'access-control-allow-origin': '*', ...r.entetes };
  if (r.texte !== undefined) {
    res.writeHead(r.statut, { 'content-type': r.type ?? 'text/plain; charset=utf-8', ...entetes });
    res.end(r.texte);
  } else if (r.corps === undefined) {
    res.writeHead(r.statut, entetes);
    res.end();
  } else {
    res.writeHead(r.statut, { 'content-type': 'application/json; charset=utf-8', ...entetes });
    res.end(JSON.stringify(r.corps));
  }
}
