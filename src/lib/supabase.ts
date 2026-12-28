import { createClient } from '@supabase/supabase-js';

export const STORAGE_BUCKET = 'catalog-images';

const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** Dove resta salvato l'accesso: chi entra non deve rifare il login finché non esce. */
export const SESSION_KEY = `sb-${new URL(URL_).hostname.split('.')[0]}-auth-token`;

const FORGET_KEY = 'bd-challenge:non-ricordare';

/** Senza "Ricordami" l'accesso vale solo finché l'app resta aperta. */
export function setRemember(remember: boolean) {
  try {
    if (remember) localStorage.removeItem(FORGET_KEY);
    else localStorage.setItem(FORGET_KEY, '1');
  } catch {
    // Archiviazione non disponibile: l'accesso non può comunque essere ricordato.
  }
}

const KNOWN_KEY = 'bd-challenge:gia-entrato';

/** Chi è già entrato da qui trova subito il modulo Accedi, non quello di iscrizione. */
export function isKnownDevice(): boolean {
  try {
    return localStorage.getItem(KNOWN_KEY) !== null;
  } catch {
    return false;
  }
}

export const sessionStore = {
  getItem: (key: string) => sessionStorage.getItem(key) ?? localStorage.getItem(key),
  setItem: (key: string, value: string) => {
    const forget = localStorage.getItem(FORGET_KEY) !== null;
    (forget ? localStorage : sessionStorage).removeItem(key);
    (forget ? sessionStorage : localStorage).setItem(key, value);
    localStorage.setItem(KNOWN_KEY, '1');
  },
  removeItem: (key: string) => {
    sessionStorage.removeItem(key);
    localStorage.removeItem(key);
  }
};

export const supabase = createClient(URL_, KEY, {
  // Nessun link apre l'app già con l'accesso fatto.
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: SESSION_KEY, storage: sessionStore }
});
