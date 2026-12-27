// Four singers: a bow tie each, and one note each.
import { back, box, clamp, min, PI, sin, type G } from "./pinceau";
import { forme, rond, trait } from "./traits";

/** Feathers, shade, what is behind. */
export const TONS_CHANT = [["#ff4d5e", "#b3203a", "#5a1626"], ["#ffcf33", "#c98f12", "#5f4710"], ["#3ddc84", "#17935a", "#124a32"], ["#4d9dff", "#1f5fc4", "#173463"]] as const;
/** On its feet at (x, y + r). `chante`: 1 when the note comes out, then less. */
export function chanteur(g: G, i: number, x: number, y: number, r: number, t: number, chante = 0, triste = false) {
  const [c, f] = TONS_CHANT[i], o = clamp(chante), saut = back(min(1, o * 1.5)) * o;
  g.save();
  g.translate(x, y - r * 0.18 * saut), g.scale(r / 100, r / 100);
  if (o > 0) {
    g.globalAlpha = 0.45 * o, rond(g, "#fff6cf", 0, 0, 142), (g.globalAlpha = 1);
  }
  g.lineCap = "round";
  for (const k of [-1, 1]) trait(g, "#ff9f1c", 9, k * 26, 78, k * 28, 100), trait(g, "#ff9f1c", 8, k * 28, 100, k * 46, 102);
  // Tall, round, thin, small: one can tell them apart without colours.
  const w = [78, 92, 70, 84][i], h = [92, 78, 96, 84][i];
  g.save(), g.scale(1 + 0.05 * o, 1 + 0.07 * o + 0.015 * sin(t * 2.4 + i));
  rond(g, f, 0, 8, w, h), rond(g, c, 0, 2, w * 0.97, h * 0.95);
  g.globalAlpha = 0.5, rond(g, "#fff", 0, 38, w * 0.6, h * 0.5), (g.globalAlpha = 1);
  for (const k of [-1, 1]) g.save(), g.translate(k * w * 0.9, 14), g.rotate(k * (-0.4 - 1.5 * o)), rond(g, f, k * 6, 14, 17, 34), g.restore();
  g.restore();
  // What they have on their heads.
  if (i === 0) for (const k of [-1, 0, 1]) rond(g, f, k * 13, -h + 2 - (k ? 0 : 8), 9, 21, k * 0.4);
  else if (i === 1) box(g, -34, -h - 34, 68, 38, 6), (g.fillStyle = "#2b1230"), g.fill(), box(g, -52, -h - 2, 104, 10, 5), g.fill();
  else if (i === 2) forme(g, "#e2343f", -30, -h + 8, 30, -h + 8, 4, -h - 46), rond(g, "#fff", 4, -h - 46, 9), box(g, -36, -h, 72, 13, 6), (g.fillStyle = "#fff"), g.fill();
  else rond(g, "#e2343f", -14, -h + 2, 13, 11), rond(g, "#e2343f", 14, -h + 2, 13, 11), rond(g, "#a81826", 0, -h + 3, 7);
  // Eyes shut when the note is good.
  for (const k of [-1, 1]) {
    if (o > 0.15 || triste) g.strokeStyle = "#2b1230", (g.lineWidth = 6), g.beginPath(), g.arc(k * 28, triste ? -24 : -16, 10, triste ? 0.2 : PI, triste ? PI - 0.2 : 0), g.stroke();
    else rond(g, "#fff", k * 28, -20, 15, 16), rond(g, "#2b1230", k * 26, -18, 7.5), rond(g, "#fff", k * 26 + 3, -22, 2.6);
  }
  g.fillStyle = "#ff9f1c";
  if (o > 0.12) rond(g, "#7a1c2a", 0, 17, 17 + 5 * o, 9 + 15 * o), rond(g, "#ff7a8a", 0, 24 + 6 * o, 10, 5 + 4 * o), forme(g, "#ff9f1c", -24, 8, 0, -8, 24, 8), forme(g, "#e07d00", -20, 20 + 18 * o, 20, 20 + 18 * o, 0, 32 + 18 * o);
  else forme(g, "#ff9f1c", -21, 4, 0, -9, 21, 4, 0, 24), trait(g, "#c46a00", 3, -17, 5, 17, 5);
  forme(g, "#2b1230", 0, 58, -22, 46, -22, 70), forme(g, "#2b1230", 0, 58, 22, 46, 22, 70), rond(g, "#fff", 0, 58, 6);
  g.restore();
  g.globalAlpha = 1;
}
/** A note that goes away. */
export function croche(g: G, x: number, y: number, s: number, c: string, a = 0) {
  g.save(), g.translate(x, y), g.rotate(a), g.scale(s, s);
  rond(g, c, -8, 14, 11, 8, -0.4), trait(g, c, 4.5, 2, 12, 2, -26), (g.strokeStyle = c), (g.lineWidth = 6), g.beginPath(), g.moveTo(2, -25), g.quadraticCurveTo(20, -16, 14, 2), g.stroke();
  g.restore();
}
