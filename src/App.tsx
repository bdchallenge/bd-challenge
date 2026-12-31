import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Bell, Crown, Gamepad2, LoaderCircle, ShieldCheck, ShoppingBag, Star, Trophy, UserRound, WifiOff } from 'lucide-react';
import { SignInScreen, WaitingScreen } from './components/AccessScreens';
import { AdminPanel } from './components/AdminPanel';
import { Catalog } from './components/Catalog';
import { AreaList } from './components/AreaList';
import { AreaPage } from './components/AreaPage';
import { LevelTrack } from './components/LevelTrack';
import { LevelUp } from './components/LevelUp';
import { Notifications } from './components/Notifications';
import { PinSetup } from './components/RecoveryPin';
import { Profile } from './components/Profile';
import { Ranking } from './components/Ranking';
import { TrialBar } from './components/TrialBar';
import { UpdateBanner } from './components/UpdateBanner';
import { DailyGame } from './games/DailyGame';
import { GamePlay } from './games/GamePlay';
import { MemberDuel } from './games/MemberDuel';
import { useAccess, useRetryOnReconnect, type Member } from './lib/access';
import { AREAS } from './lib/areas';
import { loadAppData } from './lib/data';
import { useInbox, type Inbox } from './lib/inbox';
import { useProgress, type Progress } from './lib/progress';
import { navigate, usePath } from './lib/router';
import { useStats, type Stats } from './lib/stats';
import { levelFor } from './lib/theme';
import { TRIAL } from './lib/trial';
import type { AppData } from './lib/types';

const TABS = [
  { path: '/', label: 'Giochi', icon: Gamepad2 },
  { path: '/catalogo', label: 'Catalogo', icon: ShoppingBag },
  { path: '/classifica', label: 'Classifica', icon: Trophy },
  { path: '/profilo', label: 'Profilo', icon: UserRound }
];
const ADMIN_TAB = { path: '/gestione', label: 'Gestione', icon: ShieldCheck };

const isPlaying = (path: string) =>
  path.startsWith('/giochi/') ||
  path.startsWith('/sfide/') ||
  path === '/sfida-del-giorno' ||
  /^\/categoria\/[^/]+\/[^/]+\/./.test(path);

export default function App() {
  const path = usePath();
  const { access, refresh } = useAccess();

  return (
    <>
      <UpdateBanner hidden={isPlaying(path)} />
      {access.kind === 'member' && access.member.status === 'approved' && !access.needsPin ? (
        <MemberApp key={access.member.user_id} member={access.member} path={path} />
      ) : (
        <>
          <Header />
          <Main>
            {access.kind === 'loading' ? (
              <Loading />
            ) : access.kind === 'error' ? (
              <Failure message={access.message} onRetry={() => void refresh()} />
            ) : access.kind === 'signedOut' ? (
              <SignInScreen />
            ) : access.needsPin ? (
              <PinSetup onDone={() => void refresh()} />
            ) : (
              <WaitingScreen member={access.member} />
            )}
          </Main>
        </>
      )}
    </>
  );
}

