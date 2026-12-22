import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";

async function padSetup(page: Page, name = "Xbox Series Controller") {
  await page.addInitScript((name) => {
    (window as any).testPad = {
      connected: true,
      id: name,
      index: 0,
      mapping: "standard",
      timestamp: 0,
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({
        pressed: false,
        value: 0,
        touched: false,
      })),
    };
    Object.defineProperty(navigator, "getGamepads", {
      value: () => [(window as any).testPad],
    });
  }, name);
}
async function tap(page: Page, index: number) {
  await page.evaluate(async (index) => {
    (window as any).testPad.buttons[index] = {
      pressed: true,
      value: 1,
      touched: true,
    };
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    (window as any).testPad.buttons[index] = {
      pressed: false,
      value: 0,
      touched: false,
    };
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
  }, index);
}
async function enter(page: Page) {
  await page.goto("/");
  await expect(page.locator(".profile-card").first()).toBeFocused({timeout:12000});
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused();
}
async function tabTo(page: Page, label: string | RegExp) {
  const dialog = page.getByRole("dialog").last();
  const root = (await dialog.count()) ? dialog : page;
  const target = root.getByRole("button", {
    name: label,
    exact: typeof label === "string",
  });
  for (let i = 0; i < 90; i++) {
    if (await target.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error(`Unreachable by Tab: ${label}`);
}

test("keyboard-only: virtual letters use Enter, physical text edits at the caret, and validation restores focus", async ({
  page,
}) => {
  await enter(page);
  await page.keyboard.press("e");
  await expect(page.locator('[data-nav-id="filter-0"]')).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Rechercher un jeu" });
  const input = dialog.getByRole("textbox");
  await expect(
    dialog.getByRole("button", { name: "a", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("a");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("az");
  await tabTo(page, "Maj");
  await page.keyboard.press("Enter");
  await tabTo(page, "A");
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("azA");
  await tabTo(page, "123 / é");
  await page.keyboard.press("Enter");
  await tabTo(page, "1");
  await page.keyboard.press("Enter");
  await tabTo(page, "é");
  await page.keyboard.press("Enter");
  await tabTo(page, "Espace");
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("azA1é ");
  await tabTo(page, "Effacer");
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("azA1é");
  await tabTo(page, "ABC");
  await page.keyboard.press("Enter");
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.type("Halo");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowDown"); // Leave the text field without submitting.
  await tabTo(page, "a");
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("Halao");
  await page.keyboard.press("Backspace");
  await expect(input).toHaveValue("Halo");
  await tabTo(page, "Valider");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator('[data-nav-id="library-search"]')).toBeFocused();
  await expect(page.locator(".library-grid .card-slot")).toHaveCount(1);
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-nav-id="library-search"]')).toBeFocused();
});

for (const name of [
  "Xbox Series Controller",
  "Sony DualSense Wireless Controller",
]) {
  test(`${name}: controller-only startup, virtual keyboard, erase, validate, details, options and return`, async ({
    page,
  }) => {
    await padSetup(page, name);
    await page.goto("/");
    await expect(page.locator(".profile-card").first()).toBeFocused({timeout:12000});
    await tap(page, 0);
    await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused();
    await tap(page, 5); // Library.
    await expect(page.locator('[data-nav-id="filter-0"]')).toBeFocused();
    await tap(page, 13);
    await tap(page, 0);
    const input = page.getByRole("textbox", { name: "Rechercher un jeu" });
    await tap(page, 0);
    await tap(page, 15);
    await tap(page, 0);
    await expect(input).toHaveValue("az");
    await tap(page, 2);
    await expect(input).toHaveValue("a");
    await tap(page, 2);
    await expect(input).toHaveValue("");
    // Bottom row → actions; the selected action must be visible above the viewport edge.
    for (let i = 0; i < 4; i++) await tap(page, 13);
    await tap(page, 15);
    await expect(
      page.getByRole("button", { name: "Valider", exact: true }),
    ).toBeFocused();
    await tap(page, 0);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator('[data-nav-id="library-search"]')).toBeFocused();
    await tap(page, 13);
    await tap(page, 0);
    await expect(page.locator(".detail-title")).toBeVisible();
    await tap(page, 3);
    await expect(
      page.getByRole("dialog", { name: "Options du jeu" }),
    ).toBeVisible();
    await tap(page, 1);
    await tap(page, 1);
    await expect(page.locator(".library-grid .card-slot:focus")).toHaveCount(1);
    await tap(page, 9);
    await expect(
      page.getByRole("dialog", { name: "Menu rapide" }),
    ).toBeVisible();
    await tap(page, 1);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
}

test("all settings, emulator fields, profile creation and cancellation are usable without a mouse", async ({
  page,
}) => {
  test.setTimeout(60000);
  await enter(page);
  for (let i=0; i<3; i++) await page.keyboard.press("q"); // Profil, Explorer, Réglages
  for (const section of [
    "Votre espace",
    "Interface & son",
    "Manettes & navigation",
    "Émulateurs",
    "Métadonnées",
    "À propos",
  ]) {
    await tabTo(page, section);
    await page.keyboard.press("Enter");
    await expect(page.locator(".settings-section-heading > h2")).toHaveText(section);
  }
  await tabTo(page, "Émulateurs");
  await page.keyboard.press("Enter");
  await tabTo(page, /Dolphin À configurer/);
  await page.keyboard.press("Enter");
  await tabTo(page, /Chemin de l’exécutable/);
  await page.keyboard.press("Enter");
  await page.keyboard.type("C:\\Emulateurs\\Dolphin.exe");
  await page.keyboard.press("Enter");
  await tabTo(page, "Annuler");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await tabTo(page, "Manettes & navigation");
  await page.keyboard.press("Enter");
  await tabTo(page, "Réattribuer les joueurs");
  await page.keyboard.press("Enter");
  await tabTo(page, "Associer J1");
  await page.keyboard.press("Enter");
  await tabTo(page, "Annuler l’association");
  await page.keyboard.press("Enter");
  await tabTo(page, "Métadonnées");
  await page.keyboard.press("Enter");
  await tabTo(page, /Clé RAWG/);
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.keyboard.press("h");
  await tabTo(page, "Changer de profil");
  await page.keyboard.press("Enter");
  await tabTo(page, "Nouveau profil");
  await page.keyboard.press("Enter");
  await tabTo(page, "Couleur 3");
  await page.keyboard.press("Enter");
  await tabTo(page, "Continuer →");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter"); // Virtual 'a'.
  await tabTo(page, "Valider");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".topbar-profile")).toContainText("a");
  await page.keyboard.press("e");
  await page.keyboard.press("e");
  await expect(
    page.getByRole("heading", { name: "Ajouter des jeux" }),
  ).toBeVisible();
  await tabTo(page, "Parcourir un dossier");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("application PC");
  await page.keyboard.press("Escape");
  await expect(page.locator(".home-title")).toBeVisible();
});

test("boot completes without skipping, replay follows sound settings, and suspended audio never starts late", async ({
  page,
}) => {
  test.setTimeout(65000);
  await page.addInitScript(() => {
    (window as any).audioStarts = 0;
    document.addEventListener('playing', event => {
      const el = event.target;
      if(el instanceof HTMLMediaElement && el.closest('.boot-cinematic') && !el.muted && el.volume>0)
        (window as any).audioStarts++;
    },true);
  });
  await page.goto("/");
  await expect(page.locator(".boot-sequence")).toBeVisible();
  await expect(page.locator(".profile-card").first()).toBeFocused({
    timeout: 12000,
  });
  const afterIntro = await page.evaluate(() => (window as any).audioStarts);
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused();
  expect(
    (await page.evaluate(() => (window as any).audioStarts)) - afterIntro,
  ).toBe(0);
  for (let i=0; i<3; i++) await page.keyboard.press("q"); // Profil, Explorer, Réglages
  await tabTo(page, "Interface & son");
  await page.keyboard.press("Enter");
  await tabTo(page, /Revoir l’introduction/);
  const before = await page.evaluate(() => (window as any).audioStarts);
  await page.keyboard.press("Enter");
  await expect
    .poll(() => page.evaluate(() => (window as any).audioStarts))
    .toBeGreaterThan(before);
  await page.keyboard.press("Escape");
  await expect(page.locator(".boot-sequence")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0,{timeout:12000});
  await tabTo(page,'Musique & audio');
  await page.keyboard.press('Enter');
  await tabTo(page, /Sons d’interface/);
  await page.keyboard.press("Enter");
  await tabTo(page,'Désactivés');
  await page.keyboard.press('Enter');
  await tabTo(page,'Appliquer');
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole("button", { name: /Sons d’interface/ }),
  ).toContainText("Désactivés");
  await tabTo(page,'Apparence');
  await page.keyboard.press('Enter');
  await tabTo(page, /Revoir l’introduction/);
  const muted = await page.evaluate(() => (window as any).audioStarts);
  await page.keyboard.press("Enter");
  await expect(page.locator(".boot-sequence")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".boot-sequence")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0,{timeout:12000});
  expect(await page.evaluate(() => (window as any).audioStarts)).toBe(muted);
});

