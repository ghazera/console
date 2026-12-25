// The Iron Stag. Two tonnes: everything it does starts in the hind legs and ends in
// the antlers, and it is always announced.
import * as THREE from "three";
import { clamp, mix, noise, pulse, ramp, Rig, Spring, type Gait } from "../../common/motion";
import { TIMES } from "../sim/stag";
import type { World } from "../sim/state";
import type { Lamp, Lamps } from "./lamps";
import { Legs } from "./limbs";
import { costume, matter } from "./matter";
import { shades, type Shelf } from "./shelf";
import type { Pose } from "./traces";

const { sin, cos, PI, hypot, max, min, abs, atan2 } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const WALK: Gait = { length: 4.2, duty: 0.62, lift: 0.4 }, GALLOP: Gait = { length: 8.6, duty: 0.34, lift: 0.95 };
export class Colossus {
  readonly rig: Rig;
  readonly look = costume();
  /** Where the heart is, for its light. */
  readonly heart = V();
  /** Tips of both antlers, for sparks. */
  readonly horns = [V(), V()];
  private legs: Legs;
  private cycles = 0;
  private run = 0;
  private t = 0;
  private sleep = 1;
  private bone = { hx: 0, hy: 0, hz: 0, px: 0, py: 0, pz: 0, sx: 0, cx: 0, nx: 0, ny: 0, nz: 0, dx: 0, jaw: 0, open: 0, front: 0 };
  private jolt = new Spring(0, 90, 9);
  private rate = 0;
  private yawWas = 0;
  private plates: [Spring, Spring] = [new Spring(0, 60, 8), new Spring(0, 60, 8)];
  private lamp: Lamp;
  private glow = 0;
  constructor(shelf: Shelf, lamps: Lamps) {
    this.rig = new Rig(shelf.model("stag"), shelf.shape("stag"), matter("body", { look: this.look }));
    shades(this.rig.mesh, true);
    this.legs = new Legs(this.rig, [["BL", 0, 0], ["FL", 0.24, 0.5], ["BR", 0.5, 0.1], ["FR", 0.74, 0.62]]);
    this.lamp = lamps.fixed({ x: 0, y: -99, z: 0, color: "#ff8a3a", power: 60, reach: 26, on: () => this.glow });
  }
  struck(power: number) {
    this.jolt.v += (Math.random() < 0.5 ? -1 : 1) * 2.2 * min(1.5, power);
    this.look.sore.value = min(1, this.look.sore.value + 0.5);
  }
  update(w: World, p: Pose, dt: number, ground: (x: number, z: number, y: number) => number) {
    const s = w.stag, { rig, bone: o } = this, m = rig.mesh, t = (this.t += dt), ease = (k: number) => 1 - Math.exp(-dt * k), speed = hypot(s.vx, s.vz), at = s.t, c = cos(p.yaw), n = sin(p.yaw);
    m.position.set(p.x, p.y + s.lift, p.z);
    m.rotation.y = p.yaw;
    const turn = ((p.yaw - this.yawWas + PI * 3) % (2 * PI)) - PI;
    this.yawWas = p.yaw;
    this.rate += (turn / max(dt, 0.004) - this.rate) * ease(5);
    this.jolt.to(0, dt);
    this.run += (clamp((speed - 5) / 5) - this.run) * ease(6);
    const gait: Gait = { length: mix(WALK.length, GALLOP.length, this.run), duty: mix(WALK.duty, GALLOP.duty, this.run), lift: mix(WALK.lift, GALLOP.lift, this.run) }, on = s.engaged && !["dead", "leave"].includes(s.mood);
    this.cycles += (speed * dt) / gait.length;
    const phase = this.cycles * 2 * PI, sleeping = s.mood === "asleep" ? 1 : s.mood === "wake" ? 1 - ramp(0.5, 2.7, at) : s.mood === "leave" && speed < 0.2 ? 0.6 : 0;
    this.sleep += (sleeping - this.sleep) * ease(s.mood === "wake" ? 9 : 2);
    // --- The pose each mood asks for ----------------------------------------------------------
    const g = { hx: 0, hy: sin(t * 1.3) * 0.03, hz: 0, px: 0, py: 0, pz: 0, sx: 0, cx: 0, nx: 0.08 * sin(t * 0.9), ny: 0, nz: 0, dx: 0, jaw: 0, open: s.phase === 3 ? 0.75 + 0.1 * sin(t * 1.55 * 2 * PI) : 0, front: 0 };
    let snap = 6, stare = on ? 1 : 0, paw = 0;
    const roar = (e: number) => {
      g.nx -= e * 0.75;
      g.dx -= e * 0.55;
      g.jaw += e * (0.65 + 0.1 * sin(t * 38));
      g.nz += sin(t * 9) * 0.05 * e;
      g.cx -= e * 0.1;
    };
    switch (s.mood) {
      case "wake":
        // Rises rear first, shakes off what grew on it, and calls.
        g.pz = sin(t * 26) * 0.05 * pulse(at, 2.2, 2.4, 2.8, 3.1);
        roar(pulse(at, 2.9, 3.3, 4.7, 5.3));
        stare = ramp(4.6, 5.3, at);
        break;
      case "turn":
        g.hy -= 0.3 * pulse(at, 0, 0.6, 1.1, 1.6);
        g.px = -0.28 * pulse(at, 0.9, 1.4, 2.2, 3);
        g.front = pulse(at, 0.9, 1.35, 1.45, 1.6) * 0.8;
        g.pz = sin(t * 30) * 0.035 * pulse(at, 0, 0.3, 1.2, 1.6);
        roar(pulse(at, 1.3, 1.6, 2.6, 3.2));
        stare = 0;
        snap = 9;
        break;
      case "swipe": {
        const wind = pulse(at, 0, 0.55, 0.62, 0.8), out = pulse(at, 0.66, 0.84, 1, 1.5);
        g.nx = 0.75 * wind + 0.95 * out;
        g.ny = -s.side * wind * 0.8 + s.side * out * 1;
        g.nz = s.side * (wind * 0.45 - out * 0.55);
        g.py = -s.side * wind * 0.2 + s.side * out * 0.28;
        g.hz = out * 0.5 - wind * 0.35;
        g.cx = 0.18 * (wind + out);
        g.dx = -0.25 * out;
        stare = 0;
        snap = 16;
        break;
      }
      case "stomp": {
        const up = pulse(at, 0, 0.72, 0.8, 0.95), down = pulse(at, 0.86, 0.96, 1.1, 1.6);
        g.px = -0.62 * up + 0.12 * down;
        g.hy = -0.35 * up - 0.3 * down;
        g.hz = -0.4 * up;
        g.front = up;
        g.nx = -0.2 * up + 0.5 * down;
        snap = at > 0.8 && at < 1.05 ? 30 : 10;
        stare = 0;
        break;
      }
      case "kick": {
        const load = pulse(at, 0, 0.3, 0.38, 0.5), out = pulse(at, 0.42, 0.52, 0.62, 0.95);
        g.px = 0.12 * load + 0.42 * out;
        g.hy = -0.15 * load + 0.35 * out;
        g.nx = 0.5 * (load + out);
        paw = -out;
        snap = 18;
        stare = 0;
        break;
      }
      case "charge": {
        const aim = ramp(0, 0.7, at);
        g.nx = 0.85 * aim;
        g.dx = 0.12 * aim;
        g.cx = 0.16 * aim;
        g.hy = -0.22 * aim * (at < 1.15 ? 1 : 0.4);
        g.hz = at < 1.15 ? -0.4 * aim : 0.1;
        paw = at < 1.05 ? pulse((at * 1.9) % 1, 0, 0.3, 0.45, 0.9) : 0;
        g.jaw = 0.12;
        stare = 0;
        snap = 9;
        break;
      }
      case "stunned": {
        // Down on its knees, flank open, breath short.
        const down = ramp(0, 0.35, at) * (1 - ramp(TIMES.stunned - 0.9, TIMES.stunned, at));
        g.px = 0.3 * down;
        g.hy = -0.85 * down;
        g.pz = 0.14 * down + 0.04 * sin(t * 5) * down;
        g.nx = 0.55 * down;
        g.ny = 0.5 * sin(t * 2.4) * down;
        g.nz = 0.3 * sin(t * 2.4 + 1) * down;
        g.jaw = (0.25 + 0.15 * sin(t * 6)) * down;
        g.open = max(g.open, down);
        stare = 0;
        break;
      }
      case "bolts": {
        const e = pulse(at, 0, 0.7, 2.5, 3.2);
        g.nx = -0.7 * e;
        g.dx = -0.35 * e;
        g.jaw = 0.4 * e;
        g.cx = -0.12 * e;
        g.nz = sin(t * 40) * 0.02 * e;
        stare = 1 - e;
        break;
      }
      case "roots": {
        const up = pulse(at, 0, 0.6, 0.8, 0.98), down = pulse(at, 0.92, 1.05, 1.9, 2.5);
        g.nx = -0.35 * up + 1.05 * down;
        g.dx = 0.25 * down;
        g.hy = -0.45 * down;
        g.px = -0.12 * up + 0.22 * down;
        g.front = up * 0.35;
        stare = 0;
        snap = 14;
        break;
      }
      case "leap": {
        const load = pulse(at, 0, 0.45, 0.62, 0.75), air = pulse(at, 0.66, 0.85, 1.3, 1.46), land = pulse(at, 1.42, 1.5, 1.7, 2.2);
        g.hy = -0.75 * load - 0.7 * land;
        g.px = 0.15 * load - 0.45 * pulse(at, 0.68, 0.85, 1, 1.25) + 0.3 * pulse(at, 1.1, 1.3, 1.4, 1.6);
        g.nx = 0.3 * load - 0.2 * air + 0.55 * land;
        g.front = air;
        paw = 0;
        snap = 18;
        stare = 0;
        break;
      }
      case "dead": {
        // Kneels, looks at them once, and lies down for good.
        const knees = ramp(0.4, 1.6, at), lie = ramp(2.6, 4.2, at);
        g.hy = -0.7 * knees - 1.15 * lie;
        g.px = 0.3 * knees * (1 - lie);
        g.pz = 0.5 * lie;
        g.nx = 0.5 * pulse(at, 0, 0.8, 1.4, 2.2) + 0.9 * lie;
        g.nz = 0.35 * lie;
        g.jaw = 0.2 * lie;
        g.open = 0.8 * (1 - lie * 0.4);
        snap = 5;
        stare = 0;
        break;
      }
    }
    const k = ease(snap);
    for (const key of Object.keys(g) as (keyof typeof g)[]) o[key] += (g[key] - o[key]) * k;
    // --- Bones ---------------------------------------------------------------------------------------
    const front = ground(p.x + n * 1.2, p.z + c * 1.2, p.y), back = ground(p.x - n * 1.6, p.z - c * 1.6, p.y), slope = s.lift > 0.1 ? 0 : clamp(atan2(front - back, 2.8), -0.3, 0.3), r = this.run, lie = this.sleep;
    const hips = rig.get("hips"), rest = rig.rest.get("hips")!;
    hips.position.set(o.hx, rest.y + o.hy + (sin(phase + 0.6) * 0.3 * r - abs(cos(phase)) * 0.06 * (1 - r)) * min(1, speed / 2) - lie * 1.75, rest.z + o.hz);
    hips.quaternion.setFromEuler(new THREE.Euler(o.px - slope + sin(phase) * 0.1 * r, o.py * 0.4, o.pz + clamp(-this.rate * 0.05, -0.16, 0.16) + this.jolt.x * 0.05, "YXZ"));
    rig.turn("spine", o.sx - sin(phase + 0.5) * 0.13 * r, o.py * 0.6 + clamp(this.rate * 0.1, -0.2, 0.2), 0);
    rig.turn("chest", o.cx + sin(phase + 1.2) * 0.1 * r + sin(t * 1.3) * 0.01, o.py * 0.6 + clamp(this.rate * 0.1, -0.2, 0.2), this.jolt.x * 0.04);
    const h = w.heroes[s.foe], look = h?.here && stare > 0.1 ? rig.inside({ x: h.x, y: h.y + 1, z: h.z }) : null;
    if (look) rig.gaze([["neck", 0.3], ["neck2", 0.25], ["head", 0.45]], look, 0.9, 0.7, ease(3 * stare), 0);
    if (!look || o.nx > 0.3 || stare < 0.1) {
      const sag = lie * 0.7;
      rig.turn("neck", o.nx * 0.55 + sag, o.ny * 0.4 + lie * 0.35, o.nz * 0.4, ease(20));
      rig.turn("neck2", o.nx * 0.45 + sag, o.ny * 0.35 + lie * 0.35, o.nz * 0.4, ease(20));
      rig.turn("head", o.dx + (o.nx > 0.3 ? -0.1 : 0) + lie * 0.3 + noise(t * 0.4) * 0.05, o.ny * 0.25, o.nz * 0.3, ease(20));
    }
    rig.turn("jaw", o.jaw, 0, 0);
    rig.turn("tail", 0.1 + 0.05 * sin(t * 2) - r * 0.5, sin(t * 1.4) * 0.3, 0, ease(6));
    rig.turn("tail2", 0.1 - r * 0.2, sin(t * 1.4 - 0.8) * 0.35, 0, ease(6));
    // The plates: torn off by the columns, or thrown open by the heart.
    for (const [i, side] of (["L", "R"] as const).entries()) {
      const gone = s.shell <= i, d = i ? -1 : 1, plate = rig.get(`plate${side}`), a = this.plates[i].to(gone ? 1 : 0, dt);
      plate.quaternion.setFromEuler(new THREE.Euler(0, d * o.open * 0.55, d * (o.open * 0.4 + a * 0.5)));
      plate.scale.setScalar(max(0.001, 1 - ramp(0.55, 1, a)));
      plate.position.copy(rig.rest.get(`plate${side}`)!).add(V(d * a * 0.9, -a * 1.2, 0));
    }
    const beat = s.phase === 3 || s.mood === "stunned" ? pulse(s.phase === 3 ? s.beat % 1 : (t * 1.2) % 1, 0, 0.1, 0.16, 0.55) : 0, shown = clamp(o.open * 1.3);
    rig.get("heart").scale.setScalar(1 + beat * 0.28 * (0.4 + shown));
    // --- Legs -----------------------------------------------------------------------------------------
    const planted = s.lift < 0.1 && this.sleep < 0.98;
    if (planted) {
      this.legs.walk(p, s.vx, s.vz, p.yaw, this.cycles, gait, r, (x, z) => ground(x, z, p.y), dt);
      this.legs.stand(1, true);
    } else this.legs.feet.reset();
    const fold = (name: string, a: number, b: number, e: number, weight: number) => {
      rig.turn(`leg${name}`, a, 0, 0, weight);
      rig.turn(`shin${name}`, b, 0, 0, weight);
      rig.turn(`foot${name}`, e, 0, 0, weight);
    };
    if (o.front > 0.02) {
      fold("FL", -1.05 + 0.15 * sin(t * 7), 1.35, 0.7, clamp(o.front * 1.2));
      fold("FR", -0.8 - 0.15 * sin(t * 7), 1.2, 0.7, clamp(o.front * 1.2));
    }
    if (s.lift > 0.1) {
      fold("BL", 0.75, -0.5, 0.8, 1);
      fold("BR", 0.6, -0.35, 0.8, 1);
    }
    if (paw > 0.02) fold("FR", -0.55, 0.95, 0.5, paw);
    if (paw < -0.02) {
      fold("BL", 1.25, -0.45, 0.9, -paw);
      fold("BR", 1.1, -0.45, 0.9, -paw);
    }
    if (this.sleep > 0.02 || s.mood === "dead") {
      const e = max(this.sleep, s.mood === "dead" ? ramp(2.4, 4, at) : 0);
      fold("FL", -1.35, 2.35, 0.5, e);
      fold("FR", -1.35, 2.35, 0.5, e);
      fold("BL", -0.95, 1.6, -0.6, e);
      fold("BR", -0.95, 1.6, -0.6, e);
    }
    // --- Light ------------------------------------------------------------------------------------------
    m.updateMatrixWorld();
    rig.get("heart").getWorldPosition(this.heart);
    const head = rig.get("head");
    head.localToWorld(this.horns[0].set(1.15, 1.7, -0.3));
    head.localToWorld(this.horns[1].set(-1.15, 1.7, -0.3));
    const dying = s.mood === "dead" ? 1 - ramp(3, 9, at) : 1, power = (s.engaged ? 1 : 0.16 + 0.08 * sin(t * 1.1)) * dying * (1 - this.sleep * 0.75), rage = s.phase === 3 ? 1 : s.phase === 2 ? 0.5 : 0;
    this.glow = power * (0.25 + shown * 0.8 + beat * 0.7);
    Object.assign(this.lamp, { x: this.heart.x, y: this.heart.y - 0.2, z: this.heart.z });
    this.look.spark.value = power * (0.6 + 0.5 * beat + 0.3 * shown + (s.mood === "bolts" ? 0.8 * pulse(at, 0, 0.8, 2.6, 3.2) : 0));
    this.look.alarm.value.setRGB(1, mix(1, 0.5, rage), mix(1, 0.32, rage));
    this.look.sore.value = max(0, this.look.sore.value - dt * 3);
  }
  release(lamps: Lamps) {
    lamps.remove(this.lamp);
    this.rig.dispose(true);
  }
}
