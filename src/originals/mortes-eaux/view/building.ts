// Turns a plan into meshes: one per room, walls and furniture together.
import * as THREE from "three";
import { CEILING, DOOR, floorAt, LOW, Rng, roofless, T, tileAt, type Hotel, type PlaceId, type Room } from "../hotel";
import { LAMPS, LAYERS, type Layer } from "./matter";
import { Mesher, type Library } from "./models";
import { outdoors, type Moving, type Sign } from "./outdoors";

export interface Light {
  x: number;
  y: number;
  z: number;
  zone: number;
  /** Index in the shader's lamp table, 0 when it has no visible bulb. */
  lamp: number;
  kind: "sconce" | "chandelier" | "exit" | "breaker" | "boiler" | "tube" | "steady";
  color: THREE.Color;
  power: number;
  reach: number;
  /** Works without the generator. */
  alive: boolean;
  seed: number;
}
export interface Building {
  rooms: THREE.BufferGeometry[];
  outside: THREE.BufferGeometry;
  /** Wheels, buoys: whatever turns out there. */
  moving: Moving[];
  signs: Sign[];
  /** What people left on the walls, by room. */
  marks: THREE.BufferGeometry[];
  lights: Light[];
  /** Lamp index of the windows' sky. */
  sky: number;
}
interface Style {
  wall: Layer;
  low: Layer;
  /** Height of the lower part. */
  dado: number;
  floor: Layer;
  /** Plaster and paper by default. */
  top?: Layer;
  beam?: Layer;
  panels?: boolean;
  tone?: [number, number, number];
  /** Steel frames of a hull, or the festoons of a tent. */
  dress?: "ribs" | "festoon";
  /** No wooden cornice. */
  plain?: boolean;
}
export const zoneOf = (room: Room) => (room.kind === "corridor" ? 1 : room.id + 2);
const layer = (name: Layer) => LAYERS.indexOf(name) + 1;
const ramp = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const HULL: Style = { wall: "steel", low: "steel", dado: 0, floor: "deck", top: "steel", beam: "steel", dress: "ribs", plain: true };
const CLEAN: Style = { wall: "plaster", low: "ward", dado: 1.5, floor: "lino", tone: [205, 222, 205] };
const TENT: Style = { wall: "canvas", low: "canvas", dado: 0, floor: "planks", top: "canvas", beam: "wood", dress: "festoon", plain: true };
const ELSEWHERE: Record<Exclude<PlaceId, "hotel">, (room: Room) => Style | null> = {
  liner: (room) => {
    switch (room.kind) {
      case "corridor": return room.floor === LOW ? HULL : { wall: "wood", low: "wood", dado: 0.95, floor: "carpet", panels: true, top: "steel", beam: "steel" };
      case "lobby": return { wall: "wood", low: "wood", dado: 0.95, floor: "tiles", panels: true, top: "steel" };
      case "cabin": return { wall: "wallC", low: "wood", dado: 0.95, floor: "carpet", panels: room.w * room.h > 4, top: "steel" };
      case "mess": case "bridge": return { wall: "wood", low: "wood", dado: 0.95, floor: "parquet", panels: true, top: "steel" };
      case "galley": case "bathroom": case "laundry": return { wall: "steel", low: "ward", dado: 1.5, floor: "tiles", top: "steel", plain: true };
      case "ballroom": return null;
      default: return HULL;
    }
  },
  clinic: (room) => {
    switch (room.kind) {
      case "corridor": case "lobby": case "ward": return room.kind === "ward" ? { ...CLEAN, dado: 1.2, tone: [214, 220, 200] } : CLEAN;
      case "theatre": case "morgue": case "hydro": return { wall: "ward", low: "ward", dado: 0, floor: room.kind === "theatre" ? "tiles" : "ward", tone: [235, 245, 238] };
      case "shock": return { wall: "ward", low: "ward", dado: 0, floor: "lino", tone: [225, 215, 170] };
      case "pharmacy": case "kitchen": return { ...CLEAN, floor: "tiles" };
      case "office": return { wall: "wallC", low: "wood", dado: 0.95, floor: "parquet", panels: true };
      case "court": return { wall: "stone", low: "stone", dado: 0, floor: "sand", plain: true };
      default: return null;
    }
  },
  fair: (room) => {
    switch (room.kind) {
      case "corridor": case "midway": case "lobby": return TENT;
      case "waxworks": return { wall: "wallB", low: "wood", dado: 0.95, floor: "carpet", panels: true };
      case "mirrors": return { wall: "wallB", low: "wood", dado: 0.95, floor: "tiles", plain: true, tone: [120, 130, 140] };
      case "train": return { wall: "plaster", low: "plaster", dado: 0, floor: "planks", tone: [92, 78, 96], plain: true };
      case "dressing": return { wall: "wallA", low: "wood", dado: 0.95, floor: "planks", panels: true };
      case "backstage": return { wall: "wood", low: "wood", dado: 0, floor: "planks", plain: true, top: "canvas" };
      default: return null;
    }
  },
};
export function styleOf(room: Room, place: PlaceId): Style {
  const other = place !== "hotel" && ELSEWHERE[place](room);
  if (other) return other;
  const papers: Layer[] = ["wallA", "wallB", "wallC"], own = papers[(room.id * 7 + room.c) % 3];
  switch (room.kind) {
    case "corridor": return { wall: room.floor === LOW ? "wallB" : "wallA", low: "wood", dado: 0.95, floor: "carpet", panels: true };
    case "lobby": return { wall: "wallC", low: "wood", dado: 0.95, floor: "tiles", panels: true };
    case "bathroom": case "kitchen": case "laundry": return { wall: "plaster", low: "tiles", dado: 1.5, floor: "tiles" };
    case "spa": return { wall: "plaster", low: "tiles", dado: 1.9, floor: "tiles", tone: [215, 240, 235] };
    case "boiler": case "storage": return { wall: "plaster", low: "plaster", dado: 0, floor: "planks", tone: [170, 165, 150] };
    case "library": return { wall: "wood", low: "wood", dado: 0.95, floor: "parquet", panels: true };
    case "ballroom": return { wall: "wallB", low: "wood", dado: 0.95, floor: "parquet", panels: true };
    default: return { wall: own, low: "wood", dado: 0.95, floor: "parquet", panels: room.w * room.h > 4 };
  }
}
/** Dirty linen shows more: how often somebody wrote on the walls. */
const MARKS: Record<PlaceId, number> = { hotel: 0.09, liner: 0.1, clinic: 0.17, fair: 0.09 };

