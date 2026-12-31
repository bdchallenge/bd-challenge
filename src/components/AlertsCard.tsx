import { useEffect, useState } from 'react';
import { BellOff, BellRing, Send } from 'lucide-react';
import { rpc } from '../lib/access';
import { disablePush, enablePush, pushState, type PushState } from '../lib/push';

const HELP: Record<PushState, string> = {
  on: 'Attivi su questo dispositivo.',
  off: 'Spenti su questo dispositivo.',
  blocked: 'Bloccati dal dispositivo: apri le impostazioni del telefono, cerca BD Challenge e consenti le notifiche.',
  install: 'Su iPhone servono due passi: da Safari tocca Condividi, poi "Aggiungi alla schermata Home". Apri l\'app da lì e torna qui.',
  unsupported: 'Questo browser non riceve avvisi. Apri l\'app con Chrome o Edge.',
  trial: 'Nella versione di prova non si possono attivare: funzioneranno dopo la pubblicazione.'
};

/** Per titolare e amministratori: avvisi anche ad app chiusa. Ognuno sceglie per i propri dispositivi. */
export function AlertsCard() {
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; failed: boolean } | null>(null);

  const run = async (action: () => Promise<string | null>) => {
    setBusy(true);
    setMessage(null);
    try {
      const text = await action();
      if (text) setMessage({ text, failed: false });
    } catch (e) {
      setMessage({ text: e instanceof Error ? e.message : String(e), failed: true });
    }
    setBusy(false);
  };

  useEffect(() => {
    pushState().then(setState, (e: Error) => {
      setState('off');
      setMessage({ text: e.message, failed: true });
    });
  }, []);

  if (!state) return null;
  const on = state === 'on';
  const Icon = on ? BellRing : BellOff;
  return (
    <section className="panel space-y-3 text-center">
      <Icon className="mx-auto h-10 w-10 text-brand" strokeWidth={1.25} aria-hidden />
      <h2 className="text-2xl">Avvisi sul telefono</h2>
      <p className="text-gray-700">
        Ricevi una notifica, anche ad app chiusa, quando qualcuno chiede l'accesso o di sbloccare la password.
      </p>
      <p className="text-sm text-gray-600" role="status">
        {HELP[state]}
      </p>
      {message && (
        <p role={message.failed ? 'alert' : 'status'} className={message.failed ? 'text-wrong' : 'text-brand'}>
          {message.text}
        </p>
      )}
      <div className="flex flex-wrap justify-center gap-3">
        {on ? (
          <>
            <button
              type="button"
              className="btn disabled:opacity-60"
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await rpc('test_push');
                  return 'Avviso di prova inviato: arriva entro un minuto.';
                })
              }
            >
              <Send className="h-5 w-5" aria-hidden /> Invia una prova
            </button>
            <button
              type="button"
              className="btn btn-light disabled:opacity-60"
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  setState('off');
                  await disablePush();
                  return null;
                })
              }
            >
              <BellOff className="h-5 w-5" aria-hidden /> Disattiva
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn disabled:opacity-60"
            disabled={busy || state !== 'off'}
            onClick={() =>
              void run(async () => {
                setState(await enablePush());
                return null;
              })
            }
          >
            <BellRing className="h-5 w-5" aria-hidden /> Attiva gli avvisi
          </button>
        )}
      </div>
    </section>
  );
}
