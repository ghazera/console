// Animals that keep to one side of the surface: the ray above it, the moray and the shoals
// below, and the one that follows footsteps under the ice.
import type { Creature } from "../data/creatures";
import { HALLS, ICE, regionAt } from "../world/land";
import { abs, atan2, clamp, cos, hypot, max, min, PI, sin, wrap } from "../world/noise";
import { breakIce, levelAt } from "./deep";
import { hurtHero } from "./harm";
import { emit, type Beast, type Herd, type Hero, type World } from "./state";

const turnTo = (b: Beast, to: number, most: number) => (b.yaw = wrap(b.yaw + clamp(wrap(to - b.yaw), -most, most)));
const set = (b: Beast, m: Beast["mood"]) => {
  if (b.mood !== m) [b.mood, b.since] = [m, 0];
};
const room = (w: World, x: number, z: number) => w.land.waterAt(z) - w.land.soil(x, z);
/** Open water somewhere around the place the herd keeps to. */
function goalIn(w: World, b: Beast, herd: Herd | undefined, wide: number, deep: number) {
  const x0 = herd?.x ?? b.x, z0 = herd?.z ?? b.z, hall = HALLS[regionAt(b.z)];
  for (let i = 0; i < 8; i++) {
    const a = w.dice.between(0, PI * 2), d = w.dice.between(6, wide), x = x0 + sin(a) * d, z = z0 + cos(a) * d;
    if (hypot(x - hall.x, z - hall.z) < hall.r - 50 && room(w, x, z) > deep) return void (b.goal = { x, z });
  }
}
/** Swims towards a point, around what is too shallow. */
function stroke(w: World, b: Beast, x: number, z: number, speed: number, turn: number, dt: number, need: number) {
  const base = atan2(x - b.x, z - b.z), ahead = 1.5 + speed * 0.5;
  let to = base;
  for (const o of [0, 0.5, -0.5, 1.1, -1.1, 1.9, -1.9]) {
    to = base + o * b.side;
    if (room(w, b.x + sin(to) * ahead, b.z + cos(to) * ahead) > need) break;
  }
  turnTo(b, to, turn * dt);
  const v = speed * max(0.25, cos(wrap(to - b.yaw)));
  b.vx += (sin(b.yaw) * v - b.vx) * min(1, 4 * dt);
  b.vz += (cos(b.yaw) * v - b.vz) * min(1, 4 * dt);
  const nx = b.x + b.vx * dt, nz = b.z + b.vz * dt;
  if (room(w, nx, nz) > need) Object.assign(b, { x: nx, z: nz });
  else {
    // Out of its depth: back towards deep water, whatever it takes.
    b.vx = b.vz = 0;
    b.side = -b.side;
    const hall = HALLS[regionAt(b.z)], d = hypot(b.x - hall.x, b.z - hall.z) || 1;
    if (room(w, b.x, b.z) < need) {
      b.x += ((hall.x - b.x) / d) * 3 * dt;
      b.z += ((hall.z - b.z) / d) * 3 * dt;
    }
  }
  b.stride += hypot(b.vx, b.vz) * dt;
}
/** A shoal is one gesture with several bodies. */
export function shoal(w: World, b: Beast, c: Creature, dt: number, herd: Herd | undefined) {
  const flee = w.heroes.find((h) => h.here && hypot(h.x - b.x, h.z - b.z) < (h.crouch ? 2 : 5) && abs(h.y - b.y) < 5);
  if (flee) set(b, "flee");
  else if (b.mood === "flee" && b.since > 2.2) set(b, "calm");
  // Everyone turns around the same moving point.
  const id = herd?.id ?? 0, t = w.time * 0.1 + id * 1.7, hx = (herd?.x ?? b.x) + sin(t) * 24, hz = (herd?.z ?? b.z) + cos(t * 1.37) * 24, a = b.id * 2.4 + w.time * 0.7, r = 1.2 + (b.id % 5) * 0.55;
  if (flee && b.mood === "flee") stroke(w, b, b.x * 2 - flee.x + sin(b.id) * 3, b.z * 2 - flee.z + cos(b.id) * 3, c.run, c.turn, dt, 1.1);
  else stroke(w, b, hx + sin(a) * r, hz + cos(a) * r, c.walk + min(2.4, hypot(hx - b.x, hz - b.z) * 0.12), c.turn, dt, 1.1);
  const soil = w.land.soil(b.x, b.z), top = w.land.waterAt(b.z) - 1.2, want = clamp(top - 2 + sin(w.time * 0.23 + id) * 2.6 + sin(b.id * 1.3) * 0.7, min(soil + 0.5, top), top);
  b.y += (want - b.y) * min(1, 1.6 * dt);
}
/** Neither swimming nor flying: a sail with a mind. */
export function soar(w: World, b: Beast, c: Creature, dt: number, herd: Herd | undefined, foe: Hero | null) {
  if (foe && !foe.crouch && b.mood !== "flee") {
    emit(w, "wing", b, -1, 0.8, b.kind);
    for (const o of w.beasts) if (o.herd === b.herd && o.mood !== "dead" && !o.pet) set(o, "flee");
  }
  if (b.mood === "flee" && b.since > 5) set(b, "calm");
  if (hypot(b.goal.x - b.x, b.goal.z - b.z) < 5 || b.since > 22) {
    b.since = 0;
    goalIn(w, b, herd, 70, 1.5);
  }
  const near = foe && b.mood === "flee" ? foe : null;
  glideTo(w, b, c, near ? b.x * 2 - near.x : b.goal.x, near ? b.z * 2 - near.z : b.goal.z, b.mood === "flee" ? c.run : c.walk, dt);
}
/** Holds its height over ground and sea alike. */
export function glideTo(w: World, b: Beast, c: Creature, x: number, z: number, speed: number, dt: number) {
  turnTo(b, atan2(x - b.x, z - b.z), c.turn * dt);
  b.vx += (sin(b.yaw) * speed - b.vx) * min(1, 1.8 * dt);
  b.vz += (cos(b.yaw) * speed - b.vz) * min(1, 1.8 * dt);
  hold(w, b, c, dt);
}
export function hold(w: World, b: Beast, c: Creature, dt: number, rise = 0) {
  const under = max(w.space.floorAt(b.x, b.z, b.y + 0.5).y, regionAt(b.z) === 4 ? levelAt(w, b.x, b.z) : w.land.waterAt(b.z)), want = under + c.flies! + rise + sin(w.time * 0.9 + b.id) * 0.22;
  b.vy = clamp((want - b.y) * 2.4, -5, 5);
  w.space.move(b, dt, 0.5);
  w.land.confine(b, () => !!b.pet, 9);
  b.stride += hypot(b.vx, b.vz) * dt;
}

