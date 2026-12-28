import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Hourglass, Send, X, Zap } from 'lucide-react';
import { rpc, type Member } from '../lib/access';
import { countCorrect, isFinished, isMyTurn, type Duel } from '../lib/duels';
import type { Inbox } from '../lib/inbox';
import { buildQuiz, markSeen } from '../lib/quiz';
import { navigate } from '../lib/router';
import { gameTheme, themeStyle } from '../lib/theme';
import type { AppData } from '../lib/types';
import { ChoiceGrid } from './ChoiceGrid';
import { DuelOutcome } from './DuelOutcome';
import { DuelBadge, DuelScore } from './DuelScore';

interface MemberDuelProps {
  id: string;
  me: Member;
  data: AppData;
  inbox: Inbox;
  onReward: () => Promise<void>;
}

/** Sfida tra iscritti: ognuno risponde quando vuole, il risultato arriva quando hanno giocato entrambi. */
export function MemberDuel({ id, me, data, inbox, onReward }: MemberDuelProps) {
  const { reload } = inbox;
  const duel = inbox.duels.find((d) => d.id === id);
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    // La sfida appena creata non è ancora nell'elenco.
    void reload().then(() => setChecked(true));
  }, [reload]);

  const finished = duel !== undefined && isFinished(duel);
  const unseen = finished && !duel.seen;
  useEffect(() => {
    if (unseen) void rpc('mark_duel_seen', { p_duel: id }).then(reload, () => {});
  }, [unseen, id, reload]);

  return (
    <section className="mx-auto max-w-2xl space-y-5" style={themeStyle(gameTheme('duello-1-vs-1'))}>
      <div className="tile flex items-center gap-3 p-4">
        <Zap className="h-8 w-8 shrink-0" strokeWidth={1.5} aria-hidden />
        <h2 className="min-w-0 flex-1 break-words text-2xl">
          {duel ? `Sfida con ${duel.opponent_name}` : 'Sfida'}
        </h2>
        <button
          type="button"
          aria-label="Esci dalla sfida"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/40 hover:bg-white/10"
          onClick={() => navigate('/notifiche')}
        >
          <X className="h-6 w-6" aria-hidden />
        </button>
      </div>
      {!duel ? (
        <p className="panel" role="status">
          {checked ? (inbox.error ?? 'Questa sfida non è più disponibile.') : 'Caricamento...'}
        </p>
      ) : duel.declined ? (
        <p className="panel">La sfida è stata rifiutata.</p>
      ) : isMyTurn(duel) ? (
        <Play duel={duel} data={data} onDone={reload} />
      ) : finished ? (
        <Outcome duel={duel} me={me} data={data} onReward={onReward} />
      ) : (
        <div className="panel text-center" role="status">
          <Hourglass className="mx-auto h-12 w-12 text-brand" strokeWidth={1.25} aria-hidden />
          <h3 className="mt-2 text-2xl">Risposte inviate</h3>
          <p className="mt-2 text-gray-700">
            Quando {duel.opponent_name} avrà giocato, troverai il risultato nelle notifiche.
          </p>
          <button type="button" className="btn mt-5" onClick={() => navigate('/')}>
            Torna ai giochi
          </button>
        </div>
      )}
    </section>
  );
}

function readAnswers(key: string): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(value) ? value.map(String) : [];
  } catch {
    return [];
  }
}

