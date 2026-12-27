// Those who drop in on Marcel: a shrimp in disguise, the man upstairs and his room, the one with the pizza, a mother with curlers. Drawn flat, like the rest of the family.
import { chose } from "./choses";
import type { GARNITURES } from "./mots-gags";
import { miam, picto } from "./pictos";
import { abs, box, clamp, cos, disc, lerp, max, min, PI, sin, smooth, TAU, write, type G } from "./pinceau";

const INK = "#2b1230", PEAU = "#f2bd98", JOUE = "#e8957a";
const ligne = (g: G, c: string, w: number, ...p: number[]) => {
  g.strokeStyle = c, (g.lineWidth = w), (g.lineCap = g.lineJoin = "round"), g.beginPath();
  for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[0], p[1]);
  g.stroke();
};
const rond = (g: G, c: string, x: number, y: number, rx: number, ry = rx, a = 0) => ((g.fillStyle = c), disc(g, x, y, rx, ry, a), g.fill());
const boite = (g: G, c: string, x: number, y: number, w: number, h: number, r = 0) => ((g.fillStyle = c), box(g, x, y, w, h, r), g.fill());
const forme = (g: G, c: string, d: (g: G) => void) => ((g.fillStyle = c), g.beginPath(), d(g), g.closePath(), g.fill());
const yeux = (g: G, e: number, y: number, r: number, t: number, vers = 0, joie = 0) => {
  const cil = (t * 0.27) % 1 > 0.965 ? 0.1 : 1;
  for (const k of [-1, 1]) rond(g, "#fff", k * e, y, r, r * cil), cil === 1 && rond(g, INK, k * e + vers * r * 0.45, y + r * 0.08, r * 0.5), cil === 1 && rond(g, "#fff", k * e + vers * r * 0.45 + r * 0.16, y - r * 0.14, r * 0.16);
  void joie;
};

// --- The shrimp ---------------------------------------------------------------------------------------
export const DEGUISEMENTS = ["rien", "moustache", "lunettes", "haut", "perruque", "nez", "foulard", "plongee"] as const;
export type Deguisement = (typeof DEGUISEMENTS)[number];
/** Standing up, r: half its height. */
export function crevette(g: G, x: number, y: number, r: number, t: number, d: Deguisement = "rien", a = 0) {
  g.save(), g.translate(x, y), g.rotate(a), g.scale(r / 100, r / 100);
  const v = sin(t * 5) * 0.06;
  // Tail, then the back, ring after ring.
  for (const k of [-1, 0, 1]) g.save(), g.translate(58, 78), g.rotate(-0.5 + k * 0.55 + v), rond(g, "#ff6b3d", 26, 0, 30, 12), g.restore();
  const dos: [number, number, number][] = [[46, 66, 26], [18, 72, 32], [-12, 58, 38], [-30, 28, 43], [-32, -8, 46], [-22, -44, 50]];
  dos.forEach(([px, py, q], i) => (rond(g, i % 2 ? "#ff9a6b" : "#ff8552", px, py, q), rond(g, "rgba(255,255,255,.22)", px - q * 0.3, py - q * 0.3, q * 0.36)));
  // Small legs that never stop.
  for (let i = 0; i < 5; i++) ligne(g, "#e8602f", 6, 2 + i * 7, 18 + i * 11, 26 + i * 8 + 6 * sin(t * 11 + i), 30 + i * 10);
  for (const k of [-1, 1]) ligne(g, "#e8602f", 7, 8, -22, 40, -20 + k * 14, 56, -34 + k * 12 + 8 * sin(t * 6 + k)), rond(g, "#ff6b3d", 58, -36 + k * 12 + 8 * sin(t * 6 + k), 9);
  g.save(), g.translate(-12, -62), g.rotate(v);
  rond(g, "#ff8552", 0, 0, 56, 47);
  for (const k of [-1, 1]) {
    g.strokeStyle = "#e8602f", (g.lineWidth = 5), (g.lineCap = "round"), g.beginPath(), g.moveTo(16 * k, -38), g.quadraticCurveTo(40 * k + 10, -104, 92 * k + 8 * sin(t * 3 + k), -86 - 12 * sin(t * 4 + k)), g.stroke();
  }
  yeux(g, 23, -10, 19, t, 0.5 * sin(t * 1.7));
  rond(g, "rgba(255,80,90,.4)", -40, 12, 10, 7), rond(g, "rgba(255,80,90,.4)", 40, 12, 10, 7);
  if (d !== "moustache" && d !== "foulard") g.strokeStyle = INK, (g.lineWidth = 5), g.beginPath(), g.arc(0, 14, 11, 0.2, PI - 0.2), g.stroke();
  if (d === "moustache") for (const k of [-1, 1]) forme(g, INK, (q) => (q.moveTo(0, 14), q.quadraticCurveTo(k * 20, 2, k * 42, 16), q.quadraticCurveTo(k * 22, 32, 0, 22)));
  if (d === "lunettes") for (const k of [-1, 1]) boite(g, INK, k * 24 - 21, -27, 42, 32, 11), ligne(g, "rgba(255,255,255,.6)", 4, k * 24 - 11, -6, k * 24 + 1, -20);
  if (d === "lunettes") ligne(g, INK, 6, -8, -16, 8, -16);
  if (d === "haut") boite(g, INK, -46, -52, 92, 12, 6), boite(g, INK, -30, -112, 60, 66, 7), boite(g, "#ff5d8f", -30, -68, 60, 12);
  if (d === "perruque") for (let i = 0; i < 11; i++) rond(g, i % 2 ? "#ffe36b" : "#ffd23f", -58 + i * 11.6, -34 - 20 * sin((i / 10) * PI) + (i === 0 || i === 10 ? 22 : 0), 18);
  if (d === "nez") rond(g, "#ff2e4a", 0, 8, 16), rond(g, "rgba(255,255,255,.7)", -5, 3, 5), yeuxRonds(g);
  if (d === "foulard") forme(g, "#3ddcc0", (q) => (q.moveTo(-56, 2), q.quadraticCurveTo(0, 18, 56, 2), q.quadraticCurveTo(34, 52, 0, 60), q.quadraticCurveTo(-34, 52, -56, 2)));
  if (d === "plongee") g.strokeStyle = "#5cc9ff", (g.lineWidth = 9), box(g, -50, -34, 100, 44, 20), g.stroke(), ligne(g, "#ffd23f", 11, 52, 14, 66, 6, 64, -78);
  g.restore(), g.restore();
}
const yeuxRonds = (g: G) => {
  g.strokeStyle = INK, (g.lineWidth = 6);
  for (const k of [-1, 1]) disc(g, k * 24, -10, 22), g.stroke();
};

