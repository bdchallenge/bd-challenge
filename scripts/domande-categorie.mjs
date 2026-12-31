// Domande per categoria e livello, scritte dal catalogo Amway (publication.pdf): "p" è la pagina.
// Uso: node scripts/domande-categorie.mjs  ->  crea src/data/prova.json per la versione di prova.
import { writeFileSync } from 'node:fs';
import { EXPERT } from './domande-esperto.mjs';

// Frasi con ___ : diventano una domanda di Quiz Arena e una di Vero o Falso.
// [livello, prodotto o null, frase, risposta, sbagliate, pagina]
const FACTS = {
  nutrizione: [
    [1, 'Nutrilite Daily', 'La dose di Nutrilite Daily è ___ al giorno', '1 compressa', ['2 compresse', '3 compresse', '1 bustina'], 44],
    [1, 'Nutrilite Immuno', 'Le caramelle gommose Nutrilite Immuno sono al gusto di ___', 'lampone', ['ciliegia', 'arancia tropicale', 'pesca'], 52],
    [1, 'Nutrilite Sleep Easy', 'Nutrilite Sleep Easy è una caramella gommosa al gusto di ___', 'ciliegia', ['lampone', 'frutti rossi', 'albicocca'], 56],
    [1, 'Nutrilite All Plant Protein', 'Nutrilite All Plant Protein contiene proteine di origine ___', 'vegetale', ['animale', 'marina', 'lattiera'], 45],
    [1, 'Nutrilite Vitamina C Plus', 'Nutrilite Vitamina C Plus rilascia la vitamina C in modo costante per ___', '8 ore', ['2 ore', '4 ore', '24 ore'], 50],
    [1, 'XS Power Drink', 'XS Power Drink si vende in lattine da ___', '250 ml', ['150 ml', '330 ml', '500 ml'], 112],
    [2, 'Nutrilite Omega-3 Triple Strength', 'Una capsula di Nutrilite Omega-3 Triple Strength contiene ___ di acidi grassi omega-3', '715 mg', ['250 mg', '430 mg', '1.000 mg'], 48],
    [2, 'Nutrilite Balance Within Probiotics', 'Nutrilite Balance Within Probiotics contiene ___ ceppi di batteri probiotici', '2', ['1', '4', '8'], 40],
    [2, 'Nutrilite Vitamina D', 'Una compressa di Nutrilite Vitamina D fornisce ___', '15 μg (600 IU)', ['5 μg (200 IU)', '25 μg (1.000 IU)', '50 μg (2.000 IU)'], 62],
    [2, 'bodykey Barrette Sostitutive del Pasto', 'Le Barrette Sostitutive del Pasto bodykey contengono 13 vitamine e ___ minerali', '11', ['3', '5', '20'], 87],
    [2, 'XS High Protein Energy Bar', 'Ogni XS High Protein Energy Bar fornisce ___ di proteine', '15 g', ['8 g', '22 g', '29 g'], 99],
    [2, 'Nutrilite Less Stress, More Yes', 'La bevanda Nutrilite Less Stress, More Yes è al gusto di ___', 'albicocca e arancia', ['pesca e limone', 'lampone e menta', 'vaniglia e cocco'], 51],
    [2, 'Nutrilite Omega-3 Triple Strength', 'In una capsula di Omega-3 Triple Strength, la parte di EPA e DHA è di ___', '500 mg', ['250 mg', '350 mg', '650 mg'], 48],
    [2, 'Nutrilite Omega-3 Triple Strength', "L'olio di pesce Nutrilite passa una purificazione in ___ fasi", '9', ['3', '5', '12'], 47],
    [2, 'XS Rhodiola Plus', 'Ogni compressa di XS Rhodiola Plus contiene ___ di vitamina C', '30 mg', ['15 mg', '60 mg', '80 mg'], 95],
    [2, 'XS Pre-Workout Drink', 'Una porzione di XS Pre-Workout Drink contiene ___ di BCAA', '4,3 g', ['2,1 g', '3 g', '5,5 g'], 96],
    [2, 'XS High Protein Energy Bar', 'Nella formula 40-30-30 di XS High Protein Energy Bar i carboidrati danno il ___ dell\'energia', '40%', ['30%', '50%', '60%'], 99],
    [2, 'bodykey Tisana', 'La Tisana bodykey va lasciata in infusione per ___', 'cinque minuti', ['due minuti', 'dieci minuti', 'quindici minuti'], 92],
    [2, 'Nutrilite Double X', 'PhytoBlend, dentro Nutrilite Double X, unisce ___ ingredienti di origine vegetale', '22', ['12', '16', '30'], 42]
  ],
  bellezza: [
    [1, null, 'Ogni prodotto Artistry Skin Nutrition contiene semi di ___', 'chia bianca', ['girasole', 'lino', 'zucca'], 128],
    [1, 'Mousse Detergente Hydrating', "La linea Artistry Skin Nutrition per una pelle fresca e idratata si chiama ___", 'Hydrating', ['Renewing', 'Firming', 'Balancing'], 129],
    [1, 'Protezione UV Multi-Difesa SPF 50+', 'La Protezione UV Multi-Difesa Artistry difende dai raggi UVA, UVB e dalla luce ___', 'blu', ['verde', 'gialla', 'bianca'], 139],
    [1, 'Go Vibrant Fard Crema e Polvere', 'Il Fard Go Vibrant unisce nella stessa confezione ___', 'crema e polvere', ['gel e olio', 'crema e siero', 'polvere e matita'], 215],
    [1, 'Maschera in Tessuto Idratante Omega+', 'La Maschera in Tessuto Omega+ si ispira ai rituali di bellezza ___', 'coreani', ['francesi', 'marocchini', 'svedesi'], 147],
    [1, 'Go Vibrant Quartetto Ombretti', 'Il Quartetto Ombretti Go Vibrant comprende 2 tonalità opache, 1 satinata e 1 ___', 'brillante', ['trasparente', 'nera', 'in crema'], 207],
    [2, 'Siero Vitamina C+HA3', 'Il Siero Vitamina C+HA3 contiene ___ tipi di acido ialuronico', '3', ['1', '2', '5'], 143],
    [2, 'Gocce Omega', 'Delle Gocce Omega si applicano da ___ gocce per volta', '4 a 6', ['1 a 2', '8 a 10', '12 a 15'], 156],
    [2, 'Maschera in Tessuto Idratante Omega+', 'Il trattamento con la Maschera in Tessuto Omega+ dura ___', '15 minuti', ['5 minuti', '30 minuti', '60 minuti'], 147],
    [2, 'Maschera Gel Illuminante Vitamina C+', 'La Maschera Gel Illuminante Vitamina C+ si usa ___', '1-3 volte a settimana', ['due volte al giorno', 'ogni sera', 'una volta al mese'], 146],
    [2, 'Future Glow Fondotinta Siero SPF 35', 'Il Fondotinta Siero Future Glow è waterproof, con ___ di copertura', '10 ore', ['4 ore', '6 ore', '24 ore'], 196],
    [2, 'Future Glow Siero Correttore', 'La finitura del Siero Correttore Future Glow dura fino a ___', '24 ore', ['6 ore', '8 ore', '12 ore'], 198],
    [2, 'Dispositivo Artistry Derma-Architect', 'Artistry Derma-Architect riunisce 2 funzioni e ___ tecnologie', '6', ['3', '4', '8'], 178],
    [2, 'Dispositivo Artistry Derma-Architect', 'La funzione Skin Fitness di Derma-Architect si usa ___', 'due volte alla settimana', ['due volte al giorno', 'ogni sera', 'una volta al mese'], 181],
    [2, 'Protezione UV Multi-Difesa SPF 50+', 'La Protezione UV Multi-Difesa aumenta la capacità di protezione della pelle fino al ___', '350%', ['50%', '150%', '500%'], 140],
    [2, 'Gocce Omega', 'Le Gocce Omega sono fatte per il ___ da ingredienti di origine vegetale', '99%', ['75%', '85%', '90%'], 156],
    [2, 'Maschera in Tessuto Idratante Omega+', 'Il tessuto della Maschera Omega+ trattiene una lozione pari a ___ il suo peso', '10 volte', ['2 volte', '5 volte', '20 volte'], 147]
  ],
  persona: [
    [1, null, "L'igiene orale Glister si fa in ___ passaggi", '3', ['2', '4', '5'], 217],
    [1, 'Glister Kids Dentifricio', 'Glister Kids è un gel al gusto di ___', 'fragola', ['menta', 'limone', 'banana'], 223],
    [1, 'g&h Protect Crema Solare SPF 50+', 'La Crema Solare g&h Protect è adatta ai bambini a partire dai ___', '3 anni', ['6 mesi', '1 anno', '10 anni'], 233],
    [1, 'Satinique 2 in 1', 'Satinique 2 in 1 unisce shampoo e ___', 'balsamo', ['colore', 'lacca', 'olio'], 243],
    [1, 'Glister Collutorio Multi-Azione', 'Il Collutorio Glister Multi-Azione è senza ___', 'alcol', ['menta', 'acqua', 'sapore'], 222],
    [1, 'g&h Refresh Latte Corpo', 'La fragranza di g&h Refresh ricorda ___', 'agrumi e pesca', ['lavanda e camomilla', 'vaniglia e cocco', 'menta e pino'], 228],
    [2, 'g&h Nourish Crema Mani', 'La Crema Mani g&h Nourish contiene il ___ di burro di karitè', '16%', ['2%', '8%', '40%'], 226],
    [2, 'Glister Kids Dentifricio', 'Glister Kids Dentifricio è pensato a partire dai ___', '2 anni', ['6 mesi', '6 anni', '10 anni'], 223],
    [2, 'Glister Spazzolino Elettrico Multi-Azione', 'Lo Spazzolino Elettrico Glister ha 3 livelli di intensità e ___ modalità', '5', ['2', '3', '8'], 218],
    [2, 'Glister Spazzolino Elettrico Multi-Azione', 'Lo Spazzolino Elettrico Glister dà un promemoria ogni ___', '30 secondi', ['10 secondi', '1 minuto', '2 minuti'], 218],
    [2, 'g&h Refresh Bagnoschiuma Esfoliante', 'Il Bagnoschiuma Esfoliante g&h Refresh contiene perle di ___', 'jojoba', ['argilla', 'corallo', 'zucchero'], 229],
    [2, 'g&h Baby Bagnoschiuma e Shampoo', 'Il Bagnoschiuma e Shampoo g&h Baby ha una formula senza ___', 'sapone', ['acqua', 'schiuma', 'calendula'], 235],
    [2, 'Glister Spazzolino Elettrico Multi-Azione', 'Lo Spazzolino Elettrico Glister compie ___ vibrazioni al minuto', '32.000', ['12.000', '20.000', '48.000'], 219],
    [2, 'g&h Nourish Crema Mani', "La Crema Mani g&h Nourish aumenta subito l'idratazione della pelle del ___", '127%', ['46%', '92%', '210%'], 226],
    [2, 'g&h Refresh Latte Corpo', "Il Latte Corpo g&h Refresh aumenta subito l'idratazione della pelle del ___", '146%', ['73%', '110%', '200%'], 228],
    [2, 'Satinique Purificante', 'Satinique Purificante rimuove in un solo lavaggio il ___ del sebo in eccesso', '28%', ['8%', '15%', '60%'], 246],
    [2, 'Satinique Tonico Anticaduta', 'Il Tonico Anticaduta Satinique riduce la caduta dovuta alla rottura fino al ___ in 4 settimane', '42%', ['18%', '30%', '65%'], 245],
    [2, 'Satinique Idratante', 'Satinique Idratante lascia i capelli il ___ più morbidi', '92%', ['35%', '50%', '75%'], 240]
  ],
  casa: [
    [1, null, 'Tutti i prodotti Amway Home contengono la formula ___', 'BIOQUEST', ['VITALOK', 'OPTITEMP', 'REMINACT'], 251],
    [1, 'SA8 Ammorbidente', "SA8 Ammorbidente riduce l'usura dei tessuti e la carica ___", 'elettrostatica', ['batterica', 'calorica', 'acida'], 254],
    [1, 'Dish Drops Detergente Liquido', 'Dish Drops Detergente Liquido contiene ___ e non irrita la pelle', 'aloe vera', ['candeggina', 'ammoniaca', 'sabbia'], 263],
    [1, 'Atmosphere Sky', 'Atmosphere Sky è un sistema per il trattamento ___', "dell'aria", ["dell'acqua", 'del bucato', 'della luce'], 284],
    [1, 'iCook Set Coltelli', 'Il Set Coltelli iCook comprende ___ pezzi', '5', ['3', '8', '12'], 276],
    [1, 'eSpring con Deviatore', 'eSpring unisce i LED UV-C a un filtro al ___', 'carbone', ['sale', 'vetro', 'cotone'], 278],
    [2, 'eSpring Filtro e Prefiltro di Ricambio', 'Un filtro eSpring tratta fino a ___ di acqua', '5.000 litri', ['500 litri', '1.000 litri', '20.000 litri'], 279],
    [2, 'Amway Pulitore per il Forno', 'Amway Pulitore per il Forno scioglie le incrostazioni in circa ___', '30 minuti', ['5 minuti', '2 ore', '8 ore'], 264],
    [2, 'Flacone Dispensatore', 'Il Flacone Dispensatore Amway Home contiene fino a ___ di soluzione', '500 ml', ['250 ml', '1 litro', '2 litri'], 267],
    [2, 'iCook Set Prestige', 'Il Set Prestige iCook comprende ___ pezzi', '27', ['12', '18', '35'], 272],
    [2, 'Atmosphere Sky', 'Atmosphere Sky ha ___ filtri già installati', 'tre', ['uno', 'due', 'cinque'], 284],
    [2, 'SA8 Smacchiante Candeggiante', 'SA8 Smacchiante Candeggiante è a base di ___', 'ossigeno attivo', ['cloro', 'ammoniaca', 'aceto'], 255],
    [2, 'eSpring con Rubinetto Ausiliario', 'eSpring riduce in modo efficace oltre ___ contaminanti', '170', ['50', '90', '300'], 278],
    [2, 'eSpring con Rubinetto Ausiliario', 'I LED UV-C di eSpring sono progettati per durare fino a ___', '10 anni', ['1 anno', '3 anni', '25 anni'], 279],
    [2, 'eSpring Filtro e Prefiltro di Ricambio', 'Il filtro eSpring riduce particelle fino a ___', '0,2 micron', ['2 micron', '5 micron', '10 micron'], 278],
    [2, 'iCook Set Prestige', 'Il metodo Vitalok trattiene fino a ___ in più di vitamine e minerali rispetto ai metodi tradizionali', 'un terzo', ['un decimo', 'la metà', 'il doppio'], 271],
    [2, 'iCook Wok 35 cm', 'Il Wok iCook in forno non deve superare i ___', '204 °C', ['120 °C', '160 °C', '260 °C'], 274],
    [2, 'iCook Padelle Antiaderenti', "Il rivestimento delle Padelle Antiaderenti iCook è ___ più resistente all'abrasione delle versioni precedenti", 'cinque volte', ['due volte', 'tre volte', 'dieci volte'], 275]
  ]
};

