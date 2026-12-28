import { Check, LogOut } from 'lucide-react';
import { signOut, type Member } from '../lib/access';
import type { Progress } from '../lib/progress';
import type { Stats } from '../lib/stats';
import { LEVELS, levelFor } from '../lib/theme';
import type { AppData } from '../lib/types';
import { InstallGuide } from './InstallGuide';
import { Medals } from './Medals';
import { ChangePin } from './RecoveryPin';

interface ProfileProps {
  member: Member;
  data: AppData;
  progress: Progress;
  score: number;
  stats: Stats | null;
}

export function Profile({ member, data, progress, score, stats }: ProfileProps) {
  const level = levelFor(score);
  const Icon = level.icon;
  const solved = data.questions.filter((q) => q.id in progress).length;
  return (
    <div className="mx-auto max-w-md space-y-4">
      <section className="panel text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-gold bg-brand text-white">
          <Icon className="h-10 w-10" strokeWidth={1.25} aria-hidden />
        </span>
        <h2 className="mt-3 break-words text-2xl">{member.full_name}</h2>
        <p className="break-all text-gray-600">{member.email}</p>
        <dl className="mt-5 grid grid-cols-3 divide-x divide-line">
          {[
            ['Livello', level.name],
            ['Punti', score.toLocaleString('it-IT')],
            ['Risolte', `${solved}/${data.questions.length}`]
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse px-1">
              <dt className="text-sm text-gray-600">{label}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {stats && <Medals stats={stats} data={data} progress={progress} />}

      <section className="panel">
        <h2 className="text-xl">Il percorso</h2>
        <ol className="mt-2 divide-y divide-line">
          {LEVELS.map(({ name, from, icon: LevelIcon }, i) => (
            <li key={name} className={`flex items-center gap-3 py-2.5 ${i < level.number ? '' : 'text-gray-600'}`}>
              <LevelIcon className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden />
              <span className={`flex-1 ${i === level.number - 1 ? 'font-semibold' : ''}`}>{name}</span>
              <span className="text-sm tabular-nums">{from.toLocaleString('it-IT')} punti</span>
              <Check
                className={`h-5 w-5 text-brand ${i < level.number ? '' : 'invisible'}`}
                aria-label={i < level.number ? 'Raggiunto' : undefined}
              />
            </li>
          ))}
        </ol>
      </section>

      <ChangePin />
      <InstallGuide />
      <button type="button" className="btn btn-light w-full" onClick={() => void signOut()}>
        <LogOut className="h-5 w-5" aria-hidden /> Esci
      </button>
    </div>
  );
}
