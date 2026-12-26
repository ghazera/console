// What the wall asks a phone to show, and what the phone answers. A phone decides nothing.
import type { Clip } from "./clips";
import type { Geste, Journal, Module } from "./engin";
import type { Piege } from "./siege";
import type { Vu } from "./signes";
import type { Mode, Ronde, Tete } from "./textes";

/** Against Marcel, against each other, or a little of both. */
export type Camp = "marcel" | "melange" | "duel";

export interface Bouteille {
  couleur: "rouge" | "jaune" | "bleue" | "verte";
  forme: "ronde" | "longue" | "carrée";
  signe: "lune" | "étoile" | "cactus" | "moustache" | "poisson" | "cœur";
}
/** What the colonel may ask of a telephone. */
export type Consigne = "secoue" | "statue" | "retourne" | "debout" | "coups" | "rien" | "feuille" | "roule" | "tourne" | "boulettes" | "chips";
export type Vue =
  | { t: "attente"; mot: string }
  | { t: "tete"; prises: Tete[]; moi?: Tete }
  | { t: "reglages"; mode: Mode; duree: number; epice: boolean; camp?: Camp; prets: boolean[]; moi: number; clips?: Clip[] }
  | { t: "pret"; ronde: Ronde; titre: string; regle: string; enjeu: string; fait?: boolean }
  | { t: "choix"; dit: string; options: string[]; pris?: number; tetes?: Tete[]; oui?: boolean }
  | { t: "penche"; cote: "gauche" | "droite" }
  | { t: "calme"; mot: string; non?: string }
  /** `seul`: nothing to answer, only to do. */
  | { t: "carte"; mot: string; reste: number; dit?: string; seul?: true }
  | { t: "prout" }
  | { t: "grille"; trouve: boolean[]; vus: number[]; actif: boolean }
  /** A maze: for each cell, 1 if one may go right, 2 if one may go down, 3 for both. */
  | { t: "plan"; l: number; murs: string; ici: number; but: number; trous: number[]; papier: boolean; reste: number }
  | { t: "fleches"; reste: number }
  | { t: "danse" }
  | { t: "nombre"; dit: string; max: number; unite: string }
  | { t: "photo"; dit: string }
  | { t: "tampon"; actif: boolean; dit: string }
  /** The bomb in your hands. `gaz`: seconds before the valve gives way, and how many it had. */
  | { t: "bombe"; modules: Module[]; fait: boolean[]; fautes: number; gaz?: [number, number]; reste: number }
  | { t: "journal"; journal: Journal; reste: number }
  /** The picnic. `postes`: what stands where, and its level; `sup`: seconds before the great idea is ready again. */
  | { t: "siege"; camp: 0 | 1; postes: ([Piege, number] | null)[]; sous: number; assiettes: number; vague: number; sup: number }
  /** It looks at you. Nothing leaves the telephone but a few numbers. */
  | { t: "oeil"; quoi: "visage" | "mains"; dit: string }
  /** It listens. `actif`: it is your turn; `cale`: what is just loud enough. */
  | { t: "micro"; jeu: "moteur" | "note" | "cri"; dit: string; actif: boolean; cale?: number }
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
  /** An order. `n`: how many times; `s`: in how many seconds; `moi`: it is in your hands. */
  | { t: "ordre"; k: Consigne; n: number; s: number; moi: boolean }
  | { t: "levier"; tire?: boolean }
  | { t: "lance" }
  | { t: "dessin"; mot: string; part: "haut" | "bas" | "tout"; reste: number }
  | { t: "ecrit"; dit: string }
  | { t: "pouce" }
  | { t: "bouteilles"; rang: Bouteille[]; tour: string; reste: number }
  | { t: "secoue"; reste: number }
  | { t: "livre"; regles: string[]; tour: string; reste: number }
  | { t: "camp"; camp: string; parle: boolean; reste: number }
  /** One tap, one sip. */
  | { t: "gorgees"; mode: Mode; n: number; bu: number; non: string }
  | { t: "stop" }
  | { t: "trinque"; non: string }
  | { t: "mur"; mot: string; ok?: string; non?: string }
  | { t: "fin"; image: boolean };
/** From the wall: a view to show from now on, or a sign that lasts a moment. */
export type Ordre = { v: Vue; n: number; qui?: Tete; ton: Mode } | { signe: "oui" | "non" | "toc" } | { image: string; k: number; sur: number } | { prepare: ("visage" | "mains")[] };
/** From a phone: `n` is the view it answers. */
export type Reponse =
  | { r: "ok"; n: number }
  | { r: "choix"; n: number; i: number }
  | { r: "tete"; n: number; id: Tete }
  | { r: "regle"; n: number; mode?: Mode; duree?: number; epice?: boolean; camp?: Camp; pret?: boolean }
  | { r: "penche"; n: number; y: number }
  | { r: "bouge"; n: number; e: number }
  | { r: "carte"; n: number; ok: boolean }
  /** A stroke, in thousandths of the page: colour, width, then x, y, x, y… `f`: it is finished. */
  | { r: "trait"; n: number; c: number; w: number; p: number[]; f: boolean }
  | { r: "efface"; n: number }
  | { r: "ecrit"; n: number; mot: string }
  | { r: "pouce"; n: number; bas: boolean }
  | { r: "verse"; n: number; i: number }
  | { r: "secoue"; n: number }
  | { r: "prout"; n: number }
  | { r: "va"; n: number; d: number }
  /** Which way, in radians. */
  | { r: "saute"; n: number; a: number }
  | { r: "tire"; n: number; h: number; x: number; y: number }
  /** Turned by `d`; held or not. */
  | { r: "broche"; n: number; d: number; p: boolean }
  | { r: "ordre"; n: number; ok: boolean }
  | { r: "levier"; n: number }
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
  | { r: "photo"; n: number; k: number; sur: number; d: string }
  /** The eye, or the ear: on its way (`pc`), open, or refused. */
  | { r: "voit"; n: number; ok?: boolean; pc?: number }
  /** A face: seen or not, where (in a mirror), how open the mouth, how closed the eyes, how wide the smile. */
  | { r: "visage"; n: number; la: boolean; x: number; y: number; o: number; c: number; s: number }
  | { r: "main"; n: number; s: Vu[] }
  /** How loud, and which note; 0: none. */
  | { r: "son"; n: number; v: number; f: number }
  | { r: "clip"; n: number; lien?: string; ote?: number }
  | { r: "gorgee"; n: number }
  | { r: "stop"; n: number }
  | { r: "toc"; n: number }
  | { r: "passe"; n: number }
  | { r: "capteurs"; n: number; ok: boolean }
  | { r: "quitte"; n: number };
/** Pens, the same on both screens. The last one is the paper itself: it rubs out. */
export const ENCRES = ["#2b1230", "#ff5d8f", "#ff9f1c", "#ffd23f", "#2ec4a6", "#3a86ff", "#8d5a3b", "#fffaf0"];
