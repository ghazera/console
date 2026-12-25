// Deterministic 60 Hz simulation. It knows nothing of three.js, pads or sound:
// the view reads the state and the events, bots drive it the same way players do.
import { ITEMS, LOOT, nightAt, type ItemKind, type Night, type Tide, type Tool, type Upgrade, type Ware, type Weather } from "./defs";
import {
  Rng, buildHotel, CEILING, cellCenter, DOOR, floorAt, freeCell, LOW, sees, slide, T, tileAt, type Box, type Hotel, type PlaceId,
} from "./hotel";
import { stepMonsters, wake, type Monster } from "./monsters";

export const DT = 1 / 60;
export const EYE = 1.62;
const CROUCH = 0.92, RADIUS = 0.27;

export interface Intent {
  /** Strafe and forward, -1..1. */
  mx: number;
  my: number;
  /** Radians to turn this tick. */
  turn: number;
  tilt: number;
  run: boolean;
  /** Held. */
  use: boolean;
  /** Pressed this tick. */
  crouch: boolean;
  drop: boolean;
  lamp: boolean;
  call: boolean;
  tool: boolean;
  /** Next thing on the belt. */
  swap: boolean;
}
export const idle = (): Intent => ({ mx: 0, my: 0, turn: 0, tilt: 0, run: false, use: false, crouch: false, drop: false, lamp: false, call: false, tool: false, swap: false });

export interface Item {
  id: number;
  kind: ItemKind;
  value: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  vy: number;
  /** -1 lying around, otherwise the player carrying it in the bag. */
  bag: number;
  /** Players dragging a heavy piece. */
  held: number[];
  banked: boolean;
  /** Seconds it keeps ringing. */
  ring: number;
  room: number;
  /** Which locked door a key opens, or whose helmet this is. */
  link: number;
  /** Gone for good: eaten, or a key that did its work. */
  lost: boolean;
  /** Monster running away with it, or -1. */
  thief: number;
}
export type Target =
  | { type: "item" | "door" | "ally"; id: number; hold: number }
  | { type: "breaker" | "lever"; id: 0; hold: number };
/** Held: hanging from the ceiling by hands that are not theirs. */
export type PlayerState = "up" | "caught" | "held" | "down" | "wisp";
export interface Player {
  id: number;
  state: PlayerState;
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  yaw: number;
  pitch: number;
  /** 0 standing .. 1 crouched. */
  low: number;
  crouch: boolean;
  running: boolean;
  stamina: number;
  winded: boolean;
  lamp: boolean;
  battery: number;
  air: number;
  /** Water above the feet, in metres. */
  depth: number;
  under: boolean;
  swim: boolean;
  bag: number[];
  heavy: number;
  target: Target | null;
  progress: number;
  /** The button must be released between two actions. */
  spent: boolean;
  stun: number;
  /** Seconds left in the current state (caught, down). */
  clock: number;
  bleed: number;
  helped: number;
  by: Monster["kind"] | "sea" | null;
  /** The very one that did it, or -1. */
  foe: number;
  /** What hangs on the belt, and which one is at hand. */
  belt: Record<Tool, number>;
  tool: Tool;
  /** Seconds of serum left. */
  boost: number;
  whistle: number;
  /** Radius of the last sounds made, fades quickly. */
  noise: number;
  quiet: number;
  stride: number;
  fear: number;
  wind: number;
  sonar: number;
  aboard: boolean;
  stats: { value: number; saves: number; falls: number; loud: number; metres: number };
}
export interface DoorState {
  open: boolean;
  swing: number;
  locked: boolean;
  broken: boolean;
}
export interface Flare {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  left: number;
}
/** A clockwork monkey, clapping until its spring gives out. */
export interface Toy extends Flare {
  yaw: number;
}
export interface Jelly {
  x: number;
  z: number;
  y: number;
  ax: number;
  az: number;
  bx: number;
  bz: number;
  phase: number;
  spark: number;
}
export type Cue =
  | "step" | "splash" | "pick" | "drop" | "break" | "ring" | "door" | "shut" | "locked" | "unlock" | "smash" | "pound" | "lamp" | "empty" | "call"
  | "decoy" | "caught" | "down" | "revive" | "wisp" | "return" | "bank" | "heavy" | "grip" | "flare" | "shock" | "power" | "powerout" | "bell" | "horn"
  | "lever" | "leave" | "listen" | "waltz" | "heard" | "stomp" | "clack" | "ding" | "spotted" | "burn" | "vanish" | "lunge" | "surge" | "bite" | "pearl"
  | "quota" | "gasp" | "wake" | "wind" | "crouch" | "sonar" | "creak"
  | "weep" | "scream" | "breath" | "grab" | "struggle" | "free" | "glare" | "scan" | "beg" | "gulp" | "laugh" | "giggle" | "nip" | "snatch"
  | "charm" | "toy" | "wound" | "serum" | "swap" | "squeak";
export interface Happening {
  cue: Cue;
  x: number;
  y: number;
  z: number;
  /** Player concerned, or -1. */
  who: number;
  amount: number;
}
export interface Noise {
  x: number;
  z: number;
  radius: number;
  who: number;
}
export interface Outcome {
  haul: number;
  quota: number;
  won: boolean;
  aboard: boolean[];
  /** Coins left for the shop. */
  gain: number;
  pearl: boolean;
}
export interface World {
  seed: number;
  rng: Rng;
  number: number;
  night: Night;
  hotel: Hotel;
  players: Player[];
  items: Item[];
  doors: DoorState[];
  shut: Box[];
  monsters: Monster[];
  jellies: Jelly[];
  flares: Flare[];
  toys: Toy[];
  /** Captures the lucky eye can still turn away. */
  charm: number;
  upgrades: ReadonlySet<Upgrade>;
  time: number;
  /** Tide clock, 0..1; the pearl makes it run faster. */
  tide: number;
  rush: number;
  water: number;
  power: number;
  haul: number;
  quota: number;
  warned: number;
  /** Counts down once the boat casts off. */
  leaving: number;
  outcome: Outcome | null;
  events: Happening[];
  noises: Noise[];
  /** Half the horizontal field of view, for what counts as being watched. */
  fov: number;
  /** Quiet period granted after a capture. */
  mercy: number;
  pearlLifted: boolean;
}

