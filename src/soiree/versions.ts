// A round one knows, with something changed: which one tonight, and what has to be drawn for it.
import type { Jeu } from "./jeu";
import { keep, kept } from "./fil";
import { masque, neutre } from "./masque";
import { VERSIONS } from "./mots-versions";
import { abs, atan2, back, box, clamp, cos, disc, lerp, max, min, PI, random, sin, TAU, type G } from "./pinceau";
import type { Ronde } from "./textes";

const vues = (): Record<string, number> => {
  try {
    return JSON.parse(kept("soiree.versions") ?? "{}");
  } catch {
    return {};
  }
};
/** The number of the version for this round, if there is to be one: never the first time one plays it. */
export function version(r: Ronde, fois: number, h: () => number = random): number | null {
  const n = VERSIONS.findIndex((v) => v.r === r), force = kept("soiree.version");
  if (n < 0) return null;
  if (force) return force === VERSIONS[n].id ? n : null;
  return fois > 0 && h() < ((vues()[VERSIONS[n].id] ?? 0) * 2 < fois ? 0.8 : 0.35) ? n : null;
}
export const vue = (n: number) => {
  const l = vues(), { id } = VERSIONS[n];
  keep("soiree.versions", JSON.stringify({ ...l, [id]: (l[id] ?? 0) + 1 }));
};
export const est = (j: Jeu, id: string) => j.version === id;

