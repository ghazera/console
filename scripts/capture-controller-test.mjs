import { fixtureLibrary } from "../tests/fixtures/library.ts";
import { chromium, expect } from '@playwright/test';
import { PerspectiveCamera, Vector3, Matrix4 } from 'three';
import { rename } from 'node:fs/promises';

// Real app rendering; controller inputs are simulated, recording has no audio track.
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
const context=await browser.newContext({viewport:{width:1920,height:1080},recordVideo:{dir:'/tmp/homeconsole-controller-test',size:{width:1920,height:1080}}});
await context.addInitScript(()=>{
  localStorage.setItem('homeconsole.preferences.v1',JSON.stringify({intro:false,volume:0,musicEnabled:true,musicFade:.5}));
  window.demoPad={index:0,id:'DualSense Wireless Controller',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};
  Object.defineProperty(navigator,'getGamepads',{value:()=>[window.demoPad]});
});
await context.addInitScript(library => {
  if (!localStorage.getItem("homeconsole.library.v1")) localStorage.setItem("homeconsole.library.v1", JSON.stringify(library));
}, fixtureLibrary);
const page=await context.newPage();
await page.goto('http://127.0.0.1:1420');
await page.getByRole('button',{name:/Slyker/}).click();
await page.waitForTimeout(1800);
await page.screenshot({path:'docs/media/accueil-interactif.png'});
await page.keyboard.press('ArrowRight'); await page.waitForTimeout(1800);
await page.keyboard.press('ArrowRight'); await page.waitForTimeout(1800);
await page.getByRole('button',{name:'Bibliothèque',exact:true}).click(); await page.waitForTimeout(1000);
await page.getByRole('button',{name:'Réglages',exact:true}).click();
await page.getByRole('button',{name:'Manettes & navigation',exact:true}).click();
await page.getByRole('button',{name:'Tester la manette',exact:true}).click();
const dialog=page.getByRole('dialog',{name:'Tester la manette'});
await expect(dialog).toBeVisible();
const canvas=dialog.locator('canvas'); await expect(canvas).toBeVisible();
await page.waitForTimeout(1400);
const box=await canvas.boundingBox();
const camera=new PerspectiveCamera(32,box.width/box.height,.1,100);
camera.position.set(0,-3,8); camera.lookAt(0,-.4,0); camera.updateMatrixWorld();
const point=new Vector3(2.25,.3,.44).applyMatrix4(new Matrix4().makeRotationX(-.1)).project(camera);
await canvas.click({position:{x:(point.x+1)*box.width/2,y:(1-point.y)*box.height/2}});
await expect(dialog.locator('.test-inspector')).toContainText('Rond');
await page.waitForTimeout(1200);
for (const button of [1,9,4,13,17]) {
  await page.evaluate(i=>{ window.demoPad.buttons[i]={pressed:true,value:1}; },button);
  await page.waitForTimeout(550);
  await page.evaluate(i=>{ window.demoPad.buttons[i]={pressed:false,value:0}; },button);
  await page.waitForTimeout(250);
}
await page.evaluate(()=>{
  window.demoAnimation=setInterval(()=>{
    const t=performance.now()/800;
    window.demoPad.axes=[Math.sin(t)*.8,Math.cos(t)*.8,Math.cos(t)*.4,Math.sin(t)*.4];
    window.demoPad.buttons[6]={pressed:false,value:(Math.sin(t)+1)/2};
  },50);
});
await page.waitForTimeout(2000);
await page.screenshot({path:'docs/media/test-manette.png'});
await page.waitForTimeout(2500);
await dialog.getByText('Gyroscope / Sixaxis',{exact:true}).scrollIntoViewIfNeeded();
await page.waitForTimeout(2200);
await page.evaluate(()=>{ clearInterval(window.demoAnimation); window.demoPad.axes=[0,0,0,0]; window.demoPad.buttons[6]={pressed:false,value:0}; });
await dialog.getByRole('heading',{name:'Tester la manette',exact:true}).scrollIntoViewIfNeeded();
await page.evaluate(()=>{for(const i of [8,9]) window.demoPad.buttons[i]={pressed:true,value:1};});
await expect(dialog).toHaveCount(0,{timeout:5000});
await page.waitForTimeout(800);
await page.evaluate(()=>{for(const b of window.demoPad.buttons) {b.value=0;b.pressed=false;}});
await page.waitForTimeout(500);
await page.getByRole('button',{name:'Accueil',exact:true}).click();
await page.waitForTimeout(1500);
const video=page.video();
await context.close();
await rename(await video.path(),'/tmp/homeconsole-controller-test/demo.webm');
await browser.close();
