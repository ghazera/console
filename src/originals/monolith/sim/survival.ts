// Survival system: needs are slow, their effects are clear, and eating is a
// reward: food raises health and stamina rather than filling a tank.
import { REGIONS, SEASONS } from "../data/climate";
import { item } from "../data/items";
import { regionAt, sheltered } from "../world/land";
import { clamp, hypot, max, min } from "../world/noise";
import { coolOf, filterOf, warmOf } from "./bag";
import { bellAt, breath, hearthAt, levelAt } from "./deep";
import { comfortAt, shelter } from "./build";
import { fall } from "./harm";
import { inWater, seasonOf } from "./nature";
import { nearMelt, running } from "./power";
import { vowed } from "./story";
import { airAt, emit, flair, lightOf, type Hero, type World } from "./state";

export const most = (h: Hero) => {
  let health = 50, stamina = 75;
  for (const m of h.meals) {
    const d = item(m.id).meal!, k = 0.35 + 0.65 * min(1, (m.left / d.lasts) * 2);
    health += d.health * k;
    stamina += d.stamina * k;
  }
  // Sleepless nights cost breath, home gives it back.
  return { health: health + (h.cosy > 0 ? 5 : 0) + h.extra, stamina: (stamina + flair(h, "run") * 25) * (0.7 + 0.3 * min(1, h.rest * 3)) };
};
/** Air temperature where the hero stands, before clothes. */
export function weatherFelt(w: World, h: Hero) {
  const region = regionAt(h.z), air = airAt(w, h.z), sas = sheltered(h.x, h.z), day = lightOf(w);
  let t = REGIONS[region].heat + SEASONS[seasonOf(w.day)].heat + air.heat * (1 - sas) + (region > 1 ? 0 : (day - 0.5) * 12);
  // Something hot in the stomach; someone close by.
  t += h.meals.reduce((n, m) => max(n, item(m.id).meal!.hot ?? 0), 0) * (t < 14 ? 1 : 0);
  if (region === 5) t += (vowed(w, "cold", "heart") ? 5 : 0) + (vowed(w, "cold", "we") && w.heroes.some((o) => o !== h && o.here && o.state !== "dead" && hypot(o.x - h.x, o.z - h.z) < 4) ? 5 : 0);
  // Metal still running, close by.
  if (region === 2) t += (nearMelt(w, h.x, h.z, 9) ? 13 : nearMelt(w, h.x, h.z, 20) ? 6 : 0) * (1 - sas) - (vowed(w, "forge", "sleep") ? 6 : 0);
  t -= max(0, h.y - 24) * 0.09;
  t -= air.wind * 6 * (1 - h.cover) * (1 - sas) + h.wet * 9;
  t += h.cover * 4;
  // A fire warms, it never roasts.
  return t + max(0, min(h.warmth * 22, 24 - t));
}
export function survive(w: World, h: Hero, dt: number) {
  h.extra = vowed(w, "deep", "heart") ? 12 : 0;
  const { rules } = w, still = rules.mode === "creative";
  if ((w.tick + h.id * 7) % 20 === 0) {
    const s = shelter(w, h.x, h.y + 1.2, h.z);
    h.roof = s.roof;
    h.cover = s.cover;
    h.warmth = 0;
    for (const p of w.pieces.values()) {
      if (p.piece === "heater" ? !running(w, p) : !["fire", "furnace", "forge", "cauldron"].includes(p.piece) || p.fuel <= 0) continue;
      h.warmth = max(h.warmth, 1 - hypot(p.x - h.x, p.z - h.z, (p.y - h.y) * 1.5) / 6.5);
    }
    h.warmth = max(clamp(h.warmth), hearthAt(w, h));
    h.comfort = comfortAt(w, h.x, h.z, h.roof);
  }
  const air = airAt(w, h.z), out = !h.roof && !sheltered(h.x, h.z), depth = inWater(w, h.x, h.z) - max(0, h.y - w.land.soil(h.x, h.z)), swim = h.state === "swim";
  // Wet, cold, hot.
  if (depth > 0.9) h.wet = 1;
  else h.wet = clamp(h.wet + (out && air.rain > 0.1 ? air.rain * (regionAt(h.z) === 5 ? 0.003 : 0.02) : -0.008 - h.warmth * 0.05 - (air.heat > 5 ? 0.02 : 0)) * dt);
  const raw = weatherFelt(w, h) + warmOf(h) * (1 - 0.5 * h.wet), felt = raw > 26 ? max(26, raw - coolOf(h) - h.wet * 8) : raw, aim = felt < 6 ? clamp((felt - 6) / 16, -1, 0) : felt > 32 ? clamp((felt - 32) / 14) : 0;
  h.heat += clamp(aim - h.heat, -0.05 * dt, 0.09 * dt);
  // Rest: sitting by a fire under a roof builds up a comfort that lasts.
  if (h.warmth > 0.15 && h.roof && h.cover > 0.65 && h.wet < 0.4) h.cosy = max(h.cosy, min(h.cosy + dt * 22, 240 + h.comfort * 80));
  else h.cosy = max(0, h.cosy - dt);
  if (h.state === "sleep") h.rest = min(1, h.rest + dt * 0.12);
  else if (!still) h.rest = max(0, h.rest - (dt / (rules.day * 60 * 1.7)) * (h.cosy > 0 ? 0.5 : 1));
  if (!still) h.thirst = clamp(h.thirst - (dt / 1000) * rules.hunger * (1 + max(0, h.heat) * 1.5 + (h.running ? 0.4 : 0)));
  for (const m of h.meals) m.left -= dt * (still ? 0 : rules.hunger || 0.1);
  h.meals = h.meals.filter((m) => m.left > 0);

  // Marsh gas, acid rain, sick water.
  const region = regionAt(h.z), marsh = region === 1, low = marsh ? clamp((w.land.waterAt(h.z) + 5.5 - h.y) / 5) : 0;
  let gas = marsh ? 0.012 * low * (0.55 + air.fog) * (1 - sheltered(h.x, h.z)) : 0;
  if (marsh && depth > 0.5) gas += 0.03;
  if (air.sky === "spores" && out) gas += 0.017;
  if (marsh && vowed(w, "marsh", "hand")) gas *= 0.6;
  if (air.sky === "acid" && out) gas += 0.02 * air.rain;
  gas *= 1 - filterOf(h);
  if (!still) h.poison = clamp(h.poison + (gas > 0.0035 ? gas : -0.02 * (depth > 0.6 && !marsh && vowed(w, "marsh", "water") ? 6 : 1)) * dt);
  if (h.poison > 0.35) h.health -= (h.poison - 0.25) * 2.4 * dt * rules.harm;
  if (h.bleed > 0) {
    h.bleed -= dt;
    h.health -= 1.1 * dt * rules.harm;
  }
  if (h.infect > 0) {
    // Grows until it is treated; a night indoors helps.
    h.infect = clamp(h.infect + (h.state === "sleep" ? (vowed(w, "marsh", "sleep") || vowed(w, "deep", "sleep") ? -0.06 : -0.02) : 0.0009) * dt);
    if (h.infect > 0.6) h.health -= 0.35 * dt * rules.harm;
  }
  h.sprain = max(0, h.sprain - dt);
  h.stun = max(0, h.stun - dt);
  h.safe = max(0, h.safe - dt);
  // Breath under water.
  const under = depth > h.height - 0.15 && h.y + h.height < (region === 4 ? levelAt(w, h.x, h.z) : w.land.waterAt(h.z)) + 0.05;
  const bell = under && bellAt(w, h);
  if (bell && h.air < 0.5 && (w.tick + h.id * 11) % 50 === 0) emit(w, "bell", h, h.id);
  h.air = clamp(h.air + (under && !still && !bell ? -dt / ((16 + 14 * flair(h, "swim")) * (vowed(w, "marsh", "we") ? 1.6 : 1) * breath(w, h)) : dt * 0.5));
  if (h.air <= 0) h.health -= 9 * dt;
  if (h.heat < -0.55) h.health -= (-h.heat - 0.45) * 2.2 * dt * rules.harm;
  if (h.heat > 0.7) h.health -= (h.heat - 0.6) * 1.8 * dt * rules.harm;

  const m = most(h);
  h.tired = max(0, h.tired - dt);
  if (h.tired <= 0 && !(swim && hypot(h.vx, h.vz) > 0.5)) {
    let rate = 19 * (h.guarding ? 0.4 : 1) * (h.cosy > 0 ? 1.35 : 1) * (h.thirst < 0.15 ? 0.45 : h.thirst < 0.35 ? 0.75 : 1) * (h.heat < -0.3 || h.heat > 0.45 ? 0.7 : 1) * (h.wet > 0.6 ? 0.85 : 1);
    if (h.state === "sit") rate *= 1.5;
    h.stamina = min(m.stamina, h.stamina + rate * dt);
  }
  h.stamina = min(h.stamina, m.stamina);
  if (!h.bleed && h.poison < 0.35 && h.heat > -0.5) {
    const food = h.meals.reduce((n, o) => n + item(o.id).meal!.heal, 0.12);
    h.health = min(m.health, h.health + food * 0.42 * (h.cosy > 0 ? 1.6 : 1) * (h.state === "sleep" ? 8 : 1) * dt);
  }
  h.health = min(h.health, max(m.health, 1));
  if (h.health <= 0) fall(w, h);
}
/** Eating again refreshes the same dish; three different ones at most. */
export function eat(w: World, h: Hero): boolean {
  const s = h.bag[h.held], d = s && item(s.id);
  if (!s || !d) return false;
  if (d.meal) {
    const same = h.meals.find((m) => m.id === s.id);
    if (same && same.left > d.meal.lasts * 0.5) return emit(w, "nope", h, h.id, 1, "Pas encore faim"), false;
    if (!same && h.meals.length >= 3) return emit(w, "nope", h, h.id, 1, "Trois plats suffisent"), false;
    if (same) same.left = d.meal.lasts;
    else h.meals.push({ id: s.id, left: d.meal.lasts });
    h.health = min(most(h).health, h.health + d.meal.health * 0.25);
    h.thirst = min(1, h.thirst + 0.06);
    emit(w, "eat", h, h.id, 1, s.id);
  } else if (d.cure) {
    if (d.cure === "bleed") {
      h.bleed = 0;
      h.health = min(most(h).health, h.health + 14);
    } else if (d.cure === "poison") h.poison = h.infect = 0;
    else h.sprain = 0;
    h.skills.heal += 8;
    emit(w, "bandage", h, h.id, 1, s.id);
  } else if (d.drink) {
    if (!s.wear) return emit(w, "nope", h, h.id, 1, "Gourde vide"), false;
    s.wear--;
    h.thirst = min(1, h.thirst + 0.4);
    emit(w, "drink", h, h.id);
    return true;
  } else return false;
  if (--s.n <= 0) h.bag[h.held] = null;
  return true;
}
