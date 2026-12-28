import { useEffect, useState } from 'react';
import { Search, Send } from 'lucide-react';
import { rpc } from '../lib/access';
import { pickDuelQuestions, type Opponent } from '../lib/duels';
import { DUEL_WIN_POINTS } from '../lib/stats';
import { navigate } from '../lib/router';
import type { AppData } from '../lib/types';

const SEARCH_FROM = 7;

export function ChallengeMember({ data }: { data: AppData }) {
  const [people, setPeople] = useState<Opponent[] | null>(null);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    rpc<Opponent[]>('list_opponents')
      .then(setPeople)
      .catch((e: Error) => setError(e.message));
  }, []);

  const challenge = async (person: Opponent) => {
    setBusy(true);
    setError(null);
    try {
      const id = await rpc<string>('create_duel', {
        p_opponent: person.user_id,
        p_questions: pickDuelQuestions(data)
      });
      navigate(`/sfide/${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  const shown = people?.filter((p) => p.full_name.toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <div className="panel space-y-4">
      <div>
        <h3 className="text-2xl">Sfida un incaricato</h3>
        <p className="mt-1 text-gray-700">Riceve una notifica nell'app e gioca quando vuole, entro 7 giorni.</p>
        <p className="mt-1 text-gray-700">Chi vince prende {DUEL_WIN_POINTS} punti, fino a 3 vittorie al giorno.</p>
      </div>
      {error && (
        <p role="alert" className="text-wrong">
          {error}
        </p>
      )}
      {people && people.length >= SEARCH_FROM && (
        <label className="flex items-center gap-2 rounded-xl border border-line px-4">
          <Search className="h-5 w-5 text-gray-500" aria-hidden />
          <input
            value={search}
            aria-label="Cerca un incaricato"
            placeholder="Cerca per nome"
            onChange={(e) => setSearch(e.target.value)}
            className="min-w-0 flex-1 py-3 outline-none"
          />
        </label>
      )}
      {people === null && !error && <p role="status">Caricamento...</p>}
      {people?.length === 0 && <p className="text-gray-700">Non ci sono ancora altri incaricati iscritti.</p>}
      <ul className="max-h-96 divide-y divide-line overflow-y-auto">
        {shown?.map((person) => (
          <li key={person.user_id} className="flex items-center justify-between gap-3 py-2">
            <span className="min-w-0 break-words font-medium">{person.full_name}</span>
            <button
              type="button"
              className="btn shrink-0 !px-4 disabled:opacity-60"
              aria-label={`Sfida ${person.full_name}`}
              disabled={busy}
              onClick={() => void challenge(person)}
            >
              <Send className="h-4 w-4" aria-hidden /> Sfida
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
