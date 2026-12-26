// Winning animals over: crouched, something good in the hand, and time. What follows afterwards
// carries, guards, gives or is ridden; two of a kind next to a full trough do not stay two.
import { CREATURES, type Creature, type Species } from "../data/creatures";
import type { ItemId } from "../data/items";
import { piece } from "../data/pieces";
import { atan2, cos, hypot, max, min, sin, wrap } from "../world/noise";
import { empty, give, take } from "./bag";
import { spawn } from "./beasts";
import { hold } from "./lurkers";
import { vowed } from "./story";
import { emit, held, train, type Beast, type Hero, type Slots, type World } from "./state";

const NAMES = ["Mousse", "Vis", "Noisette", "Rouille", "Bouton", "Cendre", "Lune", "Trèfle", "Écrou", "Plume", "Tuile", "Miette", "Galet", "Ampère", "Braise", "Ficelle", "Brume", "Pépin", "Joule", "Clou"];
export const LOADS = 12;
export const tameOf = (b: Beast) => CREATURES[b.kind].tame;
/** Does this hero hold something it likes, low and quiet? */
export function tempted(b: Beast, h: Hero): ItemId | null {
  const s = held(h), t = tameOf(b);
  return t && s && h.crouch && !b.pet && t.eats.includes(s.id) ? s.id : null;
}
/** Whoever it is looking at with other ideas than usual. */
export const lured = (w: World, b: Beast) => (b.pet || b.mood === "chase" || b.mood === "fight" || b.mark || !tameOf(b) ? null : (w.heroes.find((h) => h.here && h.state === "up" && hypot(h.x - b.x, h.z - b.z) < 15 && tempted(b, h)) ?? null));
export function feedBeast(w: World, h: Hero, b: Beast): boolean {
  const id = tempted(b, h), t = tameOf(b);
  if (!id || !t) return false;
  if (b.calm > w.time) return emit(w, "nope", h, h.id, 1, "Il mâche encore"), false;
  take(h.bag, id, 1);
  b.trust++;
  b.calm = w.time + 6;
  b.since = 0;
  b.mood = "eat";
  h.skills.sneak += 6;
  emit(w, "eat", b, h.id, 0.6, id);
  emit(w, "cry", b, -1, 0.4, b.kind);
  if (b.trust >= t.times) adopt(w, b, h.id);
  return true;
}
export function adopt(w: World, b: Beast, by: number) {
  const t = tameOf(b)!, used = new Set(w.beasts.map((o) => o.pet?.name)), free = NAMES.filter((n) => !used.has(n));
  b.pet = { name: free.length ? w.dice.pick(free) : w.dice.pick(NAMES), mode: "follow", by, load: t.carries ? empty(LOADS) : null, gift: w.day + (t.gives?.[2] ?? 1), young: w.day + 1, rider: -1 };
  Object.assign(b, { herd: -1, foe: -1, aware: 0, mood: "calm", mark: 0 });
  if (by >= 0) train(w, w.heroes[by], "sneak", 60);
  emit(w, "tame", b, by, 1, b.pet.name);
}
/** What a press of the button does with an animal that is already a friend. */
export type Deed = "ride" | "load" | "collect" | "stay" | "follow" | "feed";
export function deedFor(w: World, h: Hero, b: Beast): Deed | null {
  const t = tameOf(b), p = b.pet;
  if (!t || b.mood === "dead") return null;
  if (!p) return tempted(b, h) ? "feed" : null;
  if (held(h)?.id === "tether") return p.mode === "follow" ? "stay" : "follow";
  if (t.gives && w.day >= p.gift && b.age >= 1) return "collect";
  if (h.crouch && p.load) return "load";
  if (t.rides && b.age >= 1 && p.rider < 0) return "ride";
  if (p.load) return "load";
  return p.mode === "follow" ? "stay" : "follow";
}
export function handle(w: World, h: Hero, b: Beast) {
  const p = b.pet, t = tameOf(b)!;
  switch (deedFor(w, h, b)) {
    case "feed": return void feedBeast(w, h, b);
    case "stay": case "follow":
      p!.mode = p!.mode === "follow" ? "stay" : "follow";
      p!.by = h.id;
      return emit(w, "cry", b, h.id, 0.35, b.kind);
    case "collect": {
      const [id, n, days] = t.gives!;
      give(w, h, id, n, b);
      p!.gift = w.day + days;
      return emit(w, "gather", b, h.id, 1);
    }
    case "load":
      h.busy = true;
      h.at = -10 - b.id;
      return emit(w, "chest", b, h.id);
    case "ride":
      p!.rider = h.id;
      Object.assign(h, { state: "ride", since: 0, ride: { on: "beast", id: b.id, seat: 0 }, act: null, crouch: false, vx: 0, vy: 0, vz: 0 });
      return emit(w, "mount", b, h.id, 1, b.kind);
  }
}
/** The store behind a panel: a chest, an animal or a cart. */
export function storeAt(w: World, at: number): Slots | null {
  if (at >= 0) return w.pieces.get(at)?.store ?? null;
  if (at > -10) return null;
  const id = -10 - at;
  return w.beasts.find((b) => b.id === id)?.pet?.load ?? w.rigs.find((r) => r.id === id)?.load ?? null;
}
/** Too far, or gone: the lid closes. */
export function placeAt(w: World, at: number): { x: number; z: number } | null {
  if (at >= 0) return w.pieces.get(at) ?? null;
  const id = -10 - at;
  return w.beasts.find((b) => b.id === id && b.mood !== "dead") ?? w.rigs.find((r) => r.id === id) ?? null;
}
type Ways = { steer: (x: number, z: number, speed: number) => void; rest: () => void; strike: (o: Beast) => boolean };
/** The day of a companion: near its person, near its trough, or between them and trouble. */
export function befriended(w: World, b: Beast, c: Creature, dt: number, go: Ways) {
  const p = b.pet!, h = w.heroes[p.by]?.here ? w.heroes[p.by] : w.heroes.find((o) => o.here);
  if (p.rider >= 0) return;
  if (b.health < c.health && (w.tick + b.id) % 60 < 1) b.health = min(c.health, b.health + (trough(w, b) ? 1.4 : 0.25));
  if (c.tame?.guards && p.mode === "follow") {
    const foe = w.beasts.find((o) => o.foe >= 0 && !o.pet && o.mood !== "dead" && ["chase", "fight", "alarm"].includes(o.mood) && hypot(o.x - b.x, o.z - b.z) < 20 && !CREATURES[o.kind].flies);
    if (foe) {
      const d = hypot(foe.x - b.x, foe.z - b.z);
      if (d < b.radius + foe.radius + 1.3) return void (go.strike(foe) || go.rest());
      return go.steer(foe.x - b.x, foe.z - b.z, c.run);
    }
  }
  if (p.mode === "follow" && h) {
    const d = hypot(h.x - b.x, h.z - b.z);
    // Left behind for good, it finds its own way.
    if (d > 85 && h.state !== "glide" && h.grounded) {
      b.x = h.x - sin(h.eyeYaw) * 9;
      b.z = h.z - cos(h.eyeYaw) * 9;
      b.y = w.space.floorAt(b.x, b.z, h.y + 2).y + (b.kind === "raie" ? 1.5 : 0);
      return;
    }
    const near = 3 + b.radius + (b.id % 3) * 0.8;
    if (d > near) return go.steer(h.x - b.x, h.z - b.z, d > 13 ? c.run : max(c.walk, min(c.run, (d - near) * 1.6 + 1)));
    return go.rest();
  }
  const t = trough(w, b), at = t ?? b.goal, d = hypot(at.x - b.x, at.z - b.z);
  if (d > (t ? 3.4 : 5)) return go.steer(at.x - b.x, at.z - b.z, c.walk);
  go.rest();
  void dt;
}
const trough = (w: World, b: Beast) => {
  for (const p of w.pieces.values()) if (piece(p.piece).role === "trough" && hypot(p.x - b.x, p.z - b.z) < 24) return p;
  return null;
};
/** Twice a day at most: a full trough, two grown ones, and then three. */
export function tickPets(w: World) {
  if (w.tick % 300 !== 40) return;
  for (const b of w.beasts) {
    const p = b.pet;
    if (!p || b.mood === "dead" || b.age < 1 || w.day < p.young) continue;
    const t = trough(w, b), food = CREATURES[b.kind].tame!.eats;
    if (!t?.store || w.beasts.filter((o) => o.pet && o.mood !== "dead" && hypot(o.x - t.x, o.z - t.z) < 26).length >= 10) continue;
    const mate = w.beasts.find((o) => o !== b && o.kind === b.kind && o.pet && o.age >= 1 && o.mood !== "dead" && w.day >= o.pet.young && hypot(o.x - b.x, o.z - b.z) < 14), meal = food.find((id) => take(t.store!, id, 2));
    if (!mate || !meal) continue;
    p.young = mate.pet!.young = w.day + 1.5;
    const child = spawn(w, b.kind, (b.x + mate.x) / 2, (b.z + mate.z) / 2, -1, vowed(w, "deep", "child") || vowed(w, "marsh", "child") || vowed(w, "sea", "child") ? 0.4 : 0);
    adopt(w, child, -1);
    Object.assign(child.pet!, { mode: "stay", by: p.by });
    child.goal = { x: t.x, z: t.z };
    return;
  }
}

