import { useEffect, useState } from 'react';
import { Crown, Trophy } from 'lucide-react';
import { rpc } from '../lib/access';
import { navigate } from '../lib/router';
import { levelFor } from '../lib/theme';

interface Entry {
  place: number;
  full_name: string;
  points: number;
  total: number;
  is_me: boolean;
}

const PLACE_COLORS = ['#b8902f', '#6b7280', '#96502b'];

function monthName(previous: boolean): string {
  const date = new Date();
  date.setDate(1);
  if (previous) date.setMonth(date.getMonth() - 1);
  return date.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
}

function daysLeft(): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1;
}

const STEP_HEIGHTS = ['h-24', 'h-16', 'h-12'];

function Podium({ entries }: { entries: Entry[] }) {
  // Il primo sta al centro, come su un podio vero.
  const order = [1, 0, 2].filter((i) => i < entries.length);
  return (
    <section className="panel !border-gold !pb-0 text-center">
      <h3 className="text-xl">
        Podio di <span>{monthName(true)}</span>
      </h3>
      <ol className="mt-4 flex items-end justify-center gap-2">
        {order.map((i) => {
          const { full_name: name, points, place, is_me: me } = entries[i];
          return (
            <li key={i} className="min-w-0 max-w-36 flex-1">
              {place === 1 && <Crown className="mx-auto h-7 w-7 text-[#b8902f]" aria-hidden />}
              <p className="line-clamp-2 break-words text-sm font-semibold">{name}</p>
              <p className="mb-2 text-sm text-gray-600">
                {points.toLocaleString('it-IT')} punti{me && ' · tu'}
              </p>
              <div
                aria-label={`Posizione ${place}`}
                className={`flex items-center justify-center rounded-t-xl font-display text-3xl text-white ${STEP_HEIGHTS[place - 1]}`}
                style={{ background: PLACE_COLORS[place - 1] }}
              >
                {place}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** onOpen invia i punti appena fatti, così la classifica li conta già. */
export function Ranking({ onOpen }: { onOpen: () => Promise<void> }) {
  const [previous, setPrevious] = useState(false);
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    setEntries(null);
    setError(null);
    onOpen()
      .then(() => rpc<Entry[]>('monthly_ranking', { p_previous: previous }))
      .then(
        (rows) => current && setEntries(rows),
        (e: Error) => current && setError(e.message)
      );
    return () => {
      current = false;
    };
  }, [previous, onOpen]);

  // Il podio dell'ultimo mese concluso resta in evidenza anche nel mese nuovo.
  const [podium, setPodium] = useState<Entry[]>([]);
  useEffect(() => {
    rpc<Entry[]>('monthly_ranking', { p_previous: true }).then(
      (rows) => setPodium(rows.slice(0, 3)),
      () => {}
    );
  }, []);

  const days = daysLeft();
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h2 className="text-3xl">Classifica</h2>
        <p className="mt-1 text-gray-700">
          <span className="capitalize">{monthName(previous)}</span>
          {!previous && ` · ${days === 1 ? 'ultimo giorno' : `mancano ${days} giorni`}`}
        </p>
      </div>
      {podium.length > 0 && <Podium entries={podium} />}
      <div role="group" aria-label="Mese" className="grid grid-cols-2 gap-2">
        {[false, true].map((value) => (
          <button
            key={String(value)}
            type="button"
            aria-pressed={previous === value}
            onClick={() => setPrevious(value)}
            className={`min-h-11 rounded-full border font-semibold ${
              previous === value ? 'border-brand bg-brand text-white' : 'border-line bg-white'
            }`}
          >
            {value ? 'Mese scorso' : 'Questo mese'}
          </button>
        ))}
      </div>

      {error ? (
        <p role="alert" className="panel text-wrong">
          {error}
        </p>
      ) : entries === null ? (
        <p role="status" className="py-10 text-center">
          Caricamento...
        </p>
      ) : entries.length === 0 ? (
        <div className="panel text-center">
          <Trophy className="mx-auto h-12 w-12 text-brand" strokeWidth={1.25} aria-hidden />
          <p className="mt-2">{previous ? 'Nessun punteggio il mese scorso.' : 'Nessuno ha ancora fatto punti questo mese.'}</p>
          {!previous && (
            <button type="button" className="btn mt-4" onClick={() => navigate('/')}>
              Gioca per primo
            </button>
          )}
        </div>
      ) : (
        <ol className="panel divide-y divide-line !py-1">
          {entries.map((entry, i) => {
            const level = levelFor(entry.total);
            const Icon = level.icon;
            const color = PLACE_COLORS[entry.place - 1];
            return (
              <li
                key={i}
                aria-current={entry.is_me ? 'true' : undefined}
                className={`-mx-5 flex items-center gap-3 px-5 py-3 ${entry.is_me ? 'bg-brand-light' : ''}`}
              >
                <span
                  aria-label={`Posizione ${entry.place}`}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-semibold tabular-nums ${
                    color ? 'text-white' : 'text-gray-600'
                  }`}
                  style={color ? { background: color } : undefined}
                >
                  {entry.place}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <span className="break-words">{entry.full_name}</span>
                    {entry.place === 1 && <Crown className="h-5 w-5 shrink-0 text-[#b8902f]" aria-hidden />}
                  </span>
                  <span className="flex items-center gap-1 text-sm text-gray-600">
                    <Icon className="h-4 w-4" aria-hidden /> {level.name}
                    {entry.is_me && ' · tu'}
                  </span>
                </span>
                <span className="shrink-0 text-right font-semibold tabular-nums">
                  {entry.points.toLocaleString('it-IT')}
                  <span className="block text-sm font-normal text-gray-600">punti</span>
                </span>
              </li>
            );
          })}
        </ol>
      )}
      <p className="text-sm text-gray-600">
        Contano i punti fatti durante il mese con giochi, sfide e premi. Il primo giorno del mese si riparte da zero; livello e punti
        totali restano.
      </p>
    </div>
  );
}
