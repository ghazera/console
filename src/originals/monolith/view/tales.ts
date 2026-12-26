// What the place keeps: words cut in the walls, things left behind, scenes that play
// again when somebody stands in them, and what is set down near the house at night.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { ASKS } from "../data/asks";
import { echo, standAt, type Gesture } from "../data/echoes";
import { TRACE_IDS, type TraceId } from "../data/lore";
import { plateOf, sign, type SignId } from "../data/signs";
import { newHero } from "../sim/hero";
import type { Hero, World } from "../sim/state";
import { giftOf, newsAt, omen, stageOf } from "../sim/story";
import { PITCH, type Fixture } from "../world/kit";
import { atan2, cos, hash, hypot, max, min, sin } from "../world/noise";
import { stranger } from "../data/looks";
import { Folk } from "./folk";
import type { Lamp, Lamps } from "./lamps";
import { costume, matter, type Costume } from "./matter";
import { shades, type Shelf } from "./shelf";
import type { Sites } from "./sites";

const SHAPE: Partial<Record<TraceId, string>> = {
  shoes: "r-shoes", drawing: "r-paper", tag: "r-tag", cups: "r-cups", ballot: "r-paper", tally: "r-book", herbal: "r-book", key: "r-key", camp: "r-paper", letter: "r-paper", tomb: "r-tomb", almanac: "r-book", clock: "r-clock", pillow: "r-pillow", sunday: "r-paper", jar: "r-jar", bell: "r-bell", twins: "r-tag", walls: "r-book", lock: "r-paper",
};
/** One sign as a ribbon of light, one metre for 24 units of the drawing, centred. */
const cut = new Map<SignId, THREE.BufferGeometry>();
function ribbon(id: SignId): THREE.BufferGeometry {
  let g = cut.get(id);
  if (g) return g;
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${sign(id).path}"/></svg>`), style = SVGLoader.getStrokeStyle(1.9, "#fff", "round", "round", 4), parts: THREE.BufferGeometry[] = [];
  for (const p of paths) for (const s of p.subPaths) {
    const stroke = SVGLoader.pointsToStroke(s.getPoints(10), style);
    if (stroke) parts.push(stroke);
  }
  g = mergeGeometries(parts)!;
  g.translate(-12, -12, 0).scale(1 / 24, -1 / 24, 1);
  const n = g.getAttribute("position").count, up = new Float32Array(n * 3), tint = new Uint8Array(n * 4), fx = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    up[i * 3 + 2] = 1;
    tint.set([143, 240, 222, 255], i * 4);
    fx.set([130, 0, 255, 0], i * 4);
  }
  g.setAttribute("normal", new THREE.BufferAttribute(up, 3));
  g.setAttribute("tint", new THREE.BufferAttribute(tint, 4, true));
  g.setAttribute("fx", new THREE.BufferAttribute(fx, 4, true));
  // Flipping the drawing turned its faces around.
  const order = g.index ? Array.from(g.index.array) : Array.from({ length: n }, (_, i) => i);
  for (let i = 0; i < order.length; i += 3) [order[i], order[i + 1]] = [order[i + 1], order[i]];
  g.setIndex(order);
  cut.set(id, g);
  return g;
}
const line = (ids: readonly SignId[], pitch: number, size: number) => mergeGeometries(ids.map((id, i) => ribbon(id).clone().scale(size, size, 1).translate((i - (ids.length - 1) / 2) * pitch, 0, 0)))!;