/** Tide height for a share of the night: slow, then relentless. */
export function seaLevel(tide: number) {
  const marks: [number, number][] = [[0, -3.1], [0.3, -2.5], [0.55, -1.3], [0.74, -0.05], [0.9, 0.62], [1, 1.15], [1.2, 2.6]];
  for (let i = 1; i < marks.length; i++) if (tide <= marks[i][0]) {
    const [a, x] = marks[i - 1], [b, y] = marks[i];
    return x + ((y - x) * (tide - a)) / (b - a);
  }
  return 2.6;
}

export interface Trip {
  place?: PlaceId;
  weather?: Weather;
  wares?: Partial<Record<Ware, number>>;
}
export function createWorld(seed: number, number: number, count: number, upgrades: Iterable<Upgrade> = [], fov = 0.56, tide: Tide = 1, trip: Trip = {}): World {
  const night = nightAt(number, count, tide, trip.place, trip.weather), hotel = buildHotel(seed, night.plan), rng = new Rng(seed ^ 0x5bd1e995);
  const own = new Set(upgrades);
  const mid = hotel.entrance.x;
  // The hold is shared out, one thing at a time.
  const share = (id: number, kind: Ware) => Math.floor(((trip.wares?.[kind] ?? 0) + count - 1 - id) / count);
  const players = Array.from({ length: count }, (_, id): Player => ({
    id, state: "up", x: mid + (count > 1 ? (id ? 0.7 : -0.7) : 0), y: 0, z: 7.7, vx: 0, vz: 0, yaw: 0, pitch: 0, low: 0, crouch: false, running: false,
    stamina: 1, winded: false, lamp: true, battery: 1, air: 1, depth: 0, under: false, swim: false, bag: [], heavy: -1, target: null, progress: 0, spent: false,
    stun: 0, clock: 0, bleed: 1, helped: 0, by: null, foe: -1,
    belt: { flare: (number > 1 ? 1 : 0) + (own.has("flares") ? 2 : 0), monkey: share(id, "monkey"), serum: share(id, "serum"), pass: share(id, "pass") }, tool: "flare", boost: 0, whistle: 0, noise: 0, quiet: 9, stride: 0, fear: 0,
    wind: count > 1 ? 0 : 1, sonar: 0, aboard: true, stats: { value: 0, saves: 0, falls: 0, loud: 0, metres: 0 },
  }));
  const w: World = {
    seed, rng, number, night, hotel, players, items: [], doors: [], shut: [], monsters: [], jellies: [], flares: [], toys: [], charm: own.has("charm") ? 1 : 0, upgrades: own, time: 0, tide: 0, rush: 1,
    water: seaLevel(0), power: 0, haul: 0, quota: night.quota, warned: 0, leaving: 0, outcome: null, events: [], noises: [], fov, mercy: 0, pearlLifted: false,
  };
  w.doors = hotel.doors.map((d) => {
    const open = d.rooms.includes(0) || (!d.locked && rng.chance(0.3));
    return { open, swing: open ? 1 : 0, locked: d.locked, broken: false };
  });
  refreshDoors(w);
  for (const p of players) settle(p);
  stock(w);
  // Jellyfish drift along the corridors, always leaving room to pass.
  const halls = hotel.rooms.filter((o) => o.kind === "corridor" && o.floor === LOW), spa = hotel.rooms.filter((o) => ["spa", "ballroom", "laundry", "hydro", "engine", "hold", "train"].includes(o.kind) && !o.locked);
  for (let i = 0; i < night.jellyfish; i++) {
    const room = i % 2 && spa.length ? rng.pick(spa) : rng.pick(halls), side = rng.chance(0.5) ? 0.75 : -0.75;
    const wide = room.w >= room.h, at = rng.range(0.15, 0.85), span = Math.min(4, ((wide ? room.w : room.h) * T) / 3);
    const cx = (room.c + (wide ? at * room.w : room.w / 2)) * T, cz = -(room.r + (wide ? room.h / 2 : at * room.h)) * T;
    w.jellies.push({
      x: cx, z: cz, y: LOW + 1.7, phase: rng.range(0, 6.28), spark: 0,
      ax: wide ? cx - span : cx + side, az: wide ? cz + side : cz - span, bx: wide ? cx + span : cx + side, bz: wide ? cz + side : cz + span,
    });
  }
  return w;
}

