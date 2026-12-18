import { fixtureLibrary } from "../tests/fixtures/library.ts";
import {chromium,expect} from '@playwright/test';
import {rename} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
const context=await browser.newContext({viewport:{width:1920,height:1080},recordVideo:{dir:'/tmp/homeconsole-organic',size:{width:1920,height:1080}}});
await context.addInitScript(()=>{
  localStorage.setItem('homeconsole.preferences.v1',JSON.stringify({intro:false,volume:0,musicEnabled:true,saverBrightness:80}));
  const pad={index:0,id:'DualSense Wireless Controller',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};
  Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
});
await context.addInitScript(library => {
  if (!localStorage.getItem("homeconsole.library.v1")) localStorage.setItem("homeconsole.library.v1", JSON.stringify(library));
}, fixtureLibrary);
const page=await context.newPage();
await page.goto('http://127.0.0.1:1420');await page.getByRole('button',{name:/Slyker/}).click();
await page.waitForTimeout(1800);await page.screenshot({path:'docs/media/accueil-continu.png'});
await page.keyboard.press('ArrowRight');await page.waitForTimeout(1400);
await page.keyboard.press('ArrowRight');await page.waitForTimeout(1400);
await page.getByRole('button',{name:'Bibliothèque',exact:true}).click();await page.waitForTimeout(1800);
await page.getByRole('button',{name:'Ajouter',exact:true}).click();await page.waitForTimeout(1800);
await page.getByRole('button',{name:'Réglages',exact:true}).click();await page.getByRole('button',{name:'Manettes & navigation',exact:true}).click();
await page.getByRole('button',{name:/Profil du joueur/}).focus();await page.waitForTimeout(1000);
await page.screenshot({path:'docs/media/reglages-console.png'});
await page.getByRole('button',{name:/Couleur du joueur/}).click();await page.waitForTimeout(1400);
await page.getByRole('dialog').getByRole('button',{name:'Violet',exact:true}).click();await page.waitForTimeout(800);
await page.screenshot({path:'docs/media/palette-joueurs.png'});
await page.getByRole('dialog').getByRole('button',{name:'Appliquer',exact:true}).click();
await page.getByRole('button',{name:'Sticks',exact:true}).click();
await page.getByRole('button',{name:/Zone morte individuelle/}).click();await page.waitForTimeout(700);
await page.keyboard.press('ArrowRight');await page.waitForTimeout(350);await page.keyboard.press('ArrowRight');
await page.waitForTimeout(600);await page.keyboard.press('Tab');await page.keyboard.press('Tab');await page.keyboard.press('Tab');await page.keyboard.press('Enter');
await expect(page.getByRole('dialog')).toHaveCount(0);
await page.getByRole('button',{name:'Interface & son',exact:true}).click();await page.getByRole('button',{name:'Écran de veille',exact:true}).click();
await page.getByRole('button',{name:/^Ambiance /}).click();await page.waitForTimeout(1000);
await page.screenshot({path:'docs/media/galerie-veilles.png'});
await page.keyboard.press('Escape');
for(const [name,file] of [['Aurores','aurores'],['Constellation','constellation'],['Vagues lumineuses','vagues'],['Dunes d’or','dunes'],['Sanctuaire','sanctuaire'],['Abysses','abysses']]) {
  await page.getByRole('button',{name:/^Ambiance /}).click();
  await page.getByRole('dialog').getByRole('button',{name:new RegExp(`^${name}`)}).click();await page.waitForTimeout(600);
  await page.getByRole('dialog').getByRole('button',{name:'Appliquer',exact:true}).click();
  await page.getByRole('button',{name:'Aperçu de veille',exact:true}).click();
  const saver=page.getByRole('region',{name:'Écran de veille'});await expect(saver).toHaveAttribute('data-phase','sleeping');
  await page.waitForTimeout(3000);await page.screenshot({path:`docs/media/veille-${file}.png`});await page.waitForTimeout(2500);
  await page.keyboard.down('Escape');await expect(saver).toHaveCount(0);await page.keyboard.up('Escape');await page.waitForTimeout(700);
}
await page.getByRole('button',{name:'Accueil',exact:true}).click();await page.waitForTimeout(1500);
const video=page.video();await context.close();await rename(await video.path(),'/tmp/homeconsole-organic/console.webm');await browser.close();
