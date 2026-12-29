// The people of the manor, drawn and moved by hand: big round heads, thin limbs, an ink line. Adult cartoon, nobody real, nobody borrowed.
import { abs, atan2, box, clamp, cos, disc, floor, hypot, lerp, max, min, PI, sin, TAU, type G } from "./pinceau";


export const ENCRE = "#1a0d24", SANG = "#d0121c", SANG2 = "#8f0a18", VIANDE = "#e2394a", GRAS = "#f7dc92", OS = "#fff6e0";

export type Coupe = "chignon" | "ras" | "carre" | "gomina" | "tour" | "long" | "epis" | "bouclee" | "filet" | "couronne" | "touffes" | "criniere" | "raie" | "chauve";
export interface Pantin {
  peau: string; poil: string; coupe: Coupe; habit: string; bas: string; col: string;
  /** Half width, half height of the head; how square the jaw is; the long nose. */
  l: number; h: number; m: number; nez: number; grand: boolean; gros?: number;
  acc?: "lunettes" | "gants" | "foulard"; barbe?: "barbe" | "moustache" | "ombre"; robe?: boolean; sourcil?: number; vieux?: number; gant?: string; plus?: "tablier" | "blouse" | "noeud" | "bijoux" | "plume";
}
type Suspect = "veuve" | "chirurgien" | "pharmacienne" | "boucher" | "comtesse" | "violoniste" | "heritier" | "garde" | "cuisiniere" | "notaire" | "jardinier" | "medium";
export const GENS: Record<Suspect, Pantin> = {
  veuve: { peau: "#f3dccf", poil: "#17131c", coupe: "chignon", habit: "#2a2333", bas: "#1c1724", col: "#3b3148", l: 34, h: 46, m: 0.35, nez: 9, grand: false, acc: "foulard", robe: true, sourcil: 0.5, vieux: 0.4, plus: "bijoux" },
  chirurgien: { peau: "#7a4b32", poil: "#1a1216", coupe: "ras", habit: "#7fd0c0", bas: "#4b9f94", col: "#a6e4d8", l: 36, h: 48, m: 0.7, nez: 13, grand: true, acc: "gants", gant: "#4a9ae0", barbe: "ombre", sourcil: 1, plus: "blouse" },
  pharmacienne: { peau: "#f2cfa2", poil: "#1b1622", coupe: "carre", habit: "#f0f4ee", bas: "#3d4a78", col: "#8fd06a", l: 38, h: 40, m: 0.3, nez: 6, grand: false, acc: "lunettes", robe: true, sourcil: 0.7, plus: "blouse" },
  boucher: { peau: "#e8a888", poil: "#1d1418", coupe: "gomina", habit: "#f4efe6", bas: "#3a4256", col: "#c0323a", l: 46, h: 46, m: 1, nez: 15, grand: true, gros: 1.5, acc: "gants", gant: "#2b2430", barbe: "moustache", sourcil: 1.5, plus: "tablier" },
  comtesse: { peau: "#fbe2d2", poil: "#e8641c", coupe: "tour", habit: "#2f9a6a", bas: "#23754f", col: "#e8d27a", l: 32, h: 50, m: 0.4, nez: 16, grand: true, acc: "foulard", robe: true, sourcil: 0.5, vieux: 0.3, plus: "bijoux" },
  violoniste: { peau: "#fbdcc6", poil: "#e2601e", coupe: "bouclee", habit: "#4a3478", bas: "#372659", col: "#f3e9ff", l: 36, h: 40, m: 0.25, nez: 6, grand: false, acc: "gants", gant: "#17131c", robe: true, sourcil: 0.6, plus: "noeud" },
  heritier: { peau: "#fbd7ba", poil: "#f07a24", coupe: "raie", habit: "#8a3ac0", bas: "#3b2a5e", col: "#fff1d6", l: 33, h: 47, m: 0.5, nez: 11, grand: true, acc: "lunettes", sourcil: 0.6, plus: "noeud" },
  garde: { peau: "#f0a988", poil: "#d2521a", coupe: "epis", habit: "#6a8a3a", bas: "#5a4430", col: "#8aa850", l: 42, h: 42, m: 0.8, nez: 17, grand: false, gros: 1.25, acc: "foulard", barbe: "barbe", sourcil: 1.3, plus: "plume" },
  cuisiniere: { peau: "#f3bfa6", poil: "#d6d6de", coupe: "filet", habit: "#4a8ac0", bas: "#35658f", col: "#ffffff", l: 44, h: 42, m: 0.7, nez: 12, grand: false, gros: 1.4, acc: "gants", gant: "#f0a02a", robe: true, sourcil: 0.8, vieux: 1, plus: "tablier" },
  notaire: { peau: "#f6c9b0", poil: "#cfcfd6", coupe: "couronne", habit: "#4a4658", bas: "#363244", col: "#f4efe6", l: 40, h: 50, m: 0.6, nez: 18, grand: false, gros: 1.2, acc: "lunettes", sourcil: 1.1, vieux: 0.9, plus: "noeud" },
  jardinier: { peau: "#d99a76", poil: "#c9c9c4", coupe: "touffes", habit: "#c08a3a", bas: "#3f5f8a", col: "#a8742c", l: 34, h: 54, m: 0.55, nez: 20, grand: true, acc: "foulard", barbe: "ombre", sourcil: 1.4, vieux: 1 },
  medium: { peau: "#e4c4d8", poil: "#ecebf4", coupe: "criniere", habit: "#b03a8a", bas: "#7c2a72", col: "#f2c04a", l: 34, h: 48, m: 0.3, nez: 14, grand: true, acc: "lunettes", robe: true, sourcil: 0.5, vieux: 0.9, plus: "bijoux" },
};
export interface Pose {
  vers?: number; marche?: number; parle?: number;
  /** -1: terrified; 0: bored; 1: far too pleased. */
  humeur?: number; regard?: [number, number]; bras?: "repos" | "leve" | "abat" | "peur" | "tient" | "accuse"; sang?: number; noir?: string | null; ivre?: "verre" | "nuage" | null;
  mort?: boolean; dort?: boolean; main?: (g: G) => void; force?: number; sans?: ("tete" | "bras" | "main" | "jambe")[];
  /** Somebody else draws the mouth. */
  gueule?: (x: number, y: number, w: number) => void;
}
export const TR = 3.4;
export const teinte = (c: string, k: number) => { const n = parseInt(c.slice(1), 16), f = (v: number) => clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255) | 0; return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
/** Ink, then colour. */
export const plein = (g: G, c: string | CanvasGradient, w = TR) => ((g.fillStyle = c), g.fill(), w && ((g.strokeStyle = ENCRE), (g.lineWidth = w), g.stroke()));
export const cou_ = (g: G, p: () => void, c: string, w = TR) => (g.beginPath(), p(), plein(g, c, w));
/** A limb: a tube with an ink line round it. */
export function tube(g: G, c: string, w: number, ...p: number[]) {
  const s = (l: number, k: string) => { (g.strokeStyle = k), (g.lineWidth = l), g.beginPath(), g.moveTo(p[0], p[1]); if (p.length === 6) g.quadraticCurveTo(p[2], p[3], p[4], p[5]); else if (p.length === 8) g.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); else for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  (g.lineCap = g.lineJoin = "round"), s(w + TR * 2, ENCRE), s(w, c);
}
export const fil = (g: G, c: string, w: number, ...p: number[]) => { (g.strokeStyle = c), (g.lineWidth = w), (g.lineCap = g.lineJoin = "round"), g.beginPath(), g.moveTo(p[0], p[1]); if (p.length === 6) g.quadraticCurveTo(p[2], p[3], p[4], p[5]); else for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const h1 = (n: number) => { const x = sin(n * 127.1 + 3.7) * 43758.5; return x - floor(x); };

// --- Blood ------------------------------------------------------------------------------------------
/** A puddle: never round, always shiny. */
export function mare(g: G, x: number, y: number, r: number, s = 1, plat = 0.34, c = SANG) {
  g.save(), g.translate(x, y), g.scale(1, plat), g.beginPath();
  const n = 13, q = (i: number) => r * (0.78 + 0.36 * h1(s * 9 + (i % n)));
  for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, b = ((i + 0.5) / n) * TAU; i ? g.quadraticCurveTo(cos(a - 0.24) * q(i) * 1.06, sin(a - 0.24) * q(i) * 1.06, (cos(a) * q(i) + cos(b) * q(i + 1)) / 2, (sin(a) * q(i) + sin(b) * q(i + 1)) / 2) : g.moveTo((cos(a) * q(0) + cos(b) * q(1)) / 2, (sin(a) * q(0) + sin(b) * q(1)) / 2); }
  g.closePath(), (g.fillStyle = c), g.fill(), (g.strokeStyle = ENCRE), (g.lineWidth = TR), g.stroke();
  (g.fillStyle = "rgba(255,190,190,.5)"), disc(g, -r * 0.3, -r * 0.34, r * 0.26, r * 0.1, -0.2), g.fill(), g.restore();
  for (let i = 0; i < 5; i++) { const a = h1(s + i * 3.1) * TAU, d = r * (1.15 + 0.5 * h1(s + i)); (g.fillStyle = c), disc(g, x + cos(a) * d, y + sin(a) * d * plat, r * (0.03 + 0.06 * h1(s + i * 7)) + 1.5, (r * (0.03 + 0.06 * h1(s + i * 7)) + 1.5) * max(0.5, plat)), g.fill(); }
}
/** Thrown on a wall: a star with a belly, and it runs. */
export function eclab(g: G, x: number, y: number, r: number, s = 1, coule = 1, c = SANG) {
  const n = 16; g.save(), g.translate(x, y), (g.fillStyle = c);
  for (let i = 0; i < 5; i++) { const q = -r * 0.5 + r * h1(s + i * 5), l = r * (0.5 + 1.5 * h1(s * 3 + i)) * coule, w = r * (0.05 + 0.07 * h1(s + i * 2)); box(g, q - w / 2, 0, w, l, w / 2), g.fill(), disc(g, q, l, w * 0.8), g.fill(); }
  g.beginPath();
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, l = i % 2 ? r * (0.44 + 0.1 * h1(s + i)) : r * (0.75 + 0.75 * h1(s * 2 + i)), w = 0.1; if (!i) g.moveTo(cos(a) * l, sin(a) * l); else if (i % 2) g.quadraticCurveTo(cos(a - 0.3) * r * 0.5, sin(a - 0.3) * r * 0.5, cos(a) * l, sin(a) * l); else g.quadraticCurveTo(cos(a - 0.1) * r * 0.5, sin(a - 0.1) * r * 0.5, cos(a - w) * l, sin(a - w) * l), g.arc(cos(a) * l, sin(a) * l, r * 0.07, a - 1.6, a + 1.6); }
  g.closePath(), g.fill();
  for (let i = 0; i < 9; i++) { const a = h1(s + i * 11) * TAU, d = r * (1.2 + 0.9 * h1(s + i * 13)); disc(g, cos(a) * d, sin(a) * d, r * (0.03 + 0.07 * h1(s + i * 17))), g.fill(); }
  (g.fillStyle = "rgba(255,200,200,.45)"), disc(g, -r * 0.16, -r * 0.18, r * 0.16, r * 0.07, -0.5), g.fill(), g.restore();
}
/** It spurts: an arc of drops, with the pulse. */
export function gicle(g: G, x: number, y: number, a: number, r: number, t: number, s = 0) {
  (g.fillStyle = SANG), (g.strokeStyle = SANG);
  const f = 0.55 + 0.45 * abs(sin(t * 5 + s)), n = 16;
  g.lineCap = "round";
  for (let i = 0; i < n; i++) { const u = (i / n + t * 1.6 + h1(s + i) * 0.06) % 1, v = r * f * (0.8 + 0.4 * h1(i + s)), q = a + (h1(i * 3 + s) - 0.5) * 0.35; const X = x + cos(q) * v * u * 1.5, Y = y + sin(q) * v * u * 1.5 + r * 1.35 * u * u; disc(g, X, Y, (1 - u * 0.6) * r * 0.075 + 1.5), g.fill(); }
  g.beginPath(), g.moveTo(x, y); for (let i = 1; i < 6; i++) { const u = i * 0.07; g.lineWidth = r * 0.13 * (1 - i * 0.1), g.lineTo(x + cos(a) * r * f * u * 1.5, y + sin(a) * r * f * u * 1.5 + r * 1.35 * u * u); } g.stroke();
}
/** Cut clean through: skin, fat, meat, bone, and what is in the bone. */
export function tranche(g: G, x: number, y: number, rx: number, ry: number, a: number, peau: string, os = [[0, 0]]) {
  g.save(), g.translate(x, y), g.rotate(a);
  disc(g, 0, 0, rx, ry), plein(g, peau), (g.fillStyle = GRAS), disc(g, 0, 0, rx * 0.88, ry * 0.86), g.fill(), (g.fillStyle = VIANDE), disc(g, 0, 0, rx * 0.74, ry * 0.7), g.fill();
  (g.strokeStyle = "rgba(255,200,200,.65)"), (g.lineWidth = max(1, rx * 0.05)); for (let i = 0; i < 5; i++) { const b = h1(i + rx) * TAU; g.beginPath(), g.moveTo(cos(b) * rx * 0.3, sin(b) * ry * 0.3), g.lineTo(cos(b + 0.4) * rx * 0.62, sin(b + 0.4) * ry * 0.58), g.stroke(); }
  for (const [u, v] of os) disc(g, u * rx, v * ry, rx * 0.27, ry * 0.3), plein(g, OS, TR * 0.7), (g.fillStyle = "#c9566a"), disc(g, u * rx, v * ry, rx * 0.12, ry * 0.14), g.fill();
  g.restore();
}
// --- A head -----------------------------------------------------------------------------------------
const crane = (g: G, p: Pantin) => { const { l, h, m } = p, b = l * (0.62 + 0.36 * m); g.beginPath(), g.moveTo(0, -h), g.bezierCurveTo(l * 0.9, -h, l * 1.08, -h * 0.35, l, h * 0.05), g.bezierCurveTo(l * 0.98, h * 0.5, b, h * (0.92 + 0.06 * m), b * 0.45, h), g.quadraticCurveTo(0, h * 1.05, -b * 0.45, h), g.bezierCurveTo(-b, h * (0.92 + 0.06 * m), -l * 0.98, h * 0.5, -l, h * 0.05), g.bezierCurveTo(-l * 1.08, -h * 0.35, -l * 0.9, -h, 0, -h), g.closePath(); };
/** Centre of the head at 0,0; about a hundred high. */
export function tete(g: G, p: Pantin, t: number, o: Pose = {}) {
  const { l, h } = p, hu = o.humeur ?? 0, d = 5, [rx, ry] = o.regard ?? [0.35 * sin(t * 0.7 + l), 0.1 * sin(t * 1.1)], ivre = o.ivre;
  cheveux(g, p, t, true);
  // Ears.
  for (const s of [-1, 1]) cou_(g, () => g.ellipse(s * (l + 1), h * 0.02, 8, 12, s * 0.15, 0, TAU), p.peau), fil(g, ENCRE, 2, s * (l + 1), h * 0.02 - 5, s * (l + 5), h * 0.02, s * (l + 1), h * 0.02 + 5);
  crane(g, p), plein(g, p.peau);
  g.save(), crane(g, p), g.clip(), (g.fillStyle = "rgba(60,20,90,.17)"), g.beginPath(), g.moveTo(l * 0.35, -h * 1.1), g.quadraticCurveTo(l * 0.75, 0, l * 0.1, h * 1.1), g.lineTo(l * 1.4, h * 1.1), g.lineTo(l * 1.4, -h * 1.1), g.fill();
  if (p.barbe === "ombre") (g.fillStyle = "rgba(40,30,60,.22)"), g.beginPath(), g.moveTo(-l * 1.1, h * 0.25), g.quadraticCurveTo(0, h * 0.42, l * 1.1, h * 0.25), g.lineTo(l * 1.1, h * 1.2), g.lineTo(-l * 1.1, h * 1.2), g.fill();
  if (o.sang) { const k = o.sang; eclab(g, -l * 0.45, -h * 0.35, 20 * k, l, 1.3), eclab(g, l * 0.5, h * 0.25, 15 * k, h, 1.1), eclab(g, l * 0.1, h * 0.72, 11 * k, 5, 0.8); (g.fillStyle = SANG); for (let i = 0; i < 9 * k; i++) disc(g, (h1(i + l) - 0.5) * l * 2, (h1(i * 3 + h) - 0.5) * h * 2, 1.5 + 2.4 * h1(i * 7)), g.fill(); }
  g.restore();
  if (p.vieux) { const k = p.vieux; for (let i = 0; i < 2 + k; i++) fil(g, "rgba(40,15,50,.45)", 2, -l * 0.42, -h * 0.6 + i * 6, 0, -h * 0.64 + i * 6, l * 0.42, -h * 0.6 + i * 6); }
  // Eyes: two big balls that nearly touch, and very little in them.
  const R = 15.5, ex = R * 0.98, ey = -h * 0.08, ferme = o.mort ? 0 : o.dort ? 1 : (t * 0.31 + l * 0.17) % 1 > 0.965 ? 1 : ivre === "nuage" ? 0.55 : hu < -0.5 ? 0 : 0.2 - 0.12 * hu, rP = hu < -0.5 ? 2.4 : 3.6;
  for (const s of [-1, 1]) {
    const x = s * ex + d * 0.6, big = hu < -0.5 ? 1.16 : s < 0 && hu > 0.5 ? 1.08 : 1;
    disc(g, x, ey, R * big), plein(g, ivre === "nuage" ? "#ffc2bd" : "#fffdf6", 2.8);
    if (ivre) { (g.strokeStyle = "#e0565a"), (g.lineWidth = 1.4); for (let i = 0; i < 4; i++) { const a = h1(i + s * 3) * TAU; g.beginPath(), g.moveTo(x + cos(a) * R * 0.95, ey + sin(a) * R * 0.95), g.quadraticCurveTo(x + cos(a + 0.4) * R * 0.75, ey + sin(a + 0.4) * R * 0.75, x + cos(a) * R * 0.52, ey + sin(a) * R * 0.52), g.stroke(); } }
    const px = x + (ivre === "verre" ? s * 5 * sin(t * 1.3) : rx * 8), py = ey + (ivre === "verre" ? s * 4 * cos(t * 1.7) : ry * 8);
    if (o.mort) fil(g, ENCRE, 3.4, x - 5, ey - 6, x + 5, ey + 5), fil(g, ENCRE, 3.4, x + 5, ey - 6, x - 5, ey + 5);
    else (g.fillStyle = ENCRE), g.beginPath(), g.ellipse(px, py, rP, rP * 1.12, 0.4 * s, 0, TAU), g.fill(), fil(g, ENCRE, 1.6, px - rP * 1.3, py - rP * 0.5, px + rP * 1.2, py + rP * 0.4);
    if (ferme > 0.02 && !o.mort) { g.save(), disc(g, x, ey, R * big + 0.6), g.clip(), (g.fillStyle = teinte(p.peau, -0.14)), g.fillRect(x - R * 1.3, ey - R * 1.3, R * 2.6, R * 2.6 * ferme + R * 0.1), fil(g, ENCRE, 2.6, x - R * 1.3, ey - R * 1.2 + R * 2.6 * ferme, x + R * 1.3, ey - R * 1.2 + R * 2.6 * ferme), g.restore(); }
    fil(g, "rgba(40,15,50,.5)", 2, x - R * 0.7, ey + R + 4, x, ey + R + 7 + (p.vieux ?? 0) * 3, x + R * 0.7, ey + R + 4);
    if (p.vieux) fil(g, "rgba(40,15,50,.4)", 1.8, x - R * 0.5, ey + R + 9, x, ey + R + 13, x + R * 0.5, ey + R + 9);
  }
  // Brows say most of it.
  const q = p.sourcil ?? 1, dy = -R - 8 - (hu < -0.5 ? 7 : 0) - 2 * sin(t * 0.9 + l);
  for (const s of [-1, 1]) fil(g, p.poil, 4.5 * q + 1.5, s * 4 + d * 0.6, ey + dy + (hu > 0.3 ? 6 : hu < -0.3 ? -5 : 2), s * ex + d * 0.6, ey + dy - (hu > 0.3 ? 1 : 0), s * (ex + R * 0.9) + d * 0.6, ey + dy + (hu > 0.3 ? -3 : hu < -0.3 ? 5 : 1));
  if (p.acc === "lunettes") { for (const s of [-1, 1]) (g.strokeStyle = ENCRE), (g.lineWidth = 5), disc(g, s * ex * 1.08 + d * 0.6, ey, R + 3.5), g.stroke(), (g.strokeStyle = "#ffcf3f"), (g.lineWidth = 2), g.stroke(), (g.fillStyle = "rgba(255,255,255,.28)"), g.beginPath(), g.moveTo(s * ex * 1.08 - 4, ey - R), g.lineTo(s * ex * 1.08 + 8, ey - R), g.lineTo(s * ex * 1.08 - 2, ey + R), g.lineTo(s * ex * 1.08 - 12, ey + R * 0.6), g.fill(); }
  // Nose.
  const n = p.nez; g.beginPath(), g.moveTo(d + 1, ey + R * 0.35), g.bezierCurveTo(d + n * 0.5, ey + R * 0.7, d + n * 1.25, h * 0.1 + n * 0.55, d + n * 0.4, h * 0.13 + n * 0.62), g.quadraticCurveTo(d - n * 0.3, h * 0.15 + n * 0.72, d - 4, h * 0.11 + n * 0.45), (g.fillStyle = ivre === "verre" ? "#f0706a" : p.peau), g.fill(), (g.strokeStyle = ENCRE), (g.lineWidth = 3), g.stroke();
  bouche(g, p, t, o, hu, d);
  if (p.barbe === "moustache") cou_(g, () => { g.moveTo(d, h * 0.34), g.bezierCurveTo(l * 0.4, h * 0.26, l * 0.75, h * 0.44, l * 0.85, h * 0.36), g.bezierCurveTo(l * 0.6, h * 0.66, l * 0.2, h * 0.52, d, h * 0.44), g.bezierCurveTo(-l * 0.2, h * 0.52, -l * 0.6, h * 0.66, -l * 0.75, h * 0.36), g.bezierCurveTo(-l * 0.6, h * 0.44, -l * 0.3, h * 0.26, d, h * 0.34); }, p.poil, 3);
  cheveux(g, p, t, false);
  if (p.plus === "plume") cou_(g, () => { g.moveTo(-l * 1.3, -h * 0.62), g.quadraticCurveTo(0, -h * 0.42, l * 1.3, -h * 0.62), g.quadraticCurveTo(l * 0.95, -h * 0.72, l * 0.8, -h * 1.1), g.quadraticCurveTo(0, -h * 1.42, -l * 0.8, -h * 1.1), g.quadraticCurveTo(-l * 0.95, -h * 0.72, -l * 1.3, -h * 0.62); }, "#4f6b2c"), cou_(g, () => { g.moveTo(l * 0.5, -h * 0.86), g.quadraticCurveTo(l * 0.9, -h * 1.7, l * 1.5, -h * 1.75), g.quadraticCurveTo(l * 1.2, -h * 1.1, l * 0.62, -h * 0.82); }, "#e8542a", 2.6);
}
function bouche(g: G, p: Pantin, t: number, o: Pose, hu: number, d: number) {
  const { l, h } = p, y = h * 0.56 + (p.barbe === "moustache" ? 4 : 0), w = l * 0.52, x = d * 0.5, pa = (o.parle ?? 0) * (0.5 + 0.5 * abs(sin(t * 13)) * abs(sin(t * 5.3 + 1)) + 0.25);
  if (p.barbe === "barbe") cou_(g, () => { g.moveTo(-l * 1.02, h * 0.02), g.quadraticCurveTo(-l * 0.6, h * 0.42, 0, h * 0.34), g.quadraticCurveTo(l * 0.6, h * 0.42, l * 1.02, h * 0.02); for (let i = 0; i <= 8; i++) { const a = i / 8, X = lerp(l * 1.05, -l * 1.05, a), Y = h * (0.7 + 0.72 * sin(a * PI)); g.lineTo(X + 4, Y + (i % 2 ? 8 : -2)); } g.closePath(); }, p.poil);
  if (o.gueule) return o.gueule(x, y, w);
  if (o.mort) { cou_(g, () => g.ellipse(x, y + 3, w * 0.6, 9, 0.1, 0, TAU), "#5a0f22", 3), cou_(g, () => { g.moveTo(x + 1, y + 6), g.quadraticCurveTo(x + 6, y + 26, x + 13, y + 22), g.quadraticCurveTo(x + 19, y + 14, x + 12, y + 3); }, "#f07a8a", 2.6); return; }
  if (pa > 0.12 || hu < -0.5) {
    const H = hu < -0.5 ? 15 + 2 * sin(t * 30) : 4 + pa * 15;
    g.beginPath(), g.ellipse(x, y + 2, w * (0.86 - pa * 0.2), H, 0, 0, TAU), plein(g, "#5a0f22", 3), g.save(), g.clip(), (g.fillStyle = "#fffdf0"), g.fillRect(x - w, y + 2 - H, w * 2, H * 0.42), (g.fillStyle = "#f07a8a"), disc(g, x, y + 4 + H * 0.8, w * 0.5, H * 0.55), g.fill(), g.restore();
  } else if (hu > 0.4) { // All the teeth.
    g.beginPath(), g.moveTo(x - w * 1.15, y - 7), g.quadraticCurveTo(x, y + 6, x + w * 1.25, y - 11), g.quadraticCurveTo(x + w * 0.7, y + 21, x, y + 19), g.quadraticCurveTo(x - w * 0.8, y + 18, x - w * 1.15, y - 7), g.closePath(), plein(g, "#fffbe4", 3), g.save(), g.clip(); for (let i = -4; i < 6; i++) fil(g, ENCRE, 1.8, x + i * w * 0.26, y - 14, x + i * w * 0.25, y + 26); fil(g, ENCRE, 1.8, x - w * 1.2, y + 4, x, y + 11, x + w * 1.3, y + 1), g.restore();
  } else g.beginPath(), g.moveTo(x - w * 0.9, y + 2), g.quadraticCurveTo(x - w * 0.4, y - 4 - hu * 6, x, y + 1), g.quadraticCurveTo(x + w * 0.5, y + 6 + hu * 4, x + w * 0.95, y - 1 - hu * 7), (g.strokeStyle = ENCRE), (g.lineWidth = 3.2), g.stroke(), fil(g, "rgba(40,15,50,.4)", 2, x - w * 0.3, y + 11, x + w * 0.3, y + 11);
  if (o.ivre) (g.fillStyle = "rgba(190,240,220,.85)"), box(g, x + w * 0.6, y, 4.5, 12 + 7 * sin(t * 1.6), 2.2), g.fill();
}
function cheveux(g: G, p: Pantin, t: number, derriere: boolean) {
  const { l, h, poil: c } = p, w = 1.5 * sin(t * 1.4 + l), f = () => teinte(c, 0.18);
  if (derriere) {
    if (p.coupe === "carre") cou_(g, () => { g.moveTo(-l * 1.34, h * 0.62 + w), g.bezierCurveTo(-l * 1.6, -h * 1.5, l * 1.6, -h * 1.5, l * 1.34, h * 0.62 - w), g.closePath(); }, c);
    if (p.coupe === "criniere" || p.coupe === "long") { cou_(g, () => { g.moveTo(-l * 1.7, h * 1.7 + w * 2), g.bezierCurveTo(-l * 1.7, -h * 0.4, -l * 1.3, -h * 1.4, 0, -h * 1.32), g.bezierCurveTo(l * 1.3, -h * 1.4, l * 1.7, -h * 0.4, l * 1.75, h * 1.7 - w * 2), g.lineTo(l * 1.3, h * 1.45), g.lineTo(l, h * 1.8), g.lineTo(-l * 0.9, h * 1.8), g.lineTo(-l * 1.25, h * 1.45), g.closePath(); }, c); for (const s of [-1, 1]) fil(g, "rgba(40,15,60,.35)", 2.4, s * l * 1.3, h * 1.2, s * l * 1.45, h * 0.2, s * l * 1.1, -h * 0.7); }
    if (p.coupe === "bouclee") for (let i = 0; i < 11; i++) { const a = PI * (0.86 + (i / 10) * 1.28), r = 17 + 5 * h1(i); cou_(g, () => g.arc(cos(a) * l * 1.22, sin(a) * h * 1.02 + (i < 1 || i > 9 ? 12 : 0) + w, r, 0, TAU), c); }
    if (p.coupe === "chignon") cou_(g, () => g.ellipse(4, -h * 1.28 + w, 20, 18, 0, 0, TAU), c), fil(g, f(), 3, -6, -h * 1.32 + w, 4, -h * 1.45 + w, 14, -h * 1.3 + w);
    return;
  }
  const calotte = (bas: number, pics = 0, haut = 1.06) => cou_(g, () => { g.moveTo(-l * 1.04, -h * bas); g.bezierCurveTo(-l * 1.12, -h * haut * 1.02, -l * 0.5, -h * haut * 1.1, 0, -h * haut * 1.1), g.bezierCurveTo(l * 0.5, -h * haut * 1.1, l * 1.12, -h * haut * 1.02, l * 1.04, -h * bas); if (pics) for (let i = 1; i <= pics; i++) { const u = i / pics; g.lineTo(lerp(l * 1.04, -l * 1.04, u - 0.5 / pics), -h * (bas + 0.24)), g.lineTo(lerp(l * 1.04, -l * 1.04, u), -h * (bas + (i === pics ? 0 : 0.02))); } else g.quadraticCurveTo(0, -h * (bas + 0.62), -l * 1.04, -h * bas); }, c);
  switch (p.coupe) {
    case "ras": calotte(0.42, 0), (g.fillStyle = f()); for (let i = 0; i < 12; i++) disc(g, (h1(i) - 0.5) * l * 1.3, -h * (0.86 + 0.18 * h1(i * 5)), 1.5), g.fill(); break;
    case "chignon": calotte(0.3, 0), fil(g, f(), 2.4, -l * 0.7, -h * 0.72, -l * 0.2, -h * 1.05, 2, -h * 1.1), fil(g, f(), 2.4, l * 0.7, -h * 0.72, l * 0.3, -h * 1.05, 6, -h * 1.1); break;
    case "carre": cou_(g, () => { g.moveTo(-l * 1.06, h * 0.05), g.bezierCurveTo(-l * 1.2, -h * 1.3, l * 1.2, -h * 1.3, l * 1.06, h * 0.05), g.quadraticCurveTo(l * 0.95, -h * 0.4, l * 0.86, -h * 0.5), g.lineTo(-l * 0.86, -h * 0.5), g.quadraticCurveTo(-l * 0.95, -h * 0.4, -l * 1.06, h * 0.05); }, c); for (let i = -2; i < 3; i++) fil(g, f(), 2, i * l * 0.33, -h * 0.54, i * l * 0.3, -h * 0.78); break;
    case "gomina": calotte(0.36, 0, 1.12); for (let i = 0; i < 4; i++) fil(g, f(), 2.4, -l * 0.7 + i * l * 0.42, -h * 0.68 - (i % 3 ? 6 : 0), -l * 0.4 + i * l * 0.4, -h * 1.04, -l * 0.1 + i * l * 0.36, -h * 1.12); break;
    case "tour": cou_(g, () => { g.moveTo(-l * 1.06, -h * 0.32), g.bezierCurveTo(-l * 1.6, -h * 1.2, -l * 1.1, -h * 2.05, 4 + w, -h * 2.05), g.bezierCurveTo(l * 1.25, -h * 2.05, l * 1.55, -h * 1.2, l * 1.06, -h * 0.32), g.quadraticCurveTo(0, -h * 0.98, -l * 1.06, -h * 0.32); }, c); for (let i = 0; i < 3; i++) fil(g, "rgba(120,60,0,.4)", 2.6, -l * 0.9, -h * (0.86 + i * 0.32), 0, -h * (1.18 + i * 0.32), l * 0.9, -h * (0.86 + i * 0.32)); break;
    case "bouclee": for (let i = 0; i < 7; i++) { const u = i / 6; cou_(g, () => g.arc(lerp(-l * 0.92, l * 0.92, u), -h * (0.56 + 0.5 * sin(u * PI)) + w * 0.6, 13 + 3 * h1(i * 3), 0, TAU), c); } break;
    case "raie": cou_(g, () => { g.moveTo(-l * 1.04, -h * 0.2), g.bezierCurveTo(-l * 1.24, -h * 1.16, -l * 0.6, -h * 1.34, -l * 0.3, -h * 1.12), g.bezierCurveTo(l * 0.3, -h * 1.62, l * 1.5, -h * 1.2, l * 1.06, -h * 0.24), g.quadraticCurveTo(l * 0.72, -h * 0.72, -l * 0.28, -h * 0.98), g.quadraticCurveTo(-l * 0.86, -h * 0.7, -l * 1.04, -h * 0.2); }, c), fil(g, f(), 2.6, -l * 0.1, -h * 1.08, l * 0.5, -h * 1.22, l * 0.92, -h * 0.72); break;
    case "epis": cou_(g, () => { g.moveTo(-l * 1.06, -h * 0.2); for (let i = 0; i <= 8; i++) { const a = PI + (i / 8) * PI; g.lineTo(cos(a) * l * (i % 2 ? 1.0 : 1.34), sin(a) * h * (i % 2 ? 1.0 : 1.36) - h * 0.1); } g.lineTo(l * 1.06, -h * 0.2), g.quadraticCurveTo(0, -h * 0.92, -l * 1.06, -h * 0.2); }, c); break;
    case "filet": calotte(0.42, 0, 1.12), (g.strokeStyle = "rgba(60,30,80,.5)"), (g.lineWidth = 1.5); for (let i = -3; i < 4; i++) g.beginPath(), g.moveTo(i * l * 0.3, -h * 0.72 - 8 * cos(i * 0.4)), g.lineTo(i * l * 0.3 + 9, -h * 1.16), g.moveTo(i * l * 0.3, -h * 0.72 - 8 * cos(i * 0.4)), g.lineTo(i * l * 0.3 - 9, -h * 1.16), g.stroke(); cou_(g, () => g.ellipse(0, -h * 1.26, 11, 8, 0, 0, TAU), c, 2.8); break;
    case "couronne": for (const s of [-1, 1]) cou_(g, () => { g.moveTo(s * l * 0.98, -h * 0.5), g.bezierCurveTo(s * l * 1.6, -h * 0.62, s * l * 1.62, -h * 0.1, s * l * 1.1, h * 0.08), g.closePath(); }, c); fil(g, c, 3, -4, -h, 2, -h * 1.22, 12, -h * 1.12); break;
    case "touffes": for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cou_(g, () => { const y = -h * (0.62 - i * 0.24); g.moveTo(s * l * 0.86, y - 8), g.quadraticCurveTo(s * l * (1.5 + 0.1 * i), y - 16 + w, s * l * 1.55, y + 2), g.quadraticCurveTo(s * l * 1.2, y + 4, s * l * 0.96, y + 10), g.closePath(); }, c, 3); for (let i = 0; i < 3; i++) fil(g, c, 3, -8 + i * 8, -h * 0.98, -12 + i * 10, -h * 1.2, -4 + i * 12, -h * 1.26); break;
    case "criniere": case "long": cou_(g, () => { g.moveTo(-l * 1.08, h * 0.2), g.bezierCurveTo(-l * 1.4, -h * 1.1, -l * 0.6, -h * 1.34, 0, -h * 1.18), g.bezierCurveTo(l * 0.6, -h * 1.34, l * 1.4, -h * 1.1, l * 1.08, h * 0.2), g.quadraticCurveTo(l * 0.92, -h * 0.5, 2, -h * 0.98), g.quadraticCurveTo(-l * 0.92, -h * 0.5, -l * 1.08, h * 0.2); }, c), fil(g, "rgba(40,15,60,.3)", 2.2, 2, -h * 1.0, 1, -h * 1.16); break;
    default: break;
  }
}
// --- The whole person ---------------------------------------------------------------------------------
export const haut = (p: Pantin) => (p.grand ? 292 : 236);
/** A hand: a thumb and three fingers. `a`: where it points. */
export function patte(g: G, c: string, x: number, y: number, a: number, k = 1, poing = 0) {
  g.save(), g.translate(x, y), g.rotate(a), g.scale(k, k);
  if (poing) cou_(g, () => g.ellipse(6, 0, 11, 10, 0, 0, TAU), c, 3), fil(g, ENCRE, 2, 4, -4, 14, -4), fil(g, ENCRE, 2, 4, 1, 15, 1);
  else { for (const [b, l] of [[-0.5, 17], [-0.12, 20], [0.26, 18]] as const) tube(g, c, 5.4, 6, b * 6, 6 + cos(b) * l, sin(b) * l + b * 5); tube(g, c, 5.4, 3, 6, 8, 14), cou_(g, () => g.ellipse(4, 0, 9.5, 9, 0, 0, TAU), c, 0), fil(g, ENCRE, TR, -1, -9, 5, -9), fil(g, ENCRE, TR, -1, 9, 2, 9); }
  g.restore();
}
/** Feet at x, y. */
export function pantin(g: G, p: Pantin, x: number, y: number, k: number, t: number, o: Pose = {}) {
  const H = haut(p), v = o.vers ?? 1, m = o.marche ?? 0, u = t * m * PI, pas = m ? sin(u) : 0, W = 25 * (p.gros ?? 1), jambe = H * 0.31, hanche = -jambe - 6, ep = hanche - H * 0.27, respire = m ? -abs(cos(u)) * 7 : sin(t * 2 + p.l) * 1.6, sans = o.sans ?? [];
  g.save(), g.translate(x, y), g.scale(k * v, k), (g.lineJoin = "round");
  (g.fillStyle = "rgba(20,8,40,.32)"), disc(g, 0, 0, W * 1.7, 9), g.fill();
  const dy = respire, peur = o.bras === "peur" ? sin(t * 38) * 1.6 : 0;
  g.translate(peur, 0);
  // Legs.
  for (const s of [-1, 1]) {
    if (s > 0 && sans.includes("jambe")) { tranche(g, s * W * 0.42, hanche + 12 + dy, 12, 7, 0, p.bas); continue; }
    const f = pas * s, X = s * W * 0.42 + f * 24, Y = -5 - (m ? max(0, cos(u) * s) * 13 : 0), gx = s * W * 0.42 + f * 9 + (m ? max(0, cos(u) * s) * 12 : 0);
    p.robe ? tube(g, p.peau, 9, s * W * 0.4, hanche + dy, gx, (hanche + Y) / 2, X, Y - 4) : tube(g, p.bas, 13, s * W * 0.4, hanche + dy, gx, (hanche + Y) / 2, X, Y - 4);
    cou_(g, () => { g.moveTo(X - 9, Y + 5), g.lineTo(X - 8, Y - 7), g.quadraticCurveTo(X + 4, Y - 9, X + 10, Y - 3), g.quadraticCurveTo(X + 23, Y - 2, X + 22, Y + 5), g.closePath(); }, "#241a2e", 3);
  }
  const bras = (s: number, dv: boolean) => {
    if (s > 0 && sans.includes("bras")) return void (tranche(g, s * W * 0.95, ep + 14 + dy, 10, 12, 0.2, p.habit), gicle(g, s * W * 0.95 + 6, ep + 14 + dy, -0.5, 60, t));
    const F = o.force ?? 1, A = ep + 12 + dy; let cx: number, cy: number, mx: number, my: number, a = PI / 2, po = 0;
    if (o.bras === "leve" && s > 0) (cx = W + 26), (cy = A - 30), (mx = W + 6), (my = A - 84 * F), (a = -PI / 2), (po = 1);
    else if (o.bras === "abat" && s > 0) (cx = W + 40), (cy = A - 4), (mx = W + 66 * F), (my = A + 34), (a = 0.5), (po = 1);
    else if (o.bras === "tient" && s > 0) (cx = W + 20), (cy = A + 40), (mx = W + 42), (my = A + 22), (a = -0.3), (po = 1);
    else if (o.bras === "accuse" && s > 0) (cx = W + 30), (cy = A + 10), (mx = W + 74), (my = A - 6), (a = -0.05);
    else if (o.bras === "peur") (cx = s * (W + 24)), (cy = A + 4), (mx = s * (W * 0.7 + 6)), (my = A - 34), (a = -PI / 2);
    else (cx = s * (W + 13) - pas * s * 8), (cy = A + 34), (mx = s * (W + 6) - pas * s * 30), (my = A + 66 - abs(pas) * 8), (a = PI / 2 + pas * s * 0.5);
    const main = p.acc === "gants" ? p.gant! : p.peau;
    tube(g, p.habit, 13, s * W * 0.82, A, cx, cy, mx, my);
    if (s > 0 && sans.includes("main")) return void (tranche(g, mx, my, 8, 7, a, p.peau), gicle(g, mx, my, a, 44, t));
    if (o.main && s > 0 && dv) g.save(), g.translate(mx + cos(a) * 8, my + sin(a) * 8), g.rotate(a + PI / 2), o.main(g), g.restore();
    p.acc === "gants" && tube(g, main, 11, lerp(cx, mx, 0.62), lerp(cy, my, 0.62), mx, my), patte(g, main, mx, my, a, 1, po);
  };
  bras(-1, false);
  // Body.
  if (p.robe) cou_(g, () => { g.moveTo(-W * 0.7, ep + dy), g.quadraticCurveTo(-W * 0.62, hanche - 12 + dy, -W * 1.35, hanche + jambe * 0.62), g.quadraticCurveTo(0, hanche + jambe * 0.74 + 3 * sin(u * 2), W * 1.35, hanche + jambe * 0.62), g.quadraticCurveTo(W * 0.62, hanche - 12 + dy, W * 0.7, ep + dy), g.quadraticCurveTo(0, ep - 12 + dy, -W * 0.7, ep + dy); }, p.habit);
  else cou_(g, () => { g.moveTo(-W * 0.8, ep + 2 + dy), g.bezierCurveTo(-W * (0.9 + 0.35 * ((p.gros ?? 1) - 1)), ep + 30 + dy, -W * (0.7 + 0.8 * ((p.gros ?? 1) - 1)), hanche + dy, -W * 0.72, hanche + 9 + dy), g.lineTo(W * 0.72, hanche + 9 + dy), g.bezierCurveTo(W * (0.7 + 0.8 * ((p.gros ?? 1) - 1)), hanche + dy, W * (0.9 + 0.35 * ((p.gros ?? 1) - 1)), ep + 30 + dy, W * 0.8, ep + 2 + dy), g.quadraticCurveTo(0, ep - 12 + dy, -W * 0.8, ep + 2 + dy); }, p.habit);
  if (p.plus === "blouse") fil(g, ENCRE, 2.4, 3, ep + 8 + dy, 5, hanche + (p.robe ? 16 : 6) + dy), cou_(g, () => { g.moveTo(-11, ep - 4 + dy), g.lineTo(2, ep + 20 + dy), g.lineTo(13, ep - 4 + dy); }, p.col, 2.6);
  if (p.plus === "tablier") { cou_(g, () => { g.moveTo(-W * 0.5, ep + 12 + dy), g.lineTo(W * 0.5, ep + 12 + dy), g.lineTo(W * 0.82, hanche + 26 + dy), g.lineTo(-W * 0.82, hanche + 26 + dy), g.closePath(); }, p.robe ? "#fdf6e8" : p.col, 2.8); if (!p.robe) (g.fillStyle = "rgba(60,0,10,.35)"), disc(g, 6, ep + 44 + dy, 12, 9), g.fill(), disc(g, -10, ep + 60 + dy, 7, 5), g.fill(); }
  if (p.plus === "noeud") for (const s of [-1, 1]) cou_(g, () => { g.moveTo(3, ep + 4 + dy), g.lineTo(3 + s * 15, ep - 5 + dy), g.lineTo(3 + s * 15, ep + 13 + dy), g.closePath(); }, "#e2394a", 2.6);
  if (p.plus === "bijoux") for (let i = -3; i < 4; i++) cou_(g, () => g.arc(i * 7 + 2, ep + 12 - i * i * 1.3 + dy, 4, 0, TAU), p.col, 2);
  if (o.sang) { const b = o.sang; eclab(g, W * 0.1, ep + 34 + dy, 20 * b, 3, 1.2), eclab(g, -W * 0.4, hanche - 4 + dy, 12 * b, 8, 0.8); }
  if (!sans.includes("tete")) {
    tube(g, p.peau, 13, 1, ep + 2 + dy, 2, ep - 14 + dy);
    if (p.acc === "foulard") cou_(g, () => { g.moveTo(-19, ep - 7 + dy), g.quadraticCurveTo(2, ep + 9 + dy, 22, ep - 7 + dy), g.quadraticCurveTo(26, ep + 5 + dy, 14, ep + 11 + dy), g.quadraticCurveTo(0, ep + 15 + dy, -16, ep + 8 + dy), g.quadraticCurveTo(-24, ep + 2 + dy, -19, ep - 7 + dy); }, "#e8222e"), cou_(g, () => { g.moveTo(-12, ep + 6 + dy), g.quadraticCurveTo(-20 - m * 6, ep + 26 + dy, -17 - m * 10 + 3 * sin(t * 6), ep + 40 + dy), g.lineTo(-5 - m * 8, ep + 38 + dy), g.quadraticCurveTo(-6, ep + 24 + dy, -1, ep + 8 + dy); }, "#e8222e", 3);
    g.save(), g.translate(3 + pas * 1.5, ep - 14 - p.h * 0.94 + dy * 1.4), g.rotate((o.bras === "abat" ? 0.12 : 0) + 0.025 * sin(t * 1.1 + p.h) + (o.ivre ? 0.09 * sin(t * 1.5) : 0)), tete(g, p, t, o), g.restore();
  } else tranche(g, 1, ep - 5 + dy, 13, 8, 0, p.peau), gicle(g, 1, ep - 6 + dy, -PI / 2 + 0.2, 70, t, 1), gicle(g, 1, ep - 6 + dy, -PI / 2 - 0.35, 56, t, 5);
  bras(1, true), g.restore();
}
/** Bust in a round frame. */
export function buste(g: G, p: Pantin, x: number, y: number, r: number, t: number, o: Pose = {}, fond = "#4a2f7a") {
  g.save(), disc(g, x, y, r), (g.fillStyle = fond), g.fill(), g.save(), g.clip();
  (g.fillStyle = "rgba(255,255,255,.07)"); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + t * 0.05; g.beginPath(), g.moveTo(x, y), g.lineTo(x + cos(a) * r * 1.2, y + sin(a) * r * 1.2), g.lineTo(x + cos(a + 0.34) * r * 1.2, y + sin(a + 0.34) * r * 1.2), g.fill(); }
  const k = r / 74; g.translate(x, y + r * 0.02 + (p.coupe === "tour" ? r * 0.2 : 0)), g.scale(k, k);
  const W = 27 * (p.gros ?? 1); cou_(g, () => { g.moveTo(-W * 1.5, 90), g.quadraticCurveTo(-W * 1.5, 54, -14, 50), g.lineTo(18, 50), g.quadraticCurveTo(W * 1.6, 54, W * 1.6, 90); }, p.habit), tube(g, p.peau, 15, 1, 54, 2, 40);
  if (p.acc === "foulard") cou_(g, () => { g.moveTo(-23, 42), g.quadraticCurveTo(2, 58, 27, 42), g.quadraticCurveTo(32, 56, 16, 63), g.quadraticCurveTo(0, 68, -18, 60), g.quadraticCurveTo(-30, 52, -23, 42); }, "#e8222e");
  if (p.acc === "gants") tube(g, p.gant!, 14, -W * 1.2, 96, -44, 60), patte(g, p.gant!, -44, 58, -PI / 2 + 0.15, 1.35);
  tete(g, p, t, o), g.restore(), (g.strokeStyle = ENCRE), (g.lineWidth = max(2.5, r * 0.055)), disc(g, x, y, r), g.stroke(), g.restore();
}
export const distance = hypot, angle = atan2, petit = min;
