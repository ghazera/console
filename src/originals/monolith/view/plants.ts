// Trees, rocks and everything that can be picked. Around each camera stand the full
// models; further away, whole tiles of light ones that vanish exactly where these begin.
import * as THREE from "three";
import { NODES, type NodeKind } from "../data/nodes";
import type { World } from "../sim/state";
import { HALLS, regionAt, TILE, type Growth, type Region } from "../world/land";
import { abs, clamp, cos, floor, hash, hypot, sin } from "../world/noise";
import type { Ground } from "./ground";
import { hidden } from "./ground";
import type { Lamp, Lamps } from "./lamps";
import { matter, type Band } from "./matter";
import { placed, shades, type Shelf } from "./shelf";
import { MIRROR, SHADOW } from "./suns";

const TREES: NodeKind[] = ["oak", "filin", "pine", "elder", "deadwood", "mangrove", "charwood", "gill", "palm", "frostpine"];
export const isTree = (k: NodeKind) => TREES.includes(k);
export function modelOf(g: Growth) {
  if (g.kind === "rock") return `rock-${floor(g.whim * 2.999)}`;
  if (g.kind === "boulder") return `boulder-${floor(g.whim * 1.999)}`;
  return g.kind;
}
const MODELS: [string, number][] = [["palm", 90], ["frostpine", 170], ["kelp", 150], ["coral", 130], ["mussel", 90], ["driftwood", 60], ["iceblock", 60], ["cryo", 40], ["cabinet", 40], ["snowberry", 60], ["oak", 160], ["filin", 160], ["pine", 160], ["elder", 12], ["deadwood", 120], ["mangrove", 120], ["bush", 140], ["rock-0", 90], ["rock-1", 90], ["rock-2", 90], ["boulder-0", 24], ["boulder-1", 24], ["heap", 60], ["crystal", 40], ["stick", 200], ["pebble", 160], ["cap", 140], ["flax", 240], ["bulb", 80], ["crust", 60], ["peat", 60], ["reed", 260], ["lume", 160], ["stump", 60], ["fern", 420], ["slagheap", 60], ["wreckage", 60], ["charwood", 120], ["vein", 40], ["cinderbush", 80], ["gill", 90], ["glowcap", 110], ["silkweb", 70], ["blackrock", 40], ["palefern", 160]];
/** What grows with a light in it: colour, power, reach, height. */
const GLOWS: Partial<Record<NodeKind, [string, number, number, number]>> = { cryo: ["#8fd8ff", 5, 10, 1], cabinet: ["#9fe0ff", 2.4, 6, 1.6], coral: ["#ff9ac0", 1.6, 6, 0.7], glowcap: ["#ffb46a", 3.4, 7, 0.7], gill: ["#58e6d0", 6.5, 13, 3.1], vein: ["#ff7a2a", 9, 10, 1], cinderbush: ["#ff8a3a", 1.6, 5, 0.6], silkweb: ["#bfe0ff", 1.4, 5, 1.2], lume: ["#7df0e0", 1.2, 5, 0.6] };
/** Metres beyond which a tile of trees shows its lightest version. */
const LEAN = 130;
interface Tilt {
  growth: Growth;
  t: number;
  power: number;
  yaw: number;
}
/** What stands around one camera. */
class Near {
  readonly sets = new Map<string, THREE.InstancedMesh>();
  readonly slots = new Map<number, [string, number]>();
  readonly lit = new Map<number, Growth>();
  x = 1e9;
  z = 1e9;
  constructor(shelf: Shelf, group: THREE.Group, band: Band, small: Band) {
    for (const [name, most] of MODELS) {
      const m = shelf.crowd(name, most, isTree(name as NodeKind) ? band : small);
      m.frustumCulled = false;
      this.sets.set(name, m);
      group.add(m);
    }
  }
  show(on: boolean) {
    for (const m of this.sets.values()) m.visible = on && m.count > 0;
  }
}
export class Plants {
  readonly group = new THREE.Group();
  /** Distance at which full models give way. */
  reach = 60;
  small = 62;
  private band: Band = { value: new THREE.Vector4(-2, -1, 50, 60) };
  private smallBand: Band = { value: new THREE.Vector4(-2, -1, 46, 60) };
  private farBand: Band = { value: new THREE.Vector4(50, 60, 9998, 9999) };
  private near: Near[] = [];
  private far: [full: THREE.InstancedMesh, light: THREE.InstancedMesh][] = [];
  private farAt = new Map<number, [THREE.InstancedMesh, number, Growth]>();
  private down = new Set<number>();
  private falls = new Map<number, THREE.Mesh>();
  private tilts: Tilt[] = [];
  private ferns = new Map<string, Float32Array>();
  private shelf: Shelf;
  private world: World;
  private ground: Ground;
  private material: THREE.MeshStandardMaterial;
  private revision = -1;
  private lamps: Lamps;
  private lit = new Map<number, Lamp>();
  constructor(shelf: Shelf, world: World, ground: Ground, lamps: Lamps) {
    this.lamps = lamps;
    this.shelf = shelf;
    this.world = world;
    this.ground = ground;
    this.material = matter("flora", { band: this.farBand });
    for (let i = 0; i < 2; i++) this.near.push(new Near(shelf, this.group, this.band, this.smallBand));
  }
  /** Shorter sight on modest machines. */
  range(reach: number) {
    this.reach = reach;
    this.small = reach + 2;
    this.band.value.set(-2, -1, reach - 10, reach);
    this.smallBand.value.set(-2, -1, reach - 14, reach);
    this.farBand.value.set(reach - 10, reach, 9998, 9999);
    for (const n of this.near) n.x = 1e9;
  }
  /** Sows distant trees over a hall. Costly, so in slices; true once done. */
  private queue: [number, number][][] = HALLS.map(() => []);
  private sown = HALLS.map(() => false);
  prepare(region: Region, budget: number) {
    if (this.sown[region]) return true;
    const q = this.queue[region], hall = HALLS[region];
    if (!q.length) {
      const big = TILE * 2;
      for (let j = floor((hall.z - hall.r) / big); j <= floor((hall.z + hall.r) / big); j++) for (let i = floor((hall.x - hall.r) / big); i <= floor((hall.x + hall.r) / big); i++) q.push([i, j]);
    }
    while (budget-- > 0 && q.length) {
      const [bi, bj] = q.pop()!, lists = new Map<NodeKind, Growth[]>();
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
        const i = bi * 2 + a, j = bj * 2 + b;
        if (hidden(i, j) || regionAt(j * TILE + 32) !== region) continue;
        for (const g of this.world.land.tile(i, j).growth) if (isTree(g.kind)) lists.set(g.kind, [...(lists.get(g.kind) ?? []), g]);
      }
      for (const [kind, list] of lists) {
        const m = new THREE.InstancedMesh(this.shelf.shape(`${kind}-far`), this.material, list.length), light = new THREE.InstancedMesh(this.shelf.shape(`${kind}-far-lean`), this.material, list.length);
        list.forEach((g, n) => {
          const gone = (this.world.marks.get(g.id)?.health ?? 1) <= 0;
          m.setMatrixAt(n, placed(g.x, g.y, g.z, g.yaw, gone ? 0 : g.scale));
          this.farAt.set(g.id, [m, n, g]);
          if (gone) this.down.add(g.id);
        });
        // Two versions of the same tile share their places: the light one is for the
        // shadows, the mirror, and eyes that are far enough.
        light.instanceMatrix = m.instanceMatrix;
        light.customDepthMaterial = this.shelf.plantShade;
        light.castShadow = light.receiveShadow = m.receiveShadow = true;
        light.layers.enable(SHADOW.far);
        light.layers.enable(MIRROR);
        m.computeBoundingSphere();
        light.boundingSphere = m.boundingSphere;
        this.far.push([m, light]);
        this.group.add(m, light);
      }
    }
    this.sown[region] = !q.length;
    return this.sown[region];
  }
  /** A stroke makes the trunk shiver. */
  shake(x: number, z: number, power: number, from: number) {
    let best: Growth | null = null, d = 2.6;
    for (const g of this.world.land.tile(floor(x / TILE), floor(z / TILE)).growth) {
      const e = hypot(g.x - x, g.z - z) - NODES[g.kind].radius * g.scale;
      if (e < d) [best, d] = [g, e];
    }
    if (best) this.tilts.push({ growth: best, t: 0, power, yaw: from });
  }
  private fernsOf(i: number, j: number) {
    const key = `${i}:${j}`;
    let f = this.ferns.get(key);
    if (f) return f;
    const list: number[] = [], w = this.world;
    for (let n = 0; n < 190; n++) {
      const x = (i + hash(i, n, j + 1)) * TILE, z = (j + hash(j, n, i + 77)) * TILE;
      if (regionAt(z) || hypot(x, z) > HALLS[0].r - 8) continue;
      const y = w.land.soil(x, z), slope = w.land.slope(x, z);
      if (y < 0.7 || slope > 0.8 || this.ground.painter.paint(x, z, y, slope)[5] < 0.34 || w.space.floorAt(x, z, y + 0.6).y > y + 0.05) continue;
      list.push(x, y - 0.03, z, hash(n, i, j) * 6.28, 0.6 + 0.75 * hash(n, j, i));
    }
    f = new Float32Array(list);
    this.ferns.set(key, f);
    return f;
  }
  private fill(n: Near, x: number, z: number) {
    const { world: w } = this, count = new Map<string, number>(), r = this.small + 6;
    n.x = x;
    n.z = z;
    n.slots.clear();
    n.lit.clear();
    const add = (name: string, m: THREE.Matrix4, id = -1) => {
      const set = n.sets.get(name)!, k = count.get(name) ?? 0;
      if (k >= set.instanceMatrix.count) return;
      set.setMatrixAt(k, m);
      count.set(name, k + 1);
      if (id >= 0) n.slots.set(id, [name, k]);
    };
    for (let j = floor((z - r) / TILE); j <= floor((z + r) / TILE); j++) for (let i = floor((x - r) / TILE); i <= floor((x + r) / TILE); i++) {
      if (hidden(i, j)) continue;
      for (const g of w.land.tile(i, j).growth) {
        if (abs(g.x - x) > r || abs(g.z - z) > r || hypot(g.x - x, g.z - z) > r) continue;
        if ((w.marks.get(g.id)?.health ?? 1) <= 0) {
          if (isTree(g.kind)) add("stump", placed(g.x, g.y - 0.02, g.z, g.yaw, (NODES[g.kind].radius * g.scale) / 0.42));
          continue;
        }
        add(modelOf(g), placed(g.x, g.y - 0.03, g.z, g.yaw, g.scale), g.id);
        if (GLOWS[g.kind] && hypot(g.x - x, g.z - z) < 46) n.lit.set(g.id, g);
      }
      const f = this.fernsOf(i, j);
      for (let k = 0; k < f.length; k += 5) if (hypot(f[k] - x, f[k + 2] - z) < r) add("fern", placed(f[k], f[k + 1], f[k + 2], f[k + 3], f[k + 4]));
    }
    // One lamp for each, however many eyes are near it.
    const all = new Map([...this.near[0].lit, ...this.near[1].lit]);
    for (const [id, l] of this.lit) if (!all.has(id)) {
      this.lamps.remove(l);
      this.lit.delete(id);
    }
    for (const [id, g] of all) if (!this.lit.has(id)) {
      const [color, power, reach, up] = GLOWS[g.kind]!;
      // Beside the trunk, not inside: a lamp too close burns the bark white.
      const aside = g.kind === "gill" ? 1.7 * g.scale : 0;
      this.lit.set(id, this.lamps.fixed({ x: g.x + sin(g.yaw) * aside, y: g.y + up * g.scale, z: g.z + cos(g.yaw) * aside, color, power, reach, on: (night) => (g.kind === "vein" || g.kind === "cinderbush" ? 0.8 + 0.2 * sin(this.world.time * 1.3 + id) : (0.35 + 0.65 * night) * (0.8 + 0.2 * sin(this.world.time * 0.8 + id))) }));
    }
    for (const [name, set] of n.sets) {
      set.count = count.get(name) ?? 0;
      set.instanceMatrix.needsUpdate = true;
    }
  }
  update(eyes: ({ x: number; z: number } | null)[], dt: number) {
    const w = this.world, stale = this.revision !== w.revision;
    if (stale) {
      this.revision = w.revision;
      // Trees that fell, trees that came back.
      for (const [id, m] of w.marks) if (m.health <= 0 !== this.down.has(id)) this.fell(id, m.health <= 0);
      for (const id of this.down) if (!w.marks.has(id)) this.fell(id, false);
    }
    this.near.forEach((n, i) => {
      const e = eyes[i];
      if (e && (stale || hypot(e.x - n.x, e.z - n.z) > 5)) this.fill(n, e.x, e.z);
    });
    // Trunks on their way down.
    for (const f of w.falling) {
      let m = this.falls.get(f.growth.id);
      if (!m) {
        m = this.shelf.mesh(modelOf(f.growth), undefined, true);
        m.position.set(f.growth.x, f.growth.y, f.growth.z);
        m.scale.setScalar(f.growth.scale);
        this.falls.set(f.growth.id, m);
        this.group.add(m);
      }
      // A slow start, a hard landing, and one bounce.
      const k = clamp(f.t / 1.75), a = k < 1 ? k ** 2.7 * 1.5 : 1.5 - abs(sin((f.t - 1.75) * 9)) * 0.06 * Math.exp(-(f.t - 1.75) * 7);
      m.quaternion.setFromAxisAngle(new THREE.Vector3(cos(f.yaw), 0, -sin(f.yaw)), a).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), f.growth.yaw));
    }
    for (const [id, m] of this.falls) if (!w.falling.some((f) => f.growth.id === id)) {
      this.group.remove(m);
      this.falls.delete(id);
    }
    for (let i = this.tilts.length - 1; i >= 0; i--) {
      const s = this.tilts[i], g = s.growth;
      s.t += dt;
      const a = s.t > 0.7 ? 0 : sin(s.t * 34) * Math.exp(-s.t * 7) * 0.035 * s.power, q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(cos(s.yaw), 0, -sin(s.yaw)), a).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), g.yaw));
      const m = new THREE.Matrix4().compose(new THREE.Vector3(g.x, g.y - 0.03, g.z), q, new THREE.Vector3().setScalar(g.scale));
      for (const n of this.near) {
        const at = n.slots.get(g.id);
        if (!at) continue;
        const set = n.sets.get(at[0])!;
        set.setMatrixAt(at[1], m);
        set.instanceMatrix.needsUpdate = true;
      }
      if (s.t > 0.7) this.tilts.splice(i, 1);
    }
  }
  private fell(id: number, gone: boolean) {
    if (gone) this.down.add(id);
    else this.down.delete(id);
    const at = this.farAt.get(id);
    if (!at) return;
    const [m, n, g] = at;
    m.setMatrixAt(n, placed(g.x, g.y, g.z, g.yaw, gone ? 0 : g.scale));
    m.instanceMatrix.needsUpdate = true;
  }
  show(view: number, eye: THREE.Vector3) {
    this.near.forEach((n, i) => n.show(i === view));
    for (const [full, light] of this.far) {
      const s = full.boundingSphere!, close = s.center.distanceTo(eye) - s.radius < LEAN;
      full.visible = close;
      light.layers[close ? "disable" : "enable"](0);
    }
  }
  dispose() {
    for (const n of this.near) n.sets.forEach((m) => m.dispose());
    this.far.flat().forEach((m) => m.dispose());
    this.material.dispose();
  }
}
export { shades };