// --- Somebody, standing on (0, 0): about 440 high ------------------------------------------------------
export interface Pose {
  /** 0..1: how far the mouth is open. */
  parle?: number;
  /** Where each arm points, from hanging down, in radians: outwards, then up. */
  bras?: [number, number];
  /** How high each foot is. */
  pied?: [number, number];
  penche?: number;
  vers?: number;
  joie?: number;
  /** Only what shows above a floor. */
  buste?: boolean;
  /** One slipper short. */
  nu?: boolean;
  tient?: "balai" | "boite" | "stylo" | "telephone";
}
interface Style {
  haut: string;
  bas: string;
  raies?: string;
  ventre: number;
  pied: (g: G, k: number, nu: boolean) => void;
  tete: (g: G, t: number, o: Pose) => void;
}
function quelquun(g: G, x: number, y: number, k: number, t: number, s: Style, o: Pose) {
  const [bg, bd] = o.bras ?? [0.25, 0.25], [pg, pd] = o.pied ?? [0, 0], v = s.ventre;
  g.save(), g.translate(x, y), g.scale(k, k);
  if (!o.buste) {
    rond(g, "rgba(0,0,0,.28)", 0, 4, 92, 12);
    for (const [q, h] of [[-1, pg], [1, pd]] as const) ligne(g, s.bas, 44, q * 30, -132, q * (40 + h * 0.4), -70 - h * 0.7, q * 38, -28 - h), g.save(), g.translate(q * 38, -h), s.pied(g, q, !!o.nu && q > 0), g.restore();
  }
  g.rotate(o.penche ?? 0);
  const main = (q: number, a: number) => {
    // Both hands under the box.
    if (o.tient === "boite") return [q * (v - 10), -272, q * (v + 30), -206, q * 96, -168] as const;
    const cx = q * (v - 10), cy = -272, l = 74, b = a + 0.25 * sin(t * 1.7 + q), ex = cx + q * sin(b * 0.8) * l, ey = cy + cos(b * 0.8) * l, hx = ex + q * sin(b * 1.15) * l, hy = ey + cos(b * 1.15) * l;
    return [cx, cy, ex, ey, hx, hy] as const;
  }, bras = (q: number, a: number) => {
    const [cx, cy, ex, ey, hx, hy] = main(q, a);
    if (q > 0 && o.tient === "balai") ligne(g, "#b98a4e", 12, hx - 10, hy + 150, hx + 10, hy - 170), boite(g, "#e2584a", hx - 36, hy - 214, 92, 28, 9), forme(g, "#f0cf6a", (z) => (z.moveTo(hx - 32, hy - 190), z.lineTo(hx - 46, hy - 252), z.lineTo(hx + 66, hy - 252), z.lineTo(hx + 52, hy - 190)));
    ligne(g, s.haut, 36, cx, cy, ex, ey, hx, hy);
    rond(g, PEAU, hx + q * 5, hy + 6, 20);
    if (q > 0 && o.tient === "stylo") ligne(g, "#ff5d8f", 9, hx - 22, hy + 30, hx + 26, hy - 28);
    if (q > 0 && o.tient === "telephone") boite(g, INK, hx - 14, hy - 34, 32, 62, 8);
  };
  bras(-1, bg);
  // A pear.
  g.save();
  g.beginPath(), g.moveTo(-v + 14, -296), g.bezierCurveTo(-v - 16, -220, -v - 26, -140, -v + 6, -110), g.quadraticCurveTo(0, -84, v - 6, -110), g.bezierCurveTo(v + 26, -140, v + 16, -220, v - 14, -296), g.quadraticCurveTo(0, -322, -v + 14, -296);
  g.fillStyle = s.haut, g.fill(), g.clip();
  if (s.raies) for (let i = -5; i < 6; i++) ligne(g, s.raies, 9, i * 27, -330, i * 31, -80);
  g.fillStyle = "rgba(0,0,0,.09)", g.fillRect(-140, -132, 280, 60);
  g.restore();
  bras(1, bd);
  if (o.tient === "boite") g.save(), g.translate(0, -196), g.rotate(-0.04 + 0.02 * sin(t * 3)), boite(g, "#e9dcc3", -104, -30, 208, 42, 7), boite(g, "#d9c7a4", -104, -30, 208, 9, 4), write(g, "Pizza", 0, -6, { size: 26, color: "#d8352a" }), g.restore();
  g.translate(0, -348), g.rotate((o.penche ?? 0) * 0.6 + 0.04 * sin(t * 1.3));
  s.tete(g, t, o);
  g.restore();
}
const bouche = (g: G, x: number, y: number, w: number, o: Pose) => {
  const h = 3 + 24 * clamp(o.parle ?? 0), j = o.joie ?? 0.2;
  if ((o.parle ?? 0) > 0.06) return rond(g, "#7a1c33", x, y + h * 0.3, w * 0.62, h), rond(g, "#ff7a8f", x, y + h * 0.75, w * 0.36, h * 0.4);
  g.strokeStyle = "#7a1c33", (g.lineWidth = 6), (g.lineCap = "round"), g.beginPath(), g.moveTo(x - w * 0.6, y - j * 6), g.quadraticCurveTo(x, y + j * 18, x + w * 0.6, y - j * 6), g.stroke();
};
/** A slipper, with ears. */
export const pantoufle = (g: G, k: number) => {
  rond(g, "#ff9dbb", 8 * k, -13, 42, 19), rond(g, "#ffc7d8", 26 * k, -15, 24, 17);
  for (const q of [-1, 1]) rond(g, "#ff9dbb", 14 * k + q * 9, -42, 7, 19, q * 0.2), rond(g, "#ffdbe6", 14 * k + q * 9, -42, 3.4, 13, q * 0.2);
  rond(g, INK, 27 * k - 7, -20, 3.4), rond(g, INK, 27 * k + 7, -20, 3.4), rond(g, "#ff5d8f", 27 * k + 1, -13, 4, 3);
};
const chausse = (g: G, k: number) => (rond(g, "#fff6e2", 6 * k, -13, 34, 16), rond(g, PEAU, 30 * k, -12, 11, 10), ligne(g, "#e2584a", 5, -14 * k, -26, -10 * k, -2));
const PLAFOND: Style = {
  haut: "#6f9fe8", bas: "#6f9fe8", raies: "#dfeaff", ventre: 96,
  pied: (g, k, nu) => (nu ? chausse : pantoufle)(g, k),
  tete: (g, t, o) => {
    rond(g, "#e6a983", -66, 4, 14, 19), rond(g, "#e6a983", 66, 4, 14, 19);
    rond(g, PEAU, 0, 0, 68, 70), rond(g, JOUE, -42, 22, 15, 11), rond(g, JOUE, 42, 22, 15, 11);
    yeux(g, 25, -14, 17, t, o.vers ?? 0);
    // Brows first: he is seldom pleased.
    const j = o.joie ?? -0.3;
    for (const k of [-1, 1]) ligne(g, "#d9d6e0", 13, k * 44, -36 - j * 9, k * 12, -36 + (j < 0 ? -j * 16 : -j * 4));
    bouche(g, 0, 47, 22, o);
    for (const k of [-1, 1]) forme(g, "#d9d6e0", (q) => (q.moveTo(0, 20), q.bezierCurveTo(k * 30, 8, k * 58, 28, k * 72, 14 + 3 * sin(t * 4)), q.bezierCurveTo(k * 62, 50, k * 20, 48, 0, 36)));
    rond(g, JOUE, 0, 9, 18, 16), rond(g, "rgba(255,255,255,.35)", -5, 4, 6, 5);
    // The nightcap, and its opinion.
    const a = 0.5 + 0.14 * sin(t * 2.1);
    forme(g, "#6f9fe8", (q) => (q.moveTo(-66, -34), q.quadraticCurveTo(-52, -112, 24, -104), q.quadraticCurveTo(96 + 20 * a, -92, 104, -10 + 30 * a), q.quadraticCurveTo(74, -52, 66, -34)));
    ligne(g, "#dfeaff", 8, -34, -84, -18, -44), ligne(g, "#dfeaff", 8, 8, -100, 16, -48), ligne(g, "#dfeaff", 8, 56, -88, 50, -46);
    boite(g, "#fff", -74, -50, 148, 24, 12), rond(g, "#fff", 106, -4 + 30 * a, 17);
  },
};
const LIVREUR: Style = {
  haut: "#e2343f", bas: "#33394a", ventre: 62,
  pied: (g, k) => (rond(g, "#fffaf0", 8 * k, -12, 36, 16), boite(g, "#e2343f", -22 + 8 * k, -8, 60, 8, 4)),
  tete: (g, t, o) => {
    for (const k of [-1, 1]) rond(g, "#eeb088", k * 58, 4, 11, 15);
    rond(g, "#f6c9a4", 0, 6, 59, 63);
    for (const [x, y] of [[-30, 22], [-22, 29], [30, 22], [22, 29], [-36, 30], [36, 30]]) rond(g, "#d98a5c", x, y, 3);
    yeux(g, 21, -4, 17, t, o.vers ?? 0), rond(g, "#eeb088", 0, 17, 9, 8);
    bouche(g, 0, 40, 26, o);
    if ((o.parle ?? 0) < 0.06) boite(g, "#fff", -5, 38, 9, 9, 2);
    for (const k of [-1, 0, 1]) ligne(g, "#e8863a", 11, k * 16, -32, k * 22 + 5, -22);
    // A helmet too large, and a chicken feather in it.
    forme(g, "#ffd23f", (q) => (q.moveTo(-70, -22), q.bezierCurveTo(-72, -112, 72, -112, 70, -22), q.quadraticCurveTo(0, -44, -70, -22)));
    ligne(g, "#fff3c4", 9, -44, -66, -18, -84), boite(g, INK, -72, -34, 144, 13, 6);
    g.save(), g.translate(38, -86), g.rotate(0.4 + 0.1 * sin(t * 3)), rond(g, "#fff", 0, -20, 8, 24), ligne(g, "#d9d6e0", 3, 0, 2, 0, -36), g.restore();
    for (const k of [-1, 1]) ligne(g, INK, 5, k * 57, -22, k * 47, 38, 0, 70);
  },
};
export const plafond = (g: G, x: number, y: number, k: number, t: number, o: Pose = {}) => quelquun(g, x, y, k, t, PLAFOND, o);
export const livreur = (g: G, x: number, y: number, k: number, t: number, o: Pose = {}) => quelquun(g, x, y, k, t, LIVREUR, o);

