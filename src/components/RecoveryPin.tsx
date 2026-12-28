import { useState, type FormEvent } from 'react';
import { KeyRound, LoaderCircle } from 'lucide-react';
import { rpc } from '../lib/access';

const FIELD = 'mt-1.5 w-full rounded-xl border border-line px-4 py-3 text-base font-normal';

/** Il PIN resta visibile mentre si scrive: così non serve ripeterlo. */
export function PinField({ label, value, onChange }: { label: string; value: string; onChange: (pin: string) => void }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <input
        className={`${FIELD} tracking-[0.4em]`}
        value={value}
        required
        inputMode="numeric"
        pattern="[0-9]{6}"
        title="6 cifre"
        maxLength={6}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
      />
    </label>
  );
}

function usePinForm(onSaved: () => void) {
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const save = async (event: FormEvent, password?: string) => {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      await rpc('set_recovery_pin', password === undefined ? { p_pin: pin } : { p_pin: pin, p_password: password });
      setPin('');
      onSaved();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    }
    setBusy(false);
  };
  return { pin, setPin, busy, message, save };
}

/** Dopo l'iscrizione, e una volta sola per chi era già iscritto. */
export function PinSetup({ onDone }: { onDone: () => void }) {
  const { pin, setPin, busy, message, save } = usePinForm(onDone);
  return (
    <form className="panel mx-auto max-w-md space-y-4" onSubmit={(e) => void save(e)}>
      <KeyRound className="mx-auto h-12 w-12 text-brand" strokeWidth={1.25} aria-hidden />
      <h2 className="text-center text-2xl">Scegli il tuo PIN</h2>
      <p className="text-gray-700">
        Se dimentichi la password, con il PIN la cambi subito da solo. Scegli 6 cifre che ricordi e non dirle a nessuno.
      </p>
      <PinField label="PIN di 6 cifre" value={pin} onChange={setPin} />
      {message && (
        <p role="alert" className="text-wrong">
          {message}
        </p>
      )}
      <button type="submit" className="btn w-full disabled:opacity-60" disabled={busy}>
        {busy && <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden />} Salva il PIN
      </button>
    </form>
  );
}

export function ChangePin() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [password, setPassword] = useState('');
  const { pin, setPin, busy, message, save } = usePinForm(() => {
    setPassword('');
    setOpen(false);
    setSaved(true);
  });
  if (!open) {
    return (
      <div>
        <button
          type="button"
          className="btn btn-light w-full"
          onClick={() => {
            setSaved(false);
            setOpen(true);
          }}
        >
          <KeyRound className="h-5 w-5" aria-hidden /> Cambia PIN
        </button>
        {saved && (
          <p role="status" className="mt-2 text-center text-brand">
            PIN cambiato.
          </p>
        )}
      </div>
    );
  }
  return (
    <form className="panel space-y-4" onSubmit={(e) => void save(e, password)}>
      <h2 className="text-xl">Cambia PIN</h2>
      <label className="block text-sm font-semibold">
        Password attuale
        <input
          className={FIELD}
          type="password"
          value={password}
          required
          autoComplete="current-password"
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      <PinField label="Nuovo PIN di 6 cifre" value={pin} onChange={setPin} />
      {message && (
        <p role="alert" className="text-wrong">
          {message}
        </p>
      )}
      <div className="grid grid-cols-2 gap-3">
        <button type="submit" className="btn !px-3 disabled:opacity-60" disabled={busy}>
          Salva
        </button>
        <button type="button" className="btn btn-light !px-3" onClick={() => setOpen(false)}>
          Annulla
        </button>
      </div>
    </form>
  );
}
