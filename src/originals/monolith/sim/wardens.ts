// The keepers of the lower halls. They share one body of rules: a bowl to wake them, three
// phases, a way in that has to be made, and a long sleep again if nobody is left to fight.
//   the Mother: cut the arms that get stuck, and she has to open her mouth;
//   the Titan: molten metal, then cold water, and the armour cracks;
//   the King: he is never where one of the two is looking;
//   the Leviathan and the Colossus have a file of their own.
import type { Harm, ItemId } from "../data/items";
import type { Unlock } from "../data/recipes";
import { ARENAS, POUR } from "../world/below";
import { DECK, RINK } from "../world/beyond";
import type { Site, SiteId } from "../world/kit";
import { abs, atan2, clamp, cos, hypot, max, min, PI, sin, wrap } from "../world/noise";
import type { Body } from "../world/space";
import { count, learn, make, spill, take } from "./bag";
import { spawn } from "./beasts";
import { beached, colosse, leviathan, onBody, sunk } from "./giants";
import { hurtHero } from "./harm";
import { emit, heroes, newBody, train, type Hero, type World } from "./state";

export type WardenKind = "mother" | "titan" | "king" | "leviathan" | "colosse";
export type WardenMood = "asleep" | "wake" | "prowl" | "stunned" | "turn" | "dead" | "leave"
  | "lash" | "inhale" | "spit" | "flood" | "swing" | "slam" | "hurl" | "steam" | "split" | "sweep" | "roots" | "rain" | "bind"
  | "leap" | "held" | "bite" | "surge" | "siphon" | "crush" | "breath" | "blizzard";
export interface Limb {
  x: number;
  z: number;
  yaw: number;
  t: number;
  /** rises, aims, falls, stays stuck, then goes back; or it is cut. */
  state: "rise" | "stuck" | "sink" | "cut";
  health: number;
  hit: number;
  sore: number;
}
/** One of the kings. Seen by one player, or by both. */
export interface Shade {
  x: number;
  z: number;
  yaw: number;
  for: number;
  real: boolean;
  t: number;
  gone: number;
}
export interface Warden extends Body {
  kind: WardenKind;
  yaw: number;
  health: number;
  most: number;
  phase: 1 | 2 | 3;
  mood: WardenMood;
  t: number;
  last: WardenMood;
  done: boolean;
  foe: number;
  side: number;
  pause: number;
  away: number;
  stride: number;
  sore: number;
  engaged: boolean;
  due: number;
  marks: { x: number; z: number; t: number }[];
  waves: { kind: "ring" | "root" | "pool" | "trail"; x: number; z: number; dx: number; dz: number; t: number; long: number; hit: number }[];
  limbs: Limb[];
  /** Arms cut since the last time it opened. */
  cut: number;
  /** Height of the acid, 0..1, and what floats on it. */
  tide: number;
  pads: { x: number; z: number; load: number; sink: number }[];
  /** 0 cold .. 1 white hot. */
  heat: number;
  /** World time at which each ladle and each pipe was called. */
  pours: number[];
  floods: number[];
  shades: Shade[];
  /** Seconds left of the thread between the two. */
  bind: number;
  /** An angle it keeps in mind, and a moment. */
  aim: number;
  from: number;
  /** When each winch was last fired, and when its harpoon went in; 0 if it did not. */
  shots: [number, number];
  hooks: [number, number];
  /** The sea coming over the deck, towards `a`. */
  wave: { a: number; t: number; hit: number } | null;
  /** Places where the ice has taken a blow. */
  cracks: { x: number; z: number; k: number; t: number }[];
}
interface Lore {
  site: SiteId;
  arena: number;
  health: number;
  radius: number;
  height: number;
  /** What the bowl asks for. */
  offer: [ItemId, number];
  verb: string;
  name: string;
  gives: Unlock;
  drops: [ItemId, number][];
  /** Share of a blow that goes through while it is closed, and once open. */
  shut: number;
  open: number;
}
export const WARDENS: Record<WardenKind, Lore> = {
  mother: { site: "maw", arena: ARENAS.maw, health: 2500, radius: 3, height: 4.6, offer: ["bile", 6], verb: "Nourrir", name: "La Mère des Marais", gives: "mother", drops: [["gullet", 1], ["bile", 8], ["alloy", 6], ["crystal", 4]], shut: 0.14, open: 1.7 },
  titan: { site: "crucible", arena: ARENAS.crucible, health: 4200, radius: 1.9, height: 7.4, offer: ["cinder", 6], verb: "Rallumer", name: "Le Titan de la Fonderie", gives: "titan", drops: [["pulse", 1], ["steel", 14], ["gear", 8], ["cinder", 6]], shut: 0.16, open: 1.7 },
  king: { site: "throne", arena: ARENAS.throne, health: 4600, radius: 0.9, height: 3.9, offer: ["glow", 4], verb: "Donner sa lumière", name: "Le Roi mycélien", gives: "king", drops: [["crown", 1], ["pearl", 6], ["silk", 10], ["spore", 6]], shut: 0.5, open: 1.7 },
  leviathan: { site: "siphon", arena: DECK.edge, health: 5400, radius: 1.9, height: 3.4, offer: ["oil", 5], verb: "Verser l’huile", name: "Le Léviathan suspendu", gives: "leviathan", drops: [["lens", 1], ["nacre", 10], ["oil", 6], ["veil", 4]], shut: 0.2, open: 1 },
  colosse: { site: "zero", arena: RINK.edge, health: 5000, radius: 1.8, height: 8, offer: ["cryogen", 6], verb: "Réveiller", name: "Le Colosse cryogénique", gives: "colosse", drops: [["zerocore", 1], ["cryogen", 10], ["circuit", 10], ["wool", 6]], shut: 0.12, open: 3.4 },
};
export const WARDEN_KINDS = Object.keys(WARDENS) as WardenKind[];
export const BOWLS: (WardenKind | null)[] = [null, "mother", "titan", "king", "leviathan", "colosse"];
export const LONG: Partial<Record<WardenMood, number>> = { wake: 6, stunned: 7.5, turn: 3.4, lash: 7.4, inhale: 4.6, spit: 3.2, flood: 12.5, swing: 2, slam: 2.6, hurl: 3, steam: 2.8, split: 15, sweep: 1.7, roots: 2.8, rain: 4.2, bind: 9, breath: 4 };
export const homeOf = (w: World, k: WardenKind): Site => w.land.site(WARDENS[k].site);
export function newWarden(w: World, kind: WardenKind): Warden {
  const d = WARDENS[kind], at = homeOf(w, kind), back = kind === "king" ? -21 : kind === "colosse" ? -14 : 0, under = kind === "leviathan" ? -14 : kind === "colosse" ? -9 : kind === "mother" ? 0.84 : 0.1;
  return {
    ...newBody(at.x, at.level + under, at.z + back, d.radius, d.height), kind, yaw: 0, health: 1, most: 1, phase: 1, mood: "asleep", t: 0, last: "asleep", done: false, foe: -1, side: 1, pause: 1, away: 0, stride: 0, sore: 0, engaged: false, due: 0,
    marks: [], waves: [], limbs: [], cut: 0, tide: 0, pads: [], heat: 0, pours: [-99, -99, -99], floods: [-99, -99, -99], shades: [], bind: 0,
    aim: 0, from: 0, shots: [-99, -99], hooks: [0, 0], wave: null, cracks: [],
  };
}
export const newWardens = (w: World) => ({ mother: newWarden(w, "mother"), titan: newWarden(w, "titan"), king: newWarden(w, "king"), leviathan: newWarden(w, "leviathan"), colosse: newWarden(w, "colosse") });
export const wardenUp = (w: World) => WARDEN_KINDS.map((k) => w.wardens[k]).find((b) => b.engaged) ?? null;
/** Numbers for the lock of a hero: -2 is the Stag, then these. */
export const lockOf = (k: WardenKind) => -3 - WARDEN_KINDS.indexOf(k);
export const lockedOn = (w: World, lock: number) => (lock <= -3 ? w.wardens[WARDEN_KINDS[-3 - lock]] : null);

