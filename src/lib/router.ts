import { useEffect, useState } from 'react';

export function navigate(path: string) {
  window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo(0, 0);
}

/** Dove si torna uscendo da un gioco: la sua categoria oppure la home. */
export function exitPath(): string {
  return /^\/categoria\/[^/]+\/[^/]+(?=\/)/.exec(window.location.pathname)?.[0] ?? '/';
}

export function usePath(): string {
  const [path, setPath] = useState(window.location.pathname);
  useEffect(() => {
    const onChange = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onChange);
    return () => window.removeEventListener('popstate', onChange);
  }, []);
  return path.replace(/\/+$/, '') || '/';
}
