import { RADIUS, REST, STEP, conducts, snap, strike, threadDistance, type World } from "./engine";
import { LEVELS, type BossKind } from "./levels";

// Three guardians. None is attacked by a single light: the thread is the weapon.
//  Phalène   catch its dive on a taut thread, then anchor both lights.
//  Horloger  bounce its cogs back off the thread, even with one light stopped in time.
//  Éclipse   carry light to the crystals, huddle against the dark, open it together.
const FLOOR = 700;
export type Mode =
  | "enter" | "hover" | "aim" | "dive" | "caught" | "hurt" | "calm"
  | "fight" | "beam" | "final";
export interface Boss {
  kind: BossKind;
  hp: number;
  max: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  mode: Mode;
  /** Seconds spent in this mode, and attacks made so far. */
  t: number;
  n: number;
  tx: number;
  ty: number;
  /** Dives chained in this attack. */
  chain: number;
  /** 0 to 1: the captured moth weakening, or the darkness gathering. */
  charge: number;
  next: number;
  mites: { x: number; y: number; vx: number; vy: number; life: number }[];
  cogs: { x: number; y: number; vx: number; vy: number; tx: number; back: boolean; spin: number }[];
  waves: { x: number; v: number }[];
  rays: { x: number; t: number }[];
  /** Seconds each eclipse crystal stays lit. */
  lit: number[];
}
export const MAX_HP: Record<BossKind, number> = { moth: 3, clock: 4, eclipse: 3 };
export const COG = 34;
export const COG_GRAVITY = 620;
export const RAY_WARN = 1.15;
export const NOVA_WARN = 2.6;
export const HUDDLE = 105;
const home = { moth: { x: 800, y: -160 }, clock: { x: 800, y: -220 }, eclipse: { x: 850, y: 190 } };

export const createBoss = (kind: BossKind, hp = MAX_HP[kind]): Boss => ({
  kind, hp, max: MAX_HP[kind], ...home[kind], vx: 0, vy: 0, mode: hp > 0 ? "enter" : "final", t: 0, n: 0,
  tx: 800, ty: FLOOR, chain: 0, charge: 0, next: 2, mites: [], cogs: [], waves: [], rays: [], lit: [0, 0, 0, 0],
});
const to = (b: Boss, mode: Mode) => {
  b.mode = mode;
  b.t = 0;
};
const say = (w: World, b: Boss, type: World["events"][number]["type"], who?: number) =>
  w.events.push({ type, x: b.x, y: b.y, who, power: 1 - b.hp / b.max });
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const ease = (rate: number) => 1 - Math.exp(-rate * STEP);

/** Taut: the thread can catch or bounce something. */
export const taut = (w: World) => {
  const [a, b] = w.lights;
  return w.linked && Math.hypot(a.x - b.x, a.y - b.y) > REST * 0.94;
};
const onThread = (w: World, p: { x: number; y: number }, reach: number) => {
  const near = threadDistance(w, p);
  return taut(w) && near.t > 0.12 && near.t < 0.88 && near.distance < reach;
};
const middle = (w: World) => (w.lights[0].x + w.lights[1].x) / 2;
const touch = (w: World, x: number, y: number, reach: number) =>
  w.lights.forEach((l, who) => {
    if (Math.hypot(l.x - x, l.y - y) < reach + RADIUS) strike(w, who, x);
  });
function wound(w: World, b: Boss) {
  b.hp--;
  b.charge = 0;
  b.cogs = [];
  b.waves = [];
  b.rays = [];
  b.mites = [];
  b.lit = [0, 0, 0, 0];
  for (const l of w.lights) l.safe = Math.max(l.safe, 1.6);
  say(w, b, "hurt");
  to(b, "hurt");
}

export function stepBoss(w: World, b: Boss) {
  b.t += STEP;
  if (b.mode === "calm") return;
  if (b.mode === "hurt" && b.t > 1.7) {
    if (b.hp > 0) {
      to(b, b.kind === "moth" ? "hover" : "fight");
      b.next = 1.1;
    } else if (b.kind === "eclipse") to(b, "final");
    else {
      say(w, b, "calm");
      to(b, "calm");
    }
  }
  if (b.kind === "moth") moth(w, b);
  else if (b.kind === "clock") clockwork(w, b);
  else eclipse(w, b);
}

