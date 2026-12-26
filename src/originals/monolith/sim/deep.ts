// What only the last halls do: a sea that moves, water that climbs, air at the bottom of it;
// then ice that holds until it does not, snow that lets go, and a door that answers.
import { DECK } from "../world/beyond";
import type { Fixture } from "../world/kit";
import { HALLS, ICE, regionAt, type Column } from "../world/land";
import { abs, atan2, clamp, cos, exp, hypot, max, min, PI, sin, smooth, wrap } from "../world/noise";
import { swell } from "../world/swell";
import { airOf } from "./bag";
import { hurtHero } from "./harm";
import { vowed } from "./story";
import { emit, heroes, type Hero, type World } from "./state";

/** Wind on the sea, once the crossing has been given its answer. */
export const chop = (w: World) => w.air[4].wind * (vowed(w, "sea", "no") ? 0.4 : 1);
/** The surface at this place and this moment. */
export const levelAt = (w: World, x: number, z: number) => w.land.waterAt(z) + (regionAt(z) === 4 ? swell(x, z, w.time, chop(w)) : 0);

/** Two rings of water turning against each other, metres per second. */
export function currentAt(x: number, z: number) {
  const O = HALLS[4], lx = x - O.x, lz = z - O.z, r = hypot(lx, lz) || 1, v = 1.7 * exp(-(((r - 108) / 36) ** 2)) - 1.3 * exp(-(((r - 238) / 42) ** 2));
  return { x: (lz / r) * v, z: (-lx / r) * v };
}
/** What the sea does to whatever floats in it. */
export function adrift(w: World, p: { x: number; z: number }, dt: number, k = 1) {
  if (regionAt(p.z) !== 4 || w.land.waterAt(p.z) - w.land.soil(p.x, p.z) < 1.2) return;
  const c = currentAt(p.x, p.z), s = k * (0.7 + 0.6 * w.air[4].wind) * (vowed(w, "sea", "no") ? 0.4 : 1);
  p.x += c.x * s * dt;
  p.z += c.z * s * dt;
}

export const columnAt = (w: World, x: number, y: number, z: number): Column | null => {
  if (!w.land.columns.length || regionAt(z) !== 4) return null;
  return w.land.columns.find((c) => y > c.y0 - 1 && y < c.y1 && (c.x - x) ** 2 + (c.z - z) ** 2 < c.r * c.r) ?? null;
};
/** Carried up; let go at the top, on the side of the land. True while it holds. */
export function lifted(w: World, h: Hero, c: Column, i: { mx: number; my: number; guard: boolean }, dt: number) {
  if (h.state !== "swim") {
    h.state = "swim";
    h.act = null;
    h.crouch = false;
    emit(w, "splash", h, h.id, 0.8);
  }
  const up = i.guard ? -5 : 9.5 * (vowed(w, "sea", "sky") ? 1.4 : 1);
  h.vy += (up - h.vy) * min(1, 3 * dt);
  h.vx += ((c.x - h.x) * 2.6 - h.vx) * min(1, 4 * dt);
  h.vz += ((c.z - h.z) * 2.6 - h.vz) * min(1, 4 * dt);
  h.x += h.vx * dt;
  h.z += h.vz * dt;
  h.y = max(h.y + h.vy * dt, w.land.soil(h.x, h.z));
  h.airFrom = h.y;
  h.grounded = false;
  h.wet = 1;
  if ((w.tick + h.id * 7) % 40 === 0) emit(w, "swim", h, h.id);
  if (h.y > c.y1 - 0.5) {
    const dx = c.to.x - h.x, dz = c.to.z - h.z, d = hypot(dx, dz) || 1;
    Object.assign(h, { state: "up", vx: (dx / d) * 6.5, vz: (dz / d) * 6.5, vy: 4.6, y: c.y1 });
    h.yaw = atan2(dx, dz);
    emit(w, "splash", h, h.id, 0.6);
  }
}

