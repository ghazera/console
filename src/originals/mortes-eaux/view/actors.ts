// Who moves how. Each resident has a body of its own: a way of walking, a way of
// waiting, and something it does to people it catches.
import * as THREE from "three";
import type { MonsterKind } from "../defs";
import type { Monster } from "../monsters";
import { HOLD_FOR, SCENE, type Player } from "../sim";
import type { Library } from "./models";
import { clamp, Feet, hangBefore, mix, nearVisor, noise, pulse, ramp, reach, Rig, Spring, stand, type Gait, type Spot } from "./motion";

export { Rig } from "./motion";
const { sin, cos, max, min, abs, PI, hypot } = Math;
const TWO: ["L" | "R", 1 | -1][] = [["L", 1], ["R", -1]];

/** What surrounds everybody in this picture. */
export interface Air {
  dt: number;
  time: number;
  water: number;
  ground: (x: number, z: number) => number;
  /** Visors of those still standing. */
  faces: Spot[];
}
export interface Place extends Spot {
  yaw: number;
  vx: number;
  vz: number;
}
/** Somebody is being taken, seen from inside the helmet. */
export interface Hold {
  /** Seconds since it began, and how long it lasts. */
  t: number;
  of: number;
  cam: THREE.PerspectiveCamera;
  victim: Spot & { yaw: number };
}
const closest = (air: Air, at: Spot) => {
  let best: Spot | null = null, d = 1e9;
  for (const f of air.faces) {
    const l = hypot(f.x - at.x, f.z - at.z);
    if (l < d) {
      d = l;
      best = f;
    }
  }
  return { face: best, d };
};

// --- Divers -------------------------------------------------------------------
export interface Pose {
  low: number;
  swim: number;
  carry: boolean;
  pitch: number;
  state: Player["state"];
  /** Seconds in a capture, or 0..1 of a struggle. */
  t: number;
  lamp: boolean;
  hold: boolean;
  /** Working on something with the hands. */
  busy: boolean;
  /** Metres covered. */
  stride: number;
  /** Something that learned to walk by watching. */
  odd?: boolean;
}
export const poseOf = (p: Player, stride: number): Pose => ({
  low: p.low, swim: p.swim ? 1 : 0, carry: p.heavy >= 0, pitch: p.pitch, state: p.state, t: p.state === "caught" ? (SCENE[p.by as MonsterKind] ?? 2) - p.clock : p.state === "held" ? HOLD_FOR - p.clock : 0,
  lamp: p.lamp && p.battery > 0 && p.state === "up", hold: p.bag.length > 0, busy: p.progress > 0, stride,
});
export class DiverBody {
  rig: Rig;
  private feet = new Feet([[0.13, 0, 0], [-0.13, 0, 0.5]]);
  private bob = new Spring(0, 160, 16);
  private lean = new Spring(0, 60, 10);
  private roll = new Spring(0, 60, 9);
  private down = 0;
  private swim = 0;
  private tug = 0;
  constructor(library: Library, tint: string, visor?: string, shape?: THREE.BufferGeometry) {
    this.rig = new Rig(library, "diver", tint, visor, false, shape);
  }
  update(at: Place, p: Pose, air: Air) {
    const { rig: r } = this, { dt, time } = air, speed = hypot(at.vx, at.vz), ease = 1 - Math.exp(-dt * 13), f = { x: -sin(at.yaw), z: -cos(at.yaw) };
    const go = (at.vx * f.x + at.vz * f.z) / max(0.01, speed), side = (at.vx * f.z - at.vz * f.x) / max(0.01, speed), run = ramp(3, 4.5, speed), walk = clamp(speed / 1.4);
    const g: Gait = { length: mix(mix(1.75, 2.7, run), 1.1, p.low), duty: mix(0.56, 0.38, run), lift: mix(0.13, 0.24, run) };
    this.down += ((p.state === "down" ? 1 : 0) - this.down) * min(1, dt * 6);
    this.swim += (p.swim - this.swim) * min(1, dt * 4);
    this.tug += ((p.state === "caught" || p.state === "held" ? 1 : 0) - this.tug) * min(1, dt * 9);
    const { down, swim, tug } = this, cycles = p.stride / g.length, beat = cycles * 2 * PI, squat = p.low * (1 - swim) * (1 - tug), loose = max(down, swim, tug);
    r.mesh.position.set(at.x, at.y, at.z);
    r.mesh.rotation.set(0, at.yaw + PI, 0);
    this.feet.update(at, at.vx, at.vz, at.yaw + PI, cycles, g, air.ground, dt);
    // The suit weighs eighty kilos: it sinks at each step and leans before it goes.
    const dip = this.bob.to((-abs(sin(beat)) * 0.05 - walk * 0.045 - run * 0.03) * (1 - loose), dt), breath = sin(time * 1.6) * 0.012;
    const lean = this.lean.to(go * walk * mix(0.05, 0.24, run) + squat * 0.2, dt), roll = this.roll.to(-side * walk * 0.1, dt);
    const hips = r.get("hips");
    hips.position.set(cos(beat) * 0.028 * walk * (1 - loose), mix(0.94 + dip - squat * 0.36, 0.24, down) + swim * sin(time * 1.9) * 0.04 + tug * 0.12, -down * 0.12);
    const kick = tug * sin(time * 17);
    r.turn("hips", lean * 0.7 + swim * walk * 1.0 - down * 1.42 + tug * (0.16 + kick * 0.09), sin(beat) * 0.11 * walk, cos(beat) * 0.05 * walk + roll + down * 0.22 + tug * sin(time * 11) * 0.1, ease);
    r.turn("spine", lean * 0.5 + breath + squat * 0.22 - tug * 0.24 + down * 0.12, -sin(beat) * 0.12 * walk, -roll * 0.5, ease);
    r.turn("chest", breath * 1.4 + squat * 0.2 + (p.carry ? 0.2 : 0) - tug * 0.2, -sin(beat) * 0.1 * walk, -cos(beat) * 0.02 * walk, ease);
    r.turn("head", -p.pitch * 0.6 - lean * 1.1 - squat * 0.35 - swim * walk * 0.75 + down * (0.35 + 0.16 * noise(time * 0.8, 4)) - tug * (0.35 + 0.1 * sin(time * 23)), down * noise(time * 0.5, 7) * 0.5, sin(time * 0.6) * 0.025 + tug * sin(time * 19) * 0.12, ease);
    for (const [k, s] of TWO) {
      const w = sin(beat + (s > 0 === !p.odd ? 0 : PI));
      // Free legs first: swimming, dangling, lying.
      const paddle = sin(time * 5.5 + (s > 0 ? 0 : PI));
      r.turn(`leg${k}`, swim * (paddle * 0.42 * mix(0.35, 1, walk) + 0.05) - down * (s > 0 ? 0.95 : 0.16) + tug * (sin(time * 13 + s * 1.4) * 0.55 - 0.15), 0, s * (0.05 + down * 0.14), ease);
      r.turn(`shin${k}`, swim * (0.25 + 0.35 * max(0, -paddle)) + down * (s > 0 ? 1.35 : 0.3) + tug * (0.5 + 0.45 * sin(time * 13 + s * 1.4 + 1.2)), 0, 0, ease);
      r.turn(`foot${k}`, swim * 0.6 + tug * 0.5 + down * 0.3, 0, 0, ease);
      let ax = w * 0.55 * walk * mix(1, 1.35, run), az = -s * (0.5 - run * 0.08), fx = -0.3 - run * 0.95 - walk * 0.12, fz = s * 0.12;
      if (swim > 0.5) {
        const pull = time * 2.6;
        ax = -1.35 + sin(pull) * 0.75;
        az = -s * (0.35 - 0.5 * max(0, cos(pull)));
        fx = -0.5 - 0.4 * max(0, sin(pull));
      }
      if (p.hold && k === "L" && swim < 0.5) {
        ax = -0.4 + w * 0.1 * walk;
        fx = -1.2;
        az = -0.34;
      }
      if (p.carry) {
        ax = -0.62 + sin(beat * 2) * 0.03 * walk;
        fx = -0.72;
        az = -s * 0.24;
      }
      if (p.state === "down") {
        // One hand keeps the air in, the other asks for somebody.
        const ask = pulse((time * 0.17) % 1, 0.1, 0.3, 0.55, 0.8);
        ax = s > 0 ? -0.75 : -0.35 - ask * 1.45;
        az = s > 0 ? 0.5 : 0.35;
        fx = s > 0 ? -1.75 : -0.5 + ask * 0.3 + noise(time * 6, 2) * 0.12 * ask;
        fz = s > 0 ? -0.5 : 0.1;
      }
      r.turn(`arm${k}`, ax, 0, az, ease);
      r.turn(`fore${k}`, fx, 0, fz, ease);
      r.turn(`hand${k}`, p.state === "down" ? 0.3 : 0, 0, 0, ease);
    }
    stand(r, this.feet, 0.12, (1 - loose) ** 2, 0.2 + squat * 0.5, 0.14);
    const inFront = (x: number, y: number, z: number): Spot => ({ x: at.x + f.x * z - f.z * x, y: at.y + y, z: at.z + f.z * z + f.x * x });
    if (p.lamp && !p.carry && loose < 0.5) {
      // The lamp hand follows the eyes, a little late.
      const up = 1.12 - squat * 0.36 + p.pitch * 0.34 + sin(beat * 2) * 0.012 * walk;
      reach(r, "R", inFront(0.25 + sin(beat) * 0.02 * walk, up, 0.42 - abs(p.pitch) * 0.1), 1, [-0.8, -0.7, -0.4]);
      r.square("handR", -p.pitch, 0, 0, 0.8);
    }
    if (p.busy && loose < 0.5) reach(r, "L", inFront(-0.12 + noise(time * 5, 1) * 0.04, 0.95 - squat * 0.35 + p.pitch * 0.5 + noise(time * 6, 2) * 0.03, 0.56), 0.9);
    if (tug > 0.05) for (const [k, s] of TWO) {
      // Both gloves claw at the helmet.
      const p0 = V().setFromMatrixPosition(r.get("head").matrixWorld), jerk = noise(time * 9, s) * 0.09;
      reach(r, k, { x: p0.x - f.z * s * -0.27 + f.x * 0.1 + jerk, y: p0.y + 0.12 + jerk * 0.7, z: p0.z + f.x * s * -0.27 + f.z * 0.1 }, tug * 0.9, [s, 0.1, -0.2]);
    }
  }
}
const V = () => new THREE.Vector3();

