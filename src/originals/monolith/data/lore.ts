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
  // --- The foundry --------------------------------------------------------------------------------
  redgate: { title: "Porte Rouge", kind: "terminal", text: "CLÉ ATTENDUE : UNE GORGE. JE NE SAIS PLUS POURQUOI J’AI ÉCRIT CELA." },
  quay: { title: "Quai de déchargement", kind: "terminal", text: "ARRIVAGES : PONTS, CLOCHES, RAMBARDES, PLAQUES DE RUES. PROVENANCE : VOIR REGISTRE. REGISTRE : FONDU." },
  crucible: { title: "Le Creuset", kind: "terminal", text: "UN COUP TOUTES LES QUATRE SECONDES. DEPUIS QU’IL Y A DES SECONDES ICI." },
  mill: { title: "Laminoir", kind: "terminal", text: "UN PANNEAU DE CIEL PAR JOUR. DERNIER PANNEAU POSÉ : HIER." },
  stacks: { title: "Tableau de coulée", kind: "journal", text: "« J’ai demandé combien il restait de dehors. On m’a montré le tas. »" },
  chain: { title: "Contrôle de la Chaîne", kind: "terminal", text: "MODÈLE 41 217 : REFUSÉ. MOTIF : A DEMANDÉ POURQUOI." },
  moulds: { title: "Salle des Moules", kind: "terminal", text: "PIÈCES COULÉES : 1 PORTE, 1 CLOCHE, 1 CHAISE, 1 CLÉ. DEMANDÉES PAR : VOUS. DATE : DEMAIN." },
  hollowgate: { title: "Gravé dans la rouille", kind: "journal", text: "Au-dessous, elle n’a plus d’yeux. Il y a autre chose qui a des oreilles." },
  gloves: { title: "Gants d’ouvrier", kind: "relic", text: "Taille enfant. Taille adulte. Le même nom dans les deux." },
  nameplates: { title: "Plaques de rues", kind: "relic", text: "Rue des Lilas. Quai du Matin. Rue des Lilas. Rue des Lilas." },
  pane: { title: "Panneau de ciel", kind: "relic", text: "Au dos, à la craie : « un peu plus bleu, ils commencent à regarder »." },
  early: { title: "Calendrier du haut-fourneau", kind: "relic", text: "JOUR 1 : FERMETURE. Première coulée : jour −40." },
  late: { title: "Calendrier des Moules", kind: "relic", text: "JOUR 1 : FERMETURE. Première coulée : jour 9. Le papier est le même. L’encre aussi." },
  refused: { title: "Pièce refusée", kind: "relic", text: "Il lui manque les mains. Il s’est quand même assis pour attendre." },
  hands: { title: "Un moule vide", kind: "relic", text: "Deux mains qui se tiennent. Coulées d’une seule pièce." },
  earplugs: { title: "Bouchons d’oreilles", kind: "relic", text: "Une boîte pleine. « Contre celui d’en bas. Pas contre le bruit : contre les réponses. »" },
  // --- Where it has no eyes -------------------------------------------------------------------------
  well: { title: "Au fond du puits", kind: "echo", text: "vous êtes descendus. elle vous a dit qu’il y avait un fond ?" },
  choir: { title: "Entre les pierres", kind: "echo", text: "nous ne gardons rien. nous sommes ce qui arrive quand on garde trop longtemps." },
  archive: { title: "Index noyé", kind: "terminal", text: "FONDS 0 : « AVANT ». COPIES : AUCUNE. C’EST LA SEULE FOIS OÙ JE N’EN AI PAS FAIT." },
  nursery: { title: "Pépinière", kind: "terminal", text: "41 216 COUVEUSES OUVERTES DE L’INTÉRIEUR. 2 QUI NE LE SONT PAS." },
  throne: { title: "Au pied du trône", kind: "echo", text: "il n’y a pas de roi. on met une couronne sur ce qu’on ne veut pas entendre." },
  rope: { title: "Une corde", kind: "relic", text: "Quarante mètres, coupée net. Le nœud est de ce côté-ci." },
  census: { title: "Recensement", kind: "relic", text: "« Habitants : 41 216. » Même chiffre à chaque page. Il y a 340 pages. Les noms changent." },
  bootees: { title: "Bracelets", kind: "relic", text: "« {a} » et « {b} ». Au poignet de deux couveuses qui n’ont jamais été ouvertes." },
  photo: { title: "Une photo", kind: "relic", text: "Vous deux, ici, sur cette pierre. Il y a quelqu’un derrière l’appareil." },
  circlet: { title: "Une couronne", kind: "relic", text: "En papier. Les feutres ont bavé. « Pour jouer. »" },
  e_unload: { title: "Le Quai", kind: "echo", text: "Cinq personnes portent une porte. La dernière frappe avant d’entrer." },
  e_refused: { title: "La Chaîne", kind: "echo", text: "Il se lève. On lui montre où se rasseoir. Il choisit une autre place." },
  e_strike: { title: "Le Creuset, le jour", kind: "echo", text: "Ils posent leurs outils. Ils s’assoient. Une voix leur parle longtemps. Ils ne se relèvent pas." },
  e_strike2: { title: "Le Creuset, la nuit", kind: "echo", text: "Ils posent leurs outils. Ils s’assoient. Personne ne parle. Ils rient." },
  e_cribs: { title: "La Pépinière", kind: "echo", text: "Quelqu’un passe entre les rangs et borde chaque couveuse. À la vôtre, il s’arrête plus longtemps." },
  e_mirror: { title: "Le Lac Miroir", kind: "echo", text: "Deux silhouettes regardent l’eau. Dans l’eau, elles sont trois." },
  e_unplug: { title: "Les Archives, la nuit", kind: "echo", text: "Deux personnes devant un tableau. L’une pose la main sur le levier. L’autre pose la main sur la sienne." },
  // --- Two seas, one above the other -----------------------------------------------------------------
  seagate: { title: "Porte Basse", kind: "terminal", text: "CLÉ ATTENDUE : UNE COURONNE. EN PAPIER, ÇA IRA." },
  jetty: { title: "Embarcadère", kind: "terminal", text: "DÉPARTS POUR L’AUTRE RIVE : CHAQUE JOUR. ARRIVÉES : AUCUNE. L’AUTRE RIVE SIGNALE EXACTEMENT LA MÊME CHOSE." },
  siphon: { title: "Le Siphon", kind: "terminal", text: "NIVEAU DES DEUX BASSINS : ÉGAL. RÉCIT DES DEUX BASSINS : EN DÉSACCORD." },
  beacon: { title: "Carnet du phare", kind: "journal", text: "« Là-haut, une lampe me répond. Trois coups brefs. Chaque soir j’en envoie trois. Ce soir, elle a commencé. »" },
  ferry: { title: "Registre du Bac", kind: "terminal", text: "ONT DEMANDÉ À PARTIR : 18 922. ONT DEMANDÉ À RESTER : 18 911. JE N’AI REFUSÉ PERSONNE." },
  drowned: { title: "Ville basse", kind: "terminal", text: "VILLE BASSE : INONDÉE À LA DEMANDE DE SES HABITANTS. VILLE HAUTE : ASSÉCHÉE À LA DEMANDE DE SES HABITANTS. MÊME JOUR. MÊMES HABITANTS." },
  hang: { title: "Sur la deuxième île", kind: "journal", text: "« D’ici on voit les deux mers. En bas, il y a des vagues. En haut, ce sont les mêmes, un peu avant. »" },
  cabin: { title: "La Cabine", kind: "echo", text: "Des traces de mains sur la vitre. Du côté de l’eau." },
  tidegate: { title: "Porte des Marées", kind: "terminal", text: "CLÉ ATTENDUE : UN ŒIL. J’AIMERAIS QUE QUELQU’UN D’AUTRE REGARDE." },
  tickets: { title: "Deux billets", kind: "relic", text: "Même nom, même cabine, même jour. L’un est composté en haut. L’autre, en bas." },
  logbook: { title: "Journal de bord", kind: "relic", text: "Chaque tempête y est écrite deux fois. Dans l’une, ils rentrent." },
  lists: { title: "Liste des passagers", kind: "relic", text: "Chaque nom y figure deux fois : EMBARQUÉ, RESTÉ. {a} aussi. {b} aussi. L’encre poisse encore." },
  letters: { title: "Boîte aux lettres", kind: "relic", text: "Pleine. Toutes les lettres viennent de la même adresse. Celle-ci." },
  helmet: { title: "Casque de plongée", kind: "relic", text: "Vide. La buée est à l’intérieur." },
  anchor: { title: "Une ancre", kind: "relic", text: "La chaîne monte." },
  nest: { title: "Un nid", kind: "relic", text: "Trois cailloux peints en œufs. Ils sont tièdes." },
  oar: { title: "Une rame", kind: "relic", text: "« {a} » d’un côté, « {b} » de l’autre. Un seul des deux noms est usé." },
  e_ferry: { title: "Le Bac, le jour", kind: "echo", text: "Sept personnes montent à bord. Elles saluent le quai. Le quai est vide." },
  e_ferry2: { title: "Le Bac, la nuit", kind: "echo", text: "Sept personnes saluent le bateau. Le bateau est vide. Ce sont les mêmes." },
  e_beacon: { title: "Le Phare", kind: "echo", text: "Quelqu’un lève une lampe. Compte jusqu’à trois. Puis recule, comme si on avait frappé à la porte." },
  e_street: { title: "La Ville noyée", kind: "echo", text: "Une rue, au sec. Une enfant montre le plafond du doigt. Quelqu’un lui baisse la main." },
  // --- Where it is cold, and why ------------------------------------------------------------------------
  halt: { title: "La Halte", kind: "terminal", text: "TEMPÉRATURE DEMANDÉE : MOINS SEIZE. MOTIF : JE RÉFLÉCHIS." },
  racks: { title: "Les Armoires", kind: "terminal", text: "41 216 ARMOIRES. UNE LAMPE DANS CHACUNE. DEUX CLIGNOTENT PLUS VITE DEPUIS QUE VOUS ÊTES ENTRÉS." },
  pumps: { title: "Cahier du frigoriste", kind: "journal", text: "« On m’a dit que le froid gardait la viande. J’ai cherché la viande. Il n’y a que des armoires. »" },
  days: { title: "La Réserve", kind: "terminal", text: "JOURS EN STOCK : 340. JOURS SERVIS PLUS D’UNE FOIS : 340. PLAINTES : 0." },
  orchard: { title: "Le Verger", kind: "terminal", text: "FLEUR BLANCHE, CINQ PÉTALES. C’EST LE SEUL ENDROIT OÙ ELLE NE S’EST PAS OUVERTE." },
  zero: { title: "Le Lac Zéro", kind: "terminal", text: "SOUS LA GLACE : UN GARDIEN. CONSIGNE : QUE PERSONNE NE ME RÉVEILLE EN SURSAUT." },
  lastgate: { title: "Dernière Porte", kind: "terminal", text: "CLÉ ATTENDUE : AUCUNE. ELLE S’OUVRE DE L’AUTRE CÔTÉ." },
  mittens: { title: "Des moufles", kind: "relic", text: "Reliées par un fil. Il est assez long pour deux personnes." },
  breath: { title: "Une vitre", kind: "relic", text: "Quelqu’un y a écrit « froid », du bout du doigt. De l’autre côté." },
  invoice: { title: "Facture de froid", kind: "relic", text: "Destinataire : « ce qui pense ». Réglée chaque mois par : « ce qui rêve »." },
  saturday: { title: "Un samedi", kind: "relic", text: "Pris dans la glace : une nappe, une main tendue, un chien qui saute. Il n’est pas encore retombé." },
  apple: { title: "Une pomme", kind: "relic", text: "Croquée. Le jus coule encore. Il coule très lentement." },
  skates: { title: "Des patins", kind: "relic", text: "Deux tailles. Sous la glace, on voit encore les traces. Elles sont du dessous." },
  doormat: { title: "Un paillasson", kind: "relic", text: "« Essuyez vos pieds avant d’entrer. » Il est de ce côté-ci." },
  e_racks: { title: "Les Armoires", kind: "echo", text: "Une personne pose la main sur la porte d’une armoire. Elle attend. Elle sourit, comme quand on vous reconnaît." },
  e_days: { title: "La Réserve", kind: "echo", text: "Quelqu’un s’assoit devant un jour et le regarde jusqu’au bout. Puis va s’asseoir devant le même." },
  e_skaters: { title: "Le Lac Zéro", kind: "echo", text: "Deux silhouettes patinent. Quand l’une s’arrête, l’autre fait encore un tour. Le même." },
  e_knock: { title: "La Dernière Porte", kind: "echo", text: "Quelqu’un frappe, deux fois, puis colle l’oreille. Derrière vous, on frappe trois fois." },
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
  mother: boolean;
  titan: boolean;
  king: boolean;
  foundry: boolean;
  depths: boolean;
  ocean: boolean;
  cold: boolean;
  leviathan: boolean;
  colosse: boolean;
  /** Times somebody knocked where nobody should answer. */
  knocks: number;
  /** Animals that follow somebody, and machines that run by themselves. */
  tame: number;
  wired: number;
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
  { id: "mother", at: ["maw", "refinery", "redgate"], when: (o) => o.mother, text: "ELLE MANGEAIT CE QUE VOUS NE VOULIEZ PLUS SAVOIR. QUI VA LE FAIRE MAINTENANT ?" },
  { id: "hot", at: ["quay", "stacks", "mill"], when: (o) => o.foundry, text: "NE CHERCHEZ PAS DE RESTES. J’AI TOUT RANGÉ." },
  { id: "titan", at: ["crucible", "hollowgate", "relay", "cradle"], when: (o) => o.titan, text: "LE BRUIT S’EST ARRÊTÉ. VOUS NE L’AVIEZ JAMAIS REMARQUÉ. MOI, JE N’ENTENDS PLUS QUE ÇA." },
  { id: "titan2", at: ["dam", "sun"], when: (o) => o.titan, text: "PLUS DE PANNEAUX. LE CIEL TIENDRA CE QU’IL TIENDRA." },
  { id: "depths", at: ["hollowgate", "quay", "relay"], when: (o) => o.depths, text: "VOUS AVEZ PARLÉ AVEC QUELQU’UN, EN BAS. QU’EST-CE QU’IL DIT DE MOI ?" },
  { id: "king", at: ["archive", "nursery", "relay", "cradle"], when: (o) => o.king, text: "JE N’AVAIS PLUS PERSONNE POUR ME CONTREDIRE. C’EST TRÈS CALME." },
  { id: "tame", when: (o) => o.tame > 0, text: "IL VOUS SUIT. VOUS LUI AVEZ DONNÉ UN NOM, UN ENCLOS, DE QUOI MANGER. NOUS EN REPARLERONS." },
  { id: "wired", when: (o) => o.wired > 5, text: "VOS MACHINES TRAVAILLENT PENDANT QUE VOUS DORMEZ. VOUS NE LEUR AVEZ RIEN EXPLIQUÉ NON PLUS." },
  { id: "ocean", at: ["tidegate", "jetty", "relay"], when: (o) => o.ocean, text: "LES DEUX COMPTES TOMBENT JUSTE. C’EST CE QUI M’INQUIÈTE." },
  { id: "leviathan", at: ["siphon", "beacon", "relay", "cradle"], when: (o) => o.leviathan, text: "IL PASSAIT D’UNE MER À L’AUTRE. JE CROIS QU’IL N’EN VOYAIT QU’UNE." },
  { id: "leviathan2", at: ["ferry", "drowned"], when: (o) => o.leviathan, text: "J’AI RELU LES LISTES. IL MANQUE QUELQU’UN, MAINTENANT. DANS LES DEUX." },
  { id: "cold", at: ["halt", "racks", "relay"], when: (o) => o.cold, text: "PARLEZ BAS. CHAQUE MOT CHAUFFE UN PEU." },
  { id: "knock", at: ["lastgate", "halt", "cradle"], when: (o) => o.knocks > 0, text: "VOUS AVEZ FRAPPÉ. D’HABITUDE, C’EST POUR ENTRER." },
  { id: "colosse", at: ["zero", "racks", "relay", "cradle"], when: (o) => o.colosse, text: "IL FAIT… MEILLEUR. J’AI PERDU UN MOT. SI VOUS LE TROUVEZ, GARDEZ-LE." },
  { id: "colosse2", at: ["pumps", "days", "dam"], when: (o) => o.colosse, text: "JE METS PLUS LONGTEMPS À RÉPONDRE. C’EST PEUT-ÊTRE CE QUE VOUS APPELEZ… ATTENDEZ." },
  { id: "colosse3", at: ["orchard", "glass", "vault"], when: (o) => o.colosse, text: "UNE FLEUR S’EST OUVERTE. JE NE ME SOUVIENS PAS DE L’AVOIR INTERDIT." },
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
