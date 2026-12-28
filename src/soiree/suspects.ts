// Those who were at the party: twelve animals in evening dress, what they wear, and what they were carrying. Drawn flat, like the rest of the family.
import type { Bete, Porte, Truc } from "./affaire";
import { abs, box, clamp, cos, disc, max, min, PI, sin, TAU, type G } from "./pinceau";

const INK = "#1c1026";
export const ro = (g: G, c: string | CanvasGradient, x: number, y: number, rx: number, ry = rx, a = 0) => ((g.fillStyle = c), disc(g, x, y, rx, ry, a), g.fill());
export const bo = (g: G, c: string | CanvasGradient, x: number, y: number, w: number, h: number, r = 0) => ((g.fillStyle = c), box(g, x, y, w, h, r), g.fill());
export const li = (g: G, c: string, w: number, ...p: number[]) => {
  g.strokeStyle = c, (g.lineWidth = w), (g.lineCap = g.lineJoin = "round"), g.beginPath();
  for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[0], p[1]);
  g.stroke();
};
/** A closed shape: 2 numbers a point, 4 a curve. */
export const fo = (g: G, c: string | CanvasGradient, x: number, y: number, ...s: number[][]) => {
  g.fillStyle = c, g.beginPath(), g.moveTo(x, y);
  for (const p of s) p.length === 2 ? g.lineTo(p[0], p[1]) : p.length === 4 ? g.quadraticCurveTo(p[0], p[1], p[2], p[3]) : g.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]);
  g.closePath(), g.fill();
};
export interface Allure {
  /** 1: to the right. */
  vers?: number;
  /** Steps a second; 0: standing. */
  marche?: number;
  joie?: number;
  parle?: number;
  /** 0..1: arm in front, holding something. */
  bras?: number;
  /** Has had too much of it. */
  flou?: "verre" | "nuage" | null;
  /** 0: thin; 1: has just swallowed seventy-five centilitres. */
  plein?: number;
  regarde?: number;
  menottes?: boolean;
}
interface Corps { peau: string; ombre: string; habit: string; col: string; robe?: boolean; cou: number; h: number; large: number }
const CORPS: Record<Bete, Corps> = {
  autruche: { peau: "#e9b9b0", ombre: "#cf978d", habit: "#5b2a86", col: "#f4d35e", robe: true, cou: 108, h: 96, large: 62 },
  paon: { peau: "#2b7fd4", ombre: "#1b5aa3", habit: "#0f6b62", col: "#e9d8a6", cou: 62, h: 100, large: 50 },
  corbeau: { peau: "#3a3550", ombre: "#231f33", habit: "#8c1c3a", col: "#f6ead6", cou: 6, h: 62, large: 54 },
  caille: { peau: "#b98052", ombre: "#8f5d38", habit: "#e2739b", col: "#fff1d6", robe: true, cou: 0, h: 58, large: 68 },
  girafe: { peau: "#f2c14e", ombre: "#c98b2b", habit: "#c1121f", col: "#ffe8c2", robe: true, cou: 118, h: 100, large: 54 },
  elan: { peau: "#8a5a3c", ombre: "#66402a", habit: "#33533b", col: "#e9c46a", cou: 26, h: 112, large: 72 },
  blaireau: { peau: "#8d8f9c", ombre: "#5f6170", habit: "#25344f", col: "#f6ead6", cou: 0, h: 66, large: 62 },
  taupe: { peau: "#5b4a6b", ombre: "#41344f", habit: "#d98e04", col: "#fff1d6", robe: true, cou: 0, h: 54, large: 62 },
  morse: { peau: "#a07a6b", ombre: "#7a5a4f", habit: "#1f2f6b", col: "#ffd166", cou: 4, h: 104, large: 92 },
  rhino: { peau: "#9aa3ad", ombre: "#737c87", habit: "#3b2a4d", col: "#f6ead6", cou: 4, h: 108, large: 84 },
  escargot: { peau: "#e8cf9a", ombre: "#c4a467", habit: "#3f6b4d", col: "#f6ead6", cou: 0, h: 58, large: 52 },
  cameleon: { peau: "#5cb85c", ombre: "#3c8a45", habit: "#e07a1f", col: "#f6ead6", cou: 4, h: 62, large: 50 },
};
/** How tall they stand, hats aside, in the same units as `bete`'s scale. */
export const stature = (id: Bete) => 34 + CORPS[id].h + CORPS[id].cou + 78;
const oeil = (g: G, x: number, y: number, r: number, t: number, a: Allure, blanc = "#fff", k = 0) => {
  const ferme = (t * 0.29 + r * 0.13) % 1 > 0.968, bas = a.flou ? 0.46 : 0, v = a.regarde ?? 0;
  if (ferme) return li(g, INK, r * 0.26, x - r, y, x + r, y);
  ro(g, a.flou === "nuage" ? "#ffb3a8" : blanc, x, y, r), ro(g, INK, x + v * r * 0.4 + (a.flou === "verre" ? k * r * 0.35 : 0), y + r * 0.12, r * 0.52), ro(g, "#fff", x + v * r * 0.4 + r * 0.18, y - r * 0.14, r * 0.17);
  if (bas) g.save(), g.beginPath(), g.rect(x - r * 1.2, y - r * 1.2, r * 2.4, r * (0.75 + bas)), g.clip(), ro(g, "rgba(40,20,40,.92)", x, y, r * 1.04), g.restore();
};
const bouche = (g: G, x: number, y: number, w: number, a: Allure, t: number) => {
  const o = a.parle ? abs(sin(t * 17)) * abs(sin(t * 6.3 + 1)) * a.parle : 0, j = a.joie ?? 0.2;
  if (o > 0.1) return ro(g, "#5a1028", x, y + w * 0.12, w * 0.42, w * 0.62 * o + 2);
  g.strokeStyle = INK, (g.lineWidth = max(3.5, w * 0.17)), (g.lineCap = "round"), g.beginPath(), g.moveTo(x - w * 0.5, y), g.quadraticCurveTo(x, y + w * 0.75 * j, x + w * 0.5, y), g.stroke();
};
/** A head, a hundred from the middle to the edge. Says where the hat goes, and the eye for the monocle. */
function visage(g: G, id: Bete, c: Corps, t: number, a: Allure): { chapeau: [number, number, number]; oeil: [number, number, number] } {
  const p = c.peau, s = c.ombre;
  switch (id) {
    case "autruche": {
      for (const k of [-1, 0, 1]) li(g, "#4a2f3c", 6, k * 9, -48, k * 26 + 5 * sin(t * 3 + k), -92 - 12 * (k ? 0 : 1));
      ro(g, p, 0, 0, 60, 54), fo(g, "#f28f3b", -38, 18, [0, 4, 38, 18], [44, 40, 0, 52], [-44, 40, -38, 18]), li(g, "#b45f17", 5, -30, 32, 30, 32);
      for (const k of [-1, 1]) { oeil(g, k * 29, -14, 25, t, a, "#fff", k); for (const q of [0, 1, 2]) li(g, INK, 4.5, k * (40 + q * 6), -30 + q * 7, k * (54 + q * 6), -40 + q * 9); }
      if (a.parle) bouche(g, 0, 42, 26, a, t);
      return { chapeau: [0, -46, 0.86], oeil: [29, -14, 29] };
    }
    case "paon": {
      for (let k = -2; k <= 2; k++) li(g, "#164a86", 4, k * 6, -44, k * 19, -84 + abs(k) * 6), ro(g, "#36c9a8", k * 19, -88 + abs(k) * 6, 9), ro(g, "#ffd166", k * 19, -88 + abs(k) * 6, 4);
      ro(g, p, 0, 0, 56, 54);
      for (const k of [-1, 1]) ro(g, "#f4f7ff", k * 27, -6, 24, 19, k * 0.3), oeil(g, k * 26, -6, 16, t, a, "#fff", k);
      fo(g, "#f0b429", -14, 12, [14, 12], [0, 44]), a.parle && bouche(g, 0, 40, 18, a, t);
      return { chapeau: [0, -44, 0.8], oeil: [26, -6, 23] };
    }
    case "corbeau": {
      for (const k of [-1, 0, 1]) fo(g, s, k * 18 - 12, -58, [k * 34, -104 - (k ? 0 : 10)], [k * 18 + 12, -58]);
      ro(g, p, 0, 0, 74, 70), fo(g, "#8b8798", -26, 6, [10, -8, 28, 8], [60, 34, 92, 30 + (a.parle ? 6 * abs(sin(t * 15)) : 0)], [30, 48, -22, 34]), li(g, "#5c586b", 4, -14, 24, 74, 31);
      for (const k of [-1, 1]) oeil(g, k * 31, -20, 25, t, a, "#fff", k);
      return { chapeau: [0, -58, 1], oeil: [31, -20, 29] };
    }
    case "caille": {
      g.strokeStyle = "#4b2e1c", (g.lineWidth = 8), (g.lineCap = "round"), g.beginPath(), g.moveTo(4, -62), g.bezierCurveTo(0, -112, 46, -118, 44 + 4 * sin(t * 4), -84), g.stroke(), ro(g, "#4b2e1c", 44 + 4 * sin(t * 4), -82, 11, 15);
      ro(g, p, 0, 0, 76, 70), ro(g, "#e9cfae", 0, 26, 48, 38);
      for (const [x, y] of [[-52, -22], [-40, -44], [48, -26], [38, -46], [-60, 4], [60, 4]]) ro(g, s, x, y, 7, 4, x * 0.02);
      for (const k of [-1, 1]) li(g, "#fff1d6", 7, k * 14, -40, k * 52, -36), oeil(g, k * 30, -12, 22, t, a, "#fff", k);
      fo(g, "#3c3140", -15, 8, [15, 8], [0, 32]), a.parle && bouche(g, 0, 40, 18, a, t);
      return { chapeau: [0, -58, 0.96], oeil: [30, -12, 26] };
    }
    case "girafe": {
      for (const k of [-1, 1]) li(g, s, 11, k * 22, -46, k * 30, -86), ro(g, "#6b3f1d", k * 31, -92, 12), ro(g, p, k * 62, -34, 26, 12, k * -0.4);
      ro(g, p, 0, -12, 54, 50), ro(g, "#f8dca0", 0, 34, 44, 36);
      for (const [x, y, r] of [[-34, -44, 11], [30, -50, 9], [4, -34, 8]]) ro(g, s, x, y, r, r * 0.8);
      for (const k of [-1, 1]) oeil(g, k * 28, -14, 21, t, a, "#fff", k), li(g, INK, 4, k * 42, -28, k * 54, -36), li(g, INK, 4, k * 46, -20, k * 59, -24), ro(g, "#a86a24", k * 14, 26, 5, 7);
      bouche(g, 0, 48, 36, a, t);
      return { chapeau: [0, -52, 0.86], oeil: [28, -14, 25] };
    }
    case "elan": {
      for (const k of [-1, 1]) {
        li(g, "#d9b88a", 13, k * 30, -48, k * 66, -76);
        fo(g, "#d9b88a", k * 54, -78, [k * 78, -60, k * 128, -74], [k * 136, -102], [k * 118, -96], [k * 118, -126], [k * 98, -108], [k * 92, -138], [k * 78, -110], [k * 62, -128], [k * 58, -100]);
        ro(g, s, k * 62, -30, 25, 11, k * -0.5);
      }
      ro(g, p, 0, -18, 50, 48), fo(g, s, -36, -4, [-52, 66, 0, 68], [52, 66, 36, -4]);
      for (const k of [-1, 1]) oeil(g, k * 23, -24, 17, t, a, "#fff", k), ro(g, INK, k * 17, 34, 7, 9);
      bouche(g, 0, 52, 32, a, t);
      return { chapeau: [0, -54, 0.76], oeil: [23, -24, 21] };
    }
    case "blaireau": {
      for (const k of [-1, 1]) ro(g, "#2f2f3b", k * 52, -52, 20), ro(g, "#e9e9f0", k * 52, -52, 11);
      ro(g, "#f4f4f8", 0, 0, 74, 68);
      for (const k of [-1, 1]) fo(g, "#2f2f3b", k * 14, -64, [k * 62, -50, k * 60, 22], [k * 34, 38, k * 20, 10], [k * 10, -24, k * 14, -64]), oeil(g, k * 34, -12, 19, t, a, "#fff", k);
      ro(g, "#fff", 0, 30, 30, 24), ro(g, INK, 0, 16, 15, 11), bouche(g, 0, 36, 30, a, t);
      return { chapeau: [0, -58, 0.96], oeil: [34, -12, 24] };
    }
    case "taupe": {
      ro(g, p, 0, 0, 74, 70), ro(g, s, 0, -44, 50, 22);
      for (const k of [-1, 1]) ro(g, "rgba(200,235,255,.9)", k * 32, -10, 27), oeil(g, k * 32, -10, 9, t, a, "#fff", k), (g.strokeStyle = "#ffd166"), (g.lineWidth = 6), disc(g, k * 32, -10, 27), g.stroke();
      li(g, "#ffd166", 6, -6, -12, 6, -12), ro(g, "#ff8fa8", 0, 22, 22, 17), ro(g, "#ffc2cf", -6, 16, 6, 4);
      for (const k of [-1, 1]) li(g, "rgba(255,255,255,.6)", 3, k * 20, 28, k * 66, 20), li(g, "rgba(255,255,255,.6)", 3, k * 20, 34, k * 62, 42);
      bouche(g, 0, 48, 26, a, t);
      return { chapeau: [0, -58, 0.96], oeil: [32, -10, 27] };
    }
    case "morse": {
      ro(g, p, 0, -4, 82, 74);
      for (const k of [-1, 1]) oeil(g, k * 32, -26, 17, t, a, "#fff", k), li(g, s, 8, k * 18, -52, k * 48, -48);
      bouche(g, 0, 46, 34, a, t);
      for (const k of [-1, 1]) fo(g, "#fff8e6", k * 14, 30, [k * 40, 30], [k * 34, 96, k * 22, 102], [k * 12, 80, k * 14, 30]), ro(g, "#c9a493", k * 28, 18, 34, 27);
      ro(g, "#3c2630", 0, -4, 20, 13);
      for (const k of [-1, 1]) for (const q of [0, 1, 2]) li(g, "#fff1d6", 3.5, k * (34 + q * 5), 10 + q * 10, k * (84 + 4 * sin(t * 2 + q)), 2 + q * 18);
      return { chapeau: [0, -66, 1.06], oeil: [32, -26, 24] };
    }
    case "rhino": {
      for (const k of [-1, 1]) ro(g, s, k * 58, -56, 18, 26, k * 0.4), ro(g, "#d9a6ad", k * 58, -54, 9, 16, k * 0.4);
      ro(g, p, 0, -14, 70, 60), ro(g, s, 0, 34, 58, 38), ro(g, p, 0, 30, 54, 34);
      fo(g, "#f3e7cf", -19, 14, [-12, -44, 12, -78], [14, -30, 19, 14]), fo(g, "#f3e7cf", -11, -26, [0, -62], [11, -26]);
      for (const k of [-1, 1]) oeil(g, k * 40, -20, 16, t, a, "#fff", k), ro(g, "#4a515a", k * 27, 30, 7, 9);
      bouche(g, 0, 50, 40, a, t);
      return { chapeau: [0, -64, 0.96], oeil: [40, -20, 21] };
    }
    case "escargot": {
      for (const k of [-1, 1]) { const x = k * 36 + 5 * sin(t * 2 + k), y = -78 + 4 * sin(t * 2.6 + k * 2); g.strokeStyle = p, (g.lineWidth = 15), (g.lineCap = "round"), g.beginPath(), g.moveTo(k * 22, -30), g.quadraticCurveTo(k * 24, -60, x, y), g.stroke(), oeil(g, x, y, 23, t, a, "#fff", k); }
      ro(g, p, 0, 8, 58, 54);
      for (const k of [-1, 1]) ro(g, "#f0a39a", k * 38, 18, 12, 8);
      bouche(g, 0, 24, 36, a, t);
      return { chapeau: [0, -36, 0.76], oeil: [36 + 5 * sin(t * 2 + 1), -78 + 4 * sin(t * 2.6 + 2), 27] };
    }
    default: {
      fo(g, s, -52, -26, [-20, -104, 34, -78], [58, -40, 40, -10]), ro(g, p, 0, 0, 72, 60);
      for (let i = 0; i < 4; i++) ro(g, "#8fe08f", -30 + i * 20, -44 + abs(i - 1.5) * 5, 5);
      for (const k of [-1, 1]) { ro(g, "#7ccf7c", k * 42, -16, 30), ro(g, s, k * 42, -16, 23); const q = a.flou ? k : sin(t * 0.9 + k * 1.7); ro(g, "#fff", k * 42 + q * 5, -16, 15), ro(g, INK, k * 42 + q * 10, -16 + 4 * cos(t * 1.1 + k * 2), 8); }
      bouche(g, 0, 24, 60, a, t), a.parle && li(g, "#ff6b8a", 8, 0, 34, 14 * sin(t * 9), 50);
      return { chapeau: [0, -52, 0.92], oeil: [42, -16, 30] };
    }
  }
}
const noeud = (g: G, x: number, y: number, c: string, r = 1) => (fo(g, c, x, y, [x - 20 * r, y - 11 * r], [x - 20 * r, y + 11 * r]), fo(g, c, x, y, [x + 20 * r, y - 11 * r], [x + 20 * r, y + 11 * r]), ro(g, c, x, y, 6 * r));
/** Somebody, whole, feet on the ground at (x, y). `k` = 1: an ostrich is a bit over 300 tall. */
export function bete(g: G, id: Bete, porte: Porte, x: number, y: number, k: number, t: number, a: Allure = {}, tient?: (g: G) => void) {
  const c = CORPS[id], v = a.vers ?? 1, m = a.marche ?? 0, u = t * m * PI, pas = m ? sin(u) : 0, saut = m ? abs(cos(u)) * 7 : 0, plein = a.plein ?? 0, ivre = a.flou ? 0.05 * sin(t * 1.9 + id.length) : 0;
  g.save(), g.translate(x, y), g.scale(k * v, k);
  ro(g, "rgba(0,0,0,.3)", 0, 0, c.large * 0.9, 9);
  g.rotate(ivre), g.translate(0, -saut);
  const H = c.h, L = c.large * (1 + 0.34 * plein), ye = -34 - H, resp = 1.6 * sin(t * 2.2 + id.length);
  if (id === "paon") for (let i = 0; i < 9; i++) { const q = -PI / 2 + (i - 4) * 0.3 + 0.015 * sin(t * 2 + i), X = cos(q) * 158, Y = -84 + sin(q) * 150; li(g, "#0c5a54", 8, 0, -74, X, Y), ro(g, "#15937f", X, Y, 23, 29, q + PI / 2), ro(g, "#ffd166", X, Y, 14, 17, q + PI / 2), ro(g, "#1b3fa3", X, Y, 8, 10, q + PI / 2); }
  if (id === "escargot") ro(g, "#8a4b2d", -44, -72, 58), ro(g, "#b5673e", -44, -72, 44), ro(g, "#8a4b2d", -44, -72, 28), ro(g, "#d98a57", -44, -72, 14);
  if (id === "cameleon") { g.strokeStyle = c.ombre, (g.lineWidth = 15), (g.lineCap = "round"), g.beginPath(), g.moveTo(-26, -44), g.bezierCurveTo(-96, -30, -104, -96, -64, -92), g.stroke(); }
  // Legs, or what does for them.
  if (id !== "escargot") for (const q of [-1, 1]) { const d = q * pas * 17, X = q * L * 0.28; li(g, c.robe ? c.peau : INK, c.robe ? 11 : 15, X, -40, X + d, -8 - max(0, q * cos(u)) * (m ? 9 : 0)), bo(g, INK, X + d - 9, -13 - max(0, q * cos(u)) * (m ? 9 : 0), 29, 13, 6); }
  else fo(g, c.peau, -40, 0, [-44, -24, 0, -34], [40, -34, 56, 0]);
  // The arm behind.
  li(g, c.ombre, 13, -L * 0.42, ye + 24, -L * 0.56 - 8, ye + 58 + pas * 10);
  // Dress or tails.
  if (c.robe) fo(g, c.habit, -L * 0.36, ye, [0, ye - 14, L * 0.36, ye], [L * (0.44 + 0.3 * plein), ye + H * 0.4], [L * 0.95, -20, L * 0.92, -14], [0, 4, -L * 0.92, -14], [-L * 0.95, -20, -L * (0.44 + 0.3 * plein), ye + H * 0.4]), li(g, "rgba(255,255,255,.22)", 6, -L * 0.5, -26, L * 0.5, -26);
  else fo(g, c.habit, -L * 0.5, ye + 14, [-L * 0.46, ye - 8, 0, ye - 8], [L * 0.46, ye - 8, L * 0.5, ye + 14], [L * (0.62 + 0.2 * plein), -60, L * 0.5, -26], [0, -18, -L * 0.5, -26], [-L * (0.62 + 0.2 * plein), -60, -L * 0.5, ye + 14]), fo(g, c.col, -L * 0.2, ye - 5, [L * 0.2, ye - 5], [0, ye + 54 + resp]), ro(g, "rgba(255,255,255,.7)", 0, ye + 68, 3.5), ro(g, "rgba(255,255,255,.7)", 0, ye + 84, 3.5);
  // Neck, then the head.
  const Y = ye - c.cou - 30 + resp, X = c.cou > 80 ? 12 * sin(t * 1.3 + id.length) * 0.5 : 0;
  if (c.cou > 12) { li(g, c.peau, id === "elan" ? 42 : 27, 0, ye + 8, X, Y + 14); if (id === "girafe") for (let i = 0; i < 5; i++) ro(g, c.ombre, X * (i / 5) + (i % 2 ? 6 : -6), ye - 6 - i * 21, 8, 7); }
  if (c.robe) for (let i = -2; i <= 2; i++) ro(g, c.col, i * 9, ye + 6 + (4 - i * i) * 2.4, 5);
  else porte !== "echarpe" && noeud(g, 0, ye + 2, c.habit === "#8c1c3a" ? INK : "#c1121f", 0.8);
  g.save(), g.translate(X, Y), g.rotate((a.regarde ?? 0) * 0.05 + (a.flou ? 0.1 * sin(t * 1.4) : 0) + (a.parle ? 0.03 * sin(t * 9) : 0)), g.scale(0.52, 0.52);
  const la = visage(g, id, c, t, a);
  if (porte === "haut") { const [cx, cy, q] = la.chapeau; g.save(), g.translate(cx, cy), g.rotate(-0.08), g.scale(q, q), bo(g, "#171021", -44, -96, 88, 98, 8), bo(g, "#c1121f", -45, -26, 90, 18), ro(g, "#171021", 0, 0, 74, 13), bo(g, "rgba(255,255,255,.13)", -34, -90, 13, 62, 6), g.restore(); }
  if (porte === "monocle") { const [cx, cy, r] = la.oeil; g.strokeStyle = "#ffcf3f", (g.lineWidth = 7), disc(g, cx, cy, r), g.stroke(), (g.fillStyle = "rgba(210,240,255,.22)"), g.fill(), (g.lineWidth = 3), g.beginPath(), g.moveTo(cx + r * 0.8, cy + r * 0.6), g.quadraticCurveTo(cx + r + 26, cy + 70, cx + r + 4, cy + 130), g.stroke(); }
  g.restore();
  if (porte === "echarpe") bo(g, "#d7263d", X * 0.3 - 27, ye - 13, 54, 21, 10), g.save(), g.translate(13, ye + 2), g.rotate(0.12 + 0.1 * sin(t * 2 + 1) + pas * 0.14), bo(g, "#d7263d", -9, 0, 19, 56, 4), bo(g, "#fff1d6", -9, 34, 19, 7), g.restore();
  // The arm in front.
  const b = a.bras ?? 0, mx = L * 0.44 + 12 + b * 26, my = ye + 60 - pas * 10 - b * 34;
  if (a.menottes) li(g, "#c9d2dc", 6, -10, ye + 62, 14, ye + 62), li(g, c.ombre, 13, L * 0.42, ye + 24, 12, ye + 60), ro(g, c.peau, 12, ye + 60, 10), ro(g, c.peau, -12, ye + 60, 10);
  else { li(g, id === "corbeau" || id === "caille" ? c.ombre : c.robe ? c.peau : c.habit, 13, L * 0.42, ye + 24, mx, my), ro(g, id === "taupe" ? "#ff8fa8" : c.peau, mx, my, id === "taupe" ? 15 : 10); if (tient) g.save(), g.translate(mx + 8, my), tient(g), g.restore(); }
  // Had a few: it shows.
  if (a.flou) for (let i = 0; i < 3; i++) { const q = (t * 0.42 + i / 3) % 1; g.globalAlpha *= 0.8, a.flou === "verre" ? ((g.strokeStyle = "#fff1d6"), (g.lineWidth = 3), disc(g, X + 40 + i * 9 + 8 * sin(q * 9 + i), Y - 20 - q * 70, 4 + 6 * q), g.stroke()) : ro(g, `rgba(220,240,230,${0.34 * (1 - q)})`, X + 30 + i * 6 + 16 * sin(q * 5 + i), Y - 26 - q * 84, 9 + 24 * q); }
  g.restore();
}
/** Only the head and shoulders, in a round. */
export function buste(g: G, id: Bete, porte: Porte, x: number, y: number, r: number, t: number, a: Allure = {}, fond = "#3b2452") {
  const c = CORPS[id], k = r / 78;
  g.save(), disc(g, x, y, r), (g.fillStyle = fond), g.fill(), g.clip();
  bete(g, id, porte, x, y + (34 + c.h + c.cou + 30) * k + (porte === "haut" ? r * 0.2 : 0) + (id === "elan" ? r * 0.12 : 0), k, t, a);
  g.restore();
}
/** What each was carrying: a hundred from the middle to the edge. */
export function objet(g: G, id: Truc, x: number, y: number, r: number, t = 0, a = 0) {
  g.save(), g.translate(x, y), g.rotate(a), g.scale(r / 100, r / 100);
  const M = "#b9c3cf", N = "#7f8b99", J = "#ffcf3f";
  switch (id) {
    case "entonnoir": fo(g, M, -84, -64, [84, -64], [22, 22], [16, 90], [-16, 90], [-22, 22]), ro(g, N, 0, -64, 84, 19), ro(g, "#59636f", 0, -62, 68, 12), fo(g, "rgba(255,255,255,.35)", -58, -42, [-34, -42], [-10, 16], [-16, 16]); break;
    case "arrosoir": g.strokeStyle = "#2f7d5b", (g.lineWidth = 13), g.beginPath(), g.arc(-34, -26, 46, PI * 0.9, PI * 1.98), g.stroke(), fo(g, "#3fa57a", -66, -30, [34, -30], [42, 74], [-74, 74]), li(g, "#3fa57a", 19, 34, 42, 82, -34), ro(g, "#2f7d5b", 86, -42, 13, 28, 0.6), bo(g, "rgba(255,255,255,.25)", -54, -18, 14, 78, 7); break;
    case "louche": li(g, M, 14, 44, -92, 10, 32), ro(g, N, -12, 48, 58, 40), ro(g, M, -12, 38, 58, 26), ro(g, "#59636f", -12, 38, 44, 17); break;
    case "trompette": li(g, "#e6a91f", 15, -88, 6, 34, 6), fo(g, J, 24, 6, [56, -4, 88, -46], [88, 58], [56, 16, 24, 6]), ro(g, "#c78b10", 88, 6, 13, 52), (g.strokeStyle = "#e6a91f"), (g.lineWidth = 12), box(g, -46, 4, 62, 44, 20), g.stroke(); for (const q of [-1, 0, 1]) bo(g, "#fff1d6", q * 19 - 21, -24 + (q === Math.round(sin(t * 6)) ? 8 : 0), 11, 28, 4); bo(g, J, -98, -5, 15, 22, 5); break;
    case "perceuse": bo(g, "#e4572e", -66, -44, 104, 54, 18), fo(g, "#c0401d", -44, 4, [-4, 4], [-14, 74], [-58, 74]), bo(g, "#2b2b36", -64, 66, 58, 22, 6), bo(g, N, 38, -34, 24, 34, 5), li(g, M, 11, 62, -17, 98, -17), li(g, N, 4, 68, -22, 76, -12), li(g, N, 4, 82, -22, 90, -12), bo(g, "#2b2b36", -4, 10, 11, 21, 4); break;
    case "ventilateur": li(g, N, 11, 0, 28, 0, 82), ro(g, "#4d5866", 0, 86, 46, 12), ro(g, "rgba(190,220,240,.25)", 0, -20, 68); for (let i = 0; i < 4; i++) ro(g, "#7cc6e8", 32 * cos(t * 14 + i * 1.57), -20 + 32 * sin(t * 14 + i * 1.57), 31, 14, t * 14 + i * 1.57); g.strokeStyle = M, (g.lineWidth = 6), disc(g, 0, -20, 68), g.stroke(), disc(g, 0, -20, 42), g.lineWidth = 3, g.stroke(), ro(g, "#4d5866", 0, -20, 12); break;
    case "paille": li(g, "#fff1d6", 17, -44, 92, 14, -34, 72, -58); for (let i = 0; i < 6; i++) li(g, "#ff3f63", 6, -46 + i * 10 - 5, 82 - i * 21, -30 + i * 10 - 5, 78 - i * 21); li(g, "#ff3f63", 5, 30, -52, 38, -33), li(g, "#ff3f63", 5, 50, -59, 57, -42); break;
    case "pistolet": fo(g, "#22b8cf", -88, -36, [70, -36], [70, 0], [-14, 6], [-26, 66], [-68, 66], [-56, 2], [-88, -2]), bo(g, "#ff922b", 70, -30, 25, 20, 5), ro(g, "rgba(255,255,255,.5)", -18, -56, 38, 22), bo(g, "#ff922b", -30, -42, 25, 12, 4), li(g, "#0b7285", 6, -12, 8, -18, 28); break;
    case "tuyau": for (let i = 0; i < 4; i++) (g.strokeStyle = i % 2 ? "#4caf50" : "#66bb6a"), (g.lineWidth = 13), disc(g, -8, 14 + i * 3, 70 - i * 15, 56 - i * 12), g.stroke(); li(g, "#4caf50", 13, 58, -8, 80, -62), bo(g, J, 68, -92, 25, 34, 5); break;
    case "poire": ro(g, "#e03131", 0, -46, 42, 46), bo(g, "#c92a2a", -14, -8, 28, 15, 4), fo(g, "rgba(210,235,250,.85)", -15, 6, [15, 6], [11, 68], [4, 96], [-4, 96], [-11, 68]), bo(g, "rgba(180,90,30,.8)", -9, 46, 18, 24, 4), ro(g, "rgba(255,255,255,.4)", -15, -62, 9, 15, 0.4); break;
    case "aspirateur": ro(g, "#d6336c", -30, 32, 58, 42), ro(g, "#a61e4d", -30, 20, 40, 21), ro(g, INK, -66, 72, 17), ro(g, INK, 8, 72, 17), (g.strokeStyle = "#495057"), (g.lineWidth = 13), (g.lineCap = "round"), g.beginPath(), g.moveTo(16, 18), g.bezierCurveTo(56, -14, 6, -82, 56, -78), g.stroke(), li(g, M, 11, 56, -78, 74, 62), bo(g, "#343a40", 48, 60, 50, 16, 6); break;
    case "seche": ro(g, "#845ef7", -22, -28, 50, 38), fo(g, "#845ef7", 6, -58, [66, -48], [66, -10], [6, 4]), bo(g, "#343a40", 64, -54, 15, 48, 5), fo(g, "#7048e8", -44, 0, [-8, 2], [-2, 74], [-36, 74]), ro(g, "#5f3dc4", -30, -28, 20), li(g, INK, 6, -19, 74, -26, 96); break;
    case "casque": ro(g, "#f08c00", 0, -4, 80, 76), fo(g, "#f08c00", -80, 0, [80, 0], [70, 66, 44, 70], [-44, 70], [-70, 66, -80, 0]), fo(g, "#22303f", -56, -20, [0, -46, 64, -20], [68, 14, 50, 26], [0, 34, -50, 26], [-64, 10, -56, -20]), fo(g, "rgba(255,255,255,.3)", -42, -18, [-14, -29], [-26, 22], [-44, 16]), bo(g, "#fff1d6", -8, -80, 16, 40, 5); break;
    case "eponge": bo(g, "#ffd43b", -78, -38, 156, 62, 16), bo(g, "#2f9e44", -78, 14, 156, 26, 8); for (const [q, w, s] of [[-50, -18, 9], [-20, 0, 6], [10, -20, 8], [40, -4, 10], [58, -24, 5], [-62, 2, 5]]) ro(g, "#e0a800", q, w, s, s * 0.8); for (const q of [0, 1]) { const w = (t * 0.7 + q * 0.5) % 1; ro(g, `rgba(120,200,255,${1 - w})`, -34 + q * 62, 48 + w * 40, 6, 9); } break;
    case "botte": fo(g, "#7a4a2b", -50, -88, [18, -88], [20, 14], [80, 28, 80, 64], [-52, 64]), bo(g, "#3e2414", -56, 60, 140, 18, 6), bo(g, "#5e3720", -56, -92, 80, 20, 8), li(g, "#5e3720", 5, 18, -34, -12, -34), li(g, "#5e3720", 5, 18, -10, -12, -10), ro(g, "rgba(255,255,255,.22)", 48, 38, 17, 8, 0.4); break;
    case "chaussette": fo(g, "#f783ac", -34, -90, [30, -90], [28, 8], [80, 34, 70, 66], [44, 92, -10, 66], [-46, 46, -36, 0]), bo(g, "#fff1d6", -40, -94, 76, 22, 8), li(g, "#c2255c", 11, -34, -44, 28, -44), li(g, "#c2255c", 11, -34, -16, 28, -16), ro(g, "#c2255c", 56, 60, 20, 22, 0.5), ro(g, "#3b2452", 8, 50, 10, 8); break;
    case "cornemuse": for (const q of [0, 1, 2]) li(g, "#3e2414", 9, -18 + q * 20, -20, -46 + q * 34, -92), ro(g, "#fff1d6", -46 + q * 34, -92, 8); ro(g, "#2b8a3e", 0, 16, 72, 47, -0.2), li(g, "#c92a2a", 7, -58, 10, 60, -8), li(g, "#c92a2a", 7, -48, 38, 58, 22), li(g, J, 4, -20, -28, -8, 60), li(g, J, 4, 22, -30, 34, 50), li(g, "#3e2414", 11, 34, 48, 66, 94), li(g, "#3e2414", 9, -62, -8, -92, -40); break;
    default: { const q = 0.5 + 0.5 * sin(t * 5); g.save(), g.translate(-84, 0); for (const s of [-1, 1]) g.save(), g.rotate(s * (0.16 + 0.2 * q)), fo(g, "#8a5a2b", 56, s * -8, [94, s * 34, 150, s * 26], [178, s * 4, 150, s * -8]), g.restore(); fo(g, "#c0813f", 40, 0, [100, -46 - 26 * q, 146, -22 - 16 * q], [146, 22 + 16 * q], [100, 46 + 26 * q, 40, 0]), li(g, "#5a3516", 5, 74, -20, 74, 20), li(g, "#5a3516", 5, 106, -28, 106, 28), li(g, N, 14, 4, 0, 42, 0), g.restore(); }
  }
  g.restore(), void TAU, void clamp, void min;
}
