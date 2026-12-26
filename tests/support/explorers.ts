// Explorers played by the computer, through the same controls as people.
import { NODES } from "../../src/originals/monolith/data/nodes";
import type { ItemId } from "../../src/originals/monolith/data/items";
import { MODES, type ModeId } from "../../src/originals/monolith/data/rules";
import { count } from "../../src/originals/monolith/sim/bag";
import { Game } from "../../src/originals/monolith/sim/game";
import { growthNear } from "../../src/originals/monolith/sim/nature";
import { idle, type Hero, type Intent, type World } from "../../src/originals/monolith/sim/state";
import { most } from "../../src/originals/monolith/sim/survival";
import { HALLS, type Region } from "../../src/originals/monolith/world/land";
import { toast } from "../../src/originals/monolith/ui/text";

export const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export const look = (name: string) => ({ name, suit: 0, skin: 0, hair: 0, tint: 0 });
export function begin(seed: number, players = 1, mode: ModeId = "normal") {
  const g = Game.create("Essai", seed, { ...MODES[mode].rules }), heroes = ["Ada", "Sol"].slice(0, players).map((n, i) => g.join(i, look(n)));
  run(g, 0.5, () => {});
  return { g, w: g.world, heroes };
}
export const far = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);
export const stand = (w: World, h: Hero, x: number, z: number, yaw = 0) => {
  const y = w.space.floorAt(x, z, w.land.soil(x, z) + 3).y;
  Object.assign(h, { x, z, y, airFrom: y, yaw, eyeYaw: yaw, vx: 0, vy: 0, vz: 0 });
};
/** Flat, dry, open ground in a hall. */
export function clearing(w: World, region: Region) {
  // The sea only leaves beaches, far out.
  const H = HALLS[region], sea = region === 4;
  for (let i = 0; i < 6000; i++) {
    const a = i * 0.7, d = sea ? 280 + (i % 50) : 80 + (i % 110), x = H.x + Math.sin(a) * d, z = H.z + Math.cos(a) * d;
    const flat = [[0, 0], [8, 0], [-8, 0], [0, 8], [0, 14]].every(([p, q]) => w.land.slope(x + p, z + q) < (sea ? 0.2 : 0.12) && w.land.soil(x + p, z + q) > H.water + (sea ? 0.5 : 2) && w.space.floorAt(x + p, z + q, 999).y < w.land.soil(x + p, z + q) + 0.1);
    if (flat) return { x, z };
  }
  throw new Error(`pas de clairière dans la halle ${region}`);
}
/** Plays for some seconds, or until one of the players answers true. Returns what was heard. */
export function run(g: Game, seconds: number, plan: (h: Hero, i: Intent, t: number) => void | boolean) {
  const heard: string[] = [];
  for (let k = 0; k < Math.round(seconds * 60); k++) {
    let stop = false;
    const wishes = [idle(), idle()];
    for (const h of g.world.heroes) if (h.here && plan(h, wishes[h.id], k / 60) === true) stop = true;
    if (stop) break;
    g.step(wishes);
    for (const e of g.drain()) {
      toast(g.world, e); // Whatever happens, the interface must be able to say it.
      heard.push(e.cue);
    }
    for (const h of g.world.heroes) if (![h.x, h.y, h.z, h.health, h.stamina].every(Number.isFinite)) throw new Error(`NaN pour ${h.look.name}`);
  }
  return heard;
}
export function aimAt(h: Hero, i: Intent, x: number, y: number, z: number) {
  const dx = x - h.x, dz = z - h.z;
  i.turn = wrap(Math.atan2(dx, dz) - h.eyeYaw);
  i.tilt = Math.atan2(y - h.y - 1.6, Math.hypot(dx, dz)) - h.eyePitch;
}
interface Way {
  x: number;
  z: number;
  steps: { x: number; z: number }[] | null;
  at: number;
  born: number;
  /** Where the walker was a moment ago, and how long it still goes round something. */
  was: { x: number; z: number };
  round: number;
}
const ways = new WeakMap<Hero, Way>();
/** Straight ahead, going round and jumping when something is in the way. */
export function goTo(h: Hero, w: World, i: Intent, x: number, z: number, near = 1, sprint = false): boolean {
  const dx = x - h.x, dz = z - h.z;
  if (Math.hypot(dx, dz) < near) return true;
  let s = ways.get(h);
  if (!s) ways.set(h, (s = { x, z, steps: null, at: 0, born: -9999, was: { x: h.x, z: h.z }, round: 0 }));
  if (w.tick % 45 === 0) {
    if (Math.hypot(h.x - s.was.x, h.z - s.was.z) < 0.9) s.round = 70;
    s.was = { x: h.x, z: h.z };
  }
  let a = Math.atan2(dx, dz);
  if (s.round > 0) {
    a += ((w.tick >> 8) % 2 ? 1 : -1) * 1.2;
    i.jump = --s.round % 20 === 0;
  }
  const o = wrap(a - h.eyeYaw);
  i.turn = Math.max(-0.12, Math.min(0.12, o));
  i.my = Math.cos(o);
  i.mx = -Math.sin(o);
  i.run = sprint && h.stamina > 20;
  return false;
}
/** Dijkstra on a grid of one metre around the walker. */
function path(w: World, h: Hero, x: number, z: number, near: number) {
  const R = Math.min(110, Math.ceil(Math.hypot(x - h.x, z - h.z)) + 34), n = R * 2 + 1, px = (i: number) => Math.floor(h.x) + i - R + 0.5, pz = (j: number) => Math.floor(h.z) + j - R + 0.5;
  const known = new Map<number, number>(), cost = (i: number, j: number) => {
    const k = j * n + i;
    let c = known.get(k);
    if (c !== undefined) return c;
    const X = px(i), Z = pz(j), y = w.land.soil(X, Z), f = Math.max(y, w.space.floorAt(X, Z, y + 0.65, 0.42).y), wet = w.land.waterAt(Z) - y;
    c = 1 + (wet > 1.1 ? 5 : wet > 0.3 ? 1 : 0);
    if (w.space.ceilingAt(X, Z, f + 0.5) < f + 1.8 || !w.space.clear(X - 0.45, f + 0.8, Z, X + 0.45, f + 0.8, Z) || !w.space.clear(X, f + 0.8, Z - 0.45, X, f + 0.8, Z + 0.45)) c = 99;
    known.set(k, c);
    return c;
  };
  const start = R * n + R, gi = Math.floor(x) - Math.floor(h.x) + R, gj = Math.floor(z) - Math.floor(h.z) + R, best = new Map([[start, 0]]), from = new Map<number, number>(), done = new Set<number>();
  // Buckets of a quarter of a metre are precise enough, and need no heap.
  const buckets: number[][] = [[start]];
  for (let b = 0; b < buckets.length && done.size < 26000; b++) for (const k of buckets[b] ?? []) {
    if (done.has(k)) continue;
    done.add(k);
    const i = k % n, j = Math.floor(k / n);
    if (Math.hypot(i - gi, j - gj) <= Math.max(0.8, near)) {
      const out: { x: number; z: number }[] = [];
      for (let q = k; q !== start; q = from.get(q)!) out.push({ x: px(q % n), z: pz(Math.floor(q / n)) });
      return out.reverse();
    }
    const y = w.land.soil(px(i), pz(j));
    for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const p = i + a, q = j + c, long = Math.hypot(a, c);
      if (p < 0 || q < 0 || p >= n || q >= n || cost(p, q) >= 99 || (a && c && (cost(p, j) >= 99 || cost(i, q) >= 99))) continue;
      const up = Math.abs(w.land.soil(px(p), pz(q)) - y) / long, total = best.get(k)! + long * (cost(p, q) + up), m = q * n + p;
      if (up > 1.1 || total >= (best.get(m) ?? Infinity)) continue;
      best.set(m, total);
      from.set(m, k);
      (buckets[Math.max(b + 1, Math.floor(total * 4))] ??= []).push(m);
    }
  }
  return null;
}
/** Like goTo, but knows the way. "no": there is none. */
export function travel(h: Hero, w: World, i: Intent, x: number, z: number, near = 1, sprint = false): boolean | "no" {
  const d = Math.hypot(x - h.x, z - h.z);
  if (d < near) return true;
  let t = ways.get(h);
  if (!t || Math.hypot(t.x - x, t.z - z) > 1 || w.tick - t.born > 900) {
    const k = d > 80 ? 70 / d : 1;
    t = { x, z, steps: path(w, h, h.x + (x - h.x) * k, h.z + (z - h.z) * k, k < 1 ? 12 : near * 0.8), at: 0, born: w.tick, was: { x: h.x, z: h.z }, round: 0 };
    ways.set(h, t);
  }
  if (!t.steps) return "no";
  while (t.at < t.steps.length - 1 && Math.hypot(t.steps[t.at].x - h.x, t.steps[t.at].z - h.z) < 0.7) t.at++;
  const p = t.steps[t.at];
  if (!p || (t.at === t.steps.length - 1 && Math.hypot(p.x - h.x, p.z - h.z) < 0.7)) {
    t.born = -9999;
    goTo(h, w, i, x, z, near);
  } else goTo(h, w, i, p.x, p.z, 0.2, sprint);
  return false;
}
/** Finds, reaches and works whatever gives `id`, until the bag holds `n` of it. */
export function gatherer(id: ItemId, n: number, how: "hand" | "chop" | "mine", bad = new Set<number>()) {
  let goal: { id: number; x: number; y: number; z: number; kind: keyof typeof NODES; scale: number } | null = null, since = 0;
  return (h: Hero, w: World, i: Intent): boolean => {
    if (count(h.bag, id) >= n) return true;
    if (h.state !== "up") return false;
    const drop = w.drops.find((d) => Math.hypot(d.x - h.x, d.z - h.z) < 12 && Math.abs(d.y - h.y) < 3);
    if (drop) return goTo(h, w, i, drop.x, drop.z, 0.3), false;
    if (goal && w.marks.get(goal.id)?.health === 0) goal = null;
    if (goal && w.tick - since > 1500) {
      bad.add(goal.id);
      goal = null;
    }
    if (!goal) {
      let best = 1e9;
      for (let r = 30; r < 170 && !goal; r += 45) growthNear(w, h.x, h.z, r, (g, d) => {
        const k = NODES[g.kind];
        if (k.tool !== how || (k.tier ?? 1) > 1 || !k.drops.some(([o]) => o === id) || bad.has(g.id) || d >= best) return;
        best = d;
        goal = g as never;
      });
      since = w.tick;
      if (!goal) throw new Error(`Rien ne donne ${id} dans les parages`);
    }
    if (how !== "hand") h.held = Math.max(0, h.bag.findIndex((s) => s?.id === (how === "chop" ? "axe" : "pick")));
    const g = goal!, near = travel(h, w, i, g.x, g.z, how === "hand" ? 1.5 : NODES[g.kind].radius * g.scale + 1.2);
    if (near === "no") {
      bad.add(g.id);
      goal = null;
    } else if (near) {
      aimAt(h, i, g.x, how === "hand" ? g.y + 0.4 : h.y + 1, g.z);
      if (how === "hand") i.use = w.tick % 24 < 12;
      else i.light = !h.act && h.stamina > 18;
    }
    return false;
  };
}
/** A careful fighter against the Iron Stag: reads the blows, rolls, uses the columns, helps the other up. */
export function duel(h: Hero, w: World, i: Intent) {
  const s = w.stag, mates = w.heroes.filter((o) => o.here), mate = mates.find((o) => o !== h && o.state === "down"), dx = s.x - h.x, dz = s.z - h.z, d = Math.hypot(dx, dz), front = Math.abs(wrap(Math.atan2(-dx, -dz) - s.yaw));
  if (h.state !== "up") return;
  if (mate && s.mood !== "charge") {
    if (goTo(h, w, i, mate.x, mate.z, 1.6, true)) {
      aimAt(h, i, mate.x, mate.y + 0.5, mate.z);
      i.use = true;
    }
    return;
  }
  aimAt(h, i, s.x, h.y + 1.2, s.z);
  const { mood, t } = s, mark = s.marks[0], danger =
    (mood === "swipe" && t > 0.62 && t < 0.8 && d < 6.5 && front < 1.7) || (mood === "stomp" && t > 0.8 && t < 1 && d < 5) || (mood === "kick" && t > 0.36 && t < 0.52 && d < 5.4) ||
    (mood === "leap" && mark && t > 1.2 && t < 1.45 && Math.hypot(mark.x - h.x, mark.z - h.z) < 5.5) || (mood === "charge" && t > 1.15 && d < 7 && front < 0.5) ||
    (mood === "bolts" && s.marks.some((m) => Math.hypot(m.x - h.x, m.z - h.z) < 2.4 && m.t > 0.75 && m.t < 1.05)) ||
    s.waves.some((v) => {
      const q = Math.hypot(v.x - h.x, v.z - h.z);
      if (v.kind === "ring") return Math.abs(q - v.t * v.dx) < 1.4 && q > v.t * v.dx;
      const along = (h.x - v.x) * v.dx + (h.z - v.z) * v.dz - v.t * 13;
      return Math.abs((h.x - v.x) * v.dz - (h.z - v.z) * v.dx) < 1.3 && along > 0 && along < 3;
    });
  if (danger && h.grounded && h.act?.kind !== "roll") {
    i.mx = h.id ? 1 : -1;
    i.dodge = true;
  } else if (mood === "charge" && t < 1.15 && s.foe === h.id) {
    const col = w.land.kit.fixtures.filter((f) => f.kind === "column" && s.columns[f.rank]).sort((p, q) => Math.hypot(p.x - h.x, p.z - h.z) - Math.hypot(q.x - h.x, q.z - h.z))[0], k = col ? Math.atan2(col.x - s.x, col.z - s.z) : 0;
    if (col) goTo(h, w, i, col.x + Math.sin(k) * 2.4, col.z + Math.cos(k) * 2.4, 0.4, true);
  } else if (h.health < most(h).health * 0.35 && mood !== "stunned") {
    if (d < 12) {
      i.my = -1;
      i.run = h.stamina > 20;
    }
  } else if (d > 3.2) {
    i.my = 1;
    i.run = d > 7 && h.stamina > 35;
  } else if (!h.act && h.stamina > (mood === "stunned" ? 8 : 28) && ["prowl", "stunned", "bolts", "roots"].includes(mood)) i.light = true;
}
