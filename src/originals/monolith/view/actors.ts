// Everybody and everything that moves on the ground: explorers, creatures, the Stag,
// the Surveyor in the distance, and what lies about.
import * as THREE from "three";
import { clamp, pulse } from "../../common/motion";
import { titanAt } from "../sim/events";
import type { Beast, Happening, Hero, World } from "../sim/state";
import { CREATURES } from "../data/creatures";
import { ITEMS, type ItemId } from "../data/items";
import { Colossus } from "./colossus";
import { Folk } from "./folk";
import { embody, GLOWS, type Body } from "./herd";
import { Keepers } from "./keepers";
import type { Lamp, Lamps } from "./lamps";
import { shades, type Shelf } from "./shelf";
import { Garage } from "./rigs";
import type { Traces } from "./traces";

const { sin, cos, hypot, max, min, atan2, PI } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NEAR = 120, FAR = 150, UP = V(0, 1, 0);
export class Actors {
  readonly group = new THREE.Group();
  readonly folk = new Map<Hero, Folk>();
  readonly bodies = new Map<Beast, Body>();
  readonly stag: Colossus;
  readonly keepers: Keepers;
  readonly garage: Garage;
  private lit = new Map<Beast, Lamp>();
  private world: World;
  private shelf: Shelf;
  private lamps: Lamps;
  private traces: Traces;
  private heaps = new Map<ItemId, THREE.InstancedMesh>();
  private bolts: THREE.InstancedMesh;
  private graves = new Map<number, THREE.Mesh>();
  private capsule: THREE.Mesh;
  private capsuleLamp: Lamp;
  private titan = new THREE.Group();
  private strides: { hip: THREE.Mesh; shin: THREE.Mesh; x: number; z: number; at: THREE.Vector3; from: THREE.Vector3; k: number }[] = [];
  private away: number[] = [];
  private tick = 0;
  constructor(world: World, shelf: Shelf, lamps: Lamps, traces: Traces) {
    this.world = world;
    this.shelf = shelf;
    this.lamps = lamps;
    this.traces = traces;
    this.stag = new Colossus(shelf, lamps);
    this.keepers = new Keepers(world, shelf, lamps, traces);
    this.garage = new Garage(world, shelf, lamps, traces);
    this.group.add(this.stag.rig.mesh, this.keepers.group, this.garage.group);
    this.bolts = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 8, 6).scale(1, 1, 3.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 1.4, 0.7) }), 24);
    this.bolts.frustumCulled = false;
    this.capsule = shelf.mesh("capsule");
    this.capsule.visible = false;
    this.capsuleLamp = lamps.fixed({ x: 0, y: -99, z: 0, color: "#7fe0ff", power: 26, reach: 26, on: () => (this.capsule.visible ? 0.4 + 0.6 * pulse((world.time * 0.8) % 1, 0, 0.15, 0.3, 0.8) : 0) });
    this.group.add(this.bolts, this.capsule, this.titan);
    this.titan.add(shades(shelf.mesh("titan"), true));
    for (const [x, z] of [[8.5, 6], [-8.5, 6], [8.5, -7], [-8.5, -7]]) {
      const hip = shades(shelf.mesh("titan-leg"), true), shin = shades(shelf.mesh("titan-shin"), true);
      hip.position.set(x, 30, z);
      this.strides.push({ hip, shin, x, z, at: V(), from: V(), k: 1 });
      this.group.add(hip, shin);
    }
  }
  cue(h: Happening) {
    const w = this.world;
    if (h.cue === "hurt" || h.cue === "block") {
      const f = this.folk.get(w.heroes[h.who]);
      f?.struck(f.hero.yaw + sin(w.time * 9) * 1.4, h.cue === "block" ? 0.5 : 1);
    } else if (h.cue === "hit" || h.cue === "crit" || h.cue === "clang") {
      const from = w.heroes[h.who], s = w.stag;
      if (s.engaged && hypot(s.x - h.x, s.z - h.z) < 5) return this.stag.struck(h.cue === "crit" ? 1.6 : 0.7);
      if (this.keepers.struck(h.x, h.z, h.cue === "crit" ? 1.5 : 0.6)) return;
      let best: Body | null = null, d = 2.2;
      for (const [b, o] of this.bodies) {
        const e = hypot(b.x - h.x, b.z - h.z);
        if (e < d) [best, d] = [o, e];
      }
      if (best) best.struck(from ? atan2(from.x - best.beast.x, from.z - best.beast.z) : 0, h.cue === "crit" ? 1.6 : 1);
    }
  }
  update(dt: number) {
    const { world: w, traces } = this, { space, land } = w, seen = w.heroes.filter((h) => h?.here), tick = this.tick++;
    const ground = (x: number, z: number, y: number) => max(space.floorAt(x, z, y + 0.55).y, y - 0.7);
    for (const h of seen) {
      let f = this.folk.get(h);
      if (!f) {
        this.folk.set(h, (f = new Folk(h, this.shelf, this.lamps)));
        this.group.add(f.root);
      }
      if (f.outfit !== h.look) f.wear(h.look);
      f.update(w, traces.of(h), dt, ground);
    }
    for (const [h, f] of this.folk) if (!h.here) {
      f.root.removeFromParent();
      f.release(this.lamps);
      this.folk.delete(h);
    }
    // --- Creatures: only those somebody could see have a body --------------------------------
    for (const b of w.beasts) {
      let d = 1e9;
      for (const h of seen) d = min(d, hypot(h.x - b.x, h.z - b.z));
      let o = this.bodies.get(b);
      if (!o && d < NEAR) {
        this.bodies.set(b, (o = embody(b, this.shelf)));
        this.group.add(o.rig.mesh);
        const g = GLOWS[b.kind], body = o;
        if (g) this.lit.set(b, this.lamps.fixed({ x: b.x, y: -99, z: b.z, color: g[0], power: g[1], reach: g[2], on: () => (b.mood === "dead" ? 0 : Math.min(1.2, body.look.spark.value)) }));
      }
      if (!o) continue;
      if (d > FAR) {
        this.forget(b, o);
        continue;
      }
      const l = this.lit.get(b), g = GLOWS[b.kind];
      if (l && g) {
        const p = traces.of(b);
        Object.assign(l, { x: p.x + sin(p.yaw) * g[4] * b.age, y: p.y + CREATURES[b.kind].height * g[3] * b.age, z: p.z + cos(p.yaw) * g[4] * b.age });
      }
      // Those far away move their legs less often.
      const every = d < 45 ? 1 : d < 80 ? 2 : 4;
      this.away[b.id % 64] ??= 0;
      if ((tick + b.id) % every === 0) o.update(w, traces.of(b), min(0.1, dt * every), d < 40 ? ground : (x, z) => (b.lift ? -999 : max(land.soil(x, z), b.y - 0.7)));
      else {
        const p = traces.of(b);
        o.rig.mesh.position.set(p.x, p.y, p.z);
      }
    }
    if (tick % 30 === 0) {
      const alive = new Set(w.beasts);
      for (const [b, o] of this.bodies) if (!alive.has(b)) this.forget(b, o);
    }
    const s = w.stag, close = seen.some((h) => hypot(h.x - s.x, h.z - s.z) < 190) && !(w.flags.slain > 0 && !s.engaged && s.mood === "dead" && s.t > 60);
    this.stag.rig.mesh.visible = close;
    if (close) this.stag.update(w, traces.of(s), dt, ground);
    this.keepers.update(dt, ground);
    this.garage.update(dt);
    this.things(dt);
    this.surveyor(dt);
  }
  private forget(b: Beast, o: Body) {
    o.rig.mesh.removeFromParent();
    o.dispose();
    this.bodies.delete(b);
    const l = this.lit.get(b);
    if (l) this.lamps.remove(l);
    this.lit.delete(b);
  }
  private things(dt: number) {
    const { world: w, traces } = this, count = new Map<ItemId, number>(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), at = V(), one = V(1, 1, 1), t = w.time;
    void dt;
    const put = (id: ItemId, x: number, y: number, z: number, turn: THREE.Quaternion, k = 1) => {
      let c = this.heaps.get(id);
      if (!c) {
        c = this.shelf.crowd(`i-${id}`, 48);
        c.frustumCulled = false;
        this.heaps.set(id, c);
        this.group.add(c);
      }
      const n = count.get(id) ?? 0;
      if (n >= 48) return;
      c.setMatrixAt(n, m.compose(at.set(x, y, z), turn, one.setScalar(k)));
      count.set(id, n + 1);
    };
    for (const d of w.drops) {
      const p = traces.of(d), id = d.stack.id;
      if (!(id in ITEMS) || !this.shelf.has(`i-${id}`)) continue;
      put(id, p.x, p.y + 0.12 + 0.05 * sin(t * 2.2 + d.id), p.z, q.setFromAxisAngle(UP, t * 0.9 + d.id), clamp(d.t * 5, 0.2, 1) * 1.15);
    }
    let n = 0;
    for (const s of w.shots) {
      const p = traces.of(s), v = V(s.vx, s.vy, s.vz);
      if (v.lengthSq() < 1e-6) v.set(0, 0, 1);
      v.normalize();
      if (s.spark) {
        if (n < 24) this.bolts.setMatrixAt(n++, m.compose(at.set(p.x, p.y, p.z), q.setFromUnitVectors(V(0, 0, 1), v), one.setScalar(1)));
      } else put(s.id_ ?? "arrow", p.x - v.x * 0.2, p.y - v.y * 0.2, p.z - v.z * 0.2, q.setFromUnitVectors(UP, v));
    }
    this.bolts.count = n;
    this.bolts.instanceMatrix.needsUpdate = true;
    for (const [id, c] of this.heaps) {
      c.count = count.get(id) ?? 0;
      c.visible = c.count > 0;
      c.instanceMatrix.needsUpdate = true;
    }
    for (const g of w.graves) if (!this.graves.has(g.id)) {
      const o = this.shelf.mesh("grave");
      o.position.set(g.x, g.y, g.z);
      this.graves.set(g.id, o);
      this.group.add(o);
    }
    if (this.graves.size > w.graves.length) for (const [id, o] of this.graves) if (!w.graves.some((g) => g.id === id)) {
      o.removeFromParent();
      this.graves.delete(id);
    }
    this.capsule.visible = !!w.capsule;
    if (w.capsule) {
      this.capsule.position.set(w.capsule.x, w.capsule.y, w.capsule.z);
      this.capsule.rotation.set(0.12, w.capsule.x, 0.08);
      Object.assign(this.capsuleLamp, { x: w.capsule.x, y: w.capsule.y + 2, z: w.capsule.z });
    }
  }
  /** The Surveyor: four feet that never move together, a hull that sways above. */
  private surveyor(dt: number) {
    const w = this.world, p = titanAt(w);
    this.titan.visible = !!p;
    for (const s of this.strides) s.hip.visible = s.shin.visible = !!p;
    if (!p) {
      for (const s of this.strides) s.k = -1;
      return;
    }
    const c = cos(p.yaw), n = sin(p.yaw), t = w.time, T = w.trouble!.t, base = w.land.soil(p.x, p.z), y = base + sin(t * 1.2) * 0.8;
    this.titan.position.set(p.x, y, p.z);
    this.titan.rotation.set(sin(t * 0.6) * 0.03, p.yaw, sin(t * 0.8) * 0.04, "YXZ");
    const order = [0, 2, 3, 1];
    this.strides.forEach((s, i) => {
      const hx = p.x + s.x * c + s.z * n, hz = p.z - s.x * n + s.z * c, lead = 10, tx = hx + n * lead, tz = hz + c * lead, cycle = (T / 2.6 + order[i] / 4) % 1;
      if (s.k < 0) {
        s.at.set(hx, w.land.soil(hx, hz), hz);
        s.from.copy(s.at);
        s.k = 0;
      }
      if (cycle < 0.42) {
        const e = cycle / 0.42, k = e * e * (3 - 2 * e);
        if (s.k === 0) s.from.copy(s.at);
        s.k = 1;
        s.at.set(s.from.x + (tx - s.from.x) * k, s.from.y + (w.land.soil(tx, tz) - s.from.y) * k + sin(e * PI) * 7, s.from.z + (tz - s.from.z) * k);
      } else s.k = 0;
      // Two long bones between the hull and the foot.
      const hip = V(hx, y + 30, hz), foot = s.at.clone().add(V(0, 15.9 - 14.9, 0)), d = foot.clone().sub(hip), l = min(d.length(), 30.4), a = 15.4, b = 15.4, side = V(s.x * c * 0.4, 6, -s.x * n * 0.4).add(V(n, 0, c).multiplyScalar(s.z > 0 ? 6 : -6));
      d.normalize();
      side.addScaledVector(d, -side.dot(d)).normalize();
      const q = clamp((a * a + l * l - b * b) / (2 * a * l), -1, 1), knee = hip.clone().addScaledVector(d, a * q).addScaledVector(side, a * Math.sqrt(max(0, 1 - q * q))), down = V(0, -1, 0);
      s.hip.position.copy(hip);
      s.hip.quaternion.setFromUnitVectors(down, knee.clone().sub(hip).normalize());
      s.shin.position.copy(knee);
      s.shin.quaternion.setFromUnitVectors(down, hip.clone().addScaledVector(d, l).sub(knee).normalize());
    });
    void dt;
  }
  /** The explorer right in front of its own camera thins out. */
  close(id: number, d: number) {
    const f = this.folk.get(this.world.heroes[id]);
    if (f) f.look.fade.value = 0;
    this.nearest[id] = d;
  }
  private nearest: number[] = [9, 9];
  show(eye: THREE.Vector3, id: number) {
    for (const [h, f] of this.folk) f.look.fade.value = h.id === id ? clamp(1.25 - this.nearest[id] / 0.75) : 0;
    this.keepers.show(id);
    void eye;
  }
  dispose() {
    this.folk.forEach((f) => f.release(this.lamps));
    this.bodies.forEach((b) => b.dispose());
    this.stag.release(this.lamps);
    this.keepers.dispose();
    this.garage.dispose();
    this.lit.forEach((l) => this.lamps.remove(l));
    this.lamps.remove(this.capsuleLamp);
    this.heaps.forEach((h) => h.dispose());
    this.bolts.geometry.dispose();
    (this.bolts.material as THREE.Material).dispose();
    this.bolts.dispose();
  }
}
