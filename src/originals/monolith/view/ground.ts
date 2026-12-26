// The ground: near tiles are the very triangles that feet stand on, the rest of the
// hall is a coarser sheet. Both are painted by the same hand.
import * as THREE from "three";
import { HALLS, ICE, REGION_IDS, regionAt, SASES, sasAt, SIDE, STEP, TILE, type Land, type Region } from "../world/land";
import { abs, clamp, floor, hypot, max, min, Noise, smooth } from "../world/noise";
import { currentAt } from "../sim/deep";
import { SHADOW } from "./suns";
import { matter } from "./matter";

export const COARSE = 4;
/** A coarse picture of a hall: heights, and which way its water runs. */
export class Relief {
  readonly region: Region;
  readonly n: number;
  readonly x0: number;
  readonly z0: number;
  readonly heights: Float32Array;
  texture: THREE.DataTexture;
  constructor(land: Land, region: Region) {
    const hall = HALLS[region], half = Math.ceil((hall.r + 14) / TILE) * TILE;
    this.region = region;
    this.x0 = Math.floor((hall.x - half) / TILE) * TILE;
    this.z0 = Math.floor((hall.z - half) / TILE) * TILE;
    const n = (this.n = Math.ceil((half * 2) / TILE + 1) * (TILE / COARSE) + 1);
    this.heights = new Float32Array(n * n);
    const data = new Uint16Array(n * n * 4), half16 = THREE.DataUtils.toHalfFloat;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = this.x0 + i * COARSE, z = this.z0 + j * COARSE, k = j * n + i, h = land.height(x, z);
      this.heights[k] = h;
      let fx = 0, fz = 0;
      if (region === 2 && h < hall.water + 1) {
        // Metal goes down to the moat, then around it.
        const lx = x - hall.x, lz = z - hall.z, r = hypot(lx, lz) || 1, ring = smooth(66, 54, r);
        fx = (-lx / r) * (1 - ring) * 0.5 + (lz / r) * ring * 0.3;
        fz = (-lz / r) * (1 - ring) * 0.5 - (lx / r) * ring * 0.3;
      }
      if (region === 4 && h < hall.water - 0.6) {
        const c = currentAt(x, z);
        fx = c.x * 0.32;
        fz = c.z * 0.32;
      }
      if (!region && h < 3) {
        // The river pushes along its bed, and dies in the lake.
        let best = 1e9;
        for (let p = 1; p < land.river.length; p++) {
          const a = land.river[p - 1], b = land.river[p], d = (x - (a.x + b.x) / 2) ** 2 + (z - (a.z + b.z) / 2) ** 2;
          if (d >= best) continue;
          best = d;
          const l = hypot(b.x - a.x, b.z - a.z) || 1, still = 1 - smooth(33, 28, p) * 0.12 - smooth(land.lake.r + 30, land.lake.r - 20, hypot(x - land.lake.x, z - land.lake.z)) * 0.95;
          fx = ((b.x - a.x) / l) * still;
          fz = ((b.z - a.z) / l) * still;
        }
      }
      data[k * 4] = half16(h);
      data[k * 4 + 1] = half16(fx);
      data[k * 4 + 2] = half16(fz);
      data[k * 4 + 3] = half16(1);
    }
    this.texture = new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.HalfFloatType);
    this.texture.minFilter = this.texture.magFilter = THREE.LinearFilter;
    this.texture.needsUpdate = true;
  }
  /** x0, z0 and one over the size, to find one's way in the texture. */
  get frame() {
    const s = this.n * COARSE;
    return new THREE.Vector4(this.x0 - COARSE / 2, this.z0 - COARSE / 2, 1 / s, 1 / s);
  }
  at(x: number, z: number) {
    const u = clamp((x - this.x0) / COARSE, 0, this.n - 1.001), v = clamp((z - this.z0) / COARSE, 0, this.n - 1.001), i = floor(u), j = floor(v), k = j * this.n + i, h = this.heights, fu = u - i, fv = v - j;
    return (h[k] * (1 - fu) + h[k + 1] * fu) * (1 - fv) + (h[k + this.n] * (1 - fu) + h[k + this.n + 1] * fu) * fv;
  }
}

