import { expect, test } from "@playwright/test";

test.use({ storageState: { cookies: [], origins: [] } });

test("first installation starts empty and saves an animated avatar and later edits", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Orbite", exact: true }).click();
  await page.getByRole("button", { name: "Couleur 12", exact: true }).click();
  await expect(page.locator(".avatar-orbit")).toHaveCSS(
    "animation-name",
    "avatar-orbit",
  );
  await page.getByRole("button", { name: "Continuer →" }).click();
  await page.keyboard.type("Camille");
  await page.getByRole("button", { name: "Valider", exact: true }).click();
  await expect(page.locator(".topbar-profile")).toContainText("Camille");
  const library = () =>
    page.evaluate(() =>
      JSON.parse(localStorage.getItem("homeconsole.library.v1")!),
    );
  const firstLibrary = await library();
  expect(firstLibrary.games).toEqual([]);
  expect(firstLibrary.emulators).toHaveLength(9);
  expect(firstLibrary.emulators).toContainEqual(expect.objectContaining({ id: "melonds", exe_path: "" }));
  expect((await library()).profiles).toMatchObject([
    { name: "Camille", avatar: 27 },
  ]);
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  const gear = page.locator('.tab[aria-current="page"] .icon-gear path');
  await expect(gear).toHaveCSS("animation-name", "gear-engage");
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(gear).toHaveCSS("animation-name", "none");
  await page.getByRole("button", { name: "Personnaliser Camille" }).click();
  await page.getByRole("button", { name: "Onde", exact: true }).click();
  await page.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(page.locator(".topbar-profile .avatar-wave")).toBeVisible();
  await page.reload();
  expect((await library()).profiles).toMatchObject([
    { name: "Camille", avatar: 59 },
  ]);
});
