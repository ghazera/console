// « Tous au fond »: four boats each under a sheet of water, everybody fires at the same time. No picture here, only what happens.
import { abs, floor, max, min, random } from "./pinceau.ts";

export const N = 6, CASES = N * N;
export const NAVIRES = ["pedalo", "sous", "yacht", "cargo"] as const;
export type Navire = (typeof NAVIRES)[number];
export const LONG: Record<Navire, number> = { pedalo: 2, sous: 3, yacht: 3, cargo: 4 };
export type Arme = "tir" | "salve" | "torpille" | "jumelles" | "fuite";
/** What each boat can do, as long as it floats. */
export const ARME: Record<Navire, Exclude<Arme, "tir">> = { cargo: "salve", sous: "torpille", yacht: "jumelles", pedalo: "fuite" };
export const DE: Record<Exclude<Arme, "tir">, Navire> = { salve: "cargo", torpille: "sous", jumelles: "yacht", fuite: "pedalo" };
/** How many turns before it can do it again. */
export const ATTENTE: Record<Exclude<Arme, "tir">, number> = { salve: 3, torpille: 4, jumelles: 2, fuite: 3 };
/** After so many turns, they are counted. */
export const TOURS = 14;
export type Camp = 0 | 1;
export interface Bateau { k: Navire; x: number; y: number; v: boolean; /** Where it has been hit, from its bow. */ pv: boolean[]; coule: boolean }
/** What everybody knows of a square: nothing, water, hit, sunk, no longer sure, somebody is there. */
export const RIEN = 0, EAU = 1, TOUCHE = 2, COULE = 3, DOUTE = 4, REPERE = 5;
export interface Mer { l: Bateau[]; m: number[]; /** How many were seen, all around. */ vus: { x: number; y: number; n: number }[] }
export type Ordre = { a: "tir"; p: [number, number][] } | { a: "salve"; x: number; y: number; v: boolean } | { a: "torpille"; l: number; v: boolean } | { a: "jumelles"; x: number; y: number } | { a: "fuite"; b: number; dx: number; dy: number };
export interface Impact { x: number; y: number; r: "eau" | "touche" | "coule"; k?: Navire }
export interface Coup {
  cap: number;
  /** Whose sea it falls in. */
  camp: Camp;
  o: Ordre;
  l: Impact[];
  n?: number;
  /** Somebody was there a moment ago. */
  esquive?: Navire;
  caisse?: Butin;
}
export type Butin = "recharge" | "fusee" | "tournee";
export interface Capitaine { camp: Camp; navires: Navire[]; attente: Record<Navire, number>; /** How many shells at a time. */ obus: number }
export type Evenement = "caisse" | "mouette" | "bete" | "double";

