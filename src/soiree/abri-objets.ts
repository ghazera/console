// What there is to save, in ink: things on shelves, and people who would rather stay on the sofa.
import type { Hote, Truc } from "./abri";
import { cou_, ENCRE, fil, pantin, plein, tube, type Pantin, type Pose } from "./pantins";
import { abs, box, clamp, cos, disc, max, PI, sin, TAU, type G } from "./pinceau";
import { tete as visage } from "./tetes";
import type { Tete } from "./textes";
import { toileDe } from "./traits";

const carre = (g: G, c: string, x: number, y: number, w: number, h: number, r = 4, l = 3) => (box(g, x, y, w, h, r), plein(g, c, l)), rond = (g: G, c: string, x: number, y: number, a: number, b = a, l = 3, q = 0) => (disc(g, x, y, a, b, q), plein(g, c, l)), tache = (g: G, c: string, x: number, y: number, a: number, b = a, q = 0) => ((g.fillStyle = c), disc(g, x, y, a, b, q), g.fill());
/** Standing on 0,0, about sixty high. */
export function truc(g: G, k: Truc, x: number, y: number, z = 1, a = 0, t = 0) {
  g.save(), g.translate(x, y), g.rotate(a), g.scale(z, z), (g.lineJoin = g.lineCap = "round");
  switch (k) {
    case "conserve":
      carre(g, "#c9d2e2", -20, -46, 40, 46, 5), carre(g, "#e8503a", -20, -38, 40, 29, 0), tache(g, "#ffe9a8", 0, -24, 11, 9), tache(g, "#e8503a", -4, -25, 4, 3), tache(g, "#e8503a", 4, -22, 4, 3), rond(g, "#e6ecf6", 0, -46, 20, 6), fil(g, "rgba(255,255,255,.7)", 3, -14, -34, -14, -14);
      break;
    case "eau":
      cou_(g, () => { g.moveTo(-15, 0), g.lineTo(-16, -36), g.quadraticCurveTo(-15, -46, -7, -50), g.lineTo(-7, -56), g.lineTo(7, -56), g.lineTo(7, -50), g.quadraticCurveTo(15, -46, 16, -36), g.lineTo(15, 0), g.closePath(); }, "#a9e4ff", 3), carre(g, "#fff", -16, -32, 32, 15, 2, 2), fil(g, "#3a8fd0", 3, -9, -24, -4, -28, 1, -24), fil(g, "#3a8fd0", 3, 1, -24, 5, -28, 10, -24), carre(g, "#3a8fd0", -8, -63, 16, 9, 3), fil(g, "rgba(255,255,255,.85)", 3, -10, -40, -10, -36);
      break;
    case "radio":
      fil(g, ENCRE, 7, 20, -44, 34, -72), fil(g, "#dfe6f2", 3, 20, -44, 34, -72), carre(g, "#ffcf3f", -32, -46, 64, 44, 9), rond(g, "#3a2f5e", -13, -24, 14, 14), tache(g, "#6a5a9a", -13, -24, 8), carre(g, "#fff6e2", 6, -39, 21, 11, 2, 2), fil(g, "#e2394a", 2, 14 + 5 * sin(t * 2), -38, 14 + 5 * sin(t * 2), -30), rond(g, "#e2394a", 12, -15, 5, 5, 2), rond(g, "#5fd0a0", 24, -15, 5, 5, 2);
      break;
    case "lampe":
      cou_(g, () => { g.moveTo(-34, -20), g.lineTo(10, -20), g.lineTo(28, -32), g.lineTo(36, -32), g.lineTo(36, 0), g.lineTo(28, 0), g.lineTo(10, -8), g.lineTo(-34, -8), g.closePath(); }, "#e2394a", 3), carre(g, "#ffe9a8", 34, -33, 7, 34, 3), carre(g, "#2b2440", -16, -25, 13, 6, 2, 2);
      break;
    case "poele":
      g.rotate(-0.5), fil(g, ENCRE, 15, 12, -18, 48, -18), fil(g, "#8a5832", 8, 14, -18, 48, -18), rond(g, "#3a3f55", -12, -18, 25, 25), tache(g, "#565d7a", -12, -18, 18), fil(g, "rgba(255,255,255,.5)", 3, -26, -24, -22, -31, -14, -33);
      break;
    case "masque":
      fil(g, ENCRE, 13, 26, -30, 34, -50, 32, -70), fil(g, "#ff8a3f", 7, 26, -30, 34, -50, 32, -70), carre(g, "#ff8a3f", -30, -44, 58, 38, 15), carre(g, "#a9e4ff", -23, -38, 44, 22, 9), fil(g, "rgba(255,255,255,.9)", 4, -14, -34, -18, -26), rond(g, "#ff8a3f", -1, -14, 8, 7, 2);
      break;
    case "trousse":
      cou_(g, () => { g.moveTo(-12, -42), g.quadraticCurveTo(0, -58, 12, -42); }, "transparent", 6), carre(g, "#fffdf6", -32, -44, 64, 44, 8), carre(g, "#e2394a", -6, -36, 12, 28, 2, 0), carre(g, "#e2394a", -14, -28, 28, 12, 2, 0);
      break;
    case "carte":
      cou_(g, () => { g.moveTo(-34, -40), g.lineTo(-12, -48), g.lineTo(12, -40), g.lineTo(34, -48), g.lineTo(34, -6), g.lineTo(12, 2), g.lineTo(-12, -6), g.lineTo(-34, 2), g.closePath(); }, "#fff1c8", 3), fil(g, "#cbb27a", 2, -12, -48, -12, -6), fil(g, "#cbb27a", 2, 12, -40, 12, 2), g.setLineDash([5, 5]), fil(g, "#3a8fd0", 3, -26, -10, -8, -34, 14, -18), g.setLineDash([]), fil(g, "#e2394a", 5, 14, -24, 26, -12), fil(g, "#e2394a", 5, 26, -24, 14, -12);
      break;
    case "hache":
      g.rotate(0.25), fil(g, ENCRE, 13, 0, 0, 4, -56), fil(g, "#c98a4a", 7, 0, 0, 4, -56), cou_(g, () => { g.moveTo(0, -62), g.lineTo(-24, -70), g.quadraticCurveTo(-34, -50, -22, -34), g.lineTo(0, -44), g.closePath(); }, "#d7e0ee", 3), carre(g, "#e2394a", -2, -64, 13, 22, 3);
      break;
    case "cartes":
      for (const [q, c] of [[-0.45, "#5cc9ff"], [-0.05, "#fffdf6"], [0.4, "#ff5d8f"]] as const) g.save(), g.rotate(q), carre(g, c, -13, -52, 28, 42, 4), q > -0.4 && q < 0 && (tache(g, "#e2394a", -2, -33, 5), tache(g, "#e2394a", 5, -33, 5), g.beginPath(), g.moveTo(-6, -30), g.lineTo(10, -30), g.lineTo(2, -20), (g.fillStyle = "#e2394a"), g.fill()), g.restore();
      break;
    case "manuel":
      g.rotate(-0.06), carre(g, "#3f8a4a", -24, -58, 48, 58, 4), carre(g, "#2f6e39", -24, -58, 9, 58, 3), rond(g, "#ffcf3f", 5, -36, 12, 12, 2.5), fil(g, "#3f8a4a", 3, 5, -44, 5, -30), fil(g, "#3f8a4a", 3, -1, -38, 11, -38), fil(g, "#ffe9a8", 3, -7, -13, 17, -13);
      break;
    case "cadenas":
      (g.strokeStyle = ENCRE), (g.lineWidth = 15), g.beginPath(), g.arc(0, -34, 14, PI, TAU), g.stroke(), (g.strokeStyle = "#c9d2e2"), (g.lineWidth = 8), g.beginPath(), g.arc(0, -34, 14, PI, TAU), g.stroke(), carre(g, "#ffb52e", -24, -36, 48, 36, 7), tache(g, ENCRE, 0, -20, 5), carre(g, ENCRE, -2, -20, 4, 11, 1, 0);
      break;
    case "insecticide":
      carre(g, "#7fd06a", -15, -48, 30, 48, 5), carre(g, "#fffdf6", -15, -36, 30, 19, 0, 2), fil(g, "#e2394a", 4, -7, -33, 7, -21), fil(g, "#e2394a", 4, 7, -33, -7, -21), carre(g, "#e2394a", -8, -60, 16, 12, 3), carre(g, "#fff", -14, -58, 8, 5, 1, 2);
      break;
    case "harmonica":
      carre(g, "#dfe6f2", -34, -28, 68, 9, 4), carre(g, "#c2402f", -32, -20, 64, 9, 1), carre(g, "#dfe6f2", -34, -12, 68, 9, 4); for (let i = 0; i < 8; i++) (g.fillStyle = ENCRE), g.fillRect(-28 + i * 7.4, -18, 4, 5);
      break;
    case "marcel": marcel(g, 0, 0, 0.62, t); break;
    case "chat": chat(g, 0, 0, 1, t); break;
    default: g.scale(0.42, 0.42), hote(g, k, 0, 0, 1, t);
  }
  g.restore();
}
const FAITS = new Map<Truc, HTMLCanvasElement>();
/** The same, painted once: there are thirty of them in the house. */
export function pose(g: G, k: Truc, x: number, y: number, z = 1, a = 0) {
  let c = FAITS.get(k); c ?? FAITS.set(k, (c = toileDe(180, 180, (o) => { o.scale(1.5, 1.5), truc(o, k, 60, 100); }))); g.save(), g.translate(x, y), a && g.rotate(a), g.scale(z, z), g.drawImage(c, -60, -100, 120, 120), g.restore();
}
// --- People --------------------------------------------------------------------------------------------
export const MAMIE: Pantin = { peau: "#f6cdb4", poil: "#cfd3ea", coupe: "bouclee", habit: "#8a5ac0", bas: "#5f3f8f", col: "#ffd0e0", l: 40, h: 42, m: 0.4, nez: 13, grand: false, gros: 1.15, acc: "lunettes", robe: true, sourcil: 0.6, vieux: 1, plus: "bijoux" }, KEVIN: Pantin = { peau: "#f2c49e", poil: "#7a4a2a", coupe: "epis", habit: "#2ec4a6", bas: "#3a4a78", col: "#ffcf3f", l: 34, h: 44, m: 0.35, nez: 9, grand: true, sourcil: 1.2 };
/** The two who come, or not. */
export function hote(g: G, k: Hote, x: number, y: number, z: number, t: number, o: Pose = {}) {
  if (k === "marcel") return marcel(g, x, y, z * 1.5, t, { vers: o.vers });
  if (k === "chat") return chat(g, x, y, z * 1.8, t, o.vers, o.marche);
  pantin(g, k === "mamie" ? MAMIE : KEVIN, x, y, z * (k === "mamie" ? 0.9 : 0.86), t, o);
  if (k === "kevin") {
    // He has not heard a word since his birthday.
    const h = 292 * 0.86 * z; g.save(), g.translate(x, y - h), g.scale(z, z), (g.strokeStyle = ENCRE), (g.lineWidth = 13), g.beginPath(), g.arc(0, 8, 42, PI * 1.08, PI * 1.92), g.stroke(), (g.strokeStyle = "#e2394a"), (g.lineWidth = 7), g.beginPath(), g.arc(0, 8, 42, PI * 1.08, PI * 1.92), g.stroke(); for (const s of [-1, 1]) carre(g, "#e2394a", s * 40 - 9, -4, 18, 30, 8); g.restore();
  }
}
/** Marcel at home: the same one, without the jacket. */
export function marcel(g: G, x: number, y: number, k: number, t: number, { vers = 1, verre = true, content = 0.5, sale = 0, marche = 0 }: { vers?: number; verre?: boolean; content?: number; sale?: number; marche?: number } = {}) {
  const p = marche ? sin(t * marche * PI) : 0, R = sale ? "#d9688f" : "#ff7fa3", D = sale ? "#b04a72" : "#ff5d8f"; g.save(), g.translate(x, y - (marche ? abs(p) * 6 * k : 0)), g.scale(k * vers, k), (g.lineJoin = g.lineCap = "round");
  tache(g, "rgba(20,8,40,.3)", 0, 0, 34, 7);
  tube(g, "#e8507f", 5, -3 + p * 12, -48, -6 + p * 20, -22, -4 + p * 26, -2), marche ? tube(g, "#e8507f", 5, 3 - p * 12, -48, 6 - p * 20, -22, 4 - p * 26, -2) : tube(g, "#e8507f", 5, 6, -48, 22, -34, 2, -26);
  cou_(g, () => { g.moveTo(-28, -70), g.quadraticCurveTo(-52, -74, -46, -92), g.quadraticCurveTo(-34, -98, -20, -88); }, D, 3);
  rond(g, R, -4, -70, 32, 23, 3.4, -0.12), cou_(g, () => { g.moveTo(-24, -76), g.quadraticCurveTo(-4, -94, 16, -72), g.quadraticCurveTo(0, -56, -22, -62), g.closePath(); }, D, 2.6);
  const q = 3 * sin(t * 1.6); (g.strokeStyle = ENCRE), (g.lineWidth = 18), g.beginPath(), g.moveTo(20, -78), g.bezierCurveTo(46, -92, 2, -112, 22 + q, -134), g.stroke(), (g.strokeStyle = R), (g.lineWidth = 11.5), g.stroke();
  g.save(), g.translate(24 + q, -140), g.rotate(0.03 * sin(t * 2.1)), rond(g, R, 0, 0, 16, 14), cou_(g, () => { g.moveTo(10, -6), g.quadraticCurveTo(34, -8, 34, 12), g.quadraticCurveTo(20, 12, 9, 8), g.closePath(); }, "#ffe3c4", 3), cou_(g, () => { g.moveTo(34, 12), g.quadraticCurveTo(35, 0, 27, -4), g.quadraticCurveTo(20, 6, 24, 12), g.closePath(); }, ENCRE, 2);
  for (const [a, b] of [[-3, 7], [5, 6.4]] as const) rond(g, "#fffdf6", a, -5, b, b + 1, 2.4), tache(g, ENCRE, a + 2, -4, 2.2);
  (g.fillStyle = D), g.beginPath(), g.rect(-11, -13, 24, 5 + 2 * (1 - content)), g.fill(), fil(g, ENCRE, 2.4, -11, -7 + 2 * (1 - content), 13, -7 + 2 * (1 - content));
  for (const s of [-1, 0, 1]) fil(g, D, 5, -6 + s * 3, -13, -9 + s * 7, -24); g.restore();
  cou_(g, () => { g.moveTo(6, -92), g.lineTo(-8, -99), g.lineTo(-8, -84), g.closePath(), g.moveTo(6, -92), g.lineTo(20, -99), g.lineTo(20, -84), g.closePath(); }, "#2fb5a0", 2.4);
  if (verre) tube(g, R, 7, 14, -74, 34, -66, 44, -78 + 2 * sin(t * 2.4)), g.save(), g.translate(46, -82 + 2 * sin(t * 2.4)), cou_(g, () => { g.moveTo(-14, -22), g.lineTo(14, -22), g.lineTo(0, -4), g.closePath(); }, "#ffcf3f", 2.6), fil(g, ENCRE, 3, 0, -4, 0, 10), fil(g, ENCRE, 3, -8, 11, 8, 11), tache(g, "#e2394a", 6, -24, 4), g.restore();
  if (sale) for (let i = 0; i < 5; i++) tache(g, "#ffb0e0", -20 + i * 11, -70 + 10 * sin(i * 3), 3 + (i % 3));
  g.restore();
}
/** The cat. It has understood long before everybody. */
export function chat(g: G, x: number, y: number, k: number, t: number, vers = 1, marche = 0) {
  const p = marche ? sin(t * marche * PI) : 0; g.save(), g.translate(x, y), g.scale(k * vers, k), (g.lineJoin = g.lineCap = "round"), tache(g, "rgba(20,8,40,.28)", 0, 0, 26, 5);
  (g.strokeStyle = ENCRE), (g.lineWidth = 11), g.beginPath(), g.moveTo(-18, -14), g.bezierCurveTo(-42, -14, -28 + 6 * sin(t * 1.9), -40, -42 + 9 * sin(t * 1.9), -48), g.stroke(), (g.strokeStyle = "#565066"), (g.lineWidth = 6), g.stroke();
  for (const s of [-13, 9]) tube(g, "#565066", 6, s, -12, s + p * 7, -1);
  rond(g, "#565066", 0, -17, 23, 14), rond(g, "#565066", 17, -32, 14, 12.5); for (const s of [8, 24]) cou_(g, () => { g.moveTo(s - 5, -39), g.lineTo(s + (s < 10 ? -2 : 3), -53), g.lineTo(s + 6, -41), g.closePath(); }, "#565066", 2.6);
  for (const s of [12, 23]) rond(g, "#e6ff7a", s, -33, 4.6, 5, 2), tache(g, ENCRE, s + 0.6, -33, 1.4, 3.8); tache(g, "#ff9fb8", 18, -27, 2.4, 1.8);
  for (const s of [-1, 1]) fil(g, "#fff", 1.2, 18 + s * 6, -26, 18 + s * 19, -28), fil(g, "#fff", 1.2, 18 + s * 6, -24, 18 + s * 18, -22);
  g.restore();
}
/** You, as the siren found you: a dressing gown, slippers, and no plan. */
export interface Allure { vers?: number; marche?: number; joie?: number; porte?: Truc[]; tombe?: number; masque?: boolean; mal?: boolean; bras?: "repos" | "haut" | "porte" | "assis" | "tient"; sale?: number; baisse?: number; yeux?: number }
export function reveille(g: G, id: Tete, i: number, x: number, y: number, k: number, t: number, o: Allure = {}) {
  const { vers = 1, marche = 0, porte = [], tombe = 0, baisse = 0 } = o, u = t * marche * PI, p = marche ? sin(u) : 0, saut = marche ? -abs(cos(u)) * 9 : sin(t * 2 + i) * 1.4, C = i ? "#4fb3ea" : "#ff7aa8", D = i ? "#2f86c0" : "#d94a80", P = "#ffd9b0";
  g.save(), g.translate(x, y), g.scale(k * vers, k), (g.lineJoin = g.lineCap = "round"), tache(g, "rgba(20,8,40,.3)", 0, 0, 48, 9);
  if (tombe) { const f = clamp(tombe * 3); g.translate(0, -26 * f), g.rotate(-1.45 * f * (tombe > 0.1 ? 1 : tombe * 10)); }
  if (baisse) g.translate(0, 0), g.scale(1.12, 1 - 0.42 * clamp(baisse * 6));
  const assis = o.bras === "assis";
  for (const s of [-1, 1]) {
    const f = p * s, X = assis ? 34 + s * 9 : s * 13 + f * 32, Y = assis ? -4 : -5 - (marche ? max(0, cos(u) * s) * 20 : 0);
    assis ? tube(g, "#fff1d6", 13, s * 11, -52, 40 + s * 9, -56, X, Y - 4) : tube(g, "#fff1d6", 13, s * 11, -76 + saut, s * 13 + f * 12, -40, X, Y - 4);
    // Rabbit slippers: they were on offer.
    cou_(g, () => g.ellipse(X + 5, Y, 17, 9, 0, 0, TAU), "#fffdf6", 3), cou_(g, () => { g.ellipse(X + 1, Y - 14, 4, 9, -0.3, 0, TAU); }, "#fffdf6", 2.4), cou_(g, () => { g.ellipse(X + 9, Y - 14, 4, 9, 0.25, 0, TAU); }, "#fffdf6", 2.4), tache(g, ENCRE, X + 14, Y - 2, 1.8);
  }
  const A = (assis ? -108 : -132) + saut, pr = porte.length > 0 || o.bras === "porte", dos = pr ? [40, A + 40, 44, A + 34] : o.bras === "haut" ? [44, A - 26, 40 + 5 * sin(t * 13), A - 62] : assis ? [34, A + 34, 32, A + 58] : [-34, A + 32, -26 + p * 30, A + 60];
  tube(g, D, 14, -20, A + 2, dos[0] - (pr ? 6 : 0), dos[1], dos[2], dos[3]), cou_(g, () => g.arc(dos[2], dos[3], 8, 0, TAU), P, 3);
  // The gown flies behind when one runs.
  const v = marche ? 13 + 5 * sin(u * 2) : 0; cou_(g, () => { g.moveTo(-23, A - 6), g.quadraticCurveTo(-30, A + 44, -40 - v, A + 92 - v * 0.4), g.quadraticCurveTo(-8, A + 102 + 3 * sin(u * 2), 36, A + 90), g.quadraticCurveTo(29, A + 44, 23, A - 6), g.quadraticCurveTo(0, A - 18, -23, A - 6); }, C);
  cou_(g, () => { g.moveTo(-10, A - 10), g.lineTo(6, A + 40), g.lineTo(18, A - 9), g.closePath(); }, "#fff1d6", 2.6), fil(g, D, 9, -31, A + 46, 0, A + 52, 31, A + 45), fil(g, D, 7, 8, A + 50, 14, A + 72 + 4 * sin(u + 1));
  g.save(), g.translate(2, A - 50), g.rotate(0.05 * p), visage(g, id, 0, 0, 46, { t, joie: o.mal ? -0.7 : (o.joie ?? 0.2), rond: false, oeil: o.yeux ?? 0.3 });
  if (o.mal) g.globalAlpha = 0.34, tache(g, "#ff5dc8", 0, 6, 44, 42), (g.globalAlpha = 1), tache(g, "#ff9fe0", -22, 12, 5), tache(g, "#ff9fe0", 26, -4, 4), tache(g, "#ff9fe0", 8, 24, 3.5);
  if (o.masque) carre(g, "#ff8a3f", -30, -20, 66, 40, 17, 3.4), (g.globalAlpha = 0.72), carre(g, "#a9e4ff", -22, -13, 50, 25, 10, 2.6), (g.globalAlpha = 1), fil(g, ENCRE, 13, 40, 8, 54, -20, 48, -52), fil(g, "#ff8a3f", 7, 40, 8, 54, -20, 48, -52);
  g.restore();
  if (o.sale) for (let i = 0; i < 6; i++) tache(g, "#ff9fe0", -26 + ((i * 23) % 54), A + 8 + ((i * 31) % 76), 3 + (i % 3) * 2);
  // What is carried hides half the way.
  if (porte.length) { let h = A + 46; for (const [n, q] of porte.entries()) { const gros = q === "mamie" || q === "kevin", w = gros ? 0.95 : q === "marcel" ? 1 : 0.92; gros ? (g.save(), g.translate(12, h - 4), g.rotate(-PI / 2 + 0.12), g.translate(-60, 34), truc(g, q, 0, 0, w, 0, t), g.restore()) : truc(g, q, 40 + 3 * sin(n * 3 + u), h + 4, w, 0.06 * sin(u + n), t), (h -= gros ? 62 : q === "marcel" ? 70 : 42); } }
  const av = pr ? [44, A + 44, 56, A + 48] : o.bras === "haut" ? [-40, A - 26, -38 + 5 * sin(t * 13 + 1), A - 62] : o.bras === "tient" ? [38, A + 20, 58, A + 8] : assis ? [30, A + 40, 44, A + 56] : [40, A + 32, 30 - p * 30, A + 60];
  tube(g, C, 14, o.bras === "haut" ? -18 : 20, A + 2, av[0], av[1], av[2], av[3]), cou_(g, () => g.arc(av[2], av[3], 8, 0, TAU), P, 3);
  g.restore();
}
