import type { AppData, Product, Question } from './types';

export interface Quiz {
  choices: string[];
  answer: string;
}

const CHOICE_COUNT = 4;
const LINES = ['Nutrilite', 'Artistry', 'Satinique', 'Glister', 'iCook', 'eSpring', 'XS', 'SA8'];

/** Opzioni sbagliate scelte a mano: hints = { items: [...], options: [...] }. */
function customOptions(hints: unknown): string[] {
  if (!hints || typeof hints !== 'object' || !('options' in hints)) return [];
  return Array.isArray(hints.options) ? hints.options.map(String) : [];
}

export function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const SEEN_KEY = 'bd-challenge:seen';

/** Per ogni domanda già mostrata, il numero d'ordine dell'ultima volta. */
function readSeen(): Record<string, number> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '{}');
    return value && typeof value === 'object' ? (value as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function markSeen(questionId: string) {
  try {
    const seen = readSeen();
    seen[questionId] = Math.max(0, ...Object.values(seen)) + 1;
    localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
  } catch {
    // Archiviazione non disponibile: resta comunque l'ordine casuale.
  }
}

/** Prima le domande mai viste, in ordine casuale, poi quelle viste da più tempo. */
export function freshFirst(questions: Question[]): Question[] {
  const seen = readSeen();
  return shuffle(questions).sort((a, b) => (seen[a.id] ?? 0) - (seen[b.id] ?? 0));
}

const MIN_ROUND = 5;

/** Al massimo metà delle domande del gioco, così due partite di fila non si ripetono; ma almeno 5, se ci sono. */
export function newRound(questions: Question[], size: number): Question[] {
  return freshFirst(questions).slice(0, Math.min(size, Math.max(MIN_ROUND, Math.floor(questions.length / 2))));
}

export function normalizeHints(hints: unknown): string[] {
  if (Array.isArray(hints)) return hints.map(String);
  if (hints && typeof hints === 'object' && 'items' in hints) return normalizeHints(hints.items);
  if (typeof hints === 'string' && hints.trim()) {
    try {
      const parsed: unknown = JSON.parse(hints);
      if (parsed && typeof parsed === 'object') return normalizeHints(parsed);
    } catch {
      // Testo semplice, non JSON.
    }
    return [hints];
  }
  return [];
}

/**
 * La tabella questions non ha colonne per risposta e opzioni: la risposta si ricava
 * dalla spiegazione o dal prodotto collegato. null = risposta non ricavabile con
 * certezza, quindi soluzione e autovalutazione.
 */
export function buildQuiz(question: Question, data: AppData): Quiz | null {
  const { prompt } = question;
  const explanation = question.explanation ?? '';

  if (/^vero o falso/i.test(prompt)) {
    return { choices: ['Vero', 'Falso'], answer: /^falso\b/i.test(explanation) ? 'Falso' : 'Vero' };
  }

  const line = LINES.find((name) => explanation.startsWith(`${name} è la linea`));
  if (line) return toQuiz(line, shuffle(LINES));

  const product = data.products.find((p) => p.id === question.product_id);
  const answer = explicitAnswer(explanation);

  const options = customOptions(question.hints);
  const correct = answer ?? product?.name;
  if (options.length > 0 && correct) return toQuiz(correct, options);

  if (answer && !(product && isShortName(answer, product.name))) {
    return toQuiz(answer, /\d/.test(answer) ? numericVariants(answer) : textAnswers(data));
  }

  // "Dove si colloca...", "quale passaggio...": la risposta non è il nome di un prodotto.
  if (!product || /\b(dove|passaggio)\b/i.test(prompt)) return null;
  return toQuiz(product.name, productDistractors(product, prompt, data.products));
}

/** "Risposta corretta: 12. Riferimento: ..." oppure "Risposta corretta: Vitalok." */
function explicitAnswer(explanation: string): string | null {
  const match =
    /^Risposta corretta: (.+?)\. Riferimento: /.exec(explanation) ??
    /^Risposta corretta: ([^.]+)\.$/.exec(explanation);
  return match ? match[1] : null;
}

/** "SA8 Everyday" indica "SA8 Everyday Fogli"; una sola parola ("HEPA") non basta. */
function isShortName(answer: string, productName: string): boolean {
  const words = answer.toLowerCase().split(/\s+/);
  const nameWords = productName.toLowerCase().split(/\s+/);
  return words.length > 1 && words.every((word) => nameWords.includes(word));
}

function textAnswers(data: AppData): string[] {
  const answers = data.questions.map((q) => explicitAnswer(q.explanation ?? ''));
  return shuffle(answers.filter((a): a is string => a !== null && !/\d/.test(a) && !isProductName(a, data)));
}

function isProductName(answer: string, data: AppData): boolean {
  return data.products.some((p) => isShortName(answer, p.name));
}

/** Stessa forma della risposta con numeri diversi: "8 ore" diventa "4 ore", "12 ore"... */
function numericVariants(answer: string): string[] {
  const numbers: string[] = answer.match(/\d+(?:\.\d{3})*/g) ?? [];
  if (numbers.length > 1) {
    const rotated = numbers.map((_, i) => [...numbers.slice(i), ...numbers.slice(0, i)]);
    const variants = [...rotated, numbers.map(() => '33'), numbers.map((_, i) => (i ? '25' : '50'))];
    return shuffle(variants.map((values) => replaceNumbers(answer, values)));
  }
  const value = Number(numbers[0].replace(/\./g, ''));
  const candidates =
    value >= 1000
      ? [0.4, 0.6, 1.6, 2].map((k) => Math.round(value * k))
      : value < 4
        ? [value + 1, value + 2, value + 4]
        : [0.5, 0.75, 1.25, 1.5].map((k) => Math.round(value * k));
  return shuffle(candidates.map((n) => replaceNumbers(answer, [formatNumber(n)])));
}

function formatNumber(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+$)/g, '.');
}