export const go = (b: Warden, mood: WardenMood) => {
  b.last = b.mood;
  b.mood = mood;
  b.t = 0;
  b.done = false;
  b.marks = [];
};
/** Something is put in the bowl. */
export function offer(w: World, h: Hero, kind: WardenKind): boolean {
  const b = w.wardens[kind], d = WARDENS[kind], [id, n] = d.offer;
  if (b.engaged || w.stag.engaged) return false;
  if (w.rules.mode !== "creative" && !w.flags.fed[kind]) {
    if (count(h.bag, id) < n) return emit(w, "nope", h, h.id, 1, `need:${id}:${n}`), false;
    take(h.bag, id, n);
    w.flags.fed[kind] = true;
  }
  b.most = b.health = d.health * w.rules.boss * (heroes(w).length > 1 ? 1.8 : 1);
  b.engaged = true;
  go(b, "wake");
  emit(w, "wwake", b, -1, 1, kind);
  return true;
}
export const openUp = (b: Warden) => b.mood === "stunned";
/** Where to look, and where to aim. */
export const focus = (b: Warden) => ({ x: b.x, y: b.y + (b.kind === "mother" ? (openUp(b) ? 2 : 3.2) : b.kind === "titan" ? (openUp(b) ? 2.6 : 4.4) : b.kind === "leviathan" ? 1.4 : b.kind === "colosse" ? (openUp(b) ? 5.4 : 4.8) : 2.4), z: b.z });
const strength = (w: World) => w.rules.boss * (heroes(w).length > 1 ? 1.35 : 1);