// --- The leg, for the rest of the night ----------------------------------------------------------------
/** What was done to it: 0 nothing, 1 pulled, 2 pushed, 3 tickled, 4 a coat stand. (x, y): the hole. */
export function jambe(g: G, x: number, y: number, k: number, t: number, quoi: number, agite = 0) {
  g.save(), g.translate(x, y), g.scale(k, k);
  trou(g, 0, 0, t);
  const a = 0.1 * sin(t * 1.4) + agite * 0.32 * sin(t * 13), long = quoi === 2 ? 96 : 150;
  g.rotate(a);
  g.save(), g.beginPath(), g.moveTo(-30, -14), g.lineTo(30, -14), g.lineTo(26, long), g.lineTo(-26, long), g.closePath(), (g.fillStyle = "#6f9fe8"), g.fill(), g.clip();
  for (let i = -2; i < 3; i++) ligne(g, "#dfeaff", 7, i * 16, -20, i * 14, long + 10);
  g.restore();
  g.translate(0, long), g.rotate(-a * 1.8 + 0.12 * sin(t * 2.2));
  boite(g, PEAU, -13, -6, 26, 34, 8);
  g.translate(0, 44);
  (quoi === 1 ? chausse : pantoufle)(g, 1);
  g.restore();
  if (quoi !== 4) return;
  // Somebody's jacket, and a hat, since there was room.
  g.save(), g.translate(x, y + 128 * k), g.scale(k, k), g.rotate(a * 1.4);
  forme(g, "#7a4a2a", (q) => (q.moveTo(-18, -16), q.quadraticCurveTo(-74, 4, -78, 40), q.lineTo(-66, 150), q.lineTo(66, 150), q.lineTo(78, 40), q.quadraticCurveTo(74, 4, 18, -16)));
  ligne(g, "#5b341f", 6, 0, 4, 0, 148), forme(g, "#ffd98a", (q) => (q.moveTo(-18, -16), q.lineTo(18, -16), q.lineTo(0, 30)));
  for (const q of [50, 84, 118]) rond(g, "#ffd23f", 12, q, 5);
  g.restore();
}
export function trou(g: G, x: number, y: number, t: number) {
  forme(g, "#1d0a22", (q) => { for (let i = 0; i < 14; i++) q.lineTo(x + cos((i / 14) * TAU) * (i % 2 ? 78 : 58), y + sin((i / 14) * TAU) * (i % 2 ? 36 : 24)); });
  rond(g, `rgba(255,214,110,${0.5 + 0.06 * sin(t * 3)})`, x, y, 44, 16);
}
/** His room, seen from the side: `bas` is where his floor is, our ceiling. */
export function etage(g: G, t: number, bas: number, choc: number, o: Pose & { x?: number; lit?: boolean; saute?: number; troue?: boolean; table?: boolean }) {
  const x0 = 470, w = 1070, h = 372;
  g.save(), g.translate(sin(t * 60) * 7 * choc, cos(t * 49) * 6 * choc);
  g.fillStyle = "rgba(0,0,0,.4)", box(g, x0 - 8, bas - h + 4, w + 24, h + 44, 20), g.fill();
  g.save(), box(g, x0, bas - h, w, h + 34, 18), g.clip();
  g.fillStyle = "#3d5a4c", g.fillRect(x0, bas - h, w, h);
  for (let i = 0; i < 23; i++) (g.fillStyle = i % 2 ? "#456757" : "#4d7261"), g.fillRect(x0 + i * 48, bas - h, 26, h);
  // The window, and the hour.
  boite(g, "#d9c7a4", 1346, bas - 326, 150, 170, 8), boite(g, "#141a3c", 1358, bas - 314, 126, 146, 4), rond(g, "#fff2c9", 1440, bas - 276, 22), ligne(g, "#d9c7a4", 7, 1421, bas - 314, 1421, bas - 168);
  // Aunt Yvette, or somebody very like her.
  g.save(), g.translate(1236, bas - 262), g.rotate(0.06 + 0.12 * choc * sin(t * 24)), boite(g, "#c98f2a", -46, -56, 92, 112, 6), boite(g, "#efe2c4", -36, -46, 72, 92, 3), rond(g, "#8f97ab", 0, 6, 24, 27);
  for (const k of [-1, 1]) forme(g, "#8f97ab", (q) => (q.moveTo(k * 8, -14), q.lineTo(k * 22, -36), q.lineTo(k * 25, -6))), rond(g, "#ffe36b", k * 9, 2, 6), rond(g, INK, k * 9, 2, 3);
  g.restore();
  // The bed.
  boite(g, "#7a4a2a", 516, bas - 176, 26, 176, 8), boite(g, "#7a4a2a", 834, bas - 112, 22, 112, 8), boite(g, "#8d5a3b", 530, bas - 60, 310, 26, 6), boite(g, "#fffaf0", 536, bas - 104, 300, 48, 18), boite(g, "#fff", 544, bas - 132, 88, 46, 20);
  if (!o.lit) forme(g, "#c0486e", (q) => (q.moveTo(660, bas - 108), q.quadraticCurveTo(740, bas - 150, 836, bas - 96), q.lineTo(850, bas - 34), q.lineTo(640, bas - 44)));
  // A cat that has seen worse.
  const cy = bas - 116 - 12 * choc;
  g.save(), g.translate(784, cy), rond(g, "#e8a04a", 0, 0, 36, 21), rond(g, "#e8a04a", -32, -12, 18), [-1, 1].forEach((k) => forme(g, "#e8a04a", (q) => (q.moveTo(-32 + k * 5, -26), q.lineTo(-32 + k * 13, -42), q.lineTo(-32 + k * 17, -20)))), ligne(g, "#e8a04a", 10, 30, 2, 50, -10, 48, -26 + 6 * sin(t * 2));
  for (const k of [-1, 1]) choc > 0.2 ? (rond(g, "#fff", -32 + k * 7, -13, 5.5), rond(g, INK, -32 + k * 7, -13, 2.6)) : ligne(g, INK, 3, -36 + k * 7, -13, -28 + k * 7, -13);
  g.restore();
  // A lamp that suffers.
  g.save(), g.translate(1010, bas - h), g.rotate(0.06 * sin(t * 1.8) + 0.4 * choc * sin(t * 14)), ligne(g, "#d9c7a4", 5, 0, 0, 0, 62), forme(g, "#ffcf6b", (q) => (q.moveTo(-20, 58), q.lineTo(20, 58), q.lineTo(52, 100), q.lineTo(-52, 100))), rond(g, "rgba(255,226,140,.18)", 0, 150, 190, 130), g.restore();
  if (o.table) boite(g, "#8d5a3b", 1000, bas - 120, 220, 18, 6), boite(g, "#7a4a2a", 1016, bas - 104, 16, 104), boite(g, "#7a4a2a", 1188, bas - 104, 16, 104), boite(g, "#fffaf0", 1062, bas - 126, 96, 8);
  if (o.lit) {
    // Tucked in, and not for long.
    g.save(), g.translate(596, bas - 96), g.scale(0.62, 0.62), g.rotate(-0.12), PLAFOND.tete(g, t, o), g.restore();
    forme(g, "#c0486e", (q) => (q.moveTo(612, bas - 86), q.bezierCurveTo(660, bas - 176, 760, bas - 160, 838, bas - 96), q.lineTo(850, bas - 34), q.lineTo(610, bas - 44)));
  } else plafond(g, o.x ?? 940, bas - (o.saute ?? 0) + (o.buste ? 84 : 0), o.table ? 0.64 : 0.7, t, o);
  // Floor for him, ceiling for us.
  g.fillStyle = "#5b341f", g.fillRect(x0, bas, w, 34);
  for (let i = 0; i < 9; i++) ligne(g, "#7a4a2a", 5, x0 + 12 + i * 122, bas + 8, x0 + 104 + i * 122, bas + 8), ligne(g, "#43240f", 3, x0 + i * 122, bas, x0 + i * 122, bas + 34);
  if (o.troue) forme(g, "#1d0a22", (q) => { for (let i = 0; i < 9; i++) q.lineTo((o.x ?? 940) - 78 + i * 19.5, bas + (i % 2 ? -9 : 5)); q.lineTo((o.x ?? 940) + 70, bas + 34), q.lineTo((o.x ?? 940) - 70, bas + 34); });
  g.restore(), g.restore();
}

