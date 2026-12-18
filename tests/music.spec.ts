import { choose, adjust } from "./settings-helpers";
import { test, expect } from '@playwright/test';
test('real MP3 playback, fade/silence/playlist, independent volume and video inhibition', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('homeconsole.preferences.v1', JSON.stringify({intro:false, volume:0, musicFade:0.5, musicGap:0.5})));
  await page.goto('/');
  await page.getByRole('button', {name:/Slyker/}).click();
  const audio = page.locator('audio[data-homeconsole-music]');
  await expect(audio).toHaveAttribute('data-track','consoleambient');
  await expect(audio).toHaveAttribute('data-state','playing');
  await expect(page.locator('.music-indicator')).toHaveAttribute('data-audible','true');
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeGreaterThan(0.1);
  expect(await audio.evaluate((a: HTMLAudioElement) => a.loop)).toBe(true);
  await page.getByRole('button',{name:'Réglages',exact:true}).click();
  await page.getByRole('button',{name:'Interface & son',exact:true}).click();
  await page.getByRole('button',{name:'Musique & audio',exact:true}).click();
  await adjust(page,/Volume veille/,'35');
  await page.getByRole('button',{name:'Écran de veille',exact:true}).click();
  await page.getByRole('button',{name:/Aperçu de veille/}).click();
  await expect(audio).toHaveAttribute('data-phase','out');
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => [a.dataset.phase, a.volume]), {intervals:[30,60,100]}).toEqual(['gap',0]);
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
  await expect(page.locator('.music-indicator')).toHaveAttribute('data-audible','false');
  await page.evaluate(() => document.querySelector('video')!.remove());
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.paused)).toBe(false);
  await page.getByRole('button',{name:'Musique & audio',exact:true}).click();
  await choose(page,'Musique Activée','Désactivée');
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.paused)).toBe(true);
  await expect(audio).toHaveCount(1);
  await page.getByRole('button',{name:'Activer la musique',exact:true}).click();
  await expect(page.locator('.music-indicator')).toHaveAttribute('data-audible','true');
  await page.getByRole('button',{name:'Désactiver la musique',exact:true}).click();
  await expect(page.locator('.music-indicator')).toHaveAttribute('data-audible','false');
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
  await expect(audio).toHaveAttribute('data-state','awaiting-interaction',{timeout:12000});
  await page.waitForTimeout(300);
  expect(await audio.evaluate((a: HTMLAudioElement)=>a.paused)).toBe(true);
  await page.getByRole('button',{name:/Slyker/}).click();
  await expect(audio).toHaveAttribute('data-state','playing');
  expect(errors).toEqual([]);
});


test("les imports et le mélange sont réservés à la veille, y compris après redémarrage", async ({page}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("homeconsole.preferences.v1"))
      localStorage.setItem("homeconsole.preferences.v1", JSON.stringify({
        intro:false, musicFade:0.5, musicGap:0, wakeOnPress:true,
      }));
  });
  const button = (name: string | RegExp) => page.getByRole("button", {name, exact:typeof name === "string"});
  const audio = page.locator("audio[data-homeconsole-music]");
  const settings = async () => {
    await button("Réglages").click();
    await button("Interface & son").click();
    await button("Écran de veille").click();
  };
  const finishTrack = async () => {
    await expect(audio).toHaveAttribute("data-state","playing");
    await audio.evaluate((el: HTMLAudioElement) => { el.currentTime = el.duration - 0.1; });
  };
  await page.goto("/");
  await button("Slyker").click();
  await settings();
  await expect(audio).toHaveAttribute("data-track", "consoleambient");
  await button(/^Source musicale/).click();
  await button(/^Mixte/).click();
  await button("Appliquer").click();
  const picker = page.waitForEvent("filechooser");
  await button("Ajouter des morceaux").click();
  await (await picker).setFiles(["music/veille01.mp3", "music/veille02.mp3"]);
  await button("Commencer par veille02").click();
  await expect(button("Commencer par veille02")).toHaveAttribute("aria-pressed","true");
  await button("Terminer").click();
  await expect(button(/^Source musicale/)).toContainText("Mixte");
  await expect(audio).toHaveAttribute("data-track", "consoleambient");
  await expect(audio).toHaveJSProperty("loop", true);
  await button("Écouter en veille").click();
  await expect(audio).toHaveAttribute("src", /^blob:/);
  await expect(audio).toHaveAttribute("data-track", /^veille02\.mp3:/);
  await expect(page.locator(".night-track strong")).toHaveText("veille02");
  await finishTrack();
  await expect(audio).toHaveAttribute("data-track","veille01");
  await finishTrack();
  await expect(audio).toHaveAttribute("data-track", /^veille01\.mp3:/);
  await page.keyboard.press("Escape");
  await expect(audio).toHaveAttribute("data-track","consoleambient");
  await expect(button("Écouter en veille")).toBeFocused();
  await page.waitForTimeout(550);
  await choose(page, /^Source musicale/, /^Mes morceaux/);
  await page.reload();
  await settings();
  await expect(audio).toHaveAttribute("data-track","consoleambient");
  await expect(audio).toHaveAttribute("data-state","playing");
  await expect(button(/^Source musicale/)).toContainText("Mes morceaux");
  await button("Aperçu de veille").click();
  await expect(audio).toHaveAttribute("data-track", /^veille02\.mp3:/);
  await finishTrack();
  await expect(audio).toHaveAttribute("data-track", /^veille01\.mp3:/);
  await page.keyboard.press("Escape");
  await expect(audio).toHaveAttribute("data-track","consoleambient");
  await expect(button("Aperçu de veille")).toBeFocused();
  await page.waitForTimeout(550);
  await button(/^Mes morceaux/).click();
  for (const title of ["veille01", "veille02"]) {
    await button("Retirer " + title).click();
    await expect(button("Annuler")).toBeFocused();
    await button("Retirer").click();
    await expect(button("Commencer par " + title)).toHaveCount(0);
  }
  await button("Terminer").click();
  await expect(button(/^Source musicale/)).toContainText("Xeeron");
  await expect(audio).toHaveAttribute("data-track", "consoleambient");
});

