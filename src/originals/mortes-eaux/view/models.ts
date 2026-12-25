import * as THREE from "three";
import url from "../assets/models.bin?url";

export interface Bone {
  name: string;
  parent: number;
  x: number;
  y: number;
  z: number;
}
export interface Model {
  name: string;
  count: number;
  position: Float32Array;
  normal: Int8Array;
  uv: Float32Array;
  tint: Uint8Array;
  fx: Uint8Array;
  index: Uint16Array | Uint32Array;
  bones?: Bone[];
  skinIndex?: Uint8Array;
  skinWeight?: Uint8Array;
  low: THREE.Vector3;
  high: THREE.Vector3;
}
export type Library = Map<string, Model>;

interface Entry {
  name: string;
  at: number;
  n: number;
  k: number;
  lo: number[];
  span: number[];
  wide?: 1;
  bones?: [string, number, number, number, number][];
}
/** Reads the file written by tools/mortes-eaux/lib.py. */
export async function loadModels(): Promise<Library> {
  const buffer = await (await fetch(url)).arrayBuffer(), size = new DataView(buffer).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size))) as Entry[], base = 4 + size;
  const library: Library = new Map();
  for (const e of head) {
    let at = base + e.at;
    const take = <A>(make: new (b: ArrayBuffer, o: number, n: number) => A, n: number, bytes: number) => {
      const a = new make(buffer, at, n);
      at += n * bytes;
      return a;
    };
    const p = take(Uint16Array, e.n * 4, 2), normal = take(Int8Array, e.n * 4, 1), t = take(Int16Array, e.n * 2, 2), tint = take(Uint8Array, e.n * 4, 1), fx = take(Uint8Array, e.n * 4, 1);
    const bones = e.bones?.map(([name, parent, x, y, z]) => ({ name, parent, x, y, z }));
    const skinIndex = bones && take(Uint8Array, e.n * 4, 1), skinWeight = bones && take(Uint8Array, e.n * 4, 1);
    const index = e.wide ? take(Uint32Array, e.k, 4) : take(Uint16Array, e.k, 2);
    const position = new Float32Array(e.n * 3), uv = new Float32Array(e.n * 2);
    for (let i = 0; i < e.n; i++) {
      for (let c = 0; c < 3; c++) position[i * 3 + c] = e.lo[c] + (p[i * 4 + c] / 65535) * e.span[c];
      uv[i * 2] = (t[i * 2] / 32767) * 8;
      uv[i * 2 + 1] = (t[i * 2 + 1] / 32767) * 8;
    }
    const low = new THREE.Vector3(...e.lo), high = new THREE.Vector3(...e.span).add(low);
    library.set(e.name, { name: e.name, count: e.n, position, normal, uv, tint, fx, index, bones, skinIndex, skinWeight, low, high });
  }
  return library;
}

export function geometry(m: Model): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(m.position, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(m.normal, 4, true));
  g.setAttribute("uv", new THREE.BufferAttribute(m.uv, 2));
  g.setAttribute("tint", new THREE.BufferAttribute(m.tint, 4, true));
  g.setAttribute("fx", new THREE.BufferAttribute(m.fx, 4, true));
  g.setAttribute("place", new THREE.BufferAttribute(new Uint8Array(m.count * 4), 4));
  if (m.skinIndex && m.skinWeight) {
    g.setAttribute("skinIndex", new THREE.BufferAttribute(m.skinIndex, 4));
    g.setAttribute("skinWeight", new THREE.BufferAttribute(m.skinWeight, 4, true));
  }
  g.setIndex(new THREE.BufferAttribute(m.index, 1));
  g.boundingBox = new THREE.Box3(m.low.clone(), m.high.clone());
  g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
  return g;
}

/** Collects static pieces into a single draw call. */
export class Mesher {
  position: number[] = [];
  normal: number[] = [];
  uv: number[] = [];
  tint: number[] = [];
  fx: number[] = [];
  place: number[] = [];
  index: number[] = [];
  zone = 0;
  get size() {
    return this.position.length / 3;
  }
  model(m: Model, x: number, y: number, z: number, yaw = 0, scale = 1, lamp = 0, bright = 1) {
    const first = this.size, c = Math.cos(yaw), s = Math.sin(yaw);
    for (let i = 0; i < m.count; i++) {
      const px = m.position[i * 3] * scale, py = m.position[i * 3 + 1] * scale, pz = m.position[i * 3 + 2] * scale;
      this.position.push(x + px * c + pz * s, y + py, z - px * s + pz * c);
      const nx = m.normal[i * 4], ny = m.normal[i * 4 + 1], nz = m.normal[i * 4 + 2];
      this.normal.push(Math.round(nx * c + nz * s), ny, Math.round(-nx * s + nz * c), 0);
      this.uv.push(m.uv[i * 2] * scale, m.uv[i * 2 + 1] * scale);
      this.tint.push(m.tint[i * 4] * bright, m.tint[i * 4 + 1] * bright, m.tint[i * 4 + 2] * bright, 0);
      this.fx.push(m.fx[i * 4], m.fx[i * 4 + 1], m.fx[i * 4 + 2], m.fx[i * 4 + 3]);
      this.place.push(this.zone, m.fx[i * 4 + 2] > 60 ? lamp : 0, 0, 0);
    }
    for (let i = 0; i < m.index.length; i++) this.index.push(first + m.index[i]);
  }
  /** Four corners counter-clockwise, with one shade per corner. */
  quad(p: number[][], n: number[], uv: number[][], shade: number[], layer: number, color: number[] = [255, 255, 255], fx: number[] = [128, 0, 0, 0], lamp = 0) {
    const first = this.size;
    for (let i = 0; i < 4; i++) {
      this.position.push(p[i][0], p[i][1], p[i][2]);
      this.normal.push(n[0] * 127, n[1] * 127, n[2] * 127, 0);
      this.uv.push(uv[i][0], uv[i][1]);
      // Shades are given in linear light, tints are stored with a 2.2 curve.
      const k = Math.pow(Math.max(0, shade[i]), 1 / 2.2);
      this.tint.push(color[0] * k, color[1] * k, color[2] * k, layer);
      this.fx.push(fx[0], fx[1], fx[2], fx[3]);
      this.place.push(this.zone, lamp, 0, 0);
    }
    // Split along the brighter diagonal so that corners stay soft.
    if (shade[0] + shade[2] >= shade[1] + shade[3]) this.index.push(first, first + 1, first + 2, first, first + 2, first + 3);
    else this.index.push(first + 1, first + 2, first + 3, first + 1, first + 3, first);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.position), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(this.normal), 4, true));
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(this.uv), 2));
    g.setAttribute("tint", new THREE.BufferAttribute(new Uint8ClampedArray(this.tint), 4, true));
    g.setAttribute("fx", new THREE.BufferAttribute(new Uint8Array(this.fx), 4, true));
    g.setAttribute("place", new THREE.BufferAttribute(new Uint8Array(this.place), 4));
    g.setIndex(this.size > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.index), 1) : new THREE.BufferAttribute(new Uint16Array(this.index), 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }
}
