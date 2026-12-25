import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { LEVELS } from "../src/originals/lefil/levels";
import { STEP, createWorld, idleInput, retreat, step, type Input, type World } from "../src/originals/lefil/engine";

const run = (w: World, seconds: number, a: Partial<Input> = {}, b: Partial<Input> = {}) => {
  const seen: string[] = [];
  for (let t = 0; t < seconds; t += STEP) {
    step(w, [{ ...idleInput(), ...a }, { ...idleInput(), ...b }]);
    seen.push(...w.events.map((e) => e.type));
  }
  return seen;
};

const replays: number[][][] = JSON.parse(readFileSync("tests/fixtures/lefil-replays.json", "utf8"));
LEVELS.forEach((level, id) =>
  test(`Le Fil : « ${level.name} » se termine à deux`, () => {
    // Recorded by an automatic player. Record it again after changing the level or physics.
    const w = createWorld(id);
    const seen = new Set<string>();
    for (const [n, ax, ay, aj, ag, bx, by, bj, bg] of replays[id])
      for (let i = 0; i < n && !w.won; i++) {
        step(w, [{ x: ax, y: ay, jump: !!aj, grip: !!ag }, { x: bx, y: by, jump: !!bj, grip: !!bg }]);
        w.events.forEach((e) => seen.add(e.type));
      }
    expect(w.won).toBe(true);
    if (level.boss) expect([...seen]).toEqual(expect.arrayContaining(["hurt", "calm"]));
  }));

test("Le Fil : un gardien ne se bat pas tout seul", () => {
  for (const id of [1, 3, 5]) {
    const w = createWorld(id);
    const seen = run(w, 40);
    expect(seen).toContain("hit");
    expect(w.boss!.hp).toBe(w.boss!.max);
    expect(w.won).toBe(false);
  }
});

test("Le Fil : plaque, courant, balance et lame", () => {
  const w = createWorld(2);
  const put = (a: [number, number], b: [number, number]) => w.lights.forEach((l, i) => {
    Object.assign(l, { x: [a, b][i][0], y: [a, b][i][1], vx: 0, vy: 0, hold: null, solid: -1, wall: 0 });
  });
  const solid = (x: number) => LEVELS[2].solids.findIndex((s) => s.x === x);
  // The door follows the plate.
  put([670, 679], [560, 679]);
  run(w, 0.8);
  expect(w.solids[solid(900)].shift).toBe(1);
  put([500, 679], [560, 679]);
  run(w, 1);
  expect(w.solids[solid(900)].shift).toBe(0);
  // Light runs through a stretched thread and the door stays open.
  put([2700, 679], [2480, 679]);
  expect(run(w, 0.6, { grip: true }, { grip: true })).toContain("crystal");
  put([2500, 679], [2560, 679]);
  run(w, 1.5);
  expect(w.solids[solid(2860)].shift).toBe(1);
  // Holding on makes a light heavier than the other.
  put([3810, 619], [3970, 619]);
  run(w, 1.2, { grip: true });
  expect(w.solids[solid(3740)].y).toBeGreaterThan(740);
  expect(w.solids[solid(3900)].y).toBeLessThan(540);
  put([4600, 379], [4520, 379]);
  expect(run(w, 0.1)).toContain("snap");
});

test("Le Fil : le fil retient, casse, se renoue et ramène à la lampe", () => {
  const w = createWorld();
  run(w, 0.3);
  // An anchored light holds the other back without breaking the thread.
  run(w, 1.5, { grip: true }, { x: -1 });
  expect(w.linked).toBe(true);
  expect(w.tension).toBeGreaterThan(0.2);
  expect(w.lights[0].x - w.lights[1].x).toBeLessThan(300);
  // Pulling down shortens it.
  run(w, 1, { grip: true, y: 1 });
  expect(w.lights[0].x - w.lights[1].x).toBeLessThan(130);
  w.lights[1].x = w.lights[0].x - 520;
  expect(run(w, 0.05)).toContain("snap");
  w.lights[1].x = w.lights[0].x - 50;
  expect(run(w, 0.05)).toContain("link");
  w.lights[0].x = 1195;
  w.lights[1].x = 1195;
  expect(run(w, 3)).toEqual(expect.arrayContaining(["fall", "respawn"]));
  expect(w.falls).toBe(1);
  retreat(w);
  expect(run(w, 0.5)).toContain("respawn");
  expect(w.falls).toBe(1);
});

