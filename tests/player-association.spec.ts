import {test,expect,type Page} from '@playwright/test';
async function tap(page:Page,index:number,button:number){await page.evaluate(async({index,button})=>{const b=(window as any).pads[index].buttons[button];b.pressed=true;b.value=1;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);b.pressed=false;b.value=0;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);},{index,button});}
test('new controllers choose their own profiles in order, reconnect and persist player slots',async({page})=>{
  await page.addInitScript(()=>{
    localStorage.setItem('homeconsole.preferences.v1',JSON.stringify({volume:0,musicEnabled:false,rememberProfile:false}));
    const w=window as any;w.pads=[0,1,2].map(index=>({index,id:'Xbox '+index,connected:index===0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))}));
    Object.defineProperty(navigator,'getGamepads',{value:()=>w.pads.filter((p:any)=>p.connected)});
  });
  await page.goto('/');await page.getByRole('dialog',{name:'Choisir un profil'}).getByRole('button',{name:/Slyker/}).click();
  await page.evaluate(()=>{(window as any).pads[1].connected=true;(window as any).pads[2].connected=true;});
  const second=page.getByRole('dialog',{name:/Joueur 2/});await expect(second).toBeVisible();
  await second.getByRole('button',{name:/Slyker/}).focus();await tap(page,1,0);
  const third=page.getByRole('dialog',{name:/Joueur 3/});await expect(third).toBeVisible();
  await third.getByRole('button',{name:/Slyker/}).focus();await tap(page,2,0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const slots=await page.evaluate(()=>JSON.parse(localStorage.getItem('homeconsole.controllers.v1')!));
  expect(slots['1'].profile).toBeTruthy();expect(slots['2'].profile).toBe(slots['1'].profile);expect(slots['3'].profile).toBe(slots['1'].profile);
  await page.evaluate(()=>(window as any).pads[1].connected=false);
  await page.waitForTimeout(100);await page.evaluate(()=>(window as any).pads[1].connected=true);
  await expect(second).toBeVisible();await tap(page,1,0);await expect(second).toHaveCount(0);
  await page.getByRole('button',{name:'Réglages',exact:true}).click();await page.getByRole('button',{name:'Manettes & navigation',exact:true}).click();
  await page.locator('.device-cards').getByRole('button',{name:/J2 · Xbox/}).click();
  await expect(page.getByRole('button',{name:/Profil du joueur/})).toContainText('Slyker');
});

test("changing player restores the selected profile and starts a new profile at its defaults", async ({page})=>{
  await page.addInitScript(()=>{
    const gamepad={index:0,id:"Xbox Pad",connected:true,mapping:"standard",buttons:Array.from({length:17},()=>({value:0,pressed:false})),axes:[0,0,0,0]};
    Object.defineProperty(navigator,"getGamepads",{value:()=>[gamepad]});
    localStorage.setItem("homeconsole.controllers.v1", JSON.stringify({
      "1":{profile:"p-slyker",deadzone:0.72,disableAutoAssociation:true}
    }));
  });
  await page.goto("/");
  await page.getByRole("dialog").getByRole("button",{name:/Slyker/}).click();
  await page.getByRole("button",{name:"Réglages",exact:true}).click();
  await page.getByRole("button",{name:"Manettes & navigation",exact:true}).click();
  const chooseProfile=async(name:string)=>{
    await page.getByRole("button",{name:/Profil du joueur/}).click();
    await page.getByRole("dialog").getByRole("button",{name,exact:true}).click();
    await page.getByRole("button",{name:"Appliquer",exact:true}).click();
  };
  const slot=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("homeconsole.controllers.v1")!)["1"]);
  await chooseProfile("Léa");
  expect((await slot()).deadzone).not.toBe(0.72);
  expect((await slot()).disableAutoAssociation).toBe(true);
  await chooseProfile("Slyker");
  expect((await slot()).deadzone).toBe(0.72);
});
