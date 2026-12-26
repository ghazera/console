// Rules of the fair that need neither a wall nor a telephone: how a marshmallow browns, where a hop leads.
import { abs, atan2, clamp, cos, hypot, max, PI, random, TAU } from "./pinceau";

export const PARTS = 14, CUIT = 0.62, CRAME = 1.3;
export interface Guimauve {
  a: number;
  c: number[];
  bas: boolean;
  /** 0: out of the fire. 1: in it. */
  h: number;
  feu: number;
}
export const guimauveNeuve = (): Guimauve => ({ a: random() * TAU, c: Array(PARTS).fill(0), bas: false, h: 0, feu: 0 });
/** A moment by the fire. `vent`: where the heat comes from, from straight below. */
export function rotit(m: Guimauve, dt: number, chaud: number, vent: number) {
  m.h = clamp(m.h + (m.bas ? dt * 6 : -dt * 7));
  m.feu = max(0, m.feu - dt * (m.bas ? 0.2 : 1.6));
  if (m.h < 0.5) return;
  for (let i = 0; i < PARTS; i++) {
    const a = m.a + (i / PARTS) * TAU, k = max(0, cos(a - PI / 2 - vent)) ** 3;
    m.c[i] += k * dt * chaud * (m.feu > 0.3 ? 1.5 : 1);
    if (m.c[i] > CRAME + 0.25 && k > 0.4 && m.feu < 0.3) m.feu = 1;
  }
}
export const bilanGuimauve = (m: Guimauve) => ({ dore: m.c.filter((x) => x >= CUIT && x <= CRAME).length / PARTS, crame: m.c.filter((x) => x > CRAME).length / PARTS });
/** The pad next to this one, in the direction of a finger. */
export function voisin(l: readonly { x: number; y: number }[], de: number, a: number): number {
  let best = -1, score = 1e9;
  l.forEach((p, i) => {
    const dx = p.x - l[de].x, dy = (p.y - l[de].y) * 1.35, d = hypot(dx, dy), e = abs(((atan2(dy, dx) - a + PI * 3) % TAU) - PI);
    if (i === de || d > 340 || e > 1.05) return;
    const s = d * (1 + 2.2 * e);
    if (s < score) (score = s), (best = i);
  });
  return best;
}
