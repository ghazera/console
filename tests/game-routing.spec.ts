import { expect, test } from "@playwright/test";
import { choose } from "./settings-helpers";

test("Steam import and launch use the configured player, reject ambiguous inputs and preserve the explicit choice", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const fake = window as any;
    const gamepad = {
      index: 0,
      id: "DualShock 4 (Vendor: 054c Product: 09cc)",
      mapping: "standard",
      connected: true,
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
    };
    Object.defineProperty(navigator, "getGamepads", { value: () => [gamepad] });
    localStorage.setItem(
      "homeconsole.preferences.v1",
      JSON.stringify({
        rememberProfile: false,
        volume: 0,
        musicEnabled: false,
      }),
    );
    fake.devices = [18, 42].map((id) => ({
      id,
      name: "DualShock 4",
      vendor: 0x054c,
      product: 0x09cc,
      is_connected: true,
    }));
    fake.launches = [];
    const lib = {
      games: [] as any[],
      emulators: [],
      profiles: [{ name: "Camille", id: "p", avatar: 16, created_at: 1 }],
      last_profile_id: "p",
      settings: { sound_enabled: false, rawg_api_key: null },
    };
    fake.__TAURI_INTERNALS__ = {
      transformCallback: () => 1,
      invoke: async (cmd: string, args: any) => {
        if (cmd === "get_library") return structuredClone(lib);
        if (cmd === "scan_steam")
          return [
            {
              path: "steam://rungameid/12345",
              name: "Jeu installé",
              suggested_kind: "native",
              suggested_emulator: null,
            },
          ];
        if (cmd === "save_game") lib.games.push(args.game);
        if (cmd === "get_native_gamepads") return structuredClone(fake.devices);
        if (cmd === "controller_devices" || cmd === "get_running") return [];
        if (cmd === "plugin:event|listen") return 1;
        if (cmd === "launch_game") fake.launches.push(args);
      },
    };
    fake.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener: () => {} };
  });
  await page.goto("/");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Camille/ })
    .click();
  await page.getByRole("button", { name: "Ajouter", exact: true }).click();
  await page.getByRole("button", { name: "Jeux Steam installés" }).click();
  await page
    .locator(".scan-row")
    .getByRole("button", { name: "Ajouter", exact: true })
    .click();
  const hardware = async () => {
    await page.getByRole("button", { name: "Réglages", exact: true }).click();
    await page
      .getByRole("button", { name: "Manettes & navigation", exact: true })
      .click();
    await page.getByRole("button", { name: "Matériel", exact: true }).click();
  };
  const play = async () => {
    await page
      .getByRole("button", { name: "Bibliothèque", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Ouvrir Jeu installé", exact: true })
      .first()
      .click();
    await page.getByRole("button", { name: "Jouer", exact: true }).click();
  await page.getByRole("dialog",{name:"Choisir le périphérique"}).getByRole("button",{name:/J1/}).click();
  await page.getByRole("button",{name:"Lancer le jeu",exact:true}).click();
  };
  await hardware();
  await choose(
    page,
    /Manette dans les jeux/,
    "Xbox virtuelle · reconnaître à la connexion",
  );
  await play();
  await expect(page.locator(".toasts")).toContainText(
    "choisissez son entrée native",
  );
  expect(await page.evaluate(() => (window as any).launches)).toEqual([]);
  await hardware();
  await choose(
    page,
    /Manette dans les jeux/,
    "Xbox virtuelle depuis DualShock 4 · entrée 42",
  );
  await play();
  await expect
    .poll(() => page.evaluate(() => (window as any).launches))
    .toMatchObject([
      {
        outputs: [
          {
            source: 42,
            buttons: Array.from({ length: 17 }, (_, i) => i),
            rumbleGain: 0.3,
          },
        ],
      },
    ]);
});

test("a desktop-only physical input gets a player seat and operates its profile prompt", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const w = window as any;
    Object.defineProperty(navigator, "getGamepads", { value: () => [] });
    localStorage.setItem(
      "homeconsole.preferences.v1",
      JSON.stringify({ rememberProfile: true, volume: 0, musicEnabled: false }),
    );
    const callbacks = new Map<number, Function>();
    let serial = 0;
    w.__TAURI_INTERNALS__ = {
      transformCallback: (fn: Function) => {
        callbacks.set(++serial, fn);
        return serial;
      },
      invoke: async (cmd: string, args: any) => {
        if (cmd === "get_library")
          return {
            games: [],
            emulators: [],
            profiles: [{ id: "p", name: "Camille", avatar: 2, created_at: 1 }],
            last_profile_id: "p",
            settings: { sound_enabled: false, rawg_api_key: null },
          };
        if (cmd === "get_native_gamepads")
          return [
            {
              id: 7,
              name: "USB Pad",
              is_connected: true,
              vendor: 0x54c,
              product: 0x9cc,
            },
          ];
        if (cmd === "get_running" || cmd === "controller_devices") return [];
        if (cmd === "plugin:event|listen" && args.event === "gamepad") {
          w.pressNative = async () => {
            for (const pressed of [true, false]) {
              callbacks.get(args.handler)?.({
                event: "gamepad",
                payload: {
                  gamepad_id: 7,
                  event_type: "button",
                  name: "South",
                  value: Number(pressed),
                  pressed,
                },
              });
              await new Promise(requestAnimationFrame);
              await new Promise(requestAnimationFrame);
            }
          };
        }
        return 1;
      },
    };
    w.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener: () => {} };
  });
  await page.goto("/");
  await expect(page.locator(".topbar-profile")).toContainText("Camille");
  await expect(page.getByRole('heading',{name:'Bibliothèque vide'})).toBeVisible({timeout:15000});
  await page.evaluate(() => (window as any).pressNative());
  const prompt = page.getByRole("dialog", { name: /Joueur 1/ });
  const profile = prompt.getByRole("button", { name: /Camille/ });
  await profile.focus();
  await page.evaluate(() => (window as any).pressNative());
  await expect(prompt).toHaveCount(0);
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("homeconsole.controllers.v1")!)["1"]
          .profile,
    ),
  ).toBe("p");
});
