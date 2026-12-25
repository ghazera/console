// Characters are posed by hand, bone by bone, from what the simulation says.
import * as THREE from "three";
import type { Monster } from "../monsters";
import type { Player } from "../sim";
import { costume, matter, type Costume } from "./matter";
import { geometry, type Library } from "./models";

const { sin, cos, max, min, abs, PI } = Math;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export class Rig {
  mesh: THREE.SkinnedMesh;
  bones = new Map<string, THREE.Bone>();
  look: Costume;
  material: THREE.MeshStandardMaterial;
  constructor(library: Library, name: string, tint = "#ffffff", visor?: string, flat = false) {
    const model = library.get(name)!;
    this.look = costume(tint, visor);
    this.material = matter(this.look);
    this.mesh = new THREE.SkinnedMesh(geometry(model), this.material);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    const list = model.bones!.map((b) => {
      const bone = new THREE.Bone(), up = !flat && b.parent >= 0 ? model.bones![b.parent] : { x: 0, y: 0, z: 0 };
      bone.position.set(b.x - up.x, b.y - up.y, b.z - up.z);
      this.bones.set(b.name, bone);
      return bone;
    });
    model.bones!.forEach((b, i) => (!flat && b.parent >= 0 ? list[b.parent] : this.mesh).add(list[i]));
    this.mesh.updateMatrixWorld(true);
    this.mesh.bind(new THREE.Skeleton(list), new THREE.Matrix4());
  }
  /** Eases a bone towards a rotation. */
  turn(name: string, x: number, y: number, z: number, ease = 1) {
    const r = this.bones.get(name)!.rotation;
    r.set(r.x + (x - r.x) * ease, r.y + (y - r.y) * ease, r.z + (z - r.z) * ease);
  }
  dispose() {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.mesh.skeleton.dispose();
  }
}

/** What a diver's body needs to know, for the real ones and for the impostor. */
export interface Pose {
  speed: number;
  stride: number;
  low: number;
  swim: number;
  carry: boolean;
  pitch: number;
  down: number;
  time: number;
  lamp: boolean;
  hold: boolean;
}
export function poseDiver(r: Rig, p: Pose, ease: number) {
  const gait = min(1, p.speed / 2.2), run = max(0, min(1, (p.speed - 3) / 1.6)), a = p.stride, swing = sin(a), breathe = sin(p.time * 1.7) * 0.02;
  const root = r.bones.get("hips")!, squat = p.low * (1 - p.swim);
  root.position.y = 0.94 - squat * 0.3 + abs(cos(a)) * 0.035 * gait * (1 + run) - p.down * 0.72;
  root.position.z = -p.down * 0.1;
  r.turn("hips", 0.1 * gait * run + p.swim * 1.05 * gait + squat * 0.15 - p.down * 1.35, swing * 0.09 * gait, cos(a) * 0.05 * gait + p.down * 0.35, ease);
  r.turn("spine", 0.05 + squat * 0.32 + breathe + run * 0.12, -swing * 0.12 * gait, -cos(a) * 0.04 * gait, ease);
  r.turn("chest", squat * 0.25 + (p.carry ? 0.18 : 0), -swing * 0.1 * gait, 0, ease);
  r.turn("head", -p.pitch * 0.55 - squat * 0.35 - p.swim * 0.8 * gait + p.down * 0.5, 0, sin(p.time * 0.6) * 0.03 - p.down * 0.3, ease);
  for (const [s, k] of [[1, "L"], [-1, "R"]] as const) {
    const w = sin(a + (s > 0 ? 0 : PI)), kick = p.swim * gait;
    const thigh = mix(-w * (0.55 + run * 0.35) * gait, sin(p.time * 6 + s) * 0.35, kick) - squat * 1.05 - p.down * 0.5 * (s > 0 ? 1.3 : 0.4);
    r.turn(`leg${k}`, thigh, 0, s * (0.04 + squat * 0.12), ease);
    r.turn(`shin${k}`, max(0, -cos(a + (s > 0 ? 0 : PI))) * (0.7 + run * 0.6) * gait * (1 - kick) + squat * 1.55 + kick * 0.3 + p.down * 0.9 * (s > 0 ? 1 : 0.3), 0, 0, ease);
    r.turn(`foot${k}`, squat * -0.45 + max(0, w) * 0.25 * gait, 0, 0, ease);
    // The right hand holds the lamp in front, the left hand the last find.
    let ax = w * 0.5 * gait, az = -s * 0.52, fx = -0.35 - run * 0.7;
    if (k === "R" && p.lamp) {
      ax = -0.42 - p.pitch * 0.8 + w * 0.1 * gait;
      fx = -1.0;
      az = 0.42;
    } else if (k === "L" && p.hold) {
      ax = -0.35 + w * 0.12 * gait;
      fx = -1.15;
    }
    if (p.carry) {
      ax = -0.55;
      fx = -0.75;
      az = -s * 0.3;
    }
    if (p.swim > 0.5 && !p.lamp) ax = -1.6 + sin(p.time * 2.4 + s) * 0.7;
    if (p.down) {
      ax = -0.2;
      fx = -0.5;
    }
    r.turn(`arm${k}`, ax, 0, az, ease);
    r.turn(`fore${k}`, fx, 0, s * 0.12, ease);
    r.turn(`hand${k}`, 0, 0, 0, ease);
  }
}
export const poseOf = (p: Player, stride: number, time: number): Pose => ({
  speed: Math.hypot(p.vx, p.vz), stride, low: p.low, swim: p.swim ? 1 : 0, carry: p.heavy >= 0, pitch: p.pitch, down: p.state === "down" ? 1 : 0, time, lamp: p.lamp && p.battery > 0 && p.state === "up", hold: p.bag.length > 0,
});

