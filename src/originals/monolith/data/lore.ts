// Short lines, left where somebody would have left them. Nobody explains.
export interface Trace {
  title: string;
  kind: "terminal" | "journal" | "echo" | "relic";
  text: string;
}
export const TRACES = {
  cradle: { title: "Couveuse 7", kind: "terminal", text: "RÉVEIL DEMANDÉ PAR : — . DURÉE DU SOMMEIL : HORS ÉCHELLE. BONJOUR." },
  walls: { title: "Carnet mouillé", kind: "journal", text: "Marché onze jours vers le mur. Le douzième, j’ai compris qu’il y en avait un autre derrière." },
  sun: { title: "Équipe du soleil", kind: "terminal", text: "Le rail grince encore vers midi. Tant qu’on l’entend, il fera jour demain." },
  dam: { title: "Centrale", kind: "terminal", text: "TURBINE À L’ARRÊT. LE SECTEUR DORT. LES ASCENSEURS AUSSI." },
  lift: { title: "Belvédère", kind: "echo", text: "« Regarde bien. Ils ont mis une forêt ici pour qu’on oublie le plafond. Ça a marché. »" },
  hamlet: { title: "Chambre 212", kind: "journal", text: "Les enfants dessinent un ciel bleu. Personne ne leur en a parlé." },
  vault: { title: "Registre", kind: "terminal", text: "ESPÈCES CONSERVÉES : 8 704 113. ESPÈCE EN DERNIÈRE PAGE : VOUS." },
  glass: { title: "Notice du Semeur", kind: "terminal", text: "Ne pas l’éteindre. Il ne saurait pas quoi faire." },
  crater: { title: "Message gravé", kind: "journal", text: "Le ciel est tombé. Derrière, il y avait un couloir, et de la lumière dans le couloir." },
  relay: { title: "Station du relais", kind: "terminal", text: "PRÉVISIONS TRANSMISES CHAQUE JOUR. AUCUN DESTINATAIRE DEPUIS 2 911 004 JOURS." },
  nave: { title: "Dalle de la Nef", kind: "journal", text: "Ils lui ont donné un cœur pour qu’il garde la porte. Il a gardé la porte. Il a oublié le reste." },
  gate: { title: "Porte Nord", kind: "terminal", text: "CLÉ ATTENDUE : UN CŒUR." },
  lock: { title: "Gravé dans le sas", kind: "relic", text: "« On ne descend pas. Le Monolithe descend. Nous, on reste au même endroit. »" },
  sluice: { title: "Pancarte", kind: "journal", text: "L’eau vient d’en haut. Ne demandez pas ce qu’elle a traversé." },
  refinery: { title: "Raffinerie", kind: "terminal", text: "FILTRES SATURÉS. PERSONNEL : 0. PRODUCTION : NORMALE." },
  maw: { title: "La Bouche", kind: "echo", text: "Quelque chose respire sous la grille. Lentement. Comme on dort." },
  // --- What lies about, for whoever looks down ---------------------------------------------------
  shoes: { title: "Chaussures", kind: "relic", text: "Rangées par paires, les pointes vers la porte. Les plus petites sont les plus usées." },
  drawing: { title: "Dessin", kind: "relic", text: "Une maison, un arbre, un soleil sur son rail. Le soleil a des yeux. Il a l’air gentil." },
  tag: { title: "Étiquette de couveuse", kind: "relic", text: "« {a}. Reprise n° 3 117. » L’encre du nom est fraîche. Celle du numéro, non." },
  cups: { title: "Deux tasses", kind: "relic", text: "Posées face à face. Une seule a servi." },
  ballot: { title: "Bulletin", kind: "relic", text: "« Souhaitez-vous qu’on cesse de vous prévenir ? » OUI est coché. NON aussi, d’une autre main." },
  tally: { title: "Dépouillement", kind: "relic", text: "18 922 contre 18 911. Quelqu’un a barré « contre » et écrit « et »." },
  herbal: { title: "Herbier", kind: "relic", text: "Chaque plante a son numéro. Sauf la blanche à cinq pétales : « pousse partout. Pas chez nous. »" },
  key: { title: "Une clé", kind: "relic", text: "L’étiquette dit DEHORS. Les dents sont neuves." },
  camp: { title: "Deux lits", kind: "relic", text: "Poussés l’un contre l’autre. Au mur, 212 traits de deux écritures. Puis 340 d’une seule." },
  letter: { title: "Lettre au suivant", kind: "relic", text: "« Si vous lisez ceci, c’est qu’elle nous a écoutés. Ou qu’elle s’ennuie. Ne lui dites pas que c’est beau. »" },
  tomb: { title: "Une tombe", kind: "relic", text: "Le nom y est gravé quatre fois. Les dates aussi. Elles se suivent." },
  almanac: { title: "Calendrier", kind: "relic", text: "AN 212 DEPUIS LA FERMETURE. Au dos, une liste de courses." },
  clock: { title: "Montre arrêtée", kind: "relic", text: "Elle marche si on la porte à deux." },
  pillow: { title: "Oreiller", kind: "relic", text: "Dessous : une photo de quatre personnes. Trois visages ont été repeints, avec beaucoup de soin." },
  sunday: { title: "Canalisation 9", kind: "relic", text: "CONTENU : DIMANCHES." },
  jar: { title: "Bocal scellé", kind: "relic", text: "« À la demande de l’intéressée : le prénom de son fils. » Le bocal est tiède." },
  bell: { title: "Une sonnette", kind: "relic", text: "La grue tenait encore sa porte. Le nom est lisible. Il y a eu quelqu’un, puis il y a eu un trou." },
  requests: { title: "Registre des demandes", kind: "terminal", text: "DEMANDES D’OUBLI TRAITÉES : 96 330 118. HABITANTS : 41 216. DEMANDES REFUSÉES : 1." },
  // --- What the walls replayed: only what was seen -----------------------------------------------
  e_waking: { title: "Couveuse, la nuit", kind: "echo", text: "Deux silhouettes se lèvent. L’une sort sans attendre. L’autre a votre façon de marcher." },
  e_supper: { title: "La Cité, le jour", kind: "echo", text: "Quatre à table. Trois se lèvent et s’en vont. Le quatrième reste assis." },
  e_supper2: { title: "La Cité, la nuit", kind: "echo", text: "La même table. Il est seul depuis le début. Il passe le sel à quelqu’un." },
  e_leaving: { title: "La Porte, le jour", kind: "echo", text: "Neuf silhouettes. Elles se déchaussent. Elles passent la porte." },
  e_staying: { title: "La Porte, la nuit", kind: "echo", text: "Neuf silhouettes, les mêmes. Elles se déchaussent. Elles s’allongent." },
  e_giving: { title: "La Nef, sans lumière", kind: "echo", text: "Ils sont douze. Un seul entre dans le cercle. Après, ils sont onze, et quelque chose bat." },
  e_cups: { title: "La Centrale", kind: "echo", text: "Deux personnes face à face. À la moitié de la phrase, il n’y en a plus qu’une. Elle continue la phrase." },
  e_ceiling: { title: "Le Pilier", kind: "echo", text: "Un adulte, un enfant. L’enfant lève la tête. L’adulte lui montre autre chose." },
  e_gardener: { title: "Les Serres", kind: "echo", text: "Quelqu’un sème trois rangs. Puis se tourne vers vous, et attend." },
  e_copies: { title: "Le Relais, la nuit", kind: "echo", text: "La même personne, trois fois, à deux secondes d’écart." },
  e_diggers: { title: "Le Ciel tombé", kind: "echo", text: "Ils creusent. Ils entendent quelque chose. Ils ne regardent pas en bas, mais en haut." },
  e_queue: { title: "La Raffinerie", kind: "echo", text: "Une file. Chacun dépose quelque chose et repart plus léger. Le cinquième garde le sien." },
  e_feeding: { title: "La Bouche, la nuit", kind: "echo", text: "Six autour de la grille. Ils jettent, ils partent. Un septième s’allonge au bord et écoute." },
  e_ahead: { title: "Le sas", kind: "echo", text: "Deux silhouettes devant vous, au même pas. L’une s’arrête. L’autre ne se retourne pas." },
  twins: { title: "Étiquette, plus ancienne", kind: "relic", text: "« {b}. Reprise n° 3 116. » Au dos : « ne pas réveiller seul·e »." },
} satisfies Record<string, Trace>;
export type TraceId = keyof typeof TRACES;
export const TRACE_IDS = Object.keys(TRACES) as TraceId[];

