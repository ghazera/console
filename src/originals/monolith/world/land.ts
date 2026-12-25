// The whole ground, from one number. Heights, places and growth are computed in
// tiles of 64 metres, when somebody comes near, and always come out the same.
import { NODES, type NodeKind } from "../data/nodes";
import { Kit, type Site, type SiteId } from "./kit";
import { abs, atan2, clamp, cos, Dice, floor, hash, hypot, max, min, mix, Noise, PI, sin, smooth } from "./noise";
import { engrave } from "./chapters";
import { CLIMB, far, MINORS, raise } from "./ruins";
import { post, Space, type Solid } from "./space";

export const TILE = 64, STEP = 2, SIDE = TILE / STEP + 1;
/** The two halls and the corridor between them. */
export const HALLS = [{ x: 0, z: 0, r: 420, roof: 300, water: 0 }, { x: 0, z: -990, r: 350, roof: 210, water: -16 }] as const;
export const SAS = { half: 13, from: -398, to: -646, top: 9, low: -13.4, roof: 17 };
export const GATE_Z = -392;
export type Region = 0 | 1;
export const regionAt = (z: number): Region => (z < -522 ? 1 : 0);
/** 1 deep inside the corridor between the halls, 0 in the open. */
export const sheltered = (x: number, z: number) => (abs(x) < SAS.half + 2 ? smooth(SAS.from + 6, SAS.from - 14, z) * smooth(SAS.to - 6, SAS.to + 14, z) : 0);

export interface Growth {
  id: number;
  kind: NodeKind;
  x: number;
  y: number;
  z: number;
  yaw: number;
  scale: number;
  /** 0..1, for variants and tints. */
  whim: number;
  solid: Solid | null;
}
export interface Tile {
  i: number;
  j: number;
  heights: Float32Array;
  low: number;
  high: number;
  growth: Growth[];
}
const tileKey = (i: number, j: number) => (i + 64) * 256 + (j + 64);

/** A coarse map of distances, read back smoothly. */
class Field {
  private n: number;
  private data: Float32Array;
  private x0: number;
  private z0: number;
  private step: number;
  constructor(x: number, z: number, half: number, step: number, f: (x: number, z: number) => number) {
    this.n = floor((half * 2) / step) + 2;
    this.x0 = x - half;
    this.z0 = z - half;
    this.step = step;
    this.data = new Float32Array(this.n * this.n);
    for (let j = 0; j < this.n; j++) for (let i = 0; i < this.n; i++) this.data[j * this.n + i] = f(this.x0 + i * step, this.z0 + j * step);
  }
  at(x: number, z: number) {
    const u = clamp((x - this.x0) / this.step, 0, this.n - 1.001), v = clamp((z - this.z0) / this.step, 0, this.n - 1.001), i = floor(u), j = floor(v), { data: d, n } = this, k = j * n + i;
    return mix(mix(d[k], d[k + 1], u - i), mix(d[k + n], d[k + n + 1], u - i), v - j);
  }
}
type Point = { x: number; z: number };
const toPath = (path: Point[], x: number, z: number) => {
  let best = Infinity;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], dx = b.x - a.x, dz = b.z - a.z, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1));
    best = min(best, (x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2);
  }
  return Math.sqrt(best);
};

export class Land {
  seed: number;
  sites: Site[] = [];
  kit = new Kit();
  space: Space;
  /** Where the river comes out of the wall, and where it rests. */
  river: Point[] = [];
  lake = { x: 0, z: 0, r: 62 };
  spring = 0;
  private tiles = new Map<number, Tile>();
  private hills: Noise;
  private rough: Noise;
  private wild: Noise;
  private water!: Field;
  private roads: Field[] = [];
  /** Things already cut down, by id; tiles made later must know. */
  gone: (id: number) => boolean = () => false;

