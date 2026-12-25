// Everything one sees from the boat: the front of each place, the ground it stands
// on, and what is left of the world around it.
import * as THREE from "three";
import { Rng, T, type Hotel } from "../hotel";
import { windowOn } from "./building";
import { LAYERS, type Layer } from "./matter";
import { Mesher, type Library } from "./models";

type V3 = [number, number, number];
/** A piece that moves by itself. */
export interface Moving {
  geometry: THREE.BufferGeometry;
  pose: (mesh: THREE.Object3D, time: number) => void;
}
export interface Sign {
  text: string;
  /** Letters that still work, by index. The others come and go. */
  alive: number[];
  x: number;
  y: number;
  z: number;
  width: number;
  color: string;
  tilt?: number;
}
const layer = (name: Layer) => LAYERS.indexOf(name) + 1;
const step = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function rough(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
const CLOTH = [225, 0, 0, 64], METAL = [120, 190, 0, 128];

/** Boxes, tubes and curved sheets, in a frame that can be moved about. */
class Yard {
  m = new Mesher();
  private frames: THREE.Matrix4[] = [];
  private frame = new THREE.Matrix4();
  private turn = new THREE.Matrix3();
  private library: Library;
  constructor(library: Library) {
    this.library = library;
  }
  within(x: number, y: number, z: number, yaw: number, draw: () => void, pitch = 0, roll = 0) {
    this.frames.push(this.frame);
    this.frame = this.frame.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, yaw, roll, "YXZ")).setPosition(x, y, z));
    this.turn.setFromMatrix4(this.frame);
    draw();
    this.frame = this.frames.pop()!;
    this.turn.setFromMatrix4(this.frame);
  }
  quad(p: number[][], n: number[], uv: number[][], shade: number[], l: Layer | null, tone: number[] = [255, 255, 255], fx: number[] = [128, 0, 0, 0], lamp = 0) {
    if (this.frames.length) {
      const v = new THREE.Vector3();
      p = p.map((a) => v.set(a[0], a[1], a[2]).applyMatrix4(this.frame).toArray());
      n = v.set(n[0], n[1], n[2]).applyMatrix3(this.turn).normalize().toArray();
    }
    this.m.quad(p, n, uv, shade, l ? layer(l) : 0, tone, fx, lamp);
  }
  /** Library models only know how to turn on themselves. */
  model(name: string, x: number, y: number, z: number, yaw = 0, scale = 1, lamp = 0, bright = 1) {
    const v = new THREE.Vector3(x, y, z).applyMatrix4(this.frame), e = new THREE.Euler().setFromRotationMatrix(this.frame, "YXZ");
    this.m.model(this.library.get(name)!, v.x, v.y, v.z, yaw + e.y, scale, lamp, bright);
  }
  slab(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, l: Layer | null, tone: number[], fx = [128, 0, 0, 0]) {
    const sides: [number[][], number[]][] = [
      [[[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0]], [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]],
      [[[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1]], [[[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0]],
      [[[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]], [[[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]]];
    sides.forEach(([p, q], i) => this.quad(p, q, p.map(([x, y, z]) => (q[1] ? [z, x] : q[0] ? [z, y] : [x, y])), i === 0 ? [1, 1, 1, 1] : [0.45, 0.45, 0.85, 0.85], l, tone, fx));
  }
  /** A flat wall facing south, cut in pieces so that the light can graze it. */
  panel(x0: number, x1: number, y0: number, y1: number, z: number, l: Layer, tone: number[], size = 1.5) {
    const nx = Math.max(1, Math.round((x1 - x0) / size)), ny = Math.max(1, Math.round((y1 - y0) / size)), k = (y: number) => (y < 0 ? 0.4 : 0.66 + 0.02 * y);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const a = mix(x0, x1, i / nx), b = mix(x0, x1, (i + 1) / nx), lo = mix(y0, y1, j / ny), hi = mix(y0, y1, (j + 1) / ny);
      this.quad([[a, lo, z], [b, lo, z], [b, hi, z], [a, hi, z]], [0, 0, 1], [[a, lo], [b, lo], [b, hi], [a, hi]], [k(lo), k(lo), k(hi), k(hi)], l, tone);
    }
  }
  /** A sheet given by a function; normals come from its slopes. */
  sheet(at: (u: number, v: number) => V3, nu: number, nv: number, l: Layer | null, tone: number[] | ((u: number, v: number) => number[]), options: { fx?: number[]; uv?: (u: number, v: number) => [number, number]; flip?: boolean; both?: boolean; shade?: (u: number, v: number) => number } = {}) {
    const { fx, uv = (u, v) => [u, v], flip, both, shade = () => 0.85 } = options, a = new THREE.Vector3(), b = new THREE.Vector3(), o = new THREE.Vector3();
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const c: [number, number][] = [[i / nu, j / nv], [(i + 1) / nu, j / nv], [(i + 1) / nu, (j + 1) / nv], [i / nu, (j + 1) / nv]], p = c.map(([u, v]) => at(u, v));
      a.set(...p[2]).sub(o.set(...p[0]));
      b.set(...p[3]).sub(o.set(...p[1]));
      const n = a.cross(b).normalize();
      if (!n.lengthSq()) continue;
      const color = typeof tone === "function" ? tone((i + 0.5) / nu, (j + 0.5) / nv) : tone, uvs = c.map(([u, v]) => uv(u, v)), s = c.map(([u, v]) => shade(u, v));
      if (!flip || both) this.quad(p, n.toArray(), uvs, s, l, color, fx);
      if (flip || both) this.quad([p[1], p[0], p[3], p[2]], n.clone().negate().toArray(), [uvs[1], uvs[0], uvs[3], uvs[2]], [s[1], s[0], s[3], s[2]], l, color, fx);
    }
  }
  /** A round bar along a path. */
  tube(path: V3[], radius: number, tone: number[], fx = METAL, sides = 5, l: Layer | null = null) {
    const up = new THREE.Vector3(), dir = new THREE.Vector3(), side = new THREE.Vector3(), rings = path.map((p, i) => {
      const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
      dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      side.crossVectors(dir, Math.abs(dir.y) > 0.95 ? up.set(1, 0, 0) : up.set(0, 1, 0)).normalize();
      up.crossVectors(side, dir);
      return Array.from({ length: sides + 1 }, (_, k) => {
        const t = (k / sides) * Math.PI * 2;
        return new THREE.Vector3(...p).addScaledVector(side, Math.cos(t) * radius).addScaledVector(up, Math.sin(t) * radius);
      });
    });
    for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < sides; k++) {
      const p = [rings[i][k], rings[i][k + 1], rings[i + 1][k + 1], rings[i + 1][k]], c = new THREE.Vector3(...path[i]).add(new THREE.Vector3(...path[i + 1])).multiplyScalar(0.5);
      const n = p[0].clone().add(p[2]).multiplyScalar(0.5).sub(c).normalize(), out = p[1].clone().sub(p[0]).cross(p[3].clone().sub(p[0])).dot(n) > 0;
      const q = (out ? p : [p[1], p[0], p[3], p[2]]).map((v) => v.toArray());
      this.quad(q, n.toArray(), [[0, i], [0.2, i], [0.2, i + 1], [0, i + 1]], [0.8, 0.8, 0.8, 0.8], l, tone, fx);
    }
  }
  /** Something round standing up: towers, tents, funnels. */
  turned(x: number, z: number, profile: [radius: number, y: number][], l: Layer | null, tone: number[] | ((u: number, v: number) => number[]), options: { sides?: number; fx?: number[]; squash?: number; span?: number; from?: number; to?: number } = {}) {
    const { sides = 20, squash = 1, fx, from = 0, to = 1 } = options, n = profile.length - 1;
    this.sheet((u, v) => {
      const k = Math.min(n - 1, Math.floor(v * n + 1e-6)), t = v * n - k, a = mix(from, to, u) * Math.PI * 2, r = mix(profile[k][0], profile[k + 1][0], t);
      return [x + Math.cos(a) * r, mix(profile[k][1], profile[k + 1][1], t), z - Math.sin(a) * r * squash];
    }, sides, n, l, tone, { fx, uv: (u, v) => [u * (options.span ?? profile[0][0] * 6.28), v * n < 1e-6 ? profile[0][1] : profile[Math.min(n, Math.round(v * n))][1]] });
  }
}

