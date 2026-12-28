import { useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { LucideIcon } from 'lucide-react';

const COLORS = ['#d4af5a', '#2f5d50', '#b8902f', '#6b9080'];

export function Medal({ icon: Icon, rays }: { icon: LucideIcon; rays: boolean }) {
  return (
    <div className="finish-medal" aria-hidden>
      {rays && <span className="finish-rays" />}
      <span className="finish-ring" />
      <span className="finish-ring" style={{ animationDelay: '0.9s' }} />
      <span className="finish-icon">
        <Icon className="h-14 w-14" strokeWidth={1.25} />
      </span>
    </div>
  );
}

/** Coriandoli su tutto lo schermo: scoppiano dal centro e poi cadono. */
export function Confetti() {
  const [pieces] = useState(() =>
    Array.from({ length: 70 }, (_, i) => ({
      '--x': `${(Math.random() - 0.5) * 110}vw`,
      '--y': `${-10 - Math.random() * 40}vh`,
      '--r': `${Math.random() * 900 - 450}deg`,
      background: COLORS[i % COLORS.length],
      borderRadius: i % 3 === 0 ? '50%' : '2px',
      animationDelay: `${(i % 2) * 0.45 + Math.random() * 0.2}s`
    }) as CSSProperties)
  );
  // Nel body: dentro il pannello verrebbero tagliati dal bordo.
  return createPortal(
    <div className="confetti-layer" aria-hidden>
      {pieces.map((style, i) => (
        <span key={i} style={style} />
      ))}
    </div>,
    document.body
  );
}
