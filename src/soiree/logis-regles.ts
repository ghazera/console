// Three games in somebody's living room, without a picture and without a sound: who comes out of the walls, who owns them, who is standing in the corner.
import { cap, DEG, dedans, ecart, type Piece, touche, tour, type V3, vers } from "./logis.ts";

const { abs, atan, cos, floor, hypot, max, min, PI, sin } = Math, TAU = PI * 2;
type Hasard = () => number;
export type Moi = 0 | 1;
/** Kinds, in the order of the drawings: the one in a dressing gown, the raccoon, the gull, the lady with the broom, the chairman. */
export const BETES = [{ pv: 1, haut: 0.62, v: 0.56 }, { pv: 2, haut: 0.6, v: 0.5 }, { pv: 1, haut: 0.55, v: 0.7 }, { pv: 2, haut: 0.64, v: 0.52 }, { pv: 48, haut: 1.25, v: 0.24 }] as const;
export interface Bete { id: number; k: number; p: V3; pv: number; haut: number; de: number; blanc: number; chute: number; colle: number; phase: number }
export interface Trou { id: number; p: V3; n: V3; r: number; mur: number; de: number; bouche: number; prochain: number; grand?: boolean }
export type FaitI = { k: "trou" | "sort" | "touche" | "meurt" | "aie" | "bouche" | "syndic" | "repart"; p: V3; b?: number };
/** Each wave: how long, how often a hole, how many at once, how often somebody comes out, and who. */
export const VAGUES = [{ s: 40, trou: 5.2, max: 2, sort: 3.6, qui: [0, 0, 1] }, { s: 46, trou: 4.6, max: 3, sort: 3.4, qui: [0, 1, 2, 3] }, { s: 52, trou: 4, max: 4, sort: 3.2, qui: [0, 1, 2, 2, 3] }, { s: 80, trou: 8, max: 2, sort: 4.2, qui: [0, 2] }];
export class Invasion {
  t = 0;
  vague = 0;
  trous: Trou[] = [];
  betes: Bete[] = [];
  mal = 0;
  tues = 0;
  fini = false;
  gagne = true;
  faits: FaitI[] = [];
  /** Nobody has the number of somebody from the wave before. */
  private base = 0;
  private no = 0;
  private neuf = 1.2;
  private piece: Piece;
  private h: Hasard;
  constructor(piece: Piece, vague = 0, h: Hasard = Math.random) { (this.base = vague * 1000), (this.piece = piece), (this.vague = vague), (this.h = h); if (vague === 3) this.neuf = 7; }
  get reste() { return max(0, VAGUES[this.vague].s - this.t); }
  /** What is left of him, between two walls. */
  dossier: number = BETES[4].pv;
  get syndic() { return this.betes.find((b) => b.k === 4); }
  private perce(grand = false) {
    const { piece: P, h } = this; let mieux: { p: V3; n: V3; mur: number } | null = null, loin = -1;
    // Somewhere else than the last ones; never right behind the picture on the wall, nor under one's feet.
    for (let i = 0; i < 24; i++) { const haut = !grand && VAGUES[this.vague].qui.some((q) => q === 3) && h() < 0.28, c = h() * TAU - PI, v = vers(c, haut ? (35 + 25 * h()) * DEG : (grand ? -4 : -14 + 26 * h()) * DEG), q = touche(P, v); if ((q.mur === -1) || (abs(tour(c)) < 0.5 && !haut) || q.d < 1.1) continue; const d = min(3, ...this.trous.map((x) => ecart(x.p, q.p))) + 0.2 * h(); if (d > loin) (loin = d), (mieux = { p: q.p, n: q.n, mur: q.mur }); }
    if (!mieux) return; const r = grand ? 0.62 : 0.3, sol = -P.oeil, toit = P.haut - P.oeil, p: V3 = [...mieux.p]; if (mieux.mur >= 0) p[1] = max(sol + r * 0.9, min(toit - r, p[1]));
    this.trous.push({ id: this.base + ++this.no, p, n: mieux.n, r, mur: mieux.mur, de: this.t, bouche: 0, prochain: grand ? 1.6 : 1.3 + h(), grand }), this.faits.push({ k: "trou", p });
  }
  private sort(o: Trou, k: number) { const B = BETES[k], pv = k === 4 ? this.dossier : B.pv, p: V3 = [o.p[0] + o.n[0] * 0.12, o.p[1] - (o.mur === -2 ? 0 : B.haut * 0.4), o.p[2] + o.n[2] * 0.12]; this.betes.push({ id: this.base + ++this.no, k, p, pv, haut: B.haut, de: this.t, blanc: 0, chute: 0, colle: 0, phase: this.h() * 9 }), this.faits.push({ k: k === 4 ? "syndic" : "sort", p, b: k }); }
  pas(dt: number) {
    if (this.fini) return; this.t += dt; const V = VAGUES[this.vague], { piece: P, h } = this, sol = -P.oeil, toit = P.haut - P.oeil, boss = this.vague === 3;
    if (this.t > this.neuf && this.reste > 5) { if (boss && !this.no) this.perce(true); else if (this.trous.filter((o) => o.bouche < 1 && !o.grand).length < V.max) this.perce(); this.neuf = this.t + V.trou * (0.8 + 0.4 * h()); }
    if (boss && !this.no) this.perce(true);
    for (const o of this.trous) { if (o.bouche >= 1) continue; o.bouche = max(0, o.bouche - dt * 0.05); if ((o.prochain -= dt) > 0 || this.reste < 3) continue; if (o.grand) { if (!this.syndic) this.sort(o, 4); (o.prochain = 1e9), (o.bouche = 1); continue; } o.prochain = V.sort * (0.75 + 0.5 * h()), this.sort(o, o.mur === -2 ? 3 : V.qui.filter((q) => q !== 3)[floor(h() * V.qui.filter((q) => q !== 3).length)] ?? 0); }
    for (let i = this.betes.length; i--; ) {
      const b = this.betes[i], B = BETES[b.k], d = hypot(b.p[0], b.p[2]) || 1, age = this.t - b.de; (b.blanc = max(0, b.blanc - dt * 4)), (b.colle = max(0, b.colle - dt)); if (age < 0.55) continue;
      const v = B.v * (b.colle > 0 ? (b.k === 4 ? 0.4 : 0.12) : 1) * dt, c = 0.35 * sin(this.t * 1.7 + b.phase), ux = -b.p[0] / d, uz = -b.p[2] / d; (b.p[0] += (ux * cos(c) - uz * sin(c)) * v), (b.p[2] += (uz * cos(c) + ux * sin(c)) * v);
      if (b.k === 2) b.p[1] += (-0.35 + 0.22 * sin(this.t * 3 + b.phase) - b.p[1]) * min(1, dt * 1.6);
      else if (b.k === 3 && d > 1.5) b.p[1] = toit; else { b.chute += dt * 9; const y = max(sol, b.p[1] - b.chute * dt); if (y === sol) b.chute = 0; b.p[1] = y; }
      if (d < 0.6) this.betes.splice(i, 1), (this.mal += b.k === 4 ? 4 : 1), this.faits.push({ k: "aie", p: [...b.p], b: b.k }), b.k === 4 && ((this.fini = true), (this.gagne = false));
    }
    if (boss ? this.dossier <= 0 : this.reste <= 0 && !this.betes.length) this.fini = true; if (boss && this.t > V.s + 25) this.fini = true;
  }
  /** The middle of somebody, from where they stand. */
  static milieu = (b: Bete): V3 => [b.p[0], b.p[1] + (b.k === 3 && b.p[1] > 0.55 ? -1 : 1) * b.haut * 0.48, b.p[2]];
  tire(v: V3): Bete | null {
    let q: Bete | null = null, bas = 9; for (const b of this.betes) { const m = Invasion.milieu(b), d = hypot(...m), a = ecart(v, m) - atan((b.haut * 0.42) / d) - 2.6 * DEG; if (a < 0 && d < bas) (bas = d), (q = b); } if (!q) return null;
    (q.pv -= q.colle > 0 ? 2 : 1), (q.blanc = 1); const m = Invasion.milieu(q), d = hypot(q.p[0], q.p[2]) || 1; if (q.k !== 4) (q.p[0] += (q.p[0] / d) * 0.12), (q.p[2] += (q.p[2] / d) * 0.12);
    // Twice, he goes back to look for another paper, and comes out somewhere else.
    if (q.k === 4) { const tiers = BETES[4].pv / 3, avant = Math.ceil(this.dossier / tiers); this.dossier = max(0, q.pv); if (q.pv > 0 && Math.ceil(q.pv / tiers) < avant) { this.betes.splice(this.betes.indexOf(q), 1), this.faits.push({ k: "repart", p: m, b: 4 }), this.trous.forEach((o) => o.grand && ((o.grand = false), (o.bouche = 9))), this.perce(true); return q; } }
    if (q.pv <= 0) this.betes.splice(this.betes.indexOf(q), 1), this.tues++, this.faits.push({ k: "meurt", p: m, b: q.k }); else this.faits.push({ k: "touche", p: m, b: q.k }); return q;
  }
  /** Plaster: on a hole it fills, on somebody it sticks. */
  platre(v: V3, dt: number): Trou | Bete | null {
    for (const b of this.betes) if (ecart(v, Invasion.milieu(b)) < atan((b.haut * 0.4) / hypot(...b.p)) + 2 * DEG && b.k !== 2) return (b.colle = b.k === 4 ? 0.9 : 1.4), b;
    let q: Trou | null = null, a = 9; for (const o of this.trous) { const e = ecart(v, o.p) - atan(o.r / hypot(...o.p)) - 2 * DEG; if (o.bouche < 1 && !o.grand && e < 0 && e < a) (a = e), (q = o); } if (!q) return null;
    (q.bouche += dt / 1.5); if (q.bouche >= 1) (q.bouche = 9), this.faits.push({ k: "bouche", p: q.p }); return q;
  }
}

