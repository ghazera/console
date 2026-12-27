// What the choir sings, and what has to be given back.
export type Sens = { k: "endroit" } | { k: "envers" } | { k: "sans"; c: number };
/** What must be given back. */
export const attendu = (l: number[], s: Sens) => (s.k === "envers" ? [...l].reverse() : s.k === "sans" ? l.filter((x) => x !== s.c) : [...l]);
/** Never three times the same in a row, and never a song on one note. */
export function chanson(n: number, h: () => number = Math.random): number[] {
  const l: number[] = [];
  while (l.length < n) {
    const x = Math.floor(h() * 4);
    if (l.length > 1 && l[l.length - 1] === x && l[l.length - 2] === x) continue;
    l.push(x);
  }
  if (n > 2 && l.every((x) => x === l[0])) l[n - 1] = (l[0] + 1) % 4;
  return l;
}
