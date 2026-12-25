// Procedural drowned places: corridors first, then rooms cut between them, on two
// levels joined by stairs. Everything is deterministic for a given seed.
export const T = 3; // metres per tile
export const LOW = -2.4; // floor of the lower level
export const CEILING = 3;
export const NAV = 0.5; // metres per navigation cell
export const DOOR = 1.25;
const WALL = 0.2;

export class Rng {
  state: number;
  constructor(seed: number) {
    this.state = seed >>> 0 || 1;
  }
  next() {
    let t = (this.state = (this.state + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(a: number, b: number) {
    return a + this.next() * (b - a);
  }
  int(a: number, b: number) {
    return Math.floor(this.range(a, b + 1));
  }
  pick<X>(list: readonly X[]): X {
    return list[Math.floor(this.next() * list.length)];
  }
  chance(p: number) {
    return this.next() < p;
  }
  shuffle<X>(list: X[]) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }
}

export type PlaceId = "hotel" | "liner" | "clinic" | "fair";
export type RoomKind =
  | "lobby" | "corridor" | "bedroom" | "bathroom" | "suite" | "dining" | "kitchen" | "library"
  | "music" | "laundry" | "storage" | "boiler" | "ballroom" | "spa"
  | "cabin" | "berths" | "mess" | "galley" | "bridge" | "hold" | "engine"
  | "ward" | "theatre" | "morgue" | "hydro" | "shock" | "pharmacy" | "office" | "court"
  | "midway" | "waxworks" | "mirrors" | "train" | "dressing" | "backstage";
export interface Room {
  id: number;
  kind: RoomKind;
  /** Tile rectangle; corridors keep the bounding box of their run. */
  c: number;
  r: number;
  w: number;
  h: number;
  floor: number;
  locked: boolean;
}
/** Nothing above but the storm. */
export const roofless = (room: Room) => room.kind === "court";
export interface Box {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  /** Tall enough to block sight. */
  tall: boolean;
}
export interface Door {
  id: number;
  x: number;
  z: number;
  /** True when the wall runs along x (you cross it along z). */
  alongX: boolean;
  floor: number;
  locked: boolean;
  rooms: [number, number];
  /** Swings into rooms[0] (-1) or rooms[1] (1). */
  side: 1 | -1;
}
export type PropKind =
  | "bed" | "nightstand" | "wardrobe" | "armchair" | "sofa" | "table" | "roundtable" | "chair" | "desk" | "piano"
  | "bathtub" | "sink" | "counter" | "stove" | "shelf" | "boiler" | "pipes" | "barrel" | "crate" | "trolley"
  | "plant" | "radiator" | "mirror" | "painting" | "sconce" | "chandelier" | "statue" | "column" | "clock"
  | "suitcase" | "washer" | "debris" | "coral" | "weed" | "shells" | "exit" | "keyboard" | "breaker" | "billiard" | "lounger" | "bar" | "rug"
  | "bunk" | "locker" | "porthole" | "engine" | "valve" | "lifebuoy" | "cagelamp" | "chains" | "telegraph"
  | "wardbed" | "drip" | "wheelchair" | "gurney" | "optable" | "oplamp" | "cabinet" | "screen" | "morgue" | "tub" | "shockchair" | "tubelight" | "wallcross"
  | "pony" | "platform" | "canopy" | "clownhead" | "booth" | "fortune" | "waxA" | "waxB" | "waxC" | "balloons" | "cart" | "mirrorpane" | "bulbs"
  | "streetlamp" | "deadtree" | "grave";
export interface Prop {
  kind: PropKind;
  x: number;
  y: number;
  z: number;
  yaw: number;
  scale: number;
  room: number;
}
export interface Spot {
  x: number;
  y: number;
  z: number;
  room: number;
}
export interface Hotel {
  seed: number;
  place: PlaceId;
  cols: number;
  rows: number;
  rooms: Room[];
  /** Room id per tile, -1 for solid. */
  tiles: Int16Array;
  /** Rows covered by the stairs, going down to the north. */
  stairs: { from: number; to: number };
  doors: Door[];
  walls: Box[];
  /** Furniture that stops walkers. */
  blocks: Box[];
  props: Prop[];
  /** Where loot can lie, best rooms last. */
  spots: Spot[];
  entrance: { x: number; z: number };
  boat: Box;
  pier: Box;
  breaker: Spot;
  nav: Nav;
  /** Where small thieves pile up what they take. */
  nest: Spot;
  /** Colliders by tile, for quick lookups. */
  buckets: Map<number, Box[]>;
}
export interface Nav {
  cols: number;
  rows: number;
  x0: number;
  z0: number;
  /** 0 blocked, 1 free. */
  free: Uint8Array;
  /** Door id + 1 on the cells of a doorway. */
  door: Uint8Array;
  floor: Float32Array;
}
export interface Plan {
  cols: number;
  verticals: number;
  lowBlocks: number;
  locked: number;
  place?: PlaceId;
}

const SOUTH = 14; // metres of pier and deck south of the entrance

/** The floor under a point. The boat's deck is handled by the simulation. */
export function floorAt(h: Hotel, x: number, z: number): number {
  if (z >= 0) return 0;
  const r = -z / T;
  const { from, to } = h.stairs;
  if (r <= from) return 0;
  if (r >= to) return LOW;
  // Rooms beside the stairs already belong to the lower level.
  const id = tileAt(h, x, z);
  if (id >= 0 && h.rooms[id].kind !== "corridor") return h.rooms[id].floor;
  return (LOW * (r - from)) / (to - from);
}
export function tileAt(h: Hotel, x: number, z: number) {
  const c = Math.floor(x / T), r = Math.floor(-z / T);
  return c < 0 || r < 0 || c >= h.cols || r >= h.rows ? -1 : h.tiles[r * h.cols + c];
}
export const roomCenter = (room: Room) => ({ x: (room.c + room.w / 2) * T, z: -(room.r + room.h / 2) * T });

export function buildHotel(seed: number, plan: Plan): Hotel {
  // A few layouts can come out poor; the next seed is then used instead.
  for (let i = 0; ; i++) {
    const hotel = attempt(seed + i * 7919, plan);
    if (hotel || i > 40) return hotel!;
  }
}

function attempt(seed: number, plan: Plan): Hotel | null {
  const place = plan.place ?? "hotel", rng = new Rng(seed), size = Math.max(0, plan.cols - 12);
  // Every place shares one skeleton: a hall at sea level, three cross corridors, stairs
  // down to the north. Proportions, passages and what fills the gaps tell them apart.
  const cols = place === "liner" ? 9 + (size > 2 ? 1 : 0) : place === "clinic" ? 13 + Math.min(4, Math.floor(size * 0.7)) : place === "fair" ? plan.cols + 1 : plan.cols;
  const [lobbyW, lobbyRows] = place === "liner" ? [5, 3] : place === "clinic" ? [5, 3] : place === "fair" ? [7, 5] : [5, 4];
  const upperRows = place === "liner" ? rng.int(5, 6) + (size >> 1) : place === "clinic" ? rng.int(4, 5) : rng.int(3, 4);
  const midRows = place === "liner" ? rng.int(5, 6) + (size >> 1) : rng.int(5, 6);
  const lastRows = place === "liner" || place === "fair" ? 4 : place === "clinic" ? 3 : plan.lowBlocks > 1 ? 3 : 0;
  const rowA = lobbyRows, rowB = rowA + upperRows + 1, rowC = rowB + midRows + 1;
  const rows = rowC + 1 + lastRows;
  const stairs = { from: rowB + 1, to: rowB + 3 };
  const tiles = new Int16Array(cols * rows).fill(-1);
  const rooms: Room[] = [];
  const at = (c: number, r: number) => (c < 0 || r < 0 || c >= cols || r >= rows ? -1 : tiles[r * cols + c]);
  const add = (kind: RoomKind, c: number, r: number, w: number, h: number, floor: number) => {
    const id = rooms.length;
    rooms.push({ id, kind, c, r, w, h, floor, locked: false });
    for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) if (tiles[y * cols + x] < 0) tiles[y * cols + x] = id;
    return id;
  };

  const verticals: number[] = [];
  if (place === "liner") verticals.push(2, cols - 3);
  else if (place === "clinic") verticals.push(3, cols - 4);
  else {
    // Corridor columns, with gaps wide enough for rooms.
    const gaps = Array.from({ length: plan.verticals + 1 }, () => 2);
    for (let left = cols - plan.verticals - gaps.length * 2; left > 0; left--) {
      const open = gaps.map((g, i) => [g, i]).filter(([g]) => g < (place === "fair" ? 6 : 5));
      if (!open.length) return null;
      gaps[rng.pick(open)[1]]++;
    }
    let cursor = 0;
    for (let i = 0; i < plan.verticals; i++) {
      cursor += gaps[i];
      verticals.push(cursor++);
    }
  }
  // Lobby, centred on the entrance.
  const lobbyC = Math.max(2, Math.min(cols - lobbyW - 2, Math.floor((cols - lobbyW) / 2)));
  add("lobby", lobbyC, 0, lobbyW, lobbyRows, 0);
  const hall = [add("corridor", 0, rowA, cols, 1, 0), add("corridor", 0, rowB, cols, 1, 0), add("corridor", 0, rowC, cols, 1, LOW)];
  // Three ways through at most: one may be walled up on the upper level.
  const upper = verticals.length > 2 && rng.chance(0.5) ? verticals.filter((_, i) => i !== 1) : verticals;
  for (const v of upper) add("corridor", v, rowA + 1, 1, upperRows, 0);
  const down = verticals.length > 2 ? verticals.filter((_, i) => i !== (rng.chance(0.5) ? 0 : 2)) : verticals;
  for (const v of down) add("corridor", v, rowB + 1, 1, midRows, LOW);

  // Rooms fill what is left, cut in two until they have a sensible size.
  const large = place === "fair" ? 1.4 : place === "clinic" ? 1.1 : 1, rest = [[6, 1], [12, 0.45], [20, 0.18]].map(([n, p]) => [n * large, Math.min(1, p * large)]);
  const cut = (c: number, r: number, w: number, h: number, floor: number) => {
    if (w < 2 || h < 2) return;
    const big = w * h, stop = big <= rest[0][0] || (big <= rest[1][0] && rng.chance(rest[1][1])) || (big <= rest[2][0] && rng.chance(rest[2][1]));
    const byWidth = w >= 4 && (w >= h || h < 4);
    if (!stop && byWidth) {
      const k = rng.int(2, w - 2);
      cut(c, r, k, h, floor);
      cut(c + k, r, w - k, h, floor);
    } else if (!stop && h >= 4) {
      const k = rng.int(2, h - 2);
      cut(c, r, w, k, floor);
      cut(c, r + k, w, h - k, floor);
    } else add("bedroom", c, r, w, h, floor);
  };
  const band = (r: number, h: number, floor: number, walls: number[]) => {
    let c = 0;
    for (const v of [...walls, cols]) {
      cut(c, r, v - c, h, floor);
      c = v + 1;
    }
  };
  cut(0, 0, lobbyC, lobbyRows, 0);
  cut(lobbyC + lobbyW, 0, cols - lobbyC - lobbyW, lobbyRows, 0);
  if (place === "clinic") {
    // The wards run around a courtyard open to the rain.
    cut(0, rowA + 1, 3, upperRows, 0);
    add("court", 4, rowA + 1, cols - 8, upperRows, 0);
    cut(cols - 3, rowA + 1, 3, upperRows, 0);
  } else band(rowA + 1, upperRows, 0, upper);
  band(rowB + 1, midRows, LOW, down);
  if (place === "liner") {
    cut(0, rowC + 1, 2, lastRows, LOW);
    add("engine", 2, rowC + 1, cols - 4, lastRows, LOW);
    cut(cols - 2, rowC + 1, 2, lastRows, LOW);
  } else if (lastRows) band(rowC + 1, lastRows, LOW, []);

  // Doors. Everything must be reachable from the lobby.
  const doors: Door[] = [];
  const isHall = (id: number) => id >= 0 && rooms[id].kind === "corridor";
  type Edge = { c: number; r: number; alongX: boolean; a: number; b: number };
  const shared = new Map<string, Edge[]>();
  const steep = (r: number) => r >= stairs.from && r < stairs.to;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const a = at(c, r);
    for (const alongX of [false, true]) {
      const b = alongX ? at(c, r + 1) : at(c + 1, r);
      if (a < 0 || b < 0 || a === b || (isHall(a) && isHall(b))) continue;
      const ha = isHall(a), hb = isHall(b);
      if ((ha || hb) && !alongX && steep(r)) continue; // no door onto the steps
      const level = (id: number, row: number) => (isHall(id) ? (row >= stairs.to ? LOW : row < stairs.from ? 0 : NaN) : rooms[id].floor);
      if (level(a, r) !== level(b, alongX ? r + 1 : r)) continue;
      const name = `${Math.min(a, b)}-${Math.max(a, b)}`;
      shared.set(name, [...(shared.get(name) ?? []), { c, r, alongX, a, b }]);
    }
  }
  const linked = new Set<number>([0, ...hall, ...rooms.filter((o) => o.kind === "corridor").map((o) => o.id)]);
  const open = (edge: Edge) => {
    const { c, r, alongX, a, b } = edge;
    const x = alongX ? (c + 0.5) * T : (c + 1) * T, z = alongX ? -(r + 1) * T : -(r + 0.5) * T;
    const into = isHall(a) ? 1 : -1; // swing into the room, never the corridor
    doors.push({ id: doors.length, x, z, alongX, floor: rooms[isHall(a) ? b : a].floor, locked: false, rooms: [a, b], side: into });
    linked.add(a);
    linked.add(b);
  };
  // The lobby opens on the corridor through two doorways.
  const lobbyEdges = shared.get(`0-${hall[0]}`)!;
  open(lobbyEdges[1]);
  open(lobbyEdges[3]);
  for (let changed = true; changed; ) {
    changed = false;
    for (const room of rng.shuffle(rooms.filter((o) => !linked.has(o.id)))) {
      const ways = [...shared.values()].filter(([e]) => (e.a === room.id && linked.has(e.b)) || (e.b === room.id && linked.has(e.a)));
      if (!ways.length) continue;
      const halls = ways.filter(([e]) => isHall(e.a) || isHall(e.b));
      open(rng.pick(rng.pick(halls.length ? halls : ways)));
      changed = true;
    }
  }
  if (linked.size < rooms.length) return null;
  // Second ways out turn a dead end into an escape.
  for (const edges of rng.shuffle([...shared.values()])) {
    const [e] = edges;
    if (doors.some((d) => d.rooms.includes(e.a) && d.rooms.includes(e.b)) || e.a === 0 || e.b === 0) continue;
    const hallway = isHall(e.a) || isHall(e.b);
    if (rng.chance([e.a, e.b].some((id) => rooms[id].kind === "court" || rooms[id].kind === "engine") ? 0.7 : hallway ? 0.16 : 0.34)) open(rng.pick(edges));
  }

