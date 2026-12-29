// Letters made of dots, boxes made of four lines: what the console and the two pads share.
import { TAU, round, TEXTE, TITRE, type G } from "./pinceau";
import { toileDe } from "./traits";

/** The picture of that console, both halves together. */
export const LE = 536, HE = 300;
const encre = new Map<string, HTMLCanvasElement>(), brouillon = toileDe(8, 8, () => 0).getContext("2d", { willReadFrequently: true })!;
export interface Style { t?: number; c?: string; al?: "left" | "center" | "right"; o?: string | null; w?: number; titre?: boolean; h?: number; gras?: number }
const police = (o: Style) => `${o.gras ?? 700} ${o.t ?? 11}px ${o.titre ? TITRE : TEXTE}`;
/** The same letters as everywhere, seen through too few dots. */
function lettres(s: string, o: Style): HTMLCanvasElement {
  const t = o.t ?? 11, k = `${s}|${t}|${o.c}|${o.o}|${o.titre}|${o.gras}`, deja = encre.get(k); if (deja) return deja; if (encre.size > 360) encre.clear();
  const b = brouillon; b.font = police(o); const w = Math.ceil(b.measureText(s).width) + 4, h = Math.ceil(t * 1.5); (b.canvas.width = w), (b.canvas.height = h), (b.font = police(o)), (b.textBaseline = "middle"), (b.fillStyle = "#fff"), b.fillText(s, 1, h / 2 + 0.5); const a = b.getImageData(0, 0, w, h).data;
  const c = toileDe(w + 1, h + 1, (g) => { for (const [col, d] of [[o.o === undefined ? "#000" : o.o, 1], [o.c ?? "#fff", 0]] as const) { if (!col) continue; g.fillStyle = col; for (let y = 0; y < h; y++) for (let x = 0; x < w; ) { if (a[(y * w + x) * 4 + 3] < 118) { x++; continue; } let e = x; while (e < w && a[(y * w + e) * 4 + 3] >= 118) e++; g.fillRect(x + d, y + d, e - x, 1); x = e; } } }); encre.set(k, c); return c;
}
const coupe = (s: string, w: number, o: Style): string[] => { const b = brouillon; b.font = police(o); const l: string[] = []; for (const p of s.split("\n")) { let c = ""; for (const m of p.split(" ")) { const n = c ? `${c} ${m}` : m; if (c && b.measureText(n).width > w) l.push(c), (c = m); else c = n; } l.push(c); } return l; };
/** Returns how many lines it took. */
export function pix(g: G, s: string, x: number, y: number, o: Style = {}): number {
  const l = o.w ? coupe(s, o.w, o) : [s], h = o.h ?? round((o.t ?? 11) * 1.25); l.forEach((q, i) => { if (!q) return; const c = lettres(q, o), X = o.al === "left" ? x : o.al === "right" ? x - c.width : x - c.width / 2; g.drawImage(c, round(X), round(y + (i - (l.length - 1) / 2) * h - c.height / 2)); }); return l.length;
}
/** A box as that console draws them: four lines, no curve. */
export const cadre = (g: G, x: number, y: number, w: number, h: number, f = "rgba(10,6,10,.86)", a = "#8d7a58", b = "#2c2118") => { (x = round(x)), (y = round(y)), (w = round(w)), (h = round(h)); (g.fillStyle = "#000"), g.fillRect(x - 2, y - 2, w + 4, h + 4), (g.fillStyle = f), g.fillRect(x, y, w, h), (g.fillStyle = a), g.fillRect(x - 1, y - 1, w + 2, 1), g.fillRect(x - 1, y - 1, 1, h + 2), (g.fillStyle = b), g.fillRect(x - 1, y + h, w + 2, 1), g.fillRect(x + w, y - 1, 1, h + 2); };
export const trame = (g: G, x: number, y: number, w: number, h: number, c: string, n: number) => { g.fillStyle = c; const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (B[(j % 4) * 4 + (i % 4)] < n * 16) g.fillRect(x + i, y + j, 1, 1); };

export const PLATS = ["Le poisson", "La tête", "Les œufs", "La langue", "Le gâteau", "La main"] as const;
/** One dish, drawn by somebody who has seen it once. */
export function plat(g: G, k: number, x: number, y: number, r: number, c = "#e9e0c8") {
  g.save(), g.translate(x, y), g.scale(r / 20, r / 20), (g.strokeStyle = c), (g.fillStyle = c), (g.lineWidth = 2.6), (g.lineCap = g.lineJoin = "round"); const T = (p: string, f = false) => { const q = new Path2D(p); f ? g.fill(q) : g.stroke(q); }, o = (a: number, b: number, q: number) => { g.beginPath(), g.arc(a, b, q, 0, TAU), g.fill(); };
  if (k === 0) T("M-17 0C-9 -12 5 -11 11 0C5 11 -9 12 -17 0ZM11 0L19 -8L19 8Z"), o(-9, -2, 1.9), T("M-3 -7C0 -3 0 3 -3 7"); else if (k === 1) T("M-11 -3C-11 -19 11 -19 11 -3C11 4 7 6 6 10L-6 10C-7 6 -11 4 -11 -3Z"), T("M-7 -5L-3 -2M-7 -2L-3 -5M3 -5L7 -2M3 -2L7 -5M-3 5L3 5"), T("M-17 14L17 14"); else if (k === 2) for (const a of [-9, 0, 9]) T(`M${a - 5} 6C${a - 5} -8 ${a + 5} -8 ${a + 5} 6C${a + 5} 11 ${a - 5} 11 ${a - 5} 6Z`), o(a, 3, 1.8); else if (k === 3) T("M-14 -9C-4 -13 13 -10 15 3C16 13 5 14 2 7C-1 0 -8 0 -14 -9Z"), T("M-7 -6C1 -5 7 -2 9 6"); else if (k === 4) T("M-14 10L-14 0L14 0L14 10ZM-14 0C-9 5 -5 5 -1 0C3 5 8 5 14 0M-8 0L-8 -8M0 0L0 -8M8 0L8 -8"), o(-8, -11, 1.8), o(0, -11, 1.8), o(8, -11, 1.8); else T("M-8 13L-8 2L-13 -5M-8 2L-6 -13M-3 1L-1 -16M2 1L4 -14M7 4L10 -9M7 4C8 9 6 13 6 13Z"); g.restore();
}
