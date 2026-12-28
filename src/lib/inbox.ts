import { useCallback, useEffect, useState } from 'react';
import { listMembers, rpc, type Member } from './access';
import { listDuels, needsAttention, type Duel } from './duels';

const POLL_MS = 45000;

/** Chi ha dimenticato password e PIN e aspetta l'approvazione. */
export interface PasswordRequest {
  id: string;
  full_name: string;
  email: string;
  code: string;
}

export interface Inbox {
  duels: Duel[];
  members: Member[];
  resets: PasswordRequest[];
  requests: number;
  count: number;
  error: string | null;
  loaded: boolean;
  reload: () => Promise<void>;
}

/** Notifiche: sfide e, per gli amministratori, richieste di accesso o di nuova password. Si aggiorna mentre l'app è aperta. */
export function useInbox(isAdmin: boolean): Inbox {
  const [duels, setDuels] = useState<Duel[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [resets, setResets] = useState<PasswordRequest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const reload = useCallback(async () => {
    // Ogni elenco è indipendente: se uno non si carica, gli altri restano visibili.
    let failure: string | null = null;
    const show = async <T,>(request: Promise<T>, apply: (value: T) => void) => {
      try {
        apply(await request);
      } catch (e) {
        failure ??= e instanceof Error ? e.message : String(e);
      }
    };
    await Promise.all([
      show(listDuels(), setDuels),
      ...(isAdmin
        ? [show(listMembers(), setMembers), show(rpc<PasswordRequest[]>('list_password_resets'), setResets)]
        : [])
    ]);
    setError(failure);
    setLoaded(true);
  }, [isAdmin]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') void reload();
    };
    onVisible();
    const timer = setInterval(onVisible, POLL_MS);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [reload]);

  const requests = members.filter((m) => m.status === 'pending').length + resets.length;
  const count = duels.filter(needsAttention).length + requests;
  return { duels, members, resets, requests, count, error, loaded, reload };
}