function stock(w: World) {
  const { hotel, rng, night } = w;
  const spawn = (kind: ItemKind, x: number, y: number, z: number, room: number, link = -1) => {
    const def = ITEMS[kind], value = Math.round(def.value * (kind === "pearl" || !def.value ? 1 : rng.range(0.85, 1.2) * night.worth));
    w.items.push({ id: w.items.length, kind, value, x, y, z, yaw: rng.range(0, 6.28), vy: 0, bag: -1, held: [], banked: false, ring: 0, room, link, lost: false, thief: -1 });
  };
  const spots = rng.shuffle([...hotel.spots]), used = new Set<(typeof spots)[number]>();
  const open = (room: number) => !hotel.rooms[room].locked;
  // Keys first, always in a room that can be entered, on the upper level when possible.
  hotel.doors.forEach((d) => {
    if (!d.locked) return;
    const free = spots.filter((s) => !used.has(s) && open(s.room) && hotel.rooms[s.room].kind !== "lobby");
    const s = free.find((o) => hotel.rooms[o.room].floor === 0) ?? free[0];
    used.add(s);
    spawn("key", s.x, s.y, s.z, s.room, d.id);
  });
  const locked = spots.filter((s) => !open(s.room)), rest = spots.filter((s) => !used.has(s) && open(s.room));
  const perRoom = new Map<number, number>();
  let left = night.loot;
  for (const s of [...locked, ...rest]) {
    if (!left) break;
    const room = hotel.rooms[s.room], n = perRoom.get(s.room) ?? 0;
    if (n >= (room.locked ? 3 : 2)) continue;
    perRoom.set(s.room, n + 1);
    const deep = room.floor === LOW ? 1 : 0;
    const odds = LOOT.map((k) => {
      const def = ITEMS[k];
      return def.odds[deep] * (def.rooms?.includes(room.kind) ? 3.2 : 1) * (def.home ? (def.home === hotel.place ? 1.8 : 0.2) : 1) * (room.locked ? (def.value / 45) ** 2 : 1);
    });
    let roll = rng.next() * odds.reduce((a, b) => a + b, 0), k = 0;
    while ((roll -= odds[k]) > 0 && k < odds.length - 1) k++;
    spawn(LOOT[k], s.x, s.y, s.z, s.room);
    left--;
  }
  // Heavy pieces stand on the floor of the larger rooms, deep ones first.
  const halls = rng.shuffle(hotel.rooms.filter((o) => !["corridor", "lobby", "bathroom", "mirrors", "court"].includes(o.kind) && !o.locked)).sort((a, b) => a.floor - b.floor);
  const floorSpot = (room: (typeof halls)[number]) => {
    const x = (room.c + rng.range(0.3, 0.7) * room.w) * T, z = -(room.r + rng.range(0.3, 0.7) * room.h) * T;
    return cellCenter(hotel.nav, freeCell(hotel.nav, x, z, (k) => {
      const p = cellCenter(hotel.nav, k);
      return tileAt(hotel, p.x, p.z) === room.id;
    }));
  };
  night.heavy.forEach((kind, i) => {
    const room = halls[i * 2 + (i ? 0 : hotel.rooms.length > 30 ? 0 : 1)] ?? halls[i], p = floorSpot(room);
    spawn(kind, p.x, room.floor, p.z, room.id);
  });
  if (night.pearl) {
    const room = hotel.rooms.find((o) => o.kind === "ballroom" && !o.locked) ?? halls.sort((a, b) => b.r - a.r)[0], p = floorSpot(room);
    spawn("pearl", p.x, room.floor, p.z, room.id);
  }
}

// --- Helpers shared with the monsters ---------------------------------------
export const emit = (w: World, cue: Cue, at: { x: number; y?: number; z: number }, who = -1, amount = 1) =>
  w.events.push({ cue, x: at.x, y: at.y ?? 0, z: at.z, who, amount });
export function noise(w: World, x: number, z: number, radius: number, who = -1) {
  w.noises.push({ x, z, radius, who });
  const p = w.players[who];
  if (p) {
    p.noise = Math.max(p.noise, radius);
    p.quiet = 0;
    if (radius > 8) p.stats.loud++;
  }
}
export function refreshDoors(w: World) {
  w.shut = [];
  w.hotel.doors.forEach((d, i) => {
    const s = w.doors[i];
    if (s.open || s.broken) return;
    const a = DOOR / 2, b = 0.07;
    w.shut.push({ x0: d.x - (d.alongX ? a : b), x1: d.x + (d.alongX ? a : b), z0: d.z - (d.alongX ? b : a), z1: d.z + (d.alongX ? b : a), tall: true });
  });
}
export const onBoat = (w: World, x: number, z: number) => {
  const { x0, x1, z0, z1 } = w.hotel.boat;
  return x > x0 && x < x1 && z > z0 && z < z1;
};
export const eyeOf = (p: Player) => p.y + EYE - p.low * (EYE - CROUCH);
export const facing = (p: { yaw: number }) => ({ x: -Math.sin(p.yaw), z: -Math.cos(p.yaw) });
/** Angle between where a player looks and a point, ignoring height. */
export function offAxis(p: Player, x: number, z: number) {
  const a = Math.atan2(-(x - p.x), -(z - p.z)) - p.yaw;
  return Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
}
export const lampOn = (p: Player) => p.state === "up" && p.lamp && p.battery > 0;
/** The boat is the only safe place. */
export const reachable = (w: World, p: Player) => p.state === "up" && p.z < 0.4 && w.leaving <= 0;

/** How long each of them takes its time. */
export const SCENE: Partial<Record<Monster["kind"], number>> = { listener: 2.3, bellboy: 2.4, double: 2.2, eel: 1.9, bride: 2.6, watcher: 2.5, mask: 2.5 };
export function capture(w: World, p: Player, m: Monster) {
  if (p.state !== "up") return;
  if (w.charm > 0) {
    // The eye breaks instead of the diver.
    w.charm--;
    w.mercy = 15;
    p.stun = 0.5;
    emit(w, "charm", p, p.id);
    return;
  }
  p.state = "caught";
  p.clock = SCENE[m.kind] ?? 2;
  p.by = m.kind;
  p.foe = m.id;
  p.yaw = Math.atan2(-(m.x - p.x), -(m.z - p.z));
  p.pitch = m.kind === "listener" ? 0.42 : m.kind === "eel" ? -0.3 : 0.05;
  p.vx = p.vz = 0;
  p.stats.falls++;
  release(w, p);
  w.mercy = 15;
  emit(w, "caught", p, p.id);
}
/** Hands close around the helmet and pull. Whoever fights back, or has a friend, gets loose. */
export function seize(w: World, p: Player, m: Monster) {
  if (p.state !== "up" || w.mercy > 0) return;
  p.state = "held";
  p.clock = HOLD_FOR;
  p.helped = 0;
  p.by = m.kind;
  p.foe = m.id;
  p.vx = p.vz = 0;
  p.spent = true;
  release(w, p);
  emit(w, "grab", p, p.id);
}
export const HOLD_FOR = 7.5;
function loosen(w: World, p: Player, by = p.id) {
  p.state = "up";
  p.by = null;
  p.stun = 0.45;
  p.helped = 0;
  p.spent = true;
  const m = w.monsters.find((o) => o.id === p.foe);
  if (m) Object.assign(m, { mood: "sated", clock: 0, prey: -1 });
  emit(w, "free", p, p.id, by === p.id ? 1 : 2);
}
/** Puts something useful in the hand when the belt runs out of what was there. */
export function settle(p: Player, from = 0) {
  const kinds = Object.keys(p.belt) as Tool[], at = kinds.indexOf(p.tool);
  if (!from && p.belt[p.tool]) return;
  for (let i = 1; i <= kinds.length; i++) {
    const next = kinds[(at + i) % kinds.length];
    if (p.belt[next]) return void (p.tool = next);
  }
}
function fall(w: World, p: Player) {
  p.state = "down";
  p.bleed = 1;
  p.helped = 0;
  p.clock = 0;
  p.crouch = false;
  for (const id of p.bag) {
    const item = w.items[id];
    if (ITEMS[item.kind].fragile) item.value = Math.round(item.value * 0.5);
  }
  emit(w, "down", p, p.id);
}
function release(w: World, p: Player) {
  if (p.heavy < 0) return;
  const item = w.items[p.heavy];
  item.held = item.held.filter((id) => id !== p.id);
  p.heavy = -1;
}
function rise(w: World, p: Player, at?: { x: number; z: number }) {
  p.state = "up";
  p.by = null;
  p.foe = -1;
  p.air = Math.max(p.air, 0.6);
  p.battery = Math.max(p.battery, 0.25);
  p.stamina = 1;
  p.stun = 0;
  p.pitch = 0;
  if (at) {
    p.x = at.x;
    p.z = at.z;
    p.yaw = 0;
    p.battery = 1;
    p.air = 1;
  }
  emit(w, at ? "return" : "revive", p, p.id);
}
export const bagSize = (w: World) => (w.upgrades.has("bag") ? 6 : 4);
export const bagUsed = (w: World, p: Player) => p.bag.reduce((n, id) => n + ITEMS[w.items[id].kind].bulk, 0);
/** Beached at low tide, the boat floats up once the sea reaches its keel. */
export const boatLift = (w: World) => Math.max(0, w.water + 0.7);
const lever = (w: World) => ({ x: w.hotel.entrance.x + 0.6, y: 1.12, z: w.hotel.boat.z0 + 5.3 });
export const leverAt = lever;