export function hitWarden(w: World, damage: number, harm: Harm, by: number, at: { x: number; y: number; z: number }, r: number, shot = false): boolean {
  const b = wardenUp(w);
  if (!b || ["dead", "wake", "leave"].includes(b.mood)) return false;
  // Arms first: they are in the way of everything else.
  for (const l of b.limbs) {
    if (l.state !== "stuck" || l.health <= 0) continue;
    const dx = sin(l.yaw), dz = cos(l.yaw), along = clamp((at.x - l.x) * dx + (at.z - l.z) * dz, 0, 10.5), d = hypot(at.x - l.x - dx * along, at.z - l.z - dz * along);
    if (d > 0.8 + r || at.y > b.y + 2.4) continue;
    l.health -= damage * (harm === "slash" ? 1.35 : harm === "blunt" ? 0.75 : 1);
    l.sore = 0.2;
    emit(w, "hit", at, by, damage);
    if (by >= 0) train(w, w.heroes[by], shot ? "aim" : "fight", 4);
    if (l.health <= 0) {
      l.state = "cut";
      l.t = 0;
      b.cut++;
      b.health = max(1, b.health - b.most * 0.022);
      emit(w, "wcut", { x: l.x + dx * 2, y: b.y, z: l.z + dz * 2 }, by, 1, b.kind);
      spill(w, make("bile"), l.x + dx * 4, b.y + 0.8, l.z + dz * 4, -1, 1);
      if (b.cut >= (heroes(w).length > 1 ? 4 : 3)) {
        b.cut = 0;
        b.limbs.forEach((o) => o.state !== "cut" && ((o.state = "sink"), (o.t = 0)));
        b.tide = 0;
        b.pads = [];
        go(b, "stunned");
        emit(w, "wcrack", b, by, 1, b.kind);
      }
    }
    return true;
  }
  if (b.shades.length) {
    const s = b.shades.find((o) => o.gone <= 0 && o.t > 0.8 && (o.for === -1 || by < 0 || o.for === by) && hypot(o.x - at.x, o.z - at.z) < 1.1 + r && at.y < b.y + 4.2);
    if (!s) return false;
    if (s.real) {
      Object.assign(b, { x: s.x, z: s.z, yaw: s.yaw, shades: [] });
      go(b, "stunned");
      emit(w, "wcrack", b, by, 1, b.kind);
      return true;
    }
    s.gone = 0.01;
    emit(w, "wburst", { x: s.x, y: b.y, z: s.z }, by, 1, String(s.for));
    const h = w.heroes[by];
    if (h) hurtHero(w, h, 16, "blunt", s, 9, "poison", false);
    return true;
  }
  const long = b.kind === "leviathan" && openUp(b);
  if ((long ? onBody(homeOf(w, b.kind), b, at) : hypot(at.x - b.x, at.z - b.z)) > b.radius + r + 0.25 || at.y > b.y + b.height || at.y < b.y - 0.8) return false;
  const d = WARDENS[b.kind], open = openUp(b), k = (open ? d.open : b.kind === "titan" && b.phase === 3 ? d.shut * 1.7 : d.shut) * (harm === "shock" ? 1.25 : 1) * (shot && open ? 1.15 : 1), amount = damage * k;
  b.health -= amount;
  b.sore = 0.2;
  emit(w, open ? "crit" : b.kind === "king" ? "hit" : "clang", at, by, amount, open ? "crit" : undefined);
  if (by >= 0) train(w, w.heroes[by], shot ? "aim" : "fight", 4);
  if (b.health <= 0) fallen(w, b);
  return true;
}
function fallen(w: World, b: Warden) {
  const d = WARDENS[b.kind];
  b.health = 0;
  go(b, "dead");
  Object.assign(b, { waves: [], pads: [], tide: 0, shades: [], bind: 0, wave: null, cracks: [], hooks: [0, 0] });
  b.limbs.forEach((l) => ((l.state = "sink"), (l.t = 0)));
  w.flags.fallen[b.kind]++;
  w.flags.fed[b.kind] = false;
  if (!w.unlocks.has(d.gives)) {
    w.unlocks.add(d.gives);
    emit(w, "unlock", b, -1, 1, d.gives);
  }
  for (const [id, n] of d.drops) {
    learn(w, id);
    for (let left = n; left > 0; left -= 4) spill(w, { ...make(id), n: min(4, left) }, b.x + sin(b.yaw) * (b.radius + 0.6), b.y + 2, b.z + cos(b.yaw) * (b.radius + 0.6), -1, 3);
  }
  emit(w, "wdead", b, -1, 1, b.kind);
}

