import { test, expect, type Page } from "@playwright/test";

async function enter(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /Slyker/ }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator('[data-nav-id="favorites-demo-0"]')).toBeFocused();
}

for (const [width, height] of [
  [1920, 1080],
  [2560, 1440],
  [3840, 2160],
]) {
  test(`home focus and shelf headings clear the footer at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await enter(page);
    const bounds = () =>
      page.evaluate(() => {
        const focus = document.activeElement!.getBoundingClientRect();
        const footer = document
          .querySelector(".hints")!
          .getBoundingClientRect();
        const scroll = document
          .querySelector(".home-shelves")!
          .getBoundingClientRect();
        return {
          top: focus.top,
          bottom: focus.bottom,
          scrollTop: scroll.top,
          footer: footer.top,
        };
      });
    let rect = await bounds();
    expect(rect.top).toBeGreaterThanOrEqual(rect.scrollTop);
    expect(rect.bottom).toBeLessThan(rect.footer - 4);
    const heading = await page
      .locator(".shelf")
      .first()
      .locator("h2")
      .boundingBox();
    expect(heading!.y).toBeGreaterThanOrEqual(rect.scrollTop);
    await page.keyboard.press("ArrowDown");
    await expect(page.locator('[data-nav-id^="recent-"]:focus')).toHaveCount(
      1,
    );
    rect = await bounds();
    expect(rect.top).toBeGreaterThanOrEqual(rect.scrollTop);
    expect(rect.bottom).toBeLessThan(rect.footer - 4);
    await page.keyboard.press("Enter");
    await expect(page.locator(".detail-title")).toBeVisible();
    // Return while the new screen's entrance is still animating.
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-nav-id^="recent-"]:focus')).toHaveCount(
      1,
    );
    rect = await bounds();
    expect(rect.bottom).toBeLessThan(rect.footer - 4);
    await expect(page.locator(".departure")).toHaveCount(0);
  });
}

test("late image responses cannot overwrite rapid selection; missing art returns to fallback", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await enter(page);
  await page.evaluate(() => {
    const library = JSON.parse(localStorage.getItem("homeconsole.library.v1")!);
    library.games.forEach((game: any, index: number) => {
      game.hero = index < 5 ? `/__art-test/${index}.svg` : null;
    });
    localStorage.setItem("homeconsole.library.v1", JSON.stringify(library));
  });
  await page.route("**/__art-test/*.svg", async (route) => {
    const index = Number(
      route
        .request()
        .url()
        .match(/(\d+)\.svg/)![1],
    );
    // Deliberately complete older requests after the latest selection.
    await new Promise((resolve) =>
      setTimeout(resolve, index === 1 ? 800 : index === 2 ? 500 : 30),
    );
    if (index === 4) {
      await route.abort();
      return;
    }
    await route.fulfill({
      contentType: "image/svg+xml",
      body: `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="${["#355f62", "#976c45", "#624981", "#587846"][index]}"/></svg>`,
    });
  });
  await page.reload();
  await expect(page.locator('[data-nav-id="favorites-demo-0"]')).toBeFocused({timeout:12000});
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused();
  const art = page.locator(".hero-stage .cinematic-art");
  await expect(art).toHaveAttribute("data-art-ready", "true");
  const actionsY = await page
    .locator(".home-actions")
    .evaluate((el) => el.getBoundingClientRect().y);
  for (let i = 1; i <= 3; i++) await page.keyboard.press("ArrowRight");
  await expect(page.locator(".home-title")).toHaveText(
    "Super Smash Bros Melee",
  );
  await expect(art.locator(".art-current")).toHaveAttribute("src", /3\.svg$/);
  await page.waitForTimeout(900); // Past the intentionally delayed older responses.
  await expect(art.locator(".art-current")).toHaveAttribute("src", /3\.svg$/);
  await expect(art.locator(".art-previous")).toHaveCount(0);
  expect(
    await page
      .locator(".home-actions")
      .evaluate((el) => el.getBoundingClientRect().y),
  ).toBeCloseTo(actionsY, 0);
  await expect(art.locator(".fallback-plane")).toHaveCSS("opacity", "0");
  await expect(art.locator(".portrait-stage")).toHaveCSS("opacity", "0");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".home-title")).toHaveText("Mario Kart Wii");
  await expect(art).toHaveAttribute("data-art-ready", "false");
  await expect(art.locator("img.art-current, img.art-previous")).toHaveCount(0);
  await expect(art.locator(".fallback-plane")).toHaveCSS("opacity", "1");
  // A game with no hero must also discard the previous game's image.
  await page.getByRole("button", { name: "Bibliothèque", exact: true }).click();
  await page
    .getByRole("button", { name: "Ouvrir God of War II", exact: true })
    .click();
  await expect(page.locator(".detail .cinematic-art")).toHaveAttribute(
    "data-art-ready",
    "false",
  );
  expect(errors).toEqual([]);
});

test("reduced motion skips visual departures and keeps immediate modal navigation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enter(page);
  await page.keyboard.press("h");
  await expect(page.getByRole("dialog", { name: "Menu rapide" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".departure")).toHaveCount(0);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('[data-nav-id="favorites-demo-2"]')).toBeFocused();
});