// --- The pizza -----------------------------------------------------------------------------------------
export function garniture(g: G, k: (typeof GARNITURES)[number], x: number, y: number, r: number, t = 0) {
  if (k.miam) return miam(g, k.miam, x, y, r, 0.2);
  if (k.picto) return picto(g, k.picto, x, y, r, t);
  g.save(), g.translate(x, y), g.scale(r / 50, r / 50), chose(g, k.chose!, 0, 0, 50, t), g.restore();
}
/** Seen from above. `parts`: how many of the eight are left; `sur`: what is on it, each on its own share, falling as `u` goes. */
export function pizza(g: G, x: number, y: number, r: number, t: number, parts: number, sur: { k: (typeof GARNITURES)[number]; u: number }[] = []) {
  g.save(), g.translate(x, y);
  g.save(), g.beginPath(), g.moveTo(0, 0);
  if (parts >= 8) disc(g, 0, 0, r + 4);
  else g.arc(0, 0, r + 4, -PI / 2, -PI / 2 + (parts / 8) * TAU), g.closePath();
  g.clip();
  rond(g, "#c47a2c", 0, 0, r), rond(g, "#e2a04a", 0, -r * 0.02, r * 0.95), rond(g, "#d8432b", 0, 0, r * 0.84), rond(g, "#ffd15c", 0, 0, r * 0.8);
  for (let i = 0; i < 22; i++) rond(g, i % 3 ? "#fff0b8" : "#f2b23c", cos(i * 2.4) * r * 0.76 * ((i % 7) / 7 + 0.12), sin(i * 2.4) * r * 0.76 * ((i % 7) / 7 + 0.12), r * (0.05 + (i % 4) * 0.016));
  sur.forEach(({ k, u }, n) => {
    for (let i = 0; i < 4; i++) {
      const a = -PI / 2 + ((i * 2 + (n % 2) + 0.5) / 8) * TAU + n * 0.02, d = r * (n > 1 ? 0.24 : 0.54), q = clamp(u * 2.4 - i * 0.24);
      if (q > 0) garniture(g, k, cos(a) * d, sin(a) * d - (1 - q * q) * 420, r * (n > 1 ? 0.13 : 0.2) * lerp(1.7, 1, q), t);
    }
  });
  for (let i = 0; i < 4; i++) ligne(g, "rgba(150,70,20,.5)", 3, cos((i * PI) / 4) * r * 0.94, sin((i * PI) / 4) * r * 0.94, -cos((i * PI) / 4) * r * 0.94, -sin((i * PI) / 4) * r * 0.94);
  g.restore(), g.restore();
}
/** Where he says he is. */
export function perduOu(g: G, n: number, t: number, parle: number) {
  // Clipped by whoever calls: 640 by 420, around (0, 0).
  const nuit = g.createLinearGradient(0, -210, 0, 210);
  nuit.addColorStop(0, "#141a3c"), nuit.addColorStop(1, n === 1 ? "#1d5a78" : "#33406e");
  g.fillStyle = nuit, g.fillRect(-330, -220, 660, 440);
  for (let i = 0; i < 30; i++) rond(g, "rgba(255,255,255,.7)", ((i * 137) % 640) - 320, ((i * 61) % 200) - 210, 1.6 + (i % 3) * 0.6);
  if (n === 1) {
    // The sea. In the middle of the country.
    for (const [y, c] of [[70, "#1f7fa0"], [104, "#17627f"], [142, "#0f4a63"]] as const) forme(g, c, (q) => { q.moveTo(-330, 230); for (let x = -330; x <= 330; x += 15) q.lineTo(x, y + 9 * sin(x * 0.03 + t * 1.8 + y)); q.lineTo(330, 230); });
    boite(g, "#e9d29a", -330, 172, 660, 60, 20), forme(g, "#c95a3c", (q) => (q.moveTo(120, 78 + 5 * sin(t * 1.8)), q.lineTo(250, 78 + 5 * sin(t * 1.8)), q.lineTo(222, 112), q.lineTo(146, 112))), ligne(g, "#e9dcc3", 6, 184, 78, 184, -10), forme(g, "#fff6e2", (q) => (q.moveTo(190, -8), q.lineTo(238, 60), q.lineTo(190, 64)));
  } else {
    boite(g, "#2a4636", -330, 118, 660, 120), boite(g, "#4a4f63", -330, 158, 660, 80);
    for (let i = -3; i < 4; i++) boite(g, "#ffe9a8", i * 104 - 26, 190, 52, 7);
  }
  ligne(g, "#1d2238", 12, -196, 170, -196, -118, -150, -140), rond(g, "#ffe9a8", -142, -132, 15, 10), forme(g, "rgba(255,233,168,.16)", (q) => (q.moveTo(-156, -128), q.lineTo(-126, -128), q.lineTo(-14, 176), q.lineTo(-272, 176)));
  if (n === 0) hippo(g, 164, 168, t);
  if (n === 2) {
    // A small machine with a great sorrow.
    g.save(), g.translate(168, 24), g.rotate(0.05 * sin(t * 4)), ligne(g, INK, 12, 0, 84, 0, 140), boite(g, INK, -92, -74, 184, 158, 20), boite(g, "#a8e6c4", -76, -58, 152, 126, 10), ligne(g, "#3f8f6a", 9, -60, 54, -20, 20, 10, 34, 58, -34);
    yeux(g, 24, -14, 13, t), g.beginPath(), (g.strokeStyle = INK), (g.lineWidth = 6), g.arc(0, 36, 15, PI + 0.3, TAU - 0.3), g.stroke();
    for (let i = 0; i < 4; i++) { const q = (t * 0.9 + i * 0.25) % 1; g.globalAlpha = 1 - q, rond(g, "#5cc9ff", i % 2 ? 24 : -24, 2 + q * 96, 6, 9), (g.globalAlpha = 1); }
    g.restore();
  }
  scooter(g, -52, 176, 0.62, t, 0), livreur(g, -196 + 44, 178, 0.52, t, { parle, bras: [0.3, 2.3], tient: "telephone", vers: 0.6, joie: 0.2 });
}
const hippo = (g: G, x: number, y: number, t: number) => {
  g.save(), g.translate(x, y), g.scale(1.06, 1.06);
  const c = "#8f7fa8", f = "#7a6a94", b = 1 + 0.02 * sin(t * 2);
  rond(g, "rgba(0,0,0,.3)", 0, 4, 120, 14), rond(g, f, 40, -74, 104, 78 * b), boite(g, f, -30, -34, 38, 36, 12), boite(g, f, 76, -34, 38, 36, 12), rond(g, c, -46, -106, 66, 58), rond(g, "#a797c0", -74, -78, 66, 42);
  for (const k of [-1, 1]) rond(g, f, -50 + k * 34, -158, 13), rond(g, "#6a5a84", -78 + k * 18, -92, 7, 9), rond(g, "#fff", -52 + k * 21, -128, 13), rond(g, INK, -56 + k * 21, -127, 6), boite(g, c, -66 + k * 21, -142, 28, 11, 5);
  ligne(g, "#5a4a74", 5, -122, -64, -78, -52, -34, -62), boite(g, "#fff", -100, -62, 14, 15, 3), boite(g, "#fff", -66, -60, 14, 15, 3);
  // On holiday, clearly.
  rond(g, "#ffd98a", -44, -160, 62, 13), forme(g, "#ffd98a", (q) => (q.moveTo(-76, -162), q.quadraticCurveTo(-44, -222, -12, -162))), ligne(g, "#ff5d8f", 9, -73, -168, -15, -168);
  g.restore();
};
/** Facing right. */
export function scooter(g: G, x: number, y: number, k: number, t: number, vite: number, tourne = 1) {
  g.save(), g.translate(x, y + (vite ? 2 * sin(t * 40) : 0)), g.scale(k * tourne, k);
  for (const q of [-78, 78]) rond(g, INK, q, -26, 28), rond(g, "#c8cedb", q, -26, 12), ligne(g, "#8d99ae", 4, q + cos(t * vite * 14) * 11, -26 + sin(t * vite * 14) * 11, q - cos(t * vite * 14) * 11, -26 - sin(t * vite * 14) * 11);
  forme(g, "#e2343f", (q) => (q.moveTo(-116, -58), q.quadraticCurveTo(-92, -108, -22, -100), q.lineTo(-10, -46), q.lineTo(44, -46), q.lineTo(66, -148), q.lineTo(88, -148), q.lineTo(98, -44), q.quadraticCurveTo(20, -14, -44, -28), q.quadraticCurveTo(-70, -66, -116, -58)));
  boite(g, INK, -104, -118, 88, 20, 10), ligne(g, INK, 10, 74, -146, 58, -172), rond(g, "#ffe9a8", 94, -126, 11), boite(g, "#ffd23f", -132, -176, 62, 58, 7), write(g, "Pizza", -101, -146, { size: 19, color: "#d8352a" });
  if (vite) for (let i = 0; i < 3; i++) { const q = (t * 2 + i / 3) % 1; rond(g, `rgba(230,230,245,${0.6 * (1 - q)})`, -118 - q * 70, -34 - q * 14, 8 + q * 13); }
  g.restore();
}
/** Seen from above, for the map; `a`: where it goes, in quarters. */
export function poule(g: G, x: number, y: number, r: number, t: number, d = 1) {
  g.save(), g.translate(x, y - abs(sin(t * 9)) * r * 0.2), g.scale((r / 40) * d, r / 40);
  for (const k of [-1, 1]) ligne(g, "#ff9f1c", 5, k * 7, 20, k * 7 + 9 * sin(t * 18 + k * 1.6), 38);
  rond(g, "#fffaf0", -4, 2, 29, 24), forme(g, "#fffaf0", (q) => (q.moveTo(-24, -4), q.lineTo(-48, -28), q.lineTo(-18, -20))), rond(g, "#e9e0f5", -8, 4, 15, 11, 0.2), rond(g, "#fffaf0", 19, -20, 15), rond(g, "#ff3b4e", 17, -37, 6), rond(g, "#ff3b4e", 25, -35, 6), rond(g, "#ff3b4e", 30, -8, 5, 7);
  forme(g, "#ff9f1c", (q) => (q.moveTo(31, -24), q.lineTo(47, -18), q.lineTo(31, -14))), rond(g, INK, 22, -23, 3.2);
  g.restore();
}

