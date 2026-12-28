import { Download, Share, SquarePlus } from 'lucide-react';
import { isApple, isInstalled, useInstallPrompt } from '../lib/install';

/** Come mettere l'app sulla schermata del telefono, senza passare dagli store. */
export function InstallGuide() {
  const install = useInstallPrompt();
  if (isInstalled()) return null;

  return (
    <section className="panel space-y-3">
      <h2 className="text-xl">Metti l'app sul telefono</h2>
      {install ? (
        <button type="button" className="btn w-full" onClick={install}>
          <Download className="h-5 w-5" aria-hidden /> Installa BD Challenge
        </button>
      ) : isApple() ? (
        <ol className="space-y-2">
          <li className="flex items-start gap-3">
            <Share className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
            <span>
              Apri questa pagina con <strong>Safari</strong> e tocca <strong>Condividi</strong> (a volte è dentro il
              menu con i tre puntini).
            </span>
          </li>
          <li className="flex items-start gap-3">
            <SquarePlus className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
            <span>
              Scegli <strong>Aggiungi alla schermata Home</strong>, poi apri l'app dalla nuova icona e accedi da lì.
            </span>
          </li>
        </ol>
      ) : (
        <p>
          Apri il menu del browser (i tre puntini) e scegli <strong>Installa app</strong> o{' '}
          <strong>Aggiungi a schermata Home</strong>.
        </p>
      )}
    </section>
  );
}
