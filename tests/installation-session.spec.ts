import { expect, test, type Page } from "@playwright/test";

test.use({ video: { mode: "on", size: { width: 1280, height: 720 } } });

async function openConsole(page: Page, emulator: boolean | "melonds" | "wii" = false) {
  await page.addInitScript((emulator) => {
    const w = window as any,
      events = new Map<string, number>(),
      callbacks = new Map<number, Function>();
    let seq = 0;
    const db = JSON.parse(localStorage.getItem("homeconsole.library.v1")!);
    db.games[0].path = "steam://rungameid/12345";
    if(emulator==="wii"){
      Object.assign(db.games[0],{title:"Circuit des îles",path:"D:/ROM/Circuit.wbfs",kind:"emulated",emulator:"dolphin"});
    } else if(emulator === "melonds") {
      Object.assign(db.games[0], {title:"Test des boutons DS", description:"La couleur de l’écran change à l’appui sur A.", path:"D:/ROM/Test des boutons DS.nds", kind:"emulated", emulator:"melonds"});
      db.emulators.push({id:"melonds",name:"melonDS",exe_path:"D:/Apps/melonDS.exe",args:"{rom}",extensions:["nds"]});
    } else if(emulator){
      db.games[0].path="D:/ROM/Super Circuit.sfc";
      db.games[0].kind="emulated";db.games[0].emulator="retroarch";
      db.emulators.push({id:"retroarch",name:"RetroArch",exe_path:"D:/Apps/RetroArch.exe",args:"{rom}",extensions:["sfc"]});
    }
    w.gameData=db;w.setButton=(i:number,value:number)=>{pad.buttons[i]={pressed:value>0,value};};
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
    w.join = (name = pad.id) =>
      pads.push({
        ...pad,
        id: name,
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
        if(cmd==="dolphin_disc")return {system:"wii"};
        if(cmd==="force_dolphin"){w.forcePid=args.pid;w.running=[];w.emit("game-exited",{id:args.id,success:true});return;}
        if(cmd==="close_session_window" && emulator==="wii"){w.emit("dolphin-closing",{id:args.id,pid:147});return;}
        if (cmd === "get_library") return structuredClone(db);
        if (cmd === "select_profile") db.last_profile_id = args.id;
        if (cmd === "save_game")
          db.games[db.games.findIndex((g: any) => g.id === args.game.id)] =
            args.game;
        if (cmd === "get_running") return [...w.running];
        if (cmd === "get_native_gamepads")
          return [
            ...(w.extraNative ?? []),
            {
              id: 7,
              vendor: 0x054c,
              product: 0x0ce6,
              is_connected: true,
              name: "DualSense",
              power: {state: "discharging", percent: 12},
            },
          ];
        if (cmd === "controller_devices") return w.hidDevices ?? [];
        if (cmd === "desktop_options")
          return { windows: true, installEmulators: true };
        if (cmd === "emulator_paths")
          return Object.fromEntries(
            db.emulators.map((e: any) => [
              e.id,
              e.exe_path ? "found" : "unset",
            ]),
          );
        if(cmd==="install_streaming"){w.storeFor=args.service;w.storeWebsite=args.website;if(w.noStore && !args.website)throw Error("Windows ne peut pas ouvrir ce lien (code 31).");return;}
        if(cmd==="select_kodi"){w.kodiFile=args.path;return;}
        if(cmd==="open_streaming"){
          w.streamCalls=(w.streamCalls??[]).concat(args);
          if(w.streamError && !args.dedicated)throw Error(w.streamError);
          if(!w.available?.includes(args.service) && !args.setup && !args.dedicated)return "missing";
          w.emit("media-session",true);
          return new Promise(resolve=>{w.closeStream=()=>{w.emit("media-session",false);resolve("returned")};});
        }
        if(cmd==="youtube_tv_path")return w.youtubePath??null;
        if(cmd==="pick_file")return args.kind==="core"?"D:/cores/snes9x_libretro.dll":"D:/Apps/VacuumTube.exe";
        if(cmd==="select_youtube_tv")w.youtubePath=args.path;
        if(cmd==="open_youtube_tv"){
          w.youtubeOpened=args.downloads?"downloads":"fullscreen";
          if(!args.downloads){
            w.emit("media-session",true);
            return new Promise<void>(resolve=>{w.closeYoutube=()=>{w.emit("media-session",false);resolve();};});
          }
        }
        if(cmd==="check_game"){
          w.checkArgs=args;
          return [{title:"Fichier du jeu",ok:true,detail:db.games[0].path},
            {title:"Commande de lancement",ok:!!db.games[0].emulation?.core,detail:db.games[0].emulation?.core??"Choisissez le cœur pour cet essai."}];
        }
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
        if (cmd === "resume_session" || cmd === "close_session_window") {
          if(!w.running.includes(args.id)) throw Error("Session périmée");
          w.sessionCommand=cmd;
          w.emit("session-menu",null);
          if(cmd==="close_session_window") {w.running=[];w.emit("game-exited",{id:args.id,success:true,seconds:12});}
          return;
        }
        if (cmd === "launch_game") {
          w.launches.push(args);
          if (db.games.some((g:any)=>g.id===args.id && g.path.startsWith("steam://"))) w.emit("steam-launch-pending", args.id);
          await new Promise<void>((r) => (w.confirmLaunch = r));
          w.running = [args.id];
        }
      },
    };
    w.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener: () => {} };
  },emulator);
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
  await page.getByRole("dialog",{name:"Choisir le périphérique"}).getByRole("button",{name:/J1/}).click();
  await page.getByRole("button",{name:"Lancer le jeu",exact:true}).click();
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
  // A foreground WebView must ignore the controller even before Windows transfers focus.
  await page.evaluate(()=>{window.focus();(window as any).setButton(9,1);});
  await page.waitForTimeout(250);
  await expect(page.getByRole("dialog",{name:"Menu rapide"})).toHaveCount(0);
  await page.evaluate(() => {
    const w = window as any;
    w.running = [];
    w.emit("game-exited", { id: "demo-0", success: true, seconds: 83 });
  });
  await expect(page.locator(".game-transition.return")).toContainText(
    "1 min 23 s",
  );
  await expect(card).toBeFocused();
  await page.waitForTimeout(200);
  await expect(page.getByRole("dialog",{name:"Menu rapide"})).toHaveCount(0);
  await page.evaluate(()=>(window as any).setButton(9,0));
  await page.screenshot({ path: info.outputPath("retour.png") });
  await page.getByRole("button",{name:"Ouvrir le menu rapide"}).click();
  await page.getByRole("button",{name:/Ajuster les commandes/}).click();
  const editor = page.getByRole("dialog",{name:"Manette pour ce jeu"});
  await expect(editor).toBeVisible();
  await expect(page.locator(".options-modal")).toHaveCount(0);
  await expect(editor.getByRole("button",{name:"Xbox virtuelle",exact:true})).toBeFocused();
  await editor.getByRole("button",{name:"Entrée directe",exact:true}).click();
  await editor.getByRole("button",{name:"Enregistrer",exact:true}).click();
  await expect(editor).toBeHidden();
  expect(await page.evaluate(()=>(window as any).gameData.games[0].controller.mode)).toBe("direct");
});

