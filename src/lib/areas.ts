import { Apple, Hand, House, Sparkles, type LucideIcon } from 'lucide-react';
import type { Progress } from './progress';
import { allUnlocked } from './trial';
import type { AppData, Question } from './types';

export interface Area {
  slug: string;
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  shade: string;
  /** Categorie del catalogo che ne fanno parte. */
  categories: RegExp;
}

export const AREAS: Area[] = [
  {
    slug: 'nutrizione',
    title: 'Nutrizione',
    description: 'Nutrilite, bodykey e XS',
    icon: Apple,
    color: '#3a7d2c',
    shade: '#2a5e1f',
    categories: /nutrizional|integratori|nutricosmetici|peso|sport/i
  },
  {
    slug: 'bellezza',
    title: 'Bellezza',
    description: 'Artistry: viso e make-up',
    icon: Sparkles,
    color: '#c03a76',
    shade: '#962a5a',
    categories: /artistry|make-up/i
  },
  {
    slug: 'persona',
    title: 'Persona',
    description: 'Glister, g&h e Satinique',
    icon: Hand,
    color: '#b0561a',
    shade: '#863f10',
    categories: /orale|corpo|capelli/i
  },
  {
    slug: 'casa',
    title: 'Casa',
    description: 'Amway Home, iCook, eSpring e Atmosphere',
    icon: House,
    color: '#2878a6',
    shade: '#1c5a7e',
    categories: /casa|cucina|acqua/i
  }
];

export const AREA_LEVELS = [
  { slug: 'base', name: 'Base', difficulty: 'easy' },
  { slug: 'intermedio', name: 'Intermedio', difficulty: 'medium' },
  { slug: 'esperto', name: 'Esperto', difficulty: 'hard' }
];

/** Quota di domande di un livello da risolvere per aprire il successivo. */
const UNLOCK_SHARE = 0.5;
/** Nei livelli con molte domande bastano comunque queste. */
const UNLOCK_MAX = 30;

export interface LevelStatus {
  questions: Question[];
  done: number;
  /** Risposte giuste necessarie per aprire il livello successivo. */
  needed: number;
  unlocked: boolean;
}

/** Senza prodotto né categoria: area scritta nella domanda oppure primo prodotto del kit. */
function belongsTo(area: Area, question: Question, data: AppData): boolean {
  const hints = question.hints as { area?: unknown; kit?: unknown } | null;
  if (typeof hints?.area === 'string') return hints.area === area.slug;
  const firstOfKit = Array.isArray(hints?.kit) ? hints.kit[0] : null;
  const product = data.products.find((p) => (question.product_id ? p.id === question.product_id : p.name === firstOfKit));
  const categoryId = question.category_id ?? product?.category_id;
  const category = data.categories.find((c) => c.id === categoryId);
  return category !== undefined && area.categories.test(category.name);
}

export function areaQuestions(area: Area, data: AppData): Question[] {
  const playable = new Set(data.games.map((g) => g.id));
  return data.questions.filter((q) => playable.has(q.game_id) && belongsTo(area, q, data));
}

export function levelStatus(questions: Question[], progress: Progress): LevelStatus[] {
  const free = allUnlocked();
  let unlocked = true;
  return AREA_LEVELS.map(({ difficulty }) => {
    const own = questions.filter((q) => (q.difficulty ?? 'easy') === difficulty);
    const done = own.filter((q) => q.id in progress).length;
    const needed = Math.min(UNLOCK_MAX, Math.ceil(own.length * UNLOCK_SHARE));
    const status = { questions: own, done, needed, unlocked: unlocked || free };
    unlocked = unlocked && done >= needed;
    return status;
  });
}

/** Il livello più alto già aperto. */
export function currentLevel(levels: LevelStatus[]): number {
  return Math.max(0, levels.map((l) => l.unlocked).lastIndexOf(true));
}
