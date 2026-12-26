// The two great ones. One passes from a sea to the other through the hole in the middle of the
// deck: two harpoons, one on each side, and it comes down on the planks. The other walks towards
// what is warm, and the ice under it remembers every blow.
import { DECK, RINK } from "../world/beyond";
import type { Site } from "../world/kit";
import { abs, atan2, clamp, cos, hypot, max, min, mix, PI, sin, wrap } from "../world/noise";
import { breakIce, fires, inWell, litAt } from "./deep";
import { hurtHero } from "./harm";
import { emit, heroes, type Hero, type World } from "./state";
import { face, go, LONG, rainOn, reachFor, ring, walk, type Help, type Warden, type WardenMood } from "./wardens";

type Pace = Help & { off: number; pace: number };
const TAU = PI * 2;

// --- The Leviathan ------------------------------------------------------------------------------------------
/** Seconds: under the surface before it leaps, then in the air. */
export const LEAP = { warn: 2.1, air: 3 };
/** Seconds between two shots of a winch, and how long one cable alone holds. */
export const REEL = { again: 3.4, alone: 14, pair: 6 };
/** Speed of the wave over the deck, and how far behind a cross one is safe. */
export const SURGE = { speed: 15, warn: 1.9, lee: 6 };
export const winches = (home: Site) => [-1, 1].map((s) => ({ x: home.x + s * DECK.winch, z: home.z }));
/** A press on a winch: only what is in the air, or already held, can be hit. */
export function harpoon(w: World, h: Hero, side: number) {
  const b = w.wardens.leviathan;
  if (w.time - b.shots[side] < REEL.again) return emit(w, "nope", h, h.id, 1, "Il se retend");
  b.shots[side] = w.time;
  const at = winches(w.land.site("siphon"))[side];
  emit(w, "harpoon", { ...at, y: b.y }, h.id, 1);
  if (!b.engaged || b.hooks[side] > 0) return;
  if ((b.mood === "leap" && b.t > LEAP.warn - 0.1 && b.t < LEAP.warn + LEAP.air) || b.mood === "held") {
    b.hooks[side] = w.time;
    emit(w, "whook", b, h.id, 1, b.kind);
    if (b.hooks[1 - side] > 0) haul(w, b, side);
    else if (b.mood !== "held") {
      const { t } = b;
      go(b, "held");
      b.from = t - LEAP.warn;
    }
  }
}
function haul(w: World, b: Warden, side: number) {
  const home = w.land.site("siphon"), at = winches(home)[side], a = atan2(at.x - home.x, at.z - home.z);
  go(b, "stunned");
  // The last winch to bite brings it in: head out on the planks, just beside whoever pulled.
  b.aim = a + (wrap(atan2(b.x - home.x, b.z - home.z) - a) < 0 ? -0.42 : 0.42);
  b.hooks = [0, 0];
  b.wave = null;
  emit(w, "wcrack", b, -1, 1, b.kind);
}
/** How far the head lies from the hole once it is down. */
export const BEACHED = 20;
const seaIn = (w: World, home: Site) => w.land.waterAt(home.z);
export function leviathan(w: World, b: Warden, home: Site, near: Hero[], hero: Hero | null, dt: number, { once, over, next, to, pace }: Pace) {
  const sea = seaIn(w, home), deck = home.level;
  const glide = (x: number, y: number, z: number, k: number) => {
    const ox = b.x, oz = b.z;
    b.x += (x - b.x) * min(1, k * dt);
    b.y += (y - b.y) * min(1, k * dt);
    b.z += (z - b.z) * min(1, k * dt);
    if (hypot(b.x - ox, b.z - oz) > 0.02) face(b, atan2(b.x - ox, b.z - oz), 4 * dt);
  };
  /** Round and round, below, faster as it gets angry. */
  const prowl = () => {
    b.aim += b.side * (0.34 + 0.08 * b.phase) * dt;
    glide(home.x + sin(b.aim) * 41, sea - 3.6 + sin(b.t * 0.9) * 1.2, home.z + cos(b.aim) * 41, 1.6);
  };
  if (b.wave) {
    const v = b.wave, before = v.t;
    v.t += dt;
    const front = -40 + (v.t - SURGE.warn) * SURGE.speed;
    if (before < SURGE.warn && v.t >= SURGE.warn) emit(w, "wflood", { x: home.x - sin(v.a) * 34, y: deck, z: home.z - cos(v.a) * 34 }, -1, 1, b.kind);
    if (v.t > SURGE.warn) for (const h of near) {
      const x = h.x - home.x, z = h.z - home.z, along = x * sin(v.a) + z * cos(v.a), across = x * cos(v.a) - z * sin(v.a);
      if (v.hit & (1 << h.id) || abs(along - front) > 1.5 || h.y > deck + 3.2 || hypot(x, z) > DECK.edge + 3) continue;
      v.hit |= 1 << h.id;
      h.wet = 1;
      // In the lee of a cross, it only goes by.
      const safe = [0, 1, 2, 3].some((i) => {
        const a = home.yaw + PI / 4 + (i * PI) / 2, cx = sin(a) * DECK.lee, cz = cos(a) * DECK.lee, d = along - (cx * sin(v.a) + cz * cos(v.a));
        return d > -0.6 && d < SURGE.lee && abs(across - (cx * cos(v.a) - cz * sin(v.a))) < 2.5;
      });
      if (!safe) hurtHero(w, h, 33, "blunt", { x: h.x - sin(v.a) * 2, z: h.z - cos(v.a) * 2 }, 17, undefined, false);
    }
    if (front > 42) b.wave = null;
  }
  // The hole gives back whatever falls in it.
  for (const h of near) if (inWell(w, h) > 0.9 && h.y < sea - 0.4 && h.safe <= 0 && b.mood !== "stunned") {
    hurtHero(w, h, 24, "blunt", { x: h.x, z: h.z }, 0, undefined, false);
    const a = atan2(h.x - home.x, h.z - home.z);
    Object.assign(h, { state: "up", y: deck + 0.6, vy: 11, vx: sin(a) * 10, vz: cos(a) * 10, safe: 1.6 });
    emit(w, "wwater", { x: h.x, y: deck, z: h.z }, h.id, 1, b.kind);
  }
  switch (b.mood) {
    case "prowl": {
      prowl();
      if (b.t < b.pause + 0.6 || !hero) return;
      const turn = b.due % 4;
      if (turn === 1) return next("leap");
      if (turn === 3) return next(b.phase >= 2 ? "siphon" : "leap");
      return next(turn === 0 ? "bite" : b.phase >= 2 || w.dice.roll() < 0.5 ? "surge" : "rain");
    }
    case "leap": {
      // The sea swells where it will leave it; then over the deck, and down the hole.
      if (!b.marks.length) {
        const a = hero ? atan2(hero.x - home.x, hero.z - home.z) + (w.dice.roll() - 0.5) * 0.8 : b.aim;
        b.aim = a;
        b.marks.push({ x: home.x + sin(a) * 37, z: home.z + cos(a) * 37, t: 0 });
        emit(w, "wrise", { x: b.marks[0].x, y: sea, z: b.marks[0].z }, -1, 1.4, b.kind);
      }
      const m = b.marks[0], k = (b.t - LEAP.warn) / LEAP.air;
      m.t = b.t;
      if (k < 0) return glide(m.x, sea - 5 + clamp(b.t / LEAP.warn) * 3.4, m.z, 3);
      once(LEAP.warn, () => emit(w, "wroar", b, -1, 0.9, b.kind));
      const e = min(1, k), x = mix(m.x, home.x, e), z = mix(m.z, home.z, e), y = mix(sea - 1, sea - 5, e) + sin(e * PI) * 15;
      face(b, atan2(home.x - m.x, home.z - m.z), 6 * dt);
      Object.assign(b, { x, y, z });
      // Whoever stands under the end of it.
      if (e > 0.72 && e < 0.9) near.forEach((h) => hypot(h.x - x, h.z - z) < 3.2 && h.y < y + 1 && h.safe <= 0 && hurtHero(w, h, 46, "blunt", { x, z }, 13));
      if (k >= 1) {
        ring(b, home.x, home.z, 12);
        b.waves[b.waves.length - 1].long = 2.4;
        emit(w, "wslam", { x: home.x, y: deck, z: home.z }, -1, 1.3, b.kind);
        go(b, "prowl");
        b.aim = m.x === home.x ? 0 : atan2(home.x - m.x, home.z - m.z);
      }
      return;
    }
    case "held": {
      // One cable is not enough. It turns around the hole and pulls.
      const long = near.length > 1 ? REEL.pair : REEL.alone, side = b.hooks[0] > 0 ? 0 : 1, a = b.aim + sin(b.t * 1.7) * 0.9;
      glide(home.x + sin(a) * 7.5, deck + 6.5 + sin(b.t * 3.1) * 2, home.z + cos(a) * 7.5, 2.2);
      if (b.t % 1.6 < dt) emit(w, "wbind", { ...winches(home)[side], y: deck }, -1, 0.7, b.kind);
      if (b.t > 1.2 && b.t % 2.2 < dt) {
        emit(w, "wswipe", b, -1, b.side, b.kind);
        near.forEach((h) => hypot(h.x - b.x, h.z - b.z) < 7 && hurtHero(w, h, 24, "blunt", b, 11));
      }
      if (b.t > long) {
        b.hooks = [0, 0];
        emit(w, "wburst", { ...winches(home)[side], y: deck }, -1, 1, b.kind);
        ring(b, home.x, home.z, 13);
        go(b, "prowl");
      }
      return;
    }
    case "bite": {
      // The head comes over the edge, looks, and falls on whoever it looked at.
      if (!b.marks.length && hero) {
        const a = atan2(hero.x - home.x, hero.z - home.z);
        b.aim = a;
        b.marks.push({ x: hero.x, z: hero.z, t: 0 });
        emit(w, "wrise", { x: home.x + sin(a) * 34, y: sea, z: home.z + cos(a) * 34 }, -1, 1, b.kind);
      }
      const m = b.marks[0];
      if (!m) return go(b, "prowl");
      const out = { x: home.x + sin(b.aim) * 36, z: home.z + cos(b.aim) * 36 };
      if (b.t < 1.5) {
        if (hero && b.t < 1.05) {
          m.x = hero.x + hero.vx * 0.35;
          m.z = hero.z + hero.vz * 0.35;
        }
        m.t = b.t;
        glide(out.x, deck + 7 * clamp(b.t / 0.8), out.z, 3.4);
        return face(b, atan2(m.x - b.x, m.z - b.z), 5 * dt);
      }
      if (b.t < 3.7) {
        const k = min(1, (b.t - 1.5) / 0.34);
        b.x = mix(out.x, m.x, k * k);
        b.z = mix(out.z, m.z, k * k);
        b.y = mix(deck + 7, deck - 0.2, k * k);
        once(1.84, () => {
          emit(w, "wslam", b, -1, 1, b.kind);
          near.forEach((h) => hypot(h.x - m.x, h.z - m.z) < 3 && hurtHero(w, h, 50, "pierce", { x: out.x, z: out.z }, 9, "bleed"));
        });
        return;
      }
      glide(out.x, sea - 5, out.z, 2);
      return void (b.t > 5.4 && go(b, "prowl"));
    }
    case "surge": {
      prowl();
      if (!b.wave && !b.done) {
        const a = w.dice.between(0, TAU);
        b.wave = { a, t: 0, hit: 0 };
        emit(w, "winhale", { x: home.x - sin(a) * 34, y: deck, z: home.z - cos(a) * 34 }, -1, 1, b.kind);
        b.done = true;
        b.from = 0;
      }
      // Angry enough, it comes back the other way.
      if (b.phase === 3 && !b.wave && b.from === 0) {
        b.from = 1;
        b.wave = { a: b.aim + PI, t: 0.4, hit: 0 };
      }
      return void (b.t > 3 && !b.wave && go(b, "prowl"));
    }
    case "rain":
      prowl();
      // Pieces of the other sea.
      if (rainOn(w, b, near, dt, 5 + b.phase * 2 + near.length, 0.24, 1.25, 2.3, 32, (m) => emit(w, "wwater", { x: m.x, y: deck, z: m.z }, -1, 0.9, b.kind)) && over()) go(b, "prowl");
      return;
    case "siphon": {
      b.aim += dt * 1.8;
      glide(home.x + sin(b.aim) * 4, sea - 5, home.z + cos(b.aim) * 4, 2);
      once(0.5, () => emit(w, "winhale", { x: home.x, y: deck, z: home.z }, -1, 1.3, b.kind));
      if (b.t > 1.2 && b.t < 5.4) for (const h of near) {
        const x = home.x - h.x, z = home.z - h.z, d = hypot(x, z) || 1, pull = (12 + b.phase * 2) * clamp(1.4 - d / 30, 0.45, 1) * (h.crouch ? 0.72 : 1);
        if (h.y > deck + 2.4) continue;
        h.vx += ((x + z * 0.4) / d) * pull * dt;
        h.vz += ((z - x * 0.4) / d) * pull * dt;
      }
      if (b.t > 5.4) {
        emit(w, "wwater", { x: home.x, y: deck, z: home.z }, -1, 1.6, b.kind);
        next("leap");
        b.due--;
      }
      return;
    }
    default:
      void to;
      void pace;
      return go(b, "prowl");
  }
}
/** On the planks: the head far from the hole, the rest of it still going down. */
export function beached(w: World, b: Warden, home: Site, dt: number) {
  const x = home.x + sin(b.aim) * BEACHED, z = home.z + cos(b.aim) * BEACHED, k = min(1, 5 * dt);
  b.x += (x - b.x) * k;
  b.z += (z - b.z) * k;
  b.y += (home.level - b.y) * k;
  face(b, b.aim, 5 * dt);
  void w;
}
/** Its whole length can be struck; the head is worth more. */
export function onBody(home: { x: number; z: number }, b: Warden, at: { x: number; z: number }) {
  const dx = b.x - home.x, dz = b.z - home.z, l2 = dx * dx + dz * dz || 1, t = clamp(((at.x - home.x) * dx + (at.z - home.z) * dz) / l2, 0.42, 1.1);
  return hypot(at.x - home.x - dx * t, at.z - home.z - dz * t);
}

