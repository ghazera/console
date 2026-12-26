// Small tools to draw with, shared by the wall and the phones.
export type G = CanvasRenderingContext2D;
export const { sin, cos, PI, max, min, abs, floor, random, round, hypot, exp, atan2, sqrt } = Math;
export const TAU = PI * 2;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (x: number, a = 0, b = 1) => max(a, min(b, x));
export const smooth = (x: number) => ((x = clamp(x)), x * x * (3 - 2 * x));
/** Goes past the mark, then comes back. */
export const back = (x: number) => ((x = clamp(x)), 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2);
export const pick = <T>(l: readonly T[]) => l[floor(random() * l.length)];
export const shuffle = <T>(l: readonly T[]) => {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) {
    const j = floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
/** A value on a spring: it gets there, with a little life. */
export class Ressort {
  v = 0;
  x: number;
  to: number;
  k: number;
  d: number;
  constructor(x: number, k = 120, d = 0.62) {
    this.x = this.to = x;
    this.k = k;
    this.d = d;
  }
  step(dt: number) {
    // Two small steps rather than one that explodes when a frame is late.
    for (let i = 0, h = min(dt, 0.05) / 2; i < 2; i++) {
      this.v += ((this.to - this.x) * this.k - this.v * 2 * this.d * sqrt(this.k)) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
}
export function box(g: G, x: number, y: number, w: number, h: number, r: number) {
  r = min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
export function disc(g: G, x: number, y: number, r: number, ry = r, turn = 0) {
  g.beginPath();
  g.ellipse(x, y, max(0, r), max(0, ry), turn, 0, TAU);
}
export const TITRE = "Shrikhand, serif", TEXTE = "'Archivo Variable', sans-serif";
export const font = (g: G, size: number, family = TITRE, weight = 400) => (g.font = `${weight} ${size}px ${family}`);
const kept = new Map<string, string[]>();
/** Cuts a sentence into lines no wider than `w`. */
export function lines(g: G, text: string, w: number): string[] {
  const key = `${g.font}|${w}|${text}`, had = kept.get(key);
  if (had) return had;
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    // French keeps its question marks with the word before.
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > w && !/^[?!:;»]$/.test(word)) {
      out.push(line);
      line = word;
    } else line = next;
  }
  out.push(line);
  if (kept.size > 300) kept.clear();
  kept.set(key, out);
  return out;
}
const fitted = new Map<string, { size: number; l: string[] }>();
/** Writes a sentence around a point, as large as it can be up to `size`. Returns its height. */
export function write(g: G, text: string, x: number, y: number, { w = 1e9, size = 60, rows = 3, color = "#fff1d6", family = TITRE, weight = 400, shade = "", align = "center" as CanvasTextAlign, lead = 1.12 } = {}) {
  const key = `${size}|${family}|${weight}|${w}|${rows}|${text}`;
  let had = fitted.get(key);
  if (!had) {
    for (; ; size *= 0.92) {
      font(g, size, family, weight);
      had = { size, l: lines(g, text, w) };
      if (size < 12 || (had.l.length <= rows && had.l.every((s) => g.measureText(s).width <= w))) break;
    }
    if (fitted.size > 400) fitted.clear();
    // Measured before the letters have arrived, it would be wrong for good.
    if (document.fonts.status === "loaded") fitted.set(key, had);
  }
  const { l } = had;
  font(g, (size = had.size), family, weight);
  const h = size * lead;
  g.textAlign = align;
  g.textBaseline = "middle";
  l.forEach((s, i) => {
    const at = y + (i - (l.length - 1) / 2) * h;
    if (shade) {
      g.fillStyle = shade;
      g.fillText(s, x + size * 0.05, at + size * 0.075);
    }
    g.fillStyle = color;
    g.fillText(s, x, at);
  });
  return l.length * h;
}
