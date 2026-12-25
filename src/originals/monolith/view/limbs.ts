// Legs of any shape. Each one remembers how it was built, and bends that way when its
// foot is sent somewhere.
import * as THREE from "three";
import { clamp, Feet, type Gait, type Rig, type Spot } from "../../common/motion";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const m0 = new THREE.Matrix4(), m1 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), a4 = V(), a5 = V();
const basis = (m: THREE.Matrix4, d: THREE.Vector3, n: THREE.Vector3) => {
  a4.copy(n).addScaledVector(d, -n.dot(d)).normalize();
  a5.crossVectors(d, a4);
  return m.makeBasis(d, a4, a5);
};
export class Limb {
  private rig: Rig;
  private upper: string;
  private lower: string;
  private a: THREE.Vector3;
  private b: THREE.Vector3;
  private side: THREE.Vector3;
  private sideB: THREE.Vector3;
  /** Where the end rests, in the space of the rig. */
  readonly home = V();
  constructor(rig: Rig, upper: string, lower: string, end: string) {
    this.rig = rig;
    this.upper = upper;
    this.lower = lower;
    this.a = rig.rest.get(lower)!.clone();
    this.b = rig.rest.get(end)!.clone();
    const whole = this.a.clone().add(this.b).normalize();
    this.side = this.a.clone().addScaledVector(whole, -this.a.dot(whole));
    if (this.side.lengthSq() < 1e-6) this.side.set(0, 0, 1);
    this.side.normalize();
    this.sideB = this.side.clone();
    rig.frame(rig.get(end), this.home, q0);
  }
  /** Sends the end to `target`, the joint leaning towards `pole` (its own way by default). */
  solve(target: THREE.Vector3, weight = 1, pole?: THREE.Vector3) {
    if (weight < 0.002) return;
    const { rig } = this, A = rig.get(this.upper), B = rig.get(this.lower), h = V(), parent = new THREE.Quaternion(), la = this.a.length(), lb = this.b.length();
    rig.frame(A.parent!, h, parent);
    h.add(A.position.clone().applyQuaternion(parent));
    const dir = target.clone().sub(h), d = clamp(dir.length(), Math.abs(la - lb) + 0.004, (la + lb) * 0.998);
    dir.normalize();
    const side = (pole ? pole.clone() : this.side.clone().applyQuaternion(parent)).addScaledVector(dir, 0);
    side.addScaledVector(dir, -side.dot(dir)).normalize();
    const c = clamp((la * la + d * d - lb * lb) / (2 * la * d), -1, 1), knee = dir.clone().multiplyScalar(la * c).addScaledVector(side, la * Math.sqrt(Math.max(0, 1 - c * c)));
    const put = (bone: THREE.Bone, up: THREE.Quaternion, rest: THREE.Vector3, restSide: THREE.Vector3, to: THREE.Vector3) => {
      basis(m0, to, side);
      basis(m1, rest.clone().normalize(), restSide);
      q1.setFromRotationMatrix(m0.multiply(m1.transpose())).premultiply(q0.copy(up).invert());
      bone.quaternion.slerp(q1, weight);
    };
    put(A, parent, this.a, this.side, knee.clone().normalize());
    put(B, parent.clone().multiply(A.quaternion), this.b, this.sideB, dir.multiplyScalar(d).sub(knee).normalize());
  }
}
/** Several legs that walk together. */
export class Legs {
  readonly limbs: Limb[];
  readonly feet: Feet;
  readonly names: string[];
  private rig: Rig;
  private phases: [number, number][];
  /** `list`: leg name, place in the walk, place in the run. */
  constructor(rig: Rig, list: [string, number, number][]) {
    this.rig = rig;
    this.names = list.map((l) => l[0]);
    this.limbs = list.map(([n]) => new Limb(rig, `leg${n}`, `shin${n}`, `foot${n}`));
    this.phases = list.map((l) => [l[1], l[2]]);
    this.feet = new Feet(this.limbs.map((l, i) => [l.home.x, l.home.z, list[i][1]]));
  }
  walk(root: Spot, vx: number, vz: number, yaw: number, cycles: number, gait: Gait, run: number, ground: (x: number, z: number) => number, dt: number) {
    this.feet.feet.forEach((f, i) => (f.phase = this.phases[i][0] + (this.phases[i][1] - this.phases[i][0]) * run));
    this.feet.update(root, vx, vz, yaw, cycles, gait, ground, dt);
  }
  /** `flat` keeps the hoof level with the ground. */
  stand(weight: number, flat = true) {
    const t = V();
    this.limbs.forEach((l, i) => {
      const f = this.feet.feet[i];
      this.rig.inside({ x: f.at.x, y: f.at.y + l.home.y, z: f.at.z }, t);
      l.solve(t, weight);
      if (flat) this.rig.square(`foot${this.names[i]}`, f.air ? Math.max(0, f.roll) * 1.2 : 0, 0, 0, weight);
    });
  }
}
