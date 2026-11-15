import { test, expect } from '@playwright/test';
test('real MP3 playback, fade/silence/playlist, independent volume and video inhibition', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('homeconsole.preferences.v1', JSON.stringify({intro:false, volume:0, musicFade:0.5, musicGap:0.5})));
  await page.goto('/');
  await page.getByRole('button', {name:/Slyker/}).click();
  const audio = page.locator('audio[data-homeconsole-music]');
  await expect(audio).toHaveAttribute('data-track','consoleambient');
  await expect(audio).toHaveAttribute('data-state','playing');
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeGreaterThan(0.1);
  expect(await audio.evaluate((a: HTMLAudioElement) => a.loop)).toBe(true);
  await page.getByRole('button',{name:'Réglages',exact:true}).click();
  await page.getByRole('button',{name:'Interface & son',exact:true}).click();
  await page.getByRole('button',{name:/Volume veille/}).click();
  await page.getByRole('button',{name:/Aperçu de veille/}).click();
  await expect(audio).toHaveAttribute('data-phase','out');
  await expect(audio).toHaveAttribute('data-phase','gap');
  expect(await audio.evaluate((a: HTMLAudioElement) => a.volume)).toBe(0);
  await expect(audio).toHaveAttribute('data-track','veille01');
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.volume)).toBeCloseTo(0.35, 2);
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.duration)).toBeGreaterThan(1);
  await audio.evaluate((a: HTMLAudioElement) => { a.currentTime = a.duration - 0.1; });
  await expect(audio).toHaveAttribute('data-track','veille02');
  await page.keyboard.down('Escape');
  await expect(page.getByRole('region',{name:'Écran de veille'})).toHaveAttribute('data-phase','leaving');
  await page.keyboard.up('Escape');
  await expect(page.getByRole('region',{name:'Écran de veille'})).toHaveCount(0);
  await expect(audio).toHaveAttribute('data-track','consoleambient');
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.volume)).toBeCloseTo(0.25, 2);
  await page.evaluate(() => { const video=document.createElement('video'); Object.defineProperty(video,'paused',{get:()=>false}); document.body.append(video); });
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.paused)).toBe(true);
  await page.evaluate(() => document.querySelector('video')!.remove());
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.paused)).toBe(false);
  await page.getByRole('button',{name:'Musique Activée',exact:true}).click();
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.paused)).toBe(true);
  await expect(audio).toHaveCount(1);
});
test('autoplay rejection stays silent and retries only after interaction', async ({page}) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {
    localStorage.setItem('homeconsole.preferences.v1',JSON.stringify({intro:false,musicFade:0.5,musicGap:0}));
    const play = HTMLMediaElement.prototype.play;
    let rejected = false;
    HTMLMediaElement.prototype.play = function() {
      if (this instanceof HTMLAudioElement && !rejected) { rejected=true; return Promise.reject(new DOMException('Gesture required','NotAllowedError')); }
      return play.call(this);
    };
  });
  await page.goto('/');
  const audio = page.locator('audio[data-homeconsole-music]');
  await expect(audio).toHaveAttribute('data-state','awaiting-interaction');
  await page.waitForTimeout(300);
  expect(await audio.evaluate((a: HTMLAudioElement)=>a.paused)).toBe(true);
  await page.getByRole('button',{name:/Slyker/}).click();
  await expect(audio).toHaveAttribute('data-state','playing');
  expect(errors).toEqual([]);
});
