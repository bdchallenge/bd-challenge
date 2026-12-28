-- Aggiornamento catalogo e giochi BD CHALLENGE (fonte: catalogo prodotti Amway Italia).
-- Da eseguire UNA volta nel SQL Editor del progetto copaszcmqrngpqdbxhps, dopo public_read.sql.
-- È una transazione unica: se qualcosa non torna, non viene modificato nulla.
-- Rieseguirlo non crea doppioni.
begin;

-- 0. Colonne obbligatorie: products.features parte vuota se non ha già un valore predefinito;
--    se ne esistono altre non previste, lo script si ferma e le elenca tutte.
do $$
declare
  features_type text;
  missing text;
begin
  select data_type into features_type from information_schema.columns
  where table_schema = 'public' and table_name = 'products' and column_name = 'features'
    and is_nullable = 'NO' and column_default is null;
  if features_type = 'ARRAY' then
    alter table public.products alter column features set default '{}';
  elsif features_type in ('json', 'jsonb') then
    alter table public.products alter column features set default '[]';
  elsif features_type = 'text' then
    alter table public.products alter column features set default '';
  end if;

  select string_agg(table_name || '.' || column_name || ' (' || data_type || ')', ', ') into missing
  from information_schema.columns
  where table_schema = 'public' and is_nullable = 'NO' and column_default is null
    and is_identity = 'NO' and is_generated = 'NEVER'
    and (table_name, column_name) not in (
      ('games', 'slug'), ('games', 'title'), ('games', 'description'), ('games', 'mode'), ('games', 'is_active'),
      ('products', 'name'), ('products', 'category_id'), ('products', 'image_url'),
      ('products', 'image_fallback'), ('products', 'description'),
      ('questions', 'game_id'), ('questions', 'product_id'), ('questions', 'category_id'), ('questions', 'prompt'),
      ('questions', 'explanation'), ('questions', 'hints'), ('questions', 'difficulty'),
      ('questions', 'xp_value'), ('questions', 'is_active'))
    and table_name in ('games', 'products', 'questions');
  if missing is not null then
    raise exception 'Colonne obbligatorie non previste: %', missing;
  end if;
end $$;

-- 1. Categorie doppie: i contenuti passano alla categoria del catalogo, i doppioni spariscono.
create temp table merge_map (old_name text, new_name text) on commit drop;
insert into merge_map values
  ('Nutrilite & Integratori', 'Integratori di base'),
  ('XS Energy', 'Sport e stile di vita attivo'),
  ('Artistry Skincare & Makeup', 'Artistry Skin Nutrition'),
  ('Cura della Persona', 'Cura del corpo g&h'),
  ('Cura della Casa', 'Casa: bucato, superfici e stoviglie'),
  ('iCook Cucina', 'Cucina iCook'),
  ('eSpring Acqua', 'Acqua e aria'),
  ('Atmosphere Aria', 'Acqua e aria');

update public.products p set category_id = n.id
from merge_map m
join public.categories o on o.name = m.old_name
join public.categories n on n.name = m.new_name
where p.category_id = o.id;

update public.questions q set category_id = n.id
from merge_map m
join public.categories o on o.name = m.old_name
join public.categories n on n.name = m.new_name
where q.category_id = o.id;

delete from public.categories c
where (c.name in (select old_name from merge_map)
       or c.name in ('Beauty', 'Nutrition', 'Home', 'Personal Care', 'Systems'))
  and not exists (select 1 from public.products p where p.category_id = c.id)
  and not exists (select 1 from public.questions q where q.category_id = c.id);

-- 2. Voci generiche, doppioni di prodotti reali: nascoste, non cancellate.
--    Per ripristinarne una: update public.products set is_active = true where name = '...';
update public.questions set product_id = (select id from public.products where name = 'iCook Set Prestige')
where product_id = (select id from public.products where name = 'Batteria iCook');

update public.questions set
  product_id = null,
  prompt = 'Quale linea unisce carbone attivo e tecnologia UV per l''acqua di casa?',
  explanation = 'eSpring è la linea per il trattamento dell''acqua che combina filtro a carbone e tecnologia UV.'
