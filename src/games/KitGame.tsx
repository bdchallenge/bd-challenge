import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, CircleCheck, CircleX, PackageCheck, Star, X } from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { repeatXp } from '../lib/progress';
import { markSeen, newRound, readKit, shuffle } from '../lib/quiz';
import type { AppData, Question } from '../lib/types';
import { GameResult } from './GameResult';
import type { GameProps } from './types';

const ROUND_SIZE = 5;
const DEFAULT_XP = 30;
const ATTEMPTS = 2;

/** Una richiesta, sei prodotti: vanno scelti tutti e soli quelli che la soddisfano. */
export function KitGame({ game, data, progress, onAward }: GameProps) {
  const pick = () =>
    newRound(data.questions.filter((q) => q.game_id === game.id && readKit(q, data) !== null), ROUND_SIZE);
  const [round, setRound] = useState(pick);
  const [index, setIndex] = useState(0);
  const [complete, setComplete] = useState(0);
  const question = round[index];

  if (round.length === 0) return <p className="panel">Nessun kit disponibile.</p>;
  if (!question) {
    return (
      <GameResult
        icon={PackageCheck}
        title="Kit consegnati"
        celebrate={complete * 2 >= round.length}
        onRestart={() => {
          setRound(pick());
          setIndex(0);
          setComplete(0);
        }}
      >
        Kit completi: {complete} su {round.length}
      </GameResult>
    );
  }
  return (
    <div className="space-y-4">
      <p className="font-medium">
        Richiesta {index + 1} di {round.length}
      </p>
      <KitCard
        key={question.id}
        question={question}
        data={data}
        solvedBefore={question.id in progress}
        onComplete={(xp) => {
          setComplete((n) => n + 1);
          onAward(question.id, xp);
        }}
        onNext={() => setIndex((n) => n + 1)}
      />
    </div>
  );
}

interface KitCardProps {
  question: Question;
  data: AppData;
  solvedBefore: boolean;
  onComplete: (xp: number) => void;
  onNext: () => void;
}

function KitCard({ question, data, solvedBefore, onComplete, onNext }: KitCardProps) {
  const kit = useMemo(() => readKit(question, data), [question, data]);
  const [products] = useState(() => (kit ? shuffle([...kit.right, ...kit.wrong]) : []));
  // Al primo caricamento: dopo la risposta giusta la domanda risulterebbe già risolta.
  const [repeated] = useState(solvedBefore);
  const [chosen, setChosen] = useState<string[]>([]);
  const [discarded, setDiscarded] = useState<string[]>([]);
  const [attempt, setAttempt] = useState(1);
  const [outcome, setOutcome] = useState<'playing' | 'complete' | 'failed'>('playing');

  useEffect(() => {
    window.scrollTo(0, 0);
    markSeen(question.id);
  }, [question.id]);

  if (!kit) return null;
  const size = kit.right.length;
  const isRight = (id: string) => kit.right.some((p) => p.id === id);
  // Il secondo tentativo vale la metà.
  const xp = Math.round((question.xp_value ?? DEFAULT_XP) / attempt);
  const worth = repeated ? repeatXp(xp) : xp;
  const over = outcome !== 'playing';

  const toggle = (id: string) =>
    setChosen((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < size ? [...prev, id] : prev
    );
  const confirm = () => {
    const wrong = chosen.filter((id) => !isRight(id));
    if (wrong.length === 0) {
      setOutcome('complete');
      onComplete(xp);
      return;
    }
    setDiscarded([...discarded, ...wrong]);
    setChosen(chosen.filter(isRight));
    if (attempt === ATTEMPTS) setOutcome('failed');
    else setAttempt(attempt + 1);
  };

  return (
    <div className="panel space-y-5">
      <p className="flex items-center gap-1.5 font-semibold" style={{ color: 'var(--c)' }}>
        <Star className="h-5 w-5 fill-gold text-gold" aria-hidden />
        {repeated ? `Già risolta: vale ancora ${worth} punti` : `Vale ${worth} punti`}
      </p>
      <h3 className="text-2xl leading-snug">{question.prompt}</h3>
      <p className="font-medium">{over ? 'Ecco il kit giusto:' : `Scegli ${size} prodotti che stanno bene insieme.`}</p>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {products.map((product) => {
          const picked = chosen.includes(product.id);
          const wrong = discarded.includes(product.id);
          const right = over && isRight(product.id);
          const style = right
            ? 'border-brand bg-brand-light'
            : wrong
              ? 'shake border-wrong opacity-60'
              : picked
                ? 'border-[color:var(--c)] ring-1 ring-[color:var(--c)]'
                : over
                  ? 'border-line opacity-60'
                  : 'border-line hover:border-[color:var(--c)]';
          return (
            <li key={product.id}>
              <button
                type="button"
                aria-pressed={picked}
                disabled={over || wrong}
                onClick={() => toggle(product.id)}
                className={`relative flex h-full w-full flex-col items-center gap-2 rounded-xl border-2 bg-white p-3 text-center ${style}`}
              >
                <span className="h-24 w-full">
                  <ProductImage product={product} alt="" />
                </span>
                <span className="text-sm font-medium leading-snug">{product.name}</span>
                {(picked || right || wrong) && (
                  <span
                    className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-white"
                    style={{ background: wrong ? '#9f3a38' : right ? '#2f5d50' : 'var(--c)' }}
                  >
                    {wrong ? <X className="h-4 w-4" aria-label="Scartato" /> : <Check className="h-4 w-4" aria-hidden />}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {over ? (
        <div className="space-y-4" aria-live="polite">
          <p
            className={`flex items-center gap-2 text-xl font-semibold ${outcome === 'complete' ? 'text-brand' : 'text-wrong'}`}
          >
            {outcome === 'complete' ? (
              <CircleCheck className="h-7 w-7 shrink-0" aria-hidden />
            ) : (
              <CircleX className="h-7 w-7 shrink-0" aria-hidden />
            )}
            {outcome === 'complete' ? `Kit completo: +${worth} punti` : 'Kit non riuscito'}
          </p>
          {question.explanation && <p className="text-gray-700">{question.explanation}</p>}
          <button type="button" className="btn w-full" onClick={onNext}>
            Avanti <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <p aria-live="polite" className={`text-center font-medium ${attempt > 1 ? 'text-wrong' : ''}`}>
            {attempt > 1 && 'Non tutti vanno bene: cambia quelli scartati, ultimo tentativo. '}
            {chosen.length} su {size} scelti
          </p>
          <button
            type="button"
            className="btn w-full disabled:opacity-50"
            disabled={chosen.length < size}
            onClick={confirm}
          >
            <PackageCheck className="h-5 w-5" aria-hidden /> Conferma il kit
          </button>
        </div>
      )}
    </div>
  );
}