function MemberApp({ member, path }: { member: Member; path: string }) {
  const isAdmin = member.role !== 'member';
  const { progress, score, confirmed, synced, award, sync } = useProgress(TRIAL ? `prova:${member.user_id}` : member.user_id);
  const { stats, reload: reloadStats } = useStats(confirmed);
  /** Dopo un premio dato dal server: aggiorna punti, serie e medaglie. */
  const onReward = useCallback(async () => {
    await sync();
    await reloadStats();
  }, [sync, reloadStats]);
  const inbox = useInbox(isAdmin);
  const [data, setData] = useState<AppData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    loadAppData()
      .then(setData)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, []);
  useEffect(load, [load]);
  useRetryOnReconnect(error !== null, load);
  useEffect(() => {
    // Chiede al telefono di non cancellare l'accesso salvato quando libera spazio.
    void navigator.storage?.persist?.().catch(() => {});
  }, []);

  const [, refreshTrial] = useState(0);
  const tabs = isAdmin ? [...TABS, ADMIN_TAB] : TABS;

  return (
    <>
      <LevelUp userId={member.user_id} score={score} ready={synced && !isPlaying(path)} />
      <Header name={member.full_name} score={score} notifications={inbox.count} />
      <Main>
        {TRIAL && !isPlaying(path) && <TrialBar onChange={() => refreshTrial((n) => n + 1)} />}
        {error ? (
          <Failure message={error} onRetry={load} />
        ) : !data ? (
          <Loading />
        ) : (
          <Page path={path} member={member} data={data} progress={progress} score={score} inbox={inbox} stats={stats} onAward={award} onSync={sync} onReward={onReward} />
        )}
      </Main>
      <nav
        aria-label="Sezioni"
        hidden={isPlaying(path)}
        className="fixed inset-x-0 bottom-0 z-10 border-t border-brand-light bg-white pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto flex max-w-lg">
          {tabs.map(({ path: tabPath, label, icon: Icon }) => {
            const active = path === tabPath || (tabPath === '/' && path.startsWith('/categoria/'));
            return (
              <button
                key={tabPath}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => navigate(tabPath)}
                className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 py-2 text-xs font-semibold sm:text-sm ${
                  active ? 'text-brand' : 'text-gray-500'
                }`}
              >
                <span className={`relative rounded-full px-4 py-1 ${active ? 'bg-brand-light' : ''}`}>
                  <Icon className="h-6 w-6" aria-hidden />
                  {tabPath === ADMIN_TAB.path && <Count value={inbox.requests} className="right-1" />}
                </span>
                {label}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}

interface HeaderProps {
  name?: string;
  score?: number;
  notifications?: number;
}

function Header({ name, score, notifications = 0 }: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 bg-brand-dark pt-[env(safe-area-inset-top)] text-white [@media(max-height:500px)]:static">
      <div className="mx-auto max-w-5xl space-y-1.5 px-4 pb-2.5 pt-2">
        <div className="flex min-h-11 items-center justify-between gap-2">
          <h1 className="flex items-center gap-2 whitespace-nowrap text-lg tracking-wide sm:text-xl">
            <Trophy className="h-6 w-6 text-gold" strokeWidth={1.5} aria-hidden />
            BD CHALLENGE
          </h1>
          {score !== undefined && (
            <div className="flex min-w-0 items-center gap-1">
              <div className="min-w-0 text-right">
                <p className="flex items-center justify-end gap-1 text-sm leading-tight">
                  {levelFor(score).next === null && <Crown className="h-4 w-4 shrink-0 text-gold" aria-label="Leggenda" />}
                  <span className="truncate">{name}</span>
                </p>
                <p
                  aria-label={`${score} punti`}
                  className="flex items-center justify-end gap-1.5 text-lg font-semibold leading-tight text-gold"
                >
                  <Star className="h-4 w-4 fill-current" aria-hidden />
                  {score.toLocaleString('it-IT')}
                </p>
              </div>
              <button
                type="button"
                aria-label={notifications > 0 ? `Notifiche: ${notifications} nuove` : 'Notifiche'}
                className="relative -mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10"
                onClick={() => navigate('/notifiche')}
              >
                <Bell className="h-6 w-6" strokeWidth={1.75} aria-hidden />
                <Count value={notifications} className="right-0.5" />
              </button>
            </div>
          )}
        </div>
        {score !== undefined && <LevelTrack score={score} />}
      </div>
    </header>
  );
}

function Count({ value, className }: { value: number; className: string }) {
  if (value === 0) return null;
  return (
    <span
      aria-hidden
      className={`absolute top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-wrong px-1 text-xs font-bold text-white ${className}`}
    >
      {value > 9 ? '9+' : value}
    </span>
  );
}

function Main({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto min-h-[70vh] max-w-5xl pb-[calc(7rem+env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-6">
      {children}
    </main>
  );
}

function Loading() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div role="status" className="py-20 text-center">
      <p className="flex items-center justify-center gap-3 text-lg">
        <LoaderCircle className="h-7 w-7 animate-spin text-brand" aria-hidden />
        Caricamento...
      </p>
      {slow && <p className="mt-3 text-gray-600">La connessione è lenta o assente. Continuo a provare.</p>}
    </div>
  );
}

function Failure({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="panel text-center">
      <WifiOff className="mx-auto h-14 w-14 text-wrong" aria-hidden />
      <p className="mt-2 text-xl font-semibold">Non riesco a caricare i dati.</p>
      <p className="mt-1 break-words text-sm text-gray-600">{message}</p>
      <button type="button" onClick={onRetry} className="btn mt-4">
        Riprova
      </button>
    </div>
  );
}

interface PageProps {
  path: string;
  member: Member;
  data: AppData;
  progress: Progress;
  score: number;
  inbox: Inbox;
  stats: Stats | null;
  onAward: (questionId: string, xp: number) => void;
  onSync: () => Promise<void>;
  onReward: () => Promise<void>;
}

function Page({ path, member, data, progress, score, inbox, stats, onAward, onSync, onReward }: PageProps) {
  if (path === '/') return <AreaList data={data} progress={progress} stats={stats} />;
  if (path === '/sfida-del-giorno') {
    return <DailyGame userId={member.user_id} stats={stats} data={data} onDone={onReward} />;
  }
  if (path === '/catalogo') return <Catalog data={data} />;
  if (path === '/classifica') return <Ranking onOpen={onSync} />;
  if (path === '/profilo') return <Profile member={member} data={data} progress={progress} score={score} stats={stats} />;
  if (path === '/notifiche') return <Notifications inbox={inbox} data={data} />;
  if (path === '/gestione' && member.role !== 'member') return <AdminPanel me={member} inbox={inbox} />;
  if (path.startsWith('/sfide/')) {
    const id = path.slice('/sfide/'.length);
    return <MemberDuel key={id} id={id} me={member} data={data} inbox={inbox} onReward={onReward} />;
  }

  const [, section, areaSlug, levelSlug, gameSlug] = path.split('/');
  const area = section === 'categoria' && AREAS.find((a) => a.slug === areaSlug);
  if (area) {
    return (
      <AreaPage
        key={area.slug}
        area={area}
        levelSlug={levelSlug}
        gameSlug={gameSlug}
        data={data}
        progress={progress}
        onAward={onAward}
      />
    );
  }

  const game = data.games.find((g) => path === `/giochi/${encodeURIComponent(g.slug)}`);
  if (game) {
    return <GamePlay key={game.id} game={game} data={data} progress={progress} onAward={onAward} />;
  }
  return (
    <div className="panel text-center">
      <p className="text-xl font-semibold">Pagina non trovata.</p>
      <button type="button" className="btn mt-4" onClick={() => navigate('/')}>
        Torna ai giochi
      </button>
    </div>
  );
}
