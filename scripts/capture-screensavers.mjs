import { fixtureLibrary } from "../tests/fixtures/library.ts";
import { chromium } from '@playwright/test';
import { mkdir, rename } from 'node:fs/promises';
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless:true});
await mkdir('/tmp/homeconsole-video', {recursive:true});
const context = await browser.newContext({viewport:{width:1920,height:1080}, recordVideo:{dir:'/tmp/homeconsole-video',size:{width:1920,height:1080}}});
await context.addInitScript(() => localStorage.setItem('homeconsole.preferences.v1',JSON.stringify({intro:false,volume:0})));
await context.addInitScript(library => {
  if (!localStorage.getItem("homeconsole.library.v1")) localStorage.setItem("homeconsole.library.v1", JSON.stringify(library));
}, fixtureLibrary);
const page = await context.newPage();
await page.goto('http://127.0.0.1:1420');
await page.getByRole('button',{name:/Slyker/}).click();
await page.getByRole('button',{name:'Réglages',exact:true}).click();
await page.getByRole('button',{name:'Interface & son',exact:true}).click();
await page.getByRole('button',{name:'Écran de veille',exact:true}).click();
for (const [name,label] of [['aurores','Aurores'],['constellation','Constellation'],['vagues','Vagues lumineuses']]) {
  await page.getByRole('button',{name:/^Ambiance/}).click();
  await page.getByRole('dialog').getByRole('button',{name:new RegExp(`^${label}`)}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Appliquer',exact:true}).click();
  await page.getByRole('button',{name:/Aperçu de veille/}).click();
  await page.getByRole('region',{name:'Écran de veille'}).waitFor();
  await page.waitForTimeout(2500);
  await page.screenshot({path:`docs/media/veille-${name}.png`});
  await page.waitForTimeout(1500);
  await page.keyboard.down('Escape');
  await page.waitForTimeout(1600);
  await page.keyboard.up('Escape');
  await page.getByRole('region',{name:'Écran de veille'}).waitFor({state:'detached'});
  await page.waitForTimeout(700);
}
const video = page.video();
await context.close();
await rename(await video.path(), '/tmp/homeconsole-video/veilles.webm');
await browser.close();