/** What the player's hand would act on. */
function aim(w: World, p: Player): Target | null {
  if (p.state !== "up" || p.stun > 0) return null;
  const eye = eyeOf(p);
  let best: Target | null = null, score = 1;
  const offer = (x: number, y: number, z: number, reach: number, cone: number, bonus: number, target: () => Target, hidden = true) => {
    const dx = x - p.x, dz = z - p.z, flat = Math.hypot(dx, dz), d = Math.hypot(flat, (y - eye) * 0.7);
    if (d > reach) return;
    const turn = flat < 0.35 ? 0.2 : offAxis(p, x, z), tip = Math.abs(Math.atan2(y - eye, Math.max(0.3, flat)) - p.pitch);
    const off = Math.hypot(turn, tip * 0.45);
    if (off > cone) return;
    const s = off / cone * 0.7 + (d / reach) * 0.3 - bonus;
    if (s >= score) return;
    if (hidden && !sees(w.hotel, p.x, p.z, x, z, w.shut)) return;
    score = s;
    best = target();
  };
  for (const o of w.players) if (o !== p && (o.state === "down" || o.state === "held")) offer(o.x, o.y + (o.state === "held" ? 0.9 : 0.3), o.z, 2.2, 1.1, 0.5, () => ({ type: "ally", id: o.id, hold: o.state === "held" ? 0.7 : w.upgrades.has("kit") ? 1.5 : 3 }));
  const busy = p.heavy >= 0;
  if (!busy) for (const item of w.items) {
    if (item.banked || item.bag >= 0 || Math.abs(item.x - p.x) > 2.5 || Math.abs(item.z - p.z) > 2.5) continue;
    const heavy = !!ITEMS[item.kind].heavy;
    offer(item.x, item.y + (heavy ? 0.6 : 0.12), item.z, heavy ? 2 : 2.25, heavy ? 0.8 : 0.72, heavy ? 0 : 0.12, () => ({ type: "item", id: item.id, hold: heavy ? 0.35 : 0 }));
  }
  w.hotel.doors.forEach((d, i) => {
    if (w.doors[i].broken || Math.abs(d.x - p.x) > 2.2 || Math.abs(d.z - p.z) > 2.2) return;
    offer(d.x, d.floor + 1.2, d.z, 2, 0.75, w.doors[i].open ? -0.25 : 0, () => ({ type: "door", id: i, hold: w.doors[i].locked ? 0.7 : 0 }), false);
  });
  if (!w.power) offer(w.hotel.breaker.x, w.hotel.breaker.y, w.hotel.breaker.z, 1.9, 0.7, 0.05, () => ({ type: "breaker", id: 0, hold: 1.2 }), false);
  const l = lever(w), alone = w.players.every((o) => o.state === "wisp" || o.aboard);
  if (w.leaving <= 0 && w.time > 20) offer(l.x, l.y, l.z, 1.9, 0.75, 0, () => ({ type: "lever", id: 0, hold: alone ? 1.4 : 4 }), false);
  return best;
}

