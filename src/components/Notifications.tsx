import { useState } from 'react';
import { BellOff, ChevronRight, Hourglass, KeyRound, Swords, Trophy, UserPlus, UserX, type LucideIcon } from 'lucide-react';
import { rpc } from '../lib/access';
import { countCorrect, isFinished, isMyTurn, needsAttention, type Duel } from '../lib/duels';
import type { Inbox } from '../lib/inbox';
import { navigate } from '../lib/router';
import type { AppData } from '../lib/types';

export function Notifications({ inbox, data }: { inbox: Inbox; data: AppData }) {
  const [error, setError] = useState<string | null>(null);
  const run = async (name: string, duel: Duel) => {
    try {
      setError(null);
      await rpc(name, { p_duel: duel.id });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
    await inbox.reload();
  };

  const visible = inbox.duels.filter((d) => !(d.declined && !d.sent));
  const sorted = [...visible.filter(needsAttention), ...visible.filter((d) => !needsAttention(d))];
  const message = error ?? inbox.error;
  const accessRequests = inbox.requests - inbox.resets.length;

  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <h2 className="text-3xl">Notifiche</h2>
      {message && (
        <p role="alert" className="panel text-wrong">
          {message}
        </p>
      )}
      {inbox.resets.length > 0 && (
        <Row
          icon={KeyRound}
          fresh
          title={inbox.resets.length === 1 ? 'Una password da sbloccare' : `${inbox.resets.length} password da sbloccare`}
          text="Controlla il codice e approva"
          onOpen={() => navigate('/gestione')}
        />
      )}
      {accessRequests > 0 && (
        <Row
          icon={UserPlus}
          fresh
          title={accessRequests === 1 ? 'Una richiesta di accesso' : `${accessRequests} richieste di accesso`}
          text="Accetta o rifiuta"
          onOpen={() => navigate('/gestione')}
        />
      )}
      {inbox.loaded && sorted.length === 0 && inbox.requests === 0 && !message && (
        <div className="panel text-center text-gray-700">
          <BellOff className="mx-auto h-12 w-12 text-brand-accent" strokeWidth={1.25} aria-hidden />
          <p className="mt-2">Nessuna notifica.</p>
          <button type="button" className="btn mt-4" onClick={() => navigate('/giochi/duello-1-vs-1')}>
            Sfida un incaricato
          </button>
        </div>
      )}
      {sorted.map((duel) => (
        <div key={duel.id}>
          <Row
            {...describe(duel, data)}
            fresh={needsAttention(duel)}
            onOpen={() => (duel.declined ? void run('mark_duel_seen', duel) : navigate(`/sfide/${duel.id}`))}
          />
          {isMyTurn(duel) && !duel.sent && (
            <button
              type="button"
              className="ml-auto flex min-h-11 items-center px-3 text-sm font-semibold text-gray-600"
              onClick={() => void run('decline_duel', duel)}
            >
              Rifiuta la sfida di {duel.opponent_name}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function describe(duel: Duel, data: AppData): { icon: LucideIcon; title: string; text: string } {
  const name = duel.opponent_name;
  if (duel.declined) return { icon: UserX, title: `${name} ha rifiutato la sfida`, text: 'Puoi sfidare un\'altra persona' };
  if (isFinished(duel)) {
    const mine = countCorrect(duel, duel.my_answers ?? [], data);
    const theirs = countCorrect(duel, duel.opponent_answers ?? [], data);
    const verdict = mine === theirs ? 'Pareggio' : mine > theirs ? 'Hai vinto' : 'Hai perso';
    return { icon: Trophy, title: `${verdict} contro ${name}`, text: `${mine} a ${theirs}` };
  }
  if (isMyTurn(duel)) {
    return duel.sent
      ? { icon: Swords, title: `Gioca la tua sfida a ${name}`, text: 'Mancano le tue risposte' }
      : { icon: Swords, title: `${name} ti ha sfidato`, text: 'Tocca per giocare quando vuoi, entro 7 giorni' };
  }
  return { icon: Hourglass, title: `In attesa di ${name}`, text: 'Hai già giocato la tua parte' };
}

interface RowProps {
  icon: LucideIcon;
  title: string;
  text: string;
  fresh: boolean;
  onOpen: () => void;
}

function Row({ icon: Icon, title, text, fresh, onOpen }: RowProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`panel flex w-full items-center gap-3 text-left hover:border-brand ${fresh ? '!border-gold' : ''}`}
    >
      <Icon className="h-8 w-8 shrink-0 text-brand" strokeWidth={1.5} aria-hidden />
      <span className="min-w-0 flex-1">
        <span className={`block ${fresh ? 'font-semibold' : ''}`}>{title}</span>
        <span className="block text-sm text-gray-600">{text}</span>
      </span>
      {fresh && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-gold" aria-label="Nuova" />}
      <ChevronRight className="h-5 w-5 shrink-0 text-gray-500" aria-hidden />
    </button>
  );
}
