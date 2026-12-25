// Bodies, solids and rays. Solids are upright boxes (turned around the vertical,
// their top may climb along z like a ramp or a roof) and upright cylinders.
import { abs, ceil, clamp, cos, floor, hypot, max, min, sin, sqrt } from "./noise";

export interface Solid {
  round: boolean;
  x: number;
  z: number;
  /** Foot and top; a climbing box has its low end here. */
  y0: number;
  y1: number;
  /** Half sizes; a cylinder keeps its radius in hw. */
  hw: number;
  hd: number;
  c: number;
  s: number;
  rise: number;
  /** 0 ruins, >0 a piece, <0 a tree or a rock. */
  tag: number;
  off: boolean;
  mark: number;
}
export const box = (x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0, rise = 0, tag = 0): Solid => ({ round: false, x, z, y0: y, y1: y + h, hw: w / 2, hd: d / 2, c: cos(yaw), s: sin(yaw), rise, tag, off: false, mark: 0 });
export const post = (x: number, y: number, z: number, r: number, h: number, tag = 0): Solid => ({ round: true, x, z, y0: y, y1: y + h, hw: r, hd: r, c: 1, s: 0, rise: 0, tag, off: false, mark: 0 });

export interface Body {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  radius: number;
  height: number;
  grounded: boolean;
  /** What it stands on: a solid, or null for the soil. */
  floor: Solid | null;
  /** Slope of the soil underfoot, as a tangent. */
  steep: number;
  /** Set when a wall stopped it this step. */
  bumped: Solid | null;
}
export interface Hit {
  t: number;
  x: number;
  y: number;
  z: number;
  solid: Solid | null;
  /** The side that was touched. */
  nx: number;
  ny: number;
  nz: number;
}
const CELL = 8, key = (i: number, j: number) => (i + 512) * 2048 + (j + 512);
export type Soil = (x: number, z: number) => number;

