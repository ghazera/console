// What the players built: crowds of identical pieces, plus everything that opens,
// burns, grows or fills up. And the ghost of the piece about to be placed.
import * as THREE from "three";
import { piece, type PieceId } from "../data/pieces";
import { ITEMS } from "../data/items";
import type { Built, World } from "../sim/state";
import { clamp, hypot, sin } from "../world/noise";
import type { Lamp, Lamps } from "./lamps";
import { placed, type Shelf } from "./shelf";
import { SHADOW } from "./suns";

interface Live {
  p: Built;
  root: THREE.Group;
  door: THREE.Mesh | null;
  lid: THREE.Mesh | null;
  crops: THREE.Mesh[];
  water: THREE.Mesh | null;
  lamp: Lamp | null;
  t: number;
}
const CELL = 48;
interface Crowd {
  mesh: THREE.InstancedMesh;
  x: number;
  z: number;
}
const FLAMES = new Set<PieceId>(["fire", "brazier", "furnace", "forge", "cauldron"]);
/** Where a flame sits on its piece: height and size. */
export const FLAME: Partial<Record<PieceId, [y: number, size: number, z: number]>> = { fire: [0.18, 1, 0], brazier: [1.52, 0.42, 0], furnace: [0.55, 0.5, 0.52], forge: [0.98, 0.55, 0], cauldron: [0.1, 0.7, 0] };
export class Works {
  readonly group = new THREE.Group();
  /** Pieces that came or went since last time. */
  readonly changed: { x: number; z: number }[] = [];
  readonly live = new Map<number, Live>();
  /** Chests somebody is looking into. */
  readonly ajar = new Set<number>();
  private crowds = new Map<string, Crowd>();
  private known = new Map<number, string>();
  private pops = new Map<number, number>();
  private dirty = new Set<string>();
  private ghosts: { mesh: THREE.Mesh; id: PieceId | null }[] = [];
  private good = new THREE.MeshBasicMaterial({ color: "#7ff2d8", transparent: true, opacity: 0.34, depthWrite: false });
  private bad = new THREE.MeshBasicMaterial({ color: "#ff5a3c", transparent: true, opacity: 0.3, depthWrite: false });
  private weak = new THREE.MeshBasicMaterial({ color: "#ffc45a", transparent: true, opacity: 0.34, depthWrite: false });
  private drink = new THREE.MeshStandardMaterial({ color: "#3f7f86", roughness: 0.08, metalness: 0.1 });
  private revision = -1;
  private world: World;
  private shelf: Shelf;
  private lamps: Lamps;
  constructor(world: World, shelf: Shelf, lamps: Lamps) {
    this.world = world;
    this.shelf = shelf;
    this.lamps = lamps;
    for (let i = 0; i < 2; i++) {
      const mesh = new THREE.Mesh(shelf.shape("floor"), this.good);
      mesh.visible = false;
      mesh.renderOrder = 9;
      this.ghosts.push({ mesh, id: null });
      this.group.add(mesh);
    }
  }
  private key = (p: Built) => `${p.piece}:${Math.floor(p.x / CELL)}:${Math.floor(p.z / CELL)}`;
  private count() {
    const w = this.world;
    for (const [id, p] of w.pieces) if (!this.known.has(id)) {
      const k = this.key(p);
      this.known.set(id, k);
      this.dirty.add(k);
      this.changed.push({ x: p.x, z: p.z });
      if (w.time - p.born < 1) this.pops.set(id, 0);
      this.wake(p);
    }
    for (const [id, k] of this.known) if (!w.pieces.has(id)) {
      this.known.delete(id);
      this.dirty.add(k);
      const l = this.live.get(id), [, i, j] = k.split(":");
      this.changed.push({ x: (Number(i) + 0.5) * CELL, z: (Number(j) + 0.5) * CELL });
      if (!l) continue;
      this.group.remove(l.root);
      if (l.lamp) this.lamps.remove(l.lamp);
      this.live.delete(id);
    }
  }
  private wake(p: Built) {
    const def = piece(p.piece), { role } = def;
    if (!role || role === "ladder" || role === "bench" || role === "seat" || role === "bed") return;
    const root = new THREE.Group(), l: Live = { p, root, door: null, lid: null, crops: [], water: null, lamp: null, t: p.open ? 1 : 0 };
    root.position.set(p.x, p.y, p.z);
    root.rotation.y = p.yaw;
    if (role === "door") {
      l.door = this.shelf.mesh("door-leaf");
      l.door.layers.enable(SHADOW.roof);
      l.door.position.set(-0.72, 0, 0);
      root.add(l.door);
    } else if (role === "chest") {
      l.lid = this.shelf.mesh("chest-lid");
      l.lid.position.set(0, 0.5, -0.31);
      root.add(l.lid);
    } else if (role === "planter") for (let i = 0; i < 6; i++) {
      const m = this.shelf.mesh("bulb");
      m.position.set(((i % 3) - 1) * 0.58, 0.42, i < 3 ? -0.2 : 0.2);
      m.rotation.y = i * 2.1;
      m.visible = false;
      root.add(m);
      l.crops.push(m);
    } else if (role === "collector") {
      l.water = new THREE.Mesh(new THREE.CircleGeometry(0.34, 18).rotateX(-Math.PI / 2), this.drink);
      root.add(l.water);
    }
    if (def.glow) {
      const [y, , z] = FLAME[p.piece] ?? [p.piece === "beacon" ? 3.8 : 1.5, 1, 0], flame = FLAMES.has(p.piece), c = Math.cos(p.yaw), s = Math.sin(p.yaw), seed = p.id * 1.7;
      l.lamp = this.lamps.fixed({
        x: p.x + z * 1.6 * s, y: p.y + y + (flame ? 0.55 : -0.1), z: p.z + z * 1.6 * c, color: flame ? "#ff9340" : "#ffd9a0", power: def.glow * (flame ? 1.35 : 1.1), reach: def.glow * 1.35,
        on: () => (this.lit(p) ? (flame ? 0.84 + 0.1 * sin(this.world.time * 11 + seed) + 0.06 * sin(this.world.time * 23.7 + seed) : 1) : 0),
      });
    }
    this.live.set(p.id, l);
    this.group.add(root);
  }
  lit(p: Built) {
    const { role } = piece(p.piece);
    if (role === "light" || role === "beacon") return true;
    return p.fuel > 0;
  }
  private rebuild(k: string) {
    const [id, i, j] = k.split(":"), list = [...this.world.pieces.values()].filter((p) => this.known.get(p.id) === k), old = this.crowds.get(k);
    let mesh = old?.mesh;
    if (!mesh || mesh.instanceMatrix.count < list.length) {
      if (mesh) {
        this.group.remove(mesh);
        mesh.dispose();
      }
      mesh = this.shelf.crowd(id, Math.max(8, Math.ceil(list.length * 1.6)));
      mesh.layers.enable(SHADOW.far);
      mesh.layers.enable(SHADOW.roof);
      this.group.add(mesh);
      this.crowds.set(k, { mesh, x: (Number(i) + 0.5) * CELL, z: (Number(j) + 0.5) * CELL });
    }
    mesh.count = list.length;
    list.forEach((p, n) => {
      const t = this.pops.get(p.id), s = t === undefined ? 1 : 1 + Math.sin(Math.min(1, t / 0.28) * Math.PI) * 0.09 - (1 - Math.min(1, t / 0.1)) * 0.25;
      mesh.setMatrixAt(n, placed(p.x, p.y, p.z, p.yaw, s));
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }
  update(dt: number) {
    const w = this.world;
    if (this.revision !== w.revision) {
      this.revision = w.revision;
      this.count();
    }
    for (const [id, t] of this.pops) {
      const k = this.known.get(id);
      if (k) this.dirty.add(k);
      if (t > 0.3 || !k) this.pops.delete(id);
      else this.pops.set(id, t + dt);
    }
    for (const k of this.dirty) this.rebuild(k);
    this.dirty.clear();
    for (const l of this.live.values()) {
      const { p } = l;
      if (l.door || l.lid) {
        const to = l.door ? (p.open ? 1 : 0) : this.ajar.has(p.id) ? 1 : 0;
        l.t += clamp(to - l.t, -dt * 3.4, dt * 3.4);
        const e = l.t * l.t * (3 - 2 * l.t);
        if (l.door) l.door.rotation.y = -e * 1.75;
        if (l.lid) l.lid.rotation.x = -e * 1.5;
      }
      if (l.crops.length) {
        const planted = !!p.crop && !!ITEMS[p.crop];
        l.crops.forEach((m, i) => {
          m.visible = planted;
          m.scale.setScalar(0.25 + 0.85 * clamp(p.level * (1 + (i % 3) * 0.08)));
        });
      }
      if (l.water) {
        l.water.position.y = 0.12 + 0.62 * clamp(p.level);
        l.water.visible = p.level > 0.02;
      }
    }
    for (const g of this.ghosts) g.mesh.visible = false;
  }
  /** Each view shows only the ghost of its own player. */
  ghost(i: number) {
    const h = this.world.heroes[i], g = this.ghosts[i], o = h?.here ? h.build.ghost : null;
    this.ghosts.forEach((e) => (e.mesh.visible = false));
    if (!o || !g) return;
    if (g.id !== o.piece) {
      g.id = o.piece;
      g.mesh.geometry = this.shelf.shape(o.piece);
    }
    g.mesh.material = o.why ? this.bad : o.support < 0.3 ? this.weak : this.good;
    g.mesh.position.set(o.x, o.y, o.z);
    g.mesh.rotation.y = o.yaw;
    g.mesh.scale.setScalar(1.004);
    g.mesh.visible = true;
    g.mesh.updateMatrixWorld();
  }
  show(eye: { x: number; z: number }) {
    for (const c of this.crowds.values()) c.mesh.visible = c.mesh.count > 0 && hypot(c.x - eye.x, c.z - eye.z) < 260;
    for (const l of this.live.values()) l.root.visible = hypot(l.p.x - eye.x, l.p.z - eye.z) < 80;
  }
  dispose() {
    this.crowds.forEach((c) => c.mesh.dispose());
    [this.good, this.bad, this.weak, this.drink].forEach((m) => m.dispose());
  }
}
