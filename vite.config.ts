import { writeFileSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

function isSecretKey(key: string): boolean {
  if (key.startsWith('sb_secret_')) return true;
  const payload = key.split('.')[1];
  if (!payload) return false;
  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64)).role === 'service_role';
  } catch {
    return false;
  }
}

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  const key = env.VITE_SUPABASE_ANON_KEY ?? '';

  // Meglio una build fallita che un deploy senza dati o con una chiave segreta nel bundle.
  if (isSecretKey(key)) {
    throw new Error('VITE_SUPABASE_ANON_KEY contiene una chiave segreta: usa la chiave anon/publishable.');
  }
  if (command === 'build' && (!env.VITE_SUPABASE_URL || !key || key.startsWith('inserisci_'))) {
    throw new Error('Imposta VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY (vedi .env.example).');
  }

  return {
    build: { outDir: mode === 'prova' ? 'dist-prova' : 'dist', emptyOutDir: true },
    plugins: [
      react(),
      {
        // Il Worker non vede le variabili di build: riceve qui gli stessi due valori pubblici dell'app.
        name: 'worker-config',
        apply: 'build',
        closeBundle() {
          writeFileSync(
            'worker/config.generated.js',
            `export const SUPABASE_URL = ${JSON.stringify(env.VITE_SUPABASE_URL)};\n` +
              `export const SUPABASE_KEY = ${JSON.stringify(key)};\n`
          );
        }
      },
      VitePWA({
        // Mai ricaricare da soli: interromperebbe una partita (vedi UpdateBanner).
        registerType: 'prompt',
        // Anteprima sul computer (npm run anteprima): elimina la copia salvata, così si vede sempre l'ultima versione.
        selfDestroying: mode === 'anteprima' || mode === 'prova',
        manifest: {
          id: '/',
          name: 'BD CHALLENGE',
          short_name: 'BD Challenge',
          description: 'Piattaforma gamificata BD CHALLENGE',
          lang: 'it',
          theme_color: '#1f3f36',
          background_color: '#f5f7f4',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          icons: [
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
          ]
        },
        workbox: {
          importScripts: ['/push.js'],
          cleanupOutdatedCaches: true,
          globPatterns: ['**/*.{js,css,html,woff2,webp}'],
          navigateFallback: '/index.html',
          // Per URL di altri domini Workbox richiede che la regex combaci dall'inizio.
          runtimeCaching: [
            {
              urlPattern: /^https?:\/\/[^/]+\/storage\/v1\/object\/public\/catalog-images\//,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'catalog-images',
                expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [0, 200] }
              }
            },
            {
              urlPattern: /^https?:\/\/[^/]+\/rest\/v1\/(categories|products|games|questions)/,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'supabase-data',
                networkTimeoutSeconds: 8,
                cacheableResponse: { statuses: [200] }
              }
            }
          ]
        }
      })
    ]
  };
});
