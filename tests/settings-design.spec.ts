import { test, expect, type Page } from '@playwright/test';
import { choose, adjust } from './settings-helpers';
async function enter(page:Page, pad=false) {
  await page.addInitScript(pad=>{
    if(!localStorage.getItem('homeconsole.preferences.v1')) localStorage.setItem('homeconsole.preferences.v1',JSON.stringify({intro:false,volume:0,musicEnabled:false}));
    if(pad) {
      const w=window as any;
      w.testPad={index:0,id:'DualSense Wireless Controller',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0})),vibrationActuator:{playEffect:async(kind:string,args:any)=>{w.rumble={kind,args};if(w.rejectRumble)throw new Error();return 'complete';}}};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[w.testPad]});
    }
  },pad);
  await page.goto('/');await page.getByRole('button',{name:/Slyker/}).click();
  await page.getByRole('button',{name:'Réglages',exact:true}).click();
}
async function tap(page:Page,index:number) {
  await page.evaluate(async i=>{
    const pad = (window as any).testPad;
    const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    // Hold for one input sample; slow rendering can turn a two-frame tap into a repeat.
    await frame();
    pad.buttons[i] = {pressed:true,value:1};
    await frame();
    pad.buttons[i] = {pressed:false,value:0};
    await frame();
  },index);
}
test('controller-only choices have cancel/apply, preserve focus and save a chosen profile and color',async({page})=>{
  await enter(page,true);
  await page.getByRole('button',{name:'Manettes & navigation',exact:true}).click();
  const savedProfile=await page.evaluate(()=>JSON.parse(localStorage.getItem('homeconsole.controllers.v1')||'{}')['1']?.profile??'');
  const opener=page.getByRole('button',{name:/Profil du joueur/});
  await opener.focus();await tap(page,0);
  await expect(page.getByRole('dialog',{name:'Profil du joueur'})).toBeVisible();
  await tap(page,15); // Move to another choice without applying it.
  await tap(page,0);
  const storage=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('homeconsole.controllers.v1')||'{}'));
  expect((await storage())['1']?.profile??'').toBe(savedProfile);
  await tap(page,1);
  await expect(page.getByRole('dialog')).toHaveCount(0);await expect(opener).toBeFocused();
  await choose(page,/Profil du joueur/,'Slyker');
  await choose(page,/Couleur du joueur/,'Violet');
  expect((await storage())['1'].color).toBe('#b89aff');
  expect((await storage())['1'].profile).toBeTruthy();
  await expect(page.getByRole('button',{name:/Couleur du joueur/})).toContainText('Violet');
});
test('numeric sliders use controller directions, never wrap and only persist after apply',async({page})=>{
  await enter(page,true);
  await page.getByRole('button',{name:'Interface & son',exact:true}).click();
  await page.getByRole('button',{name:'Musique & audio',exact:true}).click();
  await page.getByRole('button',{name:/Volume accueil/}).click();
  await expect(page.getByRole('slider',{name:'Volume accueil',exact:true})).toBeFocused();
  await tap(page,15);await tap(page,15);
  await expect(page.getByRole('slider')).toHaveValue('35');
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('homeconsole.preferences.v1')!).homeMusicVolume)).toBeUndefined();
  await page.getByRole('button',{name:'Appliquer',exact:true}).focus();await tap(page,0);
  await expect(page.getByRole('button',{name:/Volume accueil/})).toContainText('35 %');
  await page.getByRole('button',{name:/Volume accueil/}).click();
  await page.getByRole('slider').fill('100');await page.getByRole('slider').focus();await tap(page,15);
  await expect(page.getByRole('slider')).toHaveValue('100');await tap(page,1);
  await expect(page.getByRole('button',{name:/Volume accueil/})).toContainText('35 %');
});
test('screensaver gallery previews before committing and reduced motion freezes thumbnails',async({page})=>{
  await enter(page);
  await page.getByRole('button',{name:'Interface & son',exact:true}).click();
  await page.getByRole('button',{name:'Écran de veille',exact:true}).click();
  await page.getByRole('button',{name:/Ambiance Aurores/}).click();
  const dialog=page.getByRole('dialog',{name:'Ambiance',exact:true});
  await expect(dialog.locator('.saver-preview')).toHaveCount(14);
  await dialog.getByRole('button',{name:/Vagues lumineuses/}).click();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('homeconsole.preferences.v1')!).saverTheme)).toBeUndefined();
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect.poll(()=>dialog.locator('.choice-card[aria-pressed="true"] .saver-art svg').evaluate(svg=>svg.getAnimations({subtree:true}).length)).toBe(0);
  await dialog.getByRole('button',{name:'Appliquer',exact:true}).click();
  await page.getByRole('button',{name:'Aperçu de veille',exact:true}).click();
  await expect(page.getByRole('region',{name:'Écran de veille'})).toHaveClass(/saver-2/);
  await page.keyboard.down('Escape');await expect(page.getByRole('region',{name:'Écran de veille'})).toHaveCount(0);await page.keyboard.up('Escape');
  await expect(page.getByRole('button',{name:'Aperçu de veille',exact:true})).toBeFocused();
});
test('vibration controls send configured values and report unavailable hardware',async({page})=>{
  await enter(page,true);
  await page.getByRole('button',{name:'Manettes & navigation',exact:true}).click();
  await page.getByRole('button',{name:'Matériel',exact:true}).click();
  await adjust(page,/Intensité du test/,'55');await adjust(page,/Durée du test/,'600');
  await page.getByRole('button',{name:'Tester les vibrations',exact:true}).click();
  expect(await page.evaluate(()=>(window as any).rumble)).toEqual({kind:'dual-rumble',args:{duration:600,strongMagnitude:.55,weakMagnitude:.55}});
  await expect(page.getByText(/Le navigateur ne fournit pas la batterie/)).toBeVisible();
  await page.getByRole('button',{name:'Tester la manette',exact:true}).click();
  await expect(page.getByRole('dialog').getByText('Gyroscope / Sixaxis',{exact:true})).toBeVisible();
  await page.keyboard.press('Escape');
  await page.evaluate(()=>(window as any).rejectRumble=true);
  await page.getByRole('button',{name:'Tester les vibrations',exact:true}).click();
  await expect(page.getByRole('status')).toContainText('Vibration non disponible');
});
test('native battery distinguishes unknown, wired, charging and empty; legacy backend stays supported',async({page})=>{
  await page.addInitScript(()=>{
    const w=window as any;
    if(!localStorage.getItem('homeconsole.preferences.v1')) localStorage.setItem('homeconsole.preferences.v1',JSON.stringify({intro:false,volume:0,musicEnabled:false,rememberProfile:false}));
    w.nativePads=[{id:1,name:'Pad inconnu',is_connected:true},{id:2,name:'Pad filaire',is_connected:true,power:{state:'wired'}},{id:3,name:'Pad vide',is_connected:true,power:{state:'discharging',percent:0}},{id:4,name:'Pad en charge',is_connected:true,power:{state:'charging',percent:83}},{id:5,name:'Pad invalide',is_connected:true,power:{state:'charging',percent:255}}];
    w.__TAURI_INTERNALS__={transformCallback:()=>1,invoke:async(cmd:string)=>{
      if(cmd==='get_library')return {games:[],emulators:[],profiles:[{id:'native-player',name:'Joueur',avatar:0,created_at:1}],last_profile_id:'native-player',settings:{sound_enabled:false,rawg_api_key:null}};
      if(cmd==='get_native_gamepads')return structuredClone(w.nativePads);
      if(cmd==='get_running'||cmd==='controller_devices')return [];
      if(cmd==='plugin:event|listen')return 1;
    }};
    w.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener:()=>{}};
  });
  await page.goto('/');
  await page.getByRole('dialog',{name:'Choisir un profil'}).getByRole('button',{name:/Joueur/}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button',{name:'Réglages',exact:true}).click();
  await page.getByRole('button',{name:'Manettes & navigation',exact:true}).click();
  await expect(page.locator('.power-card')).toHaveCount(5);
  await expect(page.locator('.power-card').filter({hasText:'Pad inconnu'})).toContainText('Niveau non communiqué');
  await expect(page.locator('.power-card').filter({hasText:'Pad filaire'})).toContainText('Alimentation filaire');
  await expect(page.getByRole('meter',{name:'Batterie Pad vide 3'})).toHaveAttribute('value','0');
  await expect(page.getByRole('meter',{name:'Batterie Pad en charge 4'})).toHaveAttribute('value','83');
  await expect(page.locator('.power-card').filter({hasText:'Pad invalide'})).toContainText('Niveau non communiqué');
  await page.evaluate(()=>(window as any).nativePads.pop());
  await expect(page.locator('.power-card')).toHaveCount(4,{timeout:7000});
});
test('audio output uses exposed devices, decodes the stereo test and handles a refused route',async({page})=>{
  await page.addInitScript(()=>{
    const w=window as any;w.routes=[];
    HTMLMediaElement.prototype.setSinkId=async function(id:string){if(id==='blocked'||(id==='pad-speaker'&&w.unplugged))throw new DOMException('Denied','NotAllowedError');w.routes.push(id);};
    navigator.mediaDevices.enumerateDevices=async()=>[
      {deviceId:'pad-speaker',label:'Haut-parleur DualSense',kind:'audiooutput'},
      {deviceId:'blocked',label:'Sortie refusée',kind:'audiooutput'},
      {deviceId:'mic',label:'Microphone',kind:'audioinput'},
    ] as MediaDeviceInfo[];
    navigator.mediaDevices.getUserMedia=async()=>{throw new Error('Microphone must not be requested');};
  });
  await enter(page);
  await page.getByRole('button',{name:'Interface & son',exact:true}).click();
  await page.getByRole('button',{name:'Musique & audio',exact:true}).click();
  await page.getByRole('button',{name:'Actualiser les sorties',exact:true}).click();
  await choose(page,/Sortie audio Sortie système/,'Haut-parleur DualSense');
  expect(await page.evaluate(()=>(window as any).routes)).toContain('pad-speaker');
  await page.getByRole('button',{name:'Tester la sortie audio',exact:true}).click();
  await expect(page.getByRole('status')).toContainText('Test sonore terminé');
  await page.getByRole('button',{name:/Sortie audio Haut-parleur DualSense/}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Sortie refusée',exact:true}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Appliquer',exact:true}).click();
  await expect(page.getByRole('dialog')).toHaveCount(1);
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('homeconsole.audio-output.v1')!).id)).toBe('pad-speaker');
  await page.keyboard.press('Escape');
  await page.evaluate(()=>{(window as any).unplugged=true;navigator.mediaDevices.dispatchEvent(new Event('devicechange'));});
  await expect(page.getByText('La sortie choisie n’est plus accessible.',{exact:false})).toBeVisible();
  expect(await page.evaluate(()=>(window as any).routes.at(-1))).toBe('');
});

