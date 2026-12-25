// The residents. Each breaks one habit: the Listener punishes noise, the bellboy
// punishes looking away and the bride punishes looking, the double punishes trust,
// the eel haste, the arms walking tall, the watcher light, the mask greed.
import { ITEMS, type MonsterKind } from "./defs";
import { cellAt, cellCenter, findPath, floorAt, freeCell, LOW, NAV, sees, slide, tileAt } from "./hotel";
import { capture, DT, emit, eyeOf, facing, lampOn, noise, offAxis, reachable, refreshDoors, seize, type Item, type Player, type World } from "./sim";

export type Mood = "asleep" | "roam" | "listen" | "alert" | "hunt" | "smash" | "search" | "retreat" | "lure" | "lunge" | "gone"
  | "weep" | "stalk" | "breath" | "hang" | "sated" | "beg" | "eat" | "carry" | "flee";
export const KINDS: MonsterKind[] = ["listener", "bellboy", "double", "eel", "bride", "arms", "watcher", "mask", "crab"];
export interface Monster {
  id: number;
  kind: MonsterKind;
  x: number;
  y: number;
  z: number;
  yaw: number;
  mood: Mood;
  /** Seconds in the current mood. */
  clock: number;
  goal: { x: number; z: number } | null;
  path: number[];
  leg: number;
  think: number;
  prey: number;
  speed: number;
  stride: number;
  /** Bellboy and bride: watched right now. */
  watched: boolean;
  /** 0..1. Double: light it took. Bride: stares she took. Watcher: how sure it is of a glow. */
  burn: number;
  door: number;
  wait: number;
  /** 0..1, for the view: how visible the thing is. */
  body: number;
  anger: number;
  /** Item in its claws, or -1. */
  loot: number;
}

export function wake(w: World, kind: MonsterKind, count = 1) {
  const first = !w.monsters.some((m) => m.kind === kind);
  for (let n = w.monsters.filter((m) => m.kind === kind).length; n < count; n++) {
    const at = kind === "arms" ? hook(w) : kind === "crab" ? den(w) : hideout(w, kind, 15);
    if (!at) return;
    const hides = ["bellboy", "double", "bride"].includes(kind);
    w.monsters.push({
      id: w.monsters.length, kind, ...at, y: floorAt(w.hotel, at.x, at.z), yaw: w.rng.range(-3, 3), mood: hides ? "gone" : kind === "arms" ? "hang" : "roam", clock: 0, goal: null, path: [], leg: 0, think: w.rng.range(0, 0.4),
      prey: -1, speed: 0, stride: 0, watched: false, burn: 0, door: -1, wait: 0, body: hides ? 0 : 1, anger: 0, loot: -1,
    });
    if (first && !n && kind !== "arms" && kind !== "crab") emit(w, "wake", at, -1, KINDS.indexOf(kind));
  }
}
/** Beside the middle of a corridor: one can duck, or hug the other wall. */
function hook(w: World) {
  const { hotel } = w, taken = w.monsters.filter((m) => m.kind === "arms");
  for (let i = 0; i < 80; i++) {
    const room = w.rng.pick(hotel.rooms.filter((o) => o.kind === "corridor" && Math.max(o.w, o.h) > 3)), wide = room.w > room.h;
    const along = w.rng.range(1.2, Math.max(room.w, room.h) - 1.2), side = w.rng.chance(0.5) ? 0.55 : -0.55;
    const x = (room.c + (wide ? along : 0.5)) * 3 + (wide ? 0 : side), z = -(room.r + (wide ? 0.5 : along)) * 3 + (wide ? side : 0);
    if (Math.hypot(x - hotel.entrance.x, z) < 9 || taken.some((o) => gap(o, { x, z }) < 7)) continue;
    // Not over the steps, nor right at a door that opens under them.
    const y = floorAt(hotel, x, z);
    if ((y !== 0 && y !== LOW) || hotel.doors.some((d) => Math.hypot(d.x - x, d.z - z) < 1.7)) continue;
    return { x, z };
  }
  return null;
}
function den(w: World) {
  const { nest, nav } = w.hotel, k = freeCell(nav, nest.x + w.rng.range(-1.2, 1.2), nest.z + w.rng.range(-1.2, 1.2));
  return k < 0 ? null : cellCenter(nav, k);
}

/** Where each resident may stand. */
function allowed(w: World, kind: MonsterKind) {
  const { nav } = w.hotel, inside = (k: number) => cellCenter(nav, k).z < -0.6;
  if (kind === "eel") return (k: number) => inside(k) && w.water - nav.floor[k] > 0.4;
  if (kind === "crab") return inside;
  const deep = kind === "listener" ? 1.5 : kind === "watcher" ? 1.7 : kind === "mask" ? 1.35 : 1.15;
  return (k: number) => inside(k) && w.water - nav.floor[k] < deep;
}
const alone = ["bellboy", "double", "bride"];
function hideout(w: World, kind: MonsterKind, away: number) {
  const { nav } = w.hotel, ok = allowed(w, kind), alive = w.players.filter((p) => p.state !== "wisp" && p.z < 1);
  let best: { x: number; z: number } | null = null, score = -1;
  for (let i = 0; i < 60; i++) {
    const k = Math.floor(w.rng.next() * nav.free.length);
    if (!nav.free[k] || !ok(k)) continue;
    const p = cellCenter(nav, k), room = w.hotel.rooms[tileAt(w.hotel, p.x, p.z)];
    if (!room || room.locked || room.kind === "lobby") continue;
    const d = Math.min(40, ...alive.map((o) => Math.hypot(o.x - p.x, o.z - p.z)));
    const seen = alive.some((o) => sees(w.hotel, o.x, o.z, p.x, p.z, w.shut));
    const s = Math.min(d, away + 6) - (seen ? 30 : 0) + w.rng.next() * 3;
    if (s > score) {
      score = s;
      best = p;
    }
  }
  return best;
}