test("diagnostic du jeu, correction du cœur et comparaison isolée des entrées",async({page},info)=>{
  await openConsole(page,true);
  await page.getByRole("button",{name:"Bibliothèque",exact:true}).click();
  await page.locator('[data-nav-id="library-demo-0"]').click();
  await page.getByRole("button",{name:"Vérifier ce jeu"}).click();
  const report=page.getByRole("dialog",{name:"Vérifier ce jeu"});
  await expect(report).toContainText("Configuration à corriger");
  await report.getByRole("button",{name:"Options du jeu"}).click();
  await expect(page.getByRole("button",{name:/Affichage au lancement/})).toHaveAttribute("aria-pressed","true");
  await page.getByRole("button",{name:/Cœur RetroArch du jeu/}).click();
  await page.getByRole("button",{name:/Manette pour ce jeu/}).click();
  await page.getByRole("button",{name:"Xbox virtuelle",exact:true}).click();
  await page.getByRole("button",{name:"A Du joueur",exact:true}).click();
  await page.getByRole("button",{name:"B",exact:true}).click();
  await page.getByRole("button",{name:"Revenir aux options"}).click();
  await page.getByRole("button",{name:"Enregistrer",exact:true}).click();
  await page.getByRole("button",{name:"Vérifier ce jeu"}).click();
  await expect(report).toContainText("Vérifications réussies");
  expect(await page.evaluate(()=>(window as any).gameData.games[0].emulation)).toEqual({core:"D:/cores/snes9x_libretro.dll",fullscreen:true});
  expect(await page.evaluate(()=>(window as any).checkArgs.virtualOutput)).toBe(true);
  await page.screenshot({path:info.outputPath("verification-jeu.png")});
  await report.getByRole("button",{name:"Comparer les boutons de J1"}).click();
  await page.evaluate(()=>(window as any).setButton(1,1));
  await expect(page.locator(".routing-preview b").first()).toHaveText("#1");
  await expect(page.locator(".routing-preview b").last()).toHaveText("A");
  expect(await page.evaluate(()=>(window as any).launches.length)).toBe(0);
});
test("YouTube sur TV démarre directement depuis sa tuile de bibliothèque",async({page},info)=>{
  await openConsole(page);
  await page.getByRole("button",{name:"Bibliothèque",exact:true}).click();
  await page.getByRole("button",{name:"Applications",exact:true}).click();
  const tile=page.getByRole("button",{name:"YouTube sur TV",exact:true});
  await tile.click();
  const tv=page.getByRole("dialog",{name:"YouTube sur TV"});
  await tv.getByRole("button",{name:"Choisir VacuumTube.exe"}).click();
  await expect(tv).toContainText("D:/Apps/VacuumTube.exe");
  await page.screenshot({path:info.outputPath("youtube-tv.png")});
  await tv.getByRole("button",{name:"Ouvrir YouTube"}).click();
  expect(await page.evaluate(()=>(window as any).youtubeOpened)).toBe("fullscreen");
  await expect(page.locator("html")).toHaveAttribute("data-external-media","true");
  await page.evaluate(()=>(window as any).closeYoutube());
  await expect(page.locator("html")).not.toHaveAttribute("data-external-media","true");
  await expect(tile).toBeFocused();
  await page.screenshot({path:info.outputPath("youtube-bibliotheque.png")});
  await page.evaluate(()=>(window as any).youtubeOpened=null);
  await tile.click();
  await expect.poll(()=>page.evaluate(()=>(window as any).youtubeOpened)).toBe("fullscreen");
  await expect(tv).toHaveCount(0);
});

