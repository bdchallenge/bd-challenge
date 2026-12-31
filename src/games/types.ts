import type { Progress } from '../lib/progress';
import type { AppData, Game } from '../lib/types';

export interface GameProps {
  game: Game;
  data: AppData;
  /** Tutte le domande, quando data contiene solo quelle di una categoria. */
  allData?: AppData;
  /** Categoria e livello, sotto il titolo. */
  subtitle?: string;
  progress: Progress;
  onAward: (questionId: string, xp: number) => void;
}
