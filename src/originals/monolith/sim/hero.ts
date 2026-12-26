// Player controller: from intentions to movement, blows, building and gestures.
import { item, ITEM_IDS } from "../data/items";
import { piece } from "../data/pieces";
import { CREATURES } from "../data/creatures";
import { molten, regionAt, sheltered } from "../world/land";
import { abs, atan2, clamp, cos, hypot, max, min, PI, sin, wrap } from "../world/noise";
import { count, empty, finsOf, give, glides, take } from "./bag";
import { aim, facing, place, remove, repair, toggle } from "./build";
import { loose, nockable, sweep, weaponOf } from "./combat";
import { feed, feedable, mendAll } from "./craft";
import { adrift, columnAt, edgeOf, levelAt, lifted, slick } from "./deep";
import { die, hurtHero } from "./harm";
import { gather, growthNear, inWater } from "./nature";
import { NODES } from "../data/nodes";
import { core } from "./stag";
import { pace } from "./pace";
import { eat, most, survive } from "./survival";
import { operate, targetFixture, HOLDS } from "./works";
import { takeGift, vowed } from "./story";
import { deedFor, handle, rideBeast } from "./tame";
import { board, deploy, dismount, drive } from "./rigs";
import { focus, lockedOn, lockOf, wardenUp } from "./wardens";
import { airAt, BAG, emit, flair, held, newBody, passable, train, zeroSkills, type Act, type ActKind, type Hero, type Intent, type Look, type Target, type World } from "./state";

const G = 18;
/** What help loses every second once nobody helps. */
const SLIP = 0.2;
export const PULL = { walk: 2.3, run: 4.7, sprint: 7.4, crouch: 2, guard: 2.2, swim: 2.9 };
export function newHero(id: number, look: Look, at: { x: number; y: number; z: number; yaw: number }): Hero {
  const h: Hero = {
    ...newBody(at.x, at.y, at.z, 0.34, 1.75), id, look, here: true, yaw: at.yaw, eyeYaw: at.yaw, eyePitch: -0.08, state: "up", since: 0, act: null, crouch: false, running: false, guarding: false, guardFor: 0, aiming: false, charge: 0, combo: 0, comboFor: 0, queued: false,
    coyote: 0, airFrom: at.y, safe: 1, health: 50, stamina: 75, tired: 0, meals: [], thirst: 0.85, rest: 1, heat: 0, wet: 0, air: 1, poison: 0, bleed: 0, infect: 0, sprain: 0, stun: 0, cosy: 0, comfort: 0, extra: 0, cover: 0, roof: false, warmth: 0, noise: 0,
    bag: empty(BAG), gear: { body: null, head: null, back: null }, held: 0, target: null, holding: 0, lock: -1, build: { piece: "floor", turn: 0, ghost: null }, busy: false, at: -1, reading: null, lexicon: {}, home: null, zip: null, ride: null, revive: 0,
    skills: zeroSkills(), stats: { felled: 0, mined: 0, kills: 0, built: 0, deaths: 0, saves: 0, metres: 0 }, stride: 0,
  };
  return h;
}
const act = (h: Hero, kind: ActKind, long: number, hit: number, more: Partial<Act> = {}) => {
  h.act = { kind, t: 0, long, hit, done: false, item: held(h)?.id ?? null, step: 0, x: 0, y: 0, z: 0, ...more };
};
const nope = (w: World, h: Hero, note: string) => emit(w, "nope", h, h.id, 1, note);
export function surface(w: World, h: Hero) {
  if (h.floor) {
    const p = h.floor.tag > 0 ? w.pieces.get(h.floor.tag) : null;
    return p ? piece(p.piece).matter : "stone";
  }
  const deep = inWater(w, h.x, h.z);
  if (deep > 0.05) return "water";
  if (h.z < -640) return (["mud", "mud", w.land.roadAt(h.x, h.z) < 2 ? "stone" : "gravel", w.land.roadAt(h.x, h.z) < 2 ? "gravel" : "mud", w.land.roadAt(h.x, h.z) < 2 ? "gravel" : "sand", slick(w, h) ? "ice" : "snow"] as const)[regionAt(h.z)];
  return sheltered(h.x, h.z) > 0.5 || w.land.sites.some((s) => s.major && !s.region && s.id !== "cradle" && hypot(s.x - h.x, s.z - h.z) < s.r * 0.7) ? "stone" : w.land.roadAt(h.x, h.z) < 2 ? "gravel" : "grass";
}

export function tickHero(w: World, h: Hero, i: Intent, dt: number) {
  h.since += dt;
  if (h.state === "dead") {
    if (h.since > 5) respawn(w, h);
    return;
  }
  h.noise = max(0, h.noise - dt * 1.6);
  h.guardFor = h.guarding ? h.guardFor + dt : 0;
  if ((h.comboFor -= dt) <= 0) h.combo = 0;
  look(w, h, i, dt);
  if (h.state === "down") {
    h.vx = h.vz = 0;
    h.vy -= G * dt;
    w.space.move(h, dt);
    h.health = 0;
    h.revive = max(0, h.revive - dt * SLIP);
    const alone = !w.heroes.some((o) => o !== h && o.here && o.state !== "dead" && o.state !== "down");
    if (h.since > 60 || (alone && h.since > 1.5)) die(w, h);
    return;
  }
  survive(w, h, dt);
  if (["down", "dead"].includes(h.state as string)) return;
  if (h.state === "sleep" || h.state === "sit") {
    h.vx = h.vz = 0;
    // Up again at the first move.
    if (h.since > 0.5 && (hypot(i.mx, i.my) > 0.5 || i.jump || i.dodge)) {
      h.state = "up";
      h.safe = max(h.safe, 0.3);
    }
    return;
  }
  if (h.state === "zip") return slideDown(w, h, i, dt);
  if (i.ping) {
    const dx = sin(h.eyeYaw) * cos(h.eyePitch), dy = sin(h.eyePitch), dz = cos(h.eyeYaw) * cos(h.eyePitch), t = w.space.ray(h.x, h.y + 1.6, h.z, dx, dy, dz, 260);
    if (t) {
      w.pins = [...w.pins.filter((p) => p.by !== h.id), { x: t.x, y: t.y, z: t.z, by: h.id, t: w.time }];
      emit(w, "ping", t, h.id);
    }
  }
  belt(h, i);
  if (h.state === "ride") return carried(w, h, i, dt);
  if (i.crouch && h.state === "up" && h.grounded) h.crouch = !h.crouch;
  move(w, h, i, dt);
  if (h.state === "up") verbs(w, h, i, dt);
  else {
    h.guarding = h.aiming = false;
    h.charge = 0;
    h.build.ghost = null;
  }
  if ((w.tick + h.id * 3) % 5 === 0) h.target = seek(w, h);
  reach(w, h, i, dt);
}