// Tre indizi diversi sullo stesso prodotto: Product Detective, Caccia al Tesoro, Match Challenge e Memory.
// [livello, prodotto, indovinello, indizio, parola chiave, pagina]
const CLUES = [
  [1, 'Nutrilite Sleep Easy', 'Sono la caramella gommosa della sera, con melatonina', 'contiene estratti di camomilla e luppolo', 'camomilla e luppolo', 56],
  [1, 'Nutrilite Vision Plus', 'Mi prendo cura degli occhi con luteina e zeaxantina', 'capsula molle con quattro carotenoidi e zinco', 'benessere della vista', 59],
  [1, 'XS Magnesio in Stick', 'Sono un minerale in granuli al limone, comodo da tenere in borsa', 'aiuta il normale funzionamento dei muscoli, in stick al limone', 'stick granulare al limone', 108],
  [1, 'Nutrilite Kids Omega-3', 'Sono morbida, masticabile, alla frutta e porto DHA ed EPA ai bambini', "la sua mascotte è l'ape Bee Bee", 'ape Bee Bee', 77],
  [1, 'Nutrilite Aglio', "Vengo da una pianta dall'odore forte, ma la menta mi aiuta a nasconderlo", 'aiuta a mantenere un livello corretto di colesterolo', 'erba con gusto di menta', 63],
  [2, "Nutrilite Can't Stop, Won't Stop", 'Sono uno stick alla pesca con caffeina naturale', 'energia in stick con estratto di yerba mate', 'yerba mate', 55],
  [2, 'Nutrilite Be Focused', 'Sono una caramella gommosa con guaranà e vitamine B6 e B12', 'gusto arancia tropicale, per restare concentrati', 'caramella al guaranà', 53],
  [2, 'Nutrilite Cardo Mariano', 'Unisco una pianta spinosa al tarassaco', 'dedicato al benessere del fegato', 'tarassaco e curcuma', 66],
  [2, 'Nutrilite Prostafit', 'Sono fatto per lui, con radice di ortica', 'contiene olio di semi di zucca', 'palma nana', 73],
  [2, 'Nutrilite Appetite Controller', 'Mescolato ai liquidi divento un gel e do senso di sazietà', 'contiene glucomannano', 'radice di konjac', 91],
  [2, 'Nutrilite Metabolism Plus', 'Contengo un bifidobatterio trattato termicamente', '60 capsule senza glutine e senza lattosio, con vitamine B2 e B5', 'kiwi e carota viola', 38],
  [2, "Nutrilite Women's 40+ Support", 'Riunisco soia, magnesio e vitamina D per una precisa fase della vita', 'pensato per chi ha tra i 40 e i 60 anni', 'salvia e zafferano', 69],
  [2, 'Nutrilite Beauty You Glow', 'Sono una caramella con collagene, acido ialuronico e melograno', 'biotina, selenio e vitamine A, C ed E da masticare', 'caramella ai frutti rossi', 54],
  [2, 'XS Electrolyte Drink', 'Il mio trio speciale è guaranà, maca e quercetina', '15 stick da 25 g al gusto arancia e lime', 'radice di maca', 97],
  [2, 'XS Power Drink Elite Focus', 'La mia caffeina naturale arriva dai chicchi di caffè verde', 'energia, prestazioni mentali ed equilibrio in lattina', 'caffè verde', 110],

  [1, 'Maschera Notte', 'Mi metti la sera e agisco mentre dormi', 'contiene centella asiatica fermentata e olio di lavanda', 'agisce mentre dormi', 162],
  [1, 'Crema Struccante Viso e Occhi', 'Sono cremosa e sciolgo anche il trucco waterproof', 'perfetta per una doppia pulizia', 'strucca in crema', 142],
  [1, 'Protezione UV Multi-Difesa SPF 50+', 'Faccio da scudo invisibile contro sole, luce blu e inquinamento', 'protezione solare molto elevata per il viso', 'scudo invisibile', 139],
  [1, 'Go Vibrant Balsamo Labbra Trasparente', 'Coccolo le labbra senza colorarle', 'messo prima di dormire dona una carica di idratazione', 'labbra senza colore', 213],
  [1, 'Ever Perfect Cipria Fissante', 'Arrivo dopo il fondotinta e fisso il trucco', "polvere sottile che elimina l'effetto lucido", 'fissa il trucco', 205],
  [2, 'Gocce Omega', 'Sono un olio viso leggero con omega-3, 6, 7 e 9', 'contiene più di 10 oli botanici', 'olio viso con contagocce', 156],
  [2, 'Siero Vitamina C+HA3', 'Un tappo innovativo protegge la mia vitamina', 'siero con una matrice a triplo acido ialuronico', 'vitamina C pura al 100%', 144],
  [2, 'Maschera Gel Illuminante Vitamina C+', 'Vengo dalla Corea e illumino il viso', 'contiene oltre 20 antiossidanti', 'maschera in idrogel', 145],
  [2, 'Go Vibrant Matita e Gel Sopracciglia', 'Scolpisco e definisco la cornice dello sguardo', 'usa fito-cera e pigmenti di origine naturale', '2-in-1 per lo sguardo', 209],
  [2, 'Dispositivo Aquabrasion', 'Aspiro, infondo acqua ed emetto luce rossa', 'ha le modalità Aspirazione e Siero', 'microdermoabrasione in casa', 175],
  [2, 'Siero Correttore', 'Il mio biopeptide dà risultati simili al retinolo', 'siero ricco e cremoso con collagene vegano', 'biopeptide di mirtillo rosso', 152],
  [2, 'Siero Antietà', 'Sono leggero, con aminoacidi che lavorano sui pori', 'siero ideale per i primi segni del tempo', 'complesso glicoproteico', 151],
  [2, 'Artistry Labs Pro-Retinolo', 'La mia confezione mi protegge da luce e ossigeno', 'contiene un bio-retinoide marino', 'Retinol-Boosting Complex', 169],
  [2, 'Gel Rivitalizzante Derma-Architect', 'Ho una base di acqua minerale che conduce le radiofrequenze', 'contiene fitoproteine e Fermentia CICA', 'gel conduttivo', 180],
  [2, 'LongXevity Crema Morbida Idratante', 'Ho i benefici della Crema Ricca in una texture più leggera', 'perfetta nelle giornate calde e per pelli normali e miste', 'LongXevity per pelli miste', 168],

  [1, 'Glister Spray Rinfrescante', "Rinfresco l'alito quando vuoi, in uno spruzzo", 'freschezza alla menta ogni volta che serve', 'uno spruzzo di menta', 222],
  [1, 'g&h Nourish Balsamo Labbra', 'Metto uno strato protettivo di idratazione sulle labbra', 'formato piccolissimo: solo 4 g', 'labbra morbide', 227],
  [1, 'g&h Baby Bagnoschiuma e Shampoo', 'Rendo il bagnetto veloce, con una schiuma ricca e compatta', 'formula senza sapone con pratico erogatore, per i più piccoli', 'bagnetto dei piccoli', 235],
  [1, 'Satinique Shampoo Antiforfora', 'Aiuto chi trova puntini bianchi sulle spalle', 'lava i capelli di chi ha la forfora', 'contro la forfora', 237],
  [1, 'g&h Nourish Crema Piedi', 'Ammorbidisco talloni secchi e ruvidi', 'crema Nourish per chi cammina tanto', 'talloni morbidi', 226],
  [2, 'Glister Filo Interdentale', 'Raggiungo gli spazi che le setole non toccano', 'è il secondo gesto del sistema Glister', 'spazio tra i denti', 217],
  [2, 'g&h Refresh Bagnoschiuma Esfoliante', 'Rimuovo le cellule morte sotto la doccia', 'contiene semi di albicocca e mandorle frantumate', 'gusci di noce', 229],
  [2, 'g&h Protect Detergente Mani', "Pulisco le mani anche senz'acqua", 'sotto i 6 anni si usa con un adulto', 'mani pulite in viaggio', 232],
  [2, 'Satinique Lozione Riparazione Intensa', 'Non mi risciacqui e riparo le doppie punte', 'protegge dalla piega a caldo e dai raggi UV', 'senza risciacquo', 242],
  [2, 'Satinique 2 in 1', 'Faccio due lavori in un solo flacone', 'contiene proteine di quinoa e baobab', 'risparmia tempo in doccia', 243],
  [2, 'Satinique Tonico Anticaduta', 'Mi massaggi alla radice, ma non sono uno shampoo', 'effetto rinfrescante per radici e follicoli', 'massaggio per i follicoli', 245],
  [2, 'Satinique Anticaduta', 'Riduco fino al 55% la caduta dovuta alla rottura', 'shampoo e balsamo per capelli fini e assottigliati', '1.400 capelli al mese', 244],
  [2, 'Satinique Riparazione Intensa', 'Rendo i capelli fino a 2 volte più forti', 'shampoo e balsamo che sigillano le cuticole dei capelli danneggiati', 'capelli 2 volte più forti', 241],
  [2, 'Glister Spazzolino Elettrico Multi-Azione', 'Pulisco le mie testine su una base UV', 'ha un sensore di pressione', 'base UV', 218],
  [2, 'Glister Kids Dentifricio', 'La mia formula rimineralizza i denti dei più piccoli', 'gel anticarie al fluoro', 'formula REMINACT', 223],

  [1, 'L.O.C. Detergente Vetri', 'Faccio brillare finestre e specchi', 'elimina sporco e grasso dalle superfici in vetro', 'niente aloni', 260],
  [1, 'SA8 Ammorbidente', 'Distendo le fibre e rendo più facile stirare', 'profuma di Flora Alpina o Giardino Fiorito', 'stiratura facile', 254],
  [1, 'SA8 Baby', 'Lavo i vestitini, con una formula approvata dai pediatri', 'detersivo con effetto ammorbidente per pelli sensibili', 'bucato dei neonati', 254],
  [1, 'Dish Drops Tavolette Lavastoviglie', 'Lavoro chiusa in un elettrodomestico pieno di piatti', 'piatti puliti senza bagnarsi le mani', 'per la lavastoviglie', 263],
  [1, 'iCook Wok 35 cm', 'Sono perfetto per saltare le verdure', 'cucina in modo tradizionale o a calore umido', 'saltare le verdure', 269],
  [2, 'L.O.C. Detergente Bagno', 'Sciolgo i residui di sapone senza sostanze abrasive', 'scioglie i depositi di calcare', 'contro il calcare', 261],
  [2, 'SA8 Pre-Wash Spray', 'Mi spruzzi sulla macchia, senza strofinare', 'si usa prima del lavaggio', 'colletti e polsini', 255],
  [2, 'Dish Drops Scrub Buds', 'Tolgo le incrostazioni dalle pentole senza graffiare', "sono fatte d'acciaio inox", 'pagliette', 263],
  [2, 'Amway Pulitore per il Forno', 'In mezz\'ora sciolgo macchie e incrostazioni', "si stende con l'applicatore incluso", 'applicatore incluso', 264],
  [2, 'SA8 Color Liquido Concentrato', "Evito che il colore passi da un capo all'altro", 'rimuove i pallini dai capi in cotone', 'addio pallini', 253],
  [2, 'Atmosphere Sky Filtro a Carbone', "Nel purificatore d'aria mi occupo degli odori", 'ricambio per chi sente ancora odori in casa', 'cattura gli odori', 284],
  [2, 'Atmosphere Sky Filtro HEPA', "Nel purificatore d'aria fermo le particelle più fini", 'ricambio antiparticolato', 'ferma il particolato', 284],
  [2, 'eSpring Borraccia', "Sono d'acciaio e porto con me acqua e integratori", 'ha un vano incorporato', 'vano per integratori', 282],
  [2, 'Dish Drops Detergente Liquido', 'Ho quattro brevetti e lavo anche in acqua fredda', 'contiene acido alfa idrossido e aloe vera', 'estratto di shiso', 263],
  [2, 'Spruzzatore a Pistola', 'Ho tre posizioni: spray, schiuma e off', "ha l'impugnatura ergonomica e le tacche per diluire", 'spray, schiuma, off', 267]
];

