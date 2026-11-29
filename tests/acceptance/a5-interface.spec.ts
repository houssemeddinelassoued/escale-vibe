// Contrat de l'Atelier 5 (Playwright) : l'interface ne laisse pas réserver un créneau complet.
// Ne pas modifier : on corrige le code, jamais le contrat (npm run garde).
// L'API tourne avec l'horloge figée au dimanche 6 décembre 2026 : « demain » = lundi 7,
// et la Salle Rhône est complète de 10:00 à 11:00 (données de démonstration).
import { expect, test } from '@playwright/test';

test.describe('Atelier 5 · interface de réservation', () => {
  test('un créneau complet affiche « Complet » et son bouton est désactivé', async ({ page }) => {
    await page.goto('/?espace=rhone&date=2026-12-07');
    const complet = page.getByTestId('creneau-10:00');
    await expect(complet).toContainText('Complet');
    await expect(complet.getByRole('button', { name: 'Réserver' })).toBeDisabled();
  });

  test('un créneau libre se réserve', async ({ page }) => {
    await page.goto('/?espace=rhone&date=2026-12-07');
    const libre = page.getByTestId('creneau-12:00');
    await expect(libre.getByRole('button', { name: 'Réserver' })).toBeEnabled();
    await libre.getByRole('button', { name: 'Réserver' }).click();
    await expect(page.getByRole('status')).toContainText('Réservé');
  });
});
