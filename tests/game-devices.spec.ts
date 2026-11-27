import {test,expect} from '@playwright/test';
test.use({video:{mode:'on',size:{width:1280,height:720}}});
test('USB lightbar choice sends RGB to the selected device and reports access errors',async({page})=>{
  await page.addInitScript(()=>{
    const w=window as any;w.ledCalls=[];w.pads=[];Object.defineProperty(navigator,"getGamepads",{value:()=>w.pads.filter((p:any)=>p.connected)});
    localStorage.setItem('homeconsole.preferences.v1',JSON.stringify({volume:0,musicEnabled:false,rememberProfile:false}));
    w.__TAURI_INTERNALS__={transformCallback:()=>1,invoke:async(cmd:string,args:any)=>{
      if(cmd==='get_library')return {games:[],emulators:[],profiles:[{id:'p',name:'Joueur',avatar:0,created_at:1}],last_profile_id:'p',settings:{sound_enabled:false}};
      if(cmd==='get_running'||cmd==='get_native_gamepads')return [];
      if(cmd==='controller_devices')return [{path:'device-one',name:'DualSense',transport:'USB',led:true},{path:'device-two',name:'DualShock 4',transport:'USB',led:true}];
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
  await page.getByRole('button',{name:'Annuler',exact:true}).click();
  await page.evaluate(()=>{const w=window as any;w.denyLed=false;w.pads=[{index:0,id:'DualSense',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))}];});
  await page.getByRole('dialog',{name:/Joueur 1/}).getByRole('button',{name:/Joueur/}).click();
  await page.getByRole('button',{name:/Connexion matérielle/}).click();
  await page.getByRole('dialog').getByRole('button',{name:'DualSense · USB 1',exact:true}).click();
  await page.getByRole('button',{name:'Appliquer',exact:true}).click();
  await page.getByRole('button',{name:/Couleur du joueur/}).click();
  await page.getByRole('button',{name:'Bleu glacier',exact:true}).click();
  await page.screenshot({path:'docs/media/joueur-couleur-usb.png'});
  await page.getByRole('button',{name:'Appliquer',exact:true}).click();
  expect(await page.evaluate(()=>(window as any).ledCalls.at(-1))).toEqual({path:'device-one',rgb:[121,191,255]});
  await page.getByRole('button',{name:/Couleur du joueur/}).click();
  await page.getByRole('button',{name:'Fuchsia',exact:true}).click();
  const green=page.getByRole('slider',{name:'Vert',exact:true});
  await green.focus();
  await page.keyboard.press("ArrowRight");
  await expect(green).toHaveValue("1");
  await page.getByRole('button',{name:'Appliquer',exact:true}).click();
  expect(await page.evaluate(()=>(window as any).ledCalls.at(-1))).toEqual({path:'device-one',rgb:[255,1,190]});
  await page.evaluate(()=>(window as any).pads[0].connected=false);
  await expect(page.getByRole('button',{name:/Connexion matérielle/})).toHaveCount(0);

});
