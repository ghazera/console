// Saves. A world is a seed plus everything that was changed in it, so a file stays
// small. Two copies are kept: if the last one is damaged the one before still opens.
import { ITEMS, isItem, type ItemId } from "../data/items";
import { PIECES, type PieceId } from "../data/pieces";
import type { Rules } from "../data/rules";
import { packStory, type SavedStory } from "./story";
import { whole } from "../data/looks";
import { zeroSkills, type Hero, type Look, type Slots, type Stack, type World } from "./state";

export const VERSION = 1;
type PackedStack = [ItemId, number, number?] | 0;
export interface SavedHero {
  look: Look;
  at: [number, number, number, number];
  body: number[];
  meals: [ItemId, number][];
  bag: PackedStack[];
  gear: PackedStack[];
  held: number;
  home: [number, number, number] | null;
  skills: Record<string, number>;
  stats: Hero["stats"];
  /** Senses given to the signs. */
  words?: Hero["lexicon"];
}
export interface SavedWorld {
  version: number;
  seed: number;
  name: string;
  rules: Rules;
  time: number;
  day: number;
  dice: number;
  serial: number;
  heroes: SavedHero[];
  pieces: [number, PieceId, number, number, number, number, number, number, number, number, ItemId | 0, PackedStack[] | 0, [ItemId, number][] | 0][];
  marks: [number, number, number][];
  drops: [PackedStack, number, number, number][];
  graves: { owner: string; at: [number, number, number]; store: PackedStack[] }[];
  herds: [number, number, number, number][];
  beasts: [string, number, number, number, number, number, number][];
  /** Animals that follow somebody, and what has wheels. */
  pets?: [string, number, number, number, number, number, string, number, number, PackedStack[] | 0, number, number][];
  rigs?: [string, number, number, number, number, number, PackedStack[] | 0][];
  air: { sky: string; next: string; left: number }[];
  known: string[];
  unlocks: string[];
  traces: string[];
  met: string[];
  sites: number[];
  opened: number[];
  pins: World["pins"];
  flags: World["flags"];
  columns: boolean[];
  quiet: number;
  /** The explored map, eight squares to a byte. */
  seen?: string;
  story?: SavedStory;
}
const r2 = (v: number) => Math.round(v * 100) / 100;
const pack = (s: Stack | null): PackedStack => (s ? (s.wear === undefined ? [s.id, s.n] : [s.id, s.n, r2(s.wear)]) : 0);
const unpack = (s: PackedStack): Stack | null => (s && isItem(s[0]) && s[1] > 0 ? { id: s[0], n: Math.min(s[1], ITEMS[s[0]].stack), ...(s[2] === undefined ? {} : { wear: s[2] }) } : null);
const unpackAll = (list: PackedStack[], n: number): Slots => Array.from({ length: n }, (_, i) => unpack(list[i] ?? 0));

