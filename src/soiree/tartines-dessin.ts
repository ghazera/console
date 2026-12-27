// Toast and cheese, drawn the same on the wall and in the hand.
import { disc, min, sin, type G } from "./pinceau";
import { forme, rond, trait } from "./traits";

/** One toast, seen a little from above. `fend`: how broken it is. */
export function tartine(g: G, x: number, y: number, s: number, fend: number, a = 0, tome = false, t = 0) {
  g.save();
  g.translate(x, y), g.rotate(a), g.scale(s, s);
  const mie = (dy: number, c: string, k = 1) => {
    g.fillStyle = c, g.beginPath();
    g.moveTo(-122 * k, 30 * k + dy), g.lineTo(-108 * k, -26 * k + dy), g.bezierCurveTo(-128 * k, -62 * k + dy, -50 * k, -72 * k + dy, 0, -52 * k + dy), g.bezierCurveTo(50 * k, -72 * k + dy, 128 * k, -62 * k + dy, 108 * k, -26 * k + dy), g.lineTo(122 * k, 30 * k + dy), g.quadraticCurveTo(118 * k, 48 * k + dy, 90 * k, 48 * k + dy), g.lineTo(-90 * k, 48 * k + dy), g.quadraticCurveTo(-118 * k, 48 * k + dy, -122 * k, 30 * k + dy), g.fill();
  };
  mie(24, "#7a3f14"), mie(12, "#a85c1f"), mie(0, "#c9782c"), mie(-1, "#f3c877", 0.88), mie(-2, "#f8d995", 0.72);
  g.fillStyle = "rgba(170,95,30,.35)";
  for (let i = 0; i < 9; i++) disc(g, ((i * 53) % 150) - 74, ((i * 31) % 66) - 32, 5 + (i % 3) * 2, 3 + (i % 2)), g.fill();
  if (fend > 0) {
    g.lineCap = "round", (g.globalAlpha = min(1, fend * 1.4));
    trait(g, "#6b3410", 6, -14, -50, -2, -24, -22, 0, 4, 20, -10, 46);
    if (fend > 0.5) trait(g, "#6b3410", 4.5, -22, 0, -62, -12, -84, 8), trait(g, "#6b3410", 4.5, 4, 20, 44, 6, 70, 24), trait(g, "#6b3410", 4, -2, -24, 40, -36);
    g.globalAlpha = 1;
  }
  if (tome) part(g, 0, -34, 0.8, t);
  g.restore();
}
/** The piece of cheese that everybody wants. */
export function part(g: G, x: number, y: number, s: number, t: number) {
  g.save(), g.translate(x, y - 8 - 6 * Math.abs(sin(t * 3))), g.scale(s, s);
  g.globalAlpha = 0.35 + 0.2 * sin(t * 4), rond(g, "#fff3a8", 0, 0, 78, 58), (g.globalAlpha = 1);
  forme(g, "#ffcf3f", -56, 18, 40, -34, 58, 18), forme(g, "#f0a31e", -56, 18, 58, 18, 58, 42, -56, 42), forme(g, "#ffe58a", -56, 18, 40, -34, 44, -28, -40, 18);
  rond(g, "#d98a10", -16, 30, 8, 6), rond(g, "#d98a10", 28, 32, 11, 7), rond(g, "#e8ac2a", 18, 2, 8, 5);
  g.restore();
}
