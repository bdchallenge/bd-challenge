import { CalendarCheck, Flame, Gamepad2, Leaf, PackageCheck, Swords, Trophy, type LucideIcon } from 'lucide-react';
import type { Progress } from '../lib/progress';
import type { Stats } from '../lib/stats';
import { gameTheme } from '../lib/theme';
import type { AppData } from '../lib/types';

interface Medal {
  icon: LucideIcon;
  name: string;
  goal: string;
  value: number;
  target: number;
}

const EXPERT_TARGET = 25;
const KIT_TARGET = 10;

function medals(stats: Stats, data: AppData, progress: Progress): Medal[] {
  const solved = data.questions.filter((q) => q.id in progress);
  const nutrilite = solved.filter((q) =>
    data.products.find((p) => p.id === q.product_id)?.name.startsWith('Nutrilite')
  ).length;
  const kitGame = data.games.find((g) => g.slug === 'crea-il-tuo-kit')?.id;
  const kits = solved.filter((q) => q.game_id === kitGame).length;
  // Solo i giochi con domande proprie: gli altri pescano da questi.
  const playable = data.games.filter(
    (g) => !gameTheme(g.slug).badge && data.questions.some((q) => q.game_id === g.id)
  );
  const explored = playable.filter((g) => solved.some((q) => q.game_id === g.id)).length;
  return [
    { icon: Gamepad2, name: 'Esploratore', goal: `Una risposta giusta in ${playable.length} giochi`, value: explored, target: playable.length },
    { icon: Leaf, name: 'Esperto Nutrilite', goal: `${EXPERT_TARGET} domande Nutrilite risolte`, value: nutrilite, target: EXPERT_TARGET },
    { icon: PackageCheck, name: 'Maestro dei Kit', goal: `${KIT_TARGET} kit completati`, value: kits, target: KIT_TARGET },
    { icon: Flame, name: 'Costante', goal: '7 giorni di fila', value: stats.best_streak, target: 7 },
    { icon: Flame, name: 'Inarrestabile', goal: '30 giorni di fila', value: stats.best_streak, target: 30 },
    { icon: CalendarCheck, name: 'Puntuale', goal: '10 sfide del giorno', value: stats.daily_count, target: 10 },
    { icon: Swords, name: 'Campione 1 vs 1', goal: '10 sfide vinte', value: stats.duel_wins, target: 10 },
    { icon: Trophy, name: 'Sul podio', goal: 'Tra i primi 3 del mese', value: stats.podiums, target: 1 }
  ];
}

export function Medals({ stats, data, progress }: { stats: Stats; data: AppData; progress: Progress }) {
  const list = medals(stats, data, progress);
  const won = list.filter((m) => m.value >= m.target).length;
  return (
    <section className="panel">
      <h2 className="text-xl">
        Medaglie <span className="text-base text-gray-600">{won} su {list.length}</span>
      </h2>
      <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5">
        {list.map(({ icon: Icon, name, goal, value, target }) => {
          const done = value >= target;
          return (
            <li key={name} className="text-center">
              <span
                className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 ${
                  done ? 'border-gold bg-brand text-white' : 'border-line bg-mint text-gray-500'
                }`}
              >
                <Icon className="h-7 w-7" strokeWidth={1.5} aria-hidden />
              </span>
              <p className={`mt-2 font-semibold ${done ? '' : 'text-gray-600'}`}>{name}</p>
              <p className="text-sm text-gray-600">{goal}</p>
              <p className={`text-sm font-semibold ${done ? 'text-brand' : 'text-gray-600'}`}>
                {done ? 'Conquistata' : `${value} su ${target}`}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
