// The Iron Stag, keeper of the gardens. Its flanks are plated: the way in is to
// make it run into the columns of the Nave, or to strike the heart when it shows.
import type { Harm } from "../data/items";
import { abs, atan2, clamp, cos, hypot, max, min, PI, sin, wrap } from "../world/noise";
import { newBodyStag } from "./stagbody";
import { learn, make, spill } from "./bag";
import { hurtHero } from "./harm";
import { emit, heroes, train, type Stag, type StagMood, type World } from "./state";

export const ARENA = 35;
export const TIMES: Record<StagMood, number> = { asleep: Infinity, wake: 5.4, prowl: 9, swipe: 1.55, stomp: 1.7, charge: 6, stunned: 5.2, kick: 1.1, bolts: 3.4, roots: 2.6, leap: 2.3, turn: 3.2, dead: Infinity, leave: 8 };
export const nave = (w: World) => w.land.site("nave");
export const newStag = (w: World): Stag => newBodyStag(nave(w));
export const strengthOf = (w: World) => 1500 * w.rules.boss * (heroes(w).length > 1 ? 1.85 : 1);
const go = (s: Stag, mood: StagMood) => {
  s.last = s.mood;
  s.mood = mood;
  s.t = 0;
  s.done = false;
  s.marks = [];
};
export function wake(w: World) {
  const s = w.stag;
  if (s.mood !== "asleep") return;
  s.most = s.health = strengthOf(w);
  s.engaged = true;
  s.phase = 1;
  s.shell = 2;
  go(s, "wake");
  emit(w, "stagwake", s);
}
/** Where the heart is: under the ribs, a little to the front. */
export const core = (s: Stag) => ({ x: s.x + sin(s.yaw) * 0.7, y: s.y + 2.2, z: s.z + cos(s.yaw) * 0.7 });
export const bare = (s: Stag) => s.mood === "stunned" || s.phase === 3;
export function hitStag(w: World, damage: number, harm: Harm, by: number, at: { x: number; y: number; z: number }, r: number, shot = false): boolean {
  const s = w.stag;
  if (!s.engaged || s.mood === "dead" || s.mood === "wake" || s.mood === "leave") return false;
  // A long body: the closest point of its spine.
  const fx = sin(s.yaw), fz = cos(s.yaw), along = clamp((at.x - s.x) * fx + (at.z - s.z) * fz, -1.9, 2.3), d = hypot(at.x - s.x - fx * along, at.z - s.z - fz * along);
  if (d > 1.05 + r || at.y > s.y + 4.4 || at.y < s.y - 0.5) return false;
  const c = core(s), heart = bare(s) && hypot(c.x - at.x, c.z - at.z) < (shot ? 1.3 : 2.4);
  let k = heart ? (shot ? 2.1 : 1.75) : s.shell === 2 ? 0.4 : s.shell === 1 ? 0.7 : 1;
  if (harm === "blunt" && s.shell) k *= 1.35;
  if (harm === "shock") k *= 1.4;
  const amount = damage * k;
  s.health -= amount;
  s.sore = 0.2;
  emit(w, heart ? "crit" : s.shell && !heart ? "clang" : "hit", at, by, amount, heart ? "crit" : undefined);
  if (by >= 0) train(w, w.heroes[by], shot ? "aim" : "fight", 4);
  if (s.health <= 0) {
    s.health = 0;
    go(s, "dead");
    w.flags.slain++;
    if (!w.unlocks.has("stag")) {
      w.unlocks.add("stag");
      emit(w, "unlock", s, -1, 1, "stag");
    }
    spill(w, make("heart"), s.x + fx * 3, s.y + 1.4, s.z + fz * 3, -1, 0.2);
    learn(w, "heart");
    for (let i = 0; i < 5; i++) spill(w, { ...make("glow"), n: 1 }, s.x + fx * 3, s.y + 2, s.z + fz * 3, -1, 3);
    spill(w, { ...make("ingot"), n: 8 }, s.x, s.y + 2, s.z, -1, 2);
    s.waves = [];
    emit(w, "stagdead", s);
  }
  return true;
}
const speedOf = (s: Stag) => (s.phase === 3 ? 1.28 : s.phase === 2 ? 1.12 : 1);

