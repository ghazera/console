import { expect, test } from "@playwright/test";
import { fixtureLibrary } from "./fixtures/library";

test.beforeEach(async ({ page }) => {
  await page.addInitScript((library) => {
    const w = window as any;
    w.pulses = [];
    w.routes = [];
    w.pad = {
      id: "DualSense (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)",
      index: 0, connected: true, mapping: "standard", axes: [0,0,0,0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
    };
    Object.defineProperty(navigator, "getGamepads", { value: () => w.routes.at(-1) ? [w.pad, {...w.pad,index:1,id:"Xbox 360 Controller"}] : [w.pad] });
    const sony = { name: "DualSense", vendor: 0x054c, product: 0x0ce6 };
    w.__TAURI_INTERNALS__ = {
      transformCallback: () => 1,
      invoke: async (cmd: string, args: any) => {
        switch (cmd) {
          case "get_library": return structuredClone(library);
          case "get_running": return [];
          case "desktop_options": return {windows:true};
          case "get_native_gamepads": return [{...sony,id:31,is_connected:true}];
          case "controller_devices": return [{...sony,path:"sony-bt",transport:"Bluetooth",led:true,rumble:true}];
          case "rumble_controller": w.pulses.push(args); return;
          case "desktop_xbox_active": return !!w.routes.at(-1);
          case "set_desktop_xbox": w.routes.push(args.route); return;
          case "plugin:event|listen": return 1;
        }
      },
    };
    w.__TAURI_EVENT_PLUGIN_INTERNALS__ = {unregisterListener:()=>{}};
  }, fixtureLibrary);
  await page.goto("/");
  await page.getByRole("button", {name:/Slyker/}).first().click();
});

test("tous les jeux à l’accueil, puis jeux avant les applications", async ({ page }) => {
  await expect(page.locator(".shelf h2")).toHaveText(["Lancés récemment", "Favoris", "Mes jeux"]);
  const games = page.getByRole("region", {name:"Mes jeux", exact:true}).locator(".card-slot");
  // The three Xeeron games open the shelf until they have been played.
  await expect(games).toHaveCount(fixtureLibrary.games.length + 3);
  await expect(games.nth(3)).toHaveAttribute("data-nav-id", "collection-demo-0");
  await page.getByRole("button", {name:"Bibliothèque",exact:true}).click();
  const tiles = page.locator(".library-grid > *");
  await expect(tiles.first()).toHaveClass(/card-slot/);
  await expect(tiles.nth(fixtureLibrary.games.length + 3)).toHaveAttribute("data-nav-id","library-youtube");
  await page.getByRole("button",{name:"Applications",exact:true}).click();
  await expect(tiles.first()).toHaveAttribute("data-nav-id","library-youtube");
});

test("DualSense sans moteur WebView, retour de navigation, test et sortie bureau", async ({page}) => {
  await page.getByRole("button",{name:"Réglages",exact:true}).click();
  await page.getByRole("button",{name:"Manettes & navigation",exact:true}).click();
  await page.getByRole("button",{name:"Matériel",exact:true}).click();
  await page.getByRole("button",{name:"Tester les vibrations",exact:true}).click();
  await expect.poll(() => page.evaluate(() => (window as any).pulses)).toMatchObject([{path:"sony-bt",duration:200}]);
  await page.waitForTimeout(150);
  await page.evaluate(async () => {
    const b = (window as any).pad.buttons[12];
    b.pressed = true;
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    b.pressed = false;
  });
  await expect.poll(() => page.evaluate(() => (window as any).pulses[1])).toMatchObject({path:"sony-bt",duration:60});
  await page.getByRole("button",{name:/Activer la sortie Xbox du bureau/}).click();
  await expect(page.getByRole("button",{name:/Arrêter la sortie/})).toBeVisible();
  await page.evaluate(() => new Promise(requestAnimationFrame));
  await expect(page.locator(".device-card")).toHaveCount(1);
  await page.getByRole("button",{name:/Arrêter la sortie Xbox du bureau/}).click();
  expect(await page.evaluate(() => (window as any).routes)).toMatchObject([
    {source:31,player:1,rumblePath:"sony-bt",buttons:Array.from({length:17},(_,i)=>i)}, null,
  ]);
});
