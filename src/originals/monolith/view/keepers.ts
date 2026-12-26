// The keepers of the halls below and beyond. The Mother fills a drain and only shows what she wants to show;
// the Titan is a furnace that walks; the King is thin, and there is more than one
// of him; the Leviathan is a long line that follows its head; the Colossus is a machine in its own ice.
import * as THREE from "three";
import { clamp, mix, noise, pulse, ramp, Rig, Spring, type Gait } from "../../common/motion";
import type { World } from "../sim/state";
import { LEAP } from "../sim/giants";
import { DECK } from "../world/beyond";
import { homeOf, LONG, RISE, STUCK, WARDEN_KINDS, WARDENS, type Limb as Arm, type Shade, type Warden, type WardenKind } from "../sim/wardens";
import type { Lamp, Lamps } from "./lamps";
import { Legs } from "./limbs";
import { costume, matter, type Costume } from "./matter";
import { shades, type Shelf } from "./shelf";
import type { Pose, Traces } from "./traces";

const { sin, cos, PI, hypot, max, min, abs, atan2 } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
type Ground = (x: number, z: number, y: number) => number;
abstract class Keeper {
  readonly rig: Rig;
  readonly look: Costume = costume();
  /** Where the light, the smoke and the breath come from. */
  readonly heart = V();
  protected t = 0;
  protected jolt = new Spring(0, 90, 9);
  protected twist = new Spring(0, 90, 9);
  protected glow = 0;
  readonly lamp: Lamp;
  protected shelf: Shelf;
  constructor(shelf: Shelf, lamps: Lamps, model: string, color: string, power: number, reach: number) {
    this.shelf = shelf;
    this.rig = new Rig(shelf.model(model), shelf.shape(model), matter("body", { look: this.look }));
    shades(this.rig.mesh, true);
    this.rig.mesh.frustumCulled = false;
    this.lamp = lamps.fixed({ x: 0, y: -99, z: 0, color, power, reach, on: () => this.glow });
  }
  struck(power: number) {
    this.jolt.v += (Math.random() < 0.5 ? -1 : 1) * 2.4 * min(1.5, power);
    this.twist.v += (Math.random() - 0.5) * 3 * power;
    this.look.sore.value = min(1, 0.35 + power * 0.35);
  }
  protected ease(k: number, dt: number) {
    return 1 - Math.exp(-dt * k);
  }
  update(w: World, b: Warden, p: Pose, dt: number, ground: Ground) {
    this.t += dt;
    this.jolt.to(0, dt);
    this.twist.to(0, dt);
    this.look.sore.value = max(0, this.look.sore.value - dt * 3.6);
    this.move(w, b, p, dt, ground);
    this.rig.mesh.updateMatrixWorld();
    Object.assign(this.lamp, { x: this.heart.x, y: this.heart.y, z: this.heart.z });
  }
  protected abstract move(w: World, b: Warden, p: Pose, dt: number, ground: Ground): void;
  dark() {
    this.glow = 0;
  }
  dispose(lamps: Lamps) {
    lamps.remove(this.lamp);
    this.rig.dispose(true);
  }
}
/** Values that glide from one mood to the next. */
class Easy<K extends string> {
  readonly now: Record<K, number>;
  constructor(keys: readonly K[]) {
    this.now = Object.fromEntries(keys.map((k) => [k, 0])) as Record<K, number>;
  }
  to(goal: Partial<Record<K, number>>, k: number) {
    for (const key of Object.keys(this.now) as K[]) this.now[key] += ((goal[key] ?? 0) - this.now[key]) * k;
    return this.now;
  }
}

