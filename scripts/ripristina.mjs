// Trasforma una copia di sicurezza (.json) negli script SQL per rimettere i dati.
// Uso: npm run ripristina -- "C:/percorso/bd-challenge-copia-AAAA-MM-GG.json"
// Crea accanto alla copia:
//   1-contenuti.sql  catalogo, giochi e domande (crea le tabelle se mancano)
//   2-punti.sql      punti, livelli e premi, abbinati per email agli iscritti già accettati
// In un progetto Supabase nuovo, tra il primo e il secondo si eseguono gli script di supabase/:
// members_access, member_progress, kit_and_ranking, rewards, recovery_pin, backup, keep_alive.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const file = process.argv[2];
if (!file) throw new Error('Indica il file della copia.');
const backup = JSON.parse(readFileSync(file, 'utf8'));
if (backup.app !== 'bd-challenge' || backup.version !== 1) throw new Error('Questo file non è una copia di BD CHALLENGE.');

const id = (name) => `"${name.replaceAll('"', '""')}"`;
const text = (value) => `'${String(value).replaceAll("'", "''")}'`;
const json = (value) => `${text(JSON.stringify(value))}::jsonb`;
const TABLES = ['categories', 'products', 'games', 'questions'];

const enums = new Map();
const create = [];
const constraints = [];
const rows = [];
for (const table of TABLES) {
  const { columns, constraints: rules } = backup.schema[table];
  for (const column of columns) if (column.enum) enums.set(column.type, column.enum);
  const stored = columns.filter((column) => !column.generated);
  create.push(
    `create table if not exists public.${table} (\n` +
      stored
        .map((c) => `  ${id(c.name)} ${c.type}${c.default ? ` default ${c.default}` : ''}${c.required ? ' not null' : ''}`)
        .join(',\n') +
      '\n);'
  );
  // Solo se la tabella è appena stata creata: quelle esistenti hanno già le loro regole.
  constraints.push(
    `if not exists (select 1 from pg_constraint where conrelid = 'public.${table}'::regclass and contype = 'p') then\n` +
      rules.map((rule) => `    alter table public.${table} add ${rule};`).join('\n') +
      '\n  end if;'
  );
  const names = stored.map((c) => id(c.name));
  rows.push(
    `insert into public.${table} (${names.join(', ')})\n` +
      `select ${names.join(', ')} from jsonb_populate_recordset(null::public.${table}, ${json(backup.tables[table])})\n` +
      `on conflict (id) do update set ${names.filter((n) => n !== '"id"').map((n) => `${n} = excluded.${n}`).join(', ')};`
  );
}

const contents = `-- Contenuti della copia del ${backup.created_at}. Le voci aggiunte dopo restano.
begin;
${[...enums]
  .map(([type, labels]) => `do $$ begin create type ${type} as enum (${labels.map(text).join(', ')}); exception when duplicate_object then null; end $$;`)
  .join('\n')}
${create.join('\n')}
do $$ begin
  ${constraints.join('\n  ')}
end $$;
${TABLES.map((t) => `alter table public.${t} enable row level security;`).join('\n')}
${rows.join('\n')}
commit;
select (select count(*) from public.products) as prodotti, (select count(*) from public.questions) as domande;
`;

const points = `-- Punti della copia del ${backup.created_at}. Non toglie mai punti fatti dopo.
-- Vale per gli iscritti già accettati: si può rieseguire quando se ne aggiungono altri.
-- Ruoli e approvazioni non si ripristinano da soli: li decide il titolare nell'app.
begin;
create temp table copia on commit drop as
select m.user_id, r.* from jsonb_to_recordset(${json(backup.members)})
  as r(email text, points integer, solved jsonb, stats jsonb, months jsonb)
join public.members m on lower(m.email) = lower(r.email) and m.status = 'approved';

insert into public.member_progress as p (user_id, points, solved)
select user_id, points, array(select jsonb_array_elements_text(solved)) from copia
on conflict (user_id) do update set points = greatest(p.points, excluded.points),
  solved = array(select distinct unnest(p.solved || excluded.solved)), updated_at = now();

insert into public.monthly_points as mp (user_id, month, points)
select c.user_id, x.month, x.points from copia c
cross join lateral jsonb_to_recordset(c.months) as x(month date, points integer)
on conflict (user_id, month) do update set points = greatest(mp.points, excluded.points);

insert into public.member_stats as s (user_id, streak, best_streak, last_day, daily_day, daily_points, daily_count, duel_wins)
select c.user_id, x.streak, x.best_streak, x.last_day, x.daily_day, x.daily_points, x.daily_count, x.duel_wins
from copia c cross join lateral jsonb_populate_record(null::public.member_stats, c.stats) x
where jsonb_typeof(c.stats) = 'object'
on conflict (user_id) do update set
  streak = case when s.last_day >= excluded.last_day then s.streak else excluded.streak end,
  last_day = greatest(s.last_day, excluded.last_day),
  daily_points = case when s.daily_day >= excluded.daily_day then s.daily_points else excluded.daily_points end,
  daily_day = greatest(s.daily_day, excluded.daily_day),
  best_streak = greatest(s.best_streak, excluded.best_streak),
  daily_count = greatest(s.daily_count, excluded.daily_count),
  duel_wins = greatest(s.duel_wins, excluded.duel_wins);
commit;
select m.full_name as nome, m.email, coalesce(p.points, 0) as punti
from public.members m left join public.member_progress p on p.user_id = m.user_id order by m.full_name;
`;

const folder = dirname(file);
writeFileSync(join(folder, '1-contenuti.sql'), contents);
writeFileSync(join(folder, '2-punti.sql'), points);
console.log(`Creati 1-contenuti.sql e 2-punti.sql in ${folder} (${backup.members.length} iscritti nella copia).`);
