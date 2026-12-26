import { expect, test, type Page } from "@playwright/test";
import { SKIES } from "../src/originals/monolith/data/climate";
import { ITEM_IDS } from "../src/originals/monolith/data/items";
import { MODES } from "../src/originals/monolith/data/rules";
import { count, hand, make, put } from "../src/originals/monolith/sim/bag";
import { spawn } from "../src/originals/monolith/sim/beasts";
import { batter, erect, settle, shelter } from "../src/originals/monolith/sim/build";
import { craft, recipesFor } from "../src/originals/monolith/sim/craft";
import { Game } from "../src/originals/monolith/sim/game";
import { choosePiece } from "../src/originals/monolith/sim/hero";
import { Library } from "../src/originals/monolith/sim/save";
import { nave, wake } from "../src/originals/monolith/sim/stag";
import { idle, isNight, lightOf, type Hero, type World } from "../src/originals/monolith/sim/state";
import { most } from "../src/originals/monolith/sim/survival";
import { toast } from "../src/originals/monolith/ui/text";
import { gateZ, regionAt } from "../src/originals/monolith/world/land";
import { Dice } from "../src/originals/monolith/world/noise";
import { aimAt, begin, duel, gatherer, goTo, look, run, wrap } from "./support/explorers";

const far = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);
const stand = (w: World, h: Hero, x: number, z: number) => Object.assign(h, { x, z, y: Math.max(w.land.soil(x, z), w.space.floorAt(x, z, 999).y) + 0.05, vx: 0, vy: 0, vz: 0 });
const outfit = (h: Hero) => {
  h.bag.fill(null);
  put(h.bag, make("sword"));
  put(h.bag, make("targe"));
  h.gear.body = make("ironsuit");
  h.gear.head = make("helm");
  h.meals = [{ id: "stew", left: 1200 }, { id: "soup", left: 1200 }, { id: "steak", left: 780 }];
  h.health = most(h).health;
  h.stamina = most(h).stamina;
};
const memory = () => {
  const kept = new Map<string, string>();
  return { kept, getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
};

test("Monolith : une graine donne toujours le même monde, deux graines des mondes différents", () => {
  const shape = (seed: number) => {
    const { w } = begin(seed);
    return JSON.stringify([w.land.sites.map((s) => [s.id, s.x, s.z, s.level]), Array.from({ length: 60 }, (_, i) => w.land.soil(i * 13 - 390, i * 7 - 200))]);
  };
  expect(shape(12)).toBe(shape(12));
  expect(shape(12)).not.toBe(shape(13));
});

test("Monolith : à deux, ramasser, fabriquer hache et pic, abattre et extraire du métal", () => {
  const { g, w, heroes: [a, b] } = begin(2, 2), both = (first: ReturnType<typeof gatherer>, second: ReturnType<typeof gatherer>, limit = 420) => {
    const done = [false, false];
    run(g, limit, (h, i) => {
      done[h.id] ||= (h.id ? second : first)(h, w, i);
      return done[0] && done[1];
    });
    expect(done).toEqual([true, true]);
  };
  both(gatherer("wood", 10, "hand"), gatherer("wood", 10, "hand"));
  both(gatherer("stone", 8, "hand"), gatherer("stone", 8, "hand"));
  for (const h of [a, b]) for (const id of ["axe", "pick"]) expect(craft(w, h, recipesFor(w).find((r) => r.out === id)!)).toBe(true);
  // One cuts wood while the other digs scrap out of the machines.
  const wood = count(a.bag, "wood");
  both(gatherer("wood", wood + 14, "chop"), gatherer("scrap", 5, "mine"), 900);
  expect(a.stats.felled).toBeGreaterThan(0);
  expect(b.stats.mined).toBeGreaterThan(0);
  expect(a.skills.chop).toBeGreaterThan(0);
  expect(b.skills.mine).toBeGreaterThan(0);
});

test("Monolith : deux joueurs bâtissent un abri qui coupe la pluie, s’effondre et se répare", () => {
  const { g, w, heroes: [a, b] } = begin(1, 2), c = w.land.site("cradle"), at = { x: c.x - 2 * Math.cos(c.yaw) + 14 * Math.sin(c.yaw), z: c.z + 2 * Math.sin(c.yaw) + 14 * Math.cos(c.yaw) };
  stand(w, a, at.x, at.z);
  stand(w, b, at.x + 3, at.z - 3);
  for (const h of [a, b]) for (const id of ["wood", "wood", "stone", "resin"] as const) put(h.bag, make(id, 50));
  run(g, 1, () => {});
  const build = (h: Hero, piece: Hero["build"]["piece"], x: number, y: number, z: number, turn: number) => {
    const before = w.pieces.size, near = h.bag.findIndex((s) => s?.id === "hammer");
    h.held = near;
    choosePiece(h, piece);
    h.build.turn = turn;
    run(g, 1.2, (o, i, t) => {
      if (o !== h) return;
      aimAt(h, i, x, y, z);
      i.light = t > 0.1 && w.tick % 20 === 0;
      return w.pieces.size > before;
    });
    expect(w.pieces.size, `${piece} : ${h.build.ghost?.why}`).toBe(before + 1);
    return [...w.pieces.values()].at(-1)!;
  };
  const f = { x: Math.sin(a.eyeYaw), z: Math.cos(a.eyeYaw) }, s = build(a, "slab", a.x + f.x * 3.5, a.y, a.z + f.z * 3.5, 0);
  for (const [dx, dz] of [[2, 0], [0, 2], [2, 2]]) build(a, "slab", s.x + dx, s.y - 0.2, s.z + dz, 0);
  const mid = { x: s.x + 1, y: s.y + 0.02, z: s.z + 1 };
  // They stand back to back and take turns.
  Object.assign(a, mid);
  Object.assign(b, { ...mid, x: mid.x + 0.3 });
  let n = 0;
  for (const [dx, dz] of [[0, 2], [0, -2], [2, 0], [-2, 0]]) for (const k of [-1, 1]) build(n++ % 2 ? b : a, n === 1 ? "door" : "wall", mid.x + dx + (dz ? k : 0), s.y + 0.1, mid.z + dz + (dx ? k : 0), dx ? 4 : 0);
  expect([a.stats.built, b.stats.built].every((v) => v >= 4)).toBe(true);
  const roofs = [[-1, -1, 0], [1, -1, 0], [-1, 1, Math.PI], [1, 1, Math.PI]].map(([dx, dz, yaw]) => erect(w, "roof", mid.x + dx, s.y + 2, mid.z + dz, yaw));
  settle(w, [...w.pieces.keys()]);
  run(g, 1, () => {});
  expect(roofs.every((r) => w.pieces.has(r.id))).toBe(true);
  expect(shelter(w, mid.x, s.y + 1.2, mid.z).roof).toBe(true);
  Object.assign(w.air[0], { sky: "rain", next: "rain", left: 999 });
  Object.assign(a, mid);
  stand(w, b, mid.x + 9, mid.z + 9);
  run(g, 45, () => {});
  expect(a.wet).toBeLessThan(0.05);
  expect(b.wet).toBeGreaterThan(0.2);
  // A damaged wall is mended by the hammer that points at it.
  const wall = [...w.pieces.values()].find((p) => p.piece === "wall")!;
  wall.health *= 0.3;
  a.held = a.bag.findIndex((o) => o?.id === "hammer");
  run(g, 1.5, (h, i, t) => {
    if (h !== a) return;
    aimAt(a, i, wall.x, wall.y + 1, wall.z);
    i.use = t > 0.7;
  });
  expect(wall.health).toBeGreaterThan(150);
  // Without its walls the roof comes down.
  for (const p of [...w.pieces.values()]) if (p.piece === "wall" || p.piece === "door") batter(w, p, 9999);
  run(g, 3, () => {});
  expect(roofs.some((r) => w.pieces.has(r.id))).toBe(false);
});

test("Monolith : le jour, la nuit et tous les temps du ciel existent vraiment", () => {
  const { g, w, heroes: [a] } = begin(5, 1, "calm"), skies = new Set<string>(), light: number[] = [];
  stand(w, a, w.land.site("cradle").x, w.land.site("cradle").z);
  // Three days of a very short clock.
  w.rules.day = 4;
  let nights = 0, was = false, wind = 0, rain = 0;
  for (let k = 0; k < 24; k++) {
    w.air.forEach((o) => (o.left = 0));
    run(g, 30, () => {
      Object.assign(a, { health: 40, thirst: 1 });
      w.air.forEach((o) => skies.add(o.sky));
      light.push(lightOf(w));
      wind = Math.max(wind, w.air[0].wind);
      rain = Math.max(rain, w.air[0].rain);
      if (isNight(w) !== was) nights += (was = !was) ? 1 : 0;
    });
  }
  expect(nights).toBeGreaterThanOrEqual(2);
  expect(Math.min(...light)).toBeLessThan(0.05);
  expect(Math.max(...light)).toBeGreaterThan(0.95);
  expect(skies.size, [...skies].join(" ")).toBeGreaterThanOrEqual(6);
  expect(rain).toBeGreaterThan(0.5);
  expect(wind).toBeGreaterThan(0.5);
  expect(Object.keys(SKIES).length).toBeGreaterThanOrEqual(10);
});

test("Monolith : les bêtes vivent, fuient, suivent et attaquent", () => {
  const { g, w, heroes: [a] } = begin(7), at = { x: a.x + 30, z: a.z + 30 };
  w.beasts.length = 0;
  const shy = spawn(w, "ramelin", at.x, at.z), from = { x: shy.x, z: shy.z };
  run(g, 14, (h, i) => void goTo(h, w, i, shy.x, shy.z, 1, true));
  expect(shy.mood).toBe("flee");
  expect(far(shy, from)).toBeGreaterThan(12);
  // First day: the pack follows and watches. After dusk it does not hold back.
  w.beasts.length = 0;
  const wolf = spawn(w, "ferlou", a.x + 14, a.z);
  Object.assign(wolf, { aware: 1.6, foe: 0 });
  const full = (a.health = most(a).health);
  run(g, 25, () => {});
  expect(a.health).toBeGreaterThan(full - 1);
  expect(["stalk", "wary", "calm", "flee", "sleep"]).toContain(wolf.mood);
  w.day = 0.95;
  Object.assign(wolf, { x: a.x + 10, z: a.z, aware: 1.6, foe: 0 });
  const heard = run(g, 25, () => a.health < full - 5);
  expect(heard).toContain("howl");
  expect(a.health).toBeLessThan(full);
});

test("Monolith : chacun va où il veut, l’un relève l’autre et lui donne des objets", () => {
  const { g, w, heroes: [a, b] } = begin(3, 2), lake = w.land.site("cradle");
  stand(w, a, lake.x + 5, lake.z + 12);
  stand(w, b, 0, -760); // In the marsh, more than 700 metres away.
  const kept = { x: a.x, z: a.z };
  run(g, 20, (h, i) => {
    if (h === b) i.my = 1;
    Object.assign(h, { health: 40, poison: 0 });
  });
  expect(far(a, kept)).toBeLessThan(1);
  expect(regionAt(b.z)).toBe(1);
  expect(regionAt(a.z)).toBe(0);
  expect(far(a, b)).toBeGreaterThan(500);
  stand(w, b, a.x + 1.2, a.z);
  w.beasts.length = 0;
  Object.assign(b, { health: 0.01, bleed: 1 });
  run(g, 1, () => {});
  expect(b.state).toBe("down");
  const heard = run(g, 3.5, (h, i) => {
    if (h !== a) return;
    aimAt(a, i, b.x, b.y + 0.4, b.z);
    i.use = true;
    return b.state === "up";
  });
  expect(heard).toContain("revived");
  expect(a.stats.saves).toBe(1);
  put(a.bag, make("ingot", 6));
  expect(hand(w, a, a.bag.findIndex((s) => s?.id === "ingot"))).toBe(true);
  expect(count(b.bag, "ingot")).toBe(6);
});

test("Monolith : à deux, le Cerf de Fer tombe et son cœur ouvre le marais", () => {
  const { g, w, heroes } = begin(2, 2), n = nave(w);
  heroes.forEach((h) => {
    outfit(h);
    stand(w, h, n.x + 6 * h.id - 3, n.z + 20);
  });
  w.day = 0.4;
  wake(w);
  expect(w.flags.gate).toBe(false);
  const heard = run(g, 600, (h, i) => {
    duel(h, w, i);
    return w.stag.mood === "dead" || heroes.every((o) => o.state !== "up");
  });
  expect(w.stag.mood).toBe("dead");
  expect(w.stag.phase).toBe(3);
  expect(heard.filter((c) => c === "stagphase")).toHaveLength(2);
  expect(w.unlocks.has("stag")).toBe(true);
  const [a] = heroes, taken = (id: "heart") => run(g, 40, (h, i) => {
    const d = w.drops.find((o) => o.stack.id === id);
    if (h === a && d) goTo(a, w, i, d.x, d.z, 0.2);
    return heroes.some((o) => count(o.bag, id) > 0);
  });
  taken("heart");
  const owner = heroes.find((o) => count(o.bag, "heart"))!, lock = w.land.kit.fixtures.find((f) => f.kind === "heartlock")!;
  expect(owner).toBeTruthy();
  const north = (seconds: number) => {
    Object.assign(owner, { state: "up", health: 60 });
    stand(w, owner, 3, gateZ(0) + 6);
    run(g, seconds, (h, i) => void (h === owner && goTo(h, w, i, 3, gateZ(0) - 60, 1)));
    return owner.z;
  };
  expect(north(9)).toBeGreaterThan(gateZ(0) - 7);
  Object.assign(owner, { x: lock.x + Math.sin(lock.yaw) * 1.3, y: lock.y + 0.05, z: lock.z + Math.cos(lock.yaw) * 1.3, state: "up", health: 60 });
  const opening = run(g, 4, (h, i, t) => {
    if (h !== owner) return;
    aimAt(h, i, lock.x, lock.y + 1, lock.z);
    i.use = t > 0.3;
  });
  expect(opening).toContain("gate");
  expect(w.flags.gate).toBe(true);
  run(g, 12, () => {});
  expect(north(9)).toBeLessThan(gateZ(0) - 25);
});

test("Monolith : une partie sauvée se rouvre à l’identique, même si le dernier fichier est abîmé", () => {
  const { g, w, heroes: [a, b] } = begin(9, 2), shelf = memory(), library = new Library(shelf);
  put(a.bag, make("ingot", 9));
  put(b.bag, make("hide", 4));
  const chest = erect(w, "chest", a.x + 2, a.y, a.z + 2, 1);
  chest.store![3] = make("wire", 5);
  settle(w, [chest.id]);
  const plant = gatherer("wood", 6, "hand");
  run(g, 90, (h, i) => (h === a ? plant(a, w, i) : undefined));
  expect(library.write("monde", g.save(), 0, 1)).toBe(true);
  expect(library.write("monde", g.save(), 0, 2)).toBe(true);
  expect(library.list().map((e) => e.name)).toEqual(["Essai"]);
  const again = Game.load(library.read("monde")!.world), [c, d] = [again.join(0, look("Ada")), again.join(1, look("Sol"))];
  expect(far(c, a)).toBeLessThan(0.02);
  expect(far(d, b)).toBeLessThan(0.02);
  expect(count(c.bag, "ingot")).toBe(9);
  expect(count(c.bag, "wood")).toBe(count(a.bag, "wood"));
  expect(count(d.bag, "hide")).toBe(4);
  expect(again.world.pieces.get(chest.id)!.store![3]).toMatchObject({ id: "wire", n: 5 });
  expect(again.world.day).toBeCloseTo(w.day, 5);
  expect([...again.world.marks.keys()].sort()).toEqual([...w.marks.keys()].sort());
  // Somebody leaves, the world goes on, and they come back where they stood.
  const place = { x: d.x, z: d.z };
  again.leave(1);
  run(again, 5, () => {});
  expect(far(again.join(1, look("Sol")), place)).toBeLessThan(0.02);
  const key = [...shelf.kept.keys()].find((k) => k.endsWith("world.monde"))!;
  shelf.kept.set(key, shelf.kept.get(key)!.slice(0, 400));
  expect(library.read("monde")).toMatchObject({ rescued: true });
  library.remove("monde");
  expect(library.list()).toEqual([]);
  expect(library.read("monde")).toBeNull();
});

for (const [seed, mode] of [[21, "normal"], [22, "hard"], [23, "creative"]] as const)
  test(`Monolith : une demi-heure de n’importe quoi en mode ${MODES[mode].name.toLowerCase()} reste stable`, () => {
    let g = Game.create("Longue", seed, { ...MODES[mode].rules });
    g.join(0, look("Ada"));
    g.join(1, look("Sol"));
    const herds = g.world.beasts.length;
    const dice = new Dice(seed), wishes = [idle(), idle()], start = performance.now(), ticks = 30 * 3600;
    for (let k = 0; k < ticks; k++) {
      const w = g.world;
      for (const h of w.heroes) {
        const i = wishes[h.id];
        for (const key of ["jump", "dodge", "light", "lock", "ping", "next"] as const) i[key] = dice.roll() < 0.012;
        if (k % 40 === h.id) Object.assign(i, { mx: dice.roll() * 2 - 1, my: dice.roll() * 1.6 - 0.5, run: dice.roll() < 0.5, guard: dice.roll() < 0.1, heavy: dice.roll() < 0.2, use: dice.roll() < 0.4, rise: dice.roll() < 0.4, turn: (dice.roll() - 0.5) * 0.05 });
        if (dice.roll() < 0.002) put(h.bag, make(dice.pick(ITEM_IDS), 5));
        if (dice.roll() < 0.0004) {
          const s = dice.pick(w.land.sites);
          Object.assign(h, { x: s.x, z: s.z, y: s.level + dice.roll() * 30, vy: 0 });
        }
      }
      g.step(wishes);
      for (const e of g.drain()) {
        if (![e.x, e.y, e.z, e.amount].every(Number.isFinite)) throw new Error(JSON.stringify(e));
        toast(w, e);
      }
      if (k % 120 === 0) {
        for (const h of w.heroes) {
          expect([h.x, h.y, h.z, h.health, h.stamina, h.thirst, h.heat].every(Number.isFinite)).toBe(true);
          expect(h.y).toBeGreaterThan(w.land.soil(h.x, h.z) - 0.6);
        }
        expect(w.beasts.every((b) => [b.x, b.y, b.z, b.health].every(Number.isFinite))).toBe(true);
      }
      // Left and reopened every ten minutes.
      if (k % 36000 === 35999) {
        g = Game.load(JSON.parse(JSON.stringify(g.save())));
        g.join(0, look("Ada"));
        g.join(1, look("Sol"));
      }
    }
    const w = g.world;
    expect((performance.now() - start) / ticks).toBeLessThan(2); // Of the 16 ms of a frame.
    expect(w.beasts.length, `${herds} au départ`).toBeLessThan(herds + 40); // Four halls full, and no more after half an hour.
    expect(w.drops.length).toBeLessThan(400);
    expect(JSON.stringify(g.save()).length).toBeLessThan(400000);
  });

// --- In the console ---------------------------------------------------------
test.describe("Monolith dans la console", () => {
  // A software renderer draws these: a small picture, and drawing stops once it was seen.
  test.use({ viewport: { width: 960, height: 540 } });
  test.setTimeout(150000);

  async function home(page: Page, pads = 0, settings: object = {}) {
    await page.route("**/cdn.cloudflare.steamstatic.com/**", (r) => r.abort());
    await page.addInitScript(({ pads, settings }) => {
      localStorage.setItem("homeconsole.preferences.v1", JSON.stringify({ intro: false, musicEnabled: false, volume: 0 }));
      if (!localStorage.getItem("xeeron.monolith.settings")) localStorage.setItem("xeeron.monolith.settings", JSON.stringify({ grade: "low", ...settings }));
      const w = window as any;
      w.pulses = [0, 0];
      w.pads = Array.from({ length: pads }, (_, index) => ({
        id: `${index ? "8BitDo" : "Wireless Controller"} (STANDARD GAMEPAD Vendor: ${index ? "2dc8 Product: 3106" : "054c Product: 09cc"})`,
        index, connected: true, mapping: "standard", axes: [0, 0, 0, 0],
        buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })),
        vibrationActuator: { effects: ["dual-rumble"], playEffect: async () => { w.pulses[index]++; return "complete"; } },
      }));
      navigator.getGamepads = () => w.pads;
    }, { pads, settings });
    await page.goto("/");
    await page.getByRole("dialog", { name: "Choisir un profil" }).getByRole("button", { name: /Slyker/ }).click();
    if (pads > 1) {
      const prompt = page.getByRole("dialog", { name: /Choisir un profil/ });
      await expect(prompt).toBeVisible();
      await prompt.getByRole("button", { name: /Slyker/ }).click();
      await expect(prompt).toBeHidden();
    }
    await page.locator('[data-nav-id="collection-original-monolith"]').click();
    await page.locator('[data-nav-id="detail-play"]').click();
    await phase(page, "title");
    return page.getByRole("dialog", { name: "Monolith" });
  }
  const phase = (page: Page, name: string) => expect(page.locator("canvas.mono-view")).toHaveAttribute("data-phase", name, { timeout: 30000 });
  /** What is on screen, then the game goes on without drawing. */
  const seen = (page: Page) => page.evaluate(() => {
    const s = (window as any).monolith, small = document.createElement("canvas"), c = Object.assign(small, { width: 64, height: 36 }).getContext("2d")!;
    s.advance(1 / 60);
    c.drawImage(document.querySelector("canvas.mono-view") as HTMLCanvasElement, 0, 0, 64, 36);
    const d = c.getImageData(0, 0, 64, 36).data, half = (x0: number) => {
      const tones = new Set<number>();
      for (let y = 0; y < 36; y++) for (let x = x0; x < x0 + 30; x++) tones.add((d[(y * 64 + x) * 4] >> 4) * 256 + (d[(y * 64 + x) * 4 + 1] >> 4) * 16 + (d[(y * 64 + x) * 4 + 2] >> 4));
      return tones.size;
    };
    const tones = [half(1), half(33)];
    s.stage.frame = () => {};
    return tones;
  });
  const world = async (page: Page) => {
    const game = page.getByRole("dialog", { name: "Monolith" });
    await game.getByRole("button", { name: "Nouveau monde" }).click();
    await game.getByRole("button", { name: "Entrer" }).click();
    await phase(page, "play");
  };
  const press = (page: Page, pad: number, index: number, down: boolean) => page.evaluate(([p, i, v]) => {
    (window as any).pads[p as number].buttons[i as number] = { pressed: v, touched: v, value: v ? 1 : 0 };
  }, [pad, index, down]);
  const tap = async (page: Page, pad: number, index: number) => {
    await press(page, pad, index, true);
    await page.waitForTimeout(110);
    await press(page, pad, index, false);
    await page.waitForTimeout(110);
  };
  const axis = (page: Page, pad: number, index: number, value: number) => page.evaluate(([p, i, v]) => { (window as any).pads[p].axes[i] = v; }, [pad, index, value]);
  const people = (page: Page) => page.evaluate(() => (window as any).monolith.world.heroes.map((h: any) => ({ here: h.here, x: h.x, z: h.z, yaw: h.eyeYaw, busy: h.busy, state: h.state })));

  test("deux manettes : deux vues, deux marcheurs, deux sacs, deux vibrations", async ({ page }) => {
    const game = await home(page, 2);
    await world(page);
    const tones = await seen(page);
    expect(Math.min(...tones), "chaque moitié montre un paysage").toBeGreaterThan(25);
    await expect(game.locator(".mono-half")).toHaveCount(2);
    const before = await people(page);
    await axis(page, 0, 1, -1); // The first walks, the second looks around.
    await axis(page, 1, 2, 0.5);
    await expect.poll(async () => Math.abs(wrap((await people(page))[1].yaw - before[1].yaw)), { timeout: 15000, intervals: [30] }).toBeGreaterThan(0.3);
    await axis(page, 1, 2, 0);
    await expect.poll(async () => far((await people(page))[0], before[0]), { timeout: 15000 }).toBeGreaterThan(2);
    expect(far((await people(page))[1], before[1])).toBeLessThan(0.5);
    // The second opens a bag: the first keeps walking.
    await tap(page, 1, 3);
    const panels = game.locator(".mono-half .mono-panel");
    await expect(panels).toHaveCount(1);
    await expect(panels.getByRole("tab", { name: "Sac" })).toHaveAttribute("aria-selected", "true");
    const there = (await people(page))[0];
    await expect.poll(async () => far((await people(page))[0], there), { timeout: 15000 }).toBeGreaterThan(1);
    await axis(page, 0, 1, 0);
    await tap(page, 1, 5);
    await expect(panels.getByRole("tab", { name: "Fabriquer" })).toHaveAttribute("aria-selected", "true");
    await tap(page, 1, 1);
    await expect(panels).toHaveCount(0);
    expect((await people(page))[1].busy).toBe(false);
    // A blow is felt by the one who takes it.
    await page.evaluate(() => {
      const { world } = (window as any).monolith, h = world.heroes[1];
      (window as any).pulses = [0, 0];
      world.happenings.push({ cue: "hurt", x: h.x, y: h.y, z: h.z, who: 1, amount: 20 });
    });
    await expect.poll(() => page.evaluate(() => (window as any).pulses)).toEqual([0, 1]);
    // Pause speaks the language of each pad.
    await tap(page, 1, 9);
    await phase(page, "pause");
    await expect(game.getByRole("button", { name: "Reprendre" })).toBeFocused();
    await expect(game.getByText("DualShock 4")).toBeVisible();
    await expect(game.getByText("8BitDo")).toBeVisible();
    await expect(game.getByRole("img", { name: "Croix", exact: true })).toBeVisible();
    await expect(game.getByRole("img", { name: "A", exact: true })).toBeVisible();
    await tap(page, 0, 0);
    await phase(page, "play");
    await page.evaluate(() => { (window as any).pads[1] = null; });
    await phase(page, "pause");
    await expect(game.getByRole("heading", { name: "Manette déconnectée" })).toBeVisible();
  });

  test("le second joueur arrive et repart en pleine partie", async ({ page }) => {
    const game = await home(page, 2, { crew: 1 });
    await world(page);
    await seen(page);
    await expect(game.locator(".mono-half")).toHaveCount(1);
    await tap(page, 1, 9);
    await expect(game.locator(".mono-half")).toHaveCount(2);
    const [a, b] = await people(page);
    expect(b.here).toBe(true);
    expect(far(a, b)).toBeLessThan(40);
    await axis(page, 1, 1, -1);
    await expect.poll(async () => far((await people(page))[1], b), { timeout: 15000 }).toBeGreaterThan(1.5);
    await axis(page, 1, 1, 0);
    await tap(page, 0, 9);
    await phase(page, "pause");
    await game.getByRole("button", { name: /s’en va/ }).click();
    await phase(page, "play");
    await expect(game.locator(".mono-half")).toHaveCount(1);
    expect((await people(page))[1].here).toBe(false);
  });

  test("clavier : sauvegarder, quitter, relancer la console et continuer au même endroit", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const game = await home(page);
    await world(page);
    await seen(page);
    const before = (await people(page))[0];
    await page.keyboard.down("KeyW");
    await expect.poll(async () => far((await people(page))[0], before), { timeout: 15000 }).toBeGreaterThan(3);
    await page.keyboard.up("KeyW");
    await page.evaluate(() => {
      const h = (window as any).monolith.world.heroes[0];
      h.bag[12] = { id: "ingot", n: 7 };
    });
    await page.keyboard.press("Tab");
    await expect(game.locator(".mono-panel")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(game.locator(".mono-panel")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await phase(page, "pause");
    const left = (await people(page))[0];
    await game.getByRole("button", { name: "Sauvegarder et quitter" }).click();
    await phase(page, "title");
    await page.reload();
    await page.locator('[data-nav-id="collection-original-monolith"]').click();
    await page.locator('[data-nav-id="detail-play"]').click();
    await phase(page, "title");
    await expect(game.getByRole("button", { name: /Continuer/ })).toBeFocused();
    await game.getByRole("button", { name: /Continuer/ }).click();
    await phase(page, "play");
    expect(far((await people(page))[0], left)).toBeLessThan(0.5);
    expect(await page.evaluate(() => (window as any).monolith.world.heroes[0].bag[12])).toMatchObject({ id: "ingot", n: 7 });
    await seen(page);
    await page.keyboard.press("Escape");
    await phase(page, "pause");
    await game.getByRole("button", { name: "Sauvegarder et quitter" }).click();
    await phase(page, "title");
    // Erasing asks first.
    await game.getByRole("button", { name: "Mondes" }).click();
    await expect(game.getByRole("button", { name: /Jour 1/i }).first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("réglages : partage de l’écran, touche changée à la manette et gardée", async ({ page }) => {
    const game = await home(page, 1);
    await game.getByRole("button", { name: "Réglages" }).click();
    await game.getByRole("button", { name: /Écran partagé/ }).click();
    await expect(game.getByRole("button", { name: /Écran partagé/ })).toContainText("L’un sur l’autre");
    await game.getByRole("button", { name: "Commandes" }).click();
    await phase(page, "remap");
    const row = game.getByRole("button", { name: "Manette, Sauter, planer" });
    await row.click();
    await expect(row).toHaveText("…");
    await page.waitForTimeout(250);
    await tap(page, 0, 2);
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("xeeron.monolith.settings")!).binds.pad.jump)).toBe(2);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem("xeeron.monolith.settings")!).split)).toBe("horizontal");
  });
});