  if (place === "hotel") nameRooms(rooms, doors, rng);
  else nameElsewhere(place, rooms, doors, rng);
  // Locked rooms: single door, worth the detour.
  const candidates = rooms.filter((o) => !["corridor", "lobby", "boiler", "engine", "court", "mirrors"].includes(o.kind) && doors.filter((d) => d.rooms.includes(o.id)).length === 1);
  for (const room of rng.shuffle(candidates).sort((p, q) => p.floor - q.floor).slice(0, plan.locked)) {
    room.locked = true;
    doors.find((d) => d.rooms.includes(room.id))!.locked = true;
  }

  const mid = (lobbyC + lobbyW / 2) * T;
  const hotel: Hotel = {
    seed, place, cols, rows, rooms, tiles, stairs, doors, walls: [], blocks: [], props: [], spots: [],
    entrance: { x: mid, z: 0 },
    pier: { x0: mid - 1.4, x1: mid + 1.4, z0: 0, z1: 7, tall: false },
    boat: { x0: mid - 2.1, x1: mid + 2.1, z0: 6.6, z1: 13.4, tall: false },
    breaker: { x: 0, y: 0, z: 0, room: 0 }, nest: { x: 0, y: 0, z: 0, room: 0 },
    nav: null as unknown as Nav, buckets: new Map(),
  };
  buildWalls(hotel, at);
  furnish(hotel, rng);
  index(hotel);
  hotel.nav = buildNav(hotel);
  return validate(hotel) ? hotel : null;
}

function nameRooms(rooms: Room[], doors: Door[], rng: Rng) {
  const unique = new Set<RoomKind>();
  const need = (kind: RoomKind, pool: Room[], fits: (o: Room) => boolean) => {
    const found = rng.shuffle(pool.filter((o) => o.kind === "bedroom" && !unique.has(kind) && fits(o)))
      .sort((a, b) => b.w * b.h - a.w * a.h)[0];
    if (found) {
      found.kind = kind;
      unique.add(kind);
    }
  };
  const low = rooms.filter((o) => o.floor === LOW && o.kind === "bedroom"), high = rooms.filter((o) => o.floor === 0 && o.kind === "bedroom");
  const area = (o: Room) => o.w * o.h, side = (o: Room) => Math.min(o.w, o.h);
  need("ballroom", low, (o) => area(o) >= 12 && side(o) >= 3);
  need("spa", low, (o) => area(o) >= 9 && side(o) >= 3);
  need("boiler", low, (o) => area(o) >= 4);
  need("dining", high, (o) => area(o) >= 9);
  need("library", high, (o) => area(o) >= 6);
  need("kitchen", high, (o) => area(o) >= 6);
  need("music", [...high, ...low], (o) => area(o) >= 6);
  need("laundry", low, (o) => area(o) >= 4);
  for (const o of rooms) {
    if (o.kind !== "bedroom") continue;
    const single = doors.filter((d) => d.rooms.includes(o.id)).length === 1;
    if (area(o) === 4 && rng.chance(single ? 0.34 : 0.15)) o.kind = "bathroom";
    else if (area(o) <= 6 && rng.chance(0.2)) o.kind = "storage";
    else if (area(o) >= 9) o.kind = "suite";
  }
}

