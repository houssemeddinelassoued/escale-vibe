import { trouverEspace } from '@escale/domain';
import type { Contexte } from '../contexte';
import { type Routeur, erreur, json } from '../http';

export function routesEspaces(r: Routeur, ctx: Contexte): void {
  r.route('GET', '/spaces', ({ query }) => {
    const type = query.get('type');
    const liste = ctx.magasin.espaces.filter((e) => !type || e.type === type);
    return json(200, liste);
  });

  r.route('GET', '/spaces/:id', ({ params }) => {
    const espace = trouverEspace(ctx.magasin.espaces, params.id);
    return espace ? json(200, espace) : erreur(404, 'ESPACE_INCONNU', `Aucun espace « ${params.id} ».`);
  });
}
