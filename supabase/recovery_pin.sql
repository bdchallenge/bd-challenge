-- Password dimenticata con PIN personale, senza email. Da eseguire dopo members_access.sql.
-- Si può rieseguire: PIN e richieste restano.
-- 1. Ogni iscritto sceglie un PIN di 6 cifre: con email e PIN cambia la password da solo.
-- 2. Chi ha dimenticato anche il PIN riceve un codice sullo schermo e un amministratore approva.
--    Gli amministratori approvano gli incaricati, il titolare anche gli amministratori.
-- Se il titolare dimentica password e PIN, si approva da qui con il codice mostrato dall'app:
--   update public.password_resets set approved_at = now() where code = 'CODICE';
begin;

create extension if not exists pgcrypto with schema extensions;

-- Il PIN è salvato cifrato e nessuno può leggere la tabella dall'app.
create table if not exists public.recovery_pins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  pin_hash text not null,
  failures integer not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.recovery_pins enable row level security;
revoke all on public.recovery_pins from public, anon, authenticated;

create table if not exists public.password_resets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.members (user_id) on delete cascade,
  token_hash bytea not null unique,
  code text not null,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  closed_at timestamptz
);
create index if not exists password_resets_user on public.password_resets (user_id);
alter table public.password_resets enable row level security;
revoke all on public.password_resets from public, anon, authenticated;

create or replace function public.has_recovery_pin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.recovery_pins where user_id = auth.uid());
$$;

-- Il primo PIN si sceglie liberamente, per cambiarlo serve la password.
create or replace function public.set_recovery_pin(p_pin text, p_password text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'not_allowed';
  end if;
  if p_pin is null or p_pin !~ '^[0-9]{6}$' or p_pin ~ '^(.)\1*$'
     or position(p_pin in '01234567890') > 0 or position(p_pin in '09876543210') > 0 then
    raise exception 'weak_pin';
  end if;
  if public.has_recovery_pin() and not exists (
    select 1 from auth.users u
    where u.id = auth.uid() and u.encrypted_password = extensions.crypt(p_password, u.encrypted_password)
  ) then
    raise exception 'wrong_password';
  end if;
  insert into public.recovery_pins (user_id, pin_hash)
  values (auth.uid(), extensions.crypt(p_pin, extensions.gen_salt('bf', 10)))
  on conflict (user_id) do update
    set pin_hash = excluded.pin_hash, failures = 0, locked_until = null, updated_at = now();
end;
$$;

-- Uso interno: nessuno può chiamarla dall'app.
create or replace function public.apply_new_password(p_user uuid, p_password text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf', 10)),
    updated_at = now()
  where id = p_user;
  -- Chi era entrato con la vecchia password deve rientrare; le altre richieste decadono.
  delete from auth.sessions where user_id = p_user;
  update public.password_resets set closed_at = now() where user_id = p_user and closed_at is null;
end;
$$;

-- Risponde 'ok', 'wrong' o 'locked'. Un errore SQL annullerebbe il conteggio dei tentativi,
-- quindi il PIN sbagliato è una risposta normale. Blocco: 1 ora al 5° errore, poi 24 ore ogni 5.
create or replace function public.reset_password_with_pin(p_email text, p_pin text, p_password text)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_pin public.recovery_pins;
begin
  if p_password is null or char_length(p_password) < 8 or octet_length(p_password) > 72 then
    raise exception 'weak_password';
  end if;
  select r.* into v_pin from public.recovery_pins r
  join public.members m on m.user_id = r.user_id
  where lower(m.email) = lower(btrim(p_email))
  for update of r;
  if v_pin.user_id is null then
    return 'wrong';
  end if;
  if v_pin.locked_until > now() then
    return 'locked';
  end if;
  if v_pin.pin_hash is distinct from extensions.crypt(coalesce(p_pin, ''), v_pin.pin_hash) then
    update public.recovery_pins set
      failures = failures + 1,
      locked_until = case
        when failures + 1 = 5 then now() + interval '1 hour'
        when (failures + 1) % 5 = 0 then now() + interval '24 hours' end
    where user_id = v_pin.user_id;
    return case when (v_pin.failures + 1) % 5 = 0 then 'locked' else 'wrong' end;
  end if;
  update public.recovery_pins set failures = 0, locked_until = null where user_id = v_pin.user_id;
  perform public.apply_new_password(v_pin.user_id, p_password);
  return 'ok';
end;
$$;

-- Risponde allo stesso modo anche per email sconosciute: non rivela chi è iscritto.
create or replace function public.request_password_reset(p_email text)
returns table (token text, code text)
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid;
  v_token text := encode(extensions.gen_random_bytes(32), 'hex');
  v_code text := lpad(((('x' || encode(extensions.gen_random_bytes(4), 'hex'))::bit(32)::bigint) % 1000000)::text, 6, '0');
begin
  delete from public.password_resets r where r.created_at < now() - interval '7 days';
  select m.user_id into v_user from public.members m where lower(m.email) = lower(btrim(p_email));
  if v_user is not null and (
    select count(*) from public.password_resets r
    where r.user_id = v_user and r.closed_at is null and r.created_at > now() - interval '48 hours'
  ) < 3 then
    insert into public.password_resets (user_id, token_hash, code)
    values (v_user, sha256(convert_to(v_token, 'UTF8')), v_code);
  end if;
  return query select v_token, v_code;
end;
$$;

create or replace function public.password_reset_status(p_token text) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select case
      when r.closed_at is not null or r.created_at < now() - interval '48 hours' then 'closed'
      when r.approved_at is not null then 'approved'
      else 'pending' end
    from public.password_resets r where r.token_hash = sha256(convert_to(p_token, 'UTF8'))
  ), 'pending');