function moth(w: World, b: Boss) {
  const angry = b.max - b.hp;
  if (b.mode === "enter" || b.mode === "hover" || b.mode === "hurt") {
    const x = clamp(middle(w) + Math.sin(w.time * 1.3) * 210, 200, 1400);
    b.x += (x - b.x) * ease(1.6);
    b.y += (290 + Math.sin(w.time * 2.6) * 34 - b.y) * ease(2);
    if (b.mode === "hover") {
      if (angry && b.n % 2 === 0 && b.t > 0.5 && b.t - STEP <= 0.5)
        for (const side of [-1, 1]) b.mites.push({ x: b.x + side * 60, y: b.y, vx: side * 220, vy: -60, life: 9 });
      // The last flutters push both lights around.
      if (angry > 1) for (const l of w.lights) if (!l.hold && l.solid >= 0) l.vx += Math.sin(w.time * 0.9) * 620 * STEP;
    }
    if (b.mode !== "hurt" && b.t > (b.mode === "enter" ? 2.6 : 2.3 - angry * 0.3)) {
      // With its last wing the first dive is a feint: it picks one light.
      b.chain = angry > 1 ? 1 : 0;
      b.n++;
      say(w, b, "warn");
      to(b, "aim");
    }
  } else if (b.mode === "aim") {
    const goal = b.chain ? w.lights[b.n % 2].x : middle(w);
    if (b.t < 0.55) b.tx = clamp(goal, 120, 1480);
    b.x += (b.tx - b.x) * ease(5);
    b.y += (215 - b.y) * ease(5);
    if (b.t > 0.95 - angry * 0.08) {
      const d = Math.hypot(b.tx - b.x, 660 - b.y), v = 880 + angry * 90;
      b.vx = ((b.tx - b.x) / d) * v;
      b.vy = ((660 - b.y) / d) * v;
      say(w, b, "dive");
      to(b, "dive");
    }
  } else if (b.mode === "dive") {
    b.x += b.vx * STEP;
    b.y += b.vy * STEP;
    if (onThread(w, b, 42)) {
      b.charge = 0;
      say(w, b, "catch");
      to(b, "caught");
      for (const l of w.lights) l.safe = Math.max(l.safe, 4);
    } else {
      touch(w, b.x, b.y, 46);
      if (b.y > 640) {
        w.events.push({ type: "slam", x: b.x, y: FLOOR });
        if (b.chain-- > 0) to(b, "aim");
        else to(b, "hover");
      }
    }
  } else if (b.mode === "caught") {
    const [p, q] = w.lights;
    const lift = 60 + 40 * Math.sin(b.t * 21) * (1 - b.charge);
    b.x += ((p.x + q.x) / 2 - b.x) * ease(16);
    b.y += ((p.y + q.y) / 2 - lift - b.y) * ease(16);
    for (const l of w.lights) if (!l.hold) {
      l.vx += Math.sign(b.x - l.x) * 900 * STEP;
      l.vy -= 900 * STEP;
    }
    const anchors = w.lights.filter((l) => l.hold).length;
    b.charge = clamp(b.charge + (anchors === 2 ? 0.95 : anchors ? 0.12 : -0.4) * STEP, 0, 1);
    if (b.charge >= 1) wound(w, b);
    else if (!w.linked || b.t > 4.2) {
      say(w, b, "escape");
      snap(w);
      to(b, "hover");
    }
  }
  b.mites = b.mites.filter((m) => {
    const target = w.lights.reduce((near, l) => (Math.hypot(l.x - m.x, l.y - m.y) < Math.hypot(near.x - m.x, near.y - m.y) ? l : near));
    const d = Math.hypot(target.x - m.x, target.y - m.y) || 1;
    m.vx += ((target.x - m.x) / d) * 300 * STEP - m.vx * 1.2 * STEP;
    m.vy += ((target.y - m.y) / d) * 300 * STEP - m.vy * 1.2 * STEP;
    m.x += m.vx * STEP;
    m.y += m.vy * STEP;
    m.life -= STEP;
    if (onThread(w, m, 30) || m.life <= 0) {
      w.events.push({ type: "shade", x: m.x, y: m.y });
      return false;
    }
    touch(w, m.x, m.y, 12);
    return true;
  });
}