  constructor(seed: number) {
    this.seed = seed;
    this.hills = new Noise(seed);
    this.rough = new Noise(seed ^ 0x51ab);
    this.wild = new Noise(seed ^ 0x77e1);
    this.space = new Space((x, z) => this.soil(x, z));
    this.settle();
  }

  // --- Where things are -------------------------------------------------------------
  private settle() {
    const dice = new Dice(this.seed ^ 0x3d1f), { sites } = this;
    // The river crosses the hall from one side to the other, south of the gate.
    const side = dice.roll() < 0.5 ? 1 : -1, from = dice.between(-0.5, 0.35), to = PI + dice.between(-0.6, 0.3), swing = dice.between(26, 46), phase = dice.between(0, 6);
    this.spring = side > 0 ? PI / 2 - from : -PI / 2 + from;
    const a = { x: sin(this.spring) * 424, z: cos(this.spring) * 424 }, end = side > 0 ? PI / 2 - to : -PI / 2 + to;
    this.lake = { x: sin(end) * 250, z: cos(end) * 250 + 40, r: dice.between(56, 70) };
    const dx = this.lake.x - a.x, dz = this.lake.z - a.z, l = hypot(dx, dz);
    for (let i = 0; i <= 36; i++) {
      const t = i / 36, w = (sin(t * 9 + phase) * swing + sin(t * 21 + phase * 2) * 9) * smooth(0, 0.15, t) * smooth(1, 0.8, t);
      this.river.push({ x: a.x + dx * t - (dz / l) * w, z: a.z + dz * t + (dx / l) * w });
    }
    this.water = new Field(0, 0, 440, 4, (x, z) => toPath(this.river, x, z));
    const put = (id: SiteId, name: string, r: number, x: number, z: number, yaw: number, region: Region, major: boolean, level?: number) => {
      const s: Site = { index: sites.length, id, name, x, z, yaw, r, level: 0, region, major };
      s.level = level ?? (region ? HALLS[1].water + 1.1 : clamp(this.bare(x, z), 3, 24));
      sites.push(s);
      return s;
    };
    const wet = (x: number, z: number) => min(this.water.at(x, z) - 8, hypot(x - this.lake.x, z - this.lake.z) - this.lake.r - 6);
    /** Tries until a spot is dry, roomy and as far from the middle as asked. */
    const find = (r: number, near: number, away: number, ok: (x: number, z: number) => boolean = () => true) => {
      for (let i = 0; i < 900; i++) {
        const t = dice.between(0, PI * 2), d = dice.between(near, away), x = sin(t) * d, z = cos(t) * d, slack = 1 - i / 1400;
        if (wet(x, z) > r * 0.9 && ok(x, z) && sites.every((s) => far(s, { x, z }) > (s.r + r) * (0.75 + 0.75 * slack))) return { x, z };
      }
      return { x: sin(r) * away, z: cos(r) * away };
    };
    put("gate", "La Porte Nord", 34, 0, GATE_Z, 0, 0, true, SAS.top);
    // The power station sits astride the water, halfway down.
    const n = 13 + dice.int(0, 6), p = this.river[n], q = this.river[n + 1];
    put("dam", "La Centrale", 40, p.x, p.z, atan2(q.x - p.x, q.z - p.z), 0, true, 4.5);
    const tower = find(32, 40, 150);
    // The footbridge decides where its second column stands.
    let twin = { x: 0, z: 0, away: 78, a: 0 };
    for (let i = 0; i < 80; i++) {
      const t = dice.between(0, PI * 2), away = 74 + dice.between(0, 10), x = tower.x + sin(t) * away, z = tower.z + cos(t) * away;
      twin = { x, z, away, a: t };
      if (wet(x, z) > 14 && hypot(x, z) < 330 && sites.every((s) => far(s, { x, z }) > s.r + 22)) break;
    }
    const pillar = put("pillar", "Le Pilier", 32, tower.x, tower.z, twin.a - CLIMB.bridge, 0, true), spire = put("spire", "L’Aiguillage", 20, twin.x, twin.z, twin.a + PI, 0, false);
    const add = (id: SiteId, name: string, r: number, near: number, away: number, ok?: (x: number, z: number) => boolean) => {
      const at = find(r, near, away, ok);
      return put(id, name, r, at.x, at.z, atan2(-at.x, -at.z) + dice.between(-0.5, 0.5), 0, true);
    };
    const nave = add("nave", "La Nef", 48, 210, 320);
    const hamlet = add("hamlet", "La Cité", 50, 150, 300, (x, z) => far(nave, { x, z }) > 170);
    const cradle = add("cradle", "La Couveuse", 24, 110, 260, (x, z) => far(nave, { x, z }) > 170 && z > -160);
    add("glass", "Les Serres", 30, 120, 330);
    add("crater", "Le Ciel tombé", 34, 150, 350);
    add("relay", "Le Relais", 18, 200, 370, (x, z) => this.bare(x, z) > 14);
    for (let i = 0; i < 16; i++) {
      const at = find(15, 60, 385);
      put("ruin", "", 13, at.x, at.z, dice.between(0, PI * 2), 0, false);
    }
    // Downstairs.
    const B = HALLS[1], low = (id: SiteId, name: string, r: number, x: number, z: number, major = true, level?: number) => put(id, name, r, B.x + x, B.z + z, atan2(-x, -z) + (major ? 0 : dice.between(0, 6)), 1, major, level);
    put("sluice", "Le Déversoir", 24, 0, SAS.to - 20, PI, 1, true, SAS.low);
    const spin = dice.between(-0.35, 0.35), ring: [SiteId, string, number, number, number][] = [["refinery", "La Raffinerie noyée", 34, 1.35, 190], ["tanks", "Les Cuves", 26, -1.2, 170], ["wrecks", "Le Cimetière des grues", 32, 2.6, 215], ["maw", "La Bouche", 36, -2.75, 200]];
    for (const [id, name, r, t, d] of dice.roll() < 0.5 ? ring : ring.map((o): typeof o => [o[0], o[1], o[2], -o[3], o[4]])) low(id, name, r, sin(t + spin) * d, cos(t + spin) * d);
    for (let i = 0; i < 9; i++) for (let k = 0; k < 60; k++) {
      const t = dice.between(0, PI * 2), d = dice.between(50, 310), x = sin(t) * d, z = cos(t) * d;
      if (sites.some((s) => s.region && far(s, { x: x + B.x, z: z + B.z }) < s.r + 30)) continue;
      low("ruin", "", 13, x, z, false);
      break;
    }
    // Old roads: from the cradle to everything that matters.
    const web = (list: Site[], centre: Point, half: number) => {
      const paths: Point[][] = [], done = [list[0]], rest = list.slice(1);
      while (rest.length) {
        let best: [number, Site, Site] = [Infinity, rest[0], done[0]];
        for (const r of rest) for (const d of done) if (far(r, d) < best[0]) best = [far(r, d), r, d];
        const [, to, at] = best, path: Point[] = [], bend = dice.between(-22, 22), lx = to.x - at.x, lz = to.z - at.z, ll = hypot(lx, lz);
        for (let i = 0; i <= 12; i++) {
          const t = i / 12, w = sin(t * PI) * bend + sin(t * PI * 3) * 5;
          path.push({ x: at.x + lx * t - (lz / ll) * w, z: at.z + lz * t + (lx / ll) * w });
        }
        paths.push(path);
        done.push(to);
        rest.splice(rest.indexOf(to), 1);
      }
      return new Field(centre.x, centre.z, half, 4, (x, z) => min(...paths.map((o) => toPath(o, x, z))));
    };
    this.roads = [web([cradle, ...sites.filter((s) => s.region === 0 && s.major && s !== cradle)], HALLS[0], 440), web(sites.filter((s) => s.region === 1 && s.major), HALLS[1], 366)];
    // The cable comes down at the edge of the flats.
    const t = atan2(spire.x - hamlet.x, spire.z - hamlet.z), foot = { x: hamlet.x + sin(t) * 40, z: hamlet.z + cos(t) * 40 };
    for (const s of sites) {
      this.kit.open(s, this.seed);
      const dx = foot.x - s.x, dz = foot.z - s.z, c = cos(s.yaw), n0 = sin(s.yaw);
      raise(this.kit, { away: twin.away, rise: pillar.level - spire.level, cable: { x: dx * c - dz * n0, z: dx * n0 + dz * c, y: this.height(foot.x, foot.z) + 1.6 - s.level } });
    }
    // What came later is added afterwards: older worlds keep their places and numbers.
    engrave(this);
    this.kit.solids.forEach((s) => this.space.add(s));
  }
  site(id: SiteId) {
    return this.sites.find((s) => s.id === id)!;
  }

