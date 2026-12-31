import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, LoaderCircle, LogOut, RotateCcw, Share2, WifiOff } from 'lucide-react';
import { useDuelRoom, type DuelPlayer } from '../lib/duelRoom';
import { buildQuiz, markSeen, type Quiz } from '../lib/quiz';
import type { AppData } from '../lib/types';
import { ChoiceGrid } from './ChoiceGrid';
import { DuelOutcome } from './DuelOutcome';
import { DuelBadge, DuelScore } from './DuelScore';
import { pickDuelQuestions } from '../lib/duels';

interface OnlineDuelProps {
  /** Domande da cui pesca chi crea la sfida. */
  data: AppData;
  /** Chi entra con un codice può trovarsi in un'altra categoria. */
  allData: AppData;
  player: DuelPlayer;
  onLeave: () => void;
}

export function OnlineDuel({ data, allData, player, onLeave }: OnlineDuelProps) {
  const pickQuestions = () => pickDuelQuestions(data);
  const [initial] = useState(() =>
    player.role === 'host' && player.questions.length === 0 ? { ...player, questions: pickQuestions() } : player
  );
  const { me, peer, connected, full, peerOnline, waitedLong, update } = useDuelRoom(initial);
  // Dopo un ricaricamento si riparte dall'ultima domanda a cui si è risposto.
  const [index, setIndex] = useState(Math.max(0, initial.answers.length - 1));

  useEffect(() => {
    if (me.answers.length === 0) setIndex(0);
  }, [me.round, me.answers.length]);

  const isHost = me.role === 'host';
  const questions = (isHost ? me.questions : peer?.questions) ?? [];
  const peerAnswers = peer && peer.round === me.round ? peer.answers : [];
  // Stesso ordine su entrambi gli schermi: prima chi ha creato la sfida.
  const names = isHost ? [me.name, peer?.name ?? ''] : [peer?.name ?? '', me.name];
  const answers = isHost ? [me.answers, peerAnswers] : [peerAnswers, me.answers];

  const answerKey = useMemo(
    () =>
      questions.map(({ id }) => {
        const question = allData.questions.find((q) => q.id === id);
        return question ? { question, answer: buildQuiz(question, allData)?.answer ?? '' } : null;
      }),
    [questions, allData]
  );
  const current = answerKey[index];
  const currentId = current?.question.id;
  useEffect(() => {
    if (peer && currentId) markSeen(currentId);
  }, [peer, currentId]);

  const answered = me.answers.length > index;
  const revealed = answered && peerAnswers.length > index;
  // Si contano solo le domande già scoperte, per non anticipare le risposte dell'avversario.
  const shown = revealed ? index + 1 : index;
  const scores = answers.map((list) => list.slice(0, shown).filter((a, i) => a === answerKey[i]?.answer).length);

  const leave = (
    <button type="button" className="mx-auto flex min-h-11 items-center gap-2 text-sm font-semibold text-gray-600" onClick={onLeave}>
      <LogOut className="h-4 w-4" aria-hidden /> Lascia la sfida
    </button>
  );

  if (full) {
    return (
      <div className="panel text-center">
        <h3 className="text-2xl">Questa sfida è già al completo</h3>
        <p className="mt-2 text-gray-700">Chiedi un nuovo codice oppure crea tu una sfida.</p>
        <button type="button" className="btn mt-5" onClick={onLeave}>
          Torna alla scelta
        </button>
      </div>
    );
  }
  if (!peer) {
    return (
      <div className="space-y-4">
        {isHost ? (
          <Invite code={me.code} connected={connected} />
        ) : (
          <div className="panel space-y-3 text-center" role="status">
            <LoaderCircle className="mx-auto h-10 w-10 animate-spin" style={{ color: 'var(--c)' }} aria-hidden />
            <h3 className="text-2xl">Cerco la sfida {me.code}</h3>
            {waitedLong && (
              <p className="text-gray-700">
                Nessuna risposta. Controlla il codice e chiedi all'altra persona di tenere aperta la schermata della sfida.
              </p>
            )}
          </div>
        )}
        {leave}
      </div>
    );
  }

  const finished = index >= questions.length;
  const next = () => {
    setIndex((i) => i + 1);
    window.scrollTo(0, 0);
  };

  return (
    <div className="space-y-4">
      <DuelScore names={names} scores={scores} />
      {(!peerOnline || !connected) && (
        <p className="panel flex items-center gap-3 !py-3" role="status">
          <WifiOff className="h-5 w-5 shrink-0 text-wrong" aria-hidden />
          {connected ? `${peer.name} non è in linea. Il duello riprende appena torna.` : 'Connessione persa, mi ricollego...'}
        </p>
      )}

      {finished ? (
        <DuelOutcome names={names} scores={scores} me={isHost ? 0 : 1}>
          {isHost ? (
            <button
              type="button"
              className="btn"
              onClick={() => update({ round: me.round + 1, answers: [], questions: pickQuestions() })}
            >
              <RotateCcw className="h-5 w-5" aria-hidden /> Rivincita
            </button>
          ) : (
            <p className="text-gray-700">{peer.name} può far partire la rivincita.</p>
          )}
        </DuelOutcome>
      ) : !current ? (
        <p className="panel">Le domande non coincidono: chiudete e riaprite l'app su entrambi i dispositivi.</p>
      ) : (
        <div key={currentId} className="panel space-y-5">
          <p className="text-sm font-semibold" style={{ color: 'var(--c)' }}>
            Domanda {index + 1} di {questions.length}
          </p>
          <h3 className="text-2xl leading-snug">{current.question.prompt}</h3>
          {answered && !revealed ? (
            <div className="space-y-2 rounded-xl bg-mint p-4" role="status">
              <p>
                Hai risposto: <strong>{me.answers[index]}</strong>
              </p>
              <p className="flex items-center gap-2 text-gray-700">
                <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden /> {peer.name} sta ancora pensando
              </p>
            </div>
          ) : (
            <ChoiceGrid
              quiz={{ choices: questions[index].choices, answer: current.answer } satisfies Quiz}
              picked={revealed ? answers.map((list) => list[index]) : []}
              revealed={revealed}
              onPick={(choice) => update({ answers: [...me.answers, choice] })}
              badge={(choice) => revealed && <DuelBadge names={names} picks={answers.map((list) => list[index])} choice={choice} />}
            />
          )}
          {revealed && (
            <>
              {current.question.explanation && <p className="text-gray-700">{current.question.explanation}</p>}
              <button type="button" className="btn w-full" onClick={next}>
                Avanti <ArrowRight className="h-5 w-5" aria-hidden />
              </button>
            </>
          )}
        </div>
      )}
      {leave}
    </div>
  );
}