$$;

-- Chi passa da qui ha dimenticato il PIN: ne sceglie uno nuovo al prossimo ingresso.
create or replace function public.complete_password_reset(p_token text, p_password text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid;
begin
  if p_password is null or char_length(p_password) < 8 or octet_length(p_password) > 72 then
    raise exception 'weak_password';
  end if;
  update public.password_resets set closed_at = now()
  where token_hash = sha256(convert_to(p_token, 'UTF8')) and approved_at is not null
    and closed_at is null and created_at > now() - interval '48 hours'
  returning user_id into v_user;
  if v_user is null then
    raise exception 'reset_closed';
  end if;
  delete from public.recovery_pins where user_id = v_user;
  perform public.apply_new_password(v_user, p_password);
end;
$$;

create or replace function public.list_password_resets()
returns table (id uuid, full_name text, email text, code text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.id, m.full_name, m.email, r.code, r.created_at
  from public.password_resets r join public.members m on m.user_id = r.user_id
  where public.is_admin() and r.approved_at is null and r.closed_at is null
    and r.created_at > now() - interval '48 hours'
    and (m.role = 'member' or (m.role = 'admin' and public.is_owner()))
  order by r.created_at;
$$;

create or replace function public.decide_password_reset(p_id uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.password_resets r set
    approved_at = case when p_approve then now() end,
    closed_at = case when p_approve then null else now() end
  from public.members m
  where r.id = p_id and m.user_id = r.user_id and r.approved_at is null and r.closed_at is null
    and public.is_admin() and (m.role = 'member' or (m.role = 'admin' and public.is_owner()));
  if not found then
    raise exception 'not_allowed';
  end if;
end;
$$;

revoke all on function public.has_recovery_pin(), public.set_recovery_pin(text, text),
  public.apply_new_password(uuid, text), public.reset_password_with_pin(text, text, text),
  public.request_password_reset(text), public.password_reset_status(text),
  public.complete_password_reset(text, text), public.list_password_resets(),
  public.decide_password_reset(uuid, boolean) from public, anon, authenticated;
grant execute on function public.reset_password_with_pin(text, text, text),
  public.request_password_reset(text), public.password_reset_status(text),
  public.complete_password_reset(text, text) to anon, authenticated;
grant execute on function public.has_recovery_pin(), public.set_recovery_pin(text, text),
  public.list_password_resets(), public.decide_password_reset(uuid, boolean) to authenticated;

-- L'app vede subito le funzioni nuove.
notify pgrst, 'reload schema';
commit;

-- Controllo finale: deve comparire "true".
select has_table_privilege(current_user, 'auth.users', 'update')
  and has_table_privilege(current_user, 'auth.sessions', 'delete')
  and to_regprocedure('extensions.crypt(text,text)') is not null as pin_pronto;
