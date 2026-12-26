// A QR code, bytes only, medium correction, versions 1 to 10: enough for an address.
const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = EXP[i + 255] = x;
  LOG[x] = i;
  x = (x << 1) ^ (x & 128 ? 0x11d : 0);
}
/** By version: correction bytes a block, then blocks and data bytes of each kind. */
const M: number[][] = [[], [10, 1, 16], [16, 1, 28], [26, 1, 44], [18, 2, 32], [24, 2, 43], [16, 4, 27], [18, 4, 31], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44]];
const SPOTS: number[][] = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
function correction(data: number[], n: number) {
  let g = [1];
  for (let i = 0; i < n; i++) {
    const next = new Array(g.length + 1).fill(0);
    g.forEach((v, j) => {
      next[j] ^= v;
      if (v) next[j + 1] ^= EXP[LOG[v] + i];
    });
    g = next;
  }
  const r = [...data, ...new Array(n).fill(0)];
  for (let i = 0; i < data.length; i++) if (r[i]) for (let j = 0, f = LOG[r[i]]; j < g.length; j++) if (g[j]) r[i + j] ^= EXP[LOG[g[j]] + f];
  return r.slice(data.length);
}
const MASKS: ((r: number, c: number) => boolean)[] = [(r, c) => (r + c) % 2 === 0, (r) => r % 2 === 0, (_, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0, (r, c) => ((r >> 1) + ((c / 3) | 0)) % 2 === 0, (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0, (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0];
export function qr(text: string): boolean[][] {
  const bytes = [...new TextEncoder().encode(text)], v = M.findIndex((m, i) => i > 0 && m[1] * m[2] + (m[3] ?? 0) * (m[4] ?? 0) >= bytes.length + (i > 9 ? 3 : 2));
  if (v < 0) throw new Error("adresse trop longue");
  const [ec, ...kinds] = M[v], room = kinds[0] * kinds[1] + (kinds[2] ?? 0) * (kinds[3] ?? 0), bits: number[] = [], put = (x: number, n: number) => {
    for (let i = n - 1; i >= 0; i--) bits.push((x >> i) & 1);
  };
  put(4, 4);
  put(bytes.length, v > 9 ? 16 : 8);
  bytes.forEach((b) => put(b, 8));
  put(0, Math.min(4, room * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = Array.from({ length: bits.length / 8 }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).join(""), 2));
  for (let i = 0; data.length < room; i++) data.push(i % 2 ? 0x11 : 0xec);
  const blocks: number[][] = [];
  for (let k = 0, at = 0; k < kinds.length; k += 2) for (let i = 0; i < kinds[k]; i++, at += kinds[k + 1]) blocks.push(data.slice(at, at + kinds[k + 1]));
  const checks = blocks.map((b) => correction(b, ec)), all: number[] = [];
  for (let i = 0; i < Math.max(...blocks.map((b) => b.length)); i++) for (const b of blocks) if (i < b.length) all.push(b[i]);
  for (let i = 0; i < ec; i++) for (const c of checks) all.push(c[i]);
  // --- The square -----------------------------------------------------------------------
  const n = 17 + v * 4, grid: (boolean | null)[][] = Array.from({ length: n }, () => new Array(n).fill(null)), set = (r: number, c: number, on: boolean) => {
    if (r >= 0 && c >= 0 && r < n && c < n) grid[r][c] = on;
  };
  for (const [r0, c0] of [[0, 0], [0, n - 7], [n - 7, 0]]) for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) {
    const d = Math.max(Math.abs(r - 3), Math.abs(c - 3));
    set(r0 + r, c0 + c, d !== 2 && d < 4);
  }
  for (const r0 of SPOTS[v]) for (const c0 of SPOTS[v]) if (grid[r0][c0] === null) for (let r = -2; r < 3; r++) for (let c = -2; c < 3; c++) set(r0 + r, c0 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  for (let i = 8; i < n - 8; i++) for (const [r, c] of [[6, i], [i, 6]]) if (grid[r][c] === null) grid[r][c] = i % 2 === 0;
  const formats = (mask: number) => {
    let f = mask << 10;
    for (let i = 14; i > 9; i--) if ((f >> i) & 1) f ^= 0x537 << (i - 10);
    f = ((mask << 10) | f) ^ 0x5412;
    for (let i = 0; i < 15; i++) {
      const on = ((f >> i) & 1) === 1;
      set(i < 6 ? i : i < 8 ? i + 1 : n - 15 + i, 8, on);
      set(8, i < 8 ? n - 1 - i : i < 9 ? 7 : 14 - i, on);
    }
    set(n - 8, 8, true);
  };
  formats(0);
  if (v > 6) {
    let f = v << 12;
    for (let i = 17; i > 11; i--) if ((f >> i) & 1) f ^= 0x1f25 << (i - 12);
    f |= v << 12;
    for (let i = 0; i < 18; i++) {
      const on = ((f >> i) & 1) === 1, a = (i / 3) | 0, b = n - 11 + (i % 3);
      set(a, b, on);
      set(b, a, on);
    }
  }
  const free: [number, number][] = [];
  for (let c = n - 1, up = true; c > 0; c -= 2, up = !up) {
    if (c === 6) c--;
    for (let i = 0; i < n; i++) for (const k of [c, c - 1]) {
      const r = up ? n - 1 - i : i;
      if (grid[r][k] === null) free.push([r, k]);
    }
  }
  const stream = all.flatMap((b) => Array.from({ length: 8 }, (_, i) => (b >> (7 - i)) & 1));
  let best: boolean[][] = [], least = Infinity;
  for (let m = 0; m < 8; m++) {
    formats(m);
    free.forEach(([r, c], i) => (grid[r][c] = (stream[i] ?? 0) === 1 !== MASKS[m](r, c)));
    const cost = ugly(grid as boolean[][]);
    if (cost < least) [best, least] = [grid.map((row) => [...row] as boolean[]), cost];
  }
  return best;
}
function ugly(g: boolean[][]) {
  const n = g.length;
  let cost = 0, dark = 0;
  for (const at of [(r: number, c: number) => g[r][c], (r: number, c: number) => g[c][r]]) for (let r = 0; r < n; r++) {
    let run = 0, last: boolean | null = null, line = "";
    for (let c = 0; c < n; c++) {
      const x = at(r, c);
      line += x ? 1 : 0;
      run = x === last ? run + 1 : 1;
      last = x;
      if (run === 5) cost += 3;
      else if (run > 5) cost++;
    }
    for (const p of ["10111010000", "00001011101"]) for (let i = line.indexOf(p); i >= 0; i = line.indexOf(p, i + 1)) cost += 40;
  }
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (g[r][c]) dark++;
    if (r && c && g[r][c] === g[r - 1][c] && g[r][c] === g[r][c - 1] && g[r][c] === g[r - 1][c - 1]) cost += 3;
  }
  return cost + Math.floor(Math.abs((dark / (n * n)) * 100 - 50) / 5) * 10;
}