export function tickStag(w: World, dt: number) {
  const s = w.stag, home = nave(w);
  if (!s.engaged) return;
  s.sore = max(0, s.sore - dt);
  const near = heroes(w).filter((h) => h.state !== "down" && hypot(h.x - home.x, h.z - home.z) < 62);
  s.t += dt * (s.mood === "prowl" ? 1 : speedOf(s));
  if (s.mood === "dead") {
    if (s.t > 14) s.engaged = false;
    return;
  }
  // Nobody left to fight: it goes back to sleep, whole again.
  s.away = near.length ? 0 : s.away + dt;
  if (s.away > 9 && s.mood !== "leave" && s.mood !== "wake") go(s, "leave");
  if (s.mood === "leave") {
    const d = hypot(home.x - s.x, home.z - s.z);
    face(s, atan2(home.x - s.x, home.z - s.z), 2 * dt);
    walk(w, s, d > 1 ? 4 : 0, dt);
    if (near.length && s.t < 6) return go(s, "prowl");
    if (d <= 1 || s.t > 14) {
      const fresh = newStag(w);
      fresh.columns = s.columns.map(() => true);
      w.land.kit.fixtures.forEach((f) => f.kind === "column" && f.solid && (f.solid.off = false));
      Object.assign(s, fresh);
      w.flags.altar = 3;
      w.revision++;
    }
    return;
  }
  const phase = s.health < s.most * 0.33 ? 3 : s.health < s.most * 0.68 ? 2 : 1;
  if (phase > s.phase && !["charge", "stunned", "leap"].includes(s.mood)) {
    s.phase = phase;
    if (phase === 3) s.shell = 0;
    else s.shell = min(s.shell, 1);
    go(s, "turn");
    emit(w, "stagphase", s, -1, phase);
  }
  const foe = pickFoe(w, s, near.map((h) => h.id)), hero = foe >= 0 ? w.heroes[foe] : null;
  s.foe = foe;
  const dx = hero ? hero.x - s.x : 0, dz = hero ? hero.z - s.z : 1, d = hypot(dx, dz), to = atan2(dx, dz), off = wrap(to - s.yaw);
  s.vx *= 0.9;
  s.vz *= 0.9;
  waves(w, s, dt);
  if (s.phase === 3) {
    // The heart beats out loud; every fourth beat pushes the air away.
    const before = s.beat;
    s.beat += dt * 1.55;
    if (Math.floor(s.beat) !== Math.floor(before)) {
      const strong = Math.floor(s.beat) % 6 === 0 && s.mood !== "stunned";
      emit(w, "stagbeat", s, -1, strong ? 1 : 0.4);
      if (strong) s.waves.push({ kind: "ring", x: s.x, z: s.z, dx: 9, dz: 0, t: 0, hit: 0 });
    }
  }
  const strikeAt = (t: number, then: () => void) => {
    if (!s.done && s.t >= t) {
      s.done = true;
      then();
    }
  };
  const swipe = (from: number, reach: number, arc: number, damage: number, push: number) => near.forEach((h) => {
    const x = h.x - s.x, z = h.z - s.z, q = hypot(x, z);
    if (q < reach + h.radius && abs(wrap(atan2(x, z) - s.yaw - from)) < arc && h.y - s.y < 3.2) hurtHero(w, h, damage, "blunt", s, push);
  });
  switch (s.mood) {
    case "wake":
      if (s.t > 3 && !s.done) {
        s.done = true;
        emit(w, "stagroar", s);
      }
      if (s.t > TIMES.wake) go(s, "prowl");
      return;
    case "turn":
      strikeAt(1.5, () => {
        emit(w, "stagroar", s);
        s.waves.push({ kind: "ring", x: s.x, z: s.z, dx: 13, dz: 0, t: 0, hit: 0 });
      });
      if (s.t > TIMES.turn) go(s, "prowl");
      return;
    case "stunned":
      if (s.t > TIMES.stunned) go(s, "prowl");
      return;
    case "prowl": {
      // Circles, closes in, and picks the blow that suits the distance.
      if (s.due > 3 && s.columns.some(Boolean) && hero) {
        // Gallops off to the far side, turns round, and lowers its antlers.
        const out = hypot(s.x - home.x, s.z - home.z), away = atan2(home.x - hero.x + (s.x - hero.x) * 0.5, home.z - hero.z + (s.z - hero.z) * 0.5);
        if (d < 17 && s.t < 3.6 && !(out > ARENA - 6 && d > 11)) {
          face(s, away, 3.4 * dt);
          return walk(w, s, 9.5, dt);
        }
        s.due = 0;
        go(s, "charge");
        s.pause = 0.6;
        return emit(w, "stagcharge", s);
      }
      const wanted = d > 13 ? 3.6 : d > 6 ? 2.6 : 1.2;
      face(s, to + (d < 12 && d > 6 ? s.side * 0.55 : 0), (d < 5 ? 1.7 : 1.25) * speedOf(s) * dt);
      walk(w, s, abs(off) < 1.2 ? wanted * speedOf(s) : 0.7, dt);
      if (s.t < s.pause || !hero) return;
      const roll = w.dice.roll(), can = (m: StagMood) => s.last !== m;
      const next = (m: StagMood) => {
        go(s, m);
        s.due = m === "charge" ? 0 : s.due + 1;
        s.pause = (0.75 + w.dice.roll() * 0.9) / speedOf(s) + (near.length < 2 ? 0.25 : 0);
        s.side = w.dice.roll() < 0.5 ? -1 : 1;
        if (m === "charge") emit(w, "stagcharge", s);
        else if (m === "bolts" || m === "roots" || m === "leap") emit(w, "stagroar", s, -1, 0.5);
      };
      if (d < 5.2 && abs(off) > 2.1) return next("kick");
      if (d < 5.6 && abs(off) < 1.2) return next(roll < 0.62 || !can("stomp") ? "swipe" : "stomp");
      if (s.phase >= 2 && roll < 0.36 && can("bolts")) return next("bolts");
      if (s.phase === 3 && roll < 0.68 && can("roots")) return next("roots");
      if (s.phase === 3 && d > 7 && d < 18 && can("leap")) return next("leap");
      if (d > 8 && abs(off) < 0.5) return next("charge");
      if (d < 8 && roll > 0.7 && can("stomp")) return next("stomp");
      return;
    }
    case "swipe":
      if (s.t < 0.62) face(s, to, 2.2 * dt);
      if (s.t > 0.55 && s.t < 0.9) walk(w, s, 5, dt);
      strikeAt(0.78, () => {
        emit(w, "stagswipe", s, -1, s.side);
        swipe(s.side * 0.25, 5.4, 1.25, 27, 9);
      });
      if (s.t > TIMES.swipe) go(s, "prowl");
      return;
    case "kick":
      strikeAt(0.5, () => {
        emit(w, "stagswipe", s);
        swipe(PI, 4.8, 0.8, 24, 12);
      });
      if (s.t > TIMES.kick) go(s, "prowl");
      return;
    case "stomp":
      strikeAt(0.95, () => {
        emit(w, "stagstomp", s);
        swipe(0, 3.6, 3.2, 26, 8);
        s.waves.push({ kind: "ring", x: s.x + sin(s.yaw) * 1.8, z: s.z + cos(s.yaw) * 1.8, dx: 11, dz: 0, t: 0, hit: 0 });
      });
      if (s.t > TIMES.stomp) go(s, "prowl");
      return;
    case "charge": {
      if (s.t < 1.15) return void face(s, to, (s.t < 0.9 ? 3 : 0.6) * dt);
      const fast = 15.5 * speedOf(s);
      face(s, to, 0.32 * dt);
      s.vx = sin(s.yaw) * fast;
      s.vz = cos(s.yaw) * fast;
      step(w, s, dt);
      if (s.phase >= 2 && w.tick % 9 === 0) s.waves.push({ kind: "trail", x: s.x, z: s.z, dx: 0, dz: 0, t: 0, hit: 0 });
      near.forEach((h) => {
        const x = h.x - s.x - sin(s.yaw) * 2, z = h.z - s.z - cos(s.yaw) * 2;
        if (hypot(x, z) < 1.9 && h.y - s.y < 3 && h.safe <= 0 && h.stun <= 0) {
          hurtHero(w, h, 38, "blunt", { x: h.x - sin(s.yaw) * 2 - x * 0.3, z: h.z - cos(s.yaw) * 2 - z * 0.3 }, 16);
          h.vy = 5;
          h.safe = 0.7;
        }
      });
      // Straight into a column: the ground shakes, a plate comes off.
      for (const f of w.land.kit.fixtures) {
        if (f.kind !== "column" || !s.columns[f.rank]) continue;
        if (hypot(f.x - s.x - sin(s.yaw) * 2.2, f.z - s.z - cos(s.yaw) * 2.2) > 2.1) continue;
        s.columns[f.rank] = false;
        if (f.solid) f.solid.off = true;
        s.shell = max(0, s.shell - 1);
        s.health -= s.most * 0.035;
        s.vx = s.vz = 0;
        w.revision++;
        emit(w, "column", f, -1, f.rank);
        emit(w, "stagram", s);
        spill(w, { ...make("scrap"), n: 3 }, s.x, s.y + 2, s.z, -1, 3);
        return go(s, "stunned");
      }
      const out = hypot(s.x - home.x, s.z - home.z);
      if (out > ARENA - 4 && s.t > 1.4 && (s.x - home.x) * sin(s.yaw) + (s.z - home.z) * cos(s.yaw) > 0) {
        emit(w, "stagstomp", s);
        s.vx = s.vz = 0;
        return go(s, "prowl");
      }
      if (s.t > 4.6 || (s.t > 1.8 && d > 5 && abs(off) > 1.9)) go(s, "prowl");
      return;
    }
    case "bolts": {
      // Lightning falls where they were going to be.
      if (s.t > 0.8 && s.marks.length < (near.length > 1 ? 7 : 5) + s.phase && s.t < 2.4 && Math.floor(s.t * 5) > s.marks.length - 1) {
        const h = near[s.marks.length % max(1, near.length)];
        if (h) s.marks.push({ x: h.x + h.vx * 0.55 + (w.dice.roll() - 0.5) * 2.4, z: h.z + h.vz * 0.55 + (w.dice.roll() - 0.5) * 2.4, t: 0 });
      }
      let busy = false;
      for (const m of s.marks) {
        const was = m.t;
        m.t += dt;
        if (m.t < 1.05) busy = true;
        if (was < 1.05 && m.t >= 1.05) {
          emit(w, "stagbolt", { x: m.x, y: s.y, z: m.z });
          near.forEach((h) => hypot(h.x - m.x, h.z - m.z) < 1.9 && hurtHero(w, h, 24, "shock", m, 4, "shock"));
        }
      }
      if (s.t > TIMES.bolts && !busy) go(s, "prowl");
      return;
    }
    case "roots":
      if (s.t < 0.8) face(s, to, 2 * dt);
      strikeAt(1, () => {
        emit(w, "stagroot", s);
        const n = near.length > 1 ? 5 : 3;
        for (let i = 0; i < n; i++) {
          const a = s.yaw + (i - (n - 1) / 2) * 0.42;
          s.waves.push({ kind: "root", x: s.x + sin(a) * 3, z: s.z + cos(a) * 3, dx: sin(a), dz: cos(a), t: 0, hit: 0 });
        }
      });
      if (s.t > TIMES.roots) go(s, "prowl");
      return;
    case "leap":
      if (s.t < 0.7) return void face(s, to, 3 * dt);
      if (s.t < 1.45) {
        if (!s.marks.length && hero) s.marks.push({ x: hero.x, z: hero.z, t: 0 });
        const m = s.marks[0];
        if (m) {
          const k = min(1, dt / max(dt, 1.45 - s.t));
          s.x += (m.x - s.x) * k;
          s.z += (m.z - s.z) * k;
        }
        s.lift = sin(((s.t - 0.7) / 0.75) * PI) * 4.2;
        return;
      }
      s.lift = 0;
      strikeAt(1.45, () => {
        emit(w, "stagstomp", s, -1, 1.4);
        swipe(0, 4.4, 3.2, 34, 11);
        s.waves.push({ kind: "ring", x: s.x, z: s.z, dx: 13, dz: 0, t: 0, hit: 0 });
      });
      if (s.t > TIMES.leap) go(s, "prowl");
      return;
  }
}
function pickFoe(w: World, s: Stag, ids: number[]) {
  if (!ids.length) return -1;
  // Holds on to one of them for a while, then remembers the other.
  if (ids.includes(s.foe) && w.tick % 420 !== 0) return s.foe;
  return ids[w.dice.int(0, ids.length - 1)];
}
function face(s: Stag, to: number, most: number) {
  const o = wrap(to - s.yaw);
  s.yaw = wrap(s.yaw + clamp(o, -most, most));
}
function walk(w: World, s: Stag, speed: number, dt: number) {
  s.vx += (sin(s.yaw) * speed - s.vx) * min(1, 5 * dt);
  s.vz += (cos(s.yaw) * speed - s.vz) * min(1, 5 * dt);
  step(w, s, dt);
}
function step(w: World, s: Stag, dt: number) {
  const before = s.stride;
  s.vy -= 20 * dt;
  w.space.move(s, dt, 1.2);
  const home = nave(w), x = s.x - home.x, z = s.z - home.z, d = hypot(x, z);
  if (d > ARENA - 3) {
    s.x = home.x + (x * (ARENA - 3)) / d;
    s.z = home.z + (z * (ARENA - 3)) / d;
  }
  s.stride += hypot(s.vx, s.vz) * dt;
  if (Math.floor(s.stride / 1.9) !== Math.floor(before / 1.9)) emit(w, "stagstep", s, -1, min(1, hypot(s.vx, s.vz) / 12));
}
function waves(w: World, s: Stag, dt: number) {
  for (let i = s.waves.length - 1; i >= 0; i--) {
    const v = s.waves[i];
    v.t += dt;
    for (const h of heroes(w)) {
      if (h.state === "down" || v.hit & (1 << h.id)) continue;
      const x = h.x - v.x, z = h.z - v.z, d = hypot(x, z), low = h.y - w.land.soil(h.x, h.z) < 0.55;
      let touched = false;
      // Rings can be jumped over or rolled through; roots run straight.
      if (v.kind === "ring") touched = low && abs(d - v.t * v.dx) < 0.55 && h.grounded;
      else if (v.kind === "trail") touched = low && v.t > 0.35 && d < 1.1;
      else {
        const along = x * v.dx + z * v.dz;
        touched = low && abs(along - v.t * 13) < 1 && abs(x * v.dz - z * v.dx) < 1;
      }
      if (touched && hurtHero(w, h, v.kind === "trail" ? 9 : v.kind === "root" ? 24 : 19, v.kind === "trail" ? "shock" : "blunt", v, 6, v.kind === "root" ? "bleed" : v.kind === "trail" ? "shock" : undefined) !== "miss") v.hit |= 1 << h.id;
    }
    if (v.t > (v.kind === "ring" ? 27 / v.dx : v.kind === "trail" ? 3.2 : 1.9)) s.waves.splice(i, 1);
  }
}
