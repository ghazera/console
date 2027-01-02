// What the wall asks a phone to show, and what the phone answers. A phone decides nothing.
import type { Demande as DemandeC, Dit as DitC } from "./corbelune/table";
import type { Occupant } from "./vice";
import type { Maison } from "./vice-plan";
import type { Coup, Outil, Place } from "./cartouches";
import type { Plan2 } from "./bobine";
import type { Monstre } from "./bobine-gens";
import type { Piece } from "./logis";
import type { FormeR } from "./recre";
import type { Objet as Cachable } from "./logis-gens";
import type { Id as Survivant, Outil as Outil2 } from "./abri";
import type { Carte as Carte2 } from "./bataille";
import type { Arme, Navire, Ordre as Manoeuvre } from "./flotte";
import type { Objet } from "./cuisine";
import type { Demande } from "./maison";
import type { Famille } from "./troupes";
import type { Clip } from "./clips";
import type { Carte, Couleur } from "./menteurs";
import type { CarteD, Robe } from "./der";
import type { Chose } from "./choses";
import type { Trait } from "./objets";
import type { Motif } from "./foule";
import type { Look } from "./garde-robe";
import type { Boite, Genre, Geste, Journal, Malice, Module, Piege as Ennui } from "./engin";
import type { Plan } from "./etages";
import type { Habitant, Lubie } from "./mots-palais";
import type { Piege } from "./siege";
import type { Vu } from "./signes";
import type { DitT, VueT } from "./heist/vue";
import type { DitTl, VueTl } from "./taule/vue";
import type { DitO, VueO } from "./oubliettes/vue";
import type { Mode, Ronde, Tete } from "./textes";

/** Against Marcel, against each other, or a little of both. */
export type Camp = "marcel" | "melange" | "duel";
/** The cabaret, or what is behind it. */
export type Lieu = "soiree" | "bande" | "salle" | "horreurs" | "manoir" | "donjon" | "train" | "taule" | "abri" | "chezvous" | "recre" | "carte";
/** Where one may go when there are more than two. */
export type LieuB = "soiree" | "manoir" | "donjon" | "train" | "taule" | "abri";
export interface Ecrit { dit: string; barre?: true; neuf?: true }

