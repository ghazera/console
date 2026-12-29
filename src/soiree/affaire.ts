// A case, by the rules everybody knows: three cards in an envelope, the others dealt round the table and a few left face down in the house. You go into a room, you name somebody and something, and whoever holds one of the three shows it, to you alone. No drawing here.
import { abs, floor, min, pick, random, shuffle } from "./pinceau.ts";
import type { Mode } from "./textes";

export type Poil = "noir" | "roux" | "gris";
export type Sol = "carrelage" | "parquet" | "pierre";
export type Plaie = "tranche" | "perce" | "ecrase";
export type Acc = "lunettes" | "gants" | "foulard";
export type Suspect = "veuve" | "chirurgien" | "pharmacienne" | "boucher" | "comtesse" | "violoniste" | "heritier" | "garde" | "cuisiniere" | "notaire" | "jardinier" | "medium";
export type Piece = "cuisine" | "bains" | "buanderie" | "froide" | "biblio" | "salon" | "chambre" | "manger" | "cave" | "serre" | "garage" | "chapelle";
export type Arme = "hachoir" | "rasoir" | "tronconneuse" | "scie" | "pic" | "crochet" | "perceuse" | "cloueuse" | "masse" | "fer" | "broyeur" | "moulin";
export type Trait = "poil" | "taille" | "acc";

/** They always look the same: only the crime changes. */
export const SUSPECTS: Record<Suspect, { poil: Poil; grand: boolean; acc: Acc }> = {
  veuve: { poil: "noir", grand: false, acc: "foulard" }, chirurgien: { poil: "noir", grand: true, acc: "gants" }, pharmacienne: { poil: "noir", grand: false, acc: "lunettes" }, boucher: { poil: "noir", grand: true, acc: "gants" },
  comtesse: { poil: "roux", grand: true, acc: "foulard" }, violoniste: { poil: "roux", grand: false, acc: "gants" }, heritier: { poil: "roux", grand: true, acc: "lunettes" }, garde: { poil: "roux", grand: false, acc: "foulard" },
  cuisiniere: { poil: "gris", grand: false, acc: "gants" }, notaire: { poil: "gris", grand: false, acc: "lunettes" }, jardinier: { poil: "gris", grand: true, acc: "foulard" }, medium: { poil: "gris", grand: true, acc: "lunettes" },
};
export const PIECES: Record<Piece, Sol> = { cuisine: "carrelage", bains: "carrelage", buanderie: "carrelage", froide: "carrelage", biblio: "parquet", salon: "parquet", chambre: "parquet", manger: "parquet", cave: "pierre", serre: "pierre", garage: "pierre", chapelle: "pierre" };
/** What it does to somebody, and whether it is heard two rooms away. */
export const ARMES: Record<Arme, { m: Plaie; bruit: boolean }> = {
  hachoir: { m: "tranche", bruit: false }, rasoir: { m: "tranche", bruit: false }, tronconneuse: { m: "tranche", bruit: true }, scie: { m: "tranche", bruit: true },
  pic: { m: "perce", bruit: false }, crochet: { m: "perce", bruit: false }, perceuse: { m: "perce", bruit: true }, cloueuse: { m: "perce", bruit: true },
  masse: { m: "ecrase", bruit: false }, fer: { m: "ecrase", bruit: false }, broyeur: { m: "ecrase", bruit: true }, moulin: { m: "ecrase", bruit: true },
};
/** "s0".."s5": who; "p0".."p8": where; "o0".."o5": with what. */
export type Carte = string;
export type Hyp = [qui: number, ou: number, quoi: number];
export const LISTES = ["s", "p", "o"] as const, NOMBRE = { s: 6, p: 9, o: 6 } as const;
export const cartesDe = (h: Hyp): Carte[] => h.map((x, i) => LISTES[i] + x);
export const TOUTES: Carte[] = LISTES.flatMap((l) => Array.from({ length: NOMBRE[l] }, (_, i) => l + i));
/** The stories: always the same host, never the same evening. */
export const RECITS = ["chantage", "testament", "masques", "fiancailles", "chasse", "seance", "encheres", "recital", "anniversaire", "orage"] as const;
export type Recit = (typeof RECITS)[number];
/** Seats, clockwise: the two of you, Marcel; and, when you play together, the butler, who holds cards and never asks anything. */
export const MARCEL = 2, MAJORDOME = 3;
export interface Affaire {
  no: number; mode: Mode; duel: boolean; recit: Recit;
  gens: Suspect[]; trucs: Arme[]; /** Nine of them, three by three; the corners are linked, across. */ pieces: Piece[];
  /** In the envelope. */ vrai: Hyp; motif: number;
  mains: Carte[][]; cachees: { p: number; c: Carte }[];
  /** Two who did nothing, and will not see the end. */ morts: number[];
  /** Where everybody and everything starts. */ la: number[]; objets: number[];
}
export const PASSAGE: Record<number, number> = { 0: 8, 8: 0, 2: 6, 6: 2 };
export const TOURS = 7;
const suite = (n: number) => Array.from({ length: n }, (_, i) => i), moinsVus = <T extends string>(_: string, l: readonly T[], n: number) => shuffle(l).slice(0, n);
export const ecart = (a: number, b: number) => abs((a % 3) - (b % 3)) + abs(floor(a / 3) - floor(b / 3));
/** Two dice; a one is a magnifying glass, and something happens. */
export const lance = (): [number, number] => [1 + floor(random() * 6), 1 + floor(random() * 6)];
export const portee = ([a, b]: readonly number[]) => (a + b < 5 ? 1 : a + b < 9 ? 2 : 3);
/** Rooms within reach. One does not ask twice from the same room, unless one was dragged there. */
export const atteint = (de: number, n: number) => suite(9).filter((p) => p !== de && ecart(p, de) <= n);

