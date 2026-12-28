import { useCallback, useEffect, useState } from 'react';
import { rpc } from './access';

export const DUEL_WIN_POINTS = 50;

export interface Stats {
  /** Giorno di gioco in Italia, deciso dal server: AAAA-MM-GG. */
  today: string;
  streak: number;
  played_today: boolean;
  best_streak: number;
  daily_done: boolean;
  daily_points: number;
  daily_count: number;
  duel_wins: number;
  podiums: number;
}

/** confirmed: punti confermati dal server. Quando cambiano possono cambiare anche i giorni di fila. */
export function useStats(confirmed: number) {
  const [stats, setStats] = useState<Stats | null>(null);
  const reload = useCallback(async () => {
    try {
      const [next] = await rpc<Stats[]>('my_stats');
      if (next) setStats(next);
    } catch {
      // Senza rete restano gli ultimi dati; i giochi funzionano comunque.
    }
  }, []);
  useEffect(() => {
    void reload();
  }, [confirmed, reload]);
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') void reload();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [reload]);
  return { stats, reload };
}

/** Prossimo premio per i giorni di fila: 100 punti al 7°, 500 ogni 30. */
export function streakReward(streak: number): { today: number; next: number; points: number } {
  const today = streak === 7 ? 100 : streak > 0 && streak % 30 === 0 ? 500 : 0;
  const next = streak < 7 ? 7 : (Math.floor(streak / 30) + 1) * 30;
  return { today, next, points: next === 7 ? 100 : 500 };
}

export const days = (n: number) => (n === 1 ? '1 giorno' : `${n} giorni`);