/** Hills and holes added to the shore of each place: x, z, radius, height. */
type Hill = [number, number, number, number];
export function outdoors(h: Hotel, library: Library, rng: Rng, sky: number) {
  const y = new Yard(library), wide = h.cols * T, deep = h.rows * T, mid = h.entrance.x, moving: Moving[] = [], signs: Sign[] = [], hills: Hill[] = [];
  const g = 1.1;
  pier(y, h, mid);
  if (h.place === "hotel") hotel();
  else if (h.place === "liner") liner();
  else if (h.place === "clinic") clinic();
  else fair();
  land();
  return { mesh: y.m.build(), moving, signs };

  function land() {
    const floor = (x: number, z: number) => {
      const d = Math.hypot(Math.max(0, -x, x - wide), Math.max(0, z, -deep - z));
      let v = mix(-0.5, -8, step(0, 30, d)) + (rough(x * 0.16, z * 0.16) - 0.5) * 2.4 * step(0, 5, d) + (rough(x * 0.5, z * 0.5) - 0.5) * 0.7 * step(1, 5, d);
      for (const [cx, cz, r, up] of hills) v += up * step(r, 0, Math.hypot(x - cx, z - cz)) * (0.8 + 0.4 * rough(x * 0.3, z * 0.3));
      // Dug out in front, where the boat comes in.
      return z > -1 ? mix(-5, v, Math.max(step(4.2, 10, Math.abs(x - mid)), step(1.4, -0.4, z))) : v;
    };
    const cell = 2.6, x0 = -52, x1 = wide + 52, z0 = -deep - 6, z1 = 56, nx = Math.round((x1 - x0) / cell), nz = Math.round((z1 - z0) / cell);
    y.sheet((u, v) => {
      const x = mix(x0, x1, u), z = mix(z1, z0, v);
      return [x, floor(x, z), z];
    }, nx, nz, "sand", (u, v) => {
      const x = mix(x0, x1, u), z = mix(z1, z0, v), up = floor(x, z);
      return up > 0.6 ? [150, 168, 130] : [205, 205, 196];
    }, { fx: [205, 0, 0, 0], uv: (u, v) => [mix(x0, x1, u), mix(z1, z0, v)], shade: (u, v) => (mix(z1, z0, v) < -3 && mix(x0, x1, u) > 1 && mix(x0, x1, u) < wide - 1 ? 0.2 : 0.8) });
    // Boulders where the sea has eaten the shore.
    for (let i = 0; i < 46; i++) {
      const x = rng.range(-26, wide + 26), z = rng.range(0.8, 34);
      if (Math.abs(x - mid) < 5 && z < 18) continue;
      y.model("rocks", x, floor(x, z) + rng.range(-0.2, 0.5), z, rng.range(0, 6), rng.range(0.8, 2.2));
    }
    // Stacks standing in deep water.
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const x = mid + s * rng.range(24, 58), z = rng.range(16, 58), size = rng.range(3.4, 7);
      y.model("rocks", x, -6 + size * 0.4, z, rng.range(0, 6), size, 0, 0.8);
      y.model("rocks", x + rng.range(-1, 1), -5 + size * 1.25, z + rng.range(-1, 1), rng.range(0, 6), size * 0.62, 0, 0.75);
    }
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) y.model("rocks", mid + s * rng.range(3.5, 4.7), rng.range(-2.4, -1.9), 5.5 + i * 1.35, rng.range(0, 6), rng.range(0.5, 0.9));
  }
  /** Doorway shared by every front: 2.2 wide, 2.62 high. */
  function front(x0: number, x1: number, top: number, z: number, l: Layer, tone: number[]) {
    y.panel(x0, mid - g, -5, top, z, l, tone);
    y.panel(mid + g, x1, -5, top, z, l, tone);
    y.panel(mid - g, mid + g, 2.62, top, z, l, tone);
    y.panel(mid - g, mid + g, -5, -0.02, z, l, tone);
    for (const s of [-1, 1]) y.slab(mid + s * 1.18 - 0.09, mid + s * 1.18 + 0.09, 0, 2.62, -0.13, z + 0.05, l === "steel" ? "steel" : "wood", [215, 200, 185]);
    y.slab(mid - 1.27, mid + 1.27, 2.55, 2.75, -0.13, z + 0.07, l === "steel" ? "steel" : "wood", [215, 200, 185]);
  }
  function house(x: number, z: number, yaw: number, w: number, d: number, tall: number, sink: number, lean = 0) {
    y.within(x, sink, z, yaw, () => {
      const l: Layer = rng.pick(["stone", "plaster", "planks"]), tone = rng.pick([[190, 190, 180], [150, 160, 160], [170, 150, 135]]), a = w / 2, b = d / 2, roof = w * 0.42;
      y.slab(-a, a, -4, tall, -b, b, l, tone);
      for (const s of [-1, 1]) {
        // Gables and slopes; a few slates are gone.
        y.quad(s > 0 ? [[-a, tall, b], [a, tall, b], [0, tall + roof, b], [0, tall + roof, b]] : [[a, tall, -b], [-a, tall, -b], [0, tall + roof, -b], [0, tall + roof, -b]], [0, 0, s], [[-a, 0], [a, 0], [0, roof], [0, roof]], [0.6, 0.6, 0.8, 0.8], l, tone);
        const e = 0.35, drop = (roof * e) / a, p = [[s * (a + e), tall - drop, b + 0.3], [s * (a + e), tall - drop, -b - 0.3], [0, tall + roof, -b - 0.3], [0, tall + roof, b + 0.3]];
        y.quad(s > 0 ? p : [p[1], p[0], p[3], p[2]], [s * roof, a, 0], [[0, 0], [d, 0], [d, w / 2], [0, w / 2]], [0.7, 0.7, 0.95, 0.95], "planks", [104, 114, 122], [200, 0, 0, 0]);
        y.quad(s > 0 ? [p[3], p[2], p[1], p[0]] : [p[0], p[1], p[2], p[3]], [-s * roof, -a, 0], [[0, 0], [d, 0], [d, 1], [0, 1]], [0.2, 0.2, 0.2, 0.2], "planks", [60, 60, 60]);
      }
      y.slab(a * 0.4, a * 0.4 + 0.6, tall, tall + roof + 0.9, -0.3, 0.3, "stone", [150, 140, 135]);
      const lit = rng.chance(0.3);
      for (let f = 0.9; f + 1.2 < tall; f += 2.5) for (const wx of w > 5 ? [-a * 0.5, a * 0.5] : [0]) {
        const glow = lit && f < 1 && wx <= 0;
        y.quad([[wx - 0.45, f, b + 0.02], [wx + 0.45, f, b + 0.02], [wx + 0.45, f + 1.2, b + 0.02], [wx - 0.45, f + 1.2, b + 0.02]], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]], [1, 1, 1, 1], null, glow ? [255, 176, 92] : [34, 48, 56], [40, 60, glow ? 70 : 0, 0]);
        y.slab(wx - 0.55, wx + 0.55, f - 0.1, f, b, b + 0.12, "wood", [150, 145, 135]);
        y.slab(wx - 0.03, wx + 0.03, f, f + 1.2, b, b + 0.06, "wood", [150, 145, 135]);
        // Somebody is standing right behind the glass.
        if (glow) y.quad([[wx - 0.17, f, b + 0.03], [wx + 0.17, f, b + 0.03], [wx + 0.08, f + 0.88, b + 0.03], [wx - 0.08, f + 0.88, b + 0.03]], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]], [1, 1, 1, 1], null, [8, 6, 5], [255, 0, 0, 0]);
      }
    }, rng.range(-0.05, 0.05) + lean, rng.range(-0.05, 0.05));
  }
  function hotel() {
    const stone = [186, 192, 188], far = 11.6, trim = [206, 208, 198];
    front(-0.1, wide + 0.1, far, 0.1, "plaster", stone);
    for (const [y0, y1, d] of [[3.2, 3.42, 0.32], [7.35, 7.55, 0.26], [far - 0.3, far + 0.1, 0.55]]) y.slab(-0.2, wide + 0.2, y0, y1, 0.1, 0.1 + d, "plaster", trim);
    for (let c = 0; c < h.cols; c++) for (let f = 0; f < 3; f++) {
      const x = (c + 0.5) * T;
      if (f === 0 && Math.abs(x - mid) < 3.2) continue;
      windowOn(y.m, x, 0.1, 0, 1, 1, 0, [0.05, 3.95, 7.5][f], rng.chance(0.08) ? 0 : sky);
      if (f && c % 3 === 1) {
        // Balconies nobody leans on.
        const b = [3.95, 7.5][f - 1] + 0.95;
        y.slab(x - 0.95, x + 0.95, b - 0.12, b, 0.1, 0.85, "plaster", trim);
        for (let k = 0; k <= 8; k++) y.slab(x - 0.92 + k * 0.23 - 0.012, x - 0.92 + k * 0.23 + 0.012, b, b + 0.72, 0.8, 0.825, null, [50, 58, 58], METAL);
        y.slab(x - 0.95, x + 0.95, b + 0.72, b + 0.77, 0.78, 0.85, null, [56, 62, 60], METAL);
      }
    }
    // Pilasters give the wall some depth.
    for (let c = 0; c <= h.cols; c++) if (Math.abs(c * T - mid) > 2.6) y.slab(c * T - 0.2, c * T + 0.2, -1, far - 0.3, 0.1, 0.24, "plaster", trim);
    // Corner towers under pointed roofs.
    for (const x of [0, wide]) {
      y.turned(x, 0.2, [[2.7, -5], [2.7, 3.2], [2.85, 3.3], [2.6, 3.45], [2.6, 7.35], [2.75, 7.45], [2.5, 7.6], [2.5, 12.6], [3, 12.8]], "plaster", stone, { sides: 24 });
      y.turned(x, 0.2, [[3.25, 12.8], [2.3, 14.2], [1.1, 17.4], [0.05, 21]], "planks", [84, 100, 110], { sides: 18, span: 12, fx: [200, 0, 0, 0] });
      for (const f of [0.7, 4.5, 8.6]) for (const a of [-0.9, 0, 0.9]) y.within(x, 0, 0.2, a, () => y.quad([[-0.42, f, 2.72], [0.42, f, 2.72], [0.42, f + 1.7, 2.72], [-0.42, f + 1.7, 2.72]], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]], [0.4, 0.4, 1, 1], null, [58, 92, 112], [16, 60, 210, 0], sky));
      y.tube([[x, 20.6, 0.2], [x, 22.6, 0.2]], 0.04, [60, 60, 58]);
    }
    // Mansard with its dormers, and chimneys.
    const slate = [84, 100, 110];
    y.sheet((u, v) => [mix(1.8, wide - 1.8, u), far + 0.1 + v * 4.4, 0.15 - v * v * 2.6 - v * 0.7], Math.round(wide / 3), 5, "planks", slate, { fx: [200, 0, 0, 0], uv: (u, v) => [v * 4.6, u * wide] });
    for (let c = 1; c < h.cols - 1; c += 2) {
      const x = (c + 0.5) * T;
      y.slab(x - 0.75, x + 0.75, far + 0.5, far + 2.5, -2.2, 0.1, "plaster", [150, 156, 152]);
      y.quad([[x - 0.42, far + 0.8, 0.12], [x + 0.42, far + 0.8, 0.12], [x + 0.42, far + 2.2, 0.12], [x - 0.42, far + 2.2, 0.12]], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]], [0.4, 0.4, 1, 1], null, c === 5 ? [255, 170, 90] : [58, 92, 112], [16, 60, c === 5 ? 60 : 210, 0], c === 5 ? 0 : sky);
      for (const s of [-1, 1]) {
        const p = [[x + s * 0.95, far + 2.35, 0.35], [x + s * 0.95, far + 2.35, -2.2], [x, far + 3.2, -2.2], [x, far + 3.2, 0.35]];
        y.quad(s > 0 ? p : [p[1], p[0], p[3], p[2]], [s * 0.65, 0.75, 0], [[0, 0], [2, 0], [2, 1], [0, 1]], [0.8, 0.8, 1, 1], "planks", slate);
      }
      if (c % 4 === 3) y.slab(x + 1.3, x + 2.1, far + 3, far + 6.4, -3.6, -2.8, "stone", [140, 130, 126]);
    }
    // Porch.
    for (const s of [-1, 1]) {
      y.model("column", mid + s * 1.85, 0, 0.75);
      y.model("weed", mid + s * 2.2, -0.02, 1.0, s, 1.3);
      y.model("coral", mid + s * 1.5, 0, 0.45, s * 2, 0.8);
      y.model("statue", mid + s * 3.1, 0, 0.75, 0, 1);
      y.slab(mid + s * 3.1 - 0.4, mid + s * 3.1 + 0.4, -3, 0, 0.35, 1.15, "stone", [170, 172, 168]);
    }
    y.slab(mid - 2.4, mid + 2.4, 3, 3.24, 0.1, 1.35, "plaster", trim);
    y.slab(mid - 2.6, mid + 2.6, -0.35, -0.01, 0.1, 1.3, "plaster", [150, 156, 156]);
    signs.push({ text: "MORTES-EAUX", alive: [0, 1, 2, 3], x: mid, y: 3.92, z: 1.4, width: 7.6, color: "#ff5a3c" });
    // The village went first. Its lamps still burn under the tide.
    for (const s of [-1, 1]) {
      const edge = s < 0 ? 0 : wide;
      hills.push([edge + s * 15, 6, 16, 5], [edge + s * 30, 20, 18, 5.500], [edge + s * 20, -14, 16, 6]);
      const plots: [number, number][] = [[9, 3], [16, 9], [11, 13], [23, 5], [22, 17], [32, 14], [31, 25], [18, 25]];
      plots.forEach(([dx, z], i) => house(edge + s * (dx + rng.range(-1, 1)), z + rng.range(-1, 1), -s * rng.range(0.2, 0.9), rng.range(4.4, 6.6), rng.range(5, 7.5), i % 3 ? 5.6 : 3.2, -1.6 - i * 0.24, rng.range(-0.06, 0.06)));
      for (const [dx, z, sink] of [[6.5, 9, -2.5], [13.5, 18, -2.6], [27, 10, -1.7]]) y.model("streetlamp", edge + s * dx, sink, z, -s * 0.8, 1.25);
      y.model("deadtree", edge + s * 6.2, -1.1, 3.4, s, 1.7);
      y.model("deadtree", edge + s * 27, -0.6, 18, s * 2, 2.1);
    }
    // A steeple that leans a little more every winter.
    y.within(-24, -2, 30, 0.5, () => {
      y.slab(-1.9, 1.9, -3, 11, -1.9, 1.9, "stone", [150, 156, 156]);
      y.turned(0, 0, [[3, 11], [1.6, 13.4], [0.05, 21]], "planks", [88, 104, 112], { sides: 4, span: 10, fx: [200, 0, 0, 0] });
      y.quad([[-0.6, 8, 1.92], [0.6, 8, 1.92], [0.6, 10, 1.92], [-0.6, 10, 1.92]], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]], [1, 1, 1, 1], null, [8, 10, 12], [200, 0, 0, 0]);
    }, 0.02, 0.09);
  }
  /** A liner that broke in two. The way in is through the wound. */
  function liner() {
    const paint = [214, 218, 206], hull = [120, 92, 84], x0 = -1.1, x1 = wide + 1.1, half = (x1 - x0) / 2, cx = (x0 + x1) / 2, decks = [3.1, 5.9, 8.7, 11.5];
    front(x0, x1, decks[0], 0.1, "steel", hull);
    // Open cabins, floor above floor, like a doll's house.
    decks.forEach((lo, f) => {
      if (f === decks.length - 1) return;
      const hi = decks[f + 1], inset = f * 1.2, a = x0 + inset, b = x1 - inset, back = -3.4;
      y.slab(a, b, lo - 0.16, lo, back, 0.5 - f * 0.18, "steel", [130, 108, 96]);
      y.panel(a, b, lo, hi, back, f === 1 ? "wallB" : "wallC", [200, 200, 195]);
      const rooms = Math.round((b - a) / 4.2);
      for (let i = 0; i <= rooms; i++) {
        const x = mix(a, b, i / rooms);
        y.slab(x - 0.05, x + 0.05, lo, hi - 0.16, back, -0.2 - rng.range(0, 1), "steel", paint);
        if (i === rooms) break;
        const at = x + (b - a) / rooms / 2;
        const what = rng.pick(["bunk", "bed", "wardrobe", "locker", "bathtub", "piano", "armchair"]);
        y.model(what, at + rng.range(-0.7, 0.7), lo, back + (what === "bed" || what === "piano" ? 1.2 : 0.55), what === "bunk" || what === "locker" || what === "wardrobe" ? 0 : rng.range(-0.4, 0.4));
        if (rng.chance(0.35)) y.model("chair", at + rng.range(-1.2, 1.2), lo, -0.5, rng.range(0, 6));
        if (rng.chance(0.24)) {
          // The current still reaches a few of them.
          y.model("cagelamp", at, lo + 1.7, back + 0.02, 0, 1);
          y.quad([[at - 1.6, lo + 0.1, back + 0.03], [at + 1.6, lo + 0.1, back + 0.03], [at + 1.6, hi - 0.2, back + 0.03], [at - 1.6, hi - 0.2, back + 0.03]], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]], [0.3, 0.3, 1, 1], null, [120, 82, 40], [200, 0, 26, 0]);
        }
      }
    });
    // Torn plates all around the wound.
    const rim = (t: number): [number, number] => {
      if (t < 0.36) return [x0, mix(-5, decks[1] + 1.4, t / 0.36)];
      if (t > 0.64) return [x1, mix(decks[1] + 1.4, -5, (t - 0.64) / 0.36)];
      const a = Math.PI * (1 - (t - 0.36) / 0.28);
      return [cx + Math.cos(a) * half, decks[1] + 1.4 + Math.sin(a) * 6.2];
    };
    for (let i = 0; i < 64; i++) {
      const t = i / 64, [ax, ay] = rim(t), [bx, by] = rim((i + 1) / 64), l = Math.hypot(bx - ax, by - ay), ox = -(by - ay) / l, oy = (bx - ax) / l, jag = 0.3 + hash(i, 3) * 1.7, curl = (hash(i, 7) - 0.35) * 1.1;
      const tip = (px: number, py: number, k: number): number[] => [px + ox * curl * k, py + oy * curl * k, 0.1 + jag * k];
      const p = [[ax, ay, -9], [bx, by, -9], [bx, by, 0.1], [ax, ay, 0.1]], n = [ox, oy, 0];
      for (const q of [p, [[ax, ay, 0.1], [bx, by, 0.1], tip(bx, by, hash(i + 1, 9)), tip(ax, ay, 1)]]) {
        const uv = q.map(([x, yy, z]) => [z, x + yy]);
        y.quad(q, n, uv, [0.7, 0.7, 0.9, 0.9], "steel", hull);
        y.quad([q[1], q[0], q[3], q[2]], n.map((v) => -v), [uv[1], uv[0], uv[3], uv[2]], [0.4, 0.4, 0.6, 0.6], "steel", [150, 110, 96]);
      }
    }
    for (let i = 0; i < 15; i++) {
      // Cables, pipes and ribs left hanging.
      const x = rng.range(x0 + 2, x1 - 2), top = rng.pick(decks.slice(1)), fall = rng.range(1, 2.8), out = rng.range(0.2, 1.3);
      if (Math.abs(x - mid) < 1.5) continue;
      y.tube(Array.from({ length: 6 }, (_, k): V3 => [x + Math.sin(k * 0.7 + i) * 0.16, top - 0.2 - (fall * k) / 5, 0.2 + out * Math.sin((k / 5) * 2)]), rng.pick([0.018, 0.03, 0.07]), rng.pick([[40, 38, 36], [92, 60, 44], [120, 110, 96]]));
    }
    // Upper works, funnels and a mast.
    y.slab(x0 + 5, x1 - 5, decks[3], decks[3] + 2.7, -22, -1.6, "steel", paint);
    y.slab(cx - 5.5, cx + 5.5, decks[3] + 2.7, decks[3] + 5, -18, -4, "steel", paint);
    for (let i = -3; i <= 3; i++) y.model("porthole", cx + i * 1.9, decks[3] + 1.5, -1.58, 0, 1, sky);
    for (const [z, lean] of [[-8, -0.06], [-20, 0.1]]) y.within(cx, decks[3] + 4.6, z, 0, () => y.turned(0, 0, [[2.4, 0], [2.3, 6.4], [2.5, 6.6], [2.5, 7], [2.3, 7.1], [2.2, 9.4], [1.9, 9.3]], "steel", (_, v) => (v > 0.55 ? [44, 42, 42] : [172, 54, 40]), { sides: 22, squash: 1.35 }), 0.12, lean);
    y.tube([[cx, decks[3] + 5, -4.5], [cx + 0.6, decks[3] + 15, -5]], 0.14, [120, 112, 100], [150, 60, 0, 32], 7);
    signs.push({ text: "SIRENIA", alive: [1, 2, 3], x: mid, y: 3.6, z: 0.95, width: 4.6, color: "#ffd08a", tilt: -0.05 });
    y.model("lifebuoy", mid - 1.75, 1.5, 0.14);
    y.model("chains", mid + 2.6, -0.02, 0.9, 1.2);
    // The other half, further out, screws in the air.
    const long = 34;
    y.within(mid - 27, -4.5, 33, 0.75, () => {
      const beam = (t: number) => 6.2 * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.45) / 0.55) ** 2.2));
      y.sheet((u, v) => {
        const a = mix(-0.12, 1.12, u) * Math.PI, w = beam(v) + 0.05;
        return [Math.cos(a) * w, -Math.sin(a) * w * 1.05 * (1 - v * 0.25) + 7, mix(0, -long, v)];
      }, 18, 20, "steel", (u, v) => (u > 0.22 && u < 0.78 ? [150, 62, 48] : v > 0.96 ? [90, 86, 80] : [86, 92, 96]), { uv: (u, v) => [u * 18, v * long], both: true });
      y.sheet((u, v) => [mix(-1, 1, u) * beam(v), 7 + 0.4, mix(0, -long, v)], 8, 12, "planks", [120, 116, 108], { uv: (u, v) => [u * 12, v * long] });
      y.slab(-3.4, 3.4, 7.4, 10, -20, -5, "steel", paint);
      y.turned(0, -11, [[1.8, 10], [1.7, 16.5], [1.5, 16.6]], "steel", [170, 56, 42], { sides: 16, squash: 1.3 });
      for (const s of [-1, 1]) {
        y.tube([[s * 2.6, 2.6, -long + 9], [s * 2.6, 2.2, -long + 2.6]], 0.3, [110, 90, 76], METAL, 8);
        y.model("propeller", s * 2.6, 2.2, -long + 2.2, 0, 0.72);
      }
      y.slab(-0.16, 0.16, -0.6, 5, -long - 0.6, -long + 2, "steel", [140, 70, 56]);
    }, 0.42, 0.2);
    // Lifeboats that never got far.
    for (const s of [-1, 1]) {
      const edge = s < 0 ? x0 : x1;
      hills.push([edge + s * 14, 12, 14, 3.4], [edge + s * 30, 26, 14, 3.6]);
      y.within(edge + s * 7, -1.2, 9, s * 0.9, () => {
        y.sheet((u, v) => {
          const a = u * Math.PI, w = 1.1 * Math.sin(Math.PI * mix(0.06, 0.94, v)) ** 0.6;
          return [Math.cos(a) * w, -Math.sin(a) * w * 0.8, mix(-3.2, 3.2, v)];
        }, 10, 12, "planks", paint, { both: true, uv: (u, v) => [u * 3, v * 6] });
      }, 0.12, s * 0.5);
      y.model("crate", edge + s * 5, -1.1, 5, 1, 1.1);
      y.model("crate", edge + s * 9, -1.8, 13, 2, 1.2);
      y.model("barrel", edge + s * 5.9, -1.2, 6.2, 1, 1.1);
    }
  }
  /** Quarantine house on its rock. It had its own cemetery. */
  function clinic() {
    const stone = [196, 200, 194], trim = [212, 210, 200], far = 11.2;
    front(-0.1, wide + 0.1, far, 0.1, "stone", stone);
    for (const [y0, y1, d] of [[3.15, 3.4, 0.3], [7.2, 7.4, 0.22], [far - 0.25, far + 0.2, 0.5]]) y.slab(-0.2, wide + 0.2, y0, y1, 0.1, 0.1 + d, "plaster", trim);
    for (let c = 0; c < h.cols; c++) for (let f = 0; f < 3; f++) {
      const x = (c + 0.5) * T;
      if (Math.abs(x - mid) < 3.2) continue;
      windowOn(y.m, x, 0.1, 0, 1, 1, 0, [0.05, 3.7, 7.1][f], rng.chance(0.12) ? 0 : sky, true);
    }
    // The clock tower stopped at ten past four.
    const t = 3.3;
    y.slab(mid - t, mid + t, 3.4, 19, -5.6, 0.75, "stone", stone);
    for (const s of [-1, 1]) y.slab(mid + s * (t - 0.25) - 0.35, mid + s * (t - 0.25) + 0.35, -1, 19, 0.1, 0.95, "stone", trim);
    y.slab(mid - t - 0.4, mid + t + 0.4, 18.7, 19.2, -6, 1.2, "plaster", trim);
    y.turned(mid, -2.4, [[5.6, 19.2], [3.4, 21.4], [0.05, 29]], "planks", [88, 104, 112], { sides: 4, span: 16, fx: [200, 0, 0, 0] });
    y.within(mid, 15.2, 0.8, 0, () => {
      y.sheet((u, v) => [Math.cos(u * 6.2832) * 1.7 * v, Math.sin(u * 6.2832) * 1.7 * v, 0], 28, 1, null, [255, 226, 176], { fx: [90, 0, 34, 0], both: true });
      y.tube(Array.from({ length: 29 }, (_, i): V3 => [Math.cos((i / 28) * 6.2832) * 1.75, Math.sin((i / 28) * 6.2832) * 1.75, 0.04]), 0.12, [60, 58, 52]);
      for (let i = 0; i < 12; i++) y.within(0, 0, 0.03, 0, () => y.slab(-0.05, 0.05, 1.3, 1.6, 0, 0.03, null, [20, 18, 16]), 0, (i / 12) * 6.2832);
      y.within(0, 0, 0.05, 0, () => y.slab(-0.05, 0.05, -0.2, 1.2, 0, 0.03, null, [16, 14, 12]), 0, -1.047);
      y.within(0, 0, 0.08, 0, () => y.slab(-0.07, 0.07, -0.2, 0.85, 0, 0.03, null, [16, 14, 12]), 0, -2.18);
    });
    for (const x of [mid - 1.2, mid + 1.2]) for (const f of [3.7, 7.1, 9.8]) windowOn(y.m, x, 0.75, 0, 1, 1, 0, f, sky, true);
    y.sheet((u, v) => [mix(-0.3, wide + 0.3, u), far + 0.2 + v * 3.6, 0.3 - v * 5], Math.round(wide / 3), 3, "planks", [88, 104, 112], { fx: [200, 0, 0, 0], uv: (u, v) => [v * 6, u * wide] });
    // Steps, lanterns, and the cross that should have been red.
    for (let i = 0; i < 3; i++) y.slab(mid - 2.3 - i * 0.3, mid + 2.3 + i * 0.3, -0.5 - i * 0.1, -0.02 - i * 0.14, 0.1, 0.5 + i * 0.32, "stone", trim);
    signs.push({ text: "SAINT-ELME", alive: [0, 1, 7, 9], x: mid, y: 3.2, z: 1.02, width: 4.6, color: "#bfe8dc" });
    for (const s of [-1, 1]) {
      const edge = s < 0 ? 0 : wide, bank = edge + s * 13;
      hills.push([bank, 7, 15, 6.4], [edge + s * 28, 17, 17, 7.4], [edge + s * 22, -14, 18, 8]);
      // Rows of graves going down into the water.
      for (let i = 0; i < 16; i++) {
        const gx = edge + s * (5 + (i % 4) * 2.4 + rng.range(-0.3, 0.3)), gz = 3 + Math.floor(i / 4) * 2.8 + rng.range(-0.3, 0.3), d = Math.hypot(gx - bank, gz - 7);
        y.model("grave", gx, mix(-0.6, -2, step(0, 14, gz)) + 5.4 * step(15, 0, d) - 0.25, gz, rng.range(-0.25, 0.25), rng.range(0.9, 1.25));
      }
      y.model("deadtree", edge + s * 9.5, 2.1, 5, s, 2);
      y.model("deadtree", edge + s * 17, 1.4, 12, s * 2, 2.5);
      y.model("deadtree", edge + s * 27, 2.6, 17, 1, 2.8);
      y.model("streetlamp", mid + s * 4.2, -0.6, 1.8, -s * 0.6, 1.1);
      y.model("statue", edge + s * 12.5, 4.4, 8.5, -s * 0.9, 1.7);
      // Railings with too many spikes.
      for (let i = 0; i < 26; i++) {
        const x = edge + s * (0.6 + i * 0.34);
        y.slab(x - 0.016, x + 0.016, -1, 1.5 + (i % 2) * 0.12, 1.2, 1.232, null, [44, 46, 46], METAL);
      }
      for (const r of [0.2, 1.2]) y.slab(Math.min(edge, edge + s * 9.4), Math.max(edge, edge + s * 9.4), r, r + 0.05, 1.19, 1.24, null, [44, 46, 46], METAL);
    }
    y.model("wheelchair", mid + 5.4, -0.75, 2.6, -2.4);
    y.model("wardbed", mid - 6, -1.1, 3.4, 0.8);
    house(-14, 24, 0.6, 5, 5, 3.4, -2.6, 0.08);
  }
  /** The fun fair kept its lights on, and its mouth open. */
  function fair() {
    y.panel(-0.6, mid - 5, -5, 3.6, 0.1, "canvas", [235, 225, 215]);
    y.panel(mid + 5, wide + 0.6, -5, 3.6, 0.1, "canvas", [235, 225, 215]);
    front(mid - 5, mid + 5, 3.4, 0.06, "planks", [150, 110, 90]);
    y.model("face", mid, 0, 0.16);
    // Big tops.
    const top = (x: number, z: number, r: number, wall: number, tall: number) => {
      const stripes = (u: number) => (Math.floor(u * 24) % 2 ? [150, 34, 30] : [208, 186, 138]);
      y.turned(x, z, [[r, -2], [r * 0.985, wall]], null, stripes, { sides: 48, fx: CLOTH });
      const slope = (v: number) => wall + (tall - wall) * (v * 0.55 + v ** 3 * 0.45);
      y.turned(x, z, Array.from({ length: 8 }, (_, i): [number, number] => [Math.max(0.12, r * 1.05 * (1 - i / 7)), slope(i / 7) - (i ? 0 : 0.3)]), null, stripes, { sides: 48, fx: CLOTH });
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        if (Math.sin(a) > 0.35) continue;
        y.within(x + Math.cos(a) * r * 1.06, slope(0) - 0.3, z - Math.sin(a) * r * 1.06, a + Math.PI / 2, () => y.quad([[-0.42, 0, 0], [0.42, 0, 0], [0.12, -0.55, 0], [-0.12, -0.55, 0]].reverse(), [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]], [1, 1, 1, 1], null, i % 2 ? [210, 180, 110] : [140, 34, 30], CLOTH));
      }
      y.tube([[x, tall - 0.3, z], [x, tall + 2.6, z]], 0.05, [90, 70, 50], [150, 0, 0, 32]);
      y.quad([[x, tall + 1.6, z], [x + 1.5, tall + 2.05, z + 0.1], [x + 1.5, tall + 2.05, z + 0.1], [x, tall + 2.5, z]], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]], [1, 1, 1, 1], null, [170, 40, 34], CLOTH);
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI * (1 + i / 12);
        bulb(x + Math.cos(a) * r * 1.07, slope(0) - 0.2, z - Math.sin(a) * r * 1.07, i);
      }
    };
    const bulb = (x: number, by: number, z: number, i: number) => {
      const s = 0.075, tone = [[255, 170, 90], [255, 110, 70], [255, 220, 130], [120, 230, 200]][i % 4];
      if (hash(i, x) < 0.3) return;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1]]) y.quad([[-s, -s], [s, -s], [s, s], [-s, s]].map(([u, v]) => [x + (a ? a * s : u), by + v, z + (b ? s : -a * u)]), [a, 0, b], [[0, 0], [1, 0], [1, 1], [0, 1]], [1, 1, 1, 1], null, tone, [60, 0, 220, 0]);
    };
    top(mid - 13, -9, 8.5, 4.6, 14);
    top(mid + 14, -11, 9.5, 5, 16);
    top(mid, -22, 13, 6, 22);
    const strings: [V3, V3][] = [[[mid - 5.4, 8.6, 0.9], [mid - 13, 13.6, -8.6]], [[mid + 5.4, 8.6, 0.9], [mid + 14, 15.6, -10.6]], [[mid - 2.4, 4.1, 4.6], [mid - 5.6, 7.5, 1]], [[mid + 2.4, 4.1, 4.6], [mid + 5.6, 7.5, 1]]];
    strings.forEach(([a, b], k) => {
      const at = (t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t) - Math.sin(t * Math.PI) * 1.1, mix(a[2], b[2], t)];
      y.tube(Array.from({ length: 9 }, (_, i) => at(i / 8)), 0.012, [30, 26, 22], CLOTH, 3);
      for (let i = 1; i < 13; i++) {
        const [x, by, z] = at(i / 13);
        bulb(x, by - 0.1, z, i + k);
      }
    });
    // An arch over the pier, with the price of everything worn off.
    for (const s of [-1, 1]) {
      y.slab(mid + s * 1.75 - 0.13, mid + s * 1.75 + 0.13, -4, 3.7, 4.4, 4.66, "wood", [190, 120, 90]);
      for (let i = 0; i < 9; i++) bulb(mid + s * 1.75, 0.5 + i * 0.36, 4.7, i);
      y.model("balloons", mid + s * 1.95, 0, 3.2, s, 0.9);
    }
    y.slab(mid - 2.3, mid + 2.3, 3.1, 4.3, 4.45, 4.6, "planks", [120, 40, 34]);
    signs.push({ text: "LUNA-MARÉE", alive: [5, 6, 7, 8, 9], x: mid, y: 3.7, z: 4.66, width: 4.3, color: "#ffc45e" });
    // The big wheel never stopped.
    const r = 11, hub: V3 = [mid + 21, 10.4, 3], wheel = new Yard(library);
    for (const z of [-0.75, 0.75]) {
      for (const k of [1, 0.88]) wheel.tube(Array.from({ length: 41 }, (_, i): V3 => [Math.cos((i / 40) * 6.2832) * r * k, Math.sin((i / 40) * 6.2832) * r * k, z]), 0.07, [150, 78, 62]);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.2832, b = ((i + 0.5) / 12) * 6.2832;
        wheel.tube([[0, 0, z], [Math.cos(a) * r, Math.sin(a) * r, z]], 0.05, [170, 160, 140], METAL, 4);
        wheel.tube([[Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88, z], [Math.cos(b) * r, Math.sin(b) * r, z], [Math.cos(a + 0.5236) * r * 0.88, Math.sin(a + 0.5236) * r * 0.88, z]], 0.035, [150, 78, 62], METAL, 4);
        const s = 0.11, tone = [[255, 120, 70], [255, 200, 100], [130, 230, 200]][i % 3];
        for (const at of [0.35, 0.6, 0.94]) if (hash(i, at * 9) > 0.28) wheel.quad([[-s, -s], [s, -s], [s, s], [-s, s]].map(([u, v]) => [Math.cos(a) * r * at + u, Math.sin(a) * r * at + v, z + (z > 0 ? 0.1 : -0.1)]), [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]], [1, 1, 1, 1], null, tone, [60, 0, 230, 0]);
      }
    }
    for (let i = 0; i < 12; i++) wheel.tube([[Math.cos((i / 12) * 6.2832) * r, Math.sin((i / 12) * 6.2832) * r, -0.75], [Math.cos((i / 12) * 6.2832) * r, Math.sin((i / 12) * 6.2832) * r, 0.75]], 0.05, [120, 110, 100], METAL, 4);
    wheel.tube([[0, 0, -1.2], [0, 0, 1.2]], 0.45, [110, 60, 50], METAL, 10);
    // It hesitates at the top, as if to let somebody off.
    const spin = (t: number) => -(t * 0.1 + Math.sin(t * 0.4) * 0.14);
    moving.push({ geometry: wheel.m.build(), pose: (o, t) => (o.position.set(...hub), o.rotation.set(0, 0, spin(t))) });
    const car = new Yard(library);
    car.model("gondola", 0, 0, 0, 0, 1);
    const cabin = car.m.build();
    for (let i = 0; i < 12; i++) if (i !== 7) moving.push({ geometry: cabin, pose: (o, t) => {
      const a = (i / 12) * 6.2832 + spin(t);
      o.position.set(hub[0] + Math.cos(a) * r, hub[1] + Math.sin(a) * r, hub[2]);
      o.rotation.set(0, 0, Math.sin(t * 1.1 + i * 2) * 0.06);
    } });
    for (const z of [-1.7, 1.7]) for (const s of [-1, 1]) y.tube([[hub[0], hub[1], hub[2] + z * 0.7], [hub[0] + s * 6, -4, hub[2] + z * 1.6]], 0.2, [170, 150, 130], METAL, 7);
    // A coaster that dives into the sea and does not come back up.
    const rail = (t: number): V3 => [mid - 19 - Math.sin(t * 3.1) * 7, 3.4 + Math.cos(t * 7) * 3.4 * (1 - t * 0.6) - t * t * 8, 2 + t * 34];
    for (const s of [-0.45, 0.45]) y.tube(Array.from({ length: 60 }, (_, i): V3 => {
      const p = rail(i / 59);
      return [p[0] + s, p[1], p[2]];
    }), 0.07, [170, 70, 56], METAL, 5);
    for (let i = 0; i < 60; i++) {
      const p = rail(i / 59);
      y.slab(p[0] - 0.6, p[0] + 0.6, p[1] - 0.12, p[1] - 0.05, p[2] - 0.08, p[2] + 0.08, "wood", [180, 170, 150]);
      if (i % 5 === 0 && p[1] > -5) for (const s of [-1, 1]) y.tube([[p[0] + s * 0.45, p[1] - 0.1, p[2]], [p[0] + s * 1.3, -8, p[2]]], 0.09, [140, 130, 112], [170, 0, 0, 32], 5);
    }
    const cartAt = rail(0.3);
    y.model("cart", cartAt[0], cartAt[1] + 0.05, cartAt[2], 0, 1.05);
    for (const s of [-1, 1]) {
      const edge = s < 0 ? 0 : wide;
      hills.push([edge + s * 12, 7, 12, 3.2], [edge + s * 28, 22, 14, 3]);
      y.model("booth", mid + s * 7.4, -0.05, 1.2, -s * 0.3, 1.1);
      y.model("clownhead", edge + s * 5, -0.7, 4, -s * 0.7, 1.7);
      y.model("pony", edge + s * 9, -1.4, 8, s * 1.3, 1.1);
      y.model("waxA", mid + s * 5.3, -0.05, 1.5, -s * 0.5, 1.05);
    }
    y.slab(-0.6, wide + 0.6, -5, -0.05, 0.1, 2.2, "planks", [130, 124, 112]);
  }
}