// --- In the saddle -----------------------------------------------------------------------------------
export const SADDLE: Partial<Record<Species, [up: number, back: number]>> = { boutoir: [1.02, 0.05], braisier: [1.2, 0.05], convoyeur: [1.75, 0], lanterne: [1.35, 0.05], raie: [0.42, 0.1], grandlaine: [2.05, 0.05] };
export function rideBeast(w: World, h: Hero, b: Beast, i: { mx: number; my: number; run: boolean; jump: boolean; rise: boolean }, dt: number) {
  const c = CREATURES[b.kind], fast = c.tame!.rides!, m = min(1, hypot(i.mx, i.my)), sx = sin(h.eyeYaw), sz = cos(h.eyeYaw);
  if (m > 0.05) {
    const to = atan2(sx * i.my - sz * i.mx, sz * i.my + sx * i.mx), off = wrap(to - b.yaw);
    b.yaw = wrap(b.yaw + max(-c.turn * dt, min(c.turn * dt, off)));
  }
  const speed = m < 0.05 ? 0 : fast * m * (i.run ? 1 : 0.6), k = min(1, 3.2 * dt);
  b.vx += (sin(b.yaw) * speed - b.vx) * k;
  b.vz += (cos(b.yaw) * speed - b.vz) * k;
  if (b.kind === "raie") {
    // Over the sea as over the ground; it climbs a little when asked.
    b.mood = "calm";
    b.owed += ((i.rise ? 5.5 : 0) - b.owed) * min(1, (i.rise ? 1.6 : 0.8) * dt);
    if (i.jump) emit(w, "wing", b, h.id, 1, b.kind);
    hold(w, b, c, dt, b.owed);
  } else if (i.jump && b.grounded) {
    b.vy = 6.6;
    emit(w, "jump", b, h.id, 1.2);
  }
  if (b.kind !== "raie") {
    b.vy -= 18 * dt;
    w.space.move(b, dt, 0.9);
  }
  b.mood = "calm";
  const before = b.stride;
  b.stride += hypot(b.vx, b.vz) * dt;
  if (b.grounded && Math.floor(b.stride / 1.5) !== Math.floor(before / 1.5)) emit(w, "step", b, h.id, 0.9, "soil");
  const [up, back] = SADDLE[b.kind] ?? [b.height * 0.8, 0], rear = back + h.ride!.seat * 0.7;
  Object.assign(h, { x: b.x - sin(b.yaw) * rear, y: b.y + up, z: b.z - cos(b.yaw) * rear, vx: b.vx, vy: 0, vz: b.vz, yaw: b.yaw, airFrom: b.y, grounded: true });
}
