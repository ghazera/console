// Planks, oysters, marbles, liar's dice and wobbling piles: the rules, without a picture.
import type { Place } from "./cartouches.ts";

type Hasard = () => number;
const { sin, cos, PI, max, min, abs, floor, hypot, sqrt } = Math;

// --- Planks over the fondue ----------------------------------------------------------------------------------
export interface Planche {
  /** -1: gone, 0: sound, 1: it has already trembled. */
  etat: -1 | 0 | 1;
  /** Cheese on it: worth going there, and everybody knows it. */
  tome: boolean;
}
export const planches = (n: number, h: Hasard = Math.random): Planche[] => {
  const l: Planche[] = Array.from({ length: n }, () => ({ etat: 0, tome: false }));
  l[floor(h() * n)].tome = true;
  return l;
};
/** Which ones tremble, and which of those give way. Two people on one plank are always too heavy. */
export function cede(l: Planche[], gens: number[], n: number, h: Hasard = Math.random): { tremble: number[]; tombe: number[] } {
  const la = l.map((_, i) => i).filter((i) => l[i].etat >= 0), lourd = la.filter((i) => gens.filter((q) => q === i).length > 1), tombe = [...lourd];
  const tire = (libres: number[], poids: (i: number) => number) => {
    let x = h() * libres.reduce((a, i) => a + poids(i), 0);
    return libres.find((i) => (x -= poids(i)) < 0) ?? libres[libres.length - 1];
  };
  while (tombe.length < min(n, la.length)) tombe.push(tire(la.filter((i) => !tombe.includes(i)), (i) => (l[i].etat ? 2.2 : 1)));
  const tremble = [...tombe], reste = la.filter((i) => !tombe.includes(i));
  // A few more, for the heart: those with somebody on them first.
  for (let k = 0; k < 2 && reste.length; k++) {
    const i = tire(reste, (q) => (gens.includes(q) ? 4 : 1));
    tremble.push(i), reste.splice(reste.indexOf(i), 1);
  }
  return { tremble, tombe };
}
/** Marcel goes where the cheese is, unless he thinks. */
export function marcelSaute(l: Planche[], h: Hasard = Math.random): number {
  const la = l.map((_, i) => i).filter((i) => l[i].etat >= 0), tome = la.find((i) => l[i].tome), saines = la.filter((i) => !l[i].etat && !l[i].tome);
  if (tome !== undefined && h() < 0.32) return tome;
  const ou = saines.length ? saines : la;
  return ou[floor(h() * ou.length)];
}

// --- The last oyster ---------------------------------------------------------------------------------------------
/** A tray in rows, each shifted by half a shell: [row, column]. */
export type Plateau = [number, number][];
export const PLATEAUX: Record<"grand" | "moyen" | "petit", number[]> = { grand: [4, 5, 4, 3], moyen: [3, 4, 3, 2], petit: [3, 4, 3] };
/** Where they lie, one shell being 1 wide. */
export const etale = (rangs: number[]): Plateau => rangs.flatMap((n, r) => Array.from({ length: n }, (_, k): [number, number] => [k - (n - 1) / 2, (r - (rangs.length - 1) / 2) * 0.866]));
export const touche = (p: Plateau, a: number, b: number) => a !== b && hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]) < 1.1;
/** One, or two that touch. */
export const permis = (p: Plateau, reste: boolean[], l: number[]) => (l.length === 1 || (l.length === 2 && touche(p, l[0], l[1]))) && l.every((i) => reste[i]);
export function coupsHuitres(p: Plateau, reste: boolean[]): number[][] {
  const la = reste.flatMap((x, i) => (x ? [i] : []));
  return [...la.map((i) => [i]), ...la.flatMap((a) => la.filter((b) => b > a && touche(p, a, b)).map((b) => [a, b]))];
}
/** How likely each move is to leave him the last one, if the others play as they like. Only looked at when few are left. */
export function marcelGobe(p: Plateau, reste: boolean[], joueurs: number, h: Hasard = Math.random): number[] {
  const l = coupsHuitres(p, reste), n = reste.filter(Boolean).length;
  if (n > 9 || h() < 0.2) return l[floor(h() * l.length)];
  const vu = new Map<string, number>(), masque = (r: boolean[]) => r.map((x) => (x ? 1 : 0)).join("");
  /** Chance that Marcel is the one who takes the last, `q` turns after his own. */
  const perd = (r: boolean[], q: number): number => {
    const k = `${masque(r)}${q}`, su = vu.get(k);
    if (su !== undefined) return su;
    const c = coupsHuitres(p, r), v = c.map((m) => {
      const s = r.map((x, i) => x && !m.includes(i));
      return s.some(Boolean) ? perd(s, (q + 1) % joueurs) : q === 0 ? 1 : 0;
    }), x = q === 0 ? min(...v) : v.reduce((a, b) => a + b, 0) / v.length;
    vu.set(k, x);
    return x;
  };
  const notes = l.map((m) => {
    const s = reste.map((x, i) => x && !m.includes(i));
    return s.some(Boolean) ? perd(s, 1 % joueurs) : 1;
  }), mieux = min(...notes), bons = l.filter((_, i) => notes[i] <= mieux + 1e-9);
  return bons[floor(h() * bons.length)];
}

