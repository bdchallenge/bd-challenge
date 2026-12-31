import { useState } from 'react';
import { DatabaseBackup, Download } from 'lucide-react';
import { rpc } from '../lib/access';

const LAST_KEY = 'bd-challenge:ultima-copia';
const REMIND_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

interface Backup {
  members: unknown[];
  tables: { products: unknown[]; questions: unknown[] };
}

function readLast(): number | null {
  try {
    return Number(localStorage.getItem(LAST_KEY)) || null;
  } catch {
    return null;
  }
}

/** Solo per il titolare: scarica iscritti, punti, catalogo e domande in un file. */
export function BackupCard() {
  const [last, setLast] = useState(readLast);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; failed: boolean } | null>(null);

  const download = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const backup = await rpc<Backup>('export_backup');
      const url = URL.createObjectURL(new Blob([JSON.stringify(backup)], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `bd-challenge-copia-${new Date().toLocaleDateString('sv-SE')}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      const now = Date.now();
      setLast(now);
      try {
        localStorage.setItem(LAST_KEY, String(now));
      } catch {
        // Senza archiviazione manca solo la data dell'ultima copia.
      }
      setMessage({
        text: `Copia creata: ${backup.members.length} iscritti, ${backup.tables.products.length} prodotti, ${backup.tables.questions.length} domande.`,
        failed: false
      });
    } catch (e) {
      setMessage({ text: e instanceof Error ? e.message : String(e), failed: true });
    }
    setBusy(false);
  };

  const due = last === null || Date.now() - last > REMIND_DAYS * DAY_MS;
  return (
    <section className={`panel space-y-3 text-center ${due ? '!border-gold' : ''}`}>
      <DatabaseBackup className="mx-auto h-10 w-10 text-brand" strokeWidth={1.25} aria-hidden />
      <h2 className="text-2xl">Copia di sicurezza</h2>
      <p className="text-gray-700">
        Salva iscritti, punti, catalogo e domande in un file. Falla una volta al mese dal computer. Contiene nomi ed
        email: non inviarla a nessuno.
      </p>
      <p className="text-sm text-gray-600">
        {last === null
          ? 'Su questo dispositivo non hai ancora fatto una copia.'
          : `Ultima copia da questo dispositivo: ${new Date(last).toLocaleDateString('it-IT')}${due ? '. È ora di rifarla.' : ''}`}
      </p>
      {message && (
        <p role={message.failed ? 'alert' : 'status'} className={message.failed ? 'text-wrong' : 'text-brand'}>
          {message.text}
        </p>
      )}
      <button type="button" className="btn disabled:opacity-60" disabled={busy} onClick={() => void download()}>
        <Download className="h-5 w-5" aria-hidden /> {busy ? 'Preparo la copia...' : 'Scarica la copia'}
      </button>
    </section>
  );
}
