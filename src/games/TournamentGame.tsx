import { useState } from 'react';
import { Flag, Handshake, Medal, Plus, Shuffle, Trophy, X } from 'lucide-react';
import { quizPool, shuffle } from '../lib/quiz';
import { themeStyle } from '../lib/theme';
import type { Question } from '../lib/types';
import { GameResult } from './GameResult';
import { QuestionCard } from './QuestionCard';
import type { GameProps } from './types';

const TURNS_EACH = 4;
const TEAMS = [
  { name: 'Rossi', color: '#8c2f3f', shade: '#64202c' },
  { name: 'Blu', color: '#274b7a', shade: '#1a3455' },
  { name: 'Verdi', color: '#2a5a3c', shade: '#1c3e29' },
  { name: 'Viola', color: '#56407f', shade: '#3c2c5b' }
];

interface Match {
  teams: string[][];
  round: Question[];
}

/** Squadre estratte a sorte: a ogni turno risponde un componente diverso, i punti sono di tutti. */
export function TournamentGame({ data }: GameProps) {
  const [people, setPeople] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [teamCount, setTeamCount] = useState(2);
  const [match, setMatch] = useState<Match | null>(null);
  const [turn, setTurn] = useState(0);
  const [scores, setScores] = useState<number[]>([]);

  const addPerson = () => {
    const value = name.trim();
    if (value && !people.includes(value)) setPeople([...people, value]);
    setName('');
  };
  const start = () => {
    const order = shuffle(people);
    setMatch({
      teams: Array.from({ length: teamCount }, (_, t) => order.filter((_, i) => i % teamCount === t)),
      round: quizPool(data).slice(0, teamCount * TURNS_EACH)
    });
    setScores(Array(teamCount).fill(0));
    setTurn(0);
  };

  if (!match) {
    const missing = teamCount - people.length;
    return (
      <div className="panel space-y-5">
        <h3 className="text-2xl">Chi partecipa?</h3>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            addPerson();
          }}
        >
          <input
            value={name}
            maxLength={16}
            aria-label="Nome del partecipante"
            placeholder="Nome"
            onChange={(e) => setName(e.target.value)}
            className="min-w-0 flex-1 rounded-xl border border-line px-4 py-3"
          />
          <button type="submit" className="btn !px-4" aria-label="Aggiungi partecipante">
            <Plus className="h-6 w-6" aria-hidden />
          </button>
        </form>
        {people.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {people.map((person) => (
              <li key={person} className="flex items-center gap-1 rounded-full bg-brand-light pl-4 font-medium">
                {person}
                <button
                  type="button"
                  aria-label={`Togli ${person}`}
                  className="flex h-11 w-11 items-center justify-center"
                  onClick={() => setPeople(people.filter((p) => p !== person))}
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div role="group" aria-label="Numero di squadre" className="flex gap-2">
          {[2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={teamCount === n}
              onClick={() => setTeamCount(n)}
              className={`min-h-12 flex-1 rounded-full border font-semibold ${
                teamCount === n ? 'border-[color:var(--c)] bg-[color:var(--c)] text-white' : 'border-line'
              }`}
            >
              {n} squadre
            </button>
          ))}
        </div>
        <button type="button" className="btn w-full disabled:opacity-50" disabled={missing > 0} onClick={start}>
          <Shuffle className="h-5 w-5" aria-hidden />
          {missing > 0
            ? `Aggiungi ancora ${missing === 1 ? 'una persona' : `${missing} persone`}`
            : 'Forma le squadre e gioca'}
        </button>
      </div>
    );
  }

  const { teams, round } = match;
  const teamIndex = turn % teams.length;
  const question = round[turn];
  const best = Math.max(...scores);

  const scoreboard = (
    <ul className="grid grid-cols-2 gap-3">
      {teams.map((members, i) => (
        <li
          key={i}
          aria-current={question && i === teamIndex ? 'true' : undefined}
          className={`tile px-4 py-3 ${question && i !== teamIndex ? 'opacity-60' : ''}`}
          style={themeStyle(TEAMS[i])}
        >
          <p className="flex items-center justify-between gap-2 font-semibold">
            <span className="flex items-center gap-2">
              <Flag className="h-5 w-5" aria-hidden /> {TEAMS[i].name}
            </span>
            <span className="text-2xl font-bold">{scores[i]}</span>
          </p>
          <p className="truncate text-sm">{members.join(', ')}</p>
        </li>
      ))}
    </ul>
  );

  if (!question) {
    const winners = teams.map((_, i) => i).filter((i) => scores[i] === best);
    const draw = winners.length > 1;
    return (
      <div className="space-y-4" style={draw ? undefined : themeStyle(TEAMS[winners[0]])}>
        {scoreboard}
        <GameResult
          icon={draw ? Handshake : Trophy}
          title={draw ? 'Pareggio!' : `Vincono i ${TEAMS[winners[0]].name}!`}
          celebrate={!draw}
          onRestart={() => setMatch(null)}
        >
          {draw ? winners.map((i) => TEAMS[i].name).join(' e ') : teams[winners[0]].join(', ')}: {best} punti
        </GameResult>
      </div>
    );
  }

  const members = teams[teamIndex];
  const lap = Math.floor(turn / teams.length);
  return (
    <div className="space-y-4" style={themeStyle(TEAMS[teamIndex])}>
      {scoreboard}
      <p className="flex items-center justify-center gap-2 text-center text-lg font-semibold" aria-live="polite">
        <Medal className="h-6 w-6" aria-hidden />
        Risponde {members[lap % members.length]} · giro {lap + 1} di {TURNS_EACH}
      </p>
      <QuestionCard
        key={question.id}
        question={question}
        data={data}
        mode="battle"
        alreadySolved={false}
        onResult={(ok, xp) => {
          if (ok) setScores((prev) => prev.map((n, i) => (i === teamIndex ? n + xp : n)));
        }}
        onNext={() => setTurn((n) => n + 1)}
      />
    </div>
  );
}
