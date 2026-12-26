import { expect, test, type CDPSession, type Page } from "@playwright/test";

type Point = { id?: number; x: number; y: number };
const fingers = (cdp: CDPSession, type: "touchStart" | "touchMove" | "touchEnd", points: Point[]) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points.map((p) => ({ id: 1, ...p })) });
const menu = (page: Page, name: RegExp) => page.locator(".mono-screen").getByRole("button", { name }).first();
/** Without a graphics card the pictures are too slow to wait for: the world is walked by hand. */
const still = (page: Page) => page.evaluate(() => {
  const g = (window as any).monolith;
  cancelAnimationFrame(g.frame);
  g.stage.frame = () => {};
  (window as any).play = (seconds: number) => {
    for (let t = 0; t < seconds; t += 1 / 30) {
      cancelAnimationFrame(g.frame);
      if (g.listen(1 / 30)) g.advance(1 / 30);
    }
  };
});
const play = (page: Page, seconds: number) => page.evaluate((s) => (window as any).play(s), seconds);
const hero = <T>(page: Page, read: string) => page.evaluate((r) => new Function("h", "w", `return ${r}`)((window as any).monolith.world.heroes[0], (window as any).monolith.world), read) as Promise<T>;

/** The hand of the game itself, asked in the page: its modules bring pictures with them. */
const ask = (page: Page, steps: string) => page.evaluate(async (code) => {
  const url = (p: string) => `/src/originals/${p}`, { touch } = await import(url("common/touch.ts")), { DEFAULTS, Hand } = await import(url("monolith/input.ts"));
  touch.clear();
  const h = new Hand({ kind: "touch" }, DEFAULTS), frame = () => (h.sample(new Set(), 1 / 60), h.take());
  return new Function("touch", "frame", code)(touch, frame);
}, steps);

test.describe("la page pour téléphone", () => {
  test.use({ viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true });
  test("un appui plus court qu’une image compte une fois, un glissé tourne une fois", async ({ page }) => {
    await page.goto("/phone.html");
    expect(await ask(page, `touch.press("jump"); touch.release("jump"); return [frame().jump, frame().jump, touch.held.size];`)).toEqual([true, false, 0]);
    // Held through many frames, it is one press and a long rise.
    expect(await ask(page, `touch.press("jump"); const a = frame(), b = frame(); touch.release("jump"); return [a.jump, b.jump, b.rise, frame().rise];`)).toEqual([true, false, true, false]);
    const [turn, x, y, walks, rest] = await ask(page, `Object.assign(touch, { x: .4, y: .6, dx: 30 }); const a = frame(); return [a.turn, a.mx, a.my, !a.run, frame().turn];`);
    expect(turn).toBeLessThan(-0.05);
    expect([x, y, walks]).toEqual([0.4, 0.6, true]);
    expect(rest).toBeCloseTo(0, 6);
  });
  test("on entre, on marche, on saute, on ouvre son sac et on revient, sans clavier ni manette", async ({ page }) => {
    test.setTimeout(110000);
    const faults: string[] = [];
    page.on("pageerror", (e) => faults.push(e.message));
    await page.addInitScript(() => localStorage.setItem("xeeron.monolith.settings", JSON.stringify({ grade: "low", sound: 0, music: 0 })));
    const cdp = await page.context().newCDPSession(page);
    await page.goto("/phone.html");
    await expect(page.locator(".mono-at-title")).toBeVisible({ timeout: 40000 });
    // One player, on one phone: nothing here speaks of a second one, nor of leaving.
    for (const name of [/Joueurs/, /Quitter/]) await expect(menu(page, name)).toHaveCount(0);
    await menu(page, /Nouveau monde/).tap();
    await menu(page, /Entrer/).tap();
    await expect(page.locator("canvas[data-phase=play]")).toBeVisible({ timeout: 60000 });
    await still(page);
    await play(page, 1);
    const from = await hero<number[]>(page, "[h.x, h.z]");
    await fingers(cdp, "touchStart", [{ x: 180, y: 260 }]);
    await fingers(cdp, "touchMove", [{ x: 180, y: 180 }]);
    await play(page, 1);
    const yaw = await hero<number>(page, "h.eyeYaw");
    // The other thumb looks around while the first one still walks.
    await fingers(cdp, "touchStart", [{ x: 180, y: 180 }, { id: 2, x: 480, y: 130 }]);
    await fingers(cdp, "touchMove", [{ x: 180, y: 180 }, { id: 2, x: 560, y: 130 }]);
    await play(page, 0.3);
    expect(Math.abs(await hero<number>(page, "h.eyeYaw") - yaw)).toBeGreaterThan(0.2);
    expect(await hero<number>(page, "Math.hypot(h.vx, h.vz)")).toBeGreaterThan(4);
    await fingers(cdp, "touchEnd", []);
    await play(page, 1);
    const to = await hero<number[]>(page, "[h.x, h.z]");
    expect(Math.hypot(to[0] - from[0], to[1] - from[1])).toBeGreaterThan(2);
    expect(await hero<number>(page, "Math.hypot(h.vx, h.vz)")).toBeLessThan(0.5);
    await page.locator(".key-jump").tap();
    await play(page, 0.15);
    expect(await hero<number>(page, "h.vy")).toBeGreaterThan(0.5);
    await play(page, 1.2);
    await page.locator(".mono-belt .mono-slot").nth(5).tap();
    await play(page, 0.6);
    expect(await hero<number>(page, "h.held")).toBe(5);
    // The bag: a first tap shows, a second one takes, a third one puts down.
    await page.locator(".key-bag").tap();
    await play(page, 0.2);
    const slots = page.locator(".mono-panel .mono-slot"), what = await hero<string>(page, "h.bag[5].id");
    await slots.nth(5).tap();
    expect(await hero<string>(page, "h.bag[5].id")).toBe(what);
    await slots.nth(5).tap();
    await slots.nth(14).tap();
    expect(await hero<string>(page, "h.bag[14] && h.bag[14].id")).toBe(what);
    await page.locator(".mono-panel footer > span", { hasText: "Fermer" }).tap();
    await play(page, 0.2);
    await expect(page.locator(".mono-fingers")).toBeVisible();
    // Upright, the world waits.
    await page.setViewportSize({ width: 393, height: 760 });
    await expect(page.locator(".phone-turn")).toBeVisible();
    await expect(page.locator(".mono-at-pause")).toBeAttached();
    await page.setViewportSize({ width: 852, height: 393 });
    await page.getByRole("button", { name: "Bilan de fluidité" }).tap();
    await expect(page.getByRole("dialog", { name: "Bilan" })).toBeVisible();
    await page.getByRole("dialog", { name: "Bilan" }).getByRole("button", { name: "Fermer" }).tap();
    await menu(page, /Reprendre/).tap();
    await expect(page.locator("canvas[data-phase=play]")).toBeVisible();
    expect(faults).toEqual([]);
  });
});
