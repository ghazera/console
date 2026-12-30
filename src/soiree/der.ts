// La Der: a hand to get rid of, four colours, and a flamingo who hides cards under his hat. The rules, nothing else.
import type { Place } from "./cartouches";
import { floor, max, min, pick, random, shuffle } from "./pinceau";

export type Robe = 0 | 1 | 2 | 3;
export type Genre = "n" | "plus" | "sieste" | "retour" | "tournee" | "tape" | "joker" | "cuite" | "echange";
/** `c`: its colour, or -1 when it has all of them; `n`: how full the glass is, on ordinary ones. */
export interface CarteD { id: number; c: Robe | -1; k: Genre; n: number }
export interface Der {
  mains: [CarteD[], CarteD[], CarteD[]];
  pioche: CarteD[];
  pot: CarteD[];
  couleur: Robe;
  sens: 1 | -1;
  tour: Place;
  /** What has been piled up, and waits for somebody. */
  dette: number;
  /** Has said it. */
  dit: [boolean, boolean, boolean];
  /** Just drawn, and may still be played. */
  tiree: number;
  roi: Place | -1;
}
/** What one card has done to the table. */
export type Suite = { k: Genre; de: Place; dort?: Place; fini?: boolean };
export const FAMILLES: Robe[] = [0, 1, 2, 3], MAIN = 6;
export const NOMS_FAMILLES = ["Rose", "Or", "Menthe", "Nuit"] as const;

export function paquet(): CarteD[] {
  const l: Omit<CarteD, "id">[] = [];
  for (const c of FAMILLES) {
    for (let n = 1; n <= 7; n++) l.push({ c, k: "n", n }, { c, k: "n", n });
    for (const k of ["plus", "plus", "sieste", "sieste", "retour", "retour", "tournee", "tape"] as const) l.push({ c, k, n: 0 });
  }
  for (const [k, n] of [["joker", 4], ["cuite", 3], ["echange", 3]] as const) for (let i = 0; i < n; i++) l.push({ c: -1, k, n: 0 });
  return l.map((x, id) => ({ ...x, id }));
}
export function donne(premier: Place, cartes = shuffle(paquet()), chacun = MAIN): Der {
  const mains: Der["mains"] = [[], [], []];
  for (let i = 0; i < chacun; i++) for (const m of mains) m.push(cartes.pop()!);
  // The first one on the table is an ordinary one: nobody is hit before having played.
  const i = cartes.findIndex((c) => c.k === "n"), [d] = cartes.splice(i, 1);
  return { mains, pioche: cartes, pot: [d], couleur: d.c as Robe, sens: 1, tour: premier, dette: 0, dit: [false, false, false], tiree: -1, roi: -1 };
}
export const dessus = (t: Der) => t.pot[t.pot.length - 1];
export const suivant = (t: Der, p: Place = t.tour) => ((p + t.sens + 3) % 3) as Place;
const dur = (k: Genre) => (k === "plus" ? 2 : k === "cuite" ? 4 : 0);
/** May it be put down now? On something that hurts, only something that hurts. */
export function jouable(t: Der, c: CarteD): boolean {
  if (t.dette) return dur(c.k) > 0;
  if (t.tiree >= 0 && c.id !== t.tiree) return false;
  const d = dessus(t);
  return c.c < 0 || c.c === t.couleur || (c.k === d.k && (c.k !== "n" || c.n === d.n));
}
export const jouables = (t: Der, p: Place) => t.mains[p].filter((c) => jouable(t, c));
/** From the pile to a hand; the pot is shuffled again when there is nothing left. */
export function pioche(t: Der, p: Place, n = 1): CarteD[] {
  const out: CarteD[] = [];
  for (let i = 0; i < n; i++) {
    if (!t.pioche.length) t.pioche = shuffle(t.pot.splice(0, max(0, t.pot.length - 1)));
    const c = t.pioche.pop();
    if (!c) break;
    t.mains[p].push(c), out.push(c);
  }
  if (t.mains[p].length > 1) t.dit[p] = false;
  return out;
}
export const passe = (t: Der) => void ((t.tour = suivant(t)), (t.tiree = -1));
/** Puts it down. `f`: the colour asked for; `q`: with whom hands are swapped. Null: not allowed. */
export function joue(t: Der, p: Place, id: number, f?: Robe, q?: Place): Suite | null {
  const i = t.mains[p].findIndex((c) => c.id === id), c = t.mains[p][i];
  if (!c || p !== t.tour || t.roi >= 0 || !jouable(t, c)) return null;
  t.mains[p].splice(i, 1), t.pot.push(c), (t.tiree = -1);
  t.couleur = c.c >= 0 ? (c.c as Robe) : FAMILLES.includes(f as Robe) ? (f as Robe) : aime(t.mains[p]);
  t.dette += dur(c.k);
  const s: Suite = { k: c.k, de: p };
  if (!t.mains[p].length) return (t.roi = p), { ...s, fini: true };
  if (c.k === "retour") t.sens = t.sens > 0 ? -1 : 1;
  if (c.k === "tournee") {
    // Everybody gives everything to the next one.
    const m = [...t.mains] as Der["mains"];
    for (const x of [0, 1, 2] as Place[]) t.mains[suivant(t, x)] = m[x];
    t.dit = [false, false, false];
  }
  if (c.k === "echange") {
    const v = q !== undefined && q !== p && [0, 1, 2].includes(q) ? q : maigre(t, p), a = t.mains[p];
    t.mains[p] = t.mains[v], (t.mains[v] = a), (t.dit[p] = t.dit[v] = false);
  }
  t.tour = suivant(t);
  if (c.k === "sieste") (s.dort = t.tour), (t.tour = suivant(t));
  return s;
}
/** Takes what was piled up, one way or the other. */
export function encaisse(t: Der, boit: boolean): number {
  const n = t.dette, p = t.tour;
  if (!boit) pioche(t, p, n);
  return (t.dette = 0), passe(t), n;
}
/** Down to one card, and has kept quiet about it. */
export const muet = (t: Der, p: Place) => t.mains[p].length === 1 && !t.dit[p];
/** The colour one has the most of. */
export function aime(m: CarteD[]): Robe {
  const n = [0, 0, 0, 0];
  for (const c of m) if (c.c >= 0) n[c.c] += 1 + random() * 0.1;
  return n.indexOf(max(...n)) as Robe;
}
/** Of the others, who has the fewest cards. */
export const maigre = (t: Der, p: Place): Place => ([0, 1, 2] as Place[]).filter((x) => x !== p).sort((a, b) => t.mains[a].length - t.mains[b].length || random() - 0.5)[0];
/** What is still held, in sips: one for two cards. */
export const ardoise = (t: Der, p: Place, fois = 1) => min(6, max(1, floor((t.mains[p].length + 1) / 2)) * fois);

