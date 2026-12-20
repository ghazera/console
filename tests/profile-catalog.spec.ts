import { test, expect } from "@playwright/test";

test("a three-emulator library gains all the presets and keeps its configuration", async ({
  page,
}, info) => {
  await page.addInitScript(() => {
    const key = "homeconsole.library.v1",
      library = JSON.parse(localStorage.getItem(key)!);
    if (!sessionStorage.getItem("upgraded")) {
      library.emulators[0].exe_path = "D:\\Mes jeux\\Dolphin.exe";
      library.emulators[0].args = "--batch {rom}";
      localStorage.setItem(key, JSON.stringify(library));
      sessionStorage.setItem("upgraded", "1");
    }
  });
  await page.goto("/");
  await page.getByRole("button", { name: /Slyker/ }).click();
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  await page.getByRole("button", { name: "Émulateurs", exact: true }).click();
  const cards = page.locator(".emulator-card");
  await expect(cards).toHaveCount(9);
  for (const name of [
    "melonDS",
    "Ryujinx",
    "Vita3K",
    "Dolphin",
    "PCSX2",
    "PPSSPP",
    "RPCS3",
    "Cemu",
    "RetroArch",
  ])
    await expect(cards.filter({ hasText: name })).toHaveCount(1);
  await expect(cards.filter({ hasText: "Dolphin" })).toContainText(
    "D:\\Mes jeux\\Dolphin.exe",
  );
  await page.screenshot({ path: info.outputPath("emulateurs.png") });
  await cards.filter({ hasText: "melonDS" }).click();
  await page.getByRole("button", { name: /Chemin de l’exécutable/ }).click();
  await page.getByRole("textbox").fill("D:\\DS\\melonDS.exe");
  await page.getByRole("button", { name: "Valider", exact: true }).click();
  await page.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(cards.filter({ hasText: "melonDS" })).toContainText(
    "D:\\DS\\melonDS.exe",
  );
  await page.reload();
  const records = await page.evaluate(
    () => JSON.parse(localStorage.getItem("homeconsole.library.v1")!).emulators,
  );
  expect(records).toHaveLength(9);
  expect(records.find((e: { id: string }) => e.id === "dolphin")).toMatchObject(
    { args: "--batch {rom}" },
  );
  expect(records.find((e: { id: string }) => e.id === "melonds")).toMatchObject(
    { exe_path: "D:\\DS\\melonDS.exe" },
  );
});

test("rename and change a portrait without changing the player identity", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1280, height: 650 });
  await page.goto("/");
  await page.getByRole("button", { name: /Slyker/ }).click();
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  const edit = page.getByRole("button", { name: "Personnaliser Slyker" });
  const rename = async (name: string) => {
    await page.getByRole("button", { name: /Nom du profil/ }).click();
    await page.getByRole("textbox").fill(name);
    await page.getByRole("button", { name: "Valider", exact: true }).click();
  };
  await edit.click();
  await rename("");
  await expect(
    page.getByRole("button", { name: "Enregistrer" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Annuler", exact: true }).click();
  await edit.click();
  await rename("Nova");
  const seen = new Set<string>();
  for (const collection of [
    "Signatures",
    "Bestiaire",
    "Arcade",
    "Nature",
    "Légendes",
    "Océan",
    "Doudous",
    "Cosmos",
  ]) {
    await page.getByRole("button", { name: collection, exact: true }).focus();
    await page.keyboard.press("Enter");
    const labels = await page.locator(".avatar-tile").allTextContents();
    labels.forEach((name) => seen.add(name));
    await expect(
      page.locator(".avatar-sample").filter({ has: page.locator("svg:empty") }),
    ).toHaveCount(0);
  }
  expect(seen.size).toBe(55);
  await page.getByRole("button", { name: "Astronaute", exact: true }).click();
  await page.getByRole("button", { name: "Couleur 15", exact: true }).click();
  await page.getByRole("button", { name: "Enregistrer" }).focus();
  await page.screenshot({ path: info.outputPath("galerie-avatars.png") });
  await page.keyboard.press("Enter");
  await expect(page.locator(".topbar-profile")).toContainText("Nova");
  await page.reload();
  const lib = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("homeconsole.library.v1")!),
  );
  expect(lib.last_profile_id).toBe("p-slyker");
  expect(lib.profiles).toContainEqual({
    id: "p-slyker",
    name: "Nova",
    created_at: 0,
    avatar: 13 * 16 + 14,
  });
  expect(lib.profiles).toHaveLength(2);
});