// --- Residents ----------------------------------------------------------------
export abstract class Body {
  rig: Rig;
  constructor(rig: Rig) {
    this.rig = rig;
  }
  abstract update(m: Monster, at: Place, air: Air, hold: Hold | null): void;
  protected put(at: Place, y = at.y) {
    this.rig.mesh.position.set(at.x, y, at.z);
    this.rig.mesh.rotation.set(0, at.yaw + PI, 0);
  }
}

/** Two and a half metres of listening. */
class Listener extends Body {
  private feet = new Feet([[0.17, 0, 0], [-0.17, 0, 0.5]]);
  private sink = new Spring(0, 90, 9);
  private horn = [new Spring(0, 46, 5), new Spring(0, 46, 5), new Spring(0, 46, 5)];
  private crouch = 0;
  update(m: Monster, at: Place, air: Air, hold: Hold | null) {
    const { rig: r } = this, { dt, time } = air, speed = hypot(at.vx, at.vz), hunt = m.mood === "hunt" ? ramp(1.5, 3.2, speed) : 0, ease = 1 - Math.exp(-dt * 9);
    const hear = m.mood === "listen" || m.mood === "search" ? 1 : 0, rear = m.mood === "hunt" && m.anger > 0 ? 1 : 0, pound = m.mood === "smash" ? 1 : 0, walk = clamp(speed / 0.9);
    const g: Gait = { length: mix(1.9, 2.9, hunt), duty: mix(0.62, 0.46, hunt), lift: mix(0.1, 0.24, hunt) }, cycles = m.stride / g.length, beat = cycles * 2 * PI;
    this.put(at);
    this.feet.update(at, at.vx, at.vz, at.yaw + PI, cycles, g, air.ground, dt);
    this.crouch += (hunt * 0.24 + hear * 0.05 - this.crouch) * min(1, dt * 4);
    const sag = this.sink.to(-abs(sin(beat)) * mix(0.05, 0.1, hunt) * walk + rear * 0.07, dt), slow = sin(time * 0.8);
    r.get("hips").position.set(cos(beat) * 0.06 * walk, 1.24 + sag - this.crouch, 0);
    r.turn("hips", hunt * 0.2, sin(beat) * 0.14 * walk, cos(beat) * 0.07 * walk, ease);
    r.turn("spine", 0.14 + hunt * 0.4 - rear * 0.3 + slow * 0.02, -sin(beat) * 0.12 * walk, noise(time * 0.4) * 0.05, ease);
    r.turn("chest", 0.16 + hunt * 0.32 - rear * 0.28 + slow * 0.025, noise(time * 0.3, 3) * 0.12, 0, ease);
    // The horn swings behind every move, then stops dead when something is heard.
    const search = hear * (abs((time * 0.34) % 1 - 0.5) < 0.32 ? 1 : 0.15), still = rear ? 0 : 1;
    const hx = this.horn[0].to((noise(time * 0.7, 5) * 0.28 * search - hunt * 0.5 + sin(beat * 2) * 0.05 * walk) * still - rear * 0.25, dt);
    const hy = this.horn[1].to((noise(time * 0.55, 6) * 1.15 * search + sin(time * 2.2) * 0.06 - sin(beat) * 0.14 * walk) * still, dt);
    const hz = this.horn[2].to((noise(time * 0.45, 7) * 0.6 * search - cos(beat) * 0.1 * walk) * still + rear * 0.35, dt);
    r.turn("neck", hx * 0.4 - hunt * 0.25, hy * 0.4, hz * 0.3, 1);
    r.turn("horn", hx * 0.6, hy * 0.6, hz * 0.7, 1);
    for (const [k, s] of TWO) {
      const w = sin(beat + (s > 0 ? 0 : PI)), blow = pound * max(0, sin(m.wait * 10.1 + (s > 0 ? 0 : PI)));
      // Arms too long for it: they trail, and the knuckles nearly touch the floor.
      r.turn(`arm${k}`, w * 0.3 * walk * (1 - hunt) - hunt * (0.75 + w * 0.5) - pound * (1.35 + blow * 0.75) + rear * 0.35, 0, -s * (0.3 - rear * 0.6 - hear * 0.16) + noise(time * 0.5, s) * 0.04, ease);
      r.turn(`fore${k}`, -0.16 - hunt * (0.6 - w * 0.3) - pound * (1 - blow * 0.8) - hear * 0.7 - rear * 0.2, 0, -s * hear * 0.35, ease);
      r.turn(`hand${k}`, hunt * 0.5 + noise(time * 2.4, s + 9) * 0.16 + hear * 0.4, 0, hear * s * 0.3, ease);
    }
    if (hold) {
      const { t, cam } = hold, grip = ramp(0, 0.28, t), away = pulse(t, 1.28, 1.42, 1.78, 1.92), slam = ramp(1.9, 2.15, t);
      // It covers the visor with the horn, listens, draws back to be sure, then knows.
      r.turn("spine", 0.42, 0, 0, grip);
      r.turn("chest", 0.5, 0, 0, grip);
      r.turn("neck", 0.35 - away * 0.3, 0, away * 0.35, grip);
      r.turn("horn", 0.12 + sin(time * 41) * 0.02 * (1 - away), 0, away * 0.7 + noise(t * 9) * 0.05, grip);
      hangBefore(r, "horn", cam, mix(mix(1.5, 1.02, ramp(0.25, 1.1, t)), 1.5, away) - slam * 0.5, 0.02 + away * 0.12, grip);
      for (const [k, s] of TWO) {
        reach(r, k, nearVisor(cam, s * (0.36 - 0.05 * sin(t * 20) * ramp(0.4, 1, t) - slam * 0.06), -0.06, 0.24), grip, [s, 0.25, 0]);
        r.square(`hand${k}`, -0.4, -s * 1.1, 0, grip * 0.7);
      }
    }
    stand(r, this.feet, 0.12, 1, 0.3, 0.12);
  }
}

