/* ==================== SPELDATA ==================== */
// Vraag- en kaartnamen blijven Engels, zoals op de echte kaarten. De rest is Nederlands.

export const CAT_META = {
  matching:    { label:"Matching",    color:"#60a5fa", draw:3, keep:1, ans:["Ja","Nee"],                         fmt:"Is jouw dichtstbijzijnde ___ dezelfde als die van mij?" },
  measuring:   { label:"Measuring",   color:"#a78bfa", draw:3, keep:1, ans:["Dichterbij","Verder weg"],          fmt:"Ben jij, vergeleken met mij, dichterbij of verder van ___?" },
  radar:       { label:"Radar",       color:"#34d399", draw:2, keep:1, ans:["Ja","Nee"],                         fmt:"Ben jij binnen ___ van mij?" },
  thermometer: { label:"Thermometer", color:"#fbbf24", draw:2, keep:1, ans:["Warmer","Kouder"],                  fmt:"Na ___ reizen: ben ik warmer of kouder?" },
  photo:       { label:"Photo",       color:"#f472b6", draw:1, keep:1, ans:["Beantwoord","Kan niet"],            fmt:"Stuur me een foto van: ___" },
  tentacle:    { label:"Tentacle",    color:"#fb923c", draw:4, keep:2, ans:["Locatie genoemd","Buiten bereik"],  fmt:"Welke ___ binnen bereik van mij is het dichtst bij jou?" },
};

const Q = (id, cat, label, sizes, note) => ({ id, cat, label, sizes, ...(note ? { note } : {}) });
const SML = ["S","M","L"], ML = ["M","L"], L = ["L"];

export const QUESTIONS = [
  Q("m01","matching","Commercial Airport",SML),
  Q("m02","matching","Transit Line",SML,"Alleen te vragen als je in het OV zit"),
  Q("m03","matching","Station Name Length",SML),
  Q("m04","matching","Street or Path",SML),
  Q("m05","matching","1st Admin Division",SML),
  Q("m06","matching","2nd Admin Division",SML),
  Q("m07","matching","3rd Admin Division",SML),
  Q("m08","matching","4th Admin Division",ML),
  Q("m09","matching","Mountain",SML),
  Q("m10","matching","Landmass",SML),
  Q("m11","matching","Park",SML),
  Q("m12","matching","Amusement Park",SML),
  Q("m13","matching","Zoo",SML),
  Q("m14","matching","Aquarium",SML),
  Q("m15","matching","Golf Course",SML),
  Q("m16","matching","Museum",SML),
  Q("m17","matching","Movie Theater",SML),
  Q("m18","matching","Hospital",SML),
  Q("m19","matching","Library",SML),
  Q("m20","matching","Foreign Consulate",SML),
  Q("e01","measuring","Commercial Airport",SML),
  Q("e02","measuring","High-Speed Train Line",SML),
  Q("e03","measuring","Rail Station",SML),
  Q("e04","measuring","International Border",SML),
  Q("e05","measuring","1st Admin Division Border",SML),
  Q("e06","measuring","2nd Admin Division Border",SML),
  Q("e07","measuring","Sea Level (altitude)",SML),
  Q("e08","measuring","Body of Water",SML),
  Q("e09","measuring","Coastline",SML),
  Q("e10","measuring","Mountain",SML),
  Q("e11","measuring","Park",SML),
  Q("e12","measuring","Amusement Park",SML),
  Q("e13","measuring","Zoo",SML),
  Q("e14","measuring","Aquarium",SML),
  Q("e15","measuring","Golf Course",SML),
  Q("e16","measuring","Museum",SML),
  Q("e17","measuring","Movie Theater",SML),
  Q("e18","measuring","Hospital",SML),
  Q("e19","measuring","Library",SML),
  Q("e20","measuring","Foreign Consulate",SML),
  Q("r01","radar","¼ Mile",SML),
  Q("r02","radar","½ Mile",SML),
  Q("r03","radar","1 Mile",SML),
  Q("r04","radar","3 Miles",SML),
  Q("r05","radar","5 Miles",SML),
  Q("r06","radar","10 Miles",SML),
  Q("r07","radar","25 Miles",ML),
  Q("r08","radar","50 Miles",ML),
  Q("r09","radar","100 Miles",L),
  Q("r10","radar","Custom Distance",SML),
  Q("t01","thermometer","½ Mile",SML),
  Q("t02","thermometer","3 Miles",SML),
  Q("t03","thermometer","10 Miles",ML),
  Q("t04","thermometer","50 Miles",L),
  Q("p01","photo","Building from Station",SML),
  Q("p02","photo","Widest Street",SML),
  Q("p03","photo","Tree",SML),
  Q("p04","photo","Tallest Structure in Sightline",SML),
  Q("p05","photo","Selfie",SML),
  Q("p06","photo","The Sky (straight up)",SML),
  Q("p07","photo","Tallest Building from Station",ML),
  Q("p08","photo","Trace Nearest Street/Path",ML),
  Q("p09","photo","2 Buildings",ML),
  Q("p10","photo","Restaurant Interior",ML),
  Q("p11","photo","Park",ML),
  Q("p12","photo","Grocery Store Aisle",ML),
  Q("p13","photo","Place of Worship",ML),
  Q("p14","photo","Train Platform",ML),
  Q("p15","photo","½ Mile of Streets Traced",L),
  Q("p16","photo","Tallest Mountain from Station",L),
  Q("p17","photo","Biggest Water Body in Zone",L),
  Q("p18","photo","5 Buildings",L),
  Q("x01","tentacle","Museums (within 1 mi)",ML),
  Q("x02","tentacle","Libraries (within 1 mi)",ML),
  Q("x03","tentacle","Movie Theaters (within 1 mi)",ML),
  Q("x04","tentacle","Hospitals (within 1 mi)",ML),
  Q("x05","tentacle","Metro Lines (within 15 mi)",L),
  Q("x06","tentacle","Zoos (within 15 mi)",L),
  Q("x07","tentacle","Aquariums (within 15 mi)",L),
  Q("x08","tentacle","Amusement Parks (within 15 mi)",L),
];

