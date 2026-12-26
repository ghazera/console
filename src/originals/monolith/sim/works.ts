// The old machines: terminals, crates, levers, the lift, the vault, the gate.
import type { Fixture, FixtureKind } from "../world/kit";
import { SKIES } from "../data/climate";
import type { ItemId } from "../data/items";
import { hypot, max, min } from "../world/noise";
import { count, give, take } from "./bag";
import { HALLS, regionAt } from "../world/land";
import { kindle, knock, litAt } from "./deep";
import { harpoon } from "./giants";
import { wake } from "./stag";
import { BOWLS, call, offer } from "./wardens";
import { newsAt, openAsk, readPlate, vowed } from "./story";
import { CHART, emit, gateAt, train, type Hero, type World } from "./state";

/** Seconds the button is held. */
export const HOLDS: Partial<Record<FixtureKind, number>> = { relic: 0.3, crate: 0.35, socket: 0.5, heartlock: 1.4, altar: 0.6, brazier: 0.5 };
export const REPAIR: [ItemId, number][] = [["ingot", 6], ["wire", 6]];
/** Is there anything left to do with it? */
export function targetFixture(w: World, f: Fixture): boolean {
  switch (f.kind) {
    case "crate": return !w.opened.has(f.id);
    case "cell": return !w.opened.has(f.id) && (f.rank !== 0 || w.flags.power) && (f.rank !== 2 || w.flags.vault);
    case "lever": return f.rank === 9 ? !w.flags.power : !w.flags.vault;
    case "altar": return BOWLS[f.rank] ? !w.wardens[BOWLS[f.rank]!].engaged : w.stag.mood === "asleep";
    case "heartlock": return gateAt(w, f.rank) < 0;
    case "pour": case "flood": case "winch": case "knock": return true;
    case "bell": return false;
    case "brazier": return !litAt(w, f);
    case "lift": return true;
    case "terminal": case "forecast": case "zip": case "spring": return true;
    case "socket": return !w.unlocks.has("filter");
    case "plate": case "asker": return true;
    case "relic": return !w.opened.has(f.id);
    default: return false;
  }
}
const LOOT: [ItemId, number, number, number][][] = [
  [["berry", 3, 5, 1], ["bandage", 2, 2, 1], ["torch", 1, 1, 1]],
  [["scrap", 2, 5, 0.9], ["fiber", 3, 7, 0.6], ["resin", 2, 4, 0.5], ["bandage", 1, 2, 0.4], ["bulb", 1, 3, 0.35], ["wire", 1, 1, 0.3], ["arrow", 6, 14, 0.3]],
  [["scrap", 4, 8, 0.9], ["wire", 1, 3, 0.8], ["hide", 2, 4, 0.5], ["bulb", 2, 4, 0.4], ["emberarrow", 6, 12, 0.3], ["coal", 2, 5, 0.5], ["chitin", 1, 2, 0.2]],
  [["ingot", 2, 5, 1], ["wire", 2, 4, 1], ["crystal", 1, 2, 0.5], ["tonic", 1, 2, 0.6], ["ironarrow", 8, 16, 0.5], ["glow", 1, 1, 0.3]],
];
/** What the lower halls kept. */
const LOW: [ItemId, number, number, number][][] = [
  [["steel", 2, 4, 1], ["gear", 1, 2, 0.8], ["wire", 2, 4, 0.7], ["pepper", 2, 4, 0.6], ["nail", 10, 24, 0.5], ["cinder", 1, 1, 0.4], ["tonic", 1, 1, 0.4]],
  [["silk", 2, 5, 1], ["bloom", 2, 4, 0.8], ["steel", 2, 4, 0.6], ["pearl", 1, 1, 0.5], ["glow", 1, 1, 0.5], ["nail", 12, 24, 0.5], ["tonic", 1, 2, 0.5]],
  [["fiber", 4, 9, 0.8], ["salt", 2, 5, 0.8], ["steel", 2, 5, 0.7], ["veil", 1, 2, 0.5], ["nacre", 1, 3, 0.5], ["oil", 1, 2, 0.5], ["nail", 10, 24, 0.4], ["tonic", 1, 2, 0.5]],
  [["circuit", 2, 5, 1], ["steel", 3, 6, 0.7], ["wool", 1, 3, 0.6], ["cryogen", 1, 2, 0.4], ["cinder", 1, 2, 0.5], ["hotpot", 1, 2, 0.4], ["tonic", 1, 2, 0.6]],
];
const KEYS: [ItemId, string][] = [["heart", "La porte attend un cœur"], ["gullet", "La porte attend une gorge"], ["pulse", "La porte attend un battement"], ["crown", "La porte attend une couronne"], ["lens", "La porte attend un regard"]];
export function operate(w: World, h: Hero, f: Fixture) {
  switch (f.kind) {
    case "plate":
      return readPlate(w, h, f);
    case "asker":
      return openAsk(w, h, f);
    case "relic":
      w.opened.add(f.id);
      w.traces.add(f.trace!);
      train(w, h, "explore", 30);
      return emit(w, "read", f, h.id, 1, f.trace);
    case "terminal": {
      const line = newsAt(w, f.trace!);
      if (line) {
        w.story.heard.add(line.id);
        train(w, h, "explore", 10);
        return emit(w, "read", f, h.id, 1, `line:${line.id}`);
      }
      emit(w, "read", f, h.id, w.traces.has(f.trace!) ? 0 : 1, f.trace);
      if (!w.traces.has(f.trace!)) {
        w.traces.add(f.trace!);
        train(w, h, "explore", 25);
      }
      if (f.trace === "lift" && !w.unlocks.has("glider")) unlock(w, h, "glider");
      return;
    }
    case "forecast": {
      const here = regionAt(f.z), a = w.air[here], b = w.air[here ? here - 1 : 1];
      return emit(w, "read", f, h.id, 0, `sky:${SKIES[a.sky].name}, puis ${SKIES[a.next].name.toLowerCase()} dans ${Math.max(1, Math.round(a.left / 60))} min. ${here ? "Au-dessus" : "En bas"} : ${SKIES[b.sky].name.toLowerCase()}.`);
    }
    case "crate": {
      w.opened.add(f.id);
      w.revision++;
      for (const [id, lo, hi, odds] of regionAt(f.z) > 1 ? LOW[regionAt(f.z) - 2] : LOOT[f.rank]) if (w.dice.roll() < odds) give(w, h, id, max(1, Math.round(w.dice.int(lo, hi) * min(2, w.rules.yield))), f);
      // The first one on the quay holds what crosses the sea.
      if (f.id === firstOnQuay(w)) give(w, h, "raftkit", 1, f);
      train(w, h, "explore", 12);
      return emit(w, "crate", f, h.id);
    }
    case "cell":
      w.opened.add(f.id);
      w.revision++;
      give(w, h, "cell", 1, f);
      return emit(w, "cell", f, h.id);
    case "spring": {
      const flask = h.bag.find((s) => s?.id === "flask");
      if (flask) flask.wear = 6;
      h.thirst = 1;
      return emit(w, "drink", h, h.id);
    }
    case "lever": {
      if (f.rank === 9) {
        if (w.rules.mode !== "creative" && REPAIR.some(([id, n]) => count(h.bag, id) < n)) return emit(w, "nope", h, h.id, 1, "Il faut 6 lingots et 6 câbles");
        if (w.rules.mode !== "creative") REPAIR.forEach(([id, n]) => take(h.bag, id, n));
        w.flags.power = true;
        w.revision++;
        emit(w, "power", f, h.id);
        return;
      }
      w.levers[f.rank] = w.time + 7.5;
      emit(w, "lever", f, h.id);
      if (w.levers.every((t) => t > w.time)) {
        w.flags.vault = true;
        const v = w.land.kit.fixtures.find((o) => o.kind === "vault")!;
        if (v.solid) v.solid.off = true;
        w.revision++;
        emit(w, "vault", v, h.id);
      }
      return;
    }
    case "winch": return harpoon(w, h, f.rank);
    case "knock": return knock(w, h, f);
    case "brazier": return kindle(w, h, f);
    case "pour": case "flood": return call(w, h, f.kind, f.rank);
    case "altar": {
      const s = w.flags, keeper = BOWLS[f.rank];
      if (keeper) return void offer(w, h, keeper);
      if (s.altar < 3) {
        const n = w.rules.mode === "creative" ? 3 : min(3 - s.altar, count(h.bag, "cell"));
        if (!n) return emit(w, "nope", h, h.id, 1, `Il manque ${3 - s.altar} cellule${s.altar < 2 ? "s" : ""}`);
        take(h.bag, "cell", n);
        s.altar += n;
        emit(w, "cell", f, h.id);
        if (s.altar < 3) return;
      }
      return wake(w);
    }
    case "heartlock":
      if (w.rules.mode !== "creative" && !take(h.bag, KEYS[f.rank][0], 1)) return emit(w, "nope", h, h.id, 1, KEYS[f.rank][1]);
      if (f.rank) w.flags.gates[f.rank] = w.time;
      else Object.assign(w.flags, { gate: true, gateAt: w.time });
      w.revision++;
      return emit(w, "gate", f, h.id);
    case "socket":
      return unlock(w, h, "filter");
    case "lift": {
      if (!w.flags.power) return emit(w, "nope", h, h.id, 1, "Pas de courant");
      const low = f.y, high = f.to!.y;
      w.lift.to = w.lift.y > (low + high) / 2 ? low : high;
      return emit(w, "lift", { x: f.x, y: w.lift.y, z: f.z }, h.id);
    }
    case "zip":
      Object.assign(h, { state: "zip", since: 0, zip: { fixture: f.id, t: 0 }, act: null, vx: 0, vy: 0, vz: 0, crouch: false });
      return emit(w, "zip", h, h.id);
  }
}
const firstOnQuay = (w: World) => {
  const s = w.land.site("jetty");
  return w.land.kit.fixtures.find((f) => f.kind === "crate" && hypot(f.x - s.x, f.z - s.z) < s.r)?.id ?? -1;
};
export function unlock(w: World, h: Hero, what: "glider" | "stag" | "filter") {
  if (w.unlocks.has(what)) return;
  w.unlocks.add(what);
  emit(w, "unlock", h, h.id, 1, what);
}
/** The gate takes its time: 0 shut .. 1 open. */
export const GATE_TIME = 9;
export const gateShare = (w: World, k = 0) => (gateAt(w, k) >= 0 ? min(1, max(0, (w.time - gateAt(w, k)) / GATE_TIME)) : 0);
export function tickWorksites(w: World, dt: number) {
  const l = w.lift, d = l.to - l.y;
  if (Math.abs(d) > 0.01) {
    const v = Math.sign(d) * min(Math.abs(d) / dt, 5.2, 1 + Math.abs(d) * 1.5), dy = v * dt;
    l.y += dy;
    if (l.solid) {
      l.solid.y0 = l.y;
      l.solid.y1 = l.y + 0.3;
    }
    // Whoever stands on it goes with it.
    for (const h of w.heroes) if (h.here && h.floor === l.solid && l.solid) {
      h.y += dy;
      h.airFrom = h.y;
    }
  }
  if (w.tick % 30 === 0) for (const s of w.land.sites) if (s.major && !w.sites.has(s.index)) {
    const who = w.heroes.find((h) => h.here && hypot(h.x - s.x, h.z - s.z) < s.r + 8);
    if (!who) continue;
    w.sites.add(s.index);
    if (s.id !== "cradle") train(w, who, "explore", 40);
    emit(w, "site", s, who.id, 1, s.name);
  }
  if (w.tick % 30 === 15) for (const h of w.heroes) if (h.here) survey(w, h.x, h.z, (h.y - HALLS[regionAt(h.z)].water > 26 ? 130 : 62) * (vowed(w, "deep", "hand") ? 1.5 : 1));
  if (w.capsule) {
    w.capsule.left -= dt;
    if (w.capsule.left <= 0) w.capsule = null;
  }
}
/** Draws a round of ground onto the map; from high up one sees further. */
export function survey(w: World, x: number, z: number, r: number) {
  const { cell, w: wide, h: tall } = CHART, u = (x - CHART.x) / cell - 0.5, v = (z - CHART.z) / cell - 0.5, k = r / cell;
  for (let j = max(0, Math.ceil(v - k)); j <= min(tall - 1, v + k); j++) for (let i = max(0, Math.ceil(u - k)); i <= min(wide - 1, u + k); i++) if (hypot(i - u, j - v) <= k) w.seen[j * wide + i] = 1;
}
