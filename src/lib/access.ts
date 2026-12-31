import { useCallback, useEffect, useState } from 'react';
import { SESSION_KEY, sessionStore, supabase } from './supabase';
import { TRIAL } from './trial';

const CACHE_KEY = 'bd-challenge:member';
const PENDING_POLL_MS = 15000;

export interface Member {
  user_id: string;
  full_name: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected';
  role: 'member' | 'admin' | 'owner';
  requested_at: string;
}

export type Access =
  | { kind: 'loading' }
  | { kind: 'signedOut' }
  | { kind: 'error'; message: string }
  | { kind: 'member'; member: Member; needsPin: boolean };

const COLUMNS = 'user_id,full_name,email,status,role,requested_at';

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Email o password non corrette.',
  user_already_exists: 'Questa email è già registrata: usa Accedi.',
  email_exists: 'Questa email è già registrata: usa Accedi.',
  weak_password: 'Password troppo semplice: usa almeno 8 caratteri.',
  email_address_invalid: 'Controlla l\'indirizzo email.',
  validation_failed: 'Controlla i dati inseriti.',
  signup_disabled: 'Le iscrizioni sono chiuse. Contatta l\'amministratore.',
  email_not_confirmed: 'Conferma prima l\'email con il messaggio che hai ricevuto.',
  over_request_rate_limit: 'Troppi tentativi: riprova tra qualche minuto.',
  over_email_send_rate_limit: 'Troppi tentativi: riprova più tardi.',
  not_allowed: 'Operazione non consentita o già eseguita.',
  unexpected_failure: 'Servizio momentaneamente non disponibile. Riprova più tardi.',
  PGRST202: 'Manca un aggiornamento su Supabase: va eseguito l\'ultimo script.',
  daily_closed: 'La sfida di questo giorno è già stata inviata o è scaduta.',
  weak_pin: 'PIN troppo facile: usa 6 cifre diverse da 123456 o 111111.',
  wrong_password: 'La password attuale non è corretta.',
  reset_closed: 'Richiesta scaduta o rifiutata. Inviane un\'altra.',
  duel_open: 'Hai già una sfida aperta con questa persona.'
};

export function describeError(error: { code?: string; message: string }): string {
  return (
    MESSAGES[error.code ?? ''] ??
    MESSAGES[error.message] ??
    (/fetch|network|load failed/i.test(error.message) ? 'Connessione assente. Riprova.' : error.message)
  );
}

/** Nella versione di prova: letture e accesso funzionano, il resto non deve toccare i dati veri. */
const TRIAL_ALLOWED = /^(list_|my_|monthly_|export_)|password|recovery_pin/;
const TRIAL_SILENT = ['finish_daily', 'mark_duel_seen'];

/** Chiama una funzione del database e trasforma gli errori in messaggi leggibili. */
export async function rpc<T = void>(name: string, args?: Record<string, unknown>): Promise<T> {
  if (TRIAL && !TRIAL_ALLOWED.test(name)) {
    if (TRIAL_SILENT.includes(name)) return undefined as T;
    throw new Error('Funzione ferma nella versione di prova, per non toccare i dati veri.');
  }
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw new Error(describeError(error));
  return data as T;
}

export async function listMembers(): Promise<Member[]> {
  const { data, error } = await supabase.from('members').select(COLUMNS).order('requested_at');
  if (error) throw new Error(describeError(error));
  return data as Member[];
}

interface User {
  id: string;
  name: string;
}

/** Accesso ancora salvato ma non rinnovabile, di solito perché manca la rete. */
function offlineUser(): User | null {
  try {
    if (!sessionStore.getItem(SESSION_KEY)) return null;
    const member = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null') as Member | null;
    return member && { id: member.user_id, name: member.full_name };
  } catch {
    return null;
  }
}

function readCache(userId: string): Member | null {
  try {
    const member = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null') as Member | null;
    return member?.user_id === userId ? member : null;
  } catch {
    return null;
  }
}