const VETO = "Speel in plaats van antwoorden. De seekers krijgen geen antwoord. De vraag telt wel als gesteld, je trekt geen kaarten.";
const RAND = "Speel in plaats van antwoorden. De seekers kiezen een andere, nog niet gestelde vraag uit dezelfde categorie. De oorspronkelijke vraag telt niet.";
const DUP  = "Geldt als kopie van een andere kaart in je hand. Houd je hem aan het eind van de ronde, dan kan hij één tijdbonus verdubbelen.";

export const POWERUP_DEFS = [
  {id:"pu1", name:"Veto",               color:"#60a5fa", desc:VETO},
  {id:"pu2", name:"Veto",               color:"#60a5fa", desc:VETO},
  {id:"pu3", name:"Veto",               color:"#60a5fa", desc:VETO},
  {id:"pu4", name:"Randomize",          color:"#a78bfa", desc:RAND},
  {id:"pu5", name:"Randomize",          color:"#a78bfa", desc:RAND},
  {id:"pu6", name:"Discard 1 → Draw 2", color:"#34d399", desc:"Leg 1 kaart uit je hand af en trek er 2 nieuwe. Altijd te spelen.", action:"d1d2"},
  {id:"pu7", name:"Discard 1 → Draw 2", color:"#34d399", desc:"Leg 1 kaart uit je hand af en trek er 2 nieuwe. Altijd te spelen.", action:"d1d2"},
  {id:"pu8", name:"Discard 2 → Draw 3", color:"#34d399", desc:"Leg 2 kaarten uit je hand af en trek er 3 nieuwe. Altijd te spelen.", action:"d2d3"},
  {id:"pu9", name:"Draw 1 + Expand Hand",color:"#10b981",desc:"Trek 1 extra kaart en vergroot je maximale hand blijvend met 1 (max 8). Altijd te spelen.", action:"expand"},
  {id:"pu10",name:"Duplicate",          color:"#fbbf24", desc:DUP},
  {id:"pu11",name:"Duplicate",          color:"#fbbf24", desc:DUP},
  {id:"pu12",name:"Move",               color:"#f472b6", desc:"Reis naar een nieuwe verstopzone. De timers pauzeren en de seekers staan stil. Na aankomst vertel je je oorspronkelijke station. Niet te spelen in de endgame.", action:"move"},
];