test('six landscape screensavers animate, preserve their IDs and respect reduced motion',async({page})=>{
  test.setTimeout(105000);
  await enter(page);
  await page.getByRole('button',{name:'Interface & son',exact:true}).click();
  await page.getByRole('button',{name:'Écran de veille',exact:true}).click();
  for(const [id,name] of [[0,'Aurores'],[1,'Constellation'],[2,'Vagues lumineuses'],[3,'Dunes d’or'],[4,'Sanctuaire'],[5,'Abysses']] as const) {
    await choose(page,/^Ambiance /,new RegExp(`^${name}`));
    await page.getByRole('button',{name:'Aperçu de veille',exact:true}).click();
    const saver=page.getByRole('region',{name:'Écran de veille'});
    await expect(saver).toHaveClass(new RegExp(`saver-${id}`));
    await expect(saver).toHaveAttribute('data-phase','sleeping');
    const art = saver.locator('.saver-art svg');
    const movement = () => art.evaluate(svg => svg.getAnimations({subtree:true})
      .filter(a => a.playState === 'running').map(a => a.currentTime));
    const before = await movement();
    expect(before.length).toBeGreaterThan(0);
    await expect.poll(movement).not.toEqual(before);
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect.poll(movement).toEqual([]);
    await page.keyboard.down('Escape');await expect(saver).toHaveCount(0);await page.keyboard.up('Escape');
    await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForTimeout(600);
  }
  await choose(page,/Animation de veille/,'Désactivée');
  await page.getByRole('button',{name:'Aperçu de veille',exact:true}).click();
  await expect(page.getByRole('region',{name:'Écran de veille'}).locator('.saver-art .scene-stars').first()).toHaveCSS('animation-name','none');
  await page.keyboard.down('Escape');await expect(page.getByRole('region',{name:'Écran de veille'})).toHaveCount(0);await page.keyboard.up('Escape');
  await page.reload();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('homeconsole.preferences.v1')!).saverTheme)).toBe(5);
});

