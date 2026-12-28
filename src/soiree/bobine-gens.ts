// Who comes out of the screen at night. Each stands on 0,0, about three hundred high, and moves twelve times a second.
import { auSol, B, boite, dents, encre, forme, G1, G2, G3, G4, G5, gant, h1, lavis, N, oeil, rictus, rond, soulier, trace, tuyau, type Main_ } from "./gomme";
import { abs, box, clamp, cos, disc, floor, lerp, max, min, PI, sin, TAU, type G } from "./pinceau";

export type Monstre = "sourire" | "cocotte" | "asticots" | "brouillon" | "hector" | "boniface" | "nourrice" | "fin";
export interface Allure2 {
  /** 1: walks. */
  marche?: number;
  /** How far it has stopped pretending, 0 to 1. */
  mal?: number;
  /** How wide the mouth is open. */
  ouvre?: number;
  regard?: [number, number];
  /** Leans into the doorway. */
  penche?: number;
  tend?: number;
}
const bat = (t: number, v = 1) => sin(t * TAU * v);

// --- Monsieur Sourire: a hat, a tailcoat, and a head that never moves while the rest dances. ---------------------------
export function teteSourire(g: G, x: number, y: number, k: number, t: number, o: Allure2 = {}) {
  const m = o.mal ?? 0, ou = o.ouvre ?? 0, r = o.regard ?? [0.2 * sin(t * 0.8), 0.1];
  g.save(), g.translate(x, y), g.scale(k, k);
  const bas = 66 + 74 * ou;
  // The head: an egg, and the jaw goes where it wants.
  const tete = () => { g.moveTo(-56, -26), g.bezierCurveTo(-60, -84, 60, -84, 56, -26), g.bezierCurveTo(82, -4, 78, 34, 58, 44), g.bezierCurveTo(48, bas, -48, bas, -58, 44), g.bezierCurveTo(-78, 34, -82, -4, -56, -26), g.closePath(); };
  forme(g, tete, B, 6), g.save(), g.beginPath(), tete(), g.clip(), lavis(g, -10, 90, 0.5), g.fillRect(-90, -100, 190, 260);
  for (const s of [-1, 1]) { const q = g.createRadialGradient(s * 54, 14, 2, s * 54, 14, 30); q.addColorStop(0, "rgba(12,10,11,.4)"), q.addColorStop(1, "rgba(12,10,11,0)"), (g.fillStyle = q), g.fillRect(-90, -30, 190, 90); }
  if (m > 0.3) for (let i = 0; i < 7; i++) trace(g, 2.2, "rgba(12,10,11,.55)", -46 + i * 15, -70 + 6 * h1(i), -44 + i * 15 + 6 * h1(i + 4), -44, -48 + i * 15, -20 + 12 * h1(i + 2));
  g.restore();
  // Eyes that touch.
  for (const s of [-1, 1]) oeil(g, s * 19, -30, 17, 30, m > 0.6 ? { vide: true, r } : { r, ferme: m > 0.1 ? 0 : (t * 0.23) % 1 > 0.96 ? 1 : 0, veine: m > 0.2 ? m : 0 }, 5);
  for (const s of [-1, 1]) trace(g, 5, N, s * 8, -68 - 6 * m, s * 22, -78 - 8 * m, s * 40, -66 + 10 * m);
  // The grin is wider than the face.
  const l = 62 + 34 * m; rictus(g, -l, 16 - 12 * m, l, 16 - 12 * m, 6 + 6 * m, 26 + 12 * m, ou * 2.6, 14, 3), rond(g, 0, 0, 13, 10, N, 0), rond(g, -4, -3, 4, 2.4, B, 0);
  if (ou > 0.45) { g.save(), g.translate(0, 52), g.scale(0.34, 0.34), (g.globalAlpha = clamp((ou - 0.45) * 3)), teteSourire(g, 0, 0, 1, t, { mal: 1, ouvre: ou > 0.9 ? (ou - 0.9) * 9 : 0 }), g.restore(); }
  // The hat.
  const f = 3 * sin(t * 5); forme(g, () => { g.moveTo(-44, -78), g.bezierCurveTo(-48, -120, -58 + f, -150, -52 + f, -172), g.quadraticCurveTo(f, -184, 52 + f, -170), g.bezierCurveTo(56 + f, -146, 46, -120, 44, -78), g.closePath(); }, N, 5), rond(g, f, -174, 51, 11, G4, 4), forme(g, () => { g.moveTo(-45, -98), g.lineTo(45, -98), g.lineTo(44, -80), g.lineTo(-44, -80), g.closePath(); }, G2, 0), rond(g, 0, -77, 76, 13, N, 4), trace(g, 3.4, "rgba(243,238,225,.4)", -36, -112, -42 + f * 0.6, -138, -38 + f, -162);
  g.restore();
}
export function sourire(g: G, t: number, o: Allure2 = {}) {
  const w = o.marche ?? 0, m = o.mal ?? 0, q = bat(t, w ? 1 : 0.5), saute = w ? abs(bat(t, 1)) * 14 : 5 * (0.5 + 0.5 * q), hy = -118 - saute * 0.6, cy = -198 - saute, p = o.penche ?? 0;
  auSol(g, 0, 2, 90);
  const pied = (s: number) => { const a = t * TAU + (s > 0 ? PI : 0), X = w ? 44 * cos(a) : s * 24, Y = w ? min(0, 30 * sin(a)) : 0; tuyau(g, s * 13, hy, X, Y - 14, s * (w ? 16 : -10), 17), soulier(g, X, Y, w ? min(0, 0.5 * sin(a)) : 0, 1.05, 1); };
  pied(-1), pied(1);
  // Tails, waistcoat.
  for (const s of [-1, 1]) forme(g, () => { g.moveTo(s * 8, hy - 26), g.quadraticCurveTo(s * 48, hy + 6, s * (40 + 6 * q), hy + 52), g.quadraticCurveTo(s * 22, hy + 30, s * 4, hy + 4), g.closePath(); }, N, 4, G4);
  forme(g, () => { g.moveTo(-30, cy), g.bezierCurveTo(-46, cy + 40, -40, hy + 8, -22, hy + 14), g.lineTo(22, hy + 14), g.bezierCurveTo(40, hy + 8, 46, cy + 40, 30, cy), g.closePath(); }, N, 4);
  forme(g, () => { g.moveTo(-15, cy - 2), g.lineTo(0, hy + 2), g.lineTo(15, cy - 2), g.closePath(); }, B, 3), rond(g, 0, cy + 26, 3.4, 3.4, N, 0), rond(g, 0, cy + 44, 3.4, 3.4, N, 0);
  // Arms down to the floor.
  const bras = (s: number) => { const T = o.tend ?? 0, a = t * TAU * (w ? 1 : 0.5) + (s > 0 ? 0 : PI), X = lerp(s * (62 + 8 * m), s * 30 + 40, T), Y = lerp(-34 + 10 * sin(a) - 8 * m, cy + 30, T); const an = tuyau(g, s * 28, cy + 14, X, Y, s * (-26 - 10 * sin(a)), 14); gant(g, X, Y, T > 0.5 ? 0.1 : an, 0.86, m > 0.4 ? "griffe" : "pend", 1 + 1.3 * m, s); };
  bras(-1), bras(1);
  forme(g, () => { g.moveTo(0, cy - 2), g.quadraticCurveTo(-34, cy - 24, -32, cy + 2), g.quadraticCurveTo(-30, cy + 20, 0, cy + 3), g.quadraticCurveTo(30, cy + 20, 32, cy + 2), g.quadraticCurveTo(34, cy - 24, 0, cy - 2), g.closePath(); }, G2, 4), rond(g, 0, cy, 6, 7, G4, 3);
  // The neck stretches; the head stays where it was.
  const hx = p * 70, ty = -262 - 40 * m + p * 26; tuyau(g, 0, cy - 6, hx, ty + 44, 6 * q + p * 20, 15), teteSourire(g, hx, ty, 0.82, t, o);
}

