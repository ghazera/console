import { expect, test, type Page } from "@playwright/test";
import { fixtureLibrary } from "./fixtures/library";

async function openHome(page: Page, withFavorites = true) {
  await page.addInitScript((favorites) => {
    localStorage.setItem("homeconsole.preferences.v1", JSON.stringify({
      intro: false, musicEnabled: false, volume: 0,
    }));
    if (!favorites) {
      const library = JSON.parse(localStorage.getItem("homeconsole.library.v1")!);
      for (const game of library.games) game.favorite = false;
      localStorage.setItem("homeconsole.library.v1", JSON.stringify(library));
    }
  }, withFavorites);
  await page.goto("/");
  await page.getByRole("button", { name: /Slyker/ }).click();
  await expect(page.locator(".card-slot").first()).toBeFocused();
}

test("favorites lead to the full collection with directional navigation and a shortcut", async ({ page }) => {
  await openHome(page);
  const favorites = page.getByRole("region", {name: "Favoris"}).locator(".card-slot");
  const collection = page.getByRole("region", {name: "Mes jeux"}).locator(".card-slot");
  await expect(favorites.first()).toBeFocused();
  await expect(favorites).toHaveCount(fixtureLibrary.games.filter(game => game.favorite).length);
  const topClearance = await favorites.first().evaluate(async (card) => {
    const cover = card.querySelector(".cover")!;
    const track = card.closest(".shelf-track")!;
    await Promise.all(card.querySelector(".game-card")!.getAnimations().map(anim => anim.finished));
    const style = getComputedStyle(cover);
    return cover.getBoundingClientRect().top - track.getBoundingClientRect().top
      - parseFloat(style.outlineOffset) - parseFloat(style.outlineWidth);
  });
  expect(topClearance).toBeGreaterThanOrEqual(0);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await expect(collection.nth(1)).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(favorites.nth(1)).toBeFocused();
  await favorites.last().focus();
  await page.keyboard.press("ArrowRight");
  const shortcut = page.getByRole("button", {name: "Mes jeux", exact: true});
  await expect(shortcut).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(favorites.last()).toBeFocused();
  await shortcut.click();
  await expect(collection.first()).toBeFocused();
  await expect(collection.first()).toBeInViewport({ratio: 0.95});
});

test("at 720p the first favorite and its title stay visible after resizing", async ({ page }) => {
  await page.addInitScript(() => {
    const library = JSON.parse(localStorage.getItem("homeconsole.library.v1")!);
    library.games[0].favorite = false;
    localStorage.setItem("homeconsole.library.v1", JSON.stringify(library));
  });
  await openHome(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.locator(".home-title")).toHaveText("Cyberpunk 2077");
  await expect(page.locator(".home-title")).toBeInViewport({ratio: .99});
  await expect(page.locator('[data-nav-id="favorites-demo-2"]')).toBeFocused();
  await expect(page.locator(".card-slot:focus")).toBeInViewport({ratio: .99});
});

test("without favorites the full collection is the first and only shelf", async ({ page }) => {
  await openHome(page, false);
  await expect(page.locator(".shelf h2")).toHaveText(["Mes jeux"]);
  await expect(page.locator(".card-slot")).toHaveCount(fixtureLibrary.games.length);
  await page.keyboard.press("ArrowUp");
  await expect(page.locator('[data-nav-id="hero-play"]')).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused();
});

test("icon motion follows focus and hover and respects both motion preferences", async ({ page }) => {
  await openHome(page);
  const brand = page.locator(".brand");
  await brand.hover();
  await expect(brand.locator("path").first()).toHaveCSS("animation-name", "mark-build");
  const detail = page.locator('[data-nav-id="hero-detail"]');
  await detail.focus();
  const dot = detail.locator(".icon-info path").first();
  await expect(dot).toHaveCSS("animation-name", "icon-nod");
  await expect(detail.locator(".icon-info path").last()).toHaveCSS("animation-name", "stem-rise");
  await page.emulateMedia({reducedMotion: "reduce"});
  await expect(dot).toHaveCSS("animation-name", "none");
  await page.emulateMedia({reducedMotion: "no-preference"});
  await expect(dot).toHaveCSS("animation-name", "icon-nod");
  await page.evaluate(() => {document.documentElement.dataset.motion = "reduced";});
  await expect(dot).toHaveCSS("animation-name", "none");
  await page.evaluate(() => {
    document.documentElement.dataset.motion = "system";
    document.documentElement.dataset.effects = "off";
  });
  await expect(dot).toHaveCSS("animation-name", "none");
});
