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
  await page.locator('.boot-cinematic').click({force:true});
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
  await expect(page.locator('.boot-film')).toHaveCount(0);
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
  await expect(page.locator('.boot-origin')).toHaveClass(/origin-still/);
  await expect(page.locator('.boot-film')).toHaveCount(0);
  await expect(page.locator('.boot-still')).toBeVisible();
  await expect.poll(()=>page.locator('.boot-still').evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBe(1920);
  await page.keyboard.press('Enter');await expect(page.locator('.origin-scene')).toHaveAttribute('data-phase','intro');
  await expect(page.locator('.profile-card').first()).toBeFocused({timeout:12000});
});

test('startup waits for the stored mute setting before scheduling its signature',async({page})=>{
  await page.addInitScript(()=>{
    const w=window as any;w.starts=0;
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){if(this.closest('.boot-cinematic') && !this.muted && this.volume>0)w.starts++;return play.call(this);};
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

test('the bundled film plays at its native size, then releases its decoder',async({page})=>{
  await page.goto('/');
  const video=page.locator('.boot-film');
  await expect.poll(()=>video.evaluate((v:HTMLVideoElement)=>v.currentTime)).toBeGreaterThan(.4);
  expect(await video.evaluate((v:HTMLVideoElement)=>[v.videoWidth,v.videoHeight,v.paused])).toEqual([1920,1080,false]);
  await expect(page.locator('.profile-card').first()).toBeFocused({timeout:12000});
  await expect(video).toHaveCount(0);
});

test('a failed video uses the still and continues to the profile',async({page})=>{
  await page.route('**/intro-signal.mp4*',r=>r.request().resourceType()==='media'?r.abort():r.continue());
  await page.goto('/');await expect(page.locator('.boot-still')).toBeVisible();
  await expect.poll(()=>page.locator('.boot-still').evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('.profile-card').first()).toBeFocused({timeout:12000});
});

test('effects disabled and zero volume load neither the movie nor its audio',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem("homeconsole.preferences.v1",JSON.stringify({effects:false,volume:0})));
  const requests:string[]=[];
  page.on("request",r=>{if(r.resourceType()==="media" && /intro-signal\.(mp4|m4a)/.test(r.url()))requests.push(r.url());});
  await page.goto('/');await expect(page.locator('.boot-still')).toBeVisible();
  await expect(page.locator('.profile-card').first()).toBeFocused({timeout:12000});
  expect(requests).toEqual([]);
});

test('a software-decoded 4K display gets the lighter stream with the same duration',async({page})=>{
  await page.setViewportSize({width:3840,height:2160});
  await page.addInitScript(()=>Object.defineProperty(navigator,'mediaCapabilities',{value:{
    decodingInfo:async()=>({supported:true,smooth:true,powerEfficient:false})
  }}));
  await page.goto('/');
  const film=page.locator('.boot-film');
  await expect(film).toHaveAttribute('src',/intro-signal-30\.mp4/);
  await expect.poll(()=>film.evaluate((el:HTMLVideoElement)=>[el.videoWidth,el.videoHeight])).toEqual([1920,1080]);
  expect(await film.evaluate((el:HTMLVideoElement)=>el.duration)).toBeCloseTo(5.8,2);
  await expect(page.locator('.profile-card').first()).toBeFocused({timeout:12000});
});

test('autoplay denial keeps the picture moving and a gesture unlocks the current soundtrack',async({page})=>{
  await page.addInitScript(()=>{
    let unlocked=false;
    document.addEventListener('keydown',()=>{unlocked=true;},true);
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      if(this.classList.contains('boot-film') && !this.muted && !unlocked)
        return Promise.reject(new DOMException('Autoplay','NotAllowedError'));
      return play.call(this);
    };
  });
  await page.goto('/');
  const film=page.locator('.boot-film');
  await expect.poll(()=>film.evaluate((el:HTMLVideoElement)=>el.muted && !el.paused && el.currentTime>.2)).toBe(true);
  const before=await film.evaluate((el:HTMLVideoElement)=>el.currentTime);
  await page.keyboard.press('Space');
  await expect.poll(()=>film.evaluate((el:HTMLVideoElement)=>!el.muted && !el.paused && el.currentTime)).toBeGreaterThan(before);
});

test('le film remplit un écran ultra-large et conserve son ratio',async({page},info)=>{
  await page.setViewportSize({width:2520,height:1080});
  await page.goto('/');
  const film=page.locator('.boot-film');
  await expect(film).toHaveCSS('object-fit','cover');
  await expect.poll(()=>film.evaluate((el:HTMLVideoElement)=>el.currentTime)).toBeGreaterThan(1.25);
  const box=await film.boundingBox();
  expect(box?.width).toBe(2520);expect(box?.height).toBe(1080);
  await page.screenshot({path:info.outputPath('intro-ultralarge.png')});
});
