-- Gioco "Crea il tuo Kit" al posto di Battle Challenge e classifica mensile.
-- Da eseguire dopo member_progress.sql. Si può rieseguire senza doppioni e senza perdere punti.
begin;

-- 1. Il nuovo gioco. Battle Challenge viene nascosto, non cancellato: le sue domande restano negli altri giochi.
insert into public.games (slug, title, description, mode, is_active)
select 'crea-il-tuo-kit', 'Crea il tuo Kit', 'Leggi la richiesta e scegli i prodotti che stanno bene insieme', g.mode, true
from public.games g
where g.slug = 'routine-builder'
  and not exists (select 1 from public.games where slug = 'crea-il-tuo-kit');

update public.games set is_active = false where slug = 'battle-challenge';

create temporary table new_kits (prompt text, kit text[], wrong text[], explanation text) on commit drop;
insert into new_kits values
  ('Una cliente ha la pelle secca e vuole restare nella linea Hydrating. Prepara il suo kit per detergere, tonificare e idratare il viso.',
   array['Mousse Detergente Hydrating', 'Tonico Levigante', 'Crema-Gel Viso'],
   array['Tonico Emolliente', 'Crema Riattivante', 'Crema Effetto Ultra Lifting'],
   'Mousse, Tonico Levigante e Crema-Gel Viso fanno parte dello stesso set Hydrating (catalogo, pag. 157). Gli altri appartengono alle linee Renewing e Firming.'),
  ('Primi segni del tempo: prepara il kit Renewing per detergere, tonificare e idratare il viso.',
   array['Detergente in Schiuma Renewing', 'Tonico Emolliente', 'Crema Riattivante'],
   array['Mousse Detergente Hydrating', 'Tonico Levigante', 'Crema Effetto Ultra Lifting'],
   'Sono i prodotti del set Renewing (catalogo, pag. 158). Mousse e Tonico Levigante sono Hydrating, la Crema Effetto Ultra Lifting è Firming.'),
  ('Pelle grassa con imperfezioni: scegli il tonico, il gel localizzato per la sera e la maschera all''argilla.',
   array['Studio Tonico Anti-Imperfezioni', 'Studio Trattamento Anti-Imperfezioni', 'Signature Select Maschera Purificante'],
   array['LongXevity Crema Ricca Nutriente', 'Signature Select Maschera Idratante', 'Tonico Emolliente'],
   'Tonico e gel Anti-Imperfezioni lavorano insieme (catalogo, pag. 185), la Maschera Purificante è all''argilla (pag. 190).'),
  ('Una base viso opaca che duri tutto il giorno: serve un prodotto per coprire i difetti, uno per uniformare e uno per fissare.',
   array['Future Glow Siero Correttore', 'Ever Perfect Fondotinta Lunga Tenuta SPF 25', 'Ever Perfect Cipria Fissante'],
   array['Go Vibrant Eyeliner Alta Definizione', 'Go Vibrant Rossetto Satinato e Matte', 'Go Vibrant Mascara Volume 3-in-1'],
   'Il correttore copre (catalogo, pag. 198), il fondotinta uniforma (pag. 204) e la cipria fissa il trucco (pag. 205).'),
  ('Trucco occhi completo per una serata: colore sulle palpebre, linea precisa e ciglia lunghe che resistano all''acqua.',
   array['Go Vibrant Quartetto Ombretti', 'Go Vibrant Eyeliner Alta Definizione', 'Go Vibrant Mascara Lunghezza e Definizione'],
   array['Go Vibrant Fard Crema e Polvere', 'Go Vibrant Rossetto Satinato e Matte', 'Ever Perfect Cipria Fissante'],
   'Ombretti, eyeliner e mascara waterproof completano gli occhi (catalogo, pag. 206-209). Fard, rossetto e cipria sono per viso e labbra.'),
  ('Un adulto ha già lo spazzolino. Completa la sua igiene orale in 3 passaggi: spazzolare, pulire tra i denti, risciacquare.',
   array['Glister Dentifricio Multi-Azione', 'Glister Filo Interdentale', 'Glister Collutorio Multi-Azione'],
   array['Glister Kids Dentifricio', 'Glister Spray Rinfrescante', 'g&h Nourish Balsamo Labbra'],
   'Sono i 3 passaggi del sistema Glister (catalogo, pag. 217). Lo spray rinfresca soltanto l''alito e il dentifricio Kids è per i bambini.'),
  ('Una maglietta colorata si è macchiata: serve il necessario per spruzzare la macchia prima del lavaggio, lavare senza rovinare i colori e ammorbidire.',
   array['SA8 Pre-Wash Spray', 'SA8 Color Liquido Concentrato', 'SA8 Ammorbidente'],
   array['Dish Drops Detergente Liquido', 'L.O.C. Detergente Vetri', 'SA8 Delicato'],
   'Pre-Wash tratta la macchia, SA8 Color è per colorati e scuri, l''Ammorbidente completa il bucato. SA8 Delicato è per lana e seta.'),
  ('Pulizie di casa: fornelli unti, calcare in bagno e finestre con gli aloni. Un prodotto per ogni problema.',
   array['L.O.C. Detergente Cucina', 'L.O.C. Detergente Bagno', 'L.O.C. Detergente Vetri'],
   array['SA8 Everyday Fogli', 'Dish Drops Tavolette Lavastoviglie', 'SA8 Ammorbidente'],
   'La linea L.O.C. ha un detergente specifico per ogni ambiente: sgrassatore, anticalcare e vetri senza aloni.'),
  ('Dopo una cena: bicchieri da lavare a mano, una pentola incrostata e la lavastoviglie da avviare.',
   array['Dish Drops Detergente Liquido', 'Dish Drops Scrub Buds', 'Dish Drops Tavolette Lavastoviglie'],
   array['L.O.C. Detergente Bagno', 'SA8 Color Liquido Concentrato', 'L.O.C. Detergente Vetri'],
   'La linea Dish Drops copre tutto: concentrato per i piatti, pagliette per le incrostazioni e tavolette per la lavastoviglie (catalogo, pag. 263).'),
  ('Capelli danneggiati: scegli shampoo e balsamo, un trattamento fortificante e una lozione senza risciacquo.',
   array['Satinique Riparazione Intensa', 'Satinique Trattamento Riparazione Intensa', 'Satinique Lozione Riparazione Intensa'],
   array['Satinique Purificante', 'Satinique Shampoo Antiforfora', 'Satinique Tonico Anticaduta'],
   'I tre prodotti della linea Riparazione Intensa si usano insieme. Gli altri sono per sebo in eccesso, forfora e caduta.'),
  ('Regalo per un neonato: il necessario per il bagnetto, per la pelle dopo il bagno e per lavare i vestitini.',
   array['g&h Baby Bagnoschiuma e Shampoo', 'g&h Baby Lozione', 'SA8 Baby'],
   array['g&h Refresh Bagnoschiuma Esfoliante', 'g&h Protect Deodorante Spray', 'SA8 Smacchiante Candeggiante'],
   'La linea g&h Baby è adatta dai 0 mesi (catalogo, pag. 234) e SA8 Baby è pensato per i tessuti dei più piccoli (pag. 254).'),
  ('Inverno e pelle secca: scegli i prodotti per mani, piedi e labbra.',
   array['g&h Nourish Crema Mani', 'g&h Nourish Crema Piedi', 'g&h Nourish Balsamo Labbra'],
   array['g&h Protect Detergente Mani', 'g&h Refresh Bagnoschiuma Esfoliante', 'g&h Protect Deodorante Roll-on'],
   'La linea g&h Nourish nutre le zone più secche. Il Detergente Mani Protect igienizza ma non nutre.'),
  ('Allenamento intenso: una bevanda per iniziare, una per reintegrare gli elettroliti durante e le proteine per il recupero.',
   array['XS Pre-Workout Drink', 'XS Electrolyte Drink', 'XS Hydrolyzed Whey Protein Powder'],
   array['Nutrilite Sleep Easy', 'bodykey Tisana', 'Nutrilite Fibre Powder'],
   'Prima, durante e dopo: Pre-Workout (catalogo, pag. 96), Electrolyte Drink (pag. 97) e proteine del siero idrolizzate (pag. 98).'),
  ('Una base quotidiana per un adulto: un multivitaminico da una compressa, omega-3 e proteine vegetali.',
   array['Nutrilite Daily', 'Nutrilite Omega-3 Triple Strength', 'Nutrilite All Plant Protein'],
   array['Nutrilite Multivitaminico Masticabile', 'XS Hydrolyzed Whey Protein Powder', 'Nutrilite Kids Omega-3'],
   'È la composizione del Set Foundational Trio Daily (catalogo, pag. 31). Le proteine Whey sono del latte, gli altri due sono per bambini.'),
  ('Pausa pranzo con bodykey: un pasto istantaneo da bere, il contenitore per prepararlo e un''alternativa in barretta che sostituisca il pasto.',
   array['bodykey Frappé', 'bodykey Shaker', 'bodykey Barrette Sostitutive del Pasto'],
   array['XS High Protein Energy Bar', 'eSpring Borraccia', 'bodykey Tisana'],
   'Frappé e Shaker si usano insieme (catalogo, pag. 90) e le Barrette bodykey sostituiscono un pasto (pag. 88). La barretta XS è uno snack.'),
  ('Un bambino di 5 anni: scegli multivitaminico, omega-3 e calcio con magnesio adatti a lui.',
   array['Nutrilite Multivitaminico Masticabile', 'Nutrilite Kids Omega-3', 'Nutrilite Cal Mag Masticabile'],
   array['Nutrilite Daily', 'Nutrilite Omega-3 Triple Strength', 'Nutrilite Cal Mag D Plus'],
   'Sono i prodotti della sezione bambini (catalogo, pag. 77-79). Cal Mag Masticabile è adatto dai 4 anni. Gli altri sono le versioni per adulti.');

