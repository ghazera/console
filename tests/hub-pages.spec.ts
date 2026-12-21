import { test, expect, type Page } from "@playwright/test";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const nav = (page: Page, id: string) =>
  page.locator('[data-nav-id="' + id + '"]');
async function open(page: Page, key: string) {
  await page.route("https://**", (r) => r.abort());
  await page.addInitScript(() =>
    localStorage.setItem(
      "homeconsole.preferences.v1",
      JSON.stringify({
        volume: 0,
        musicEnabled: false,
        intro: false,
        reducedMotion: true,
      }),
    ),
  );
  await page.goto("/");
  await button(page, "Slyker").click();
  await page.locator(".explore-link").click();
  await nav(page, "portal-" + key).click();
}
test("Hub · le tirage parcourt chaque sélection sans répétition", async ({
  page,
}) => {
  await open(page, "random");
  const title = page.locator(".draw-copy h2");
  const first = await title.innerText();
  await nav(page, "pool-Favoris").click();
  await expect(title).toHaveText(
    /Halo Infinite|Cyberpunk 2077|Super Smash Bros Melee/,
  );
  await nav(page, "pool-Jamais lancés").click();
  await expect(page.locator(".hub-empty")).toContainText("Aucun jeu");
  await button(page, "Tous les jeux").click();
  const names = [first, await title.innerText()];
  for (let i = 2; i < 8; i++) {
    await button(page, "Relancer le tirage").click();
    names.push(await title.innerText());
  }
  expect(new Set(names).size).toBe(8);
  await button(page, "Relancer le tirage").click();
  await expect(title).not.toHaveText(names[7]);
  await expect(page.locator(".draw-stage")).toHaveAttribute(
    "data-rolling",
    "false",
  );
});

test("Hub · les collections conservent leur couverture et le retour quitte chaque niveau", async ({
  page,
}) => {
  await open(page, "collections");
  await page
    .locator(".template-list button")
    .filter({ hasText: "Jeux entre amis" })
    .click();
  await expect(nav(page, "member-demo-2")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await nav(page, "member-demo-2").click();
  await nav(page, "cover-demo-2").click();
  await expect(nav(page, "cover-demo-2")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.keyboard.press("Escape");
  await expect(nav(page, "deck-demo-2")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".collection-card").click();
  await button(page, "Modifier le dossier").click();
  await expect(nav(page, "cover-demo-2")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await button(page, "Supprimer le dossier").click();
  await button(page, "Annuler").click();
  await button(page, "Supprimer le dossier").click();
  await button(page, "Confirmer la suppression du dossier").click();
  await expect(page.locator(".collection-card")).toHaveCount(0);
  await expect(page.locator(".template-list")).toContainText("6 jeux");
});

test("Hub · les notifications peuvent être filtrées et retirées individuellement", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "xeeron.system.v2",
      JSON.stringify({
        news: [
          { type: "battery", time: Date.now(), message: "Batterie faible" },
          { type: "game", time: Date.now() - 1, message: "Jeu détecté" },
        ],
      }),
    ),
  );
  await open(page, "inbox");
  await nav(page, "inbox-Manettes").click();
  await expect(page.locator(".notice-item")).toHaveCount(1);
  await button(page, "Retirer · Batterie faible").click();
  await expect(page.locator(".quiet-news")).toBeVisible();
  await nav(page, "inbox-Tout").click();
  await button(page, "Effacer le journal").click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".notice-item")).toHaveText(/Jeu détecté/);
  await button(page, "Effacer le journal").click();
  await button(page, "Tout effacer").click();
  await expect(page.locator(".hub-feature h2")).toHaveText("0 messages");
});

test("Hub · la période affichée suit le calendrier et la journée sélectionnée", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const now = new Date();
    const history = [
      { id: "demo-0", title: "Halo Infinite", end: +now, seconds: 3600 },
      {
        id: "demo-1",
        title: "Forza Horizon 5",
        end: +new Date(now.getFullYear(), now.getMonth() - 1, 1),
        seconds: 1800,
      },
    ];
    localStorage.setItem(
      "xeeron.system.v2",
      JSON.stringify({
        books: {
          "p-slyker": {
            history,
            folders: [],
            banner: 7,
            goal: 120,
            challenge: 5,
            unlocked: {},
            rows: ["recent", "favorites", "collection"],
            order: [],
            pin: "",
            blocked: [],
            restricted: false,
          },
        },
      }),
    );
  });
  await open(page, "activity");
  const rows = page.locator(".session-panel .hub-game");
  await expect(rows).toHaveText(/Halo Infinite/);
  await expect(nav(page, "period-month")).toContainText("1 h");
  await button(page, "Mois précédent").click();
  await expect(rows).toHaveText(/Forza Horizon/);
  await expect(nav(page, "period-month")).toContainText("30 min");
  await button(page, "Tout voir").click();
  await expect(rows).toHaveCount(2);
  await button(page, "Aujourd’hui").click();
  await expect(rows).toHaveText(/Halo Infinite/);
  await expect(
    page.locator(".activity-days [aria-current=date]"),
  ).toHaveAttribute("aria-pressed", "true");
});

test("Hub · la miniature suit le contenu et l’ordre des rangées", async ({
  page,
}) => {
  await open(page, "style");
  const shelf = page.locator(".mini-shelf");
  await expect(shelf).toContainText("Lancés récemment");
  await expect(shelf.locator(".fb-title").nth(1)).toHaveText("Forza Horizon 5");
  await nav(page, "order-favorites").click();
  await nav(page, "order-recent").click();
  await expect(shelf).toContainText("Favoris");
  await expect(shelf.locator(".fb-title").nth(1)).toHaveText("Cyberpunk 2077");
  await button(page, "Rétablir l’ordre par défaut").click();
  await expect(shelf).toContainText("Lancés récemment");
});

test("Hub · les sept pages tiennent en largeur à 720p avec le texte agrandi", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.addInitScript(() =>
    localStorage.setItem(
      "xeeron.system.v2",
      JSON.stringify({ scale: 125, margin: 3, contrast: true }),
    ),
  );
  await open(page, "activity");
  for (const key of [
    "activity",
    "style",
    "random",
    "system",
    "inbox",
    "storage",
    "collections",
  ]) {
    if (key !== "activity") await nav(page, "portal-" + key).click();
    const area = page.locator('[data-focus-scope="hub-' + key + '"]');
    await expect(area).toBeVisible();
    expect(
      await area.evaluate((node) => node.scrollWidth - node.clientWidth),
      key,
    ).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
  }
});
