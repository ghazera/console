// Combat system: blows, arrows and what they reach.
import { item, type ItemId, type Weapon } from "../data/items";
import { abs, atan2, cos, hypot, max, min, sin, wrap } from "../world/noise";
import { count, take, wearOut } from "./bag";
import { batter } from "./build";
import { hurtBeast, hurtHero } from "./harm";
import { growthNear, strike } from "./nature";
import { NODES } from "../data/nodes";
import { CREATURES } from "../data/creatures";
import { hitStag } from "./stag";
import { hitWarden } from "./wardens";
import { emit, flair, held, train, type Hero, type World } from "./state";

const FIST: Weapon = { damage: 6, harm: "blunt", reach: 1.6, arc: 0.7, swing: "slash", windup: 0.14, recover: 0.24, cost: 5, push: 1 };
export const weaponOf = (h: Hero): Weapon => {
  const s = held(h);
  return (s && item(s.id).weapon) || FIST;
};
/** Everything in front of the hero within the arc of the weapon. */
export function sweep(w: World, h: Hero, power: number, wide = 1) {
  const arm = weaponOf(h), reach = arm.reach * (wide > 1 ? 1.12 : 1), arc = min(3.2, arm.arc * wide), fx = sin(h.yaw), fz = cos(h.yaw), chest = h.y + 1.1;
  const damage = arm.damage * power * (1 + flair(h, "fight") * 0.5) * (0.92 + w.dice.roll() * 0.16);
  let touched = false;
  const facing = (x: number, z: number) => abs(wrap(atan2(x - h.x, z - h.z) - h.yaw)) < arc;
  for (const b of w.beasts) {
    const d = hypot(b.x - h.x, b.z - h.z);
    if (b.mood === "dead" || b.pet || d > reach + b.radius || (d > b.radius + 0.4 && !facing(b.x, b.z)) || b.y > chest + 1.4 || b.y + b.height < h.y - 0.6) continue;
    hurtBeast(w, b, damage, arm.harm, h.id, h, arm.push * power, { x: b.x - fx * b.radius, y: max(b.y + 0.2, min(b.y + b.height, chest)), z: b.z - fz * b.radius });
    touched = true;
  }
  if (hitStag(w, damage, arm.harm, h.id, { x: h.x + fx * reach * 0.8, y: chest, z: h.z + fz * reach * 0.8 }, 1.1)) touched = true;
  if (hitWarden(w, damage, arm.harm, h.id, { x: h.x + fx * reach * 0.8, y: chest, z: h.z + fz * reach * 0.8 }, 1.1)) touched = true;
  // Tools bite into the closest trunk or rock.
  if (!touched) {
    let best: { g: Parameters<typeof strike>[2]; d: number } | null = null;
    growthNear(w, h.x, h.z, reach + 2.2, (g, d) => {
      const def = NODES[g.kind], edge = d - def.radius * g.scale;
      if (def.tool === "hand" || edge > reach - 0.3 || !(facing(g.x, g.z) || edge < 0.5) || abs(g.y - h.y) > 3) return;
      if (!best || edge < best.d) best = { g, d: edge };
    });
    if (best) {
      const { g } = best as { g: Parameters<typeof strike>[2] }, a = atan2(g.x - h.x, g.z - h.z), r = hypot(g.x - h.x, g.z - h.z) - NODES[g.kind].radius * g.scale, at = { x: h.x + sin(a) * r, y: h.y + (NODES[g.kind].tree ? 1.05 : 0.6), z: h.z + cos(a) * r };
      const tool = NODES[g.kind].tool as "chop" | "mine", tier = (tool === "chop" ? arm.chop : arm.mine) ?? 0;
      strike(w, h, g, tool, tier, (10 + tier * 9) * power, at);
      wearOut(w, h);
      return true;
    }
  }
  if (!touched) {
    // Ruins ring, pieces take it: the hammer is there to remove them.
    const hit = w.space.ray(h.x, chest, h.z, fx, 0, fz, reach);
    if (hit) {
      const p = hit.solid && hit.solid.tag > 0 ? w.pieces.get(hit.solid.tag) : null;
      if (p && p.piece !== "chest") batter(w, p, damage * 0.4, false);
      emit(w, "dull", hit, h.id, 0.6);
    }
  } else wearOut(w, h);
  if (touched) train(w, h, "fight", 5);
  return touched;
}
const QUIVER: ItemId[] = ["ironarrow", "emberarrow", "arrow"];
export const nockable = (h: Hero) => (held(h)?.id === "nailer" && count(h.bag, "nail") > 0 ? "nail" : (QUIVER.find((id) => count(h.bag, id) > 0) ?? null));
export function loose(w: World, h: Hero) {
  const s = held(h), bow = s && item(s.id).bow, arrow = nockable(h);
  if (!bow || !arrow) return;
  if (w.rules.mode !== "creative") take(h.bag, arrow, 1);
  const k = 0.35 + 0.65 * h.charge, cp = cos(h.eyePitch), dx = sin(h.eyeYaw) * cp, dy = sin(h.eyePitch), dz = cos(h.eyeYaw) * cp;
  // The arrow leaves the bow but goes where the eye points.
  const eye = { x: h.x, y: h.y + 1.62, z: h.z }, far = w.space.ray(eye.x, eye.y, eye.z, dx, dy, dz, 70), t = max(6, far?.t ?? 70);
  const from = { x: h.x + cos(h.eyeYaw) * -0.25 + dx * 0.5, y: h.y + 1.45, z: h.z + sin(h.eyeYaw) * 0.25 + dz * 0.5 };
  const ax = eye.x + dx * t - from.x, ay = eye.y + dy * t - from.y, az = eye.z + dz * t - from.z, l = hypot(ax, ay, az), speed = bow.speed * (0.45 + 0.55 * h.charge), wobble = (1 - h.charge) * 0.05 * (1 - flair(h, "aim"));
  const vx = (ax / l) * speed + (w.dice.roll() - 0.5) * wobble * speed, vy = (ay / l) * speed + (4.6 * t) / speed / (t > 30 ? 1.6 : 1), vz = (az / l) * speed + (w.dice.roll() - 0.5) * wobble * speed;
  w.shots.push({ id: ++w.serial, ...from, vx, vy, vz, t: 0, damage: (bow.damage + item(arrow).arrow!.damage) * k * (1 + flair(h, "aim") * 0.5), fire: !!item(arrow).arrow!.fire, by: h.id, spark: false, still: false, id_: arrow });
  emit(w, "bow", h, h.id, h.charge);
  wearOut(w, h);
}
export function tickShots(w: World, dt: number) {
  for (let i = w.shots.length - 1; i >= 0; i--) {
    const s = w.shots[i];
    s.t += dt;
    if (s.still ? s.t > 40 : s.t > 6) {
      w.shots.splice(i, 1);
      continue;
    }
    if (s.still) continue;
    if (!s.spark) s.vy -= 9.2 * dt;
    const l = hypot(s.vx, s.vy, s.vz), step = l * dt, dx = s.vx / l, dy = s.vy / l, dz = s.vz / l;
    const near = (x: number, y: number, z: number, r: number, tall: number) => {
      const t = max(0, min(step, (x - s.x) * dx + (z - s.z) * dz)), px = s.x + dx * t, py = s.y + dy * t, pz = s.z + dz * t;
      return hypot(px - x, pz - z) < r && py > y - 0.15 && py < y + tall + 0.15;
    };
    let gone = false;
    if (s.by >= 0) {
      for (const b of w.beasts) if (b.mood !== "dead" && !b.pet && near(b.x, b.y, b.z, b.radius + 0.12, b.height)) {
        const head = s.y > b.y + b.height * 0.72;
        hurtBeast(w, b, s.damage * (head ? 1.5 : 1), "pierce", s.by, { x: s.x - dx, z: s.z - dz }, 2, { x: s.x, y: s.y, z: s.z });
        if (s.fire && !CREATURES[b.kind].machine) b.burn = max(b.burn, 5);
        train(w, w.heroes[s.by], "aim", 12);
        gone = true;
        break;
      }
      if (!gone && hitStag(w, s.damage, "pierce", s.by, { x: s.x + dx * step, y: s.y + dy * step, z: s.z + dz * step }, 0.35, true)) {
        train(w, w.heroes[s.by], "aim", 12);
        gone = true;
      }
      if (!gone && hitWarden(w, s.damage, "pierce", s.by, { x: s.x + dx * step, y: s.y + dy * step, z: s.z + dz * step }, 0.35, true)) {
        train(w, w.heroes[s.by], "aim", 12);
        gone = true;
      }
    } else for (const h of w.heroes) if (h.here && h.state !== "dead" && h.state !== "down" && near(h.x, h.y, h.z, h.radius + 0.15, h.height)) {
      hurtHero(w, h, s.damage, s.harm ?? "shock", { x: s.x - dx * 2, z: s.z - dz * 2 }, s.harm === "blunt" ? 6 : 2, s.harm ? s.gives : "shock");
      emit(w, s.harm === "blunt" ? "slagfall" : s.harm === "pierce" ? "arrow" : "zap", s, h.id, 0.5);
      gone = true;
      break;
    }
    if (gone) {
      w.shots.splice(i, 1);
      continue;
    }
    const hit = w.space.ray(s.x, s.y, s.z, dx, dy, dz, step + 0.05);
    if (hit) {
      s.x = hit.x;
      s.y = hit.y;
      s.z = hit.z;
      emit(w, s.spark && (s.harm ?? "shock") === "shock" ? "zap" : s.harm === "blunt" ? "slagfall" : "arrow", hit, s.by, s.harm === "blunt" ? 0.5 : 1);
      if (s.spark) w.shots.splice(i, 1);
      else {
        s.still = true;
        s.t = 0;
      }
      continue;
    }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.z += s.vz * dt;
    if (s.y < w.land.waterAt(s.z)) {
      emit(w, "splash", s, -1, 0.2);
      w.shots.splice(i, 1);
    }
  }
}