function act(w: World, p: Player, t: Target) {
  if (t.type === "item") {
    const item = w.items[t.id], def = ITEMS[item.kind];
    if (def.heavy) {
      p.heavy = item.id;
      item.held.push(p.id);
      p.crouch = false;
      emit(w, "heavy", item, p.id);
      noise(w, item.x, item.z, 5, p.id);
      if (item.kind === "pearl" && !w.pearlLifted) {
        w.pearlLifted = true;
        w.rush = 1.45;
        w.power = 0;
        emit(w, "pearl", item, p.id);
        noise(w, item.x, item.z, 60);
        for (const m of w.night.monsters) wake(w, m.kind);
      }
      return;
    }
    if (bagUsed(w, p) + def.bulk > bagSize(w)) {
      emit(w, "locked", item, p.id, 0);
      return;
    }
    item.bag = p.id;
    item.ring = 0;
    item.thief = -1;
    p.bag.push(item.id);
    emit(w, "pick", item, p.id, item.value);
    noise(w, item.x, item.z, def.noisy ? 6 : 2.5, p.id);
  } else if (t.type === "door") {
    const d = w.hotel.doors[t.id], s = w.doors[t.id];
    if (s.locked) {
      const key = p.bag.find((id) => w.items[id].kind === "key" && w.items[id].link === t.id);
      if (key === undefined && p.belt.pass > 0) {
        // The skeleton key snaps in the lock, but the lock turns.
        p.belt.pass--;
        settle(p);
      } else if (key === undefined) {
        emit(w, "locked", d, p.id);
        noise(w, d.x, d.z, 4, p.id);
        return;
      }
      if (key !== undefined) {
        p.bag = p.bag.filter((id) => id !== key);
        Object.assign(w.items[key], { banked: true, lost: true });
      }
      s.locked = false;
      emit(w, "unlock", d, p.id);
    }
    // Nobody shuts a door on somebody standing in it.
    if (s.open && w.players.some((o) => o.state !== "wisp" && Math.hypot(o.x - d.x, o.z - d.z) < 0.55)) return;
    s.open = !s.open;
    refreshDoors(w);
    emit(w, s.open ? "door" : "shut", { x: d.x, y: d.floor, z: d.z }, p.id);
    noise(w, d.x, d.z, p.crouch ? 2.5 : 5, p.id);
  } else if (t.type === "ally") {
    const o = w.players[t.id];
    if (o.state === "held") loosen(w, o, p.id);
    else rise(w, o);
    p.stats.saves++;
  } else if (t.type === "breaker") {
    if (w.night.weather === "dark") {
      // Lightning took the fuses tonight.
      emit(w, "locked", w.hotel.breaker, p.id);
      return;
    }
    w.power = 75;
    emit(w, "power", w.hotel.breaker, p.id);
    noise(w, w.hotel.breaker.x, w.hotel.breaker.z, 26);
  } else castOff(w);
}
function castOff(w: World) {
  if (w.leaving > 0 || w.outcome) return;
  w.leaving = 5;
  emit(w, "leave", lever(w));
}

function dropOne(w: World, p: Player) {
  if (p.heavy >= 0) {
    emit(w, "drop", p, p.id, 2);
    noise(w, p.x, p.z, 8, p.id);
    release(w, p);
    return;
  }
  const id = p.bag.pop();
  if (id === undefined) return;
  const item = w.items[id], def = ITEMS[item.kind], f = facing(p), spot = { x: p.x + f.x * 0.75, z: p.z + f.z * 0.75 };
  if (!sees(w.hotel, p.x, p.z, spot.x, spot.z, w.shut)) Object.assign(spot, { x: p.x, z: p.z });
  item.bag = -1;
  item.room = -1; // No longer where it was found: it falls.
  item.x = spot.x;
  item.z = spot.z;
  item.y = eyeOf(p) - 0.45;
  item.vy = 0;
  if (def.noisy) item.ring = 9;
}

export function step(w: World, intents: readonly Intent[]) {
  if (w.outcome) return;
  const { hotel } = w;
  w.time += DT;
  w.noises.length = 0;
  if (w.leaving <= 0) w.tide = Math.min(1.2, w.tide + (DT * w.rush) / w.night.length);
  w.water = seaLevel(w.tide);
  w.mercy = Math.max(0, w.mercy - DT);
  if (w.power > 0 && (w.power -= DT) <= 0) {
    w.power = 0;
    emit(w, "powerout", hotel.breaker);
  }
  // Bells mark the tide: the lower level goes, then the hotel, then the boat.
  [0.3, 0.55, 0.72, 0.86, 0.95].forEach((mark, i) => {
    if (w.tide >= mark && w.warned === i) {
      w.warned++;
      emit(w, i > 2 ? "horn" : "bell", { x: hotel.entrance.x, y: 3, z: 12 }, -1, i);
    }
  });
  w.doors.forEach((d) => (d.swing += ((d.open || d.broken ? 1 : 0) - d.swing) * Math.min(1, DT * 9)));

  w.players.forEach((p, i) => stepPlayer(w, p, w.leaving > 0 && p.aboard ? { ...idle(), turn: intents[i].turn, tilt: intents[i].tilt } : intents[i]));
  // Two brass helmets never fit in one place.
  const [a, b] = w.players;
  if (b && a.state === "up" && b.state === "up") {
    const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, over = 0.66 - d;
    if (over > 0) {
      const ux = d > 0.02 ? dx / d : 1, uz = d > 0.02 ? dz / d : 0, k = over / 2;
      for (const [p, s] of [[a, -1], [b, 1]] as const) {
        p.x += ux * k * s;
        p.z += uz * k * s;
        slide(hotel, p, RADIUS, w.shut);
      }
    }
  }
  stepItems(w);
  for (const f of w.flares) fly(w, f);
  w.flares = w.flares.filter((f) => f.left > 0);
  for (const t of w.toys) {
    fly(w, t);
    // Its cymbals carry far, and never quite on the beat.
    if (Math.floor(t.left * 2.2) !== Math.floor((t.left + DT) * 2.2)) {
      emit(w, "toy", t);
      noise(w, t.x, t.z, 19);
    }
  }
  w.toys = w.toys.filter((t) => t.left > 0);
  for (const j of w.jellies) {
    j.phase += DT * 0.16;
    j.spark = Math.max(0, j.spark - DT);
    const k = 0.5 + 0.5 * Math.sin(j.phase);
    j.x = j.ax + (j.bx - j.ax) * k;
    j.z = j.az + (j.bz - j.az) * k;
    j.y = Math.max(floorAt(hotel, j.x, j.z) + 1.55, Math.min(w.water + 0.5, floorAt(hotel, j.x, j.z) + 2.2)) + Math.sin(j.phase * 9) * 0.12;
    for (const p of w.players) if (p.state === "up" && j.spark <= 0 && p.low < 0.5 && Math.hypot(p.x - j.x, p.z - j.z) < 0.55) {
      j.spark = 2.5;
      p.stun = 1;
      p.battery = Math.max(0, p.battery - 0.18);
      p.vx = (p.x - j.x) * 5;
      p.vz = (p.z - j.z) * 5;
      emit(w, "shock", j, p.id);
      noise(w, p.x, p.z, 12, p.id);
    }
  }
  if (w.leaving <= 0) stepMonsters(w);

  if (w.leaving > 0) {
    if ((w.leaving -= DT) <= 0) finish(w);
  } else if (w.tide >= 1 || w.players.every((p) => p.state === "wisp")) castOff(w);
}