test("Légendes previews on focus, saves only on confirmation and honors reduced motion", async ({page}) => {
  await page.goto("/");
  await page.getByRole("button", {name: "Slyker", exact: true}).click();
  await page.getByRole("button", {name: "Réglages", exact: true}).click();
  await page.getByRole("button", {name: "Personnaliser Slyker"}).click();
  await page.getByRole("button", {name: "Légendes", exact: true}).click();
  const dragon = page.getByRole("button", {name: "Dragon", exact: true});
  await dragon.focus();
  const eyes = page.locator(".avatar-preview .portrait-eyes");
  await expect(eyes).toHaveCSS("animation-name", "portrait-blink");
  await expect(dragon).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Enter");
  await expect(dragon).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".avatar-preview-caption strong")).toHaveText("Phénix");
  await page.emulateMedia({reducedMotion: "reduce"});
  await dragon.focus();
  await expect(eyes).toHaveCSS("animation-name", "none");
  await page.getByRole("button", {name: "Enregistrer", exact: true}).click();
  await expect(page.locator('.topbar-profile [data-form="Dragon"]')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("homeconsole.library.v1")!).profiles[0].avatar)).toBe(33 * 16);
});

test("Océan stays animated on the home screen and respects reduced motion", async ({page}) => {
  const button = (name: string) => page.getByRole("button", {name, exact: true});
  await page.goto("/");
  await button("Slyker").click();
  await button("Réglages").click();
  await button("Personnaliser Slyker").click();
  await button("Océan").click();
  await button("Crabe").click();
  await button("Enregistrer").click();
  await button("Accueil").click();
  await page.mouse.move(0,0);
  const avatar = page.locator('.topbar-profile [data-form="Crabe"]');
  await expect(avatar).toBeVisible();
  await expect(page.locator(".topbar-profile")).not.toBeFocused();
  await expect(avatar.locator(".portrait-claws")).toHaveCSS("animation-name", "snap");
  await expect(avatar.locator(".portrait-eyes")).toHaveCSS("animation-name", "portrait-blink");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("homeconsole.library.v1")!).profiles[0].avatar)).toBe(45 * 16);
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(avatar.locator(".portrait-claws")).toHaveCSS("animation-name", "none");
});

test("emulator gallery follows the rendered grid and restores the edited machine", async ({page}) => {
  await page.setViewportSize({width:1280, height:720});
  await page.goto("/");
  await page.getByRole("button", {name: "Slyker", exact:true}).click();
  await page.getByRole("button", {name: "Réglages", exact:true}).click();
  const tab = page.getByRole("button", {name:"Émulateurs", exact:true});
  await tab.click();
  const tiles = page.locator(".emulator-card");
  await expect(tiles).toHaveCount(9);
  await expect(tiles.last()).toBeInViewport({ratio:0.99});
  expect(await tiles.locator(".machine-art").evaluateAll(art =>
    art.every(icon => icon.getBoundingClientRect().height > 48))).toBe(true);
  await tab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(tiles.first()).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await expect(tiles.nth(4)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".machine-display .machine-art")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tiles.nth(4)).toBeFocused();
  await page.setViewportSize({width:900, height:600});
  await page.keyboard.press("ArrowDown");
  await expect(tiles.nth(6)).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(tiles.last()).toBeFocused();
  await expect(tiles.last()).toBeInViewport({ratio:0.95});
  await page.keyboard.press("ArrowLeft");
  await expect(tab).toBeFocused();
});

test("Doudous anime les huit portraits et le chaton reste animé sur l’accueil", async ({page}) => {
  const button = (name:string)=>page.getByRole("button",{name,exact:true});
  await page.goto("/");
  for (const name of ["Slyker","Réglages","Personnaliser Slyker","Doudous"])
    await button(name).click();
  const tiles = page.locator(".avatar-tile");
  await expect(tiles).toHaveCount(8);
  for (const tile of await tiles.all()) {
    await tile.focus();
    await expect(tile.locator(".portrait-eyes")).toHaveCSS("animation-name","portrait-blink");
    await expect(tile.locator(".doudou-bob,.doudou-ears,.doudou-wave").first())
      .toHaveCSS("animation-name",/ear-twitch|accessory-bob|paw-wave/);
  }
  await button("Chaton lunaire").click();
  await button("Enregistrer").click();
  await button("Accueil").click();
  await page.mouse.move(0,0);
  const star = page.locator('.topbar-profile [data-form="Chaton lunaire"] .doudou-bob');
  await expect(star).toBeVisible();
  await expect(star).toHaveCSS("animation-name","accessory-bob");
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(star).toHaveCSS("animation-name","none");
});
