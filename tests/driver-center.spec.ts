import { test, expect, type Page } from "@playwright/test";

async function start(page: Page, withPad = false) {
  await page.addInitScript((withPad) => {
    const w = window as any;
    localStorage.setItem(
      "homeconsole.preferences.v1",
      JSON.stringify({ intro: false, rememberProfile: false, musicEnabled: false }),
    );
    const lib = JSON.parse(localStorage.getItem("homeconsole.library.v1")!);
    lib.profiles = [{ id: "p", name: "Camille", avatar: 1 }];
    lib.last_profile_id = "p";
    Object.assign(lib.games[0], {
      title: "Rayman Legends",
      kind: "native",
      path: "D:/Ubisoft/Rayman.exe",
      hero: null,
      cover: null,
      controller: null,
    });
    lib.games = [lib.games[0]];
    const pad = {
      index: 0,
      id: "DualShock 4 (Vendor: 054c Product: 09cc)",
      connected: true,
      mapping: "standard",
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
      axes: [0, 0, 0, 0],
    };
    Object.defineProperty(navigator, "getGamepads", { value: () => (withPad ? [pad] : []) });
    w.state = {
      bus: "missing",
      version: "1.22.0",
      bytes: 6278576,
      usb: 1,
      xinput: 0,
      bluetooth: true,
      external: false,
    };
    w.installs = 0;
    w.settings = [];
    const callbacks = new Map<number, Function>();
    w.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener: () => {} };
    w.__TAURI_INTERNALS__ = {
      transformCallback: (fn: Function) => {
        const id = callbacks.size + 1;
        callbacks.set(id, fn);
        return id;
      },
      invoke: async (cmd: string, args: any) => {
        if (cmd === "get_library") return lib;
        if (
          [
            "get_running",
            "controller_devices",
            "get_native_gamepads",
            "detect_titles",
            "save_copies",
          ].includes(cmd)
        )
          return [];
        if (cmd === "desktop_options") return { startup: false, windows: true };
        if (cmd === "plugin:event|listen") {
          if (args.event === "driver-progress") w.progress = callbacks.get(args.handler);
          return 1;
        }
        if (cmd === "xbox_support")
          return { driver: w.state.bus === "ready", external: false, sonyPaths: [] };
        if (cmd === "driver_report") return { ...w.state };
        if (cmd === "open_driver_settings") w.settings.push(args.page);
        if (cmd === "install_missing_drivers") {
          w.installs++;
          if (w.fail) throw "Installation annulée dans Windows.";
          w.progress({ payload: { step: "download", percent: 48 } });
          await new Promise((resolve) => {
            w.finish = resolve;
          });
          w.state.bus = w.restart ? "restart" : "ready";
          return { ...w.state };
        }
      },
    };
  }, withPad);
  await page.route("https://**", (r) => r.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Camille", exact: true }).click();
}
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
async function open(page: Page) {
  const entry = page.getByRole("button", { name: /Centre des pilotes/ });
  await entry.click();
  const panel = page.getByRole("dialog", { name: "Centre des pilotes" });
  await expect(panel).toBeVisible();
  return panel;
}
async function system(page: Page) {
  await page.locator(".explore-link").click();
  await page.locator('[data-nav-id="portal-system"]').click();
  return open(page);
}
test("Système · consentement, progression et installation unique", async ({ page }, info) => {
  await start(page);
  const panel = await system(page);
  const install = button(page, "Installer les pilotes manquants");
  await expect(install).toBeFocused();
  await panel.screenshot({ path: info.outputPath("pilotes.png") });
  await page.keyboard.press("Enter");
  await expect(button(page, "Annuler")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(install).toBeFocused();
  expect(await page.evaluate(() => (window as any).installs)).toBe(0);
  await install.click();
  await button(page, "Installer ViGEmBus").click();
  await expect(panel).toContainText("48 %");
  await page.keyboard.press("Escape");
  await expect(panel).toBeVisible();
  await page.evaluate(() => (window as any).finish());
  await expect(panel).toContainText("Prêt à jouer");
  await expect(install).toHaveCount(0);
  await button(page, "Vérifier à nouveau").click();
  await expect(button(page, "Terminé")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".driver-entry")).toBeFocused();
  expect(await page.evaluate(() => (window as any).installs)).toBe(1);
});

test("Réglages sans manette · refus Windows, nouvelle tentative et redémarrage", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 600 });
  await start(page);
  await button(page, "Réglages").click();
  await button(page, "Manettes & navigation").click();
  await page.evaluate(() => {
    (window as any).fail = true;
  });
  const panel = await open(page);
  const install = button(page, "Installer les pilotes manquants");
  await install.click();
  await button(page, "Installer ViGEmBus").click();
  await expect(panel.getByRole("alert")).toContainText("annulée");
  await page.evaluate(() => {
    const w = window as any;
    w.fail = false;
    w.restart = true;
  });
  await install.click();
  await button(page, "Installer ViGEmBus").click();
  await expect(panel).toContainText("48 %");
  await page.evaluate(() => (window as any).finish());
  await expect(panel).toContainText("Redémarrage requis");
  await expect(install).toHaveCount(0);
  await expect(button(page, "Vérifier à nouveau")).toBeInViewport();
  expect(await panel.evaluate((n) => n.scrollWidth - n.clientWidth)).toBeLessThanOrEqual(1);
});

test("Matériel · pilote inaccessible et DS4Windows actif, outils de dépannage", async ({ page }) => {
  await start(page, true);
  await button(page, "Réglages").click();
  await button(page, "Manettes & navigation").click();
  await button(page, "Matériel").click();
  await page.evaluate(() => {
    (window as any).state.bus = "inactive";
  });
  const panel = await open(page);
  await expect(panel).toContainText("Pilote inaccessible");
  await button(page, "Applications installées").click();
  await page.evaluate(() => {
    Object.assign((window as any).state, { bus: "missing", external: true, bluetooth: false });
  });
  await button(page, "Vérifier à nouveau").click();
  await expect(panel).toContainText("Fermez DS4Windows");
  await expect(panel).toContainText("Non détecté");
  await expect(button(page, "Installer les pilotes manquants")).toHaveCount(0);
  await button(page, "Windows Update").click();
  await button(page, "Réglages Bluetooth").click();
  expect(await page.evaluate(() => (window as any).settings)).toEqual(["apps", "updates", "bluetooth"]);
});

test("Lancement Ubisoft · l’installation actualise la sortie Xbox sans fermer le jeu choisi", async ({
  page,
}) => {
  await start(page, true);
  await button(page, "Bibliothèque").click();
  await button(page, "Ouvrir Rayman Legends").first().click();
  await button(page, "Jouer").click();
  await page.getByRole("button", { name: /DualShock 4.*J1/ }).click();
  await expect(page.locator(".binding-header")).toContainText("Entrée directe");
  const panel = await open(page);
  await button(page, "Installer les pilotes manquants").click();
  await button(page, "Installer ViGEmBus").click();
  await expect(panel).toContainText("48 %");
  await page.evaluate(() => (window as any).finish());
  await button(page, "Terminé").click();
  await expect(page.locator(".binding-header")).toContainText("Sortie Xbox virtuelle");
  await expect(button(page, "Lancer le jeu")).toBeEnabled();
});