/** Never seen moving: only ever found somewhere else, in another attitude. */
type Figure = Record<string, [number, number, number]>;
const FIGURES: Figure[] = [
  { armL: [-1.2, 0, -0.3], foreL: [-0.9, 0, 0], armR: [0.35, 0, 0.55], foreR: [-0.3, 0, 0], legL: [-0.5, 0, 0], shinL: [0.7, 0, 0], legR: [0.35, 0, 0], shinR: [0.25, 0, 0], chest: [0.08, 0.2, 0] },
  { armL: [-0.1, 0, -0.6], foreL: [-1.4, 0, -0.4], armR: [-0.1, 0, 0.6], foreR: [-1.5, 0, 0.5], spine: [0.42, 0, 0], legL: [-0.05, 0, 0], legR: [-0.05, 0, 0], shinL: [0.05, 0, 0], shinR: [0.05, 0, 0] },
  { armL: [-2.75, 0, -0.2], foreL: [-0.4, 0, 0], armR: [0.1, 0, 0.62], foreR: [0, 0, 0], legL: [-0.25, 0, 0.1], legR: [0.2, 0, -0.05], spine: [0, 0, 0.16], chest: [0, 0, 0.14] },
  { armL: [0.5, 0, -0.5], foreL: [-0.2, 0, 0], armR: [-0.7, 0, 0.35], foreR: [-1.2, 0, 0], legL: [0.4, 0, 0], shinL: [0.35, 0, 0], legR: [-0.62, 0, 0], shinR: [0.8, 0, 0], spine: [0.2, 0.2, 0] },
  // Down on his hands, looking up.
  { hips: [0.95, 0, 0], spine: [0.3, 0, 0], armL: [-1.35, 0, -0.35], foreL: [-0.2, 0, 0], armR: [-1.7, 0, 0.3], foreR: [-0.35, 0, 0], legL: [-2.1, 0, 0.2], shinL: [2.1, 0, 0], legR: [-1.7, 0, -0.2], shinR: [2.0, 0, 0] },
  { armL: [-1.5, 0.5, -0.4], foreL: [-2, 0, 0], armR: [-1.5, -0.5, 0.4], foreR: [-2, 0, 0], legL: [-0.1, 0, 0], legR: [0.12, 0, 0], shinL: [0.1, 0, 0], spine: [-0.18, 0, 0] },
];
const NEAR: Figure[] = [
  { armL: [-1.55, 0, -0.15], foreL: [-0.15, 0, 0], armR: [-1.35, 0, 0.15], foreR: [-0.4, 0, 0], spine: [0.26, 0, 0], legL: [-0.5, 0, 0], shinL: [0.45, 0, 0], legR: [0.38, 0, 0], shinR: [0.2, 0, 0] },
  { armL: [-1.75, 0.2, 0], foreL: [-0.55, 0, 0], armR: [-1.6, -0.2, 0], foreR: [-0.6, 0, 0], spine: [0.34, 0, 0.1], legL: [0.3, 0, 0], shinL: [0.2, 0, 0], legR: [-0.5, 0, 0], shinR: [0.5, 0, 0] },
];
const JOINTS = ["hips", "spine", "chest", "armL", "armR", "foreL", "foreR", "handL", "handR", "legL", "legR", "shinL", "shinR", "footL", "footR"];
class Bellboy extends Body {
  private frame = -1;
  update(m: Monster, at: Place, air: Air, hold: Hold | null) {
    const { rig: r } = this, { time } = air, near = closest(air, at);
    if (hold) return this.take(hold, at, time);
    if (m.watched && this.frame >= 0) {
      this.put(at, r.mesh.position.y);
      return;
    }
    const pick = Math.floor(m.stride / 0.8);
    this.frame = pick;
    const figure = near.d < 3.2 ? NEAR[pick % 2] : FIGURES[(pick * 3 + m.id) % FIGURES.length];
    this.pose(figure);
    r.get("hips").position.y = 0.78;
    this.put(at);
    // Whatever he is doing, he is doing it while looking at you.
    if (near.face) r.gaze([["head", 1]], r.inside(near.face), 2.9, 1.2, 1, near.d < 3.2 ? 0.5 * (pick % 2 ? 1 : -1) : ((pick * 7) % 5 - 2) * 0.17);
    // Heels on the floor, whatever the pose.
    r.mesh.updateMatrixWorld(true);
    const low = min(...["footL", "footR", ...(figure.hips ? ["handL", "handR"] : [])].map((k) => r.get(k).getWorldPosition(V()).y - (k[0] === "h" ? 0.03 : 0.08)));
    r.mesh.position.y += at.y - low;
  }
  private pose(figure: Figure) {
    for (const k of JOINTS) this.rig.turn(k, ...(figure[k] ?? [0, 0, 0]), 1);
  }
  private take({ t, cam }: Hold, at: Place, time: number) {
    const { rig: r } = this;
    // Three blinks closer. Then he checks how tightly the helmet is screwed on.
    const cut = t < 0.34 ? 0 : t < 0.72 ? 1 : 2, twist = ramp(0.95, 1.9, t), snap = ramp(2.12, 2.2, t);
    this.put(at);
    this.pose(cut < 2 ? NEAR[cut] : { spine: [0.1, 0, 0], legL: [-0.1, 0, 0], legR: [0.1, 0, 0] });
    r.get("hips").position.y = 0.78;
    r.turn("head", cut === 1 ? -0.1 : 0.05, 0, [0.35, -0.75, 0][cut] + twist * 0.55 + snap * 1.1 + (cut === 2 ? noise(time * 24) * 0.012 : 0), 1);
    hangBefore(r, "head", cam, [1.15, 0.72, 0.46][cut] - twist * 0.06, [-0.2, -0.14, -0.13][cut], 1, [0.1, -0.05, 0][cut]);
    if (cut === 2) for (const [k, s] of TWO) {
      const a = twist * 0.6 * (s > 0 ? 1 : -1);
      reach(r, k, nearVisor(cam, s * 0.25 * cos(a), -0.04 + s * 0.25 * sin(a), 0.12), 1, [s, -0.4, 0]);
      r.square(`hand${k}`, -0.3, -s * 0.9, 0, 0.8);
    }
  }
}

