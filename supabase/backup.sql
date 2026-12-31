-- Copia di sicurezza scaricabile dall'app (Gestione), solo dal titolare. Si può rieseguire.
-- Contiene catalogo, giochi, domande, iscritti, punti e premi.
-- Password e PIN restano fuori apposta, anche cifrati: il file può finire in mani sbagliate.
begin;

create or replace function public.export_backup() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_result jsonb;
  v_rows jsonb;
  t text;
begin
  if not public.is_owner() then
    raise exception 'not_allowed';
  end if;
  v_result := jsonb_build_object('app', 'bd-challenge', 'version', 1, 'created_at', now(),
    'tables', '{}'::jsonb, 'schema', '{}'::jsonb);
  foreach t in array array['categories', 'products', 'games', 'questions'] loop
    execute format('select coalesce(jsonb_agg(to_jsonb(x) order by x.id), ''[]'') from public.%I x', t) into v_rows;
    v_result := jsonb_set(v_result, array['tables', t], v_rows);
    -- Serve solo per ricreare le tabelle in un progetto nuovo.
    v_result := jsonb_set(v_result, array['schema', t], jsonb_build_object(
      'columns', (
        select jsonb_agg(jsonb_build_object(
          'name', a.attname, 'type', format_type(a.atttypid, a.atttypmod), 'required', a.attnotnull,
          'default', case when a.attgenerated = '' then pg_get_expr(d.adbin, d.adrelid) end,
          'generated', a.attgenerated <> '',
          'enum', (select jsonb_agg(e.enumlabel order by e.enumsortorder) from pg_catalog.pg_enum e where e.enumtypid = a.atttypid)
        ) order by a.attnum)
        from pg_catalog.pg_attribute a
        left join pg_catalog.pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
        where a.attrelid = format('public.%I', t)::regclass and a.attnum > 0 and not a.attisdropped),
      'constraints', (
        select coalesce(jsonb_agg(pg_get_constraintdef(c.oid) order by c.contype = 'f', c.contype <> 'p', c.conname), '[]')
        from pg_catalog.pg_constraint c
        where c.conrelid = format('public.%I', t)::regclass and c.contype in ('p', 'u', 'c', 'f'))
    ));
  end loop;
  select coalesce(jsonb_agg(jsonb_build_object(
      'full_name', m.full_name, 'email', m.email, 'status', m.status, 'role', m.role, 'requested_at', m.requested_at,
      'points', coalesce(p.points, 0), 'solved', coalesce(to_jsonb(p.solved), '[]'),
      'stats', to_jsonb(s) - 'user_id',
      'months', (select coalesce(jsonb_agg(jsonb_build_object('month', mp.month, 'points', mp.points) order by mp.month), '[]')
                 from public.monthly_points mp where mp.user_id = m.user_id)
    ) order by m.requested_at), '[]') into v_rows
  from public.members m
  left join public.member_progress p on p.user_id = m.user_id
  left join public.member_stats s on s.user_id = m.user_id;
  return jsonb_set(v_result, '{members}', v_rows);
end;
$$;

revoke all on function public.export_backup() from public, anon, authenticated;
grant execute on function public.export_backup() to authenticated;

notify pgrst, 'reload schema';
commit;

select to_regprocedure('public.export_backup()') is not null as copia_pronta;
