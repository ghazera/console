// The creatures. Four, six or no legs, but one idea: the body says what it is about
// to do before it does it.
import * as THREE from "three";
import { clamp, mix, noise, pulse, ramp, Rig, Spring, type Gait } from "../../common/motion";
import { CREATURES, type Species } from "../data/creatures";
import type { Beast, World } from "../sim/state";
import { Legs } from "./limbs";
import { costume, matter, type Costume } from "./matter";
import { shades, type Shelf } from "./shelf";
import type { Pose } from "./traces";

const { sin, cos, PI, hypot, max, min, abs, atan2 } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
interface Build {
  walk: Gait;
  run: Gait;
  /** Metres between front and back feet. */
  long: number;
  /** How low it lies to sleep. */
  low: number;
  /** Head down to the grass. */
  bow: number;
  wag: number;
  bounce: number;
}
const BUILDS: Partial<Record<Species, Build>> = {
  ramelin: { walk: { length: 1.15, duty: 0.64, lift: 0.1 }, run: { length: 3.4, duty: 0.32, lift: 0.26 }, long: 0.72, low: 0.62, bow: 1.35, wag: 0.3, bounce: 0.14 },
  ferlou: { walk: { length: 1.05, duty: 0.62, lift: 0.09 }, run: { length: 2.8, duty: 0.34, lift: 0.2 }, long: 0.76, low: 0.5, bow: 0.9, wag: 0.5, bounce: 0.1 },
  boutoir: { walk: { length: 0.95, duty: 0.66, lift: 0.07 }, run: { length: 2.5, duty: 0.4, lift: 0.16 }, long: 0.9, low: 0.45, bow: 0.55, wag: 0.4, bounce: 0.08 },
  gobeur: { walk: { length: 0.8, duty: 0.66, lift: 0.09 }, run: { length: 2.1, duty: 0.4, lift: 0.2 }, long: 0.84, low: 0.36, bow: 0.3, wag: 0.2, bounce: 0.13 },
  braisier: { walk: { length: 1.4, duty: 0.64, lift: 0.1 }, run: { length: 4.2, duty: 0.33, lift: 0.26 }, long: 1.04, low: 0.46, bow: 0.95, wag: 0.45, bounce: 0.13 },
  lanterne: { walk: { length: 1.35, duty: 0.64, lift: 0.12 }, run: { length: 4.2, duty: 0.31, lift: 0.32 }, long: 0.9, low: 0.62, bow: 1.3, wag: 0.25, bounce: 0.17 },
  grandlaine: { walk: { length: 1.7, duty: 0.68, lift: 0.13 }, run: { length: 4.4, duty: 0.38, lift: 0.3 }, long: 1.24, low: 0.7, bow: 0.8, wag: 0.3, bounce: 0.12 },
  blanchard: { walk: { length: 1.25, duty: 0.62, lift: 0.1 }, run: { length: 3.5, duty: 0.32, lift: 0.24 }, long: 0.86, low: 0.6, bow: 1, wag: 0.4, bounce: 0.13 },
};
/** Real light, for those that give some: colour, power, reach, height and place ahead, in shares of the body. */
export const GLOWS: Partial<Record<Species, [color: string, power: number, reach: number, up: number, ahead: number]>> = {
  braisier: ["#ff7a30", 7, 11, 1.1, 0.2], fondeur: ["#ff8436", 11, 13, 0.62, 0.9], vigie: ["#ffd9a0", 8, 12, 0.3, 1.5], escarbille: ["#ff8a3a", 1.2, 5, 0.5, 0], convoyeur: ["#ff8436", 5, 9, 0.4, 0.8],
  lanterne: ["#8ff2ff", 13, 15, 1.15, 0.9], ombelle: ["#c59bff", 4, 9, 0.5, 0], chuchoteur: ["#7fd8c8", 1.6, 6, 0.8, 0.4], ramelin: ["#7df0e0", 2.4, 7, 1.15, 0.5],
  raie: ["#8ff0de", 3, 9, 0.6, 0], corne: ["#ffd9a0", 6, 11, 0, 1.4], scaphandre: ["#8ff0de", 1.8, 6, 0.9, 0.6], grandlaine: ["#ff9a4a", 5, 9, 0.75, 1.2], frigoriste: ["#ffa860", 9, 13, 1, 1.1],
};
export type Ground = (x: number, z: number, y: number) => number;
export abstract class Body {
  readonly rig: Rig;
  readonly look: Costume;
  readonly beast: Beast;
  protected t = Math.random() * 90;
  protected fallen = 0;
  protected jolt = new Spring(0, 170, 13);
  protected twist = new Spring(0, 170, 13);
  protected yawWas: number;
  protected rate = 0;
  constructor(beast: Beast, shelf: Shelf) {
    this.beast = beast;
    this.look = costume();
    this.rig = new Rig(shelf.model(beast.kind), shelf.shape(beast.kind), matter("body", { look: this.look }));
    this.rig.mesh.scale.setScalar(0.55 + 0.45 * beast.age);
    this.yawWas = beast.yaw;
    shades(this.rig.mesh, false);
  }
  struck(from: number, power: number) {
    const a = from - this.beast.yaw;
    this.jolt.v -= cos(a) * 6 * power;
    this.twist.v += sin(a) * 6 * power;
    this.look.sore.value = 1;
  }
  protected ease(k: number, dt: number) {
    return 1 - Math.exp(-dt * k);
  }
  /** Progress of a blow: 0..1 while it is readied, 1..2 while it lands, 2..3 after. */
  protected blow(): { at: number; move: number } | null {
    const a = this.beast.act;
    if (!a) return null;
    const m = CREATURES[this.beast.kind].moves[a.move];
    if (!m) return null;
    return { move: a.move, at: a.t < m.windup ? a.t / m.windup : a.t < m.windup + m.active ? 1 + (a.t - m.windup) / m.active : 2 + clamp((a.t - m.windup - m.active) / m.recover) };
  }
  update(w: World, p: Pose, dt: number, ground: Ground) {
    const b = this.beast, m = this.rig.mesh;
    this.t += dt;
    m.position.set(p.x, p.y, p.z);
    m.rotation.y = p.yaw;
    const turn = ((p.yaw - this.yawWas + PI * 3) % (2 * PI)) - PI;
    this.yawWas = p.yaw;
    this.rate += (turn / max(dt, 0.004) - this.rate) * this.ease(8, dt);
    this.jolt.to(0, dt);
    this.twist.to(0, dt);
    this.look.sore.value = max(b.sore > 0 ? 0.6 : 0, this.look.sore.value - dt * 4);
    this.fallen = b.mood === "dead" ? min(1, this.fallen + dt / 0.75) : 0;
    this.look.fade.value = b.mood === "dead" ? ramp(1.6, 3.4, b.since) : 0;
    this.move(w, p, dt, ground);
  }
  protected abstract move(w: World, p: Pose, dt: number, ground: Ground): void;
  /** Eyes on whoever matters, in the space of the rig. */
  protected prey(w: World) {
    const h = w.heroes[this.beast.foe];
    return h?.here ? this.rig.inside({ x: h.x, y: h.y + 1.2, z: h.z }) : null;
  }
  dispose() {
    this.rig.dispose(true);
  }
}
class Quadruped extends Body {
  private legs: Legs;
  private cycles = Math.random();
  private low = 0;
  private bow = 0;
  private run = 0;
  private pitch = 0;
  private crouch = new Spring(0, 120, 15);
  /** Neck and head before a blow bends them further. */
  private held = [new THREE.Quaternion(), new THREE.Quaternion()];
  constructor(beast: Beast, shelf: Shelf) {
    super(beast, shelf);
    this.legs = new Legs(this.rig, [["BL", 0, 0], ["FL", 0.22, 0.52], ["BR", 0.5, 0.12], ["FR", 0.72, 0.64]]);
  }
  protected move(w: World, p: Pose, dt: number, ground: Ground) {
    const b = this.beast, k = BUILDS[b.kind]!, { rig, t } = this, size = rig.mesh.scale.x, ease = (n: number) => this.ease(n, dt), speed = hypot(b.vx, b.vz), stone = b.kind === "gobeur" && speed < 0.2 && ["calm", "sleep", "stalk"].includes(b.mood);
    this.run += (clamp((speed - 2.4) / 2.4) - this.run) * ease(6);
    const gait: Gait = { length: mix(k.walk.length, k.run.length, this.run) * size, duty: mix(k.walk.duty, k.run.duty, this.run), lift: mix(k.walk.lift, k.run.lift, this.run) };
    this.cycles += (speed * dt) / gait.length;
    const phase = this.cycles * 2 * PI, lying = b.mood === "sleep" || stone ? 1 : 0, dead = ramp(0, 1, this.fallen), hit = this.blow();
    this.low += (lying - this.low) * ease(lying ? 2.4 : 5);
    this.bow += ((["graze", "eat", "drink"].includes(b.mood) && speed < 0.5 ? 1 : 0) - this.bow) * ease(3);
    // --- What the blow asks for ----------------------------------------------------------
    let ahead = 0, crouch = 0, head = 0, jaw = 0, rear = 0, tongue = 0;
    if (hit) {
      const { at, move } = hit, ready = ramp(0, 0.7, at) * (1 - ramp(1, 1.25, at)), out = pulse(at, 0.92, 1.2, 1.9, 2.7);
      if ((b.kind === "boutoir" || b.kind === "braisier" || b.kind === "grandlaine") && (move || b.kind === "grandlaine")) {
        // Paws the ground, then the head goes down and stays down.
        head = pulse(at, 0, 0.5, 2, 2.7) * 0.75;
        crouch = ready * 0.12;
        ahead = -ready * 0.14;
        rear = sin(t * 13) * 0.02 * ready;
      } else if (b.kind === "boutoir") {
        head = ready * 0.6 - out * 0.95;
        ahead = out * 0.2 - ready * 0.1;
      } else if (b.kind === "gobeur" && move) {
        jaw = pulse(at, 0.3, 0.95, 2.2, 2.8) * 0.6;
        head = -ready * 0.25;
        tongue = pulse(at, 0.98, 1.4, 1.9, 2.35);
      } else {
        // Crouches back, mouth open; then everything goes forward.
        crouch = ready * 0.2;
        ahead = out * 0.34 - ready * 0.24;
        head = ready * 0.3 - out * 0.25;
        jaw = pulse(at, 0.35, 0.9, 1.45, 1.75) * (b.kind === "gobeur" ? 0.55 : 0.8);
        rear = -out * (move ? 0.2 : 0.1);
      }
    }
    if (b.mood === "warn") {
      head += 0.45 + 0.12 * sin(t * 3);
      crouch += 0.06;
      jaw += 0.12 + 0.1 * abs(sin(t * 9));
    } else if (b.mood === "stalk") {
      head += 0.35;
      crouch += 0.18;
    } else if (b.mood === "stagger") head += 0.5 + sin(t * 11) * 0.15;
    this.crouch.to(crouch, dt);
    // --- Body, laid over the ground it stands on --------------------------------------------
    const c = cos(p.yaw), s = sin(p.yaw), h = (k.long / 2) * size, front = ground(p.x + s * h, p.z + c * h, p.y), back = ground(p.x - s * h, p.z - c * h, p.y), slope = b.grounded ? clamp(atan2(front - back, h * 2), -0.6, 0.6) : clamp(b.vy * 0.08, -0.5, 0.5);
    this.pitch += (slope - this.pitch) * ease(9);
    const hips = rig.get("hips"), rest = rig.rest.get("hips")!, bob = -abs(cos(phase)) * 0.02 * (1 - this.run) + sin(phase + 0.6) * k.bounce * this.run * min(1, speed / 3), breath = sin(t * (speed > 3 ? 7 : 1.8)) * 0.012, lie = this.low * (rest.y - k.low * rest.y);
    const level = b.grounded ? ((front + back) / 2 - p.y) / size : 0;
    hips.position.set(rest.x, rest.y + bob - lie - this.crouch.x + level - (sin(this.pitch) * k.long) / 2 - dead * (rest.y - 0.22), rest.z + ahead + this.jolt.x * 0.1);
    hips.quaternion.setFromEuler(new THREE.Euler(-this.pitch + sin(phase) * 0.1 * this.run + rear + this.jolt.x * 0.08, sin(phase) * 0.05 * (1 - this.run), clamp(-this.rate * 0.05 * min(1, speed / 3), -0.22, 0.22) + dead * 1.45 * b.side + this.twist.x * 0.12, "YXZ"));
    rig.turn("spine", -sin(phase + 0.5) * 0.16 * this.run + breath, clamp(this.rate * 0.1, -0.35, 0.35) + sin(phase) * 0.05, 0, 1);
    rig.turn("chest", sin(phase + 1.2) * 0.1 * this.run, clamp(this.rate * 0.1, -0.35, 0.35) - sin(phase) * 0.05, 0, 1);
    // --- Neck and head -------------------------------------------------------------------------
    const nibble = this.bow * sin(t * 5.2) * 0.05, look = this.prey(w), alert = ["wary", "stalk", "chase", "fight", "warn", "alarm"].includes(b.mood);
    rig.get("neck").quaternion.copy(this.held[0]);
    rig.get("head").quaternion.copy(this.held[1]);
    if (look && alert && !dead) rig.gaze([["neck", 0.45], ["head", 0.55]], look, b.kind === "gobeur" ? 0.6 : 1.1, b.kind === "gobeur" ? 0.15 : 0.6, ease(8));
    else {
      const bow = this.bow * k.bow, gaze = b.mood === "wary" ? sin(t * 0.7) * 0.7 : (1 - this.bow) * (1 - this.low) * noise(t * 0.35, b.id) * 0.5;
      rig.turn("neck", bow * 0.95 + nibble - (b.mood === "wary" ? 0.18 : 0) + (1 - this.run) * sin(phase * 2) * 0.03 + this.low * 0.35 + dead * 0.5, gaze * 0.5 + (this.low ? b.side * 0.7 * this.low : 0), 0, ease(5));
      rig.turn("head", bow * 0.25 + nibble * 2 + this.low * 0.25, gaze * 0.6, gaze * 0.12, ease(5));
    }
    this.held[0].copy(rig.get("neck").quaternion);
    this.held[1].copy(rig.get("head").quaternion);
    if (head) {
      rig.get("neck").rotateX(head * 0.7);
      rig.get("head").rotateX(head * 0.4);
    }
    rig.turn("tail", -0.15 - this.run * 0.6 - (b.mood === "warn" ? 0.4 : 0) + this.low * 0.3, sin(t * (alert ? 2 : 3.6)) * k.wag * (1 - this.run * 0.6), 0, ease(9));
    rig.turn("tail2", -this.run * 0.2, sin(t * (alert ? 2 : 3.6) - 0.9) * k.wag, 0, ease(9));
    if (rig.bones.has("jaw")) rig.turn("jaw", jaw + (b.mood === "eat" ? 0.12 + 0.12 * sin(t * 9) : 0) + dead * 0.3, 0, 0, ease(26));
    if (rig.bones.has("tongue")) {
      const d = look ? clamp(hypot(look.x, look.z) / size - 0.7, 1, 6.6) : 5;
      rig.get("tongue").scale.set(1, 1, 1);
      rig.get("tongue2").position.z = 0.2 + tongue * d;
      rig.get("tongue2").position.y = tongue * 0.25;
    }
    // --- Legs ----------------------------------------------------------------------------------
    const standing = b.grounded && !dead ? 1 : 0;
    if (standing) {
      this.legs.walk(p, b.vx, b.vz, p.yaw, this.cycles, gait, this.run, (x, z) => ground(x, z, p.y), dt);
      rig.mesh.updateMatrix();
      if (size !== 1) this.scaled(size);
      else this.legs.stand(1, true);
    } else {
      this.legs.feet.reset();
      for (const n of this.legs.names) {
        const f = n[0] === "F", kick = dead * (0.35 + 0.12 * sin(b.id + n.charCodeAt(1)));
        rig.turn(`leg${n}`, (f ? -0.7 : 0.6) * (1 - dead) - kick * (f ? 1 : -0.6), 0, 0, ease(10));
        rig.turn(`shin${n}`, (f ? 0.7 : -0.5) + kick * 0.5, 0, 0, ease(10));
        rig.turn(`foot${n}`, 0.4, 0, 0, ease(10));
      }
    }
    if (b.mood === "warn" && this.t % 1.6 < 0.7) {
      const e = pulse(this.t % 1.6, 0, 0.2, 0.3, 0.7);
      rig.get("legFR").rotateX(-e * 0.55);
      rig.get("shinFR").rotateX(e * 0.9);
    }
    this.look.spark.value = b.kind === "lanterne" ? (dead ? max(0, this.look.spark.value - dt) : 0.75 + 0.35 * sin(t * 1.3) + (b.mood === "flee" ? 0.4 * sin(t * 21) : 0)) : b.kind === "braisier" ? (0.55 + 0.25 * sin(t * 2.1) + (alert ? 0.8 : 0)) * (1 - this.fallen * 0.9) : b.kind === "ramelin" ? (["flee", "wary"].includes(b.mood) || dead ? max(0, this.look.spark.value - dt * 2.5) : min(1, this.look.spark.value + dt * 0.8)) : 1;
  }
  /** A young one is drawn smaller: its feet are sent to smaller places. */
  private scaled(size: number) {
    const { limbs, feet, names } = this.legs, o = V();
    limbs.forEach((l, i) => {
      const f = feet.feet[i];
      this.rig.inside({ x: f.at.x, y: f.at.y, z: f.at.z }, o).divideScalar(size);
      o.y += l.home.y;
      l.solve(o, 1);
      this.rig.square(`foot${names[i]}`, f.air ? max(0, f.roll) : 0, 0, 0, 1);
    });
  }
}
/** Four legs, six or eight: the machines, the beetles, and the one that spins. */
const STRIDES: Partial<Record<Species, [string, number, number][]>> = {
  semeur: [["0", 0, 0], ["1", 0.5, 0.5], ["2", 0.75, 0.5], ["3", 0.25, 0]],
  convoyeur: [["0", 0, 0], ["1", 0.5, 0.5], ["2", 0.75, 0.5], ["3", 0.25, 0]],
  fileuse: [["0L", 0, 0], ["1R", 0.04, 0], ["2L", 0.08, 0], ["3R", 0.12, 0], ["0R", 0.5, 0.5], ["1L", 0.54, 0.5], ["2R", 0.58, 0.5], ["3L", 0.62, 0.5]],
};
class Crawler extends Body {
  private legs: Legs;
  private cycles = Math.random();
  private low = 0;
  private tilt = [0, 0];
  constructor(beast: Beast, shelf: Shelf) {
    super(beast, shelf);
    this.legs = new Legs(this.rig, STRIDES[beast.kind] ?? [["0L", 0, 0], ["1R", 0.05, 0], ["2L", 0.1, 0], ["0R", 0.5, 0.5], ["1L", 0.55, 0.5], ["2R", 0.6, 0.5]]);
  }
  protected move(w: World, p: Pose, dt: number, ground: Ground) {
    const b = this.beast, { rig, t } = this, sower = b.kind === "semeur" || b.kind === "convoyeur", spider = b.kind === "fileuse", rust = b.kind === "rouillard" || b.kind === "bernard", ease = (n: number) => this.ease(n, dt), speed = hypot(b.vx, b.vz), size = rig.mesh.scale.x, gait: Gait = { length: sower ? 1.5 : spider ? 1.35 : 0.95, duty: 0.6, lift: sower ? 0.3 : spider ? 0.34 : 0.16 };
    this.cycles += (speed * dt) / gait.length;
    const body = rig.get("body"), rest = rig.rest.get("body")!, dead = ramp(0, 1, this.fallen), hit = this.blow(), shell = b.kind === "carabe" && ["flee", "wary"].includes(b.mood) && speed < 0.4;
    this.low += ((b.mood === "sleep" || (rust && b.mood === "calm" && speed < 0.1) || shell ? 1 : 0) - this.low) * ease(3);
    const c = cos(p.yaw), s = sin(p.yaw), e = 0.6 * size, y = (x: number, z: number) => ground(p.x + x * c + z * s, p.z - x * s + z * c, p.y), px = clamp(atan2(y(0, e) - y(0, -e), 2 * e), -0.5, 0.5), rz = clamp(atan2(y(e, 0) - y(-e, 0), 2 * e), -0.5, 0.5);
    this.tilt[0] += (px - this.tilt[0]) * ease(8);
    this.tilt[1] += (rz - this.tilt[1]) * ease(8);
    let ahead = 0, up = 0, lean = 0;
    const at = hit?.at ?? -1, ready = hit ? ramp(0, 0.75, at) * (1 - ramp(1, 1.3, at)) : 0, out = hit ? pulse(at, 0.9, 1.15, 1.8, 2.6) : 0;
    if (hit && b.kind !== "semeur") {
      ahead = out * 0.42 - ready * 0.26;
      up = ready * 0.06;
      lean = -ready * 0.32 + out * 0.2;
    }
    body.position.set(0, rest.y + up + sin(t * 1.9) * 0.012 + sin(this.cycles * 4 * PI) * 0.022 * min(1, speed) - this.low * rest.y * (sower ? 0.25 : 0.42) - dead * (rest.y - (sower ? 0.7 : 0.4)), ahead + this.jolt.x * 0.08);
    body.quaternion.setFromEuler(new THREE.Euler(-this.tilt[0] + lean + this.jolt.x * 0.1 + dead * (sower ? 0.9 : 0), 0, this.tilt[1] + sin(this.cycles * 2 * PI) * 0.035 + dead * (sower ? 0.3 : PI * 0.92) * b.side + this.twist.x * 0.12, "YXZ"));
    const look = this.prey(w), alert = ["warn", "chase", "fight", "alarm"].includes(b.mood);
    if (look && alert && !dead) rig.gaze([["head", 1]], look, 0.8, 0.5, ease(8));
    else rig.turn("head", (b.mood === "graze" || b.mood === "drink" ? 0.4 + sin(t * 6) * 0.06 : 0) + this.low * 0.4, noise(t * 0.4, b.id) * 0.5, 0, ease(5));
    if (rust) {
      const snap = pulse(at, 0.85, 1, 1.4, 2), wide = ready + (b.mood === "warn" ? 0.7 + 0.3 * sin(t * 6) : 0);
      for (const [k, n] of [["L", 1], ["R", -1]] as const) {
        rig.turn(`claw${k}`, -wide * 0.55 + out * 0.2, n * (wide * 0.75 - out * 0.55), 0, ease(24));
        rig.turn(`pinch${k}`, 0, n * (wide * 0.6 - snap * 0.35), 0, ease(28));
      }
    }
    if (spider) {
      // The two front legs leave the ground first: that is the whole warning.
      const feel = b.mood === "stalk" || b.mood === "wary" ? 0.35 + 0.15 * sin(t * 4) : 0, spit = hit?.move === 1 ? out : 0;
      rig.turn("tail", -0.12 + sin(t * 1.4) * 0.05 - ready * 0.35 - spit * 0.9 + dead * 0.2, 0, 0, ease(10));
      for (const [k, n] of [["L", 1], ["R", -1]] as const) rig.turn(`fang${k}`, -0.75 * max(ready, b.mood === "warn" ? 0.6 : 0) + 0.5 * out + sin(t * 9 + n) * 0.05, n * (0.12 + ready * 0.3), 0, ease(24));
      this.raise = max(ready, feel, b.mood === "warn" ? 0.75 : 0) * (1 - dead);
    }
    if (b.kind === "semeur") this.garden(at, hit?.move ?? -1, ease, dead);
    const live = b.grounded && !dead;
    if (live) {
      this.legs.walk(p, b.vx, b.vz, p.yaw, this.cycles, gait, min(1, speed / 2.5), (x, z) => ground(x, z, p.y), dt);
      this.legs.stand(1, sower);
      if (spider && this.raise > 0.02) for (const l of [this.legs.limbs[0], this.legs.limbs[4]]) l.solve(l.home.clone().multiply(V(0.75, 1, 1)).add(V(0, 1.15 + sin(t * 7 + l.home.x) * 0.12, 0.35 + out * 0.5)), clamp(this.raise * 1.2) * (1 - out * 0.8));
    } else {
      this.legs.feet.reset();
      // On its back, the legs fold.
      for (const l of this.legs.limbs) l.solve(l.home.clone().multiply(V(0.45, 1, 0.5)).setY(body.position.y + (sower ? -0.5 : 0.5) + sin(t * 8 + l.home.z * 4) * 0.05 * (1 - ramp(0.5, 2, b.since))), ease(9));
    }
    this.look.spark.value = dead ? max(0, 1 - b.since) * (sin(t * 60) > 0 ? 1 : 0.2) : 1;
    if (CREATURES[b.kind].machine) this.look.alarm.value.setRGB(1, alert ? 0.22 : 1, alert ? 0.12 : 1);
  }
  private raise = 0;
  private cut = 0;
  private garden(at: number, move: number, ease: (n: number) => number, dead: number) {
    const { rig, t } = this, b = this.beast, ready = at < 0 ? 0 : ramp(0, 0.8, at) * (1 - ramp(1, 1.4, at)), out = at < 0 ? 0 : pulse(at, 0.92, 1.25, 1.9, 2.8), prune = b.mood === "graze" || b.mood === "calm" ? max(0, sin(t * 0.5)) : 0;
    // Shears on the left, a rake on the right; a wide sweep, or the whole weight from above.
    if (move === 1) {
      rig.turn("armL", -1.7 * ready + 0.35 * out, 0, 0.2, ease(20));
      rig.turn("armR", -1.7 * ready + 0.35 * out, 0, -0.2, ease(20));
      rig.turn("foreL", -0.5 * ready + 0.2 * out, 0, 0, ease(20));
      rig.turn("foreR", -0.5 * ready + 0.2 * out, 0, 0, ease(20));
    } else {
      rig.turn("armL", -prune * 0.35 + sin(t * 1.3) * 0.05 + dead * 0.6, ready * 1.15 - out * 1.2, 0, ease(18));
      rig.turn("foreL", -ready * 0.3 + sin(t * 1.7) * 0.06, ready * 0.4 - out * 0.7, 0, ease(18));
      rig.turn("armR", sin(t * 1.1 + 2) * 0.06 + dead * 0.6, -ready * 0.3, 0, ease(12));
      rig.turn("foreR", sin(t * 0.9) * 0.08, 0, 0, ease(12));
    }
    rig.turn("handL", 0.1 * sin(t * 2), 0, 0, ease(12));
    this.cut += ((prune > 0.3 ? max(0, sin(t * 7)) * 0.5 : ready * 0.8) - this.cut) * ease(22);
    rig.turn("cutL", 0, 0, this.cut);
    if (move === 1 || out) rig.get("body").rotateY((ready - out) * (move ? 0 : 0.35));
  }
}
class Flyer extends Body {
  private beat = Math.random() * 9;
  private tilt = 0;
  protected move(w: World, _p: Pose, dt: number) {
    const b = this.beast, { rig, t } = this, ease = (n: number) => this.ease(n, dt), body = rig.get("body"), rest = rig.rest.get("body")!, dead = this.fallen;
    if (b.kind === "rivet" || b.kind === "escarbille" || b.kind === "flocon") {
      if (b.kind === "escarbille") this.look.spark.value = (0.7 + 0.4 * sin(t * 7 + b.id)) * (1 - dead);
      const up = b.lift > 0.05, speed = hypot(b.vx, b.vz), glide = up && b.lift > 4 && sin(t * 0.6) > 0.35;
      this.beat += dt * (up ? (glide ? 3 : 26) : 0);
      this.tilt += (clamp(-this.rate * 0.25, -0.9, 0.9) - this.tilt) * ease(5);
      const f = sin(this.beat);
      body.position.set(0, rest.y + (up ? -f * 0.02 : speed > 0.3 ? abs(sin(t * 15)) * 0.05 : 0) - dead * 0.12, 0);
      body.quaternion.setFromEuler(new THREE.Euler(up ? 0.1 - clamp(b.lift * 0.02) : dead * 0.4, 0, up ? this.tilt : dead * 1.4, "YXZ"));
      // Folded on the back, or beating.
      for (const [k, n] of [["L", 1], ["R", -1]] as const) {
        rig.turn(`wing${k}`, 0, up ? 0 : n * 1.25, up ? n * (glide ? 0.12 : f * 0.85 + 0.1) : n * -0.12, ease(up ? 60 : 12));
        rig.turn(`tip${k}`, 0, up ? 0 : n * 0.7, up ? n * (glide ? 0.05 : sin(this.beat - 0.9) * 0.6) : 0, ease(up ? 60 : 12));
        rig.turn(`leg${k}`, up ? 1.2 : 0, 0, 0, ease(9));
      }
      rig.turn("head", up ? 0 : this.t % 2.4 < 0.7 ? 0.9 + sin(t * 18) * 0.25 : 0, up ? 0 : noise(t * 1.6, b.id) * 0.9, 0, ease(16));
      rig.turn("tail", up ? 0 : sin(t * 3) * 0.1, 0, 0, ease(9));
      return;
    }
    // The Lucarne: an eye hung in the air, a ring that turns, an iris that opens to shoot.
    const hit = this.blow(), alert = ["alarm", "chase", "fight"].includes(b.mood), at = hit?.at ?? -1, wind = hit ? ramp(0, 1, at) * (1 - ramp(1, 1.1, at)) : 0, kick = hit ? pulse(at, 0.98, 1.03, 1.1, 2) : 0, look = this.prey(w);
    this.beat += dt * ((alert ? 5 + wind * 22 : 0.9) + (b.kind === "corne" ? 9 : 0));
    body.position.set(0, rest.y + sin(t * 1.7) * 0.07 - dead * dead * 0.3, -kick * 0.18 + this.jolt.x * 0.1);
    const v = hypot(b.vx, b.vz) * 0.05, face = look && alert ? atan2(look.x, look.z) : noise(t * 0.4, b.id) * 0.9, down = look && alert ? -atan2(look.y - body.position.y, hypot(look.x, look.z)) : 0.12 + noise(t * 0.3, b.id + 5) * 0.25;
    body.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(down + v, face, clamp(-this.rate * 0.12, -0.5, 0.5) + this.twist.x * 0.3 + dead * t * 6, "YXZ")), ease(alert ? 10 : 3));
    rig.get("ring").quaternion.setFromEuler(new THREE.Euler(0, 0, this.beat));
    const iris = 1 + wind * 0.5 - kick * 0.4 + (alert ? 0 : sin(t * 0.9) * 0.05);
    rig.get("iris").scale.set(iris, iris, 1);
    for (const [k, n] of [["L", 1], ["R", -1]] as const) rig.turn(`fin${k}`, clamp(v * 2) + sin(t * 3) * 0.08, n * wind * -0.5, n * (0.12 * sin(t * 2.3) - wind * 0.35), ease(12));
    rig.turn("tail", v * 2 + sin(t * 2) * 0.15, sin(t * 1.6) * 0.2, 0, ease(8));
    this.look.alarm.value.setRGB(1, alert ? 0.16 : 1, alert ? 0.08 : 1);
    this.look.spark.value = dead ? (sin(t * 50) > 0 ? 1 : 0) * max(0, 1 - b.since) : 1 + wind * 1.6;
  }
}
class Fish extends Body {
  private beat = Math.random() * 9;
  protected move(_: World, _p: Pose, dt: number) {
    const b = this.beast, { rig } = this, speed = hypot(b.vx, b.vz), body = rig.get("body"), dead = this.fallen;
    this.beat += dt * (3 + speed * 4.4);
    const f = sin(this.beat), wide = 0.16 + min(0.4, speed * 0.1);
    body.quaternion.setFromEuler(new THREE.Euler(clamp(-b.vy * 0.4, -0.5, 0.5), f * wide * 0.35 + clamp(this.rate * 0.05, -0.3, 0.3), dead * 1.6, "YXZ"));
    rig.turn("mid", 0, -sin(this.beat - 0.7) * wide, 0);
    rig.turn("tail", 0, -sin(this.beat - 1.5) * wide * 1.6, 0);
  }
}
/** Two wings of four metres and one long stroke. */
class Ray extends Body {
  private beat = Math.random() * 9;
  private bank = 0;
  private nose = 0;
  protected move(_: World, _p: Pose, dt: number) {
    const b = this.beast, { rig, t } = this, ease = (n: number) => this.ease(n, dt), speed = hypot(b.vx, b.vz), body = rig.get("body"), dead = ramp(0, 1, this.fallen), fast = clamp((speed - 3) / 6), glide = speed > 2 && sin(t * 0.37 + b.id) > 0.45 ? 1 : 0;
    this.beat += dt * (1.7 + fast * 3.4) * (1 - glide * 0.6);
    this.bank += (clamp(-this.rate * 0.55, -0.8, 0.8) - this.bank) * ease(3);
    this.nose += (clamp(-b.vy * 0.16, -0.5, 0.5) - this.nose) * ease(4);
    const wide = (0.3 + fast * 0.22) * (1 - glide * 0.65) * (1 - dead), f = sin(this.beat);
    body.position.set(0, -f * 0.13 * (1 + fast) + this.jolt.x * 0.06 - dead * 0.6, 0);
    body.quaternion.setFromEuler(new THREE.Euler(this.nose + cos(this.beat) * 0.05 + dead * 0.3, 0, this.bank + this.twist.x * 0.15 + dead * 0.7 * b.side, "YXZ"));
    // The stroke runs from the shoulder to the tip, a little later each time.
    for (const [k, n] of [["L", 1], ["R", -1]] as const) {
      rig.turn(`w1${k}`, 0.06 * cos(this.beat), 0, n * (f * wide + 0.06 - dead * 0.5));
      rig.turn(`w2${k}`, 0.1 * cos(this.beat - 0.6) * wide, 0, n * (sin(this.beat - 0.75) * wide * 0.95 + 0.05 + glide * 0.12 - dead * 0.6));
      rig.turn(`w3${k}`, 0.16 * cos(this.beat - 1.2) * wide, 0, n * (sin(this.beat - 1.5) * wide * 1.15 + glide * 0.2 - dead * 0.5));
    }
    for (let i = 0; i < 3; i++) rig.turn(`t${i + 1}`, 0.05 + sin(this.beat - 1.4 - i * 0.7) * 0.09 + this.nose * -0.3 + dead * 0.2, clamp(this.rate * 0.22, -0.4, 0.4) + sin(t * 0.9 - i * 0.6) * 0.06, 0, ease(6));
    rig.turn("head", -this.nose * 0.4 + 0.05 * sin(t * 0.8), clamp(-this.rate * 0.15, -0.3, 0.3), 0, ease(5));
    this.look.spark.value = (0.55 + 0.3 * sin(t * 1.1 + b.id) + fast * 0.6) * (1 - dead);
  }
}
/** A long back that follows its head: the one in the cables, and the one that opens the ice. */
class Eel extends Body {
  private beat = Math.random() * 9;
  private bend = 0;
  private open = 0;
  protected move(w: World, _p: Pose, dt: number) {
    const b = this.beast, { rig, t } = this, ease = (n: number) => this.ease(n, dt), split = b.kind === "fendeur", n = split ? 5 : 7, speed = hypot(b.vx, b.vz), body = rig.get("body"), dead = ramp(0, 1, this.fallen), up = split && b.mood === "fight";
    this.beat += dt * (split ? 1.6 + speed * 0.7 : 2 + speed * 1.5);
    this.bend += (clamp(this.rate * 0.16, -0.42, 0.42) - this.bend) * ease(5);
    const wide = (split ? 0.1 : 0.17) + min(0.12, speed * 0.018), k = clamp(b.since / 2.4), rise = up ? (1 - ramp(0.55, 1, k)) * -1.2 + ramp(0.5, 0.95, k) * 0.5 : split && b.mood === "warn" ? -0.7 * ramp(0, 1, b.since) : 0;
    const rush = b.mood === "chase", bite = up ? pulse(k, 0.02, 0.14, 0.3, 0.42) + pulse(k, 0.45, 0.55, 0.6, 0.72) * 0.6 : rush ? 0.75 + 0.25 * sin(t * 11) : b.mood === "stalk" ? 0.25 : 0.08 + 0.06 * sin(t * 1.6);
    body.position.set(0, this.jolt.x * 0.06 - dead * 0.2, 0);
    body.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(clamp(-b.vy * 0.1, -0.4, 0.4) + rise + sin(t * 1.3) * 0.03, sin(this.beat) * wide * 0.5, (up ? sin(t * 9) * 0.12 : -this.rate * 0.12) + this.twist.x * 0.2 + dead * 2.6 * b.side, "YXZ")), ease(up ? 16 : 9));
    for (let i = 0; i < n; i++) rig.turn(`s${i}`, up ? 0.12 * sin(t * 6 - i) + 0.1 : sin(t * 0.8 - i * 0.5) * 0.03, -sin(this.beat - (i + 1) * (split ? 0.75 : 0.85)) * wide * (0.7 + i * 0.14) + this.bend, 0, ease(14));
    this.open += (bite - this.open) * ease(18);
    rig.turn("jaw", this.open * 0.75 * (1 - dead) + dead * 0.4, 0, 0);
    const look = this.prey(w);
    if (look && !dead && !up && b.mood !== "calm") rig.gaze([["head", 1]], look, 0.6, 0.5, ease(8));
    else rig.turn("head", -this.open * 0.25, sin(this.beat + 0.8) * wide * -0.6, 0, ease(8));
    this.look.spark.value = dead ? max(0, 1 - b.since) : split ? 1 : rush ? 1.4 + 0.9 * (sin(t * 47) > 0.2 ? 1 : 0) : 0.7 + 0.25 * sin(t * 3);
  }
}
/** A robe of mist with arms in it. */
class Veil extends Body {
  private drift: Spring[] = Array.from({ length: 6 }, () => new Spring(0, 34, 6));
  private reach = 0;
  private hide = 0;
  protected move(w: World, p: Pose, dt: number) {
    const b = this.beast, { rig, t } = this, ease = (n: number) => this.ease(n, dt), body = rig.get("body"), rest = rig.rest.get("body")!, hit = this.blow(), at = hit?.at ?? -1, ready = hit ? ramp(0, 0.8, at) * (1 - ramp(1, 1.25, at)) : 0, out = hit ? pulse(at, 0.9, 1.15, 1.7, 2.6) : 0, dead = this.fallen, c = cos(p.yaw), s = sin(p.yaw), ahead = b.vx * s + b.vz * c, side = b.vx * c - b.vz * s, hunting = ["stalk", "chase", "fight"].includes(b.mood);
    this.reach += ((hunting ? 1 : 0) - this.reach) * ease(2);
    body.position.set(sin(t * 0.8) * 0.06, rest.y + sin(t * 1.35) * 0.09 - ready * 0.2 + out * 0.1 - dead * 1.1, out * 0.35 - ready * 0.2);
    body.quaternion.setFromEuler(new THREE.Euler(clamp(ahead * 0.07, -0.2, 0.5) + out * 0.3 - ready * 0.2 + this.jolt.x * 0.2 + dead * 0.6, sin(t * 0.7) * 0.08, clamp(-side * 0.08, -0.3, 0.3) + this.twist.x * 0.2, "YXZ"));
    const look = this.prey(w);
    if (look && hunting) rig.gaze([["head", 1]], look, 1.2, 0.7, ease(5), sin(t * 0.9) * 0.35);
    else rig.turn("head", 0.35, noise(t * 0.5, b.id) * 0.8, 0.25 * sin(t * 0.6), ease(3));
    for (const [k, n] of [["L", 1], ["R", -1]] as const) {
      const q = this.reach, sway = sin(t * 1.4 + n) * 0.12, first = n > 0 ? 1 : 0.75;
      rig.turn(`arm${k}`, -0.25 - q * 0.45 + sway - ready * 1.5 * first + out * 0.75, n * (0.2 - out * 0.7 + ready * 0.4), n * (0.1 + ready * 0.35), ease(16));
      rig.turn(`fore${k}`, 0.1 - q * 0.3 + sway - ready * 0.5 + out * 0.45, n * (-0.15 - out * 0.4), 0, ease(16));
      rig.turn(`hand${k}`, -0.2 + ready * 0.7 - out * 0.4, 0, n * 0.1 * sin(t * 2.2), ease(16));
    }
    // Strips of cloth trail behind whatever the body does.
    this.drift.forEach((d, i) => {
      const a = (i / 6) * PI * 2 + 0.4, fx = cos(a), fz = -sin(a), push = -(ahead * fz + side * fx) * 0.1;
      d.to(push + sin(t * 1.6 + i * 1.7) * 0.1, dt);
      const x = d.x * fz + ahead * -0.02, z = -d.x * fx;
      rig.turn(`v${i}a`, x * 0.8 - ahead * -0.05, 0, z * 0.8);
      rig.turn(`v${i}b`, x + sin(t * 2 + i) * 0.08 + ahead * 0.05, 0, z + cos(t * 1.8 + i) * 0.06);
      rig.turn(`v${i}c`, x * 1.3 + sin(t * 2.3 + i * 2) * 0.14 + ahead * 0.06, 0, z * 1.3 + cos(t * 2.1 + i) * 0.1);
    });
    this.hide += ((b.mood === "stalk" ? 0.45 : 0) - this.hide) * ease(1.6);
    if (b.mood !== "dead") this.look.fade.value = this.hide + (b.mood === "sleep" ? 0.35 : 0);
    this.look.alarm.value.setRGB(1, hunting ? 0.45 : 1, hunting ? 0.3 : 1);
  }
}
class Flower extends Body {
  private open = 0;
  protected move(w: World, _: Pose, dt: number) {
    const b = this.beast, { rig, t } = this, ease = (n: number) => this.ease(n, dt), hit = this.blow(), at = hit?.at ?? -1, ready = hit ? ramp(0, 0.85, at) * (1 - ramp(1, 1.2, at)) : 0, out = hit ? pulse(at, 0.92, 1.15, 1.5, 2.6) : 0, bite = hit ? pulse(at, 1.05, 1.2, 1.7, 2.3) : 0, dead = this.fallen, look = this.prey(w), awake = b.foe >= 0 || !!hit;
    this.open += ((awake ? 1 : 0.32 + 0.1 * sin(t * 0.8)) - this.open) * ease(4);
    rig.turn("stalk", 0.06 * sin(t * 1.1) - ready * 0.75 + out * 0.95 + dead * 0.9 + this.jolt.x * 0.2, 0.05 * sin(t * 0.9), 0.05 * sin(t * 0.8) + this.twist.x * 0.2, ease(20));
    rig.turn("stalk2", 0.1 * sin(t * 1.3) + ready * 0.7 - out * 0.35 + dead * 0.7, 0, 0.05 * sin(t), ease(20));
    if (look && awake && !dead) rig.gaze([["head", 1]], look, 0.9, 0.8, ease(8));
    else rig.turn("head", 0.2 + dead * 0.6, 0.2 * sin(t * 0.7), 0, ease(4));
    const gape = this.open * (0.75 + ready * 0.5) * (1 - bite) * (1 - dead * 0.7);
    for (let i = 0; i < 6; i++) {
      const p = rig.rest.get(`petal${i}`)!, l = hypot(p.x, p.y) || 1, q = gape + sin(t * 1.7 + i) * 0.05;
      // Each petal opens outwards from the middle of the flower.
      rig.get(`petal${i}`).quaternion.slerp(new THREE.Quaternion().setFromAxisAngle(V(-p.y / l, p.x / l, 0), q), ease(26));
    }
    this.look.spark.value = 0.6 + this.open * 0.6 + ready;
  }
}
/** Machines and worse, on two feet. */
class Biped extends Body {
  private legs: Legs;
  private cycles = Math.random();
  private held = { bow: 0, twist: 0, hy: 0, hz: 0, lx: 0, lz: 0, lf: 0, rx: 0, rz: 0, rf: 0, open: 0 };
  constructor(beast: Beast, shelf: Shelf) {
    super(beast, shelf);
    this.legs = new Legs(this.rig, [["L", 0, 0], ["R", 0.5, 0.5]]);
  }
  protected move(w: World, p: Pose, dt: number, ground: Ground) {
    const b = this.beast, { rig, t } = this, heavy = b.kind === "fondeur" || b.kind === "frigoriste", speed = hypot(b.vx, b.vz), run = clamp((speed - 2) / 3), ease = (n: number) => this.ease(n, dt), gait: Gait = heavy ? { length: 2.3, duty: 0.64, lift: 0.24 } : { length: mix(1.7, 3.6, run), duty: mix(0.62, 0.36, run), lift: mix(0.14, 0.34, run) };
    this.cycles += (speed * dt) / gait.length;
    const phase = this.cycles * 2 * PI, on = min(1, speed), hit = this.blow(), at = hit?.at ?? -1, dead = ramp(0, 1, this.fallen), sleep = b.mood === "sleep" ? 1 : 0, alert = ["warn", "chase", "fight", "alarm"].includes(b.mood), sway = sin(phase) * on;
    const g = { bow: heavy ? 0.12 : 0.1 + run * 0.35 + (b.mood === "stalk" ? 0.45 : 0), twist: -sway * 0.14, hy: sin(t * 1.5) * 0.012 - abs(cos(phase)) * 0.05 * on - (b.mood === "stalk" ? 0.28 : 0), hz: 0, lx: -0.15 + sway * 0.4, lz: 0.16, lf: heavy ? -0.5 : -0.25 - run * 0.7, rx: -0.15 - sway * 0.4, rz: 0.16, rf: heavy ? -0.35 : -0.25 - run * 0.7, open: 0 };
    let snap = 8;
    if (hit) {
      const { move } = hit, ready = ramp(0, 0.75, at) * (1 - ramp(1, 1.18, at)), out = pulse(at, 0.92, 1.12, 1.6, 2.7);
      if (heavy && move === 0) Object.assign(g, { twist: 0.75 * ready - 0.85 * out, bow: 0.15 + 0.25 * out, hz: 0.18 * out - 0.12 * ready, rx: -1.2 * ready - 1.35 * out, rz: 1.2 * ready + 0.25 * out, rf: -0.5 * ready });
      else if (heavy && move === 1) Object.assign(g, { bow: -0.35 * ready + 0.9 * out, hy: 0.05 * ready - 0.38 * out, lx: -2.7 * ready - 1.1 * out, rx: -2.7 * ready - 1.1 * out, lf: -0.4 * ready, rf: -0.4 * ready, open: ready });
      else if (heavy) Object.assign(g, { twist: -0.5 * ready + 0.5 * out, lx: 0.9 * ready - 2.2 * out, lf: -0.9 * ready - 0.1 * out, open: ready + out });
      else Object.assign(g, { bow: -0.15 * ready + 0.6 * out, hz: 0.35 * out - 0.2 * ready, lx: -2.3 * ready - 0.9 * out, rx: -2 * ready - 1.1 * out, lz: 0.7 * ready - 0.1, rz: 0.7 * ready - 0.1, lf: -0.9 * ready, rf: -0.9 * ready, open: 1 });
      snap = at > 0.9 && at < 1.4 ? 26 : 12;
    } else if (b.mood === "warn") Object.assign(g, heavy ? { lx: -0.7, rx: -0.7, lz: 0.6, rz: 0.6, bow: -0.05, open: 0.6 } : { bow: 0.05, lz: 0.5 + 0.1 * sin(t * 3), rz: 0.5 - 0.1 * sin(t * 3), open: 0.7 + 0.3 * sin(t * 8) });
    else if (!heavy && ["calm", "wary"].includes(b.mood)) g.open = max(0, sin(t * 0.9 + b.id)) ** 4 * abs(sin(t * 8));
    if (sleep) Object.assign(g, { hy: -0.45, bow: 0.55, lx: -0.5, rx: -0.5 });
    if (dead) Object.assign(g, { hy: -(rig.rest.get("hips")!.y - 0.34) * dead, bow: 0.5 * dead, lx: -0.7, rx: -0.3, open: 0 });
    const o = this.held, k = ease(snap);
    for (const key of Object.keys(g) as (keyof typeof g)[]) o[key] += (g[key] - o[key]) * k;
    const hips = rig.get("hips"), rest = rig.rest.get("hips")!;
    hips.position.set(rest.x + sway * 0.05, rest.y + o.hy, rest.z + o.hz + this.jolt.x * 0.05);
    hips.quaternion.setFromEuler(new THREE.Euler(o.bow * 0.3 + dead * 1.15, o.twist * 0.35, sway * 0.05 + this.twist.x * 0.08 + dead * 0.3 * b.side, "YXZ"));
    rig.turn("spine", o.bow * 0.35, o.twist * 0.35, 0);
    rig.turn("chest", o.bow * 0.35 + this.jolt.x * 0.1, o.twist * 0.4, -sway * 0.04);
    const look = this.prey(w);
    if (look && alert && !dead) rig.gaze([["head", 1]], look, 1, 0.6, ease(7), heavy ? 0 : 0.35 * sin(t * 1.1));
    else rig.turn("head", 0.1 + sleep * 0.5 + dead * 0.4, noise(t * 0.45, b.id) * 0.7, heavy ? 0 : 0.4 * sin(t * 0.6 + b.id), ease(4));
    for (const [n, s, x, z, f] of [["L", 1, o.lx, o.lz, o.lf], ["R", -1, o.rx, o.rz, o.rf]] as const) {
      rig.get(`arm${n}`).quaternion.setFromEuler(new THREE.Euler(x, 0, s * z, "YXZ"));
      rig.turn(`fore${n}`, f, 0, 0);
      rig.turn(`hand${n}`, 0.1, 0, s * 0.08 * sin(t * 2), ease(9));
    }
    if (rig.bones.has("jaw")) rig.turn("jaw", o.open * (heavy ? 0.9 : 0.55), 0, 0);
    if (b.grounded && !dead) {
      this.legs.walk(p, b.vx, b.vz, p.yaw, this.cycles, gait, run, (x, z) => ground(x, z, p.y), dt);
      this.legs.stand(1, true);
    } else {
      this.legs.feet.reset();
      for (const [n, s] of [["L", 1], ["R", -1]] as const) {
        rig.turn(`leg${n}`, -0.35 - 0.5 * dead * (s > 0 ? 1 : 0.3), 0, 0, ease(9));
        rig.turn(`shin${n}`, 0.7 + 0.4 * dead, 0, 0, ease(9));
        rig.turn(`foot${n}`, 0.2, 0, 0, ease(9));
      }
    }
    this.look.spark.value = dead ? max(0, 1 - b.since) * (sin(t * 60) > 0 ? 1 : 0.2) : 0.75 + 0.2 * sin(t * 2.3) + o.open * 0.7;
    if (heavy) this.look.alarm.value.setRGB(1, alert ? 0.6 : 1, alert ? 0.45 : 1);
    if (!heavy && b.mood !== "dead") this.look.fade.value += ((b.mood === "stalk" ? 0.3 : 0) - this.look.fade.value) * ease(2);
  }
}
/** A bell that swims in the air. */
class Bell extends Body {
  private beat = Math.random();
  protected move(_: World, _p: Pose, dt: number) {
    const b = this.beast, { rig, t } = this, body = rig.get("body"), rest = rig.rest.get("body")!, dead = this.fallen, speed = hypot(b.vx, b.vz), scared = b.mood === "flee";
    this.beat = (this.beat + dt * (scared ? 1.3 : 0.42)) % 1;
    // Closes quickly, opens slowly, and rises a little after each beat.
    const shut = pulse(this.beat, 0, 0.18, 0.24, 0.85), lift = pulse(this.beat, 0.08, 0.32, 0.4, 1);
    body.position.set(0, rest.y + lift * 0.16 - dead * 0.35, 0);
    body.quaternion.setFromEuler(new THREE.Euler(clamp(speed * 0.14, 0, 0.6) + 0.06 * sin(t * 0.7) + dead * 0.8, 0, 0.08 * sin(t * 0.9 + b.id) + this.twist.x * 0.2));
    rig.get("bell").scale.set(1 - shut * 0.24, 1 + shut * 0.2, 1 - shut * 0.24);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2, out = 0.16 - shut * 0.34 + 0.06 * sin(t * 1.4 + i), late = 0.12 * sin(this.beat * PI * 2 - 1.4 - i * 0.2);
      const axis = V(cos(a), 0, -sin(a));
      rig.get(`a${i}`).quaternion.setFromAxisAngle(axis, -out);
      rig.get(`b${i}`).quaternion.setFromAxisAngle(axis, out * 0.7 + late);
    }
    this.look.spark.value = (0.65 + shut * 0.75) * (1 - dead);
  }
}
export function embody(b: Beast, shelf: Shelf): Body {
  switch (b.kind) {
    case "ramelin":
    case "braisier":
    case "lanterne":
    case "ferlou":
    case "boutoir":
    case "gobeur":
    case "grandlaine":
    case "blanchard":
      return new Quadruped(b, shelf);
    case "carabe":
    case "rouillard":
    case "semeur":
    case "convoyeur":
    case "fileuse":
    case "bernard":
      return new Crawler(b, shelf);
    case "rivet":
    case "lucarne":
    case "escarbille":
    case "vigie":
    case "corne":
    case "flocon":
      return new Flyer(b, shelf);
    case "raie":
      return new Ray(b, shelf);
    case "murene":
    case "fendeur":
      return new Eel(b, shelf);
    case "argentule":
    case "aveugle":
    case "virgule":
      return new Fish(b, shelf);
    case "fondeur":
    case "chuchoteur":
    case "scaphandre":
    case "frigoriste":
      return new Biped(b, shelf);
    case "ombelle":
      return new Bell(b, shelf);
    case "voile":
      return new Veil(b, shelf);
    default:
      return new Flower(b, shelf);
  }
}