where product_id = (select id from public.products where name = 'Sistema Trattamento Acqua eSpring');

update public.products set is_active = false
where name in ('Artistry Skin Nutrition', 'G&H Refresh / Nourish', 'SA8 & L.O.C.', 'Batteria iCook',
               'Sistema Trattamento Acqua eSpring', 'Purificatore d''Aria Atmosphere');

drop policy if exists "pwa_public_read" on public.products;
create policy "pwa_public_read" on public.products
  for select to anon, authenticated using (is_active is not false);

-- 3. Foto mancanti (file in public/catalog, serviti dall'app).
update public.products set
  image_url = '/catalog/nutrilite-double-x.webp', image_fallback = false,
  description = 'Multivitaminico e multiminerale con 22 ingredienti di origine vegetale.'
where name = 'Nutrilite Double X';
update public.products set
  image_url = '/catalog/xs-power-drink.webp', image_fallback = false,
  description = 'Bevanda energetica senza zucchero in tre gusti.'
where name = 'XS Power Drink';

-- 4. Prodotto del catalogo che mancava.
insert into public.products (name, category_id, image_url, image_fallback, description)
select v.name, c.id, v.image_url, false, v.description
from (values
  ('Artistry Labs Siero Ritexturizzante', 'Artistry LongXevity, Labs e Derma-Architect',
   '/catalog/artistry-labs-siero-ritexturizzante.webp', 'Siero per texture della pelle e pori dilatati.')
) as v(name, category, image_url, description)
join public.categories c on c.name = v.category
where not exists (select 1 from public.products p where p.name = v.name);

-- 5. Quattro nuovi giochi. "mode" è copiato dal gioco esistente più simile.
insert into public.games (slug, title, description, mode, is_active)
select v.slug, v.title, v.description, similar_game.mode, true
from (values
  ('il-consulente', 'Il Consulente', 'Leggi la situazione del cliente e trova il prodotto giusto', 'product-detective'),
  ('duello-1-vs-1', 'Duello 1 vs 1', 'Stesse domande per due incaricati: vince chi ne indovina di più', 'battle-challenge'),
  ('torneo-a-squadre', 'Torneo a Squadre', 'Gli incaricati si dividono in squadre e giocano per i punti collettivi', 'battle-challenge'),
  ('caccia-al-tesoro', 'Caccia al Tesoro', 'Ogni indizio porta a un prodotto e sblocca la tappa successiva', 'product-detective')
) as v(slug, title, description, similar_slug)
join public.games similar_game on similar_game.slug = v.similar_slug
where not exists (select 1 from public.games g where g.slug = v.slug);

-- 6. 55 nuove domande.
create temp table new_questions (
  game text, product text, category text, prompt text, explanation text,
  hints text, difficulty text, xp int
) on commit drop;
insert into new_questions values
  ('il-consulente', 'Nutrilite Sleep Easy', null, 'Una cliente fa fatica a prendere sonno la sera e preferisce una caramella gommosa a una compressa. Che cosa le proponi?', 'Contiene melatonina, che contribuisce alla riduzione del tempo richiesto per prendere sonno. Se ne prende una 30 minuti prima di andare a dormire (catalogo, pag. 56).', '{"items":["Gusto ciliegia","Con camomilla e luppolo"],"options":["Nutrilite Be Focused","Nutrilite Can''t Stop, Won''t Stop","Nutrilite Immuno"]}', 'medium', 30),
  ('il-consulente', 'Nutrilite Be Focused', null, 'Uno studente prepara un esame e cerca un supporto alla concentrazione da tenere in tasca, senza bisogno di acqua.', 'Caramelle gommose con vitamine B6 e B12 e guaranà, che aiuta a mantenere memoria e lucidità (catalogo, pag. 53).', '{"items":["Gusto arancia tropicale","Contiene guaranà"],"options":["Nutrilite Sleep Easy","Nutrilite Immuno","Nutrilite Beauty You Glow"]}', 'medium', 30),
  ('il-consulente', 'Nutrilite All Plant Protein', null, 'Un cliente segue una dieta vegana e vuole una fonte di proteine in polvere per il benessere di tutti i giorni.', 'Proteine da soia, grano e piselli, adatte a una dieta vegetariana e vegana: 8 g per porzione (catalogo, pag. 45).', '{"items":["Tre fonti vegetali","Nove aminoacidi essenziali"],"options":["XS Hydrolyzed Whey Protein Powder","XS Creatine+","XS High Protein Energy Shake"]}', 'medium', 30),
  ('il-consulente', 'XS Hydrolyzed Whey Protein Powder', null, 'Un appassionato di palestra vuole sviluppare la massa muscolare magra e recuperare in fretta dopo gli allenamenti.', 'È formulato per chi fa sport: sviluppo della massa magra e recupero rapido dopo gli allenamenti (catalogo, pag. 45).', '{"items":["Deriva dal siero del latte","Gusto cioccolato"],"options":["Nutrilite All Plant Protein","XS Electrolyte Drink","XS Magnesio in Stick"]}', 'medium', 30),
  ('il-consulente', 'XS Electrolyte Drink', null, 'Una ciclista fa uscite molto lunghe e cerca una bevanda che la disseti e riequilibri gli elettroliti durante lo sforzo.', 'Combina carboidrati ed elettroliti e agevola l''assorbimento di acqua durante l''attività fisica (catalogo, pag. 97).', '{"items":["Gusto arancia e lime","Con guaranà, radice di maca e quercetina"],"options":["XS Creatine+","XS Power Drink","XS Hydrolyzed Whey Protein Powder"]}', 'medium', 30),
  ('il-consulente', 'Nutrilite Vision Plus', null, 'Una cliente passa molte ore al computer e chiede nutrienti che contribuiscano al mantenimento della vista normale.', 'Quattro carotenoidi e zinco: vitamina A e zinco contribuiscono al mantenimento della capacità visiva normale (catalogo, pag. 59).', '{"items":["Una capsula molle al giorno","Contiene luteina da calendula"],"options":["Nutrilite Coenzima Q10","Nutrilite Cardo Mariano","Nutrilite Lecitina E"]}', 'medium', 30),
  ('il-consulente', 'Nutrilite Cal Mag D Plus', null, 'Un cliente chiede un integratore per ossa e denti, con calcio da fonte vegetale e vitamina D.', 'Il calcio deriva da alghe calcaree e la vitamina D ne favorisce il regolare assorbimento (catalogo, pag. 61).', '{"items":["Contiene anche magnesio","Il calcio viene dalle alghe"],"options":["Nutrilite Zinc + Selenium","Nutrilite Coenzima Q10","Nutrilite Vitamina B Plus"]}', 'medium', 30),
  ('il-consulente', 'Nutrilite Kids Immunity Support Plus', null, 'Una mamma cerca un supporto al sistema immunitario del figlio, in polvere da versare direttamente sulla lingua.', 'Quattro prodotti in uno: vitamina D, vitamina C, zinco e Bifidobacterium lactis, in stick (catalogo, pag. 76).', '{"items":["Formato stick","La mascotte è Lady Booster"],"options":["Nutrilite Cal Mag Masticabile","Nutrilite Multivitaminico Masticabile","Nutrilite Kids Omega-3"]}', 'medium', 30),
  ('il-consulente', 'Nutrilite Prostafit', null, 'Un uomo chiede una formula pensata per lui, a base di piante, per il benessere dell''apparato urinario.', 'Unisce palma nana e radice di ortica. La palma nana supporta il sistema riproduttivo e l''apparato urinario (catalogo, pag. 73).', '{"items":["Contiene palma nana","Con olio di semi di zucca"],"options":["Nutrilite Women''s 40+ Support","Nutrilite Ferro e Acido Folico","Nutrilite Biotina C Plus"]}', 'medium', 30),
  ('il-consulente', 'Satinique Shampoo Antiforfora', null, 'Un cliente ha prurito al cuoio capelluto e nota spesso la forfora sulle spalle.', 'Aiuta ad alleviare il prurito e a prevenire la comparsa di forfora, desquamazione e secchezza (catalogo, pag. 247).', '{"items":["L''ingrediente chiave è lo zenzero","Risultati in appena 2 settimane"],"options":["Satinique Idratante","Satinique Riparazione Intensa","Satinique Siero-Olio Riparatore"]}', 'medium', 30),
  ('il-consulente', 'Satinique Purificante', null, 'Una ragazza lamenta capelli che si ungono in fretta: vuole ridurre il sebo in eccesso.', 'Rimuove il 28% del sebo in eccesso dal cuoio capelluto in un solo lavaggio (catalogo, pag. 246).', '{"items":["Contiene rosmarino","Rimuove anche i microinquinanti"],"options":["Satinique Idratante","Satinique Riparazione Intensa","Satinique Siero-Olio Riparatore"]}', 'medium', 30),
  ('il-consulente', 'Satinique 2 in 1', null, 'Una famiglia ha poco tempo e vuole un solo prodotto per lavare e ammorbidire i capelli di tutti, bambini dai 3 anni compresi.', 'Deterge e ammorbidisce con un unico prodotto, per uomini, donne e bambini a partire dai 3 anni (catalogo, pag. 243).', '{"items":["Fa risparmiare tempo","Con olio di semi di zucca"],"options":["Satinique Purificante","Satinique Tonico Anticaduta","Satinique Lozione Riparazione Intensa"]}', 'medium', 30),
  ('il-consulente', 'g&h Nourish Crema Mani', null, 'Una parrucchiera ha le mani secche e screpolate e vuole qualcosa che si assorba in fretta.', 'Contiene il 16% di burro di karité e allevia rapidamente la secchezza (catalogo, pag. 226).', '{"items":["Contiene burro di karité","Tubo da 75 ml"],"options":["g&h Nourish Balsamo Labbra","g&h Nourish Crema Piedi","g&h Protect Detergente Mani"]}', 'medium', 30),
  ('il-consulente', 'SA8 Delicato', null, 'Un cliente deve lavare un maglione di lana e una camicetta di seta.', 'È formulato per lavare e proteggere lana, seta e tessuti delicati, a mano o in lavatrice (catalogo, pag. 253).', '{"items":["È un detersivo liquido","Va bene anche per il lavaggio a mano"],"options":["SA8 Color Liquido Concentrato","SA8 Smacchiante Candeggiante","SA8 Pre-Wash Spray"]}', 'medium', 30),
  ('il-consulente', 'SA8 Baby', null, 'Due neogenitori vogliono un detersivo adatto ai vestitini fin dai primi giorni, con un effetto ammorbidente.', 'Formula approvata dai pediatri, adatta sin dai primi giorni del neonato e con proprietà ammorbidenti (catalogo, pag. 254).', '{"items":["Pensato anche per le pelli sensibili","Efficace già a 15 °C"],"options":["SA8 Color Liquido Concentrato","SA8 Smacchiante Candeggiante","SA8 Pre-Wash Spray"]}', 'medium', 30),
  ('il-consulente', 'SA8 Pre-Wash Spray', null, 'Un impiegato ha sempre colletti e polsini macchiati e non vuole strofinare.', 'Rimuove sporco e macchie ostinate senza strofinare; ideale per colletti e polsini (catalogo, pag. 255).', '{"items":["Basta una spruzzata","Si usa prima del lavaggio"],"options":["SA8 Ammorbidente","SA8 Delicato","SA8 Baby"]}', 'medium', 30),
  ('il-consulente', 'L.O.C. Detergente Bagno', null, 'Nella doccia di una cliente ci sono residui di sapone e calcare. Vuole un prodotto non abrasivo.', 'Scioglie residui di sapone e depositi di calcare e non contiene sostanze abrasive (catalogo, pag. 261).', '{"items":["Flacone da 500 ml","Previene l''accumulo di nuovo sporco"],"options":["L.O.C. Detergente Vetri","L.O.C. Detergente Cucina","Dish Drops Detergente Liquido"]}', 'medium', 30),
  ('il-consulente', 'Amway Pulitore per il Forno', null, 'L''interno del forno di un cliente è pieno di incrostazioni e serve un prodotto specifico.', 'Si applica sulle superfici del forno e in circa 30 minuti scioglie macchie e incrostazioni (catalogo, pag. 264).', '{"items":["Ha l''applicatore incluso","Agisce in circa 30 minuti"],"options":["L.O.C. Detergente Vetri","Dish Drops Tavolette Lavastoviglie","L.O.C. Detergente Bagno"]}', 'medium', 30),
  ('il-consulente', 'eSpring con Rubinetto Ausiliario', null, 'Una coppia ristruttura la cucina e vuole il sistema per l''acqua nascosto sotto il piano di lavoro.', 'Il sistema si posiziona sotto il piano di lavoro, con un rubinetto dedicato sul lavello (catalogo, pag. 281).', '{"items":["Non usa il rubinetto esistente","Ha un rubinetto dedicato"],"options":["eSpring con Deviatore","eSpring Borraccia","eSpring Modello Mini"]}', 'medium', 30),
  ('il-consulente', 'Artistry Labs Siero Ritexturizzante', null, 'Una cliente vuole migliorare la texture della pelle e rendere meno visibili i pori dilatati.', 'Favorisce il rinnovamento cellulare con l''esfoliazione, perfeziona i pori dilatati e rinforza la barriera di idratazione (catalogo, pag. 154).', '{"items":["Fa parte di Artistry Labs","Con semi di lenticchia"],"options":["Gocce Omega","Crema Struccante Viso e Occhi","Artistry Labs Siero Illuminante Ricarica"]}', 'medium', 30),
  ('caccia-al-tesoro', 'Nutrilite Metabolism Plus', null, 'Parto da un kiwi gold e da una carota viola, e mi occupo del metabolismo energetico. Chi sono?', 'Contiene kiwi gold, carota viola e le vitamine B2 e B5 (catalogo, pag. 38).', '{"items":["Sono in capsule","Contengo le vitamine B2 e B5","Il mio nome parla di metabolismo"]}', 'medium', 30),
  ('caccia-al-tesoro', 'Nutrilite Daily', null, 'Racchiudo 20 vitamine e minerali in una sola compressa al giorno. Chi sono?', 'Multivitaminico da una compressa al giorno con 20 vitamine e minerali (catalogo, pag. 44).', '{"items":["Contengo luteina da calendula","Sono un multivitaminico","Il mio nome significa «quotidiano»"]}', 'medium', 30),
  ('caccia-al-tesoro', 'Portacompresse Nutrilite', null, 'Ho tre scomparti piccoli e due grandi, ma da solo non nutro nessuno. Chi sono?', 'Contenitore tascabile con cinque scomparti (catalogo, pag. 72).', '{"items":["Sto in tasca","Viaggio con i tuoi integratori","Sono un contenitore"]}', 'medium', 30),
  ('caccia-al-tesoro', 'Nutrilite Lecitina E', null, 'Vengo dalla soia, mi mastichi e proteggo le cellule dallo stress ossidativo. Chi sono?', 'Compresse masticabili con lecitina naturale di soia e vitamina E (catalogo, pag. 58).', '{"items":["Sono in 110 compresse","Contengo una vitamina antiossidante","La mia vitamina è la E"]}', 'medium', 30),
  ('caccia-al-tesoro', 'Nutrilite Coenzima Q10', null, 'Il tuo corpo mi produce da solo, ma con gli anni sempre meno. Chi sono?', 'La concentrazione naturale del coenzima Q10 diminuisce con l''invecchiamento (catalogo, pag. 67).', '{"items":["Aiuto a convertire il cibo in energia","Contengo concentrato di agrumi","Nel nome ho un numero"]}', 'medium', 30),
  ('caccia-al-tesoro', 'XS Power Drink', null, 'Tre lattine, tre gusti: arancia e kumquat, pompelmo rosa, frutti di bosco. Chi sono?', 'Bevanda energetica senza zucchero in tre gusti, da 250 ml (catalogo, pag. 112).', '{"items":["Sono senza zucchero","Contengo vitamine del gruppo B","Sono una bevanda energetica XS"]}', 'medium', 30),
  ('caccia-al-tesoro', 'XS Pre-Workout Drink', null, 'Arrivo prima della fatica, con 3 grammi di creatina e 4,3 grammi di BCAA. Chi sono?', 'Contiene 4,3 g di BCAA e 3 g di creatina per porzione (catalogo, pag. 96).', '{"items":["Sono in stick","Gusto limone e lime","Mi bevi prima dell''allenamento"]}', 'medium', 30),
  ('caccia-al-tesoro', 'Siero Correttore', null, 'Nella mia formula c''è un biopeptide di mirtillo rosso, con risultati simili al retinolo. Chi sono?', 'Siero ricco e cremoso per i segni avanzati della pelle matura (catalogo, pag. 152).', '{"items":["Contengo collagene vegano","Sono in un flacone da 30 ml","Il mio nome dice che «correggo»"]}', 'medium', 30),
  ('caccia-al-tesoro', 'Glister Collutorio Multi-Azione', null, 'Il mio tappo è anche il mio bicchierino. Chi sono?', 'Collutorio concentrato: il tappo funge da bicchierino di miscelazione (catalogo, pag. 222).', '{"items":["Basto per 100 risciacqui","Sono senza alcol","Mi usi dopo lo spazzolino"]}', 'medium', 30),
  ('caccia-al-tesoro', 'Satinique 2 in 1', null, 'Profumo di legno di cedro, limone e arancia e trasformo due gesti in uno. Chi sono?', 'Un unico prodotto per detergere e ammorbidire i capelli (catalogo, pag. 243).', '{"items":["Contengo olio di semi di zucca","Mi trovi sotto la doccia","Sono sia shampoo sia balsamo"]}', 'medium', 30),
  ('caccia-al-tesoro', 'Dish Drops Detergente Liquido', null, 'Mi basta una goccia per fare tanta schiuma, e con l''aloe vera penso anche alle tue mani. Chi sono?', 'Concentrato per piatti con aloe vera ed estratti di shiso (catalogo, pag. 263).', '{"items":["Lavoro anche in acqua fredda","Contengo estratti di shiso","Lavo i piatti a mano"]}', 'medium', 30),
  ('caccia-al-tesoro', 'iCook Padelle Antiaderenti', null, 'Siamo in due, da 24 e da 28 centimetri, e i coperchi li riponi capovolti dentro di noi. Chi siamo?', 'Padelle da 24 e 28 cm, adatte anche all''induzione (catalogo, pag. 275).', '{"items":["Lavoriamo a fuoco basso o medio","Non lasciamo attaccare il cibo","Siamo padelle"]}', 'medium', 30),
  ('caccia-al-tesoro', 'g&h Protect Sapone Mani', null, 'Un solo flacone da 250 ml basta per 450 lavaggi. Chi sono?', 'Sapone liquido con tecnologia assorbi odori (catalogo, pag. 232).', '{"items":["Neutralizzo gli odori","Sono della linea g&h Protect","Sto accanto al lavandino"]}', 'medium', 30),
  ('caccia-al-tesoro', 'SA8 Ammorbidente', null, 'Profumo di Giardino Fiorito e scaccio l''elettricità statica. Chi sono?', 'Riduce la carica elettrostatica e agevola la stiratura (catalogo, pag. 254).', '{"items":["Agevolo la stiratura","Lavoro in lavatrice","Rendo morbidi i tessuti"]}', 'medium', 30),
  ('caccia-al-tesoro', 'Artistry Labs Siero Ritexturizzante', null, 'Con i semi di lenticchia formo una «seconda pelle» che tiene lontano lo sporco dai pori. Chi sono?', 'Contiene un complesso affinante dei pori con semi di lenticchia (catalogo, pag. 174).', '{"items":["Sono un siero","Lavoro con il Dispositivo Aquabrasion","Miglioro la texture della pelle"],"options":["Siero Antietà","Siero Vitamina C+HA3","Artistry Labs Siero Illuminante Ricarica"]}', 'medium', 30),
  ('true-or-false', 'Nutrilite Double X', null, 'Vero o falso: Nutrilite Double X contiene 12 vitamine e 10 minerali.', 'Vero: ha 12 vitamine, 10 minerali e il complesso vegetale PhytoBlend (catalogo, pag. 42).', '{"items":["Ha anche 22 ingredienti vegetali"]}', 'easy', 10),
  ('true-or-false', 'Dish Drops Tavolette Lavastoviglie', null, 'Vero o falso: le Dish Drops Tavolette Lavastoviglie funzionano solo sopra i 60 °C.', 'Falso: sono efficaci già a 40 °C (catalogo, pag. 263).', '{"items":["Fanno risparmiare energia"]}', 'easy', 10),
  ('true-or-false', 'XS Creatine+', null, 'Vero o falso: XS Creatine+ contiene caffeina.', 'Falso: è formulato senza caffeina e senza zuccheri aggiunti (catalogo, pag. 106).', '{"items":["La polvere è insapore"]}', 'easy', 10),
  ('true-or-false', 'iCook Padelle Antiaderenti', null, 'Vero o falso: le padelle antiaderenti iCook sono adatte ai piani a induzione.', 'Vero: la base in alluminio e acciaio è compatibile anche con l''induzione (catalogo, pag. 275).', '{"items":["Pensa ai materiali della base"]}', 'easy', 10),
  ('true-or-false', 'iCook Set Prestige', null, 'Vero o falso: il Set Prestige iCook può andare in forno a 250 °C.', 'Falso: non va usato a temperature superiori ai 204 °C (catalogo, pag. 272).', '{"items":["C''è un limite di temperatura"]}', 'easy', 10),
  ('true-or-false', 'SA8 Color Liquido Concentrato', null, 'Vero o falso: SA8 Color contiene candeggina.', 'Falso: non contiene candeggina né sbiancanti ottici (catalogo, pag. 253).', '{"items":["Deve proteggere i colori"]}', 'easy', 10),
  ('true-or-false', 'SA8 Baby', null, 'Vero o falso: SA8 Baby è adatto sin dai primi giorni del neonato.', 'Vero: la formula è approvata dai pediatri (catalogo, pag. 254).', '{"items":["Il nome aiuta"]}', 'easy', 10),
  ('true-or-false', 'L.O.C. Detergente Bagno', null, 'Vero o falso: L.O.C. Detergente Bagno contiene sostanze abrasive.', 'Falso: la formula non contiene sostanze abrasive (catalogo, pag. 261).', '{"items":["Scioglie lo sporco"]}', 'easy', 10),
  ('true-or-false', 'eSpring con Deviatore', null, 'Vero o falso: il sistema eSpring ha una garanzia di 5 anni.', 'Vero: è tutelato per 5 anni dal momento dell''acquisto (catalogo, pag. 281).', '{"items":["È un investimento tutelato"]}', 'easy', 10),
  ('true-or-false', 'Nutrilite Fibre Powder', null, 'Vero o falso: Nutrilite Fibre Powder ha un gusto deciso di limone.', 'Falso: è insapore e inodore, si può aggiungere a cibi e bevande non gasate (catalogo, pag. 92).', '{"items":["Si aggiunge ai pasti"]}', 'easy', 10),
  ('true-or-false', 'Nutrilite All Plant Protein', null, 'Vero o falso: Nutrilite All Plant Protein è adatto a una dieta vegana.', 'Vero: le proteine vengono da soia, grano e piselli (catalogo, pag. 45).', '{"items":["Leggi bene il nome"]}', 'easy', 10),
  ('true-or-false', 'XS Electrolyte Drink', null, 'Vero o falso: XS Electrolyte Drink contiene guaranà, radice di maca e quercetina.', 'Vero: è il trio di ingredienti della bevanda (catalogo, pag. 97).', '{"items":["È uno speciale trio"]}', 'easy', 10),
  ('true-or-false', 'Protezione UV Multi-Difesa SPF 50+', null, 'Vero o falso: la Protezione UV Multi-Difesa SPF 50+ resiste all''acqua fino a 80 minuti di nuoto.', 'Vero: è resistente all''acqua fino a 80 minuti (catalogo, pag. 140).', '{"items":["Puoi anche nuotare"]}', 'easy', 10),
  ('true-or-false', 'g&h Nourish Crema Mani', null, 'Vero o falso: la Crema Mani g&h Nourish contiene il 16% di burro di karité.', 'Vero: è formulata con il 16% di burro di karité (catalogo, pag. 226).', '{"items":["Il karité c''è"]}', 'easy', 10),
  ('true-or-false', 'Nutrilite Sleep Easy', null, 'Vero o falso: Nutrilite Sleep Easy va presa la mattina appena svegli.', 'Falso: si prende 30 minuti prima di andare a dormire (catalogo, pag. 56).', '{"items":["Contiene melatonina"]}', 'easy', 10),
  ('routine-builder', null, 'Artistry Skin Nutrition', 'Nella routine Artistry Skin Nutrition, quale passaggio viene subito dopo «Detergere»?', 'Risposta corretta: Tonificare. Riferimento: i 5 passaggi della routine (catalogo, pag. 132).', '{"items":["Si fa con il tonico"],"options":["Trattare","Idratare","Proteggere"]}', 'easy', 20),
  ('routine-builder', null, 'Artistry Skin Nutrition', 'Nella routine Artistry Skin Nutrition, quale passaggio viene subito prima di «Idratare»?', 'Risposta corretta: Trattare. Riferimento: i 5 passaggi della routine (catalogo, pag. 132).', '{"items":["È il momento del siero"],"options":["Tonificare","Detergere","Proteggere"]}', 'easy', 20),
  ('routine-builder', null, 'Artistry Skin Nutrition', 'Qual è l''ultimo dei 5 passaggi della routine Artistry Skin Nutrition?', 'Risposta corretta: Proteggere. Riferimento: i 5 passaggi della routine (catalogo, pag. 132).', '{"items":["Pensa al sole"],"options":["Idratare","Trattare","Tonificare"]}', 'easy', 20),
  ('routine-builder', null, 'Igiene orale Glister', 'Nell''igiene orale Glister in 3 passaggi, che cosa viene subito dopo lo spazzolamento?', 'Risposta corretta: Filo interdentale. Riferimento: i 3 passaggi Glister (catalogo, pag. 217).', '{"items":["Pulisce tra un dente e l''altro"],"options":["Risciacquo","Spray rinfrescante","Dentifricio"]}', 'easy', 20),
  ('routine-builder', null, 'Igiene orale Glister', 'Qual è il terzo passaggio dell''igiene orale Glister?', 'Risposta corretta: Risciacquo. Riferimento: i 3 passaggi Glister (catalogo, pag. 217).', '{"items":["Si fa con il collutorio"],"options":["Filo interdentale","Spazzolamento","Spray rinfrescante"]}', 'easy', 20);

insert into public.questions
  (game_id, product_id, category_id, prompt, explanation, hints, difficulty, xp_value, is_active)
select g.id, p.id, coalesce(p.category_id, c.id), n.prompt, n.explanation, n.hints::jsonb, n.difficulty, n.xp, true
from new_questions n
join public.games g on g.slug = n.game
left join public.products p on p.name = n.product
left join public.categories c on c.name = n.category
where not exists (select 1 from public.questions q where q.game_id = g.id and q.prompt = n.prompt);

-- 7. Controlli: se uno fallisce, tutta la transazione viene annullata.
do $$
begin
  if (select count(*) from public.games) <> 12 then
    raise exception 'Giochi: attesi 12, trovati %', (select count(*) from public.games);
  end if;
  if (select count(*) from public.categories) <> 17 then
    raise exception 'Categorie: attese 17, trovate %', (select count(*) from public.categories);
  end if;
  if exists (select 1 from new_questions n
             where n.product is not null and not exists (select 1 from public.products p where p.name = n.product)) then
    raise exception 'Una nuova domanda cita un prodotto inesistente';
  end if;
  if (select count(*) from new_questions n join public.games g on g.slug = n.game
      join public.questions q on q.game_id = g.id and q.prompt = n.prompt) <> 55 then
    raise exception 'Non tutte le nuove domande sono state inserite';
  end if;
end $$;

commit;

-- Atteso: 17 categorie, 211 prodotti visibili, 12 giochi, 163 domande.
select
  (select count(*) from public.categories) as categorie,
  (select count(*) from public.products where is_active is not false) as prodotti,
  (select count(*) from public.games where is_active) as giochi,
  (select count(*) from public.questions where is_active) as domande;