function Invite({ code, connected }: { code: string; connected: boolean }) {
  const [copied, setCopied] = useState(false);
  const link = `${window.location.origin}${window.location.pathname}?codice=${code}`;
  const canShare = typeof navigator.share === 'function';

  const share = async () => {
    try {
      if (canShare) {
        await navigator.share({ title: 'BD CHALLENGE', text: `Ti sfido a duello! Codice: ${code}`, url: link });
      } else {
        await navigator.clipboard.writeText(link);
        setCopied(true);
      }
    } catch {
      // Condivisione annullata: il codice resta visibile sullo schermo.
    }
  };

  return (
    <div className="panel space-y-5 text-center">
      <h3 className="text-2xl">Invita l'avversario</h3>
      <p className="rounded-xl bg-mint py-5 font-display text-5xl tracking-[0.2em]" aria-label={`Codice ${code.split('').join(' ')}`}>
        {code}
      </p>
      <button type="button" className="btn w-full" onClick={() => void share()}>
        {copied ? (
          <Check className="h-5 w-5" aria-hidden />
        ) : canShare ? (
          <Share2 className="h-5 w-5" aria-hidden />
        ) : (
          <Copy className="h-5 w-5" aria-hidden />
        )}
        {copied ? 'Link copiato' : canShare ? 'Condividi il link' : 'Copia il link'}
      </button>
      <p className="flex items-center justify-center gap-2 text-gray-700" role="status">
        <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden />
        {connected ? 'In attesa. Il duello parte da solo quando entra.' : 'Collegamento in corso...'}
      </p>
    </div>
  );
}
