// The legs of an explorer: where each foot is, on the ground or on its way, for any speed and any
// direction. A planted foot stays where it is until its turn comes; the body goes over it.
import * as THREE from "three";
import { clamp, mix, ramp, type Rig } from "../../common/motion";
import { wrap } from "../world/noise";

const { sin, cos, max, min, abs, hypot, sqrt, exp, atan2, PI } = Math;
/** Where a foot is between two contacts: when, how far ahead, how high, how much it points down. */
type Key = [k: number, ahead: number, up: number, tip: number];
/** A way of going: everything here is mixed with its neighbours, never switched. */
interface Way {
  /** Length of the step it is drawn for. */
  step: number;
  /** Share of the cycle each foot spends on the ground, and how far ahead of the body it lands. */
  duty: number;
  ahead: number;
  /** The foot as it lands and as it leaves: how much it points down. */
  strike: number;
  off: number;
  /** Half the distance between the two feet. */
  lane: number;
  swing: Key[];
  /** The body: how low it goes, how much it rises and falls, and when it is lowest. */
  low: number;
  bob: number;
  dip: number;
  lean: number;
  /** Hips and shoulders turning against each other, hips tipping and going from foot to foot. */
  twist: number;
  chest: number;
  tip: number;
  sway: number;
  /** Arms: shoulder and elbow, behind and in front; how far from the body. */
  back: number;
  front: number;
  foldBack: number;
  foldFront: number;
  out: number;
}
const WALK: Way = {
  step: 0.78, duty: 0.55, ahead: 0.36, strike: -0.32, off: 0.86, lane: 0.075, swing: [[0.2, -0.4, 0.13, 0.98], [0.46, -0.06, 0.1, 0.42], [0.72, 0.28, 0.075, -0.16], [0.9, 0.4, 0.045, -0.36]],
  low: 0.036, bob: 0.02, dip: 0.03, lean: 0.045, twist: 0.1, chest: 0.13, tip: 0.05, sway: 0.021, back: -0.46, front: 0.36, foldBack: 0.2, foldFront: 0.52, out: 0.13,
};
const RUN: Way = {
  step: 1.5, duty: 0.28, ahead: 0.27, strike: -0.1, off: 0.98, lane: 0.052, swing: [[0.2, -0.56, 0.31, 1.42], [0.44, -0.24, 0.43, 1.42], [0.66, 0.18, 0.31, 0.62], [0.86, 0.42, 0.14, -0.08]],
  low: 0.05, bob: 0.036, dip: 0.14, lean: 0.19, twist: 0.13, chest: 0.24, tip: 0.055, sway: 0.012, back: -0.82, front: 0.3, foldBack: 1.35, foldFront: 1.72, out: 0.2,
};
const SPRINT: Way = {
  step: 2.02, duty: 0.21, ahead: 0.25, strike: 0.16, off: 1.12, lane: 0.045, swing: [[0.18, -0.6, 0.42, 1.62], [0.42, -0.2, 0.55, 1.6], [0.64, 0.28, 0.47, 0.8], [0.84, 0.52, 0.24, 0.05]],
  low: 0.055, bob: 0.03, dip: 0.105, lean: 0.31, twist: 0.17, chest: 0.33, tip: 0.05, sway: 0.008, back: -1.12, front: 0.62, foldBack: 1.2, foldFront: 1.95, out: 0.22,
};
const SNEAK: Way = {
  step: 0.66, duty: 0.6, ahead: 0.36, strike: 0.16, off: 0.6, lane: 0.1, swing: [[0.22, -0.34, 0.14, 0.72], [0.48, -0.02, 0.17, 0.42], [0.74, 0.29, 0.13, 0.2], [0.9, 0.38, 0.06, 0.18]],
  low: 0.33, bob: 0.012, dip: 0.03, lean: 0.3, twist: 0.1, chest: 0.1, tip: 0.035, sway: 0.03, back: -0.1, front: 0.42, foldBack: 1.0, foldFront: 1.25, out: 0.3,
};
/** Backwards: the toe comes down first, the heel leaves last. */
const BACK: Way = {
  step: 0.62, duty: 0.6, ahead: 0.36, strike: 0.5, off: -0.16, lane: 0.095, swing: [[0.2, -0.26, 0.05, 0.02], [0.46, 0, 0.1, 0.3], [0.74, 0.3, 0.09, 0.56], [0.9, 0.38, 0.04, 0.56]],
  low: 0.05, bob: 0.014, dip: 0.04, lean: 0.02, twist: 0.06, chest: 0.07, tip: 0.04, sway: 0.024, back: -0.25, front: 0.2, foldBack: 0.35, foldFront: 0.5, out: 0.2,
};
const NUMBERS = Object.keys(WALK).filter((k) => k !== "swing") as Exclude<keyof Way, "swing">[];
const fresh = (): Way => ({ ...WALK, swing: WALK.swing.map((k) => [...k] as Key) });
function blend(a: Way, b: Way, t: number, out: Way) {
  if (t <= 0 && a === out) return;
  for (const k of NUMBERS) out[k] = mix(a[k], b[k], t);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) out.swing[i][j] = mix(a.swing[i][j], b.swing[i][j], t);
}
/** From the ankle to the ball of the foot and to the heel, for a foot that rolls. */
const BALL = 0.125, HEEL = 0.06;
interface Foot {
  /** 1 on the left, -1 on the right; the place in the cycle. */
  side: 1 | -1;
  phase: number;
  /** Where it is planted, flat, and the ground under it. */
  x: number;
  y: number;
  z: number;
  slope: number;
  down: boolean;
  /** Which path it is on while in the air. */
  mode: number;
  /** What is left of a jump between two ways of moving: always fades. */
  off: THREE.Vector4;
  yawOff: number;
  /** A small step on the spot: how far through, and from where. */
  t: number;
  base: number;
  /** What stands in its way: the edge of a step. */
  clear: number;
  /** Where it ended up: the ankle, how much it points down, and which way it faces. */
  at: THREE.Vector3;
  tip: number;
  yaw: number;
  /** How much the leg has to reach it: 1 on the ground. */
  holds: number;
}
export interface Going {
  x: number;
  y: number;
  z: number;
  yaw: number;
  vx: number;
  vz: number;
  vy: number;
  /** Two steps make one. */
  cycles: number;
  /** Metres per step, from the rules. */
  step: number;
  crouch: boolean;
  sprint: boolean;
  /** Seconds in the air, 0 on the ground. */
  air: number;
  /** Feet apart, one ahead: ready for a blow. */
  braced: boolean;
  /** Feet that turn with the body, as on a turntable. */
  stiff: boolean;
  /** How deep in the water it walks, from 0 to 1. */
  wade: number;
  /** How hard it brakes: the front foot goes further out. */
  brake: number;
  /** How steeply it goes up, or down. */
  climb: number;
}
const foot = (side: 1 | -1, phase: number): Foot => ({ side, phase, x: 0, y: 0, z: 0, slope: 0, down: true, mode: 0, off: new THREE.Vector4(), yawOff: 0, t: -1, base: 0, clear: 0, at: new THREE.Vector3(), tip: 0, yaw: 0, holds: 1 });
const spline = (a: number, b: number, c: number, d: number, ka: number, kb: number, kc: number, kd: number, k: number) => {
  // Smooth through uneven moments.
  const w = kc - kb, t = clamp((k - kb) / w), m0 = ((c - a) / (kc - ka)) * w, m1 = ((d - b) / (kd - kb)) * w, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c + (t3 - t2) * m1;
};
export class Stride {
  readonly feet = [foot(1, 0), foot(-1, 0.5)];
  readonly way = fresh();
  /** 0 standing, 1 on its way. */
  go = 0;
  /** How much the hips and the feet turn towards where one goes, and whether backwards. */
  veer = 0;
  back = 0;
  run = 0;
  sprint = 0;
  sneak = 0;
  /** Steps shorter than drawn make everything smaller. */
  size = 1;
  private pace = 0;
  private dir = 0;
  private moving = false;
  private still = 0;
  private flown = false;
  private new = true;
  /** Feet put down again wherever the body is. */
  reset() {
    this.new = true;
  }
  update(g: Going, ground: (x: number, z: number) => number, dt: number) {
    const speed = hypot(g.vx, g.vz), ease = (k: number) => 1 - exp(-dt * k), way = this.way, flying = g.air > 0;
    this.pace += (speed - this.pace) * ease(speed > this.pace ? 16 : 11);
    this.moving = speed > (this.moving ? 0.16 : 0.24);
    this.still = this.moving || flying ? 0 : this.still + dt;
    const dir = this.moving ? atan2(g.vx, g.vz) : g.yaw;
    // Turned aside at once, by a wall or a change of mind: both feet have a new path to join.
    if (abs(wrap(dir - this.dir)) > 0.3) for (const f of this.feet) f.mode = -1;
    this.dir = dir;
    const off = wrap(dir - g.yaw), behind = this.moving && abs(off) > (this.back > 0.5 ? 1.72 : 1.95);
    this.back += ((behind ? 1 : 0) - this.back) * ease(12);
    this.veer += (clamp(behind ? wrap(off + PI) : off, -1.2, 1.2) * 0.72 * (this.moving ? 1 : 0) - this.veer) * ease(9);
    this.go += ((this.moving && !flying ? 1 : 0) - this.go) * ease(this.moving ? 14 : 9);
    this.run += (ramp(2.5, 4.5, this.pace) - this.run) * ease(18);
    this.sprint += ((g.sprint ? ramp(5, 7.2, this.pace) : 0) - this.sprint) * ease(12);
    this.sneak += ((g.crouch ? 1 : 0) - this.sneak) * ease(11);
    blend(WALK, RUN, this.run, way);
    blend(way, SPRINT, this.sprint, way);
    blend(way, BACK, this.back * (1 - this.run), way);
    blend(way, SNEAK, this.sneak, way);
    this.size += (clamp(g.step / way.step, 0.3, 1.12) - this.size) * ease(20);
    const size = this.size, long = g.step * 2, sx = sin(dir), sz = cos(dir), heading = g.yaw + this.veer, lx = cos(heading), lz = -sin(heading), ahead = way.ahead * size + g.brake * 0.17 + g.climb * 0.16, soft = mix(0.5, 1, min(1, size)), rate = exp(-dt * 13);
    // Which foot will come down first.
    const lead = (Math.ceil(g.cycles * 2 - 1e-3) % 2 + 2) % 2;
    for (const [i, f] of this.feet.entries()) {
      const p = (((g.cycles + f.phase) % 1) + 1) % 1, lane = way.lane * f.side, home = (g.stiff ? 0.1 : 0.115) * f.side, wide = home + (g.braced ? 0.03 * f.side : 0), fore = g.braced ? 0.17 * f.side : 0.028 * f.side;
      f.off.multiplyScalar(rate);
      f.yawOff *= rate;
      if (this.new || (g.stiff && !this.moving)) {
        f.down = true;
        f.t = -1;
        f.off.set(0, 0, 0, 0);
        f.yawOff = 0;
        f.x = g.x + wide * cos(g.yaw) + fore * sin(g.yaw);
        f.z = g.z - wide * sin(g.yaw) + fore * cos(g.yaw);
        f.y = ground(f.x, f.z);
        f.slope = 0;
        f.yaw = g.yaw + 0.13 * f.side;
      }
      if (flying) {
        this.fly(f, g, i === lead, sx, sz, lx, lz, heading);
        continue;
      }
      if (this.moving) {
        const u = p / way.duty, stance = p < way.duty;
        f.t = -1;
        if (stance) {
          const s = ahead - p * long, tip = (u < 0.2 ? way.strike * (1 - ramp(0, 0.2, u)) : way.off * ramp(0.46, 1.04, u) ** 1.25) * soft, ix = g.x + sx * s + lx * lane, iz = g.z + sz * s + lz * lane;
          if (!f.down) {
            const far = hypot(f.off.x, f.off.z);
            if (this.flown) {
              // Lands where it is, give or take.
              const ox = f.at.x - ix, oz = f.at.z - iz, k = min(1, 0.22 / max(0.01, hypot(ox, oz)));
              this.plant(f, ix + ox * k, iz + oz * k, heading + 0.07 * f.side, ground);
            } else if (far < 0.06) this.plant(f, ix + f.off.x, iz + f.off.z, heading + 0.07 * f.side + f.yawOff, ground);
            else {
              // Not where it should be yet: it hurries there without touching.
              this.put(f, 1, ix, ground(ix, iz) + min(0.07, far * 0.3), iz, tip, heading + 0.07 * f.side, 1, 0.6);
              continue;
            }
          }
          const astray = hypot(f.x - ix, f.z - iz);
          if (astray > 0.34) {
            // Turned away from: lets go early.
            this.put(f, 1, ix, ground(ix, iz), iz, tip, heading + 0.07 * f.side, 1, 0.6);
            continue;
          }
          this.stay(f, tip);
        } else {
          const k = (p - way.duty) / (1 - way.duty), from = ahead - way.duty * long, keys = way.swing, seg = k < keys[0][0] ? -1 : k < keys[1][0] ? 0 : k < keys[2][0] ? 1 : k < keys[3][0] ? 2 : 3;
          const high = mix(0.45, 1, min(1, size)) + g.wade * 0.8, at = (n: number, c: number) => (n < 0 ? (c === 0 ? 0 : c === 1 ? from : c === 2 ? 0 : way.off * soft) : n > 3 ? (c === 0 ? 1 : c === 1 ? ahead : c === 2 ? 0  : way.strike * soft) : c === 1 ? keys[n][1] * size : c === 2 ? keys[n][2] * high : keys[n][c]);
          const row = (n: number, c: number) => (n < -1 ? (c === 0 ? -0.12 : c === 1 ? from + 0.12 * (1 - way.duty) * long : at(-1, c)) : n > 4 ? (c === 0 ? 1.12 : c === 1 ? ahead - 0.12 * (1 - way.duty) * long : at(4, c)) : at(n, c));
          const [s, up, tip] = [1, 2, 3].map((c) => spline(row(seg - 1, c), row(seg, c), row(seg + 1, c), row(seg + 2, c), row(seg - 1, 0), row(seg, 0), row(seg + 1, 0), row(seg + 2, 0), k));
          const x = g.x + sx * s + lx * lane, z = g.z + sz * s + lz * lane, togo = (1 - p) * long + ahead, hits = ground(g.x + sx * togo + lx * lane, g.z + sz * togo + lz * lane), facing = heading + 0.07 * f.side, rolls = max(1 - ramp(0, 0.22, k), ramp(0.84, 1, k));
          if (f.down || f.mode !== 1) {
            f.base = f.down ? f.y : ground(f.at.x, f.at.z);
            f.x = f.at.x;
            f.z = f.at.z;
          }
          // As high as the ground between the two footprints, and never through a step.
          const whole = hypot(g.x + sx * togo + lx * lane - f.x, g.z + sz * togo + lz * lane - f.z), done = clamp(hypot(x - f.x, z - f.z) / max(0.1, whole)), line = mix(f.base, hits, done);
          f.clear += (max(0, ground(x, z) + 0.05 * sin(k * PI) - line) - f.clear) * ease(30);
          const y = line + max(0, up, f.clear);
          this.put(f, 1, x, y, z, tip, facing, rolls, max(1 - ramp(0, 0.18, k), ramp(0.8, 1, k)));
        }
        continue;
      }
      // --- Standing: the feet come home one after the other -------------------------------
      const hx = g.x + wide * cos(g.yaw) + fore * sin(g.yaw), hz = g.z - wide * sin(g.yaw) + fore * cos(g.yaw), facing = g.yaw + 0.13 * f.side, other = this.feet[1 - i];
      if (f.down) {
        const far = hypot(f.x - hx, f.z - hz), turn = abs(wrap(f.yaw - facing)), calm = this.still > 0.3;
        this.stay(f, 0);
        if (far > 1.6) this.plant(f, hx, hz, facing, ground);
        else if ((far > (calm ? 0.055 : 0.13) || turn > (calm ? 0.26 : 0.6)) && other.down && (far + turn * 0.2 >= hypot(other.x - (g.x - wide * cos(g.yaw) - fore * sin(g.yaw)), other.z - (g.z + wide * sin(g.yaw) - fore * cos(g.yaw))) + abs(wrap(other.yaw - g.yaw + 0.13 * f.side)) * 0.2 || other.t > -0.5)) {
          this.lift(f);
          f.t = 0;
        }
        continue;
      }
      if (this.flown) {
        this.plant(f, f.at.x, f.at.z, f.yaw, ground);
        this.stay(f, 0);
        continue;
      }
      if (f.t < 0) {
        // Finishes the step it had begun.
        this.lift(f);
        f.t = 0.25;
      }
      f.t = min(1, f.t + dt / (turnsFast(g, f) ? 0.2 : 0.27));
      const e = f.t * f.t * (3 - 2 * f.t), y = mix(f.base, ground(hx, hz), e);
      f.off.set(0, 0, 0, 0);
      f.yawOff = 0;
      f.at.set(mix(f.x, hx, e), y + sin(min(1, f.t * 1.05) * PI) * 0.055, mix(f.z, hz, e));
      f.tip = mix(f.tip, 0.34 * (1 - f.t) * min(1, f.t * 5), ease(20));
      f.yaw += wrap(facing - f.yaw) * ease(16);
      f.holds = max(0.4, abs(f.t - 0.5) * 2);
      if (f.t >= 1) {
        this.plant(f, hx, hz, facing, ground);
        f.t = -1;
      }
    }
    this.flown = flying;
    this.new = false;
  }
  /** Off the ground: pushes, gathers, then reaches for what comes. */
  private fly(f: Foot, g: Going, lead: boolean, sx: number, sz: number, lx: number, lz: number, heading: number) {
    const split = clamp((this.pace - 1) / 3.5), over = 1 - ramp(-4.5, 4, g.vy), push = ramp(2.6, 5.6, g.vy) * (1 - ramp(0.1, 0.3, g.air)), near = g.vy < 0.5 ? 1 - ramp(0.12, 0.66, g.y - this.under) : 0, fall = ramp(6, 13, -g.vy), kick = sin(g.air * 11 + (lead ? 0 : PI)) * 0.14 * fall;
    const by = (a: number, b: number, c: number) => mix(mix(b, a, push), c, near);
    // Running, a leap from one foot to the other; on the spot, both knees together.
    const s = mix(by(-0.03, lead ? 0.1 : 0.02, lead ? 0.06 : -0.05), lead ? by(0.26, mix(0.36, 0.5, over), 0.26) : by(-0.44, mix(-0.5, -0.3, over), -0.32), split) + kick, up = mix(by(-0.05, lead ? 0.27 : 0.2, 0.05), lead ? by(0.38, mix(0.44, 0.2, over), 0.06) : by(0.03, mix(0.24, 0.46, over), 0.27), split) + abs(kick) * 0.4, tip = mix(by(1.05, 0.62, 0.24), lead ? by(0.5, 0.15, -0.04) : by(1.15, 1.25, 1.05), split);
    const lane = 0.1 * f.side, x = g.x + sx * s + lx * lane, y = g.y + up, z = g.z + sz * s + lz * lane;
    f.t = -1;
    this.put(f, 2, x, y, z, tip, heading, 0, 0);
  }
  /** The ground straight below, for landings. Told by whoever knows. */
  under = -1e9;
  private plant(f: Foot, x: number, z: number, yaw: number, ground: (x: number, z: number) => number) {
    f.down = true;
    f.x = x;
    f.z = z;
    f.y = ground(x, z);
    f.yaw = yaw;
    f.yawOff = 0;
    // The sole lies on the slope, but not on the edge of a step.
    const c = cos(yaw), s = sin(yaw), a = ground(x + s * 0.13, z + c * 0.13) - f.y, b = f.y - ground(x - s * 0.09, z - c * 0.09), lies = (a / 0.13 + b / 0.09) / 2;
    f.slope = abs(a) < 0.1 && abs(b) < 0.07 ? -atan2(lies, 1) : 0;
    f.off.set(0, 0, 0, clamp(f.off.w, -0.5, 0.5));
  }
  /** On the ground: rolls from the heel to the toes without leaving its place. */
  private stay(f: Foot, tip: number) {
    f.tip = tip + f.off.w + f.slope * (1 - clamp(abs(tip) * 1.4));
    const [s, up] = roll(tip + f.off.w);
    f.at.set(f.x + sin(f.yaw) * s, f.y + up, f.z + cos(f.yaw) * s);
    f.holds = 1;
  }
  /** Leaves the ground for a small step on the spot, from where it is. */
  private lift(f: Foot) {
    f.down = false;
    f.mode = 0;
    f.base = f.at.y;
    f.x = f.at.x;
    f.z = f.at.z;
  }
  /** In the air, on a path. When the path changes, it remembers how far it was from the new one. */
  private put(f: Foot, mode: number, x: number, y: number, z: number, tip: number, yaw: number, rolls: number, holds: number) {
    const [s, up] = roll(tip), ax = x + sin(yaw) * s * rolls, ay = y + up * rolls, az = z + cos(yaw) * s * rolls;
    if (f.down || f.mode !== mode) {
      f.off.set(f.at.x - ax, f.at.y - ay, f.at.z - az, f.tip - tip);
      if (f.off.length() > 2.5) f.off.set(0, 0, 0, 0);
      f.yawOff = wrap(f.yaw - yaw);
    }
    f.down = false;
    f.mode = mode;
    f.at.set(ax + f.off.x, ay + f.off.y, az + f.off.z);
    f.tip = tip + f.off.w;
    f.yaw = yaw + f.yawOff;
    f.holds = holds;
  }
  /** How much lower the hips must be for the legs to reach the ground. */
  sink(rig: Rig, ankle: number): number {
    const hips = rig.get("hips"), at = new THREE.Vector3(), to = new THREE.Vector3();
    let most = 0;
    for (const f of this.feet) {
      const k = f.side > 0 ? "L" : "R", leg = rig.get(`leg${k}`), long = (rig.get(`shin${k}`).position.length() + rig.get(`foot${k}`).position.length()) * 0.992;
      at.copy(leg.position).applyQuaternion(hips.quaternion).add(hips.position);
      rig.inside(f.at, to);
      const flat = min(long * 0.94, hypot(at.x - to.x, at.z - to.z));
      most = max(most, (at.y - (to.y + ankle + sqrt(long * long - flat * flat))) * f.holds);
    }
    return most;
  }
  /** Bends the legs of the rig to where the feet are. */
  stand(rig: Rig, ankle: number, weight: number) {
    const to = new THREE.Vector3(), pole = new THREE.Vector3(), own = rig.mesh.rotation.y;
    for (const f of this.feet) {
      const k = f.side > 0 ? "L" : "R", turn = wrap(f.yaw - own), knee = turn * 0.7 + this.veer * 0.3 + f.side * mix(0.1, 0.34, this.sneak);
      rig.inside(f.at, to);
      to.y += ankle;
      rig.limb(`leg${k}`, `shin${k}`, `foot${k}`, to, pole.set(sin(knee), 0.05, cos(knee)), 1, weight);
      rig.square(`foot${k}`, f.tip, turn, 0, weight);
    }
  }
}
const turnsFast = (g: Going, f: Foot) => abs(wrap(f.yaw - g.yaw)) > 0.7;
/** A foot tipped over its toes, or back on its heel: how far the ankle goes ahead, and up. */
function roll(a: number): [number, number] {
  if (a >= 0) return [BALL * (1 - cos(a)) + 0.08 * sin(a), BALL * sin(a) - 0.08 * (1 - cos(a))];
  return [HEEL * (cos(a) - 1) + 0.1 * sin(a), -HEEL * sin(a) - 0.1 * (1 - cos(a))];
}
