import type { ComponentType } from 'react';
import { X } from 'lucide-react';
import { exitPath, navigate } from '../lib/router';
import { gameTheme, themeStyle } from '../lib/theme';
import { DuelGame } from './DuelGame';
import { KitGame } from './KitGame';
import { MemoryGame } from './MemoryGame';
import { QuizGame } from './QuizGame';
import { TournamentGame } from './TournamentGame';
import { TreasureGame } from './TreasureGame';
import type { GameProps } from './types';

const SPECIAL_GAMES: Record<string, ComponentType<GameProps>> = {
  'crea-il-tuo-kit': KitGame,
  'memory-product': MemoryGame,
  'duello-1-vs-1': DuelGame,
  'torneo-a-squadre': TournamentGame,
  'caccia-al-tesoro': TreasureGame
};

export function GamePlay(props: GameProps) {
  const { game } = props;
  const theme = gameTheme(game.slug);
  const Icon = theme.icon;
  const Game = SPECIAL_GAMES[game.slug] ?? QuizGame;
  const hasQuestions = theme.badge !== undefined || props.data.questions.some((q) => q.game_id === game.id);

  return (
    <section className="mx-auto max-w-2xl space-y-5" style={themeStyle(theme)}>
      <div className="tile flex items-center gap-3 p-4">
        <Icon className="h-8 w-8 shrink-0" strokeWidth={1.5} aria-hidden />
        <div className="flex-1">
          <h2 className="text-2xl font-bold leading-tight">{game.title}</h2>
          {props.subtitle && <p className="text-sm">{props.subtitle}</p>}
        </div>
        <button
          type="button"
          aria-label="Esci dal gioco"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 text-white hover:bg-white/10"
          onClick={() => navigate(exitPath())}
        >
          <X className="h-6 w-6" aria-hidden />
        </button>
      </div>
      {hasQuestions ? <Game {...props} /> : <p className="panel">Nessuna domanda disponibile per questo gioco.</p>}
    </section>
  );
}