/** The other diver, nearly. */
class Double extends Body {
  private body: DiverBody;
  private wave = 0;
  constructor(body: DiverBody) {
    super(body.rig);
    this.body = body;
  }
  update(m: Monster, at: Place, air: Air, hold: Hold | null) {
    const { rig: r } = this, { time, dt } = air, lunge = m.mood === "lunge" && !hold ? 1 : 0, near = closest(air, at);
    // It has learned to walk from watching: a hitch in each step, and arms that swing with the wrong leg.
    const s = m.stride / 1.55;
    this.body.update(at, { odd: true, low: 0, swim: 0, carry: false, pitch: 0, state: "up", t: 0, lamp: !hold && !lunge, hold: false, busy: false, stride: (s + 0.13 * sin(s * 2 * PI)) * 1.75 }, air);
    this.wave += ((m.mood === "lure" && hypot(at.vx, at.vz) < 0.2 && near.d > 3 ? 1 : 0) - this.wave) * min(1, dt * 2);
    if (this.wave > 0.02) {
      // A greeting that lasts one beat too long, at a wrist that bends the wrong way.
      const up = this.wave * ramp(0.1, 0.3, (time * 0.23) % 1) * (1 - ramp(0.8, 0.95, (time * 0.23) % 1));
      r.turn("armL", -2.5, 0, -0.35, up);
      r.turn("foreL", -0.35, 0, 0.2 + sin(time * 5) * 0.45, up);
      r.turn("handL", -0.7, 0, sin(time * 5 - 0.9) * 0.8, up);
    }
    if (near.face && !hold) r.gaze([["head", 1]], r.inside(near.face), 1.3, 0.8, 0.3, 0.38 + noise(time * 14) * 0.03 * (1 + m.burn * 8));
    if (lunge) for (const [k] of TWO) if (near.face) reach(r, k, near.face, ramp(0, 0.3, m.clock));
    if (m.burn > 0) r.get("chest").rotation.z += sin(time * 61) * 0.1 * m.burn;
    if (hold) {
      const { t, cam } = hold, grip = ramp(0, 0.3, t), kiss = ramp(0.7, 1.7, t);
      r.turn("head", 0, 0, mix(0.7, 0, ramp(0.5, 1.1, t)), 1);
      hangBefore(r, "head", cam, mix(0.95, 0.44, kiss), -0.06, grip);
      for (const [k, s] of TWO) reach(r, k, nearVisor(cam, s * mix(0.4, 0.26, kiss), -0.08, 0.18), grip, [s, -0.2, 0]);
      r.look.visor.value.setRGB(mix(0.55, 1.4, kiss), mix(1, 2.2, kiss), mix(0.84, 1.8, kiss));
    } else r.look.visor.value.set("#8dffd6");
  }
}

/** Upright she drags her feet. Looked at, she remembers how spiders do it. */
class Bride extends Body {
  private feet = new Feet([[0.1, 0, 0], [-0.1, 0, 0.5]]);
  private claws = new Feet([[-0.42, 0.62, 0], [0.42, 0.62, 0.5], [-0.34, -0.55, 0.5], [0.34, -0.55, 0]]);
  private bent = 0;
  private hem = [new Spring(0, 40, 4), new Spring(0, 40, 4)];
  private clock = 0;
  private shown: Place | null = null;
  private last = new THREE.Vector3();
  update(m: Monster, at: Place, air: Air, hold: Hold | null) {
    const { rig: r } = this, { time } = air, near = closest(air, at), stalk = m.mood === "stalk" && m.anger <= 0 && !hold, crawl = stalk && m.watched;
    let { dt } = air;
    this.bent = clamp(this.bent + dt * (crawl ? 3.4 : -2.4));
    // On all fours she loses a few pictures.
    if (this.bent > 0.6 && !hold) {
      this.clock += dt;
      if (this.clock < 0.075 && this.shown) {
        r.mesh.position.set(this.shown.x, this.shown.y, this.shown.z);
        return;
      }
      dt = this.clock;
      this.clock = 0;
    }
    this.shown = { ...at };
    const b = this.bent * this.bent * (3 - 2 * this.bent), speed = hypot(at.vx, at.vz), walk = clamp(speed / 0.8) * (1 - b), ease = 1 - Math.exp(-dt * 9);
    const g: Gait = { length: 1.05, duty: 0.66, lift: 0.045 }, cycles = m.stride / g.length, beat = cycles * 2 * PI;
    this.put(at);
    this.feet.update(at, at.vx, at.vz, at.yaw + PI, cycles, g, air.ground, dt);
    this.claws.update(at, at.vx, at.vz, at.yaw + PI, m.stride / 1.5, { length: 1.5, duty: 0.52, lift: 0.17 }, air.ground, dt);
    const weep = m.mood === "weep" ? 1 - ramp(0.38, 0.42, m.burn) : 0, frozen = m.mood === "weep" ? 1 - weep : 0, breath = m.mood === "breath" ? 1 : 0;
    const sob = weep * max(0, sin(time * 5.2)) * max(0, sin(time * 0.9 + m.id));
    const hips = r.get("hips");
    hips.position.set(cos(beat) * 0.03 * walk, mix(0.95 - abs(sin(beat)) * 0.02 * walk - weep * 0.05, 0.58 + sin(m.stride * 8.4) * 0.03, b), 0);
    // Belly up, head first: the whole trunk turns over backwards.
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(weep * 0.12, sin(beat) * 0.1 * walk, cos(beat) * 0.09 * walk)), over = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)));
    hips.quaternion.slerp(q.slerp(over, b), max(ease, b));
    r.turn("spine", mix(0.1 + weep * 0.2 + sob * 0.06, -0.3, b), sin(m.stride * 4) * 0.2 * b, noise(time * 0.4, 1) * 0.05, ease);
    r.turn("chest", mix(0.08 + weep * 0.18 + sob * 0.1 + breath * 0.12, -0.38, b), -sin(m.stride * 4) * 0.2 * b, 0, ease);
    // Nobody should be able to look over their shoulder that far.
    const owl = ramp(0.42, 1, m.burn) * (m.mood === "weep" ? 1 : 0), tilt = 0.55 * (1 - weep) * (1 - b) + noise(time * 11) * 0.02;
    if (b > 0.4) {
      r.turn("neck", -0.85, 0, 0, ease);
      r.turn("head", -0.75 + noise(m.stride * 5) * 0.1, noise(m.stride * 3, 2) * 0.35, noise(m.stride * 4, 3) * 0.4, 1);
    } else if (near.face && (owl > 0 || m.mood === "stalk" || breath)) {
      const jerk = m.mood === "weep" ? Math.floor(owl * 7) / 7 : 1, to = r.inside(near.face);
      r.gaze([["neck", 0.45], ["head", 0.55]], to, 2.95 * jerk, 0.6, m.mood === "weep" ? 0.5 : ease, tilt);
    } else {
      r.turn("neck", 0.2 * weep, 0, 0, ease);
      r.turn("head", 0.32 * weep + sob * 0.08, noise(time * 0.5, 4) * 0.12, tilt * 0.4, ease);
    }
    r.get("jaw").position.copy(r.rest.get("jaw")!);
    r.turn("jaw", b * 0.75 + breath * (0.2 + 0.12 * sin(time * 3.9)) + (m.mood === "stalk" && m.anger > 0 ? 0.95 : 0), 0, 0, ease);
    for (const [k, s] of TWO) {
      // Face in her hands, then arms that hang as if they had been put there.
      r.turn(`arm${k}`, mix(0.05, -1.32, weep) + sin(beat + s) * 0.05 * walk, 0, -s * mix(0.34, 0.1, weep), ease);
      r.turn(`fore${k}`, mix(-0.12, -1.95, weep) + sob * 0.06, 0, s * weep * 0.35, ease);
      r.turn(`hand${k}`, mix(noise(time * 3, s) * 0.12, -0.3, weep) + frozen * 0.2, 0, 0, ease);
    }
    if (b > 0.02) {
      const pts = this.claws.feet, up = V();
      // Belly up, left and right trade places.
      TWO.forEach(([k, s], i) => {
        const h = pts[i].at, l = pts[i + 2].at;
        r.limb(`arm${k}`, `fore${k}`, `hand${k}`, r.inside({ x: h.x, y: h.y + 0.05, z: h.z }), up.set(-s * 0.7, 1, 0.15), -1, b);
        r.limb(`leg${k}`, `shin${k}`, `foot${k}`, r.inside({ x: l.x, y: l.y + 0.07, z: l.z }), up.set(-s * 0.35, 1, 0.1), 1, b);
        r.square(`foot${k}`, 0, 0, 0, b * 0.5);
      });
    }
    if (b < 0.98) stand(r, this.feet, 0.08, (1 - b) ** 2, 0.05, -0.14);
    // Cloth and hair arrive after she does.
    const drag = V().set(at.x, 0, at.z).sub(this.last), c = cos(-(at.yaw + PI)), sn = sin(-(at.yaw + PI)), back = clamp((-drag.x * sn + drag.z * c) / max(dt, 0.001) / 4, -1, 1), sideways = clamp((drag.x * c + drag.z * sn) / max(dt, 0.001) / 4, -1, 1);
    this.last.set(at.x, 0, at.z);
    const fx = this.hem[0].to(back * 0.8, dt), fz = this.hem[1].to(sideways * 0.6, dt);
    // They fall straight down, whatever the head is doing; the veil lies along the back.
    const drape = (r.get("spine").rotation.x + r.get("chest").rotation.x + (weep * 0.12)) * (1 - b);
    r.square("veil0", clamp(drape * 0.7 + 0.04 + fx * 0.5, -0.4, 1.2) + sin(time * 1.3) * 0.03, 0, -fz * 0.5 + sin(time * 0.9) * 0.04, 1);
    if (!hold) for (const [k, s] of TWO) r.square(`hair0${k}`, clamp(fx * 0.3, -0.25, 0.4), 0, -fz * 0.4 + sin(time * 1.1 + s * 0.3) * 0.03, 1);
    for (let i = 1; i < 3; i++) {
      r.turn(`veil${i}`, fx * (0.5 + i * 0.25) * (1 - b) - drape * 0.3 + sin(time * 1.3 - i) * 0.04, 0, -fz * 0.5 + sin(time * 0.9 - i * 0.8) * 0.04, ease);
      if (!hold) for (const [k, s] of TWO) r.turn(`hair${i}${k}`, fx * 0.3 * (1 - b), 0, -fz * 0.4 + sin(time * 1.1 - i + s * 0.3) * 0.03, ease);
    }
    if (breath && near.face) {
      // Fingers come round the edge of the glass and wait there.
      const creep = ramp(0.8, 3.8, m.clock), v = near.face, f = { x: -sin(at.yaw), z: -cos(at.yaw) };
      r.turn("spine", 0.22, 0, 0, ease);
      reach(r, "R", { x: v.x + f.x * mix(-0.1, 0.3, creep) - f.z * 0.34, y: v.y - 0.1 + noise(time * 2) * 0.012, z: v.z + f.z * mix(-0.1, 0.3, creep) + f.x * 0.34 }, creep, [-1, -0.1, 0]);
      r.square("handR", -1.2, 0.5, 0, creep * 0.8);
      return;
    }
    if (hold) {
      const { t, cam } = hold, part = ramp(0.85, 1.55, t), howl = ramp(1.62, 1.8, t), grip = ramp(0, 0.12, t);
      this.bent = 0;
      r.turn("neck", 0.1, 0, mix(0.16, 0, ramp(1.4, 1.65, t)), grip);
      r.turn("head", 0.02 - howl * 0.16, howl * noise(time * 30) * 0.09, mix(0.2, 0, ramp(1.4, 1.65, t)) + howl * noise(time * 34, 3) * 0.13, grip);
      // The jaw does not open: it comes off its hinge and hangs.
      r.turn("jaw", 0.05 + part * 0.12 + howl * 0.42, 0, howl * noise(time * 27, 5) * 0.12, 1);
      r.get("jaw").position.copy(r.rest.get("jaw")!).add(V().set(0, -0.062 * howl, 0.014 * howl));
      // Nothing moves for a second. Then she draws the curtain herself.
      for (const [k, s] of TWO) {
        r.square(`hair0${k}`, -part * 0.1, s * part * 0.4, s * (part * 0.62 + howl * 0.12) + sin(time * 1.4) * 0.02 * (1 - part), 1);
        r.turn(`hair1${k}`, 0, 0, -s * part * 0.4, 1);
        r.turn(`hair2${k}`, 0, 0, -s * part * 0.15 + noise(time * 4, s) * 0.04, 1);
      }
      hangBefore(r, "head", cam, mix(0.58, 0.5, part) - howl * 0.16, -0.07, grip);
      for (const [k, s] of TWO) {
        const near = nearVisor(cam, s * mix(0.5, 0.11 + part * 0.16, ramp(0.55, 0.95, t)) + s * howl * 0.05, mix(-0.55, -0.02, ramp(0.55, 0.95, t)), mix(0.42, 0.33, howl));
        reach(r, k, near, ramp(0.45, 0.8, t), [s, -0.7, 0]);
        r.square(`hand${k}`, -0.9, -s * 0.4, 0, ramp(0.5, 0.9, t) * 0.7);
      }
    }
  }
}

