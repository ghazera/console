// Thread and scissors: the few strokes every piece of clothing is made of, and the dye.
import { box, disc, PI, type G } from "./pinceau";

export const INK = "#2b1230", OR = "#ffd23f", BLANC = "#fffaf0", ROUGE = "#e2343f";
/** Pupils: they are never dyed. */
export const NOIR = "#1d1024";
/** Ten pots of dye after the colour it came with: hue, how much of it stays, and how much lighter. */
export const BAINS: { nom: string; c: string; h: number; s: number; l: number }[] = [
  { nom: "D’origine", c: "", h: 0, s: 1, l: 0 }, { nom: "Rouge", c: "#e2343f", h: 355, s: 1, l: 0 }, { nom: "Orange", c: "#ff8f2e", h: 28, s: 1.05, l: 0.04 }, { nom: "Jaune", c: "#ffd23f", h: 47, s: 1.1, l: 0.1 }, { nom: "Vert", c: "#35b86a", h: 142, s: 0.85, l: -0.03 },
  { nom: "Turquoise", c: "#2ec4c0", h: 178, s: 0.95, l: 0 }, { nom: "Bleu", c: "#3d8bff", h: 216, s: 1, l: 0.03 }, { nom: "Violet", c: "#9a5cf0", h: 265, s: 0.95, l: 0.04 }, { nom: "Rose", c: "#ff6fa5", h: 337, s: 1, l: 0.1 }, { nom: "Noir", c: "#3b3644", h: 262, s: 0.14, l: -0.32 }, { nom: "Blanc", c: "#f4f0fa", h: 262, s: 0.25, l: 0.3 },
];
let bain = 0, tour: number | null = null;
const cuve = new Map<string, string>();
/** Everything painted from here on comes out of this pot. */
export const trempe = (n = 0) => ((bain = n), (tour = null));
function hsl(c: string): [number, number, number] {
  const n = parseInt(c.length === 4 ? c.slice(1).replace(/./g, "$&$&") : c.slice(1), 16), r = (n >> 16) / 255, v = ((n >> 8) & 255) / 255, b = (n & 255) / 255, a = Math.max(r, v, b), i = Math.min(r, v, b), l = (a + i) / 2, d = a - i;
  return [d ? 60 * (a === r ? ((v - b) / d + 6) % 6 : a === v ? (b - r) / d + 2 : (r - v) / d + 4) : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
}
/** A colour, dyed. The first bright one of a piece gives the measure: the others keep their distance from it. */
export function q(c: string): string {
  if (!bain || c[0] !== "#" || c === NOIR || c === "#fff") return c;
  const { h, s, l } = BAINS[bain], [H, S, L] = hsl(c), sombre = L < 0.18, pale = c === BLANC || S < 0.22;
  if (!sombre && !pale && tour === null) tour = h - H;
  const k = `${c}${bain}${Math.round(tour ?? 0)}`;
  let r = cuve.get(k);
  if (!r) {
    const gris = bain > 8, clair = (x: number) => Math.max(0.12, Math.min(0.96, x));
    r = sombre ? (gris ? (bain === 9 ? c : "hsl(262,14%,72%)") : `hsl(${h},58%,27%)`)
      : pale ? (gris ? (bain === 9 ? `hsl(262,8%,${Math.round(100 * clair(L * 0.36))}%)` : c) : `hsl(${h},78%,${Math.round(100 * clair(L * 0.86))}%)`)
      : `hsl(${Math.round(gris ? h : (H + (tour ?? 0) + 720) % 360)},${Math.round(100 * Math.min(1, S * s))}%,${Math.round(100 * (bain === 9 ? clair(L * 0.44) : bain === 10 ? clair(0.62 + L * 0.36) : clair(L + l * (1 - L))))}%)`;
    cuve.set(k, r);
  }
  return r;
}
export function coeur(g: G, x: number, y: number, r: number) {
  g.beginPath(), g.moveTo(x, y + r), g.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.3, x, y - r * 0.45), g.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r), g.fill();
}
/** A shape with corners. */
export const f = (g: G, c: string, ...p: number[]) => {
  g.fillStyle = q(c), g.beginPath();
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.fill();
};
export const o = (g: G, c: string, x: number, y: number, rx: number, ry = rx, a = 0) => ((g.fillStyle = q(c)), disc(g, x, y, rx, ry, a), g.fill());
export const b = (g: G, c: string, x: number, y: number, w: number, h: number, r: number) => ((g.fillStyle = q(c)), box(g, x, y, w, h, r), g.fill());
/** A stroke; with six numbers, a curve. */
export const t = (g: G, c: string, w: number, ...p: number[]) => {
  g.strokeStyle = q(c), (g.lineWidth = w), g.beginPath(), g.moveTo(p[0], p[1]);
  if (p.length === 6) g.quadraticCurveTo(p[2], p[3], p[4], p[5]);
  else for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
};
export const dome = (g: G, c: string, w: number, h: number, y = 0) => ((g.fillStyle = q(c)), g.beginPath(), g.ellipse(0, y, w, h, 0, PI, 0), g.fill());
/** A star with five points. */
export const etoile = (g: G, c: string, x: number, y: number, r: number, a = 0) => {
  g.fillStyle = q(c), g.beginPath();
  for (let i = 0; i < 10; i++) g.lineTo(x + r * (i % 2 ? 0.45 : 1) * Math.sin(a + (i * PI) / 5), y - r * (i % 2 ? 0.45 : 1) * Math.cos(a + (i * PI) / 5));
  g.fill();
};
