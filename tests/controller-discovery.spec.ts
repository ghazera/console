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
          if (cmd === "xbox_support") return w.xbox;
          if (cmd === "launch_game") w.launched=args;
          if (cmd === "select_profile") w.active = args.id;
          if (cmd === "get_library")
            return {
              games: w.game ? [w.game] : [],
              emulators: [],
              last_profile_id: w.active,
              profiles: [{ id: "p", name: "Joueur", avatar: 0 }],
              settings: {},
            };
          if (cmd === "get_running") return [];
          if (cmd === "get_native_gamepads") return w.usb ?? [];
          if (cmd === "rumble_controller") w.pulse = args;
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
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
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
      const path = performance
        .getEntriesByType("resource")
        .find((entry) => new URL(entry.name).pathname === "/src/idle.ts")?.name;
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

async function press(page: Page, index: number, button: number) {
  await page.evaluate(
    async ({ index, button }) => {
      const b = (window as any).pads[index].buttons[button];
      const frame = () =>
        new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      await frame();
      b.pressed = true;
      b.value = 1;
      await frame();
      b.pressed = false;
      b.value = 0;
      await frame();
    },
    { index, button },
  );
}

async function startPair(page: Page, names: string[], devices: number) {
  await setup(page, names, devices);
  await page
    .getByRole("dialog", { name: "Choisir un profil" })
    .getByRole("button", { name: /Joueur/ })
    .click();
  await page
    .getByRole("dialog", { name: /Joueur 2/ })
    .getByRole("button", { name: "Fermer", exact: true })
    .click();
}

test("8BitDo et DualShock échangent le rôle d’hôte et J2 pilote sa propre LED", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await startPair(page, ["8BitDo Ultimate 2C", id], 1);
  const settings = page.getByRole("button", { name: "Réglages", exact: true });
  await settings.focus();
  await press(page, 1, 0);
  await expect(settings).toBeFocused();
  await press(page, 0, 0);
  await page.getByRole("button", { name: "Manettes & navigation" }).click();
  const first = page.locator('[data-nav-id="controller-0"]');
  const second = page.locator('[data-nav-id="controller-1"]');
  await expect(first).toContainText("Hôte");
  await expect(second).toContainText("J2 · DualShock 4");
  await expect(page.getByText(/La LED 8BitDo/)).toBeVisible();
  await second.click();
  const color = page.getByRole("button", { name: /Couleur du joueur/ });
  await color.focus();
  await press(page, 1, 0);
  const palette = page.locator(".lightbar-palette");
  await palette.getByRole("button", { name: "Rouge", exact: true }).focus();
  await press(page, 1, 15);
  await expect(palette.getByRole("button", { name: "Corail" })).toBeFocused();
  await press(page, 1, 0);
  await page.getByRole("button", { name: "Appliquer", exact: true }).focus();
  await press(page, 1, 0);
  await expect
    .poll(() => page.evaluate(() => (window as any).writes.at(-1)))
    .toEqual({ path: "hid0", rgb: [255, 98, 64] });
  await expect(first).toContainText("Hôte");
  await page.locator(".host-transfer").focus();
  await press(page, 1, 0);
  await expect(second).toContainText("Hôte");
  await expect(second).toBeFocused();
  await expect(page.locator(".topbar .pad-status [data-host]")).toContainText(
    "J2",
  );
  await page.getByRole("button", { name: "Accueil", exact: true }).click();
  await settings.focus();
  await press(page, 0, 0);
  await expect(settings).toBeFocused();
  await press(page, 1, 9);
  await page.getByRole("button", { name: "Définir J1 comme hôte" }).focus();
  await press(page, 1, 0);
  await expect(page.locator(".host-actions")).toHaveCount(0);
  await expect(page.locator(".topbar .pad-status [data-host]")).toContainText(
    "J1",
  );
  await settings.focus();
  await press(page, 0, 0);
  await expect(
    page.getByRole("button", { name: "Manettes & navigation" }),
  ).toBeVisible();
});

