import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Handshake, Smartphone, Swords, Trophy, User } from 'lucide-react';
import { buildQuiz, markSeen, quizPool } from '../lib/quiz';
import { themeStyle } from '../lib/theme';
import { ChoiceGrid } from './ChoiceGrid';
import { DUEL_COLORS, DuelBadge, DuelScore } from './DuelScore';
import { GameResult } from './GameResult';
import type { GameProps } from './types';

const QUESTIONS = 7;

type Phase = 'names' | 'answer' | 'handoff' | 'reveal';

/** Entrambi rispondono in segreto alla stessa domanda, poi si scoprono le risposte. */
export function LocalDuel({ data }: GameProps) {
  const newRound = () => quizPool(data).slice(0, QUESTIONS);
  const [round, setRound] = useState(newRound);
  const [names, setNames] = useState(['', '']);
  const [phase, setPhase] = useState<Phase>('names');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [scores, setScores] = useState([0, 0]);

  const question = round[index];
  const quiz = useMemo(() => (question ? buildQuiz(question, data) : null), [question, data]);
  const players = DUEL_COLORS.map((color, i) => ({ ...color, name: names[i].trim() || `Giocatore ${i + 1}` }));
  const current = players[answers.length % 2];

  useEffect(() => {
    if (question && phase !== 'names') markSeen(question.id);
  }, [question, phase]);

  const restart = () => {
    setRound(newRound());
    setIndex(0);
    setAnswers([]);
    setScores([0, 0]);
    setPhase('names');
  };

  if (phase === 'names') {
    return (
      <form
        className="panel space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          setPhase('answer');
        }}
      >
        <h3 className="text-2xl">Chi si sfida?</h3>
        {names.map((name, i) => (
          <label key={i} className="flex items-center gap-3">
            <User className="h-7 w-7 shrink-0" style={{ color: DUEL_COLORS[i].color }} aria-hidden />
            <input
              value={name}
              maxLength={16}
              aria-label={`Nome giocatore ${i + 1}`}
              placeholder={`Giocatore ${i + 1}`}
              onChange={(e) => setNames(names.map((n, j) => (j === i ? e.target.value : n)))}
              className="w-full rounded-xl border border-line px-4 py-3"
            />
          </label>
        ))}
        <p className="text-gray-700">
          {QUESTIONS} domande uguali per entrambi. Rispondete uno alla volta, senza farvi vedere.
        </p>
        <button type="submit" className="btn w-full">
          <Swords className="h-5 w-5" aria-hidden /> Inizia il duello
        </button>
      </form>
    );
  }

  const scoreboard = <DuelScore names={players.map((p) => p.name)} scores={scores} />;

  if (!question || !quiz) {
    const draw = scores[0] === scores[1];
    const winner = players[scores[0] > scores[1] ? 0 : 1];
    return (
      <div className="space-y-4" style={draw ? undefined : themeStyle(winner)}>
        {scoreboard}
        <GameResult
          icon={draw ? Handshake : Trophy}
          title={draw ? 'Pareggio!' : `Vince ${winner.name}!`}
          celebrate={!draw}
          onRestart={restart}
        >
          {scores[0]} a {scores[1]} risposte corrette
        </GameResult>
      </div>
    );
  }

  const answer = (choice: string) => {
    const next = [...answers, choice];
    setAnswers(next);
    if (next.length === 1) {
      setPhase('handoff');
      return;
    }
    setScores(scores.map((n, i) => (next[i] === quiz.answer ? n + 1 : n)));
    setPhase('reveal');
  };
  const nextQuestion = () => {
    setAnswers([]);
    setIndex((i) => i + 1);
    setPhase('answer');
    window.scrollTo(0, 0);
  };

  return (
    <div className="space-y-4" style={phase === 'reveal' ? undefined : themeStyle(current)}>
      {scoreboard}
      <p className="text-center font-medium">
        Domanda {index + 1} di {round.length}
      </p>
      {phase === 'handoff' ? (
        <div className="panel pop space-y-4 text-center">
          <Smartphone className="mx-auto h-16 w-16" style={{ color: 'var(--c)' }} aria-hidden />
          <h3 className="text-2xl">Passa il telefono a {current.name}</h3>
          <button type="button" className="btn w-full" onClick={() => setPhase('answer')}>
            Sono {current.name} <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      ) : (
        <div className="panel space-y-5">
          <p className="flex items-center gap-2 font-semibold" style={{ color: 'var(--c)' }} aria-live="polite">
            <User className="h-5 w-5" aria-hidden />
            {phase === 'reveal' ? 'Ecco le risposte' : `Risponde ${current.name}`}
          </p>
          <h3 className="text-2xl leading-snug">{question.prompt}</h3>
          <ChoiceGrid
            quiz={quiz}
            picked={phase === 'reveal' ? answers : []}
            revealed={phase === 'reveal'}
            onPick={answer}
            badge={(choice) =>
              phase === 'reveal' && <DuelBadge names={players.map((p) => p.name)} picks={answers} choice={choice} />
            }
          />
          {phase === 'reveal' && (
            <>
              {question.explanation && <p className="text-gray-700">{question.explanation}</p>}
              <button type="button" className="btn w-full" onClick={nextQuestion}>
                Avanti <ArrowRight className="h-5 w-5" aria-hidden />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