export type Idee = { a: "joue"; id: number; f: Robe; q?: Place } | { a: "pioche" } | { a: "boit" };
/** What Marcel does. `niveau`: 0 kind .. 2 not. */
export function pense(t: Der, p: Place, niveau: number, peutBoire = true): Idee {
  const l = jouables(t, p), m = t.mains[p];
  if (!l.length) return t.dette && peutBoire && (t.dette > 2 || random() < 0.4) ? { a: "boit" } : { a: "pioche" };
  const proche = min(...([0, 1, 2] as Place[]).filter((x) => x !== p).map((x) => t.mains[x].length)), c = random() < 0.28 - niveau * 0.12 ? pick(l) : [...l].sort((a, b) => valeur(b) - valeur(a))[0];
  function valeur(x: CarteD) {
    const serre = proche <= 2 ? 3 : 0;
    if (x.k === "n") return 4 + m.filter((y) => y.c === x.c).length * 0.4;
    if (x.k === "echange") return m.length - proche > 2 ? 9 : m.length <= 2 ? -5 : 0;
    if (x.k === "tournee") return m.length > t.mains[suivant(t, suivant(t, p))].length + 1 ? 7 : -2;
    if (x.k === "joker") return 1 + serre * 0.3;
    return (x.k === "cuite" ? 2 : 4.5) + serre + (t.mains[suivant(t, p)].length <= 2 ? 3 : 0);
  }
  return { a: "joue", id: c.id, f: aime(m.filter((x) => x !== c)), ...(c.k === "echange" ? { q: maigre(t, p) } : {}) };
}