test("choix clavier, rappel, reprise et fermeture de la session émulée", async ({page},info)=>{
  await page.setViewportSize({width:1280,height:720});
  await openConsole(page,"melonds");
  await page.locator(".explore-link").click();
  await page.locator('[data-nav-id="portal-awards"]').click();
  await page.locator('[data-nav-id="award-Premier pas"]').click();
  await page.getByRole("button",{name:"Suivre sur mon profil"}).click();
  await page.getByRole("button",{name:"Bibliothèque",exact:true}).click();
  await page.locator('[data-nav-id="library-demo-0"]').click();
  const play=page.getByRole("button",{name:"Jouer",exact:true});
  await play.click();
  const chooser=page.getByRole("dialog",{name:"Choisir le périphérique"});
  await expect(chooser.getByRole("button",{name:/DualSense.*J1/})).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(chooser).toHaveCount(0);
  expect(await page.evaluate(()=>(window as any).launches)).toEqual([]);
  await play.click();
  await chooser.getByRole("button",{name:"Clavier et souris"}).focus();
  await page.screenshot({animations:"disabled",path:info.outputPath("choix-peripherique.png")});
  await page.keyboard.press("Enter");
  await page.getByRole("button",{name:"Lancer le jeu",exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>(window as any).launches)).toEqual([{id:"demo-0",keyboard:true,emulatorLayout:{system:"ds",buttons:{}}}]);
  await page.evaluate(()=>(window as any).confirmLaunch());
  await expect(page.locator("html")).toHaveAttribute("data-gaming","true");
  const recall=()=>page.evaluate(()=>(window as any).emit("session-menu","demo-0"));
  await recall();
  const menu=page.getByRole("dialog",{name:"Jeu en cours"});
  const resume=menu.getByRole("button",{name:"Reprendre le jeu"});
  await expect(resume).toBeFocused();
  await page.screenshot({animations:"disabled",path:info.outputPath("rappel-session.png")});
  await page.keyboard.press("Enter");
  await expect(menu).toHaveCount(0);
  expect(await page.evaluate(()=>(window as any).sessionCommand)).toBe("resume_session");
  await recall();
  await page.keyboard.press("ArrowDown");
  await expect(menu.locator(".toolbar-x :focus")).toHaveCount(1);
  await page.keyboard.press("ArrowDown");
  await expect(menu.getByRole("button",{name:"Fermer le jeu"})).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(menu).toHaveCount(0);
  await expect(page.locator("html")).toHaveAttribute("data-gaming","false");
  await expect(page.locator('[data-nav-id="library-demo-0"]')).toBeFocused();
  const saved = await page.evaluate(()=>JSON.parse(localStorage.getItem("xeeron.system.v2")!));
  const book = saved.books["p-slyker"];
  expect(book.history).toMatchObject([{id:"demo-0",seconds:12}]);
  expect(book.unlocked["Premier pas"]).toBe(book.history[0].end);
  expect(book.tracked).toBe("");
  await expect(page.locator(".game-transition.return")).toContainText("Premier pas · 100 %");
  await expect(page.locator(".pulse-toast.award .award-medal")).toBeVisible();
  expect(saved.news.some((item:{type:string})=>item.type==="battery")).toBe(true);
  await expect(page.locator(".pads-indicator")).toContainText("12%");
});

