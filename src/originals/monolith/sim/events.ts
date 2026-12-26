// Events: rare, tied to the day, the season and what the players have built.
import { CREATURES } from "../data/creatures";

import { clamp, cos, hypot, max, min, PI, sin } from "../world/noise";
import { make, spill } from "./bag";
import { homeFor, spawn } from "./beasts";
import { ember } from "./sky";
import { HALLS, regionAt } from "../world/land";
import { letGo } from "./deep";
import { hurtHero } from "./harm";
import { vowed } from "./story";
import { emit, isNight, type EventKind, type World } from "./state";

const LONG: Record<EventKind, number> = { migration: 60, raid: 150, titan: 150, outage: 240, debris: 14, tremor: 9, signal: 300, casting: 60, bloom: 95, hush: 55 };
/** Somewhere worth attacking: where most pieces are. */
export function camp(w: World) {
  let x = 0, z = 0, n = 0;
  for (const p of w.pieces.values()) if (p.z > -522) {
    x += p.x;
    z += p.z;
    n++;
  }
  return n >= 12 ? { x: x / n, z: z / n, n } : null;
}
export function start(w: World, kind: EventKind) {
  const { dice } = w, here = w.heroes.find((h) => h.here), a = dice.between(0, PI * 2);
  const t = { kind, t: 0, long: LONG[kind], x: 0, z: 0, x2: 0, z2: 0, done: false, data: 0 };
  const about = here && (here.z > -500 || regionAt(here.z) > 3) ? here : { x: 0, z: 0 }, hall = HALLS[regionAt(about.z)];
  switch (kind) {
    case "migration": {
      const herd = dice.pick(w.herds.filter((h) => h.kind === "ramelin")), to = homeFor(w, "ramelin", 0);
      if (!herd) return;
      herd.moving = to;
      Object.assign(t, { x: herd.x, z: herd.z, x2: to.x, z2: to.z });
      break;
    }
    case "raid": {
      const base = camp(w);
      if (!base) return;
      w.story.raids++;
      t.x = base.x;
      t.z = base.z;
      t.data = 1;
      const n = min(7, 2 + Math.floor(w.day / 3) + (w.heroes.filter((h) => h.here).length > 1 ? 1 : 0)), machines = w.day > 5 && dice.roll() < 0.5;
      for (let i = 0; i < n; i++) {
        const b = spawn(w, machines ? (i % 3 ? "lucarne" : "semeur") : "ferlou", clamp(base.x + sin(a) * 58 + dice.between(-5, 5), -360, 360), clamp(base.z + cos(a) * 58 + dice.between(-5, 5), -360, 360));
        const h = w.heroes.filter((o) => o.here)[i % w.heroes.filter((o) => o.here).length];
        Object.assign(b, { foe: h?.id ?? 0, aware: 2, mood: CREATURES[b.kind].temper === "guard" ? "alarm" : "chase", mark: 1 });
      }
      break;
    }
    case "titan": {
      // The Surveyor crosses the hall from wall to wall, without a look down.
      const far = 385, b = a + PI + dice.between(-0.7, 0.7);
      Object.assign(t, { x: sin(a) * far, z: cos(a) * far, x2: sin(b) * far, z2: cos(b) * far });
      break;
    }
    case "debris": {
      const d = dice.between(26, 60);
      t.x = clamp(about.x + sin(a) * d, hall.x + 54 - hall.r, hall.x + hall.r - 54);
      t.z = clamp(about.z + cos(a) * d, hall.z + 54 - hall.r, hall.z + hall.r - 54);
      break;
    }
    case "casting": {
      const at = dice.pick(w.land.sites.filter((s) => s.id === "moulds" || s.id === "mill" || s.id === "scrap"));
      Object.assign(t, { x: at.x, z: at.z });
      break;
    }
    case "bloom": case "hush": {
      const who = w.heroes.find((h) => h.here && regionAt(h.z) === 3);
      if (!who) return;
      Object.assign(t, { x: who.x, z: who.z });
      break;
    }
    case "signal": {
      const at = homeFor(w, "ramelin", 0);
      t.x = at.x;
      t.z = at.z;
      break;
    }
  }
  w.trouble = t;
  emit(w, "event", { x: t.x, y: w.land.soil(t.x || 0.1, t.z || 0.1), z: t.z }, -1, 1, kind);
}
export function titanAt(w: World): { x: number; z: number; yaw: number } | null {
  const t = w.trouble;
  if (t?.kind !== "titan") return null;
  const k = clamp(t.t / t.long);
  return { x: t.x + (t.x2 - t.x) * k, z: t.z + (t.z2 - t.z) * k, yaw: Math.atan2(t.x2 - t.x, t.z2 - t.z) };
}
export function tickEvents(w: World, dt: number) {
  const t = w.trouble;
  // The sun can go out; it always comes back.
  const out = t?.kind === "outage" && t.t < t.long - 6;
  w.sun += ((out ? 0.04 : 1) - w.sun) * min(1, dt * (out ? 0.7 : 0.35));
  if (!t) {
    if (w.stag.engaged || w.heroes.some((h) => h.here && Object.values(w.wardens).some((b) => b.engaged && hypot(b.x - h.x, b.z - h.z) < 90))) return;
    w.quiet -= dt;
    if (w.quiet > 0) return;
    w.quiet = w.dice.between(200, 420) * (vowed(w, "garden", "no") || vowed(w, "marsh", "no") ? 0.55 : 1);
    const here = w.heroes.filter((h) => h.here && h.state !== "dead").map((h) => regionAt(h.z)), low = here.length ? w.dice.pick(here) : 0;
    const night = isNight(w), odds: [EventKind, number][] = low === 2 ? [["casting", 3], ["tremor", 1]] : low === 4 ? [["debris", 2.4], ["tremor", 0.6]] : low === 5 ? [["tremor", 2]] : low === 3 ? [["bloom", 3], ["hush", vowed(w, "deep", "out") ? 0.5 : 2], ["tremor", 0.6]] : [["migration", night ? 0 : 3], ["raid", night && camp(w) ? 4 * w.rules.raids : 0], ["titan", w.day > 0.9 ? 2.4 : 0], ["outage", !night && w.day > 2 && !vowed(w, "garden", "hand") ? 1 * w.rules.storms : 0], ["debris", w.day > 0.6 ? 2 * w.rules.storms : 0], ["tremor", 1.6], ["signal", w.day > 0.7 ? (vowed(w, "garden", "out") || vowed(w, "deep", "out") || vowed(w, "sea", "out") ? 5.5 : 2.2) : 0]];
    let r = w.dice.roll() * odds.reduce((n, [, k]) => n + k, 0);
    for (const [k, n] of odds) if ((r -= n) <= 0 && n) return start(w, k);
    return;
  }
  const before = t.t;
  t.t += dt;
  const at = (s: number) => before < s && t.t >= s;
  switch (t.kind) {
    case "tremor":
      if (at(1)) emit(w, "quake", { x: 0, z: 0 }, -1, 0.7);
      // Snow does not like it.
      if (at(2.5)) {
        const h = w.heroes.find((o) => o.here && regionAt(o.z) === 5);
        if (h) letGo(w, w.dice.pick(w.land.slides));
      }
      break;
    case "debris":
      if (at(0.2)) emit(w, "quake", { x: t.x, z: t.z }, -1, 0.5);
      if (at(6.5)) {
        const y = w.land.soil(t.x, t.z);
        emit(w, "debris", { x: t.x, y, z: t.z });
        for (const h of w.heroes) if (h.here && hypot(h.x - t.x, h.z - t.z) < 5) hurtHero(w, h, 45, "blunt", t, 14);
        const sea = regionAt(t.z) === 4, top = sea ? max(y, w.land.waterAt(t.z)) : y;
        if (sea) emit(w, "wwater", { x: t.x, y: top, z: t.z }, -1, 1.8);
        for (let i = 0; i < 6; i++) spill(w, { ...make(sea ? (i < 3 ? "steel" : i < 5 ? "veil" : "nacre") : i < 4 ? "scrap" : i < 5 ? "wire" : "crystal"), n: sea ? 2 : i < 4 ? 3 : 1 }, t.x, top + 1.4, t.z, -1, 6);
      }
      break;
    case "titan": {
      const p = titanAt(w)!;
      if (Math.floor(t.t / 2.6) !== Math.floor(before / 2.6)) {
        const y = w.land.soil(p.x, p.z);
        emit(w, "titan", { x: p.x, y, z: p.z }, -1, 1);
        // Mind the feet.
        for (const h of w.heroes) if (h.here && hypot(h.x - p.x, h.z - p.z) < 7 && h.y - y < 4) hurtHero(w, h, 30, "blunt", p, 12);
      }
      break;
    }
    case "signal":
      if (at(3)) w.capsule = { x: t.x, y: w.land.soil(t.x, t.z), z: t.z, left: t.long };
      if (w.capsule) {
        const c = w.capsule, h = w.heroes.find((o) => o.here && hypot(o.x - c.x, o.z - c.z) < 2.6);
        if (h) {
          for (const [id, n] of [["ingot", 5], ["wire", 4], ["crystal", 1], ["tonic", 2]] as const) spill(w, { ...make(id), n }, c.x, c.y + 1.6, c.z, -1, 2);
          emit(w, "crate", { x: c.x, y: c.y, z: c.z }, h.id, 2);
          w.capsule = null;
          t.t = t.long;
          // Somebody else was listening.
          for (let i = 0; i < 2; i++) Object.assign(spawn(w, "lucarne", c.x + 14 * (i ? 1 : -1), c.z + 9), { foe: h.id, aware: 2, mood: "alarm", mark: 1 });
        }
      }
      break;
    case "casting": {
      // For a minute the line works again. Something comes out of it, and somebody to fetch it.
      if (t.t > 4 && t.t < 36 && w.tick % 26 === 0) ember(w, t.x + w.dice.between(-15, 15), t.z + w.dice.between(-15, 15));
      if (at(38)) {
        const y = w.space.floorAt(t.x, t.z, w.land.soil(t.x, t.z) + 6).y;
        emit(w, "wpour", { x: t.x, y, z: t.z }, -1, 0.7, "casting");
        for (const [id, n] of [["steel", 8], ["gear", 2], ["cinder", 2]] as const) spill(w, { ...make(id), n }, t.x, y + 1.4, t.z, -1, 2.4);
        const h = w.heroes.find((o) => o.here && hypot(o.x - t.x, o.z - t.z) < 70);
        if (h) Object.assign(spawn(w, "fondeur", t.x + 13, t.z + 9), { foe: h.id, aware: 2, mood: "chase", mark: 1 });
      }
      break;
    }
    case "bloom":
      // Everything opens at once, around whoever is there to see it.
      if (t.t > 5 && w.tick % 420 === 0) {
        const h = w.heroes.find((o) => o.here && regionAt(o.z) === 3);
        if (h) {
          const a = w.dice.between(0, PI * 2), d = w.dice.between(6, 22), x = h.x + sin(a) * d, z = h.z + cos(a) * d;
          spill(w, make(w.dice.roll() < 0.12 ? "pearl" : w.dice.roll() < 0.4 ? "spore" : "bloom"), x, w.land.soil(x, z) + 1, z, -1, 0.6);
          emit(w, "spore", { x, y: w.land.soil(x, z), z }, -1, 1);
        }
      }
      break;
    case "outage":
      if (at(0.1)) {
        w.story.outages++;
        emit(w, "outage", { x: 0, z: 0 });
      }
      if (at(t.long - 6)) emit(w, "sunback", { x: 0, z: 0 });
      break;
  }
  if (t.t >= t.long) {
    w.trouble = null;
    // Raiders without a herd leave with the event.
    if (t.kind === "raid" || t.kind === "signal" || t.kind === "casting") for (const b of w.beasts) if (b.mark === 1 && b.mood !== "dead") {
      const near = w.heroes.some((h) => h.here && hypot(h.x - b.x, h.z - b.z) < 40);
      if (!near) b.mood = "dead";
    }
  }
}