export interface Bouteille {
  couleur: "rouge" | "jaune" | "bleue" | "verte";
  forme: "ronde" | "longue" | "carrée";
  signe: "lune" | "étoile" | "cactus" | "moustache" | "poisson" | "cœur";
}
/** What may be played: id, title, which shelf it is on (together, against each other, between two games, in the dark), what it needs (c: the camera, m: the microphone), and how often it has been played here. */
export type Jeux = [id: string, titre: string, rayon: 0 | 1 | 2 | 3, sens: "" | "c" | "m", fois: number][];
/** What you like, as both telephones and the wall remember it. The last one to have changed is right. */
export interface Armoire { quand: number; mode: Mode; duree: number; epice: boolean; gages: boolean; camp: Camp; lieu: Lieu; sans: string[]; menu: string[]; clips: Clip[] }
/** What the colonel may ask of a telephone. */
export type Consigne = "secoue" | "statue" | "retourne" | "debout" | "coups" | "rien" | "feuille" | "roule" | "tourne" | "boulettes" | "chips";
/** One more each time a wall and a telephone would no longer understand each other: the older page loads itself again. */
export const PAROLE = 13;
export type Vue =
  | { t: "attente"; mot: string; /** Nobody else is coming: there is one place where one goes alone. */ seul?: true }
  /** Both seats are taken: whose are you? */
  | { t: "plein"; tetes: (Tete | null)[]; /** There may be more than two of you tonight. */ plus?: true }
  | { t: "tete"; prises: Tete[]; moi?: Tete }
  /** `choisi`: the door has been chosen, what is left is what one does behind it. `menu`: what has been ordered, in that order. */
  | ({ t: "reglages"; mode: Mode; duree: number; epice: boolean; prets: boolean[]; moi: number; choisi?: boolean; jeux?: Jeux } & Partial<Armoire>)
  | { t: "pret"; ronde: Ronde; titre: string; regle: string; enjeu: string; fait?: boolean; tordu?: string; /** 1: a shrimp may be seen; 0: one has already cried out. */ crevette?: 0 | 1; interdit?: string }
  | { t: "choix"; dit: string; options: string[]; pris?: number; tetes?: Tete[]; oui?: boolean; ruban?: string }
  | { t: "penche"; cote: "gauche" | "droite" }
  | { t: "calme"; mot: string; non?: string }
  /** `seul`: nothing to answer, only to do. */
  | { t: "carte"; mot: string; reste: number; dit?: string; seul?: true; ruban?: string }
  | { t: "prout" }
  | { t: "grille"; trouve: boolean[]; vus: number[]; actif: boolean }
  /** A floor of the labyrinth. `gens`: who, where, looking which way; `vue`: what is wrong with this plan; `pouvoir`: how many times one may still say boo. */
  | { t: "plan"; e: Plan; ici: number; but: number; quoi: Chose | "asterion"; cle: boolean; gens: [Habitant, number, number][]; vue: Lubie | ""; dit: string; pouvoir: number; reste: number }
  /** `axe`: only left and right, or only up and down; `dort`: it walks by itself. */
  | { t: "fleches"; axe?: 0 | 1; dort?: true; pouvoir?: number; reste: number }
  | { t: "danse" }
  | { t: "nombre"; dit: string; max: number; unite: string }
  /** `encore`: how many were no picture at all. */
  /** Two arrows, a jump, a kick. `vers`: which way the other goal is. */
  | { t: "foot"; c: string; vers: 1 | -1 }
  /** The strips are on the wall: here, only what one holds them by. `offre`: the one held out, and whether the other holds one out too. */
  | { t: "bandes"; m: number; pris: number; tourne: boolean; donne: boolean; offre: number; tend: boolean; juste: boolean; autre: string }
  | { t: "photo"; dit: string; encore?: number; /** Which face is asked for, when there are several in a row: the camera stays open. */ pose?: number }
  | { t: "tampon"; actif: boolean; dit: string }
  /** The bomb in your hands. `gaz`: seconds before the valve gives way, and how many it had. */
  | { t: "bombe"; modele: number; malice: Malice | null; boite: Boite; modules: Module[]; fait: boolean[]; fautes: number; piege?: Ennui; reste: number }
  | { t: "journal"; journal: Journal; modele: number; faits: Genre[]; reste: number }
  /** The picnic. `postes`: what stands where, and its level; `sup`: seconds before the great idea is ready again. */
  | { t: "siege"; camp: 0 | 1; postes: ([Piege, number] | null)[]; sous: number; assiettes: number; vague: number; sup: number }
  /** It looks at you. Nothing leaves the telephone but a few numbers. */
  /** `nuit`: seen in the dark, green; `hante`: who comes up behind, from which side, in how many seconds; `cliche`: one more picture each time it grows. */
  | { t: "oeil"; quoi: "visage" | "mains" | "corps"; dit: string; nuit?: true; hante?: [n: number, cote: -1 | 1, s: number, qui: number, geste?: number]; cliche?: number }
  /** Buttons that do something as long as they are held. `c`: their colour. */
  | { t: "touches"; dit: string; l: [mot: string, c: string][] }
  /** Two teats, and a cow at the other end. */
  | { t: "pis"; dit: string }
  /** It lights up what it is pointed at, while the thumb is on it. `pile`: what is left. */
  | { t: "torche"; dit: string; pile: number }
  /** In the house of the blind man: it listens all along, whatever the thumb has to do. `stop`: not now. */
  | { t: "chut"; phase: "mur" | "tache" | "marche" | "appel" | "immobile" | "crie" | "cle"; dit: string; stop?: true }
  /** The night watchman. `cam`: what is on your half of the wall; `n`: pictures you have put right; `coupe`: nothing but snow. */
  | { t: "guet"; dit: string; cam: number; autre: number; n: number; l: string[]; ouvert: boolean; coupe?: true }
  /** Somebody whispers in one telephone; the other one has the plan, and two bolts. `k`: which whisper. `la`: what each door leads to. */
  | { t: "allo"; role: "oreille"; dit: string; k: string; mot: string; num: number }
  | { t: "allo"; role: "portes"; dit: string; la: { nom: string; quoi: string[] }[]; tenu: number; ouvert: boolean }
  /** A flash, or the legs. `sortie`: where the draught comes from. */
  | { t: "flash"; role: "flash"; dit: string; pile: number; ouvert: boolean }
  | { t: "flash"; role: "jambes"; dit: string; sortie: number; ouvert: boolean }
  /** It listens. `actif`: it is your turn; `cale`: what is just loud enough. */
  | { t: "micro"; jeu: "moteur" | "note" | "cri"; dit: string; actif: boolean; /** What is sung will be played back at the end: it is said from the start. */ disque?: true; /** Recording, this take; gone when it stops. */ garde?: number; cale?: number; /** Something to press when it is done; it says `toc`. */ bouton?: string }
  /** Cards, face down. `ote`: found already; `pris`, `autre`: yours, and the other one's. */
  | { t: "cartes"; dit: string; n: number; ote: boolean[]; pris: number; autre: number }
  /** A finger that slides: a hop that way. */
  | { t: "saute" }
  /** Half a face to pull. `p`: x and y of each handle, -1..1. */
  | { t: "lifting"; part: 0 | 1; p: number[]; dit: string; reste: number }
  /** A skewer to turn, over the fire as long as it is held. */
  | { t: "broche"; reste: number }
  /** The holster: a thumb on it, and off when he says so. */
  | { t: "degaine"; dit: string; pret: boolean }
  /** A circle to follow, always the same for the same `graine`. */
  | { t: "colle"; graine: number; niveau: number; actif: boolean }
  /** The sausage: the hand that takes it, or the one with the slipper. */
  | { t: "vole"; role: "main" | "tape" }
  /** Two boxes. `dedans`: only for the one who knows. */
  | { t: "boites"; dit: string; dedans?: ("crevette" | "slip")[] }
  /** `jokers`: how many times one may still send it back without a word. */
  | { t: "patate"; moi: boolean; dit: string; jokers: number }
  /** What one sends the other: a finger upwards; or a slap, at the right time. */
  | { t: "envoi"; role: "lance" | "pare" | "attend"; quoi: "gorgee" | "taffe" | "gage" }
  /** The blunderbuss. `file`: the shells still in it, and those one knows; `sur`: who each thing may be used on; `qui`: whose turn it is. */
  | { t: "tromblon"; tour: boolean; qui: string; vies: number; max: number; outils: { k: Outil; bon: boolean; sur?: Place[] }[]; cibles: { p: Place; tete: Tete | null }[]; vise: Place | -1; file: (Coup | null)[]; double: boolean }
  /** Cards that nobody else sees. `doit`: no choice but to cry out; `vu`: what only the dead can see. */
  | { t: "menteur"; tour: boolean; qui: string; table: Couleur; main: Carte[]; vies: number; max: number; doit: boolean; dernier: { qui: string; n: number; moi: boolean } | null; vu?: Carte[] }
  /** « Sous-entendus »: the same twenty words, and one's own key; `cle` is null for whoever must guess. `vide`: tried for nothing with these words. `aide`: what Marcel asks for a clue. */
  | { t: "sous"; ph: "donne" | "ecoute" | "tais" | "cherche" | "noir" | "fini"; mots: number[]; cle: ("oui" | "non" | "mort")[] | null; pris: boolean[]; vide: boolean[]; vise: number; n: number; faits: number; encore: number; aide: string; indice: string; autre: string; peut: boolean }
  /** « Goûte-moi ça »: a glass with four floors, and those one may fill. `essais`: what has been tasted, for whoever is looking. */
  | { t: "gout"; ph: "secret" | "joue" | "attend" | "fini"; v: (number | null)[]; miens: number[]; essais: { v: number[]; bien: number; mal: number }[]; code: number[] | null; pris: boolean; pret: boolean; autre: string; /** « du Homard ». */ de: string; duel: boolean; encore: number }
  /** « C'est qui ? »: one's own face, and the walls of the others. The same twenty-four, from `graine`. `demande`: what must be answered; `crie`: whose word may be doubted, now. */
  | { t: "cestqui"; mode: Mode; graine: number; theme: number; etape: "choix" | "attend" | "joue" | "repond" | "apres"; moi: number; offre: number[]; reste: number; vu: boolean; vise: Place; cibles: { p: Place; nom: string; reste: number[] }[]; demande: { q: number; vrai: boolean; qui: string } | null; ment: boolean; crie: string; qui: string }
  /** La Der: a hand; `libres`: what may be put down; `boit`: how the debt can be drunk; `der`: may be said now; `garde`: one has just been drawn. */
  | { t: "der"; fume: boolean; tour: boolean; qui: string; main: CarteD[]; libres: number[]; couleur: Robe; dessus: CarteD; dette: number; boit: string; der: boolean; garde: boolean; autres: { p: Place; nom: string; n: number }[]; tape: "" | "attend" | "feu" | "fait" }
  /** The manor. `ph`: looking, choosing, walking, searching, hearing, done, accusing. Places are written p0..p5, people s0..s5. */
  /** Its teeth: true once pressed. `n`: how many are still to be pressed. */
  | { t: "croco"; dents: boolean[]; n: number }
  /** The telephone is a jug: it pours when it is tipped. */
  | { t: "goutte"; tour: boolean }
  /** Flat on the hand: a tray. `coup`: one more, and somebody has just knocked it. */
  | { t: "garcon"; coup: number; service: boolean }
  /** A ball on a rubber band. */
  | { t: "fronde"; tour: boolean; dit: string }
  /** On the forehead, or facing it. */
  | { t: "front"; role: "porte" | "souffle"; mot: string; dit: string; pret: boolean; reste: number }
  /** To be said without a sound: it listens. */
  | { t: "levres"; mot: string }
  /** `n`: what has been claimed so far; `phase`: bidding, proving, counting. */
  | { t: "enchere"; phase: "monte" | "attend" | "cite" | "compte"; dit: string; n: number; vu: number }
  /** A clock without hands. */
  | { t: "instinct"; dit: string; pris: boolean }
  /** An order. `n`: how many times; `s`: in how many seconds; `moi`: it is in your hands. */
  | { t: "ordre"; k: Consigne; n: number; s: number; moi: boolean }
  /** A pad: what each button would do now, and what is held. `soif`: it is in the legs. */
  /** The night watch: what each of you holds, sees, winds, rubs out. `role` 0: the cameras; 1: the doors. */
  /** Their own living room, through the telephone. `coins`: what is known of it so far; `ou`, `leurre`: where to look, from the middle of the room (turn, tilt). */
  | { t: "recre"; ph: "cire" | "regarde" | "soleil" | "echange" | "biscuit" | "corde" | "plan" | "marelle" | "chaises" | "saut" | "ferme" | "parie" | "manche" | "crie" | "craie"; mot: string; dit?: string; nom?: string; no?: number; pret?: boolean; face?: boolean; la?: boolean; mort?: boolean; canard?: number; forme?: FormeR; secoue?: boolean; tenez?: boolean; plan?: (0 | 1 | null)[]; rang?: number; moi?: boolean; apres?: number; casse?: number[]; chaises?: number[]; stop?: boolean; max?: number }
  | { t: "logis"; ph: "mire" | "coins" | "plafond" | "tour" | "bas" | "tire" | "bouche" | "peint" | "cache" | "cherche" | "lampe"; mot: string; coins?: [number, number][]; piece?: Piece; teinte?: string; objet?: Cachable; ou?: [number, number]; leurre?: [number, number]; pose?: 0 | 1; fini?: boolean; demi?: number }
  /** A house for sale, and who never left it. `role` 0: inside, with a torch; 1: in the van, with the plan. `lettres`: the name, in four beats. */
  | { t: "vice"; ph: "mur" | "service" | "dedans" | "fourgon" | "noms" | "rite" | "boutique"; mot: string; dit?: string; passe?: boolean; pret?: boolean; ici?: 0 | 1; role?: 0 | 1; no?: number; maison?: Maison; graine?: number; gens?: Occupant[]; lumieres?: number; coches?: number[]; soupcon?: number; lettres?: string[]; argent?: number; achats?: Record<string, number>; doit?: string; doitDe?: number }
  /** Fifty doors, on an old console: a grey pad with a small green screen. `salle`: what whoever died sees from above. */
  | { t: "pension"; ph: "mur" | "manette" | "comptoir"; mot: string; dit?: string; passe?: boolean; pret?: boolean; ici?: 0 | 1; msg?: string; msgDe?: number; plats?: [number, number][]; salle?: { c: [number, number, number, number][]; p: [number, number, 0 | 1, 0 | 1][]; a: [number, number][] }; sous?: number; sac?: [number, number, number]; patins?: boolean; doit?: string; doitDe?: number }
  | { t: "bobine"; ph: "mur" | "service" | "poste"; mot: string; dit?: string; passe?: boolean; pret?: boolean; nuit?: number; role?: 0 | 1; ici?: 0 | 1; plans?: Plan2[]; gens?: Monstre[]; cout?: string; doit?: string; doitDe?: number }
  /** More than two: one telephone each, and everybody at the same table. `gens`: who, and what they are called. */
  | { t: "bande"; ph: "salle"; gens: [Tete, string][]; hote: boolean; lieu: LieuB; mode: Mode; duree: number; epice: boolean; gages: boolean; min: number; /** It has begun: one comes in with the next round. */ attend?: true }
  /** Heads to touch: one, or as many as there are sips to give. `pris`: already chosen. */
  | { t: "bande"; ph: "vote"; dit: string; gens: [number, Tete, string][]; pris?: number; reste?: number; moi?: number; /** Two of them, and then it goes. */ paire?: true; fini?: boolean }
  | { t: "bande"; ph: "donne"; dit: string; gens: [number, Tete, string][]; n: number; mode: Mode; reste: number }
  | { t: "bande"; ph: "nombre"; dit: string; sous?: string; de: number; a: number; pris?: number; reste?: number }
  /** Those who watch: they bet first, then they throw things. */
  | { t: "bande"; ph: "gradin"; dit: string; deux: [Tete, string][]; paris: [string, string] | null; pris?: number; ouvert: boolean; reste?: number }
  /** The pressure cooker: closed first, `n` turns of the lid, then somebody else gets it. */
  | { t: "bande"; ph: "cocotte"; moi: boolean; tours: number; gens: [number, Tete, string][]; mort?: true }
  /** Two feet and a jump. */
  | { t: "bande"; ph: "court"; mot?: string; fini?: string }
  | { t: "bande"; ph: "hisse"; camp: 0 | 1; dit: string }
  /** The bathroom floor: a stick and a shove; downstairs, a broom. */
  | { t: "bande"; ph: "arene"; mot: string; dit: string; mort?: true; fini?: true }
  /** On tiptoe: held, one goes. `mot`: "vu", when one was. */
  | { t: "bande"; ph: "frigo"; mot: string; fini?: string }
  /** One button, and the good sense not to press it yet. */
  | { t: "bande"; ph: "assis"; mot: string; fini?: true }
  /** One slab they know, and a turn that comes: `su` is [row, side]. */
  | { t: "bande"; ph: "pont"; rang: number; su: [number, 0 | 1]; mot: string; moi?: true }
  /** Somebody's drawing, for you to name. */
  | { t: "bande"; ph: "devine"; l: Trait[]; reste: number }
  /** What is to be mimed, and how many were found. */
  | { t: "bande"; ph: "carton"; mot: string; n: number }
  /** One word, for one pair of eyes; and whether it is one's turn to talk. */
  | { t: "bande"; ph: "mot"; mot: string; dit: string; parle?: true }
  /** The end of the world: a pad for one minute, then what each of you holds, sees, hears and wants. */
  | { t: "minute"; ph: "course" | "ration" | "vote" | "guide" | "ecoute" | "toque" | "antenne" | "radio" | "tiens" | "crevettes" | "mort" | "regarde" | "volant"; mot: string; ici?: 0 | 1; /** In the house: what is in front of whoever holds this, and what they carry. */ vise?: "" | "case" | "objet" | "hote" | "trappe" | "prise" | "fige"; geste?: string; quoi?: string; dur?: boolean; charge?: string[]; tient2?: string; lampe?: boolean; peur?: boolean; /** The house from above, for whoever guides. */ carte3?: { s: [number, number, number, number, number, string][]; p: [number, number, number, number][]; t: [number, number]; esc: number[] }; obj?: [number, number, number, string][]; jour?: number; jours?: number; a?: string; b?: string; rond?: 0 | 1 | 2; dedans?: boolean; gens?: { id: Survivant; nom: string; faim: number; soif: number; mal: boolean; blues: number; loin: boolean }[]; eau?: number; vivres?: number; tient?: ("eau" | "vivres")[]; troc?: string; pret?: boolean; indice?: string; choix?: { d: string; o?: Outil2; non?: boolean }[]; moi?: number; autre?: number; seul?: boolean; presse?: boolean; code?: number[]; n?: number; essai?: number; l?: [number, number, number][]; doit?: string; doitDe?: number; tetes?: [Tete, Tete]; /** A whole family: how many want each thing, and how many there are. */ pour?: number[]; total?: number; bande?: boolean }
  | { t: "manche"; dit: string; a: string; b: string; tient: Objet | null; soif: 0 | 1 }
  /** A hand of cards, and the table they fall on. `mousse`: what is left to spend, growing by `debit` a second; `gorgees`: how many times one may still drink for more. */
  | { t: "arene"; f: Famille; main: Carte2[]; suite: Carte2; mousse: number; debit: number; camp: 0 | 1; tours: boolean[]; gorgees: number; noms: [Tete, Tete]; ensemble: boolean; parti: boolean }
  /** Eight cards to choose among twenty-four. */
  | { t: "deck"; f: Famille; reste: number; pris: boolean }
  /** « Tous au fond »: one's own sea, and what is known of the other one. */
  | {
      t: "flotte"; mode: Mode; reste: number; ph: "place" | "ordre" | "fuis" | "attend"; peau: 0 | 1 | 2;
      /** Only what one may know: one's own boats, and those one shares. */
      mienne: { k: Navire; x: number; y: number; v: boolean; pv: boolean[]; moi: boolean; p: 0 | 1 | 2 }[]; mm: number[];
      eux: number[]; vus: [number, number, number][]; morts: { k: Navire; x: number; y: number; v: boolean; p: 0 | 1 | 2 }[]; coules: { k: Navire; x: number; y: number; v: boolean; p: 0 | 1 | 2 }[]; caisse: [number, number] | null;
      /** What one can do, and in how many turns: -1, it is at the bottom. */
      armes: [Arme, number][]; obus: number; encore: number; pret: boolean;
      autre: { nom: string; o: Manoeuvre[] } | null; bete: [boolean, number] | null; boire: string; doute: boolean;
    }
  /** Nothing to do but listen. `passe`: it may be cut short. */
  | { t: "noir"; mot: string; passe?: 1 }
  /** Behind the door: the lamp, or the notebook. `droit`: how many questions are left, then what one more costs. */
  /** The corridor. `retour`: they are already running back. */
  | { t: "couloir"; role: "jambes" | "yeux"; ouvert: boolean; vote: boolean; autre: boolean; retour: boolean }
  | { t: "judas"; role: "lampe" | "carnet"; ouvert: boolean; droit: number; cout: string; faites: Demande[]; notes: Ecrit[]; fiche: { qui: string; nom: string; age: number; metier: string; vu: string; cicatrice?: string } | null; vote: "" | "ouvre" | "ferme"; autre: "" | "ouvre" | "ferme"; plein: boolean }
  /** Breakfast. Votes: a name, "-" for nobody, "" for not yet. */
  | { t: "tablee"; ouvert: boolean; droit: number; gens: { qui: string; nom: string; la: boolean }[]; notes: Ecrit[]; vote: string; autre: string }
  /** A knob to turn. */
  | { t: "molette"; dit: string; de?: number }
  /** Held down, it takes three seconds of a voice, and sends them. */
  /** `encore`: how many times nothing could be made of it; `recu`: it is there, whole. */
  | { t: "voix"; dit: string; ton?: string; encore?: number; recu?: true }
  /** A telephone that hides, and sings: it is found when somebody picks it up. */
  | { t: "cachette"; phase: "cache" | "chante"; mot: string }
  /** A finger that must go as slowly as it can. */
  | { t: "bave"; dit: string }
  /** Three dice, those one keeps, and how many throws are left. */
  | { t: "des"; tour: boolean; qui: string; des: number[]; garde: boolean[]; reste: number; roule: number; vies: number; bat: string }
  | { t: "vingt"; tour: boolean; qui: string; main: number[]; refile: string; vies: number; stop: boolean }
  /** Toast over the cheese: what is left of it, and where one goes. `fantome`: already in the pot, one may only nibble. */
  | { t: "tartines"; cases: (-1 | 0 | 1)[]; tome: number; pris: number; fantome: boolean; reste: number }
  /** A tray in rows. `deux`: a lemon obliges one to take two; `citron`: one still has one's own. */
  | { t: "huitres"; rangs: number[]; la: boolean[]; tour: boolean; qui: string; deux: boolean; citron: boolean; reste: number }
  /** Four singers. `ordre`: where each stands; `faits`: how many notes have been given back. */
  | { t: "chorale"; ordre: number[]; joue: boolean; dit: string; n: number; faits: number; faux: boolean; reste: number }
  /** Where one's own head is let go; then one kick in the table. */
  | { t: "plinko"; phase: "vise" | "tombe"; hanche: boolean; pris: boolean; reste: number }
  /** Dice under a cup, and the last lie told. */
  | { t: "bluff"; tour: boolean; qui: string; des: number[]; pari: { n: number; v: number; qui: string } | null; total: number; reste: number }
  | { t: "grue"; tour: boolean; qui: string }
  /** A sheet of paper and something hot. `trous`: 64 by 64 places, six to a letter; `piece`: where it lies; `reste`: a match does not last. */
  | { t: "braise"; tour: boolean; dit: string; qui: string; trous: string; piece: [number, number]; outil: "allumette" | "joint" | "encens"; noir: boolean; reste: number; /** A line not to touch; only one way to go; the sheet is hidden; breaths left; a plaster in the hand. */ poudre?: [number, number][]; axe?: "x" | "y"; aveugle?: true; souffle?: number; pose?: true }
  /** The same crowd on both telephones. `porte`: which outfit each one wears; `ou`: the one that does not belong. */
  | { t: "foule"; dit: string; qui: Tete; motif: Motif; seed: number; looks: number[][]; porte: number[]; ou: number; modele: boolean; aide: boolean }
  /** Four racers, and three dirty tricks, once each. */
  | { t: "tierce"; noms: string[]; mien: number; coups: boolean[] }
  /** A paper to roll, to stick, to twist. */
  | { t: "rouleau"; pas: "roule" | "colle" | "tortille"; dit: string }
  /** A ticket: nine little pictures under the silver. */
  | { t: "gratte"; cases: number[] }
  /** Kept warm against somebody, then tapped. `chaud`: 0..1. */
  | { t: "oeuf"; couleur: string; casse: boolean; chaud: number }
  /** The fly is here, or it is not. */
  | { t: "mouche"; la: boolean; vite: number }
  /** A finger, or the whole telephone leaning: where it is, -1..1. `non`: another button, that lets go. */
  | { t: "curseur"; dit: string; axe: "x" | "y" | "xy"; penche?: true; bouton?: string; /** A plate instead of a ball: for sweets, or not; and where it is. */ assiette?: 0 | 1; x?: number; /** A wheel to steer with. */ volant?: true; /** For one pair of eyes. */ mot?: string }
  | { t: "levier"; tire?: boolean }
  | { t: "lance" }
  | { t: "dessin"; mot: string; part: "haut" | "bas" | "tout"; reste: number }
  | { t: "ecrit"; dit: string; ruban?: string }
  /** A stupid answer. `bouee`: one ready to use, worth less; `impose`: a word worth a point. */
  | { t: "vanne"; dit: string; de?: string; bouee: string; impose: string; max: number; exemple?: string; idee?: string }
  | { t: "pouce" }
  | { t: "bouteilles"; rang: Bouteille[]; tour: string; reste: number }
  | { t: "secoue"; reste: number }
  | { t: "livre"; regles: string[]; tour: string; reste: number }
  | { t: "camp"; camp: string; parle: boolean; reste: number }
  /** One tap, one sip. */
  | { t: "gorgees"; mode: Mode; n: number; bu: number; non: string }
  | { t: "stop"; mot?: string }
  /** Something to hit, as often as one likes. `repos`: listen first. */
  | { t: "cogne"; dit: string; mot: string; repos?: true }
  /** For one pair of eyes: it only shows while it is held. */
  | { t: "secret"; dit: string }
  | { t: "trinque"; non: string }
  /** The court: the one who lies, the one who listens, then the one who guesses. */
  | { t: "proces"; role: "accuse" | "procureur" | "soupcon"; dit: string; mots: string[]; places: boolean[]; n: number }
  /** The investigation: another page, inside this one. */
  | { t: "manoir" }
  | VueO
  | VueT
  | VueTl
  | { t: "mur"; mot: string; ok?: string; non?: string }
  | { t: "fin"; image: boolean; /** Something else comes after. */ suite?: boolean };
