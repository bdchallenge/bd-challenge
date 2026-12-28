import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from './supabase';

const SESSION_KEY = 'bd-challenge:duel';
const HEARTBEAT_MS = 3000;
const OFFLINE_MS = 10000;
// Senza caratteri che si confondono (0/O, 1/I/L).
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 5;

export interface DuelQuestion {
  id: string;
  choices: string[];
}

export interface DuelPlayer {
  id: string;
  code: string;
  role: 'host' | 'guest';
  name: string;
  /** Cresce a ogni rivincita: le risposte di un round precedente vengono ignorate. */
  round: number;
  answers: string[];
  /** Solo chi crea la stanza: le domande e l'unico avversario ammesso. */
  questions: DuelQuestion[];
  opponentId: string | null;
}

export function normalizeCode(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LENGTH);
}

export function isCompleteCode(code: string): boolean {
  return code.length === CODE_LENGTH;
}

export function newPlayer(role: 'host' | 'guest', name: string, code?: string): DuelPlayer {
  const random = crypto.getRandomValues(new Uint8Array(CODE_LENGTH));
  return {
    id: crypto.randomUUID(),
    code: code ?? Array.from(random, (n) => ALPHABET[n % ALPHABET.length]).join(''),
    role,
    name,
    round: 1,
    answers: [],
    questions: [],
    opponentId: null
  };
}

/** Permette di riprendere il duello se il telefono ricarica la pagina. */
export function savedPlayer(): DuelPlayer | null {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null');
    return isPlayer(value) ? value : null;
  } catch {
    return null;
  }
}

export function clearSavedPlayer() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Archiviazione non disponibile: non c'era nulla da cancellare.
  }
}

export function isDuelQuestions(value: unknown): value is DuelQuestion[] {
  return Array.isArray(value) && value.every((q) => typeof q?.id === 'string' && Array.isArray(q?.choices));
}

function isPlayer(value: unknown): value is DuelPlayer {
  if (!value || typeof value !== 'object') return false;
  const p = value as Partial<DuelPlayer>;
  return (
    typeof p.id === 'string' &&
    typeof p.code === 'string' &&
    (p.role === 'host' || p.role === 'guest') &&
    typeof p.name === 'string' &&
    typeof p.round === 'number' &&
    Array.isArray(p.answers) &&
    Array.isArray(p.questions)
  );
}

/**
 * Ognuno trasmette il proprio stato completo a ogni cambiamento e ogni pochi secondi:
 * un messaggio perso o una breve disconnessione si recuperano da soli.
 */
export function useDuelRoom(initial: DuelPlayer) {
  const [me, setMe] = useState(initial);
  const [peer, setPeer] = useState<DuelPlayer | null>(null);
  const [connected, setConnected] = useState(false);
  const [full, setFull] = useState(false);
  const [peerOnline, setPeerOnline] = useState(false);
  const [waitedLong, setWaitedLong] = useState(false);

  const meRef = useRef(me);
  const sendRef = useRef<() => void>(() => {});
  const lastSeen = useRef(0);

  const update = useCallback((change: Partial<DuelPlayer>) => {
    meRef.current = { ...meRef.current, ...change };
    setMe(meRef.current);
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(meRef.current));
    } catch {
      // Senza archiviazione il duello funziona, ma non sopravvive a un ricaricamento.
    }
    sendRef.current();
  }, []);

  useEffect(() => {
    let ready = false;
    const startedAt = Date.now();
    const channel = supabase.channel(`duel:${initial.code}`);
    sendRef.current = () => {
      if (ready) void channel.send({ type: 'broadcast', event: 'state', payload: meRef.current });
    };

    channel
      .on('broadcast', { event: 'state' }, ({ payload }) => {
        const mine = meRef.current;
        if (!isPlayer(payload) || payload.id === mine.id || payload.role === mine.role) return;
        if (mine.role === 'host') {
          if (mine.opponentId && mine.opponentId !== payload.id) return;
          if (!mine.opponentId) update({ opponentId: payload.id });
        } else {
          const taken = payload.opponentId !== null && payload.opponentId !== mine.id;
          setFull(taken);
          if (taken) return;
          if (payload.round !== mine.round) update({ round: payload.round, answers: [] });
        }
        lastSeen.current = Date.now();
        setPeerOnline(true);
        setPeer(payload);
      })
      .subscribe((status) => {
        ready = status === 'SUBSCRIBED';
        setConnected(ready);
        sendRef.current();
      });

    const heartbeat = setInterval(() => {
      sendRef.current();
      setPeerOnline(Date.now() - lastSeen.current < OFFLINE_MS);
      setWaitedLong(Date.now() - startedAt > OFFLINE_MS);
    }, HEARTBEAT_MS);

    return () => {
      ready = false;
      clearInterval(heartbeat);
      void supabase.removeChannel(channel);
    };
  }, [initial.code, update]);

  return { me, peer, connected, full, peerOnline, waitedLong, update };
}
