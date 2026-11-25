import { expect, test, type Page } from "@playwright/test";

test.use({ video: { mode: "on", size: { width: 1280, height: 720 } } });

async function openConsole(page: Page) {
  await page.addInitScript(() => {
    const w = window as any,
      events = new Map<string, number>(),
      callbacks = new Map<number, Function>();
    let seq = 0;
    const db = JSON.parse(localStorage.getItem("homeconsole.library.v1")!);
    db.games[0].path = "steam://rungameid/12345";
    w.hardwareCalls = [];
    w.launches = [];
    w.running = [];
    const pad = {
      index: 0,
      id: "DualSense (Vendor: 054c Product: 0ce6)",
      connected: true,
      mapping: "standard",
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
      vibrationActuator: {
        playEffect: async (_: unknown, args: unknown) => {
          w.hardwareCalls.push(args);
          return "complete";
        },
      },
    };
    const pads = [pad];
    w.secondCalls = [];
    w.join = () =>
      pads.push({
        ...pad,
        index: 1,
        vibrationActuator: {
          playEffect: async (_: unknown, args: unknown) => {
            w.secondCalls.push(args);
            return "complete";
          },
        },
      });
    Object.defineProperty(navigator, "getGamepads", { value: () => pads });
    w.emit = (event: string, payload: unknown) =>
      callbacks.get(events.get(event)!)?.({ event, payload });
    w.__TAURI_INTERNALS__ = {
      metadata: {
        currentWindow: { label: "main" },
        currentWebview: { label: "main" },
      },
      convertFileSrc: (s: string) => s,
      transformCallback: (fn: Function) => {
        callbacks.set(++seq, fn);
        return seq;
      },
      invoke: async (cmd: string, args: any) => {
        if (cmd === "plugin:event|listen") {
          events.set(args.event, args.handler);
          return args.handler;
        }
        if (cmd === "get_library") return structuredClone(db);
        if (cmd === "select_profile") db.last_profile_id = args.id;
        if (cmd === "save_game")
          db.games[db.games.findIndex((g: any) => g.id === args.game.id)] =
            args.game;
        if (cmd === "get_running") return [...w.running];
        if (cmd === "get_native_gamepads")
          return [
            {
              id: 7,
              vendor: 0x054c,
              product: 0x0ce6,
              is_connected: true,
              name: "DualSense",
            },
          ];
        if (cmd === "controller_devices") return [];
        if (cmd === "desktop_options")
          return { windows: true, installEmulators: true };
        if (cmd === "emulator_paths")
          return Object.fromEntries(
            db.emulators.map((e: any) => [
              e.id,
              e.exe_path ? "found" : "unset",
            ]),
          );
        if (cmd === "open_emulator_setup") w.setupId = args.id;
        if (cmd === "install_emulator") {
          w.installId = args.id;
          w.emit("emulator-install-progress", {
            id: args.id,
            stage: "extract",
            bytes: 0,
            total: null,
          });
          const e = db.emulators.find((e: any) => e.id === args.id);
          await new Promise((r) => setTimeout(r, 150));
          return (e.exe_path = "D:\\HomeConsole\\Dolphin.exe");
        }
        if (cmd === "launch_game") {
          w.launches.push(args);
          w.emit("steam-launch-pending", args.id);
          await new Promise<void>((r) => (w.confirmLaunch = r));
          w.running = [args.id];
        }
      },
    };
    w.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener: () => {} };
  });
  await page.goto("/");
  await page
    .getByRole("dialog", { name: "Choisir un profil" })
    .getByRole("button", { name: /Slyker/ })
    .click();
}
test("installe et configure le chemin sans écraser les options du catalogue", async ({
  page,
}, info) => {
  await openConsole(page);
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  await page.getByRole("button", { name: "Émulateurs", exact: true }).click();
  await page.locator(".emulator-card").filter({ hasText: "Dolphin" }).click();
  await page.getByRole("button", { name: "Installer et configurer" }).click();
  await expect(page.getByText("Exécutable configuré.")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Ouvrir l’émulateur pour le configurer" }),
  ).toBeVisible();
  expect(await page.evaluate(() => (window as any).installId)).toBe("dolphin");
  await page.screenshot({
    path: info.outputPath("installation-emulateur.png"),
  });
  await page
    .getByRole("button", { name: "Ouvrir l’émulateur pour le configurer" })
    .click();
  expect(await page.evaluate(() => (window as any).setupId)).toBe("dolphin");
  await page.keyboard.press("Escape");
  await expect(
    page.locator(".emulator-card").filter({ hasText: "Dolphin" }),
  ).toContainText("D:\\HomeConsole\\Dolphin.exe");
});
test("identifie seulement le joueur sélectionné et anime les pièces de l’icône", async ({
  page,
}) => {
  await openConsole(page);
  await page.evaluate(() => (window as any).join());
  await page
    .getByRole("dialog", { name: /Joueur 2/ })
    .getByRole("button", { name: /Léa/ })
    .click();
  const library = page.getByRole("button", {
    name: "Bibliothèque",
    exact: true,
  });
  await library.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(library.locator(".book-spine.first")).toHaveCSS(
    "animation-name",
    "book-fan",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(library.locator(".book-spine.first")).toHaveCSS(
    "animation-name",
    "none",
  );
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  await page
    .getByRole("button", { name: "Manettes & navigation", exact: true })
    .click();
  await page
    .locator(".device-cards")
    .getByRole("button", { name: /J2 ·/ })
    .click();
  await page.getByRole("button", { name: "Identifier J2" }).click();
  const pulse = { duration: 420, strongMagnitude: 0.3, weakMagnitude: 0.3 };
  expect(await page.evaluate(() => (window as any).secondCalls)).toContainEqual(
    pulse,
  );
  expect(
    await page.evaluate(() => (window as any).hardwareCalls),
  ).not.toContainEqual(pulse);
});
test("le jeu utilise son mapping puis rend le focus à sa jaquette avec sa durée réelle", async ({
  page,
}, info) => {
  await openConsole(page);
  await page.getByRole("button", { name: "Bibliothèque", exact: true }).click();
  const card = page.locator('[data-nav-id="library-demo-0"]');
  await card.click();
  await page.getByRole("button", { name: "Options du jeu" }).click();
  await page.getByRole("button", { name: /Manette pour ce jeu/ }).click();
  await page
    .getByRole("button", { name: "Xbox virtuelle", exact: true })
    .click();
  await page.getByRole("button", { name: "A Du joueur", exact: true }).click();
  await page.getByRole("button", { name: "B", exact: true }).click();
  await page.screenshot({ path: info.outputPath("mapping-jeu.png") });
  await page.getByRole("button", { name: "Revenir aux options" }).click();
  await page.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await page.getByRole("button", { name: "Jouer", exact: true }).click();
  await expect(page.locator(".game-transition")).toContainText(
    "En attente de Steam",
  );
  const route = await page.evaluate(
    () => (window as any).launches[0].outputs[0],
  );
  expect(route.buttons.slice(0, 2)).toEqual([1, 0]);
  expect(route.source).toBe(7);
  await page.screenshot({ path: info.outputPath("lancement.png") });
  await page.evaluate(() => (window as any).confirmLaunch());
  await expect(
    page.getByRole("button", { name: "Arrêter", exact: true }),
  ).toBeVisible();
  await page.evaluate(() => {
    const w = window as any;
    w.running = [];
    w.emit("game-exited", { id: "demo-0", success: true, seconds: 83 });
  });
  await expect(page.locator(".game-transition.return")).toContainText(
    "1 min 23 s",
  );
  await expect(card).toBeFocused();
  await page.screenshot({ path: info.outputPath("retour.png") });
});
