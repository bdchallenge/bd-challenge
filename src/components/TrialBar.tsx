import { useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { allUnlocked, setAllUnlocked } from '../lib/trial';

/** Solo nella versione di prova: ricorda che nulla viene salvato e permette di vedere ogni livello. */
export function TrialBar({ onChange }: { onChange: () => void }) {
  const [free, setFree] = useState(allUnlocked);
  return (
    <aside className="mb-4 rounded-2xl border border-amber-300 bg-amber-100 p-3 text-sm text-amber-950">
      <p className="flex items-start gap-2">
        <FlaskConical className="h-5 w-5 shrink-0" aria-hidden />
        <span>
          <strong>Versione di prova.</strong> I punti partono da zero e restano su questo computer: quelli veri online non cambiano.
        </span>
      </p>
      <label className="mt-1 flex min-h-11 items-center gap-2 font-semibold">
        <input
          type="checkbox"
          className="h-5 w-5"
          checked={free}
          onChange={(e) => {
            setAllUnlocked(e.target.checked);
            setFree(e.target.checked);
            onChange();
          }}
        />
        Apri subito tutti i livelli
      </label>
    </aside>
  );
}
