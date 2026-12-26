// The ruins: blocks melted per place, furniture beside them, ivy over the edges, and
// the machines that still answer.
import * as THREE from "three";
import type { World } from "../sim/state";
import { gateShare } from "../sim/works";
import { WARDENS, BOWLS, falling } from "../sim/wardens";
import type { Fixture, SiteId } from "../world/kit";
import { clamp, cos, Dice, hypot, mix, PI, sin } from "../world/noise";
import type { Lamps } from "./lamps";
import { Mason, Pile } from "./masonry";
import { matter } from "./matter";
import { placed, shades, type Shelf } from "./shelf";
import { MIRROR } from "./suns";

interface Place {
  x: number;
  z: number;
  r: number;
  near: THREE.Object3D[];
  all: THREE.Object3D[];
}
interface Machine {
  f: Fixture;
  root: THREE.Group;
  parts: THREE.Object3D[];
  t: number;
}
/** Whose doors a lock moves. */
const GATES: SiteId[] = ["gate", "redgate", "hollowgate", "seagate", "tidegate"];
export class Sites {
  readonly group = new THREE.Group();
  private places: Place[] = [];
  private machines: Machine[] = [];
  private stone = matter("block");
  private own: THREE.BufferGeometry[] = [];
  private cable: THREE.Mesh | null = null;
  private leaves: THREE.Object3D[][] = [];
  /** Terminals with something they have not said yet. */
  news = new Set<string>();
  private world: World;
  constructor(world: World, shelf: Shelf, lamps: Lamps) {
    this.world = world;
    const { kit, sites } = world.land;
    for (const s of sites) {
      const place: Place = { x: s.x, z: s.z, r: s.r, near: [], all: [] }, m = new Mason(), clear = new Mason(), pile = new Pile(), aloft = new Pile(), vines: THREE.Matrix4[] = [], dice = new Dice(world.seed ^ (s.index * 977 + 5));
      for (const b of kit.blocks) if (b.site === s.index) {
        (b.stuff === "glass" ? clear : m).add(b);
        // Ivy hangs from whatever is high and wide enough.
        if (s.region === 1 || s.region === 2 || s.region === 5 || b.h < 2.2 || Math.max(b.w, b.d) < 2.4 || b.rise || b.stuff === "glass" || b.lean || b.roll) continue;
        const along = b.w >= b.d, wide = along ? b.w : b.d, thick = (along ? b.d : b.w) / 2;
        for (const side of [0, 1]) if (dice.roll() < 0.5) for (let u = -wide / 2 + 1; u < wide / 2 - 0.7; u += 1.7) {
          if (dice.roll() < 0.3) continue;
          const yaw = b.yaw + (along ? 0 : PI / 2) + side * PI, k = clamp(b.h / 3.4, 0.5, 1.7) * dice.between(0.6, 1.15), a = b.yaw + (along ? 0 : PI / 2);
          vines.push(placed(b.x + u * cos(a) + (thick + 0.03) * sin(yaw), b.y + b.h + 0.04, b.z - u * sin(a) + (thick + 0.03) * cos(yaw), yaw, k).clone());
        }
      }
      // What hangs in the air is seen from the whole hall.
      for (const p of kit.props) if (p.site === s.index) (p.model.startsWith("isle") ? aloft : pile).add(shelf.model(p.model), p.x, p.y, p.z, p.yaw, p.scale);
      const put = (g: THREE.BufferGeometry, material: THREE.Material, far: boolean) => {
        const mesh = new THREE.Mesh(g, material);
        shades(mesh, far, true);
        mesh.matrixAutoUpdate = false;
        this.own.push(g);
        this.group.add(mesh);
        (far ? place.all : place.near).push(mesh);
        return mesh;
      };
      if (!m.empty) put(m.build(), this.stone, true).layers.enable(MIRROR);
      if (!clear.empty) {
        const g = put(clear.build(), this.stone, true);
        g.castShadow = false;
      }
      if (!pile.empty) put(pile.build(), shelf.thing, false);
      if (!aloft.empty) put(aloft.build(), shelf.thing, true);
      if (vines.length) {
        const v = shelf.crowd(s.region ? "strands" : "ivy", vines.length);
        vines.forEach((at, i) => v.setMatrixAt(i, at));
        v.count = vines.length;
        v.computeBoundingSphere();
        this.group.add(v);
        place.near.push(v);
      }
      this.places.push(place);
    }
    for (const f of kit.fixtures) this.machine(f, shelf, lamps);
  }
  private machine(f: Fixture, shelf: Shelf, lamps: Lamps) {
    const root = new THREE.Group(), parts: THREE.Object3D[] = [], name = { winch: "winch", bell: "diving-bell", brazier: "brazier", knock: "knocker", terminal: "terminal", crate: "crate", lever: "lever", pour: "lever", flood: "lever", socket: "socket", heartlock: "heartlock", lift: "lift", turbine: "turbine", zip: "zip", vault: "", column: "column", cell: "cell", forecast: "forecast", lamp: "lamp", spring: "", fan: "fan", altar: "altar", plate: "", relic: "", asker: "asker" }[f.kind];
    root.position.set(f.x, f.y, f.z);
    root.rotation.y = f.yaw;
    const add = (model: string, x = 0, y = 0, z = 0, yaw = 0) => {
      const m = shelf.mesh(model);
      m.position.set(x, y, z);
      m.rotation.y = yaw;
      root.add(m);
      parts.push(m);
      return m;
    };
    if (name) add(name);
    switch (f.kind) {
      case "crate":
        add("crate-lid", 0, 0.44, -0.33);
        break;
      case "lever":
      case "pour":
      case "flood":
        add("lever-arm", 0, 0.62, 0);
        if (f.kind !== "lever") lamps.fixed({ x: f.x + sin(f.yaw) * 0.5, y: f.y + 1.5, z: f.z + cos(f.yaw) * 0.5, color: f.kind === "pour" ? "#ff8a3a" : "#7fd8ff", power: 7, reach: 9, on: () => 1 });
        break;
      case "winch":
        // Everything above the plate turns with whoever aims.
        add("winch-arm", 0, 1.35, 0);
        lamps.fixed({ x: f.x, y: f.y + 2.6, z: f.z, color: "#ffb45a", power: 9, reach: 13, on: () => 1 });
        break;
      case "bell":
        lamps.fixed({ x: f.x, y: f.y + 1.1, z: f.z, color: "#ffd9a0", power: 12, reach: 15, on: () => 1 });
        break;
      case "vault":
        add("vault", -0.65);
        add("vault", 0.65, 0, 0, PI);
        break;
      case "column":
        add("column-broken").visible = false;
        break;
      case "cell":
        add("i-cell", 0, 0.92, 0).scale.setScalar(1.15);
        lamps.fixed({ x: f.x, y: f.y + 1.3, z: f.z, color: "#7fe8ff", power: 5, reach: 9, on: () => (parts[1].visible ? 1 : 0) });
        break;
      case "terminal":
        lamps.fixed({ x: f.x + sin(f.yaw) * 0.7, y: f.y + 1.5, z: f.z + cos(f.yaw) * 0.7, color: "#a9ffd0", power: 1.6, reach: 5, on: () => (this.news.has(f.trace!) ? 0.35 + 1.1 * Math.max(0, sin(this.world.time * 2.3)) ** 3 : 1) });
        break;
      case "lamp":
        lamps.fixed({ x: f.x, y: f.y - 0.75, z: f.z, color: "#ffc27a", power: 13, reach: 15, on: (n) => mix(0.45, 1, n) });
        break;
      case "spring": {
        const bowl = shelf.mesh("rubble-1");
        bowl.scale.setScalar(0.55);
        root.add(bowl);
        break;
      }
      case "altar": {
        const whose = BOWLS[f.rank];
        if (whose) {
          const [id, n] = WARDENS[whose].offer;
          for (let i = 0; i < n; i++) {
            const a = (i / n) * PI * 2, o = add(`i-${id}`, sin(a) * 0.9, 1.02, cos(a) * 0.42, a);
            o.visible = false;
          }
          lamps.fixed({ x: f.x, y: f.y + 1.8, z: f.z + 0.6, color: { mother: "#b8e04a", titan: "#ff7a2a", king: "#6fe8ff", leviathan: "#7fe6d8", colosse: "#a8dcff" }[whose], power: 9, reach: 13, on: () => (this.world.flags.fed[whose] ? 1 : 0.45) });
          break;
        }
        lamps.fixed({ x: f.x, y: f.y + 1.6, z: f.z + 0.6, color: "#7fe8ff", power: 6, reach: 11, on: () => this.world.flags.altar / 3 });
        for (let i = 0; i < 3; i++) add("i-cell", (i - 1) * 0.98, 0.98, 0).visible = false;
        break;
      }
      case "zip": {
        const to = f.to!, a = new THREE.Vector3(f.x, f.y + 2.75, f.z), b = new THREE.Vector3(to.x, to.y + 1.2, to.z), mid = a.clone().lerp(b, 0.55).add(new THREE.Vector3(0, -a.distanceTo(b) * 0.045, 0)), g = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 40, 0.045, 5);
        this.cable = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#1c1c1f", roughness: 0.6, metalness: 0.7 }));
        this.own.push(g);
        this.group.add(this.cable);
        const post = shelf.mesh("zip");
        post.position.set(to.x, this.world.land.soil(to.x, to.z) - 0.1, to.z);
        post.rotation.y = f.yaw;
        this.group.add(post);
        break;
      }
      case "heartlock": {
        // The two leaves of the gate belong to its lock.
        const s = this.world.land.site(GATES[f.rank]), pair: THREE.Object3D[] = (this.leaves[f.rank] = []);
        for (const side of [0, 1]) {
          const leaf = shelf.mesh("gate", undefined, true);
          leaf.layers.enable(3);
          leaf.layers.enable(MIRROR);
          leaf.position.set(s.x, s.level, s.z - 2.6);
          leaf.rotation.y = side ? PI : 0;
          pair.push(leaf);
          this.group.add(leaf);
        }
        const heart = shelf.mesh("i-heart");
        heart.position.set(0, 1.25, 0);
        heart.scale.setScalar(1.2);
        heart.visible = false;
        root.add(heart);
        parts.push(heart);
        lamps.fixed({ x: f.x, y: f.y + 1.5, z: f.z + 0.8, color: "#ff9a4a", power: 14, reach: 16, on: () => (gateShare(this.world, f.rank) > 0 ? 1 : 0) });
        break;
      }
    }
    this.group.add(root);
    this.machines.push({ f, root, parts, t: f.kind === "crate" && this.world.opened.has(f.id) ? 1 : 0 });
  }
  /** Distance at which furniture stops being drawn. */
  show(eye: { x: number; z: number }) {
    for (const p of this.places) {
      const d = hypot(p.x - eye.x, p.z - eye.z) - p.r;
      for (const o of p.near) o.visible = d < 105;
    }
    for (const m of this.machines) m.root.visible = hypot(m.f.x - eye.x, m.f.z - eye.z) < (m.f.kind === "column" || m.f.kind === "turbine" ? 300 : 90);
  }
  update(dt: number) {
    const w = this.world, go = (m: Machine, to: number, speed: number) => (m.t += clamp(to - m.t, -dt * speed, dt * speed));
    for (const m of this.machines) {
      const [a, b] = m.parts, { f } = m;
      switch (f.kind) {
        case "crate": {
          const k = go(m, w.opened.has(f.id) ? 1 : 0, 1.9), e = 1 - (1 - k) ** 3;
          b.rotation.x = -e * 1.95 - sin(k * PI) * 0.1;
          break;
        }
        case "cell":
          b.visible = !w.opened.has(f.id);
          b.rotation.y = w.time * 0.7;
          b.position.y = 0.95 + sin(w.time * 1.4) * 0.03;
          break;
        case "lever": {
          const on = f.rank === 9 ? w.flags.power : w.flags.vault || w.levers[f.rank] > w.time;
          b.rotation.x = mix(-0.75, 0.75, 1 - (1 - go(m, on ? 1 : 0, on ? 4 : 0.6)) ** 2);
          break;
        }
        case "vault": {
          const k = go(m, w.flags.vault ? 1 : 0, 0.55), e = k * k * (3 - 2 * k);
          m.parts[0].position.x = -0.65 - e * 1.2;
          m.parts[1].position.x = 0.65 + e * 1.2;
          break;
        }
        case "column": {
          const up = w.stag.columns[f.rank];
          a.visible = up;
          b.visible = !up;
          break;
        }
        case "lift":
          m.root.position.y = w.lift.y;
          break;
        case "turbine":
          m.t += (((w.flags.power ? 1.15 : 0.12) - m.t) * dt) / 2.5;
          a.rotation.x += m.t * dt;
          break;
        case "pour":
        case "flood": {
          const list = f.kind === "pour" ? w.wardens.titan.pours : w.wardens.titan.floods, since = w.time - list[f.rank], on = since < 1.2 || falling(w, list[f.rank]) > 0;
          b.rotation.x = mix(-0.75, 0.75, 1 - (1 - go(m, on ? 1 : 0, on ? 4 : 0.11)) ** 2);
          break;
        }
        case "altar":
          if (BOWLS[f.rank]) {
            const fed = w.flags.fed[BOWLS[f.rank]!];
            m.parts.slice(1).forEach((o, i) => {
              o.visible = fed;
              o.position.y = 1.04 + sin(w.time * 1.7 + i) * 0.04;
              o.rotation.y = w.time * 0.5 + i;
            });
            break;
          }
          for (let i = 0; i < 3; i++) {
            const c = m.parts[1 + i];
            c.visible = w.flags.altar > i;
            c.rotation.y = w.time * 0.6 + i;
          }
          break;
        case "heartlock": {
          const heart = m.parts[1];
          heart.visible = gateShare(w, f.rank) > 0;
          heart.scale.setScalar(1.2 + Math.max(0, sin(w.time * 5.2)) ** 6 * 0.12);
          const k = gateShare(w, f.rank), e = clamp((k - 0.12) / 0.88), slide = e * e * (3 - 2 * e) * 12.9, back = clamp(k / 0.12) * 0.5;
          const s = w.land.site(GATES[f.rank]);
          this.leaves[f.rank].forEach((l, i) => {
            l.position.set(s.x + (i ? -slide : slide), s.level + (k > 0 && k < 1 ? sin(w.time * 61) * 0.012 : 0), s.z - 2.6 - back);
          });
          break;
        }
        case "winch": {
          // It follows what swims; a shot throws it back.
          const l = w.wardens.leviathan, back = clamp(1 - (w.time - l.shots[f.rank]) / 0.5), to = l.engaged ? Math.atan2(l.x - f.x, l.z - f.z) - f.yaw : Math.atan2(-f.x + w.land.site("siphon").x, -f.z + w.land.site("siphon").z) - f.yaw;
          b.rotation.order = "YXZ";
          b.rotation.y += Math.atan2(sin(to - b.rotation.y), cos(to - b.rotation.y)) * Math.min(1, dt * 3);
          b.rotation.x = -0.32 - back * back * 0.35;
          b.position.y = 1.35 - back * 0.05;
          break;
        }
        case "knock":
          if (w.knock.at === f.id) a.rotation.x = -Math.max(0, 0.5 - (w.time - w.knock.last) * 4) * (w.knock.answer ? 0 : 1);
          break;
        case "bell":
          a.rotation.set(sin(w.time * 0.6 + f.id) * 0.03, 0, cos(w.time * 0.5 + f.id) * 0.03);
          break;
        case "forecast":
          a.rotation.z = 0;
          break;
        default:
      }
    }
  }
  dispose() {
    this.own.forEach((g) => g.dispose());
    (this.cable?.material as THREE.Material | undefined)?.dispose();
    this.stone.dispose();
  }
}
