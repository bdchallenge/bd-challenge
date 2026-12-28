import type { CSSProperties } from 'react';
import {
  Apple, Baby, Brain, Brush, ChefHat, CircleCheckBig, Crown, Droplets, Dumbbell, Flag, Flower2,
  Gamepad2, Gem, Gift, Hand, Hourglass, House, Layers, Leaf, ListChecks, Map, MessagesSquare, Mountain, Package, PackageCheck, Palette, Pill,
  Puzzle, Scale, ScanSearch, ShowerHead, Smile, Sparkles, Sprout, Target, Timer, TreePine,
  Trees, Users, UsersRound, Wind, Zap, type LucideIcon
} from 'lucide-react';

interface GameTheme {
  icon: LucideIcon;
  color: string;
  shade: string;
  /** Solo per i giochi che pescano le domande da tutti gli altri. */
  badge?: { icon: LucideIcon; label: string };
}

const DEFAULT_THEME: GameTheme = { icon: Gamepad2, color: '#2f5d50', shade: '#1f3f36' };

const GAME_THEMES: Record<string, GameTheme> = {
  'quiz-arena': { icon: Brain, color: '#274b7a', shade: '#1a3455' },
  'time-attack': { icon: Timer, color: '#96502b', shade: '#6d381c', badge: { icon: Hourglass, label: '60 secondi' } },
  'product-detective': { icon: ScanSearch, color: '#56407f', shade: '#3c2c5b' },
  'crea-il-tuo-kit': { icon: PackageCheck, color: '#8c2f3f', shade: '#64202c' },
  'memory-product': { icon: Layers, color: '#1f5f5b', shade: '#144240' },
  'match-challenge': { icon: Puzzle, color: '#85591f', shade: '#5f3f14' },
  'routine-builder': { icon: ListChecks, color: '#7d3a68', shade: '#58284a' },
  'true-or-false': { icon: CircleCheckBig, color: '#4c6330', shade: '#354621' },
  'il-consulente': { icon: MessagesSquare, color: '#1f5f78', shade: '#154355' },
  'duello-1-vs-1': { icon: Zap, color: '#3a4150', shade: '#262b36', badge: { icon: Users, label: 'A distanza' } },
  'torneo-a-squadre': { icon: Flag, color: '#75591c', shade: '#523e12', badge: { icon: UsersRound, label: 'A squadre' } },
  'caccia-al-tesoro': { icon: Map, color: '#2a5a3c', shade: '#1c3e29' }
};

export function gameTheme(slug: string): GameTheme {
  return GAME_THEMES[slug] ?? DEFAULT_THEME;
}

export function themeStyle({ color, shade }: { color: string; shade: string }): CSSProperties {
  return { '--c': color, '--d': shade } as CSSProperties;
}

/** La prima regola che combacia vince: le più specifiche stanno in alto. */
const CATEGORY_ICONS: [RegExp, LucideIcon][] = [
  [/bambini/i, Baby],
  [/programmi|set /i, Gift],
  [/nutricosmetici/i, Flower2],
  [/peso/i, Scale],
  [/sport|energy/i, Dumbbell],
  [/mirati/i, Target],
  [/integratori/i, Pill],
  [/make-up/i, Palette],
  [/longxevity/i, Gem],
  [/studio/i, Brush],
  [/artistry|beauty/i, Sparkles],
  [/orale/i, Smile],
  [/capelli/i, ShowerHead],
  [/corpo|persona|personal/i, Hand],
  [/cucina/i, ChefHat],
  [/acqua/i, Droplets],
  [/aria/i, Wind],
  [/casa|home/i, House],
  [/nutrition/i, Apple],
  [/systems/i, Zap]
];

export function categoryIcon(name: string | undefined): LucideIcon {
  return CATEGORY_ICONS.find(([pattern]) => name && pattern.test(name))?.[1] ?? Package;
}

export const LEVELS: { name: string; from: number; icon: LucideIcon }[] = [
  { name: 'Germoglio', from: 0, icon: Sprout },
  { name: 'Foglia', from: 300, icon: Leaf },
  { name: 'Fiore', from: 1000, icon: Flower2 },
  { name: 'Albero', from: 2500, icon: TreePine },
  { name: 'Bosco', from: 5000, icon: Trees },
  { name: 'Montagna', from: 9000, icon: Mountain },
  { name: 'Leggenda', from: 15000, icon: Crown }
];

export function levelFor(score: number) {
  const next = LEVELS.findIndex((level) => level.from > score);
  const index = (next === -1 ? LEVELS.length : next) - 1;
  const level = LEVELS[index];
  const upcoming = LEVELS[index + 1] ?? null;
  return {
    ...level,
    number: index + 1,
    next: upcoming,
    percent: upcoming ? ((score - level.from) / (upcoming.from - level.from)) * 100 : 100
  };
}