function go(w: World, m: Monster, x: number, z: number, doorCost: number) {
  const { nav } = w.hotel, ok = allowed(w, m.kind);
  const from = freeCell(nav, m.x, m.z), to = freeCell(nav, x, z, ok);
  m.think = 0.45;
  if (from < 0 || to < 0) return false;
  const price = (d: number) => (w.doors[d].open || w.doors[d].broken ? 0 : w.doors[d].locked ? Infinity : doorCost);
  const path = findPath(nav, from, to, price, (k) => ok(k) || k === from);
  m.path = path ?? [];
  m.leg = Math.min(1, m.path.length - 1);
  m.goal = path ? { x, z } : null;
  return !!path;
}
/** Walks along the path; returns the closed door in the way, if any. */
function walk(w: World, m: Monster, speed: number, grip = 6): number {
  const { nav } = w.hotel;
  let vx = 0, vz = 0;
  if (m.path.length && m.leg < m.path.length) {
    let at = cellCenter(nav, m.path[m.leg]);
    while (m.leg < m.path.length - 1 && Math.hypot(at.x - m.x, at.z - m.z) < NAV * 0.85) at = cellCenter(nav, m.path[++m.leg]);
    const door = nav.door[m.path[m.leg]] - 1;
    if (door >= 0 && !w.doors[door].open && !w.doors[door].broken) {
      m.speed += (0 - m.speed) * 0.2;
      const d = w.hotel.doors[door];
      if (Math.hypot(d.x - m.x, d.z - m.z) < 0.95) {
        turn(m, Math.atan2(-(d.x - m.x), -(d.z - m.z)), 5);
        return door;
      }
    }
    // The last leg goes to the exact spot, not the middle of a cell.
    if (m.leg === m.path.length - 1 && m.goal) at = m.goal;
    const dx = at.x - m.x, dz = at.z - m.z, d = Math.hypot(dx, dz);
    if (d > 0.12) {
      vx = dx / d;
      vz = dz / d;
    } else if (m.leg >= m.path.length - 1) m.path = [];
  }
  m.speed += ((vx || vz ? speed : 0) - m.speed) * Math.min(1, DT * grip);
  if (vx || vz) {
    turn(m, Math.atan2(-vx, -vz), 7);
    m.x += vx * m.speed * DT;
    m.z += vz * m.speed * DT;
    slide(w.hotel, m, 0.26, w.shut);
  }
  m.y += (floorAt(w.hotel, m.x, m.z) - m.y) * Math.min(1, DT * 10);
  m.stride += m.speed * DT;
  return -1;
}
function turn(m: Monster, yaw: number, rate: number) {
  const d = Math.atan2(Math.sin(yaw - m.yaw), Math.cos(yaw - m.yaw));
  m.yaw += d * Math.min(1, DT * rate);
}
const mood = (m: Monster, next: Mood) => {
  m.mood = next;
  m.clock = 0;
};
const gap = (m: Monster, p: { x: number; z: number }) => Math.hypot(p.x - m.x, p.z - m.z);
const nearest = (w: World, m: Monster, ok: (p: Player) => boolean) => w.players.filter((p) => reachable(w, p) && ok(p)).sort((a, b) => gap(m, a) - gap(m, b))[0];
function wander(w: World, m: Monster, doorCost: number) {
  // Drifts towards the divers without knowing where they are.
  const lure = w.players.filter((p) => reachable(w, p))[0], { nav } = w.hotel, ok = allowed(w, m.kind);
  let best: { x: number; z: number } | null = null, score = Infinity;
  for (let i = 0; i < 14; i++) {
    const k = Math.floor(w.rng.next() * nav.free.length);
    if (!nav.free[k] || !ok(k)) continue;
    const p = cellCenter(nav, k);
    if (w.hotel.rooms[tileAt(w.hotel, p.x, p.z)]?.locked) continue;
    const s = Math.abs(gap(m, p) - 11) + (lure ? Math.hypot(lure.x - p.x, lure.z - p.z) * ((m.kind === "watcher" ? 0.7 : 0.35) + w.night.menace * 0.35) : 0) + w.rng.next() * 9;
    if (s < score) {
      score = s;
      best = p;
    }
  }
  if (best) go(w, m, best.x, best.z, doorCost);
}
function openDoor(w: World, id: number) {
  w.doors[id].open = true;
  refreshDoors(w);
  const d = w.hotel.doors[id];
  emit(w, "door", { x: d.x, y: d.floor, z: d.z });
}

const ACTS: Record<MonsterKind, (w: World, m: Monster) => void> = { listener, bellboy, double, eel, bride, arms, watcher, mask, crab };
export function stepMonsters(w: World) {
  for (const n of w.night.monsters) if (w.tide >= n.at && w.mercy <= 0) wake(w, n.kind, n.count);
  for (const m of w.monsters) {
    m.clock += DT;
    m.think -= DT;
    if (w.mercy > 14.8 && m.mood !== "gone" && m.kind !== "arms" && m.kind !== "crab" && m.mood !== "retreat") mood(m, "retreat");
    if (m.mood === "retreat") retreat(w, m);
    else ACTS[m.kind](w, m);
  }
  // Fear feeds the picture and the heartbeat; it never touches the controls.
  for (const p of w.players) {
    let fear = p.state === "caught" ? 1 : p.state === "held" ? 0.9 : 0;
    if (p.state === "up") for (const m of w.monsters) {
      if (m.mood === "gone" || m.mood === "asleep" || m.mood === "sated") continue;
      const d = gap(m, p), near = Math.max(0, 1 - d / (m.kind === "listener" ? 15 : m.kind === "arms" ? 4 : m.kind === "crab" ? 3 : 11));
      const hunting = ["hunt", "lunge", "smash", "stalk", "breath", "beg"].includes(m.mood) && (m.prey === p.id || m.kind === "listener");
      fear = Math.max(fear, near * (hunting ? 1 : 0.62) + (hunting && d < 16 ? 0.25 : 0));
    }
    if (p.air < 0.3) fear = Math.max(fear, 0.8);
    p.fear += (Math.min(1, fear) - p.fear) * Math.min(1, DT * (fear > p.fear ? 3 : 0.6));
  }
}

