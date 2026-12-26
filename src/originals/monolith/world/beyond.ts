// The sea with another sea above it, and the cold behind that. Laid after everything else,
// from their own dice, so that older worlds keep their places and their numbers.
import type { TraceId } from "../data/lore";
import type { PlateId } from "../data/signs";
import { portal, tower } from "./below";
import type { Kit, Site, SiteId } from "./kit";
import { Field, gateZ, HALLS, ICE, SASES, toPath, type Land, type Point, type Region } from "./land";
import { atan2, cos, Dice, hypot, max, min, PI, sin } from "./noise";
import { far, flats, wall } from "./ruins";

const TAU = PI * 2;
/** The surface of the sea that hangs over the other one. */
export const UPPER = 10;
/** The deck around the siphon: its hole, its edge, where the winches stand, where one can hide. */
export const DECK = { hole: 10.4, edge: 30, winch: 26.4, lee: 19.5 };
/** The frozen lake: how wide the fight is, and where the fires stand. */
export const RINK = { edge: 32, fire: 21.5, fires: 6 };

export function widen(land: Land) {
  const { sites, kit, seed } = land, dice = new Dice(seed ^ 0x6e2b), first = sites.length;
  const put = (id: SiteId, name: string, r: number, x: number, z: number, yaw: number, region: Region, major: boolean, level: number) => {
    const s: Site = { index: sites.length, id, name, x, z, yaw, r, level, region, major };
    sites.push(s);
    return s;
  };
  const lane = (a: Point, b: Point, bend: number): Point[] => {
    const dx = b.x - a.x, dz = b.z - a.z, l = hypot(dx, dz) || 1;
    return Array.from({ length: 13 }, (_, i) => {
      const t = i / 12, w = sin(t * PI) * bend + sin(t * PI * 3) * 4;
      return { x: a.x + dx * t - (dz / l) * w, z: a.z + dz * t + (dx / l) * w };
    });
  };
  const field = (paths: Point[][], hall: { x: number; z: number; r: number }) => new Field(hall.x, hall.z, hall.r + 16, 4, (x, z) => min(...paths.map((p) => toPath(p, x, z))));
  const scatter = (id: SiteId, n: number, region: Region, near: number, room: number, level: (x: number, z: number) => number) => {
    const hall = HALLS[region];
    for (let i = 0; i < n; i++) for (let k = 0; k < 90; k++) {
      const t = dice.between(0, TAU), d = dice.between(near, hall.r - room), x = hall.x + sin(t) * d, z = hall.z + cos(t) * d;
      if (sites.some((s) => s.region === region && far(s, { x, z }) < s.r + 28) || land.roads[region].at(x, z) < 12) continue;
      put(id, "", 12, x, z, dice.between(0, TAU), region, false, level(x, z));
      break;
    }
  };
  const flip = dice.roll() < 0.5 ? 1 : -1;
  put("seagate", "La Porte Basse", 14, 0, gateZ(3), 0, 3, true, SASES[3].top);
  // --- The sea ------------------------------------------------------------------------------------
  const O = HALLS[4], spin = dice.between(-0.2, 0.2);
  const at = (id: SiteId, name: string, r: number, t: number, d: number, level: number) => {
    const s = put(id, name, r, O.x + sin(t * flip + spin) * d, O.z + cos(t * flip + spin) * d, 0, 4, true, level);
    s.yaw = atan2(O.x - s.x, O.z - s.z);
    return s;
  };
  const jetty = put("jetty", "Le Débarcadère", 26, 0, SASES[3].to - 20, PI, 4, true, SASES[3].low), siphon = put("siphon", "Le Siphon", 34, O.x, O.z, 0, 4, true, O.water + 1.7);
  const beacon = at("beacon", "Le Phare", 24, 1.05, 206, O.water + 7), ferry = at("ferry", "Le Bac", 30, -1.1, 196, O.water + 0.7);
  at("drowned", "La Ville noyée", 46, 2.05, 208, O.water - 12.6);
  at("hang", "Les Suspendues", 26, -2.1, 190, O.water - 9);
  const tidegate = put("tidegate", "La Porte des Marées", 34, 0, gateZ(4), 0, 4, true, SASES[4].top);
  land.roads[4] = field([lane(jetty, siphon, 16 * flip), lane(siphon, tidegate, -18 * flip), lane(jetty, beacon, -22 * flip), lane(jetty, ferry, 22 * flip)], O);
  scatter("wreck", 9, 4, 84, 62, (x, z) => max(O.water - 7, land.height(x, z)));
  // --- The cold -----------------------------------------------------------------------------------
  const C = HALLS[5], lean = dice.between(-0.15, 0.15);
  const cold = (id: SiteId, name: string, r: number, t: number, d: number, level: number) => {
    const s = put(id, name, r, C.x + sin(t * flip + lean) * d, C.z + cos(t * flip + lean) * d, 0, 5, true, C.water + level);
    s.yaw = atan2(C.x - s.x, C.z - s.z);
    return s;
  };
  // Snow slides where nothing was built.
  land.slides = [0.62, -0.62, 1.72, -1.7, 2.72, -2.72].map((t) => t * flip + lean);
  const halt = put("halt", "La Halte", 24, 0, SASES[4].to - 20, PI, 5, true, SASES[4].low), zero = put("zero", "Le Lac Zéro", 34, C.x, C.z, 0, 5, true, C.water + ICE);
  const racks = cold("racks", "Les Armoires", 36, 1.18, 186, 9), pumps = cold("pumps", "Les Compresseurs", 32, -1.16, 182, 8), days = cold("days", "La Réserve", 32, 2.22, 196, 10), orchard = cold("orchard", "Le Verger", 30, -2.2, 192, 9);
  const last = put("lastgate", "La Dernière Porte", 26, 0, C.z - C.r + 34, 0, 5, true, C.water + 14);
  land.roads[5] = field([lane(halt, zero, 14 * flip), lane(halt, racks, -20 * flip), lane(halt, pumps, 20 * flip), lane(racks, days, 14), lane(pumps, orchard, -14), lane(days, last, 12 * flip), lane(orchard, last, -12 * flip), lane(zero, last, 16 * flip)], C);
  scatter("drift", 9, 5, 112, 78, (x, z) => land.height(x, z));
  for (const s of sites.slice(first)) {
    kit.open(s, seed ^ 0x41af);
    BUILD[s.id]?.(kit, land);
    (NOTES[s.id] ?? []).forEach((n) => (n[0] === "relic" ? kit.relic(n[1], n[2], n[3], n[4], n[5]) : n[0] === "stele" ? kit.stele(n[1], n[2], n[3], n[4], n[5]) : kit.panel(n[1], n[2], n[3], n[4], n[5], n[6])));
  }
}
/** Two metres of air at the bottom of the sea. */
function bell(k: Kit, x: number, y: number, z: number) {
  k.fixture("bell", x, y, z);
  for (const a of [0, 1, 2, 3]) k.round(x + sin(a * 1.571 + 0.785) * 1.25, y, z + cos(a * 1.571 + 0.785) * 1.25, 0.12, 2.6);
  k.round(x, y + 2.5, z, 1.5, 1.1);
}
/** An island that forgot to fall: grass above, roots below. Its top is at `y`. */
function isle(k: Kit, n: number, x: number, y: number, z: number, r: number) {
  k.prop(`isle-${n}`, x, y, z, 0, r / 10);
  k.round(x, y - r * 0.32, z, r * 0.97, r * 0.32);
  k.round(x, y - r * 0.8, z, r * 0.62, r * 0.5);
}
const BUILD: Partial<Record<SiteId, (k: Kit, land: Land) => void>> = {
  seagate: (k) => portal(k, 3, "seagate", "slab"),
  tidegate: (k) => portal(k, 4, "tidegate", "concrete"),
  jetty(k) {
    k.block(0, -9, 0, 30, 9.02, 26, { stuff: "slab" });
    // A pier that goes on a little longer than it should.
    k.block(0, -0.7, 27, 7, 0.72, 30, { stuff: "slab" });
    k.block(0, -1.9, 47, 5, 0.6, 12, { stuff: "concrete", rise: 0 });
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) k.block(s * 2.7, -16, 16 + i * 8.4, 0.9, 15.4, 0.9, { stuff: "concrete" });
    for (const s of [-1, 1]) {
      k.block(s * 12, 0, -6, 2, 9, 2, { stuff: "concrete" });
      k.block(s * 12, 0, 6, 2, 9, 2, { stuff: "concrete" });
      k.prop("lamppost", s * 3, 0.02, 20, s > 0 ? -PI / 2 : PI / 2);
      k.round(s * 3, 0, 20, 0.18, 5);
      k.prop("bollard", s * 2.9, 0.02, 34);
    }
    k.block(0, 9, 0, 28, 0.5, 16, { stuff: "slab" });
    for (let i = 0; i < 3; i++) {
      k.prop("bench-long", -7, 0.02, -4 + i * 3.4, PI / 2);
      k.hidden(-7, 0, -4 + i * 3.4, 0.6, 0.5, 2, 0);
    }
    k.crate(9.4, 0.02, -6, -PI / 2, 5);
    k.crate(9.4, 0.02, 3, -PI / 2, 4);
    k.terminal(4.6, 0.02, -9.4, PI, "jetty");
    k.fixture("spring", -11, 0.02, 9);
    k.fixture("lamp", 0, 8.6, 0);
  },
  siphon(k) {
    // The rim of the hole, and the rim of the deck: water below both.
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU, inner = DECK.hole + 1.1, outer = DECK.edge + 0.9;
      k.block(sin(a) * inner, -8, cos(a) * inner, inner * 0.404, 8.24, 2.4, { yaw: a, stuff: i % 4 ? "slab" : "metal" });
      k.block(sin(a) * outer, -14, cos(a) * outer, outer * 0.402, 14.16, 2.6, { yaw: a, stuff: "slab" });
    }
    // Four crosses to stand behind when the sea comes over, each with a mast.
    for (let i = 0; i < 4; i++) {
      const a = PI / 4 + (i * PI) / 2, x = sin(a) * DECK.lee, z = cos(a) * DECK.lee;
      for (const b of [0, PI / 2]) k.block(x, -0.4, z, 5.4, 3.6, 0.8, { yaw: a + b, stuff: "concrete" });
      k.round(x, 0, z, 0.7, 22);
      k.prop("mast", x, 0, z, a);
    }
    for (const s of [-1, 1]) {
      k.hidden(s * DECK.winch, 0, 0, 2.4, 1.4, 2);
      k.fixture("winch", s * DECK.winch, 0, 0, s > 0 ? -PI / 2 : PI / 2, { rank: s > 0 ? 1 : 0 });
    }
    k.hidden(0, 0, 25.4, 2.6, 1.1, 1);
    k.fixture("altar", 0, 0, 25.4, 0, { rank: 4 });
    k.terminal(-4.8, 0, 27.4, PI, "siphon");
    k.asker(7.6, 0, 28.2, -0.3 + PI, "sea");
  },
  beacon(k) {
    // Stairs around a tower, and the lamp that has been waiting for an answer.
    tower(k, 0, 0, 5, 27, 10, 0);
    let y = 0;
    for (let i = 0; i < 15; i++) {
      const m = 0.5 + ((i + 0.5) / 11) * TAU, R = 6.9;
      k.block(sin(m) * R, y - 0.3, cos(m) * R, 4.3, 0.36, 2.3, { yaw: m + PI, stuff: "slab", ghost: true });
      k.hidden(sin(m) * R, y - 0.4, cos(m) * R, 2.3, 0.46, 4.5, m + PI / 2, 1.8);
      y += 1.8;
    }
    k.block(0, 26.8, 0, 14.6, 0.5, 14.6, { stuff: "slab", yaw: 0.3 });
    k.prop("beacon-lamp", 0, 27.3, 0);
    k.round(0, 27.3, 0, 1.7, 5);
    k.crate(-4.6, 27.3, -2.4, 1.2, 5);
    k.terminal(4.6, 27.3, 1, -1.8, "beacon");
    flats(k, -14, 8, 0.7, 1, 0.1);
    k.fixture("spring", 11, 0, 9);
  },
  ferry(k) {
    // A ship on a sandbank, bow towards the middle of the sea.
    const rust = { stuff: "rust" as const }, metal = { stuff: "metal" as const };
    k.block(0, -3, -3, 13, 6, 40, rust);
    for (const s of [-1, 1]) {
      k.block(s * 3.9, -3, 21.2, 7.4, 6.6, 13, { ...rust, yaw: -s * 0.52 });
      k.block(s * 6.4, 3, -4, 0.3, 1.1, 36, metal);
    }
    k.block(0, 3, -13, 11, 6.4, 15, rust);
    k.block(0, 9.4, -10, 9, 3.4, 7, { stuff: "concrete" });
    k.block(0, 9.7, -10, 9.2, 1.6, 7.2, { stuff: "glass", ghost: true });
    k.block(0, 12.8, -10, 11, 0.3, 9, metal);
    k.block(-2.2, 9.4, -17.6, 2.6, 7, 3, { ...rust, roll: 0.05 });
    k.block(2.2, 9.4, -17.6, 2.6, 7, 3, { ...rust, roll: -0.03 });
    // Up from the sand, then up again.
    k.block(8.4, -0.6, 4, 3, 0.6, 9, { rise: 3.6, stuff: "slab", yaw: 0 });
    k.block(4.4, 3, -3, 1.8, 0.5, 6, { rise: 5.9, stuff: "metal", yaw: PI });
    for (let i = 0; i < 3; i++) {
      k.prop("lifeboat", -5.2, 3, 2 + i * 5.4, PI / 2 + 0.04 * i);
      k.hidden(-5.2, 3, 2 + i * 5.4, 1.5, 1, 4);
    }
    k.crate(3.6, 9.4, -15.6, PI, 5);
    k.crate(3.4, 3, 14, 2.6, 4);
    k.terminal(-3, 3, -4.4, 0, "ferry");
    k.fixture("lamp", 0, 8.8, -4);
  },
  drowned(k) {
    // Streets twelve metres down. The roofs are islands now.
    const put: [number, number, number, number, number][] = [[-22, -14, 0.1, 4, 0], [-24, 12, 1.6, 3, 0.2], [2, -24, -0.1, 4, 0.1], [24, -14, 1.5, 3, 0.15], [23, 14, 0.05, 4, 0.05]];
    for (const [x, z, yaw, n, broken] of put) flats(k, x, z, yaw, n, broken);
    // A bell tower, taller than all of it.
    for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) k.block(x, -1, z + 14, 1.4, 21, 1.4, { stuff: "concrete" });
    k.block(0, 12.9, 14, 8.4, 0.6, 8.4, { stuff: "slab" });
    k.block(0, 19.6, 14, 8.6, 0.8, 8.6, { stuff: "slab" });
    k.prop("bigbell", 0, 19.4, 14);
    for (let i = 0; i < 5; i++) {
      k.prop("lamppost", -10 + i * 5.4, 0, -6 + (i % 2) * 11, i);
      k.round(-10 + i * 5.4, 0, -6 + (i % 2) * 11, 0.18, 5);
    }
    bell(k, 0, 0, -8);
    bell(k, 13, 0, 24);
    bell(k, -12, 0, 0);
    k.crate(0, 0, 13, 0.2, 5);
    k.crate(-24, 0, 1, 1.4, 5);
    k.crate(2.4, 13.5, 16, PI, 4);
    k.terminal(-2.4, 13.5, 12, 0.4, "drowned");
  },
  hang(k, land) {
    // Three islands in the air, and the water that goes up to them.
    const y0 = 9, col = (x: number, z: number, r: number, from: number, up: number, tx: number, tz: number) => {
      const p = k.at(x, z), t = k.at(tx, tz);
      land.columns.push({ ...p, r, y0: k.site.level + from, y1: k.site.level + up, to: t });
    };
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + 0.2;
      k.block(sin(a) * 9, -3, cos(a) * 9, 2.6, 8 + ((i * 3) % 4) * 2.4, 1.8, { yaw: a, stuff: i % 2 ? "concrete" : "slab" });
    }
    isle(k, 1, 19, 36 + y0, 0, 15.5);
    isle(k, 2, 16.5, 61 + y0, 24, 12.5);
    isle(k, 3, -4.5, 88 + y0, 22, 11.5);
    col(0, 0, 3, 0, 38 + y0, 8, 0);
    col(25, 10, 2.2, 35 + y0, 63 + y0, 19, 19);
    col(10.6, 28, 2.2, 60 + y0, 90 + y0, 1, 25);
    // Under the other sea, a room somebody hung there to look at it.
    col(-9, 16, 2, 87 + y0, 113 + y0, -14, 12);
    k.block(-16, 111.4 + y0, 10, 9, 0.5, 9, { stuff: "metal" });
    for (const [x, z] of [[-20, 6], [-12, 6], [-20, 14]]) k.block(x, 111.9 + y0, z, 0.24, 5.2, 0.24, { stuff: "metal" });
    k.block(-20.3, 111.9 + y0, 10, 0.12, 2.6, 8.4, { stuff: "glass" });
    k.terminal(-16.4, 111.9 + y0, 6.6, 0, "cabin");
    flats(k, 23, -5, 0.5, 1, 0.2);
    k.crate(11.4, 36 + y0, -7, 0.6, 4);
    k.crate(21.6, 61 + y0, 29.6, -2.4, 5);
    k.crate(-10, 88 + y0, 27, 2.2, 5);
    k.terminal(20.4, 61 + y0, 17.4, 0.3, "hang");
    k.fixture("spring", 14, 36 + y0, 9.4);
  },
  wreck: (k) => WRECKS[k.site.index % WRECKS.length](k),
  halt(k) {
    k.block(0, -4, 0, 28, 4.02, 24, { stuff: "slab" });
    for (const s of [-1, 1]) for (const z of [-6, 1, 8]) k.block(s * 9, 0, z, 0.8, 5.4, 0.8, { stuff: "metal" });
    k.block(0, 5.4, 1, 21, 0.5, 18, { stuff: "slab" });
    k.block(-9.4, 0, 1, 0.3, 3.4, 14, { stuff: "glass" });
    for (let i = 0; i < 2; i++) {
      k.prop("bench-long", -7.6, 0.02, -2 + i * 5, PI / 2);
      k.hidden(-7.6, 0, -2 + i * 5, 0.6, 0.5, 2);
    }
    k.prop("icicles", 0, 5.42, 10, 0, 1);
    k.prop("icicles", -5.6, 5.42, 10, 0.02, 0.8);
    k.prop("icicles", 6, 5.42, 10, -0.03, 1.1);
    k.crate(7.4, 0.02, -7, PI, 5);
    k.terminal(4, 0.02, -9.4, PI, "halt");
    k.fixture("lamp", 0, 5, 1);
    k.fixture("brazier", 3.6, 0.02, 4, 0, { rank: 9 });
    k.round(3.6, 0, 4, 0.55, 0.9);
  },
  zero(k) {
    for (let i = 0; i < RINK.fires; i++) {
      const a = (i / RINK.fires) * TAU + PI / 6, x = sin(a) * RINK.fire, z = cos(a) * RINK.fire;
      k.fixture("brazier", x, 0, z, a, { rank: i });
      k.round(x, -1, z, 0.55, 1.9);
    }
    // What the ice pushed up around the place, a long time ago.
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + 0.22;
      if (i % 7 === 0) continue;
      k.prop("icespire", sin(a) * 36, -0.3, cos(a) * 36, a * 3, 0.75 + ((i * 5) % 4) * 0.22);
      k.round(sin(a) * 36, -1, cos(a) * 36, 1.7, 6);
    }
    k.hidden(0, 0, 27.6, 2.6, 1.1, 1);
    k.fixture("altar", 0, 0, 27.6, 0, { rank: 5 });
    k.terminal(-4.8, 0, 30, PI, "zero");
    k.asker(7.6, 0, 31, -0.3 + PI, "cold");
  },
  racks(k) {
    // One cabinet each, and a small light in every one.
    k.block(0, -5, 0, 52, 5.04, 40, { stuff: "slab" });
    k.block(0, -0.6, 21.4, 8, 0.64, 4, { yaw: PI, rise: 0, stuff: "slab" });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) {
      const x = -20 + i * 5, z = -13 + j * 8;
      if (i === 4 || (j === 2 && i === 6)) continue;
      k.prop("rack", x, 0.04, z, j % 2 ? PI : 0);
      k.hidden(x, 0, z, 4.4, 4.3, 1.3);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.block(s * 25, 0, -16 + i * 8, 1.4, 11, 1.4, { stuff: "concrete" });
    for (const s of [-1, 1]) k.block(s * 25, 11, 0, 2, 1.2, 40, { stuff: "slab" });
    for (let i = 0; i < 5; i++) if (i !== 2) k.block(0, 11.6, -16 + i * 8, 50, 0.9, 1.2, { stuff: "metal" });
    wall(k, 0, 0, -19.4, 50, 11, 0, [[-24, -20, 4, 8], [10, 16, 5, 9]]);
    k.crate(0, 0.04, -16.6, 0, 5);
    k.crate(10, 0.04, 3, 1.3, 4);
    k.terminal(2.8, 0.04, -7, 0, "racks");
    k.fixture("lamp", 0, 10, -8);
    k.fixture("lamp", 0, 10, 8);
  },
  pumps(k) {
    k.block(0, -5, 0, 50, 5.04, 32, { stuff: "slab" });
    for (let i = 0; i < 3; i++) {
      const x = -16 + i * 16;
      k.prop("compressor", x, 0.04, -4, 0);
      k.hidden(x, 0, -4, 7.4, 6.4, 11);
      k.prop("compfan", x, 5.6, 1.9, 0);
      // Everything they breathe out goes up, and none of it comes back.
      k.block(x, 6.6, -7, 1.8, 13, 1.8, { stuff: i === 1 ? "rust" : "metal" });
      k.block(x, 19.6, -7, 3, 0.7, 3, { stuff: "metal", ghost: true });
    }
    k.block(0, 14, -7, 34, 1.2, 1.2, { stuff: "metal" });
    for (const s of [-1, 1]) k.block(s * 24.4, 0, 0, 0.6, 5, 30, { stuff: "concrete" });
    k.crate(-8, 0.04, 9, 2.8, 5);
    k.crate(20.6, 0.04, 6, -1.2, 4);
    k.terminal(8, 0.04, 4.4, 0, "pumps");
    k.fixture("brazier", 0, 0.04, 9.4, 0, { rank: 9 });
    k.round(0, 0, 9.4, 0.55, 0.9);
    k.fixture("lamp", -8, 7, 4);
  },
  days(k) {
    k.block(0, -5, 0, 46, 5.04, 40, { stuff: "slab" });
    // Shelves of days, each in its block of ice, with a gallery to read the high ones.
    for (let j = 0; j < 4; j++) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const x = s * (6 + i * 6), z = -12 + j * 8;
      if (j === 1 && s > 0 && i === 1) continue;
      k.prop(`day-${(i + j * 2 + (s > 0 ? 1 : 0)) % 3}`, x, 0.04, z, j % 2 ? PI : 0);
      k.hidden(x, 0, z, 4.6, 3.1, 1.5);
    }
    for (const s of [-1, 1]) wall(k, s * 22.6, 0, 0, 38, 8, PI / 2, [[-14, -10, 3, 6], [4, 12, 3, 6]]);
    wall(k, 0, 0, -19.4, 45, 8, 0, []);
    k.block(0, 8, -10, 46, 0.6, 20, { stuff: "slab" });
    for (let i = 0; i < 3; i++) k.prop("icicles", -12 + i * 12, 7.98, 0.2, 0, 1 + (i % 2) * 0.3);
    k.crate(0, 0.04, -16.4, 0, 5);
    k.crate(-19.4, 0.04, 12, 1.4, 4);
    k.terminal(2.8, 0.04, 2.4, 0, "days");
    k.fixture("lamp", 0, 7.4, -9);
  },
  orchard(k) {
    // Rows of trees under a roof of glass that kept nothing out.
    k.block(0, -5, 0, 34, 5.02, 38, { stuff: "slab" });
    for (let j = 0; j < 4; j++) for (const s of [-1, 1]) {
      const z = -13.5 + j * 9;
      k.block(s * 8.4, 0, z, 9.6, 0.5, 4.6, { stuff: "concrete" });
      k.prop("icetree", s * 6.4, 0.5, z, j * 1.7 + s, 0.95 + (j % 2) * 0.15);
      k.prop("icetree", s * 11, 0.5, z + 0.4, j * 2.3 - s, 0.85 + ((j + 1) % 2) * 0.2);
      k.round(s * 6.4, 0, z, 0.3, 4);
      k.round(s * 11, 0, z + 0.4, 0.3, 4);
    }
    for (let i = 0; i < 5; i++) {
      const z = -18 + i * 9;
      for (const s of [-1, 1]) k.block(s * 16.6, 0, z, 0.5, 7.6, 0.5, { stuff: "metal" });
      k.block(0, 7.6, z, 34, 0.4, 0.5, { stuff: "metal" });
      if (i < 4 && i !== 2) for (const s of [-1, 1]) k.block(s * 8.4, 7.9, z + 4.5, 16, 0.1, 8.6, { stuff: "glass", roll: -s * 0.05, ghost: true });
    }
    k.crate(0, 0.02, -16, 0, 5);
    k.terminal(2.6, 0.02, 16.8, 0.2, "orchard");
    k.fixture("lamp", 0, 7, -4);
  },
  lastgate(k) {
    // The way on. It is not locked. It is only not on this side that it opens.
    k.block(0, -5, 0, 40, 5.02, 24, { stuff: "slab" });
    for (const s of [-1, 1]) {
      k.block(s * 17, -5, -14, 12, 48, 10, { stuff: "slab" });
      k.block(s * 12.4, -5, -8, 3, 34, 3, { stuff: "concrete" });
      k.prop("lamppost", s * 9, 0.02, 6, s > 0 ? -PI / 2 : PI / 2);
      k.round(s * 9, 0, 6, 0.18, 5);
    }
    k.block(0, 26, -14, 30, 18, 10, { stuff: "slab" });
    k.prop("lastdoor", 0, 0.02, -11, 0);
    k.hidden(0, 0, -12, 24, 27, 2);
    k.fixture("knock", 0, 0.02, -10.2, 0);
    k.terminal(6.6, 0.02, -7.4, 0, "lastgate");
    k.crate(-8.4, 0.02, -4, 0.7, 5);
  },
  drift: (k) => DRIFTS[k.site.index % DRIFTS.length](k),
};
const WRECKS: ((k: Kit) => void)[] = [
  function boat(k) {
    k.prop("hulk", 0, -0.3, 0, 0.4);
    k.hidden(0, -1, 0, 3.4, 2.6, 9, 0.4);
    k.crate(3.6, 0, 1, 0.7, 4);
    bell(k, -5, 0, 3);
  },
  function boxes(k) {
    for (let i = 0; i < 5; i++) k.block((i % 3) * 3.4 - 3.4, i > 2 ? 2.5 : 0, i > 2 ? 0.8 : 0, 2.6, 2.6, 6.2, { stuff: i % 2 ? "rust" : "metal", yaw: k.dice.between(-0.2, 0.2) });
    k.block(6, 0, 3, 2.6, 2.6, 6.2, { stuff: "rust", yaw: 1.2 });
    k.crate(0, 5.1, 0.6, 0.2, 5);
  },
  function pylon(k) {
    for (const [x, z] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) k.block(x, -3, z, 0.7, 20, 0.7, { stuff: "rust" });
    for (const y of [3.6, 9, 14.4]) k.block(0, y, 0, 6, 0.4, 6, { stuff: "metal" });
    for (const y of [0, 5.4]) k.block(1.4, y - 0.2, 0, 1.4, 0.4, 5, { rise: y ? 9 - y - 0.4 : 3.8, stuff: "metal", yaw: y ? PI : 0 });
    k.crate(-1.2, 9.4, -1, 0.3, 4);
  },
  function arch(k) {
    for (const s of [-1, 1]) k.block(s * 7, -6, 0, 3, 13, 6, { stuff: "slab" });
    k.block(0, 7, 0, 19, 1.4, 7, { stuff: "slab" });
    k.block(11, 5.4, 0, 6, 1.2, 6.6, { stuff: "slab", roll: -0.24 });
    bell(k, 0, 0, 0);
    k.crate(2.6, 0, 1.6, 1, 5);
  },
  function buoys(k) {
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7;
      k.prop("buoy", sin(a) * 6, HALLS[4].water - k.site.level - 0.5, cos(a) * 6, a);
      k.round(sin(a) * 6, HALLS[4].water - k.site.level - 1.4, cos(a) * 6, 0.9, 2);
    }
    k.crate(0, 0, 0, 0.5, 4);
  },
];
const DRIFTS: ((k: Kit) => void)[] = [
  function hut(k) {
    flats(k, 0, 0, 0, 1, 0);
    k.fixture("brazier", 0, 0.02, 1, 0, { rank: 9 });
    k.round(0, 0, 1, 0.5, 0.9);
  },
  function dish(k) {
    k.prop("dish", 0, -0.6, 0, 0.6, 1.3);
    k.round(0, -1, 0, 1.3, 3);
    k.crate(3.4, 0, 2, 0.8, 4);
  },
  function camp(k) {
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + 0.5;
      k.prop("tent", sin(a) * 5, 0, cos(a) * 5, a + PI);
      k.hidden(sin(a) * 5.6, 0, cos(a) * 5.6, 2, 1.5, 1.4, a);
    }
    k.fixture("brazier", 0, 0, 0, 0, { rank: 9 });
    k.round(0, 0, 0, 0.5, 0.9);
    k.crate(6, 0, -3, -0.7, 4);
  },
  function wagons(k) {
    for (let i = 0; i < 3; i++) {
      k.block(i * 0.5, 0.2, i * 7 - 7, 3, 2.9, 6.2, { stuff: i === 1 ? "metal" : "rust", yaw: i * 0.05 });
      k.prop("icicles", i * 0.5 + 1.5, 3, i * 7 - 7, PI / 2, 0.7);
    }
    k.crate(3.2, 0, 1, PI / 2, 5);
  },
  function spires(k) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      k.prop("icespire", sin(a) * 6, -0.6, cos(a) * 6, a * 2, 0.7 + (i % 3) * 0.24);
      k.round(sin(a) * 6, -1, cos(a) * 6, 1.4, 6);
    }
    k.crate(0, 0, 0, 0.4, 5);
  },
];