test("la manette de J2 choisie seule occupe le premier port sans envoyer J1 au jeu",async({page})=>{
  await openConsole(page,true);
  await page.evaluate(()=>{
    const w=window as any;
    w.extraNative=[{id:23,name:"Xbox",is_connected:true,vendor:0x045e,product:0x02ea}];
    w.join("Xbox (Vendor: 045e Product: 02ea)");
  });
  await page.getByRole("dialog",{name:/Joueur 2/}).getByRole("button",{name:/Léa/}).click();
  await page.getByRole("button",{name:"Bibliothèque",exact:true}).click();
  await page.locator('[data-nav-id="library-demo-0"]').click();
  await page.getByRole("button",{name:"Options du jeu"}).click();
  await page.getByRole("button",{name:/Manette pour ce jeu/}).click();
  await page.getByRole("button",{name:"Xbox virtuelle",exact:true}).click();
  await page.getByRole("button",{name:"Revenir aux options"}).click();
  await page.getByRole("button",{name:"Enregistrer",exact:true}).click();
  await page.getByRole("button",{name:"Jouer",exact:true}).click();
  const chooser=page.getByRole("dialog",{name:"Choisir le périphérique"});
  await expect(chooser.getByRole("button",{name:"Tous les joueurs"})).toBeVisible();
  await chooser.getByRole("button",{name:/Xbox.*J2/}).click();
  await page.getByRole("button",{name:"Lancer le jeu",exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>(window as any).launches[0]?.outputs.map((r:any)=>[r.player,r.source]))).toEqual([[1,23]]);
  await page.evaluate(()=>(window as any).confirmLaunch());
});

