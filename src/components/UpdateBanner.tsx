import { useEffect, useRef } from 'react';
import { RefreshCw } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';

const CHECK_MS = 60 * 60 * 1000;
/** All'apertura nessuno sta ancora facendo nulla: la versione nuova entra da sola. */
const STARTUP_MS = 15000;
const APPLIED_KEY = 'bd-challenge:aggiornata';

function recentlyApplied(): boolean {
  const last = Number(sessionStorage.getItem(APPLIED_KEY));
  return Date.now() - last < 60000;
}

/** Avvisa quando c'è una versione nuova. Durante una partita resta nascosto. */
export function UpdateBanner({ hidden }: { hidden: boolean }) {
  const registration = useRef<ServiceWorkerRegistration | undefined>(undefined);
  const {
    needRefresh: [needRefresh],
    updateServiceWorker
  } = useRegisterSW({
    onRegisteredSW: (_url, value) => {
      registration.current = value;
    }
  });

  // Dalla schermata Home l'app può restare aperta per giorni: ricontrolla quando torna in primo piano.
  useEffect(() => {
    const check = () => {
      if (document.visibilityState === 'visible') registration.current?.update().catch(() => {});
    };
    document.addEventListener('visibilitychange', check);
    const timer = setInterval(check, CHECK_MS);
    return () => {
      document.removeEventListener('visibilitychange', check);
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const typing = document.activeElement instanceof HTMLInputElement;
    if (!needRefresh || hidden || typing || performance.now() > STARTUP_MS || recentlyApplied()) return;
    sessionStorage.setItem(APPLIED_KEY, String(Date.now()));
    void updateServiceWorker(true);
  }, [needRefresh, hidden, updateServiceWorker]);

  if (!needRefresh || hidden) return null;
  return (
    <div role="status" className="border-b border-gold bg-[#fbf5e4]">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-2">
        <span>È pronta una nuova versione.</span>
        <button type="button" className="btn !min-h-11 !px-5 !py-2" onClick={() => void updateServiceWorker(true)}>
          <RefreshCw className="h-4 w-4" aria-hidden /> Aggiorna
        </button>
      </div>
    </div>
  );
}