/** `moins`: the least seen come first. */
export function affaire(mode: Mode, no: number, duel: boolean, moins: <T extends string>(nom: string, l: readonly T[], n: number) => T[] = moinsVus): Affaire {
  const gens = shuffle(moins("gens", Object.keys(SUSPECTS) as Suspect[], 6)), trucs = shuffle(moins("trucs", Object.keys(ARMES) as Arme[], 6)), T = Object.keys(PIECES) as Piece[];
  // Stone floors belong downstairs.
  const pieces = [...shuffle(moins("pieces", T.filter((p) => PIECES[p] !== "pierre"), 6)), ...shuffle(moins("pieces", T.filter((p) => PIECES[p] === "pierre"), 3))];
  const vrai: Hyp = [floor(random() * 6), floor(random() * 9), floor(random() * 6)], dedans = cartesDe(vrai);
  for (;;) {
    const tas = shuffle(TOUTES.filter((c) => !dedans.includes(c))), mains = (duel ? [5, 5, 4] : [3, 3, 5, 4]).map((n) => tas.splice(0, n)), ou = shuffle(suite(9)), cachees = tas.map((c, i) => ({ p: ou[i], c }));
    // Nobody gets nothing but rooms, and there is more than one kind of thing to find.
    if (mains.some((m) => new Set(m.map((c) => c[0])).size < 2) || new Set(cachees.map((c) => c.c[0])).size < 2) continue;
    return { no, mode, duel, recit: moins("recits", RECITS, 1)[0], gens, trucs, pieces, vrai, motif: floor(random() * 3), mains, cachees, morts: shuffle(suite(6).filter((s) => s !== vrai[0])).slice(0, 2), la: shuffle(suite(9)).slice(0, 6), objets: shuffle(suite(9)).slice(0, 6) };
  }
}
/** Round the table from the left of whoever asks: the first who holds one of the three must show one. `passes`: those who could not. */
export function repond(a: Affaire, qui: number, h: Hyp): { passes: number[]; qui: number; cartes: Carte[] } {
  const l = cartesDe(h), n = a.mains.length, passes: number[] = [];
  for (let k = 1; k < n; k++) {
    const s = (qui + k) % n; if (!a.duel && s < 2 && qui < 2) continue;
    const cartes = a.mains[s].filter((c) => l.includes(c)); if (cartes.length) return { passes, qui: s, cartes }; passes.push(s);
  }
  return { passes, qui: -1, cartes: [] };
}
/** What somebody can work out: for every card, where it may still be. A seat, the house (`n`), or the envelope (`n + 1`). */
export class Carnet {
  lieux = new Map<Carte, Set<number>>(); private un: { s: number; l: Carte[] }[] = []; private n: number; private tailles: number[]; a: Affaire;
  constructor(a: Affaire, moi: readonly number[]) {
    (this.a = a), (this.n = a.mains.length), (this.tailles = [...a.mains.map((m) => m.length), a.cachees.length]);
    for (const c of TOUTES) this.lieux.set(c, new Set(suite(this.n + 2).filter((x) => !moi.includes(x))));
    for (const s of moi) for (const c of a.mains[s]) this.lieux.set(c, new Set([s]));
    this.deduit();
  }
  /** Seen with one's own eyes. */
  vu(c: Carte, ou: number) { this.lieux.set(c, new Set([ou])), this.deduit(); }
  /** Not in the envelope, wherever it is. */
  hors(c: Carte) { const q = this.lieux.get(c)!; q.size > 1 && q.delete(this.n + 1), this.deduit(); }
  /** One of these, in the envelope. */
  parmi(l: readonly Carte[]) { for (const c of TOUTES) if (c[0] === l[0][0] && !l.includes(c)) this.hors(c); }
  /** What everybody saw of an answer. */
  entend(r: { passes: number[]; qui: number }, h: Hyp) { const l = cartesDe(h); for (const s of r.passes) for (const c of l) this.lieux.get(c)!.size > 1 && this.lieux.get(c)!.delete(s); if (r.qui >= 0) this.un.push({ s: r.qui, l }); this.deduit(); }
  private deduit() {
    const E = this.n + 1; let encore = true; const fixe = (c: Carte, x: number) => { const q = this.lieux.get(c)!; if (q.size > 1 && q.has(x)) this.lieux.set(c, new Set([x])), (encore = true); }, ote = (c: Carte, x: number) => { const q = this.lieux.get(c)!; if (q.size > 1 && q.delete(x)) encore = true; };
    while (encore) {
      encore = false;
      for (const l of LISTES) { const q = TOUTES.filter((c) => c[0] === l), sur = q.find((c) => this.lieux.get(c)!.size === 1 && this.lieux.get(c)!.has(E)); if (sur) q.forEach((c) => c !== sur && ote(c, E)); else { const p = q.filter((c) => this.lieux.get(c)!.has(E)); p.length === 1 && fixe(p[0], E); } }
      this.tailles.forEach((k, s) => { const p = TOUTES.filter((c) => this.lieux.get(c)!.has(s)), sur = p.filter((c) => this.lieux.get(c)!.size === 1); if (sur.length === k && p.length > k) p.forEach((c) => !sur.includes(c) && ote(c, s)); else if (p.length === k && sur.length < k) p.forEach((c) => fixe(c, s)); });
      for (const { s, l } of this.un) { const p = l.filter((c) => this.lieux.get(c)!.has(s)); p.length === 1 && fixe(p[0], s); }
    }
  }
  /** What the envelope may still hold. */
  reste(l: "s" | "p" | "o") { return TOUTES.filter((c) => c[0] === l && this.lieux.get(c)!.has(this.n + 1)); }
  get sur(): Hyp | null { const r = LISTES.map((l) => this.reste(l)); return r.every((q) => q.length === 1) ? (r.map(([c]) => +c[1]) as Hyp) : null; }
  get flou() { return LISTES.reduce((a, l) => a * this.reste(l).length, 1); }
}
/** Marcel, or anybody who thinks: which room, and what to ask there. */
export function songe(k: Carnet, ou: readonly number[], fouilles: ReadonlySet<number>, moi: readonly number[]): { p: number; h: (p: number) => Hyp } {
  const R = LISTES.map((l) => k.reste(l)), note = (p: number) => (R[1].includes(`p${p}`) ? 2 : 0) + (fouilles.has(p) ? 0 : 1.2) + random();
  const p = ou.map((x) => [x, note(x)] as const).sort((x, y) => y[1] - x[1])[0][0], mienne = (l: "s" | "o") => moi.flatMap((s) => k.a.mains[s]).filter((c) => c[0] === l);
  // Once the name is known, one asks with one's own card, to learn about the rest.
  const choix = (i: 0 | 2) => { const l = LISTES[i] as "s" | "o", autre = R[i ? 0 : 2].length; return +(R[i].length === 1 && autre > 1 && mienne(l).length ? pick(mienne(l)) : pick(R[i]))[1]; };
  return { p, h: (x) => [choix(0), x, choix(2)] };
}
/** The best guess there is, once the clock has struck. */
export const devine = (k: Carnet): Hyp => LISTES.map((l) => +pick(k.reste(l))[1]) as Hyp;
/** The card that gives the least away: the one already shown to that person, if there is one. */
export const montree = (cartes: readonly Carte[], deja: readonly Carte[]): Carte => cartes.find((c) => deja.includes(c)) ?? pick(cartes);
/** The right one, and enough others to be of some use without giving it away. */
export const parmi = (a: Affaire, i: 0 | 1 | 2, n = 3): Carte[] => { const l = LISTES[i], v = a.vrai[i]; return shuffle([v, ...shuffle(suite(NOMBRE[l]).filter((x) => x !== v)).slice(0, n - 1)]).map((x) => l + x); };
/** Something that is not in the envelope, and that they do not know yet if possible. */
export function innocente(a: Affaire, connues: ReadonlySet<Carte>, l?: "s" | "p" | "o"): Carte | null {
  const dedans = cartesDe(a.vrai), q = TOUTES.filter((c) => !dedans.includes(c) && (!l || c[0] === l)), neuves = q.filter((c) => !connues.has(c)); return neuves.length ? pick(neuves) : null;
}
export const heure = (tour: number) => min(24, 17 + tour);
