import { useMemo } from 'react';
import { AREAS, AREA_LEVELS, areaQuestions, currentLevel, levelStatus } from '../lib/areas';
import type { Progress } from '../lib/progress';
import { navigate } from '../lib/router';
import type { Stats } from '../lib/stats';
import { themeStyle } from '../lib/theme';
import type { AppData } from '../lib/types';
import { DailyCard } from './DailyCard';

interface AreaListProps {
  data: AppData;
  progress: Progress;
  stats: Stats | null;
}

/** Home: le quattro categorie, ognuna con il livello raggiunto. */
export function AreaList({ data, progress, stats }: AreaListProps) {
  const areas = useMemo(() => AREAS.map((area) => ({ area, questions: areaQuestions(area, data) })), [data]);
  return (
    <section className="space-y-4">
      {stats && <DailyCard stats={stats} />}
      <h2 className="text-3xl font-bold">Scegli la categoria</h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {areas.map(({ area, questions }) => {
          const levels = levelStatus(questions, progress);
          const current = currentLevel(levels);
          const { done, questions: own } = levels[current];
          const Icon = area.icon;
          return (
            <button
              key={area.slug}
              type="button"
              onClick={() => navigate(`/categoria/${area.slug}`)}
              style={themeStyle(area)}
              className="tile relative flex min-h-56 flex-col overflow-hidden p-4 text-left sm:p-6"
            >
              <Icon className="absolute -bottom-6 -right-6 h-36 w-36 opacity-10" strokeWidth={1} aria-hidden />
              <Icon className="h-11 w-11" strokeWidth={1.25} aria-hidden />
              <h3 className="mt-3 text-2xl leading-tight">{area.title}</h3>
              <p className="mb-3 mt-1 text-sm">{area.description}</p>
              <span className="mt-auto block w-full space-y-1.5 text-sm">
                <span className="block font-semibold">Livello {AREA_LEVELS[current].name}</span>
                <span className="block h-2 overflow-hidden rounded-full bg-white/25">
                  <span
                    className="block h-full rounded-full bg-gold"
                    style={{ width: `${own.length ? (done / own.length) * 100 : 0}%` }}
                  />
                </span>
                <span className="block">
                  {done}/{own.length} risolte
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
