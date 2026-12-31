import { useState } from 'react';
import { ArrowLeft, DoorOpen, Plus, Radio, Smartphone, UserRound } from 'lucide-react';
import { clearSavedPlayer, isCompleteCode, newPlayer, normalizeCode, savedPlayer, type DuelPlayer } from '../lib/duelRoom';
import { ChallengeMember } from './ChallengeMember';
import { LocalDuel } from './LocalDuel';
import { OnlineDuel } from './OnlineDuel';
import type { GameProps } from './types';

/** Tre modi: sfida a un iscritto (ognuno gioca quando vuole), dal vivo con codice, un solo telefono. */
export function DuelGame(props: GameProps) {
  const [invite] = useState(() =>
    normalizeCode(new URLSearchParams(window.location.search).get('codice') ?? '')
  );
  const [player, setPlayer] = useState<DuelPlayer | null>(() => {
    const saved = savedPlayer();
    return saved && (!invite || saved.code === invite) ? saved : null;
  });
  const [mode, setMode] = useState<'member' | 'live' | 'local'>(invite ? 'live' : 'member');
  const [name, setName] = useState('');
  const [code, setCode] = useState(invite);

  const back = (
    <button type="button" className="flex min-h-11 items-center gap-2 font-semibold" onClick={() => setMode('member')}>
      <ArrowLeft className="h-5 w-5" aria-hidden /> Cambia modalità
    </button>
  );
  if (mode === 'local') {
    return (
      <div className="space-y-4">
        {back}
        <LocalDuel {...props} />
      </div>
    );
  }
  if (player) {
    return (
      <OnlineDuel
        key={player.id}
        data={props.data}
        allData={props.allData ?? props.data}
        player={player}
        onLeave={() => {
          clearSavedPlayer();
          window.history.replaceState(null, '', window.location.pathname);
          setCode('');
          setPlayer(null);
        }}
      />
    );
  }

  if (mode === 'member') {
    return (
      <div className="space-y-4">
        <ChallengeMember data={props.data} />
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" className="btn btn-light" onClick={() => setMode('live')}>
            <Radio className="h-5 w-5" aria-hidden /> Dal vivo con codice
          </button>
          <button type="button" className="btn btn-light" onClick={() => setMode('local')}>
            <Smartphone className="h-5 w-5" aria-hidden /> Su un solo telefono
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {back}
      <div className="panel space-y-5">
        <h3 className="text-2xl">{invite ? 'Accetta la sfida' : 'Sfida dal vivo'}</h3>
        <label className="block">
          <span className="mb-1.5 flex items-center gap-2 text-sm font-semibold">
            <UserRound className="h-4 w-4" aria-hidden /> Il tuo nome
          </span>
          <input
            value={name}
            maxLength={16}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-line px-4 py-3"
          />
        </label>

        {!invite && (
          <button
            type="button"
            className="btn w-full"
            onClick={() => setPlayer(newPlayer('host', name.trim() || 'Giocatore 1'))}
          >
            <Plus className="h-5 w-5" aria-hidden /> Crea una sfida
          </button>
        )}

        <form
          className={invite ? '' : 'border-t border-line pt-5'}
          onSubmit={(e) => {
            e.preventDefault();
            if (isCompleteCode(code)) setPlayer(newPlayer('guest', name.trim() || 'Giocatore 2', code));
          }}
        >
          <label className="block text-sm font-semibold" htmlFor="duel-code">
            {invite ? 'Codice della sfida' : 'Hai ricevuto un codice?'}
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              id="duel-code"
              value={code}
              autoComplete="off"
              autoCapitalize="characters"
              placeholder="5 caratteri"
              onChange={(e) => setCode(normalizeCode(e.target.value))}
              className="min-w-0 flex-1 rounded-xl border border-line px-4 py-3 text-lg uppercase tracking-widest placeholder:text-base placeholder:normal-case placeholder:tracking-normal"
            />
            <button
              type="submit"
              className={`btn disabled:opacity-50 ${invite ? '' : 'btn-light'}`}
              disabled={!isCompleteCode(code)}
            >
              <DoorOpen className="h-5 w-5" aria-hidden /> Entra
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