/** Shares of grass, soil, rock, gravel, mud, moss. */
export class Painter {
  readonly out = new Float32Array(6);
  /** Heat under the crust, or threads under the moss. */
  glow = 0;
  private land: Land;
  private a: Noise;
  private b: Noise;
  constructor(land: Land) {
    this.land = land;
    this.a = new Noise(land.seed ^ 0x3311);
    this.b = new Noise(land.seed ^ 0x7123);
  }
  paint(x: number, z: number, y: number, slope: number) {
    const { out: o, land } = this, region = regionAt(z), n = this.a.at(x / 23, z / 23), m = this.b.at(x / 7.3, z / 7.3), road = land.roadAt(x, z);
    o.fill(0);
    this.glow = 0;
    const sas = sasAt(x, z, 5);
    if (sas && z < sas.from - 2 && z > sas.to) {
      o[3] = 1;
      return o;
    }
    let ruin = 0;
    for (const s of land.sites) if (s.region === region) ruin = max(ruin, smooth(s.r + 5, s.r * 0.55, hypot(x - s.x, z - s.z)));
    if (!region) {
      const run = min(land.riverAt(x, z) - 6, hypot(x - land.lake.x, z - land.lake.z) - land.lake.r), bank = smooth(1.5, 0.35, y + m * 0.4);
      o[0] = 1;
      o[5] = smooth(0.05, 0.5, n + m * 0.35) * 0.9 + smooth(14, 4, run) * 0.35;
      o[1] = smooth(3.4, 0.8, road + m) * 1.6 + smooth(0.32, 0.7, m - n * 0.4) * 0.7;
      o[3] = bank * 1.7 + smooth(2, 0.4, road + n) * 0.55 + ruin * smooth(-0.35, 0.3, m) * 0.7;
      o[4] = smooth(-0.6, -2.4, y) * 2;
      o[2] = smooth(0.62, 0.98, slope + m * 0.09) * 4 + smooth(30, 42, y) * smooth(-0.1, 0.4, m);
    } else if (region === 2) {
      const over = y - HALLS[2].water, run = land.veins!.at(x, z), hot = max(smooth(17, 7, run), smooth(22, 3, abs(hypot(x - HALLS[2].x, z - HALLS[2].z) - 45)));
      o[2] = 0.55 + smooth(0.5, 0.9, slope + m * 0.1) * 3 + smooth(0.1, 0.5, n) * 1.2;
      o[3] = 0.7 + smooth(-0.1, 0.5, m) * 1.3 + ruin * 0.8;
      o[1] = smooth(3.4, 0.8, road + m) * 1.8 + smooth(0.1, 0.6, -n) * 1.1;
      this.glow = clamp(smooth(2.6, 0.2, over) + hot * smooth(0.5, 0.1, slope) * 0.75) * smooth(1.5, 3.5, road);
    } else if (region === 3) {
      const over = y - HALLS[3].water;
      o[5] = smooth(0.4, 1.6, over) * (0.9 + smooth(-0.3, 0.3, n));
      o[4] = 0.35 + smooth(1.4, -0.4, over) * 1.8;
      o[1] = smooth(2.6, 0.9, road + m) * 1.1 + smooth(0.1, 0.5, m) * 0.5;
      o[2] = smooth(0.6, 0.95, slope + m * 0.09) * 4;
      o[3] = ruin * smooth(-0.2, 0.3, m) * 0.9;
      this.glow = smooth(-1.4, 0.4, over) * smooth(1.1, 0.6, slope) * (0.45 + 0.55 * smooth(-0.3, 0.4, n));
    } else if (region === 4) {
      const over = y - HALLS[4].water;
      o[4] = smooth(3.4, 1.4, over + m * 0.8) * 2.2;
      o[0] = smooth(1.8, 3.4, over + m * 0.6) * (0.8 + smooth(-0.3, 0.3, n) * 0.8);
      o[5] = smooth(-3, -9, over) * smooth(0, 0.5, n) * 0.8 + smooth(3, 6, over) * smooth(0.1, 0.5, -n) * 0.8;
      o[2] = smooth(0.62, 0.95, slope + m * 0.09) * 5;
      o[3] = smooth(2.6, 0.8, road + m) * smooth(-1.5, 0, over) * 1.4 + ruin * smooth(-0.3, 0.2, m) * 0.7;
      o[1] = smooth(2.2, 4, over) * smooth(0.2, 0.6, m - n * 0.3) * 0.7;
    } else if (region === 5) {
      const over = y - HALLS[5].water - ICE;
      o[5] = smooth(0.05, 0.015, over) * 4;
      o[0] = smooth(0.012, 0.06, over) * 2;
      o[2] = smooth(0.72, 1.05, slope + m * 0.1) * 5;
      o[3] = smooth(2.2, 0.7, road + m) * 1.1 * smooth(0.1, 0.4, over) + ruin * smooth(-0.1, 0.4, m) * 1.2;
    } else {
      const over = y - HALLS[1].water;
      o[4] = 0.75 + smooth(0.8, -0.2, over) * 1.4;
      o[5] = smooth(0.15, 0.9, over) * (0.5 + smooth(-0.3, 0.3, n) * 0.8);
      o[0] = smooth(1.4, 3.2, over) * smooth(-0.2, 0.35, m + n * 0.5) * 0.9;
      o[1] = smooth(2.4, 0.8, road + m) * 0.9 + smooth(0.1, 0.5, m) * 0.4;
      o[3] = ruin * smooth(-0.3, 0.2, m) * 1.1;
      o[2] = smooth(0.6, 0.95, slope + m * 0.09) * 4;
    }
    let sum = 0;
    for (const v of o) sum += v;
    for (let i = 0; i < 6; i++) o[i] /= sum;
    return o;
  }
}

