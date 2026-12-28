import { CalendarCheck, CalendarDays, Flame } from 'lucide-react';
import { navigate } from '../lib/router';
import { days, streakReward, type Stats } from '../lib/stats';

export function DailyCard({ stats }: { stats: Stats }) {
  const { streak, played_today: played, daily_done: done } = stats;
  const reward = streakReward(streak);
  const Icon = done ? CalendarCheck : CalendarDays;
  return (
    <section className="panel space-y-4 !border-gold">
      <div className="flex flex-wrap items-center gap-3">
        <Icon className="h-10 w-10 shrink-0 text-brand" strokeWidth={1.25} aria-hidden />
        <div className="min-w-40 flex-1">
          <h2 className="text-2xl">Sfida del giorno</h2>
          <p className="text-gray-700">
            {done
              ? `Fatta: +${stats.daily_points} punti. Domani ne trovi un'altra.`
              : '5 domande uguali per tutti, punti doppi. Una sola volta al giorno.'}
          </p>
        </div>
        {!done && (
          <button type="button" className="btn w-full sm:w-auto" onClick={() => navigate('/sfida-del-giorno')}>
            Gioca
          </button>
        )}
      </div>
      <p className="flex items-center gap-2 border-t border-line pt-3 text-sm">
        <Flame className={`h-6 w-6 shrink-0 ${played ? 'fill-gold text-[#b8902f]' : 'text-gray-500'}`} aria-hidden />
        <span>
          <strong>{streak === 0 ? 'Inizia la tua serie' : `${days(streak)} di fila`}</strong>
          {' · '}
          {played && reward.today > 0
            ? `premio di oggi: +${reward.today} punti`
            : !played && streak > 0
              ? 'fai punti oggi per non perderla'
              : `al giorno ${reward.next} ricevi +${reward.points} punti`}
        </span>
      </p>
    </section>
  );
}