// Il Consulente: [livello, prodotto, richiesta, pagina, risposte sbagliate se quelle automatiche sono ambigue]
const CASES = [
  [1, 'Nutrilite Daily', '«Mangio poca verdura e voglio un multivitaminico semplice: una sola compressa al giorno.»', 44],
  [1, 'Nutrilite Sleep Easy', '«La sera faccio fatica a prendere sonno.»', 56],
  [1, 'Nutrilite Vision Plus', '«Passo la giornata al computer e vorrei un integratore per la vista.»', 59],
  [2, 'Nutrilite Appetite Controller', '«Sono a dieta ma ho sempre fame: vorrei sentirmi più sazio.»', 91],
  [2, 'Nutrilite Less Stress, More Yes', '«Nei momenti frenetici vorrei una bevanda che mi aiuti a rilassarmi.»', 51],
  [2, 'XS Hydrolyzed Whey Protein Powder', '«Dopo la palestra voglio recuperare in fretta, con tante proteine per porzione.»', 98],
  [2, "Nutrilite Women's 40+ Support", '«Mia moglie ha 48 anni e cerca un integratore formulato per la sua età.»', 69],
  [2, 'Nutrilite Fibre Powder', '«Voglio aggiungere fibre a cibi e bevande senza cambiarne il gusto.»', 92],
  [2, 'XS Creatine+', '«Cerco un unico integratore per forza muscolare e lucidità mentale.»', 106],
  [1, 'Crema Struccante Viso e Occhi', '«Il trucco waterproof non viene via: vorrei una crema.»', 142],
  [1, 'Ever Perfect Cipria Fissante', '«Durante il giorno il mio trucco diventa lucido: come lo fisso?»', 205],
  [1, 'Maschera Notte', '«Voglio una maschera da mettere la sera e tenere mentre dormo.»', 162],
  [2, 'Artistry Labs Sistema Illuminante', '«Ho macchie scure e voglio un trattamento completo di quattro settimane.»', 176, ['Artistry Labs Sistema Ritexturizzante', 'Dispositivo Artistry Derma-Architect', 'Artistry Labs Pro-Retinolo']],
  [2, 'Gocce Omega', '«Ho la pelle secca e mi piacciono gli oli viso leggeri.»', 156],
  [2, 'Future Glow Siero Correttore', '«Mi serve un correttore fluido per occhiaie e arrossamenti.»', 198],
  [2, 'Siero Correttore', '«Ho rughe profonde e poca tonicità: cerco un siero Skin Nutrition.»', 154],
  [2, 'Siero Antietà', '«Vedo le prime linee sottili e voglio un siero leggero.»', 153],
  [2, 'Gel Rivitalizzante Derma-Architect', '«Ho il dispositivo Derma-Architect: che cosa applico per la radiofrequenza?»', 180],
  [1, 'Glister Kids Dentifricio', '«Mio figlio ha 4 anni e non sopporta la menta forte.»', 223],
  [1, 'g&h Nourish Crema Mani', '«Ho le mani secche e screpolate.»', 226],
  [1, 'Satinique 2 in 1', '«Vorrei fare shampoo e balsamo in un gesto solo.»', 243],
  [2, 'g&h Protect Detergente Mani', "«In viaggio non sempre trovo l'acqua per lavarmi le mani.»", 232],
  [2, 'Satinique Lozione Riparazione Intensa', '«Uso spesso la piastra e ho le doppie punte: voglio qualcosa da non risciacquare.»', 242],
  [2, 'g&h Refresh Bagnoschiuma Esfoliante', '«La pelle del corpo è spenta: vorrei esfoliarla sotto la doccia.»', 229],
  [2, 'Satinique Tonico Anticaduta', '«Uso già lo shampoo anticaduta e cerco un trattamento da massaggiare.»', 245],
  [2, 'Satinique Purificante', '«Ho il cuoio capelluto grasso e i capelli pesanti.»', 246],
  [2, 'Glister Spazzolino Elettrico Multi-Azione', '«Cerco uno spazzolino con le testine che si igienizzano sulla base.»', 218],
  [1, 'L.O.C. Detergente Vetri', '«I vetri mi restano sempre con gli aloni.»', 260],
  [1, 'SA8 Baby', '«È nata mia figlia: cerco un detersivo delicato per i vestitini.»', 254],
  [1, 'SA8 Ammorbidente', '«I vestiti sono pieni di elettricità statica.»', 254],
  [2, 'SA8 Pre-Wash Spray', '«Ho una macchia sul colletto da trattare prima del lavaggio, senza strofinare.»', 255],
  [2, 'L.O.C. Detergente Cucina', '«I fornelli e i piani di lavoro sono pieni di grasso.»', 260],
  [2, 'L.O.C. Detergente Bagno', '«Nella doccia ho calcare e residui di sapone.»', 261],
  [2, 'eSpring con Rubinetto Ausiliario', '«Voglio il sistema per l\'acqua nascosto sotto il piano, con un rubinetto dedicato.»', 281, ['eSpring con Deviatore', 'eSpring Staffa a Parete', 'eSpring Borraccia']],
  [2, 'Atmosphere Sky Filtro a Carbone', '«Il mio Atmosphere Sky funziona, ma sento ancora odori: quale ricambio serve?»', 284],
  [2, 'SA8 Color Liquido Concentrato', '«I capi scuri si scoloriscono e fanno i pallini.»', 253],
  [1, 'XS Magnesio in Stick', '«Vorrei del magnesio in un formato comodo da portare in borsa.»', 108],
  [1, 'Nutrilite Immuno', '«Cerco vitamina C e zinco, ma in caramelle.»', 52],
  [2, 'Nutrilite Metabolism Plus', '«Cerco capsule senza glutine e lattosio per il metabolismo, con vitamine B2 e B5.»', 38],
  [2, 'Nutrilite Ginkgo Biloba con DHA', '«Vorrei un prodotto a base di erbe con DHA, pensato per il cervello.»', 63],
  [1, 'Go Vibrant Balsamo Labbra Trasparente', '«Ho le labbra secche, ma non voglio metterci colore.»', 213],
  [1, 'Go Vibrant Fard Crema e Polvere', '«Vorrei un colore per le guance che vada bene anche sulle labbra.»', 215, ['Go Vibrant Mascara Volume 3-in-1', 'Go Vibrant Quartetto Ombretti', 'Ever Perfect Cipria Fissante']],
  [2, 'LongXevity Crema Morbida Idratante', '«Mi piace LongXevity, ma ho la pelle mista e la Crema Ricca è troppo pesante.»', 168],
  [2, 'Artistry Labs Pro-Retinolo', '«Cerco vitamina A pura per le rughe, in una confezione che la protegga da luce e ossigeno.»', 170],
  [1, 'Glister Spray Rinfrescante', "«Dopo il caffè vorrei rinfrescare l'alito anche fuori casa.»", 222],
  [1, 'g&h Baby Bagnoschiuma e Shampoo', '«Cerco un prodotto unico per lavare corpo e capelli del mio bimbo.»', 235],
  [2, 'Satinique Anticaduta', '«Ho capelli fini che si spezzano: da quali shampoo e balsamo parto?»', 244],
  [2, 'g&h Protect Sapone Mani', '«Mi lavo le mani al lavandino, ma dopo aver cucinato gli odori restano.»', 232, ['g&h Protect Detergente Mani', 'g&h Nourish Crema Mani', 'g&h Refresh Latte Corpo']],
  [1, 'Dish Drops Tavolette Lavastoviglie', '«Ho comprato la lavastoviglie: che cosa ci metto?»', 263],
  [1, 'iCook Set Coltelli', '«Mi servono buone lame per tagliare di tutto.»', 276],
  [2, 'eSpring con Deviatore', "«Voglio il sistema per l'acqua sopra il piano, collegato al rubinetto che ho già.»", 281, ['eSpring con Rubinetto Ausiliario', 'eSpring Kit Rubinetto Ausiliario', 'eSpring Borraccia']],
  [2, 'SA8 Everyday Fogli', '«Cerco un detersivo concentrato in un formato moderno, senza flaconi.»', 256]
];