test("les commandes Wii du périphérique sont enregistrées et une fermeture bloquée reste récupérable",async({page},info)=>{
  await page.setViewportSize({width:1280,height:640});
  await openConsole(page,"wii");
  await page.getByRole("button",{name:"Bibliothèque",exact:true}).click();
  await page.locator('[data-nav-id="library-demo-0"]').click();
  await page.getByRole("button",{name:"Jouer",exact:true}).click();
  await page.getByRole("button",{name:"Clavier et souris",exact:true}).click();
  await page.getByRole("button",{name:"Boutons · A · Clic gauche",exact:true}).click();
  await page.getByRole("button",{name:"Z",exact:true}).click();
  await expect(page.getByRole("button",{name:"Boutons · A · Z",exact:true})).toBeVisible();
  await page.screenshot({path:info.outputPath("commandes-wii.png"),animations:"disabled"});
  await page.getByRole("button",{name:"Lancer le jeu",exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>(window as any).launches[0]?.emulatorLayout)).toEqual({system:"wii",buttons:{"Buttons/A":"Z"}});
  expect(await page.evaluate(()=>(window as any).gameData.games[0].emulator_layouts["dolphin-keyboard"].buttons)).toEqual({"Buttons/A":"Z"});
  await page.evaluate(()=>(window as any).confirmLaunch());
  await expect(page.locator("html")).toHaveAttribute("data-gaming","true");
  await page.evaluate(()=>{const w=window as any;w.emit("system-resumed",null);w.emit("session-menu","demo-0")});
  await page.getByRole("button",{name:"Fermer le jeu",exact:true}).click();
  await expect(page.getByRole("status").filter({hasText:"Dolphin termine"})).toBeVisible();
  await page.getByRole("button",{name:"Forcer l’arrêt de Dolphin"}).click({timeout:15000});
  await page.getByRole("button",{name:"Annuler",exact:true}).click();
  expect(await page.evaluate(()=>(window as any).forcePid)).toBeUndefined();
  await page.getByRole("button",{name:"Forcer l’arrêt de Dolphin"}).click();
  await page.getByRole("button",{name:"Confirmer l’arrêt forcé"}).click();
  await expect(page.locator("html")).toHaveAttribute("data-gaming","false");
  expect(await page.evaluate(()=>(window as any).forcePid)).toBe(147);
});

test("une disposition PlayStation Wii se modifie sans lancer le jeu et la reprise ignore le bouton maintenu",async({page},info)=>{
  await openConsole(page,"wii");
  await page.getByRole("button",{name:"Bibliothèque",exact:true}).click();
  await page.locator('[data-nav-id="library-demo-0"]').click();
  await page.getByRole("button",{name:"Jouer",exact:true}).click();
  const pad=page.getByRole("button",{name:/DualSense.*J1/});
  await pad.click();
  await page.getByRole("button",{name:"Boutons · A · Croix",exact:true}).click();
  await page.getByRole("button",{name:"Carré",exact:true}).click();
  await page.getByRole("button",{name:"Enregistrer",exact:true}).click();
  expect(await page.evaluate(()=>(window as any).launches)).toEqual([]);
  await pad.click();
  const row=page.getByRole("button",{name:"Boutons · A · Carré",exact:true});
  await row.focus();
  await page.evaluate(()=>{const w=window as any;w.setButton(0,1);w.emit("system-resumed",null)});
  await page.waitForTimeout(350);
  await expect(page.getByRole("dialog",{name:"Commandes du jeu"})).toBeVisible();
  await expect(row).toBeFocused();
  await page.evaluate(()=>(window as any).setButton(0,0));
  await page.screenshot({path:info.outputPath("commandes-playstation-wii.png"),animations:"disabled"});
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog",{name:"Choisir une entrée"})).toBeVisible();
});

test("le rappel conserve les sièges virtuels et guide la reconnexion en jeu",async({page},info)=>{
  await openConsole(page,"wii");
  await page.evaluate(()=>{
    const w=window as any;
    const ipc=w.__TAURI_INTERNALS__,call=ipc.invoke;
    w.seats=[{player:1,connected:false},{player:2,connected:true}];
    ipc.invoke=(cmd:string,args:any)=>cmd==="get_session_seats"?Promise.resolve(w.seats):call(cmd,args);
    w.running=["demo-0"];
    w.emit("session-menu","demo-0");
  });
  const menu=page.getByRole("dialog",{name:"Jeu en cours"});
  await expect(menu).toContainText("Partager / Vue + ↑");
  await page.screenshot({path:info.outputPath("reconnexion-en-jeu.png")});
  await page.evaluate(()=>(window as any).seats[0].connected=true);
  await expect(menu.getByText("Connectée",{exact:true})).toHaveCount(2);
  await menu.getByRole("button",{name:"Reprendre le jeu"}).click();
  expect(await page.evaluate(()=>(window as any).sessionCommand)).toBe("resume_session");
});

