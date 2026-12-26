// The state of a game in progress, and the few helpers every system shares.
// Systems only know this file and the data: none of them imports the game itself.
import type { Look } from "../data/looks";
export type { Look };
import type { Species } from "../data/creatures";
import { CREATURES } from "../data/creatures";
import type { Sky } from "../data/climate";
import type { Harm, ItemId, Slot } from "../data/items";
import type { TraceId } from "../data/lore";
import type { PieceId } from "../data/pieces";
import type { Lexicon, PlateId } from "../data/signs";
import type { AskId } from "../data/asks";
import type { Story } from "./story";
import type { Grid } from "./power";
import type { Rig } from "./rigs";
import type { Warden, WardenKind } from "./wardens";
import type { Unlock } from "../data/recipes";
import type { Rules } from "../data/rules";
import { levelOf, SKILL_IDS, type Skill } from "../data/skills";
import type { Growth, Land, Region } from "../world/land";
import { regionAt } from "../world/land";
import { clamp, Dice, hypot } from "../world/noise";
import type { Body, Solid, Space } from "../world/space";

export const DT = 1 / 60;
export const BAG = 32, BELT = 8, CHEST = 24;
export interface Stack {
  id: ItemId;
  n: number;
  /** Uses left, or sips left in a flask. */
  wear?: number;
}
export type Slots = (Stack | null)[];

/** What one player wants during one step. */
export interface Intent {
  mx: number;
  my: number;
  turn: number;
  tilt: number;
  run: boolean;
  guard: boolean;
  /** Held: charge a heavy blow, or draw the bow. */
  heavy: boolean;
  aim: boolean;
  /** Held: open, pick up, revive. */
  use: boolean;
  /** Held: float on the glider, swim up. */
  rise: boolean;
  jump: boolean;
  dodge: boolean;
  light: boolean;
  crouch: boolean;
  lock: boolean;
  ping: boolean;
  next: boolean;
  back: boolean;
  /** Straight to a belt slot, or -1. */
  pick: number;
}
export const idle = (): Intent => ({ mx: 0, my: 0, turn: 0, tilt: 0, run: false, guard: false, heavy: false, aim: false, use: false, rise: false, jump: false, dodge: false, light: false, crouch: false, lock: false, ping: false, next: false, back: false, pick: -1 });

export type ActKind = "light" | "heavy" | "plunge" | "roll" | "draw" | "eat" | "hurt" | "mantle" | "place" | "gather" | "parry";
export interface Act {
  kind: ActKind;
  t: number;
  /** Seconds in all. */
  long: number;
  /** When the blow lands. */
  hit: number;
  done: boolean;
  item: ItemId | null;
  /** Rank in the combo, or strength of a charged blow. */
  step: number;
  /** Direction of a roll, end of a climb. */
  x: number;
  y: number;
  z: number;
}
export type HeroState = "up" | "down" | "dead" | "sleep" | "sit" | "zip" | "swim" | "glide" | "ride";
export type Target =
  | { kind: "growth"; growth: Growth }
  | { kind: "piece"; id: number }
  | { kind: "fixture"; id: number }
  | { kind: "ally"; id: number }
  | { kind: "grave"; id: number }
  | { kind: "gift" }
  | { kind: "beast"; id: number }
  | { kind: "rig"; id: number }
  | { kind: "water"; clean: boolean };
