// The explorers: feet that hold the ground, hands that hold things, and every gesture
// drawn between two poses. Nothing is recorded: it all follows what the body does.
import * as THREE from "three";
import { clamp, mix, noise, pulse, ramp, Rig, Spring } from "../../common/motion";
import { item, type ItemId, type Swing } from "../data/items";
import type { Look } from "../data/looks";
import { lampOn } from "../sim/bag";
import { pace } from "../sim/pace";
import type { Hero, World } from "../sim/state";
import type { Lamp, Lamps } from "./lamps";
import { costume, matter, type Dressed } from "./matter";
import { Mould, moved } from "./mould";
import { shades, type Shelf } from "./shelf";
import { dye, paints } from "./skin";
import { Stride } from "./stride";
import type { Pose as Trace } from "./traces";

const { sin, cos, PI, hypot, max, min, abs, floor } = Math;
/** Everything the upper body does, in the space of the chest. Hands count from between the shoulders. */
interface Pose {
  r: THREE.Vector3;
  l: THREE.Vector3;
  /** Which way each elbow points. */
  pr: THREE.Vector3;
  pl: THREE.Vector3;
  /** What the right hand holds: tilt forward, turn, roll around itself. */
  tilt: number;
  turn: number;
  roll: number;
  /** Hips: height, forward, sideways; pitch, yaw, roll. */
  hips: number[];
  chest: number[];
}
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
type Key = [at: number, x: number, y: number, z: number, tilt: number, turn: number, roll: number, twist: number, bow: number, drop: number];
/** Strokes, from rest to rest. 0 start, 1 the blow lands, 2 the end. Right-handed: x < 0 is the right side. */
const STROKES: Record<string, Key[]> = {
  chop: [[0, -0.2, -0.3, 0.26, 0.9, 0, 0, 0, 0, 0], [0.6, -0.26, 0.26, -0.06, -0.75, 0.1, 0, -0.5, -0.14, -0.02], [1, -0.04, -0.12, 0.5, 1.75, 0.1, 0, 0.4, 0.34, 0.08], [1.25, 0.04, -0.3, 0.42, 2.15, 0.15, 0, 0.5, 0.42, 0.1], [2, -0.2, -0.3, 0.26, 0.9, 0, 0, 0, 0, 0]],
  right: [[0, -0.2, -0.3, 0.26, 0.9, 0, 0, 0, 0, 0], [0.6, -0.5, -0.02, -0.06, 1.1, -1.6, 1.5, -0.85, 0, -0.02], [1, 0, -0.14, 0.5, 1.5, 0, 1.5, 0.15, 0.1, 0.06], [1.3, 0.38, -0.2, 0.26, 1.5, 1.35, 1.5, 0.8, 0.12, 0.07], [2, -0.2, -0.3, 0.26, 0.9, 0, 0, 0, 0, 0]],
  left: [[0, -0.2, -0.3, 0.26, 0.9, 0, 0, 0, 0, 0], [0.6, 0.36, -0.02, 0.2, 1, 1.5, -1.5, 0.8, 0, -0.02], [1, 0, -0.12, 0.52, 1.5, 0, -1.5, -0.1, 0.1, 0.06], [1.3, -0.42, -0.18, 0.22, 1.5, -1.4, -1.5, -0.7, 0.1, 0.06], [2, -0.2, -0.3, 0.26, 0.9, 0, 0, 0, 0, 0]],
  smash: [[0, -0.12, -0.26, 0.3, 0.8, 0, 0, 0, 0, 0], [0.62, -0.06, 0.4, -0.02, -1.1, 0, 0, -0.2, -0.3, -0.05], [1, -0.02, -0.26, 0.46, 1.9, 0, 0, 0.12, 0.62, 0.2], [1.3, -0.02, -0.34, 0.42, 2.05, 0, 0, 0.12, 0.66, 0.22], [2, -0.12, -0.26, 0.3, 0.8, 0, 0, 0, 0, 0]],
  thrust: [[0, -0.22, -0.3, 0.2, 1.2, 0, 0, 0, 0, 0], [0.6, -0.3, -0.18, -0.16, 1.5, 0.05, 0, -0.7, -0.05, 0.04], [1, -0.06, -0.1, 0.5, 1.52, 0, 0, 0.5, 0.2, 0.09], [1.2, -0.05, -0.12, 0.48, 1.52, 0, 0, 0.5, 0.2, 0.09], [2, -0.22, -0.3, 0.2, 1.2, 0, 0, 0, 0, 0]],
  plunge: [[0, -0.12, 0.3, 0, -0.9, 0, 0, 0, -0.2, 0], [0.5, -0.04, 0.42, -0.02, -1.2, 0, 0, 0, -0.35, 0], [1, 0, -0.34, 0.42, 2.1, 0, 0, 0, 0.75, 0.3], [1.5, 0, -0.36, 0.4, 2.15, 0, 0, 0, 0.78, 0.32], [2, -0.2, -0.3, 0.26, 0.9, 0, 0, 0, 0, 0]],
};
function stroke(keys: Key[], at: number): Key {
  let i = 1;
  while (i < keys.length - 1 && keys[i][0] < at) i++;
  const a = keys[i - 1], b = keys[i], u = clamp((at - a[0]) / (b[0] - a[0]));
  // Slow to rise, sudden to fall.
  const e = b[0] === 1 ? u * u : u * u * (3 - 2 * u);
  return a.map((v, k) => mix(v, b[k], e)) as Key;
}
/** A hanging arm: swung at the shoulder, folded at the elbow. Where the hand is, from between the shoulders. */
function arm(side: 1 | -1, swing: number, fold: number, out: number, far: number, wide: number, to: THREE.Vector3) {
  const a = far * 0.52, b = far * 0.48, over = clamp(swing + fold - 0.9) * 0.34;
  return to.set(side * (wide + a * sin(out) + b * (sin(out) * 0.5 - over)), -a * cos(out) * cos(swing) - b * cos(swing + fold), a * sin(swing) + b * sin(swing + fold));
}
const q0 = new THREE.Quaternion(), e0 = new THREE.Euler(), v0 = V();
/** What the walk adds to the hands, this very instant. */
const wave = { r: V(), l: V() };