/** What the other places are made of: rooms that must exist, then fillers. */
type Need = [kind: RoomKind, level: "high" | "low" | "any", area: number, side: number];
const NEEDS: Record<Exclude<PlaceId, "hotel">, Need[]> = {
  liner: [["hold", "low", 8, 2], ["ballroom", "low", 9, 3], ["bridge", "high", 6, 2], ["mess", "high", 6, 2], ["galley", "high", 4, 2], ["berths", "low", 4, 2], ["laundry", "low", 4, 2]],
  clinic: [["theatre", "low", 6, 2], ["morgue", "low", 6, 2], ["hydro", "low", 6, 2], ["shock", "low", 4, 2], ["pharmacy", "high", 4, 2], ["office", "high", 4, 2], ["boiler", "low", 4, 2], ["kitchen", "any", 4, 2]],
  fair: [["mirrors", "low", 9, 3], ["train", "low", 9, 3], ["midway", "high", 9, 3], ["waxworks", "high", 6, 2], ["boiler", "low", 4, 2], ["dressing", "high", 4, 2], ["waxworks", "low", 6, 2]],
};
function nameElsewhere(place: Exclude<PlaceId, "hotel">, rooms: Room[], doors: Door[], rng: Rng) {
  const area = (o: Room) => o.w * o.h, side = (o: Room) => Math.min(o.w, o.h);
  for (const [kind, level, least, narrow] of NEEDS[place]) {
    const found = rng.shuffle(rooms.filter((o) => o.kind === "bedroom" && (level === "any" || (level === "low") === (o.floor === LOW)) && area(o) >= least && side(o) >= narrow)).sort((a, b) => (kind === "mirrors" ? Math.abs(area(a) - 12) - Math.abs(area(b) - 12) : area(b) - area(a)))[0];
    if (found) found.kind = kind;
  }
  for (const o of rooms) {
    if (o.kind !== "bedroom") continue;
    const single = doors.filter((d) => d.rooms.includes(o.id)).length === 1, low = o.floor === LOW, roll = rng.next();
    if (place === "liner") o.kind = area(o) === 4 && roll < 0.16 ? "bathroom" : low ? (roll < 0.5 ? "berths" : roll < 0.8 || area(o) > 8 ? "hold" : "storage") : roll > 0.88 ? "storage" : "cabin";
    else if (place === "clinic") o.kind = area(o) === 4 && roll < (single ? 0.35 : 0.2) ? "bathroom" : area(o) < 6 && roll < 0.55 ? "storage" : low && roll > 0.8 ? "hydro" : "ward";
    else o.kind = area(o) >= 9 ? (roll < 0.5 ? "midway" : "waxworks") : roll < 0.3 ? "dressing" : roll < 0.75 ? "backstage" : "storage";
  }
}

function buildWalls(h: Hotel, at: (c: number, r: number) => number) {
  const half = WALL / 2, hall = (id: number) => id >= 0 && h.rooms[id].kind === "corridor";
  const wall = (x0: number, z0: number, x1: number, z1: number) =>
    h.walls.push({ x0: Math.min(x0, x1) - half, x1: Math.max(x0, x1) + half, z0: Math.min(z0, z1) - half, z1: Math.max(z0, z1) + half, tall: true });
  const edge = (x: number, z: number, alongX: boolean) => {
    const door = h.doors.find((d) => d.alongX === alongX && Math.abs(d.x - x) < 0.1 && Math.abs(d.z - z) < 0.1);
    const s = T / 2, g = door ? DOOR / 2 : 0;
    for (const k of g ? [-1, 1] : [0]) {
      const a = k ? k * g : -s, b = k ? k * s : s;
      if (alongX) wall(x + a, z, x + b, z);
      else wall(x, z + a, x, z + b);
    }
  };
  for (let r = -1; r < h.rows; r++) for (let c = -1; c < h.cols; c++) {
    const a = at(c, r), right = at(c + 1, r), up = at(c, r + 1);
    if (a !== right && !(hall(a) && hall(right))) edge((c + 1) * T, -(r + 0.5) * T, false);
    if (a !== up && !(hall(a) && hall(up))) {
      const x = (c + 0.5) * T, z = -(r + 1) * T;
      if (r === -1 && Math.abs(x - h.entrance.x) < 0.1) {
        // The front doors were torn off by the sea.
        wall(x - T / 2, z, x - 1.1, z);
        wall(x + 1.1, z, x + T / 2, z);
      } else edge(x, z, true);
    }
  }
  const { pier, boat } = h, rail = 0.12;
  for (const s of [-1, 1]) {
    const px = s < 0 ? pier.x0 : pier.x1, bx = s < 0 ? boat.x0 : boat.x1;
    h.walls.push({ x0: px - rail, x1: px + rail, z0: 0.1, z1: boat.z0, tall: false });
    h.walls.push({ x0: bx - rail, x1: bx + rail, z0: boat.z0, z1: boat.z1, tall: false });
    h.walls.push({ x0: Math.min(px, bx), x1: Math.max(px, bx), z0: boat.z0 - rail, z1: boat.z0 + rail, tall: false });
  }
  h.walls.push({ x0: boat.x0, x1: boat.x1, z0: boat.z1 - rail, z1: boat.z1 + rail, tall: false });
  // Strongbox, then the wheelhouse, open towards the deck.
  const x = h.entrance.x, z = boat.z0;
  h.blocks.push({ x0: x - 0.78, x1: x + 0.78, z0: z + 1.86, z1: z + 2.64, tall: false });
  for (const s of [-1, 1]) h.blocks.push({ x0: x + s * 0.95 - 0.06, x1: x + s * 0.95 + 0.06, z0: z + 4.3, z1: z + 5.8, tall: false });
  h.blocks.push({ x0: x - 1, x1: x + 1, z0: z + 5.45, z1: z + 5.8, tall: false });
}