/** From the wall: a view to show from now on, or a sign that lasts a moment. */
export type Ordre = { v: Vue; n: number; qui?: Tete; ton: Mode; leger?: boolean; /** Several of us hold this. Empty: it is my turn to steer; a name: it is theirs. */ barre?: string; /** More than two tonight. 1: the one who can stop everything; 2: a guest, who can only leave. */ bande?: 1 | 2; looks?: [Tete, Look][]; /** How many pictures of the real face; below zero, the animal is worn. */ vrai?: number; face?: Tete } | { signe: "oui" | "non" | "toc" } | { image: string; k: number; sur: number }
  /** Heard, up to this one. */
  | { recu: number }
  /** What is happening on the table, eight times a second: who is where (six numbers each), how the towers stand, what is left to spend, and what has just happened (kind, camp, x, y). Lost, it is no matter. */
  | { film: number[]; tours: number[]; mousse: number; faits: [string, number, number, number][] }
  /** From the manor, to the page that is open inside this one. */
  | { manoir: DitC }
  | { recharge: true } | { prepare: ("visage" | "mains" | "corps")[] };
/** From a phone: `n` is the view it answers. */
export type Reponse =
  | { r: "ok"; n: number }
  | { r: "choix"; n: number; i: number }
  | { r: "tete"; n: number; id: Tete }
  /** `jeux`: crossed out, or not, according to `off`; `retour`: back to the doors. */
  | { r: "regle"; n: number; mode?: Mode; duree?: number; epice?: boolean; gages?: boolean; camp?: Camp; lieu?: Lieu; retour?: true; pret?: boolean; jeux?: string[]; off?: boolean; menu?: string[] }
  /** What this telephone remembers, and the wall does not. */
  | { r: "armoire"; n: number; d: Armoire }
  /** It stutters; or it no longer does. */
  | { r: "legere"; n: number; oui: boolean }
  | { r: "penche"; n: number; y: number }
  | { r: "bouge"; n: number; e: number }
  | { r: "carte"; n: number; ok: boolean }
  /** A stroke, in thousandths of the page: colour, width, then x, y, x, y… `f`: it is finished. */
  | { r: "trait"; n: number; c: number; w: number; p: number[]; f: boolean }
  | { r: "efface"; n: number }
  | { r: "ecrit"; n: number; mot: string }
  | { r: "objecte"; n: number }
  | { r: "soupcon"; n: number; l: number[] }
  | { r: "pouce"; n: number; bas: boolean }
  | { r: "verse"; n: number; i: number }
  | { r: "secoue"; n: number }
  | { r: "prout"; n: number }
  | { r: "va"; n: number; d: number }
  | { r: "pouvoir"; n: number }
  /** Which way, in radians. */
  | { r: "saute"; n: number; a: number }
  | { r: "tire"; n: number; h: number; x: number; y: number }
  /** Turned by `d`; held or not. */
  | { r: "broche"; n: number; d: number; p: boolean }
  | { r: "tromblon"; n: number; a: "vise" | "feu" | "nargue"; c?: number }
  | { r: "outil"; n: number; k: Outil; c?: number }
  | { r: "menteur"; n: number; a: "pose" | "accuse"; c?: number[] }
  /** `c`: which card, `f`: the colour asked for, `q`: with whom one swaps, `v`: how long the slap took. */
  | { r: "der"; n: number; a: "joue" | "pioche" | "boit" | "garde" | "der" | "pris" | "tape"; c?: number; f?: Robe; q?: Place; v?: number }
  /** `p`: about whom; `q`: which question; `id`: which face; `v`: yes, or no. */
  | { r: "sous"; n: number; a: "n" | "aide" | "vise" | "touche" | "stop"; v?: number }
  | { r: "gout"; n: number; a: "verse" | "vide" | "ok"; e?: number; b?: number }
  | { r: "cestqui"; n: number; a: "choix" | "vise" | "demande" | "accuse" | "repond" | "passe" | "crie"; p?: Place; q?: number; id?: number; v?: boolean }
  | { r: "dent"; n: number; i: number }
  /** How fast it pours, 0..1. */
  | { r: "flot"; n: number; v: number }
  /** Where the glass is on the tray, what is left in it, how much one moves. `e` below zero: nobody knows. */
  | { r: "garcon"; n: number; x: number; y: number; v: number; e: number }
  /** How far it is pulled, sideways and down; `f`: let go. */
  | { r: "fronde"; n: number; x: number; y: number; f: boolean }
  | { r: "front"; n: number; a: "pret" | "oui" | "non" }
  /** A voice was heard; or there is no ear. */
  | { r: "bruit"; n: number }
  | { r: "enchere"; n: number; a: "plus" | "defi" | "un" | "moins"; v?: number }
  | { r: "ordre"; n: number; ok: boolean }
  | { r: "levier"; n: number }
  | { r: "molette"; n: number; v: number; /** Which gesture. */ g?: number }
  /** The head, turned with the other thumb: how far since the page opened. */
  | { r: "regard"; n: number; v: number }
  | { r: "bobine"; n: number; a: string; x?: number; y?: number; q?: string }
  | { r: "pension"; n: number; a: string; x?: number; q?: string; code?: number[] }
  | { r: "vice"; n: number; a: string; x?: number; y?: number; q?: string }
  | { r: "minute"; n: number; a: string; x?: number; q?: string; l?: number[] }
  | { r: "manche"; n: number; x: number; y: number }
  | { r: "arene"; n: number; c: number; x: number; y: number }
  | { r: "arene_bois"; n: number }
  /** What is in it so far; `ok`: it will be this one. */
  | { r: "deck"; n: number; l: Carte2[]; ok: boolean }
  | { r: "flotte"; n: number; a: "place" | "vise" | "feu" | "fuis" | "boit" | "doute"; l?: [number, number, boolean][]; o?: Manoeuvre | null; ok?: boolean }
  | { r: "demande"; n: number; e: Demande; q?: string }
  | { r: "porte"; n: number; v: "ouvre" | "ferme" }
  | { r: "vise"; n: number; q: string }
  | { r: "chasse"; n: number; q: string }
  /** Eight thousand points a second, one byte each. */
  | { r: "voix"; n: number; k: number; sur: number; d: string; /** Which take. */ prise?: number }
  /** How far, how fast (in lengths a second), and whether the finger is still there. */
  | { r: "bave"; n: number; x: number; v: number; b: boolean }
  | { r: "des"; n: number; a: "lance" | "stop"; g: boolean[] }
  | { r: "vingt"; n: number; a: "carte" | "reste" | "refile" }
  | { r: "tierce"; n: number; o: number; c: number }
  | { r: "case"; n: number; i: number }
  | { r: "attrape"; n: number; i: number; ms: number }
  | { r: "huitre"; n: number; l: number[]; c: boolean }
  | { r: "note"; n: number; i: number }
  | { r: "hanche"; n: number; d: -1 | 1 }
  /** Where the hot end is, and whether it is down. */
  | { r: "braise"; n: number; x: number; y: number; b: boolean }
  /** One breath. */
  | { r: "vent"; n: number }
  | { r: "pari"; n: number; a: "monte" | "menteur"; c: number; v: number }
  /** How much has been done, 1 for what is usually enough. */
  | { r: "rouleau"; n: number; p: number }
  /** How much of it is scratched, 0..1; `f`: all that matters is. */
  | { r: "gratte"; n: number; p: number; f?: true }
  | { r: "mouche"; n: number; ok: boolean }
  /** `b`: held. */
  | { r: "curseur"; n: number; x: number; y: number; b?: boolean }
  | { r: "gant"; n: number; a: "feinte" | "vol" | "tape" | "conteste" | "envoie" | "pare" }
  /** Is the finger in the circle, where the circle is, and how near the edge the finger is. */
  | { r: "colle"; n: number; la: boolean; x: number; y: number; d: number }
  /** How hard, 0..1. */
  | { r: "lance"; n: number; v: number }
  | { r: "nombre"; n: number; v: number }
  /** `m`: which module; `v`: which wire, key, station, or the seconds shown; `d`: how long it was held. */
  | { r: "bombe"; n: number; m: number; a: Geste | "purge"; v?: number; d?: number }
  /** `c`: which place. */
  | { r: "siege"; n: number; a: "vise" | "pose" | "monte" | "super"; c?: number; k?: Piege }
  /** A face, in pieces. */
  | { r: "photo"; n: number; k: number; sur: number; d: string; p?: number }
  /** Thirteen points of whoever is filmed, in thousandths of the height of the picture; -1: not seen. */
  | { r: "corps"; n: number; p: number[] }
  /** What the face in it was doing. */
  | { r: "pied"; n: number; x: number; s: 0 | 1; f: 0 | 1 }
  | { r: "bandes"; n: number; a: "touche" | "tourne" | "donne"; i: number }
  | { r: "mine"; n: number; v: number[]; o?: number[]; p?: number }
  /** The eye, or the ear: on its way (`pc`), open, or refused. */
  | { r: "voit"; n: number; ok?: boolean; pc?: number }
  /** A face: seen or not, where (in a mirror), how open the mouth, how closed the eyes, how wide the smile. */
  | { r: "visage"; n: number; la: boolean; x: number; y: number; o: number; c: number; s: number; /** Turned that way, eyebrows up, eyes wide. */ l?: number; b?: number; w?: number }
  | { r: "touche"; n: number; i: number; b: boolean }
  /** Which one has been pulled, and how well. */
  | { r: "pis"; n: number; i: 0 | 1; v: number }
  | { r: "marche"; n: number; b: boolean }
  | { r: "tourne"; n: number }
  /** Where the telephone points, in the room: its turn, its tilt; and whether something is held. */
  | { r: "oeil360"; n: number; c: number; p: number; b: boolean }
  | { r: "recre"; n: number; a: string; v?: number; x?: number; y?: number; s?: string }
  | { r: "logis"; n: number; a: string; c?: number; p?: number }
  /** From somebody among many. `l`: whom one gives to; `s`: what they want to be called. */
  | { r: "salle"; n: number; lieu?: LieuB; mode?: Mode; duree?: number; epice?: boolean; gages?: boolean; part?: true; deux?: true }
  | { r: "bande"; n: number; a: "vote" | "donne" | "nombre" | "pari" | "jette" | "tour" | "passe" | "pas" | "saute" | "tire" | "va" | "dit" | "nom"; v?: number; l?: number[]; s?: string }
  /** A picture of the room, in pieces: which one, how the telephone was held (nine numbers), how wide its lens is. */
  | { r: "vue360"; n: number; g: "coin" | "tour" | "bas"; i: number; k: number; sur: number; d: string; m: number[] }
  | { r: "torche"; n: number; x: number; y: number; b: boolean }
  | { r: "main"; n: number; s: Vu[] }
  /** How loud, and which note; 0: none. */
  | { r: "son"; n: number; v: number; f: number }
  | { r: "clip"; n: number; lien?: string; ote?: number }
  | { r: "gorgee"; n: number }
  | { r: "stop"; n: number }
  | { r: "toc"; n: number }
  /** A thumb that slides: how far (1: the height of the screen), and how fast in a second. */
  | { r: "pas"; n: number; d: number; v: number }
  | { r: "lache"; n: number }
  | { r: "cam"; n: number; i: number }
  | { r: "signale"; n: number; q: "qui" | "obj" | "por" | "lum" }
  | { r: "crevette"; n: number }
  | { r: "passe"; n: number }
  | { r: "capteurs"; n: number; ok: boolean }
  /** To the manor; or only: is there anything new over there? */
  | { r: "manoir"; n: number; d: DemandeC }
  | { r: "guette"; n: number }
  /** Down in the castle: for which prisoner, at which moment, and what. */
  | { r: "donjon"; n: number; q?: number; tour?: string; a: DitO }
  | { r: "train"; n: number; tour?: string; a: DitT }
  | { r: "taule"; n: number; a: DitTl }
  | { r: "seul"; n: number }
  | { r: "quitte"; n: number }
  /** `qui`: the same from one visit to the next, whatever the relay calls it. `v`: what it speaks. */
  | { r: "moi"; n: number; qui: string; v: number; look?: Look | null }
  /** Something else to wear, or another skin altogether; `f`: in front of the mirror no more. */
  | { r: "tronche"; n: number; a: "photo" | "mine" | "oui" | "non"; d?: string; k?: number; sur?: number; o?: number[] }
  | { r: "look"; n: number; look: Look; id?: Tete; f?: true }
  | { r: "place"; n: number; i: number }
  /** Still here, looking at view `n`. */
  | { r: "bat"; n: number }
  /** The screen goes dark. */
  | { r: "dort"; n: number };
/** What must arrive carries a number, in a series that starts again with the page. */
export type Suivi = { _m?: number; _s?: number; /** The oldest that is still waiting over there. */ _d?: number };
/** Never a name that an answer already uses: the bomb once lost its own letter that way, and heard nothing. */
type Cles<T> = T extends unknown ? keyof T : never;
type Aucune<T extends never> = T;
export type SansConflit = Aucune<Extract<keyof Suivi, Cles<Reponse>>>;
/** Pens, the same on both screens. The last one is the paper itself: it rubs out. */
export const ENCRES = ["#2b1230", "#ff5d8f", "#ff9f1c", "#ffd23f", "#2ec4a6", "#3a86ff", "#8d5a3b", "#fffaf0"];
