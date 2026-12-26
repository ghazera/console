// Time, seasons and weather. Two climates live side by side, one per hall.
import { FORECAST, REGIONS, SEASONS, SKIES, type Sky } from "../data/climate";
import { piece, STRENGTH } from "../data/pieces";
import { HALLS, regionAt, sheltered, type Region } from "../world/land";
import { clamp, cos, hypot, max, min, PI, sin } from "../world/noise";
import { batter } from "./build";
import { hurtBeast, hurtHero } from "./harm";
import { NODES } from "../data/nodes";
import { growthNear, seasonOf } from "./nature";
import { vowed } from "./story";
import { clock, emit, EMBER, type Air, type World } from "./state";

export const newAir = (sky: Sky, next: Sky, left: number): Air => ({ sky, next, left, rain: SKIES[sky].rain, wind: SKIES[sky].wind, fog: SKIES[sky].fog, cloud: SKIES[sky].cloud, heat: SKIES[sky].heat, bolts: 0, dir: 0.7, bolt: 8, siren: false });
/** What the answers given at the thresholds change in the air. */
function leans(w: World, k: Sky) {
  if (k === "slag" || k === "ash") return vowed(w, "forge", "sky") ? 0.3 : 1;
  if (k === "dark") return vowed(w, "deep", "no") ? 0.25 : 1;
  if (k === "squall") return vowed(w, "sea", "day") ? 0.25 : 1;
  if (k === "blizzard") return vowed(w, "cold", "no") ? 0.35 : 1;
  return k === "aurora" && vowed(w, "cold", "day") ? 2.6 : 1;
}
export function draw(w: World, region: Region, after: Sky): Sky {
  const table = FORECAST[region], sway = SEASONS[seasonOf(w.day)].sways, rough: Sky[] = ["storm", "gale", "tornado", "heat", "cold", "acid"];
  const list = (Object.entries(table) as [Sky, number][]).map(([k, n]): [Sky, number] => [k, n * (sway[k] ?? 1) * (rough.includes(k) ? w.rules.storms : 1) * (k === after ? 0.3 : 1) * (k === "tornado" && w.day < 3 ? 0 : 1) * leans(w, k)]);
  let r = w.dice.roll() * list.reduce((n, [, k]) => n + k, 0);
  for (const [k, n] of list) if ((r -= n) <= 0) return k;
  return (["clear", "mist", "fumes", "still", "slack", "glass"] as Sky[])[region];
}
/** When sleepers get up. */
const MORNING = 0.27;
export function tickSky(w: World, dt: number) {
  const before = clock(w), night = before > 0.78 || before < MORNING, asleep = w.heroes.filter((h) => h.here), all = asleep.length > 0 && asleep.every((h) => h.state === "sleep" || h.state === "dead");
  // Everybody asleep: the night runs by.
  const fast = all && (night || w.sun < 0.5) ? 42 : 1;
  w.day += (dt * fast) / (w.rules.day * 60);
  const now = clock(w), passed = (t: number) => (before < t && now >= t) || (before > now && now >= t);
  if (passed(0.23)) emit(w, "dawn", { x: 0, z: 0 });
  if (passed(0.8)) emit(w, "dusk", { x: 0, z: 0 });
  if (passed(MORNING)) for (const h of w.heroes) if (h.here && h.state === "sleep") {
    h.state = "up";
    h.since = 0;
    h.rest = 1;
    h.cosy = max(h.cosy, (300 + h.comfort * 80) * (vowed(w, "garden", "we") ? 1.6 : 1));
    emit(w, "wakeup", h, h.id);
    if (h === asleep[0]) w.story.nights++;
  }
  w.air.forEach((a, r) => {
    const region = r as Region, s = SKIES[a.sky], ease = min(1, dt / 9);
    a.left -= dt * (fast > 1 ? 8 : 1);
    a.rain += (s.rain - a.rain) * ease;
    a.wind += (s.wind * (0.85 + 0.15 * sin(w.time * 0.31)) - a.wind) * ease;
    a.cloud += (s.cloud - a.cloud) * ease;
    a.heat += (s.heat - a.heat) * ease;
    a.bolts += (s.bolts - a.bolts) * ease;
    // Mornings are misty by nature.
    const dawn = region > 1 ? 0 : clamp(1 - Math.abs(now - 0.25) / 0.07) * 0.4;
    a.fog += (min(1, s.fog + dawn + [0, 0.18, 0.05, 0.1, 0.04, 0.05][region]) - a.fog) * ease;
    a.dir += sin(w.time * 0.013 + r * 2) * 0.012 * dt;
    const rough = ["storm", "tornado", "gale", "acid", "slag", "dark", "squall", "blizzard"].includes(a.next);
    if (rough && !a.siren && a.left < 38) {
      // The old sirens still work.
      a.siren = true;
      emit(w, "siren", { x: HALLS[r].x, z: HALLS[r].z }, -1, 1, a.next);
    }
    if (a.left <= 0) {
      a.sky = a.next;
      a.next = draw(w, region, a.sky);
      const [lo, hi] = SKIES[a.sky].lasts;
      a.left = w.dice.between(lo, hi);
      a.siren = false;
      if (a.sky === "tornado") {
        const t = w.dice.between(0, PI * 2);
        w.twister = { x: sin(t) * 300, z: cos(t) * 300, dir: t + PI + w.dice.between(-0.5, 0.5), left: 75, power: 0 };
        emit(w, "tornado", { x: w.twister.x, z: w.twister.z });
      }
    }
    if (a.bolts > 0.4 && (a.bolt -= dt * a.bolts) <= 0) {
      a.bolt = w.dice.between(5, 15);
      lightning(w, region);
    }
  });
  if (w.twister) tickTwister(w, dt);
  tickEmbers(w, dt);
}
/** Sparks big as a fist. Each one shows where it is going. */
export const ember = (w: World, x: number, z: number, wet = false) => w.embers.push({ x, y: max(w.space.floorAt(x, z, w.land.soil(x, z) + 14).y, wet ? w.land.waterAt(z) : -999), z, t: 0, wet });
function tickEmbers(w: World, dt: number) {
  // Drops from the other sea, big as a barrel.
  if (w.air[4].sky === "falling" && w.tick % 26 === 0) {
    const h = w.heroes.filter((o) => o.here && o.state !== "dead" && regionAt(o.z) === 4 && !sheltered(o.x, o.z));
    if (h.length) {
      const o = w.dice.pick(h), a = w.dice.between(0, PI * 2), d = 26 * Math.sqrt(w.dice.roll());
      ember(w, o.x + sin(a) * d, o.z + cos(a) * d, true);
    }
  }
  if (w.air[2].sky === "slag" && w.tick % 21 === 0) {
    const h = w.heroes.filter((o) => o.here && o.state !== "dead" && regionAt(o.z) === 2 && !sheltered(o.x, o.z));
    if (h.length) {
      const o = w.dice.pick(h), a = w.dice.between(0, PI * 2), d = 24 * Math.sqrt(w.dice.roll());
      ember(w, o.x + sin(a) * d, o.z + cos(a) * d);
    }
  }
  for (let i = w.embers.length - 1; i >= 0; i--) {
    const e = w.embers[i];
    e.t += dt;
    if (e.t < EMBER) continue;
    w.embers.splice(i, 1);
    if (e.wet) {
      emit(w, "wwater", e, -1, 0.8);
      for (const h of w.heroes) if (h.here && hypot(h.x - e.x, h.z - e.z) < 1.7 && Math.abs(h.y - e.y) < 2.4) {
        h.wet = 1;
        hurtHero(w, h, 14, "blunt", e, 6);
      }
      continue;
    }
    emit(w, "slagfall", e, -1, 1);
    for (const h of w.heroes) if (h.here && hypot(h.x - e.x, h.z - e.z) < 1.5 && Math.abs(h.y - e.y) < 2.4) hurtHero(w, h, 24, "blunt", e, 5);
    for (const b of [...w.beasts]) if (b.mood !== "dead" && hypot(b.x - e.x, b.z - e.z) < 1.5 && b.kind !== "braisier" && b.kind !== "fondeur") hurtBeast(w, b, 24, "blunt", -1, e, 3);
    if (w.rules.decay) for (const p of w.pieces.values()) if (piece(p.piece).matter === "wood" && hypot(p.x - e.x, p.z - e.z) < 1.4 && Math.abs(p.y - e.y) < 3) {
      batter(w, p, 14 * w.rules.decay);
      break;
    }
  }
}
/** Lightning likes what is tall, and metal. It is dangerous but never blind. */
function lightning(w: World, region: Region) {
  const watchers = w.heroes.filter((h) => h.here && regionAt(h.z) === region), hall = HALLS[region];
  const about = watchers.length ? w.dice.pick(watchers) : null, a = w.dice.between(0, PI * 2), d = w.dice.between(16, 130);
  let x = (about?.x ?? hall.x) + sin(a) * d, z = (about?.z ?? hall.z) + cos(a) * d;
  if (hypot(x - hall.x, z - hall.z) > hall.r - 12) return;
  let y = w.land.soil(x, z), tall = 6;
  growthNear(w, x, z, 14, (g) => {
    if (NODES[g.kind].tree && NODES[g.kind].tall * g.scale + g.y - w.land.soil(x, z) > tall) {
      tall = NODES[g.kind].tall * g.scale;
      [x, y, z] = [g.x, g.y, g.z];
    }
  });
  let struck = 0;
  for (const p of w.pieces.values()) if (piece(p.piece).matter === "metal" && !p.dry && hypot(p.x - x, p.z - z) < 25) {
    [x, y, z] = [p.x, p.y, p.z];
    struck = p.id;
  }
  emit(w, "thunder", { x, y, z }, -1, 1);
  if (sheltered(x, z)) return;
  if (struck) batter(w, w.pieces.get(struck)!, 60 * w.rules.decay);
  for (const h of w.heroes) if (h.here && !h.roof && hypot(h.x - x, h.z - z) < 2.6) hurtHero(w, h, 32, "shock", { x, z }, 6, "shock");
  for (const b of [...w.beasts]) if (b.mood !== "dead" && hypot(b.x - x, b.z - z) < 3) hurtBeast(w, b, 60, "shock", -1, { x, z }, 6);
}
export const TWISTER = 13;
function tickTwister(w: World, dt: number) {
  const t = w.twister!;
  t.left -= dt;
  t.power += ((t.left > 8 ? 1 : 0) - t.power) * min(1, dt * 0.5);
  if (t.left <= 0) return void (w.twister = null);
  t.dir += sin(w.time * 0.4) * 0.35 * dt;
  t.x += sin(t.dir) * 7.5 * dt;
  t.z += cos(t.dir) * 7.5 * dt;
  if (hypot(t.x, t.z) > 370) t.dir = Math.atan2(-t.x, -t.z) + w.dice.between(-0.6, 0.6);
  const pull = (b: { x: number; y: number; z: number; vx: number; vy: number; vz: number }, weight: number) => {
    const dx = t.x - b.x, dz = t.z - b.z, d = hypot(dx, dz) || 1;
    if (d > TWISTER * 2.6) return 0;
    const k = t.power * clamp(1.25 - d / (TWISTER * 2.6)) * weight;
    b.vx += (dx / d * 13 + (dz / d) * 19) * k * dt;
    b.vz += (dz / d * 13 - (dx / d) * 19) * k * dt;
    if (d < TWISTER) b.vy += 26 * k * dt;
    return k;
  };
  for (const h of w.heroes) if (h.here && h.cover < 0.7 && h.state !== "dead" && !(h.crouch && hypot(h.x - t.x, h.z - t.z) > TWISTER)) pull(h, h.state === "glide" ? 1.6 : 1);
  for (const b of w.beasts) if (b.mood !== "dead") pull(b, 1 / (0.7 + b.radius));
  for (const d of w.drops) if (pull(d, 1.4) > 0.1) d.t = max(d.t, 0.5);
  // Only what hardly stands is torn away; never a whole house.
  if (w.tick % 45 === 0 && w.rules.decay) {
    let torn = 0;
    for (const p of [...w.pieces.values()]) {
      if (torn > 1 || hypot(p.x - t.x, p.z - t.z) > TWISTER) continue;
      const def = piece(p.piece);
      if (def.matter === "wood" && !p.grounded && p.support < STRENGTH.wood.most * 0.3 && w.dice.roll() < 0.35) {
        torn++;
        batter(w, p, 999);
      } else if (def.matter === "wood") batter(w, p, 9 * w.rules.decay, false);
    }
  }
}
export const temperature = (w: World, region: Region) => REGIONS[region].heat + SEASONS[seasonOf(w.day)].heat + w.air[region].heat;