// --- The Mother -------------------------------------------------------------------------------------
class Mother extends Keeper {
  private pose = new Easy(["y", "x", "z", "lid", "chin", "sac", "tongue", "eyes", "fan"] as const);
  private arms = new Map<Arm, Tendril>();
  private spare: Tendril[] = [];
  readonly group = new THREE.Group();
  constructor(shelf: Shelf, lamps: Lamps) {
    super(shelf, lamps, "mother", "#c6e04a", 46, 24);
    this.pose.now.y = -4.8;
    this.group.add(this.rig.mesh);
  }
  protected move(w: World, b: Warden, p: Pose, dt: number) {
    const { rig, t } = this, at = b.t, m = rig.mesh, breath = sin(t * 1.25), long = LONG[b.mood] ?? 3;
    m.position.set(p.x, b.y - 0.2, p.z);
    m.rotation.y = p.yaw;
    const g: Partial<Record<keyof typeof this.pose.now, number>> = { y: breath * 0.08, lid: 0.1 + breath * 0.05, sac: 0.15 + breath * 0.12, fan: 0.35 + breath * 0.1, eyes: 1 };
    let snap = 5, shake = 0;
    const roar = (e: number) => {
      g.lid = max(g.lid ?? 0, e * 0.95);
      g.chin = max(g.chin ?? 0, e * 0.4);
      g.x = (g.x ?? 0) - e * 0.22;
      g.fan = max(g.fan ?? 0, e * 1.1);
      g.tongue = e * 0.4;
      shake += e * 0.03;
    };
    switch (b.mood) {
      case "asleep":
        Object.assign(g, { y: -3.7 + breath * 0.22, lid: 0.02, sac: 0.35 + breath * 0.3, fan: -0.5, eyes: 0 });
        snap = 1.2;
        break;
      case "leave":
        Object.assign(g, { y: -3.7 * ramp(1, 6, at), fan: 0, eyes: 0.4 });
        snap = 3;
        break;
      case "wake":
        g.y = mix(-3.7, 0.25 * pulse(at, 1.2, 2.2, 3, 4), ramp(0.2, 2.6, at));
        g.fan = mix(-0.5, 0.4, ramp(1.2, 3, at));
        g.eyes = ramp(1.8, 2.4, at);
        shake = 0.05 * pulse(at, 0.2, 0.9, 2, 3);
        roar(pulse(at, 3, 3.4, 4.8, 5.6));
        break;
      case "turn":
        g.y = -0.5 * pulse(at, 0, 0.5, 1.1, 1.6);
        roar(pulse(at, 1.3, 1.6, 2.6, 3.2));
        snap = 8;
        break;
      case "lash":
        // Holds its breath and pushes: the arms are somewhere else.
        g.y = -0.35 + 0.12 * sin(at * 9);
        g.fan = 0.9;
        g.sac = 0.7;
        g.lid = 0;
        break;
      case "slam": {
        const up = pulse(at, 0, 0.6, 0.72, 0.85), down = pulse(at, 0.78, 0.88, 1.1, 1.6);
        g.y = up * 1.3 - down * 0.8;
        g.x = -0.4 * up + 0.35 * down;
        g.fan = up - down * 0.6;
        snap = at > 0.7 && at < 1 ? 30 : 11;
        break;
      }
      case "rain":
      case "spit": {
        const n = b.marks.length, last = n ? b.marks[n - 1].t : 9, out = pulse(last, -0.02, 0.03, 0.1, 0.24), load = at < 0.7 ? ramp(0, 0.6, at) : 0.6;
        g.x = -0.35 * load + 0.4 * out;
        g.sac = 1.1 * load - out * 0.9;
        g.lid = 0.25 + 0.6 * out;
        g.chin = 0.3 * out;
        snap = 20;
        break;
      }
      case "inhale": {
        const e = pulse(at, 0.35, 0.95, 3.7, 4.3);
        g.lid = e * 1.1;
        g.chin = e * 0.55;
        g.sac = e * (1 + 0.3 * sin(t * 16));
        g.fan = -0.3 * e;
        g.x = 0.12 * e;
        g.eyes = 1 - e * 0.5;
        shake = 0.025 * e;
        snap = 9;
        break;
      }
      case "flood": {
        const e = pulse(at, 0.6, 3.2, long - 2, long - 0.5);
        g.y = -0.9 * e;
        g.lid = 0.15 + 0.35 * pulse(at, 1, 2.2, 4.6, 5.4) + 0.05 * sin(t * 3);
        g.sac = 0.9 * e * (1 + 0.2 * sin(t * 4));
        g.fan = 1.15 * e;
        break;
      }
      case "stunned": {
        const e = ramp(0, 0.35, at) * (1 - ramp(long - 0.9, long - 0.1, at));
        g.y = -0.75 * e + breath * 0.05;
        g.lid = 1.2 * e;
        g.chin = 0.75 * e;
        g.tongue = e;
        g.eyes = 1 - e;
        g.fan = 0.35 - 1.2 * e;
        g.z = 0.08 * sin(t * 2.2) * e;
        shake = 0.02 * e;
        snap = 9;
        break;
      }
      case "dead": {
        const e = ramp(0.6, 3, at);
        g.y = -0.6 * e - 4.4 * ramp(6, 13, at);
        g.lid = 0.9 - 0.7 * e + 0.3 * pulse(at, 0, 0.3, 1, 1.6);
        g.tongue = 1;
        g.eyes = 1 - ramp(1.5, 4, at);
        g.fan = -0.8 * e;
        g.z = 0.12 * e;
        g.sac = -0.3 * e;
        snap = 4;
        break;
      }
      default:
    }
    const o = this.pose.to(g, this.ease(snap, dt)), body = rig.get("body"), rest = rig.rest.get("body")!;
    m.position.x += sin(t * 41) * shake;
    m.position.z += cos(t * 37) * shake;
    body.position.set(rest.x, rest.y + o.y, rest.z);
    body.quaternion.setFromEuler(new THREE.Euler(o.x + this.jolt.x * 0.05, 0, o.z + this.twist.x * 0.05));
    rig.turn("lid", -o.lid, 0, 0);
    rig.turn("chin", o.chin, 0, 0);
    rig.get("sac").scale.setScalar(1 + o.sac * 0.22);
    rig.turn("tongue", 0.25 * o.tongue + 0.05 * sin(t * 3), 0.1 * sin(t * 1.7), 0);
    rig.get("tongue").scale.set(1, 1, 0.35 + 0.65 * clamp(o.tongue));
    for (const [k, n] of [["L", 1], ["R", -1]] as const) rig.turn(`eye${k}`, 0.7 * (1 - o.eyes) + 0.08 * sin(t * 1.9 + n), n * 0.12 * sin(t * 0.9), n * 0.35 * (1 - o.eyes));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2 + 0.5, q = o.fan * 0.55 + sin(t * 1.3 + i * 1.9) * 0.06;
      // Each frond opens away from the middle.
      rig.get(`f${i}`).quaternion.setFromAxisAngle(V(cos(a), 0, -sin(a)), q);
    }
    this.look.spark.value = 0.35 + 0.65 * clamp(o.lid * 0.9 + o.eyes * 0.2) + (b.mood === "flood" ? 0.5 : 0);
    this.look.fade.value = 0;
    rig.get("sac").getWorldPosition(this.heart);
    this.heart.addScaledVector(V(sin(p.yaw), 0, cos(p.yaw)), 1.2).add(V(0, 0.8, 0));
    this.glow = b.mood === "asleep" ? 0.14 + 0.08 * breath : b.mood === "dead" ? 0.8 * (1 - ramp(1, 5, at)) : 0.15 + clamp(o.lid) * 0.9;
    // --- Arms ----------------------------------------------------------------------------------------
    for (const l of b.limbs) {
      let a = this.arms.get(l);
      if (!a) {
        this.arms.set(l, (a = this.spare.pop() ?? new Tendril(this.shelf)));
        a.fresh();
        this.group.add(a.rig.mesh);
      }
      a.update(l, b.y, dt);
    }
    for (const [l, a] of this.arms) if (!b.limbs.includes(l)) {
      a.rig.mesh.removeFromParent();
      this.arms.delete(l);
      this.spare.push(a);
    }
    void w;
  }
  dispose(lamps: Lamps) {
    super.dispose(lamps);
    [...this.arms.values(), ...this.spare].forEach((a) => a.rig.dispose(true));
  }
}
const JOINTS = 7;
class Tendril {
  readonly rig: Rig;
  private look = costume();
  private t = Math.random() * 20;
  private bend = Array.from({ length: JOINTS }, () => [0, 0]);
  constructor(shelf: Shelf) {
    this.rig = new Rig(shelf.model("mother-arm"), shelf.shape("mother-arm"), matter("body", { look: this.look }));
    this.rig.mesh.frustumCulled = false;
    shades(this.rig.mesh, true);
  }
  fresh() {
    this.bend.forEach((b, i) => {
      b[0] = i ? 0.5 : -1.5;
      b[1] = 0;
    });
    this.look.fade.value = this.look.sore.value = 0;
  }
  update(l: Arm, y: number, dt: number) {
    const t = (this.t += dt), m = this.rig.mesh, goal: [number, number][] = this.bend.map(() => [0, 0]);
    let under = 0, snap = 9;
    this.look.sore.value = max(l.sore * 4, this.look.sore.value - dt * 3);
    this.look.spark.value = 1;
    if (l.state === "rise") {
      // Comes up like a question, leans back, then all of it at once.
      const up = ramp(0, 0.62, l.t), fall = clamp((l.t - RISE + 0.24) / 0.24), back = pulse(l.t, 0.55, 0.92, 1, 1.12);
      under = (1 - up) * 7;
      goal.forEach((g, i) => {
        g[0] = i ? mix(0.3 - up * 0.36 - back * 0.1, 0, fall) + sin(t * 5 - i) * 0.06 * (1 - fall) : mix(-1.42 - back * 0.3, 0, fall * fall);
        g[1] = sin(t * 3 - i * 0.8) * 0.08 * (1 - fall);
      });
      snap = l.t > RISE - 0.26 ? 44 : 13;
    } else if (l.state === "stuck") {
      const strain = ramp(STUCK - 1.6, STUCK, l.t), hit = pulse(l.t, 0, 0.05, 0.1, 0.4);
      goal.forEach((g, i) => {
        g[0] = i ? (i % 2 ? -1 : 1) * 0.05 * hit + sin(t * (7 + strain * 14) - i * 1.4) * (0.02 + 0.05 * strain) : -0.06 * strain * (1 + sin(t * 17));
        g[1] = sin(t * (5 + strain * 9) - i * 1.1) * (0.05 + 0.08 * strain) * (i / JOINTS);
      });
      snap = 24;
    } else if (l.state === "sink") {
      under = ramp(0, 1, l.t) * 7;
      goal.forEach((g, i) => (g[0] = i ? 0.28 : -1.3 * ramp(0, 0.5, l.t)));
    } else {
      const wild = 1 - ramp(0.2, 1.3, l.t);
      goal.forEach((g, i) => {
        g[0] = sin(t * 15 - i * 1.3) * 0.22 * wild;
        g[1] = sin(t * 11 - i * 1.7) * 0.4 * wild + 0.1 * (1 - wild) * (i % 2 ? 1 : -1);
      });
      this.look.spark.value = max(0, 1 - l.t);
      this.look.fade.value = ramp(1.7, 3.4, l.t);
      snap = 18;
    }
    const k = 1 - Math.exp(-dt * snap);
    this.bend.forEach((b, i) => {
      b[0] += (goal[i][0] - b[0]) * k;
      b[1] += (goal[i][1] - b[1]) * k;
      this.rig.turn(`a${i}`, b[0], b[1], 0);
    });
    m.position.set(l.x, y - under, l.z);
    m.rotation.y = l.yaw;
  }
}