test('settings never leave text over Home, including rapid page changes',async({page})=>{
  await enter(page,true);
  await page.evaluate(()=>{
    (window as any).leakedSettings=false;
    new MutationObserver(()=>{
      if(document.querySelector('.departure.settings, .departure .settings-section-heading')) (window as any).leakedSettings=true;
    }).observe(document.body,{childList:true,subtree:true});
  });
  for(let i=0;i<3;i++) {
    await page.getByRole('button',{name:'Manettes & navigation',exact:true}).click();
    await page.getByRole('button',{name:'Accueil',exact:true}).click();
    await expect(page.locator('.home')).toBeVisible();
    await page.getByRole('button',{name:'Réglages',exact:true}).click();
  }
  expect(await page.evaluate(()=>(window as any).leakedSettings)).toBe(false);
  await expect(page.getByText('Votre console, à votre rythme.')).toHaveCount(0);
});

test('navigation haptics use the host actuator, can be disabled and tolerate refusal',async({page})=>{
  await enter(page,true);
  await page.keyboard.press('ArrowDown');
  expect(await page.evaluate(()=>(window as any).rumble)).toBeUndefined();
  await tap(page,13);
  expect(await page.evaluate(()=>(window as any).rumble)).toEqual({kind:'dual-rumble',args:{duration:60,strongMagnitude:.075,weakMagnitude:.15}});
  await page.getByRole('button',{name:'Manettes & navigation',exact:true}).click();
  await page.getByRole('button',{name:'Matériel',exact:true}).click();
  await adjust(page,/Retour haptique des menus/,'0');
  await page.evaluate(()=>delete (window as any).rumble);
  await tap(page,13);
  expect(await page.evaluate(()=>(window as any).rumble)).toBeUndefined();
  await adjust(page,/Retour haptique des menus/,'25');
  await page.evaluate(()=>(window as any).rejectRumble=true);
  await page.getByRole('button',{name:'Accueil',exact:true}).click();
  await expect(page.getByRole('button',{name:'Accueil',exact:true})).toBeFocused();
  await expect(page.locator('[data-focus-scope="home"]')).toBeVisible();
  await tap(page,13);await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused();
  await tap(page,15);
  await expect(page.locator('[data-nav-id="recent-demo-1"]')).toBeFocused();
  expect(await page.evaluate(()=>(window as any).rumble.args.weakMagnitude)).toBe(.25);
});

