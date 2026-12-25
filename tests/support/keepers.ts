// How two explorers bring down the keepers of the three lower halls, through their own controls.
import { WARDENS, call, CALL, under, type WardenKind } from "../../src/originals/monolith/sim/wardens";
import { make } from "../../src/originals/monolith/sim/bag";
import type { Hero, Intent, World } from "../../src/originals/monolith/sim/state";
import { wrap } from "./explorers";

type Spot = { x: number; z: number };
const far = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.z - b.z);
export function readyFor(w: World, kind: WardenKind) {
  const home = w.land.site(WARDENS[kind].site);
  for (const h of w.heroes) {
    const x = home.x + (h.id ? 2 : -2), z = home.z + 19, y = w.space.floorAt(x, z, home.level + 3).y;
    Object.assign(h, { x, z, y, airFrom: y, yaw: Math.PI, eyeYaw: Math.PI, health: 230 });
    h.bag[0] = make("blackpike");
    h.gear.body = make("silksuit");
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
      [goal, reach, hit] = [{ x: b.x + Math.sin(a) * 12, z: b.z + Math.cos(a) * 12 }, 1.5, false];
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
  if (kind === "titan" && b.mood === "slam" && b.t < 1.4 && near < 9) return walk(2 * h.x - b.x, 2 * h.z - b.z);
  walk(goal.x, goal.z, away > 4);
  if (away <= reach) i.my = 0;
  i.light = hit && away < reach + 0.6;
  const ring = b.waves.some((v) => v.kind === "ring" && Math.abs(far(h, v) - v.t * v.dx) < 1.6), swept = (b.mood === "swing" || b.mood === "sweep") && b.t > 0.55 && b.t < 0.9 && near < 7;
  i.dodge = (ring || swept) && h.stamina > 14 && !h.act;
}