function packSeen(cells: Uint8Array) {
  let text = "";
  for (let i = 0; i < cells.length; i += 8) {
    let byte = 0;
    for (let k = 0; k < 8; k++) byte |= (cells[i + k] ? 1 : 0) << k;
    text += String.fromCharCode(byte);
  }
  return btoa(text);
}
/** Squares of the maps drawn when there were two halls, then four. */
const OLDER = [45 * 92, 45 * 168];
export function unpackSeen(packed: string, n: number) {
  // Maps drawn before the lower halls start further north.
  const text = atob(packed), cells = new Uint8Array(n), skip = n - (OLDER.find((k) => text.length === Math.ceil(k / 8)) ?? n);
  for (let i = 0; i + skip < n; i++) cells[i + skip] = (text.charCodeAt(i >> 3) >> (i & 7)) & 1;
  return cells;
}
export function packHero(h: Hero): SavedHero {
  // Somebody saved while down or gliding comes back on their feet.
  return {
    look: h.look, at: [r2(h.x), r2(h.y), r2(h.z), r2(h.yaw)], body: [h.health, h.stamina, h.thirst, h.rest, h.heat, h.wet, h.poison, h.bleed, h.infect, h.sprain, h.cosy].map(r2),
    meals: h.meals.map((m) => [m.id, Math.round(m.left)]), bag: h.bag.map(pack), gear: [h.gear.body, h.gear.head, h.gear.back].map(pack), held: h.held, home: h.home && [r2(h.home.x), r2(h.home.y), r2(h.home.z)],
    skills: Object.fromEntries(Object.entries(h.skills).map(([k, v]) => [k, r2(v)])), stats: { ...h.stats, metres: Math.round(h.stats.metres) }, words: h.lexicon,
  };
}
export function unpackHero(h: Hero, s: SavedHero) {
  h.look = whole(s.look);
  [h.x, h.y, h.z, h.yaw] = s.at;
  h.eyeYaw = h.yaw;
  h.airFrom = h.y;
  [h.health, h.stamina, h.thirst, h.rest, h.heat, h.wet, h.poison, h.bleed, h.infect, h.sprain, h.cosy] = s.body;
  h.health = Math.max(h.health, 12);
  h.meals = s.meals.filter(([id]) => isItem(id)).map(([id, left]) => ({ id, left }));
  h.bag = unpackAll(s.bag, h.bag.length);
  h.gear = { body: unpack(s.gear[0]), head: unpack(s.gear[1]), back: unpack(s.gear[2]) };
  h.held = s.held;
  h.home = s.home && { x: s.home[0], y: s.home[1], z: s.home[2] };
  h.skills = { ...zeroSkills(), ...s.skills } as Hero["skills"];
  h.stats = { ...h.stats, ...s.stats };
  h.lexicon = { ...s.words };
}
export function packWorld(w: World, away: SavedHero[]): SavedWorld {
  return {
    version: VERSION, seed: w.seed, name: w.name, rules: w.rules, time: r2(w.time), day: w.day, dice: w.dice.state, serial: w.serial,
    heroes: [0, 1].flatMap((i) => (w.heroes[i]?.here ? [packHero(w.heroes[i])] : away[i] ? [away[i]] : [])),
    pieces: [...w.pieces.values()].filter((p) => !p.doomed).map((p) => [p.id, p.piece, r2(p.x), r2(p.y), r2(p.z), Math.round(p.yaw * 1e4) / 1e4, r2(p.health), p.open ? 1 : 0, r2(p.fuel), r2(p.level), p.crop ?? 0, p.store ? p.store.map(pack) : 0, p.work.length ? p.work.map((j) => [j.id, r2(j.t)]) : 0]),
    marks: [...w.marks].map(([id, m]) => [id, r2(m.health), m.back === Infinity ? -1 : r2(m.back)]),
    drops: w.drops.map((d) => [pack(d.stack), r2(d.x), r2(d.y), r2(d.z)]),
    graves: w.graves.map((g) => ({ owner: g.owner, at: [r2(g.x), r2(g.y), r2(g.z)], store: g.store.map(pack) })),
    herds: w.herds.map((h) => [h.id, r2(h.x), r2(h.z), r2(h.next)]),
    beasts: w.beasts.filter((b) => b.mood !== "dead" && b.herd >= 0).map((b) => [b.kind, b.herd, r2(b.x), r2(b.z), r2(b.yaw), r2(b.health), r2(b.age)]),
    pets: w.beasts.flatMap((b) => (b.pet && b.mood !== "dead" ? [[b.kind, r2(b.x), r2(b.z), r2(b.yaw), r2(b.health), r2(b.age), b.pet.name, b.pet.mode === "stay" ? 1 : 0, b.pet.by, b.pet.load ? b.pet.load.map(pack) : 0, r2(b.pet.gift), r2(b.pet.young)] as NonNullable<SavedWorld["pets"]>[number]] : [])),
    rigs: w.rigs.map((r) => [r.kind, r2(r.x), r2(r.y), r2(r.z), r2(r.yaw), r2(r.charge), r.load ? r.load.map(pack) : 0]),
    air: w.air.map((a) => ({ sky: a.sky, next: a.next, left: r2(a.left) })), known: [...w.known], unlocks: [...w.unlocks], traces: [...w.traces], met: [...w.met], sites: [...w.sites], opened: [...w.opened], pins: w.pins, flags: w.flags,
    columns: w.stag.columns, quiet: r2(w.quiet), seen: packSeen(w.seen), story: packStory(w.story),
  };
}
export const restoreSlots = unpackAll;
export const knownPiece = (id: string): id is PieceId => id in PIECES;

// --- Where they are kept ---------------------------------------------------------------
export interface Entry {
  id: string;
  name: string;
  seed: number;
  mode: Rules["mode"];
  day: number;
  time: number;
  saved: number;
  region: number;
  heroes: Look[];
}
export interface Shelf {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}
const KEY = "xeeron.monolith.";
const sum = (s: string) => {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
};
const seal = (o: unknown) => {
  const text = JSON.stringify(o);
  return `${sum(text)}:${text}`;
};
function unseal<T>(raw: string | null): T | null {
  if (!raw) return null;
  const at = raw.indexOf(":"), text = raw.slice(at + 1);
  if (at < 1 || sum(text) !== raw.slice(0, at)) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}
export class Library {
  private shelf: Shelf;
  constructor(shelf: Shelf) {
    this.shelf = shelf;
  }
  list(): Entry[] {
    try {
      const all = JSON.parse(this.shelf.getItem(`${KEY}worlds`) ?? "[]") as Entry[];
      return Array.isArray(all) ? all.sort((a, b) => b.saved - a.saved) : [];
    } catch {
      return [];
    }
  }
  private index(list: Entry[]) {
    this.shelf.setItem(`${KEY}worlds`, JSON.stringify(list));
  }
  /** Says whether it was written: a full disk must not pass for a save. */
  write(id: string, w: SavedWorld, region: number, now: number): boolean {
    const key = `${KEY}world.${id}`, before = this.shelf.getItem(key), next = seal(w);
    try {
      if (before && unseal(before)) this.shelf.setItem(`${key}.before`, before);
    } catch {
      // No room for two copies: the new one matters more.
      this.shelf.removeItem(`${key}.before`);
    }
    try {
      this.shelf.setItem(key, next);
      if (this.shelf.getItem(key) !== next) return false;
      const entry: Entry = { id, name: w.name, seed: w.seed, mode: w.rules.mode, day: w.day, time: w.time, saved: now, region, heroes: w.heroes.map((h) => h.look) };
      this.index([entry, ...this.list().filter((e) => e.id !== id)]);
      return true;
    } catch {
      return false;
    }
  }
  read(id: string): { world: SavedWorld; rescued: boolean } | null {
    const key = `${KEY}world.${id}`, now = unseal<SavedWorld>(this.shelf.getItem(key));
    if (now?.version === VERSION) return { world: now, rescued: false };
    const before = unseal<SavedWorld>(this.shelf.getItem(`${key}.before`));
    return before?.version === VERSION ? { world: before, rescued: true } : null;
  }
  remove(id: string) {
    for (const end of ["", ".before"]) this.shelf.removeItem(`${KEY}world.${id}${end}`);
    this.index(this.list().filter((e) => e.id !== id));
  }
}