/** On something that moves by itself, or almost. */
function carried(w: World, h: Hero, i: Intent, dt: number) {
  const m = h.ride, r = m?.on === "rig" ? w.rigs.find((o) => o.id === m.id) : null, b = m?.on === "beast" ? w.beasts.find((o) => o.id === m.id && o.mood !== "dead") : null;
  h.target = null;
  h.guarding = h.crouch = h.running = false;
  h.noise = max(h.noise, r?.kind === "buggy" ? 0.35 + abs(r.speed) * 0.05 : b ? 0.4 : 0.15);
  if (!i.use) h.holding = 0;
  if ((!r && !b) || i.dodge || (i.use && h.holding === 0 && h.since > 0.4)) {
    h.holding = -1;
    return dismount(w, h);
  }
  if (b) rideBeast(w, h, b, i, dt);
  else drive(w, h, r!, i, dt);
  // Whoever is not driving has both hands free for a bow.
  const s = held(h);
  if (r && m!.seat === 1 && s && item(s.id).bow) verbs(w, h, { ...i, dodge: false, guard: false }, dt);
  else {
    h.aiming = false;
    h.charge = 0;
    if (i.light && r?.kind === "buggy" && h.act === null && w.tick % 12 === 0) emit(w, "horn", r, h.id);
  }
  w.land.confine(b ?? r!, passable(w));
}

function look(w: World, h: Hero, i: Intent, dt: number) {
  h.eyeYaw = wrap(h.eyeYaw + i.turn);
  h.eyePitch = clamp(h.eyePitch + i.tilt, -1.25, 1.1);
  if (i.lock) h.lock = h.lock === -1 ? best(w, h) : -1;
  const at = lockPoint(w, h);
  if (h.lock !== -1 && !at) h.lock = -1;
  if (at) {
    const dx = at.x - h.x, dz = at.z - h.z, d = hypot(dx, dz);
    h.eyeYaw = wrap(h.eyeYaw + wrap(atan2(dx, dz) - h.eyeYaw) * min(1, 9 * dt));
    h.eyePitch += (clamp(atan2(at.y - h.y - 2.1, max(2, d)), -0.5, 0.5) - h.eyePitch) * min(1, 6 * dt);
  }
}
export function lockPoint(w: World, h: Hero): { x: number; y: number; z: number } | null {
  if (h.lock === -2) return w.stag.engaged && w.stag.mood !== "dead" ? core(w.stag) : null;
  const k = lockedOn(w, h.lock);
  if (k) {
    // Among false ones, it only holds what this player can see.
    const s = k.shades.length ? k.shades.filter((o) => (o.for === -1 || o.for === h.id) && o.gone <= 0).sort((p, q) => hypot(p.x - h.x, p.z - h.z) - hypot(q.x - h.x, q.z - h.z))[0] : null;
    return !k.engaged || k.mood === "dead" ? null : s ? { x: s.x, y: k.y + 2.4, z: s.z } : focus(k);
  }
  const b = h.lock >= 0 ? w.beasts.find((o) => o.id === h.lock) : null;
  return b && b.mood !== "dead" && hypot(b.x - h.x, b.z - h.z) < 26 ? { x: b.x, y: b.y + b.height * 0.6, z: b.z } : null;
}
function best(w: World, h: Hero) {
  if (w.stag.engaged && hypot(w.stag.x - h.x, w.stag.z - h.z) < 45) return -2;
  const k = wardenUp(w);
  if (k && hypot(k.x - h.x, k.z - h.z) < 48) return lockOf(k.kind);
  let id = -1, score = 1.1;
  for (const b of w.beasts) {
    const d = hypot(b.x - h.x, b.z - h.z);
    if (b.mood === "dead" || b.pet || d > 20 || (CREATURES[b.kind].temper === "shy" && d > 12)) continue;
    const s = abs(wrap(atan2(b.x - h.x, b.z - h.z) - h.eyeYaw)) + d * 0.03;
    if (s < score) [id, score] = [b.id, s];
  }
  return id;
}
function belt(h: Hero, i: Intent) {
  let to = i.pick >= 0 ? i.pick : h.held;
  if (i.next) to = (h.held + 1) % 8;
  if (i.back) to = (h.held + 7) % 8;
  if (to === h.held || (h.act && h.act.kind !== "roll")) return;
  h.held = to;
  h.charge = 0;
  h.combo = 0;
}

