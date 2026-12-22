import { test, expect, type Page } from "@playwright/test";

async function open(page: Page) {
  await page.route("https://**", (route) => route.abort());
  await page.addInitScript(() =>
    localStorage.setItem(
      "homeconsole.preferences.v1",
      JSON.stringify({ intro: false, musicEnabled: false, volume: 40 }),
    ),
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Slyker", exact: true }).click();
  await page.locator(".explore-link").click();
  await expect(page.locator(".portal-player")).toBeVisible();
}

test("Explorer · remonter dans chaque colonne passe par Mon profil avant la barre", async ({ page }) => {
  await open(page);
  const portals = page.locator(".atlas-grid .portal");
  const profile = portals.first();
  for (const [width, height] of [
    [1280, 600],
    [1150, 600],
    [960, 600],
    [690, 600],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    const second = await portals.evaluateAll((nodes) => {
      const first = nodes[0].getBoundingClientRect();
      const next = nodes.find((el) => el.getBoundingClientRect().top > first.bottom)!;
      return nodes
        .map((el, i) => ({ i, box: el.getBoundingClientRect() }))
        .filter(
          ({ box }) =>
            Math.abs(box.top - next.getBoundingClientRect().top) < 10 && box.left < first.right - 15,
        )
        .map(({ i }) => i);
    });
    expect(second.length).toBe(width <= 720 ? 1 : 2);
    for (const i of second) {
      const below = portals.nth(i);
      await below.focus();
      await page.locator(".atlas").evaluate((el) => {
        el.scrollTop = el.scrollHeight;
      });
      await page.keyboard.press("ArrowUp");
      await expect(profile).toBeFocused({ timeout: 1500 });
      await expect(profile).toBeInViewport({ ratio: 0.99 });
      await page.keyboard.press("ArrowDown");
      await expect(below).toBeFocused({ timeout: 1500 });
      await page.keyboard.press("ArrowUp");
      await page.keyboard.press("ArrowUp");
      await expect(page.locator(".topbar :focus")).toHaveCount(1);
      await page.keyboard.press("ArrowDown");
      await expect(profile).toBeFocused();
    }
  }
});

async function listen(page: Page) {
  await page.addInitScript(() => {
    const notes: number[] = ((window as any).notes = []);
    const oscillator = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      const node = oscillator.call(this);
      const schedule = node.frequency.setValueAtTime.bind(node.frequency);
      node.frequency.setValueAtTime = (value, time) => {
        notes.push(Math.round(value));
        return schedule(value, time);
      };
      return node;
    };
  });
}
const take = (page: Page) => page.evaluate(() => (window as any).notes.splice(0) as number[]);
const btn = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function previews(page: Page) {
  await btn(page, "Réglages").click();
  await btn(page, "Interface & son").click();
  await btn(page, "Musique & audio").click();
  await page.getByRole("button", { name: /Écouter les sons/ }).click();
  return page.getByRole("dialog", { name: "Écouter les sons" });
}

test("Sons · les mouvements varient et une validation ne rejoue pas le focus", async ({ page }) => {
  await listen(page);
  await open(page);
  await page.locator(".portal-player").focus();
  await page.waitForTimeout(170);
  await take(page);
  await page.keyboard.press("ArrowRight");
  const a = await take(page);
  expect(a).toHaveLength(2);
  await page.waitForTimeout(90);
  await page.keyboard.press("ArrowLeft");
  const b = await take(page);
  expect(b).toHaveLength(2);
  expect(b[0]).not.toBe(a[0]);
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-focus-scope="hub-me"]')).toBeVisible();
  expect(await take(page)).toEqual([262, 392, 523]);
  await page.keyboard.press("Escape");
  await expect(page.locator(".portal-player")).toBeFocused();
  expect(await take(page)).toEqual([330, 220]);
  await btn(page, "Bibliothèque").click();
  await expect(page.locator(".library-grid .card-slot").first()).toBeVisible();
  await page.waitForTimeout(190);
  await take(page);
  await page.locator(".library-grid .card-slot").nth(1).focus();
  const cover = await take(page);
  expect(cover).toHaveLength(2);
  expect(cover[0]).toBeLessThan(350);
});

test("Sons · écoute des 15 sons, clic, interrupteurs et hauteur du curseur", async ({ page }, info) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await listen(page);
  await open(page);
  const panel = await previews(page);
  await expect(panel.locator("[data-sound-preview]")).toHaveCount(15);
  await panel.screenshot({ path: info.outputPath("sons.png") });
  await take(page);
  const samples = new Set<string>();
  for (const item of await panel.locator("[data-sound-preview]").all()) {
    await item.click();
    const notes = await take(page);
    expect(notes.length).toBeGreaterThan(0);
    samples.add(notes.join());
  }
  expect(samples.size).toBe(15);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /Volume des sons/ }).click();
  await expect(page.getByRole("slider")).toBeFocused();
  await take(page);
  await page.keyboard.press("ArrowRight");
  const up = await take(page);
  await page.waitForTimeout(75);
  await page.keyboard.press("ArrowLeft");
  const down = await take(page);
  expect(up).toHaveLength(1);
  expect(down).toHaveLength(1);
  expect(up[0]).toBeGreaterThan(down[0]);
});

test("Sons · couper le déplacement et les confirmations respecte les réglages individuels", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("xeeron.system.v2", JSON.stringify({ levels: { nav: 0, confirm: 0 } })),
  );
  await listen(page);
  await open(page);
  await page.locator(".portal-player").focus();
  await take(page);
  await page.keyboard.press("ArrowRight");
  expect(await take(page)).toEqual([]);
  const panel = await previews(page);
  await expect(panel.locator("button:disabled")).toHaveCount(8);
  await take(page);
  await panel.getByRole("button", { name: "Retour", exact: true }).click();
  expect(await take(page)).toEqual([330, 220]);
});

test("Explorer · la croix directionnelle retrouve la colonne choisie après un défilement", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.addInitScript(() => {
    const pad = {
      connected: true,
      index: 0,
      id: "Xbox Series Controller",
      mapping: "standard",
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
      axes: [0, 0, 0, 0],
    };
    Object.defineProperty(navigator, "getGamepads", { value: () => [pad] });
  });
  await open(page);
  const press = (i: number) =>
    page.evaluate(async (i) => {
      const b = navigator.getGamepads()[0]!.buttons[i];
      const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      await frame();
      Object.assign(b, { pressed: true, value: 1 });
      await frame();
      Object.assign(b, { pressed: false, value: 0 });
      await frame();
    }, i);
  const tile = (key: string) => page.locator('[data-nav-id="portal-' + key + '"]');
  await tile("system").focus();
  await press(12);
  await expect(tile("activity")).toBeFocused();
  await press(12);
  await expect(tile("me")).toBeFocused();
  await press(13);
  await expect(tile("activity")).toBeFocused();
  await press(12);
  await press(0);
  await expect(page.locator('[data-focus-scope="hub-me"]')).toBeVisible();
});

test("Sons · un clic de souris ou une validation sur le même bouton joue un seul clic", async ({ page }) => {
  await listen(page);
  await open(page);
  await btn(page, "Bibliothèque").click();
  const view = page.locator('[data-nav-id="library-view"]');
  await view.focus();
  await take(page);
  await view.click();
  expect(await take(page)).toEqual([980, 330]);
  await page.waitForTimeout(90);
  await page.keyboard.press("Enter");
  expect(await take(page)).toEqual([980, 330]);
});
