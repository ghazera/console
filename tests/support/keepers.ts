// How two explorers bring down the keepers of the lower halls, through their own controls.
import { WARDENS, call, CALL, under, type WardenKind } from "../../src/originals/monolith/sim/wardens";
import { make } from "../../src/originals/monolith/sim/bag";
import { fires, litAt } from "../../src/originals/monolith/sim/deep";
import { LEAP } from "../../src/originals/monolith/sim/giants";
import type { Hero, Intent, World } from "../../src/originals/monolith/sim/state";
import { DECK, RINK } from "../../src/originals/monolith/world/beyond";
import { aimAt, wrap } from "./explorers";

type Spot = { x: number; z: number };
const far = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.z - b.z);
export function readyFor(w: World, kind: WardenKind) {
  const home = w.land.site(WARDENS[kind].site);
  for (const h of w.heroes) {
    const x = home.x + (h.id ? 2 : -2), z = home.z + 19, y = w.space.floorAt(x, z, home.level + 3).y;
    Object.assign(h, { x, z, y, airFrom: y, yaw: Math.PI, eyeYaw: Math.PI, health: 230 });
    h.bag[0] = make("blackpike");
    h.gear.body = make(kind === "colosse" ? "woolsuit" : "silksuit");
    if (kind === "colosse") h.gear.head = make("woolhood");
    h.skills.fight = 9000;
  }
  feed(w);
  w.heroes[0].bag[9] = { id: WARDENS[kind].offer[0], n: WARDENS[kind].offer[1] };
  return { home, b: w.wardens[kind] };
}
/** A long fight in a few lines: nobody goes hungry, and the dead come straight back. */
export function feed(w: World) {
  const home = w.land.site("cradle");
  for (const h of w.heroes) h.meals = [{ id: "velvet", left: 1800 }, { id: "roast", left: 1500 }, { id: "stew", left: 1200 }];
  return home;
}
export function brave(h: Hero, w: World, i: Intent, kind: WardenKind, t: number) {
  const b = w.wardens[kind], home = w.land.site(WARDENS[kind].site), alone = w.heroes.filter((o) => o.here).length < 2;
  if (h.state === "swim") {
    // Out of the water, by the side where it is not.
    const o = w.land.holes[0] ?? home, a = Math.atan2(h.x - o.x + (h.x - b.x) * 0.4, h.z - o.z + (h.z - b.z) * 0.4);
    i.turn = wrap(a - h.eyeYaw) * 0.4;
    i.my = 1;
    return;
  }
  if (h.state !== "up") return;
  const walk = (x: number, z: number, run = true) => {
    i.turn = wrap(Math.atan2(x - h.x, z - h.z) - h.eyeYaw) * 0.3;
    i.my = 1;
    i.run = run;
  };
  const mate = w.heroes.find((o) => o !== h && o.state === "down");
  if (mate && b.mood !== "flood") {
    walk(mate.x, mate.z);
    if (far(mate, h) < 1.6) Object.assign(i, { my: 0, use: true });
    return;
  }
  let goal: Spot = { x: home.x, z: home.z + 14 }, reach = 3, hit = true;
  if (kind === "mother") {
    const arm = b.limbs.filter((l) => l.state === "stuck").sort((p, q) => far(p, h) - far(q, h))[0], a = Math.atan2(h.x - home.x, h.z - home.z) + 0.3;
    if (b.mood === "flood") [goal, reach, hit] = [b.pads[h.id] ?? b.pads[0] ?? goal, 0.8, false];
    else if (b.mood === "stunned") [goal, reach] = [b, b.radius + 2.4];
    else if (arm) [goal, reach] = [{ x: arm.x + Math.sin(arm.yaw) * 3, z: arm.z + Math.cos(arm.yaw) * 3 }, 2.2];
    else [goal, reach, hit] = [{ x: home.x + Math.sin(a) * 15, z: home.z + Math.cos(a) * 15 }, 0.5, false];
  } else if (kind === "titan") {
    if (b.mood === "stunned") [goal, reach] = [b, b.radius + 2.6];
    else if (alone || h.id === 0) {
      // One draws it under a ladle, then under a spout; the lever is pulled when it stands there.
      const p = under(home, (Math.floor(t / 25) % 3) * 2 + (b.heat > 0.45 ? 1 : 0));
      [goal, reach, hit] = [{ x: p.x + (p.x - home.x) * 0.25, z: p.z + (p.z - home.z) * 0.25 }, 0.8, false];
      for (let q = 0; q < 6; q++) {
        const cold = q % 2 === 1, last = (cold ? b.floods : b.pours)[q >> 1];
        if (far(b, under(home, q)) < 6 && (cold ? b.heat > 0.5 : b.heat < 0.5) && w.time - last > CALL.again) call(w, h, cold ? "flood" : "pour", q >> 1);
      }
    } else {
      const a = Math.atan2(h.x - b.x, h.z - b.z);
      const o = { x: b.x + Math.sin(a) * 12, z: b.z + Math.cos(a) * 12 }, k = Math.min(1, 19 / (far(o, home) || 1));
      [goal, reach, hit] = [{ x: home.x + (o.x - home.x) * k, z: home.z + (o.z - home.z) * k }, 1.5, false];
    }
  } else if (kind === "leviathan") {
    const v = b.wave, held = b.mood === "held", side = alone ? (held ? (b.hooks[0] > 0 ? 1 : 0) : h.x < home.x ? 0 : 1) : h.id, s = side ? 1 : -1, x = home.x + s * (DECK.winch - 1.9);
    if (b.mood === "stunned") [goal, reach] = [b, 3.6];
    else if (v) {
      // Behind the nearest cross, on the side the water leaves by.
      const lee = [0, 1, 2, 3].map((k) => ({ x: home.x + Math.sin(home.yaw + Math.PI / 4 + (k * Math.PI) / 2) * DECK.lee + Math.sin(v.a) * 2.2, z: home.z + Math.cos(home.yaw + Math.PI / 4 + (k * Math.PI) / 2) * DECK.lee + Math.cos(v.a) * 2.2 }));
      [goal, reach, hit] = [lee.sort((p, q) => far(p, h) - far(q, h))[0], 0.7, false];
    } else [goal, reach, hit] = [{ x, z: home.z }, 0.5, false];
    if (b.mood !== "stunned" && !v && far(goal, h) < 0.9 && ((b.mood === "leap" && b.t > LEAP.warn + 0.3) || (held && !b.hooks[side]))) {
      aimAt(h, i, home.x + s * DECK.winch, home.level + 0.8, home.z);
      i.use = w.tick % 16 < 6;
      return;
    }
    // Around the hole, never over it.
    const a = Math.atan2(h.x - home.x, h.z - home.z), to = Math.atan2(goal.x - home.x, goal.z - home.z), turn = wrap(to - a);
    if (Math.abs(turn) > 0.7 && far(goal, h) > 6) goal = { x: home.x + Math.sin(a + Math.sign(turn) * 0.5) * 14, z: home.z + Math.cos(a + Math.sign(turn) * 0.5) * 14 };
  } else if (kind === "colosse") {
    const list = fires(w).filter((f) => f.rank < RINK.fires), cracked = list.filter((f) => b.cracks.some((c) => far(c, f) < 5)), lit = list.some((f) => litAt(w, f)), ready = (f: (typeof list)[number]) => -(w.fires.get(f.id) ?? 0) < w.time;
    const f = (cracked.length ? cracked : list.filter((o) => far(o, b) > 7)).sort((p, q) => far(p, h) - far(q, h))[0] ?? list[0], hole = w.land.holes[0];
    if (b.mood === "stunned") {
      // From the side it holds on to.
      const a = hole ? Math.atan2(b.x - hole.x, b.z - hole.z) : 0;
      [goal, reach] = [hole ? { x: hole.x + Math.sin(a) * (hole.r + 0.7), z: hole.z + Math.cos(a) * (hole.r + 0.7) } : b, 0.8];
      if (far(goal, h) < 1.2) {
        i.turn = wrap(Math.atan2(b.x - h.x, b.z - h.z) - h.eyeYaw) * 0.4;
        i.light = true;
        return;
      }
      if (hole) {
        const now = Math.atan2(h.x - hole.x, h.z - hole.z), turn = wrap(a - now);
        if (Math.abs(turn) > 0.5) goal = { x: hole.x + Math.sin(now + Math.sign(turn) * 0.45) * (hole.r + 1.6), z: hole.z + Math.cos(now + Math.sign(turn) * 0.45) * (hole.r + 1.6) };
      }
    } else if (!lit && ready(f) && (alone || h.id === 0)) {
      [goal, reach, hit] = [f, 1.8, false];
      if (far(f, h) < 2.2) {
        aimAt(h, i, f.x, f.y + 0.8, f.z);
        i.use = w.tick % 60 < 45;
        return;
      }
    } else {
      const a = Math.atan2(h.x - b.x, h.z - b.z), o = { x: b.x + Math.sin(a) * 13, z: b.z + Math.cos(a) * 13 }, d = far(o, home) || 1, k = Math.min(1, 27 / d);
      [goal, reach, hit] = [{ x: home.x + (o.x - home.x) * k, z: home.z + (o.z - home.z) * k }, 1.5, false];
    }
  } else [goal, reach] = [b.shades.find((s) => s.real && s.gone <= 0) ?? b, 2.8];
  const away = far(goal, h), near = far(b, h);
  const burns = [
    ...b.marks.map((m) => ({ x: m.x, z: m.z, r: 2.6 })),
    ...b.waves.filter((v) => v.kind === "pool" || v.kind === "trail").map((v) => ({ x: v.x, z: v.z, r: v.dx + 0.5 })),
    ...(kind === "titan" ? b.pours.map((at, k) => ({ ...under(home, k * 2), r: w.time - at < CALL.wait + CALL.last ? 4.6 : 0 })) : []),
    ...b.limbs.filter((l) => l.state === "rise").map((l) => {
      const dx = Math.sin(l.yaw), dz = Math.cos(l.yaw), a = Math.max(0, Math.min(11, (h.x - l.x) * dx + (h.z - l.z) * dz));
      return { x: l.x + dx * a, z: l.z + dz * a, r: 1.9 };
    }),
  ].find((m) => far(m, h) < m.r);
  if (burns && b.mood !== "flood") return walk(h.x + (h.x - burns.x || 0.1) * 5, h.z + (h.z - burns.z) * 5);
  if ((kind === "titan" || kind === "colosse") && b.mood === "slam" && b.t < 1.4 && near < 9) return walk(2 * h.x - b.x, 2 * h.z - b.z);
  walk(goal.x, goal.z, away > 4);
  if (away <= reach) i.my = 0;
  i.light = hit && away < reach + 0.6;
  const ring = b.waves.some((v) => v.kind === "ring" && Math.abs(far(h, v) - v.t * v.dx) < 1.6), swept = (b.mood === "swing" || b.mood === "sweep") && b.t > 0.55 && b.t < 0.9 && near < 7;
  i.dodge = (ring || swept) && h.stamina > 14 && !h.act;
}
