import type { ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import type { Quiz } from '../lib/quiz';

interface ChoiceGridProps {
  quiz: Quiz;
  /** Risposte già date: quelle sbagliate diventano rosse e non si possono ripetere. */
  picked: string[];
  revealed: boolean;
  onPick: (choice: string) => void;
  badge?: (choice: string) => ReactNode;
}

export function ChoiceGrid({ quiz, picked, revealed, onPick, badge }: ChoiceGridProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {quiz.choices.map((choice) => {
        const right = revealed && choice === quiz.answer;
        const wrong = picked.includes(choice) && choice !== quiz.answer;
        const style = right
          ? 'pop border-brand bg-brand text-white'
          : wrong
            ? 'shake border-wrong bg-wrong text-white'
            : revealed
              ? 'border-line bg-white text-gray-500'
              : 'border-line bg-white hover:border-[color:var(--c)]';
        return (
          <button
            key={choice}
            type="button"
            disabled={revealed || wrong}
            onClick={() => onPick(choice)}
            className={`flex min-h-14 items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left font-medium ${style}`}
          >
            {choice}
            <span className="flex shrink-0 items-center gap-1">
              {badge?.(choice)}
              {right && <Check className="h-6 w-6" aria-hidden />}
              {wrong && <X className="h-6 w-6" aria-hidden />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
