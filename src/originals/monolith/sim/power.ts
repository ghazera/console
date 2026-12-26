// Current. Nothing is wired by hand: what stands close enough to a relay is on the same line,
// and a line shares what it makes. Too little for everybody, and everybody slows down.
import { CREATURES } from "../data/creatures";
import { item, type ItemId } from "../data/items";
import { piece, type Role } from "../data/pieces";
import { regionAt, type Region } from "../world/land";
import { atan2, clamp, cos, hypot, max, min, PI, sin, wrap } from "../world/noise";
import { learn, make, put } from "./bag";
import { inWater } from "./nature";
import { vowed } from "./story";
import { airAt, emit, lightOf, type Beast, type Built, type Drop, type World } from "./state";

/** Metres a relay reaches to another relay, to anything else; and what two machines do without one. */
export const SPAN = { relay: 19, reach: 10, touch: 3.2 };
export interface Line {
  makes: number;
  needs: number;
  stored: number;
  room: number;
  size: number;
}
export interface Grid {
  /** 0..1: how well each piece is fed. */
  live: Map<number, number>;
  lines: Line[];
  of: Map<number, number>;
  /** Pairs of pieces a cable hangs between. */
  cables: [number, number][];
  /** Where each turret looks, and when it last fired. */
  heads: Map<number, { yaw: number; fired: number; foe: number }>;
  revision: number;
}
export const newGrid = (): Grid => ({ live: new Map(), lines: [], of: new Map(), cables: [], heads: new Map(), revision: -1 });
const SOURCES: Role[] = ["solar", "windmill", "wheel", "generator"];
export const wired = (p: Built) => {
  const d = piece(p.piece);
  return d.watts !== undefined || d.stores !== undefined || d.role === "pylon";
};
/** Is it giving light, heat or movement at this moment? */
export const running = (w: World, p: Built) => (w.grid.live.get(p.id) ?? 0) > 0.05;
/** Every light and fire of the house, whatever feeds it. */
export const burning = (w: World, p: Built) => {
  const { role, watts } = piece(p.piece);
  if (watts) return p.open && role === "light" && running(w, p);
  return p.fuel > 0 || (role === "light" && p.open) || role === "beacon";
};
/** What a source gives now, in the place it stands. */
export function output(w: World, p: Built): number {
  const d = piece(p.piece), most = d.watts ?? 0, air = airAt(w, p.z), region = regionAt(p.z);
  switch (d.role) {
    case "solar": return p.dry ? 0 : most * (region > 1 ? 0.12 : lightOf(w) * (1 - air.cloud * 0.55) * (region ? 0.6 : 1));
    case "windmill": return p.dry ? 0 : most * clamp(air.wind * 1.15);
    case "wheel": {
      if (region === 2 || inWater(w, p.x, p.z) < 0.15) return 0;
      return most * (region === 0 ? clamp(1.25 - (w.land.riverAt(p.x, p.z) - 5) / 9, 0.15, 1) : 0.35);
    }
    // Next to running metal, it needs nothing else.
    case "generator": return p.fuel > 0 || nearMelt(w, p.x, p.z) ? most : 0;
    default: return 0;
  }
}
export const nearMelt = (w: World, x: number, z: number, r = 13) => regionAt(z) === 2 && !!w.land.veins && w.land.veins.at(x, z) < r;
/** Cables, drawn again whenever a piece comes or goes. */
function lay(w: World) {
  const g = w.grid, all = [...w.pieces.values()].filter((p) => wired(p) && !p.doomed);
  g.revision = w.revision;
  g.cables = [];
  g.of.clear();
  const root = new Map(all.map((p) => [p.id, p.id])), top = (k: number): number => (root.get(k) === k ? k : top(root.get(k)!)), relay = (p: Built) => p.piece === "pylon";
  const pairs: [number, Built, Built][] = [];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const a = all[i], b = all[j], d = hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    if (d < (relay(a) && relay(b) ? SPAN.relay : relay(a) || relay(b) ? SPAN.reach : SPAN.touch)) pairs.push([d, a, b]);
  }
  // The shortest cables first, and never two ways to the same place.
  for (const [, a, b] of pairs.sort((p, q) => p[0] - q[0])) {
    const p = top(a.id), q = top(b.id);
    if (p === q) continue;
    root.set(p, q);
    g.cables.push([a.id, b.id]);
  }
  const names = new Map<number, number>();
  for (const p of all) {
    const k = top(p.id);
    if (!names.has(k)) names.set(k, names.size);
    g.of.set(p.id, names.get(k)!);
  }
  for (const k of g.heads.keys()) if (!w.pieces.has(k)) g.heads.delete(k);
}
const STEP = 15;
export function tickPower(w: World, dt: number) {
  const g = w.grid;
  if (g.revision !== w.revision) lay(w);
  if (!g.of.size) return;
  if (w.tick % STEP === 7) {
    const long = dt * STEP, n = max(-1, ...g.of.values()) + 1, lines: Line[] = Array.from({ length: n }, () => ({ makes: 0, needs: 0, stored: 0, room: 0, size: 0 })), cells: Built[][] = lines.map(() => []);
    for (const [id, k] of g.of) {
      const p = w.pieces.get(id);
      if (!p) continue;
      const d = piece(p.piece), l = lines[k];
      l.size++;
      if (d.stores) {
        l.stored += p.level;
        l.room += d.stores - p.level;
        cells[k].push(p);
      } else if (SOURCES.includes(d.role!)) {
        const made = output(w, p);
        l.makes += made;
        g.live.set(id, made / d.watts!);
        if (d.role === "generator" && !nearMelt(w, p.x, p.z)) p.fuel = max(0, p.fuel - long * 0.8);
      } else if (d.watts && (p.open || d.role !== "light")) l.needs -= d.watts;
    }
    lines.forEach((l, k) => {
      const spare = (l.makes - l.needs) * long;
      let share = l.needs ? clamp(l.makes / l.needs) : 1;
      if (spare > 0) for (const c of cells[k]) c.level = min(piece(c.piece).stores!, c.level + (spare * (piece(c.piece).stores! - c.level)) / max(1, l.room));
      else if (spare < 0 && l.stored > 0) {
        const give = min(l.stored, -spare);
        share = l.needs ? clamp((l.makes * long + give) / (l.needs * long)) : 1;
        for (const c of cells[k]) c.level = max(0, c.level - (give * c.level) / l.stored);
      }
      for (const [id, o] of g.of) if (o === k) {
        const p = w.pieces.get(id), d = p && piece(p.piece);
        if (d?.watts && d.watts < 0) g.live.set(id, p!.open || d.role !== "light" ? (l.makes || l.stored ? share : 0) : 0);
        else if (d?.stores) g.live.set(id, p!.level / d.stores);
      }
    });
    g.lines = lines;
  }
  for (const id of g.of.keys()) {
    const p = w.pieces.get(id), k = g.live.get(id) ?? 0;
    if (!p || k < 0.05) continue;
    const { role } = piece(p.piece);
    if (role === "drill") drill(w, p, k * dt);
    else if (role === "belt") belt(w, p, k * dt);
    else if (role === "turret") turret(w, p, k, dt);
    else if (role === "keeper" && (w.tick + p.id) % 90 === 0) keep(w, p, k);
    else if (role === "sensor" && (w.tick + p.id) % 30 === 0) listen(w, p);
  }
}
/** Seconds a machine at full power takes to bring something up, and what comes, hall by hall. */
export const DIG = 14;
export const ORE: Record<Region, [ItemId, number][]> = {
  0: [["stone", 5], ["scrap", 4], ["coal", 1.6], ["crystal", 0.25]], 1: [["peat", 3], ["verdigris", 3.4], ["scrap", 2.4], ["stone", 2]],
  2: [["slag", 5], ["coal", 3], ["scrap", 2], ["cinder", 0.5]], 3: [["stone", 4], ["crystal", 1.2], ["pearl", 0.28], ["scrap", 1.4]],
  4: [["salt", 3], ["stone", 3], ["nacre", 0.6], ["scrap", 2.4]], 5: [["ice", 5], ["circuit", 0.5], ["cryogen", 0.35], ["stone", 2]],
};
function drill(w: World, p: Built, dt: number) {
  p.level += dt / DIG;
  if (p.level < 1) return;
  p.level = 0;
  const list = ORE[regionAt(p.z)];
  let r = w.dice.roll() * list.reduce((n, [, k]) => n + k, 0);
  const [id] = list.find(([, k]) => (r -= k) <= 0) ?? list[0];
  w.drops.push({ id: ++w.serial, stack: make(id), x: p.x + sin(p.yaw) * 1.25, y: p.y + 0.9, z: p.z + cos(p.yaw) * 1.25, vx: sin(p.yaw) * 0.5, vy: 0.6, vz: cos(p.yaw) * 0.5, t: 0, by: -1 });
  learn(w, id);
  emit(w, "drill", p, -1, 1, id);
}
export const BELT = 1.5;
/** Whatever lies on a belt goes along it, and into what waits at the end. */
function belt(w: World, p: Built, dt: number) {
  const s = sin(p.yaw), c = cos(p.yaw);
  for (let i = w.drops.length - 1; i >= 0; i--) {
    const d = w.drops[i], dx = d.x - p.x, dz = d.z - p.z;
    if (Math.abs(dx) > 1.3 || Math.abs(dz) > 1.3 || Math.abs(d.y - p.y - 0.55) > 0.45) continue;
    const side = dx * c - dz * s, along = dx * s + dz * c;
    if (Math.abs(side) > 0.5 || along < -1.08 || along > 1.08) continue;
    d.t = max(d.t, 0.5);
    d.x += (s * BELT - c * side * 2.5) * dt;
    d.z += (c * BELT + s * side * 2.5) * dt;
    if (along > 0.82 && hand(w, d, p.x + s * 1.75, p.y, p.z + c * 1.75)) w.drops.splice(i, 1);
  }
}
/** Chests, ovens, turrets and generators take what they can use. */
function hand(w: World, d: Drop, x: number, y: number, z: number): boolean {
  for (const p of w.pieces.values()) {
    if (Math.abs(p.x - x) > 1.3 || Math.abs(p.z - z) > 1.3 || Math.abs(p.y - y) > 1.2) continue;
    const def = item(d.stack.id), { role } = piece(p.piece);
    if (p.store && (role !== "turret" || def.arrow) && (role !== "trough" || def.meal || def.cooks)) {
      const left = put(p.store, d.stack);
      if (left < d.stack.n) emit(w, "give", p, -1, 0.3, d.stack.id);
      if (!left) return true;
      d.stack.n = left;
      continue;
    }
    const oven = role === "furnace", hearth = role === "fire";
    if (((oven && def.smelts) || (hearth && def.cooks)) && p.work.length < (oven ? 12 : 4)) p.work.push({ id: d.stack.id, t: 0 });
    else if (def.fuel && (oven || hearth || role === "forge" || role === "cauldron" || role === "generator") && p.fuel < 300) p.fuel += def.fuel;
    else continue;
    if (--d.stack.n <= 0) return true;
  }
  return false;
}
const hostile = (b: Beast) => b.mood !== "dead" && !b.pet && (b.foe >= 0 || b.mark === 1) && !["flee", "sleep", "graze", "calm"].includes(b.mood) && CREATURES[b.kind].temper !== "shy";
function turret(w: World, p: Built, k: number, dt: number) {
  let head = w.grid.heads.get(p.id);
  if (!head) w.grid.heads.set(p.id, (head = { yaw: p.yaw, fired: -9, foe: -1 }));
  if ((w.tick + p.id) % 20 === 0) {
    let far = 24;
    head.foe = -1;
    for (const b of w.beasts) {
      const d = hypot(b.x - p.x, b.z - p.z);
      if (d < far && hostile(b) && w.space.clear(p.x, p.y + 1.7, p.z, b.x, b.y + b.height * 0.6, b.z)) [far, head.foe] = [d, b.id];
    }
  }
  const b = head.foe >= 0 ? w.beasts.find((o) => o.id === head!.foe && o.mood !== "dead") : null;
  if (!b) {
    head.yaw = wrap(head.yaw + sin(w.time * 0.4 + p.id) * 0.3 * dt);
    return;
  }
  const dx = b.x + b.vx * 0.2 - p.x, dz = b.z + b.vz * 0.2 - p.z, off = wrap(atan2(dx, dz) - head.yaw);
  head.yaw = wrap(head.yaw + clamp(off, -3.4 * k * dt, 3.4 * k * dt));
  if (Math.abs(off) > 0.12 || w.time - head.fired < 0.9 / k) return;
  const i = p.store?.findIndex((s) => s && item(s.id).arrow) ?? -1;
  if (i < 0) return;
  const s = p.store![i]!, id = s.id;
  if (--s.n <= 0) p.store![i] = null;
  head.fired = w.time;
  const y = p.y + 1.55, dy = b.y + b.height * 0.55 - y, l = hypot(dx, dy, dz) || 1, v = 52;
  w.shots.push({ id: ++w.serial, x: p.x + sin(head.yaw) * 0.7, y, z: p.z + cos(head.yaw) * 0.7, vx: (dx / l) * v, vy: (dy / l) * v + (4.6 * l) / v, vz: (dz / l) * v, t: 0, damage: 22 + item(id).arrow!.damage, fire: !!item(id).arrow!.fire, by: w.heroes.find((h) => h.here)?.id ?? 0, spark: false, still: false, id_: id });
  emit(w, "turret", p, -1, 1);
}
/** Makes its round of what is broken, then of whoever is hurt. */
function keep(w: World, p: Built, k: number) {
  let worst: Built | null = null, share = 0.985;
  for (const o of w.pieces.values()) {
    const q = o.health / piece(o.piece).health;
    if (q < share && hypot(o.x - p.x, o.z - p.z) < 16) [worst, share] = [o, q];
  }
  if (worst) {
    worst.health = min(piece(worst.piece).health, worst.health + 60 * k);
    emit(w, "repair", worst, -1, 0.35);
    return;
  }
  for (const b of w.beasts) if (b.pet && b.mood !== "dead" && b.health < CREATURES[b.kind].health && hypot(b.x - p.x, b.z - p.z) < 16) b.health = min(CREATURES[b.kind].health, b.health + 12 * k);
}
/** Lights the lamps and closes the doors when something comes. */
function listen(w: World, p: Built) {
  const near = w.beasts.some((b) => hostile(b) && hypot(b.x - p.x, b.z - p.z) < 28);
  if (near === p.level > 0) return;
  p.level = near ? 1 : 0;
  if (near) emit(w, "alarm", p, -1, 1, "sensor");
  for (const o of w.pieces.values()) {
    if (hypot(o.x - p.x, o.z - p.z) > 17) continue;
    const { role } = piece(o.piece);
    if (near && role === "door" && o.open) {
      o.open = false;
      o.solids[o.solids.length - 1].off = false;
      emit(w, "door", o, -1, 0);
    } else if (role === "light" && piece(o.piece).watts) o.open = near || o.open;
  }
  w.revision++;
}
/** Beds of earth within reach of a pump that has water drink from it. */
export function pumped(w: World, p: Built): boolean {
  for (const [id] of w.grid.of) {
    const o = w.pieces.get(id);
    if (o?.piece === "pump" && running(w, o) && hypot(o.x - p.x, o.z - p.z) < 13 && draws(w, o)) return true;
  }
  return false;
}
export const draws = (w: World, p: Built) => {
  if (regionAt(p.z) === 2) return false;
  for (let i = 0; i < 8; i++) if (inWater(w, p.x + sin((i * PI) / 4) * 8, p.z + cos((i * PI) / 4) * 8) > 0.25) return true;
  return false;
};
/** One line of text for whoever looks at a machine. */
export function gauge(w: World, p: Built): string {
  const d = piece(p.piece), k = w.grid.of.get(p.id), l = k === undefined ? null : w.grid.lines[k];
  if (!l) return "";
  if (d.stores) return `${Math.round((p.level / d.stores) * 100)} %`;
  if (SOURCES.includes(d.role!)) return `+${output(w, p).toFixed(1).replace(".", ",")}`;
  if (d.role === "pylon") return `${l.makes.toFixed(1).replace(".", ",")} / ${l.needs.toFixed(1).replace(".", ",")}`;
  if (d.role === "pump" && !draws(w, p)) return "Trop loin de l’eau";
  if (d.role === "turret" && !p.store?.some((s) => s && item(s.id).arrow)) return "Plus de flèches";
  return running(w, p) ? "" : "Pas de courant";
}
/** Crops and barrels: rain does it for free, a pump does it anywhere. */
export const watered = (w: World, p: Built, wet: (p: Built) => boolean) => wet(p) || pumped(w, p);
export const fuelled = (w: World) => (vowed(w, "forge", "wake") ? 0.6 : 1);