test("une entrée directe garde son identité quand une autre DualSense apparaît", async ({page}) => {
  await openConsole(page, "wii");
  await page.evaluate(() => {
    const w=window as any;
    w.hidDevices=[{path:"hid-a",name:"DualSense",vendor:0x054c,product:0x0ce6,transport:"usb",led:false,rumble:false}];
    window.dispatchEvent(new Event("focus"));
  });
  await page.getByRole("button",{name:"Bibliothèque",exact:true}).click();
  await page.locator('[data-nav-id="library-demo-0"]').click();
  await page.getByRole("button",{name:"Jouer",exact:true}).click();
  await page.getByRole("button",{name:/DualSense.*J1/}).click();
  await page.getByRole("button",{name:"Lancer le jeu",exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>(window as any).launches[0]?.directPads)).toEqual([[1,"hid-a"]]);
  await page.evaluate(()=>(window as any).confirmLaunch());
  await expect(page.locator("html")).toHaveAttribute("data-gaming","true");
  await page.evaluate(()=>(window as any).emit("session-menu","demo-0"));
  const menu=page.getByRole("dialog",{name:"Jeu en cours"});
  await expect(menu).toContainText("Détectée par Windows");
  await page.evaluate(()=>{
    const w=window as any;
    w.hidDevices=[{...w.hidDevices[0],path:"hid-b"}];
    window.dispatchEvent(new Event("focus"));
  });
  await expect(menu).toContainText("En entrée directe, le jeu gère la reconnexion.");
});

test("les quatre services TV se lancent, proposent leur installation et rendent la manette",async({page},info)=>{
  await openConsole(page);
  await page.getByRole("button",{name:"Bibliothèque",exact:true}).click();
  await page.getByRole("button",{name:"Applications",exact:true}).click();
  await expect(page.locator(".library-grid > button")).toHaveCount(5);
  await page.getByRole("button",{name:"Twitch",exact:true}).focus();
  await page.screenshot({path:info.outputPath("applications-streaming.png"),animations:"disabled"});
  for(const [id,title] of [["twitch","Twitch"],["netflix","Netflix"],["disney","Disney+"],["prime","Prime Video"]]){
    const tile=page.getByRole("button",{name:title,exact:true});
    await tile.click();
    const modal=page.getByRole("dialog",{name:title,exact:true});
    await modal.getByRole("button",{name:id==="twitch"?"Télécharger Kodi":"Ouvrir le Microsoft Store"}).click();
    expect(await page.evaluate(()=>(window as any).storeFor)).toBe(id);
    await page.evaluate(id=>{(window as any).available=[id];},id);
    await modal.getByRole("button",{name:"Réessayer"}).click();
    await expect(page.locator("html")).toHaveAttribute("data-external-media","true");
    await expect(page.getByRole("button",{name:"YouTube sur TV"})).toBeDisabled();
    await page.evaluate(()=>(window as any).closeStream());
    await expect(tile).toBeFocused();
    expect(await page.evaluate(()=>(window as any).streamCalls.at(-1))).toEqual({service:id,setup:false});
  }
  await page.getByRole("button",{name:/Rechercher un jeu/}).click();
  await page.keyboard.type("disney");
  await page.keyboard.press("Enter");
  await expect(page.locator(".library-grid > button")).toHaveCount(1);
  await expect(page.getByRole("button",{name:"Disney+",exact:true})).toBeVisible();
});
test("une erreur de Twitch donne accès à la configuration de Kodi",async({page})=>{
  await openConsole(page);
  await page.getByRole("button",{name:"Bibliothèque",exact:true}).click();
  await page.evaluate(()=>(window as any).streamError="Activez l’extension vidéo Twitch dans Kodi.");
  await page.getByRole("button",{name:"Twitch",exact:true}).click();
  const dialog=page.getByRole("dialog",{name:"Twitch"});
  await expect(dialog.getByRole("alert")).toContainText("Activez l’extension");
  await page.evaluate(()=>(window as any).streamError=null);
  await dialog.getByRole("button",{name:"Configurer Kodi"}).click();
  await expect(page.locator("html")).toHaveAttribute("data-external-media","true");
  expect(await page.evaluate(()=>(window as any).streamCalls.at(-1))).toEqual({service:"twitch",setup:true});
  await page.evaluate(()=>(window as any).closeStream());
  await expect(page.getByRole("button",{name:"Twitch",exact:true})).toBeFocused();
});

