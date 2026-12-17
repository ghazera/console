import { choose, adjust } from "./settings-helpers";
import { test, expect, type Page } from "@playwright/test";
async function enter(page: Page, second=false) {
  await page.goto("/");
  await page.getByRole("button", { name: /Slyker/ }).click();
  if(second) await page.getByRole("dialog",{name:/Joueur 2/}).getByRole("button",{name:/Slyker/}).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator('[data-nav-id="favorites-demo-0"]')).toBeFocused();
}
for (const [width, height, zoom] of [
  [1920, 1080, 1],
  [1280, 600, 1],
  [1280, 720, 1.5],
])
  test(`Hero shelves return ${width} ${height} ${zoom}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await enter(page);
    await page.evaluate((z) => {
      document.documentElement.style.zoom = String(z);
    }, zoom);
    const first = page.locator('[data-nav-id="favorites-demo-0"]');
    await first.focus();
    await page.keyboard.press("ArrowDown");
    await expect(
      page.locator('[data-nav-id="recent-demo-0"]'),
    ).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(first).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(page.locator('[data-nav-id="hero-play"]')).toBeFocused();
    const title = await page.locator(".home-title").boundingBox();
    const home = await page.locator(".home").boundingBox();
    expect(title!.y).toBeGreaterThanOrEqual(home!.y - 1);
    await page.keyboard.press("ArrowDown");
    await expect(first).toBeFocused();
    const card = await first.boundingBox();
    const footer = await page.locator(".input-hints").count();
    expect(card!.y).toBeGreaterThanOrEqual(home!.y);
    expect(card!.y + card!.height).toBeLessThanOrEqual(height);
    void footer;
  });
async function pads(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    w.pads = [0, 1].map((index) => ({
      index,
      id: "Xbox identical",
      connected: true,
      mapping: "standard",
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
    }));
    Object.defineProperty(navigator, "getGamepads", { value: () => w.pads });
  });
}
async function tap(page: Page, pad: number, button: number) {
  await page.evaluate(
    async ({ pad, button }) => {
      const b = (window as any).pads[pad].buttons[button];
      b.pressed = true;
      b.value = 1;
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
      b.pressed = false;
      b.value = 0;
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
    },
    { pad, button },
  );
}
test("host isolation, explicit pairing, profiles, reconnection and individual calibration", async ({
  page,
}) => {
  await pads(page);
  await enter(page,true);
  const first = page.locator('[data-nav-id="favorites-demo-0"]');
  await first.focus();
  await tap(page, 1, 13);
  await expect(first).toBeFocused();
  await tap(page, 0, 13);
  await expect(first).not.toBeFocused();
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  await page
    .getByRole("button", { name: "Manettes & navigation", exact: true })
    .click();
  if (!(await page.getByRole("button", {name:"Associer J2",exact:true}).isVisible()))
    await page.getByRole("button",{name:"Réattribuer les joueurs"}).click();
  await page.getByRole("button", { name: "Associer J2", exact: true }).click();
  await tap(page, 1, 0);
  await expect(page.getByText("J2 : appuyez")).toHaveCount(0);
  await page.locator(".device-cards").getByRole("button", { name: /J2 · Xbox/ }).click();
  await choose(page,/Profil du joueur/,"Slyker");
  await expect(
    page.getByRole("button", { name: /Profil du joueur/ }),
  ).toContainText("Slyker");
  await page.getByRole('button',{name:'Sticks',exact:true}).click();
  await adjust(page,/Zone morte individuelle/,'60');
  await expect(
    page.getByRole("button", { name: /Zone morte individuelle/ }),
  ).toContainText("60");
  await page.getByRole('button',{name:'Joueur',exact:true}).click();
  await choose(page,/Contrôle des menus/,/J2 · Xbox/);
  await expect(page.locator(".device-cards").getByRole("button", { name: /J2 · Xbox/ })).toContainText(
    "Hôte",
  );
  await page.evaluate(() => {
    (window as any).pads[1].connected = false;
  });
  await expect(page.getByText("Hôte déconnecté :")).toBeVisible();
  await page.evaluate(() => {
    (window as any).pads[1].connected = true;
  });
  await expect(page.getByText("Hôte déconnecté :")).toBeVisible();
  await page.getByRole("dialog",{name:/Joueur 2/}).getByRole("button",{name:"Fermer",exact:true}).click();
  if (!(await page.getByRole("button", {name:"Associer J2",exact:true}).isVisible()))
    await page.getByRole("button",{name:"Réattribuer les joueurs"}).click();
  await page.getByRole("button", { name: "Associer J2", exact: true }).click();
  await tap(page, 1, 0);
  await page.locator(".device-cards").getByRole("button", { name: /J2 · Xbox/ }).click();
  await expect(
    page.getByRole("button", { name: /Profil du joueur/ }),
  ).toContainText("Slyker");
  await page.getByRole('button',{name:'Sticks',exact:true}).click();
  await expect(page.getByRole('button',{name:/Zone morte individuelle/})).toContainText('60');
  await page.getByRole('button',{name:'Matériel',exact:true}).click();
  await expect(page.getByText('Vibrations non exposées')).toBeVisible();
});
test("fullscreen hero return and settings navigation stay visible", async ({
  page,
}) => {
  await enter(page);
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  await page
    .getByRole("button", { name: "Interface & son", exact: true })
    .click();
  await page.getByRole("button", { name: /Affichage Plein écran/ }).click();
  await expect
    .poll(() => page.evaluate(() => !!document.fullscreenElement))
    .toBe(true);
  await page.getByRole("button", { name: "Accueil", exact: true }).click();
  await page.locator('[data-nav-id="hero-detail"]').focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('[data-nav-id="favorites-demo-0"]')).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(page.locator('[data-nav-id="hero-play"]')).toBeFocused();
  const title = await page.locator(".home-title").boundingBox();
  expect(title!.y).toBeGreaterThan(0);
  await page.evaluate(() => document.exitFullscreen());
});

test("3D models follow live input; calibration and player settings survive reload", async ({
  page,
}) => {
  test.setTimeout(60000);
  await pads(page);
  await enter(page,true);
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  await page
    .getByRole("button", { name: "Manettes & navigation", exact: true })
    .click();
  await page.locator(".device-cards").getByRole("button", { name: /J2 · Xbox/ }).click();
  const canvas = page.locator(".controller-webgl canvas");
  await expect(canvas).toBeVisible();
  const before = await canvas.screenshot();
  await page.evaluate(() => {
    (window as any).pads[1].axes = [0.12, 0.08, 0, 0];
    (window as any).pads[1].buttons[0] = { pressed: true, value: 1 };
  });
  await expect
    .poll(async () => !(await canvas.screenshot()).equals(before))
    .toBe(true);
  await page.getByRole('button',{name:'Sticks',exact:true}).click();
  await expect(page.getByText('Axes : 0.12')).toBeVisible();
  await page.getByRole('button',{name:/Compenser le drift/}).click();
  await expect(
    page.getByRole("button", { name: /Réinitialiser le centre/ }),
  ).toContainText("0.12 · 0.08");
  await page.getByRole('button',{name:'Joueur',exact:true}).click();
  await choose(page,/Profil du joueur/,'Slyker');
  await page.reload();
  await page.getByRole("button", { name: /Slyker/ }).click();
  await page.getByRole("dialog",{name:/Joueur 2/}).getByRole("button",{name:"Fermer",exact:true}).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  await page
    .getByRole("button", { name: "Manettes & navigation", exact: true })
    .click();

  if (!(await page.getByRole("button", {name:"Associer J2",exact:true}).isVisible()))
    await page.getByRole("button",{name:"Réattribuer les joueurs"}).click();
  await page.getByRole("button", { name: "Associer J2", exact: true }).click();
  await tap(page, 1, 0);
  await page.locator(".device-cards").getByRole("button", { name: /J2 · Xbox/ }).click();
  await page.getByRole('button',{name:'Sticks',exact:true}).click();
  await expect(
    page.getByRole("button", { name: /Réinitialiser le centre/ }),
  ).toContainText("0.12 · 0.08");
  await page.getByRole('button',{name:'Joueur',exact:true}).click();
  await expect(
    page.getByRole("button", { name: /Profil du joueur/ }),
  ).toContainText("Slyker");
});
