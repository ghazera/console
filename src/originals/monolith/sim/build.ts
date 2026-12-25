// Building system and structural integrity. Every piece leans on what it
// touches; support runs from the ground up and fades with distance.
import type { ItemId } from "../data/items";
import { piece, PIECES, STRENGTH, type Piece, type PieceId } from "../data/pieces";
import type { Cost } from "../data/recipes";
import { abs, cos, hypot, max, min, PI, sin, sqrt } from "../world/noise";
import { box, Space, type Solid } from "../world/space";
import { affords, count, empty, give, make, pay, spill } from "./bag";
import { NODES } from "../data/nodes";
import { near as station } from "./craft";
import { growthNear } from "./nature";
import { running } from "./power";
import { vowed } from "./story";
import { molten } from "../world/land";
import { airAt, CHEST, emit, train, type Built, type Ghost, type Hero, type World } from "./state";

export const TURNS = 16;
const REACH = 7.5;
export const turned = (yaw: number, x: number, z: number) => ({ x: x * cos(yaw) + z * sin(yaw), z: -x * sin(yaw) + z * cos(yaw) });
export const solidsOf = (id: PieceId, x: number, y: number, z: number, yaw: number, tag: number): Solid[] =>
  piece(id).parts.map((p) => {
    const o = turned(yaw, p.x ?? 0, p.z ?? 0);
    return box(x + o.x, y + (p.y ?? 0), z + o.z, p.w, p.h, p.d, yaw, p.rise ?? 0, tag);
  });
/** The closed leaf of a door. */
const leaf = (p: { x: number; y: number; z: number; yaw: number }, tag: number) => box(p.x, p.y, p.z, 1.44, 2, 0.12, p.yaw, 0, tag);
const spots = (id: PieceId, x: number, y: number, z: number, yaw: number) => piece(id).snaps.map(([a, b, c]) => {
  const o = turned(yaw, a, c);
  return [x + o.x, y + b, z + o.z] as const;
});
export const byTag = (w: World, tag: number) => w.pieces.get(tag) ?? null;