async function home(page: Page, pads = 0) {
  await page.route("**/cdn.cloudflare.steamstatic.com/**", (r) => r.abort());
  await page.addInitScript((count) => {
    localStorage.setItem("homeconsole.preferences.v1", JSON.stringify({ intro: false, musicEnabled: false, volume: 0 }));
    const w = window as any;
    w.pulses = [0, 0];
    w.pads = Array.from({ length: count }, (_, index) => ({
      id: `${index ? "8BitDo" : "Wireless Controller"} (STANDARD GAMEPAD Vendor: ${index ? "2dc8 Product: 3106" : "054c Product: 09cc"})`,
      index, connected: true, mapping: "standard", axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })),
      vibrationActuator: { effects: ["dual-rumble"], playEffect: async () => { w.pulses[index]++; return "complete"; } },
    }));
    navigator.getGamepads = () => w.pads;
  }, pads);
  await page.goto("/");
  await page.getByRole("dialog", { name: "Choisir un profil" }).getByRole("button", { name: /Slyker/ }).click();
  if (pads > 1) {
    // The console first offers a profile to the second controller.
    const prompt = page.getByRole("dialog", { name: /Choisir un profil/ });
    await expect(prompt).toBeVisible();
    await prompt.getByRole("button", { name: /Slyker/ }).click();
    await expect(prompt).toBeHidden();
  }
}
const button = (page: Page, pad: number, index: number, pressed: boolean) =>
  page.evaluate(([p, i, v]) => {
    (window as any).pads[p as number].buttons[i as number] = { pressed: v, touched: v, value: v ? 1 : 0 };
  }, [pad, index, pressed]);
const axis = (page: Page, pad: number, index: number, value: number) =>
  page.evaluate(([p, i, v]) => { (window as any).pads[p].axes[i] = v; }, [pad, index, value]);
// The console samples pads once per frame, whatever the speed of the machine.
const frames = (page: Page) => page.evaluate(async () => {
  for (let i = 0; i < 4; i++) await new Promise((done) => requestAnimationFrame(done));
});
const tap = async (page: Page, pad: number, index: number) => {
  await button(page, pad, index, true);
  await frames(page);
  await button(page, pad, index, false);
  await frames(page);
};
/** The card on the home screen leads to the game's page, like every other game. */
const play = async (page: Page) => {
  await page.locator('[data-nav-id="collection-original-lefil"]').click();
  const entry = page.locator('[data-nav-id="detail-play"]');
  await expect(entry).toBeFocused();
  return entry;
};
const picture = async (page: Page) => (await page.locator(".fil canvas").screenshot()).toString("base64");

