// The hands of 1931: hoses for arms, pies for eyes, gloves, too many teeth. Everything in ink, wash and paper.
import { abs, atan2, box, clamp, cos, disc, floor, hypot, lerp, max, min, PI, sin, smooth, TAU, type G } from "./pinceau";

export const N = "#0c0a0b", B = "#f3eee1", G1 = "#d3ccbd", G2 = "#a29b8f", G3 = "#6d675f", G4 = "#3b3734", G5 = "#1d1a1a";
/** A number that is always the same for the same place: hand-made, but not nervous. */
export const h1 = (n: number) => { const x = sin(n * 127.1 + 3.7) * 43758.5; return x - floor(x); };
/** Twelve drawings a second. */
export const pose12 = (t: number) => floor(t * 12) / 12;
export const encre = (g: G, w: number, c = N) => ((g.strokeStyle = c), (g.lineWidth = w), (g.lineCap = g.lineJoin = "round"), g.stroke());
export const peins = (g: G, c: string | CanvasGradient, w = 5, o = N) => ((g.fillStyle = c), g.fill(), w && encre(g, w, o));
export const forme = (g: G, f: () => void, c: string | CanvasGradient, w = 5, o = N) => (g.beginPath(), f(), peins(g, c, w, o));
export const rond = (g: G, x: number, y: number, a: number, b: number, c: string | CanvasGradient, w = 5, q = 0) => (disc(g, x, y, a, b, q), peins(g, c, w));
export const trace = (g: G, w: number, c: string, ...p: number[]) => { g.beginPath(), g.moveTo(p[0], p[1]); if (p.length === 6) g.quadraticCurveTo(p[2], p[3], p[4], p[5]); else if (p.length === 8) g.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); else for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); encre(g, w, c); };
/** An arm or a leg: no bone in it. `b`: how far it bows. */
export function tuyau(g: G, x0: number, y0: number, x1: number, y1: number, b: number, w: number, c = N, o = N) {
  const l = hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l, mx = (x0 + x1) / 2 + nx * b, my = (y0 + y1) / 2 + ny * b;
  if (c !== N) trace(g, w + 9, o, x0, y0, mx, my, x1, y1);
  trace(g, w, c, x0, y0, mx, my, x1, y1);
  if (c === N) trace(g, max(1.4, w * 0.13), "rgba(243,238,225,.34)", x0 - nx * w * 0.22, y0 - ny * w * 0.22, mx - nx * w * 0.24, my - ny * w * 0.24, x1 - nx * w * 0.22, y1 - ny * w * 0.22);
  return atan2(y1 - my, x1 - mx);
}
export type Main_ = "ouvert" | "poing" | "doigt" | "griffe" | "pend";
/** A white glove, seen from the back; `long`: what is wrong with the fingers. */
export function gant(g: G, x: number, y: number, a: number, k = 1, p: Main_ = "ouvert", long = 1, m = 1) {
  g.save(), g.translate(x, y), g.rotate(a), g.scale(k, k * m);
  const doigt = (bx: number, by: number, q: number, l: number, w: number, crochu = 0) => { const X = bx + cos(q) * l * 0.55, Y = by + sin(q) * l * 0.55, u = q + crochu, x2 = X + cos(u) * l * 0.5, y2 = Y + sin(u) * l * 0.5; trace(g, w + 8, N, bx, by, X, Y, x2, y2), trace(g, w, B, bx, by, X, Y, x2, y2); };
  // The cuff.
  if (p === "poing") rond(g, 22, 0, 23, 21, B), doigt(26, 14, 0.4, 14, 11, 1), trace(g, 3.4, N, 32, -14, 40, -6), trace(g, 3.4, N, 35, -4, 42, 3), trace(g, 3.4, N, 33, 7, 40, 12);
  else {
    const L = 30 * long, c = p === "griffe" ? 0.75 : p === "pend" ? 0.25 : 0.1, e = p === "griffe" ? 0.42 : p === "pend" ? 0.13 : 0.32;
    if (p === "doigt") doigt(26, 8, 0.7, 13, 12, 1.4), doigt(28, 0, 0.3, 12, 12, 1.6), doigt(30, -10, -0.1, L * 1.25, 12, 0);
    else doigt(26, 11, e, L, 12, c), doigt(31, 0, 0, L * 1.14, 12, c * 0.7), doigt(27, -11, -e, L, 12, -c * 0.2);
    doigt(10, 17, 1.15, L * 0.72, 11, -0.5);
    rond(g, 19, 0, 20, 19, B, 0), trace(g, 3, N, 8, -7, 18, -8), trace(g, 3, N, 7, 0, 19, 0), trace(g, 3, N, 8, 7, 18, 8);
  }
  rond(g, 0, 0, 8.5, 17, B, 4.5), g.restore();
}
export function soulier(g: G, x: number, y: number, a = 0, k = 1, s = 1, c = N) {
  g.save(), g.translate(x, y), g.rotate(a), g.scale(k * s, k);
  forme(g, () => { g.moveTo(-15, 2), g.lineTo(-15, -17), g.quadraticCurveTo(-4, -24, 6, -16), g.bezierCurveTo(20, -27, 47, -20, 46, -2), g.lineTo(46, 2), g.closePath(); }, c, 4), trace(g, 5, c === N ? G3 : N, -15, 2, 46, 2), trace(g, 3.4, "rgba(243,238,225,.5)", 24, -15, 34, -16, 39, -9), g.restore();
}
export interface Oeil { r?: [number, number]; ferme?: number; vide?: boolean; fixe?: boolean; cils?: boolean; veine?: number }
/** Two pies. `vide`: what is left when they stop pretending. */
export function oeil(g: G, x: number, y: number, a: number, b: number, o: Oeil = {}, w = 4.5) {
  const [rx, ry] = o.r ?? [0, 0];
  if (o.vide) { rond(g, x, y, a * 1.05, b * 1.05, "#040303", w), (g.fillStyle = B), disc(g, x + rx * a * 0.35, y + ry * b * 0.35, max(2, a * 0.13)), g.fill(); for (let i = 0; i < 3; i++) trace(g, 2.4, "rgba(4,3,3,.75)", x + (i - 1) * a * 0.5, y + b, x + (i - 1) * a * 0.6 + 2, y + b * (1.25 + 0.4 * h1(i + a)), x + (i - 1) * a * 0.55, y + b * (1.5 + 0.7 * h1(i + b))); return; }
  rond(g, x, y, a, b, B, w);
  if (o.veine) for (let i = 0; i < 5; i++) { const q = h1(i * 3 + a) * TAU; trace(g, 1.6, G3, x + cos(q) * a * 0.92, y + sin(q) * b * 0.92, x + cos(q + 0.3) * a * 0.66, y + sin(q + 0.3) * b * 0.66, x + cos(q) * a * (0.7 - 0.25 * o.veine), y + sin(q) * b * (0.7 - 0.25 * o.veine)); }
  const pa = o.fixe ? a * 0.2 : a * 0.52, pb = o.fixe ? a * 0.2 : b * 0.62, px = x + rx * (a - pa) * 0.86, py = y + ry * (b - pb) * 0.86;
  disc(g, px, py, pa, pb), (g.fillStyle = N), g.fill();
  if (!o.fixe) { g.save(), disc(g, px, py, pa, pb), g.clip(), (g.fillStyle = B), g.beginPath(), g.moveTo(px, py), g.arc(px, py, pb * 1.3, -1.3, -0.6), g.closePath(), g.fill(), g.restore(); }
  if (o.ferme && o.ferme > 0.02) { g.save(), disc(g, x, y, a + 0.5, b + 0.5), g.clip(), (g.fillStyle = G2), g.fillRect(x - a * 1.2, y - b * 1.2, a * 2.4, b * 2.4 * clamp(o.ferme) + 0.2 * b), g.restore(), trace(g, w, N, x - a, y - b * 1.2 + b * 2.4 * o.ferme + 0.1 * b, x, y - b * 1.2 + b * 2.4 * o.ferme + 0.3 * b, x + a, y - b * 1.2 + b * 2.4 * o.ferme + 0.1 * b), disc(g, x, y, a, b), encre(g, w); }
  if (o.cils) for (const i of [-1, 0, 1]) trace(g, 4, N, x + i * a * 0.62, y - b * (0.95 - 0.16 * abs(i)), x + i * a * 1.05, y - b * 1.35);
}
/** Teeth between two curves: `haut` and `bas` give the edge at u from 0 to 1. They are not a cartoon's. */
export function dents(g: G, n: number, haut: (u: number) => [number, number], bas: (u: number) => [number, number], ouvre: number, o: { gencive?: number; sale?: number; graine?: number } = {}) {
  const bord = () => { for (let i = 0; i <= 24; i++) { const [x, y] = haut(i / 24); i ? g.lineTo(x, y) : g.moveTo(x, y); } for (let i = 24; i >= 0; i--) { const [x, y] = bas(i / 24); g.lineTo(x, y); } g.closePath(); }, s = o.graine ?? 1, ge = o.gencive ?? 0.16;
  g.beginPath(), bord(), (g.fillStyle = "#070506"), g.fill(), g.save(), g.clip();
  for (const cote of [0, 1]) for (let i = 0; i < n; i++) {
    const r = h1(i * 7 + cote * 31 + s), u0 = i / n, u1 = (i + 1) / n, um = (u0 + u1) / 2, [ax, ay] = haut(u0), [bx, by] = haut(u1), [cx, cy] = bas(u0), [dx, dy] = bas(u1), f = lerp(0.5, 0.17, clamp(ouvre)) * (0.9 + 0.13 * r) * (1 - 0.1 * abs(um - 0.5));
    const p = (x0: number, y0: number, x1: number, y1: number, q: number): [number, number] => [lerp(x0, x1, q), lerp(y0, y1, q)], A = cote ? p(cx, cy, ax, ay, 0) : [ax, ay], D = cote ? [dx, dy] : [bx, by], E = cote ? p(cx, cy, ax, ay, f) : p(ax, ay, cx, cy, f), F = cote ? p(dx, dy, bx, by, f) : p(bx, by, dx, dy, f), Mx = (E[0] + F[0]) / 2 + (F[1] - E[1]) * 0.1, My = (E[1] + F[1]) / 2 + (cote ? -1 : 1) * 3 * (0.5 + r);
    const sale = o.sale ?? 0.4, v = 232 - 60 * sale * r - 24 * abs(um - 0.5) * 2;
    g.beginPath(), g.moveTo(A[0], A[1]), g.lineTo(D[0], D[1]), g.lineTo(F[0], F[1]), g.quadraticCurveTo(Mx, My, E[0], E[1]), g.closePath(), (g.fillStyle = `rgb(${v},${v - 5},${v - 20})`), g.fill(), encre(g, 2.6);
    // The gum, and it bleeds a little: in grey.
    const G_ = ge * (0.8 + 0.5 * r), a1 = p(A[0], A[1], E[0], E[1], G_ * 2), b1 = p(D[0], D[1], F[0], F[1], G_ * 2);
    g.beginPath(), g.moveTo(A[0], A[1]), g.lineTo(D[0], D[1]), g.lineTo(b1[0], b1[1]), g.quadraticCurveTo((a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2 + (cote ? 5 : -5), a1[0], a1[1]), g.closePath(), (g.fillStyle = G4), g.fill();
  }
  g.restore(), g.beginPath(), bord(), encre(g, 5);
}
/** A grin: from x0 to x1, hanging `creux` lower in the middle, `h` high. */
export const rictus = (g: G, x0: number, y0: number, x1: number, y1: number, creux: number, h: number, ouvre = 0, n = 12, graine = 1) => {
  const p = (u: number, d: number): [number, number] => { const e = smooth(min(u, 1 - u) * 4.2); return [lerp(x0, x1, u), lerp(y0, y1, u) + creux * 4 * u * (1 - u) + d * e * (0.7 + 0.3 * sin(u * PI))]; };
  dents(g, n, (u) => p(u, -h * 0.5), (u) => p(u, h * 0.5 + h * ouvre), ouvre, { graine });
  // It pulls on the cheeks.
  trace(g, 4.5, N, x0 - 5, y0 - 12, x0 - 13, y0 + 2, x0 - 3, y0 + 13), trace(g, 4.5, N, x1 + 5, y1 - 12, x1 + 13, y1 + 2, x1 + 3, y1 + 13);
};
/** A shadow on the floor. */
export const auSol = (g: G, x: number, y: number, r: number, a = 0.5) => { const q = g.createRadialGradient(0, 0, r * 0.1, 0, 0, r); q.addColorStop(0, `rgba(0,0,0,${a})`), q.addColorStop(1, "rgba(0,0,0,0)"), g.save(), g.translate(x, y), g.scale(1, 0.22), (g.fillStyle = q), g.fillRect(-r, -r, r * 2, r * 2), g.restore(); };
/** Grey wash inside whatever is clipped: a shadow side, as they painted them. */
export const lavis = (g: G, x0: number, x1: number, a = 0.42) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, "rgba(12,10,11,0)"), q.addColorStop(1, `rgba(12,10,11,${a})`), (g.fillStyle = q); };
export const boite = (g: G, x: number, y: number, w: number, h: number, r: number, c: string | CanvasGradient, e = 5) => (box(g, x, y, w, h, r), peins(g, c, e));