function move(w: World, h: Hero, i: Intent, dt: number) {
  const m = min(1, hypot(i.mx, i.my)), sx = sin(h.eyeYaw), sz = cos(h.eyeYaw);
  let wx = 0, wz = 0;
  if (m > 0.05) {
    const l = hypot(i.mx, i.my), x = i.mx / l, y = i.my / l;
    wx = (sx * y - sz * x) * m;
    wz = (sz * y + sx * x) * m;
  }
  const soil = w.land.soil(h.x, h.z), water = w.land.waterAt(h.z), deep = (regionAt(h.z) === 4 ? levelAt(w, h.x, h.z) : water) - h.y, a = h.act, creative = w.rules.mode === "creative", lava = molten(h.z);
  const wasSwim = h.state === "swim", jet = columnAt(w, h.x, h.y, h.z);
  if (jet) return lifted(w, h, jet, i, dt);
  if (h.state !== "glide" && a?.kind !== "mantle" && !lava && water - soil > 1.25 && deep > (wasSwim ? 1 : 1.2)) h.state = "swim";
  else if (wasSwim) h.state = "up";
  if (h.state === "swim") {
    if (!wasSwim) {
      emit(w, "splash", h, h.id, min(1, -h.vy / 12 + 0.3));
      h.act = null;
      h.crouch = false;
    }
    // A blow is over sooner or later, in the water too.
    if (h.act && (h.act.t += dt) >= h.act.long) h.act = null;
    const tiredOut = h.stamina <= 0, speed = PULL.swim * (i.run && !tiredOut ? 1.45 : 1) * (1 + 0.4 * flair(h, "swim")) * (tiredOut ? 0.6 : 1) * finsOf(h), surfaceY = h.y + deep - 1.28;
    h.vx += (wx * speed - h.vx) * min(1, 4 * dt);
    h.vz += (wz * speed - h.vz) * min(1, 4 * dt);
    const want = i.guard ? -2.4 : i.rise ? 2.6 : h.y > surfaceY - 0.5 ? (surfaceY - h.y) * 3 : tiredOut ? 1 : 0.35;
    h.vy += (want - h.vy) * min(1, 5 * dt);
    if (h.y > surfaceY && h.vy > 0) h.vy = 0;
    if (m > 0.1) {
      turn(h, atan2(wx, wz), 5 * dt);
      if (!creative) h.stamina = max(0, h.stamina - 3.4 * (vowed(w, "sea", "water") ? 0.5 : 1) * dt * (i.run ? 1.8 : 1) * (1 - 0.5 * flair(h, "swim")));
      const before = h.stride;
      h.stride += (hypot(h.vx, h.vz) * dt) / 1.6;
      if (Math.floor(h.stride) !== Math.floor(before)) {
        emit(w, "swim", h, h.id);
        train(w, h, "swim", 1.4);
      }
    }
    h.airFrom = h.y;
    h.running = false;
    w.space.move(h, dt, 0.7);
    adrift(w, h, dt);
    w.land.confine(h, passable(w));
    if (regionAt(h.z) === 5) {
      const edge = edgeOf(w, h);
      if (edge && m > 0.3 && h.y > surfaceY - 0.7) {
        act(h, "mantle", 0.85, 9, { ...edge, done: true });
        h.state = "up";
        emit(w, "jump", h, h.id, 0.4);
        return;
      }
    }
    // Climbs out on whatever it swims into.
    if (h.bumped && m > 0.3) mantle(w, h, 1.9);
    return;
  }
  if (a?.kind === "mantle") {
    a.t += dt;
    const k = min(1, a.t / a.long), up = min(1, k * 1.7), on = clamp((k - 0.45) / 0.55);
    h.x += (a.x - h.x) * on * 0.35;
    h.z += (a.z - h.z) * on * 0.35;
    h.y += (a.y - h.y) * up * 0.3;
    h.vx = h.vy = h.vz = 0;
    if (k >= 1) {
      Object.assign(h, { x: a.x, y: a.y, z: a.z, act: null, grounded: true });
      h.airFrom = h.y;
    }
    return;
  }
  const slow = (h.sprain > 0 ? 0.62 : 1) * (deep > 0.35 ? 1 - 0.45 * min(1, deep) : 1) * (h.heat < -0.6 ? 0.8 : 1);
  h.running = i.run && m > 0.5 && !h.crouch && !h.guarding && !h.aiming && h.stamina > 0 && !(a && a.kind !== "roll") && h.grounded ? true : h.running && !h.grounded;
  if (i.run && h.crouch && m > 0.5) h.crouch = false;
  let speed = h.running ? PULL.sprint * (1 + 0.12 * flair(h, "run")) : h.crouch ? PULL.crouch * (1 + 0.5 * flair(h, "sneak")) : h.guarding || h.aiming || h.charge > 0 ? PULL.guard : m < 0.55 ? PULL.walk / max(0.3, m) : PULL.run;
  speed *= slow;
  if (h.stun > 0) speed *= 0.12;
  if (h.state === "glide") return glide(w, h, i, wx, wz, m, dt);

  if (a?.kind === "roll") {
    const k = a.t / a.long, v = (h.sprain ? 6 : 8.8) * (1 - k * 0.62);
    h.vx = a.x * v;
    h.vz = a.z * v;
  } else {
    const planted = a && ["light", "heavy", "plunge", "hurt", "parry", "eat", "gather"].includes(a.kind);
    const ice = h.grounded ? slick(w, h) : 0, grip = h.grounded ? (planted ? 7 : 13) * (1 - 0.82 * ice) : 2.6, tx = planted ? 0 : wx * speed, tz = planted ? 0 : wz * speed;
    // Hurts and gusts carry the body for a while before the legs take over.
    const over = hypot(h.vx, h.vz) > speed + 2 && h.grounded ? 0.35 : 1;
    if (h.grounded || m > 0.05) {
      h.vx += (tx - h.vx) * min(1, grip * over * dt);
      h.vz += (tz - h.vz) * min(1, grip * over * dt);
    }
    if (planted && (a.kind === "light" || a.kind === "heavy") && a.t > a.hit - 0.16 && a.t < a.hit + 0.04 && h.grounded) {
      h.vx += sin(h.yaw) * 26 * dt;
      h.vz += cos(h.yaw) * 26 * dt;
    }
  }
  // Which way the body faces.
  if (!a || a.kind === "eat" || a.kind === "draw") {
    if (h.guarding || h.aiming || h.lock !== -1 || h.charge > 0) turn(h, h.eyeYaw, 13 * dt);
    else if (m > 0.05) turn(h, atan2(wx, wz), 11 * dt);
  }
  if (h.running && !creative) {
    h.stamina -= dt * 8.4 * (1 - 0.45 * flair(h, "run"));
    h.tired = max(h.tired, 0.45);
  }
  // Jump, with a little mercy at the edge.
  h.coyote = h.grounded ? 0.12 : h.coyote - dt;
  if (i.jump && h.coyote > 0 && !(a && a.kind !== "roll") && h.stun <= 0) {
    if (h.bumped && mantle(w, h, 1.5)) return;
    const help = w.heroes.some((o) => o !== h && o.here && o.crouch && o.state === "up" && hypot(o.x - h.x, o.z - h.z) < 1.1);
    h.vy = help ? 9 : 6.3;
    h.grounded = false;
    h.coyote = 0;
    h.crouch = false;
    h.act = null;
    if (!creative) h.stamina = max(0, h.stamina - 6);
    h.tired = max(h.tired, 0.4);
    emit(w, "jump", h, h.id, help ? 1.6 : 1);
  } else if (i.jump && !h.grounded && h.vy < 3 && glides(h)) startGlide(w, h);
  if (!h.grounded && h.bumped && m > 0.3 && !a && mantle(w, h, 1.55)) return;
  if (i.rise && !h.grounded && glides(h) && h.vy < -5.5) startGlide(w, h);
  const ladder = h.bumped && h.bumped.tag > 0 && w.pieces.get(h.bumped.tag)?.piece === "ladder";
  if (ladder && m > 0.2) {
    h.vy = 2.9;
    h.airFrom = h.y;
  } else h.vy -= G * dt;
  const wasUp = !h.grounded, fell = h.airFrom, ox = h.x, oz = h.z;
  w.space.move(h, dt);
  w.land.confine(h, passable(w));
  if (h.grounded && (a?.kind === "light" || a?.kind === "heavy" || h.guarding || (m < 0.05 && !a && hypot(h.vx, h.vz) < 6))) {
    // Nobody follows a blow, or a last slide, into a hole in the ice.
    const o = w.land.holeAt(h.x, h.z, 0.2), d = o ? hypot(h.x - o.x, h.z - o.z) || 1 : 0;
    if (o && !w.land.holeAt(ox, oz)) Object.assign(h, { x: o.x + ((h.x - o.x) / d) * (o.r + 0.2), z: o.z + ((h.z - o.z) / d) * (o.r + 0.2), vx: 0, vz: 0 });
  }
  if (lava && h.y < water - 0.42 && water - w.land.soil(h.x, h.z) > 0.42) {
    // The crust holds, barely. The heat does not wait.
    h.y = water - 0.42;
    h.vy = max(0, h.vy);
    h.grounded = true;
  }
  if (lava && water - h.y > 0.12 && w.land.soil(h.x, h.z) < water - 0.1 && (w.tick + h.id * 9) % 24 === 0) {
    hurtHero(w, h, vowed(w, "forge", "end") ? 9 : 19, "blunt", { x: h.x - h.vx, z: h.z - h.vz }, 0, undefined, false);
    emit(w, "burn", h, h.id);
  }
  if (h.grounded) {
    if (wasUp) {
      land(w, h, fell);
      // One comes down on a foot.
      h.stride = Math.ceil(h.stride);
    }
    h.airFrom = h.y;
    const d = hypot(h.x - ox, h.z - oz), before = h.stride;
    // Counted in steps, not in metres: every whole number is a foot that touches the ground.
    h.stride = d > 0.004 ? h.stride + d / pace(h) : Math.floor(h.stride) + 0.12;
    h.stats.metres += d;
    if (d > 0.004) h.noise = max(h.noise, (h.running ? 0.85 : h.crouch ? 0.08 * (1 - flair(h, "sneak")) : m < 0.55 ? 0.2 : 0.42) * (deep > 0.1 ? 1.3 : 1));
    if (Math.floor(h.stride) !== Math.floor(before)) {
      emit(w, "step", h, h.id, h.running ? 1 : h.crouch ? 0.2 : m < 0.55 ? 0.32 : 0.55, surface(w, h));
      if (h.running) train(w, h, "run", 0.44);
      if (h.crouch && w.beasts.some((b) => hypot(b.x - h.x, b.z - h.z) < 16)) train(w, h, "sneak", 0.54);
    }
  } else h.airFrom = max(h.airFrom, h.y);
}
function land(w: World, h: Hero, from: number) {
  const drop = from - h.y, soft = w.land.waterAt(h.z) - h.y > 0.5;
  if (drop < 0.5) return;
  emit(w, "land", h, h.id, min(1, drop / 6), surface(w, h));
  h.noise = max(h.noise, min(1, drop / 5));
  if (h.act?.kind === "plunge") {
    h.act.t = max(h.act.t, h.act.hit);
    return;
  }
  if (drop > 7 && !soft && w.rules.mode !== "creative") {
    hurtHero(w, h, ((drop - 7) * 7) / max(0.5, w.rules.harm), "blunt", { x: h.x - sin(h.yaw), z: h.z - cos(h.yaw) }, 0, undefined, false);
    if (drop > 9.5) h.sprain = max(h.sprain, 75);
  }
}
function mantle(w: World, h: Hero, high: number): boolean {
  const s = h.bumped;
  if (!s || s.round || s.hw < 0.06) return false;
  // A little past the edge, on the other side of the face that was hit.
  const x = h.x + sin(h.yaw) * (h.radius + 0.42), z = h.z + cos(h.yaw) * (h.radius + 0.42), f = w.space.floorAt(x, z, h.y + high, 0.1), up = f.y - h.y;
  if (up < 0.5 || up > high || !f.solid) return false;
  if (w.space.ceilingAt(x, z, f.y + 0.1) < f.y + 1.2 || w.space.ceilingAt(h.x, h.z, h.y + 1) < f.y + 1.2) return false;
  act(h, "mantle", 0.3 + up * 0.16, 9, { x, y: f.y, z, done: true });
  h.state = "up";
  h.stamina = max(0, h.stamina - 4);
  emit(w, "jump", h, h.id, 0.4);
  return true;
}
const turn = (h: Hero, to: number, most: number) => {
  h.yaw = wrap(h.yaw + clamp(wrap(to - h.yaw) * min(1, most * 1.4), -most, most));
};
function startGlide(w: World, h: Hero) {
  if (h.y - w.space.floorAt(h.x, h.z, h.y).y < 2 || h.act?.kind === "plunge") return;
  h.state = "glide";
  h.act = null;
  h.charge = 0;
  h.vx = sin(h.yaw) * max(5, hypot(h.vx, h.vz));
  h.vz = cos(h.yaw) * max(5, hypot(h.vx, h.vz));
  emit(w, "glide", h, h.id);
}
function glide(w: World, h: Hero, i: Intent, wx: number, wz: number, m: number, dt: number) {
  if (m > 0.1) turn(h, atan2(wx, wz), 1.7 * dt);
  const air = airAt(w, h.z), out = 1 - sheltered(h.x, h.z), dive = clamp(-i.my), speed = 9.4 - dive * 2.5;
  h.vx += (sin(h.yaw) * speed + sin(air.dir) * air.wind * 2.4 * out - h.vx) * min(1, 1.8 * dt);
  h.vz += (cos(h.yaw) * speed + cos(air.dir) * air.wind * 2.4 * out - h.vz) * min(1, 1.8 * dt);
  h.vy += (-1.75 - dive * 0.8 - h.vy) * min(1, 3.5 * dt);
  h.airFrom = h.y;
  w.space.move(h, dt);
  w.land.confine(h, passable(w));
  if (h.grounded || !i.rise || h.bumped) {
    h.state = "up";
    if (h.grounded) emit(w, "land", h, h.id, 0.4, surface(w, h));
  }
}
function slideDown(w: World, h: Hero, i: Intent, dt: number) {
  const f = w.land.kit.fixtures[h.zip!.fixture], to = f.to!, long = hypot(to.x - f.x, to.y - f.y, to.z - f.z);
  h.zip!.t += (dt * (6 + min(9, h.since * 7))) / long;
  const t = min(1, h.zip!.t);
  h.x = f.x + (to.x - f.x) * t;
  h.z = f.z + (to.z - f.z) * t;
  h.y = f.y + 0.9 + (to.y - f.y - 0.9) * t - sin(t * PI) * long * 0.03;
  h.yaw = h.yaw + wrap(atan2(to.x - f.x, to.z - f.z) - h.yaw) * min(1, 6 * dt);
  h.vy = 0;
  h.airFrom = h.y;
  if (t >= 1 || i.jump || i.dodge) {
    h.state = "up";
    h.zip = null;
    h.vx = sin(h.yaw) * 5;
    h.vz = cos(h.yaw) * 5;
    h.airFrom = h.y;
  }
}