/** After a capture everyone gets time to come and help. */
function retreat(w: World, m: Monster) {
  if (alone.includes(m.kind)) {
    m.body = Math.max(0, m.body - DT * 1.6);
    if (m.body <= 0) {
      mood(m, "gone");
      m.wait = 16;
    }
    return;
  }
  if (m.clock > 1.2 && !m.path.length && m.think <= 0) {
    const at = hideout(w, m.kind, 18);
    if (at) go(w, m, at.x, at.z, 1);
    m.think = 1;
  }
  if (m.clock > 1.2) {
    const door = walk(w, m, m.kind === "eel" ? 4 : 2.6);
    if (door >= 0) openDoor(w, door);
  }
  if (m.clock > 11) mood(m, "roam");
}

// --- The Listener -----------------------------------------------------------
/** Blind. It hears through the horn it has for a head, best when its music stops. */
function listener(w: World, m: Monster) {
  const { hotel } = w, fierce = w.night.menace + (w.pearlLifted ? 0.3 : 0);
  const ear = m.mood === "listen" ? 1.7 : m.mood === "hunt" || m.mood === "search" ? 1.35 : 1;
  let heard: { x: number; z: number; who: number } | null = null, loudest = 0;
  for (const n of w.noises) {
    if (n.z > 0.5) continue;
    const d = Math.hypot(n.x - m.x, n.z - m.z), muffled = d > 2 && !sees(hotel, m.x, m.z, n.x, n.z, w.shut) ? 0.72 : 1;
    const force = (n.radius * ear * muffled) / Math.max(0.5, d);
    if (force > 1 && force > loudest) {
      loudest = force;
      heard = n;
    }
  }
  // Closeness gives you away only if you moved: standing still lets it pass.
  for (const p of w.players) if (reachable(w, p)) {
    const d = gap(m, p), under = p.under && p.low < 0.5 ? 0.6 : 1;
    if (d < 1.05 * under && (p.quiet < 0.5 || (m.mood === "hunt" && m.anger <= 0)) && sees(hotel, m.x, m.z, p.x, p.z, w.shut)) {
      if (w.mercy <= 0) capture(w, p, m);
      return;
    }
  }
  if (heard) {
    const strong = loudest > 1.7 || m.mood === "hunt" || m.mood === "search" || m.mood === "listen";
    if (m.mood !== "smash") {
      if (strong && m.mood !== "hunt") {
        // It straightens up before charging: time to freeze, or to slip away.
        m.anger = m.mood === "search" ? 0.35 : 0.95 - fierce * 0.25;
        mood(m, "hunt");
        emit(w, "heard", m, heard.who);
      } else if (!strong && m.mood !== "alert") mood(m, "alert");
      else if (m.mood === "hunt") m.clock = 0;
    }
    m.prey = heard.who;
    if (!m.goal || Math.hypot(m.goal.x - heard.x, m.goal.z - heard.z) > 0.7 || !m.path.length) go(w, m, heard.x, heard.z, 3);
  }
  // Too deep for it: it climbs back.
  if (w.water - floorAt(hotel, m.x, m.z) > 1.6 && m.mood !== "alert") {
    if (m.think <= 0) {
      const at = hideout(w, "listener", 6);
      if (at) go(w, m, at.x, at.z, 1);
    }
  }
  const speed = { roam: 1.25 + fierce * 0.35, alert: 2.2 + fierce * 0.4, hunt: 3.9 + fierce * 0.55, search: 1.1 }[m.mood as "roam"] ?? 0;
  const wet = 1 - 0.3 * Math.min(1, Math.max(0, w.water - floorAt(hotel, m.x, m.z)));
  const stride = m.stride;
  if (m.mood === "smash") {
    m.wait -= DT;
    if (Math.floor(m.wait / 0.62) !== Math.floor((m.wait + DT) / 0.62)) emit(w, "pound", hotel.doors[m.door]);
    if (m.wait <= 0) {
      w.doors[m.door].broken = true;
      refreshDoors(w);
      emit(w, "smash", hotel.doors[m.door]);
      mood(m, "hunt");
    }
    m.speed = 0;
    return;
  }
  if (m.mood === "listen") {
    m.speed = 0;
    m.yaw += Math.sin(m.clock * 1.7) * DT * 0.9;
    if (m.clock > 3.1) {
      mood(m, "roam");
      emit(w, "waltz", m);
      m.wait = w.rng.range(7, 13) - fierce * 2;
    }
    return;
  }
  if (m.mood === "hunt" && m.anger > 0) {
    m.anger -= DT;
    m.speed = 0;
    if (m.goal) turn(m, Math.atan2(-(m.goal.x - m.x), -(m.goal.z - m.z)), 5);
    return;
  }
  const door = walk(w, m, speed * wet);
  if (door >= 0) {
    if (m.mood === "hunt") {
      m.door = door;
      m.wait = 2.5 - fierce * 0.5;
      mood(m, "smash");
    } else if ((m.anger += DT) > 0.9) {
      m.anger = 0;
      openDoor(w, door);
    }
    return;
  }
  if (Math.floor(stride / 1.15) !== Math.floor(m.stride / 1.15)) emit(w, "stomp", m, -1, m.mood === "hunt" ? 1 : 0.6);
  if (m.mood === "roam") {
    if ((m.wait -= DT) <= 0) {
      mood(m, "listen");
      emit(w, "listen", m);
    } else if (!m.path.length && m.think <= 0) wander(w, m, 2);
  } else if (m.mood === "search") {
    m.yaw += Math.sin(m.clock * 2.3) * DT * 1.6;
    if (m.clock > 5 + fierce * 2) {
      mood(m, "roam");
      m.wait = 6;
      emit(w, "waltz", m);
    }
  } else if (!m.path.length || (m.mood === "hunt" && m.clock > 7)) mood(m, "search");
}

