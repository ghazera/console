// What the players built: crowds of identical pieces, plus everything that opens,
// burns, grows or fills up. And the ghost of the piece about to be placed.
import * as THREE from "three";
import { piece, type PieceId } from "../data/pieces";
import { ITEMS } from "../data/items";
import { draws, burning, output, running } from "../sim/power";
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
  /** What turns, slides or lights up, and how fast it goes now. */
  parts: THREE.Mesh[];
  pace: number;
}
const CELL = 48;
const CROPS: Record<string, string> = { pepper: "pepperplant", bloom: "bloomplant" };
interface Crowd {
  mesh: THREE.InstancedMesh;
  x: number;
  z: number;
}
/** Where a cable is tied, on each piece. */
const TOPS: Partial<Record<PieceId, [number, number, number]>> = { pylon: [0, 4.32, 0], solar: [0, 0.92, -0.3], windmill: [0, 4.9, 0], wheel: [0.72, 1.3, 0], generator: [-0.6, 1.2, 0], battery: [0, 1.24, 0], bulblamp: [0, 2.28, 0], heater: [0.42, 0.78, -0.08], pump: [0, 1.2, -0.3], belt: [0.44, 0.44, 0], drill: [0, 2.6, 0], sensor: [0, 2.62, 0], turret: [0, 0.9, -0.4], keeper: [0, 0.8, -0.34] };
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
  /** Cables sag; one mesh for all of them. */
  private cables: THREE.Mesh;
  private wires = -1;
  private bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 4.4, 2.6) });
  private pilot = [new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 2.6, 1.6) }), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.35, 0.12) }), new THREE.MeshBasicMaterial({ color: "#141312" })];
  private hot = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.7, 0.14) });
  private drink = new THREE.MeshStandardMaterial({ color: "#3f7f86", roughness: 0.08, metalness: 0.1 });
  private revision = -1;
  private world: World;
  private shelf: Shelf;
  private lamps: Lamps;
  constructor(world: World, shelf: Shelf, lamps: Lamps) {
    this.world = world;
    this.shelf = shelf;
    this.lamps = lamps;
    this.cables = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: "#17161a", roughness: 0.7, metalness: 0.3 }));
    this.cables.frustumCulled = false;
    this.group.add(this.cables);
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
    const root = new THREE.Group(), l: Live = { p, root, door: null, lid: null, crops: [], water: null, lamp: null, t: p.open ? 1 : 0, parts: [], pace: 0 };
    const part = (name: string, x = 0, y = 0, z = 0) => {
      const m = this.shelf.mesh(name);
      m.position.set(x, y, z);
      root.add(m);
      l.parts.push(m);
      return m;
    }, light = (r: number, x: number, y: number, z: number, long = 0) => {
      const m = new THREE.Mesh(long ? new THREE.BoxGeometry(r, r, long) : new THREE.SphereGeometry(r, 10, 8), this.pilot[2]);
      m.position.set(x, y, z);
      root.add(m);
      l.parts.push(m);
    };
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
      m.userData.crop = "bulb";
      m.position.set(((i % 3) - 1) * 0.58, 0.42, i < 3 ? -0.2 : 0.2);
      m.rotation.y = i * 2.1;
      m.visible = false;
      root.add(m);
      l.crops.push(m);
    } else if (role === "collector") {
      l.water = new THREE.Mesh(new THREE.CircleGeometry(0.34, 18).rotateX(-Math.PI / 2), this.drink);
      root.add(l.water);
    }
    else if (role === "windmill") part("windmill-rotor", 0, 5.6, 0.42);
    else if (role === "wheel") part("wheel-rotor", 0, 1.2, 0);
    else if (role === "drill") part("drill-bit", 0, 0, 0);
    else if (role === "turret") part("turret-head", 0, 1.32, 0);
    else if (role === "pump") part("pump-arm", 0, 1.02, 0);
    else if (role === "generator") {
      part("generator-wheel", 0.72, 0.62, 0);
      light(0.045, -0.5, 0.98, 0.47);
    } else if (role === "keeper") part("keeper-arm", 0, 0.86, 0);
    else if (role === "battery") for (let i = 0; i < 5; i++) light(0.07, -0.26 + i * 0.13, 0.86, 0.315);
    else if (role === "heater") for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 8), this.pilot[2]);
      m.position.set(-0.35 + i * 0.14, 0.42, 0.12);
      root.add(m);
      l.parts.push(m);
    } else if (role === "sensor") {
      part("sensor-eye", 0, 2.42, 0);
      light(0.05, 0, 2.42, 0.13);
    } else if (role === "belt") for (let i = 0; i < 6; i++) part("belt-slat", 0, 0.505, 0);
    if (p.piece === "bulblamp") {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), this.pilot[2]);
      m.position.set(0, 2.06, 0);
      root.add(m);
      l.parts.push(m);
    }
    if (def.glow) {
      const [y, , z] = FLAME[p.piece] ?? [p.piece === "beacon" ? 3.8 : p.piece === "bulblamp" ? 2.1 : 1.5, 1, 0], flame = FLAMES.has(p.piece), c = Math.cos(p.yaw), s = Math.sin(p.yaw), seed = p.id * 1.7;
      l.lamp = this.lamps.fixed({
        x: p.x + z * 1.6 * s, y: p.y + y + (flame ? 0.55 : -0.1), z: p.z + z * 1.6 * c, color: flame ? "#ff9340" : "#ffd9a0", power: def.glow * (flame ? 1.35 : 1.1), reach: def.glow * 1.35,
        on: () => (this.lit(p) ? (flame ? 0.84 + 0.1 * sin(this.world.time * 11 + seed) + 0.06 * sin(this.world.time * 23.7 + seed) : 1) : 0),
      });
    }
    this.live.set(p.id, l);
    this.group.add(root);
  }
  lit(p: Built) {
    return burning(this.world, p);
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
    if (this.wires !== w.grid.revision) this.string();
    for (const l of this.live.values()) {
      const { p } = l;
      if (l.parts.length && l.root.visible) this.turn(l, dt);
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
          const want = CROPS[p.crop ?? ""] ?? "bulb";
          if (planted && m.userData.crop !== want) {
            m.userData.crop = want;
            m.geometry = this.shelf.shape(want);
          }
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
  /** Cables from top to top, all in one mesh. */
  private string() {
    const w = this.world, { cables, revision } = w.grid, at: number[] = [], index: number[] = [], SEG = 12;
    this.wires = revision;
    const top = (id: number) => {
      const p = w.pieces.get(id);
      if (!p) return null;
      const [x, y, z] = TOPS[p.piece] ?? [0, 1, 0], s = sin(p.yaw), c = Math.cos(p.yaw);
      return new THREE.Vector3(p.x + x * c + z * s, p.y + y, p.z - x * s + z * c);
    };
    for (const [a, b] of cables) {
      const p = top(a), q = top(b);
      if (!p || !q) continue;
      const d = p.distanceTo(q), side = new THREE.Vector3(q.z - p.z, 0, p.x - q.x).normalize().multiplyScalar(0.022);
      if (!Number.isFinite(side.x) || side.lengthSq() < 1e-8) side.set(0.022, 0, 0);
      for (let i = 0; i <= SEG; i++) {
        const k = i / SEG, n = at.length / 3, m = p.clone().lerp(q, k);
        m.y -= 4 * k * (1 - k) * d * 0.055;
        for (const [u, v] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) at.push(m.x + side.x * u, m.y + 0.022 * v, m.z + side.z * u);
        if (i < SEG) for (let j = 0; j < 4; j++) index.push(n + j, n + ((j + 1) % 4), n + 4 + j, n + ((j + 1) % 4), n + 4 + ((j + 1) % 4), n + 4 + j);
      }
    }
    this.cables.geometry.dispose();
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(at), 3));
    g.setIndex(index);
    g.computeVertexNormals();
    this.cables.geometry = g;
    this.cables.visible = index.length > 0;
  }
  /** Every machine shows whether it works: that is what one looks for when it is dark. */
  private turn(l: Live, dt: number) {
    const w = this.world, { p, parts } = l, def = piece(p.piece), { role } = def, live = running(w, p) ? (w.grid.live.get(p.id) ?? 0) : 0, t = w.time;
    l.pace += (live - l.pace) * Math.min(1, dt * 1.4);
    const pilot = (m: THREE.Mesh, on: boolean) => (m.material = on ? this.pilot[0] : this.pilot[1]);
    switch (role) {
      case "windmill":
        parts[0].rotation.z += dt * l.pace * 4.6;
        break;
      case "wheel":
        parts[0].rotation.x += dt * l.pace * 1.5;
        break;
      case "generator":
        parts[0].rotation.x += dt * l.pace * 13;
        parts[0].position.y = 0.62 + (l.pace > 0.1 ? sin(t * 60) * 0.004 : 0);
        pilot(parts[1], output(w, p) > 0);
        break;
      case "drill":
        parts[0].rotation.y += dt * l.pace * 7;
        parts[0].position.y = (0.5 + 0.5 * sin(t * 1.7 + p.id)) * -0.45 * l.pace;
        break;
      case "pump":
        parts[0].rotation.x = sin(t * 3.1 + p.id) * 0.34 * l.pace * (draws(w, p) ? 1 : 0);
        break;
      case "turret": {
        const h = w.grid.heads.get(p.id), kick = h ? Math.max(0, 1 - (t - h.fired) * 7) : 0;
        parts[0].rotation.set(kick * -0.1 + (1 - clamp(l.pace * 4)) * 0.4, (h?.yaw ?? p.yaw) - p.yaw, 0, "YXZ");
        parts[0].position.z = 0;
        break;
      }
      case "keeper":
        parts[0].rotation.set(0.25 * sin(t * 1.3) * l.pace + (1 - l.pace) * 0.7, t * 0.7 * Math.min(1, l.pace * 2), 0, "YXZ");
        break;
      case "sensor":
        parts[0].rotation.y = sin(t * 0.8 + p.id) * 1.4 * l.pace;
        parts[1].material = p.level > 0 ? this.pilot[1] : live ? this.pilot[0] : this.pilot[2];
        break;
      case "battery": {
        const k = p.level / (def.stores ?? 1);
        parts.forEach((m, i) => (m.material = k > i / 5 + 0.02 ? this.pilot[0] : this.pilot[2]));
        break;
      }
      case "heater":
        parts.forEach((m) => (m.material = live ? this.hot : this.pilot[2]));
        break;
      case "belt":
        l.t = (l.t + dt * l.pace * 1.5) % (2 / 6);
        parts.forEach((m, i) => (m.position.z = -1 + ((i * 2) / 6 + l.t)));
        break;
      case "light":
        parts.forEach((m) => (m.material = this.lit(p) ? this.bulb : this.pilot[2]));
        break;
    }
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
    this.cables.geometry.dispose();
    (this.cables.material as THREE.Material).dispose();
    [this.good, this.bad, this.weak, this.drink, this.bulb, this.hot, ...this.pilot].forEach((m) => m.dispose());
  }
}