  // --- The shape of the ground ---------------------------------------------------------
  /** Hills of the gardens, before anybody built on them. */
  private bare(x: number, z: number) {
    const { hills, rough, wild } = this, r = hypot(x, z);
    let h = 9 + 15 * hills.fbm(x / 170, z / 170, 4) + 3 * rough.at(x / 41, z / 41);
    h += 24 * smooth(0.12, 0.62, wild.at(x / 230 + 7, z / 230)) ** 1.5;
    // Old terraces show under the soil.
    const shelf = smooth(0.02, 0.3, wild.at(x / 190, z / 190 + 40)), k = h / 7.5, f = floor(k), step = (f + smooth(0.34, 0.66, k - f)) * 7.5;
    h = mix(h, step, shelf * 0.9);
    return h + 24 * smooth(318, 416, r) ** 1.4 * (0.75 + 0.5 * wild.at(x / 60, z / 60));
  }
  /** The exact height, everywhere, without any tile. */
  height(x: number, z: number): number {
    if (z < SAS.from && z > SAS.to && abs(x) < SAS.half + 4) return mix(SAS.top, SAS.low, smooth(SAS.from - 8, SAS.to + 8, z));
    if (z < -520) return this.bog(x, z);
    const { rough, sites, lake } = this;
    let h = this.bare(x, z);
    const road = this.roads.length ? this.roads[0].at(x, z) : 99;
    h += 0.45 * rough.at(x / 7, z / 7) * smooth(1, 5, road) + 0.14 * rough.at(x / 2.6, z / 2.6);
    let stay = 1;
    for (const s of sites) {
      if (s.region) continue;
      const d = hypot(x - s.x, z - s.z);
      if (d > s.r + 26) continue;
      const k = smooth(s.r * 0.86, s.r + 26, d);
      h = mix(s.level, h, k);
      stay = min(stay, k);
    }
    // Water digs last: only bridges cross it.
    const run = this.water.at(x, z), w = 6.5 + 2 * rough.at(x / 30, z / 30);
    h = mix(-2.8 + 0.5 * rough.at(x / 9, z / 9), h, smooth(w * 0.55, w + mix(5, 20, stay), run));
    const pond = hypot(x - lake.x, z - lake.z) + 12 * rough.at(x / 34, z / 34);
    h = mix(-9 + 1.5 * rough.at(x / 14, z / 14), h, smooth(lake.r * 0.35, lake.r + 24, pond));
    if (h < 0.5 && min(run - w - 5, pond - lake.r - 8) > 0) h = 0.5 + (h - 0.5) * 0.1;
    return h;
  }
  private bog(x: number, z: number) {
    const { hills, rough, wild, sites } = this, B = HALLS[1], lx = x - B.x, lz = z - B.z, r = hypot(lx, lz);
    let h = B.water + 0.35 + 3.3 * hills.fbm(lx / 46 + 90, lz / 46, 3) + 0.5 * rough.at(lx / 6, lz / 6);
    // A few islands stand clear, a few holes go deep.
    h += 5 * smooth(0.25, 0.65, wild.at(lx / 90, lz / 90)) - 4 * smooth(0.3, 0.7, wild.at(lx / 74 + 30, lz / 74));
    h += 26 * smooth(250, 348, r) ** 1.5;
    if (this.roads.length) h = mix(max(h, B.water + 0.45), h, smooth(1.5, 9, this.roads[1].at(x, z)));
    for (const s of sites) {
      if (!s.region) continue;
      const d = hypot(x - s.x, z - s.z);
      if (d < s.r + 20) h = mix(s.id === "maw" && d < 23 ? s.level - 9 * smooth(23, 18, d) : s.level, h, smooth(s.r * 0.88, s.r + 20, d));
    }
    return h;
  }
  roadAt(x: number, z: number) {
    return this.roads[regionAt(z)].at(x, z);
  }
  riverAt(x: number, z: number) {
    return regionAt(z) ? 99 : this.water.at(x, z);
  }
  waterAt(z: number) {
    return z < SAS.from && z > SAS.to - 6 ? -99 : HALLS[regionAt(z)].water;
  }

