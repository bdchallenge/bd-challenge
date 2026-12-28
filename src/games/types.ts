import type { Progress } from '../lib/progress';
import type { AppData, Game } from '../lib/types';

export interface GameProps {
  game: Game;
  data: AppData;
  progress: Progress;
  onAward: (questionId: string, xp: number) => void;
}
