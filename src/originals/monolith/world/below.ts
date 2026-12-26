// The two lower halls: the foundry that never cooled, and what grew under it. They are laid
// after everything else and from their own dice, so that older worlds keep their numbers.
import type { TraceId } from "../data/lore";
import type { PlateId } from "../data/signs";
import type { Kit, Site, SiteId } from "./kit";
import { Field, gateZ, HALLS, SASES, toPath, type Land, type Point, type Region } from "./land";
import { atan2, cos, Dice, hypot, max, min, PI, sin } from "./noise";
import { far, flats, wall } from "./ruins";

const TAU = PI * 2;
/** The floor of the crucible: where the metal is poured, where the water falls, how wide. */
export const POUR = { ring: 18.5, wide: 5, lever: 27, turn: PI / 3 };
export const ARENAS = { maw: 23, crucible: 29.5, throne: 31 };

export function deepen(land: Land) {
  const { sites, kit, seed } = land, dice = new Dice(seed ^ 0x2bd7), first = sites.length;
  const put = (id: SiteId, name: string, r: number, x: number, z: number, yaw: number, region: Region, major: boolean, level: number) => {
    const s: Site = { index: sites.length, id, name, x, z, yaw, r, level, region, major };
    sites.push(s);
    return s;
  };
  put("redgate", "La Porte Rouge", 34, 0, gateZ(1), 0, 1, true, SASES[1].top);
  // --- The foundry ----------------------------------------------------------------------------
  const F = HALLS[2], spin = dice.between(-0.25, 0.25), flip = dice.roll() < 0.5 ? 1 : -1;
  const quay = put("quay", "Le Quai", 26, 0, SASES[1].to - 20, PI, 2, true, SASES[1].low), crucible = put("crucible", "Le Creuset", 34, F.x, F.z, 0, 2, true, F.water + 6);
  const around = (id: SiteId, name: string, r: number, t: number, d: number, level: number) => put(id, name, r, F.x + sin(t * flip + spin) * d, F.z + cos(t * flip + spin) * d, 0, 2, true, level);
  const mill = around("mill", "Le Laminoir", 32, 1.25, 178, F.water + 8), stacks = around("stacks", "Les Hauts-Fourneaux", 36, 2.2, 205, F.water + 12), chain = around("chain", "La Chaîne", 32, -1.05, 186, F.water + 9), moulds = around("moulds", "Les Moules", 30, -2.15, 190, F.water + 7);
  const hollow = put("hollowgate", "La Porte Creuse", 34, 0, gateZ(2), 0, 2, true, SASES[2].top);
  for (const s of [mill, stacks, chain, moulds]) s.yaw = atan2(F.x - s.x, F.z - s.z);
  // Metal runs from the walls to the moat; roads and channels are drawn first, then the ruins.
  const runs: Point[][] = [0.62, 1.75, -0.55, -1.62].map((t) => {
    const a = t * flip + spin, path: Point[] = [], bend = dice.between(-0.22, 0.22);
    for (let i = 0; i <= 14; i++) {
      const d = 322 - i * 20, b = a + bend * sin((i / 14) * PI) + 0.05 * sin(i * 1.7);
      path.push({ x: F.x + sin(b) * d, z: F.z + cos(b) * d });
    }
    return path;
  });
  const lane = (a: Point, b: Point, bend: number): Point[] => {
    const dx = b.x - a.x, dz = b.z - a.z, l = hypot(dx, dz) || 1;
    return Array.from({ length: 13 }, (_, i) => {
      const t = i / 12, w = sin(t * PI) * bend + sin(t * PI * 3) * 4;
      return { x: a.x + dx * t - (dz / l) * w, z: a.z + dz * t + (dx / l) * w };
    });
  };
  const field = (paths: Point[][], hall: { x: number; z: number; r: number }) => new Field(hall.x, hall.z, hall.r + 16, 4, (x, z) => min(...paths.map((p) => toPath(p, x, z))));
  // Three causeways to the crucible, whatever the dice said.
  const ways = [lane(quay, crucible, 14 * flip), lane(mill, crucible, 10), lane(moulds, crucible, -10), lane(quay, mill, -24 * flip), lane(quay, chain, 24 * flip), lane(mill, stacks, 12), lane(chain, moulds, 12), lane(stacks, hollow, -14 * flip), lane(moulds, hollow, 14 * flip)];
  land.roads[2] = field(ways, F);
  land.veins = field(runs, F);
  land.runs = runs;
  const scatter = (id: SiteId, n: number, hall: { x: number; z: number; r: number }, region: Region, near: number, level: (x: number, z: number) => number) => {
    for (let i = 0; i < n; i++) for (let k = 0; k < 80; k++) {
      const t = dice.between(0, TAU), d = dice.between(near, hall.r - 44), x = hall.x + sin(t) * d, z = hall.z + cos(t) * d;
      if (sites.some((s) => s.region === region && far(s, { x, z }) < s.r + 26) || (region === 2 && land.veins!.at(x, z) < 24) || land.roads[region].at(x, z) < 9) continue;
      put(id, "", 12, x, z, dice.between(0, TAU), region, false, level(x, z));
      break;
    }
  };
  scatter("scrap", 8, F, 2, 80, (x, z) => max(F.water + 4, land.height(x, z)));
  // --- The depths ---------------------------------------------------------------------------------
  const D = HALLS[3], well = put("well", "Le Puits", 24, 0, SASES[2].to - 20, PI, 3, true, SASES[2].low), tilt = dice.between(-0.2, 0.2);
  const under = (id: SiteId, name: string, r: number, t: number, d: number, level: number) => {
    const s = put(id, name, r, D.x + sin(t * flip + tilt) * d, D.z + cos(t * flip + tilt) * d, 0, 3, true, level);
    s.yaw = atan2(D.x - s.x, D.z - s.z);
    return s;
  };
  const choir = under("choir", "Le Chœur", 28, 1.3, 160, D.water + 6), archive = under("archive", "Les Archives noyées", 30, -1.15, 158, D.water - 0.5), nursery = under("nursery", "La Pépinière", 30, 2.15, 172, D.water + 5);
  const mirror = put("mirror", "Le Lac Miroir", 7, D.x, D.z, 0, 3, true, D.water + 1.1), throne = put("throne", "Le Trône", 36, D.x, D.z - 196, 0, 3, true, D.water + 5);
  land.roads[3] = field([lane(well, mirror, 8 * flip), lane(mirror, throne, -10 * flip), lane(well, choir, 18 * flip), lane(well, archive, -18 * flip), lane(choir, nursery, 12), lane(nursery, throne, 10), lane(archive, throne, 22 * flip)], D);
  scatter("hollow", 7, D, 3, 74, (x, z) => max(D.water + 1.5, land.height(x, z)));
  for (const s of sites.slice(first)) {
    kit.open(s, seed ^ 0x19c3);
    BUILD[s.id]?.(kit, land);
    (NOTES[s.id] ?? []).forEach((n) => (n[0] === "relic" ? kit.relic(n[1], n[2], n[3], n[4], n[5]) : n[0] === "stele" ? kit.stele(n[1], n[2], n[3], n[4], n[5]) : kit.panel(n[1], n[2], n[3], n[4], n[5], n[6])));
  }
  // The keepers of the other halls get their bowl, and the two last questions their ring.
  const bowl = (id: SiteId, x: number, y: number, z: number, rank: number) => {
    kit.open(land.site(id), seed ^ 0x19c3);
    kit.hidden(x, y, z, 2.6, 1.1, 1);
    kit.fixture("altar", x, y, z, 0, { rank });
  };
  bowl("maw", 0, 0.84, 21.6, 1);
  kit.asker(-6.5, 0.1, 31.4, 0.35, "marsh");
}

