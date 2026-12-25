import { createBoss, stepBoss, type Boss } from "./bosses";
import { LEVELS, type Level, type Point, type Solid } from "./levels";

// Deterministic simulation, independent from React, canvas, audio and controllers.
export const STEP = 1 / 120;
export const RADIUS = 20;
export const REST = 200;
const GRAVITY = 1900;
const RUN = 340;
const JUMP = 800;
const LEAP = 730;
const STIFFNESS = 48;
/** Stretch beyond the resting length that snaps the thread. */
const SNAP = 240;
const REACH = 58;
const SHORTEST = 70;
export const REJOIN = 74;
export const REJOIN_TIME = 10;
export const SHADE = 34;

export interface Input {
  x: number;
  y: number;
  jump: boolean;
  grip: boolean;
}
export const idleInput = (): Input => ({ x: 0, y: 0, jump: false, grip: false });

interface Hold {
  kind: "ground" | "wall" | "lantern" | "handle";
  /** Index of the solid, lantern or handle. */
  ref: number;
  dx: number;
  dy: number;
}
export interface Light {
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: number;
  solid: number;
  wall: number;
  wallSolid: number;
  hold: Hold | null;
  coyote: number;
  buffer: number;
  jumped: boolean;
  regrip: number;
  stun: number;
  /** Seconds left while the clock holds this light still. */
  frozen: number;
  safe: number;
  last: { jump: boolean; grip: boolean };
}
export type GameEvent = {
  type:
    | "jump" | "land" | "grip" | "release" | "star" | "lamp" | "flower"
    | "snap" | "link" | "hit" | "shade" | "fall" | "respawn" | "win"
    | "plate" | "open" | "close" | "crystal" | "warn" | "dive" | "catch" | "escape" | "hurt" | "calm"
    | "throw" | "bounce" | "break" | "slam" | "freeze" | "ray" | "nova" | "shield";
  x: number;
  y: number;
  who?: number;
  power?: number;
};
export interface World {
  /** Index of the chapter in LEVELS. */
  id: number;
  time: number;
  lights: [Light, Light];
  linked: boolean;
  rest: number;
  rejoin: number;
  tension: number;
  checkpoint: number;
  lamps: boolean[];
  stars: boolean[];
  flowers: boolean[];
  shades: { x: number; y: number; gone: boolean }[];
  solids: { x: number; y: number; vx: number; vy: number; shift: number }[];
  plates: boolean[];
  /** How long each crystal has received light, up to 1. */
  crystals: number[];
  signals: Record<string, boolean>;
  blades: boolean[];
  boss: Boss | null;
  /** Seconds left before both lights return to the last lamp. */
  fading: number;
  snaps: number;
  falls: number;
  won: boolean;
  events: GameEvent[];
}

// Flowers are part of the rules: waking them is the completion rate.
const FLOWERS: Point[][] = LEVELS.map((level) => level.solids.flatMap((s) => {
  if (s.move || s.signals || s.only !== undefined || s.w < 190 || s.y < -1000) return [];
  const list: Point[] = [];
  for (let x = s.x + 24, i = 0; x < s.x + s.w - 14; x += 34 + ((i++ * 17) % 23)) {
    const buried = level.solids.some(
      (o) => o !== s && !o.move && x > o.x && x < o.x + o.w && o.y < s.y && o.y + o.h > s.y,
    );
    if (!buried) list.push({ x, y: s.y });
  }
  return list;
}));
export const levelOf = (w: World): Level => LEVELS[w.id];
export const flowersOf = (w: World) => FLOWERS[w.id];

