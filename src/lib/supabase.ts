import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) ||
  'https://copaszcmqrngpqdbxhps.supabase.co';

const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
  'sb_publishable_qQiNUZ67wuTUcIXDurAQEg_25PJmmsx';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
