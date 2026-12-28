import { themeStyle } from '../lib/theme';

export const DUEL_COLORS = [
  { color: '#8c2f3f', shade: '#64202c' },
  { color: '#274b7a', shade: '#1a3455' }
];

export function DuelScore({ names, scores }: { names: string[]; scores: number[] }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {DUEL_COLORS.map((color, i) => (
        <div key={i} className="tile flex items-center justify-between gap-2 px-4 py-3" style={themeStyle(color)}>
          <span className="truncate font-semibold">{names[i]}</span>
          <span className="text-3xl font-semibold tabular-nums">{scores[i]}</span>
        </div>
      ))}
    </div>
  );
}

/** Mostra chi ha scelto questa risposta. */
export function DuelBadge({ names, picks, choice }: { names: string[]; picks: string[]; choice: string }) {
  return DUEL_COLORS.map(
    ({ color }, i) =>
      picks[i] === choice && (
        <span
          key={i}
          className="max-w-20 truncate rounded-full border border-white px-2 py-0.5 text-sm text-white"
          style={{ background: color }}
        >
          {names[i]}
        </span>
      )
  );
}