-- Ogni prodotto citato deve esistere ed essere visibile, altrimenti non cambia nulla.
do $$
declare
  missing text;
begin
  select string_agg(distinct n.name, ', ') into missing
  from new_kits k cross join lateral unnest(k.kit || k.wrong) as n(name)
  where not exists (
    select 1 from public.products p where p.name = n.name and p.is_active is not false
  );
  if missing is not null then
    raise exception 'Prodotti non trovati: %', missing;
  end if;
end;
$$;

insert into public.questions (game_id, category_id, prompt, explanation, hints, difficulty, xp_value, is_active)
select g.id, (select p.category_id from public.products p where p.name = k.kit[1] limit 1),
  k.prompt, k.explanation, jsonb_build_object('kit', k.kit, 'options', k.wrong), 'medium', 30, true
from new_kits k
join public.games g on g.slug = 'crea-il-tuo-kit'
where not exists (select 1 from public.questions q where q.game_id = g.id and q.prompt = k.prompt);

-- 2. Classifica: punti di ogni iscritto, mese per mese.
create table if not exists public.monthly_points (
  user_id uuid not null references public.members (user_id) on delete cascade,
  month date not null,
  points integer not null default 0 check (points >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, month)
);
create index if not exists monthly_points_month on public.monthly_points (month, points desc);
alter table public.monthly_points enable row level security;
revoke all on public.monthly_points from public, anon, authenticated;