export function buildRooms(h: Hotel, library: Library): Building {
  const rng = new Rng(h.seed ^ 0x77), lights: Light[] = [], tall = h.walls.filter((w) => w.tall);
  const grid = new Map<number, typeof tall>();
  for (const w of tall) for (let c = Math.floor(w.x0 / T); c <= Math.floor(w.x1 / T); c++) for (let r = Math.floor(w.z0 / T); r <= Math.floor(w.z1 / T); r++) {
    const k = (r + 99) * 999 + c;
    grid.set(k, [...(grid.get(k) ?? []), w]);
  }
  /** Distance to the closest wall, capped at `cap`. */
  const clear = (x: number, z: number, cap: number) => {
    let d = cap;
    for (const w of grid.get((Math.floor(z / T) + 99) * 999 + Math.floor(x / T)) ?? []) {
      const dx = x - Math.max(w.x0, Math.min(w.x1, x)), dz = z - Math.max(w.z0, Math.min(w.z1, z));
      d = Math.min(d, Math.hypot(dx, dz));
    }
    return d;
  };
  const at = (c: number, r: number) => (c < 0 || r < 0 || c >= h.cols || r >= h.rows ? -1 : h.tiles[r * h.cols + c]);
  const hall = (id: number) => id >= 0 && h.rooms[id].kind === "corridor";
  let next = 1;
  const sky = LAMPS - 1;
  const meshes = h.rooms.map((room) => {
    const m = new Mesher();
    m.zone = zoneOf(room);
    return m;
  });
  const marks = h.rooms.map(() => new Mesher()), scribble = new Rng(h.seed ^ 0x3a7);

  for (let r = 0; r < h.rows; r++) for (let c = 0; c < h.cols; c++) {
    const id = at(c, r);
    if (id < 0) continue;
    const room = h.rooms[id], m = meshes[id], style = styleOf(room, h.place), steep = room.kind === "corridor" && r >= h.stairs.from && r < h.stairs.to;
    const y = (x: number, z: number) => (room.kind === "corridor" ? floorAt(h, x, z) : room.floor);
    const x0 = c * T, z0 = -r * T, n = 5;
    // Floor and ceiling, darker towards the walls.
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const xa = x0 + (i / n) * T, xb = x0 + ((i + 1) / n) * T, za = z0 - (j / n) * T, zb = z0 - ((j + 1) / n) * T;
      const pts = [[xa, za], [xb, za], [xb, zb], [xa, zb]], shade = pts.map(([x, z]) => 0.34 + 0.66 * ramp(0.02, 0.75, clear(x, z, 0.8)));
      if (!steep) m.quad(pts.map(([x, z]) => [x, y(x, z), z]), [0, 1, 0], pts.map(([x, z]) => [x, z]), shade, layer(style.floor));
      if (roofless(room)) continue;
      const top = [pts[3], pts[2], pts[1], pts[0]], s = [shade[3], shade[2], shade[1], shade[0]];
      m.quad(top.map(([x, z]) => [x, y(x, z) + CEILING, z]), [0, -1, 0], top.map(([x, z]) => [x, z]), s.map((k) => k * 0.8), layer(style.top ?? (style.wall === "wood" ? "wood" : "plaster")));
    }
    if (steep) {
      // Fourteen steps over two tiles.
      const steps = 7, depth = T / steps, rise = -LOW / (steps * (h.stairs.to - h.stairs.from));
      for (let i = 0; i < steps; i++) {
        const za = z0 - i * depth, zb = za - depth, top = floorAt(h, x0 + 1, za) - (r === h.stairs.from && !i ? 0 : 0), low = top - rise;
        m.quad([[x0, low, za], [x0 + T, low, za], [x0 + T, low, zb], [x0, low, zb]], [0, 1, 0], [[x0, za], [x0 + T, za], [x0 + T, zb], [x0, zb]], [0.5, 0.5, 0.95, 0.95], layer(style.floor));
        // The riser faces down the stairs.
        m.quad([[x0 + T, low, za], [x0, low, za], [x0, top, za], [x0 + T, top, za]], [0, 0, -1], [[x0 + T, low], [x0, low], [x0, top], [x0 + T, top]], [0.4, 0.4, 0.9, 0.9], layer(style.beam ?? "wood"));
        m.quad([[x0 + T, top - 0.02, za - 0.035], [x0, top - 0.02, za - 0.035], [x0, top + 0.004, za - 0.02], [x0 + T, top + 0.004, za - 0.02]], [0, 0.6, -0.8], [[0, 0], [1, 0], [1, 1], [0, 1]], [0.8, 0.8, 1, 1], 0, [190, 140, 66], [90, 255, 0, 128]);
      }
    }
    // Beams give the long corridors a rhythm.
    if (room.kind === "corridor" && !steep) for (const [dc, dr] of [[1, 0], [0, 1]]) {
      if (at(c + dc, r + dr) !== id || at(c - dc, r - dr) !== id || at(c + dr, r + dc) === id || at(c - dr, r - dc) === id) continue;
      const cx = x0 + T / 2, cz = z0 - T / 2, top = y(cx, cz) + CEILING, w = 0.1, d = 0.2, half = T / 2;
      const p = (along: number, side: number, yy: number) => (dc ? [cx + side, yy, cz + along] : [cx + along, yy, cz + side]);
      for (const s of [-1, 1]) {
        const a = [p(-half, s * w, top - d), p(half, s * w, top - d), p(half, s * w, top), p(-half, s * w, top)], flip = dc ? s < 0 : s > 0;
        m.quad(flip ? a : [a[1], a[0], a[3], a[2]], dc ? [s, 0, 0] : [0, 0, s], [[0, 0], [T, 0], [T, d], [0, d]], [0.9, 0.9, 0.5, 0.5], layer(style.beam ?? "wood"));
      }
      const b = [p(-half, -w, top - d), p(half, -w, top - d), p(half, w, top - d), p(-half, w, top - d)];
      m.quad(dc ? [b[3], b[2], b[1], b[0]] : b, [0, -1, 0], [[0, 0], [T, 0], [T, 0.2], [0, 0.2]], [0.9, 0.9, 0.9, 0.9], layer(style.beam ?? "wood"));
    }
    // Walls on each closed side.
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const other = at(c + dc, r + dr);
      if (other === id || (hall(id) && hall(other))) continue;
      const cx = x0 + T / 2 + (dc * T) / 2, cz = z0 - T / 2 - (dr * T) / 2;
      const door = h.doors.find((d) => Math.abs(d.x - cx) < 0.1 && Math.abs(d.z - cz) < 0.1), front = r === 0 && dr < 0 && Math.abs(cx - h.entrance.x) < 0.1;
      // Inward normal, and a tangent so that normal × up runs along the wall.
      const nx = -dc, nz = dr, tx = nz, tz = -nx;
      face(m, { cx: cx + nx * 0.1, cz: cz + nz * 0.1, nx, nz, tx, tz, hole: front ? 2.2 : door ? DOOR : 0, top: front ? 2.62 : 2.26, y, style, clear });
      const pane = other < 0 && !front && !steep && room.kind !== "corridor" && rng.chance(room.kind === "lobby" ? 0.6 : 0.34);
      if (pane && h.place === "liner") {
        for (const s of [-0.8, 0.8]) m.model(library.get("porthole")!, cx + nx * 0.1 + tx * s, room.floor + 1.65, cz + nz * 0.1 + tz * s, Math.atan2(nx, nz), 0.85, sky);
      } else if (pane && h.place !== "fair") windowOn(m, cx + nx * 0.1, cz + nz * 0.1, nx, nz, tx, tz, room.floor, sky, h.place === "clinic");
      if (roofless(room)) {
        // The other storeys look down on the yard.
        const wall = { cx: cx + nx * 0.1, cz: cz + nz * 0.1 };
        for (let k = 0; k < 4; k++) m.quad([[-1.5, 0], [1.5, 0], [1.5, 1.7], [-1.5, 1.7]].map(([s, u]) => [wall.cx + tx * s, CEILING + k * 1.7 + u, wall.cz + tz * s]), [nx, 0, nz], [[-1.5, 0], [1.5, 0], [1.5, 1.7], [-1.5, 1.7]].map(([s, u]) => [(cx + 200) * Math.abs(tx) + (cz + 200) * Math.abs(tz) + s * (tx + tz), CEILING + k * 1.7 + u]), [0.8, 0.8, 0.9, 0.9].map((v) => v * (0.8 + k * 0.07)), layer("stone"));
        for (const f of [3.5, 6.4]) windowOn(m, wall.cx, wall.cz, nx, nz, tx, tz, f - 0.6, rng.chance(0.1) ? 0 : sky, true);
      }
      if (!pane && !front && !steep && !roofless(room) && scribble.chance(MARKS[h.place])) {
        const s = (door ? 1.05 : scribble.range(-0.7, 0.7)) * (scribble.chance(0.5) || !door ? 1 : -1), size = door ? 0.34 : scribble.range(0.5, 0.95), up = room.floor + (door ? scribble.range(1, 1.5) : scribble.range(1.15, 1.75));
        const cell = door ? scribble.int(0, 5) : scribble.int(0, 15), u0 = (cell % 4) / 4, v0 = 1 - Math.floor(cell / 4) / 4;
        const p = (a: number, v: number) => [cx + nx * 0.106 + tx * (s + a * size), up + v * size, cz + nz * 0.106 + tz * (s + a * size)];
        if (!(room.kind === "corridor" && r === h.stairs.to)) marks[id].quad([p(-0.5, -0.5), p(0.5, -0.5), p(0.5, 0.5), p(-0.5, 0.5)], [nx, 0, nz], [[u0, v0 - 0.25], [u0 + 0.25, v0 - 0.25], [u0 + 0.25, v0], [u0, v0]], [1, 1, 1, 1], 0);
      }
    }
  }

  // Furniture joins its room's mesh; lamps get a slot in the glow table.
  for (const p of h.props) {
    const room = h.rooms[p.room], m = meshes[p.room], model = library.get(p.kind);
    if (!model) continue;
    let { x, z, yaw } = p, lamp = 0;
    const light = (kind: Light["kind"], color: string, power: number, reach: number, alive: boolean, dy: number, out = 0) => {
      lamp = next < sky ? next++ : 0;
      lights.push({ x: x + Math.sin(yaw) * out, y: p.y + dy, z: z + Math.cos(yaw) * out, zone: zoneOf(room), lamp, kind, color: new THREE.Color(color), power, reach, alive, seed: rng.next() * 100 });
    };
    if (p.kind === "cagelamp") light("sconce", rng.chance(0.3) ? "#ff5a3c" : "#e8d58a", 4.6, 6.5, rng.chance(0.42), 0.75, 0.3);
    else if (p.kind === "bulbs") light("sconce", rng.pick(["#ffb060", "#ff7a4a", "#ffd27a"]), 4.4, 6.5, rng.chance(0.42), 0.2, 0.3);
    else if (p.kind === "tubelight") light("tube", "#c6e6d6", 6, 7.5, rng.chance(0.4), -0.35);
    else if (p.kind === "oplamp") light("steady", "#e6f4ff", 7, 5.5, true, -1);
    else if (p.kind === "streetlamp") light("steady", "#ffc67a", 5, 8, true, 3.1, 0.5);
    else if (p.kind === "engine") light("boiler", "#ff6a24", 2.6, 5, true, 0.6, 1.1);
    else if (p.kind === "canopy") light("sconce", "#ffb562", 9, 9.5, true, 2.1, 3.4);
    else if (p.kind === "fortune") light("steady", "#7ae0c0", 1.6, 3.6, true, 1.4, 0.7);
    else if (p.kind === "sconce") light("sconce", "#ffb469", 5, 6.5, rng.chance(room.kind === "lobby" ? 1 : 0.36), 0.2, 0.3);
    else if (p.kind === "chandelier") light("chandelier", "#ffc27d", 13, 11, false, -0.75);
    else if (p.kind === "breaker") light("breaker", "#ff5a3a", 1.3, 3.5, true, -0.25, 0.35);
    else if (p.kind === "boiler") light("boiler", "#ff7a2c", 2.4, 4.5, true, 0.6, 1);
    else if (p.kind === "exit") {
      // Hung flat on a free wall, the arrow running towards the way out.
      const dx = Math.sin(yaw), dz = Math.cos(yaw), solid = [1, -1].find((s) => {
        const wx = x + dz * s * T, wz = z - dx * s * T, o = tileAt(h, wx, wz);
        return (o < 0 || h.rooms[o].kind !== "corridor") && !h.doors.some((d) => Math.hypot(d.x - (x + dz * s * 1.5), d.z - (z - dx * s * 1.5)) < 0.4);
      });
      if (solid) {
        x += dz * solid * 1.34;
        z -= dx * solid * 1.34;
      }
      yaw = Math.atan2(dz, -dx);
      p.y -= solid ? 0.2 : 0;
      light("exit", "#3dffac", 0.8, 3.6, true, -0.1);
    }
    m.model(model, x, p.y, z, yaw, p.scale, lamp);
  }
  const { mesh, moving, signs } = outdoors(h, library, rng, sky);
  return { rooms: meshes.map((m) => m.build()), outside: mesh, moving, signs, marks: marks.map((m) => m.build()), lights, sky };
}

