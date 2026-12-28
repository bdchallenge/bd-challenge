// Pubblica l'app e, due volte al giorno (vedi "triggers" in wrangler.jsonc), interroga Supabase:
// nel piano gratuito un progetto senza richieste per alcuni giorni può essere messo in pausa.
import { SUPABASE_URL, SUPABASE_KEY } from './config.generated.js';

const ATTEMPTS = 3;
const WAIT_MS = 20000;

async function ping() {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/keep_alive`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, 'content-type': 'application/json' },
    body: '{}',
    signal: AbortSignal.timeout(15000)
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Supabase ha risposto ${response.status}: ${body.slice(0, 200)}`);
}

export default {
  fetch(request, env) {
    return env.ASSETS.fetch(request);
  },

  async scheduled() {
    for (let attempt = 1; ; attempt++) {
      try {
        await ping();
        console.log('Supabase attivo');
        return;
      } catch (error) {
        // L'ultimo errore resta visibile nei log di Cloudflare come esecuzione fallita.
        if (attempt === ATTEMPTS) throw error;
        await new Promise((resolve) => setTimeout(resolve, WAIT_MS));
      }
    }
  }
};