type Note = ["stele" | "panel", number, number, number, number, PlateId, number?] | ["relic", number, number, number, number, TraceId];
const NOTES: Partial<Record<SiteId, Note[]>> = {
  seagate: [["stele", -6.6, 0, 9, 0.35, "basin"]],
  jetty: [["stele", 6.4, 0.02, 7.6, PI + 0.3, "landing"], ["relic", -6.4, 0.5, -3.2, 0.4, "tickets"]],
  siphon: [["stele", 11, 0, 25.4, -0.5 + PI, "hole"], ["relic", -13.4, 0, 0.6, 0.4, "anchor"]],
  beacon: [["stele", 9.4, 0, -6, -1.4, "answer"], ["relic", -13, 0.02, 7, 0.4, "logbook"]],
  ferry: [["panel", 0, 3, -5.44, 0, "crossing", 1.9], ["relic", 3, 3, 6, 0.5, "lists"]],
  drowned: [["stele", 7.4, 0, 4, 0.3, "streets"], ["relic", -6.4, 0, 6.6, 0.8, "letters"], ["relic", 12.6, 0, -9, 0.3, "helmet"]],
  hang: [["stele", 27, 45.02, -9.6, -0.8, "both"], ["relic", -4.4, 97, 27.4, 0.3, "nest"]],
  tidegate: [["stele", -6.6, 0, 9, 0.35, "tide"], ["relic", 9.8, 0, 3, 0.6, "oar"]],
  halt: [["stele", 9.4, 0.02, 3.4, -PI / 2, "snowed"], ["relic", -7.5, 0.5, 3, 0.4, "mittens"]],
  racks: [["stele", -9.6, 0.04, 17.4, 0.2, "cabinets"], ["relic", -10, 0.04, -9.8, 0.4, "breath"]],
  pumps: [["stele", -14, 0.04, 10.6, 0.3, "engine"], ["relic", 14.6, 0.04, 9.6, 0.4, "invoice"]],
  days: [["stele", 5.6, 0.04, 16.6, -0.2, "stock"], ["relic", 13, 0.04, -4, 0.8, "saturday"]],
  orchard: [["stele", -4.6, 0.02, 17, 0.2, "bloomed"], ["relic", 0.4, 0.02, -4.6, 0.8, "apple"]],
  zero: [["stele", 11.4, 0, 29, -0.4 + PI, "zero"], ["relic", -10, 0, 27, 0.6, "skates"]],
  lastgate: [["stele", -6.8, 0.02, -7, 0.2, "last"], ["relic", 1.6, 0.02, -9, 0.1, "doormat"]],
};
export const BEYOND_OF: Partial<Record<PlateId, string>> = {
  basin: "La Porte Basse", landing: "Le Débarcadère", hole: "Le Siphon", answer: "Le Phare", crossing: "Le Bac", streets: "La Ville noyée", both: "Les Suspendues", tide: "La Porte des Marées",
  snowed: "La Halte", cabinets: "Les Armoires", engine: "Les Compresseurs", stock: "La Réserve", bloomed: "Le Verger", zero: "Le Lac Zéro", last: "La Dernière Porte",
};
