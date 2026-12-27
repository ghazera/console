// A floor of the labyrinth: made on the wall, always with a way out, and a few ideas of its own.
import { dedale, pas, type Dedale } from "./dedale";
import type { Decor, Habitant, Trouvaille } from "./mots-palais";
import { abs, floor, pick, random, shuffle } from "./pinceau";

/** What the plan must show. */
export interface Plan extends Dedale {
  decor: Decor;
  trous: number[];
  /** One slides on these. */
  glace: number[];
  /** These carry one along: the cell, and which way. */
  courants: [number, number][];
  /** Doors that lead to one another. */
  gares: [number, number][];
  /** Between two cells; and where its key is. */
  porte: [number, number] | null;
  cle: number;
  /** These hold one back: so many steps to get out. */
  toiles: number[];
  bonus: [number, Trouvaille][];
}
export interface Etage extends Plan {
  depart: number;
  buts: number[];
  /** Where the guard walks, to and fro. */
  ronde: number[];
  gens: { k: Habitant; c: number }[];
}
const paire = (p: [number, number] | null, a: number, b: number) => !!p && ((p[0] === a && p[1] === b) || (p[0] === b && p[1] === a));
/** One step, unless a wall or a locked door says no. */
export const voisin = (e: Plan, c: number, d: number, cle: boolean) => {
  const n = pas(e, c, d);
  return !cle && paire(e.porte, c, n) ? c : n;
};
/** Everything that follows one step: it slides, it is carried, it comes out of another door. Empty: a wall. */
export function avance(e: Plan, c: number, d: number, cle: boolean): number[] {
  const out: number[] = [];
  let n = voisin(e, c, d, cle);
  if (n === c) return out;
  for (let k = 0; k < 30; k++) {
    out.push(n);
    if (e.trous.includes(n)) return out;
    const g = e.gares.find((p) => p.includes(n));
    if (g) return out.push(g[0] === n ? g[1] : g[0]), out;
    const q = e.courants.find(([x]) => x === n);
    let next = n;
    if (e.glace.includes(n)) next = voisin(e, n, d, cle);
    else if (q) (d = q[1]), (next = voisin(e, n, d, cle));
    if (next === n) return out;
    n = next;
  }
  return out;
}
/** Steps to `but` from every place one may be in: key or not. -1: never. */
export function vers(e: Plan, but: number): { loin: (c: number, cle: boolean) => number; route: (c: number, cle: boolean) => number } {
  const N = e.l * e.h, d = Array<number>(N * 2).fill(-1), par = Array<number>(N * 2).fill(-1), avant: [number, number][][] = Array.from({ length: N * 2 }, () => []), line: number[] = [];
  for (let s = 0; s < N * 2; s++) {
    const c = s % N, cle = s >= N;
    if (e.trous.includes(c)) continue;
    for (let q = 0; q < 4; q++) {
      const w = avance(e, c, q, cle);
      if (!w.length) continue;
      const mal = w.findIndex((x) => e.trous.includes(x)), vu = w.indexOf(but);
      if (vu >= 0 && (mal < 0 || vu < mal)) {
        if (d[s] < 0) (d[s] = 1), (par[s] = q), line.push(s);
      } else if (mal < 0) avant[w[w.length - 1] + (cle || w.includes(e.cle) ? N : 0)].push([s, q]);
    }
  }
  for (let i = 0; i < line.length; i++) for (const [s, q] of avant[line[i]]) if (d[s] < 0) (d[s] = d[line[i]] + 1), (par[s] = q), line.push(s);
  const at = (c: number, cle: boolean) => c + (cle ? N : 0);
  return { loin: (c, cle) => (c === but ? 0 : d[at(c, cle)]), route: (c, cle) => par[at(c, cle)] };
}
/** Everywhere one can end up, from there. */
function atteint(e: Plan, c: number, cle = false): [number, boolean][] {
  const N = e.l * e.h, seen = new Set([c + (cle ? N : 0)]), line = [...seen];
  for (let i = 0; i < line.length; i++) for (let q = 0; q < 4; q++) {
    const k = line[i] >= N, w = avance(e, line[i] % N, q, k);
    if (!w.length || w.some((x) => e.trous.includes(x))) continue;
    const s = w[w.length - 1] + (k || w.includes(e.cle) ? N : 0);
    if (!seen.has(s)) seen.add(s), line.push(s);
  }
  return line.map((s) => [s % N, s >= N]);
}
/** Whatever one does, one can still get there. */
export function juste(e: Etage): boolean {
  let at = e.depart, cle = false;
  for (const b of e.buts) {
    const v = vers(e, b), all = atteint(e, at, cle);
    if (all.some(([c, k]) => v.loin(c, k) < 0)) return false;
    at = b;
    // Having been there without the key must not be a trap either.
    cle = all.every(([, k]) => k);
  }
  return true;
}
const mur = (m: Dedale, a: number, b: number, ouvert: boolean) => {
  const [x, y] = a < b ? [a, b] : [b, a], bit = y === x + 1 ? 1 : 2;
  m.murs[x] = ouvert ? m.murs[x] | bit : m.murs[x] & ~bit;
};
const autour = ({ l, h }: Dedale, c: number) => [c >= l ? c - l : -1, c % l < l - 1 ? c + 1 : -1, c < l * (h - 1) ? c + l : -1, c % l ? c - 1 : -1].filter((x) => x >= 0);
/** All that hangs together with a cell, without doors that lead elsewhere. */
function morceau(m: Dedale, c: number): number[] {
  const line = [c];
  for (let i = 0; i < line.length; i++) for (let d = 0; d < 4; d++) {
    const n = pas(m, line[i], d);
    if (!line.includes(n)) line.push(n);
  }
  return line;
}
/** Cuts a maze without loops in two parts, each large enough; and where it was cut. */
function coupe(m: Dedale): [number[], number[], [number, number]] | null {
  const N = m.l * m.h;
  for (const c of shuffle(m.murs.map((_, i) => i))) for (const d of [1, 2]) {
    const n = pas(m, c, d);
    if (n === c) continue;
    mur(m, c, n, false);
    const a = morceau(m, c);
    if (a.length >= N * 0.36 && a.length <= N * 0.64) return [a, m.murs.map((_, i) => i).filter((i) => !a.includes(i)), [c, n]];
    mur(m, c, n, true);
  }
  return null;
}
export function etage(decor: Decor, nb: number, l = 8, h = 5): Etage {
  for (let essai = 0; ; essai++) {
    const seul = decor === "metro" || decor === "musee", m = dedale(l, h, seul ? 0 : 5), all = m.murs.map((_, i) => i), e: Etage = { ...m, decor, trous: [], glace: [], courants: [], gares: [], porte: null, cle: -1, toiles: [], bonus: [], depart: -1, buts: [], ronde: [], gens: [] }, libre = shuffle(all);
    let zones: number[][] = [all, all, all];
    if (seul) {
      const c = coupe(e);
      if (!c) continue;
      const [a, b, [x, y]] = random() < 0.5 ? c : [c[1], c[0], c[2]] as NonNullable<ReturnType<typeof coupe>>;
      if (decor === "metro") {
        // Two lines that do not meet, but for the doors.
        const [p, q] = [shuffle(a), shuffle(b)];
        e.gares = [[p[0], q[0]], [p[1], q[1]], [p[2], q[2]]];
        for (let i = 0; i < 4; i++) {
          const c1 = pick(all), c2 = pick(autour(e, c1));
          if (a.includes(c1) === a.includes(c2)) mur(e, c1, c2, true);
        }
      } else {
        mur(e, x, y, true);
        e.porte = [x, y];
        e.cle = pick(a);
        for (let i = 0; i < 5; i++) {
          const c1 = pick(all), c2 = pick(autour(e, c1));
          if (a.includes(c1) === a.includes(c2)) mur(e, c1, c2, true);
        }
      }
      zones = [a, b, random() < 0.6 ? a : b];
    }
    const pris = () => new Set([e.depart, ...e.buts, e.cle, ...e.gares.flat(), ...e.trous, ...e.toiles, ...e.glace, ...e.courants.map(([c]) => c), ...e.bonus.map(([c]) => c)]);
    const prend = (n: number, dans = libre) => dans.filter((c) => !pris().has(c)).slice(0, n);
    e.depart = pick(zones[0].filter((c) => !pris().has(c)));
    if (e.depart === undefined) continue;
    // First the ground, then what is worth walking on it for.
    if (decor === "frigo") e.glace = prend(17);
    if (decor === "egouts") e.courants = prend(11).map((c) => [c, pick([0, 1, 2, 3].filter((d) => pas(e, c, d) !== c))]);
    if (decor === "palais") e.trous = prend(4);
    if (decor === "grenier") e.toiles = prend(7);
    if (decor === "manoir" || decor === "jardin") e.trous = prend(1);
    let bon = true, at = e.depart;
    for (let i = 0; i < nb && bon; i++) {
      const loin = vers2(e, at), seuil = decor === "frigo" ? 5 : 7, cand = zones[i ? 2 : 1].filter((c) => !pris().has(c) && loin(c) >= seuil && loin(c) < 17);
      if (!cand.length) bon = false;
      else e.buts.push((at = pick(cand)));
    }
    if (!bon || !juste(e)) {
      if (essai < 400) continue;
      // Never seen; but nobody must wait for a maze.
      return etage("palais", nb, l, h);
    }
    const sac = shuffle(["lampe", "sablier", "pioche", "cadeau", ...(["manoir", "musee", "grenier"].includes(decor) ? (["sifflet"] as const) : [])] as Trouvaille[]);
    prend(2).forEach((c, i) => e.bonus.push([c, sac[i]]));
    if (decor === "musee") {
      e.ronde = promenade(e, prend(1)[0] ?? e.cle, new Set([e.depart]));
      if (e.ronde.length < 5 || e.ronde.some((c) => [0, 1, 2, 3].some((d) => voit(e, c, d, e.depart)))) continue;
    }
    const gens: Habitant[] = decor === "manoir" ? ["fantome", pick(["souris", "facteur"] as const)] : decor === "musee" ? ["gardien"] : decor === "grenier" ? ["mamie", "souris"] : shuffle(["mamie", "souris", "mouton", "facteur", "double"] as Habitant[]).slice(0, 2), ailleurs = prend(12).filter((c) => abs((c % l) - (e.depart % l)) + abs(floor(c / l) - floor(e.depart / l)) > 2);
    if (ailleurs.length < gens.length) continue;
    e.gens = gens.map((k, i) => ({ k, c: k === "gardien" ? e.ronde[e.ronde.length - 1] : ailleurs[i] }));
    return e;
  }
}
/** Steps from `at` to every cell, as one really walks. */
function vers2(e: Plan, at: number): (c: number) => number {
  const N = e.l * e.h, d = new Map<number, number>([[at, 0]]), vu = new Map<number, number>([[at, 0]]), line = [at];
  for (let i = 0; i < line.length; i++) for (let q = 0; q < 4; q++) {
    const k = line[i] >= N, w = avance(e, line[i] % N, q, k), n = vu.get(line[i])! + 1;
    if (!w.length || w.some((x) => e.trous.includes(x))) continue;
    for (const c of w) if (!d.has(c)) d.set(c, n);
    const s = w[w.length - 1] + (k || w.includes(e.cle) ? N : 0);
    if (!vu.has(s)) vu.set(s, n), line.push(s);
  }
  return (c) => d.get(c) ?? -1;
}
/** A walk along the corridors, never through the start. */
function promenade(e: Etage, from: number, sauf: Set<number>): number[] {
  const out = [from];
  let d = floor(random() * 4);
  for (let i = 0; i < 6; i++) {
    const c = out[out.length - 1], suite = shuffle([0, 1, 2, 3]).filter((q) => {
      const n = voisin(e, c, q, false);
      return n !== c && !out.includes(n) && !sauf.has(n);
    });
    if (!suite.length) break;
    if (!suite.includes(d)) d = suite[0];
    out.push(voisin(e, c, d, false));
  }
  return out;
}
/** A hedge closes, another opens; the way remains. True if something moved. */
export function bougeHaie(e: Etage, ici: number, but: number, cle: boolean): boolean {
  for (let k = 0; k < 12; k++) {
    const a = floor(random() * e.murs.length), b = pick(autour(e, a)), c = floor(random() * e.murs.length), d = pick(autour(e, c)), ouvert = (x: number, y: number) => [0, 1, 2, 3].some((q) => pas(e, x, q) === y && x !== y);
    if (!ouvert(a, b) || ouvert(c, d) || [a, b].includes(ici)) continue;
    const old = [...e.murs];
    mur(e, a, b, false), mur(e, c, d, true);
    if (vers(e, but).loin(ici, cle) >= 0 && atteint(e, ici, cle).every(([x, y]) => vers(e, but).loin(x, y) >= 0)) return true;
    e.murs.splice(0, old.length, ...old);
  }
  return false;
}
/** The pickaxe: that wall is no more. False at the edge of the world. */
export function perce(e: Etage, c: number, d: number): boolean {
  const n = [c - e.l, c + 1, c + e.l, c - 1][d], bord = [c < e.l, c % e.l === e.l - 1, c >= e.l * (e.h - 1), c % e.l === 0][d];
  if (bord) return false;
  mur(e, c, n, true);
  if (paire(e.porte, c, n)) e.porte = null;
  return true;
}
/** Can one see `b` from `a`, straight ahead, at most `n` cells away? */
export function voit(e: Plan, a: number, d: number, b: number, n = 2): boolean {
  if (a === b) return true;
  for (let c = a, i = 0; i < n; i++) {
    const s = voisin(e, c, d, false);
    if (s === c) return false;
    if (s === b) return true;
    c = s;
  }
  return false;
}
