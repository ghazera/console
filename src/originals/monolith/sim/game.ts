// The game itself: builds a world, runs every system in order, lets players in and
// out, and turns a world into a save and back.
import type { Sky } from "../data/climate";
import { CREATURES, type Species } from "../data/creatures";
import { ITEM_IDS } from "../data/items";
import { TRACES } from "../data/lore";
import type { Rules } from "../data/rules";
import { sheltered, Land } from "../world/land";
import { cos, Dice, hypot, sin } from "../world/noise";
import { empty, make, put } from "./bag";
import { tickDeep } from "./deep";
import { populate, spawn, tickBeasts } from "./beasts";
import { erect, settle, tickBuild } from "./build";
import { tickShots } from "./combat";
import { tickWorks } from "./craft";
import { tickEvents } from "./events";
import { hurtBeast } from "./harm";
import { newHero, tickHero } from "./hero";
import { seasonOf, tickNature } from "./nature";
import { knownPiece, packHero, packWorld, restoreSlots, unpackHero, unpackSeen, type SavedHero, type SavedWorld } from "./save";
import { newAir, tickSky } from "./sky";
import { newStag, tickStag } from "./stag";
import { newWardens, tickLadles, tickWardens } from "./wardens";
import { newGrid, tickPower } from "./power";
import { newRig, RIGS, tickRigs, type RigKind } from "./rigs";
import { LOADS, tickPets } from "./tame";
import { newStory, tickStory, unpackStory } from "./story";
import { whole, type OldLook } from "../data/looks";
import { airAt, CHART, DT, idle, type Built, type Happening, type Hero, type Intent, type Look, type World } from "./state";
import { tickWorksites } from "./works";
import { SEASONS } from "../data/climate";
import { most } from "./survival";

export class Game {
  readonly world: World;
  /** Heroes whose player is not there: kept as they were left. */
  private away: SavedHero[] = [];

