import type { ReactNode } from 'react';
import { Handshake, Trophy } from 'lucide-react';
import { themeStyle } from '../lib/theme';
import { DUEL_COLORS } from './DuelScore';
import { GameResult } from './GameResult';

interface DuelOutcomeProps {
  names: string[];
  scores: number[];
  /** Posizione di chi guarda lo schermo: i coriandoli sono solo per chi vince. */
  me: 0 | 1;
  children?: ReactNode;
}

export function DuelOutcome({ names, scores, me, children }: DuelOutcomeProps) {
  const winner = scores[0] === scores[1] ? null : scores[0] > scores[1] ? 0 : 1;
  return (
    <div style={winner === null ? undefined : themeStyle(DUEL_COLORS[winner])}>
      <GameResult
        icon={winner === null ? Handshake : Trophy}
        title={winner === null ? 'Pareggio!' : winner === me ? 'Hai vinto!' : `Vince ${names[winner]}!`}
        celebrate={winner === me}
        actions={children}
      >
        {scores[0]} a {scores[1]} risposte corrette
      </GameResult>
    </div>
  );
}