// --- Cocotte: sang at the Rialto for three years. Then she was plucked. ------------------------------------------------
export function teteCocotte(g: G, x: number, y: number, k: number, t: number, o: Allure2 = {}) {
  const m = o.mal ?? 0, ou = max(o.ouvre ?? 0, 0), r = o.regard ?? [0.5, 0.2 * sin(t)];
  g.save(), g.translate(x, y), g.scale(k, k);
  // Comb: three soft fingers.
  for (let i = 0; i < 4; i++) { const w = 4 * sin(t * 6 + i); rond(g, -24 + i * 16, -46 - (i === 1 || i === 2 ? 15 : 4), 11, 19 + w * 0.5, G3, 4.5, -0.5 + i * 0.28 + w * 0.03); }
  rond(g, 0, 0, 44, 47, B, 6), g.save(), disc(g, 0, 0, 44, 47), g.clip(), lavis(g, -50, 10, -0), g.restore();
  for (let i = 0; i < 8; i++) if (m > 0.2 || i % 3 === 0) trace(g, 2.2, G3, -34 + 9 * i, 20 + 12 * h1(i), -32 + 9 * i, 25 + 12 * h1(i)), rond(g, -30 + 9 * h1(i + 3) * 6, -10 + 40 * h1(i), 1.8, 1.8, G3, 0);
  // The beak hides a mouth, and the mouth hides teeth.
  const a = 0.08 + 0.75 * ou, bec = (s: number) => { g.save(), g.translate(28, 6), g.rotate(s * a), forme(g, () => { g.moveTo(-10, 0), g.quadraticCurveTo(14, s * 25, 66, s * 3), g.quadraticCurveTo(40, -s * 3, -10, -s * 2), g.closePath(); }, G2, 5), trace(g, 2.6, "rgba(243,238,225,.6)", 0, s * 9, 22, s * 14, 42, s * 7); if (ou > 0.12) for (let i = 0; i < 6; i++) { const X = 6 + i * 9; forme(g, () => { g.moveTo(X, 0), g.lineTo(X + 8, 0), g.lineTo(X + 7, -s * (11 + 4 * h1(i + s) * m + 5 * m)), g.quadraticCurveTo(X + 4, -s * (15 + 5 * m), X + 1, -s * (10 + 4 * m)), g.closePath(); }, B, 2.4); } g.restore(); };
  if (ou > 0.05) { forme(g, () => { g.moveTo(20, 6), g.lineTo(28 + 56 * cos(a), 6 - 56 * sin(a) * 0.9), g.lineTo(28 + 56 * cos(a), 6 + 56 * sin(a) * 0.9), g.closePath(); }, "#070506", 0); tuyau(g, 26, 8, 60 + 20 * ou, 10 + 6 * sin(t * 21), 10 * sin(t * 17), 9, G3); }
  bec(-1), bec(1);
  oeil(g, 8, -16, 19, 25, m > 0.65 ? { vide: true, r } : { r, cils: true, ferme: m > 0.1 ? 0 : 0.34, veine: m }, 5), rond(g, -13, 14, 9, 6, "rgba(109,103,95,.55)", 0);
  // Earring, and it is a tooth.
  trace(g, 2.6, N, -28, 16, -30 + 3 * sin(t * 4), 28, -29 + 5 * sin(t * 4), 34), forme(g, () => { const X = -29 + 5 * sin(t * 4); g.moveTo(X - 7, 34), g.lineTo(X + 7, 34), g.quadraticCurveTo(X + 6, 48, X + 3, 53), g.lineTo(X, 45), g.lineTo(X - 3, 53), g.quadraticCurveTo(X - 6, 48, X - 7, 34); }, B, 3);
  // The little hat.
  rond(g, -12, -46, 26, 7, N, 0, -0.3), forme(g, () => { g.moveTo(-32, -44), g.quadraticCurveTo(-26, -78, 4, -58), g.lineTo(4, -53), g.closePath(); }, N, 3), trace(g, 5, G1, -14, -64, -34 - 5 * sin(t * 3), -104, -58, -96 + 6 * sin(t * 3)), trace(g, 2, N, -14, -64, -34 - 5 * sin(t * 3), -104, -58, -96 + 6 * sin(t * 3));
  g.restore();
}
/** A neck: hoses end to end, with folds. */
export function cou(g: G, p: [number, number][], w: number, t: number) {
  g.beginPath(), g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(p[p.length - 1][0], p[p.length - 1][1]), encre(g, w + 11), encre(g, w, B), encre(g, w * 0.36, "rgba(162,155,143,.55)");
  for (let i = 1; i < p.length * 3; i++) { const u = (i / (p.length * 3)) * (p.length - 1), k = floor(u), f = u - k, a = p[k], b = p[min(k + 1, p.length - 1)], X = lerp(a[0], b[0], f), Y = lerp(a[1], b[1], f), q = Math.atan2(b[1] - a[1], b[0] - a[0]) + PI / 2; trace(g, 2.6, G3, X - cos(q) * w * 0.4, Y - sin(q) * w * 0.4, X + 4 * sin(t * 3 + i), Y + 5, X + cos(q) * w * 0.34, Y + sin(q) * w * 0.34); }
}
export function cocotte(g: G, t: number, o: Allure2 = {}) {
  const w = o.marche ?? 0, m = o.mal ?? 0, q = bat(t, w ? 1 : 0.5), dy = w ? abs(q) * 12 : 4 * q, by = -112 - dy, p = o.penche ?? 0;
  auSol(g, 0, 2, 100);
  const patte = (s: number) => { const a = t * TAU + (s > 0 ? PI : 0), X = w ? 36 * cos(a) : s * 24 + 6, Y = w ? min(0, 30 * sin(a)) : 0; tuyau(g, s * 18, by + 48, X, Y - 26, s * -9, 10, G2); forme(g, () => { g.moveTo(X - 12, Y - 34), g.lineTo(X + 8, Y - 30), g.quadraticCurveTo(X + 28, Y - 12, X + 42, Y - 2), g.lineTo(X + 14, Y), g.quadraticCurveTo(X + 6, Y - 12, X - 6, Y - 12), g.lineTo(X - 8, Y), g.lineTo(X - 14, Y), g.closePath(); }, N, 3); };
  patte(-1), patte(1);
  // A tail that has been through something.
  for (let i = 0; i < 5; i++) { const a = -2.4 - i * 0.2 + 0.06 * sin(t * 5 + i); trace(g, 20, N, -48, by, -48 + cos(a) * 60, by + sin(a) * 70, -58 + cos(a) * 84 - i * 5, by + sin(a) * 100), trace(g, 12, i % 2 ? G2 : G1, -48, by, -48 + cos(a) * 60, by + sin(a) * 70, -58 + cos(a) * 84 - i * 5, by + sin(a) * 100); }
  // The body: a pear in a corset, sewn up again.
  const corps = () => { g.moveTo(-16, by - 66), g.bezierCurveTo(70, by - 84, 92, by - 10, 58, by + 34), g.bezierCurveTo(30, by + 74, -48, by + 70, -66, by + 22), g.bezierCurveTo(-80, by - 24, -50, by - 56, -16, by - 66), g.closePath(); };
  forme(g, corps, B, 6), g.save(), g.beginPath(), corps(), g.clip(), lavis(g, 20, -90, 0.5), g.fillRect(-100, by - 100, 220, 200);
  for (let i = 0; i < 22; i++) { const X = -50 + 120 * h1(i), Y = by - 50 + 100 * h1(i + 9); trace(g, 2.6, "rgba(59,55,52,.7)", X - 6, Y, X, Y + 6, X + 6, Y); }
  forme(g, () => { g.moveTo(-80, by - 8), g.quadraticCurveTo(0, by + 14, 100, by - 18), g.lineTo(100, by + 80), g.lineTo(-80, by + 80), g.closePath(); }, N, 0); for (let i = 0; i < 7; i++) trace(g, 2.4, G3, -56 + i * 20, by, -52 + i * 18, by + 60); g.restore(), g.beginPath(), corps(), encre(g, 6);
  trace(g, 4, N, 30, by - 58, 46, by - 34, 44, by - 6); for (let i = 0; i < 5; i++) trace(g, 3.4, N, 28 + i * 4, by - 50 + i * 10, 44 + i * 2.6, by - 54 + i * 10);
  // The boa.
  for (let i = 0; i < 13; i++) { const u = i / 12, X = lerp(-56, 58, u), Y = by - 54 + 30 * sin(u * PI) + 3 * sin(t * 4 + i); rond(g, X, Y, 15, 14, i % 2 ? G2 : G3, 3.6); }
  // Wings with hands at the end: they should not be there.
  for (const s of [-1, 1]) { const T = o.tend ?? 0, X = s > 0 ? lerp(84, 120, T) : -76, Y = lerp(by + 30 + 9 * bat(t, w ? 1 : 0.5), by - 60, s > 0 ? T : 0); const a = tuyau(g, s * 50, by - 30, X, Y, s * -18, 16, B); gant(g, X, Y, a, 0.7, m > 0.4 ? "griffe" : "ouvert", 1 + 0.8 * m, s); }
  // The neck climbs, and does not stop where it should.
  const L = 1 + 0.9 * m, hx = 30 + p * 100, hy = by - 60 - 118 * L + p * 50; cou(g, [[14, by - 60], [40 + 16 * sin(t * 3), by - 60 - 40 * L], [-8 + 14 * sin(t * 3 + 1), by - 60 - 74 * L], [hx - 20, hy + 34], [hx, hy + 20]], 26, t), teteCocotte(g, hx, hy, 0.82, t, o);
}

