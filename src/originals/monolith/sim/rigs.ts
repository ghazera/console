// Things with wheels, or without: a raft, a cart, and a car for two that hums.
import { item, type ItemId } from "../data/items";
import { piece } from "../data/pieces";
import { molten, regionAt, SASES } from "../world/land";
import { lean } from "../world/swell";
import { abs, atan2, clamp, cos, hypot, max, min, sin, wrap } from "../world/noise";
import type { Body } from "../world/space";
import { empty, give, take } from "./bag";
import { adrift, levelAt } from "./deep";
import { hurtBeast } from "./harm";
import { inWater } from "./nature";
import { running, wired } from "./power";
import { airAt, emit, held, newBody, passable, type Hero, type Slots, type World } from "./state";

export type RigKind = "raft" | "cart" | "buggy" | "boat";
/** What floats, and what rolls. */
export const floats = (k: RigKind) => k === "raft" || k === "boat";
const KIT: Record<RigKind, ItemId> = { raft: "raftkit", cart: "cartkit", buggy: "buggykit", boat: "boatkit" };
export interface Rig extends Body {
  id: number;
  kind: RigKind;
  yaw: number;
  /** Forward speed, and how far the front wheels are turned. */
  speed: number;
  turn: number;
  pitch: number;
  roll: number;
  /** 0..1, for what has a battery. */
  charge: number;
  seats: [number, number];
  /** Who pulls the cart: a hero, or an animal (then below -10). */
  by: number;
  load: Slots | null;
  /** Distance rolled. */
  stride: number;
  lit: boolean;
}
export const RIGS: Record<RigKind, { name: string; radius: number; height: number; seats: [x: number, y: number, z: number][]; load: number }> = {
  raft: { name: "Radeau", radius: 1.1, height: 0.4, seats: [[0, 0.32, -0.75], [0, 0.32, 0.65]], load: 0 },
  cart: { name: "Chariot", radius: 0.75, height: 1.1, seats: [], load: 20 },
  buggy: { name: "Buggy", radius: 1.05, height: 1.5, seats: [[-0.42, 0.42, -0.1], [0.42, 0.42, -0.1]], load: 8 },
  boat: { name: "Voilier", radius: 1.35, height: 0.75, seats: [[0, 0.42, -1.75], [0, 0.42, 0.75]], load: 12 },
};
export function newRig(w: World, kind: RigKind, x: number, y: number, z: number, yaw: number, id = ++w.serial): Rig {
  const d = RIGS[kind], r: Rig = { ...newBody(x, y, z, d.radius, d.height), id, kind, yaw, speed: 0, turn: 0, pitch: 0, roll: 0, charge: 1, seats: [-1, -1], by: -1, load: d.load ? empty(d.load) : null, stride: 0, lit: false };
  w.rigs.push(r);
  return r;
}
/** Out of the bag, onto the ground or onto the water. */
export function deploy(w: World, h: Hero): boolean {
  const s = held(h), kind = s && item(s.id).rig;
  if (!s || !kind) return false;
  const far = RIGS[kind].radius + 1.3, x = h.x + sin(h.eyeYaw) * far, z = h.z + cos(h.eyeYaw) * far, deep = inWater(w, x, z), water = w.land.waterAt(z);
  if (floats(kind) ? deep < (kind === "boat" ? 0.7 : 0.35) || molten(z) : deep > 0.5) return emit(w, "nope", h, h.id, 1, floats(kind) ? "Il faut de l’eau" : "Pas dans l’eau"), false;
  if (w.rigs.length > 7) return emit(w, "nope", h, h.id, 1, "Trop de véhicules"), false;
  h.bag[h.held] = s.n > 1 ? { ...s, n: s.n - 1 } : null;
  newRig(w, kind, x, floats(kind) ? water : w.space.floorAt(x, z, h.y + 1.5).y, z, h.eyeYaw);
  emit(w, "place", { x, y: h.y, z }, h.id, 1);
  return true;
}
export type RigDeed = "drive" | "sit" | "load" | "pull" | "drop" | "fold" | "charge";
export function deedOf(h: Hero, r: Rig): RigDeed {
  if (held(h)?.id === "hammer" && r.seats.every((s) => s < 0)) return "fold";
  if (r.kind === "cart") return h.crouch ? "load" : r.by === h.id ? "drop" : "pull";
  if (r.kind === "buggy" && r.charge < 0.5 && held(h)?.id === "cinder") return "charge";
  if (h.crouch && r.load) return "load";
  return r.seats[0] < 0 ? "drive" : "sit";
}
export function board(w: World, h: Hero, r: Rig) {
  switch (deedOf(h, r)) {
    case "fold": {
      if (r.load?.some(Boolean)) return emit(w, "nope", h, h.id, 1, "Il n’est pas vide");
      w.rigs.splice(w.rigs.indexOf(r), 1);
      give(w, h, KIT[r.kind], 1, r);
      return emit(w, "remove", r, h.id);
    }
    case "charge":
      take(h.bag, "cinder", 1);
      r.charge = min(1, r.charge + 0.6);
      return emit(w, "power", r, h.id, 0.4);
    case "load":
      h.busy = true;
      h.at = -10 - r.id;
      return emit(w, "chest", r, h.id);
    case "pull": case "drop":
      r.by = r.by === h.id ? -1 : h.id;
      return emit(w, "lever", r, h.id, 0.4);
    case "drive": case "sit": {
      const seat = r.seats[0] < 0 ? 0 : 1;
      if (r.seats[seat] >= 0) return emit(w, "nope", h, h.id, 1, "Complet");
      r.seats[seat] = h.id;
      Object.assign(h, { state: "ride", since: 0, ride: { on: "rig", id: r.id, seat }, act: null, crouch: false, vx: 0, vy: 0, vz: 0 });
      return emit(w, "mount", r, h.id, 1, r.kind);
    }
  }
}
/** Down again, on the side where there is room. */
export function dismount(w: World, h: Hero) {
  const m = h.ride;
  if (!m) return;
  h.ride = null;
  h.state = "up";
  h.since = 0;
  const r = m.on === "rig" ? w.rigs.find((o) => o.id === m.id) : null, b = m.on === "beast" ? w.beasts.find((o) => o.id === m.id) : null, at = r ?? b;
  if (r) r.seats[m.seat] = -1;
  if (b?.pet && b.pet.rider === h.id) b.pet.rider = -1;
  if (!at) return;
  for (const side of [m.seat ? -1 : 1, m.seat ? 1 : -1, 0]) {
    const a = at.yaw + (side ? side * 1.57 : 3.14), x = at.x + sin(a) * (at.radius + 0.6), z = at.z + cos(a) * (at.radius + 0.6), f = w.space.floorAt(x, z, at.y + 1.3);
    if (abs(f.y - at.y) > 1.4 && !(r && floats(r.kind))) continue;
    Object.assign(h, { x, y: max(f.y, at.y - 0.4), z, vx: at.vx * 0.4, vy: 0, vz: at.vz * 0.4 });
    break;
  }
  h.airFrom = h.y;
}
export const seatOf = (r: Rig, seat: number) => {
  const [x, y, z] = RIGS[r.kind].seats[seat] ?? [0, 0, 0], s = sin(r.yaw), c = cos(r.yaw);
  return { x: r.x + x * c + z * s, y: r.y + y, z: r.z - x * s + z * c };
};
export function drive(w: World, h: Hero, r: Rig, i: { mx: number; my: number; run: boolean; jump: boolean }, dt: number) {
  if (h.ride!.seat === 0) {
    const gas = clamp(i.my, -1, 1), wheel = clamp(i.mx, -1, 1);
    if (r.kind === "boat") {
      // The sail does the work, the oar only helps; into the wind there is nothing but the oar.
      const air = airAt(w, r.z), with_ = 0.5 + 0.5 * cos(wrap(r.yaw - air.dir)), sail = i.run ? 1.25 : 1, top = gas < 0 ? 1.5 : 3.6 + (3.2 + 6.5 * air.wind) * (0.3 + 0.7 * with_) * sail;
      r.speed += (gas * top - r.speed) * min(1, 0.55 * dt);
      r.yaw = wrap(r.yaw - wheel * (0.35 + min(0.55, abs(r.speed) * 0.09)) * dt);
      r.turn += (wheel - r.turn) * min(1, 4 * dt);
      const before = r.stride;
      r.stride += abs(r.speed) * dt * 0.25;
      if (Math.floor(r.stride) !== Math.floor(before)) emit(w, "sail", r, h.id, min(1, abs(r.speed) / 10));
    } else if (r.kind === "raft") {
      r.speed += (gas * (gas < 0 ? 1.6 : 4.2) * (i.run ? 1.35 : 1) - r.speed) * min(1, 0.9 * dt);
      r.yaw = wrap(r.yaw - wheel * (0.55 + abs(r.speed) * 0.12) * dt);
      if (abs(gas) > 0.1) {
        const before = r.stride;
        r.stride += dt * 1.1;
        if (Math.floor(r.stride) !== Math.floor(before)) emit(w, "swim", r, h.id);
      }
    } else {
      const alive = r.charge > 0, top = gas < 0 ? 5 : i.run ? 17 : 12, grip = r.grounded ? 1 : 0.1;
      r.speed += (gas * (alive ? top : 2) - r.speed) * min(1, (abs(gas) > 0.05 ? 1.1 : 0.8) * grip * dt * (gas * r.speed < 0 ? 2.6 : 1));
      r.turn += (wheel * 0.62 - r.turn) * min(1, 5 * dt);
      r.yaw = wrap(r.yaw - ((r.speed * Math.tan(r.turn)) / 2.5) * clamp(1.25 - abs(r.speed) / 22) * dt);
      if (alive && w.rules.mode !== "creative") r.charge = max(0, r.charge - (abs(gas) * (i.run ? 1.5 : 1) * dt) / 420);
      if (i.jump && r.grounded) r.speed *= 1 - min(1, 5 * dt);
    }
    h.yaw = r.yaw;
  }
  const p = seatOf(r, h.ride!.seat);
  Object.assign(h, { ...p, vx: r.vx, vy: 0, vz: r.vz, airFrom: p.y, grounded: true });
  if (h.ride!.seat === 0 || !h.aiming) h.yaw = r.yaw;
}
export function tickRigs(w: World, dt: number) {
  const open = passable(w);
  for (const r of w.rigs) {
    if (r.by >= 0 && !(w.heroes[r.by]?.here && ["up", "ride"].includes(w.heroes[r.by].state))) r.by = -1;
    const crew = r.seats.some((s) => s >= 0);
    r.seats = r.seats.map((s, k) => (s >= 0 && w.heroes[s]?.ride?.id === r.id && w.heroes[s].ride!.seat === k ? s : -1)) as [number, number];
    if (r.kind === "cart" && r.by >= 0) tow(w, r, dt);
    if (!crew) r.speed *= 1 - min(1, 1.6 * dt);
    if (floats(r.kind)) float(w, r, dt);
    else if (r.kind === "buggy" || r.by < 0) roll(w, r, dt);
    if (r.kind === "buggy") {
      r.lit = crew && r.charge > 0;
      if (r.charge < 1 && (w.tick + r.id) % 30 === 0) for (const p of w.pieces.values()) if (wired(p) && running(w, p) && (piece(p.piece).stores || (piece(p.piece).watts ?? 0) > 0) && hypot(p.x - r.x, p.z - r.z) < 6) {
        r.charge = min(1, r.charge + 0.012);
        break;
      }
      if (crew && abs(r.speed) > 5) bump(w, r);
    }
    w.land.confine(r, open, 4.5);
    if (SASES.some((s) => r.z < s.from && r.z > s.to)) r.x = clamp(r.x, -11, 11);
  }
}
function float(w: World, r: Rig, dt: number) {
  const nx = r.x + sin(r.yaw) * r.speed * dt, nz = r.z + cos(r.yaw) * r.speed * dt;
  const bow = r.kind === "boat" ? 2.2 : 1.2, draught = r.kind === "boat" ? 0.4 : 0.22;
  if (inWater(w, nx + sin(r.yaw) * bow * Math.sign(r.speed), nz + cos(r.yaw) * bow * Math.sign(r.speed)) > draught && !blocked(w, r, nx, nz)) {
    r.vx = (nx - r.x) / dt;
    r.vz = (nz - r.z) / dt;
    r.x = nx;
    r.z = nz;
  } else {
    r.vx = r.vz = 0;
    r.speed *= -0.25;
  }
  // The river pulls a little.
  const near = regionRiver(w, r);
  if (near) {
    r.x += near.x * 0.45 * dt;
    r.z += near.z * 0.45 * dt;
  }
  adrift(w, r, dt, 0.8);
  r.y = levelAt(w, r.x, r.z) + sin(w.time * 1.3 + r.id) * 0.05;
  r.pitch = sin(w.time * 1.1 + r.id) * 0.03 - r.speed * 0.008;
  r.roll = cos(w.time * 0.9 + r.id) * 0.035;
  if (regionAt(r.z) === 4) {
    // It lies on the slope of the wave it is on.
    const s = lean(r.x, r.z, w.time, w.air[4].wind);
    r.pitch -= s.x * sin(r.yaw) + s.z * cos(r.yaw);
    r.roll += s.x * cos(r.yaw) - s.z * sin(r.yaw) + (r.kind === "boat" ? r.turn * 0.12 - w.air[4].wind * 0.1 * sin(wrap(r.yaw - w.air[4].dir)) : 0);
  }
}
/** Piles, hulls and walls that stand in the water. */
function blocked(w: World, r: Rig, x: number, z: number) {
  const { x: ox, z: oz } = r;
  Object.assign(r, { x, z, bumped: null });
  const y = r.y;
  w.space.move(r, 0.0001, 0.2);
  const hit = !!r.bumped;
  if (hit) Object.assign(r, { x: ox, z: oz });
  r.y = y;
  return hit;
}
function regionRiver(w: World, r: Rig) {
  if (r.z < -440 || w.land.riverAt(r.x, r.z) > 8) return null;
  const path = w.land.river;
  let k = 0, best = Infinity;
  path.forEach((p, i) => {
    const d = hypot(p.x - r.x, p.z - r.z);
    if (d < best) [best, k] = [d, i];
  });
  const a = path[max(0, k - 1)], b = path[min(path.length - 1, k + 1)], l = hypot(b.x - a.x, b.z - a.z) || 1, x = (b.x - a.x) / l, z = (b.z - a.z) / l;
  return inWater(w, r.x + x * 1.5, r.z + z * 1.5) > 0.3 ? { x, z } : null;
}
function roll(w: World, r: Rig, dt: number) {
  const s = sin(r.yaw), c = cos(r.yaw), k = min(1, (r.grounded ? 7 : 0.6) * dt);
  r.vx += (s * r.speed - r.vx) * k;
  r.vz += (c * r.speed - r.vz) * k;
  r.vy -= 18 * dt;
  w.space.move(r, dt, 0.65);
  const real = r.vx * s + r.vz * c;
  if (r.bumped && abs(r.speed) > 4) {
    emit(w, "clang", r, r.seats[0], abs(r.speed) / 17);
    r.speed *= -0.22;
  } else if (abs(real) < abs(r.speed)) r.speed += (real - r.speed) * min(1, 6 * dt);
  if (molten(r.z) && inWater(w, r.x, r.z) > 0.1) r.speed *= 1 - min(1, 4 * dt);
  r.stride += real * dt;
  // It leans on the ground it is on.
  const e = r.kind === "buggy" ? 1.2 : 0.8, h = (x: number, z: number) => w.space.floorAt(r.x + x * c + z * s, r.z - x * s + z * c, r.y + 1).y;
  if (r.grounded && (w.tick + r.id) % 2 === 0) {
    r.pitch += (clamp(-atan2(h(0, e) - h(0, -e), 2 * e), -0.6, 0.6) - r.pitch) * min(1, 16 * dt);
    r.roll += (clamp(atan2(h(e * 0.7, 0) - h(-e * 0.7, 0), 1.4 * e), -0.5, 0.5) - r.roll) * min(1, 16 * dt);
  }
}
/** Two shafts and a hand: the cart comes along behind. */
function tow(w: World, r: Rig, dt: number) {
  const h = w.heroes[r.by], b = h.ride?.on === "beast" ? w.beasts.find((o) => o.id === h.ride!.id) : null, lead = b ?? h, dx = lead.x - r.x, dz = lead.z - r.z, d = hypot(dx, dz) || 1, want = b ? 2.9 : 1.75;
  if (d > 9 || abs(lead.y - r.y) > 4) return void (r.by = -1);
  r.yaw = wrap(r.yaw + wrap(atan2(dx, dz) - r.yaw) * min(1, 6 * dt));
  const pull = clamp((d - want) * 7, -4, 14);
  r.speed = pull;
  r.vx = (dx / d) * pull;
  r.vz = (dz / d) * pull;
  r.vy -= 18 * dt;
  w.space.move(r, dt, 0.8);
  r.stride += pull * dt;
  const e = 0.8, s = sin(r.yaw), c = cos(r.yaw), y = (k: number) => w.space.floorAt(r.x + s * k, r.z + c * k, r.y + 1).y;
  r.pitch += (clamp(-atan2(y(e) - y(-e), 2 * e), -0.5, 0.5) - r.pitch) * min(1, 9 * dt);
  // Heavy when full.
  if (!b) {
    const n = r.load?.filter(Boolean).length ?? 0, slow = 1 - min(0.4, n * 0.02);
    h.vx *= 1 - (1 - slow) * min(1, 8 * dt);
    h.vz *= 1 - (1 - slow) * min(1, 8 * dt);
  }
}
/** Whoever is in front of a car should not be. */
function bump(w: World, r: Rig) {
  for (const b of w.beasts) {
    if (b.mood === "dead" || b.pet || hypot(b.x - r.x, b.z - r.z) > r.radius + b.radius + 0.3 || abs(b.y - r.y) > 1.6 || b.dodge > 0.9) continue;
    b.dodge = 1;
    hurtBeast(w, b, abs(r.speed) * 2.6, "blunt", r.seats[0], r, abs(r.speed) * 0.6);
    r.speed *= clamp(1 - b.radius * 0.6, 0.3, 0.9);
  }
}
