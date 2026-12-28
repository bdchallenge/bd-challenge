import { useEffect, useState } from 'react';
import { LEVELS, levelFor } from '../lib/theme';
import { Confetti, Medal } from './Celebration';

interface LevelUpProps {
  userId: string;
  score: number;
  /** false finché i punti online non sono arrivati, oppure durante una partita. */
  ready: boolean;
}

/** Festeggia ogni nuovo livello, una volta sola e mai nel mezzo di una partita. */
export function LevelUp({ userId, score, ready }: LevelUpProps) {
  const key = `bd-challenge:level:${userId}`;
  const [seen, setSeen] = useState(() => {
    try {
      return Number(localStorage.getItem(key)) || null;
    } catch {
      return null;
    }
  });
  const level = levelFor(score);

  const remember = (value: number) => {
    setSeen(value);
    try {
      localStorage.setItem(key, String(value));
    } catch {
      // Senza archiviazione il festeggiamento può ripetersi al prossimo avvio.
    }
  };
  useEffect(() => {
    // Primo avvio su questo telefono: si parte dal livello attuale, senza festeggiarlo.
    // Se i punti vengono azzerati, i livelli si festeggiano di nuovo.
    if (ready && (seen === null || level.number < seen)) remember(level.number);
  });

  if (!ready || seen === null || level.number <= seen) return null;
  const top = level.number === LEVELS.length;
  const close = () => remember(level.number);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-up"
      className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-brand-dark/90 p-4"
      onKeyDown={(e) => e.key === 'Escape' && close()}
    >
      <Confetti />
      <div className="panel w-full max-w-sm overflow-hidden py-8 text-center">
        <Medal icon={level.icon} rays />
        <p className="finish-rise mt-5 text-gray-600">Livello {level.number} raggiunto</p>
        <h2 id="level-up" className="finish-rise text-4xl">
          {level.name}
        </h2>
        <p className="finish-rise mt-3 text-gray-700" style={{ animationDelay: '0.6s' }}>
          {level.next
            ? `Prossima tappa: ${level.next.name}, a ${level.next.from.toLocaleString('it-IT')} punti.`
            : 'Hai completato tutto il percorso. Da ora hai la corona accanto al nome, e i tuoi punti continuano a salire.'}
        </p>
        <button type="button" autoFocus className="btn mt-6" onClick={close}>
          {top ? 'Evviva!' : 'Continua'}
        </button>
      </div>
    </div>
  );
}