// --- The bellboy ------------------------------------------------------------
/** Half the width of a lamp's beam. */
const cone = (w: World) => (w.upgrades.has("lens") ? 0.66 : 0.5);
/** Is this point really in somebody's sight, with enough light to tell? */
export function watchedBy(w: World, x: number, z: number, y = 1.2): Player | undefined {
  return w.players.find((p) => {
    if (p.state !== "up") return false;
    const d = Math.hypot(x - p.x, z - p.z), off = offAxis(p, x, z);
    if (d > 22 || off > w.fov + Math.min(0.5, 0.3 / Math.max(0.3, d))) return false;
    const lit = d < 3.5 || (lampOn(p) && off < cone(w) && d < 16) || w.power > 0 || w.flares.some((f) => Math.hypot(f.x - x, f.z - z) < 7);
    return lit && Math.abs(p.pitch) < 1.1 && sees(w.hotel, p.x, p.z, x, z, w.shut) && y > -9;
  });
}
function bellboy(w: World, m: Monster) {
  const fierce = w.night.menace;
  if (m.mood === "gone") {
    m.body = 0;
    m.wait -= DT;
    if (m.wait > 0 || w.mercy > 0) return;
    m.wait = 1;
    const prey = w.rng.pick(w.players.filter((p) => reachable(w, p)).concat(w.players.filter((p) => reachable(w, p) && p.heavy >= 0)));
    if (!prey) return;
    const at = around(w, prey, 9, 16, "bellboy");
    if (!at) return;
    Object.assign(m, { ...at, y: floorAt(w.hotel, at.x, at.z), body: 1, prey: prey.id, path: [], anger: 0, speed: 0 });
    mood(m, "hunt");
    emit(w, "ding", m, prey.id);
    return;
  }
  const seen = watchedBy(w, m.x, m.z), burnt = w.flares.some((f) => Math.hypot(f.x - m.x, f.z - m.z) < 4);
  if (seen && !m.watched) emit(w, "spotted", m, seen.id, Math.max(0, 1 - gap(m, seen) / 9));
  m.watched = !!seen;
  // He loses interest in the end, faster when stared at.
  m.anger += DT * (seen ? 1.5 : 1);
  if ((m.anger > 48 + fierce * 16 && !seen) || burnt) {
    emit(w, "vanish", m, -1, 0.5);
    m.body = 0;
    m.wait = burnt ? 38 : w.rng.range(22, 36) - fierce * 8;
    mood(m, "gone");
    return;
  }
  const prey = nearest(w, m, () => true);
  if (!prey) {
    if (!seen) {
      mood(m, "gone");
      m.wait = 6;
    }
    return;
  }
  if (seen) {
    m.speed = 0;
    m.clock = 0;
    return;
  }
  // A blink of grace before he moves again.
  if (m.clock < 0.3) return;
  if (m.think <= 0 || !m.path.length) go(w, m, prey.x, prey.z, 9);
  const stride = m.stride, door = walk(w, m, 3.1 + fierce * 1.1, 20);
  if (door >= 0) {
    if (Math.floor(m.wait) !== Math.floor((m.wait += DT))) emit(w, "ding", w.hotel.doors[door], prey.id, 0.6);
    if (m.wait > 5.5) {
      m.wait = 0;
      openDoor(w, door);
    }
    return;
  }
  m.wait = 0;
  turn(m, Math.atan2(-(prey.x - m.x), -(prey.z - m.z)), 9);
  if (Math.floor(stride / 0.7) !== Math.floor(m.stride / 0.7)) emit(w, "clack", m);
  if (gap(m, prey) < 0.95 && m.clock > 0.45 && w.mercy <= 0 && sees(w.hotel, m.x, m.z, prey.x, prey.z, w.shut)) capture(w, prey, m);
}
/** A dry spot between two distances of a player, out of everyone's sight. */
function around(w: World, p: Player, from: number, to: number, kind: MonsterKind, visible = false) {
  const { nav } = w.hotel, ok = allowed(w, kind);
  for (let i = 0; i < 70; i++) {
    const a = w.rng.range(0, 6.283), d = w.rng.range(from, to), k = cellAt(nav, p.x + Math.cos(a) * d, p.z + Math.sin(a) * d);
    if (k < 0 || !nav.free[k] || !ok(k)) continue;
    const at = cellCenter(nav, k), room = w.hotel.rooms[tileAt(w.hotel, at.x, at.z)];
    if (!room || room.locked) continue;
    if (visible) {
      if (!sees(w.hotel, p.x, p.z, at.x, at.z, w.shut) || offAxis(p, at.x, at.z) < w.fov + 0.15) continue;
      if (w.players.some((o) => o !== p && o.state === "up" && (Math.hypot(o.x - at.x, o.z - at.z) < 7 || sees(w.hotel, o.x, o.z, at.x, at.z, w.shut)))) continue;
    } else if (w.players.some((o) => o.state === "up" && sees(w.hotel, o.x, o.z, at.x, at.z, w.shut))) continue;
    return at;
  }
  return null;
}

