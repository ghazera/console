// A case: who emptied it, where, with what. The truth first, then what everybody says about it, and a solver that makes sure there is only one answer. No drawing here.
import { abs, floor, pick, random, shuffle } from "./pinceau.ts";
import type { Mode } from "./textes";

export type Peau = "plume" | "poil" | "lisse";
export type Sol = "carrelage" | "parquet" | "tapis";
export type Matiere = "metal" | "plastique" | "mou";
export type Porte = "haut" | "echarpe" | "monocle";
export type Bete = "autruche" | "paon" | "corbeau" | "caille" | "girafe" | "elan" | "blaireau" | "taupe" | "morse" | "rhino" | "escargot" | "cameleon";
export type Piece = "cuisine" | "bains" | "buanderie" | "veranda" | "biblio" | "billard" | "musique" | "armes" | "salon" | "chambre" | "bureau" | "boudoir";
export type Truc = "entonnoir" | "arrosoir" | "louche" | "trompette" | "perceuse" | "ventilateur" | "paille" | "pistolet" | "tuyau" | "poire" | "aspirateur" | "seche" | "casque" | "eponge" | "botte" | "chaussette" | "cornemuse" | "soufflet";
export type Trait = "peau" | "taille" | "porte";

export const BETES: Record<Bete, { peau: Peau; grand: boolean }> = {
  autruche: { peau: "plume", grand: true }, paon: { peau: "plume", grand: true }, corbeau: { peau: "plume", grand: false }, caille: { peau: "plume", grand: false },
  girafe: { peau: "poil", grand: true }, elan: { peau: "poil", grand: true }, blaireau: { peau: "poil", grand: false }, taupe: { peau: "poil", grand: false },
  morse: { peau: "lisse", grand: true }, rhino: { peau: "lisse", grand: true }, escargot: { peau: "lisse", grand: false }, cameleon: { peau: "lisse", grand: false },
};
export const PIECES: Record<Piece, Sol> = { cuisine: "carrelage", bains: "carrelage", buanderie: "carrelage", veranda: "carrelage", biblio: "parquet", billard: "parquet", musique: "parquet", armes: "parquet", salon: "tapis", chambre: "tapis", bureau: "tapis", boudoir: "tapis" };
/** What it is made of, whether it is heard two rooms away, and in which evenings it is any use. */
export const TRUCS: Record<Truc, { m: Matiere; bruit: boolean; pour: "verre" | "nuage" | "tout" }> = {
  entonnoir: { m: "metal", bruit: false, pour: "tout" }, arrosoir: { m: "metal", bruit: false, pour: "tout" }, louche: { m: "metal", bruit: false, pour: "verre" }, trompette: { m: "metal", bruit: true, pour: "tout" }, perceuse: { m: "metal", bruit: true, pour: "verre" }, ventilateur: { m: "metal", bruit: true, pour: "nuage" },
  paille: { m: "plastique", bruit: true, pour: "verre" }, pistolet: { m: "plastique", bruit: true, pour: "verre" }, tuyau: { m: "plastique", bruit: false, pour: "tout" }, poire: { m: "plastique", bruit: false, pour: "verre" }, aspirateur: { m: "plastique", bruit: true, pour: "tout" }, seche: { m: "plastique", bruit: true, pour: "nuage" }, casque: { m: "plastique", bruit: false, pour: "nuage" },
  eponge: { m: "mou", bruit: false, pour: "verre" }, botte: { m: "mou", bruit: false, pour: "tout" }, chaussette: { m: "mou", bruit: false, pour: "tout" }, cornemuse: { m: "mou", bruit: true, pour: "tout" }, soufflet: { m: "mou", bruit: true, pour: "tout" },
};
/** Everything below speaks in places: suspect 0..5, room 0..5 (upstairs 0 1 2, downstairs 3 4 5), thing 0..5. */
export type Indice =
  | { k: "alibi"; s: number; p: number; avec: number[] }
  | { k: "bruit"; s: number; p: number; ou: Ou }
  | { k: "moi"; s: number; o: number }
  | { k: "lui"; s: number; q: number; o: number }
  | { k: "trait"; t: Trait; v: string }
  | { k: "sol"; v: Sol } | { k: "etage"; v: 0 | 1 }
  | { k: "matiere"; v: Matiere } | { k: "vacarme"; v: boolean }
  | { k: "intact"; o: number }
  | { k: "ensemble"; l: number[] };