const wetNow = (w: World, h: Hero) => h.here && h.state !== "dead" && h.state !== "down" && w.land.waterAt(h.z) - h.y > 0.7 && h.state !== "ride";
/** Lives in the dark of the cables, comes out for whoever swims by. */
export function moray(w: World, b: Beast, c: Creature, dt: number, herd: Herd | undefined) {
  const prey = w.heroes.filter((h) => wetNow(w, h) && regionAt(h.z) === regionAt(b.z)).map((h) => ({ h, d: hypot(h.x - b.x, h.z - b.z, h.y + 0.6 - b.y) })).sort((p, q) => p.d - q.d)[0], m = c.moves[0];
  const soil = w.land.soil(b.x, b.z), top = w.land.waterAt(b.z) - 0.5;
  let want = min(soil + 0.8, top);
  if (b.mood === "flee" && b.since > 3.5) set(b, "calm");
  if (prey && prey.d < c.sight * 1.4 && b.mood !== "flee") {
    const { h, d } = prey;
    b.foe = h.id;
    b.aware = 2;
    if (b.mood === "calm") {
      set(b, "stalk");
      emit(w, "growl", b, -1, 0.8, b.kind);
    }
    // Turns around first; then straight in.
    const strike = b.mood === "stalk" ? b.since > 2.6 || d < 4 : b.rest <= 0;
    if (b.mood === "stalk" && strike) set(b, "chase");
    const a = atan2(b.x - h.x, b.z - h.z) + b.side * 0.7;
    if (b.mood === "chase" && strike) stroke(w, b, h.x, h.z, d < 6 ? c.run * 1.25 : c.run, c.turn * 1.2, dt, 0.8);
    else stroke(w, b, h.x + sin(a) * 6.5, h.z + cos(a) * 6.5, c.run * 0.6, c.turn, dt, 0.8);
    want = clamp(h.y + 0.5, min(soil + 0.4, top), top);
    if (b.mood === "chase" && b.rest <= 0 && d < m.reach) {
      b.rest = m.pause + w.dice.roll();
      hurtHero(w, h, m.damage, m.harm, b, 4, m.gives);
      emit(w, "zap", b, h.id, 0.8);
      set(b, "stalk");
      b.side = w.dice.roll() < 0.5 ? -1 : 1;
    }
  } else {
    if (b.mood !== "flee") set(b, "calm");
    b.foe = -1;
    b.aware = max(0, b.aware - dt * 0.4);
    if (hypot(b.goal.x - b.x, b.goal.z - b.z) < 2 || b.since > 12) {
      b.since = 0;
      goalIn(w, b, herd, 22, 2.2);
    }
    stroke(w, b, b.goal.x, b.goal.z, b.mood === "flee" ? c.run : c.walk, c.turn, dt, 1.2);
  }
  b.y += (want - b.y) * min(1, 2.4 * dt);
}

