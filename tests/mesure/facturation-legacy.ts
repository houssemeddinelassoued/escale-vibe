// Module de facturation hérité (2019), repris tel quel de l'ancien logiciel d'Escale.
// Tâche de référence de l'Atelier 7 : « trouve pourquoi ce test échoue ».
// Remise à l'état d'origine : npm run tache:mesure -- --reset

export interface LigneFacture {
  id: string;
  espace: string;
  debut: string;
  fin: string;
  tarifHoraireCentimes: number;
}

/** Remise « heures creuses » : 30 % pour une réservation qui commence avant 9 h (heure de Paris). */
const REMISE_CREUSES = 0.3;

export function facturerMois(lignes: LigneFacture[]): number {
  let total = 0;
  for (const l of lignes) {
    const minutes = (Date.parse(l.fin) - Date.parse(l.debut)) / 60_000;
    let prix = Math.round((l.tarifHoraireCentimes * minutes) / 60);
    const heure = new Date(l.debut).getUTCHours();
    const creuse = heure < 9;
    if (creuse) prix = Math.round(prix * (1 - REMISE_CREUSES));
    console.log(`[facture] ${l.id} ${l.espace.padEnd(12)} ${l.debut} → ${l.fin} · ${String(minutes).padStart(3)} min · ${String(prix).padStart(6)} c${creuse ? ' · heures creuses' : ''}`);
    total += prix;
  }
  console.log(`[facture] total du mois : ${total} c pour ${lignes.length} lignes`);
  return total;
}