// --- Shared steps ---------------------------------------------------------------------------------
export const face = (b: Warden, to: number, most: number) => (b.yaw = wrap(b.yaw + clamp(wrap(to - b.yaw), -most, most)));
export function walk(w: World, b: Warden, speed: number, dt: number, home: { x: number; z: number }, arena: number) {
  b.vx += (sin(b.yaw) * speed - b.vx) * min(1, 4 * dt);
  b.vz += (cos(b.yaw) * speed - b.vz) * min(1, 4 * dt);
  const before = b.stride, x = b.x + b.vx * dt - home.x, z = b.z + b.vz * dt - home.z, d = hypot(x, z), most = arena - b.radius - 1.5, k = d > most ? most / d : 1;
  b.x = home.x + x * k;
  b.z = home.z + z * k;
  b.stride += hypot(b.vx, b.vz) * dt;
  if ((b.kind === "titan" || b.kind === "colosse") && Math.floor(b.stride / 2.6) !== Math.floor(before / 2.6)) emit(w, "wstep", b, -1, 1, b.kind);
}
export function reachFor(w: World, b: Warden, near: Hero[], from: number, reach: number, arc: number, damage: number, push: number, gives?: "bleed" | "poison" | "shock") {
  for (const h of near) {
    const x = h.x - b.x, z = h.z - b.z;
    if (hypot(x, z) < reach + h.radius && abs(wrap(atan2(x, z) - b.yaw - from)) < arc && h.y - b.y < 3.4) hurtHero(w, h, damage, "blunt", b, push, gives);
  }
}
function waves(w: World, b: Warden, dt: number) {
  for (let i = b.waves.length - 1; i >= 0; i--) {
    const v = b.waves[i];
    v.t += dt;
    for (const h of heroes(w)) {
      if (h.state === "down") continue;
      const x = h.x - v.x, z = h.z - v.z, d = hypot(x, z), low = h.y - b.y < 0.6;
      if (v.kind === "pool" || v.kind === "trail") {
        // Stays where it fell: standing in it costs a little, all the time.
        if (low && v.t > 0.3 && v.t < v.long - 0.4 && d < v.dx && (w.tick + h.id * 5) % 24 === 0) hurtHero(w, h, b.kind === "titan" ? 13 : 8, b.kind === "titan" ? "shock" : "blunt", v, 0, b.kind === "titan" ? undefined : "poison");
        continue;
      }
      if (v.hit & (1 << h.id)) continue;
      const along = x * v.dx + z * v.dz, touched = v.kind === "ring" ? low && h.grounded && abs(d - v.t * v.dx) < 0.6 : low && abs(along - v.t * 14) < 1.1 && abs(x * v.dz - z * v.dx) < 1.05;
      if (touched && hurtHero(w, h, v.kind === "ring" ? 27 : 32, "blunt", v, 7, v.kind === "root" ? "bleed" : undefined) !== "miss") v.hit |= 1 << h.id;
    }
    if (v.t > v.long) b.waves.splice(i, 1);
  }
}
export const ring = (b: Warden, x: number, z: number, speed: number) => b.waves.push({ kind: "ring", x, z, dx: speed, dz: 0, t: 0, long: 30 / speed, hit: 0 });
/** Things fall where people were about to be; `then` says what is left on the floor. */
export function rainOn(w: World, b: Warden, near: Hero[], dt: number, n: number, every: number, warn: number, r: number, damage: number, then: (m: { x: number; z: number }) => void) {
  if (near.length && b.marks.length < n && b.t > 0.7 + b.marks.length * every) {
    const h = near[b.marks.length % near.length];
    b.marks.push({ x: h.x + h.vx * 0.5 + (w.dice.roll() - 0.5) * 2.6, z: h.z + h.vz * 0.5 + (w.dice.roll() - 0.5) * 2.6, t: 0 });
  }
  for (const m of b.marks) {
    const was = m.t;
    m.t += dt;
    if (was >= warn || m.t < warn) continue;
    near.forEach((h) => hypot(h.x - m.x, h.z - m.z) < r && h.y - b.y < 2 && hurtHero(w, h, damage, "blunt", m, 5, b.kind === "titan" || b.kind === "leviathan" || b.kind === "colosse" ? undefined : "poison"));
    then(m);
  }
  return b.marks.length >= n && b.marks.every((m) => m.t >= warn);
}

export function tickWardens(w: World, dt: number) {
  for (const kind of WARDEN_KINDS) {
    const b = w.wardens[kind];
    if (b.engaged) tick(w, b, dt);
  }
}
function tick(w: World, b: Warden, dt: number) {
  const d = WARDENS[b.kind], home = homeOf(w, b.kind), near = heroes(w).filter((h) => h.state !== "down" && hypot(h.x - home.x, h.z - home.z) < d.arena + 26), pace = b.phase === 3 ? 1.22 : b.phase === 2 ? 1.1 : 1;
  b.sore = max(0, b.sore - dt);
  b.t += dt * (["prowl", "stunned", "flood", "split", "bind", "held", "surge"].includes(b.mood) ? 1 : pace);
  for (let i = b.limbs.length - 1; i >= 0; i--) if (limb(w, b, b.limbs[i], near, dt)) b.limbs.splice(i, 1);
  if (b.mood === "dead") {
    b.heat = max(0, b.heat - dt * 0.15);
    if (b.t > 16) b.engaged = false;
    return;
  }
  b.away = near.length ? 0 : b.away + dt;
  if (b.away > 9 && b.mood !== "leave") go(b, "leave");
  if (b.mood === "leave") {
    if (near.length && b.t < 5) return go(b, "prowl");
    if (b.t > 7) {
      Object.assign(b, newWarden(w, b.kind));
      w.flags.fed[b.kind] = true;
      w.revision++;
    }
    return;
  }
  const phase = b.health < b.most * 0.34 ? 3 : b.health < b.most * 0.68 ? 2 : 1;
  if (phase > b.phase && (b.mood === "prowl" || b.mood === "stunned")) {
    b.phase = phase;
    go(b, "turn");
    emit(w, "wphase", b, -1, phase, b.kind);
  }
  if (!near.some((h) => h.id === b.foe) || w.tick % 460 === 0) b.foe = near.length ? w.dice.pick(near).id : -1;
  const hero = b.foe >= 0 ? w.heroes[b.foe] : null, dx = (hero?.x ?? b.x) - b.x, dz = (hero?.z ?? b.z + 1) - b.z, far = hypot(dx, dz), to = atan2(dx, dz), off = wrap(to - b.yaw);
  waves(w, b, dt);
  const once = (t: number, then: () => void) => {
    if (b.done || b.t < t) return;
    b.done = true;
    then();
  }, over = () => b.t > (LONG[b.mood] ?? 3), next = (m: WardenMood) => {
    go(b, m);
    b.due++;
    b.side = w.dice.roll() < 0.5 ? -1 : 1;
    b.pause = (0.9 + w.dice.roll()) / pace + (near.length < 2 ? 0.4 : 0);
  };
  if (b.mood === "wake") {
    if (b.kind === "leviathan") {
      // Straight up out of the hole, so that everybody knows how long it is.
      const k = clamp((b.t - 1.6) / 2.6);
      Object.assign(b, { x: home.x, z: home.z, y: home.level - 14 + 26 * sin(k * PI * 0.62) });
    } else if (b.kind === "colosse") {
      if (b.t > 1.6 && b.t < 1.6 + dt * 1.5) emit(w, "icebreak", b, -1, 1.4);
      b.y = home.level - 9 * (1 - clamp((b.t - 1.6) / 2.4)) ** 2;
    }
    once(3.2, () => emit(w, "wroar", b, -1, 1, b.kind));
    return void (over() && go(b, "prowl"));
  }
  if (b.mood === "turn") {
    once(1.5, () => {
      emit(w, "wroar", b, -1, 1.2, b.kind);
      ring(b, b.x, b.z, 12);
      if (b.kind === "mother" && b.phase === 3) for (const s of [-1, 1]) Object.assign(spawn(w, "gobeur", home.x + s * 15, home.z + 6 * s), { foe: b.foe, aware: 2, mood: "chase", mark: 1 });
    });
    return void (over() && go(b, "prowl"));
  }
  if (b.mood === "stunned" && b.kind === "leviathan") beached(w, b, home, dt);
  if (b.mood === "stunned" && b.kind === "colosse") sunk(w, b, home, dt);
  if (b.mood === "stunned") return void (over() && (go(b, "prowl"), (b.pause = 1.2)));
  if (b.kind === "mother") return mother(w, b, home, near, hero, dt, { once, over, next, far, to });
  if (b.kind === "titan") return titan(w, b, home, near, hero, dt, { once, over, next, far, to, off, pace });
  if (b.kind === "leviathan") return leviathan(w, b, home, near, hero, dt, { once, over, next, far, to, off, pace });
  if (b.kind === "colosse") return colosse(w, b, home, near, hero, dt, { once, over, next, far, to, off, pace });
  king(w, b, home, near, hero, dt, { once, over, next, far, to, pace });
}
export interface Help {
  once: (t: number, then: () => void) => void;
  over: () => boolean;
  next: (m: WardenMood) => void;
  far: number;
  to: number;
}

