import { choose } from "./settings-helpers";
import { test, expect, type Page } from '@playwright/test';

async function enter(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('homeconsole.preferences.v1', JSON.stringify({intro:false, musicEnabled:false, volume:0}));
    const clear = CanvasRenderingContext2D.prototype.clearRect;
    (window as any).sceneDraws = 0;
    CanvasRenderingContext2D.prototype.clearRect = function(...args) {
      if (this.canvas.closest('.living-backdrop')) (window as any).sceneDraws++;
      return clear.apply(this, args);
    };
  });
  await page.goto('/');
  await page.getByRole('button',{name:/Slyker/}).click();
  await expect(page.locator('.living-backdrop canvas')).toHaveAttribute('data-motion','running');
}
async function visibleMotion(page: Page) {
  // Freeze CSS animations so only the new rendered scene can change these pixels.
  const style = await page.addStyleTag({content:'*, *::before, *::after { animation-play-state: paused !important; }'});
  const area = {x:1400,y:610,width:450,height:350};
  const before = await page.screenshot({clip:area});
  await page.waitForTimeout(1200);
  const after = await page.screenshot({clip:area});
  const changed = await page.evaluate(async ([first, second]) => {
    const read = async (data: string) => {
      const img = new Image(); img.src = `data:image/png;base64,${data}`; await img.decode();
      const canvas = document.createElement('canvas'); canvas.width=img.width; canvas.height=img.height;
      const ctx=canvas.getContext('2d')!; ctx.drawImage(img,0,0);
      return ctx.getImageData(0,0,img.width,img.height).data;
    };
    const a=await read(first), b=await read(second);
    let changed=0;
    for (let i=0;i<a.length;i+=4) if (Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>5) changed++;
    return changed/(a.length/4);
  }, [before.toString('base64'),after.toString('base64')]);
  expect(changed, 'Visible background must move, not just an obscured canvas').toBeGreaterThan(.025);
  await style.evaluate(el=>el.remove());
}

test('background visibly flows without artwork and leaves controls stable', async ({page}) => {
  await page.route('**/library_hero.jpg', route=>route.abort());
  await enter(page);
  const button=page.locator('[data-nav-id="favorites-demo-0"]');
  await expect(button).toBeFocused();
  const before=await button.boundingBox();
  await visibleMotion(page);
  expect(await button.boundingBox()).toEqual(before);
  await expect(button).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-nav-id="favorites-demo-2"]')).toBeFocused();
});

test('loaded artwork keeps priority while motion remains visible around it', async ({page}) => {
  await page.route('**/library_hero.jpg', route=>route.fulfill({path:'src/assets/hero.png',contentType:'image/png'}));
  await enter(page);
  const art=page.locator('.hero-stage .art-current');
  await expect(page.locator('.hero-stage .cinematic-art')).toHaveAttribute('data-art-ready','true');
  await expect(art).toHaveAttribute('src',/cdn.cloudflare.steamstatic.com/);
  await expect(art).toHaveCSS('opacity','1');
  await visibleMotion(page);
  const style=await page.addStyleTag({content:'*, *::before, *::after { animation-play-state: paused !important; }'});
  const box=(await page.locator('.hero-stage').boundingBox())!;
  // Hero has a negative top margin and is clipped by the scrollable home viewport.
  const home=(await page.locator('.home').boundingBox())!;
  const clip={x:Math.floor(box.x+box.width*.72),y:Math.ceil(Math.max(box.y,home.y)+2),width:250,height:25};
  await page.waitForTimeout(100);
  const before=await page.screenshot({clip});
  await page.waitForTimeout(1200);
  expect((await page.screenshot({clip})).equals(before),'Loaded Hero edge must hide the moving background').toBe(true);
  await style.evaluate(el=>el.remove());
});

test('selection details and tab marker animate without moving controls and respect reduced motion',async({page})=>{
  await enter(page);
  await page.keyboard.press('ArrowRight');
  const selected=page.locator('[data-nav-id="favorites-demo-2"]');
  await expect(selected).toBeFocused();
  await expect(selected.locator('.card-reflection')).toHaveCSS('animation-name','card-reflect');
  const box=await selected.boundingBox();
  await page.waitForTimeout(900);
  expect(await selected.boundingBox()).toEqual(box);
  await expect(page.locator('.hero-info .meta-line')).toHaveCSS('opacity','1');
  const marker=page.locator('.tab-indicator');
  const initial=await marker.boundingBox();
  await page.getByRole('button',{name:'Bibliothèque',exact:true}).click();
  await page.waitForTimeout(450);
  const next=(await marker.boundingBox())!;
  expect(next.x).toBeGreaterThan(initial!.x);
  const tab=(await page.locator('.tab[aria-current="page"]').boundingBox())!;
  expect(Math.abs(next.x+next.width/2-tab.x-tab.width/2)).toBeLessThan(1);
  await page.emulateMedia({reducedMotion:'reduce'});
  expect(await marker.evaluate(el=>parseFloat(getComputedStyle(el).transitionDuration))).toBeLessThan(.001);
  await page.getByRole('button',{name:'Accueil',exact:true}).click();
  await expect(page.locator('.hero-info .meta-line')).toHaveCSS('animation-name','none');
});