/** Walls that change hands. */
export class Fresque {
  readonly points: { v: V3; w: Moi | -1 }[] = [];
  readonly cadres: { v: V3; p: V3; n: V3; w: Moi | -1; de: number }[] = [];
  readonly gagnes = [0, 0];
  jets = 0;
  private piece: Piece;
  constructor(piece: Piece, h: Hasard = Math.random, n = 900) {
    this.piece = piece; const P = piece, s = -P.oeil, H = P.haut, L = P.coins.map((a, i) => { const b = P.coins[(i + 1) % P.coins.length]; return hypot(b[0] - a[0], b[1] - a[1]); }), X = P.coins.map((c) => c[0]), Z = P.coins.map((c) => c[1]), sol = P.coins.reduce((q, a, i) => { const b = P.coins[(i + 1) % P.coins.length]; return q + abs(a[0] * b[1] - a[1] * b[0]) / 2; }, 0), tout = L.reduce((q, l) => q + l * H, 0) + 2 * sol;
    // As many points as there are square metres, floor and ceiling included.
    L.forEach((l, i) => { const a = P.coins[i], b = P.coins[(i + 1) % P.coins.length]; for (let k = 0; k < (n * l * H) / tout; k++) { const u = h(); this.points.push({ v: [a[0] + (b[0] - a[0]) * u, s + H * h(), a[1] + (b[1] - a[1]) * u], w: -1 }); } });
    for (const y of [s, s + H]) for (let k = 0, o = 0; k < (n * sol) / tout && o < 9000; o++) { const x = min(...X) + (max(...X) - min(...X)) * h(), z = min(...Z) + (max(...Z) - min(...Z)) * h(); if (P.coins.every((a, i) => { const m = dedans(P, i); return (x - a[0]) * m[0] + (z - a[1]) * m[2] > 0; })) this.points.push({ v: [x, y, z], w: -1 }), k++; }
  }
  jette(v: V3, r: number, w: Moi): number { this.jets++; let n = 0; const c = cos(r), l = hypot(...v); for (const p of this.points) if ((p.v[0] * v[0] + p.v[1] * v[1] + p.v[2] * v[2]) / (hypot(...p.v) * l) > c && p.w !== w) (p.w = w), n++; for (const q of this.cadres) if (q.w < 0 && ecart(q.v, v) < r * 0.9) (q.w = w), this.gagnes[w]++; return n; }
  /** A gilded frame, somewhere behind them. */
  cadre(t: number, h: Hasard = Math.random) { const v = vers((h() < 0.5 ? 1 : -1) * (1 + 2 * h()), (-6 + 22 * h()) * DEG), q = touche(this.piece, v); this.cadres.push({ v, p: q.p, n: q.n, w: -1, de: t }); }
  /** Hundredths of the room, each; a frame is worth five. */
  parts(): [number, number] { const n = this.points.length, q = [0, 0]; for (const p of this.points) if (p.w >= 0) q[p.w]++; return [0, 1].map((i) => Math.round((q[i] / n) * 100) + 5 * this.gagnes[i]) as [number, number]; }
}