// --- Heads through the nails ---------------------------------------------------------------------------------------
export interface Clou {
  x: number;
  y: number;
  r: number;
  /** A drum: it throws back, and it pays. */
  gros?: boolean;
}
/** Four arms that turn. */
export interface Moulin {
  x: number;
  y: number;
  r: number;
  v: number;
}
export interface Bille {
  p: Place;
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  /** Seconds since it last hit something, and how hard. */
  choc: number;
  fort: number;
  /** Drums touched, up to three that count. */
  bing: number;
  case: number;
  lent: number;
}
export type Case = { k: "pts"; n: number } | { k: "bois"; n: number } | { k: "donne"; n: number } | { k: "vole"; n: number } | { k: "double"; n: number };
export const LARGE = 1000, HAUT = 700, RB = 30, CASES = 10, FOND = 552;
/** Five boards, each a little less honest. */
export function planche(niveau: number): { clous: Clou[]; moulins: Moulin[] } {
  const clous: Clou[] = [], moulins: Moulin[] = [], loin = (x: number, y: number, r: number) => ![...moulins.map((m) => ({ x: m.x, y: m.y, r: m.r + 58 })), ...clous.filter((c) => c.gros).map((c) => ({ x: c.x, y: c.y, r: c.r + 58 }))].some((m) => hypot(m.x - x, m.y - y) < m.r + r + 8);
  if (niveau === 1 || niveau === 4) for (const [x, y] of [[250, 290], [500, 190], [750, 290]]) clous.push({ x, y, r: 40, gros: true });
  if (niveau === 2) moulins.push({ x: 300, y: 300, r: 92, v: 2.2 }, { x: 700, y: 300, r: 92, v: -2.2 });
  if (niveau === 3) moulins.push({ x: 500, y: 310, r: 130, v: 1.7 }), clous.push({ x: 180, y: 220, r: 36, gros: true }, { x: 820, y: 220, r: 36, gros: true });
  if (niveau === 4) moulins.push({ x: 500, y: 372, r: 84, v: -2.6 });
  for (let r = 0; r < 7; r++) for (let k = 0; k <= 10 - (r % 2 ? 1 : 0); k++) {
    const x = k * 100 + (r % 2 ? 50 : 0), y = 104 + r * 62;
    if (loin(x, y, 10)) clous.push({ x, y, r: 10 });
  }
  return { clous, moulins };
}
export const cases = (niveau: number, sobre: boolean): Case[] => {
  const p = (n: number): Case => ({ k: "pts", n }), b = (n: number): Case => (sobre ? p(-n) : { k: "bois", n }), d = (n: number): Case => (sobre ? { k: "vole", n: 1 } : { k: "donne", n });
  return [
    [p(5), b(1), p(2), p(0), p(1), p(1), p(0), p(2), b(1), p(5)],
    [p(8), b(1), p(1), d(1), p(2), p(2), d(1), p(1), b(1), p(8)],
    [p(1), p(3), b(2), p(5), d(1), d(1), p(5), b(2), p(3), p(1)],
    [p(10), b(2), p(2), { k: "vole", n: 3 } as Case, p(1), p(1), { k: "vole", n: 3 } as Case, p(2), b(2), p(10)],
    [p(10), p(0), { k: "double", n: 2 } as Case, d(2), b(1), b(1), d(2), { k: "double", n: 2 } as Case, p(0), p(10)],
  ][niveau % 5];
};
export const lache = (p: Place, x: number, h: Hasard = Math.random): Bille => ({ p, x: max(RB, min(LARGE - RB, x)), y: 20, vx: (h() - 0.5) * 30, vy: 0, a: 0, choc: 9, fort: 0, bing: 0, case: -1, lent: 0 });
/** A small slice of time. `t`: the time of the mills. Returns what was hit: how hard, where, by whom, and whether it was a drum. */
export function rebondit(l: Bille[], { clous, moulins }: { clous: Clou[]; moulins: Moulin[] }, t: number, dt: number, h: Hasard = Math.random): { f: number; x: number; y: number; b: Bille; gros: boolean }[] {
  const out: { f: number; x: number; y: number; b: Bille; gros: boolean }[] = [], pas = max(1, Math.ceil(dt / 0.004)), d = dt / pas;
  /** Pushed out of a round thing at (x, y), which itself moves at (ux, uy). */
  const heurte = (b: Bille, x: number, y: number, r: number, e: number, ux = 0, uy = 0, gros = false) => {
    const dx = b.x - x, dy = b.y - y, q = hypot(dx, dy) || 1, trop = RB + r - q;
    if (trop <= 0) return false;
    const nx = dx / q, ny = dy / q, v = (b.vx - ux) * nx + (b.vy - uy) * ny;
    b.x += nx * trop, b.y += ny * trop;
    if (v >= 0) return false;
    b.vx -= (1 + e) * v * nx, b.vy -= (1 + e) * v * ny;
    b.vx += (h() - 0.5) * 26;
    if (gros) (b.vx += nx * 210), (b.vy += ny * 210), b.bing++;
    if (-v > 70) (b.choc = 0), (b.fort = min(1, -v / 700)), out.push({ f: b.fort, x: x + nx * r, y: y + ny * r, b, gros });
    return true;
  };
  for (let s = 0; s < pas; s++) {
    const T = t + s * d;
    for (const b of l) {
      if (b.case >= 0 && b.vy === 0) continue;
      b.vy += 1750 * d;
      const v = hypot(b.vx, b.vy);
      if (v > 1150) (b.vx *= 1150 / v), (b.vy *= 1150 / v);
      b.x += b.vx * d, b.y += b.vy * d, (b.a += (b.vx / RB) * d * 0.6), (b.choc += d);
      if (b.x < RB) (b.x = RB), (b.vx = abs(b.vx) * 0.6);
      if (b.x > LARGE - RB) (b.x = LARGE - RB), (b.vx = -abs(b.vx) * 0.6);
      if (b.y < RB * 0.6 && b.vy < 0) b.vy = abs(b.vy) * 0.3;
      for (const c of clous) if (abs(c.y - b.y) < 80) heurte(b, c.x, c.y, c.r, c.gros ? 0.55 : 0.42, 0, 0, c.gros);
      for (const m of moulins) if (hypot(m.x - b.x, m.y - b.y) < m.r + RB + 10) for (let k = 0; k < 4; k++) {
        // The nearest point of the arm, and how fast it is going there.
        const a = T * m.v + (k * PI) / 2, cx = cos(a), cy = sin(a), u = max(0, min(m.r, (b.x - m.x) * cx + (b.y - m.y) * cy));
        heurte(b, m.x + cx * u, m.y + cy * u, 9, 0.3, -cy * u * m.v, cx * u * m.v);
      }
      // Never asleep on a nail.
      b.lent = hypot(b.vx, b.vy) < 60 && b.y < FOND ? b.lent + d : 0;
      if (b.lent > 0.5) (b.vx += h() < 0.5 ? -220 : 220), (b.vy -= 120), (b.lent = 0);
      // The compartments: thin walls, and a floor.
      if (b.y > FOND - 6) {
        const w = LARGE / CASES, k = max(0, min(CASES - 1, floor(b.x / w)));
        if (b.y > FOND + 12) {
          if (b.x < k * w + RB) (b.x = k * w + RB), (b.vx = abs(b.vx) * 0.3);
          if (b.x > (k + 1) * w - RB) (b.x = (k + 1) * w - RB), (b.vx = -abs(b.vx) * 0.3);
        } else for (let q = 0; q <= CASES; q++) heurte(b, q * w, FOND + 6, 5, 0.3);
        const sous = l.filter((o) => o !== b && o.case === k && o.y > b.y), sol = HAUT - RB - sous.length * RB * 1.7;
        if (b.y >= sol) {
          b.y = sol;
          if (b.case < 0) (b.case = k), out.push({ f: 0.4, x: b.x, y: b.y, b, gros: false });
          if (abs(b.vy) < 90) (b.vy = 0), (b.vx = 0);
          else (b.vy *= -0.25), (b.vx *= 0.5);
        }
      }
    }
    for (let i = 0; i < l.length; i++) for (let q = i + 1; q < l.length; q++) {
      const a = l[i], b = l[q], dx = b.x - a.x, dy = b.y - a.y, z = hypot(dx, dy) || 1, trop = RB * 2 - z;
      if (trop <= 0 || a.case >= 0 || b.case >= 0) continue;
      const nx = dx / z, ny = dy / z, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      (a.x -= (nx * trop) / 2), (a.y -= (ny * trop) / 2), (b.x += (nx * trop) / 2), (b.y += (ny * trop) / 2);
      if (v < 0) {
        (a.vx += v * nx * 0.92), (a.vy += v * ny * 0.92), (b.vx -= v * nx * 0.92), (b.vy -= v * ny * 0.92);
        if (-v > 90) (a.choc = b.choc = 0), (a.fort = b.fort = min(1, -v / 500)), out.push({ f: a.fort, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, b: a, gros: false });
      }
    }
  }
  return out;
}
/** The whole table gets a hip. */
export const hanche = (l: Bille[], d: -1 | 1) => l.forEach((b) => b.case < 0 && ((b.vx += d * 420), (b.vy -= 130)));