/** Sees by its own light: slow, then all at once at your height. */
class Watcher extends Body {
  private feet = new Feet([[0.14, 0, 0], [-0.14, 0, 0.5]]);
  private pan = new Spring(0, 70, 14);
  private nod = new Spring(0, 60, 11);
  /** Where the beam starts and goes, for the light. */
  eye = new THREE.Vector3();
  aim = new THREE.Vector3();
  update(m: Monster, at: Place, air: Air, hold: Hold | null) {
    const { rig: r } = this, { dt, time } = air, speed = hypot(at.vx, at.vz), hunt = m.mood === "hunt" ? 1 : 0, walk = clamp(speed / 0.9), run = ramp(2, 3.4, speed), ease = 1 - Math.exp(-dt * 8);
    const g: Gait = { length: mix(2.1, 3.1, run), duty: mix(0.64, 0.5, run), lift: mix(0.12, 0.26, run) }, cycles = m.stride / g.length, beat = cycles * 2 * PI, near = closest(air, at);
    const look = m.mood === "alert" || hunt, sweep = m.mood === "search" ? 1 : 0;
    this.put(at);
    this.feet.update(at, at.vx, at.vz, at.yaw + PI, cycles, g, air.ground, dt);
    r.get("hips").position.set(cos(beat) * 0.05 * walk, 1.13 - abs(sin(beat)) * 0.045 * walk - run * 0.09, 0);
    r.turn("hips", run * 0.1, sin(beat) * 0.1 * walk, cos(beat) * 0.05 * walk, ease);
    r.turn("spine", 0.06 + run * 0.2, -sin(beat) * 0.1 * walk, noise(time * 0.3) * 0.04, ease);
    r.turn("chest", 0.08 + run * 0.12, 0, noise(time * 0.24, 2) * 0.05, ease);
    // The lantern turns by notches, like clockwork, and never looks where it walks.
    const notch = (x: number) => Math.round(x * 6) / 6, turn = look ? 0 : notch(sin(time * (sweep ? 1.1 : 0.6)) * 1) * (sweep ? 1.05 : 0.7);
    const yaw = this.pan.to(turn, dt), pitch = this.nod.to(look ? 0.12 : 0.2 + noise(time * 0.5, 4) * 0.12, dt);
    if (look && near.face && near.d < 12) r.gaze([["neck", 0.4], ["head", 0.6]], r.inside(near.face), 1.7, 0.9, ease, noise(time * 3) * 0.04);
    else {
      r.turn("neck", pitch * 0.4, yaw * 0.35, 0, 1);
      r.turn("head", pitch * 0.6, yaw * 0.65, sin(time * 0.7) * 0.05, 1);
    }
    for (const [k, s] of TWO) {
      const w = sin(beat + (s > 0 ? 0 : PI));
      r.turn(`arm${k}`, w * 0.16 * walk - run * 0.5, 0, -s * (0.36 - 0.05 * run), ease);
      r.turn(`fore${k}`, -0.1 - run * 0.5, 0, 0, ease);
      r.turn(`hand${k}`, noise(time * 1.6, s) * 0.2 + run * 0.3, 0, 0, ease);
      // One finger drags along the wall when it is close enough.
    }
    if (hold) {
      const { t, cam } = hold, bow = ramp(0, 0.6, t), lean = ramp(0.7, 1.9, t);
      // It bends down, politely, and looks in.
      r.get("hips").position.y = mix(1.13, 0.82, bow);
      r.turn("spine", 0.75, 0, 0, bow);
      r.turn("chest", 0.62, 0, 0, bow);
      r.turn("neck", -0.55, 0, 0.25 * sin(t * 2.2), bow);
      r.turn("head", -0.6, 0, 0.45 * pulse(t, 0.6, 0.9, 1.3, 1.6), bow);
      hangBefore(r, "eye", cam, mix(1.15, 0.36, lean), 0.02, ramp(0, 0.35, t));
      for (const [k, s] of TWO) {
        reach(r, k, nearVisor(cam, s * mix(0.52, 0.27, lean), mix(-0.4, 0.02, lean), 0.2), ramp(0.35, 0.9, t), [s, -0.3, 0]);
        r.square(`hand${k}`, -0.5, -s * 0.8, 0, 0.6);
      }
    }
    stand(r, this.feet, 0.1, 1, 0.12, 0.05);
    r.mesh.updateMatrixWorld(true);
    this.eye.setFromMatrixPosition(r.get("eye").matrixWorld);
    this.aim.set(0, 0, 1).transformDirection(r.get("head").matrixWorld);
  }
}

