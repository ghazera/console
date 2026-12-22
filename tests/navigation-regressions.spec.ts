import {test,expect,type Page} from '@playwright/test';
async function tap(page:Page,index:number){await page.evaluate(async i=>{const p=(window as any).pad;p.buttons[i]={pressed:true,value:1};await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);p.buttons[i]={pressed:false,value:0};await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);},index);}
async function start(page:Page){
  await page.addInitScript(()=>{const w=window as any;localStorage.setItem('homeconsole.preferences.v1',JSON.stringify({volume:0,musicEnabled:false,repeatDelay:1000}));w.pad={index:0,id:'Xbox navigation',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{value:()=>[w.pad]});});
  await page.goto('/');await expect(page.locator('.profile-card').first()).toBeFocused({timeout:12000});await tap(page,0);await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused();
}
for(const size of [{width:1920,height:1080},{width:1280,height:600}])test(`physical controller reaches audio, volumes and every settings section at ${size.width}x${size.height}`,async({page})=>{
  await page.setViewportSize(size);await start(page);
  for (const id of ["me","explore","tab-settings"]) {
    await tap(page,4);
    await expect(page.locator(`[data-nav-id="${id}"]`)).toHaveAttribute("aria-current","page");
  }
  await expect(page.getByRole('button',{name:'Votre espace',exact:true})).toBeFocused();
  await tap(page,13);await tap(page,0);
  await expect(page.getByRole('button',{name:'Interface & son',exact:true})).toBeFocused();
  await tap(page,15);await expect(page.getByRole('button',{name:'Apparence',exact:true})).toBeFocused();
  await tap(page,15);await tap(page,0);await expect(page.getByRole('button',{name:'Musique & audio',exact:true})).toBeFocused();
  await tap(page,13);await expect(page.getByRole('button',{name:'Musique Désactivée',exact:true})).toBeFocused();
  await tap(page,13);await expect(page.getByRole('button',{name:/^Volume accueil/})).toBeFocused();
  await tap(page,0);await expect(page.getByRole('slider',{name:'Volume accueil'})).toBeFocused();await tap(page,15);await expect(page.getByRole('slider')).toHaveValue('30');
  await tap(page,1);await expect(page.getByRole('button',{name:/^Volume accueil/})).toBeFocused();
  await tap(page,14);await expect(page.getByRole('button',{name:'Interface & son',exact:true})).toBeFocused();
  await tap(page,15);await expect(page.getByRole('button',{name:'Musique & audio',exact:true})).toBeFocused();
  await tap(page,15);await tap(page,0);await tap(page,13);await expect(page.getByRole('button',{name:/^Ambiance /})).toBeFocused();
  await tap(page,14);await tap(page,13);await tap(page,0); // Controllers category.
  await tap(page,15);await expect(page.getByRole('button',{name:'Joueur',exact:true})).toBeFocused();
  for(const label of ['Sticks','Touches','Matériel']){await tap(page,15);await tap(page,0);await expect(page.getByRole('button',{name:label,exact:true})).toBeFocused();}
});
test('navbar keeps focus after pointer and controller activation, until Down enters the page',async({page})=>{
  await start(page);
  const tab=page.getByRole('navigation',{name:'Navigation principale'});
  await tab.getByRole('button',{name:'Réglages',exact:true}).click();
  await expect(tab.getByRole('button',{name:'Réglages',exact:true})).toBeFocused();
  await page.waitForTimeout(500);await expect(tab.getByRole('button',{name:'Réglages',exact:true})).toBeFocused();
  for (const id of ["explore","me","tab-home","tab-library","tab-add","tab-settings"]) {
    await tap(page,5);
    const item = page.locator(`.topbar [data-nav-id="${id}"]`);
    await expect(item).toHaveAttribute("aria-current","page");
    await expect(item).toBeFocused();
  }
  await tap(page,14);await tap(page,0);await expect(tab.getByRole('button',{name:'Ajouter',exact:true})).toBeFocused();
  await expect(page.locator('.add-wrap')).toBeVisible();
  await tap(page,15);await tap(page,0);await expect(tab.getByRole('button',{name:'Réglages',exact:true})).toBeFocused();
  await tap(page,13);await expect(page.getByRole('button',{name:'Votre espace',exact:true})).toBeFocused();
  await tap(page,13);await tap(page,0);await tap(page,15);await tap(page,13);await tap(page,0); // Boot replay.
  await expect(page.locator('.boot-origin')).toBeVisible();
  await expect(page.getByRole('button',{name:/Revoir l’introduction/})).toBeFocused({timeout:12000});
});
test('keyboard can leave and cancel a volume slider without a mouse',async({page})=>{
  await start(page);
  await page.getByRole('navigation',{name:'Navigation principale'}).getByRole('button',{name:'Réglages',exact:true}).click();
  await expect(page.getByRole('button',{name:'Votre espace',exact:true})).toBeVisible();
  await page.keyboard.press('ArrowDown');await expect(page.getByRole('button',{name:'Votre espace',exact:true})).toBeFocused();
  await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('button',{name:'Apparence',exact:true})).toBeFocused();
  await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');await expect(page.getByRole('button',{name:'Musique Désactivée',exact:true})).toBeVisible();
  await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowDown');await expect(page.getByRole('button',{name:/^Volume accueil/})).toBeFocused();await page.keyboard.press('Enter');
  const slider=page.getByRole('slider',{name:'Volume accueil'});
  await expect(slider).toBeFocused();await page.keyboard.press('ArrowRight');await expect(slider).toHaveValue('30');
  await page.keyboard.press('ArrowDown');await expect(page.getByRole('button',{name:'Diminuer Volume accueil',exact:true})).toBeFocused();
  await page.keyboard.press('ArrowUp');await expect(slider).toBeFocused();
  await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:/^Volume accueil/})).toBeFocused();
  await page.keyboard.press('Enter');await expect(slider).toHaveValue('25');
  await page.keyboard.press('Escape');await page.keyboard.press('ArrowLeft');await expect(page.getByRole('button',{name:'Interface & son',exact:true})).toBeFocused();
});