// --- Breath ------------------------------------------------------------------------------------------
let kept: { land: unknown; bells: Fixture[]; fires: Fixture[] } | null = null;
const places = (w: World) => (kept?.land === w.land ? kept : (kept = { land: w.land, bells: w.land.kit.fixtures.filter((f) => f.kind === "bell"), fires: w.land.kit.fixtures.filter((f) => f.kind === "brazier") }));
/** Air kept at the bottom, for two. */
export const bellAt = (w: World, h: { x: number; y: number; z: number }) => places(w).bells.find((b) => (b.x - h.x) ** 2 + (b.z - h.z) ** 2 < 5.5 && h.y > b.y - 1.5 && h.y < b.y + 2.6) ?? null;
export const breath = (w: World, h: Hero) => airOf(h) * (vowed(w, "sea", "we") ? 1.4 : 1);

// --- Fires that were left for whoever comes --------------------------------------------------------------
export const BURN = 70;
export const litAt = (w: World, f: Fixture) => (w.fires.get(f.id) ?? 0) > w.time;
export const kindle = (w: World, h: Hero, f: Fixture) => {
  const boss = w.wardens.colosse;
  if (litAt(w, f)) return emit(w, "nope", h, h.id, 1, "Il brûle déjà");
  // Put out by force: the value holds, below zero, the moment it may burn again.
  if (-(w.fires.get(f.id) ?? 0) > w.time) return emit(w, "nope", h, h.id, 1, "Trop froid encore");
  w.fires.set(f.id, w.time + (boss.engaged && f.rank < 9 ? 18 : BURN));
  emit(w, "ignite", { x: f.x, y: f.y + 1, z: f.z }, h.id, 1);
};
export const fires = (w: World) => places(w).fires;
/** 0..1, the best of the fires around. */
export function hearthAt(w: World, h: { x: number; y: number; z: number }) {
  let k = 0;
  if (regionAt(h.z) === 5) for (const f of fires(w)) if (abs(f.x - h.x) < 7 && abs(f.z - h.z) < 7 && litAt(w, f)) k = max(k, 1.15 - hypot(f.x - h.x, f.z - h.z) / 6.5);
  return clamp(k);
}

// --- Ice ---------------------------------------------------------------------------------------------------
/** Opens the lake. Whoever stood there is in it. */
export function breakIce(w: World, x: number, z: number, r: number, t: number) {
  const old = w.land.holes.find((h) => hypot(h.x - x, h.z - z) < max(h.r, r) * 0.7);
  if (old) Object.assign(old, { r: max(old.r, r), t: max(old.t, t) });
  else w.land.holes.push({ x, z, r, t });
  if (w.land.holes.length > 8) w.land.holes.shift();
  emit(w, "icebreak", { x, y: HALLS[5].water, z }, -1, min(1.4, r / 4));
}
function tickIce(w: World, dt: number) {
  const { holes } = w.land, fast = vowed(w, "cold", "end") ? 1.8 : 1;
  for (let i = holes.length - 1; i >= 0; i--) {
    const o = holes[i];
    o.t -= dt * fast;
    // It waits for whoever is still in the water.
    if (o.t < 1.2 && w.heroes.some((h) => h.here && h.y < HALLS[5].water && hypot(h.x - o.x, h.z - o.z) < o.r + 0.5)) o.t = 1.2;
    if (o.t < 0.9) o.r *= 1 - 0.9 * dt;
    if (o.t <= 0) holes.splice(i, 1);
  }
}
/** In a hole: a hand on the edge, then a knee. */
export function edgeOf(w: World, h: Hero): { x: number; y: number; z: number } | null {
  const o = w.land.holeAt(h.x, h.z);
  if (!o) return null;
  const dx = h.x - o.x, dz = h.z - o.z, d = hypot(dx, dz) || 1, most = o.r - 0.45;
  if (d < most) return null;
  h.x = o.x + (dx / d) * most;
  h.z = o.z + (dz / d) * most;
  const x = o.x + (dx / d) * (o.r + 0.75), z = o.z + (dz / d) * (o.r + 0.75);
  return w.land.holeAt(x, z) ? null : { x, y: w.land.soil(x, z), z };
}