// --- The Titan ----------------------------------------------------------------------------------------
const TREAD: Gait = { length: 5.2, duty: 0.66, lift: 0.75 };
const BODY = ["hy", "hx", "hz", "bow", "twist", "tilt", "head", "nod", "door", "lx", "ly", "lz", "lf", "rx", "ry", "rz", "rf", "kneel"] as const;
class Smelter extends Keeper {
  private legs: Legs;
  private cycles = 0;
  private pose = new Easy(BODY);
  /** Tops of the chimneys on its back, and both hands. */
  readonly stacks = [V(), V()];
  readonly hands = [V(), V()];
  constructor(shelf: Shelf, lamps: Lamps) {
    super(shelf, lamps, "smelter", "#ff7a2c", 120, 34);
    this.legs = new Legs(this.rig, [["L", 0, 0], ["R", 0.5, 0.5]]);
    this.pose.now.kneel = 1;
  }
  protected move(w: World, b: Warden, p: Pose, dt: number, ground: Ground) {
    const { rig, t } = this, m = rig.mesh, at = b.t, speed = hypot(b.vx, b.vz), breath = sin(t * 1.6), long = LONG[b.mood] ?? 3, s = b.side;
    m.position.set(p.x, p.y, p.z);
    m.rotation.y = p.yaw;
    const moving = b.mood === "prowl" ? min(1, speed / 1.5) : 0;
    this.cycles += (speed * dt) / TREAD.length;
    const phase = this.cycles * 2 * PI, sway = sin(phase) * moving;
    // Arms hang; minus is forward and up. L is its left, x to the outside.
    const g: Partial<Record<(typeof BODY)[number], number>> = { hy: breath * 0.04 - abs(cos(phase)) * 0.12 * moving, bow: 0.12 + breath * 0.015, twist: -sway * 0.12, tilt: sway * 0.05, lx: -0.25 + sway * 0.35, lz: 0.22, lf: -0.5, rx: -0.12 - sway * 0.28, rz: 0.2, rf: -0.35, head: 0.05 };
    let snap = 5, stare = 1;
    const roar = (e: number) => {
      Object.assign(g, { bow: mix(g.bow!, -0.3, e), nod: -0.5 * e, lx: mix(g.lx!, -0.6, e), lz: mix(g.lz!, 1.1, e), rx: mix(g.rx!, -0.6, e), rz: mix(g.rz!, 1.1, e), door: max(g.door ?? 0, 0.6 * e) });
      g.twist = sin(t * 7) * 0.05 * e;
    };
    const kneel = (e: number) => Object.assign(g, { kneel: e, hy: mix(g.hy!, -1.55, e), bow: mix(g.bow!, 0.62, e), nod: 0.55 * e, lx: mix(g.lx!, -0.35, e), rx: mix(g.rx!, -0.35, e), lf: mix(g.lf!, -0.35, e), rf: mix(g.rf!, -0.2, e) });
    switch (b.mood) {
      case "asleep":
        kneel(1);
        g.door = 0;
        stare = 0;
        snap = 2;
        break;
      case "wake":
        kneel(1 - ramp(1.2, 3, at));
        roar(pulse(at, 3, 3.4, 4.8, 5.7));
        g.tilt = sin(t * 23) * 0.012 * pulse(at, 0, 0.6, 1.6, 2.6);
        stare = ramp(4, 5, at);
        break;
      case "leave":
        kneel(ramp(2, 5, at));
        stare = 0;
        break;
      case "turn":
        g.hy = -0.4 * pulse(at, 0, 0.6, 1, 1.5);
        roar(pulse(at, 1.2, 1.6, 2.6, 3.2));
        snap = 8;
        break;
      case "swing": {
        const wind = pulse(at, 0, 0.6, 0.86, 1), out = pulse(at, 0.9, 1.05, 1.25, 1.8);
        g.twist = -s * wind * 0.75 + s * out * 0.8;
        g.bow = 0.2 + 0.15 * out;
        g.hz = -0.3 * wind + 0.5 * out;
        // The arm on the side it comes from does the work.
        const arm = s > 0 ? ["r"] : ["l"];
        for (const k of arm as ("l" | "r")[]) {
          g[`${k}x`] = -1.15 * wind - 1.25 * out;
          g[`${k}z`] = 1.15 * wind + 0.35 * out;
          g[`${k}y`] = -0.75 * out + 0.4 * wind;
          g[`${k}f`] = -0.7 * wind - 0.1 * out;
        }
        snap = at > 0.86 && at < 1.2 ? 26 : 9;
        stare = 0.4;
        break;
      }
      case "slam": {
        const up = pulse(at, 0, 0.8, 1.16, 1.32), down = pulse(at, 1.24, 1.36, 1.8, 2.5);
        g.hy = 0.18 * up - 1 * down;
        g.bow = -0.45 * up + 0.85 * down;
        g.hz = -0.4 * up + 0.5 * down;
        g.lx = g.rx = -2.75 * up - 1.15 * down;
        g.lz = g.rz = 0.25 * up + 0.05;
        g.lf = g.rf = -0.5 * up - 0.1 * down;
        snap = at > 1.2 && at < 1.5 ? 30 : 8;
        stare = 0.3;
        break;
      }
      case "steam": {
        const load = pulse(at, 0, 0.6, 0.85, 0.95), out = pulse(at, 0.86, 0.98, 1.4, 1.9);
        g.hy = -0.75 * load + 0.1 * out;
        g.bow = 0.55 * load - 0.3 * out;
        g.lx = g.rx = -0.9 * load - 0.3 * out;
        g.lz = g.rz = 0.2 * load + 1.25 * out;
        g.lf = g.rf = -1.5 * load;
        g.door = 0.8 * out;
        snap = 14;
        stare = 0.3;
        break;
      }
      case "hurl":
      case "rain": {
        const n = b.marks.length, last = n ? b.marks[n - 1].t : 9, load = at < 0.7 ? ramp(0, 0.6, at) : 1 - pulse(last, -0.05, 0.02, 0.1, 0.3), out = pulse(last, -0.05, 0.02, 0.12, 0.34), left = n % 2 === 0;
        g.bow = 0.35 * out - 0.1;
        g.twist = (left ? 1 : -1) * (0.45 * load - 0.6 * out);
        const [a, z, c] = [mix(-0.5, -2.5, load) - out * 0.6, 0.35, -0.7 * load];
        Object.assign(g, left ? { lx: a + out * 1.2, lz: z, lf: c } : { rx: a + out * 1.2, rz: z, rf: c });
        g.door = 0.7;
        snap = 15;
        break;
      }
      case "stunned": {
        const e = ramp(0, 0.4, at) * (1 - ramp(long - 1, long - 0.1, at));
        kneel(e);
        g.bow = mix(0.12, 0.05, e);
        g.door = e * 1.15;
        g.nod = 0.7 * e;
        g.tilt = 0.08 * sin(t * 2.1) * e;
        g.lz = mix(0.22, 0.75, e);
        g.rz = mix(0.2, 0.6, e);
        stare = 0;
        snap = 8;
        break;
      }
      case "dead": {
        kneel(ramp(0.2, 1.4, at));
        const lie = ramp(3.2, 4.6, at);
        g.bow = mix(g.bow!, 1.05, lie);
        g.hy = mix(g.hy!, -2.6, lie);
        g.door = 1.1 * (1 - lie * 0.3);
        g.nod = 0.8;
        g.lx = mix(g.lx!, -1, lie);
        g.rx = mix(g.rx!, -0.9, lie);
        stare = 0;
        snap = 5;
        break;
      }
      default:
    }
    const o = this.pose.to(g, this.ease(snap, dt)), hips = rig.get("hips"), rest = rig.rest.get("hips")!, slope = 0;
    hips.position.set(rest.x + o.hx + sway * 0.16, rest.y + o.hy + (ground(p.x, p.z, p.y) - p.y) * 0.5, rest.z + o.hz);
    hips.quaternion.setFromEuler(new THREE.Euler(o.bow * 0.35 + slope, o.twist * 0.35, o.tilt + this.jolt.x * 0.03, "YXZ"));
    rig.turn("spine", o.bow * 0.35, o.twist * 0.35, -o.tilt * 0.5);
    rig.turn("chest", o.bow * 0.4 + this.jolt.x * 0.05, o.twist * 0.45 + this.twist.x * 0.05, -o.tilt * 0.5);
    const h = w.heroes[b.foe], look = h?.here && stare > 0.1 ? rig.inside({ x: h.x, y: h.y + 1, z: h.z }) : null;
    if (look && o.nod < 0.3) rig.gaze([["head", 1]], look, 0.9, 0.6, this.ease(4 * stare, dt));
    else rig.turn("head", o.nod + o.head, noise(t * 0.4) * 0.15 * (1 - o.kneel), 0, this.ease(8, dt));
    for (const [k, n] of [["L", 1], ["R", -1]] as const) {
      const [x, y, z, f] = n > 0 ? [o.lx, o.ly, o.lz, o.lf] : [o.rx, o.ry, o.rz, o.rf];
      rig.get(`arm${k}`).quaternion.setFromEuler(new THREE.Euler(x, n * y, n * z, "YXZ"));
      rig.turn(`fore${k}`, f, 0, 0);
      rig.turn(`hand${k}`, clamp(-(x + f) * 0.25, -0.4, 0.5), 0, 0);
      rig.turn(`door${k}`, 0, n * o.door * 1.75, 0);
    }
    if (o.kneel < 0.6 && b.mood !== "dead") {
      this.legs.walk(p, b.vx, b.vz, p.yaw, this.cycles, TREAD, 0, (x, z) => ground(x, z, p.y), dt);
      this.legs.stand(1, true);
    } else this.legs.feet.reset();
    if (o.kneel > 0.02) for (const [k, back] of [["L", 0], ["R", 1]] as const) {
      const e = clamp(o.kneel * 1.2);
      rig.turn(`leg${k}`, back ? 0.25 : -1.25, 0, 0, e);
      rig.turn(`shin${k}`, back ? 1.35 : 1.3, 0, 0, e);
      rig.turn(`foot${k}`, back ? -0.2 : -0.05, 0, 0, e);
    }
    // --- Fire ------------------------------------------------------------------------------------------------
    const life = b.engaged ? (b.mood === "dead" ? 1 - ramp(3, 11, at) : b.mood === "wake" ? ramp(1, 3.2, at) : 1) : 0.07 + 0.03 * sin(t * 0.8), beat = 0.85 + 0.15 * sin(t * 4.2);
    this.look.heat.value = b.engaged && b.mood !== "dead" ? b.heat : max(0, this.look.heat.value - dt * 0.12);
    this.look.spark.value = life * (0.7 + b.heat * 0.6 + o.door * 0.6) * beat;
    this.look.fade.value = b.mood === "dead" ? ramp(11, 15.6, at) : 0;
    rig.get("heart").scale.setScalar(1 + 0.08 * sin(t * 8) * o.door);
    m.updateMatrixWorld();
    rig.get("heart").getWorldPosition(this.heart);
    this.heart.addScaledVector(V(sin(p.yaw), 0, cos(p.yaw)), 1.4);
    const chest = rig.get("chest");
    chest.localToWorld(this.stacks[0].set(0.72, 2.35, -1.1));
    chest.localToWorld(this.stacks[1].set(-0.72, 2.75, -1.1));
    rig.get("handL").getWorldPosition(this.hands[0]);
    rig.get("handR").getWorldPosition(this.hands[1]);
    this.glow = life * (0.3 + b.heat * 0.5 + o.door * 0.6) * beat;
  }
}