/** Marcel's face, small, for when he plays too. */
export function binette(g: G, x: number, y: number, r: number, t: number) {
  if (r <= 0) return;
  g.save(), g.translate(x, y), g.fillStyle = "#3a1440", disc(g, 0, 0, r), g.fill(), g.beginPath(), disc(g, 0, 0, r * 0.93), g.clip();
  g.fillStyle = "#7fd0c4", g.fillRect(-r, -r, r * 2, r * 2);
  g.scale(r / 175, r / 175), g.translate(-10, 6), masque(g, neutre(), t), g.restore();
}
export interface Matou {
  x: number;
  y: number;
  a: number;
  sens: number;
  marche: boolean;
  /** 0..1: the paw, out. */
  patte: number;
}
/** The neighbour's cat: ginger, round, and sure of itself. */
export function matou(g: G, m: Matou, t: number) {
  const pas = m.marche ? sin(t * 13) : 0, f = (c: string, ...a: [number, number, number, number?, number?]) => ((g.fillStyle = c), disc(g, ...a), g.fill());
  g.save(), g.translate(m.x, m.y), g.rotate(m.a), g.scale(m.sens, 1), (g.lineCap = g.lineJoin = "round");
  g.strokeStyle = "#d9762a", (g.lineWidth = 13), g.beginPath(), g.moveTo(-44, -34), g.quadraticCurveTo(-92, -40 + 10 * sin(t * 2.4), -84 + 9 * sin(t * 2.4), -96), g.stroke();
  for (const [x, d] of [[-32, 1], [-14, -1], [18, -1], [34, 1]]) g.lineWidth = 14, g.beginPath(), g.moveTo(x, -26), g.lineTo(x + 7 * pas * d, -5), g.stroke();
  f("#f0923c", 0, -40, 50, 28), f("#ffd9a8", 4, -26, 36, 12);
  g.strokeStyle = "#c9621c", (g.lineWidth = 6);
  for (const x of [-28, -12, 4]) g.beginPath(), g.moveTo(x, -66 + abs(x) * 0.12), g.quadraticCurveTo(x + 5, -54, x + 1, -44), g.stroke();
  if (m.patte > 0) (g.strokeStyle = "#f0923c"), (g.lineWidth = 15), g.beginPath(), g.moveTo(34, -34), g.lineTo(lerp(38, 92, m.patte), -40 - 10 * sin(m.patte * PI)), g.stroke(), f("#fff6e2", lerp(38, 92, m.patte), -40 - 10 * sin(m.patte * PI), 9);
  g.translate(44, -66 + 2 * sin(t * 2)), g.rotate(m.patte * 0.1);
  g.fillStyle = "#e2832f";
  for (const s of [-1, 1]) g.beginPath(), g.moveTo(s * 26, -10), g.lineTo(s * 25, -44), g.lineTo(s * 5, -24), g.fill();
  f("#f0923c", 0, 0, 31, 27), f("#ffe3bd", 6, 12, 15, 10), f("#e0567d", 6, 7, 5, 3.6);
  g.strokeStyle = "#c9621c", (g.lineWidth = 5);
  for (const x of [-9, 1, 11]) g.beginPath(), g.moveTo(x, -25), g.lineTo(x * 0.8, -16), g.stroke();
  const clin = sin(t * 0.8) > 0.97 ? 0.12 : m.patte ? 0.55 : 1;
  for (const x of [-7, 17]) f("#f7ffd0", x, -4, 8.5, 9 * clin), f("#1c1424", x + 1, -4, 2.8, 8 * clin);
  g.strokeStyle = "rgba(255,255,255,.8)", (g.lineWidth = 2);
  for (const s of [-1, 1]) for (const k of [-1, 1]) g.beginPath(), g.moveTo(6 + s * 14, 9), g.lineTo(6 + s * 38, 9 + k * 6), g.stroke();
  g.restore();
}
/** A tea towel over a glass one is not to see. `part`: pulled off. */
export function torchon(g: G, x: number, haut: number, bas: number, r: number, t: number, part: number) {
  if (part >= 1) return;
  g.save(), g.translate(x + part * 620, haut - part * 260), g.rotate(part * 0.9), (g.globalAlpha = 1 - part ** 3);
  const h = bas - haut + 34, forme = () => {
    g.beginPath(), g.moveTo(-r - 18, -26), g.quadraticCurveTo(0, -58, r + 18, -26);
    for (let i = 0; i <= 8; i++) g.lineTo(lerp(r + 34, -r - 34, i / 8), h + 13 * sin(i * 2.1 + t * 1.6) * (i % 2 ? 1 : -1));
    g.closePath();
  };
  g.fillStyle = "rgba(0,0,0,.3)", g.save(), g.translate(9, 12), forme(), g.fill(), g.restore();
  g.fillStyle = "#fff6e2", forme(), g.fill(), g.save(), forme(), g.clip();
  g.fillStyle = "rgba(216,38,79,.5)";
  for (let i = -5; i < 6; i++) g.fillRect(i * 52 - 11, -80, 22, h + 160);
  for (let i = -1; i < 9; i++) g.fillRect(-r - 80, i * 52 - 11, r * 2 + 160, 22);
  for (let i = 0; i < 5; i++) (g.fillStyle = "rgba(60,10,40,.09)"), g.beginPath(), g.moveTo((i - 2) * 76, -60), g.quadraticCurveTo((i - 2) * 88 + 16, h * 0.5, (i - 2) * 96, h + 40), g.lineTo((i - 2) * 96 + 26, h + 40), g.quadraticCurveTo((i - 2) * 88 + 34, h * 0.4, (i - 2) * 76 + 9, -60), g.fill();
  g.restore(), g.restore();
}
/** Something red one should have looked at twice. */
export function piment(g: G, x: number, y: number, r: number, a: number) {
  g.save(), g.translate(x, y), g.rotate(a), g.scale(r / 50, r / 50), (g.lineCap = "round");
  g.fillStyle = "#e0142f", g.beginPath(), g.moveTo(-44, -16), g.quadraticCurveTo(-30, -36, -8, -24), g.quadraticCurveTo(30, -6, 58, 32), g.quadraticCurveTo(4, 36, -34, 12), g.quadraticCurveTo(-50, 2, -44, -16), g.fill();
  g.strokeStyle = "rgba(255,255,255,.7)", (g.lineWidth = 6), g.beginPath(), g.moveTo(-26, -14), g.quadraticCurveTo(4, -8, 26, 12), g.stroke();
  g.strokeStyle = "#3f9e4d", (g.lineWidth = 11), g.beginPath(), g.moveTo(-40, -20), g.quadraticCurveTo(-52, -34, -44, -48), g.stroke();
  g.restore();
}
/** Out of a mouth, for a while. */
export function flammes(g: G, x: number, y: number, r: number, t: number, k: number) {
  if (k <= 0) return;
  g.save(), g.translate(x, y);
  for (const [c, s] of [["#ff5a1f", 1], ["#ffb01f", 0.68], ["#fff0a0", 0.36]] as const) {
    g.fillStyle = c, g.beginPath();
    for (let i = 0; i <= 12; i++) {
      const q = (i / 12) * TAU, w = r * s * k * (1 + 0.2 * sin(t * 17 + i * 2.4));
      g.lineTo(sin(q) * w * 0.55, -cos(q) * w * (cos(q) > 0 ? 1.7 : 0.55));
    }
    g.fill();
  }
  g.restore();
}
/** Cold: a skin of ice over what lies there, and what shines on it. */
export function glace(g: G, x: number, y: number, r: number, k: number, t: number) {
  g.save();
  g.fillStyle = "rgba(190,235,255,.42)", disc(g, x, y, r, r * k), g.fill();
  g.beginPath(), disc(g, x, y, r, r * k), g.clip(), (g.strokeStyle = "rgba(255,255,255,.55)"), (g.lineCap = "round");
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4, q = r * (0.25 + 0.1 * i), px = x + cos(a) * q, py = y + sin(a) * q * k;
    g.lineWidth = 5, g.beginPath(), g.moveTo(px - 34, py + 9), g.lineTo(px + 34, py - 9), g.stroke(), (g.lineWidth = 3), g.beginPath(), g.moveTo(px - 12, py + 20), g.lineTo(px + 30, py + 9), g.stroke();
  }
  g.restore(), (g.fillStyle = "#fff");
  for (let i = 0; i < 9; i++) {
    const s = max(0, sin(t * 2.2 + i * 1.7)) * 9, a = i * 0.7 + 0.2, px = x + cos(a) * r * 0.86, py = y + sin(a) * r * k * 0.86;
    g.beginPath(), g.moveTo(px, py - s * 1.6), g.lineTo(px + s * 0.3, py), g.lineTo(px, py + s * 1.6), g.lineTo(px - s * 0.3, py), g.fill(), g.beginPath(), g.moveTo(px - s * 1.6, py), g.lineTo(px, py + s * 0.3), g.lineTo(px + s * 1.6, py), g.lineTo(px, py - s * 0.3), g.fill();
  }
}
/** Two pairs of eyes, in the dark. */
export function yeux(g: G, x: number, y: number, r: number, t: number, vers: number, peur = 0) {
  const clin = sin(t * 0.7 + x) > 0.975 ? 0.08 : 1;
  for (const s of [-1, 1]) {
    g.fillStyle = "#fff6e2", disc(g, x + s * r * 0.62, y, r * 0.5, r * 0.6 * clin * (1 + peur * 0.2)), g.fill();
    if (clin === 1) g.fillStyle = "#140a1c", disc(g, x + s * r * 0.62 + vers * r * 0.17, y + r * 0.05, r * 0.2 * (1 - peur * 0.3)), g.fill();
  }
}
/** A clock that shows what it likes: seven segments, and a bad temper. */
export function chiffres(g: G, n: number, x: number, y: number, h: number, c: string) {
  const SEG = [0x77, 0x24, 0x5d, 0x6d, 0x2e, 0x6b, 0x7b, 0x25, 0x7f, 0x6f], s = String(max(0, n)), w = h * 0.56, e = h * 0.11;
  g.save(), g.translate(x - (s.length * (w + e * 1.7) - e * 1.7) / 2, y - h / 2);
  for (const d of s) {
    const m = SEG[Number(d)] ?? 0, barre = (on: number, a: number, b: number, l: number, p: number) => ((g.fillStyle = on ? c : "rgba(255,255,255,.05)"), box(g, a, b, l, p, e / 2), g.fill());
    barre(m & 1, e, 0, w - e * 2, e), barre(m & 2, 0, e, e, h / 2 - e * 1.5), barre(m & 4, w - e, e, e, h / 2 - e * 1.5), barre(m & 8, e, h / 2 - e / 2, w - e * 2, e);
    barre(m & 16, 0, h / 2 + e / 2, e, h / 2 - e * 1.5), barre(m & 32, w - e, h / 2 + e / 2, e, h / 2 - e * 1.5), barre(m & 64, e, h - e, w - e * 2, e);
    g.translate(w + e * 1.7, 0);
  }
  g.restore();
}
/** An arrow that goes round between two people who change places. `u`: since when. */
export function echange(g: G, x: number, y: number, r: number, u: number, c: string) {
  if (u < 0 || u > 1.3) return;
  const k = back(u * 4), a = u * 5;
  g.save(), g.translate(x, y), g.scale(k, k), (g.globalAlpha = clamp((1.3 - u) * 3)), (g.strokeStyle = g.fillStyle = c), (g.lineWidth = r * 0.2), (g.lineCap = "round");
  for (const s of [0, PI]) {
    const e = a + s + 2.3;
    g.beginPath(), g.arc(0, 0, r, a + s, e), g.stroke();
    g.save(), g.translate(cos(e) * r, sin(e) * r), g.rotate(e + PI / 2), g.beginPath(), g.moveTo(r * 0.42, 0), g.lineTo(-r * 0.1, -r * 0.34), g.lineTo(-r * 0.1, r * 0.34), g.fill(), g.restore();
  }
  g.restore();
}
/** Leaves in a gale. */
export function rafale(g: G, vent: number, t: number) {
  const n = min(16, abs(vent) * 14);
  for (let i = 0; i < n; i++) {
    const q = (t * (0.35 + (i % 4) * 0.09) + i * 0.29) % 1, x = vent > 0 ? lerp(430, 1590, q) : lerp(1590, 430, q), y = 130 + ((i * 83) % 560) + 40 * sin(q * 9 + i);
    g.save(), g.translate(x, y), g.rotate(atan2(sin(q * 9 + i), 1) + t * 5 + i), (g.fillStyle = ["#e08a2c", "#c9552b", "#8fae3f"][i % 3]), (g.globalAlpha = sin(q * PI)), disc(g, 0, 0, 15, 7), g.fill(), g.restore();
  }
}
