import type { AppData, Question } from './types';

/** Versione di prova (npm run prova): domande nuove dal file locale, nessuna scrittura su Supabase. */
export const TRIAL = import.meta.env.MODE === 'prova';

interface TrialQuestion {
  id: string;
  game: string;
  product: string | null;
  prompt: string;
  explanation: string;
  hints: unknown;
  difficulty: string;
  xp_value: number;
}

/** Aggiunge le domande di prova a quelle online, collegandole per nome a giochi e prodotti. */
export async function withTrialQuestions(data: AppData): Promise<AppData> {
  const { default: list } = await import('../data/prova.json');
  const extra = (list as TrialQuestion[]).flatMap(({ game, product, ...rest }): Question[] => {
    const gameId = data.games.find((g) => g.slug === game)?.id;
    const linked = product ? data.products.find((p) => p.name === product) : null;
    if (!gameId || linked === undefined) return [];
    return [{ ...rest, game_id: gameId, product_id: linked?.id ?? null, category_id: linked?.category_id ?? null }];
  });
  return { ...data, questions: [...data.questions, ...extra] };
}

const UNLOCK_KEY = 'bd-challenge:prova:sblocca';

export function allUnlocked(): boolean {
  try {
    return TRIAL && localStorage.getItem(UNLOCK_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAllUnlocked(on: boolean) {
  try {
    if (on) localStorage.setItem(UNLOCK_KEY, '1');
    else localStorage.removeItem(UNLOCK_KEY);
  } catch {
    // Senza archiviazione i livelli si aprono solo giocando.
  }
}
