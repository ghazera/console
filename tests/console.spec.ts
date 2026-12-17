import { choose } from "./settings-helpers";
import { test, expect, type Page } from "@playwright/test";

async function enter(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /Slyker/ }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}
async function bootGamepad(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as {
      testPad: {
        connected: boolean;
        buttons: { pressed: boolean; value: number; touched: boolean }[];
        axes: number[];
        index: number;
        id: string;
        mapping: string;
        timestamp: number;
      };
    };
    w.testPad = {
      connected: true,
      index: 0,
      id: "Xbox Series Controller",
      mapping: "standard",
      timestamp: 0,
      buttons: Array.from({ length: 17 }, () => ({
        pressed: false,
        value: 0,
        touched: false,
      })),
      axes: [0, 0, 0, 0],
    };
    Object.defineProperty(navigator, "getGamepads", {
      value: () => (w.testPad.connected ? [w.testPad] : []),
    });
  });
}
async function button(page: Page, index: number, hold = 0) {
  if (!hold) {
    // Exactly one input sample, even when software rendering exceeds the
    // direction repeat delay between animation frames.
    return page.evaluate(async (i) => {
      const buttons = (window as any).testPad.buttons;
      await new Promise(requestAnimationFrame);
      buttons[i] = { pressed: true, touched: true, value: 1 };
      await new Promise(requestAnimationFrame);
      buttons[i] = { pressed: false, touched: false, value: 0 };
      await new Promise(requestAnimationFrame);
    }, index);
  }
  await page.evaluate(async (i) => {
    const p = (window as any).testPad;
    p.buttons[i] = { pressed: true, touched: true, value: 1 };
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
  }, index);
  if (hold) await page.waitForTimeout(hold);
  await page.evaluate(async (i) => {
    (window as any).testPad.buttons[i] = {
      pressed: false,
      touched: false,
      value: 0,
    };
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
  }, index);
}

