import { expect, test, type Page } from "@playwright/test";
import { fixtureLibrary } from "./fixtures/library";

async function openHome(page: Page, withFavorites = true) {
  await page.addInitScript((favorites) => {
    localStorage.setItem("homeconsole.preferences.v1", JSON.stringify({
      intro: false, musicEnabled: false, volume: 0,
    }));
    if (!favorites) {
      const library = JSON.parse(localStorage.getItem("homeconsole.library.v1")!);
      for (const game of library.games) { game.favorite = false; game.last_played = null; }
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
  const played = page.getByRole("region", {name: "Lancés récemment"}).locator(".card-slot");
  await expect(played.first()).toBeFocused();
  await expect(played).toHaveCount(5);
  await page.keyboard.press("ArrowDown");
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
    for (const game of library.games) game.last_played = null;
    localStorage.setItem("homeconsole.library.v1", JSON.stringify(library));
  });
  await openHome(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.locator(".home-title")).toHaveText("Cyberpunk 2077");
  await expect(page.locator(".home-title")).toBeInViewport({ratio: .99});
  await expect(page.locator('[data-nav-id="favorites-demo-2"]')).toBeFocused();
  await expect(page.locator(".card-slot:focus")).toBeInViewport({ratio: .99});
});

test("without recent games or favorites the full collection is the first and only shelf", async ({ page }) => {
  await openHome(page, false);
  await expect(page.locator(".shelf h2")).toHaveText(["Mes jeux"]);
  await expect(page.locator(".card-slot")).toHaveCount(fixtureLibrary.games.length + 2); // and the two Xeeron games
  await page.keyboard.press("ArrowUp");
  await expect(page.locator('[data-nav-id="hero-play"]')).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('[data-nav-id="collection-original-mortes-eaux"]')).toBeFocused();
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

test("the last recent game expires after 14 days while the console is open", async ({page}) => {
  const start = new Date("2026-03-16T12:00:00Z");
  await page.clock.setFixedTime(start);
  await page.addInitScript((now) => {
    const key = "homeconsole.library.v1";
    const library = JSON.parse(localStorage.getItem(key)!);
    for (const game of library.games) game.last_played = null;
    library.games[0].last_played = now - 14 * 86400;
    library.games[1].last_played = now - 14 * 86400 + 45;
    localStorage.setItem(key, JSON.stringify(library));
  }, start.getTime() / 1000);
  await openHome(page);
  const recent = page.getByRole("region", {name: "Lancés récemment"});
  await expect(recent.locator(".card-slot")).toHaveCount(1);
  await expect(recent.locator(".card-slot")).toHaveAttribute("aria-label", "Ouvrir Forza Horizon 5");
  await page.clock.setFixedTime(new Date(start.getTime() + 45000));
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(recent).toHaveCount(0);
  await expect(page.locator('[data-nav-id="favorites-demo-0"]')).toBeFocused();
  await expect(page.locator('[data-nav-id="collection-demo-1"]')).toHaveCount(1);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("homeconsole.library.v1")!).games[1].last_played))
    .toBe(start.getTime() / 1000 - 14 * 86400 + 45);
});

test("eight latest launches lead straight to the collection if favorites are empty", async ({page}) => {
  await page.addInitScript(() => {
    const key = "homeconsole.library.v1";
    const library = JSON.parse(localStorage.getItem(key)!);
    const now = Math.floor(Date.now() / 1000);
    library.games = Array.from({length: 12}, (_, index) => ({
      ...library.games[0], favorite: false, id: "game-" + index, title: "Jeu " + index,
      last_played: now - 11 + index,
    }));
    localStorage.setItem(key, JSON.stringify(library));
  });
  await openHome(page);
  await expect(page).toHaveTitle("Xeeron");
  await expect(page.locator(".brand .brand-mark path")).toHaveCount(5);
  await expect(page.locator(".shelf h2")).toHaveText(["Lancés récemment", "Mes jeux"]);
  const recent = page.getByRole("region", {name: "Lancés récemment"}).locator(".card-slot");
  await expect(recent).toHaveCount(8);
  await expect(recent.first()).toHaveAttribute("aria-label", "Ouvrir Jeu 11");
  await expect(recent.last()).toHaveAttribute("aria-label", "Ouvrir Jeu 4");
  await page.keyboard.press("ArrowDown");
  const collection = page.getByRole("region", {name:"Mes jeux"}).locator(".card-slot");
  await expect(collection.first()).toBeFocused();
  await expect(collection).toHaveCount(14);
  await expect(collection.nth(2)).toHaveAttribute("data-nav-id", "collection-game-11");
});
