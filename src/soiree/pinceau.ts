// Small tools to draw with, shared by the wall and the phones.
export type G = CanvasRenderingContext2D;
export const { sin, cos, PI, max, min, abs, floor, random, round, hypot, exp, atan2, sqrt } = Math;
export const TAU = PI * 2;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (x: number, a = 0, b = 1) => max(a, min(b, x));
export const smooth = (x: number) => ((x = clamp(x)), x * x * (3 - 2 * x));
/** Goes past the mark, then comes back. */
export const back = (x: number) => ((x = clamp(x)), max(0, 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2));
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
  r = max(0, min(r, w / 2, h / 2));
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
    if (line && g.measureText(next).width > w && !/^[?!:;»]+\.?$/.test(word)) {
      // An opening quote goes along with what it opens.
      const seul = / «$/.test(line);
      out.push(seul ? line.slice(0, -2) : line);
      line = seul ? `« ${word}` : word;
    } else line = next;
  }
  out.push(line);
  if (kept.size > 300) kept.clear();
  kept.set(key, out);
  return out;
}
const fitted = new Map<string, { size: number; l: string[] }>();
/** On a projector, a letter that grows is a new letter for each picture: it is painted once, then stretched. */
export const ECONOME = { on: false };
interface Affiche {
  c: HTMLCanvasElement;
  /** Its scale, and where its middle is. */
  k: number;
  x: number;
  y: number;
}
const affiches = new Map<string, Affiche>(), poses = new Map<string, string>();
function placarde(key: string, l: string[], size: number, k: number, family: string, weight: number, color: string, shade: string, align: CanvasTextAlign, h: number): Affiche {
  const had = affiches.get(key);
  if (had) return affiches.delete(key), affiches.set(key, had), had;
  const c = document.createElement("canvas"), g = c.getContext("2d")!;
  font(g, size, family, weight);
  const w = max(...l.map((s) => g.measureText(s).width)) + size * 0.5, haut = l.length * h + size * 0.6, x = align === "center" ? w / 2 : align === "right" ? w - size * 0.25 : size * 0.25;
  c.width = max(1, Math.ceil(w * k));
  c.height = max(1, Math.ceil(haut * k));
  g.setTransform(k, 0, 0, k, 0, 0);
  trace(g, l, x, haut / 2, size, family, weight, color, shade, align, h);
  const a = { c, k, x, y: haut / 2 };
  affiches.set(key, a);
  if (affiches.size > 48) affiches.delete(affiches.keys().next().value!);
  return a;
}
function trace(g: G, l: string[], x: number, y: number, size: number, family: string, weight: number, color: string, shade: string, align: CanvasTextAlign, h: number) {
  font(g, size, family, weight);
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
}
/** Writes a sentence around a point, as large as it can be up to `size`. Returns its height. */
export function write(g: G, text: string, x: number, y: number, { w = 1e9, size = 60, rows = 3, color = "#fff1d6", family = TITRE, weight = 400, shade = "", align = "center" as CanvasTextAlign, lead = 1.12 } = {}) {
  const key = `${size}|${family}|${weight}|${w}|${rows}|${text}`;
  let had = w >= 1e9 ? { size, l: [text] } : fitted.get(key);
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
  const { l } = had, demande = size;
  size = had.size;
  const h = size * lead;
  if (ECONOME.on) {
    const m = g.getTransform(), vrai = hypot(m.a, m.b), gros = size * vrai, ici = `${text}|${color}|${round(x)}|${round(y)}`, comment = `${m.a.toFixed(3)}|${m.b.toFixed(3)}|${demande.toFixed(1)}`, avant = poses.get(ici);
    if (avant !== comment) {
      if (poses.size > 300) poses.clear();
      poses.set(ici, comment);
    }
    // It moved since the last picture: a stretched one will do, until it rests.
    if (avant !== undefined && avant !== comment && gros > 18) {
      // As it will be when it stands still: some twenty sizes are enough for all of them.
      const marche = 1.3 ** Math.ceil(Math.log(gros) / Math.log(1.3)), a = placarde(`${l.join("\n")}|${marche.toFixed(1)}|${color}|${shade}|${family}|${weight}|${align}|${lead}`, l, 100, marche / 100, family, weight, color, shade, align, 100 * lead), z = size / 100 / a.k;
      g.drawImage(a.c, x - a.x * a.k * z, y - a.y * a.k * z, a.c.width * z, a.c.height * z);
      return l.length * h;
    }
  }
  trace(g, l, x, y, size, family, weight, color, shade, align, h);
  return l.length * h;
}
