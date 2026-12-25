import * as THREE from "three";
import { readModels, type Model } from "../../common/models";
import url from "../assets/models.bin?url";

export { geometry } from "../../common/models";
export type { Bone, Library, Model } from "../../common/models";
export const loadModels = () => readModels(url);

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
