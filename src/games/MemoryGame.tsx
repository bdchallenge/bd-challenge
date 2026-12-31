import { useEffect, useState } from 'react';
import { Leaf, MousePointerClick, PartyPopper, Sparkles } from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { freshFirst, markSeen, shuffle } from '../lib/quiz';
import type { Product, Question } from '../lib/types';
import { GameResult } from './GameResult';
import type { GameProps } from './types';

const PAIRS = 6;
const HIDE_DELAY_MS = 1000;
const DEFAULT_XP = 10;

interface Card {
  key: string;
  question: Question;
  product: Product;
}

/** Trova le coppie di foto: ogni coppia svela la curiosità della domanda collegata. */
export function MemoryGame({ game, data, onAward }: GameProps) {
  const newDeck = (): Card[] => {
    const pairs = freshFirst(data.questions.filter((q) => q.game_id === game.id)).flatMap((question) => {
      const product = data.products.find((p) => p.id === question.product_id);
      return product && product.image_url && !product.image_fallback ? [{ question, product }] : [];
    });
    // Un prodotto una volta sola: due coppie con la stessa foto sarebbero indistinguibili.
    const unique = pairs.filter((p, i) => pairs.findIndex((other) => other.product.id === p.product.id) === i);
    const chosen = unique.slice(0, PAIRS);
    return shuffle(chosen.flatMap((p) => ['a', 'b'].map((side) => ({ ...p, key: p.question.id + side }))));
  };

  const [deck, setDeck] = useState(newDeck);
  const [open, setOpen] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const last = deck.find((c) => c.question.id === matched[matched.length - 1]);
  const finished = matched.length * 2 === deck.length;

  useEffect(() => {
    for (const card of deck) markSeen(card.question.id);
  }, [deck]);

  useEffect(() => {
    if (open.length < 2) return;
    const timer = setTimeout(() => setOpen([]), HIDE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [open]);

  const flip = (card: Card) => {
    if (open.length === 2 || open.includes(card.key) || matched.includes(card.question.id)) return;
    if (open.length === 0) {
      setOpen([card.key]);
      return;
    }
    setMoves((n) => n + 1);
    const first = deck.find((c) => c.key === open[0]);
    if (first?.question.id === card.question.id) {
      setMatched((prev) => [...prev, card.question.id]);
      setOpen([]);
      onAward(card.question.id, card.question.xp_value ?? DEFAULT_XP);
    } else {
      setOpen([open[0], card.key]);
    }
  };

  const restart = () => {
    setDeck(newDeck());
    setOpen([]);
    setMatched([]);
    setMoves(0);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between text-lg font-semibold">
        <span className="flex items-center gap-2">
          <Sparkles className="h-6 w-6" aria-hidden /> Coppie {matched.length}/{deck.length / 2}
        </span>
        <span className="flex items-center gap-2">
          <MousePointerClick className="h-6 w-6" aria-hidden /> Mosse {moves}
        </span>
      </div>

      {last && (
        <p key={last.key} className="panel pop !py-3" aria-live="polite">
          <strong>{last.product.name}</strong>
          <br />
          Parola chiave: {last.question.prompt}
        </p>
      )}

      {finished ? (
        <GameResult icon={PartyPopper} title="Tutte le coppie trovate!" celebrate onRestart={restart}>
          Ci sono volute {moves} mosse
        </GameResult>
      ) : (
        <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
          {deck.map((card, i) => {
            const isMatched = matched.includes(card.question.id);
            const up = isMatched || open.includes(card.key);
            return (
              <button
                key={card.key}
                type="button"
                onClick={() => flip(card)}
                aria-label={up ? card.product.name : `Carta ${i + 1} coperta`}
                className="aspect-[4/5] [perspective:700px]"
              >
                <span className={`flip relative block h-full w-full ${up ? 'is-up' : ''}`}>
                  <span className="tile flex items-center justify-center">
                    <Leaf className="h-8 w-8 text-gold sm:h-12 sm:w-12" strokeWidth={1.25} aria-hidden />
                  </span>
                  <span
                    className={`face rounded-2xl border-2 bg-white p-1.5 ${isMatched ? 'border-gold' : 'border-[color:var(--c)]'}`}
                  >
                    <ProductImage product={card.product} alt="" />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