function lob(w: World, b: Boss, x: number) {
  const time = 1.55, y = b.y + 60, tx = clamp(x, 90, 1510);
  b.cogs.push({ x: b.x, y, vx: (tx - b.x) / time, vy: (670 - y) / time - (COG_GRAVITY * time) / 2, tx, back: false, spin: 0 });
  say(w, b, "throw");
}
function clockwork(w: World, b: Boss) {
  const angry = b.max - b.hp;
  if (b.mode !== "hurt") b.x += (800 + Math.sin(w.time * 0.55) * (180 + angry * 50) - b.x) * ease(1.5);
  b.y += (250 - b.y) * ease(1.8);
  if (b.mode === "enter" && b.t > 2.4) to(b, "fight");
  if (b.mode === "fight") {
    b.next -= STEP;
    if (b.next <= 0) {
      // Cog, then a new idea each time the clock is hurt: wave, stopped time, both at once.
      const kind = ["cog", angry ? "wave" : "cog", angry > 1 ? "stop" : "cog"][b.n++ % 3];
      b.next = 3.5 - angry * 0.25;
      if (kind === "wave") {
        const side = b.n % 2 ? 1 : -1;
        b.waves.push({ x: side > 0 ? 0 : 1600, v: side * (500 + angry * 30) });
        w.events.push({ type: "slam", x: side > 0 ? 40 : 1560, y: FLOOR });
        if (angry > 2) lob(w, b, middle(w));
      } else if (kind === "stop") {
        const who = b.n % 2, l = w.lights[who];
        l.frozen = 2.7;
        l.hold = null;
        l.vx = l.vy = 0;
        w.events.push({ type: "freeze", x: l.x, y: l.y, who });
        b.tx = l.x + (l.x < 800 ? 125 : -125);
        b.charge = 0.75;
      } else lob(w, b, middle(w));
    }
    if (b.charge > 0 && (b.charge -= STEP) <= 0) {
      b.charge = 0;
      lob(w, b, b.tx);
    }
  }
  let struck = false;
  b.cogs = b.cogs.filter((c) => {
    c.spin += (c.back ? 16 : 5) * STEP;
    if (c.back) {
      const d = Math.hypot(b.x - c.x, b.y - c.y) || 1;
      c.x += ((b.x - c.x) / d) * 1050 * STEP;
      c.y += ((b.y - c.y) / d) * 1050 * STEP;
      if (d < 110) struck = true;
      return d >= 110;
    }
    c.vy += COG_GRAVITY * STEP;
    c.x += c.vx * STEP;
    c.y += c.vy * STEP;
    if (c.vy > 0 && onThread(w, c, COG + 6)) {
      c.back = true;
      w.events.push({ type: "bounce", x: c.x, y: c.y });
      return true;
    }
    touch(w, c.x, c.y, COG - 8);
    if (c.y > FLOOR - COG + 8) {
      w.events.push({ type: "break", x: c.x, y: FLOOR });
      return false;
    }
    return true;
  });
  b.waves = b.waves.filter((v) => {
    v.x += v.v * STEP;
    w.lights.forEach((l, who) => {
      if (!l.frozen && Math.abs(l.x - v.x) < 32 && l.y > FLOOR - 74) strike(w, who, v.x - Math.sign(v.v) * 20);
    });
    return v.x > -60 && v.x < 1660;
  });
  if (struck && b.mode === "fight") wound(w, b);
}

/** Crystals the eclipse currently has to be given. */
export const wanted = (b: Boss) => (b.hp === 3 ? [0, 1] : b.hp === 2 ? [2, 3] : [0, 1, 2, 3]);
function eclipse(w: World, b: Boss) {
  const angry = b.max - b.hp;
  b.y = 190 + Math.sin(w.time * 0.8) * 10;
  if (b.mode === "enter" && b.t > 2.4) to(b, "fight");
  if (b.mode === "final") {
    const [p, q] = w.lights;
    if (w.linked && p.hold?.kind === "handle" && q.hold?.kind === "handle" && p.hold.ref !== q.hold.ref) {
      say(w, b, "calm");
      to(b, "calm");
    }
    return;
  }
  if (b.mode === "beam") {
    if (b.t > 1.1) wound(w, b);
    return;
  }
  if (b.mode !== "fight") return;
  const crystals = LEVELS[w.id].crystals;
  b.lit = b.lit.map((left, i) => {
    if (!wanted(b).includes(i)) return 0;
    if (w.crystals[i] >= 1 && conducts(w, crystals[i])) {
      if (left <= 0) w.events.push({ type: "bounce", x: crystals[i].x, y: crystals[i].y });
      return b.hp === 1 ? 28 : 18;
    }
    return Math.max(0, left - STEP);
  });
  if (wanted(b).every((i) => b.lit[i] > 0)) {
    b.charge = 0;
    b.rays = [];
    say(w, b, "throw");
    return to(b, "beam");
  }
  if (b.charge > 0) {
    b.charge += STEP / NOVA_WARN;
    if (b.charge >= 1) {
      b.charge = 0;
      b.next = 2.6;
      const [p, q] = w.lights;
      if (Math.hypot(p.x - q.x, p.y - q.y) < HUDDLE) w.events.push({ type: "shield", x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
      else {
        say(w, b, "nova");
        [0, 1].forEach((who) => strike(w, who, b.x));
      }
    }
  } else if ((b.next -= STEP) <= 0) {
    if (b.n++ % 3 === 2) {
      b.charge = 0.001;
      say(w, b, "warn");
    } else {
      b.next = 3.9 - angry * 0.3;
      for (const l of w.lights) b.rays.push({ x: l.x, t: 0 });
      if (angry > 1) b.rays.push({ x: 850, t: -0.5 });
      w.events.push({ type: "warn", x: middle(w), y: 400 });
    }
  }
  b.rays = b.rays.filter((r) => {
    const before = r.t;
    r.t += STEP;
    if (before < RAY_WARN && r.t >= RAY_WARN) w.events.push({ type: "ray", x: r.x, y: FLOOR });
    if (r.t >= RAY_WARN && r.t < RAY_WARN + 0.22)
      w.lights.forEach((l, who) => { if (Math.abs(l.x - r.x) < 42 + RADIUS * 0.5) strike(w, who, r.x); });
    return r.t < RAY_WARN + 0.5;
  });
}