// --- The double -------------------------------------------------------------
/** Wears the other diver's suit. The other half of the screen tells the truth. */
function double(w: World, m: Monster) {
  const fierce = w.night.menace;
  if (m.mood === "gone") {
    m.body = 0;
    m.wait -= DT;
    if (m.wait > 0 || w.mercy > 0 || w.players.length < 2 || w.power > 0) return;
    m.wait = 1.5;
    const [a, b] = w.players;
    // Only when the divers have lost sight of each other.
    if (Math.hypot(a.x - b.x, a.z - b.z) < 9 && sees(w.hotel, a.x, a.z, b.x, b.z, w.shut)) return;
    const prey = w.rng.pick(w.players.filter((p) => reachable(w, p) && p.heavy < 0));
    const other = prey && w.players.find((p) => p !== prey);
    if (!prey || !other || other.state === "wisp") return;
    const at = around(w, prey, 5, 10, "double", true);
    if (!at) return;
    Object.assign(m, { ...at, y: floorAt(w.hotel, at.x, at.z), body: 0.02, prey: prey.id, path: [], burn: 0, speed: 0, anger: 0 });
    m.yaw = Math.atan2(-(prey.x - m.x), -(prey.z - m.z));
    mood(m, "lure");
    emit(w, "decoy", m, prey.id);
    return;
  }
  const prey = w.players[m.prey], d = gap(m, prey);
  m.body = Math.min(1, m.body + DT * 1.5);
  const beam = w.players.some((p) => lampOn(p) && gap(m, p) < 11 && offAxis(p, m.x, m.z) < 0.24 && sees(w.hotel, p.x, p.z, m.x, m.z, w.shut));
  const flare = w.flares.some((f) => Math.hypot(f.x - m.x, f.z - m.z) < 5) || w.power > 0;
  const before = m.burn;
  m.burn = Math.max(0, m.burn + DT * (flare ? 1.4 : beam ? 1 / (2.3 + fierce * 0.5) : -0.35));
  if (before < 0.3 && m.burn >= 0.3) emit(w, "burn", m, prey.id);
  const witness = w.players.some((p) => p !== prey && p.state === "up" && gap(m, p) < 6 && sees(w.hotel, p.x, p.z, m.x, m.z, w.shut));
  if (m.burn >= 1 || witness || prey.state !== "up" || (m.clock > 26 && m.mood === "lure" && d > 6)) {
    emit(w, "vanish", m, prey.id, m.burn >= 1 ? 1 : 0.4);
    m.wait = w.rng.range(26, 42) - fierce * 10;
    mood(m, "gone");
    return;
  }
  if (m.mood === "lure") {
    turn(m, Math.atan2(-(prey.x - m.x), -(prey.z - m.z)), 4);
    if (d < 2.3 && reachable(w, prey) && sees(w.hotel, m.x, m.z, prey.x, prey.z, w.shut)) {
      mood(m, "lunge");
      emit(w, "lunge", m, prey.id);
      return;
    }
    // Ignored for too long, it comes by itself, always in step with you.
    if (m.clock > 9) {
      if (m.think <= 0) go(w, m, prey.x, prey.z, 20);
      const door = walk(w, m, d > 3.5 ? 1.6 + fierce * 0.5 : 0.9);
      if (door >= 0) m.path = [];
    }
    return;
  }
  // Lunge: half a second to jump back.
  if (m.clock > 0.38) {
    const f = { x: prey.x - m.x, z: prey.z - m.z }, n = Math.hypot(f.x, f.z) || 1;
    m.x += (f.x / n) * 5.6 * DT;
    m.z += (f.z / n) * 5.6 * DT;
    slide(w.hotel, m, 0.26, w.shut);
    if (d < 0.8 && w.mercy <= 0) capture(w, prey, m);
    else if (m.clock > 1.35) {
      mood(m, "lure");
      m.clock = 9;
    }
  }
}

// --- The eel ----------------------------------------------------------------
/** Lives in the flooded parts and feels whatever stirs the water. */
function eel(w: World, m: Monster) {
  const { hotel } = w, fierce = w.night.menace, here = w.water - floorAt(hotel, m.x, m.z);
  if (m.mood === "gone") {
    m.wait -= DT;
    m.body = 0;
    if (m.wait > 0 || w.water < LOW + 0.55) return;
    const at = hideout(w, "eel", 12);
    if (!at) return;
    Object.assign(m, { ...at, body: 1, path: [] });
    mood(m, "roam");
  }
  if (here < 0.3) {
    mood(m, "gone");
    m.wait = 5;
    return;
  }
  m.y += (Math.max(floorAt(hotel, m.x, m.z) + 0.22, w.water - 0.42) - m.y) * DT * 2;
  const ripple = nearest(w, m, (p) => p.depth > 0.32 && Math.hypot(p.vx, p.vz) > (p.crouch ? 1.6 : 0.9) && gap(m, p) < (p.running ? 17 : 11));
  if (ripple && m.mood === "roam") {
    m.anger += DT * (ripple.running ? 1.6 : 1);
    if (m.anger > 1.1) {
      m.prey = ripple.id;
      m.anger = 0;
      mood(m, "hunt");
      emit(w, "surge", m, ripple.id);
    }
  } else if (m.mood === "roam") m.anger = Math.max(0, m.anger - DT * 0.5);
  if (m.mood === "hunt") {
    const prey = w.players[m.prey], still = Math.hypot(prey.vx, prey.vz) < 0.5;
    // It overshoots whoever freezes, and forgets them.
    if (!reachable(w, prey) || prey.depth < 0.28 || (still && m.clock > 1.2 && gap(m, prey) > 1.6) || m.clock > 13) {
      mood(m, "roam");
      m.path = [];
      m.anger = -2.5;
      return;
    }
    if (m.think <= 0) go(w, m, prey.x, prey.z, Infinity);
    if (m.think <= 0.4 && !m.goal) {
      mood(m, "roam");
      m.anger = -2;
      return;
    }
    walk(w, m, Math.min(1, m.clock * 1.4) * (3.5 + fierce * 0.8), 3);
    if (gap(m, prey) < 1 && w.mercy <= 0) {
      emit(w, "bite", m, prey.id);
      capture(w, prey, m);
    }
    return;
  }
  if (!m.path.length && m.think <= 0) wander(w, m, Infinity);
  const stride = m.stride;
  walk(w, m, 1.7 + fierce * 0.4, 2);
  if (Math.floor(stride / 5) !== Math.floor(m.stride / 5)) noise(w, m.x, m.z, 0);
}

