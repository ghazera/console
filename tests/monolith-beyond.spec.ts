// The hanging sea and the frozen hall: what only they do.
import { expect, test } from "@playwright/test";
import { make } from "../src/originals/monolith/sim/bag";
import { bellAt, breakIce, currentAt, hearthAt, kindle, letGo, SLIDE } from "../src/originals/monolith/sim/deep";
import { Game } from "../src/originals/monolith/sim/game";
import { board, deploy } from "../src/originals/monolith/sim/rigs";
import { CHART } from "../src/originals/monolith/sim/state";
import { offer, WARDENS } from "../src/originals/monolith/sim/wardens";
import { UPPER } from "../src/originals/monolith/world/beyond";
import { HALLS, ICE, regionAt, SASES } from "../src/originals/monolith/world/land";
import { aimAt, begin, far, goTo, run, stand, travel, wrap } from "./support/explorers";
import { brave, feed, readyFor } from "./support/keepers";

const quiet = (w: ReturnType<typeof begin>["w"]) => Object.assign(w, { beasts: [], herds: [], quiet: 9999, day: 1.5 });

test("Monolith : l’autre mer est exactement là où le monde le dit", () => {
  expect(UPPER).toBe(HALLS[4].water + 118);
});

for (const kind of ["leviathan", "colosse"] as const)
  test(`Monolith : seul aussi, ${WARDENS[kind].name} peut tomber`, () => {
    test.setTimeout(120_000);
    const { w, g, heroes } = begin(9, 1), { b, home } = readyFor(w, kind);
    expect(offer(w, heroes[0], kind)).toBe(true);
    for (let t = 0; t < 480 && b.mood !== "dead"; t += 5) {
      feed(w);
      run(g, 5, (h, i, s) => (brave(h, w, i, kind, t + s), b.mood === "dead"));
      if (heroes[0].state === "dead") Object.assign(heroes[0], { state: "up", x: home.x, z: home.z + 19, y: home.level + 1, health: 150 });
    }
    expect(b.mood, `il lui reste ${Math.round(b.health)}`).toBe("dead");
  });

test("Monolith : les colonnes d’eau portent jusqu’aux îles, et déposent sur la terre", () => {
  const { w, g, heroes } = begin(11), h = heroes[0];
  quiet(w);
  expect(w.land.columns.length).toBeGreaterThan(2);
  for (const c of w.land.columns) {
    Object.assign(h, { x: c.x, z: c.z, y: Math.max(c.y0, w.land.waterAt(c.z)) + 0.5, vx: 0, vy: 0, vz: 0, state: "up", health: 100, stamina: 100 });
    let top = -999;
    run(g, 40, (o) => ((top = Math.max(top, o.y)), o.grounded && o.y > c.y1 - 6));
    expect(top, "porté tout en haut").toBeGreaterThan(c.y1 - 1.5);
    run(g, 1.5, () => {});
    expect(h.y, "et posé sur l’île").toBeGreaterThan(c.y1 - 6);
  }
});

test("Monolith : sous l’eau, l’air manque ; dans une cloche, il revient", () => {
  const { w, g, heroes } = begin(11), h = heroes[0], bells = w.land.kit.fixtures.filter((f) => f.kind === "bell");
  quiet(w);
  expect(bells.length).toBeGreaterThan(2);
  const b = bells.sort((p, q) => p.y - q.y)[0];
  h.gear.body = make("divesuit");
  // Beside it first, then in it.
  Object.assign(h, { x: b.x + 6, z: b.z, y: b.y + 0.3, state: "swim", vx: 0, vy: 0, vz: 0, airFrom: b.y });
  run(g, 5, (_, i) => void (i.guard = true));
  const low = h.air;
  expect(low).toBeLessThan(0.9);
  Object.assign(h, { x: b.x, z: b.z, y: b.y + 0.3, vx: 0, vz: 0 });
  expect(bellAt(w, h)).toBeTruthy();
  run(g, 0.8, (_, i) => void (i.guard = true));
  expect(h.air).toBeGreaterThan(low);
});

