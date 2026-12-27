// Cards and teeth, without a picture: who holds what, what is claimed, and what Marcel makes of it.
import type { Place } from "./cartouches";

export type Carte = "crevette" | "slip" | "moustache" | "joker";
export const COULEURS = ["crevette", "slip", "moustache"] as const;
export type Couleur = (typeof COULEURS)[number];
export const NOMS_CARTES: Record<Carte, [string, string]> = { crevette: ["crevette", "crevettes"], slip: ["slip", "slips"], moustache: ["moustache", "moustaches"], joker: ["joker", "jokers"] };
/** Six of each, and two that are worth anything. */
const PAQUET: Carte[] = [...COULEURS.flatMap((c) => Array<Carte>(6).fill(c)), "joker", "joker"];
export const MAIN = 5, DENTS = 4;
type Hasard = () => number;
export interface Tapis {
  vies: number[];
  mains: Carte[][];
  table: Couleur;
  tour: Place;
  /** The last cards that were put down, and by whom. */
  pose: { qui: Place; cartes: Carte[] } | null;
  /** How many lie under them. */
  tas: number;
  /** Pressed already; and the one that is not asleep. */
  dents: boolean[];
  mauvaise: number;
}
const ORDRE: Place[] = [0, 2, 1];
export const vivants = (t: Tapis) => ([0, 1, 2] as Place[]).filter((p) => t.vies[p] > 0);
export const vraie = (t: Tapis, c: Carte) => c === "joker" || c === t.table;
export const tapis = (vies: number, tour: Place, h: Hasard = Math.random): Tapis => ({ vies: [vies, vies, vies], mains: [[], [], []], table: "crevette", tour, pose: null, tas: 0, ...dentier(h) });
export const dentier = (h: Hasard = Math.random) => ({ dents: Array<boolean>(DENTS).fill(false), mauvaise: Math.floor(h() * DENTS) });
export function distribue(t: Tapis, h: Hasard = Math.random) {
  const l = [...PAQUET];
  for (let i = l.length - 1; i > 0; i--) {
    const k = Math.floor(h() * (i + 1));
    [l[i], l[k]] = [l[k], l[i]];
  }
  t.mains = [0, 1, 2].map((p) => (t.vies[p] ? l.splice(0, MAIN).sort() : []));
  t.table = COULEURS[Math.floor(h() * 3)];
  t.pose = null;
  t.tas = 0;
  if (!t.vies[t.tour]) t.tour = apres(t, t.tour) ?? vivants(t)[0];
}
/** The next one who still holds something. */
export function apres(t: Tapis, p: Place): Place | null {
  for (let k = 1; k <= 3; k++) {
    const q = ORDRE[(ORDRE.indexOf(p) + k) % 3];
    if (q !== p && t.vies[q] && t.mains[q].length) return q;
  }
  return null;
}
/** Nobody else holds anything: the last claim cannot be let go. */
export const doit = (t: Tapis) => !!t.pose && apres(t, t.tour) === null;
export function pose(t: Tapis, quoi: number[]): boolean {
  const main = t.mains[t.tour], l = [...new Set(quoi)].filter((i) => main[i]);
  if (!l.length || l.length > 3 || l.length !== quoi.length || doit(t)) return false;
  t.tas += t.pose?.cartes.length ?? 0;
  t.pose = { qui: t.tour, cartes: l.map((i) => main[i]) };
  t.mains[t.tour] = main.filter((_, i) => !l.includes(i));
  t.tour = apres(t, t.tour) ?? t.pose.qui;
  return true;
}
/** Somebody cries out. Who was wrong, and how many teeth it costs. */
export function accuse(t: Tapis, p: Place): { ment: boolean; perd: Place; n: number } | null {
  if (!t.pose || t.pose.qui === p) return null;
  const ment = t.pose.cartes.some((c) => !vraie(t, c)), perd = ment ? t.pose.qui : p;
  return { ment, perd, n: t.pose.cartes.length };
}
/** True: it bites. The next one gets a crocodile who has rested. */
export function presse(t: Tapis, i: number, p: Place, h: Hasard = Math.random): boolean | null {
  if (t.dents[i] !== false) return null;
  t.dents[i] = true;
  if (i !== t.mauvaise) return false;
  t.vies[p]--;
  Object.assign(t, dentier(h));
  return true;
}
/** `ivre`: 0..1. He lies more, and he believes less. */
export function flaire(t: Tapis, p: Place, ivre: number, h: Hasard = Math.random): { a: "accuse" } | { a: "pose"; c: number[] } {
  const main = t.mains[p], bonnes = main.map((c, i) => (vraie(t, c) ? i : -1)).filter((i) => i >= 0), autres = main.map((c, i) => (vraie(t, c) ? -1 : i)).filter((i) => i >= 0);
  if (doit(t)) return { a: "accuse" };
  if (t.pose) {
    // Eight good ones in the whole pack: those he holds, nobody else does.
    const n = t.pose.cartes.length, doute = 0.1 + 0.13 * bonnes.length + 0.17 * (n - 1) + 0.05 * t.tas + 0.2 * ivre * h();
    if (h() < doute) return { a: "accuse" };
  }
  if (bonnes.length && h() > 0.18 + 0.3 * ivre) return { a: "pose", c: bonnes.slice(0, 1 + Math.floor(h() * Math.min(3, bonnes.length))) };
  const l = autres.length ? autres : bonnes;
  return { a: "pose", c: l.slice(0, 1 + (h() < 0.3 && l.length > 1 ? 1 : 0)) };
}
