// Livello Esperto: domande di ragionamento (calcoli, casi con più vincoli, prodotti simili, sequenze).
// Tutto viene dal catalogo; "pag" è la pagina, l'ultimo testo spiega perché.
//   quiz:     [prodotto o null, domanda, risposta, sbagliate, pag, perché]
//   vero:     [prodotto o null, frase, true/false, pag, perché]
//   indizi:   [prodotto, indovinello, indizio, parola chiave, prodotti simili sbagliati, pag]
//   casi:     [prodotto, richiesta, prodotti simili sbagliati, pag, perché]
//   routine:  [prodotto o null, domanda, risposta, sbagliate, pag, perché]
//   kit:      [richiesta, giusti, sbagliati, spiegazione]
export const EXPERT = {
  nutrizione: {
    quiz: [
      ['Nutrilite Immuno', 'Una confezione di Nutrilite Immuno ha 60 caramelle. Con la dose consigliata, quanti giorni dura?', '30 giorni', ['15 giorni', '20 giorni', '60 giorni'], '52', 'La dose è di due caramelle al giorno: 60 : 2 = 30.'],
      ['Nutrilite Cardo Mariano', 'Inizi lo stesso giorno Vision Plus (60 capsule) e Cardo Mariano (60 compresse), alle dosi consigliate. Quale finisce prima?', 'Cardo Mariano, dopo 30 giorni', ['Vision Plus, dopo 30 giorni', 'Finiscono insieme, dopo 60 giorni', 'Cardo Mariano, dopo 60 giorni'], '59 e 66', 'Vision Plus è una al giorno, Cardo Mariano una compressa due volte al giorno.'],
      ['XS High Protein Energy Bar', 'Quante XS High Protein Energy Bar servono per superare le proteine di una porzione di XS Hydrolyzed Whey?', '2 barrette', ['1 barretta', '3 barrette', '4 barrette'], '98-99', 'Una barretta ha 15 g di proteine, una porzione di Whey 29 g: con due si arriva a 30 g.'],
      ['Nutrilite All Plant Protein', 'Quanti cucchiai di All Plant Protein servono per avere almeno le proteine di una porzione di XS Whey?', '4 cucchiai', ['2 cucchiai', '3 cucchiai', '6 cucchiai'], '45 e 98', 'Un cucchiaio dà 8 g: con 3 si arriva a 24 g, con 4 a 32 g. La Whey ne dà 29.'],
      ['bodykey Frappé', 'Una confezione di Frappé bodykey ha 14 bustine. Quanto latte scremato serve per finirla?', '3,5 litri', ['1,4 litri', '2,8 litri', '7 litri'], '90', 'Ogni bustina vuole 250 ml: 14 × 250 ml = 3,5 litri.'],
      ['Nutrilite Omega-3 Triple Strength', 'In una capsula di Omega-3 Triple Strength, quanti mg di omega-3 NON sono EPA e DHA?', '215 mg', ['115 mg', '250 mg', '500 mg'], '48', 'Omega-3 totali 715 mg, di cui 500 mg di EPA e DHA: 715 − 500 = 215.'],
      ['XS Amino Advantage+', 'XS Amino Advantage+ ha BCAA in rapporto 5:1:1. Su 7 g di BCAA, quanti sono di L-leucina?', '5 g', ['1 g', '3,5 g', '7 g'], '105', 'Sono 5 parti di L-leucina su 7 totali.'],
      ['XS Amino Advantage+', 'Prendi XS Amino Advantage+ alla dose massima consigliata. Quanti giorni dura la confezione da 30 porzioni?', '15 giorni', ['10 giorni', '30 giorni', '60 giorni'], '105', 'Sono consigliate 1-2 porzioni al giorno: 30 : 2 = 15.'],
      ['XS Creatine+', 'Quanta creatina in più contiene una confezione di XS Creatine+ (60 porzioni) rispetto a una di Pre-Workout (15 stick)?', '135 g', ['45 g', '90 g', '180 g'], '96 e 106', 'Entrambi danno 3 g a porzione: 180 g contro 45 g.'],
      ['XS Rhodiola Plus', 'Un cliente vuole evitare la caffeina. Quale di questi prodotti gli sconsigli?', 'XS Rhodiola Plus', ['XS Creatine+', 'XS Amino Advantage+', 'Nutrilite Sleep Easy'], '95', 'Ogni porzione di Rhodiola Plus ha 75 mg di caffeina naturale dal tè verde.'],
      ['XS High Protein Energy Shake', 'Una porzione con formula 40-30-30 fornisce, per esempio, 200 calorie. Quante arrivano dai carboidrati?', '80', ['60', '100', '120'], '102', 'Il 40% dell\'energia viene dai carboidrati: 40% di 200 = 80.'],
      ['Nutrilite Vitamina B Plus', 'Vitamina B Plus contiene tutte le otto vitamine B. Quante hanno un rilascio prolungato?', '6', ['2', '4', '8'], '57', 'B12 e B2 si liberano subito, le altre sei nell\'arco di otto ore.']
    ],
    vero: [
      ['Nutrilite Immuno', 'Un cliente vegetariano può scegliere sia Nutrilite Immuno sia Nutrilite Sleep Easy', true, '52 e 56', 'entrambe le caramelle sono adatte ai vegetariani'],
      ['Nutrilite Be Focused', 'Alle dosi consigliate, una confezione di Be Focused dura la metà di una di Sleep Easy', false, '53 e 56', 'durano entrambe 30 giorni: 60 caramelle a due al giorno, oppure 30 a una al giorno'],
      ['Nutrilite All Plant Protein', 'A un cliente vegano che vuole più proteine conviene proporre XS Hydrolyzed Whey', false, '45 e 98', 'la Whey viene dal siero del latte; adatta ai vegani è All Plant Protein'],
      ["Nutrilite Can't Stop, Won't Stop", "Less Stress, More Yes e Can't Stop, Won't Stop contengono entrambi magnesio e sono senza zucchero", true, '51 e 55', 'cambia lo scopo: uno aiuta a rilassarsi, l\'altro dà energia'],
      ["Nutrilite Can't Stop, Won't Stop", "Una confezione di Can't Stop, Won't Stop dura quanto una di Less Stress, More Yes", false, '51 e 55', 'la dose è uno stick al giorno, ma gli stick sono 15 contro 30'],
      ['Nutrilite Fibre Powder', 'Nutrilite Fibre Powder si scioglie bene anche in acqua frizzante', false, '92', 'è indicata per bevande non gasate, oppure cosparsa sul cibo'],
      ['Nutrilite Vitamina B Plus', 'In Vitamina B Plus la vitamina B12 viene liberata lentamente nell\'arco di otto ore', false, '57', 'B12 e B2 sono a rilascio immediato'],
      ['XS Pre-Workout Drink', 'Una porzione di XS Pre-Workout e una di XS Creatine+ danno la stessa quantità di creatina', true, '96 e 106', 'sono 3 grammi in entrambi'],
      ['bodykey Barrette Sostitutive del Pasto', 'Chi ha già raggiunto il peso forma può sostituire un solo pasto al giorno con una Barretta bodykey', true, '87', 'due pasti per perdere peso, uno per mantenerlo, sempre in una dieta ipocalorica'],
      ['XS Power Water+', 'XS Power Water+ e XS Power Drink+ aggiungono all\'energia lo stesso beneficio', false, '113-114', 'Power Water+ pensa a pelle e capelli, Power Drink+ alle difese immunitarie']
    ],
    indizi: [
      ['Nutrilite Vitamina B Plus', 'Lavoro in due tempi: due vitamine subito, sei nell\'arco di otto ore', 'contiene spirulina e copre il fabbisogno di un intero gruppo di vitamine', 'spirulina e doppio rilascio', ['Nutrilite Vitamina C Plus', "Nutrilite Can't Stop, Won't Stop", 'Nutrilite Daily'], '57'],
      ['Nutrilite Vitamina C Plus', 'Anch\'io lavoro per otto ore, ma con una sola vitamina', 'unisce acerola, pompelmo, mandarino e limone', 'acerola e agrumi a rilascio lento', ['Nutrilite Vitamina B Plus', 'Nutrilite Zinc + Selenium', 'Nutrilite Immuno'], '50'],
      ['Nutrilite Cal Mag D Plus', 'Unisco due minerali e la vitamina che aiuta ad assorbire uno di loro', 'per ossa, denti e muscoli, ma non si mastica', 'due minerali e una vitamina', ['Nutrilite Cal Mag Masticabile', 'Nutrilite Vitamina D', 'XS Magnesio in Stick'], '61'],
      ['Nutrilite Vision Plus', 'Due dei miei carotenoidi sono l\'80-90% di quelli presenti nell\'occhio', 'nasce da calendula, pomodori e alga', 'macula', ['Nutrilite Multi Carotene Naturale', 'Nutrilite Ginkgo Biloba con DHA', 'Nutrilite Lecitina E'], '59'],
      ['XS Power Water+', 'Do energia, ma penso anche a pelle e capelli', 'bevanda pesca e limone con biotina e collagene', 'caffeina, biotina e collagene', ['XS Power Drink', 'XS Power Drink+', 'XS Power Drink Elite Focus'], '113'],
      ['XS Power Drink+', 'Do energia, ma penso anche alle difese', 'bevanda con zenzero, frutto della passione, vitamina C e zinco', 'energia e difese immunitarie', ['XS Power Drink', 'XS Power Water+', 'XS Power Drink Elite Focus'], '114'],
      ['XS Amino Advantage+', 'Porto in forma libera i nove mattoni che il corpo non sa costruire, senza caffeina', 'rapporto 5:1:1 e gusto anguria', 'leucina, isoleucina e valina', ['XS Pre-Workout Drink', 'XS Hydrolyzed Whey Protein Powder', 'XS Creatine+'], '105'],
      ['Nutrilite OxiBeauty Supplement', 'Entro in scena al mattino e difendo la pelle per tutta la giornata', 'compresse con rame, aronia e salvia', 'complesso PhytoVibrant', ['Nutrilite Beauty Supplement', 'Nutrilite Biotina C Plus', 'Nutrilite Beauty You Glow'], '83'],
      ['Nutrilite Kids Immunity Support Plus', 'Per i più piccoli: due vitamine, un minerale e un batterio buono', 'stick da 1 g con la coccinella Lady Booster', 'Bifidobacterium lactis per bambini', ['Nutrilite Balance Within Probiotics', 'Nutrilite Multivitaminico Masticabile', 'Nutrilite Kids Omega-3'], '76']
    ],
    casi: [
      ['Nutrilite All Plant Protein', '«Voglio più proteine ogni giorno, ma sono vegano e non faccio sport intenso.»', ['XS Hydrolyzed Whey Protein Powder', 'XS High Protein Energy Bar', 'XS Creatine+'], '45', 'La Whey viene dal latte e la barretta contiene collagene.'],
      ["Nutrilite Can't Stop, Won't Stop", '«Cerco energia in stick, ma sono vegetariano ed evito zucchero e lattosio.»', ['Nutrilite Less Stress, More Yes', 'XS Electrolyte Drink', 'XS High Protein Energy Shake'], '55', 'Anche Less Stress è in stick, ma serve a rilassarsi.'],
      ['Nutrilite Zinc + Selenium', '«Vorrei sostenere le difese, ma non mando giù compresse e non amo le caramelle.»', ['Nutrilite Vitamina C Plus', 'Nutrilite Immuno', 'Nutrilite Echinacea Forte'], '50', 'È in stick; Immuno è una caramella, gli altri sono compresse.'],
      ['XS Amino Advantage+', '«Mi alleno la sera: voglio aminoacidi per i muscoli, ma la caffeina mi tiene sveglio.»', ['XS Rhodiola Plus', 'XS Power Drink+', 'XS Power Water+'], '105', 'È senza caffeina; gli altri tre la contengono.'],
      ['Nutrilite Cal Mag Masticabile', '«La vitamina D la prendo già. Per le ossa voglio solo calcio e magnesio, da masticare.»', ['Nutrilite Cal Mag D Plus', 'Nutrilite Vitamina D', 'XS Magnesio in Stick'], '79', 'Cal Mag D Plus aggiungerebbe altra vitamina D.'],
      ['Nutrilite Biotina C Plus', '«Cerco biotina e collagene, ma in compresse: niente caramelle né bevande.»', ['Nutrilite Beauty You Glow', 'XS Power Water+', 'Nutrilite OxiBeauty Supplement'], '72', 'Beauty You Glow è una caramella e Power Water+ una bevanda.'],
      ['bodykey Barrette Sostitutive del Pasto', '«A pranzo sono sempre in giro: voglio sostituire il pasto senza preparare nulla.»', ['bodykey Frappé', 'Nutrilite Appetite Controller', 'bodykey Tisana'], '87-90', 'Il Frappé va mescolato con il latte; gli altri due non sostituiscono un pasto.'],
      ['XS Electrolyte Drink', '«Faccio allenamenti lunghi: non cerco forza, ma resistenza e idratazione mentre mi alleno.»', ['XS Pre-Workout Drink', 'XS Hydrolyzed Whey Protein Powder', 'XS Creatine+'], '97', 'Carboidrati ed elettroliti aiutano durante lo sforzo.']
    ],
    routine: [
      ['Nutrilite Sleep Easy', 'Vuoi andare a dormire alle 23:00. A che ora prendi la caramella Sleep Easy?', '22:30', ['21:30', '22:00', '23:00'], '56', 'Va presa 30 minuti prima di andare a dormire.'],
      ['XS Pre-Workout Drink', 'Qual è l\'ordine giusto intorno a un allenamento?', 'Pre-Workout, Electrolyte, Whey', ['Whey, Pre-Workout, Electrolyte', 'Electrolyte, Whey, Pre-Workout', 'Pre-Workout, Whey, Electrolyte'], '96-98', 'Prima la carica, durante gli elettroliti, dopo le proteine per recuperare.'],
      ['Nutrilite Beauty Supplement', 'Quale coppia copre la pelle sia di giorno sia di notte?', 'OxiBeauty Supplement e Beauty Supplement', ['OxiBeauty Supplement e OxiBeauty Powder Drink', 'Beauty Supplement e Sleep Easy', 'Beauty You Glow e Vision Plus'], '83-84', 'OxiBeauty si prende al mattino, Beauty Supplement lavora durante la notte.'],
      ['bodykey Barrette Sostitutive del Pasto', 'Un cliente deve ancora perdere peso con una dieta ipocalorica. Quanti pasti sostituisce con le Barrette bodykey?', 'Due al giorno', ['Uno al giorno', 'Tre al giorno', 'Uno a giorni alterni'], '87', 'Due pasti per perdere peso; uno solo quando si tratta di mantenerlo.'],
      ['Nutrilite Cardo Mariano', 'Come si divide la dose consigliata di Cardo Mariano?', '1 compressa due volte al giorno', ['1 compressa al giorno', '2 compresse a pranzo', '1 compressa tre volte al giorno'], '66', 'La confezione da 60 dura quindi 30 giorni.'],
      ['Nutrilite Vitamina C Plus', 'Prendi Vitamina C Plus alle 8:00. Fino a che ora circa continua il rilascio?', '16:00', ['12:00', '14:00', '22:00'], '50', 'Il rilascio è costante per otto ore.'],
      ['bodykey Tisana', 'Prepari 3 tazze di Tisana bodykey insieme. Quanta acqua bollente e quanti minuti servono?', '600 ml e 5 minuti', ['600 ml e 15 minuti', '200 ml e 15 minuti', '750 ml e 5 minuti'], '92', 'Servono 200 ml a tazza, ma l\'infusione è contemporanea: restano cinque minuti.']
    ],
    kit: [
      ['Sempre fuori casa, solo stick: uno per le difese, uno per l\'energia e uno per rilassarsi.', ['Nutrilite Zinc + Selenium', "Nutrilite Can't Stop, Won't Stop", 'Nutrilite Less Stress, More Yes'], ['Nutrilite Immuno', 'Nutrilite Vitamina B Plus', 'Nutrilite Be Focused'], 'Gli altri hanno scopi simili ma sono caramelle o compresse (catalogo, pag. 50-57).'],
      ['Una donna di 48 anni: fase della vita, ossa e vista. Non vuole bevande.', ["Nutrilite Women's 40+ Support", 'Nutrilite Cal Mag D Plus', 'Nutrilite Vision Plus'], ['Nutrilite Beauty Powder Drink', 'XS Power Water+', 'Nutrilite Prostafit'], 'Due degli altri sono bevande e Prostafit è per gli uomini (catalogo, pag. 59-73).'],
      ['Sportivo che evita la caffeina: aminoacidi, creatina e proteine per il recupero.', ['XS Amino Advantage+', 'XS Creatine+', 'XS Hydrolyzed Whey Protein Powder'], ['XS Rhodiola Plus', 'XS Power Drink+', 'XS Power Water+'], 'Gli altri tre contengono caffeina (catalogo, pag. 95-114).']
    ]
  },

  bellezza: {
    quiz: [
      ['Gocce Omega', 'Una cliente usa 5 Gocce Omega mattina e sera. Quante gocce usa in una settimana?', '70', ['35', '50', '140'], '156', '5 × 2 × 7 = 70, e resta nella dose di 4-6 gocce per volta.'],
      ['Maschera Gel Illuminante Vitamina C+', 'Vuoi fare la Maschera Gel Illuminante 3 volte a settimana per 5 settimane. Quante confezioni servono?', '3', ['1', '2', '5'], '146', 'Servono 15 maschere e ogni confezione ne ha 5.'],
      ['Future Glow Fondotinta Siero SPF 35', 'Tra questi prodotti per il viso, quale offre l\'SPF più alto?', 'Future Glow Fondotinta Siero', ['Ever Perfect Fondotinta Lunga Tenuta', 'Lozione Giorno Hydrating', 'Crema Giorno Riattivante'], '131, 135, 196, 204', 'SPF 35 contro 25 e 30.'],
      ['Artistry Labs Sistema Illuminante', 'Perché il Siero Illuminante si mette prima del Correttore Anti-Macchie?', 'Prepara la pelle ad assorbirlo meglio', ['Fissa il correttore', 'Protegge le macchie dal sole', 'Rimuove il trucco'], '177', 'Così il correttore agisce più in profondità.'],
      ['Dispositivo Artistry Derma-Architect', 'In modalità Vitamin C, Derma-Architect usa cariche negative. Perché?', 'Sono uguali a quelle della vitamina C', ['Raffreddano la pelle', 'Sciolgono il sebo', 'Attivano la luce rossa'], '179', 'Cariche uguali si respingono: così la vitamina C viene spinta nella pelle.'],
      ['Dispositivo Artistry Derma-Architect', 'Quante sessioni di Skin Fitness fa in 4 settimane chi segue la frequenza consigliata?', '8', ['4', '12', '28'], '181', 'Due volte alla settimana per quattro settimane.'],
      ['Set Healthy Beauty Firming', 'Che cosa cambia tra il set Healthy Beauty Renewing e il set Firming?', 'Solo la crema idratante', ['Detergente e tonico', 'Il siero', 'Tutti i prodotti'], '157-158', 'Detergente in Schiuma, Tonico Emolliente e Siero Vitamina C sono gli stessi.'],
      ['Future Glow Fondotinta Siero SPF 35', 'Metti il Fondotinta Siero Future Glow alle 8:00. Fino a che ora copre la tenuta dichiarata?', '18:00', ['14:00', '16:00', '20:00'], '196', 'La copertura waterproof è di 10 ore.'],
      ['Siero Antietà', 'Quante volte il flacone del Siero Antietà contiene quello del Siero Vitamina C+HA3?', '2,5 volte', ['1,5 volte', '2 volte', '4 volte'], '153', '30 ml contro 12 ml.'],
      ['Artistry Labs Pro-Retinolo', 'In Pro-Retinolo, quale ingrediente aiuta il retinolo a durare più a lungo?', 'Liposoma di gomma di mastice', ['Bio-retinoide marino', 'Peptide ciclico', 'Ultra Soothing Complex'], '170', 'Il bio-retinoide accelera, il peptide favorisce la conversione, l\'Ultra Soothing Complex lenisce.'],
      ['Siero Correttore', 'Rughe profonde e pelle poco tonica: perché scegli il Siero Correttore e non il Siero Antietà?', 'Ha un effetto lifting sui segni avanzati', ['È l\'unico che idrata', 'È l\'unico con antiossidanti', 'Protegge dal sole'], '151-154', 'Tutti e due idratano e sono antiossidanti; il Correttore rassoda.']
    ],
    vero: [
      ['Gocce Omega', 'Nella sera Skin Fitness le Gocce Omega si mettono dopo il risciacquo e prima del secondo tonico', true, '181', 'gel, risciacquo, Gocce Omega, tonico e poi i sieri'],
      ['Gocce Omega', 'Nella funzione Skin Nutrition le Gocce Omega vanno prima del Siero Vitamina C', false, '181', 'qui vanno dopo i sieri e prima dell\'idratante'],
      ['Dispositivo Aquabrasion', 'Il Dispositivo Aquabrasion si può acquistare da solo', false, '175', 'è disponibile solo con il Sistema Ritexturizzante'],
      ['Tonico Emolliente', 'Le linee Hydrating e Renewing usano lo stesso tonico', false, '130 e 134', 'Hydrating ha il Tonico Levigante, Renewing il Tonico Emolliente'],
      ['Detergente in Schiuma Renewing', 'Le routine Renewing e Firming usano lo stesso detergente', true, '158', 'è il Detergente in Schiuma'],
      ['Ever Perfect Cipria Fissante', 'La Cipria Fissante Ever Perfect si può usare anche sopra il Fondotinta Siero Future Glow', true, '205', 'il catalogo la consiglia con entrambe le linee'],
      ['Gocce Omega', 'A chi ha la pelle grassa vanno sconsigliate le Gocce Omega', false, '156', 'sono adatte a tutti i tipi di pelle, anche grassa'],
      ['Ever Perfect Fondotinta Compatto Ricarica', 'Chi compra la Ricarica del Fondotinta Compatto riceve anche l\'astuccio', false, '202-203', 'il portafondotinta è venduto separatamente'],
      ['Maschera Notte', 'La Maschera Notte va bene anche per chi teme i pori ostruiti', true, '162', 'la formula è non comedogenica'],
      ['Artistry Labs Sistema Illuminante', 'Dopo 12 settimane il Sistema Illuminante si può continuare senza interruzioni', false, '176', 'l\'uso quotidiano è indicato per un massimo di 12 settimane']
    ],
    indizi: [
      ['Artistry Labs Siero Ritexturizzante', 'Formo una "seconda pelle" che ferma sporco e impurità', 'siero con semi di lenticchia per affinare i pori', 'Complesso Affinante dei Pori', ['Siero Antietà', 'Siero Correttore', 'Artistry Labs Siero Illuminante Ricarica'], '174'],
      ['Artistry Labs Siero Illuminante Ricarica', 'Preparo la pelle al Correttore Anti-Macchie', 'per chi ha finito il primo passo contro le macchie scure', 'primo passo contro le macchie', ['Siero Vitamina C+HA3', 'Artistry Labs Siero Ritexturizzante', 'Artistry Labs Pro-Retinolo'], '177'],
      ['Crema Effetto Ultra Lifting', 'Sono la crema che distingue la routine Firming da quella Renewing', 'crema Skin Nutrition per pelle rilassata, rughe profonde e discromie', 'crema della routine Firming', ['Crema Riattivante', 'Crema Giorno Riattivante SPF 30', 'Crema-Gel Viso'], '137'],
      ['Lozione Micellare Viso e Occhi', 'Tolgo il trucco waterproof, ma non sono una crema né una salvietta', 'struccante che non lascia residui oleosi', 'strucca senza residui oleosi', ['Crema Struccante Viso e Occhi', 'Studio Salviette Micellari', 'Tonico Levigante'], '141'],
      ['LongXevity Crema Ricca Nutriente', 'Unisco cardo mariano, resina mastice e cellule staminali vegetali', 'crema lussuosa con un lifting "a prova di gravità"', 'cardo mariano per il viso', ['Crema Effetto Ultra Lifting', 'LongXevity Crema Contorno Occhi', 'LongXevity Essenza Tonificante'], '166'],
      ['Ever Perfect Fondotinta Compatto Ricarica', 'Resisto a 40 °C e al 90% di umidità, ma l\'astuccio non è compreso', 'fondotinta in polvere che controlla il sebo', 'polvere resistente a caldo e umidità', ['Ever Perfect Cipria Fissante', 'Ever Perfect Fondotinta Lunga Tenuta SPF 25', 'Ever Perfect Portafondotinta'], '202'],
      ['Ever Perfect Fondotinta Lunga Tenuta SPF 25', 'Sto in un tubetto e lascio una finitura opaca', 'texture crema-polvere in 15 tonalità', 'fondotinta opaco in tubetto', ['Future Glow Fondotinta Siero SPF 35', 'Ever Perfect Fondotinta Compatto Ricarica', 'Future Glow Siero Correttore'], '204'],
      ['Go Vibrant Mascara Lunghezza e Definizione', 'Incurvo e sollevo le ciglia, ma il volume non è il mio scopo', 'waterproof, con oli di jojoba, semi d\'uva e macadamia', 'applicatore curvo per ciglia più lunghe', ['Go Vibrant Mascara Volume 3-in-1', 'Go Vibrant Eyeliner Alta Definizione', 'Go Vibrant Matita e Gel Sopracciglia'], '208'],
      ['Tonico Emolliente', 'Servo due routine, Renewing e Firming', 'tonico adatto a tutti i tipi di pelle, anche sensibili', 'un tonico per due routine', ['Tonico Levigante', 'LongXevity Essenza Tonificante', 'Studio Tonico Anti-Imperfezioni'], '134 e 158']
    ],
    casi: [
      ['Siero Correttore', '«Vorrei risultati simili al retinolo, ma senza usare il retinolo.»', ['Artistry Labs Pro-Retinolo', 'Siero Antietà', 'Siero Vitamina C+HA3'], '152', 'Il biopeptide di mirtillo rosso dà risultati simili al retinolo.'],
      ['Siero Antietà', '«Ho pori visibili e le prime linee sottili. Niente macchie, niente rughe profonde.»', ['Siero Correttore', 'Artistry Labs Siero Illuminante Ricarica', 'Gocce Omega'], '151-153', 'Il Correttore è per i segni avanzati, l\'Illuminante per le macchie.'],
      ['Ever Perfect Fondotinta Compatto Ricarica', '«Ho finito la polvere del fondotinta compatto, ma l\'astuccio è ancora perfetto.»', ['Ever Perfect Portafondotinta', 'Ever Perfect Cipria Fissante', 'Ever Perfect Fondotinta Lunga Tenuta SPF 25'], '202-203', 'L\'astuccio è riutilizzabile: basta la ricarica.'],
      ['Ever Perfect Fondotinta Lunga Tenuta SPF 25', '«Cerco un fondotinta opaco, non in polvere, con protezione solare.»', ['Future Glow Fondotinta Siero SPF 35', 'Ever Perfect Fondotinta Compatto Ricarica', 'Ever Perfect Cipria Fissante'], '204', 'Future Glow ha un effetto luminoso, il Compatto è in polvere.'],
      ['Artistry Labs Ricarica Ritexturizzante', '«Ho già il dispositivo Aquabrasion, ma ho finito peeling e siero.»', ['Artistry Labs Sistema Ritexturizzante', 'Artistry Labs Siero Illuminante Ricarica', 'Dispositivo Aquabrasion'], '174', 'Con il Sistema completo ricomprerebbe anche il dispositivo.'],
      ['Crema Effetto Ultra Lifting', '«Uso detergente e tonico Renewing. Ora la pelle è rilassata: quale prodotto cambio?»', ['Crema-Gel Viso', 'Crema Riattivante', 'Mousse Detergente Hydrating'], '158', 'Per passare a Firming basta cambiare la crema.'],
      ['Dispositivo Artistry Derma-Architect', '«Voglio radiofrequenza e ultrasuoni a casa, non un\'esfoliazione.»', ['Dispositivo Aquabrasion', 'Artistry Labs Sistema Ritexturizzante', 'Artistry Labs Sistema Illuminante'], '179', 'Aquabrasion fa microdermoabrasione, cioè esfolia.'],
      ['Lozione Giorno SPF 30', '«Pelle secca, linea Hydrating: di giorno voglio un solo prodotto che idrati e protegga dal sole.»', ['Crema-Gel Viso', 'Lozione Giorno Riattivante SPF 30', 'Crema Giorno Riattivante SPF 30'], '131', 'La Crema-Gel non ha SPF; le Riattivanti sono della linea Renewing.']
    ],
    routine: [
      [null, 'Qual è l\'ordine giusto della routine Artistry Skin Nutrition?', 'Detergere, tonificare, trattare, idratare, proteggere', ['Detergere, trattare, tonificare, idratare, proteggere', 'Tonificare, detergere, trattare, proteggere, idratare', 'Detergere, tonificare, idratare, trattare, proteggere'], '132', 'Il siero (trattare) va prima dell\'idratante.'],
      ['Gel Rivitalizzante Derma-Architect', 'Qual è l\'inizio corretto della sera Skin Fitness?', 'Detergente, tonico, gel con dispositivo, risciacquo', ['Tonico, gel con dispositivo, detergente, risciacquo', 'Detergente, siero, gel con dispositivo, risciacquo', 'Detergente, gel con dispositivo, tonico, Gocce Omega'], '181', 'Il gel si usa con il dispositivo e poi si risciacqua.'],
      ['Maschera in Tessuto Idratante Omega+', 'Hai messo il siero e poi la Maschera in Tessuto Omega+. Che cosa viene dopo?', 'L\'idratante', ['Il tonico', 'Un altro detergente', 'Lo struccante'], '148', 'La maschera va dopo il siero e prima dell\'idratante.'],
      ['Artistry Labs Sistema Illuminante', 'Una cliente usa ogni giorno il Sistema Illuminante da 10 settimane. Per quanto può continuare?', 'Altre 2 settimane', ['Altre 4 settimane', 'Altre 12 settimane', 'Deve smettere subito'], '176', 'Il massimo è 12 settimane.'],
      ['Artistry Labs Sistema Ritexturizzante', 'Cominci un ciclo del Sistema Ritexturizzante il 1° marzo. Quando finisce?', 'A fine marzo', ['A metà marzo', 'A fine aprile', 'A fine maggio'], '173', 'Ogni ciclo dura 4 settimane.'],
      ['Dispositivo Aquabrasion', 'Con Aquabrasion, quale modalità si usa per prima?', 'Aspirazione, per preparare la pelle', ['Siero, per ammorbidire', 'Luce rossa, da sola', 'È indifferente'], '175', 'L\'Aspirazione pulisce i pori e prepara al Siero Ritexturizzante.'],
      ['Crema Struccante Viso e Occhi', 'Trucco waterproof e doppia pulizia: qual è l\'ordine sensato?', 'Crema Struccante, poi detergente', ['Detergente, poi siero', 'Tonico, poi Crema Struccante', 'Crema Struccante, poi idratante'], '142', 'Prima si scioglie il trucco, poi si deterge la pelle.']
    ],
    kit: [
      ['Pelle mista, solo linea LongXevity: tonificante, contorno occhi e la crema più leggera.', ['LongXevity Essenza Tonificante', 'LongXevity Crema Contorno Occhi', 'LongXevity Crema Morbida Idratante'], ['LongXevity Crema Ricca Nutriente', 'Crema-Gel Contorno Occhi', 'Tonico Emolliente'], 'Per la pelle mista la Morbida è più adatta della Ricca (catalogo, pag. 165-168).'],
      ['Matrimonio a 38 °C: fondotinta in polvere con il suo astuccio e un mascara che allunga.', ['Ever Perfect Fondotinta Compatto Ricarica', 'Ever Perfect Portafondotinta', 'Go Vibrant Mascara Lunghezza e Definizione'], ['Ever Perfect Cipria Fissante', 'Go Vibrant Mascara Volume 3-in-1', 'Future Glow Fondotinta Siero SPF 35'], 'L\'astuccio è venduto a parte e l\'altro mascara punta sul volume (catalogo, pag. 202-208).']
    ]
  },

  persona: {
    quiz: [
      ['Glister Dentifricio Multi-Azione', 'Il dentifricio Glister da 200 g basta per 198 utilizzi. In due, con due lavaggi al giorno a testa, quanto dura?', 'Circa 49 giorni', ['Circa 25 giorni', 'Circa 99 giorni', 'Circa 198 giorni'], '220', 'Sono 4 utilizzi al giorno: 198 : 4 = 49,5.'],
      ['Glister Dentifricio Multi-Azione', 'Viaggio di 14 giorni in due, con due lavaggi al giorno a testa. Basta il dentifricio da 50 g (50 utilizzi)?', 'No, servono 56 utilizzi', ['Sì, servono 28 utilizzi', 'Sì, servono 42 utilizzi', 'No, servono 112 utilizzi'], '220', '14 × 2 × 2 = 56.'],
      ['Glister Collutorio Multi-Azione', 'Il Collutorio Glister fa fino a 100 risciacqui. Con la routine consigliata, quanto dura per una persona?', '50 giorni', ['25 giorni', '100 giorni', '200 giorni'], '217 e 222', 'La routine Glister si fa due volte al giorno.'],
      ['g&h Protect Sapone Mani', 'Un flacone di Sapone Mani g&h fa 450 lavaggi. In 3 persone, con 5 lavaggi al giorno a testa, quanto dura?', '30 giorni', ['15 giorni', '45 giorni', '90 giorni'], '232', 'Sono 15 lavaggi al giorno: 450 : 15 = 30.'],
      ['g&h Nourish Crema Piedi', 'Quale prodotto g&h dà il maggiore aumento immediato di idratazione?', 'Nourish Crema Piedi', ['Nourish Crema Mani', 'Nourish Lozione Corpo', 'Refresh Latte Corpo'], '226-228', '290% contro 127%, 173% e 146%.'],
      ['Satinique Purificante', 'In casa c\'è un bimbo di 4 anni. Quale linea Satinique non deve condividere?', 'Purificante', ['Idratante', '2 in 1', 'Riparazione Intensa'], '237', 'Purificante, Antiforfora e Tonico Anticaduta non sono adatti ai bambini.'],
      ['Glister Spazzolino Elettrico Multi-Azione', 'Lo Spazzolino Elettrico Glister ti ha avvisato 4 volte. Da quanto stai spazzolando?', '2 minuti', ['1 minuto', '3 minuti', '4 minuti'], '218', 'L\'avviso arriva ogni 30 secondi.'],
      ['Satinique Shampoo Antiforfora', 'Quale ingrediente vegetale distingue lo Shampoo Antiforfora, contro il prurito?', 'Zenzero', ['Rosmarino', 'Ginseng siberiano', 'Olio di mandorla'], '247', 'Il rosmarino è nel Purificante, il ginseng nell\'Anticaduta, la mandorla nell\'Idratante.'],
      ['g&h Nourish Crema Mani', 'Metti la Crema Mani Nourish lunedì alle 8:00. Fino a quando può trattenere l\'umidità?', 'Mercoledì alle 8:00', ['Lunedì alle 20:00', 'Martedì alle 8:00', 'Giovedì alle 8:00'], '226', 'L\'effetto arriva fino a 48 ore.'],
      ['Satinique Anticaduta', 'Shampoo e Balsamo Anticaduta possono salvare fino a 1.400 capelli al mese. In un trimestre?', 'Fino a 4.200', ['Fino a 2.800', 'Fino a 5.600', 'Fino a 14.000'], '244', '1.400 × 3 = 4.200.']
    ],
    vero: [
      ['g&h Protect Crema Solare SPF 50+', 'Una famiglia con un bimbo di 2 anni può usare per tutti la Crema Solare g&h Protect', false, '233', 'è adatta dai 3 anni in su'],
      ['Satinique 2 in 1', 'Un bambino di 4 anni può usare Satinique 2 in 1', true, '243', 'è adatto a partire dai 3 anni'],
      ['Satinique Tonico Anticaduta', 'Il Tonico Anticaduta Satinique è adatto a tutta la famiglia, bambini compresi', false, '237', 'è tra i tre prodotti non adatti ai bambini'],
      ['g&h Protect Detergente Mani', 'Un bimbo di 5 anni può usare da solo il Detergente Mani g&h', false, '232', 'sotto i 6 anni serve la supervisione di un adulto'],
      ['Satinique Siero-Olio Riparatore', 'Siero-Olio Riparatore e Lozione Riparazione Intensa hanno in comune che non si risciacquano', true, '242', 'entrambi sono senza risciacquo'],
      ['Glister Kids Dentifricio', 'Glister Kids è un dentifricio senza fluoro', false, '223', 'è un gel anticarie al fluoro'],
      ['Satinique Shampoo Antiforfora', 'Chi ha solo la cute grassa, senza forfora né prurito, deve scegliere per forza l\'Antiforfora', false, '246-247', 'per il sebo c\'è la linea Purificante'],
      ['g&h Protect Deodorante Roll-on', 'I deodoranti g&h Protect Spray e Roll-on sono entrambi senza alcol', true, '231', 'cambiano formato e fragranza, non questo aspetto'],
      ['g&h Protect Sapone Mani', 'Il Sapone Mani g&h Protect è la scelta giusta quando manca l\'acqua', false, '232', 'senza acqua si usa il Detergente Mani'],
      ['Satinique Purificante', 'Chi ha i capelli tinti può usare Satinique Purificante', true, '246', 'è indicato anche per capelli tinti']
    ],
    indizi: [
      ['g&h Nourish Crema Piedi', 'Con l\'urea rimuovo le cellule morte', 'miglioramenti visibili dopo una sola notte', 'urea che rimuove le cellule morte', ['g&h Nourish Crema Mani', 'g&h Nourish Lozione Corpo', 'g&h Refresh Bagnoschiuma Esfoliante'], '226'],
      ['Satinique Siero-Olio Riparatore', 'Do lucentezza, non ungo e non mi risciacqui', 'protegge le cuticole dal calore con una formula non grassa', 'lucentezza senza ungere', ['Satinique Trattamento Riparazione Intensa', 'Satinique Tonico Anticaduta', 'Satinique Idratante'], '242'],
      ['Satinique Shampoo Antiforfora', 'Con lo zenzero calmo il prurito e in 2 settimane si vede', 'aumenta del 35% l\'idratazione del cuoio capelluto secco', 'zenzero per il cuoio capelluto', ['Satinique Purificante', 'Satinique Anticaduta', 'Satinique Idratante'], '247'],
      ['Satinique Purificante', 'Con il rosmarino tengo a bada il sebo', 'profuma di eucalipto, menta piperita e lavanda', 'rosmarino contro il sebo', ['Satinique Shampoo Antiforfora', 'Satinique 2 in 1', 'Satinique Anticaduta'], '246'],
      ['Satinique Anticaduta', 'Il mio ingrediente simbolo è il ginseng siberiano', 'shampoo e balsamo che danno corpo ai capelli fini', 'ginseng siberiano', ['Satinique Riparazione Intensa', 'Satinique Purificante', 'Satinique Idratante'], '244'],
      ['g&h Protect Deodorante Roll-on', 'Asciugo senza lasciare aloni, con zenzero e bisabololo', 'antitraspirante nel formato più piccolo, 100 ml', 'zenzero e bisabololo', ['g&h Protect Deodorante Spray', 'g&h Protect Saponetta', 'g&h Refresh Latte Corpo'], '231'],
      ['g&h Protect Deodorante Spray', 'Più ti muovi, più si sente il mio profumo', 'usa la fragranza incapsulata', 'profumo che si attiva con il movimento', ['g&h Protect Deodorante Roll-on', 'Glister Spray Rinfrescante', 'g&h Protect Detergente Mani'], '231'],
      ['Glister Spazzolino Multi-Azione', 'Pulisco anche lingua e interno delle guance, senza corrente', 'confezione da quattro, con setole morbide o medie', 'quattro colori, uno a testa', ['Glister Spazzolino Elettrico Multi-Azione', 'Glister Filo Interdentale', 'Glister Collutorio Multi-Azione'], '221'],
      ['g&h Baby Lozione', 'Trattengo l\'idratazione fino al bagnetto di domani', 'texture non grassa per la pelle più delicata', 'dal bagnetto al bagnetto', ['g&h Baby Bagnoschiuma e Shampoo', 'g&h Nourish Lozione Corpo', 'g&h Refresh Latte Corpo'], '235']
    ],
    casi: [
      ['Satinique 2 in 1', '«Siamo in tre, con un bimbo di 4 anni: voglio un solo flacone per i capelli di tutti.»', ['Satinique Purificante', 'Satinique Shampoo Antiforfora', 'Satinique Tonico Anticaduta'], '237 e 243', 'Gli altri tre non sono adatti ai bambini.'],
      ['Satinique Purificante', '«Ho la cute grassa, ma niente forfora, e i capelli tinti.»', ['Satinique Shampoo Antiforfora', 'Satinique Riparazione Intensa', 'Satinique Tonico Anticaduta'], '246', 'Controlla il sebo e va bene anche sui capelli tinti.'],
      ['Satinique Shampoo Antiforfora', '«Ho prurito e scaglie, e la cute è anche secca.»', ['Satinique Purificante', 'Satinique Idratante', 'Satinique Tonico Anticaduta'], '247', 'Allevia prurito e desquamazione e idrata il cuoio capelluto secco.'],
      ['Satinique Siero-Olio Riparatore', '«Uso la piastra e voglio lucentezza con un olio, senza risciacquare.»', ['Satinique Lozione Riparazione Intensa', 'Satinique Trattamento Riparazione Intensa', 'Satinique Idratante'], '242', 'Anche la Lozione non si risciacqua, ma non è un olio.'],
      ['g&h Protect Deodorante Spray', '«Faccio sport e voglio un profumo che si senta proprio quando mi muovo.»', ['g&h Protect Deodorante Roll-on', 'g&h Protect Saponetta', 'g&h Refresh Latte Corpo'], '231', 'La fragranza incapsulata si libera con il movimento.'],
      ['g&h Nourish Crema Piedi', '«Ho i talloni screpolati e vorrei vedere una differenza già domattina.»', ['g&h Nourish Crema Mani', 'g&h Nourish Lozione Corpo', 'g&h Refresh Bagnoschiuma Esfoliante'], '226', 'Dà miglioramenti visibili dopo una sola notte.'],
      ['Glister Spazzolino Elettrico Multi-Azione', '«Voglio un solo strumento con modalità diverse per gengive, denti più bianchi e lingua.»', ['Glister Spazzolino Multi-Azione', 'Glister Filo Interdentale', 'Glister Collutorio Multi-Azione'], '219', 'Ha cinque modalità, tra cui Gum Care, Whiten e Tongue.'],
      ['g&h Nourish Bagnoschiuma', '«Sotto la doccia voglio nutrire la pelle secca, non esfoliarla.»', ['g&h Refresh Bagnoschiuma Esfoliante', 'g&h Nourish Lozione Corpo', 'g&h Refresh Latte Corpo'], '227', 'La lozione e il latte si usano dopo la doccia; il Refresh esfolia.']
    ],
    routine: [
      [null, 'Qual è l\'ordine giusto del sistema Glister?', 'Spazzolamento, filo, risciacquo', ['Filo, risciacquo, spazzolamento', 'Risciacquo, spazzolamento, filo', 'Spazzolamento, risciacquo, filo'], '217', 'Il collutorio chiude la routine.'],
      [null, 'Qual è l\'ordine giusto della routine corpo g&h?', 'Detersione, esfoliazione, idratazione, protezione', ['Esfoliazione, idratazione, detersione, protezione', 'Detersione, idratazione, esfoliazione, protezione', 'Detersione, esfoliazione, protezione, idratazione'], '225', 'Prima si pulisce e si esfolia, poi si idrata, infine si protegge.'],
      ['Satinique Tonico Anticaduta', 'Hai lavato i capelli con la linea Anticaduta. Quale gesto la completa?', 'Massaggiare il Tonico sulla cute', ['Mettere il Siero-Olio sulla cute', 'Rilavare con il Purificante', 'Risciacquare con il collutorio'], '245', 'Il Tonico lavora su radici e follicoli.'],
      ['Satinique Shampoo Antiforfora', 'Inizi lo Shampoo Antiforfora il 1° giugno. Da quando i test mostrano risultati?', 'Da metà giugno', ['Dal 3 giugno', 'Da fine luglio', 'Da settembre'], '247', 'La forfora si riduce in appena 2 settimane.'],
      ['Satinique Tonico Anticaduta', 'Inizi il Tonico Anticaduta il 1° maggio. A quando si riferisce il risultato del 42%?', 'A fine maggio', ['A metà maggio', 'A fine giugno', 'A fine agosto'], '245', 'Il dato è misurato dopo 4 settimane di uso regolare.'],
      ['Glister Kids Dentifricio', 'Con un bimbo di 18 mesi, quale di questi gesti va rimandato?', 'Il dentifricio Glister Kids', ['Il bagnetto con g&h Baby', 'La Lozione g&h Baby', 'Nessuno'], '223 e 235', 'Glister Kids è pensato a partire dai 2 anni.'],
      ['Glister Collutorio Multi-Azione', 'In quale passaggio Glister la dose si misura con il tappo?', 'Nel risciacquo', ['Nello spazzolamento', 'Nel filo interdentale', 'In nessuno'], '222', 'Il tappo del Collutorio fa anche da bicchierino con le linee di riempimento.']
    ],
    kit: [
      ['Famiglia con un bimbo di 4 anni: solo linee Satinique che possono usare tutti.', ['Satinique Idratante', 'Satinique 2 in 1', 'Satinique Riparazione Intensa'], ['Satinique Purificante', 'Satinique Shampoo Antiforfora', 'Satinique Tonico Anticaduta'], 'Gli altri tre non sono adatti ai bambini (catalogo, pag. 237).'],
      ['Piega a caldo ogni giorno: scegli solo i prodotti che non si risciacquano.', ['Satinique Lozione Riparazione Intensa', 'Satinique Siero-Olio Riparatore'], ['Satinique Trattamento Riparazione Intensa', 'Satinique Riparazione Intensa', 'Satinique 2 in 1', 'Satinique Idratante'], 'Lozione e Siero-Olio sono senza risciacquo (catalogo, pag. 242).']
    ]
  },

  casa: {
    quiz: [
      ['eSpring Filtro e Prefiltro di Ricambio', 'Una famiglia usa 20 litri al giorno di acqua eSpring. Quando va cambiato il filtro?', 'Dopo circa 250 giorni', ['Dopo circa 100 giorni', 'Dopo 365 giorni', 'Dopo circa 500 giorni'], '283', '5.000 : 20 = 250 giorni, quindi prima dell\'anno.'],
      ['eSpring Filtro e Prefiltro di Ricambio', 'Quanti litri al giorno si possono usare al massimo perché il filtro eSpring duri tutto l\'anno?', 'Circa 14', ['Circa 5', 'Circa 27', 'Circa 50'], '279', '5.000 litri : 365 giorni = 13,7.'],
      ['eSpring con Deviatore', 'A quante bottiglie da 500 ml corrispondono i litri trattati da un filtro eSpring?', '10.000', ['2.500', '5.000', '50.000'], '279', '5.000 litri : 0,5 = 10.000.'],
      ['Dish Drops Tavolette Lavastoviglie', 'Una confezione di Dish Drops Tavolette ha 60 pezzi. Con due lavaggi al giorno, quanto dura?', '30 giorni', ['15 giorni', '60 giorni', '120 giorni'], '263', '60 : 2 = 30.'],
      ['SA8 Everyday Fogli', 'La confezione SA8 Everyday pesa 240 g e ha 60 fogli. Quanto detersivo porti in viaggio per 5 lavaggi, con un foglio a lavaggio?', '20 g', ['4 g', '48 g', '100 g'], '256', '240 : 60 = 4 g a foglio; 4 × 5 = 20 g.'],
      ['Erogatore a Immersione 1 l', 'Ogni pressione dell\'Erogatore dà 3 ml. Quante pressioni si ricavano da un flacone da 1 litro?', 'Circa 333', ['Circa 100', 'Circa 500', 'Circa 3.000'], '267', '1.000 : 3 = 333.'],
      ['Atmosphere Sky', 'Con tutte le estensioni possibili, quanti anni di garanzia può avere Atmosphere Sky?', '5 anni', ['2 anni', '3 anni', '10 anni'], '285', '2 anni standard più un massimo di 3 supplementari.'],
      ['Atmosphere Sky', 'Atmosphere Sky può trattare 510 m³ l\'ora. In una stanza da 106 m³, quante volte l\'ora filtra tutta l\'aria?', 'Circa 5', ['Circa 2', 'Circa 10', 'Circa 50'], '285', '510 : 106 = 4,8.'],
      ['Atmosphere Sky', 'L\'aria di casa può essere da 2 a 5 volte più contaminata di quella esterna. Se fuori il valore è 10, dentro può arrivare a:', '50', ['15', '20', '100'], '287', 'Nel caso peggiore 10 × 5 = 50.'],
      ['eSpring con Rubinetto Ausiliario', 'Quale parte di eSpring agisce su batteri e virus?', 'I LED UV-C', ['Il prefiltro', 'Il deviatore', 'Il display'], '278', 'Il carbone riduce i contaminanti; la luce UV-C elimina i microrganismi.']
    ],
    vero: [
      ['eSpring con Deviatore', 'eSpring toglie dall\'acqua anche calcio e magnesio', false, '280', 'riduce i contaminanti ma preserva i minerali benefici'],
      ['eSpring con Rubinetto Ausiliario', 'Filtro al carbone e LED UV-C di eSpring fanno lo stesso lavoro', false, '278', 'il carbone riduce i contaminanti, i LED agiscono sui microrganismi'],
      ['SA8 Delicato', 'Una maglia di lana si può lavare a mano con SA8 Delicato', true, '253', 'è fatto per lana e seta, a mano o in lavatrice'],
      ['SA8 Color Liquido Concentrato', 'SA8 Color ravviva i colori grazie agli sbiancanti ottici', false, '253', 'non contiene candeggina né sbiancanti ottici'],
      ['Dish Drops Tavolette Lavastoviglie', 'Le Dish Drops Tavolette richiedono un programma ad almeno 60 °C', false, '263', 'sono efficaci già a 40 °C'],
      ['iCook Padelle Antiaderenti', 'Le Padelle Antiaderenti iCook vanno bene sull\'induzione, ma non a fuoco alto', true, '275', 'si usano solo a fuoco basso o medio'],
      ['eSpring Staffa a Parete', 'La Staffa a Parete va bene anche per eSpring con Rubinetto Ausiliario', false, '283', 'è compatibile solo con i sistemi a rubinetto esistente'],
      ['SA8 Smacchiante Candeggiante', 'SA8 Smacchiante Candeggiante si può usare anche sui capi colorati', true, '255', 'è per tutti i tessuti e rende i colori più brillanti'],
      ['eSpring Filtro e Prefiltro di Ricambio', 'Per cambiare il filtro eSpring servono attrezzi e circa mezz\'ora', false, '280', 'la regola è 2-1-0: 2 minuti, 1 volta l\'anno, 0 attrezzi'],
      ['Atmosphere Sky', 'eSpring e Atmosphere Sky si controllano con la stessa app', true, '278', 'è l\'app Amway Healthy Home']
    ],
    indizi: [
      ['SA8 Smacchiante Candeggiante', 'Rendo i bianchi più bianchi, ma non faccio paura ai colori', 'confezione da 1 kg che potenzia il lavaggio normale', 'potenzia il lavaggio normale', ['SA8 Pre-Wash Spray', 'SA8 Color Liquido Concentrato', 'SA8 Ammorbidente'], '255'],
      ['SA8 Delicato', 'Mi scelgono i tessuti che temono la lavatrice', 'formulato per lana e seta, anche a mano', 'lana e seta', ['SA8 Baby', 'SA8 Color Liquido Concentrato', 'SA8 Ammorbidente'], '253'],
      ['SA8 Everyday Fogli', 'Lavo i vestiti, ma non sono né liquido né polvere', 'sessanta dosi leggere, comode in valigia', 'bucato da viaggio', ['SA8 Color Liquido Concentrato', 'SA8 Baby', 'Dish Drops Tavolette Lavastoviglie'], '256'],
      ['eSpring Staffa a Parete', 'Libero il piano di lavoro, ma solo se usi il rubinetto che hai già', 'si fissa su cartongesso, legno o cemento', 'spazio libero sul piano', ['eSpring Kit Rubinetto Esistente', 'eSpring Kit Rubinetto Ausiliario', 'eSpring Prefiltro di Ricambio'], '283'],
      ['eSpring Modello Mini', 'Racconto come funziona un sistema, ma non tratto acqua', 'per le dimostrazioni, senza bisogno di un lavello', 'dimostrazione senza lavello', ['eSpring con Deviatore', 'eSpring Borraccia', 'eSpring con Rubinetto Ausiliario'], '282'],
      ['eSpring Kit Rubinetto Esistente', 'Collego il sistema al rubinetto che hai già, senza utensili particolari', 'comprende il Deviatore, per eSpring sopra il piano', 'Deviatore da fissare', ['eSpring Kit Rubinetto Ausiliario', 'eSpring Staffa a Parete', 'eSpring Prefiltro di Ricambio'], '283'],
      ['iCook Padelle Antiaderenti', 'Amo l\'induzione, ma non il fuoco alto', 'la base resta piatta e i coperchi si ripongono capovolti', 'antiaderente per induzione', ['iCook Wok 35 cm', 'iCook Set Prestige', 'iCook Set Coltelli'], '275'],
      ['Erogatore SA8 4 l', 'Lavoro soltanto con il formato grande', 'meccanismo a molla fatto apposta per SA8 Liquido', 'molla per il flacone da 4 litri', ['Erogatore a Immersione 1 l', 'Flacone Dispensatore', 'Spruzzatore a Pistola'], '267'],
      ['iCook Set Coltelli', 'Lama, supporto e punta nascono da un unico pezzo di metallo', 'acciaio inossidabile tedesco', 'forgiati in un solo pezzo', ['iCook Wok 35 cm', 'iCook Padelle Antiaderenti', 'Dish Drops Scrub Buds'], '276']
    ],
    casi: [
      ['SA8 Delicato', '«Ho una sciarpa di seta e un maglione di lana, e la lavatrice è rotta.»', ['SA8 Color Liquido Concentrato', 'SA8 Smacchiante Candeggiante', 'SA8 Pre-Wash Spray'], '253', 'È specifico per lana e seta e si usa anche a mano.'],
      ['SA8 Smacchiante Candeggiante', '«I bianchi sono spenti: voglio potenziare tutto il lavaggio, non trattare un solo punto.»', ['SA8 Pre-Wash Spray', 'SA8 Ammorbidente', 'SA8 Color Liquido Concentrato'], '255', 'Il Pre-Wash serve per una macchia precisa.'],
      ['SA8 Everyday Fogli', '«Parto con il solo bagaglio a mano e dovrò fare il bucato.»', ['SA8 Color Liquido Concentrato', 'SA8 Smacchiante Candeggiante', 'SA8 Ammorbidente'], '256', 'I fogli sono leggeri e comodi da portare in viaggio.'],
      ['eSpring Staffa a Parete', '«Ho già eSpring con il Deviatore, ma occupa troppo piano. Non voglio cambiare sistema.»', ['eSpring con Rubinetto Ausiliario', 'eSpring Kit Rubinetto Ausiliario', 'eSpring Prefiltro di Ricambio'], '283', 'La staffa è fatta proprio per i sistemi con rubinetto esistente.'],
      ['eSpring Modello Mini', '«Devo spiegare eSpring a casa di amici, senza toccare il loro lavello.»', ['eSpring con Deviatore', 'eSpring Borraccia', 'eSpring Staffa a Parete'], '282', 'È leggero e pensato per le dimostrazioni.'],
      ['Atmosphere Sky', '«Mio figlio è allergico ai pollini e in casa non abbiamo ancora nessun apparecchio.»', ['Atmosphere Sky Filtro HEPA', 'Atmosphere Sky Filtro a Carbone', 'eSpring con Deviatore'], '284-286', 'I soli filtri sono ricambi: serve prima il sistema.'],
      ['iCook Padelle Antiaderenti', '«Ho il piano a induzione e voglio un rivestimento a cui il cibo non si attacca.»', ['iCook Wok 35 cm', 'iCook Set Prestige', 'Dish Drops Scrub Buds'], '275', 'Le altre pentole sono in acciaio, senza rivestimento antiaderente.'],
      ['Dish Drops Detergente Liquido', '«Lavo i piatti a mano, con acqua fredda, e ho la pelle delicata.»', ['Dish Drops Tavolette Lavastoviglie', 'Dish Drops Scrub Buds', 'L.O.C. Detergente Cucina'], '263', 'Funziona in acqua fredda e aiuta a proteggere la pelle.']
    ],
    routine: [
      ['SA8 Pre-Wash Spray', 'Polsino macchiato su una camicia colorata: qual è l\'ordine giusto?', 'Pre-Wash Spray, SA8 Color, Ammorbidente', ['SA8 Color, Ammorbidente, Pre-Wash Spray', 'Ammorbidente, Pre-Wash Spray, SA8 Color', 'Pre-Wash Spray, Ammorbidente, SA8 Color'], '253-255', 'Si tratta la macchia, si lava, poi si ammorbidisce.'],
      ['iCook Set Prestige', 'Devi cucinare un pasto intero con un solo fornello. Che cosa permette la batteria iCook?', 'Sovrapporre gli elementi', ['Usare il forno a 250 °C', 'Cuocere senza coperchi', 'Collegare due wok'], '269', 'Ogni elemento è sovrapponibile.'],
      ['iCook Set Prestige', 'Vuoi fare un budino a bagnomaria con iCook. Su quale casseruola metti il piatto?', 'Da 4 litri', ['Da 1 litro', 'Da 2 litri', 'Da 3 litri'], '273', 'Il piatto per bagnomaria si usa con la casseruola da 4 litri.'],
      ['eSpring Filtro e Prefiltro di Ricambio', 'Cambi oggi il filtro eSpring e usi 10 litri al giorno. Quando lo cambi di nuovo?', 'Tra un anno', ['Tra 3 mesi', 'Tra 6 mesi', 'Tra 500 giorni'], '283', 'In un anno usi 3.650 litri: scade prima l\'anno dei 5.000 litri.'],
      ['Amway Pulitore per il Forno', 'Metti il Pulitore per il Forno alle 10:00. Quando ha finito di sciogliere lo sporco?', 'Verso le 10:30', ['Verso le 10:05', 'Verso le 12:00', 'La sera'], '264', 'Agisce in circa 30 minuti.'],
      ['L.O.C. Detergente Multiuso', 'Per prelevare e poi spruzzare L.O.C. Multiuso, quali due accessori servono?', 'Erogatore a Immersione 1 l e Spruzzatore', ['Erogatore SA8 4 l e Spruzzatore', 'Flacone Dispensatore ed Erogatore SA8 4 l', 'Due Flaconi Dispensatori'], '259 e 267', 'L\'altro erogatore è solo per SA8 da 4 litri.'],
      ['iCook Wok 35 cm', 'Una ricetta chiede 220 °C in forno. Puoi usare il Wok iCook?', 'No, il limite è 204 °C', ['Sì, fino a 250 °C', 'Sì, ma senza coperchio', 'No, mai in forno'], '274', 'In forno si può usare, ma non oltre 204 °C.']
    ],
    kit: [
      ['Rubinetto dedicato e niente sul piano: il sistema, il ricambio per l\'anno prossimo e l\'acqua da portare in ufficio.', ['eSpring con Rubinetto Ausiliario', 'eSpring Filtro e Prefiltro di Ricambio', 'eSpring Borraccia'], ['eSpring con Deviatore', 'eSpring Staffa a Parete', 'eSpring Kit Rubinetto Esistente'], 'Gli altri tre sono per il sistema sopra il piano (catalogo, pag. 281-283).'],
      ['Un colletto da trattare in un punto, bianchi da ravvivare e camicie facili da stirare.', ['SA8 Pre-Wash Spray', 'SA8 Smacchiante Candeggiante', 'SA8 Ammorbidente'], ['SA8 Baby', 'SA8 Everyday Fogli', 'SA8 Delicato'], 'Spray sul punto, ossigeno attivo nel lavaggio, ammorbidente per la stiratura (catalogo, pag. 254-255).']
    ]
  }
};
