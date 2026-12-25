// The four residents. Each breaks one habit: the Listener punishes noise, the
// bellboy punishes looking away, the double punishes trust, the eel punishes haste.
import type { MonsterKind } from "./defs";
import { cellAt, cellCenter, findPath, floorAt, freeCell, LOW, NAV, sees, slide, tileAt } from "./hotel";
import { capture, DT, emit, lampOn, noise, offAxis, reachable, refreshDoors, type Player, type World } from "./sim";

export type Mood = "asleep" | "roam" | "listen" | "alert" | "hunt" | "smash" | "search" | "retreat" | "lure" | "lunge" | "gone";
export interface Monster {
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
  /** Bellboy: watched right now. Double: how much light it took, 0..1. */
  watched: boolean;
  burn: number;
  door: number;
  wait: number;
  /** 0..1, for the view: how visible the thing is. */
  body: number;
  anger: number;
}

export function wake(w: World, kind: MonsterKind) {
  if (w.monsters.some((m) => m.kind === kind)) return;
  const at = hideout(w, kind, 15);
  if (!at) return;
  w.monsters.push({
    kind, ...at, y: floorAt(w.hotel, at.x, at.z), yaw: 0, mood: kind === "listener" || kind === "eel" ? "roam" : "gone", clock: 0, goal: null, path: [], leg: 0, think: 0,
    prey: -1, speed: 0, stride: 0, watched: false, burn: 0, door: -1, wait: 0, body: kind === "eel" || kind === "listener" ? 1 : 0, anger: 0,
  });
  emit(w, "wake", at, -1, ["listener", "bellboy", "double", "eel"].indexOf(kind));
}

/** Where each resident may stand. */
function allowed(w: World, kind: MonsterKind) {
  const { nav } = w.hotel, inside = (k: number) => cellCenter(nav, k).z < -0.6;
  if (kind === "eel") return (k: number) => inside(k) && w.water - nav.floor[k] > 0.4;
  const deep = kind === "listener" ? 1.5 : 1.15;
  return (k: number) => inside(k) && w.water - nav.floor[k] < deep;
}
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
    const s = Math.abs(gap(m, p) - 11) + (lure ? Math.hypot(lure.x - p.x, lure.z - p.z) * (0.35 + w.night.menace * 0.35) : 0) + w.rng.next() * 9;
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

export function stepMonsters(w: World) {
  for (const n of w.night.monsters) if (w.tide >= n.at && w.mercy <= 0) wake(w, n.kind);
  for (const m of w.monsters) {
    m.clock += DT;
    m.think -= DT;
    if (w.mercy > 0 && w.mercy > 14.8 && m.mood !== "gone") mood(m, "retreat");
    if (m.mood === "retreat") retreat(w, m);
    else if (m.kind === "listener") listener(w, m);
    else if (m.kind === "bellboy") bellboy(w, m);
    else if (m.kind === "double") double(w, m);
    else eel(w, m);
  }
  // Fear feeds the picture and the heartbeat; it never touches the controls.
  for (const p of w.players) {
    let fear = p.state === "caught" ? 1 : 0;
    if (p.state === "up") for (const m of w.monsters) {
      if (m.mood === "gone" || m.mood === "asleep") continue;
      const d = gap(m, p), near = Math.max(0, 1 - d / (m.kind === "listener" ? 15 : 11));
      const hunting = ["hunt", "lunge", "smash"].includes(m.mood) && (m.prey === p.id || m.kind === "listener");
      fear = Math.max(fear, near * (hunting ? 1 : 0.62) + (hunting && d < 16 ? 0.25 : 0));
    }
    if (p.air < 0.3) fear = Math.max(fear, 0.8);
    p.fear += (Math.min(1, fear) - p.fear) * Math.min(1, DT * (fear > p.fear ? 3 : 0.6));
  }
}

/** After a capture everyone gets time to come and help. */
function retreat(w: World, m: Monster) {
  if (m.kind === "bellboy" || m.kind === "double") {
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
/** Is this point really in somebody's sight, with enough light to tell? */
export function watchedBy(w: World, x: number, z: number, y = 1.2): Player | undefined {
  return w.players.find((p) => {
    if (p.state !== "up") return false;
    const d = Math.hypot(x - p.x, z - p.z), off = offAxis(p, x, z);
    if (d > 22 || off > w.fov + Math.min(0.5, 0.3 / Math.max(0.3, d))) return false;
    const lit = d < 3.5 || (lampOn(p) && off < 0.5 && d < 16) || w.power > 0 || w.flares.some((f) => Math.hypot(f.x - x, f.z - z) < 7);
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