function verbs(w: World, h: Hero, i: Intent, dt: number) {
  const s = held(h), d = s && item(s.id), a = h.act, building = !!d?.build, busy = !!a && a.kind !== "draw";
  if (a && a.kind !== "mantle") {
    a.t += dt;
    if (!a.done && a.t >= a.hit) {
      a.done = true;
      h.noise = max(h.noise, 0.7);
      if (a.kind === "light") sweep(w, h, a.step === 2 ? 1.45 : 1, a.step === 2 ? 1.25 : 1);
      else if (a.kind === "heavy") sweep(w, h, 1.35 + a.step * 0.95, 1.35);
      else if (a.kind === "plunge") {
        if (h.grounded) sweep(w, h, 1.7, 3);
        else a.done = false;
      } else if (a.kind === "eat") eat(w, h);
    }
    if (a.kind === "light" && i.light && a.t > a.hit * 0.6) h.queued = true;
    if (a.t >= a.long) {
      h.act = null;
      if (h.queued && a.kind === "light") swing(w, h);
      h.queued = false;
    }
  }
  h.guarding = i.guard && !building && !busy && h.stun <= 0 && h.stamina > 0 && !d?.bow;
  h.aiming = i.aim && !building && !busy && !h.guarding;
  // A roll cancels almost everything.
  if (i.dodge && h.grounded && h.stun <= 0 && a?.kind !== "roll" && (!a || a.kind !== "hurt") && h.stamina > 4) {
    const l = hypot(i.mx, i.my), sx = sin(h.eyeYaw), sz = cos(h.eyeYaw), x = l > 0.2 ? (sx * i.my - sz * i.mx) / l : -sin(h.yaw), z = l > 0.2 ? (sz * i.my + sx * i.mx) / l : -cos(h.yaw);
    act(h, "roll", 0.56, 9, { x, z, done: true, step: l > 0.2 ? 1 : 0 });
    if (l > 0.2) h.yaw = atan2(x, z);
    h.safe = max(h.safe, 0.36);
    h.charge = 0;
    h.crouch = false;
    if (w.rules.mode !== "creative") h.stamina = max(0, h.stamina - 13);
    h.tired = 0.6;
    emit(w, "roll", h, h.id);
    return;
  }
  if (building) return construct(w, h, i);
  h.build.ghost = null;
  if (busy || h.stun > 0) {
    if (busy) h.charge = 0;
    return;
  }
  if (d?.bow) {
    // Draw while the trigger is held; letting go sends the arrow.
    if (i.heavy || (i.light && i.aim)) {
      if (!nockable(h)) {
        if (h.charge === 0) nope(w, h, "Plus de flèches");
        h.charge = 0.001;
        return;
      }
      h.charge = min(1, h.charge + dt / (d.bow.draw * (1 - 0.35 * flair(h, "aim"))));
      if (h.charge > 0.2) h.stamina = max(0, h.stamina - 5 * dt);
      h.tired = max(h.tired, 0.3);
    } else {
      if (h.charge > 0.12 && nockable(h)) loose(w, h);
      h.charge = 0;
    }
    return;
  }
  if (d && (d.meal || d.cure || d.drink) && !d.weapon) {
    if (i.light) act(h, "eat", d.drink ? 0.9 : 1.15, d.drink ? 0.6 : 0.85);
    return;
  }
  if (d?.gear) {
    if (i.light) {
      const old = h.gear[d.gear.slot];
      h.gear[d.gear.slot] = s;
      h.bag[h.held] = old;
      emit(w, "give", h, h.id, 1, s!.id);
    }
    return;
  }
  if (d?.rig) {
    if (i.light && deploy(w, h)) act(h, "place", 0.4, 9, { done: true });
    return;
  }
  if (d && !d.weapon && !d.shield) return;
  if (i.heavy) {
    if (h.stamina > 1) h.charge = min(1, h.charge + dt / 0.85);
    return;
  }
  if (h.charge > 0) {
    const arm = weaponOf(h), power = h.charge;
    h.charge = 0;
    if (power > 0.15) {
      act(h, "heavy", arm.windup * 0.9 + arm.recover * 1.5 + 0.1, arm.windup * 0.8, { step: power });
      cost(w, h, arm.cost * (1.2 + power));
      if (h.lock === -1 && hypot(i.mx, i.my) < 0.3) h.yaw = h.eyeYaw;
      emit(w, "heavy", h, h.id, power);
    }
    return;
  }
  if (i.light) {
    if (!h.grounded && h.airFrom - w.land.soil(h.x, h.z) > 1) {
      act(h, "plunge", 0.75, 0.28);
      cost(w, h, weaponOf(h).cost * 1.5);
      h.vy = min(h.vy, -3);
      emit(w, "swing", h, h.id, 1);
    } else if (h.grounded) swing(w, h);
  }
}
const cost = (w: World, h: Hero, n: number) => {
  if (w.rules.mode === "creative") return;
  h.stamina = max(0, h.stamina - n * (1 - 0.3 * flair(h, "fight")));
  h.tired = 0.75;
};
function swing(w: World, h: Hero) {
  const arm = weaponOf(h);
  if (h.stamina < 1) return nope(w, h, "À bout de souffle");
  // Aims for whatever is almost in front already.
  const goal = lockPoint(w, h);
  if (goal) h.yaw = atan2(goal.x - h.x, goal.z - h.z);
  else {
    let bestTurn = 0.95, to = NaN;
    for (const b of w.beasts) {
      const d = hypot(b.x - h.x, b.z - h.z), o = wrap(atan2(b.x - h.x, b.z - h.z) - h.eyeYaw);
      if (b.mood !== "dead" && d < arm.reach + 1.6 && abs(o) < bestTurn) [bestTurn, to] = [abs(o), o];
    }
    if (!Number.isNaN(to)) h.yaw = wrap(h.eyeYaw + to);
    else if (hypot(h.vx, h.vz) < 1.2 || h.crouch) h.yaw = h.eyeYaw;
  }
  const step = h.combo % 3, tired = h.stamina < arm.cost ? 1.35 : 1;
  act(h, "light", (arm.windup + arm.recover) * (step === 2 ? 1.3 : 1) * tired, arm.windup * (step === 2 ? 1.25 : 1) * tired, { step });
  h.combo++;
  h.comboFor = 1.1;
  cost(w, h, arm.cost);
  emit(w, "swing", h, h.id, step);
}
function construct(w: World, h: Hero, i: Intent) {
  h.build.ghost = aim(w, h, i.aim);
  h.guarding = h.aiming = false;
  if (i.guard && h.guardFor === 0 && !h.queued) {
    h.build.turn = (h.build.turn + 1) % 16;
    h.queued = true;
  }
  if (!i.guard) h.queued = false;
  if (h.act) return;
  if (i.light) {
    if (place(w, h)) {
      act(h, "place", 0.26, 9, { done: true });
      h.yaw = h.eyeYaw;
    }
  } else if (i.heavy && h.charge === 0) {
    h.charge = 0.01;
    if (remove(w, h)) act(h, "place", 0.3, 9, { done: true });
  } else if (!i.heavy) h.charge = 0;
}
export function choosePiece(h: Hero, id: Hero["build"]["piece"]) {
  if (h.build.piece !== id) h.build.turn = facing(h);
  h.build.piece = id;
}