// --- His mother ----------------------------------------------------------------------------------------
/** A bust, in an oval 200 wide around (0, 0). */
export function maman(g: G, t: number, parle: number) {
  const b = 4 * sin(t * 1.6), P = "#ff9fb8", O = "#ef7f9f";
  rond(g, "#e8739a", 0, 210, 130, 96), rond(g, "#fff6e2", 0, 128, 74, 13);
  for (let i = 0; i < 7; i++) rond(g, "#fff", -48 + i * 16, 130 + 9 * sin((i / 6) * PI), 9);
  g.strokeStyle = P, (g.lineWidth = 48), (g.lineCap = "round"), g.beginPath(), g.moveTo(6, 132), g.bezierCurveTo(74, 80, -58, 40, -12, -34 + b), g.stroke();
  g.save(), g.translate(-12, -58 + b), g.rotate(0.05 * sin(t * 2.3) + parle * 0.05);
  rond(g, P, 0, 0, 62, 55);
  // Curlers. One has always been there.
  for (const [x, y, c] of [[-44, -36, "#5cc9ff"], [-16, -54, "#ffd23f"], [16, -54, "#5cc9ff"], [44, -36, "#ffd23f"], [0, -78, "#3ddcc0"]] as const) boite(g, c, x - 17, y - 13, 34, 26, 10), ligne(g, "rgba(255,255,255,.7)", 3, x - 9, y - 7, x - 9, y + 7), ligne(g, "rgba(255,255,255,.7)", 3, x + 3, y - 7, x + 3, y + 7);
  yeux(g, 22, -6, 15, t, -0.4);
  g.strokeStyle = "#7a2c86", (g.lineWidth = 6);
  for (const k of [-1, 1]) disc(g, k * 23, -6, 22), g.stroke(), ligne(g, "#7a2c86", 6, k * 42, -18, k * 56, -28);
  const o = 5 + parle * 20;
  forme(g, "#fff0e2", (q) => (q.moveTo(-24, 16), q.quadraticCurveTo(0, 6, 24, 16), q.quadraticCurveTo(12, 48, -4, 54), q.quadraticCurveTo(-20, 42, -24, 16))), forme(g, INK, (q) => (q.moveTo(-14, 40), q.quadraticCurveTo(0, 38, 10, 34), q.quadraticCurveTo(6, 58, -6, 60)));
  if (parle > 0.06) rond(g, "#7a1c33", 0, 30 + o * 0.3, 13, o * 0.55);
  rond(g, O, -46, 18, 11, 8), rond(g, O, 46, 18, 11, 8);
  g.restore();
  // Held the wrong way up.
  g.save(), g.translate(62, -46 + b), g.rotate(0.24), boite(g, INK, -15, -46, 32, 92, 14), rond(g, INK, 1, -46, 24, 17), rond(g, INK, 1, 46, 24, 17), g.restore();
}

