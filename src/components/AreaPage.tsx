import { useMemo } from 'react';
import { ArrowLeft, CircleCheck, Lock, LockOpen } from 'lucide-react';
import { GamePlay } from '../games/GamePlay';
import { AREA_LEVELS, areaQuestions, currentLevel, levelStatus, type Area } from '../lib/areas';
import type { Progress } from '../lib/progress';
import { navigate } from '../lib/router';
import { themeStyle } from '../lib/theme';
import type { AppData } from '../lib/types';
import { GameList } from './GameList';

interface AreaPageProps {
  area: Area;
  /** Dall'indirizzo: /categoria/:area/:livello/:gioco. */
  levelSlug?: string;
  gameSlug?: string;
  data: AppData;
  progress: Progress;
  onAward: (questionId: string, xp: number) => void;
}

/** Una categoria: tre livelli da aprire in ordine e i 12 giochi con le sole domande del livello scelto. */
export function AreaPage({ area, levelSlug, gameSlug, data, progress, onAward }: AreaPageProps) {
  const questions = useMemo(() => areaQuestions(area, data), [area, data]);
  const levels = levelStatus(questions, progress);
  const wanted = AREA_LEVELS.findIndex((l) => l.slug === levelSlug);
  // Chi riceve l'invito a un duello può giocare anche a un livello non ancora aperto.
  const invited = new URLSearchParams(window.location.search).has('codice');
  const index = wanted >= 0 && (levels[wanted].unlocked || (gameSlug && invited)) ? wanted : currentLevel(levels);
  const difficulty = AREA_LEVELS[index].difficulty;
  const levelData = useMemo(
    () => ({ ...data, questions: questions.filter((q) => (q.difficulty ?? 'easy') === difficulty) }),
    [data, questions, difficulty]
  );

  const game = data.games.find((g) => g.slug === gameSlug);
  const base = `/categoria/${area.slug}`;
  if (game) {
    return (
      <GamePlay
        key={`${game.id}${index}`}
        game={game}
        data={levelData}
        allData={data}
        subtitle={`${area.title} · ${AREA_LEVELS[index].name}`}
        progress={progress}
        onAward={onAward}
      />
    );
  }

  const Icon = area.icon;
  const { done, needed, questions: own } = levels[index];
  const next = AREA_LEVELS[index + 1];
  const missing = needed - done;
  return (
    <section className="space-y-4" style={themeStyle(area)}>
      <button type="button" className="flex min-h-11 items-center gap-2 font-semibold" onClick={() => navigate('/')}>
        <ArrowLeft className="h-5 w-5" aria-hidden /> Tutte le categorie
      </button>
      <div className="tile space-y-4 p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <Icon className="h-10 w-10 shrink-0" strokeWidth={1.25} aria-hidden />
          <div>
            <h2 className="text-3xl leading-tight">{area.title}</h2>
            <p className="text-sm">{area.description}</p>
          </div>
        </div>
        <div role="group" aria-label="Livello" className="grid grid-cols-3 gap-2">
          {AREA_LEVELS.map((level, i) => {
            const { unlocked, done: solved, questions: all } = levels[i];
            const LevelIcon = !unlocked ? Lock : all.length > 0 && solved === all.length ? CircleCheck : LockOpen;
            return (
              <button
                key={level.slug}
                type="button"
                disabled={!unlocked}
                aria-pressed={i === index}
                aria-label={`${level.name}${unlocked ? '' : ', bloccato'}`}
                onClick={() => navigate(`${base}/${level.slug}`)}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border px-1 text-sm font-semibold ${
                  i === index ? 'border-white bg-white text-ink' : 'border-white/40'
                } disabled:opacity-60`}
              >
                <LevelIcon className="h-5 w-5" aria-hidden />
                {level.name}
              </button>
            );
          })}
        </div>
        <div className="space-y-1.5 text-sm">
          <div className="h-2 overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-gold"
              style={{ width: `${own.length ? (done / own.length) * 100 : 0}%` }}
            />
          </div>
          <p>
            {done} domande risolte su {own.length}.{' '}
            {next &&
              (missing > 0
                ? `Ancora ${missing} per aprire il livello ${next.name}.`
                : `Il livello ${next.name} è aperto.`)}
          </p>
        </div>
      </div>
      <h3 className="text-2xl">Scegli il gioco</h3>
      <GameList data={levelData} progress={progress} basePath={`${base}/${AREA_LEVELS[index].slug}`} />
    </section>
  );
}