// --- Les Frères Asticot: three bowler hats in one pipe. ---------------------------------------------------------------
export function asticot(g: G, t: number, i: number, o: Allure2 = {}) {
  const m = o.mal ?? 0, r = o.regard ?? [0.3, 0.1], n = 7, X = (u: number) => -78 + u * 78 + 10 * sin(t * 9 - u * 7 + i), Y = (u: number) => -20 - max(0, u - 0.35) * 150 - 14 * max(0, sin(t * 9 - u * 6 + i)) * (1 - u);
  for (let k = 0; k < n; k++) { const u = k / n; rond(g, X(u), Y(u), 21 + 6 * sin(u * PI), 23 + 5 * sin(u * PI), k % 2 ? G1 : B, 5), trace(g, 2.4, G3, X(u) - 8, Y(u) + 12, X(u) + 2, Y(u) + 16, X(u) + 10, Y(u) + 10); }
  const x = X(1), y = Y(1) - 8; rond(g, x, y, 34, 36, B, 5.5);
  for (const s of [-1, 1]) oeil(g, x + s * 13 + 4, y - 8, 11, 16, m > 0.6 ? { vide: true, r } : { r, veine: m }, 4);
  // A baby's mouth with a grown man's teeth.
  rictus(g, x - 16, y + 17, x + 26, y + 15, 3, 13 + 8 * m, (o.ouvre ?? 0) * 1.6, 7, i + 2), rond(g, x - 20, y + 10, 6, 4, "rgba(109,103,95,.5)", 0);
  const f = 4 * abs(sin(t * 9 + i)); forme(g, () => { g.moveTo(x - 26, y - 30 - f), g.bezierCurveTo(x - 26, y - 66 - f, x + 26, y - 66 - f, x + 26, y - 30 - f), g.closePath(); }, N, 4), rond(g, x, y - 30 - f, 38, 7, N, 3), trace(g, 5, G2, x - 24, y - 37 - f, x + 24, y - 37 - f);
}
export function asticots(g: G, t: number, o: Allure2 = {}) { auSol(g, -10, 2, 120, 0.4); for (const i of [0, 1, 2]) g.save(), g.translate(-84 + i * 98, 0), g.scale(1 - 0.08 * i, 1 - 0.12 * i), asticot(g, t + i * 0.37, i, o), g.restore(); }