// --- The bride --------------------------------------------------------------
/** She weeps with her back to you. Being stared at is what she cannot bear. */
function bride(w: World, m: Monster) {
  const fierce = w.night.menace;
  if (m.mood === "gone") {
    m.body = Math.max(0, m.body - DT * 2);
    m.wait -= DT;
    if (m.wait > 0 || w.mercy > 0) return;
    m.wait = 1.5;
    const near = nearest(w, m, () => true) && w.rng.pick(w.players.filter((p) => reachable(w, p)));
    const at = near && around(w, near, 7, 15, "bride");
    if (!at) return;
    Object.assign(m, { ...at, y: floorAt(w.hotel, at.x, at.z), body: 1, prey: -1, path: [], burn: 0, anger: 0, speed: 0 });
    // Facing the nearest wall, or a corner: never the way people come from.
    m.yaw = Math.atan2(-(near.x - m.x), -(near.z - m.z)) + Math.PI + w.rng.range(-0.5, 0.5);
    mood(m, "weep");
    emit(w, "weep", m);
    return;
  }
  const sight = (p: Player) => {
    const d = gap(m, p), off = offAxis(p, m.x, m.z);
    if (p.state !== "up" || d > 14 || off > Math.min(0.62, w.fov * 0.85) || !sees(w.hotel, p.x, p.z, m.x, m.z, w.shut)) return 0;
    return d < 4 || (lampOn(p) && off < cone(w)) || w.power > 0 || w.flares.some((f) => gap(m, f) < 7) ? 1 - d / 22 : 0;
  };
  if (w.flares.some((f) => gap(m, f) < 2.5) && m.mood !== "weep") {
    vanish(w, m, 30);
    return;
  }
  if (m.mood === "weep") {
    const eyes = w.players.map((p) => [p, sight(p)] as const).sort((a, b) => b[1] - a[1])[0], before = m.burn;
    m.watched = eyes[1] > 0;
    m.burn = Math.max(0, m.burn + DT * (eyes[1] > 0 ? eyes[1] * (0.55 + fierce * 0.3) : -0.22));
    // The sobbing stops. Then the head begins to turn.
    if (before < 0.4 && m.burn >= 0.4) emit(w, "spotted", m, eyes[0].id, 0.5);
    const close = nearest(w, m, (p) => gap(m, p) < 1.25 && p.quiet < 0.6);
    if (m.burn >= 1 || close) {
      m.prey = (close ?? eyes[0]).id;
      m.anger = 0.9;
      mood(m, "stalk");
      emit(w, "scream", m, m.prey);
      return;
    }
    if (m.clock > 38 && !m.watched) vanish(w, m, w.rng.range(8, 16));
    else if (Math.floor(m.clock / 3.4) !== Math.floor((m.clock - DT) / 3.4) && m.burn < 0.4) emit(w, "weep", m);
    return;
  }
  const prey = w.players[m.prey];
  if (!prey || !reachable(w, prey)) {
    vanish(w, m, 14);
    return;
  }
  const d = gap(m, prey), stared = sight(prey) > 0 || (d < 3 && offAxis(prey, m.x, m.z) < 0.75);
  m.watched = stared;
  if (m.mood === "stalk") {
    if (m.anger > 0) {
      m.anger -= DT;
      m.speed = 0;
      turn(m, Math.atan2(-(prey.x - m.x), -(prey.z - m.z)), 3);
      return;
    }
    if (m.think <= 0 || !m.path.length) go(w, m, prey.x, prey.z, 4);
    const stride = m.stride, door = walk(w, m, stared ? 4.9 + fierce * 0.6 : 2.15 + fierce * 0.3, stared ? 9 : 5);
    if (door >= 0) {
      if (Math.floor(m.wait) !== Math.floor((m.wait += DT))) emit(w, "nip", w.hotel.doors[door], prey.id, 0.7);
      if (m.wait > 3) {
        m.wait = 0;
        openDoor(w, door);
      }
    } else m.wait = 0;
    if (Math.floor(stride / 0.55) !== Math.floor(m.stride / 0.55)) emit(w, "clack", m, -1, 0.5);
    if (d < 1.05 && w.mercy <= 0 && sees(w.hotel, m.x, m.z, prey.x, prey.z, w.shut)) {
      if (stared) capture(w, prey, m);
      else {
        mood(m, "breath");
        // Wherever she came from, she ends up at their back.
        m.yaw = prey.yaw;
        emit(w, "breath", m, prey.id);
      }
      return;
    }
    if (m.clock > 15 + fierce * 5) vanish(w, m, 24);
    return;
  }
  // Right behind the helmet. All there is to do is not turn round.
  // She drifts round with small glances, and is far too slow for a real one.
  const swing = Math.atan2(Math.sin(prey.yaw - m.yaw), Math.cos(prey.yaw - m.yaw));
  m.yaw += Math.max(-0.85 * DT, Math.min(0.85 * DT, swing));
  const f = facing(m), behind = { x: prey.x - f.x * 0.72, z: prey.z - f.z * 0.72 };
  m.x += (behind.x - m.x) * Math.min(1, DT * 6);
  m.z += (behind.z - m.z) * Math.min(1, DT * 6);
  slide(w.hotel, m, 0.2, w.shut);
  m.y = prey.y;
  if (Math.floor(m.clock / 1.6) !== Math.floor((m.clock - DT) / 1.6)) emit(w, "breath", m, prey.id, 0.8);
  if (offAxis(prey, m.x, m.z) < 1.5 && m.clock > 0.4) {
    if (w.mercy <= 0) capture(w, prey, m);
  } else if (m.clock > 5.2 + fierce * 1.5) vanish(w, m, w.rng.range(24, 38) - fierce * 8);
}
function vanish(w: World, m: Monster, wait: number) {
  emit(w, "vanish", m, -1, 0.35);
  m.wait = wait;
  m.prey = -1;
  mood(m, "gone");
}

// --- The arms ---------------------------------------------------------------
/** A bouquet of somebody's arms, hanging where the ceiling is wet. */
function arms(w: World, m: Monster) {
  if (m.mood === "sated") {
    if (m.clock > 9) mood(m, "hang");
    return;
  }
  if (m.mood === "hunt") {
    const prey = w.players[m.prey];
    if (prey?.state !== "held") mood(m, "sated");
    return;
  }
  const floor = floorAt(w.hotel, m.x, m.z);
  let close = 9;
  for (const p of w.players) {
    if (!reachable(w, p)) continue;
    const d = gap(m, p);
    close = Math.min(close, d);
    if (d < 0.86 && eyeOf(p) - floor > 1.2 && w.mercy <= 0) {
      m.prey = p.id;
      mood(m, "hunt");
      seize(w, p, m);
      return;
    }
  }
  // They feel the air move: the view opens the fingers with this.
  m.burn += ((close < 3.2 ? 1 - Math.max(0, close - 0.8) / 2.4 : 0) - m.burn) * DT * 3;
  if (m.burn > 0.55 && m.anger <= 0) {
    m.anger = 5;
    emit(w, "creak", { x: m.x, y: floor + 2.8, z: m.z }, -1, 0.7);
  }
  m.anger -= DT;
}

