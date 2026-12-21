import { skies } from "../src/skies";
import { test, expect, type Page } from "@playwright/test";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

async function visit(page: Page) {
  await page.route("https://**", (r) => r.abort());
  await page.addInitScript(() =>
    localStorage.setItem(
      "homeconsole.preferences.v1",
      JSON.stringify({ intro: false, volume: 0, musicEnabled: false }),
    ),
  );
  await page.goto("/");
  await button(page, "Slyker").click();
  await page.locator(".explore-link").click();
  await expect(page.locator(".portal-player")).toBeVisible();
}

test("les onze décors sont animés, sans veille, et respectent la réduction des animations", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await visit(page);
  const grid = page.locator(".atlas-grid");
  await expect(grid.locator(".portal")).toHaveCount(11);
  await expect(grid.locator(".saver-art,[class*='saver-']")).toHaveCount(0);
  const paths = await grid
    .locator(".portal-contours path:first-child")
    .evaluateAll((nodes) => nodes.map((el) => el.getAttribute("d")));
  expect(new Set(paths).size).toBe(10);
  const animated = () =>
    grid
      .locator(".portal")
      .evaluateAll((nodes) =>
        nodes.map((n) =>
          n
            .getAnimations({ subtree: true })
            .some((a) => a.effect?.getTiming().iterations === Infinity),
        ),
      );
  await expect.poll(animated).toEqual(Array(11).fill(true));
  await expect(grid.locator(".portal").last()).toBeInViewport({ ratio: 0.99 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(animated).toEqual(Array(11).fill(false));
  await page.locator(".portal-player").click();
  await expect(page.locator(".profile-banner .sky-scarf")).toHaveCSS(
    "animation-name",
    "none",
  );
});

test("la bannière suit le profil, avec aperçu, annulation et modification d’avatar", async ({
  page,
}) => {
  await visit(page);
  await page.locator(".portal-player").click();
  const banner = page.locator(".profile-banner .skyline");
  const original = await banner.getAttribute("style");
  await button(page, "Bannière").click();
  await button(page, "Jade").focus();
  await expect(page.locator(".sky-preview")).toContainText("Jade");
  await page.keyboard.press("Enter");
  await button(page, "Annuler").click();
  await expect(banner).toHaveAttribute("style", original!);
  await button(page, "Bannière").click();
  await button(page, "Lagon").click();
  await button(page, "Appliquer").click();
  await expect(banner).not.toHaveAttribute("style", original!);
  const changed = await banner.getAttribute("style");
  await button(page, "Modifier le profil").click();
  await button(page, "Doudous").click();
  await button(page, "Koala").click();
  await button(page, "Enregistrer").click();
  await expect(page.locator('.pilot-avatar [data-form="Koala"]')).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".portal-player")).toBeFocused();
  await expect(page.locator(".portal-player .skyline")).toHaveAttribute(
    "style",
    changed!,
  );
  await expect(
    page.locator('.portal-player [data-form="Koala"]'),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("xeeron.system.v2")!).books["p-slyker"]
          .banner,
    ),
  ).toBe(skies.findIndex(([name]) => name === "Lagon"));
});

test("un historique vide conserve les temps importés sans ajouter de sessions", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const key = "homeconsole.library.v1";
    const lib = JSON.parse(localStorage.getItem(key)!);
    lib.games = lib.games.slice(0, 1);
    Object.assign(lib.games[0], { playtime_secs: 3780, favorite: false });
    localStorage.setItem(key, JSON.stringify(lib));
  });
  await visit(page);
  await page.locator(".portal-player").click();
  await expect(page.locator(".pilot-stats")).toContainText("1 h 3 min de jeu");
  await expect(page.locator(".rank-game")).toContainText("Halo Infinite");
  await expect(page.locator(".weekly")).toContainText("0 min");
  await expect(page.locator(".recent-sessions")).toHaveCount(0);
  await page.locator(".weekly").click();
  await expect(page.locator('[data-focus-scope="hub-activity"]')).toBeVisible();
});

test("le tableau de bord reflète les sessions et les succès du joueur actif", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const lib = JSON.parse(localStorage.getItem("homeconsole.library.v1")!);
    const game = lib.games[0];
    const end = Date.now();
    const history = [{ id: game.id, title: game.title, seconds: 1500, end }];
    const player = {
      history,
      folders: [],
      banner: 7,
      goal: 120,
      challenge: 5,
      unlocked: { "Premier pas": end },
      rows: ["recent", "favorites", "collection"],
      order: [],
      pin: "",
      blocked: [],
      restricted: false,
    };
    localStorage.setItem(
      "xeeron.system.v2",
      JSON.stringify({ books: { [lib.profiles[0].id]: player } }),
    );
  });
  await visit(page);
  await page.locator(".portal-player").click();
  await expect(page.locator(".weekly .dash-score")).toContainText("25 min");
  await expect(page.locator(".week-plot [data-today] i")).toHaveAttribute(
    "style",
    /100%/,
  );
  await expect(page.locator(".case-shelf [data-won=true]")).toHaveCount(1);
  const recent = page.locator(".recent-sessions button");
  await expect(recent).toContainText("25 min");
  await recent.click();
  await expect(page.locator(".recent-sessions")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(recent).toBeFocused();
});

test("en mode TV à 720p, les onze tuiles restent visibles et un premier profil propose la bibliothèque", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.addInitScript(() => {
    const key = "homeconsole.library.v1";
    const lib = JSON.parse(localStorage.getItem(key)!);
    lib.games = [];
    localStorage.setItem(key, JSON.stringify(lib));
    localStorage.setItem(
      "homeconsole.preferences.v1",
      JSON.stringify({
        tvDisplay: true,
        musicEnabled: false,
        volume: 0,
        intro: false,
      }),
    );
  });
  await page.goto("/");
  await button(page, "Slyker").click();
  await page.locator(".explore-link").click();
  await expect(page.locator("html")).toHaveAttribute("data-display", "tv");
  await expect(page.locator(".portal")).toHaveCount(11);
  await expect(page.locator(".portal").last()).toBeInViewport({ ratio: 0.99 });
  await page.locator(".portal-player").click();
  await expect(page.locator(".first-run")).toBeInViewport({ ratio: 0.99 });
  await page.locator(".first-run").click();
  await expect(page.locator(".library-scroll")).toBeVisible();
});
