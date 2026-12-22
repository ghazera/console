import { test, expect, type Page } from "@playwright/test";
import { choose, adjust } from "./settings-helpers";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const nav = (page: Page, id: string) =>
  page.locator('[data-nav-id="' + id + '"]');
async function enter(page: Page) {
  await page.route("https://**", (route) => route.abort());
  await page.addInitScript(() =>
    localStorage.setItem(
      "homeconsole.preferences.v1",
      JSON.stringify({
        ...JSON.parse(localStorage.getItem("homeconsole.preferences.v1") ?? "{}"),
        musicEnabled: false,
        volume: 0,
        reducedMotion: true,
        intro: false,
      }),
    ),
  );
  await page.goto("/");
  await button(page, "Slyker").click();
}
async function portal(page: Page, key: string) {
  await page.locator(".explore-link").click();
  await nav(page, "portal-" + key).click();
}
test("Succès · galerie à 720p, filtre vide, suivi sur le profil et retour", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await enter(page);
  await portal(page, "awards");
  await expect(page.locator(".award-card")).toHaveCount(6);
  await expect(page.locator(".award-card").last()).toBeInViewport({ ratio: 1 });
  const medal = page.locator(".award-card .award-medal").first();
  expect((await medal.boundingBox())!.height).toBeGreaterThan(50);
  await nav(page, "awards-filter-2").click();
  await expect(page.locator(".hub-empty")).toContainText("Premier pas");
  await button(page, "Voir tous les trophées").click();
  const target = nav(page, "award-Explorateur");
  await target.press("Enter");
  await expect(page.getByRole("dialog")).toContainText(
    "Encore 5 jeux différents",
  );
  await expect(button(page, "Suivre sur mon profil")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(target).toBeFocused();
  await expect(target).toContainText("Suivi");
  await page.keyboard.press("Escape");
  await nav(page, "portal-me").click();
  await expect(nav(page, "my-awards")).toContainText("Suivi · Explorateur");
  await nav(page, "my-awards").click();
  await target.click();
  await button(page, "Ne plus suivre").click();
  await expect(target).not.toContainText("Suivi");
});
test("Succès · les objectifs restent modifiables après une semaine terminée et conservent les trophées", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const end = Date.now() - 9 * 86400000;
    localStorage.setItem(
      "xeeron.system.v2",
      JSON.stringify({
        books: {
          "p-slyker": {
            history: [
              { id: "demo-0", title: "Halo Infinite", seconds: 7260, end },
            ],
            folders: [],
            banner: 7,
            goal: 120,
            challenge: 5,
            unlocked: { "Premier pas": end, "À ton rythme": end },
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
  await enter(page);
  await portal(page, "awards");
  await expect(page.locator(".award-goals")).toContainText("0 min de jeu");
  await adjust(page, /^Minutes de jeu/, "180");
  await adjust(page, /^Sessions/, "7");
  await nav(page, "awards-filter-2").click();
  await expect(page.locator(".award-card")).toHaveCount(2);
  await nav(page, "award-À ton rythme").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Halo Infinite");
  await expect(dialog).toContainText("0 min / 3 h");
  await expect(dialog).toContainText("Le trophée reste acquis");
  await expect(dialog.getByRole("button", { name: /Suivre/ })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await nav(page, "awards-filter-1").click();
  await expect(page.locator(".award-card")).toHaveCount(4);
  await expect(nav(page, "award-En série")).toContainText("0 / 7 sessions");
});
test("Apparence et Personnalisation partagent le style, les animations, le fond et les rangées", async ({
  page,
}) => {
  await enter(page);
  await button(page, "Réglages").click();
  await button(page, "Interface & son").click();
  await choose(page, /Style de la console/, "Rétro");
  await adjust(page, /Vitesse des animations/, "125");
  await adjust(page, /Sons de navigation/, "35");
  await page
    .locator(".appearance-layout input[type=file]")
    .setInputFiles("src-tauri/icons/128x128.png");
  await expect(page.locator("html")).toHaveAttribute("data-wall", "true");
  const organize = page.getByRole("button", {
    name: /Disposition de l’accueil/,
  });
  await organize.click();
  await nav(page, "order-favorites").click();
  await nav(page, "order-recent").click();
  await nav(page, "order-demo-1").click();
  await page.keyboard.press("Escape");
  await expect(nav(page, "order-demo-1")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await page.keyboard.press("Escape");
  await expect(organize).toBeFocused();
  await portal(page, "style");
  await expect(page.locator(".mini-shelf strong")).toHaveText("Favoris");
  await expect(page.locator(".mini-console")).toHaveAttribute(
    "data-look",
    "retro",
  );
  await expect(
    page.getByRole("button", { name: /Vitesse des animations/ }),
  ).toContainText("125 %");
  await expect(
    page.getByRole("button", { name: /Sons de navigation/ }),
  ).toContainText("35 %");
  await page.getByRole("button", { name: /Revenir au fond animé/ }).click();
  await choose(page, /Style de la console/, "Minimaliste");
  await button(page, "Réglages").click();
  await button(page, "Interface & son").click();
  await expect(page.locator(".mini-console")).toHaveAttribute(
    "data-look",
    "minimal",
  );
  await expect(page.locator("html")).toHaveAttribute("data-wall", "false");
});

test("Le bandeau reste navigable au-dessus des réglages défilés", async ({
  page,
}) => {
  await enter(page);
  await button(page, "Réglages").click();
  await button(page, "Interface & son").click();
  await page.getByRole("button", { name: /Distance de lecture/ }).focus();
  await expect
    .poll(() => page.locator(".settings-panel").evaluate((p) => p.scrollTop))
    .toBeGreaterThan(0);
  await nav(page, "tab-settings").press("ArrowRight");
  await expect(nav(page, "explore")).toBeFocused();
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
  await expect(button(page, "Changer de profil")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(button(page, "Votre espace")).toBeFocused();
});

test("Médailles et aperçu restent lisibles à 125 % en contraste renforcé", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.addInitScript(() =>
    localStorage.setItem(
      "xeeron.system.v2",
      JSON.stringify({ scale: 125, margin: 3, contrast: true }),
    ),
  );
  await enter(page);
  await portal(page, "awards");
  for (const scope of [".awards-page", ".award-card", ".award-goals"]) {
    expect(
      await page
        .locator(scope)
        .evaluateAll((els) =>
          els.every((el) => el.scrollWidth <= el.clientWidth + 1),
        ),
      scope,
    ).toBe(true);
  }
  await nav(page, "award-En série").press("Enter");
  await expect(button(page, "Suivre sur mon profil")).toBeInViewport();
  expect(
    await page
      .locator(".medal-stage .award-medal")
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0);
  await page.keyboard.press("Escape");
  await button(page, "Réglages").click();
  await button(page, "Interface & son").click();
  await expect(page.locator(".appearance-layout .mini-console")).toBeVisible();
  expect(
    await page
      .locator(".settings-panel")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
});

test("Liquid Glass · modes partagés, persistants et compatibles avec la réduction des animations", async ({page}) => {
  await page.setViewportSize({width:1280, height:720});
  await enter(page);
  const tabs = page.locator(".animated-tabs");
  await expect(tabs).toHaveCSS("backdrop-filter", /blur/);
  await button(page,"Réglages").click();
  await button(page,"Interface & son").click();
  const level = page.getByRole("button", {name:/Liquid Glass/});
  await level.click();
  await page.getByRole("button",{name:/Performance/}).click();
  await button(page,"Appliquer").click();
  await expect(level).toContainText("Performance");
  await expect(tabs).toHaveCSS("backdrop-filter","none");
  await button(page,"Ouvrir le menu rapide").click();
  await expect(page.getByRole("dialog",{name:"Menu rapide"})).toHaveCSS("backdrop-filter","none");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-glass","performance");
  await expect(nav(page,"recent-demo-0")).toBeFocused({timeout:18000});
  await portal(page,"style");
  await expect(level).toContainText("Performance");
  await level.click();
  await page.getByRole("button",{name:/Ultra/}).click();
  await button(page,"Appliquer").click();
  await expect(tabs).toHaveCSS("backdrop-filter",/blur/);
  expect(await tabs.locator(".tab-indicator").evaluate(el=>parseFloat(getComputedStyle(el).transitionDuration))).toBeLessThan(.001);
  await button(page,"Ouvrir le menu rapide").click();
  await expect(page.getByRole("dialog",{name:"Menu rapide"})).toHaveCSS("backdrop-filter",/blur/);
  await page.keyboard.press("Escape");
  await expect(page.locator(".glass-focus,.glass-flight")).toHaveCount(0);
});

test("Horizon garde le titre près de l’aperçu et le jeu visible", async ({page},info) => {
  await page.setViewportSize({width:1844,height:906});
  await enter(page);
  await button(page,"Réglages").click();
  await button(page,"Interface & son").click();
  await page.getByRole("button",{name:/Revoir l’introduction/}).focus();
  const preview=page.locator(".appearance-layout .style-display");
  await expect(preview.locator(".mini-feature strong")).toBeVisible();
  for(const [width,height] of [[1844,906],[1280,720],[1024,650]]){
    await page.setViewportSize({width,height});
    await preview.scrollIntoViewIfNeeded();
    const box=await preview.evaluate(p=>{
      const header=p.querySelector(".hub-line")!.getBoundingClientRect();
      const console=p.querySelector(".mini-console")!;
      return {gap:console.getBoundingClientRect().top-header.bottom,
        overflow:console.scrollHeight-console.clientHeight,side:p.scrollWidth-p.clientWidth};
    });
    expect(box.gap).toBeLessThan(35);
    expect(box.overflow).toBeLessThanOrEqual(1);
    expect(box.side).toBeLessThanOrEqual(1);
    if(width===1844)await preview.screenshot({path:info.outputPath("horizon.png")});
  }
});