// --- Snow ----------------------------------------------------------------------------------------------------
export const SLIDE = { from: 316, to: 164, speed: 17, wide: 0.15, warn: 2.8 };
/** It starts by itself, or because somebody was loud. */
export function letGo(w: World, a: number, by = -1) {
  if (w.slide) return;
  w.slide = { a, t: 0, hit: 0 };
  const C = HALLS[5], x = C.x + sin(a) * 280, z = C.z + cos(a) * 280;
  emit(w, "avalanche", { x, y: w.land.height(x, z), z }, by, 1);
}
/** Distance from the middle of the hall at which the front is. */
export const frontOf = (s: { t: number }) => SLIDE.from - max(0, s.t - SLIDE.warn) * SLIDE.speed;
function tickSnow(w: World, dt: number) {
  const s = w.slide, C = HALLS[5];
  if (!s) {
    if (w.tick % 60 !== 20) return;
    const air = w.air[5], touchy = (air.sky === "blizzard" ? 3 : air.sky === "thaw" ? 5 : 1) * (vowed(w, "cold", "keep") ? 0.3 : 1);
    for (const h of heroes(w)) if (regionAt(h.z) === 5) {
      const x = h.x - C.x, z = h.z - C.z, r = hypot(x, z), a = atan2(x, z), t = w.land.slides.find((o) => abs(wrap(a - o)) < 0.2);
      if (t !== undefined && r > 196 && w.dice.roll() < (0.012 + 0.07 * h.noise) * touchy) return letGo(w, t, h.id);
    }
    return;
  }
  s.t += dt;
  const r = frontOf(s);
  if (r < SLIDE.to) return void (w.slide = null);
  if (s.t > SLIDE.warn) {
    for (const h of heroes(w)) {
      const x = h.x - C.x, z = h.z - C.z, d = hypot(x, z);
      if (s.hit & (1 << h.id) || abs(d - r) > 4 || abs(wrap(atan2(x, z) - s.a)) > SLIDE.wide || h.roof || h.y - w.land.soil(h.x, h.z) > 4.5) continue;
      s.hit |= 1 << h.id;
      hurtHero(w, h, 34, "blunt", { x: h.x + sin(s.a) * 3, z: h.z + cos(s.a) * 3 }, 14, undefined, false);
      h.stun = max(h.stun, 2.6);
      h.heat = max(-1, h.heat - 0.35);
      emit(w, "buried", h, h.id, 1);
    }
    for (const b of w.beasts) if (b.mood !== "dead" && !b.lift && regionAt(b.z) === 5 && abs(hypot(b.x - C.x, b.z - C.z) - r) < 3 && abs(wrap(atan2(b.x - C.x, b.z - C.z) - s.a)) < SLIDE.wide) {
      b.vx -= sin(s.a) * 40 * dt;
      b.vz -= cos(s.a) * 40 * dt;
    }
  }
}

// --- The last door ---------------------------------------------------------------------------------------------
export function knock(w: World, h: Hero, f: Fixture) {
  const k = w.knock;
  if (k.answer > 0) return;
  k.n = min(6, k.n + 1);
  k.last = w.time;
  k.at = f.id;
  emit(w, "knock", { x: f.x, y: f.y + 1.4, z: f.z }, h.id, 1);
}
/** As many, at the same pace. Then one more. */
function tickKnock(w: World) {
  const k = w.knock;
  if (!k.n) return;
  const f = w.land.kit.fixtures[k.at];
  if (!k.answer) {
    if (w.time - k.last > 2.6) Object.assign(k, { answer: k.n + 1, last: w.time });
    return;
  }
  if (w.time - k.last < (k.answer === 1 ? 1.5 : 0.62)) return;
  k.last = w.time;
  k.answer--;
  emit(w, "knock", { x: f.x, y: f.y + 1.4, z: f.z - 2 }, -1, 0.8, "back");
  if (!k.answer) {
    k.n = 0;
    w.flags.knocks++;
  }
}

export function tickDeep(w: World, dt: number) {
  tickIce(w, dt);
  tickSnow(w, dt);
  tickKnock(w);
}
/** 0..1, how much the frozen floor lets feet slide. */
export const slick = (w: World, h: { x: number; z: number; floor: unknown }) => (!h.floor && regionAt(h.z) === 5 && w.land.soil(h.x, h.z) < HALLS[5].water + ICE + 0.04 ? 1 : 0);
/** The hole in the middle of the deck. */
export const inWell = (w: World, h: { x: number; z: number }) => {
  const s = w.land.site("siphon");
  return smooth(DECK.hole + 0.4, DECK.hole - 1, hypot(h.x - s.x, h.z - s.z));
};
export { PI };