export interface Ghost {
  piece: PieceId;
  x: number;
  y: number;
  z: number;
  yaw: number;
  /** Why not, or null when it can be built. */
  why: string | null;
  support: number;
  /** The piece the hammer points at, for repairs and removal. */
  aim: number;
}
export interface Hero extends Body {
  id: number;
  look: Look;
  /** Somebody holds the controls. */
  here: boolean;
  yaw: number;
  eyeYaw: number;
  eyePitch: number;
  state: HeroState;
  /** Seconds in this state. */
  since: number;
  act: Act | null;
  crouch: boolean;
  running: boolean;
  guarding: boolean;
  guardFor: number;
  aiming: boolean;
  /** How far the bow is drawn, or a blow charged. */
  charge: number;
  combo: number;
  comboFor: number;
  queued: boolean;
  coyote: number;
  airFrom: number;
  /** Cannot be hurt until this runs out. */
  safe: number;
  health: number;
  stamina: number;
  tired: number;
  meals: { id: ItemId; left: number }[];
  thirst: number;
  /** 1 rested .. 0 exhausted. */
  rest: number;
  /** -1 frozen .. 1 boiling. */
  heat: number;
  wet: number;
  air: number;
  poison: number;
  bleed: number;
  infect: number;
  sprain: number;
  stun: number;
  /** Seconds of the comfort of home. */
  cosy: number;
  comfort: number;
  /** Health that no meal gives. */
  extra: number;
  /** 0 open air .. 1 indoors. */
  cover: number;
  roof: boolean;
  warmth: number;
  noise: number;
  bag: Slots;
  gear: Record<Slot, Stack | null>;
  held: number;
  target: Target | null;
  holding: number;
  /** The creature it keeps facing: an id, or -2 and below for a guardian. -1 for none. */
  lock: number;
  build: { piece: PieceId; turn: number; ghost: Ghost | null };
  /** Set while a panel covers this player's half. */
  busy: boolean;
  /** The chest, bed or fire that the panel shows; below -1, a load carried by an animal or a cart. */
  at: number;
  /** A wall or a question in front of this player. */
  reading: { kind: "plate"; id: PlateId } | { kind: "ask"; id: AskId } | null;
  /** The sense this player gives to each sign. */
  lexicon: Lexicon;
  home: { x: number; y: number; z: number } | null;
  zip: { fixture: number; t: number } | null;
  /** What carries this one, and on which seat. */
  ride: { on: "beast" | "rig"; id: number; seat: number } | null;
  /** Whoever is bringing this one back, 0..1. */
  revive: number;
  skills: Record<Skill, number>;
  stats: { felled: number; mined: number; kills: number; built: number; deaths: number; saves: number; metres: number };
  /** Phase of the walk, for the view. */
  stride: number;
}
export type Mood = "calm" | "graze" | "sleep" | "wary" | "flee" | "stalk" | "chase" | "fight" | "warn" | "eat" | "drink" | "alarm" | "stagger" | "dead";
export interface Beast extends Body {
  id: number;
  kind: Species;
  herd: number;
  yaw: number;
  health: number;
  mood: Mood;
  since: number;
  goal: { x: number; z: number };
  /** Hero index, or -1; and creature id, or -1. */
  foe: number;
  prey: number;
  act: { move: number; t: number; done: boolean; x: number; z: number } | null;
  rest: number;
  aware: number;
  hunger: number;
  /** 0 newborn .. 1 grown. */
  age: number;
  dodge: number;
  side: number;
  stride: number;
  /** Seconds a hurt flash still shows. */
  sore: number;
  burn: number;
  /** For flocks: height above ground. */
  lift: number;
  owed: number;
  mark: number;
  /** How far it lets itself be won over, 0..n, and the moment it may be fed again. */
  trust: number;
  calm: number;
  pet: Pet | null;
}
/** What changes once it follows somebody. */
export interface Pet {
  name: string;
  mode: "follow" | "stay";
  by: number;
  load: Slots | null;
  /** Day of its next gift, and of its next young. */
  gift: number;
  young: number;
  rider: number;
}
export interface Herd {
  id: number;
  kind: Species;
  region: Region;
  x: number;
  z: number;
  size: number;
  /** Day at which the next one joins. */
  next: number;
  /** A new home, reached on foot. */
  moving: { x: number; z: number } | null;
}
export interface Built {
  id: number;
  piece: PieceId;
  x: number;
  y: number;
  z: number;
  yaw: number;
  health: number;
  support: number;
  solids: Solid[];
  /** Touching pieces, by id. */
  near: number[];
  grounded: boolean;
  born: number;
  /** Doors and lights. */
  open: boolean;
  fuel: number;
  /** Chests keep things here; fires and ovens what is cooking. */
  store: Slots | null;
  work: { id: ItemId; t: number }[];
  /** Under a roof. */
  dry: boolean;
  /** 0..1 growth of a crop, water of a collector. */
  level: number;
  crop: ItemId | null;
  doomed: number;
}
export interface Drop {
  id: number;
  stack: Stack;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  t: number;
  /** Left alone for a moment by the one who dropped it. */
  by: number;
}
export interface Grave {
  id: number;
  owner: string;
  x: number;
  y: number;
  z: number;
  store: Slots;
}
export interface Shot {
  id: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  t: number;
  damage: number;
  fire: boolean;
  /** Hero index, or -1 for a machine. */
  by: number;
  spark: boolean;
  /** From an animal: what it does, and what it looks like. */
  harm?: Harm;
  gives?: "bleed" | "poison" | "infect" | "shock" | "chill";
  /** Stuck in something, for a while. */
  still: boolean;
  id_: ItemId | null;
}
export interface Falling {
  growth: Growth;
  t: number;
  /** Direction of the fall. */
  yaw: number;
  by: number;
}
export interface Air {
  sky: Sky;
  next: Sky;
  left: number;
  /** Smoothed values, what the world really feels. */
  rain: number;
  wind: number;
  fog: number;
  cloud: number;
  heat: number;
  bolts: number;
  /** Where the wind blows to. */
  dir: number;
  bolt: number;
  siren: boolean;
}
export interface Twister {
  x: number;
  z: number;
  dir: number;
  left: number;
  power: number;
}
export type EventKind = "migration" | "raid" | "titan" | "outage" | "debris" | "tremor" | "signal" | "casting" | "bloom" | "hush";
export interface Trouble {
  kind: EventKind;
  t: number;
  long: number;
  x: number;
  z: number;
  x2: number;
  z2: number;
  done: boolean;
  data: number;
}
/** A piece of burning slag on its way down. */
export interface Ember {
  x: number;
  y: number;
  z: number;
  t: number;
  /** Water, not slag. */
  wet?: boolean;
}
export const EMBER = 1.5;
export type StagMood = "asleep" | "wake" | "prowl" | "swipe" | "stomp" | "charge" | "stunned" | "kick" | "bolts" | "roots" | "leap" | "turn" | "dead" | "leave";
export interface Stag extends Body {
  yaw: number;
  health: number;
  most: number;
  phase: 1 | 2 | 3;
  mood: StagMood;
  t: number;
  /** Plates left on its flanks, 0..2. */
  shell: number;
  foe: number;
  done: boolean;
  side: number;
  /** Points the current attack is about. */
  marks: { x: number; z: number; t: number }[];
  /** Rings and roots running over the floor. */
  waves: { kind: "ring" | "root" | "trail"; x: number; z: number; dx: number; dz: number; t: number; hit: number }[];
  columns: boolean[];
  pause: number;
  last: StagMood;
  away: number;
  stride: number;
  sore: number;
  beat: number;
  /** Height of a leap. */
  lift: number;
  /** Blows since its last charge: it always comes back to it. */
  due: number;
  engaged: boolean;
}
export type Cue =
  | "step" | "jump" | "land" | "roll" | "swing" | "heavy" | "hit" | "crit" | "clang" | "chop" | "mine" | "dull" | "crack" | "fall" | "crash" | "pick" | "gather" | "give" | "craft" | "break" | "eat" | "drink" | "bandage"
  | "hurt" | "block" | "parry" | "down" | "revived" | "death" | "respawn" | "bow" | "arrow" | "place" | "remove" | "repair" | "collapse" | "door" | "chest" | "ignite" | "cooked" | "smelted" | "sleep" | "wakeup" | "level" | "learn" | "unlock"
  | "growl" | "cry" | "howl" | "warn" | "alarm" | "zap" | "die" | "wing" | "splash" | "swim" | "glide" | "zip" | "read" | "crate" | "lever" | "power" | "lift" | "cell" | "gate" | "vault" | "site" | "ping" | "plate" | "dry" | "echo" | "vow"
  | "thunder" | "siren" | "tornado" | "quake" | "debris" | "titan" | "event" | "outage" | "sunback" | "dawn" | "dusk" | "save" | "nope" | "harvest" | "plant"
  | "stagwake" | "stagstep" | "stagroar" | "stagstomp" | "stagcharge" | "stagram" | "stagswipe" | "stagbolt" | "stagroot" | "stagphase" | "stagdead" | "stagbeat" | "column"
  | "wwake" | "wroar" | "wslam" | "wswipe" | "wspit" | "wrise" | "wcut" | "wpour" | "wwater" | "wcrack" | "wsplit" | "wburst" | "wbind" | "wphase" | "wdead" | "wstep" | "wbeat" | "winhale" | "wflood"
  | "tame" | "mount" | "drill" | "turret" | "whisper" | "burn" | "slag" | "slagfall" | "spore" | "horn"
  | "icebreak" | "avalanche" | "buried" | "knock" | "harpoon" | "whook" | "sail" | "bell" | "chill";
