import { expect, test, type Browser, type Page } from "@playwright/test";
import { execSync, spawn, type ChildProcess } from "node:child_process";
import { readFileSync } from "node:fs";
import { request } from "node:http";
import { createServer } from "node:net";
import { page as recette } from "../src/soiree/recette";
import { LEGENDES, MONSTRES, repliques } from "../src/soiree/textes";
import type { Bouteille } from "../src/soiree/vues";

/** Reads the page aloud like a person would: the first true sentence says what to pour. */
function lit(regles: string[], r: Bouteille[]): number {
  const signes: Record<string, string> = { "à la lune": "lune", "à l’étoile": "étoile", "au cactus": "cactus", "à la moustache": "moustache", "au poisson": "poisson", "au cœur": "cœur" }, rangs = ["première", "deuxième", "troisième", "dernière"], n = (f: (b: Bouteille) => boolean) => r.filter(f).length, est = (b: Bouteille, w: string) => b.couleur === w || b.forme === w;
  const vrai = (t: string) => {
    let m: RegExpMatchArray | null;
    if (t === "Sinon") return true;
    if ((m = t.match(/^Aucune bouteille (\S+)$/))) return !n((b) => b.couleur === m![1]);
    if ((m = t.match(/^Deux bouteilles (\S+?)s, ou plus$/))) return n((b) => b.couleur === m![1]) > 1;
    if ((m = t.match(/^Il y a une? (\S+)$/))) return n((b) => b.signe === m![1]) > 0;
    if ((m = t.match(/^Pas de (\S+)$/))) return !n((b) => b.signe === m![1]);
    if ((m = t.match(/^La (\S+) est (\S+)$/))) return est(r[rangs.indexOf(m[1])], m[2]);
    if ((m = t.match(/^Plus de (\S+?)s que de (\S+?)s$/))) return n((b) => b.forme === m![1]) > n((b) => b.forme === m![2]);
    throw new Error(`phrase inconnue : ${t}`);
  };
  for (const s of regles) {
    const [t, quoi] = s.replace(/\.$/, "").split(" : ");
    if (!vrai(t)) continue;
    const w = quoi.replace(/^la /, ""), rang = rangs.indexOf(w), signe = quoi.match(/^celle (.*)$/);
    if (rang >= 0) return rang;
    const hits = r.flatMap((b, i) => ((signe ? b.signe === signes[signe[1]] : est(b, w)) ? [i] : []));
    if (hits.length !== 1) throw new Error(`ordre ambigu : ${quoi}`);
    return hits[0];
  }
  throw new Error("aucune phrase vraie");
}
test("la recette du shaker mène toujours à une bouteille, et une seule", () => {
  const seen = [0, 0, 0, 0], long: number[] = [];
  for (let i = 0; i < 4000; i++) {
    const p = recette();
    expect(new Set(p.rang.map((b) => b.signe)).size).toBe(4);
    expect(lit(p.regles, p.rang)).toBe(p.bonne);
    seen[p.bonne]++;
    long.push(p.regles.length);
  }
  // No bottle is a safe guess, and there is always something to read.
  for (const n of seen) expect(n).toBeGreaterThan(600);
  expect(Math.min(...long)).toBeGreaterThanOrEqual(3);
  expect(Math.max(...long)).toBeLessThanOrEqual(4);
});
test("chaque réplique a sa voix, chaque bruit a son enregistrement", () => {
  expect(LEGENDES.length).toBe(MONSTRES.length);
  for (const name of ["voix", "sons"]) {
    const table: Record<string, number[]> = JSON.parse(readFileSync(`src/soiree/${name}.json`, "utf8")), pack = readFileSync(`src/soiree/${name}.bin`);
    if (name === "voix") expect(Object.keys(table).sort()).toEqual(Object.keys(repliques()).sort());
    let at = 0;
    for (const [id, [from, size]] of Object.entries(table)) {
      expect(from, id).toBe(at);
      expect(size, id).toBeGreaterThan(400);
      // An mp3 frame starts there.
      expect(pack.readUInt16BE(from) & 0xffe0, id).toBe(0xffe0);
      at += size;
    }
    expect(at).toBe(pack.length);
  }
});