test("Netflix propose une fiche web si le Store refuse le lien et une fenêtre dédiée si nécessaire",async({page},info)=>{
  await openConsole(page);
  await page.getByRole("button",{name:"Bibliothèque",exact:true}).click();
  await page.getByRole("button",{name:"Applications",exact:true}).click();
  const tile=page.getByRole("button",{name:"Netflix",exact:true});
  await tile.click();
  const dialog=page.getByRole("dialog",{name:"Netflix"});
  await page.evaluate(()=>(window as any).noStore=true);
  await dialog.getByRole("button",{name:"Ouvrir le Microsoft Store"}).click();
  await expect(dialog.getByRole("alert")).toContainText("31");
  await dialog.getByRole("button",{name:"Voir la fiche Microsoft en ligne"}).click();
  expect(await page.evaluate(()=>(window as any).storeWebsite)).toBe(true);
  await page.evaluate(()=>(window as any).streamError="La fenêtre de streaming n’a pas été reconnue par Windows.");
  await dialog.getByRole("button",{name:"Réessayer"}).click();
  await expect(dialog.getByRole("alert")).toContainText("reconnue");
  const alternate=dialog.getByRole("button",{name:/fenêtre Edge dédiée/});
  await alternate.focus();
  await page.screenshot({path:info.outputPath("netflix-commandes.png"),animations:"disabled"});
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-external-media","true");
  expect(await page.evaluate(()=>(window as any).streamCalls.at(-1))).toEqual({service:"netflix",setup:false,dedicated:true});
  await page.evaluate(()=>(window as any).closeStream());await expect(tile).toBeFocused();
});
test("le mouvement accompagne le focus et respecte les préférences",async({page})=>{
  await openConsole(page);
  await page.getByRole("button",{name:"Bibliothèque",exact:true}).click();
  await page.getByRole("button",{name:"Applications",exact:true}).click();
  const twitch=page.getByRole("button",{name:"Twitch",exact:true});
  await twitch.focus();
  const meter=twitch.locator(".live-wave b").first();
  await expect(meter).toHaveCSS("animation-name","bar-meter");
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(meter).toHaveCSS("animation-name","none");
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.evaluate(()=>document.documentElement.dataset.effects="off");
  await expect(meter).toHaveCSS("animation-name","none");
  await expect(twitch).toBeFocused();
});

test("F2 ouvre les commandes de Netflix même si le client est installé",async({page})=>{
  await openConsole(page);
  await page.getByRole("button",{name:"Bibliothèque",exact:true}).click();
  const tile=page.getByRole("button",{name:"Netflix",exact:true});await tile.focus();await page.keyboard.press("F2");
  const modal=page.getByRole("dialog",{name:"Netflix",exact:true});
  await expect(modal.getByRole("button",{name:"Ouvrir l’application",exact:true})).toBeVisible();
  await expect(modal.getByRole("button",{name:/fenêtre Edge dédiée/})).toBeVisible();
  await page.keyboard.press("Escape");await expect(tile).toBeFocused();
});

