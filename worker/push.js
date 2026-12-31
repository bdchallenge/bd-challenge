// Avvisi sul telefono (Web Push) senza contenuto: il testo lo mette public/push.js.
const encoder = new TextEncoder();
const TOKEN_SECONDS = 12 * 60 * 60;

function base64url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function sign(privateKey, audience, subject) {
  const part = (value) => base64url(encoder.encode(JSON.stringify(value)));
  const claims = { aud: audience, exp: Math.floor(Date.now() / 1000) + TOKEN_SECONDS, sub: subject };
  const unsigned = `${part({ typ: 'JWT', alg: 'ES256' })}.${part(claims)}`;
  const { kty, crv, x, y, d } = privateKey;
  const key = await crypto.subtle.importKey(
    'jwk', { kty, crv, x, y, d }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']
  );
  const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, encoder.encode(unsigned));
  return `${unsigned}.${base64url(new Uint8Array(signature))}`;
}

/** Scambia il biglietto con i dispositivi, invia e segnala quelli che non esistono più. */
export async function sendAlerts(ticket, rpc, subject) {
  const job = await rpc('claim_push', { p_ticket: ticket });
  if (!job) return false;
  const gone = [];
  await Promise.all(
    job.endpoints.map(async (endpoint) => {
      try {
        const token = await sign(job.private, new URL(endpoint).origin, subject);
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { authorization: `vapid t=${token}, k=${job.public}`, ttl: '86400', urgency: 'high' },
          signal: AbortSignal.timeout(10000)
        });
        if (response.status === 404 || response.status === 410) gone.push(endpoint);
        else if (!response.ok) console.error(`Avviso rifiutato: ${response.status}`);
      } catch (error) {
        console.error(`Avviso non inviato: ${error.message}`);
      }
    })
  );
  await rpc('close_push', { p_ticket: ticket, p_gone: gone });
  return true;
}
