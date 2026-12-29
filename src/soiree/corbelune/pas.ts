// Walking without going through the furniture: the floor was measured on the picture itself, eight points to a square.
import donnees from "./sol.json";
const N = 8, W = 26 * N, H = 16 * N, libre = new Uint8Array(W * H);
donnees.libre.forEach((l: string, y: number) => { for (let i = 0; i < l.length; i++) { const v = parseInt(l[i], 16); for (let b = 0; b < 4; b++) libre[y * W + i * 4 + b] = (v >> (3 - b)) & 1; } });
/** In each room: six places for people, then three for things. */
export const PLACES = donnees.places as [number, number][][];
export type Point = [number, number];
/** How close the nearest thing is, in points: one keeps away from the corners of tables. */
const gene = new Uint8Array(W * H).fill(3);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!libre[y * W + x]) for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const X = x + a, Y = y + b, d = Math.max(Math.abs(a), Math.abs(b)); if (X >= 0 && Y >= 0 && X < W && Y < H && gene[Y * W + X] > d) gene[Y * W + X] = d; }
const voit = (a: Point, b: Point) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * N * 1.5); for (let i = 1; i < n; i++) { const x = Math.floor((a[0] + ((b[0] - a[0]) * i) / n) * N), y = Math.floor((a[1] + ((b[1] - a[1]) * i) / n) * N); if ((gene[y * W + x] ?? 0) < 2) return false; } return true; };
/** From one point to another, round what stands between. */
export function contourne(a: Point, b: Point): Point[] {
  if (voit(a, b)) return [b];
  const de = Math.floor(a[1] * N) * W + Math.floor(a[0] * N), but = Math.floor(b[1] * N) * W + Math.floor(b[0] * N), cout = new Float32Array(W * H).fill(1e9), dou = new Int32Array(W * H).fill(-1), seaux: number[][] = [[de]]; cout[de] = 0;
  for (let k = 0; k < seaux.length && k < 6000 && cout[but] > 1e8; k++) for (const c of seaux[k] ?? []) {
    if (cout[c] < k / 4 - 0.26) continue;
    const x = c % W, y = (c / W) | 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const X = x + i, Y = y + j, n = Y * W + X; if ((!i && !j) || X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const v = cout[c] + (i && j ? 1.41 : 1) * (gene[n] >= 3 ? 1 : gene[n] === 2 ? 1.6 : gene[n] === 1 ? 5 : 26); if (v < cout[n] - 0.01) { (cout[n] = v), (dou[n] = c); const s = Math.round(v * 4); (seaux[s] ??= []).push(n); }
    }
  }
  if (dou[but] < 0) return [b];
  const l: Point[] = [b]; for (let c = dou[but]; c >= 0 && c !== de; c = dou[c]) l.push([(c % W + 0.5) / N, (((c / W) | 0) + 0.5) / N]);
  l.push(a), l.reverse();
  // The string is pulled: straight wherever one can see.
  const q: Point[] = []; let i = 0; while (i < l.length - 1) { let j = l.length - 1; while (j > i + 1 && !voit(l[i], l[j])) j--; q.push(l[j]), (i = j); }
  return q;
}
