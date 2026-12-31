-- Avvisi sul telefono per titolare e amministratori: nuove richieste di accesso e password da sbloccare.
-- Da eseguire nel SQL Editor dopo recovery_pin.sql. Si può rieseguire: i dispositivi attivati restano.
--
-- Una nuova richiesta crea un biglietto monouso e lo manda al Worker (worker/index.js), che lo scambia
-- con l'elenco dei dispositivi e la chiave di firma. La chiave nasce nell'app alla prima attivazione
-- e resta qui: nessun segreto nel repo o su Cloudflare. L'avviso non contiene nomi né email.
begin;

create extension if not exists pg_net;

create table if not exists public.push_keys (
  id boolean primary key default true check (id),
  public_key text not null,
  private_key jsonb not null
);
create table if not exists public.push_devices (
  endpoint text primary key check (endpoint ~ '^https://' and char_length(endpoint) < 2000),
  user_id uuid not null references public.members (user_id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.push_tickets (
  token_hash bytea primary key,
  endpoints text[] not null,
  created_at timestamptz not null default now(),
  claimed_at timestamptz
);
alter table public.push_keys enable row level security;
alter table public.push_devices enable row level security;
alter table public.push_tickets enable row level security;
revoke all on public.push_keys, public.push_devices, public.push_tickets from public, anon, authenticated;

-- 1. Usate dall'app, solo dagli amministratori.
create or replace function public.push_key() returns text
language sql stable security definer set search_path = '' as $$
  select public_key from public.push_keys where public.is_admin();
$$;

-- Vale la prima chiave salvata: tutti i dispositivi devono usare la stessa.
create or replace function public.setup_push(p_public text, p_private jsonb) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'not_allowed';
  end if;
  insert into public.push_keys (public_key, private_key) values (p_public, p_private) on conflict do nothing;
  return (select public_key from public.push_keys);
end;
$$;

create or replace function public.save_push(p_endpoint text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'not_allowed';
  end if;
  insert into public.push_devices (endpoint, user_id) values (p_endpoint, auth.uid())
  on conflict (endpoint) do update set user_id = excluded.user_id;
end;
$$;

create or replace function public.remove_push(p_endpoint text) returns void
language sql security definer set search_path = '' as $$
  delete from public.push_devices where endpoint = p_endpoint and user_id = auth.uid();
$$;

-- 2. Invio. Un problema qui non deve mai bloccare un'iscrizione.
create or replace function public.send_push(p_endpoints text[]) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_token text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  if coalesce(cardinality(p_endpoints), 0) = 0 then
    return;
  end if;
  delete from public.push_tickets where created_at < now() - interval '10 minutes';
  insert into public.push_tickets (token_hash, endpoints)
  values (sha256(convert_to(v_token, 'UTF8')), p_endpoints);
  perform net.http_post(
    url := 'https://bd-challenge.scrich933.workers.dev/api/avvisi',
    body := jsonb_build_object('ticket', v_token)
  );
exception when others then
  raise warning 'Avviso non inviato: %', sqlerrm;
end;
$$;

create or replace function public.notify_admins() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Come in Gestione: la password di un amministratore la sblocca solo il titolare.
  perform public.send_push(array(
    select d.endpoint
    from public.push_devices d
    join public.members a on a.user_id = d.user_id
    join public.members m on m.user_id = new.user_id
    where a.status = 'approved' and a.user_id <> m.user_id
      and ((a.role = 'owner' and m.role <> 'owner') or (a.role = 'admin' and m.role = 'member'))
  ));
  return null;
exception when others then
  return null;
end;
$$;

drop trigger if exists push_new_member on public.members;
create trigger push_new_member after insert on public.members
  for each row when (new.status = 'pending') execute function public.notify_admins();
drop trigger if exists push_new_reset on public.password_resets;
create trigger push_new_reset after insert on public.password_resets
  for each row execute function public.notify_admins();

-- Avviso di prova, solo sui propri dispositivi.
create or replace function public.test_push() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'not_allowed';
  end if;
  perform public.send_push(array(select endpoint from public.push_devices where user_id = auth.uid()));
end;
$$;

-- 3. Usate dal Worker: senza un biglietto valido non restituiscono e non cambiano nulla.
create or replace function public.claim_push(p_ticket text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_endpoints text[];
begin
  update public.push_tickets set claimed_at = now()
  where token_hash = sha256(convert_to(p_ticket, 'UTF8')) and claimed_at is null
    and created_at > now() - interval '5 minutes'
  returning endpoints into v_endpoints;
  if v_endpoints is null then
    return null;
  end if;
  return (select jsonb_build_object('public', public_key, 'private', private_key, 'endpoints', v_endpoints)
          from public.push_keys);
end;
$$;

-- Chiude il biglietto ed elimina i dispositivi che non esistono più.
create or replace function public.close_push(p_ticket text, p_gone text[]) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_endpoints text[];
begin
  delete from public.push_tickets
  where token_hash = sha256(convert_to(p_ticket, 'UTF8')) and claimed_at is not null
  returning endpoints into v_endpoints;
  delete from public.push_devices where endpoint = any (p_gone) and endpoint = any (v_endpoints);
end;
$$;

revoke all on function public.push_key(), public.setup_push(text, jsonb), public.save_push(text),
  public.remove_push(text), public.send_push(text[]), public.notify_admins(), public.test_push(),
  public.claim_push(text), public.close_push(text, text[]) from public, anon, authenticated;
grant execute on function public.push_key(), public.setup_push(text, jsonb), public.save_push(text),
  public.remove_push(text), public.test_push() to authenticated;
grant execute on function public.claim_push(text), public.close_push(text, text[]) to anon;

notify pgrst, 'reload schema';
commit;

select to_regprocedure('public.test_push()') is not null as avvisi_pronti;
