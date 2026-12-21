import { test, expect, type Page } from "@playwright/test";

// Probe actual arrow-key transitions, then check the resulting directed graph.
// No duplicated geometry/scoring implementation: this catches islands of unreachable controls.
async function audit(page: Page, selector: string, global = true) {
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => {})),
    );
  });
  const names = await page.evaluate(
    ({ selector, global }) => {
      const root = document.querySelector(selector)!;
      const buttons = [
        ...root.querySelectorAll<HTMLElement>(
          "button:not(:disabled), input:not(:disabled)",
        ),
        ...(global
          ? document.querySelectorAll<HTMLElement>(
              "[data-global-nav] button:not(:disabled)",
            )
          : []),
      ].filter(
        (el) =>
          !el.closest("[inert]") &&
          el.getClientRects().length &&
          getComputedStyle(el).visibility !== "hidden",
      );
      buttons.forEach((el, i) => (el.dataset.probe = String(i)));
      return buttons.map(
        (el) =>
          el.getAttribute("aria-label") ||
          el.textContent?.trim().slice(0, 60) ||
          el.tagName,
      );
    },
    { selector, global },
  );
  const graph: number[][] = [];
  for (let i = 0; i < names.length; i++) {
    graph[i] = [];
    for (const key of ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]) {
      await page.locator(`[data-probe="${i}"]`).focus();
      await page.keyboard.press(key);
      const next = await page.evaluate(() =>
        Number((document.activeElement as HTMLElement).dataset.probe ?? -1),
      );
      if (next >= 0) graph[i].push(next);
    }
  }
  const seen = new Set([0]),
    queue = [0];
  for (let i = 0; i < queue.length; i++)
    for (const next of graph[queue[i]])
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
  expect(
    names.filter((_, i) => !seen.has(i)),
    `Unreachable by directions in ${selector}`,
  ).toEqual([]);
  await page.evaluate(() =>
    document
      .querySelectorAll("[data-probe]")
      .forEach((el) => el.removeAttribute("data-probe")),
  );
}

test("every rendered control has a directional path across screens, settings and overlays", async ({
  page,
}) => {
  test.setTimeout(240000);
  await page.addInitScript(() =>
    localStorage.setItem(
      "homeconsole.preferences.v1",
      JSON.stringify({ intro: false, volume: 0 }),
    ),
  );
  await page.goto("/");
  await expect(page.locator(".profile-card").first()).toBeFocused({timeout:12000});
  await audit(page, ".profile-modal .modal-panel", false);
  await page.getByRole("button", { name: /Slyker/ }).click();
  await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused();
  await page.evaluate(() => {
    const lib = JSON.parse(localStorage.getItem("homeconsole.library.v1")!);
    lib.games[0].trailer = "/__trailer.webm";
    localStorage.setItem("homeconsole.library.v1", JSON.stringify(lib));
  });
  await page.reload();
  await expect(page.locator('[data-nav-id="recent-demo-0"]')).toBeFocused({timeout:12000});
  await audit(page, '[data-focus-scope="home"]');
  await page.getByRole("button", { name: "Bibliothèque", exact: true }).click();
  await audit(page, '[data-focus-scope="library"]');
  await page.getByRole("button", { name: /Rechercher un jeu/ }).click();
  await audit(page, ".osk", false);
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Ouvrir Halo Infinite", exact: true })
    .click();
  await audit(page, ".detail");
  await page
    .getByRole("button", { name: "Options du jeu", exact: true })
    .click();
  await audit(page, ".options-modal .modal-panel", false);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Ajouter", exact: true }).click();
  await audit(page, '[data-focus-scope="add"]');
  await page.getByRole("button", { name: "Réglages", exact: true }).click();
  for (const section of [
    "Votre espace",
    "Interface & son",
    "Manettes & navigation",
    "Émulateurs",
    "Métadonnées",
    "À propos",
  ]) {
    await page.getByRole("button", { name: section, exact: true }).click();
    await audit(page, '[data-focus-scope="settings"]');
  }
  await page.keyboard.press("h");
  await audit(page, ".quick-modal .modal-panel", false);
});

