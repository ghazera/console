import { choose } from "./settings-helpers";
import { test, expect } from "@playwright/test";
async function enter(page: import('@playwright/test').Page) {
  await page.addInitScript(() => localStorage.setItem('homeconsole.preferences.v1', JSON.stringify({intro:false, saverDelay:1})));
  await page.goto('/');
  await page.getByRole('button', {name:/Slyker/}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
}
test('preview consumes wake, restores focus and persists settings', async ({page}) => {
  await enter(page);
  await page.getByRole('button', {name:'Réglages', exact:true}).click();
  await page.getByRole('button', {name:'Interface & son', exact:true}).click();
  await page.getByRole('button',{name:'Écran de veille',exact:true}).click();
  await choose(page,/Ambiance Aurores/,/Constellation/);
  const preview = page.getByRole('button', {name:/Aperçu de veille/});
  await preview.click();
  await expect(page.getByRole('region', {name:'Écran de veille'})).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('region', {name:'Écran de veille'})).toBeVisible();
  await page.keyboard.down('Enter');
  await expect.poll(() => page.getByRole('progressbar',{name:'Maintenir pour revenir'}).getAttribute('aria-valuenow')).not.toBe('0');
  await page.keyboard.up('Enter');
  await expect(page.getByRole('progressbar',{name:'Maintenir pour revenir'})).toHaveAttribute('aria-valuenow', '0');
  await page.keyboard.down('Enter');
  await expect(page.getByRole('region', {name:'Écran de veille'})).toHaveAttribute('data-phase', 'leaving');
  await page.keyboard.up('Enter');
  await expect(page.getByRole('region', {name:'Écran de veille'})).toHaveCount(0);
  await expect(preview).toBeFocused();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('homeconsole.preferences.v1')!).saverTheme)).toBe(1);
});
test('idle delay and dialog inhibition', async ({page}) => {
  await enter(page);
  await page.clock.install();
  await page.clock.fastForward(59000);
  await expect(page.getByRole('region', {name:'Écran de veille'})).toHaveCount(0);
  await page.clock.fastForward(2000);
  await expect(page.getByRole('region', {name:'Écran de veille'})).toBeVisible();
  await page.keyboard.down('Escape');
  await page.clock.runFor(1600);
  await page.keyboard.up('Escape');
  await page.clock.runFor(1500);
  await page.getByRole('button', {name:'Changer de profil', exact:true}).click();
  await page.clock.fastForward(65000);
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('region', {name:'Écran de veille'})).toHaveCount(0);
});
test('playing video inhibits idle and reduced motion freezes the artwork', async ({page}) => {
  await enter(page);
  await page.clock.install();
  await page.evaluate(() => {
    const video = document.createElement('video');
    Object.defineProperty(video, 'paused', {get: () => false});
    document.body.append(video);
  });
  await page.clock.fastForward(65000);
  await expect(page.getByRole('region', {name:'Écran de veille'})).toHaveCount(0);
  await page.evaluate(() => document.querySelector('video')!.remove());
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.clock.fastForward(65000);
  await expect(page.getByRole('region', {name:'Écran de veille'})).toBeVisible();
  expect(await page.locator('.saver-art .scene-stars').first().evaluate(el => getComputedStyle(el).animationName)).toBe('none');
});
test('favorites belong to the selected player without rewriting the shared favorite', async ({page}) => {
  await enter(page);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('homeconsole.library.v1')!).games[0].favorite);
  await page.locator('[data-nav-id="recent-demo-0"]').press('Enter');
  await page.getByRole('button', {name: saved ? 'Dans vos favoris' : 'Ajouter aux favoris', exact:true}).click();
  const result = await page.evaluate(() => {
    const lib = JSON.parse(localStorage.getItem('homeconsole.library.v1')!);
    return {shared: lib.games[0].favorite, player: JSON.parse(localStorage.getItem('homeconsole.player-library.v1')!)[lib.last_profile_id][lib.games[0].id].favorite};
  });
  expect(result.shared).toBe(saved);
  expect(result.player).toBe(!saved);
});
test('controller hold wakes once, a short press and stick drift do not', async ({page}) => {
  await page.addInitScript(() => {
    const pad = {index:0,id:'Xbox test',connected:true,mapping:'standard',axes:[0.05,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
    (window as any).wakePad = pad;
    Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
  });
  await enter(page);
  await page.getByRole('button',{name:'Réglages',exact:true}).click();
  await page.getByRole('button',{name:'Interface & son',exact:true}).click();
  await page.getByRole('button',{name:'Écran de veille',exact:true}).click();
  const preview = page.getByRole('button',{name:/Aperçu de veille/});
  await preview.click();
  const region = page.getByRole('region',{name:'Écran de veille'});
  await expect(region).toHaveAttribute('data-phase','sleeping');
  await page.evaluate(() => { (window as any).wakePad.buttons[0].pressed=true; });
  await expect.poll(() => page.getByRole('progressbar',{name:'Maintenir pour revenir'}).getAttribute('aria-valuenow')).not.toBe('0');
  await page.evaluate(() => { (window as any).wakePad.buttons[0].pressed=false; });
  await expect(page.getByRole('progressbar',{name:'Maintenir pour revenir'})).toHaveAttribute('aria-valuenow','0');
  await expect(region).toHaveAttribute('data-phase','sleeping');
  await page.evaluate(() => { (window as any).wakePad.buttons[0].pressed=true; });
  await expect(region).toHaveAttribute('data-phase','leaving');
  await expect(region).toHaveCount(0);
  await expect(preview).toBeFocused();
  await page.evaluate(() => { (window as any).wakePad.buttons[0].pressed=false; });
  await expect(page.locator('.detail')).toHaveCount(0);
});

test("quick menu starts a rotating screensaver with single-press wake", async ({page}) => {
  await page.clock.install();
  await page.addInitScript(() => localStorage.setItem("homeconsole.preferences.v1",
    JSON.stringify({saverEnabled:false, saverRotate:true, saverTheme:6, wakeOnPress:true})));
  await page.goto("/");
  await page.getByRole("button", {name: "Slyker", exact:true}).click();
  await page.keyboard.press("h");
  await page.getByRole("button", {name:"Lancer la veille"}).click();
  await expect(page.locator(".saver-6.phase-sleeping")).toBeVisible();
  for (const scene of [7, 8, 9, 10, 11, 12, 13, 0]) {
    await page.clock.fastForward(300001);
    await expect(page.locator(`.screensaver.saver-${scene}`)).toBeVisible();
  }
  await page.keyboard.press("Enter");
  await expect(page.locator(".screensaver")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".app")).toHaveJSProperty("inert", false);
});