/** A papier-mache head too heavy for the child-sized body under it. */
class Mask extends Body {
  private feet = new Feet([[0.15, 0, 0], [-0.15, 0, 0.5]]);
  private wob = [new Spring(0, 34, 3.4), new Spring(0, 34, 3.4)];
  private jaw = new Spring(0, 120, 9);
  update(m: Monster, at: Place, air: Air, hold: Hold | null) {
    const { rig: r } = this, { dt, time } = air, speed = hypot(at.vx, at.vz), walk = clamp(speed / 0.8), ease = 1 - Math.exp(-dt * 10), near = closest(air, at);
    const g: Gait = { length: 1.15, duty: 0.6, lift: 0.1 }, cycles = m.stride / g.length, beat = cycles * 2 * PI, beg = m.mood === "beg" ? ramp(0, 0.5, m.clock) : 0, cross = beg * ramp(2, 3.2, m.clock), eat = m.mood === "eat" ? 1 : 0;
    this.put(at);
    this.feet.update(at, at.vx, at.vz, at.yaw + PI, cycles, g, air.ground, dt);
    r.get("hips").position.set(cos(beat) * 0.07 * walk, 0.76 - abs(sin(beat)) * 0.03 * walk - beg * 0.07, 0);
    r.turn("hips", 0.05, sin(beat) * 0.16 * walk, cos(beat) * 0.13 * walk, ease);
    r.turn("spine", 0.06 + beg * 0.16, -sin(beat) * 0.1 * walk, -cos(beat) * 0.1 * walk, ease);
    r.turn("chest", 0.05 + eat * 0.12, 0, 0, ease);
    // The head rolls after each step, and always ends up facing somebody.
    const wz = this.wob[0].to(-cos(beat) * 0.2 * walk + sin(time * 0.8) * 0.07 + beg * 0.32 * sin(time * 1.1) + cross * noise(time * 16) * 0.16, dt), wx = this.wob[1].to(sin(beat * 2) * 0.09 * walk + beg * 0.1 + eat * 0.12 * abs(sin(time * 7)), dt);
    if (near.face && near.d < 14) r.gaze([["head", 1]], r.inside(near.face).setY(1.6 - wx * 2), 1.35, 0.5, ease * 0.5, wz);
    else r.turn("head", wx, noise(time * 0.4, 2) * 0.4, wz, ease);
    r.turn("jaw", this.jaw.to(0.06 + 0.05 * sin(time * 1.7) + eat * 0.5 * max(0, sin(time * 7)) + cross * 0.35 * max(0, sin(time * 24)) + (m.mood === "hunt" ? 0.12 * max(0, sin(time * 2.6)) : 0), dt), 0, 0, 1);
    for (const [k, s] of TWO) {
      const w = sin(beat + (s > 0 ? 0 : PI));
      r.turn(`arm${k}`, w * 0.5 * walk, 0, -s * (0.42 + 0.12 * walk), ease);
      r.turn(`fore${k}`, -0.25, 0, 0, ease);
      r.turn(`hand${k}`, 0, 0, 0, ease);
      if (eat) {
        // Both hands push it in, turn about.
        const push = max(0, sin(time * 7 + (s > 0 ? 0 : PI))), h = V();
        r.mesh.updateMatrixWorld(true);
        h.set(-s * 0.1, 0.24, 0.52 + (1 - push) * 0.26).applyMatrix4(r.get("head").matrixWorld);
        reach(r, k, h, 1);
      }
    }
    if (beg) {
      // Palm up. It does not say how much.
      const f = { x: -sin(at.yaw), z: -cos(at.yaw) };
      reach(r, "R", { x: at.x + f.x * 0.62 - f.z * 0.14, y: at.y + 0.98 + sin(time * 1.4) * 0.02 + cross * noise(time * 14) * 0.05, z: at.z + f.z * 0.62 + f.x * 0.14 }, beg, [-0.6, -1, 0]);
      r.square("handR", -1.5, 0, 0, beg);
    }
    if (hold) {
      const { t, cam } = hold, grip = ramp(0, 0.25, t), open = ramp(0.55, 1.35, t), shut = ramp(2.05, 2.16, t);
      r.turn("head", 0.1 - open * 0.16, 0, mix(0.35, 0, open) + noise(t * 4) * 0.05, grip);
      r.turn("jaw", (0.1 + open * 0.95) * (1 - shut), 0, 0, 1);
      // Somebody is already in there, looking back.
      hangBefore(r, "head", cam, mix(1.55, 0.62, ramp(0.5, 2, t)) - shut * 0.1, mix(-0.42, -0.27, open), grip);
      for (const [k, s] of TWO) reach(r, k, nearVisor(cam, s * 0.28, -0.12, 0.22), grip, [s, -0.4, 0]);
    }
    stand(r, this.feet, 0.08, 1, 0.35, 0.3);
  }
}

/** Nine arms and no owner. */
class Arms extends Body {
  private open = 0;
  private up = 0;
  update(m: Monster, at: Place, air: Air, hold: Hold | null) {
    const { rig: r } = this, { dt, time } = air, held = m.mood === "hunt", ease = 1 - Math.exp(-dt * (held ? 12 : 5));
    this.up += ((m.mood === "sated" ? 1 : 0) - this.up) * min(1, dt * (m.mood === "sated" ? 3 : 0.8));
    this.open += ((held ? 1 : m.burn) - this.open) * min(1, dt * 4);
    r.mesh.position.set(at.x, at.y + 3 + this.up * 0.85, at.z);
    r.mesh.rotation.set(0, 0, 0);
    const near = closest(air, at), to = near.face && near.d < 3.4 ? r.inside(near.face) : null, grab = hold ? hold.cam : null;
    for (let i = 0; i < 9; i++) {
      const root = r.get(`a${i}`).position, a = Math.atan2(root.x, root.z) || i, t = time * 0.55 + i * 1.7;
      // At rest they turn in the current of a room that is not flooded yet.
      const sway = 0.1 + this.open * 0.05, x = sin(t) * sway + noise(time * 0.7, i) * 0.05, z = cos(t * 0.83) * sway, spread = this.open * 0.24 - this.up * 0.05;
      r.turn(`a${i}`, x - cos(a) * -spread, 0, z - sin(a) * spread, ease);
      r.turn(`b${i}`, x * 1.4 - this.open * 0.25 * cos(a), 0, z * 1.4 + this.open * 0.25 * sin(a), ease);
      r.turn(`c${i}`, x * 1.2 + this.open * (0.25 + 0.3 * noise(time * 3, i)), 0, z, ease);
      const fall = i % 4;
      if (grab) {
        // From inside: palms sliding down over the glass, others pulling at the collar.
        const w = (i / 9) * PI * 2 + 0.3, tight = 0.5 + 0.5 * sin(time * 2.2 + i * 2.1), over = i % 3 === 0;
        const spot = over ? nearVisor(grab, cos(w) * 0.2, 0.17 - tight * 0.14, 0.3 + 0.05 * sin(i)) : nearVisor(grab, cos(w) * 0.3, sin(w) * 0.26 + 0.02, 0.12 + 0.06 * tight);
        r.limb(`a${i}`, `b${i}`, `c${i}`, r.inside(spot), V().set(sin(a), 0.4, cos(a)), i % 2 ? 1 : -1, ramp(0, 0.35, hold!.t));
      } else if (to && !this.up && this.open > 0.15 && fall !== 1) {
        // Those that feel a head nearby try the air around it.
        const w = clamp((this.open - 0.15) * 1.1) * 0.75;
        r.limb(`a${i}`, `b${i}`, `c${i}`, to.clone().add(V().set(sin(t * 2.3) * 0.16, 0.12 + 0.16 * sin(t * 1.9), cos(t * 2.1) * 0.16)), V().set(sin(a), 0.2, cos(a)), i % 2 ? 1 : -1, w * ease * 3);
      }
    }
  }
}

