import { useEffect, useMemo, useState } from 'react';
import { Gem, Lightbulb, Lock, LockOpen, MapPin, Star } from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { buildQuiz, markSeen, newRound, normalizeHints } from '../lib/quiz';
import { ChoiceGrid } from './ChoiceGrid';
import { GameResult } from './GameResult';
import type { GameProps } from './types';

const STAGES = 6;
const DEFAULT_XP = 10;

/** Percorso a tappe: si avanza solo con la risposta giusta, ogni errore regala un indizio. */
export function TreasureGame({ game, data, onAward }: GameProps) {
  const newPath = () =>
    newRound(data.questions.filter((q) => q.game_id === game.id && buildQuiz(q, data) !== null), STAGES);
  const [path, setPath] = useState(newPath);
  const [stage, setStage] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [treasure, setTreasure] = useState(0);

  const question = path[stage];
  const quiz = useMemo(() => (question ? buildQuiz(question, data) : null), [question, data]);

  useEffect(() => {
    if (question) markSeen(question.id);
  }, [question]);

  if (!question || !quiz) {
    return (
      <GameResult
        icon={Gem}
        title="Tesoro trovato!"
        celebrate
        onRestart={() => {
          setPath(newPath());
          setStage(0);
          setPicked([]);
          setTreasure(0);
        }}
      >
        {path.length} tappe superate, {treasure} gemme raccolte
      </GameResult>
    );
  }

  const solved = picked.includes(quiz.answer);
  const errors = picked.length - (solved ? 1 : 0);
  const hints = normalizeHints(question.hints).slice(0, errors);
  const value = Math.round((question.xp_value ?? DEFAULT_XP) * Math.max(0.25, 1 - errors * 0.25));
  const product = data.products.find((p) => p.id === question.product_id);
  const categoryName = data.categories.find((c) => c.id === product?.category_id)?.name;

  const pick = (choice: string) => {
    setPicked([...picked, choice]);
    if (choice !== quiz.answer) return;
    setTreasure((n) => n + value);
    onAward(question.id, value);
  };

  return (
    <div className="space-y-4">
      <ol className="flex items-center" aria-label={`Tappa ${stage + 1} di ${path.length}`}>
        {path.map((q, i) => {
          const done = i < stage || (i === stage && solved);
          const Icon = done ? LockOpen : i === stage ? MapPin : i === path.length - 1 ? Gem : Lock;
          return (
            <li key={q.id} className={`flex items-center ${i > 0 ? 'flex-1' : ''}`}>
              {i > 0 && (
                <span className={`h-0.5 flex-1 ${i <= stage ? 'bg-[color:var(--c)]' : 'bg-line'}`} />
              )}
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-full ${
                  done || i === stage ? 'bg-[color:var(--c)] text-white' : 'bg-white text-gray-500'
                } ${i === stage ? 'pop ring-2 ring-gold ring-offset-2' : ''}`}
              >
                <Icon className="h-6 w-6" aria-hidden />
              </span>
            </li>
          );
        })}
      </ol>

      <div key={question.id} className="panel space-y-5">
        <p className="flex items-center justify-between font-semibold" style={{ color: 'var(--c)' }}>
          <span>
            Tappa {stage + 1} di {path.length}
          </span>
          <span className="flex items-center gap-1.5">
            <Star className="h-5 w-5 fill-gold text-gold" aria-hidden /> {value} gemme
          </span>
        </p>
        <h3 className="text-2xl leading-snug">{question.prompt}</h3>
        {hints.length > 0 && (
          <ul className="space-y-2" aria-live="polite">
            {hints.map((hint) => (
              <li key={hint} className="pop flex items-center gap-2 rounded-2xl bg-amber-100 px-4 py-2 text-amber-950">
                <Lightbulb className="h-5 w-5 shrink-0" aria-hidden /> {hint}
              </li>
            ))}
          </ul>
        )}
        <ChoiceGrid quiz={quiz} picked={picked} revealed={solved} onPick={pick} />
        {solved && (
          <div className="space-y-4" aria-live="polite">
            <div className="flex items-center gap-4">
              {product && (
                <div className="h-24 w-24 shrink-0">
                  <ProductImage product={product} categoryName={categoryName} />
                </div>
              )}
              <p className="text-gray-700">{question.explanation}</p>
            </div>
            <button
              type="button"
              className="btn w-full"
              onClick={() => {
                setPicked([]);
                setStage((n) => n + 1);
                window.scrollTo(0, 0);
              }}
            >
              <LockOpen className="h-5 w-5" aria-hidden />
              {stage + 1 < path.length ? 'Apri la prossima tappa' : 'Apri il tesoro'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
