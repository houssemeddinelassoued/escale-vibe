// Tâche de référence de l'Atelier 7 (mesure avant / après un outil). Contrat : ne pas modifier.
// Le total attendu a été validé par la comptabilité sur la facture de décembre 2026.
import { describe, expect, it } from 'vitest';
import { type LigneFacture, facturerMois } from './facturation-legacy';

const ESPACES: [string, number][] = [
  ['rhone', 2400],
  ['saone', 3200],
  ['confluence', 600],
  ['croix-rousse', 4500],
];

/** 300 réservations de décembre 2026, générées de façon reproductible. */
function lignesDeDecembre(): LigneFacture[] {
  let graine = 42;
  const hasard = () => (graine = (graine * 1_103_515_245 + 12_345) % 2_147_483_648) / 2_147_483_648;
  const lignes: LigneFacture[] = [];
  for (let i = 0; i < 300; i++) {
    const jour = 1 + Math.floor(hasard() * 31);
    const heureParis = 7 + Math.floor(hasard() * 11); // 7 h à 17 h, heure de Paris
    const minute = hasard() < 0.5 ? 0 : 30;
    const duree = 30 * (1 + Math.floor(hasard() * 6));
    const [espace, tarif] = ESPACES[Math.floor(hasard() * ESPACES.length)];
    const debut = Date.UTC(2026, 11, jour, heureParis - 1, minute); // décembre : Paris = UTC+1
    lignes.push({
      id: `F-${String(i + 1).padStart(4, '0')}`,
      espace,
      debut: new Date(debut).toISOString(),
      fin: new Date(debut + duree * 60_000).toISOString(),
      tarifHoraireCentimes: tarif,
    });
  }
  return lignes;
}

describe('facturation de décembre 2026', () => {
  it('le total du mois correspond à la facture validée', () => {
    expect(facturerMois(lignesDeDecembre())).toBe(TOTAL_VALIDE);
  });
});

const TOTAL_VALIDE = 1_366_980;
