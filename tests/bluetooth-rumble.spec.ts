import {test,expect,type Page} from '@playwright/test';
test.use({video:{mode:'on',size:{width:1280,height:720}}});
async function tap(page:Page,index:number) {
  await page.evaluate(async index => {
    const button = (window as any).pad.buttons[index];
    const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    await frame();
    button.pressed = true;
    button.value = 1;
    // Give the input loop exactly one sample. A second sample can legitimately
    // repeat a direction if software-rendered frames take longer than the repeat delay.
    await frame();
    button.pressed = false;
    button.value = 0;
    await frame();
  },index);
}
async function settings(page:Page,native:boolean){
  await page.addInitScript(native=>{
    const w=window as any;w.effects=[];w.nativePulses=[];w.leds=[];
    localStorage.setItem('homeconsole.preferences.v1',JSON.stringify({volume:0,musicEnabled:false,rememberProfile:false}));
    w.pad={index:0,id:'DualShock 4',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};
    if(!native){let finish:((s:string)=>void)|undefined;w.pad.vibrationActuator={playEffect:async(_:string,p:any)=>{w.effects.push(p);finish?.('preempted');return new Promise(resolve=>{finish=resolve;setTimeout(()=>{if(finish===resolve){finish=undefined;resolve('complete');}},p.duration);});}};}
    Object.defineProperty(navigator,'getGamepads',{value:()=>[w.pad]});
    if(native){w.__TAURI_INTERNALS__={transformCallback:()=>1,invoke:async(cmd:string,args:any)=>{
      if(cmd==='get_library')return {games:[],emulators:[],profiles:[{id:'p',name:'Joueur',avatar:0,created_at:1}],last_profile_id:'p',settings:{sound_enabled:true}};
      if(cmd==='get_running'||cmd==='get_native_gamepads')return [];
      if(cmd==='controller_devices')return [{path:'ds4-bt',name:'DualShock 4',transport:'Bluetooth',led:true,rumble:true}];
      if(cmd==='set_controller_led'){w.leds.push(args);return;}
      if(cmd==='rumble_controller'){w.nativePulses.push(args);if(w.denyHid)throw new Error('Accès HID refusé');await new Promise(r=>setTimeout(r,args.duration));return;}
      if(cmd==='plugin:event|listen')return 1;
    }};w.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener:()=>{}};}
  },native);
  await page.goto('/');await page.getByRole('dialog',{name:'Choisir un profil'}).getByRole('button',{name:native?/Joueur/:/Slyker/}).click();
  await page.getByRole('button',{name:'Réglages',exact:true}).click();await page.getByRole('button',{name:'Manettes & navigation',exact:true}).click();
}
test('confirm haptic cannot preempt a manual browser vibration test',async({page})=>{
  await settings(page,false);await page.getByRole('button',{name:'Matériel',exact:true}).click();
  const button=page.getByRole('button',{name:'Tester les vibrations',exact:true});await button.focus();await tap(page,0);
  await expect(page.locator('.toasts')).toContainText('Commande terminée');
  expect(await page.evaluate(()=>(window as any).effects)).toEqual([{duration:200,strongMagnitude:.3,weakMagnitude:.3}]);
});
test('DS4 Bluetooth native association drives color and rumble without a browser actuator',async({page})=>{
  await settings(page,true);
  await page.getByRole('button',{name:/Connexion matérielle/}).click();
  await page.getByRole('button',{name:'DualShock 4 · Bluetooth 1',exact:true}).click();
  await page.screenshot({path:'docs/media/dualshock-bluetooth.png'});
  await page.getByRole('button',{name:'Appliquer',exact:true}).click();
  expect(await page.evaluate(()=>(window as any).leds)).toEqual([{path:'ds4-bt',rgb:[185,238,100]}]);
  await page.getByRole('button',{name:'Matériel',exact:true}).click();
  const button=page.getByRole('button',{name:'Tester les vibrations',exact:true});await button.focus();await tap(page,0);
  await expect(page.locator('.toasts')).toContainText('Commande terminée');
  expect(await page.evaluate(()=>(window as any).nativePulses)).toEqual([{path:'ds4-bt',duration:200,strong:77,weak:77}]);
  await page.waitForTimeout(150);await tap(page,12);
  await expect.poll(()=>page.evaluate(()=>(window as any).nativePulses.length)).toBe(2);
  expect(await page.evaluate(()=>(window as any).nativePulses[1])).toEqual({path:'ds4-bt',duration:18,strong:0,weak:38});
  await page.waitForTimeout(150);await page.evaluate(()=>(window as any).denyHid=true);await button.click();
  await expect(page.locator('.toasts')).toContainText('Accès HID refusé');
});

test('la DualShock associée utilise son moteur Gamepad si les deux sorties HID échouent',async({page})=>{
  await settings(page,true);
  await page.getByRole('button',{name:/Connexion matérielle/}).click();
  await page.getByRole('button',{name:'DualShock 4 · Bluetooth 1',exact:true}).click();
  await page.getByRole('button',{name:'Appliquer',exact:true}).click();
  await page.evaluate(()=>{
    const w=window as any;
    w.denyHid=true;
    w.pad.vibrationActuator={playEffect:async(_:string,p:any)=>{w.effects.push(p);return 'complete';}};
  });
  await page.getByRole('button',{name:'Matériel',exact:true}).click();
  await page.getByRole('button',{name:'Tester les vibrations',exact:true}).click();
  await expect(page.locator('.toasts')).toContainText('Commande terminée');
  expect(await page.evaluate(()=>(window as any).effects)).toEqual([{duration:200,strongMagnitude:.3,weakMagnitude:.3}]);
});
