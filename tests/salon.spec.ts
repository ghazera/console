import { expect, test } from "@playwright/test";
import { choose } from "./settings-helpers";

test.use({ video: { mode: "on", size: { width: 1280, height: 720 } } });

test("le menu Windows applique les préférences, vérifie les chemins et confirme l’arrêt", async ({
  page,
}, info) => {
  await page.addInitScript(() => {
    const w = window as any;
    const lib = JSON.parse(localStorage.getItem("homeconsole.library.v1")!);
    lib.emulators[0].exe_path = "D:\\Jeux\\Dolphin.exe";
    lib.emulators[1].exe_path = "D:\\Ancien\\pcsx2.exe";
    const options = {
      windows: true,
      startup: false,
      fullscreen: false,
      startFullscreen: false,
    };
    w.shutdowns = 0;
    w.quits = 0;
    w.__TAURI_INTERNALS__ = {
      transformCallback: () => 1,
      invoke: async (cmd: string, args: any) => {
        if (cmd === "desktop_options") return { ...options };
        if (cmd === "set_windows_startup") options.startup = args.enabled;
        if (cmd === "set_start_fullscreen")
          options.startFullscreen = args.enabled;
        if (cmd === "set_fullscreen_now") options.fullscreen = args.enabled;
        if (cmd === "quit_console") w.quits++;
        if (cmd === "shutdown_pc") w.shutdowns++;
        if (cmd === "get_library") return lib;
        if (cmd === "select_profile") lib.last_profile_id = args.id;
        if (cmd === "emulator_paths")
          return { dolphin: "found", pcsx2: "missing" };
        if (
          ["get_running", "controller_devices", "get_native_gamepads"].includes(
            cmd,
          )
        )
          return [];
        if (cmd === "plugin:event|listen") return 1;
      },
    };
    w.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener: () => {} };
  });
  await page.goto("/");
  await page.getByRole("button", { name: /Slyker/ }).click();
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  await button("Réglages").click();
  await button("Interface & son").click();
  await choose(page, /Ouvrir Xeeron à la connexion Windows/, "Oui");
  await choose(page, /Plein écran à l’ouverture/, "Oui");
  await button(/^Affichage/).click();
  await expect(button(/^Affichage/)).toContainText("Quitter le plein écran");
  await page.screenshot({ path: info.outputPath("demarrage-pc.png") });
  await button("Émulateurs").click();
  await expect(button(/Dolphin/)).toContainText("Exécutable trouvé");
  await expect(button(/PCSX2/)).toContainText("Chemin introuvable");
  await expect(button(/PPSSPP/)).toContainText("À configurer");
  await button("Ouvrir le menu rapide").click();
  await button("Quitter Xeeron").click();
  await expect(button("Annuler")).toBeFocused();
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => (window as any).quits)).toBe(0);
  await button("Quitter Xeeron").click();
  await button("Quitter").click();
  expect(await page.evaluate(() => (window as any).quits)).toBe(1);
  expect(await page.evaluate(() => (window as any).shutdowns)).toBe(0);
  await button("Éteindre le PC").click();
  await expect(button("Annuler")).toBeFocused();
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => (window as any).shutdowns)).toBe(0);
  await button("Éteindre le PC").click();
  await button("Éteindre maintenant").click();
  expect(await page.evaluate(() => (window as any).shutdowns)).toBe(1);
});

test("le joueur hôte est visible et la souris reprend la main immédiatement", async ({
  page,
}, info) => {
  await page.addInitScript(() => {
    const w = window as any;
    w.pad = {
      index: 0,
      id: "DualSense (Vendor: 054c Product: 0ce6)",
      connected: true,
      mapping: "standard",
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ value: 0, pressed: false })),
    };
    Object.defineProperty(navigator, "getGamepads", { value: () => [w.pad] });
  });
  await page.goto("/");
  await page.getByRole("dialog", { name: /Choisir un profil/ }).waitFor();
  const seat = page.locator(".profile-seat");
  await expect(seat).toHaveText(/Joueur 1Hôte/);
  await page.screenshot({ path: info.outputPath("joueur-hote.png") });
  await page.evaluate(() => {
    (window as any).pad.buttons[15] = { value: 1, pressed: true };
  });
  await expect(seat).toHaveCSS("cursor", "none");
  await page.evaluate(() => {
    (window as any).pad.buttons[15] = { value: 0, pressed: false };
  });
  await page.mouse.move(100, 100);
  await expect(seat).not.toHaveCSS("cursor", "none");
});
