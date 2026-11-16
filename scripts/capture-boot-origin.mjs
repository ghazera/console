import {chromium,expect} from '@playwright/test';
import {rename,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
const context=await browser.newContext({viewport:{width:1920,height:1080},recordVideo:{dir:'/tmp/boot-origin',size:{width:1920,height:1080}}});
const page=await context.newPage();
await page.goto('http://127.0.0.1:1420');
await expect(page.locator('.boot-origin')).toBeVisible();
await page.waitForTimeout(2300);await page.screenshot({path:'docs/media/boot-origine-formation.png'});
await page.waitForTimeout(2200);await page.screenshot({path:'docs/media/boot-origine.png'});
await expect(page.getByRole('progressbar',{name:'Préparation de la console'})).toBeVisible();
await page.screenshot({path:'docs/media/boot-preparation.png'});
await expect(page.locator('.profile-card').first()).toBeFocused({timeout:12000});
await page.waitForTimeout(1500);
const video=page.video();await context.close();await rename(await video.path(),'/tmp/boot-origin/origine.webm');
// Render the exact original synth offline; Playwright video does not record system audio.
const audioPage=await browser.newPage();await audioPage.goto('http://127.0.0.1:1420');
const pcm=await audioPage.evaluate(async()=>{
  const {composeBoot}=await import('/src/bootSound.ts');
  const ac=new OfflineAudioContext(2,44100*7,44100);composeBoot(ac,ac.destination);
  const b=await ac.startRendering();return [Array.from(b.getChannelData(0)),Array.from(b.getChannelData(1))];
});
const count=pcm[0].length, wav=Buffer.alloc(44+count*4);
wav.write('RIFF',0);wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22);wav.writeUInt32LE(44100,24);wav.writeUInt32LE(176400,28);wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(count*4,40);
for(let i=0;i<count;i++)for(let c=0;c<2;c++)wav.writeInt16LE(Math.round(Math.max(-1,Math.min(1,pcm[c][i]))*32767),44+i*4+c*2);
await writeFile('/tmp/boot-origin/signature.wav',wav);await browser.close();
