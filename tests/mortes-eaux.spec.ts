import { expect, test, type Page } from "@playwright/test";
import { ITEMS, nightAt, STORY } from "../src/originals/mortes-eaux/defs";
import { buildHotel, cellCenter, findPath, freeCell } from "../src/originals/mortes-eaux/hotel";
import type { Monster } from "../src/originals/mortes-eaux/monsters";
import { capture, createWorld, DT, SCENE, seaLevel } from "../src/originals/mortes-eaux/sim";
import { playNight } from "./support/divers";
import { corridor, place, run } from "./support/shift";

for (let n = 1; n <= STORY; n++)
  test(`Mortes-Eaux : les hôtels de la nuit ${n} s’explorent en entier`, () => {
    const night = nightAt(n, 2);
    for (let seed = 1; seed <= 12; seed++) {
      const w = createWorld(seed * 1013, n, 2), { hotel } = w, start = freeCell(hotel.nav, hotel.entrance.x, -1);
      for (const item of w.items) {
        const path = findPath(hotel.nav, start, freeCell(hotel.nav, item.x, item.z), () => 1);
        expect(path, `${item.kind}, hôtel ${seed}`).not.toBeNull();
        const end = cellCenter(hotel.nav, path!.at(-1)!);
        expect(Math.hypot(end.x - item.x, end.z - item.z)).toBeLessThan(2);
      }
      // Every lock has a key, and that key is never behind a lock.
      const locks = hotel.doors.filter((d) => d.locked), keys = w.items.filter((i) => i.kind === "key");
      expect(keys.map((k) => k.link).sort()).toEqual(locks.map((d) => d.id).sort());
      keys.forEach((k) => expect(hotel.rooms[k.room].locked).toBe(false));
      expect(w.items.reduce((s, i) => s + i.value, 0)).toBeGreaterThan(night.quota * 1.8);
      expect(w.items.some((i) => i.kind === "pearl")).toBe(!!night.pearl);
    }
  });

// Hotels in which careful automatic divers succeed: every night of the story can be won by two.
([[1, 978], [2, 979], [3, 980], [4, 981], [5, 982]] as const).forEach(([n, seed]) =>
  test(`Mortes-Eaux : la nuit ${n} se gagne à deux`, () => {
    let won = 0;
    for (let k = 0; k < 4 && !won; k++) won += Number(playNight(createWorld(seed + k * 977, n, 2, n > 2 ? ["bag", "soles", "battery"] : []), [1, 1])?.won);
    expect(won).toBeGreaterThan(0);
  }));

test("Mortes-Eaux : la même graine rejoue la même nuit", () => {
  const trace = () => {
    const w = createWorld(4242, 4, 2), seen: number[] = [];
    playNight(w, [1, 1], (o) => o.time % 5 < DT && seen.push(...o.players.flatMap((p) => [p.x, p.z]), ...o.monsters.map((m) => m.x), o.haul));
    return seen;
  };
  const first = trace();
  expect(first.length).toBeGreaterThan(100);
  expect(trace()).toEqual(first);
});

test("Mortes-Eaux : marée, quota et difficulté", () => {
  for (let t = 0; t < 1.2; t += 0.02) expect(seaLevel(t + 0.02)).toBeGreaterThan(seaLevel(t));
  expect(nightAt(2, 1).quota).toBeLessThan(nightAt(2, 2).quota);
  expect(nightAt(2, 2, 0).length).toBeGreaterThan(nightAt(2, 2).length);
  expect(nightAt(2, 2, 2).quota).toBeGreaterThan(nightAt(2, 2).quota);
  expect(nightAt(12, 2).quota).toBeGreaterThan(nightAt(7, 2).quota);
  // Nobody aboard when the sea is back: the boat leaves with what it has.
  const { w } = corridor();
  w.tide = 0.999;
  const cues = run(w, 8);
  expect(cues).toContain("leave");
  expect(w.outcome).toMatchObject({ won: false, aboard: [false, false], gain: 0 });
});

test("Mortes-Eaux : ramasser, ranger et déposer au bateau", () => {
  const { w, z } = corridor(), item = w.items.find((i) => i.kind !== "key" && !ITEMS[i.kind].heavy)!;
  Object.assign(item, { x: 5.4, y: 0.02, z, room: -1 });
  w.players[1].x = 12;
  const look = { tilt: -0.02 };
  run(w, 0.6, look);
  expect(w.players[0].target).toMatchObject({ type: "item", id: item.id });
  expect(run(w, 0.2, { use: true })).toContain("pick");
  expect(w.players[0].bag).toEqual([item.id]);
  Object.assign(w.players[0], { x: w.hotel.entrance.x, z: 7.7, battery: 0.2 });
  expect(run(w, 2)).toContain("bank");
  expect(w.haul).toBe(item.value);
  expect(w.players[0].battery).toBeGreaterThan(0.6);
});