interface Face {
  cx: number;
  cz: number;
  nx: number;
  nz: number;
  tx: number;
  tz: number;
  hole: number;
  top: number;
  y: (x: number, z: number) => number;
  style: Style;
  clear: (x: number, z: number, cap: number) => number;
}
function face(m: Mesher, f: Face) {
  const { cx, cz, nx, nz, tx, tz, style } = f, half = T / 2 + 0.1, g = f.hole / 2;
  const point = (s: number, up: number, out = 0) => {
    const x = cx + tx * s + nx * out, z = cz + tz * s + nz * out;
    return [x, f.y(cx + tx * s, cz + tz * s) + up, z];
  };
  const uvAt = (s: number, up: number) => [(cx + 200) * Math.abs(tx) + (cz + 200) * Math.abs(tz) + s * (tx + tz), up];
  const corner = (s: number) => {
    const x = cx + tx * s + nx * 0.34, z = cz + tz * s + nz * 0.34;
    return 0.42 + 0.58 * ramp(0, 0.33, f.clear(x, z, 0.34));
  };
  const shade = (s: number, up: number) => corner(s) * (0.5 + 0.5 * ramp(0, 0.5, up)) * (0.55 + 0.45 * ramp(0, 0.7, CEILING - up));
  const strip = (a: number, b: number, lo: number, hi: number, l: Layer) => {
    const tone = l === "plaster" || l === "tiles" || l === "ward" || l === "wallB" ? style.tone : undefined;
    const cuts = [lo, ...[0.14, 0.5, 0.95, 1.5, 2.35, 2.8].filter((v) => v > lo + 0.02 && v < hi - 0.02), hi], n = Math.max(1, Math.round((b - a) / 0.55));
    for (let i = 0; i < n; i++) for (let k = 0; k < cuts.length - 1; k++) {
      const s0 = a + ((b - a) * i) / n, s1 = a + ((b - a) * (i + 1)) / n, u0 = cuts[k], u1 = cuts[k + 1];
      m.quad([point(s0, u0), point(s1, u0), point(s1, u1), point(s0, u1)], [nx, 0, nz], [uvAt(s0, u0), uvAt(s1, u0), uvAt(s1, u1), uvAt(s0, u1)], [shade(s0, u0), shade(s1, u0), shade(s1, u1), shade(s0, u1)], layer(l), tone);
    }
  };
  const moulding = (a: number, b: number, profile: [number, number][], tone: number) => {
    for (let i = 0; i < profile.length - 1; i++) {
      const [o0, u0] = profile[i], [o1, u1] = profile[i + 1], dx = u1 - u0, dy = o0 - o1, l = Math.hypot(dx, dy) || 1;
      m.quad([point(a, u0, o0), point(b, u0, o0), point(b, u1, o1), point(a, u1, o1)], [(nx * dx) / l, dy / l, (nz * dx) / l], [uvAt(a, u0), uvAt(b, u0), uvAt(b, u1), uvAt(a, u1)],
        [corner(a), corner(b), corner(b), corner(a)].map((k) => k * tone * (0.75 + 0.25 * Math.max(0, dy / l))), layer("wood"), [235, 220, 205]);
    }
  };
  const runs: [number, number][] = g ? [[-half, -g], [g, half]] : [[-half, half]];
  for (const [a, b] of runs) {
    if (style.dado) strip(a, b, 0, style.dado, style.low);
    strip(a, b, style.dado, CEILING, style.wall);
    if (style.low === "wood") {
      moulding(a, b, [[0.032, 0], [0.032, 0.13], [0.014, 0.165], [0, 0.17]], 0.75);
      moulding(a, b, [[0, 0.915], [0.03, 0.94], [0.042, 0.965], [0.03, 0.985], [0, 0.995]], 1);
    } else if (style.dado && !style.plain) moulding(a, b, [[0, style.dado - 0.03], [0.025, style.dado - 0.02], [0.025, style.dado + 0.01], [0, style.dado + 0.02]], 0.9);
    if (style.floor !== "planks" && !style.plain) moulding(a, b, [[0, 2.74], [0.025, 2.78], [0.045, 2.86], [0.1, 2.94], [0.12, 3]], 0.8);
    if (style.panels) {
      const count = Math.max(1, Math.round((b - a) / 0.8)), w = (b - a) / count;
      if (w > 0.4) for (let i = 0; i < count; i++) {
        const l = a + w * i + 0.09, r = a + w * (i + 1) - 0.09, lo = 0.26, hi = 0.84, e = 0.045, o = 0.018, k = [corner(l), corner(r)];
        const ring = [[l, lo], [r, lo], [r, hi], [l, hi]], inner = [[l + e, lo + e], [r - e, lo + e], [r - e, hi - e], [l + e, hi - e]];
        const normals = [[0, -0.5], [0.5, 0], [0, 0.5], [-0.5, 0]];
        for (let q = 0; q < 4; q++) {
          const q1 = (q + 1) % 4, [ns, nu] = normals[q];
          m.quad([point(ring[q][0], ring[q][1], 0.001), point(ring[q1][0], ring[q1][1], 0.001), point(inner[q1][0], inner[q1][1], o), point(inner[q][0], inner[q][1], o)], [nx * 0.85 + tx * ns, nu, nz * 0.85 + tz * ns],
            [uvAt(ring[q][0], ring[q][1]), uvAt(ring[q1][0], ring[q1][1]), uvAt(inner[q1][0], inner[q1][1]), uvAt(inner[q][0], inner[q][1])], [0.5, 0.5, 0.95, 0.95].map((v) => v * k[0]), layer("wood"), [245, 235, 225]);
        }
        m.quad(inner.map(([s, u]) => point(s, u, o)), [nx, 0, nz], inner.map(([s, u]) => uvAt(s, u)), [k[0], k[1], k[1], k[0]].map((v) => v * 0.92), layer("wood"), [255, 240, 225]);
      }
    }
  }
  if (g) strip(-g, g, f.top, CEILING, style.wall);
  const box = (a: number, b: number, lo: number, hi: number, out: number, l: Layer, tone?: number[]) => {
    const k = corner((a + b) / 2);
    m.quad([point(a, lo, out), point(b, lo, out), point(b, hi, out), point(a, hi, out)], [nx, 0, nz], [uvAt(a, lo), uvAt(b, lo), uvAt(b, hi), uvAt(a, hi)], [k, k, k, k], layer(l), tone);
    m.quad([point(a, lo, 0), point(a, lo, out), point(a, hi, out), point(a, hi, 0)], [-tx, 0, -tz], [[0, lo], [out, lo], [out, hi], [0, hi]], [k * 0.5, k * 0.75, k * 0.75, k * 0.5], layer(l), tone);
    m.quad([point(b, lo, out), point(b, lo, 0), point(b, hi, 0), point(b, hi, out)], [tx, 0, tz], [[0, lo], [out, lo], [out, hi], [0, hi]], [k * 0.75, k * 0.5, k * 0.5, k * 0.75], layer(l), tone);
  };
  if (style.dress === "ribs") {
    // Frames of the hull every metre and a half, with a stringer at knee height.
    for (const s of g ? [-1.42, 1.42] : [-0.75, 0.75]) {
      box(s - 0.05, s + 0.05, 0, CEILING, 0.13, "steel", [150, 150, 145]);
      box(s - 0.11, s + 0.11, 0, CEILING, 0.02, "steel", [175, 170, 160]);
    }
    for (const [a, b] of runs) box(a, b, 0.42, 0.5, 0.05, "steel", [140, 135, 130]);
  } else if (style.dress === "festoon") {
    // Pennants sewn along the ceiling, and a rope where the canvas is laced.
    for (let i = 0; i < 6; i++) {
      const a = -half + (i * 2 * half) / 6, b = a + (2 * half) / 6, mid = (a + b) / 2, red = i % 2, k = corner(mid);
      m.quad([point(mid, 2.5, 0.05), point(mid, 2.5, 0.05), point(b, 2.96, 0.03), point(a, 2.96, 0.03)], [nx, 0, nz], [[0.5, 0], [0.5, 0], [1, 1], [0, 1]], [k, k, k * 0.6, k * 0.6], 0, red ? [150, 34, 28] : [206, 176, 104], [230, 0, 0, 64]);
    }
    moulding(-half, half, [[0.03, 2.9], [0.06, 2.93], [0.03, 2.97]], 0.9);
  }
}