/** Somebody, in the corner, at night. */
export interface Rode { k: number; a: number; d: number; tete: boolean; vu: number; de: number; dort: number; pas: number }
export const NUITS_L = [{ qui: 1, chasse: 4, patience: 4.8, tete: 0, noir: 0 }, { qui: 1, chasse: 6, patience: 3.8, tete: 0.5, noir: 1 }, { qui: 2, chasse: 9, patience: 4.6, tete: 0.4, noir: 1 }];
export class Rodeurs {
  t = 0;
  l: Rode[] = [];
  chasses = 0;
  prises = 0;
  pile: [number, number] = [1, 1];
  fini = false;
  faits: { k: "la" | "pas" | "vu" | "part" | "prend"; i: number }[] = [];
  readonly n: (typeof NUITS_L)[number];
  private piece: Piece;
  private h: Hasard;
  private seul: number;
  constructor(piece: Piece, no: number, h: Hasard = Math.random, seul = 1) { (this.piece = piece), (this.n = NUITS_L[no]), (this.h = h), (this.seul = seul); for (let i = 0; i < this.n.qui; i++) this.l.push({ k: i ? 1 : no === 1 ? 2 : 0, a: 0, d: 9, tete: false, vu: 0, de: 0, dort: 2.5 + i * 5, pas: 0 }); }
  /** As far as the furniture lets one stand. */
  private loin(a: number) { return max(1.3, touche(this.piece, vers(a, 0)).d - 0.35); }
  ou(b: Rode): V3 { return [b.d * sin(b.a), b.tete ? this.piece.haut - this.piece.oeil : -this.piece.oeil, -b.d * cos(b.a)]; }
  private pose(b: Rode, d: number) { const { h } = this; let a = 0; for (let i = 0; i < 20; i++) { a = h() * TAU - PI; if (abs(a) > 0.7 && this.l.every((x) => x === b || x.dort > 0 || abs(tour(x.a - a)) > 1)) break; } (b.a = a), (b.d = min(this.loin(a), d)), (b.tete = h() < this.n.tete), (b.vu = 0), (b.pas = this.n.patience * (0.8 + 0.4 * h())), (b.de = this.t); }
  /** `lampes`: where each of them points, and whether it is lit. */
  pas(dt: number, lampes: { c: number; p: number; b: boolean }[]) {
    if (this.fini) return; this.t += dt; const on = lampes.map((x, i) => { const oui = x.b && this.pile[i] > 0.02; this.pile[i] = max(0, min(1, this.pile[i] + dt * (oui ? -1 / 13 : 1 / 16))); return oui; });
    this.l.forEach((b, i) => {
      if (b.dort > 0) { if ((b.dort -= dt) <= 0) this.pose(b, 9), this.faits.push({ k: "la", i }); return; }
      const p = this.ou(b), m: V3 = [p[0], p[1] + (b.tete ? -0.95 : 0.95), p[2]], larg = atan(0.55 / b.d) + 7 * DEG, vu = lampes.map((x, n) => on[n] && ecart(vers(x.c, x.p), m) < larg), n = vu.filter(Boolean).length;
      // One pair of eyes holds it still. It takes two to make it leave.
      if (n) { if (!b.vu && this.t - b.de > 0.4) this.faits.push({ k: "vu", i }); (b.vu = max(0.02, min(1, b.vu + (dt * (n > 1 ? 1 : 0)) / 1.3))); if (b.vu >= 1 || (n === 1 && this.seul > 1)) { this.chasses++, this.faits.push({ k: "part", i }), (b.dort = 1.6 + 2.6 * this.h()), (b.vu = 0); if (this.chasses >= this.n.chasse) this.fini = true; } return; }
      b.vu = max(0, b.vu - dt * 0.8); if ((b.pas -= dt) > 0) return;
      if (b.d < 1.25) { this.prises++, this.faits.push({ k: "prend", i }); for (const x of this.l) (x.dort = 5 + 3 * this.h()), (x.vu = 0); return; }
      const d = max(0.95, b.d - 0.75); if (this.h() < 0.4) this.pose(b, d + 0.2); (b.d = min(b.d, d)), (b.pas = this.n.patience * (0.75 + 0.4 * this.h()) * (b.d < 1.3 ? 0.8 : 1)), this.faits.push({ k: "pas", i });
    });
  }
}
export const reperes = { cap };
