-- Sfida del giorno, giorni di fila, punti per le sfide 1 vs 1 e medaglie.
-- Da eseguire dopo kit_and_ranking.sql (e di nuovo, se si riesegue quello). Punti e iscritti restano.
begin;

create table if not exists public.member_stats (
  user_id uuid primary key references public.members (user_id) on delete cascade,
  streak integer not null default 0,
  best_streak integer not null default 0,
  last_day date,
  daily_day date,
  daily_points integer not null default 0,
  daily_count integer not null default 0,
  duel_wins integer not null default 0
);
alter table public.member_stats enable row level security;
revoke all on public.member_stats from public, anon, authenticated;

alter table public.duels add column if not exists winner uuid references public.members (user_id) on delete set null;
alter table public.duels add column if not exists reward integer;
alter table public.duels add column if not exists won_at timestamptz;

-- Il giorno cambia a mezzanotte in Italia, qualunque sia l'orologio del telefono.
create or replace function public.game_day() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'Europe/Rome')::date;
$$;

-- Uso interno: aggiunge punti al totale e al mese, e conta il giorno di gioco.
-- Premi: 100 punti al 7° giorno di fila, 500 ogni 30.
create or replace function public.add_points(p_user uuid, p_points integer) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_today date := public.game_day();
  v_stats public.member_stats;
  v_total integer := p_points;
begin
  insert into public.member_stats (user_id) values (p_user) on conflict (user_id) do nothing;
  select * into v_stats from public.member_stats where user_id = p_user for update;
  if v_stats.last_day is null or v_stats.last_day < v_today then
    v_stats.streak := case when v_stats.last_day = v_today - 1 then v_stats.streak + 1 else 1 end;
    update public.member_stats set streak = v_stats.streak, last_day = v_today,
      best_streak = greatest(best_streak, v_stats.streak)
    where user_id = p_user;
    v_total := v_total + case when v_stats.streak = 7 then 100 when v_stats.streak % 30 = 0 then 500 else 0 end;
  end if;
  if v_total <= 0 then
    return;
  end if;
  insert into public.member_progress as p (user_id, points) values (p_user, v_total)
  on conflict (user_id) do update set points = p.points + excluded.points, updated_at = now();
  insert into public.monthly_points as m (user_id, month, points)
  values (p_user, date_trunc('month', v_today)::date, v_total)
  on conflict (user_id, month) do update set points = m.points + excluded.points, updated_at = now();
end;
$$;

create or replace function public.sync_progress(p_batch uuid, p_points integer, p_solved text[])
returns table (points integer, solved text[])
language plpgsql security definer set search_path = '' as $$
declare
  v_points integer := least(greatest(coalesce(p_points, 0), 0), 5000);
begin
  if not public.is_approved() then
    raise exception 'not_allowed';
  end if;
  insert into public.member_progress (user_id) values (auth.uid()) on conflict (user_id) do nothing;
  update public.member_progress p set
    solved = coalesce((
      select array_agg(q.id::text) from public.questions q
      where q.id::text = any (p.solved || coalesce(p_solved, '{}'))
    ), '{}'),
    last_batch = p_batch,
    updated_at = now()
  where p.user_id = auth.uid() and p_batch is not null and p.last_batch is distinct from p_batch;
  if found and v_points > 0 then
    perform public.add_points(auth.uid(), v_points);
  end if;
  return query select p.points, p.solved from public.member_progress p where p.user_id = auth.uid();
end;
$$;

-- Tutto quello che serve a schermata iniziale e profilo.
create or replace function public.my_stats()
returns table (
  today date, streak integer, played_today boolean, best_streak integer, daily_done boolean,
  daily_points integer, daily_count integer, duel_wins integer, podiums integer
)
language sql stable security definer set search_path = '' as $$
  select public.game_day(),
    case when s.last_day >= public.game_day() - 1 then s.streak else 0 end,
    coalesce(s.last_day = public.game_day(), false),
    coalesce(s.best_streak, 0),
    coalesce(s.daily_day = public.game_day(), false),
    case when s.daily_day = public.game_day() then s.daily_points else 0 end,
    coalesce(s.daily_count, 0),
    coalesce(s.duel_wins, 0),
    (select count(*)::integer from (
      select mp.user_id, rank() over (partition by mp.month order by mp.points desc) as place
      from public.monthly_points mp
      join public.members a on a.user_id = mp.user_id and a.status = 'approved'
      where mp.month < date_trunc('month', public.game_day())::date and mp.points > 0
    ) r where r.user_id = m.user_id and r.place <= 3)
  from public.members m left join public.member_stats s on s.user_id = m.user_id
  where m.user_id = auth.uid() and m.status = 'approved';
$$;

-- Una volta al giorno. Chi inizia prima di mezzanotte può finire subito dopo.
create or replace function public.finish_daily(p_day date, p_points integer) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_points integer := least(greatest(coalesce(p_points, 0), 0), 300);
begin
  if not public.is_approved() then
    raise exception 'not_allowed';
  end if;
  insert into public.member_stats (user_id) values (auth.uid()) on conflict (user_id) do nothing;
  update public.member_stats set daily_day = p_day, daily_points = v_points, daily_count = daily_count + 1
  where user_id = auth.uid() and p_day between public.game_day() - 1 and public.game_day()
    and (daily_day is null or daily_day < p_day);
  if not found then
    raise exception 'daily_closed';
  end if;
  perform public.add_points(auth.uid(), v_points);
end;
$$;

-- Vittoria in una sfida tra iscritti: 50 punti, al massimo 3 volte al giorno e una sola per sfida.
-- Restituisce i punti ricevuti (0 oltre il limite), null se la vittoria è già dell'altra persona.
create or replace function public.claim_duel_win(p_duel uuid) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_duel public.duels;
begin
  if not public.is_approved() then
    raise exception 'not_allowed';
  end if;
  insert into public.member_stats (user_id) values (auth.uid()) on conflict (user_id) do nothing;
  -- Blocca la riga della persona: due richieste insieme non superano il limite.
  perform 1 from public.member_stats where user_id = auth.uid() for update;
  select * into v_duel from public.duels
  where id = p_duel and auth.uid() in (challenger, opponent)
    and challenger_answers is not null and opponent_answers is not null
  for update;
  if v_duel.id is null then
    raise exception 'not_allowed';
  end if;
  if v_duel.winner is not null then
    return case when v_duel.winner = auth.uid() then v_duel.reward end;
  end if;
  v_duel.reward := case when (
    select count(*) from public.duels
    where winner = auth.uid() and reward > 0 and (won_at at time zone 'Europe/Rome')::date = public.game_day()
  ) < 3 then 50 else 0 end;
  update public.duels set winner = auth.uid(), reward = v_duel.reward, won_at = now() where id = p_duel;
  update public.member_stats set duel_wins = duel_wins + 1 where user_id = auth.uid();
  perform public.add_points(auth.uid(), v_duel.reward);
  return v_duel.reward;
end;
$$;

revoke all on function public.game_day(), public.add_points(uuid, integer), public.my_stats(),
  public.finish_daily(date, integer), public.claim_duel_win(uuid),
  public.sync_progress(uuid, integer, text[]) from public, anon, authenticated;
grant execute on function public.my_stats(), public.finish_daily(date, integer), public.claim_duel_win(uuid),
  public.sync_progress(uuid, integer, text[]) to authenticated;

notify pgrst, 'reload schema';
commit;

select to_regprocedure('public.my_stats()') is not null
  and to_regprocedure('public.claim_duel_win(uuid)') is not null as premi_pronti;