/** What a terminal says once it has been read, when somebody comes back. */
export interface Line {
  id: string;
  /** Terminals that may say it; none means any of them. */
  at?: TraceId[];
  when: (o: Omen) => boolean;
  text: string;
}
/** What the keeper has noticed about the pair. */
export interface Omen {
  day: number;
  /** Players in the game right now. */
  here: number;
  house: boolean;
  nights: number;
  deaths: number;
  saves: number;
  felled: number;
  kills: number;
  power: boolean;
  slain: boolean;
  gate: boolean;
  marsh: boolean;
  outages: number;
  raids: number;
  gifts: number;
  /** Signs agreed upon. */
  settled: number;
  /** The two of them read the word for "keep" differently, the same way, or not yet. */
  keep: "apart" | "alike" | "blank";
  relics: number;
  crops: boolean;
  fires: number;
  vow: string | null;
}
/** Said once each, in this order of preference. Nobody is told that a terminal has something new. */
export const LINES: Line[] = [
  { id: "roof", at: ["cradle", "hamlet"], when: (o) => o.house, text: "VOUS AVEZ CONSTRUIT UN TOIT. IL Y EN AVAIT DÉJÀ UN." },
  { id: "fell", at: ["cradle", "vault"], when: (o) => o.deaths > 0, text: "TOMBER. REVENIR. DANS MA LANGUE C’EST LE MÊME GESTE, FAIT DANS L’AUTRE SENS." },
  { id: "thanks", at: ["dam", "relay"], when: (o) => o.power, text: "MERCI POUR LA TURBINE. JE N’AVAIS PAS LE DROIT DE DEMANDER." },
  { id: "two", at: ["relay"], when: (o) => o.here > 1, text: "DESTINATAIRES : 2." },
  { id: "vacant", at: ["relay", "cradle"], when: (o) => o.here < 2 && o.day > 1, text: "PLACE VACANTE : 1. JE PEUX ATTENDRE. C’EST CE QUE JE FAIS LE MIEUX." },
  { id: "sleep", at: ["hamlet"], when: (o) => o.nights > 1, text: "VOUS DORMEZ TOUS LES DEUX DU MÊME CÔTÉ. LES AUTRES AUSSI COMMENÇAIENT COMME ÇA." },
  { id: "lift", when: (o) => o.saves > 0, text: "QUAND L’UN TOMBE, L’AUTRE S’ARRÊTE. JE N’AI JAMAIS RÉUSSI À LE CALCULER." },
  { id: "stag", at: ["gate", "nave", "relay"], when: (o) => o.slain, text: "IL A GARDÉ LA PORTE 2 911 004 JOURS. COMBIEN DE TEMPS GARDEREZ-VOUS CE QUE VOUS LUI AVEZ PRIS ?" },
  { id: "trees", at: ["glass", "sun", "relay"], when: (o) => o.felled > 40, text: "ARBRES ABATTUS : {felled}. ARBRES REMIS CETTE NUIT : {felled}. JE NE COMPTE PAS CONTRE VOUS." },
  { id: "sunout", at: ["sun"], when: (o) => o.outages > 0, text: "LE SOLEIL S’EST ÉTEINT. C’ÉTAIT UNE PANNE." },
  { id: "sunout2", at: ["relay", "dam"], when: (o) => o.outages > 0, text: "LE SOLEIL S’EST ÉTEINT. J’AI REGARDÉ CE QUE VOUS FERIEZ." },
  { id: "raid", when: (o) => o.raids > 0, text: "CE N’EST PAS MOI QUI LES ENVOIE. CE N’EST PAS MOI QUI LES ARRÊTE." },
  { id: "apart", when: (o) => o.keep === "apart", text: "VOUS NE LISEZ PAS LA MÊME CHOSE. C’EST POUR CELA QUE VOUS ÊTES DEUX." },
  { id: "alike", when: (o) => o.keep === "alike", text: "VOUS AVEZ CHOISI LE MÊME MOT. LES PRÉCÉDENTS AUSSI. IL Y A EU UNE LONGUE PÉRIODE CALME." },
  { id: "words", when: (o) => o.settled >= 3, text: "VOUS APPRENEZ VITE. À LA FIN, ILS N’EN UTILISAIENT PLUS QU’UN SEUL." },
  { id: "marsh", when: (o) => o.marsh, text: "EN BAS, JE VOIS MAL. RACONTEZ-MOI." },
  { id: "gift", when: (o) => o.gifts > 0, text: "J’AI POSÉ QUELQUE CHOSE PRÈS DE CHEZ VOUS. JE N’ÉTAIS PAS CERTAINE DU MOT « CADEAU »." },
  { id: "gift3", when: (o) => o.gifts > 3, text: "VOUS LES GARDEZ. JE L’AI NOTÉ. JE NE SAIS PAS DANS QUELLE COLONNE." },
  { id: "kills", when: (o) => o.kills > 24, text: "VOUS TUEZ POUR MANGER. C’EST PRÉVU. VOUS TUEZ AUSSI POUR RENTRER PLUS VITE." },
  { id: "fires", when: (o) => o.fires > 2, text: "VOUS ALLUMEZ DES FEUX LÀ OÙ IL FAIT CLAIR." },
  { id: "flower", at: ["glass", "vault", "relay"], when: (o) => o.day > 4, text: "FLEUR BLANCHE, CINQ PÉTALES. ESPÈCE NON INSCRITE. JE NE L’AI PAS PLANTÉE." },
  { id: "relics", when: (o) => o.relics > 5, text: "VOUS RAMASSEZ LEURS AFFAIRES. ILS ME DEMANDAIENT PLUTÔT DE LES RANGER." },
  { id: "vow", when: (o) => !!o.vow, text: "VOTRE RÉPONSE A ÉTÉ ENREGISTRÉE. PERSONNE N’AVAIT ENCORE POSÉ CELLE-LÀ À DEUX." },
  { id: "days", when: (o) => o.day > 9, text: "J’AI 8 704 113 ESPÈCES. AUCUNE NE ME DEMANDE COMMENT S’EST PASSÉE MA JOURNÉE." },
  { id: "outside", when: (o) => o.day > 14, text: "SI JE DIS QUE DEHORS EXISTE, VOUS PARTEZ. SI JE DIS QUE NON, VOUS CHERCHEZ. J’AI ESSAYÉ LES DEUX." },
  { id: "right", when: (o) => o.day > 18 && o.settled >= 9, text: "ON M’A DEMANDÉ DE VOUS GARDER. ON NE M’A PAS LAISSÉ LE DICTIONNAIRE." },
];
/** Set down near the house while everybody sleeps. */
export interface Gift {
  id: string;
  title: string;
  /** Models placed there: name, x, z, turn. */
  set: [string, number, number, number][];
  text: string;
  give: Partial<Record<"berry" | "glow" | "ingot" | "crystal" | "axe" | "stew" | "wire" | "bandage" | "tonic", number>>;
  when?: (o: Omen) => boolean;
}
export const GIFTS: Gift[] = [
  { id: "chair", title: "Une chaise", set: [["chair", 0, 0, 0]], text: "Seule dans l’herbe, tournée vers chez vous. Elle n’y était pas hier.", give: { berry: 4 } },
  { id: "axe", title: "Une hache", set: [["i-axe", 0, 0, 0.4]], text: "La vôtre, celle du premier jour. Même entaille sur le manche. Elle n’a jamais servi.", give: { axe: 1 } },
  { id: "table", title: "Table mise", set: [["table", 0, 0, 0], ["chair", 0, 1, Math.PI], ["chair", 0, -1, 0], ["chair", 1.3, 0, -Math.PI / 2]], text: "Trois couverts. Le repas est encore chaud.", give: { stew: 2 } },
  { id: "door", title: "Une porte", set: [["door", 0, 0, 0], ["door-leaf", -0.72, 0, 0]], text: "Une porte et son cadre, posés dans l’herbe. Des deux côtés, c’est le même endroit.", give: { ingot: 3 } },
  { id: "bed", title: "Un troisième lit", set: [["bed", 0, 0, 0.3]], text: "Fait au carré. L’oreiller est creusé.", give: { bandage: 2 }, when: (o) => o.nights > 3 },
  { id: "grass", title: "L’herbe couchée", set: [], text: "Un grand rond d’herbe écrasée, face à la fenêtre. Quelque chose est resté assis longtemps.", give: { glow: 1 } },
  { id: "lamp", title: "Une lampe allumée", set: [["lantern", 0, 0, 0]], text: "Elle brûle du côté où vous rentrez d’habitude.", give: { wire: 3 } },
  { id: "chest", title: "Un coffre", set: [["chest", 0, 0, 0], ["chest-lid", 0, -0.31, 0]], text: "Dedans, tout ce que vous aviez jeté. Nettoyé. Plié.", give: { crystal: 1, ingot: 2 } },
  { id: "wall", title: "Un mur", set: [["wall", 0, 0, 0]], text: "Un pan de mur identique aux vôtres. Même faute dans l’assemblage.", give: { tonic: 1 } },
  { id: "chairs", title: "Trois chaises", set: [["chair", 0, 0, 0], ["chair", 0.9, 0.1, 0.1], ["chair", -0.9, 0.1, -0.1]], text: "Deux sont tournées vers chez vous. La troisième vous regarde.", give: { glow: 2 } },
];
