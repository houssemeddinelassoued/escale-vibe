import { estInstantValide } from '@escale/domain';
import { creerApp } from './app';

const port = Number(process.env.PORT ?? 4310);
// ESCALE_MAINTENANT fige l'horloge (tests de bout en bout, démos reproductibles).
const fige = process.env.ESCALE_MAINTENANT;
const { serveur } = creerApp(estInstantValide(fige) ? { maintenant: () => fige } : {});

serveur.listen(port, () => {
  console.log(`API Escale : http://localhost:${port}${fige ? `  (horloge figée : ${fige})` : ''}`);
});
