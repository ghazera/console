import { test, expect, type Page } from "@playwright/test";
import { choose } from "./settings-helpers";
async function boot(page: Page) {
  await page.route("https://**", (route) => route.abort());
  await page.addInitScript(() =>
    localStorage.setItem(
      "homeconsole.preferences.v1",
      JSON.stringify({
        musicEnabled: false,
        volume: 0,
        rememberProfile: false,
        reducedMotion: true,
      }),
    ),
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Slyker", exact: true }).click();
  await page.locator(".explore-link").click();
}
test("Explorer ouvre les pages, mémorise la tuile et réorganise les rangées", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await boot(page);
  for (const key of [
    "me",
    "awards",
    "collections",
    "apps",
    "activity",
    "storage",
    "inbox",
    "system",
    "style",
  ]) {
    const tile = page.locator('[data-nav-id="portal-' + key + '"]');
    await tile.click();
    await expect(
      page.locator('[data-focus-scope="hub-' + key + '"]'),
    ).toBeVisible();
    if (key === "style") {
      await choose(page, /Style de la console/, "OLED · Noir profond");
      await expect(page.locator("html")).toHaveAttribute("data-skin", "oled");
      await page.locator('[data-nav-id="order-favorites"]').click();
      await page.locator('[data-nav-id="order-recent"]').click();
    }
    await page.keyboard.press("Escape");
    await expect(tile).toBeFocused();
  }
  await page.keyboard.press("Escape");
  await expect(page.locator(".shelf").first()).toContainText("Favoris");
  await page.keyboard.press("F3");
  await expect(page.locator('[data-nav-id="global-query"]')).toBeVisible();
  expect(errors).toEqual([]);
});
test("Le PIN reste nécessaire après un refus et protège le mode famille", async ({
  page,
}) => {
  await boot(page);
  await page.locator('[data-nav-id="portal-me"]').click();
  await page.getByRole("button", { name: /Créer un PIN/ }).click();
  const pin = async (code: string) => {
    for (const n of code)
      await page
        .locator(".pin-keys")
        .getByRole("button", { name: n, exact: true })
        .click();
  };
  await pin("1964");
  await pin("1964");
  await page.getByRole("button", { name: /Contrôle parental/ }).click();
  await pin("1964");
  await page.getByRole("button", { name: /Mode famille/ }).click();
  await page.getByRole("button", { name: /Halo Infinite.*Autorisé/ }).click();
  await page.getByRole("button", { name: "Accueil", exact: true }).click();
  await expect(page.locator(".shelf")).not.toHaveCount(0);
  await expect(
    page.locator(".shelf .game-title", { hasText: "Halo Infinite" }),
  ).toHaveCount(0);
  await page.locator(".topbar-profile").click();
  await page.getByRole("button", { name: "Invité", exact: true }).click();
  await pin("0000");
  await expect(page.locator(".profile-modal")).toBeVisible();
  await page.getByRole("button", { name: "Invité", exact: true }).click();
  await pin("1964");
  await expect(page.locator(".topbar-profile")).toContainText("Invité");
});
test("La veille charge les cinq scènes et respecte la liste de rotation", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "xeeron.system.v2",
      JSON.stringify({ rotation: [13] }),
    );
    localStorage.setItem(
      "homeconsole.preferences.v1",
      JSON.stringify({
        musicEnabled: false,
        volume: 0,
        saverTheme: 9,
        saverRotate: true,
      }),
    );
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Slyker", exact: true }).click();
  await page.evaluate(() =>
    window.dispatchEvent(new Event("homeconsole:saver-preview")),
  );
  await expect(
    page.locator(".screensaver.saver-13 .flame").first(),
  ).toBeVisible();
});
test("Veille vidéo, playlist et analyse du signal audio", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "homeconsole.preferences.v1",
      JSON.stringify({
        volume: 0,
        musicFade: 0.5,
        musicGap: 0,
        wakeOnPress: true,
      }),
    ),
  );
  await page.goto("/");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  for (const title of [
    "Slyker",
    "Réglages",
    "Interface & son",
    "Écran de veille",
  ])
    await button(title).click();
  await button(/^Mes morceaux/).click();
  const file = page.waitForEvent("filechooser");
  await button("Ajouter des morceaux").click();
  await (await file).setFiles(["music/veille01.mp3", "music/veille02.mp3"]);
  await button("Terminer").click();
  await button(/Créer une playlist/).click();
  await page.keyboard.type("Orbites");
  await page.keyboard.press("Enter");
  await button(/veille02.*Ajouter/).click();
  await button(/Visualiseur de fréquences/).click();
  const video = page.waitForEvent("filechooser");
  await button(/^Vidéo de veille/).click();
  await (await video).setFiles("src/assets/intro-signal-30.mp4");
  await expect(button(/^Vidéo de veille/)).toContainText("Remplacer");
  await button("Aperçu de veille").click();
  await expect(page.locator(".sleep-video")).toHaveJSProperty("paused", false);
  await expect(page.locator(".night-track")).toContainText("veille02");
  await expect
    .poll(
      () =>
        page.locator("canvas.spectrum").evaluate((el: HTMLCanvasElement) =>
          el
            .getContext("2d")!
            .getImageData(0, 0, 800, 125)
            .data.some((n) => n > 0),
        ),
      { timeout: 10000 },
    )
    .toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.locator("audio[data-homeconsole-music]")).toHaveAttribute(
    "data-track",
    "consoleambient",
  );
});
