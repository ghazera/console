// A crowd that is the same on two telephones and on the wall: where each head is, and which one does not belong.
export type Motif = "damier" | "files" | "billard" | "manege" | "nuit" | "pluie";
/** How many heads, and whether one knows the face one is looking for. */
export const NIVEAUX: Record<Motif, { n: number; dit: string }> = {
  damier: { n: 24, dit: "La photo de classe" },
  files: { n: 32, dit: "Le métro, à dix-huit heures" },
  billard: { n: 30, dit: "La boum" },
  manege: { n: 38, dit: "Le manège" },
  nuit: { n: 26, dit: "Panne de courant" },
  pluie: { n: 34, dit: "Il pleut des gens" },
};
/** 0..1, always the same for the same seed. */
export const sort = (seed: number, i: number) => {
  let x = (Math.imul(seed ^ (i * 374761393), 668265263) ^ (seed >>> 3)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 3266489917) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
};
const tri = (x: number, l: number) => {
  const m = ((x % (2 * l)) + 2 * l) % (2 * l);
  return m < l ? m : 2 * l - m;
};
const tour = (x: number, l: number) => ((x % l) + l) % l;
/** Head `i` out of `n`, `t` seconds after the start, in a field of w by h: middle, radius, tilt. */
export function place(k: Motif, i: number, n: number, t: number, w: number, h: number, seed: number): [number, number, number, number] {
  const a = sort(seed, i * 5 + 1), b = sort(seed, i * 5 + 2), c = sort(seed, i * 5 + 3), d = sort(seed, i * 5 + 4), s = Math.sqrt((w * h) / n);
  if (k === "damier" || k === "files") {
    const cols = Math.max(2, Math.round(Math.sqrt((n * w) / h))), rows = Math.ceil(n / cols), y = Math.floor(i / cols), x = i % cols, cw = w / cols, ch = h / rows, r = Math.min(cw * 0.42, ch * 0.36);
    if (k === "damier") return [(x + 0.5) * cw, (y + 0.56) * ch + r * 0.06 * Math.sin(t * 2.2 + i * 1.7), r, 0.05 * Math.sin(t * 1.7 + i)];
    const v = (0.1 + 0.05 * sort(seed, 900 + y)) * w * (y % 2 ? -1 : 1), l = w + r * 3.4;
    return [tour((x + 0.5 + (y % 2) * 0.5) * (l / cols) + v * t, l) - r * 1.7, (y + 0.56) * ch - Math.abs(Math.sin(t * 5 + i)) * r * 0.12, r, 0.07 * Math.sin(t * 5 + i)];
  }
  if (k === "manege") {
    // Three rings; each turns its own way.
    const q = i / n, an = q < 0.17 ? 0 : q < 0.5 ? 1 : 2, de = [0, 0.17, 0.5, 1], u = (q - de[an]) / (de[an + 1] - de[an]), R = [0.28, 0.62, 1][an], r = s * 0.35, ang = (u + 0.13 * an) * Math.PI * 2 + t * (an % 2 ? -0.42 : 0.36) * (1.3 - 0.2 * an);
    return [w / 2 + Math.cos(ang) * R * (w / 2 - r * 1.1), h / 2 + r * 0.2 + Math.sin(ang) * R * (h / 2 - r * 1.5), r, 0.1 * Math.sin(t * 3 + i)];
  }
  const r = s * (k === "nuit" ? 0.38 : 0.37);
  if (k === "pluie") return [r + a * (w - 2 * r) + r * 0.5 * Math.sin(t * 1.3 + i), tour(b * (h + 4 * r) + (0.12 + 0.1 * c) * h * t, h + 4 * r) - 2 * r, r, (d - 0.5) * 0.6 + 0.16 * Math.sin(t * 2 + i)];
  const v = (k === "nuit" ? 0.05 : 0.13 + 0.07 * c) * Math.sqrt(w * h), g = d * Math.PI * 2;
  return [r + tri(a * 2 * (w - 2 * r) + Math.cos(g) * v * t, w - 2 * r), r * 1.3 + tri(b * 2 * (h - 2.4 * r) + Math.sin(g) * v * t, h - 2.4 * r), r, 0.12 * Math.sin(t * 2.5 + i)];
}
/** Two lamps in the dark, 0..1 of the field; the third number is the radius, of the smaller side. */
export const lampes = (t: number): [number, number, number][] => [[0.5 + 0.42 * Math.sin(t * 0.61), 0.5 + 0.42 * Math.sin(t * 0.83 + 1), 0.3], [0.5 + 0.42 * Math.sin(t * 0.73 + 2.4), 0.5 + 0.42 * Math.sin(t * 0.52 + 4), 0.27]];
/** Who is under (x, y)? The one on top; and a finger is thick. */
export function dessous(k: Motif, x: number, y: number, n: number, t: number, w: number, h: number, seed: number): number {
  let best = -1, bd = 1.35;
  for (let i = n - 1; i >= 0; i--) {
    const [a, b, r] = place(k, i, n, t, w, h, seed), d = Math.hypot(a - x, b - y) / r;
    if (d < 0.8) return i;
    if (d < bd) (bd = d), (best = i);
  }
  return best;
}
type Six = [number, number, number, number, number, number];
/** Which shelves can give somebody away, and how many things there are on each. */
export const ETAGERES = [2, 3, 4, 5, 0] as const;
/** One outfit, and the same with one thing changed on shelf `ou`. */
export function change(l: Six, ou: number, tailles: number[], h: () => number, semblables: (a: number, b: number) => boolean = () => false): Six {
  const m = [...l] as Six, n = tailles[ou];
  // Something that disappears, or that was not there, or another one. Never two coats of almost the same colour.
  if (l[ou] && ou && h() < 0.45) m[ou] = 0;
  else for (let k = 0; k < 60; k++) {
    m[ou] = 1 + Math.floor(h() * (n - 1));
    if (m[ou] !== l[ou] && !(ou === 0 && semblables(m[0], l[0]))) break;
  }
  return m;
}
/** What everybody wears tonight: two or three things, never nothing. */
export function tenue(tailles: number[], h: () => number): Six {
  const l: Six = [0, 0, 0, 0, 0, 0], q = [2, 3, 4, 5].sort(() => h() - 0.5), n = 2 + Math.floor(h() * 2);
  for (let i = 0; i < n; i++) l[q[i]] = 1 + Math.floor(h() * (tailles[q[i]] - 1));
  if (h() < 0.5) l[0] = 1 + Math.floor(h() * (tailles[0] - 1));
  l[1] = Math.floor(h() * tailles[1]);
  return l;
}