test("Le Fil : clavier, pause isolée des menus et retour à l’accueil", async ({ page }) => {
  await home(page);
  const entry = await play(page);
  await page.keyboard.press("Enter");
  const game = page.getByRole("dialog", { name: "Le Fil" });
  await expect(game.getByRole("button", { name: "À deux" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(game.locator("canvas")).toHaveAttribute("data-phase", "play");
  await page.keyboard.down("KeyD");
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(700);
  await page.keyboard.up("KeyD");
  await page.keyboard.up("ArrowRight");
  // H and E are console shortcuts: they must stay silent during the game.
  await page.keyboard.press("h");
  await page.keyboard.press("e");
  await expect(page.getByRole("dialog")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(game.getByRole("heading", { name: "Pause" })).toBeVisible();
  await expect(game.getByRole("button", { name: "Reprendre" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(game.locator("canvas")).toHaveAttribute("data-phase", "play");
  await page.keyboard.press("Escape");
  await game.getByRole("button", { name: "Quitter le jeu" }).click();
  await expect(game).toBeHidden();
  await expect(entry).toBeFocused();
});

test("Le Fil : deux manettes jouent, sentent le fil et mettent en pause", async ({ page }) => {
  await home(page, 2);
  const entry = await play(page);
  await expect(async () => {
    await entry.focus();
    await frames(page);
    await expect(entry).toBeFocused({ timeout: 200 });
  }).toPass();
  await tap(page, 0, 0);
  const game = page.getByRole("dialog", { name: "Le Fil" });
  await expect(game.getByRole("region", { name: /^Brume, .*8BitDo/ })).toBeVisible();
  await tap(page, 0, 0);
  await expect(game.locator("canvas")).toHaveAttribute("data-phase", "play");
  await page.waitForTimeout(500);
  const still = await picture(page);
  // Both walk apart: the thread tightens and both pads vibrate.
  await page.evaluate(() => { (window as any).pulses = [0, 0]; });
  await button(page, 0, 2, true);
  await axis(page, 1, 0, -1);
  await expect.poll(() => page.evaluate(() => Math.min(...(window as any).pulses)), { timeout: 8000 }).toBeGreaterThan(0);
  expect(await picture(page)).not.toBe(still);
  await axis(page, 1, 0, 0);
  await button(page, 0, 2, false);
  // Options pauses without opening the quick menu behind the game.
  await tap(page, 1, 9);
  await expect(game.getByRole("button", { name: "Reprendre" })).toBeFocused();
  await expect(page.getByRole("dialog")).toHaveCount(1);
  await tap(page, 1, 0); // Whoever paused may resume.
  await expect(game.locator("canvas")).toHaveAttribute("data-phase", "play");
  await page.evaluate(() => { (window as any).pads[1] = null; });
  await expect(game.getByRole("heading", { name: "Pause" })).toBeVisible();
});

test("Le Fil : une seule manette tient les deux lumières", async ({ page }) => {
  await home(page, 1);
  await (await play(page)).click();
  const game = page.getByRole("dialog", { name: "Le Fil" });
  await game.getByRole("button", { name: "Seul" }).focus();
  await expect(game.getByRole("region", { name: /^Brume/ })).toContainText("Stick droit");
  await expect(game.getByRole("region", { name: /^Brume/ })).toContainText("R1");
  await tap(page, 0, 0);
  await expect(game.locator("canvas")).toHaveAttribute("data-phase", "play");
});

test("Le Fil : finir un chapitre ouvre le suivant et garde la progression", async ({ page }) => {
  await home(page);
  await (await play(page)).click();
  const game = page.getByRole("dialog", { name: "Le Fil" });
  await expect(game.getByRole("button", { name: "La Phalène" })).toBeDisabled();
  // Handles next to the start: the ending is what is tested here.
  await page.evaluate(async () => {
    const path = performance.getEntriesByType("resource").find((r) => r.name.includes("/lefil/levels.ts"))!.name;
    const { LEVELS } = await import(path);
    LEVELS[0].handles = [{ x: 310, y: 650 }, { x: 220, y: 650 }];
  });
  await game.getByRole("button", { name: "À deux" }).click();
  await page.keyboard.down("Space");
  await page.keyboard.down("Enter");
  const next = game.getByRole("button", { name: "Suite" });
  await expect(next).toBeFocused({ timeout: 15000 });
  await page.keyboard.up("Space");
  await page.keyboard.up("Enter");
  await next.click();
  await expect(game.locator("canvas")).toHaveAttribute("data-chapter", "1");
  await expect(game.locator("canvas")).toHaveAttribute("data-phase", "play");
  await page.keyboard.press("Escape");
  await game.getByRole("button", { name: "Chapitres" }).click();
  await expect(game.getByRole("button", { name: "La Phalène" })).toBeEnabled();
  await expect(game.getByRole("button", { name: "La Serre" })).toBeDisabled();
  // The first chapter is chosen by focus and shows its best run.
  await game.getByRole("button", { name: "Le Jardin" }).focus();
  await expect(game.getByRole("heading", { name: "Le Jardin" })).toBeVisible();
  await expect(game.getByLabel(/étoiles sur 28/)).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("xeeron.lefil.v2")!));
  expect(saved.open).toBe(1);
});