test("deux manettes identiques gardent chacune leur LED et une déconnexion annule la couleur en cours", async ({
  page,
}) => {
  await startPair(page, [id, id], 2);
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  await button("Réglages").click();
  await button("Manettes & navigation").click();
  for (const n of [1, 2]) {
    await page.locator('[data-nav-id="controller-' + (n - 1) + '"]').click();
    await button(/Connexion matérielle/).click();
    await button("DualShock 4 · Bluetooth " + n).click();
    await button("Appliquer").click();
  }
  await expect
    .poll(() =>
      page.evaluate(() => (window as any).writes.map((w: any) => w.path)),
    )
    .toEqual(["hid0", "hid1"]);
  await button(/Couleur du joueur/).click();
  await button("Bleu glacier").click();
  await button("Appliquer").click();
  await expect
    .poll(() => page.evaluate(() => (window as any).writes.at(-1)))
    .toEqual({ path: "hid1", rgb: [121, 191, 255] });
  await button(/Couleur du joueur/).click();
  await button("Ambre").click();
  await page.evaluate(() => {
    (window as any).pads[1].connected = false;
  });
  await expect(page.locator(".lightbar-modal")).toHaveCount(0);
  await expect(page.locator('[data-nav-id="controller-0"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(button(/Couleur du joueur/)).toContainText("Vert aurore");
  expect(await page.evaluate(() => (window as any).writes.length)).toBe(3);
});

test("une 8BitDo en J2 navigue dans sa fiche et reprend les menus après déconnexion", async ({
  page,
}) => {
  await startPair(
    page,
    [id, "8BitDo Pro 2 (STANDARD GAMEPAD Vendor: 2dc8 Product: 6006)"],
    1,
  );
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  await page.getByRole("button", { name: "Manettes & navigation" }).click();
  const first = page.locator('[data-nav-id="controller-0"]');
  const second = page.locator('[data-nav-id="controller-1"]');
  await first.focus();
  await press(page, 0, 15);
  await expect(second).toBeFocused();
  await press(page, 0, 0);
  await expect(second).toHaveAttribute("aria-pressed", "true");
  await press(page, 1, 9);
  await expect(page.locator(".host-actions")).toHaveCount(0);
  await press(page, 1, 15);
  await expect(page.locator(".host-transfer")).toBeFocused();
  await page.evaluate(() => {
    (window as any).pads[0].connected = false;
  });
  await expect(page.getByText("Hôte déconnecté :")).toBeVisible();
  await press(page, 1, 9);
  await expect(second).toContainText("Hôte");
  await expect(page.getByText("Hôte déconnecté :")).toHaveCount(0);
  await press(page, 1, 9);
  await expect(page.locator(".quick-links")).toBeVisible();
});

test("DualShock Bluetooth et 8BitDo USB native sans doublon", async ({page}) => {
  await page.addInitScript(() => {
    (window as any).usb = [
      {id: 14, name: "8BitDo Pro 2", vendor: 0x2dc8, product: 0x6006, is_connected:true, power:{state:"wired"}},
      {id: 15, name: "Wireless Controller", vendor: 0x054c, product: 0x09cc, is_connected:true, power:{state:"unknown"}},
    ];
  });
  await startPair(page, [id], 1);
  await page.evaluate(() => {
    (window as any).devices[0].power = {state:"discharging",percent:65};
    window.dispatchEvent(new Event('focus'));
  });
  const pads = page.locator('.pads-indicator');
  await expect(pads).toContainText('65%');
  await expect(pads).toContainText('USB');
  await expect(pads).not.toContainText('+1');
  await page.evaluate(() => {
    const web=(window as any).pads;
    web.push({...web[0], index:1, id:'8BitDo (Vendor: 2dc8 Product: 6006)'});
  });
  await page.getByRole('button',{name:'Réglages',exact:true}).click();
  await page.getByRole('button',{name:'Manettes & navigation',exact:true}).click();
  await expect(page.locator('[data-nav-id="controller-1048590"]')).toContainText("8BitDo");
  await page.getByRole('button',{name:'Matériel',exact:true}).click();
  await page.getByRole('button',{name:/Sortie de vibration des menus/}).click();
  await page.getByRole('button',{name:'Bluetooth · compatibilité',exact:true}).click();
  await page.getByRole('button',{name:'Appliquer',exact:true}).click();
  await page.getByRole('button',{name:'Tester les vibrations',exact:true}).click();
  await expect.poll(() => page.evaluate(() => (window as any).pulse)).toMatchObject({alternate:true,path:"hid0"});
});

test("J2 garde sa DualShock après association par les sticks, y compris les moteurs et la batterie", async ({page}) => {
  await startPair(page, [id,id], 2);
  const button = (name:string | RegExp) => page.getByRole("button",{name,exact:typeof name==="string"});
  await button("Réglages").click();
  await button("Manettes & navigation").click();
  await page.locator('[data-nav-id="controller-1"]').click();
  await expect(page.locator(".sony-pair-help")).toBeVisible();
  await page.evaluate(() => {
    const w=window as any;
    w.devices[0].power={state:"discharging",percent:35};
    w.devices[1].power={state:"discharging",percent:85};
    // Deliberately reverse the HID list relative to the browser's inputs.
    w.devices[0].sticks=true;
    w.devices[1].sticks=true;
    w.pads[1].buttons[10].pressed=w.pads[1].buttons[11].pressed=true;
  });
  const scans = await page.evaluate(() => (window as any).scans);
  await expect.poll(() => page.evaluate(() => (window as any).scans)).toBeGreaterThan(scans);
  expect(await page.evaluate(() => (window as any).writes)).toEqual([]);
  await page.evaluate(() => { (window as any).devices[1].sticks=false; });
  await expect(button(/Connexion matérielle/)).toContainText("Bluetooth 1");
  await page.evaluate(() => {
    const w=window as any;
    w.pads[1].buttons[10].pressed=w.pads[1].buttons[11].pressed=false;
    w.devices[0].sticks=false;
    w.devices.reverse();
    window.dispatchEvent(new Event('focus'));
  });
  const header = page.locator(".topbar .pad-status > span");
  await expect(header.nth(0)).toContainText("85%");
  await expect(header.nth(1)).toContainText("35%");
  await expect(header.nth(0)).toHaveAttribute("data-host","true");
  await button(/Couleur du joueur/).click();
  await button("Rouge").click();
  await button("Appliquer").click();
  await expect.poll(() => page.evaluate(() => (window as any).writes.at(-1))).toEqual({path:"hid0",rgb:[255,48,64]});
  await button("Matériel").click();
  await button("Tester les vibrations").click();
  await expect.poll(() => page.evaluate(() => (window as any).pulse)).toMatchObject({path:"hid0",duration:200,strong:77,weak:77});
  await expect(page.locator(".controller-showcase")).toContainText("35 %");
});

test("une deuxième DualShock branchée plus tard conserve le chemin de J1", async ({page}) => {
  await setup(page,[id],1);
  await expect.poll(()=>page.evaluate(()=>(window as any).writes.length)).toBe(1);
  await page.evaluate(() => {
    const w=window as any;
    w.devices.unshift({...w.devices[0],path:"hid1"});
    w.pads.push({...w.pads[0],index:1});
  });
  await expect.poll(()=>page.evaluate(()=>(window as any).writes.map((v:any)=>v.path))).toEqual(["hid0","hid1"]);
});

test("couleur du joueur reste lisible au survol et au focus dans les thèmes Liquid Glass", async ({page}) => {
  await setup(page,[id],1);
  await page.getByRole("dialog",{name:"Choisir un profil"}).getByRole("button",{name:/Joueur/}).click();
  await page.getByRole("button",{name:"Réglages",exact:true}).click();
  await page.getByRole("button",{name:"Manettes & navigation",exact:true}).click();
  const color=page.getByRole("button",{name:/Couleur du joueur/});
  await color.hover();
  await expect(color.locator("small")).toHaveCSS("color","rgb(225, 237, 246)");
  await expect(color.locator("b")).toHaveCSS("color","rgb(255, 255, 255)");
  await page.mouse.move(0,0);
  await color.focus();
  await page.evaluate(()=>{document.documentElement.dataset.glass="ultra";document.documentElement.dataset.theme="ocean";});
  await expect(color.locator("strong")).toHaveCSS("color","rgb(255, 255, 255)");
  await expect(color.locator("small")).toHaveCSS("color","rgb(225, 237, 246)");
  await expect(color).toHaveCSS("background-image",/rgb\(34, 57, 74\)/);
});

test("le menu rapide associe les batteries des deux DualShock sans ouvrir les réglages", async ({page}) => {
  await startPair(page, [id,id], 2);
  await page.evaluate(() => {
    const w=window as any;
    w.devices[0].power={state:"discharging",percent:75};
    w.devices[1].power={state:"discharging",percent:25};
    window.dispatchEvent(new Event('focus'));
  });
  await page.keyboard.press("F1");
  await expect(page.locator(".quick-unpaired")).toContainText("25%");
  await page.evaluate(() => {
    const w=window as any;
    w.devices[1].sticks=true;
    w.pads[1].buttons[10].pressed=w.pads[1].buttons[11].pressed=true;
  });
  await expect(page.locator(".quick-pad").nth(1)).toContainText("25%");
  await expect(page.locator(".quick-pad").first()).toContainText("75%");
  await expect(page.locator(".quick-unpaired")).toHaveCount(0);
});

async function gameSession(page:Page, mode:"auto"|"direct"|"steam"|"missing"|"external"|"mixed"|"sony-pair"){
  await page.addInitScript(mode=>{
    const w=window as any;
    const support={driver:mode!=="missing",external:mode==="external",sonyPaths:["hid0","hid1"]};
    w.game={id:"ray",title:"Rayman Legends",kind:"native",cover:null,hero:null,genres:[],
      path: mode==="steam"?"steam://rungameid/242550":"D:/Ubisoft/Ubisoft Game Launcher/games/Rayman Legends/Rayman Legends.exe",
      controller:mode==="direct"?{mode:"direct"}:null};
    w.xbox=support;
  },mode);
  const mixed=mode==="mixed";
  const pair=mode==="sony-pair";
  if(mixed||pair) await startPair(page,[id,mixed?"8BitDo Ultimate 2C":id],pair?2:1);
  else {
    await setup(page,[id],1);
    await page.getByRole("dialog",{name:"Choisir un profil"}).getByRole("button",{name:/Joueur/}).click();
  }
  if(pair) {
    await page.keyboard.press("F1");
    await page.evaluate(()=>{
      const w=window as any;
      w.devices[1].transport="USB";
      w.devices[1].sticks=true;
      w.pads[0].buttons[10].pressed=w.pads[0].buttons[11].pressed=true;
    });
    await expect.poll(()=>page.evaluate(()=>(window as any).writes.length)).toBe(2);
    await page.keyboard.press("Escape");
  }
  const action=(name:string)=>page.getByRole("button",{name,exact:true});
  await action("Bibliothèque").click();
  await action("Ouvrir Rayman Legends").first().click();
  await action("Jouer").click();
  const selection=page.getByRole("dialog",{name:"Choisir le périphérique"});
  if(pair||mixed)await selection.getByRole("button",{name:"Tous les joueurs"}).click();
  else {
    await selection.getByRole("button",{name:/J1/}).click();
    await expect(page.locator(".xbox-compat")).toBeVisible();
    if(mode==="missing"){
      await expect(page.locator(".xbox-compat")).toContainText("ViGEmBus absent");
      await expect(action("Xbox virtuelle")).toBeDisabled();
    }
    if(mode==="external")await expect(page.locator(".xbox-compat")).toContainText("DS4Windows est actif");
    await expect(page.locator(".binding-header")).toContainText(mode==="auto"?"Sortie Xbox virtuelle":"Entrée directe");
    await action("Lancer le jeu").click();
  }
  await expect.poll(()=>page.evaluate(()=>(window as any).launched)).toBeTruthy();
  return page.evaluate(()=>(window as any).launched);
}
for (const mode of ["auto","direct","steam","missing","external","mixed","sony-pair"] as const) {
  test("Rayman · sortie Xbox PlayStation · "+mode,async({page})=>{
    const args=await gameSession(page,mode);
    if (mode==="sony-pair") expect(args.outputs).toMatchObject([
      {player:1,source:0,sonyPath:"hid1",rumblePath:"hid1"},
      {player:2,source:0,sonyPath:"hid0",rumblePath:"hid0"},
    ]);
    else if(mode==="auto"||mode==="mixed"){
      expect(args.outputs).toMatchObject([{player:1,source:0,sonyPath:"hid0",rumblePath:"hid0"}]);
      if(mode==="mixed")expect(args.mixedInputs).toBe(true);
    }else expect(args).toEqual({id:"ray"});
  });
}