const place = (s: Solid, time: number) => {
  if (!s.move) return { x: s.x, y: s.y, vx: 0, vy: 0, shift: 0 };
  const w = (Math.PI * 2) / s.move.period;
  const t = (1 - Math.cos(w * time)) / 2;
  const v = (Math.sin(w * time) * w) / 2;
  return { x: s.x + s.move.dx * t, y: s.y + s.move.dy * t, vx: s.move.dx * v, vy: s.move.dy * v, shift: 0 };
};
const newLight = (x: number, y: number): Light => ({
  x, y, vx: 0, vy: 0, face: 1, solid: -1, wall: 0, wallSolid: -1, hold: null,
  coyote: 0, buffer: 0, jumped: false, regrip: 0, stun: 0, frozen: 0, safe: 0,
  last: { jump: true, grip: true },
});
export function createWorld(id = 0): World {
  const level = LEVELS[id];
  const { x, y } = level.spawn;
  return {
    id,
    time: 0,
    lights: [newLight(x + 90, y), newLight(x, y)],
    linked: true, rest: REST, rejoin: 0, tension: 0,
    checkpoint: -1,
    lamps: level.lamps.map(() => false),
    stars: level.stars.map(() => false),
    flowers: FLOWERS[id].map(() => false),
    shades: level.shades.map((s) => ({ x: s.x, y: s.y, gone: false })),
    solids: level.solids.map((s) => place(s, 0)),
    plates: level.plates.map(() => false),
    crystals: level.crystals.map(() => 0),
    signals: {},
    blades: level.blades.map(() => true),
    boss: level.boss ? createBoss(level.boss) : null,
    fading: 0, snaps: 0, falls: 0, won: false, events: [],
  };
}
const spot = (w: World, h: Hold): Point =>
  h.kind === "lantern" ? levelOf(w).lanterns[h.ref] : levelOf(w).handles[h.ref];

/** Hang just below the lantern or handle. */
function settle(l: Light, p: Point) {
  l.x += (p.x - l.x) * 0.2;
  l.y += (p.y + 26 - l.y) * 0.2;
}

/** Distance from a point to the thread, and where along it (0 to 1). */
export function threadDistance(world: World, p: Point) {
  const [a, b] = world.lights;
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return { distance: Math.hypot(a.x + dx * t - p.x, a.y + dy * t - p.y), t };
}

