import { expect, test, type Page } from "@playwright/test";

const LIBRARY = "homeconsole.library.v1";
async function home(page: Page, empty = false) {
  await page.addInitScript(([key, empty]) => {
    localStorage.setItem("homeconsole.preferences.v1", JSON.stringify({ intro: false, musicEnabled: false, volume: 0 }));
    if (empty) {
      const library = JSON.parse(localStorage.getItem(key as string)!);
      library.games = [];
      localStorage.setItem(key as string, JSON.stringify(library));
    }
  }, [LIBRARY, empty] as const);
  await page.goto("/");
  await page.getByRole("button", { name: /Slyker/ }).click();
  await expect(page.locator(".card-slot").first()).toBeFocused();
}
const shelf = (page: Page, name: string) => page.getByRole("region", { name }).locator(".card-slot");

test("les jeux Xeeron ont leur carte, leur jaquette et leur grande image", async ({ page }) => {
  await home(page);
  const games = shelf(page, "Mes jeux");
  // Never opened yet: they lead the shelf.
  await expect(games.nth(0)).toHaveAccessibleName("Ouvrir Monolith");
  await expect(games.nth(1)).toHaveAccessibleName("Ouvrir Mortes-Eaux");
  await expect(games.nth(2)).toHaveAccessibleName("Ouvrir Le Fil");
  await expect(games.nth(2)).toContainText("Original Xeeron · 2P");
  for (const i of [0, 1, 2]) {
    await games.nth(i).focus();
    await expect.poll(() => games.nth(i).locator("img").evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBe(600);
    await expect(page.locator(".home .art-current")).toHaveJSProperty("naturalWidth", 1920);
  }
  await expect(page.locator(".home-title")).toHaveText("Le Fil");
  await expect(page.locator(".home-actions button")).toHaveText(["Jouer", "Détails"]);
});

test("un jeu Xeeron se joue comme les autres : fiche, favori, temps de jeu et récents", async ({ page }) => {
  await home(page);
  await shelf(page, "Mes jeux").nth(2).click();
  await expect(page.locator(".detail-title")).toHaveText("Le Fil");
  // Nothing to locate, map or repair.
  for (const name of ["Options du jeu", "Commandes"]) await expect(page.getByRole("button", { name, exact: true })).toHaveCount(0);
  await expect(page.locator(".hints")).not.toContainText("Options du jeu");
  await page.getByRole("button", { name: "Ajouter aux favoris" }).click();
  await expect(page.getByRole("button", { name: "Dans vos favoris" })).toBeVisible();
  await expect(page.locator(".detail-stats")).toContainText("Jamais joué");
  await page.getByRole("button", { name: "Jouer", exact: true }).click();
  const game = page.getByRole("dialog", { name: "Le Fil" });
  await expect(game).toBeVisible();
  await page.waitForTimeout(1200);
  await game.getByRole("button", { name: "Retour" }).click();
  await expect(game).toBeHidden();
  await expect(page.getByRole("status").filter({ hasText: "Session terminée" })).toContainText(/\d+ s de jeu/);
  await expect(page.locator('[data-nav-id="detail-play"]')).toBeFocused();
  await expect(page.locator(".detail-stats")).toContainText(/Temps de jeu\d+ s/);
  await expect(page.locator(".journal-session")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(shelf(page, "Lancés récemment").first()).toHaveAccessibleName("Ouvrir Le Fil");
  await expect(shelf(page, "Favoris").first()).toHaveAccessibleName("Ouvrir Le Fil");
  await expect(shelf(page, "Mes jeux").nth(0)).toHaveAccessibleName("Ouvrir Monolith");
  // The console's own games never enter the saved library.
  expect(await page.evaluate((key) => localStorage.getItem(key), LIBRARY)).not.toContain("original-");
  await shelf(page, "Lancés récemment").first().focus();
  await page.locator('[data-nav-id="hero-play"]').click();
  await expect(game).toBeVisible();
  await game.getByRole("button", { name: "Retour" }).click();
  await expect(page.locator('[data-nav-id="hero-play"]')).toBeFocused();
});

test("sans autre jeu, l’accueil propose les jeux Xeeron et l’ajout", async ({ page }) => {
  await home(page, true);
  await expect(page.locator(".card-slot")).toHaveCount(3);
  await expect(page.locator(".home-title")).toHaveText("Monolith");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('[data-nav-id="home-add"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Ajouter des jeux" })).toBeVisible();
});
