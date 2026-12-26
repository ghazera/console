// What the wall asks a phone to show, and what the phone answers. A phone decides nothing.
import type { Mode, Ronde, Tete } from "./textes";

export interface Bouteille {
  couleur: "rouge" | "jaune" | "bleue" | "verte";
  forme: "ronde" | "longue" | "carrée";
  signe: "lune" | "étoile" | "cactus" | "moustache" | "poisson" | "cœur";
}
export type Vue =
  | { t: "attente"; mot: string }
  | { t: "tete"; prises: Tete[]; moi?: Tete }
  | { t: "reglages"; mode: Mode; duree: number; epice: boolean; prets: boolean[]; moi: number }
  | { t: "pret"; ronde: Ronde; titre: string; regle: string; fait?: boolean }
  | { t: "choix"; dit: string; options: string[]; pris?: number; tetes?: Tete[]; oui?: boolean }
  | { t: "penche"; cote: "gauche" | "droite" }
  | { t: "calme"; mot: string }
  | { t: "carte"; mot: string; reste: number }
  | { t: "dessin"; mot: string; part: "haut" | "bas" | "tout"; reste: number }
  | { t: "ecrit"; dit: string }
  | { t: "pouce" }
  | { t: "bouteilles"; rang: Bouteille[]; tour: string; reste: number }
  | { t: "secoue"; reste: number }
  | { t: "livre"; regles: string[]; tour: string; reste: number }
  | { t: "camp"; camp: string; parle: boolean; reste: number }
  | { t: "peine"; mot: string; non: string }
  | { t: "trinque"; non: string }
  | { t: "mur"; mot: string; ok?: string; non?: string }
  | { t: "fin"; image: boolean };
/** From the wall: a view to show from now on, or a sign that lasts a moment. */
export type Ordre = { v: Vue; n: number; qui?: Tete; ton: Mode } | { signe: "oui" | "non" | "toc" } | { image: string; k: number; sur: number };
/** From a phone: `n` is the view it answers. */
export type Reponse =
  | { r: "ok"; n: number }
  | { r: "choix"; n: number; i: number }
  | { r: "tete"; n: number; id: Tete }
  | { r: "regle"; n: number; mode?: Mode; duree?: number; epice?: boolean; pret?: boolean }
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
  | { r: "peine"; n: number; oui: boolean }
  | { r: "toc"; n: number }
  | { r: "passe"; n: number }
  | { r: "capteurs"; n: number; ok: boolean }
  | { r: "quitte"; n: number };
/** Pens, the same on both screens. The last one is the paper itself: it rubs out. */
export const ENCRES = ["#2b1230", "#ff5d8f", "#ff9f1c", "#ffd23f", "#2ec4a6", "#3a86ff", "#8d5a3b", "#fffaf0"];
