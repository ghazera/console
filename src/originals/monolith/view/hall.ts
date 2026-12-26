// The Monolith around the land: walls as high as mountains, a ceiling with its own
// weather, towers that hang from it, trains that still run, and a lamp for a sun.
import * as THREE from "three";
import { EDGES, HALLS, SASES, type Region } from "../world/land";
import { atan2, clamp, cos, Dice, floor, hypot, mix, PI, sin, smooth, wrap } from "../world/noise";
import type { World } from "../sim/state";
import type { Stuff } from "../world/kit";
import { Mason, type Slab } from "./masonry";
import { matter } from "./matter";
import { HAZE, hazeUniforms, scape } from "./scape";
import { placed, type Shelf } from "./shelf";
import { MIRROR, SHADOW } from "./suns";

interface Style {
  bays: number;
  foot: number;
  ledges: number[];
  cloud: [number, number];
  rail: number;
  /** What hangs on each floor of the wall. */
  dress: string[];
  /** Share of balconies with ivy, or with what stands for it below. */
  hung: number;
  /** The lamp: its colour, its size, its glow, how low its arch begins, how far it leans. */
  lamp: [tint: string, size: number, halo: number, low: number, tilt: number];
  /** The light of the night, and where it hangs. */
  moon: [tint: string, x: number, z: number] | null;
  /** Lights of the ceiling, near and far of a mix. */
  stars: [string, string];
  trim: Stuff;
}
const STYLES: Record<Region, Style> = {
  0: { bays: 24, foot: -12, ledges: [66, 124, 182, 240], cloud: [168, 214], rail: 97, dress: ["windows", "windows", "fan", "fins", "pipes", "balconies", "niches"], hung: 0.85, lamp: ["#fff0cf", 14, 260, 78, 70], moon: ["#8fb4ff", -150, 110], stars: ["#ffbf73", "#8cccff"], trim: "metal" },
  1: { bays: 20, foot: -30, ledges: [34, 82, 130, 172], cloud: [92, 128], rail: 0, dress: ["pipes", "windows", "fan", "fins", "pipes", "drain"], hung: 0.45, lamp: ["#efe0a8", 14, 190, 60, -60], moon: ["#8fb4ff", 120, 60], stars: ["#ffbf73", "#8cccff"], trim: "rust" },
  // Smoke has a ceiling of its own, and the lamp is one more fire in it.
  2: { bays: 18, foot: -64, ledges: [16, 62, 104, 140], cloud: [58, 104], rail: 34, dress: ["pipes", "fins", "ovens", "fan", "pipes", "ovens", "drain"], hung: 0, lamp: ["#ffb070", 15, 240, 84, 50], moon: ["#ff6a3a", 90, -70], stars: ["#ff7a3a", "#ffc27a"], trim: "rust" },
  // Nobody hung a lamp here. A crack lets something through.
  3: { bays: 16, foot: -96, ledges: [-32, 4, 30], cloud: [-12, 24], rail: 0, dress: ["niches", "fins", "niches", "pipes", "balconies"], hung: 1, lamp: ["#a9e6ff", 5, 120, 0, 0], moon: null, stars: ["#5fe6c8", "#7fb4ff"], trim: "slab" },
  // No ceiling: a second sea, and whatever keeps it up there.
  4: { bays: 22, foot: -150, ledges: [-78, -42], cloud: [-26, 4], rail: 0, dress: ["windows", "pipes", "drain", "balconies", "fan", "drain", "niches"], hung: 0.7, lamp: ["#d8fff2", 14, 260, 122, 60], moon: null, stars: ["#ffbf73", "#8cccff"], trim: "rust" },
  5: { bays: 20, foot: -150, ledges: [-92, -50, -8], cloud: [-22, 18], rail: -40, dress: ["racks", "fins", "racks", "fan", "windows", "racks", "pipes"], hung: 0, lamp: ["#f2f7ff", 14, 260, 60, -64], moon: ["#9fc4ff", 110, -60], stars: ["#9fd8ff", "#ffffff"], trim: "metal" },
};
/** The bays that open on a corridor: angle, floor, ceiling. */
const mouthsOf = (r: Region): [number, number, number][] => [
  ...SASES.slice(r, r + 1).map((s): [number, number, number] => [PI, s.top, r ? s.top + 36 : 62]),
  ...(r ? SASES.slice(r - 1, r).map((s): [number, number, number] => [0, s.low, s.roof + 14]) : []),
];
/** Along its arch, from 0 to 1: up one wall, across the ceiling, down the other. */
export function railAt(region: Region, k: number, out = new THREE.Vector3()) {
  const h = HALLS[region], [, , , rise, tilt] = STYLES[region].lamp;
  if (region === 3) return out.set(h.x + 8, h.roof - 5, h.z - 14);
  const low = h.water + rise, top = h.roof - 14, half = h.r - 26, side = top - low, whole = side * 2 + half * 2, d = clamp(k) * whole;
  if (d < side) out.set(half, low + d, 0);
  else if (d < side + half * 2) out.set(half - (d - side), top, 0);
  else out.set(-half, top - (d - side - half * 2), 0);
  // The arch does not go through the middle: noon shadows keep some length.
  out.z = tilt * Math.sqrt(Math.max(0, 1 - (out.x / h.r) ** 2));
  out.x += h.x;
  out.z += h.z;
  return out;
}
export class Hall {
  readonly group = new THREE.Group();
  readonly region: Region;
  readonly falls: { x: number; y: number; z: number; low: number }[] = [];
  private stone = matter("block");
  private lamp = new THREE.Group();
  private night = new THREE.Group();
  private halo: THREE.Mesh;
  private moon: THREE.Mesh;
  private trains: THREE.InstancedMesh | null = null;
  private fans: THREE.InstancedMesh;
  private fanAt: { p: THREE.Vector3; q: THREE.Quaternion; s: number; v: number }[] = [];
  private stars: THREE.Points;
  private own: (THREE.BufferGeometry | THREE.Material)[] = [];
  private r: number;
  constructor(region: Region, world: World, shelf: Shelf, detail: number) {
    this.region = region;
    const hall = HALLS[region], style = STYLES[region], dice = new Dice(world.seed ^ (0x5a5a + region * 99)), { group } = this, r = (this.r = hall.r), n = style.bays, wide = 2 * r * Math.tan(PI / n) + 1.4, top = hall.roof, mouths = mouthsOf(region);
    group.position.set(hall.x, 0, hall.z);
    const show = (m: Mason, shadow = false) => {
      if (m.empty) return;
      const mesh = new THREE.Mesh(m.build(), this.stone);
      mesh.receiveShadow = true;
      mesh.layers.enable(MIRROR);
      if (shadow) {
        mesh.castShadow = true;
        mesh.layers.enable(SHADOW.far);
      }
      mesh.matrixAutoUpdate = false;
      this.own.push(mesh.geometry);
      group.add(mesh);
    };
    const spring = region ? null : world.land.spring, pours = region === 2 ? world.land.runs.map((p) => atan2(p[0].x - hall.x, p[0].z - hall.z)) : [], trees: [string, THREE.Matrix4][] = [], vines: THREE.Matrix4[] = [];
    for (let k = 0; k < n; k++) {
      const t = (k / n) * PI * 2, m = new Mason(), c = cos(t + PI), s = sin(t + PI), ox = sin(t) * r, oz = cos(t) * r, mouth = mouths.find((o) => Math.abs(wrap(t - o[0])) < 0.01), pour = pours.find((a) => Math.abs(wrap(a - t)) <= PI / n), spout = spring !== null && Math.abs(wrap(t - spring)) <= PI / n + 1e-6;
      const at = (x: number, z: number) => ({ x: ox + x * c + z * s, z: oz - x * s + z * c });
      const put = (x: number, y: number, z: number, w: number, h: number, d: number, o: Partial<Slab> = {}) => m.add({ w, h, d, y, ...at(x, z), ...o, yaw: t + PI + (o.yaw ?? 0) });
      const world3 = (x: number, y: number, z: number) => new THREE.Vector3(at(x, z).x, y, at(x, z).z);
      const f = style.foot, H = top - f + 6;
      if (mouth) {
        // The corridor comes through here.
        const [, lo, hi] = mouth, side = (wide - 28) / 2;
        for (const q of [-1, 1]) put(q * (14 + side / 2), f, -4, side, H, 8);
        put(0, hi, -4, 28, top - hi + 6, 8);
        put(0, f, -4, 28, lo - f - 0.1, 8, { stuff: "slab" });
        for (const q of [-1, 1]) put(q * 17, lo - 2, 3, 6, hi - lo + 12, 8, { taper: 0.8 });
      } else put(0, f, -4, wide, H, 8);
      // Buttresses between the bays, thinner as they climb.
      put(-wide / 2, f, 5, 15, H * 0.42, 22, { taper: 0.8 });
      put(-wide / 2, f, 2, 9, H, 16);
      put(-wide / 2, f + H * 0.42, 9, 4, H * 0.5, 8, { stuff: style.trim });
      if (!mouth) put(0, f, 4, wide, style.ledges[0] - f - (region > 1 ? 12 : 24), 9, { taper: 0.985, stuff: dice.roll() < 0.4 ? "slab" : "concrete" });
      style.ledges.forEach((y, row) => {
        const next = style.ledges[row + 1] ?? top - 4, tall = next - y - 4, half = wide / 2 - 9;
        if (mouth && y < mouth[2] + 8) return;
        put(0, y, 4.5, wide, 3.6, 10, { stuff: "slab" });
        put(0, y + 3.6, 9, wide - 14, 1.4, 0.7, { stuff: "metal" });
        const green = !region && dice.roll() < 0.62;
        if (green) for (let i = 0; i < 5 + 5 * detail; i++) {
          const x = dice.between(-half, half), p = at(x, dice.between(2, 7.5));
          trees.push([dice.pick(["oak-far", "filin-far", "oak-far"]), placed(p.x, y + 3.3, p.z, dice.between(0, 6), dice.between(0.7, 1.35)).clone()]);
        }
        if (dice.roll() < style.hung) for (let i = 0; i < 7 + 9 * detail; i++) {
          const p = at(dice.between(-half, half), 9.6), q = placed(p.x, y + 3.4, p.z, t + PI + dice.between(-0.1, 0.1), dice.between(2.4, 6)).clone();
          vines.push(q);
        }
        const kind = region === 4 && mouth === undefined && row === 1 && k % 6 === 2 ? "drain" : spout && row < 2 ? "spout" : pour !== undefined && !row ? "pour" : dice.pick(style.dress);
        const base = y + 5;
        if (kind === "windows") {
          const cols = 9 + dice.int(0, 6), rows = floor(tall / 5.2), w = (half * 1.7) / cols, lit = dice.between(0.12, 0.55);
          put(0, base - 1, 0.6, half * 1.8, rows * 5.2 + 2, 1.2, { stuff: "slab" });
          for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) if (dice.roll() < 0.9) put((a - (cols - 1) / 2) * w, base + b * 5.2 + 0.8, 1.25, w * 0.62, 3.1, 0.1, { flat: true, stuff: dice.roll() < lit ? "glow" : "dark" });
          for (let a = 0; a <= cols; a++) put((a - cols / 2) * w, base - 1, 1.6, 0.7, rows * 5.2 + 2, 1.4);
        } else if (kind === "fins") for (let a = -5; a <= 5; a++) put((a * half) / 5.5, base - 1, 2.4, 2.2, tall, 5.2, { stuff: a % 2 ? "concrete" : "slab" });
        else if (kind === "pipes") {
          const count = 3 + dice.int(0, 4), x0 = dice.between(-half * 0.6, half * 0.2);
          for (let a = 0; a < count; a++) {
            const w = dice.between(1.6, 4.4), h = tall * dice.between(0.75, 1);
            put(x0 + a * 6.2, base - 4, 2.6, w, h, w, { stuff: dice.roll() < 0.6 ? "rust" : "metal" });
            put(x0 + a * 6.2, base + h * 0.4, 2.6, w + 0.9, 1, w + 0.9, { stuff: "metal" });
          }
          put(x0 + count * 3, base + tall * 0.55, 3, count * 7.4, 2.2, 2.2, { stuff: "rust" });
        } else if (kind === "racks") {
          // Doors of cold rooms, one light each. All of them are lit.
          const cols = 7 + dice.int(0, 4), rows = floor(tall / 7), w = (half * 1.7) / cols;
          put(0, base - 1, 0.6, half * 1.8, rows * 7 + 2, 1.2, { stuff: "metal" });
          for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
            const x = (a - (cols - 1) / 2) * w;
            put(x, base + b * 7, 1.3, w * 0.8, 6, 0.5, { stuff: "slab" });
            put(x + w * 0.26, base + b * 7 + 3.6, 1.62, w * 0.1, 0.5, 0.1, { flat: true, stuff: "glow" });
            put(x - w * 0.12, base + b * 7 + 0.8, 1.62, w * 0.36, 4.4, 0.1, { flat: true, stuff: "dark" });
          }
          for (let b = 0; b <= rows; b++) put(0, base - 1 + b * 7, 2.6, half * 1.84, 0.7, 4, { stuff: "metal" });
        } else if (kind === "balconies") for (let b = 0; b < tall / 7 - 1; b++) {
          const w = dice.between(24, half * 1.8), x = dice.between(-1, 1) * (half - w / 2);
          put(x, base + b * 7, 3, w, 0.9, 7, { stuff: "slab" });
          put(x, base + b * 7 + 0.9, 6.3, w, 1.1, 0.3, { stuff: "metal" });
          for (let a = 0; a < w / 6; a++) put(x - w / 2 + 3 + a * 6, base + b * 7 + 1, 0.2, 3.4, 4, 0.2, { flat: true, stuff: dice.roll() < 0.35 ? "glow" : "dark" });
          if (dice.roll() < 0.7) for (let a = 0; a < w / 5; a++) {
            const p = at(x + dice.between(-w / 2, w / 2), 6.6);
            vines.push(placed(p.x, base + b * 7 + 0.9, p.z, t + PI, dice.between(1.4, 3)).clone());
          }
        } else if (kind === "niches") for (let a = -2; a <= 2; a++) {
          // Nobody knows whom these stood for.
          put(a * (half / 2.6), base - 1, 0.4, 12, tall * 0.86, 1, { flat: true, stuff: "dark" });
          for (const q of [-1, 1]) put(a * (half / 2.6) + q * 7, base - 1, 2, 2, tall * 0.9, 5);
          put(a * (half / 2.6), base - 1 + tall * 0.86, 2, 16, 3, 5, { stuff: "slab" });
          if (dice.roll() < 0.75) {
            put(a * (half / 2.6), base - 1, 2, 5, tall * 0.42, 4, { taper: 0.8, stuff: "slab" });
            put(a * (half / 2.6), base - 1 + tall * 0.42, 2, 6.4, tall * 0.16, 4.4, { stuff: "slab" });
            put(a * (half / 2.6), base - 1 + tall * 0.585, 2.2, 2.6, tall * 0.1, 2.8, { stuff: "slab" });
          }
        } else if (kind === "fan") {
          const s1 = Math.min(tall * 0.092, 4.4), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), t + PI);
          for (const x of tall < 50 ? [-half * 0.55, half * 0.55] : [0]) {
            put(x, base - 1, 0.9, s1 * 11, s1 * 10.6, 1.4, { stuff: "slab" });
            put(x, base + s1 * 0.4, 1.7, s1 * 9.4, s1 * 9.4, 0.1, { flat: true, stuff: "dark" });
            for (const e of [-1, 1]) {
              put(x + e * s1 * 5.1, base - 1, 3, s1 * 0.8, s1 * 10.6, 4.4, { stuff: "metal" });
              put(x, base - 1 + (e + 1) * s1 * 4.95, 3, s1 * 10.4, s1 * 0.8, 4.4, { stuff: "metal" });
            }
            this.fanAt.push({ p: world3(x, base + s1 * 5.1, 3), q, s: s1 * 0.95, v: dice.between(0.25, 0.7) * (dice.roll() < 0.5 ? 1 : -1) });
          }
        } else if (kind === "ovens") {
          // Doors of furnaces, some of them never closed again.
          const cols = 3 + dice.int(0, 2), w = (half * 1.7) / cols;
          put(0, base - 1, 0.6, half * 1.8, tall - 2, 1.2, { stuff: "rust" });
          for (let a = 0; a < cols; a++) {
            const x = (a - (cols - 1) / 2) * w, open = dice.roll();
            put(x, base + 1, 1.3, w * 0.62, tall * 0.5, 0.1, { flat: true, stuff: open < 0.55 ? "glow" : "dark" });
            for (let b = 1; b < 5; b++) put(x + (b / 5 - 0.5) * w * 0.62, base + 0.4, 1.7, 0.7, tall * 0.54, 0.7, { stuff: "metal" });
            for (const q of [-1, 1]) put(x + q * w * 0.37, base - 1, 2.6, w * 0.12, tall * 0.66, 4.4, { stuff: "rust" });
            put(x, base + tall * 0.54, 2.4, w * 0.9, 2.6, 4.4, { stuff: "metal" });
            put(x, base + tall * 0.62, 2, w * 0.24, tall * 0.4, w * 0.2, { stuff: "rust" });
          }
        } else if (kind === "pour") {
          // Where the metal comes in: a lip of brick over its bed.
          const x = -Math.tan(wrap(pour! - t)) * r;
          put(x, base - 2, 3, 26, tall * 0.7, 8, { stuff: "rust" });
          put(x, base + 1, 7.1, 14, tall * 0.42, 0.1, { flat: true, stuff: "glow" });
          put(x, base - 1.4, 11, 17, 1.6, 9, { stuff: "slab" });
          for (const q of [-1, 1]) put(x + q * 8.6, base - 1.4, 11, 1.8, 5, 9, { stuff: "slab" });
          this.fall(world3(x, base + 0.8, 15.4), t + PI, 13, hall.water, world);
        } else if (kind === "spout" || kind === "drain") {
          const w = 17;
          put(0, base + 2, 0.4, w + 8, tall * 0.55, 1.6, { stuff: "slab" });
          put(0, base + 5, 1.3, w, tall * 0.4, 0.1, { flat: true, stuff: "dark" });
          put(0, base + 3, 6, w + 3, 1.4, 11, { stuff: "slab" });
          for (const q of [-1, 1]) put(q * (w / 2 + 1), base + 3, 6, 1.4, 4, 11, { stuff: "slab" });
          if (region !== 2 && (row === 1 || (region && row === 0))) this.fall(world3(0, base + 4.6, 11.6), t + PI, w - 1, region ? hall.water : spout ? 0 : 46, world);
        }
      });
      if (style.rail && !(mouth && style.rail < mouth[2] + 6)) {
        put(0, style.rail, 13, wide, 2.2, 5.4, { stuff: "metal" });
        put(0, style.rail + 2.2, 13, wide, 0.4, 2.6, { stuff: "dark" });
        for (const x of [-0.25, 0.25]) put(x * wide, style.rail - 9, 8, 2, 9, 10, { stuff: "metal" });
      }
      show(m, k % 2 === 0);
    }
    if (region !== 4) this.roof(style, dice, show, vines);
    if (region) this.corridor(show, region - 1, true);
    if (region < 5) this.corridor(show, region, false);
    // Everything that grew up there without being asked.
    for (const name of ["oak-far", "filin-far"]) {
      const list = trees.filter(([k]) => k === name), m = shelf.crowd(name, Math.max(1, list.length));
      list.forEach(([, at], i) => m.setMatrixAt(i, at));
      m.count = list.length;
      m.frustumCulled = false;
      m.layers.enable(MIRROR);
      group.add(m);
    }
    const ivy = shelf.crowd(region > 1 ? "strands" : "ivy", Math.max(1, vines.length));
    vines.forEach((at, i) => ivy.setMatrixAt(i, at));
    ivy.count = vines.length;
    ivy.frustumCulled = false;
    ivy.castShadow = false;
    group.add(ivy);
    this.fans = shelf.crowd("fan", Math.max(1, this.fanAt.length));
    this.fans.count = this.fanAt.length;
    this.fans.frustumCulled = false;
    group.add(this.fans);
    if (style.rail) {
      this.trains = shelf.crowd("train", 21);
      this.trains.count = 21;
      this.trains.frustumCulled = false;
      this.trains.layers.enable(MIRROR);
      group.add(this.trains);
    }
    // The lamp, its housing and its arch.
    const glow = (color: string, size: number, strength: number) => {
      const m = new THREE.ShaderMaterial({
        uniforms: { ...hazeUniforms(), uTint: { value: new THREE.Color(color) }, uPower: { value: strength } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: "varying vec2 vAt; void main() { vAt = uv - .5; vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); c.xyz += normalize(-c.xyz) * 18.; c.xy += position.xy; gl_Position = projectionMatrix * c; }",
        fragmentShader: "uniform vec3 uTint; uniform float uPower; varying vec2 vAt; void main() { float d = length(vAt) * 2.; if (d > 1.) discard; float k = 1. - d; gl_FragColor = vec4(uTint * uPower * (pow(k, 5.) * 1.4 + k * k * .16), 1.); }",
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m);
      mesh.frustumCulled = false;
      mesh.renderOrder = 4;
      this.own.push(mesh.geometry, m);
      return mesh;
    };
    const disc = (color: string, size: number, power: number) => {
      const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), fog: false }), g = new THREE.SphereGeometry(size, 24, 16);
      this.own.push(m, g);
      return new THREE.Mesh(g, m);
    };
    this.halo = glow(style.lamp[0], style.lamp[2], 1);
    const ring = new Mason();
    for (let i = 0; i < 12; i++) ring.add({ x: cos((i / 12) * 6.283) * 21, y: -5, z: sin((i / 12) * 6.283) * 21, w: 11, h: 10, d: 5, yaw: -(i / 12) * 6.283 + PI / 2, stuff: "metal" });
    ring.add({ x: 0, y: 8, z: 0, w: 14, h: 8, d: 14, stuff: "metal" });
    const housing = new THREE.Mesh(ring.build(), this.stone);
    this.own.push(housing.geometry);
    this.lamp.add(disc(style.lamp[0], style.lamp[1], 7), housing, this.halo);
    housing.visible = region !== 3 && region !== 4;
    // Seen through the water, never by itself.
    if (region === 4) this.lamp.visible = this.night.visible = false;
    this.moon = glow(style.moon?.[0] ?? "#000000", 150, 1);
    if (style.moon) this.night.add(disc(region === 2 ? "#ff8a5a" : "#b7cdff", 6.5, 2.6), this.moon);
    this.night.position.set(style.moon?.[1] ?? 0, hall.roof - 26, style.moon?.[2] ?? 0);
    group.add(this.lamp, this.night);
    // Lamps of the ceiling: they drew constellations of their own.
    const count = 760, p = new Float32Array(count * 3), hue = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const a = dice.between(0, PI * 2), d = Math.sqrt(dice.roll()) * (r - 14), knot = dice.roll() < 0.6;
      p.set([knot ? Math.round((sin(a) * d) / 15.5) * 15.5 : sin(a) * d, top - 1 - dice.roll() * 5, knot ? Math.round((cos(a) * d) / 15.5) * 15.5 : cos(a) * d], i * 3);
      hue[i] = dice.roll();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("hue", new THREE.BufferAttribute(hue, 1));
    this.stars = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: { ...hazeUniforms(), uLamps: scape.uLamps, uNear: { value: new THREE.Color(style.stars[0]) }, uFar: { value: new THREE.Color(style.stars[1]) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: "attribute float hue; varying float vHue; uniform float uTime, uLamps; varying float vOn; void main() { vHue = hue; vOn = uLamps * (.6 + .4 * sin(uTime * (.4 + hue * 2.) + hue * 90.)) * step(hue * .96, uLamps); vec4 v = modelViewMatrix * vec4(position, 1.); gl_PointSize = clamp(1500. * (.6 + hue) / -v.z, 1.5, 9.); gl_Position = projectionMatrix * v; }",
      fragmentShader: "uniform vec3 uNear, uFar; varying float vHue; varying float vOn; void main() { float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; gl_FragColor = vec4(mix(uNear, uFar, step(.55, vHue)) * pow(1. - d, 1.6) * vOn * 1.5, 1.); }",
    }));
    this.stars.frustumCulled = false;
    this.stars.renderOrder = 3;
    this.own.push(g, this.stars.material as THREE.Material);
    this.stars.visible = region !== 4;
    group.add(this.stars);
    for (const [i, y] of style.cloud.entries()) group.add(this.cloud(y, i));
  }
  private roof(style: Style, dice: Dice, show: (m: Mason, shadow?: boolean) => void, vines: THREE.Matrix4[]) {
    const { r } = this, top = HALLS[this.region].roof, cell = 62, n = Math.ceil(r / cell), m = new Mason();
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
      const x = i * cell, z = j * cell;
      if (hypot(x, z) > r + cell * 0.7) continue;
      m.add({ x, y: top + dice.between(0, 5), z, w: cell, h: 8, d: cell, stuff: dice.roll() < 0.3 ? "dark" : "concrete" });
      for (const q of [-1, 0, 1]) m.add({ x: x + q * 15.5, y: top - 3, z, w: 2.2, h: 8, d: cell, stuff: "metal" });
    }
    for (let i = -n; i <= n; i++) {
      const x = (i + 0.5) * cell, half = Math.sqrt(Math.max(0, r * r - x * x));
      if (half < 20) continue;
      m.add({ x, y: top - 14, z: 0, w: 9, h: 18, d: half * 2 });
      m.add({ x: 0, y: top - 10, z: x, w: half * 2, h: 14, d: 7 });
    }
    // The arch the lamp runs along.
    const a = new THREE.Vector3(), b = new THREE.Vector3(), h = HALLS[this.region];
    if (this.region !== 3) for (let i = 0; i < 60; i++) {
      railAt(this.region, i / 60, a);
      railAt(this.region, (i + 1) / 60, b);
      const l = a.distanceTo(b), flat = hypot(b.x - a.x, b.z - a.z);
      if (flat > Math.abs(b.y - a.y)) m.add({ x: (a.x + b.x) / 2 - h.x, y: a.y + 13, z: (a.z + b.z) / 2 - h.z, w: 5, h: 3, d: l + 1, yaw: atan2(b.x - a.x, b.z - a.z), stuff: "metal" });
      else m.add({ x: a.x - h.x + (a.x > h.x ? 15 : -15), y: Math.min(a.y, b.y), z: (a.z + b.z) / 2 - h.z, w: 3, h: l + 1, d: 5, stuff: "metal" });
    }
    show(m);
    // Upside-down districts.
    const count = [11, 7, 9, 8, 0, 9][this.region], drop = [126, 84, 74, 46, 0, 72][this.region];
    for (let k = 0; k < count; k++) {
      const t = (k / count) * PI * 2 + dice.between(-0.2, 0.2), d = r * dice.between(0.28, 0.8), cx = sin(t) * d, cz = cos(t) * d, yaw = dice.between(0, 3), tower = new Mason();
      const parts = 3 + dice.int(0, 4);
      for (let p = 0; p < parts; p++) {
        const w = dice.between(9, 24), e = dice.between(9, 24), long = dice.between(Math.min(26, drop * 0.4), drop) * (p ? 0.8 : 1), x = cx + (p ? dice.between(-17, 17) : 0), z = cz + (p ? dice.between(-17, 17) : 0), stuff: Stuff = this.region === 2 ? (dice.roll() < 0.6 ? "rust" : "metal") : dice.roll() < 0.35 ? "slab" : "concrete";
        tower.add({ x, y: top - long, z, w, h: long, d: e, yaw, stuff });
        tower.add({ x, y: top - long - 7, z, w: w * 0.6, h: 7, d: e * 0.6, yaw, stuff: "metal" });
        tower.add({ x, y: top - long * 0.55, z, w: w + 2.4, h: 2.4, d: e + 2.4, yaw, stuff: "slab" });
        const c = cos(yaw), s = sin(yaw), rows = floor(long / 5) - 2, cols = Math.max(2, floor(w / 3.6)), lit = dice.between(0.1, 0.5);
        for (let side = 0; side < 4; side++) for (let a = 0; a < cols; a++) for (let q = 1; q < rows; q++) {
          if (dice.roll() < (this.region === 2 ? 0.75 : 0.35)) continue;
          const face = yaw + (side * PI) / 2, along = side % 2 ? e : w, out = (side % 2 ? w : e) / 2 + 0.08, u = ((a + 0.5) / cols - 0.5) * along * 0.92;
          tower.add({ x: x + u * cos(face) + out * sin(face), y: top - long + q * 5, z: z - u * sin(face) + out * cos(face), w: 1.7, h: 2.4, d: 0.1, yaw: face, flat: true, stuff: dice.roll() < lit ? "glow" : "dark" });
        }
        if (style.hung && dice.roll() < (this.region === 3 ? 1 : 0.7)) for (let i = 0; i < 9; i++) {
          const u = dice.between(-w / 2, w / 2);
          vines.push(placed(x + u * c + (e / 2 + 0.2) * s, top - long + dice.between(2, 12), z - u * s + (e / 2 + 0.2) * c, yaw, dice.between(2.5, 5.5)).clone());
        }
      }
      show(tower);
    }
  }
  /** Half of the corridor belongs to each hall. */
  private corridor(show: (m: Mason, shadow?: boolean) => void, k: number, lower: boolean) {
    const m = new Mason(), h = HALLS[this.region], S = SASES[k], mid = EDGES[k], [z0, z1] = lower ? [S.to - 2, mid] : [mid, S.from], step = 12.4, foot = S.low - 6.6, tall = S.roof + 3 - foot, [plain, other]: Stuff[] = k === 1 ? ["rust", "concrete"] : k === 2 ? ["slab", "dark"] : k === 3 ? ["concrete", "rust"] : k === 4 ? ["metal", "slab"] : ["concrete", "slab"];
    const count = Math.round((z1 - z0) / step), d = (z1 - z0) / count;
    for (let i = 0; i < count; i++) {
      const z = z0 + (i + 0.5) * d - h.z, x0 = -h.x;
      for (const s of [-1, 1]) {
        m.add({ x: x0 + s * (S.half + 1.1), y: foot, z, w: 2, h: tall, d: d + 0.1, stuff: i % 3 ? plain : other });
        m.add({ x: x0 + s * (S.half - 0.3), y: foot, z: z - d / 2, w: 1.6, h: tall - 2, d: 1.5 });
        // Old service lights: they wake up with the gate.
        m.add({ x: x0 + s * (S.half + 0.05), y: S.roof - 6.4, z, w: 5, h: 0.35, d: 0.12, yaw: (-s * PI) / 2, flat: true, stuff: i % 4 === 1 ? "dark" : "glow" });
        m.add({ x: x0 + s * (S.half - 0.5), y: S.roof - 4.4, z, w: 1.1, h: 1.1, d, stuff: "rust" });
      }
      m.add({ x: x0, y: S.roof, z, w: S.half * 2 + 4, h: 3, d: d + 0.1 });
      m.add({ x: x0, y: S.roof - 1.8, z: z - d / 2, w: S.half * 2, h: 1.8, d: 1.5 });
    }
    show(m, true);
  }
  /** A sheet of falling water, or of what does the same below. */
  private fall(at: THREE.Vector3, yaw: number, wide: number, low: number, world: World) {
    const h = HALLS[this.region], tall = at.y - low, g = new THREE.PlaneGeometry(wide, 1, 14, 26), p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const k = 0.5 - p.getY(i), out = Math.sqrt(k) * 5.5;
      p.setXYZ(i, p.getX(i) * (1 + k * 0.25), -k * tall, out);
    }
    const m = new THREE.ShaderMaterial({
      uniforms: { ...hazeUniforms(), uRipple: scape.uRipple, uTall: { value: tall }, uLight: scape.uLight, uHot: { value: this.region === 2 ? 1 : 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: "varying vec2 vAt; varying vec3 vWorld; void main() { vAt = uv; vec4 w = modelMatrix * vec4(position, 1.); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `${HAZE} uniform sampler2D uRipple; uniform float uTall, uHot; uniform vec3 uLight; varying vec2 vAt; varying vec3 vWorld;
        void main() {
          float k = 1. - vAt.y, run = sqrt(k) * uTall * .11 - uTime * mix(1.25, .34, uHot);
          float a = texture2D(uRipple, vec2(vAt.x * 1.3, run * .32)).b, b = texture2D(uRipple, vec2(vAt.x * 3.1 + .4, run * .7 + .2)).r;
          float edge = smoothstep(0., .12, vAt.x) * smoothstep(1., .88, vAt.x), d = a * .65 + b * .5;
          float alpha = smoothstep(.3 + k * .18, .85, d + edge * .32) * edge * (1. - k * .35) * smoothstep(0., .02, k);
          vec3 c = uLight * mix(vec3(.4, .52, .56), vec3(.95, 1., 1.), smoothstep(.45, .95, d));
          if (uHot > .5) {
            // Heavy, slow, whole: a skin that tears as it falls.
            float thread = texture2D(uRipple, vec2(vAt.x * 5.2, run * .16 + .6)).r, skin = smoothstep(.74, .42, a * .55 + b * .3 + thread * .3);
            c = mix(vec3(3.6, 1.02, .15), vec3(.5, .08, .02), skin * (.35 + k * .6)) * (.7 + .5 * smoothstep(0., .5, edge)); alpha = smoothstep(0., .22, edge + d * .2 - .1) * smoothstep(0., .02, k) * 1.08;
          }
          gl_FragColor = vec4(haze(c, vWorld), min(1., alpha * .92));
        }`,
    });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.copy(at);
    mesh.rotation.y = yaw;
    mesh.frustumCulled = false;
    mesh.renderOrder = 6;
    mesh.layers.enable(MIRROR);
    this.own.push(g, m);
    this.group.add(mesh);
    const x = h.x + at.x + sin(yaw) * 5.5, z = h.z + at.z + cos(yaw) * 5.5;
    this.falls.push({ x, y: at.y, z, low: Math.max(low, world.land.height(x, z)) });
  }
  /** Clouds gather under the ceiling: this place is big enough to have its own. */
  private cloud(y: number, i: number) {
    const g = new THREE.CircleGeometry(this.r - 3, 64).rotateX(-PI / 2), m = new THREE.ShaderMaterial({
      uniforms: { ...hazeUniforms(), uMist: scape.uMist, uClouds: scape.uClouds, uLight: scape.uLight, uRadius: { value: this.r }, uLayer: { value: i } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: "varying vec3 vWorld; varying vec2 vAt; void main() { vAt = position.xz; vec4 w = modelMatrix * vec4(position, 1.); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `${HAZE} uniform sampler2D uMist; uniform float uClouds, uRadius, uLayer; uniform vec3 uLight; varying vec3 vWorld; varying vec2 vAt;
        float field(vec2 p) { return texture2D(uMist, p * .0011 + uTime * vec2(.0009, .0005)).r * .58 + texture2D(uMist, p * .0031 - uTime * vec2(.0011, .0014)).a * .28 + texture2D(uMist, p * .0093 + uTime * .0021).b * .14; }
        void main() {
          vec2 p = vAt + uLayer * 137.;
          float n = field(p), cover = mix(.56, .22, uClouds), k = smoothstep(cover, cover + .3, n);
          // Lit from one side by the lamp.
          float lit = clamp(.55 + (n - field(p + uSun.xz * 26.)) * 3.4, 0., 1.);
          vec3 ray = normalize(vWorld - cameraPosition);
          vec3 c = uLight * mix(vec3(.26, .31, .38) * mix(1., .55, uClouds), vec3(1.02, .98, .92), lit * (1. - uClouds * .55)) + uSunTint * pow(max(0., dot(ray, uSun)), 10.) * (1. - k * .6) + vec3(.7, .8, 1.) * uFlash * k;
          float a = k * (.62 + .3 * uClouds) * smoothstep(1., .86, length(vAt) / uRadius) * smoothstep(0., .16, abs(ray.y));
          gl_FragColor = vec4(haze(c, vWorld), a);
        }`,
    });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.y = y;
    mesh.renderOrder = 2;
    mesh.layers.enable(MIRROR);
    this.own.push(g, m);
    return mesh;
  }
  /** `sun` is the place of the lamp on its arch, in the world. */
  update(time: number, sun: THREE.Vector3, day: number, night: number) {
    const h = HALLS[this.region];
    this.lamp.position.set(sun.x - h.x, sun.y, sun.z - h.z);
    this.lamp.visible = day > 0.004 && this.region !== 4;
    (this.halo.material as THREE.ShaderMaterial).uniforms.uPower.value = day * (this.region === 3 ? 0.7 : 1.5);
    ((this.lamp.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(STYLES[this.region].lamp[0]).multiplyScalar(0.4 + day * 9);
    this.night.visible = night > 0.01 && this.region !== 4;
    (this.moon.material as THREE.ShaderMaterial).uniforms.uPower.value = night * 0.5;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1);
    this.fanAt.forEach((f, i) => this.fans.setMatrixAt(i, m.compose(f.p, q.copy(f.q).multiply(new THREE.Quaternion().setFromAxisAngle(z, time * f.v)), new THREE.Vector3().setScalar(f.s))));
    this.fans.instanceMatrix.needsUpdate = true;
    if (this.trains) for (let i = 0; i < 21; i++) {
      // Three convoys, on time for nobody.
      const convoy = floor(i / 7), ring = this.r - 13, a = this.trainAngle(time, convoy) - ((i % 7) * 24.2) / ring;
      this.trains.setMatrixAt(i, placed(sin(a) * ring, STYLES[this.region].rail + 2.6, cos(a) * ring, a + PI / 2, 1));
    }
    if (this.trains) this.trains.instanceMatrix.needsUpdate = true;
  }
  trainAngle(time: number, convoy: number) {
    return (time * 26) / (this.r - 13) + (convoy * PI * 2) / 3;
  }
  dispose() {
    this.own.forEach((o) => o.dispose());
    this.stone.dispose();
  }
}
export const dayShare = (clock: number) => mix(0.03, 0.97, smooth(0.2, 0.88, clock) * 0.35 + clamp((clock - 0.2) / 0.68) * 0.65);