export interface Happening {
  cue: Cue;
  x: number;
  y: number;
  z: number;
  who: number;
  amount: number;
  note?: string;
}
export interface World {
  seed: number;
  name: string;
  rules: Rules;
  land: Land;
  space: Space;
  dice: Dice;
  tick: number;
  time: number;
  /** Whole days passed plus the time of day: 0.25 dawn, 0.5 noon, 0.8 dusk. */
  day: number;
  heroes: Hero[];
  beasts: Beast[];
  herds: Herd[];
  stag: Stag;
  wardens: Record<WardenKind, Warden>;
  rigs: Rig[];
  grid: Grid;
  pieces: Map<number, Built>;
  drops: Drop[];
  graves: Grave[];
  embers: Ember[];
  shots: Shot[];
  falling: Falling[];
  /** Everything cut, mined or picked: what is left of it and when it returns. */
  marks: Map<number, { health: number; back: number }>;
  air: Air[];
  twister: Twister | null;
  /** 0 sun out .. 1 as it should be. */
  sun: number;
  trouble: Trouble | null;
  quiet: number;
  happenings: Happening[];
  known: Set<ItemId>;
  unlocks: Set<Unlock>;
  traces: Set<TraceId>;
  story: Story;
  met: Set<Species>;
  sites: Set<number>;
  opened: Set<number>;
  pins: { x: number; y: number; z: number; by: number; t: number }[];
  flags: { power: boolean; vault: boolean; altar: number; gate: boolean; gateAt: number; slain: number; purge: boolean; gates: number[]; fallen: Record<WardenKind, number>; fed: Record<WardenKind, boolean>; knocks: number };
  /** Braziers: world time until which each one burns. */
  fires: Map<number, number>;
  /** Snow on its way down, along the angle `a`. */
  slide: { a: number; t: number; hit: number } | null;
  /** Knocks on the last door, and how many are still to come back. */
  knock: { n: number; last: number; answer: number; at: number };
  lift: { y: number; to: number; solid: Solid | null };
  levers: number[];
  serial: number;
  /** Changes whenever pieces do, so that the view rebuilds. */
  revision: number;
  capsule: { x: number; y: number; z: number; left: number } | null;
  /** What somebody has seen of the map, in squares of 20 metres. */
  seen: Uint8Array;
}
/** The grid behind `seen`: columns, rows, and the corner it starts from. */
export const CHART = { cell: 20, w: 45, h: 252, x: -450, z: -4580 };
/** Seconds of the game at which a gate opened, or -1. */
export const gateAt = (w: World, k: number) => (k === 0 ? (w.flags.gate ? w.flags.gateAt : -1) : (w.flags.gates[k] ?? -1));
export const passable = (w: World) => (k: number) => gateAt(w, k) >= 0;