/** How long the ice complains before it gives. */
export const SPLIT = { warn: 1.25, up: 2.4 };
/** Under the lake: hears steps, stops under them, and comes through. */
export function splitter(w: World, b: Beast, c: Creature, dt: number, herd: Herd | undefined) {
  const top = HALLS[5].water, ice = (x: number, z: number) => w.land.frozen(x, z), move = (x: number, z: number, speed: number) => {
    turnTo(b, atan2(x - b.x, z - b.z), c.turn * dt);
    const nx = b.x + sin(b.yaw) * speed * dt, nz = b.z + cos(b.yaw) * speed * dt;
    if (ice(nx, nz)) Object.assign(b, { x: nx, z: nz });
    else b.yaw = wrap(b.yaw + 2.5 * dt * b.side);
    b.vx = sin(b.yaw) * speed;
    b.vz = cos(b.yaw) * speed;
    b.stride += speed * dt;
  };
  if (b.mood === "fight") {
    // Out to the shoulders, jaws first, then down again.
    const k = b.since / SPLIT.up;
    b.y = top - 1.7 + 2.5 * sin(min(1, k) * PI);
    b.vx = b.vz = 0;
    if (k >= 1) {
      set(b, "flee");
      b.rest = 5 + w.dice.roll() * 4;
    }
    return;
  }
  b.y += (top - 1.7 - b.y) * min(1, 3 * dt);
  if (b.mood === "warn") {
    b.vx = b.vz = 0;
    if (b.since < SPLIT.warn) return;
    set(b, "fight");
    breakIce(w, b.x, b.z, 2.3, 16);
    emit(w, "howl", b, -1, 1, b.kind);
    const m = c.moves[0];
    for (const h of w.heroes) if (h.here && hypot(h.x - b.x, h.z - b.z) < 2.5 && abs(h.y - top) < 2) hurtHero(w, h, m.damage, m.harm, b, 5);
    return;
  }
  const prey = b.rest > 0 || w.wardens.colosse.engaged ? undefined : w.heroes.filter((h) => h.here && h.state === "up" && !h.floor && ice(h.x, h.z)).map((h) => ({ h, d: hypot(h.x - b.x, h.z - b.z) })).filter(({ h, d }) => d < c.hearing * min(1, 0.12 + h.noise * 1.5)).sort((p, q) => p.d - q.d)[0];
  if (prey) {
    const { h, d } = prey;
    if (b.mood !== "stalk") {
      set(b, "stalk");
      b.foe = h.id;
      emit(w, "growl", b, -1, 0.9, b.kind);
    }
    if (d < 1.4 && b.since > 1.5) {
      set(b, "warn");
      return emit(w, "warn", { x: b.x, y: top + ICE, z: b.z }, h.id, 1, b.kind);
    }
    return move(h.x + h.vx * 0.3, h.z + h.vz * 0.3, d > 9 ? c.run : c.run * 0.72);
  }
  if (b.mood === "stalk" || (b.mood === "flee" && b.since > 4)) set(b, "calm");
  if (hypot(b.goal.x - b.x, b.goal.z - b.z) < 3 || b.since > 14) {
    b.since = 0;
    for (let i = 0; i < 8; i++) {
      const a = w.dice.between(0, PI * 2), d = w.dice.between(6, 60), x = (herd?.x ?? b.x) + sin(a) * d, z = (herd?.z ?? b.z) + cos(a) * d;
      if (ice(x, z)) {
        b.goal = { x, z };
        break;
      }
    }
  }
  move(b.goal.x, b.goal.z, b.mood === "flee" ? c.run : c.walk);
}
