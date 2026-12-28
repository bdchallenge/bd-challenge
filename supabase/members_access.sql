-- Accesso riservato agli incaricati approvati. Da eseguire nel SQL Editor di Supabase.
-- Si può rieseguire senza perdere le iscrizioni. In caso di errore non cambia nulla.
--
-- Ruoli: 'owner' (titolare) approva e nomina gli amministratori;
--        'admin' accetta, rifiuta e rimuove gli incaricati; 'member' gioca.
-- Il titolare si nomina una sola volta, dopo essersi registrato nell'app:
--   update public.members set status = 'approved', role = 'owner' where email = 'LA-TUA-EMAIL';
begin;

-- 1. Iscrizioni.
create table if not exists public.members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 60),
  email text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  role text not null default 'member' check (role in ('member', 'admin', 'owner')),
  requested_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by uuid references auth.users (id) on delete set null
);

create or replace function public.is_approved() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.members where user_id = auth.uid() and status = 'approved'
  );
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.members
    where user_id = auth.uid() and status = 'approved' and role in ('admin', 'owner')
  );
$$;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.members
    where user_id = auth.uid() and status = 'approved' and role = 'owner'
  );
$$;

-- Ognuno vede la propria iscrizione, gli amministratori tutte. Nessuno scrive direttamente:
-- le modifiche passano solo dalle funzioni qui sotto.
alter table public.members enable row level security;
revoke all on public.members from public, anon, authenticated;
grant select on public.members to authenticated;
drop policy if exists "members_read" on public.members;
create policy "members_read" on public.members for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

