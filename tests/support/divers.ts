// Divers played by the computer, through the same controls as people.
import { ITEMS } from "../../src/originals/mortes-eaux/defs";
import { cellAt, cellCenter, findPath, floorAt, freeCell, sees } from "../../src/originals/mortes-eaux/hotel";
import { bagSize, bagUsed, DT, eyeOf, idle, leverAt, step, type Intent, type Player, type World } from "../../src/originals/mortes-eaux/sim";

export interface Brain {
  /** 0: ignores the residents. 1: reacts to each of them properly. */
  skill: number;
  path: number[];
  leg: number;
  plan: number;
  goal: { x: number; z: number; item: number; kind: string } | null;
  stuck: number;
  last: { x: number; z: number };
  skip: Map<number, number>;
  lurk: number;
  cooldown: number;
}
export const brain = (skill = 1): Brain => ({ skill, path: [], leg: 0, plan: 0, goal: null, stuck: 0, last: { x: 0, z: 0 }, skip: new Map(), lurk: 0, cooldown: 0 });

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const aimAt = (p: Player, x: number, z: number) => wrap(Math.atan2(-(x - p.x), -(z - p.z)) - p.yaw);

export function think(w: World, id: number, b: Brain): Intent {
  const p = w.players[id], out = idle(), { nav } = w.hotel;
  if (p.state === "held") {
    // People press about six times a second.
    out.use = b.skill > 0 && Math.floor(w.time * 6) % 2 === 0;
    return out;
  }
  if (p.state !== "up") return out;
  b.plan -= DT;
  b.cooldown -= DT;
  const mate = w.players[1 - id], boat = { x: w.hotel.entrance.x + (id ? 0.5 : -0.5), z: 7.7 };
  const full = bagUsed(w, p) >= bagSize(w) - 0;
  const depth = p.z > -3 ? 0 : -p.z;
  const left = (1 - w.tide) * w.night.length / w.rush;
  const late = left < 34 + depth * 1.25 || (w.water > -0.1 && p.z < -12) || p.air < 0.55;
  if (b.plan <= 0) {
    b.plan = 0.8;
    b.goal = null;
    if ((mate?.state === "down" || mate?.state === "held") && left > 40) b.goal = { x: mate.x, z: mate.z, item: -1, kind: "ally" };
    else if (p.heavy >= 0 || full || late || (p.battery < 0.12 && p.bag.length)) b.goal = { ...boat, item: -1, kind: "boat" };
    else {
      const start = freeCell(nav, p.x, p.z);
      const best = w.items.filter((i) => !i.banked && i.bag < 0 && i.thief < 0 && (b.skip.get(i.id) ?? 0) < w.time && bagUsed(w, p) + (ITEMS[i.kind].heavy ? 0 : ITEMS[i.kind].bulk) <= bagSize(w))
        .map((i) => {
          const def = ITEMS[i.kind], wet = w.water - floorAt(w.hotel, i.x, i.z), far = Math.hypot(i.x - p.x, i.z - p.z);
          let worth = i.kind === "key" ? 60 : i.kind === "helmet" ? 400 : i.value / Math.max(1, def.bulk);
          if (def.heavy) worth = p.bag.length ? 0 : i.value / 4;
          if (def.heavy && i.held.length) worth = p.bag.length > 2 ? 0 : 500;
          if (i.kind === "pearl") worth = w.haul >= w.quota * 0.25 || w.tide > 0.2 ? 5000 : 0;
          if (wet > 0.9) worth *= 0.25;
          const rival = mate?.state === "up" && !def.heavy ? Math.max(0, 9 - Math.hypot(i.x - mate.x, i.z - mate.z)) : 0;
          return { i, s: worth / (8 + far + rival * 2) };
        }).filter((o) => o.s > 0).sort((a, c) => c.s - a.s).slice(0, 5);
      for (const { i } of best) {
        const to = freeCell(nav, i.x, i.z), path = findPath(nav, start, to, (d) => (w.doors[d].locked && !p.bag.some((k) => w.items[k].link === d && w.items[k].kind === "key") ? Infinity : 1));
        if (path) {
          b.goal = { x: i.x, z: i.z, item: i.id, kind: "item" };
          break;
        }
        b.skip.set(i.id, w.time + 25);
      }
      const quotaMet = w.haul >= w.quota * 1.35 && (!w.night.pearl || w.items.some((i) => i.kind === "pearl" && i.banked));
      if (!b.goal || quotaMet) b.goal = { ...boat, item: -1, kind: "boat" };
      if (p.aboard && b.goal.kind === "boat" && !p.bag.length) {
        const l = leverAt(w);
        b.goal = { x: l.x, z: l.z, item: -1, kind: w.players.every((o) => o.aboard || o.state === "wisp") ? "lever" : "boat" };
      }
    }
    if (b.goal) {
      const door = (d: number) => (w.doors[d].locked && !p.bag.some((k) => w.items[k].link === d && w.items[k].kind === "key") ? Infinity : 1);
      b.path = findPath(nav, freeCell(nav, p.x, p.z), freeCell(nav, b.goal.x, b.goal.z), door) ?? [];
      b.leg = Math.min(2, b.path.length - 1);
    }
  }
  if (Math.hypot(p.x - b.last.x, p.z - b.last.z) > 0.6) {
    b.last = { x: p.x, z: p.z };
    b.stuck = 0;
  } else b.stuck += DT;

  // --- Residents ---
  let flee: { x: number; z: number } | null = null, still = false, sneak = false, look: { x: number; z: number } | null = null, back = false, shun: { x: number; z: number } | null = null, dark = false, pay = false;
  if (b.skill > 0) for (const m of w.monsters) {
    if (m.mood === "gone" || m.mood === "retreat") continue;
    const d = Math.hypot(m.x - p.x, m.z - p.z), clear = d < 20 && sees(w.hotel, p.x, p.z, m.x, m.z, w.shut);
    if (m.kind === "listener") {
      if (m.mood === "hunt" && m.prey === id && d < 7 && p.quiet < 1.2) flee = m;
      else if (d < 5) still = true;
      else if (d < 12 || (m.mood === "listen" && d < 20)) sneak = true;
    } else if (m.kind === "bellboy" && clear && d < 9) {
      look = m;
      back = d < 5;
    } else if (m.kind === "double" && clear && d < 11 && m.prey === id) {
      look = m;
      still = d > 3;
      back = d < 3.4;
      if (m.mood === "lunge") flee = m;
    } else if (m.kind === "bride") {
      // Never in front of the eyes, and keep walking.
      if ((m.mood === "weep" && clear && d < 14) || ((m.mood === "stalk" || m.mood === "breath") && m.prey === id)) shun = m;
    } else if (m.kind === "arms") {
      if (d < 1.9 && m.mood === "hang") sneak = true;
    } else if (m.kind === "watcher") {
      if ((clear && d < 13) || (m.mood === "hunt" && d < 9)) dark = true;
      if (m.mood === "hunt" && d < 5) flee = m;
      else if (clear && d < 5) sneak = true;
    } else if (m.kind === "mask") {
      if (m.mood === "beg" && m.prey === id && p.bag.length && b.cooldown <= 0) {
        pay = true;
        b.cooldown = 1.5;
      } else if (m.prey === id && d < 3 && !p.bag.length) flee = m;
    } else if (m.kind === "eel" && m.mood === "hunt" && m.prey === id) still = d > 2;
  }
  if (still && (b.lurk += DT) > 9) still = false;
  if (!still) b.lurk = Math.max(0, b.lurk - DT * 0.5);
  if (late && left < 40) still = sneak = false;

  let at = b.goal ? { x: b.goal.x, z: b.goal.z } : { x: p.x, z: p.z };
  if (b.path.length) {
    b.leg = Math.min(b.leg, b.path.length - 1);
    let c = cellCenter(nav, b.path[b.leg]);
    while (b.leg < b.path.length - 1 && Math.hypot(c.x - p.x, c.z - p.z) < 0.5) c = cellCenter(nav, b.path[++b.leg]);
    if (b.leg < b.path.length - 1) at = c;
  }
  if (flee) {
    const f = flee as { x: number; z: number }, dx = p.x - f.x, dz = p.z - f.z, n = Math.hypot(dx, dz) || 1;
    // Keep going if the way leads away from it, otherwise turn round.
    if ((at.x - p.x) * dx + (at.z - p.z) * dz < 0) {
      const k = freeCell(nav, p.x + (dx / n) * 3, p.z + (dz / n) * 3);
      if (k >= 0) at = cellCenter(nav, k);
      if (cellAt(nav, p.x, p.z) === k) at = boat;
    }
    out.run = true;
  }
  const dist = b.goal ? Math.hypot(b.goal.x - p.x, b.goal.z - p.z) : 9;
  if (shun) {
    const s = shun as { x: number; z: number }, off = wrap(Math.atan2(-(at.x - p.x), -(at.z - p.z)) - Math.atan2(-(s.x - p.x), -(s.z - p.z)));
    if (Math.abs(off) < 1.2) look = { x: 2 * p.x - s.x, z: 2 * p.z - s.z };
  }
  out.drop = pay;
  const facingGoal = look ?? (b.goal && dist < 1.7 && b.goal.kind !== "boat" ? b.goal : at);
  const turn = aimAt(p, facingGoal.x, facingGoal.z);
  out.turn = Math.max(-7 * DT, Math.min(7 * DT, turn));
  const item = b.goal && b.goal.item >= 0 ? w.items[b.goal.item] : null;
  const pitch = item && dist < 2 ? Math.atan2(item.y + 0.1 - eyeOf(p), Math.max(0.35, dist)) : b.goal?.kind === "ally" && dist < 2.2 ? -0.7 : 0;
  out.tilt = Math.max(-4 * DT, Math.min(4 * DT, pitch - p.pitch));

  const dx = at.x - p.x, dz = at.z - p.z, n = Math.hypot(dx, dz);
  const near = b.goal && (b.goal.kind === "item" ? dist < 0.75 : b.goal.kind === "ally" ? dist < 1.1 : b.goal.kind === "lever" ? dist < 0.9 : dist < 0.4);
  if (!still && !near && n > 0.05) {
    const f = { x: -Math.sin(p.yaw), z: -Math.cos(p.yaw) };
    out.my = (dx * f.x + dz * f.z) / n;
    out.mx = (-dx * f.z + dz * f.x) / n;
    if (back && !flee) {
      out.my = -1;
      out.mx = 0;
    }
  }
  if (late || (b.goal?.kind === "ally" && !sneak) || (b.goal?.kind === "boat" && b.skill < 1)) out.run ||= p.stamina > 0.3 || p.running;
  if (sneak !== p.crouch && !still && !p.swim && p.heavy < 0 && b.cooldown <= 0 && !out.run) {
    out.crouch = true;
    b.cooldown = 1;
  }
  if (p.under && w.water - p.y > 1.5 && p.crouch && b.cooldown <= 0) {
    out.crouch = true;
    b.cooldown = 1;
  }
  // --- Hands ---
  const t = p.target;
  const press = () => (out.use = !p.spent);
  if (t?.type === "door") {
    const d = w.hotel.doors[t.id], on = b.path.slice(b.leg, b.leg + 5).some((k) => nav.door[k] === t.id + 1);
    if (!w.doors[t.id].open && on) press();
    else if (!w.doors[t.id].open && Math.hypot(d.x - p.x, d.z - p.z) < 0.6) press();
  }
  if (t?.type === "ally") press();
  if (t?.type === "item" && p.heavy < 0) {
    const it = w.items[t.id];
    if (t.id === b.goal?.item || (!ITEMS[it.kind].heavy && bagUsed(w, p) + ITEMS[it.kind].bulk <= bagSize(w))) press();
  }
  if (t?.type === "lever" && b.goal?.kind === "lever") press();
  if (item && dist < 1.4 && t && t.type === "item" && t.id === item.id) b.plan = Math.min(b.plan, 0.25);
  if (b.stuck > 4) {
    // Shuffle around, then forget about it.
    out.mx = Math.sin(w.time * 5);
    out.my = Math.cos(w.time * 3);
    if (b.stuck > 6 && b.goal) {
      if (b.goal.item >= 0) b.skip.set(b.goal.item, w.time + 30);
      if (p.heavy >= 0) out.drop = b.stuck > 9;
      b.plan = 0;
      if (b.stuck > 9.2) b.stuck = 0;
    }
  }
  if (p.lamp === dark && p.battery > 0) out.lamp = true;
  return out;
}

export function playNight(w: World, skills: number[], each?: (w: World) => void) {
  const brains = skills.map(brain);
  for (let i = 0; i < 60 * 620 && !w.outcome; i++) {
    step(w, w.players.map((_, id) => think(w, id, brains[id])));
    each?.(w);
    w.events.length = 0;
  }
  return w.outcome;
}