// --- Le Brouillon: nobody finished him. `fini`: how much of him there is, 0 to 1. --------------------------------------
export function brouillon(g: G, t: number, fini: number, o: Allure2 & { gomme?: number } = {}) {
  const m = o.mal ?? 0, tr: number[][] = [], j = floor(t * 8), c = "#2b2726", R = (i: number, a = 6) => (h1(i * 13 + (j % 3) * 7) - 0.5) * a;
  const cercle = (x: number, y: number, a: number, b: number, q = 0) => { const l: number[] = []; for (let i = 0; i <= 22; i++) { const u = (i / 22) * (TAU + 0.6) + q; l.push(x + cos(u) * a * (1 + 0.05 * sin(u * 3 + q)), y + sin(u) * b); } tr.push(l); }, ligne = (...p: number[]) => { const l: number[] = [], n = p.length / 2 - 1; for (let i = 0; i < n; i++) for (let k = 0; k <= 7; k++) l.push(lerp(p[i * 2], p[i * 2 + 2], k / 7), lerp(p[i * 2 + 1], p[i * 2 + 3], k / 7)); tr.push(l); };
  // The construction first, as they teach it; then what they do not teach.
  ligne(0, -300, 0, 0), cercle(0, -236, 56, 62), cercle(2, -234, 60, 58, 1), ligne(-58, -230, 58, -226), cercle(0, -128, 44, 58, 2), cercle(-2, -130, 48, 54), ligne(-40, -160, -92, -110, -70, -40), ligne(-46, -154, -100, -108, -78, -36), ligne(40, -160, 96, -120, 110, -196), ligne(46, -158, 104, -116, 118, -200), ligne(-22, -76, -34, -36, -30, 0), ligne(-14, -74, -26, -34, -22, 2), ligne(22, -76, 40, -40, 28, 0), ligne(30, -78, 48, -40, 36, 2);
  for (let i = 0; i < 5; i++) ligne(114, -200, 96 + i * 13, -236 - 8 * (i % 2)); for (let i = 0; i < 5; i++) ligne(-76, -38, -92 + i * 9, 4 - 5 * (i % 2));
  cercle(-20, -244, 15, 19), cercle(22, -242, 15, 19, 1), cercle(-20, -244, 13, 16, 2), cercle(-18, -240, 5, 5), cercle(24, -238, 5, 5, 3), ligne(-40, -206, -14, -192, 16, -192, 44, -210), ligne(-38, -202, 0, -184, 42, -206); for (let i = 0; i < 9; i++) ligne(-36 + i * 9, -204 + 13 * sin((i / 8) * PI), -34 + i * 9, -188 + 11 * sin((i / 8) * PI));
  for (let i = 0; i < 16; i++) ligne(-34 + 68 * h1(i), -168 + 70 * h1(i + 5), -26 + 68 * h1(i), -150 + 70 * h1(i + 5)); for (let i = 0; i < 12; i++) ligne(20 + 34 * h1(i), -284 + 60 * h1(i + 5), 34 + 30 * h1(i), -266 + 60 * h1(i + 5));
  const N_ = tr.length * clamp(fini); (g.lineCap = g.lineJoin = "round");
  tr.forEach((l, i) => { const u = clamp(N_ - i); if (u <= 0) return; const n = max(2, floor((l.length / 2) * u)); g.beginPath(); for (let k = 0; k < n; k++) { const x = l[k * 2] + R(i * 31 + k, 3.4), y = l[k * 2 + 1] + R(i * 17 + k, 3.4); k ? g.lineTo(x, y) : g.moveTo(x, y); } (g.strokeStyle = c), (g.globalAlpha = 0.5 + 0.4 * h1(i)), (g.lineWidth = 2.4 + 2.6 * h1(i + 3)), g.stroke(); });
  g.globalAlpha = 1;
  if (fini >= 1 || m > 0) for (const s of [-1, 1]) oeil(g, s * 21, -243, 15, 19, { vide: m > 0.4, r: o.regard ?? [0, 0] }, 4);
  if (m > 0.4) rictus(g, -44, -206, 46, -208, 8, 24, (o.ouvre ?? 0) * 2, 9, 5);
  // The tip of a pencil that nobody holds.
  if (fini > 0 && fini < 1) { const i = min(tr.length - 1, floor(N_)), l = tr[i], n = min(l.length / 2 - 1, floor((l.length / 2) * (N_ - i))), x = l[n * 2], y = l[n * 2 + 1]; g.save(), g.translate(x, y), g.rotate(-0.7 + 0.1 * sin(t * 40)), forme(g, () => { g.moveTo(0, 0), g.lineTo(16, -7), g.lineTo(16, 7), g.closePath(); }, G1, 3), boite(g, 16, -7, 82, 14, 2, G3, 3), boite(g, 98, -7, 14, 14, 3, G1, 3), g.restore(); }
}

