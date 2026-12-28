-- Risposta minima per il controllo automatico quotidiano (worker/index.js).
-- Non legge e non mostra nessun dato. Si può rieseguire.
create or replace function public.keep_alive() returns boolean
language sql stable set search_path = '' as $$ select true $$;
revoke all on function public.keep_alive() from public;
grant execute on function public.keep_alive() to anon, authenticated;
notify pgrst, 'reload schema';
select public.keep_alive() as controllo_automatico;
