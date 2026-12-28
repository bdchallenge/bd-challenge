import { useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabase';
import { normalizeHints, resolveProductImage } from './lib/media';
import type { Category, Game, Product, Question } from './lib/types';

type Tab = 'games' | 'catalog' | 'missions';

const QUICK_MISSIONS = [
  { id: 'share', label: 'Condividi il link della Challenge con 3 contatti', xp: 50 },
  { id: 'checkin', label: 'Completa il primo check-in giornaliero', xp: 30 },
  { id: 'story', label: 'Pubblica una storia con il badge BD CHALLENGE', xp: 70 },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('games');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [search, setSearch] = useState('');

  const [activeGame, setActiveGame] = useState<Game | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [completedMissions, setCompletedMissions] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let mounted = true;

    async function loadAll() {
      setLoading(true);
      setError(null);

      const [catRes, prodRes, gameRes, qRes] = await Promise.all([
        supabase.from('categories').select('*').order('name'),
        supabase.from('products').select('*').order('name'),
        supabase.from('games').select('*').order('slug'),
        supabase.from('questions').select('*').eq('is_active', true),
      ]);

      if (!mounted) return;

      const firstErr = catRes.error || prodRes.error || gameRes.error || qRes.error;
      if (firstErr) {
        setError(firstErr.message);
        setLoading(false);
        return;
      }

      setCategories((catRes.data as Category[]) ?? []);
      setProducts((prodRes.data as Product[]) ?? []);
      setGames((gameRes.data as Game[]) ?? []);
      setQuestions((qRes.data as Question[]) ?? []);
      setLoading(false);
    }

    loadAll();
    return () => {
      mounted = false;
    };
  }, []);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) map.set(c.id, c.name);
    return map;
  }, [categories]);

  const questionsByGame = useMemo(() => {
    const map = new Map<string, Question[]>();
    for (const q of questions) {
      const list = map.get(q.game_id) ?? [];
      list.push(q);
      map.set(q.game_id, list);
    }
    return map;
  }, [questions]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = selectedCategory === 'all' || p.category_id === selectedCategory;
      const matchesText =
        !search.trim() || p.name.toLowerCase().includes(search.trim().toLowerCase());
      return matchesCat && matchesText;
    });
  }, [products, selectedCategory, search]);

  const activeQuestions = useMemo(() => {
    if (!activeGame) return [];
    return questionsByGame.get(activeGame.id) ?? [];
  }, [activeGame, questionsByGame]);

  const currentQuestion = activeQuestions[questionIndex] ?? null;
  const currentHints = currentQuestion ? normalizeHints(currentQuestion.hints) : [];

  function startGame(game: Game) {
    setActiveGame(game);
    setQuestionIndex(0);
    setShowHint(false);
    setShowAnswer(false);
  }

  function claimQuestionXp() {
    if (!currentQuestion) return;
    setScore((s) => s + (currentQuestion.xp_value ?? 10));
    if (questionIndex + 1 < activeQuestions.length) {
      setQuestionIndex((i) => i + 1);
      setShowHint(false);
      setShowAnswer(false);
    } else {
      setActiveGame(null);
    }
  }

  function toggleMission(id: string, xp: number) {
    setCompletedMissions((prev) => {
      const next = !prev[id];
      setScore((s) => (next ? s + xp : Math.max(0, s - xp)));
      return { ...prev, [id]: next };
    });
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight">BD CHALLENGE</h1>
            <p className="text-xs text-slate-400">
              {categories.length} categorie · {products.length} prodotti · {questions.length} domande
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-sm font-semibold text-emerald-300">
              {score} pt
            </span>
            <nav className="flex rounded-lg bg-slate-900 p-1">
              {(['games', 'catalog', 'missions'] as Tab[]).map((key) => (
                <button
                  key={key}
                  onClick={() => {
                    setActiveGame(null);
                    setTab(key);
                  }}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                    tab === key
                      ? 'bg-slate-100 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {key === 'games' ? 'Giochi' : key === 'catalog' ? 'Catalogo' : 'Missioni'}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {loading && <p className="text-slate-400">Caricamento dati da Supabase...</p>}
        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-4 text-rose-200">
            Errore Supabase: {error}
          </div>
        )}

        {!loading && !error && tab === 'games' && (
          <>
            {activeGame && currentQuestion ? (
              <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <div className="mb-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-emerald-400">
                      {activeGame.title} · Domanda {questionIndex + 1}/{activeQuestions.length}
                    </p>
                    <h2 className="mt-1 text-xl font-semibold">{currentQuestion.prompt}</h2>
                  </div>
                  <button
                    onClick={() => setActiveGame(null)}
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800"
                  >
                    Esci
                  </button>
                </div>

                <div className="flex flex-wrap gap-3">
                  {currentHints.length > 0 && (
                    <button
                      onClick={() => setShowHint((v) => !v)}
                      className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm text-amber-200"
                    >
                      {showHint ? 'Nascondi indizio' : 'Mostra indizio'}
                    </button>
                  )}
                  <button
                    onClick={() => setShowAnswer((v) => !v)}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-slate-100"
                  >
                    {showAnswer ? 'Nascondi soluzione' : 'Mostra soluzione'}
                  </button>
                  <button
                    onClick={claimQuestionXp}
                    className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
                  >
                    Completa (+{currentQuestion.xp_value ?? 10} pt)
                  </button>
                </div>

                {showHint && currentHints.length > 0 && (
                  <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-950/30 p-4 text-sm text-amber-100">
                    {currentHints.join(' · ')}
                  </div>
                )}

                {showAnswer && (
                  <div className="mt-4 rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm text-slate-200">
                    {currentQuestion.explanation || 'Nessuna spiegazione aggiuntiva.'}
                  </div>
                )}
              </section>
            ) : (
              <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {games.map((game) => {
                  const count = questionsByGame.get(game.id)?.length ?? 0;
                  return (
                    <button
                      key={game.id}
                      onClick={() => count > 0 && startGame(game)}
                      disabled={count === 0}
                      className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-5 text-left transition hover:border-emerald-500/60 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <div>
                        <span className="text-xs font-mono text-slate-400">{game.slug}</span>
                        <h2 className="mt-1 text-lg font-semibold">{game.title}</h2>
                        {game.description && (
                          <p className="mt-2 text-sm text-slate-400">{game.description}</p>
                        )}
                      </div>
                      <div className="mt-4 flex items-center justify-between text-xs">
                        <span className="rounded-full bg-slate-800 px-2.5 py-1 text-slate-200">
                          {count} domande
                        </span>
                        <span className="font-semibold text-emerald-400">
                          {count > 0 ? 'Gioca →' : 'In arrivo'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </section>
            )}
          </>
        )}

        {!loading && !error && tab === 'catalog' && (
          <section className="space-y-5">
            <div className="flex flex-wrap gap-3">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cerca prodotto..."
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 sm:w-72"
              />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-white"
              >
                <option value="all">Tutte le categorie ({categories.length})</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {filteredProducts.map((product) => {
                const imgSrc = resolveProductImage(product.image_url, product.image_fallback);
                const catName = product.category_id
                  ? categoryMap.get(product.category_id) ?? 'Catalogo'
                  : 'Catalogo';

                return (
                  <article
                    key={product.id}
                    className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900"
                  >
                    <div className="flex aspect-square items-center justify-center bg-slate-950 p-4">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-contain"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 px-3 text-center">
                          <span className="text-xs uppercase tracking-wider text-slate-400">
                            Linea / Fallback
                          </span>
                          <span className="mt-1 text-sm font-medium text-slate-200">
                            {product.name}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <p className="text-xs text-emerald-400">{catName}</p>
                      <h3 className="mt-1 text-sm font-semibold leading-snug">{product.name}</h3>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {!loading && !error && tab === 'missions' && (
          <section className="grid gap-3 sm:grid-cols-3">
            {QUICK_MISSIONS.map((m) => {
              const done = !!completedMissions[m.id];
              return (
                <button
                  key={m.id}
                  onClick={() => toggleMission(m.id, m.xp)}
                  className={`rounded-2xl border p-5 text-left transition ${
                    done
                      ? 'border-emerald-500/60 bg-emerald-950/30'
                      : 'border-slate-800 bg-slate-900 hover:border-slate-700'
                  }`}
                >
                  <p className="text-sm font-medium">{m.label}</p>
                  <p className="mt-3 text-xs font-semibold text-emerald-400">
                    {done ? `Completata (+${m.xp} pt)` : `+${m.xp} pt`}
                  </p>
                </button>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}