test("Mortes-Eaux : une pièce lourde va deux fois plus vite à deux", () => {
  const carry = (both: boolean) => {
    const { w, z } = corridor(), safe = w.items.find((i) => i.kind === "safe")!;
    Object.assign(safe, { x: 6, y: 0, z, room: -1, held: both ? [0, 1] : [0] });
    Object.assign(w.players[0], { x: 7, heavy: safe.id });
    Object.assign(w.players[1], both ? { x: 5.1, heavy: safe.id } : { x: 3 });
    run(w, 2.5, { my: 1 }, both ? { my: 1 } : {});
    return safe.x - 6;
  };
  expect(carry(true)).toBeGreaterThan(carry(false) * 1.6);
});

test("Mortes-Eaux : deux scaphandres ne se traversent pas", () => {
  const { w } = corridor();
  w.players[1].x = 7;
  run(w, 3, { my: 1 }, { my: -1 });
  const [a, b] = w.players;
  expect(b.x - a.x).toBeGreaterThan(0.5);
});

test("Mortes-Eaux : l’Écouteur entend la course, pas les pas baissés", () => {
  const meet = (orders: Partial<Intent>, crouched: boolean) => {
    const { w, z } = corridor();
    w.players[1].z = 9;
    const p = w.players[0];
    Object.assign(p, { crouch: crouched, low: crouched ? 1 : 0 });
    place(w, "listener", { x: 13, z, mood: "roam", wait: 30 });
    return run(w, 2.2, orders);
  };
  expect(meet({ my: 1, run: true }, false)).toContain("heard");
  expect(meet({ my: 1 }, true)).not.toContain("heard");
});

test("Mortes-Eaux : le Groom n’avance que hors des regards", () => {
  const watch = (turned: boolean) => {
    const { w, z } = corridor(2);
    w.players[1].z = 9;
    if (turned) w.players[0].yaw = Math.PI / 2;
    const m = place(w, "bellboy", { x: 11, z, mood: "hunt", prey: 0, clock: 0, anger: 0 });
    const cues = run(w, 2);
    return { moved: 11 - m.x, cues };
  };
  expect(watch(false).moved).toBe(0);
  const back = watch(true);
  expect(back.moved).toBeGreaterThan(2);
  expect(back.cues).toContain("clack");
});

test("Mortes-Eaux : la lampe chasse le Double, l’approcher réveille son élan", () => {
  const lit = corridor(3), dark = corridor(3);
  for (const { w, z } of [lit, dark]) {
    w.players[1].z = 9;
    place(w, "double", { x: 9, z, mood: "lure", prey: 0, clock: 0, burn: 0 });
  }
  expect(run(lit.w, 4)).toEqual(expect.arrayContaining(["burn", "vanish"]));
  dark.w.players[0].lamp = false;
  expect(run(dark.w, 3, { my: 1 })).toEqual(expect.arrayContaining(["lunge", "caught"]));
});

test("Mortes-Eaux : tomber, être relevé, devenir feu follet et revenir par le casque", () => {
  const { w } = corridor(), [a, b] = w.players;
  capture(w, a, { kind: "listener", x: 3, z: a.z } as Monster);
  expect(run(w, SCENE.listener! + 0.2)).toContain("down");
  expect(a.state).toBe("down");
  Object.assign(b, { x: a.x - 1, yaw: -Math.PI / 2, pitch: -0.6 });
  expect(run(w, 3.4, {}, { use: true })).toContain("revive");
  expect(a.state).toBe("up");
  expect(b.stats.saves).toBe(1);
  // Left alone, a diver becomes a light and keeps playing.
  capture(w, a, { kind: "eel", x: 3, z: a.z } as Monster);
  b.x += 6;
  run(w, SCENE.eel! + 0.2);
  a.bleed = 0.02;
  expect(run(w, 3)).toContain("wisp");
  const from = { x: a.x, z: a.z };
  run(w, 1, { my: 1 });
  expect(Math.hypot(a.x - from.x, a.z - from.z)).toBeGreaterThan(2);
  const helmet = w.items.find((i) => i.kind === "helmet")!;
  helmet.bag = 1;
  b.bag = [helmet.id];
  Object.assign(b, { x: w.hotel.entrance.x + 1, z: 7.7 });
  expect(run(w, 1)).toContain("return");
  expect(a.state).toBe("up");
});