// --- Liar's dice ----------------------------------------------------------------------------------------------------
export interface Pari {
  n: number;
  v: number;
}
/** How many there are, ones being anything one likes. */
export const combien = (l: number[][], v: number) => l.flat().filter((d) => d === v || d === 1).length;
/** More dice, or as many of something bigger. */
export const monte = (avant: Pari | null, p: Pari, total: number) => Number.isInteger(p.n) && Number.isInteger(p.v) && p.v >= 2 && p.v <= 6 && p.n >= 1 && p.n <= total && (!avant || p.n > avant.n || (p.n === avant.n && p.v > avant.v));
/** The smallest claim still allowed on each face. */
export const mini = (avant: Pari | null, v: number) => (!avant ? 1 : v > avant.v ? avant.n : avant.n + 1);
const parmi = (n: number, k: number): number => (k <= 0 || k >= n ? 1 : (parmi(n - 1, k - 1) * n) / k);
/** Chance that `n` unknown dice hold at least `k` that count. */
export const chance = (n: number, k: number) => {
  let x = 0;
  for (let i = max(0, k); i <= n; i++) x += parmi(n, i) * (1 / 3) ** i * (2 / 3) ** (n - i);
  return k <= 0 ? 1 : x;
};
/** Null: he calls you a liar. */
export function marcelParie(miens: number[], total: number, avant: Pari | null, h: Hasard = Math.random): Pari | null {
  const caches = total - miens.length, vrai = (p: Pari) => chance(caches, p.n - combien([miens], p.v));
  const l = [2, 3, 4, 5, 6].flatMap((v) => [0, 1].map((k) => ({ v, n: mini(avant, v) + k }))).filter((p) => monte(avant, p, total));
  const mieux = l.map((p) => ({ p, k: vrai(p) - p.n * 0.01 + h() * 0.14 })).sort((a, b) => b.k - a.k)[0];
  if (avant && (!mieux || vrai(avant) < 0.32 + h() * 0.1 || vrai(avant) + 0.12 < 1 - vrai(mieux.p))) return null;
  // Now and then, a very large one, with a very straight face.
  if (h() < 0.12 && l.length > 3) return l[floor(h() * l.length)];
  return mieux.p;
}

