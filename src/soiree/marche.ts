// Walking through one's own eyes, with one thumb, in front of a picture that comes a little late. The house helps, and says nothing.
import { PI, TAU, abs, clamp, cos, exp, hypot, max, min, sin } from "./pinceau.ts";

export const droite = (a: number) => { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; };
/** A way through a wall. `axe` 0: the wall runs along x. */
export interface Passe { x: number; z: number; axe: 0 | 1 }
export interface Aide { da: number; dx: number; dz: number }
const DEVANT = 0.21, COTE = PI / 2, DERRIERE = 2.45;
export class Pouce {
  /** How fast the head turns, radians a second. */ w = 0;
  /** `y`: ahead is above zero. Gives how much to walk (-0.6 to 1), how much to turn now, and whether one means to go straight. */
  lis(x: number, y: number, dt: number, vite = 3): { av: number; da: number; droit: boolean } {
    const m = min(1, hypot(x, y)); if (m < 0.16) return (this.w *= exp(-dt * 24)), { av: 0, da: this.w * dt, droit: false };
    const q = Math.atan2(x, y), c = abs(q), part = c < DEVANT || c > DERRIERE ? 0 : c < COTE ? ((c - DEVANT) / (COTE - DEVANT)) ** 1.15 : 1 - 0.7 * ((c - COTE) / (DERRIERE - COTE)), veut = -Math.sign(q) * part * vite * m;
    // It starts softly: a short push is a small turn. It stops at once: what one sees is already a little old.
    const k = abs(veut) > abs(this.w) && veut * this.w >= 0 ? 10 : 26; this.w += (veut - this.w) * (1 - exp(-dt * k));
    return { av: c < DEVANT ? m : c < COTE ? m * min(1, 1.4 * cos(((c - DEVANT) / (COTE - DEVANT)) * COTE)) : c > 2 ? -0.6 * m : 0, da: this.w * dt, droit: c < DEVANT };
  }
}
/** Towards the middle of a door one is walking to; or simply straight, as houses are. */
export function guide(x: number, z: number, a: number, av: number, droit: boolean, portes: readonly Passe[], dt: number): Aide {
  const r: Aide = { da: 0, dx: 0, dz: 0 }; if (av < 0.2) return r; const fx = sin(a), fz = cos(a); let m = 1.75, p: Passe | null = null;
  for (const q of portes) { const c = q.axe ? fx : fz, s = c < 0 ? -1 : 1, l = (q.axe ? q.x - x : q.z - z) * s, d = abs(q.axe ? q.z - z : q.x - x); if (abs(c) > 0.62 && l > -0.4 && l < m && d < 0.45 + 0.5 * max(0, l)) (m = l), (p = q); }
  if (p) {
    const s = (p.axe ? fx : fz) < 0 ? -1 : 1, d = p.axe ? p.z - z : p.x - x, v = clamp(d * 3.4, -1.3, 1.3) * dt * av; p.axe ? (r.dz = v) : (r.dx = v);
    const la = p.axe ? Math.atan2(s, clamp(d, -0.6, 0.6)) : Math.atan2(clamp(d, -0.6, 0.6), s); r.da = clamp(droite(la - a), -1.9 * dt, 1.9 * dt) * (droit ? 1 : 0.3); return r;
  }
  if (droit) { const d = droite(Math.round(a / COTE) * COTE - a); if (abs(d) < 0.4) r.da = clamp(d, -0.75 * dt, 0.75 * dt); }
  return r;
}
/** Against a wall, at an angle: the head turns along it. Face to it, one stays: there may be something to open. */
export function longe(a: number, wx: number, wz: number, rx: number, rz: number, dt: number): number {
  const w = hypot(wx, wz); if (w < 0.0025) return 0; const bx = abs(wx) > w * 0.2 && rx * Math.sign(wx) < abs(wx) * 0.3, bz = abs(wz) > w * 0.2 && rz * Math.sign(wz) < abs(wz) * 0.3; if (bx === bz) return 0;
  if ((bx ? abs(wz) : abs(wx)) < w * 0.42) return 0; const la = bx ? (wz > 0 ? 0 : PI) : wx > 0 ? COTE : -COTE; return clamp(droite(la - a), -2.1 * dt, 2.1 * dt);
}
/** Softly to a place, looking where one should. */
export function pose(x: number, z: number, a: number, la: { x: number; z: number; a: number }, dt: number): Aide {
  const dx = la.x - x, dz = la.z - z, d = hypot(dx, dz), v = d > 0.02 ? min(1.3 * dt, d) / d : 0; return { da: clamp(droite(la.a - a), -3.2 * dt, 3.2 * dt), dx: dx * v, dz: dz * v };
}
/** On the telephone: a stick that is wherever the thumb lands, more or less, and that follows it when it goes too far. Nobody looks at it. */
export class Manette {
  private ox = 0; private oy = 0;
  /** From the middle of its place, in pixels; `r`: how far one pushes to walk fully. */
  prend(dx: number, dy: number, r: number) { (this.ox = clamp(dx, -0.6 * r, 0.6 * r)), (this.oy = clamp(dy, -0.6 * r, 0.6 * r)); }
  lis(dx: number, dy: number, r: number): [x: number, y: number] { const x = (dx - this.ox) / r, y = (dy - this.oy) / r, m = hypot(x, y), q = m > 1.3 ? (m - 1.3) / m : 0; (this.ox += x * q * r), (this.oy += y * q * r); return m < 0.12 ? [0, 0] : [x * (1 - q), y * (1 - q)]; }
}