test("Mortes-Eaux : la perle réveille la mer et tout l’hôtel", () => {
  const w = createWorld(303, 5, 2), pearl = w.items.find((i) => i.kind === "pearl")!, p = w.players[0];
  w.jellies = [];
  Object.assign(p, { x: pearl.x, y: pearl.y, z: pearl.z + 1, yaw: 0, pitch: -0.5, aboard: false });
  const cues = run(w, 0.8, { use: true });
  expect(cues).toContain("pearl");
  expect(w.rush).toBeGreaterThan(1);
  expect(new Set(w.monsters.map((m) => m.kind)).size).toBeGreaterThan(2);
});

test("Mortes-Eaux : la génération est rapide et ne tourne jamais en rond", () => {
  const at = performance.now();
  for (let seed = 1; seed <= 60; seed++) expect(buildHotel(seed * 31, nightAt(1 + (seed % 5), 2).plan).rooms.length).toBeGreaterThan(12);
  expect((performance.now() - at) / 60).toBeLessThan(150);
});

// --- In the console ---------------------------------------------------------
test.describe("Mortes-Eaux dans la console", () => {
  // A software renderer draws these: a small picture keeps the timing honest.
  test.use({ viewport: { width: 1024, height: 640 } });
  test.setTimeout(90000);

  async function home(page: Page, pads = 0, save?: object) {
    await page.route("**/cdn.cloudflare.steamstatic.com/**", (r) => r.abort());
    await page.addInitScript(({ pads, save }) => {
      localStorage.setItem("homeconsole.preferences.v1", JSON.stringify({ intro: false, musicEnabled: false, volume: 0 }));
      if (!localStorage.getItem("xeeron.mortes-eaux.options.v1")) localStorage.setItem("xeeron.mortes-eaux.options.v1", JSON.stringify({ quality: 0 }));
      if (save && !localStorage.getItem("xeeron.mortes-eaux.v1")) localStorage.setItem("xeeron.mortes-eaux.v1", JSON.stringify(save));
      const w = window as any;
      w.pulses = [0, 0];
      w.pads = Array.from({ length: pads }, (_, index) => ({
        id: `${index ? "8BitDo" : "Wireless Controller"} (STANDARD GAMEPAD Vendor: ${index ? "2dc8 Product: 3106" : "054c Product: 09cc"})`,
        index, connected: true, mapping: "standard", axes: [0, 0, 0, 0],
        buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })),
        vibrationActuator: { effects: ["dual-rumble"], playEffect: async () => { w.pulses[index]++; return "complete"; } },
      }));
      navigator.getGamepads = () => w.pads;
    }, { pads, save });
    await page.goto("/");
    await page.getByRole("dialog", { name: "Choisir un profil" }).getByRole("button", { name: /Slyker/ }).click();
    if (pads > 1) {
      const prompt = page.getByRole("dialog", { name: /Choisir un profil/ });
      await expect(prompt).toBeVisible();
      await prompt.getByRole("button", { name: /Slyker/ }).click();
      await expect(prompt).toBeHidden();
    }
  }
  const phase = (page: Page, name: string) => expect(page.locator(".eaux canvas")).toHaveAttribute("data-phase", name, { timeout: 30000 });
  const frames = (page: Page) => page.evaluate(async () => {
    for (let i = 0; i < 4; i++) await new Promise((done) => requestAnimationFrame(done));
  });
  const button = (page: Page, pad: number, index: number, pressed: boolean) => page.evaluate(([p, i, v]) => {
    (window as any).pads[p as number].buttons[i as number] = { pressed: v, touched: v, value: v ? 1 : 0 };
  }, [pad, index, pressed]);
  const axis = (page: Page, pad: number, index: number, value: number) => page.evaluate(([p, i, v]) => { (window as any).pads[p].axes[i] = v; }, [pad, index, value]);
  const tap = async (page: Page, pad: number, index: number) => {
    await button(page, pad, index, true);
    await frames(page);
    await button(page, pad, index, false);
    await frames(page);
  };
  /** The card on the home screen leads to the game's page, like every other game. */
  const play = async (page: Page) => {
    await page.locator('[data-nav-id="collection-original-mortes-eaux"]').click();
    const entry = page.locator('[data-nav-id="detail-play"]');
    await expect(entry).toBeFocused();
    return entry;
  };
  /** The chart lies open: pick a place. */
  const sail = async (page: Page, to = "Mortes-Eaux") => {
    await phase(page, "chart");
    await page.locator(".eaux-stop", { hasText: to }).click();
    await phase(page, "brief");
  };
  const divers = (page: Page) => page.evaluate(() => (window as any).mortesEaux.world.players.map((p: any) => ({ x: p.x, z: p.z, yaw: p.yaw, crouch: p.crouch, lamp: p.lamp, whistle: p.whistle })));

  test("deux manettes plongent, regardent, sentent et mettent en pause", async ({ page }) => {
    await home(page, 2);
    const entry = await play(page);
    await expect(async () => {
      await entry.focus();
      await frames(page);
      await expect(entry).toBeFocused({ timeout: 200 });
    }).toPass();
    await tap(page, 0, 0);
    await phase(page, "title");
    const game = page.getByRole("dialog", { name: "Mortes-Eaux" });
    await expect(game.getByRole("region", { name: /8BitDo/ })).toBeVisible();
    await expect(game.getByRole("button", { name: "À deux" })).toBeFocused();
    // Each half of the screen speaks the language of its own pad.
    const first = game.getByRole("region", { name: /DualShock/ }), second = game.getByRole("region", { name: /8BitDo/ });
    for (const key of ["Croix", "R2", "L1", "Carré"]) await expect(first.getByRole("img", { name: key, exact: true })).toBeVisible();
    for (const key of ["A", "RT", "LB", "X"]) await expect(second.getByRole("img", { name: key, exact: true })).toBeVisible();
    await tap(page, 0, 0);
    await phase(page, "chart");
    await expect(page.locator(".eaux-stop", { hasText: "Mortes-Eaux" })).toBeFocused();
    await tap(page, 0, 0);
    await phase(page, "brief");
    // Not met yet: a rule, no name.
    await expect(game.getByText("Il entend tout. Baissez-vous.")).toBeVisible();
    await expect(game.getByText("L’Écouteur")).toHaveCount(0);
    await tap(page, 0, 0);
    await phase(page, "play");
    const before = await divers(page);
    await axis(page, 0, 1, -1); // The first walks to the hotel, the second looks around.
    await axis(page, 1, 2, 1);
    await expect.poll(async () => before[0].z - (await divers(page))[0].z, { timeout: 15000 }).toBeGreaterThan(1.5);
    await axis(page, 0, 1, 0);
    await axis(page, 1, 2, 0);
    const now = await divers(page);
    expect(now[1].yaw).toBeLessThan(before[1].yaw - 0.4);
    expect(Math.abs(now[1].z - before[1].z)).toBeLessThan(0.7);
    await tap(page, 1, 5);
    await tap(page, 0, 1);
    await tap(page, 0, 4);
    await expect.poll(async () => { const d = await divers(page); return [d[0].crouch, d[1].lamp, d[0].lamp]; }).toEqual([true, false, true]);
    // A capture is felt by the one it happens to.
    await page.evaluate(() => {
      const w = (window as any).mortesEaux.world;
      (window as any).pulses = [0, 0];
      w.events.push({ cue: "caught", x: 0, y: 0, z: 0, who: 1, amount: 1 });
    });
    await expect.poll(() => page.evaluate(() => (window as any).pulses[1])).toBeGreaterThan(0);
    await tap(page, 1, 9);
    await phase(page, "pause");
    await expect(game.getByRole("button", { name: "Reprendre" })).toBeFocused();
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await tap(page, 1, 0);
    await phase(page, "play");
    await page.evaluate(() => { (window as any).pads[1] = null; });
    await phase(page, "pause");
  });

  test("clavier seul, réglages gardés et retour à l’accueil", async ({ page }) => {
    await home(page);
    const entry = await play(page);
    await entry.click();
    await phase(page, "title");
    const game = page.getByRole("dialog", { name: "Mortes-Eaux" });
    await game.getByRole("button", { name: "Réglages" }).click();
    await game.getByRole("button", { name: /Marée/ }).click();
    await game.getByRole("button", { name: /Écran/ }).click();
    await expect(game.getByRole("button", { name: "Marée Cruelle" })).toBeVisible();
    await game.getByRole("button", { name: "Retour" }).click();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem("xeeron.mortes-eaux.options.v1")!))).toMatchObject({ tide: 2, split: "stack" });
    await game.getByRole("button", { name: "Seul" }).click();
    await sail(page);
    await game.getByRole("button", { name: "Entrer" }).click();
    await phase(page, "play");
    const [before] = await divers(page);
    await page.keyboard.down("KeyW");
    await expect.poll(async () => before.z - (await divers(page))[0].z, { timeout: 15000 }).toBeGreaterThan(1);
    await page.keyboard.up("KeyW");
    // Console shortcuts stay silent during the game.
    await page.keyboard.press("h");
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await phase(page, "pause");
    await game.getByRole("button", { name: "Menu" }).click();
    await phase(page, "title");
    await game.getByRole("button", { name: "Quitter" }).click();
    await expect(game).toBeHidden();
    await expect(entry).toBeFocused();
  });

  test("une nuit réussie paie la cale, une nuit ratée se rejoue", async ({ page }) => {
    await home(page, 0, { night: 2, coins: 60, owned: ["bag"], best: 1 });
    await (await play(page)).click();
    await phase(page, "title");
    const game = page.getByRole("dialog", { name: "Mortes-Eaux" }), saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("xeeron.mortes-eaux.v1")!));
    await expect(game.getByText("Nuit 2 sur 5")).toBeVisible();
    const leave = async (haul: number) => {
      await sail(page);
      await game.getByRole("button", { name: "Entrer" }).click();
      await phase(page, "play");
      await page.evaluate((haul) => Object.assign((window as any).mortesEaux.world, { haul, leaving: 0.2 }), haul);
      await phase(page, "result");
    };
    await game.getByRole("button", { name: "À deux" }).click();
    await leave(20);
    await expect(game.getByRole("heading", { name: "Pas assez" })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("xeeron.mortes-eaux.v1"))).toContain('"night":2');
    await game.getByRole("button", { name: "Réessayer" }).click();
    await leave(400);
    expect(await saved()).toMatchObject({ night: 3, coins: 160, best: 2, done: false, met: expect.any(Array) });
    await game.getByRole("button", { name: "Continuer" }).click();
    await game.getByRole("button", { name: /Longue pile/ }).click();
    await expect(game.getByRole("button", { name: /Longue pile.*À bord/ })).toBeVisible();
    // Too dear, or already owned: nothing is spent.
    for (const name of [/Sonar/, /Grand sac/]) await game.getByRole("button", { name }).click({ force: true });
    expect(await saved()).toMatchObject({ coins: 80, owned: ["bag", "battery"] });
    // One ware, one trinket for the boat, and the merchant keeps the change.
    await game.getByRole("button", { name: /Sérum/ }).click();
    await game.getByRole("button", { name: /Guirlande/ }).click();
    expect(await saved()).toMatchObject({ coins: 5, wares: { serum: 1, monkey: 0, pass: 0 }, fancies: ["garland"] });
    await game.getByRole("button", { name: "Prendre la mer" }).click();
    await phase(page, "chart");
    await expect(game.getByText("Nuit 3 sur 5")).toBeVisible();
    await page.keyboard.press("Escape");
    await phase(page, "title");
    await game.getByRole("button", { name: "Nouvelle partie" }).click();
    await game.getByRole("button", { name: "Tout effacer ?" }).click();
    expect(await saved()).toMatchObject({ night: 1, coins: 0, owned: [], fancies: [], best: 2 });
  });

  test("la carte se lit au stick, un lieu trop cher est refusé", async ({ page }) => {
    // A save from before the chart: whatever it lacks is simply empty.
    await home(page, 2, { night: 3, coins: 60, owned: ["bag", "rien"], best: 2 });
    await (await play(page)).click();
    await phase(page, "title");
    const game = page.getByRole("dialog", { name: "Mortes-Eaux" }), saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("xeeron.mortes-eaux.v1")!)), stop = (name: string) => page.locator(".eaux-stop", { hasText: name });
    await game.getByRole("button", { name: "À deux" }).click();
    await phase(page, "chart");
    for (const name of ["Mortes-Eaux", "Le Sirénia", "Saint-Elme", "Luna-Marée"]) {
      await stop(name).focus();
      await expect(game.getByRole("heading", { name })).toBeVisible();
      await expect(game.getByRole("list", { name: "Qui s’y trouve" }).getByRole("img", { name: "Inconnu" }).first()).toBeVisible();
    }
    await stop("Luna-Marée").click({ force: true }); // 70 coins, and only 60 in the purse.
    await phase(page, "chart");
    // The stick alone reaches every place.
    await stop("Mortes-Eaux").focus();
    const reached = new Set<string>();
    for (const [index, value] of [[0, 1], [1, -1], [0, 1], [0, -1], [1, 1], [0, 1], [1, -1]] as const) {
      await axis(page, 0, index, value);
      await frames(page);
      await axis(page, 0, index, 0);
      await frames(page);
      reached.add(await page.evaluate(() => document.activeElement?.textContent ?? ""));
    }
    expect([...reached].filter((name) => /Sirénia|Saint-Elme|Luna/.test(name)).length).toBeGreaterThan(1);
    await sail(page, "Saint-Elme");
    expect(await saved()).toMatchObject({ coins: 60, place: "clinic", owned: ["bag"], wares: { monkey: 0, serum: 0, pass: 0 } });
  });

  test("la traversée ne se paie qu’une fois par nuit", async ({ page }) => {
    await home(page, 0, { night: 3, coins: 60, owned: ["bag"], best: 2 });
    await (await play(page)).click();
    await phase(page, "title");
    const game = page.getByRole("dialog", { name: "Mortes-Eaux" }), saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("xeeron.mortes-eaux.v1")!));
    await game.getByRole("button", { name: "Seul" }).click();
    await sail(page, "Saint-Elme");
    await game.getByRole("button", { name: "Entrer" }).click();
    await phase(page, "play");
    expect(await saved()).toMatchObject({ coins: 20, paid: "clinic", owned: ["bag"] });
    expect(await page.evaluate(() => (window as any).mortesEaux.world.night.plan.place)).toBe("clinic");
    await page.evaluate(() => Object.assign((window as any).mortesEaux.world, { haul: 5, leaving: 0.2 }));
    await phase(page, "result");
    await game.getByRole("button", { name: "Réessayer" }).click();
    await phase(page, "chart");
    await expect(game.getByText("payée")).toBeVisible();
    await sail(page, "Saint-Elme");
    await game.getByRole("button", { name: "Entrer" }).click();
    await phase(page, "play");
    expect(await saved()).toMatchObject({ coins: 20 });
  });

  test("chacun ses boutons en jeu, et l’on se débat avec le sien", async ({ page }) => {
    await home(page, 2, { night: 2, coins: 0, owned: [], best: 1 });
    await (await play(page)).click();
    await phase(page, "title");
    const game = page.getByRole("dialog", { name: "Mortes-Eaux" });
    await game.getByRole("button", { name: "À deux" }).click();
    await sail(page);
    await game.getByRole("button", { name: "Entrer" }).click();
    await phase(page, "play");
    await expect(page.locator(".eaux-half.p1 .eaux-belt .eaux-key[aria-label=R2]")).toBeVisible();
    await expect(page.locator(".eaux-half.p2 .eaux-belt .eaux-key[aria-label=RT]")).toBeVisible();
    // Seized: the ring fills with the player's own button.
    await page.evaluate(() => {
      const w = (window as any).mortesEaux.world;
      w.night.monsters = [];
      w.monsters = [];
      Object.assign(w.players[1], { state: "held", clock: 7, helped: 0.93, foe: -1, spent: false });
    });
    await expect(page.locator('.eaux-half.p2[data-state="held"] .eaux-mash .eaux-key[aria-label="A"]')).toBeVisible();
    for (let i = 0; i < 2; i++) await tap(page, 1, 0);
    await expect.poll(() => page.evaluate(() => (window as any).mortesEaux.world.players[1].state)).toBe("up");
  });

  test("chacun peut choisir ses icônes", async ({ page }) => {
    await home(page, 2);
    await (await play(page)).click();
    await phase(page, "title");
    const game = page.getByRole("dialog", { name: "Mortes-Eaux" });
    await game.getByRole("button", { name: "Réglages" }).click();
    await game.getByRole("button", { name: /Touches 1/ }).click();
    await game.getByRole("button", { name: /Touches 1/ }).click();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem("xeeron.mortes-eaux.options.v1")!))).toMatchObject({ icons: ["xbox", "auto"] });
    await game.getByRole("button", { name: "Retour" }).click();
    await expect(game.getByRole("region", { name: /DualShock/ }).getByRole("img", { name: "A", exact: true })).toBeVisible();
  });
});