// --- The pile ---------------------------------------------------------------------------------------------------------
export interface Pose {
  /** Which thing, whose, where its middle is, its half width, its height, what it weighs. */
  k: number;
  p: Place;
  x: number;
  w: number;
  h: number;
  m: number;
}
/** How far each floor hangs out: below 1 it holds. `penche`: where the whole pile is leaning, -1..1. */
export function tient(l: Pose[]): { ok: boolean; ou: number; penche: number } {
  let penche = 0;
  for (let i = l.length - 1; i > 0; i--) {
    // What is above rests on what it touches.
    const haut = l.slice(i), m = haut.reduce((a, p) => a + p.m, 0), x = haut.reduce((a, p) => a + p.x * p.m, 0) / m, bas = l[i - 1], cote0 = max(bas.x - bas.w, haut[0].x - haut[0].w), cote1 = min(bas.x + bas.w, haut[0].x + haut[0].w);
    if (cote1 <= cote0) return { ok: false, ou: i, penche: haut[0].x > bas.x ? 1 : -1 };
    const milieu = (cote0 + cote1) / 2, d = (x - milieu) / ((cote1 - cote0) / 2);
    if (abs(d) > 1) return { ok: false, ou: i, penche: d > 0 ? 1 : -1 };
    if (abs(d) > abs(penche)) penche = d;
  }
  return { ok: true, ou: -1, penche };
}
/** How far it swings with so much on it. */
export const balance = (n: number) => 120 + min(230, n * 17);
export const cadence = (n: number) => 1.5 + min(1.5, n * 0.09);
/** Where Marcel lets go: a little beside, more and more. */
export const marcelPose = (x: number, n: number, h: Hasard = Math.random) => x + (h() + h() + h() - 1.5) * (22 + n * 4.2) + 0 * sqrt(1);