test('Outils Windows du menu en jeu et du centre système',async({page})=>{
 await openConsole(page)
 await page.evaluate(()=>{
  const w=window as any,ipc=w.__TAURI_INTERNALS__,call=ipc.invoke
  w.operations=[]
  ipc.invoke=async(cmd:string,args:any)=>{
   if(cmd==='system_metrics')return {idle:40,total:100,memory:52}
   if(cmd==='system_key'||cmd==='session_home'||cmd==='set_windows_startup'||cmd==='set_start_fullscreen'){w.operations.push([cmd,args]);return}
   if(cmd==='desktop_options')return {startup:false,windows:true}
   if(cmd==='save_copies')return [{name:'Avant une partie',path:'D:/Saves'}]
   if(cmd==='update_center')return {version:2,current:2}
   if(cmd==='detect_titles')return [{name:'Galaxie',path:'D:/Galaxie.exe',source:'Epic'}]
   if(cmd==='storage_report')return {disks:[{name:'D',free:2147483648,size:8589934592},{name:'C:',free:1073741824,size:4294967296}],games:[{id:'demo-0',bytes:536870912,path:'D:/Exemple',scope:'Dossier du programme'},{id:'demo-1',bytes:1073741824,path:'C:\\Jeux',scope:'Dossier du programme'}]}
   return call(cmd,args)
  }
  w.emit("session-menu","demo-0")
 })
 const modal=page.getByRole("dialog",{name:"Jeu en cours"})
 await expect(modal).toContainText('RAM 52 %')
 await modal.getByRole('button',{name:'Volume +',exact:true}).click()
 await modal.getByRole('button',{name:'Accueil',exact:true}).click()
 await expect(page.getByRole('button',{name:'Menu du jeu'})).toBeVisible()
 await page.evaluate(()=>(window as any).emit("session-menu",null))
 await page.locator('.explore-link').click()
 await page.locator('[data-nav-id="portal-system"]').click()
 await page.getByRole('button',{name:/Mode salon/}).click()
 await expect(page.getByRole('button',{name:/Mode salon/})).toContainText('Activé')
 await page.getByRole('button',{name:/Centre de mises à jour/}).click()
 await expect(page.locator('.atlas')).toContainText('À jour')
 await expect(page.locator('.atlas')).toContainText('D:/Saves')
 await expect(page.locator('.atlas')).toContainText('Galaxie')
 await page.keyboard.press("Escape")
 await page.locator('[data-nav-id="portal-storage"]').click()
 await expect(page.locator('.atlas')).toContainText('2.0 Go libres')
 await expect(page.locator('.atlas')).toContainText('512.0 Mo')
 const installed=page.locator('.storage-list .hub-game')
 await expect(installed.first()).toContainText('Forza Horizon')
 await page.locator('[data-nav-id="drive-D"]').click()
 await expect(installed.first()).toContainText('Halo Infinite')
 await expect(page.locator('[data-nav-id="disk-game-demo-1"]')).toHaveCount(0)
 await page.locator('[data-nav-id="drive-C:"]').click()
 await expect(installed.first()).toContainText('Forza Horizon')
 await page.locator('.storage-list').getByRole('button',{name:'Nom',exact:true}).click()
 await expect(installed.first()).toContainText('Cyberpunk')
 await page.getByRole('button',{name:'Tous les disques'}).click()
 await expect(installed).toHaveCount(8)
 const operations=await page.evaluate(()=>(window as any).operations)
 expect(operations[0]).toEqual(['system_key',{key:'up',id:'demo-0'}])
 expect(operations.map((v:any)=>v[0])).toEqual(['system_key','session_home','set_start_fullscreen','set_windows_startup'])
})

test("Guide, accueil, reprise à la manette et accès Steam unique", async ({page}) => {
  await openConsole(page);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused();
  await page.evaluate(() => {
    const w=window as any, ipc=w.__TAURI_INTERNALS__, call=ipc.invoke;
    ipc.invoke=async(cmd:string,args:any) => {
      if(cmd==="detect_titles") return [{name:"Exemple Steam",source:"Steam",path:"steam://rungameid/748"}];
      if(cmd==="scan_steam") return [{name:"Exemple Steam",path:"steam://rungameid/748"}];
      if(cmd==="save_copies") return [];
      return call(cmd,args);
    };
    w.emit("console-guide");
    w.emit("console-guide");
  });
  const quick=page.getByRole("dialog",{name:"Menu rapide"});
  await expect(quick).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(quick).toHaveCount(0);
  await page.locator('.explore-link').click();
  await page.locator('[data-nav-id="portal-system"]').click();
  await expect(page.locator('.atlas')).not.toContainText('Exemple Steam');
  await page.getByRole('button',{name:/Jeux Steam installés/}).click();
  await expect(page.getByRole('heading',{name:'Jeux Steam installés'})).toBeVisible();
  await expect(page.getByText('Exemple Steam').first()).toBeVisible();
  await page.evaluate(() => {
    const w=window as any;
    w.running=['demo-0'];
    w.emit("session-menu","demo-0");
  });
  const menu=page.getByRole("dialog",{name:"Jeu en cours"});
  await expect(menu.getByRole("button",{name:"Reprendre le jeu"})).toBeFocused();
  await menu.getByRole('button',{name:'Accueil',exact:true}).click();
  await expect(page.locator('.resume-x').getByText("Retourner au jeu")).toBeVisible();
  await page.keyboard.press("F1");
  await expect(quick.getByRole("button",{name:"Retourner au jeu"})).toBeFocused();
  await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => (window as any).sessionCommand)).toBe("resume_session");
  await expect(quick).toHaveCount(0);
});
