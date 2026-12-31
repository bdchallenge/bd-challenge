import { supabase } from './supabase';
import { withTrialQuestions } from './trial';
import type { AppData, Question } from './types';

/** Supabase restituisce al massimo 1000 righe per richiesta, senza avvisare. */
const PAGE = 1000;

async function loadQuestions(): Promise<{ data: Question[] | null; error: { message: string } | null }> {
  const all: Question[] = [];
  for (;;) {
    const { data, error } = await supabase
      .from('questions')
      .select('id,game_id,category_id,product_id,prompt,explanation,hints,difficulty,xp_value')
      .eq('is_active', true)
      .order('id')
      .range(all.length, all.length + PAGE - 1);
    if (error) return { data: null, error };
    all.push(...data);
    if (data.length < PAGE) return { data: all, error: null };
  }
}

// Colonne esplicite: devono coincidere con i GRANT in supabase/members_access.sql.
export async function loadAppData(): Promise<AppData> {
  const [categories, products, games, questions] = await Promise.all([
    supabase.from('categories').select('id,name,sort_order').order('sort_order').order('name'),
    supabase
      .from('products')
      .select('id,name,category_id,image_url,image_fallback,description')
      .order('name'),
    supabase.from('games').select('id,slug,title,description').eq('is_active', true).order('title'),
    loadQuestions()
  ]);

  const results = { categories, products, games, questions };
  for (const [table, { data, error }] of Object.entries(results)) {
    if (error) throw new Error(`${table}: ${error.message}`);
    // Con RLS attiva ma senza policy, Supabase risponde 200 con zero righe.
    if (!data?.length) throw new Error(`${table}: nessuna riga leggibile`);
  }

  const loaded: AppData = {
    categories: categories.data ?? [],
    products: products.data ?? [],
    games: games.data ?? [],
    questions: questions.data ?? []
  };
  // Confronto scritto qui per intero: così la build normale non contiene il file di prova.
  return import.meta.env.MODE === 'prova' ? withTrialQuestions(loaded) : loaded;
}