// Routine Builder: [categoria, livello, prodotto o null, domanda, risposta, sbagliate, pagina]
const ROUTINES = [
  ['nutrizione', 1, 'bodykey Frappé', 'Con che cosa si prepara il Frappé bodykey?', 'Latte scremato', ['Acqua bollente', "Succo d'arancia", 'Acqua gassata'], 90],
  ['nutrizione', 1, 'Nutrilite Balance Within Probiotics', 'Come si prende uno stick di Balance Within Probiotics?', 'Direttamente sulla lingua', ['Sciolto in acqua bollente', 'Mescolato al caffè', 'Masticato come una caramella'], 40],
  ['nutrizione', 2, 'bodykey Frappé', 'Quanto latte serve per una bustina di Frappé bodykey?', '250 ml', ['100 ml', '330 ml', '500 ml'], 90],
  ['nutrizione', 2, 'Nutrilite Immuno', 'Quante caramelle gommose Nutrilite Immuno si prendono al giorno?', 'Due', ['Una', 'Quattro', 'Sei'], 52],
  ['nutrizione', 2, 'bodykey Tisana', 'Quanta acqua bollente serve per una bustina di Tisana bodykey?', '200 ml', ['100 ml', '350 ml', '500 ml'], 92],
  ['nutrizione', 2, 'Nutrilite OxiBeauty Supplement', 'In quale momento si prende Nutrilite OxiBeauty Supplement?', 'Al mattino', ['A metà pomeriggio', 'Dopo cena', 'Prima di dormire'], 83],
  ['bellezza', 1, null, 'Quale gesto apre la routine Artistry Skin Nutrition?', 'Detergere', ['Idratare', 'Proteggere', 'Tonificare'], 132],
  ['bellezza', 1, null, 'Quanti sono i gesti della routine Artistry Skin Nutrition?', '5', ['3', '4', '7'], 132],
  ['bellezza', 2, 'Maschera Gel Illuminante Vitamina C+', 'Quando si applica la Maschera Gel Illuminante Vitamina C+?', "Dopo il siero, prima dell'idratante", ['Prima del detergente', 'Dopo la protezione solare', 'Al posto del tonico'], 146],
  ['bellezza', 2, 'Gel Rivitalizzante Derma-Architect', 'Finita la funzione Skin Fitness con il gel, che cosa si fa?', 'Si risciacqua', ['Si mette il fondotinta', 'Si applica la protezione solare', 'Si ripete il tonico due volte'], 181],
  ['bellezza', 2, 'Artistry Labs Sistema Ritexturizzante', 'Quanto dura ogni ciclo del Sistema Ritexturizzante?', '4 settimane', ['1 settimana', '8 settimane', '12 settimane'], 173],
  ['bellezza', 2, 'Artistry Labs Sistema Illuminante', 'Quante volte al giorno si usano Siero Illuminante e Correttore Anti-Macchie?', 'Due', ['Una', 'Tre', 'Quattro'], 176],
  ['persona', 1, null, "Quale gesto viene per primo nell'igiene orale Glister?", 'Spazzolamento', ['Risciacquo', 'Filo interdentale', 'Spray rinfrescante'], 217],
  ['persona', 1, null, 'Quante volte al giorno si ripete la routine Glister?', 'Due', ['Una', 'Quattro', 'Cinque'], 217],
  ['persona', 2, 'Glister Collutorio Multi-Azione', 'Che cosa si usa per il risciacquo Glister?', 'Il collutorio', ['Lo spray', 'Il dentifricio', 'Il filo'], 217],
  ['persona', 2, 'Satinique Tonico Anticaduta', 'Come si applica il Tonico Anticaduta Satinique?', 'Con un massaggio alla cute', ['Solo sulle punte', "Sciolto nell'acqua", 'Come una lacca'], 245],
  ['persona', 2, null, 'Nella routine corpo g&h, che cosa viene dopo la detersione?', 'Esfoliazione', ['Idratazione', 'Protezione', 'Profumazione'], 225],
  ['persona', 2, null, "Nella routine corpo g&h, che cosa viene subito dopo l'esfoliazione?", 'Idratazione', ['Detersione', 'Protezione', 'Profumazione'], 225],
  ['casa', 1, 'SA8 Pre-Wash Spray', 'Quando si usa SA8 Pre-Wash Spray?', 'Prima del lavaggio', ['Dopo la stiratura', "Durante l'asciugatura", 'Al posto del risciacquo'], 255],
  ['casa', 1, 'L.O.C. Detergente Multiuso', 'Come si usa L.O.C. Multiuso sulle grandi superfici?', 'Diluito nel secchio', ['Puro e caldo', 'Mescolato alla candeggina', 'In lavastoviglie'], 259],
  ['casa', 2, 'iCook Padelle Antiaderenti', 'Con quale fuoco si usano le Padelle Antiaderenti iCook?', 'Basso o medio', ['Solo alto', 'Massimo per 10 minuti', 'Qualsiasi'], 275],
  ['casa', 2, 'Amway Pulitore per il Forno', 'Con che cosa si stende il Pulitore per il Forno?', "Con l'applicatore incluso", ['Con uno spruzzatore', 'Con le mani', 'Con una paglietta'], 264],
  ['casa', 2, 'eSpring Filtro e Prefiltro di Ricambio', 'Se non si arriva a 5.000 litri, quando si cambia il filtro eSpring?', 'Dopo un anno', ['Dopo un mese', 'Dopo 6 mesi', 'Dopo 5 anni'], 283],
  ['casa', 2, 'Atmosphere Sky', 'Quale filtro di Atmosphere Sky si pulisce invece di sostituirlo?', 'Il prefiltro', ['Il filtro HEPA', 'Il filtro a carbone', 'Nessuno'], 284],
  ['nutrizione', 1, 'Nutrilite Fibre Powder', 'Come si può usare Nutrilite Fibre Powder?', 'Cosparso sul cibo', ['Spalmato sulla pelle', 'Masticato in compresse', 'Sciolto in bevande gassate'], 92],
  ['nutrizione', 1, 'Nutrilite Less Stress, More Yes', 'Come si prepara Nutrilite Less Stress, More Yes?', 'Si scioglie in acqua', ['Si mastica', 'Si frulla con il latte', 'Si lascia in infusione'], 51],
  ['nutrizione', 1, 'bodykey Shaker', 'A che cosa serve lo Shaker bodykey?', 'A mescolare il Frappé', ['A pesare le porzioni', 'A conservare le barrette', "A filtrare l'acqua"], 90],
  ['nutrizione', 2, 'bodykey Barrette Sostitutive del Pasto', 'Quanti pasti al giorno si possono sostituire con le Barrette bodykey?', '1-2 pasti', ['3 pasti', '4 pasti', 'Tutti i pasti'], 88],
  ['nutrizione', 2, 'Nutrilite Beauty Supplement', 'Quando agisce Nutrilite Beauty Supplement?', 'Durante la notte', ['A colazione', "Durante l'allenamento", 'Prima di pranzo'], 84],
  ['nutrizione', 2, 'Nutrilite Cal Mag Masticabile', 'Da quale età è adatto Cal Mag Masticabile?', '4 anni', ['1 anno', '8 anni', '12 anni'], 79],
  ['nutrizione', 2, 'Nutrilite Balance Within Probiotics', 'Quante bustine di Balance Within Probiotics si prendono al giorno?', 'Una', ['Due', 'Tre', 'Quattro'], 40],
  ['nutrizione', 2, 'XS Electrolyte Drink', "In quale fase dell'allenamento aiuta XS Electrolyte Drink?", "Durante l'attività", ['La sera prima', 'Prima di dormire', 'Il giorno dopo'], 97],
  ['bellezza', 2, 'Ever Perfect Cipria Fissante', 'Quando si applica la Cipria Fissante Ever Perfect?', 'Dopo il fondotinta', ['Prima del tonico', 'Prima del siero', 'Dopo lo struccante'], 205],
  ['bellezza', 2, 'Maschera in Tessuto Idratante Omega+', 'Con quale prodotto il catalogo abbina la Maschera in Tessuto Omega+?', 'Gocce Omega', ['Siero Correttore', 'Pro-Retinolo', 'Peeling Ritexturizzante'], 148],
  ['bellezza', 2, 'Go Vibrant Balsamo Labbra Trasparente', 'Quando il Balsamo Labbra Go Vibrant dona una carica di idratazione?', 'Prima di dormire', ['Prima di mangiare', 'Dopo lo sport', 'Sotto la doccia'], 213],
  ['bellezza', 2, 'Maschera Gel Illuminante Vitamina C+', 'Con quale siero il catalogo abbina la Maschera Gel Illuminante?', 'Siero Vitamina C+HA3', ['Siero Antietà', 'Siero Correttore', 'Siero Ritexturizzante'], 146],
  ['bellezza', 2, 'Dispositivo Artistry Derma-Architect', 'Nella sera Skin Fitness, che cosa si applica subito dopo il risciacquo?', 'Gocce Omega', ['Tonico', 'Siero Correttore', 'Maschera Notte'], 181],
  ['bellezza', 2, 'Artistry Labs Sistema Illuminante', 'Per quanto tempo al massimo si usa il Sistema Illuminante?', '12 settimane', ['4 settimane', '6 settimane', '24 settimane'], 176],
  ['persona', 2, 'Glister Filo Interdentale', 'Nel sistema Glister, che cosa viene subito dopo lo spazzolamento?', 'Filo interdentale', ['Collutorio', 'Spray rinfrescante', 'Dentifricio'], 217],
  ['persona', 2, 'Satinique Lozione Riparazione Intensa', 'Dopo aver messo la Lozione Riparazione Intensa, che cosa si fa?', 'Non si risciacqua', ['Si risciacqua subito', 'Si rilava con lo shampoo', 'Si aspetta un giorno'], 242],
  ['persona', 2, null, "Qual è l'ultimo gesto della routine corpo g&h?", 'Protezione', ['Detersione', 'Esfoliazione', 'Idratazione'], 225],
  ['persona', 2, 'Satinique Trattamento Riparazione Intensa', 'Che cosa si usa insieme al Trattamento Riparazione Intensa?', 'Shampoo e balsamo della stessa linea', ['Lo shampoo antiforfora', 'Solo il Tonico Anticaduta', 'Lo shampoo purificante'], 242],
  ['persona', 2, 'Glister Kids Dentifricio', 'Quale integratore il catalogo affianca a Glister Kids?', 'Cal Mag Masticabile', ['Kids Omega-3', 'Vitamina C Plus', 'Nutrilite Daily'], 223],
  ['casa', 1, 'Dish Drops Tavolette Lavastoviglie', 'Dove si usano le Dish Drops Tavolette?', 'In lavastoviglie', ['In lavatrice', 'Nel secchio', 'Nel forno'], 263],
  ['casa', 1, 'eSpring con Rubinetto Ausiliario', 'Dove si mette eSpring con Rubinetto Ausiliario?', 'Sotto il piano di lavoro', ['In bagno', 'Dentro il frigorifero', 'Sul balcone'], 281],
  ['casa', 1, 'Atmosphere Sky', 'Con che cosa si controlla Atmosphere Sky da lontano?', "Con l'app Amway Healthy Home", ['Con un telecomando a filo', 'Con una telefonata', 'Non si può'], 286],
  ['casa', 2, 'Dish Drops Detergente Liquido', 'In quale acqua si può diluire Dish Drops?', 'Anche in acqua fredda', ['Solo in acqua bollente', 'Solo in acqua distillata', 'In nessuna: si usa puro'], 263],
  ['casa', 2, 'eSpring con Deviatore', 'Dove si mette eSpring con Deviatore?', 'Sopra il piano di lavoro', ['Sotto il piano di lavoro', 'Accanto al contatore', 'Dentro il frigorifero'], 281],
  ['casa', 2, 'L.O.C. Detergente Multiuso', 'Per spruzzarlo, dove si diluisce L.O.C. Multiuso?', 'Nello Spruzzatore a Pistola', ['Nella vaschetta della lavatrice', 'Nella borraccia eSpring', 'Nel cestello della lavastoviglie'], 259],
  ['casa', 2, 'Erogatore a Immersione 1 l', "Quanto prodotto dà ogni pressione dell'erogatore per il flacone da 1 litro?", '3 ml', ['1 ml', '10 ml', '25 ml'], 267],
  ['casa', 2, 'iCook Set Prestige', 'Quale casseruola iCook è ideale per risotti e legumi?', 'Da 3 litri', ['Da 1 litro', 'Da 2 litri', 'Da 4 litri'], 273],
  ['casa', 2, 'iCook Set Prestige', 'Quale casseruola iCook è adatta a zuppe, pasta e bolliti?', 'Da 4 litri', ['Da 1 litro', 'Da 2 litri', 'Da 3 litri'], 273]
];