// --- The King --------------------------------------------------------------------------------------------------
const THIN = ["y", "bow", "twist", "head", "tilt", "lx", "lz", "lf", "rx", "rz", "rf", "wide", "sit"] as const;
class King extends Keeper {
  private pose = new Easy(THIN);
  private folds: Spring[] = Array.from({ length: 8 }, () => new Spring(0, 30, 6));
  /** Whose eyes see it: everybody's, or one of the two. */
  owner = -1;
  readonly hands = [V(), V()];
  constructor(shelf: Shelf, lamps: Lamps) {
    super(shelf, lamps, "king", "#7fdcff", 24, 20);
    this.pose.now.sit = 1;
  }
  shade(w: World, b: Warden, s: Shade, dt: number) {
    this.owner = s.for;
    this.update(w, { ...b, t: s.t, mood: s.gone > 0 ? "dead" : "split", vx: s.t > 2 ? sin(s.yaw) * 1.4 : 0, vz: s.t > 2 ? cos(s.yaw) * 1.4 : 0 }, { x: s.x, y: b.y, z: s.z, yaw: s.yaw, eye: 0 }, dt, () => b.y);
    this.look.fade.value = s.gone > 0 ? ramp(0, 0.8, s.gone) : 1 - ramp(0.1, 0.9, s.t);
    this.glow *= 0.25 * (1 - this.look.fade.value);
  }
  protected move(w: World, b: Warden, p: Pose, dt: number) {
    const { rig, t } = this, m = rig.mesh, at = b.t, long = LONG[b.mood] ?? 3, c = cos(p.yaw), n = sin(p.yaw), ahead = b.vx * n + b.vz * c, side = b.vx * c - b.vz * n;
    const g: Partial<Record<(typeof THIN)[number], number>> = { y: 0.1 + sin(t * 1.1) * 0.07, bow: 0.1 + ahead * 0.03, head: 0.1, tilt: 0.18 * sin(t * 0.5), lx: -0.12 + 0.06 * sin(t * 1.2), lz: 0.16, lf: -0.35, rx: -0.12 + 0.06 * sin(t * 1.2 + 2), rz: 0.16, rf: -0.35, wide: 0.1 };
    let snap = 4, fade = 0, back = 0;
    switch (b.mood) {
      case "asleep":
        Object.assign(g, { sit: 1, bow: 0.16, head: 0.5, tilt: 0.12, lx: -0.55, rx: -0.55, lz: 0.32, rz: 0.32, lf: -0.75, rf: -0.75, y: 0 });
        back = 1;
        break;
      case "leave":
        fade = ramp(3, 6.5, at);
        break;
      case "wake": {
        const e = 1 - ramp(1.4, 2.8, at), call = pulse(at, 2.9, 3.4, 4.7, 5.6);
        Object.assign(g, { sit: e, bow: mix(0.1, 0.2, e) - call * 0.3, head: 0.5 * e - call * 0.45, lx: mix(-0.12, -0.55, e) - call * 0.5, rx: mix(-0.12, -0.55, e) - call * 0.5, lz: 0.2 + call * 0.9, rz: 0.2 + call * 0.9, wide: call });
        back = 1 - ramp(1.6, 3.4, at);
        break;
      }
      case "turn": {
        const call = pulse(at, 1.1, 1.5, 2.6, 3.2), in1 = pulse(at, 0, 0.5, 0.9, 1.3);
        Object.assign(g, { bow: 0.5 * in1 - 0.35 * call, head: 0.5 * in1 - 0.4 * call, lx: -0.9 * in1 - 0.5 * call, rx: -0.9 * in1 - 0.5 * call, lz: 0.1 + 1 * call, rz: 0.1 + 1 * call, lf: -1.4 * in1 - 0.1, rf: -1.4 * in1 - 0.1, wide: call });
        snap = 8;
        break;
      }
      case "sweep": {
        const wind = pulse(at, 0, 0.48, 0.66, 0.8), out = pulse(at, 0.7, 0.84, 1.05, 1.6), k = b.side;
        g.twist = -k * wind * 0.8 + k * out * 0.9;
        g.bow = 0.15 + out * 0.3;
        Object.assign(g, k > 0 ? { rx: -1.3 * wind - 1.35 * out, rz: 1.2 * wind + 0.1, rf: -0.6 * wind } : { lx: -1.3 * wind - 1.35 * out, lz: 1.2 * wind + 0.1, lf: -0.6 * wind });
        snap = at > 0.66 && at < 1 ? 26 : 10;
        break;
      }
      case "roots": {
        const up = pulse(at, 0, 0.7, 0.88, 1.02), down = pulse(at, 0.94, 1.07, 1.8, 2.6);
        Object.assign(g, { y: 0.35 * up - 0.55 * down, bow: -0.2 * up + 0.95 * down, head: -0.3 * up + 0.2 * down, lx: -2.6 * up - 1.3 * down, rx: -2.6 * up - 1.3 * down, lz: 0.4 * up + 0.12, rz: 0.4 * up + 0.12, lf: -0.4 * up, rf: -0.4 * up, wide: down * 0.7 });
        snap = 15;
        break;
      }
      case "rain": {
        const e = pulse(at, 0, 0.6, long - 1.2, long);
        Object.assign(g, { y: 0.1 + 0.5 * e, bow: -0.25 * e, head: -0.5 * e, lx: -0.7 * e, rx: -0.7 * e, lz: 0.2 + 1.7 * e, rz: 0.2 + 1.7 * e, lf: -0.25 - 0.2 * sin(t * 6) * e, rf: -0.25 + 0.2 * sin(t * 6) * e, wide: 0.8 * e });
        snap = 6;
        break;
      }
      case "bind": {
        const in1 = pulse(at, 0, 0.6, 0.8, 0.95), out = pulse(at, 0.85, 1, 1.4, 1.8);
        Object.assign(g, { lx: -1.2 * in1 - 1 * out, rx: -1.2 * in1 - 1 * out, lz: -0.3 * in1 + 1.4 * out, rz: -0.3 * in1 + 1.4 * out, lf: -1.5 * in1, rf: -1.5 * in1, bow: 0.3 * in1 - 0.1 * out, head: 0.2 });
        snap = 13;
        break;
      }
      case "split":
        // Every one of them holds out a hand, and only one is there.
        Object.assign(g, { rx: -1.15 - 0.05 * sin(t * 1.4), rz: 0.05, rf: -0.25, head: 0.25, tilt: 0.3, lx: -0.1 });
        break;
      case "stunned": {
        const e = ramp(0, 0.4, at) * (1 - ramp(long - 1, long - 0.1, at));
        Object.assign(g, { y: 0.1 - 1.15 * e, bow: 0.1 + 0.55 * e, head: 0.1 + 0.6 * e, tilt: 0.2 * sin(t * 2.3) * e, lx: -0.9 * e, rx: -0.4 * e, lz: 0.16 + 0.3 * e, rz: 0.16 + 0.15 * e, lf: -0.2, wide: 0.9 * e });
        snap = 8;
        break;
      }
      case "dead": {
        const e = ramp(0.3, 2, at), up = ramp(3, 9, at);
        Object.assign(g, { y: 0.1 - 1 * e + 1.6 * up, bow: 0.5 * e - 0.6 * up, head: 0.6 * e - 0.8 * up, lx: -0.5 * e, rx: -0.5 * e, lz: 0.16 + 0.9 * up, rz: 0.16 + 0.9 * up, wide: 1 });
        fade = ramp(3.5, 10, at);
        break;
      }
      default:
    }
    const o = this.pose.to(g, this.ease(snap, dt)), hips = rig.get("hips"), rest = rig.rest.get("hips")!;
    m.position.set(p.x - n * 2.7 * back, p.y + 0.65 * o.sit, p.z - c * 2.7 * back);
    m.rotation.y = p.yaw;
    hips.position.set(rest.x, rest.y + o.y - o.sit * 0.75, rest.z);
    hips.quaternion.setFromEuler(new THREE.Euler(o.bow * 0.3 + this.jolt.x * 0.05, o.twist * 0.3, clamp(-side * 0.05, -0.2, 0.2) + this.twist.x * 0.05, "YXZ"));
    rig.turn("spine", o.bow * 0.35, o.twist * 0.3, 0);
    rig.turn("chest", o.bow * 0.35 + 0.015 * sin(t * 1.5), o.twist * 0.4, 0);
    const h = w.heroes[b.foe], look = h?.here && !["asleep", "stunned", "dead", "rain", "wake"].includes(b.mood) ? rig.inside({ x: h.x, y: h.y + 1.4, z: h.z }) : null;
    if (look) rig.gaze([["neck", 0.4], ["head", 0.6]], look, 1, 0.6, this.ease(4, dt), o.tilt);
    else {
      rig.turn("neck", o.head * 0.5, 0, o.tilt * 0.4, this.ease(8, dt));
      rig.turn("head", o.head * 0.5, 0, o.tilt * 0.6, this.ease(8, dt));
    }
    for (const [k, s] of [["L", 1], ["R", -1]] as const) {
      const [x, z, f] = s > 0 ? [o.lx, o.lz, o.lf] : [o.rx, o.rz, o.rf];
      rig.get(`arm${k}`).quaternion.setFromEuler(new THREE.Euler(x, 0, s * z, "YXZ"));
      rig.turn(`fore${k}`, f, 0, 0);
      rig.turn(`hand${k}`, 0.15 + 0.1 * sin(t * 1.9 + s), 0, s * 0.1 * sin(t * 1.3));
      rig.get(`hand${k}`).getWorldPosition(this.hands[s > 0 ? 0 : 1]);
    }
    this.folds.forEach((d, i) => {
      const a = (i / 8) * PI * 2 + 0.3, fx = cos(a), fz = -sin(a), push = -(ahead * fz + side * fx) * 0.09 + o.wide * 0.28;
      d.to(push + sin(t * 1.2 + i * 1.7) * 0.05, dt);
      const front = max(0, fz) * o.sit * 1.1, q = d.x - front * 0.2;
      rig.turn(`s${i}a`, -q * fz - front, 0, q * fx);
      rig.turn(`s${i}b`, -(q * 0.8 + sin(t * 1.7 + i) * 0.05) * fz + front * 1.2, 0, (q * 0.8 + cos(t * 1.5 + i) * 0.05) * fx);
    });
    this.look.fade.value = fade;
    this.look.spark.value = b.mood === "stunned" ? 0.35 + 0.25 * sin(t * 13) : b.mood === "asleep" ? 0.25 + 0.1 * sin(t * 0.9) : 1 + 0.2 * sin(t * 2.4);
    m.updateMatrixWorld();
    rig.get("head").getWorldPosition(this.heart);
    this.heart.y += 0.5;
    this.glow = (b.mood === "asleep" ? 0.3 : 1) * (1 - fade) * min(1, this.look.spark.value);
    void atan2;
  }
}