interface Wall {
  f: Fixture;
  mesh: THREE.Mesh;
  look: Costume;
}
interface Ring {
  f: Fixture;
  mesh: THREE.Mesh;
  look: Costume;
  shown: string;
}
interface Left {
  f: Fixture;
  mesh: THREE.Mesh;
  glint: THREE.Mesh;
}
interface Ghost {
  hero: Hero;
  folk: Folk;
  gesture: Gesture | null;
}
const DARK: Lamps = { fixed: (l: Lamp) => l, remove() {} } as unknown as Lamps;
export class Tales {
  readonly group = new THREE.Group();
  private walls: Wall[] = [];
  private rings: Ring[] = [];
  private left: Left[] = [];
  private ghosts: Ghost[] = [];
  private playing = "";
  private gift: { id: string; root: THREE.Group; lamp: Lamp | null } | null = null;
  private star: THREE.MeshBasicMaterial;
  private spark: THREE.PlaneGeometry;
  private world: World;
  private shelf: Shelf;
  private lamps: Lamps;
  private sites: Sites;
  private glow: Lamp;
  private tick = 0;
  constructor(world: World, shelf: Shelf, lamps: Lamps, sites: Sites) {
    this.world = world;
    this.shelf = shelf;
    this.lamps = lamps;
    this.sites = sites;
    this.star = new THREE.MeshBasicMaterial({ map: glint(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(2.2, 2, 1.5) });
    this.spark = new THREE.PlaneGeometry(1, 1);
    this.glow = lamps.fixed({ x: 0, y: -99, z: 0, color: "#7fdfe8", power: 9, reach: 15, on: () => this.shine });
    for (const f of world.land.kit.fixtures) {
      if (f.kind === "plate") this.walls.push({ f, ...this.lit(line(plateOf(f.plate!), PITCH, 0.6), f.to!, f.yaw) });
      else if (f.kind === "asker") {
        const at = { x: f.x + sin(f.yaw) * 0.05, y: f.y + 1.82, z: f.z + cos(f.yaw) * 0.05 };
        this.rings.push({ f, ...this.lit(ribbon("we"), at, f.yaw), shown: "" });
        lamps.fixed({ x: f.x + sin(f.yaw) * 1.1, y: f.y + 1.9, z: f.z + cos(f.yaw) * 1.1, color: "#8ff0de", power: 10, reach: 13, on: () => (world.story.ask ? 1 : 0.45 + 0.1 * sin(world.time * 0.9)) });
      } else if (f.kind === "relic") {
        const mesh = shelf.mesh(SHAPE[f.trace!] ?? "r-paper"), star = new THREE.Mesh(this.spark, this.star);
        mesh.position.set(f.x, f.y, f.z);
        mesh.rotation.y = f.yaw;
        star.position.set(f.x, f.y + (shelf.shape(SHAPE[f.trace!] ?? "r-paper").boundingBox?.max.y ?? 0.2) + 0.05, f.z);
        this.group.add(mesh, star);
        this.left.push({ f, mesh, glint: star });
      }
    }
  }
  private shine = 0;
  private lit(g: THREE.BufferGeometry, at: { x: number; y: number; z: number }, yaw: number) {
    const look = costume(), mesh = new THREE.Mesh(g, matter("body", { look }));
    mesh.position.set(at.x + sin(yaw) * 0.012, at.y, at.z + cos(yaw) * 0.012);
    mesh.rotation.y = yaw;
    this.group.add(mesh);
    return { mesh, look };
  }
  show(eye: { x: number; z: number }, camera: THREE.Camera) {
    const near = (f: Fixture, d: number) => hypot(f.x - eye.x, f.z - eye.z) < d;
    for (const o of this.walls) o.mesh.visible = near(o.f, 70);
    for (const o of this.rings) o.mesh.visible = near(o.f, 90);
    for (const o of this.left) {
      const there = !this.world.opened.has(o.f.id), beat = max(0, sin(this.world.time * 1.25 + o.f.id)) ** 26;
      o.mesh.visible = there && near(o.f, 60);
      o.glint.visible = there && beat > 0.02 && near(o.f, 45);
      o.glint.scale.setScalar(0.16 + beat * 0.42);
      o.glint.quaternion.copy(camera.quaternion);
      o.glint.rotateZ(this.world.time * 0.4);
      o.glint.updateMatrixWorld(true);
    }
  }
  update(dt: number, ground: (x: number, z: number, y: number) => number) {
    const w = this.world, s = w.story, t = w.time;
    if (this.tick++ % 60 === 0) {
      const o = omen(w);
      this.sites.news = new Set(TRACE_IDS.filter((id) => newsAt(w, id, o)));
    }
    for (const o of this.walls) {
      const read = s.plates.has(o.f.plate!), all = plateOf(o.f.plate!).every((id) => s.dried.has(id)), who = w.heroes.some((h) => h.here && hypot(h.x - o.f.x, h.z - o.f.z) < 9), to = (read ? 0.5 : 0.03) + (all ? 0.3 : 0) + (who ? 0.18 + 0.06 * sin(t * 1.7) : 0);
      o.look.spark.value += (to - o.look.spark.value) * min(1, dt * 2.5);
    }
    for (const r of this.rings) {
      const id = r.f.ask!, vow = s.vows[id], ask = s.ask?.id === id ? s.ask : null, def = ASKS[id];
      let k = 0;
      const now = def.say.map((c): SignId | null => (c !== "_" ? c : vow ? vow[k++] : ask ? def.rings[k as 0 | 1][ask.picks[k++]] : (k++, null))), key = now.join();
      if (key !== r.shown) {
        r.shown = key;
        // A blank is a place kept, not a hole.
        const parts = now.map((c, i) => (c ? ribbon(c).clone().scale(0.86, 0.86, 1) : ribbon("one").clone().rotateZ(Math.PI / 2).scale(0.6, 0.5, 1).translate(0, -0.3, 0)).translate((i - (now.length - 1) / 2) * 0.76, 0, 0));
        r.mesh.geometry = mergeGeometries(parts)!;
        r.look.spark.value = 1.6;
      }
      r.look.spark.value += ((vow ? 0.75 : ask ? 0.6 : 0.4 + 0.1 * sin(t * 0.9)) - r.look.spark.value) * min(1, dt * 3);
    }
    this.play(dt, ground);
    this.present();
  }
  // --- Scenes ------------------------------------------------------------------------------------
  private play(dt: number, ground: (x: number, z: number, y: number) => number) {
    const w = this.world, now = w.story.echo;
    this.shine = max(0, this.shine - dt * 0.6);
    if ((now?.id ?? "") !== this.playing) {
      for (const g of this.ghosts) {
        g.folk.root.removeFromParent();
        g.folk.release(DARK);
      }
      this.ghosts = [];
      this.playing = now?.id ?? "";
      let roll = 0;
      if (now) for (const f of echo(now.id).cast) {
        const like = f.like === undefined ? null : w.heroes[f.like] ?? w.heroes[0], hero = newHero(60 + this.ghosts.length, like?.look ?? stranger(() => hash(++roll, now.id.length, 77), ""), { x: 0, y: 0, z: 0, yaw: 0 }), folk = new Folk(hero, this.shelf, DARK);
        folk.root.scale.setScalar(f.size ?? 1);
        folk.root.traverse((o) => (o.castShadow = o.receiveShadow = false));
        this.group.add(folk.root);
        this.ghosts.push({ hero, folk, gesture: null });
      }
    }
    if (!now) return;
    const e = echo(now.id), at = stageOf(w, now.id);
    Object.assign(this.glow, { x: at.x, y: at.y + 1.9, z: at.z });
    let most = 0;
    e.cast.forEach((f, i) => {
      const g = this.ghosts[i], h = g.hero, s = standAt(f, e.long, now.t), p = at.at(s.x, s.z), c = cos(at.yaw), n = sin(at.yaw);
      h.x = p.x;
      h.z = p.z;
      h.y = ground(p.x, p.z, at.y + 0.3);
      h.vx = s.vx * c + s.vz * n;
      h.vz = -s.vx * n + s.vz * c;
      h.grounded = true;
      h.running = false;
      if (s.yaw !== null) h.yaw = turn(h.yaw, s.yaw + at.yaw, now.t < 0.1 ? 1 : dt * 5);
      if (g.gesture !== s.gesture) {
        g.gesture = s.gesture;
        h.since = 0;
      }
      h.since += dt;
      h.state = s.gesture === "sit" ? "sit" : s.gesture === "sleep" ? "sleep" : "up";
      h.act = s.gesture === "bend" ? { kind: "gather", t: s.k, long: 1, hit: 1, done: false, item: null, step: 0, x: 0, y: 0, z: 0 } : null;
      h.holding = s.gesture === "hold" ? 0.5 : 0;
      h.eyeYaw = h.yaw;
      if (s.gesture === "look" || s.gesture === "watch") {
        // Those two know that somebody is there.
        const who = w.heroes.filter((o) => o.here).sort((a, b) => hypot(a.x - h.x, a.z - h.z) - hypot(b.x - h.x, b.z - h.z))[0];
        if (who) {
          const to = atan2(who.x - h.x, who.z - h.z);
          h.eyeYaw = to;
          if (s.gesture === "watch") h.yaw = turn(h.yaw, to, dt * 1.6);
        }
      }
      g.folk.look.ghost.value = max(0.001, s.here * 0.85);
      g.folk.update(w, { x: h.x, y: h.y, z: h.z, yaw: h.yaw, eye: h.eyeYaw }, dt, ground);
      g.folk.root.visible = s.here > 0.01;
      most = max(most, s.here);
    });
    this.shine = max(this.shine, most * 0.8);
  }
  // --- Gifts -------------------------------------------------------------------------------------
  private present() {
    const g = this.world.story.gift;
    if ((g?.id ?? "") === (this.gift?.id ?? "")) return;
    if (this.gift) {
      this.gift.root.removeFromParent();
      if (this.gift.lamp) this.lamps.remove(this.gift.lamp);
      this.gift = null;
    }
    const def = g && giftOf(g.id);
    if (!g || !def) return;
    const root = new THREE.Group();
    root.position.set(g.x, g.y, g.z);
    root.rotation.y = g.yaw;
    for (const [model, x, z, yaw] of def.set.length ? def.set : ([["i-glow", 0, 0, 0]] as [string, number, number, number][])) {
      const m = shades(this.shelf.mesh(model), false), c = cos(g.yaw), n = sin(g.yaw), wx = g.x + x * c + z * n, wz = g.z - x * n + z * c;
      m.position.set(x, this.world.land.soil(wx, wz) - g.y, z);
      m.rotation.y = yaw;
      root.add(m);
    }
    const lamp = g.id === "lamp" ? this.lamps.fixed({ x: g.x, y: g.y + 0.9, z: g.z, color: "#ffc27a", power: 9, reach: 12, on: (n) => 0.3 + 0.7 * n }) : null;
    this.group.add(root);
    this.gift = { id: g.id, root, lamp };
  }
  dispose() {
    this.walls.forEach((o) => {
      o.mesh.geometry.dispose();
      (o.mesh.material as THREE.Material).dispose();
    });
    this.rings.forEach((o) => (o.mesh.material as THREE.Material).dispose());
    this.ghosts.forEach((g) => g.folk.release(DARK));
    this.star.map?.dispose();
    this.star.dispose();
    this.spark.dispose();
  }
}
const turn = (from: number, to: number, k: number) => from + ((((to - from + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI) * min(1, k);
/** A four-pointed glint. */
function glint() {
  const c = document.createElement("canvas"), n = 64;
  c.width = c.height = n;
  const g = c.getContext("2d")!, d = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = Math.abs((x + 0.5) / n - 0.5) * 2, v = Math.abs((y + 0.5) / n - 0.5) * 2, r = hypot(u, v), k = max(0, 1 - r) ** 2 * (Math.exp(-r * r * 40) + Math.exp(-v * v * 900) * 0.8 + Math.exp(-u * u * 900) * 0.8);
    d.data.set([255, 255, 255, min(255, k * 255)], (y * n + x) * 4);
  }
  g.putImageData(d, 0, 0);
  return new THREE.CanvasTexture(c);
}