// --- Furniture --------------------------------------------------------------
/** Half extents (across, deep) and whether the piece hides what is behind. */
const SIZE: Partial<Record<PropKind, [number, number, boolean?]>> = {
  bed: [0.85, 1.05], nightstand: [0.27, 0.24], wardrobe: [0.65, 0.32, true], armchair: [0.45, 0.45], sofa: [0.98, 0.45],
  table: [1.1, 0.55], roundtable: [0.62, 0.62], chair: [0.26, 0.26], desk: [1.6, 0.42], piano: [0.8, 0.95], bathtub: [0.85, 0.42],
  sink: [0.35, 0.26], counter: [0.95, 0.34], stove: [0.55, 0.38], shelf: [0.75, 0.2, true], boiler: [0.85, 0.85, true], barrel: [0.32, 0.32],
  crate: [0.4, 0.4], trolley: [0.55, 0.36], plant: [0.26, 0.26], statue: [0.36, 0.36], column: [0.3, 0.3, true], clock: [0.3, 0.24, true],
  bunk: [1, 0.44], locker: [0.64, 0.3, true], engine: [1.32, 0.78, true], chains: [0.6, 0.42], telegraph: [0.24, 0.2],
  wardbed: [0.5, 1.04], drip: [0.2, 0.2], wheelchair: [0.36, 0.45], gurney: [0.4, 0.94], optable: [0.45, 1.02], cabinet: [0.5, 0.22, true], screen: [0.92, 0.12], morgue: [1.12, 0.5, true], tub: [0.5, 0.98], shockchair: [0.5, 0.42],
  clownhead: [0.8, 0.62, true], booth: [1.06, 0.55, true], fortune: [0.46, 0.43, true], waxA: [0.26, 0.24], waxB: [0.36, 0.32], waxC: [0.36, 0.32], cart: [0.52, 0.85], deadtree: [0.22, 0.22], grave: [0.4, 0.14], streetlamp: [0.18, 0.18],
  suitcase: [0.36, 0.16], washer: [0.36, 0.36], billiard: [1.35, 0.78], lounger: [0.36, 0.95], bar: [1.5, 0.36], debris: [0.5, 0.4],
};
/** What hangs and stands along the corridors of each place. */
const HALLS: Record<PlaceId, { lamp: PropKind; hung: PropKind[]; stray: PropKind[] }> = {
  hotel: { lamp: "sconce", hung: ["painting"], stray: ["plant", "chair", "suitcase", "trolley", "radiator"] },
  liner: { lamp: "cagelamp", hung: ["porthole", "porthole", "valve", "lifebuoy"], stray: ["suitcase", "barrel", "chains", "crate"] },
  clinic: { lamp: "tubelight", hung: ["wallcross", "painting", "radiator"], stray: ["wheelchair", "gurney", "drip", "chair", "trolley"] },
  fair: { lamp: "bulbs", hung: ["mirror", "painting", "bulbs"], stray: ["waxA", "waxC", "barrel", "crate", "waxB"] },
};
function furnish(h: Hotel, rng: Rng) {
  const put = (room: Room, kind: PropKind, x: number, z: number, yaw: number, y = 0, scale = 1, force = false) => {
    const size = SIZE[kind];
    if (size) {
      const turned = Math.abs(Math.sin(yaw)) > 0.7, [w, d] = turned ? [size[1], size[0]] : size;
      const box: Box = { x0: x - w * scale, x1: x + w * scale, z0: z - d * scale, z1: z + d * scale, tall: !!size[2] };
      const gap = 0.05;
      if (!force) {
        if (h.blocks.some((b) => b.x0 < box.x1 + gap && b.x1 > box.x0 - gap && b.z0 < box.z1 + gap && b.z1 > box.z0 - gap)) return false;
        // Doorways keep a clear landing on both sides.
        if (h.doors.some((o) => {
          const lx = o.alongX ? 0.75 : 1.15, lz = o.alongX ? 1.15 : 0.75;
          return box.x0 < o.x + lx && box.x1 > o.x - lx && box.z0 < o.z + lz && box.z1 > o.z - lz;
        })) return false;
        const x0 = room.c * T + WALL / 2, x1 = (room.c + room.w) * T - WALL / 2, z1 = -room.r * T - WALL / 2, z0 = -(room.r + room.h) * T + WALL / 2;
        if (box.x0 < x0 - 0.02 || box.x1 > x1 + 0.02 || box.z0 < z0 - 0.02 || box.z1 > z1 + 0.02) return false;
      }
      h.blocks.push(box);
    }
    h.props.push({ kind, x, y: room.floor + y, z, yaw, scale, room: room.id });
    return true;
  };
  /** Try to back a piece against a wall; returns where it landed. */
  const against = (room: Room, kind: PropKind, tries = 12, y = 0, out = 0): { x: number; z: number; yaw: number } | null => {
    const size = SIZE[kind] ?? [0.3, 0.06];
    for (let i = 0; i < tries; i++) {
      const wall = rng.int(0, 3), depth = WALL / 2 + size[1] + 0.03 + out;
      const x0 = room.c * T, x1 = (room.c + room.w) * T, z1 = -room.r * T, z0 = -(room.r + room.h) * T;
      const along = wall % 2 ? rng.range(z0 + size[0] + 0.2, z1 - size[0] - 0.2) : rng.range(x0 + size[0] + 0.2, x1 - size[0] - 0.2);
      // yaw 0 faces +z (south); the back is against the wall.
      const [x, z, yaw] = wall === 0 ? [along, z0 + depth, 0] : wall === 2 ? [along, z1 - depth, Math.PI] : wall === 1 ? [x0 + depth, along, Math.PI / 2] : [x1 - depth, along, -Math.PI / 2];
      if (put(room, kind, x, z, yaw, y)) return { x, z, yaw };
    }
    return null;
  };
  /** Thin things hung on a wall, away from doors. */
  const hang = (room: Room, kind: PropKind, y: number, wide: number, tries = 10) => {
    for (let i = 0; i < tries; i++) {
      const wall = rng.int(0, 3), d = WALL / 2 + 0.01;
      const x0 = room.c * T, x1 = (room.c + room.w) * T, z1 = -room.r * T, z0 = -(room.r + room.h) * T;
      const along = wall % 2 ? rng.range(z0 + wide, z1 - wide) : rng.range(x0 + wide, x1 - wide);
      const [x, z, yaw] = wall === 0 ? [along, z0 + d, 0] : wall === 2 ? [along, z1 - d, Math.PI] : wall === 1 ? [x0 + d, along, Math.PI / 2] : [x1 - d, along, -Math.PI / 2];
      if (h.doors.some((o) => Math.abs(o.x - x) < 0.8 + wide && Math.abs(o.z - z) < 0.8 + wide)) continue;
      if (h.props.some((o) => o.room === room.id && ["painting", "mirror", "sconce", "shelf", "wardrobe", "clock", "exit", "cagelamp", "bulbs", "porthole", "valve", "lifebuoy", "cabinet", "locker", "morgue", "booth"].includes(o.kind) && Math.hypot(o.x - x, o.z - z) < wide + 0.85)) continue;
      h.props.push({ kind, x, y: room.floor + y, z, yaw, scale: 1, room: room.id });
      return { x, z, yaw };
    }
    return null;
  };
  const spot = (room: Room, x: number, y: number, z: number) => h.spots.push({ x, y: room.floor + y, z, room: room.id });
  const front = (p: { x: number; z: number; yaw: number }, d: number, side = 0) => ({
    x: p.x + Math.sin(p.yaw) * d + Math.cos(p.yaw) * side, z: p.z + Math.cos(p.yaw) * d - Math.sin(p.yaw) * side,
  });
  /** Loot on top of a piece, or on the floor beside it. */
  const on = (room: Room, p: { x: number; z: number; yaw: number } | null, height: number, side = 0) => {
    if (!p) return;
    const q = front(p, 0, side);
    spot(room, q.x, height, q.z);
  };

  const long = (room: Room) => (room.w > room.h ? 0 : Math.PI / 2);
  /** Halls people walk into first. */
  const hallOf = (place: PlaceId, room: Room, x: number, z: number) => {
    const south = -room.r * T, north = south - room.h * T;
    if (place === "liner") {
      // The hull was torn open here: what is left of the grand staircase hall.
      put(room, "bar", x - 5.2, z - 0.6, Math.PI / 2, 0, 1, true);
      put(room, "telegraph", x + 6.4, z + 2.6, -Math.PI / 2, 0, 1, true);
      put(room, "sofa", x + 6.6, z - 1.2, -Math.PI / 2, 0, 1, true);
      put(room, "roundtable", x + 5, z - 1.4, 0, 0, 1, true);
      for (const s of [-1, 1]) put(room, "column", x + s * 3, z - 0.4, 0, 0, 1, true);
      put(room, "chains", x - 6, z + 3, 0.4, 0, 1, true);
      h.props.push({ kind: "chandelier", x, y: CEILING, z: z - 0.4, yaw: 0.4, scale: 1.2, room: room.id }, { kind: "rug", x, y: 0.012, z: z - 0.4, yaw: Math.PI / 2, scale: 1.4, room: room.id });
      for (const s of [-1, 1]) h.props.push({ kind: "lifebuoy", x: x + s * (T * 2.5 - 0.11), y: 1.6, z: z + 1.6, yaw: (-s * Math.PI) / 2, scale: 1, room: room.id }, { kind: "cagelamp", x: x + s * (T * 2.5 - 0.11), y: 1.85, z: z - 2.8, yaw: (-s * Math.PI) / 2, scale: 1, room: room.id });
      spot(room, x + 5, 0.76, z - 1.4);
      spot(room, x - 5.2, 1.16, z);
    } else if (place === "clinic") {
      put(room, "desk", x - 3.6, z - 2.6, 0, 0, 1, true);
      for (const [dx, yaw] of [[4.4, 0], [5.4, 0.12], [6.4, -0.1]]) put(room, "chair", x + dx, z - 3.9, yaw, 0, 1, true);
      put(room, "wheelchair", x + 2.6, z + 1.9, 2.6, 0, 1, true);
      put(room, "gurney", x - 6.5, z + 1.4, 0, 0, 1, true);
      put(room, "drip", x - 5.6, z + 2.3, 0, 0, 1, true);
      put(room, "cabinet", x + 7, z + 0.4, -Math.PI / 2, 0, 1, true);
      for (const s of [-1, 1]) h.props.push({ kind: "tubelight", x: x + s * 3.4, y: CEILING, z, yaw: 0, scale: 1, room: room.id });
      h.props.push({ kind: "wallcross", x: x + 1.2, y: 2.3, z: north + WALL / 2 + 0.01, yaw: 0, scale: 1.4, room: room.id });
      spot(room, x - 3.2, 1.1, z - 2.6);
      spot(room, x + 5.4, 0.48, z - 3.9);
    } else {
      // The merry-go-round still has its horses. A round deck, as boxes.
      const cz = z - 0.6;
      for (const [w, d] of [[3.75, 1.5], [2.95, 2.75], [1.5, 3.75]]) h.blocks.push({ x0: x - w, x1: x + w, z0: cz - d, z1: cz + d, tall: false });
      h.blocks.push({ x0: x - 0.95, x1: x + 0.95, z0: cz - 0.95, z1: cz + 0.95, tall: true });
      h.props.push({ kind: "platform", x, y: 0, z: cz, yaw: 0, scale: 1, room: room.id }, { kind: "canopy", x, y: 0, z: cz, yaw: 0, scale: 1, room: room.id });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2, r = i % 2 ? 2.2 : 3.1;
        h.props.push({ kind: "pony", x: x + Math.sin(a) * r, y: 0.24 + (i % 3) * 0.12, z: cz + Math.cos(a) * r, yaw: a + Math.PI / 2, scale: 0.9, room: room.id });
      }
      put(room, "booth", x - 8.6, z + 3.2, Math.PI / 2, 0, 1, true);
      put(room, "fortune", x + 9.4, z - 4.6, -Math.PI / 4, 0, 1, true);
      put(room, "clownhead", x + 9, z + 4.6, -2.3, 0, 1, true);
      put(room, "waxA", x - 9.4, z - 5.4, 0.7, 0, 1, true);
      h.props.push({ kind: "balloons", x: x - 7.6, y: 0, z: z + 5.6, yaw: 0, scale: 1, room: room.id });
      for (const s of [-1, 1]) for (const dz of [-3, 2]) h.props.push({ kind: "bulbs", x: x + s * (T * 3.5 - 0.11), y: 1.9, z: z + dz, yaw: (-s * Math.PI) / 2, scale: 1.3, room: room.id });
      spot(room, x - 8.45, 0.98, z + 3.6);
      spot(room, x + 8.4, 0, z + 1);
    }
  };
  /** Rain, dead grass, and those who were never collected. */
  const courtyard = (room: Room, x: number, z: number) => {
    const w = room.w * T, d = room.h * T;
    put(room, "deadtree", x + 0.4, z, 0.6, 0, 1, true);
    put(room, "statue", x - w * 0.24, z + d * 0.16, 0.8);
    for (let i = 0; i < 9; i++) if (put(room, "grave", x + (i % 3 - 1) * 1.5 + w * 0.22, z - d * 0.3 + Math.floor(i / 3) * 1.7, (i * 7 % 3 - 1) * 0.12) && rng.chance(0.3)) spot(room, x + (i % 3 - 1) * 1.5 + w * 0.22, 0, z - d * 0.3 + Math.floor(i / 3) * 1.7 + 0.5);
    put(room, "streetlamp", x - w * 0.36, z - d * 0.3, 0.6);
    put(room, "wheelchair", x - w * 0.3, z - d * 0.05, 1.3);
    against(room, "lounger");
    for (let i = 0; i < 16; i++) h.props.push({ kind: "weed", x: x + rng.range(-0.47, 0.47) * w, y: room.floor, z: z + rng.range(-0.47, 0.47) * d, yaw: rng.range(0, 6), scale: rng.range(0.5, 1.1), room: room.id });
    spot(room, x + 1.2, 0, z + 0.8);
  };
  /** Rows of the same thing, with an aisle in the middle. */
  const rows = (room: Room, kind: PropKind, pitch: number, each: (x: number, z: number, yaw: number, i: number) => void) => {
    const { x, z } = roomCenter(room), along = room.w >= room.h, length = (along ? room.w : room.h) * T, breadth = (along ? room.h : room.w) * T, deep = SIZE[kind]![1];
    const n = Math.floor((length - 0.8) / pitch);
    let i = 0;
    for (const side of breadth > 5 ? [-1, 1] : [rng.chance(0.5) ? 1 : -1]) for (let k = 0; k < n; k++) {
      const a = (k - (n - 1) / 2) * pitch, b = side * (breadth / 2 - deep - WALL / 2 - 0.05);
      const px = along ? x + a : x + b, pz = along ? z + b : z + a, yaw = along ? (side > 0 ? Math.PI : 0) : side > 0 ? -Math.PI / 2 : Math.PI / 2;
      if (rng.chance(0.14) || !put(room, kind, px, pz, yaw)) continue;
      each(px, pz, yaw, i++);
    }
  };
  const elsewhere = (room: Room, x: number, z: number, area: number) => {
    const w = room.w * T, d = room.h * T;
    switch (room.kind) {
      case "cabin": {
        const bed = against(room, "bunk", 24);
        on(room, bed, 0.52, 0.2);
        if (area > 5) on(room, against(room, "bunk"), 0.52, -0.3);
        against(room, "locker");
        on(room, against(room, "nightstand"), 0.6);
        if (rng.chance(0.5)) against(room, "suitcase");
        if (rng.chance(0.4)) hang(room, "lifebuoy", 1.6, 0.4);
        return true;
      }
      case "berths":
        rows(room, "bunk", 2.25, (px, pz, _, i) => i % 2 || spot(room, px, 0.52, pz));
        against(room, "locker");
        against(room, "locker");
        spot(room, x, 0, z);
        return true;
      case "mess":
        for (const s of w > 7 || d > 7 ? [-1, 1] : [0]) {
          const px = room.w > room.h ? x + s * w * 0.24 : x, pz = room.w > room.h ? z : z + s * d * 0.24;
          if (!put(room, "table", px, pz, Math.PI / 2 - long(room))) continue;
          spot(room, px, 0.8, pz);
          for (const k of [-1, 1]) put(room, "chair", px + k * (room.w > room.h ? 0.9 : 0.5), pz + k * (room.w > room.h ? 0.4 : 0.9), room.w > room.h ? (-k * Math.PI) / 2 : k > 0 ? Math.PI : 0);
        }
        on(room, against(room, "bar", 16), 1.16, 0.4);
        against(room, "crate");
        return true;
      case "galley":
        on(room, against(room, "stove", 16), 0.95);
        for (let i = 0; i < 3; i++) on(room, against(room, "counter"), 0.94, rng.range(-0.5, 0.5));
        against(room, "barrel");
        return true;
      case "bridge":
        // The wheel faces a wall of portholes that show nothing.
        if (put(room, "telegraph", x - 0.9, z - d * 0.2, 0)) spot(room, x - 0.2, 0, z - d * 0.12);
        on(room, against(room, "desk", 16), 1.1, 0.6);
        on(room, against(room, "nightstand"), 0.6);
        against(room, "shelf");
        for (let i = 0; i < 3; i++) hang(room, "porthole", 1.6, 0.45);
        return true;
      case "hold":
        for (let i = 0; i < 2 + area / 2; i++) {
          const p = against(room, rng.pick(["crate", "crate", "barrel"] as const));
          if (p) {
            if (i % 2) on(room, p, 0.83);
            else if (rng.chance(0.4)) h.props.push({ kind: "crate", ...p, yaw: p.yaw + rng.range(-0.3, 0.3), y: room.floor + 0.8, scale: 0.9, room: room.id });
          }
        }
        put(room, "chains", x + rng.range(-1, 1), z + rng.range(-1, 1), 0);
        spot(room, x + w * 0.2, 0, z + d * 0.2);
        return true;
      case "engine":
        for (const s of w > 11 ? [-1, 0, 1] : [-1, 1]) put(room, "engine", x + s * 4.1, z + 0.4, 0);
        for (let i = 0; i < 4; i++) hang(room, "valve", 1.35, 0.7);
        for (let i = 0; i < 3; i++) hang(room, "pipes", 2.3, 0.9);
        on(room, against(room, "crate"), 0.82);
        on(room, against(room, "barrel"), 0.86);
        against(room, "locker");
        spot(room, x + 2, 0, z - d * 0.32);
        spot(room, x - 2, 0, z - d * 0.34);
        return true;
      case "ward":
        rows(room, "wardbed", 1.9, (px, pz, yaw, i) => {
          const q = front({ x: px, z: pz, yaw }, -0.7, 0.8);
          if (i % 2 ? put(room, "drip", q.x, q.z, yaw) : put(room, "nightstand", q.x, q.z, yaw) && rng.chance(0.6)) {
            if (!(i % 2)) spot(room, q.x, 0.6, q.z);
          }
          if (i % 3 === 1) spot(room, px, 0.6, pz);
        });
        if (area >= 6) put(room, "screen", x, z, long(room) + 0.1 > 1 ? 0 : Math.PI / 2);
        if (rng.chance(0.5)) against(room, "wheelchair");
        hang(room, "wallcross", 2.2, 0.3);
        return true;
      case "theatre":
        if (put(room, "optable", x, z, 0, 0, 1, true)) spot(room, x, 0.84, z + 0.5);
        h.props.push({ kind: "oplamp", x, y: room.floor + CEILING, z, yaw: 0, scale: 1.1, room: room.id });
        on(room, against(room, "cabinet"), 1.52);
        on(room, against(room, "trolley"), 0.78);
        against(room, "drip");
        if (area > 5) against(room, "gurney");
        on(room, against(room, "sink"), 0.92);
        return true;
      case "morgue":
        on(room, against(room, "morgue", 30), 0, 1.4);
        if (area > 5) against(room, "morgue", 20);
        put(room, "gurney", x + rng.range(-0.8, 0.8), z + rng.range(-0.8, 0.8), rng.pick([0, Math.PI / 2]));
        on(room, against(room, "gurney"), 0, 0.6);
        on(room, against(room, "sink"), 0.92);
        spot(room, x + 1.2, 0, z + 1.2);
        return true;
      case "hydro":
        rows(room, "tub", 1.75, (px, pz, _, i) => i % 2 || spot(room, px, 0.84, pz));
        hang(room, "pipes", 2.3, 0.9);
        on(room, against(room, "chair"), 0.48);
        return true;
      case "shock":
        put(room, "shockchair", x, z - 0.2, rng.pick([0, Math.PI / 2, Math.PI]));
        on(room, against(room, "cabinet"), 1.16);
        on(room, against(room, "nightstand"), 0.6);
        against(room, "screen");
        return true;
      case "pharmacy":
        for (let i = 0; i < 3; i++) on(room, against(room, "cabinet"), [1.52, 1.16, 0.8][i]);
        on(room, against(room, "counter"), 0.94);
        against(room, "drip");
        return true;
      case "office":
        on(room, against(room, "desk", 16), 1.1, 0.7);
        on(room, against(room, "armchair"), 0.5);
        against(room, "cabinet");
        against(room, "shelf");
        h.props.push({ kind: "rug", x, y: 0.012, z, yaw: 0, scale: 0.9, room: room.id });
        spot(room, x, 0, z + 1);
        return true;
      case "midway":
        for (let i = 0; i < area / 4; i++) on(room, against(room, "booth", 10), 0.98, rng.range(-0.6, 0.6));
        if (area > 9 && put(room, "clownhead", x, z, rng.range(0, 6))) spot(room, x + 1.3, 0, z + 0.4);
        on(room, against(room, "fortune"), 0, 0.8);
        h.props.push({ kind: "balloons", x: x + w * 0.3, y: room.floor, z: z - d * 0.3, yaw: 1, scale: 1, room: room.id });
        spot(room, x - w * 0.2, 0, z + d * 0.2);
        return true;
      case "waxworks":
        // They stand around, and all of them look at the door.
        for (let i = 0; i < 2 + area / 1.7; i++) {
          const px = x + rng.range(-0.5, 0.5) * (w - 1.4), pz = z + rng.range(-0.5, 0.5) * (d - 1.4), door = h.doors.find((o) => o.rooms.includes(room.id))!;
          put(room, rng.pick(["waxA", "waxB", "waxC"] as const), px, pz, Math.atan2(door.x - px, door.z - pz));
        }
        on(room, against(room, "sofa"), 0.48, 0.3);
        on(room, against(room, "roundtable", 14, 0, 0.4), 0.76);
        spot(room, x, 0, z);
        spot(room, x + w * 0.25, 0, z - d * 0.2);
        return true;
      case "train":
        put(room, "cart", x - w * 0.18, z, Math.PI / 2);
        put(room, "cart", x + w * 0.2, z + 0.1, Math.PI / 2);
        on(room, against(room, "clownhead", 16), 0, 1.2);
        for (let i = 0; i < 3; i++) against(room, rng.pick(["waxA", "waxB", "waxC"] as const), 10, 0, 0.1);
        spot(room, x + w * 0.2, 0.52, z + 0.1);
        spot(room, x - w * 0.3, 0, z - d * 0.3);
        return true;
      case "dressing":
        hang(room, "mirror", 1.5, 0.4);
        hang(room, "mirror", 1.5, 0.4);
        on(room, against(room, "nightstand"), 0.6);
        on(room, against(room, "desk"), 1.1, -0.6);
        against(room, "wardrobe");
        against(room, rng.pick(["waxB", "waxC"] as const), 12, 0, 0.1);
        spot(room, x, 0, z);
        return true;
      case "backstage":
        for (let i = 0; i < 2; i++) on(room, against(room, "crate"), 0.82);
        against(room, "cart", 12);
        against(room, "clownhead");
        against(room, "barrel");
        spot(room, x + 0.4, 0, z);
        return true;
      case "mirrors":
        maze(room);
        return true;
      default: return false;
    }
  };
  /** Glass walls on a 1.5 m grid: a perfect maze, then a few shortcuts. */
  const maze = (room: Room) => {
    const g = T / 2, gw = room.w * 2, gh = room.h * 2, x0 = room.c * T, z1 = -room.r * T, open = new Set<string>(), seen = new Set<number>([0]), stack = [0];
    const key = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`;
    const near = (k: number) => {
      const c = k % gw, r = Math.floor(k / gw);
      return [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < gw && b < gh).map(([a, b]) => b * gw + a);
    };
    while (stack.length) {
      const k = stack.at(-1)!, free = near(k).filter((n) => !seen.has(n));
      if (!free.length) stack.pop();
      else {
        const n = rng.pick(free);
        seen.add(n);
        open.add(key(k, n));
        stack.push(n);
      }
    }
    // A door opens between two cells: nothing may stand right behind it.
    for (const d of h.doors.filter((o) => o.rooms.includes(room.id))) {
      const c = (d.x - x0) / g, r = (z1 - d.z) / g, pair = d.alongX ? [Math.round(c) - 1, Math.round(c)].map((k) => (r < 0.5 ? 0 : gh - 1) * gw + k) : [Math.round(r) - 1, Math.round(r)].map((k) => k * gw + (c < 0.5 ? 0 : gw - 1));
      open.add(key(pair[0], pair[1]));
    }
    for (let k = 0; k < gw * gh; k++) for (const n of near(k)) {
      if (n < k || open.has(key(k, n)) || rng.chance(0.24)) continue;
      const c = k % gw, r = Math.floor(k / gw), side = n === k + 1, px = x0 + (c + (side ? 1 : 0.5)) * g, pz = z1 - (r + (side ? 0.5 : 1)) * g;
      h.blocks.push(side ? { x0: px - 0.06, x1: px + 0.06, z0: pz - g / 2, z1: pz + g / 2, tall: true } : { x0: px - g / 2, x1: px + g / 2, z0: pz - 0.06, z1: pz + 0.06, tall: true });
      h.props.push({ kind: "mirrorpane", x: px, y: room.floor, z: pz, yaw: side ? Math.PI / 2 : 0, scale: 1, room: room.id });
    }
    for (let i = 0; i < 2 + room.w * room.h * 0.3; i++) spot(room, x0 + (rng.int(0, gw - 1) + 0.5) * g, 0, z1 - (rng.int(0, gh - 1) + 0.5) * g);
  };

  for (const room of h.rooms) {
    const { x, z } = roomCenter(room), area = room.w * room.h;
    if (room.kind === "corridor") {
      const steps = (r: number) => r >= h.stairs.from && r < h.stairs.to;
      for (let r = room.r; r < room.r + room.h; r++) for (let c = room.c; c < room.c + room.w; c++) {
        if (h.tiles[r * h.cols + c] !== room.id || steps(r)) continue;
        const cx = (c + 0.5) * T, cz = -(r + 0.5) * T, tile = { ...room, c, r, w: 1, h: 1, floor: r >= h.stairs.to ? LOW : 0 };
        const solid = [[0, 1, 0], [-1, 0, Math.PI / 2], [0, -1, Math.PI], [1, 0, -Math.PI / 2]].filter(([dc, dr]) => {
          const o = c + dc < 0 || c + dc >= h.cols || r + dr < 0 || r + dr >= h.rows ? -1 : h.tiles[(r + dr) * h.cols + c + dc];
          const wx = cx + (dc * T) / 2, wz = cz - (dr * T) / 2;
          return (o < 0 || h.rooms[o].kind !== "corridor") && !h.doors.some((d) => Math.abs(d.x - wx) < 0.2 && Math.abs(d.z - wz) < 0.2);
        });
        if (!solid.length) continue;
        const [dc, dr, yaw] = rng.pick(solid), wx = cx + dc * (T / 2 - 0.11), wz = cz - dr * (T / 2 - 0.11);
        const roll = rng.next();
        const { lamp, hung, stray } = HALLS[h.place];
        if (roll < 0.3) h.props.push(lamp === "tubelight" ? { kind: lamp, x: cx, y: tile.floor + CEILING, z: cz, yaw: h.tiles[r * h.cols + c + 1] === room.id && c + 1 < h.cols ? Math.PI / 2 : 0, scale: 1, room: room.id } : { kind: lamp, x: wx, y: tile.floor + 1.85, z: wz, yaw, scale: 1, room: room.id });
        else if (roll < 0.48) h.props.push({ kind: hung.length > 1 ? rng.pick(hung) : hung[0], x: wx, y: tile.floor + 1.65, z: wz, yaw, scale: 1, room: room.id });
        else if (roll < 0.6) put(tile, rng.pick(stray), cx + dc * (T / 2 - 0.5), cz - dr * (T / 2 - 0.5), yaw);
        else if (roll < 0.72) h.props.push({ kind: rng.pick(["coral", "weed", "shells"] as const), x: wx - dc * 0.25, y: tile.floor, z: wz + dr * 0.25, yaw, scale: rng.range(0.7, 1.2), room: room.id });
        if (rng.chance(0.05)) spot(tile, cx + dc * 0.9, 0, cz - dr * 0.9);
      }
      continue;
    }
    if (room.kind === "lobby" && h.place !== "hotel") {
      hallOf(h.place, room, x, z);
      continue;
    }
    if (room.kind === "lobby") {
      put(room, "desk", x - 4.6, z - 2.2, Math.PI / 2, 0, 1, true);
      h.props.push({ kind: "keyboard", x: x - T * 2.5 + 0.12, y: 1.45, z: z - 2.2, yaw: Math.PI / 2, scale: 1, room: room.id });
      for (const s of [-1, 1]) {
        put(room, "column", x + s * 3.1, z + 2.4, 0, 0, 1, true);
        put(room, "column", x + s * 3.1, z - 2.6, 0, 0, 1, true);
      }
      put(room, "sofa", x + 5.4, z + 1.2, -Math.PI / 2, 0, 1, true);
      put(room, "roundtable", x + 5.1, z - 1.4, 0, 0, 1, true);
      put(room, "plant", x + 6.8, z + 5, 0, 0, 1, true);
      put(room, "plant", x - 6.8, z + 5, 0, 0, 1, true);
      put(room, "trolley", x - 5.4, z + 3, Math.PI / 2, 0, 1, true);
      put(room, "clock", x + 7.1, z - 4.3, -Math.PI / 2, 0, 1, true);
      h.props.push({ kind: "chandelier", x, y: CEILING, z, yaw: 0.4, scale: 1.25, room: room.id });
      h.props.push({ kind: "rug", x, y: 0.012, z, yaw: Math.PI / 2, scale: 1.7, room: room.id });
      for (const s of [-1, 1]) h.props.push({ kind: "sconce", x: x + s * (T * 2.5 - 0.11), y: 1.85, z: z + 1.8, yaw: -s * Math.PI / 2, scale: 1, room: room.id });
      spot(room, x + 5.1, 0.76, z - 1.4);
      spot(room, x - 4.6, 1.08, z - 1.3);
      continue;
    }
    if (room.kind === "court") {
      courtyard(room, x, z);
      continue;
    }
    // A few rooms keep a working lamp; every room keeps traces of the sea.
    const { lamp, hung } = HALLS[h.place];
    if (rng.chance(0.55)) {
      if (lamp === "tubelight" && room.kind !== "theatre") h.props.push({ kind: lamp, x: x + rng.range(-0.5, 0.5), y: room.floor + CEILING, z, yaw: room.w > room.h ? Math.PI / 2 : 0, scale: 1, room: room.id });
      else hang(room, lamp, 1.85, 0.3);
    }
    if (room.kind !== "mirrors" && room.kind !== "train") for (let i = 0; i < area / 7; i++) hang(room, rng.chance(0.25) ? "mirror" : hung.length > 1 ? rng.pick(hung) : hung[0], 1.62, 0.5);
    const kind = room.kind;
    if (elsewhere(room, x, z, area)) {
      // Furnished by its own hand.
    } else if (kind === "bedroom" || kind === "suite") {
      const bed = against(room, "bed", 24);
      if (bed) for (const s of [-1, 1]) {
        const q = front(bed, -0.78, s * 1.2);
        if (put(room, "nightstand", q.x, q.z, bed.yaw) && rng.chance(0.65)) spot(room, q.x, 0.6, q.z);
      }
      on(room, bed, 0.62, 0.3);
      against(room, "wardrobe");
      if (rng.chance(0.6)) on(room, against(room, "armchair"), 0.5);
      if (kind === "suite") {
        on(room, against(room, "roundtable", 14, 0, 0.5), 0.76);
        against(room, "sofa");
        h.props.push({ kind: "rug", x, y: 0.012, z, yaw: 0, scale: 1, room: room.id });
      }
      if (rng.chance(0.4)) against(room, "suitcase");
      if (rng.chance(0.3)) against(room, "radiator");
    } else if (kind === "bathroom") {
      on(room, against(room, "bathtub", 20), 0.55, 0.5);
      on(room, against(room, "sink"), 0.92);
      hang(room, "mirror", 1.6, 0.4);
    } else if (kind === "dining" || kind === "ballroom") {
      h.props.push({ kind: "chandelier", x, y: CEILING, z, yaw: rng.range(0, 3), scale: kind === "ballroom" ? 1.5 : 1.1, room: room.id });
      if (kind === "ballroom") {
        h.props.push({ kind: "rug", x, y: 0.012, z, yaw: room.w > room.h ? 0 : Math.PI / 2, scale: 1.9, room: room.id });
        const w = (room.w * T) / 2 - 1.5, d = (room.h * T) / 2 - 1.5;
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(room, "column", x + sx * w, z + sz * d, 0);
        on(room, against(room, "piano", 20, 0, 0.4), 1.02);
        on(room, against(room, "statue"), 0, 0.6);
        against(room, "bar");
      }
      for (let i = 0; i < area / (kind === "dining" ? 1.3 : 2.6); i++) {
        const tx = x + rng.range(-0.5, 0.5) * (room.w * T - 3.4), tz = z + rng.range(-0.5, 0.5) * (room.h * T - 3.4);
        if (Math.hypot(tx - x, tz - z) < 1.3 && kind === "ballroom") continue;
        if (!put(room, "roundtable", tx, tz, rng.range(0, 6))) continue;
        if (rng.chance(0.55)) spot(room, tx, 0.76, tz);
        for (let k = 0, a = rng.range(0, 6); k < 3; k++, a += 2.1) put(room, "chair", tx + Math.sin(a) * 1.02, tz + Math.cos(a) * 1.02, Math.round((a + Math.PI) / (Math.PI / 2)) * (Math.PI / 2));
      }
    } else if (kind === "kitchen") {
      on(room, against(room, "stove", 16), 0.95);
      for (let i = 0; i < 3; i++) on(room, against(room, "counter"), 0.94, rng.range(-0.5, 0.5));
      against(room, "shelf");
      if (put(room, "table", x, z, room.w > room.h ? 0 : Math.PI / 2)) spot(room, x, 0.8, z);
    } else if (kind === "library") {
      for (let i = 0; i < area / 1.4; i++) against(room, "shelf", 6);
      on(room, against(room, "armchair", 10, 0, 0.9), 0.5);
      if (put(room, "table", x, z, room.w > room.h ? 0 : Math.PI / 2)) spot(room, x + 0.4, 0.8, z);
      h.props.push({ kind: "rug", x, y: 0.012, z, yaw: 0, scale: 0.9, room: room.id });
      spot(room, x, 0, z + 1);
    } else if (kind === "music") {
      if (put(room, "piano", x, z, rng.pick([0, 1, 2, 3]) * (Math.PI / 2))) spot(room, x, 1.02, z);
      for (let i = 0; i < 3; i++) on(room, against(room, "chair"), 0.48);
      on(room, against(room, "nightstand"), 0.6);
      h.props.push({ kind: "rug", x, y: 0.012, z, yaw: 0, scale: 1.1, room: room.id });
    } else if (kind === "laundry") {
      for (let i = 0; i < 4; i++) on(room, against(room, "washer"), 0.92);
      against(room, "shelf");
      against(room, "crate");
    } else if (kind === "storage") {
      for (let i = 0; i < 3; i++) on(room, against(room, "crate"), 0.82);
      against(room, "shelf");
      against(room, "barrel");
      against(room, "trolley");
      on(room, against(room, "suitcase"), 0.0, 0.7);
    } else if (kind === "boiler") {
      against(room, "boiler", 20);
      if (area > 6) against(room, "boiler");
      for (let i = 0; i < 3; i++) against(room, "barrel");
      hang(room, "pipes", 2.3, 0.9);
      hang(room, "pipes", 2.3, 0.9);
      on(room, against(room, "crate"), 0.82);
    } else if (kind === "spa") {
      for (let i = 0; i < 4; i++) on(room, against(room, "lounger", 10, 0, 0.15), 0.42);
      if (put(room, "bathtub", x, z, 0, 0, 1.35)) spot(room, x, 0.7, z);
      for (let i = 0; i < 3; i++) against(room, "plant");
      against(room, "statue");
    }
    for (let i = 0; i < area / 5; i++) {
      const p = { x: x + rng.range(-0.5, 0.5) * (room.w * T - 0.9), z: z + rng.range(-0.5, 0.5) * (room.h * T - 0.9) };
      h.props.push({ kind: rng.pick(["coral", "weed", "weed", "shells"] as const), ...p, y: room.floor, yaw: rng.range(0, 6), scale: rng.range(0.6, 1.25), room: room.id });
    }
    if (rng.chance(0.22)) {
      const p = { x: x + rng.range(-0.3, 0.3) * room.w * T, z: z + rng.range(-0.3, 0.3) * room.h * T };
      put(room, "debris", p.x, p.z, rng.pick([0, Math.PI / 2]));
    }
  }

  // The breaker sits in the boiler room, or the deepest room there is.
  const deep = h.rooms.find((o) => ["boiler", "engine"].includes(o.kind) && !o.locked) ?? h.rooms.filter((o) => !o.locked && !["corridor", "lobby"].includes(o.kind)).sort((a, b) => a.floor - b.floor || b.r - a.r)[0];
  const place = hang(deep, "breaker", 1.4, 0.45, 60);
  if (place) h.breaker = { ...front(place, 0.35), y: deep.floor + 1.4, room: deep.id };
  const den = h.rooms.find((o) => ["backstage", "storage", "laundry"].includes(o.kind) && !o.locked) ?? deep, heart = roomCenter(den);
  h.nest = { x: heart.x, y: den.floor, z: heart.z, room: den.id };

  // Exit signs point the shortest way back at every corridor crossing.
  const toward = exitField(h);
  for (const room of h.rooms.filter((o) => o.kind === "corridor")) for (let r = room.r; r < room.r + room.h; r++) for (let c = room.c; c < room.c + room.w; c++) {
    if (h.tiles[r * h.cols + c] !== room.id || (r >= h.stairs.from && r < h.stairs.to) || (c * 3 + r) % 4) continue;
    const dir = toward(c, r);
    if (!dir) continue;
    const y = (r >= h.stairs.to ? LOW : 0) + 2.55;
    h.props.push({ kind: "exit", x: (c + 0.5) * T, y, z: -(r + 0.5) * T, yaw: Math.atan2(dir[0], dir[1]), scale: 1, room: room.id });
  }
}

/** Direction (x, z) of the next tile on the way out, for corridor tiles. */
function exitField(h: Hotel) {
  const dist = new Map<number, number>(), hall = (c: number, r: number) => c >= 0 && r >= 0 && c < h.cols && r < h.rows && h.tiles[r * h.cols + c] >= 0 && h.rooms[h.tiles[r * h.cols + c]].kind === "corridor";
  const queue: [number, number][] = [];
  for (const d of h.doors.filter((o) => o.rooms.includes(0))) {
    const c = Math.floor(d.x / T), r = Math.round(-d.z / T);
    dist.set(r * h.cols + c, 0);
    queue.push([c, r]);
  }
  const near = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (queue.length) {
    const [c, r] = queue.shift()!;
    for (const [dc, dr] of near) if (hall(c + dc, r + dr) && !dist.has((r + dr) * h.cols + c + dc)) {
      dist.set((r + dr) * h.cols + c + dc, dist.get(r * h.cols + c)! + 1);
      queue.push([c + dc, r + dr]);
    }
  }
  return (c: number, r: number): [number, number] | null => {
    const here = dist.get(r * h.cols + c);
    if (here === undefined) return null;
    if (!here) return [0, 1];
    const next = near.find(([dc, dr]) => dist.get((r + dr) * h.cols + c + dc) === here - 1);
    return next ? [next[0], -next[1]] : null;
  };
}

// --- Lookups ----------------------------------------------------------------
const bucket = (x: number, z: number) => (Math.floor(-z / T) + 64) * 256 + Math.floor(x / T) + 64;
function index(h: Hotel) {
  for (const box of [...h.walls, ...h.blocks]) {
    const seen = new Set<number>();
    for (let x = box.x0; ; x = Math.min(box.x1, x + T)) {
      for (let z = box.z0; ; z = Math.min(box.z1, z + T)) {
        seen.add(bucket(x, z));
        if (z >= box.z1) break;
      }
      if (x >= box.x1) break;
    }
    for (const k of seen) {
      const list = h.buckets.get(k);
      if (list) list.push(box);
      else h.buckets.set(k, [box]);
    }
  }
}
const NONE: Box[] = [];
export function around(h: Hotel, x: number, z: number, visit: (b: Box) => void, reach = 0.6) {
  const seen = new Set<number>();
  for (const dx of [-reach, reach]) for (const dz of [-reach, reach]) {
    const k = bucket(x + dx, z + dz);
    if (seen.has(k)) continue;
    seen.add(k);
    for (const box of h.buckets.get(k) ?? NONE) visit(box);
  }
}
/** Pushes a disc out of everything solid. Closed doors are passed in as boxes. */
export function slide(h: Hotel, p: { x: number; z: number }, radius: number, shut: readonly Box[]) {
  let touched = false;
  const push = (b: Box) => {
    const cx = Math.max(b.x0, Math.min(b.x1, p.x)), cz = Math.max(b.z0, Math.min(b.z1, p.z));
    let dx = p.x - cx, dz = p.z - cz;
    const d = Math.hypot(dx, dz);
    if (d >= radius) return;
    touched = true;
    if (d < 1e-6) {
      const sides = [p.x - b.x0, b.x1 - p.x, p.z - b.z0, b.z1 - p.z], near = sides.indexOf(Math.min(...sides));
      dx = near === 0 ? -1 : near === 1 ? 1 : 0;
      dz = near === 2 ? -1 : near === 3 ? 1 : 0;
      p.x += dx * (sides[near] + radius);
      p.z += dz * (sides[near] + radius);
      return;
    }
    p.x += (dx / d) * (radius - d);
    p.z += (dz / d) * (radius - d);
  };
  for (let pass = 0; pass < 2; pass++) {
    around(h, p.x, p.z, push);
    shut.forEach(push);
  }
  return touched;
}
const crosses = (b: Box, x: number, z: number, dx: number, dz: number) => {
  let t0 = 0, t1 = 1;
  for (const [o, d, lo, hi] of [[x, dx, b.x0, b.x1], [z, dz, b.z0, b.z1]]) {
    if (Math.abs(d) < 1e-9) {
      if (o < lo || o > hi) return false;
      continue;
    }
    let a = (lo - o) / d, c = (hi - o) / d;
    if (a > c) [a, c] = [c, a];
    t0 = Math.max(t0, a);
    t1 = Math.min(t1, c);
    if (t0 > t1) return false;
  }
  return true;
};
/** Nothing tall stands between two points. */
export function sees(h: Hotel, ax: number, az: number, bx: number, bz: number, shut: readonly Box[]) {
  const dx = bx - ax, dz = bz - az, steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (T * 0.45)));
  const seen = new Set<number>();
  for (let i = 0; i <= steps; i++) {
    const k = bucket(ax + (dx * i) / steps, az + (dz * i) / steps);
    if (seen.has(k)) continue;
    seen.add(k);
    for (const b of h.buckets.get(k) ?? NONE) if (b.tall && crosses(b, ax, az, dx, dz)) return false;
  }
  return !shut.some((b) => crosses(b, ax, az, dx, dz));
}

function buildNav(h: Hotel): Nav {
  const x0 = 0, z0 = -h.rows * T, cols = (h.cols * T) / NAV, rows = (h.rows * T + SOUTH) / NAV;
  const nav: Nav = { cols, rows, x0, z0, free: new Uint8Array(cols * rows), door: new Uint8Array(cols * rows), floor: new Float32Array(cols * rows) };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = x0 + (i + 0.5) * NAV, z = z0 + (j + 0.5) * NAV, k = j * cols + i;
    const inside = z < 0 ? tileAt(h, x, z) >= 0
      : (x > h.pier.x0 && x < h.pier.x1 && z < h.pier.z1) || (x > h.boat.x0 && x < h.boat.x1 && z > h.boat.z0 && z < h.boat.z1);
    if (!inside) continue;
    let clear = true;
    around(h, x, z, (b) => {
      const dx = x - Math.max(b.x0, Math.min(b.x1, x)), dz = z - Math.max(b.z0, Math.min(b.z1, z));
      if (dx * dx + dz * dz < 0.32 ** 2) clear = false;
    });
    nav.free[k] = clear ? 1 : 0;
    nav.floor[k] = floorAt(h, x, z);
  }
  for (const d of h.doors) for (let j = -2; j <= 2; j++) {
    // One open lane through the middle of each doorway.
    const i = Math.floor((d.x - x0) / NAV), k = Math.floor((d.z - z0) / NAV);
    for (const side of [0, -1]) {
      const c = d.alongX ? i : i + j, r = d.alongX ? k + j : k + side;
      if (d.alongX && side) continue;
      const cell = r * cols + c;
      if (cell < 0 || cell >= cols * rows) continue;
      const x = x0 + (c + 0.5) * NAV, z = z0 + (r + 0.5) * NAV;
      if (Math.abs(d.alongX ? z - d.z : x - d.x) > 0.55) continue;
      if (Math.abs(d.alongX ? x - d.x : z - d.z) > 0.3) continue;
      nav.free[cell] = 1;
      nav.door[cell] = d.id + 1;
    }
  }
  return nav;
}
export const cellAt = (n: Nav, x: number, z: number) => {
  const i = Math.floor((x - n.x0) / NAV), j = Math.floor((z - n.z0) / NAV);
  return i < 0 || j < 0 || i >= n.cols || j >= n.rows ? -1 : j * n.cols + i;
};
export const cellCenter = (n: Nav, k: number) => ({ x: n.x0 + ((k % n.cols) + 0.5) * NAV, z: n.z0 + (Math.floor(k / n.cols) + 0.5) * NAV });
/** The nearest free cell, searched outwards. */
export function freeCell(n: Nav, x: number, z: number, allowed: (k: number) => boolean = () => true) {
  const k = cellAt(n, x, z);
  if (k >= 0 && n.free[k] && allowed(k)) return k;
  for (let ring = 1; ring < 8; ring++) for (let j = -ring; j <= ring; j++) for (let i = -ring; i <= ring; i++) {
    if (Math.max(Math.abs(i), Math.abs(j)) !== ring) continue;
    const q = cellAt(n, x + i * NAV, z + j * NAV);
    if (q >= 0 && n.free[q] && allowed(q)) return q;
  }
  return -1;
}
/** A* over the navigation grid. `cost` returns extra seconds for a door, or Infinity. */
export function findPath(n: Nav, from: number, to: number, cost: (door: number) => number, allowed?: (k: number) => boolean): number[] | null {
  if (from < 0 || to < 0) return null;
  const size = n.cols * n.rows, g = new Float32Array(size).fill(Infinity), came = new Int32Array(size).fill(-1);
  const heap: number[] = [], f = new Float32Array(size), tx = to % n.cols, ty = Math.floor(to / n.cols);
  const guess = (k: number) => {
    const dx = Math.abs((k % n.cols) - tx), dy = Math.abs(Math.floor(k / n.cols) - ty);
    return Math.max(dx, dy) + 0.414 * Math.min(dx, dy);
  };
  const push = (k: number) => {
    let i = heap.push(k) - 1;
    while (i) {
      const p = (i - 1) >> 1;
      if (f[heap[p]] <= f[k]) break;
      heap[i] = heap[p];
      i = p;
    }
    heap[i] = k;
  };
  const pop = () => {
    const top = heap[0], last = heap.pop()!;
    if (!heap.length) return top;
    let i = 0;
    for (;;) {
      let c = i * 2 + 1;
      if (c >= heap.length) break;
      if (c + 1 < heap.length && f[heap[c + 1]] < f[heap[c]]) c++;
      if (f[heap[c]] >= f[last]) break;
      heap[i] = heap[c];
      i = c;
    }
    heap[i] = last;
    return top;
  };
  g[from] = 0;
  f[from] = guess(from);
  push(from);
  while (heap.length) {
    const k = pop();
    if (k === to) {
      const path = [k];
      for (let p = came[k]; p >= 0; p = came[p]) path.push(p);
      return path.reverse();
    }
    const x = k % n.cols, y = Math.floor(k / n.cols);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if ((!dx && !dy) || x + dx < 0 || x + dx >= n.cols || y + dy < 0 || y + dy >= n.rows) continue;
      const q = k + dx + dy * n.cols;
      if (!n.free[q] || (allowed && !allowed(q))) continue;
      if (dx && dy && (!n.free[k + dx] || !n.free[k + dy * n.cols])) continue;
      let price = dx && dy ? 1.414 : 1;
      if (n.door[q] && n.door[q] !== n.door[k]) price += cost(n.door[q] - 1);
      // Rounded like the stored value, or equal paths would look shorter forever.
      const total = Math.fround(g[k] + price);
      if (total >= g[q]) continue;
      g[q] = total;
      came[q] = k;
      f[q] = total + guess(q);
      push(q);
    }
  }
  return null;
}
/** Every room can be entered from the pier, locked ones through their door. */
function validate(h: Hotel) {
  const n = h.nav, start = freeCell(n, h.entrance.x, 3), seen = new Uint8Array(n.free.length);
  if (start < 0) return false;
  const queue = [start];
  seen[start] = 1;
  for (let i = 0; i < queue.length; i++) {
    const k = queue[i], x = k % n.cols;
    for (const d of [1, -1, n.cols, -n.cols]) {
      const q = k + d;
      if (q < 0 || q >= seen.length || seen[q] || !n.free[q] || (Math.abs(d) === 1 && Math.floor(q / n.cols) !== Math.floor(k / n.cols)) || x < 0) continue;
      seen[q] = 1;
      queue.push(q);
    }
  }
  // Cells furniture has cut off are not walkable after all.
  for (let k = 0; k < seen.length; k++) if (!seen[k]) n.free[k] = 0;
  for (const room of h.rooms) {
    let free = 0;
    for (let k = 0; k < n.free.length; k++) if (n.free[k]) {
      const { x, z } = cellCenter(n, k);
      if (tileAt(h, x, z) === room.id) free++;
    }
    if (free < 6) return false;
  }
  // Loot must be within arm's reach of somewhere to stand.
  h.spots = h.spots.filter((s) => {
    const k = freeCell(n, s.x, s.z), p = k >= 0 ? cellCenter(n, k) : null;
    return p && Math.hypot(p.x - s.x, p.z - s.z) < 1.35 && tileAt(h, p.x, p.z) === s.room;
  });
  const b = freeCell(n, h.breaker.x, h.breaker.z);
  return b >= 0 && h.breaker.room > 0 && h.spots.length >= 14;
}
