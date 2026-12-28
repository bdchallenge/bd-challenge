import { useState, type FormEvent } from 'react';
import { CircleX, Hourglass, LoaderCircle, LogOut } from 'lucide-react';
import { describeError, signOut, type Member } from '../lib/access';
import { isKnownDevice, setRemember, supabase } from '../lib/supabase';
import { InstallGuide } from './InstallGuide';
import { hasPendingReset, PasswordReset } from './PasswordReset';

const FIELD = 'mt-1.5 w-full rounded-xl border border-line px-4 py-3 text-base font-normal';

export function SignInScreen() {
  const [resetting, setResetting] = useState(hasPendingReset);
  const [registering, setRegistering] = useState(() => !isKnownDevice());
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [remember, setRememberMe] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    setRemember(remember);
    const credentials = { email: email.trim(), password };
    const { data, error } = registering
      ? await supabase.auth.signUp({ ...credentials, options: { data: { full_name: name.trim() } } })
      : await supabase.auth.signInWithPassword(credentials);
    setBusy(false);
    if (error) setMessage(describeError(error));
    else if (!data.session) setMessage('Ti abbiamo inviato un\'email: confermala e poi accedi.');
  };

  if (resetting) {
    return (
      <PasswordReset
        initialEmail={email}
        onBack={() => {
          setRegistering(false);
          setPassword('');
          setMessage(null);
          setResetting(false);
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-4">
      <InstallGuide />
      <form className="panel space-y-4" onSubmit={(e) => void submit(e)}>
        <h2 className="text-2xl">{registering ? 'Chiedi l\'accesso' : 'Accedi'}</h2>
        {registering && (
          <label className="block text-sm font-semibold">
            Nome e cognome
            <input
              className={FIELD}
              value={name}
              required
              minLength={2}
              maxLength={60}
              autoComplete="name"
              onChange={(e) => setName(e.target.value)}
            />
          </label>
        )}
        <label className="block text-sm font-semibold">
          Email
          <input
            className={FIELD}
            type="email"
            value={email}
            required
            autoComplete={registering ? 'email' : 'username'}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="block text-sm font-semibold">
          Password
          <input
            className={FIELD}
            type={visible ? 'text' : 'password'}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={password}
            required
            minLength={registering ? 8 : undefined}
            autoComplete={registering ? 'new-password' : 'current-password'}
            onChange={(e) => setPassword(e.target.value)}
          />
          {registering && <span className="mt-1 block font-normal text-gray-600">Almeno 8 caratteri.</span>}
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
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input
            type="checkbox"
            className="h-5 w-5 accent-brand"
            checked={remember}
            onChange={(e) => setRememberMe(e.target.checked)}
          />
          Ricordami su questo dispositivo
        </label>
        {message && (
          <p role="alert" className="text-wrong">
            {message}
          </p>
        )}
        <button type="submit" className="btn w-full disabled:opacity-60" disabled={busy}>
          {busy && <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden />}
          {registering ? 'Invia la richiesta' : 'Entra'}
        </button>
        {!registering && (
          <button
            type="button"
            className="mx-auto flex min-h-11 items-center font-semibold text-brand underline"
            onClick={() => setResetting(true)}
          >
            Password dimenticata?
          </button>
        )}
      </form>
      <button
        type="button"
        className="btn btn-light w-full"
        onClick={() => {
          setRegistering(!registering);
          setMessage(null);
        }}
      >
        {registering ? 'Sono già iscritto: accedi' : 'Non sono iscritto: chiedi l\'accesso'}
      </button>
    </div>
  );
}

export function WaitingScreen({ member }: { member: Member }) {
  const rejected = member.status === 'rejected';
  const Icon = rejected ? CircleX : Hourglass;
  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="panel text-center" role="status">
        <Icon className="mx-auto h-14 w-14 text-brand" strokeWidth={1.25} aria-hidden />
        <h2 className="mt-3 text-2xl">{rejected ? 'Richiesta non accettata' : 'Richiesta inviata'}</h2>
        <p className="mt-2 text-gray-700">
          {rejected
            ? 'Per chiarimenti contatta l\'amministratore.'
            : `${member.full_name}, un amministratore deve accettarti. L'app si apre da sola appena succede.`}
        </p>
        <button type="button" className="btn btn-light mt-5" onClick={() => void signOut()}>
          <LogOut className="h-5 w-5" aria-hidden /> Esci
        </button>
      </div>
      <InstallGuide />
    </div>
  );
}