export const at = (x: number, y: number) => y * N + x;
export const dedans = (x: number, y: number) => x >= 0 && y >= 0 && x < N && y < N;
export const cases = (b: Pick<Bateau, "k" | "x" | "y" | "v">): [number, number][] => Array.from({ length: LONG[b.k] }, (_, i) => (b.v ? [b.x, b.y + i] : [b.x + i, b.y]));
export const neuf = (k: Navire, x: number, y: number, v: boolean): Bateau => ({ k, x, y, v, pv: Array(LONG[k]).fill(false) as boolean[], coule: false });
/** In the water, and on top of nobody. */
export const tient = (l: Bateau[], b: Pick<Bateau, "k" | "x" | "y" | "v">, sauf?: unknown) => { const pris = new Set(l.filter((q) => q !== b && q !== sauf).flatMap((q) => cases(q).map(([x, y]) => at(x, y)))); return cases(b).every(([x, y]) => dedans(x, y) && !pris.has(at(x, y))); };
export function auHasard(navires: readonly Navire[] = NAVIRES, deja: Bateau[] = []): Bateau[] {
  const l: Bateau[] = [];
  // The long ones first: there is always room for the others.
  for (const k of [...navires].sort((a, b) => LONG[b] - LONG[a])) for (let e = 0; e < 400; e++) { const b = neuf(k, floor(random() * N), floor(random() * N), random() < 0.5); if (tient([...deja, ...l], b)) { l.push(b); break; } }
  return navires.map((k) => l.find((b) => b.k === k)!);
}
export const mer = (l: Bateau[]): Mer => ({ l, m: Array(CASES).fill(RIEN) as number[], vus: [] });
/** What an order touches, in the order it touches it. */
export function trajet(o: Ordre): [number, number][] {
  if (o.a === "tir") return o.p;
  if (o.a === "salve") { const c = max(1, min(N - 2, o.v ? o.y : o.x)); return [-1, 0, 1].map((d) => (o.v ? [o.x, c + d] : [c + d, o.y]) as [number, number]); }
  if (o.a === "torpille") return Array.from({ length: N }, (_, i) => (o.v ? [o.l, i] : [i, o.l]) as [number, number]);
  if (o.a === "jumelles") { const l: [number, number][] = []; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) if (dedans(o.x + x, o.y + y)) l.push([o.x + x, o.y + y]); return l; }
  return [];
}
/** Whatever a telephone sends: an order, or nothing. */
export function lis(o: unknown): Ordre | null {
  const q = o as Record<string, unknown> | null, n = (k: string, a = 0, b = N - 1) => typeof q?.[k] === "number" && Number.isInteger(q[k]) && (q[k] as number) >= a && (q[k] as number) <= b;
  if (!q) return null;
  if (q.a === "tir" && Array.isArray(q.p) && q.p.length && q.p.length < 3 && q.p.every((c) => Array.isArray(c) && c.length === 2 && c.every(Number.isInteger) && dedans(c[0], c[1]))) return { a: "tir", p: (q.p as [number, number][]).filter((c, i, l) => l.findIndex((d) => at(d[0], d[1]) === at(c[0], c[1])) === i).map(([x, y]) => [x, y]) };
  if (q.a === "jumelles" && n("x") && n("y")) return { a: "jumelles", x: q.x as number, y: q.y as number };
  if (q.a === "salve" && n("x") && n("y")) return { a: "salve", x: q.x as number, y: q.y as number, v: !!q.v };
  if (q.a === "torpille" && n("l")) return { a: "torpille", l: q.l as number, v: !!q.v };
  if (q.a === "fuite" && n("b", 0, 3) && n("dx", -1, 1) && n("dy", -1, 1) && abs(q.dx as number) + abs(q.dy as number) === 1) return { a: "fuite", b: q.b as number, dx: q.dx as number, dy: q.dy as number };
  return null;
}
export class Flotte {
  mers: [Mer, Mer];
  caps: Capitaine[];
  tour = 1;
  /** Adrift, at the same place in both seas. */
  caisse: { x: number; y: number } | null = null;
  constructor(a: Bateau[], b: Bateau[], caps: { camp: Camp; navires: readonly Navire[]; obus?: number }[]) {
    this.mers = [mer(a), mer(b)];
    // Not everything on the first evening of the war.
    this.caps = caps.map((c) => ({ camp: c.camp, obus: c.obus ?? 2, navires: [...c.navires], attente: { pedalo: 0, sous: 2, yacht: 0, cargo: 1 } }));
  }
  bateau(cap: number, k: Navire) { const c = this.caps[cap]; return c.navires.includes(k) ? this.mers[c.camp].l.find((b) => b.k === k && !b.coule) : undefined; }
  /** Whether a captain has it, now. */
  peut(cap: number, a: Arme) { return a === "tir" || (!!this.bateau(cap, DE[a]) && !this.caps[cap].attente[DE[a]]); }
  bouge(camp: Camp, i: number, dx: number, dy: number) { const l = this.mers[camp].l, b = l[i]; return !!b && !b.coule && tient(l, { ...b, x: b.x + dx, y: b.y + dy }, b); }
  permis(cap: number, o: Ordre) { return this.peut(cap, o.a) && (o.a !== "tir" || o.p.length <= this.caps[cap].obus) && (o.a !== "fuite" || this.bouge(this.caps[cap].camp, o.b, o.dx, o.dy)); }
  /** One square further: what was known around there is not worth much any more. */
  fuit(camp: Camp, i: number, dx: number, dy: number) {
    const M = this.mers[camp], b = M.l[i], avant = cases(b);
    (b.x += dx), (b.y += dy);
    for (const [x, y] of avant) if (M.m[at(x, y)] === TOUCHE || M.m[at(x, y)] === REPERE) M.m[at(x, y)] = DOUTE;
    const tout = [...avant, ...cases(b)];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (M.m[at(x, y)] === EAU && tout.some(([a, c]) => abs(a - x) + abs(c - y) < 3)) M.m[at(x, y)] = DOUTE;
    M.vus = M.vus.filter((v) => !tout.some(([a, c]) => abs(a - v.x) < 3 && abs(c - v.y) < 3));
    // Its wounds come along.
    cases(b).forEach(([x, y], q) => b.pv[q] && (M.m[at(x, y)] = DOUTE));
  }
  /** Something lands on a square. */
  frappe(camp: Camp, x: number, y: number): Impact {
    const M = this.mers[camp], b = M.l.find((q) => !q.coule && cases(q).some(([a, c]) => a === x && c === y));
    if (!b) return M.m[at(x, y)] !== COULE && (M.m[at(x, y)] = EAU), { x, y, r: "eau" };
    const i = b.v ? y - b.y : x - b.x;
    (b.pv[i] = true), (M.m[at(x, y)] = TOUCHE);
    if (!b.pv.every(Boolean)) return { x, y, r: "touche", k: b.k };
    b.coule = true;
    for (const [a, c] of cases(b)) M.m[at(a, c)] = COULE;
    return { x, y, r: "coule", k: b.k };
  }
  /** Everybody at once: those who run have already run when it falls. */
  feu(ordres: { cap: number; o: Ordre }[]): Coup[] {
    const avant = this.mers.map((M) => M.l.map((b) => ({ ...b }))), l: Coup[] = [], bons = ordres.filter(({ cap, o }) => this.permis(cap, o));
    for (const c of this.caps) for (const k of c.navires) c.attente[k] = max(0, c.attente[k] - 1);
    for (const { cap, o } of bons) if (o.a !== "tir") this.caps[cap].attente[DE[o.a]] = ATTENTE[o.a];
    for (const { cap, o } of bons) if (o.a === "fuite" && this.bouge(this.caps[cap].camp, o.b, o.dx, o.dy)) this.fuit(this.caps[cap].camp, o.b, o.dx, o.dy);
    const caisse = this.caisse;
    for (const { cap, o } of bons) {
      const camp = (1 - this.caps[cap].camp) as Camp, M = this.mers[camp], c: Coup = { cap, camp, o, l: [] };
      l.push(c);
      if (o.a === "fuite") continue;
      if (o.a === "jumelles") {
        const t = trajet(o);
        c.n = t.filter(([x, y]) => M.l.some((b) => !b.coule && cases(b).some(([a, d], q) => a === x && d === y && !b.pv[q]))).length;
        if (c.n) (M.vus = M.vus.filter((v) => v.x !== o.x || v.y !== o.y)), M.vus.push({ x: o.x, y: o.y, n: c.n });
        else for (const [x, y] of t) if (M.m[at(x, y)] === RIEN || M.m[at(x, y)] === DOUTE) M.m[at(x, y)] = EAU;
        continue;
      }
      for (const [x, y] of trajet(o)) {
        const r = this.frappe(camp, x, y);
        c.l.push(r);
        if (r.r === "eau") { const f = avant[camp].findIndex((b, i) => !b.coule && (b.x !== M.l[i].x || b.y !== M.l[i].y) && cases(b).some(([a, d]) => a === x && d === y)); if (f >= 0) c.esquive = M.l[f].k; }
        if (caisse && caisse.x === x && caisse.y === y) (c.caisse = (["recharge", "fusee", "tournee"] as const)[floor(random() * 3)]), (this.caisse = null);
        // It stops at the first thing it meets.
        if (o.a === "torpille" && r.r !== "eau") break;
      }
      if (c.caisse === "recharge") for (const k of this.caps[cap].navires) this.caps[cap].attente[k] = 0;
      if (c.caisse === "fusee") this.montre(camp);
    }
    this.tour++;
    return l;
  }
  /** Somewhere there is something: everybody knows it now. */
  montre(camp: Camp): [number, number] | null {
    const M = this.mers[camp], l = M.l.filter((b) => !b.coule).flatMap((b) => cases(b).filter(([x, y], i) => !b.pv[i] && M.m[at(x, y)] !== REPERE));
    if (!l.length) return null;
    const c = l[floor(random() * l.length)];
    return (M.m[at(c[0], c[1])] = REPERE), c;
  }
  /** It comes in on one side, and bites the first thing it meets. */
  mord(camp: Camp, v: boolean, l: number): Impact | null {
    for (const [x, y] of trajet({ a: "torpille", v, l })) if (this.mers[camp].l.some((b) => !b.coule && cases(b).some(([a, c], i) => a === x && c === y && !b.pv[i]))) return this.frappe(camp, x, y);
    return null;
  }
  jette() {
    const libre: [number, number][] = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (this.mers.every((M) => [RIEN, DOUTE].includes(M.m[at(x, y)]))) libre.push([x, y]);
    const c = libre[floor(random() * libre.length)];
    this.caisse = c ? { x: c[0], y: c[1] } : null;
    return !!c;
  }
  touches(camp: Camp) { return this.mers[camp].l.reduce((n, b) => n + b.pv.filter(Boolean).length, 0); }
  debout(camp: Camp) { return this.mers[camp].l.filter((b) => !b.coule).length; }
  /** Who has won: -1 nobody, null not yet. */
  get fini(): Camp | -1 | null {
    const a = this.debout(0), b = this.debout(1);
    if (a && b && this.tour <= TOURS) return null;
    const x = this.touches(1) + 20 * +!b, y = this.touches(0) + 20 * +!a;
    return x === y ? -1 : x > y ? 0 : 1;
  }
}
/** What may happen between two turns: never twice the same thing in a row. */
export const evenement = (tour: number, deja: Evenement[]): Evenement | null => {
  if (tour < 3 || tour % 3) return null;
  const l = (["caisse", "mouette", "bete", "double"] as const).filter((e) => e !== deja[deja.length - 1] && (deja.length > 3 || !deja.includes(e)));
  return l[floor(random() * l.length)] ?? null;
};
// --- How Marcel thinks ---------------------------------------------------------------------------------------------
/** How likely something is on each square: every way the boats that are left could still lie. */
export function chances(M: Mer): number[] {
  const p = Array(CASES).fill(0) as number[], ouvert = M.m.some((q) => q === TOUCHE);
  for (const b of M.l) if (!b.coule) for (const v of [false, true]) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const l = cases({ k: b.k, x, y, v });
    if (!l.every(([a, c]) => dedans(a, c) && M.m[at(a, c)] !== EAU && M.m[at(a, c)] !== COULE)) continue;
    const vus = l.filter(([a, c]) => M.m[at(a, c)] === TOUCHE).length, su = l.filter(([a, c]) => M.m[at(a, c)] === REPERE).length;
    if (vus === l.length) continue;
    const w = (1 + (ouvert ? 26 * vus * vus : 0) + 14 * su) * M.vus.reduce((q, s) => q * (l.some(([a, c]) => abs(a - s.x) < 2 && abs(c - s.y) < 2) ? 1.2 + 0.5 * s.n : 1), 1);
    for (const [a, c] of l) if (M.m[at(a, c)] !== TOUCHE) p[at(a, c)] += w * (M.m[at(a, c)] === REPERE ? 3 : M.m[at(a, c)] === DOUTE ? 0.9 : 1);
  }
  return p;
}
/** An order that is not too stupid. `f`: how far gone he is, 0..1. */
export function pense(p: Flotte, cap: number, f = 0.2, deja: Ordre[] = []): Ordre {
  const c = p.caps[cap], M = p.mers[1 - c.camp], w = chances(M), pris = new Set(deja.flatMap(trajet).map(([x, y]) => at(x, y))), v = w.map((q, i) => (pris.has(i) ? 0 : q * (1 - f * random()) + 0.001)), somme = (l: [number, number][]) => l.reduce((s, [x, y]) => s + v[at(x, y)], 0);
  const mieux = <T extends Ordre>(l: T[], note: (o: T) => number) => l.map((o) => [note(o), o] as const).sort((x, y) => y[0] - x[0])[0], points = Array.from({ length: CASES }, (_, i) => ({ x: i % N, y: floor(i / N) }));
  const chasse = M.m.some((q) => q === TOUCHE || q === REPERE), libre = (a: Arme) => p.peut(cap, a) && !deja.some((o) => o.a === a);
  const rang = points.filter((q) => !pris.has(at(q.x, q.y))).sort((a, b) => v[at(b.x, b.y)] - v[at(a.x, a.y)]), tir: Ordre = { a: "tir", p: (rang.length ? rang : points).slice(0, c.obus).map((q) => [q.x, q.y]) };
  // Badly hurt: away from here, sometimes.
  if (libre("fuite") && random() < 0.35 - 0.2 * f) {
    const L = p.mers[c.camp].l, i = L.findIndex((b) => !b.coule && b.pv.some(Boolean)), d = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => i >= 0 && p.bouge(c.camp, i, dx, dy));
    if (d.length) { const [dx, dy] = d[floor(random() * d.length)]; return { a: "fuite", b: i, dx, dy }; }
  }
  if (libre("salve") && random() < 0.9) return mieux([false, true].flatMap((s) => points.map((q) => ({ a: "salve" as const, ...q, v: s }))), (o) => somme(trajet(o)))[1];
  if (!chasse && libre("torpille")) return mieux([false, true].flatMap((s) => Array.from({ length: N }, (_, l) => ({ a: "torpille" as const, l, v: s }))), (o) => somme(trajet(o)))[1];
  if (!chasse && libre("jumelles") && random() < 0.6) return mieux(points.map((q) => ({ a: "jumelles" as const, ...q })), (o) => somme(trajet(o)) * (trajet(o).length === 9 ? 1.3 : 0.8))[1];
  return tir;
}