function stepPlayer(w: World, p: Player, input: Intent) {
  const { hotel } = w;
  p.noise = Math.max(0, p.noise - DT * 14);
  p.quiet += DT;
  p.whistle = Math.max(0, p.whistle - DT);
  p.sonar = Math.max(0, p.sonar - DT);
  p.aboard = onBoat(w, p.x, p.z);
  if (p.state === "caught") {
    if ((p.clock -= DT) <= 0) fall(w, p);
    return;
  }
  if (p.state === "held") {
    const floor = floorAt(hotel, p.x, p.z), from = w.monsters.find((o) => o.id === p.foe);
    if (from) {
      p.x += (from.x - p.x) * DT * 5;
      p.z += (from.z - p.z) * DT * 5;
    }
    p.y += (floor + 0.62 - p.y) * DT * 2.5;
    p.yaw += input.turn * 0.4;
    p.pitch += (0.62 - p.pitch) * DT * 4;
    p.helped = Math.max(0, p.helped - DT * 0.1);
    if (!input.use) p.spent = false;
    else if (!p.spent) {
      p.spent = true;
      p.helped += 0.1;
      emit(w, "struggle", p, p.id, p.helped);
      noise(w, p.x, p.z, 7, p.id);
    }
    if (p.helped >= 1) loosen(w, p);
    else if ((p.clock -= DT) <= 0) {
      p.stats.falls++;
      if (from) Object.assign(from, { mood: "sated", clock: 0, prey: -1 });
      fall(w, p);
    }
    return;
  }
  p.yaw += input.turn;
  p.pitch = Math.max(-1.35, Math.min(1.35, p.pitch + input.tilt));
  const norm = Math.max(1, Math.hypot(input.mx, input.my)), mx = input.mx / norm, my = input.my / norm;
  const f = facing(p), dirX = f.x * my - f.z * mx, dirZ = f.z * my + f.x * mx;

  if (p.state === "wisp") {
    // A drifting light: it cannot carry anything but it can scout and lure.
    p.x = Math.max(-6, Math.min(hotel.cols * T + 6, p.x + dirX * DT * (input.run ? 6 : 3.6)));
    p.z = Math.max(-hotel.rows * T - 4, Math.min(12, p.z + dirZ * DT * (input.run ? 6 : 3.6)));
    p.y += (Math.max(floorAt(hotel, p.x, p.z), w.water - 0.9) - p.y) * DT * 3;
    if (input.call && p.whistle <= 0) {
      p.whistle = 4;
      emit(w, "call", p, p.id, 2);
      noise(w, p.x, p.z, 15);
    }
    return;
  }
  const floor = p.z > 0 ? 0 : floorAt(hotel, p.x, p.z);
  if (p.state === "down") {
    p.depth = w.water - floor;
    p.y += (Math.max(floor, Math.min(w.water - 0.35, floor + CEILING - 1)) - p.y) * DT * 3;
    if (w.players.length === 1) {
      // Alone, the diver gets up once.
      if ((p.clock += DT) > 3.2) {
        if (p.wind > 0) {
          p.wind--;
          rise(w, p);
          emit(w, "wind", p, p.id);
        } else becomeWisp(w, p);
      }
      return;
    }
    p.bleed -= (DT / (w.upgrades.has("kit") ? 110 : 75)) * (p.depth > 1 ? 1.6 : 1);
    if (input.call && p.whistle <= 0) {
      p.whistle = 3;
      emit(w, "call", p, p.id, 1);
      noise(w, p.x, p.z, 14, p.id);
    }
    if (p.bleed <= 0) becomeWisp(w, p);
    return;
  }

  // On their feet.
  p.stun = Math.max(0, p.stun - DT);
  p.boost = Math.max(0, p.boost - DT);
  const dazed = p.stun > 0, cap = CEILING + floor;
  p.depth = p.aboard ? 0 : Math.max(0, w.water - floor);
  p.swim = p.depth > 1.35;
  if (input.crouch && p.heavy < 0) {
    p.crouch = !p.crouch;
    emit(w, "crouch", p, p.id);
  }
  const wants = Math.hypot(mx, my), tired = p.winded || p.stamina <= 0;
  p.running = input.run && wants > 0.3 && !tired && !p.crouch && p.heavy < 0 && !dazed;
  if (input.run && p.crouch && wants > 0.5 && !p.swim) p.crouch = false;
  p.low += ((p.crouch && !p.swim ? 1 : 0) - p.low) * Math.min(1, DT * 10);
  if (p.boost > 0) {
    p.stamina = 1;
    p.winded = false;
  } else if (p.running) {
    p.stamina -= DT / 7;
    if (p.stamina <= 0) {
      p.winded = true;
      emit(w, "gasp", p, p.id);
      noise(w, p.x, p.z, 5, p.id);
    }
  } else p.stamina = Math.min(1, p.stamina + DT / (wants > 0.2 ? 7 : 4.2));
  if (p.winded && p.stamina > 0.4) p.winded = false;

  let speed = p.crouch ? 1.35 : p.running ? 4.7 : 2.75;
  if (p.swim) speed = (input.run && !tired ? 2.7 : 2.05) * (w.upgrades.has("fins") ? 1.5 : 1);
  else speed *= 1 - 0.36 * Math.min(1, Math.max(0, p.depth - 0.2) / 1);
  speed *= 1 - 0.025 * Math.max(0, bagUsed(w, p) - 1);
  if (p.heavy >= 0) {
    const both = w.items[p.heavy].held.length > 1;
    if (ITEMS[w.items[p.heavy].kind].rolls) speed *= both ? 0.95 : 0.8;
    else if (w.upgrades.has("sled")) speed *= both ? 0.96 : w.players.length === 1 ? 0.88 : 0.64;
    else speed *= both ? 0.86 : w.players.length === 1 ? 0.72 : 0.44;
  }
  if (p.boost > 0) speed *= 1.12;
  if (dazed) speed = 0;
  const grip = Math.min(1, DT * (dazed ? 3 : p.swim ? 4 : 13));
  p.vx += (dirX * speed - p.vx) * grip;
  p.vz += (dirZ * speed - p.vz) * grip;
  const bx = p.x, bz = p.z;
  p.x += p.vx * DT;
  p.z += p.vz * DT;
  slide(hotel, p, RADIUS, w.shut);
  if (p.z > 0) {
    // Pier and deck: never off the edge.
    const deck = p.z > hotel.boat.z0 - 0.2 && p.z < hotel.boat.z0 + 0.4 ? hotel.pier : p.z >= hotel.boat.z0 ? hotel.boat : hotel.pier;
    p.x = Math.max(deck.x0 + 0.3, Math.min(deck.x1 - 0.3, p.x));
    p.z = Math.min(hotel.boat.z1 - 0.35, p.z);
  }
  const moved = Math.hypot(p.x - bx, p.z - bz);
  p.stats.metres += moved;
  // Vertical: walk, float, or dive while crouched.
  let y = floor;
  if (p.swim) y = p.crouch ? floor : Math.max(floor, Math.min(w.water - 1.42, cap - 1.8));
  p.y += (y - p.y) * Math.min(1, DT * (p.swim ? 3 : 14));
  p.under = p.z < 0 && eyeOf(p) < w.water - 0.02;
  const lungs = w.upgrades.has("air") ? 45 : 20;
  if (p.under) {
    const before = p.air;
    if (p.boost <= 0) p.air -= DT / lungs;
    if (before > 0.3 && p.air <= 0.3) emit(w, "gasp", p, p.id, 2);
    if (p.air <= 0) {
      p.air = 0;
      p.by = "sea";
      p.stats.falls++;
      release(w, p);
      fall(w, p);
      return;
    }
  } else p.air = Math.min(1, p.air + DT / 3);

  // Footsteps are the main thing the hotel hears.
  p.stride += moved;
  const pace = p.crouch ? 0.95 : p.running ? 1.65 : 1.25;
  if (p.stride > pace) {
    p.stride = 0;
    const wet = p.depth > 0.12, soft = w.upgrades.has("soles") ? 0.65 : 1;
    let loud = (p.crouch ? 1.4 : p.running ? 10.5 : 4.4) * soft;
    if (wet) loud = Math.max(loud, p.crouch ? 2.5 : p.swim ? 5 : p.running ? 12 : 6.5);
    if (p.heavy >= 0) {
      const rolls = ITEMS[w.items[p.heavy].kind].rolls;
      loud = Math.max(loud, rolls ? 9 : w.items[p.heavy].held.length > 1 ? 5.5 : 8);
      if (rolls) emit(w, "squeak", w.items[p.heavy], p.id);
    }
    if (p.running && p.bag.some((id) => ITEMS[w.items[id].kind].noisy)) {
      loud = Math.max(loud, 13);
      emit(w, "ring", p, p.id, 0.4);
    }
    emit(w, wet ? "splash" : "step", p, p.id, p.crouch ? 0.25 : p.running ? 1 : 0.55);
    noise(w, p.x, p.z, loud, p.id);
  }

  if (input.lamp) {
    if (p.battery > 0) {
      p.lamp = !p.lamp;
      emit(w, "lamp", p, p.id, p.lamp ? 1 : 0);
    } else emit(w, "empty", p, p.id);
  }
  if (p.lamp && p.battery > 0 && !p.aboard) {
    p.battery -= DT / (w.upgrades.has("battery") ? 330 : 195);
    if (p.battery <= 0) {
      p.battery = 0;
      emit(w, "empty", p, p.id);
    }
  }
  if (input.call && p.whistle <= 0) {
    p.whistle = 1.6;
    emit(w, "call", p, p.id, 0);
    noise(w, p.x, p.z, 13, p.id);
    if (w.upgrades.has("sonar")) {
      for (const o of w.players) o.sonar = 5;
      emit(w, "sonar", p, p.id);
    }
  }
  if (input.swap) {
    const before = p.tool;
    settle(p, 1);
    if (p.tool !== before) emit(w, "swap", p, p.id);
  }
  if (input.tool && p.belt[p.tool] > 0 && p.heavy < 0 && !dazed && p.tool !== "pass") {
    p.belt[p.tool]--;
    if (p.tool === "serum") {
      p.boost = 15;
      p.air = 1;
      emit(w, "serum", p, p.id);
    } else {
      const force = p.tool === "flare" ? 7.5 : 5.5, lift = Math.sin(p.pitch) * 7 + 2.2;
      const thrown = { x: p.x + f.x * 0.4, y: eyeOf(p) - 0.15, z: p.z + f.z * 0.4, vx: f.x * force + p.vx, vy: lift, vz: f.z * force + p.vz, left: 11 };
      if (p.tool === "flare") w.flares.push(thrown);
      else w.toys.push({ ...thrown, left: 13, yaw: p.yaw });
      emit(w, p.tool === "flare" ? "flare" : "wound", p, p.id);
    }
    settle(p);
  }
  if (input.drop) dropOne(w, p);

  // Hands.
  const next = aim(w, p);
  if (!next || !p.target || next.type !== p.target.type || next.id !== p.target.id) p.progress = 0;
  p.target = next;
  if (!input.use) {
    p.spent = false;
    p.progress = 0;
  } else if (next && !p.spent) {
    p.progress += DT;
    if (next.type === "ally") w.players[next.id].helped = p.progress / next.hold;
    if (p.progress >= next.hold) {
      p.spent = true;
      p.progress = 0;
      act(w, p, next);
      p.target = aim(w, p);
    }
  } else if (!next && p.heavy >= 0 && !p.spent) {
    p.spent = true;
    dropOne(w, p);
  }

  if (p.aboard) unload(w, p);
}