// Crea il tuo Kit: [livello, richiesta, giusti, sbagliati, spiegazione]
const KITS = [
  [1, 'Solo caramelle gommose: una per il sonno, una per le difese e una per la concentrazione.', ['Nutrilite Sleep Easy', 'Nutrilite Immuno', 'Nutrilite Be Focused'], ['Nutrilite Omega-3 Triple Strength', 'Nutrilite Ferro e Acido Folico', 'Nutrilite Fibre Powder'], 'Sono le caramelle gommose Nutrilite per sonno, difese e concentrazione (catalogo, pag. 52-56).'],
  [3, 'Allenamento completo: carica prima, elettroliti durante e proteine dopo.', ['XS Pre-Workout Drink', 'XS Electrolyte Drink', 'XS Hydrolyzed Whey Protein Powder'], ['XS Rhodiola Plus', 'Nutrilite All Plant Protein', 'XS Power Water+'], 'Pre-Workout per iniziare, Electrolyte durante lo sforzo, Whey per recuperare (catalogo, pag. 96-98).'],
  [1, 'Una cliente vuole struccarsi, fissare il trucco e idratare le labbra.', ['Crema Struccante Viso e Occhi', 'Ever Perfect Cipria Fissante', 'Go Vibrant Balsamo Labbra Trasparente'], ['Siero Antietà', 'Dispositivo Aquabrasion', 'Go Vibrant Quartetto Ombretti'], 'Una crema per struccare, una cipria per fissare e un balsamo per le labbra (catalogo, pag. 142, 205, 213).'],
  [2, 'Pelle secca e sensibile: detergente, tonico e idratante della linea Hydrating.', ['Mousse Detergente Hydrating', 'Tonico Levigante', 'Crema-Gel Viso'], ['Detergente in Schiuma Renewing', 'Tonico Emolliente', 'Crema Riattivante'], 'Mousse, Tonico Levigante e Crema-Gel sono Hydrating; gli altri sono Renewing (catalogo, pag. 129-135).'],
  [3, 'Serata Skin Fitness: il dispositivo, il gel conduttivo e l\'olio da usare dopo il risciacquo.', ['Dispositivo Artistry Derma-Architect', 'Gel Rivitalizzante Derma-Architect', 'Gocce Omega'], ['Dispositivo Aquabrasion', 'Artistry Labs Siero Ritexturizzante', 'Signature Select Maschera Purificante'], 'È la sequenza della funzione Skin Fitness (catalogo, pag. 181).'],
  [1, 'Giornata al mare: protezione dal sole, doccia e idratazione della linea Refresh.', ['g&h Protect Crema Solare SPF 50+', 'g&h Refresh Bagnoschiuma Esfoliante', 'g&h Refresh Latte Corpo'], ['Satinique Shampoo Antiforfora', 'Glister Filo Interdentale', 'g&h Protect Sapone Mani'], 'Crema solare, bagnoschiuma e latte corpo (catalogo, pag. 228-233).'],
  [2, 'Capelli rovinati dalla piastra: lavaggio, trattamento e lozione della stessa linea.', ['Satinique Riparazione Intensa', 'Satinique Trattamento Riparazione Intensa', 'Satinique Lozione Riparazione Intensa'], ['Satinique Purificante', 'Satinique Tonico Anticaduta', 'Satinique Shampoo Antiforfora'], 'È la linea Riparazione Intensa (catalogo, pag. 241-242).'],
  [3, 'Capelli che si spezzano e cadono: il lavaggio e il trattamento specifici.', ['Satinique Anticaduta', 'Satinique Tonico Anticaduta'], ['Satinique Riparazione Intensa', 'Satinique Idratante', 'Satinique 2 in 1', 'Satinique Siero-Olio Riparatore'], 'Shampoo e balsamo Anticaduta con il Tonico (catalogo, pag. 244-245).'],
  [1, 'Bucato: lavare i capi colorati, trattare una macchia e ammorbidire.', ['SA8 Color Liquido Concentrato', 'SA8 Pre-Wash Spray', 'SA8 Ammorbidente'], ['Dish Drops Tavolette Lavastoviglie', 'L.O.C. Detergente Vetri', 'Amway Pulitore per il Forno'], 'Sono tre prodotti SA8 per il bucato (catalogo, pag. 253-255).'],
  [2, 'Dopo cena: piatti in lavastoviglie, una pentola incrostata e i fornelli unti.', ['Dish Drops Tavolette Lavastoviglie', 'Dish Drops Scrub Buds', 'L.O.C. Detergente Cucina'], ['SA8 Delicato', 'L.O.C. Detergente Bagno', 'L.O.C. Detergente Vetri'], 'Tavolette, pagliette e sgrassatore per la cucina (catalogo, pag. 260-263).'],
  [3, 'Manutenzione: i ricambi per i filtri di acqua e aria.', ['eSpring Filtro e Prefiltro di Ricambio', 'Atmosphere Sky Filtro HEPA', 'Atmosphere Sky Filtro a Carbone'], ['eSpring Borraccia', 'eSpring Staffa a Parete', 'eSpring Kit Rubinetto Esistente'], 'Un ricambio per eSpring e due per Atmosphere Sky (catalogo, pag. 283-287).'],
  [1, 'Una giornata bodykey: qualcosa da masticare, qualcosa da frullare e una bevanda calda.', ['bodykey Barrette Sostitutive del Pasto', 'bodykey Frappé', 'bodykey Tisana'], ['XS Power Drink', 'Nutrilite Daily', 'Nutrilite Sleep Easy'], 'Barrette, Frappé e Tisana sono della linea bodykey (catalogo, pag. 88-92).'],
  [1, 'Una festa sportiva: scegli solo bevande energetiche XS in lattina.', ['XS Power Drink', 'XS Power Drink+', 'XS Power Drink Elite Focus'], ['XS Magnesio in Stick', 'XS High Protein Energy Bar', 'bodykey Tisana'], 'Sono le bevande energetiche XS (catalogo, pag. 110-114).'],
  [3, 'Bellezza da dentro, senza bevande: radicali liberi di giorno e collagene di notte.', ['Nutrilite OxiBeauty Supplement', 'Nutrilite Beauty Supplement'], ['Nutrilite OxiBeauty Powder Drink', 'Nutrilite Beauty Powder Drink', 'Nutrilite Lecitina E', 'Nutrilite Multi Carotene Naturale'], 'OxiBeauty Supplement al mattino, Beauty Supplement per la notte (catalogo, pag. 83-84).'],
  [3, 'Solo piante: per il fegato, per le difese e per il colesterolo.', ['Nutrilite Cardo Mariano', 'Nutrilite Echinacea Forte', 'Nutrilite Aglio'], ['Nutrilite Ginkgo Biloba con DHA', 'Nutrilite Coenzima Q10', 'Nutrilite Prostafit'], 'Cardo mariano per il fegato, echinacea per le difese, aglio per il colesterolo (catalogo, pag. 63-66).'],
  [1, 'Serata maschere: scegli le tre maschere per il viso.', ['Maschera Notte', 'Maschera Gel Illuminante Vitamina C+', 'Maschera in Tessuto Idratante Omega+'], ['Tonico Levigante', 'Gocce Omega', 'Mousse Detergente Hydrating'], 'Sono le tre maschere Skin Nutrition (catalogo, pag. 145-162).'],
  [1, 'Trucco solo per labbra e guance.', ['Go Vibrant Rossetto Satinato e Matte', 'Go Vibrant Balsamo Labbra Trasparente', 'Go Vibrant Fard Crema e Polvere'], ['Go Vibrant Eyeliner Alta Definizione', 'Go Vibrant Mascara Volume 3-in-1', 'Go Vibrant Matita e Gel Sopracciglia'], 'Gli altri prodotti sono per occhi e sopracciglia (catalogo, pag. 210-215).'],
  [3, 'Primi segni del tempo: detergente, tonico e contorno occhi, tutti della linea Renewing.', ['Detergente in Schiuma Renewing', 'Tonico Emolliente', 'Crema Contorno Occhi Riattivante'], ['Mousse Detergente Hydrating', 'Tonico Levigante', 'Crema-Gel Contorno Occhi'], 'Gli altri tre sono della linea Hydrating (catalogo, pag. 129-135).'],
  [3, 'Solo sieri Skin Nutrition: luminosità, primi segni e segni avanzati.', ['Siero Vitamina C+HA3', 'Siero Antietà', 'Siero Correttore'], ['Studio Siero in Gel Illuminante', 'Artistry Labs Siero Ritexturizzante', 'Future Glow Siero Correttore'], 'Gli altri sono delle linee Studio, Labs e Future Glow (catalogo, pag. 153-154).'],
  [1, 'Un bimbo piccolo: denti, bagnetto e pelle morbida.', ['Glister Kids Dentifricio', 'g&h Baby Bagnoschiuma e Shampoo', 'g&h Baby Lozione'], ['Glister Collutorio Multi-Azione', 'g&h Protect Deodorante Spray', 'Satinique Tonico Anticaduta'], 'Sono i tre prodotti pensati per i bambini (catalogo, pag. 223-235).'],
  [1, 'Borsa della palestra: deodorante, capelli in un gesto e mani pulite senza acqua.', ['g&h Protect Deodorante Spray', 'Satinique 2 in 1', 'g&h Protect Detergente Mani'], ['g&h Nourish Crema Piedi', 'Glister Spazzolino Elettrico Multi-Azione', 'Satinique Trattamento Riparazione Intensa'], 'Deodorante, 2 in 1 e detergente mani (catalogo, pag. 231-243).'],
  [3, 'Solo linea Nourish: labbra, mani e corpo.', ['g&h Nourish Balsamo Labbra', 'g&h Nourish Crema Mani', 'g&h Nourish Lozione Corpo'], ['g&h Refresh Latte Corpo', 'g&h Protect Sapone Mani', 'g&h Baby Lozione'], 'Gli altri sono delle linee Refresh, Protect e Baby (catalogo, pag. 226-227).'],
  [3, 'Solo linea Protect: lavandino, ascelle e sole.', ['g&h Protect Sapone Mani', 'g&h Protect Deodorante Roll-on', 'g&h Protect Crema Solare SPF 50+'], ['g&h Nourish Saponetta', 'g&h Refresh Bagnoschiuma Esfoliante', 'g&h Nourish Bagnoschiuma'], 'Gli altri sono delle linee Nourish e Refresh (catalogo, pag. 230-233).'],
  [1, 'Pulizie di primavera: finestre, bagno e cucina con la linea L.O.C.', ['L.O.C. Detergente Vetri', 'L.O.C. Detergente Bagno', 'L.O.C. Detergente Cucina'], ['SA8 Delicato', 'Dish Drops Tavolette Lavastoviglie', 'Flacone Dispensatore'], 'Un detergente L.O.C. per ogni superficie (catalogo, pag. 260-261).'],
  [1, 'Regalo per chi ama cucinare: scegli solo prodotti iCook.', ['iCook Wok 35 cm', 'iCook Padelle Antiaderenti', 'iCook Set Coltelli'], ['eSpring Borraccia', 'Atmosphere Sky', 'SA8 Ammorbidente'], 'Wok, padelle e coltelli (catalogo, pag. 274-276).'],
  [3, 'eSpring sopra il piano, fissato al muro, con il ricambio del filtro.', ['eSpring con Deviatore', 'eSpring Staffa a Parete', 'eSpring Filtro e Prefiltro di Ricambio'], ['eSpring con Rubinetto Ausiliario', 'eSpring Kit Rubinetto Ausiliario', 'Atmosphere Sky Filtro HEPA'], 'Il Rubinetto Ausiliario serve invece sotto il piano (catalogo, pag. 281-283).'],
  [3, 'Dosare senza sprechi: diluire, spruzzare e prelevare dal flacone da 1 litro.', ['Flacone Dispensatore', 'Spruzzatore a Pistola', 'Erogatore a Immersione 1 l'], ['Erogatore SA8 4 l', 'Dish Drops Scrub Buds', 'eSpring Borraccia'], 'Dosatori ed erogatori Amway Home (catalogo, pag. 266-267).']
];