/** A frame against the wall of a hall, tall as a building. */
export function portal(k: Kit, rank: number, trace: TraceId, stuff: "concrete" | "rust" | "slab") {
  for (const s of [-1, 1]) {
    k.block(s * 20, -6, -4, 13, 52, 14, { stuff });
    k.block(s * 15, -6, 4, 3, 40, 5, { stuff });
    k.prop("lamppost", s * 11, 0, 17, s > 0 ? PI : 0);
    k.round(s * 11, 0, 17, 0.18, 5);
  }
  k.block(0, 34, -4, 30, 12, 14, { stuff });
  k.block(0, -2.5, 11, 34, 2.52, 20, { stuff: "slab" });
  k.block(0, -0.5, 22.6, 20, 0.5, 4, { stuff: "slab" });
  k.fixture("heartlock", 0, 0, 7.4, 0, { rank });
  k.hidden(0, 0, 7.4, 1.6, 1.4, 1.2);
  k.terminal(6, 0, 8, -0.3, trace);
}
/** A cooling tower: a ring of slabs around nothing. */
export function tower(k: Kit, x: number, z: number, r: number, h: number, n: number, door = -1) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, w = 2 * r * Math.tan(PI / n) + 0.4;
    if (i === door) k.block(x + sin(a) * r, 3.2, z + cos(a) * r, w, h - 3.2, 1.1, { yaw: a, stuff: "rust" });
    else k.block(x + sin(a) * r, -2, z + cos(a) * r, w, h + 2, 1.1, { yaw: a, stuff: i % 3 ? "rust" : "metal" });
    k.block(x + sin(a) * (r + 0.4), h * 0.55, z + cos(a) * (r + 0.4), w + 0.3, 0.7, 1.4, { yaw: a, stuff: "metal", ghost: true });
  }
}
const BUILD: Partial<Record<SiteId, (k: Kit, land: Land) => void>> = {
  redgate: (k) => portal(k, 1, "redgate", "rust"),
  hollowgate: (k) => portal(k, 2, "hollowgate", "slab"),
  quay(k) {
    k.block(0, -3, 0, 30, 3.02, 26, { stuff: "slab" });
    for (const s of [-1, 1]) {
      k.block(s * 13, 0, -4, 2.6, 13, 2.6, { stuff: "rust" });
      k.block(s * 13, 0, 9, 2.6, 13, 2.6, { stuff: "rust" });
      k.block(s * 13, 13, 2.5, 3, 1.6, 18, { stuff: "metal" });
    }
    k.block(0, 14.6, 5, 30, 1.8, 2.2, { stuff: "rust" });
    k.block(0, 9.4, 5, 0.4, 5.2, 0.4, { stuff: "metal", ghost: true });
    k.prop("ladle", 0, 5.4, 5, 0.3);
    // What was waiting to be melted.
    for (const [x, z, y] of [[-9.6, 5, 0.2], [-8, 8, 1.4], [9.4, -5.4, 2.6]]) k.crate(x, 0, z, y, z > 7 ? 3 : 2);
    k.prop("tram", 9.4, 0.02, 6.4, 0.06);
    k.hidden(9.4, 0, 6.4, 2.9, 3.3, 11, 0.06);
    k.terminal(-6, 0, -9.6, PI, "quay");
    k.fixture("spring", -11, 0, -8.6);
  },
  crucible(k) {
    // Three ladles above the floor and three pipes between them. One lever each, back at the edge.
    for (let i = 0; i < 6; i++) {
      const a = i * POUR.turn, hot = i % 2 === 0, x = sin(a), z = cos(a);
      k.block(x * 30.5, -3, z * 30.5, 3, 19, 3, { yaw: a, stuff: "rust" });
      k.block(x * 24.5, 14.2, z * 24.5, 1.6, 1.4, 15, { yaw: a, stuff: "metal" });
      if (hot) k.prop("ladle", x * POUR.ring, 9.6, z * POUR.ring, a);
      else k.prop("spout", x * POUR.ring, 12.4, z * POUR.ring, a);
      const b = a + 0.17;
      k.fixture(hot ? "pour" : "flood", sin(b) * POUR.lever, 0, cos(b) * POUR.lever, b + PI, { rank: i >> 1, to: { x: x * POUR.ring, y: 0, z: z * POUR.ring } });
      k.hidden(sin(b) * POUR.lever, 0, cos(b) * POUR.lever, 0.7, 1.1, 0.7, b);
    }
    k.hidden(0, 0, 24, 2.6, 1.1, 1);
    k.fixture("altar", 0, 0, 24, 0, { rank: 2 });
    k.terminal(-4.6, 0, 26, PI, "crucible");
    k.asker(7.4, 0, 30.4, -0.5 + PI, "forge");
  },
  mill(k) {
    k.block(0, -4, 0, 24, 4.6, 46, { stuff: "slab" });
    k.block(0, -0.5, 25.4, 6, 0.55, 5, { yaw: PI, rise: 1.1, stuff: "slab" });
    for (let i = 0; i < 6; i++) {
      const z = -20 + i * 8;
      for (const s of [-1, 1]) k.block(s * 11.4, 0.6, z, 1.2, 12, 1.6, { stuff: "rust" });
      if (i !== 3) k.block(0, 12.6, z, 24, 1.1, 1.6, { stuff: "metal" });
      if (i < 5) k.block(i % 2 ? 6 : -6, 13.7, z + 4, 11.6, 0.3, 6.6, { stuff: "rust", roll: i === 3 ? 0.3 : 0.04, ghost: i === 3 });
    }
    // The rollers, and one last sheet of sky between them.
    for (let i = 0; i < 4; i++) {
      const z = -14 + i * 8;
      k.prop("roller", 0, 0.6, z, 0);
      for (const s of [-1, 1]) k.hidden(s * 3.9, 0.6, z, 1.5, 4.2, 1.8);
      k.hidden(0, 0.6, z, 6.6, 1.2, 1.4);
    }
    k.block(0, 1.86, -2, 5.6, 0.14, 26, { stuff: "glass" });
    k.crate(-9, 0.6, -19, 0.2, 3);
    k.crate(8.8, 0.6, 9, -PI / 2, 3);
    k.terminal(-9.4, 0.6, 14, PI / 2, "mill");
    k.fixture("lamp", -6, 11.4, 0);
    k.fixture("lamp", 6, 11.4, 12);
  },
  stacks(k) {
    k.block(0, -5, 0, 58, 5.02, 30, { stuff: "slab" });
    for (const [x, z, r, h, n] of [[-17, -2, 7.4, 34, 12], [3, -5, 8.6, 44, 14], [21, 0, 6.2, 27, 10]]) {
      tower(k, x, z, r, h, n, 0);
      k.prop("maw-fire", x, 0, z, 0, r / 7);
    }
    // Stairs up the tallest one, then a bridge to its neighbour.
    let y = 0;
    for (let i = 0; i < 12; i++) {
      const a = 0.55 + (i / 14) * TAU, b = 0.55 + ((i + 1) / 14) * TAU, m = (a + b) / 2, R = 10.6;
      k.block(3 + sin(m) * R, y - 0.4, -5 + cos(m) * R, 5.2, 0.4, 2.4, { yaw: m + PI, rise: 0, stuff: "metal", ghost: true });
      k.hidden(3 + sin(m) * R, y - 0.4, -5 + cos(m) * R, 2.4, 0.5, 5.4, m + PI / 2, 1.7);
      y += 1.7;
    }
    const e = 0.55 + (12.4 / 14) * TAU;
    k.block(3 + sin(e) * 10.8, y - 0.35, -5 + cos(e) * 10.8, 6, 0.4, 3.4, { yaw: e, stuff: "metal" });
    k.crate(3 + sin(e) * 10.6, y, -5 + cos(e) * 10.6, e, 3);
    k.crate(-24, 0, 9, 1.8, 2);
    k.terminal(11.4, 0, 10.4, 0.3, "stacks");
    k.fixture("lamp", 12, 6, 8);
  },
  chain(k) {
    k.block(0, -4, 0, 44, 4.3, 20, { stuff: "slab" });
    k.block(-18, -0.4, 12.4, 5, 0.5, 5, { yaw: PI, rise: 0.7, stuff: "slab" });
    k.block(14, -0.4, 12.4, 5, 0.5, 5, { yaw: PI, rise: 0.7, stuff: "slab" });
    // A belt, and what still stands on it.
    k.block(0, 0.3, 0, 40, 0.9, 2.6, { stuff: "metal" });
    k.block(0, 8.6, 0, 42, 0.8, 1, { stuff: "rust", ghost: true });
    for (let i = 0; i < 9; i++) {
      const x = -18 + i * 4.5;
      if (i === 6) continue;
      k.prop(i > 6 ? "husk" : i > 3 ? "husk-half" : "husk-frame", x, 1.2, 0, 0);
      k.hidden(x, 1.2, 0, 0.7, 1.7, 0.6);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.block(-20 + i * 10, 0.3, s * 8.6, 1.4, 9.4, 1.4, { stuff: "rust" });
    k.block(0, 9.7, 0, 44, 0.5, 20, { stuff: "rust" });
    k.crate(-20, 0.3, -5, PI / 2, 3);
    k.crate(19.6, 0.3, 4, -PI / 2, 2);
    k.terminal(9, 0.3, 4.4, 0, "chain");
    k.fixture("lamp", -10, 8.4, 3.4);
    k.fixture("lamp", 10, 8.4, 3.4);
  },
  moulds(k) {
    k.block(0, -4, 0, 40, 4.05, 34, { stuff: "slab" });
    // Beds of sand, each keeping the hollow of something.
    for (let i = 0; i < 9; i++) {
      const x = (i % 3) * 12 - 12, z = Math.floor(i / 3) * 10 - 10;
      if (i === 4) continue;
      for (const [dx, dz, w, d] of [[-4, 0, 0.6, 7], [4, 0, 0.6, 7], [0, -3.3, 8, 0.6], [0, 3.3, 8, 0.6]]) k.block(x + dx, 0.05, z + dz, w, 0.7, d, { stuff: "rust" });
      k.prop(["mould-door", "mould-bell", "mould-chair", "mould-key"][i % 4], x, 0.1, z, i % 2 ? PI : 0);
    }
    k.block(-20, 0, -14, 2.4, 15, 2.4, { stuff: "rust" });
    k.block(20, 0, -14, 2.4, 15, 2.4, { stuff: "rust" });
    k.block(0, 15, -14, 44, 1.6, 2, { stuff: "metal" });
    k.prop("ladle", -6, 7.6, -14, 0.5);
    k.crate(17, 0.05, 12, 2.4, 3);
    k.crate(-17.4, 0.05, 2, PI / 2, 2);
    k.terminal(3, 0.05, 1.4, 0, "moulds");
  },
  scrap: (k) => HEAPS[k.site.index % HEAPS.length](k),
  well(k) {
    k.block(0, -3, 0, 26, 3.02, 26, { stuff: "slab" });
    for (const s of [-1, 1]) {
      k.block(s * 12, 0, -4, 2.4, 11, 2.4, { stuff: "slab" });
      k.prop("gill", s * 14, -0.6, 8, s, 1.1);
      k.round(s * 14, -1, 8, 0.8, 8);
    }
    k.terminal(-6, 0, -9.6, PI, "well");
    k.crate(8, 0, -8, PI, 3);
    k.fixture("spring", 8.6, 0, 6);
  },
  choir(k) {
    // Tall stones around an empty floor. The wind goes through them in a chord.
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU, r = 20, tall = 9 + ((i * 5) % 7) * 1.5;
      if (i === 0) continue;
      k.block(sin(a) * r, -2, cos(a) * r, 2.2, tall + 2, 1.5, { yaw: a, stuff: i % 4 ? "concrete" : "dark" });
      if (i % 3 === 1) k.prop("gill", sin(a + 0.2) * 23, -0.4, cos(a + 0.2) * 23, a, 0.9);
    }
    k.block(0, -1.4, 0, 8, 1.55, 8, { stuff: "slab", yaw: PI / 4 });
    k.crate(-2.6, 0.15, -1.6, 0.8, 3);
    k.terminal(2.2, 0.15, -1.6, 0.2, "choir");
  },
  archive(k) {
    k.block(0, -5, 0, 40, 5.4, 36, { stuff: "slab" });
    // Shelves in rows, up to the knee in water, and a gallery above it.
    for (let j = 0; j < 4; j++) for (const s of [-1, 1]) {
      if (j === 2 && s > 0) {
        k.block(9.5, 0.2, -12 + j * 8, 14, 1.2, 4.6, { yaw: 0.12, stuff: "metal" });
        continue;
      }
      k.block(s * 9.5, 0.4, -12 + j * 8, 14, 4.4, 1.3, { stuff: "metal" });
      k.prop("shelf", s * 9.5, 0.4, -12 + j * 8 + 0.7, 0);
      k.prop("shelf", s * 9.5, 0.4, -12 + j * 8 - 0.7, PI);
    }
    wall(k, 0, 0.4, -17, 40, 10, 0, [[-3, 3, 3, 8]]);
    wall(k, -19.4, 0.4, -2, 30, 7, PI / 2, [[2, 6, 1.4, 4]]);
    k.block(0, 4.8, -14.6, 38, 0.3, 4, { stuff: "slab" });
    k.block(17, 0.4, -6.4, 2.4, 0.5, 12, { rise: 4.2, stuff: "metal", yaw: PI });
    k.crate(-15, 5.1, -14.6, 0.1, 3);
    k.crate(0, 0.4, 11, 0.4, 2);
    k.terminal(4, 5.1, -15, 0, "archive");
    k.fixture("lamp", 0, 4.4, -12);
  },
  nursery(k) {
    k.block(0, -4, 0, 36, 4.05, 34, { stuff: "slab" });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) {
      const x = -15.2 + i * 3.8, z = -12 + j * 7.4;
      if (i === 4) continue;
      const shut = j === 3 && (i === 3 || i === 5);
      k.prop(shut ? "pod" : "podopen", x, 0.05, z, j % 2 ? 0 : PI);
      k.hidden(x, 0.05, z, 1.4, 2.4, 1.1);
    }
    for (const s of [-1, 1]) {
      k.block(s * 17.4, 0, -4, 0.6, 6, 24, { stuff: "concrete" });
      k.prop("gill", s * 13, 0, 15.4, s, 1.25);
      k.round(s * 13, -1, 15.4, 0.9, 9);
    }
    k.crate(0, 0.05, -14, 0, 3);
    k.terminal(2.4, 0.05, 14, 0.2, "nursery");
  },
  mirror(k) {
    k.block(0, -1.4, 0, 5, 1.5, 5, { stuff: "slab", yaw: PI / 4 });
  },
  throne(k) {
    for (let i = 0; i < 9; i++) {
      const a = PI + (i - 4) * 0.42, r = 33;
      k.block(sin(a) * r, -3, cos(a) * r, 7, 13 + (i % 3) * 4, 3, { yaw: a, stuff: "slab" });
      if (i % 2) k.prop("gill", sin(a) * 27.5, -0.4, cos(a) * 27.5, a, 1.3);
      if (i % 2) k.round(sin(a) * 27.5, -1, cos(a) * 27.5, 0.95, 9);
    }
    k.prop("throne", 0, 0, -25, 0);
    k.hidden(0, 0, -26.4, 5.4, 9, 3.4);
    k.hidden(0, 0, 25, 2.6, 1.1, 1);
    k.fixture("altar", 0, 0, 25, 0, { rank: 3 });
    k.terminal(5, 0, 28.4, PI, "throne");
    k.asker(-7, 0, 30, 0.3 + PI, "deep");
  },
  hollow: (k) => DENS[k.site.index % DENS.length](k),
};
const HEAPS: ((k: Kit) => void)[] = [
  function gantry(k) {
    for (const s of [-1, 1]) k.block(s * 5.4, -3, 0, 1.4, 15, 1.4, { stuff: "rust" });
    k.block(0, 12, 0, 13, 1.2, 1.6, { stuff: "metal" });
    k.prop("ladle", 1, 5, 0, 0.7);
    k.crate(-2.4, 0, 2.6, 0.7, 2);
  },
  function pile(k) {
    for (let i = 0; i < 9; i++) k.block(k.dice.between(-5, 5), -0.8, k.dice.between(-5, 5), k.dice.between(1.4, 3.6), k.dice.between(1.2, 3), k.dice.between(1.4, 4), { yaw: k.dice.between(0, 3), stuff: i % 3 ? "rust" : "metal", roll: k.dice.between(-0.2, 0.2) });
    k.crate(0, 0, 7, PI, 2);
  },
  function kiln(k) {
    tower(k, 0, 0, 4.6, 9, 9, 0);
    k.crate(0, 0, -1.6, 0, 3);
  },
  function wagons(k) {
    for (let i = 0; i < 3; i++) {
      k.block(i * 0.4, 0.3, i * 5.2 - 5.2, 2.8, 1.9, 4.4, { stuff: "rust", yaw: i * 0.07 });
      k.block(i * 0.4, -0.3, i * 5.2 - 5.2, 2, 0.6, 3.6, { stuff: "dark", yaw: i * 0.07 });
    }
    k.crate(3.4, 0, 0, PI / 2, 1);
  },
  function shed(k) {
    flats(k, 0, 0, 0, 1, 0.3);
  },
];
const DENS: ((k: Kit) => void)[] = [
  function ring(k) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      k.prop("gill", sin(a) * 6.6, -0.4, cos(a) * 6.6, a, 0.55 + (i % 3) * 0.2);
      k.round(sin(a) * 6.6, -1, cos(a) * 6.6, 0.6, 5);
    }
    k.crate(0, 0, 0, 0.4, 2);
  },
  function head(k) {
    k.prop("colossus", 0, -1.6, 0, 0.6);
    k.round(0, -1, -0.8, 3.7, 5.4);
    k.prop("gill", 2, 4.2, -1, 0, 0.6);
    k.crate(-4.6, 0, 3, 0.5, 3);
  },
  function house(k) {
    // The same as upstairs, to the last window.
    flats(k, 0, 0, 0, 2, 0);
  },
  function drain(k) {
    k.prop("pipe", 0, -0.4, 0, 0.3);
    for (const s of [-1, 1]) k.hidden(s * 1.75, -0.4, 0, 0.3, 3.3, 9, 0.3);
    k.hidden(0, 2.8, 0, 3, 0.4, 9, 0.3);
    k.crate(0, 0, -2, 0.3, 2);
  },
];

