// How Marcel is drawn: feathers, joints, and a face. What he does with them is decided in `marcel.ts`.
import { abs, atan2, box, clamp, cos, disc, exp, floor, hypot, lerp, max, min, PI, sin, smooth, sqrt, TAU, type G } from "./pinceau";

export const ROSE = "#ff7d9f", CLAIR = "#ff9db6", VIF = "#ff5480", PALE = "#ffc2cf", OMBRE = "#d8406f", CREUX = "#b52c5c", ENCRE = "#2b1230";
export type P = readonly [number, number];
export type Teinte = (c: string) => string;
/** One feather, from its root, `a` being where it points. */
export function plume(g: G, x: number, y: number, l: number, w: number, a: number) { g.beginPath(), penne(g, x, y, l, w, a), g.fill(); }
/** The same, added to the path: a whole row is filled at once. */
function penne(g: G, x: number, y: number, l: number, w: number, a: number) {
  const c = cos(a), s = sin(a), p = (u: number, v: number): P => [x + u * c - v * s, y + u * s + v * c], [a0, a1] = [p(l * 0.25, -w * 1.15), p(l * 0.86, -w * 0.95)], t = p(l, 0), [b0, b1] = [p(l * 0.86, w * 0.95), p(l * 0.25, w * 1.15)], r = p(0, -w * 0.45), q = p(0, w * 0.45);
  g.moveTo(r[0], r[1]), g.bezierCurveTo(a0[0], a0[1], a1[0], a1[1], t[0], t[1]), g.bezierCurveTo(b0[0], b0[1], b1[0], b1[1], q[0], q[1]), g.closePath();
}
/** Two bones that always reach: where the joint is. `s`: on which side it bends. */
export function pli(x: number, y: number, hx: number, hy: number, l: number, s: number): P {
  const d = max(1, hypot(hx - x, hy - y)), L = max(l, d / 1.985), h = sqrt(max(0, L * L - (d * d) / 4)) * s;
  return [(x + hx) / 2 - ((hy - y) / d) * h, (y + hy) / 2 + ((hx - x) / d) * h];
}
/** A limb whose width changes on the way, with round ends. */
function membre(g: G, x: number, y: number, a: number, X: number, Y: number, b: number) {
  const r = atan2(Y - y, X - x);
  g.beginPath(), g.arc(x, y, a, r + PI / 2, r + PI * 1.5), g.arc(X, Y, b, r - PI / 2, r + PI / 2), g.closePath(), g.fill();
}
/** A leg: thigh, joint, shin, three toes and what is between them. `leve`: how much the foot hangs. */
export function patte(g: G, x: number, y: number, fx: number, fy: number, leve: number, fonce: string, clair: string) {
  const [kx, ky] = pli(x, y, fx, fy - 9, 95.5, 1);
  g.fillStyle = clair, membre(g, x, y, 12, kx, ky, 6), membre(g, kx, ky, 6.5, fx, fy - 9, 5.5);
  g.fillStyle = fonce, disc(g, kx, ky, 10.5, 9.5), g.fill();
  const r = 0.95 * leve, c = cos(r), s = sin(r), p = (u: number, v: number): P => [fx + u * c - v * s, fy - 6 + u * s + v * c], q = [p(-18, 5), p(-5, -10), p(24, -6), p(66, 6), p(48, 2), p(41, 11), p(28, 5), p(14, 12), p(4, 5)];
  g.beginPath(), g.moveTo(q[0][0], q[0][1]), g.quadraticCurveTo(q[1][0], q[1][1], q[2][0], q[2][1]), g.lineTo(q[3][0], q[3][1]);
  for (let i = 4; i < 9; i += 2) { const e = q[i], f = q[i + 1] ?? q[0]; g.quadraticCurveTo(e[0], e[1], f[0], f[1]); }
  g.closePath(), g.fill();
}
/** Tail: seven feathers in a fan. `o`: how open, `r`: how late it is on the rest of him. */
export function queue(g: G, c: Teinte, t: number, o: number, r: number) {
  const pose = (i: number, l: number, w: number, col: string) => ((g.fillStyle = c(col)), plume(g, -84, -16, l, w, PI + 0.42 + (i - 2.5) * (0.24 + 0.07 * o) + 0.045 * sin(t * 1.9 - i * 0.55) + r * (0.6 + 0.1 * i)));
  for (let i = 0; i < 6; i++) pose(i, 116 - 7 * abs(i - 3), 15, i % 2 ? OMBRE : CREUX);
  for (let i = 0; i < 5; i++) pose(i + 0.5, 84 - 6 * abs(i - 2), 13, i % 2 ? VIF : "#f2638a");
}
export interface Buste { gilet: string; revers: string; paillette: string; t: number }
/** The body, and the waistcoat of a man who has known better days. */
export function buste(g: G, c: Teinte, b: Buste) {
  // As itself, it never changes: one picture. Green, blue or burnt, it is painted for good.
  if (c(ROSE) !== ROSE) corps(g, c, b);
  else {
    let p = peints.get(b.gilet);
    if (!p) { const k = document.createElement("canvas"), h = k.getContext("2d")!; (k.width = 540), (k.height = 420), h.scale(2, 2), h.translate(134, 112), corps(h, c, b), peints.set(b.gilet, (p = k)); }
    g.drawImage(p, -134, -112, 270, 210);
  }
  const { t } = b;
  for (let i = 0; i < 30; i++) {
    const a = (i * 0.618 * TAU) % TAU, r = 100 * sqrt((i + 0.5) / 30), x = 36 + cos(a) * r, y = 2 + sin(a) * r * 0.78, e = max(0, sin(t * 2.4 + i * 1.9)) ** 6;
    if (e < 0.04 || x < -24 + abs(y) * 0.06 || hypot(x / 112, (y + 6) / 86) > 0.9) continue;
    g.fillStyle = "#fff6df", (g.globalAlpha = e), disc(g, x, y, 2.3 + e * 2.4), g.fill();
  }
  g.globalAlpha = 1;
}
const peints = new Map<string, HTMLCanvasElement>();
function corps(g: G, c: Teinte, { gilet, revers, paillette }: Buste) {
  const peau = g.createLinearGradient(-70, -90, 40, 96), tour = () => (g.beginPath(), g.moveTo(-126, -30), g.bezierCurveTo(-98, -98, 34, -116, 90, -58), g.bezierCurveTo(134, -6, 88, 86, 4, 84), g.bezierCurveTo(-72, 82, -116, 34, -126, -30), g.closePath());
  peau.addColorStop(0, c("#ffa6bc")), peau.addColorStop(0.5, c("#ff7295")), peau.addColorStop(1, c("#e8426f")), (g.fillStyle = peau), tour(), g.fill();
  g.save(), tour(), g.clip();
  // Down, in rows: each one lies on the next.
  for (let r = 3; r--; ) for (let i = 0; i < 5; i++) {
    const x = -104 + r * 27 + (i % 2) * 5, y = -58 + i * 27 + r * 3;
    g.fillStyle = c(["#ffa9be", "#ff8fab", "#fb7897"][r]), g.globalAlpha = 0.55, disc(g, x, y, 23, 16, 0.25), g.fill(), (g.fillStyle = c(["#ff93ae", "#ff7d9c", "#f2668a"][r])), (g.globalAlpha = 1), disc(g, x + 3, y - 4, 21, 14, 0.25), g.fill();
  }
  const tissu = g.createLinearGradient(-30, -80, 70, 90); tissu.addColorStop(0, revers), tissu.addColorStop(0.35, gilet), tissu.addColorStop(1, gilet);
  g.fillStyle = tissu, g.beginPath(), g.moveTo(-34, -124), g.bezierCurveTo(-54, -20, -32, 52, 6, 112), g.lineTo(170, 112), g.lineTo(170, -120), g.fill();
  for (let i = 0; i < 30; i++) {
    const a = (i * 0.618 * TAU) % TAU, r = 100 * sqrt((i + 0.5) / 30), x = 36 + cos(a) * r, y = 2 + sin(a) * r * 0.78;
    if (x < -24 + abs(y) * 0.06) continue;
    g.fillStyle = paillette, (g.globalAlpha = 0.34), disc(g, x, y, 2.4), g.fill();
  }
  g.globalAlpha = 1;
  // The edge, stitched in gold; then the shade that makes it all round.
  g.strokeStyle = "#ffd23f", (g.lineWidth = 4), g.beginPath(), g.moveTo(-34, -124), g.bezierCurveTo(-54, -20, -32, 52, 6, 112), g.stroke();
  const o = g.createRadialGradient(-6, -54, 60, 0, -10, 142); o.addColorStop(0, "rgba(40,8,48,0)"), o.addColorStop(0.62, "rgba(40,8,48,.04)"), o.addColorStop(1, "rgba(40,8,48,.42)");
  g.fillStyle = o, g.fillRect(-140, -124, 290, 230), g.restore();
  for (let i = 0; i < 3; i++) (g.fillStyle = "#b8791a"), disc(g, 60 - i * 5, 4 + i * 25, 6.4), g.fill(), (g.fillStyle = "#ffd95a"), disc(g, 59 - i * 5, 2.5 + i * 25, 5.4), g.fill();
}
export interface Cou { gauche: [number, number][]; droite: [number, number][] }
/** The neck, as two edges. `gonfle`: how much wider, at each place from 0 (body) to 1 (head). */
export function cou(bx: number, by: number, hx: number, hy: number, r: number, gonfle: (q: number) => number, N = 28): Cou {
  const gauche: [number, number][] = [], droite: [number, number][] = [], k = clamp((by - hy) / 250, 0.35, 1.1), A: P = [bx - 6, by + 26], B: P = [bx + 122, by - 66], C: P = [hx - 158 * k + sin(r) * 60, lerp(by, hy, 0.54)], D: P = [hx - 12, hy + 12];
  for (let i = 0; i <= N; i++) {
    const q = i / N, u = 1 - q, a = u ** 3, b = 3 * q * u * u, c = 3 * q * q * u, d = q ** 3, x = a * A[0] + b * B[0] + c * C[0] + d * D[0], y = a * A[1] + b * B[1] + c * C[1] + d * D[1];
    const tx = u * u * (B[0] - A[0]) + 2 * q * u * (C[0] - B[0]) + q * q * (D[0] - C[0]), ty = u * u * (B[1] - A[1]) + 2 * q * u * (C[1] - B[1]) + q * q * (D[1] - C[1]), l = hypot(tx, ty) || 1, w = lerp(45, 24, smooth(q * 1.15)) + gonfle(q);
    gauche.push([x - (ty / l) * w, y + (tx / l) * w]), droite.push([x + (ty / l) * w, y - (tx / l) * w]);
  }
  return { gauche, droite };
}
const bande = (g: G, a: P[], b: P[]) => { g.beginPath(), a.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let i = b.length; i--; ) g.lineTo(b[i][0], b[i][1]); g.closePath(), g.fill(); };
export function peintCou(g: G, c: Teinte, { gauche: L, droite: R }: Cou) {
  const N = L.length - 1, m = (i: number, k: number): P => [lerp(R[i][0], L[i][0], k), lerp(R[i][1], L[i][1], k)], [x, y] = m(0, 0.5);
  g.fillStyle = c(ROSE), bande(g, L, R);
  // Light on one side, shade on the other: a tube, not a ribbon.
  const l: P[][] = [[], [], [], []];
  for (let i = 0; i <= N; i++) { const f = sin(min(1, i / N) * PI) ** 0.6; l[0].push(m(i, 1)), l[1].push(m(i, 1 - 0.3 * f)), l[2].push(m(i, 0.16)), l[3].push(m(i, 0.16 + 0.14 * f)); }
  g.fillStyle = c("#ee5f86"), bande(g, l[0], l[1]), (g.fillStyle = c("#ffb3c5")), bande(g, l[2], l[3]);
  // A ruff, where it comes out of the waistcoat.
  for (let k = 2; k--; ) for (let i = 0; i < 6; i++) { const a = 2.75 - i * 0.44 - k * 0.2; g.fillStyle = c(k ? "#ee5f86" : i % 2 ? CLAIR : ROSE), plume(g, x + 2 + cos(a) * 14, y - 16 + sin(a) * 6, 42 + k * 9, 14, a); }
}
/** A bow tie. `a`: how it hangs, `v`: how much it flaps. */
export function noeud(g: G, x: number, y: number, a: number, v: number) {
  g.save(), g.translate(x, y), g.rotate(a);
  for (const k of [-1, 1]) {
    g.save(), g.rotate(v * k * 0.4), (g.fillStyle = "#1fb5a8"), g.beginPath(), g.moveTo(0, 0), g.bezierCurveTo(k * 18, -30, k * 44, -34, k * 50, -20), g.quadraticCurveTo(k * 42, 0, k * 50, 21), g.bezierCurveTo(k * 44, 34, k * 18, 28, 0, 0), g.fill();
    g.fillStyle = "#17948b", g.beginPath(), g.moveTo(0, 0), g.quadraticCurveTo(k * 30, 6, k * 47, 12), g.quadraticCurveTo(k * 50, 18, k * 50, 21), g.bezierCurveTo(k * 44, 34, k * 18, 28, 0, 0), g.fill();
    g.fillStyle = "rgba(255,255,255,.26)", disc(g, k * 30, -18, 10, 4, -k * 0.2), g.fill(), g.restore();
  }
  g.fillStyle = "#127f78", box(g, -10, -12, 20, 24, 8), g.fill(), (g.fillStyle = "rgba(255,255,255,.22)"), box(g, -6, -9, 6, 13, 3), g.fill(), g.restore();
}
export interface Aile { x: number; y: number; hx: number; hy: number; l: number; cote: number; traine: number; c: readonly [string, string, string, string]; t: number }
/** Small feathers on the shoulder, each one over the next. */
function couvre(g: G, x: number, y: number, X: number, Y: number, c: string) {
  const a = atan2(Y - y, X - x); g.fillStyle = c, (g.globalAlpha = 0.45), g.beginPath();
  for (let i = 3; i--; ) for (const s of [-0.5, 0.5]) { const q = 0.04 + i * 0.2; penne(g, lerp(x, X, q) - sin(a) * s * 19, lerp(y, Y, q) + cos(a) * s * 19, 28, 8.5, a + s * 0.3); }
  g.fill(), (g.globalAlpha = 1);
}
/** From the shoulder to the elbow, then to the hand; feathers hang from both, a little late. */
export function aile(g: G, w: Aile, haut: boolean, bas: boolean, tenu?: (x: number, y: number) => void) {
  const { x, y, hx, hy, c: [bras, clair, creux], t, traine } = w, [ex, ey] = pli(x, y, hx, hy, w.l, w.cote), a = atan2(hy - ey, hx - ex);
  // They hang; from an arm held up, they hang outwards.
  const dehors = ex > (x + hx) / 2 ? 1 : -1;
  const pend = (ox: number, oy: number, px: number, py: number, n: number, l0: number, l1: number, d: number) => { const dir = atan2(py - oy, px - ox), bat = abs(cos(dir)), bas = lerp(PI / 2 - 0.95 * dehors, PI / 2, bat); for (let k = 0; k < 2; k++) { g.fillStyle = k ? clair : creux, g.beginPath(); for (let i = 0; i < n - k; i++) { const q = (i + 0.6 + k * 0.5) / n; penne(g, lerp(ox, px, q), lerp(oy, py, q), lerp(l0, l1, q) * (k ? 0.72 : 1) * (0.84 + 0.16 * bat), 13, bas + traine + 0.35 * (0.5 - q) * d + 0.05 * sin(t * 2.2 + i)); } g.fill(); } };
  const s = hx >= x ? -1 : 1;
  for (let i = 0; haut && i < 3; i++) (g.fillStyle = i % 2 ? clair : creux), plume(g, x, y, 40, 12, PI * 0.5 - s * (i - 1) * 0.5 + traine);
  if (haut) pend(x, y, ex, ey, 4, 34, 46, s), (g.fillStyle = bras), membre(g, x, y, 25, ex, ey, 18), couvre(g, x, y, ex, ey, w.c[3]);
  if (!bas) return;
  pend(ex, ey, hx, hy, 5, 50, 28, s), (g.fillStyle = bras), membre(g, ex, ey, 18, hx, hy, 12);
  g.globalAlpha = 0.28, (g.fillStyle = "#fff"), membre(g, ex + sin(a) * 6 * s, ey - 7, 5, lerp(ex, hx, 0.8), lerp(ey, hy, 0.8) - 5, 2.5), (g.globalAlpha = 1);
  // Three fingers behind what is held, a thumb in front.
  g.fillStyle = clair, g.beginPath(); for (let i = -1; i < 2; i++) penne(g, hx - cos(a) * 6, hy - sin(a) * 6, 38 - 4 * abs(i), 10, a + i * 0.5); g.fill();
  tenu?.(hx, hy), (g.fillStyle = bras), disc(g, hx, hy, 14, 13, a), g.fill(), plume(g, hx - 6 * cos(a), hy - 6 * sin(a), 32, 8.5, a - 0.9 * w.cote), plume(g, hx - 6 * cos(a), hy - 6 * sin(a), 29, 8, a + 0.15 * w.cote);
}
export interface Tete {
  t: number; n: number; mode: "verre" | "nuage" | "eau"; coup: number; ouvert: number; sourire: number; joues: number;
  lid: readonly [number, number]; sourcil: number; vers: P; large: number; huppe: number;
}
/** His face: round head, big bent beak, eyes that have seen a lot. */
export function visage(g: G, c: Teinte, f: Tete) {
  const { t, n, mode, coup } = f;
  // Hair: opinions, in the shape of feathers.
  for (let i = 0; i < 5; i++) (g.fillStyle = c(i % 2 ? VIF : i ? OMBRE : CREUX)), plume(g, -26 + i * 9, -34, [50, 60, 66, 58, 42][i], 11.5, -2.35 + i * 0.27 + 0.05 * sin(t * 2.2 + i) + f.huppe * (1.25 - i * 0.12) - n * 0.4);
  // The head: round behind; in front, the brow runs down into the beak and moves with it, so nothing ever shows behind.
  const peau = g.createRadialGradient(-2, -34, 8, 0, -8, 66); peau.addColorStop(0, c("#ffa3b9")), peau.addColorStop(0.55, c(ROSE)), peau.addColorStop(1, c("#f0648a"));
  const [a, b, d] = [[45, -8], [51, -3], [30, 11]].map(([x, y]) => tourne(x, y, -f.ouvert * HAUSSE));
  g.fillStyle = peau, g.beginPath(), g.moveTo(-55, 0), g.bezierCurveTo(-57, -36, -38, -62, 0, -62), g.bezierCurveTo(28, -62, 41, -48, 42, -29), g.bezierCurveTo(42.5, -18, a[0], a[1], b[0], b[1]), g.lineTo(d[0], d[1]), g.bezierCurveTo(31, 22, 29, 31, 20, 38), g.bezierCurveTo(11, 45, 1, 48, -10, 48), g.bezierCurveTo(-38, 48, -54, 28, -55, 0), g.fill();
  // Cheeks redden with the evening.
  const J = f.joues; g.save(), g.translate(-19, 17), g.scale(1 + J * 0.5, 1 + J * 0.4);
  if (J > 0.05) (g.fillStyle = c(CLAIR)), disc(g, 0, 0, 25 * J, 21 * J), g.fill();
  g.globalAlpha = clamp((mode === "eau" ? 0.14 : 0.2 + n * 0.55) + (mode === "verre" ? coup * 0.3 : 0)), (g.fillStyle = mode === "eau" ? "#5cc9ff" : "#ff1f4b"), disc(g, 2, 0, 16 + n * 5, 10 + n * 3), g.fill(), (g.globalAlpha = 1), g.restore();
  yeux(g, c, f);
}
/** How far each half of the beak turns, wide open, and around what. */
const HAUSSE = 0.17, BAISSE = 0.6, tourne = (x: number, y: number, r: number): P => [20 + cos(r) * (x - 20) - sin(r) * (y - 15), 15 + sin(r) * (x - 20) + cos(r) * (y - 15)];
/** Drawn last, in front of the eyes and of whatever he wears. Thick at the root, broken in the middle, black at the end; the lower half is thin, and fits into the upper one. */
export function bec(g: G, { n, mode, coup, ouvert, sourire }: Tete) {
  const charniere = (r: number) => (g.translate(20, 15), g.rotate(r), g.translate(-20, -15));
  const haut = () => (g.beginPath(), g.moveTo(20, -5), g.bezierCurveTo(44, -13, 72, -10, 84, 12), g.bezierCurveTo(92, 30, 89, 54, 79, 57), g.bezierCurveTo(72, 58, 71, 48, 66, 40), g.bezierCurveTo(58, 28, 44, 24, 19, 22), g.bezierCurveTo(13, 15, 13, 0, 20, -5), g.closePath());
  const bas = () => (g.beginPath(), g.moveTo(19, 18), g.bezierCurveTo(38, 21, 56, 27, 65, 40), g.bezierCurveTo(66, 45, 63, 46, 59, 44), g.bezierCurveTo(46, 39, 32, 35, 20, 29), g.bezierCurveTo(16, 26, 16, 19, 19, 18), g.closePath());
  const noir = (x: number) => ((g.fillStyle = ENCRE), g.beginPath(), g.moveTo(x + 25, -30), g.bezierCurveTo(x + 14, 0, x - 2, 14, x - 5, 70), g.lineTo(130, 70), g.lineTo(130, -30), g.fill());
  // Inside: it hangs between the two halves, hollow towards the throat. It cannot stick out.
  if (ouvert > 0.04) {
    const h = tourne(62, 31, -ouvert * HAUSSE), b = tourne(57, 36, ouvert * BAISSE), m = tourne(46, 28, ouvert * 0.2), l = tourne(33, 27, ouvert * 0.5);
    g.save(), (g.fillStyle = "#6e1435"), g.beginPath(), g.moveTo(20, 12), g.lineTo(h[0], h[1]), g.quadraticCurveTo(m[0], m[1], b[0], b[1]), g.lineTo(20, 25), g.closePath(), g.fill(), g.clip(), (g.fillStyle = "#b52a55"), disc(g, l[0], l[1], 15, 4 + ouvert, 0.35 + 0.5 * ouvert), g.fill(), g.restore();
  }
  g.save(), charniere(ouvert * BAISSE);
  const dessous = g.createLinearGradient(20, 16, 30, 46); dessous.addColorStop(0, "#f0b48c"), dessous.addColorStop(1, "#cf8763"), (g.fillStyle = dessous), bas(), g.fill(), g.save(), bas(), g.clip(), noir(53), g.restore(), g.restore();
  g.save(), charniere(-ouvert * HAUSSE);
  const corne = g.createLinearGradient(30, -10, 40, 30); corne.addColorStop(0, "#fff4e2"), corne.addColorStop(0.5, "#ffe2c4"), corne.addColorStop(1, "#f3b98f"), (g.fillStyle = corne), haut(), g.fill();
  g.save(), haut(), g.clip();
  // The redness of whoever drinks; then the tip, and the light on it.
  if (mode === "verre" && n * 1.1 + coup > 0.05) { const z = g.createRadialGradient(46, 0, 2, 46, 0, 32); z.addColorStop(0, "rgba(255,30,60,.85)"), z.addColorStop(1, "rgba(255,30,60,0)"), (g.globalAlpha = clamp(n * 1.1 + coup * 0.35)), (g.fillStyle = z), disc(g, 46, 0, 32), g.fill(), (g.globalAlpha = 1); }
  noir(62), g.restore();
  g.strokeStyle = "rgba(255,255,255,.42)", (g.lineWidth = 4), g.beginPath(), g.moveTo(76, 11), g.quadraticCurveTo(84, 24, 83, 37), g.stroke();
  g.strokeStyle = "rgba(255,255,255,.8)", (g.lineWidth = 3.5), g.beginPath(), g.moveTo(30, -3), g.quadraticCurveTo(43, -7, 55, -3), g.stroke();
  g.strokeStyle = "rgba(43,18,48,.55)", (g.lineWidth = 3.2), g.beginPath(), g.moveTo(39, 7), g.quadraticCurveTo(46, 5, 52, 10), g.stroke(), g.restore();
  // Where the two halves meet, there is a smile, or the opposite.
  g.strokeStyle = "rgba(110,24,60,.75)", (g.lineWidth = 4), g.beginPath(), g.moveTo(21, 18), g.quadraticCurveTo(12, 18 - sourire * 2, 7, 12 - sourire * 10), g.stroke();
}
const HAUT = 1.34;
function yeux(g: G, c: Teinte, f: Tete) {
  // Red after a puff, crossed after a glass.
  const { n, mode, coup } = f, fume = mode === "nuage", iris = 1 - clamp(f.large) * 0.2, rouge = clamp(fume ? 0.24 + n * 0.85 + coup * 0.6 : mode === "verre" ? n * 0.4 + coup * 0.18 : 0), louche = mode === "verre" ? smooth((n - 0.2) / 0.5) * 5.5 + coup * 1.8 : 0, libre = 1 - clamp(louche / 7);
  for (const [k, ex, ey, r] of [[0, -18, -29, 18], [1, 18, -29, 18]] as const) {
    const R = r, lid = clamp(f.lid[k]), px = ex + 2 + f.vers[0] * 0.72 * libre + (k ? -louche : louche * 0.9), py = ey + 1 + f.vers[1] * 0.8 + lid * R * 0.5;
    // Tall, side by side, touching, and never one over the other.
    g.save(), g.translate(0, ey), g.scale(1, HAUT), g.translate(0, -ey);
    if (fume) {
      // Luggage for a long trip.
      g.strokeStyle = `rgba(150,20,80,${0.25 + n * 0.4})`, (g.lineWidth = 4);
      for (let i = 0; i < (n > 0.45 ? 2 : 1); i++) g.beginPath(), g.arc(ex, ey + 2, R + 5 + i * 7, k ? 0.7 : 1.15, PI - (k ? 1.15 : 0.7)), g.stroke();
    }
    g.save(), (g.fillStyle = `rgb(255,${floor(250 - rouge * 128)},${floor(246 - rouge * 132)})`), disc(g, ex, ey, R), g.fill(), g.clip();
    if (rouge > 0.3) {
      // Every little vein, from the edge towards the pupil.
      g.strokeStyle = `rgba(214,16,44,${clamp((rouge - 0.2) * 1.3)})`, (g.lineWidth = 1.7), g.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7 + k * 0.3, l = R * (0.42 + ((i * 7) % 5) * 0.05), p = (d: number, z: number): P => [ex + cos(a + d) * (R - l * z), ey + sin(a + d) * (R - l * z)], [u, v, w, x] = [p(-0.12, 0.3), p(0.16, 0.55), p(-0.05, 1), p(0.36, 0.9)];
        g.moveTo(ex + cos(a) * R, ey + sin(a) * R), g.quadraticCurveTo(u[0], u[1], v[0], v[1]), g.lineTo(w[0], w[1]), g.moveTo(v[0], v[1]), g.lineTo(x[0], x[1]);
      }
      g.stroke();
    }
    g.fillStyle = ENCRE, disc(g, px, py, iris * R * (fume ? 0.42 + n * 0.14 + coup * 0.06 : 0.4)), g.fill();
    g.fillStyle = "#fff", disc(g, px + 3.4, py - 4, R * (0.17 + (mode === "verre" ? n * 0.06 : 0))), g.fill(), (g.globalAlpha = 0.6), disc(g, px - 3, py + 4, R * 0.08), g.fill(), (g.globalAlpha = 1);
    // Under the brow, always a little shade; then the lid, which is round like the rest.
    const y = ey + lerp(-1.02, 0.12, lid) * R, z0 = 2 * (ey + lerp(-1.02, 0.6, lid ** 0.9) * R) - y;
    g.fillStyle = "rgba(90,20,70,.16)", g.beginPath(), g.moveTo(ex - R - 2, ey - R - 2), g.lineTo(ex + R + 2, ey - R - 2), g.lineTo(ex + R + 2, y + 6), g.quadraticCurveTo(ex, z0 + 7, ex - R - 2, y + 6), g.fill();
    if (lid > 0.02) {
      const pau = () => (g.beginPath(), g.moveTo(ex - R - 3, ey - R - 3), g.lineTo(ex + R + 3, ey - R - 3), g.lineTo(ex + R + 3, y), g.quadraticCurveTo(ex, z0, ex - R - 3, y), g.closePath());
      g.fillStyle = c("#f2698f"), pau(), g.fill(), (g.strokeStyle = c("#8e1d4a")), (g.lineWidth = 4), g.beginPath(), g.moveTo(ex + R + 3, y), g.quadraticCurveTo(ex, z0, ex - R - 3, y), g.stroke();
    }
    const bas = max(0, f.sourire - 0.55) * 0.5; if (bas > 0.02) (g.fillStyle = c(ROSE)), disc(g, ex, ey + R * 1.95 - bas * R * 1.2, R * 1.35, R), g.fill();
    g.restore(), g.restore();
    // Brows: two small feathers, and most of what he thinks.
    const s = clamp(f.sourcil, -9, 22), h = ey - R * HAUT - 5 - max(0, s) * 0.6, z = k ? 1 : -1, tour = min(0, s) * 1.1 * z;
    g.strokeStyle = c("#a3204d"), (g.lineWidth = 7.5), g.beginPath(), g.moveTo(ex - 14, h + 3 + tour * 0.8 + (k ? 0 : max(0, s) * 0.12)), g.quadraticCurveTo(ex, h - 9 - max(0, s) * 0.2, ex + 15, h + 3 - tour * 0.8), g.stroke();
  }
}
/** What goes down the neck, or comes up: `u` seconds since the first one. */
export const boule = (q: number, u: number, monte = false) => { let w = 0; for (let k = 0; k < 3; k++) { const at = (u - k * 0.42) / 0.75, p = monte ? at : 1 - at; if (at > 0 && at < 1) w += 16 * sin(at * PI) ** 0.5 * exp(-(((q - p) / 0.08) ** 2)); } return w; };
