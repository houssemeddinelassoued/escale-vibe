import { type Espace, demain } from '@escale/domain';
import { useEffect, useState } from 'react';
import { api } from './api';
import { Creneaux } from './Creneaux';

const lireUrl = () => new URLSearchParams(window.location.search);

export function App() {
  const [espaces, setEspaces] = useState<Espace[]>([]);
  const [espaceId, setEspaceId] = useState(lireUrl().get('espace') ?? 'rhone');
  const [date, setDate] = useState(lireUrl().get('date') ?? '');
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    api
      .espaces()
      .then(setEspaces)
      .catch(() => setErreur('API injoignable : lancez npm run dev à la racine du dépôt.'));
    if (!date) api.sante().then((s) => setDate(demain(s.maintenant, 'Europe/Paris')));
  }, []);

  useEffect(() => {
    if (!date) return;
    const p = new URLSearchParams({ espace: espaceId, date });
    window.history.replaceState(null, '', `?${p}`);
  }, [espaceId, date]);

  const espace = espaces.find((e) => e.id === espaceId);

  return (
    <main>
      <header>
        <h1>Escale</h1>
        <p>Réservez un poste, un bureau ou une salle.</p>
      </header>
      {erreur ? <p className="erreur">{erreur}</p> : null}
      <section className="filtres">
        <label>
          Espace
          <select value={espaceId} onChange={(e) => setEspaceId(e.target.value)} aria-label="Espace">
            {espaces.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nom}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Date" />
        </label>
      </section>
      {espace && date ? <Creneaux espace={espace} date={date} /> : null}
    </main>
  );
}