// --- The Mother ---------------------------------------------------------------------------------------
export const REACH = 11, RISE = 1.25, STUCK = 4.6;
/** An arm comes up through the bars, falls, and does not always come free. */
function limb(w: World, b: Warden, l: Limb, near: Hero[], dt: number): boolean {
  const before = l.t;
  l.t += dt;
  l.sore = max(0, l.sore - dt);
  if (l.state === "rise" && l.t >= RISE) {
    l.state = "stuck";
    l.t = 0;
    const dx = sin(l.yaw), dz = cos(l.yaw);
    emit(w, "wslam", { x: l.x + dx * 6, y: b.y, z: l.z + dz * 6 }, -1, 0.8, b.kind);
    for (const h of near) {
      const x = h.x - l.x, z = h.z - l.z, along = x * dx + z * dz;
      if (along > -0.6 && along < REACH + 0.5 && abs(x * dz - z * dx) < 1.15 && h.y - b.y < 1.7) hurtHero(w, h, 34, "blunt", { x: h.x - dx * 2, z: h.z - dz * 2 }, 9);
    }
  } else if (l.state === "stuck" && before < STUCK && l.t >= STUCK) {
    l.state = "sink";
    l.t = 0;
  }
  return (l.state === "sink" && l.t > 1) || (l.state === "cut" && l.t > 3.5);
}
function mother(w: World, b: Warden, home: { x: number; z: number }, near: Hero[], hero: Hero | null, dt: number, { once, over, next, far, to }: Help) {
  face(b, to, 0.9 * dt);
  switch (b.mood) {
    case "prowl": {
      if (b.t < b.pause || !hero) return;
      if (far < 5.6 && b.last !== "slam") return next("slam");
      // Arms, always more arms; the rest comes in between.
      const turn = b.due % 4;
      if (b.phase >= 2 && turn === 3 && b.last !== "flood") return next("flood");
      return next(turn === 1 ? (b.phase === 1 ? "spit" : "inhale") : turn === 3 ? "inhale" : "lash");
    }
    case "lash": {
      const n = 2 + (near.length > 1 ? 1 : 0) + (b.phase === 3 ? 1 : 0), i = b.marks.length;
      if (i < n && b.t > 0.3 + i * (b.phase === 3 ? 0.55 : 0.8) && near.length) {
        const h = near[i % near.length], a = atan2(h.x - home.x, h.z - home.z) + (w.dice.roll() - 0.5) * 0.5, d = clamp(hypot(h.x - home.x, h.z - home.z) - 5, 5, 11), x = home.x + sin(a) * d, z = home.z + cos(a) * d;
        b.marks.push({ x, z, t: 0 });
        b.limbs.push({ x, z, yaw: atan2(h.x + h.vx * 0.5 - x, h.z + h.vz * 0.5 - z), t: 0, state: "rise", health: 92 * strength(w), hit: 0, sore: 0 });
        emit(w, "wrise", { x, y: b.y, z }, -1, 1, b.kind);
      }
      return void (over() && go(b, "prowl"));
    }
    case "slam":
      once(0.85, () => {
        emit(w, "wslam", b, -1, 1.2, b.kind);
        reachFor(w, b, near, 0, 6.2, 3.2, 30, 12);
      });
      return void (b.t > 1.8 && go(b, "prowl"));
    case "spit":
    case "rain":
      if (rainOn(w, b, near, dt, 3 + b.phase + near.length, 0.26, 1.1, 2.1, 24, (m) => {
        emit(w, "wspit", { x: m.x, y: b.y, z: m.z }, -1, 1, b.kind);
        b.waves.push({ kind: "pool", x: m.x, z: m.z, dx: 2.3, dz: 0, t: 0, long: 6.5, hit: 0 });
      }) && over()) go(b, "prowl");
      return;
    case "inhale":
      once(0.6, () => emit(w, "winhale", b, -1, 1, b.kind));
      if (b.t > 0.9 && b.t < 3.9) for (const h of near) {
        const x = b.x - h.x, z = b.z - h.z, d = hypot(x, z) || 1, pull = (15 + b.phase * 2.5) * clamp(1.35 - d / 26, 0.35, 1) * (h.crouch ? 0.75 : 1);
        h.vx += (x / d) * pull * dt;
        h.vz += (z / d) * pull * dt;
        if (d < b.radius + 0.9 && h.safe <= 0) {
          // Chewed, then given back.
          hurtHero(w, h, 40, "pierce", b, 17, "poison", false);
          h.vy = 7;
          h.safe = 1.2;
        }
      }
      return void (over() && go(b, "prowl"));
    case "flood": {
      if (!b.pads.length) {
        // One leaf each. Two on the same one, and it goes down.
        const a = w.dice.between(0, PI * 2);
        b.pads = [0, 1].map((k) => ({ x: home.x + sin(a + k * PI) * 13.5, z: home.z + cos(a + k * PI) * 13.5, load: 0, sink: 0 }));
        if (near.length < 2) b.pads.pop();
        emit(w, "wflood", b, -1, 1, b.kind);
      }
      b.tide = clamp((b.t - 3.4) / 1.4) * clamp((LONG.flood! - 0.6 - b.t) / 1.2);
      // Alone, the leaf does not stay whole: another one opens across.
      if (near.length < 2 && b.t > 6.6 && b.pads.length < 2) b.pads.push({ x: 2 * home.x - b.pads[0].x, z: 2 * home.z - b.pads[0].z, load: 0, sink: 0 });
      b.pads.forEach((p, k) => {
        p.load = near.filter((h) => hypot(h.x - p.x, h.z - p.z) < 2.3).length;
        const old = near.length < 2 && k === 0 && b.t > 8.6;
        p.sink = clamp(p.sink + (p.load > 1 || old ? 0.55 : -0.4) * dt);
      });
      if (b.tide > 0.5) for (const h of near) {
        const p = b.pads.find((o) => hypot(h.x - o.x, h.z - o.z) < 2.3), dry = (p && p.sink < 0.55) || h.y - b.y > 1.5;
        if (!dry) {
          h.wet = 1;
          h.poison = min(1, h.poison + 0.09 * dt);
          if ((w.tick + h.id * 7) % 30 === 0) hurtHero(w, h, 11, "blunt", b, 0, undefined, false);
        }
      }
      if (over()) {
        b.pads = [];
        b.tide = 0;
        go(b, "prowl");
      }
      return;
    }
    default:
      return go(b, "prowl");
  }
}