  constructor(world: World) {
    this.world = world;
  }
  static create(name: string, seed: number, rules: Rules): Game {
    const g = new Game(blank(name, seed, rules));
    populate(g.world);
    return g;
  }
  static load(s: SavedWorld): Game {
    const w = blank(s.name, s.seed, s.rules), g = new Game(w);
    w.time = s.time;
    w.day = s.day;
    s.marks.forEach(([id, health, back]) => w.marks.set(id, { health, back: back < 0 ? Infinity : back }));
    for (const [id, key, x, y, z, yaw, health, open, fuel, level, crop, store, work] of s.pieces) {
      if (!knownPiece(key)) continue;
      const p = erect(w, key, x, y, z, yaw, id);
      p.health = health;
      p.fuel = fuel;
      p.level = level;
      p.crop = crop || null;
      p.open = !!open;
      if (store && p.store) p.store = restoreSlots(store, p.store.length);
      if (work) p.work = work.map(([k, t]) => ({ id: k, t }));
      const leaf = p.solids[p.solids.length - 1];
      if (key.includes("door") && leaf) leaf.off = p.open;
    }
    w.serial = s.serial;
    settle(w, [...w.pieces.keys()]);
    s.drops.forEach(([stack, x, y, z]) => {
      const [one] = restoreSlots([stack], 1);
      if (one) w.drops.push({ id: ++w.serial, stack: one, x, y, z, vx: 0, vy: 0, vz: 0, t: 5, by: -1 });
    });
    w.graves = s.graves.map((o) => ({ id: ++w.serial, owner: o.owner, x: o.at[0], y: o.at[1], z: o.at[2], store: restoreSlots(o.store, 24) }));
    populate(w, s.herds.length);
    s.herds.forEach(([id, x, z, next]) => w.herds[id] && Object.assign(w.herds[id], { x, z, next }));
    s.beasts.forEach(([kind, herd, x, z, yaw, health, age]) => Object.assign(spawn(w, kind as Species, x, z, herd, age), { yaw, health }));
    for (const [kind, x, z, yaw, health, age, name, stay, by, load, gift, young] of s.pets ?? []) if (kind in CREATURES) {
      const b = Object.assign(spawn(w, kind as Species, x, z, -1, age), { yaw, health });
      b.y = w.space.floorAt(x, z, b.y + 2).y;
      b.pet = { name, mode: stay ? "stay" : "follow", by, load: load ? restoreSlots(load, LOADS) : null, gift, young, rider: -1 };
    }
    for (const [kind, x, y, z, yaw, charge, load] of s.rigs ?? []) if (kind in RIGS) {
      const r = newRig(w, kind as RigKind, x, y, z, yaw);
      r.charge = charge;
      if (load && r.load) r.load = restoreSlots(load, r.load.length);
    }
    s.air.forEach((a, i) => (w.air[i] = { ...newAir(a.sky as Sky, a.next as Sky, a.left), dir: w.air[i].dir }));
    if (w.air.some((a) => a.sky === "tornado")) w.air.forEach((a) => a.sky === "tornado" && (a.left = 0));
    w.known = new Set(s.known as never[]);
    w.unlocks = new Set(s.unlocks as never[]);
    w.traces = new Set(s.traces.filter((t) => t in TRACES) as never[]);
    w.story = unpackStory(s.story);
    w.met = new Set(s.met as never[]);
    w.sites = new Set(s.sites);
    w.opened = new Set(s.opened);
    w.pins = s.pins;
    // Worlds saved with fewer halls keep their own numbers and get the new ones.
    w.flags = { ...w.flags, ...s.flags, gates: w.flags.gates.map((t, i) => s.flags.gates?.[i] ?? t), fallen: { ...w.flags.fallen, ...s.flags.fallen }, fed: { ...w.flags.fed, ...s.flags.fed } };
    w.quiet = s.quiet;
    if (s.seen) w.seen = unpackSeen(s.seen, w.seen.length);
    s.columns.forEach((up, i) => {
      const f = w.land.kit.fixtures.find((o) => o.kind === "column" && o.rank === i);
      w.stag.columns[i] = up;
      if (f?.solid) f.solid.off = !up;
    });
    const vault = w.land.kit.fixtures.find((f) => f.kind === "vault");
    if (w.flags.vault && vault?.solid) vault.solid.off = true;
    w.dice.state = s.dice;
    g.away = s.heroes;
    return g;
  }
  save(): SavedWorld {
    return packWorld(this.world, this.away);
  }
  /** A player takes a place, at any moment. A new face starts beside the other one. */
  join(i: number, as: Look | OldLook): Hero {
    const look = whole(as), w = this.world, c = w.land.site("cradle"), kept = this.away[i], mate = w.heroes.find((h) => h.here && h.id !== i && h.state !== "dead");
    const side = i ? 1.3 : -1.3, at = { x: c.x + side * cos(c.yaw) + 8.6 * sin(c.yaw), y: c.level + 0.1, z: c.z - side * sin(c.yaw) + 8.6 * cos(c.yaw), yaw: c.yaw };
    const h = newHero(i, look, at);
    if (kept) {
      unpackHero(h, kept);
      h.look = { ...look, name: look.name || kept.look.name };
    } else {
      h.bag = empty(h.bag.length);
      // Hands stay free: what gets made goes to the first places of the belt.
      for (const [i, id, n] of [[5, "berry", 4], [6, "flask", 1], [7, "hammer", 1]] as const) h.bag[i] = make(id, n);
      if (w.rules.mode === "creative") for (const id of ["ironaxe", "ironpick", "sword", "bow", "ironarrow", "torch"] as const) put(h.bag, make(id, id === "ironarrow" ? 60 : 1));
      if (mate && hypot(mate.x - c.x, mate.z - c.z) > 40) Object.assign(h, { x: mate.x - sin(mate.yaw) * 1.4, y: mate.y + 0.1, z: mate.z - cos(mate.yaw) * 1.4, yaw: mate.yaw, eyeYaw: mate.yaw });
      h.health = most(h).health;
      h.stamina = most(h).stamina;
    }
    h.airFrom = h.y;
    // Never inside a wall that was not there before.
    const f = w.space.floorAt(h.x, h.z, h.y + 0.5);
    if (h.y < f.y) h.y = f.y;
    w.heroes[i] = h;
    if (i === 1 && !w.heroes[0]) w.heroes[0] = Object.assign(newHero(0, look, at), { here: false, state: "dead" });
    delete this.away[i];
    return h;
  }
  leave(i: number) {
    const h = this.world.heroes[i];
    if (!h?.here) return;
    this.away[i] = packHero(h);
    h.here = false;
    h.busy = false;
  }
  /** One step of a sixtieth of a second. */
  step(intents: (Intent | undefined)[]) {
    const w = this.world, dt = DT;
    w.tick++;
    w.time += dt;
    tickSky(w, dt);
    tickEvents(w, dt);
    for (const h of w.heroes) if (h.here) tickHero(w, h, intents[h.id] ?? idle(), dt);
    apart(w);
    tickWorksites(w, dt);
    tickStory(w, dt);
    tickBeasts(w, dt);
    tickPets(w);
    tickRigs(w, dt);
    tickStag(w, dt);
    tickWardens(w, dt);
    tickLadles(w, dt);
    tickDeep(w, dt);
    tickShots(w, dt);
    tickBuild(w, dt);
    tickPower(w, dt);
    const wet = (p: Built) => !p.dry && airAt(w, p.z).rain > 0.2 && sheltered(p.x, p.z) < 0.5;
    tickWorks(w, dt, wet, SEASONS[seasonOf(w.day)].growth * (w.sun < 0.5 ? 0.3 : 1));
    tickNature(w, dt, (b, damage, by) => hurtBeast(w, b, damage, "blunt", by, b));
  }
  drain(): Happening[] {
    const all = this.world.happenings;
    this.world.happenings = [];
    return all;
  }
}
/** Two people do not stand in the same place. */
function apart(w: World) {
  const [a, b] = w.heroes;
  if (!a?.here || !b?.here || ["zip", "ride"].includes(a.state) || ["zip", "ride"].includes(b.state) || Math.abs(a.y - b.y) > 1.5) return;
  const dx = b.x - a.x, dz = b.z - a.z, d = hypot(dx, dz), r = 0.6;
  if (d >= r || a.state === "dead" || b.state === "dead" || a.state === "down" || b.state === "down") return;
  const k = ((r - d) / 2) * 0.3, nx = d ? dx / d : 1, nz = d ? dz / d : 0;
  a.x -= nx * k;
  a.z -= nz * k;
  b.x += nx * k;
  b.z += nz * k;
}
function blank(name: string, seed: number, rules: Rules): World {
  const land = new Land(seed), lift = land.kit.fixtures.find((f) => f.kind === "lift")!;
  const w = {
    seed, name, rules: { ...rules }, land, space: land.space, dice: new Dice(seed ^ 0x2f6b), tick: 0, time: 0, day: 0.3, heroes: [], beasts: [], herds: [], pieces: new Map(), drops: [], graves: [], embers: [], rigs: [], grid: newGrid(), shots: [], falling: [], marks: new Map(),
    air: [newAir("clear", "cloudy", 330), newAir("mist", "cloudy", 260), newAir("fumes", "ash", 300), newAir("still", "pulse", 280), newAir("slack", "swell", 300), newAir("glass", "snowfall", 290)], twister: null, sun: 1, trouble: null, quiet: 260, happenings: [], known: new Set(rules.mode === "creative" ? ITEM_IDS : ["berry", "flask", "hammer"]), unlocks: new Set(rules.mode === "creative" ? ["glider", "stag", "filter", "mother", "titan", "king", "leviathan", "colosse"] : []), traces: new Set(), met: new Set(), sites: new Set(), opened: new Set(), pins: [],
    flags: { power: false, vault: false, altar: 0, gate: false, gateAt: 0, slain: 0, purge: false, gates: [-1, -1, -1, -1, -1], fallen: { mother: 0, titan: 0, king: 0, leviathan: 0, colosse: 0 }, fed: { mother: false, titan: false, king: false, leviathan: false, colosse: false }, knocks: 0 }, fires: new Map(), slide: null, knock: { n: 0, last: 0, answer: 0, at: 0 }, lift: { y: lift.y, to: lift.y, solid: lift.solid ?? null }, levers: [0, 0], serial: 0, revision: 0, capsule: null, story: newStory(), seen: new Uint8Array(CHART.w * CHART.h).fill(rules.mode === "creative" ? 1 : 0),
  } as unknown as World;
  w.air[1].dir = 2.4;
  w.air[2].dir = 1.1;
  w.stag = newStag(w);
  w.wardens = newWardens(w);
  land.gone = (id) => (w.marks.get(id)?.health ?? 1) <= 0;
  return w;
}
