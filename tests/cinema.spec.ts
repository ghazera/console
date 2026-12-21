import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
async function home(page: Page, steamOpen = true) {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.route("https://**", (r) => r.abort());
  await page.addInitScript((running) => {
    const w = window as any;
    const lib = JSON.parse(localStorage.getItem("homeconsole.library.v1")!);
    lib.games[0].path = "steam://rungameid/1240440";
    lib.games[0].trailer = "/test.webm";
    localStorage.setItem(
      "homeconsole.preferences.v1",
      JSON.stringify({
        intro: false,
        volume: 0,
        musicEnabled: false,
        effects: true,
      }),
    );
    w.writes = [];
    w.mode = -1;
    w.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener: () => {} };
    w.__TAURI_INTERNALS__ = {
      transformCallback: () => 1,
      convertFileSrc: (s: string) => s,
      invoke: async (cmd: string, args: any) => {
        if (cmd === "steam_header" && args.logo) {
          const canvas = document.createElement("canvas");
          canvas.width = 100;
          canvas.height = 45;
          return new Promise((resolve) =>
            canvas.toBlob((blob) => resolve(blob!.arrayBuffer())),
          );
        }
        if (cmd === "get_library") return lib;
        if (cmd === "select_profile") lib.last_profile_id = args.id;
        if (cmd === "desktop_options") return { windows: true };
        if (
          [
            "get_running",
            "controller_devices",
            "get_native_gamepads",
            "detect_titles",
          ].includes(cmd)
        )
          return [];
        if (cmd === "steam_input") {
          if (w.fail) throw new Error("Compte Steam indisponible");
          if (args.change) {
            w.writes.push(args);
            w.mode = args.change.mode;
          }
          return { account: 7, running, mode: w.mode };
        }
      },
    };
  }, steamOpen);
  await page.goto("/");
  await page.getByRole("button", { name: "Slyker", exact: true }).click();
  await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused();
}
for (const running of [true, false]) {
  test(
    "Steam Input sur la fiche et avant le lancement · Steam " +
      (running ? "ouvert" : "fermé"),
    async ({ page }) => {
      await home(page, running);
      await expect(page.locator(".home-title")).toHaveAttribute("data-logo","true");
      await page.keyboard.press("Enter");
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      await button("Steam Input").click();
      const dialog = page.getByRole("dialog", { name: "Steam Input" });
      await expect(button("Par défaut")).toBeFocused();
      await button("Désactiver").click();
      const save = button(
        running ? "Redémarrer Steam et appliquer" : "Appliquer",
      );
      await expect(save).toBeEnabled();
      expect(await page.evaluate(() => (window as any).writes)).toEqual([]);
      await save.click();
      await expect(dialog).toBeHidden();
      await expect(button("Steam Input")).toBeFocused();
      await button("Jouer").click();
      const launch = page.getByRole("dialog", {
        name: "Choisir le périphérique",
      });
      await launch.getByRole("button", { name: "Steam Input" }).click();
      await expect(button("Désactiver")).toBeFocused();
      await button("Activer").click();
      await save.click();
      await expect(launch).toBeVisible();
      expect(await page.evaluate(() => (window as any).writes)).toEqual([
        {
          id: "demo-0",
          properties: false,
          change: { mode: 0, expected: -1, account: 7, restart: running },
        },
        {
          id: "demo-0",
          properties: false,
          change: { mode: 1, expected: 0, account: 7, restart: running },
        },
      ]);
      await page.keyboard.press("Escape");
      await page.evaluate(() => {
        (window as any).fail = true;
      });
      await button("Steam Input").click();
      await expect(dialog.getByRole("alert")).toContainText(
        "Compte Steam indisponible",
      );
      await expect(save).toHaveCount(0);
      await page.keyboard.press("Escape");
      await page.keyboard.press("Escape");
      await page.locator('[data-nav-id="recent-demo-1"]').click();
      await expect(page.locator(".detail-title")).toContainText("Forza");
      await expect(button("Steam Input")).toHaveCount(0);
    },
  );
}
test("Cinéma · grille, étagère, liste, index, filtres et carnet personnel", async ({
  page,
}) => {
  await home(page);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Bibliothèque").click();
  await button("Vue · Grille").click();
  await expect(page.locator(".view-shelf")).toBeVisible();
  await button("Vue · Étagère").click();
  await expect(page.locator(".view-list")).toBeVisible();
  await button("A–Z").click();
  await button("M").click();
  await expect(button("Ouvrir Mario Kart Wii")).toBeFocused();
  await button("Filtres").click();
  const modal = page.getByRole("dialog", { name: "Filtres" });
  await modal.getByRole("button", { name: "Steam", exact: true }).click();
  await modal.getByRole("button", { name: "Voir les résultats (1)" }).click();
  await expect(page.locator(".library-grid .card-slot")).toHaveCount(1);
  await button("Ouvrir Halo Infinite").click();
  await page.locator(".journal-status").click();
  await button("Terminé").click();
  await page.getByRole("button", { name: /Note personnelle/ }).click();
  await page.keyboard.type("Relic");
  await page.keyboard.press("Enter");
  await expect(page.locator(".journal-block .osk-field-value")).toHaveText(
    "Relic",
  );
  await page.keyboard.press("Escape");
  await expect(page.locator(".view-list .list-info")).toContainText("Terminé");
  await expect(button("Ouvrir Halo Infinite")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".journal-block .osk-field-value")).toHaveText(
    "Relic",
  );
});
test("Cinéma · aperçu muet suspendu dans le menu et remplacé à la sélection", async ({
  page,
}) => {
  const body = readFileSync(
    new URL("./fixtures/trailer.webm", import.meta.url),
  );
  await page.route("**/test.webm", (route) =>
    route.fulfill({ body, contentType: "video/webm" }),
  );
  await home(page);
  const clip = page.locator(".cinema-preview");
  await expect(clip).toHaveJSProperty("muted", true);
  await expect(clip).toHaveAttribute("data-show", "true", { timeout: 12000 });
  await page.keyboard.press("h");
  await expect(clip).toHaveAttribute("data-show", "false");
  await page.keyboard.press("Escape");
  await page.keyboard.press("ArrowRight");
  await expect(clip).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.keyboard.press("ArrowLeft");
  await expect(clip).not.toHaveAttribute("src", /test.webm/);
});

test("Cinéma · un jeu masqué est récupérable dans les filtres du profil", async ({
  page,
}) => {
  await home(page);
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: /Masquer sur l’accueil/ }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-nav-id="recent-demo-0"]')).toHaveCount(0);
  await page.getByRole("button", { name: "Bibliothèque", exact: true }).click();
  const game = page.locator('[data-nav-id="library-demo-0"]');
  await expect(game).toHaveCount(0);
  await page.getByRole("button", { name: "Filtres" }).click();
  await page.getByRole("button", { name: "Jeux masqués" }).click();
  await page.getByRole("button", { name: "Voir les résultats (1)" }).click();
  await game.click();
  await page
    .getByRole("button", { name: /Réafficher dans ma bibliothèque/ })
    .click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Voir tous les jeux" }).click();
  await expect(game).toBeVisible();
});
