// Pubblica l'app, invia gli avvisi agli amministratori (vedi supabase/push_alerts.sql) e, due volte
// al giorno (vedi "triggers" in wrangler.jsonc), interroga Supabase: nel piano gratuito un progetto
// senza richieste per alcuni giorni può essere messo in pausa.
import { SUPABASE_URL, SUPABASE_KEY } from './config.generated.js';
import { sendAlerts } from './push.js';

const ATTEMPTS = 3;
const WAIT_MS = 20000;

async function rpc(name, args = {}) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, 'content-type': 'application/json' },
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(15000)
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Supabase ha risposto ${response.status}: ${body.slice(0, 200)}`);
  return body ? JSON.parse(body) : null;
}

async function alerts(request, origin) {
  if (request.method !== 'POST') return new Response(null, { status: 405 });
  const body = await request.json().catch(() => null);
  if (!/^[0-9a-f]{64}$/.test(body?.ticket)) return new Response(null, { status: 400 });
  return new Response(null, { status: (await sendAlerts(body.ticket, rpc, origin)) ? 204 : 404 });
}

export default {
  fetch(request, env) {
    const { pathname, origin } = new URL(request.url);
    return pathname === '/api/avvisi' ? alerts(request, origin) : env.ASSETS.fetch(request);
  },

  async scheduled() {
    for (let attempt = 1; ; attempt++) {
      try {
        await rpc('keep_alive');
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
