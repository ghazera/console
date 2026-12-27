// What comes back during an evening, and when: the plan of the threads, without a single drawing.
import type { Gag } from "./mots-gags";
import { floor, lerp, max, random, round } from "./pinceau";
import type { Ronde } from "./textes";

/** Everything there is to remember: it goes with the evening, in the memory of the wall. */
export interface Trame {
  /** Still to come: not before which round, which one, and how far along. */
  suite: [n: number, Gag, pas: number][];
  crevette?: boolean;
  /** Shrimps caught, by each. */
  pris: [number, number];
  /** Owed because of a shrimp. */
  du: [number, number];
  jambe?: number;
  trou?: boolean;
  garn?: [number, number];
  parts?: number;
  paris?: [number, number];
  /** The word one may not say. */
  mot?: number;
  secrets?: [number, number];
  /** Rounds played tonight: which, won or not, when. */
  faits: [Ronde, boolean | null, number][];
  dits: number[];
  histoire?: string;
  /** Threads that have begun. */
  vus?: Gag[];
  dernier: number;
}
export const lu = <T>(j: { garde: (k: string, v?: string) => string | null }, k: string, sinon: T): T => {
  try {
    return (JSON.parse(j.garde(k) ?? "null") as T) ?? sinon;
  } catch {
    return sinon;
  }
};
export type Memoire = { garde: (k: string, v?: string) => string | null };
/** What tonight is made of: the least seen first, and never too much of it. */
export function trame(m: Memoire, duree: number, sans: (g: Gag) => boolean, h: () => number = random): Trame {
  const vus = lu<Partial<Record<Gag, number>>>(m, "soiree.gags", {}), rang = (l: Gag[]) => l.filter((g) => !sans(g)).map((g) => [g, (vus[g] ?? 0) + h() * 0.9] as const).sort((a, b) => a[1] - b[1]).map(([g]) => g), t: Trame = { suite: [], pris: [0, 0], du: [0, 0], faits: [], dits: [], dernier: -9 }, D = duree;
  const pose = (g: Gag, pas: number[], de: number, a: number) => pas.forEach((p, k) => t.suite.push([round(lerp(de, a, pas.length < 2 ? 0 : k / (pas.length - 1))), g, p]));
  const recits = rang(["voisin", "pizza"]).slice(0, D > 12 ? 2 : 1), lois = rang(["interdit", "missions"]).slice(0, D > 7 ? 2 : 1), textos = sans("textos") ? 0 : D > 20 ? 2 : D > 7 ? 1 : 0;
  // Not all of the chapters every time; but the last one waits for the end, whatever happens.
  recits.forEach((g, k) => {
    const saute = 1 + floor(h() * 2.999);
    pose(g, D < 8 ? [0, 2] : D > 20 ? [0, 1, 2, 3] : [0, 1, 2, 3].filter((x) => x !== saute), (lois.length ? 2 : 1) + k * 2, max(3, D - 3 - k * 2));
    t.suite.push([k ? D - 1 : 99, g, 4]);
  });
  if (lois.includes("missions")) t.suite.push([lois[0] === "missions" ? 1 : 3, "missions", 0]), D > 7 && t.suite.push([floor(D * 0.6), "missions", 1]), t.suite.push([99, "missions", 2]);
  if (lois.includes("interdit")) pose("interdit", D > 20 ? [0, 1, 1, 1] : D > 7 ? [0, 1, 1] : [0, 1], lois[0] === "interdit" ? 1 : 3, D - 1);
  for (let k = 0; k < textos; k++) t.suite.push([round(lerp(3, D - 2, textos < 2 ? 0.4 : k / (textos - 1))), "textos", 0]);
  t.suite.sort((a, b) => a[0] - b[0]);
  if (!sans("crevette")) t.crevette = true;
  m.garde("soiree.gags", JSON.stringify([...recits, ...lois].reduce((o, g) => ({ ...o, [g]: (o[g] ?? 0) + 1 }), vus)));
  return t;
}
/** Short ones: they may come on top of something else. */
const court = ([, g, p]: Trame["suite"][number]) => g === "missions" || (g === "interdit" && !p);
/** What is due before round `n`: one thing at a time, and a word in passing on top of it when they start to queue. */
export function prochains(t: Trame, n: number): Trame["suite"] {
  const l = t.suite.filter((x) => x[0] <= n && x[0] < 99), a = l.find(court), b = l.find((x) => !court(x)), out = (l.length > 2 ? [a, b].filter((x) => !!x) : l.slice(0, 1)) as Trame["suite"];
  t.suite = t.suite.filter((x) => !out.includes(x));
  return out;
}
/** The rest, before the end; what has not begun does not end. */
export function restes(t: Trame): Trame["suite"] {
  const l = t.suite.filter(([, g, p]) => (g === "voisin" ? p === 4 && t.vus?.includes("voisin") : g === "pizza" ? p === 4 && !!t.garn : g === "missions" ? p === 2 && !!t.secrets : g === "interdit" ? p > 0 && t.mot !== undefined : false)), vu = new Set<Gag>();
  t.suite = [];
  return l.filter(([, g]) => !vu.has(g) && vu.add(g));
}
