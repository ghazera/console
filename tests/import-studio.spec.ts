import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({width:1280, height:600});
  await page.addInitScript(() => {
    localStorage.setItem("homeconsole.preferences.v1", JSON.stringify({
      rememberProfile:false, intro:false, musicEnabled:false, volume:0,
    }));
    const fake = window as any;
    const library = {
      profiles:[{name:"Camille", id:"p", avatar:16, created_at:1}],
      emulators:[{name:"RetroArch",id:"retroarch"}, {name:"Dolphin",id:"dolphin"}],
      last_profile_id:"p", settings:{sound_enabled:false, rawg_api_key:null}, games:[] as any[],
    };
    fake.saved = library.games;
    fake.__TAURI_EVENT_PLUGIN_INTERNALS__ = {unregisterListener:()=>{}};
    fake.__TAURI_INTERNALS__ = {
      transformCallback:()=>1,
      invoke: async (cmd:string,args:any) => {
        if (cmd === "get_library") return structuredClone(library);
        if (cmd === "plugin:event|listen") return 1;
        if (["get_native_gamepads","get_running","controller_devices"].includes(cmd)) return [];
        if (cmd === "pick_folder") return "D:/Jeux";
        if (cmd === "scan_folder") return [{
          name:"Circuit", path:"D:/Jeux/Circuit.iso", suggested_kind:"emulated", suggested_emulator:"retroarch",
        }];
        if (cmd === "scan_steam") {
          if (args.choose) {
            if (fake.cancel) return null;
            fake.failure=false;
          }
          if (fake.failure) throw Error("offline");
          return ["Aurore","Transit"].map((name,i)=>({
            name, path:"steam://rungameid/"+(120+i), suggested_kind:"native", suggested_emulator:null,
          }));
        }
        if (cmd === "steam_header") return new ArrayBuffer(0);
        if (cmd === "save_game") library.games.push(args.game);
      },
    };
  });
  await page.goto("/");
  await page.getByRole("button",{name:"Camille",exact:true}).click();
  await page.getByRole("button",{name:"Ajouter",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Ajouter des jeux"})).toBeVisible();
});

test("Steam au clavier, filtres, conservation du focus et actualisation après erreur", async ({page}) => {
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("button",{name:"Parcourir un dossier"})).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button",{name:"Tous 2"})).toBeFocused();
  await page.keyboard.press("ArrowDown");
  const card = page.locator(".scan-row").filter({hasText:"Aurore"});
  await expect(card.getByRole("button")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(card.getByRole("button",{name:"Ouvrir"})).toBeFocused();
  await page.getByRole("button",{name:"À ajouter 1"}).click();
  await expect(page.locator(".scan-row")).toHaveCount(1);
  await expect(page.locator(".scan-row")).toContainText("Transit");
  await page.getByRole("button",{name:"Déjà ajoutés 1"}).click();
  await expect(card).toBeVisible();
  await page.evaluate(()=>{(window as any).failure=true;});
  await page.getByRole("button",{name:"Actualiser"}).click();
  await expect(page.getByText(/Impossible de lire la bibliothèque/)).toBeVisible();
  await expect(page.locator(".scan-row")).toHaveCount(0);
  await page.evaluate(()=>{(window as any).failure=false;});
  await page.getByRole("button",{name:"Actualiser"}).click();
  await expect(card).toBeVisible();
  expect(await page.evaluate(()=>(window as any).saved.length)).toBe(1);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button",{name:"Jeux Steam installés"})).toBeFocused();
});

test("le dossier conserve le choix de l’émulateur au moment de l’import", async ({page}) => {
  await page.getByRole("button",{name:"Parcourir un dossier"}).click();
  await page.getByRole("button",{name:/Émulateur RetroArch/}).click();
  await page.getByRole("button",{name:"Dolphin",exact:true}).click();
  await page.getByRole("button",{name:"Appliquer"}).click();
  await page.locator(".scan-row").getByRole("button",{name:"Ajouter",exact:true}).click();
  await expect(page.locator(".scan-row")).toContainText("Ouvrir");
  expect(await page.evaluate(()=>(window as any).saved[0])).toMatchObject({
    emulator:"dolphin", kind:"emulated", path:"D:/Jeux/Circuit.iso",
  });
});

test("le guide s’ouvre et rend la sélection au clavier sans manette", async ({page}) => {
  await page.getByRole("button",{name:"Réglages", exact:true}).click();
  await page.getByRole("button",{name:"Manettes & navigation"}).click();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  const guide = page.getByRole("button",{name:"Guide des commandes"});
  await expect(guide).toBeFocused();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog",{name:"Guide des commandes"});
  await expect(dialog.getByText("Faire défiler",{exact:true})).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(guide).toBeFocused();
});

test("Steam affiche la cause, annule et mémorise le dossier choisi", async ({page})=>{
  await page.evaluate(()=>{(window as any).failure=true;});
  await page.getByRole("button",{name:"Jeux Steam installés"}).click();
  await expect(page.locator(".import-empty")).toContainText("offline");
  const select=page.getByRole("button",{name:"Choisir une bibliothèque"});
  await select.click();
  await expect(page.locator(".scan-row")).toHaveCount(2);
  await page.evaluate(()=>{(window as any).cancel=true;});
  await select.click();
  await expect(page.locator(".scan-row")).toHaveCount(2);
  await page.getByRole("button",{name:"Actualiser"}).click();
  await expect(page.locator(".scan-row")).toHaveCount(2);
});