const HATS = ["", "hat-1", "hat-2", "hat-3", "hat-4", "hat-5", "hat-6"];
const ARMOUR: Record<string, string> = { hidesuit: "w-hide-chest", ironsuit: "w-iron-chest", sealsuit: "w-seal-chest", ashsuit: "w-ash-chest", silksuit: "w-silk-chest", hood: "w-hood-head", helm: "w-helm-head", mask: "w-mask-head", ashhood: "w-ash-head", lamphelm: "w-lamp-head", divesuit: "w-dive-chest", woolsuit: "w-wool-chest", thermsuit: "w-therm-chest", bellhelm: "w-bell-head", rebreather: "w-rebreather-head", woolhood: "w-wool-head" };
/** Hair under a hat lies flat on the skull. `line` is where the hat begins. */
const squash = (line: number) => (p: THREE.Vector3) => {
  const x = p.x / 0.085, y = (p.y - 1.704) / 0.097, z = (p.z + 0.018) / 0.104, r = hypot(x, y, z), k = ramp(line - 0.012, line + 0.012, p.y - max(0, p.z) * 0.05), flat = min(1, 1.02 / max(r, 0.01));
  p.set(p.x * mix(1, flat, k), 1.704 + (p.y - 1.704) * mix(1, flat, k), -0.018 + (p.z + 0.018) * mix(1, flat, k));
};
const PRESSED: Record<number, (p: THREE.Vector3) => void> = { 1: squash(1.706), 2: squash(1.733), 4: squash(1.738) };
export class Folk {
  readonly rig: Rig;
  readonly root: THREE.SkinnedMesh;
  readonly look: Dressed;
  /** Where the tip of what it holds is, in the world: flames, sparks, trails. */
  readonly tip = V();
  readonly hand = V();
  private grip = new THREE.Group();
  private off = new THREE.Group();
  private arrow = new THREE.Group();
  private wing: THREE.Mesh;
  private body: THREE.MeshStandardMaterial;
  private clay: Mould;
  /** Everything it carries on itself: what for, which model, and the clay it is made of. */
  private pieces = new Map<string, { name: string; mould: Mould; mesh: THREE.Mesh }>();
  private worn = { body: "", head: "" };
  /** How much higher than usual its hips and ankles are. */
  private tall = 0;
  private ankle = 0.1;
  /** Length of its arms, and how far from the middle they begin. */
  private reach = 0.5;
  private broad = 0.175;
  private holding = "";
  private guarding = "";
  readonly legs = new Stride();
  /** Counted in steps, like the rules do, but smoothly. */
  private steps = 0;
  /** How much of the walk the arms still show under what else they do. */
  private free = { r: 1, l: 1, all: 1 };
  /** The legs under the rules of the ground: 0 when something else moves them. */
  private stood = 1;
  /** Speed as the body feels it: late. What is missing is what pushes it back or throws it forward. */
  private slow = { x: 0, z: 0 };
  private yWas = 0;
  private climb = 0;
  private tired = 0;
  private pack = new Spring(0, 210, 11);
  private sink = 0;
  private sight = V(0, 1.6, 9);
  /** Set for a body shown on a turntable: its feet turn with it. */
  stiff = false;
  private now: Pose = { r: V(-0.26, -0.44, 0.1), l: V(0.26, -0.44, 0.1), pr: V(-0.4, -0.3, -1), pl: V(0.4, -0.3, -1), tilt: 0.9, turn: 0, roll: 0, hips: [0, 0, 0, 0, 0, 0], chest: [0, 0, 0] };
  private lean = new Spring(0, 90, 14);
  private side = new Spring(0, 60, 11);
  private drop = new Spring(0, 220, 17);
  private jolt = new Spring(0, 160, 12);
  private twist = new Spring(0, 160, 12);
  private air = 0;
  private yawWas = 0;
  private landed = 0;
  private blink = 2;
  private fallen = 0;
  private spin = 0;
  private shelf: Shelf;
  private torch: Lamp;
  private lantern: Lamp;
  /** The lamp on a helmet: a pool of light ahead of the eyes. */
  private beam: Lamp[];
  private night = 0;
  readonly hero: Hero;
  /** What it wears right now. */
  outfit: Look | null = null;
  constructor(hero: Hero, shelf: Shelf, lamps: Lamps) {
    this.hero = hero;
    this.blink = 1.4 + hero.id * 1.7;
    this.shelf = shelf;
    this.look = { ...costume(), paints: paints() };
    this.body = matter("folk", { look: this.look });
    const model = shelf.model("explorer");
    this.clay = new Mould(shelf.shape("explorer"), V());
    this.rig = new Rig(model, this.clay.geometry, this.body);
    this.root = this.rig.mesh;
    shades(this.root, false);
    this.wing = this.put("wing", "wing", "chest", this.body).mesh;
    this.wing.position.set(0, 0.62, -0.05);
    this.wing.visible = false;
    this.put("pack", "pack", "chest", this.body);
    this.wear(hero.look);
    this.root.add(this.grip, this.off, this.arrow);
    this.torch = lamps.fixed({ x: 0, y: -99, z: 0, color: "#ff9a48", power: 17, reach: 19, on: () => (this.holding === "torch" ? 0.9 + 0.1 * noise(performance.now() / 90, hero.id) : 0) });
    this.lantern = lamps.fixed({ x: 0, y: -99, z: 0, color: "#ffe2b8", power: 4.2, reach: 11, on: (n) => (this.night = n) * (this.holding === "torch" ? 0.25 : 1) * (hero.state === "dead" ? 0 : 1) });
    this.beam = [30, 22].map((power, i) => lamps.fixed({ x: 0, y: -99, z: 0, color: "#fff1d6", power, reach: i ? 26 : 15, on: () => (lampOn(hero) && hero.state !== "dead" ? 1 : 0) }));
  }
  release(lamps: Lamps) {
    lamps.remove(this.torch);
    lamps.remove(this.lantern);
    this.beam.forEach((l) => lamps.remove(l));
    this.pieces.forEach((p) => p.mould.dispose());
    this.clay.dispose();
    this.body.dispose();
    this.rig.dispose(true);
  }
  /** Puts a model on a joint, or takes it off when `name` is empty. */
  private put(slot: string, name: string, bone: string, material?: THREE.Material, press?: (p: THREE.Vector3) => void) {
    const old = this.pieces.get(slot), key = `${name}${press ? this.hero.look.pick.hat : ""}`;
    if (old && old.name === key) return old;
    if (old) {
      old.mesh.removeFromParent();
      old.mould.dispose();
      this.pieces.delete(slot);
    }
    if (!name || !this.shelf.has(name)) return null!;
    // Long clothes bend with the legs: they share the bones of the body.
    const bends = !!this.shelf.model(name).bones, mould = new Mould(this.shelf.shape(name), bends ? V() : this.joint(bone), press);
    const mesh = bends ? new THREE.SkinnedMesh(mould.geometry, material ?? this.shelf.thing) : new THREE.Mesh(mould.geometry, material ?? this.shelf.thing), piece = { name: key, mould, mesh };
    if (mesh instanceof THREE.SkinnedMesh) {
      mesh.bind(this.root.skeleton, new THREE.Matrix4());
      mesh.frustumCulled = false;
      this.root.add(mesh);
    } else this.rig.get(bone).add(mesh);
    shades(mesh, false);
    mould.shape(this.hero.look.form);
    this.pieces.set(slot, piece);
    return piece;
  }
  /** Where a joint was before anybody pulled on it. */
  private joint(name: string) {
    const b = this.shelf.model("explorer").bones!.find((o) => o.name === name)!;
    return V(b.x, b.y, b.z);
  }
  /** Takes a new look, at any time: only what changed is made again. */
  wear(look: Look) {
    const { pick, form } = look;
    this.hero.look = this.outfit = look;
    dye(this.look.paints!, look);
    const bones = this.shelf.model("explorer").bones!, at = bones.map((b) => moved(form, V(b.x, b.y, b.z)));
    bones.forEach((b, i) => {
      const bone = this.rig.get(b.name), up = b.parent >= 0 ? at[b.parent] : V(), rest = this.rig.rest.get(b.name)!.copy(at[i]).sub(up);
      bone.position.copy(rest);
      this.root.skeleton.boneInverses[i].makeTranslation(-at[i].x, -at[i].y, -at[i].z);
    });
    this.tall = at[0].y - 0.95;
    this.ankle = at[bones.findIndex((b) => b.name === "footL")].y;
    const joint = (name: string) => at[bones.findIndex((b) => b.name === name)], [a, b, c] = ["armL", "foreL", "handL"].map(joint);
    this.broad = a.x;
    this.reach = (a.distanceTo(b) + b.distanceTo(c)) * 0.99;
    this.clay.shape(form);
    const hat = HATS[pick.hat];
    this.put("hair", pick.hair ? `hair-${pick.hair}` : "", "head", this.body, PRESSED[pick.hat]);
    this.put("beard", pick.beard > 1 ? `beard-${pick.beard}` : "", "head", this.body);
    this.put("hat", hat, "head", this.body);
    this.put("glasses", pick.glasses ? `glasses-${pick.glasses}` : "", "head", this.body);
    this.put("rings", pick.rings ? `rings-${pick.rings}` : "", "head", this.body);
    this.put("suit", pick.suit ? `suit-${pick.suit}` : "", "chest", this.body);
    this.pieces.forEach((p) => p.mould.shape(form));
    this.cover();
  }
  /** What armour hides. */
  private cover() {
    const { head, body } = this.worn, show = (slot: string, on: boolean) => {
      const p = this.pieces.get(slot);
      if (p) p.mesh.visible = on;
    };
    show("hair", !head || head === "mask");
    show("hat", !head);
    show("glasses", !head);
    show("beard", head !== "mask");
    show("suit", !body);
  }
  /** A blow taken: the body gives in the direction it came from. */
  struck(from: number, power: number) {
    const a = from - this.root.rotation.y;
    this.jolt.v -= cos(a) * 5 * power;
    this.twist.v += sin(a) * 5 * power;
    this.look.sore.value = 1;
  }
  private dress() {
    const h = this.hero, s = h.bag[h.held], d = s ? item(s.id) : null, id = s?.id ?? "", shield = (["targe", "buckler"] as ItemId[]).find((k) => h.bag.slice(0, 8).some((o) => o?.id === k)) ?? "", two = !!d?.weapon?.two || !!d?.bow;
    if (id !== this.holding) {
      this.holding = id;
      this.grip.clear();
      this.off.clear();
      this.arrow.clear();
      this.guarding = "";
      if (id && this.shelf.has(`i-${id}`)) (d?.bow ? this.off : this.grip).add(shades(this.shelf.mesh(`i-${id}`), false));
      if (d?.bow) this.arrow.add(shades(this.shelf.mesh("i-arrow"), false));
    }
    const arm = !two && !d?.build && d?.weapon ? shield : "";
    if (!d?.bow && arm !== this.guarding) {
      this.guarding = arm;
      this.off.clear();
      if (arm) this.off.add(shades(this.shelf.mesh(`i-${arm}`), false));
    }
    for (const slot of ["body", "head"] as const) {
      const g = h.gear[slot]?.id ?? "";
      if (this.worn[slot] === g) continue;
      this.worn[slot] = g;
      this.put(`gear-${slot}`, ARMOUR[g] ?? "", slot === "body" ? "chest" : "head");
      this.cover();
    }
  }
  /** `ground` gives the height of whatever a foot can stand on. */
  update(w: World, p: Trace, dt: number, ground: (x: number, z: number, y: number) => number) {
    const h = this.hero, { rig, now } = this, a = h.act, s = h.state, t = w.time, id = this.holding, d = id ? item(id as ItemId) : null, ease = (k: number) => 1 - Math.exp(-dt * k);
    this.dress();
    this.root.visible = !(s === "dead" && h.since > 2.6);
    this.root.position.set(p.x, p.y, p.z);
    this.root.rotation.y = p.yaw;
    const vx = h.vx, vz = h.vz, speed = hypot(vx, vz), c = cos(p.yaw), n = sin(p.yaw), up = s === "up", grounded = h.grounded || s !== "up";
    const rate = (p.yaw - this.yawWas + PI * 3) % (2 * PI) - PI;
    this.yawWas = p.yaw;
    const rolling = a?.kind === "roll" ? clamp(a.t / a.long) : -1, legs = this.legs, way = legs.way, stretch = pace(h), rung = up && !h.grounded && !!h.bumped && h.bumped.tag > 0 && w.pieces.get(h.bumped.tag)?.piece === "ladder";
    if (h.grounded && this.landed > 0.12) this.drop.v -= min(4.8, this.landed * 4);
    if (h.grounded && this.landed > 0) this.steps = h.stride;
    this.landed = h.grounded || !up || rung ? 0 : this.landed + dt;
    // The rules count the steps, and are heard; the picture follows them closely.
    if (grounded && up) this.steps += (speed * dt) / stretch;
    else if (s === "swim") this.steps += (speed * dt) / 1.6;
    this.steps = abs(h.stride - this.steps) > 0.7 ? h.stride : this.steps + (h.stride - this.steps) * ease(16);
    this.air += ((up && !h.grounded && !rung ? 1 : 0) - this.air) * ease(this.landed ? 20 : 12);
    // What the body feels of a start, a stop or a turn.
    this.slow.x += (vx - this.slow.x) * ease(4.6);
    this.slow.z += (vz - this.slow.z) * ease(4.6);
    const px = vx - this.slow.x, pz = vz - this.slow.z, surge = clamp((px * n + pz * c) * 0.072, -0.36, 0.26), bank = clamp((px * c - pz * n) * 0.06, -0.26, 0.26), dy = (p.y - this.yWas) / max(dt, 0.004);
    this.yWas = p.y;
    this.climb += ((grounded && up && speed > 0.6 && abs(dy) < 6 ? clamp(dy / speed, -0.7, 0.7) : 0) - this.climb) * ease(5);
    this.tired += ((h.stamina < 14 ? 1 : 0) - this.tired) * ease(2);
    const phase = this.steps * PI, spent = this.tired, breath = sin(t * mix(1.7, 4.4, spent)) * (1 + spent * 1.4), wade = up && w.land ? clamp((w.land.waterAt(p.z) - p.y) / 0.85) : 0, go = legs.go * (up && rolling < 0 ? 1 : 0), calm = (1 - legs.go) * (up ? 1 : 0), low = legs.sneak;
    this.lean.to(up && !rung ? way.lean * go * (1 - legs.back) * mix(1, 0.6, low) + surge + this.climb * 0.28 + wade * 0.08 : 0, dt);
    this.side.to(up ? -bank : 0, dt);
    this.drop.to(0, dt);
    this.jolt.to(0, dt);
    this.twist.to(0, dt);
    // --- What the body wants --------------------------------------------------------
    // The walk itself is not smoothed: it is drawn, and laid over everything else.
    const mid = cos(phase - PI * way.duty), beat = cos(phase), late = cos(phase - 0.32), hang = (side: 1 | -1, q: number, to: THREE.Vector3) => arm(side, mix(way.back, way.front, (1 + q) / 2), mix(way.foldBack, way.foldFront, (1 + q) / 2), way.out + wade * 0.7, this.reach, this.broad, to), size = min(1, legs.size);
    const shift = noise(t * 0.16, h.id + 5) * calm * (1 - low), limp = h.sprain > 0 ? max(0, -mid) * go : 0, dangle = (side: 1 | -1) => arm(side, mix(0.05 + spent * 0.1, 0.42, low), mix(0.32, 1.05, low), mix(0.16, 0.32, low), this.reach, this.broad, V());
    hang(-1, late, wave.r).sub(hang(-1, 0, v0)).multiplyScalar(go * size);
    hang(1, -late, wave.l).sub(hang(1, 0, v0)).multiplyScalar(go * size);
    const goal: Pose = {
      r: dangle(-1).lerp(hang(-1, 0, v0), go), l: dangle(1).lerp(hang(1, 0, v0), go), pr: V(-0.28, -0.15, -1), pl: V(0.28, -0.15, -1), tilt: 1.05, turn: 0, roll: 0,
      hips: [-mix(mix(0.014, 0.33, low), way.low, go), -0.07 * low - surge * 0.12, shift * 0.042, low * 0.2, legs.veer * 0.6 + shift * 0.06, shift * 0.075], chest: [0.02 + breath * 0.014 + low * 0.3 + spent * 0.14 - this.drop.x * 1.5, -legs.veer * 0.6, -shift * 0.1 + limp * 0.12],
    };
    let snap = 12, feet = up && rolling < 0 && !rung ? 1 : 0, gaze = 1, freeR = 1, freeL = 1;
    if (id) {
      goal.pr.set(-0.6, -0.35, -0.8);
      freeR = d?.weapon ? (d.weapon.two ? 0.3 : 0.5) : id === "torch" || d?.bow ? 0.16 : 0.32;
    }
    if (id && d?.weapon) {
      goal.r.set(-0.24, -0.36 + legs.run * go * 0.05 + breath * 0.004, 0.2 - legs.run * go * 0.05);
      // Out to the side, where the one behind the camera can see it.
      goal.tilt = mix(0.8, 0.5, legs.sprint);
      goal.turn = h.guarding ? 0.12 : -0.85;
      if (d.weapon.two) {
        goal.r.set(-0.2, -0.38, 0.2);
        goal.tilt = 0.25;
        goal.turn = 0.12;
      }
    } else if (id === "torch" || d?.bow) goal.r.set(-0.24, -0.2, 0.3);
    else if (id) goal.r.set(-0.2, -0.3, 0.3);
    if (id === "torch") goal.tilt = 0.35 - legs.sprint * 0.2;
    if (d?.bow) goal.l.set(0.24, -0.34, 0.2);
    if (this.guarding) goal.l.set(0.24 + legs.sprint * 0.06, -0.3 + legs.run * 0.05 + legs.sprint * 0.08, 0.2);
    if (d?.bow || this.guarding) {
      goal.pl.set(0.6, -0.35, -0.8);
      freeL = 0.4;
    }
    if (this.air > 0.02 && up && rolling < 0) {
      // Arms throw the body up, balance it, then wait for the ground.
      const push = ramp(2.4, 5.8, h.vy), fall = ramp(0.5, 8, -h.vy), split = clamp((speed - 1) / 3.5) * (1 - fall * 0.7), lead = Math.ceil(this.steps - 1e-3) % 2 ? -1 : 1, wild = ramp(6, 12, -h.vy), k = this.air;
      for (const side of [-1, 1] as const) {
        const over = side === -lead ? 1 : -1, o = arm(side, mix(mix(0.25, 0.95, push), over > 0 ? 0.95 : -0.85, split), mix(1.15, over > 0 ? 1.35 : 0.8, split), 0.45 + fall * 0.5, this.reach, this.broad, V()), spin = t * 12 + side;
        o.lerp(v0.set(side * 0.43, 0.08 + sin(spin) * 0.16 * wild, 0.1 + cos(spin) * 0.18 * wild), fall * 0.8);
        (side < 0 ? goal.r : goal.l).lerp(o, k * (side < 0 ? (id ? 0.45 : 0.95) : this.guarding || d?.bow ? 0.5 : 0.95));
      }
      goal.chest[0] += (0.16 - push * 0.3 + fall * 0.08) * k;
      goal.chest[1] += lead * split * 0.22 * k;
      snap = 16;
    }
    if (rung) {
      // Hand over hand.
      const beat = sin(p.y * 7.4);
      goal.r.set(-0.15, 0.3 + beat * 0.17, 0.34);
      goal.l.set(0.15, 0.3 - beat * 0.17, 0.34);
      goal.hips[5] = beat * 0.07;
      goal.hips[2] = beat * 0.03;
      goal.hips[1] = -0.04;
      freeR = freeL = 0;
      snap = 18;
    }
    // --- Guard, aim ------------------------------------------------------------------
    let tall = clamp(h.eyePitch, -0.9, 0.9);
    if (h.guarding && up) {
      if (this.guarding) {
        goal.l.set(0.08, -0.08, 0.42);
        goal.chest[1] = -0.35;
        goal.hips[0] -= 0.07;
      } else {
        goal.r.set(-0.2, -0.06, 0.34);
        goal.l.set(0.2, 0.06, 0.34);
        goal.tilt = 0.25;
        goal.turn = 0;
        goal.roll = 0;
        goal.hips[0] -= 0.06;
        // Across the body, like a bar.
        goal.turn = PI / 2;
        goal.tilt = 1.2;
      }
      goal.pr.set(-0.75, -0.5, -0.6);
      goal.pl.set(0.75, -0.5, -0.6);
      freeR = freeL = 0.12;
      snap = 24;
    } else tall *= h.aiming || h.charge > 0 ? 1 : 0;
    const drawing = !!d?.bow && (h.charge > 0 || h.aiming);
    if (drawing) {
      const k = h.charge;
      goal.l.set(0.06, 0.03 + tall * 0.44, 0.5);
      goal.r.set(mix(-0.02, -0.17, k), 0.02 + tall * 0.3, mix(0.34, 0.02, k));
      goal.chest = [-tall * 0.2, -0.75, 0];
      goal.hips[4] = -0.35 + legs.veer * 0.4;
      goal.pr.set(-0.75, -0.1, -0.6);
      goal.pl.set(0.75, -0.5, -0.6);
      freeR = freeL = 0;
      snap = 20;
    } else if (h.charge > 0.02 && d?.weapon) {
      // A blow held back.
      const keys = STROKES[strokeOf(d.weapon.swing, 0)], k = stroke(keys, 0.62), e = ramp(0, 0.4, h.charge), shiver = sin(t * 46) * 0.006 * h.charge;
      goal.r.lerp(V(k[1] + shiver, k[2], k[3] - 0.04 * h.charge), e);
      goal.tilt = mix(goal.tilt, k[4], e);
      goal.turn = mix(goal.turn, k[5], e);
      goal.roll = mix(goal.roll, k[6], e);
      goal.chest[1] = k[7] * 1.25 * e;
      goal.chest[0] = k[8] * e;
      goal.hips[0] -= 0.08 * e;
      goal.pr.set(-0.75, -0.5, -0.6);
      freeR = 0;
      snap = 16;
    }
    // --- Gestures ---------------------------------------------------------------------
    let direct = 0;
    if (a && up) {
      const k = clamp(a.t / a.long);
      if (a.kind !== "roll") {
        freeR = freeL = 0;
        goal.pr.set(-0.75, -0.5, -0.6);
        goal.pl.set(0.75, -0.5, -0.6);
      }
      if (a.kind === "light" || a.kind === "heavy" || a.kind === "plunge") {
        const at = a.t < a.hit ? a.t / a.hit : 1 + (a.t - a.hit) / max(0.05, a.long - a.hit), weapon = a.item ? item(a.item as ItemId).weapon : undefined, keys = STROKES[a.kind === "plunge" ? "plunge" : a.kind === "heavy" ? (weapon?.swing === "thrust" ? "thrust" : "smash") : strokeOf(weapon?.swing ?? "slash", a.step)];
        // A held blow starts from its highest point.
        const o = stroke(keys, a.kind === "heavy" && at < 1 ? 0.6 + at * 0.4 : at), big = a.kind === "heavy" || a.step === 2 ? 1.2 : 1;
        goal.r.set(o[1], o[2], o[3]);
        goal.tilt = o[4];
        goal.turn = o[5];
        goal.roll = o[6];
        goal.chest = [o[8] * big, o[7] * big, 0];
        goal.hips = [goal.hips[0] - o[9] * big, o[8] * 0.12, 0, o[8] * 0.25, o[7] * 0.4, 0];
        goal.l.set(0.3, -0.3 + o[8] * 0.1, 0.12 - o[7] * 0.12);
        direct = 0.86;
      } else if (a.kind === "eat") {
        const e = pulse(k, 0, 0.3, 0.78, 1), bite = sin(k * 26) * 0.012 * e;
        goal.r.lerp(V(-0.06, 0.05 + bite, 0.2), e);
        goal.l.lerp(V(0.12, -0.1, 0.24), e * 0.7);
        goal.tilt = mix(goal.tilt, d?.drink ? -0.9 : 0.2, e);
        goal.chest[0] -= e * (d?.drink ? 0.2 : -0.08);
      } else if (a.kind === "gather") {
        const e = pulse(k, 0, 0.45, 0.6, 1);
        goal.hips[0] -= e * 0.36;
        goal.hips[3] += e * 0.35;
        goal.chest[0] += e * 0.55;
        goal.r.lerp(V(-0.1, -0.5, 0.42), e);
        goal.l.lerp(V(0.1, -0.5, 0.42), e);
      } else if (a.kind === "place") {
        const e = pulse(k, 0, 0.35, 0.5, 1);
        goal.r.lerp(V(-0.08, -0.04, 0.48), e);
        goal.tilt = mix(goal.tilt, 1.7, e);
        goal.chest[0] += e * 0.2;
        snap = 26;
      } else if (a.kind === "parry") {
        const e = pulse(k, 0, 0.2, 0.4, 1);
        goal.l.set(0.3, 0.05, 0.4 + e * 0.1);
        goal.r.set(-0.1, 0, 0.44);
        goal.tilt = 0.7;
        goal.turn = PI / 2 - e;
        goal.chest[1] = 0.5 * e;
        snap = 30;
      } else if (a.kind === "hurt") {
        const e = pulse(k, 0, 0.2, 0.5, 1);
        goal.chest[0] += 0.35 * e;
        goal.hips[1] -= 0.08 * e;
        goal.hips[0] -= 0.07 * e;
      } else if (a.kind === "mantle") {
        goal.r.set(-0.16, mix(0.42, -0.36, ramp(0.2, 0.9, k)), 0.3);
        goal.l.set(0.16, mix(0.42, -0.36, ramp(0.2, 0.9, k)), 0.3);
        goal.chest[0] += 0.4 * pulse(k, 0.2, 0.6, 0.8, 1);
        feet = 0;
        snap = 22;
      }
    }
    // Reaching for something held under the hand.
    if (h.holding > 0.02 && up && !a) {
      const low = h.target && h.target.kind === "ally" ? 1 : 0.35;
      goal.hips[0] -= 0.3 * low;
      goal.chest[0] += 0.35 * low + 0.12;
      goal.r.set(-0.1, -0.24 - low * 0.2, 0.46);
      goal.l.set(0.1, -0.24 - low * 0.2, 0.46);
    }
    if (h.stun > 0) {
      goal.chest[2] += sin(t * 5) * 0.2;
      goal.chest[0] += 0.2;
      goal.hips[5] += sin(t * 5 + 1) * 0.1;
    }
    // --- Other lives ---------------------------------------------------------------------
    let pitch = 0, height = 0;
    if (s === "swim") {
      // Slowly, with both arms and the legs of a frog; in a hurry, one arm after the other.
      const go = clamp((speed - 0.25) / 1.6), crawl = ramp(3, 3.9, speed), q = this.steps - floor(this.steps), turn = phase, idle = t * 2.1, out = pulse(q, 0.06, 0.34, 0.4, 0.56), into = pulse(q, 0.34, 0.54, 0.6, 0.8);
      pitch = mix(0.22, 1.36, go) - into * 0.16 * go * (1 - crawl);
      for (const side of [-1, 1] as const) {
        const hand = side < 0 ? goal.r : goal.l, own = turn + (side > 0 ? PI : 0);
        hand.set(side * (0.34 + 0.12 * sin(idle)), -0.12 + 0.05 * cos(idle), 0.3 + 0.1 * sin(idle + 1));
        hand.lerp(v0.set(side * (0.07 + out * 0.34 + into * 0.03), 0.47 - out * 0.22 - into * 0.55, 0.06 + into * 0.16), go * (1 - crawl));
        hand.lerp(v0.set(side * (0.17 + 0.1 * max(0, -sin(own))), 0.02 + 0.46 * cos(own), 0.05 + 0.33 * sin(own)), crawl);
        (side < 0 ? goal.pr : goal.pl).set(side * mix(0.8, 0.5, crawl), mix(-0.3, 0.1, crawl), mix(-0.4, -1, crawl));
      }
      goal.chest = [mix(0.05, -0.12, go) - into * 0.2 * go * (1 - crawl), crawl * 0.5 * sin(turn), 0];
      goal.hips = [0, 0, 0, 0, crawl * 0.12 * sin(turn), 0];
      height = mix(0, 0.3, go) + (into * 0.05 - out * 0.02) * go * (1 - crawl);
      snap = 20;
      feet = 0;
    } else if (s === "glide") {
      pitch = 0.75 + clamp(-h.vy - 2, 0, 1) * 0.3;
      goal.r.set(-0.28, 0.42, 0.12);
      goal.l.set(0.28, 0.42, 0.12);
      this.side.to(clamp((-rate / max(dt, 0.004)) * 0.3, -0.6, 0.6), dt);
      feet = 0;
      height = 0.25;
    } else if (s === "zip") {
      goal.r.set(-0.04, 0.5, 0.02);
      goal.l.set(0.04, 0.5, 0.06);
      pitch = -0.25 + sin(t * 2) * 0.08;
      feet = 0;
    } else if (s === "down" || s === "dead") {
      this.fallen = min(1, this.fallen + dt / (s === "down" ? 0.7 : 0.9));
      feet = 0;
    } else if (s === "sleep") {
      pitch = -PI / 2;
      height = -0.93;
      goal.r.set(-0.2, -0.42, 0.06);
      goal.l.set(0.06, -0.24, 0.16);
      feet = 0;
      gaze = 0;
    } else if (s === "sit") {
      goal.hips[0] -= 0.42;
      goal.hips[1] -= 0.05;
      goal.r.set(-0.16, -0.42, 0.3);
      goal.l.set(0.16, -0.42, 0.3);
      goal.chest[0] += 0.12;
      feet = 0;
    }
    const mount = s === "ride" ? h.ride : null, craft = mount?.on === "rig" ? w.rigs.find((r) => r.id === mount.id) : null, astride = mount?.on === "beast";
    if (mount) {
      // In a seat, on a deck, or on a back: hips down, hands on what there is to hold.
      const beast = astride ? w.beasts.find((b) => b.id === mount.id) : null, v = hypot(vx, vz), jog = beast ? sin(beast.stride * 4.2) * min(1, v / 4) : 0, turn = craft?.turn ?? 0;
      goal.hips = [0, 0, 0, astride ? 0.05 : -0.12, 0, 0];
      height = (astride ? -0.86 : craft?.kind === "raft" ? -0.8 : -0.74) + jog * 0.045;
      goal.chest = [astride ? 0.12 + clamp(v * 0.018, 0, 0.2) + jog * 0.05 : craft?.kind === "raft" ? 0.2 : 0.04, 0, clamp(rate * 1.2, -0.12, 0.12)];
      if (craft?.kind === "raft" && mount.seat === 0) {
        // One paddle for two, and one of them has it.
        const beat = craft.stride * PI * 2, on = clamp(abs(craft.speed) * 0.6), way = floor(craft.stride) % 2 ? 1 : -1, pull = sin(beat);
        goal.r.set(-0.2 + way * 0.18, -0.02 + pull * 0.14 * on, 0.34 + cos(beat) * 0.14 * on);
        goal.l.set(0.2 + way * 0.18, -0.12 - pull * 0.14 * on, 0.34 - cos(beat) * 0.14 * on);
        goal.chest[1] = way * 0.25 * pull * on;
      } else if (craft?.kind === "buggy" && mount.seat === 0) {
        goal.r.set(-0.17, -0.12 + sin(-turn) * 0.14, 0.4);
        goal.l.set(0.17, -0.12 - sin(-turn) * 0.14, 0.4);
      } else if (astride && mount.seat === 0) {
        goal.r.set(-0.12, -0.34, 0.36 + jog * 0.03);
        goal.l.set(0.12, -0.34, 0.36 + jog * 0.03);
      } else {
        goal.r.set(-0.24, -0.4, 0.24);
        goal.l.set(0.24, -0.4, 0.24);
      }
      if (h.aiming && d?.bow) {
        goal.l.set(0.06, 0.03 + tall * 0.44, 0.5);
        goal.r.set(-0.1, 0.02 + tall * 0.3, 0.16);
        goal.chest = [-tall * 0.2, -0.75, 0];
      }
      feet = 0;
    }
    if (s !== "down" && s !== "dead") this.fallen = max(0, this.fallen - dt * 1.6);
    if (this.fallen > 0) {
      // Knees first, then on the side; one arm still tries.
      const e = ramp(0, 1, this.fallen);
      height -= e * 0.78;
      goal.hips[5] += e * 1.35;
      goal.hips[3] += e * 0.3;
      goal.chest[0] += 0.35 * e;
      goal.r.set(-0.1, 0.1 + 0.03 * sin(t * 1.3), 0.44);
      goal.l.set(0.22, -0.2, 0.26);
      gaze = 0;
    }
    // --- Towards it ------------------------------------------------------------------------
    const k = direct || ease(snap), to = (x: number, y: number) => mix(x, y, k);
    now.r.lerp(goal.r, k);
    now.l.lerp(goal.l, k);
    now.pr.lerp(goal.pr, ease(16));
    now.pl.lerp(goal.pl, ease(16));
    now.tilt = to(now.tilt, goal.tilt);
    now.turn = to(now.turn, goal.turn);
    now.roll = to(now.roll, goal.roll);
    now.hips = now.hips.map((v, i) => to(v, goal.hips[i]));
    now.chest = now.chest.map((v, i) => to(v, goal.chest[i]));
    const own = up && rolling < 0 && !rung, free = this.free, along = ease(direct ? 30 : 12);
    free.r += ((own ? freeR : 0) - free.r) * along;
    free.l += ((own ? freeL : 0) - free.l) * along;
    free.all += ((own ? 1 : 0) - free.all) * along;
    const f = free.all * go * mix(0.55, 1, size), dips = cos(2 * (phase - way.dip * 2 * PI)), rise = (-way.bob * dips - limp * 0.045) * f, yaw = -way.twist * beat * f, tips = way.tip * mid * f, wring = (way.twist + way.chest) * late * f;
    // --- Bones -------------------------------------------------------------------------------
    const hips = rig.get("hips"), rest = rig.rest.get("hips")!, lean = this.lean.x;
    // Longer legs do not lift anybody off a chair or a bed.
    if (!feet && (s === "sit" || s === "sleep" || mount || this.fallen > 0)) height -= this.tall * (this.fallen > 0 ? this.fallen : 1);
    this.spin = pitch === 0 ? this.spin * (1 - ease(10)) : mix(this.spin, pitch, ease(7));
    hips.position.set(rest.x + now.hips[2] + way.sway * mid * f, rest.y + now.hips[0] + rise + height + clamp(this.drop.x, -0.32, 0.05), rest.z + now.hips[1]);
    hips.quaternion.setFromEuler(e0.set(now.hips[3] + lean * 0.5 + this.spin, now.hips[4] + yaw + this.twist.x * 0.3, now.hips[5] + tips + this.side.x, "YXZ"));
    if (rolling >= 0 && a) {
      const e = rolling, tuck = pulse(e, 0, 0.18, 0.72, 1), way = a.step ? 1 : -1;
      hips.position.y = mix(hips.position.y, 0.42, tuck);
      hips.quaternion.setFromEuler(e0.set(way * ramp(0, 0.92, e) * PI * 2, 0, 0));
      now.r.lerp(V(-0.14, -0.3, 0.28), tuck);
      now.l.lerp(V(0.14, -0.3, 0.28), tuck);
      now.chest[0] = mix(now.chest[0], 0.7, tuck);
    }
    // The bag comes a little after the back it hangs on.
    const heave = rise + this.drop.x;
    this.pack.to(heave, dt);
    const bag = this.pieces.get("pack")?.mesh;
    if (bag) {
      bag.position.y = clamp((this.pack.x - heave) * 0.4, -0.03, 0.03);
      bag.rotation.x = clamp((heave - this.pack.x) * 0.7, -0.05, 0.05);
    }
    rig.turn("spine", now.chest[0] * 0.45 + lean * 0.3 + this.jolt.x * 0.2, (now.chest[1] + wring) * 0.4 + this.twist.x * 0.3, now.chest[2] * 0.4 - tips * 0.7 - this.side.x * 0.3);
    rig.turn("chest", now.chest[0] * 0.55 + lean * 0.2 + this.jolt.x * 0.25, (now.chest[1] + wring) * 0.6 + this.twist.x * 0.4, now.chest[2] * 0.6 - tips * 0.7 - now.hips[5] * 0.5 * (this.fallen > 0 ? 0 : 1) + breath * 0.002);
    // The head looks where the player looks, as far as a neck allows.
    if (gaze) {
      const e = p.eye, cp = cos(h.eyePitch), from = V(p.x + sin(e) * cp * 12, p.y + 1.6 + sin(h.eyePitch) * 12, p.z + cos(e) * cp * 12), behind = abs(((e - p.yaw + PI * 3) % (2 * PI)) - PI) > 1.9;
      rig.gaze([["neck", 0.4], ["head", 0.6]], this.sight.lerp(behind ? rig.inside(V(p.x + n * 9, p.y + 1.5, p.z + c * 9), v0) : rig.inside(from, v0), ease(8)), 1.15, 0.7, 1);
    } else {
      rig.turn("neck", 0.1, 0, 0.1, ease(5));
      rig.turn("head", 0.1, 0.2, 0.1, ease(5));
    }
    this.blink -= dt;
    if (this.blink < -0.13) this.blink = 1.6 + 3.4 * abs(noise(t, h.id + 3));
    const lid = s === "sleep" || s === "dead" ? 1.15 : this.blink < 0 ? 1.15 : 0;
    for (const side of ["L", "R"]) rig.turn(`lid${side}`, lid, 0, 0, ease(60));
    // Eyes never rest: they jump, and hold.
    const spot = floor(t * 0.9 + h.id * 0.37), look = this.look.paints!.uGaze.value, wide = gaze ? 1 : 0;
    look.x += (noise(spot * 3.7, h.id + 9) * 0.3 * wide - look.x) * ease(26);
    look.y += (noise(spot * 5.3, h.id + 21) * 0.13 * wide - look.y) * ease(26);
    // --- Legs ------------------------------------------------------------------------------------
    this.stood = rolling >= 0 ? 0 : this.stood + (feet - this.stood) * ease(feet ? 13 : 20);
    const stood = this.stood > 0.985 ? 1 : this.stood;
    if (feet) {
      // A foot does not climb what a step would not.
      const under = (x: number, q: number) => {
        const y = ground(x, q, p.y);
        return y > p.y + 0.42 ? p.y : y;
      };
      if (this.landed) legs.under = ground(p.x, p.z, p.y);
      legs.update({ x: p.x, y: p.y, z: p.z, yaw: p.yaw, vx, vz, vy: h.vy, cycles: this.steps / 2, step: stretch, crouch: h.crouch, sprint: h.running, air: this.landed, braced: h.guarding || drawing || h.charge > 0.02, stiff: this.stiff, wade, brake: clamp(-surge / 0.34), climb: this.climb }, under, dt);
      const need = this.landed ? 0 : legs.sink(rig, this.ankle) * stood;
      this.sink += (max(0, need) - this.sink) * ease(need > this.sink ? 45 : 13);
      hips.position.y -= min(mix(0.4, 0.11 + abs(this.climb) * 0.3, legs.run), this.sink);
    } else {
      this.sink = 0;
      if (stood < 0.05) legs.reset();
    }
    if (stood < 1) {
      const q = this.steps - floor(this.steps), go = clamp((speed - 0.25) / 1.6), crawl = ramp(3, 3.9, speed), frog = pulse(q, 0.4, 0.66, 0.7, 0.86) * go * (1 - crawl), tread = 1 - go, climbs = sin(p.y * 7.4) * 0.42, over = a?.kind === "mantle" ? ramp(0.1, 0.75, a.t / a.long) : 0, soft = ease(rolling >= 0 ? 34 : s === "swim" || rung ? 24 : 16), ball = pulse(rolling, 0, 0.18, 0.7, 1);
      const legs: [number, number][] = rolling >= 0 ? [[mix(-0.5, -1.7, ball), mix(0.9, 2.1, ball)], [mix(-0.2, -1.6, ball), mix(0.8, 2, ball)]] : s === "sit" ? [[-1.45, 1.4], [-1.45, 1.4]] : mount ? (astride ? [[-0.95, 0.95], [-0.95, 0.95]] : craft?.kind === "raft" ? [[-1.75, 1.9], [-1.5, 1.5]] : [[-1.35, 0.75], [-1.35, 0.75]]) : s === "sleep" ? [[-0.05, 0.1], [-0.35, 0.6]] : this.fallen > 0 ? [[-0.9, 1.3], [-0.35, 0.9]] : s === "zip" ? [[-0.5, 0.8], [-0.2, 0.9]] : s === "glide" ? [[0.15 + sin(t * 2.4) * 0.08, 0.35], [0.1 - sin(t * 2.1) * 0.08, 0.5]] : s === "swim" ? ([0, PI] as const).map((o): [number, number] => [0.06 - frog * 0.95 + sin(phase * 3 + o) * 0.3 * crawl - tread * (0.55 + 0.25 * sin(t * 2.6 + o)), 0.14 + frog * 1.75 + (0.2 + 0.2 * cos(phase * 3 + o)) * crawl + tread * (0.85 + 0.4 * cos(t * 2.6 + o))]) : rung ? [[-1.05 + climbs, 1.35 - climbs * 0.6], [-1.05 - climbs, 1.35 + climbs * 0.6]]
        : [[mix(0.1, -1.75, pulse(over, 0, 0.55, 0.7, 1)), mix(0.5, 1.9, pulse(over, 0, 0.55, 0.75, 1))], [mix(0.25, -0.3, over), mix(0.35, 0.7, pulse(over, 0.3, 0.6, 0.8, 1))]];
      for (const [i, side] of (["L", "R"] as const).entries()) {
        rig.turn(`leg${side}`, legs[i][0], 0, (i ? -1 : 1) * (astride ? 0.62 : s === "swim" ? 0.08 + frog * 0.55 + tread * 0.2 : 0.06), soft);
        rig.turn(`shin${side}`, legs[i][1], 0, 0, soft);
        rig.turn(`foot${side}`, s === "swim" ? 0.85 - frog * 0.9 : s === "glide" ? 0.8 : rung ? -0.15 : 0.25, 0, 0, soft);
      }
    }
    if (stood > 0.02) legs.stand(rig, this.ankle, stood);
    // --- Hands -------------------------------------------------------------------------------------
    const chest = rig.get("chest"), cp = V(), cq = new THREE.Quaternion();
    rig.frame(chest, cp, cq);
    const point = (v: THREE.Vector3) => v.clone().add(V(0, 0.17, 0)).applyQuaternion(cq).add(cp);
    const hold = new THREE.Quaternion().setFromEuler(e0.set(0, now.turn, 0)).multiply(q0.setFromEuler(e0.set(now.tilt, 0, 0))).multiply(new THREE.Quaternion().setFromEuler(e0.set(0, now.roll, 0))).premultiply(cq);
    const R = point(wave.r.multiplyScalar(free.r).add(now.r)), L = point(wave.l.multiplyScalar(free.l).add(now.l));
    rig.limb("armR", "foreR", "handR", R, v0.copy(now.pr).applyQuaternion(cq), -1, 1);
    const both = !!d?.weapon?.two && !d.bow && up && !h.guarding && rolling < 0;
    if (both) L.copy(R).add(V(0, d!.weapon!.swing === "thrust" ? -0.42 : 0.34, 0).applyQuaternion(hold));
    rig.limb("armL", "foreL", "handL", L, v0.copy(now.pl).applyQuaternion(cq), -1, 1);
    const palm = (side: "L" | "R") => {
      const o = V(), q = new THREE.Quaternion();
      rig.frame(rig.get(`hand${side}`), o, q);
      return o.add(V(side === "L" ? 0.045 : -0.045, -0.07, 0.015).applyQuaternion(q));
    };
    const right = palm("R"), left = palm("L"), fist = (side: string, on: boolean) => {
      const f = on ? 1.35 : 0.35 + 0.05 * sin(t + 1), sgn = side === "L" ? 1 : -1;
      rig.turn(`knuck${side}`, f * 0.6, 0, -sgn * f * 0.65, ease(14));
      rig.turn(`tip${side}`, f * 0.6, 0, -sgn * f * 0.65, ease(14));
      rig.turn(`thumb${side}`, on ? 0.5 : 0.1, on ? -sgn * 0.6 : 0, 0, ease(14));
    };
    fist("R", (!!id && !d?.bow) || mount?.seat === 0 || s === "glide" || s === "zip" || drawing);
    fist("L", both || !!d?.bow || !!this.guarding || mount?.seat === 0 || s === "glide" || s === "zip");
    const armed = up || s === "sit" || (!!mount && (mount.seat === 1 || (h.aiming && !!d?.bow)));
    this.grip.visible = this.off.visible = armed && this.root.visible;
    this.grip.position.copy(right);
    this.grip.quaternion.copy(hold);
    this.off.position.copy(left);
    if (d?.bow) {
      const bow = new THREE.Quaternion().setFromEuler(e0.set(drawing ? -tall * 0.9 : 0.5, 0, drawing ? 0.12 : 0.3, "YXZ"));
      if (!drawing) bow.premultiply(cq);
      this.off.quaternion.copy(bow);
      this.arrow.visible = drawing && h.charge > 0.02 && armed;
      this.arrow.position.copy(right).lerp(left, 0.42);
      this.arrow.quaternion.setFromUnitVectors(V(0, 1, 0), left.clone().sub(right).normalize());
    } else {
      this.arrow.visible = false;
      if (this.guarding) this.off.quaternion.copy(cq).multiply(q0.setFromEuler(e0.set(0, h.guarding ? 0.1 : 0.9, 0)));
    }
    this.wing.visible = s === "glide";
    // --- What others need to know ----------------------------------------------------------------------
    const long = id && this.shelf.has(`i-${id}`) ? this.shelf.model(`i-${id}`).high.y * 0.94 : 0.5;
    this.root.updateMatrixWorld();
    this.grip.localToWorld(this.tip.set(0, long, 0));
    this.grip.getWorldPosition(this.hand);
    Object.assign(this.torch, { x: this.tip.x, y: this.tip.y + 0.12, z: this.tip.z });
    Object.assign(this.lantern, { x: p.x + n * 0.5 - c * 0.2, y: p.y + (h.crouch ? 1 : 1.45), z: p.z + c * 0.5 + n * 0.2 });
    if (lampOn(h)) {
      const e = p.eye, cp = cos(h.eyePitch), sp = sin(h.eyePitch), base = p.y + (h.crouch ? 1.2 : 1.65);
      this.beam.forEach((l, i) => {
        const hit = w.space?.ray(p.x, base, p.z, sin(e) * cp, sp, cos(e) * cp, i ? 13 : 4.5, { skip: (o) => o.tag < 0 && o.hw < 0.9 }), d = max(0.8, (hit ? hit.t : i ? 13 : 4.5) - 1);
        Object.assign(l, { x: p.x + sin(e) * cp * d, y: max(base + sp * d, p.y + 0.6), z: p.z + cos(e) * cp * d });
      });
    }
    this.look.sore.value = max(0, this.look.sore.value - dt * 3.4);
    this.look.spark.value = 0.12 + this.night * 0.9;
  }
  get burning() {
    return this.holding === "torch" && this.root.visible && this.grip.visible;
  }
}
const strokeOf = (s: Swing, step: number) => (s === "chop" ? (step === 1 ? "right" : "chop") : s === "slash" ? ["right", "left", "smash"][step % 3] : s === "smash" ? ["right", "left", "smash"][step % 3] : "thrust");