// --- The pocket of a flamingo ---------------------------------------------------------------------------
export interface Bulle {
  mot: string;
  /** His. */
  moi: boolean;
  de: number;
}
/** His telephone, in large. `ecrit`: the other one is writing. */
export function mobile(g: G, x: number, y: number, w: number, h: number, qui: string, c: string, rond_: string, bulles: Bulle[], now: number, ecrit: boolean, decale: { y: number }) {
  boite(g, "rgba(0,0,0,.4)", x - w / 2 + 6, y - h / 2 + 16, w, h, 54), boite(g, "#17101f", x - w / 2, y - h / 2, w, h, 54);
  g.save(), box(g, x - w / 2 + 14, y - h / 2 + 14, w - 28, h - 28, 42), g.clip();
  g.fillStyle = "#f4effa", g.fillRect(x - w / 2, y - h / 2, w, h);
  const haut = y - h / 2 + 118, bas = y + h / 2 - 34, taille = 34, sizes = bulles.map((b) => {
    g.font = `600 ${taille}px 'Archivo Variable', sans-serif`;
    const l: string[] = [];
    let cur = "";
    for (const m of b.mot.split(" ")) (cur && g.measureText(`${cur} ${m}`).width > w * 0.62 ? (l.push(cur), (cur = m)) : (cur = cur ? `${cur} ${m}` : m));
    l.push(cur);
    return { l, w: max(...l.map((s) => g.measureText(s).width)) + 44, h: l.length * 41 + 26 };
  }), total = sizes.reduce((s, b) => s + b.h + 14, 0) + (ecrit ? 74 : 0);
  decale.y += (max(0, total - (bas - haut - 16)) - decale.y) * 0.16;
  let cy = haut + 16 - decale.y;
  bulles.forEach((b, i) => {
    const s = sizes[i], k = smooth((now - b.de) * 5), bx = b.moi ? x + w / 2 - 34 - s.w : x - w / 2 + 34;
    g.save(), g.translate(b.moi ? bx + s.w : bx, cy + s.h), g.scale(max(0.01, k), max(0.01, k)), g.translate(b.moi ? -bx - s.w : -bx, -cy - s.h);
    boite(g, b.moi ? "#ff5d8f" : "#fff", bx, cy, s.w, s.h, 26);
    s.l.forEach((m, n) => write(g, m, bx + 22, cy + 34 + n * 41, { size: taille, family: "'Archivo Variable', sans-serif", weight: 600, color: b.moi ? "#fff" : INK, align: "left" }));
    g.restore();
    cy += s.h + 14;
  });
  if (ecrit) boite(g, "#fff", x - w / 2 + 34, cy, 112, 58, 28), [0, 1, 2].forEach((i) => rond(g, `rgba(43,18,48,${0.35 + 0.35 * sin(now * 7 - i)})`, x - w / 2 + 64 + i * 26, cy + 29, 8));
  g.fillStyle = "#fff", g.fillRect(x - w / 2, y - h / 2, w, 104), (g.fillStyle = "rgba(43,18,48,.12)"), g.fillRect(x - w / 2, y - h / 2 + 104, w, 3);
  rond(g, c, x - w / 2 + 72, y - h / 2 + 62, 31), write(g, rond_, x - w / 2 + 72, y - h / 2 + 64, { size: rond_.length > 1 ? 27 : 36, color: "#fff" });
  write(g, qui, x - w / 2 + 118, y - h / 2 + 64, { size: min(36, (36 * 19) / max(19, qui.length)), family: "'Archivo Variable', sans-serif", weight: 700, color: INK, align: "left", w: w - 160, rows: 1 });
  g.restore();
}