export class Space {
  private cells = new Map<number, Solid[]>();
  private stamp = 1;
  soil: Soil;
  constructor(soil: Soil) {
    this.soil = soil;
  }
  private span(s: Solid, visit: (k: number) => void) {
    const ex = s.round ? s.hw : abs(s.c) * s.hw + abs(s.s) * s.hd, ez = s.round ? s.hw : abs(s.s) * s.hw + abs(s.c) * s.hd;
    for (let i = floor((s.x - ex) / CELL); i <= floor((s.x + ex) / CELL); i++) for (let j = floor((s.z - ez) / CELL); j <= floor((s.z + ez) / CELL); j++) visit(key(i, j));
  }
  add(s: Solid) {
    this.span(s, (k) => {
      const list = this.cells.get(k);
      if (list) list.push(s);
      else this.cells.set(k, [s]);
    });
    return s;
  }
  remove(s: Solid) {
    this.span(s, (k) => {
      const list = this.cells.get(k), i = list ? list.indexOf(s) : -1;
      if (i >= 0) list!.splice(i, 1);
    });
  }
  /** Every solid whose cell is within reach, once each. */
  near(x: number, z: number, r: number, visit: (s: Solid) => void) {
    const mark = ++this.stamp;
    for (let i = floor((x - r) / CELL); i <= floor((x + r) / CELL); i++) for (let j = floor((z - r) / CELL); j <= floor((z + r) / CELL); j++) {
      const list = this.cells.get(key(i, j));
      if (list) for (const s of list) if (s.mark !== mark && !s.off) {
        s.mark = mark;
        visit(s);
      }
    }
  }
  /** Height of a solid's top under a point, or -Infinity beside it. */
  static top(s: Solid, x: number, z: number, margin = 0) {
    const dx = x - s.x, dz = z - s.z;
    if (s.round) return dx * dx + dz * dz <= (s.hw + margin) ** 2 ? s.y1 : -Infinity;
    const lx = dx * s.c - dz * s.s, lz = dx * s.s + dz * s.c;
    if (abs(lx) > s.hw + margin || abs(lz) > s.hd + margin) return -Infinity;
    return s.rise ? s.y1 + s.rise * clamp((lz / s.hd + 1) / 2) : s.y1;
  }
  /** Highest ground not above `limit`. */
  floorAt(x: number, z: number, limit: number, margin = 0.05): { y: number; solid: Solid | null } {
    let y = this.soil(x, z), solid: Solid | null = null;
    this.near(x, z, 0.4, (s) => {
      const t = Space.top(s, x, z, margin);
      if (t > y && t <= limit) {
        y = t;
        solid = s;
      }
    });
    return { y, solid };
  }
  /** Lowest underside above a height. */
  ceilingAt(x: number, z: number, from: number) {
    let y = Infinity;
    this.near(x, z, 0.4, (s) => {
      const t = Space.top(s, x, z, 0);
      if (t === -Infinity) return;
      const under = t - (s.y1 - s.y0);
      if (under >= from && under < y) y = under;
    });
    return y;
  }
  /** Moves a body for one step: walls push it aside, floors carry it. `climb` is the step it can take. */
  move(b: Body, dt: number, climb = 0.5) {
    const dist = hypot(b.vx, b.vz) * dt, n = max(1, ceil(dist / 0.18)), feet = b.y;
    b.bumped = null;
    for (let i = 0; i < n; i++) {
      b.x += (b.vx * dt) / n;
      b.z += (b.vz * dt) / n;
      for (let pass = 0; pass < 2; pass++) this.near(b.x, b.z, b.radius + 0.1, (s) => this.push(b, s, feet, climb));
    }
    // Vertical: never through a floor that was underfoot a moment ago.
    const soil = this.soil(b.x, b.z), under = this.floorAt(b.x, b.z, feet + climb);
    let y = b.y + b.vy * dt;
    if (b.vy > 0) {
      const roof = this.ceilingAt(b.x, b.z, feet + b.height * 0.6);
      if (y + b.height > roof) {
        y = min(y, roof - b.height);
        b.vy = min(0, b.vy);
      }
    }
    const e = 0.6, sx = (this.soil(b.x + e, b.z) - this.soil(b.x - e, b.z)) / (2 * e), sz = (this.soil(b.x, b.z + e) - this.soil(b.x, b.z - e)) / (2 * e);
    b.steep = under.solid ? 0 : hypot(sx, sz);
    if (y <= under.y || (b.grounded && b.vy <= 0 && y - under.y < 0.45)) {
      y = under.y;
      b.vy = 0;
      b.grounded = true;
      b.floor = under.solid;
    } else {
      b.grounded = false;
      b.floor = null;
    }
    b.y = max(y, soil);
    // Too steep to stand: the soil lets go.
    if (b.grounded && !under.solid && b.steep > 1.05) {
      const k = 9 * dt * min(2, b.steep);
      b.vx -= (sx / b.steep) * k;
      b.vz -= (sz / b.steep) * k;
      if (b.vx * sx + b.vz * sz > 0) {
        // No climbing either.
        const up = (b.vx * sx + b.vz * sz) / (b.steep * b.steep), f = min(1, (b.steep - 1.05) * 2.5);
        b.vx -= sx * up * f;
        b.vz -= sz * up * f;
      }
    }
  }
  private push(b: Body, s: Solid, feet: number, climb: number) {
    const dx = b.x - s.x, dz = b.z - s.z;
    if (s.round) {
      if (s.y1 <= feet + climb || s.y0 >= feet + b.height) return;
      const r = s.hw + b.radius, d2 = dx * dx + dz * dz;
      if (d2 >= r * r) return;
      const d = sqrt(d2) || 1e-4, k = r / d;
      b.x = s.x + dx * k;
      b.z = s.z + dz * k;
      this.lose(b, dx / d, dz / d, s);
      return;
    }
    const lx = dx * s.c - dz * s.s, lz = dx * s.s + dz * s.c, px = clamp(lx, -s.hw, s.hw), pz = clamp(lz, -s.hd, s.hd), ox = lx - px, oz = lz - pz, d2 = ox * ox + oz * oz;
    if (d2 >= b.radius * b.radius) return;
    const lift = s.rise ? s.rise * clamp((pz / s.hd + 1) / 2) : 0;
    if (s.y1 + lift <= feet + climb || s.y0 + lift >= feet + b.height) return;
    let nx: number, nz: number, out: number;
    if (d2 > 1e-8) {
      const d = sqrt(d2);
      nx = ox / d;
      nz = oz / d;
      out = b.radius - d;
    } else {
      // Inside: leave by the nearest side.
      const ex = s.hw - abs(lx), ez = s.hd - abs(lz);
      if (ex < ez) [nx, nz, out] = [lx < 0 ? -1 : 1, 0, ex + b.radius];
      else [nx, nz, out] = [0, lz < 0 ? -1 : 1, ez + b.radius];
    }
    const wx = nx * s.c + nz * s.s, wz = -nx * s.s + nz * s.c;
    b.x += wx * out;
    b.z += wz * out;
    this.lose(b, wx, wz, s);
  }
  private lose(b: Body, nx: number, nz: number, s: Solid) {
    const v = b.vx * nx + b.vz * nz;
    if (v < 0) {
      b.vx -= nx * v;
      b.vz -= nz * v;
      if (v < -0.6) b.bumped = s;
    }
  }
  /** First thing on the way. `soil` can be left out when only solids matter. */
  ray(x: number, y: number, z: number, dx: number, dy: number, dz: number, far: number, opts: { soil?: boolean; skip?: (s: Solid) => boolean } = {}): Hit | null {
    let t = far, hit: Solid | null = null, nx = 0, ny = 1, nz = 0;
    const mark = ++this.stamp, flat = hypot(dx, dz), reach = flat * far, steps = ceil(reach / 4) + 1;
    for (let i = 0; i <= steps; i++) {
      const at = (i / steps) * far;
      if (at - 8 / max(flat, 0.05) > t) break;
      const X = x + dx * at, Z = z + dz * at;
      for (let a = floor((X - 3) / CELL); a <= floor((X + 3) / CELL); a++) for (let b = floor((Z - 3) / CELL); b <= floor((Z + 3) / CELL); b++) {
        const list = this.cells.get(key(a, b));
        if (list) for (const s of list) {
          if (s.mark === mark || s.off) continue;
          s.mark = mark;
          if (opts.skip?.(s)) continue;
          const ox = x - s.x, oz = z - s.z;
          if (s.round) {
            const A = dx * dx + dz * dz, B = ox * dx + oz * dz, C = ox * ox + oz * oz - s.hw * s.hw, D = B * B - A * C;
            if (D > 0 && A > 1e-9) {
              const q = (-B - sqrt(D)) / A, h = y + dy * q;
              if (q >= 0 && q < t && h >= s.y0 && h <= s.y1) [t, hit, nx, ny, nz] = [q, s, (ox + dx * q) / s.hw, 0, (oz + dz * q) / s.hw];
            }
            if (dy < 0) {
              const q = (s.y1 - y) / dy;
              if (q >= 0 && q < t && (ox + dx * q) ** 2 + (oz + dz * q) ** 2 < s.hw * s.hw) [t, hit, nx, ny, nz] = [q, s, 0, 1, 0];
            }
            continue;
          }
          const lx = ox * s.c - oz * s.s, lz = ox * s.s + oz * s.c, ex = dx * s.c - dz * s.s, ez = dx * s.s + dz * s.c;
          // A climbing box is sheared back to a straight one.
          const k = s.rise / (2 * s.hd), ly = y - s.y0 - k * (lz + s.hd), ey = dy - k * ez;
          let t0 = 0, t1 = t, side = -1;
          const slab = (o: number, d: number, lo: number, hi: number, axis: number) => {
            if (abs(d) < 1e-9) return o >= lo && o <= hi;
            let q0 = (lo - o) / d, q1 = (hi - o) / d;
            if (q0 > q1) [q0, q1] = [q1, q0];
            if (q0 > t0) {
              t0 = q0;
              side = axis;
            }
            t1 = min(t1, q1);
            return t0 <= t1;
          };
          if (slab(lx, ex, -s.hw, s.hw, 0) && slab(ly, ey, 0, s.y1 - s.y0, 1) && slab(lz, ez, -s.hd, s.hd, 2) && t0 < t && side >= 0) {
            t = t0;
            hit = s;
            if (side === 1) [nx, ny, nz] = [0, ey < 0 ? 1 : -1, 0];
            else {
              const sx = side === 0 ? (ex < 0 ? 1 : -1) : 0, sz = side === 2 ? (ez < 0 ? 1 : -1) : 0;
              [nx, ny, nz] = [sx * s.c + sz * s.s, 0, -sx * s.s + sz * s.c];
            }
          }
        }
      }
    }
    if (opts.soil !== false) {
      // Marches over the hills, then closes in on the crossing.
      let last = 0;
      for (let q = min(0.8, t); ; q = min(t, q + max(0.8, (y + dy * q - this.soil(x + dx * q, z + dz * q)) * 0.4))) {
        if (y + dy * q < this.soil(x + dx * q, z + dz * q)) {
          let a = last, b = q;
          for (let i = 0; i < 7; i++) {
            const m = (a + b) / 2;
            if (y + dy * m < this.soil(x + dx * m, z + dz * m)) b = m;
            else a = m;
          }
          if (b < t) [t, hit, nx, ny, nz] = [b, null, 0, 1, 0];
          return { t, x: x + dx * t, y: y + dy * t, z: z + dz * t, solid: hit, nx, ny, nz };
        }
        if (q >= t) break;
        last = q;
      }
    }
    return hit ? { t, x: x + dx * t, y: y + dy * t, z: z + dz * t, solid: hit, nx, ny, nz } : null;
  }
  /** Can two points see each other? Trees hardly hide anything. */
  clear(ax: number, ay: number, az: number, bx: number, by: number, bz: number) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, d = hypot(dx, dy, dz) || 1;
    return !this.ray(ax, ay, az, dx / d, dy / d, dz / d, d - 0.3, { skip: (s) => s.tag < 0 && s.hw < 1 });
  }
}
