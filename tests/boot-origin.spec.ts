import {test,expect} from '@playwright/test';

test('boot cannot be skipped and preparation really loads deferred screens before opening profiles',async({page})=>{
  let release!:()=>void;const gate=new Promise<void>(resolve=>release=resolve);let requested=false;
  await page.route('**/src/pages/Settings.tsx*',async route=>{requested=true;await gate;await route.continue();});
  await page.addInitScript(()=>{
    localStorage.setItem('homeconsole.preferences.v1',JSON.stringify({intro:false,volume:0}));
    const w=window as any;w.pad={index:0,id:'Xbox',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};
    Object.defineProperty(navigator,'getGamepads',{value:()=>[w.pad]});
  });
  await page.goto('/');
  await expect(page.locator('.origin-scene')).toHaveAttribute('data-phase','intro');
  await page.keyboard.press('Enter');await page.keyboard.press('Escape');await page.keyboard.press('h');
  await page.locator('.origin-wordmark').click({force:true});
  await page.evaluate(async()=>{(window as any).pad.buttons[0]={pressed:true,value:1};await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);(window as any).pad.buttons[0]={pressed:false,value:0};});
  await expect(page.locator('.origin-scene')).toHaveAttribute('data-phase','intro');
  expect(requested).toBe(false);
  await expect(page.getByRole('button',{name:/Passer/})).toHaveCount(0);
  await expect(page.getByRole('progressbar',{name:'Préparation de la console'})).toBeVisible({timeout:8000});
  const centerOffset = () => page.locator('.origin-preparation > span').evaluate(el => {
    const r = el.getBoundingClientRect();
    return Math.abs(r.left + r.width / 2 - innerWidth / 2);
  });
  expect(await centerOffset()).toBeLessThan(1);
  await expect.poll(()=>requested).toBe(true);
  await page.waitForTimeout(1300);
  await expect(page.locator('.origin-scene')).toHaveAttribute('data-phase','preparing');
  await expect(page.locator('.profile-card')).toHaveCount(0);
  expect(await centerOffset()).toBeLessThan(1);
  await page.screenshot({path:'test-results/boot-preparation-centree.png'});
  release();
  await expect(page.locator('.profile-card').first()).toBeFocused({timeout:10000});
  await expect(page.locator('.boot-sculpture canvas')).toHaveCount(0);
});

test('a failed component stays recoverable without pretending the console is ready',async({page})=>{
  let fail=true;
  await page.route('**/src/pages/Library.tsx*',route=>fail?route.abort():route.continue());
  await page.goto('/');
  await expect(page.getByText('La préparation a échoué.')).toBeVisible({timeout:12000});
  await expect(page.locator('.profile-card')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('.boot-origin')).toBeVisible();
  fail=false;await page.getByRole('button',{name:'Relancer',exact:true}).click();
  await expect(page.locator('.profile-card').first()).toBeFocused({timeout:15000});
});

test('reduced motion keeps the identity still, bounded and non-skippable',async({page})=>{
  await page.setViewportSize({width:3840,height:2160});await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const canvas=page.locator('.boot-sculpture canvas');
  await expect(page.locator('.boot-origin')).toHaveClass(/origin-still/);
  const dimensions=await canvas.evaluate((el:HTMLCanvasElement)=>({width:el.width,height:el.height,frame:el.dataset.frame}));
  expect(dimensions.width).toBeLessThanOrEqual(720);expect(dimensions.height).toBeLessThanOrEqual(560);
  await page.waitForTimeout(200);await expect(canvas).toHaveAttribute('data-frame',dimensions.frame!);
  await page.keyboard.press('Enter');await expect(page.locator('.origin-scene')).toHaveAttribute('data-phase','intro');
  await expect(page.locator('.origin-wordmark')).toHaveCSS('animation-name','none');
  await expect(page.locator('.profile-card').first()).toBeFocused({timeout:12000});
});

test('startup waits for the stored mute setting before scheduling its signature',async({page})=>{
  await page.addInitScript(()=>{
    const w=window as any;w.starts=0;
    const create=AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator=function(){const osc=create.call(this),start=osc.start.bind(osc);osc.start=(at?:number)=>{w.starts++;start(at);};return osc;};
    w.__TAURI_INTERNALS__={transformCallback:()=>1,invoke:async(cmd:string)=>{
      if(cmd==='get_library')return new Promise(resolve=>w.releaseLibrary=()=>resolve({games:[],emulators:[],profiles:[{id:'p',name:'Joueur',avatar:0,created_at:1}],last_profile_id:null,settings:{sound_enabled:false,rawg_api_key:null}}));
      if(cmd==='get_running'||cmd==='get_native_gamepads')return [];
      if(cmd==='plugin:event|listen')return 1;
    }};
    w.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener:()=>{}};
  });
  await page.goto('/');await expect(page.locator('.boot-origin')).toBeVisible();
  await page.keyboard.press('Space');await page.waitForTimeout(250);
  expect(await page.evaluate(()=>(window as any).starts)).toBe(0);
  await page.evaluate(()=>(window as any).releaseLibrary());
  await expect(page.locator('.profile-card').first()).toBeFocused({timeout:12000});
  expect(await page.evaluate(()=>(window as any).starts)).toBe(0);
});

test('the sculpture moves in WebGL and survives loss of the graphics context',async({page})=>{
  await page.goto('/');
  await expect(page.locator('.boot-sculpture')).toHaveAttribute('data-renderer','webgl');
  const canvas=page.locator('.boot-sculpture canvas');
  const before=await canvas.screenshot();await page.waitForTimeout(700);
  expect((await canvas.screenshot()).equals(before)).toBe(false);
  await canvas.evaluate((el:HTMLCanvasElement)=>el.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext());
  await expect(page.locator('.boot-sculpture')).toHaveAttribute('data-renderer','vector');
  await expect(page.locator('.sculpture-fallback')).toBeVisible();
  await expect(page.locator('.profile-card').first()).toBeFocused({timeout:12000});
});

test('startup remains available without WebGL',async({page})=>{
  await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(kind:any,...args:any[]){return kind==='webgl'?null:(get as any).call(this,kind,...args);} as any;
  });
  await page.goto('/');await expect(page.locator('.boot-sculpture')).toHaveAttribute('data-renderer','vector');
  await expect(page.locator('.sculpture-fallback')).toBeVisible();
  await expect(page.locator('.profile-card').first()).toBeFocused({timeout:12000});
});