/** Planks, beams, piles and rope, then the slipway where the boat waits for the sea. */
function pier(y: Yard, h: Hotel, mid: number) {
  const { pier, boat } = h;
  for (let z = 0.1, i = 0; z < boat.z0 - 0.1; z += 0.3, i++) y.slab(pier.x0 - 0.12 - (i % 3) * 0.02, pier.x1 + 0.12 + ((i * 7) % 4) * 0.02, -0.07 - (i % 5) * 0.004, -0.004 * (i % 3), z, z + 0.285, "planks", [200 - (i % 4) * 18, 196 - (i % 4) * 18, 190 - (i % 4) * 18]);
  for (const x of [pier.x0, pier.x1]) {
    y.slab(x - 0.07, x + 0.07, -0.26, -0.07, 0, boat.z0, "wood", [170, 160, 150]);
    for (let z = 0.8; z < boat.z0; z += 1.9) {
      y.slab(x - 0.09, x + 0.09, -6, 1.02, z - 0.09, z + 0.09, "wood", [165, 155, 140]);
      y.slab(x - 0.11, x + 0.11, 1.02, 1.08, z - 0.11, z + 0.11, "wood", [200, 190, 175]);
    }
    for (let z = 0.8; z + 1.9 < boat.z0 + 0.2; z += 1.9) y.tube(Array.from({ length: 9 }, (_, k): V3 => [x, 0.94 - Math.sin((k / 8) * Math.PI) * 0.16, z + (k / 8) * 1.9]), 0.02, [196, 178, 140], CLOTH, 6);
  }
  y.slab(mid - 3.4, mid + 3.4, -6, -1.45, 5.4, 17, "stone", [150, 156, 150]);
  for (const z of [7.6, 10, 12]) y.slab(mid - 1.9, mid + 1.9, -1.45, -1.2, z - 0.14, z + 0.14, "wood", [150, 140, 125]);
}