const LEVELS = { 1: ['easy', 10], 2: ['medium', 20], 3: ['hard', 30] };
const questions = [];
const add = (game, level, product, prompt, explanation, hints, area) =>
  questions.push({
    id: `prova-${questions.length + 1}`, game, product, prompt, explanation,
    hints: area ? { ...hints, area } : hints, difficulty: LEVELS[level][0], xp_value: LEVELS[level][1]
  });

for (const [area, facts] of Object.entries(FACTS)) {
  facts.forEach(([level, product, text, answer, wrong, page], i) => {
    add('quiz-arena', level, product, `Completa: ${text.replace('___', '…')}`,
      `Risposta corretta: ${answer}. Riferimento: catalogo, pag. ${page}.`, { items: [], options: wrong }, area);
    const isTrue = i % 2 === 0;
    add('true-or-false', level, product, `Vero o falso: ${text.replace('___', isTrue ? answer : wrong[1])}.`,
      isTrue ? `Vero (catalogo, pag. ${page}).` : `Falso: la risposta giusta è «${answer}» (catalogo, pag. ${page}).`, { items: [] }, area);
  });
}
for (const [level, product, riddle, clue, key, page] of CLUES) {
  const source = `${product} (catalogo, pag. ${page}).`;
  add('product-detective', level, product, `${riddle}. Chi sono?`, source, { items: [clue] });
  add('caccia-al-tesoro', level, product, `Trova il prodotto: ${clue}.`, source, { items: [riddle] });
  add('match-challenge', level, product, `Abbina: ${key}`, source, { items: [clue] });
  add('memory-product', level, product, key, source, { items: [] });
}
for (const [level, product, request, page, options] of CASES) {
  add('il-consulente', level, product, `Un cliente ti dice: ${request} Che cosa proponi?`, `${product} (catalogo, pag. ${page}).`, options ? { items: [], options } : { items: [] });
}
for (const [area, level, product, prompt, answer, wrong, page] of ROUTINES) {
  add('routine-builder', level, product, prompt,
    `Risposta corretta: ${answer}. Riferimento: catalogo, pag. ${page}.`, { items: [], options: wrong }, area);
}
for (const [level, prompt, kit, options, explanation] of KITS) {
  add('crea-il-tuo-kit', level, null, prompt, explanation, { kit, options });
}
const capital = (text) => text[0].toUpperCase() + text.slice(1);
for (const [area, { quiz, vero, indizi, casi, routine, kit }] of Object.entries(EXPERT)) {
  for (const [game, list] of [['quiz-arena', quiz], ['routine-builder', routine]]) {
    for (const [product, prompt, answer, options, page, why] of list) {
      add(game, 3, product, prompt, `Risposta corretta: ${answer}. Riferimento: catalogo, pag. ${page}. ${why}`, { items: [], options }, area);
    }
  }
  for (const [product, text, isTrue, page, why] of vero) {
    add('true-or-false', 3, product, `Vero o falso: ${text}.`, `${isTrue ? 'Vero' : 'Falso'}: ${why} (catalogo, pag. ${page}).`, { items: [] }, area);
  }
  for (const [product, riddle, clue, key, options, page] of indizi) {
    const source = `${product} (catalogo, pag. ${page}). ${capital(clue)}.`;
    add('product-detective', 3, product, `${riddle}. Chi sono?`, source, { items: [clue], options }, area);
    add('caccia-al-tesoro', 3, product, `Trova il prodotto: ${clue}.`, source, { items: [riddle], options }, area);
    add('match-challenge', 3, product, `Abbina: ${key}`, source, { items: [], options }, area);
    add('memory-product', 3, product, key, source, { items: [] }, area);
  }
  for (const [product, request, options, page, why] of casi) {
    add('il-consulente', 3, product, `Un cliente ti dice: ${request} Che cosa proponi?`, `${product} (catalogo, pag. ${page}). ${why}`, { items: [], options }, area);
  }
  for (const [prompt, right, options, explanation] of kit) {
    add('crea-il-tuo-kit', 3, null, prompt, explanation, { kit: right, options }, area);
  }
}
writeFileSync(new URL('../src/data/prova.json', import.meta.url), JSON.stringify(questions, null, 1) + '\n');