// --- The Titan -------------------------------------------------------------------------------------------
/** Seconds between the lever and the fall, how long it lasts, and before it may be called again. */
export const CALL = { wait: 1.5, last: 2.8, again: 13 };
/** Place on the floor under a ladle (even) or a pipe (odd). */
export const under = (home: { x: number; z: number; yaw: number }, i: number) => ({ x: home.x + sin(home.yaw + i * POUR.turn) * POUR.ring, z: home.z + cos(home.yaw + i * POUR.turn) * POUR.ring });
/** 0 nothing .. 1 falling now. */
export const falling = (w: World, at: number) => {
  const t = w.time - at - CALL.wait;
  return t < 0 || t > CALL.last ? 0 : min(1, t / 0.25, (CALL.last - t) / 0.5);
};
export function call(w: World, h: Hero, kind: "pour" | "flood", k: number) {
  const b = w.wardens.titan, list = kind === "pour" ? b.pours : b.floods;
  if (w.time - list[k] < CALL.again) return emit(w, "nope", h, h.id, 1, "Il se remplit");
  list[k] = w.time;
  emit(w, "lever", h, h.id, 1, kind);
}
function pouring(w: World, b: Warden, home: { x: number; z: number; yaw: number }, dt: number) {
  for (let i = 0; i < 6; i++) {
    const hot = i % 2 === 0, at = (hot ? b.pours : b.floods)[i >> 1], k = falling(w, at);
    if (!k) continue;
    const p = under(home, i), t = w.time - at - CALL.wait;
    if (t < dt * 1.5) emit(w, hot ? "wpour" : "wwater", { ...p, y: b.y }, -1, 1, b.kind);
    for (const h of heroes(w)) if (hypot(h.x - p.x, h.z - p.z) < 3.6 && h.y - b.y < 4) {
      if (!hot) h.wet = 1;
      else if ((w.tick + h.id * 5) % 20 === 0) hurtHero(w, h, 26, "blunt", p, 6, undefined, false);
    }
    if (!b.engaged || ["dead", "leave", "wake", "stunned"].includes(b.mood) || hypot(b.x - p.x, b.z - p.z) > POUR.wide) continue;
    if (hot && b.heat < 1) {
      b.heat = min(1, b.heat + dt * 1.6);
      if (b.heat >= 1) emit(w, "wroar", b, -1, 0.7, b.kind);
    } else if (!hot && b.heat > 0.45) {
      // White hot, then cold: nothing stands that.
      b.heat = 0;
      b.waves = b.waves.filter((v) => v.kind !== "trail");
      go(b, "stunned");
      emit(w, "wcrack", b, -1, 1, b.kind);
    }
  }
}
function titan(w: World, b: Warden, home: { x: number; z: number; yaw: number }, near: Hero[], hero: Hero | null, dt: number, { once, over, next, far, to, off, pace }: Help & { off: number; pace: number }) {
  b.heat = b.phase === 3 ? min(1, b.heat + dt * 0.12) : max(0, b.heat - dt * 0.03);
  // Hot, it leaves fire where it walks.
  if (b.heat > 0.6 && w.tick % 40 === 0 && hypot(b.vx, b.vz) > 0.6) b.waves.push({ kind: "trail", x: b.x, z: b.z, dx: 1.5, dz: 0, t: 0, long: 5, hit: 0 });
  switch (b.mood) {
    case "prowl": {
      face(b, to, 0.95 * pace * dt);
      walk(w, b, abs(off) < 1.1 && far > 3.6 ? (far > 11 ? 3.7 : 2.7) * pace * (b.heat > 0.45 ? 1.25 : 1) : 0, dt, home, WARDENS.titan.arena);
      if (b.t < b.pause || !hero) return;
      const roll = w.dice.roll();
      if (far < 5.8 && abs(off) < 1) return next(roll < 0.55 || b.last === "slam" ? "swing" : "slam");
      if (far < 5.8) return next("steam");
      if (far < 9.5 && abs(off) < 0.6 && b.last !== "slam" && roll < 0.6) return next("slam");
      // White hot, it only wants to get there.
      if (far > 9 && b.t > b.pause + (b.heat > 0.45 ? 6 : 1.6)) return next("hurl");
      return;
    }
    case "swing":
      if (b.t < 0.8) face(b, to, 1.5 * dt);
      if (b.t > 0.75 && b.t < 1.2) walk(w, b, 3.6, dt, home, WARDENS.titan.arena);
      once(1.02, () => {
        emit(w, "wswipe", b, -1, b.side, b.kind);
        reachFor(w, b, near, b.side * 0.2, 6.6, 1.35, 44, 13);
      });
      return void (over() && go(b, "prowl"));
    case "slam":
      if (b.t < 1) face(b, to, 1.1 * dt);
      once(1.35, () => {
        const x = b.x + sin(b.yaw) * 4.6, z = b.z + cos(b.yaw) * 4.6;
        emit(w, "wslam", { x, y: b.y, z }, -1, 1.4, b.kind);
        near.forEach((h) => hypot(h.x - x, h.z - z) < 2.8 && hurtHero(w, h, 62, "blunt", { x, z }, 10));
        ring(b, x, z, 11 + b.phase);
        if (b.phase > 1) for (let i = -1; i <= 1; i++) b.waves.push({ kind: "root", x, z, dx: sin(b.yaw + i * 0.6), dz: cos(b.yaw + i * 0.6), t: 0, long: 1.8, hit: 0 });
      });
      return void (over() && go(b, "prowl"));
    case "steam":
      once(0.9, () => {
        emit(w, "wspit", b, -1, 1.4, "steam");
        reachFor(w, b, near, 0, 6.4, 3.2, 24 + b.heat * 16, 13);
      });
      return void (b.t > 1.9 && go(b, "prowl"));
    case "hurl":
      face(b, to, 0.8 * dt);
      if (rainOn(w, b, near, dt, 2 + b.phase + near.length, 0.34, 1.25, 2.3, 34, (m) => {
        emit(w, "wspit", { x: m.x, y: b.y, z: m.z }, -1, 1, b.kind);
        b.waves.push({ kind: "pool", x: m.x, z: m.z, dx: 2.1, dz: 0, t: 0, long: 5.5, hit: 0 });
      }) && over()) go(b, "prowl");
      return;
    default:
      return go(b, "prowl");
  }
}

