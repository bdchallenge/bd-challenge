// Caricato dal service worker (vedi "importScripts" in vite.config.ts): mostra gli avvisi agli amministratori.
self.addEventListener('push', (event) => {
  event.waitUntil(
    self.registration.showNotification('BD CHALLENGE', {
      body: 'Nuova richiesta in Gestione. Tocca per aprirla.',
      icon: '/icon-192.png',
      tag: 'gestione',
      renotify: true
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const [open] = await self.clients.matchAll({ type: 'window' });
      if (!open) return self.clients.openWindow('/gestione');
      await open.focus();
      return open.navigate('/gestione');
    })()
  );
});
