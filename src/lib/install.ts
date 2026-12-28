import { useSyncExternalStore } from 'react';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

let promptEvent: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const change = (event: InstallPromptEvent | null) => {
  promptEvent = event;
  listeners.forEach((listener) => listener());
};

// Android e computer: il browser segnala una volta sola, all'avvio, che l'app è installabile.
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  change(event as InstallPromptEvent);
});
window.addEventListener('appinstalled', () => change(null));

export function useInstallPrompt() {
  const event = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => promptEvent
  );
  return event
    ? () => {
        void event.prompt();
        change(null);
      }
    : null;
}

export function isInstalled(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

export function isApple(): boolean {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
}
