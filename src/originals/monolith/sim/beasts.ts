// Creature AI. Each one senses, chooses a mood from its temper, and moves. They
// live among themselves: herds graze, packs hunt them, machines keep their round.
// The further from the players, the less often they think.
import { CREATURES, SPECIES, type Creature, type Species } from "../data/creatures";
import { piece } from "../data/pieces";
import type { Region } from "../world/land";
import { HALLS, regionAt } from "../world/land";
import { abs, atan2, clamp, cos, hypot, max, min, PI, sin, wrap } from "../world/noise";
import { batter } from "./build";
import { hurtBeast, hurtHero, meet, stagger } from "./harm";
import { glideTo, hold, moray, shoal, soar, splitter } from "./lurkers";
import { befriended, lured } from "./tame";
import { burning } from "./power";
import { vowed } from "./story";
import { airAt, defOf, emit, held, lightOf, newBody, passable, type Beast, type Herd, type Hero, type Mood, type World } from "./state";

const mood = (b: Beast, m: Mood) => {
  if (b.mood === m) return;
  b.mood = m;
  b.since = 0;
};
/** Somewhere that suits a species: water for some, ruins or woods for others. */
export function homeFor(w: World, kind: Species, region: Region): { x: number; z: number } {
  const { land, dice } = w, hall = HALLS[region], c = CREATURES[kind];
  for (let i = 0; i < 60; i++) {
    const a = dice.between(0, PI * 2), d = dice.between(40, hall.r - 45), x = hall.x + sin(a) * d, z = hall.z + cos(a) * d, y = land.height(x, z) - hall.water;
    if (region === 0 && hypot(x - land.site("cradle").x, z - land.site("cradle").z) < (c.temper === "hunter" || c.temper === "territorial" ? 95 : 45)) continue;
    if (land.sites.some((s) => ["nave", "maw", "crucible", "throne", "siphon", "zero"].includes(s.id) && hypot(s.x - x, s.z - z) < (s.id === "nave" || region > 1 ? 62 : 0))) continue;
    if (c.home === "water") {
      if (region === 4) {
        if (hall.water - land.height(x, z) < 4) continue;
        return { x, z };
      }
      if (region === 5) {
        const s = land.site("zero"), r = dice.between(46, 84);
        return { x: s.x + sin(a) * r, z: s.z + cos(a) * r };
      }
      if (region) return { x: hall.x + sin(a) * 22, z: hall.z + cos(a) * 22 };
      const p = land.river[dice.int(4, land.river.length - 1)];
      return { x: p.x, z: p.z };
    }
    if (c.home === "ruin") {
      const list = land.sites.filter((s) => s.region === region && !["cradle", "nave", "gate", "sluice", "spire", "quay", "crucible", "hollowgate", "redgate", "well", "throne", "mirror", "siphon", "drowned", "hang", "beacon", "tidegate", "seagate", "zero", "halt", "lastgate"].includes(s.id) && (kind !== "semeur" || s.id === "glass" || s.id === "hamlet")), s = dice.pick(list), t = dice.between(0, PI * 2);
      return { x: s.x + sin(t) * s.r * 0.8, z: s.z + cos(t) * s.r * 0.8 };
    }
    if (c.home === "meadow" ? y > 1.5 && y < (region > 1 ? 24 : 16) : c.home === "bog" ? y > -0.3 && y < 1.6 : c.home === "shore" ? y > -0.6 && y < 3 : y > 1.5) return { x, z };
  }
  return { x: hall.x, z: hall.z + 60 };
}
export function spawn(w: World, kind: Species, x: number, z: number, herd = -1, age = 1): Beast {
  const c = CREATURES[kind], k = 0.55 + 0.45 * age, b: Beast = {
    ...newBody(x, w.land.soil(x, z), z, c.radius * k, c.height * k), id: ++w.serial, kind, herd, yaw: w.dice.between(-PI, PI), health: c.health * k, mood: "calm", since: w.dice.between(0, 5), goal: { x, z }, foe: -1, prey: -1, act: null, rest: 0, aware: 0, hunger: w.dice.between(0, 200), age,
    dodge: 0, side: w.dice.roll() < 0.5 ? -1 : 1, stride: 0, sore: 0, burn: 0, lift: c.flies ? 0.5 : 0, owed: 0, mark: 0, trust: 0, calm: 0, pet: null,
  };
  if (c.swims) b.y = w.land.waterAt(z) - (c.lurks && c.region === 5 ? 1.7 : 0.9);
  else if (kind === "raie") b.y = max(b.y, w.land.waterAt(z)) + c.flies!;
  w.beasts.push(b);
  return b;
}
/** `from`: how many herds an older world already had; only the ones after it get their members here. */
export function populate(w: World, from = 0) {
  for (const kind of SPECIES) {
    const c = CREATURES[kind];
    for (let i = 0; i < c.groups; i++) {
      const at = homeFor(w, kind, c.region), size = w.dice.int(...c.group), herd: Herd = { id: w.herds.length, kind, region: c.region, ...at, size, next: 0, moving: null };
      w.herds.push(herd);
      if (herd.id >= from) for (let k = 0; k < size; k++) spawn(w, kind, at.x + w.dice.between(-5, 5), at.z + w.dice.between(-5, 5), herd.id);
    }
  }
}
/** Losses are made good after a while, by the young. */
function breed(w: World) {
  for (const h of w.herds) {
    const alive = w.beasts.filter((b) => b.herd === h.id && b.mood !== "dead").length;
    if (alive >= h.size) h.next = 0;
    else if (!h.next) h.next = w.day + CREATURES[h.kind].returns * (0.7 + 0.6 * w.dice.roll());
    else if (w.day > h.next && !w.heroes.some((o) => o.here && hypot(o.x - h.x, o.z - h.z) < 60)) {
      h.next = 0;
      const machine = CREATURES[h.kind].machine;
      spawn(w, h.kind, h.x + w.dice.between(-4, 4), h.z + w.dice.between(-4, 4), h.id, !machine && alive >= 2 ? 0 : 1);
    }
  }
}
/** Fog hides less from machines, and nothing from what lives in it. */
/** Until then, night hunters keep their distance. */
const FIRST_DUSK = 0.8;
const seesThrough = (c: Creature) => (c.name === "Voile" ? 0 : c.machine ? 0.35 : 0.6);
const awakeNow = (c: Creature, day: number) => c.awake === "both" || (c.awake === "day") === day > 0.35;
const holdsFire = (h: Hero) => held(h)?.id === "torch";
function firesNear(w: World, x: number, z: number, r: number) {
  for (const p of w.pieces.values()) {
    const d = piece(p.piece);
    if (d.glow && burning(w, p) && hypot(p.x - x, p.z - z) < r) return p;
  }
  return null;
}

