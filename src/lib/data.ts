import { supabase } from './supabase';
import type { AppData } from './types';

// Colonne esplicite: devono coincidere con i GRANT in supabase/members_access.sql.
export async function loadAppData(): Promise<AppData> {
  const [categories, products, games, questions] = await Promise.all([
    supabase.from('categories').select('id,name,sort_order').order('sort_order').order('name'),
    supabase
      .from('products')
      .select('id,name,category_id,image_url,image_fallback,description')
      .order('name'),
    supabase.from('games').select('id,slug,title,description').eq('is_active', true).order('title'),
    supabase
      .from('questions')
      .select('id,game_id,category_id,product_id,prompt,explanation,hints,difficulty,xp_value')
      .eq('is_active', true)
      .order('id')
  ]);

  const results = { categories, products, games, questions };
  for (const [table, { data, error }] of Object.entries(results)) {
    if (error) throw new Error(`${table}: ${error.message}`);
    // Con RLS attiva ma senza policy, Supabase risponde 200 con zero righe.
    if (!data?.length) throw new Error(`${table}: nessuna riga leggibile`);
  }

  return {
    categories: categories.data ?? [],
    products: products.data ?? [],
    games: games.data ?? [],
    questions: questions.data ?? []
  };
}