/** Where the hammer would put its piece, and whether it may. */
export function aim(w: World, h: Hero, free: boolean): Ghost {
  const id = h.build.piece, def = piece(id), cp = cos(h.eyePitch), dx = sin(h.eyeYaw) * cp, dy = sin(h.eyePitch), dz = cos(h.eyeYaw) * cp;
  // From over the shoulder, like the camera, but measured from the hero.
  const ox = h.x, oy = h.y + 1.6, oz = h.z, hit = w.space.ray(ox, oy, oz, dx, dy, dz, REACH);
  const t = hit ? hit.t : 4.6;
  let x = ox + dx * t, y = oy + dy * t, z = oz + dz * t;
  const pointed = hit?.solid && hit.solid.tag > 0 ? hit.solid.tag : -1;
  let yaw = (h.build.turn / TURNS) * PI * 2;
  const upright = !def.loose && def.parts.length > 0 && !["floor", "grate", "slab", "roof", "glassroof", "stairs", "stonestairs"].includes(id);
  if (!hit) y = max(w.land.soil(x, z), y);
  else if (hit.solid && hit.ny === 0 && !def.loose) {
    x += hit.nx * 0.1;
    z += hit.nz * 0.1;
  }
  if (def.loose) {
    const f = w.space.floorAt(x, z, y + 0.6);
    y = f.y;
  } else if (id === "slab" && !(hit?.solid && hit.solid.tag > 0)) y += 0.35;
  else if (!upright && hit && !hit.solid) y += 0.14;
  if (!def.loose && !free && def.snaps.length) {
    // The closest pair of snap points wins; the hero's own turn is tried first, then the quarter turns.
    let best = 1.25, found: { x: number; y: number; z: number; yaw: number } | null = null;
    for (const p of w.pieces.values()) {
      if (hypot(p.x - x, p.z - z) > 4.6 || abs(p.y - y) > 5 || !piece(p.piece).snaps.length) continue;
      const theirs = spots(p.piece, p.x, p.y, p.z, p.yaw), base = p.yaw, step = Math.round((yaw - base) / (PI / 2)) * (PI / 2), turn = base + step;
      for (const mine of spots(id, x, y, z, turn)) for (const o of theirs) {
        const d = hypot(mine[0] - o[0], (mine[1] - o[1]) * 0.9, mine[2] - o[2]);
        if (d < best - 0.001) {
          best = d;
          found = { x: x + o[0] - mine[0], y: y + o[1] - mine[1], z: z + o[2] - mine[2], yaw: turn };
        }
      }
    }
    if (found) ({ x, y, z, yaw } = found);
  }
  const ghost: Ghost = { piece: id, x, y, z, yaw, why: null, support: 0, aim: pointed };
  ghost.why = refuse(w, h, ghost, def);
  return ghost;
}
function refuse(w: World, h: Hero, g: Ghost, def: Piece): string | null {
  if (w.rules.mode !== "creative" && !affords(h.bag, def.cost)) return "Il manque de quoi";
  if (def.bench && w.rules.mode !== "creative" && !station(w, g.x, g.z, "bench", 22)) return "Établi trop loin";
  if (molten(g.z) && w.land.waterAt(g.z) - g.y > 0.3) return "Trop chaud";
  if (w.land.sites.some((s) => ["nave", "maw", "crucible", "throne"].includes(s.id) && hypot(s.x - g.x, s.z - g.z) < s.r - 4)) return "Pas ici";
  for (const p of w.pieces.values()) if (p.piece === g.piece && hypot(p.x - g.x, p.y - g.y, p.z - g.z) < 0.12 && abs(sin((p.yaw - g.yaw) / (def.snaps.length === 4 && def.parts[0]?.d === 2 ? 4 : 1))) < 0.1) return "Déjà là";
  const mine = solidsOf(g.piece, g.x, g.y, g.z, g.yaw, 0);
  for (const b of [...w.heroes.filter((o) => o.here), ...w.beasts]) for (const s of mine) {
    const top = Space.top(s, b.x, b.z, b.radius * 0.6);
    if (top > b.y + 0.35 && top - (s.y1 - s.y0) < b.y + b.height * 0.9) return "Quelqu’un gêne";
  }
  if (def.loose) {
    // Furniture may touch the floor, not sink into things.
    for (const s of mine) {
      let clash = false;
      w.space.near(g.x, g.z, 1.6, (o) => {
        if (!clash && o.y1 + Math.max(0, o.rise) > g.y + 0.2 && o.y0 < s.y1 - 0.15 && overlaps(s, o, -0.1)) clash = true;
      });
      if (clash) return "Trop serré";
    }
  }
  const support = supportFor(w, g);
  g.support = support.value / STRENGTH[def.matter].most;
  return support.value < STRENGTH[def.matter].least ? "Rien pour tenir" : null;
}
/** Two upright boxes, seen from above, grown by `more`. */
function overlaps(a: Solid, b: Solid, more: number) {
  if (a.round || b.round) {
    const [r, o] = a.round ? [a, b] : [b, a], dx = r.x - o.x, dz = r.z - o.z;
    if (o.round) return hypot(dx, dz) < r.hw + o.hw + more;
    const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c;
    return hypot(max(0, abs(lx) - o.hw), max(0, abs(lz) - o.hd)) < r.hw + more;
  }
  const axes = [[a.c, -a.s], [a.s, a.c], [b.c, -b.s], [b.s, b.c]], dx = b.x - a.x, dz = b.z - a.z;
  return axes.every(([x, z]) => abs(dx * x + dz * z) < a.hw * abs(a.c * x - a.s * z) + a.hd * abs(a.s * x + a.c * z) + b.hw * abs(b.c * x - b.s * z) + b.hd * abs(b.s * x + b.c * z) + more);
}
const reach = (s: Solid) => [s.y0 + min(0, s.rise), s.y1 + max(0, s.rise)];
const touch = (a: Solid, b: Solid) => {
  const [a0, a1] = reach(a), [b0, b1] = reach(b);
  return a0 < b1 + 0.09 && b0 < a1 + 0.09 && overlaps(a, b, 0.07);
};
function lean(w: World, solids: Solid[], self: number, x: number, z: number) {
  let grounded = false;
  const near = new Set<number>();
  for (const s of solids) {
    // Corners and middle: does any of them reach the soil?
    for (const [u, v] of [[0, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const lx = u * s.hw * 0.9, lz = v * s.hd * 0.9, px = s.x + lx * s.c + lz * s.s, pz = s.z - lx * s.s + lz * s.c, foot = s.y0 + (s.rise ? s.rise * (v + 1) / 2 : 0);
      if (foot <= w.land.soil(px, pz) + 0.08) grounded = true;
    }
    w.space.near(x, z, 3, (o) => {
      if (o.tag < 0 || o.tag === self || !touch(s, o)) return;
      if (o.tag === 0) grounded = true;
      else near.add(o.tag);
    });
  }
  return { grounded, near: [...near] };
}
function carried(w: World, id: PieceId, at: { x: number; y: number; z: number }, grounded: boolean, near: number[]) {
  const s = STRENGTH[piece(id).matter];
  if (grounded) return s.most;
  let value = 0;
  for (const k of near) {
    const p = w.pieces.get(k);
    if (!p || p.support <= 0 || p.doomed || piece(p.piece).loose) continue;
    const up = max(0, at.y - p.y), side = hypot(at.x - p.x, at.z - p.z), loss = min(0.95, s.up * (up + 0.4) + s.side * side);
    value = max(value, min(s.most, p.support) * (1 - loss));
  }
  return value;
}
function supportFor(w: World, g: Ghost) {
  const solids = solidsOf(g.piece, g.x, g.y, g.z, g.yaw, 0);
  if (!solids.length) return { value: 999, grounded: true, near: [] as number[] };
  const { grounded, near } = lean(w, solids, -9, g.x, g.z);
  // Furniture only wants something under its feet.
  if (piece(g.piece).loose) return { value: grounded || near.length ? 999 : 0, grounded, near };
  return { value: carried(w, g.piece, g, grounded, near), grounded, near };
}
export function erect(w: World, id: PieceId, x: number, y: number, z: number, yaw: number, key = ++w.serial): Built {
  const def = piece(id), solids = solidsOf(id, x, y, z, yaw, key);
  const p: Built = { id: key, piece: id, x, y, z, yaw, health: def.health, support: 0, solids, near: [], grounded: false, born: w.time, open: false, fuel: 0, store: def.role === "chest" ? empty(CHEST) : def.role === "trough" || def.role === "turret" ? empty(8) : null, work: [], dry: false, level: 0, crop: null, doomed: 0 };
  if (def.role === "light" || def.role === "beacon") p.open = true;
  if (def.role === "door") p.solids.push(leaf(p, key));
  const l = lean(w, solids, key, x, z);
  p.near = l.near;
  p.grounded = l.grounded || !solids.length;
  w.pieces.set(key, p);
  p.solids.forEach((s) => w.space.add(s));
  for (const k of p.near) w.pieces.get(k)?.near.push(key);
  w.revision++;
  return p;
}
/** Support flows again through everything connected to these pieces. */
export function settle(w: World, from: number[]) {
  const seen = new Set<number>(), stack = [...from];
  while (stack.length) {
    const p = w.pieces.get(stack.pop()!);
    if (!p || seen.has(p.id)) continue;
    seen.add(p.id);
    stack.push(...p.near);
  }
  const group = [...seen].map((k) => w.pieces.get(k)!);
  for (const p of group) p.support = p.grounded && !p.doomed ? STRENGTH[piece(p.piece).matter].most : 0;
  let queue = group.filter((p) => p.support > 0);
  while (queue.length) {
    const next: Built[] = [];
    for (const p of queue) for (const k of p.near) {
      const o = w.pieces.get(k);
      if (!o || o.grounded || o.doomed) continue;
      const v = carried(w, o.piece, o, false, o.near);
      if (v > o.support + 0.01) {
        o.support = v;
        next.push(o);
      }
    }
    queue = next;
  }
  for (const p of group) {
    const def = piece(p.piece), weak = def.loose ? !p.grounded && !p.near.some((k) => (w.pieces.get(k)?.support ?? 0) > 0) : p.support < STRENGTH[def.matter].least;
    if (def.loose && !p.grounded) p.support = weak ? 0 : STRENGTH[def.matter].most;
    // Falls a moment later, one after the other.
    if (weak && !p.doomed) p.doomed = w.time + 0.25 + w.dice.roll() * 0.5;
  }
}
export function place(w: World, h: Hero): boolean {
  const g = h.build.ghost;
  if (!g) return false;
  if (g.why) return emit(w, "nope", h, h.id, 1, g.why), false;
  const def = piece(g.piece);
  if (w.rules.mode !== "creative") pay(h.bag, def.cost);
  const p = erect(w, g.piece, g.x, g.y, g.z, g.yaw);
  settle(w, [p.id]);
  // Grass and twigs make room; they come back if the piece goes.
  if (p.grounded && def.parts.length) growthNear(w, p.x, p.z, 1.5, (o) => !NODES[o.kind].radius && Math.abs(o.y - p.y) < 1.4 && w.marks.set(o.id, { health: 0, back: w.day + 1 }));
  h.stats.built++;
  train(w, h, "build", 3 + def.parts.length);
  emit(w, "place", p, h.id, def.matter === "stone" ? 1 : 0.6, g.piece);
  return true;
}
const costOf = (id: PieceId) => Object.entries(PIECES[id].cost as Cost) as [ItemId, number][];
export function raze(w: World, p: Built, back: Hero | null) {
  w.pieces.delete(p.id);
  p.solids.forEach((s) => w.space.remove(s));
  for (const k of p.near) {
    const o = w.pieces.get(k);
    if (o) o.near = o.near.filter((n) => n !== p.id);
  }
  // Nothing is lost: what was in it, and what it was made of.
  if (w.rules.mode !== "creative") for (const [id, n] of costOf(p.piece)) {
    if (back) give(w, back, id, n, p, true);
    else spill(w, { ...make(id), n }, p.x, p.y + 0.4, p.z);
  }
  p.store?.forEach((s) => s && spill(w, s, p.x, p.y + 0.6, p.z));
  p.work.forEach((j) => spill(w, make(j.id), p.x, p.y + 0.6, p.z));
  if (p.crop) spill(w, make(p.crop), p.x, p.y + 0.6, p.z);
  w.heroes.forEach((h) => h.at === p.id && (h.at = -1));
  w.revision++;
  settle(w, p.near);
}
export function remove(w: World, h: Hero): boolean {
  const p = w.pieces.get(h.build.ghost?.aim ?? -1);
  if (!p) return false;
  emit(w, "remove", p, h.id, 1, p.piece);
  raze(w, p, h);
  return true;
}
export function repair(w: World, h: Hero, p: Built) {
  const most = piece(p.piece).health;
  if (p.health >= most) return false;
  p.health = most;
  emit(w, "repair", p, h.id);
  return true;
}
export function batter(w: World, p: Built, damage: number, cue = true) {
  p.health -= damage;
  if (cue) emit(w, "crack", p, -1, 0.5);
  if (p.health <= 0) {
    emit(w, "collapse", p, -1, 1, p.piece);
    raze(w, p, null);
  }
}
export function toggle(w: World, p: Built, who: number) {
  p.open = !p.open;
  const door = p.solids[p.solids.length - 1];
  if (piece(p.piece).role === "door") {
    door.off = p.open;
    emit(w, "door", p, who, p.open ? 1 : 0);
  } else emit(w, p.open ? "ignite" : "nope", p, who);
  w.revision++;
}
/** How much a point is shut in: 0 open air .. 1, and whether something is overhead. */
export function shelter(w: World, x: number, y: number, z: number) {
  const { space } = w, wall = (s: Solid) => s.tag < 0;
  const roof = !!space.ray(x, y, z, 0, 1, 0, 24, { soil: false, skip: wall });
  let n = 0;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * PI * 2, up = i % 2 ? 0.12 : 0.75, k = sqrt(1 - up * up);
    if (space.ray(x, y, z, sin(a) * k, up, cos(a) * k, 11, { skip: wall })) n++;
  }
  return { roof, cover: n / 10 };
}
/** Comfort of a place: every different thing counts once. */
export function comfortAt(w: World, x: number, z: number, roof: boolean) {
  const kinds = new Set<PieceId>();
  for (const p of w.pieces.values()) if (piece(p.piece).comfort && hypot(p.x - x, p.z - z) < 9 && (p.piece !== "fire" || p.fuel > 0) && (!piece(p.piece).watts || running(w, p))) kinds.add(p.piece);
  return [...kinds].reduce((n, k) => n + (piece(k).comfort ?? 0), roof ? 1 : 0);
}
export function tickBuild(w: World, dt: number) {
  for (const p of w.pieces.values()) {
    if (p.doomed && w.time > p.doomed) {
      emit(w, "collapse", p, -1, 1, p.piece);
      raze(w, p, null);
      continue;
    }
    if ((w.tick + p.id) % 180) continue;
    // Is it under a roof? Rain eats bare wood, down to half its strength.
    const top = p.y + max(0.5, ...p.solids.map((s) => s.y1 - p.y)) + 0.15;
    p.dry = !!w.space.ray(p.x, top, p.z, 0, 1, 0, 24, { soil: false, skip: (s) => s.tag === p.id || s.tag < 0 }) || w.land.waterAt(p.z) < -90;
    const def = piece(p.piece), air = airAt(w, p.z);
    if (!p.dry && def.matter === "wood" && w.rules.decay && p.health > def.health * 0.5) p.health -= (air.rain * (air.sky === "acid" ? 0.9 : 0.25) + (air.wind > 0.8 ? 0.12 : 0)) * w.rules.decay * (vowed(w, "forge", "wall") ? 0.4 : 1) * 180 * dt;
    if (!p.dry && def.matter === "metal" && air.sky === "acid" && p.health > def.health * 0.6) p.health -= 0.3 * w.rules.decay * 180 * dt;
  }
}
/** The direction a hero would like a piece to face when it is first chosen. */
export const facing = (h: Hero) => ((Math.round((h.eyeYaw / (PI * 2)) * TURNS) % TURNS) + TURNS) % TURNS;
export const costText = (id: PieceId, h: Hero) => costOf(id).map(([k, n]) => ({ id: k, n, has: count(h.bag, k) }));
