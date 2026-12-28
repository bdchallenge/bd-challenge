import { useEffect, useState, type FormEvent } from 'react';
import { Hourglass, LoaderCircle } from 'lucide-react';
import { rpc } from '../lib/access';
import { supabase } from '../lib/supabase';
import { PinField } from './RecoveryPin';

const FIELD = 'mt-1.5 w-full rounded-xl border border-line px-4 py-3 text-base font-normal';
const PENDING_KEY = 'bd-challenge:password-dimenticata';
const PENDING_MS = 48 * 60 * 60 * 1000;
const POLL_MS = 10000;

/** Richiesta all'amministratore: resta salvata anche se nel frattempo si chiude l'app. */
interface PendingReset {
  email: string;
  token: string;
  code: string;
  at: number;
}

function readPending(): PendingReset | null {
  try {
    const pending = JSON.parse(localStorage.getItem(PENDING_KEY) ?? 'null') as PendingReset | null;
    return pending && Date.now() - pending.at < PENDING_MS ? pending : null;
  } catch {
    return null;
  }
}

function writePending(pending: PendingReset | null) {
  try {
    if (pending) localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
    else localStorage.removeItem(PENDING_KEY);
  } catch {
    // Archiviazione non disponibile: la richiesta vale finché l'app resta aperta.
  }
}

export const hasPendingReset = () => readPending() !== null;

const RESULT = {
  wrong: 'Email o PIN non corretti.',
  locked: 'Troppi tentativi sbagliati: riprova più tardi, oppure chiedi aiuto all\'amministratore qui sotto.'
};

export function PasswordReset({ initialEmail, onBack }: { initialEmail: string; onBack: () => void }) {
  const [pending, setPending] = useState(readPending);
  const [approved, setApproved] = useState(false);
  const [email, setEmail] = useState(pending?.email ?? initialEmail);
  const [pin, setPin] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const keep = (next: PendingReset | null) => {
    writePending(next);
    setPending(next);
    setApproved(false);
  };

  const token = pending?.token;
  useEffect(() => {
    if (!token || approved) return;
    const check = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const status = await rpc<string>('password_reset_status', { p_token: token });
        if (status === 'approved') setApproved(true);
        if (status === 'closed') {
          writePending(null);
          setPending(null);
          setMessage('Richiesta scaduta o rifiutata. Inviane un\'altra.');
        }
      } catch {
        // Senza rete si riprova al prossimo controllo.
      }
    };
    void check();
    const timer = setInterval(() => void check(), POLL_MS);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [token, approved]);

  const attempt = async (action: () => Promise<void>) => {
    setBusy(true);
    setMessage(null);
    try {
      await action();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    }
    setBusy(false);
  };

  /** Con l'accesso riuscito l'app cambia schermata da sola. */
  const enter = async (address: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: address, password });
    if (error) setMessage('Password cambiata. Torna all\'accesso ed entra con quella nuova.');
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void attempt(async () => {
      if (pending) {
        await rpc('complete_password_reset', { p_token: pending.token, p_password: password });
        writePending(null);
        await enter(pending.email);
        return;
      }
      const address = email.trim();
      const result = await rpc<'ok' | 'wrong' | 'locked'>('reset_password_with_pin', {
        p_email: address,
        p_pin: pin,
        p_password: password
      });
      if (result === 'ok') await enter(address);
      else setMessage(RESULT[result]);
    });
  };

  const askAdmin = () => {
    const address = email.trim();
    if (!address) {
      setMessage('Scrivi prima la tua email.');
      return;
    }
    void attempt(async () => {
      const [request] = await rpc<{ token: string; code: string }[]>('request_password_reset', { p_email: address });
      keep({ ...request, email: address, at: Date.now() });
    });
  };

  return (
    <div className="mx-auto max-w-md space-y-4">
      {pending && !approved ? (
        <div className="panel text-center" role="status">
          <Hourglass className="mx-auto h-12 w-12 text-brand" strokeWidth={1.25} aria-hidden />
          <h2 className="mt-2 text-2xl">Chiama un amministratore</h2>
          <p className="mt-2 text-gray-700">Leggigli questo codice:</p>
          <p className="my-3 text-4xl font-semibold tracking-widest text-brand">{pending.code}</p>
          <p className="text-gray-700">
            Appena approva, qui scegli la nuova password. Puoi anche chiudere l'app e tornare dopo.
          </p>
          <p className="mt-2 break-all text-sm text-gray-600">Richiesta per {pending.email}</p>
          <button
            type="button"
            className="mx-auto mt-3 flex min-h-11 items-center font-semibold text-brand underline"
            onClick={() => keep(null)}
          >
            Annulla la richiesta
          </button>
        </div>
      ) : (
        <form className="panel space-y-4" onSubmit={submit}>
          <h2 className="text-2xl">{approved ? 'Scegli la nuova password' : 'Password dimenticata'}</h2>
          {!approved && (
            <>
              <p className="text-gray-700">Scrivi la tua email, il tuo PIN e la password nuova.</p>
              <label className="block text-sm font-semibold">
                Email
                <input
                  className={FIELD}
                  type="email"
                  value={email}
                  required
                  autoComplete="username"
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <PinField label="PIN di 6 cifre" value={pin} onChange={setPin} />
            </>
          )}
          <label className="block text-sm font-semibold">
            Nuova password
            <input
              className={FIELD}
              type={visible ? 'text' : 'password'}
              value={password}
              required
              minLength={8}
              maxLength={72}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              autoComplete="new-password"
              onChange={(e) => setPassword(e.target.value)}
            />
            <span className="mt-1 block font-normal text-gray-600">Almeno 8 caratteri.</span>
          </label>
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="h-5 w-5 accent-brand"
              checked={visible}
              onChange={(e) => setVisible(e.target.checked)}
            />
            Mostra quello che scrivo
          </label>
          {message && (
            <p role="alert" className="text-wrong">
              {message}
            </p>
          )}
          <button type="submit" className="btn w-full disabled:opacity-60" disabled={busy}>
            {busy && <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden />} Cambia la password
          </button>
          {!approved && (
            <button
              type="button"
              className="mx-auto flex min-h-11 items-center font-semibold text-brand underline"
              disabled={busy}
              onClick={askAdmin}
            >
              Ho dimenticato anche il PIN
            </button>
          )}
        </form>
      )}
      <button type="button" className="btn btn-light w-full" onClick={onBack}>
        Torna all'accesso
      </button>
    </div>
  );
}
