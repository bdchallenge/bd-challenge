import { LEVELS, levelFor } from '../lib/theme';

/** Tappe da Germoglio a Leggenda, con l'avanzamento verso la prossima. */
export function LevelTrack({ score }: { score: number }) {
  const level = levelFor(score);
  return (
    <div>
      <ol
        className="flex items-start"
        aria-label={`Livello ${level.number} di ${LEVELS.length}: ${level.name}`}
      >
        {LEVELS.map(({ name, icon: Icon }, i) => {
          const reached = i < level.number;
          const current = i === level.number - 1;
          const fill = i < level.number ? 100 : i === level.number ? level.percent : 0;
          return (
            <li key={name} className={`flex ${i > 0 ? 'flex-1' : ''}`}>
              {i > 0 && (
                <span className="mt-[15px] h-0.5 flex-1 bg-white/20">
                  <span className="block h-full bg-gold" style={{ width: `${fill}%` }} />
                </span>
              )}
              <span className="flex w-8 flex-col items-center">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                    current
                      ? 'border-gold bg-gold text-brand-dark'
                      : reached
                        ? 'border-gold text-gold'
                        : 'border-white/30 text-white/60'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
                </span>
                <span
                  className={`mt-1 hidden whitespace-nowrap text-xs sm:block ${current ? 'text-gold' : 'text-white/70'}`}
                >
                  {name}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-1.5 text-sm text-white/85">
        <span className="font-semibold text-gold">{level.name}</span>
        {level.next
          ? ` · ${(level.next.from - score).toLocaleString('it-IT')} punti per ${level.next.name}`
          : ' · livello massimo raggiunto'}
      </p>
    </div>
  );
}
