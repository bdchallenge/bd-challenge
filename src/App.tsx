import { useEffect, useState } from 'react';
import { Trophy, CheckCircle2, Sparkles, Database } from 'lucide-react';
import { supabase } from './lib/supabase';

interface ChallengeItem {
  id: string;
  title: string;
  points: number;
  done: boolean;
}

const INITIAL_CHALLENGES: ChallengeItem[] = [
  { id: '1', title: 'Condividi il link della Challenge con 3 contatti', points: 50, done: false },
  { id: '2', title: 'Completa il primo check-in giornaliero', points: 30, done: false },
  { id: '3', title: 'Pubblica una storia con il badge BD CHALLENGE', points: 70, done: false },
];

export default function App() {
  const [challenges, setChallenges] = useState<ChallengeItem[]>(INITIAL_CHALLENGES);
  const [dbStatus, setDbStatus] = useState<'checking' | 'connected' | 'missing-key'>('checking');

  useEffect(() => {
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
    if (!key) {
      setDbStatus('missing-key');
      return;
    }

    supabase.auth.getSession().then(({ error }) => {
      setDbStatus(error ? 'missing-key' : 'connected');
    });
  }, []);

  const toggleChallenge = (id: string) => {
    setChallenges((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const totalPoints = challenges
    .filter((item) => item.done)
    .reduce((sum, item) => sum + item.points, 0);

  return (
    <div className="min-h-screen bg-white text-[#111827]">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2f5d50] text-white">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-[#111827]">BD CHALLENGE</h1>
              <p className="text-xs text-gray-500">PWA gamification</p>
            </div>
          </div>

          <div className="rounded-full bg-[#eef3f1] px-3 py-1 text-sm font-semibold text-[#2f5d50]">
            {totalPoints} pt
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-xl space-y-6 px-4 py-6">
        <section className="rounded-2xl border border-[#2f5d50]/20 bg-[#eef3f1] p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2f5d50]">
                <Sparkles className="h-3.5 w-3.5" />
                Stagione attiva
              </span>
              <h2 className="mt-1 text-xl font-bold text-[#111827]">
                Pronta a scalare la classifica?
              </h2>
              <p className="mt-1 text-sm text-gray-700">
                Spunta le missioni qui sotto per testare il flusso base prima di collegare le tabelle reali.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
            Missioni rapide
          </h3>

          {challenges.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleChallenge(item.id)}
              className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition ${
                item.done
                  ? 'border-[#2f5d50] bg-[#eef3f1]/60'
                  : 'border-gray-200 bg-white hover:border-[#2f5d50]/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <CheckCircle2
                  className={`h-5 w-5 shrink-0 ${
                    item.done ? 'text-[#2f5d50]' : 'text-gray-300'
                  }`}
                />
                <span
                  className={`text-sm font-medium ${
                    item.done ? 'text-gray-500 line-through' : 'text-[#111827]'
                  }`}
                >
                  {item.title}
                </span>
              </div>
              <span className="ml-3 shrink-0 rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-[#2f5d50] ring-1 ring-[#2f5d50]/20">
                +{item.points}
              </span>
            </button>
          ))}
        </section>

        <footer className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3 text-xs text-gray-600">
          <span className="flex items-center gap-2">
            <Database className="h-4 w-4 text-[#2f5d50]" />
            Supabase: <code>copaszcmqrngpqdbxhps</code>
          </span>
          <span className="font-medium text-[#111827]">
            {dbStatus === 'checking' && 'Verifica...'}
            {dbStatus === 'connected' && 'Connesso'}
            {dbStatus === 'missing-key' && 'Imposta VITE_SUPABASE_ANON_KEY'}
          </span>
        </footer>
      </main>
    </div>
  );
}
