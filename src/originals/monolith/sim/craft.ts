// Crafting system: which recipes are known, what they need nearby, and the ovens.
import { item, type ItemId } from "../data/items";
import { RECIPES, type Bench, type Recipe } from "../data/recipes";
import { hypot } from "../world/noise";
import { affords, count, give, learn, make, pay, put, spill, take } from "./bag";
import { pumped } from "./power";
import { vowed } from "./story";
import { emit, train, type Built, type Hero, type World } from "./state";

export const BENCH_NAME: Record<Bench, string> = { hand: "À la main", bench: "Établi", forge: "Forge", cauldron: "Marmite" };
export function near(w: World, x: number, z: number, role: string, reach = 7) {
  for (const p of w.pieces.values()) if (p.piece === role && hypot(p.x - x, p.z - z) < reach) return p;
  return null;
}
const free = (w: World) => w.rules.mode === "creative";
/** Recipes appear once one of their ingredients has been held. */
export const recipesFor = (w: World) => RECIPES.filter((r) => (!r.unlock || w.unlocks.has(r.unlock)) && (free(w) || (Object.keys(r.cost) as ItemId[]).some((id) => w.known.has(id))));
export function whyNot(w: World, h: Hero, r: Recipe): string | null {
  if (free(w)) return null;
  if (r.at !== "hand" && !near(w, h.x, h.z, r.at)) return BENCH_NAME[r.at];
  if (r.at === "cauldron" && !(near(w, h.x, h.z, "cauldron")!.fuel > 0)) return "Marmite froide";
  return affords(h.bag, r.cost) ? null : "Il manque de quoi";
}
export function craft(w: World, h: Hero, r: Recipe): boolean {
  const why = whyNot(w, h, r);
  if (why) return emit(w, "nope", h, h.id, 1, why), false;
  if (!free(w)) pay(h.bag, r.cost);
  give(w, h, r.out, r.count, h, true);
  if (r.out === "flask") h.bag.forEach((s) => s?.id === "flask" && (s.wear ??= 0));
  emit(w, "craft", h, h.id, r.count, r.out);
  if (r.at === "cauldron") train(w, h, "cook", 14);
  return true;
}
/** At a bench every worn thing is made good at once. */
export function mendAll(w: World, h: Hero): number {
  let n = 0;
  for (const s of [...h.bag, ...Object.values(h.gear)]) {
    const most = s && item(s.id).wear;
    if (s && most && s.wear! < most) {
      s.wear = most;
      n++;
    }
  }
  if (n) emit(w, "repair", h, h.id, n);
  return n;
}

const HEARTH = 4;
/** Something to cook, to melt or to burn, straight from the hand. */
export function feed(w: World, h: Hero, p: Built, id: ItemId): boolean {
  const d = item(id), full = p.piece === "furnace" ? 360 : 480;
  if (d.fuel && ["fire", "furnace", "cauldron", "forge", "generator"].includes(p.piece) && p.fuel < full - 20) {
    if (!take(h.bag, id, 1)) return false;
    if (p.fuel <= 0) emit(w, "ignite", p, h.id);
    p.fuel = Math.min(full, p.fuel + d.fuel);
    return true;
  }
  const job = p.piece === "fire" ? d.cooks : p.piece === "furnace" ? d.smelts : undefined;
  if (job && p.work.length < (p.piece === "fire" ? HEARTH : 12)) {
    if (!take(h.bag, id, 1)) return false;
    p.work.push({ id, t: 0 });
    if (p.piece === "fire") train(w, h, "cook", 3);
    return true;
  }
  return false;
}
/** Everything useful the hero carries, best first: one press fills a fire. */
export function feedable(h: Hero, p: Built): ItemId | null {
  const has = (id: ItemId) => count(h.bag, id) > 0;
  if (p.fuel <= 30) for (const id of ["wood", "resin", "peat", "coal", "cinder"] as ItemId[]) if (has(id)) return id;
  if (p.piece === "fire" && p.work.length < HEARTH) for (const id of ["meat", "fish"] as ItemId[]) if (has(id)) return id;
  if (p.piece === "furnace" && p.work.length < 12) for (const id of ["slag", "verdigris", "scrap"] as ItemId[]) if (has(id)) return id;
  if (p.fuel < 300) for (const id of ["wood", "peat", "coal"] as ItemId[]) if (has(id)) return id;
  return null;
}
/** Fires, ovens, crops and barrels go on by themselves. */
export function tickWorks(w: World, dt: number, wet: (p: Built) => boolean, growth: number) {
  for (const p of w.pieces.values()) {
    if (p.piece === "fire" || p.piece === "furnace" || p.piece === "cauldron" || p.piece === "forge") {
      if (p.fuel <= 0) continue;
      p.fuel -= dt * (p.piece === "furnace" ? (p.work.length ? 1.2 : 0.05) : p.piece === "fire" ? 0.75 : 0.5);
      if (p.piece !== "furnace" && !p.dry && wet(p)) p.fuel -= dt * 6;
      if (p.fuel <= 0) {
        p.fuel = 0;
        continue;
      }
      if (p.piece === "fire") for (let i = p.work.length - 1; i >= 0; i--) {
        const job = p.work[i], c = item(job.id).cooks!;
        job.t += dt;
        if (job.t >= c.time) {
          p.work.splice(i, 1);
          emit(w, "cooked", p, -1, 1, c.into);
          spill(w, make(c.into as ItemId), p.x, p.y + 0.7, p.z, -1, 0.7);
          learn(w, c.into as ItemId);
        }
      }
      else if (p.work.length) {
        const job = p.work[0], c = item(job.id).smelts!;
        job.t += dt * (vowed(w, "forge", "we") ? 1.35 : 1) * (vowed(w, "forge", "wake") ? 1.2 : 1);
        if (job.t >= c.time) {
          p.work.shift();
          emit(w, "smelted", p, -1, 1, c.into);
          spill(w, make(c.into as ItemId), p.x + Math.sin(p.yaw) * 1.1, p.y + 0.8, p.z + Math.cos(p.yaw) * 1.1, -1, 0.3);
          // Every third load leaves some coal behind.
          if (++p.level % 3 === 0) spill(w, make("coal"), p.x + Math.sin(p.yaw) * 1.1, p.y + 0.8, p.z + Math.cos(p.yaw) * 1.1, -1, 0.3);
        }
      }
    } else if (p.piece === "planter" && p.crop && p.level < 1) p.level = Math.min(1, p.level + (dt * growth * (wet(p) || pumped(w, p) ? 1.6 : 1)) / 900);
    else if (p.piece === "collector" && wet(p) && p.level < 24) p.level = Math.min(24, p.level + dt * 0.12);
  }
}
export const moveAll = (from: Pick<Built, "store">, h: Hero) => {
  from.store?.forEach((s, i) => {
    if (s) {
      const left = put(h.bag, s, true);
      from.store![i] = left ? { ...s, n: left } : null;
    }
  });
};