// Le stesse domande per Supabase. L'id dipende dal contenuto: rieseguire aggiorna, senza doppioni.
const payload = JSON.stringify(questions.map(({ id: _id, ...question }) => question));
if (payload.includes('$dati$')) throw new Error('Testo non ammesso nelle domande.');
writeFileSync(
  new URL('../supabase/category_questions.sql', import.meta.url),
  `-- Domande per categoria e livello. File creato da scripts/domande-categorie.mjs: non modificarlo a mano.
-- Si può rieseguire senza doppioni. Se un prodotto o un gioco non esiste, non cambia nulla.
begin;
create temporary table category_questions on commit drop as
select * from jsonb_to_recordset($dati$${payload}$dati$::jsonb)
  as x(game text, product text, prompt text, explanation text, hints jsonb, difficulty text, xp_value integer);

do $$
declare
  missing text;
begin
  select string_agg(distinct n.name, ', ') into missing
  from category_questions q
  cross join lateral (
    select q.product as name
    union all select jsonb_array_elements_text(q.hints -> 'kit')
    union all select jsonb_array_elements_text(q.hints -> 'options') where q.hints ? 'kit'
  ) n
  where n.name is not null
    and not exists (select 1 from public.products p where p.name = n.name and p.is_active is not false);
  if missing is not null then
    raise exception 'Prodotti non trovati: %', missing;
  end if;
  select string_agg(distinct q.game, ', ') into missing from category_questions q
  where not exists (select 1 from public.games g where g.slug = q.game);
  if missing is not null then
    raise exception 'Giochi non trovati: %', missing;
  end if;
end;
$$;

insert into public.questions
  (id, game_id, category_id, product_id, prompt, explanation, hints, difficulty, xp_value, is_active)
select md5(concat_ws('|', q.game, q.difficulty, q.hints ->> 'area', q.product, q.prompt))::uuid,
  g.id, p.category_id, p.id, q.prompt, q.explanation, q.hints, q.difficulty, q.xp_value, true
from category_questions q
join public.games g on g.slug = q.game
left join lateral (
  select id, category_id from public.products where name = q.product and is_active is not false limit 1
) p on true
on conflict (id) do update set
  explanation = excluded.explanation, hints = excluded.hints, xp_value = excluded.xp_value;
commit;

select count(*) as domande from public.questions where is_active;
`
);
console.log(`${questions.length} domande`);