test("trailer playback, seeking and volume are usable from the keyboard", async ({
  page,
}) => {
  await enter(page);
  const bytes = readFileSync(
    new URL("./fixtures/trailer.webm", import.meta.url),
  );
  await page.route("**/__trailer.webm", (route) => {
    const range = route
      .request()
      .headers()
      .range?.match(/bytes=(\d+)-(\d*)/);
    const start = Number(range?.[1] ?? 0),
      end = Math.min(bytes.length - 1, Number(range?.[2] || bytes.length - 1));
    return route.fulfill({
      status: range ? 206 : 200,
      contentType: "video/webm",
      headers: {
        "Accept-Ranges": "bytes",
        ...(range
          ? { "Content-Range": `bytes ${start}-${end}/${bytes.length}` }
          : {}),
      },
      body: bytes.subarray(start, end + 1),
    });
  });
  await page.evaluate(() => {
    const lib = JSON.parse(localStorage.getItem("homeconsole.library.v1")!);
    lib.games[0].trailer = "/__trailer.webm";
    localStorage.setItem("homeconsole.library.v1", JSON.stringify(lib));
    localStorage.setItem(
      "homeconsole.preferences.v1",
      JSON.stringify({ intro: false }),
    );
  });
  await page.reload();
  await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused({timeout:12000});
  await page.keyboard.press("Enter");
  await tabTo(page, "Lire la bande-annonce");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("button", { name: "Pause", exact: true }),
  ).toBeVisible();
  await tabTo(page, "Pause");
  await page.keyboard.press("Enter");
  const video = page.locator("video");
  await expect.poll(() => video.evaluate(el => el.paused)).toBe(true);
  await expect.poll(() => video.evaluate(el => el.seekable.length)).toBeGreaterThan(0);
  const { start, end, time } = await video.evaluate(el => ({
    start: el.seekable.start(0), end: el.seekable.end(el.seekable.length - 1), time: el.currentTime,
  }));
  const forward = Math.min(end, time + 10);
  await tabTo(page, "Avancer de 10 secondes");
  await page.keyboard.press("Enter");
  await expect.poll(() => video.evaluate(el => el.currentTime)).toBeCloseTo(forward, 1);
  await tabTo(page, "Reculer de 10 secondes");
  await page.keyboard.press("Enter");
  await expect.poll(() => video.evaluate(el => el.currentTime)).toBeCloseTo(Math.max(start, forward - 10), 1);
  await tabTo(page, /Volume de la bande-annonce/);
  await page.keyboard.press("Enter");
  expect(await video.evaluate(el => el.volume)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused();
});

test("boot signature renders finite audio with headroom and a silent tail", async ({
  page,
}) => {
  await page.goto("/");
  const result = await page.evaluate(async () => {
    // @ts-expect-error Vite serves this browser-only module during the test.
    const { composeBoot } = await import("/src/bootSound.ts");
    const audio = new OfflineAudioContext(2, 48000 * 7, 48000);
    composeBoot(audio, audio.destination);
    const buffer = await audio.startRendering();
    let peak = 0,
      tail = 0,
      energy = 0,
      finite = true;
    for (let c = 0; c < 2; c++)
      buffer.getChannelData(c).forEach((sample, i) => {
        finite &&= Number.isFinite(sample);
        peak = Math.max(peak, Math.abs(sample));
        energy += sample * sample;
        if (i > 48000 * 6.8) tail = Math.max(tail, Math.abs(sample));
      });
    return { peak, tail, finite, rms: Math.sqrt(energy / (buffer.length * 2)) };
  });
  expect(result.finite).toBe(true);
  expect(result.peak).toBeGreaterThan(0.1);
  expect(result.peak).toBeLessThan(0.9);
  expect(result.rms).toBeGreaterThan(0.01);
  expect(result.tail).toBeLessThan(0.0001);
});
