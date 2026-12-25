// Resources: cutting, mining, gathering, falling trunks and what lies about.
import { NODES } from "../data/nodes";
import { SEASON_DAYS } from "../data/climate";
import { type Growth, TILE } from "../world/land";
import { cos, exp, floor, hypot, max, min, sin } from "../world/noise";
import { put, spill, give, make, learn } from "./bag";
import { CREATURES } from "../data/creatures";
import { vowed } from "./story";
import { emit, train, type Beast, type Hero, type World } from "./state";

export const healthOf = (w: World, g: Growth) => w.marks.get(g.id)?.health ?? NODES[g.kind].health * (NODES[g.kind].tree ? g.scale : 1);
export const standing = (w: World, g: Growth) => healthOf(w, g) > 0;
export function growthNear(w: World, x: number, z: number, r: number, visit: (g: Growth, d: number) => void) {
  for (let i = floor((x - r) / TILE); i <= floor((x + r) / TILE); i++) for (let j = floor((z - r) / TILE); j <= floor((z + r) / TILE); j++) for (const g of w.land.tile(i, j).growth) {
    const d = hypot(g.x - x, g.z - z);
    if (d < r && standing(w, g)) visit(g, d);
  }
}
function exhaust(w: World, g: Growth) {
  const { back } = NODES[g.kind];
  w.marks.set(g.id, { health: 0, back: back ? w.day + back * (0.85 + 0.3 * w.dice.roll()) * (vowed(w, "garden", "tree") ? 0.5 : 1) : Infinity });
  if (g.solid) g.solid.off = true;
  w.revision++;
}
function yields(w: World, g: Growth, at: { x: number; y: number; z: number }, spread: number, luck = 1) {
  for (const [id, lo, hi] of NODES[g.kind].drops) {
    let n = floor((lo + w.dice.roll() * (hi - lo + 1)) * w.rules.yield * luck);
    while (n > 0) {
      const k = min(n, 4), a = w.dice.roll() * spread;
      spill(w, { ...make(id), n: k }, at.x + sin(g.yaw) * a, at.y + 0.8, at.z + cos(g.yaw) * a);
      n -= k;
    }
  }
}
/** One stroke on a trunk or a rock. Returns false when the tool is not up to it. */
export function strike(w: World, h: Hero, g: Growth, tool: "chop" | "mine", tier: number, power: number, at: { x: number; y: number; z: number }) {
  const d = NODES[g.kind];
  if (d.tool !== tool || tier < d.tier) {
    emit(w, "dull", at, h.id, 1, d.tool === tool ? "Outil trop faible" : undefined);
    return false;
  }
  const skill = tool === "chop" ? "chop" : "mine", left = healthOf(w, g) - power * (1 + h.skills[skill] / 9000);
  emit(w, tool, at, h.id, d.tree ? 1 : 0.8, g.kind);
  train(w, h, skill, 4);
  if (left > 0) {
    w.marks.set(g.id, { health: left, back: w.day + 0.5 });
    return true;
  }
  exhaust(w, g);
  if (d.tree) {
    h.stats.felled++;
    w.falling.push({ growth: g, t: 0, yaw: Math.atan2(g.x - h.x, g.z - h.z), by: h.id });
    emit(w, "crack", g, h.id, g.scale);
  } else {
    h.stats.mined++;
    yields(w, g, g, 0.8);
    emit(w, "break", g, h.id, 1);
  }
  return true;
}
/** Picked by hand, straight into the bag. */
export function gather(w: World, h: Hero, g: Growth) {
  exhaust(w, g);
  for (const [id, lo, hi] of NODES[g.kind].drops) {
    const n = floor((lo + w.dice.roll() * (hi - lo + 1)) * w.rules.yield);
    if (n) give(w, h, id, n, g);
  }
  emit(w, "gather", g, h.id, 1, g.kind);
}
export const FALL = 1.9;
/** How far a trunk has tipped, 0 upright .. 1 on the ground. */
export const tipped = (t: number) => min(1, (exp(min(t, FALL) * 2.1) - 1) / (exp(FALL * 2.1) - 1));
export function tickNature(w: World, dt: number, hurt: (b: Beast, damage: number, by: number) => void) {
  for (let i = w.falling.length - 1; i >= 0; i--) {
    const f = w.falling[i], before = f.t;
    f.t += dt;
    if (before < FALL && f.t >= FALL) {
      // The trunk comes down on whatever stands there.
      const tall = NODES[f.growth.kind].tall * f.growth.scale, { x, z, y } = f.growth;
      emit(w, "crash", { x: x + sin(f.yaw) * tall * 0.5, y, z: z + cos(f.yaw) * tall * 0.5 }, f.by, f.growth.scale);
      for (const b of w.beasts) {
        const lx = b.x - x, lz = b.z - z, along = lx * sin(f.yaw) + lz * cos(f.yaw), side = Math.abs(lx * cos(f.yaw) - lz * sin(f.yaw));
        if (along > 0 && along < tall && side < 1.2 && b.y - y < 3 && !CREATURES[b.kind].flies) hurt(b, 60, f.by);
      }
      yields(w, { ...f.growth, yaw: f.yaw }, f.growth, tall * 0.7);
    }
    if (f.t > FALL + 0.6) w.falling.splice(i, 1);
  }
  // What was taken grows back, but never under somebody's nose.
  if (w.tick % 300 === 0) for (const [id, m] of w.marks) if (m.back <= w.day) {
    const g = growthOf(w, id);
    if (g && (w.heroes.some((h) => h.here && hypot(h.x - g.x, h.z - g.z) < 26) || [...w.pieces.values()].some((p) => hypot(p.x - g.x, p.z - g.z) < 5))) continue;
    w.marks.delete(id);
    if (g?.solid) g.solid.off = false;
    w.revision++;
  }
  // Things on the ground settle, then hop into the bag of whoever walks by.
  for (let i = w.drops.length - 1; i >= 0; i--) {
    const d = w.drops[i];
    d.t += dt;
    const water = w.land.waterAt(d.z);
    if (d.vy || d.t < 0.1) {
      d.vy -= 15 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      const floorY = max(w.space.floorAt(d.x, d.z, d.y + 0.4).y, water - 0.1);
      if (d.y <= floorY) {
        d.y = floorY;
        d.vy = d.vy < -2.5 ? -d.vy * 0.25 : 0;
        d.vx *= 0.4;
        d.vz *= 0.4;
      }
    } else if ((w.tick + d.id) % 40 === 0 && w.space.floorAt(d.x, d.z, d.y + 0.3).y < d.y - 0.1) d.vy = -0.01;
    if (d.t > 0.45) for (const h of w.heroes) {
      if (!h.here || h.state === "dead" || h.state === "down" || (d.by === h.id && d.t < 4)) continue;
      const dx = h.x - d.x, dz = h.z - d.z, q = hypot(dx, dz), dy = h.y + 0.6 - d.y;
      if (q > 2 || Math.abs(dy) > 2.2) continue;
      const copy = h.bag.map((s) => s && { ...s });
      if (put(copy, d.stack, true) === d.stack.n) continue;
      d.x += (dx / (q || 1)) * min(q, 9 * dt);
      d.z += (dz / (q || 1)) * min(q, 9 * dt);
      d.y += dy * min(1, 9 * dt);
      if (q < 0.7) {
        const left = put(h.bag, d.stack, true);
        learn(w, d.stack.id);
        emit(w, "pick", h, h.id, d.stack.n - left, d.stack.id);
        if (left) d.stack.n = left;
        else w.drops.splice(i, 1);
        break;
      }
    }
    if (d.t > 2400 && !d.stack.wear) w.drops.splice(w.drops.indexOf(d), 1);
  }
}
export function growthOf(w: World, id: number): Growth | null {
  const key = floor(id / 2048), i = floor(key / 256) - 64, j = (key % 256) - 64;
  return w.land.ready(i, j) ? (w.land.tile(i, j).growth.find((g) => g.id === id) ?? null) : null;
}
export const seasonOf = (day: number) => floor(day / SEASON_DAYS) % 4;
/** How far into its season the world is, 0..1. */
export const seasonShare = (day: number) => (day / SEASON_DAYS) % 1;
export const inWater = (w: World, x: number, z: number) => w.land.waterAt(z) - w.land.soil(x, z);
