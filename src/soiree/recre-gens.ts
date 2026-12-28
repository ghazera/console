// The people of the big break: raincoats, supervisors with a blackboard for a face, the staff room, and a sun made of papier-mâché.
import { ENCRE, plein } from "./pantins";
import { abs, back, box, clamp, cos, disc, floor, lerp, max, min, PI, sin, smooth, TAU, write, type G } from "./pinceau";
import { tete } from "./tetes";
import type { Tete } from "./mots-tetes";
import { toileDe } from "./traits";

export const JAUNE = "#ffc822", OMBRE = "#e8990f", CLAIR = "#ffe27a", ROUGE = "#e4383f", CRAIE = "#f4f1e4", TABLEAU = "#21453b", BOIS = "#c78a4c", BOIS2 = "#8f5a2c", NUIT = "#1b2140";
type Bout = (string | CanvasGradient);
/** A closed shape, outlined. Points two by two; three pairs after a `q` would be too clever. */
export const pan = (g: G, c: Bout, w: number, ...p: number[]) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(), (g.fillStyle = c), g.fill(), w && ((g.strokeStyle = ENCRE), (g.lineWidth = w), (g.lineJoin = "round"), g.stroke()); };
export const ligne = (g: G, c: string, w: number, ...p: number[]) => { (g.strokeStyle = c), (g.lineWidth = w), (g.lineCap = g.lineJoin = "round"), g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
/** A shape, what is painted inside it, then its outline on top. */
const corps = (g: G, trace: () => void, c: Bout, w: number, dedans: () => void) => { g.beginPath(), trace(), (g.fillStyle = c), g.fill(), g.save(), g.clip(), dedans(), g.restore(), g.beginPath(), trace(), (g.strokeStyle = ENCRE), (g.lineWidth = w), (g.lineJoin = "round"), g.stroke(); };
const courbe = (g: G, c: string, w: number, a: number, b: number, d: number, e: number, h: number, i: number) => { (g.strokeStyle = c), (g.lineWidth = w), (g.lineCap = "round"), g.beginPath(), g.moveTo(a, b), g.quadraticCurveTo(d, e, h, i), g.stroke(); };
export const rnd = (n: number) => { const x = sin(n * 127.1 + 11.7) * 43758.5453; return x - floor(x); };

export interface AllureC { dos?: boolean; /** Where they are in their step, in turns; nothing: they stand still. */ pas?: number; /** Arms: 0 along the body, 1 up. */ bras?: number; /** Leaning, radians. */ penche?: number; tete?: Tete; joie?: number; t?: number; no?: number; ferme?: boolean; /** Sitting on something. */ assis?: boolean; peur?: number; ouvre?: number; tire?: boolean }
/** Somebody in a raincoat, feet at 0,0 and a hundred units tall. */
export function cire(g: G, x: number, y: number, k: number, o: AllureC = {}) {
  const { dos = false, pas, bras = 0, penche = 0, t = 0, assis = false, peur = 0 } = o, u = pas === undefined ? 0 : sin(pas * TAU), saut = pas === undefined ? 0 : abs(cos(pas * TAU)) * 3; g.save(), g.translate(x + (peur ? sin(t * 60) * 0.8 * peur : 0), y), g.scale(k, k), g.rotate(penche);
  const w = 3.4;
  // Boots first: rubber, red, too big.
  if (assis) for (const s of [-1, 1]) { g.save(), g.translate(s * 9, -13), box(g, -6, 0, 12, 13, 4), plein(g, ROUGE, w), box(g, -6 + (dos ? 0 : -1), 8, 14, 6, 3), plein(g, "#b8232c", w), g.restore(); }
  else for (const s of [-1, 1]) { const l = pas === undefined ? 0 : max(0, s * u) * 9; g.save(), g.translate(s * 8.5, -l), box(g, -6.2, -19, 12.4, 18, 4), plein(g, ROUGE, w), box(g, -7, -6, dos ? 14 : 15, 7, 3), plein(g, "#b8232c", w), (g.fillStyle = "rgba(255,255,255,.5)"), g.fillRect(-3.6, -15, 2.4, 6), g.restore(); }
  g.translate(0, -saut + (assis ? 6 : 0));
  // The arms go behind the coat when they are down.
  const manche = (s: number) => { const a = lerp(0.24, 2.7, bras) + (pas === undefined || bras > 0.3 ? 0 : s * u * 0.45); g.save(), g.translate(s * 15, -56), g.rotate(-s * a), box(g, -6, -3, 12, 29, 6), plein(g, s < 0 ? JAUNE : OMBRE, w), disc(g, 0, 28, 5.2), plein(g, "#ffd9b8", w), g.restore(); };
  if (o.tire) { for (const s of [-1, 1]) g.save(), g.translate(s * 6 + 4, -50), g.rotate(-1.45), box(g, -5, -2, 11, 27, 5), plein(g, s < 0 ? JAUNE : OMBRE, w), g.restore(); }
  else if (bras < 0.5) manche(-1), manche(1);
  // The coat: a tent.
  const bas = assis ? -15 : -17; corps(g, () => { g.moveTo(-12, -64), g.quadraticCurveTo(-24, -40, -27 - u, bas), g.quadraticCurveTo(0, bas + 6, 27 - u, bas), g.quadraticCurveTo(24, -40, 12, -64), g.closePath(); }, JAUNE, w, () => { pan(g, OMBRE, 0, 9, -70, 40, -70, 40, 0, 13, 0), pan(g, CLAIR, 0, -20, -50, -15, -54, -19, bas, -25, bas); });
  if (o.tire) for (const s of [-1, 1]) g.save(), g.translate(s * 6, -47), g.rotate(-1.45), box(g, -5, -2, 11, 29, 5), plein(g, s < 0 ? JAUNE : OMBRE, w), disc(g, 0, 28, 5), plein(g, "#ffd9b8", w), g.restore(); else if (bras >= 0.5) manche(-1), manche(1);
  // The number, sewn on by somebody in a hurry.
  if (dos) g.save(), g.rotate(-0.03), box(g, -14, -50, 28, 20, 2), plein(g, "#fffdf4", 2.4), g.restore(), o.no !== undefined && write(g, String(o.no), 0, -39.5, { size: 17, color: ENCRE, family: "'Archivo Variable', sans-serif", weight: 800 });
  else { ligne(g, ENCRE, 2.2, 0, -61, 0, bas + 4); for (const Y of [-52, -40, -28]) disc(g, 4, Y, 1.9), plein(g, CRAIE, 1.4); box(g, -19, -49, 14, 10, 1.5), plein(g, "#fffdf4", 1.8), o.no !== undefined && write(g, String(o.no), -12, -43.6, { size: 8.5, color: ENCRE, family: "'Archivo Variable', sans-serif", weight: 800 }); }
  // The hood, and what is in it.
  const h = -76; corps(g, () => { g.moveTo(-20, h + 14), g.bezierCurveTo(-27, h - 12, -14, h - 27, 1, h - 28), g.bezierCurveTo(17, h - 27, 27, h - 12, 20, h + 14), g.quadraticCurveTo(0, h + 22, -20, h + 14), g.closePath(); }, JAUNE, w, () => { pan(g, OMBRE, 0, 10, h - 40, 40, h - 40, 40, h + 30, 14, h + 30), courbe(g, CLAIR, 4, -17, h + 4, -18, h - 16, -4, h - 22); });
  if (dos) ligne(g, "rgba(27,14,40,.35)", 2, 0, h - 26, 0, h + 16);
  else { g.save(), disc(g, 0, h + 1, 15.5, 15), plein(g, "#241734", 2.6); if (o.tete) g.beginPath(), disc(g, 0, h + 1, 15, 14.6), g.clip(), tete(g, o.tete, 0, h + 2, 14.5, { t, joie: o.joie ?? 0 }); else { const c = o.ferme || (t * 0.31 + (o.no ?? 0) * 0.37) % 1 > 0.965; for (const s of [-1, 1]) if (c) ligne(g, CRAIE, 2, s * 6 - 3, h + 1, s * 6 + 3, h + 1); else disc(g, s * 6, h + 1 - peur, 3.4 + peur, 4 + 1.6 * peur), (g.fillStyle = "#fffdf4"), g.fill(), disc(g, s * 6 + sin(t * 0.7 + (o.no ?? 0)) * 1.2, h + 1 - peur, 1.6), (g.fillStyle = "#1b0e28"), g.fill(); if (o.ouvre) disc(g, 0, h + 9, 3.6, 4.4 * o.ouvre), (g.fillStyle = "#7a1f35"), g.fill(); } g.restore(); }
  g.restore();
}
/** For the crowd: drawn once, stuck many times. Four steps, from the front and from behind, eyes included. */
export class Foule {
  private l = new Map<string, HTMLCanvasElement>(); private nos = new Map<number, HTMLCanvasElement>();
  private une(c: string) { let q = this.l.get(c); if (!q) { const [d, p, x] = c.split("|"); this.l.set(c, (q = toileDe(128, 176, (g) => cire(g, 64, 170, 1.55, { dos: d === "d", ...(p !== "-" && { pas: Number(p) / 4 }), ferme: x === "f", bras: x === "h" ? 1 : 0, peur: x === "p" ? 1 : 0, ouvre: x === "p" ? 1 : 0, assis: x === "a", tire: x === "t", t: 0.1 })))); } return q; }
  no(n: number) { let q = this.nos.get(n); if (!q) this.nos.set(n, (q = toileDe(52, 32, (g) => write(g, String(n), 26, 17, { size: 30, color: ENCRE, family: "'Archivo Variable', sans-serif", weight: 800 })))); return q; }
  /** `h`: how tall, in pixels. */
  pose(g: G, x: number, y: number, h: number, o: { dos?: boolean; pas?: number; x?: "f" | "h" | "p" | "a" | "t"; no?: number; penche?: number; ombre?: number }) {
    const k = h / 155; if (o.ombre) (g.fillStyle = `rgba(27,20,60,${o.ombre})`), disc(g, x, y, 34 * k, 9 * k), g.fill(); g.save(), g.translate(x, y), o.penche && g.rotate(o.penche); g.drawImage(this.une(`${o.dos ? "d" : "f"}|${o.pas === undefined ? "-" : floor((((o.pas % 1) + 1) % 1) * 4)}|${o.x ?? "-"}`), -64 * k, -170 * k, 128 * k, 176 * k); if (o.no !== undefined && o.dos && h > 46) g.drawImage(this.no(o.no), -20 * k, -73 * k, 40 * k, 25 * k); g.restore();
  }
}
/** What is left of somebody who moved. */
export function cendres(g: G, x: number, y: number, k: number, t: number, u = 1) {
  g.save(), g.translate(x, y), g.scale(k, k); corps(g, () => { g.moveTo(-26, 0), g.quadraticCurveTo(-14, -10 * u, -4, -17 * u), g.quadraticCurveTo(6, -20 * u, 12, -9 * u), g.quadraticCurveTo(22, -4, 28, 0), g.closePath(); }, "#4a4452", 3, () => pan(g, "#322d3a", 0, 4, -22, 40, -22, 40, 4, 10, 4));
  for (const s of [-1, 1]) g.save(), g.translate(s * 9 - 2, 2), g.rotate(s * 0.1), box(g, -6, -19, 12.4, 18, 4), plein(g, ROUGE, 3.2), box(g, -7, -6, 15, 7, 3), plein(g, "#b8232c", 3.2), disc(g, 0, -19, 5.6, 2.2), (g.fillStyle = "#2a1022"), g.fill(), g.restore();
  for (let i = 0; i < 3; i++) { const v = (t * 0.45 + i / 3) % 1; (g.globalAlpha = 0.5 * (1 - v)), disc(g, sin(t * 2 + i * 2) * 5 + (i - 1) * 7, -24 - 46 * v, 4 + 9 * v), (g.fillStyle = "#e8e2ee"), g.fill(); } g.globalAlpha = 1; g.restore();
}

export type Craie = "sourire" | "rien" | "colere" | "croix" | "zero" | "oh";
/** A grey smock, and where there should be a head, a blackboard on which somebody has drawn a face. */
export function surveillant(g: G, x: number, y: number, k: number, t: number, o: { craie?: Craie; bras?: number; tient?: "regle" | "cloche" | "corde" | "rien"; sens?: number; pas?: number } = {}) {
  const { craie = "sourire", bras = 0, tient = "regle", sens = 1, pas } = o, u = pas === undefined ? 0 : sin(pas * TAU); g.save(), g.translate(x, y), g.scale(k * sens, k);
  for (const s of [-1, 1]) g.save(), g.translate(s * 11 + s * u * 3, 0), box(g, -7, -46, 14, 40, 3), plein(g, "#2b2f42", 3.4), g.beginPath(), g.moveTo(-8, 0), g.lineTo(-8, -9), g.quadraticCurveTo(6, -12, 15, 0), g.closePath(), plein(g, "#171a28", 3.4), g.restore();
  const manche = (s: number, a: number) => { g.save(), g.translate(s * 25, -124), g.rotate(-s * a), box(g, -9, -5, 18, 58, 9), plein(g, s < 0 ? "#8089a0" : "#666f88", 3.6), disc(g, 0, 56, 7.5), plein(g, "#ece6d6", 3.2); if (s > 0 && tient === "regle") box(g, -5, 46, 10, 74, 2), plein(g, "#e8c274", 3), [0, 1, 2, 3, 4].forEach((i) => ligne(g, ENCRE, 2, -5, 60 + i * 12, 0, 60 + i * 12)); if (s > 0 && tient === "cloche") g.translate(0, 62), g.rotate(0.5 * sin(t * 18)), g.beginPath(), g.moveTo(-6, 0), g.quadraticCurveTo(-9, 20, -18, 28), g.lineTo(18, 28), g.quadraticCurveTo(9, 20, 6, 0), g.closePath(), plein(g, "#e9b63c", 3); g.restore(); };
  manche(-1, 0.14 + 0.1 * u), corps(g, () => { g.moveTo(-22, -136), g.quadraticCurveTo(-31, -80, -30, -34), g.quadraticCurveTo(0, -28, 30, -34), g.quadraticCurveTo(31, -80, 22, -136), g.closePath(); }, "#7a839b", 3.8, () => pan(g, "#626b84", 0, 8, -140, 40, -140, 40, -20, 12, -20));
  ligne(g, ENCRE, 2.4, 0, -134, 0, -34), box(g, -20, -112, 15, 17, 2), plein(g, "#8993ab", 2.2), ligne(g, ROUGE, 3, -16, -110, -16, -120), ligne(g, "#3d6fd1", 3, -11, -110, -11, -118); manche(1, 0.14 + bras * 2.5 - 0.1 * u);
  // The board: it was somebody's classroom.
  g.translate(0, -172 + 1.5 * sin(t * 2)), g.rotate(0.03 * sin(t * 1.3)); box(g, -6, 28, 12, 16, 3), plein(g, "#c9bca4", 3), box(g, -44, -34, 88, 68, 6), plein(g, BOIS, 3.8), box(g, -37, -27, 74, 54, 3), plein(g, TABLEAU, 2.6), (g.fillStyle = "rgba(244,241,228,.07)"), disc(g, -8, 4, 26, 12, -0.4), g.fill();
  const c = (...p: number[]) => ligne(g, CRAIE, 3.4, ...p), oeil = (s: number) => { if (craie === "croix") c(s * 15 - 6, -13, s * 15 + 6, -1), c(s * 15 + 6, -13, s * 15 - 6, -1); else if (craie === "zero" || craie === "oh") (g.strokeStyle = CRAIE), (g.lineWidth = 3.4), disc(g, s * 15, -7, 6, 7.5), g.stroke(); else disc(g, s * 15, -7, 3.6, 5.4), (g.fillStyle = CRAIE), g.fill(), craie === "colere" && c(s * 15 + s * 9, -20, s * 15 - s * 7, -14); }; oeil(-1), oeil(1);
  if (craie === "sourire") courbe(g, CRAIE, 3.6, -17, 9, 0, 25, 17, 9), c(-19, 6, -15, 12), c(19, 6, 15, 12); else if (craie === "oh") (g.strokeStyle = CRAIE), (g.lineWidth = 3.4), disc(g, 0, 14, 6, 7), g.stroke(); else if (craie === "colere") courbe(g, CRAIE, 3.6, -15, 18, 0, 5, 15, 18); else c(-13, 13, 13, 13);
  g.restore();
}
/** The staff room, at the other end of the rope. */
export function prof(g: G, x: number, y: number, k: number, t: number, n: number, penche = 0) {
  const [veste, ombre, peau, haut] = ([["#2f6fb0", "#23558a", "#f0bd94", 1], ["#8a6a45", "#6d5232", "#e8b08a", 1.06], ["#7b4a86", "#5e3667", "#f2c9a8", 0.94], ["#4d7a52", "#3a5f3f", "#c98f66", 1.1]] as const)[n % 4]; g.save(), g.translate(x, y), g.rotate(penche), g.scale(-k * haut, k * haut);
  for (const s of [-1, 1]) g.save(), g.translate(s * 11, -2), g.rotate(-0.25 * s - 0.2), box(g, -7, -40, 14, 38, 3), plein(g, n === 0 ? "#2f6fb0" : "#4b4456", 3.4), box(g, -8, -8, 20, 9, 4), plein(g, n === 0 ? "#fffdf4" : "#2c2230", 3.4), g.restore();
  corps(g, () => { g.moveTo(-20, -104), g.quadraticCurveTo(-33, -70, -25, -36), g.lineTo(25, -36), g.quadraticCurveTo(36, -70, 20, -104), g.closePath(); }, veste, 3.8, () => pan(g, ombre, 0, -40, -110, -8, -110, -10, -30, -40, -30));
  if (n === 0) ligne(g, "#fffdf4", 4, 14, -98, 20, -40), ligne(g, "#fffdf4", 2.4, -6, -102, 2, -78, 8, -102), disc(g, 2, -74, 5), plein(g, "#c8ccd8", 2.4); else pan(g, "#fffdf4", 2.6, -8, -104, 10, -104, 1, -76), pan(g, n === 2 ? "#e9b63c" : ROUGE, 2.4, -2, -98, 4, -98, 5, -72, 1, -66, -3, -72);
  for (const s of [0, 1]) g.save(), g.translate(4 - s * 8, -92 + s * 12), g.rotate(-1.5), box(g, -8, -4, 16, 44, 8), plein(g, s ? veste : ombre, 3.4), disc(g, 0, 42, 7), plein(g, peau, 3), g.restore();
  g.translate(2, -126 + sin(t * 9 + n)); disc(g, 0, 0, 21, 23), plein(g, peau, 3.8);
  if (n === 0) box(g, -23, -16, 46, 9, 3), plein(g, "#fffdf4", 3), pan(g, "#4a2c1d", 3, -20, -16, -14, -28, 14, -28, 20, -16); if (n === 1) pan(g, "#cfcad6", 3, -22, 2, -26, -14, -18, -10, -18, 6), pan(g, "#cfcad6", 3, 22, 2, 26, -14, 18, -10, 18, 6); if (n === 2) disc(g, -4, -26, 13, 11), plein(g, "#9a9aa8", 3), g.beginPath(), g.moveTo(-22, -2), g.quadraticCurveTo(-20, -26, 2, -24), g.quadraticCurveTo(22, -22, 21, -4), g.quadraticCurveTo(8, -16, -22, -2), plein(g, "#9a9aa8", 3); if (n === 3) g.beginPath(), g.moveTo(-20, 4), g.quadraticCurveTo(-18, 32, 0, 32), g.quadraticCurveTo(20, 30, 20, 4), g.quadraticCurveTo(0, 14, -20, 4), plein(g, "#3a2418", 3), pan(g, "#3a2418", 3, -21, -8, -14, -26, 14, -26, 21, -8, 0, -16);
  for (const s of [-1, 1]) disc(g, 4 + s * 8, -3, 5.4, 5), plein(g, "#fffdf4", 2.6), disc(g, 5.5 + s * 8, -3, 2.2), (g.fillStyle = ENCRE), g.fill(), ligne(g, ENCRE, 3.4, 4 + s * 14, -13, 4 + s * 3, -9); if (n === 1 || n === 2) ligne(g, ENCRE, 2.4, 9 - 8, -3, 7, -3); disc(g, 7, 12, 7, 4.5), plein(g, "#7a1f35", 2.6), pan(g, "#fffdf4", 0, 1, 9.5, 13, 9.5, 11, 12.5, 3, 12.5), g.restore();
}
/** It is as big as a house. `tourne`: 0 it shows its back, 1 its face. */
export function soleil(g: G, x: number, y: number, r: number, t: number, { tourne = 1, colere = 0, clin = 0, regard = [0, 0.4] as [number, number], ouvre = 0 } = {}) {
  const a = (1 - tourne) * PI, c = cos(a), face = c > 0, k = max(0.03, abs(c)); g.save(), g.translate(x, y), g.rotate(0.02 * sin(t * 0.7)), g.scale(r / 100, r / 100);
  // The thickness of the thing, while it turns.
  if (k < 0.98) { g.save(), g.translate(sin(a) * 9, 0), g.scale(k, 1), etoile(g, t), plein(g, "#9c5f1f", 4), g.restore(); }
  g.scale(k, 1), etoile(g, t); if (face) { const q = g.createRadialGradient(-26, -34, 8, 0, 0, 150); q.addColorStop(0, "#fff0a6"), q.addColorStop(0.45, colere > 0.3 ? "#ff9d2e" : "#ffc52e"), q.addColorStop(1, colere > 0.3 ? "#d6342b" : "#f07f1f"), plein(g, q, 4.2); } else plein(g, "#d6ad74", 4.2);
  if (!face) {
    // Behind: laths, bolts, and what the painter wrote.
    disc(g, 0, 0, 88), plein(g, "#c99a5d", 3.4), g.save(), disc(g, 0, 0, 86), g.clip(); for (let i = -3; i < 4; i++) ligne(g, "#a97a42", 2, i * 26 + 4, -90, i * 26, 90); g.restore(); for (const v of [0.5, -0.62]) g.save(), g.rotate(v), box(g, -90, -9, 180, 18, 3), plein(g, BOIS2, 3.4), [-76, 0, 76].forEach((X) => (disc(g, X, 0, 3.6), plein(g, "#c8ccd8", 2))), g.restore(); g.save(), g.rotate(-0.06), box(g, -34, 34, 68, 26, 2), plein(g, "#fffdf4", 2.6), write(g, "HAUT", 0, 48, { size: 21, color: "#c2302f", family: "'Archivo Variable', sans-serif", weight: 900 }), g.restore(); return g.restore();
  }
  // Newspaper shows through the paint, here and there; it has cracked.
  disc(g, 0, 0, 86), (g.strokeStyle = "rgba(150,60,10,.5)"), (g.lineWidth = 3), g.stroke(); g.save(), disc(g, 0, 0, 85), g.clip(); (g.fillStyle = "rgba(255,255,255,.22)"), disc(g, -30, -44, 44, 22, -0.6), g.fill(), (g.fillStyle = "rgba(160,40,20,.16)"), disc(g, 30, 62, 80, 40, -0.3), g.fill(); for (let i = 0; i < 6; i++) { let X = -70 + rnd(i) * 140, Y = -70 + rnd(i + 9) * 140; const l = [X, Y]; for (let n = 0; n < 4; n++) l.push((X += 12 * (rnd(i * 4 + n) - 0.4)), (Y += 11 * rnd(i * 7 + n))); ligne(g, "rgba(120,50,10,.42)", 1.8, ...l); } g.restore();
  for (const s of [-1, 1]) (g.fillStyle = "rgba(228,56,63,.55)"), disc(g, s * 50, 22, 17, 13), g.fill();
  // Two eyes that open late, and never both at the same time.
  for (const s of [-1, 1]) { const o = clamp(1 - clin + (s > 0 ? 0 : 0.06)); g.save(), g.translate(s * 31, -14), disc(g, 0, 0, 21, 23), plein(g, "#fffdf4", 3.8), g.save(), disc(g, 0, 0, 19.5, 21.5), g.clip(); const X = regard[0] * 9 + (s > 0 ? 1.5 : 0), Y = regard[1] * 8; disc(g, X, Y, 9.5 - 3 * colere), (g.fillStyle = colere > 0.3 ? "#c21f1f" : "#3b6a2e"), g.fill(), disc(g, X, Y, 4.6 - 2 * colere), (g.fillStyle = "#120812"), g.fill(), disc(g, X - 3, Y - 4, 2.2), (g.fillStyle = "#fff"), g.fill(); if (colere) for (let i = 0; i < 5; i++) ligne(g, "rgba(194,31,31,.7)", 1.3, s * 18, -14 + i * 7, s * 11, -10 + i * 5); const L = lerp(25, -25 + 13 * (1 - colere), o); (g.fillStyle = "#e8872a"), g.fillRect(-26, -30, 52, L + 30), g.restore(), ligne(g, ENCRE, 3.8, -20, L, 20, L - s * 5 * colere); g.restore(); courbe(g, ENCRE, 5.4, s * 52, -46 + 10 * -colere, s * 32, -56 + 16 * colere, s * 12, -42 + 16 * colere); }
  courbe(g, ENCRE, 4, 0, -8, -13, 14, 3, 17); const O = 5 + 22 * ouvre; g.beginPath(), g.moveTo(-40, 34), g.quadraticCurveTo(0, 48 - 4 * ouvre, 40, 34), g.quadraticCurveTo(26, 42 + O * 1.6, 0, 46 + O * 1.5), g.quadraticCurveTo(-26, 42 + O * 1.6, -40, 34), plein(g, "#6d1626", 4), g.save(), g.clip(); (g.fillStyle = "#fff6e0"); for (let i = -4; i < 4; i++) box(g, i * 10 + 0.8, 34, 8.6, 14, 2), g.fill(); if (ouvre > 0.25) for (let i = -3; i < 3; i++) box(g, i * 10 + 0.8, 47 + O * 0.9, 8.6, 15, 2), g.fill(); g.restore(), ligne(g, ENCRE, 4, -46, 30, -40, 35), ligne(g, ENCRE, 4, 46, 30, 40, 35);
  g.restore();
}
const etoile = (g: G, t: number) => { g.beginPath(); for (let i = 0; i <= 32; i++) { const a = (i / 32) * TAU + 0.04 * sin(t * 0.5), r = i % 2 ? 92 : i % 4 ? 120 : 138; g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); };
/** The glass pig that hangs from the ceiling. `u`: how full. */
export function cochon(g: G, x: number, y: number, k: number, t: number, u: number, sorte: "alcool" | "herbe" | "eau" = "alcool") {
  g.save(), g.translate(x, y), g.rotate(0.05 * sin(t * 1.1)), g.scale(k, k); ligne(g, ENCRE, 5, 0, -260, 0, -74); for (const X of [-46, -20, 26, 50]) box(g, X - 10, 44, 22, 30, 7), plein(g, "rgba(190,230,240,.75)", 4);
  disc(g, 0, 0, 92, 66), (g.fillStyle = "rgba(205,238,246,.42)"), g.fill(), g.save(), disc(g, 0, 0, 90, 64), g.clip(); const Y = lerp(66, -56, clamp(u)), c = { alcool: ["#e8a02c", "#c26f12"], herbe: ["#7dbb52", "#4d8a30"], eau: ["#54b9e6", "#2c86bd"] }[sorte]; g.beginPath(), g.moveTo(-100, 80); for (let i = 0; i <= 20; i++) g.lineTo(-100 + i * 10, Y + 4 * sin(t * 2.4 + i * 0.7)); g.lineTo(100, 80), g.closePath(), (g.fillStyle = c[0]), g.fill(), (g.fillStyle = c[1]), (g.globalAlpha = 0.5), g.fillRect(-100, lerp(Y, 66, 0.55), 200, 90), (g.globalAlpha = 1); for (let i = 0; i < 9; i++) { const v = (t * 0.3 + rnd(i)) % 1; disc(g, -70 + 140 * rnd(i + 20), lerp(66, Y, v), 2 + 3 * rnd(i + 40)), (g.fillStyle = "rgba(255,255,255,.55)"), g.fill(); } g.restore();
  disc(g, 0, 0, 92, 66), (g.strokeStyle = ENCRE), (g.lineWidth = 5), g.stroke(), courbe(g, "rgba(255,255,255,.85)", 7, -66, -22, -46, -50, -14, -54); for (const s of [-1, 1]) pan(g, "rgba(190,230,240,.85)", 4, 58 + s * 14, -48, 66 + s * 20, -78, 76 + s * 6, -44); disc(g, 98, 6, 20, 17), plein(g, "rgba(215,240,247,.95)", 4.4); for (const s of [-1, 1]) disc(g, 98 + s * 7, 6, 3, 4.6), (g.fillStyle = ENCRE), g.fill(); disc(g, 66, -16, 5, 6), g.fill(), (g.strokeStyle = ENCRE), (g.lineWidth = 4), g.beginPath(), g.arc(-100, -4, 11, 0.4, 5), g.stroke(), box(g, -18, -72, 36, 10, 4), plein(g, "#3a4a5c", 4), g.restore();
}
/** A closed fist, seen from the side of whoever wonders. `o`: how open, `n` marbles inside. */
export function poing(g: G, x: number, y: number, k: number, t: number, o: number, n: number, sens = 1) {
  g.save(), g.translate(x, y), g.scale(k * sens, k); box(g, -190, -46, 130, 92, 22), plein(g, JAUNE, 6), box(g, -86, -52, 34, 104, 12), plein(g, OMBRE, 6); const p = "#ffd2ac", q = "#eeb288"; if (o < 0.5) { const s = 1 + 0.02 * sin(t * 8); g.scale(s, s), box(g, -62, -48, 118, 100, 40), plein(g, p, 6); for (let i = 0; i < 4; i++) box(g, 4 - (i === 3 ? 8 : 0), -46 + i * 24, 62, 26, 13), plein(g, i % 2 ? p : "#ffdcbd", 5); g.save(), g.rotate(-0.5), box(g, -42, -8, 78, 28, 14), plein(g, "#ffdcbd", 5.5), g.restore(); } else { const u = back((o - 0.5) * 2); box(g, -62, -26, 124, 74, 34), plein(g, p, 6); for (let i = 0; i < 4; i++) g.save(), g.translate(44, -14 + i * 17), g.rotate((-0.24 + i * 0.13) * u), box(g, 0, -10, 74 * u, 20, 10), plein(g, i % 2 ? p : "#ffdcbd", 5), g.restore(); g.save(), g.translate(-22, -22), g.rotate(-0.9 * u), box(g, 0, -12, 66, 24, 12), plein(g, "#ffdcbd", 5.5), g.restore(), (g.fillStyle = q), disc(g, 0, 18, 46, 22), g.fill(); for (let i = 0; i < n; i++) bille(g, -30 + (i % 3) * 28 + (i > 2 ? 12 : 0), 14 - floor(i / 3) * 20, 13.5, i); }
  g.restore();
}
const TEINTES = ["#2e9fd9", "#e4383f", "#46a758", "#f2a01f", "#8b54c9", "#e86ba4"];
export function bille(g: G, x: number, y: number, r: number, n: number) { const c = TEINTES[n % 6]; disc(g, x, y, r), plein(g, c, max(1.6, r * 0.2)), g.save(), disc(g, x, y, r * 0.86), g.clip(), courbe(g, "rgba(255,255,255,.75)", r * 0.42, x - r, y + r * 0.6, x, y - r * 0.5, x + r, y + r * 0.2), g.restore(), disc(g, x - r * 0.34, y - r * 0.4, r * 0.24), (g.fillStyle = "#fff"), g.fill(); }
/** A school chair, on its own. */
export function chaise(g: G, x: number, y: number, k: number, u = 0) { g.save(), g.translate(x, y), g.rotate(0.12 * sin(u * 20) * max(0, 1 - u)), g.scale(k, k); for (const [a, b] of [[-15, 0], [15, 0], [-12, -7], [12, -7]]) ligne(g, ENCRE, 8, a, b, a * 0.86, -26), ligne(g, "#9aa4b8", 4, a, b, a * 0.86, -26); g.beginPath(), g.moveTo(-19, -24), g.lineTo(19, -24), g.lineTo(15, -36), g.lineTo(-15, -36), g.closePath(), plein(g, BOIS, 3.2), ligne(g, ENCRE, 8, -14, -36, -14, -58), ligne(g, ENCRE, 8, 14, -36, 14, -58), ligne(g, "#9aa4b8", 4, -14, -36, -14, -58), ligne(g, "#9aa4b8", 4, 14, -36, 14, -58), box(g, -19, -72, 38, 19, 5), plein(g, BOIS, 3.2), g.restore(); }
/** One of the photographs on the wall of the corridor. `f`: how far it has been turned over. */
export function portrait(g: G, foule: Foule, x: number, y: number, w: number, n: number, f: number, t: number, moi?: Tete) { const k = abs(cos(f * PI)), h = w * 1.14; g.save(), g.translate(x, y), g.scale(max(0.04, k), 1); if (f < 0.5) { box(g, -w / 2, -h / 2, w, h, 4), plein(g, moi ? "#fffdf4" : "#cfe6ea", moi ? 5 : 2.4), g.save(), box(g, -w / 2, -h / 2, w, h, 4), g.clip(); if (moi) cire(g, 0, h * 1.02, w / 58, { tete: moi, t, joie: 0.3 }); else foule.pose(g, 0, h * 1.02, w * 1.72, {}); g.restore(), write(g, String(n), w / 2 - 5, h / 2 - 9, { size: 15, align: "right", color: ENCRE, family: "'Archivo Variable', sans-serif", weight: 800 }); } else box(g, -w / 2, -h / 2, w, h, 4), plein(g, "#3a3346", 2.4), ligne(g, "#6b6280", 3, -w * 0.2, -h * 0.2, w * 0.2, h * 0.2), ligne(g, "#6b6280", 3, w * 0.2, -h * 0.2, -w * 0.2, h * 0.2); g.restore(); }
void min, void smooth;