/** Runs sideways, under a head that looks straight ahead. */
class Crab extends Body {
  private yaw = 0;
  private hop = new Spring(0, 200, 12);
  update(m: Monster, at: Place, air: Air) {
    const { rig: r } = this, { dt, time } = air, speed = hypot(at.vx, at.vz), walk = clamp(speed / 1.2), beat = m.stride * 17, near = closest(air, at);
    const way = at.yaw + PI + PI / 2;
    this.yaw += Math.atan2(sin(way - this.yaw), cos(way - this.yaw)) * min(1, dt * 9);
    r.mesh.position.set(at.x, at.y, at.z);
    r.mesh.rotation.set(0, this.yaw, 0);
    const lift = this.hop.to(m.mood === "carry" ? 0.03 : m.mood === "flee" ? 0.02 : 0, dt), idle = noise(time * 0.7, m.id);
    r.get("body").position.y = 0.12 + lift + abs(sin(beat)) * 0.012 * walk;
    let nod = 0, turn = 0;
    if (near.face && near.d < 6 && walk < 0.4) {
      const p = r.inside(near.face);
      turn = clamp(Math.atan2(p.x, p.z), -0.9, 0.9);
      nod = -0.22;
    }
    r.turn("body", nod + sin(beat * 2) * 0.05 * walk, turn * 0.8, sin(beat) * 0.09 * walk + idle * 0.05, 0.25);
    for (const [k, s] of TWO) {
      for (let i = 0; i < 3; i++) {
        const w = beat + (i % 2 ? PI : 0) + (s > 0 ? 0 : PI);
        r.turn(`leg${k}${i}`, 0, sin(w) * 0.12 * walk, s * (max(0, cos(w)) * 0.5 * walk + 0.05), 0.7);
        r.turn(`tip${k}${i}`, 0, 0, s * (-0.1 + sin(w) * 0.4 * walk), 0.7);
      }
      const snap = max(0, noise(time * 3 + s * 4, m.id)) * (1 - walk);
      r.turn(`claw${k}`, m.mood === "carry" ? -1.15 : -0.25 - snap * 0.4 - (m.mood === "flee" ? 0.5 : 0), s * (m.mood === "carry" ? -0.35 : 0.1 + snap * 0.4), 0, 0.3);
    }
  }
}

class EelBody extends Body {
  private trail: THREE.Vector3[] = [];
  private q = new THREE.Quaternion();
  update(m: Monster, place: Place, air: Air, hold: Hold | null) {
    const { time, dt } = air, { trail } = this, head = new THREE.Vector3(place.x, place.y, place.z), hunt = m.mood === "hunt" ? 1 : 0;
    let bite = 0;
    if (hold) {
      const { t, cam } = hold;
      // It lets go twice, to get a better hold.
      const back = pulse(t, 0.4, 0.5, 0.62, 0.72) + pulse(t, 0.98, 1.08, 1.2, 1.3);
      bite = 1 - back * 0.4 + 0.3 * abs(sin(t * 19));
      head.lerp(nearVisor(cam, sin(t * 21) * 0.05, -0.1, mix(0.62, 0.38, ramp(1.2, 1.7, t)) + back * 0.55), ramp(0, 0.14, t));
    }
    if (!trail.length || trail[0].distanceTo(head) > 3) {
      trail.length = 0;
      for (let i = 0; i < 90; i++) trail.push(new THREE.Vector3(head.x + sin(place.yaw) * i * 0.06, head.y, head.z + cos(place.yaw) * i * 0.06));
    }
    if (trail[0].distanceTo(head) > 0.06) {
      trail.unshift(head.clone());
      if (trail.length > 160) trail.pop();
    }
    const at = (d: number) => {
      let last = head;
      for (const p of trail) {
        const l = last.distanceTo(p);
        if (l >= d && l > 1e-4) return last.clone().lerp(p, d / l);
        d -= l;
        last = p;
      }
      return last.clone();
    };
    this.beat += dt * (3 + m.speed * 1.9);
    const wave = (d: number, p: THREE.Vector3, dir: THREE.Vector3) => p.addScaledVector(new THREE.Vector3(dir.z, 0, -dir.x), sin(d * 2.3 - this.beat) * (0.13 + hunt * 0.05) * min(1, d * 0.6 + 0.15)), points: THREE.Vector3[] = [];
    for (let i = 0; i <= 14; i++) {
      const p = at(i * 0.3), n = at(i * 0.3 + 0.25), dir = p.clone().sub(n).setY(0).normalize();
      points.push(wave(i * 0.3, p, dir));
    }
    for (let i = 0; i <= 13; i++) {
      const bone = this.rig.get(`b${i}`), dir = points[i].clone().sub(points[i + 1]);
      if (dir.lengthSq() < 1e-6) dir.set(-sin(place.yaw), 0, -cos(place.yaw));
      this.q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.normalize());
      // Keep the back up: aim with yaw and pitch only.
      bone.rotation.set(-Math.asin(dir.y), Math.atan2(dir.x, dir.z), 0, "YXZ");
      bone.position.copy(points[i]);
    }
    const jaw = this.rig.get("jaw"), b0 = this.rig.get("b0");
    jaw.position.copy(new THREE.Vector3(0, -0.03, 0.02).applyEuler(b0.rotation).add(b0.position));
    jaw.rotation.copy(b0.rotation);
    jaw.rotateX(0.12 + abs(sin(time * 1.1)) * 0.1 + hunt * 0.35 + bite * 0.75);
    this.rig.mesh.position.set(0, 0, 0);
  }
  private beat = 0;
}

/** One body per resident, however many there are of a kind. */
export function embody(kind: MonsterKind, library: Library, shape: (name: string) => THREE.BufferGeometry): Body {
  const rig = (name: string, rim: number, flat = false) => {
    const r = new Rig(library, name, "#ffffff", undefined, flat, shape(name));
    r.look.rim.value = rim;
    return r;
  };
  switch (kind) {
    case "listener": return new Listener(rig("listener", 0.03));
    case "bellboy": return new Bellboy(rig("bellboy", 0.02));
    case "double": return new Double(new DiverBody(library, "#e8a93a", "#8dffd6", shape("diver")));
    case "eel": return new EelBody(rig("eel", 0.12, true));
    case "bride": return new Bride(rig("bride", 0.05));
    case "arms": return new Arms(rig("arms", 0.04));
    case "watcher": return new Watcher(rig("watcher", 0.03));
    case "mask": return new Mask(rig("mask", 0.05));
    case "crab": return new Crab(rig("crab", 0.06));
  }
}
export const beamOf = (b: Body) => (b instanceof Watcher ? { eye: b.eye, aim: b.aim } : null);

