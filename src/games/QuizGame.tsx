import { useEffect, useState } from 'react';
import { Hourglass, Timer, Trophy } from 'lucide-react';
import { newRound, quizPool } from '../lib/quiz';
import { GameResult } from './GameResult';
import { QuestionCard, type CardMode } from './QuestionCard';
import type { GameProps } from './types';

const ROUND_SIZE = 10;
const TIME_LIMIT = 60;

/** Quiz a domande singole. In Time Attack si pesca da tutti i giochi contro il tempo. */
export function QuizGame({ game, data, progress, onAward }: GameProps) {
  const timed = game.slug === 'time-attack';
  const mode: CardMode = timed ? 'fast' : game.slug === 'product-detective' ? 'detective' : 'normal';
  const nextRound = () =>
    timed ? quizPool(data) : newRound(data.questions.filter((q) => q.game_id === game.id), ROUND_SIZE);

  const [round, setRound] = useState(nextRound);
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(TIME_LIMIT);
  const timeUp = timed && secondsLeft === 0;
  const question = timeUp ? undefined : round[index];
  const running = timed && question !== undefined;

  useEffect(() => {
    if (!running) return;
    const deadline = Date.now() + TIME_LIMIT * 1000;
    const timer = setInterval(
      () => setSecondsLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))),
      250
    );
    return () => clearInterval(timer);
  }, [running]);

  const restart = () => {
    setRound(nextRound());
    setIndex(0);
    setCorrect(0);
    setSecondsLeft(TIME_LIMIT);
  };

  if (!question) {
    return (
      <GameResult
        icon={timeUp ? Hourglass : Trophy}
        title={timeUp ? 'Tempo scaduto' : 'Partita conclusa'}
        celebrate={correct > 0 && correct * 2 >= index}
        onRestart={restart}
      >
        Risposte corrette: {correct} su {index}
      </GameResult>
    );
  }

  return (
    <div className="space-y-4">
      {timed ? (
        <div
          role="timer"
          className={`panel flex items-center justify-between !py-3 text-2xl font-bold ${secondsLeft <= 10 ? 'text-red-700' : ''}`}
        >
          <span className="flex items-center gap-2">
            <Timer className="h-7 w-7" aria-hidden /> {secondsLeft} secondi
          </span>
          <span>{correct} giuste</span>
        </div>
      ) : (
        <div>
          <p className="mb-2 font-medium">
            Domanda {index + 1} di {round.length}
          </p>
          <div className="h-3 overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full transition-all"
              style={{ background: 'var(--c)', width: `${((index + 1) / round.length) * 100}%` }}
            />
          </div>
        </div>
      )}
      <QuestionCard
        key={question.id}
        question={question}
        data={data}
        mode={mode}
        alreadySolved={question.id in progress}
        onResult={(ok, xp) => {
          if (!ok) return;
          setCorrect((n) => n + 1);
          // A tempo le ripetizioni valgono 1 punto: altrimenti basterebbe rigiocare questo per salire.
          onAward(question.id, timed && question.id in progress ? 1 : xp);
        }}
        onNext={() => setIndex((i) => i + 1)}
      />
    </div>
  );
}