export function poseDouble(r: Rig, m: Monster, time: number, ease: number) {
  const moving = m.speed > 0.15, beckon = m.mood === "lure" && !moving ? max(0, sin(time * 0.9)) : 0, lunge = m.mood === "lunge" ? min(1, m.clock * 4) : 0;
  poseDiver(r, { speed: m.speed, stride: m.stride * 2.4, low: 0, swim: 0, carry: false, pitch: 0, down: 0, time, lamp: true, hold: false }, ease);
  // Almost right: the head hangs too far, the arm waves a beat too long.
  r.turn("head", 0.12, sin(time * 0.31) * 0.2, 0.42 + sin(time * 13) * 0.02 * (1 + m.burn * 8), ease);
  r.turn("armL", mix(0.05, -2.1, beckon) - lunge * 1.4, 0, mix(-0.45, -0.1, beckon), ease);
  r.turn("foreL", mix(-0.1, -0.7 - sin(time * 7) * 0.6, beckon), 0, 0, ease);
  if (lunge) {
    r.turn("armR", -1.6, 0, 0.1, ease);
    r.turn("foreR", -0.2, 0, 0, ease);
    r.turn("head", -0.5, 0, 0.9, ease);
  }
  if (m.burn > 0) r.bones.get("chest")!.rotation.z += sin(time * 61) * 0.09 * m.burn;
}

export function poseListener(r: Rig, m: Monster, time: number, ease: number, grab: number) {
  const a = m.stride * 2.75, gait = min(1, m.speed / 1.2), hunt = m.mood === "hunt" ? min(1, m.speed / 3) : 0, listen = m.mood === "listen" || m.mood === "search" ? 1 : 0;
  const rear = m.mood === "hunt" && m.anger > 0 ? 1 : 0, pound = m.mood === "smash" ? 1 : 0;
  const hips = r.bones.get("hips")!;
  hips.position.y = 1.3 - 0.03 * gait + abs(cos(a)) * 0.05 * gait + rear * 0.06 - hunt * 0.06;
  r.turn("hips", hunt * 0.16, sin(a) * 0.12 * gait, cos(a) * 0.06 * gait, ease);
  r.turn("spine", 0.1 + hunt * 0.3 - rear * 0.25 + sin(time * 0.8) * 0.02, -sin(a) * 0.12 * gait, sin(time * 0.5) * 0.03, ease);
  r.turn("chest", 0.12 + hunt * 0.25 - rear * 0.2, sin(time * 0.37) * 0.08, 0, ease);
  r.turn("neck", listen * -0.15 - hunt * 0.3 + grab * 0.35, listen * sin(time * 0.9) * 0.5, 0, ease);
  // The horn turns with the waltz, then hunts for a sound.
  const waltz = m.mood === "roam" ? sin(time * 2.2) * 0.1 : 0;
  r.turn("horn", listen * sin(time * 1.3) * 0.25 - hunt * 0.1 + grab * 0.3, listen * sin(time * 1.9) * 0.75 + waltz * 0.5, waltz + listen * sin(time * 1.1) * 0.35 + grab * sin(time * 50) * 0.06, ease * (listen ? 0.6 : 1));
  for (const [s, k] of [[1, "L"], [-1, "R"]] as const) {
    const w = sin(a + (s > 0 ? 0 : PI)), beat = pound * max(0, sin(m.wait * 10.1 + (s > 0 ? 0 : PI)));
    r.turn(`leg${k}`, -w * 0.42 * gait - hunt * 0.1, 0, s * 0.03, ease);
    r.turn(`shin${k}`, max(0, -cos(a + (s > 0 ? 0 : PI))) * 0.65 * gait, 0, 0, ease);
    r.turn(`arm${k}`, w * 0.25 * gait * (1 - hunt) - hunt * (0.9 + w * 0.2) - pound * (1.3 + beat * 0.7) - grab * 1.35 + rear * 0.3, 0, -s * (0.24 - rear * 0.5 - listen * 0.12), ease);
    r.turn(`fore${k}`, -0.18 - hunt * 0.45 - pound * (0.9 - beat * 0.7) - grab * 0.25 - listen * 0.55, 0, -s * listen * 0.3, ease);
    r.turn(`hand${k}`, hunt * 0.4 + sin(time * 1.4 + s) * 0.12 + grab * 0.6, 0, 0, ease);
  }
}