// --- Reaching for things -------------------------------------------------------------
export const holdTime = (w: World, t: Target): number => (t.kind === "ally" ? 3 : t.kind === "grave" || t.kind === "gift" ? 0.4 : t.kind === "beast" ? 0.25 : t.kind === "fixture" ? (HOLDS[w.land.kit.fixtures[t.id].kind] ?? 0) : 0);
function seek(w: World, h: Hero): Target | null {
  if (h.busy) return null;
  if (h.state === "swim") {
    // Under water, only what lies at the bottom can be picked up.
    const f = w.land.kit.fixtures.find((o) => o.kind === "relic" && targetFixture(w, o) && hypot(o.x - h.x, o.y - h.y - 0.6, o.z - h.z) < 2.6);
    return f ? { kind: "fixture", id: f.id } : null;
  }
  if (h.state !== "up") return null;
  let found: Target | null = null, score = 2.1;
  const ex = sin(h.eyeYaw), ez = cos(h.eyeYaw), rate = (x: number, y: number, z: number, reach: number, weight = 1) => {
    const dx = x - h.x, dz = z - h.z, d = hypot(dx, dz);
    if (d > reach || abs(y - h.y - 0.7) > 2.1) return Infinity;
    const off = d < 0.6 ? 0 : 1 - (dx * ex + dz * ez) / d;
    return (d * 0.45 + off * 1.1) * weight;
  };
  const offer = (t: Target, s: number) => {
    if (s < score) [found, score] = [t, s];
  };
  for (const o of w.heroes) if (o !== h && o.here && o.state === "down") offer({ kind: "ally", id: o.id }, rate(o.x, o.y + 0.5, o.z, 2.6, 0.2));
  growthNear(w, h.x, h.z, 2.5, (g) => NODES[g.kind].tool === "hand" && offer({ kind: "growth", growth: g }, rate(g.x, g.y + 0.4, g.z, 2.5)));
  for (const p of w.pieces.values()) {
    const { role } = piece(p.piece);
    if (role && role !== "ladder" && role !== "beacon") offer({ kind: "piece", id: p.id }, rate(p.x, p.y + 0.6, p.z, role === "bed" ? 2.4 : 2.2, 1.02));
  }
  for (const b of w.beasts) if (abs(b.x - h.x) < 5 && abs(b.z - h.z) < 5 && deedFor(w, h, b)) offer({ kind: "beast", id: b.id }, rate(b.x, h.y + 0.7, b.z, 2.3 + b.radius, 0.8));
  for (const r of w.rigs) if (abs(r.y - h.y) < 2) offer({ kind: "rig", id: r.id }, rate(r.x, h.y + 0.7, r.z, 2 + r.radius, r.by === h.id ? 1.4 : 0.8));
  if (w.story.gift) offer({ kind: "gift" }, rate(w.story.gift.x, w.story.gift.y + 0.5, w.story.gift.z, 2.8, 0.7));
  for (const g of w.graves) offer({ kind: "grave", id: g.id }, rate(g.x, g.y + 0.5, g.z, 2.4, 0.5));
  for (const f of w.land.kit.fixtures) if (abs(f.x - h.x) < 5 && abs(f.z - h.z) < 5 && targetFixture(w, f)) offer({ kind: "fixture", id: f.id }, rate(f.x, f.kind === "lift" ? h.y + 0.7 : f.y + 0.8, f.z, f.kind === "lift" ? 2.3 : 3, 0.8));
  if (!found) {
    // Water one can reach, for a flask or for a mouth.
    const x = h.x + ex * 1.2, z = h.z + ez * 1.2, y = w.land.waterAt(z);
    if (inWater(w, x, z) > 0.1 && abs(y - h.y) < 1.2) return molten(z) ? null : { kind: "water", clean: regionAt(z) !== 1 };
  }
  return found;
}
/** Does the target of `use` still exist? */
const valid = (w: World, h: Hero, t: Target) =>
  t.kind === "piece" ? w.pieces.has(t.id) : t.kind === "ally" ? w.heroes[t.id]?.state === "down" : t.kind === "grave" ? w.graves.some((g) => g.id === t.id) : t.kind === "growth" ? w.marks.get(t.growth.id)?.health !== 0 : t.kind === "gift" ? !!w.story.gift : t.kind === "beast" ? w.beasts.some((b) => b.id === t.id && b.mood !== "dead" && hypot(b.x - h.x, b.z - h.z) < 4.5) : t.kind === "rig" ? w.rigs.some((r) => r.id === t.id) : t.kind === "fixture" ? h.state === "up" || h.state === "swim" : h.state === "up";