/** What the victim's head goes through: offsets added to the camera. */
export interface Ordeal {
  roll: number;
  pitch: number;
  yaw: number;
  up: number;
  fov: number;
  dark: number;
  /** Blinding, for whoever looks into the lantern. */
  white: number;
}
export function ordeal(kind: Player["by"], t: number, of: number, calm: number): Ordeal {
  const o: Ordeal = { roll: 0, pitch: 0, yaw: 0, up: 0, fov: 0, dark: ramp(of - 0.16, of, t), white: 0 }, jolt = Math.exp(-t * 7) * calm;
  o.roll = noise(t * 26) * 0.1 * jolt;
  o.pitch = noise(t * 23, 2) * 0.1 * jolt;
  const shiver = (k: number) => {
    o.roll += noise(t * 31, 5) * 0.02 * k * calm;
    o.pitch += noise(t * 29, 6) * 0.016 * k * calm;
  };
  switch (kind) {
    case "listener":
      o.up = ramp(0.1, 0.6, t) * 0.34 + ramp(1.92, 2.1, t) * -0.1;
      o.fov = -14 * ramp(0, 0.4, t) - 10 * ramp(1.9, 2.1, t);
      shiver(ramp(0.3, 1.2, t) * (1 - pulse(t, 1.28, 1.4, 1.75, 1.9)));
      break;
    case "bellboy":
      // Between two flickers of the lamp he is somewhere else.
      o.dark = max(o.dark, pulse(t, 0.27, 0.31, 0.38, 0.42), pulse(t, 0.65, 0.69, 0.77, 0.8));
      o.roll = -ramp(0.95, 1.9, t) * 0.62 - ramp(2.12, 2.18, t) * 0.9;
      o.fov = -18 * ramp(0.7, 0.9, t);
      shiver(0.5);
      break;
    case "double":
      o.fov = -16 * ramp(0.2, 1.6, t);
      o.white = ramp(1.1, 2, t) * 0.35;
      shiver(0.6);
      break;
    case "eel": {
      const shake = pulse(t, 0.08, 0.16, 0.38, 0.5) + pulse(t, 0.7, 0.78, 0.98, 1.08) + pulse(t, 1.28, 1.36, 2, 2.1);
      o.roll += sin(t * 24) * 0.3 * shake * calm;
      o.yaw = sin(t * 24 + 0.8) * 0.32 * shake * calm;
      o.up = -ramp(0.7, 1.9, t) * 0.7;
      break;
    }
    case "bride":
      o.fov = -20 * ramp(0.2, 1.5, t) + 14 * ramp(1.62, 1.78, t);
      o.white = 0;
      shiver(0.25 + 2.6 * ramp(1.62, 1.7, t));
      break;
    case "watcher":
      o.pitch += 0.1 * (1 - ramp(0, 0.7, t));
      o.white = ramp(1, 2.35, t) ** 2 * 1.6;
      o.dark = ramp(of - 0.07, of, t);
      o.fov = -12 * ramp(0.4, 2, t);
      break;
    case "mask":
      o.up = ramp(0.15, 0.8, t) * 0.3;
      o.fov = -8 * ramp(0.4, 1.4, t);
      o.dark = ramp(2.06, 2.16, t);
      shiver(0.8);
      break;
  }
  return o;
}

/** Sits on the boat and knows things. */
export class Cat {
  rig: Rig;
  private puff = 0;
  constructor(library: Library) {
    this.rig = new Rig(library, "cat");
    this.rig.look.rim.value = 0.08;
  }
  /** `danger` 0..1: something is right behind somebody. */
  update(air: Air, danger: number) {
    const { rig: r } = this, { dt, time } = air, near = closest(air, r.mesh.position), slow = Math.floor(time / 5.3);
    this.puff += ((danger > 0.5 ? 1 : 0) - this.puff) * min(1, dt * 6);
    r.get("body").position.y = 0.1 + this.puff * 0.035 + sin(time * 2.1) * 0.0025;
    r.turn("chest", -this.puff * 0.3, 0, 0, 0.2);
    // Either it looks at you, or at something that is not there.
    if (near.face && near.d < 7 && slow % 3) r.gaze([["head", 1]], r.inside(near.face), 1.4, 0.7, 0.12, sin(slow * 5) * 0.25);
    else r.turn("head", 0.1 - this.puff * 0.2, sin(slow * 2.4) * 1.3, 0, 0.06);
    for (let i = 0; i < 3; i++) r.turn(`tail${i}`, 0, sin(time * (0.9 + this.puff * 9) - i * 0.9) * (0.3 + 0.12 * i), this.puff * 0.5, 0.3);
  }
}

/** Keeps shop on a barge. Nobody has asked what is under the hood. */
export class Merchant {
  rig: Rig;
  private mood = { what: "" as "" | "sold" | "poor", at: -9 };
  private head = [new Spring(0, 30, 6), new Spring(0, 30, 6), new Spring(0, 40, 5)];
  private lure = [new Spring(0, 26, 2.6), new Spring(0, 26, 2.6)];
  /** Where the lure's light hangs. */
  bulb = new THREE.Vector3();
  constructor(library: Library) {
    this.rig = new Rig(library, "merchant");
    this.rig.look.rim.value = 0.05;
  }
  react(what: "sold" | "poor", time: number) {
    this.mood = { what, at: time };
  }
  update(air: Air, cam: Spot, pick: number) {
    const { rig: r, mood } = this, { dt, time } = air, t = time - mood.at, sold = mood.what === "sold" ? pulse(t, 0, 0.2, 1.1, 1.7) : 0, poor = mood.what === "poor" ? pulse(t, 0, 0.15, 1, 1.5) : 0, breath = sin(time * 0.9);
    r.get("hips").position.y = 0.9 + breath * 0.006;
    r.turn("hips", 0.04 + sold * 0.1, sin(time * 0.31) * 0.05, sin(time * 0.43) * 0.02, 0.2);
    r.turn("chest", 0.08 + breath * 0.02 + sold * 0.12, 0, sin(time * 0.37) * 0.03, 0.2);
    // The hood follows whatever one hesitates over, a moment later.
    const to = r.inside(cam), yaw = this.head[0].to(Math.atan2(to.x, to.z) * 0.92 + pick * 0.16 + poor * sin(t * 6.5) * 0.4, dt), nod = this.head[1].to(0.1 + sold * 0.24 + abs(pick) * 0.08, dt), tilt = this.head[2].to(noise(time * 0.3, 8) * 0.22 + poor * 0.2, dt);
    r.turn("head", nod, yaw, tilt, 1);
    r.turn("jaw", 0.05 + 0.03 * sin(time * 1.3) + sold * (0.35 + 0.2 * abs(sin(t * 9))) + poor * 0.12, 0, 0, 0.5);
    const lx = this.lure[0].to(-nod * 1.6 + sin(time * 0.8) * 0.1, dt), lz = this.lure[1].to(-yaw * 0.8 + sin(time * 0.63) * 0.12, dt);
    for (let i = 0; i < 3; i++) r.turn(`lure${i}`, lx * (0.3 + i * 0.35), 0, lz * (0.3 + i * 0.3), 1);
    for (const [k, s] of TWO) {
      // Upper hands wait on the counter, fingers tapping. The lower ones wring, and count.
      const tap = max(0, sin(time * 5.2 + (s > 0 ? 0 : 1.1))) * (0.4 + 0.6 * max(0, sin(time * 0.5 + s)));
      r.turn(`arm${k}`, -0.05 - sold * 0.5 * (s > 0 ? 1 : 0), 0, s * 0.04 * breath, 0.2);
      r.turn(`fore${k}`, -sold * 0.35 * (s > 0 ? 1 : 0), 0, 0, 0.2);
      r.turn(`hand${k}`, -tap * 0.16, 0, 0, 0.4);
      r.turn(`bras${k}`, -0.15 + sin(time * 0.7 + s) * 0.05 - sold * 0.4, 0, -s * 0.12, 0.2);
      r.turn(`avant${k}`, -0.2 + sin(time * 1.9 + s * 1.4) * 0.12, 0, -s * (0.35 + 0.1 * sin(time * 1.9)), 0.3);
      r.turn(`main${k}`, sin(time * 3.1 + s) * 0.25, 0, 0, 0.3);
    }
    r.mesh.updateMatrixWorld(true);
    this.bulb.set(0, -0.12, 0.05).applyMatrix4(r.get("lure2").matrixWorld);
  }
}