function becomeWisp(w: World, p: Player) {
  p.state = "wisp";
  const at = { x: p.x, z: p.z };
  for (const id of p.bag) {
    const a = w.rng.range(0, 6.28), item = w.items[id];
    item.bag = item.room = -1;
    item.x = at.x + Math.cos(a) * 0.5;
    item.z = at.z + Math.sin(a) * 0.5;
    slide(w.hotel, item, 0.12, w.shut);
    item.y = p.y + 0.3;
  }
  p.bag = [];
  w.items.push({ id: w.items.length, kind: "helmet", value: 0, x: at.x, y: p.y + 0.2, z: at.z, yaw: 0, vy: 0, bag: -1, held: [], banked: false, ring: 0, room: -1, link: p.id, lost: false, thief: -1 });
  emit(w, "wisp", p, p.id);
}
function bank(w: World, item: Item, who: number) {
  item.banked = true;
  item.held = [];
  item.bag = -1;
  const before = w.haul;
  w.haul += item.value;
  if (w.players[who]) w.players[who].stats.value += item.value;
  if (item.value) emit(w, "bank", { x: item.x, y: 0.6, z: item.z }, who, item.value);
  if (before < w.quota && w.haul >= w.quota) emit(w, "quota", { x: item.x, z: item.z }, who);
}
function unload(w: World, p: Player) {
  p.battery = Math.min(1, p.battery + DT / 3);
  // One piece at a time, so that each one is heard.
  if (!p.bag.length || w.time % 0.24 > DT) return;
  const id = p.bag.find((k) => w.items[k].kind !== "key");
  if (id === undefined) return;
  p.bag = p.bag.filter((k) => k !== id);
  const item = w.items[id];
  Object.assign(item, { x: w.hotel.entrance.x, z: w.hotel.boat.z0 + 2.2 });
  bank(w, item, p.id);
  if (item.kind === "helmet") rise(w, w.players[item.link], { x: w.hotel.entrance.x - 0.6, z: 7.8 });
}

