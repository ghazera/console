// Inventory system: stacks, belts, chests and what is worn.
import { item, type ItemId, type Slot } from "../data/items";
import type { Cost } from "../data/recipes";
import { cos, min, sin } from "../world/noise";
import { BAG, emit, flair, type Hero, held, type Slots, type Stack, type World } from "./state";

export const empty = (n: number): Slots => Array.from({ length: n }, () => null);
export const make = (id: ItemId, n = 1): Stack => {
  const d = item(id), wear = d.wear ?? (d.drink ? 0 : undefined);
  return wear === undefined ? { id, n } : { id, n, wear };
};
export const count = (slots: Slots, id: ItemId) => slots.reduce((n, s) => n + (s?.id === id ? s.n : 0), 0);
/** Puts what fits; returns how many are left over. Same stacks first, the belt last. */
export function put(slots: Slots, stack: Stack, beltLast = false): number {
  const { stack: most } = item(stack.id);
  let n = stack.n;
  if (stack.wear === undefined) for (const s of slots) if (s && s.id === stack.id && s.n < most && n > 0) {
    const k = min(most - s.n, n);
    s.n += k;
    n -= k;
  }
  const order = slots.map((_, i) => i);
  if (beltLast && !tooly(stack.id)) order.sort((a, b) => Number(a < 8) - Number(b < 8));
  for (const i of order) {
    if (n <= 0) break;
    if (slots[i]) continue;
    const k = min(most, n);
    slots[i] = { ...stack, n: k };
    n -= k;
  }
  return n;
}
/** Things one wants at hand go to the belt. */
const tooly = (id: ItemId) => {
  const d = item(id);
  return !!(d.weapon || d.build || d.bow || d.shield || d.meal || d.cure || d.drink);
};
export function take(slots: Slots, id: ItemId, n: number): boolean {
  if (count(slots, id) < n) return false;
  for (let i = slots.length - 1; i >= 0 && n > 0; i--) {
    const s = slots[i];
    if (s?.id !== id) continue;
    const k = min(s.n, n);
    s.n -= k;
    n -= k;
    if (!s.n) slots[i] = null;
  }
  return true;
}
export const affords = (slots: Slots, cost: Cost) => (Object.entries(cost) as [ItemId, number][]).every(([id, n]) => count(slots, id) >= n);
export function pay(slots: Slots, cost: Cost) {
  for (const [id, n] of Object.entries(cost) as [ItemId, number][]) take(slots, id, n);
}
/** Gives an item to a hero; what does not fit falls at their feet. */
export function give(w: World, h: Hero, id: ItemId, n: number, from: { x: number; y: number; z: number } = h, quiet = false) {
  const left = put(h.bag, make(id, n), true);
  learn(w, id);
  if (!quiet) emit(w, "pick", h, h.id, n - left, id);
  if (left) spill(w, { ...make(id), n: left }, from.x, from.y + 0.6, from.z);
}
export function learn(w: World, id: ItemId) {
  if (w.known.has(id)) return;
  w.known.add(id);
  emit(w, "learn", { x: 0, z: 0 }, -1, 1, id);
}
export function spill(w: World, stack: Stack, x: number, y: number, z: number, by = -1, push = 1.6) {
  const a = w.dice.roll() * 6.283;
  w.drops.push({ id: ++w.serial, stack, x, y, z, vx: cos(a) * push * w.dice.roll(), vy: 2.4 + w.dice.roll() * 1.4, vz: sin(a) * push * w.dice.roll(), t: 0, by });
}
/** Wears a tool out; it breaks into nothing, but the bag remembers its place. */
export function wearOut(w: World, h: Hero, amount = 1) {
  const s = held(h);
  if (!s || s.wear === undefined || !item(s.id).wear || w.rules.mode === "creative") return;
  s.wear -= amount * (1 - 0.3 * flair(h, "build"));
  if (s.wear <= 0) {
    h.bag[h.held] = null;
    emit(w, "break", h, h.id, 1, s.id);
  }
}
/** Swaps two places, merging alike stacks. Any of them may be in a chest. */
export function swap(a: Slots, i: number, b: Slots, j: number) {
  const s = a[i], t = b[j];
  if (a === b && i === j) return;
  if (s && t && s.id === t.id && s.wear === undefined) {
    const k = min(item(s.id).stack - t.n, s.n);
    t.n += k;
    s.n -= k;
    if (!s.n) a[i] = null;
    return;
  }
  a[i] = t;
  b[j] = s;
}
export function wear(w: World, h: Hero, i: number) {
  const s = h.bag[i], g = s && item(s.id).gear;
  if (!g) return false;
  h.bag[i] = h.gear[g.slot];
  h.gear[g.slot] = s;
  emit(w, "give", h, h.id, 1, s.id);
  return true;
}
export function strip(w: World, h: Hero, slot: Slot) {
  const s = h.gear[slot];
  if (!s) return;
  const i = h.bag.findIndex((o, k) => !o && k >= 8), at = i < 0 ? h.bag.indexOf(null) : i;
  if (at < 0) return void emit(w, "nope", h, h.id, 1, "Sac plein");
  h.bag[at] = s;
  h.gear[slot] = null;
}
export const armourOf = (h: Hero) => (["body", "head", "back"] as Slot[]).reduce((n, k) => n + (h.gear[k] ? (item(h.gear[k]!.id).gear?.armour ?? 0) : 0), 0);
export const warmOf = (h: Hero) => (["body", "head", "back"] as Slot[]).reduce((n, k) => n + (h.gear[k] ? (item(h.gear[k]!.id).gear?.warm ?? 0) : 0), 0);
export const filterOf = (h: Hero) => 1 - (["body", "head", "back"] as Slot[]).reduce((n, k) => n * (1 - (h.gear[k] ? (item(h.gear[k]!.id).gear?.filter ?? 0) : 0)), 1);
export const coolOf = (h: Hero) => (["body", "head", "back"] as Slot[]).reduce((n, k) => n + (h.gear[k] ? (item(h.gear[k]!.id).gear?.cool ?? 0) : 0), 0);
/** How much longer a breath lasts, and how much faster the arms pull. */
export const airOf = (h: Hero) => (h.gear.head && item(h.gear.head.id).gear?.air) || 1;
export const finsOf = (h: Hero) => (h.gear.body && item(h.gear.body.id).gear?.fins) || 1;
export const lampOn = (h: Hero) => !!h.gear.head && !!item(h.gear.head.id).gear?.lamp;
export const glides = (h: Hero) => !!h.gear.back && !!item(h.gear.back.id).gear?.glide;
/** The shield does not need to be in hand: having one on the belt is enough with a one-handed weapon. */
export const shieldOf = (h: Hero) => {
  const s = held(h);
  if (s && item(s.id).shield) return s;
  if (s && (item(s.id).weapon?.two || item(s.id).bow)) return null;
  return h.bag.slice(0, 8).find((o) => o && item(o.id).shield) ?? null;
};
export function sort(h: Hero) {
  const rest = h.bag.slice(8).filter((s): s is Stack => !!s), packed = empty(BAG - 8), ids = rest.sort((a, b) => (a.id < b.id ? -1 : 1));
  for (const s of ids) put(packed, s);
  packed.forEach((s, i) => (h.bag[i + 8] = s));
}
/** Puts a stack down in front of the hero, for whoever wants it. */
export function toss(w: World, h: Hero, from: Slots, i: number): boolean {
  const s = from[i];
  if (!s) return false;
  if (item(s.id).key) return emit(w, "nope", h, h.id, 1, "Trop précieux"), false;
  from[i] = null;
  const x = h.x + sin(h.yaw) * 0.7, z = h.z + cos(h.yaw) * 0.7;
  w.drops.push({ id: ++w.serial, stack: s, x, y: h.y + 1, z, vx: sin(h.yaw) * 2.4, vy: 1.6, vz: cos(h.yaw) * 2.4, t: 0, by: h.id });
  emit(w, "give", h, h.id, 0.5, s.id);
  return true;
}
/** The other one, when within reach of a hand. */
export const besideOf = (w: World, h: Hero) => w.heroes.find((o) => o !== h && o.here && o.state !== "dead" && Math.hypot(o.x - h.x, o.y - h.y, o.z - h.z) < 4.5) ?? null;
/** Straight into the other one's bag. What does not fit stays. */
export function hand(w: World, h: Hero, i: number): boolean {
  const s = h.bag[i], o = besideOf(w, h);
  if (!s || !o) return false;
  const left = put(o.bag, s, true);
  if (left === s.n) return emit(w, "nope", h, h.id, 1, "Son sac est plein"), false;
  h.bag[i] = left ? { ...s, n: left } : null;
  learn(w, s.id);
  emit(w, "give", h, h.id, 1, s.id);
  emit(w, "pick", o, o.id, s.n - left, s.id);
  return true;
}
/** Half of a stack, into the first free place. */
export function split(h: Hero, i: number): boolean {
  const s = h.bag[i], free = h.bag.findIndex((o, k) => !o && k >= 8), at = free < 0 ? h.bag.indexOf(null) : free;
  if (!s || s.n < 2 || at < 0) return false;
  const k = Math.floor(s.n / 2);
  s.n -= k;
  h.bag[at] = { ...s, n: k };
  return true;
}
/** Moves stacks across. By itself only onto stacks of the same kind; `any` also takes free places. Returns what is left of the first. */
export function moveSame(from: Slots, to: Slots, any = false, skip = 0): number {
  let left = 0;
  from.forEach((s, i) => {
    if (!s || i < skip || item(s.id).key || (!any && !to.some((o) => o?.id === s.id))) return;
    const n = any || s.wear === undefined ? put(to, s) : s.n;
    from[i] = n ? { ...s, n } : null;
    if (!i) left = n;
  });
  return left;
}