// --- Hector: pinned to a carousel since 1908. ---------------------------------------------------------------------------
export function teteHector(g: G, x: number, y: number, k: number, t: number, o: Allure2 = {}) {
  const m = o.mal ?? 0, ou = o.ouvre ?? 0, r = o.regard ?? [0.4, 0.1];
  g.save(), g.translate(x, y), g.scale(k, k);
  for (let i = 0; i < 6; i++) { const u = i / 5, w = 6 * sin(t * 7 + i); forme(g, () => { g.moveTo(-22 - u * 26, -52 + u * 74), g.quadraticCurveTo(-70 - u * 14 + w, -50 + u * 70, -78 - u * 6 + w, -14 + u * 74), g.quadraticCurveTo(-54 - u * 12, -22 + u * 78, -30 - u * 26, -26 + u * 76), g.closePath(); }, i % 2 ? G3 : G4, 4); }
  for (const s of [-8, 12]) forme(g, () => { g.moveTo(s - 14, -52), g.quadraticCurveTo(s - 14, -92, s + 6, -98), g.quadraticCurveTo(s + 18, -74, s + 12, -52), g.closePath(); }, B, 5);
  // The lower jaw hangs from two screws.
  g.save(), g.translate(20, 26), g.rotate(0.1 + ou * 0.62), forme(g, () => { g.moveTo(-26, -6), g.quadraticCurveTo(40, 4, 88, -4), g.quadraticCurveTo(100, 14, 80, 26), g.quadraticCurveTo(20, 34, -26, 18), g.closePath(); }, G1, 5); for (let i = 0; i < 7; i++) { const X = 14 + i * 11; forme(g, () => { g.moveTo(X, 0), g.lineTo(X + 10, 0), g.lineTo(X + 9, -15 - 4 * h1(i)), g.lineTo(X + 1, -14 - 4 * h1(i + 3)), g.closePath(); }, B, 2.6); } g.restore();
  const tete = () => { g.moveTo(-34, -40), g.bezierCurveTo(-14, -70, 34, -64, 48, -36), g.quadraticCurveTo(86, -20, 118, 2), g.quadraticCurveTo(128, 26, 106, 32), g.quadraticCurveTo(50, 32, 16, 34), g.bezierCurveTo(-24, 40, -50, 0, -34, -40), g.closePath(); };
  if (ou > 0.1) forme(g, () => { g.moveTo(0, 22), g.lineTo(108, 28), g.lineTo(96, 34 + 60 * ou), g.lineTo(0, 44), g.closePath(); }, "#070506", 0);
  forme(g, tete, B, 6), g.save(), g.beginPath(), tete(), g.clip(), lavis(g, 0, 150, 0.35), g.fillRect(-60, -80, 220, 160);
  // Cracked paint.
  for (let i = 0; i < 9; i++) { const X = -20 + 130 * h1(i), Y = -40 + 60 * h1(i + 5); trace(g, 2, "rgba(29,26,26,.7)", X, Y, X + 12, Y + 8, X + 9, Y + 19, X + 20, Y + 26); } forme(g, () => { g.moveTo(34, -66), g.lineTo(70, -34), g.lineTo(44, -22), g.lineTo(30, -40), g.closePath(); }, G4, 3); g.restore(), g.beginPath(), tete(), encre(g, 6);
  for (let i = 0; i < 8; i++) { const X = 22 + i * 11.4; forme(g, () => { g.moveTo(X, 31), g.lineTo(X + 10.4, 31), g.lineTo(X + 9.4, 46 + 5 * h1(i) + 8 * m), g.lineTo(X + 1, 45 + 5 * h1(i + 2) + 8 * m), g.closePath(); }, B, 2.6); }
  rond(g, 106, 4, 6, 8, N, 0, 0.4), trace(g, 9, G4, 40, -44, 58, 4, 46, 34), trace(g, 9, G4, 70, -20, 86, 6, 78, 34), rond(g, 47, 34, 7, 7, G2, 3);
  oeil(g, 10, -24, 19, 24, m > 0.6 ? { vide: true, r } : { r, veine: 0.4 + m, cils: true }, 5), g.restore();
}
export function hector(g: G, t: number, o: Allure2 = {}) {
  const w = o.marche ?? 0, m = o.mal ?? 0, q = t * TAU * (w ? 1.8 : 0.4), dy = w ? 26 * abs(sin(q)) : 10 * sin(q), by = -150 - dy;
  auSol(g, 0, 2, 150); trace(g, 17, N, 0, -520, 0, by + 70), trace(g, 9, G1, 0, -520, 0, by + 70); for (let i = 0; i < 9; i++) trace(g, 3, G3, -5, -510 + i * 44, 5, -492 + i * 44);
  const jambe = (x: number, d: number, s: number) => { const a = q + d, X = x + (w ? 54 * cos(a) : s * 34), Y = w ? min(0, 50 * sin(a)) : -34; tuyau(g, x, by + 26, X, Y - 16, s * 26, 19, B), forme(g, () => { g.moveTo(X - 14, Y - 22), g.lineTo(X + 13, Y - 22), g.lineTo(X + 18, Y), g.lineTo(X - 18, Y), g.closePath(); }, N, 3); };
  jambe(-62, 2.4, -1), jambe(66, 0.8, 1);
  for (let i = 0; i < 4; i++) trace(g, 13, i % 2 ? G3 : G4, -92, by - 16, -138 - 8 * i, by - 30 + 12 * i + 8 * sin(q + i), -150, by + 54 + 8 * i);
  const corps = () => { g.moveTo(-94, by - 20), g.bezierCurveTo(-70, by - 62, 50, by - 42, 88, by - 50), g.bezierCurveTo(112, by - 10, 100, by + 46, 56, by + 48), g.bezierCurveTo(0, by + 56, -96, by + 62, -100, by + 20), g.closePath(); };
  forme(g, corps, B, 6), g.save(), g.beginPath(), corps(), g.clip(), lavis(g, 40, -140, 0.5), g.fillRect(-140, by - 80, 280, 170); for (let i = 0; i < 8; i++) { const X = -80 + 170 * h1(i), Y = by - 30 + 70 * h1(i + 4); trace(g, 2.2, "rgba(29,26,26,.6)", X, Y, X + 10, Y + 9, X + 5, Y + 20); } g.restore();
  forme(g, () => { g.moveTo(-40, by - 50), g.quadraticCurveTo(0, by - 26, 44, by - 52), g.lineTo(38, by + 24), g.quadraticCurveTo(0, by + 38, -34, by + 24), g.closePath(); }, G4, 5); for (let i = 0; i < 6; i++) rond(g, -28 + i * 11, by + 16, 4, 4, G1, 2);
  jambe(-46, 0, -1), jambe(82, 3.4, 1); rond(g, 0, by - 44, 17, 6, N, 0);
  const hx = 130 + 40 * m + (o.penche ?? 0) * 60, hy = by - 122 - 26 * m; tuyau(g, 74, by - 26, hx - 18, hy + 26, -20 + 5 * sin(q), 48, B), trace(g, 8, G4, 88, by - 44, 104, by - 10), teteHector(g, hx, hy, 0.86, t, o);
}

