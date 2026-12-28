export interface Category {
  id: string;
  name: string;
  sort_order: number | null;
}

export interface Product {
  id: string;
  name: string;
  category_id: string | null;
  image_url: string | null;
  image_fallback: boolean;
  description: string | null;
}

export interface Game {
  id: string;
  slug: string;
  title: string;
  description: string | null;
}

export interface Question {
  id: string;
  game_id: string;
  category_id: string | null;
  product_id: string | null;
  prompt: string;
  explanation: string | null;
  hints: unknown;
  difficulty: string | null;
  xp_value: number | null;
}

export interface AppData {
  categories: Category[];
  products: Product[];
  games: Game[];
  questions: Question[];
}
