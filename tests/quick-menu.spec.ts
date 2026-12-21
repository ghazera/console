import { expect, test, type Page } from "@playwright/test";

async function openGuide(page: Page, highContrast = false) {
  await page.route("https://**", (route) => route.abort());
  await page.addInitScript((contrast) => {
    localStorage.setItem(
      "homeconsole.preferences.v1",
      JSON.stringify({
        volume: 0,
        musicEnabled: false,
        intro: false,
        reducedMotion: contrast,
        effects: true,
        homeMusicVolume: 25,
        saverMusicVolume: 75,
        tvDisplay: contrast,
      }),
    );
    if (contrast)
      localStorage.setItem(
        "xeeron.system.v2",
        JSON.stringify({
          contrast: true,
          scale: 125,
          margin: 3,
        }),
      );
  }, highContrast);
  await page.goto("/");
  await page.getByRole("button", { name: "Slyker", exact: true }).click();
  await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused();
  await page.keyboard.press("h");
  const guide = page.getByRole("dialog", { name: "Menu rapide" });
  await expect(
    guide.getByRole("button", { name: "Explorer", exact: true }),
  ).toBeFocused();
  return guide;
}

test("Guide rapide · les raccourcis illustrés mènent à la recherche et au profil", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  const guide = await openGuide(page);
  await expect(guide).toHaveCSS("backdrop-filter", /blur/);
  await expect(guide.locator(".portal-art")).toHaveCount(3);
  await expect(
    guide.getByRole("button", { name: "Revenir à Xeeron" }),
  ).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("ArrowRight");
  await expect(
    guide.getByRole("button", { name: "Recherche globale" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(guide).toBeHidden();
  await expect(page.locator('[data-focus-scope="hub-search"]')).toBeVisible();
  await page.keyboard.press("h");
  await guide.getByRole("button", { name: "Mon profil", exact: true }).click();
  await expect(page.locator('[data-focus-scope="hub-me"]')).toBeVisible();
});

test("Guide rapide · le volume d’accueil reste indépendant de la veille", async ({
  page,
}) => {
  const guide = await openGuide(page);
  await guide
    .getByRole("button", { name: "Activer la musique", exact: true })
    .click();
  const less = guide.getByRole("button", {
    name: "Baisser le volume d’accueil",
  });
  for (let i = 0; i < 5; i++) await less.click();
  await expect(less).toHaveAttribute("aria-disabled", "true");
  await guide
    .getByRole("button", { name: "Augmenter le volume d’accueil" })
    .click();
  await expect(
    guide.getByLabel("Volume d’accueil", { exact: true }),
  ).toHaveText("5 %");
  await guide.getByRole("button", { name: "Revenir à Xeeron" }).click();
  await expect(guide).toBeHidden();
  await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused();
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem("homeconsole.preferences.v1")!),
    ),
  ).toMatchObject({
    musicEnabled: true,
    homeMusicVolume: 5,
    saverMusicVolume: 75,
  });
});

test("Guide rapide · contraste renforcé et texte agrandi sur petit écran", async ({
  page,
}) => {
  await page.setViewportSize({ width: 960, height: 600 });
  const guide = await openGuide(page, true);
  await expect(guide).toHaveCSS("backdrop-filter", "none");
  await expect(guide).toHaveCSS("background-color", "rgb(5, 5, 5)");
  expect(await guide.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  await guide.getByRole("button", { name: "Revenir à Xeeron" }).focus();
  await expect(
    guide.getByRole("button", { name: "Revenir à Xeeron" }),
  ).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(guide).toBeHidden();
});