test('renderer pauses for menus, hidden window and reduced motion; the same scene continues across pages', async ({page}) => {
  await enter(page);
  const canvas=page.locator('.living-backdrop canvas');
  await page.keyboard.press('h');
  await expect(canvas).toHaveAttribute('data-motion','paused');
  const paused=await page.evaluate(()=>(window as any).sceneDraws);
  await page.waitForTimeout(350);
  expect(await page.evaluate(()=>(window as any).sceneDraws)).toBe(paused);
  await page.keyboard.press('Escape');
  await expect(canvas).toHaveAttribute('data-motion','running');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(canvas).toHaveAttribute('data-motion','paused');
  await expect(page.locator('.home .portrait-stage')).toHaveCSS('animation-name','none');
  const still=await canvas.evaluate((c: HTMLCanvasElement)=>c.toDataURL());
  await page.waitForTimeout(350);
  expect(await canvas.evaluate((c: HTMLCanvasElement)=>c.toDataURL())).toBe(still);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(()=> { Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); document.dispatchEvent(new Event('visibilitychange')); });
  await expect(canvas).toHaveAttribute('data-motion','paused');
  await page.evaluate(()=> { delete (document as any).hidden; document.dispatchEvent(new Event('visibilitychange')); });
  await expect(canvas).toHaveAttribute('data-motion','running');
  await page.getByRole('button',{name:'Bibliothèque',exact:true}).click();
  await expect(canvas).toHaveCount(1);
  await expect(canvas).toHaveAttribute('data-motion','running');
  const start=await page.evaluate(()=>(window as any).sceneDraws);
  await page.waitForTimeout(350);
  expect(await page.evaluate(()=>(window as any).sceneDraws)).toBeGreaterThan(start);

});

test('4K rendering remains bounded in size and cadence', async ({page}) => {
  await page.setViewportSize({width:3840,height:2160});
  await enter(page);
  const size=await page.locator('.living-backdrop canvas').evaluate((c: HTMLCanvasElement)=>c.width*c.height);
  expect(size).toBeLessThanOrEqual(1280*800);
  const start=await page.evaluate(()=>({count:(window as any).sceneDraws,time:performance.now()}));
  await page.waitForTimeout(1500);
  const end=await page.evaluate(()=>({count:(window as any).sceneDraws,time:performance.now()}));
  expect(end.count-start.count).toBeGreaterThan(3);
  expect((end.count-start.count)/((end.time-start.time)/1000)).toBeLessThanOrEqual(31);
});

test('discreet mode freezes the scenery without freezing the appearance of titles', async ({page}) => {
  await enter(page);
  await page.getByRole('button',{name:'Réglages',exact:true}).click();
  await page.getByRole('button',{name:'Interface & son',exact:true}).click();
  await choose(page,/Éclairage d’ambiance Activé/,'Discret');
  await page.getByRole('button',{name:'Accueil',exact:true}).click();
  await expect(page.locator('.living-backdrop canvas')).toHaveAttribute('data-motion','paused');
  await expect(page.locator('.hero-info')).toHaveCSS('opacity','1');
  await expect(page.locator('.home-title')).toHaveCSS('opacity','1');
  await page.getByRole('button',{name:'Détails',exact:true}).click();
  await expect(page.locator('.detail-title')).toBeVisible();
});

test('the visible world flows on Library, Add and Settings without replacing its canvas',async({page})=>{
  await enter(page);
  await page.locator('.living-backdrop canvas').evaluate(c=>c.setAttribute('data-instance','same'));
  for(const name of ['Bibliothèque','Ajouter','Réglages']) {
    await page.getByRole('button',{name,exact:true}).click();
    const canvas=page.locator('.living-backdrop canvas');
    await expect(canvas).toHaveAttribute('data-instance','same');
    await expect(canvas).toHaveAttribute('data-motion','running');
    await page.waitForTimeout(900);
    const before=await page.screenshot({clip:{x:1040,y:15,width:300,height:75}});
    await page.waitForTimeout(1200);
    expect((await page.screenshot({clip:{x:1040,y:15,width:300,height:75}})).equals(before),`${name} must show actual movement`).toBe(false);
  }
});

test('card reflection changes pixels inside the cover while leaving its exterior untouched',async({page})=>{
  await enter(page);
  const cover=page.locator('[data-nav-id="favorites-demo-0"] .cover');
  await page.waitForTimeout(700);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});
  await page.addStyleTag({content:'*, *::before, *::after { animation-play-state: paused !important; transition: none !important; }'});
  const box=(await cover.boundingBox())!;
  const clip={x:Math.floor(box.x)-24,y:Math.floor(box.y)-24,width:Math.ceil(box.width)+48,height:Math.ceil(box.height)+48};
  const reflection=cover.locator('.card-reflection');
  await reflection.evaluate(el=>{for(const a of el.getAnimations())a.currentTime=0;});
  const first=await page.screenshot({clip});
  await reflection.evaluate(el=>{for(const a of el.getAnimations())a.currentTime=240;});
  const second=await page.screenshot({clip});
  const difference=await page.evaluate(async({a,b,box,clip})=>{
    const read=async(data:string)=>{const img=new Image();img.src=`data:image/png;base64,${data}`;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d')!;ctx.drawImage(img,0,0);return ctx.getImageData(0,0,c.width,c.height).data;};
    const aa=await read(a),bb=await read(b);let inside=0,outside=0;
    for(let y=0;y<clip.height;y++)for(let x=0;x<clip.width;x++) {
      const i=(y*clip.width+x)*4;
      if(Math.max(Math.abs(aa[i]-bb[i]),Math.abs(aa[i+1]-bb[i+1]),Math.abs(aa[i+2]-bb[i+2]))<2)continue;
      const px=x+clip.x,py=y+clip.y;
      if(px>box.x+12&&px<box.x+box.width-12&&py>box.y+12&&py<box.y+box.height-12)inside++;
      if(px<box.x-8||px>box.x+box.width+8||py<box.y-8||py>box.y+box.height+8)outside++;
    }
    return {inside,outside};
  },{a:first.toString('base64'),b:second.toString('base64'),box,clip});
  expect(difference.inside).toBeGreaterThan(10);
  expect(difference.outside).toBe(0);
});