// --- The watcher ------------------------------------------------------------
/** A lamp room on legs. It sees light and nothing else. */
function watcher(w: World, m: Monster) {
  const { hotel } = w, fierce = w.night.menace + (w.pearlLifted ? 0.3 : 0);
  let glow: { x: number; z: number; who: number } | null = null, best = 0;
  const offer = (x: number, z: number, who: number, force: number) => {
    const d = Math.hypot(x - m.x, z - m.z), a = Math.atan2(-(x - m.x), -(z - m.z)) - m.yaw, off = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    const s = force * (off < 1.15 ? 1 : 0.3) * (1 - d / 20);
    if (s > best && sees(hotel, m.x, m.z, x, z, w.shut)) {
      best = s;
      glow = { x, z, who };
    }
  };
  for (const f of w.flares) offer(f.x, f.z, -1, 2.2);
  for (const p of w.players) if (reachable(w, p)) {
    // Its own beam makes brass shine, unless the diver keeps low.
    const d = gap(m, p), a = Math.atan2(-(p.x - m.x), -(p.z - m.z)) - m.yaw, off = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    if (lampOn(p)) offer(p.x, p.z, p.id, 1.5);
    else if (w.power > 0) offer(p.x, p.z, p.id, 1.2);
    else if (d < 4.6 && off < 0.42 && p.low < 0.5) offer(p.x, p.z, p.id, 0.8);
    if (d < 1.05 && (lampOn(p) || off < 1.3) && (m.mood === "hunt" || p.low < 0.5) && sees(hotel, m.x, m.z, p.x, p.z, w.shut)) {
      if (w.mercy <= 0) capture(w, p, m);
      return;
    }
  }
  const seen = glow as { x: number; z: number; who: number } | null;
  const before = m.burn;
  m.burn = Math.max(0, Math.min(1, m.burn + DT * (seen ? best * (1.1 + fierce * 0.4) : -0.3)));
  if (seen && before < 0.25 && m.burn >= 0.25 && m.mood !== "hunt") emit(w, "scan", m, seen.who);
  if (seen && m.burn > 0.25) {
    if (m.mood === "hunt") m.clock = 0;
    else if (m.burn >= 1) {
      m.anger = 0.7;
      mood(m, "hunt");
      emit(w, "glare", m, seen.who);
    } else {
      // It stops, and turns its light towards yours.
      m.speed *= 0.9;
      turn(m, Math.atan2(-(seen.x - m.x), -(seen.z - m.z)), 2.2);
      if (m.mood !== "alert") mood(m, "alert");
      m.path = [];
      return;
    }
    m.prey = seen.who;
    if (m.think <= 0 || !m.path.length) go(w, m, seen.x, seen.z, 3);
  }
  if (m.mood === "alert") {
    if (m.clock > 1.4) mood(m, "search");
    return;
  }
  if (m.anger > 0) {
    m.anger -= DT;
    m.speed = 0;
    if (m.goal) turn(m, Math.atan2(-(m.goal.x - m.x), -(m.goal.z - m.z)), 6);
    return;
  }
  const stride = m.stride, door = walk(w, m, m.mood === "hunt" ? 3.55 + fierce * 0.5 : 1.35 + fierce * 0.25, 5);
  if (door >= 0) {
    if ((m.wait += DT) > (m.mood === "hunt" ? 1.4 : 0.9)) {
      m.wait = 0;
      openDoor(w, door);
    }
    return;
  }
  if (Math.floor(stride / 1.35) !== Math.floor(m.stride / 1.35)) emit(w, "stomp", m, -1, m.mood === "hunt" ? 0.8 : 0.4);
  if (m.mood === "search") {
    m.yaw += Math.sin(m.clock * 1.3) * DT * 1.5;
    if (m.clock > 5 + fierce * 2) mood(m, "roam");
  } else if (m.mood === "hunt") {
    if (!m.path.length || m.clock > 6) mood(m, "search");
  } else if (!m.path.length && m.think <= 0) {
    // Now and then it stands still and sweeps the room.
    if (m.wait <= 0 && w.rng.chance(0.5)) mood(m, "search");
    else wander(w, m, 2);
    m.wait = 0;
  }
}

// --- The big head -----------------------------------------------------------
const wealth = (w: World, p: Player) => p.bag.reduce((s, id) => s + w.items[id].value, 0) + (p.heavy >= 0 ? w.items[p.heavy].value : 0);
/** Never runs, never stops, and only wants its share. */
function mask(w: World, m: Monster) {
  const fierce = w.night.menace;
  if (m.mood === "eat") {
    m.speed = 0;
    if (m.clock > 2.6) {
      emit(w, "laugh", m);
      m.anger = 0;
      mood(m, "retreat");
    }
    return;
  }
  // Anything left at its feet is a payment.
  const alms = w.items.filter((i) => !i.banked && i.bag < 0 && i.thief < 0 && i.value > 0 && !i.held.length && i.room < 0 && !ITEMS[i.kind].heavy && gap(m, i) < 2.6 && sees(w.hotel, m.x, m.z, i.x, i.z, w.shut)).sort((a, b) => gap(m, a) - gap(m, b))[0];
  if (alms && m.mood !== "roam") {
    turn(m, Math.atan2(-(alms.x - m.x), -(alms.z - m.z)), 6);
    if (gap(m, alms) > 0.7) {
      if (m.think <= 0) go(w, m, alms.x, alms.z, Infinity);
      walk(w, m, 1.9);
      return;
    }
    swallow(alms);
    emit(w, "gulp", m, -1, alms.value);
    m.wait = Math.min(1, alms.value / 90);
    mood(m, "eat");
    return;
  }
  const lure = w.toys[0], rich = w.players.filter((p) => reachable(w, p) && wealth(w, p) >= 25).sort((a, b) => wealth(w, b) - wealth(w, a))[0];
  if (lure && m.mood !== "beg") {
    if (m.think <= 0) go(w, m, lure.x, lure.z, 2);
    const door = gap(m, lure) > 1.2 ? walk(w, m, 2.2) : -1;
    if (door >= 0 && (m.wait += DT) > 1) openDoor(w, door);
    return;
  }
  if (!rich) {
    if (m.mood !== "roam") mood(m, "roam");
    m.anger = Math.max(0, m.anger - DT * 0.05);
    if (!m.path.length && m.think <= 0) wander(w, m, 2);
  } else {
    if (m.mood === "roam") {
      mood(m, "hunt");
      emit(w, "laugh", m, rich.id);
    }
    if (m.prey !== rich.id && m.mood === "beg") mood(m, "hunt");
    m.prey = rich.id;
    const d = gap(m, rich), clear = d < 6 && sees(w.hotel, m.x, m.z, rich.x, rich.z, w.shut);
    if (m.mood === "beg") {
      m.speed = 0;
      turn(m, Math.atan2(-(rich.x - m.x), -(rich.z - m.z)), 5);
      if (d > 3 || !clear) {
        m.anger = Math.min(1, m.anger + 0.3);
        mood(m, "hunt");
      } else if (m.clock > 3.4 - fierce && w.mercy <= 0) {
        if (d < 1.15) capture(w, rich, m);
        else {
          // Patience runs out at the speed of a very large head.
          m.x += ((rich.x - m.x) / d) * 4.2 * DT;
          m.z += ((rich.z - m.z) / d) * 4.2 * DT;
          slide(w.hotel, m, 0.3, w.shut);
          if (m.clock > 5) mood(m, "hunt");
        }
      }
      return;
    }
    if (clear && d < 1.7) {
      mood(m, "beg");
      emit(w, "beg", m, rich.id);
      return;
    }
    if (m.think <= 0 || !m.path.length) go(w, m, rich.x, rich.z, 2);
  }
  const stride = m.stride, door = walk(w, m, m.mood === "roam" ? 1.2 : 1.75 + fierce * 0.35 + m.anger * 1.1, 5);
  if (door >= 0) {
    if ((m.wait += DT) > 1.2) {
      m.wait = 0;
      openDoor(w, door);
    }
    return;
  }
  m.wait = 0;
  if (Math.floor(stride / 0.8) !== Math.floor(m.stride / 0.8)) emit(w, "stomp", m, -1, 0.35);
  if (Math.floor(m.clock / 7.5) !== Math.floor((m.clock - DT) / 7.5) && m.mood === "hunt") emit(w, "laugh", m, m.prey, 0.6);
}
function swallow(item: Item) {
  Object.assign(item, { banked: true, lost: true, x: -60, z: 0 });
}