// --- The Leviathan ------------------------------------------------------------------------------------------------
const LINKS = 13, STEP = 1.9, AXIS = 1.25, REST = Array.from({ length: LINKS + 1 }, (_, i) => (i ? STEP : 0.9));
const UP = V(0, 1, 0);
class Serpent extends Keeper {
  /** Where the head went, newest first; and where each joint of the back is. */
  private trail: THREE.Vector3[] = [];
  private joints = Array.from({ length: LINKS + 2 }, () => V());
  private nose = V(0, 0, 1);
  private pose = new Easy(["jaw", "nod", "tilt", "fold", "flap"] as const);
  readonly maw = V();
  constructor(shelf: Shelf, lamps: Lamps) {
    super(shelf, lamps, "leviathan", "#a8fff0", 90, 40);
  }
  /** A line of points, walked from its first one: the joint at `s` metres. */
  private along(line: THREE.Vector3[], out: THREE.Vector3[]) {
    let i = 1, s = 0, want = 0;
    out[0].copy(line[0]);
    for (let j = 1; j < out.length; j++) {
      want += REST[j - 1];
      while (i < line.length && s + line[i].distanceTo(line[i - 1]) < want) {
        s += line[i].distanceTo(line[i - 1]);
        i++;
      }
      if (i < line.length) out[j].lerpVectors(line[i - 1], line[i], (want - s) / max(1e-4, line[i].distanceTo(line[i - 1])));
      // Past the end, it goes on the way it went.
      else out[j].copy(out[j - 1]).addScaledVector(V().subVectors(line[line.length - 1], line[max(0, line.length - 4)]).normalize(), REST[j - 1]);
    }
  }
  private curve(points: THREE.Vector3[]) {
    return new THREE.CatmullRomCurve3(points, false, "centripetal").getPoints(44);
  }
  protected move(w: World, b: Warden, p: Pose, dt: number) {
    const { rig, t } = this, at = b.t, long = LONG[b.mood] ?? 3, home = homeOf(w, "leviathan"), deck = home.level, head = V(p.x, p.y + AXIS, p.z), front = V(sin(p.yaw), 0, cos(p.yaw));
    // --- Where it looks ---------------------------------------------------------------------------------------------
    const nose = front.clone(), g: Partial<Record<keyof typeof this.pose.now, number>> = { jaw: 0.08 + 0.04 * sin(t * 0.9), flap: 0.3 };
    let snap = 6, line: THREE.Vector3[] | null = null, wild = 0.35;
    switch (b.mood) {
      case "wake":
      case "leave":
        nose.set(0.12 * sin(t * 0.8), 1, 0.12 * cos(t * 0.8)).normalize();
        if (b.mood === "wake") {
          const e = ramp(3, 5, at);
          nose.lerp(front, e * 0.8).normalize();
          g.jaw = 0.9 * pulse(at, 3, 3.4, 4.8, 5.6);
        }
        g.flap = 0.8;
        break;
      case "turn":
        g.jaw = 1 * pulse(at, 1.3, 1.6, 2.6, 3.2);
        nose.y = 0.6 * pulse(at, 0.8, 1.4, 2.4, 3.2);
        break;
      case "leap": {
        const k = (at - LEAP.warn) / LEAP.air;
        if (k > 0 && b.marks[0]) {
          // Along the arc it flies.
          const m = b.marks[0];
          nose.set(home.x - m.x, cos(min(1, k) * PI) * PI * 15 - 4, home.z - m.z).normalize();
          g.jaw = 0.75 * pulse(k, 0.05, 0.3, 0.6, 0.85);
          g.flap = 1.5 * pulse(k, 0, 0.2, 0.7, 1);
        } else nose.y = 0.5;
        snap = 9;
        wild = 0.7;
        break;
      }
      case "bite": {
        const m = b.marks[0], down = ramp(1.5, 1.8, at), back = ramp(3.7, 4.6, at);
        if (m && back < 1) {
          nose.set(m.x - p.x, deck + 0.8 - head.y, m.z - p.z);
          if (nose.lengthSq() < 9) nose.set(sin(b.aim) * -1, -0.7, cos(b.aim) * -1);
          nose.normalize();
          const out = V(home.x + sin(b.aim) * 41, w.land.waterAt(home.z) - 12, home.z + cos(b.aim) * 41), away = V(sin(b.aim), 0, cos(b.aim));
          line = this.curve([head, head.clone().addScaledVector(nose, -2.6).add(V(0, 0.5, 0)), head.clone().lerp(out, 0.42).setY(max(head.y, deck) + 6.5 - 2 * down), out.clone().addScaledVector(away, 1).setY(deck + 0.5), out, out.clone().setY(out.y - 14)]);
        }
        g.jaw = ramp(0.7, 1.35, at) * 1.05 * (1 - ramp(1.82, 1.9, at)) + 0.12 * pulse(at, 2.2, 2.4, 3, 3.4) * abs(sin(t * 7));
        g.nod = -0.2 * pulse(at, 0.3, 0.9, 1.4, 1.55);
        snap = at > 1.4 && at < 2 ? 26 : 7;
        break;
      }
      case "held": {
        nose.set(front.x, 0.35 + 0.5 * sin(t * 3.1), front.z).normalize();
        line = this.curve([head, head.clone().addScaledVector(nose, -3), V(mix(head.x, home.x, 0.6), deck + 5.2, mix(head.z, home.z, 0.6)), V(home.x, deck - 0.5, home.z), V(home.x, deck - 8, home.z), V(home.x, deck - 22, home.z)]);
        g.jaw = 0.55 + 0.4 * sin(t * 5.3);
        g.tilt = 0.5 * sin(t * 2.7);
        g.flap = 1.3;
        snap = 8;
        wild = 0.9;
        break;
      }
      case "stunned":
      case "dead": {
        // Laid across the planks, then over the rim and down.
        const a = b.aim, on = (d: number, y: number) => V(home.x + sin(a) * d, deck + y, home.z + cos(a) * d), far = hypot(p.x - home.x, p.z - home.z), e = b.mood === "dead" ? 0 : pulse(at, long - 1.6, long - 0.9, long, long + 1), breath = sin(t * 2.1) * 0.06;
        nose.set(sin(a), -0.02 + e * 0.5, cos(a)).normalize();
        line = this.curve([head, on(max(12, far - 4), AXIS + breath + e), on(max(11, far * 0.62), AXIS - breath), on(DECK.hole - 0.8, AXIS - 0.35), on(DECK.hole - 3.6, -2.2), on(DECK.hole - 4.4, -9), on(DECK.hole - 4.6, -26)]);
        g.jaw = b.mood === "dead" ? 0.35 * ramp(0, 1, at) : 0.28 + 0.16 * sin(t * 2.1) + e * 0.6;
        g.tilt = 0.24 * (1 - e) + (b.mood === "dead" ? 0.12 : 0);
        g.nod = 0.06;
        g.flap = b.mood === "dead" ? 0 : 0.22;
        g.fold = 0.7;
        snap = 7;
        wild = 0.05;
        break;
      }
      case "siphon":
        nose.y = -0.35;
        nose.normalize();
        g.jaw = 0.9 * pulse(at, 0.3, 1, 5, 5.4);
        break;
      case "rain":
        g.nod = -0.2;
        break;
      case "surge":
        g.flap = 1.6;
        break;
      default:
        nose.y = clamp(b.vy * 0.03, -0.4, 0.4);
    }
    this.nose.lerp(nose, this.ease(b.mood === "bite" && at > 1.4 && at < 2 ? 22 : 6, dt)).normalize();
    // --- The line of its back --------------------------------------------------------------------------------------------
    const { trail, joints } = this;
    if (!trail.length || trail[0].distanceTo(head) > 12) {
      trail.length = 0;
      for (let i = 0; i < 30; i++) trail.push(head.clone().add(b.mood === "wake" || b.mood === "asleep" ? V(0, -i, 0) : front.clone().multiplyScalar(-i)));
      this.along(trail, joints);
    }
    if (trail[0].distanceTo(head) > 0.35) {
      trail.unshift(head.clone());
      if (trail.length > 140) trail.length = 140;
    }
    const goal = joints.map((j) => j.clone());
    this.along(line ?? [head, ...trail], goal);
    const near = line ? this.ease(9, dt) : this.ease(14, dt);
    joints[0].copy(head);
    for (let i = 1; i < joints.length; i++) {
      joints[i].lerp(goal[i], near);
      // Bones do not stretch, and do not break.
      const d = V().subVectors(joints[i], joints[i - 1]).normalize();
      if (i > 1) {
        const last = V().subVectors(joints[i - 1], joints[i - 2]).normalize(), a = last.angleTo(d), most = 0.62;
        if (a > most) d.lerpVectors(last, d, most / a).normalize();
      }
      joints[i].copy(joints[i - 1]).addScaledVector(d, REST[i - 1]);
    }
    if (line) {
      // What it does now is where it will come from.
      trail.length = 0;
      joints.forEach((j) => trail.push(j.clone()));
    }
    // --- Bones, in the axes of the world -------------------------------------------------------------------------------------
    const m = rig.mesh, o = this.pose.to(g, this.ease(snap, dt)), basis = new THREE.Matrix4(), up = V(), q = new THREE.Quaternion(), before = new THREE.Quaternion();
    m.position.set(p.x, p.y, p.z);
    m.rotation.set(0, 0, 0);
    const lay = (name: string, dir: THREE.Vector3, roll: number, sway: number) => {
      up.addScaledVector(dir, -up.dot(dir));
      if (up.lengthSq() < 1e-4) up.set(1, 0, 0).addScaledVector(dir, -dir.x);
      up.normalize();
      const side = V().crossVectors(up, dir);
      basis.makeBasis(side, up, dir);
      q.setFromRotationMatrix(basis).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(sway * 0.3, sway, roll)));
      rig.get(name).quaternion.copy(before.clone().invert().multiply(q));
      before.copy(q);
      // The back turns upright again little by little.
      up.lerp(UP, 0.16);
    };
    up.copy(UP);
    lay("head", this.nose, o.tilt + this.twist.x * 0.06, this.jolt.x * 0.05);
    for (let i = 0; i < LINKS; i++) lay(`s${i}`, V().subVectors(joints[i + 1], joints[i + 2] ?? joints[i + 1]).normalize(), 0.05 * sin(t * 1.1 - i * 0.5) + o.tilt * 0.3 * (1 - i / LINKS), sin(t * 1.9 - i * 0.62) * 0.1 * wild * min(1, 0.3 + i * 0.12));
    rig.turn("jaw", o.jaw * 0.62, 0, 0);
    rig.get("head").rotateX(o.nod);
    for (const [k, late, big] of [["a", 0, 1], ["b", 1.1, 0.8]] as const) for (const [n, s] of [["L", 1], ["R", -1]] as const) {
      const f = sin(t * (1.6 + o.flap * 1.4) - late);
      rig.turn(`v${k}${n}`, 0.12 * cos(t * 1.7 - late), -s * o.fold * 0.7, s * (f * 0.42 * o.flap * big - o.fold * 0.06), this.ease(9, dt));
      rig.turn(`w${k}${n}`, 0, -s * o.fold * 0.4, s * (sin(t * (1.6 + o.flap * 1.4) - late - 0.9) * 0.5 * o.flap * big + (1 - o.fold) * 0.1), this.ease(9, dt));
    }
    // --- The lighthouse --------------------------------------------------------------------------------------------------------
    const life = b.mood === "dead" ? 1 - ramp(2, 7, at) : b.mood === "asleep" ? 0.25 + 0.1 * sin(t * 0.7) : b.mood === "stunned" ? 0.4 + 0.35 * (sin(t * 17) > 0.3 ? 1 : 0) : 0.85 + 0.35 * max(0, sin(t * 1.15)) ** 6 + (b.mood === "bite" ? 0.9 * pulse(at, 0.6, 1.1, 1.6, 2.2) : 0);
    this.look.spark.value = life;
    this.look.fade.value = b.mood === "dead" ? ramp(11, 15.6, at) : 0;
    m.updateMatrixWorld();
    const crown = rig.get("head");
    crown.localToWorld(this.heart.set(0, 1.9, 2.6));
    crown.localToWorld(this.maw.set(0, -0.3, 3.6));
    this.glow = life * (1 - this.look.fade.value) * (b.engaged || b.y > w.land.waterAt(home.z) - 3 ? 1 : 0.4);
  }
}

