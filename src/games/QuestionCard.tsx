import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, CircleCheck, CircleX, Eye, Lightbulb, Star, X } from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { buildQuiz, markSeen, normalizeHints } from '../lib/quiz';
import { repeatXp } from '../lib/progress';
import type { AppData, Question } from '../lib/types';
import { ChoiceGrid } from './ChoiceGrid';

const DEFAULT_XP = 10;
const FAST_DELAY_MS = 900;
const BLUR = ['blur-xl', 'blur-lg', 'blur-md', 'blur-sm'];

export type CardMode = 'normal' | 'detective' | 'fast' | 'battle';

interface QuestionCardProps {
  question: Question;
  data: AppData;
  mode: CardMode;
  alreadySolved: boolean;
  onResult: (correct: boolean, xp: number) => void;
  onNext: () => void;
}

export function QuestionCard({ question, data, mode, alreadySolved, onResult, onNext }: QuestionCardProps) {
  const quiz = useMemo(() => buildQuiz(question, data), [question, data]);
  const hints = useMemo(() => normalizeHints(question.hints), [question]);
  const [solvedBefore] = useState(alreadySolved);
  const [shownHints, setShownHints] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  const detective = mode === 'detective';
  const product = data.products.find((p) => p.id === question.product_id);
  const categoryName = data.categories.find((c) => c.id === product?.category_id)?.name;
  const isCorrect = quiz !== null && picked === quiz.answer;
  const baseXp = question.xp_value ?? DEFAULT_XP;
  // Detective: ogni indizio scoperto toglie un quarto del valore.
  const xp = detective ? Math.round(baseXp * Math.max(0.25, 1 - shownHints * 0.25)) : baseXp;
  const worth = solvedBefore ? repeatXp(xp) : xp;

  useEffect(() => {
    if (!revealed || mode !== 'fast') return;
    const timer = setTimeout(onNext, FAST_DELAY_MS);
    return () => clearTimeout(timer);
    // onNext cambia a ogni tick del timer di gioco: non deve far ripartire l'attesa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealed, mode]);

  useEffect(() => {
    window.scrollTo(0, 0);
    markSeen(question.id);
  }, [question.id]);

  const pick = (choice: string) => {
    setPicked(choice);
    setRevealed(true);
    onResult(choice === quiz?.answer, xp);
  };
  const selfAssess = (ok: boolean) => {
    onResult(ok, xp);
    onNext();
  };

  return (
    <div className="panel space-y-5">
      {mode !== 'battle' && (
        <p className="flex items-center gap-1.5 font-semibold" style={{ color: 'var(--c)' }}>
          {solvedBefore ? (
            <>
              <CircleCheck className="h-5 w-5" aria-hidden /> Già risolta: vale ancora {worth} punti
            </>
          ) : (
            <>
              <Star className="h-5 w-5 fill-gold text-gold" aria-hidden /> Vale {worth} punti
            </>
          )}
        </p>
      )}

      {detective && product && (
        <div className="mx-auto h-44 w-44 overflow-hidden rounded-3xl bg-white">
          <div className={`h-full w-full transition ${revealed ? '' : BLUR[Math.min(shownHints, 3)]}`}>
            <ProductImage
              product={product}
              categoryName={categoryName}
              alt={revealed ? product.name : 'Prodotto misterioso sfocato'}
            />
          </div>
        </div>
      )}

      <h3 className="text-2xl leading-snug">{question.prompt}</h3>

      {shownHints > 0 && (
        <ul className="space-y-2">
          {hints.slice(0, shownHints).map((hint, i) => (
            <li key={i} className="pop flex items-center gap-2 rounded-2xl bg-amber-100 px-4 py-2 text-amber-950">
              <Lightbulb className="h-5 w-5 shrink-0" aria-hidden />
              {hint}
            </li>
          ))}
        </ul>
      )}
      {!revealed && mode !== 'fast' && shownHints < hints.length && (
        <button type="button" className="btn btn-light border border-gray-200" onClick={() => setShownHints((n) => n + 1)}>
          <Lightbulb className="h-5 w-5 text-amber-600" aria-hidden />
          Indizio {shownHints + 1} di {hints.length}
        </button>
      )}

      {quiz ? (
        <ChoiceGrid quiz={quiz} picked={picked === null ? [] : [picked]} revealed={revealed} onPick={pick} />
      ) : (
        !revealed && (
          <button type="button" className="btn" onClick={() => setRevealed(true)}>
            <Eye className="h-5 w-5" aria-hidden /> Mostra soluzione
          </button>
        )
      )}

      {revealed && mode !== 'fast' && (
        <div className="space-y-4" aria-live="polite">
          {quiz && (
            <p className={`flex items-center gap-2 text-xl font-semibold ${isCorrect ? 'text-brand' : 'text-wrong'}`}>
              {isCorrect ? <CircleCheck className="h-7 w-7" aria-hidden /> : <CircleX className="h-7 w-7" aria-hidden />}
              {!isCorrect
                ? 'Risposta sbagliata'
                : mode === 'battle'
                  ? 'Risposta corretta'
                  : `Risposta corretta: +${worth} punti`}
            </p>
          )}
          <div className="flex items-center gap-4">
            {product && !detective && (
              <div className="h-24 w-24 shrink-0">
                <ProductImage product={product} categoryName={categoryName} />
              </div>
            )}
            {question.explanation && <p className="text-gray-700">{question.explanation}</p>}
          </div>
          {quiz ? (
            <button type="button" className="btn w-full" onClick={onNext}>
              Avanti <ArrowRight className="h-5 w-5" aria-hidden />
            </button>
          ) : (
            <div className="flex flex-wrap gap-3">
              <button type="button" className="btn" onClick={() => selfAssess(true)}>
                <Check className="h-5 w-5" aria-hidden /> La sapevo
              </button>
              <button type="button" className="btn btn-light border border-gray-200" onClick={() => selfAssess(false)}>
                <X className="h-5 w-5" aria-hidden /> Non la sapevo
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
