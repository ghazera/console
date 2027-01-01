// A voice in very little room: eight thousand points a second, one byte each, as telephones once did.
import { abs, clamp, floor, max, min } from "./pinceau";

export const TAUX = 8000;
const M = 255, L = Math.log(1 + M);
/** What was heard, made small. Silence at both ends is left out, and a whisper is brought up. */
export function serre(bouts: Float32Array[], rate: number, longueur = 3.4, entier = false): Uint8Array {
  const all = bouts.reduce((n, b) => n + b.length, 0), x = new Float32Array(all), r = rate / TAUX;
  let at = 0;
  for (const b of bouts) x.set(b, at), (at += b.length);
  let y = new Float32Array(floor(all / r));
  for (let i = 0; i < y.length; i++) {
    const a = floor(i * r), b = max(a + 1, floor((i + 1) * r));
    let s = 0;
    for (let k = a; k < b; k++) s += x[k] ?? 0;
    y[i] = s / (b - a);
  }
  // A telephone hums: what is lower than a voice goes.
  let moy = 0;
  for (let i = 0; i < y.length; i++) (moy += (y[i] - moy) * 0.05), (y[i] -= moy);
  let top = 0;
  for (const v of y) top = max(top, abs(v));
  const seuil = max(0.004, top * 0.06), bruit = (i: number) => {
    let m = 0;
    for (let k = i; k < min(y.length, i + 160); k++) m = max(m, abs(y[k]));
    return m > seuil;
  };
  let a = 0, b = y.length;
  // Sung in time: the silence before it counts.
  if (entier) y = y.slice(0, TAUX * longueur);
  else {
    while (a < b - 800 && !bruit(a)) a += 80;
    while (b > a + 800 && !bruit(b - 160)) b -= 80;
    y = y.slice(max(0, a - 240), min(y.length, max(0, a - 240) + TAUX * longueur, b + 240));
  }
  // Somebody who did not sing is not turned into a storm.
  const k = top > 0.002 ? 0.92 / (entier ? max(top, 0.05) : top) : 0;
  return Uint8Array.from(y, (v) => {
    const q = clamp(abs(v * k));
    return Math.round((Math.log(1 + M * q) / L) * 127) + (v < 0 ? 128 : 0);
  });
}
export const desserre = (b: Uint8Array): Float32Array => Float32Array.from(b, (c) => ((Math.exp(((c & 127) / 127) * L) - 1) / M) * (c & 128 ? -1 : 1));
export const enTexte = (b: Uint8Array) => {
  let s = "";
  for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode(...b.subarray(i, i + 4096));
  return btoa(s);
};
export const enOctets = (s: string): Uint8Array | null => {
  try {
    return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
};
/** How loud it is, in `n` slices, 0..1: what is drawn, and what is compared. */
export function relief(x: Float32Array, n = 48): number[] {
  const out: number[] = [], w = x.length / n;
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let k = floor(i * w); k < floor((i + 1) * w); k++) s += x[k] * x[k];
    out.push(Math.sqrt(s / max(1, w)));
  }
  const top = max(...out, 1e-6);
  return out.map((v) => v / top);
}
/** 0..1: whether two voices rise and fall together. */
export function semblable(a: number[], b: number[]): number {
  const n = a.length, m = (l: number[]) => l.reduce((s, v) => s + v, 0) / n;
  let best = 0;
  for (let d = -6; d <= 6; d++) {
    const c = b.map((_, i) => b[i + d] ?? 0), ma = m(a), mc = m(c);
    let s = 0, p = 0, q = 0;
    for (let i = 0; i < n; i++) (s += (a[i] - ma) * (c[i] - mc)), (p += (a[i] - ma) ** 2), (q += (c[i] - mc) ** 2);
    best = max(best, s / Math.sqrt(p * q + 1e-9));
  }
  return clamp(best);
}
