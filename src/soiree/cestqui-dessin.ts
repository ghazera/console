// The faces on the wall: photographs of people who had not planned on it.
import { a as aDe, planche, TRAITS, type Perso, type Trait } from "./cestqui";
import { back, box, cos, disc, floor, min, PI, sin, TAU, write, type G } from "./pinceau";
import type { Mode } from "./textes";
import { pave, rond, toileDe } from "./traits";

/** One photograph, at its own size. */
export const L = 200, H = 262;
const NOIR = "#24101f";
const mele = (x: string, y: string, k: number) => {
  const n = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(n(x, i) + (n(y, i) - n(x, i)) * k).toString(16).padStart(2, "0")).join("")}`;
};
const PEAUX = ["#f7d9c0", "#f0c39f", "#e3a87e", "#cb8659", "#a7673f", "#8a5434", "#6e432a", "#f4cbb0"], POILS = ["#2a1a18", "#4b2c1c", "#7a4424", "#b26a2c", "#d9a648", "#c9c2bd", "#efe9e2", "#a8361e", "#3a3034"];
const TISSUS = ["#3f6b8f", "#a8433a", "#4a7a52", "#c98a2c", "#6a4a86", "#2f3a4a", "#d8cbb5", "#b0597a", "#2f7f7a", "#8a5a3a"];
const OUTRE = [["#c9342b", "#f3c63d"], ["#2f6fb0", "#f4ead2"], ["#e0567f", "#ffe9ef"], ["#2f8f6a", "#f6e27a"], ["#6b3fa0", "#f2b7d8"], ["#e67f2a", "#2b1a2a"]];
const de = <T,>(l: readonly T[], v: number) => l[min(l.length - 1, floor(v * l.length))];
/** Fills, then goes round it once with a pen. */
const peint = (g: G, c: string | CanvasGradient, bord: string | null = NOIR, w = 2.6) => {
  (g.fillStyle = c), g.fill();
  if (bord) (g.strokeStyle = bord), (g.lineWidth = w), (g.lineJoin = g.lineCap = "round"), g.stroke();
};
const courbe = (g: G, c: string, w: number, ...p: number[]) => {
  (g.strokeStyle = c), (g.lineWidth = w), (g.lineCap = g.lineJoin = "round"), g.beginPath(), g.moveTo(p[0], p[1]);
  for (let i = 2; i + 3 < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]);
  g.stroke();
};
/** What a face is made of, once and for all. Everything is counted from between the eyes. */
interface Visage { w: number; j: number; bas: number; peau: string; ombre: string; clair: string; poil: string; gris: number }
const visage = (p: Perso): Visage => {
  const { v } = p, peau = de(PEAUX, v[0]), vieux = v[12], brun = PEAUX.indexOf(peau) >= 3 && PEAUX.indexOf(peau) < 7, poil = vieux > 0.72 ? de(["#c9c2bd", "#efe9e2", "#a8a2a4"], v[1]) : de(PEAUX.indexOf(peau) > 3 && brun ? ["#1c1114", "#2a1716", "#3a201a"] : brun ? POILS.slice(0, 3) : POILS, v[1]);
  return { w: 41 + 10 * v[2], j: 24 + 17 * v[3], bas: 54 + 12 * v[4], peau, ombre: mele(peau, "#5a1f3a", 0.3), clair: mele(peau, "#fff4e0", 0.45), poil, gris: vieux };
};
const crane = (g: G, f: Visage, k = 0) => {
  const { w, j, bas } = f;
  g.beginPath(), g.moveTo(0, -56 - k), g.bezierCurveTo(w * 0.86, -56 - k, w + k, -30, w + k, -2), g.bezierCurveTo(w + k, 22, j + 9 + k, bas - 10, j * 0.62 + k, bas + k), g.quadraticCurveTo(0, bas + 7 + k * 1.4, -j * 0.62 - k, bas + k), g.bezierCurveTo(-j - 9 - k, bas - 10, -w - k, 22, -w - k, -2), g.bezierCurveTo(-w - k, -30, -w * 0.86, -56 - k, 0, -56 - k), g.closePath();
};
// --- Hair ----------------------------------------------------------------------------------------------
type Coupe = "court" | "carre" | "long" | "boucle" | "banane" | "frange" | "chignon" | "raie" | "mulet" | "brosse";
const COUPES: Coupe[] = ["court", "carre", "long", "boucle", "banane", "frange", "chignon", "raie", "mulet", "brosse"];
const meches = (g: G, c: string, l: number[][], w = 1.6) => l.forEach((p) => courbe(g, c, w, ...p));
function derriere(g: G, f: Visage, c: Coupe) {
  const { w, poil } = f, s = mele(poil, NOIR, 0.32);
  g.beginPath();
  if (c === "long") g.moveTo(-w - 8, -14), g.bezierCurveTo(-w - 26, 34, -w - 12, 66, -w - 20, 96), g.quadraticCurveTo(0, 116, w + 20, 96), g.bezierCurveTo(w + 12, 66, w + 26, 34, w + 8, -14), g.quadraticCurveTo(0, -70, -w - 8, -14);
  else if (c === "carre" || c === "frange") g.moveTo(-w - 8, -14), g.bezierCurveTo(-w - 22, 14, -w - 20, 38, -w - 13, 52), g.quadraticCurveTo(-w + 4, 58, -w + 12, 40), g.lineTo(w - 12, 40), g.quadraticCurveTo(w - 4, 58, w + 13, 52), g.bezierCurveTo(w + 20, 38, w + 22, 14, w + 8, -14), g.quadraticCurveTo(0, -72, -w - 8, -14);
  else if (c === "mulet") g.moveTo(-w - 2, 0), g.bezierCurveTo(-w - 12, 34, -w - 14, 62, -w - 4, 84), g.lineTo(-w + 22, 66), g.lineTo(w - 22, 66), g.lineTo(w + 4, 84), g.bezierCurveTo(w + 14, 62, w + 12, 34, w + 2, 0);
  else if (c === "chignon") return disc(g, 0, -72, 21, 18), peint(g, poil, s), meches(g, s, [[-12, -74, 0, -86, 12, -74], [-9, -66, 0, -76, 10, -66]]);
  else if (c === "boucle") { for (let i = 0; i < 13; i++) { const q = PI + (i / 12) * PI; disc(g, cos(q) * (w + 9), -10 + sin(q) * 46 + (i === 0 || i === 12 ? 16 : 0), 17), peint(g, poil, s, 2.2); } return; }
  else return;
  g.closePath(), peint(g, mele(poil, NOIR, 0.18), s);
}
function devant(g: G, f: Visage, c: Coupe, v: number) {
  const { w, poil } = f, s = mele(poil, NOIR, 0.38), h = mele(poil, "#fff4e0", 0.28), W = w + 3;
  g.beginPath();
  if (c === "frange") g.moveTo(-W, 2), g.bezierCurveTo(-W - 4, -40, -30, -68, 0, -68), g.bezierCurveTo(30, -68, W + 4, -40, W, 2), g.lineTo(W - 7, -16), g.quadraticCurveTo(0, -30, -W + 7, -16);
  else if (c === "banane") g.moveTo(-W, -4), g.bezierCurveTo(-W - 2, -40, -44, -58, -26, -62), g.bezierCurveTo(-10, -98, 62, -92, 44, -58), g.bezierCurveTo(W + 2, -48, W + 2, -28, W, -4), g.lineTo(w - 6, -24), g.bezierCurveTo(24, -40, -10, -34, -w + 6, -26);
  else if (c === "raie") g.moveTo(-W, 4), g.bezierCurveTo(-W - 6, -42, -30, -68, -6, -66), g.bezierCurveTo(34, -72, W + 6, -44, W, 4), g.lineTo(w - 5, -20), g.quadraticCurveTo(12, -30, -16, -56), g.quadraticCurveTo(-26, -34, -w + 5, -22);
  else if (c === "boucle") { for (let i = 0; i < 7; i++) disc(g, -36 + i * 12, -50 + 5 * sin(i * 2.4 + v * 6) + (i - 3) * (i - 3) * 1.6, 13), peint(g, poil, s, 2.2); meches(g, h, [[-30, -54, -24, -62, -18, -54], [2, -58, 8, -66, 14, -58]], 2); return; }
  else if (c === "brosse") { g.moveTo(-W, -8), g.lineTo(-W - 1, -44); for (let i = 0; i <= 10; i++) g.lineTo(-w + (i * w) / 5, -70 - 5 * (i % 2)); g.lineTo(W + 1, -44), g.lineTo(W, -8), g.lineTo(w - 7, -34), g.quadraticCurveTo(0, -42, -w + 7, -34); }
  else if (c === "chignon") g.moveTo(-W, 0), g.bezierCurveTo(-W - 3, -38, -30, -64, 0, -64), g.bezierCurveTo(30, -64, W + 3, -38, W, 0), g.lineTo(w - 4, -22), g.bezierCurveTo(20, -48, -20, -48, -w + 4, -22);
  else g.moveTo(-W, 0), g.bezierCurveTo(-W - 4, -42, -34, -66, -4, -66), g.bezierCurveTo(28, -68, W + 6, -46, W, 0), g.lineTo(w - 5, -24), g.quadraticCurveTo(22, -30, 12, -42), g.quadraticCurveTo(-8, -24, -w + 5, -24);
  g.closePath(), peint(g, poil, s);
  if (c === "banane") meches(g, h, [[-16, -66, 14, -88, 36, -70], [-20, -54, 10, -66, 40, -54]], 2.4);
  else if (c === "brosse") meches(g, h, [[-24, -52, -24, -58, -23, -64], [0, -54, 0, -60, 1, -66], [22, -52, 22, -58, 23, -64]], 2);
  else meches(g, h, [[-w + 8, -34, -22, -56, 2, -59], [-w + 14, -28, -16, -46, 6, -52]], 2.2);
}
// --- What can be asked --------------------------------------------------------------------------------
export type Chapeau = "melon" | "bob" | "casserole" | "cone" | "toque" | "beret" | "forme" | "bonnet" | "canotier" | "casquette" | "couronne" | "passoire";
const CHAPEAUX: Chapeau[] = ["melon", "bob", "casserole", "cone", "toque", "beret", "forme", "bonnet", "canotier", "casquette", "couronne", "passoire"];
export function chapeau24(g: G, k: Chapeau, w: number, c: readonly string[]) {
  const s = mele(c[0], NOIR, 0.45), W = w + 5, fer = "#9aa3ad", fers = "#4a505c";
  const lueur = (x: number, y: number, a: number, b: number, t = 0) => ((g.fillStyle = "rgba(255,255,255,.28)"), disc(g, x, y, a, b, t), g.fill());
  if (k === "melon" || k === "forme" || k === "canotier") {
    const h = k === "forme" ? 58 : k === "canotier" ? 28 : 42, f = k === "canotier" ? "#e8c878" : k === "forme" ? "#2c2733" : "#3b2b2e", b = mele(f, NOIR, 0.5);
    g.beginPath();
    if (k === "melon") g.moveTo(-W + 6, -34), g.bezierCurveTo(-W + 4, -34 - h * 1.28, W - 4, -34 - h * 1.28, W - 6, -34);
    else g.moveTo(-W + 10, -34), g.lineTo(-W + (k === "forme" ? 5 : 11), -34 - h), g.quadraticCurveTo(0, -40 - h, W - (k === "forme" ? 5 : 11), -34 - h), g.lineTo(W - 10, -34);
    g.closePath(), peint(g, f, b), lueur(-w * 0.42, -40 - h * 0.5, 5, h * 0.3, 0.12);
    g.save(), g.beginPath(), g.rect(-W, -50, W * 2, 13), g.clip(), g.beginPath(), g.moveTo(-W + 6, -30), g.lineTo(-W + 7, -52), g.quadraticCurveTo(0, -46, W - 7, -52), g.lineTo(W - 6, -30), peint(g, c[0], null), g.restore();
    disc(g, 0, -34, W + 15, 8.5), peint(g, f, b);
  } else if (k === "bob") {
    g.beginPath(), g.moveTo(-W + 8, -40), g.quadraticCurveTo(-W + 10, -76, -22, -78), g.lineTo(22, -78), g.quadraticCurveTo(W - 10, -76, W - 8, -40), g.closePath(), peint(g, c[0], s);
    g.beginPath(), g.moveTo(-W + 7, -48), g.quadraticCurveTo(0, -38, W - 7, -48), g.quadraticCurveTo(W + 8, -34, W + 12, -20), g.quadraticCurveTo(0, -38, -W - 12, -20), g.quadraticCurveTo(-W - 8, -34, -W + 7, -48), g.closePath(), peint(g, mele(c[0], "#ffffff", 0.16), s);
    [[-20, -62], [4, -66], [24, -58]].forEach(([x, y]) => rond(g, c[1], x, y, 5));
  } else if (k === "casserole" || k === "passoire") {
    g.beginPath();
    if (k === "casserole") g.moveTo(-W + 2, -34), g.lineTo(-W + 5, -78), g.quadraticCurveTo(0, -84, W - 5, -78), g.lineTo(W - 2, -34), g.quadraticCurveTo(0, -26, -W + 2, -34);
    else g.moveTo(-W, -36), g.bezierCurveTo(-W + 2, -92, W - 2, -92, W, -36), g.quadraticCurveTo(0, -28, -W, -36);
    g.closePath(), peint(g, fer, fers), lueur(-w * 0.45, -56, 5, 15, 0.1);
    if (k === "passoire") for (let r = 0; r < 3; r++) for (let i = -3 + (r > 1 ? 1 : 0); i <= 3 - (r > 1 ? 1 : 0); i++) rond(g, "#3a3f4a", i * 11.5, -46 - r * 11 + i * i * 0.5, 2.5);
    courbe(g, "#d4dae0", 3, -W + 5, -39, 0, -31, W - 5, -39);
    if (k === "casserole") pave(g, "#2b1a1c", W - 4, -66, 38, 10, 5), rond(g, fer, W + 28, -61, 2);
    else [-1, 1].forEach((i) => ((g.strokeStyle = fers), (g.lineWidth = 5), g.beginPath(), g.arc(i * (W + 5), -42, 7, 0, TAU), g.stroke()));
  } else if (k === "cone") {
    g.beginPath(), g.moveTo(-W + 9, -36), g.lineTo(-7, -98), g.quadraticCurveTo(0, -102, 7, -98), g.lineTo(W - 9, -36), g.closePath(), peint(g, "#f06a24", "#7c2a10");
    g.save(), g.clip(), (g.fillStyle = "#fbf3e6"), g.fillRect(-60, -62, 120, 12), g.fillRect(-60, -86, 120, 9), (g.fillStyle = "rgba(60,10,0,.16)"), g.fillRect(9, -110, 60, 90), g.restore();
    g.beginPath(), box(g, -W - 5, -41, W * 2 + 10, 12, 4), peint(g, "#f06a24", "#7c2a10");
  } else if (k === "toque") {
    g.beginPath(), g.moveTo(-W + 9, -50), g.bezierCurveTo(-W - 18, -56, -W - 8, -96, -24, -88), g.bezierCurveTo(-14, -106, 14, -106, 24, -88), g.bezierCurveTo(W + 8, -96, W + 18, -56, W - 9, -50), g.closePath(), peint(g, "#fbf6ee", "#8f8494");
    meches(g, "#cfc6d2", [[-20, -56, -26, -72, -20, -82], [4, -56, 2, -76, 6, -88], [24, -56, 28, -70, 24, -80]], 2);
    g.beginPath(), g.moveTo(-W + 8, -54), g.quadraticCurveTo(0, -46, W - 8, -54), g.lineTo(W - 6, -33), g.quadraticCurveTo(0, -26, -W + 6, -33), g.closePath(), peint(g, "#fffaf2", "#8f8494");
  } else if (k === "beret") {
    g.beginPath(), g.moveTo(-W + 4, -38), g.bezierCurveTo(-W - 22, -58, -30, -78, 6, -72), g.bezierCurveTo(W + 12, -70, W + 26, -46, W - 2, -36), g.quadraticCurveTo(0, -48, -W + 4, -38), g.closePath(), peint(g, c[0], s), courbe(g, s, 5, 4, -71, 4, -78, 8, -81), courbe(g, mele(c[0], "#ffffff", 0.35), 3, -34, -58, -14, -68, 8, -66);
  } else if (k === "bonnet") {
    disc(g, 0, -90, 11), peint(g, c[1], s), g.beginPath(), g.moveTo(-W + 3, -36), g.bezierCurveTo(-W + 2, -92, W - 2, -92, W - 3, -36), g.closePath(), peint(g, c[0], s);
    g.save(), g.clip(), (g.strokeStyle = c[1]), (g.lineWidth = 7), g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(-W + (i * W) / 6, -62 + (i % 2) * 8); g.stroke(), g.restore();
    box(g, -W, -46, W * 2, 16, 7), peint(g, mele(c[0], "#ffffff", 0.18), s); for (let i = -4; i <= 4; i++) courbe(g, s, 1.4, i * 10, -43, i * 10, -38, i * 10, -33);
  } else if (k === "casquette") {
    g.beginPath(), g.moveTo(-W + 3, -34), g.bezierCurveTo(-W + 4, -84, W - 4, -84, W - 3, -34), g.quadraticCurveTo(0, -44, -W + 3, -34), g.closePath(), peint(g, c[0], s), disc(g, 0, -56, 12), peint(g, c[1], s, 2), courbe(g, s, 1.5, -16, -72, -20, -56, -18, -42), courbe(g, s, 1.5, 16, -72, 20, -56, 18, -42);
    g.beginPath(), g.moveTo(-W + 5, -36), g.quadraticCurveTo(0, -48, W - 5, -36), g.quadraticCurveTo(W + 2, -22, W - 6, -22), g.quadraticCurveTo(0, -32, -W + 6, -22), g.quadraticCurveTo(-W - 2, -22, -W + 5, -36), g.closePath(), peint(g, mele(c[0], NOIR, 0.25), s);
  } else {
    g.beginPath(), g.moveTo(-W + 8, -36), g.lineTo(-W + 1, -78), g.lineTo(-20, -58), g.lineTo(0, -88), g.lineTo(20, -58), g.lineTo(W - 1, -78), g.lineTo(W - 8, -36), g.quadraticCurveTo(0, -28, -W + 8, -36), g.closePath(), peint(g, "#f3c23c", "#7c4c10");
    [[-W + 1, -80], [0, -91], [W - 1, -80]].forEach(([x, y], i) => (disc(g, x, y, 5.5), peint(g, i === 1 ? "#5cc9ff" : "#ff5d8f", "#7c4c10", 2))), courbe(g, "#fff0b0", 3, -W + 14, -44, 0, -36, W - 14, -44);
  }
}
const rouleaux = (g: G, f: Visage, c: readonly string[]) => {
  const { w } = f;
  g.beginPath(), g.moveTo(-w - 2, -8), g.bezierCurveTo(-w - 4, -44, -32, -64, 0, -64), g.bezierCurveTo(32, -64, w + 4, -44, w + 2, -8), g.lineTo(w - 5, -26), g.quadraticCurveTo(0, -48, -w + 5, -26), g.closePath(), peint(g, f.poil, mele(f.poil, NOIR, 0.4));
  [[-w - 7, -10, 1.45, 24], [w + 7, -10, -1.45, 24], [-w * 0.72, -48, 0.75, 27], [w * 0.72, -48, -0.75, 27], [0, -66, 0, 32], [0, -47, 0, 27]].forEach(([x, y, r, l]) => {
    g.save(), g.translate(x, y), g.rotate(r), box(g, -l / 2, -9, l, 18, 8), peint(g, c[0], mele(c[0], NOIR, 0.5), 2.3), (g.fillStyle = f.poil), box(g, -l / 2 + 5, -9.5, l - 10, 19, 5), g.fill();
    for (let i = -1; i <= 1; i++) courbe(g, mele(f.poil, "#fff4e0", 0.3), 1.5, i * 5, -8, i * 5 + 2, 0, i * 5, 8);
    pave(g, "rgba(255,255,255,.5)", -l / 2 + 1, -5, 3, 8, 1.5), g.restore();
  });
};
const monture = (g: G, k: number, c: string) => {
  const s = mele(c, NOIR, 0.25), t = floor(k * 4), un = (i: number) => {
    g.beginPath();
    if (t === 0) disc(g, i * 20, -3, 18);
    else if (t === 1) box(g, i * 20 - 18, -17, 36, 28, 7);
    else if (t === 2) g.moveTo(i * 2.5, -9), g.quadraticCurveTo(i * 24, -20, i * 45, -23), g.quadraticCurveTo(i * 42, 13, i * 20, 14), g.quadraticCurveTo(i * 3, 12, i * 2.5, -9), g.closePath();
    else g.moveTo(i * 3, -15), g.lineTo(i * 39, -15), g.quadraticCurveTo(i * 40, 16, i * 21, 17), g.quadraticCurveTo(i * 4, 14, i * 3, -15), g.closePath();
  };
  for (const i of [-1, 1]) un(i), (g.fillStyle = "rgba(214,238,255,.26)"), g.fill(), (g.strokeStyle = s), (g.lineWidth = 6.6), g.stroke(), (g.strokeStyle = c), (g.lineWidth = 3.6), g.stroke(), courbe(g, "rgba(255,255,255,.75)", 2.6, i * 20 - 9, -8, i * 20 - 8, -11, i * 20 - 3, -12), courbe(g, s, 4, i * 38, -8, i * 44, -10, i * 48, -8);
  courbe(g, s, 5, -3, -5, 0, -9, 3, -5);
};
const moustache = (g: G, k: number, c: string) => {
  const s = mele(c, NOIR, 0.4), t = floor(k * 4);
  g.beginPath();
  if (t === 0) for (const i of [-1, 1]) g.moveTo(0, 21), g.bezierCurveTo(i * 14, 15, i * 22, 26, i * 33, 14), g.bezierCurveTo(i * 34, 33, i * 14, 37, 0, 27), g.closePath();
  else if (t === 1) g.moveTo(-24, 33), g.quadraticCurveTo(-20, 18, 0, 19), g.quadraticCurveTo(20, 18, 24, 33), g.quadraticCurveTo(12, 28, 0, 30), g.quadraticCurveTo(-12, 28, -24, 33), g.closePath();
  else if (t === 2) for (const i of [-1, 1]) g.moveTo(0, 20), g.bezierCurveTo(i * 16, 17, i * 25, 24, i * 26, 48), g.lineTo(i * 18, 50), g.bezierCurveTo(i * 19, 34, i * 12, 30, 0, 29), g.closePath();
  else for (const i of [-1, 1]) g.moveTo(0, 23), g.bezierCurveTo(i * 12, 18, i * 20, 27, i * 32, 22), g.bezierCurveTo(i * 40, 18, i * 40, 8, i * 32, 9), g.bezierCurveTo(i * 38, 4, i * 48, 16, i * 38, 25), g.bezierCurveTo(i * 28, 34, i * 12, 32, 0, 28), g.closePath();
  peint(g, c, s, 2.2), meches(g, mele(c, "#fff4e0", 0.3), [[-20, 27, -12, 21, -4, 23], [20, 27, 12, 21, 4, 23]], 1.6);
};
const barbe = (g: G, f: Visage) => {
  const { w, j, bas, poil } = f, s = mele(poil, NOIR, 0.4);
  g.beginPath(), g.moveTo(-w - 1, 2), g.bezierCurveTo(-w - 1, 30, -j - 13, bas + 2, -j * 0.62, bas + 12), g.quadraticCurveTo(0, bas + 22, j * 0.62, bas + 12), g.bezierCurveTo(j + 13, bas + 2, w + 1, 30, w + 1, 2), g.bezierCurveTo(w - 6, 20, w - 8, 28, 26, 32), g.bezierCurveTo(24, 50, 12, 53, 0, 53), g.bezierCurveTo(-12, 53, -24, 50, -26, 32), g.bezierCurveTo(-w + 8, 28, -w + 6, 20, -w - 1, 2), g.closePath(), peint(g, poil, s);
  const h = mele(poil, "#fff4e0", 0.26);
  meches(g, h, [[-w + 6, 26, -w + 8, 36, -j - 2, 46], [w - 6, 26, w - 8, 36, j + 2, 46], [-12, bas - 1, -10, bas + 6, -6, bas + 10], [8, bas - 1, 9, bas + 6, 6, bas + 11], [-24, 44, -22, 52, -18, bas + 3], [24, 44, 22, 52, 18, bas + 3]], 1.8);
};
const anneaux = (g: G, w: number, k: number) => [-1, 1].forEach((i) => {
  const x = i * (w + 9);
  if (k < 0.55) (g.strokeStyle = "#8a5a10"), (g.lineWidth = 6.6), disc(g, x, 32, 11.5), g.stroke(), (g.strokeStyle = "#ffd34a"), (g.lineWidth = 4), disc(g, x, 32, 11.5), g.stroke(), rond(g, "#fff6d0", x - 7, 24, 2);
  else courbe(g, "#8a5a10", 3, x, 18, x, 24, x, 28), g.beginPath(), g.moveTo(x, 24), g.lineTo(x + 9, 36), g.lineTo(x, 50), g.lineTo(x - 9, 36), g.closePath(), peint(g, k < 0.78 ? "#3fd0a0" : "#ff5d8f", "#4a2a10", 2.2), rond(g, "rgba(255,255,255,.75)", x - 3, 34, 2.2);
});
const bleu = (g: G, i: number) => {
  const l = g.createRadialGradient(i * 20, 1, 5, i * 20, 1, 21);
  l.addColorStop(0, "rgba(62,14,78,.96)"), l.addColorStop(0.5, "rgba(142,44,150,.9)"), l.addColorStop(0.78, "rgba(196,172,64,.62)"), l.addColorStop(1, "rgba(196,180,70,0)");
  (g.fillStyle = l), disc(g, i * 20, 1, 21, 19), g.fill();
};
const sparadrap = (g: G) => [-0.32, 0.42].forEach((r, i) => {
  g.save(), g.translate(0, 9), g.rotate(r), box(g, -21, -6.5, 42, 13, 6), peint(g, "#f4cf9a", "#8a5a3a", 2), pave(g, "#fff3dc", -7, -5, 14, 10, 2);
  if (i) [[-3, -2], [3, -2], [-3, 2], [3, 2]].forEach(([x, y]) => rond(g, "#c99a66", x, y, 0.9));
  g.restore();
});
/** A straw, a joint, a lollipop: according to the evening. */
const bec = (g: G, mode: Mode, c: readonly string[]) => {
  g.save(), g.translate(11, 41), g.rotate(mode === "nuage" ? 0.2 : 0.32);
  if (mode === "nuage") {
    g.beginPath(), g.moveTo(0, -3), g.lineTo(42, -5.5), g.lineTo(42, 5.5), g.lineTo(0, 3), g.closePath(), peint(g, "#fbf4e4", "#8a7a5a", 2), pave(g, "#d9b77a", 0, -3, 11, 6, 1), disc(g, 43, 0, 4.5, 5.6), peint(g, "#ff7a2a", "#7a2410", 2), rond(g, "#ffe08a", 43, -1, 2);
    g.globalAlpha = 0.5, courbe(g, "#efe9f4", 4, 47, -6, 60, -20, 48, -32, 38, -44, 52, -58), (g.globalAlpha = 1);
  } else if (mode === "eau") courbe(g, "#fbf4e4", 4, 0, 0, 14, 0, 26, 0), disc(g, 33, 0, 12), peint(g, c[0], mele(c[0], NOIR, 0.5), 2.2), courbe(g, "rgba(255,255,255,.8)", 2.4, 27, -3, 33, -9, 38, -3, 38, 4, 32, 4);
  else {
    courbe(g, mele(c[0], NOIR, 0.5), 8.6, 0, 0, 14, 0, 26, 0, 32, 0, 36, -20), courbe(g, "#fffaf2", 5.4, 0, 0, 14, 0, 26, 0, 32, 0, 36, -20);
    [4, 12, 20].forEach((x) => courbe(g, c[0], 3.4, x, -2, x + 1, 0, x + 2, 2)), courbe(g, c[0], 3.4, 31, -8, 33, -8, 35, -7), courbe(g, c[0], 3.4, 33, -15, 35, -15, 37, -14);
  }
  g.restore();
};
export type Bete = "pigeon" | "homard" | "chat" | "escargot" | "poule" | "rat";
const BETES: Bete[] = ["pigeon", "homard", "chat", "escargot", "poule", "rat"];
/** About sixty wide, standing on 0. */
export function bete24(g: G, k: Bete) {
  const oeil = (x: number, y: number, r = 3.4) => (rond(g, "#fff", x, y, r + 1.4), rond(g, NOIR, x + 0.6, y + 0.4, r - 0.8));
  if (k === "pigeon" || k === "poule") {
    const c = k === "pigeon" ? "#8d97a8" : "#f6efe2", s = k === "pigeon" ? "#454c5c" : "#8a7a6c";
    courbe(g, "#e08a3a", 3, -4, -8, -5, -2, -8, 0), courbe(g, "#e08a3a", 3, 6, -8, 6, -2, 3, 0);
    g.beginPath(), g.moveTo(-15, -52), g.bezierCurveTo(-30, -52, -26, -34, -24, -26), g.bezierCurveTo(-24, -6, 10, -2, 20, -16), g.lineTo(34, k === "poule" ? -38 : -18), g.lineTo(20, -30), g.bezierCurveTo(8, -36, -2, -34, -3, -42), g.bezierCurveTo(-3, -50, -8, -53, -15, -52), g.closePath(), peint(g, c, s, 2.4);
    g.beginPath(), g.moveTo(-8, -24), g.quadraticCurveTo(8, -32, 22, -20), g.quadraticCurveTo(6, -10, -8, -24), g.closePath(), peint(g, mele(c, NOIR, k === "pigeon" ? 0.3 : 0.1), s, 1.8);
    if (k === "pigeon") g.save(), (g.globalAlpha = 0.7), rond(g, "#4fae8a", -13, -36, 9, 5, 0.4), g.restore(); else [[-20, -54], [-14, -58], [-8, -54]].forEach(([x, y]) => rond(g, "#e0342f", x, y, 5)), rond(g, "#e0342f", -25, -38, 3.6, 5);
    g.beginPath(), g.moveTo(-25, -46), g.lineTo(-37, -42), g.lineTo(-25, -40), g.closePath(), peint(g, "#e8a23a", s, 1.8), oeil(-17, -45);
  } else if (k === "homard") {
    const c = "#d8392b", s = "#6a120e";
    [-1, 1].forEach((i) => { courbe(g, s, 7, i * 7, -26, i * 22, -30, i * 21, -42), courbe(g, c, 4, i * 7, -26, i * 22, -30, i * 21, -42), g.beginPath(), g.moveTo(i * 16, -40), g.bezierCurveTo(i * 6, -58, i * 18, -68, i * 22, -56), g.lineTo(i * 24, -50), g.lineTo(i * 28, -60), g.bezierCurveTo(i * 38, -52, i * 28, -38, i * 16, -40), g.closePath(), peint(g, c, s, 2.2); for (let q = 0; q < 3; q++) courbe(g, s, 2.4, i * 8, -20 + q * 6, i * 18, -20 + q * 6, i * 20, -12 + q * 6); });
    g.beginPath(), g.moveTo(0, -42), g.bezierCurveTo(13, -40, 12, -18, 8, -6), g.lineTo(11, 0), g.lineTo(-11, 0), g.lineTo(-8, -6), g.bezierCurveTo(-12, -18, -13, -40, 0, -42), g.closePath(), peint(g, c, s, 2.4), meches(g, s, [[-9, -20, 0, -16, 9, -20], [-8, -12, 0, -8, 8, -12]], 1.8), courbe(g, s, 1.8, -4, -40, -10, -60, -4, -72), courbe(g, s, 1.8, 4, -40, 10, -60, 4, -72), oeil(-6, -36, 2.8), oeil(6, -36, 2.8);
  } else if (k === "chat") {
    const c = "#d98a3a", s = "#5a2c12";
    courbe(g, s, 10, 16, -8, 40, -8, 32, -34), courbe(g, c, 6, 16, -8, 40, -8, 32, -34);
    g.beginPath(), g.moveTo(-17, 0), g.bezierCurveTo(-24, -26, 22, -30, 21, 0), g.closePath(), peint(g, c, s, 2.4);
    g.beginPath(), g.moveTo(-22, -28), g.lineTo(-22, -50), g.lineTo(-11, -42), g.quadraticCurveTo(-2, -44, 6, -42), g.lineTo(16, -51), g.lineTo(17, -28), g.bezierCurveTo(12, -12, -18, -12, -22, -28), g.closePath(), peint(g, c, s, 2.4), meches(g, s, [[-6, -42, -5, -38, -5, -35], [0, -43, 0, -39, 0, -36]], 2.2);
    (g.fillStyle = "#f7ee8a"), disc(g, -11, -30, 5, 4), g.fill(), disc(g, 6, -30, 5, 4), g.fill(), rond(g, NOIR, -11, -30, 1.3, 3.6), rond(g, NOIR, 6, -30, 1.3, 3.6), courbe(g, s, 2.4, -16, -35, -11, -36, -7, -33), courbe(g, s, 2.4, 11, -35, 6, -36, 2, -33), rond(g, "#ff8fa0", -2.5, -25, 2.4, 1.7), meches(g, "#fff6e6", [[-14, -22, -24, -22, -29, -25], [9, -22, 18, -22, 24, -25]], 1.4);
  } else if (k === "escargot") {
    g.beginPath(), g.moveTo(26, 0), g.quadraticCurveTo(8, -12, -10, -10), g.bezierCurveTo(-14, -20, -14, -34, -22, -34), g.bezierCurveTo(-33, -32, -28, -8, -24, 0), g.closePath(), peint(g, "#d9b48a", "#5c3a24", 2.4), courbe(g, "#5c3a24", 2.6, -24, -32, -30, -42, -29, -48), courbe(g, "#5c3a24", 2.6, -18, -32, -17, -42, -13, -47), rond(g, "#fff", -29, -49, 4), rond(g, NOIR, -29.5, -49, 2), rond(g, "#fff", -13, -48, 4), rond(g, NOIR, -13.5, -48, 2);
    disc(g, 6, -23, 20), peint(g, "#a8582e", "#4a200e", 2.6), (g.strokeStyle = "#f0c48a"), (g.lineWidth = 3.4), g.beginPath(); for (let i = 0; i < 30; i++) { const q = i * 0.42, r = 15 - i * 0.47; g.lineTo(6 + cos(q) * r, -23 + sin(q) * r); } g.stroke();
  } else {
    courbe(g, "#c9848c", 4, 16, -6, 36, -2, 30, -26);
    g.beginPath(), g.moveTo(-32, -18), g.quadraticCurveTo(-24, -34, -10, -34), g.bezierCurveTo(14, -36, 26, -20, 20, 0), g.lineTo(-16, 0), g.quadraticCurveTo(-20, -10, -32, -18), g.closePath(), peint(g, "#7a6c70", "#2c2228", 2.4), disc(g, -10, -34, 7.5), peint(g, "#d9a0a6", "#2c2228", 2), rond(g, "#ff8fa0", -32, -18, 3), oeil(-20, -23, 2.8), meches(g, "#efe6e6", [[-28, -15, -34, -11, -38, -12], [-27, -13, -31, -7, -35, -5]], 1.2), courbe(g, "#ffb9bf", 3, -10, -3, -13, -1, -16, -1);
  }
}
const papillon = (g: G, y: number, c: readonly string[]) => {
  const s = mele(c[0], NOIR, 0.5);
  for (const i of [-1, 1]) g.beginPath(), g.moveTo(i * 4, y), g.bezierCurveTo(i * 14, y - 16, i * 27, y - 15, i * 29, y - 10), g.quadraticCurveTo(i * 25, y, i * 29, y + 11), g.bezierCurveTo(i * 27, y + 15, i * 14, y + 14, i * 4, y), g.closePath(), peint(g, c[0], s, 2.4), rond(g, c[1], i * 19, y - 5, 2.7), rond(g, c[1], i * 15, y + 4, 2.7), rond(g, c[1], i * 24, y + 5, 2.7);
  box(g, -6.5, y - 8, 13, 16, 5), peint(g, mele(c[0], "#ffffff", 0.16), s, 2.4);
};
/** The mouth: what it wears, and what it is missing. */
const bouche = (g: G, f: Visage, k: number, dent: boolean, rouge: boolean) => {
  const y = 38, levre = rouge ? "#d2174a" : mele(f.peau, "#8a2a3a", 0.45), bord = rouge ? "#6a0a28" : mele(f.peau, "#4a1428", 0.62), l = 17 + 5 * k;
  if (dent) {
    g.beginPath(), g.moveTo(-l, y - 4), g.quadraticCurveTo(0, y + 1, l, y - 4), g.quadraticCurveTo(l - 4, y + 13, 0, y + 14), g.quadraticCurveTo(-l + 4, y + 13, -l, y - 4), g.closePath();
    if (rouge) (g.strokeStyle = bord), (g.lineWidth = 10.5), g.stroke(), (g.strokeStyle = levre), (g.lineWidth = 7), g.stroke();
    peint(g, "#5a1426", rouge ? null : bord, 2.8), g.save(), g.clip(), (g.fillStyle = "#fffaf0"), g.fillRect(-l, y - 6, l * 2, 11.5);
    for (let i = -2; i <= 2; i++) courbe(g, "#c9b9b4", 1.2, i * 7.4 + 3.7, y - 5, i * 7.4 + 3.7, y, i * 7.4 + 3.7, y + 6);
    (g.fillStyle = "#ffc52e"), g.fillRect(-11.1, y - 6, 7.4, 13), (g.fillStyle = "#fff3b4"), g.fillRect(-9.8, y - 1, 2.2, 5), g.restore(), etincelle(g, -8, y + 1, 9);
    return;
  }
  if (rouge) {
    g.beginPath(), g.moveTo(-l, y), g.quadraticCurveTo(-9, y - 9, -4, y - 7), g.quadraticCurveTo(0, y - 4, 4, y - 7), g.quadraticCurveTo(9, y - 9, l, y), g.quadraticCurveTo(8, y + 13, 0, y + 12), g.quadraticCurveTo(-8, y + 13, -l, y), g.closePath(), peint(g, levre, bord, 2.2), courbe(g, bord, 2.4, -l + 1, y, -5, y + 3, 0, y + 1, 5, y + 3, l - 1, y), courbe(g, "rgba(255,255,255,.6)", 2.4, -6, y + 7, -1, y + 9, 4, y + 7);
    return;
  }
  const t = floor(k * 5);
  if (t === 0) courbe(g, bord, 3, -l, y + 1, 0, y + 2, l, y + 1);
  else if (t === 1) courbe(g, bord, 3, -l, y + 4, 0, y - 6, l, y + 4);
  else if (t === 2) courbe(g, bord, 3, -l, y - 2, -2, y + 8, l, y - 3);
  else if (t === 3) courbe(g, bord, 3, -l + 5, y + 3, 4, y + 3, l + 1, y - 4), courbe(g, bord, 2.2, l - 1, y - 9, l + 5, y - 6, l + 3, y);
  else disc(g, 0, y + 2, 9, 6.5), peint(g, "#5a1426", bord, 2.8);
  if (t < 4) courbe(g, levre, 3, -6, y + 11, 0, y + 14, 6, y + 11);
};
const etincelle = (g: G, x: number, y: number, r: number) => {
  (g.fillStyle = "#fffbe0"), g.beginPath();
  for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU, k = i % 2 ? r * 0.2 : r; g.lineTo(x + cos(q) * k, y + sin(q) * k); }
  g.fill();
};
const sourcils = (g: G, c: string, mono: boolean, k: number) => {
  const s = mele(c, NOIR, 0.3), w = 5 + 3 * k, t = (k * 7) % 1, d = t < 0.35 ? 5 : t < 0.7 ? 0 : -5;
  if (mono) return courbe(g, s, w + 5.5, -34, -22, -20, -31, 0, -25, 20, -31, 34, -22), courbe(g, c, w + 2.5, -34, -22, -20, -31, 0, -25, 20, -31, 34, -22), void meches(g, s, [[-6, -28, -3, -24, -4, -21], [1, -28, 2, -24, 1, -21], [7, -28, 7, -25, 5, -21]], 1.5);
  courbe(g, c, w, -31, -24 - d * 0.4, -21, -32, -11, -26 + d * 0.8), courbe(g, c, w, 31, -24 - (t > 0.9 ? 7 : d * 0.4), 21, -32 - (t > 0.9 ? 8 : 0), 11, -26 + d * 0.8);
};
const yeux = (g: G, f: Visage, p: Perso, dort: boolean, cocard: number, fard: boolean) => {
  const { v } = p, dx = (v[5] - 0.5) * 7, dy = (v[6] - 0.5) * 3, iris = de(["#4a2c1a", "#6a4424", "#3f6f8f", "#4f7f4a", "#5a5a66"], v[7]), lourd = 0.24 + 0.34 * v[8];
  for (const i of [-1, 1]) {
    const x = i * 20;
    if (dort) { courbe(g, mele(f.ombre, NOIR, 0.55), 3.4, x - 11, -3, x, 6, x + 11, -3), meches(g, mele(f.ombre, NOIR, 0.55), [[x - 8, 1, x - 10, 4, x - 11, 6], [x, 3, x, 6, x, 9], [x + 8, 1, x + 10, 4, x + 11, 6]], 2); continue; }
    const ferme = cocard === i ? 0.66 : lourd;
    disc(g, x, -2, 12, 9.4), peint(g, "#fffaf2", mele(f.ombre, NOIR, 0.5), 2.2), g.save(), disc(g, x, -2, 11, 8.4), g.clip();
    rond(g, iris, x + dx, -1 + dy, 6.4), rond(g, "#160a12", x + dx, -1 + dy, 3.2), (g.fillStyle = fard ? "#5fa0c9" : cocard === i ? "#6a2a70" : mele(f.peau, "#5a1f3a", 0.16)), g.fillRect(x - 14, -14, 28, 4 + 18 * ferme), g.restore();
    courbe(g, mele(f.ombre, NOIR, 0.6), 3, x - 11.4, -10 + 18 * ferme - 1, x, -11 + 18 * ferme, x + 11.4, -10 + 18 * ferme - 1), rond(g, "#fff", x + dx - 2, dy + 0.4, 1.4);
    if (fard) courbe(g, mele(f.ombre, NOIR, 0.6), 2.6, x + i * 11, -6, x + i * 15, -9, x + i * 17, -12);
    // Not enough sleep, for years.
    courbe(g, f.ombre, 1.8, x - 9, 9.5, x, 13 + 2 * f.gris, x + 9, 9.5);
  }
};
const nez = (g: G, f: Visage, k: number) => {
  const s = mele(f.ombre, NOIR, 0.25), t = floor(k * 5);
  if (t === 0) disc(g, 0, 14, 11, 9), peint(g, mele(f.peau, "#e0483a", 0.24), s, 2.2), rond(g, "rgba(255,255,255,.4)", -4, 10, 3, 2);
  else if (t === 1) courbe(g, s, 2.8, -3, -6, -14, 14, -5, 18, 2, 21, 7, 16);
  else if (t === 2) courbe(g, s, 2.8, 5, -8, 16, 10, 8, 17, 0, 22, -6, 16);
  else if (t === 3) g.beginPath(), g.moveTo(-3, -6), g.quadraticCurveTo(-14, 10, -13, 15), g.quadraticCurveTo(-8, 22, 0, 19), g.quadraticCurveTo(8, 22, 13, 15), g.quadraticCurveTo(14, 10, 3, -6), (g.fillStyle = mele(f.peau, "#5a1f3a", 0.12)), g.fill(), courbe(g, s, 2.6, -12, 12, -13, 19, -6, 18, 0, 22, 6, 18, 13, 19, 12, 12);
  else courbe(g, s, 2.6, -7, 15, -4, 20, 0, 18, 4, 20, 7, 15), rond(g, f.clair, 0, 9, 3, 5);
};
function habit(g: G, f: Visage, p: Perso, theme: number, y: number) {
  const { v } = p, c = de(TISSUS, v[9]), s = mele(c, NOIR, 0.5), k = floor(v[10] * 6), b = 172;
  g.beginPath(), g.moveTo(-15, y - 14), g.lineTo(-17, y + 14), g.lineTo(17, y + 14), g.lineTo(15, y - 14), g.closePath(), peint(g, f.ombre, null);
  g.beginPath(), g.moveTo(-92, b), g.bezierCurveTo(-90, y + 24, -66, y + 13, -20, y + 3), g.quadraticCurveTo(0, y + 20, 20, y + 3), g.bezierCurveTo(66, y + 13, 90, y + 24, 92, b), g.closePath(), peint(g, k === 1 ? "#f4ead8" : c, s);
  g.save(), g.clip();
  if (k === 0) { g.beginPath(), g.moveTo(-20, y), g.lineTo(0, y + 46), g.lineTo(20, y), g.closePath(), peint(g, "#f7f0e4", null), g.beginPath(), g.moveTo(-24, y - 2), g.lineTo(-2, y + 50), g.lineTo(-34, y + 28), g.closePath(), peint(g, mele(c, NOIR, 0.2), s, 2), g.beginPath(), g.moveTo(24, y - 2), g.lineTo(2, y + 50), g.lineTo(34, y + 28), g.closePath(), peint(g, mele(c, NOIR, 0.2), s, 2); }
  else if (k === 1) for (let i = 0; i < 6; i++) courbe(g, c, 6, -96, y + 24 + i * 13, 0, y + 34 + i * 13, 96, y + 24 + i * 13);
  else if (k === 2) for (let i = 0; i < 12; i++) { const x = -78 + ((i * 47) % 160), q = y + 20 + ((i * 29) % 46); for (let r = 0; r < 5; r++) rond(g, "#ffe9a8", x + 5 * cos(r * 1.26), q + 5 * sin(r * 1.26), 3.4); rond(g, "#ff5d8f", x, q, 2.4); }
  else if (k === 3) { g.beginPath(), g.moveTo(-22, y - 4), g.quadraticCurveTo(0, y + 12, 22, y - 4), g.lineTo(24, y + 12), g.quadraticCurveTo(0, y + 28, -24, y + 12), g.closePath(), peint(g, mele(c, "#ffffff", 0.16), s, 2.2); for (let i = -7; i <= 7; i++) courbe(g, mele(c, NOIR, 0.24), 1.6, i * 12, y + 28, i * 12.4, y + 50, i * 13, b); }
  else if (k === 4) { courbe(g, mele(c, "#ffffff", 0.35), 7, -20, y, 0, y + 24, 20, y), [-1, 1].forEach((i) => courbe(g, mele(c, "#ffffff", 0.35), 9, i * 44, y + 8, i * 46, y + 34, i * 42, b)); }
  else { g.beginPath(), g.moveTo(-22, y), g.lineTo(-6, y + 22), g.lineTo(-28, y + 24), g.closePath(), peint(g, mele(c, "#ffffff", 0.22), s, 2), g.beginPath(), g.moveTo(22, y), g.lineTo(6, y + 22), g.lineTo(28, y + 24), g.closePath(), peint(g, mele(c, "#ffffff", 0.22), s, 2), courbe(g, s, 2, 0, y + 20, 0, y + 40, 0, b), [30, 46].forEach((d) => rond(g, "#fff6e2", 0, y + d, 2.8)); }
  // Some of them have been told how to dress.
  if (theme === 2 && v[11] > 0.55) courbe(g, "#f3c63d", 4, -40, y + 4, -26, y + 46, 0, y + 50, 26, y + 46, 40, y + 4);
  (g.fillStyle = "rgba(40,10,40,.2)"), g.beginPath(), g.moveTo(22, y - 6), g.bezierCurveTo(34, y + 20, 30, y + 40, 40, b), g.lineTo(100, b), g.lineTo(100, y - 6), g.fill(), g.restore();
}
/** Where they were photographed. */
const DECORS = ["#c9c3b4", "#f0c4cf", "#a9cfc0", "#3a2358", "#e0cfa4", "#2f5a48"];
function decor(g: G, theme: number, p: Perso) {
  const c = DECORS[theme], l = g.createLinearGradient(0, 0, 0, 228);
  l.addColorStop(0, mele(c, "#ffffff", 0.22)), l.addColorStop(1, mele(c, NOIR, 0.24)), (g.fillStyle = l), g.fillRect(0, 0, L, 228);
  const o = mele(c, NOIR, 0.3), e = mele(c, "#ffffff", 0.4);
  if (theme === 0) for (let i = 0; i < 9; i++) (g.fillStyle = i % 2 ? "rgba(40,20,30,.22)" : "rgba(40,20,30,.42)"), g.fillRect(0, 12 + i * 25, L, i % 2 ? 1.5 : 2.5), i % 2 || (write(g, `${210 - i * 10}`, 16, 6 + i * 25, { size: 11, color: o, family: "'Archivo Variable', sans-serif", weight: 800 }), write(g, `${210 - i * 10}`, 184, 6 + i * 25, { size: 11, color: o, family: "'Archivo Variable', sans-serif", weight: 800 }));
  else if (theme === 1) { for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) { const x = 20 + i * 54 + (k % 2) * 27, y = 20 + k * 40; (g.fillStyle = "rgba(255,255,255,.4)"), disc(g, x, y, 5), g.fill(); } courbe(g, "#fff", 5, 0, 12, 34, 46, 68, 14, 100, 46, 134, 14, 168, 46, 200, 12); }
  else if (theme === 2) { (g.fillStyle = "#6fa88f"), g.fillRect(0, 150, L, 80), g.beginPath(), g.moveTo(-20, 170), g.lineTo(46, 54), g.lineTo(104, 170), g.closePath(), peint(g, "#e8a23a", "#8a5410", 2.4), g.beginPath(), g.moveTo(34, 170), g.lineTo(46, 90), g.lineTo(60, 170), g.closePath(), peint(g, "#8a5410", null), courbe(g, "#4a3020", 6, 172, 230, 170, 120, 174, 40), [[172, 38, 34], [154, 62, 24], [190, 66, 24]].forEach(([x, y, r]) => rond(g, "#4f8a62", x, y, r)); }
  else if (theme === 3) { ["#ff4fa0", "#4fd0ff", "#ffe04f", "#8a5cff"].forEach((k, i) => { g.save(), (g.globalAlpha = 0.34), (g.fillStyle = k), g.beginPath(), g.moveTo(30 + i * 46, -10), g.lineTo(-30 + i * 70, 230), g.lineTo(40 + i * 70, 230), g.closePath(), g.fill(), g.restore(); }), rond(g, "#e8e2f4", 164, 30, 17), [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => rond(g, i % 2 ? "#9a8fc0" : "#fff", 154 + (i % 4) * 7, 24 + (i >> 2) * 9, 2.6)); }
  else if (theme === 4) { for (let i = 0; i < 9; i++) (g.fillStyle = i % 2 ? "rgba(150,90,60,.16)" : "rgba(255,255,255,.18)"), g.fillRect(i * 24 - 8, 0, 24, 230); for (let i = 0; i < 9; i++) for (let k = 0; k < 5; k++) if ((i + k) % 2) rond(g, "rgba(190,80,90,.4)", 4 + i * 24, 16 + k * 46, 4.6), rond(g, "rgba(80,120,80,.4)", 9 + i * 24, 22 + k * 46, 3); }
  else { (g.strokeStyle = "rgba(255,255,255,.2)"), (g.lineWidth = 2); write(g, ["2+2=5", "Absent", "Vu.", "0/20", "Bavard"][floor(p.v[13] * 5)], p.v[13] > 0.5 ? 152 : 48, 34, { size: 24, color: "rgba(255,255,255,.62)" }), courbe(g, "rgba(255,255,255,.28)", 3, 12, 60, 40, 54, 66, 62), courbe(g, "rgba(255,255,255,.22)", 3, 140, 66, 166, 58, 190, 66); }
  const h = g.createRadialGradient(100, 104, 20, 100, 110, 128);
  h.addColorStop(0, theme === 3 || theme === 5 ? "rgba(255,240,220,.26)" : "rgba(255,250,235,.4)"), h.addColorStop(1, "rgba(30,6,30,.3)"), (g.fillStyle = h), g.fillRect(0, 0, L, 228), void e;
}
/** One of them, on a paper of 200 by 262. */
export function photo24(g: G, p: Perso, theme: number, mode: Mode) {
  const f = visage(p), { v } = p, on = (t: Trait) => aDe(p, TRAITS.indexOf(t)), c = de(OUTRE, v[11]), haut = on("chapeau") || on("bigoudis"), coupe: Coupe = haut ? de(["court", "carre", "long"] as const, v[13]) : de(COUPES, v[13]), chauve = on("chauve"), autre = de(OUTRE, (v[11] + 0.4) % 1);
  g.save(), (g.lineCap = g.lineJoin = "round");
  box(g, 0, 0, L, H, 7), g.clip(), (g.fillStyle = "#fbf4e6"), g.fillRect(0, 0, L, H);
  g.save(), g.beginPath(), g.rect(0, 0, L, 228), g.clip(), decor(g, theme, p);
  g.translate(100 + (v[10] - 0.5) * 6, 116), g.save(), g.rotate((v[3] - 0.5) * 0.09);
  if (!chauve && !on("bigoudis")) derriere(g, f, coupe);
  g.restore(), habit(g, f, p, theme, f.bas + 10);
  // The shadow of the chin, then the head on top of it.
  (g.fillStyle = "rgba(60,14,40,.34)"), disc(g, 3, f.bas + 6, f.j + 2, 11), g.fill();
  g.save(), g.rotate((v[3] - 0.5) * 0.09);
  for (const i of [-1, 1]) disc(g, i * (f.w + 4), 3, 9 + 3 * v[4], 13 + 3 * v[4], i * 0.16), peint(g, f.peau, f.ombre), courbe(g, f.ombre, 2, i * (f.w + 7), -3, i * (f.w + 3), 2, i * (f.w + 6), 9);
  crane(g, f), peint(g, f.peau, mele(f.ombre, NOIR, 0.35)), g.save(), crane(g, f), g.clip();
  (g.fillStyle = "rgba(90,20,60,.17)"), g.beginPath(), g.moveTo(f.w * 0.36, -70), g.bezierCurveTo(f.w * 1.1, -20, f.w * 0.6, 30, f.w * 0.1, 80), g.lineTo(90, 80), g.lineTo(90, -70), g.closePath(), g.fill();
  (g.fillStyle = "rgba(255,90,90,.2)"), disc(g, -26, 20, 12, 8), g.fill(), disc(g, 27, 20, 12, 8), g.fill(), (g.fillStyle = "rgba(255,250,235,.34)"), disc(g, -16, -38, 16, 9, -0.35), g.fill();
  if (f.gris > 0.55) meches(g, f.ombre, [[-18, -40, 0, -45, 18, -40], [-14, -34, 0, -38, 14, -34], [-31, 24, -27, 32, -29, 42], [31, 24, 27, 32, 29, 42]], 1.8);
  if (v[8] > 0.74) [[-26, 14], [-20, 18], [-30, 20], [24, 15], [30, 19], [21, 20]].forEach(([x, y]) => rond(g, f.ombre, x, y, 1.5));
  g.restore();
  if (chauve) (g.fillStyle = "rgba(255,255,255,.62)"), disc(g, -15, -43, 14, 6.5, -0.42), g.fill(), disc(g, 5, -50, 4, 2.6, 0), g.fill();
  if (on("cocard")) bleu(g, v[5] > 0.5 ? 1 : -1);
  yeux(g, f, p, on("dort"), on("cocard") ? (v[5] > 0.5 ? 1 : -1) : 0, on("rouge") && v[6] > 0.4), nez(g, f, v[6]);
  if (on("barbe")) barbe(g, f);
  bouche(g, f, v[7], on("dent"), on("rouge"));
  if (on("moustache")) moustache(g, v[4], f.poil);
  if (haut && !on("bigoudis")) courbe(g, f.poil, 8, -f.w - 1, -26, -f.w - 2, -14, -f.w, -2), courbe(g, f.poil, 8, f.w + 1, -26, f.w + 2, -14, f.w, -2);
  else if (!chauve && !haut) devant(g, f, coupe, v[2]);
  g.save(), g.translate(0, 2), sourcils(g, chauve || f.gris > 0.72 ? mele(f.poil, "#5a4440", 0.3) : mele(f.poil, NOIR, 0.18), on("mono"), v[1]), g.restore();
  // On top of the glasses: it holds them, too.
  if (on("lunettes")) monture(g, v[12], c[0]);
  if (on("pansement")) sparadrap(g);
  if (on("bigoudis")) rouleaux(g, f, c);
  if (on("chapeau")) g.save(), g.translate(0, -8), chapeau24(g, CHAPEAUX[p.h], f.w, autre), g.restore();
  if (on("boucles")) anneaux(g, f.w, v[0]);
  if (on("bec")) bec(g, mode, c);
  g.restore();
  if (on("noeud")) papillon(g, f.bas + 22, autre);
  if (on("bete")) g.save(), g.translate(-66, f.bas + 27), g.scale(1.06, 1.06), (g.fillStyle = "rgba(40,10,30,.25)"), disc(g, 2, 1, 22, 5), g.fill(), bete24(g, BETES[p.b]), g.restore();
  g.restore();
  // The name, as somebody has typed it.
  (g.fillStyle = "#fbf4e6"), g.fillRect(0, 222, L, 40), (g.fillStyle = "rgba(60,20,40,.4)"), g.fillRect(0, 221, L, 2.5), write(g, p.nom, 100, 243, { w: 188, size: 27, rows: 1, color: "#2b1230" });
  g.restore();
}
/** On the side that nobody looks at. */
export const dos24 = (g: G) => {
  box(g, 0, 0, L, H, 7), (g.fillStyle = "#7d2744"), g.fill(), (g.strokeStyle = "#f3c9a0"), (g.lineWidth = 5), box(g, 11, 11, L - 22, H - 22, 5), g.stroke();
  g.save(), box(g, 14, 14, L - 28, H - 28, 4), g.clip(), (g.strokeStyle = "rgba(255,220,190,.22)"), (g.lineWidth = 3), g.beginPath();
  for (let i = -10; i < 20; i++) g.moveTo(i * 26, 0), g.lineTo(i * 26 + 262, 262), g.moveTo(i * 26 + 262, 0), g.lineTo(i * 26, 262);
  g.stroke(), g.restore(), rond(g, "#7d2744", 100, 131, 52), (g.strokeStyle = "#f3c9a0"), (g.lineWidth = 4), disc(g, 100, 131, 52), g.stroke(), write(g, "?", 100, 137, { size: 84, color: "#f9dcb8" });
};
const RIEN: Perso = { id: 0, nom: "", m: 0, h: 0, b: 0, v: [0.2, 0.32, 0.5, 0.5, 0.1, 0.5, 0.5, 0.5, 0.2, 0.2, 0.1, 0.1, 0.1, 0.1] };
/** One thing by itself, in a square of side `s`, for a button. */
export function icone24(g: G, q: number, x: number, y: number, s: number, mode: Mode) {
  const t = TRAITS[q], f = visage(RIEN), or = OUTRE[0], z: Record<Trait, [number, number, number]> = { chapeau: [0, 57, 0.62], bigoudis: [0, 36, 0.6], chauve: [0, 24, 0.66], lunettes: [0, 3, 0.9], moustache: [0, -24, 1.05], barbe: [0, -34, 0.78], boucles: [0, -32, 0.98], cocard: [0, 0, 0.86], pansement: [0, -9, 1.45], bec: [-31, -40, 1.45], bete: [0, 30, 1.05], noeud: [0, 0, 1.28], dent: [0, -42, 1.55], rouge: [0, -40, 1.6], mono: [0, 24, 1], dort: [0, -2, 1.16] }, [ox, oy, k] = z[t];
  g.save(), g.translate(x, y), g.scale((s / 84) * k, (s / 84) * k), g.translate(ox, oy);
  if (t === "chapeau") chapeau24(g, "melon", 42, or);
  else if (t === "bigoudis") rouleaux(g, { ...f, poil: "#7a4424" }, OUTRE[2]);
  else if (t === "chauve") g.save(), g.beginPath(), g.rect(-70, -80, 140, 92), g.clip(), crane(g, f), peint(g, f.peau, mele(f.ombre, NOIR, 0.35), 3), g.restore(), (g.fillStyle = "rgba(255,255,255,.85)"), disc(g, -15, -40, 14, 7, -0.42), g.fill(), courbe(g, "#7a4424", 3.4, 0, -56, 2, -70, 12, -72), sourcils(g, "#7a4424", false, 0.05), etincelle(g, 30, -46, 15);
  else if (t === "lunettes") monture(g, 0.3, "#c9342b");
  else if (t === "moustache") moustache(g, 0.99, "#4b2c1c");
  else if (t === "barbe") barbe(g, { ...f, poil: "#7a4424" });
  else if (t === "boucles") anneaux(g, 10, 0);
  else if (t === "cocard") rond(g, f.peau, 0, 0, 40, 30), bleu(g, 1), bleu(g, 1), yeux(g, f, RIEN, false, 1, false);
  else if (t === "pansement") sparadrap(g);
  else if (t === "bec") bec(g, mode, OUTRE[2]);
  else if (t === "bete") bete24(g, "homard");
  else if (t === "noeud") papillon(g, 0, or);
  else if (t === "dent") bouche(g, f, 0.6, true, false);
  else if (t === "rouge") bouche(g, f, 0.4, false, true);
  else if (t === "mono") sourcils(g, "#4b2c1c", true, 0.5);
  else yeux(g, f, RIEN, true, 0, false);
  g.restore();
}
const plis = new Map<string, HTMLCanvasElement>();
/** A photograph made once, as large as it will be seen. */
export function tirage(p: Perso, graine: number, theme: number, mode: Mode, k: number) {
  const cle = `${graine}|${theme}|${mode}|${p.id}|${k}`;
  let c = plis.get(cle);
  if (!c) {
    if (plis.size > 60) plis.clear();
    plis.set(cle, (c = toileDe(Math.ceil(L * k), Math.ceil(H * k), (g) => (g.scale(k, k), photo24(g, p, theme, mode)))));
  }
  return c;
}
/** Six of them, who take turns looking away. */
export const trombines = (g: G, u: number) => {
  const l = planche(13, 0);
  [1, 4, 7, 9, 13, 20].forEach((id, i) => {
    const x = -112 + (i % 3) * 112, y = i < 3 ? -72 : 34, v = (u * 0.5 + i * 0.29) % 2.4, k = v < 0.3 ? 1 - v / 0.3 : v < 0.7 ? 0 : v < 1 ? back((v - 0.7) / 0.3) : 1;
    pave(g, "rgba(20,4,10,.8)", x - 42, y - 54, 84, 108, 6);
    if (k > 0.02) g.drawImage(tirage(l[id], 13, 0, "verre", 0.8), x - 39, y + 51 - 102 * k, 78, 102 * k);
  });
};