export const emit = (w: World, cue: Cue, at: { x: number; y?: number; z: number }, who = -1, amount = 1, note?: string) => {
  w.happenings.push({ cue, x: at.x, y: at.y ?? 0, z: at.z, who, amount, note });
};
export const clock = (w: World) => w.day - Math.floor(w.day);
/** 0 full night .. 1 full day, before any outage. */
export const daylight = (day: number) => {
  const t = day - Math.floor(day), a = clamp((t - 0.2) / 0.09), b = clamp((0.86 - t) / 0.09);
  return Math.min(a * a * (3 - 2 * a), b * b * (3 - 2 * b));
};
export const lightOf = (w: World) => daylight(w.day) * w.sun;
export const isNight = (w: World) => lightOf(w) < 0.25;
export const airAt = (w: World, z: number) => w.air[regionAt(z)];
export const level = (h: Hero, s: Skill) => levelOf(h.skills[s]);
/** 0..1, a gentle advantage. */
export const flair = (h: Hero, s: Skill) => level(h, s) / 50;
export function train(w: World, h: Hero, s: Skill, xp: number) {
  const before = level(h, s);
  h.skills[s] += xp * w.rules.pace;
  if (level(h, s) > before) emit(w, "level", h, h.id, level(h, s), s);
}
export const heroes = (w: World) => w.heroes.filter((h) => h.here && h.state !== "dead");
export function nearest(w: World, x: number, z: number, ok: (h: Hero) => boolean = () => true): { hero: Hero | null; d: number } {
  let hero: Hero | null = null, d = Infinity;
  for (const h of w.heroes) {
    if (!h.here || h.state === "dead" || !ok(h)) continue;
    const q = hypot(h.x - x, h.z - z);
    if (q < d) [hero, d] = [h, q];
  }
  return { hero, d };
}
export const newBody = (x: number, y: number, z: number, radius: number, height: number): Body => ({ x, y, z, vx: 0, vy: 0, vz: 0, radius, height, grounded: false, floor: null, steep: 0, bumped: null });
export const zeroSkills = () => Object.fromEntries(SKILL_IDS.map((k) => [k, 0])) as Record<Skill, number>;
export const defOf = (b: Beast) => CREATURES[b.kind];
export const held = (h: Hero): Stack | null => h.bag[h.held];