export type Ou = "haut" | "bas" | "cote" | "loin";
export type Hyp = [qui: number, ou: number, quoi: number];
export interface Affaire {
  no: number; mode: Mode; victime: number; motif: number;
  gens: { id: Bete; porte: Porte }[]; pieces: Piece[]; trucs: Truc[];
  vrai: Hyp;
  /** Where everybody was at eleven, and what they had in hand. */
  a23: number[]; a22: number[]; tenait: number[];
  /** The one who has had too much: says it all backwards, or an hour late. */
  flou: number;
  dires: Indice[][]; caches: Indice[][];
  /** Where they are now, turn after turn. */
  tours: number[][];
  coupure: number[];
}
export const TOURS = 5;
const SIX = [0, 1, 2, 3, 4, 5];
export const ou = (de: number, r: number): Ou => (de % 3 === r % 3 ? (r < de ? "haut" : "bas") : floor(de / 3) === floor(r / 3) && abs(de - r) === 1 ? "cote" : "loin");
export const trait = (a: Affaire, s: number, t: Trait) => (t === "peau" ? BETES[a.gens[s].id].peau : t === "taille" ? (BETES[a.gens[s].id].grand ? "grand" : "petit") : a.gens[s].porte);

/** Does what is known leave room for that? Only the one who did it lies. */
export function tient(a: Affaire, l: readonly Indice[], [c, r, o]: Hyp): boolean {
  const la: number[] = [-1, -1, -1, -1, -1, -1], main = [-1, -1, -1, -1, -1, -1], groupes: [number, number[]][] = [];
  const pose = (t: number[], i: number, v: number) => (t[i] < 0 || t[i] === v ? ((t[i] = v), true) : false);
  la[c] = r, (main[c] = o);
  for (const x of l) {
    if (x.k === "trait") { if (trait(a, c, x.t) !== x.v) return false; }
    else if (x.k === "sol") { if (PIECES[a.pieces[r]] !== x.v) return false; }
    else if (x.k === "etage") { if (floor(r / 3) !== x.v) return false; }
    else if (x.k === "matiere") { if (TRUCS[a.trucs[o]].m !== x.v) return false; }
    else if (x.k === "vacarme") { if (TRUCS[a.trucs[o]].bruit !== x.v) return false; }
    else if (x.k === "intact") { if (o === x.o) return false; }
    else if (x.k === "ensemble") { if (x.l.includes(c)) return false; }
    else if (x.s === c) { if ((x.k === "alibi" && x.p === r) || (x.k === "moi" && x.o === o)) return false; }
    else if (x.k === "alibi" || x.k === "bruit") {
      if (x.p === r || !pose(la, x.s, x.p)) return false;
      if (x.k === "bruit") { if (ou(x.p, r) !== x.ou) return false; }
      else { for (const q of x.avec) if (q === c || !pose(la, q, x.p)) return false; groupes.push([x.p, [x.s, ...x.avec]]); }
    } else if (x.k === "moi") { if (x.o === o || !pose(main, x.s, x.o)) return false; }
    else if (!pose(main, x.q, x.o)) return false;
  }
  // Nobody else was in there, they said.
  for (const [p, g] of groupes) if (la.some((q, i) => q === p && !g.includes(i))) return false;
  const vus = main.filter((x) => x >= 0);
  return new Set(vus).size === vus.length;
}
export function reste(a: Affaire, l: readonly Indice[]): Hyp[] {
  const out: Hyp[] = [];
  for (const c of SIX) for (const r of SIX) for (const o of SIX) tient(a, l, [c, r, o]) && out.push([c, r, o]);
  return out;
}
/** What an accusation runs into, if anything: the plainest clue against it. */
export function contre(a: Affaire, l: readonly Indice[], h: Hyp): Indice | null {
  return l.find((x) => !tient(a, [x], h)) ?? null;
}
const tout = (a: Affaire): Indice[] => [...a.dires.flat(), ...a.caches.flat(), { k: "ensemble", l: a.coupure }];

