export const { sin, cos, PI, abs, min, max, floor, hypot, sqrt, exp, atan2, round, ceil } = Math;
export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const wrap = (a: number) => a - floor((a + PI) / (2 * PI)) * 2 * PI;
/** A whole number to 0..1, always the same for the same three. */
export function hash(a: number, b: number, c = 0) {
  let h = Math.imul(a ^ 0x27d4eb2d, 0x165667b1) ^ Math.imul(b ^ 0x5bd1e995, 0x9e3779b1) ^ Math.imul(c + 0x3c6ef372, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
/** A small repeatable dice. */
export class Dice {
  state: number;
  constructor(seed: number) {
    this.state = seed >>> 0 || 1;
  }
  roll() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  between(a: number, b: number) {
    return a + (b - a) * this.roll();
  }
  /** Whole number, both ends included. */
  int(a: number, b: number) {
    return a + floor(this.roll() * (b - a + 1));
  }
  pick<T>(list: readonly T[]) {
    return list[floor(this.roll() * list.length)];
  }
}
/** Gradient noise, about -1..1. */
export class Noise {
  private p = new Uint8Array(512);
  private gx = new Float32Array(256);
  private gz = new Float32Array(256);
  constructor(seed: number) {
    const dice = new Dice(seed), order = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) {
      const j = dice.int(0, i);
      [order[i], order[j]] = [order[j], order[i]];
    }
    for (let i = 0; i < 512; i++) this.p[i] = order[i & 255];
    for (let i = 0; i < 256; i++) {
      this.gx[i] = cos((i / 256) * PI * 2);
      this.gz[i] = sin((i / 256) * PI * 2);
    }
  }
  at(x: number, z: number) {
    const xi = floor(x), zi = floor(z), fx = x - xi, fz = z - zi, X = xi & 255, Z = zi & 255, { p, gx, gz } = this;
    const a = p[p[X] + Z], b = p[p[X + 1] + Z], c = p[p[X] + Z + 1], d = p[p[X + 1] + Z + 1];
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
    const n0 = gx[a] * fx + gz[a] * fz, n1 = gx[b] * (fx - 1) + gz[b] * fz, n2 = gx[c] * fx + gz[c] * (fz - 1), n3 = gx[d] * (fx - 1) + gz[d] * (fz - 1);
    return (n0 + (n1 - n0) * u + (n2 + (n3 - n2) * u - n0 - (n1 - n0) * u) * v) * 1.5;
  }
  fbm(x: number, z: number, octaves: number) {
    let v = 0, a = 0.5, f = 1;
    for (let i = 0; i < octaves; i++) {
      v += this.at(x * f + i * 17.3, z * f - i * 9.1) * a;
      a *= 0.5;
      f *= 2.03;
    }
    return v;
  }
}
