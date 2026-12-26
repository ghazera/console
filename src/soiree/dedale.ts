// A small maze: made on the wall, read on a telephone.
import { floor, pick, random, shuffle } from "./pinceau";

/** For each cell: 1, open to the right; 2, open below. */
export interface Dedale {
  l: number;
  h: number;
  murs: number[];
}
/** Where a step leads: 0 up, 1 right, 2 down, 3 left. The same cell when there is a wall. */
export function pas({ l, h, murs }: Dedale, c: number, d: number): number {
  const x = c % l, y = floor(c / l);
  if (d === 0) return y && murs[c - l] & 2 ? c - l : c;
  if (d === 1) return x < l - 1 && murs[c] & 1 ? c + 1 : c;
  if (d === 2) return y < h - 1 && murs[c] & 2 ? c + l : c;
  return x && murs[c - 1] & 1 ? c - 1 : c;
}
/** Steps from a cell to all the others; -1 where one cannot go. */
export function distances(m: Dedale, from: number, sauf: readonly number[] = []): number[] {
  const out = m.murs.map(() => -1), line = [from];
  out[from] = 0;
  for (let i = 0; i < line.length; i++) for (let d = 0; d < 4; d++) {
    const n = pas(m, line[i], d);
    if (out[n] < 0 && !sauf.includes(n)) (out[n] = out[line[i]] + 1), line.push(n);
  }
  return out;
}
export function dedale(l: number, h: number, portes = 4): Dedale {
  const murs = Array<number>(l * h).fill(0), seen = new Set<number>(), path = [floor(random() * l * h)];
  const ouvre = (a: number, b: number) => (b === a + 1 ? (murs[a] |= 1) : b === a - 1 ? (murs[b] |= 1) : b > a ? (murs[a] |= 2) : (murs[b] |= 2));
  const autour = (c: number) => [c >= l ? c - l : -1, c % l < l - 1 ? c + 1 : -1, c < l * (h - 1) ? c + l : -1, c % l ? c - 1 : -1].filter((x) => x >= 0);
  seen.add(path[0]);
  while (path.length) {
    const c = path[path.length - 1], next = shuffle(autour(c)).find((x) => !seen.has(x));
    if (next === undefined) path.pop();
    else ouvre(c, next), seen.add(next), path.push(next);
  }
  // A few doors more: getting lost should not always mean going back.
  for (let i = 0; i < portes; i++) {
    const c = floor(random() * l * h);
    ouvre(c, pick(autour(c)));
  }
  return { l, h, murs };
}
/** A maze, where one starts, the paper, the throne, and holes that never bar the only way. */
export function aventure(l = 7, h = 5) {
  for (;;) {
    const m = dedale(l, h), all = m.murs.map((_, i) => i), depart = pick(all), d0 = distances(m, depart), papier = pick(all.filter((c) => d0[c] >= 6)), d1 = papier === undefined ? [] : distances(m, papier), trone = pick(all.filter((c) => d1[c] >= 6 && c !== depart));
    if (papier === undefined || trone === undefined) continue;
    const trous: number[] = [];
    for (const c of shuffle(all)) {
      if (trous.length === 4) break;
      if ([depart, papier, trone].includes(c)) continue;
      const t = [...trous, c], a = distances(m, depart, t), b = distances(m, papier, t);
      if (a[papier] >= 0 && a[papier] <= d0[papier] + 4 && b[trone] >= 0 && b[trone] <= d1[trone] + 4) trous.push(c);
    }
    if (trous.length >= 3) return { m, depart, papier, trone, trous };
  }
}