export const CURSE_DEFS = [
  {id:"c01",name:"The Luxury Car",            cost:"Foto van een auto",                          desc:"De seekers moeten een duurdere auto vinden dan die op jouw foto voordat ze weer iets mogen vragen."},
  {id:"c02",name:"The Bridge Troll",          cost:"De seekers moeten ver genoeg weg zijn",      desc:"De seekers moeten hun volgende vraag stellen vanonder een brug."},
  {id:"c03",name:"The Drained Brain",         cost:"Leg je hele hand af",                        desc:"Kies 3 vragen uit verschillende categorieën. Die zijn de rest van de ronde verboden."},
  {id:"c04",name:"Water Weight",              cost:"Seekers binnen 300 m van water",             desc:"Elke seeker moet 2 liter vloeistof dragen. Laten ze het vallen, dan krijg jij +30/30/60 min bonus."},
  {id:"c05",name:"The Zoologist",             cost:"Foto van een wild dier",                     desc:"De seekers moeten een wild dier uit dezelfde categorie als het jouwe fotograferen voordat ze iets vragen."},
  {id:"c06",name:"The Egg Partner",           cost:"Leg 2 kaarten af",                           desc:"De seekers moeten een ei meenemen als teamlid. Breekt het, dan krijg jij +30/45/60 min bonus."},
  {id:"c07",name:"The Jammed Door",           cost:"Leg 2 kaarten af",                           desc:"Voor elke deuropening gooien de seekers 2d6 en hebben ze 7+ nodig om naar binnen te mogen, 0,5/1/3 uur lang."},
  {id:"c08",name:"Spotty Memory",             cost:"Leg een tijdbonuskaart af",                  desc:"De rest van de ronde is er steeds één willekeurige vraagcategorie uitgeschakeld."},
  {id:"c09",name:"The Bird Guide",            cost:"Film een vogel",                             desc:"De seekers moeten een vogel net zo lang filmen als jij, zonder dat hij uit beeld gaat."},
  {id:"c10",name:"The Unguided Tourist",      cost:"De seekers moeten buiten zijn",              desc:"De seekers moeten een Street View-locatie in het echt vinden voordat ze verder mogen reizen of vragen."},
  {id:"c11",name:"The Ransom Note",           cost:"Spel 'Ransom Note' als losgeldbrief",        desc:"De volgende vraag van de seekers moet bestaan uit letters die uit drukwerk zijn geknipt."},
  {id:"c12",name:"The Mediocre Travel Agent", cost:"De bestemming ligt verder van jou af",       desc:"De seekers moeten een plek in de buurt bezoeken die jij kiest, ervan genieten en een souvenir voor je meenemen."},
  {id:"c13",name:"The Impressionable Consumer",cost:"Hun volgende vraag is gratis",              desc:"De seekers moeten iets kopen of binnengaan dat op een reclamebord staat voordat ze iets vragen."},
  {id:"c14",name:"The U-Turn",                cost:"De seekers reizen de verkeerde kant op",     desc:"De seekers moeten bij het volgende station uitstappen en op een andere verbinding wachten."},
  {id:"c15",name:"The Cairn",                 cost:"Bouw eerst zelf een stenentoren",            desc:"De seekers moeten een vrijstaande stenentoren bouwen die net zo hoog is als de jouwe voordat ze iets vragen."},
  {id:"c16",name:"The Distant Cuisine",       cost:"Je moet zelf in het restaurant zijn",        desc:"De seekers moeten eten in een restaurant uit een land dat minstens zo ver weg ligt als dat van jou."},
  {id:"c17",name:"The Lemon Phylactery",      cost:"Leg een powerupkaart af",                    desc:"Elke seeker bevestigt een citroen aan zijn buitenste kleding. Valt hij eraf, dan krijg jij +30/45/60 min."},
  {id:"c18",name:"The Gambler's Feet",        cost:"Gooi een dobbelsteen; bij even geen effect", desc:"De seekers moeten 20/40/60 minuten lang voor elke reeks stappen een dobbelsteen gooien."},
  {id:"c19",name:"The Hidden Hangman",        cost:"Leg 2 kaarten af",                           desc:"De seekers moeten galgje met je spelen en winnen voordat ze iets vragen of in het OV stappen."},
  {id:"c20",name:"The Endless Tumble",        cost:"Gooi een dobbelsteen; bij 5/6 geen effect",  desc:"De seekers moeten een dobbelsteen 30 m ver gooien en 5 of 6 gooien voordat ze iets vragen."},
  {id:"c21",name:"The Right Turn",            cost:"Leg een kaart af",                           desc:"De seekers mogen op kruispunten 20/40/60 minuten lang alleen rechtsaf."},
  {id:"c22",name:"The Urban Explorer",        cost:"Leg 2 kaarten af",                           desc:"De seekers mogen de rest van de ronde geen vragen stellen in het OV of in een station."},
  {id:"c23",name:"The Overflowing Chalice",   cost:"Leg een kaart af (in jouw voordeel)",        desc:"Bij je volgende 3 vragen trek je 1 kaart extra (niet houden). Matching/Measuring trekken 4, Radar/Thermometer 3, Photo 2, Tentacle 5."},
  {id:"c24",name:"The Labyrinth",             cost:"Teken een doolhof",                          desc:"De seekers moeten een oplosbaar doolhof dat jij tekent oplossen voordat ze iets vragen."},
];

export const SIZE_LABEL = { S:"Klein", M:"Middel", L:"Groot" };
export const TYPE_LABEL = { bonus:"tijdbonus", powerup:"powerup", curse:"curse" };

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function buildDeck(size) {
  const vals = { S:[5,5,5,10,10,10,15,15,20,20,25,30], M:[10,10,15,15,20,20,30,30,40,45,60,60], L:[20,20,30,30,40,40,60,60,90,90,120,120] }[size];
  const bonus    = vals.map((v, i) => ({ uid:`b${i}`, id:`b${i}`, type:"bonus", name:`+${v} min`, value:v, color:"#fbbf24", desc:`Telt ${v} min op bij je verstoptijd. Alleen als hij aan het eind van de ronde in je hand zit.` }));
  const powerups = POWERUP_DEFS.map(p => ({ ...p, uid:p.id, type:"powerup" }));
  const curses   = CURSE_DEFS.map(c => ({ ...c, uid:c.id, type:"curse", color:"#f87171" }));
  return shuffle([...bonus, ...powerups, ...curses]);
}