// --- The Colossus -----------------------------------------------------------------------------------------------------
const PLOD: Gait = { length: 4.9, duty: 0.7, lift: 0.7 };
const FROST = ["hy", "hz", "bow", "twist", "tilt", "nod", "door", "jaw", "lx", "ly", "lz", "lf", "rx", "ry", "rz", "rf", "limp"] as const;
class Glacier extends Keeper {
  private legs: Legs;
  private cycles = 0;
  private fan = 0;
  private pose = new Easy(FROST);
  readonly maw = V();
  readonly hands = [V(), V()];
  constructor(shelf: Shelf, lamps: Lamps) {
    super(shelf, lamps, "colosse", "#bfeaff", 90, 30);
    this.legs = new Legs(this.rig, [["L", 0, 0], ["R", 0.5, 0.5]]);
  }
  protected move(w: World, b: Warden, p: Pose, dt: number, ground: Ground) {
    const { rig, t } = this, m = rig.mesh, at = b.t, speed = hypot(b.vx, b.vz), long = LONG[b.mood] ?? 3, s = b.side, breath = sin(t * 1.15), moving = b.mood === "prowl" ? min(1, speed / 1.4) : 0;
    m.position.set(p.x, p.y, p.z);
    m.rotation.set(0, p.yaw, 0);
    this.cycles += (speed * dt) / PLOD.length;
    const phase = this.cycles * 2 * PI, sway = sin(phase) * moving, rush = moving * clamp((speed - 2.6) / 1.5);
    // It leans on its fists as much as on its feet.
    const g: Partial<Record<(typeof FROST)[number], number>> = {
      hy: breath * 0.05 - abs(cos(phase)) * 0.16 * moving, bow: 0.2 + breath * 0.02 + rush * 0.22, twist: -sway * 0.16, tilt: sway * 0.075,
      lx: -0.3 + sway * 0.45, lz: 0.16, lf: -0.42, rx: -0.3 - sway * 0.45, rz: 0.16, rf: -0.42, jaw: 0.05 + breath * 0.03,
    };
    let snap = 5, stare = 1;
    const roar = (e: number) => {
      Object.assign(g, { bow: mix(g.bow!, -0.28, e), nod: -0.5 * e, jaw: e, lx: mix(g.lx!, -0.5, e), rx: mix(g.rx!, -0.5, e), lz: mix(g.lz!, 1.05, e), rz: mix(g.rz!, 1.05, e) });
      g.twist = sin(t * 6.5) * 0.05 * e;
    };
    const both = (up: number, down: number, arm = 1) => {
      g.hy = 0.22 * up - 0.95 * down;
      g.bow = -0.4 * up + 0.92 * down;
      g.hz = -0.4 * up + 0.55 * down;
      g.lx = g.rx = -2.8 * up * arm - 1.3 * down;
      g.lz = g.rz = 0.22 * up + 0.05;
      g.lf = g.rf = -0.5 * up - 0.08 * down;
    };
    switch (b.mood) {
      case "asleep":
        Object.assign(g, { bow: 0.5, nod: 0.5, lx: -0.2, rx: -0.2, lf: -0.2, rf: -0.2 });
        stare = 0;
        break;
      case "wake":
        // Both fists on the edge of the hole it makes, then the rest.
        Object.assign(g, { bow: 0.55 * (1 - ramp(2.6, 3.4, at)), lx: mix(-2.2, -0.3, ramp(2.4, 3.2, at)), rx: mix(-2.2, -0.3, ramp(2.4, 3.2, at)), lz: 0.5, rz: 0.5 });
        roar(pulse(at, 3.1, 3.5, 4.9, 5.7));
        stare = ramp(4, 5, at);
        break;
      case "leave":
        g.bow = 0.6 * ramp(1, 4, at);
        stare = 0;
        break;
      case "turn":
        g.hy = -0.4 * pulse(at, 0, 0.6, 1, 1.5);
        roar(pulse(at, 1.2, 1.6, 2.6, 3.2));
        snap = 8;
        break;
      case "crush":
        both(pulse(at, 0, 0.7, 1.06, 1.18), pulse(at, 1.14, 1.24, 1.7, 2.3));
        snap = at > 1.1 && at < 1.4 ? 32 : 8;
        stare = 0.2;
        break;
      case "slam":
        both(pulse(at, 0, 0.8, 1.16, 1.28), pulse(at, 1.24, 1.34, 1.8, 2.5));
        snap = at > 1.2 && at < 1.5 ? 32 : 7.5;
        stare = 0.3;
        break;
      case "sweep": {
        const wind = pulse(at, 0, 0.55, 0.84, 0.94), out = pulse(at, 0.86, 1, 1.15, 1.7), k = s > 0 ? "r" : "l";
        g.twist = -s * wind * 0.8 + s * out * 0.85;
        g.bow = 0.3 + 0.2 * out;
        g.hy = -0.25 * (wind + out);
        g[`${k}x`] = -1 * wind - 1.2 * out;
        g[`${k}z`] = 1.2 * wind + 0.45 * out;
        g[`${k}y`] = 0.4 * wind - 0.85 * out;
        g[`${k}f`] = -0.6 * wind - 0.08 * out;
        snap = at > 0.82 && at < 1.15 ? 28 : 9;
        stare = 0.4;
        break;
      }
      case "roots": {
        // One foot, and the lake answers in a line.
        const up = pulse(at, 0, 0.7, 0.98, 1.1), down = pulse(at, 1.04, 1.14, 1.6, 2.3);
        g.hy = 0.1 * up - 0.6 * down;
        g.tilt = -0.16 * up;
        g.bow = 0.5 * down;
        g.rx = -2.2 * up - 1.1 * down;
        g.rf = -0.7 * up;
        g.lz = 0.6 * up;
        g.jaw = 0.5 * down;
        snap = at > 1 && at < 1.3 ? 30 : 8;
        break;
      }
      case "hurl": {
        const n = b.marks.length, last = n ? b.marks[n - 1].t : 9, load = at < 0.7 ? ramp(0, 0.6, at) : 1 - pulse(last, -0.05, 0.02, 0.1, 0.32), out = pulse(last, -0.05, 0.02, 0.12, 0.34), left = n % 2 === 0;
        g.bow = 0.4 * out - 0.12;
        g.twist = (left ? 1 : -1) * (0.45 * load - 0.6 * out);
        const x = mix(-0.4, -2.6, load) + out * 1.1;
        Object.assign(g, left ? { lx: x, lz: 0.35, lf: -0.7 * load } : { rx: x, rz: 0.35, rf: -0.7 * load });
        snap = 15;
        break;
      }
      case "breath": {
        const load = pulse(at, 0, 0.6, 0.9, 1.05), out = pulse(at, 0.95, 1.15, 3.1, 3.5);
        g.bow = -0.32 * load + 0.42 * out;
        g.nod = -0.4 * load + 0.12 * out;
        g.jaw = 0.35 * load + 1.1 * out;
        g.lz = g.rz = 0.35 + 0.35 * out;
        g.lx = g.rx = -0.1 - 0.5 * out;
        g.twist = 0.03 * sin(t * 21) * out;
        snap = 10;
        break;
      }
      case "blizzard":
        roar(pulse(at, 0.4, 0.9, 1.8, 2.2));
        g.lx = g.rx = -2.4 * pulse(at, 0.3, 0.9, 1.7, 2.2);
        break;
      case "stunned": {
        // Up to the ribs: it holds on to the edge with both arms, and what it hides is at the height of a blade.
        const e = ramp(0, 0.5, at) * (1 - ramp(long - 1.1, long - 0.2, at)), pull = ramp(long - 1.6, long - 0.7, at);
        Object.assign(g, { bow: mix(0.2, 0.3 + 0.05 * sin(t * 2.3), e), lx: mix(-0.3, -1.05, e) - 0.5 * pull, rx: mix(-0.3, -1.05, e) - 0.5 * pull, lz: mix(0.16, 0.55, e), rz: mix(0.16, 0.55, e), lf: -0.35 * e, rf: -0.35 * e, door: 1.05 * e, nod: 0.45 * e - 0.6 * pull, tilt: 0.05 * sin(t * 1.9) * e, limp: e });
        stare = 0;
        snap = 8;
        break;
      }
      case "dead": {
        const e = ramp(0.2, 2, at), lie = ramp(2.6, 4.2, at);
        Object.assign(g, { bow: 0.5 * e + 0.55 * lie, hy: -1.5 * e - 0.9 * lie, door: 1.2 * e, nod: 0.5 * e, lx: -0.6 * e - 0.5 * lie, rx: -0.6 * e - 0.4 * lie, lz: 0.5 * e, rz: 0.45 * e, limp: e });
        stare = 0;
        break;
      }
      default:
    }
    const o = this.pose.to(g, this.ease(snap, dt)), hips = rig.get("hips"), rest = rig.rest.get("hips")!;
    hips.position.set(rest.x + sway * 0.2, rest.y + o.hy + (ground(p.x, p.z, p.y) - p.y) * (b.mood === "prowl" ? 0.5 : 0), rest.z + o.hz);
    hips.quaternion.setFromEuler(new THREE.Euler(o.bow * 0.35, o.twist * 0.35, o.tilt + this.jolt.x * 0.025, "YXZ"));
    rig.turn("spine", o.bow * 0.35, o.twist * 0.35, -o.tilt * 0.5);
    rig.turn("chest", o.bow * 0.4 + this.jolt.x * 0.04, o.twist * 0.45 + this.twist.x * 0.045, -o.tilt * 0.5);
    const h = w.heroes[b.foe], look = h?.here && stare > 0.1 ? rig.inside({ x: h.x, y: h.y + 1, z: h.z }) : null;
    if (look && abs(o.nod) < 0.2) rig.gaze([["head", 1]], look, 0.8, 0.6, this.ease(3.4 * stare, dt));
    else rig.turn("head", o.nod, noise(t * 0.35) * 0.12, 0, this.ease(8, dt));
    rig.turn("jaw", o.jaw * 0.45, 0, 0);
    for (const [k, n] of [["L", 1], ["R", -1]] as const) {
      const [x, y, z, f] = n > 0 ? [o.lx, o.ly, o.lz, o.lf] : [o.rx, o.ry, o.rz, o.rf];
      rig.get(`arm${k}`).quaternion.setFromEuler(new THREE.Euler(x - o.bow * 0.7, n * y, n * z, "YXZ"));
      rig.turn(`fore${k}`, f, 0, 0);
      rig.turn(`hand${k}`, clamp(-(x + f) * 0.22, -0.4, 0.5), 0, 0);
      rig.turn(`door${k}`, 0, n * o.door * 1.5, 0);
      rig.get(`hand${k}`).getWorldPosition(this.hands[n > 0 ? 0 : 1]);
    }
    const swim = o.limp;
    if (swim < 0.5 && b.engaged && b.mood !== "wake") {
      this.legs.walk(p, b.vx, b.vz, p.yaw, this.cycles, PLOD, 0, (x, z) => ground(x, z, p.y), dt);
      this.legs.stand(1, true);
      // The foot that calls the ice.
      if (b.mood === "roots") {
        const e = pulse(at, 0.1, 0.7, 0.98, 1.1);
        rig.get("legL").rotateX(-e * 0.9);
        rig.get("shinL").rotateX(e * 0.9);
      }
    } else {
      this.legs.feet.reset();
      for (const k of ["legL", "shinL", "footL", "legR", "shinR", "footR"]) rig.turn(k, 0, 0, 0, this.ease(6, dt));
    }
    if (swim > 0.02) for (const [k, n] of [["L", 1], ["R", -1]] as const) {
      const e = clamp(swim * 1.2), d = b.mood === "dead";
      rig.turn(`leg${k}`, d ? (n > 0 ? -1.2 : 0.2) : -0.35 + 0.3 * sin(t * 2.6 + n * 1.4), 0, 0, e);
      rig.turn(`shin${k}`, d ? 1.4 : 0.55 + 0.25 * sin(t * 2.6 + n), 0, 0, e);
      rig.turn(`foot${k}`, d ? -0.1 : 0.4, 0, 0, e);
    }
    // --- The core ----------------------------------------------------------------------------------------------------------
    const life = b.mood === "dead" ? 1 - ramp(3, 10, at) : b.mood === "asleep" ? 0.12 : b.mood === "wake" ? ramp(1.4, 3.4, at) : 1, storm = b.tide;
    this.fan += dt * (1.4 + storm * 9 + (b.mood === "breath" ? 14 : 0)) * life;
    rig.get("fan").quaternion.setFromEuler(new THREE.Euler(0, 0, this.fan));
    rig.get("heart").quaternion.setFromEuler(new THREE.Euler(0.2 * sin(t * 0.9), t * (0.7 + o.door * 2.2), 0));
    rig.get("heart").scale.setScalar(1 + 0.05 * sin(t * 3) + o.door * 0.12);
    this.look.spark.value = life * (0.75 + storm * 0.5 + o.door * 0.7 + 0.12 * sin(t * 2.1));
    this.look.fade.value = b.mood === "dead" ? ramp(11, 15.6, at) : 0;
    m.updateMatrixWorld();
    rig.get("heart").getWorldPosition(this.heart);
    this.heart.addScaledVector(V(sin(p.yaw), 0, cos(p.yaw)), 1.5);
    rig.get("head").localToWorld(this.maw.set(0, 0.05, 0.9));
    this.glow = life * (0.35 + o.door * 0.8 + storm * 0.25) * (1 - this.look.fade.value);
  }
}