// --- The King ----------------------------------------------------------------------------------------------
function king(w: World, b: Warden, home: { x: number; z: number; level: number }, near: Hero[], hero: Hero | null, dt: number, { once, over, next, far, to, pace }: Help & { pace: number }) {
  if (b.bind > 0) {
    b.bind -= dt;
    const [p, q] = near;
    // The thread: too far apart, and it cuts both.
    if (p && q) {
      const x = q.x - p.x, z = q.z - p.z, d = hypot(x, z) || 1;
      if (d > 8) {
        const k = min(9, (d - 8) * 4) * dt;
        p.vx += (x / d) * k;
        p.vz += (z / d) * k;
        q.vx -= (x / d) * k;
        q.vz -= (z / d) * k;
        if (d > 9.5 && w.tick % 30 === 0) for (const h of [p, q]) hurtHero(w, h, 9, "slash", b, 0, undefined, false);
      }
    } else if (p) {
      const d = hypot(p.x - b.x, p.z - b.z);
      if (d > 15) b.bind = 0;
      else if (w.tick % 60 === 0) hurtHero(w, p, 7, "slash", b, 0, undefined, false);
    }
  }
  switch (b.mood) {
    case "prowl": {
      face(b, to, 1.8 * dt);
      walk(w, b, far > 4 ? 2.4 * pace : 0, dt, home, WARDENS.king.arena);
      if (b.t < b.pause || !hero) return;
      const roll = w.dice.roll();
      if (b.due % 4 === 1 && b.last !== "split") return next("split");
      if (b.phase >= 2 && b.bind <= 0 && b.due % 5 === 3) return next("bind");
      if (far < 4.4) return next("sweep");
      return next(roll < 0.5 || (b.last === "rain" && roll < 0.9) ? "roots" : "rain");
    }
    case "sweep":
      if (b.t < 0.6) face(b, to, 2.6 * dt);
      if (b.t > 0.55 && b.t < 0.95) walk(w, b, 7, dt, home, WARDENS.king.arena);
      once(0.8, () => {
        emit(w, "wswipe", b, -1, b.side, b.kind);
        reachFor(w, b, near, 0, 5, 1.6, 40, 9, "bleed");
      });
      return void (over() && go(b, "prowl"));
    case "roots":
      if (b.t < 0.9) face(b, to, 2 * dt);
      once(1.05, () => {
        emit(w, "wslam", b, -1, 0.8, b.kind);
        const n = 4 + b.phase;
        for (let i = 0; i < n; i++) {
          const a = b.yaw + (i - (n - 1) / 2) * 0.38;
          b.waves.push({ kind: "root", x: b.x + sin(a) * 1.5, z: b.z + cos(a) * 1.5, dx: sin(a), dz: cos(a), t: 0, long: 2, hit: 0 });
        }
      });
      return void (over() && go(b, "prowl"));
    case "rain":
      if (rainOn(w, b, near, dt, 4 + b.phase * 2, 0.24, 1.15, 2, 30, (m) => {
        emit(w, "wspit", { x: m.x, y: b.y, z: m.z }, -1, 0.8, b.kind);
        if (b.phase === 3) b.waves.push({ kind: "pool", x: m.x, z: m.z, dx: 1.9, dz: 0, t: 0, long: 5, hit: 0 });
      }) && over()) go(b, "prowl");
      return;
    case "bind":
      once(0.9, () => {
        b.bind = near.length > 1 ? 11 : 6;
        emit(w, "wbind", b, -1, 1, b.kind);
      });
      return void (b.t > 1.8 && go(b, "prowl"));
    case "split": {
      if (!b.done && b.t > 0.7) {
        b.done = true;
        // Each player gets false kings of their own; only one is there for both.
        const pair = near.length > 1, owners = pair ? [-1, 0, 1, 0, 1, ...(b.phase > 1 ? [0, 1] : [])] : [-1, -1, -1, -1, -1], a = w.dice.between(0, PI * 2), order = owners.map((o, i) => ({ o, real: i === 0, k: w.dice.roll() })).sort((p, q) => p.k - q.k);
        b.shades = order.map(({ o, real }, i) => {
          const t = a + (i / order.length) * PI * 2, x = home.x + sin(t) * 12.5, z = home.z + cos(t) * 12.5;
          return { x, z, yaw: t + PI, for: o, real, t: 0, gone: 0 };
        });
        emit(w, "wsplit", home, -1, 1, b.kind);
      }
      for (const s of b.shades) {
        s.t += dt;
        if (s.gone > 0) {
          s.gone += dt;
          continue;
        }
        const h = near.reduce<Hero | null>((o, p) => ((s.for === -1 || s.for === p.id) && (!o || hypot(p.x - s.x, p.z - s.z) < hypot(o.x - s.x, o.z - s.z)) ? p : o), null);
        if (!h) continue;
        const x = h.x - s.x, z = h.z - s.z, d = hypot(x, z) || 1;
        s.yaw = wrap(s.yaw + clamp(wrap(atan2(x, z) - s.yaw), -2 * dt, 2 * dt));
        if (s.t > 2 && d > 2.6) {
          s.x += (x / d) * 1.5 * pace * dt;
          s.z += (z / d) * 1.5 * pace * dt;
        }
      }
      b.shades = b.shades.filter((s) => s.gone < 0.9);
      const me = b.shades.find((s) => s.real);
      // A heart, for whoever listens instead of looking.
      if (me && b.t % 1.15 < dt) emit(w, "wbeat", me, -1, 1, b.kind);
      if (me) Object.assign(b, { x: me.x, z: me.z, yaw: me.yaw });
      if (over()) {
        // Nobody pointed at him: all of them strike.
        b.shades = [];
        emit(w, "wroar", b, -1, 1, b.kind);
        ring(b, b.x, b.z, 13);
        near.forEach((h) => hurtHero(w, h, 22, "slash", b, 6, "bleed"));
        go(b, "prowl");
      }
      return;
    }
    default:
      return go(b, "prowl");
  }
}
/** The ladles work whether or not anybody is there to fear them. */
export function tickLadles(w: World, dt: number) {
  const b = w.wardens.titan;
  if ([...b.pours, ...b.floods].some((t) => w.time - t < CALL.wait + CALL.last + 0.1)) pouring(w, b, homeOf(w, "titan"), dt);
}
