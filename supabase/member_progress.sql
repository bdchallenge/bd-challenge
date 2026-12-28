-- Punti e livelli nel profilo online di ogni iscritto. Da eseguire dopo members_access.sql.
-- Si può rieseguire senza perdere i punti.
begin;

create table if not exists public.member_progress (
  user_id uuid primary key references public.members (user_id) on delete cascade,
  points integer not null default 0 check (points >= 0),
  solved text[] not null default '{}',
  last_batch uuid,
  updated_at timestamptz not null default now()
);
alter table public.member_progress enable row level security;
revoke all on public.member_progress from public, anon, authenticated;

-- Aggiunge i punti fatti sul telefono e restituisce il totale. Lo stesso invio ripetuto
-- (per esempio dopo un'interruzione di rete) viene contato una volta sola.
create or replace function public.sync_progress(p_batch uuid, p_points integer, p_solved text[])
returns table (points integer, solved text[])
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_approved() then
    raise exception 'not_allowed';
  end if;
  insert into public.member_progress (user_id) values (auth.uid()) on conflict (user_id) do nothing;
  update public.member_progress p set
    points = p.points + least(greatest(coalesce(p_points, 0), 0), 5000),
    solved = coalesce((
      select array_agg(q.id::text) from public.questions q
      where q.id::text = any (p.solved || coalesce(p_solved, '{}'))
    ), '{}'),
    last_batch = p_batch,
    updated_at = now()
  where p.user_id = auth.uid() and p_batch is not null and p.last_batch is distinct from p_batch;
  return query select p.points, p.solved from public.member_progress p where p.user_id = auth.uid();
end;
$$;

revoke all on function public.sync_progress(uuid, integer, text[]) from public, anon;
grant execute on function public.sync_progress(uuid, integer, text[]) to authenticated;

notify pgrst, 'reload schema';
commit;

select 'Profili e punti: pronti' as esito;