export class Keepers {
  readonly group = new THREE.Group();
  mother: Mother | null = null;
  titan: Smelter | null = null;
  king: King | null = null;
  leviathan: Serpent | null = null;
  colosse: Glacier | null = null;
  readonly shades = new Map<Shade, King>();
  private spare: King[] = [];
  private world: World;
  private shelf: Shelf;
  private lamps: Lamps;
  private traces: Traces;
  constructor(world: World, shelf: Shelf, lamps: Lamps, traces: Traces) {
    this.world = world;
    this.shelf = shelf;
    this.lamps = lamps;
    this.traces = traces;
  }
  of(k: WardenKind): Keeper | null {
    return this[k];
  }
  /** Where what it throws, or breathes, comes from. */
  mouth(k: "leviathan" | "colosse", i = -1): THREE.Vector3 | null {
    if (k === "colosse" && i >= 0) return this.colosse?.hands[i % 2] ?? null;
    return this[k]?.maw ?? null;
  }
  struck(x: number, z: number, power: number): boolean {
    const w = this.world;
    for (const k of WARDEN_KINDS) {
      const b = w.wardens[k];
      if (!b.engaged || hypot(b.x - x, b.z - z) > WARDENS[k].radius + 3.5) continue;
      this.of(k)?.struck(power);
      return true;
    }
    return false;
  }
  update(dt: number, ground: Ground) {
    const w = this.world, seen = w.heroes.filter((h) => h?.here);
    for (const k of WARDEN_KINDS) {
      const b = w.wardens[k], home = homeOf(w, k), close = seen.some((h) => hypot(h.x - home.x, h.z - home.z) < 170), there = close && (b.engaged || b.mood !== "dead");
      let o = this.of(k);
      if (!o && there) {
        if (k === "mother") {
          this.mother = new Mother(this.shelf, this.lamps);
          this.group.add(this.mother.group);
        } else if (k === "titan") this.group.add((this.titan = new Smelter(this.shelf, this.lamps)).rig.mesh);
        else if (k === "king") this.group.add((this.king = new King(this.shelf, this.lamps)).rig.mesh);
        else if (k === "leviathan") this.group.add((this.leviathan = new Serpent(this.shelf, this.lamps)).rig.mesh);
        else this.group.add((this.colosse = new Glacier(this.shelf, this.lamps)).rig.mesh);
        o = this.of(k);
      }
      if (!o) continue;
      const many = k === "king" && b.shades.length > 0;
      o.rig.mesh.visible = there && !many;
      if (!there) {
        o.dark();
        continue;
      }
      const p = b.engaged ? this.traces.of(b) : { x: b.x, y: b.y, z: b.z, yaw: b.yaw, eye: 0 };
      o.update(w, b, p, dt, ground);
      if (many) o.dark();
    }
    const king = w.wardens.king;
    for (const s of king.shades) {
      let o = this.shades.get(s);
      if (!o) {
        this.shades.set(s, (o = this.spare.pop() ?? new King(this.shelf, this.lamps)));
        this.group.add(o.rig.mesh);
      }
      o.shade(w, king, s, dt);
    }
    for (const [s, o] of this.shades) if (!king.shades.includes(s)) {
      o.rig.mesh.removeFromParent();
      o.dark();
      this.shades.delete(s);
      this.spare.push(o);
    }
  }
  /** Some kings are only there for one of the two. */
  show(id: number) {
    for (const o of this.shades.values()) o.rig.mesh.visible = o.owner === -1 || o.owner === id;
  }
  dispose() {
    [this.mother, this.titan, this.king, this.leviathan, this.colosse, ...this.shades.values(), ...this.spare].forEach((o) => o?.dispose(this.lamps));
  }
}
