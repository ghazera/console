import { test, expect, type Page } from '@playwright/test';
import { PerspectiveCamera, Vector3, Matrix4 } from 'three';

async function enter(page: Page, sony = false) {
  await page.addInitScript(sony => {
    localStorage.setItem('homeconsole.preferences.v1', JSON.stringify({intro:false,musicEnabled:false,volume:0}));
    const w = window as any;
    w.pads = [0,1].map(index => ({index,id:sony ? 'DualSense Wireless Controller' : 'Xbox test',mapping:'standard',connected:true,
      axes:[0,0,0,0],buttons:Array.from({length:sony ? 18 : 17},()=>({pressed:false,value:0})),
      vibrationActuator:{playEffect:async (...args:any[])=>{ w.rumble=args; return 'complete'; }}
    }));
    Object.defineProperty(navigator,'getGamepads',{value:()=>w.pads.filter((p:any)=>p.connected)});
  }, sony);
  await page.goto('/');
  await page.getByRole('button',{name:/Slyker/}).click();
  await page.getByRole('dialog',{name:/Joueur 2/}).getByRole('button',{name:/Slyker/}).click();
  await page.getByRole('button',{name:'Réglages',exact:true}).click();
  await page.getByRole('button',{name:'Manettes & navigation',exact:true}).click();
  await page.getByRole('button',{name:'Tester la manette',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'Tester la manette'})).toBeVisible();
  await expect(page.locator('.test-buttons button')).toHaveCount(sony ? 18 : 17);
  await page.waitForTimeout(100);
}
async function input(page: Page, buttons:number[] = [], axes = [0,0,0,0], pad = 0) {
  await page.evaluate(({buttons,axes,pad})=>{
    const p=(window as any).pads[pad]; p.axes=axes;
    p.buttons.forEach((b:any,i:number)=>{b.value=buttons.includes(i) ? 1 : 0; b.pressed=!!b.value;});
  },{buttons,axes,pad});
  await page.waitForTimeout(120);
}

test('test mode captures physical navigation, raw axes and clicks without synthesizing input', async ({page})=>{
  await enter(page);
  const dialog=page.getByRole('dialog',{name:'Tester la manette'});
  const position=await dialog.evaluate(el=>el.scrollTop);
  // All navigation commands, including Start, B and right-stick scrolling, stay in the test.
  for (const button of [0,1,4,5,9,12,13,14,15]) {
    await input(page,[button],[.72,-.4,.65,.8]);
    await expect(dialog).toBeVisible();
    await expect(page.locator('.tab[aria-current="page"]')).toHaveText(/Réglages/);
    await expect(page.locator('.test-inspector strong')).toContainText(`#${button}`);
    expect(await dialog.evaluate(el=>el.scrollTop)).toBe(position);
    await input(page);
  }
  await input(page,[1,9],[0,0,0,1],1);
  await expect(dialog).toBeVisible();
  await expect(page.locator('.test-buttons button').nth(2)).toHaveAttribute('data-seen','false');
  await page.locator('.test-buttons button').nth(2).click();
  await expect(page.locator('.test-inspector strong')).toHaveText('X · #2');
  await expect(page.locator('.test-buttons button').nth(2)).toHaveAttribute('data-seen','false');
  await input(page,[],[.72,-.4,0,0]);
  await expect(page.locator('.test-axes')).toContainText('#0 0.72 · #1 -0.40');
  await page.evaluate(()=>{const b=(window as any).pads[0].buttons[6]; b.value=.42; b.pressed=false;});
  await expect(page.getByRole('meter',{name:'Valeur LT',exact:true})).toHaveAttribute('value','0.42');
  await expect(page.locator('.test-buttons button').nth(6)).toHaveAttribute('data-seen','true');
  await dialog.getByRole('button',{name:'Tester les vibrations',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>(window as any).rumble?.[0])).toBe('dual-rumble');
  await expect(page.getByText(/Commande de vibration terminée via Gamepad/)).toBeVisible();
  await expect(page.getByText(/Aucun test de mouvement n’est possible ici/)).toBeVisible();
  await input(page,[9]);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Tester la manette',exact:true})).toBeFocused();
  await page.waitForTimeout(500);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await input(page); await input(page,[],[0,0,0,0],1);
  await input(page,[1]);
  await expect(page.locator('.tab[aria-current="page"]')).toHaveText(/Accueil/);
});

test('physical exit needs a deliberate hold of both buttons and consumes held inputs',async({page})=>{
  await enter(page);
  await input(page,[8]); await page.waitForTimeout(2100);
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await input(page); await input(page,[8,9]);
  await page.waitForTimeout(800);
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await expect(page.getByRole('dialog')).toHaveCount(0,{timeout:3000});
  await page.waitForTimeout(600);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.tab[aria-current="page"]')).toHaveText(/Réglages/);
});

test('disconnect stays isolated and requires an explicit restart even with the same model',async({page})=>{
  await enter(page);
  await page.evaluate(()=>(window as any).pads[0].connected=false);
  await expect(page.getByRole('button',{name:'Reprendre après reconnexion'})).toBeVisible();
  await input(page,[1,9],[0,0,0,1],1);
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await page.evaluate(()=>(window as any).pads[0].connected=true);
  await expect(page.locator('.test-buttons button')).toHaveCount(0);
  await page.getByRole('button',{name:'Reprendre après reconnexion'}).click();
  await expect(page.locator('.test-buttons button')).toHaveCount(17);
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('PlayStation layout exposes real indices and the 3D buttons can be inspected by clicking',async({page})=>{
  await enter(page,true);
  const canvas=page.locator('.controller-test-modal canvas');
  await expect(canvas).toBeVisible();
  await page.waitForTimeout(300);
  const last=(await page.locator('.test-buttons button').last().boundingBox())!;
  const panel=(await page.getByRole('dialog',{name:'Tester la manette'}).boundingBox())!;
  expect(last.y+last.height,'All 18 controls must fit in the TV test view').toBeLessThan(panel.y+panel.height);
  const box=(await canvas.boundingBox())!;
  // Project the physical Circle button center through the scene camera, then use a real pointer click.
  const camera=new PerspectiveCamera(32,box.width/box.height,.1,100);
  camera.position.set(0,-3,8); camera.lookAt(0,-.4,0); camera.updateMatrixWorld();
  const point=new Vector3(2.25,.3,.44).applyMatrix4(new Matrix4().makeRotationX(-.1)).project(camera);
  await canvas.click({position:{x:(point.x+1)*box.width/2,y:(1-point.y)*box.height/2}});
  await expect(page.locator('.test-inspector strong')).toHaveText('Rond · #1');
  await expect(page.locator('.test-buttons button').nth(1)).toHaveAttribute('data-seen','false');
  await input(page,[17]);
  await expect(page.locator('.test-inspector strong')).toHaveText('Pavé tactile · #17');
  await expect(page.locator('.test-buttons button').nth(17)).toHaveAttribute('data-seen','true');
});