test("Monolith : le voilier emporte deux personnes, et les courants tournent en sens contraire", () => {
  const { w, g, heroes } = begin(11, 2), [a, b] = heroes, H = HALLS[4];
  quiet(w);
  const turn = (r: number) => currentAt(H.x + r, H.z).z;
  expect(turn(108) * turn(238)).toBeLessThan(0);
  // From the quay end, straight into the water.
  const s = w.land.site("jetty");
  let at: { x: number; z: number } | null = null;
  for (let r = 4; r < 90 && !at; r += 1) for (let k = 0; k < 24 && !at; k++) {
    const x = s.x + Math.sin(k / 3.8) * r, z = s.z + Math.cos(k / 3.8) * r;
    if (H.water - w.land.soil(x, z) > 3 && !w.space.ray(x, H.water + 1, z, 0, 0, -1, 30) && !w.space.ray(x, H.water + 1, z, 0, -1, 0, 1.6)) at = { x, z };
  }
  expect(at).toBeTruthy();
  for (const h of heroes) Object.assign(h, { ...at!, z: at!.z + 3 + h.id, y: H.water - 1, eyeYaw: Math.PI, yaw: Math.PI, state: "swim" });
  a.bag[0] = make("boatkit");
  a.held = 0;
  run(g, 0.2, () => {});
  a.eyeYaw = Math.PI;
  expect(deploy(w, a)).toBe(true);
  const boat = w.rigs[0], from = { x: boat.x, z: boat.z };
  board(w, a, boat);
  board(w, b, boat);
  expect([a.state, b.state]).toEqual(["ride", "ride"]);
  run(g, 9, (h, i) => h.id === 0 && ((i.my = 1), (i.run = true), false));
  expect(far(boat, from)).toBeGreaterThan(20);
  expect(far(b, boat)).toBeLessThan(2.2);
  expect(Game.load(JSON.parse(JSON.stringify(g.save()))).world.rigs[0].kind).toBe("boat");
});

test("Monolith : la glace s’ouvre, on en ressort, et elle se referme", () => {
  const { w, g, heroes } = begin(11), h = heroes[0], zero = w.land.site("zero");
  quiet(w);
  h.gear.body = make("thermsuit");
  stand(w, h, zero.x + 6, zero.z + 6);
  const top = HALLS[5].water + ICE, x = h.x, z = h.z;
  expect(Math.abs(h.y - top)).toBeLessThan(0.3);
  breakIce(w, x, z, 4, 8);
  const heard = run(g, 3, () => {});
  expect(heard).toContain("splash");
  expect(h.state).toBe("swim");
  expect(h.y).toBeLessThan(HALLS[5].water);
  run(g, 14, (o, i) => {
    i.turn = wrap(Math.PI / 2 - o.eyeYaw) * 0.3;
    i.my = 1;
    return o.state === "up" && o.grounded && o.y > top - 0.1;
  });
  expect(h.y, "remonté sur la glace").toBeGreaterThan(top - 0.15);
  stand(w, h, x + 12, z);
  run(g, 14, () => {});
  expect(w.land.holes.length).toBe(0);
  stand(w, h, x, z);
  run(g, 1, () => {});
  expect(h.y, "la glace tient de nouveau").toBeGreaterThan(top - 0.1);
});

test("Monolith : un coup ne fait pas tomber dans le trou, un pas oui", () => {
  const { w, g, heroes } = begin(11), h = heroes[0], zero = w.land.site("zero");
  quiet(w);
  h.gear.body = make("thermsuit");
  h.bag[0] = make("blackpike");
  stand(w, h, zero.x + 10, zero.z, -Math.PI / 2);
  breakIce(w, zero.x + 4.6, zero.z, 4.6, 60);
  run(g, 6, (_, i) => void (i.light = true));
  expect(h.state).toBe("up");
  run(g, 3, (_, i) => void (i.my = 1));
  expect(h.state).toBe("swim");
});

test("Monolith : un brasero allumé tient chaud, le froid mord sans lui", () => {
  const { w, g, heroes } = begin(11), h = heroes[0], f = w.land.kit.fixtures.find((o) => o.kind === "brazier" && o.rank === 9)!;
  quiet(w);
  stand(w, h, f.x + 1.6, f.z);
  run(g, 25, () => {});
  const cold = h.heat;
  kindle(w, h, f);
  expect(hearthAt(w, h)).toBeGreaterThan(0.5);
  run(g, 25, () => {});
  expect(h.heat).toBeGreaterThan(cold);
});