test("Commandes · modifier, annuler et enregistrer à la manette depuis la fiche", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await start(page);
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const commands = button("Commandes");
  await tap(page, 0);
  await expect(button("Jouer")).toBeFocused();
  await tap(page, 13);
  await expect(commands).toBeFocused();
  await tap(page, 0);
  await expect(page.locator(".options-modal")).toHaveCount(0);
  await expect(button("Réglages des joueurs")).toBeFocused();
  await tap(page, 15);
  await tap(page, 0);
  await expect(button("Entrée directe")).toHaveAttribute("aria-pressed", "true");
  await tap(page, 1);
  await expect(commands).toBeFocused();

  await tap(page, 0);
  await expect(button("Réglages des joueurs")).toHaveAttribute("aria-pressed", "true");
  await tap(page, 15);
  await tap(page, 15);
  await tap(page, 0);
  await expect(button("Xbox virtuelle")).toHaveAttribute("aria-pressed", "true");
  await tap(page, 13);
  // Reach the first command regardless of how many columns fit on this display.
  for (let i = 0; i < 5; i++) await tap(page, 14);
  await expect(button("A Du joueur")).toBeFocused();
  await tap(page, 0);
  await expect(button("A")).toBeFocused();
  await tap(page, 1);
  await expect(button("A Du joueur")).toBeFocused();
  await tap(page, 0);
  await tap(page, 15);
  await tap(page, 0);
  await expect(button("A B")).toBeFocused();
  for (let i = 0; i < 3; i++) await tap(page, 13);
  await tap(page, 15);
  await tap(page, 15);
  await expect(button("Enregistrer")).toBeFocused();
  await tap(page, 0);
  await expect(commands).toBeFocused();
  await tap(page, 0);
  await expect(button("Xbox virtuelle")).toBeFocused();
  await expect(button("A B")).toBeVisible();
  await expect(button("B A")).toBeVisible();
  await tap(page, 1);
  await tap(page, 1);
  await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused();
});

test('fiche compacte, stick droit, retour complet et raccourcis des onglets', async ({page}) => {
  await page.setViewportSize({width:1280,height:550});
  await start(page);
  await tap(page,0);
  const detail = page.locator('.detail.console-screen');
  const play = page.locator('[data-nav-id="detail-play"]');
  await expect(play).toBeFocused();
  await page.evaluate(() => (window as any).pad.axes[3] = 1);
  await expect.poll(() => detail.evaluate(el => el.scrollTop)).toBeGreaterThan(35);
  await page.evaluate(() => (window as any).pad.axes[3] = 0);
  await tap(page,12);
  await expect(page.locator('[data-nav-id="detail-back"]')).toBeFocused();
  await expect.poll(() => detail.evaluate(el => el.scrollTop)).toBe(0);
  await detail.evaluate(el => { el.scrollTop = el.scrollHeight; });
  await tap(page,12);
  await expect.poll(() => detail.evaluate(el => el.scrollTop)).toBe(0);
  await expect(page.locator('[data-nav-id="detail-back"]')).toBeFocused();
  await tap(page,13);
  await expect(play).toBeFocused();
  await tap(page,13);
  await expect(page.locator('[data-nav-id="game-controls"]')).toBeFocused();
  await tap(page,12);
  await expect(detail.locator('.detail-actions :focus')).toHaveCount(1);
  await expect.poll(() => detail.evaluate(el => el.scrollTop)).toBe(0);
  await tap(page,6);
  await expect(page.locator('[data-focus-scope="hub-explore"]')).toBeVisible();
  await tap(page,5);
  await expect(page.locator('[data-focus-scope="hub-me"]')).toBeVisible();
  await tap(page,4);
  await expect(page.locator('[data-focus-scope="hub-explore"]')).toBeVisible();
  await tap(page,7);
  await expect(page.locator('[data-focus-scope="hub-me"]')).toBeVisible();
  await tap(page,16);
  await expect(page.getByRole('dialog',{name:'Menu rapide'})).toBeVisible();
});
