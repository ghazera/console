import { expect, test } from "@playwright/test";
import { pace } from "../src/originals/monolith/sim/pace";
import { newHero } from "../src/originals/monolith/sim/hero";
import { idle, type Hero, type Intent } from "../src/originals/monolith/sim/state";
import { Stride } from "../src/originals/monolith/view/stride";
import { begin, clearing, stand } from "./support/explorers";

const DT = 1 / 60;
interface Seen {
  /** How far a planted foot moved, at worst, in one frame. */
  slide: number;
  /** How far a foot jumped in one frame, seen from the body. */
  leap: number;
  /** Height above the ground of the foot that lands, each time a step is heard. */
  heard: number[];
  legs: Stride;
  hero: Hero;
}
/** Plays the real rules on real ground, and draws the legs over them. */
function walk(seconds: number, plan: (i: Intent, t: number, h: Hero) => void, region: 0 | 2 = 0): Seen {
  const { g, w, heroes: [h] } = begin(21, 1, "creative"), at = clearing(w, region);
  stand(w, h, at.x, at.z);
  const legs = new Stride(), ground = (x: number, z: number) => Math.max(w.space.floorAt(x, z, h.y + 0.55).y, h.y - 0.7), out: Seen = { slide: 0, leap: 0, heard: [], legs, hero: h }, was = legs.feet.map(() => ({ x: 0, y: 0, z: 0, px: 0, pz: 0, down: true }));
  let air = 0, steps = h.stride;
  for (let k = 0; k < seconds * 60; k++) {
    const i = idle();
    plan(i, k * DT, h);
    w.beasts.length = 0;
    g.step([i, idle()]);
    const rung = g.drain().some((e) => e.cue === "step");
    if (h.grounded && air) steps = h.stride;
    air = h.grounded ? 0 : air + DT;
    const step = pace(h);
    if (h.grounded) steps += (Math.hypot(h.vx, h.vz) * DT) / step;
    steps = Math.abs(h.stride - steps) > 0.7 ? h.stride : steps + (h.stride - steps) * (1 - Math.exp(-DT * 16));
    legs.under = ground(h.x, h.z);
    legs.update({ x: h.x, y: h.y, z: h.z, yaw: h.yaw, vx: h.vx, vz: h.vz, vy: h.vy, cycles: steps / 2, step, crouch: h.crouch, sprint: h.running, air, braced: h.guarding, stiff: false, wade: 0, brake: 0, climb: 0 }, ground, DT);
    legs.feet.forEach((f, n) => {
      const o = was[n];
      expect([f.at.x, f.at.y, f.at.z, f.tip, f.yaw].every(Number.isFinite), "un pied perdu").toBe(true);
      // Under the ground, never by more than the thickness of a sole.
      if (h.grounded) expect(f.at.y - ground(f.at.x, f.at.z)).toBeGreaterThan(-0.12);
      if (k > 2) {
        if (f.down && o.down) out.slide = Math.max(out.slide, Math.hypot(f.x - o.px, f.z - o.pz));
        out.leap = Math.max(out.leap, Math.hypot(f.at.x - h.x - o.x, f.at.y - h.y - o.y, f.at.z - h.z - o.z));
      }
      Object.assign(o, { x: f.at.x - h.x, y: f.at.y - h.y, z: f.at.z - h.z, px: f.x, pz: f.z, down: f.down });
    });
    if (rung && k * DT > 0.8) out.heard.push(Math.min(...legs.feet.map((f) => f.at.y - ground(f.at.x, f.at.z))));
  }
  return out;
}
const GOING: [string, number, (i: Intent, t: number, h: Hero) => void][] = [
  ["marche", 0.13, (i) => void (i.my = 0.5)],
  ["course", 0.2, (i) => void (i.my = 1)],
  ["sprint", 0.3, (i) => void Object.assign(i, { my: 1, run: true })],
  ["accroupi", 0.14, (i, t) => void Object.assign(i, { my: 1, crouch: t < DT })],
  ["en reculant, en garde", 0.16, (i) => void Object.assign(i, { my: -1, guard: true })],
  ["de côté, en garde", 0.16, (i) => void Object.assign(i, { mx: 1, guard: true })],
];
for (const [name, most, plan] of GOING) test(`les pieds tiennent le sol : ${name}`, () => {
  const o = walk(4, plan);
  // One planted foot never moves; the other travels without jumping; and the ear agrees with the eye.
  expect(o.slide).toBeLessThan(0.001);
  expect(o.leap).toBeLessThan(most);
  expect(o.heard.length).toBeGreaterThan(5);
  expect(Math.max(...o.heard)).toBeLessThan(0.075);
});
test("à l'arrêt, les deux pieds reviennent sous le corps", () => {
  const o = walk(3.2, (i, t) => void Object.assign(i, t < 1.6 ? { my: 1, run: true } : {}));
  expect(o.legs.go).toBeLessThan(0.02);
  for (const f of o.legs.feet) {
    expect(f.down).toBe(true);
    expect(Math.hypot(f.x - o.hero.x, f.z - o.hero.z)).toBeLessThan(0.2);
  }
});
test("sauts, demi-tours et zigzags : aucun pied ne saute d'une image à l'autre", () => {
  const o = walk(9, (i, t) => {
    const a = Math.floor(t * 1.7) * 2.4;
    Object.assign(i, { my: Math.cos(a), mx: Math.sin(a), run: t > 4, jump: Math.floor(t * 60) % 80 === 0, guard: t > 7 });
  });
  expect(o.leap).toBeLessThan(0.42);
});
test("la longueur d'un pas suit la vitesse, sans à-coup", () => {
  const h = newHero(0, { name: "Ada", suit: 0, skin: 0, hair: 0, tint: 0 } as never, { x: 0, y: 0, z: 0, yaw: 0 });
  let last = pace(h);
  for (let v = 0; v < 9; v += 0.05) {
    h.vz = v;
    const now = pace(h);
    expect(now).toBeGreaterThanOrEqual(last - 1e-9);
    expect(now - last).toBeLessThan(0.05);
    last = now;
    // Between a stroll and a sprinter: never more than four steps a second.
    if (v > 1) expect(v / now).toBeLessThan(4.1);
  }
  h.vz = -2.2;
  expect(pace(h)).toBeLessThan(0.7);
});