  // --- Tiles -------------------------------------------------------------------------------
  tile(i: number, j: number): Tile {
    const k = tileKey(i, j);
    let t = this.tiles.get(k);
    if (!t) this.tiles.set(k, (t = this.make(i, j)));
    return t;
  }
  ready(i: number, j: number) {
    return this.tiles.has(tileKey(i, j));
  }
  get made() {
    return this.tiles.size;
  }
  every(visit: (t: Tile) => void) {
    this.tiles.forEach(visit);
  }
  /** The ground bodies stand on: the triangles that are drawn. */
  soil(x: number, z: number) {
    const i = floor(x / TILE), j = floor(z / TILE), t = this.tile(i, j), u = (x - i * TILE) / STEP, v = (z - j * TILE) / STEP, a = min(SIDE - 2, floor(u)), b = min(SIDE - 2, floor(v)), fu = u - a, fv = v - b, k = b * SIDE + a, h = t.heights;
    return fu + fv < 1 ? h[k] + (h[k + 1] - h[k]) * fu + (h[k + SIDE] - h[k]) * fv : h[k + SIDE + 1] + (h[k + SIDE] - h[k + SIDE + 1]) * (1 - fu) + (h[k + 1] - h[k + SIDE + 1]) * (1 - fv);
  }
  private make(i: number, j: number): Tile {
    const heights = new Float32Array(SIDE * SIDE);
    let low = Infinity, high = -Infinity;
    for (let b = 0; b < SIDE; b++) for (let a = 0; a < SIDE; a++) {
      const h = this.height(i * TILE + a * STEP, j * TILE + b * STEP);
      heights[b * SIDE + a] = h;
      low = min(low, h);
      high = max(high, h);
    }
    const t: Tile = { i, j, heights, low, high, growth: [] };
    this.tiles.set(tileKey(i, j), t);
    this.sow(t);
    return t;
  }
  /** Steepness of the ground, as a tangent. */
  slope(x: number, z: number, e = 1.5) {
    return hypot(this.soil(x + e, z) - this.soil(x - e, z), this.soil(x, z + e) - this.soil(x, z - e)) / (2 * e);
  }
  /** The same without waking the tiles around. */
  private tilt(x: number, z: number) {
    return hypot(this.height(x + 1.5, z) - this.height(x - 1.5, z), this.height(x, z + 1.5) - this.height(x, z - 1.5)) / 3;
  }
  private sow(t: Tile) {
    const { seed, wild, rough, sites } = this, bx = t.i * TILE, bz = t.j * TILE;
    const close = sites.filter((s) => abs(s.x - bx - 32) < s.r + 50 && abs(s.z - bz - 32) < s.r + 50);
    let serial = 0;
    const plant = (kind: NodeKind, side: number, salt: number, chance: (x: number, z: number, y: number) => number, size: [number, number] = [0.85, 1.25], maxSlope = 0.75) => {
      for (let b = 0; b < side; b++) for (let a = 0; a < side; a++) {
        const u = t.i * side + a, v = t.j * side + b, x = bx + ((a + 0.1 + 0.8 * hash(u, v, salt + seed)) / side) * TILE, z = bz + ((b + 0.1 + 0.8 * hash(v, u, salt + 1 + seed)) / side) * TILE;
        const id = tileKey(t.i, t.j) * 2048 + serial++;
        const region = regionAt(z), hall = HALLS[region];
        if (hypot(x - hall.x, z - hall.z) > hall.r - 9 || (z < SAS.from + 10 && z > SAS.to - 26 && abs(x) < 34)) continue;
        const y = this.soil(x, z), odds = chance(x, z, y);
        if (odds <= 0 || hash(u, v, salt + 2 + seed) > odds || this.tilt(x, z) > maxSlope) continue;
        const whim = hash(u, v, salt + 3), scale = mix(size[0], size[1], hash(v, u, salt + 4)), def = NODES[kind];
        const g: Growth = { id, kind, x, y, z, yaw: whim * 40, scale, whim, solid: def.radius ? post(x, y - 1, z, def.radius * scale, def.tall * scale + 1, -1) : null };
        if (g.solid) {
          g.solid.off = this.gone(id);
          this.space.add(g.solid);
        }
        t.growth.push(g);
      }
    };
    const room = (x: number, z: number, share: number, extra = 0) => (close.some((s) => hypot(x - s.x, z - s.z) < s.r * share + extra) ? 0 : 1);
    const inside = (x: number, z: number, id: SiteId, more = 0) => close.some((s) => s.id === id && hypot(x - s.x, z - s.z) < s.r + more);
    if (bz > -520) {
      const deep = (x: number, z: number) => smooth(-0.12, 0.3, wild.at(x / 95, z / 95));
      const dry = (x: number, z: number, y: number) => (y > 0.9 ? 1 : 0) * smooth(2.6, 4.5, this.roadAt(x, z));
      plant("elder", 1, 11, (x, z, y) => dry(x, z, y) * room(x, z, 1.1, 14) * (y < 26 ? 0.2 : 0), [0.85, 1.3]);
      plant("oak", 9, 20, (x, z, y) => dry(x, z, y) * room(x, z, 0.92, 3) * deep(x, z) * smooth(27, 17, y) * 0.62, [0.75, 1.35]);
      plant("filin", 9, 30, (x, z, y) => dry(x, z, y) * room(x, z, 0.85) * (0.07 + 0.55 * smooth(0.1, 0.42, rough.at(x / 70 + 3, z / 70))) * smooth(30, 20, y), [0.7, 1.2]);
      plant("pine", 9, 40, (x, z, y) => dry(x, z, y) * room(x, z, 0.92, 2) * (0.03 + 0.72 * smooth(13, 25, y)) * (0.35 + deep(x, z)), [0.7, 1.35], 0.95);
      plant("bush", 5, 50, (x, z, y) => dry(x, z, y) * room(x, z, 0.8) * 0.2, [0.8, 1.2]);
      plant("rock", 5, 60, (x, z, y) => (y > -1 ? 1 : 0) * room(x, z, 0.8) * 0.24, [0.7, 1.5], 1.3);
      plant("boulder", 2, 70, (x, z, y) => dry(x, z, y) * room(x, z, 1, 6) * 0.32, [0.7, 1.5], 1.4);
      plant("heap", 3, 80, (x, z, y) => dry(x, z, y) * (inside(x, z, "crater", 14) ? 0.95 : inside(x, z, "ruin", 12) ? 0.6 : 0.075) * (inside(x, z, "cradle") ? 0 : 1), [0.8, 1.25]);
      plant("crystal", 3, 85, (x, z, y) => (inside(x, z, "crater", 5) ? 0.4 : y > 30 ? 0.1 : 0), [0.8, 1.4], 1.4);
      plant("stick", 6, 90, (x, z, y) => dry(x, z, y) * room(x, z, 0.5) * (0.1 + 0.42 * deep(x, z)));
      plant("pebble", 5, 100, (x, z, y) => (y > 0.3 ? 1 : 0) * room(x, z, 0.4) * 0.3);
      plant("cap", 5, 110, (x, z, y) => dry(x, z, y) * room(x, z, 0.8) * deep(x, z) * 0.34);
      plant("flax", 6, 120, (x, z, y) => dry(x, z, y) * room(x, z, 0.7) * (0.04 + 0.3 * smooth(0.3, -0.1, wild.at(x / 95, z / 95))));
      plant("bulb", 5, 130, (x, z, y) => dry(x, z, y) * (inside(x, z, "glass", 12) ? 0.6 : inside(x, z, "hamlet", 8) ? 0.12 : 0.012));
    }
    if (bz < -600) {
      const water = HALLS[1].water, dry = (y: number) => (y > water + 0.25 ? 1 : 0), damp = (y: number) => (y > water - 0.9 ? 1 : 0);
      const thick = (x: number, z: number) => smooth(-0.1, 0.35, wild.at(x / 80, z / 80));
      plant("mangrove", 6, 210, (x, z, y) => damp(y) * room(x, z, 0.95, 3) * thick(x, z) * 0.42 * smooth(2, 5, this.roadAt(x, z)), [0.75, 1.4]);
      plant("deadwood", 7, 220, (x, z, y) => damp(y) * room(x, z, 0.92, 2) * 0.26 * smooth(2, 4, this.roadAt(x, z)), [0.7, 1.35], 1.1);
      plant("crust", 4, 230, (x, z, y) => dry(y) * (inside(x, z, "wrecks", 10) || inside(x, z, "ruin", 12) ? 0.5 : 0.11), [0.8, 1.3], 1.1);
      plant("peat", 4, 240, (x, z, y) => dry(y) * room(x, z, 0.8) * 0.16, [0.8, 1.3]);
      plant("rock", 4, 250, (x, z, y) => dry(y) * room(x, z, 0.8) * 0.16, [0.7, 1.4], 1.3);
      plant("reed", 8, 260, (x, z, y) => (y > water - 0.6 && y < water + 0.5 ? 0.5 : 0) * room(x, z, 0.7) * smooth(1.5, 3, this.roadAt(x, z)));
      plant("lume", 6, 270, (x, z, y) => dry(y) * room(x, z, 0.8) * (0.06 + 0.3 * thick(x, z)));
      plant("crystal", 2, 280, (_x, _z, y) => (y > water + 3 ? 0.2 : 0), [0.8, 1.3], 1.4);
      plant("stick", 4, 290, (_x, _z, y) => dry(y) * 0.2);
    }
  }
  /** Keeps feet inside the halls. `open` says whether the gate lets anybody through. */
  confine(p: { x: number; z: number }, open: boolean, margin = 5) {
    const [A, B] = HALLS;
    if (p.z > SAS.from) {
      const d = hypot(p.x, p.z);
      if (d > A.r - margin && !(open && abs(p.x) < SAS.half && p.z < 0)) {
        p.x *= (A.r - margin) / d;
        p.z *= (A.r - margin) / d;
      }
      if (!open && p.z < GATE_Z - 5.2 && abs(p.x) < 20) p.z = GATE_Z - 5.2;
    } else if (p.z > SAS.to) p.x = clamp(p.x, -SAS.half + 0.6, SAS.half - 0.6);
    else {
      const x = p.x - B.x, z = p.z - B.z, d = hypot(x, z);
      if (d > B.r - margin && !(abs(p.x) < SAS.half && z > 0)) {
        p.x = B.x + (x * (B.r - margin)) / d;
        p.z = B.z + (z * (B.r - margin)) / d;
      }
    }
  }
}
export const RUIN_KINDS = MINORS;