type Note = ["stele" | "panel", number, number, number, number, PlateId, number?] | ["relic", number, number, number, number, TraceId];
const NOTES: Partial<Record<SiteId, Note[]>> = {
  redgate: [["stele", -6.6, 0, 9, 0.35, "embers"], ["relic", 10.6, 0, 2, -0.4, "gloves"]],
  quay: [["stele", 5, 0, -8.6, PI, "melt"], ["relic", -3.6, 0, 6, 0.4, "nameplates"]],
  crucible: [["stele", 10.8, 0, 27.6, -0.6 + PI, "pulse"]],
  mill: [["panel", 11, 0.6, -4, -PI / 2, "sheet", 2], ["relic", 6.6, 0.6, -20.4, 0.6, "pane"]],
  stacks: [["stele", -8.8, 0, 11, 0.2, "ovens"], ["relic", 21, 0, 3.4, 0, "early"]],
  chain: [["panel", 0, 1.2, 1.36, 0, "line", 0.42], ["relic", 9, 1.2, 0, 0.4, "refused"]],
  moulds: [["stele", -5, 0.05, -1, 0.5, "hollowed"], ["relic", 0.6, 0.05, -1.6, 1, "hands"], ["relic", 12.4, 0.1, -10, 0.3, "late"]],
  hollowgate: [["stele", -6.6, 0, 9, 0.35, "under"], ["relic", 9.6, 0, 3, 0.7, "earplugs"]],
  well: [["stele", 9.8, 0, 2, -PI / 2, "bottom"], ["relic", -9, 0, 4, 0.8, "rope"]],
  choir: [["stele", 0, 0, 20, PI, "chord"]],
  archive: [["stele", -2.6, 0.4, 15.6, 0.1, "drowned"], ["relic", 14.4, 5.1, -14, 0.3, "census"]],
  nursery: [["stele", 0, 0.05, 2.4, 0, "cribs"], ["relic", -3.8, 0.05, 12, 0.2, "bootees"]],
  mirror: [["stele", 0, 0.1, -2, 0, "mirror"], ["relic", 1.4, 0.1, 1.2, 0.4, "photo"]],
  throne: [["stele", 11, 0, 27, 2.7, "crown"], ["relic", 2.2, 0, -21.6, 0.2, "circlet"]],
};
export const BELOW_OF: Partial<Record<PlateId, string>> = {
  embers: "La Porte Rouge", melt: "Le Quai", pulse: "Le Creuset", sheet: "Le Laminoir", ovens: "Les Hauts-Fourneaux", line: "La Chaîne", hollowed: "Les Moules", under: "La Porte Creuse",
  bottom: "Le Puits", chord: "Le Chœur", drowned: "Les Archives", cribs: "La Pépinière", mirror: "Le Lac Miroir", crown: "Le Trône",
};
