import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarCheck, CalendarDays, X } from 'lucide-react';
import { rpc } from '../lib/access';
import { dailyQuestions } from '../lib/quiz';
import { navigate } from '../lib/router';
import type { Stats } from '../lib/stats';
import { themeStyle } from '../lib/theme';
import type { AppData } from '../lib/types';
import { GameResult } from './GameResult';
import { QuestionCard } from './QuestionCard';

const THEME = { color: '#2f5d50', shade: '#1f3f36' };

interface DailyGameProps {
  userId: string;
  stats: Stats | null;
  data: AppData;
  onDone: () => Promise<void>;
}

export function DailyGame({ userId, stats, data, onDone }: DailyGameProps) {
  // Il giorno resta quello dell'inizio, anche se si passa la mezzanotte giocando.
  const [start, setStart] = useState(stats);
  if (!start && stats) setStart(stats);
  return (
    <section className="mx-auto max-w-2xl space-y-5" style={themeStyle(THEME)}>
      <div className="tile flex items-center gap-3 p-4">
        <CalendarDays className="h-8 w-8 shrink-0" strokeWidth={1.5} aria-hidden />
        <h2 className="flex-1 text-2xl">Sfida del giorno</h2>
        <button
          type="button"
          aria-label="Esci dal gioco"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 hover:bg-white/10"
          onClick={() => navigate('/')}
        >
          <X className="h-6 w-6" aria-hidden />
        </button>
      </div>
      {!start ? (
        <p className="panel" role="status">
          Per la sfida del giorno serve la connessione.
        </p>
      ) : start.daily_done ? (
        <GameResult icon={CalendarCheck} title="Già fatta" celebrate={false}>
          Oggi hai preso {start.daily_points} punti. Domani trovi domande nuove.
        </GameResult>
      ) : (
        <Play userId={userId} day={start.today} data={data} onDone={onDone} />
      )}
    </section>
  );
}

/** Punti presi domanda per domanda: 0 se sbagliata. */
function readGains(key: string, day: string): number[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as { day: string; gains: number[] } | null;
    return saved?.day === day && Array.isArray(saved.gains) ? saved.gains : [];
  } catch {
    return [];
  }
}

function Play({ userId, day, data, onDone }: { userId: string; day: string; data: AppData; onDone: () => Promise<void> }) {
  const key = `bd-challenge:giorno:${userId}`;
  const [questions] = useState(() => dailyQuestions(data, day));
  // Le risposte già date restano: uscire e rientrare non fa ricominciare.
  const [gains, setGains] = useState(() => readGains(key, day));
  const [index, setIndex] = useState(gains.length);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sending = useRef(false);
  const total = useMemo(() => gains.reduce((sum, n) => sum + n, 0), [gains]);
  const question = questions[index];
  const finished = question === undefined;

  const send = async () => {
    if (sending.current) return;
    sending.current = true;
    setError(null);
    try {
      await rpc('finish_daily', { p_day: day, p_points: total });
      setSent(true);
      await onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
    sending.current = false;
  };
  useEffect(() => {
    if (finished) void send();
    // Un solo invio alla fine; se non riesce c'è il pulsante.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  if (finished) {
    const right = gains.filter((n) => n > 0).length;
    return error ? (
      <div className="panel space-y-4 text-center">
        <p role="alert" className="text-wrong">
          {error}
        </p>
        <button type="button" className="btn" onClick={() => void send()}>
          Riprova
        </button>
      </div>
    ) : !sent ? (
      <p className="panel" role="status">
        Invio dei punti...
      </p>
    ) : (
      <GameResult icon={CalendarCheck} title={`+${total} punti`} celebrate={right * 2 >= questions.length}>
        Risposte corrette: {right} su {questions.length}. Domani trovi domande nuove.
      </GameResult>
    );
  }
  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 font-medium">
          Domanda {index + 1} di {questions.length} · punti doppi
        </p>
        <div className="h-3 overflow-hidden rounded-full bg-white">
          <div
            className="h-full rounded-full transition-all"
            style={{ background: 'var(--c)', width: `${((index + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>
      <QuestionCard
        key={question.id}
        question={question}
        data={data}
        mode="normal"
        alreadySolved={false}
        onResult={(ok, xp) => {
          const next = [...gains, ok ? xp : 0];
          setGains(next);
          try {
            localStorage.setItem(key, JSON.stringify({ day, gains: next }));
          } catch {
            // Senza archiviazione bisogna finire la sfida senza uscire.
          }
        }}
        onNext={() => setIndex((i) => i + 1)}
      />
    </div>
  );
}