-- rewards.sql la sostituisce con la versione che conta i giorni di fila: va rieseguito dopo questo file.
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
    points = p.points + v_points,
    solved = coalesce((
      select array_agg(q.id::text) from public.questions q
      where q.id::text = any (p.solved || coalesce(p_solved, '{}'))
    ), '{}'),
    last_batch = p_batch,
    updated_at = now()
  where p.user_id = auth.uid() and p_batch is not null and p.last_batch is distinct from p_batch;
  if found and v_points > 0 then
    insert into public.monthly_points as m (user_id, month, points)
    values (auth.uid(), date_trunc('month', now() at time zone 'Europe/Rome')::date, v_points)
    on conflict on constraint monthly_points_pkey
      do update set points = m.points + excluded.points, updated_at = now();
  end if;
  return query select p.points, p.solved from public.member_progress p where p.user_id = auth.uid();
end;
$$;

-- A pari punti si divide la posizione. Le email non vengono mai mostrate.
create or replace function public.monthly_ranking(p_previous boolean)
returns table (place bigint, full_name text, points integer, total integer, is_me boolean)
language sql stable security definer set search_path = '' as $$
  select rank() over (order by mp.points desc), m.full_name, mp.points,
    coalesce(pr.points, 0), m.user_id = auth.uid()
  from public.monthly_points mp
  join public.members m on m.user_id = mp.user_id and m.status = 'approved'
  left join public.member_progress pr on pr.user_id = mp.user_id
  where public.is_approved() and mp.points > 0
    and mp.month = (date_trunc('month', now() at time zone 'Europe/Rome')
      - case when p_previous then interval '1 month' else interval '0' end)::date
  order by mp.points desc, mp.updated_at
  limit 500;
$$;

revoke all on function public.sync_progress(uuid, integer, text[]), public.monthly_ranking(boolean) from public, anon;
grant execute on function public.sync_progress(uuid, integer, text[]), public.monthly_ranking(boolean) to authenticated;

notify pgrst, 'reload schema';
commit;

select
  (select count(*) from public.games where is_active) as giochi,
  (select count(*) from public.questions q join public.games g on g.id = q.game_id
   where g.slug = 'crea-il-tuo-kit') as kit,
  (select count(*) from public.questions where is_active) as domande;
