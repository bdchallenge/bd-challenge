import { CircleCheck } from 'lucide-react';
import type { Progress } from '../lib/progress';
import { navigate } from '../lib/router';
import { gameTheme, themeStyle } from '../lib/theme';
import type { Stats } from '../lib/stats';
import type { AppData } from '../lib/types';
import { DailyCard } from './DailyCard';

interface GameListProps {
  data: AppData;
  progress: Progress;
  stats: Stats | null;
}

export function GameList({ data, progress, stats }: GameListProps) {
  return (
    <section className="space-y-4">
      {stats && <DailyCard stats={stats} />}
      <h2 className="text-3xl font-bold">Scegli il gioco</h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {data.games.map((game) => {
          const theme = gameTheme(game.slug);
          const Icon = theme.icon;
          const BadgeIcon = theme.badge?.icon ?? CircleCheck;
          const questions = data.questions.filter((q) => q.game_id === game.id);
          const done = questions.filter((q) => q.id in progress).length;
          return (
            <button
              key={game.id}
              type="button"
              disabled={!theme.badge && questions.length === 0}
              onClick={() => navigate(`/giochi/${encodeURIComponent(game.slug)}`)}
              style={themeStyle(theme)}
              className="tile relative flex min-h-52 flex-col overflow-hidden p-4 text-left disabled:opacity-50"
            >
              <Icon
                className="absolute -bottom-6 -right-6 h-32 w-32 opacity-10"
                strokeWidth={1}
                aria-hidden
              />
              <Icon className="h-9 w-9" strokeWidth={1.25} aria-hidden />
              <h3 className="mt-3 text-xl leading-tight">{game.title}</h3>
              {game.description && <p className="mb-3 mt-1 line-clamp-3 text-sm">{game.description}</p>}
              <p className="mt-auto flex items-center gap-1.5 text-sm text-white/85">
                <BadgeIcon className="h-4 w-4" aria-hidden />
                {theme.badge?.label ?? `${done}/${questions.length} risolte`}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
