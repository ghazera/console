// The workshop where explorers are made: what a look may be, how a body follows, and both
// players modelling at the same time in the console.
import { expect, test, type Page } from "@playwright/test";
import * as THREE from "three";
import { DYE_IDS, FACES, LOOKS, PART_IDS, PARTS, PICK_IDS, PICKS, stranger, tintOf, whole } from "../src/originals/monolith/data/looks";
import { Game } from "../src/originals/monolith/sim/game";
import { Bench, fieldColour, fieldPlace } from "../src/originals/monolith/ui/bench";
import { Mould, moved } from "../src/originals/monolith/view/mould";
import { MODES } from "../src/originals/monolith/data/rules";

const dice = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
test("une apparence se relit toujours, même ancienne ou abîmée", () => {
  const old = whole({ name: "Ada", suit: 6, skin: 9, hair: 8, tint: 11 });
  expect(old.name).toBe("Ada");
  expect(old.dye.coat).toMatch(/^#/);
  expect(PICKS.hair[old.pick.hair]).toBeTruthy();
  for (const junk of [null, 4, "x", {}, { form: 3, pick: { hair: 900, beard: -4, hat: "x" }, dye: { skin: "red", coat: 12 }, mark: { age: 7, blush: NaN } }, { form: { nose: [9, "a"], horns: [1, 1] } }]) {
    const l = whole(junk);
    for (const k of PICK_IDS) expect(PICKS[k][l.pick[k]], k).toBeTruthy();
    for (const k of DYE_IDS) expect(l.dye[k]).toMatch(/^(#[0-9a-f]{6})?$/);
    for (const v of Object.values(l.mark)) expect(v >= 0 && v <= 1).toBe(true);
    for (const [id, v] of Object.entries(l.form)) expect(PART_IDS.includes(id as never) && v!.every((n) => Math.abs(n) <= 1)).toBe(true);
    expect(whole(l)).toEqual(l);
  }
  const roll = dice(7);
  for (let i = 0; i < 60; i++) {
    const l = stranger(roll, "Lui");
    expect(whole(JSON.parse(JSON.stringify(l)))).toEqual(l);
    expect(tintOf(l)).toMatch(/^#[0-9a-f]{6}$/);
  }
});
test("un monde garde les explorateurs tels qu'ils ont été modelés", () => {
  const g = Game.create("Essai", 11, MODES.normal.rules);
  g.join(0, FACES[4]);
  g.join(1, FACES[7]);
  const mine = { ...FACES[4], form: { nose: [0.5, -0.25] as [number, number] } };
  g.world.heroes[0].look = mine;
  const back = Game.load(JSON.parse(JSON.stringify(g.save())));
  back.join(0, back.save().heroes[0].look);
  expect(back.world.heroes[0].look).toEqual(whole(mine));
});
test("chaque zone tire sur la chair, des deux côtés, et tout revient en place", () => {
  const points: number[] = [], normals: number[] = [];
  for (const id of PART_IDS) for (const s of [-1, 1]) {
    points.push(PARTS[id].at[0] * s, PARTS[id].at[1], PARTS[id].at[2]);
    normals.push(0, 0, 1);
  }
  for (let y = 0.02; y < 1.8; y += 0.05) for (const x of [-0.2, -0.1, -0.03, 0.03, 0.1, 0.2]) for (const z of [0.06, -0.07]) points.push(x, y, z), normals.push(0, 0, 1);
  for (let y = 1.54; y < 1.76; y += 0.01) for (const x of [-0.045, -0.015, 0.015, 0.045]) for (const z of [0.05, 0.095]) points.push(x, y, z), normals.push(0, 0, 1);
  const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(points, 3)).setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3)), m = new Mould(g, new THREE.Vector3());
  m.shape({});
  const before = Array.from(m.geometry.getAttribute("position").array);
  for (const id of PART_IDS) for (const k of [0, 1]) {
    const far = (p: number) => Math.max(...[-1, 1].map((s) => moved({ [id]: k ? [0, p] : [p, 0] }, new THREE.Vector3(...before.slice((PART_IDS.indexOf(id) * 2 + (s > 0 ? 1 : 0)) * 3, (PART_IDS.indexOf(id) * 2 + (s > 0 ? 1 : 0)) * 3 + 3) as [number, number, number])).distanceTo(new THREE.Vector3(PARTS[id].at[0] * s, PARTS[id].at[1], PARTS[id].at[2]))));
    // The handle itself, or at least something near it, follows.
    let most = far(1);
    for (let t = 0.1; t <= 1.01; t += 0.3) m.shape({ [id]: k ? [0, t] : [t, 0] });
    const now = m.geometry.getAttribute("position").array;
    for (let i = 0; i < before.length; i++) most = Math.max(most, Math.abs(now[i] - before[i]));
    expect(most, `${id} ${k}`).toBeGreaterThan(0.0015);
    expect(Array.from(now).every(Number.isFinite)).toBe(true);
    for (let i = 0; i < PART_IDS.length * 6; i += 6) {
      expect(now[i], id).toBeCloseTo(-now[i + 3], 4);
      expect(now[i + 1]).toBeCloseTo(now[i + 4], 4);
    }
    m.shape({});
    const after = m.geometry.getAttribute("position").array;
    let left = 0;
    for (let i = 0; i < before.length; i++) left = Math.max(left, Math.abs(after[i] - before[i]));
    expect(left, id).toBeLessThan(2e-5);
  }
});
test("l'établi : modeler, nuancer, annuler, hasard par page, nom", () => {
  const saved: string[] = [], b: Bench = new Bench(LOOKS[0], (s) => s && saved.push(JSON.stringify(b.look)), () => {}, dice(3));
  const start = JSON.stringify(b.look), hold = (x: number, y: number, frames: number) => {
    for (let i = 0; i < frames; i++) b.push(x, y, 1 / 60);
    for (let i = 0; i < 20; i++) b.push(0, 0, 1 / 60);
  };
  b.press("next");
  expect(b.tab).toBe("face");
  hold(1, 0, 120);
  expect(b.look.form.nose![0]).toBe(1);
  hold(0, -1, 30);
  expect(saved.length, "un trait, une sauvegarde").toBe(2);
  b.press("less");
  b.press("less");
  expect(JSON.stringify(b.look)).toBe(start);
  b.press("more");
  expect(b.look.form.nose![0]).toBe(1);
  // Chance on the face leaves the body, the clothes and the colours alone.
  const was = b.look;
  b.press("use");
  expect(b.look.form).not.toEqual(was.form);
  expect([b.look.form.size, b.look.pick, b.look.dye, b.look.name]).toEqual([was.form.size, was.pick, was.dye, was.name]);
  b.press("next");
  b.press("right");
  expect(b.look.pick.hair).toBe((was.pick.hair + 1) % PICKS.hair.length);
  b.press("down");
  hold(0.8, 0.2, 40);
  expect(b.look.dye.hair).not.toBe(was.dye.hair);
  b.press("alt");
  expect(b.look.dye.hair).toMatch(/^#/);
  // The cursor of a colour lies on that very colour.
  for (const c of ["#d9682c", "#2f8f8a", "#22262c", "#e8e2d2"]) {
    const [u, v] = fieldPlace(c), near = new THREE.Color(fieldColour(u, v)), real = new THREE.Color(c);
    expect(Math.hypot(near.r - real.r, near.g - real.g, near.b - real.b), c).toBeLessThan(0.35);
  }
  b.go("faces");
  b.hold(0);
  b.press("ok");
  expect(b.typing).not.toBeNull();
  for (let i = 0; i < 6; i++) b.press("use");
  for (const l of "ZOÉ") b.write(l);
  b.press("alt");
  expect(b.look.name).toBe("Zoé");
  b.hold(4);
  b.press("ok");
  expect([b.look.name, b.look.pick.hair]).toEqual(["Zoé", FACES[2].pick.hair]);
  b.press("back");
  expect(b.ready).toBe(true);
  b.press("back");
  expect(b.ready).toBe(false);
});

test.describe("dans la console", () => {
  test.use({ viewport: { width: 960, height: 540 } });
  test.setTimeout(150000);
  const phase = (page: Page, name: string) => expect(page.locator("canvas.mono-view")).toHaveAttribute("data-phase", name, { timeout: 40000 });
  const press = (page: Page, pad: number, index: number, down: boolean) => page.evaluate(([p, i, v]) => {
    (window as any).pads[p as number].buttons[i as number] = { pressed: v, touched: v, value: v ? 1 : 0 };
  }, [pad, index, down]);
  /** Held until the workshop, however slowly it draws here, has seen it. */
  const tap = async (page: Page, pad: number, index: number) => {
    const frames = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));
    await press(page, pad, index, true);
    await frames();
    await press(page, pad, index, false);
    await frames();
  };
  const axis = (page: Page, pad: number, index: number, value: number) => page.evaluate(([p, i, v]) => { (window as any).pads[p].axes[i] = v; }, [pad, index, value]);
  const kept = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("xeeron.monolith.settings")!).looks);

  test("deux manettes modèlent chacune leur explorateur, avant et pendant la partie", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/cdn.cloudflare.steamstatic.com/**", (r) => r.abort());
    await page.addInitScript(() => {
      localStorage.setItem("homeconsole.preferences.v1", JSON.stringify({ intro: false, musicEnabled: false, volume: 0 }));
      if (!localStorage.getItem("xeeron.monolith.settings")) localStorage.setItem("xeeron.monolith.settings", JSON.stringify({ grade: "low", looks: [{ name: "Ada", suit: 1, skin: 1, hair: 1, tint: 0 }, { name: "Sol", suit: 0, skin: 0, hair: 0, tint: 1 }] }));
      const w = window as any;
      w.pads = [0, 1].map((index) => ({
        id: `${index ? "8BitDo" : "Wireless Controller"} (STANDARD GAMEPAD Vendor: ${index ? "2dc8 Product: 3106" : "054c Product: 09cc"})`, index, connected: true, mapping: "standard", axes: [0, 0, 0, 0],
        buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })), vibrationActuator: { effects: ["dual-rumble"], playEffect: async () => "complete" },
      }));
      navigator.getGamepads = () => w.pads;
    });
    await page.goto("/");
    await page.getByRole("dialog", { name: "Choisir un profil" }).getByRole("button", { name: /Slyker/ }).click();
    const prompt = page.getByRole("dialog", { name: /Choisir un profil/ });
    await expect(prompt).toBeVisible();
    await prompt.getByRole("button", { name: /Slyker/ }).click();
    await expect(prompt).toBeHidden();
    await page.locator('[data-nav-id="collection-original-monolith"]').click();
    await page.locator('[data-nav-id="detail-play"]').click();
    await phase(page, "title");
    const game = page.getByRole("dialog", { name: "Monolith" }), half = game.locator(".mono-maker");
    await game.getByRole("button", { name: "Explorateurs" }).click();
    await expect(half).toHaveCount(2);
    await expect(half.nth(0).locator('.mono-spot[data-seen="yes"]').first()).toBeAttached({ timeout: 40000 });
    // Each with the icons of its own pad.
    await expect(half.nth(0).locator("nav .pad-key").first()).toHaveAttribute("aria-label", /L1/);
    await expect(half.nth(1).locator("nav .pad-key").first()).toHaveAttribute("aria-label", /LB/);
    await tap(page, 0, 5);
    await expect(half.nth(0).getByRole("tab", { name: "Visage" })).toHaveAttribute("aria-selected", "true");
    await expect(half.nth(1).getByRole("tab", { name: "Corps" })).toHaveAttribute("aria-selected", "true");
    // Both pull at the same time: a nose to one side, a body upwards.
    await axis(page, 0, 0, 1);
    await axis(page, 1, 1, -1);
    await expect.poll(async () => half.nth(1).locator(".mono-spot.on s").getAttribute("style"), { timeout: 40000 }).toMatch(/top: 0%/);
    await expect.poll(async () => half.nth(0).locator(".mono-spot.on s").getAttribute("style"), { timeout: 40000 }).toMatch(/left: 100%/);
    await axis(page, 0, 0, 0);
    await axis(page, 1, 1, 0);
    await expect.poll(async () => (await kept(page)).map((l: any) => [l.form?.nose?.[0], l.form?.size?.[1]]), { timeout: 20000 }).toEqual([[1, undefined], [undefined, 1]]);
    // One is ready and waits for the other.
    await tap(page, 0, 1);
    await expect(half.nth(0)).toHaveAttribute("data-ready", "true");
    await expect(half).toHaveCount(2);
    await tap(page, 1, 1);
    await expect(half).toHaveCount(0);
    await game.getByRole("button", { name: "Nouveau monde" }).click();
    await game.getByRole("button", { name: "Entrer" }).click();
    await phase(page, "play");
    const live = () => page.evaluate(() => (window as any).monolith.world.heroes.map((h: any) => h.look));
    expect((await live()).map((l: any) => [l.name, l.form.nose?.[0], l.form.size?.[1]])).toEqual([["Ada", 1, undefined], ["Sol", undefined, 1]]);
    // From the pause, in the middle of a world: the new coat is there when it goes on.
    await tap(page, 1, 9);
    await phase(page, "pause");
    await game.getByRole("button", { name: "Explorateurs" }).click();
    await expect(half.nth(1).locator('.mono-spot[data-seen="yes"]').first()).toBeAttached({ timeout: 40000 });
    await half.nth(1).getByRole("tab", { name: "Couleurs" }).click();
    await half.nth(1).getByRole("button", { name: "#4a78b0" }).click();
    await tap(page, 0, 1);
    await tap(page, 1, 1);
    await phase(page, "pause");
    await game.getByRole("button", { name: "Reprendre" }).click();
    await phase(page, "play");
    expect((await live())[1].dye.coat).toBe("#4a78b0");
    await expect.poll(() => page.evaluate(() => [...(window as any).monolith.stage.actors.folk.values()].map((f: any) => f.outfit.dye.coat)), { timeout: 20000 }).toContain("#4a78b0");
    expect((await kept(page))[1].dye.coat).toBe("#4a78b0");
    expect(errors).toEqual([]);
  });
});
