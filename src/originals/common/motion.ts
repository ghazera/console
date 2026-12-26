// How bodies move: feet that stay where they are put, limbs that reach for a point,
// weight that arrives late. Everything works in the space of the rig itself.
import * as THREE from "three";
import type { Model } from "./models";

const { sin, cos, max, min, abs, hypot, PI } = Math;
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (x: number, a = 0, b = 1) => max(a, min(b, x));
export const ramp = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Rises from a to b, holds, falls from c to d. */
export const pulse = (x: number, a: number, b: number, c: number, d: number) => ramp(a, b, x) * (1 - ramp(c, d, x));
const frac = (x: number) => x - Math.floor(x);
export const noise = (t: number, seed = 0) => {
  const h = (n: number) => frac(sin(n * 127.1 + seed * 311.7) * 43758.5453), i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
  return mix(h(i), h(i + 1), u) * 2 - 1;
};
const V = () => new THREE.Vector3();
const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), e0 = new THREE.Euler(), m0 = new THREE.Matrix4(), m1 = new THREE.Matrix4();
const a0 = V(), a1 = V(), a2 = V(), a3 = V(), a4 = V(), a5 = V();

/** Follows its target with some bounce. */
export class Spring {
  x: number;
  v = 0;
  private k: number;
  private c: number;
  constructor(x = 0, stiffness = 110, damping = 13) {
    this.x = x;
    this.k = stiffness;
    this.c = damping;
  }
  to(target: number, dt: number) {
    for (let left = min(dt, 0.1); left > 1e-5; left -= 1 / 120) {
      const h = min(left, 1 / 120);
      this.v += ((target - this.x) * this.k - this.v * this.c) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
}

export interface Spot {
  x: number;
  y: number;
  z: number;
}
export class Rig {
  mesh: THREE.SkinnedMesh;
  bones = new Map<string, THREE.Bone>();
  rest = new Map<string, THREE.Vector3>();
  material: THREE.MeshStandardMaterial;
  constructor(model: Model, geometry: THREE.BufferGeometry, material: THREE.MeshStandardMaterial, flat = false) {
    this.material = material;
    this.mesh = new THREE.SkinnedMesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    const list = model.bones!.map((b) => {
      const bone = new THREE.Bone(), up = !flat && b.parent >= 0 ? model.bones![b.parent] : { x: 0, y: 0, z: 0 };
      bone.position.set(b.x - up.x, b.y - up.y, b.z - up.z);
      this.bones.set(b.name, bone);
      this.rest.set(b.name, bone.position.clone());
      return bone;
    });
    model.bones!.forEach((b, i) => (!flat && b.parent >= 0 ? list[b.parent] : this.mesh).add(list[i]));
    this.mesh.updateMatrixWorld(true);
    this.mesh.bind(new THREE.Skeleton(list), new THREE.Matrix4());
  }
  get(name: string) {
    return this.bones.get(name)!;
  }
  /** Eases a bone towards a rotation. */
  turn(name: string, x: number, y: number, z: number, ease = 1) {
    this.bones.get(name)!.quaternion.slerp(q0.setFromEuler(e0.set(x, y, z)), clamp(ease));
  }
  /** Position and orientation of a bone in the space of the rig. */
  frame(bone: THREE.Object3D, p: THREE.Vector3, q: THREE.Quaternion) {
    p.set(0, 0, 0);
    q.identity();
    for (let o: THREE.Object3D | null = bone; o && o !== this.mesh; o = o.parent) {
      p.applyQuaternion(o.quaternion).add(o.position);
      q.premultiply(o.quaternion);
    }
  }
  /** A point of the world, seen from the rig. */
  inside(at: Spot, out = V()) {
    const { position: p, rotation: r } = this.mesh, x = at.x - p.x, z = at.z - p.z, c = cos(-r.y), s = sin(-r.y);
    return out.set(x * c + z * s, at.y - p.y, -x * s + z * c);
  }
  /** Points a bone along `dir`, its front (or back) turned to `pole`. */
  private orient(bone: THREE.Bone, parent: THREE.Quaternion, rest: THREE.Vector3, bend: number, dir: THREE.Vector3, pole: THREE.Vector3, weight: number) {
    const basis = (m: THREE.Matrix4, d: THREE.Vector3, n: THREE.Vector3) => {
      a4.copy(n).addScaledVector(d, -n.dot(d)).normalize();
      a5.crossVectors(d, a4);
      return m.makeBasis(d, a4, a5);
    };
    basis(m0, dir, pole);
    basis(m1, a3.copy(rest).normalize(), a2.set(0, 0, bend));
    q1.setFromRotationMatrix(m0.multiply(m1.transpose()));
    q1.premultiply(q0.copy(parent).invert());
    bone.quaternion.slerp(q1, weight);
  }
  /**
   * Two bones reaching for a point given in the space of the rig.
   * `bend` is 1 for knees, which fold forward, -1 for elbows.
   */
  limb(upper: string, lower: string, end: string, target: THREE.Vector3, pole: THREE.Vector3, bend: 1 | -1, weight = 1) {
    if (weight <= 0.001) return;
    const A = this.get(upper), B = this.get(lower), C = this.get(end), a = B.position.length(), b = C.position.length();
    const h = V(), parent = new THREE.Quaternion(), dir = V(), side = V(), knee = V();
    this.frame(A.parent!, h, parent);
    h.add(a0.copy(A.position).applyQuaternion(parent));
    dir.copy(target).sub(h);
    const d = clamp(dir.length(), abs(a - b) + 0.004, (a + b) * 0.998);
    dir.normalize();
    side.copy(pole).addScaledVector(dir, -pole.dot(dir));
    if (side.lengthSq() < 1e-6) side.set(0, 0, bend).addScaledVector(dir, -bend * dir.z);
    side.normalize();
    const c = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
    knee.copy(dir).multiplyScalar(a * c).addScaledVector(side, a * Math.sqrt(max(0, 1 - c * c)));
    this.orient(A, parent, B.position, bend, a1.copy(knee).normalize().clone(), side, weight);
    const q = parent.clone().multiply(A.quaternion), shin = dir.clone().multiplyScalar(d).sub(knee).normalize();
    this.orient(B, q, C.position, bend, shin, side, weight);
  }
  /** Gives a bone an orientation of its own, whatever its parents do. */
  square(name: string, x: number, y: number, z: number, weight = 1) {
    const bone = this.get(name), p = V(), q = new THREE.Quaternion();
    this.frame(bone.parent!, p, q);
    bone.quaternion.slerp(q.invert().multiply(q0.setFromEuler(e0.set(x, y, z, "YXZ"))), weight);
  }
  /** Turns neck and head to face a point; returns how far it had to stretch. */
  gaze(chain: [string, number][], at: THREE.Vector3, maxYaw: number, maxPitch: number, ease: number, tilt = 0) {
    const p = V(), q = new THREE.Quaternion(), first = this.get(chain[0][0]), last = this.get(chain[chain.length - 1][0]);
    this.frame(last, p, q);
    const from = p.clone();
    this.frame(first.parent!, p, q);
    const to = at.clone().sub(from).applyQuaternion(q.invert()), yaw = Math.atan2(to.x, to.z), pitch = -Math.atan2(to.y, hypot(to.x, to.z));
    const y = clamp(yaw, -maxYaw, maxYaw), x = clamp(pitch, -maxPitch, maxPitch);
    for (const [name, share] of chain) {
      q0.setFromEuler(e0.set(x * share, y * share, tilt * share, "YXZ"));
      this.get(name).quaternion.slerp(q0, clamp(ease));
    }
    return abs(yaw) / maxYaw;
  }
  dispose(shared = false) {
    if (!shared) this.mesh.geometry.dispose();
    this.material.dispose();
    this.mesh.skeleton.dispose();
  }
}

export interface Gait {
  /** Metres covered by one full cycle. */
  length: number;
  /** Share of the cycle each foot spends on the ground. */
  duty: number;
  lift: number;
}
interface Foot {
  /** Home, in the space of the rig, and place in the cycle. */
  hx: number;
  hz: number;
  phase: number;
  at: THREE.Vector3;
  from: THREE.Vector3;
  air: boolean;
  t: number;
  roll: number;
}
/** Feet that hold on to the floor while the body goes over them. */
export class Feet {
  feet: Foot[];
  private fresh = true;
  constructor(homes: [x: number, z: number, phase: number][]) {
    this.feet = homes.map(([hx, hz, phase]) => ({ hx, hz, phase, at: V(), from: V(), air: false, t: 0, roll: 0 }));
  }
  reset() {
    this.fresh = true;
  }
  /** `yaw` is the rig's own rotation; `cycles` advances with the distance covered. */
  update(root: Spot, vx: number, vz: number, yaw: number, cycles: number, g: Gait, ground: (x: number, z: number) => number, dt: number) {
    const speed = hypot(vx, vz), moving = speed > 0.14, c = cos(yaw), s = sin(yaw), span = g.length * g.duty;
    for (const f of this.feet) {
      const hx = root.x + f.hx * c + f.hz * s, hz = root.z - f.hx * s + f.hz * c;
      if (this.fresh || hypot(f.at.x - hx, f.at.z - hz) > g.length * 0.95 + 0.4) {
        f.at.set(hx, ground(hx, hz), hz);
        f.air = false;
        f.roll = 0;
      }
      if (moving) {
        const p = frac(cycles + f.phase);
        if (p < g.duty) {
          f.air = false;
          f.at.y = ground(f.at.x, f.at.z);
          f.roll = ramp(0.62, 1, p / g.duty) * 0.75 - (1 - ramp(0, 0.18, p / g.duty)) * 0.25;
        } else {
          if (!f.air) {
            f.air = true;
            f.from.copy(f.at);
          }
          const k = (p - g.duty) / (1 - g.duty), ahead = (1 - p) * g.length + span / 2, lx = hx + (vx / speed) * ahead, lz = hz + (vz / speed) * ahead, e = k * k * (3 - 2 * k);
          f.at.set(mix(f.from.x, lx, e), 0, mix(f.from.z, lz, e));
          f.at.y = mix(f.from.y, ground(lx, lz), e) + sin(k * PI) ** 0.9 * g.lift;
          f.roll = (1 - ramp(0, 0.45, k)) * 0.75 - ramp(0.55, 1, k) * 0.25;
          f.t = 0;
        }
      } else if (f.air) {
        // Finishes the step it had begun.
        f.t = min(1, f.t + dt / 0.3);
        const e = f.t * f.t * (3 - 2 * f.t);
        f.at.set(mix(f.from.x, hx, e), mix(f.from.y, ground(hx, hz), e) + sin(e * PI) * g.lift * 0.6, mix(f.from.z, hz, e));
        f.roll *= 1 - e;
        if (f.t >= 1) f.air = false;
      } else {
        f.at.y = ground(f.at.x, f.at.z);
        f.roll *= 1 - min(1, dt * 8);
        if (hypot(f.at.x - hx, f.at.z - hz) > 0.14 && !this.feet.some((o) => o !== f && o.air)) {
          f.air = true;
          f.t = 0;
          f.from.copy(f.at);
        }
      }
      // A leg is only so long: pushed against a wall or carried along, the foot slides after the body.
      const ox = f.at.x - hx, oz = f.at.z - hz, far = hypot(ox, oz), most = span * 0.58 + 0.02;
      if (far > most) {
        f.at.x = hx + (ox / far) * most;
        f.at.z = hz + (oz / far) * most;
      }
    }
    this.fresh = false;
  }
}
const TWO: [string, 1 | -1][] = [["L", 1], ["R", -1]];
/** Puts a biped on its feet. Knees go forward, a little outward. */
export function stand(r: Rig, feet: Feet, ankle: number, weight = 1, knees = 0.25, toes = 0.1) {
  const t = V(), pole = V();
  TWO.forEach(([k, s], i) => {
    const f = feet.feet[i], up = max(0, f.roll) * 0.16;
    r.inside({ x: f.at.x, y: f.at.y + ankle + up, z: f.at.z }, t);
    r.limb(`leg${k}`, `shin${k}`, `foot${k}`, t, pole.set(s * knees, 0.1, 1), 1, weight);
    r.square(`foot${k}`, f.roll, s * toes, 0, weight);
  });
}
/** Hands go to points of the world. */
export function reach(r: Rig, hand: "L" | "R", at: Spot, weight: number, pole: [number, number, number] = [hand === "L" ? 0.7 : -0.7, -0.6, -0.6], names = ["arm", "fore", "hand"]) {
  r.limb(names[0] + hand, names[1] + hand, names[2] + hand, r.inside(at), V().set(...pole), -1, weight);
}
/** A rig hung so that one of its bones sits at a given place in front of a camera. */
export function hangBefore(r: Rig, bone: string, cam: THREE.Camera, ahead: number, up: number, weight: number, right = 0) {
  r.mesh.updateMatrixWorld(true);
  const face = r.get(bone).getWorldPosition(V()), want = V().set(right, up, -ahead).applyQuaternion(cam.quaternion).add(cam.position);
  r.mesh.position.addScaledVector(want.sub(face), weight);
}
/** A point near the visor, for hands: right, up, ahead. */
export const nearVisor = (cam: THREE.Camera, right: number, up: number, ahead: number) => V().set(right, up, -ahead).applyQuaternion(cam.quaternion).add(cam.position);
