// Reads the packed models and turns them into geometries. Shared by the 3D games.
import * as THREE from "three";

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
/** A whole file, telling how much of it came, 0..1. The phone page packs it with gzip. */
async function whole(url: string, tell?: (share: number) => void): Promise<ArrayBuffer> {
  const r = await fetch(url), total = Number(r.headers.get("content-length"));
  if (!r.ok) throw new Error(`${url} : ${r.status}`);
  if (!tell || !r.body) return r.arrayBuffer();
  const parts: Uint8Array<ArrayBuffer>[] = [], reader = r.body.getReader();
  for (let got = 0; ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    got += value.length;
    if (total) tell(Math.min(1, got / total));
  }
  const file = new Blob(parts), packed = parts[0]?.[0] === 0x1f && parts[0][1] === 0x8b;
  parts.length = 0;
  return packed ? new Response(file.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : file.arrayBuffer();
}
/** Reads the file written by tools/mortes-eaux/lib.py. */
export async function readModels(url: string, tell?: (share: number) => void): Promise<Library> {
  const buffer = await whole(url, tell), size = new DataView(buffer).getUint32(0, true);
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
