import { rpc } from './access';
import { isDuelQuestions, type DuelQuestion } from './duelRoom';
import { buildQuiz, quizPool } from './quiz';
import type { AppData } from './types';

const QUESTIONS = 7;

/** Una sfida tra iscritti, vista da chi usa il telefono. */
export interface Duel {
  id: string;
  /** true se la sfida l'ho mandata io. */
  sent: boolean;
  opponent_name: string;
  questions: DuelQuestion[];
  my_answers: string[] | null;
  /** Resta null finché non hanno giocato entrambi. */
  opponent_answers: string[] | null;
  opponent_done: boolean;
  declined: boolean;
  seen: boolean;
  created_at: string;
}

export interface Opponent {
  user_id: string;
  full_name: string;
}

export function pickDuelQuestions(data: AppData): DuelQuestion[] {
  return quizPool(data)
    .slice(0, QUESTIONS)
    .map((q) => ({ id: q.id, choices: buildQuiz(q, data)?.choices ?? [] }));
}

export async function listDuels(): Promise<Duel[]> {
  const duels = await rpc<Duel[]>('list_duels');
  return duels.filter((d) => isDuelQuestions(d.questions));
}

export function isFinished(duel: Duel): boolean {
  return duel.opponent_answers !== null && duel.my_answers !== null;
}

export function isMyTurn(duel: Duel): boolean {
  return !duel.declined && duel.my_answers === null;
}

/** Sfide da giocare e novità non ancora lette: è il numero sulla campanella. */
export function needsAttention(duel: Duel): boolean {
  return isMyTurn(duel) || (!duel.seen && (isFinished(duel) || (duel.declined && duel.sent)));
}

export function countCorrect(duel: Duel, answers: string[], data: AppData): number {
  return duel.questions.filter(({ id }, i) => {
    const question = data.questions.find((q) => q.id === id);
    return question && buildQuiz(question, data)?.answer === answers[i];
  }).length;
}
