// The room one is standing in: a few corners, a ceiling, and pictures of it all, seen from the middle. Metres; straight ahead (-z) is the wall of the game.
export type V3 = [x: number, y: number, z: number];
/** Right, up, forward of a telephone, in the room. */
export type Pose = readonly [V3, V3, V3];
export interface Piece {
  /** Where the walls meet, on the floor, clockwise from above. */
  coins: [x: number, z: number][];
  /** From the floor to the ceiling, and from the floor to the eye. */
  haut: number;
  oeil: number;
}
export const OEIL = 1.4, DEG = Math.PI / 180;
const { abs, atan2, cos, exp, hypot, log, max, min, PI, sin, sqrt, tan } = Math;
export const dot = (a: V3 | readonly number[], b: V3 | readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const norme = (v: V3): V3 => { const l = hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
export const croix = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Between -PI and PI. */
export const tour = (a: number) => a - 2 * PI * Math.round(a / (2 * PI));
export const vers = (cap: number, pente: number): V3 => [sin(cap) * cos(pente), sin(pente), -cos(cap) * cos(pente)];
export const cap = (v: V3) => atan2(v[0], -v[2]);
export const pente = (v: V3) => Math.asin(max(-1, min(1, v[1] / (hypot(...v) || 1))));
export const ecart = (a: V3, b: V3) => Math.acos(max(-1, min(1, dot(norme(a), norme(b)))));

/** What the telephone says of itself, in degrees, made into three arrows. `z`: how far its north is from ours. */
export function oriente(a: number, b: number, c: number, ecran = 0, z = 0): Pose {
  const A = a * DEG, B = b * DEG, C = c * DEG, cA = cos(A), sA = sin(A), cB = cos(B), sB = sin(B), cC = cos(C), sC = sin(C);
  // East, north, sky of each of its three sides.
  const x: V3 = [cA * cC - sA * sB * sC, sA * cC + cA * sB * sC, -cB * sC], y: V3 = [-cB * sA, cA * cB, sB], n: V3 = [cC * sA * sB + cA * sC, sA * sC - cA * cC * sB, cB * cC];
  const e = ecran * DEG, ce = cos(e), se = sin(e), cz = cos(z), sz = sin(z);
  const chez = (v: V3): V3 => { const X = v[0], Z = -v[1]; return [X * cz - Z * sz, v[2], X * sz + Z * cz]; };
  return [chez([x[0] * ce + y[0] * se, x[1] * ce + y[1] * se, x[2] * ce + y[2] * se]), chez([y[0] * ce - x[0] * se, y[1] * ce - x[1] * se, y[2] * ce - x[2] * se]), chez([-n[0], -n[1], -n[2]])];
}
/** Straight, from two angles: what a finger or a drawing needs. */
export const pose = (c: number, p: number): Pose => { const f = vers(c, p), r: V3 = [cos(c), 0, sin(c)]; return [r, croix(r, f), f]; };
/** Where something is on the picture: right and up, in focal lengths; null behind. */
export function voit(q: Pose, v: V3): [x: number, y: number, z: number] | null {
  const z = dot(q[2], v);
  return z > 0.02 ? [dot(q[0], v) / z, dot(q[1], v) / z, z] : null;
}
/** Where one looks, on the floor. */
export function auSol(c: number, p: number, oeil = OEIL): [x: number, z: number] {
  const d = max(0.7, min(8, oeil / tan(max(8 * DEG, -p))));
  return [d * sin(c), -d * cos(c)];
}
/** Four directions and four rough distances: the right-angled room that suits them best. An eye measures angles well, and distances badly. */
export function redresse(vus: [x: number, z: number][]): [x: number, z: number][] {
  const l = vus.map(([x, z]) => ({ c: atan2(x, -z), d: hypot(x, z) })).sort((a, b) => a.c - b.c), brut = l.map(({ c, d }): [number, number] => [d * sin(c), -d * cos(c)]);
  if (l.length !== 4) return brut;
  // Which way it is turned, how far the four walls are.
  const coins = (q: number[]): [number, number][] => { const ca = cos(q[0]), sa = sin(q[0]); return ([[-q[1], -q[3]], [q[2], -q[3]], [q[2], q[4]], [-q[1], q[4]]] as const).map(([x, z]) => [x * ca - z * sa, x * sa + z * ca]); };
  const prix = (q: number[]) => { if (q.slice(1).some((x) => x < 0.35)) return 1e9; const r = coins(q).map(([x, z]) => ({ c: atan2(x, -z), d: hypot(x, z) })).sort((a, b) => a.c - b.c); let s = 1e9; for (let k = 0; k < 4; k++) s = min(s, l.reduce((n, p, i) => { const o = r[(i + k) % 4]; return n + (tour(o.c - p.c) / (1.2 * DEG)) ** 2 + (log(o.d / p.d) / 0.22) ** 2; }, 0)); return s; };
  let mieux: number[] = [], bas = 1e9;
  for (let a0 = -40; a0 <= 45; a0 += 17) {
    let q = [a0 * DEG, 2, 2, 2, 2], s = prix(q);
    for (let pas = 1; pas > 0.0006; ) { let va = false; for (let i = 0; i < 5; i++) for (const o of [1, -1]) { const n = [...q]; n[i] += o * pas * (i ? 1 : 0.5); const p = prix(n); if (p < s) (s = p), (q = n), (va = true); } if (!va) pas *= 0.5; }
    if (s < bas) (bas = s), (mieux = q);
  }
  // A room that is really not square stays the way it was seen.
  return bas < 60 ? coins(mieux) : brut;
}
/** The first thing one meets, from anywhere inside: a wall (its number), the floor (-1), the ceiling (-2). */
export function touche(p: Piece, v: V3, de: V3 = [0, 0, 0]): { p: V3; mur: number; d: number; n: V3 } {
  const sol = -p.oeil, toit = p.haut - p.oeil; let d = v[1] < -1e-6 ? (sol - de[1]) / v[1] : v[1] > 1e-6 ? (toit - de[1]) / v[1] : 1e9, mur = v[1] < 0 ? -1 : -2, n: V3 = [0, mur === -1 ? 1 : -1, 0];
  p.coins.forEach((a, i) => { const b = p.coins[(i + 1) % p.coins.length], ex = b[0] - a[0], ez = b[1] - a[1], k = v[0] * ez - v[2] * ex; if (abs(k) < 1e-9) return; const t = ((a[0] - de[0]) * ez - (a[1] - de[2]) * ex) / k, u = ((a[0] - de[0]) * v[2] - (a[1] - de[2]) * v[0]) / k; if (t > 1e-4 && t < d && u >= -1e-6 && u <= 1 + 1e-6) (d = t), (mur = i), (n = dedans(p, i)); });
  return { p: [de[0] + v[0] * d, de[1] + v[1] * d, de[2] + v[2] * d], mur, d, n };
}
/** Out of the wall, into the room. */
export function dedans(p: Piece, i: number): V3 {
  const a = p.coins[i], b = p.coins[(i + 1) % p.coins.length], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, n: V3 = [(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l];
  return a[0] * n[0] + a[1] * n[2] < 0 ? n : [-n[0], 0, -n[2]];
}
/** The room of someone who would rather not show theirs. */
export const TEMOIN: Piece = { coins: [[-2.3, -2.4], [2.5, -2.4], [2.5, 2.2], [-2.3, 2.2]], haut: 2.5, oeil: OEIL };
export const lecture = (x: unknown): Piece | null => {
  const p = x as Piece | null, n = (v: unknown, a: number, b: number) => typeof v === "number" && v >= a && v <= b;
  return p && Array.isArray(p.coins) && p.coins.length >= 3 && p.coins.length <= 8 && p.coins.every((c) => Array.isArray(c) && n(c[0], -9, 9) && n(c[1], -9, 9)) && n(p.haut, 1.8, 6) && n(p.oeil, 0.5, 2.2) ? p : null;
};

// --- Pictures that must meet ----------------------------------------------------------------------
export interface Cliche360 {
  /** Grey, small: `w` by `h`, from 0 to 255. */
  gris: Float32Array | number[];
  w: number;
  h: number;
  pose: Pose;
}
/** Half the height of the picture, in focal lengths: what an iPhone films, unless told otherwise. */
export const DEMI = tan(32.5 * DEG);
const lit = (c: Cliche360, x: number, y: number) => { const X = x * (c.w - 1), Y = y * (c.h - 1), a = min(c.w - 2, X | 0), b = min(c.h - 2, Y | 0), u = X - a, v = Y - b, g = c.gris, k = b * c.w + a; return (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + c.w] * (1 - u) + g[k + c.w + 1] * u) * v; };
/** How badly two of them agree, where both can see: 0 the same, 2 opposites. Light does not matter, shapes do. */
export function desaccord(a: Cliche360, b: Cliche360, demi: number): number {
  const A: number[] = [], B: number[] = [], ra = (demi * a.w) / a.h, rb = (demi * b.w) / b.h;
  for (let i = 0; i < 26; i++) for (let k = 0; k < 22; k++) {
    const x = ((i + 0.5) / 26) * 2 - 1, y = ((k + 0.5) / 22) * 1.6 - 0.8, [r, u, f] = a.pose, v: V3 = [0, 1, 2].map((n) => f[n] + r[n] * x * ra + u[n] * y * demi) as V3, q = voit(b.pose, v);
    if (!q || abs(q[0]) > rb * 0.99 || abs(q[1]) > demi * 0.99) continue;
    A.push(lit(a, (x + 1) / 2, (1 - y) / 2)), B.push(lit(b, (q[0] / rb + 1) / 2, (1 - q[1] / demi) / 2));
  }
  if (A.length < 40) return 1;
  const m = (l: number[]) => l.reduce((s, x) => s + x, 0) / l.length, ma = m(A), mb = m(B); let ab = 0, aa = 0, bb = 0;
  for (let i = 0; i < A.length; i++) (ab += (A[i] - ma) * (B[i] - mb)), (aa += (A[i] - ma) ** 2), (bb += (B[i] - mb) ** 2);
  // Two bare walls say nothing, whichever way they are laid.
  return aa / A.length < 9 || bb / A.length < 9 ? 1 : 1 - ab / sqrt(aa * bb);
}
/** A telephone opens its eye wide in the dark, and closes it at the window: how much to give back to each, so that a wall keeps one colour. */
export function egalise(l: Cliche360[], demi: number): number[] {
  const n = l.length, liens: [number, number, number][] = [], k = l.map(() => 0);
  for (let i = 0; i < n; i++) for (let o = i + 1; o < n; o++) {
    if (ecart(l[i].pose[2], l[o].pose[2]) > 55 * DEG) continue;
    const a = l[i], b = l[o], ra = (demi * a.w) / a.h, rb = (demi * b.w) / b.h, [r, u, f] = a.pose; let A = 0, B = 0, N = 0;
    for (let x = -0.9; x <= 0.9; x += 0.15) for (let y = -0.9; y <= 0.9; y += 0.12) { const q = voit(b.pose, [0, 1, 2].map((m) => f[m] + r[m] * x * ra + u[m] * y * demi) as V3); if (q && abs(q[0]) < rb * 0.95 && abs(q[1]) < demi * 0.95) (A += lit(a, (x + 1) / 2, (1 - y) / 2) + 4), (B += lit(b, (q[0] / rb + 1) / 2, (1 - q[1] / demi) / 2) + 4), N++; }
    if (N > 12) liens.push([i, o, Math.log(B / A)]);
  }
  for (let t = 0; t < 120; t++) for (let i = 0; i < n; i++) { let s = 0, w = 0.25; for (const [a, b, d] of liens) if (a === i) (s += k[b] + d), w++; else if (b === i) (s += k[a] - d), w++; k[i] = s / w; }
  return k.map((x) => exp(max(-0.7, min(0.7, x))));
}
export const tourne = (q: Pose, c: number, p: number): Pose => {
  const autour = (v: V3): V3 => [v[0] * cos(c) - v[2] * sin(c), v[1], v[0] * sin(c) + v[2] * cos(c)], [r, u, f] = q, cp = cos(p), sp = sin(p);
  return [autour(r), autour([0, 1, 2].map((n) => u[n] * cp - f[n] * sp) as V3), autour([0, 1, 2].map((n) => f[n] * cp + u[n] * sp) as V3)];
};
/** All the way round, picture after picture: how wide the lens is, then a nudge for each so that they meet. The work is given in small bits. */
export function* raccorde(l: Cliche360[]): Generator<number, { demi: number; poses: Pose[] }> {
  const n = l.length, paires = l.map((_, i) => [i, (i + 1) % n] as const).filter(([a, b]) => a !== b && ecart(l[a].pose[2], l[b].pose[2]) < 60 * DEG), P = max(1, paires.length), total = 20 + 1 + P; let fait = 0;
  /** How far the second one has to turn to follow the first, and how sure that is. */
  const suit = (a: number, b: number, demi: number, pas: number, large: number, haut = 0): { c: number; p: number; s: number } => { let m = { c: 0, p: 0, s: 9 }; for (let y = -haut; y <= haut; y++) for (let x = -large; x <= large; x++) { const d = desaccord(l[a], { ...l[b], pose: tourne(l[b].pose, x * pas * DEG, y * pas * DEG) }, demi) + 0.002 * (abs(x) + abs(y)) * pas; if (d < m.s) m = { c: x * pas, p: y * pas, s: d }; } return m; };
  // With the right lens, all the nudges of a full turn add up to nothing.
  let demi = DEMI, bas = 1e9;
  for (let i = 0; i < 20; i++) { const d = tan((25 + i * 0.75) * DEG), v = paires.map(([a, b]) => suit(a, b, d, 0.8, 4)), sur = v.filter((x) => x.s < 0.7), q = sur.reduce((o, x) => o + x.s, 0) / max(1, sur.length) + 0.25 * abs(sur.reduce((o, x) => o + x.c, 0) / max(1, sur.length)); if (sur.length >= P * 0.4 && q < bas) (bas = q), (demi = d); yield ++fait / total; }
  const liens: { a: number; b: number; c: number; p: number; w: number }[] = [];
  for (const [a, b] of paires) { const g = suit(a, b, demi, 0.9, 4, 2), l2 = g.s < 0.6 ? g : null; if (l2) { let m = l2; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const c = g.c + x * 0.25, p = g.p + y * 0.25, d = desaccord(l[a], { ...l[b], pose: tourne(l[b].pose, c * DEG, p * DEG) }, demi); if (d < m.s) m = { c, p, s: d }; } liens.push({ a, b, c: m.c, p: m.p, w: 1 - m.s }); } yield ++fait / total; }
  // What each of them has to give, so that everybody is nearly happy; the gyroscope keeps a say.
  const c = l.map(() => 0), p = l.map(() => 0);
  for (let k = 0; k < 200; k++) for (let i = 0; i < n; i++) { let W = 0.12, C = 0, Q = 0; for (const x of liens) if (x.b === i) (W += x.w), (C += x.w * (c[x.a] + x.c)), (Q += x.w * (p[x.a] + x.p)); else if (x.a === i) (W += x.w), (C += x.w * (c[x.b] - x.c)), (Q += x.w * (p[x.b] - x.p)); (c[i] = C / W), (p[i] = Q / W); }
  yield 1;
  return { demi, poses: l.map((x, i) => tourne(x.pose, c[i] * DEG, p[i] * DEG)) };
}
export const doux = (de: number, a: number, dt: number, k = 8) => a + (de - a) * exp(-dt * k);
