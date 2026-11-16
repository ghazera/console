import {test,expect} from '@playwright/test';
test.use({video:{mode:'on',size:{width:1280,height:720}}});
test('USB lightbar choice sends RGB to the selected device and reports access errors',async({page})=>{
  await page.addInitScript(()=>{
    const w=window as any;w.ledCalls=[];
    localStorage.setItem('homeconsole.preferences.v1',JSON.stringify({volume:0,musicEnabled:false,rememberProfile:false}));
    w.__TAURI_INTERNALS__={transformCallback:()=>1,invoke:async(cmd:string,args:any)=>{
      if(cmd==='get_library')return {games:[],emulators:[],profiles:[{id:'p',name:'Joueur',avatar:0,created_at:1}],last_profile_id:'p',settings:{sound_enabled:false}};
      if(cmd==='get_running'||cmd==='get_native_gamepads')return [];
      if(cmd==='led_devices')return [{path:'device-one',name:'DualSense'},{path:'device-two',name:'DualShock 4'}];
      if(cmd==='set_controller_led'){if(w.denyLed)throw new Error('Accès LED refusé');w.ledCalls.push(args);return;}
      if(cmd==='plugin:event|listen')return 1;
    }};w.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener:()=>{}};
  });
  await page.goto('/');await page.getByRole('dialog',{name:'Choisir un profil'}).getByRole('button',{name:/Joueur/}).click();
  await page.getByRole('button',{name:'Réglages',exact:true}).click();await page.getByRole('button',{name:'Manettes & navigation',exact:true}).click();
  await page.getByRole('button',{name:/DualSense · USB 1/}).click();
  await page.getByRole('button',{name:'Bleu',exact:true}).click();await page.screenshot({path:'docs/media/led-usb-choix.png'});
  await page.getByRole('button',{name:'Appliquer',exact:true}).click();
  expect(await page.evaluate(()=>(window as any).ledCalls)).toEqual([{path:'device-one',rgb:[32,128,255]}]);
  await page.evaluate(()=>(window as any).denyLed=true);
  await page.getByRole('button',{name:/DualShock 4 · USB 2/}).click();await page.getByRole('button',{name:'Rouge',exact:true}).click();
  await page.getByRole('button',{name:'Appliquer',exact:true}).click();await expect(page.locator('.toasts')).toContainText('Accès LED refusé');
  await expect(page.getByRole('dialog')).toBeVisible();
});