function Play({ duel, data, onDone }: { duel: Duel; data: AppData; onDone: () => Promise<void> }) {
  // Le risposte già date restano: uscire e rientrare non fa ricominciare.
  const key = `bd-challenge:sfida:${duel.id}`;
  const [answers, setAnswers] = useState(() => readAnswers(key));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = duel.questions.length;
  const item = duel.questions[answers.length];
  const question = item && data.questions.find((q) => q.id === item.id);
  const itemId = item?.id;
  useEffect(() => {
    if (itemId) markSeen(itemId);
  }, [itemId]);

  const save = (next: string[]) => {
    setAnswers(next);
    window.scrollTo(0, 0);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Senza archiviazione bisogna finire la sfida senza uscire.
    }
  };
  const send = async () => {
    setBusy(true);
    setError(null);
    try {
      await rpc('submit_duel', { p_duel: duel.id, p_answers: answers.slice(0, total) });
      try {
        localStorage.removeItem(key);
      } catch {
        // Nulla da cancellare.
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
    await onDone();
    setBusy(false);
  };

  if (!item) {
    return (
      <div className="panel space-y-4 text-center">
        <h3 className="text-2xl">Hai risposto a tutto</h3>
        {error && (
          <p role="alert" className="text-wrong">
            {error}
          </p>
        )}
        <button type="button" className="btn w-full disabled:opacity-60" disabled={busy} onClick={() => void send()}>
          <Send className="h-5 w-5" aria-hidden /> Invia le risposte
        </button>
      </div>
    );
  }
  return (
    <div key={item.id} className="panel space-y-5">
      <p className="text-sm font-semibold" style={{ color: 'var(--c)' }}>
        Domanda {answers.length + 1} di {total}
      </p>
      {question ? (
        <>
          <h3 className="text-2xl leading-snug">{question.prompt}</h3>
          <ChoiceGrid
            quiz={{ choices: item.choices, answer: '' }}
            picked={[]}
            revealed={false}
            onPick={(choice) => save([...answers, choice])}
          />
        </>
      ) : (
        <>
          <p>Questa domanda non è più disponibile.</p>
          <button type="button" className="btn" onClick={() => save([...answers, ''])}>
            Avanti <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
        </>
      )}
    </div>
  );
}

interface OutcomeProps {
  duel: Duel;
  me: Member;
  data: AppData;
  onReward: () => Promise<void>;
}

function Outcome({ duel, me, data, onReward }: OutcomeProps) {
  const names = [me.full_name, duel.opponent_name];
  const picks = [duel.my_answers ?? [], duel.opponent_answers ?? []];
  const scores = picks.map((list) => countCorrect(duel, list, data));
  const won = scores[0] > scores[1];
  const [reward, setReward] = useState<number | null>(null);
  useEffect(() => {
    if (!won) return;
    // Il server paga ogni sfida una volta sola: riaprendola si rivedono gli stessi punti.
    rpc<number | null>('claim_duel_win', { p_duel: duel.id }).then(
      (points) => {
        setReward(points);
        void onReward();
      },
      () => {}
    );
  }, [won, duel.id, onReward]);
  const review = useMemo(
    () =>
      duel.questions.flatMap(({ id, choices }, i) => {
        const question = data.questions.find((q) => q.id === id);
        const answer = question && buildQuiz(question, data)?.answer;
        return question && answer ? [{ question, quiz: { choices, answer }, i }] : [];
      }),
    [duel, data]
  );
  return (
    <div className="space-y-4">
      <DuelScore names={names} scores={scores} />
      <DuelOutcome names={names} scores={scores} me={0}>
        <button type="button" className="btn" onClick={() => navigate('/giochi/duello-1-vs-1')}>
          <Zap className="h-5 w-5" aria-hidden /> Nuova sfida
        </button>
      </DuelOutcome>
      {reward !== null && (
        <p className="panel pop !py-3 text-center font-semibold" role="status">
          {reward > 0 ? `Vittoria: +${reward} punti` : 'Vittoria registrata. Oggi hai già preso i punti di 3 sfide vinte.'}
        </p>
      )}
      <h3 className="pt-2 text-2xl">Le risposte</h3>
      {review.map(({ question, quiz, i }) => (
        <div key={question.id} className="panel space-y-4">
          <h4 className="text-lg font-semibold">{question.prompt}</h4>
          <ChoiceGrid
            quiz={quiz}
            picked={picks.map((list) => list[i])}
            revealed
            onPick={() => {}}
            badge={(choice) => <DuelBadge names={names} picks={picks.map((list) => list[i])} choice={choice} />}
          />
          {question.explanation && <p className="text-gray-700">{question.explanation}</p>}
        </div>
      ))}
    </div>
  );
}