export function tickBeasts(w: World, dt: number) {
  const day = lightOf(w);
  if (w.tick % 600 === 0) breed(w);
  for (let i = w.beasts.length - 1; i >= 0; i--) {
    const b = w.beasts[i];
    b.since += dt;
    b.sore = max(0, b.sore - dt);
    if (b.mood === "dead") {
      if (!b.grounded || b.lift > 0) {
        b.vy -= 18 * dt;
        b.vx *= 0.97;
        b.vz *= 0.97;
        b.lift = 0;
        w.space.move(b, dt);
      }
      if (b.since > 9) w.beasts.splice(i, 1);
      continue;
    }
    let far = Infinity;
    for (const h of w.heroes) if (h.here) far = min(far, hypot(h.x - b.x, h.z - b.z));
    const every = far < 70 ? 1 : far < 150 ? 5 : 24;
    if ((w.tick + b.id) % every) continue;
    think(w, b, dt * every, day, far);
  }
}
function sense(w: World, b: Beast, c: Creature, dt: number, day: number): Hero | null {
  const air = airAt(w, b.z), dim = 0.45 + 0.55 * max(day, c.awake === "night" || c.machine ? 1 : 0), clear = 1 - air.fog * seesThrough(c);
  let found: Hero | null = null, most = 0;
  const hush = w.trouble?.kind === "hush" && regionAt(b.z) === 3 ? 1.7 : 1, idle = c.machine && ((regionAt(b.z) === 2 && vowed(w, "forge", "hand")) || (regionAt(b.z) === 5 && vowed(w, "cold", "hand"))) ? 0.6 : 1;
  for (const h of w.heroes) {
    if (!h.here || h.state === "dead" || h.state === "down" || h.state === "sleep") continue;
    const dx = h.x - b.x, dz = h.z - b.z, d = hypot(dx, dz);
    if (d > 60 || abs(h.y - b.y) > 14) continue;
    let k = 0;
    const reach = c.sight * dim * clear * idle * (h.z > -522 && vowed(w, "garden", "beast") ? 0.55 : 1) * (h.crouch ? 0.5 : 1) * (holdsFire(h) && day < 0.4 ? 1.4 : 1), front = abs(wrap(atan2(dx, dz) - b.yaw)) < (b.aware > 0.5 ? 2.6 : 1.15);
    if (front && d < reach && (d < 4 || w.space.clear(b.x, b.y + b.height * 0.85, b.z, h.x, h.y + (h.crouch ? 0.8 : 1.5), h.z))) k = 1.2 + 1.4 * (1 - d / reach);
    if (d < c.hearing * h.noise * hush * (1 - air.rain * 0.4)) k = max(k, 1.3);
    // The wind carries a scent.
    if (c.smell && d < c.smell && cos(wrap(atan2(-dx, -dz) - air.dir)) * air.wind > 0.12) k = max(k, 0.55);
    if (d < b.radius + 1.3) k = max(k, 2.5);
    if (k > most) [found, most] = [h, k];
  }
  b.aware = clamp(b.aware + (most > 0 ? most * (w.rules.mode === "calm" && c.temper !== "shy" ? 0.5 : 1) : -0.22) * dt, 0, 2);
  return b.aware > 0.95 ? (found ?? (b.foe >= 0 && w.heroes[b.foe]?.here && ["up", "ride"].includes(w.heroes[b.foe].state) ? w.heroes[b.foe] : null)) : null;
}
function think(w: World, b: Beast, dt: number, day: number, far: number) {
  const c = defOf(b), herd = w.herds[b.herd], air = airAt(w, b.z), k = 0.55 + 0.45 * b.age;
  if (b.age < 1) {
    b.age = min(1, b.age + dt / (w.rules.day * 60 * 1.5));
    b.radius = c.radius * k;
    b.height = c.height * k;
  }
  if (b.burn > 0) {
    b.burn -= dt;
    b.health -= 5 * dt;
    if (b.health <= 0) return void hurtBeast(w, b, 1, "blunt", b.foe, b);
    if (c.fears && b.mood !== "stagger") mood(b, "flee");
  }
  b.rest = max(0, b.rest - dt);
  b.hunger += dt;
  if (b.mood === "stagger") {
    slide(w, b, 0, 0, dt);
    if (b.since > 0) mood(b, c.temper === "shy" || c.temper === "calm" ? "flee" : "chase");
    return;
  }
  if (b.act) return strikeOn(w, b, c, dt);
  if (b.pet) return befriended(w, b, c, dt, {
    steer: (x, z, speed) => (mood(b, "calm"), steer(w, b, x, z, speed, dt)),
    rest: () => {
      if (b.mood !== "eat" || b.since > 5) mood(b, b.pet!.mode === "stay" && !awakeNow(c, day) ? "sleep" : b.since > 4 + (b.id % 4) && b.mood === "calm" ? "graze" : b.mood === "graze" && b.since < 4 ? "graze" : "calm");
      slide(w, b, 0, 0, dt);
    },
    strike: (o) => {
      turnTo(b, atan2(o.x - b.x, o.z - b.z), c.turn * dt);
      return b.rest <= 0 && !!c.moves.length && begin(w, b, c, o, hypot(o.x - b.x, o.z - b.z));
    },
  });
  if (b.trust && w.time > b.calm + 120) {
    b.trust--;
    b.calm = w.time;
  }
  // Something good, held low, by somebody who does not move much.
  const friend = far < 16 && c.tame ? lured(w, b) : null;
  if (friend) {
    const x = friend.x - b.x, z = friend.z - b.z, l = hypot(x, z);
    b.aware = min(b.aware, 0.6);
    b.foe = -1;
    if (b.mood !== "eat" || b.since > 5) mood(b, "wary");
    if (l > 1.7 + b.radius && hypot(friend.vx, friend.vz) < 1.4 && b.mood !== "eat" && b.since > 1) return steer(w, b, x / l, z / l, c.walk * 1.1, dt);
    turnTo(b, atan2(x, z), c.turn * 0.6 * dt);
    return slide(w, b, 0, 0, dt);
  }
  if (c.lurks) return regionAt(b.z) === 5 ? splitter(w, b, c, dt, herd) : moray(w, b, c, dt, herd);
  if (b.kind === "virgule") return shoal(w, b, c, dt, herd);
  if (c.swims) return swim(w, b, c, dt, herd);
  if (b.kind === "raie") {
    const near = far < 30 ? sense(w, b, c, dt, day) : null;
    if (near && !w.met.has(b.kind) && hypot(near.x - b.x, near.z - b.z) < 13) meet(w, b);
    return soar(w, b, c, dt, herd, near);
  }
  if (c.flies && c.temper === "shy") return flock(w, b, c, dt, day, herd, air.wind + air.rain);
  const foe = far < 62 ? sense(w, b, c, dt, day) : null;
  if (foe && !w.met.has(b.kind) && hypot(foe.x - b.x, foe.z - b.z) < 13) meet(w, b);
  const d = foe ? hypot(foe.x - b.x, foe.z - b.z) : Infinity, storm = air.rain > 0.7 || air.wind > 0.85;
  const away = herd ? hypot(b.x - herd.x, b.z - herd.z) : 0;
  const run = (from: { x: number; z: number }, pace = 1) => {
    const a = atan2(b.x - from.x, b.z - from.z) + sin(w.time * 1.7 + b.id) * 0.4;
    steer(w, b, sin(a), cos(a), c.run * pace, dt);
  };
  const to = (x: number, z: number, speed: number) => {
    const dx = x - b.x, dz = z - b.z, l = hypot(dx, dz);
    if (l > 0.5) steer(w, b, dx / l, dz / l, speed * min(1, 0.35 + l / 3), dt);
    else slide(w, b, 0, 0, dt);
    return l;
  };
  // Fire keeps the living at a distance.
  if (c.fears && b.mood !== "flee") {
    const flame = (w.tick + b.id) % 12 === 0 || b.dodge > 0 ? firesNear(w, b.x, b.z, 7) : null;
    if (flame) {
      b.dodge = 1.2;
      b.goal = { x: flame.x, z: flame.z };
    }
    if ((b.dodge -= dt) > 0) return run(b.goal, 0.7);
  }

  switch (c.temper) {
    case "shy":
      if (foe) {
        if (b.mood !== "flee") {
          emit(w, "cry", b, -1, 0.7, b.kind);
          // One bolts, all bolt.
          for (const o of w.beasts) if (o.herd === b.herd && o.mood !== "dead" && hypot(o.x - b.x, o.z - b.z) < 26) {
            mood(o, "flee");
            o.foe = foe.id;
            o.aware = 1.4;
          }
        }
        b.foe = foe.id;
      }
      if (b.mood === "flee") {
        const h = w.heroes[b.foe] ?? foe;
        if (b.since > 4.5 && (!h || hypot(h.x - b.x, h.z - b.z) > c.sight * 1.1)) mood(b, "wary");
        else return h && hypot(h.x - b.x, h.z - b.z) < 60 ? run(h) : run(b.goal);
      }
      break;
    case "calm":
      if (b.mood === "flee" || (b.foe >= 0 && b.aware > 0.9 && b.since < 9)) {
        const h = w.heroes[b.foe];
        if (h && b.health < c.health * k && hypot(h.x - b.x, h.z - b.z) < 3.2 && b.rest <= 0) return begin(w, b, c, h, hypot(h.x - b.x, h.z - b.z));
        if (h && b.health < c.health * k * 0.7 && b.since < 9) return run(h);
        if (b.mood === "flee" && b.since > 5) mood(b, "calm");
      }
      break;
    case "territorial":
      if (foe && b.mood !== "chase" && b.mood !== "fight") {
        const near = c.machine ? 7 : 8.5;
        if (b.health < c.health * k * 0.98) mood(b, "chase");
        else if (d < near) {
          if (b.mood !== "warn") {
            mood(b, "warn");
            emit(w, "warn", b, -1, 1, b.kind);
          }
          turnTo(b, atan2(foe.x - b.x, foe.z - b.z), c.turn * dt);
          slide(w, b, 0, 0, dt);
          if (b.since > 1.9 || d < 3.4) mood(b, "chase");
          b.foe = foe.id;
          return;
        } else if (b.mood === "warn") mood(b, "wary");
      }
      if (b.mood === "chase") return hunt(w, b, c, dt, 30);
      break;
    case "guard":
      return watch(w, b, c, foe, dt, herd);
    case "rooted": {
      const near = [...w.heroes.filter((h) => h.here && h.state === "up"), ...w.beasts.filter((o) => o !== b && o.kind !== "avaloir" && o.mood !== "dead" && hypot(o.x - b.x, o.z - b.z) < 5)].map((o) => ({ o, d: hypot(o.x - b.x, o.z - b.z) })).sort((p, q) => p.d - q.d)[0];
      b.vx = b.vz = 0;
      if (near && near.d < c.sight) {
        mood(b, "fight");
        turnTo(b, atan2(near.o.x - b.x, near.o.z - b.z), c.turn * dt);
        if (near.d < c.moves[0].from && b.rest <= 0) begin(w, b, c, near.o, near.d);
      } else mood(b, "calm");
      return;
    }
    case "hunter":
      if (foe && b.mood !== "chase") {
        b.foe = foe.id;
        // Creeps closer first, and calls the others.
        if (b.mood !== "stalk") {
          mood(b, "stalk");
          emit(w, "growl", b, -1, 0.7, b.kind);
          for (const o of w.beasts) if (o !== b && o.herd === b.herd && o.mood !== "dead" && hypot(o.x - b.x, o.z - b.z) < 45) {
            o.aware = 1.6;
            o.foe = foe.id;
            if (o.mood !== "chase") mood(o, "stalk");
          }
        }
        // Before the first dusk they only follow and watch: nobody arrives knowing how to fight.
        if (c.awake === "night" && w.day < FIRST_DUSK && b.health >= c.health * k) {
          if (d < 11) return run(foe, 0.6);
          if (b.since > 9) b.since = 0;
          return d > 17 ? void to(foe.x, foe.z, c.walk) : (turnTo(b, atan2(foe.x - b.x, foe.z - b.z), c.turn * dt), slide(w, b, 0, 0, dt));
        }
        if (d < 9 || b.since > 3.5 || b.health < c.health * k) {
          mood(b, "chase");
          emit(w, "howl", b, -1, 1, b.kind);
        } else return void to(foe.x + sin(b.id * 2.1) * 6, foe.z + cos(b.id * 2.1) * 6, c.walk * 1.9);
      }
      if (b.mood === "chase") return hunt(w, b, c, dt, 42);
      break;
  }
  if (b.mood === "stalk" || b.mood === "wary") {
    if (b.since > 4) mood(b, "calm");
    else if (b.foe >= 0 && w.heroes[b.foe]) turnTo(b, atan2(w.heroes[b.foe].x - b.x, w.heroes[b.foe].z - b.z), c.turn * 0.5 * dt);
    return slide(w, b, 0, 0, dt);
  }
  if (c.prey && prowl(w, b, c, dt)) return;
  daily(w, b, c, dt, day, herd, storm, away, to);
}
/** An ordinary day: grazing, walking about, drinking, sleeping, sheltering. */
function daily(w: World, b: Beast, c: Creature, dt: number, day: number, herd: Herd | undefined, storm: boolean, away: number, to: (x: number, z: number, speed: number) => number) {
  if (herd?.moving) {
    const l = to(herd.x + sin(b.id) * 6, herd.z + cos(b.id) * 6, c.walk * 1.7);
    if (l < 9 && b.id === w.beasts.find((o) => o.herd === herd.id)?.id) {
      herd.x += clamp(herd.moving.x - herd.x, -8, 8);
      herd.z += clamp(herd.moving.z - herd.z, -8, 8);
      if (hypot(herd.moving.x - herd.x, herd.moving.z - herd.z) < 9) herd.moving = null;
    }
    mood(b, "calm");
    return;
  }
  const up = awakeNow(c, day);
  if (!up && !storm) {
    if (b.mood !== "sleep") {
      if (away > 16 && herd) return void to(herd.x, herd.z, c.walk);
      mood(b, "sleep");
    }
    return slide(w, b, 0, 0, dt);
  }
  if (b.mood === "sleep") mood(b, "calm");
  if (b.mood === "eat") {
    if (b.since > 9) {
      mood(b, "calm");
      b.hunger = 0;
    }
    return slide(w, b, 0, 0, dt);
  }
  if (b.mood === "graze" || b.mood === "drink") {
    if (b.since > 3 + (b.id % 5)) mood(b, "calm");
    return slide(w, b, 0, 0, dt);
  }
  const l = to(b.goal.x, b.goal.z, storm ? c.run * 0.5 : c.walk);
  if (l < 1.2 || b.since > 14) {
    if (l < 1.2 && w.dice.roll() < 0.65) mood(b, "graze");
    b.since = 0;
    const a = w.dice.between(0, PI * 2), r = w.dice.between(3, storm ? 6 : 17), x = (herd?.x ?? b.x) + sin(a) * r, z = (herd?.z ?? b.z) + cos(a) * r;
    b.goal = { x, z };
  }
}
/** Hunters also hunt when nobody is looking. */
function prowl(w: World, b: Beast, c: Creature, dt: number): boolean {
  if (b.prey < 0 && b.hunger > 150 && (w.tick + b.id) % 48 < 24) {
    let near = c.sight * 1.3;
    for (const o of w.beasts) if (c.prey!.includes(o.kind) && o.mood !== "dead") {
      const d = hypot(o.x - b.x, o.z - b.z);
      if (d < near) {
        near = d;
        b.prey = o.id;
      }
    }
  }
  if (b.prey < 0) return false;
  const o = w.beasts.find((p) => p.id === b.prey);
  if (!o || o.mood === "dead") {
    if (o && hypot(o.x - b.x, o.z - b.z) < 3) mood(b, "eat");
    b.prey = -1;
    b.hunger = o ? 0 : 100;
    return false;
  }
  const dx = o.x - b.x, dz = o.z - b.z, d = hypot(dx, dz);
  if (d > c.sight * 2) {
    b.prey = -1;
    return false;
  }
  o.goal = { x: b.x, z: b.z };
  if (d < 14 && o.mood !== "flee" && CREATURES[o.kind].temper === "shy") {
    mood(o, "flee");
    o.foe = -1;
  }
  steer(w, b, dx / d, dz / d, d < 16 ? c.run * 1.06 : c.walk * 2, dt);
  if (d < 1.5 + b.radius && b.rest <= 0) {
    b.rest = 1;
    emit(w, "growl", b, -1, 0.5, b.kind);
    hurtBeast(w, o, 13, "pierce", -1, b, 1);
    if (o.kind === "boutoir" && w.dice.roll() < 0.5) hurtBeast(w, b, 16, "blunt", -1, o, 4);
  }
  return true;
}
function hunt(w: World, b: Beast, c: Creature, dt: number, leash: number) {
  const h = w.heroes[b.foe], herd = w.herds[b.herd];
  const lost = !h || !h.here || h.state === "dead" || h.state === "down" || (b.aware < 0.2 && b.since > 6) || regionAt(h.z) !== regionAt(b.z);
  if (lost || (herd && !w.trouble?.data && hypot(b.x - herd.x, b.z - herd.z) > leash * 2.2)) {
    b.foe = -1;
    b.aware = 0;
    b.goal = { x: herd?.x ?? b.x, z: herd?.z ?? b.z };
    return mood(b, "wary");
  }
  const dx = h.x - b.x, dz = h.z - b.z, d = hypot(dx, dz), pack = w.beasts.filter((o) => o.herd === b.herd && o.mood !== "dead" && o.foe === b.foe);
  // It says something again, in a voice one knows.
  if (b.kind === "chuchoteur" && d > 7 && (w.tick + b.id * 37) % 380 === 0) emit(w, "whisper", b, h.id, 1);
  // Hurt and alone, it thinks better of it.
  if (c.temper === "hunter" && !c.machine && b.health < c.health * 0.22 && pack.length < 2 && b.since > 2) {
    b.aware = 0;
    return mood(b, "flee");
  }
  const brave = !c.fears || !(holdsFire(h) || firesNear(w, h.x, h.z, 6)) || b.health < c.health * 0.5;
  if (!brave && d < 8.5) {
    // Circles just out of reach of the flame.
    const a = atan2(-dx, -dz) + b.side * 0.9;
    if (w.dice.roll() < 0.12 * dt) b.side = -b.side;
    return steer(w, b, h.x + sin(a) * 7.5 - b.x, h.z + cos(a) * 7.5 - b.z, c.walk * 1.8, dt, true);
  }
  if (b.rest <= 0 && begin(w, b, c, h, d)) return;
  // Walls in the way get what they deserve.
  if (b.bumped && b.bumped.tag > 0 && d < 9 && b.rest <= 0.2 && !c.flies) {
    const p = w.pieces.get(b.bumped.tag);
    if (p) {
      b.rest = 1.3;
      batter(w, p, (c.moves[0]?.damage ?? 8) * 1.1 * w.rules.harm);
      return;
    }
  }
  const rank = pack.indexOf(b), wait = b.rest > 0.25 && d < 4.5, spread = pack.length > 1 && d < 9 ? ((rank / pack.length) * PI * 2 + w.time * 0.3) * (wait ? 1 : 0.2) : 0;
  if (wait) {
    const a = atan2(-dx, -dz) + b.side * 0.7;
    turnTo(b, atan2(dx, dz), c.turn * dt);
    return steer(w, b, h.x + sin(a) * 4 - b.x, h.z + cos(a) * 4 - b.z, c.walk * 1.7, dt, true);
  }
  steer(w, b, dx + sin(spread) * 2, dz + cos(spread) * 2, d < 1.4 + b.radius ? 0 : c.run, dt);
}
function begin(w: World, b: Beast, c: Creature, at: { x: number; z: number; y?: number }, d: number): boolean {
  const off = abs(wrap(atan2(at.x - b.x, at.z - b.z) - b.yaw)), picks = c.moves.map((m, i) => ({ m, i })).filter(({ m }) => d < m.from && off < max(0.5, m.arc * 0.9) && (d > m.from * 0.45 || m.from < 4.5));
  if (!picks.length || (c.flies === undefined && at.y !== undefined && abs(at.y - b.y) > 2.6)) {
    if (d < 4) turnTo(b, atan2(at.x - b.x, at.z - b.z), c.turn / 60);
    return false;
  }
  const { i } = picks[w.dice.int(0, picks.length - 1)];
  b.act = { move: i, t: 0, done: false, x: at.x, z: at.z };
  mood(b, "fight");
  emit(w, "growl", b, -1, 1, b.kind);
  return true;
}
function strikeOn(w: World, b: Beast, c: Creature, dt: number) {
  const a = b.act!, m = c.moves[a.move], h = w.heroes[b.foe], hero = h?.here && h.state !== "dead" && h.state !== "down" ? h : null;
  a.t += dt;
  if (a.t < m.windup) {
    if (hero && a.t < m.windup * 0.75) {
      a.x = hero.x;
      a.z = hero.z;
    }
    turnTo(b, atan2(a.x - b.x, a.z - b.z), c.turn * 0.9 * dt);
    return slide(w, b, 0, 0, dt);
  }
  if (a.t < m.windup + m.active) {
    if (m.rush) {
      b.vx = sin(b.yaw) * m.rush;
      b.vz = cos(b.yaw) * m.rush;
      drift(w, b, dt);
      // A boar meeting a wall has a headache.
      if (b.bumped && m.rush > 9 && b.kind === "boutoir") {
        const p = b.bumped.tag > 0 ? w.pieces.get(b.bumped.tag) : null;
        if (p) batter(w, p, 45 * w.rules.harm);
        emit(w, "crash", b, -1, 0.4);
        b.act = null;
        return stagger(w, b, 1.6);
      }
    } else slide(w, b, 0, 0, dt);
    if (!a.done) {
      if (m.shot) {
        a.done = true;
        if (hero) {
          const dx = hero.x - b.x, dy = hero.y + 1 - b.y - 0.35, dz = hero.z - b.z, l = hypot(dx, dy, dz) || 1;
          w.shots.push({ id: ++w.serial, x: b.x + dx / l * 0.6, y: b.y + 0.35, z: b.z + dz / l * 0.6, vx: (dx / l) * m.shot, vy: (dy / l) * m.shot, vz: (dz / l) * m.shot, t: 0, damage: m.damage, fire: false, by: -1, spark: true, still: false, id_: null, harm: m.harm, gives: m.gives });
          emit(w, m.harm === "shock" ? "zap" : m.harm === "blunt" ? "slag" : "arrow", b, -1, 0.5);
        }
      } else if (b.pet) {
        for (const o of w.beasts) {
          const dx = o.x - b.x, dz = o.z - b.z;
          if (a.done || o.pet || o.mood === "dead" || hypot(dx, dz) > m.reach + b.radius * 0.6 + o.radius || abs(wrap(atan2(dx, dz) - b.yaw)) > m.arc + 0.4) continue;
          a.done = true;
          hurtBeast(w, o, m.damage * 1.2, m.harm, -1, b, m.push ?? 2);
        }
      } else for (const o of w.heroes) {
        if (!o.here) continue;
        const dx = o.x - b.x, dz = o.z - b.z, d = hypot(dx, dz);
        if (d > m.reach + b.radius * 0.6 + o.radius || abs(wrap(atan2(dx, dz) - b.yaw)) > m.arc + 0.25 || abs(o.y - b.y) > max(2, b.height)) continue;
        const result = hurtHero(w, o, m.damage * (0.55 + 0.45 * b.age), m.harm, b, m.push ?? 2, m.gives);
        if (result === "miss") continue;
        a.done = true;
        if (result === "parry") {
          emit(w, "parry", b, o.id, 1);
          return stagger(w, b, 1.5 * (o.act?.step || 1));
        }
      }
      // Rooted flowers eat whatever passes.
      if (!a.done && b.kind === "avaloir") for (const o of w.beasts) if (o !== b && o.mood !== "dead" && o.kind !== "avaloir" && hypot(o.x - b.x, o.z - b.z) < m.reach && !a.done) {
        a.done = true;
        hurtBeast(w, o, m.damage, "pierce", -1, b, -2);
      }
    }
    return;
  }
  slide(w, b, 0, 0, dt);
  if (a.t > m.windup + m.active + m.recover) {
    b.act = null;
    b.rest = m.pause * (0.7 + 0.6 * w.dice.roll()) * (w.rules.mode === "calm" ? 1.6 : 1);
    mood(b, b.pet ? "calm" : c.temper === "rooted" ? "fight" : c.temper === "calm" ? "flee" : c.temper === "guard" ? "alarm" : "chase");
  }
}
/** A drone's round. When it sees somebody it calls, then shoots. */
function watch(w: World, b: Beast, c: Creature, foe: Hero | null, dt: number, herd?: Herd) {
  if (foe && b.mood !== "alarm") {
    mood(b, "alarm");
    b.foe = foe.id;
    emit(w, "alarm", b, foe.id, 1, b.kind);
    for (const o of w.beasts) if (o !== b && CREATURES[o.kind].machine && CREATURES[o.kind].temper !== "shy" && o.mood !== "dead" && hypot(o.x - b.x, o.z - b.z) < 55) {
      o.aware = 1.8;
      o.foe = foe.id;
      if (CREATURES[o.kind].temper === "territorial") mood(o, "chase");
    }
  }
  if (b.mood === "alarm") {
    const h = w.heroes[b.foe];
    if (!h || !h.here || h.state !== "up" || (b.aware < 0.1 && b.since > 5) || (herd && hypot(b.x - herd.x, b.z - herd.z) > 75)) {
      mood(b, "calm");
      b.foe = -1;
      return;
    }
    const dx = h.x - b.x, dz = h.z - b.z, d = hypot(dx, dz);
    turnTo(b, atan2(dx, dz), c.turn * dt);
    if (b.rest <= 0 && b.since > 1.1 && w.space.clear(b.x, b.y + 0.4, b.z, h.x, h.y + 1.1, h.z) && begin(w, b, c, h, d)) return;
    const want = d > 9 ? 1 : d < 6 ? -1 : 0, a = atan2(dx, dz) + b.side * 1.35;
    if (w.dice.roll() < 0.25 * dt) b.side = -b.side;
    return hover(w, b, (dx / d) * want + sin(a) * 0.6, (dz / d) * want + cos(a) * 0.6, c.run, dt, h.y + 2.1);
  }
  const dx = b.goal.x - b.x, dz = b.goal.z - b.z, l = hypot(dx, dz);
  if (l < 1.5 || b.since > 16) {
    b.since = 0;
    const a = atan2(b.x - (herd?.x ?? b.x), b.z - (herd?.z ?? b.z)) + w.dice.between(0.6, 1.5);
    b.goal = { x: (herd?.x ?? b.x) + sin(a) * 17, z: (herd?.z ?? b.z) + cos(a) * 17 };
  }
  turnTo(b, atan2(dx, dz), c.turn * 0.6 * dt);
  hover(w, b, dx / (l || 1), dz / (l || 1), c.walk, dt, null);
}
function hover(w: World, b: Beast, x: number, z: number, speed: number, dt: number, at: number | null) {
  b.vx += (x * speed - b.vx) * min(1, 2.4 * dt);
  b.vz += (z * speed - b.vz) * min(1, 2.4 * dt);
  const base = max(w.space.floorAt(b.x, b.z, b.y + 0.5).y, w.land.waterAt(b.z)), want = max(base + 2.3, at ?? -99) + sin(w.time * 1.6 + b.id) * 0.25;
  b.vy = clamp((want - b.y) * 2.2, -4, 4);
  w.space.move(b, dt, 0.3);
}
function turnTo(b: Beast, to: number, most: number) {
  b.yaw = wrap(b.yaw + clamp(wrap(to - b.yaw), -most, most));
}
/** Walks towards a direction, looking for a way round water, cliffs and walls. */
function steer(w: World, b: Beast, x: number, z: number, speed: number, dt: number, strafe = false) {
  const c = defOf(b), l = hypot(x, z) || 1, base = atan2(x / l, z / l), water = c.wades ? -999 : w.land.waterAt(b.z);
  if (b.kind === "raie") return void glideTo(w, b, c, b.x + x, b.z + z, speed, dt);
  let bestA = base, bestScore = -Infinity;
  if (speed > 0.1) for (const o of [0, 0.45, -0.45, 0.95, -0.95, 1.6, -1.6]) {
    const a = base + o, px = b.x + sin(a) * (1.4 + speed * 0.28), pz = b.z + cos(a) * (1.4 + speed * 0.28), y = w.land.soil(px, pz), up = (y - w.land.soil(b.x, b.z)) / (1.4 + speed * 0.28);
    let s = -abs(o) - (o * b.side < 0 ? 0.06 : 0);
    if (water - y > 0.75) s -= 6;
    if (abs(up) > 0.95) s -= 4;
    if (b.bumped && abs(o) < 0.3) s -= 1.5;
    if (s > bestScore) [bestScore, bestA] = [s, a];
    if (o === 0 && s > -0.1) break;
  }
  if (!strafe) turnTo(b, bestA, c.turn * dt);
  const go = strafe ? bestA : b.yaw, align = strafe ? 1 : max(0.15, cos(wrap(bestA - b.yaw)));
  slide(w, b, sin(go) * speed * align, cos(go) * speed * align, dt);
}
function slide(w: World, b: Beast, vx: number, vz: number, dt: number) {
  const k = min(1, 7 * dt);
  b.vx += (vx - b.vx) * k;
  b.vz += (vz - b.vz) * k;
  if (b.kind === "raie") return hold(w, b, defOf(b), dt);
  drift(w, b, dt);
}
const shut = () => false;
function drift(w: World, b: Beast, dt: number) {
  if (dt < 0.05) {
    // Bodies make room for each other.
    if ((w.tick + b.id) % 3 === 0) for (const o of w.beasts) if (o !== b && o.mood !== "dead" && abs(o.x - b.x) < 2 && abs(o.z - b.z) < 2) {
      const dx = b.x - o.x, dz = b.z - o.z, d = hypot(dx, dz) || 0.01, r = b.radius + o.radius + 0.1;
      if (d < r) {
        b.vx += (dx / d) * (r - d) * 5;
        b.vz += (dz / d) * (r - d) * 5;
      }
    }
    b.vy -= 18 * dt;
    w.space.move(b, dt, 0.7);
  } else {
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    b.y = w.land.soil(b.x, b.z);
  }
  w.land.confine(b, b.pet ? passable(w) : shut, 9);
  b.stride += hypot(b.vx, b.vz) * dt;
}
/** Small metal birds: on the ground they peck, in the air they are one thing. */
function flock(w: World, b: Beast, c: Creature, dt: number, day: number, herd: Herd | undefined, weather: number) {
  let scare = false;
  for (const h of w.heroes) if (h.here && hypot(h.x - b.x, h.z - b.z) < (h.crouch ? 6 : 13) && h.state !== "dead" && b.lift < 3) scare = true;
  if ((scare || weather > 1.1) && b.mood !== "flee" && herd) {
    emit(w, "wing", b);
    const a = w.dice.between(0, PI * 2), hall = HALLS[regionAt(b.z)], out = hall.r - 90, x = clamp(herd.x + sin(a) * 60, hall.x - out, hall.x + out), z = clamp(herd.z + cos(a) * 60, hall.z - out, hall.z + out);
    herd.x = x;
    herd.z = z;
    for (const o of w.beasts) if (o.herd === b.herd && o.mood !== "dead") mood(o, "flee");
  }
  const hx = herd?.x ?? b.x, hz = herd?.z ?? b.z;
  if (b.mood === "flee") {
    // Around the new place in a wide ring, then down.
    const t = w.time * 0.9 + b.id * 0.7, r = 9 + sin(b.id * 3 + w.time) * 4, x = hx + sin(t) * r - b.x, z = hz + cos(t) * r - b.z, l = hypot(x, z) || 1, sinking = b.since > 13 + (b.id % 4);
    b.vx += ((x / l) * c.run - b.vx) * min(1, 1.6 * dt);
    b.vz += ((z / l) * c.run - b.vz) * min(1, 1.6 * dt);
    b.lift += ((sinking && !(b.kind === "ombelle" && w.air[3].sky === "pulse") ? 0 : c.flies! + sin(b.id) * 2) - b.lift) * min(1, 0.8 * dt);
    turnTo(b, atan2(b.vx, b.vz), 6 * dt);
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    b.y = max(w.land.soil(b.x, b.z), w.land.waterAt(b.z)) + b.lift;
    if (sinking && b.lift < 0.25) {
      b.lift = 0;
      mood(b, "calm");
    }
    return;
  }
  b.lift = 0;
  if (day < 0.2 && c.awake !== "both") return mood(b, "sleep");
  if (b.since > 1.5 + (b.id % 7) * 0.5) {
    b.since = 0;
    b.goal = { x: hx + w.dice.between(-6, 6), z: hz + w.dice.between(-6, 6) };
    mood(b, w.dice.roll() < 0.6 ? "graze" : "calm");
    b.since = 0;
  }
  if (b.mood === "calm") steer(w, b, b.goal.x - b.x, b.goal.z - b.z, c.walk, dt);
  else slide(w, b, 0, 0, dt);
}
function swim(w: World, b: Beast, c: Creature, dt: number, herd?: Herd) {
  let flee: Hero | null = null;
  for (const h of w.heroes) if (h.here && hypot(h.x - b.x, h.z - b.z) < (h.crouch ? 1.8 : 4)) flee = h;
  if (flee) mood(b, "flee");
  else if (b.mood === "flee" && b.since > 2.5) mood(b, "calm");
  if (hypot(b.goal.x - b.x, b.goal.z - b.z) < 1.5 || b.since > 10) {
    b.since = 0;
    // Up and down the river, never on land.
    const region = regionAt(b.z);
    if (region) {
      const hall = HALLS[region], t = atan2(b.x - hall.x, b.z - hall.z) + w.dice.between(-0.9, 0.9), r = w.dice.between(16, 30);
      b.goal = { x: hall.x + sin(t) * r, z: hall.z + cos(t) * r };
    } else {
      const at = w.dice.pick(w.land.river);
      if (herd && hypot(at.x - herd.x, at.z - herd.z) < 60) b.goal = { x: at.x + w.dice.between(-3, 3), z: at.z + w.dice.between(-3, 3) };
    }
  }
  const a = flee && b.mood === "flee" ? atan2(b.x - flee.x, b.z - flee.z) : atan2(b.goal.x - b.x, b.goal.z - b.z), speed = b.mood === "flee" ? c.run : c.walk, nx = b.x + sin(b.yaw) * speed * dt, nz = b.z + cos(b.yaw) * speed * dt;
  turnTo(b, a, c.turn * dt);
  if (w.land.waterAt(nz) - w.land.soil(nx, nz) > 0.7) {
    b.x = nx;
    b.z = nz;
  } else {
    b.yaw = wrap(b.yaw + 2.4 * dt * b.side);
    if (regionAt(b.z)) {
      const hall = HALLS[regionAt(b.z)], d = hypot(b.x - hall.x, b.z - hall.z) || 1, r = d < 20 ? 24 : 20;
      b.x += (hall.x + ((b.x - hall.x) / d) * r - b.x) * min(1, dt);
      b.z += (hall.z + ((b.z - hall.z) / d) * r - b.z) * min(1, dt);
    } else if (w.land.riverAt(b.x, b.z) > 4) {
      const p = w.land.river.reduce((q, o) => (hypot(o.x - b.x, o.z - b.z) < hypot(q.x - b.x, q.z - b.z) ? o : q));
      b.x += (p.x - b.x) * min(1, dt);
      b.z += (p.z - b.z) * min(1, dt);
    }
  }
  b.stride += speed * dt;
  const soil = w.land.soil(b.x, b.z), top = w.land.waterAt(b.z) - 0.4;
  b.y = clamp(top - 0.5 + sin(w.time * 0.5 + b.id) * 0.4, min(soil + 0.25, top), top);
}