/** `vus`: how often each has been seen, so that the least seen come first. */
export function affaire(mode: Mode, no: number, moins: <T extends string>(nom: string, l: readonly T[], n: number) => T[] = (_, l, n) => shuffle(l).slice(0, n), victimes = 1, motifs = 1): Affaire {
  for (let essai = 0; ; essai++) {
    const a = tire(mode, no, essai > 40 ? (_, l, n) => shuffle(l).slice(0, n) : moins);
    if (!a) continue;
    a.victime = floor(random() * victimes), a.motif = floor(random() * motifs);
    const l = reste(a, tout(a));
    if (l.length === 1 && l[0].every((x, i) => x === a.vrai[i])) return a;
    if (essai > 400) throw new Error("affaire");
  }
}
function tire(mode: Mode, no: number, moins: <T extends string>(nom: string, l: readonly T[], n: number) => T[]): Affaire | null {
  const ids = moins("gens", Object.keys(BETES) as Bete[], 6), pieces = shuffle(moins("pieces", Object.keys(PIECES) as Piece[], 6)), trucs = shuffle(moins("trucs", (Object.keys(TRUCS) as Truc[]).filter((t) => TRUCS[t].pour === "tout" || TRUCS[t].pour === (mode === "nuage" ? "nuage" : "verre")), 6));
  if (new Set(ids.map((b) => BETES[b].peau)).size < 3 || new Set(pieces.map((p) => PIECES[p])).size < 3 || new Set(trucs.map((t) => TRUCS[t].m)).size < 3) return null;
  const grands = ids.filter((b) => BETES[b].grand).length;
  if (grands < 2 || grands > 4) return null;
  const portes = shuffle<Porte>(["haut", "haut", "echarpe", "echarpe", "monocle", "monocle"]), gens = shuffle(ids).map((id, i) => ({ id, porte: portes[i] }));
  const c = floor(random() * 6), r = floor(random() * 6), tenait = shuffle(SIX), o = tenait[c], autres = SIX.filter((i) => i !== c), libres = SIX.filter((p) => p !== r);
  const a23 = SIX.map(() => 0), a22 = SIX.map(() => floor(random() * 6));
  a23[c] = r;
  // Two of them were together, perhaps three; the others were alone, and that is hard to prove.
  { const f = shuffle(libres), g = shuffle(autres); a23[g[0]] = a23[g[1]] = f[0], (a23[g[2]] = f[1]), (a23[g[3]] = random() < 0.4 ? f[1] : f[2]), (a23[g[4]] = random() < 0.25 ? f[0] : f[3]); }
  const avec = (s: number) => SIX.filter((q) => q !== s && a23[q] === a23[s]), prise = libres.filter((p) => autres.some((s) => a23[s] === p)), vide = libres.filter((p) => !prise.includes(p));
  // The one who did it picks a room: sometimes one where somebody was sitting.
  const ment = random() < 0.7 || !vide.length ? pick(prise) : pick(vide), faux = pick(tenait.filter((x) => x !== o));
  const a: Affaire = { no, mode, victime: 0, motif: 0, gens, pieces, trucs, vrai: [c, r, o], a23, a22, tenait, flou: floor(random() * 6), dires: [], caches: [], tours: [], coupure: [] };
  a.dires = SIX.map((s) => {
    if (s === c) return [{ k: "alibi", s, p: ment, avec: [] }, { k: "moi", s, o: faux }];
    const q = pick(SIX.filter((x) => x !== s && x !== c)), deux: Indice[] = [{ k: "moi", s, o: tenait[s] }, { k: "bruit", s, p: a23[s], ou: ou(a23[s], r) }, { k: "lui", s, q, o: tenait[q] }];
    return [{ k: "alibi", s, p: a23[s], avec: avec(s) }, pick(TRUCS[trucs[o]].bruit ? deux : [deux[0], deux[2]])];
  });
  // What was left lying about: never enough to name anybody at once.
  const traits = shuffle<Trait>(["peau", "taille", "porte"]).slice(0, 2);
  if (gens.filter((_, s) => traits.every((t) => trait(a, s, t) === trait(a, c, t))).length < 2) return null;
  const reel: Indice[] = [...traits.map((t) => ({ k: "trait" as const, t, v: trait(a, c, t) })), { k: "sol", v: PIECES[pieces[r]] }, { k: "matiere", v: TRUCS[trucs[o]].m }, { k: "vacarme", v: TRUCS[trucs[o]].bruit }];
  const intacts = shuffle(SIX.filter((x) => x !== o)).slice(0, 2).map((x) => ({ k: "intact" as const, o: x }));
  const l = shuffle<Indice>([...reel, intacts[0]]), m = shuffle<Indice>([{ k: "etage", v: floor(r / 3) as 0 | 1 }, intacts[1]]);
  a.caches = SIX.map((p) => (m[p] ? [l[p], m[p]] : [l[p]]));
  // Now they walk about. Nobody stays where they were.
  let avant = SIX.map(() => 4);
  for (let t = 0; t < TOURS; t++) {
    const f = shuffle(SIX), nu = SIX.map((_, i) => f[i]);
    if (random() < 0.7) nu[pick(SIX)] = pick(SIX);
    a.tours.push(nu.map((p, i) => (p === avant[i] && random() < 0.6 ? (p + 1) % 6 : p))), (avant = a.tours[t]);
  }
  // When the lights go out again, two of them are in the same room: they did not do it.
  a.coupure = shuffle(autres).slice(0, 2);
  const p = pick(SIX), t = a.tours[2];
  a.coupure.forEach((i) => (t[i] = p));
  SIX.forEach((i) => { if (!a.coupure.includes(i) && t[i] === p) t[i] = (p + 1 + (i % 5)) % 6; });
  if (new Set(SIX.filter((i) => !a.coupure.includes(i)).map((i) => t[i])).size < 4) return null;
  return a;
}
