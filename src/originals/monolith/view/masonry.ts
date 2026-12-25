// Concrete, slabs, plates: boxes gathered into a single draw per place.
import * as THREE from "three";
import type { Stuff } from "../world/kit";
import { cos, sin } from "../world/noise";
import { geometry, type Model } from "../../common/models";

export const STUFFS: Stuff[] = ["concrete", "slab", "metal", "rust", "glass", "dark", "glow"];
export interface Slab {
  /** Centre of the foot. */
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  yaw?: number;
  /** The far end (+z) stands higher by this much. */
  rise?: number;
  lean?: number;
  roll?: number;
  stuff?: Stuff;
  /** Size of the top compared with the foot. */
  taper?: number;
  /** Only its front (+z): windows, signs. */
  flat?: boolean;
}
const FACES: [n: [number, number, number], u: [number, number, number], v: [number, number, number]][] = [
  [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
];
export class Mason {
  private position: number[] = [];
  private normal: number[] = [];
  private cube: number[] = [];
  private size: number[] = [];
  private index: number[] = [];
  get empty() {
    return !this.position.length;
  }
  add(s: Slab) {
    const { w, h, d, rise = 0, lean = 0, roll = 0, taper = 1 } = s, yaw = s.yaw ?? 0, c = cos(yaw), n = sin(yaw), cl = cos(lean), sl = sin(lean), cr = cos(roll), sr = sin(roll), layer = STUFFS.indexOf(s.stuff ?? "concrete");
    const turn = (x: number, y: number, z: number, move: boolean) => {
      // Rolled around z, leaned around x, then turned; always about the foot.
      const x1 = x * cr - y * sr, y1 = x * sr + y * cr, y2 = y1 * cl - z * sl, z2 = y1 * sl + z * cl;
      return [x1 * c + z2 * n + (move ? s.x : 0), y2 + (move ? s.y : 0), -x1 * n + z2 * c + (move ? s.z : 0)];
    };
    for (const [N, U, V] of s.flat ? FACES.slice(0, 1) : FACES) {
      const first = this.position.length / 3, tilt = rise / d;
      // Sheared boxes keep their sides upright; only top and bottom change direction.
      let nx = N[0], ny = N[1], nz = N[2];
      if (rise && N[1]) {
        const l = Math.hypot(1, tilt);
        ny = N[1] / l;
        nz = (-N[1] * tilt) / l;
      }
      if (taper !== 1 && !N[1]) ny = (nx ? w : d) * (1 - taper) * 0.5 / h;
      const l = Math.hypot(nx, ny, nz);
      [nx, ny, nz] = turn(nx / l, ny / l, nz / l, false);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const p = [0, 1, 2].map((k) => N[k] + U[k] * a + V[k] * b), k = p[1] > 0 ? taper : 1, x = (p[0] * w * k) / 2, z = (p[2] * d * k) / 2, y = ((p[1] + 1) * h) / 2 + (rise ? (z / d + 0.5) * rise : 0);
        this.position.push(...turn(x, y, z, true));
        this.normal.push(nx * 127, ny * 127, nz * 127, 0);
        this.cube.push((p[0] * w) / 2, (p[1] * h) / 2, (p[2] * d) / 2);
        this.size.push(w / 2, h / 2, d / 2, layer);
      }
      this.index.push(first, first + 1, first + 2, first, first + 2, first + 3);
    }
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.position), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(this.normal), 4, true));
    g.setAttribute("cube", new THREE.BufferAttribute(new Float32Array(this.cube), 3));
    g.setAttribute("size", new THREE.BufferAttribute(new Float32Array(this.size), 4));
    g.setIndex(this.position.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.index), 1) : new THREE.BufferAttribute(new Uint16Array(this.index), 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }
}
/** Many models that never move, melted into one. */
export class Pile {
  private parts: { m: Model; at: THREE.Matrix4; bright: number }[] = [];
  get empty() {
    return !this.parts.length;
  }
  add(m: Model, x: number, y: number, z: number, yaw = 0, scale: number | [number, number, number] = 1, bright = 1, lean = 0) {
    const s = typeof scale === "number" ? new THREE.Vector3().setScalar(scale) : new THREE.Vector3(...scale), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, yaw, 0, "YXZ"));
    this.parts.push({ m, at: new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, s), bright });
  }
  build() {
    const n = this.parts.reduce((k, p) => k + p.m.count, 0), k = this.parts.reduce((s, p) => s + p.m.index.length, 0);
    const position = new Float32Array(n * 3), normal = new Int8Array(n * 4), uv = new Float32Array(n * 2), tint = new Uint8Array(n * 4), fx = new Uint8Array(n * 4), index = new Uint32Array(k), v = new THREE.Vector3(), r = new THREE.Matrix3();
    let at = 0, to = 0;
    for (const { m, at: place, bright } of this.parts) {
      r.getNormalMatrix(place);
      for (let i = 0; i < m.count; i++) {
        v.fromArray(m.position, i * 3).applyMatrix4(place).toArray(position, (at + i) * 3);
        v.set(m.normal[i * 4], m.normal[i * 4 + 1], m.normal[i * 4 + 2]).applyMatrix3(r).normalize().multiplyScalar(127);
        normal.set([v.x, v.y, v.z, 0], (at + i) * 4);
        for (let c = 0; c < 3; c++) tint[(at + i) * 4 + c] = Math.min(255, m.tint[i * 4 + c] * bright);
      }
      uv.set(m.uv, at * 2);
      fx.set(m.fx, at * 4);
      for (let i = 0; i < m.index.length; i++) index[to + i] = at + m.index[i];
      at += m.count;
      to += m.index.length;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(position, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(normal, 4, true));
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setAttribute("tint", new THREE.BufferAttribute(tint, 4, true));
    g.setAttribute("fx", new THREE.BufferAttribute(fx, 4, true));
    g.setIndex(new THREE.BufferAttribute(index, 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }
}
export { geometry };