// --- With the relay, a wall and two telephones --------------------------------------------------
let relais: ChildProcess, base = "";
test.describe("la soirée", () => {
  test.beforeAll(async () => {
    const port = await new Promise<number>((yes) => {
      const s = createServer().listen(0, "127.0.0.1", () => {
        const { port } = s.address() as { port: number };
        s.close(() => yes(port));
      });
    });
    const out = `dist-soiree-test-${port}`;
    execSync(`npx vite build --config vite.soiree.config.ts --logLevel error`, { env: { ...process.env, SORTIE: out } });
    relais = spawn("python3", ["deploy/soiree-relais.py", String(port), out]);
    await new Promise<void>((yes, no) => (relais.stdout!.once("data", () => yes()), relais.once("exit", () => no(new Error("relais")))));
    base = `127.0.0.1:${port}`;
    relais.once("exit", () => execSync(`rm -rf ${out}`));
  });
  test.afterAll(async () => {
    const gone = new Promise((yes) => relais.once("exit", yes));
    relais.kill();
    await gone;
  });
  const faults: string[] = [];
  const watch = (p: Page) => p.on("pageerror", (e) => faults.push(e.message));
  test.beforeEach(() => void (faults.length = 0));
  test.afterEach(() => expect(faults).toEqual([]));
  /** A telephone that feels: the page gets what an iPhone would send. */
  const gestes = () => {
    const w = window as any;
    if (typeof DeviceMotionEvent === "undefined") return;
    w.force = 0;
    w.beta = 45;
    setInterval(() => {
      const f = w.coup || w.force * (0.6 + 0.4 * Math.random());
      w.coup = 0;
      dispatchEvent(new DeviceMotionEvent("devicemotion", { acceleration: { x: f, y: 0, z: 0 } }));
      dispatchEvent(new DeviceOrientationEvent("deviceorientation", { alpha: 0, beta: w.beta, gamma: 0 }));
    }, 16);
  };
  async function ouvre(browser: Browser, { sensible = true, taille = { width: 393, height: 700 }, hasard = 1 } = {}) {
    const wall = await (await browser.newContext({ viewport: { width: 640, height: 360 } })).newPage();
    watch(wall);
    // The game takes its dice when it loads: they are weighted before.
    await wall.addInitScript((max) => {
      const r = Math.random;
      Math.random = () => r() * max;
    }, hasard);
    await wall.goto(`http://${base}/soiree/`);
    await wall.waitForFunction(() => (window as any).soiree);
    // Marcel speaks quickly here.
    await rapide(wall);
    const salle = await wall.evaluate(() => (window as any).soiree.salle), tels: Page[] = [];
    for (let i = 0; i < 2; i++) {
      const p = await (await browser.newContext({ viewport: taille, hasTouch: true, isMobile: true })).newPage();
      watch(p);
      if (sensible) await p.addInitScript(gestes);
      await p.goto(`http://${base}/soiree/t#${salle}`);
      await expect(p.locator(".tetes")).toBeVisible();
      tels.push(p);
    }
    return { wall, tels, salle };
  }
  const rapide = (wall: Page) => wall.evaluate(() => void ((window as any).soiree.jeu.sono.duree = () => 0.12));
  const etat = <T>(wall: Page, read: string) => wall.evaluate((r) => new Function("j", "s", `return ${r}`)((window as any).soiree.jeu, (window as any).soiree.soiree), read) as Promise<T>;
  async function commence(wall: Page, tels: Page[], mode: string, ordre: string[]) {
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await expect(tels[1].getByRole("button", { name: "La Loutre" })).toBeDisabled();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await tels[1].getByRole("button", { name: mode }).tap();
    await expect(tels[0].getByRole("button", { name: mode })).toHaveAttribute("aria-pressed", "true");
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await wall.waitForFunction(() => (window as any).soiree.soiree.p);
    await wall.evaluate((l) => void ((window as any).soiree.soiree.p.ordre = l), ordre);
  }
  const prets = async (tels: Page[]) => {
    for (const t of tels) await t.getByRole("button", { name: "Prêt !" }).tap({ timeout: 20000 });
  };
  /** Both give the same answer. */
  const pareil = async (wall: Page, tels: Page[], i = 0) => {
    for (const t of tels) await t.locator(".choix:not(.fini) button").nth(i).tap({ timeout: 25000 });
    await wall.waitForTimeout(200);
  };

  test("du carré à l’affiche : on gagne ensemble, Marcel boit, et chacun repart avec l’image", async ({ browser }) => {
    test.setTimeout(100000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Alcool", ["telepathie", "shaker"]);
    await prets(tels);
    for (let n = 0; n < 3; n++) await pareil(wall, tels, n);
    await expect.poll(() => etat(wall, "s.p.verres"), { timeout: 15000 }).toBe(1);
    await prets(tels);
    // One has the bottles, the other the words; nobody has both.
    for (let n = 0; n < 4; n++) {
      await expect(tels[0].locator(".tour")).toHaveText(`Verre ${n + 1}/4`);
      const v = await etat<any[]>(wall, "j.tels.map((t) => t.vue)"), a = v.findIndex((x) => x.t === "bouteilles");
      expect(v[1 - a].t).toBe("livre");
      await tels[a].locator(".bouteilles button").nth(lit(v[1 - a].regles, v[a].rang)).tap();
    }
    for (const t of tels) {
      await expect(t.getByText("Secouez !")).toBeVisible();
      await t.evaluate(() => void ((window as any).force = 26));
    }
    await expect.poll(() => etat(wall, "s.p?.verres ?? 2"), { timeout: 20000 }).toBe(2);
    for (const t of tels) await expect(t.locator("img.affiche")).toBeVisible({ timeout: 30000 });
    expect(await tels[0].locator("img.affiche").evaluate((i: HTMLImageElement) => [i.naturalWidth, i.naturalHeight])).toEqual([1200, 900]);
    expect(await etat(wall, "j.marcel.occupe")).toBe("tombe");
    // The same two, another night.
    await tels[1].getByRole("button", { name: "Une autre partie" }).tap();
    await expect(tels[0].getByRole("button", { name: "On est prêts" })).toBeVisible();
    expect(await etat(wall, "[j.marcel.occupe, j.scene.verres, j.niveau]")).toEqual([null, 0, 0]);
  });
  test("raté : on trinque en cognant les téléphones, ou on préfère un gage", async ({ browser }) => {
    test.setTimeout(100000);
    const { wall, tels } = await ouvre(browser, { hasard: 0.74 });
    await commence(wall, tels, "Alcool", ["telepathie", "telepathie", "telepathie"]);
    for (const issue of ["choc", "gage"]) {
      await prets(tels);
      for (let n = 0; n < 2; n++) for (const [i, t] of tels.entries()) await t.locator(".choix:not(.fini) button").nth(i).tap({ timeout: 25000 });
      await expect(tels[0].getByRole("heading", { name: "Trinquez !" })).toBeVisible({ timeout: 25000 });
      if (issue === "choc") {
        // An arm that moves is not a glass that knocks.
        await tels[0].evaluate(() => new Promise<void>((yes) => {
          let k = 0;
          const id = setInterval(() => (((window as any).coup = ++k * 0.5), k > 14 && (clearInterval(id), yes())), 40);
        }));
        await tels[0].waitForTimeout(300);
        expect(await etat(wall, "j.tels[0].vue.t")).toBe("trinque");
        await Promise.all(tels.map((t) => t.evaluate(() => void ((window as any).coup = 14))));
        await expect.poll(() => etat(wall, "j.tels[0].vue.mot")).toBe("Tchin !");
      } else {
        await tels[1].getByRole("button", { name: "Plutôt un gage" }).tap();
        await tels[0].getByRole("button", { name: "C’est fait" }).tap({ timeout: 25000 });
      }
      expect(await etat(wall, "s.p.verres")).toBe(0);
    }
  });
  test("un téléphone s’éteint, puis le mur : tout attend, et tout reprend", async ({ browser }) => {
    test.setTimeout(100000);
    const { wall, tels, salle } = await ouvre(browser);
    await commence(wall, tels, "À l’eau", ["telepathie", "plateau", "mot"]);
    await prets(tels);
    await tels[1].locator(".choix button").first().waitFor();
    await tels[1].goto("about:blank");
    await expect.poll(() => etat(wall, "j.absent")).toBe(true);
    const t0 = await etat<number>(wall, "j.temps");
    await wall.waitForTimeout(700);
    expect(await etat(wall, "j.temps")).toBe(t0);
    await tels[1].goto(`http://${base}/soiree/t#${salle}`);
    // The same question, on the same seat.
    await expect(tels[1].locator(".choix button").first()).toBeVisible();
    expect(await etat(wall, "[j.absent, j.tels[1].id]")).toEqual([false, "ours"]);
    for (let n = 0; n < 3; n++) await pareil(wall, tels, 1);
    await expect.poll(() => etat(wall, "s.p.n"), { timeout: 20000 }).toBe(1);
    await wall.reload();
    await wall.waitForFunction(() => (window as any).soiree);
    await rapide(wall);
    await expect.poll(() => etat(wall, "[s.p?.n, s.p?.verres, j.mode, j.tels.every((t) => t.la)]")).toEqual([1, 1, "eau", true]);
    await expect(tels[0].getByRole("heading", { name: "Le plateau" })).toBeVisible();
    await prets(tels);
    // Leaning the phones moves both ends.
    await tels[0].evaluate(() => void ((window as any).beta = 60));
    await expect(tels[0].getByText("Côté gauche du plateau")).toBeVisible();
    await expect(tels[1].getByText("Côté droit du plateau")).toBeVisible();
    // Stopping forgets the night, and keeps the faces.
    await tels[0].getByRole("button", { name: "Menu" }).tap();
    await tels[0].getByRole("button", { name: "Tout arrêter" }).tap();
    await expect(tels[1].getByRole("button", { name: "On est prêts" })).toBeVisible({ timeout: 10000 });
  });
  test("interdit de rire : respirer ne compte pas, rire compte", async ({ browser }) => {
    test.setTimeout(90000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Joint", ["rire", "mot"]);
    await prets(tels);
    for (const t of tels) await t.evaluate(() => void ((window as any).force = 0.2));
    await expect.poll(() => etat(wall, "j.tels[0].vue.t")).toBe("calme");
    await wall.waitForTimeout(10000);
    expect(await etat(wall, "j.joie")).toEqual([0.4, 0.4]);
    for (let k = 0; k < 3; k++) {
      await tels[1].evaluate(() => void ((window as any).force = 2.4));
      await expect.poll(() => etat(wall, "j.joie[1]"), { timeout: 8000 }).toBe(1);
      await wall.waitForTimeout(4200);
    }
    // Late at night, what is offered can always be turned down.
    await tels[1].evaluate(() => void ((window as any).force = 0));
    await expect(tels[0].getByRole("button", { name: "Avec plaisir" })).toBeVisible({ timeout: 25000 });
    await tels[0].getByRole("button", { name: "Plutôt un gage" }).tap();
    await expect(tels[1].getByRole("button", { name: "C’est fait" })).toBeVisible({ timeout: 10000 });
  });
  test("chaque écran tient sur un petit téléphone, même sans capteurs", async ({ browser }) => {
    test.setTimeout(90000);
    const { wall, tels } = await ouvre(browser, { sensible: false, taille: { width: 320, height: 540 } }), rang = [{ couleur: "rouge", forme: "ronde", signe: "lune" }, { couleur: "verte", forme: "longue", signe: "moustache" }, { couleur: "bleue", forme: "carrée", signe: "poisson" }, { couleur: "jaune", forme: "ronde", signe: "cœur" }];
    await wall.evaluate(() => void ((window as any).soiree.jeu.tels[0].id = "loutre"));
    const vues = [
      { t: "reglages", mode: "nuage", duree: 12, epice: true, prets: [true, false], moi: 0 }, { t: "pret", ronde: "shaker", titre: "Le shaker piégé", regle: "L’un verse, l’autre lit. Ne montrez pas votre écran : parlez !" }, { t: "choix", dit: "Que se disent les poissons quand on tourne le dos ?", options: ["Ils se moquent", "Ils prient", "Ils comptent", "Glou"] },
      { t: "choix", dit: "Il y a plus d'arbres sur Terre que d'étoiles dans la Voie lactée.", options: ["Vrai", "Flan"], oui: true }, { t: "penche", cote: "gauche" }, { t: "calme", mot: "Posez-moi sur votre ventre, et ne riez pas." }, { t: "carte", mot: "un chewing-gum sous la chaussure", reste: 40 }, { t: "dessin", mot: "une montgolfière", part: "tout", reste: 40 }, { t: "dessin", mot: "Le bas du monstre", part: "bas", reste: 60 },
      { t: "ecrit", dit: "Un souvenir de nous, que je garde dans ma poche..." }, { t: "pouce" }, { t: "bouteilles", rang, tour: "2/4", reste: 80 }, { t: "livre", regles: ["La troisième est longue : celle à la moustache.", "Plus de carrées que de rondes : la deuxième.", "Deux bouteilles jaunes, ou plus : la bleue.", "Sinon : celle au poisson."], tour: "2/4", reste: 80 },
      { t: "secoue", reste: 14 }, { t: "camp", camp: "Une très bonne chaise", parle: true, reste: 30 }, { t: "peine", mot: "Une petite taffe", non: "Plutôt un gage" }, { t: "trinque", non: "Plutôt un gage" }, { t: "mur", mot: "Un verre d’eau", ok: "C’est bu", non: "Un autre" }, { t: "fin", image: false },
    ];
    for (const v of vues) {
      await wall.evaluate((v) => (window as any).soiree.jeu.montre(0, v), v);
      await expect(tels[0].locator(`.v-${v.t}`)).toBeVisible();
      await tels[0].waitForTimeout(420);
      const out = await tels[0].evaluate(() => [...document.querySelectorAll("button, h1, h2, p, li, .papier, textarea")].filter((e) => {
        const b = e.getBoundingClientRect();
        return b.width && (b.bottom > innerHeight + 1 || b.right > innerWidth + 1 || b.left < -1 || b.top < -1 || (e.tagName === "BUTTON" && Math.min(b.width, b.height) < 28));
      }).map((e) => `${e.tagName} ${(e.textContent || e.className).slice(0, 40)}`));
      expect(out, v.t).toEqual([]);
    }
  });
  test("le relais ne laisse entrer que ceux de la salle", async ({ page }) => {
    await page.goto(`http://${base}/soiree/t`);
    /** Opens a thread, says something, and tells what it heard or why it was cut. */
    const parle = (q: string) => page.evaluate((q) => new Promise<number | string>((yes) => {
      const ws = new WebSocket(`ws://${location.host}/soiree/ws?${q}`);
      ((window as any).fils ??= []).push(ws);
      ws.onclose = (e) => yes(e.code);
      ws.onmessage = (e) => yes(String(e.data));
      setTimeout(() => yes("silence"), 600);
    }), q);
    const cle = "c".repeat(24), jeton = (x: string) => x.repeat(24);
    expect(await parle(`salle=inconnue12&jeton=${jeton("a")}`)).toBe(4404);
    expect(await parle(`salle=court&cle=${cle}`)).toBe(4400);
    expect(await parle(`salle=Salon12345&cle=${cle}`)).toBe("silence");
    expect(await parle(`salle=Salon12345&cle=${jeton("x")}`)).toBe(4403);
    for (const x of ["a", "b", "d", "e"]) expect(await parle(`salle=Salon12345&jeton=${jeton(x)}`)).toBe("!+");
    expect(await parle(`salle=Salon12345&jeton=${jeton("f")}`)).toBe(4429);
    // A page from another site knocks: the door stays shut.
    const [host, port] = base.split(":"), code = await new Promise((yes) => request({ host, port, path: `/soiree/ws?salle=Salon12345&cle=${cle}`, headers: { Upgrade: "websocket", Connection: "Upgrade", "Sec-WebSocket-Version": "13", "Sec-WebSocket-Key": "AAAAAAAAAAAAAAAAAAAAAA==", Origin: "https://ailleurs.example" } }, (r) => yes(r.statusCode)).on("upgrade", () => yes(101)).end());
    expect(code).toBe(403);
    for (const path of ["/soiree/../package.json", "/soiree/%2e%2e/package.json", "/../deploy/soiree.sh"]) expect((await page.request.get(`http://${base}${path}`)).status(), path).toBe(404);
  });
});