/** A tall sash window: the pane glows with the storm. */
export function windowOn(m: Mesher, x: number, z: number, nx: number, nz: number, tx: number, tz: number, floor: number, sky: number, bars = false) {
  const p = (s: number, u: number, o: number) => [x + tx * s + nx * o, floor + u, z + tz * s + nz * o];
  const slab = (a: number, b: number, lo: number, hi: number, o: number) => {
    const uv = [[a, lo], [b, lo], [b, hi], [a, hi]], w: [number, number, number] = [222, 214, 196], fx = [150, 0, 0, 32];
    m.quad([p(a, lo, o), p(b, lo, o), p(b, hi, o), p(a, hi, o)], [nx, 0, nz], uv, [0.5, 0.5, 0.5, 0.5], 0, w, fx);
    m.quad([p(a, hi, o), p(b, hi, o), p(b, hi, 0), p(a, hi, 0)], [0, 1, 0], uv, [0.5, 0.5, 0.35, 0.35], 0, w, fx);
    m.quad([p(a, lo, 0), p(b, lo, 0), p(b, lo, o), p(a, lo, o)], [0, -1, 0], uv, [0.2, 0.2, 0.3, 0.3], 0, w, fx);
    m.quad([p(a, lo, 0), p(a, lo, o), p(a, hi, o), p(a, hi, 0)], [-tx, 0, -tz], uv, [0.25, 0.35, 0.35, 0.25], 0, w, fx);
    m.quad([p(b, lo, o), p(b, lo, 0), p(b, hi, 0), p(b, hi, o)], [tx, 0, tz], uv, [0.35, 0.25, 0.25, 0.35], 0, w, fx);
  };
  const w = 0.55, lo = 1.08, hi = 2.42;
  m.quad([p(-w, lo, 0.012), p(w, lo, 0.012), p(w, hi, 0.012), p(-w, hi, 0.012)], [nx, 0, nz], [[0, 0], [1, 0], [1, 1], [0, 1]], [0.4, 0.4, 1, 1], 0, [58, 92, 112], [16, 60, 210, 0], sky);
  slab(-w - 0.09, -w, lo - 0.09, hi + 0.09, 0.06);
  slab(w, w + 0.09, lo - 0.09, hi + 0.09, 0.06);
  slab(-w, w, hi, hi + 0.09, 0.06);
  slab(-w - 0.14, w + 0.14, lo - 0.1, lo, 0.13);
  slab(-0.025, 0.025, lo, hi, 0.04);
  slab(-w, w, (lo + hi) / 2 - 0.03, (lo + hi) / 2 + 0.03, 0.045);
  if (bars) for (const s of [-0.38, -0.19, 0.19, 0.38]) {
    const uv = [[0, 0], [0.02, 0], [0.02, 1], [0, 1]], fx = [120, 200, 0, 128], c = [66, 60, 54];
    m.quad([p(s - 0.012, lo, 0.09), p(s + 0.012, lo, 0.09), p(s + 0.012, hi, 0.09), p(s - 0.012, hi, 0.09)], [nx, 0, nz], uv, [0.8, 0.8, 0.8, 0.8], 0, c, fx);
  }
}
