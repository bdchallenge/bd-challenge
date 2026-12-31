import { rpc } from './access';
import { TRIAL } from './trial';

export type PushState = 'trial' | 'install' | 'unsupported' | 'blocked' | 'off' | 'on';

const IOS = /iphone|ipad/i.test(navigator.userAgent) || (/mac/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

async function currentSubscription(): Promise<PushSubscription | null> {
  if (!('serviceWorker' in navigator)) return null;
  const registration = await navigator.serviceWorker.getRegistration();
  return (await registration?.pushManager?.getSubscription()) ?? null;
}

export async function pushState(): Promise<PushState> {
  if (TRIAL) return 'trial';
  if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) {
    // Su iPhone gli avvisi esistono solo per le app aggiunte alla schermata Home.
    return IOS ? 'install' : 'unsupported';
  }
  if (Notification.permission === 'denied') return 'blocked';
  const subscription = Notification.permission === 'granted' ? await currentSubscription() : null;
  if (!subscription) return 'off';
  await rpc('save_push', { p_endpoint: subscription.endpoint });
  return 'on';
}

/** Alla prima attivazione in assoluto crea la chiave con cui il Worker firma gli avvisi. */
async function serverKey(): Promise<string> {
  const saved = await rpc<string | null>('push_key');
  if (saved) return saved;
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const raw = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  const publicKey = btoa(String.fromCharCode(...raw)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return rpc<string>('setup_push', {
    p_public: publicKey,
    p_private: await crypto.subtle.exportKey('jwk', pair.privateKey)
  });
}

export async function enablePush(): Promise<PushState> {
  // Per prima cosa il permesso: i telefoni lo chiedono solo subito dopo il tocco.
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return permission === 'denied' ? 'blocked' : 'off';
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration?.active) throw new Error('L\'app si sta ancora preparando: chiudila, riaprila e riprova.');
  const key = await serverKey();
  await (await registration.pushManager.getSubscription())?.unsubscribe();
  let subscription: PushSubscription;
  try {
    subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  } catch {
    throw new Error('Il dispositivo non ha accettato gli avvisi. Controlla la connessione e riprova.');
  }
  await rpc('save_push', { p_endpoint: subscription.endpoint });
  return 'on';
}

export async function disablePush(): Promise<void> {
  const subscription = await currentSubscription();
  if (!subscription) return;
  // Prima il dispositivo: anche senza rete non riceve più nulla.
  await subscription.unsubscribe();
  await rpc('remove_push', { p_endpoint: subscription.endpoint });
}