/** Frozen figures: he is always caught in the middle of something. */
const FIGURES: Record<string, [number, number, number]>[] = [
  { armL: [-1.2, 0, -0.3], foreL: [-0.9, 0, 0], armR: [0.35, 0, 0.55], foreR: [-0.3, 0, 0], head: [0.05, 0.1, 0.32], legL: [-0.5, 0, 0], shinL: [0.7, 0, 0], legR: [0.35, 0, 0], shinR: [0.25, 0, 0] },
  { armL: [-0.1, 0, -0.6], foreL: [-1.4, 0, -0.4], armR: [-0.1, 0, 0.6], foreR: [-1.5, 0, 0.5], head: [0.25, 0, 0], spine: [0.35, 0, 0], legL: [0, 0, 0], legR: [0, 0, 0] },
  { armL: [-2.6, 0, -0.2], foreL: [-0.4, 0, 0], armR: [0.1, 0, 0.6], foreR: [0, 0, 0], head: [-0.1, -0.35, -0.4], legL: [-0.25, 0, 0.1], legR: [0.2, 0, -0.05] },
  { armL: [0.5, 0, -0.5], foreL: [-0.2, 0, 0], armR: [-0.7, 0, 0.35], foreR: [-1.2, 0, 0], head: [0, 0.9, 0.12], legL: [0.4, 0, 0], shinL: [0.35, 0, 0], legR: [-0.45, 0, 0], shinR: [0.6, 0, 0] },
];
const REACH: Record<string, [number, number, number]> = { armL: [-1.55, 0, -0.15], foreL: [-0.15, 0, 0], armR: [-1.5, 0, 0.15], foreR: [-0.2, 0, 0], head: [-0.05, 0, 0.45], spine: [0.22, 0, 0], legL: [-0.4, 0, 0], shinL: [0.35, 0, 0], legR: [0.35, 0, 0], shinR: [0.2, 0, 0] };
export function poseBellboy(r: Rig, m: Monster, near: number, grab: number, time: number) {
  if (m.watched && !grab) return;
  const figure = near < 3 || grab ? REACH : FIGURES[Math.floor(m.stride / 0.85) % FIGURES.length];
  for (const k of ["hips", "spine", "chest", "head", "armL", "armR", "foreL", "foreR", "handL", "handR", "legL", "legR", "shinL", "shinR", "footL", "footR"]) {
    const [x, y, z] = figure[k] ?? [0, 0, 0];
    r.turn(k, x + (k === "head" && grab ? sin(time * 47) * 0.12 : 0), y, z + (k === "head" && grab ? sin(time * 39) * 0.2 : 0), 1);
  }
  r.bones.get("hips")!.position.y = 0.78 - (figure.shinL?.[0] ?? 0) * 0.06;
}

export class EelBody {
  rig: Rig;
  trail: THREE.Vector3[] = [];
  private q = new THREE.Quaternion();
  constructor(library: Library) {
    this.rig = new Rig(library, "eel", "#ffffff", undefined, true);
  }
  update(m: Monster, x: number, y: number, z: number, time: number, bite: number) {
    const head = new THREE.Vector3(x, y, z), { trail } = this;
    if (!trail.length || trail[0].distanceTo(head) > 3) {
      trail.length = 0;
      for (let i = 0; i < 90; i++) trail.push(new THREE.Vector3(x + sin(m.yaw) * i * 0.06, y, z + cos(m.yaw) * i * 0.06));
    }
    if (trail[0].distanceTo(head) > 0.06) {
      trail.unshift(head);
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
    const wave = (d: number, p: THREE.Vector3, dir: THREE.Vector3) => p.addScaledVector(new THREE.Vector3(dir.z, 0, -dir.x), sin(d * 2.3 - time * (3 + m.speed * 1.6)) * 0.13 * min(1, d * 0.8));
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= 14; i++) {
      const p = at(i * 0.3), n = at(i * 0.3 + 0.25), dir = p.clone().sub(n).setY(0).normalize();
      points.push(wave(i * 0.3, p, dir));
    }
    for (let i = 0; i <= 13; i++) {
      const bone = this.rig.bones.get(`b${i}`)!, dir = points[i].clone().sub(points[i + 1]);
      if (dir.lengthSq() < 1e-6) dir.set(-sin(m.yaw), 0, -cos(m.yaw));
      this.q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.normalize());
      // Keep the back up: aim with yaw and pitch only.
      bone.rotation.set(-Math.asin(dir.y), Math.atan2(dir.x, dir.z), 0, "YXZ");
      bone.position.copy(points[i]);
    }
    const jaw = this.rig.bones.get("jaw")!, b0 = this.rig.bones.get("b0")!;
    jaw.position.copy(new THREE.Vector3(0, -0.03, 0.02).applyEuler(b0.rotation).add(b0.position));
    jaw.rotation.copy(b0.rotation);
    jaw.rotateX(0.12 + abs(sin(time * 1.1)) * 0.1 + (m.mood === "hunt" ? 0.35 : 0) + bite * 0.75);
  }
}