test('lecture TV persistante et réglages navigables à distance',async({page},info)=>{
  await page.setViewportSize({width:1920,height:1080});
  await enter(page);
  await page.getByRole('button',{name:'Interface & son',exact:true}).click();
  const row=page.getByRole('button',{name:/Distance de lecture/});
  await choose(page,/Distance de lecture/,/Téléviseur/);
  await expect(page.locator('html')).toHaveAttribute('data-display','tv');
  await row.focus();
  await page.screenshot({path:info.outputPath('reglages-televiseur.png')});
  await page.keyboard.press('ArrowDown');
  await expect(row).not.toBeFocused();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-display','tv');
});

test("la palette sélectionnée s’applique après confirmation et persiste", async ({page}) => {
  await enter(page);
  await page.getByRole("button",{name:"Interface & son",exact:true}).click();
  const root = page.locator("html");
  const button = page.getByRole("button",{name:/^Palette de la console/});
  await button.click();
  await page.getByRole("button",{name:"Sakura",exact:true}).click();
  await page.keyboard.press("Escape");
  await expect(root).toHaveAttribute("data-theme","original");
  await expect(button).toBeFocused();
  await choose(page,/^Palette de la console/,"Iris");
  await expect(root).toHaveAttribute("data-theme","iris");
  await page.reload();
  await expect(root).toHaveAttribute("data-theme","iris");
  expect(await root.evaluate(el=>getComputedStyle(el).getPropertyValue("--accent").trim())).toBe("#d1aeff");
});