test("Monolith : l’avalanche prévient, puis emporte ; hors de son couloir, rien", () => {
  const { w, g, heroes } = begin(11, 2), [a, b] = heroes, C = HALLS[5], s = w.land.slides[0];
  quiet(w);
  const put = (h: typeof a, t: number) => {
    stand(w, h, C.x + Math.sin(t) * 220, C.z + Math.cos(t) * 220);
    h.health = 50;
    h.gear.body = make("thermsuit");
  };
  put(a, s);
  put(b, s + 0.32);
  letGo(w, s);
  const early = run(g, SLIDE.warn - 0.2, () => {});
  expect(early).toContain("avalanche");
  expect(early).not.toContain("buried");
  const heard = run(g, 14, () => {});
  expect(heard.filter((c) => c === "buried").length).toBe(1);
  expect(b.health).toBeGreaterThan(a.health);
  expect(w.slide).toBeNull();
});

test("Monolith : la dernière porte rend les coups", () => {
  const { w, g, heroes } = begin(11), h = heroes[0], f = w.land.kit.fixtures.find((o) => o.kind === "knock")!;
  quiet(w);
  h.gear.body = make("thermsuit");
  stand(w, h, f.x, f.z + 1.4, Math.PI);
  let n = 0, was = false;
  const heard = run(g, 14, (o, i, t) => {
    aimAt(o, i, f.x, f.y + 1.2, f.z);
    i.use = n < 3 && Math.round(t * 60) % 40 < 6 && t > 0.3;
    if (was && !i.use) n++;
    was = i.use;
  });
  expect(heard.filter((c) => c === "knock").length).toBe(7);
  expect(w.flags.knocks).toBe(1);
});

test("Monolith : on traverse la halle gelée à pied, de la porte au lac", () => {
  test.setTimeout(90_000);
  const { w, g, heroes } = begin(11), h = heroes[0];
  quiet(w);
  h.gear.body = make("thermsuit");
  stand(w, h, 0, SASES[4].to - 8, Math.PI);
  for (const id of ["halt", "zero"] as const) {
    const s = w.land.site(id);
    let ok: unknown = false;
    run(g, 200, (o, i) => {
      Object.assign(o, { health: 100, stamina: 100, safe: 9 });
      ok = travel(o, w, i, s.x, s.z + (id === "zero" ? 24 : 0), 6, true);
      return ok === true;
    });
    expect(ok, `${id} : arrêté à ${Math.round(far(h, s))} m`).toBe(true);
    expect(regionAt(h.z)).toBe(5);
  }
});

test("Monolith : une partie commencée avant ces deux halles les retrouve entières", () => {
  const { g } = begin(11, 2), old = JSON.parse(JSON.stringify(g.save()));
  // What a save knew when the world had four halls.
  old.flags.gates = [100, -1, -1];
  for (const k of ["leviathan", "colosse"]) {
    delete old.flags.fallen[k];
    delete old.flags.fed[k];
  }
  delete old.flags.knocks;
  old.air.length = 4;
  // One square of its map, twenty metres from the first room.
  const cells = new Uint8Array((45 * 168) / 8), row = Math.floor((20 + 2900) / CHART.cell), at = row * 45 + 22;
  cells[at >> 3] = 1 << (at & 7);
  old.seen = Buffer.from(cells).toString("base64");
  const { world: w } = Game.load(old), again = Game.load(old);
  expect(w.flags.gates).toEqual([100, -1, -1, -1, -1]);
  expect(w.air.length).toBe(6);
  expect(w.flags.fallen.colosse).toBe(0);
  expect(w.wardens.leviathan.health).toBeGreaterThan(0);
  expect(w.flags.knocks).toBe(0);
  expect(w.seen[Math.floor((20 - CHART.z) / CHART.cell) * CHART.w + 22], "la carte déjà dessinée reste à sa place").toBe(1);
  expect(w.seen.reduce((n, v) => n + v, 0)).toBe(1);
  again.join(0, { name: "Ada", suit: 1, skin: 2, hair: 0, tint: 3 });
  const h = again.world.heroes[0];
  stand(again.world, h, 0, SASES[3].to - 20);
  run(again, 20, (o, i) => void goTo(o, again.world, i, 0, HALLS[4].z, 5));
  expect(Number.isFinite(h.heat + h.air + h.wet)).toBe(true);
});