function reach(w: World, h: Hero, i: Intent, dt: number) {
  const t = h.target;
  if (!i.use) {
    h.holding = 0;
    return;
  }
  if (!t && !h.holding && !h.act && held(h) && item(held(h)!.id).build && mend(w, h)) {
    h.holding = -1;
    act(h, "gather", 0.3, 9, { done: true });
    return;
  }
  if (h.holding < 0 || !t || !valid(w, h, t) || (h.act && h.act.kind !== "gather")) return;
  h.holding += dt;
  const need = holdTime(w, t);
  if (t.kind === "ally") {
    const o = w.heroes[t.id];
    o.revive = min(1, o.revive + dt * (SLIP + 1 / (need * (1 - 0.4 * flair(h, "heal")) * (vowed(w, "deep", "we") ? 0.55 : 1))));
    if (o.revive >= 1) {
      o.state = "up";
      o.health = most(o).health * 0.4;
      o.stamina = 30;
      o.safe = 2.5;
      h.stats.saves++;
      h.holding = -1;
      train(w, h, "heal", 30);
      emit(w, "revived", o, h.id);
    }
    return;
  }
  if (h.holding < need) return;
  h.holding = -1;
  h.target = null;
  if (t.kind === "growth") {
    gather(w, h, t.growth);
    act(h, "gather", 0.3, 9, { done: true });
    h.yaw = atan2(t.growth.x - h.x, t.growth.z - h.z);
  } else if (t.kind === "gift") takeGift(w, h);
  else if (t.kind === "fixture") operate(w, h, w.land.kit.fixtures[t.id]);
  else if (t.kind === "grave") {
    const g = w.graves.find((o) => o.id === t.id)!;
    g.store.forEach((s, k) => {
      if (!s) return;
      const spot = h.bag.findIndex((o, n) => !o && n >= 8), free = spot < 0 ? h.bag.indexOf(null) : spot;
      if (free >= 0) {
        h.bag[free] = s;
        g.store[k] = null;
      }
    });
    if (g.store.every((s) => !s)) w.graves.splice(w.graves.indexOf(g), 1);
    else nope(w, h, "Sac plein");
    emit(w, "chest", h, h.id, 1);
  } else if (t.kind === "beast") handle(w, h, w.beasts.find((b) => b.id === t.id)!);
  else if (t.kind === "rig") board(w, h, w.rigs.find((r) => r.id === t.id)!);
  else if (t.kind === "water") drink(w, h, t.clean);
  else touch(w, h, t.id);
}
function drink(w: World, h: Hero, clean: boolean) {
  const flask = h.bag.find((s) => s?.id === "flask");
  if (flask && clean && (flask.wear ?? 0) < item("flask").drink!) flask.wear = item("flask").drink;
  h.thirst = min(1, h.thirst + 0.45);
  if (!clean) h.poison = min(1, h.poison + 0.22);
  act(h, "gather", 0.5, 9, { done: true });
  emit(w, "drink", h, h.id, clean ? 1 : 0.3);
}
const SEEDS = ITEM_IDS.filter((id) => item(id).seed);
function touch(w: World, h: Hero, id: number) {
  const p = w.pieces.get(id)!, { role } = piece(p.piece);
  switch (role) {
    case "door":
    case "light":
      return toggle(w, p, h.id);
    case "trough": case "turret":
    case "chest":
      h.busy = true;
      h.at = id;
      p.open = true;
      return emit(w, "chest", p, h.id);
    case "bench":
      mendAll(w, h);
      h.busy = true;
      h.at = id;
      return;
    case "forge":
    case "cauldron":
    case "generator":
    case "fire":
    case "furnace": {
      const food = feedable(h, p);
      if (food && feed(w, h, p, food)) return void act(h, "gather", 0.24, 9, { done: true });
      if (role === "forge" || role === "cauldron") {
        h.busy = true;
        h.at = id;
      } else nope(w, h, role === "generator" ? "Rien à brûler" : role === "fire" ? "Rien à cuire ni à brûler" : "Rien à fondre ni à brûler");
      return;
    }
    case "bed":
      h.home = { x: p.x, y: p.y + 0.5, z: p.z };
      if (!h.roof) return nope(w, h, "Il faut un toit pour dormir");
      if (w.beasts.some((b) => b.foe === h.id && b.mood !== "dead" && hypot(b.x - h.x, b.z - h.z) < 25)) return nope(w, h, "Pas maintenant");
      Object.assign(h, { state: "sleep", since: 0, x: p.x, y: p.y + 0.5, z: p.z, yaw: p.yaw, vx: 0, vz: 0, act: null });
      return emit(w, "sleep", h, h.id);
    case "seat":
      Object.assign(h, { state: "sit", since: 0, x: p.x, y: p.y + 0.02, z: p.z, yaw: p.yaw, vx: 0, vz: 0, act: null });
      return;
    case "planter": {
      if (p.crop && p.level >= 1) {
        const n = 2 + (w.dice.roll() < 0.3 + flair(h, "grow") ? 1 : 0);
        give(w, h, p.crop, Math.round(n * max(1, w.rules.yield)), p);
        p.crop = null;
        p.level = 0;
        train(w, h, "grow", 16);
        w.revision++;
        return emit(w, "harvest", p, h.id);
      }
      if (p.crop) return nope(w, h, `Pousse à ${Math.floor(p.level * 100)} %`);
      const mine = held(h), seed = mine && item(mine.id).seed ? mine.id : (SEEDS.find((id) => count(h.bag, id) > 0) ?? null);
      if (!seed || !take(h.bag, seed, 1)) return nope(w, h, "Rien à planter");
      p.crop = seed;
      p.level = 0;
      train(w, h, "grow", 6);
      w.revision++;
      return emit(w, "plant", p, h.id);
    }
    case "collector": {
      if (p.level < 1) return nope(w, h, "Vide");
      const flask = h.bag.find((s) => s?.id === "flask"), sips = flask ? min(Math.floor(p.level), item("flask").drink! - (flask.wear ?? 0)) : 0;
      if (flask && sips > 0) flask.wear = (flask.wear ?? 0) + sips;
      p.level -= max(1, sips);
      h.thirst = min(1, h.thirst + 0.45);
      return emit(w, "drink", h, h.id);
    }
  }
}
/** The hammer mends what it points at. */
function mend(w: World, h: Hero) {
  const p = w.pieces.get(h.build.ghost?.aim ?? -1);
  return !!p && repair(w, h, p);
}
function respawn(w: World, h: Hero) {
  const c = w.land.site("cradle"), at = h.home && [...w.pieces.values()].some((p) => p.piece === "bed" && hypot(p.x - h.home!.x, p.z - h.home!.z) < 1) ? h.home : { x: c.x + sin(c.yaw) * 8, y: c.level + 0.1, z: c.z + cos(c.yaw) * 8 };
  Object.assign(h, { x: at.x + (h.id ? 0.7 : 0), y: at.y, z: at.z, vx: 0, vy: 0, vz: 0, state: "up", since: 0, act: null, safe: 4, health: 40, stamina: 60, poison: 0, bleed: 0, infect: h.infect * 0.5, sprain: 0, stun: 0, heat: 0, wet: 0, air: 1, thirst: max(h.thirst, 0.5), airFrom: at.y, crouch: false, lock: -1, ride: null, busy: false, charge: 0, zip: null });
  h.meals.forEach((m) => (m.left *= 0.5));
  emit(w, "respawn", h, h.id);
}