-- 2. Funzioni usate dall'app.
create or replace function public.request_access(p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_email text;
begin
  select email into v_email from auth.users where id = auth.uid();
  if v_email is null then
    raise exception 'account_missing';
  end if;
  insert into public.members (user_id, full_name, email)
  values (auth.uid(), left(btrim(p_name), 60), v_email)
  on conflict (user_id) do nothing;
end;
$$;

create or replace function public.decide_access(p_user uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'not_allowed';
  end if;
  update public.members
  set status = case when p_approve then 'approved' else 'rejected' end,
      decided_at = now(), decided_by = auth.uid()
  where user_id = p_user and role = 'member';
  if not found then
    raise exception 'not_allowed';
  end if;
end;
$$;

create or replace function public.set_admin(p_user uuid, p_admin boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_owner() then
    raise exception 'not_allowed';
  end if;
  update public.members set role = case when p_admin then 'admin' else 'member' end
  where user_id = p_user and status = 'approved' and role <> 'owner';
  if not found then
    raise exception 'not_allowed';
  end if;
end;
$$;

-- Elimina l'account con punti e sfide.
create or replace function public.remove_member(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin()
     or not exists (select 1 from public.members where user_id = p_user and role = 'member') then
    raise exception 'not_allowed';
  end if;
  delete from auth.users where id = p_user;
end;
$$;

revoke all on function public.is_approved(), public.is_admin(), public.is_owner(),
  public.request_access(text), public.decide_access(uuid, boolean),
  public.set_admin(uuid, boolean), public.remove_member(uuid) from public, anon;
grant execute on function public.is_approved(), public.is_admin(), public.is_owner(),
  public.request_access(text), public.decide_access(uuid, boolean),
  public.set_admin(uuid, boolean), public.remove_member(uuid) to authenticated;

-- 3. Catalogo, giochi e domande: solo per gli incaricati approvati.
-- I GRANT coprono solo le colonne usate dall'app (vedi src/lib/data.ts).
revoke select on public.categories, public.products, public.games, public.questions from public, anon;

grant usage on schema public to authenticated;
grant select (id, name, sort_order) on public.categories to authenticated;
grant select (id, name, category_id, image_url, image_fallback, description)
  on public.products to authenticated;
grant select (id, slug, title, description, is_active) on public.games to authenticated;
grant select (id, game_id, category_id, product_id, prompt, explanation, hints,
              difficulty, xp_value, is_active)
  on public.questions to authenticated;

do $$
declare
  t text;
begin
  foreach t in array array['categories', 'products', 'games', 'questions'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "pwa_public_read" on public.%I', t);
    execute format('drop policy if exists "members_only" on public.%I', t);
    -- Restrittiva: vale anche se esistono altre regole più permissive.
    execute format('create policy "members_only" on public.%I as restrictive for select '
      'to authenticated using ((select public.is_approved()))', t);
    execute format('drop policy if exists "members_read" on public.%I', t);
    execute format('create policy "members_read" on public.%I for select to authenticated using (%s)',
      t, case t when 'categories' then 'true' when 'products' then 'is_active is not false' else 'is_active' end);
  end loop;
end;
$$;

-- 4. Sfide 1 vs 1 tra iscritti: ognuno gioca quando vuole, sulle stesse domande.
create table if not exists public.duels (
  id uuid primary key default gen_random_uuid(),
  challenger uuid not null references public.members (user_id) on delete cascade,
  opponent uuid not null references public.members (user_id) on delete cascade,
  questions jsonb not null,
  challenger_answers jsonb,
  opponent_answers jsonb,
  declined boolean not null default false,
  challenger_seen boolean not null default false,
  opponent_seen boolean not null default false,
  created_at timestamptz not null default now(),
  check (challenger <> opponent)
);
create index if not exists duels_challenger on public.duels (challenger, created_at desc);
create index if not exists duels_opponent on public.duels (opponent, created_at desc);

-- Nessun accesso diretto: le risposte dell'avversario si vedono solo dopo aver giocato.
alter table public.duels enable row level security;
revoke all on public.duels from public, anon, authenticated;

create or replace function public.list_opponents()
returns table (user_id uuid, full_name text)
language sql stable security definer set search_path = '' as $$
  select m.user_id, m.full_name from public.members m
  where public.is_approved() and m.status = 'approved' and m.user_id <> auth.uid()
  order by m.full_name;
$$;

create or replace function public.create_duel(p_opponent uuid, p_questions jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  if not public.is_approved() or p_opponent = auth.uid() or not exists (
    select 1 from public.members where user_id = p_opponent and status = 'approved'
  ) then
    raise exception 'not_allowed';
  end if;
  if jsonb_typeof(p_questions) <> 'array' or jsonb_array_length(p_questions) not between 1 and 20
     or length(p_questions::text) > 20000 then
    raise exception 'not_allowed';
  end if;
  if exists (
    select 1 from public.duels
    where challenger = auth.uid() and opponent = p_opponent and not declined
      and (challenger_answers is null or opponent_answers is null)
      and created_at > now() - interval '7 days'
  ) then
    raise exception 'duel_open';
  end if;
  delete from public.duels where created_at < now() - interval '90 days';
  insert into public.duels (challenger, opponent, questions)
  values (auth.uid(), p_opponent, p_questions) returning id into v_id;
  return v_id;
end;
$$;

-- Le sfide non concluse scadono dopo 7 giorni, i risultati restano visibili per 30.
create or replace function public.list_duels()
returns table (
  id uuid, sent boolean, opponent_name text, questions jsonb, my_answers jsonb,
  opponent_answers jsonb, opponent_done boolean, declined boolean, seen boolean, created_at timestamptz
)
language sql stable security definer set search_path = '' as $$
  select d.id, d.challenger = auth.uid(), m.full_name, d.questions,
    case when d.challenger = auth.uid() then d.challenger_answers else d.opponent_answers end,
    case when d.challenger_answers is null or d.opponent_answers is null then null
         when d.challenger = auth.uid() then d.opponent_answers else d.challenger_answers end,
    case when d.challenger = auth.uid() then d.opponent_answers else d.challenger_answers end is not null,
    d.declined,
    case when d.challenger = auth.uid() then d.challenger_seen else d.opponent_seen end,
    d.created_at
  from public.duels d
  join public.members m
    on m.user_id = case when d.challenger = auth.uid() then d.opponent else d.challenger end
  where public.is_approved() and auth.uid() in (d.challenger, d.opponent)
    and d.created_at > now() - case
      when d.challenger_answers is not null and d.opponent_answers is not null then interval '30 days'
      else interval '7 days' end
  order by d.created_at desc
  limit 60;
$$;

create or replace function public.submit_duel(p_duel uuid, p_answers jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_approved() or jsonb_typeof(p_answers) <> 'array' or length(p_answers::text) > 10000 then
    raise exception 'not_allowed';
  end if;
  update public.duels set
    challenger_answers = case when challenger = auth.uid() then p_answers else challenger_answers end,
    opponent_answers = case when opponent = auth.uid() then p_answers else opponent_answers end,
    challenger_seen = challenger = auth.uid() and opponent_answers is not null,
    opponent_seen = opponent = auth.uid() and challenger_answers is not null
  where id = p_duel and not declined and jsonb_array_length(p_answers) = jsonb_array_length(questions)
    and ((challenger = auth.uid() and challenger_answers is null)
      or (opponent = auth.uid() and opponent_answers is null));
  if not found then
    raise exception 'not_allowed';
  end if;
end;
$$;

create or replace function public.decline_duel(p_duel uuid) returns void
language sql security definer set search_path = '' as $$
  update public.duels set declined = true, opponent_seen = true
  where id = p_duel and opponent = auth.uid() and opponent_answers is null and public.is_approved();
$$;

create or replace function public.mark_duel_seen(p_duel uuid) returns void
language sql security definer set search_path = '' as $$
  update public.duels set
    challenger_seen = challenger_seen or challenger = auth.uid(),
    opponent_seen = opponent_seen or opponent = auth.uid()
  where id = p_duel and auth.uid() in (challenger, opponent)
    and (declined or (challenger_answers is not null and opponent_answers is not null));
$$;

revoke all on function public.list_opponents(), public.create_duel(uuid, jsonb), public.list_duels(),
  public.submit_duel(uuid, jsonb), public.decline_duel(uuid), public.mark_duel_seen(uuid) from public, anon;
grant execute on function public.list_opponents(), public.create_duel(uuid, jsonb), public.list_duels(),
  public.submit_duel(uuid, jsonb), public.decline_duel(uuid), public.mark_duel_seen(uuid) to authenticated;

commit;

-- Controllo finale. "trigger_registrazione" elenca eventuali automatismi già presenti sulle iscrizioni.
select
  (select count(*) from public.members) as iscritti,
  has_any_column_privilege('anon', 'public.questions', 'select') as domande_pubbliche,
  (select string_agg(tgname, ', ') from pg_trigger
   where tgrelid = 'auth.users'::regclass and not tgisinternal) as trigger_registrazione;