// --- The Colossus ----------------------------------------------------------------------------------------------
/** How wide the ice cracks under a blow, and how wide it opens. */
export const CRACK = { r: 5.4, hole: 5.2, stays: 20 };
/** A blow on the ice: the first one marks it, the second one goes through. */
function strike(w: World, b: Warden, x: number, z: number) {
  const old = b.cracks.find((c) => hypot(c.x - x, c.z - z) < CRACK.r * 0.8);
  if (old) {
    old.k++;
    old.t = 0;
  } else b.cracks.push({ x, z, k: 1, t: 0 });
  if (b.cracks.length > 7) b.cracks.shift();
  const here = b.cracks.find((c) => c.k > 1 && hypot(c.x - x, c.z - z) < CRACK.r);
  if (!here) return;
  b.cracks.splice(b.cracks.indexOf(here), 1);
  breakIce(w, here.x, here.z, CRACK.hole, CRACK.stays);
}
const sinkInto = (w: World, b: Warden) => {
  const o = w.land.holes.find((h) => !h.taken && hypot(h.x - b.x, h.z - b.z) < h.r - 0.6 && h.t > 2);
  if (!o) return false;
  // One fall for each hole: its own cold shuts it behind it.
  o.taken = true;
  o.t = (LONG.stunned ?? 8) + 0.9;
  go(b, "stunned");
  // It holds on to the side where somebody is.
  const h = heroes(w).sort((p, q) => hypot(p.x - o.x, p.z - o.z) - hypot(q.x - o.x, q.z - o.z))[0];
  b.aim = h ? atan2(h.x - o.x, h.z - o.z) : b.yaw;
  emit(w, "wcrack", b, -1, 1, b.kind);
  return true;
};
export function colosse(w: World, b: Warden, home: Site, near: Hero[], hero: Hero | null, dt: number, { once, over, next, pace }: Pace) {
  const list = fires(w).filter((f) => f.rank < RINK.fires), lit = list.filter((f) => litAt(w, f)).sort((p, q) => hypot(p.x - b.x, p.z - b.z) - hypot(q.x - b.x, q.z - b.z))[0];
  const warm = near.reduce<Hero | null>((o, h) => (!o || h.heat + h.warmth > o.heat + o.warmth + 0.05 ? h : o), null) ?? hero, aim = lit ?? warm, x = (aim?.x ?? b.x) - b.x, z = (aim?.z ?? b.z + 1) - b.z, far = hypot(x, z), to = atan2(x, z), off = abs(wrap(to - b.yaw)), front = (d: number) => ({ x: b.x + sin(b.yaw) * d, z: b.z + cos(b.yaw) * d });
  for (const c of b.cracks) c.t += dt;
  // The cold it brings with it.
  const storm = b.tide;
  b.tide = clamp(b.tide + (b.from > w.time ? 0.5 : -0.4) * dt);
  if (storm > 0.2) for (const h of near) h.heat = max(-1, h.heat - (0.03 + 0.02 * b.phase) * storm * (1 - min(1, h.warmth * 1.4)) * dt);
  const blow = (d: number, r: number, harm: number, k = 1) => {
    const p = front(d);
    emit(w, "wslam", { ...p, y: b.y }, -1, 1.4 * k, b.kind);
    near.forEach((h) => hypot(h.x - p.x, h.z - p.z) < r && hurtHero(w, h, harm, "blunt", p, 11));
    ring(b, p.x, p.z, 11 + b.phase);
    b.waves[b.waves.length - 1].long = 2.6;
    strike(w, b, p.x, p.z);
    return p;
  };
  if (["prowl", "slam", "crush", "sweep"].includes(b.mood) && sinkInto(w, b)) return;
  switch (b.mood) {
    case "prowl": {
      face(b, to, 0.85 * pace * dt);
      const reach = lit ? 4.4 : 3.8;
      walk(w, b, off < 1 && far > reach ? (lit ? 4.1 : 2.6) * pace : 0, dt, home, RINK.edge);
      if (lit && far <= reach + 0.7 && off < 0.6) return go(b, "crush");
      if (lit) return;
      if (b.t < b.pause || !hero) return;
      const roll = w.dice.roll();
      if (b.phase >= 2 && b.from < w.time && b.due % 5 === 2) return next("blizzard");
      if (far < 5.6) return next(off > 1 || roll < 0.45 ? "sweep" : "slam");
      if (far < 10 && roll < 0.4) return next("breath");
      if (b.t > b.pause + 1.8) return next(roll < 0.5 || b.last === "hurl" ? "roots" : "hurl");
      return;
    }
    case "crush":
      if (lit && b.t < 0.7) face(b, to, 2 * dt);
      if (b.t < 1.15 && b.t > 0.2) b.cracks.forEach((c) => (c.t = min(c.t, 0.3)));
      once(1.2, () => {
        const p = blow(4.2, 3, 58), f = list.find((o) => hypot(o.x - p.x, o.z - p.z) < 3.4);
        if (f) {
          w.fires.set(f.id, -(w.time + 9));
          emit(w, "wspit", { x: f.x, y: f.y + 1, z: f.z }, -1, 1, "steam");
        }
      });
      return void (b.t > 2.3 && go(b, "prowl"));
    case "slam":
      if (b.t < 0.9) face(b, to, 1.2 * dt);
      once(1.3, () => blow(4.4, 3, 60));
      return void (over() && go(b, "prowl"));
    case "sweep":
      if (b.t < 0.6) face(b, to, 1.6 * dt);
      once(0.95, () => {
        emit(w, "wswipe", b, -1, b.side, b.kind);
        reachFor(w, b, near, b.side * 0.2, 7, 1.7, 46, 14);
      });
      return void (over() && go(b, "prowl"));
    case "roots":
      if (b.t < 0.9) face(b, to, 1.6 * dt);
      once(1.1, () => {
        emit(w, "wslam", b, -1, 0.9, b.kind);
        const n = 3 + b.phase;
        for (let i = 0; i < n; i++) {
          const a = b.yaw + (i - (n - 1) / 2) * 0.34;
          b.waves.push({ kind: "root", x: b.x + sin(a) * 2, z: b.z + cos(a) * 2, dx: sin(a), dz: cos(a), t: 0, long: 1.9, hit: 0 });
        }
      });
      return void (over() && go(b, "prowl"));
    case "hurl":
      face(b, to, 0.8 * dt);
      if (rainOn(w, b, near, dt, 2 + b.phase + near.length, 0.36, 1.3, 2.3, 36, (m) => emit(w, "wspit", { x: m.x, y: b.y, z: m.z }, -1, 1, b.kind)) && over()) go(b, "prowl");
      return;
    case "breath":
      face(b, to, (b.t < 0.9 ? 1.6 : 0.55) * dt);
      once(0.7, () => emit(w, "winhale", b, -1, 1, b.kind));
      if (b.t > 1 && b.t < 3.2) for (const h of near) {
        const dx = h.x - b.x, dz = h.z - b.z;
        if (hypot(dx, dz) > 11 || abs(wrap(atan2(dx, dz) - b.yaw)) > 0.42) continue;
        h.heat = max(-1, h.heat - 0.42 * dt);
        if ((w.tick + h.id * 5) % 24 === 0) hurtHero(w, h, 9, "pierce", b, 1.5, undefined, false);
      }
      return void (over() && go(b, "prowl"));
    case "blizzard":
      once(1, () => {
        emit(w, "wroar", b, -1, 1.1, b.kind);
        b.from = w.time + 13 + b.phase * 3;
      });
      return void (b.t > 2.2 && go(b, "prowl"));
    default:
      return go(b, "prowl");
  }
}
/** Up to the ribs in the lake, then out again. */
export function sunk(w: World, b: Warden, home: Site, dt: number) {
  const left = (LONG.stunned ?? 8) - b.t, up = left < 1.3, o = w.land.holes.find((h) => h.taken && hypot(h.x - b.x, h.z - b.z) < h.r + 4);
  b.y += ((up ? home.level : home.level - 3.6) - b.y) * min(1, (up ? 4.6 : 3.4) * dt);
  b.vx = b.vz = 0;
  if (o) {
    // Against the edge while it hangs there; then out, towards the middle, where the ice is whole.
    const a = up && hypot(o.x - home.x, o.z - home.z) > 1 ? atan2(home.x - o.x, home.z - o.z) : b.aim, r = up ? o.r + 2.4 : o.r - 1.7, k = min(1, (up ? 3.6 : 5) * dt);
    b.x += (o.x + sin(a) * r - b.x) * k;
    b.z += (o.z + cos(a) * r - b.z) * k;
    face(b, a, 3 * dt);
  }
  if (left < dt * 1.5) b.y = home.level;
}
export type { WardenMood };
