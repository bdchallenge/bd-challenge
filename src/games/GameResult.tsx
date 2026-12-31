import type { ReactNode } from 'react';
import { House, RotateCcw, type LucideIcon } from 'lucide-react';
import { Confetti, Medal } from '../components/Celebration';
import { exitPath, navigate } from '../lib/router';

interface GameResultProps {
  icon: LucideIcon;
  title: string;
  celebrate: boolean;
  children: ReactNode;
  /** Pulsanti predefiniti: gioca di nuovo e torna ai giochi. */
  onRestart?: () => void;
  actions?: ReactNode;
}

export function GameResult({ icon, title, celebrate, children, onRestart, actions }: GameResultProps) {
  return (
    <div className="panel pop relative overflow-hidden py-8 text-center" role="status">
      {celebrate && <Confetti />}
      <Medal icon={icon} rays={celebrate} />
      <h3 className="finish-rise mt-5 text-3xl">{title}</h3>
      <div className="finish-rise mt-2 text-lg" style={{ animationDelay: '0.6s' }}>
        {children}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {actions}
        {onRestart && (
          <button type="button" className="btn" onClick={onRestart}>
            <RotateCcw className="h-5 w-5" aria-hidden /> Gioca di nuovo
          </button>
        )}
        <button type="button" className="btn btn-light" onClick={() => navigate(exitPath())}>
          <House className="h-5 w-5" aria-hidden /> Tutti i giochi
        </button>
      </div>
    </div>
  );
}