test("library → options → edit → cancel/restore → persist, plus truthful web launch", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await enter(page);
  await page.getByRole("button", { name: "Bibliothèque", exact: true }).click();
  await expect(page.locator(".library-grid .card-slot")).toHaveCount(8);
  await page
    .getByRole("button", { name: "Ouvrir Halo Infinite", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Options du jeu", exact: true })
    .click();
  const options = page.getByRole("dialog", {
    name: "Options du jeu",
    exact: true,
  });
  await expect(page.locator('[data-focus-scope^="detail-"]')).toHaveAttribute(
    "inert",
    "",
  );
  await options.getByRole("button", { name: /Titre affiché/ }).click();
  // Replace physical text using backspace then type: shortcuts H, Q, E remain ordinary text.
  for (let i = 0; i < "Halo Infinite".length; i++)
    await page.keyboard.press("Backspace");
  await page.keyboard.type("HQE aventure");
  await page.keyboard.press("Enter");
  await expect(
    options.getByRole("button", { name: /Titre affiché/ }),
  ).toContainText("HQE aventure");
  await options
    .getByRole("button", { name: "Enregistrer", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "HQE aventure" }),
  ).toBeVisible();
  await expect(page.locator('[data-nav-id="game-options"]')).toBeFocused();
  await page.getByRole("button", { name: "Jouer", exact: true }).click();
  await expect(page.getByRole("status")).toContainText(
    "disponible dans l’application PC",
  );
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Ouvrir HQE aventure" }),
  ).toBeFocused();
  await page.reload();
  await expect(page.locator(".boot-origin")).toHaveCount(0,{timeout:12000});
  await expect(
    page.getByRole("heading", { name: "Halo Infinite" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Bibliothèque", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Ouvrir HQE aventure" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("controller only: profiles, shelf, tabs, grid, game options and quick guide", async ({
  page,
}) => {
  await bootGamepad(page);
  await page.goto("/");
  await expect(page.locator(".profile-card").first()).toBeFocused({timeout:12000});
  await button(page, 0, 500); // held confirmation must not reopen or activate a game after the modal closes
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator('[data-nav-id="favorites-demo-0"]')).toBeFocused();
  await button(page, 15);
  await expect(page.locator('[data-nav-id="favorites-demo-2"]')).toBeFocused();
  await button(page, 5);
  await expect(page.locator('[data-focus-scope="library"]')).toBeVisible();
  // Head controls precede the grid; use focus movement until the grid is reached.
  for (
    let i = 0;
    i < 5 && !(await page.locator(".library-grid .card-slot:focus").count());
    i++
  )
    await button(page, 13);
  await expect(page.locator(".library-grid .card-slot:focus")).toHaveCount(1);
  await button(page, 0);
  await expect(page.locator(".detail-title")).toBeVisible();
  await button(page, 3);
  await expect(
    page.getByRole("dialog", { name: "Options du jeu" }),
  ).toBeVisible();
  const before = await page.locator(".modal-panel :focus").textContent();
  await button(page, 13);
  expect(await page.locator(".modal-panel :focus").textContent()).not.toEqual(
    before,
  );
  await button(page, 1);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await button(page, 9);
  await expect(page.locator(".quick-modal")).toBeVisible();
  await button(page, 1);
  await expect(page.locator(".quick-modal")).toHaveCount(0);
  await page.evaluate(() => {
    (window as any).testPad.connected = false;
  });
  await expect(page.locator(".pads-indicator")).not.toHaveClass(/on/);
  await page.evaluate(() => {
    (window as any).testPad.connected = true;
    (window as any).testPad.id = "Sony DualSense Wireless Controller";
  });
  await page.getByRole("dialog",{name:/Joueur 1/}).getByRole("button",{name:/Slyker/}).click();
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  await page
    .getByRole("button", { name: "Manettes & navigation", exact: true })
    .click();
  await choose(page,/Contrôle des menus/,/Sony DualSense/);
  await button(page, 1);
  await expect(page.locator(".glyph.a").first()).toHaveAttribute(
    "aria-label",
    "Croix",
  );
});

test("search, empty filters, profile creation through virtual keyboard and local preferences", async ({
  page,
}) => {
  await enter(page);
  await page.getByRole("button", { name: "Bibliothèque", exact: true }).click();
  await page.getByRole("button", { name: /Rechercher un jeu/ }).click();
  await page.keyboard.type("introuvable");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Aucun jeu ne correspond." }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Rechercher un jeu/ }).click();
  // Empty submission is intentional and clears a search.
  for (let i = 0; i < 11; i++) await page.keyboard.press("Backspace");
  await page.getByRole("button", { name: "Valider", exact: true }).click();
  await expect(page.locator(".library-grid .card-slot")).toHaveCount(8);
  await page.getByRole("button", { name: "Changer de profil" }).click();
  await page.getByRole("button", { name: /Nouveau profil/ }).click();
  await page.getByRole("button", { name: "Couleur 3", exact: true }).click();
  await page.getByRole("button", { name: "Continuer →" }).click();
  await page.getByRole("button", { name: "a", exact: true }).click();
  await page.getByRole("button", { name: "z", exact: true }).click();
  await page.getByRole("button", { name: "Valider", exact: true }).click();
  await expect(page.locator(".topbar-profile")).toContainText("az");
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  await page
    .getByRole("button", { name: "Interface & son", exact: true })
    .click();
  await choose(page, /Réduire les mouvements/, "Oui");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
  await expect(page.locator(".topbar-profile")).toContainText("az");
});

test("analog deadzone, controlled repeat, focus trap and cancellation", async ({
  page,
}) => {
  await bootGamepad(page);
  await enter(page);
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused();
  const original = await page.locator(":focus").getAttribute("data-nav-id");
  await page.evaluate(() => {
    (window as any).testPad.axes[0] = 0.2;
  });
  await page.waitForTimeout(450);
  expect(await page.locator(":focus").getAttribute("data-nav-id")).toBe(
    original,
  );
  const timings = await page.evaluate(
    () =>
      new Promise<number[]>((resolve) => {
        const started = performance.now(),
          samples: number[] = [];
        const moved = (event: FocusEvent) => {
          const id = (event.target as HTMLElement).dataset.navId;
          if (id === "recent-demo-1" || id === "recent-demo-2")
            samples.push(performance.now() - started);
          if (id === "recent-demo-2") {
            (window as any).testPad.axes[0] = 0;
            document.removeEventListener("focusin", moved);
            resolve(samples);
          }
        };
        document.addEventListener("focusin", moved);
        (window as any).testPad.axes[0] = 1;
      }),
  );
  expect(timings[0]).toBeLessThan(180);
  expect(timings[1] - timings[0]).toBeGreaterThanOrEqual(330);
  await expect(page.locator('[data-nav-id="recent-demo-2"]')).toBeFocused();
  await page.keyboard.press("h");
  await expect(page.locator(".quick-modal")).toBeVisible();
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press("Tab");
    await expect(page.locator(".quick-modal :focus")).toHaveCount(1);
  }
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-nav-id="recent-demo-2"]')).toBeFocused();
});

for (const [width, height] of [
  [1920, 1080],
  [2560, 1440],
  [3840, 2160],
  [900, 700],
  [390, 844],
]) {
  test(`layout and broken image fallback at ${width}×${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.route("https://cdn.cloudflare.steamstatic.com/**", (route) =>
      route.abort(),
    );
    await enter(page);
    await expect(page.locator(".hero-portrait .cover-fallback")).toBeVisible();
    await page
      .getByRole("button", { name: "Bibliothèque", exact: true })
      .click();
    await expect(page.locator(".library-grid .card-slot")).toHaveCount(8);
    const overflowing = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    );
    expect(overflowing).toBe(false);
    const searchHeight = await page
      .locator(".library-search")
      .evaluate((el) => el.getBoundingClientRect().height);
    expect(searchHeight).toBeLessThan(height * 0.2);
    await page.screenshot({ path: `test-results/library-${width}.png` });
  });
}

test("native IPC launch/stop contract and actionable failure without replacing data", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const w = window as any;
    const game = {
      id: "native-game",
      title: "Jeu local",
      path: "C:\\Games\\local.exe",
      kind: "native",
      emulator: null,
      cover: null,
      hero: null,
      trailer: null,
      description: "Un jeu existant.",
      genres: [],
      rating: null,
      players: 1,
      favorite: false,
      playtime_secs: 0,
      last_played: null,
      added_at: 1,
    };
    const library = {
      games: [game],
      emulators: [],
      profiles: [{ id: "player", name: "Joueur", avatar: 0, created_at: 1 }],
      last_profile_id: "player",
      settings: { rawg_api_key: null, sound_enabled: false },
    };
    let running: string[] = [];
    w.ipcCalls = [];
    w.launchShouldFail = false;
    localStorage.setItem("homeconsole.preferences.v1", JSON.stringify({
      musicEnabled: true, musicFade: 0.5, musicGap: 0, rememberProfile: true,
    }));
    w.__TAURI_INTERNALS__ = {
      transformCallback: () => 1,
      invoke: async (command: string, args: any) => {
        w.ipcCalls.push({ command, args });
        if (command === "get_library") return structuredClone(library);
        if (command === "get_running") return [...running];
        if (command === "launch_game") {
          if (w.launchShouldFail) throw new Error("invalid executable path");
          await new Promise<void>(resolve => { w.finishStartup = resolve; });
          running = [args.id];
          return;
        }
        if (command === "stop_game") {
          running = [];
          return true;
        }
        if (command === "plugin:event|listen") return 1;
        if (command === "plugin:event|unlisten") return;
        throw new Error(`Unexpected command: ${command}`);
      },
    };
    w.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener: () => {} };
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Ouvrir Jeu local", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Jouer", exact: true }).click();
  await page.getByRole("button",{name:"Clavier et souris"}).click();
  const music = page.locator("audio[data-homeconsole-music]");
  await expect(music).toHaveAttribute("data-state", "playing", {timeout: 10000});
  await page.getByRole("button",{name:"Lancer le jeu",exact:true}).click();
  // The store is still launching the title and get_running is empty.
  await expect.poll(() => page.evaluate(() => typeof (window as any).finishStartup)).toBe("function");
  await expect.poll(() => music.evaluate((a: HTMLAudioElement) => a.paused && !a.getAttribute("src"))).toBe(true);
  await page.evaluate(() => (window as any).finishStartup());
  await expect(
    page.getByRole("button", { name: "Arrêter", exact: true }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-gaming","true");
  await expect(page.locator(".living-backdrop canvas")).toHaveAttribute("data-motion","paused");
  await expect.poll(()=>page.locator('audio[data-homeconsole-music]').evaluate((a:HTMLAudioElement)=>a.paused && !a.getAttribute('src'))).toBe(true);
  await page.getByRole("button", { name: "Arrêter", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-gaming","false");
  await expect(
    page.getByRole("button", { name: "Jouer", exact: true }),
  ).toBeVisible();
  const calls = await page.evaluate(() =>
    (window as any).ipcCalls.filter((c: any) =>
      ["launch_game", "stop_game"].includes(c.command),
    ),
  );
  expect(calls).toEqual([
    { command: "launch_game", args: { id: "native-game" } },
    { command: "stop_game", args: { id: "native-game" } },
  ]);
  await page.evaluate(() => {
    (window as any).launchShouldFail = true;
  });
  await page.getByRole("button", { name: "Jouer", exact: true }).click();
  await page.getByRole("button",{name:"Clavier et souris"}).click();
  await page.getByRole("button",{name:"Lancer le jeu",exact:true}).click();
  await expect(page.getByRole("status")).toContainText(
    "Vérifiez son chemin et son émulateur",
  );
  await expect(page.getByRole("heading", { name: "Jeu local" })).toBeVisible();
});

test("removal requires confirmation, modal cancel restores focus, and empty library remains usable", async ({
  page,
}) => {
  await enter(page);
  await page.getByRole("button", { name: "Bibliothèque", exact: true }).click();
  await page
    .getByRole("button", { name: "Ouvrir Halo Infinite", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Options du jeu", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Retirer de la bibliothèque", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Conserver le jeu", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", {
      name: "Retirer de la bibliothèque",
      exact: true,
    }),
  ).toBeFocused();
  await page
    .getByRole("button", { name: "Retirer de la bibliothèque", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Retirer le jeu", exact: true })
    .click();
  await expect(page.locator(".library-grid .card-slot")).toHaveCount(7);
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("homeconsole.library.v1")!);
    data.games = [];
    localStorage.setItem("homeconsole.library.v1", JSON.stringify(data));
  });
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Bibliothèque vide" }),
  ).toBeVisible({timeout:12000});
  await page
    .getByRole("button", { name: "Ajouter un jeu", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Ajouter des jeux" }),
  ).toBeVisible();
});

test("custom controller mapping drives actual actions; physical text supports selection and cursor editing", async ({
  page,
}) => {
  await bootGamepad(page);
  await enter(page);
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  await page
    .getByRole("button", { name: "Manettes & navigation", exact: true })
    .click();
  await page.getByRole('button',{name:'Touches',exact:true}).click();
  await choose(page, /^Confirmer /, 'B · 1');
  await expect(page.getByRole('button',{name:/^Confirmer /})).toContainText('B · 1');
  await page
    .getByRole("button", { name: "Changer de profil", exact: true })
    .click();
  await expect(page.locator(".profile-card").first()).toBeFocused({timeout:12000});
  await button(page, 1);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".hints .glyph").first()).toHaveAttribute(
    "aria-label",
    "B",
  );
  await page.getByRole("button", { name: "Bibliothèque", exact: true }).click();
  await page.getByRole("button", { name: /Rechercher un jeu/ }).click();
  await page.keyboard.type("Halo");
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.type("Forza");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.type("!");
  await expect(
    page.getByRole("textbox", { name: "Rechercher un jeu" }),
  ).toHaveValue("Forz!a");
  await page.keyboard.press("Escape");
  await expect(page.locator(".library-grid .card-slot")).toHaveCount(8);
  await expect(
    page.getByRole("button", { name: /Rechercher un jeu/ }),
  ).toBeFocused();
});

test("failed preference persistence is reported and never presented as saved", async ({
  page,
}) => {
  await enter(page);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage unavailable", "QuotaExceededError");
    };
  });
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  await page
    .getByRole("button", { name: "Interface & son", exact: true })
    .click();
  await page.getByRole('button',{name:/Réduire les mouvements/}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Oui',exact:true}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Appliquer',exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('data-motion','system');
  await expect(page.getByRole('status')).toContainText('n’a pas pu être enregistré');
  await page.keyboard.press('Escape');
  await page.getByRole("button", { name: "Bibliothèque", exact: true }).click();
  await expect(page.locator(".library-grid .card-slot")).toHaveCount(8);
});

test("interface audio follows focus and clicks, and respects mute", async ({
  page,
}) => {
  await page.addInitScript(() => {
    (window as any).audioStarts = 0;
    const create = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      const oscillator = create.call(this),
        start = oscillator.start.bind(oscillator);
      oscillator.start = (when?: number) => {
        (window as any).audioStarts++;
        start(when);
      };
      return oscillator;
    };
  });
  await enter(page);
  const count = () =>
    page.evaluate(() => (window as any).audioStarts as number);
  const before = await count();
  await page.getByRole("button", { name: "Bibliothèque", exact: true }).click();
  await expect.poll(count).toBeGreaterThan(before);
  // Separate interactions beyond the 75 ms navigation sound debounce.
  await page.waitForTimeout(100);
  const focusBefore = await count();
  await page.keyboard.press("ArrowDown");
  await expect.poll(count).toBeGreaterThan(focusBefore);
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  await page
    .getByRole("button", { name: "Interface & son", exact: true })
    .click();
  await page.getByRole('button',{name:'Musique & audio',exact:true}).click();
  await choose(page,/Sons d’interface/,'Désactivés');
  await expect(
    page.getByRole("button", { name: /Sons d’interface/ }),
  ).toContainText("Désactivés");
  const muted = await count();
  await page.getByRole("button", { name: "Accueil", exact: true }).click();
  await page.keyboard.press("ArrowRight");
  expect(await count()).toBe(muted);
});
