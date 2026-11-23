import { expect, test, type Page } from "@playwright/test";

const id = "Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)";
async function setup(page: Page, names: string[], count: number) {
  await page.addInitScript(
    ({ names, count }) => {
      const w = window as any;
      w.writes = [];
      w.scans = 0;
      w.pads = names.map((id, index) => ({
        id,
        index,
        connected: true,
        mapping: "standard",
        axes: [0, 0, 0, 0],
        buttons: Array.from({ length: 18 }, () => ({
          value: 0,
          pressed: false,
        })),
      }));
      Object.defineProperty(navigator, "getGamepads", { value: () => w.pads });
      w.devices = Array.from({ length: count }, (_, i) => ({
        path: "hid" + i,
        name: "DualShock 4",
        transport: "Bluetooth",
        vendor: 0x054c,
        product: 0x09cc,
        led: true,
        rumble: true,
      }));
      w.__TAURI_INTERNALS__ = {
        transformCallback: () => 1,
        invoke: async (cmd: string, args: any) => {
          if (cmd === "get_library")
            return {
              games: [],
              emulators: [],
              profiles: [{ id: "p", name: "Joueur", avatar: 0 }],
              settings: {},
            };
          if (cmd === "get_running" || cmd === "get_native_gamepads") return [];
          if (cmd === "controller_devices") {
            w.scans++;
            return w.devices;
          }
          if (cmd === "set_controller_led") w.writes.push(args);
        },
      };
      w.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener: () => {} };
    },
    { names, count },
  );
  await page.goto("/");
  await expect
    .poll(() => page.evaluate(() => (window as any).scans))
    .toBeGreaterThan(0);
}

test("découverte au démarrage et reconnexion sans visiter les réglages", async ({
  page,
}) => {
  await setup(page, [id], 1);
  await expect
    .poll(() => page.evaluate(() => (window as any).writes))
    .toEqual([{ path: "hid0", rgb: [185, 238, 100] }]);
  await page.evaluate(() => {
    (window as any).pads[0].connected = false;
  });
  await page.waitForTimeout(250);
  await page.evaluate(() => {
    (window as any).pads[0].connected = true;
  });
  await expect
    .poll(() => page.evaluate(() => (window as any).writes.length))
    .toBe(2);
});

for (const scenario of [
  { label: "deux entrées identiques", names: [id, id], count: 1 },
  { label: "deux chemins identiques en VID/PID", names: [id], count: 2 },
  { label: "nom commercial seul", names: ["DualShock 4 Wireless"], count: 1 },
])
  test(scenario.label + " nécessite une sélection", async ({ page }) => {
    await setup(page, scenario.names, scenario.count);
    await page.waitForTimeout(350);
    const scans = await page.evaluate(() => (window as any).scans);
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await expect
      .poll(() => page.evaluate(() => (window as any).scans))
      .toBeGreaterThan(scans);
    expect(await page.evaluate(() => (window as any).writes)).toEqual([]);
  });

test("le refus explicite survit au rechargement", async ({ page }) => {
  await setup(page, [id], 1);
  await page
    .getByRole("dialog", { name: "Choisir un profil" })
    .getByRole("button", { name: /Joueur/ })
    .click();
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  await page.getByRole("button", { name: "Manettes & navigation" }).click();
  await page
    .getByRole("button", { name: /Connexion matérielle.*Bluetooth/ })
    .click();
  await page
    .getByRole("button", { name: "Aucune association", exact: true })
    .click();
  await page.getByRole("button", { name: "Appliquer", exact: true }).click();
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => (window as any).scans))
    .toBeGreaterThan(0);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as any).writes)).toEqual([]);
});

test("une réponse HID ancienne ne rattache pas la manette débranchée", async ({
  page,
}) => {
  await setup(page, [id], 0);
  await page.evaluate(() => {
    const w = window as any;
    const original = w.__TAURI_INTERNALS__.invoke;
    w.__TAURI_INTERNALS__.invoke = (cmd: string, args: any) => {
      if (cmd === "controller_devices" && !w.finishScan)
        return new Promise((resolve) => {
          w.finishScan = () =>
            resolve([
              {
                vendor: 0x054c,
                product: 0x09cc,
                path: "retirée",
                name: "DualShock 4",
                transport: "USB",
                led: true,
                rumble: true,
              },
            ]);
        });
      return original(cmd, args);
    };
    window.dispatchEvent(new Event("focus"));
  });
  await expect
    .poll(() => page.evaluate(() => typeof (window as any).finishScan))
    .toBe("function");
  await page.evaluate(() => {
    const w = window as any;
    w.pads[0].connected = false;
    w.finishScan();
  });
  // Give both the IPC continuation and a browser input frame a chance to run.
  await page.evaluate(() => new Promise<void>(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  expect(await page.evaluate(() => (window as any).writes)).toEqual([]);
});

test("la découverte périodique laisse le délai de veille intact", async ({
  page,
}) => {
  await setup(page, [id], 1);
  await page
    .getByRole("dialog", { name: "Choisir un profil" })
    .getByRole("button", { name: /Joueur/ })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const lastActivity = () =>
    page.evaluate(async () => {
      const path = performance.getEntriesByType("resource").find(entry =>
        new URL(entry.name).pathname === "/src/idle.ts")?.name;
      if (!path) throw Error("Module de veille absent");
      return (await import(path)).idle.last;
    });
  const baseline = await lastActivity();
  const scans = await page.evaluate(() => (window as any).scans);
  await expect
    .poll(() => page.evaluate(() => (window as any).scans), { timeout: 8000 })
    .toBeGreaterThan(scans);
  expect(await lastActivity()).toBe(baseline);
});