/** Il catalogo salvato per l'uso senza rete non deve restare a chi non ha più accesso. */
async function forget() {
  try {
    localStorage.removeItem(CACHE_KEY);
    await caches.delete('supabase-data');
  } catch {
    // Archiviazione non disponibile: non c'è nulla di salvato.
  }
}

export async function signOut() {
  pinKnownFor = null;
  // Dopo l'uscita questo dispositivo non deve più ricevere gli avvisi degli amministratori.
  await import('./push').then((push) => push.disablePush()).catch(() => {});
  await supabase.auth.signOut({ scope: 'local' });
  await forget();
}

let pinKnownFor: string | null = null;

/** In caso di errore non blocca l'ingresso: il PIN verrà chiesto la volta dopo. */
async function isPinMissing(userId: string): Promise<boolean> {
  if (pinKnownFor === userId) return false;
  const { data, error } = await supabase.rpc('has_recovery_pin');
  if (data === true) pinKnownFor = userId;
  return !error && data === false;
}

async function loadMember(user: User): Promise<Access> {
  const query = () => supabase.from('members').select(COLUMNS).eq('user_id', user.id).maybeSingle();
  let { data, error } = await query();
  if (!data && !error) {
    // Primo ingresso dopo la registrazione: invia la richiesta di accesso.
    const request = await supabase.rpc('request_access', { p_name: user.name });
    if (request.error?.message === 'account_missing') {
      await signOut();
      return { kind: 'signedOut' };
    }
    if (request.error) return { kind: 'error', message: describeError(request.error) };
    ({ data, error } = await query());
  }
  if (error) {
    // Senza rete vale l'ultimo stato noto; i dati nuovi restano comunque protetti dal server.
    const cached = error.code ? null : readCache(user.id);
    return cached ? { kind: 'member', member: cached, needsPin: false } : { kind: 'error', message: describeError(error) };
  }
  if (!data) return { kind: 'error', message: 'Iscrizione non trovata.' };

  const member = data as Member;
  if (member.status === 'approved') {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(member));
    } catch {
      // Senza archiviazione serve la rete a ogni avvio.
    }
  } else {
    await forget();
  }
  return { kind: 'member', member, needsPin: member.status !== 'rejected' && (await isPinMissing(user.id)) };
}

/** Dopo un'assenza di rete l'accesso si rinnova da solo: chi mostra un errore può riprovare subito. */
export function useRetryOnReconnect(failed: boolean, retry: () => void) {
  useEffect(() => {
    if (!failed) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      // Fuori dalla notifica: supabase-js non ammette richieste al suo interno.
      if (event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN') setTimeout(retry, 0);
    });
    window.addEventListener('online', retry);
    return () => {
      data.subscription.unsubscribe();
      window.removeEventListener('online', retry);
    };
  }, [failed, retry]);
}

export function useAccess() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [access, setAccess] = useState<Access>({ kind: 'loading' });

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const found = session
        ? { id: session.user.id, name: String(session.user.user_metadata.full_name ?? session.user.email ?? '') }
        : offlineUser();
      // Stesso utente, stesso oggetto: il rinnovo del token non deve ricaricare l'app.
      setUser((prev) => (prev && prev.id === found?.id ? prev : found));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const refresh = useCallback(async () => {
    if (user === undefined) return;
    if (user === null) {
      setAccess({ kind: 'signedOut' });
      return;
    }
    const next = await loadMember(user);
    setAccess((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  }, [user]);

  useEffect(() => {
    if (user) setAccess({ kind: 'loading' });
    void refresh();
  }, [user, refresh]);

  const pending = access.kind === 'member' && access.member.status !== 'approved';
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    const timer = pending ? setInterval(onVisible, PENDING_POLL_MS) : undefined;
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(timer);
    };
  }, [refresh, pending]);

  useRetryOnReconnect(access.kind === 'error', refresh);

  return { access, refresh };
}