export function snap(w: World) {
  if (!w.linked) return;
  w.linked = false;
  w.rejoin = REJOIN_TIME;
  w.rest = REST;
  w.snaps++;
  const [a, b] = w.lights;
  w.events.push({ type: "snap", x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
}
/** Knock a light away from `from` and cut the thread. */
export function strike(w: World, who: number, from: number) {
  const l = w.lights[who];
  if (l.safe > 0) return false;
  l.hold = null;
  l.vx = (Math.sign(l.x - from) || 1) * 430;
  l.vy = -430;
  l.stun = 0.4;
  l.frozen = 0;
  l.safe = 1.3;
  w.events.push({ type: "hit", x: l.x, y: l.y, who });
  snap(w);
  return true;
}
function fall(w: World, light: Light) {
  if (w.fading > 0) return;
  w.fading = 0.7;
  w.falls++;
  w.events.push({ type: "fall", x: light.x, y: light.y });
}
function respawn(w: World) {
  const level = levelOf(w), lamp = level.lamps[w.checkpoint];
  const at = lamp ? { x: lamp.x, y: lamp.y - RADIUS } : level.spawn;
  // The guardian keeps its wounds and starts its round again.
  if (level.boss && w.boss) w.boss = createBoss(level.boss, w.boss.hp);
  w.lights = [newLight(at.x + 45, at.y), newLight(at.x - 45, at.y)];
  for (const l of w.lights) l.safe = 1.2;
  w.linked = true;
  w.rest = REST;
  w.tension = 0;
  w.rejoin = 0;
  w.events.push({ type: "respawn", x: at.x, y: at.y });
}
function tryHold(w: World, l: Light, who: number): Hold | null {
  const level = levelOf(w);
  if (l.regrip <= 0) {
    for (const [kind, list] of [["lantern", level.lanterns], ["handle", level.handles]] as const) {
      // Against the eclipse, the handles replace the lanterns for the last gesture.
      if (w.boss && (kind === "handle") !== (w.boss.mode === "final")) continue;
      const ref = list.findIndex((p: Point & { only?: 0 | 1 }) => (p.only ?? who) === who && Math.hypot(p.x - l.x, p.y - l.y) < REACH);
      if (ref >= 0) return { kind, ref, dx: 0, dy: 0 };
    }
  }
  if (l.solid >= 0) {
    const s = w.solids[l.solid];
    return { kind: "ground", ref: l.solid, dx: l.x - s.x, dy: l.y - s.y };
  }
  if (l.wall && l.regrip <= 0) {
    const s = w.solids[l.wallSolid];
    return { kind: "wall", ref: l.wallSolid, dx: l.x - s.x, dy: l.y - s.y };
  }
  return null;
}

function control(w: World, l: Light, wanted: Input, who: number) {
  const level = levelOf(w);
  l.frozen = Math.max(0, l.frozen - STEP);
  const input = l.frozen > 0 ? { ...idleInput(), jump: l.last.jump, grip: false } : wanted;
  const pressed = input.jump && !l.last.jump;
  l.last = { jump: input.jump, grip: input.grip };
  l.buffer = pressed ? 0.12 : Math.max(0, l.buffer - STEP);
  l.coyote = l.solid >= 0 ? 0.1 : Math.max(0, l.coyote - STEP);
  l.regrip = Math.max(0, l.regrip - STEP);
  l.stun = Math.max(0, l.stun - STEP);
  l.safe = Math.max(0, l.safe - STEP);
  const x = l.stun > 0 ? 0 : Math.max(-1, Math.min(1, input.x));
  if (Math.abs(x) > 0.2) l.face = Math.sign(x);

  if (l.hold) {
    const { kind, ref } = l.hold;
    const top = level.solids[ref]?.h ? w.solids[ref]?.y : 0;
    // A wall gives a hold, not a ladder: only its lip can be climbed alone.
    const climb = kind !== "wall" || l.y - (top ?? 0) < 100;
    if (l.buffer > 0 && climb) {
      l.hold = null;
      l.regrip = 0.28;
      l.buffer = l.coyote = 0;
      l.jumped = true;
      l.vy = -(kind === "ground" ? JUMP : LEAP);
      l.vx = kind === "wall" ? 0 : x * 380;
      w.events.push({ type: "jump", x: l.x, y: l.y, who });
    } else if (!input.grip) {
      l.hold = null;
      l.regrip = 0.28;
      w.events.push({ type: "release", x: l.x, y: l.y, who, power: w.tension });
    } else return;
  } else if (input.grip && l.stun <= 0) {
    const hold = tryHold(w, l, who);
    if (hold) {
      l.hold = hold;
      l.vx = l.vy = 0;
      w.events.push({ type: "grip", x: l.x, y: l.y, who, power: hold.kind === "ground" ? 0 : 1 });
      return;
    }
  }

  if (l.buffer > 0 && l.coyote > 0 && l.stun <= 0) {
    l.vy = -JUMP + Math.min(0, l.solid >= 0 ? w.solids[l.solid].vy : 0);
    l.buffer = l.coyote = 0;
    l.solid = -1;
    l.jumped = true;
    w.events.push({ type: "jump", x: l.x, y: l.y, who });
  }
  const grounded = l.solid >= 0;
  const carry = grounded ? w.solids[l.solid].vx : 0;
  const speed = l.vx - carry;
  if (Math.abs(x) > 0.15) {
    const goal = x * RUN;
    // Keep the momentum of a swing or a catapult: never brake in its own direction.
    if (grounded || Math.sign(goal) !== Math.sign(speed) || Math.abs(speed) < Math.abs(goal)) {
      const change = (grounded ? 3800 : 1900) * STEP;
      l.vx = carry + speed + Math.max(-change, Math.min(change, goal - speed));
    }
  } else if (grounded) {
    const friction = (w.linked && w.tension > 0.05 ? 1200 : 2800) * STEP;
    l.vx = carry + Math.sign(speed) * Math.max(0, Math.abs(speed) - friction);
  }
  // Releasing the button early shortens the jump.
  if (l.vy >= 0) l.jumped = false;
  l.vy += GRAVITY * (l.jumped && !input.jump ? 2 : 1) * STEP;
}

function collide(w: World, l: Light, who: number) {
  const falling = l.vy;
  const wasGrounded = l.solid >= 0;
  const level = levelOf(w);
  l.solid = -1;
  l.wall = 0;
  for (let i = 0; i < level.solids.length; i++) {
    const s = level.solids[i], at = w.solids[i];
    if ((s.only ?? who) !== who) continue;
    const px = Math.max(at.x, Math.min(at.x + s.w, l.x));
    const py = Math.max(at.y, Math.min(at.y + s.h, l.y));
    let nx = l.x - px, ny = l.y - py;
    let d = Math.hypot(nx, ny);
    // Barely lifted by the thread, a light can still push off the ground.
    if (d < RADIUS + 7 && ny / d < -0.65 && l.vy > -90) l.coyote = Math.max(l.coyote, 0.05);
    if (d >= RADIUS + 0.5) continue;
    if (d === 0) {
      // The centre is inside: leave through the nearest side.
      const sides = [l.x - at.x, at.x + s.w - l.x, l.y - at.y, at.y + s.h - l.y];
      const near = sides.indexOf(Math.min(...sides));
      nx = near === 0 ? -1 : near === 1 ? 1 : 0;
      ny = near === 2 ? -1 : near === 3 ? 1 : 0;
      d = -sides[near];
    } else {
      nx /= d;
      ny /= d;
    }
    if (d < RADIUS) {
      l.x += nx * (RADIUS - d);
      l.y += ny * (RADIUS - d);
    }
    const into = (l.vx - at.vx) * nx + (l.vy - at.vy) * ny;
    if (into < 0) {
      l.vx -= into * nx;
      l.vy -= into * ny;
    }
    if (ny < -0.65 && into <= 1) l.solid = i;
    else if (Math.abs(nx) > 0.8) {
      l.wall = -Math.sign(nx);
      l.wallSolid = i;
    }
  }
  if (l.solid >= 0 && !wasGrounded && falling > 260)
    w.events.push({ type: "land", x: l.x, y: l.y + RADIUS, who, power: Math.min(1, falling / 1100) });
}

/** Weight on a solid: standing counts once, holding on counts double. */
const weight = (w: World, solid: number) =>
  w.lights.reduce((sum, l) => sum + (l.solid === solid ? (l.hold ? 2 : 1) : 0), 0);

/** Position of a source or crystal, which may travel with a solid. */
export const pinned = (w: World, p: Point & { on?: number }): Point =>
  p.on === undefined ? p : { x: w.solids[p.on].x + p.x, y: w.solids[p.on].y + p.y };
/** Light crosses from a source to a point when the thread touches both. */
export const conducts = (w: World, p: Point) =>
  w.linked && threadDistance(w, p).distance < 30
  && levelOf(w).sources.some((s) => threadDistance(w, pinned(w, s)).distance < 30);

function machines(w: World) {
  const level = levelOf(w);
  const signals: Record<string, boolean> = {};
  level.plates.forEach((p, i) => {
    const down = w.lights.some((l) =>
      l.solid >= 0 && Math.abs(l.x - p.x) < p.w / 2 + 8 && Math.abs(l.y - p.y + RADIUS) < 12);
    if (down && !w.plates[i]) w.events.push({ type: "plate", x: p.x, y: p.y });
    w.plates[i] = down;
    signals[p.signal] ||= down;
  });
  level.crystals.forEach((c, i) => {
    const at = pinned(w, c), before = w.crystals[i];
    if (!(c.latch && before >= 1))
      w.crystals[i] = Math.max(0, Math.min(1, before + (conducts(w, at) ? 3 : -2) * STEP));
    if (before < 1 && w.crystals[i] >= 1) w.events.push({ type: "crystal", x: at.x, y: at.y, who: i });
    signals[c.signal] ||= w.crystals[i] >= 1 || (before >= 1 && w.crystals[i] > 0);
  });
  w.signals = signals;
  level.solids.forEach((s, i) => {
    if (s.move) w.solids[i] = place(s, w.time);
    if (!s.signals) return;
    const at = w.solids[i], [opening, closing] = s.speed ?? [300, 300];
    const wanted = (s.latch && at.shift > 0) || s.signals.every((name) => signals[name]);
    const size = Math.abs(s.shift ?? 0), before = at.shift;
    at.shift = Math.max(0, Math.min(1, before + ((wanted ? opening : -closing) * STEP) / size));
    if (s.door && before === 0 && at.shift > 0) w.events.push({ type: "open", x: at.x + s.w / 2, y: s.y + s.h / 2 });
    if (s.door && before > 0 && at.shift === 0) w.events.push({ type: "close", x: at.x + s.w / 2, y: s.y + s.h });
    const y = s.y + (s.shift ?? 0) * at.shift;
    at.vy = (y - at.y) / STEP;
    at.y = y;
  });
  for (const { a, b, range } of level.scales) {
    const goal = Math.max(-1, Math.min(1, weight(w, a) - weight(w, b))) * range;
    const now = w.solids[a].y - level.solids[a].y;
    const next = now + Math.max(-230 * STEP, Math.min(230 * STEP, goal - now));
    for (const [i, side] of [[a, 1], [b, -1]]) {
      const y = level.solids[i].y + side * next;
      w.solids[i].vy = (y - w.solids[i].y) / STEP;
      w.solids[i].y = y;
    }
  }
  const [a, b] = w.lights;
  level.blades.forEach((blade, i) => {
    w.blades[i] = !blade.period || w.time % blade.period < blade.period * 0.6;
    if (!w.blades[i] || !w.linked || (a.x - blade.x) * (b.x - blade.x) >= 0) return;
    const y = a.y + ((blade.x - a.x) / (b.x - a.x)) * (b.y - a.y);
    if (y > blade.top && y < blade.bottom) snap(w);
  });
}

export function step(w: World, inputs: readonly [Input, Input]) {
  const level = levelOf(w);
  w.events.length = 0;
  if (w.won) {
    w.lights.forEach((l, who) => {
      if (l.hold && (l.hold.kind === "handle" || l.hold.kind === "lantern")) return settle(l, spot(w, l.hold));
      l.vx *= 0.96;
      l.vy += GRAVITY * STEP;
      l.x += l.vx * STEP;
      l.y += l.vy * STEP;
      collide(w, l, who);
    });
    return;
  }
  w.time += STEP;
  machines(w);
  if (w.fading > 0) {
    w.fading -= STEP;
    if (w.fading <= 0) respawn(w);
    return;
  }
  const [a, b] = w.lights;
  control(w, a, inputs[0], 0);
  control(w, b, inputs[1], 1);

  if (w.linked) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    const reeling = [a, b].some((l, i) => l.hold && inputs[i].y > 0.5) && !(a.hold && b.hold);
    if (reeling && d - w.rest < 110) w.rest = Math.max(SHORTEST, w.rest - 250 * STEP);
    else if (!reeling) w.rest = Math.min(REST, w.rest + 320 * STEP);
    const stretch = d - w.rest;
    w.tension = Math.max(0, stretch / SNAP);
    if (w.tension >= 1) snap(w);
    else if (stretch > 0) {
      const nx = dx / d, ny = dy / d;
      const away = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      const pull = Math.max(0, STIFFNESS * stretch + 5 * away) * STEP;
      if (!a.hold && !a.frozen) { a.vx += nx * pull; a.vy += ny * pull; }
      if (!b.hold && !b.frozen) { b.vx -= nx * pull; b.vy -= ny * pull; }
    }
  } else {
    w.tension = 0;
    w.rejoin -= STEP;
    const parted = level.blades.some((blade, i) => w.blades[i] && (a.x - blade.x) * (b.x - blade.x) < 0);
    if (Math.hypot(b.x - a.x, b.y - a.y) < REJOIN && !a.stun && !b.stun && !parted) {
      w.linked = true;
      w.rest = REST;
      w.events.push({ type: "link", x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    } else if (w.rejoin <= 0) return fall(w, a);
  }

  w.lights.forEach((l, who) => {
    if (l.hold) {
      const { kind, ref, dx, dy } = l.hold;
      if (kind === "ground" || kind === "wall") {
        l.x = w.solids[ref].x + dx;
        l.y = w.solids[ref].y + dy;
      } else {
        settle(l, spot(w, l.hold));
      }
      l.solid = kind === "ground" ? ref : -1;
    } else if (l.frozen > 0) {
      l.vx = l.vy = 0;
    } else {
      l.x += l.vx * STEP;
      l.y += l.vy * STEP;
      collide(w, l, who);
    }
    if (l.y > level.bottom) fall(w, l);
  });

  level.shades.forEach((s, i) => {
    const shade = w.shades[i];
    if (shade.gone) return;
    const phase = Math.sin((w.time * Math.PI * 2) / s.period);
    shade.x = s.x + s.dx * phase;
    shade.y = s.y + s.dy * phase;
    const near = threadDistance(w, shade);
    if (w.linked && w.tension > 0.03 && near.t > 0.1 && near.t < 0.9 && near.distance < SHADE) {
      shade.gone = true;
      w.events.push({ type: "shade", x: shade.x, y: shade.y });
      return;
    }
    w.lights.forEach((l, who) => {
      if (Math.hypot(l.x - shade.x, l.y - shade.y) < RADIUS + SHADE - 8) strike(w, who, shade.x);
    });
  });
  if (w.boss) stepBoss(w, w.boss);

  level.stars.forEach((p, i) => {
    if (w.stars[i]) return;
    if (w.lights.some((l) => Math.hypot(l.x - p.x, l.y - p.y) < 44)
      || (w.linked && threadDistance(w, p).distance < 24)) {
      w.stars[i] = true;
      w.events.push({ type: "star", x: p.x, y: p.y });
    }
  });
  flowersOf(w).forEach((p, i) => {
    if (w.flowers[i] || !w.lights.some((l) => Math.abs(l.x - p.x) < 105 && Math.abs(l.y - p.y) < 150)) return;
    w.flowers[i] = true;
    w.events.push({ type: "flower", x: p.x, y: p.y });
  });
  level.lamps.forEach((p, i) => {
    if (w.lamps[i] || !w.lights.some((l) => Math.hypot(l.x - p.x, l.y - (p.y - 40)) < 85)) return;
    w.lamps[i] = true;
    w.checkpoint = Math.max(w.checkpoint, i);
    w.events.push({ type: "lamp", x: p.x, y: p.y - 90 });
  });
  if (w.boss?.mode === "calm" ? w.boss.t > 2.4 : w.linked && a.hold?.kind === "handle" && b.hold?.kind === "handle" && a.hold.ref !== b.hold.ref) {
    w.won = true;
    w.events.push({ type: "win", x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  }
}
export function summary(w: World) {
  const count = (list: boolean[]) => list.filter(Boolean).length;
  return {
    time: w.time,
    stars: count(w.stars),
    bloom: Math.round((count(w.flowers) / (w.flowers.length || 1)) * 100),
    snaps: w.snaps,
    falls: w.falls,
  };
}
/** Return to the last lamp on request, without counting a fall. */
export function retreat(w: World) {
  if (!w.won && w.fading <= 0) w.fading = 0.35;
}
