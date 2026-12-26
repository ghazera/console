// Twenty signs with no name, on purpose: one has to find words for them. And the digits of old clocks.
import { cos, disc, sin, TAU, type G } from "./pinceau";

type Trace = (g: G, dot: (x: number, y: number, r: number) => void) => void;
const l = (g: G, ...p: number[]) => {
  g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
};
const spire = (g: G, x: number, y: number, r: number) => {
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * TAU * 2.1, q = r * (0.08 + 0.92 * (i / 40));
    if (i) g.lineTo(x + cos(a) * q, y + sin(a) * q);
    else g.moveTo(x + cos(a) * q, y + sin(a) * q);
  }
}, nuage = (g: G, y: number) => {
  g.moveTo(-7, y + 5);
  g.bezierCurveTo(-12, y + 5, -11, y - 2, -6, y - 2);
  g.bezierCurveTo(-6, y - 8, 3, y - 8, 4, y - 3);
  g.bezierCurveTo(11, y - 4, 11, y + 5, 6, y + 5);
  g.closePath();
}, oeil = (g: G) => {
  g.moveTo(-9, 0);
  g.quadraticCurveTo(0, -9, 9, 0);
  g.quadraticCurveTo(0, 9, -9, 0);
};
const TRACES: Trace[] = [
  // Two curls, one of them with ideas of its own.
  (g) => spire(g, 0, 0, 9),
  (g) => (spire(g, -1.5, -1.5, 6.5), l(g, -9, 8, 7, 8, 9, -3), l(g, 9, -3, 7, -7), l(g, 9, -3, 11, -7)),
  // Two eyes: one looks, the other sleeps.
  (g, dot) => (oeil(g), g.stroke(), dot(0, 0, 2.8)),
  (g) => (g.moveTo(-9, -2), g.quadraticCurveTo(0, 7, 9, -2), l(g, -6, 1.5, -8, 6), l(g, 0, 3, 0, 8), l(g, 6, 1.5, 8, 6)),
  // Two triangles.
  (g, dot) => (l(g, -8, -7, 8, -7, 0, 9, -8, -7), g.stroke(), dot(-3, -3.6, 1.5), dot(3, -3.6, 1.5), dot(0, 2, 1.5)),
  (g, dot) => (l(g, -9, 8, 9, 8, 0, -9, -9, 8), g.stroke(), dot(0, 2.6, 2.4)),
  // Two birds.
  (g, dot) => {
    g.moveTo(8, -5);
    g.bezierCurveTo(4, -12, -1, -7, 2, -2);
    g.bezierCurveTo(5, 3, -8, 1, -8, -1);
    g.moveTo(-1, 1.6);
    g.lineTo(-1, 9.5);
    g.moveTo(-1, 1.6);
    g.lineTo(-5, 5);
    g.lineTo(-1, 6);
    g.stroke();
    dot(4.4, -6.2, 0.9);
  },
  (g, dot) => (g.moveTo(-9, 0), g.bezierCurveTo(-8, 10, 8, 10, 8, 2), g.bezierCurveTo(8, -1, 3, -1, 4, -4), g.bezierCurveTo(5, -11, -4, -10, -3, -4), g.bezierCurveTo(-3, 0, -6, 2, -9, 0), l(g, 4, -6, 9, -5, 4, -3.4), g.stroke(), dot(0.6, -5.6, 1)),
  // A fork, a comb.
  (g) => (l(g, 0, 9.5, 0, -1), l(g, -5, -9, -5, -4), g.quadraticCurveTo(-5, -1, 0, -1), g.quadraticCurveTo(5, -1, 5, -4), g.lineTo(5, -9), l(g, 0, -1, 0, -9)),
  (g) => (l(g, -9, 5, -9, -5, 9, -5, 9, 5), l(g, -5.4, -5, -5.4, 5), l(g, -1.8, -5, -1.8, 5), l(g, 1.8, -5, 1.8, 5), l(g, 5.4, -5, 5.4, 5)),
  // Two clouds.
  (g) => nuage(g, 1),
  (g) => (nuage(g, -3), l(g, -5, 5, -6.5, 9), l(g, 0, 5, -1.5, 9), l(g, 5, 5, 3.5, 9)),
  // Something round, something round upside down.
  (g) => (g.moveTo(0, -5), g.bezierCurveTo(-12, -9, -12, 9, -3, 8), g.bezierCurveTo(-1, 8, 0, 6, 0, 3), g.bezierCurveTo(0, 6, 1, 8, 3, 8), g.bezierCurveTo(12, 9, 12, -9, 0, -5), g.moveTo(0, 3), g.lineTo(0, -1)),
  (g) => (g.moveTo(0, -9), g.bezierCurveTo(14, 1, 8, 11, 0, 4.5), g.bezierCurveTo(-8, 11, -14, 1, 0, -9)),
  // A moustache, a bone.
  (g) => {
    for (const k of [-1, 1]) (g.moveTo(0, -2), g.bezierCurveTo(k * 5, -7, k * 7, 2, k * 10.5, -5), g.bezierCurveTo(k * 11, 6, k * 3, 6, 0, 2));
  },
  (g) => (g.moveTo(-4, -2.5), g.lineTo(4, -2.5), g.bezierCurveTo(4, -8, 11, -6, 8.6, 0), g.bezierCurveTo(11, 6, 4, 8, 4, 2.5), g.lineTo(-4, 2.5), g.bezierCurveTo(-4, 8, -11, 6, -8.6, 0), g.bezierCurveTo(-11, -6, -4, -8, -4, -2.5)),
  // What is left of a fish, and lightning.
  (g, dot) => (l(g, -4, 0, 7, 0), l(g, 7, 0, 10, -5), l(g, 7, 0, 10, 5), l(g, -1, -5, -1, 5), l(g, 2, -4, 2, 4), l(g, 5, -3, 5, 3), g.moveTo(-4, -4), g.quadraticCurveTo(-12, 0, -4, 4), g.closePath(), g.stroke(), dot(-6.4, -0.6, 0.9)),
  (g) => l(g, 3, -9.5, -5, 1, 1, 1, -3, 9.5, 6, -2.5, 0, -2.5, 3, -9.5),
  // Two pieces of underwear.
  (g) => (l(g, -8, -7, 8, -7, 9, 7, 1.6, 7, 0, 0, -1.6, 7, -9, 7, -8, -7), l(g, -8, -3.6, 8, -3.6)),
  (g) => (l(g, -9, -5, 9, -5), g.quadraticCurveTo(3, -1, 2.4, 6), g.lineTo(-2.4, 6), g.quadraticCurveTo(-3, -1, -9, -5)),
];
export function glyphe(g: G, i: number, x: number, y: number, r: number, color = "#2b1230") {
  g.save();
  g.translate(x, y);
  g.scale(r / 10, r / 10);
  g.strokeStyle = g.fillStyle = color;
  g.lineWidth = 1.9;
  g.lineCap = g.lineJoin = "round";
  g.beginPath();
  TRACES[i]?.(g, (a, b, q) => (g.beginPath(), g.arc(a, b, q, 0, TAU), g.fill(), g.beginPath()));
  g.stroke();
  g.restore();
}
const BARRES = [0b1110111, 0b0010010, 0b1011101, 0b1011011, 0b0111010, 0b1101011, 0b1101111, 0b1010010, 0b1111111, 0b1111011];
/** Digits made of seven bars, leaning a little, with the ones that are off behind them. */
export function segments(g: G, text: string, x: number, y: number, h: number, on: string, off = "rgba(255,255,255,.07)") {
  const w = h * 0.52, e = h * 0.105, pas = w + h * 0.2, deux = h * 0.26, all = [...text].reduce((n, c) => n + (c === ":" ? deux : pas), 0) - h * 0.2;
  g.save();
  g.translate(x - all / 2, y);
  g.transform(1, 0, -0.08, 1, 0, 0);
  let at = 0;
  const m = e * 0.55, v = h / 2, bar = (ax: number, ay: number, bx: number, by: number) => {
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bx, by);
    g.stroke();
  };
  g.lineCap = "round";
  g.lineWidth = e;
  for (const c of text) {
    if (c === ":") {
      g.fillStyle = on;
      for (const k of [-1, 1]) disc(g, at + deux / 2 - h * 0.1, k * h * 0.18, e * 0.7), g.fill();
      at += deux;
      continue;
    }
    const b = BARRES[Number(c)] ?? 0, l = at + e / 2, r = at + w - e / 2, t = -v + e / 2, q = v - e / 2;
    [[l + m, t, r - m, t], [l, t + m, l, -m], [r, t + m, r, -m], [l + m, 0, r - m, 0], [l, m, l, q - m], [r, m, r, q - m], [l + m, q, r - m, q]].forEach((s, i) => {
      g.strokeStyle = b & (64 >> i) ? on : off;
      bar(s[0], s[1], s[2], s[3]);
    });
    at += pas;
  }
  g.restore();
}
/** Paper that has been read before. */
export const PAPIER = "#f4ead2", ENCRE = "#2b1f1a", TEINTES = { rouge: "#ff4358", bleu: "#3d8bff", jaune: "#ffcc2e", vert: "#22c27a", blanc: "#f6f3ff" } as const;