// --- Boniface: he was the pig. Now he is the butcher. -------------------------------------------------------------------
export function teteBoniface(g: G, x: number, y: number, k: number, t: number, o: Allure2 = {}) {
  const m = o.mal ?? 0, ou = o.ouvre ?? 0, r = o.regard ?? [0.2 * sin(t * 0.6), 0.2], bas = 58 + 90 * ou;
  g.save(), g.translate(x, y), g.scale(k, k);
  for (const s of [-1, 1]) forme(g, () => { g.moveTo(s * 42, -62), g.quadraticCurveTo(s * 76, -112, s * 96, -78), g.quadraticCurveTo(s * 92, -40, s * 66, -36), g.closePath(); }, G2, 5), forme(g, () => { g.moveTo(s * 54, -62), g.quadraticCurveTo(s * 76, -86, s * 84, -72), g.quadraticCurveTo(s * 80, -52, s * 66, -48), g.closePath(); }, G4, 0);
  const tete = () => { g.moveTo(-60, -50), g.bezierCurveTo(-34, -92, 34, -92, 60, -50), g.bezierCurveTo(116, -10, 116, 50, 74, bas), g.bezierCurveTo(30, bas + 28, -30, bas + 28, -74, bas), g.bezierCurveTo(-116, 50, -116, -10, -60, -50), g.closePath(); };
  forme(g, tete, B, 6), g.save(), g.beginPath(), tete(), g.clip(), lavis(g, 0, 130, 0.45), g.fillRect(-130, -110, 270, 330); for (const s of [-1, 1]) trace(g, 4, "rgba(59,55,52,.8)", s * 88, 8, s * 66, 40, s * 74, 74); for (let i = 0; i < 14; i++) { const X = -80 + 160 * h1(i), Y = -40 + 110 * h1(i + 7); trace(g, 1.8, G3, X, Y, X + 3, Y + 6); }
  if (o.mal) for (let i = 0; i < 6; i++) { const X = -76 + i * 30; trace(g, 5, "rgba(12,10,11,.5)", X, -70 + 10 * h1(i), X + 4, -30 + 30 * h1(i)); } g.restore();
  // Very small eyes, a long way in.
  for (const s of [-1, 1]) rond(g, s * 34, -24, 19, 14, "rgba(59,55,52,.55)", 0), oeil(g, s * 34, -22, 10, 11, m > 0.6 ? { vide: true, r } : { r, fixe: true }, 4), trace(g, 9, N, s * 18, -40 + 5 * m, s * 34, -50, s * 54, -40);
  if (ou > 0.02) dents(g, 11, (u) => [lerp(-72, 72, u), 42 - 10 * sin(u * PI)], (u) => [lerp(-66, 66, u), 46 + (18 + 84 * ou) * sin(u * PI)], clamp(ou * 1.4), { graine: 8, sale: 1 }); else rictus(g, -60, 40, 60, 40, 8, 16 + 14 * m, 0, 10, 8);
  // The snout goes in and out.
  const s = 1 + 0.07 * sin(t * 6); rond(g, 0, 8, 36 * s, 27 * s, G1, 5.5); for (const q of [-1, 1]) rond(g, q * 13, 9, 6.5, 11, N, 0, q * 0.2); trace(g, 3, G3, -18, -12, 0, -17, 18, -12);
  for (const q of [-1, 1]) forme(g, () => { g.moveTo(q * 4, 32), g.bezierCurveTo(q * 34, 22, q * 60, 44, q * 86, 20 + 5 * sin(t * 5)), g.bezierCurveTo(q * 72, 52, q * 30, 52, q * 4, 40), g.closePath(); }, N, 0);
  // A straw hat, eaten on one side.
  rond(g, 0, -76, 72, 14, G1, 5, -0.07), forme(g, () => { g.moveTo(-42, -78), g.lineTo(-38, -112), g.lineTo(40, -118), g.lineTo(43, -84), g.closePath(); }, G1, 5), forme(g, () => { g.moveTo(-41, -84), g.lineTo(-40, -96), g.lineTo(41, -102), g.lineTo(42, -90), g.closePath(); }, N, 0); g.restore();
}
export function boniface(g: G, t: number, o: Allure2 = {}) {
  const w = o.marche ?? 0, m = o.mal ?? 0, q = bat(t, w ? 0.9 : 0.4), dy = w ? abs(q) * 10 : 3 * q, by = -128 - dy;
  auSol(g, 0, 2, 150);
  for (const s of [-1, 1]) { const a = t * TAU * 0.9 + (s > 0 ? PI : 0), X = s * 40 + (w ? 18 * cos(a) : 0), Y = w ? min(0, 20 * sin(a)) : 0; tuyau(g, s * 38, by + 70, X, Y - 14, s * 8, 30), soulier(g, X, Y, 0, 1.3, s); }
  const corps = () => { g.moveTo(-60, by - 78), g.bezierCurveTo(-136, by - 20, -134, by + 84, -54, by + 100), g.lineTo(54, by + 100), g.bezierCurveTo(134, by + 84, 136, by - 20, 60, by - 78), g.closePath(); };
  forme(g, corps, G3, 6), g.save(), g.beginPath(), corps(), g.clip(); for (let i = -7; i < 8; i++) trace(g, 9, G4, i * 24, by - 90, i * 24 + 10 * sin(i), by + 110); lavis(g, 10, 140, 0.5), g.fillRect(-140, by - 90, 290, 210); g.restore();
  // The apron. That is ink.
  const tab = () => { g.moveTo(-38, by - 66), g.lineTo(38, by - 66), g.quadraticCurveTo(48, by - 20, 80, by - 4), g.quadraticCurveTo(92, by + 60, 66, by + 112), g.lineTo(-66, by + 112), g.quadraticCurveTo(-92, by + 60, -80, by - 4), g.quadraticCurveTo(-48, by - 20, -38, by - 66), g.closePath(); };
  forme(g, tab, B, 5), g.save(), g.beginPath(), tab(), g.clip(); for (let i = 0; i < 9; i++) { const X = -70 + 140 * h1(i + 2), Y = by - 30 + 110 * h1(i + 11), R = 8 + 18 * h1(i); rond(g, X, Y, R, R * 0.8, G5, 0), box(g, X - R * 0.3, Y, R * 0.55, R * (1.2 + 1.8 * h1(i + 5)), R * 0.27), g.fill(); } for (const s of [-1, 1]) trace(g, 13, G5, s * 20 - 6, by + 40, s * 24, by + 66), trace(g, 9, G5, s * 20 + 9, by + 38, s * 32, by + 60); g.restore();
  for (const s of [-1, 1]) { const T = s > 0 ? (o.tend ?? 0) : 0, X = lerp(s * 128, 96, T), Y = lerp(by + 44 + 7 * q * s, by - 66, T), a = tuyau(g, s * 84, by - 40, X, Y, s * -28, 34, B); if (s > 0) { g.save(), g.translate(X + cos(a) * 26, Y + sin(a) * 26), g.rotate(a - 1.2 + T), boite(g, -8, -20, 16, 40, 4, G4, 4), forme(g, () => { g.moveTo(-14, -24), g.lineTo(40, -26), g.lineTo(44, -92), g.quadraticCurveTo(10, -104, -12, -88), g.closePath(); }, G1, 5), rond(g, 32, -80, 5, 5, N, 0), forme(g, () => { g.moveTo(38, -28), g.lineTo(44, -92), g.lineTo(26, -70), g.lineTo(32, -48), g.closePath(); }, G5, 0), g.restore(); } gant(g, X, Y, a, 0.98, s > 0 ? "poing" : m > 0.4 ? "griffe" : "pend", 1 + 0.4 * m, s); }
  teteBoniface(g, (o.penche ?? 0) * 40, by - 128 + dy * 0.4, 0.82, t, o);
}