// --- The little ones --------------------------------------------------------
/** Hermit crabs that found better heads. They take what shines to their nest. */
function crab(w: World, m: Monster) {
  const { nest } = w.hotel, item = m.loot >= 0 ? w.items[m.loot] : null;
  const letGo = () => {
    if (item && item.thief === m.id) {
      item.thief = -1;
      item.vy = 0;
      item.y = floorAt(w.hotel, item.x, item.z);
    }
    m.loot = -1;
  };
  if (item && (item.thief !== m.id || item.bag >= 0)) m.loot = -1;
  const scare = nearest(w, m, (p) => gap(m, p) < (lampOn(p) && offAxis(p, m.x, m.z) < 0.4 ? 3.4 : p.low > 0.5 ? 0.9 : 1.7) && sees(w.hotel, p.x, p.z, m.x, m.z, w.shut));
  if (scare && m.mood !== "flee") {
    if (m.loot < 0 && gap(m, scare) < 0.7 && scare.stun <= 0 && w.rng.chance(0.4)) {
      scare.stun = 0.35;
      emit(w, "nip", m, scare.id);
      noise(w, m.x, m.z, 9, scare.id);
    }
    letGo();
    m.prey = scare.id;
    m.path = [];
    mood(m, "flee");
    emit(w, "giggle", m);
  }
  if (m.mood === "flee") {
    if (!m.path.length && m.think <= 0) {
      const p = w.players[m.prey], k = 1 / (gap(m, p) || 1);
      go(w, m, m.x + (m.x - p.x) * k * 6 + w.rng.range(-2, 2), m.z + (m.z - p.z) * k * 6 + w.rng.range(-2, 2), Infinity);
    }
    walk(w, m, 3.9, 14);
    if (m.clock > 2.4) mood(m, "roam");
    return;
  }
  if (m.mood === "carry") {
    if (m.loot < 0) return mood(m, "roam");
    if (gap(m, nest) < 1.1) {
      letGo();
      m.wait = w.rng.range(5, 14);
      emit(w, "giggle", m);
      return mood(m, "roam");
    }
    if (m.think <= 0 || !m.path.length) go(w, m, nest.x, nest.z, 1);
  } else {
    m.wait -= DT;
    // A diver on the floor is only another shell to empty.
    const body = w.players.find((p) => p.state === "down" && p.bag.length && gap(m, p) < 14);
    const prize = m.wait > 0 ? null : body ?? w.items.filter((i) => free(i) && Math.hypot(i.x - nest.x, i.z - nest.z) > 2.6 && gap(m, i) < 24).sort((a, b) => gap(m, a) - gap(m, b))[0];
    if (prize && gap(m, prize) < 0.75) {
      const took = prize === body ? w.items[body.bag.pop()!] : (prize as Item);
      if (took) {
        Object.assign(took, { bag: -1, thief: m.id, room: -1, ring: 0 });
        m.loot = took.id;
        emit(w, "snatch", m, prize === body ? body.id : -1);
        mood(m, "carry");
      }
      return;
    }
    if (m.think <= 0) {
      if (prize) {
        if (!go(w, m, prize.x, prize.z, 1)) m.wait = 4;
      } else if (!m.path.length) go(w, m, nest.x + w.rng.range(-5, 5), nest.z + w.rng.range(-5, 5), 2);
    }
  }
  const stride = m.stride, door = walk(w, m, m.mood === "carry" ? 1.7 : 2.3, 10);
  if (door >= 0) openDoor(w, door);
  if (Math.floor(stride / 0.9) !== Math.floor(m.stride / 0.9)) emit(w, "clack", m, -1, 0.15);
  if (m.loot >= 0) Object.assign(w.items[m.loot], { x: m.x, y: m.y + 0.3, z: m.z, yaw: m.yaw });
}
const free = (i: Item) => !i.banked && i.bag < 0 && i.thief < 0 && !i.held.length && !ITEMS[i.kind].heavy && i.kind !== "key" && i.kind !== "helmet";
