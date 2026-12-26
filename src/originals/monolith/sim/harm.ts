// What a blow does, to a hero or to a creature.
import type { Harm } from "../data/items";
import { item } from "../data/items";
import { abs, atan2, hypot, max, min, wrap } from "../world/noise";
import { armourOf, empty, learn, make, shieldOf, spill } from "./bag";
import { defOf, emit, flair, train, type Beast, type Hero, type World } from "./state";

export type Outcome = "miss" | "hit" | "block" | "parry";
export function hurtHero(w: World, h: Hero, damage: number, harm: Harm, from: { x: number; z: number }, push = 0, gives?: "bleed" | "poison" | "infect" | "shock" | "chill", dodge = true): Outcome {
  if (h.state === "dead" || h.state === "down" || w.rules.mode === "creative" || (dodge && h.safe > 0)) return "miss";
  const dx = h.x - from.x, dz = h.z - from.z, d = hypot(dx, dz) || 1;
  let amount = damage * w.rules.harm, result: Outcome = "hit";
  if (h.guarding && abs(wrap(atan2(-dx, -dz) - h.yaw)) < 1.15) {
    const shield = shieldOf(h), stats = shield ? item(shield.id).shield! : { block: 6, parry: 1 }, skill = 1 + flair(h, "guard") * 0.6;
    if (h.guardFor < 0.24) {
      // Perfect timing: nothing goes through and the other one staggers.
      result = "parry";
      amount = max(0, amount - stats.block * skill * 3);
      h.stamina = min(h.stamina + 12, 200);
      h.act = { kind: "parry", t: 0, long: 0.35, hit: 9, done: true, item: null, step: stats.parry, x: 0, y: 0, z: 0 };
      train(w, h, "guard", 14);
    } else {
      result = "block";
      amount = max(amount * 0.12, amount - stats.block * skill);
      h.stamina -= 6 + damage * 0.35;
      train(w, h, "guard", 5);
      if (h.stamina <= 0) {
        h.stun = 0.9;
        h.guarding = false;
      }
    }
    if (shield?.wear) shield.wear -= 1;
    emit(w, result, h, h.id, damage / 30);
  }
  // Plates carry a current more than they stop it.
  const armour = armourOf(h) * (harm === "shock" ? 0.6 : 1);
  amount *= 100 / (100 + armour * 5);
  for (const g of Object.values(h.gear)) if (g?.wear) g.wear = max(1, g.wear - 1);
  if (result !== "parry") {
    h.vx += (dx / d) * push * (result === "block" ? 0.4 : 1);
    h.vz += (dz / d) * push * (result === "block" ? 0.4 : 1);
  }
  if (amount <= 0.4) return result;
  h.health -= amount;
  h.tired = 0.6;
  if (result === "hit") {
    emit(w, "hurt", h, h.id, amount / 30);
    if (amount > 9 && h.act?.kind !== "roll") h.act = { kind: "hurt", t: 0, long: 0.32, hit: 9, done: true, item: null, step: 0, x: dx / d, y: 0, z: dz / d };
    if (gives === "bleed" && w.dice.roll() < 0.55) h.bleed = max(h.bleed, 18);
    if (gives === "poison") h.poison = min(1, h.poison + 0.3);
    if (gives === "infect" && w.dice.roll() < 0.4) h.infect = max(h.infect, 0.25);
    if (gives === "shock") h.stun = max(h.stun, 0.35);
    if (gives === "chill") {
      h.heat = max(-1, h.heat - 0.4);
      emit(w, "chill", h, h.id);
    }
  }
  if (h.state === "sleep" || h.state === "sit") h.state = "up";
  fall(w, h);
  return result;
}
/** Out of strength: on the ground first, if somebody can still help. */
export function fall(w: World, h: Hero) {
  if (h.health > 0 || h.state === "dead" || h.state === "down") return;
  h.health = 0;
  h.act = null;
  h.zip = h.ride = null;
  h.since = 0;
  h.revive = 0;
  h.poison = h.bleed = 0;
  if (w.heroes.some((o) => o !== h && o.here && o.state !== "dead" && o.state !== "down")) {
    h.state = "down";
    emit(w, "down", h, h.id);
  } else die(w, h);
}
export function die(w: World, h: Hero) {
  h.state = "dead";
  h.ride = null;
  h.since = 0;
  h.stats.deaths++;
  emit(w, "death", h, h.id);
  const { death } = w.rules;
  if (death) {
    // The bag stays where its owner fell; what is worn or on the belt comes along.
    const store = empty(24);
    let some = false;
    for (let i = 8; i < h.bag.length; i++) if (h.bag[i] && !item(h.bag[i]!.id).key) {
      store[i - 8] = h.bag[i];
      h.bag[i] = null;
      some = true;
    }
    if (some) w.graves.push({ id: ++w.serial, owner: h.look.name, x: h.x, y: max(h.y, w.land.soil(h.x, h.z)), z: h.z, store });
  }
  if (death === 2) for (const k of Object.keys(h.skills) as (keyof typeof h.skills)[]) h.skills[k] *= 0.94;
}
export function hurtBeast(w: World, b: Beast, damage: number, harm: Harm, by: number, from: { x: number; z: number }, push = 0, at?: { x: number; y: number; z: number }) {
  if (b.mood === "dead") return 0;
  const d = defOf(b), hero = w.heroes[by];
  let amount = damage * (d.weak[harm] ?? 1), crit = false;
  // Unaware, or caught while reeling: the blow counts more.
  if (hero && b.aware < 0.5 && b.mood !== "fight" && b.mood !== "chase") {
    amount *= 1.8 + flair(hero, "sneak") * 1.5;
    crit = true;
    train(w, hero, "sneak", 12);
  } else if (b.mood === "stagger") {
    amount *= 1.6;
    crit = true;
  }
  b.health -= amount;
  b.sore = 0.25;
  b.aware = 1.5;
  if (by >= 0) b.foe = by;
  const dx = b.x - from.x, dz = b.z - from.z, l = hypot(dx, dz) || 1, k = push / (0.6 + b.radius * b.height);
  b.vx += (dx / l) * k;
  b.vz += (dz / l) * k;
  emit(w, d.machine ? "clang" : crit ? "crit" : "hit", at ?? { x: b.x, y: b.y + b.height * 0.6, z: b.z }, by, amount, crit ? "crit" : undefined);
  if (b.health <= 0) {
    b.mood = "dead";
    b.since = 0;
    b.act = null;
    emit(w, "die", b, by, 1, b.kind);
    for (const [id, lo, hi] of d.drops) {
      const n = Math.floor((lo + w.dice.roll() * (hi - lo + 1)) * w.rules.yield * (b.age > 0.6 ? 1 : 0.5));
      if (n > 0) spill(w, { ...make(id), n }, b.x, b.y + 0.7, b.z);
      if (n > 0 && by >= 0) learn(w, id);
    }
    if (hero) {
      hero.stats.kills++;
      train(w, hero, "fight", 10);
    }
  } else if (k > 3.4 || (harm === "shock" && d.machine) || amount > d.health * 0.34) stagger(w, b, 0.7);
  if (by >= 0) meet(w, b);
  return amount;
}
export function stagger(w: World, b: Beast, long: number) {
  if (b.mood === "dead") return;
  b.mood = "stagger";
  b.since = -long;
  b.act = null;
  emit(w, "cry", b, -1, 0.6, b.kind);
}
export function meet(w: World, b: Beast) {
  if (w.met.has(b.kind)) return;
  w.met.add(b.kind);
  emit(w, "learn", b, -1, 2, b.kind);
}
