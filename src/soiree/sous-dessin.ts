// Beer mats, what one stands on them, and the matches one reads them by.
import { JUS } from "./jus";
import { LOUCHES } from "./mots-sous";
import { box, clamp, cos, disc, floor, lerp, max, min, PI, sin, TAU, write, type G } from "./pinceau";
import type { Cle } from "./sous";
import type { Mode } from "./textes";
import { forme, INK, pave, rond, toileDe, trait } from "./traits";

export const BW = 276, BH = 104;
/** Six breweries that never existed: paper, ink, second ink. */
const MARQUES = [["#f4e6c8", "#b3263a", "#e8b04a"], ["#eef0dc", "#1f6b4c", "#e0793a"], ["#f7e3cf", "#2a4f8f", "#e6b93f"], ["#f2dfd6", "#8a2a6a", "#ef8fae"], ["#efe6c4", "#7a4a16", "#4fa39a"], ["#e6ecec", "#22495e", "#e4574a"]] as const;
/** What is printed in the medallion, in a circle of radius 30. */
const DESSINS: ((g: G, a: string, b: string) => void)[] = [
  // A flamingo, of course.
  (g, a, b) => { rond(g, b, -2, 4, 14, 9, -0.2), trait(g, a, 4.5, 8, 0, 14, -8, 6, -15, 12, -21), rond(g, a, 12, -21, 4.5), forme(g, a, 15, -22, 23, -17, 15, -17), trait(g, a, 2.6, -2, 12, -2, 27), trait(g, a, 2.6, 3, 12, -5, 19); },
  // A tankard.
  (g, a, b) => { pave(g, b, -13, -9, 22, 30, 3), rond(g, "#fffaf0", -10, -10, 7), rond(g, "#fffaf0", -1, -13, 8), rond(g, "#fffaf0", 7, -9, 6), (g.strokeStyle = a), (g.lineWidth = 4.5), g.beginPath(), g.arc(11, 6, 8, -PI / 2, PI / 2), g.stroke(), trait(g, a, 3, -7, -2, -7, 15), trait(g, a, 3, 1, -2, 1, 15); },
  // An anchor.
  (g, a, b) => { trait(g, a, 5, 0, -14, 0, 20), trait(g, a, 5, -9, -6, 9, -6), (g.lineWidth = 5), g.beginPath(), g.arc(0, 4, 17, 0.25, PI - 0.25), g.stroke(), (g.strokeStyle = b), (g.lineWidth = 4), disc(g, 0, -20, 5), g.stroke(); },
  // Lips.
  (g, a, b) => { g.fillStyle = b, g.beginPath(), g.moveTo(-23, 0), g.bezierCurveTo(-14, -17, -6, -17, 0, -10), g.bezierCurveTo(6, -17, 14, -17, 23, 0), g.bezierCurveTo(12, 21, -12, 21, -23, 0), g.fill(), (g.strokeStyle = a), (g.lineWidth = 3.4), g.beginPath(), g.moveTo(-20, 0), g.quadraticCurveTo(0, 8, 20, 0), g.stroke(); },
  // An eye that has seen things.
  (g, a, b) => { g.fillStyle = "#fffaf0", g.beginPath(), g.moveTo(-25, 0), g.quadraticCurveTo(0, -24, 25, 0), g.quadraticCurveTo(0, 24, -25, 0), g.fill(), (g.strokeStyle = a), (g.lineWidth = 3.6), g.stroke(), rond(g, b, 0, 0, 9.5), rond(g, a, 0, 0, 4.5); },
  // A cockerel's comb, or a crown: nobody agrees.
  (g, a, b) => { forme(g, a, -21, 14, -24, -12, -11, 1, 0, -19, 11, 1, 24, -12, 21, 14), pave(g, b, -21, 12, 42, 8, 2); for (const x of [-24, 0, 24]) rond(g, b, x, x ? -14 : -21, 4); },
];
const bocks = new Map<number, HTMLCanvasElement>(), Z = 1.4;
/** One mat, printed once: the word, and somebody's advertisement. */
export function bock(m: number): HTMLCanvasElement {
  const deja = bocks.get(m);
  if (deja) return deja;
  const [p, a, b] = MARQUES[(m * 7 + floor(m / 6)) % 6], mot = LOUCHES[m][0], c = toileDe(BW * Z, BH * Z, (g) => {
    g.scale(Z, Z), pave(g, "#a98d68", 1, 3, BW - 2, BH - 4, 17), pave(g, p, 1, 1, BW - 2, BH - 6, 17);
    // Cardboard has a grain, and it has been wet.
    g.save(), box(g, 1, 1, BW - 2, BH - 6, 17), g.clip();
    let n = m * 911 + 7;
    const h = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 46; i++) (g.fillStyle = h() < 0.5 ? "rgba(120,80,40,.09)" : "rgba(255,255,255,.22)"), g.fillRect(h() * BW, h() * BH, 3 + h() * 16, 1.3);
    if (m % 3 === 0) (g.strokeStyle = "rgba(120,72,30,.16)"), (g.lineWidth = 5), disc(g, 90 + h() * 150, 20 + h() * 60, 46), g.stroke();
    g.restore();
    (g.strokeStyle = a), (g.lineWidth = 3), box(g, 8, 8, BW - 16, BH - 20, 11), g.stroke(), (g.strokeStyle = b), (g.lineWidth = 1.6), box(g, 12.5, 12.5, BW - 25, BH - 29, 8), g.stroke();
    g.save(), g.translate(50, BH / 2 - 2), rond(g, "rgba(255,255,255,.45)", 0, 0, 33), g.scale(0.96, 0.96), g.lineCap = g.lineJoin = "round", DESSINS[(m * 5 + 2) % 6](g, a, b), g.restore();
    g.font = "400 34px Shrikhand, serif";
    write(g, mot, 172, BH / 2 + 1, { size: min(34, (34 * 170) / g.measureText(mot).width), rows: 1, color: "#26131f" });
  });
  return bocks.set(m, c), c;
}
/** The same one, afterwards. */
let brulure: HTMLCanvasElement | null = null;
export const carbone = () => (brulure ??= toileDe(BW, BH, (g) => {
  let n = 77;
  const h = () => (n = (n * 16807) % 2147483647) / 2147483647;
  g.fillStyle = "#120a0c", g.beginPath();
  for (let i = 0; i <= 40; i++) { const u = (i / 40) * TAU, x = clamp(cos(u) * 1.3, -1, 1), y = clamp(sin(u) * 1.3, -1, 1), k = 0.9 + 0.1 * h(); g.lineTo(BW / 2 + x * (BW / 2 - 4) * k, BH / 2 + y * (BH / 2 - 4) * k); }
  g.fill();
  for (let i = 0; i < 60; i++) (g.fillStyle = h() < 0.3 ? "rgba(255,110,40,.5)" : "rgba(120,110,120,.28)"), g.fillRect(20 + h() * (BW - 40), 10 + h() * (BH - 22), 2 + h() * 9, 1.6);
}));
/** What is stood on a mat once it has been found: seen from the stool. */
export function pose(g: G, mode: Mode, x: number, y: number, c: string, t: number, k = 1) {
  g.save(), g.translate(x, y), g.scale(k, k), rond(g, "rgba(0,0,0,.35)", 4, 34, 34, 9);
  if (mode === "nuage") {
    // An ashtray, and what is thinking in it.
    rond(g, INK, 0, 20, 41, 19), rond(g, c, 0, 17, 38, 16), rond(g, INK, 0, 14, 28, 10), rond(g, "#6c6470", 0, 16, 23, 6), trait(g, "#fff6e2", 7, -6, 13, 24, -4), trait(g, "#ff7a2c", 7, -10, 15, -6, 13);
    (g.strokeStyle = "rgba(226,240,214,.5)"), (g.lineWidth = 4), g.beginPath(), g.moveTo(-10, 10); for (let i = 1; i < 8; i++) g.lineTo(-10 + 8 * sin(t * 2 + i * 0.9) * (i / 6), 10 - i * 8); g.stroke();
  } else {
    const [clair, , creme] = JUS[mode];
    pave(g, INK, -25, -36, 50, 72, 9), pave(g, "rgba(255,255,255,.35)", -22, -33, 44, 66, 7), pave(g, clair, -21, mode === "verre" ? -20 : -14, 42, mode === "verre" ? 52 : 46, 6);
    if (mode === "verre") for (const [a, b, r] of [[-15, -24, 10], [-2, -29, 12], [13, -24, 10], [4, -20, 11]]) rond(g, creme, a, b, r);
    else pave(g, "rgba(255,255,255,.7)", -12, -11, 15, 14, 3), pave(g, "rgba(255,255,255,.55)", 3, -4, 13, 12, 3);
    for (let i = 0; i < 4; i++) { const v = (t * 0.4 + i * 0.27) % 1; rond(g, "rgba(255,255,255,.6)", -12 + i * 8, 28 - 40 * v, 2.2); }
    (g.strokeStyle = INK), (g.lineWidth = 8), g.beginPath(), g.arc(27, 2, 13, -PI / 2, PI / 2), g.stroke(), (g.strokeStyle = c), (g.lineWidth = 4), g.stroke(), pave(g, c, -25, 27, 50, 9, 4), pave(g, "rgba(255,255,255,.45)", -16, -8, 5, 30, 2);
  }
  g.restore();
}
/** What was read here and was nothing: a ring, in the colour of whoever had given the word. */
export function rondelle(g: G, x: number, y: number, r: number, c: string, u: number) {
  if (u <= 0) return;
  g.save(), (g.globalAlpha *= 0.85), (g.strokeStyle = c), (g.lineWidth = r * 0.2), g.lineCap = "round", g.beginPath(), g.arc(x, y, r, 0.3, 0.3 + TAU * 0.93 * min(1, u)), g.stroke(), trait(g, c, r * 0.2, x - r * 0.42, y - r * 0.42, x + r * 0.42, y + r * 0.42), trait(g, c, r * 0.2, x + r * 0.42, y - r * 0.42, x - r * 0.42, y + r * 0.42), g.restore();
}
const flamme = (g: G, x: number, y: number, h: number, t: number) => {
  for (const [c, k] of [["#ff5a1f", 1], ["#ffb01f", 0.7], ["#fff3b8", 0.4]] as const) {
    const w = h * 0.28 * k, l = h * k * (1 + 0.1 * sin(t * 21 + k * 5)), s = h * 0.1 * sin(t * 9 + k * 2);
    g.fillStyle = c, g.beginPath(), g.moveTo(x, y + w * 0.7), g.bezierCurveTo(x - w * 1.5, y + w * 0.3, x - w * 0.8, y - l * 0.45, x + s, y - l), g.bezierCurveTo(x + w * 0.9, y - l * 0.4, x + w * 1.4, y + w * 0.3, x, y + w * 0.7), g.fill();
  }
};
/** A match. `reste`: 1 new, 0 black to the end; `feu`: whether it is burning now. */
export function allumette(g: G, x: number, y: number, l: number, reste: number, feu: boolean, t: number, a = 0) {
  g.save(), g.translate(x, y), g.rotate(a), g.lineCap = "round";
  const w = max(5, l * 0.075), brule = 1 - reste, bas = l / 2, haut = -l / 2, yf = lerp(haut, bas - w * 2, brule), plie = brule * l * 0.16;
  if (reste > 0.02) trait(g, INK, w + 5, 0, yf, 0, bas), trait(g, "#e8c48a", w, 0, yf, 0, bas), trait(g, "rgba(255,255,255,.4)", w * 0.25, -w * 0.25, yf, -w * 0.25, bas);
  if (brule > 0.02) (g.strokeStyle = "#17100f"), (g.lineWidth = w * 0.8), g.beginPath(), g.moveTo(0, yf), g.quadraticCurveTo(0, lerp(yf, haut, 0.6), plie, lerp(haut, yf, 0.12)), g.stroke();
  if (brule <= 0.02) rond(g, INK, 0, haut, w * 1.15 + 2, w * 1.5 + 2), rond(g, "#e4382f", 0, haut, w * 1.15, w * 1.5), rond(g, "rgba(255,255,255,.5)", -w * 0.4, haut - w * 0.4, w * 0.3);
  if (feu) flamme(g, 0, yf, l * 0.5, t);
  g.restore();
}
/** Fire along a mat: `k` from nothing to everything. */
export function brasier(g: G, x: number, y: number, w: number, h: number, t: number, k: number) {
  if (k <= 0) return;
  for (let i = 0; i < 9; i++) flamme(g, x + ((i + 0.5) / 9) * w + 5 * sin(t * 6 + i), y + h * (0.55 + 0.4 * ((i * 5) % 3) / 2), (70 + 34 * sin(i * 2.7 + t * 4)) * k, t + i * 1.7);
}
/** Colours of the key, for whoever gives the words. */
export const COULEURS: Record<Cle, string> = { oui: "#57c98a", mort: "#e4382f", non: "#8d8295" };
/** The poster of the back room. */
export function vignetteSous(g: G, u: number) {
  g.save(), g.translate(0, -46), g.scale(0.62, 0.62);
  ([[90, -86, 58, -0.12], [8, -96, -62, 0.09], [58, 28, 6, -0.05]] as const).forEach(([m, x, y, a], i) => (g.save(), g.translate(x + 22, y + 3 * sin(u * 2 + i * 2)), g.rotate(a), g.drawImage(bock(m), -BW / 2, -BH / 2, BW, BH), g.restore()));
  pose(g, "verre", 124, 66, "#5cc9ff", u, 1.25), g.restore(), allumette(g, 122, -78, 92, 0.72 + 0.1 * sin(u), true, u, 0.24);
}