function replaceNumbers(text: string, values: string[]): string {
  let i = 0;
  return text.replace(/\d+(?:\.\d{3})*/g, () => values[i++]);
}

/** Prima la stessa categoria, escludendo i prodotti che soddisfano anche loro la domanda. */
function productDistractors(correct: Product, prompt: string, products: Product[]): string[] {
  const keywords = prompt
    .toLowerCase()
    .replace(/^abbina:|chi sono\?$/g, '')
    .match(/[\p{L}\d]{4,}/gu);
  const alsoFits = (p: Product) => {
    const text = `${p.name} ${p.description ?? ''}`.toLowerCase();
    return (
      // Varianti dello stesso prodotto, es. "... Trattamento Riparazione Intensa".
      isShortName(correct.name, p.name) ||
      (!!keywords && keywords.every((word) => text.includes(word)))
    );
  };
  // I prodotti con image_fallback sono voci generiche di linea: come opzioni sarebbero ambigui.
  const pool = shuffle(products.filter((p) => !p.image_fallback && !alsoFits(p)));
  const sameCategory = pool.filter((p) => p.category_id === correct.category_id);
  const rest = pool.filter((p) => p.category_id !== correct.category_id);
  return [...sameCategory, ...rest].map((p) => p.name);
}

function toQuiz(answer: string, distractors: string[]): Quiz | null {
  const choices = [...new Set([answer, ...distractors])].slice(0, CHOICE_COUNT);
  return choices.length > 1 ? { choices: shuffle(choices), answer } : null;
}

/** Kit da comporre, salvato in hints come { kit: [nomi giusti], options: [nomi sbagliati] }. */
export function readKit(question: Question, data: AppData): { right: Product[]; wrong: Product[] } | null {
  const hints = question.hints as { kit?: unknown; options?: unknown } | null;
  if (!hints || !Array.isArray(hints.kit) || !Array.isArray(hints.options)) return null;
  const find = (names: unknown[]) => names.map((name) => data.products.find((p) => p.name === name));
  const right = find(hints.kit);
  const wrong = find(hints.options);
  // Un prodotto rinominato o nascosto renderebbe il kit impossibile: meglio saltarlo.
  const known = (list: (Product | undefined)[]): list is Product[] => list.length > 0 && list.every(Boolean);
  return known(right) && known(wrong) ? { right, wrong } : null;
}

/** Domande a scelta multipla di tutti i giochi, tranne le parole chiave del Memory. */
function quizQuestions(data: AppData): Question[] {
  const memoryId = data.games.find((g) => g.slug === 'memory-product')?.id;
  return data.questions.filter((q) => q.game_id !== memoryId && buildQuiz(q, data) !== null);
}

export function quizPool(data: AppData): Question[] {
  return freshFirst(quizQuestions(data));
}

const DAILY_SIZE = 5;

/** Le stesse domande per tutti: l'ordine dipende solo dal giorno e dall'id. Valgono il doppio. */
export function dailyQuestions(data: AppData, day: string): Question[] {
  const rank = (id: string) => {
    let hash = 2166136261;
    for (const char of day + id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
    return (hash ^ (hash >>> 13)) >>> 0;
  };
  return quizQuestions(data)
    .sort((a, b) => rank(a.id) - rank(b.id))
    .slice(0, DAILY_SIZE)
    .map((q) => ({ ...q, xp_value: (q.xp_value ?? 10) * 2 }));
}