// --- La Nourrice: she never had a face. They painted one. ---------------------------------------------------------------
export function masqueNourrice(g: G, x: number, y: number, k: number, t: number, o: Allure2 = {}) {
  const m = o.mal ?? 0, ou = o.ouvre ?? 0, r = o.regard ?? [0.6 * sin(t * 0.9), 0.3];
  g.save(), g.translate(x, y), g.scale(k, k);
  // Hair, then the cap.
  forme(g, () => { g.moveTo(-66, 40), g.bezierCurveTo(-96, -90, 96, -90, 66, 40), g.quadraticCurveTo(52, 66, 44, 30), g.lineTo(-44, 30), g.quadraticCurveTo(-52, 66, -66, 40), g.closePath(); }, N, 4);
  const v = () => { g.moveTo(-47, -22), g.bezierCurveTo(-46, -66, 46, -66, 47, -22), g.bezierCurveTo(50, 24, 26, 72 + 40 * ou, 0, 74 + 46 * ou), g.bezierCurveTo(-26, 72 + 40 * ou, -50, 24, -47, -22), g.closePath(); };
  forme(g, v, "#faf6ec", 5.5), g.save(), g.beginPath(), v(), g.clip(), lavis(g, 4, 70, 0.38), g.fillRect(-60, -80, 130, 220);
  trace(g, 2.4, G3, 12, -60, 20, -34, 8, -20, 22, 2, 12, 22), trace(g, 2, G3, 20, -34, 34, -28), trace(g, 2, G3, 22, 2, 36, 8); for (const s of [-1, 1]) rond(g, s * 28, 20, 11, 8, "rgba(109,103,95,.38)", 0); g.restore();
  // Two holes, and something behind them.
  for (const s of [-1, 1]) { forme(g, () => { g.moveTo(s * 8, -6), g.quadraticCurveTo(s * 22, -26 - 8 * m, s * 38, -8), g.quadraticCurveTo(s * 24, 8 + 6 * m, s * 8, -6), g.closePath(); }, "#040303", 4), (g.fillStyle = B), disc(g, s * 22 + r[0] * 8, -8 + r[1] * 5, 3.4 + 1.6 * m), g.fill(); trace(g, 3, N, s * 9, -32, s * 24, -40, s * 40, -30); }
  trace(g, 3, G3, 0, 4, -5, 18, 3, 20);
  if (ou > 0.05) dents(g, 7, (u) => [lerp(-24, 24, u), 38 - 4 * sin(u * PI)], (u) => [lerp(-22, 22, u), 40 + (10 + 78 * ou) * sin(u * PI)], clamp(ou * 1.2), { graine: 5 }); else forme(g, () => { g.moveTo(-15, 40), g.quadraticCurveTo(-7, 33, 0, 37), g.quadraticCurveTo(7, 33, 15, 40), g.quadraticCurveTo(0, 52 + 3 * m, -15, 40), g.closePath(); }, N, 0), trace(g, 2.4, N, -22 - 8 * m, 38 - 6 * m, 0, 45, 22 + 8 * m, 38 - 6 * m);
  forme(g, () => { g.moveTo(-62, -40), g.bezierCurveTo(-74, -100, -30, -104, -22, -86), g.bezierCurveTo(-10, -116, 26, -112, 24, -84), g.bezierCurveTo(44, -104, 78, -84, 62, -40), g.quadraticCurveTo(0, -68, -62, -40), g.closePath(); }, B, 5), trace(g, 3, G2, -40, -58, -34, -80), trace(g, 3, G2, 0, -64, 2, -92), trace(g, 3, G2, 38, -58, 42, -80), trace(g, 8, G4, -6, -78, 6, -78), trace(g, 8, G4, 0, -84, 0, -72); g.restore();
}
/** An arm with one elbow too many, from the shoulder to the hand. */
export function brasLong(g: G, x0: number, y0: number, x1: number, y1: number, s: number, t: number, k = 1, p: Main_ = "griffe") {
  const mx = lerp(x0, x1, 0.4) + s * 70 * k, my = lerp(y0, y1, 0.3) - 40 * k, nx = lerp(x0, x1, 0.72) - s * 54 * k, ny = lerp(y0, y1, 0.75) + 20 * k; tuyau(g, x0, y0, mx, my, s * 12, 15 * k, B), tuyau(g, mx, my, nx, ny, -s * 14, 13 * k, B); const a = tuyau(g, nx, ny, x1, y1, s * 10, 12 * k, B); rond(g, mx, my, 11 * k, 11 * k, G1, 4 * k), rond(g, nx, ny, 10 * k, 10 * k, G1, 4 * k), gant(g, x1, y1, a + 0.08 * sin(t * 9), 0.95 * k, p, 2.1, s);
}
export function nourrice(g: G, t: number, o: Allure2 = {}) {
  const m = o.mal ?? 0, q = sin(t * 1.7), p = o.penche ?? 0, hx = p * 90 + 8 * q, hy = -392 + p * 60; auSol(g, 0, 2, 120);
  // A bell with nobody ringing it.
  const robe = () => { g.moveTo(-26, -300), g.bezierCurveTo(-50, -200, -70, -120, -92, 0); for (let i = 0; i < 6; i++) g.quadraticCurveTo(-92 + i * 30.6 + 15, 10 + 5 * sin(t * 5 + i), -92 + (i + 1) * 30.6, 0); g.bezierCurveTo(70, -120, 50, -200, 26, -300), g.closePath(); };
  forme(g, robe, G4, 6), g.save(), g.beginPath(), robe(), g.clip(); for (let i = -4; i < 5; i++) trace(g, 6, G5, i * 6, -290, i * 14 + 4 * q, -130, i * 22, 10); lavis(g, 0, 100, 0.5), g.fillRect(-100, -300, 210, 320); g.restore();
  forme(g, () => { g.moveTo(-22, -286), g.lineTo(22, -286), g.quadraticCurveTo(30, -210, 26, -160), g.quadraticCurveTo(52, -80, 44, -24), g.quadraticCurveTo(0, -10, -44, -24), g.quadraticCurveTo(-52, -80, -26, -160), g.quadraticCurveTo(-30, -210, -22, -286), g.closePath(); }, B, 5); trace(g, 11, G5, -26, -162, 0, -154, 26, -162); trace(g, 13, G3, -8, -240, 8, -240), trace(g, 13, G3, 0, -248, 0, -232);
  const T = o.tend ?? 0; brasLong(g, -26, -284, lerp(-86, -150, T), lerp(-60, -330, T) + 8 * q, -1, t), brasLong(g, 26, -284, lerp(88, 170, T), lerp(-70, -350, T) - 8 * q, 1, t);
  tuyau(g, 0, -290, hx, hy + 50, 10 * q, 15, B), masqueNourrice(g, hx, hy, 0.94, t, { mal: m, ...o });
}
/** In the cradle: `faux`, it only looks like one. */
export function poupon(g: G, x: number, y: number, k: number, t: number, o: { pleure?: number; faux?: boolean; dort?: boolean; r?: [number, number] } = {}) {
  g.save(), g.translate(x, y), g.scale(k, k); const s = o.pleure ? 4 * sin(t * 30) : 0;
  rond(g, s, 0, 40, 37, B, 5), trace(g, 5, N, s, -36, s + 8, -52, s - 4, -54, s - 3, -44); for (const q of [-1, 1]) rond(g, s + q * 24, 10, 9, 6, "rgba(109,103,95,.45)", 0);
  if (o.dort) for (const q of [-1, 1]) trace(g, 4, N, s + q * 16 - 9, -5, s + q * 16, 3, s + q * 16 + 9, -5); else for (const q of [-1, 1]) oeil(g, s + q * 15, -6, 11, 15, o.faux ? { vide: true, r: o.r ?? [0, 0] } : { r: o.r ?? [0, 0.2], ferme: o.pleure ? 0.4 : 0 }, 4);
  if (o.faux) rictus(g, s - 28, 14, s + 28, 14, 5, 17, 0, 9, 4); else if (o.pleure) { rond(g, s, 19, 13 + 3 * sin(t * 20), 11, "#070506", 4), rond(g, s, 25, 7, 4, G3, 0); for (const q of [-1, 1]) for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i * 0.5 + (q > 0 ? 0.2 : 0)) % 1; rond(g, s + q * (28 + 26 * u), -4 - 20 * sin(u * PI) + 26 * u, 4, 6, B, 2.4); } } else trace(g, 4, N, s - 8, 17, s, 22, s + 8, 17);
  g.restore();
}