function stepItems(w: World) {
  for (const item of w.items) {
    if (item.banked) continue;
    const def = ITEMS[item.kind];
    if (item.bag >= 0) {
      const p = w.players[item.bag];
      item.x = p.x;
      item.y = p.y + 0.8;
      item.z = p.z;
      continue;
    }
    if (item.thief >= 0) continue; // The thief moves it.
    if (item.held.length) {
      // A heavy piece follows its carriers like a weight on a rope.
      const bx = item.x, bz = item.z;
      for (const id of item.held) {
        const p = w.players[id], dx = p.x - item.x, dz = p.z - item.z, d = Math.hypot(dx, dz) || 1, slack = 0.92;
        if (d > slack) {
          const pull = (d - slack) / item.held.length;
          item.x += (dx / d) * pull;
          item.z += (dz / d) * pull;
        }
      }
      if (item.z < 0) slide(w.hotel, item, 0.3, w.shut);
      for (const id of [...item.held]) {
        const p = w.players[id], dx = p.x - item.x, dz = p.z - item.z, d = Math.hypot(dx, dz) || 1;
        if (d > 1.9) release(w, p);
        else if (d > 1.02 || d < 0.6) {
          const want = d > 1.02 ? 1.02 : 0.6, back = { x: item.x + (dx / d) * want, z: item.z + (dz / d) * want };
          p.x += (back.x - p.x) * 0.5;
          p.z += (back.z - p.z) * 0.5;
          slide(w.hotel, p, RADIUS, w.shut);
        }
      }
      const moved = Math.hypot(item.x - bx, item.z - bz);
      if (moved > 0.002) {
        const turn = Math.atan2(item.x - bx, item.z - bz) - item.yaw;
        item.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * 0.04;
      }
      const floor = floorAt(w.hotel, item.x, item.z);
      item.y += (floor + (item.held.length > 1 ? 0.34 : 0.1) - item.y) * Math.min(1, DT * 9);
      if (onBoat(w, item.x, item.z) && item.z > w.hotel.boat.z0 + 0.15) {
        const carriers = [...item.held];
        for (const id of carriers) w.players[id].heavy = -1;
        bank(w, item, carriers[0]);
      }
      continue;
    }
    // Things fall, land, and the noisy ones keep ringing.
    const floor = floorAt(w.hotel, item.x, item.z), rests = item.vy === 0 && item.y > floor + 0.02 && item.room >= 0;
    if (!rests && item.y > floor + 0.001) {
      item.vy -= 12 * DT;
      item.room = -1;
      item.y += item.vy * DT;
      if (item.y <= floor) {
        item.y = floor;
        const hard = item.vy < -2.5;
        item.vy = 0;
        emit(w, def.fragile && hard ? "break" : "drop", item, -1, def.heavy ? 2 : 1);
        noise(w, item.x, item.z, def.heavy ? 9 : 6);
        if (def.fragile && hard) item.value = Math.round(item.value * 0.45);
      }
    }
    if (item.ring > 0) {
      item.ring -= DT;
      if (Math.floor(item.ring * 2.5) !== Math.floor((item.ring + DT) * 2.5)) {
        emit(w, "ring", item, -1, 1);
        noise(w, item.x, item.z, 16);
      }
    }
  }
}

/** Thrown things: flares and toys. */
function fly(w: World, f: Flare) {
  f.left -= DT;
  const floor = f.z > 0 ? 0 : floorAt(w.hotel, f.x, f.z);
  f.vy -= 9 * DT;
  const before = { x: f.x, z: f.z };
  f.x += f.vx * DT;
  f.z += f.vz * DT;
  if (slide(w.hotel, f, 0.08, w.shut)) {
    f.vx = (f.x - before.x) * 20;
    f.vz = (f.z - before.z) * 20;
  }
  f.y += f.vy * DT;
  if (f.y < floor + 0.05) {
    f.y = floor + 0.05;
    if (f.vy < -1.5) {
      f.vy *= -0.3;
      noise(w, f.x, f.z, 9);
    } else f.vy = 0;
    f.vx *= 0.9;
    f.vz *= 0.9;
  }
  if (Math.floor(f.left) !== Math.floor(f.left + DT)) noise(w, f.x, f.z, 9);
}

function finish(w: World) {
  const aboard = w.players.map((p) => p.aboard && p.state !== "wisp"), lost = aboard.filter((a) => !a).length;
  const pearl = w.items.some((i) => i.kind === "pearl" && i.banked);
  const won = w.haul >= w.quota && (!w.night.pearl || pearl);
  w.outcome = { haul: w.haul, quota: w.quota, won, aboard, gain: won ? Math.max(0, w.haul - w.quota - lost * 40) + 40 : 0, pearl };
}
