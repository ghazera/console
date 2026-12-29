// What is drawn both on the wall and in the hand: the cooker that gets angry, and those who run.
import { box, disc, floor, lerp, min, sin, TAU, type G } from "../pinceau";
import type { Tete } from "../textes";
import { TEINTES, tete } from "../tetes";
import { INK, pave, rond, trait } from "../traits";

/** `f`: how angry, 0..1; `v`: how far the lid is screwed. */
export function cocotte(g: G, x: number, y: number, k: number, t: number, f: number, v = 1, a = 0) {
  g.save(), g.translate(x + f * 5 * sin(t * 47), y + f * 3 * sin(t * 61)), g.rotate(a + f * 0.05 * sin(t * 33)), g.scale(k * (1 + 0.05 * f * sin(t * 18)), k);
  // Steam, more and more of it.
  for (let i = 0; i < 4 + 6 * f; i++) { const u = (t * (0.7 + f) + i * 0.137) % 1; g.fillStyle = `rgba(255,255,255,${(0.5 - 0.5 * u) * (0.35 + 0.65 * f)})`, disc(g, 18 * sin(i * 3 + t * 2) * (0.4 + u) + (i % 2 ? 1 : -1) * u * 34, -112 - u * (60 + 90 * f), 10 + u * 26), g.fill(); }
  rond(g, "rgba(0,0,0,.3)", 5, 74, 104, 17);
  const c = g.createLinearGradient(-100, 0, 100, 0), r = floor(lerp(150, 255, f)), b = floor(lerp(170, 90, f));
  c.addColorStop(0, `rgb(${r - 50},${b - 45},${b - 25})`), c.addColorStop(0.35, `rgb(${min(255, r + 70)},${b + 60},${b + 70})`), c.addColorStop(1, `rgb(${r - 70},${b - 65},${b - 45})`);
  for (const s of [-1, 1]) pave(g, INK, s > 0 ? 88 : -132, -30, 44, 20, 8);
  g.fillStyle = c, box(g, -98, -48, 196, 122, 26), g.fill(), pave(g, "rgba(0,0,0,.16)", -98, 40, 196, 10, 2);
  g.save(), g.translate(0, -52 - (1 - v) * 26), g.rotate((1 - v) * 0.16), (g.fillStyle = c), g.beginPath(), g.moveTo(-106, 8), g.quadraticCurveTo(0, -58, 106, 8), g.fill(), pave(g, "#4b4657", -108, 2, 216, 13, 6), pave(g, INK, -34, -46, 68, 18, 8), pave(g, "#6b6478", -9, -66, 18, 24, 5), rond(g, "#e4383f", 0, -72 - 4 * f * Math.abs(sin(t * 20)), 12), g.restore();
  // It has a face, and an opinion.
  const o = 6 + 7 * f;
  rond(g, "#fff", -34, 2, 15), rond(g, "#fff", 34, 2, 15), rond(g, INK, -34 + 3 * sin(t * 3), 3, 6), rond(g, INK, 34 + 3 * sin(t * 3), 3, 6), (g.lineCap = "round"), trait(g, INK, 6, -52, -16 - f * 4, -20, -20 + f * 10), trait(g, INK, 6, 52, -16 - f * 4, 20, -20 + f * 10), (g.fillStyle = INK), disc(g, 0, 32, 17 + 5 * f, o), g.fill(), rond(g, "#ff5d8f", 0, 32 + o * 0.5, 10, o * 0.4), g.restore();
}
/** Somebody who runs: `p`, the step, in turns. */
export function coureur(g: G, who: Tete, x: number, y: number, k: number, p: number, { saute = 0, tombe = 0, joie = 0.2, t = 0, penche = 0.16 } = {}) {
  const [c, o, h] = TEINTES[who], a = sin(p * TAU), b = -a;
  g.save(), g.translate(x, y), rond(g, "rgba(0,0,0,.28)", 0, 3, 40 * k * (1 - 0.35 * saute), 8 * k), g.translate(0, -78 * k * saute), g.scale(k, k), g.rotate(tombe ? 1.35 * tombe : penche), (g.lineCap = "round");
  const jambe = (q: number, f: string) => trait(g, f, 13, 0, -46, 17 * q + 5, -25, 30 * q - (q < 0 ? 9 : 0), q < 0 ? -11 + 9 * q : -3), pied = (q: number) => rond(g, INK, 30 * q - (q < 0 ? 9 : 0) + 6, q < 0 ? -11 + 9 * q : -3, 11, 6);
  jambe(saute ? 0.8 : b, o), pied(saute ? 0.8 : b), trait(g, o, 11, 0, -78, -20 * b, -60, -20 * b + 15, -72);
  g.fillStyle = h, box(g, -24, -98, 48, 60, 20), g.fill(), pave(g, "rgba(0,0,0,.14)", -24, -52, 48, 14, 7);
  jambe(saute ? -0.9 : a, c), pied(saute ? -0.9 : a), trait(g, c, 11, 0, -80, 22 * b, -62, 22 * b + 16, -76);
  tete(g, who, 6, -126 + 3 * Math.abs(a), 36, { t, joie, rond: false, oeil: 0.8 }), g.restore();
}
