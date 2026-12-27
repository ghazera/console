// Small strokes that everybody needs.
import { box, disc, type G } from "./pinceau";

export const INK = "#1d0a22";
export const trait = (g: G, c: string, w: number, ...p: number[]) => {
  g.strokeStyle = c, (g.lineWidth = w), g.beginPath(), g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
};
export const forme = (g: G, c: string, ...p: number[]) => {
  g.fillStyle = c, g.beginPath(), g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.fill();
};
export const rond = (g: G, c: string, x: number, y: number, r: number, ry = r, a = 0) => ((g.fillStyle = c), disc(g, x, y, r, ry, a), g.fill());
export const pave = (g: G, c: string, x: number, y: number, w: number, h: number, r: number) => ((g.fillStyle = c), box(g, x, y, w, h, r), g.fill());
export const coeur = (g: G, x: number, y: number, r: number, c: string) => {
  g.fillStyle = c, g.beginPath(), g.moveTo(x, y + r), g.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.3, x, y - r * 0.45), g.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r), g.fill();
};
/** A picture made once, at the size of the stage. */
export function toileDe(w: number, h: number, peins: (g: G) => void) {
  const c = document.createElement("canvas");
  (c.width = w), (c.height = h);
  peins(c.getContext("2d")!);
  return c;
}
