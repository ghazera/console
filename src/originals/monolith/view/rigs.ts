// The raft, the cart and the car: wheels that turn as far as the road went by, a body that
// leans, and what can be seen of the load.
import * as THREE from "three";
import { RIGS, type Rig as Craft, type RigKind } from "../sim/rigs";
import type { World } from "../sim/state";
import { clamp, cos, PI, sin } from "../world/noise";
import type { Lamp, Lamps } from "./lamps";
import { shades, type Shelf } from "./shelf";
import type { Traces } from "./traces";

/** Hubs of the wheels: x, y, z, radius, and whether they steer. */
const WHEELS: Record<RigKind, [number, number, number, number, boolean][]> = {
  raft: [],
  cart: [[0.62, 0.42, 0, 0.42, false], [-0.62, 0.42, 0, 0.42, false]],
  buggy: [[0.82, 0.42, 1.08, 0.42, true], [-0.82, 0.42, 1.08, 0.42, true], [0.86, 0.46, -1.02, 0.46, false], [-0.86, 0.46, -1.02, 0.46, false]],
};
interface Craftwork {
  root: THREE.Group;
  body: THREE.Group;
  wheels: THREE.Group[];
  helm: THREE.Mesh | null;
  paddle: THREE.Mesh | null;
  crates: THREE.Mesh[];
  lamps: Lamp[];
  bounce: number;
  speed: number;
}
export class Garage {
  readonly group = new THREE.Group();
  private all = new Map<Craft, Craftwork>();
  private world: World;
  private shelf: Shelf;
  private lamps: Lamps;
  private traces: Traces;
  constructor(world: World, shelf: Shelf, lamps: Lamps, traces: Traces) {
    this.world = world;
    this.shelf = shelf;
    this.lamps = lamps;
    this.traces = traces;
  }
  private make(r: Craft): Craftwork {
    const root = new THREE.Group(), body = new THREE.Group(), wheels: THREE.Group[] = [], crates: THREE.Mesh[] = [], lamps: Lamp[] = [];
    root.add(body);
    body.add(shades(this.shelf.mesh(r.kind), true));
    for (const [x, y, z] of WHEELS[r.kind]) {
      const g = new THREE.Group(), m = shades(this.shelf.mesh(`${r.kind}-wheel`), false);
      g.position.set(x, y, z);
      if (x < 0) m.rotation.y = Math.PI;
      const spin = new THREE.Group();
      spin.add(m);
      g.add(spin);
      root.add(g);
      wheels.push(g);
    }
    let helm: THREE.Mesh | null = null;
    if (r.kind === "buggy") {
      helm = this.shelf.mesh("buggy-helm");
      helm.position.set(-0.42, 0.92, 0.46);
      helm.rotation.order = "YXZ";
      body.add(helm);
      for (const s of [1, -1]) lamps.push(this.lamps.fixed({ x: 0, y: -99, z: 0, color: "#ffe9c4", power: 34, reach: 26, on: () => (r.lit ? (s > 0 ? 1 : 0.55) : 0) }));
    }
    const paddle = r.kind === "raft" ? shades(this.shelf.mesh("paddle"), false) : null;
    if (paddle) body.add(paddle);
    if (r.load) for (let i = 0; i < 4; i++) {
      const m = shades(this.shelf.mesh("parcel"), false), cart = r.kind === "cart";
      m.position.set((i % 2 ? 0.26 : -0.26) * (cart ? 1 : 0.9), cart ? 0.62 + (i > 1 ? 0.32 : 0) : 0.78, cart ? (i % 2 ? 0.1 : -0.18) + (i > 1 ? 0.1 : 0) : -1.02 - (i > 1 ? 0.3 : 0));
      m.rotation.y = i * 1.3;
      m.visible = false;
      body.add(m);
      crates.push(m);
    }
    this.group.add(root);
    return { root, body, wheels, helm, paddle, crates, lamps, bounce: 0, speed: 0 };
  }
  update(dt: number) {
    const w = this.world;
    for (const r of w.rigs) {
      let o = this.all.get(r);
      if (!o) this.all.set(r, (o = this.make(r)));
      const p = this.traces.of(r), t = w.time, push = (r.speed - o.speed) / Math.max(dt, 0.004);
      o.speed += (r.speed - o.speed) * Math.min(1, dt * 6);
      o.root.position.set(p.x, p.y, p.z);
      o.root.rotation.set(r.pitch, p.yaw, r.roll, "YXZ");
      const hum = r.lit ? sin(t * 47) * 0.004 : 0, rough = Math.abs(r.speed) * 0.0016 * (sin(r.stride * 5.1) + sin(r.stride * 8.7));
      o.bounce += (clamp(-push * 0.004, -0.07, 0.07) - o.bounce) * Math.min(1, dt * 7);
      o.body.position.y = hum + rough;
      o.body.rotation.set(o.bounce, 0, r.kind === "buggy" ? clamp(r.turn * r.speed * 0.012, -0.09, 0.09) : 0);
      WHEELS[r.kind].forEach(([, , , radius, steers], i) => {
        o.wheels[i].rotation.y = steers ? -r.turn : 0;
        o.wheels[i].children[0].rotation.x = r.stride / radius;
      });
      if (o.paddle) {
        // In the hands of whoever sits in front of it (view/folk moves them alike), or laid on the deck.
        const seat = RIGS.raft.seats[0], beat = r.stride * PI * 2, on = clamp(Math.abs(r.speed) * 0.6), way = Math.floor(r.stride) % 2 ? 1 : -1, pull = sin(beat), held = r.seats[0] !== null && r.seats[0] !== undefined;
        if (held) {
          o.paddle.position.set(seat[0] + way * 0.18 * on, seat[1] + 0.5, seat[2] + 0.5);
          o.paddle.rotation.set(0.9, Math.atan2(0.28 * cos(beat) * on, 0.4), Math.atan2(-0.1 - 0.28 * pull * on, 0.4), "YZX");
        } else {
          o.paddle.position.set(0.62, 0.36, 0);
          o.paddle.rotation.set(PI / 2, PI / 2, 0, "YZX");
        }
      }
      if (o.helm) o.helm.rotation.set(-0.5, 0, r.turn * 2.4);
      const n = r.load?.filter(Boolean).length ?? 0;
      o.crates.forEach((m, i) => (m.visible = n > i * (r.load!.length / 5)));
      o.lamps.forEach((l, i) => {
        const a = p.yaw + (i ? -0.22 : 0.22), d = 4.6;
        Object.assign(l, { x: p.x + sin(a) * d, y: p.y + 1.3, z: p.z + cos(a) * d });
      });
    }
    for (const [r, o] of this.all) if (!w.rigs.includes(r)) {
      o.root.removeFromParent();
      o.lamps.forEach((l) => this.lamps.remove(l));
      this.all.delete(r);
    }
  }
  dispose() {
    this.all.forEach((o) => o.lamps.forEach((l) => this.lamps.remove(l)));
  }
}