// --- Fin: the iris that closes at the end of every picture. It has teeth. ----------------------------------------------
/** What is left of the light: a hole of radius r round x, y. */
export function iris(g: G, x: number, y: number, r: number, t: number, o: { dents?: number; ouvre?: number; opaque?: number } = {}) {
  g.save(), g.beginPath(), g.rect(-1700, -1000, 5000, 2900), g.arc(x, y, max(0, r), 0, TAU, true), (g.fillStyle = `rgba(6,5,6,${o.opaque ?? 1})`), g.fill("evenodd");
  const d = o.dents ?? 0; if (d > 0.01 && r > 4) {
    disc(g, x, y, r), encre(g, 10 + 16 * d, G4); const n = 34; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.02 * sin(t * 3 + i), l = r * (0.1 + 0.08 * h1(i)) * d * (1 + 0.12 * sin(t * 7 + i * 2)), w = (TAU / n) * r * 0.48, v = 226 - 50 * h1(i + 4); g.save(), g.translate(x + cos(a) * r, y + sin(a) * r), g.rotate(a + PI / 2), g.beginPath(), g.moveTo(-w, -4), g.lineTo(w, -4), g.quadraticCurveTo(w * 0.92, l * 0.8, w * 0.4, l), g.quadraticCurveTo(0, l * 1.08, -w * 0.4, l * 0.96), g.quadraticCurveTo(-w * 0.95, l * 0.8, -w, -4), g.closePath(), (g.fillStyle = `rgb(${v},${v - 5},${v - 22})`), g.fill(), encre(g, 4), forme(g, () => { g.moveTo(-w, -6), g.lineTo(w, -6), g.lineTo(w * 0.8, l * 0.26), g.quadraticCurveTo(0, l * 0.4, -w * 0.8, l * 0.26), g.closePath(); }, G5, 0), g.restore(); }
  }
  g.restore();
}
export const DESSINE: Record<Exclude<Monstre, "fin" | "brouillon">, (g: G, t: number, o?: Allure2) => void> = { sourire, cocotte, asticots, hector, boniface, nourrice };