test("une ancienne sélection personnelle et un fichier illisible ne perturbent pas l’accueil", async ({page}) => {
  await page.addInitScript(() => localStorage.setItem("homeconsole.preferences.v1",
    JSON.stringify({intro:false, musicSource:"personal",musicFade:0.5, musicGap:0, saverMusicVolume:40})));
  const button = (name: string | RegExp) => page.getByRole("button", {name, exact:typeof name === "string"});
  const audio = page.locator("audio[data-homeconsole-music]");
  await page.goto("/");
  await button("Slyker").click();
  await button("Réglages").click();
  await button("Interface & son").click();
  await button("Musique & audio").click();
  await expect(button(/^Source musicale/)).toContainText("Mes morceaux");
  await button(/^Mes morceaux/).click();
  const picker = page.locator(".songs-modal input");
  await picker.setInputFiles({name:"illisible.mp3",mimeType:"audio/mpeg", buffer:Buffer.from("invalid")});
  await expect(button("Commencer par illisible")).toBeVisible();
  await picker.setInputFiles("music/veille01.mp3");
  await expect(button("Commencer par veille01")).toBeVisible();
  await button("Commencer par illisible").click();
  await button("Terminer").click();
  await expect(audio).toHaveAttribute("data-track","consoleambient");
  await button("Écouter en veille").click();
  await expect(page.locator(".phase-sleeping .night-track strong")).toHaveText("veille01");
  await expect(audio).toHaveAttribute("src",/^blob:/);
  await expect(audio).toHaveJSProperty("loop",true);
  await expect(audio).toHaveJSProperty("volume",0.4);
  await expect.poll(() => page.getByRole("progressbar",{name:"Progression du morceau"})
    .evaluate((el:HTMLProgressElement)=>el.value)).toBeGreaterThan(0);
});

test("la minuterie coupe le son et se réarme sans interrompre le décor", async ({page}) => {
  await page.clock.install();
  await page.addInitScript(() => localStorage.setItem("homeconsole.preferences.v1", JSON.stringify({
    intro:false, wakeOnPress:true, musicFade:0.5, musicGap:0, saverClockStyle:"dial", saverDelay:1,
  })));
  const audio = page.locator("audio[data-homeconsole-music]");
  const button = (name:string) => page.getByRole("button",{name,exact:true});
  await page.goto("/");
  await button("Slyker").click();
  await button("Réglages").click();
  await button("Interface & son").click();
  await button("Écran de veille").click();
  await choose(page,/^Minuterie musicale/,/^15 min/);
  await expect(page.locator(".current-saver .clock-dial")).toBeVisible();
  await choose(page,/^Style de l’horloge/,"Pixels");
  await page.clock.fastForward(62000);
  await expect(page.locator(".screensaver .clock-pixel")).toBeVisible();
  await expect(audio).toHaveAttribute("data-track","veille01");
  await page.clock.fastForward(15*60000);
  await expect(audio).toHaveAttribute("data-state","paused");
  await expect(page.locator(".screensaver")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(audio).toHaveAttribute("data-track","consoleambient");
  await expect(page.locator(".screensaver")).toHaveCount(0);
  await page.clock.fastForward(63000);
  await expect(audio).toHaveAttribute("data-track","veille02");
});
