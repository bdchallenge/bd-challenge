import { useCallback, useEffect, useRef, useState } from 'react';
import { rpc } from './access';
import { TRIAL } from './trial';

const LEGACY_KEY = 'bd-challenge:progress';
const SYNC_DELAY_MS = 1500;
const REPEAT_SHARE = 0.2;

/** Domande già risolte, per id. */
export type Progress = Record<string, true>;

interface Gain {
  points: number;
  solved: string[];
}

interface Store extends Gain {
  /** Punti fatti e non ancora inviati al profilo online. */
  pending: Gain;
  /** Invio in corso: tiene lo stesso id finché il server non conferma. */
  batch: (Gain & { id: string }) | null;
}

/** Una domanda già risolta vale ancora qualcosa: si sale di livello anche rigiocando. */
export function repeatXp(xp: number): number {
  return Math.max(1, Math.round(xp * REPEAT_SHARE));
}

const keyFor = (userId: string) => `bd-challenge:profile:${userId}`;
const isGain = (value: Partial<Gain> | null | undefined): value is Gain =>
  typeof value?.points === 'number' && Array.isArray(value.solved);

function read(userId: string): Store {
  const empty: Store = { points: 0, solved: [], pending: { points: 0, solved: [] }, batch: null };
  try {
    const value = JSON.parse(localStorage.getItem(keyFor(userId)) ?? 'null') as Store | null;
    const store = isGain(value) && isGain(value.pending) ? value : empty;

    // Punti salvati solo sul telefono dalle versioni precedenti.
    for (const key of [`${LEGACY_KEY}:${userId}`, LEGACY_KEY]) {
      const old: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
      if (!old || typeof old !== 'object') continue;
      for (const [id, xp] of Object.entries(old)) {
        if (typeof xp !== 'number' || store.pending.solved.includes(id)) continue;
        store.pending.points += xp;
        store.pending.solved.push(id);
      }
      write(userId, store);
      localStorage.removeItem(key);
    }
    return store;
  } catch {
    return empty;
  }
}

function write(userId: string, store: Store) {
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify(store));
  } catch {
    // Archiviazione non disponibile: i punti restano in memoria fino all'invio.
  }
}

/** Punti e domande risolte: vivono nel profilo online e funzionano anche senza rete. */
export function useProgress(userId: string) {
  const [store, setStore] = useState(() => read(userId));
  const [synced, setSynced] = useState(false);
  const ref = useRef(store);
  const syncing = useRef<Promise<void> | null>(null);

  const save = useCallback(
    (next: Store) => {
      ref.current = next;
      write(userId, next);
      setStore(next);
    },
    [userId]
  );

  const send = useCallback(async () => {
    if (TRIAL) {
      setSynced(true);
      return;
    }
    try {
      const { pending, batch } = ref.current;
      if (!batch && pending.solved.length > 0) {
        save({
          ...ref.current,
          batch: { id: crypto.randomUUID(), ...pending },
          pending: { points: 0, solved: [] }
        });
      }
      const sending = ref.current.batch;
      const [remote] = await rpc<Gain[]>('sync_progress', {
        p_batch: sending?.id ?? null,
        p_points: sending?.points ?? 0,
        p_solved: sending?.solved ?? []
      });
      if (remote) save({ ...ref.current, points: remote.points, solved: remote.solved, batch: null });
      setSynced(true);
    } catch {
      // Senza rete si riprova alla prossima occasione: nulla va perso.
    }
  }, [save]);

  /** Un invio alla volta: chi chiama durante un invio attende quello in corso. */
  const sync = useCallback(() => {
    syncing.current ??= send().finally(() => {
      syncing.current = null;
    });
    return syncing.current;
  }, [send]);

  const unsent = store.pending.solved.length;
  const unsentPoints = store.pending.points;
  useEffect(() => {
    if (unsent === 0) return;
    const timer = setTimeout(() => void sync(), SYNC_DELAY_MS);
    return () => clearTimeout(timer);
  }, [unsent, unsentPoints, sync]);

  useEffect(() => {
    const onChange = () => void sync();
    onChange();
    document.addEventListener('visibilitychange', onChange);
    window.addEventListener('online', onChange);
    return () => {
      document.removeEventListener('visibilitychange', onChange);
      window.removeEventListener('online', onChange);
    };
  }, [sync]);

  const award = useCallback(
    (questionId: string, xp: number) => {
      const { pending, batch, solved } = ref.current;
      const known = [solved, pending.solved, batch?.solved ?? []].some((ids) => ids.includes(questionId));
      save({
        ...ref.current,
        pending: {
          points: pending.points + (known ? repeatXp(xp) : xp),
          solved: pending.solved.includes(questionId) ? pending.solved : [...pending.solved, questionId]
        }
      });
    },
    [save]
  );

  const all = [...store.solved, ...(store.batch?.solved ?? []), ...store.pending.solved];
  const progress: Progress = Object.fromEntries(all.map((id) => [id, true]));
  const score = store.points + (store.batch?.points ?? 0) + store.pending.points;
  return { progress, score, confirmed: store.points, synced, award, sync };
}