test('console settings groups, visual choices and numeric controls all have directional paths',async({page})=>{
  test.setTimeout(240000);
  await page.addInitScript(()=>{
    localStorage.setItem('homeconsole.preferences.v1',JSON.stringify({intro:false,volume:0,musicEnabled:false}));
    const p={index:0,id:'Xbox accessibility test',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),vibrationActuator:{playEffect:async()=> 'complete'}};
    Object.defineProperty(navigator,'getGamepads',{value:()=>[p]});
  });
  await page.goto('/');await page.getByRole('button',{name:/Slyker/}).click();
  await page.getByRole('button',{name:'Réglages',exact:true}).click();
  await page.getByRole('button',{name:'Manettes & navigation',exact:true}).click();
  await page.getByRole('button',{name:'Réattribuer les joueurs'}).click();
  for(const name of ['Joueur','Sticks','Touches','Matériel']) {
    await page.getByRole('button',{name,exact:true}).click();
    if(name==='Matériel') await page.getByRole('button',{name:'Sortie audio',exact:true}).click();
    await audit(page,'[data-focus-scope="settings"]');
  }
  await page.getByRole('button',{name:'Interface & son',exact:true}).click();
  for(const name of ['Apparence','Musique & audio','Écran de veille']) {
    await page.getByRole('button',{name,exact:true}).click();
    await audit(page,'[data-focus-scope="settings"]');
  }
  await page.getByRole('button',{name:/^Ambiance /}).click();
  await audit(page,'.setting-choice-modal .modal-panel',false);
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:/Luminosité de veille/}).click();
  await audit(page,'.setting-range-modal .modal-panel',false);
});

test("Explorer, personnalisation et accessibilité se parcourent à la croix directionnelle", async ({page})=>{
  test.setTimeout(180000);
  await page.addInitScript(()=>localStorage.setItem("homeconsole.preferences.v1",JSON.stringify({
    volume:0, musicEnabled:false, reducedMotion:true
  })));
  await page.goto("/");
  await page.getByRole("button",{name:"Slyker",exact:true}).click();
  await page.locator(".explore-link").click();
  await page.locator(".atlas-grid").waitFor();
  await audit(page,'[data-focus-scope="hub-explore"]');
  for(const key of ["me","activity","style","awards","collections","inbox","random","storage","system","search"]){
    await page.locator('[data-nav-id="portal-'+key+'"]').click();
    await audit(page,'[data-focus-scope="hub-'+key+'"]');
    await page.keyboard.press("Escape");
  }
  await page.getByRole("button",{name:"Réglages",exact:true}).click();
  await page.getByRole("button",{name:"Accessibilité",exact:true}).click();
  await audit(page,'[data-focus-scope="settings"]');
});

test("Commandes · tous les modes et boutons physiques restent accessibles à 720p et avec le texte agrandi", async ({page}) => {
  test.setTimeout(120000);
  await page.setViewportSize({width:1280, height:720});
  await page.addInitScript(() => {
    localStorage.setItem("homeconsole.preferences.v1", JSON.stringify({
      intro:false, musicEnabled:false, volume:0, reducedMotion:true
    }));
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Slyker", exact:true }).click();
  await page.locator('[data-nav-id="recent-demo-0"]').click();
  const opener = page.getByRole("button", { name:"Commandes", exact:true });
  const panel = ".mapping-modal:not(.departure) > .modal-panel:not([inert])";
  for (const enlarged of [false,true]) {
    if (enlarged) {
      await page.setViewportSize({width:960,height:600});
      await page.evaluate(() => document.documentElement.style.setProperty("--scale","1.5"));
    }
    await opener.click();
    await audit(page, panel, false);
    await page.getByRole("button",{name:"A Du joueur",exact:true}).click();
    await audit(page, panel, false);
    await page.keyboard.press("Escape");
    await page.getByRole("button",{name:"Entrée directe",exact:true}).click();
    await audit(page, panel, false);
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();
  }
});
