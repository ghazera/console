import { fixtureLibrary } from "../tests/fixtures/library.ts";
import { chromium, expect } from "@playwright/test";
import { PerspectiveCamera, Vector3, Matrix4 } from "three";
import { execFileSync } from "node:child_process";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = await mkdtemp(join(tmpdir(), "homeconsole-models-"));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir, size: { width: 1280, height: 720 } },
  });
  await context.addInitScript(() => {
    localStorage.setItem(
      "homeconsole.preferences.v1",
      JSON.stringify({ intro: false, volume: 0, musicEnabled: false }),
    );
    window.demoPads = ["DualShock 4", "DualSense", "Xbox"].map((id, index) => ({
      id,
      index,
      connected: true,
      mapping: "standard",
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: id === "Xbox" ? 17 : 18 }, () => ({
        pressed: false,
        value: 0,
      })),
    }));
    Object.defineProperty(navigator, "getGamepads", {
      value: () => window.demoPads,
    });
  });
  await context.addInitScript(library => {
    if (!localStorage.getItem("homeconsole.library.v1")) localStorage.setItem("homeconsole.library.v1", JSON.stringify(library));
  }, fixtureLibrary);
  const page = await context.newPage();
  await page.goto(process.env.CONSOLE_URL || "http://127.0.0.1:1420");
  for (let i = 0; i < 3; i++)
    await page
      .getByRole("dialog")
      .getByRole("button", { name: /Slyker/ })
      .click();
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  await page
    .getByRole("button", { name: "Manettes & navigation", exact: true })
    .click();
  for (const [index, model] of ["DualShock 4", "DualSense", "Xbox"].entries()) {
    await page.locator(".device-cards button").nth(index).click();
    const canvas = page.locator(`[data-model="${model}"] canvas`);
    await expect(canvas).toBeVisible();
    const testButton = page.getByRole("button", {
      name: "Tester la manette",
      exact: true,
    });
    const rect = await testButton.boundingBox();
    if (rect.y + rect.height > 1080)
      throw Error("Commandes hors cadre en 1080p");
    await page.waitForTimeout(450);
    await page.screenshot({
      path: `docs/media/manette-${["ds4", "dualsense", "xbox"][index]}.png`,
    });
    await testButton.click();
    const dialog = page.getByRole("dialog");
    const surface = dialog.locator("canvas");
    await expect(surface).toBeVisible();
    await surface.scrollIntoViewIfNeeded();
    await dialog.evaluate(async (el) => {
      await Promise.all(
        el
          .getAnimations({ subtree: true })
          .filter((a) => a.effect?.getTiming().iterations !== Infinity)
          .map((a) => a.finished.catch(() => {})),
      );
    });
    await expect(dialog.locator(".test-buttons button")).toHaveCount(
      model === "Xbox" ? 17 : 18,
    );
    const box = await surface.boundingBox();
    const aspect = box.width / box.height;
    const camera = new PerspectiveCamera(32, aspect, 0.1, 100);
    camera.zoom = Math.min(1, aspect / 1.55);
    camera.updateProjectionMatrix();
    camera.position.set(0, -3, 8);
    camera.lookAt(0, -0.4, 0);
    camera.updateMatrixWorld();
    const point = new Vector3(2.25, 0.3, 0.44)
      .applyMatrix4(new Matrix4().makeRotationX(-0.1))
      .project(camera);
    await surface.click({
      position: {
        x: ((point.x + 1) * box.width) / 2,
        y: ((1 - point.y) * box.height) / 2,
      },
    });
    await expect(dialog.locator(".test-inspector")).toContainText("#1");
    await page.evaluate((i) => {
      const p = window.demoPads[i];
      p.axes = [0.85, -0.5, -0.6, 0.75];
      p.buttons[7] = { value: 0.72, pressed: true };
    }, index);
    await expect(dialog.locator(".test-inspector")).toContainText("0.72");
    await expect(dialog.locator(".test-axes")).toContainText("#0 0.85");
    await dialog.getByRole("button", { name: "Tourner à droite" }).click();
    await page.waitForTimeout(600);
    await page.evaluate((i) => {
      const p = window.demoPads[i];
      p.axes.fill(0);
      p.buttons[7] = { value: 0, pressed: false };
    }, index);
    await page.keyboard.press("Escape");
  }
  await page.setViewportSize({ width: 1280, height: 650 });
  await page.locator(".device-cards button").nth(1).click();
  await page.waitForTimeout(400);
  const controls = await page
    .getByRole("button", { name: "Tester la manette", exact: true })
    .boundingBox();
  const footer = await page.locator("footer").boundingBox();
  if (controls.y + controls.height > (footer?.y ?? 650))
    throw Error("Bouton de test masqué à 1280 × 650");
  await page.screenshot({ path: "docs/media/manette-compacte.png" });
  const video = page.video();
  await context.close();
  execFileSync("ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    "-i",
    await video.path(),
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "24",
    "-movflags",
    "+faststart",
    "docs/media/manettes-en-action.mp4",
  ]);
} finally {
  await browser.close();
}