const key = (i: number, j: number) => (i + 64) * 256 + (j + 64);
/** True where nobody will ever see the ground: behind the walls. */
export function hidden(i: number, j: number) {
  const x0 = i * TILE, z0 = j * TILE;
  if (SASES.some((s) => x0 < s.half + 4 && x0 + TILE > -s.half - 4 && z0 < s.from + 4 && z0 + TILE > s.to - 4)) return false;
  return HALLS.every((h) => hypot(clamp(h.x, x0, x0 + TILE) - h.x, clamp(h.z, z0, z0 + TILE) - h.z) > h.r + 6);
}
function sheet(n: number, step: number, x0: number, z0: number, height: (a: number, b: number) => number, painter: Painter, drop: number) {
  const rim = n + 2, position = new Float32Array(rim * rim * 3), normal = new Int8Array(rim * rim * 4), mixA = new Uint8Array(rim * rim * 4), mixB = new Uint8Array(rim * rim * 4), index: number[] = [];
  for (let b = 0; b < rim; b++) for (let a = 0; a < rim; a++) {
    // One more row all around hangs down, so that no gap shows between tiles.
    const u = clamp(a - 1, 0, n - 1), v = clamp(b - 1, 0, n - 1), skirt = u !== a - 1 || v !== b - 1, k = b * rim + a, h = height(u, v), x = x0 + u * step, z = z0 + v * step;
    position.set([x, skirt ? h - drop : h, z], k * 3);
    const dx = (height(u + 1, v) - height(u - 1, v)) / (2 * step), dz = (height(u, v + 1) - height(u, v - 1)) / (2 * step), l = 1 / Math.sqrt(1 + dx * dx + dz * dz);
    normal.set([-dx * l * 127, l * 127, -dz * l * 127, 0], k * 4);
    const w = painter.paint(x, z, h, hypot(dx, dz)), hollow = (height(u + 1, v) + height(u - 1, v) + height(u, v + 1) + height(u, v - 1)) / 4 - h;
    mixA.set([w[0] * 255, w[1] * 255, w[2] * 255, w[3] * 255], k * 4);
    mixB.set([w[4] * 255, w[5] * 255, painter.glow * 255, clamp(0.95 - (hollow / step) * 0.9, 0.6, 1) * 255], k * 4);
    if (a < rim - 1 && b < rim - 1) index.push(k, k + rim, k + 1, k + 1, k + rim, k + rim + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(normal, 4, true));
  g.setAttribute("mixA", new THREE.BufferAttribute(mixA, 4, true));
  g.setAttribute("mixB", new THREE.BufferAttribute(mixB, 4, true));
  g.setIndex(index);
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}
interface Patch {
  i: number;
  j: number;
  far: THREE.Mesh | null;
  near: THREE.Mesh | null;
}
export const NEAR = 118;
export class Ground {
  readonly group = new THREE.Group();
  readonly painter: Painter;
  readonly reliefs: Relief[];
  readonly material = matter("ground");
  private land: Land;
  private patches = new Map<number, Patch>();
  constructor(land: Land) {
    this.land = land;
    this.painter = new Painter(land);
    this.reliefs = REGION_IDS.map((r) => new Relief(land, r));
    for (const r of this.reliefs) for (let j = 0; j < (r.n - 1) / 16; j++) for (let i = 0; i < (r.n - 1) / 16; i++) {
      const ti = r.x0 / TILE + i, tj = r.z0 / TILE + j;
      if (hidden(ti, tj) || this.patches.has(key(ti, tj)) || regionAt(tj * TILE + 32) !== r.region) continue;
      this.patches.set(key(ti, tj), { i: ti, j: tj, far: null, near: null });
    }
  }
  private mesh(g: THREE.BufferGeometry) {
    const m = new THREE.Mesh(g, this.material);
    m.receiveShadow = m.castShadow = true;
    m.layers.enable(SHADOW.near);
    m.layers.enable(SHADOW.far);
    m.matrixAutoUpdate = false;
    this.group.add(m);
    return m;
  }
  /** Paints the whole of a hall, a few tiles at a time. True once it is done. */
  prepare(region: Region, budget: number) {
    const r = this.reliefs[region], side = TILE / COARSE;
    for (const p of this.patches.values()) {
      if (p.far || regionAt(p.j * TILE + 32) !== region) continue;
      if (budget-- <= 0) return false;
      const oi = (p.i * TILE - r.x0) / COARSE, oj = (p.j * TILE - r.z0) / COARSE;
      p.far = this.mesh(sheet(side + 1, COARSE, p.i * TILE, p.j * TILE, (a, b) => r.heights[clamp(oj + b, 0, r.n - 1) * r.n + clamp(oi + a, 0, r.n - 1)], this.painter, 5));
    }
    return true;
  }
  /** Fine tiles around everybody. */
  update(eyes: { x: number; z: number }[], budget: number) {
    for (const p of this.patches.values()) {
      const x0 = p.i * TILE, z0 = p.j * TILE;
      let d = Infinity;
      for (const e of eyes) d = min(d, hypot(clamp(e.x, x0, x0 + TILE) - e.x, clamp(e.z, z0, z0 + TILE) - e.z));
      if (d < NEAR && !p.near && (budget > 0 || d < 4)) {
        budget--;
        const t = this.land.tile(p.i, p.j), h = t.heights, land = this.land;
        p.near = this.mesh(sheet(SIDE, STEP, x0, z0, (a, b) => (a >= 0 && b >= 0 && a < SIDE && b < SIDE ? h[b * SIDE + a] : land.height(x0 + a * STEP, z0 + b * STEP)), this.painter, 2));
      } else if (d > NEAR + 50 && p.near) {
        this.group.remove(p.near);
        p.near.geometry.dispose();
        p.near = null;
      }
      if (p.near) p.near.visible = d < NEAR + 20;
      if (p.far) p.far.visible = !p.near?.visible;
    }
    return budget;
  }
  dispose() {
    this.patches.forEach((p) => {
      p.far?.geometry.dispose();
      p.near?.geometry.dispose();
    });
    this.reliefs.forEach((r) => r.texture.dispose());
    this.material.dispose();
  }
}
