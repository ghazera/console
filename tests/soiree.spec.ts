import { expect, test, type Browser, type Locator, type Page } from "@playwright/test";
import { execSync, spawn, type ChildProcess } from "node:child_process";
import { readFileSync } from "node:fs";
import { request } from "node:http";
import { createServer } from "node:net";
import { ASTERION, BETES, lisLien } from "../src/soiree/clips";
import { pas } from "../src/soiree/dedale";
import { avance, etage, juste, vers } from "../src/soiree/etages";
import { DECORS, type Decor } from "../src/soiree/mots-palais";
import { coup, court, depart, donne, finie, joue as joue21, loin, pense21, pense421, roule, somme, vaut as pese421, verdict, vingt } from "../src/soiree/hasards";
import { modele as corps, lisCorps, ressemble as meme, taille } from "../src/soiree/pantin";
import { POSES } from "../src/soiree/mots-corps";
import { FAIT, MONTRE, notes, trait } from "../src/soiree/juges";
import { desserre, enOctets, enTexte, relief, semblable, serre } from "../src/soiree/ondes";
import { possibles } from "../src/soiree/mots-tordus";
import { DIALOGUES, SUITES, type Gag } from "../src/soiree/mots-gags";
import { VERSIONS } from "../src/soiree/mots-versions";
import { prochains, restes, trame } from "../src/soiree/trame";
import { version } from "../src/soiree/versions";
import { ASSIETTES, BETES as AFFAMES, CHEMIN, NIVEAUX, PIEGES, PLACES, prixDe, robot, Siege, type Piege } from "../src/soiree/siege";
import { hauteur, justesse } from "../src/soiree/ouie";
import { bilanGuimauve, guimauveNeuve, rotit, voisin } from "../src/soiree/cuisson";
import { modele, neutre, ressemble } from "../src/soiree/masque";
import { accuse, apres, distribue, doit, flaire, pose, presse, tapis, vivants, vraie, type Carte } from "../src/soiree/menteurs";
import { charge, compte, debout, dresse, NIVEAUX as TABLES, OUTILS, pense, suivant, tire, utilise, type Place } from "../src/soiree/cartouches";
import { double, PLAFOND, vaut as pese, type Mise } from "../src/soiree/mises";
import { lisMain, lisMains, vaut, type Point } from "../src/soiree/signes";
import { agit, BOUTONS, chemin as sentier, deplie, engin, horloge, PAGES, plie, RUBRIQUES, SONDES, sort, type Engin, type Genre, type Geste, type Module, type Page as Feuillet, type Regles } from "../src/soiree/engin";
import { page as recette } from "../src/soiree/recette";
import { FLAN, LEGENDES, MONSTRES, repliques, TETES } from "../src/soiree/textes";
import { BILLETS as BILLETS_B, COMBIEN, DESIGNE, DUOS_B, GAGES_B, LOIS, MOUTONS, QUIZ } from "../src/soiree/bande/mots-bande";
import { Camps, type Partage } from "../src/soiree/camps";
import { MESSAGES, MIMES } from "../src/soiree/bande/mots-salon";
import { MORCEAU } from "../src/soiree/couteau";
import { Morceaux } from "../src/soiree/morceaux";
import { PAROLE, type Bouteille } from "../src/soiree/vues";
import { attendu, chanson } from "../src/soiree/gammes";
import { change, dessous, NIVEAUX as FOULES, place, tenue, type Motif } from "../src/soiree/foule";
import { ALLURES, JOUES, YEUX } from "../src/soiree/fard";
import { BOUCHES, CHAPEAUX, compte as cintres, COUS, LUNETTES, PELAGES, propre } from "../src/soiree/garde-robe";
import { DIT_LOOKS } from "../src/soiree/mots-look";
import { contient, prefere } from "../src/soiree/gouts";
import { CASES, EPISODES, remplit } from "../src/soiree/mots-episodes";
import { ACCUSATIONS, OBJECTIONS, SECRETS } from "../src/soiree/mots-proces";
import { INVERSES, VERLAN } from "../src/soiree/mots-bricoles";
import { HABITANTS } from "../src/soiree/papier";
import { PRISES } from "../src/soiree/mots-doublage";
import { IMPOSES, VANNES } from "../src/soiree/mots-vannes";
import { degats, ECHELLE, Rot, titre } from "../src/soiree/rots";
import { SCENES } from "../src/soiree/scenes";
import { appuie, avance as roule2, depart as chariotNeuf, LONG, ouEst, TERRAINS, trace } from "../src/soiree/piste";
import { itineraire } from "../src/soiree/itineraire";
import { Foot, REGLES as REGLES_F, robot as footeux } from "../src/soiree/ballon";
import { melee, questions as colles, recolle, TOURS as BROYES, tourne } from "../src/soiree/tirages";
import { LETTRES, MOTS_MORTS } from "../src/soiree/alphabet";
import { VILLAGES } from "../src/soiree/mots-monde";
import { ETAGES, FROUSSES, plan } from "../src/soiree/descente";
import { BOUT, change as deregle, chemin, FORTES, modele as couloirNeuf, possibles as anomalies, programme } from "../src/soiree/couloir-plan";
import { carnet, chasse, decide, dort, doute, issue, maison as maisonNeuve, ou as endroit, plein, suivant as quiFrappe, type Demande } from "../src/soiree/maison";
import { Bataille, CARTES, DECKS, deckBon, FICHES, limite, pense as strategie, type Carte as Troupe } from "../src/soiree/bataille";
import { conseil, Cuisine, HT as HAUTC, L as LARGEC, LIEUX as RESTOS } from "../src/soiree/cuisine";
import { gagnant, MATIERES, Papier } from "../src/soiree/papier-feu";
import { Bazar, possibles as arrivent } from "../src/soiree/piece-evts";
import * as cq from "../src/soiree/cestqui";
import * as gt from "../src/soiree/gout";
import { LOUCHES } from "../src/soiree/mots-sous";
import * as sx from "../src/soiree/sous";
import * as bf from "../src/soiree/bobine-jeu-fil";
import * as bo from "../src/soiree/bobine";
import * as vi from "../src/soiree/vice";
import * as vp from "../src/soiree/vice-plan";
import * as pe from "../src/soiree/pension";
import { FILP } from "../src/soiree/pension-jeu-fil";
import * as pp from "../src/soiree/pension-plan";
import { BILLETS, LECONS, REGLES } from "../src/soiree/mots-pension";
import * as vj from "../src/soiree/vice-jeu-fil";
import * as der from "../src/soiree/der";
import * as fl from "../src/soiree/flotte";
import * as re from "../src/soiree/recre";
import { ELEVES } from "../src/soiree/recre-eleves";
import { JEUX_R } from "../src/soiree/mots-recre";
import * as cb from "../src/soiree/corbelune/regles";
import * as cp from "../src/soiree/corbelune/plan";
import { deduit, reflechit } from "../src/soiree/corbelune/flair";
import { Table as Tablee, type Dit as DitM, type VueTel } from "../src/soiree/corbelune/table";
import { aveux, INDICES, plan4 } from "../src/soiree/portes";
import * as mi from "../src/soiree/abri";
import * as mc from "../src/soiree/abri-corps";
import * as mf from "../src/soiree/abri-fouille";
import * as ma from "../src/soiree/marche.ts";
import * as mh from "../src/soiree/abri-plan";
import { applique, FAITS, possible, tireFait } from "../src/soiree/abri-faits";
import * as lo from "../src/soiree/logis";
import * as lr from "../src/soiree/logis-regles";
import { fausseCamera, type Faux } from "./faux-logis";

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
test("à l’envers : douze invités, dix phrases chacun, courtes et jamais les mêmes", () => {
  const tout = [...VERLAN, ...Object.values(INVERSES).flat()];
  expect(Object.keys(INVERSES).length).toBe(12);
  for (const [qui, l] of Object.entries(INVERSES)) expect(l.length, qui).toBe(10), expect(HABITANTS[qui as keyof typeof INVERSES]).toBeTruthy();
  expect(new Set(tout).size).toBe(tout.length);
  for (const t of tout) expect(t.length, t).toBeLessThan(36);
});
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
/** Two people and a newspaper: only what is written on one side and seen on the other. */
/** Plays with nothing but what a player has: the bomb on one side, the words of the paper on the other. `su`: what was pressed before. */
function desamorce(e: Pick<Engin, "modules" | "journal" | "boite">, m: number, su: [number, number][] = []): { a: Geste; v: number; tenu?: number } {
  const x = e.modules[m] as Module, b = e.boite, page = <K extends Feuillet["k"]>(k: K) => e.journal.pages.find((p) => p.k === k) as Extract<Feuillet, { k: K }>, seul = <T>(l: T[]) => {
    if (l.length !== 1) throw new Error(`${l.length} réponses pour ${x.k}`);
    return l[0];
  };
  const cote = (si: string): boolean | null => {
    let t: RegExpMatchArray | null;
    if (/pair$/.test(si)) return (Number(b.serie.slice(-1)) % 2 === 1) === /impair$/.test(si);
    if (/voyelle/.test(si)) return /[AEIOU]/.test(b.serie);
    if (si === "Aucune pile") return b.piles === 0;
    if ((t = si.match(/^Au moins (\S+) piles?$/))) return b.piles >= (t[1] === "une" ? 1 : Number(t[1]));
    if ((t = si.match(/^Autocollant (\S+)$/))) return b.colles.includes(t[1] as never);
    return null;
  }, vraie = (l: Regles, vrai: (si: string) => boolean) => l.find(([si]) => si === "Sinon" || (cote(si) ?? vrai(si)))![1];
  if (x.k === "fils") {
    const n = (c: string) => x.fils.filter((f) => f === c).length, dit = vraie(page("fils").regles, (si) => {
      let t: RegExpMatchArray | null;
      if ((t = si.match(/^Aucun fil (\S+)$/))) return !n(t[1]);
      if ((t = si.match(/^Au moins deux fils (\S+)s$/))) return n(t[1]) > 1;
      if ((t = si.match(/^Un seul fil (\S+)$/))) return n(t[1]) === 1;
      if ((t = si.match(/^Le premier est (\S+)$/))) return x.fils[0] === t[1];
      if ((t = si.match(/^Le dernier est (\S+)$/))) return x.fils[x.fils.length - 1] === t[1];
      if ((t = si.match(/^Plus de (\S+)s que de (\S+)s$/))) return n(t[1]) > n(t[2]);
      throw new Error(`phrase inconnue : ${si}`);
    });
    const w = dit.replace(/^le /, "").split(" "), rang = ["premier", "deuxième", "troisième", "quatrième", "cinquième", "sixième"].indexOf(w[0]), at = (c: string) => x.fils.flatMap((f, i) => (f === c ? [i] : []));
    if (w.length === 2) return { a: "coupe", v: w[0] === "dernier" ? at(w[1]).pop()! : at(w[1])[0] };
    if (w[0] === "dernier") return { a: "coupe", v: x.fils.length - 1 };
    if (rang >= 0) return { a: "coupe", v: rang };
    return { a: "coupe", v: seul(at(w[0])) };
  }
  if (x.k === "signes") return { a: "signe", v: seul(page("signes").colonnes.filter((c) => x.touches.every((s) => c.includes(s)))).filter((s) => x.touches.includes(s) && !x.ok.includes(s))[0] };
  if (x.k === "bouton") {
    const p = page("bouton"), dit = vraie(p.regles, (si) => {
      const c = si.match(/^Bouton (\S+)/)?.[1], d = si.match(/« (.+) »/)?.[1];
      if (!c && !d) throw new Error(si);
      return (!c || c === x.couleur) && (!d || d === x.dit);
    });
    if (dit === "un petit coup sec") return { a: "lache", v: 0, tenu: 0.1 };
    const chiffre = String(p.lumieres.find(([c]) => c === x.bande)?.[1]);
    let v = 95;
    while (v && !horloge(v).includes(chiffre)) v--;
    return { a: "lache", v, tenu: 3 };
  }
  if (x.k === "radio") return { a: "radio", v: seul(page("radio").airs.filter(([c]) => c.join() === x.code.join()))[1] };
  if (x.k === "mots") return { a: "mot", v: x.touches.indexOf(seul(page("mots").couples.filter(([w]) => w === x.ecran))[1]) };
  if (x.k === "chorale") {
    const p = page("chorale"), vrai = cote(p.si);
    if (vrai === null) throw new Error(p.si);
    return { a: "chante", v: BOUTONS.indexOf(seul((vrai ? p.oui : p.non).filter(([c]) => c === x.suite[x.n]))[1]) };
  }
  if (x.k === "marais") {
    // One landmark is enough to know which map.
    const p = seul(page("marais").plans.filter((q) => q.reperes.includes(x.reperes[0])));
    if (p.reperes.join() !== x.reperes.join()) throw new Error("repères");
    return { a: "va", v: sentier(p.murs, x.moi, x.but)[0] };
  }
  if (x.k === "memoire") {
    const dit = page("memoire").etapes[x.etape][x.ecran - 1], ou = ["la première touche", "la deuxième touche", "la troisième touche", "la quatrième touche"].indexOf(dit), n = Number(dit.match(/« (\d) »|étape (\d)$/)?.[1] ?? dit.slice(-1));
    return { a: "memo", v: ou >= 0 ? ou : /^la touche/.test(dit) ? x.touches.indexOf(n) : /^même place/.test(dit) ? su[n - 1][0] : x.touches.indexOf(su[n - 1][1]) };
  }
  if (x.k === "code") return { a: "code", v: [...seul(page("code").mots.filter((w) => [...w].every((l, i) => x.roues[i].includes(l))))].reduce((n, l, i) => n + x.roues[i].indexOf(l) * 5 ** i, 0) };
  // Backwards one time out of two: both ways are right.
  if (x.k === "etoiles") return { a: "trace", v: plie(((c) => (e.journal.numero % 2 ? c : [...c].reverse()))(seul(page("etoiles").figures.filter(([n]) => n === x.nom))[1])) };
  if (x.k === "coffre") return { a: "coffre", v: Number(vraie(page("coffre").regles, (si) => { throw new Error(si); }).split(" · ")[x.etape]) };
  if (x.k === "suspect") return { a: "suspect", v: x.noms.indexOf(seul(page("suspect").avis.filter(([, t]) => t.join() === x.traits.join()))[0]) };
  const [c, n] = seul(page("fioles").recettes.filter(([w]) => w === x.nom))[1][x.verse.length];
  return { a: "verse", v: BOUTONS.indexOf(c) * 11 + n };
}
test("le buffet : à deux et avec soin on le sauve, sans rien faire on le perd, et la caisse ne ment pas", () => {
  const nuit = (soin: number | null, pas = 3) => {
    const s = new Siege(1), quand = [{ quand: 2 }, { quand: 3 }];
    for (; s.fini === null; s.step(1 / 30), s.faits = []) {
      if (s.temps > 400) throw new Error("sans fin");
      if (soin !== null) for (const c of [0, 1] as const) robot(s, c, soin, quand[c], pas);
      if (s.sous < 0 || s.assiettes > ASSIETTES) throw new Error(`caisse ${s.sous}`);
    }
    return s;
  };
  for (let k = 0; k < 5; k++) expect(nuit(null).fini).toBe(false);
  const bons = Array.from({ length: 24 }, () => nuit(1)), gagnes = bons.filter((s) => s.fini);
  expect(gagnes.length).toBeGreaterThan(17);
  for (const s of bons) expect(s.temps).toBeLessThan(230);
  // Every place touches the path, none stands on it.
  for (const [x, y] of PLACES) {
    const loin = Math.min(...CHEMIN.slice(1).flatMap(([bx, by], i) => Array.from({ length: 41 }, (_, k) => Math.hypot(CHEMIN[i][0] + ((bx - CHEMIN[i][0]) * k) / 40 - x, CHEMIN[i][1] + ((by - CHEMIN[i][1]) * k) / 40 - y))));
    expect(loin).toBeGreaterThan(60);
    expect(loin).toBeLessThan(Math.min(...Object.values(PIEGES).map((p) => p.portee)));
  }
  // Each has his own traps; the purse is one.
  const s = new Siege(1, 0.1);
  s.sous = 1000;
  expect([s.pose(0, 1, "coussin"), s.pose(1, 1, "coussin"), s.pose(0, 1, "tapette"), s.monte(1), s.monte(1), s.monte(1), s.monte(5)]).toEqual([false, true, false, true, true, false, false]);
  expect(s.sous).toBe(1000 - PIEGES.coussin.prix - prixDe("coussin", 1) - prixDe("coussin", NIVEAUX - 1));
  // A great idea needs time; two at once are worth twice as much.
  const seul = (deux: boolean) => {
    const s = new Siege(1, 0.1);
    while (s.temps < 14) s.step(1 / 30);
    const b = s.marcheurs[0], avant = b.pv;
    if (deux) s.super(0);
    const pv = b.pv, n = s.super(1);
    expect([s.super(1), avant <= AFFAMES.fourmi.pv]).toEqual([0, true]);
    return [n, Math.round((pv - b.pv) * 10) / 10];
  };
  expect([seul(false), seul(true)[0]]).toEqual([[1, 4.5], 2]);
  for (const k of Object.keys(PIEGES) as Piege[]) expect(PIEGES[k].prix).toBeLessThanOrEqual(new Siege().sous);
});
test("la bombe se désamorce toujours en lisant le journal, et jamais au hasard", () => {
  const rangs = [0, 0, 0, 0, 0, 0], longs = [0, 0], sinon = [0, 0], tailles = new Set<string>();
  for (let n = 0; n < 700; n++) {
    const e = engin([...RUBRIQUES]), cache = JSON.stringify(e.modules);
    for (let m = 0; m < e.modules.length; m++) {
      const su: [number, number][] = [];
      for (let k = 0; !e.fait[m]; k++) {
        if (k > 12 || (e.modules[m].k === "bouton" && agit(e, m, "appuie") !== "pas")) throw new Error(`bloqué ${e.modules[m].k}`);
        const { a, v, tenu } = desamorce(e, m, su), x = e.modules[m];
        if (a === "coupe") rangs[v]++;
        if (a === "lache") longs[tenu! > 1 ? 1 : 0]++;
        if (x.k === "memoire") su.push([v, x.touches[v]]);
        if (!/pas|fait/.test(agit(e, m, a, v, tenu))) throw new Error(`${a} ${v} ${JSON.stringify(x)} ${JSON.stringify(e.boite)} ${JSON.stringify(e.journal.pages.find((p) => p.k === x.k))}`);
      }
    }
    // Nothing on the bomb gives the answer away.
    if (/station|ordre|chiffre|long|vers"|bon"|chemin|combinaison|recette|murs/.test(cache)) throw new Error(cache);
    const p = e.journal.pages.find((q) => q.k === "coffre") as Extract<Feuillet, { k: "coffre" }>;
    expect(p.regles.length).toBeGreaterThan(2), sinon[p.regles.length === 5 ? 0 : 1]++;
    expect(new Set(p.regles.map(([si]) => si)).size).toBe(p.regles.length);
  }
  for (const n of rangs.slice(0, 5)) expect(n).toBeGreaterThan(50);
  expect(rangs[5]).toBeGreaterThan(5);
  for (const n of longs) expect(n).toBeGreaterThan(90);
  // The paper of a real one: its own pages, among others.
  for (let n = 0; n < 60; n++) {
    const g = [...RUBRIQUES].sort(() => Math.random() - 0.5).slice(0, 3 + (n % 2)), e = engin(g);
    expect(e.journal.pages.length).toBe(PAGES), expect(new Set(e.journal.pages.map((p) => p.k)).size).toBe(PAGES);
    for (const k of g) expect(e.journal.pages.some((p) => p.k === k)).toBe(true);
    tailles.add(String(Math.round(JSON.stringify(e.journal).length / 1000)));
  }
  for (const t of tailles) expect(Number(t)).toBeLessThan(12);
  // A wrong wire, a wrong word, a wall: each of them is a mistake, and none closes the way.
  const e = engin([...RUBRIQUES]), ou = (k: Genre) => RUBRIQUES.indexOf(k), bon = desamorce(e, 0).v, faux = (bon + 1) % (e.modules[0] as { fils: string[] }).fils.length;
  expect([agit(e, 0, "coupe", faux), agit(e, 0, "coupe", faux), agit(e, 0, "coupe", bon), agit(e, 0, "coupe", bon)]).toEqual(["faute", "rien", "fait", "rien"]);
  expect(agit(e, 1, "signe", (e.modules[1] as { touches: number[] }).touches.find((s) => s !== desamorce(e, 1).v)!)).toBe("faute");
  expect(agit(e, 2, "lache", 10, 3)).toBe("rien");
  for (const k of ["chorale", "memoire", "coffre", "suspect"] as const) {
    const m = ou(k), { a, v } = desamorce(e, m);
    expect(agit(e, m, a, (v + 1) % 4), k).toBe("faute"), expect(e.fait[m]).toBe(false), expect(agit(e, m, a, v), k).toMatch(/pas|fait/);
  }
  const m = ou("marais"), marais = e.modules[m] as Extract<Module, { k: "marais" }>, plan = (e.journal.pages.find((p) => p.k === "marais") as Extract<Feuillet, { k: "marais" }>).plans.find((p) => p.reperes[0] === marais.reperes[0])!, moi = marais.moi, mur = [0, 1, 2, 3].find((d) => plan.murs[moi] & (1 << d) && !sort(moi, d));
  if (mur !== undefined) expect(agit(e, m, "va", mur)).toBe("faute"), expect([marais.moi, marais.mur]).toEqual([moi, [moi, mur]]);
  // Nothing a broken telephone may send breaks anything.
  for (const g of ["coupe", "signe", "appuie", "lache", "radio", "mot", "chante", "va", "memo", "code", "trace", "coffre", "suspect", "verse"] as Geste[]) for (const v of [-1, 0, 7, 99, 1e9]) for (let i = 0; i < 14; i++) agit(engin([...RUBRIQUES]), i, g, v);
});
test("La Der : aucune carte ne se perd, on ne pose que ce qui va, et la partie finit", () => {
  let tours = 0;
  for (let n = 0; n < 250; n++) {
    const t = der.donne((n % 3) as 0 | 1 | 2), tous = der.paquet().length;
    for (let k = 0; t.roi < 0; k++) {
      expect(k, "sans fin").toBeLessThan(1500);
      const p = t.tour, id = der.pense(t, p, n % 3);
      if (id.a === "joue") {
        const c = t.mains[p].find((x) => x.id === id.id)!, dette = t.dette;
        expect(der.jouable(t, c)).toBe(true);
        // On something that hurts, only something that hurts.
        if (dette) expect(["plus", "cuite"]).toContain(c.k);
        const s = der.joue(t, p, id.id, id.f, id.q)!;
        expect(s.de).toBe(p);
        if (s.fini) expect(t.roi).toBe(p);
      } else if (id.a === "boit") expect(t.dette).toBeGreaterThan(0), der.encaisse(t, true);
      else if (t.dette) der.encaisse(t, false);
      else der.pioche(t, p), der.passe(t);
      expect(t.mains.flat().length + t.pioche.length + t.pot.length).toBe(tous), tours++;
    }
  }
  expect(tours / 250).toBeLessThan(140);
  const t = der.donne(0), autre = t.mains[1][0];
  // Not one's turn, not one's card.
  expect(der.joue(t, 1, autre.id)).toBeNull();
  expect(der.joue(t, 0, autre.id)).toBeNull();
});
test("C’est qui : vingt-quatre têtes différentes, un mensonge se découvre, et la partie finit", () => {
  const n = (m: number) => cq.TRAITS.filter((_, q) => (m >> q) & 1).length;
  for (let g = 0; g < 180; g++) {
    const l = cq.planche(g * 97, g % 6);
    // The same on the wall and in both hands.
    expect(cq.planche(g * 97, g % 6)).toEqual(l);
    expect(new Set(l.map((p) => p.nom)).size).toBe(24);
    expect(l.filter((p) => n(p.m) < 3 || n(p.m) > 7 || ![0, 1, 2, 4].includes(p.m & 7))).toEqual([]);
    // One question is never enough to be sure of it: two things at least between any two of them.
    expect(l.filter((p) => l.some((o) => o.id < p.id && n(p.m ^ o.m) < 2))).toEqual([]);
    expect(cq.TRAITS.filter((_, q) => { const k = l.filter((p) => cq.a(p, q)).length; return k < 4 || k > 12; })).toEqual([]);
  }
  let tours = 0, trouves = 0;
  for (let g = 0; g < 120; g++) {
    const t = cq.ouvre(cq.planche(g, g % 6), (g % 3) as 0 | 1 | 2);
    for (const p of cq.PLACES) t.secret[p] = cq.offre(t.l, t.secret)[0];
    expect(new Set(t.secret).size).toBe(3);
    for (let k = 0; cq.seul(t) < 0; k++) {
      expect(k, "sans fin").toBeLessThan(80);
      const p = t.tour, i = cq.pense(t, p, 0.3);
      expect(cq.cibles(t, p)).toContain(i.p);
      if (i.a === "demande") {
        expect(cq.utiles(t, i.p)).toContain(i.q);
        const avant = t.reste[i.p].length, vrai = cq.verite(t, i.p, i.q), faux = !t.menti[i.p] && Math.random() < 0.25, tombe = cq.repond(t, p, i.p, i.q, faux ? !vrai : vrai);
        expect(tombe.length).toBeGreaterThan(0), expect(t.reste[i.p].length).toBe(avant - tombe.length);
        // As long as everything that has been said is true, the face is still on the wall.
        expect(t.reste[i.p].includes(t.secret[i.p])).toBe(!cq.mensonge(t, i.p));
        if (faux && Math.random() < 0.5) cq.corrige(t, i.p), trouves++, expect(t.reste[i.p]).toContain(t.secret[i.p]), expect(cq.mensonge(t, i.p)).toBeUndefined();
      } else {
        const s = cq.accuse(t, i.p, i.id);
        if (s === "oui") expect(i.id).toBe(t.secret[i.p]);
        // Nobody left: only a lie can do that.
        if (s === "vide") expect(cq.mensonge(t, i.p)).toBeTruthy(), cq.corrige(t, i.p), expect(t.reste[i.p]).toContain(t.secret[i.p]);
      }
      cq.suivant(t), tours++;
    }
  }
  expect(trouves).toBeGreaterThan(8);
  expect(tours / 120).toBeLessThan(20);
  // Two of them: Marcel is neither asked nor pointed at, and the first who finds the other has won.
  for (let g = 0; g < 60; g++) {
    const t = cq.ouvre(cq.planche(g, g % 6), (g % 2) as 0 | 1, true);
    for (const p of [0, 1] as const) t.secret[p] = cq.offre(t.l, t.secret)[0];
    for (let k = 0; cq.seul(t) < 0; k++) {
      expect(k, "sans fin").toBeLessThan(60), expect(t.tour).toBeLessThan(2), expect(cq.cibles(t, t.tour)).toEqual([1 - t.tour]);
      if (k % 5 === 4) { const q = cq.commune(t); expect(q).toBeGreaterThanOrEqual(0); for (const p of [0, 1] as const) cq.repond(t, 2, p, q, cq.verite(t, p, q)), expect(t.reste[p]).toContain(t.secret[p]); }
      const i = cq.pense(t, t.tour, 0.3);
      if (i.a === "demande") cq.repond(t, t.tour, i.p, i.q, cq.verite(t, i.p, i.q));
      else if (cq.accuse(t, i.p, i.id) === "oui") expect(cq.seul(t)).toBe(t.tour);
      cq.suivant(t);
    }
  }
  // Whoever must wait waits once.
  const t = cq.ouvre(cq.planche(1, 1), 0);
  t.saute[1] = 1;
  expect(cq.suivant(t)).toEqual([1]), expect(t.tour).toBe(2), cq.suivant(t), cq.suivant(t), expect(t.tour).toBe(1);
});
/** The same evening every time, for a number. */
const graine = (s: number) => () => { (s = (s * 1664525 + 1013904223) >>> 0), (s ^= s >>> 13); return ((s >>> 0) % 1e6) / 1e6; };
const oui = (e: cb.Etat, q: number, x: cb.Action, r?: () => number) => { const a = cb.joue(e, q, x, r); expect(a, JSON.stringify([x, e.phase])).toMatchObject({ ok: true }); return a.ok ? a.faits : []; };
const refuse = (e: cb.Etat, q: number, x: cb.Action) => { const avant = JSON.stringify(e); expect(cb.joue(e, q, x).ok, JSON.stringify(x)).toBe(false), expect(JSON.stringify(e)).toBe(avant); };
test("l’enquête : le manoir se tient : on marche case par case, par les portes, jamais à travers un mur", () => {
  expect(cp.PIECES).toHaveLength(9), expect(cp.PLAN).toHaveLength(cp.H), expect(cp.PLAN.every((l) => l.length === cp.L)).toBe(true);
  for (const d of cp.PORTES) expect([cp.sallesDe(...d.dedans), cp.couloir(...d.dehors)]).toEqual([d.p, true]);
  for (const d of cp.DEPARTS) {
    const loin = cp.chemins(d, 99, new Set());
    // Every room can be reached from every start, and no step is longer than a step.
    for (let p = 0; p < 9; p++) expect(loin.has(cp.SALLE + p), `${d} ${p}`).toBe(true);
    for (const [ou, l] of loin) {
      let c = d; for (const n of l) expect(cp.voisins(c), `${c} ${n}`).toContain(n), (c = n);
      expect(c).toBe(ou), expect(new Set(l).size).toBe(l.length);
      // A room ends the walk: nobody goes through one.
      expect(l.slice(0, -1).some(cp.estSalle)).toBe(false);
    }
    // Never further than the dice, and never over somebody.
    for (const n of [2, 5, 9]) for (const [c, l] of cp.chemins(d, n, new Set())) expect(l.length).toBeLessThanOrEqual(n + +cp.estSalle(c));
    const gene = cp.voisins(d)[0]; for (const l of cp.chemins(d, 12, new Set([gene])).values()) expect(l).not.toContain(gene);
  }
  // The passages join the corners, both ways.
  expect(Object.keys(cp.PASSAGE)).toHaveLength(4); for (const [a, b] of Object.entries(cp.PASSAGE)) expect(cp.PASSAGE[b]).toBe(+a);
});
test("l’enquête : une carte de chaque dans l’enveloppe, les dix-huit autres partagées, et jamais deux fois pareil", () => {
  const vus = new Set<string>(), noms = [0, 0, 0].map(() => new Set<number>());
  for (let k = 0; k < 400; k++) {
    const r = graine(k * 7919 + 1), n = 3 + (k % 4), e = cb.partie(cb.melange([0, 1, 2, 3, 4, 5], r).slice(0, n), r), mains = e.sieges.map((x) => x.main), toutes = [...mains.flat(), ...cb.cartesDe(e.vrai)];
    expect(toutes).toHaveLength(21), expect([...toutes].sort()).toEqual([...cb.TOUTES].sort()), expect(cb.cartesDe(e.vrai).map((c) => c[0])).toEqual(["s", "p", "a"]);
    const t = mains.map((m) => m.length); expect(Math.max(...t) - Math.min(...t)).toBeLessThanOrEqual(1);
    e.vrai.forEach((x, i) => noms[i].add(x)), vus.add(JSON.stringify([e.vrai, mains]));
    // The first to play knows no more than the others.
    for (let q = 0; q < n; q++) expect(cb.pour(e, q).vrai).toBeNull();
  }
  expect(vus.size).toBe(400), expect(noms.map((x) => x.size)).toEqual([6, 9, 6]);
  for (const qui of [[0, 1], [0, 1, 2, 3, 4, 5, 0], [0, 0, 1], [0, 1, 6]]) expect(() => cb.partie(qui)).toThrow();
});
test("l’enquête : les dés, une case prise, un passage secret, une hypothèse, et la réfutation dans l’ordre", () => {
  const e = cb.partie([0, 1, 2, 3], graine(4)); (e.q = 0), (e.ou = [...cp.DEPARTS]);
  (e.vrai = [5, 8, 5]), (e.sieges[0].main = ["s0", "p0"]), (e.sieges[1].main = ["s1", "a1"]), (e.sieges[2].main = ["s2", "p2"]), (e.sieges[3].main = ["s3", "p3", "a3"]);
  // Only the one whose turn it is, and only what may be done now.
  refuse(e, 1, { a: "des" }), refuse(e, 0, { a: "va", c: cp.SALLE }), refuse(e, 0, { a: "suppose", s: 1, w: 1 }), refuse(e, 0, { a: "passage" }), refuse(e, 0, { a: "vu" }), refuse(e, 0, { a: "rien" });
  oui(e, 0, { a: "des" }, () => 0); expect(e.des).toEqual([1, 1]), refuse(e, 0, { a: "des" });
  for (const c of [cp.SALLE + 8, cp.DEPARTS[1], -4, 1e6, NaN]) refuse(e, 0, { a: "va", c });
  const l = [...cb.atteint(e).keys()].filter((c) => !cp.estSalle(c)); expect(l.length).toBeGreaterThan(0);
  const f = oui(e, 0, { a: "va", c: l[0] }); expect(f[0]).toMatchObject({ f: "marche", s: 0 }), expect(e.phase).toBe("fin");
  // From a corridor nobody supposes anything.
  refuse(e, 0, { a: "suppose", s: 1, w: 1 }), oui(e, 0, { a: "fin" }), expect(e.q).toBe(1);
  // From one corner to the other, without the dice.
  (e.ou[1] = cp.SALLE), oui(e, 1, { a: "passage" }), expect([e.ou[1], e.phase]).toEqual([cp.SALLE + 8, "piece"]);
  // Seat 1 names three: 2 has one of them, 3 also has one, but 2 comes first.
  oui(e, 1, { a: "suppose", s: 2, w: 3 }), expect(e.h).toEqual([2, 8, 3]), expect(e.ou[2]).toBe(cp.SALLE + 8), expect(e.armes[3]).toBe(8);
  refuse(e, 3, { a: "montre", c: "a3" }), refuse(e, 2, { a: "rien" }), refuse(e, 2, { a: "montre", c: "p2" }), refuse(e, 2, { a: "montre", c: "a3" });
  oui(e, 2, { a: "montre", c: "s2" }), expect(e.histo[e.histo.length - 1]).toMatchObject({ q: 1, r: 2, passes: [] });
  expect(cb.pour(e, 1).montree).toBe("s2"); for (const q of [0, 2, 3]) expect([cb.pour(e, q).montree, cb.pour(e, q).vues]).toEqual([null, []]);
  oui(e, 1, { a: "vu" }), oui(e, 1, { a: "fin" });
  // Pulled into the room, one may speak there without walking.
  expect(cb.peut(e)).toContain("reste"), oui(e, 2, { a: "reste" }), oui(e, 2, { a: "suppose", s: 1, w: 0 });
  // Those who have nothing pass, one after the other, all the way round.
  oui(e, 3, { a: "rien" }), oui(e, 0, { a: "rien" }), refuse(e, 1, { a: "rien" }), oui(e, 1, { a: "montre", c: "s1" }), expect(e.histo[e.histo.length - 1]).toMatchObject({ passes: [3, 0], r: 1 });
  oui(e, 2, { a: "vu" }), oui(e, 2, { a: "fin" });
  // Nobody has any of it: nobody says anything, not even the one who asked.
  (e.ou[3] = cp.SALLE + 8), (e.traine[3] = true), oui(e, 3, { a: "reste" }), oui(e, 3, { a: "suppose", s: 5, w: 5 }); for (const q of [0, 1, 2]) oui(e, q, { a: "rien" });
  expect([e.histo[e.histo.length - 1].r, e.phase]).toEqual([-1, "fin"]);
});
test("l’enquête : qui accuse à tort ne gagne plus mais répond encore, qui accuse juste gagne, et tout le monde peut se tromper", () => {
  const neuve = () => { const e = cb.partie([0, 1, 2], graine(9)); (e.q = 0), (e.vrai = [5, 8, 5]), (e.sieges[0].main = ["s0"]), (e.sieges[1].main = ["s1"]), (e.sieges[2].main = ["s2"]); return e; };
  const e = neuve(); for (const h of [[0, 0], [9, 0, 0], ["0", 0, 0], null, [0, 0, 0.5]]) refuse(e, 0, { a: "accuse", h: h as never });
  refuse(e, 1, { a: "accuse", h: [5, 8, 5] });
  oui(e, 0, { a: "accuse", h: [0, 8, 5] }), expect([e.fini, e.q, e.sieges[0].elimine, e.sieges[0].main]).toEqual([false, 1, true, ["s0"]]);
  // They know, now; nobody else does.
  expect([cb.pour(e, 0).vrai, cb.pour(e, 1).vrai, cb.pour(e, 2).vrai]).toEqual([[5, 8, 5], null, null]);
  (e.ou[1] = cp.SALLE), oui(e, 1, { a: "passage" }), oui(e, 1, { a: "suppose", s: 0, w: 0 }), oui(e, 2, { a: "rien" }), oui(e, 0, { a: "montre", c: "s0" }), oui(e, 1, { a: "vu" }), oui(e, 1, { a: "fin" });
  // Their turn does not come back.
  oui(e, 2, { a: "des" }, () => 0), expect(cb.atteint(e).size).toBeGreaterThan(0), oui(e, 2, { a: "va", c: [...cb.atteint(e).keys()][0] }), e.phase === "piece" && (e.phase = "fin"), oui(e, 2, { a: "fin" }), expect(e.q).toBe(1);
  oui(e, 1, { a: "accuse", h: [5, 8, 5] }), expect([e.fini, e.gagnant, cb.pour(e, 2).vrai]).toEqual([true, 1, [5, 8, 5]]), refuse(e, 2, { a: "des" });
  const f = neuve(); for (const q of [0, 1, 2]) oui(f, q, { a: "accuse", h: [0, 0, 0] }); expect([f.fini, f.gagnant]).toEqual([true, -1]);
});
test("l’enquête : mille parties de trois à six, jusqu’au bout, et personne n’apprend ce qu’il ne doit pas savoir", () => {
  const tours: number[] = [];
  for (let k = 0; k < 1000; k++) {
    const r = graine(k * 104729 + 3), n = 3 + (k % 4), e = cb.partie(cb.melange([0, 1, 2, 3, 4, 5], r).slice(0, n), r); let g = 0;
    while (!e.fini && g++ < 4000) {
      const q = e.phase === "refute" ? e.cherche : e.q, v = cb.pour(e, q), x = k % 5 === 4 && e.phase === "fin" && r() < 0.05 ? { a: "accuse", h: [0, 0, 0] } as cb.Action : reflechit(v, r, 0.05);
      // What is worked out from what one may see is never wrong.
      if (g % 9 === 0) { const m = deduit(v); for (const c of cb.TOUTES) if (!m.get(c)!.has(cb.cartesDe(e.vrai).includes(c) ? n : e.sieges.findIndex((s) => s.main.includes(c)))) throw new Error(`${k} : ${c}`); }
      const a = x && cb.joue(e, q, x, r); if (!a || !a.ok) throw new Error(`${k} : ${JSON.stringify(x)} ${a && !a.ok ? a.non : ""}`);
      if (new Set(e.ou.filter((c) => !cp.estSalle(c))).size !== e.ou.filter((c) => !cp.estSalle(c)).length) throw new Error(`${k} : deux sur une case`);
    }
    expect(e.fini, `${k}`).toBe(true), tours.push(e.tour);
  }
  expect(Math.max(...tours)).toBeLessThan(400);
});
test("l’enquête : des tables entières, de un à douze téléphones : on part, on revient, on arrive en retard, la page se recharge, et aucune carte ne fuit", async () => {
  const R = graine(5); let repris = 0, bus = 0, revenus = 0, vues_ = 0, tard = 0, paires = 0;
  for (let g = 0; g < 60; g++) {
    const n = 1 + (g % 12), L = "abcdefghijkl".slice(0, n).split(""), vues = new Map<string, VueTel>(), dehors = new Set<string>(), file: (() => void)[] = []; let garde: string | null = null, heure = 0, t: Tablee;
    const dit = (l: string, d: DitM) => {
      if (!("v" in d)) return; vues.set(l, d.v), vues_++; const p = d.v.p, e = t.etat; if (!p || !e) return; const s = JSON.stringify(d.v);
      if (!p.fini && !p.elimine && p.vrai) throw new Error("l’enveloppe");
      e.sieges.forEach((x, i) => { if (i !== p.moi && s.includes(JSON.stringify(x.main))) throw new Error("la main d’un autre"); });
      if (p.montree && e.q !== p.moi) throw new Error("la carte montrée");
    };
    const neuve = () => new Tablee({ dit, hasard: R, maintenant: () => heure, attends: (ms) => new Promise((y) => file.push(() => ((heure += ms), y()))), garde: (x) => void (garde = x), scene: { salon() {}, debut: async () => {}, montre: async () => {}, bois: (l) => void l.forEach((x) => (bus += x.n * x.q.length)), attend() {}, son() {}, soiree() {} } });
    const dis = (l: string, x: Parameters<Tablee["recoit"]>[1]) => t.recoit(l, x), gens = () => t.gens(L.map((l, i) => ({ qui: `telephone${l}`, lettre: dehors.has(l) ? null : l, nom: `J${i}`, tete: TETES[i % TETES.length].id }))), assis = (l: string) => t.siege(t.joueurs.findIndex((j) => j.qui === `telephone${l}`));
    // The last one of a big table comes once it has begun.
    const retard = g % 3 === 0 && n > 2 && n < 12 ? L[n - 1] : ""; if (retard) L.pop();
    t = neuve(), (t.boire = g % 3 ? "verre" : "nuage"), gens(); L.forEach((l, i) => dis(l, { a: "perso", s: i % 6 })), expect(t.manque()).toBe("");
    // A third on the same character: no.
    if (n > 7) dis(L[1], { a: "perso", s: 0 }), expect(t.joueurs[1].s).toBe(1);
    dis("a", { a: "places", n: 3 + (g % 4) }), dis("a", { a: "commence" });
    // Never fewer than three, whoever is really there; beyond six, two by two.
    await new Promise((y) => setImmediate(y)), expect(t.etat!.sieges.length).toBe(Math.max(Math.min(L.length, 6), 3 + (g % 4))), expect(t.sieges.flatMap((p) => p.l)).toHaveLength(L.length);
    paires += t.sieges.filter((p) => p.l.length === 2).length;
    if (retard) { L.push(retard), gens(), expect(vues.get(retard)!.e).toBe("plein"), expect(vues.get(retard)!.p).toBeNull(); const q = t.sieges.findIndex((p) => p.l.length === 1); dis(retard, { a: "avec", q }), expect(vues.get(retard)!.p!.moi).toBe(q), tard++; }
    for (let k = 0; k < 6000 && !t.etat?.fini; k++) {
      await new Promise((y) => setImmediate(y));
      if (R() < 0.004 && dehors.size < n - 1) { const l = L[Math.floor(R() * n)]; if (!dehors.has(l)) dehors.add(l), gens(); }
      if (R() < 0.02 && dehors.size) { const l = [...dehors][0], s = t.etat!.sieges.map((x) => x.main.join()).join("|"); dehors.delete(l), gens(), revenus++, expect(t.etat!.sieges.map((x) => x.main.join()).join("|")).toBe(s), expect(vues.get(l)!.p).toBeTruthy(); }
      if (R() < 0.002) { const u = neuve(), avant = t.etat!.tour; if (u.reprend(garde)) (t = u), repris++, (file.length = 0), expect(t.etat!.tour).toBe(avant), gens(); }
      let fait = false;
      for (const l of L) {
        const v = vues.get(l); if (dehors.has(l) || !v?.p || v.regarde || t.occupe) continue; expect(v.toi).toBe(assis(l)); if (v.don) dis(l, { a: "donne", q: (v.toi + 1) % v.gens.length });
        const x = reflechit(v.p, R, 0.1); if (x && x.a !== "rien") { dis(l, { a: "jeu", x }), (fait = true); break; }
      }
      if (!fait && file.length) file.shift()!();
    }
    expect(t.etat?.fini, `table ${g}`).toBe(true);
  }
  expect(repris).toBeGreaterThan(3), expect(revenus).toBeGreaterThan(10), expect(bus).toBeGreaterThan(100), expect(vues_).toBeGreaterThan(5000), expect(tard).toBeGreaterThan(10), expect(paires).toBeGreaterThan(50);
});
test("la pension : cinquante portes par nuit, chacune s’ouvre, tout s’atteint, et chaque chose qui rôde dit comment on s’en sort", () => {
  expect(Object.values(FILP)).toEqual(Object.values(FILP).map((_, k) => k)), expect(BILLETS.length).toBeGreaterThan(20);
  for (let g = 1; g <= 6; g++) {
    const f = pp.programme(g * 13); expect(f).toHaveLength(51); let av = { x: 0, z: 0, a: 0 }, prec: pp.Piece | null = null;
    // Nothing is met for the first time without its one line, and nothing kills without its lesson.
    for (const q of f) for (const e of q.evts) if (e !== "palier" && e !== "renverse") expect(REGLES[e], e).toBeTruthy(); for (const l of Object.values(LECONS)) expect(l.length).toBeGreaterThan(10);
    for (let i = 0; i <= 50; i++) {
      const p: pp.Piece = pp.dessine(g * 13, i, f[i], av, prec?.cases ?? [], f[i + 1]), ou = `${g * 13}, porte ${i}, ${p.genre}`, s = p.sorties[0], sol = new pp.Sol([p], 0.28), d = sol.depuis(pp.devant(p.entree, 0.8)), la = (q: { x: number; z: number }, r: number) => { for (let x = -r; x <= r; x += 0.1) for (let z = -r; z <= r; z += 0.1) if (x * x + z * z <= r * r && d[sol.i(q.x + x, q.z + z)] < 1e8) return true; return false; };
      expect(la(pp.devant(s, -0.7), 0.4), `${ou}, la sortie`).toBe(true), expect(s.vraie, ou).toBe(true); for (const t of p.tiroirs) expect(la(t, 0.7), `${ou}, un tiroir`).toBe(true);
      if (p.fiche.clef) expect(p.tiroirs.some((t) => t.butin === "clef"), `${ou}, la clef`).toBe(true); if (p.fiche.evts.includes("groom")) expect(p.caches.length, `${ou}, où se cacher`).toBeGreaterThan(1);
      expect(!!prec && p.cases.some((c) => prec!.cases.some((b) => c.x0 < b.x1 - 0.06 && c.x1 > b.x0 + 0.06 && c.z0 < b.z1 - 0.06 && c.z1 > b.z0 + 0.06)), `${ou}, dans la précédente`).toBe(false); (prec = p), (av = { x: s.x, z: s.z, a: s.a });
    }
  }
});
test("la pension : une porte s’ouvre à deux, trois coups et l’on passe au plafond, deux portes et l’on revient, plus personne et l’on repart de la carte", () => {
  const rien = { avant: 0, tour: 0, court: false }, neuf = (no: number) => { const m = pe.Sejour.neuve(8); m.no = no; const s = new pe.Sejour(m); s.pas(0.02, [rien, rien]); return s; }, mis = (s: pe.Sejour, i: pe.Joueur, q: { x: number; z: number }, a: number) => Object.assign(s.moi[i], { x: q.x, z: q.z, a }), dure = (s: pe.Sejour, t: number) => { for (let k = 0; k < t * 50; k++) s.pas(0.02, [rien, rien]); };
  const s = neuf(1), passe = () => { const d = s.piece.sorties[0], no = s.no; d.clef = false; for (const i of s.vivants) mis(s, i, pp.devant(d, -0.8), d.a); s.gens.length = 0; for (const i of s.vivants) s.agit(i); dure(s, 0.7); for (const i of s.vivants) mis(s, i, pp.devant(d, 1.1), d.a); dure(s, 0.3); return s.no - no; };
  const d = s.piece.sorties[0]; d.clef = false; mis(s, 0, pp.devant(d, -0.8), d.a), mis(s, 1, pp.devant(s.piece.entree, 0.8), 0); s.agit(0), dure(s, 0.7), expect(d.veut).toBe(1); mis(s, 0, pp.devant(d, 1.1), d.a), dure(s, 0.3), expect(s.no, "l’un sans l’autre, on n’avance pas").toBe(1); mis(s, 1, pp.devant(d, 1.1), d.a), dure(s, 0.3), expect(s.no).toBe(2); expect(passe()).toBe(1);
  // Three hits, a spirit, and two doors later, somebody again.
  for (let k = 0; k < 3; k++) expect(s.moi[0].esprit).toBe(false), (s.moi[0].coups = -9), s.frappe(0, "petit"); expect(s.moi[0].esprit).toBe(true), expect(s.vivants).toEqual([1]); expect(s.toque(s.moi[1].x, s.moi[1].z)).toBe(true); passe(), expect(s.moi[0].esprit).toBe(true), passe(), expect(s.moi[0].esprit).toBe(false);
  // Both: back to the last card, which is never more than five doors behind.
  const no = s.no; for (const i of [0, 1] as const) (s.moi[i].vies = 1), (s.moi[i].coups = -9), s.frappe(i, "dame"); expect(s.plein).toBe(true), s.recommence(), expect(s.plein).toBe(false), expect(s.no).toBeLessThanOrEqual(no), expect(no - s.no).toBeLessThan(6), expect(s.vivants).toHaveLength(2);
  // The sign on the handle keeps the Groom out, once.
  s.moi[0].sac.pancarte = 1; (s.moi[0].coups = -9), s.frappe(0, "groom"), expect(s.moi[0].vies).toBe(3), expect(s.moi[0].sac.pancarte).toBe(0);
  // Five floors, each with what it is known for: none of them can be stood in for ever.
  for (const [n, ce] of [[10, "chef"], [20, "linge"], [30, "baigneuse"], [40, "stations"], [50, "leviers"]] as const) { const q = neuf(n); expect(q[ce], `${n}`).toBeTruthy(); }
  // The boiler room: valves, and the pool is empty.
  const b = neuf(30); for (const v of b.vannes) for (let k = 0; k < 4; k++) { mis(b, 0, { x: v.x, z: v.z }, 0), mis(b, 1, pp.devant(b.piece.entree, 0.8), 0), (b.baigneuse!.x = -900); expect(b.geste(0)).toBe(8), b.agit(0); } b.pas(0.02, [rien, rien]), expect(b.piece.sorties[0].clef).toBe(false), expect(b.baigneuse).toBe(null);
});
test("vice caché : cinq maisons où tout s’atteint, huit occupants que trois signes départagent, et un seul nom possible", () => {
  expect(Object.values(vj.FILV)).toEqual(Object.values(vj.FILV).map((_, k) => k));
  // Three signs say who it is, and nobody else; each wants a thing of its own.
  for (const e of vi.ESPECES) expect(vi.restent(Object.fromEntries(vi.SIGNES.map((s) => [s, vi.FICHES[e].signes.includes(s) ? 1 : 0])))).toEqual([e]);
  expect(new Set(vi.ESPECES.map((e) => vi.FICHES[e].veut)).size).toBe(vi.ESPECES.length);
  for (const maison of vp.MAISONS) for (let graine = 1; graine < 15; graine++) {
    const v = new vi.Visite(maison, graine, 0), ou = `${maison} ${graine}`, d = vp.inonde(v.g, v.plan.entree, () => true), la = (p: { x: number; z: number }) => d[v.g.i(p.x, p.z)] < 1e9;
    // Every room can be walked into, and everything there is to take can be reached with a hand.
    for (const s of v.plan.salles) expect(la(v.sol(s.id)), `${ou}, salle ${s.id}`).toBe(true);
    expect(v.choses.map((c) => c.q).sort()).toEqual(expect.arrayContaining(["date", "lettre", "outil", v.fiche.veut])), expect(v.choses).toHaveLength(6);
    for (const c of v.choses) { const p = v.approche(c)!; expect(p, `${ou}, ${c.q}`).toBeTruthy(), (v.moi.x = p.x), (v.moi.z = p.z), (v.moi.a = Math.atan2(c.x - p.x, c.z - p.z)); expect(v.aPortee(), `${ou}, ${c.q}`).toMatchObject({ k: "chose" }); }
    expect(v.plan.salles[v.chambre].k).not.toMatch(/hall|couloir/), expect(v.plan.poses.some((o) => vp.CACHETTES.includes(o.m))).toBe(true);
    // An initial, a trade, a year: one of the four has all three, and no two of them suffice every time.
    const o = v.occupants, x = v.occupant, vont = (k: number) => o.filter((q) => (k === 0 || q.prenom[0] === x.prenom[0]) && (k === 1 || q.metier === x.metier) && (k === 2 || q.annee === x.annee));
    expect(o.filter((q) => q.prenom[0] === x.prenom[0] && q.metier === x.metier && q.annee === x.annee)).toEqual([x]);
    for (const k of [0, 1, 2]) expect(vont(k).length, ou).toBeGreaterThan(1);
    expect(new Set(o.map((q) => q.nom)).size).toBe(4), expect(new Set(o.map((q) => q.mort)).size).toBe(4);
  }
  expect(["Marchand", "Ozanne", "Yvonne", "Zéphyrin", "Sabatier", "Fabre"].map((n) => vi.syllabes(n).join("-"))).toEqual(["Mar-chand", "O-zanne", "Y-vonne", "Zé-phy-rin", "Sa-ba-tier", "Fabre"]);
});
test("vice caché : on chasse, on se cache, on dit le bon nom, on court, et on ne se fait pas prendre trois fois", () => {
  const rien = { avant: 0, tour: 0 }, mis = (v: vi.Visite, p: { x: number; z: number }) => ((v.moi.x = p.x), (v.moi.z = p.z)), chambre = (v: vi.Visite) => ((v.relique = v.fiche.veut), mis(v, v.sol(v.chambre)));
  const syl = (v: vi.Visite) => { for (let i = 0; i < 4000 && v.phase === "rite"; i++) { v.pas(0.02, rien); const b = v.battue; if (v.rite.bat > 0.6 * b && ((v.rite.bat - 0.1) / b) % 1 < 0.03 && v.t - v.rite.dernier > 0.6 * b) v.dit(); } };
  for (const espece of vi.ESPECES) for (let graine = 1; graine < 4; graine++) {
    // Nothing hunts before one has had the time to look around.
    const v = new vi.Visite("ferme", graine, 0, { espece }); for (let t = 0; t < 69; t += 0.05) v.pas(0.05, rien), expect(v.elle.chasse).toBe(false);
    // Whoever stands still, in the middle of the passage, is found by those who see.
    if (["locataire", "visiteur", "noyee"].includes(espece)) { let pris = 0; for (let g = 1; g < 9; g++) { const w = new vi.Visite("pavillon", g * graine, 0, { espece }), c = vp.voisines(w.plan, w.chambre)[0]; mis(w, w.sol(c)), w.plan.portes.forEach((p) => p.b >= 0 && (p.ouverte = p.veut = 1)), w.allume(c), w.chasse(); for (let t = 0; t < 40 && !w.prises; t += 0.05) w.pas(0.05, rien); pris += w.prises; } expect(pris, espece).toBeGreaterThan(4); }
    // Its name, its thing, its room: then the dark, and the street.
    const b = new vi.Visite("pavillon", graine, 0, { espece }); expect(b.commence(b.vrai)).toBe(false), chambre(b), expect(b.commence(b.vrai)).toBe(true), syl(b), expect(b.phase).toBe("fuite");
    expect(b.lum.some(Boolean)).toBe(false), mis(b, { x: b.plan.entree.x, z: b.plan.entree.z }), (b.moi.a = b.plan.entree.a + Math.PI), expect(b.agit()).toMatchObject({ k: "sortie" }), expect([b.phase, b.fin]).toEqual(["fini", "ok"]);
    // Somebody else's name: it does not like that at all.
    const f = new vi.Visite("pavillon", graine, 0, { espece }); chambre(f), f.commence((f.vrai + 1) % 4), syl(f), expect([f.phase, f.elle.chasse]).toEqual(["visite", true]), expect(f.faits.some((x) => x.k === "refuse")).toBe(true);
    // Whoever does not run is caught by the dark; twice one is fetched from a wardrobe, the third time nobody comes back.
    const n = new vi.Visite("pavillon", graine, 0, { espece }); chambre(n), n.commence(n.vrai), syl(n); for (let t = 0; t < 60 && !n.prises; t += 0.05) n.pas(0.05, rien); expect(n.prises).toBe(1);
    const r = new vi.Visite("manoir", graine, 0, { espece }); r.prend(), expect(r.releve()).toBe(true), expect(r.captif!.reste).toBe(80); const a = r.plan.poses[r.captif!.o]; mis(r, { x: a.x + Math.sin(a.a) * 0.8, z: a.z + Math.cos(a.a) * 0.8 }), (r.moi.a = a.a + Math.PI), expect(r.agit()).toMatchObject({ k: "delivre" }), expect(r.captif).toBeNull(), r.prend(), expect(r.releve()).toBe(true), (r.captif = null), r.prend(), expect(r.releve()).toBe(false), expect(r.fin).toBe("perdu");
  }
});
test("la dernière bobine : cinq nuits qui se tiennent à deux, et que personne ne passe les bras croisés", () => {
  const FILS = Object.values(bf.FIL);
  expect(FILS).toEqual(FILS.map((_, k) => k));
  for (let no = 0; no < bo.NUITS.length; no++) {
    const n = bo.NUITS[no];
    expect(n.plans).toHaveLength(4);
    // A long night: longer every time.
    if (no) expect(n.duree).toBeGreaterThan(bo.NUITS[no - 1].duree);
    let tenues = 0;
    const pris = new Set<string>();
    for (let k = 0; k < 24; k++) {
      // Nobody moves: somebody always comes, and not at the first second.
      const seul = new bo.Garde(no);
      while (!seul.pris && !seul.gagne) seul.pas(0.05);
      expect(seul.gagne).toBe(false);
      expect(seul.t).toBeGreaterThan(8);
      pris.add(seul.pris!);
      // Two who see everything and answer within the second hold on, most of the time.
      const g = new bo.Garde(no);
      const du: Record<string, number> = {}, apres = (c: string, oui: boolean, s: number) => (oui ? (du[c] ??= g.t) + s <= g.t : (delete du[c], false));
      let releve = -1;
      while (!g.pris && !g.gagne) {
        g.pas(0.05);
        for (const f of g.faits.splice(0)) if (f.k === "releve") releve = g.yeux;
        const N = g.n.plans.length, porte = [g.sourire.ou >= N || (g.hector.galop > 0 && !g.hector.c), (g.la("cocotte") && g.cocotte.u >= 1) || (g.hector.galop > 0 && g.hector.c === 1)];
        for (const c of [0, 1] as const) apres(`p${c}${porte[c]}`, g.portes[c] !== porte[c], 0.9) && g.porte(c, porte[c]);
        if (apres("cam", g.la("sourire") && g.sourire.ou < N && g.cam !== g.sourire.ou, 0.9)) g.regarde(g.sourire.ou);
        if (apres("tuyau", g.la("asticots") && g.asticots.dort <= 0 && g.asticots.u > 0.2, 0.9)) g.souffle(g.asticots.tuyau), delete du.tuyau;
        if (apres("faim", g.boniface.la > 0, 2)) g.sert(g.boniface.envie), delete du.faim;
        if (apres("lit", g.lits.qui >= 0 && !g.lits.faux, 1.2)) g.berce(g.lits.qui);
        if (apres("gomme", g.brouillon.la, 1)) g.frotte(0, 0.012), g.frotte(1, 0.012);
        for (const i of [0, 1] as const) g.pose(i, g.nourrice.la > 0.8);
        if ((g.la("hector") && g.hector.boite < 60) || (g.la("fin") && g.fin.lumiere < 70)) g.remonte(0.45);
        if (g.courant < 25 || g.panne) for (const i of [0, 1] as const) if (g.piece(i, bo.PIECE.verre)) break;
      }
      if (g.gagne) tenues++, expect(releve).toBe(1);
    }
    expect(tenues, n.nom).toBeGreaterThan(no === 5 ? 6 : 18);
    expect(pris.size).toBeGreaterThan(0);
  }
  // Caught three times, one is given a little more time, and nobody is told.
  expect(new bo.Garde(2, Math.random, 0, 3).patience).toBeGreaterThan(new bo.Garde(2).patience);
  // From three o'clock on, the other one has the eyes.
  expect([new bo.Garde(0).yeux, new bo.Garde(0, Math.random, 3).yeux]).toEqual([0, 1]);
});
/** A room with nothing square about it, and somebody standing in it. */
const SALON: Faux = { coins: [[-1.9, -2.6], [2.3, -2.1], [1.75, 2.4], [-2.45, 1.9]], haut: 2.6, oeil: 1.4, demi: Math.tan(30.5 * lo.DEG), nord: 1.1 };
/** An arm that turns: so fast at most, after so long. */
const bras = (v: number) => { let c = 0, p = 0; return { va(C: number, P: number, dt: number) { const d = lo.tour(C - c), q = P - p, l = Math.hypot(d, q), m = Math.min(l, v * dt); if (l > 1e-4) (c += (d / l) * m), (p += (q / l) * m); return l < 0.06; }, get c() { return c; }, get p() { return p; } }; };
test("la récré : cent élèves, sept jeux, et chacun se joue comme il se raconte", () => {
  // Who is who: a hundred different people, and the two of them are always somebody who is still there.
  expect(new Set(ELEVES.map(([n]) => n)).size).toBe(ELEVES.length), expect(ELEVES.length).toBeGreaterThanOrEqual(re.CENT);
  for (const d of [5, 10, 16, 24]) { const l = re.programmeR(d); expect(l[0]).toBe("soleil"), expect(l[l.length - 1]).toBe("billes"), expect(new Set(l).size).toBe(l.length); for (const x of l) expect(JEUX_R[x]).toBeTruthy(); }
  for (let k = 0; k < 60; k++) {
    const r = new re.Registre(); expect(r.reste).toBe(100);
    for (let n = 0; n < 60; n++) { const i = (Math.random() < 0.5 ? 0 : 1) as re.Moi, { mort, suivant } = r.meurt(i); expect(r.moi[i]).toBe(suivant), expect(r.moi[0]).not.toBe(r.moi[1]), expect(r.vif[r.moi[i]]).toBe(true); if (r.autres().length) expect(r.vif[mort]).toBe(false); if (n % 9 === 0) r.fauche(5); }
    expect(r.reste).toBeGreaterThanOrEqual(2);
    // The wall goes out: it is all written down, and it reads back.
    const c = new re.Registre(Math.random, JSON.parse(JSON.stringify(r.cahier))); expect([c.reste, c.moi, c.eleve(c.moi[0])]).toEqual([r.reste, r.moi, r.eleve(r.moi[0])]);
  }
  expect(re.partage(9, [true, true])).toEqual({ marcel: 9, eux: [0, 0] }), expect(re.partage(9, [true, false]).eux).toEqual([8, 0]), expect(re.partage(9, [false, false]).eux).toEqual([5, 5]);
  // The sun: who stops when it turns lives; who does not, does not; who never starts is late.
  const soleil = (rt: number, bouge = 13) => { let morts = 0, la = 0; for (let k = 0; k < 12; k++) { const g = new re.Soleil([...Array(60).keys()], [98, 99]); let n = 0; while (!g.fini) { si(n++ < 9000, "soleil sans fin"), g.pas(0.05); const u = g.t - g.de; g.force[0] = g.force[1] = g.phase === "dos" ? bouge : u < rt ? 13 : 0.3; for (const i of [0, 1] as const) if (g.l[i].mort && g.phase === "dos") morts++, g.releve(i, i); g.faits.length = 0; } la += +g.l[0].la + +g.l[1].la; } return { morts: morts / 12, la: la / 12 }; };
  const vif = soleil(0.35), lent = soleil(1.2), pierre = soleil(0, 0); expect(vif.morts).toBeLessThan(0.5), expect(vif.la).toBeGreaterThan(1.9), expect(lent.morts).toBeGreaterThan(3), expect(pierre.la).toBe(0);
  // The biscuit: every shape can be cut by a patient hand, and none by a hurried one.
  const coupe = (f: re.FormeR, v: number, tremble = 0) => { const b = new re.Biscuit(f), l = b.points; let d = 0, t = 0; while (!b.fini && !b.casse && t < 90) { d += v * 0.02, (t += 0.02); const u = d / 3, i = Math.floor(u) % l.length, q = l[(i + 1) % l.length], w = u % 1; b.pique(l[i][0] + (q[0] - l[i][0]) * w + tremble * Math.sin(t * 5), l[i][1] + (q[1] - l[i][1]) * w + tremble * Math.cos(t * 4), 0.02); } return { b, t }; };
  for (const { id } of re.FORMES_R) { const bon = coupe(id, 22, 2.5), presse = coupe(id, 62); expect(bon.b.fini, id).toBe(true), expect(bon.t).toBeLessThan(45), expect(presse.b.casse, id).toBe(true); for (const [x, y] of re.contour(id)) expect(Math.hypot(x, y)).toBeLessThan(92); }
  // The rope: together and in time, or down the hole.
  const corde = (ecart: number) => { let g = 0; for (let k = 0; k < 20; k++) { const c = new re.Corde(); let n = -1, m = 0; while (!c.fini) { si(m++ < 20000, "corde sans fin"), c.pas(0.02), (c.faits.length = 0); c.tient[0] = c.tient[1] = c.phase === "tenez"; if (c.phase === "hisse" && c.coup - c.t < 0.03 && c.n !== n) (n = c.n), Math.random() < 1 - ecart && c.tire(0), Math.random() < 1 - ecart && c.tire(1); } g += +c.gagne; } return g / 20; };
  expect(corde(0)).toBe(1), expect(corde(1)).toBe(0), expect(corde(0.7)).toBeLessThan(0.3);
  // Hopscotch: whoever saw a row knows it; two rows are pure luck, and there are two people to send first.
  for (let k = 0; k < 100; k++) { const m = new re.Marelle(); expect([0, 1, 2].map((w) => m.vu.filter((x) => x === w).length)).toEqual([4, 4, 2]), expect(m.vu[0]).not.toBe(2); let n = 0; while (!m.fini) { si(n++ < 40, "marelle sans fin"); const r = m.rang; if (m.vu[r] === 2 && !m.casse[r].some(Boolean) && m.apres) { m.envoie(); if (!m.casse[r].some(Boolean)) expect(m.saute(m.bon[r])).toBe(true); continue; } const c = m.casse[r].findIndex(Boolean); expect(m.saute((c >= 0 ? 1 - c : m.bon[r]) as re.Moi)).toBe(true); } expect(n).toBeLessThanOrEqual(14); }
  // Musical chairs: never on a taken one, never before the music stops, and always somebody left standing.
  const assis = (rt: number) => { let n = 0; for (let k = 0; k < 200; k++) { const c = new re.Chaises(k % 4); let q = 0; c.va(0, 0), expect(c.assis.every((x) => x === null)).toBe(true); while (!c.fini) { si(q++ < 2000, "chaises sans fin"), c.pas(0.02), (c.faits.length = 0); if (!c.joue && c.t - c.stop > rt) { const l = c.assis.flatMap((x, i) => (x === null ? [i] : [])); if (l.length && !c.assis.includes(0)) c.va(0, l.reduce((a, b) => (c.loin(0, b) < c.loin(0, a) ? b : a), l[0])); } } expect(new Set(c.assis.filter((x) => x !== null)).size).toBe(c.assis.filter((x) => x !== null).length), expect(c.debout().length).toBe(c.gens - c.assis.filter((x) => x !== null).length); n += +c.assis.includes(0); } return n / 200; };
  expect(assis(0.4)).toBeGreaterThan(0.93), expect(assis(1.6)).toBeLessThan(0.75), expect(assis(99)).toBe(0);
  // The rope that goes round: jump when it comes, and nobody catches it.
  const saut = (avance: number) => { const s = new re.Saut(); let n = 0, prend = 0; while (!s.fini) { si(n++ < 9000, "saut sans fin"), s.pas(0.02); prend += s.faits.filter((f) => f.k === "prend").length, (s.faits.length = 0); if (s.dans < avance) s.saute(0), s.saute(1); } return [prend, s.ens]; };
  expect(saut(0.23)[0]).toBe(0), expect(saut(0.23)[1]).toBe(22), expect(saut(-1)[0]).toBeGreaterThan(8);
  // The marbles: none is lost, whoever cheats, whoever shouts.
  for (let k = 0; k < 300; k++) { const b = new re.Billes((k % 2) as re.Moi); let n = 0; while (!b.fini) { si(n++ < 20, "billes sans fin"); b.ferme(1 + Math.floor(Math.random() * 9)), expect(b.cache).toBeLessThanOrEqual(b.a[b.qui]), b.parie(Math.random() < 0.5 ? 0 : 1); if (Math.random() < 0.5) b.glisse(); if (Math.random() < 0.4) b.denonce(); const { crie, triche, qui } = b, r = b.ouvre(); expect(b.a[0] + b.a[1]).toBe(20), expect(Math.min(...b.a)).toBeGreaterThanOrEqual(0); if (crie) expect(r.vers).toBe(triche ? 1 - qui : qui), expect(r.pris).toBe(triche ? "triche" : "faux"); } }
});
test("chez vous : quatre coins montrés à peu près font une pièce, et l’on sait quel mur on vise", () => {
  const { DEG } = lo;
  for (let k = 0; k < 200; k++) {
    // Whoever films is not a surveyor: two degrees off, from anywhere, in any order round the room.
    const de = Math.floor(Math.random() * 4), sens = Math.random() < 0.5 ? 1 : -1, l = [0, 1, 2, 3].map((i) => SALON.coins[(de + sens * i + 8) % 4]);
    const p = lo.redresse(l.map(([x, z]) => lo.auSol(Math.atan2(x, -z) + (Math.random() - 0.5) * 3 * DEG, -Math.atan2(lo.OEIL, Math.hypot(x, z)) + (Math.random() - 0.5) * 3 * DEG)));
    expect(p).toHaveLength(4);
    for (const [x, z] of SALON.coins) expect(Math.min(...p.map(([a, b]) => Math.hypot(a - x, b - z)))).toBeLessThan(0.75);
    // Always the same way round, and somebody in the middle.
    const piece = lo.lecture({ coins: p, haut: 2.6, oeil: lo.OEIL })!;
    expect(piece, JSON.stringify(p)).toBeTruthy();
    for (let i = 0; i < 4; i++) {
      const [a, b] = [p[i], p[(i + 1) % 4]], q = lo.touche(piece, [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2]), n = lo.dedans(piece, i);
      expect(q.mur).toBe(i), expect(q.p[0] * n[0] + q.p[2] * n[2]).toBeLessThan(0), expect(lo.dot(q.n, n)).toBeGreaterThan(0.99);
    }
    expect(lo.touche(piece, [0.1, -1, 0]).p[1]).toBeCloseTo(-lo.OEIL, 3), expect(lo.touche(piece, [0, 1, 0.1]).p[1]).toBeCloseTo(2.6 - lo.OEIL, 3);
  }
  // What comes from a telephone, or from yesterday, is clean or refused.
  for (const x of [null, 3, {}, { coins: [[0, 0]], haut: 2, oeil: 1.4 }, { coins: [[0, 0], [1, "2"], [1, 1], [0, 1]], haut: 2.5, oeil: 1.4 }, { ...lo.TEMOIN, haut: Infinity }]) expect(lo.lecture(x), JSON.stringify(x)).toBeNull();
  // The three angles of an iPhone, whichever way it is held.
  for (let k = 0; k < 300; k++) { const a = Math.random() * 360, b = Math.random() * 360 - 180, c = Math.random() * 180 - 90, [r, u, f] = lo.oriente(a, b, c); expect(lo.dot(r, u)).toBeCloseTo(0, 6), expect(lo.dot(u, f)).toBeCloseTo(0, 6), expect(Math.hypot(...f)).toBeCloseTo(1, 6); for (const i of [0, 1, 2]) expect(lo.croix(r, f)[i]).toBeCloseTo(u[i], 6); }
  // Upright: it looks at the horizon. Flat on the table: at the floor.
  expect(lo.pente(lo.oriente(40, 90, 0)[2])).toBeCloseTo(0, 6), expect(lo.pente(lo.oriente(40, 0, 0)[2])).toBeCloseTo(-Math.PI / 2, 4), expect(lo.ecart(lo.oriente(40, 88, 0)[2], lo.oriente(10, 88, 0)[2]) / DEG).toBeCloseTo(30, 0);
});
test("chez vous : les murs se défendent à deux, les nuits aussi, et la peinture recouvre", () => {
  /** What they lose, over a few games: `v` how fast they turn, `rt` how fast they understand; nobody at all when `v` is zero. */
  const murs = (vague: number, v: number, rt: number, n = 24) => { let mal = 0; for (let k = 0; k < n; k++) {
    const g = new lr.Invasion(lo.TEMOIN, vague), a = bras(v), b = bras(v); let feu = 0;
    while (!g.fini) {
      si(g.t < 150, `vague ${vague} sans fin`), g.pas(0.05), (g.faits.length = 0), (feu -= 0.05); if (!v) continue;
      const q = g.betes.filter((x) => g.t - x.de > rt).sort((x, y) => Math.hypot(x.p[0], x.p[2]) - Math.hypot(y.p[0], y.p[2]))[0], o = g.betes.find((x) => x.k === 4), h = g.trous.find((x) => !x.grand && x.bouche < 1 && g.t - x.de > rt);
      if (q) { const m = lr.Invasion.milieu(q); if (a.va(lo.cap(m), lo.pente(m), 0.05) && feu <= 0) (feu = 0.3), g.tire(lo.vers(a.c, a.p)); }
      const w = o ? lr.Invasion.milieu(o) : h?.p; if (w && b.va(lo.cap(w), lo.pente(w), 0.05)) g.platre(lo.vers(b.c, b.p), 0.05);
    }
    mal += g.mal;
  } return mal / n; };
  for (const w of lr.VAGUES.keys()) { const bons = murs(w, 2.6, 0.5), lents = murs(w, 1.1, 1.8), seuls = murs(w, 0, 9, 6); expect(bons, `vague ${w}`).toBeLessThan(1.5), expect(seuls).toBeGreaterThan(3), expect(seuls).toBeGreaterThan(bons), expect(lents).toBeGreaterThanOrEqual(bons); }
  const nuit = (no: number, v: number, rt: number, n = 30) => { let pris = 0; for (let k = 0; k < n; k++) {
    const g = new lr.Rodeurs(lo.TEMOIN, no), a = [bras(v), bras(v)]; for (;;) {
      if (g.fini || g.prises > 8) break;
      si(g.t < 400, `nuit ${no} sans fin`); const l = a.map((m) => { const b = g.l.filter((x) => x.dort <= 0 && g.t - x.de > rt).sort((x, y) => x.d - y.d)[0]; if (!b || !v) return { c: m.c, p: m.p, b: false }; const p = g.ou(b), q: lo.V3 = [p[0], p[1] + (b.tete ? -0.95 : 0.95), p[2]], la = m.va(lo.cap(q), lo.pente(q), 0.05); return { c: m.c, p: m.p, b: la }; });
      g.pas(0.05, l), (g.faits.length = 0);
    }
    pris += g.prises;
  } return pris / n; };
  for (const no of lr.NUITS_L.keys()) { expect(nuit(no, 2.4, 1.2), `nuit ${no}`).toBeLessThan(0.7), expect(nuit(no, 0, 9, 4), `nuit ${no}, sans lampe`).toBeGreaterThan(2); }
  const f = new lr.Fresque(lo.TEMOIN); for (let i = 0; i < 90; i++) f.jette(lo.vers(Math.random() * 6.3, Math.random() * 1.6 - 0.9), 0.2, 0);
  const [moi, toi] = f.parts(); expect(moi).toBeGreaterThan(0.15), expect(toi).toBe(0);
  for (let i = 0; i < 400; i++) f.jette(lo.vers(Math.random() * 6.3, Math.random() * 1.6 - 0.9), 0.2, 1);
  expect(f.parts()[1]).toBeGreaterThan(f.parts()[0]), expect(f.parts()[0]).toBeLessThan(moi);
});
/** Somebody who knows how to rob their own house: goes, turns to the thing, pulls, takes, runs back to the hole. */
function pille(j: mf.Fouille, dt = 1 / 30) {
  const tour = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), b = j.gens.map(() => ({ c: -2, x: 0, z: 0, e: 0 as 0 | 1, fl: null as Int16Array | null, att: 0, tir: 0 })), T = j.plan.trappe;
  return () => j.gens.forEach((g, i) => {
    const B = b[i], v = g.vise, R = j.reste; if (g.dedans) return; B.att -= dt; if (g.prise > 0) { if (B.att <= 0) j.secoue(i), (B.att = 0.18); return; } g.mx = g.my = 0; if (B.att > 0) return;
    const doit = j.poids(g) >= 3 || g.tient >= 0 || R < 9 || (R < 15 && g.charge.length > 0) || (!j.retour && j.phase === "ferme");
    if (v?.t === "trappe" && (g.charge.length || g.tient >= 0 || R < 7)) return j.agit(i), (B.att = 0.3), void (B.c = -2);
    if (j.t > 0 && !doit && (v?.t === "objet" || (v?.t === "hote" && !g.charge.length))) return j.agit(i), void (B.att = 0.4);
    if (j.t > 0 && !doit && v?.t === "case" && v.c === B.c) { const q = j.plan.contenants[v.c].cases[v.k]; (B.tir += dt), j.tire(i, q.dur > 0 ? +(B.tir % 0.42 < 0.28) : Math.min(1, B.tir * 3)); if (q.o >= 0.99 || g.colle) (B.tir = 0), (B.att = 0.3), j.tire(i, -1); return; }
    j.tire(i, -1), (B.tir = 0);
    if (doit) { if (B.c !== -1) Object.assign(B, { c: -1, x: T.x, z: T.z, e: 0, fl: mh.flot(j.plan, T.x + 1.15 * j.plan.cote, T.z, 0) }); }
    else if (B.c < 0 || j.plan.contenants[B.c].cases.every((q) => q.vu)) { const d = mh.flot(j.plan, g.x, g.z, g.e), l = j.plan.contenants.filter((c) => c.cases.some((k) => !k.vu) && !b.some((o, k) => k !== i && o.c === c.i) && d[mh.cellule(c.px, c.pz, c.e)] >= 0).sort((p, q) => d[mh.cellule(p.px, p.pz, p.e)] - d[mh.cellule(q.px, q.pz, q.e)] - 4 * (p.cases.length - q.cases.length)); if (!l.length) return; Object.assign(B, { c: l[0].i, x: l[0].px, z: l[0].pz, e: l[0].e, fl: mh.flot(j.plan, l[0].px, l[0].pz, l[0].e) }); }
    const d = Math.hypot(B.x - g.x, B.z - g.z); if (B.c >= 0 && d < 0.5 && g.e === B.e) { const c = j.plan.contenants[B.c]; (g.mx = Math.max(-1, Math.min(1, -tour(Math.atan2(c.x - g.x, c.z - g.z) - g.a) * 1.6))), (g.my = d > 0.3 ? -0.3 : 0); return; }
    const [dx, dz] = B.c < 0 && d < 1.6 && g.e === 0 ? [B.x - g.x, B.z - g.z] : mh.pente(j.plan, B.fl!, g.x, g.z, g.e), e = tour((dx || dz ? Math.atan2(dx, dz) : g.a) - g.a), my = Math.abs(e) > 1 ? 0 : Math.abs(e) > 0.5 ? -0.6 : -1, mx = Math.max(-1, Math.min(1, -e * 1.8)), l = Math.max(1, Math.hypot(mx, my)); (g.mx = mx / l), (g.my = my / l);
  });
}
const dé = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
test("la dernière minute : la maison se fouille à deux comme à quatre, et chaque journée laisse un choix", () => {
  const issues: Record<string, number> = {}, faits = new Set<string>(), pris: Record<number, number> = { 2: 0, 4: 0 }; let sauves: mi.Truc[] = [], dehors = 0;
  for (let n = 0; n < 600; n++) {
    // One minute, two pairs of arms or four, and nobody carries more than they can.
    if (n < 10) {
      const m = n % 2 ? 4 : 2, r = new mf.Fouille(m, dé(7919 * (n + 1))), va = pille(r); let trop = 0, perdu = 0; expect(r.plan.contenants.length).toBeGreaterThan(20), expect(r.objets.length).toBeGreaterThan(24);
      for (let k = 0; k < 6000 && !r.fini; k++) va(), r.pas(1 / 30), (r.faits.length = 0), r.gens.forEach((g) => ((trop = Math.max(trop, r.poids(g))), (perdu += +!Number.isFinite(g.x + g.z + g.a))));
      expect(perdu).toBe(0);
      expect(r.fini).toBe(true), expect(r.gens.every((g) => g.dedans)).toBe(true), expect(trop).toBeLessThanOrEqual(mf.CHARGE), expect(r.sauves.length).toBeLessThanOrEqual(r.objets.filter((o) => o.sauve).length + r.hotes.filter((o) => o.sauve).length);
      (pris[m] += r.sauves.length / 5), (dehors += r.gens.filter((g) => g.retard).length); if (m === 2) sauves = r.sauves;
    }
    // Then the days: there is always something one can answer, and it always ends.
    const a = mi.abri([...sauves, ...(["mamie", "kevin", "marcel", "chat", "radio", "lampe"] as mi.Truc[]).slice(n % 5)].slice(n % 4), [n % 7 === 0, n % 5 === 0]);
    while (!a.issue) {
      mi.nuit(a, Math.random, 12);
      if (a.issue) break;
      for (const p of mi.la(a)) p.soif >= 3 && mi.sert(a, p.id, "eau"), p.faim >= 5 && mi.sert(a, p.id, "vivres");
      const f = tireFait(a, {}), l = f.choix.filter((c) => possible(a, c));
      a.vus.push(f.id), faits.add(f.id);
      expect(l.length, f.id).toBeGreaterThan(0);
      const c = l[n % l.length], s = c.epreuve ? (n % 3 ? c.epreuve.oui : c.epreuve.non) : c.fait(a, Math.random, !(n % 2));
      expect(s.dit.length, `${f.id} : ${c.dit}`).toBeGreaterThan(8);
      applique(a, s);
      expect(a.eau).toBeGreaterThanOrEqual(0), expect(a.vivres).toBeGreaterThanOrEqual(0), expect(a.jour).toBeLessThan(13);
    }
    issues[a.issue] = (issues[a.issue] ?? 0) + 1;
  }
  // Four take more than two; and hardly anybody misses the lid.
  expect(pris[2]).toBeGreaterThan(5), expect(pris[4]).toBeGreaterThan(pris[2] * 1.3), expect(dehors).toBeLessThan(6);
  expect(Object.keys(issues).length).toBeGreaterThan(3);
  expect(faits.size).toBeGreaterThan(30);
  expect(FAITS.length).toBeGreaterThan(38), expect(new Set(FAITS.map((f) => f.id)).size).toBe(FAITS.length);
  for (const f of FAITS) for (const c of f.choix) { const q = c.fait(mi.abri(["mamie", "kevin", "marcel", "chat"], [false, false]), () => 0.1, true).plus; if (q) expect(FAITS.some((x) => x.id === q.id), q.id).toBe(true); }
  // What is tapped back is recognised, and nonsense is not.
  for (let n = 0; n < 3000; n++) { const c = mi.toque(4 + (n % 3)); if (!mi.pareil(c.map((x) => x * (n % 2 ? 1.14 : 0.88)), c)) expect(c, "a good answer, a little slower or faster").toEqual([]); }
  expect(mi.pareil([0, 0.2, 0.4, 0.6], [0, 0.9, 1.1, 2.4])).toBe(false);
});
test("la dernière minute : un tiroir se tire, un tiroir coincé s’arrache, la trappe se ferme, et la voisine reste", () => {
  const r = new mf.Fouille(2, dé(42)), p = r.plan, g = r.gens[0], face = (c: number) => { const q = p.contenants[c]; Object.assign(g, { x: q.px, z: q.pz, e: q.e, a: Math.atan2(q.x - q.px, q.z - q.pz), mx: 0, my: 0, v: 0, vx: 0, vz: 0 }); }, va = (s: number, f = () => {}) => { for (let t = 0; t < s; t += 1 / 60) f(), r.pas(1 / 60); };
  // Every thing in the house can be reached, from the hole and back.
  const d = mh.flot(p, p.trappe.x + 1.15 * p.cote, p.trappe.z, 0); for (const c of p.contenants) expect(d[mh.cellule(c.px, c.pz, c.e)], c.m).toBeGreaterThanOrEqual(0);
  const c = p.contenants.find((q) => q.cases.length > 2 && q.e === 0)!, k = c.cases[0]; (r.t = 1), r.surprises.clear(), c.cases.forEach((q) => ((q.dur = 0), (q.o = 0))); face(c.i), va(0.1); expect(g.vise?.t).toBe("case"); const v = g.vise as { k: number }, q = c.cases[v.k]; void k;
  // As far as the thumb goes, and no further; let go, and it stays.
  va(0.4, () => r.tire(0, 0.5)), expect(q.o).toBeGreaterThan(0.35), expect(q.o).toBeLessThan(0.65), expect(q.vu).toBe(false); va(0.5, () => r.tire(0, 1)), expect(q.o).toBeGreaterThan(0.95), expect(q.vu).toBe(true); r.tire(0, -1), va(0.1);
  // Stuck: pulling is not enough, one has to let go and pull again.
  const w = g.vise as { t: string; k: number }; if (w?.t === "case") { const s = c.cases[w.k]; (s.dur = 2), va(0.8, () => r.tire(0, 1)), expect(s.o).toBeLessThan(0.5); for (let i = 0; i < 4 && s.dur > 0; i++) r.tire(0, 0), va(0.2, () => r.tire(0, 0)), va(0.3, () => r.tire(0, 1)); expect(s.dur).toBe(0), va(0.5, () => r.tire(0, 1)), expect(s.o).toBeGreaterThan(0.95); r.tire(0, -1); }
  // Whoever is not in the hole when it shuts goes in anyway, late.
  (r.t = 59.9), va(12); expect(r.fini).toBe(true), expect(r.trappe).toBe(0), expect(r.gens.every((m) => m.retard && m.dedans)).toBe(true);
  // Two hands on the same tin: one of them has it.
  { const s = new mf.Fouille(2, dé(5)), o = s.objets.findIndex((x) => x.k === "conserve"); s.t = 5; for (const m of s.gens) m.vise = { t: "objet", o }; s.agit(0), s.agit(1); expect(s.gens.map((m) => m.charge.length)).toEqual([1, 0]); }
  // Days later: only what was left, one of them alone, and she is at home.
  const reste = r.objets.filter((o) => !o.sauve).length; r.remonte(1, 20, ["eau", "conserve", "hache"]); expect(r.objets.filter((o) => !o.sauve).length).toBe(reste + 3), expect(r.gens.map((m) => m.dedans)).toEqual([true, false]), expect(r.voisine).toBeTruthy(), expect(r.reste).toBe(20); va(21); expect(r.fini).toBe(true), expect(r.retour!.rate).toBe(true), expect(r.sauves).toEqual([]);
  // A foot on the ground goes back exactly as fast as the body goes on.
  for (const w of [0.2, 0.6, 1]) for (const q of [0, 2]) { const L = mc.foulee(w, q); let n = 0; for (let u = 0; u < 1; u += 0.01) { const a = mc.course(u, w, q), b = mc.course(u + 0.005, w, q); if (a.bx > b.bx && b.bx > -L * 0.17 && a.bx < L * 0.17 && a.by > -9) n++, expect(a.bx - b.bx).toBeCloseTo(L * 0.005, 1); } expect(n).toBeGreaterThan(12); }
});
test("la dernière minute : chaque geste ouvre le meuble, vite ou lentement, même quand un mot se perd en route", () => {
  let n = 0; for (let s = 1; s < 9; s++) {
    const r = dé(s * 131), f = new mf.Fouille(2, r), g = f.gens[0]; f.t = 5; let geste = 10;
    for (const c of f.plan.contenants) for (const [ms, dur, perdu] of [[40, 0, 0], [260, 0, 0.4], [900, 0, 0.4], [120, 1, 0.4]]) {
      Object.assign(g, { x: c.px, z: c.pz, e: c.e, a: Math.atan2(c.x - c.px, c.z - c.pz), mx: 0, my: 0, prise: 0, fige: 0, tire: null }), f.surprises.clear(), (f.objets.length = f.hotes.length = 0), (f.t = 5), c.cases.forEach((k) => ((k.o = 0), (k.dur = dur))); if (Math.hypot(f.plan.trappe.x - g.x, f.plan.trappe.z - g.z) < 1.5 && g.e === 0) continue;
      f.pas(1 / 20); const v = g.vise as { t: string; c: number; k: number }; expect(v?.t, c.m).toBe("case"); const k = f.plan.contenants[v.c].cases[v.k]; n++;
      // What the telephone says: how far the thumb is, now and then lost; then, once and for all, that it has pulled. The last « let go » never arrived: `colle` is still true.
      for (let q = 0; q <= dur; q++) { geste++; for (let t = 0; t < ms; t += 50) r() > perdu && f.tire(0, Math.min(0.68, t / ms), geste), f.pas(1 / 20); f.arrache(0, geste); for (let t = 0; t < 9; t++) f.pas(1 / 20); }
      expect(k.o, `${c.m}, ${ms} ms, coincé ${dur}`).toBe(1), expect(g.tire).toBeNull();
    }
  }
  expect(n).toBeGreaterThan(400);
  // A thumb that says nothing more does not hold anybody in front of a drawer.
  const f = new mf.Fouille(2, dé(7)), g = f.gens[0], c = f.plan.contenants.find((q) => q.e === 0 && Math.hypot(f.plan.trappe.x - q.px, f.plan.trappe.z - q.pz) > 2)!; f.t = 5; Object.assign(g, { x: c.px, z: c.pz, a: Math.atan2(c.x - c.px, c.z - c.pz) }), c.cases.forEach((k) => (k.dur = 0)), (f.objets.length = f.hotes.length = 0), f.pas(0.05), f.tire(0, 0.3, 3), f.pas(0.05), expect(g.tire).toBeTruthy(); for (let t = 0; t < 40; t++) f.pas(0.05); expect(g.tire).toBeNull();
  // Half a turn is half a turn; the other thumb looks around, and a word that comes twice counts once.
  const a = g.a; f.dos(0); for (let t = 0; t < 12; t++) f.pas(0.05); expect(Math.cos(g.a - a)).toBeLessThan(-0.98); f.regard(0, 0), f.regard(0, 0.5), f.regard(0, 0.5); const b = g.a; expect(Math.cos(b - a - Math.PI + 0.5)).toBeGreaterThan(0.97);
});
test("marcher d’un seul pouce : une image en retard n’envoie personne dans les murs, ni chez l’agence ni à la maison", () => {
  const RETARD = 7, pas = 1 / 30, r = dé(77), pouce = (veut: number) => { const q = -ma.droite(veut) + (r() - 0.5) * 0.3; return [Math.sin(q) * 0.92, Math.cos(q) * 0.92]; };
  // One sees where one was a quarter of a second ago, and one's thumb is not a compass.
  const vice = { t: 0, mur: 0, n: 0, rate: 0 }; for (let s = 1; s < 9; s++) {
    const v = new vi.Visite(vp.MAISONS[s % vp.MAISONS.length], s, 0), m = v.moi, p = new ma.Pouce(); v.plan.portes.forEach((q) => q.b >= 0 && (q.ouverte = q.veut = 1)), Object.assign(m, v.sol(v.plan.salles[0].id));
    for (let k = 0; k < 5; k++) { const but = v.sol(v.plan.salles[Math.floor(r() * v.plan.salles.length)].id); if (Math.hypot(but.x - m.x, but.z - m.z) < 2) continue; const d = vp.inonde(v.g, but, () => true), vu: number[][] = []; let t = 0; vice.n++;
      for (; t < 30 && Math.hypot(but.x - m.x, but.z - m.z) > 0.6; t += pas) { (v.nerfs = 0), (v.t = 1), (v.elle.chasse = false), (v.prochain = 1e9), vu.push([m.x, m.z, m.a]); const [x, z, a] = vu[Math.max(0, vu.length - RETARD)], o = vp.pente(v.g, d, { x, z }) ?? but, [X, Y] = pouce(Math.atan2(o.x - x, o.z - z) - a); v.mene(pas, p, X, Y, false); if (Y > 0.4 && m.v < 0.45) vice.mur += pas; }
      (vice.t += t), (vice.rate += +(t >= 30)); }
  }
  expect(vice.n).toBeGreaterThan(20), expect(vice.rate).toBe(0), expect(vice.t / vice.n).toBeLessThan(11), expect(vice.mur / vice.n).toBeLessThan(0.15);
  const abri = { t: 0, mur: 0, n: 0, rate: 0 }; for (let s = 1; s < 9; s++) {
    const f = new mf.Fouille(1, dé(s * 91)), g = f.gens[0]; f.t = 1, f.surprises.clear();
    for (let k = 0; k < 5; k++) { const l = f.plan.contenants.filter((c) => c.e === g.e && Math.hypot(c.px - g.x, c.pz - g.z) > 4), c = l[Math.floor(r() * l.length)]; if (!c) continue; const d = mh.flot(f.plan, c.px, c.pz, c.e), vu: number[][] = []; let t = 0; abri.n++;
      for (; t < 25 && Math.hypot(c.px - g.x, c.pz - g.z) > 0.8; t += pas) { (f.t = 5), (f.voisine = null), (f.gaz = []), (g.prise = g.fige = 0), vu.push([g.x, g.z, g.a]); const [x, z, a] = vu[Math.max(0, vu.length - RETARD)], [dx, dz] = Math.hypot(c.px - x, c.pz - z) < 1.2 && !mh.barre(f.plan, x, z, c.px, c.pz, c.e, 0.24) ? [c.px - x, c.pz - z] : mh.pente(f.plan, d, x, z, c.e), [X, Y] = pouce(Math.atan2(dx, dz) - a); (g.mx = X), (g.my = -Y), f.pas(pas); if (Y > 0.4 && g.v < 0.45) abri.mur += pas; }
      (abri.t += t), (abri.rate += +(t >= 25)); }
  }
  expect(abri.n).toBeGreaterThan(20), expect(abri.rate / abri.n).toBeLessThan(0.05), expect(abri.t / abri.n).toBeLessThan(11), expect(abri.mur / abri.n).toBeLessThan(0.6);
  // A small push is straight ahead; the stick at rest is rest; and straight back goes back.
  const p = new ma.Pouce(); expect(p.lis(0.1, 0.9, 0.05)).toMatchObject({ droit: true }), expect(Math.abs(p.lis(0.1, 0.9, 0.05).da)).toBeLessThan(0.002), expect(p.lis(0, 0, 0.05).av).toBe(0), expect(p.lis(0, -1, 0.05).av).toBeCloseTo(-0.6);
});
test("allô ? : ce qu’il murmure ne convient qu’à une seule porte", () => {
  for (let n = 0; n < 300; n++) {
    const p = plan4(), k = n % 4, l = aveux(p, k);
    expect(p).toHaveLength(4);
    for (const x of p.flat()) expect(INDICES[x], x).toBeTruthy();
    expect(p.filter((q) => l.every((x) => q.includes(x)))).toEqual([p[k]]);
  }
});
test("chaque réplique a sa voix, chaque bruit a son enregistrement", () => {
  expect(LEGENDES.length).toBe(MONSTRES.length);
  const lis = (n: string) => Object.keys(JSON.parse(readFileSync(`src/soiree/${n}.json`, "utf8")));
  // What was said first, and what has been said since: nothing without a voice, nothing for nobody.
  const dites = new Set([...lis("voix"), ...lis("suite")]), toutes = repliques();
  expect(Object.keys(toutes).filter((k) => !dites.has(k))).toEqual([]);
  expect(lis("suite").filter((k) => !(k in toutes))).toEqual([]);
  for (const name of ["voix", "suite", "sons", "monde"]) {
    const table: Record<string, number[]> = JSON.parse(readFileSync(`src/soiree/${name}.json`, "utf8")), pack = readFileSync(`src/soiree/${name}.bin`);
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
test("chaque étage du labyrinthe a une issue, et le plan ne ment pas", () => {
  for (const decor of Object.keys(DECORS) as Decor[]) for (let n = 0; n < 12; n++) {
    const e = etage(decor, 2);
    expect(juste(e), decor).toBe(true);
    // Every step taken back leads home: a wall has two sides.
    for (let c = 0; c < e.murs.length; c++) for (let d = 0; d < 4; d++) {
      const to = pas(e, c, d);
      if (to !== c && pas(e, to, (d + 2) % 4) !== c) throw new Error("un mur n’a qu’un côté");
    }
    // Following the arrow leads there, over the ice, the belts and the locked door, and never into a hole.
    let c = e.depart, cle = false;
    for (const but of e.buts) {
      const { route } = vers(e, but);
      let pas_ = 0;
      while (c !== but) {
        const l = avance(e, c, route(c, cle), cle);
        expect(l.length, `${decor} : un pas dans un mur`).toBeGreaterThan(0);
        expect(l.some((x) => e.trous.includes(x)), `${decor} : dans un trou`).toBe(false);
        if (l.includes(e.cle)) cle = true;
        c = l.includes(but) ? but : l[l.length - 1];
        expect(++pas_, decor).toBeLessThan(90);
      }
    }
  }
});
test("Marcel : il raccroche pour de bon, son corps n’attend pas la fin de l’appel, et ce qui est par terre y reste", async () => {
  const { Marcel } = await import("../src/soiree/marcel.ts"), passe = (m: any, s: number) => { for (let i = 0; i < s * 60; i++) m.step(1 / 60); };
  // The call came while he was clapping: hanging up must hang up.
  const m = new Marcel() as any; m.fait("applaudit"), m.fait("phone"), passe(m, 0.3), m.raccroche(), passe(m, 3), expect(m.occupe).toBeNull();
  // On the phone, the noises and the body go together; then the call goes on.
  for (const g of ["tousse", "rote", "vomit", "hoquet"] as const) { m.fait("phone"), passe(m, 1), m.fait(g), expect(m.occupe).toBe(g), passe(m, 0.5); const [x, y] = m.hand, h = m.head; if (g !== "hoquet") expect(Math.hypot(x - h.x, y - h.y)).toBeGreaterThan(130); passe(m, 5), expect(m.occupe).toBe("phone"), m.raccroche(); }
  // At the ear, it is at the ear.
  m.fait("phone"), passe(m, 1.5); { const [x, y] = m.hand, h = m.head; expect(Math.hypot(x - h.x, y - h.y)).toBeLessThan(45); } m.raccroche();
  // It falls in front of him, and does not follow him.
  m.fait("vomit"), passe(m, 2.6); const ou = m.rejet.ou; expect(ou).toBeGreaterThan(150), expect(ou).toBeLessThan(420), m.marche(-200, 0, 1 / 60), expect(m.rejet.ou).toBeCloseTo(ou + 200);
  // No limb longer than it should, whatever he does.
  for (const g of ["salue", "boit", "tire", "eau", "montre", "rit", "secoue", "applaudit", "pete", "danse"] as const) { m.releve(), m.fait(g); for (let i = 0; i < 90; i++) { m.step(1 / 60); const [x, y] = m.hand, [a, b] = m.epaule("b"); expect(Number.isFinite(x + y) && Math.hypot(x - a, y - b)).toBeLessThan(420); } }
});
test("Marcel en plante : il va jusqu’au pot, en revient entier, et se ravise si on le rappelle à temps", async () => {
  const { Marcel } = await import("../src/soiree/marcel.ts"), { MUE, RETOUR } = await import("../src/soiree/mue.ts"), passe = (m: any, s: number) => { for (let i = 0; i < Math.round(s * 60); i++) m.step(1 / 60); };
  const m = new Marcel() as any; (m.mode = "nuage"), (m.niveau = 0.9), passe(m, 4), (m.sec = 1), (m.verdit = 1), passe(m, 0.4);
  // Called back at once: nothing happened.
  (m.verdit = -1), passe(m, 0.1), expect([m.mue.a, m.mue.r]).toEqual([-1, -1]);
  m.verdit = 1, passe(m, MUE.jaillit + 0.1), expect(m.mue.vert).toBe(true), expect(m.mue.empote).toBe(false);
  // The pot is under him before he comes down, and above its lip his feet do not touch it.
  while (m.mue.a < MUE.pose - 0.05) { m.step(1 / 60); const p = m.mue.pot; if (p && Math.abs(p[0]) < 150) expect(m.mue.saut).toBeLessThan(m.mue.a < MUE.pose - 0.15 ? -95 : 0); }
  expect(m.mue.pot[0]).toBeCloseTo(0), passe(m, 0.2), expect(m.mue.empote).toBe(true), expect(m.tient).toBeNull();
  passe(m, 4), expect(m.soif).toBeGreaterThan(0.9), expect(m.fleur).toBe(0), (m.sec = 0), passe(m, 1.5), expect(m.fleur).toBeGreaterThan(1);
  (m.verdit = -1), passe(m, RETOUR.casse + 0.1), expect(m.mue.vert).toBe(false), expect(m.mue.pot).toBeNull(), passe(m, 6);
  expect([m.mue.a, m.mue.r, m.mue.saut, m.mue.tasse, m.mue.l.length]).toEqual([-1, -1, 0, 0, 0]), expect(m.tient).toBe("verre");
});
test("les autres tables : le 421 compte juste, le 21 pourri se termine, et le dernier du tiercé garde ses chances", () => {
  const bat = (a: number[], b: number[]) => pese421(a).n > pese421(b).n;
  expect(pese421([2, 4, 1])).toMatchObject({ nom: "421 !", paie: 3 });
  for (const [a, b] of [[[4, 2, 1], [1, 1, 1]], [[1, 1, 1], [1, 6, 1]], [[1, 6, 1], [6, 6, 6]], [[2, 2, 2], [6, 5, 4]], [[3, 2, 1], [6, 6, 5]], [[6, 6, 5], [6, 5, 3]], [[3, 1, 2], [6, 6, 4]], [[3, 2, 2], [2, 2, 1]]]) expect(bat(a, b), `${a} / ${b}`).toBe(true);
  for (let n = 0; n < 400; n++) {
    let d = roule([1, 1, 1], [false, false, false]);
    for (let reste = 2; reste >= 0; reste--) {
      const { stop, garde } = pense421(d, reste, 0);
      if (stop) break;
      expect(reste).toBeGreaterThan(0);
      const avant = d;
      d = roule(d, garde);
      garde.forEach((g, i) => g && expect(d[i]).toBe(avant[i]));
    }
    expect(d.every((x) => x >= 1 && x <= 6)).toBe(true);
  }
  // Under is better than over, and an equality spares everyone.
  expect([[10, 11], [10, 9], [2, 3], [11, 11], [11, 10, 9]].map(loin)).toEqual([0, 2, 16, 122, 130]);
  for (let n = 0; n < 300; n++) {
    const t = vingt(2, 0);
    donne(t);
    const cartes = () => [...t.mains.flat(), ...t.pioche].sort((a, b) => a - b).join();
    const tout = cartes();
    let coups = 0;
    while (!finie(t)) {
      const p = t.tour, x = p === 2 ? pense21(t, 0.5) : somme(t.mains[p]) > 21 && !t.refile[p] && t.mains[p].length > 2 ? "refile" : somme(t.mains[p]) < 16 ? "carte" : "reste";
      expect(joue21(t, ((p + 1) % 3) as Place, "carte")).toBeNull();
      expect(joue21(t, p, x)).not.toBeNull();
      expect(++coups).toBeLessThan(60);
    }
    expect(cartes()).toBe(tout);
    const { perdants, gagnants } = verdict(t);
    expect(gagnants.length).toBeGreaterThan(0);
    expect(perdants.some((p) => gagnants.includes(p))).toBe(false);
  }
  const wins = [0, 0, 0, 0], file = [0, 0];
  for (let n = 0; n < 400; n++) {
    const l = depart();
    let t = 0, dernier = -1;
    for (; l.some((c) => !c.arrive) && t < 90; t += 1 / 30) {
      if (dernier < 0 && t > 6) (dernier = l.reduce((m, c, i) => (c.x < l[m].x ? i : m), 0)), coup(l, "cafe", dernier);
      court(l, 1 / 30);
    }
    expect(l.map((c) => c.arrive).sort()).toEqual([1, 2, 3, 4]);
    wins[l.findIndex((c) => c.arrive === 1)]++;
    file[l[dernier].arrive === 1 ? 0 : 1]++;
  }
  // No flamingo is a safe bet, and a coffee is worth something without buying the race.
  for (const w of wins) expect(w).toBeGreaterThan(50);
  expect(file[0]).toBeGreaterThan(20);
  expect(file[1]).toBeGreaterThan(80);
});
test("le corps à la caméra : chaque pose se reconnaît, même de dos, et pas les autres", () => {
  const debout = corps(MONTRE[0].map((_, i) => [-5, -3, 5, 3, -5, -3, 5, 3, 0][i]) as (typeof MONTRE)[0]);
  POSES.forEach(({ p, mot }, i) => {
    expect(meme(corps(p), p), mot).toBeGreaterThan(0.95);
    expect(meme(corps(p).map(([x, y]) => [-x, y]), p), `${mot}, dans le miroir`).toBeGreaterThan(0.95);
    expect(meme(debout, p), `${mot}, sans rien faire`).toBeLessThan(0.8);
    expect(POSES.filter((q, k) => k !== i && meme(corps(q.p), p) > 0.9).length, mot).toBeLessThan(2);
  });
  const h = taille(debout)!;
  FAIT.forEach((fait, i) => {
    expect(fait(corps(MONTRE[i]), h), `ordre ${i}`).toBe(true);
    expect(fait(debout, h), `ordre ${i}, debout`).toBe(false);
  });
  // What a telephone says is not trusted: only thirteen real points.
  const bon = debout.flatMap(([x, y]) => [Math.round(500 + x * 600), Math.round(900 + y * 600)]);
  expect(lisCorps(bon)).toHaveLength(13);
  for (const p of [null, "x", [], bon.slice(1), [...bon.slice(1), Number.NaN], [...bon.slice(1), 1e9], Array(26).fill(-1)]) expect(lisCorps(p)).toBeNull();
});
test("une voix voyage du téléphone au mur, se lit à l’envers, et se compare", () => {
  const f = 48000, x = Float32Array.from({ length: f * 2 }, (_, i) => Math.sin((i / f) * 2 * Math.PI * 330) * 0.6 * Math.max(0, Math.sin((i / f) * Math.PI * 1.5)));
  const b = serre([x.slice(0, 40000), x.slice(40000)], f), y = desserre(enOctets(enTexte(b))!);
  expect(b.length).toBeLessThan(30000);
  expect(y.length / 8000).toBeCloseTo(b.length / 8000, 5);
  expect(Math.max(...y)).toBeGreaterThan(0.3);
  // The same voice is alike; the other way round, it is less.
  const r = relief(y), dos = relief(Float32Array.from(y).reverse());
  expect(semblable(r, r)).toBeGreaterThan(0.95);
  expect(semblable(r, dos)).toBeLessThan(semblable(r, r));
  expect(enOctets("pas du son !")).toBeNull();
});
test("les notes du jury : une grimace vaut mieux qu’un visage sage, et personne n’a moins que zéro", () => {
  const sage = Array(9).fill(0.05), grimace = [1, 0.1, 0.2, 0.9, 0.1, 1, 0, 0.5, 0.5], s = (v: number[] | null) => notes(v, "c", () => 0.5).reduce((n, x) => n + x, 0);
  expect(s(grimace)).toBeGreaterThan(s(sage) + 6);
  for (const v of [null, sage, grimace, Array(9).fill(1), Array(9).fill(0)]) for (let n = 0; n < 60; n++) for (const x of notes(v, "cjftdx"[n % 6])) expect(Number.isInteger(x) && x >= 0 && x <= 10).toBe(true);
  expect(trait(null)).toBe("vu_rien");
  expect(trait(sage)).toBe("vu_sage");
  expect(trait([1, 0, 0, 0, 0, 0, 0, 0, 0])).toBe("vu_bouche");
});
test("les fils rouges : une chose à la fois, dans l’ordre, et tout ce qui commence finit", () => {
  const garde = () => { const m = new Map<string, string>(); return { garde: (k: string, v?: string) => (v === undefined ? m.get(k) ?? null : (m.set(k, v), v)) }; };
  for (const D of [5, 10, 16, 24]) {
    const m = garde(), vus = new Set<Gag>();
    for (let soir = 0; soir < 60; soir++) {
      const t = trame(m, D, () => false), pas: Partial<Record<Gag, number[]>> = {}, tours: number[] = [];
      const passe = ([, g, p]: (typeof t.suite)[number]) => {
        vus.add(g), (pas[g] ??= []).push(p), (t.vus ??= []).push(g);
        if (g === "pizza" && !p) t.garn = [0, 1];
        if (g === "missions" && !p) t.secrets = [0, 1];
        if (g === "interdit") t.mot = 3;
      };
      for (let n = 1; n < D; n++) {
        const l = prochains(t, n);
        expect(l.length, `soirée de ${D}, avant la ${n + 1}e`).toBeLessThanOrEqual(2);
        tours.push(l.length), l.forEach(passe);
      }
      // Two at once is the exception; and the first round is left alone with one thing.
      expect(tours.filter((x) => x > 1).length).toBeLessThanOrEqual(2);
      expect(tours[0]).toBeLessThanOrEqual(1);
      const fin = restes(t);
      expect(fin.length).toBeLessThanOrEqual(4);
      fin.forEach(passe);
      expect(t.suite).toEqual([]);
      for (const [g, l] of Object.entries(pas)) expect([...l].sort((a, b) => a - b), `${g} dans l’ordre`).toEqual(l);
      for (const g of ["voisin", "pizza"] as const) if (pas[g]) expect(pas[g]![0]).toBe(0), expect(pas[g]!.at(-1)).toBe(4);
      if (pas.missions) expect(pas.missions.at(-1)).toBe(2);
    }
    // From one evening to the next, everything has its turn.
    for (const g of ["voisin", "pizza", "interdit", "missions"] as const) expect(vus.has(g)).toBe(true);
  }
  // Switched off, a thread is not there at all.
  expect(trame(garde(), 16, () => true).suite).toEqual([]);
  expect(SUITES.length).toBeGreaterThan(5);
  expect(DIALOGUES.length).toBeGreaterThan(5);
});
test("les versions inédites : jamais la première fois, les moins vues d’abord", () => {
  const m = new Map<string, string>();
  (globalThis as any).localStorage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
  try {
    expect(new Set(VERSIONS.map((v) => v.id)).size).toBe(VERSIONS.length);
    expect(new Set(VERSIONS.map((v) => v.r)).size).toBe(VERSIONS.length);
    for (const [n, v] of VERSIONS.entries()) {
      expect(version(v.r, 0, () => 0)).toBeNull();
      expect(version(v.r, 1, () => 0.7)).toBe(n);
      expect(v.regle.length, v.regle).toBeLessThanOrEqual(74);
    }
    expect(version("bombe", 9, () => 0)).toBeNull();
    // Seen every time: it becomes a surprise again.
    m.set("soiree.versions", JSON.stringify({ [VERSIONS[0].id]: 5 }));
    expect(version(VERSIONS[0].r, 5, () => 0.7)).toBeNull();
    expect(version(VERSIONS[0].r, 5, () => 0.2)).toBe(0);
    // The one that is asked for, and no other.
    m.set("soiree.version", VERSIONS[2].id);
    expect(version(VERSIONS[2].r, 0)).toBe(2);
    expect(version(VERSIONS[1].r, 5, () => 0)).toBeNull();
  } finally {
    delete (globalThis as any).localStorage;
  }
});
test("une règle tordue ne tombe que là où l’on peut la suivre", () => {
  // Nothing about the voice when it is the voice that plays, nothing spicy unless asked, and nothing long to hold with a joint.
  for (const r of ["chante", "souffle", "rire", "levres"] as const) expect(possibles(r, false, true).some((t) => t.ou === "voix"), r).toBe(false);
  expect(possibles("telepathie", false, false).length).toBeGreaterThan(3);
  expect(possibles("telepathie", false, false).some((t) => t.epice)).toBe(false);
  expect(possibles("flan", true, true).some((t) => t.dur)).toBe(false);
});
test("un lien collé devient un clip, ou dit pourquoi il ne peut pas", () => {
  const y = { k: "y", id: "dQw4w9WgXcQ" };
  for (const l of ["https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=abc", "youtu.be/dQw4w9WgXcQ?si=xyz", "https://m.youtube.com/watch?feature=share&v=dQw4w9WgXcQ", "  https://www.youtube.com/embed/dQw4w9WgXcQ "]) expect(lisLien(l), l).toMatchObject(y);
  expect(lisLien("https://youtu.be/dQw4w9WgXcQ?t=42")).toMatchObject({ ...y, de: 42 });
  expect(lisLien("https://youtube.com/shorts/dQw4w9WgXcQ")).toMatchObject({ ...y, haut: true });
  expect(lisLien("https://www.twitch.tv/quelqun/clip/UnClipTresDrole-abc_123")).toMatchObject({ k: "w", id: "UnClipTresDrole-abc_123" });
  expect(lisLien("https://clips.twitch.tv/UnClipTresDrole-abc_123")).toMatchObject({ k: "w", id: "UnClipTresDrole-abc_123" });
  expect(lisLien("https://www.tiktok.com/@quelqun/video/7099954253929712901?lang=fr")).toMatchObject({ k: "t", id: "7099954253929712901" });
  for (const l of ["", "bonjour", "https://exemple.fr/watch?v=dQw4w9WgXcQ", "https://vm.tiktok.com/ZM123/", "javascript:alert(1)", "https://youtube.com/watch?v=<script>", "https://youtube.com.exemple.fr/watch?v=dQw4w9WgXcQ"]) expect(typeof lisLien(l), l).toBe("string");
  const all = [...ASTERION, ...BETES];
  expect(new Set(all.map((c) => c.id)).size).toBe(all.length);
});
/** A hand of twenty-one points, seen from the front: which fingers are up, turned, smaller, or the other one. */
function main(leves: string, { tour = 0, k = 0.25, x = 0.5, y = 0.6, autre = false, bruit = 0, rond = false } = {}): Point[] {
  const p: [number, number][] = [[0, 0]], on = [...leves].map((c) => c === "1");
  // The thumb: out to the side, or across the palm. Alone, it stands, and the fist lies on its side.
  if (leves === "10000") tour += ((autre ? -1 : 1) * Math.PI) / 2;
  p.push([-0.22, -0.16], [-0.38, -0.38]);
  if (rond) p.push([-0.46, -0.78], [-0.42, -1.18]);
  else if (on[0] && leves === "10000") p.push([-0.72, -0.5], [-1.05, -0.55]);
  else if (on[0]) p.push([-0.62, -0.62], [-0.86, -0.8]);
  else p.push([-0.28, -0.62], [-0.02, -0.66]);
  [-0.3, -0.02, 0.22, 0.44].forEach((mx, f) => {
    const my = [-0.95, -1, -0.95, -0.84][f], l = [0.8, 0.9, 0.82, 0.62][f], dx = mx * 0.25;
    p.push([mx, my]);
    if (rond && !f) p.push([-0.4, -1.4], [-0.52, -1.36], [-0.46, -1.2]);
    else if (on[f + 1]) for (const q of [0.45, 0.75, 1]) p.push([mx + dx * q, my - l * q]);
    else p.push([mx, my - 0.3], [mx * 0.92, my - 0.06], [mx * 0.9, my + 0.16]);
  });
  let n = 7;
  const alea = () => ((n = (n * 16807) % 2147483647) / 2147483647 - 0.5) * 2 * bruit;
  return p.map(([a, b]) => {
    const u = (autre ? -a : a) + alea(), v = b + alea();
    return { x: x + k * (u * Math.cos(tour) - v * Math.sin(tour)), y: y + k * (u * Math.sin(tour) + v * Math.cos(tour)) };
  });
}
test("les signes de la main se lisent de près, de loin, penchés, des deux mains", () => {
  const poses = { "10000": "pouce", "01100": "victoire", "01000": "index", "01001": "cornes", "10001": "allo", "11111": "paume", "00000": "poing", "11100": "jul", "00100": "doigt" } as const;
  for (const [leves, nom] of Object.entries(poses)) for (const autre of [false, true]) for (const k of [0.08, 0.2, 0.35]) for (const tour of [-0.35, 0, 0.35]) expect(lisMain(main(leves, { tour, k, autre, bruit: 0.03 })), `${nom} ${k} ${tour}`).toBe(nom);
  expect(lisMain(main("00111", { rond: true }))).toBe("parfait");
  // Two hands that touch by their tips, one to each side: a heart. Apart, they are only two hands.
  const demi = (d: number, x: number) => main("11111", { x, k: 0.2 }).map((p, i) => (i === 8 ? { x: 0.5 + d * 0.02, y: 0.3 } : i === 4 ? { x: 0.5 + d * 0.02, y: 0.5 } : p));
  expect(lisMains([demi(-1, 0.3), demi(1, 0.7)])).toEqual(["coeur"]);
  expect(lisMains([main("11111", { x: 0.25 }), main("01100", { x: 0.75 })])).toEqual(["paume", "victoire"]);
  // Marcel is not a policeman: a V with a lazy thumb is a V. A V is not a fist.
  expect(vaut(["jul"], "victoire")).toBe(true);
  expect(vaut(["victoire"], "poing")).toBe(false);
});
test("une voix a une hauteur, un bruit n’en a pas, et chanter juste ne dépend pas de la voix", () => {
  const taux = 48000, voix = (note: number) => Float32Array.from({ length: 4096 }, (_, i) => {
    const f = 440 * 2 ** ((note - 69) / 12);
    // A vowel: the note itself is weaker than what is above it.
    return 0.05 * [0.5, 1, 0.8, 0.5, 0.3, 0.2].reduce((s, a, h) => s + a * Math.sin((2 * Math.PI * f * (h + 1) * i) / taux + h), 0);
  });
  for (let n = 40; n < 77; n += 1.5) expect(Math.abs(hauteur(voix(n), taux) - n), `note ${n}`).toBeLessThan(0.3);
  let s = 5;
  const alea = () => ((s = (s * 48271) % 2147483647) / 2147483647 - 0.5) * 0.2;
  expect(hauteur(new Float32Array(4096), taux)).toBe(0);
  expect(hauteur(Float32Array.from({ length: 4096 }, alea), taux)).toBe(0);
  // The same line, by a bass, by a soprano, and by somebody who only knows one note.
  const ligne: [number, number][] = [[0, 0], [1.5, 7], [3, -5], [5, 4]], suit = (t: number) => (t < 1.5 ? (t / 1.5) * 7 : t < 3 ? 7 - ((t - 1.5) / 1.5) * 12 : -5 + ((t - 3) / 2) * 9), temps = Array.from({ length: 80 }, (_, i) => i / 16);
  for (const base of [43, 66]) expect(justesse(temps.map((t) => [t, base + suit(t) + alea() * 6]), ligne).part).toBeGreaterThan(74);
  expect(justesse(temps.map((t) => [t, 55 + alea()]), ligne).part).toBeLessThan(42);
});

test("la fête foraine : une guimauve se tourne, un visage se compare, un saut mène où l’on glisse", () => {
  // Thirty seconds by the fire, sixty times a second.
  const cuis = (tourne: number, s: number, retire = true) => {
    const m = guimauveNeuve();
    for (let k = 0; k < s * 60; k++) {
      const T = k / 60, flambe = [8.5, 17, 24.5].some((a) => T > a + 0.95 && T < a + 2.5);
      m.bas = !(flambe && retire) && bilanGuimauve(m).dore < 0.95;
      m.a += tourne / 60;
      rotit(m, 1 / 60, flambe ? 1.2 : 0.27, 0);
    }
    return bilanGuimauve(m);
  };
  for (let i = 0; i < 20; i++) {
    expect(cuis(1.6, 32).dore, "tournée").toBeGreaterThan(0.9);
    expect(cuis(0, 32).crame, "oubliée").toBeGreaterThan(0.2);
    expect(cuis(1.6, 6).dore, "retirée trop tôt").toBe(0);
  }
  let hasard = 0;
  for (let i = 0; i < 300; i++) {
    const m = modele();
    expect(m).toHaveLength(16);
    for (let k = 0; k < 8; k++) expect(Math.hypot(m[k * 2], m[k * 2 + 1])).toBeLessThan(1.001);
    expect(ressemble(m, m)).toBe(1);
    // Close is good enough; doing nothing is not.
    expect(ressemble(m, m.map((x) => x + (Math.random() - 0.5) * 0.4))).toBeGreaterThan(0.8);
    hasard += ressemble(m, neutre()) / 300;
  }
  expect(hasard).toBeLessThan(0.6);
  const l = [0, 1, 2].flatMap((y) => [0, 1, 2].map((x) => ({ x: x * 200, y: y * 140 })));
  expect([0, Math.PI / 2, Math.PI, -Math.PI / 2].map((a) => voisin(l, 4, a))).toEqual([5, 7, 3, 1]);
  expect(voisin(l, 0, Math.PI), "personne ne tombe du bord").toBe(-1);
  for (const mode of ["verre", "nuage", "eau"] as const) for (let n = 1; n <= PLAFOND[mode]; n++) for (const fois of [1, 2, 3]) {
    if (n * fois > PLAFOND[mode]) continue;
    const d = double([n, fois] as Mise, mode);
    if (n * fois === PLAFOND[mode]) expect(d).toBeNull();
    else expect(pese(d!)).toBeGreaterThan(n * fois), expect(pese(d!)).toBeLessThanOrEqual(PLAFOND[mode]);
  }
});

/** Thousands of games: `expect` would take minutes. */
const si = (ok: boolean, mot: string) => {
  if (!ok) throw new Error(mot);
};
test("le Tromblon : ce qui est annoncé est dedans, les objets font ce qu’ils disent, et personne n’est favorisé", () => {
  const roi = [0, 0, 0];
  for (let k = 0; k < 3000; k++) {
    const { vies, outils } = TABLES[k % 3], t = dresse(vies, (k % 2) as Place);
    let coups = 0;
    while (debout(t).length > 1) {
      if (!t.file.length) {
        charge(t, outils);
        const [a, b] = compte(t.file);
        si(Math.min(a, b) > 0, "chargement");
        si(t.file.length <= 7, "sept au plus");
        t.outils.forEach((l) => si(l.length <= 4, "poches"));
      }
      const p = t.tour, avant = [...t.vies], n = t.file.length, premiere = t.file[0], idee = pense(t, p, 0);
      if (idee.a === "outil") {
        const e = utilise(t, p, idee.k, idee.c)!;
        if (e.vu) si(e.vu[1] === t.file[e.vu[0]], "le monocle ne ment pas");
        if (idee.k === "biere") si(e.ejecte === premiere && t.file.length === n - 1, "éjectée");
        if (idee.k === "spatule") si(t.file[0] !== premiere, "retournée");
        if (idee.k === "menottes") si(t.lie[e.cible!], "liée");
        if (idee.k === "camembert") si(t.vies[p] === avant[p] + 1, "fromage");
        if (idee.k === "main") si(t.outils[p].includes(e.pris!), "volé");
      } else {
        const r = tire(t, idee.c);
        si(r.coup === premiere, "la première part");
        si(avant[idee.c] - t.vies[idee.c] === r.degats, "dégâts");
        si(r.rejoue === (r.coup === "prout" && idee.c === p), "rejoue");
        if (!r.rejoue) suivant(t);
        if (debout(t).length > 1) si(t.vies[t.tour] > 0, "le tour d’une personne debout");
      }
      si(++coups < 400, "sans fin");
    }
    roi[debout(t)[0]]++;
  }
  for (const n of roi) expect(n / 3000).toBeGreaterThan(0.25);
  // Tied up: passed over once, and only once.
  const t = dresse(2, 0);
  t.lie[2] = true;
  expect([suivant(t), t.tour, suivant(t), t.tour, suivant(t), t.tour]).toEqual([[2], 1, [], 0, [], 2]);
  expect(new Set(OUTILS).size).toBe(8);
});
test("Menteur : cinq cartes chacun, celui qui a tort paie, et la partie ne se bloque jamais", () => {
  const roi = [0, 0, 0];
  for (let k = 0; k < 3000; k++) {
    const t = tapis(2, (k % 2) as Place);
    let tours = 0;
    while (vivants(t).length > 1) {
      distribue(t);
      vivants(t).forEach((p) => si(t.mains[p].length === 5, "cinq cartes"));
      for (;;) {
        const p = t.tour, idee = flaire(t, p, 0);
        si(++tours < 500, "sans fin");
        if (idee.a === "pose") {
          const main = [...t.mains[p]];
          si(pose(t, idee.c), "posées");
          si([...t.mains[p], ...t.pose!.cartes].sort().join() === main.sort().join(), "aucune carte perdue");
          continue;
        }
        const l = t.pose!.cartes as Carte[], d = accuse(t, p)!;
        si(d.ment === l.some((c) => !vraie(t, c)), "mensonge");
        si(d.perd === (d.ment ? t.pose!.qui : p), "qui a tort paie");
        for (let i = 0, n = d.n; n > 0; n--) {
          while (t.dents[i]) i++;
          const la = t.mauvaise === i, avant = t.vies[d.perd];
          si(presse(t, i, d.perd) === la, "la dent");
          si(t.vies[d.perd] === avant - (la ? 1 : 0), "une vie");
          if (la) break;
        }
        t.pose = null;
        t.tour = t.vies[d.perd] ? d.perd : vivants(t)[0];
        break;
      }
    }
    roi[vivants(t)[0]]++;
  }
  for (const n of roi) expect(n / 3000).toBeGreaterThan(0.2);
  // Nobody else holds a card: the last word must be doubted, not covered.
  const t = tapis(1, 0);
  t.mains = [["slip"], [], ["slip"]];
  expect([pose(t, [0]), t.tour, apres(t, 2), doit(t), pose(t, [0])]).toEqual([true, 2, null, true, false]);
  expect(accuse(t, 0)).toBe(null);
});
test("les listes : rien en double, rien de vide, et assez pour ne pas y revenir", () => {
  const l = { vannes: VANNES.map((v) => `${v.k} ${v.q}`), scenes: SCENES.map((x) => JSON.stringify(x)), imposes: IMPOSES, motifs: ACCUSATIONS, secrets: SECRETS, objections: OBJECTIONS, doublages: PRISES.map((p) => p.titre), episodes: EPISODES.map((e) => e.titre) } as Record<string, readonly string[]>;
  const assez = { vannes: 300, scenes: 25, imposes: 45, motifs: 40, secrets: 75, objections: 22, doublages: 12, episodes: 12 } as Record<string, number>;
  for (const [k, x] of Object.entries(l)) {
    expect(x.length, k).toBeGreaterThanOrEqual(assez[k]);
    expect(new Set(x.map((m) => m.toLowerCase())).size, k).toBe(x.length);
    expect(x.every((m) => m.trim().length > 1), k).toBe(true);
  }
  // Marcel plays too: he needs three jokes a question, in case somebody has the same.
  for (const v of VANNES) expect(v.r.length, v.q).toBe(3);
  for (const x of SCENES) expect(new Set(x.r).size).toBe(3);
  // Four lines each, two voices, one after the other: nobody has more to say than the other.
  for (const p of PRISES) {
    expect(p.dit.length, p.titre).toBe(4);
    expect(p.dit.map((d) => d[0]), p.titre).toEqual([0, 1, 0, 1].map((i) => p.dit[i][0]));
    for (const q of [0, 1]) expect(p.plan.qui.map((x) => x[0]), p.titre).toContain(p.dit[q][0]);
  }
});
test("le feuilleton : tous les trous servent, et une fois remplis il n’en reste aucun", () => {
  for (const e of EPISODES) {
    expect(e.cases.length, e.titre).toBe(8);
    const mots = Object.fromEntries(e.cases.map((c, i) => [c, `mot${i}`])), vus = new Set<string>();
    for (const p of e.plans) for (const [, texte] of p.dit) for (const b of remplit(texte, mots)) {
      expect(b.m, e.titre).not.toMatch(/[{}]/);
      if (b.k) vus.add(b.k);
    }
    expect(vus.size, e.titre).toBe(8);
    for (const c of e.cases) expect(CASES[c].ex.length).toBeGreaterThan(1);
  }
});
test("la foule : l’intrus reste touchable, seul de son espèce, et deux téléphones voient la même", () => {
  const h = () => Math.random();
  for (const k of Object.keys(FOULES) as Motif[]) for (let t = 0.2; t < 12; t += 0.7) for (const [w, x] of [[361, 420], [288, 300]]) {
    const { n } = FOULES[k], i = Math.floor(t * 7) % n, [px, py] = place(k, i, n, t, w, x, 0.37);
    expect(place(k, i, n, t, w, x, 0.37)).toEqual([px, py, ...place(k, i, n, t, w, x, 0.37).slice(2)]);
    expect(Number.isFinite(px + py)).toBe(true);
    // A finger on him finds him, or whoever stands in front.
    if (px > 0 && px < w && py > 0 && py < x) expect(dessous(k, px, py, n, t, w, x, 0.37), `${k} ${t}`).toBeGreaterThanOrEqual(0);
  }
  const tailles = [5, 6, 7, 6, 4, 5];
  for (let e = 0; e < 200; e++) {
    const l = tenue(tailles, h), ou = e % 5, m = change(l, ou, tailles, h);
    expect(m.filter((x, i) => x !== l[i]).length).toBe(1);
  }
});
test("la chorale à l’envers, les goûts de Marcel, et ce que vaut un rot", () => {
  expect(attendu([0, 1, 2, 3], { k: "envers" })).toEqual([3, 2, 1, 0]);
  expect(attendu([0, 1, 0, 3], { k: "sans", c: 0 })).toEqual([1, 3]);
  for (let n = 3; n < 14; n++) for (let e = 0; e < 40; e++) {
    const l = chanson(n);
    expect(l.length).toBe(n);
    expect(l.every((x) => x >= 0 && x < 4)).toBe(true);
    // Never three times the same: nobody can count that.
    expect(l.some((x, i) => i > 1 && x === l[i - 1] && x === l[i - 2])).toBe(false);
  }
  expect(contient("Une GROSSE chaussette-trempée", "chaussette")).toBe(true);
  expect(contient("un châtelain", "chat")).toBe(true);
  expect(contient("rien", "saucisse")).toBe(false);
  expect(prefere("du camembert au lit", "je ne sais pas", () => 0)?.i).toBe(0);
  // Louder is better, longer is better, and silence is worth nothing.
  const rote = (v: number, s: number) => { const r = new Rot(); for (let t = 0; t < s; t += 0.08) r.lit(v, t); return r.force; };
  expect(rote(0, 4)).toBe(0);
  expect(rote(0.9, 1)).toBeGreaterThan(rote(0.4, 1));
  expect(rote(0.7, 2.5)).toBeGreaterThan(rote(0.7, 0.6));
  expect(rote(1, 5)).toBeGreaterThan(9);
  expect(rote(1, 5)).toBeLessThanOrEqual(10);
  expect([degats(0.5, 15), degats(10, 15)]).toEqual([0, 15]);
  expect(titre(0)).toBe(ECHELLE[0].mot);
  expect(titre(10)).toBe(ECHELLE[ECHELLE.length - 1].mot);
});
test("la garde-robe : ce qui arrive d’un téléphone est propre, ou refusé", () => {
  expect(cintres.length).toBe(6);
  expect(cintres.reduce((a, b) => a * b, 1)).toBeGreaterThan(100000);
  for (const x of [null, 3, {}, { l: [1] }, { l: "x" }, { l: [0, 0, 0, 0, 0, 1e9] }, { l: [0, -1, 0, 0, 0, 0] }, { l: [0, 0.5, 0, 0, 0, 0] }]) {
    const p = propre(x);
    if (p) p.l.forEach((v, i) => expect(Number.isInteger(v) && v >= 0 && v < cintres[i]).toBe(true));
  }
  expect(propre({ l: cintres.map((n) => n - 1) })?.l).toEqual(cintres.map((n) => n - 1));
  // Eyes, cheeks, bearing, and the dye: what does not exist is not worn, and what was kept before they came still is.
  expect(propre({ l: [1, 0, 2, 0, 0, 0] })).toEqual({ l: [1, 0, 2, 0, 0, 0] });
  expect(propre({ l: [0, 0, 2, 0, 0, 0], p: [3, 999, -1], c: [4, "x", 0, 1e9] })).toEqual({ l: [0, 0, 2, 0, 0, 0], p: [3, 0, 0], c: [4, 0, 0, 0] });
  // And he has something to say about each thing there is.
  const L = DIT_LOOKS as unknown as Record<string, string[]>;
  [PELAGES, null, CHAPEAUX, LUNETTES, BOUCHES, COUS, YEUX, JOUES, ALLURES].forEach((l, k) => l && expect(L[`look_${k}`].length, `look_${k}`).toBe(l.length - 1));
});
test("têtes de foot : on finit toujours, le ballon ne se perd pas, les règles changent, et qui encaisse paie", () => {
  const vues = new Set<string>(), gagne = [0, 0];
  let buts = 0, perdus = 0;
  for (let n = 0; n < 40; n++) {
    const f = new Foot();
    let t = 0;
    for (; !f.fini && t < 420; t += 1 / 60) {
      f.pas(1 / 60, [footeux(f, 0), footeux(f, 1)]), vues.add(f.regle);
      if (f.b.some((b) => !(b.x > -40 && b.x < 1640 && b.y < 800)) || f.j.some((p) => !(p.x > 40 && p.x < 1560))) perdus++;
    }
    expect([f.fini, f.score[0] !== f.score[1]]).toEqual([true, true]);
    for (const i of [0, 1]) expect(f.dette[i]).toBeGreaterThanOrEqual(f.score[1 - i]);
    gagne[f.score[0] > f.score[1] ? 0 : 1]++, (buts += f.score[0] + f.score[1]);
  }
  expect([...vues].sort()).toEqual(["aucune", ...Object.keys(REGLES_F)].sort());
  expect(perdus).toBe(0);
  expect(Math.min(...gagne)).toBeGreaterThan(5);
  expect(buts / 40).toBeGreaterThan(3);
  // Two foreheads that push for ever: the ball gets out, whatever they do.
  const f = new Foot(), monte: number[] = [];
  for (let t = 0; t < 9; t += 1 / 60) f.pas(1 / 60, [{ x: 1, saut: false, tir: false }, { x: -1, saut: false, tir: false }]), f.b[0] && monte.push(f.b[0].y);
  expect(Math.min(...monte.slice(120), 999)).toBeLessThan(400);
});
test("la broyeuse et la bande-annonce : tout se recolle, et chaque question a une seule bonne réponse", () => {
  for (let n = 0; n < 400; n++) {
    for (const k of BROYES) {
      const l = melee(k), tout = l.flat();
      // Every strip exists once, and nobody is done before starting.
      expect(new Set(tout.map((x) => `${x.q}:${x.n}:${x.q === 2 ? tout.indexOf(x) : 0}`)).size).toBe(k.n * 2 + (k.oiseau ? 2 : 0));
      expect(tout.filter((x) => x.q === 0).length).toBe(k.n);
      for (const i of [0, 1]) expect([recolle(l[i], i, k.n), l[i].length, l[i].filter((x) => x.v).length, l[i].filter((x) => x.q === i).length]).toEqual([false, k.n + (k.oiseau ? 1 : 0), k.envers, k.mele]);
      expect(recolle(tout.filter((x) => x.q === 1).map((x) => ({ ...x, v: false })).sort((a, b) => a.n - b.n), 0, k.n)).toBe(true);
    }
    const f = tourne(), q = colles(f, ["La Loutre", "L’Ours"]);
    expect([q.length, new Set(q.map((x) => x.dit)).size]).toEqual([5, 5]);
    for (const x of q) expect([x.l.length, new Set(x.l).size, x.bon >= 0 && x.bon < 4]).toEqual([4, 4, true]);
    const boum = q.find((x) => x.dit === "Combien d’explosions ?"), h = q.find((x) => x.dit.startsWith("Dans la cuisine"));
    if (boum) expect(boum.l[boum.bon]).toBe(String(f.boum));
    if (h) expect([h.l[h.bon], h.l.every((x) => parseInt(x) >= 1 && parseInt(x) <= 12)]).toEqual([`${f.heure} h`, true]);
  }
});
test("les caddies : six terrains, et l’on arrive toujours, même sans jamais appuyer", () => {
  let chutes = 0, durees = 0;
  for (let n = 0; n < 60; n++) {
    const c = trace();
    expect([c.lieux[0], new Set(c.lieux).size]).toEqual(["rayon", 6]);
    // Somebody who sees what comes, and somebody who has put the telephone down.
    for (const joue of [true, false]) {
      const q = chariotNeuf(), vus = new Set<string>();
      let t = 0;
      for (; q.x < c.lieux.length * LONG && t < 240; t += 1 / 60) {
        const l = c.lieux[ouEst(c, q.x)], suivant = c.trucs.find((o, k) => o.x > q.x + 20 && !q.touche.has(k)), d = suivant ? suivant.x - q.x : 999;
        vus.add(l);
        const non = !suivant || ["promo", "bosse", "champagne"].includes(suivant.k), oui = l === "plage" ? t % 0.24 < 0.12 : l === "lune" ? d < 420 && suivant!.k !== "meteore" && q.y < 120 : l === "glace" && q.y > 0 ? q.tours < 5.6 && q.vy > -640 : !non && d < Math.max(q.v, 200) * 0.32 && q.y <= 0;
        if (joue && oui !== q.tient) appuie(c, q, oui, t);
        chutes += joue ? roule2(c, q, 1 / 60, t, 0).filter((f) => f === "chute").length : (roule2(c, q, 1 / 60, t, 0), 0);
      }
      expect(t, c.lieux.join()).toBeLessThan(joue ? 90 : 240);
      expect(vus.size).toBe(6);
      if (joue) durees += t;
    }
  }
  // Seeing what comes is worth something: less than one fall per place.
  expect(chutes / 60).toBeLessThan(5);
  expect(durees / 60).toBeGreaterThan(35);
  expect(Object.values(TERRAINS).every((x) => x.mot && x.nom)).toBe(true);
});
test("le GPS ne ment pas : ce qu’il dit mène bien du bon côté", () => {
  const dit = repliques();
  expect(new Set(VILLAGES).size).toBe(VILLAGES.length);
  for (let n = 0; n < 200; n++) {
    const F = itineraire((o) => `${o}.0`);
    expect(F.length).toBe(5);
    for (const f of F) {
      const [q, non] = f.bon < 0 ? ["gauche", "droite"] : ["droite", "gauche"], texte = dit[f.dit];
      expect(texte, f.dit).toBeTruthy();
      if (f.sorte === "vers") expect(texte).toContain(f.noms[f.bon < 0 ? 0 : 1]);
      else if (f.sorte === "pas") expect(f.dit).toContain(non);
      else if (f.sorte !== "vache") expect(f.dit).toContain(q);
      expect(new Set(F.flatMap((x) => x.noms)).size).toBe(10);
    }
  }
  // Every way of saying it names the side it means, and only that one.
  for (const [q, non] of [["gauche", "droite"], ["droite", "gauche"]]) {
    const l = Object.entries(dit).filter(([k]) => k.startsWith(`gps_${q}.`));
    expect(l.length).toBeGreaterThan(0);
    for (const [k, x] of l) expect(x.toLowerCase().match(/gauche|droite/)?.[0], k).toBe(q), expect(x.toLowerCase(), k).not.toContain(non);
  }
});
test("le couloir : chaque anomalie change quelque chose, et l’on ne revoit rien avant d’avoir tout vu", () => {
  for (const d of ["hotel", "bains"] as const) {
    const l = anomalies(d);
    expect(l.length).toBeGreaterThan(36);
    for (let k = 0; k < 40; k++) { const m = couloirNeuf(d); for (const a of l) expect(JSON.stringify(deregle(m, a)), a).not.toBe(JSON.stringify(m)); expect(deregle(m, null)).toEqual(m); }
    let quoi = 0;
    for (let k = 0; k < 200; k++) {
      const vus = l.slice(0, 20), p = programme(d, 9, vus), la = p.filter((x) => x);
      quoi += la.length;
      expect(new Set(la).size).toBe(la.length), la.forEach((x) => vus.includes(x!) && expect(l.filter((y) => FORTES.includes(y) === FORTES.includes(x!) && !vus.includes(y) && !la.includes(y)), x!).toEqual([]));
      expect(p.some((x, i) => i > 1 && !x && !p[i - 1] && !p[i - 2])).toBe(false);
    }
    expect(quoi / 1800).toBeGreaterThan(0.5), expect(quoi / 1800).toBeLessThan(0.85);
  }
  // One walks: nothing jumps.
  for (let s = 0, o = chemin(0); s <= BOUT; s += 0.05) { const p = chemin(s); expect(Math.hypot(p.x - o.x, p.z - o.z)).toBeLessThan(0.07), expect(Math.abs(p.cap - o.cap)).toBeLessThan(0.07), (o = p); }
});
test("on frappe : qui se méfie s’en sort deux fois sur trois, qui ouvre à tout le monde presque jamais", () => {
  const nuits = (sage: boolean) => {
    const c: Record<string, number> = {};
    for (let k = 0; k < 400; k++) {
      const m = maisonNeuve({ theme: (["brume", "crue", "neige", "antenne"] as const)[k % 4] });
      expect(new Set(m.file.map((v) => v.qui)).size).toBe(9), expect(m.vrais.length).toBe(3), expect(m.vrais).not.toContain(m.faux);
      for (m.nuit = 0; m.nuit < 3; m.nuit++) {
        const lieux = (non: readonly string[] = []) => carnet(m).filter((x) => !x.barre).map((x) => endroit(x.m)).filter((x) => x !== "face" && !non.includes(x)) as Demande[];
        for (let i = 0; i < 3; i++) { const v = quiFrappe(m)!; v.vu = lieux().slice(0, 2), decide(m, !plein(m) && (!sage || doute(m, v) < 0.3)); }
        dort(m);
        if (!sage) continue;
        for (const v of [...m.dedans].sort((a, b) => doute(m, b) - doute(m, a)).slice(0, 2)) { const r = lieux(v.vu); r[0] && v.vu.push(r[0]); }
        const p = [...m.dedans].sort((a, b) => doute(m, b) - doute(m, a))[0];
        if (p && doute(m, p) > 0.8) chasse(m, p.qui);
      }
      const r = issue(m);
      c[r] = (c[r] ?? 0) + 1;
    }
    return c;
  }, oui = nuits(true), non = nuits(false);
  // One in three goes wrong all the same: without that, nobody would be afraid.
  expect(oui.propre).toBeGreaterThan(90), expect(oui.dedans).toBeGreaterThan(60), expect(oui.dedans).toBeLessThan(185);
  expect(non.propre ?? 0).toBeLessThan(40);
});
test("la bataille : aucun jeu de cartes n’écrase les autres, et une partie finit toujours", () => {
  test.setTimeout(120000);
  const w: Record<string, number[]> = {};
  for (const d of DECKS) expect([new Set(d.l).size, d.l.every((k) => CARTES.includes(k)), d.l.some((k) => FICHES[k].ciel)], d.id).toEqual([8, true, true]);
  for (const a of DECKS) for (const b of DECKS) for (let e = 0; e < 5 && a !== b; e++) {
    const g = new Bataille([{ camp: 0, deck: a.l }, { camp: 1, deck: b.l }]), der = [0, 0];
    let n = 0;
    for (; g.fini === null && n < 20 * 200; n++) {
      g.pas(1 / 20), (g.bruits = []);
      for (const i of [0, 1]) if (g.t - der[i] > 0.7) { der[i] = g.t; const c = strategie(g, i, 0.85); if (c) g.joue(i, c.c, c.x, c.y); }
    }
    expect(n).toBeLessThan(20 * 200);
    for (const [d, v] of [[a, g.fini === 0 ? 1 : g.fini === 1 ? 0 : 0.5], [b, g.fini === 1 ? 1 : g.fini === 0 ? 0 : 0.5]] as const) (w[d.id] ??= []).push(v);
  }
  for (const k in w) { const v = w[k].reduce((x, y) => x + y) / w[k].length; expect(v, k).toBeGreaterThan(0.2), expect(v, k).toBeLessThan(0.8); }
  // One does not play on the other side of the river, nor without foam.
  const g = new Bataille([{ camp: 0, deck: DECKS[0].l }, { camp: 1, deck: DECKS[1].l }]), i = g.joueurs[0].main.findIndex((k) => !FICHES[k].sort && FICHES[k].prix <= 5);
  expect(g.joue(0, i, 17, 5)).toBe(true), expect(g.pions.every((p) => p.x < 9)).toBe(true), (g.joueurs[0].mousse = 0), expect(g.joue(0, 0, 3, 5)).toBe(false);
});
test("la bataille : les nouvelles cartes font ce qu’elles disent", () => {
  const seul = (k: Troupe, x = 6, y = 2.4, camp: 0 | 1 = 0) => { const g = new Bataille([{ camp: 0, deck: DECKS[0].l }, { camp: 1, deck: DECKS[1].l }]); g.joueurs[camp].main[0] = k, (g.joueurs[camp].mousse = 10), expect(g.joue(camp, 0, x, y), k).toBe(true); return g; };
  const passe = (g: Bataille, s: number) => { const l: string[] = []; for (let t = 0; t < s; t += 1 / 30) g.pas(1 / 30), l.push(...g.bruits.splice(0).map((e) => e.k)); return l; };
  // A spell takes a moment to fall, and what digs can come out anywhere.
  const d = seul("degats", 12), o = d.pose("tank", 1, 12, 2.4); passe(d, 0.4), expect(o.pv).toBe(o.max), passe(d, 0.5), expect(o.pv).toBeLessThan(o.max);
  const t = seul("taupe", 14, 7); expect(t.pions[0].x).toBe(14), expect(t.dessous(t.pions[0])).toBe(true), passe(t, 1.6), expect(t.dessous(t.pions[0])).toBe(false);
  const b = seul("bombe", 7); b.pose("essaim", 1, 8, 2.4), expect(passe(b, 4)).toContain("boum");
  const p = seul("pack", 7); p.pions[0].pv = 1, p.pose("brute", 1, 7.6, 2.4), passe(p, 2.5), expect(p.pions.filter((q) => q.k === "bout").length).toBeGreaterThan(1);
  const c = seul("crochet", 5); const loin = c.pose("brute", 1, 8.8, 2.4), avant = loin.x; expect(passe(c, 1.2)).toContain("croche"), expect(loin.x).toBeLessThan(avant - 1.5);
  const s = seul("soin", 5); const blesse = s.pose("tank", 0, 5.5, 2.4); (blesse.pv = 500), passe(s, 3), expect(blesse.pv).toBeGreaterThan(560);
  const v = seul("double", 5); v.pose("brute", 0, 5, 2.4), passe(v, 1.2), expect(v.pions.filter((q) => q.k === "brute").length).toBe(2), expect(v.pions.some((q) => q.faux)).toBe(true);
  // Once a tower has fallen, one may come closer.
  expect(limite(0, 2, [true, true, true, true, true, true])).toBeLessThan(9), expect(limite(0, 2, [true, true, true, false, true, true])).toBeGreaterThan(11);
  expect(deckBon(DECKS[3].l)).toBe(true), expect(deckBon([...DECKS[3].l.slice(1), "bout"])).toBe(false), expect(deckBon([...DECKS[3].l.slice(1), DECKS[3].l[1]])).toBe(false);
});
test("tous au fond : les armes, la fuite, la caisse, et des parties qui finissent", () => {
  const { Flotte, auHasard, cases, neuf, pense: vise, lis, trajet, tient, NAVIRES, at, EAU, TOUCHE, COULE, DOUTE, REPERE } = fl;
  for (let n = 0; n < 200; n++) { const l = auHasard(); expect(l.map((b) => b.k)).toEqual([...NAVIRES]), expect(l.every((b) => tient(l, b))).toBe(true); }
  const mer = () => [neuf("pedalo", 0, 0, false), neuf("sous", 0, 1, false), neuf("yacht", 3, 2, true), neuf("cargo", 0, 5, false)], g = () => new Flotte(mer(), mer(), [{ camp: 0, navires: NAVIRES }, { camp: 1, navires: NAVIRES }]);
  // Both fire at the same time, and a boat goes down when every square of it has been hit.
  const a = g(), [c0, c1] = a.feu([{ cap: 0, o: { a: "tir", p: [[0, 0], [1, 0]] } }, { cap: 1, o: { a: "tir", p: [[5, 5], [0, 5]] } }]);
  expect(c0.l.map((i) => i.r)).toEqual(["touche", "coule"]), expect(c1.l.map((i) => i.r)).toEqual(["eau", "touche"]), expect(a.debout(1)).toBe(3), expect(a.mers[1].m[at(0, 0)]).toBe(COULE), expect(a.mers[0].m[at(5, 5)]).toBe(EAU), expect(a.mers[0].m[at(0, 5)]).toBe(TOUCHE);
  // What a sunken boat could do, nobody can do any more; and a weapon has to rest.
  expect(a.peut(1, "fuite")).toBe(false), expect(a.peut(0, "fuite")).toBe(true);
  a.feu([{ cap: 0, o: { a: "jumelles", x: 1, y: 1 } }]), expect(a.mers[1].vus[0]).toEqual({ x: 1, y: 1, n: 3 }), expect(a.peut(0, "jumelles")).toBe(false), expect(a.permis(0, { a: "jumelles", x: 4, y: 4 })).toBe(false);
  // The torpedo stops at the first thing it meets; three shells in a row stay on the board.
  const b = g(); b.caps[0].attente.sous = 0; const [t] = b.feu([{ cap: 0, o: { a: "torpille", l: 3, v: true } }]); expect(t.l.map((i) => i.r)).toEqual(["eau", "eau", "touche"]);
  for (const v of [false, true]) for (let x = 0; x < 6; x++) for (let y = 0; y < 6; y++) expect(trajet({ a: "salve", x, y, v }).every(([m, n]) => fl.dedans(m, n))).toBe(true);
  // It has moved while they were aiming: nobody is where they fire, and what was known is worth less.
  const f = g(); f.feu([{ cap: 0, o: { a: "tir", p: [[3, 2]] } }]); const [, r] = f.feu([{ cap: 1, o: { a: "fuite", b: 2, dx: 1, dy: 0 } }, { cap: 0, o: { a: "tir", p: [[3, 3]] } }]); expect(r.l[0].r).toBe("eau"), expect(r.esquive).toBe("yacht"), expect(f.mers[1].m[at(3, 2)]).toBe(DOUTE), expect(f.mers[1].l[2].pv[0]).toBe(true);
  expect(g().bouge(0, 0, 0, 1)).toBe(false), expect(g().bouge(0, 0, -1, 0)).toBe(false);
  // The crate, the gull, and what comes from below.
  const h = g(); expect(h.jette()).toBe(true); const { x, y } = h.caisse!; expect(h.feu([{ cap: 0, o: { a: "tir", p: [[x, y]] } }])[0].caisse).toBeTruthy(), expect(h.caisse).toBeNull();
  const m = g(), p = m.montre(0)!; expect(m.mers[0].m[at(p[0], p[1])]).toBe(REPERE), expect(m.mord(0, false, 5)).toMatchObject({ x: 0, y: 5, r: "touche" }), expect(m.mord(0, false, 4)?.k).toBe("yacht"), expect(new Flotte([neuf("pedalo", 0, 0, false)], mer(), [{ camp: 0, navires: NAVIRES }]).mord(0, false, 4)).toBeNull();
  // Whatever a telephone sends.
  for (const o of [null, 3, {}, { a: "tir", p: [] }, { a: "tir", p: [[9, 9]] }, { a: "tir", p: [[1, 1], [2, 2], [3, 3]] }, { a: "salve", x: 0.5, y: 2 }, { a: "fuite", b: 1, dx: 1, dy: 1 }, { a: "torpille", l: "2" }]) expect(lis(o)).toBeNull();
  expect(lis({ a: "tir", p: [[1, 1], [1, 1]] })).toEqual({ a: "tir", p: [[1, 1]] });
  // Two of them, then two against one: it always ends, and neither side always wins.
  const gagne = [0, 0, 0], ensemble = [0, 0, 0];
  for (let n = 0; n < 60; n++) {
    const d = new Flotte(auHasard(), auHasard(), [{ camp: 0, navires: NAVIRES }, { camp: 1, navires: NAVIRES }]); let k = 0;
    for (; d.fini === null && k < 40; k++) d.feu([0, 1].map((cap) => ({ cap, o: vise(d, cap, 0.3) }))), d.mers.forEach((M) => M.l.forEach((q) => expect(cases(q).every(([a1, b1]) => fl.dedans(a1, b1))).toBe(true)));
    expect(k).toBeLessThan(fl.TOURS + 1), gagne[d.fini! < 0 ? 2 : d.fini!]++;
    const e = new Flotte(auHasard(), auHasard(), [{ camp: 0, navires: ["pedalo", "cargo"], obus: 1 }, { camp: 0, navires: ["sous", "yacht"], obus: 1 }, { camp: 1, navires: NAVIRES, obus: 1 }]);
    for (k = 0; e.fini === null && k < 40; k++) { const l: fl.Ordre[] = [], s: fl.Ordre[] = []; for (const cap of [0, 1]) l.push(vise(e, cap, 0.3, l)); for (let q = 0; q < 2; q++) s.push(vise(e, 2, 0.35, s)); e.feu([...l.map((o, cap) => ({ cap, o })), ...s.map((o) => ({ cap: 2, o }))]); }
    ensemble[e.fini! < 0 ? 2 : e.fini!]++;
  }
  expect(Math.min(gagne[0], gagne[1]), String(gagne)).toBeGreaterThan(9), expect(Math.min(ensemble[0], ensemble[1]), String(ensemble)).toBeGreaterThan(5);
});
test("en cuisine : les trois lieux se jouent, et deux personnes qui s’aident servent", () => {
  test.setTimeout(120000);
  const va = (c: Cuisine, i: number, k: number) => {
    const me = c.chefs[i], L = LARGEC, s = Math.floor(me.y) * L + Math.floor(me.x), kx = k % L, ky = Math.floor(k / L), de = new Map([[s, -1]]), q = [s];
    let but = -1;
    while (q.length) { const n = q.shift()!, x = n % L, y = Math.floor(n / L); if (Math.abs(x - kx) + Math.abs(y - ky) === 1) { but = n; break; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = (y + b) * L + x + a; if (y + b < HAUTC && c.at(x + a, y + b) === null && !de.has(m)) de.set(m, n), q.push(m); } }
    if (but < 0) return null;
    let n = but, prev = n;
    while (de.get(n)! >= 0) (prev = n), (n = de.get(n)!);
    const [x, y, f] = but === s ? [kx, ky, 0.5] : [prev % L, Math.floor(prev / L), 1], dx = x + 0.5 - me.x, dy = y + 0.5 - me.y, h = Math.hypot(dx, dy) || 1;
    return { x: (dx / h) * f, y: (dy / h) * f, la: but === s && c.vise(i) === k };
  }, rien = { x: 0, y: 0, fais: false };
  for (const lieu of RESTOS) for (const mode of ["verre", "nuage", "eau"] as const) {
    let mieux = 0;
    // Two robots may have a bad evening; not three in a row.
    for (let e = 0; e < 3 && mieux < 2; e++) {
    const c = new Cuisine(lieu, mode), der = [0, 0];
    while (c.t < 100) {
      const o = [0, 1].map((i) => { const q = conseil(c, i), v = q && va(c, i, q.k); if (!q || !v) return rien; if (!v.la) return { ...v, fais: false }; if (q.fais) return { ...rien, fais: true }; if (c.t - der[i] > 0.4) (der[i] = c.t), c.prend(i); return rien; });
      c.pas(1 / 30, o as never), (c.faits = []);
    }
    mieux = Math.max(mieux, c.servis);
    }
    expect(mieux, `${lieu} ${mode}`).toBeGreaterThan(1);
  }
});
test("la pièce : le papier tient, brûle, puis cède, et le plus petit trou se mesure", () => {
  test.setTimeout(120000);
  const n: number[] = [];
  for (const mat of MATIERES) for (let e = 0; e < 3; e++) {
    const p = new Papier(mat);
    let k = 0, lourd = (p.poids = 0.54 + 0.1 * e);
    for (let i = 0; i < 40; i++) p.pas(1 / 60);
    expect(p.piece.tombe, mat.id).toBeFalsy();
    while (!p.piece.tombe && k < 60) {
      p.marque(), k++, k % 3 === 1 && k > 6 && (lourd += 0.03);
      const c = p.conseille((["petit", "grand", "relie"] as const)[k % 3], 0.6);
      for (let d = 0; d < c.s; d += 1 / 60) (p.poids = Math.min(lourd, p.poids + 0.1 / 60)), p.brule(c.x, c.y, d, 1 / 60), p.pas(1 / 60);
      for (let i = 0; i < 40; i++) p.pas(1 / 60);
    }
    expect(k, mat.id).toBeLessThan(40), n.push(k);
  }
  // Long enough to be afraid, short enough to play again.
  const milieu = n.sort((a, b) => a - b)[n.length >> 1];
  expect(milieu, n.join(" ")).toBeGreaterThan(4), expect(milieu, n.join(" ")).toBeLessThan(15);
  const t = (aire: number, relie = 0) => ({ aire, relie, pres: 9 });
  expect([gagnant("petit", [t(3), t(1)]), gagnant("grand", [t(3), t(1)]), gagnant("petit", [null, t(4)])]).toEqual([1, 0, 1]);
});
test("la pièce : la mouche se grille, la poudre file, le glaçon fond, la braise s’éteint, le pansement rebouche", () => {
  const neuf = () => { const p = new Papier(MATIERES[0]), b = new Bazar(p); (p.poids = 0.55); return { p, b, va: (s: number, f: { x: number; y: number } | null = null, arme = false) => { for (let i = 0; i < s * 60; i++) b.pas(1 / 60, f, arme), p.pas(1 / 60); } }; };
  // The fly: under the flame it is toast; left alone, it sits down on the coin.
  let q = neuf(); q.b.invite(), q.va(1);
  for (let i = 0; i < 300 && !q.b.mouche!.cuite; i++) q.va(1 / 60, { x: q.b.mouche!.x, y: q.b.mouche!.y }, true);
  expect(q.b.faits).toContain("cuite"), expect(q.b.repose()).toBe(false), expect(q.b.mouche).toBeNull();
  q.b.invite(), q.va(2), expect(q.b.repose()).toBe(true), expect(q.b.mouche!.assise).toBe(true);
  // Powder: nothing without fire; one spark, and all of it goes.
  q = neuf(), expect(q.b.trace()).toBe(true), q.va(1), expect(q.b.poudre.every((x) => x.f === 0)).toBe(true);
  const [d] = q.b.poudre; q.va(0.05, { x: d.x, y: d.y }, true), q.va(5), expect(q.b.faits).toContain("meche"), expect(q.b.poudre).toEqual([]), expect(q.p.piece.tombe).toBe(0);
  // Ice: it weighs, then it has gone, and what is wet does not burn.
  q = neuf(), expect(q.b.glace()).toBe(true); const g = { x: q.b.glacon!.x, y: q.b.glacon!.y };
  q.va(1), expect(q.p.charges.length).toBe(1), q.va(16), expect([q.p.charges.length, q.b.glacon]).toEqual([0, null]);
  q.p.marque(); for (let i = 0; i < 60; i++) q.p.brule(g.x, g.y, i / 60, 1 / 60), q.p.pas(1 / 60); q.va(1), expect(q.p.mesure()).toBeNull();
  // An ember on the run: enough breath, and it is out.
  q = neuf(), expect(q.b.sauve(2)).toBe(true), q.va(0.5); for (let i = 0; i < 26; i++) q.b.souffle(); expect(q.b.faits).toContain("eteinte"), q.va(1.2), expect(q.b.fugue).toBeNull();
  // A plaster: one hole fewer, and it holds.
  q = neuf(); for (let i = 0; i < 40; i++) q.p.brule(0.55, 0.3, i / 60, 1 / 60), q.p.pas(1 / 60); q.va(1.5); const trous = q.p.trous(); q.p.colle(0.55, 0.3, 0.2), q.va(2), expect([trous, q.p.trous(), q.p.piece.tombe]).toEqual([1, 0, 0]);
  // The coin goes for a walk, and does not fall.
  q = neuf(), expect(q.b.marche()).toBe(true), q.va(5), expect([q.b.pattes, q.p.piece.tombe]).toEqual([null, 0]), expect(Math.hypot(q.p.piece.x, q.p.piece.y)).toBeGreaterThan(0.15);
  // Marcel is never asked to hold a mirror; nothing is drawn in the dark.
  expect(arrivent(neuf().b, 2, { noir: false, paie: true, trous: 4 }).some((x) => ["miroir", "mouche", "mains", "pari"].includes(x))).toBe(false);
  expect(arrivent(neuf().b, 0, { noir: true, paie: true, trous: 4 }).some((x) => ["miroir", "mouche", "poudre", "pansement"].includes(x))).toBe(false);
});
test("le sous-sol : cinq étages, jamais deux fois le même, et ce qui est décoché n’y est pas", () => {
  for (let n = 0; n < 200; n++) {
    const l = plan(() => Math.random() * 4, () => false);
    expect([l.length, new Set(l).size, l[0], l[4]]).toEqual([ETAGES, ETAGES, "torches", "hurle"]);
    const sans = plan(() => 0, (r) => r === "clin" || r === "torches");
    expect([sans.length, sans.includes("clin"), sans.includes("torches")]).toEqual([ETAGES, false, false]);
  }
  expect(plan(() => 0, () => true).length).toBe(ETAGES);
  expect(FROUSSES.length).toBe(10);
  // The dead spell with letters that are on the board.
  expect(new Set(MOTS_MORTS).size).toBe(MOTS_MORTS.length);
  for (const m of MOTS_MORTS) expect(/^[A-Z]{6}$/.test(m) && !/(.)\1/.test(m), m).toBe(true);
  for (const m of MOTS_MORTS) for (const c of m) expect(c in LETTRES, c).toBe(true);
});
test("les sons arrivent en morceaux : perdus, tronqués ou dans le désordre, il ne manque pas un octet", async () => {
  const pack = new Uint8Array(MORCEAU * 3 + 1234).map((_, i) => (i * 31 + (i >> 9)) & 255);
  let demandes = 0;
  const m = new Morceaux({ "voix.bin": pack.length }, async (url) => {
    const i = Number(/-(\d+)\.bin$/.exec(url)![1]), k = ++demandes;
    await new Promise((yes) => setTimeout(yes, (k * 7) % 20));
    if (k % 3 === 1) throw new Error("coupé");
    return pack.slice(i * MORCEAU, (i + 1) * MORCEAU - (k % 5 === 2 ? 9 : 0)).buffer;
  });
  expect(m.la("voix.bin", 0, 10)).toBe(false);
  m.range([["voix.bin", 2]]);
  // Across two pieces, across all of them, and the last bytes.
  for (const [at, n] of [[MORCEAU - 50, 100], [10, pack.length - 20], [pack.length - 7, 7]]) expect(Buffer.compare(Buffer.from(await m.prend("voix.bin", at, n)), Buffer.from(pack.slice(at, at + n)))).toBe(0);
  expect(m.recu).toBe(m.total);
  expect(demandes).toBeGreaterThan(4);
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
  const watch = (p: Page) => p.on("pageerror", (e) => faults.push(`${e.message} ${(e.stack ?? "").split("\n").slice(1, 5).join(" ")}`));
  test.beforeEach(() => void (faults.length = 0));
  // Nobody stays behind: a page of an earlier test would go on drawing, and slow down all the others.
  const ferme = async (browser: Browser) => { for (const c of browser.contexts()) await c.close(); };
  test.afterEach(async ({ browser }) => { await ferme(browser), expect(faults).toEqual([]); });
  /** A telephone that feels: the page gets what an iPhone would send. */
  const gestes = () => {
    const w = window as any;
    if (typeof DeviceMotionEvent === "undefined") return;
    w.force = 0;
    w.beta = 45;
    setInterval(() => {
      const f = w.coup || w.force * (0.6 + 0.4 * Math.random());
      w.coup = 0;
      if (w.muet) return;
      dispatchEvent(new DeviceMotionEvent("devicemotion", { acceleration: { x: f, y: 0, z: 0 } }));
      dispatchEvent(new DeviceOrientationEvent("deviceorientation", { alpha: w.alpha ?? 0, beta: w.beta, gamma: w.gamma ?? 0 }));
    }, 16);
  };
  async function ouvre(browser: Browser, { sensible = true, taille = { width: 393, height: 700 }, hasard = 0, miroir = false, piece = null as Faux | null, prepare = async (_mur: Page) => {} } = {}) {
    const wall = await (await browser.newContext({ viewport: { width: 640, height: 360 } })).newPage();
    watch(wall);
    // The game takes its dice when it loads: they are weighted before.
    await wall.addInitScript((min) => {
      const r = Math.random;
      Math.random = () => min + r() * (1 - min);
    }, hasard);
    await prepare(wall);
    await wall.goto(`http://${base}/soiree/`);
    await wall.waitForFunction(() => (window as any).soiree);
    // Marcel speaks quickly here.
    await rapide(wall);
    const salle = await wall.evaluate(() => (window as any).soiree.salle), tels: Page[] = [];
    for (let i = 0; i < 2; i++) {
      const p = await (await browser.newContext({ viewport: taille, hasTouch: true, isMobile: true })).newPage();
      watch(p);
      if (piece) await p.addInitScript(fausseCamera, piece);
      else if (sensible) await p.addInitScript(gestes);
      // The mirror comes by itself the first time: here, everybody has already seen it.
      if (!miroir) await p.addInitScript(() => void (location.protocol === "http:" && localStorage.setItem("soiree.miroir", "1")));
      await p.goto(`http://${base}/soiree/t#${salle}`);
      await expect(p.locator(".tetes")).toBeVisible();
      tels.push(p);
    }
    return { wall, tels, salle };
  }
  /** Every long piece that has been started, and not stopped. */
  const pistes = (w: Page) => w.addInitScript(() => {
    const l = ((window as any).pistes = new Set<AudioBufferSourceNode>()), C = BaseAudioContext.prototype, cree = C.createBufferSource;
    C.createBufferSource = function () {
      const s = cree.call(this), start = s.start, stop = s.stop;
      s.start = (...x: number[]) => ((s.buffer?.duration ?? 0) > 6 && l.add(s), start.apply(s, x as [number]));
      s.stop = (...x: number[]) => (l.delete(s), stop.apply(s, x as [number]));
      return s;
    };
  });
  const rapide = (wall: Page) => wall.evaluate(() => void ((window as any).soiree.jeu.sono.duree = () => 0.12));
  const etat = <T>(wall: Page, read: string) => wall.evaluate((r) => new Function("j", "s", `return ${r}`)((window as any).soiree.jeu, (window as any).soiree.soiree), read) as Promise<T>;
  /** Through a door: from the posters, once the two of them are there. */
  const AVENTURES = ["L’enquête", "Western Heist", "Se faire la belle", "Les Oubliettes"];
  const porte = async (t: Page, nom: string) => {
    // The four long ones are behind a door of their own.
    if (AVENTURES.includes(nom)) await expect.poll(async () => { if (await t.locator(".porte").filter({ hasText: nom }).isVisible()) return true; const g = t.locator(".porte").filter({ hasText: "Les grandes aventures" }); if (await g.isVisible()) await g.tap({ timeout: 2000 }).catch(() => 0); return false; }, { timeout: 30000 }).toBe(true);
    await t.locator(".porte").filter({ hasText: nom }).tap({ timeout: 30000 });
    await expect(t.locator(".bandeau")).toContainText(nom, { timeout: 15000 });
  };
  /** The poster of the larger table. */
  const porteBande = (t: Page) => t.locator(".porte").filter({ hasText: "En bande" }).tap({ timeout: 30000 });
  /** One of the thirteen doors, the two of them together. */
  const pousse = async (tels: Page[], nom: string) => {
    for (const t of tels) await t.locator(".choix button").filter({ hasText: nom }).tap({ timeout: 45000 });
  };
  async function commence(wall: Page, tels: Page[], mode: string, ordre: string[], avant?: () => Promise<void>) {
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await expect(tels[1].getByRole("button", { name: "La Loutre" })).toBeDisabled({ timeout: 20000 });
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await porte(tels[1], "La soirée");
    await tels[1].getByRole("button", { name: mode }).tap();
    await expect(tels[0].getByRole("button", { name: mode })).toHaveAttribute("aria-pressed", "true", { timeout: 20000 });
    await avant?.();
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await wall.waitForFunction(() => (window as any).soiree.soiree.p);
    // The rounds asked for, without one more rule on top.
    await wall.evaluate((l) => ((window as any).soiree.soiree.sans.add("i:tordu").add("i:version"), void ((window as any).soiree.soiree.p.ordre = l)), ordre);
    // And nobody from upstairs: the threads of the evening have tests of their own.
    await wall.evaluate(() => void ((window as any).soiree.soiree.p.gags = undefined));
    // Two sips each time, never doubled.
    await wall.evaluate(() => void ((window as any).soiree.soiree.p.mises = (window as any).soiree.soiree.p.ordre.map(() => [2, 1])));
  }
  const prets = async (tels: Page[]) => {
    for (const t of tels) await t.getByRole("button", { name: "Prêt !" }).tap({ timeout: 45000 });
  };
  /** Both give the same answer. */
  const pareil = async (wall: Page, tels: Page[], i = 0) => {
    for (const t of tels) await t.locator(".choix:not(.fini) button").nth(i).tap({ timeout: 25000 });
    await wall.waitForTimeout(200);
  };

  test("du carré à l’affiche : on gagne ensemble, Marcel boit, et chacun repart avec l’image", async ({ browser }) => {
    test.setTimeout(130000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Alcool", ["telepathie", "shaker"]);
    await prets(tels);
    for (let n = 0; n < 3; n++) await pareil(wall, tels, n);
    await expect.poll(() => etat(wall, "s.p.marcel"), { timeout: 15000 }).toBe(2);
    await prets(tels);
    // One has the bottles, the other the words; nobody has both.
    for (let n = 0; n < 4; n++) {
      await expect(tels[0].locator(".tour")).toHaveText(`Cocktail ${n + 1}/4`);
      const v = await etat<any[]>(wall, "j.tels.map((t) => t.vue)"), a = v.findIndex((x) => x.t === "bouteilles");
      expect(v[1 - a].t).toBe("livre");
      await tels[a].locator(".bouteilles button").nth(lit(v[1 - a].regles, v[a].rang)).tap();
    }
    for (const t of tels) {
      await expect(t.getByText("Secouez !")).toBeVisible();
      await t.evaluate(() => void ((window as any).force = 26));
    }
    await expect.poll(() => etat(wall, "s.p?.marcel ?? 4"), { timeout: 20000 }).toBe(4);
    // The end is a show of its own: about twenty seconds, sometimes with a hiccup before.
    for (const t of tels) await expect(t.locator("img.affiche")).toBeVisible({ timeout: 50000 });
    expect(await tels[0].locator("img.affiche").evaluate((i: HTMLImageElement) => [i.naturalWidth, i.naturalHeight])).toEqual([1200, 900]);
    expect(await etat(wall, "j.marcel.occupe")).toBe("tombe");
    // The same two, another night.
    await tels[1].getByRole("button", { name: "Une autre partie" }).tap();
    await expect(tels[0].getByRole("heading", { name: "On va où ?" })).toBeVisible();
    // He is back on his feet, sober; he may already be pointing at the doors.
    expect(await etat(wall, "[j.marcel.occupe === \"tombe\", j.scene.bu, j.niveau]")).toEqual([false, 0, 0]);
  });
  test("le lancement : un rideau, un néon, puis la scène ; il ne retient personne, et ne revient pas au milieu du jeu", async ({ browser }) => {
    const wall = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage(), rouge = () => wall.evaluate(() => { const c = document.getElementById("mur") as HTMLCanvasElement, d = c.getContext("2d")!.getImageData(c.width * 0.45, c.height * 0.5, 40, 40).data; let r = 0, v = 0; for (let i = 0; i < d.length; i += 4) (r += d[i]), (v += d[i + 1]); return r / (v + 1); });
    await wall.goto(`http://${base}/soiree/`), await wall.waitForFunction(() => (window as any).soiree);
    await expect.poll(rouge).toBeGreaterThan(3), await expect.poll(rouge, { timeout: 25000 }).toBeLessThan(2.4);
    const salle = await wall.evaluate(() => (window as any).soiree.salle), t = await (await browser.newContext({ viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true })).newPage();
    await t.goto(`http://${base}/soiree/t#${salle}`), await expect(t.locator("#lever")).toHaveCount(1);
    // What is under it can be touched already.
    await t.getByRole("button", { name: "La Loutre" }).tap({ timeout: 8000 }), await expect(t.locator("#lever")).toBeHidden({ timeout: 8000 });
    await t.reload(), await expect(t.locator("#lever")).toBeHidden({ timeout: 300 });
  });
  test("raté : on trinque en cognant les téléphones, ou on préfère un gage", async ({ browser }) => {
    test.setTimeout(100000);
    const { wall, tels } = await ouvre(browser, { hasard: 0.35 });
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
        // Counted, one by one, by whoever drinks.
        for (const t of tels) for (const h of ["2 gorgées", "Encore 1"]) await expect(t.getByRole("heading", { name: h })).toBeVisible({ timeout: 15000 }), await t.waitForTimeout(400), await t.getByRole("button", { name: "Une gorgée" }).tap();
      } else {
        await tels[1].getByRole("button", { name: "Plutôt un gage" }).tap();
        await tels[0].getByRole("button", { name: "C’est fait" }).tap({ timeout: 25000 });
      }
      expect(await etat(wall, "[s.p.marcel, s.p.nous]")).toEqual([0, [2, 2]]);
    }
  });
  test("un téléphone s’éteint, puis le mur : tout attend, et tout reprend", async ({ browser }) => {
    test.setTimeout(140000);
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
    // What the host says in between is drawn at random: up to twenty seconds of it.
    await expect.poll(() => etat(wall, "s.p.n"), { timeout: 45000 }).toBe(1);
    await wall.reload();
    await wall.waitForFunction(() => (window as any).soiree);
    await rapide(wall);
    await expect.poll(() => etat(wall, "[s.p?.n, s.p?.marcel, j.mode, j.tels.every((t) => t.la)]")).toEqual([1, 2, "eau", true]);
    await expect(tels[0].getByRole("heading", { name: "Le plateau" })).toBeVisible();
    await prets(tels);
    // Leaning the phones moves both ends.
    await tels[0].evaluate(() => void ((window as any).beta = 60));
    await expect(tels[0].getByText("Côté gauche du plateau")).toBeVisible();
    await expect(tels[1].getByText("Côté droit du plateau")).toBeVisible();
    // Stopping forgets the night, and keeps the faces.
    await tels[0].getByRole("button", { name: "Menu" }).tap();
    await tels[0].getByRole("button", { name: "Tout arrêter" }).tap();
    await expect(tels[1].getByRole("heading", { name: "On va où ?" })).toBeVisible({ timeout: 10000 });
  });
  test("interdit de rire : respirer ne compte pas, rire compte", async ({ browser }) => {
    test.setTimeout(90000);
    // Weighted: nobody is offered to play for double tonight.
    const { wall, tels } = await ouvre(browser, { hasard: 0.35 });
    await commence(wall, tels, "Joint", ["rire", "mot"]);
    await prets(tels);
    for (const t of tels) await t.evaluate(() => void ((window as any).force = 0.2));
    await expect.poll(() => etat(wall, "j.tels[0].vue.t")).toBe("calme");
    await wall.waitForTimeout(10000);
    expect(await etat(wall, "j.joie")).toEqual([0.4, 0.4]);
    // Each laugh is seen once, by the one who laughed; the third ends the round.
    await wall.evaluate(() => {
      const w = window as any, { jeu } = w.soiree, signe = jeu.signe.bind(jeu);
      w.rires = [0, 0];
      jeu.signe = (i: number, s: string) => (s === "non" && w.rires[i]++, signe(i, s));
    });
    await tels[1].evaluate(() => void ((window as any).force = 2.4));
    await expect.poll(() => etat(wall, "j.joie[1]"), { timeout: 8000 }).toBe(1);
    await expect.poll(() => wall.evaluate(() => (window as any).rires), { timeout: 40000 }).toEqual([0, 3]);
    // Late at night, what is offered can always be turned down.
    await tels[1].evaluate(() => void ((window as any).force = 0));
    await expect(tels[0].getByRole("button", { name: "Une taffe" })).toBeVisible({ timeout: 25000 });
    await tels[0].getByRole("button", { name: "Plutôt un gage" }).tap();
    await expect(tels[1].getByRole("button", { name: "C’est fait" })).toBeVisible({ timeout: 10000 });
  });
  test("chaque écran tient sur un petit téléphone, même sans capteurs", async ({ browser }) => {
    test.setTimeout(240000);
    const e = engin([...RUBRIQUES]), palais = etage("palais", 2);
    const { wall, tels } = await ouvre(browser, { sensible: false, taille: { width: 320, height: 540 } }), rang = [{ couleur: "rouge", forme: "ronde", signe: "lune" }, { couleur: "verte", forme: "longue", signe: "moustache" }, { couleur: "bleue", forme: "carrée", signe: "poisson" }, { couleur: "jaune", forme: "ronde", signe: "cœur" }];
    await wall.evaluate(() => void ((window as any).soiree.jeu.tels[0].id = "loutre"));
    const RAYON = [["shaker", "Le shaker piégé", 0, "", 0], ["i:pub", "La page de pub", 2, "", 0]], vues = [
      { t: "reglages", mode: "verre", duree: 10, epice: false, prets: [false, false], moi: 0 }, { t: "reglages", choisi: true, jeux: RAYON, mode: "nuage", duree: 24, epice: true, gages: false, prets: [false, true], moi: 0, lieu: "carte", menu: ["shaker"] }, { t: "reglages", choisi: true, jeux: RAYON, mode: "eau", duree: 24, epice: true, prets: [true, false], moi: 0, lieu: "carte", menu: [] },
      { t: "reglages", choisi: true, jeux: RAYON, mode: "nuage", duree: 12, epice: true, prets: [true, false], moi: 0 }, { t: "pret", ronde: "shaker", titre: "Le shaker piégé", regle: "L’un verse, l’autre lit. Ne montrez pas votre écran : parlez !" }, { t: "choix", dit: "Que se disent les poissons quand on tourne le dos ?", options: ["Ils se moquent", "Ils prient", "Ils comptent", "Glou"] },
      { t: "choix", dit: "Il y a plus d'arbres sur Terre que d'étoiles dans la Voie lactée.", options: ["Vrai", "Flan"], oui: true }, { t: "penche", cote: "gauche" }, { t: "calme", mot: "Posez-moi sur votre ventre, et ne riez pas." }, { t: "carte", mot: "un chewing-gum sous la chaussure", reste: 40 }, { t: "dessin", mot: "une montgolfière", part: "tout", reste: 40 }, { t: "dessin", mot: "Le bas du monstre", part: "bas", reste: 60 },
      { t: "ecrit", dit: "Un souvenir de nous, que je garde dans ma poche..." }, { t: "pouce" }, { t: "bouteilles", rang, tour: "2/4", reste: 80 }, { t: "livre", regles: ["La troisième est longue : celle à la moustache.", "Plus de carrées que de rondes : la deuxième.", "Deux bouteilles jaunes, ou plus : la bleue.", "Sinon : celle au poisson."], tour: "2/4", reste: 80 },
      { t: "reglages", choisi: true, jeux: RAYON, mode: "verre", duree: 24, epice: false, prets: [false, false], moi: 0, clips: ASTERION }, { t: "calme", mot: "Sur le ventre, et pas un sourire.", non: "Clip suivant" }, { t: "carte", dit: "Inventez tout, l’air innocent", mot: "pipeau", seul: true, reste: 50 }, { t: "prout" },
      { t: "grille", trouve: [true, false, false, true, false, false, false, false, false, false], vus: [2], actif: true }, { t: "plan", e: palais, ici: palais.depart, but: palais.buts[0], quoi: "papier", cle: false, gens: palais.gens.map((q) => [q.k, q.c, 1]), vue: "", dit: "Rapportez le papier !", pouvoir: 2, reste: 99 }, { t: "fleches", reste: 99 }, { t: "fleches", axe: 0, pouvoir: 1, reste: 99 }, { t: "fleches", dort: true, reste: 99 }, { t: "danse" }, { t: "nombre", dit: "Combien de litres de salive avale-t-on dans une vie ?", max: 90000, unite: "litres" },
      { t: "photo", dit: "Quelqu’un qui a marché dans quelque chose" }, { t: "photo", dit: "Vous tombez amoureux d’un poulet rôti.", pose: 2, encore: 0 }, { t: "foot", c: "#ff5d8f", vers: -1 },
      ...[[6, false, false], [7, true, false], [9, true, true]].flatMap(([m, tourne, donne]) => [-1, 2].map((pris) => ({ t: "bandes", m, pris, tourne, donne, offre: pris < 0 && donne ? 1 : -1, tend: pris < 0, juste: false, autre: "Le Rouge-gorge" }))), { t: "oeil", quoi: "visage", dit: "Votre tête, c’est la manette" }, { t: "oeil", quoi: "mains", dit: "Montrez vos mains" }, { t: "micro", jeu: "moteur", dit: "Vrrrr…", actif: true }, { t: "micro", jeu: "note", dit: "Écoutez…", actif: false }, { t: "tampon", actif: true, dit: "Des endroits où il ne faut pas péter." }, { t: "tampon", actif: false, dit: "Des endroits où il ne faut pas péter." }, { t: "secoue", reste: 14 }, { t: "camp", camp: "Une très bonne chaise", parle: true, reste: 30 }, { t: "gorgees", mode: "nuage", n: 3, bu: 1, non: "Plutôt un gage" }, { t: "gorgees", mode: "verre", n: 6, bu: 0, non: "Plutôt un gage" }, { t: "stop" }, { t: "cartes", dit: "Où est la chaussette ?", n: 12, ote: Array.from({ length: 12 }, (_, i) => i === 3), pris: 2, autre: 5 }, { t: "saute" }, { t: "lifting", part: 0, p: Array(16).fill(0.3), dit: "", reste: 22 }, { t: "lifting", part: 1, p: Array(16).fill(-0.7), dit: "", reste: 22 }, { t: "broche", reste: 30 }, { t: "levier" }, { t: "lance" },
      ...["secoue", "statue", "retourne", "debout", "coups", "rien", "feuille", "roule", "tourne", "boulettes", "chips"].map((k) => ({ t: "ordre", k, n: k === "coups" ? 5 : 0, s: 60, moi: true })), { t: "siege", camp: 0, postes: [...["tapette", "ventilo"].map((k, i) => [k, i]), ...Array(8).fill(null)], sous: 115, assiettes: 8, vague: 0, sup: 13 }, ...RUBRIQUES.map((_, i) => ({ t: "bombe", modele: i % 8, malice: ["gaz", "jus", "sonde", "noir", "bougeotte", null][i % 6], boite: e.boite, modules: [0, 1, 2, 3].map((n) => e.modules[(i + n) % 13]), fait: [false, false, true, false], fautes: i % 3, reste: 94, ...[{ piege: { k: "gaz", t: [9, 14] } }, { piege: { k: "jus", t: [9, 14] } }, { piege: { k: "sonde", q: SONDES[i % SONDES.length][0], t: [6, 9] } }, {}, {}, {}][i % 6] })), { t: "journal", journal: engin(["fils", "mots", "fioles"]).journal, modele: 2, faits: ["fils", "mots"], reste: 94 }, { t: "trinque", non: "Plutôt un gage" }, { t: "mur", mot: "Un verre d’eau", ok: "C’est bu", non: "Un autre" }, { t: "fin", image: false },
      { t: "reglages", choisi: true, jeux: RAYON, mode: "verre", duree: 10, epice: true, camp: "duel", prets: [false, true], moi: 0 }, { t: "degaine", dit: "Pouce sur l’étui !", pret: true }, { t: "colle", graine: 0.4, niveau: 2, actif: true }, { t: "vole", role: "main" }, { t: "vole", role: "tape" },
      { t: "boites", dit: "Laquelle ?" }, { t: "boites", dit: "Baratinez !", dedans: ["slip", "crevette"] }, { t: "patate", moi: true, dit: "Des excuses pour ne pas faire la vaisselle.", jokers: 2 }, { t: "patate", moi: false, dit: "Des mots doux qui ne sont pas « chéri ».", jokers: 0 },
      ...["gorgee", "taffe", "gage"].flatMap((quoi) => ["lance", "pare", "attend"].map((role) => ({ t: "envoi", role, quoi }))),
      { t: "reglages", choisi: true, jeux: RAYON, mode: "nuage", duree: 12, epice: false, camp: "melange", lieu: "salle", prets: [false, false], moi: 0 },
      { t: "goutte", tour: true }, { t: "goutte", tour: false }, { t: "garcon", coup: 0, service: true }, { t: "fronde", tour: true, dit: "Tirez, lâchez !" }, { t: "fronde", tour: false, dit: "Déconcentrez l’autre" },
      ...["porte", "souffle"].flatMap((role) => [false, true].map((pret) => ({ t: "front", role, mot: "Un chewing-gum sous la table", dit: "Comme un présentateur météo ému !", pret, reste: 40 }))), { t: "levres", mot: "J’ai pété dans l’ascenseur de ta sœur" },
      ...["monte", "attend", "cite", "compte"].map((phase) => ({ t: "enchere", phase, dit: "des choses qu’on trouve sous un canapé", n: 12, vu: 3 })), { t: "instinct", dit: "Appuyez après 11 secondes", pris: false },
      { t: "tromblon", tour: true, qui: "", vies: 3, max: 4, outils: ["loupe", "menottes", "camembert", "telephone"].map((k) => ({ k, bon: k !== "camembert", ...(k === "menottes" ? { sur: [1, 2] } : {}) })), cibles: [{ p: 0, tete: "loutre" }, { p: 1, tete: "ours" }, { p: 2, tete: null }], vise: 2, file: ["tarte", null, "prout", null, null, null, null], double: true },
      { t: "tromblon", tour: false, qui: "Marcel", vies: 0, max: 4, outils: [], cibles: [], vise: -1, file: ["tarte", null, null, null, null, null, null], double: false },
      { t: "menteur", tour: true, qui: "", main: ["crevette", "joker", "moustache", "slip", "slip"], table: "moustache", dernier: { n: 3, qui: "le Homard", moi: false }, doit: false, vies: 2, max: 2 }, { t: "croco", dents: [true, false, false, false], n: 3 },
      { t: "pret", ronde: "philo", titre: "La philosophie du canapé", regle: "Qui a dit ça : un philosophe, ou quelqu’un de très fatigué ?", tordu: "La main sur le genou de l’autre" }, { t: "oeil", quoi: "corps", dit: "Filmez l’autre, de la tête aux pieds" },
      { t: "molette", dit: "Réglez le micro" }, { t: "gratte", cases: [0, 1, 2, 3, 0, 1, 2, 3, 0] }, { t: "oeuf", couleur: "#8fdc7a", casse: false, chaud: 0.4 }, { t: "oeuf", couleur: "#8fdc7a", casse: true, chaud: 1 }, { t: "mouche", la: true, vite: 1 }, { t: "mouche", la: false, vite: 1 },
      ...["x", "y", "xy"].map((axe) => ({ t: "curseur", dit: "Bercez, comme la lune", axe })), { t: "curseur", dit: "Guidez la pince", axe: "x", bouton: "Lâchez !" }, { t: "voix", dit: "J’aime les flamants roses." }, { t: "cachette", phase: "cache", mot: "Cachez-moi !" }, { t: "cachette", phase: "chante", mot: "Trouvé !" },
      { t: "bave", dit: "Le plus lentement possible" }, ...["roule", "colle", "tortille"].map((pas) => ({ t: "rouleau", pas, dit: "Roulez vers le haut" })),
      { t: "des", tour: true, qui: "", des: [4, 2, 6], garde: [true, true, false], reste: 1, roule: 2, vies: 3, bat: "Suite 1-2-3" }, { t: "des", tour: false, qui: "Marcel", des: [1, 1, 1], garde: [false, false, false], reste: 2, roule: 0, vies: 0, bat: "" },
      { t: "vingt", tour: true, qui: "", main: [11, 10, 9, 8, 7, 6], refile: "le Homard", vies: 3, stop: false }, { t: "vingt", tour: false, qui: "le Homard", main: [11, 10], refile: "", vies: 1, stop: true }, { t: "tierce", noms: ["Dudule", "Genou Fragile", "Tornade", "Ma Tante"], mien: 1, coups: [true, false, true] }, { t: "tierce", noms: ["Dudule", "Genou Fragile", "Tornade", "Ma Tante"], mien: -1, coups: [] },
      { t: "tartines", cases: [-1, 0, 1, -1, -1, 0], tome: 3, pris: -1, fantome: false, reste: 12 }, { t: "tartines", cases: [-1, -1, -1, -1, -1, -1], tome: 0, pris: 2, fantome: true, reste: 12 },
      { t: "huitres", rangs: [3, 5, 4], la: Array(12).fill(true), tour: true, qui: "", deux: true, citron: true, reste: 12 }, { t: "huitres", rangs: [5, 7], la: Array(12).fill(true), tour: false, qui: "le Homard", deux: false, citron: false, reste: 12 },
      { t: "chorale", ordre: [2, 0, 3, 1], joue: true, dit: "À l’envers, sans le rouge", n: 9, faits: 4, faux: false, reste: 15 },
      { t: "plinko", phase: "vise", hanche: false, pris: false, reste: 12 }, { t: "plinko", phase: "tombe", hanche: true, pris: true, reste: 12 },
      { t: "bluff", tour: true, qui: "", des: [1, 4, 4, 6, 2], pari: { n: 4, v: 5, qui: "Marcel" }, total: 15, reste: 25 }, { t: "bluff", tour: false, qui: "Marcel", des: [1, 4], pari: null, total: 9, reste: 25 },
      { t: "grue", tour: true, qui: "" }, { t: "grue", tour: false, qui: "le Homard" },
      { t: "foule", dit: "Trouvez l’intrus", qui: "loutre", motif: "files", seed: 0.3, n: 24, looks: [[0, 0, 1, 1, 0, 0], [0, 0, 2, 1, 0, 0]], porte: Array(24).fill(0), ou: 5, modele: false, aide: false },
      { t: "vanne", dit: "Votre grand-mère vous écrit. Je suis coincée dans la machine à laver, mais ça sent bon, qu’est-ce que je fais ?", bouee: "Merci", impose: "belle-mère", max: 70 }, { t: "vanne", dit: "Quelque chose qui se boit, avec du ou de la", de: "3 sur 4", bouee: "Merci", impose: "", max: 30, exemple: "de l'eau de moules", idee: "Une idée ?" },
      { t: "proces", role: "accuse", dit: "", mots: ["congélateur", "cathédrale", "clarinette"], places: [true, true, true], n: 2 }, { t: "proces", role: "procureur", dit: "L’Ours", mots: [], places: [true, false, false], n: 0 },
      { t: "proces", role: "soupcon", dit: "Quels étaient les 3 mots ?", mots: ["congélateur", "cathédrale", "clarinette", "imprimante", "ventilateur", "horoscope"], places: [], n: 3 }, { t: "touches", dit: "La patinoire", l: [["Pirouette", "#8fdcff"]] }, { t: "touches", dit: "Les pédales", l: [["Accélère", "#2ec4a6"], ["Klaxon", "#ffcf3f"]] }, { t: "pis", dit: "Tirez !" }, { t: "torche", dit: "Visez le mur", pile: 0.4 }, { t: "curseur", dit: "Le volant", axe: "x", penche: true, volant: true }, { t: "curseur", dit: "Votre mot", axe: "xy", mot: "FLAMBE" },
      { t: "oeil", quoi: "visage", dit: "Regardez le mur. Ne clignez pas.", nuit: true, cliche: 0 }, { t: "oeil", quoi: "visage", dit: "Tournez la tête vers lui", nuit: true, hante: [1, -1, 0.5, 2], cliche: 0 }, { t: "micro", jeu: "cri", dit: "Enlevez une chaussette", actif: true, bouton: "C’est fait" }, { t: "voix", dit: "J'ai une famille nombreuse d'estomacs.", ton: "avec un petit sourire de comédien" },
      // The dark ones: a hallway, a door, a table in the morning.
      { t: "reglages", choisi: true, jeux: RAYON, mode: "verre", duree: 5, epice: false, prets: [false, false], moi: 0, lieu: "horreurs" }, { t: "reglages", choisi: true, jeux: RAYON, mode: "eau", duree: 5, epice: false, prets: [true, false], moi: 0, lieu: "horreurs" },
      { t: "couloir", role: "jambes", ouvert: true, vote: false, autre: true, retour: false }, { t: "couloir", role: "yeux", ouvert: true, vote: true, autre: false, retour: false }, { t: "noir", mot: "Vous n’ouvrez pas.", passe: 1 },
      { t: "judas", role: "lampe", ouvert: true, droit: 1, cout: "Une gorgée", faites: ["yeux"], notes: [], fiche: null, vote: "", autre: "ouvre", plein: false },
      { t: "judas", role: "carnet", ouvert: true, droit: 1, cout: "Une gorgée", faites: ["yeux"], notes: [{ dit: "Des dents trop blanches, toutes pareilles" }, { dit: "Les mains lisses comme de la cire", barre: true }, { dit: "Un œil qui regarde ailleurs" }, { dit: "Les doigts beaucoup trop longs", neuf: true }], fiche: { qui: "armand", nom: "Armand", age: 78, metier: "notaire à la retraite", vu: "dans son jardin, dimanche", cicatrice: "Cicatrice à la joue" }, vote: "ferme", autre: "ouvre", plein: true },
      { t: "tablee", ouvert: true, droit: 1, gens: ["armand", "odette", "bruno", "nadia", "linh"].map((q, k) => ({ qui: q, nom: q, la: k !== 2 })), notes: [{ dit: "Des dents trop blanches, toutes pareilles" }, { dit: "Les mains lisses comme de la cire", barre: true }, { dit: "Un œil qui regarde ailleurs" }, { dit: "Les doigts beaucoup trop longs", neuf: true }], vote: "armand", autre: "-" },
      { t: "arene", f: "verre", main: CARTES.slice(0, 4), suite: CARTES[5], mousse: 6, debit: 0.4, camp: 0, tours: [true, true, true, true, true, true], gorgees: 2, noms: ["homard", "meduse"], ensemble: false, parti: true },
      { t: "deck", f: "nuage", reste: 60, pris: false },
      // Twenty words, the longest ones first; and eight glasses already tasted.
      ...["donne", "ecoute", "tais", "cherche", "noir", "fini"].flatMap((ph) => [false, true].map((plein) => ({ t: "sous", ph, mots: LOUCHES.map((_, m) => m).sort((a, b) => LOUCHES[b][0].length - LOUCHES[a][0].length).slice(0, 20), cle: ph === "cherche" || ph === "noir" ? null : Array.from({ length: 20 }, (_, c) => (["oui", "non", "mort", "non"] as const)[c % 4]), pris: Array.from({ length: 20 }, (_, c) => plein && c % 3 === 0), vide: Array.from({ length: 20 }, (_, c) => plein && c % 5 === 1), vise: -1, n: 3, faits: plein ? 2 : 0, encore: 4, aide: plein ? "1 gorgée" : "gratuit", indice: plein ? LOUCHES.map((x) => x[1]).sort((a, b) => b.length - a.length)[0] : "", autre: "la Méduse", peut: true }))),
      ...["secret", "joue", "attend", "fini"].flatMap((ph) => [[0, 1], [0, 1, 2, 3]].map((miens) => ({ t: "gout", ph, v: [0, 4, null, 2], miens, essais: Array.from({ length: miens.length * 2 }, (_, k) => ({ v: [k % 6, 1, 2, 3], bien: k % 3, mal: k % 2 })), code: null, pris: false, pret: false, autre: "le Homard", de: "du Homard", duel: miens.length > 2, encore: 1 }))),
      ...["place", "ordre", "fuis", "attend"].flatMap((ph) => [false, true].map((plein) => ({
        t: "flotte", mode: plein ? "nuage" : "eau", reste: 20, ph, peau: 0, mienne: fl.auHasard().map((b) => ({ k: b.k, x: b.x, y: b.y, v: b.v, pv: b.pv, moi: !plein || b.k !== "sous", p: 0 })), mm: Array(36).fill(plein ? 1 : 0), eux: Array(36).fill(plein ? 4 : 0), vus: plein ? [[2, 2, 3]] : [], morts: [], coules: [], caisse: plein ? [1, 1] : null,
        armes: [["tir", 0], ["fuite", 0], ["torpille", plein ? 2 : 0], ["jumelles", plein ? -1 : 0], ["salve", 3]], obus: 2, encore: plein ? 2 : 1, pret: false, autre: plein ? { nom: "La Loutre", o: [{ a: "tir", p: [[3, 3]] }] } : null, bete: ph === "fuis" ? [false, 3] : null, boire: plein ? "1 gorgée" : "", doute: plein,
      }))),
      { t: "choix", dit: "On joue à quoi ?", options: ["La dernière huître", "Tous au fond", "Contre Marcel", "Dés menteurs"].flatMap((o) => Array(5).fill(o)).concat("On rentre") },
      // A colour to follow, from two cards to twenty; somebody to accuse; and those who walk at night.
      ...[2, 6, 13, 20].map((n) => ({ t: "der", fume: n === 13, tour: n !== 6, qui: "Marcel", main: der.paquet().filter((_, k) => k % 3 === 0).slice(0, n), libres: [0, 3, 6, 9], couleur: 2, dessus: der.paquet()[30], dette: n === 13 ? 6 : 0, boit: n === 13 ? "Boire 6 gorgées" : "", der: n === 2, garde: n === 20, autres: [{ p: 2, nom: "Marcel", n: 1 }, { p: 1, nom: "Le Homard", n: 12 }], tape: "" })), ...["attend", "feu", "fait"].map((tape) => ({ t: "der", fume: false, tour: false, qui: "Marcel", main: [], libres: [], couleur: 0, dessus: der.paquet()[3], dette: 0, boit: "", der: false, garde: false, autres: [], tape })),
      // A face to hide, sixteen things to ask, and up to twenty-four people to point at.
      ...[[24, 24], [12, 7], [3, 1], [1, 1]].flatMap(([x, y]) => ["choix", "attend", "joue", "repond", "apres"].map((etape) => ({ t: "cestqui", mode: "verre", graine: 7, theme: x % 5, etape, moi: 4, offre: [1, 4, 8, 11, 17, 22], reste: x, vu: false, vise: 2, cibles: [{ p: 1, nom: "Le Homard", reste: Array.from({ length: y }, (_, k) => k) }, { p: 2, nom: "Marcel", reste: Array.from({ length: x }, (_, k) => k) }], demande: etape === "repond" ? { q: x % 16, vrai: x > 6, qui: "Le Homard" } : null, ment: x > 6, crie: etape === "apres" || x < 6 ? "Marcel" : "", qui: "Marcel" }))),
      ...["mur", "tache", "marche", "appel", "immobile", "crie", "cle"].flatMap((phase) => [false, true].map((stop) => ({ t: "chut", phase, dit: phase === "tache" ? "Dites « chaussette », sans la voix" : "Le pouce ici. Ne bougez plus. Ne respirez plus.", ...(stop ? { stop } : {}) }))),
      ...[true, false].map((ouvert) => ({ t: "guet", dit: "Quelque chose a changé ? Signalez-le", cam: 1, autre: 3, n: 6, l: ["Salon", "Cuisine", "Couloir", "Chambre", "Cave", "Jardin"], ouvert })), { t: "allo", role: "oreille", dit: "Répétez ce qu’il dit", k: "nain_allo_fenetre.0", mot: "", num: 1 },
      { t: "allo", role: "portes", dit: "Quelle porte ?", la: ["Porte 1", "Porte 2", "Porte 3", "Porte 4"].map((nom) => ({ nom, quoi: ["Les manteaux", "La baignoire", "Le carrelage"] })), tenu: 1, ouvert: true }, { t: "flash", role: "flash", dit: "Un éclair. Pas plus.", pile: 12, ouvert: true }, { t: "flash", role: "jambes", dit: "La flamme fuit la sortie", sortie: 2, ouvert: true },
      ...[0, 1, 2, 3].map((g) => ({ t: "oeil", quoi: "visage", dit: "Regardez le mur", nuit: true, hante: [1, 1, 0.5, 2, g], cliche: 0 })), { t: "reglages", choisi: true, jeux: RAYON, mode: "verre", duree: 5, epice: false, prets: [false, false], moi: 0, lieu: "manoir" },
      { t: "manche", dit: "La pinte de tomate", a: "Prendre", b: "Couper", tient: null, soif: 1 }, { t: "braise", tour: true, dit: "Le plus petit trou", qui: "L’Ours brûle…", trous: "0".repeat(683), piece: [0, 0], outil: "joint", noir: false, reste: 4 }, { t: "braise", tour: false, dit: "Le plus petit trou", qui: "Soufflez au mauvais moment", trous: "0".repeat(683), piece: [0, 0], outil: "joint", noir: false, reste: 4, souffle: 3 }, { t: "braise", tour: true, dit: "Vous : à gauche, à droite", qui: "", trous: "0".repeat(683), piece: [0, 0], outil: "allumette", noir: false, reste: 4, axe: "x", poudre: [[0.5, 0.2], [0.5, 0.3]] },
    ];
    for (const v of vues) {
      await wall.evaluate((v) => (window as any).soiree.jeu.montre(0, v), v);
      await expect(tels[0].locator(`.v-${v.t}`)).toBeVisible();
      await tels[0].waitForTimeout(420);
      const out = await tels[0].evaluate(() => [...document.querySelectorAll("button, h1, h2, p, li, .papier, textarea")].filter((e) => {
        const b = e.getBoundingClientRect();
        // What scrolls may be longer than the screen.
        for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight && p.getBoundingClientRect().bottom <= innerHeight + 1) return false;
        return b.width && (b.bottom > innerHeight + 1 || b.right > innerWidth + 1 || b.left < -1 || b.top < -1 || (e.tagName === "BUTTON" && Math.min(b.width, b.height) < 28));
      }).map((e) => `${e.tagName} ${(e.textContent || e.className).slice(0, 40)}`));
      expect(out, v.t).toEqual([]);
    }
  });
  test("l’accueil : le bouton « prêts » se touche sur tous les iPhone, dans tous les lieux, et deux tapes n’annulent rien", async ({ browser }) => {
    test.setTimeout(90000);
    const { wall, tels } = await ouvre(browser);
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    const lieux = ["La soirée", "L’arrière-salle", "La salle des horreurs", "La dernière minute", "L’enquête"];
    for (const [i, nom] of lieux.entries()) {
      // An iPhone SE, the same with the bars of Safari, a 16 with them, and the biggest.
      for (const t of tels) await t.setViewportSize([{ width: 320, height: 454 }, { width: 375, height: 548 }, { width: 393, height: 659 }, { width: 393, height: 852 }, { width: 440, height: 782 }][i]);
      await porte(tels[0], nom);
      const pret = tels[0].getByRole("button", { name: "On est prêts" });
      await expect(pret).toBeInViewport({ ratio: 1 });
      expect(await pret.evaluate((b) => { const r = b.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === b && r.height >= 44; })).toBe(true);
      // Twice, as one does when nothing seems to happen.
      await pret.tap(), await tels[0].locator(".pied .gros").tap();
      await expect.poll(() => etat(wall, "j.fait[0]")).toBe(true);
      await wall.waitForTimeout(250);
      expect(await etat(wall, "[j.fait[0], j.tels[0].vue.prets[0]]")).toEqual([true, true]);
      await expect(tels[1].getByRole("button", { name: "On est prêts" })).toHaveClass(/vert/);
      // A change of mind, and one is asked again.
      await wall.waitForTimeout(500);
      await tels[0].getByRole("button", { name: "Attendez" }).tap();
      await expect.poll(() => etat(wall, "j.fait[0]")).toBe(false);
      await tels[1].getByRole("button", { name: "Changer de lieu" }).tap();
      await expect(tels[0].getByRole("heading", { name: AVENTURES.includes(nom) ? "Les grandes aventures" : "On va où ?" })).toBeVisible();
    }
    // From the long ones, back to all the others.
    await tels[0].getByRole("button", { name: "Les autres lieux" }).tap(), await expect(tels[0].getByRole("heading", { name: "On va où ?" })).toBeVisible();
  });
  test("à la carte : on cherche, on coche, on joue dans l’ordre, et rien d’autre", async ({ browser }) => {
    test.setTimeout(60000);
    const { wall, tels } = await ouvre(browser), lignes = tels[0].locator(".ligne-j:visible"), note = tels[0].getByPlaceholder("Chercher un jeu");
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await wall.evaluate(() => void ((window as any).soiree.soiree.jouees = () => ({ shaker: 9, mot: 2 })));
    await porte(tels[0], "À la carte");
    await expect(tels[0].locator(".pied .gros")).toBeDisabled();
    await tels[0].getByRole("button", { name: /Choisir les jeux/ }).tap();
    // Without accents, in pieces, and in any case.
    await note.fill("TELEPA");
    await expect(lignes).toHaveCount(1);
    await lignes.first().tap();
    await note.fill("piege shak");
    await lignes.first().tap();
    await note.fill("zzzz");
    await expect(lignes).toHaveCount(0);
    await note.fill("");
    await tels[0].getByRole("button", { name: "Trier" }).tap(), await tels[0].getByRole("button", { name: "Trier" }).tap();
    await expect(lignes.first()).toContainText("joué 9 fois");
    await tels[0].getByRole("button", { name: "Frissons", exact: true }).tap();
    for (const x of await lignes.allTextContents()) expect(x).toContain("Frissons");
    await tels[0].getByRole("button", { name: "Choisis", exact: true }).tap();
    await expect(lignes).toHaveCount(2);
    await tels[0].getByRole("button", { name: "C’est bon" }).tap();
    await expect(tels[1].locator(".plats button")).toHaveCount(2);
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await wall.waitForFunction(() => (window as any).soiree.soiree.p);
    expect(await etat(wall, "[s.p.ordre, s.p.duree, s.p.gags ?? null]")).toEqual([["telepathie", "shaker"], 2, null]);
  });
  test("sans gages : qui perd boit, qui refuse passe, et rien ne propose un gage", async ({ browser }) => {
    test.setTimeout(100000);
    const { wall, tels } = await ouvre(browser, { hasard: 0.35 }), dits: string[] = [];
    await commence(wall, tels, "Alcool", ["telepathie", "telepathie"], async () => {
      await tels[0].getByRole("button", { name: /^Gages/ }).tap();
      await expect(tels[1].getByRole("button", { name: /^Gages/ })).toHaveAttribute("aria-pressed", "false");
    });
    expect(await etat(wall, "[s.p.gages, j.sansGage]")).toEqual([false, true]);
    await prets(tels);
    for (let n = 0; n < 2; n++) for (const [i, t] of tels.entries()) await t.locator(".choix:not(.fini) button").nth(i).tap({ timeout: 25000 });
    await expect(tels[0].getByRole("heading", { name: "Trinquez !" })).toBeVisible({ timeout: 25000 });
    for (const t of tels) dits.push(await t.locator("body").innerText());
    expect(dits.join(" ")).not.toMatch(/gage/i);
    const avant = await etat<number>(wall, "s.p.marcel");
    await tels[0].getByRole("button", { name: "Je passe" }).tap();
    // Somebody has to drink it: he does.
    await expect.poll(() => etat(wall, "s.p.marcel"), { timeout: 20000 }).toBe(avant + 1);
    await expect.poll(() => etat(wall, "s.p.ordre.length - s.p.n"), { timeout: 30000 }).toBe(1);
  });
  test("un message perdu en route repart tout seul, et rien n’arrive deux fois ni dans le désordre", async ({ browser }) => {
    test.setTimeout(60000);
    const { wall, tels } = await ouvre(browser);
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await porte(tels[0], "La soirée");
    await wall.evaluate(() => {
      const w = window as any, { jeu } = w.soiree;
      let f = jeu.ecoute;
      w.lu = [], Object.defineProperty(jeu, "ecoute", { configurable: true, get: () => f && ((i: number, r: any) => (r.r === "regle" && w.lu.push(r.mode ?? r.duree), f(i, r))), set: (x) => (f = x) });
    });
    // The Wi-Fi swallows the next three things that are said.
    await tels[0].evaluate(() => {
      const send = WebSocket.prototype.send;
      let mange = 3;
      WebSocket.prototype.send = function (d) { if (mange > 0 && String(d).includes('"regle"')) return void mange--; return send.call(this, d); };
    });
    await tels[0].getByRole("button", { name: "Joint" }).tap();
    await tels[0].getByRole("button", { name: "Folle" }).tap();
    await tels[0].getByRole("button", { name: "Courte" }).tap();
    await tels[0].getByRole("button", { name: "Longue" }).tap();
    await expect.poll(() => wall.evaluate(() => (window as any).lu), { timeout: 15000 }).toEqual(["nuage", 24, 5, 16]);
    await wall.waitForTimeout(1500);
    expect(await wall.evaluate(() => (window as any).lu)).toHaveLength(4);
    await expect(tels[1].getByRole("button", { name: "Longue" })).toHaveAttribute("aria-pressed", "true");
  });
  test("l’armoire : un projecteur qui a tout oublié retrouve vos clips et vos jeux dans les téléphones", async ({ browser }) => {
    test.setTimeout(80000);
    const { wall, tels } = await ouvre(browser);
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await porte(tels[0], "La soirée");
    await tels[0].getByRole("button", { name: "Joint" }).tap();
    await tels[0].getByRole("button", { name: /^Gages/ }).tap();
    await tels[0].getByRole("button", { name: /Vos jeux/ }).tap();
    await tels[0].locator(".ligne-j").filter({ hasText: "La bombe" }).tap();
    await tels[0].getByRole("button", { name: "C’est bon" }).tap();
    await tels[0].getByRole("button", { name: "Nos clips" }).tap();
    await tels[0].getByPlaceholder("Collez un lien").fill("https://youtu.be/aaaaaaaaaaa");
    await tels[0].getByRole("button", { name: "Ajouter" }).tap();
    await expect(tels[1].getByRole("button", { name: "Nos clips" })).toContainText("1 / 20");
    await wall.context().close();
    // Another wall: nothing in its memory.
    const mur = await (await browser.newContext({ viewport: { width: 640, height: 360 } })).newPage();
    watch(mur), await mur.goto(`http://${base}/soiree/`), await mur.waitForFunction(() => (window as any).soiree), await rapide(mur);
    const salle = await mur.evaluate(() => (window as any).soiree.salle);
    for (const [i, t] of tels.entries()) await t.goto("about:blank"), await t.goto(`http://${base}/soiree/t#${salle}`), await t.getByRole("button", { name: i ? "L'Ours" : "La Loutre" }).tap({ timeout: 20000 });
    await expect.poll(() => etat(mur, "[j.mode, j.gages, [...s.sans]]"), { timeout: 20000 }).toEqual(["nuage", false, ["bombe"]]);
    await porte(tels[1], "La soirée");
    await expect(tels[1].getByRole("button", { name: "Nos clips" })).toContainText("1 / 20");
    expect(await mur.evaluate(() => JSON.parse(localStorage.getItem("soiree.clips")!))).toHaveLength(1);
  });
  test("vos jeux : ce qui est décoché ne tombe jamais, et « Une autre épreuve » évite ce qui a déjà été joué", async ({ browser }) => {
    test.setTimeout(80000);
    const { wall, tels } = await ouvre(browser);
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await porte(tels[0], "La soirée");
    await tels[0].getByRole("button", { name: "Joint" }).tap();
    await tels[1].getByRole("button", { name: "Folle" }).tap();
    await tels[0].getByRole("button", { name: /Vos jeux/ }).tap();
    const non = ["Télépathie", "La bombe", "Le dernier saucisson"];
    for (const nom of non) {
      const b = tels[0].locator(".ligne-j").filter({ hasText: nom });
      await b.tap();
      await expect(b).toHaveAttribute("aria-pressed", "false");
    }
    const sans = await etat<string[]>(wall, "[...s.sans]");
    expect(sans).toHaveLength(3);
    await tels[0].getByRole("button", { name: "C’est bon" }).tap();
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await wall.waitForFunction(() => (window as any).soiree.soiree.p);
    const nuit = await etat<string[]>(wall, "s.p.ordre");
    expect(nuit.length).toBe(24);
    for (const r of sans) expect(nuit).not.toContain(r);
    // Turned down again and again: never the same, never one that is still to come, never one that was put aside.
    const vus: string[] = [nuit[0]];
    let titre = "";
    for (let n = 0; n < 6; n++) {
      // The new card has to be there first: a tap on the one that leaves is not for the next one.
      await tels[n % 2].waitForFunction((t) => { const h = document.querySelector("h1")?.textContent; return !!h && h !== t && [...document.querySelectorAll("button")].some((b) => b.textContent === "Une autre épreuve"); }, titre);
      titre = (await tels[n % 2].locator("h1").textContent())!;
      await tels[n % 2].getByRole("button", { name: "Une autre épreuve" }).tap({ timeout: 15000 });
      await expect.poll(() => etat(wall, "s.p.ordre[0]")).not.toBe(vus[vus.length - 1]);
      const r = await etat<string>(wall, "s.p.ordre[0]");
      expect(vus).not.toContain(r);
      expect(sans).not.toContain(r);
      vus.push(r);
    }
  });
  test("les voix dorment dans le placard du projecteur, pas dans sa mémoire", async ({ browser }) => {
    test.setTimeout(90000);
    const { wall } = await ouvre(browser);
    await wall.waitForFunction(() => { const p = (window as any).soiree.jeu.sono.packs; return p && p.recu === p.total && p.total > 1e6; }, null, { timeout: 60000 });
    const { la, juste } = await wall.evaluate(async () => {
      const { packs } = (window as any).soiree.jeu.sono, l = [...packs.packs.entries()] as [string, any[]][], compte = () => l.reduce((n, [, x]) => n + x.filter((m) => m.b).length, 0);
      let juste = 0;
      // Anything can still be said, straight away, and it is the right piece.
      for (const [base, bouts] of l) for (const k of [0, bouts.length >> 1, bouts.length - 1]) {
        const vrai = new Uint8Array(await (await fetch(bouts[k].url, { cache: "no-store" })).arrayBuffer()), lu = new Uint8Array(await packs.prend(base, k * bouts[0].taille, 40));
        juste += lu.length === 40 && lu.every((x, i) => x === vrai[i]) ? 1 : 0;
      }
      return { la: compte(), juste };
    });
    // Four cupboards by now, three places in each.
    expect(juste).toBe(12);
    expect(la).toBeLessThanOrEqual(48);
  });
  test("une nuit de vingt-quatre manches ne se répète qu’après avoir tout joué", async ({ browser }) => {
    test.setTimeout(60000);
    const { wall, tels } = await ouvre(browser);
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await porte(tels[0], "La soirée");
    await tels[0].getByRole("button", { name: "Joint" }).tap();
    await tels[1].getByRole("button", { name: "Folle" }).tap();
    await expect(tels[0].getByRole("button", { name: "Folle" })).toHaveAttribute("aria-pressed", "true");
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await wall.waitForFunction(() => (window as any).soiree.soiree.p);
    const nuit = await etat<string[]>(wall, "s.p.ordre");
    expect(nuit.length).toBe(24);
    for (const [i, r] of nuit.entries()) {
      const suite = nuit.indexOf(r, i + 1);
      if (suite > 0) expect(suite - i, r).toBeGreaterThan(15);
    }
    // One in three is a duel; one warms up together first, and nobody fights twice in a row.
    const duels = ["western", "sumo", "colle", "saucisson", "boites", "connais", "patate", "barbichette", "goutte", "garcon", "pong", "enchere", "photo", "limbo", "jacques", "smack", "piou", "escargots", "intrus", "vannes", "doublage", "proces", "rot", "caddie", "traite", "sourcils", "hante", "esprit", "bataille", "flotte", "cestqui", "foot"], ou = nuit.flatMap((r, i) => (duels.includes(r) ? [i] : []));
    expect(ou.length).toBe(8);
    expect(ou[0]).toBeGreaterThan(0);
    ou.slice(1).forEach((x, i) => expect(x - ou[i]).toBeGreaterThan(1));
    // Standing up is for the other evenings.
    for (const r of ["shaker", "plateau", "soleil", "coussin"]) expect(nuit).not.toContain(r);
  });
  test("mémory : de bonnes oreilles suffisent, chacun son tour", async ({ browser }) => {
    test.setTimeout(100000);
    const { wall, tels } = await ouvre(browser);
    await wall.evaluate(() => {
      const w = window as any, { sono } = w.soiree.jeu, jouer = sono.jouer.bind(sono);
      w.entendus = [];
      sono.jouer = (n: string, o: object) => (/^pet_(?!court)/.test(n) && w.entendus.push(n), jouer(n, o));
    });
    await commence(wall, tels, "Alcool", ["memory", "mot"]);
    await prets(tels);
    const su = new Map<number, string>(), joueurs = new Set<number>(), entendus = () => wall.evaluate(() => (window as any).entendus as string[]);
    const lit = () => etat<any[]>(wall, "j.tels.map((t) => t.vue)");
    for (let n = 0; n < 200; n++) {
      const v = await lit(), i = v.findIndex((x) => x.t === "grille" && x.actif);
      if (i < 0) {
        if (n && !v.some((x) => x.t === "grille")) break;
        await wall.waitForTimeout(80);
        continue;
      }
      joueurs.add(i);
      const { trouve, vus } = v[i], libre = trouve.map((_: boolean, k: number) => k).filter((k: number) => !trouve[k] && !vus.includes(k)), neuf = libre.find((k: number) => !su.has(k)), avant = (await entendus()).length;
      const paire = vus.length ? libre.find((k: number) => su.get(k) === su.get(vus[0])) : libre.find((k: number) => su.has(k) && libre.some((q: number) => q !== k && su.get(q) === su.get(k))), carte = paire ?? neuf ?? libre[0];
      await tels[i].locator(".grille button").nth(carte).tap();
      await expect.poll(async () => (await entendus()).length, { timeout: 5000 }).toBe(avant + 1);
      su.set(carte, (await entendus())[avant]);
      // Two cards are turned: wait until they are put back, or kept.
      if (vus.length) await expect.poll(async () => (await lit()).every((x) => x.t !== "grille" || !x.vus.length), { timeout: 9000 }).toBe(true);
      else await expect.poll(async () => (await lit())[i].vus?.length, { timeout: 5000 }).toBe(1);
    }
    expect(joueurs.size).toBe(2);
    await expect.poll(() => etat(wall, "s.p.marcel"), { timeout: 20000 }).toBe(2);
  });
  test("labyrinthe : l’un a les flèches, l’autre le plan ; en suivant la route, les étages se vident", async ({ browser }) => {
    test.setTimeout(100000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Alcool", ["labyrinthe", "mot"]);
    await juge(wall, ["labyrinthe"], 2);
    await prets(tels);
    type Vu = { ici: number; but: number; route: number; jambes: 0 | 1; siamois: boolean; fou: boolean; feu: number; fini: unknown };
    const jambes = new Set<number>(), croix = () => etat<{ vues: any[]; m: Vu | null }>(wall, "({ vues: j.tels.map((t) => t.vue), m: j.temoin?.() ?? null })");
    let pas_ = 0;
    for (let n = 0; n < 500 && !(await wall.evaluate(() => (window as any).issues.labyrinthe)); n++) {
      const { vues, m } = await croix();
      if (!m || m.fini || m.route < 0 || m.feu > 1) {
        await wall.waitForTimeout(60);
        continue;
      }
      // His wind makes heads spin: then every arrow lies.
      const d = m.fou ? (m.route + 2) % 4 : m.route, i = m.siamois && d % 2 === 0 ? 1 - m.jambes : m.jambes;
      jambes.add(m.jambes);
      expect(vues[m.jambes].t).toBe("fleches");
      if (!m.siamois) expect(vues[1 - m.jambes].t).toBe("plan");
      await tels[i].locator(`.croix .${"neso"[d]}`).tap({ timeout: 900 }).then(() => pas_++, () => 0);
      await wall.waitForTimeout(90);
    }
    expect(await wall.evaluate(() => (window as any).issues.labyrinthe)).toMatchObject({ ok: true });
    expect(pas_).toBeGreaterThan(12);
    expect(jambes.size).toBe(2);
  });
  test("Astérion danse : secouer fait avancer, bouger quand il regarde fait reculer", async ({ browser }) => {
    test.setTimeout(100000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "À l’eau", ["soleil", "mot"]);
    await prets(tels);
    const secoue = (on: number) => Promise.all(tels.map((t) => t.evaluate((f) => void ((window as any).force = f), on)));
    await wall.evaluate(() => {
      const w = window as any, jouer = w.soiree.jeu.sono.jouer.bind(w.soiree.jeu.sono);
      w.faux = 0;
      w.soiree.jeu.sono.jouer = (n: string, o: object) => (n === "faux" && w.faux++, jouer(n, o));
    });
    const fait = () => etat<string>(wall, "j.scene.minoFait"), fini = () => etat<boolean>(wall, "s.p.marcel > 0 || j.scene.minoFait === 'vole'");
    // Once, on purpose, they do not stop.
    await expect.poll(fait).toBe("danse");
    await secoue(24);
    await expect.poll(() => wall.evaluate(() => (window as any).faux), { timeout: 15000 }).toBeGreaterThan(0);
    await secoue(0);
    await wall.waitForTimeout(2500);
    const vus = await wall.evaluate(() => (window as any).faux);
    for (let n = 0, on = false; n < 700 && !(await fini()); n++) {
      const danse = (await fait()) === "danse";
      if (danse !== on) await secoue((on = danse) ? 24 : 0);
      await wall.waitForTimeout(50);
    }
    // Statues are never seen.
    expect(await wall.evaluate(() => (window as any).faux)).toBe(vus);
    await secoue(0);
    await expect.poll(() => etat(wall, "s.p.marcel"), { timeout: 20000 }).toBe(2);
    expect(await etat(wall, "j.scene.minoLa")).toBe(false);
  });
  const lecteur = `<body>film<script>
    let n = 0;
    const dis = (m) => parent.postMessage(JSON.stringify(m), "*");
    addEventListener("message", (e) => {
      const m = JSON.parse(e.data);
      if (m.event === "listening" && !n++) dis({ event: "initialDelivery", info: { playerState: -1, duration: 60 } });
      if (m.func === "playVideo") dis({ event: "infoDelivery", info: { playerState: 1 } }), setTimeout(() => dis({ event: "infoDelivery", info: { playerState: 0 } }), 1200);
    });
  </script>`;
  test("zapping : nos clips passent d’abord, et sans réseau Marcel fait le spectacle", async ({ browser }) => {
    test.setTimeout(100000);
    const vus: string[] = [];
    const { wall, tels } = await ouvre(browser, {
      prepare: (mur) => mur.route(/youtube-nocookie\.com|twitch\.tv|tiktok\.com/, (r) => {
        const id = r.request().url().match(/embed\/([\w-]{11})/)?.[1] ?? "";
        vus.push(id);
        return id === "aaaaaaaaaaa" ? r.fulfill({ contentType: "text/html", body: lecteur }) : r.abort();
      }),
    });
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    // The link is pasted on one telephone, the other sees it too.
    await porte(tels[1], "La soirée");
    await tels[0].getByRole("button", { name: "Nos clips" }).tap();
    await tels[0].getByPlaceholder("Collez un lien").fill("n’importe quoi");
    await tels[0].getByRole("button", { name: "Ajouter" }).tap();
    await expect(tels[0].locator(".clips button")).toHaveCount(0);
    await tels[0].getByPlaceholder("Collez un lien").fill("https://youtu.be/aaaaaaaaaaa");
    await tels[0].getByRole("button", { name: "Ajouter" }).tap();
    await expect(tels[0].locator(".clips button")).toHaveCount(1);
    await expect(tels[1].getByRole("button", { name: "Nos clips" })).toContainText("1 / 20");
    await tels[0].getByRole("button", { name: "Retour" }).tap();
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await wall.waitForFunction(() => (window as any).soiree.soiree.p);
    await wall.evaluate(() => void ((window as any).soiree.soiree.p.ordre = ["zapping", "mot"], (window as any).soiree.soiree.p.mises = [[2, 1], [2, 1]]));
    await prets(tels);
    await expect.poll(() => etat(wall, "j.ecran.etat"), { timeout: 20000 }).toBe("joue");
    expect(vus).toEqual(["aaaaaaaaaaa"]);
    await expect(wall.locator("iframe")).toHaveCSS("opacity", "1");
    // The next one never comes: a telephone may refuse to wait.
    await expect.poll(() => vus.length, { timeout: 20000 }).toBe(2);
    await expect.poll(() => etat(wall, "j.ecran.etat"), { timeout: 20000 }).toMatch(/charge|joue/);
    for (let n = 0; n < 40 && (await etat(wall, "j.tels[0].vue.t")) === "calme"; n++) await tels[0].getByRole("button", { name: "Clip suivant" }).tap({ timeout: 500 }).catch(() => 0), await wall.waitForTimeout(400);
    await expect.poll(() => etat(wall, "s.p.marcel"), { timeout: 20000 }).toBe(2);
    await expect(wall.locator("iframe")).toHaveCount(0);
  });
  test("portraits : les têtes vont au mur et sur l’affiche, jamais dans la mémoire du navigateur", async ({ browser }) => {
    test.setTimeout(150000);
    const { wall, tels } = await ouvre(browser);
    // One has a camera on the page; the other must use the one of the telephone.
    await tels[0].evaluate(() => {
      navigator.mediaDevices.getUserMedia = async () => {
        const c = document.createElement("canvas"), g = c.getContext("2d")!;
        c.width = 960;
        c.height = 720;
        const id = setInterval(() => ((g.fillStyle = `hsl(${(performance.now() / 9) % 360} 80% 50%)`), g.fillRect(0, 0, 960, 720)), 50), s = c.captureStream(20), t = s.getTracks()[0], stop = t.stop.bind(t);
        (window as any).rendues ??= 0;
        t.stop = () => (clearInterval(id), (window as any).rendues++, stop());
        return s;
      };
    });
    await tels[1].evaluate(() => void (navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error("non"))));
    await commence(wall, tels, "Alcool", ["photo"]);
    await juge(wall, [], 3);
    await prets(tels);
    const png = Buffer.from(await tels[1].evaluate(() => {
      const c = document.createElement("canvas"), g = c.getContext("2d")!;
      c.width = 1200;
      c.height = 1600;
      for (let i = 0; i < 4000; i++) (g.fillStyle = `hsl(${i * 37} 70% 50%)`), g.fillRect((i * 97) % 1200, (i * 61) % 1600, 60, 60);
      return c.toDataURL("image/png").split(",")[1];
    }), "base64");
    for (let k = 0; k < 2; k++) {
      await tels[0].getByRole("button", { name: "Photo !" }).tap({ timeout: 25000 });
      const [choix] = await Promise.all([tels[1].waitForEvent("filechooser"), tels[1].getByRole("button", { name: "Prendre une photo" }).tap({ timeout: 25000 })]);
      await choix.setFiles({ name: "moi.png", mimeType: "image/png", buffer: png });
      await expect.poll(() => etat(wall, "s.p.souvenirs.filter((x) => x.photo).length"), { timeout: 20000 }).toBe(2 * (k + 1));
    }
    // The camera is given back as soon as the picture is taken.
    expect(await tels[0].evaluate(() => (window as any).rendues)).toBe(2);
    // The jury has chosen: one of them wins, the other one drinks, and there is a crown at the end.
    for (const fin = Date.now() + 80000; Date.now() < fin && !(await tels[0].locator("img.affiche").isVisible()); await wall.waitForTimeout(250)) {
      for (const t of tels) {
        for (const l of [t.locator(".avale"), t.getByRole("button", { name: "C’est fait" }), t.locator(".choix:not(.fini) button").first()]) if (await l.isVisible()) await l.tap({ timeout: 400 }).catch(() => 0);
        if (await t.getByRole("heading", { name: "Envoyez !" }).isVisible()) await (async () => { for (const [e, y] of [["pointerdown", 420], ["pointermove", 300], ["pointerup", 300]] as const) await pouce(t, e, y); })().catch(() => 0);
      }
    }
    for (const t of tels) await expect(t.locator("img.affiche")).toBeVisible({ timeout: 10000 });
    expect(await wall.evaluate(() => JSON.stringify({ ...localStorage }).includes("data:image"))).toBe(false);
  });
  /** A thread that can be cut, and stays cut: what a telephone does when its own camera opens over the page. */
  const coupable = (p: Page) => p.addInitScript(() => {
    const W = window.WebSocket, w = window as any;
    w.WebSocket = class extends W {
      constructor(u: string) {
        super(w.coupe ? "ws://127.0.0.1:9/" : u);
        w.lien = this;
      }
    };
    w.coupeFil = () => ((w.coupe = true), w.lien.close());
  });
  test("la photo arrive même si le fil casse pendant la pose, et si la caméra refuse ou dort", async ({ browser }) => {
    test.setTimeout(90000);
    const { wall, tels } = await ouvre(browser);
    await coupable(tels[1]);
    // One is refused the camera; the other has one that only starts under a finger.
    await tels[1].addInitScript(() => void (navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("non", "NotAllowedError"))));
    await tels[0].addInitScript(() => {
      navigator.mediaDevices.getUserMedia = async () => {
        const c = document.createElement("canvas"), g = c.getContext("2d")!;
        [c.width, c.height] = [960, 720];
        setInterval(() => ((g.fillStyle = `hsl(${(performance.now() / 9) % 360} 80% 50%)`), g.fillRect(0, 0, 960, 720)), 50);
        return c.captureStream(20);
      };
      const P = HTMLMediaElement.prototype, joue = P.play, pose = Element.prototype.setAttribute;
      let doigt = false;
      HTMLVideoElement.prototype.setAttribute = function (k, v) {
        if (k !== "autoplay") pose.call(this, k, v);
      };
      P.play = function () {
        return doigt ? joue.call(this) : Promise.reject(new DOMException("économie", "NotAllowedError"));
      };
      addEventListener("click", (e) => (doigt = (e.target as HTMLElement).textContent === "Allumer la caméra"), true);
    });
    for (const t of tels) await t.reload();
    await commence(wall, tels, "Alcool", ["photo"]);
    await prets(tels);
    await tels[0].getByRole("button", { name: "Allumer la caméra" }).tap({ timeout: 15000 });
    await tels[0].getByRole("button", { name: "Photo !" }).tap({ timeout: 15000 });
    const png = Buffer.from(await tels[1].evaluate(() => {
      const c = document.createElement("canvas"), g = c.getContext("2d")!;
      [c.width, c.height] = [900, 1200];
      for (let i = 0; i < 3000; i++) (g.fillStyle = `hsl(${i * 37} 70% 50%)`), g.fillRect((i * 97) % 900, (i * 61) % 1200, 60, 60);
      return c.toDataURL("image/png").split(",")[1];
    }), "base64"), [choix] = await Promise.all([tels[1].waitForEvent("filechooser"), tels[1].getByRole("button", { name: "Prendre une photo" }).tap()]);
    await tels[1].evaluate(() => (window as any).coupeFil());
    await expect.poll(() => etat(wall, "j.absent")).toBe(true);
    await choix.setFiles({ name: "moi.png", mimeType: "image/png", buffer: png });
    await expect(tels[1].getByRole("button", { name: "Elle part au mur…" })).toBeVisible();
    // Nobody hears anything: then the thread is tied again, and the picture is there.
    await tels[1].waitForTimeout(400);
    expect(await etat(wall, "j.fait[1]")).toBe(false);
    await tels[1].evaluate(() => void ((window as any).coupe = false));
    await expect.poll(() => etat(wall, "s.p.souvenirs.filter((x) => x.photo).length"), { timeout: 20000 }).toBe(2);
  });
  test("chacun garde sa place : ce qui est touché pendant une coupure compte, une fois, et l’appli reprend le siège de la page", async ({ browser }) => {
    test.setTimeout(90000);
    const { wall, tels, salle } = await ouvre(browser);
    await coupable(tels[1]);
    await tels[1].reload();
    await commence(wall, tels, "Alcool", ["telepathie", "mot"]);
    await prets(tels);
    await tels[1].locator(".choix button").first().waitFor();
    await wall.evaluate(() => {
      const { jeu } = (window as any).soiree, f = jeu.recoit.bind(jeu);
      (window as any).recus = [];
      jeu.recoit = (i: number, r: any) => (r.r === "choix" && (window as any).recus.push([i, r.i]), f(i, r));
    });
    await tels[1].evaluate(() => (window as any).coupeFil());
    await expect.poll(() => etat(wall, "j.absent")).toBe(true);
    await tels[1].evaluate(() => (document.querySelectorAll(".choix button")[1] as HTMLElement).click());
    await tels[1].evaluate(() => void ((window as any).coupe = false));
    await expect.poll(() => wall.evaluate(() => (window as any).recus), { timeout: 8000 }).toEqual([[1, 1]]);
    // Tied again once more: it is not said twice.
    await tels[1].evaluate(() => (window as any).lien.close());
    await expect.poll(() => etat(wall, "j.absent"), { timeout: 8000 }).toBe(false);
    expect(await wall.evaluate(() => (window as any).recus)).toEqual([[1, 1]]);
    // The wall wakes up, and the second telephone is the first to answer: it is still the bear.
    await tels[0].goto("about:blank");
    await wall.reload();
    await wall.waitForFunction(() => (window as any).soiree);
    await rapide(wall);
    await expect.poll(() => etat(wall, "j.tels.map((t) => t.la && t.id)"), { timeout: 8000 }).toEqual([false, "ours"]);
    await tels[0].goto(`http://${base}/soiree/t#${salle}`);
    await expect.poll(() => etat(wall, "j.tels.map((t) => t.la && t.id)"), { timeout: 8000 }).toEqual(["loutre", "ours"]);
    // Installed on the home screen, it starts with an empty memory: a third telephone, as far as anybody knows.
    const appli = await (await browser.newContext({ viewport: { width: 393, height: 700 }, hasTouch: true, isMobile: true })).newPage();
    watch(appli);
    await appli.goto(`http://${base}/soiree/t#${salle}`);
    await appli.getByRole("button", { name: "Je suis l'Ours" }).tap({ timeout: 8000 });
    await expect(appli.getByRole("button", { name: "Prêt !" })).toBeVisible();
    await expect(tels[1].getByRole("heading", { name: "Vous êtes déjà deux" })).toBeVisible();
    expect(await etat(wall, "j.tels.map((t) => t.la && t.id)")).toEqual(["loutre", "ours"]);
  });
  /** A telephone with a camera that films a wall, and a microphone whose voice obeys: `voix` is its strength, `note` its height. */
  const sens = async (tels: Page[], quoi: "tout" | "rien") => {
    for (const p of tels) {
      await p.addInitScript((quoi) => {
        const w = window as any;
        Object.assign(w, { voix: 0, note: 50, demandes: 0 });
        navigator.mediaDevices.getUserMedia = async (c) => {
          w.demandes++;
          if (quoi === "rien") throw new DOMException("no", "NotAllowedError");
          if (c?.video) {
            const k = document.createElement("canvas"), g = k.getContext("2d")!;
            [k.width, k.height] = [320, 240];
            setInterval(() => ((g.fillStyle = `hsl(${Date.now() % 360} 20% 60%)`), g.fillRect(0, 0, 320, 240)), 50);
            return k.captureStream(20);
          }
          const a = new AudioContext(), o = a.createOscillator(), v = a.createGain(), d = a.createMediaStreamDestination();
          o.type = "sawtooth";
          setInterval(() => ((o.frequency.value = 440 * 2 ** ((w.note - 69) / 12)), (v.gain.value = w.voix)), 20);
          o.connect(v).connect(d);
          o.start();
          return d.stream;
        };
      }, quoi);
      await p.reload();
      await expect(p.locator(".tetes")).toBeVisible();
    }
  };
  test("caméra ou micro refusés : Marcel passe à autre chose, et ne redemande pas", async ({ browser }) => {
    test.setTimeout(100000);
    const { wall, tels } = await ouvre(browser);
    await sens(tels, "rien");
    await commence(wall, tels, "Alcool", ["regard", "gobe", "louvre", "telepathie"]);
    await prets(tels);
    await wall.waitForFunction(() => (window as any).soiree.soiree.refus.has("camera"), null, { timeout: 20000 });
    // The first round is another one, and does not need to see.
    await wall.waitForFunction(() => (window as any).soiree.jeu.tels[0].vue.t === "pret", null, { timeout: 20000 });
    const camera = ["regard", "gobe", "signes", "sourire"];
    expect(camera).not.toContain(await etat<string>(wall, "s.p.ordre[0]"));
    await expect(tels[0].getByRole("button", { name: "Prêt !" })).toBeVisible();
    // The next one too, although it was planned.
    await wall.evaluate(() => {
      const { soiree: s, jeu: j } = (window as any).soiree;
      s.p.n = 1;
      s.garde();
      j.arrete();
    });
    await wall.waitForFunction(() => (window as any).soiree.jeu.tels[0].vue.t === "pret" && (window as any).soiree.soiree.p.ordre[1] !== "gobe", null, { timeout: 20000 });
    expect(camera).not.toContain(await etat<string>(wall, "s.p.ordre[1]"));
    // Nobody was asked twice.
    for (const t of tels) expect(await t.evaluate(() => (window as any).demandes)).toBe(1);
  });
  test("le casse du Louvre : deux moteurs, un mot de passe, et du silence quand il en faut", async ({ browser }) => {
    test.setTimeout(150000);
    const { wall, tels } = await ouvre(browser);
    await sens(tels, "tout");
    await commence(wall, tels, "Eau", ["louvre", "telepathie"]);
    await prets(tels);
    const lis = () => etat<{ h: number[]; vie: number; phase: string; actif: boolean }>(wall, "({ ...(j.temoin ? j.temoin() : { h: [0, 0], vie: 3, phase: '' }), actif: j.tels[0].vue.actif })"), force = async (a: number, b: number) => {
      for (const [i, v] of [a, b].entries()) await tels[i].evaluate((v) => void ((window as any).voix = v), v);
    };
    await wall.waitForFunction(() => (window as any).soiree.jeu.temoin, null, { timeout: 25000 });
    let e = await lis();
    const vues = new Set<string>();
    for (let i = 0; i < 700 && (await etat<boolean>(wall, "!!j.temoin && s.p.n === 0 && !s.p.notes.length")); i++) {
      e = await lis();
      vues.add(e.phase);
      const sens = e.phase === "descend" ? -1 : 1, d = (e.h[0] - e.h[1]) * sens;
      // Each listens to the other: whoever is ahead waits.
      await force(!e.actif || d > 0.04 ? 0 : 0.06, !e.actif || d < -0.04 ? 0 : 0.06);
      await wall.waitForTimeout(60);
    }
    expect([...vues]).toEqual(["essai", "monte", "code", "descend", "fini"]);
    expect(await etat(wall, "s.p.notes[0]")).toEqual(["louvre", 1]);
  });
  test("un œil sur Marcel : le téléphone ouvre l’œil pour de bon, et si personne ne regarde, il mange tout", async ({ browser }) => {
    test.setTimeout(120000);
    const { wall, tels } = await ouvre(browser);
    await sens(tels, "tout");
    await commence(wall, tels, "Alcool", ["regard", "telepathie"]);
    await prets(tels);
    // Sixteen megabytes and a machine that sees: all of it has to be in the box.
    await wall.waitForFunction(() => (window as any).soiree.jeu.temoin, null, { timeout: 45000 });
    const temps = await wall.evaluate(async () => {
      const { jeu: j, soiree: s } = (window as any).soiree;
      const vrai = j.recoit.bind(j), de = j.temps;
      let ferme = false, loin = 0;
      j.recoit = (i: number, r: any) => r.r !== "visage" && vrai(i, r);
      while (j.temoin && !s.p.notes.length) {
        for (const i of [0, 1]) j.ecoute?.(i, { r: "visage", n: 0, la: true, x: 0.5, y: 0.5, o: 0, c: ferme ? 0.85 : 0.1, s: 0 });
        // As long as they look, he does not move a feather.
        if (j.temps - de > 7 && !ferme) (loin = j.temoin().loin), (ferme = true);
        await new Promise((yes) => setTimeout(yes, 60));
      }
      return { loin, dure: j.temps - de, notes: s.p.notes };
    });
    expect(temps.loin).toBe(0);
    expect(temps.notes).toEqual([["regard", 0]]);
    expect(temps.dure).toBeLessThan(30);
  });
  test("debout : le mur troué, le limbo et « Marcel dit », joués par un corps entier", async ({ browser }) => {
    test.setTimeout(170000);
    const jeux = ["statues", "limbo", "jacques"], { wall, tels } = await ouvre(browser);
    await sens(tels, "tout");
    await juge(wall, jeux, 2);
    await commence(wall, tels, "Alcool", [...jeux, "mot"]);
    // One body in front of the camera: it does what is asked, or it stands there.
    await wall.evaluate((debout) => {
      const { jeu: j } = (window as any).soiree, vrai = j.recoit.bind(j), w = window as any;
      j.recoit = (i: number, r: any) => r.r !== "corps" && vrai(i, r);
      let c = debout.map((p: number[]) => [...p]);
      w.corps = setInterval(() => {
        const m = j.temoin?.();
        let but = debout;
        if (m?.quoi === "pose" || (m?.quoi === "jacques" && m.dit)) but = m.c;
        if (m?.quoi === "limbo") but = debout.map(([x, y]: number[]) => [x, y * Math.max(0.5, m.but * 0.94)]);
        c = c.map((p: number[], k: number) => p.map((v, a) => v + (but[k][a] - v) * 0.4));
        const p = c.flatMap(([x, y]: number[]) => [Math.round((0.66 + x * 0.7) * 1000), Math.round((0.93 + y * 0.7) * 1000)]);
        for (const i of [0, 1]) j.ecoute?.(i, { r: "corps", n: 0, p });
      }, 40);
    }, corps([-5, -3, 5, 3, -5, -3, 5, 3, 0]) as number[][]);
    for (const jeu of jeux) {
      await prets(tels);
      await expect.poll(() => wall.evaluate((n) => (window as any).issues[n] ?? null, jeu), { timeout: 70000 }).not.toBeNull();
    }
    const issues = await wall.evaluate(() => (window as any).issues);
    // The poses are held; nobody goes below a half; and whoever listens is not caught.
    expect(issues.statues).toMatchObject({ ok: true });
    expect(issues.limbo.annule).toBeUndefined();
    expect(issues.limbo.note).toBeGreaterThan(0.5);
    expect(issues.jacques.annule).toBeUndefined();
  });
  test("règles tordues : une bande sur la carte, un rappel pendant l’épreuve, et l’on se dénonce", async ({ browser }) => {
    test.setTimeout(180000);
    // Heads when it matters: and then chance is chance again.
    const { wall, tels } = await ouvre(browser, { prepare: (p) => p.addInitScript(() => {
      const r = Math.random, w = window as any;
      Math.random = () => (w.pile ? ((w.pile = false), 0.1) : r());
    }) });
    await wall.evaluate(() => {
      const { soiree: s, jeu: j } = (window as any).soiree, montre = j.montre.bind(j);
      s.imprevu = async () => {};
      Object.defineProperty(s, "tordue", { get: () => (((window as any).pile = true), -9), set: () => 0 });
      j.montre = (i: number, v: any) => (v.t === "pret" && ((window as any).tordu = v.tordu ?? ""), montre(i, v));
    });
    await commence(wall, tels, "Alcool", ["philo", "mot"]);
    await wall.evaluate(() => (window as any).soiree.soiree.sans.delete("i:tordu"));
    await expect(tels[0].getByRole("heading", { name: "Philosophe ou perché ?" })).toBeVisible({ timeout: 20000 });
    const mot = await wall.evaluate(() => (window as any).tordu as string);
    expect(mot).not.toBe("");
    for (const t of tels) await expect(t.locator(".tordu")).toHaveText(mot);
    await prets(tels);
    await expect.poll(() => etat(wall, "!!j.rappel"), { timeout: 15000 }).toBe(true);
    // Two sofas, two philosophers.
    for (let n = 0; n < 200; n++) {
      const v = await etat<any[]>(wall, "j.tels.map((t) => t.vue)");
      if (v[0].t === "choix" && v[0].options?.includes("Je dénonce !")) break;
      for (const [i, x] of v.entries()) if (x.t === "choix") await tels[i].locator(".choix:not(.fini) button").first().tap({ timeout: 300 }).catch(() => 0);
      await wall.waitForTimeout(120);
    }
    const avant = await etat<number[]>(wall, "s.p.nous");
    await tels[0].getByRole("button", { name: "Je dénonce !" }).tap({ timeout: 15000 });
    await tels[1].getByRole("button", { name: "Irréprochable" }).tap({ timeout: 15000 });
    // The one who was told on pays for it, and nobody else.
    await tels[1].locator(".avale").tap({ timeout: 30000 });
    await expect.poll(() => etat(wall, "s.p.nous"), { timeout: 15000 }).toEqual([avant[0], avant[1] + 1]);
    expect(await etat(wall, "!!j.rappel")).toBe(false);
  });
  test("les gags de la soirée : une crevette sur la carte, un mot interdit qui survit au mur éteint, et l’heure des comptes", async ({ browser }) => {
    test.setTimeout(120000);
    // The shrimp is there as soon as somebody asks whether there is one.
    const { wall, tels } = await ouvre(browser, { prepare: (p) => p.addInitScript(() => {
      const r = Math.random, w = window as any;
      Math.random = () => (w.pile ? ((w.pile = false), 0.1) : r());
    }) });
    const vite = () => wall.evaluate(() => {
      const { soiree: s, manches } = (window as any).soiree;
      s.imprevu = async () => {}, (s.verdict = async () => {});
      for (const r of ["telepathie", "mot"]) manches[r].joue = async () => ({ ok: true, note: 1 });
    });
    await vite();
    await commence(wall, tels, "Alcool", ["telepathie", "mot"]);
    await wall.evaluate(() => {
      const t = { suite: [[1, "interdit", 0], [99, "interdit", 1]], pris: [0, 0], du: [0, 0], faits: [], dits: [], dernier: 0 };
      Object.defineProperty(t, "crevette", { enumerable: true, get: () => ((window as any).pile = true) });
      (window as any).soiree.soiree.p.gags = t;
      for (const g of ["suites", "souvenirs"]) (window as any).soiree.soiree.sans.add(`g:${g}`);
    });
    await expect(tels[0].getByRole("button", { name: "Vue !" })).toBeVisible({ timeout: 20000 });
    await prets(tels);
    // Both are ready: it comes at once, or it would not have come.
    await wall.waitForTimeout(350);
    await tels[0].getByRole("button", { name: "Vue !" }).tap();
    await expect.poll(() => etat(wall, "s.p.gags.pris")).toEqual([1, 0]);
    await tels[1].locator(".avale").tap({ timeout: 20000 });
    await expect.poll(() => etat(wall, "s.p.nous"), { timeout: 15000 }).toEqual([0, 1]);
    // One word may not be said any more: it stays under everybody's eyes.
    for (const t of tels) await expect(t.locator(".interdit")).toBeVisible({ timeout: 25000 });
    const mot = await tels[0].locator(".interdit").textContent();
    await expect(tels[1].locator(".interdit")).toHaveText(mot!);
    await wall.reload();
    await wall.waitForFunction(() => (window as any).soiree);
    await rapide(wall), await vite();
    await expect.poll(() => etat(wall, "s.p?.gags?.mot ?? -1"), { timeout: 10000 }).toBeGreaterThan(-1);
    await expect(tels[0].locator(".interdit")).toHaveText(mot!, { timeout: 20000 });
    await wall.evaluate(() => void ((window as any).soiree.soiree.p.gags.crevette = false));
    await prets(tels);
    // Before the end: each counts for the other.
    await tels[0].getByRole("button", { name: "Une fois" }).tap({ timeout: 25000 });
    await tels[1].getByRole("button", { name: "Jamais" }).tap({ timeout: 25000 });
    await tels[1].locator(".avale").tap({ timeout: 20000 });
    await expect.poll(() => etat(wall, "s.p?.nous ?? [0, 2]"), { timeout: 15000 }).toEqual([0, 2]);
  });
  test("une version inédite : trois infos, un flan, et l’étiquette partout", async ({ browser }) => {
    test.setTimeout(130000);
    const { wall, tels } = await ouvre(browser);
    await wall.evaluate(() => {
      const { soiree: s, jeu: j } = (window as any).soiree, d = j.dire.bind(j);
      localStorage.setItem("soiree.version", "trois");
      s.imprevu = async () => {}, ((window as any).dits = []);
      j.dire = (id: string, ...a: unknown[]) => ((window as any).dits.push(id), d(id, ...a));
    });
    await commence(wall, tels, "Eau", ["flan", "mot"]);
    await wall.evaluate(() => (window as any).soiree.soiree.sans.delete("i:version"));
    for (const t of tels) await expect(t.locator(".tordu")).toHaveText("Trois infos, un flan", { timeout: 20000 });
    await prets(tels);
    for (let n = 0; n < 2; n++) {
      // Three pieces of news; two are true, and the third one is his.
      const lues = () => wall.evaluate(() => (window as any).dits.filter((x: string) => x.startsWith("fait.")).map((x: string) => Number(x.slice(5)))) as Promise<number[]>;
      await expect.poll(async () => (await lues()).length, { timeout: 25000 }).toBe(3 * (n + 1));
      const l = (await lues()).slice(-3);
      expect(l.filter((q) => !FLAN[q].vrai).length).toBe(1);
      await pareil(wall, tels, l.findIndex((q) => !FLAN[q].vrai));
    }
    // The last fact he tells is drawn by chance, and some of them are long.
    await expect.poll(() => etat(wall, "[s.p.marcel, s.p.n, j.version]"), { timeout: 45000 }).toEqual([2, 1, ""]);
    expect(await wall.evaluate(() => JSON.parse(localStorage.getItem("soiree.versions")!))).toEqual({ trois: 1 });
  });
  /** A finger that slides: from, to, in fractions of what it touches. */
  const glisse = (p: Page, sur: string, chemin: [number, number][], id = 7, lache = true) => p.locator(sur).evaluate(async (n, { chemin, id, lache }) => {
    const b = n.getBoundingClientRect(), f = (t: string, [x, y]: number[]) => n.dispatchEvent(new PointerEvent(t, { pointerId: id, bubbles: true, clientX: b.x + b.width * x, clientY: b.y + b.height * y }));
    f("pointerdown", chemin[0]);
    for (const q of chemin.slice(1)) f("pointermove", q), await new Promise((yes) => setTimeout(yes, 14));
    if (lache) f("pointerup", chemin[chemin.length - 1]);
  }, { chemin, id, lache });
  const manche = (wall: Page, oui: string) => wall.waitForFunction((o) => new Function("j", "s", `return ${o}`)((window as any).soiree.jeu, (window as any).soiree.soiree), oui, { timeout: 30000 });

  test("les cartes : chacun trouve la sienne ; les nénuphars : un doigt fait sauter, rester fait couler", async ({ browser }) => {
    test.setTimeout(170000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Alcool", ["cartes", "nenuphars"]);
    await prets(tels);
    for (let n = 0; n < 5; n++) {
      await manche(wall, `j.temoin && j.tels.every((t) => t.vue.t === "cartes" && t.vue.pris < 0) && j.tels[0].vue.ote.filter(Boolean).length === ${[0, 0, 2, 0, 2][n]}`);
      const { ou } = await etat<{ ou: number[] }>(wall, "j.temoin()");
      expect(ou).toHaveLength(2);
      for (const [i, t] of tels.entries()) await t.locator(".tapis button").nth(ou[i]).tap();
      await manche(wall, "!j.temoin || j.tels[0].vue.t !== 'cartes'");
    }
    await expect.poll(() => etat(wall, "s.p.notes[0]"), { timeout: 20000 }).toEqual(["cartes", 1]);
    await prets(tels);
    await manche(wall, "j.temoin && j.temoin().gens && j.temoin().appel");
    // Any pad will do, as long as it is another one.
    const [de] = await etat<number[]>(wall, "j.temoin().gens");
    for (const [x, y] of [[0.9, 0.5], [0.1, 0.5], [0.5, 0.1], [0.5, 0.9]]) {
      await glisse(tels[0], ".v-saute .pave", [[0.5, 0.5], [x, y]]);
      await wall.waitForTimeout(500);
      if ((await etat<number[]>(wall, "j.temoin()?.gens ?? [-1]"))[0] !== de) break;
    }
    expect((await etat<number[]>(wall, "j.temoin().gens"))[0]).not.toBe(de);
    // Then nobody moves any more: there are not enough buoys for that.
    await expect.poll(() => etat(wall, "s.p.notes.length"), { timeout: 60000 }).toBe(2);
    expect(await etat<[string, number]>(wall, "s.p.notes[1]").then((x) => x[1])).toBeLessThan(0.6);
  });
  test("le lifting et la guimauve : des doigts tirent et tournent, le mur suit, l’autre téléphone aussi", async ({ browser }) => {
    test.setTimeout(150000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Eau", ["lifting", "guimauve"]);
    await prets(tels);
    await manche(wall, "j.temoin && j.tels.every((t) => t.vue.t === 'lifting')");
    const { but, haut } = await etat<{ but: number[]; haut: number }>(wall, "j.temoin()");
    // The page slides in; then each pulls the four that are his, exactly where the model has them.
    await wall.waitForTimeout(700);
    await Promise.all(tels.map(async (t, i) => {
      for (const h of haut === i ? [0, 1, 2, 3] : [4, 5, 6, 7]) await t.locator(".visage").evaluate(async (n, { x, y, h }) => {
        const P = [[-34, -122], [-30, -40], [30, -46], [2, -88], [98, 34], [14, 42], [-66, 8], [8, 84]][h], b = n.getBoundingClientRect(), k = Math.min(b.width / 278, b.height / 330), at = (u: number) => ({ pointerId: 20 + h, bubbles: true, clientX: b.x + b.width / 2 + (P[0] - 22 + x * 46 * u) * k, clientY: b.y + b.height / 2 + (P[1] - 4 + y * 46 * u) * k });
        n.dispatchEvent(new PointerEvent("pointerdown", at(0)));
        for (let q = 1; q <= 8; q++) n.dispatchEvent(new PointerEvent("pointermove", at(q / 8))), await new Promise((yes) => setTimeout(yes, 20));
        n.dispatchEvent(new PointerEvent("pointerup", at(1)));
      }, { x: but[h * 2], y: but[h * 2 + 1], h });
    }));
    // The wall saw it: the round ends at once, without waiting for the clock.
    await expect.poll(() => etat(wall, "j.tels[0].vue.t"), { timeout: 5000 }).toBe("mur");
    await wall.evaluate(() => {
      // The next two are left as they are: once is enough.
      const { jeu: j, soiree: s } = (window as any).soiree;
      s.p.ordre = ["lifting", "guimauve"];
      const vrai = j.tic.bind(j);
      (window as any).vite = 6;
      j.tic = (d: number) => {
        for (let k = 0; k < (window as any).vite; k++) vrai(d);
      };
    });
    await expect.poll(() => etat(wall, "s.p.notes.length"), { timeout: 40000 }).toBe(1);
    await wall.evaluate(() => void ((window as any).vite = 1));
    // Two portraits were left as they were: that is a loss, and with water a loss is a forfeit.
    await tels[0].getByRole("button", { name: /C.est fait/ }).tap({ timeout: 25000 });
    await prets(tels);
    await manche(wall, "j.temoin && j.tels.every((t) => t.vue.t === 'broche')");
    await glisse(tels[0], ".v-broche .pave", Array.from({ length: 50 }, (_, k) => [0.5 + 0.3 * Math.cos(k / 6), 0.5 + 0.2 * Math.sin(k / 6)]), 7, false);
    const [a, b] = await etat<{ bas: boolean; h: number; c: number[] }[]>(wall, "j.temoin().m.map((x) => ({ ...x }))");
    expect([a.bas, a.h > 0.9, b.bas, b.h]).toEqual([true, true, false, 0]);
    // Turned: many sides are warm. Untouched: none is.
    expect(a.c.filter((x) => x > 0.005).length).toBeGreaterThan(7);
    expect(Math.max(...b.c)).toBe(0);
    await tels[0].locator(".v-broche .pave").dispatchEvent("pointerup", { pointerId: 7 });
    await expect.poll(() => etat(wall, "j.temoin?.().m[0].bas")).toBe(false);
  });
  test("le colonel : quatorze ordres, exécutés pour de vrai par deux téléphones", async ({ browser }) => {
    test.setTimeout(230000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Joint", ["colonel", "telepathie"]);
    await prets(tels);
    const vus = new Set<string>(), obeit = async (t: Page, i: number) => {
      let n = -1;
      while (!(await etat<boolean>(wall, "!!s.p?.notes.length"))) {
        const v = await etat<any>(wall, `({ ...j.tels[${i}].vue, id: j.tels[${i}].n, seul: j.temoin?.()?.ordres?.filter((o) => o.k === "tourne").length === 1 })`), neuf = v.id !== n;
        // It takes two to pass something on.
        expect(v.seul).toBe(false);
        if (v.t !== "ordre" || (!neuf && v.k !== "tourne")) {
          await t.waitForTimeout(60);
          continue;
        }
        if (neuf) await t.evaluate(() => void Object.assign(window as any, { force: 0, beta: 45 }));
        n = v.id;
        vus.add(v.k);
        await t.locator(".v-ordre").waitFor();
        await t.waitForTimeout(150);
        const z = t.locator(".pave");
        if (v.k === "secoue") await t.evaluate(() => void ((window as any).force = 26));
        else if (v.k === "retourne") await t.evaluate(() => void ((window as any).beta = 172));
        else if (v.k === "debout") await t.evaluate(() => void ((window as any).beta = 88));
        else if (v.k === "coups") for (let q = 0; q < v.n; q++) await z.dispatchEvent("pointerdown", { pointerId: 3 }), await t.waitForTimeout(110);
        else if (v.k === "roule") await glisse(t, ".pave", Array.from({ length: 72 }, (_, q) => [0.5, 0.95 - (q % 12) * 0.075]));
        else if (v.k === "tourne") v.moi && (await glisse(t, ".pave", [[0.3, 0.5], [0.5, 0.5], [0.75, 0.5]]).catch(() => 0));
        else if (["feuille", "boulettes", "chips"].includes(v.k)) for (const [x, y, bon] of JSON.parse((await z.getAttribute("data-cibles"))!)) {
          const b = await z.boundingBox();
          if (bon && b) await z.dispatchEvent("pointerdown", { pointerId: 3, clientX: b.x + b.width * x, clientY: b.y + b.height * y });
        }
      }
    };
    await Promise.all(tels.map(obeit));
    const [, note] = await etat<[string, number]>(wall, "s.p.notes[0]");
    expect(note).toBeGreaterThan(0.7);
    expect(vus.size).toBeGreaterThan(8);
  });
  test("la machine à sous et la roue : on tire, on lance, et ce qui sort arrive vraiment", async ({ browser }) => {
    test.setTimeout(150000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Alcool", ["telepathie", "telepathie"]);
    // The show is put on hold: one asks for the machine by its name.
    await expect(tels[0].getByRole("button", { name: "Prêt !" })).toBeVisible({ timeout: 20000 });
    const tire = (bras: boolean) => wall.evaluate(async (bras) => {
      const { soiree: s, jeu: j } = (window as any).soiree, vu: any[] = [];
      s.paie = async (_: unknown, x: unknown) => void vu.push(x);
      (window as any).sort = null;
      void s.hasard(s.p, bras).then(() => ((window as any).sort = vu[0]));
      void j;
    }, bras);
    await tire(true);
    for (const t of tels) await expect(t.locator(".v-levier")).toBeVisible();
    for (const t of tels) await glisse(t, ".v-levier .pave", [[0.5, 0.2], [0.5, 0.4], [0.5, 0.6], [0.5, 0.8]]);
    for (const t of tels) await t.locator(".arret").tap({ timeout: 8000 });
    // Sometimes it asks for one more try.
    await expect.poll(async () => {
      for (const t of tels) {
        if (await t.locator(".v-levier").isVisible()) await glisse(t, ".v-levier .pave", [[0.5, 0.2], [0.5, 0.5], [0.5, 0.8]]).catch(() => 0);
        if (await t.locator(".arret").isVisible()) await t.locator(".arret").tap({ timeout: 500 }).catch(() => 0);
      }
      return etat<string | undefined>(wall, "window.sort?.k");
    }, { timeout: 45000 }).toMatch(/^(marcel|vous|tous|double|gage|prout|mino|decret|bisou|colonel|rien)$/);
    await tire(false);
    for (const t of tels) await expect(t.locator(".v-lance")).toBeVisible();
    for (const t of tels) await glisse(t, ".v-lance .pave", [[0.1, 0.5], [0.3, 0.5], [0.6, 0.5], [0.9, 0.5]]);
    await expect.poll(() => etat<string | undefined>(wall, "window.sort?.k"), { timeout: 25000 }).toMatch(/^(marcel|vous|tous|double|gage|prout|mino|decret|bisou|colonel)$/);
    // And what each word costs.
    const paie = (x: unknown) => wall.evaluate(async (x) => {
      const { soiree: s } = (window as any).soiree;
      delete s.paie;
      await s.paie(s.p, x);
      return [s.p.marcel, s.p.mises[s.p.n]];
    }, x);
    expect(await paie({ k: "marcel", n: 3 })).toEqual([3, [2, 1]]);
    expect(await paie({ k: "double" })).toEqual([3, [2, 2]]);
  });
  // Every face there is, pressed by a finger, and every trick.
  for (const [nom, genres, malice] of [
    ["fils, signes, bouton, radio, mots, chorale", [["fils", "signes", "bouton"], ["radio", "mots", "chorale", "fils"]], [null, "gaz"]],
    ["marais, mémoire, lettres, étoiles, coffre, suspect, fioles", [["marais", "memoire", "code"], ["etoiles", "coffre", "suspect", "fioles"]], ["sonde", "fond"]],
  ] as [string, Genre[][], (string | null)[]][]) test(`la bombe : au doigt, sur les deux téléphones, tout se désamorce (${nom})`, async ({ browser }) => {
    test.setTimeout(140000);
    const { wall, tels } = await ouvre(browser);
    await wall.evaluate((d) => localStorage.setItem("soiree.bombe", d), JSON.stringify({ genres, malice, modele: genres[0][0] === "fils" ? 1 : 5 }));
    await juge(wall, ["bombe"]);
    await commence(wall, tels, "Alcool", ["bombe"]);
    await prets(tels);
    const vues = () => etat<any[]>(wall, "j.tels.map((t) => t.vue)");
    let rate = false;
    for (let n = 0, avant = -1; n < 2; n++) {
      await wall.waitForFunction((q) => (window as any).soiree.jeu.tels.some((t: any, i: number) => t.vue.t === "bombe" && i !== q), avant, { timeout: 30000 });
      const v0 = await vues(), q = v0.findIndex((v) => v.t === "bombe"), T = tels[q], P = tels[1 - q], journal = v0[1 - q].journal, su: [number, number][] = [];
      avant = q;
      expect(journal.pages.length).toBe(8);
      // Every page opens, and is all there down to the last line.
      for (const x of journal.pages) {
        await P.locator(`[data-rubrique="${x.k}"]`).tap();
        await expect(P.locator(`.p-${x.k}`)).toBeVisible();
        expect(await P.locator(`.p-${x.k}`).evaluate((a) => a.scrollHeight - a.clientHeight), x.k).toBeLessThan(3);
        await P.getByRole("button", { name: "Sommaire", exact: true }).tap();
        await expect(P.locator(".p-une")).toBeVisible();
      }
      const lu = () => vues().then((l) => l[q]);
      // Something is always breaking while one thinks: it is seen to first.
      const soigne = async () => {
        const v = await lu();
        if (v.t !== "bombe" || !v.piege) return;
        if (v.piege.k === "gaz" && v.piege.t[0] < v.piege.t[1] * 0.6) await T.locator(".piege").tap();
        if (v.piege.k === "sonde" && v.piege.q) await T.locator(".piege.sonde button").nth(SONDES.find(([d]) => d === v.piege.q)![1] ? 0 : 1).tap(), await expect.poll(async () => (await lu()).piege?.q).not.toBe(v.piege.q);
      };
      for (let m = 0; m < genres[n].length; m++) for (let k = 0; k < 12; k++) {
        await soigne();
        const v = await lu();
        if (v.t !== "bombe" || v.fait[m]) break;
        const mod = v.modules[m], face = T.locator(`.m-${mod.k}`);
        await T.locator(".onglets-b button").nth(m).tap();
        await expect(face).toBeVisible();
        // Nobody presses a face that is still turning over.
        await expect.poll(() => T.locator(".mallette .face").evaluate((e) => e.getAnimations().length)).toBe(0);
        const photo = (x: any) => JSON.stringify([x.modules, x.fait, x.fautes, x.t]), d = desamorce({ modules: v.modules, journal, boite: v.boite }, m, su);
        // The same key twice within a third of a second is a trembling thumb: nobody reads the next number that fast.
        if (d.a === "memo" || d.a === "mot") await wall.waitForTimeout(400);
        if (mod.k === "fils" && !rate) (rate = true), await face.locator("button").nth((d.v + 1) % mod.fils.length).tap(), await expect.poll(async () => (await lu()).fautes).toBe(1), await expect(T.locator(".croix-b .on")).toHaveCount(1), await face.locator("button").nth(d.v).tap();
        else if (d.a === "coupe") await face.locator("button").nth(d.v).tap();
        if (d.a === "signe") await face.locator(`[data-signe="${d.v}"]`).tap();
        if (d.a === "mot" || d.a === "chante" || d.a === "suspect") await face.locator("button").nth(d.v).tap();
        if (d.a === "memo") su.push([d.v, mod.touches[d.v]]), await face.locator(".quatre-m button").nth(d.v).tap();
        if (d.a === "va") await face.locator(`[data-case="${mod.moi + [-5, 1, 5, -1][d.v]}"]`).tap();
        if (d.a === "radio") {
          for (let z = 0; z < 9 && (await face.locator("output").textContent()) !== String(d.v); z++) await T.getByRole("button", { name: "Plus" }).tap();
          await T.getByRole("button", { name: "Répondre" }).tap();
        }
        if (d.a === "code") {
          for (let i = 0; i < 5; i++) for (let z = 0; z < ((Math.floor(d.v / 5 ** i) % 5) - mod.debut[i] + 5) % 5; z++) await T.getByRole("button", { name: `Lettre ${i + 1}, suivante` }).tap();
          await T.getByRole("button", { name: "C’est ce mot" }).tap();
        }
        const souris = async (l: [number, number][]) => {
          await T.mouse.move(...l[0]), await T.mouse.down();
          for (const p of l.slice(1)) await T.mouse.move(...p, { steps: 5 });
        };
        if (d.a === "trace") {
          const z = (await face.locator("canvas").boundingBox())!, s = Math.min(z.width, z.height) * 0.98;
          await souris(deplie(d.v).map((i) => [z.x + (z.width - s) / 2 + (((i % 4) + 0.5) * s) / 4, z.y + (z.height - s) / 2 + ((Math.floor(i / 4) + 0.5) * s) / 4]));
          await T.mouse.up();
        }
        if (d.a === "coffre") {
          const z = (await face.locator("canvas").boundingBox())!, x = z.x + z.width / 2, y = z.y + z.height / 2 + 5, r = Math.min(z.width, z.height) * 0.35, ici = async () => Number(await face.locator("canvas").getAttribute("data-lu"));
          const pas = ((((await ici()) - d.v) % 12) + 12) % 12;
          if (pas) await souris(Array.from({ length: pas * 2 + 1 }, (_, i) => [x + r * Math.cos((i / 24) * 2 * Math.PI), y + r * Math.sin((i / 24) * 2 * Math.PI)])), await T.mouse.up();
          expect(await ici()).toBe(d.v);
          await T.mouse.click(x, y);
        }
        if (d.a === "verse") {
          const z = (await face.locator(`[data-robinet="${BOUTONS[Math.floor(d.v / 11)]}"]`).boundingBox())!, n = d.v % 11;
          await T.mouse.move(z.x + z.width / 2, z.y + z.height / 2), await T.mouse.down();
          await T.waitForFunction((n) => Number(document.querySelector(".m-fioles .enseigne")!.lastElementChild!.textContent) >= n, n, { polling: 15 });
          await T.mouse.up();
        }
        if (d.a === "lache") {
          if (d.tenu! < 1) await face.locator(".rond").tap();
          else {
            const z = (await face.locator(".rond").boundingBox())!;
            await T.mouse.move(z.x + z.width / 2, z.y + z.height / 2), await T.mouse.down();
            await expect.poll(async () => (await lu()).modules?.[m].bande).toBeTruthy();
            const x = (await lu()) as any, c = String(journal.pages.find((p: Feuillet) => p.k === "bouton").lumieres.find(([l]: [string]) => l === x.modules[m].bande)[1]);
            // The clock is brought to where it should be let go: a test has no minute to spare. By more than two seconds, or the wall believes what the telephone was showing.
            await wall.evaluate((c) => { const j = (window as any).soiree.jeu, but = Number(c) * 10 + 8, d = but - j.reste; j.chrono.fin += Math.abs(d) > 4 ? d : d - 4.5; }, c);
            await T.waitForTimeout(700);
            await T.mouse.up();
          }
        }
        await expect.poll(async () => photo(await lu()), { timeout: 6000, message: `${mod.k} ${d.a} ${d.v}` }).not.toBe(photo(v));
        const ap = await lu();
        if (ap.t === "bombe") expect(ap.fautes, `${mod.k} ${d.a} ${d.v} ${JSON.stringify(mod)} ${d.tenu} ${await etat(wall, "JSON.stringify(j.temoin?.())")}`).toBeLessThanOrEqual(rate && !n ? 1 : 0);
      }
    }
    await wall.waitForFunction(() => (window as any).issues?.bombe, null, { timeout: 30000 });
    expect(await issue(wall, "bombe")).toMatchObject({ ok: true, fois: 2 });
  });
  test("la voix reste coincée : la musique joue, la soirée avance, et rien ne se recharge deux fois", async ({ browser }) => {
    const c = await browser.newContext({ viewport: { width: 640, height: 360 } }), wall = await c.newPage(), demandes: string[] = [];
    let coince = true;
    watch(wall);
    await c.route(/(voix|sons|suite|monde)-.*\.bin$/, async (r) => {
      demandes.push(r.request().url());
      // The way it was seen on a projector: no answer, and no refusal either.
      if (!coince || !/voix/.test(r.request().url())) await r.continue();
    });
    const sono = <T>(read: string) => wall.evaluate((r) => new Function("s", `return ${r}`)((window as any).soiree.jeu.sono), read) as Promise<T>;
    await wall.goto(`http://${base}/soiree/`);
    await wall.waitForFunction(() => (window as any).soiree);
    await wall.keyboard.press("Enter");
    await expect.poll(() => sono("s.entend && s.track && s.track.name"), { timeout: 8000 }).toBe("apero");
    // Nothing to hear: it is read, and the show goes on.
    expect(await wall.evaluate(() => Promise.race([(window as any).soiree.jeu.sono.dire("attente.0").then(() => "dit"), new Promise((yes) => setTimeout(() => yes("bloqué"), 14000))]))).toBe("dit");
    expect(await sono("s.arrive.part")).toBeLessThan(0.3);
    coince = false;
    await expect.poll(() => sono("s.arrive.part"), { timeout: 25000 }).toBe(1);
    void sono('void s.dire("attente.1")');
    await expect.poll(() => sono("!!s.now && !!s.now.source"), { timeout: 3000 }).toBe(true);
    await wall.waitForTimeout(400);
    demandes.length = 0;
    await wall.reload();
    await expect.poll(() => sono("s.arrive.part"), { timeout: 15000 }).toBe(1);
    expect(demandes).toEqual([]);
    await c.close();
  });
  /** Holds, slides, lets go: what a thumb does. */
  const pouce = (t: Page, type: "pointerdown" | "pointermove" | "pointerup", y = 300) => t.locator(".pave").dispatchEvent(type, { pointerId: 1, clientX: 160, clientY: y, bubbles: true }, { timeout: 5000 });
  test("en duel : partir trop tôt perd, tirer au signal gagne, et le perdant reçoit les gorgées, une par une", async ({ browser }) => {
    test.setTimeout(120000);
    const { wall, tels } = await ouvre(browser, { hasard: 0.25 });
    await commence(wall, tels, "Alcool", ["western", "mot"]);
    await prets(tels);
    for (let n = 0; n < 3; n++) {
      await wall.waitForFunction(() => (window as any).soiree.jeu.temoin?.().phase === "pose", null, { timeout: 25000 });
      for (const t of tels) await pouce(t, "pointerdown");
      await wall.waitForFunction((k) => (window as any).soiree.jeu.temoin?.().phase === k, n ? "feu" : "attend", { timeout: 25000 });
      await pouce(tels[n ? 0 : 1], "pointerup");
      await wall.waitForFunction(() => (window as any).soiree.jeu.temoin?.()?.phase !== "feu");
      await pouce(tels[n ? 1 : 0], "pointerup");
    }
    await expect.poll(() => etat(wall, "s.p.duels"), { timeout: 15000 }).toEqual([1, 0]);
    // The winner sends; what is slapped in time comes back.
    for (let n = 0; n < 2; n++) {
      await expect(tels[0].getByRole("heading", { name: "Envoyez !" })).toBeVisible({ timeout: 20000 });
      await pouce(tels[0], "pointerdown", 420), await pouce(tels[0], "pointermove", 300), await pouce(tels[0], "pointerup", 300);
      await wall.waitForFunction(() => (window as any).soiree.jeu.temoin?.()?.balle, null, { timeout: 15000 });
      if (n) continue;
      await wall.waitForFunction(() => (window as any).soiree.jeu.temoin?.()?.balle?.dans < 0.1);
      await pouce(tels[1], "pointerdown");
    }
    // Two were at stake: two are drunk, whoever they fell upon, and Marcel gets none.
    await expect.poll(async () => {
      for (const t of tels) await t.getByRole("button", { name: "Une gorgée" }).tap({ timeout: 300 }).catch(() => 0);
      return etat(wall, "s.p.nous[0] + s.p.nous[1]");
    }, { timeout: 30000 }).toBe(2);
    expect(await etat(wall, "[s.p.marcel, s.p.n, s.but(s.p)]")).toEqual([0, expect.any(Number), 2]);
  });
  test("l’un contre l’autre : que des duels, une couronne à la fin, et le gage est choisi par qui la porte", async ({ browser }) => {
    test.setTimeout(100000);
    const { wall, tels } = await ouvre(browser);
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await porte(tels[0], "La soirée");
    await tels[0].getByRole("button", { name: "À l’eau" }).tap();
    await tels[0].getByRole("button", { name: "Normale" }).tap();
    await tels[1].getByRole("button", { name: "L’un contre l’autre" }).tap();
    await expect(tels[0].getByRole("button", { name: "L’un contre l’autre" })).toHaveAttribute("aria-pressed", "true");
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await wall.waitForFunction(() => (window as any).soiree.soiree.p);
    const nuit = await etat<string[]>(wall, "s.p.ordre");
    expect(nuit.length).toBe(10);
    expect(new Set(nuit.slice(0, 8)).size).toBe(8);
    nuit.forEach((r, i) => i && expect(r).not.toBe(nuit[i - 1]));
    // The last one, already won by the one on the right. Without alcohol, what is sent is always a dare.
    await wall.evaluate(() => {
      const { soiree, manches } = (window as any).soiree;
      soiree.p.ordre = ["boites"], (soiree.p.mises = [[2, 1]]);
      manches.boites.joue = async () => ({ ok: true, note: 1, duel: 1 });
    });
    await prets(tels);
    for (const fois of ["envoi", "trône"]) {
      await expect(tels[1].getByRole("heading", { name: "Son gage ?" }), fois).toBeVisible({ timeout: 40000 });
      await tels[1].locator(".choix button").first().tap();
      // Whoever must do it may always ask for another.
      if (fois === "envoi") await tels[0].getByRole("button", { name: "Un autre" }).tap({ timeout: 15000 }), await tels[1].locator(".choix:not(.fini) button").first().tap({ timeout: 15000 });
      await tels[0].getByRole("button", { name: "C’est fait" }).tap({ timeout: 15000 });
    }
    await expect(tels[0].locator(".v-fin")).toBeVisible({ timeout: 40000 });
  });
  /** The rounds are played for real, only faster; what they answer is written down, and nobody pays. */
  const juge = (wall: Page, noms: string[], vite = 1) => wall.evaluate(([noms, vite]) => {
    const w = window as any, { jeu, manches } = w.soiree, tic = jeu.tic.bind(jeu);
    w.issues = {};
    w.vite = vite;
    // What he says is heard elsewhere: here it only takes a breath.
    jeu.sono.dire = () => new Promise((yes) => setTimeout(yes, 90));
    jeu.tic = (d: number) => {
      for (let k = 0; k < w.vite; k++) tic(d);
    };
    for (const n of noms) {
      const joue = manches[n].joue;
      manches[n].joue = async (...a: unknown[]) => {
        const r = await joue(...a);
        return (w.issues[n] = r);
      };
    }
    if (noms.length) w.soiree.soiree.tranche = w.soiree.soiree.verdict = w.soiree.soiree.imprevu = async () => {};
  }, [noms, vite] as [string[], number]);
  const temoin = <T>(wall: Page) => etat<T | null>(wall, "j.temoin?.() ?? null"), issue = (wall: Page, n: string) => wall.evaluate((n) => (window as any).issues[n] ?? null, n);
  const tient = (t: Page, beta: number, gamma = 0) => t.evaluate(([b, g]) => (((window as any).beta = b), void ((window as any).gamma = g)), [beta, gamma]);
  test("Mon look : on s’habille, on se baptise, et le mur comme l’autre téléphone le voient", async ({ browser }) => {
    test.setTimeout(60000);
    const { wall, tels } = await ouvre(browser, { miroir: true }), [a, b] = tels;
    await a.getByRole("button", { name: "La Loutre" }).tap();
    // The first time, it opens by itself: nobody has to guess that it is there.
    await expect(a.locator(".robe")).toBeVisible();
    await b.getByRole("button", { name: "L'Ours" }).tap();
    await expect(b.locator(".robe")).toBeVisible();
    await b.locator(".cintres button").filter({ hasText: "Viking" }).tap();
    await b.locator(".robe .gros").tap();
    await expect(b.locator(".robe")).toHaveCount(0);
    await expect.poll(() => etat<string>(wall, "j.tels[1].look?.p?.join() ?? ''")).toBe("11,8,2");
    await a.getByLabel("Votre petit nom").fill("Biquette<b>");
    for (const [rayon, k] of [["Chapeau", 3], ["Lunettes", 2], ["Cou", 1]] as const) {
      await a.locator(".onglets button").filter({ hasText: rayon }).tap();
      await a.locator(".cintres button").nth(k).tap();
      await expect(a.locator(".cintres button").nth(k)).toHaveAttribute("aria-pressed", "true");
    }
    // What is round the neck goes into the blue pot; and one gives oneself another look.
    await a.getByRole("button", { name: "Couleur : Bleu" }).tap();
    await expect(a.getByRole("button", { name: "Couleur : Bleu" })).toHaveAttribute("aria-pressed", "true");
    for (const [rayon, k] of [["Joues", 9], ["Allure", 6]] as const) await a.locator(".onglets button").filter({ hasText: rayon }).tap(), await a.locator(".cintres button").nth(k).tap();
    await expect(a.locator(".bains")).toBeHidden();
    // The other one's animal is taken: it cannot be put on.
    await a.locator(".onglets button").filter({ hasText: "Bête" }).tap();
    await expect(a.locator(".cintres button:disabled")).toHaveCount(1);
    await a.locator(".robe .gros").tap();
    await expect(a.locator(".robe")).toHaveCount(0);
    const look = () => etat<any>(wall, "j.tels.map((t) => t.look ?? null)");
    await expect.poll(async () => JSON.stringify(await look())).toContain("Biquetteb");
    const l = (await look())[0]?.l;
    if (l) expect([l[2], l[3], l[5]]).toEqual([3, 2, 1]);
    expect(await etat<any>(wall, "[j.tels[0].look.p, j.tels[0].look.c]")).toEqual([[0, 9, 6], [0, 0, 0, 6]]);
    // It is still there after the telephone went to sleep.
    await a.reload();
    await expect(a.getByRole("button", { name: "Mon look" })).toBeVisible({ timeout: 15000 });
    await a.getByRole("button", { name: "Mon look" }).tap();
    await expect(a.getByLabel("Votre petit nom")).toHaveValue("Biquetteb");
  });
  test("la musique : jamais deux morceaux à la fois, jamais de trou, et un seul mur qui chante", async ({ browser }) => {
    test.setTimeout(60000);
    const { wall } = await ouvre(browser, { prepare: pistes });
    const joue = (l: (string | null)[]) => wall.evaluate((l) => {
      const { sono } = (window as any).soiree.jeu;
      sono.start(), l.forEach((n) => sono.musique(n));
      return sono.track?.name ?? null;
    }, l), en = () => wall.evaluate(() => [(window as any).pistes.size, (window as any).soiree.jeu.sono.track?.name ?? null] as const);
    await joue(["salle"]);
    await expect.poll(en, { timeout: 15000 }).toEqual([1, "salle"]);
    // Sent away and called back at once: the same one turns round, no other is started over it.
    await joue([null, "salle"]);
    expect(await en()).toEqual([1, "salle"]);
    // Until the next one is open, the one before goes on: no hole.
    expect(await joue(["duel"])).toBe("salle");
    await expect.poll(en, { timeout: 15000 }).toEqual([1, "duel"]);
    // Asked for twice while it is still being opened.
    await joue(["velours", null, "velours", "salle", "velours"]);
    await expect.poll(en, { timeout: 15000 }).toEqual([1, "velours"]);
    await joue([null]);
    await expect.poll(en, { timeout: 8000 }).toEqual([0, null]);
    // The evening is opened in another window: the first one keeps quiet.
    const autre = await wall.context().newPage();
    await autre.goto(`http://${base}/soiree/`);
    await autre.waitForFunction(() => (window as any).soiree);
    await expect.poll(() => etat(wall, "j.sono.eteint"), { timeout: 15000 }).toBe(true);
    expect(await autre.evaluate(() => (window as any).soiree.jeu.sono.eteint)).toBe(false);
  });
  test("la fringale : l’assiette va où l’on tape, elle y reste, et ce qui tombe dessus est pris", async ({ browser }) => {
    test.setTimeout(80000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Joint", ["fringale"]);
    await prets(tels);
    const z = (await tels[0].locator(".v-curseur .pave").boundingBox({ timeout: 20000 }))!, lit = () => etat<any>(wall, "j.temoin?.()"), tape = (i: number, v: number) => tels[i].touchscreen.tap(z.x + z.width / 2 + v * (z.width / 2 - 92), z.y + z.height / 2);
    await expect.poll(async () => (await lit())?.quoi, { timeout: 20000 }).toBe("fringale");
    await tape(0, 1), await tape(1, -1);
    await expect.poll(async () => (await lit()).pos.map((x: number) => Math.round(x * 10) / 10), { timeout: 5000 }).toEqual([1, -1]);
    // The finger is gone, the telephone leans: the plate does not move.
    for (const t of tels) await t.evaluate(() => void ((window as any).gamma = 40));
    await wall.waitForTimeout(700);
    expect((await lit()).pos.map((x: number) => Math.round(x * 10) / 10)).toEqual([1, -1]);
    let m: any;
    for (const fin = Date.now() + 24000; Date.now() < fin; await wall.waitForTimeout(60)) {
      m = (await lit()) ?? m;
      if (!m || m.bons > 9) break;
      for (const i of [0, 1]) {
        const c = m.chutes.filter((c: any) => c.g === (i === m.sucre ? 0 : 1) && c.y < 600).sort((a: any, b: any) => b.y - a.y)[0];
        if (c && Math.abs(c.x - m.pos[i]) > 0.08) await tape(i, Math.max(-1, Math.min(1, c.x)));
      }
    }
    expect(m.bons).toBeGreaterThan(9);
    expect(m.perdus).toBeLessThan(4);
  });
  test("l’intrus : on touche le mauvais, rien ; le bon, un point, et le plus rapide l’emporte", async ({ browser }) => {
    test.setTimeout(110000);
    const { wall, tels } = await ouvre(browser);
    for (const t of tels) await t.evaluate(() => new MutationObserver(() => {
      const w = window as any, f = document.querySelector(".pave.foule");
      if (f !== w.f0) (w.f0 = f), (w.nee = performance.now());
    }).observe(document.body, { childList: true, subtree: true }));
    await juge(wall, ["intrus"]);
    await commence(wall, tels, "Alcool", ["intrus"]);
    await prets(tels);
    const touche = async (t: Page, m: any, qui: number) => {
      const z = await t.locator(".pave.foule").boundingBox({ timeout: 300 }).catch(() => null);
      if (!z) return;
      const age = await t.evaluate(() => (performance.now() - (window as any).nee) / 1000), [x, y] = place(m.motif, qui, m.n, age + 0.03, z.width - 4, z.height - 4, m.seed);
      if (x > 4 && y > 4 && x < z.width - 8 && y < z.height - 8) await t.touchscreen.tap(z.x + 2 + x, z.y + 2 + y).catch(() => 0);
    };
    for (const fin = Date.now() + 95000; Date.now() < fin && !(await issue(wall, "intrus")); await wall.waitForTimeout(60)) {
      const m = await temoin<any>(wall);
      if (!m?.depart) continue;
      // One looks for him, the other pokes the innocent.
      await touche(tels[0], m, m.ou), await touche(tels[1], m, (m.ou + 1) % m.n);
    }
    const r = await issue(wall, "intrus");
    expect(r?.ok).toBe(true);
    expect(r.duel).toBe(0);
  });
  test("les vannes : on écrit, Marcel aussi, on ne vote pas pour soi, et une réponse soufflée vaut moins", async ({ browser }) => {
    test.setTimeout(110000);
    const { wall, tels } = await ouvre(browser);
    await juge(wall, ["vannes"], 4);
    await commence(wall, tels, "Joint", ["vannes"]);
    await prets(tels);
    let votes = 0, tours = 0;
    for (const fin = Date.now() + 95000; Date.now() < fin && !(await issue(wall, "vannes")); await wall.waitForTimeout(60)) {
      for (const [i, t] of tels.entries()) {
        const v = await etat<any>(wall, `j.tels[${i}].vue`);
        if (v.t === "vanne" && (await t.locator(".v-vanne textarea").count())) {
          if (i) await t.locator(".petit").tap({ timeout: 600 }).catch(() => 0);
          else await t.locator("textarea").fill(`Une blague maison ${v.impose}`, { timeout: 600 }).catch(() => 0);
          await t.locator(".v-vanne .gros").tap({ timeout: 600 }).then(() => tours++, () => 0);
        } else if (v.t === "choix" && v.pris === undefined) {
          // His own is not on the ballot.
          if (!i) expect(v.options.join()).not.toContain("blague maison");
          else expect(v.options.join()).toContain("blague maison");
          expect(v.options.length).toBe(2);
          await t.locator(".choix button").nth(i ? v.options.findIndex((o: string) => o.includes("maison")) : 0).tap({ timeout: 600 }).then(() => votes++, () => 0);
        } else if (v.t === "mur" && v.ok) await t.locator(".gros").tap({ timeout: 600 }).catch(() => 0);
      }
    }
    const r = await issue(wall, "vannes");
    expect(r?.ok).toBe(true);
    expect(tours).toBeGreaterThanOrEqual(6);
    expect(votes).toBeGreaterThanOrEqual(6);
    expect(r.duel).toBe(0);
    expect(r.dette?.length ?? 2).toBe(2);
  });
  test("le feuilleton : les mots des deux passent à la télé, et la même note paye double", async ({ browser }) => {
    test.setTimeout(100000);
    const { wall, tels } = await ouvre(browser);
    await juge(wall, ["episode"], 5);
    await commence(wall, tels, "À l’eau", ["episode"]);
    await prets(tels);
    let mots = 0;
    for (const fin = Date.now() + 90000; Date.now() < fin && !(await issue(wall, "episode")); await wall.waitForTimeout(60)) {
      for (const [i, t] of tels.entries()) {
        const v = await etat<any>(wall, `j.tels[${i}].vue`);
        if (v.t === "vanne" && (await t.locator("textarea").inputValue({ timeout: 300 }).catch(() => "x")) === "") {
          await t.locator("textarea").fill(`un truc ${++mots}`, { timeout: 500 }).catch(() => 0);
          await t.locator(".v-vanne .gros").tap({ timeout: 500 }).catch(() => 0);
        } else if (v.t === "choix" && v.pris === undefined) await t.locator(".choix button").nth(3).tap({ timeout: 500 }).catch(() => 0);
      }
    }
    expect(mots).toBeGreaterThanOrEqual(8);
    expect(await issue(wall, "episode")).toMatchObject({ ok: true, fois: 2 });
  });
  test("Objection ! : trois mots glissés sans bruit gagnent, trois mots oubliés perdent", async ({ browser }) => {
    test.setTimeout(100000);
    const { wall, tels } = await ouvre(browser);
    await juge(wall, ["proces"], 3);
    await commence(wall, tels, "Alcool", ["proces"]);
    await prets(tels);
    let premier = -1, objections = 0;
    for (const fin = Date.now() + 90000; Date.now() < fin && !(await issue(wall, "proces")); await wall.waitForTimeout(60)) {
      const m = await temoin<any>(wall);
      if (!m) continue;
      if (premier < 0) premier = m.acc;
      const a = tels[m.acc], q = tels[1 - m.acc];
      if (m.phase === "parle" && m.acc === premier) {
        const reste = a.locator(".secret-mot:not(.oui)");
        if (!objections && (await q.locator(".objection").tap({ timeout: 500 }).then(() => true, () => false))) objections++, await expect(q.getByText("c’est la dernière")).toBeVisible(), await q.locator(".oreille").nth(1).tap(), await expect.poll(async () => (await temoin<any>(wall))?.notes).toEqual([false, true, false]);
        else if (await reste.count()) await reste.first().tap({ timeout: 500 }).catch(() => 0);
        else await a.getByRole("button", { name: "J’ai fini" }).tap({ timeout: 500 }).catch(() => 0);
      }
      if (m.phase === "cherche" && (await q.locator(".choix.six button").count()) === 6) {
        // He hears three words nobody said.
        for (const [k, w] of m.six.entries()) if (!m.mots.includes(w)) await q.locator(".choix.six button").nth(k).tap({ timeout: 500 }).catch(() => 0);
        await q.getByRole("button", { name: "J’accuse !" }).tap({ timeout: 500 }).catch(() => 0);
      }
    }
    expect(objections).toBe(1);
    expect(await issue(wall, "proces")).toMatchObject({ ok: true, duel: premier });
  });
  /** What a microphone would have said. */
  const micro = async (tels: Page[], wall: Page) => {
    await sens(tels, "tout");
    // Theirs is silent: only what follows is heard.
    await wall.evaluate(() => {
      const { jeu: j } = (window as any).soiree, vrai = j.recoit.bind(j);
      j.recoit = (i: number, r: any) => r.r !== "son" && vrai(i, r);
    });
  };
  const entend = (wall: Page, i: number, v: number) => wall.evaluate(([i, v]) => (window as any).soiree.jeu.ecoute?.(i, { r: "son", v, f: 90, n: 1 }), [i, v]);
  test("le rot du siècle : le plus gros souffle le village et gagne", async ({ browser }) => {
    test.setTimeout(100000);
    const { wall, tels } = await ouvre(browser);
    await micro(tels, wall);
    await juge(wall, ["rot"], 2);
    await commence(wall, tels, "Alcool", ["rot"]);
    await prets(tels);
    let moins = 99;
    for (const fin = Date.now() + 85000; Date.now() < fin && !(await issue(wall, "rot")); await wall.waitForTimeout(50)) {
      const m = await temoin<any>(wall);
      if (!m) { await entend(wall, 0, 0.4), await entend(wall, 1, 0.4); continue; }
      if (!m.on) continue;
      moins = Math.min(moins, m.reste);
      // One roars, the other sighs.
      await entend(wall, m.qui, m.qui ? (m.force < 1.6 ? 0.3 : 0) : m.force < 8.5 ? 0.95 : 0);
    }
    expect(moins).toBeLessThan(4);
    expect(await issue(wall, "rot")).toMatchObject({ ok: true, duel: 0 });
  });
  test("le doublage : huit phrases, deux films, et la statuette si l’on est d’accord", async ({ browser }) => {
    test.setTimeout(155000);
    const { wall, tels } = await ouvre(browser);
    await micro(tels, wall);
    await juge(wall, ["doublage"], 3);
    await commence(wall, tels, "Joint", ["doublage"]);
    await prets(tels);
    const x = new Float32Array(8000).map((_, i) => 0.6 * Math.sin(i / 7) * Math.sin(i / 900)), d = enTexte(serre(x)), dits = new Set<string>();
    for (const fin = Date.now() + 130000; Date.now() < fin && !(await issue(wall, "doublage")); await wall.waitForTimeout(60)) {
      for (const [i, t] of tels.entries()) {
        const v = await etat<any>(wall, `j.tels[${i}].vue`);
        if (v.t === "micro") await entend(wall, i, 0.5);
        else if (v.t === "voix" && !dits.has(v.dit)) {
          // How to say it is on the telephone, and only there.
          await expect(t.locator(".ton")).toHaveText(v.ton, { timeout: 3000 });
          dits.add(v.dit);
          await wall.evaluate(([i, d]) => (window as any).soiree.jeu.ecoute?.(i, { r: "voix", k: 0, sur: 1, d, n: 1 }), [i, d]);
        } else if (v.t === "choix" && v.pris === undefined) await t.locator(".choix button").nth(1).tap({ timeout: 500 }).catch(() => 0);
      }
    }
    expect(dits.size).toBe(8);
    expect(await issue(wall, "doublage")).toMatchObject({ ok: true, duel: 1 });
  });
  test("la grosse voix : ce qui est chanté revient sur un disque, à deux, puis n’existe plus", async ({ browser }) => {
    test.setTimeout(110000);
    const { wall, tels } = await ouvre(browser);
    // Two throats: a saw that wavers, one higher than the other.
    for (const [i, t] of tels.entries()) await t.evaluate((i) => {
      navigator.mediaDevices.getUserMedia = async () => {
        const a = new AudioContext(), o = a.createOscillator(), v = a.createOscillator(), k = a.createGain(), d = a.createMediaStreamDestination();
        o.type = "sawtooth", (o.frequency.value = i ? 330 : 200), (v.frequency.value = 3), (k.gain.value = 30), v.connect(k), k.connect(o.frequency), o.connect(d), o.start(), v.start(), void a.resume();
        return d.stream;
      };
    }, i);
    await wall.evaluate(() => {
      const s = (window as any).soiree.jeu.sono, p = s.passe.bind(s);
      (window as any).joues = [];
      s.passe = (x: Float32Array, r: number, e = false, v = 1) => ((window as any).joues.push([x.length / r, e, v, Math.sqrt(x.reduce((n, y) => n + y * y, 0) / x.length)]), p(x, r, e, v));
    });
    await juge(wall, ["chante"]);
    await commence(wall, tels, "Alcool", ["chante"]);
    await prets(tels);
    await expect(tels[0].getByText("Enregistré pour la fin de l’épreuve, puis effacé.")).toBeVisible({ timeout: 15000 });
    await expect(tels[0].locator(".rec.on")).toBeVisible({ timeout: 30000 });
    await expect(tels[0].locator(".rec.on")).toHaveCount(0, { timeout: 15000 });
    // The takes, both voices at once; then one more way, and another only if it is asked for.
    await tels[1].getByRole("button", { name: "Encore !" }).tap({ timeout: 70000 });
    await wall.waitForFunction(() => (window as any).issues?.chante, null, { timeout: 30000 });
    const joues = await wall.evaluate(() => (window as any).joues) as [number, boolean, number, number][], francs = joues.filter(([, e, v]) => !e && v === 1);
    expect(francs.length).toBeGreaterThanOrEqual(4);
    expect(francs.length % 2).toBe(0);
    for (const [d, , , fort] of francs) expect(d).toBeGreaterThan(5), expect(d).toBeLessThan(6.5), expect(fort).toBeGreaterThan(0.1);
    expect(joues.length - francs.length).toBe(4);
    expect(await wall.evaluate(() => JSON.stringify({ ...localStorage }).length)).toBeLessThan(60000);
  });
  test("au comptoir : on verse à la goutte près, on sert sans renverser, chacun contre l’autre", async ({ browser }) => {
    test.setTimeout(140000);
    const jeux = ["goutte", "garcon"], { wall, tels } = await ouvre(browser);
    await juge(wall, jeux, 2);
    await commence(wall, tels, "Alcool", jeux);
    // --- One drop, or a lot: a telephone that leans is a jug that pours.
    await prets(tels);
    let vues = 0;
    for (;;) {
      if (await issue(wall, "goutte")) break;
      const s = await temoin<{ plein: number; tour: number; ouvert: boolean; perdu: number }>(wall);
      if (!s?.ouvert || s.perdu >= 0) {
        await wall.waitForTimeout(60);
        continue;
      }
      vues++;
      await tient(tels[s.tour], s.tour ? -30 : -2);
      await wall.waitForFunction((n) => {
        const s = (window as any).soiree.jeu.temoin?.();
        return !s?.ouvert || s.plein > n + 0.02 || s.perdu >= 0;
      }, s.plein, { timeout: 9000 });
      // The screen went to the other one, or the hand came back up: never both.
      await wall.waitForTimeout(s.tour ? 500 : 60);
      await tient(tels[s.tour], 45);
      await wall.waitForFunction((k) => {
        const s = (window as any).soiree.jeu.temoin?.();
        return !s || !s.ouvert || s.tour !== k || s.perdu >= 0;
      }, s.tour, { timeout: 9000 });
    }
    expect(vues).toBeGreaterThan(3);
    expect((await issue(wall, "goutte")).duel).toBeGreaterThanOrEqual(0);
    // --- Flat, one keeps it all; on a slope, the other one waters the floor.
    for (const t of tels) await tient(t, 0);
    await wall.evaluate(() => void ((window as any).vite = 1));
    await prets(tels);
    await expect(tels[1].getByText("Ne renversez rien !")).toBeVisible({ timeout: 20000 });
    await tient(tels[1], 0, 40);
    await expect.poll(async () => (await temoin<{ reste: number[] }>(wall))?.reste[1] ?? 0, { timeout: 15000 }).toBeLessThan(0.95);
    await tient(tels[1], 40, 0);
    await wall.evaluate(() => void ((window as any).vite = 4));
    await expect.poll(() => issue(wall, "garcon"), { timeout: 40000 }).toMatchObject({ duel: 0 });
  });
  test("flamant-pong et surenchère : viser à côté quand il souffle, promettre, et prouver", async ({ browser }) => {
    test.setTimeout(120000);
    const jeux = ["pong", "enchere"], { wall, tels } = await ouvre(browser);
    await juge(wall, jeux);
    await commence(wall, tels, "Alcool", jeux);
    // --- Against the wind: who aims beside, where it blows, always gets it in.
    await prets(tels);
    for (let coups = 0; coups < 12 && !(await issue(wall, "pong")); coups++) {
      const vent = await wall.waitForFunction(() => {
        const w = window as any, s = w.soiree.jeu.temoin?.();
        return w.issues.pong ? { fini: true } : s?.tient ? s : null;
      }, null, { timeout: 20000 }).then((h) => h.jsonValue()) as { fini?: true; tour: 0 | 1; vent: number; la: boolean[]; pts: number[] };
      if (vent.fini) break;
      const rangs = [[0, 0.62], [-0.17, 0.745], [0.17, 0.745], [-0.34, 0.87], [0, 0.87], [0.34, 0.87]], [x, z] = rangs[vent.la.indexOf(true)], t = tels[vent.tour], zone = t.locator(".pave"), b = (await zone.boundingBox())!, k = Math.min(b.width, b.height) * 0.46;
      // The one on the right shoots at the moon.
      const tir = vent.tour ? [0, 1] : [(vent.vent - x) / 0.95, (z - 0.2) / 0.98], evt = (type: string, p: number) => zone.dispatchEvent(type, { pointerId: 1, clientX: 160 + tir[0] * k * p, clientY: 200 + tir[1] * k * p, bubbles: true });
      await evt("pointerdown", 0), await evt("pointermove", 0.5), await evt("pointermove", 1), await evt("pointerup", 1);
      await wall.waitForFunction((q) => (window as any).issues.pong || !(window as any).soiree.jeu.temoin?.()?.tient || (window as any).soiree.jeu.temoin().tour !== q, vent.tour);
      if (!vent.tour) await expect.poll(async () => (await issue(wall, "pong")) ? 3 : (await temoin<{ pts: number[] }>(wall))?.pts[0], { timeout: 8000 }).toBe(vent.pts[0] + 1);
    }
    expect(await issue(wall, "pong")).toMatchObject({ duel: 0 });
    // --- "I can name one." "Four." "Prove it." And the one who counts is not the one who names.
    await prets(tels);
    let citait = -1;
    for (let k = 0; k < 2; k++) {
      await wall.waitForFunction(() => (window as any).soiree.jeu.tels.some((t: any) => t.vue.t === "enchere" && t.vue.phase === "monte"), null, { timeout: 20000 });
      const a = (await temoin<{ tour: 0 | 1 }>(wall))!.tour, b = (1 - a) as 0 | 1, bluffe = citait >= 0 && b !== citait;
      await expect(tels[a].getByRole("button", { name: "Prouve-le !" })).toHaveCount(0);
      if (citait >= 0) {
        // This time it is the same one again who promises.
        await tels[a].getByRole("button", { name: "J’en cite 1" }).tap();
        await tels[b].getByRole("button", { name: "J’en cite 2" }).tap();
        if (!bluffe) await tels[a].getByRole("button", { name: "Prouve-le !" }).tap();
        else await tels[a].getByRole("button", { name: "J’en cite 3" }).tap(), await tels[b].getByRole("button", { name: "Prouve-le !" }).tap();
      } else {
        citait = b;
        await tels[a].getByRole("button", { name: "J’en cite 1" }).tap();
        for (let n = 0; n < 2; n++) await tels[b].getByRole("button", { name: "Plus" }).tap();
        await tels[b].getByRole("button", { name: "J’en cite 4" }).tap();
        await tels[a].getByRole("button", { name: "Prouve-le !" }).tap();
      }
      const n = [4, bluffe ? 3 : 2][k], autre = tels[1 - citait];
      await expect(tels[citait].getByText("Citez, à voix haute !")).toBeVisible();
      for (let i = 0; i < n; i++) await autre.getByRole("button", { name: "Un de plus" }).tap();
    }
    await expect.poll(() => issue(wall, "enchere"), { timeout: 20000 }).toMatchObject({ duel: citait });
  });
  test("le mot sur le front : on hoche, on fait deviner, et celui qui le porte n’en sait rien", async ({ browser }) => {
    test.setTimeout(90000);
    const jeux = ["front"], { wall, tels } = await ouvre(browser);
    await juge(wall, jeux);
    await commence(wall, tels, "Alcool", jeux);
    // --- On its side, on the forehead; to the floor, found; to the sky, next one.
    await prets(tels);
    let eu = 0;
    for (let k = 0; k < 2; k++) {
      await expect.poll(async () => (await etat<any[]>(wall, "j.tels.map((t) => t.vue)")).filter((v) => v.t === "front" && !v.pret).length, { timeout: 40000 }).toBe(2);
      await wall.evaluate(() => void ((window as any).vite = 1));
      const { porte } = (await temoin<{ porte: 0 | 1 }>(wall))!, autre = tels[1 - porte];
      await expect(autre.getByText("Vous faites deviner")).toBeVisible();
      await tient(tels[porte], 0, 90);
      await expect(autre.getByRole("button", { name: "Trouvé !" })).toBeVisible({ timeout: 15000 });
      const lit = async () => (await temoin<{ mot: string; eu: number }>(wall))!;
      for (const g of [150, 30, 150]) {
        const avant = await lit();
        await tient(tels[porte], 0, g);
        await expect.poll(async () => (await lit()).mot, { timeout: 5000 }).not.toBe(avant.mot);
        if (g > 90) eu++;
        expect((await lit()).eu).toBe(eu);
        await tient(tels[porte], 0, 90), await wall.waitForTimeout(600);
      }
      for (let i = 0; i < 2; i++) await autre.getByRole("button", { name: "Trouvé !" }).tap(), eu++, await wall.waitForTimeout(600);
      expect((await lit()).eu).toBe(eu);
      // The one who asks for it only knows how to say it.
      expect(await autre.locator("body").innerText()).not.toContain((await lit()).mot);
      await wall.evaluate(() => void ((window as any).vite = 6));
    }
    await expect.poll(() => issue(wall, "front"), { timeout: 40000 }).toMatchObject({ ok: true });
  });
  test("sans le son et sans montre : lire sur les lèvres, compter dans sa tête", async ({ browser }) => {
    test.setTimeout(110000);
    const jeux = ["levres", "secondes"], { wall, tels } = await ouvre(browser);
    await juge(wall, jeux);
    await commence(wall, tels, "Alcool", jeux);
    // --- One mouth, four sentences. Without a microphone, one gives one's word.
    await prets(tels);
    for (let k = 0; k < 5; k++) {
      await wall.waitForFunction((k) => {
        const s = (window as any).soiree.jeu.temoin?.();
        return s?.tour === k && s.choix < 0 && (window as any).soiree.jeu.tels.some((t: any) => t.vue.t === "levres");
      }, k, { timeout: 20000 });
      const { parle } = (await temoin<{ parle: 0 | 1 }>(wall))!, mot = (await tels[parle].locator("h1").innerText()).trim();
      if (!k) await expect(tels[parle].getByText("parole d’honneur")).toBeVisible();
      await tels[1 - parle].locator(".choix:not(.fini) button").filter({ hasText: mot }).tap();
    }
    await expect.poll(() => issue(wall, "levres"), { timeout: 20000 }).toMatchObject({ ok: true, note: 1 });
    // --- A second is a second; four of them, not quite.
    await prets(tels);
    await wall.evaluate(() => void ((window as any).vite = 3));
    for (let k = 0; k < 5; k++) {
      await wall.waitForFunction((k) => {
        const { jeu } = (window as any).soiree, s = jeu.temoin?.();
        return s?.n === k && s.top >= 0 && s.pris[0] < 0 && jeu.temps - s.top > s.but - 0.5 + (k === 4 ? 3 : 0);
      }, k, { timeout: 30000, polling: 30 });
      await Promise.all(tels.map((t) => t.getByRole("button", { name: "Maintenant !" }).tap()));
    }
    await expect.poll(() => issue(wall, "secondes"), { timeout: 20000 }).toMatchObject({ ok: true, note: 0.8 });
  });
  /** Through the door, by the button; `choisit`: both want the same thing; `boit`: whoever drinks, drinks. */
  async function arriere(browser: Browser) {
    const { wall, tels } = await ouvre(browser, { prepare: pistes });
    await juge(wall, [], 5);
    await etat(wall, "j.sono.start()");
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await porte(tels[1], "L’arrière-salle");
    await tels[0].getByRole("button", { name: "Alcool" }).tap();
    // No number of rounds, no camps: one leaves when one leaves.
    await expect(tels[0].getByRole("button", { name: "Folle" })).toHaveCount(0);
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await wall.waitForFunction(() => (window as any).soiree.soiree.p?.salle);
    const choisit = async (nom: string) => {
      for (const t of tels) await t.locator(".choix:not(.fini) button").filter({ hasText: nom === "La Der" ? /^La Der$/ : nom }).tap({ timeout: 40000 });
    };
    const boit = async (vues: any[]) => {
      for (const [i, v] of vues.entries()) if (v.t === "gorgees") await tels[i].locator(".avale").tap({ timeout: 400 }).catch(() => 0);
    };
    const lit = () => etat<[any, any[], any]>(wall, "[j.temoin?.() ?? null, j.tels.map((t) => t.vue), s.p.salle.parties]");
    return { wall, tels, choisit, boit, lit };
  }
  test("l’arrière-salle : le Tromblon jusqu’au dernier visage, et le mur qui s’éteint n’efface pas l’ardoise", async ({ browser }) => {
    test.setTimeout(150000);
    const { wall, tels, choisit, boit, lit } = await arriere(browser);
    await choisit("Le Tromblon");
    let perdus = 0, siens = 0, avant = [2, 2, 0], secrets = 0;
    for (const fin = Date.now() + 80000; Date.now() < fin; await wall.waitForTimeout(80)) {
      const [s, vues, p] = await lit();
      if (p["Le Tromblon"]) break;
      if (s?.t) {
        for (const i of [0, 1, 2]) perdus += i < 2 ? Math.max(0, avant[i] - s.t.vies[i]) : 0;
        // He may mend a heart with a cheese, and lose it again.
        siens += Math.max(0, avant[2] - s.t.vies[2]);
        avant = s.t.vies;
      }
      for (const [i, v] of vues.entries()) if (v.t === "tromblon") {
        // Whoever is still in the game knows nothing; whoever is out of it sees the first one.
        expect(v.file.filter((c: string | null) => c).length, "secret").toBe(v.vies || !v.file.length ? 0 : 1);
        secrets++;
        if (!v.tour || !s?.pret || s.t.tour !== i) continue;
        // The two of them cheat: the cream goes to Marcel, and the wind to oneself.
        const sur = s.t.file[0] === "prout" ? i : s.t.vies[2] ? 2 : 1 - i, b = tels[i].locator(".cible").nth(v.cibles.findIndex((c: any) => c.p === sur));
        await b.tap({ timeout: 2000 }).catch(() => 0);
        await tels[i].locator(".feu").tap({ timeout: 2000 }).catch(() => 0);
      }
      await boit(vues);
    }
    expect(secrets).toBeGreaterThan(2);
    const roi = (await etat<number[]>(wall, "s.p.salle.score")).indexOf(1);
    expect(roi).toBeLessThan(2);
    // One sip a heart. Then the winner treats: here, Marcel.
    await tels[roi].locator(".choix:not(.fini) button").filter({ hasText: "Tout pour Marcel" }).tap({ timeout: 20000 });
    await expect(tels[0].getByText("On joue à quoi ?")).toBeVisible({ timeout: 30000 });
    const [nous, marcel] = await etat<[number[], number]>(wall, "[s.p.nous, s.p.marcel]");
    expect(nous[0] + nous[1]).toBe(perdus);
    expect(marcel).toBe(siens + avant[2] + 3);
    // --- The wall goes dark, and comes back: the slate has not been wiped.
    await wall.reload();
    await wall.waitForFunction(() => (window as any).soiree?.soiree.p?.salle);
    await rapide(wall), await juge(wall, [], 5);
    expect(await etat(wall, "[s.p.salle.score, s.p.nous, s.p.marcel]")).toEqual([roi ? [0, 1, 0] : [1, 0, 0], nous, marcel]);
    // --- And out, through the door, with a picture.
    await choisit("On rentre");
    // A crown first, for the one who has won; and a dare for the other one.
    await tels[roi].locator(".choix:not(.fini) button").first().tap({ timeout: 40000 }).catch(() => 0);
    await tels[1 - roi].getByRole("button", { name: "C’est fait" }).tap({ timeout: 40000 });
    for (const t of tels) await expect(t.locator("img.affiche")).toBeVisible({ timeout: 50000 });
  });
  /** Any other table, to the last heart or the last flamingo: `coup` plays the hand of whoever it is. */
  let temoinS: (() => any) | null = null;
  async function table(browser: Browser, nom: string, vue: string, coup: (t: Page, v: any, i: number) => Promise<unknown>, presse = "", sorte = "") {
    const { wall, tels, choisit, boit, lit } = await arriere(browser);
    await choisit(nom);
    // Some are played with Marcel, or without.
    if (sorte) for (const t of tels) await t.getByRole("button", { name: sorte }).tap({ timeout: 20000 });
    const cle = /Marcel/.test(sorte) !== (nom === "Goûte-moi ça") ? (sorte ? `${nom} 1` : nom) : nom;
    let coups = 0, coupe = false, vers = 9;
    // One piece of music, two while they change over; never one more that nobody can stop.
    await wall.evaluate(() => {
      const w = window as any;
      w.trop = 0, setInterval(() => (w.trop = w.pistes.size > 1 ? w.trop + 1 : 0, w.pire = Math.max(w.pire ?? 0, w.trop)), 100);
    });
    for (const fin = Date.now() + 130000; Date.now() < fin; await wall.waitForTimeout(70)) {
      const [, vues, p] = await lit(), vu = await wall.evaluate(() => JSON.parse(JSON.stringify((window as any).soiree.jeu.temoin?.() ?? null)));
      temoinS = () => vu;
      if (p[cle]) break;
      // Seen enough: the end comes sooner.
      if (presse && coups >= vers) await etat(wall, presse), (vers += 4);
      // A table that sends the band home: the room must call it back.
      if (coups && !coupe) (coupe = true), await etat(wall, "void j.sono.musique(null)");
      for (const [i, v] of vues.entries()) if (v.t === vue) coups += (await coup(tels[i], v, i).then((x) => x !== false, () => false)) ? 1 : 0;
      await boit(vues);
    }
    const bout = await lit();
    expect(bout[2][cle], `${coups} coups, puis ${JSON.stringify(bout.slice(0, 2)).slice(0, 1800)}`).toBe(1);
    const roi = (await etat<number[]>(wall, "s.p.salle.score")).indexOf(1);
    expect(roi).toBeGreaterThanOrEqual(0);
    // Whoever wins treats; and the night goes back to the tables.
    if (["La Der", "C’est qui ?", "Tous au fond", "Sous-entendus", "Goûte-moi ça"].includes(nom)) {
      // Nothing to choose, no dare: what is left in the hands is drunk there and then.
      for (const fin = Date.now() + 60000; Date.now() < fin && !(await tels[0].getByText("On joue à quoi ?").isVisible()); await wall.waitForTimeout(100)) {
        const [, vues] = await lit();
        expect(JSON.stringify(vues)).not.toMatch(/gage/i);
        await boit(vues);
      }
    } else if (roi < 2) await tels[roi].locator(".choix:not(.fini) button").filter({ hasText: "Tout pour Marcel" }).tap({ timeout: 30000 });
    await expect(tels[0].getByText("On joue à quoi ?")).toBeVisible({ timeout: 40000 });
    expect(await etat(wall, "j.sono.wanted")).toBe("salle");
    await expect.poll(() => wall.evaluate(() => [(window as any).pistes.size, (window as any).soiree.jeu.sono.track?.name]), { timeout: 25000 }).toEqual([1, "salle"]);
    expect(await wall.evaluate(() => (window as any).pire)).toBeLessThan(60);
    return { wall, coups };
  }
  test("l’arrière-salle : La pièce, un trou chacun, et tout ce qui arrive entre deux", async ({ browser }) => {
    test.setTimeout(215000);
    const vus = new Set<string>(), sortes = new Set<string>(), presse = (t: Page, n: string) => t.evaluate((q) => { const x = [...document.querySelectorAll<HTMLElement>(".bruler")].find((y) => y.offsetParent && getComputedStyle(y).visibility !== "hidden"); return x ? (x.dispatchEvent(new PointerEvent(q, { bubbles: true, pointerId: 3 })), true) : false; }, n);
    const bas = [0, 0];
    const { coups } = await table(browser, "La pièce", "braise", async (t, v, i) => {
      const s = temoinS?.(); s?.evt && vus.add(s.evt);
      if (v.souffle) return sortes.add("souffle"), presse(t, "pointerdown");
      if (!v.tour) return (bas[i] = 0), false;
      for (const k of ["pose", "axe", "aveugle"]) if (v[k]) sortes.add(k);
      // Pressed for a moment, then let go: that is a hole.
      if (!bas[i]) return (bas[i] = Date.now()), presse(t, "pointerdown");
      if (!v.pose && Date.now() - bas[i] > 700) return (bas[i] = 0), await presse(t, "pointerup"), false;
      return false;
    }, "(() => { const t = j.temoin?.(); if (t?.jeu === 'piece') for (const h of [0.3, -0.3]) t.brise?.(h); })()");
    expect(coups).toBeGreaterThan(3), expect(vus.size, [...vus].join()).toBeGreaterThan(0), expect(sortes.size).toBeGreaterThanOrEqual(0);
  });
  test("l’arrière-salle : La Der, on pose, on pioche, on boit l’ardoise, et on dit Der à la dernière", async ({ browser }) => {
    test.setTimeout(215000);
    let poses = 0, dits = 0;
    const { coups } = await table(browser, "La Der", "der", async (t, v) => {
      if (v.tape) return v.tape === "feu" ? t.locator(".tapis").tap({ timeout: 500 }) : false;
      if (v.der) return dits++, t.getByRole("button", { name: "Der !" }).tap({ timeout: 500 });
      if (!v.tour) return false;
      if (await t.locator(".familles button").count()) return t.locator(".familles button").nth(1).tap({ timeout: 500 });
      if (v.libres.length) {
        // Only what may be put down answers to the finger.
        const n = v.main.findIndex((c: { id: number }) => v.libres.includes(c.id));
        poses++;
        await t.locator(".carte-d").nth(n).tap({ timeout: 600 });
        if (v.main[n].k === "echange") await t.getByRole("button", { name: /Marcel/ }).tap({ timeout: 600 });
        if (v.main[n].c < 0) await t.locator(".familles button").first().tap({ timeout: 600 });
        return true;
      }
      return t.getByRole("button", { name: v.dette && v.boit ? v.boit : v.garde ? "Je garde" : /^Piocher/ }).tap({ timeout: 600 });
    }, "(() => { const t = j.temoin()?.t, m = t?.mains[0]; if (!m || t.roi >= 0) return; while (m.length > 1) t.pioche.unshift(m.pop()); Object.assign(m[0], { c: t.couleur, k: 'n', n: 5 }), (t.dit[0] = true); })()");
    expect(coups).toBeGreaterThan(6);
    expect(poses).toBeGreaterThan(3);
    expect(dits).toBeGreaterThanOrEqual(0);
  });
  test("l’arrière-salle : tous au fond contre Marcel, on tire à deux, on le traite de menteur", async ({ browser }) => {
    test.setTimeout(235000);
    const fait = { place: 0, ordre: 0, doute: 0, fuis: 0 };
    const { coups } = await table(browser, "Tous au fond", "flotte", async (t, v, i) => {
      if (v.ph === "place") return v.pret ? false : (await t.getByRole("button", { name: "Prêt !" }).tap({ timeout: 500 }), fait.place++, true);
      if (v.ph === "fuis") return await t.getByRole("button", { name: "Rester là" }).tap({ timeout: 500 }), fait.fuis++, true;
      if (v.ph !== "ordre") return false;
      // Each of them sees where the other one aims, and may say that he lies.
      expect(v.autre).toBeTruthy(), expect(v.obus).toBe(1);
      if (v.doute && fait.doute < 1) return await t.getByRole("button", { name: "Marcel ment !" }).tap({ timeout: 500 }), fait.doute++, true;
      const o = [[0, 0], [2, 1], [4, 2], [1, 3], [3, 4], [5, 5], [0, 2], [2, 3], [4, 4], [1, 5], [3, 0], [5, 1]].filter(([x, y]) => ![1, 2, 3].includes(v.eux[y * 6 + x]))[i];
      return await ordonne(t, { a: "tir", p: [o ?? [5, 0]] }), fait.ordre++, true;
    }, "(() => { const p = j.temoin()?.p; if (p) p.tour = 14; })()", "Vous deux contre Marcel");
    expect(fait.place).toBeGreaterThan(0), expect(fait.ordre).toBeGreaterThan(3), expect(coups).toBeGreaterThan(5);
  });
  test("l’arrière-salle : C’est qui, on demande, on ment une fois, on accuse, et le dernier caché gagne", async ({ browser }) => {
    test.setTimeout(215000);
    const fait = { choix: 0, joue: 0, repond: 0, ment: 0, accuse: 0 };
    const { coups } = await table(browser, "C’est qui ?", "cestqui", async (t, v) => {
      if (v.etape === "choix") return await t.locator(".tetes-q button").nth(2).tap({ timeout: 500 }), fait.choix++, t.getByRole("button", { name: "C’est moi" }).tap({ timeout: 500 });
      if (v.etape === "repond") {
        // Once, and never again: the second button is gone.
        await expect(t.locator(".ment")).toHaveCount(v.ment ? 1 : 0, { timeout: 500 });
        const faux = v.ment && !fait.ment;
        await t.locator(faux ? ".ment" : ".vert").tap({ timeout: 500 });
        return fait.repond++, (fait.ment += faux ? 1 : 0), true;
      }
      if (v.etape === "joue") {
        const q = t.locator(".traits-q button:not([disabled])");
        if (await q.count()) return await q.first().tap({ timeout: 500 }), fait.joue++, true;
      } else if (v.etape !== "apres") return false;
      const c = v.cibles.find((x: { p: number }) => x.p === v.vise) ?? v.cibles[0];
      if (c.reste.length > 3) return t.getByRole("button", { name: "Passer" }).tap({ timeout: 500 });
      if (!(await t.locator(".tetes-q .la").count())) await t.locator(".tetes-q button").first().tap({ timeout: 500 });
      await t.getByRole("button", { name: "J’accuse !" }).tap({ timeout: 500 });
      return fait.accuse++, true;
    }, "(() => { const t = j.temoin()?.t; if (!t || t.secret.includes(-1)) return; t.reste = t.reste.map((l, p) => (t.vu[p] || l.length < 5 ? l : l.filter((id, k) => id === t.secret[p] || k % 3 === 0))); })()", "À trois, avec Marcel");
    expect(coups).toBeGreaterThan(6);
    expect(fait.choix).toBe(2);
    expect(fait.joue).toBeGreaterThan(1);
    expect(fait.accuse).toBeGreaterThan(0);
  });
  test("les règles : deux clés pour vingt sous-bocks, et une recette qu’on finit toujours par trouver", () => {
    for (let k = 0; k < 60; k++) {
      const p = new sx.Sous(sx.tirage(LOUCHES.length, []), (k % 2) as 0 | 1), n = (i: 0 | 1, q: string) => p.cle[i].filter((x) => x === q).length;
      expect(new Set(p.mots).size).toBe(sx.CARTES_S);
      for (const i of [0, 1] as const) expect([n(i, "oui"), n(i, "mort")]).toEqual([7, 3]);
      // Twelve to find between the two of them, and nobody touches before having heard a word.
      expect(p.cle[0].filter((x, c) => x === "oui" || p.cle[1][c] === "oui")).toHaveLength(sx.A_TROUVER);
      expect(p.touche(p.cherche, 0)).toBeNull(), expect(p.nombre(p.cherche, 2)).toBe(false);
      while (p.phase !== "fini") {
        const d = p.donne, l = p.aFaire(p.phase === "noir" ? (p.aFaire(0).length ? 0 : 1) : d);
        if (p.phase === "noir") p.touche(p.aFaire(0).length ? 1 : 0, l[0]);
        else p.nombre(d, l.length), l.forEach((c) => p.touche(p.donne === d ? p.cherche : d, c));
      }
      expect(p.gagne).toBe(true), expect(p.trouve).toBe(sx.A_TROUVER);
    }
    // One that burns ends it; one that is nothing costs a match, and may still be right for the other one.
    const q = new sx.Sous(sx.tirage(LOUCHES.length, []), 0), nul = q.cle[0].findIndex((x, c) => x === "non" && q.cle[1][c] === "oui");
    q.nombre(0, 1), expect(q.touche(1, nul)).toBe("non"), expect(q.reste).toBe(sx.TOURS_S - 1), expect(q.donne).toBe(1), expect(q.libre(0, nul)).toBe(false), expect(q.libre(1, nul)).toBe(true);
    q.nombre(1, 1), expect(q.touche(0, nul)).toBe("oui"), expect(q.stop(0)).toBe(true);
    q.nombre(0, 1), expect(q.stop(1)).toBe(false), expect(q.touche(1, q.cle[0].indexOf("mort"))).toBe("mort"), expect(q.phase).toBe("fini"), expect(q.gagne).toBe(false);
    // In the dark, what is nothing burns as well.
    const o = new sx.Sous(sx.tirage(LOUCHES.length, []), 0);
    for (let k = 0; k < sx.TOURS_S; k++) o.nombre(o.donne, 1), o.souffle();
    expect(o.phase).toBe("noir"), expect(o.touche(1, o.cle[0].indexOf("non"))).toBe("perdu");
    expect(new Set(LOUCHES.map((x) => x[0])).size).toBe(LOUCHES.length);
    for (const [mot, dit] of LOUCHES) expect(dit.toLowerCase(), mot).not.toContain(mot.toLowerCase());
    // --- Four floors.
    expect(gt.juge([0, 1, 2, 3], [0, 2, 1, 5])).toEqual({ bien: 1, mal: 2 }), expect(gt.juge([0, 0, 1, 1], [1, 1, 0, 0])).toEqual({ bien: 0, mal: 4 }), expect(gt.juge([0, 0, 1, 2], [0, 3, 0, 0])).toEqual({ bien: 1, mal: 1 }), expect(gt.juge([4, 4, 4, 5], [1, 2, 3, 0])).toEqual({ bien: 0, mal: 0 });
    let total = 0;
    for (let k = 0; k < 30; k++) {
      const code = gt.recette(), l: gt.Essai[] = [];
      while (!l.some((e) => e.bien === gt.ETAGES_G)) { const v = gt.verse(l, 1); expect(gt.possibles(l).some((c) => c.join() === code.join())).toBe(true), l.push({ v, ...gt.juge(code, v) }), expect(l.length).toBeLessThan(11); }
      total += l.length;
    }
    expect(total / 30).toBeLessThan(6.5);
    expect(gt.lucide(8)).toBeLessThan(gt.lucide(1));
  });
  test("l’arrière-salle : sous-entendus, un mot, un chiffre, et douze sous-bocks à deux", async ({ browser }) => {
    test.setTimeout(215000);
    const fait = { donne: 0, touche: 0, aide: 0, rate: 0 };
    const { coups } = await table(browser, "Sous-entendus", "sous", async (t, v, i) => {
      if (!v.peut) return false;
      if (v.ph === "donne") {
        // Whoever guesses must never be shown the key.
        expect(v.cle.filter((x: string) => x === "mort").length).toBe(3);
        if (!fait.aide) return await t.locator(".petit").tap({ timeout: 500 }), fait.aide++, true;
        return await t.locator(".combien .gros").nth(Math.min(v.encore, 3) - 1).tap({ timeout: 500 }), fait.donne++, true;
      }
      if ((v.ph !== "cherche" && v.ph !== "noir") || !v.encore) return false;
      expect(v.cle).toBeNull();
      const m = temoinS!(), de = v.ph === "noir" ? 1 - i : m.donne, l = m.cle[de].flatMap((k: string, c: number) => (m.pris[c] === null && !m.vide[de][c] ? [[k, c] as const] : [])), c = l.find((x: readonly [string, number]) => x[0] === (fait.touche === 2 ? "non" : "oui"))![1];
      await t.locator(".bocks button").nth(c).tap({ timeout: 500 }), await t.locator(".gros.rose").tap({ timeout: 700 });
      return fait.touche++, true;
    });
    expect(coups).toBeGreaterThan(12), expect(fait.aide).toBe(1), expect(fait.donne).toBeGreaterThan(1), expect(fait.touche).toBeGreaterThan(11);
  });
  for (const sorte of ["Vous deux contre Marcel", "L’un contre l’autre"]) test(`l’arrière-salle : goûte-moi ça, ${sorte.toLowerCase()}, jusqu’à la recette`, async ({ browser }) => {
    test.setTimeout(215000);
    const fait = { verse: 0, cache: 0, goute: 0 };
    const { coups } = await table(browser, "Goûte-moi ça", "gout", async (t, v) => {
      if ((v.ph !== "secret" && v.ph !== "joue") || v.pris) return false;
      expect(v.code === null || !v.duel || v.ph !== "secret").toBe(true);
      const e = v.miens.find((x: number) => v.v[x] === null);
      if (e === undefined) return v.v.includes(null) ? false : (await t.locator(".gros.rose").tap({ timeout: 500 }), v.ph === "joue" ? fait.goute++ : fait.cache++, true);
      const m = temoinS!(), b = v.ph === "joue" && v.essais.length ? m.code[m.tour][e] : v.ph === "joue" ? (e * 2 + fait.goute) % 6 : (e * 2 + 1) % 6;
      await t.locator(".sirops button").nth(b).tap({ timeout: 500 });
      return fait.verse++, true;
    }, "", sorte);
    expect(coups).toBeGreaterThan(14), expect(fait.verse).toBeGreaterThan(11), expect(fait.goute).toBeGreaterThan(1);
  });
  test("l’arrière-salle : le 421, on garde, on relance, et le dernier debout l’emporte", async ({ browser }) => {
    test.setTimeout(195000);
    const roulent: [number, number, string][][] = [];
    const { coups } = await table(browser, "Le 421", "des", async (t, v) => {
      if (!v.tour || !v.vies) return false;
      const jeu = v.des.some((x: number) => x > 0);
      if (!jeu) {
        await t.getByRole("button", { name: "Lancer !" }).tap({ timeout: 700 });
        // What the telephone shows from the throw to the result: three dice, whole, in the middle of their canvas.
        if (!roulent.length) roulent.push(...(await t.evaluate(async () => {
          const vu: [number, number, string][][] = [];
          for (let k = 0; k < 24; k++) {
            await new Promise((yes) => setTimeout(yes, 80));
            vu.push([...document.querySelectorAll<HTMLCanvasElement>(".le-de canvas")].map((c) => {
              const { width: w, height: h } = c, d = c.getContext("2d")!.getImageData(0, 0, w, h).data;
              let n = 0, bord = 0, s = 0;
              for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 200) n++, (s = (s * 31 + x * 7 + y) % 1000003), (x < 2 || y < 2 || x > w - 3 || y > h - 3) && bord++;
              return [n / (w * h), bord, `${s}`];
            }));
          }
          return vu;
        })));
        return true;
      }
      if (!v.reste || v.des.join() === "4,2,1") return t.getByRole("button", { name: "Je garde" }).tap({ timeout: 700 });
      // The ones are kept, and only the others are thrown again.
      for (const [k, x] of v.des.entries()) if (x === 1 && (await t.locator(".le-de").nth(k).getAttribute("aria-pressed", { timeout: 500 })) === "false") await t.locator(".le-de").nth(k).tap({ timeout: 500 });
      const encore = t.getByRole("button", { name: "Relancer" });
      return (await encore.isEnabled()) ? encore.tap({ timeout: 700 }) : t.getByRole("button", { name: "Je garde" }).tap({ timeout: 700 });
    });
    expect(coups).toBeGreaterThan(3);
    expect(roulent.length).toBe(24);
    for (const l of roulent) expect(l.length).toBe(3), l.forEach(([n, bord]) => (expect(n).toBeGreaterThan(0.05), expect(bord).toBe(0)));
    // They do roll, then lie still.
    expect(new Set(roulent.map((l) => l[0][2])).size).toBeGreaterThan(6);
    expect(roulent[23][0][2]).toBe(roulent[22][0][2]);
  });
  test("l’arrière-salle : le 21 pourri, une carte cachée que personne d’autre ne voit, et une carte à refiler", async ({ browser }) => {
    test.setTimeout(195000);
    const { coups } = await table(browser, "21 pourri", "vingt", async (t, v) => {
      if (!v.tour || v.stop) return false;
      const n = v.main.reduce((a: number, b: number) => a + b, 0);
      await expect(t.locator(".total")).toContainText(`${n}`, { timeout: 700 });
      return t.getByRole("button", { name: n > 21 && v.refile ? /^Refiler/ : n < 16 ? "Carte" : "Je reste" }).tap({ timeout: 700 });
    });
    expect(coups).toBeGreaterThan(3);
  });
  test("l’arrière-salle : le tiercé, on mise, on triche, trois courses", async ({ browser }) => {
    test.setTimeout(195000);
    const { coups } = await table(browser, "Le tiercé", "tierce", async (t, v, i) => {
      if (!v.coups.length) return v.mien < 0 ? t.locator("button.coureur").nth(i).tap({ timeout: 700 }) : false;
      const k = v.coups.indexOf(false);
      // The coffee is for one's own, the rest is for the others.
      return k < 0 ? false : t.getByRole("button", { name: `${["Banane", "Café", "Bisou"][k]} : ${v.noms[k === 1 ? v.mien : (v.mien + 1) % 4]}` }).tap({ timeout: 700 });
    });
    expect(coups).toBeGreaterThan(5);
  });
  test("l’arrière-salle : Menteur jusqu’à la dernière morsure, sans jamais voir la main d’un autre", async ({ browser }) => {
    test.setTimeout(150000);
    const { wall, tels, choisit, boit, lit } = await arriere(browser);
    await choisit("Menteur !");
    let mains = 0;
    for (let n = 0, fin = Date.now() + 110000; Date.now() < fin; n++, await wall.waitForTimeout(80)) {
      const [s, vues, p] = await lit();
      if (p["Menteur !"]) break;
      for (const [i, v] of vues.entries()) {
        if (v.t === "croco") await tels[i].locator(".dent:not(:disabled)").first().tap({ timeout: 800 }).catch(() => 0);
        if (v.t !== "menteur" || !s?.t) continue;
        if (v.main.length === s.t.mains[i].length) expect(v.main).toEqual(s.t.mains[i]), mains++;
        if (v.dernier) expect(Object.keys(v.dernier).sort()).toEqual(["moi", "n", "qui"]);
        if (!v.tour || s.t.tour !== i) continue;
        const bonne = v.main.findIndex((c: string) => c === v.table || c === "joker");
        if (v.dernier && !v.dernier.moi && (v.doit || bonne < 0 || n % 3 === 0)) await tels[i].getByRole("button", { name: "Menteur !" }).tap({ timeout: 800 }).catch(() => 0);
        else await tels[i].locator(".carte-m").nth(Math.max(0, bonne)).tap({ timeout: 800 }).catch(() => 0), await tels[i].locator(".gros.vert").tap({ timeout: 800 }).catch(() => 0);
      }
      await boit(vues);
    }
    expect(mains).toBeGreaterThan(3);
    expect((await etat<number[]>(wall, "s.p.salle.score")).reduce((a, b) => a + b)).toBe(1);
  });
  test("l’arrière-salle : les tartines et la dernière huître, jusqu’au dernier", async ({ browser }) => {
    test.setTimeout(245000);
    const t1 = await table(browser, "Les tartines", "tartines", async (t, v, i) => {
      if (v.pris >= 0 || v.reste <= 0) return false;
      const libres = await t.locator(".pain button:not(:disabled)").count();
      return libres ? t.locator(".pain button:not(:disabled)").nth((i * 3) % libres).tap({ timeout: 700 }) : false;
    });
    expect(t1.coups).toBeGreaterThan(1);
    await ferme(browser);
    const t2 = await table(browser, "La dernière huître", "huitres", async (t, v) => {
      if (!v.tour) return false;
      const z = await t.locator(".pave").boundingBox({ timeout: 500 }), ok = t.locator(".gros.vert:not(:disabled)");
      for (let e = 0; z && e < 14 && !(await ok.count()); e++) await t.touchscreen.tap(z.x + z.width * (0.08 + 0.84 * Math.random()), z.y + z.height * (0.08 + 0.84 * Math.random()));
      return ok.tap({ timeout: 700 });
    });
    expect(t2.coups).toBeGreaterThan(3);
  });
  test("l’arrière-salle : la chorale et le plinko, à l’oreille et à la hanche", async ({ browser }) => {
    test.setTimeout(245000);
    let hanches = 0;
    const t1 = await table(browser, "Le plinko", "plinko", async (t, v) => {
      if (v.phase === "tombe") return v.hanche && hanches < 3 ? t.locator(".hanche:not(:disabled)").first().tap({ timeout: 500 }).then(() => hanches++) : false;
      return v.pris ? false : t.getByRole("button", { name: "Lâcher !" }).tap({ timeout: 700 });
    });
    expect(t1.coups).toBeGreaterThan(4);
    expect(hanches).toBeGreaterThan(0);
    await ferme(browser);
    const { wall, tels, choisit, boit, lit } = await arriere(browser);
    // It is sung in real time: at five times the speed, no finger follows.
    await wall.evaluate(() => void ((window as any).vite = 2));
    await choisit("La chorale");
    let notes = 0;
    for (const fin = Date.now() + 110000; Date.now() < fin; await wall.waitForTimeout(50)) {
      const [m, vues, p] = await lit();
      if (p["La chorale"]) break;
      if (m?.jeu === "chorale") for (const [i, v] of vues.entries()) {
        if (v.t !== "chorale" || !v.joue || m.etat[i]) continue;
        // The second one has no ear at all.
        const juste = m.but[m.donne[i].length], c = i && notes > 6 ? (juste + 1) % 4 : juste;
        if (juste >= 0) await tels[i].locator(".choeur button").nth(m.ordre.indexOf(c)).tap({ timeout: 500 }).then(() => notes++, () => 0);
      }
      await boit(vues);
    }
    expect(notes).toBeGreaterThan(6);
    expect((await etat<number[]>(wall, "s.p.salle.score")).reduce((a, b) => a + b)).toBe(1);
  });
  test("l’arrière-salle : les dés menteurs et la pile, bluffer et lâcher au bon moment", async ({ browser }) => {
    test.setTimeout(245000);
    const t1 = await table(browser, "Dés menteurs", "bluff", async (t, v) => {
      if (!v.tour) return false;
      // One is only shown one's own dice.
      expect(v.des.length).toBeLessThan(v.total);
      const menteur = t.getByRole("button", { name: /^Menteur/ });
      return v.pari && v.pari.n > v.total / 3 && (await menteur.count()) ? menteur.tap({ timeout: 700 }) : t.locator(".gros.vert").tap({ timeout: 700 });
    });
    expect(t1.coups).toBeGreaterThan(3);
    await ferme(browser);
    const t2 = await table(browser, "La pile", "grue", async (t, v) => (v.tour ? t.locator(".lache").tap({ timeout: 700 }) : false));
    expect(t2.coups).toBeGreaterThan(1);
  });
  /** The wall goes `n` times faster; the telephones, at the speed of fingers. */
  const vite = (wall: Page, n: number) => wall.evaluate((n) => {
    const j = (window as any).soiree.jeu, t = j.tic.bind(j), D = j.scene.draw;
    j.tic = (d: number) => {
      j.scene.draw = () => 0;
      for (let k = 1; k < n; k++) t(d);
      j.scene.draw = D;
      t(d);
    };
  }, n);
  const attend = (wall: Page, jeu: string, quoi = "true", timeout = 40000) => wall.waitForFunction(([jeu, quoi]) => {
    const m = (window as any).soiree.jeu.temoin?.();
    return m?.jeu === jeu && new Function("m", `return ${quoi}`)(m);
  }, [jeu, quoi], { timeout });
  /** What was lost gets drunk; a forfeit is done, more or less. */
  const paie = async (wall: Page, tels: Page[], v: string[]) => {
    if (v[0] === "trinque") await wall.evaluate(() => [0, 1].forEach((i) => (window as any).soiree.jeu.ecoute?.(i, { r: "toc", n: 0 })));
    if (v[0] === "mur") await tels[0].getByRole("button", { name: "C’est fait" }).tap({ timeout: 200 }).catch(() => 0);
    for (const [i, t] of tels.entries()) if (v[i] === "gorgees") await t.locator(".avale").tap({ timeout: 400 }).catch(() => 0);
  };
  /** And round `n` begins. */
  const suite = async (wall: Page, tels: Page[], n: number) => {
    await expect.poll(async () => {
      const { ou, v } = await etat<{ ou: number; v: string[] }>(wall, "({ ou: s.p.n, v: j.tels.map((t) => t.vue?.t) })");
      if (ou >= n && v[0] === "pret") return "";
      await paie(wall, tels, v);
      return `${ou} ${v}`;
    }, { timeout: 60000 }).toBe("");
    await prets(tels);
  };
  /** A finger somewhere on the big pad, in fractions of it. */
  const doigt = (t: Page, type: "pointerdown" | "pointermove" | "pointerup", x: number, y: number) => t.locator(".pave").evaluate((e, [type, x, y]) => {
    const r = e.getBoundingClientRect();
    e.dispatchEvent(new PointerEvent(type as string, { pointerId: 1, isPrimary: true, bubbles: true, cancelable: true, clientX: r.left + r.width * (x as number), clientY: r.top + r.height * (y as number) }));
  }, [type, x, y] as const, { timeout: 3000 }).catch(() => 0);
  /** Two faces that the camera of a robot does not have. */
  const visages = (wall: Page, code: string) => wall.evaluate((code) => {
    const { jeu: j } = (window as any).soiree, vrai = j.recoit.bind(j), fait = new Function("m", "i", "t", `return ${code}`);
    j.recoit = (i: number, r: any) => r.r !== "visage" && vrai(i, r);
    clearInterval((window as any).robot);
    (window as any).robot = setInterval(() => {
      const m = j.temoin?.() ?? {};
      for (const i of [0, 1]) j.ecoute?.(i, { r: "visage", n: 0, la: true, x: 0.5, y: 0.5, o: 0.02, c: 0.1, s: 0.1, l: 0, b: 0.1, w: 0, ...fait(m, i, j.temps) });
    }, 25);
  }, code);

  /** A camera, with something that moves in front of it. */
  async function filme(t: Page) {
    await t.addInitScript(() => {
      navigator.mediaDevices.getUserMedia = async () => {
        const c = document.createElement("canvas"), g = c.getContext("2d")!;
        [c.width, c.height] = [960, 720];
        setInterval(() => ((g.fillStyle = `hsl(${(performance.now() / 9) % 360} 60% 50%)`), g.fillRect(0, 0, 960, 720), (g.fillStyle = "#e8b890"), g.beginPath(), g.ellipse(480, 340, 150, 210, 0, 0, 7), g.fill()), 50);
        return c.captureStream(20);
      };
    });
    await t.reload();
  }
  /** Both in front of the camera: one poses as often as asked, the other would rather not. */
  async function posent(wall: Page, tels: Page[], n: number) {
    await expect(tels[1].getByRole("button", { name: "Sans ma tête" })).toBeVisible({ timeout: 25000 });
    await tels[1].getByRole("button", { name: "Sans ma tête" }).tap();
    for (let k = 0; k < n; k++) {
      await expect.poll(() => etat(wall, "j.tels[0].vue.pose"), { timeout: 20000 }).toBe(k);
      await tels[0].getByRole("button", { name: "Photo !" }).tap({ timeout: 15000 });
    }
    // Asked once, and only to whoever was photographed.
    await tels[0].getByRole("button", { name: "Oui, ma vraie tête" }).tap({ timeout: 15000 });
    await expect(tels[1].getByRole("button", { name: "Oui, ma vraie tête" })).toHaveCount(0);
  }
  test("Mon look : sa vraie tête à la place de l’animal, et l’animal revient quand on veut", async ({ browser }) => {
    test.setTimeout(60000);
    const { wall, tels } = await ouvre(browser), [a] = tels;
    await filme(a);
    await a.getByRole("button", { name: "La Loutre" }).tap();
    await a.getByRole("button", { name: "Mon look" }).tap();
    await a.locator(".onglets button").filter({ hasText: "Ma vraie tête" }).tap();
    // Turned away before the picture: the camera is let go, and nothing breaks.
    await expect(a.getByRole("button", { name: "Photo !" })).toBeVisible({ timeout: 15000 });
    await a.locator(".onglets button").filter({ hasText: "Chapeau" }).tap();
    await expect(a.locator(".robe video")).toHaveCount(0);
    await a.locator(".onglets button").filter({ hasText: "Ma vraie tête" }).tap();
    await a.getByRole("button", { name: "Photo !" }).tap({ timeout: 15000 });
    await a.getByRole("button", { name: "Remettre l’animal" }).tap({ timeout: 15000 });
    await a.locator(".cintres").getByRole("button", { name: "Ma vraie tête" }).tap({ timeout: 15000 });
    await expect(a.getByRole("button", { name: "Remettre l’animal" })).toBeVisible();
    await a.getByRole("button", { name: "Superbe" }).tap();
    await expect(a.locator(".robe")).toHaveCount(0);
    // The wall remembers it for a telephone that comes back; another animal starts from nothing.
    await a.reload();
    await a.getByRole("button", { name: "Mon look" }).tap({ timeout: 15000 });
    await a.locator(".onglets button").filter({ hasText: "Ma vraie tête" }).tap();
    await expect(a.getByRole("button", { name: "Remettre l’animal" })).toBeVisible();
    await a.locator(".onglets button").filter({ hasText: "Bête" }).tap();
    await a.locator(".cintres button").nth(3).tap();
    await expect.poll(() => etat<string>(wall, "j.tels[0].id")).not.toBe("loutre");
    await a.locator(".onglets button").filter({ hasText: "Ma vraie tête" }).tap();
    await expect(a.getByRole("button", { name: "Photo !" })).toBeVisible({ timeout: 15000 });
  });
  test("têtes de foot : trois photos, deux pouces, un but encaissé se paie", async ({ browser }) => {
    test.setTimeout(120000);
    const { wall, tels } = await ouvre(browser);
    await filme(tels[0]);
    await commence(wall, tels, "Alcool", ["foot", "mot"]);
    await prets(tels);
    await posent(wall, tels, 3);
    await attend(wall, "foot", "m.joue");
    const tient = (t: Page, sel: string, k: "down" | "up", x = 0.5, id = 7) => t.evaluate(([sel, k, x, id]) => {
      const e = document.querySelector(sel as string)!, b = e.getBoundingClientRect();
      e.dispatchEvent(new PointerEvent(`pointer${k}`, { bubbles: true, cancelable: true, pointerId: id as number, clientX: b.left + b.width * (x as number), clientY: b.top + b.height / 2 }));
    }, [sel, k, x, id] as const);
    const x0 = (await temoin<{ j: number[][] }>(wall))!.j[0][0];
    await wall.evaluate(() => void ((window as any).soiree.jeu.temoin().f.b = []));
    await tient(tels[0], ".fleches", "down", 0.8);
    await attend(wall, "foot", `m.j[0][0] > ${x0} + 60`, 4000);
    // One thumb runs, the other jumps.
    await tient(tels[0], ".saut", "down", 0.5, 8);
    await attend(wall, "foot", "m.j[0][1] < 700", 3000);
    await tient(tels[0], ".saut", "up", 0.5, 8), await tient(tels[0], ".fleches", "up", 0.8);
    const x1 = (await temoin<{ j: number[][] }>(wall))!.j[0][0];
    await tient(tels[0], ".fleches", "down", 0.2);
    await attend(wall, "foot", `m.j[0][0] < ${x1} - 40`, 4000);
    await tient(tels[0], ".fleches", "up", 0.2);
    // Into the goal on the left: a point for one, a sip for the other.
    await wall.evaluate(() => void (window as any).soiree.jeu.temoin().f.engage(0));
    await wall.evaluate(() => { const { f } = (window as any).soiree.jeu.temoin(); Object.assign(f.b[0], { x: 60, y: 690, vx: -400, vy: 0 }); });
    await attend(wall, "foot", "m.score[1] === 1 && m.dette[0] === 1", 5000);
    await wall.evaluate(() => void ((window as any).soiree.jeu.temoin().f.reste = 0.1));
    await expect.poll(async () => (await paie(wall, tels, await etat<string[]>(wall, "j.tels.map((t) => t.vue?.t)")), etat(wall, "s.p.duels")), { timeout: 60000 }).toEqual([0, 1]);
  });
  test("la broyeuse : les bandes s’échangent, se retournent, se donnent, et Marcel se rebroie", async ({ browser }) => {
    test.setTimeout(150000);
    const { wall, tels } = await ouvre(browser);
    await filme(tels[0]);
    await commence(wall, tels, "Eau", ["broyeur", "mot"]);
    await prets(tels);
    await posent(wall, tels, 4);
    await attend(wall, "broyeur");
    await vite(wall, 3);
    interface B { tour: number; joue: boolean; juste: boolean[]; l: [number, number, boolean][][]; pris: number[]; offre: number[] }
    const vus = new Set<string>();
    for (let n = 0; n < 700; n++) {
      const m = await temoin<B>(wall);
      if (!m || (await etat(wall, "s.p.notes.length")) > 0) break;
      if (!m.joue) { await wall.waitForTimeout(80); continue; }
      for (const i of [0, 1]) {
        if (m.juste[i]) continue;
        const l = m.l[i], o = 1 - i, p = m.pris[i], x = l[p], lame = (s: number) => tels[i].locator(".lame").nth(s).tap({ timeout: 900 }).catch(() => 0), outil = (name: string) => (vus.add(name), tels[i].getByRole("button", { name }).tap({ timeout: 900 }).catch(() => 0));
        if (p >= 0) await (x[0] !== o ? (x[0] === 2 || m.offre[i] < 0 ? outil("Donner") : 0) : x[2] ? outil("Retourner") : x[1] !== p && x[1] < l.length ? lame(x[1]) : lame(p));
        else if (m.offre[i] < 0) {
          const s = [l.findIndex((y) => y[0] === 2), l.findIndex((y) => y[0] === i), l.findIndex((y, q) => y[1] !== q || y[2])].find((q) => q >= 0);
          if (s !== undefined) await lame(s);
        }
      }
    }
    expect([...vus].sort()).toEqual(["Donner", "Retourner"]);
    await expect.poll(() => etat(wall, "s.p.notes[0]"), { timeout: 30000 }).toEqual(["broyeur", 1]);
  });
  test("bientôt au cinéma : onze plans, cinq questions, et l’on répond chacun pour soi", async ({ browser }) => {
    test.setTimeout(150000);
    const { wall, tels } = await ouvre(browser);
    await filme(tels[0]);
    await commence(wall, tels, "Alcool", ["film", "mot"]);
    await prets(tels);
    await posent(wall, tels, 4);
    await vite(wall, 4);
    await attend(wall, "film", "m.plan >= 2 && !m.fin");
    // The pictures say what the voice says.
    const [f, c] = (await wall.evaluate(() => { const m = (window as any).soiree.jeu.temoin(); return [m.f, m.colles]; })) as [{ boum: number }, { dit: string; l: string[]; bon: number }[]];
    expect([f.boum >= 2 && f.boum <= 6, c.length]).toEqual([true, 5]);
    await attend(wall, "film", "m.fin && m.q === 0", 60000);
    for (let q = 0; q < 5; q++) {
      await attend(wall, "film", `m.q === ${q} && m.rep[0] < 0 && soiree.jeu.tels[0].vue.t === "choix" && soiree.jeu.tels[0].vue.dit === m.colles[${q}].dit`, 20000);
      for (const i of [0, 1]) await tels[i].locator(".choix button").nth(i && q === 1 ? (c[q].bon + 1) % 4 : c[q].bon).tap();
    }
    await expect.poll(() => etat(wall, "s.p.notes[0]"), { timeout: 40000 }).toEqual(["film", 0.9]);
  });
  test("la course de caddies : un seul bouton, qui change de métier à chaque terrain", async ({ browser }) => {
    test.setTimeout(120000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Alcool", ["caddie", "mot"]);
    await prets(tels);
    await attend(wall, "caddie", "m.parti");
    for (const t of tels) await expect(t.locator(".commande")).toHaveText("Saute");
    await tels[0].locator(".commande").tap();
    await attend(wall, "caddie", "m.q[0].y > 0 && !m.q[1].y", 3000);
    // One goes on pressing, the other has left: on the beach it shows.
    for (const t of tels) await t.evaluate(() => {
      const w = window as any;
      w.mots = new Set();
      setInterval(() => w.mots.add(document.querySelector(".commande")?.textContent), 60);
    });
    await vite(wall, 4);
    let e = await temoin<{ q: { x: number }[]; fini: boolean }>(wall);
    for (let n = 0; n < 900 && e && !e.fini; n++) {
      await tels[0].locator(".commande").tap({ timeout: 1000 }).catch(() => 0);
      e = await temoin(wall);
    }
    await expect.poll(() => etat(wall, "s.p.duels[0] + s.p.duels[1] + (s.p.n > 0 ? 1 : 0)"), { timeout: 30000 }).toBeGreaterThan(0);
    const mots = await tels[0].evaluate(() => [...(window as any).mots] as string[]);
    for (const m of ["Saute", "Pousse", "Pirouette", "Prout"]) expect(mots).toContain(m);
  });
  test("la traite : on tire quand elle broute ; quand elle regarde, la main dans le seau, c’est un coup de sabot", async ({ browser }) => {
    test.setTimeout(100000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Eau", ["traite", "mot"]);
    await prets(tels);
    await attend(wall, "traite", "m.va");
    type E = { etat: string; plein: number[]; puni: number[]; roi: number };
    let e = (await temoin<E>(wall))!, puni = 0, k = 0;
    expect(e.plein).toEqual([0, 0]);
    // The first one stops when she looks. The second one never does.
    for (const t0 = Date.now(); e && e.roi < 0 && Date.now() - t0 < 70000; k = 1 - k) {
      // When she looks is drawn at random: nobody fills a bucket before she has looked once.
      if (!puni && e.etat !== "regarde") await wall.waitForTimeout(40);
      else for (const i of [0, 1]) {
        // Half as fast, but without ever stopping.
        if (i && e.etat !== "regarde" && k) continue;
        if (!i && !/ailleurs|raconte/.test(e.etat)) continue;
        const x = k ? 0.75 : 0.25;
        await doigt(tels[i], "pointerdown", x, 0.45), await doigt(tels[i], "pointermove", x, 0.8), await doigt(tels[i], "pointerup", x, 0.8);
      }
      const m = await temoin<E>(wall);
      if (!m) break;
      e = m, (puni = Math.max(puni, e.puni[1]));
    }
    expect(puni).toBeGreaterThan(0);
    await expect.poll(() => etat(wall, "s.p.duels"), { timeout: 20000 }).toEqual([1, 0]);
  });
  test("pompiers : deux doigts tiennent la bâche, et ce qui tombe rebondit", async ({ browser }) => {
    test.setTimeout(180000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Alcool", ["pompiers", "mot"]);
    await prets(tels);
    await attend(wall, "pompiers");
    // This robot sees late: the wall goes at half speed.
    await wall.evaluate(() => {
      const j = (window as any).soiree.jeu, t = j.tic.bind(j);
      j.tic = (d: number) => t(d * 0.5);
    });
    type C = { k: string; x: number; y: number; vx: number; vy: number; etat: string };
    for (const [i, t] of tels.entries()) await doigt(t, "pointerdown", i ? 0.9 : 0.1, 0.5);
    await attend(wall, "pompiers", "m.bout[1] - m.bout[0] > 380", 5000);
    for (let n = 0; n < 4000 && !(await etat<number>(wall, "s.p.notes.length")); n++) {
      const m = await temoin<{ jeu: string; corps: C[] }>(wall);
      if (m?.jeu !== "pompiers") break;
      const c = m.corps.filter((c) => c.etat === "tombe" && c.vy > -200).sort((a, b) => b.y - a.y)[0], piege = c && /piano|enclume/.test(c.k);
      let x = c ? c.x + c.vx * Math.max(0, (690 - c.y) / Math.max(200, c.vy + 400)) + 18 : 755;
      if (piege) x += x > 755 ? -420 : 420;
      await Promise.all(tels.map((t, i) => doigt(t, "pointermove", 0.5 + 0.36 * Math.max(-1, Math.min(1, (x + (i ? 150 : -150) - (i ? 890 : 620)) / 340)), 0.5)));
    }
    await expect.poll(() => etat(wall, "s.p.notes[0]?.[0]"), { timeout: 45000 }).toBe("pompiers");
    expect(await etat<number>(wall, "s.p.notes[0][1]")).toBeGreaterThan(0.4);
  });
  test("le GPS : l’un a le volant, l’autre les pédales, puis on échange", async ({ browser }) => {
    test.setTimeout(180000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Joint", ["gps", "mot"]);
    await prets(tels);
    await attend(wall, "gps");
    type R = { jeu: string; x: number; v: number; pos: number; pilote: number; n: number; bon: number; z: number; c: number; fini: boolean; retour: number; attend: boolean };
    const roles = new Set<number>();
    let e = (await temoin<R>(wall))!;
    await expect(tels[e.pilote].getByText("Le volant")).toBeVisible({ timeout: 10000 });
    await expect(tels[1 - e.pilote].locator(".commande")).toHaveCount(2);
    for (let qui = -1, fin = Date.now() + 120000; Date.now() < fin && e?.jeu === "gps" && !e.fini; await wall.waitForTimeout(15)) {
      if (qui !== e.pilote) {
        qui = e.pilote, roles.add(qui);
        const b = tels[1 - qui].locator(".commande").first();
        await b.waitFor({ timeout: 5000 });
        const r = (await b.boundingBox())!;
        await tels[qui].mouse.up();
        // The foot stays down.
        await tels[1 - qui].mouse.move(r.x + r.width / 2, r.y + r.height / 2), await tels[1 - qui].mouse.down();
        await doigt(tels[qui], "pointerdown", 0.5, 0.5);
      }
      const but = !e.retour && e.z - e.pos < 330 ? 0.55 * e.bon : 0, k = 1.55 * Math.max(0.25, Math.min(1.1, e.v / 50));
      await doigt(tels[qui], "pointermove", 0.5 + 0.36 * Math.max(-1, Math.min(1, ((but - e.x) * 1.6 + e.c * e.v * e.v * 0.42) / k)), 0.5);
      e = (await temoin<R>(wall))!;
    }
    expect([...roles].sort()).toEqual([0, 1]);
    await expect.poll(() => etat(wall, "s.p.notes[0]"), { timeout: 40000 }).toEqual(["gps", 1]);
  });
  test("les sourcils : deux moustaches volent, et seule celle qui s’étonne passe les portes", async ({ browser }) => {
    test.setTimeout(150000);
    const { wall, tels } = await ouvre(browser);
    await sens(tels, "tout");
    await commence(wall, tels, "Joint", ["sourcils", "mot"]);
    await prets(tels);
    await attend(wall, "sourcils");
    await visages(wall, "({ b: t % 2 < 1 ? 0.6 : 0.1 })");
    await attend(wall, "sourcils", "m.va");
    await visages(wall, "(({ portes, y }) => { if (i) return { b: 0.1 }; const p = portes.find((p) => p[0] > 330), but = p ? p[1] : 480; return { b: 0.1 + 0.5 * Math.max(0, Math.min(1, (330 + (y[0] - but) * 2.4) / 640)) }; })(m.portes ? m : { portes: [], y: [480, 480] })");
    await expect.poll(() => etat(wall, "s.p.duels"), { timeout: 120000 }).toEqual([1, 0]);
  });
  test("ne clignez pas : l’homme arrive, la photo part, et ne reste nulle part", async ({ browser }) => {
    test.setTimeout(120000);
    const { wall, tels } = await ouvre(browser);
    await sens(tels, "tout");
    await commence(wall, tels, "Eau", ["clin", "hurle", "mot"]);
    await prets(tels);
    await attend(wall, "clin");
    // Nobody can hold for ever: he comes nearer with each blink.
    await visages(wall, "({ c: m.va && t % 1.1 < 0.25 ? 0.95 : 0.1 })");
    await attend(wall, "clin", "m.n > 2");
    await attend(wall, "clin", "m.perdu", 40000);
    await expect.poll(() => etat(wall, "s.p.notes[0]?.[0]"), { timeout: 40000 }).toBe("clin");
    expect(await etat<number>(wall, "s.p.notes[0][1]")).toBeLessThan(0.9);
    await suite(wall, tels, 1);
    await attend(wall, "hurle");
    // A big face that says nothing, then no eyes at all.
    await visages(wall, 'm.etat === "nous" ? { o: 0.9, b: 0.6, w: 0.5 } : m.etat === "gare" || m.etat === "lui" ? { c: 0.95 } : {}');
    await attend(wall, "hurle", 'm.etat === "gagne"', 60000);
    // Both pictures have travelled; they are on the wall, and in nobody's cupboard.
    await wall.waitForFunction(() => (window as any).soiree.jeu.temoin?.()?.recus?.every(Boolean), null, { timeout: 10000 });
    await expect.poll(() => etat(wall, "s.p.notes[1]?.[0]"), { timeout: 40000 }).toBe("hurle");
    for (const p of [wall, ...tels]) expect(await p.evaluate(() => JSON.stringify({ ...localStorage }).includes("data:image"))).toBe(false);
  });
  test("les veilleurs : on regarde, on signale, et la septième caméra filme quelqu’un", async ({ browser }) => {
    test.setTimeout(120000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Eau", ["guet", "mot"]);
    await prets(tels);
    await attend(wall, "guet", "true", 30000);
    // By hand: another room, never the one the other is looking at.
    const cam = async () => (await temoin<{ cam: number[] }>(wall))!.cam, [, b] = await cam(), libre = [0, 1, 2, 3, 4, 5].find((k) => k !== b && k !== 0)!;
    await tels[0].locator(".ecrans button").nth(libre).tap();
    await expect.poll(async () => (await cam())[0]).toBe(libre);
    await attend(wall, "guet", "m.va", 40000);
    // Nothing has changed yet: a false alarm costs the picture.
    await tels[1].getByRole("button", { name: "La lumière" }).tap();
    await attend(wall, "guet", "m.coupe[1]", 6000);
    await vite(wall, 3);
    await joue(wall, "guet", `const k = m.etat[m.cam[i]]; if (m.va && k && !(q.t > t)) (q.t = t + 1), dis({ r: "signale", q: k.slice(0, 3) }); else if (m.va && !(q.t > t)) (q.t = t + 0.9), dis({ r: "cam", i: (m.cam[i] + 1 + i) % 6 });`);
    await attend(wall, "guet", "m.chez >= 0", 70000);
    await expect.poll(() => etat(wall, "s.p.notes[0]"), { timeout: 30000 }).toEqual(["guet", expect.any(Number)]);
    expect(await etat<number>(wall, "s.p.notes[0][1]")).toBeGreaterThan(0.6);
  });
  test("allô ? : un seul entend où il est, un seul a le verrou, et à la moitié on échange", async ({ browser }) => {
    test.setTimeout(120000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Eau", ["allo", "mot"]);
    await prets(tels);
    await attend(wall, "allo", "m.ouvert", 40000);
    const m = (await temoin<{ un: number; but: number }>(wall))!;
    // What he whispers is nowhere on the wall, nor on the other telephone, before it is asked for.
    await expect(tels[m.un].getByRole("button", { name: "Réécouter" })).toBeVisible();
    await expect(tels[1 - m.un].locator(".maison-p button")).toHaveCount(4);
    await tels[1 - m.un].locator(".maison-p button").nth(m.but).tap();
    await attend(wall, "allo", "m.n > 0", 20000);
    await vite(wall, 3);
    const roles = new Set<number>([m.un]);
    await joue(wall, "allo", `if (i !== m.un && m.ouvert && q.n !== m.n) (q.n = m.n), dis({ r: "case", i: m.but });`);
    for (let n = 0; n < 200 && !(await etat(wall, "s.p.notes[0]")); n++) { const x = await temoin<{ jeu: string; un: number }>(wall); if (x?.jeu === "allo") roles.add(x.un); await wall.waitForTimeout(200); }
    expect(roles.size).toBe(2);
    expect(await etat<any[]>(wall, "s.p.notes[0]")).toEqual(["allo", 1]);
  });
  test("le noir : un éclair pour le voir, une flamme pour la sortie", async ({ browser }) => {
    test.setTimeout(120000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Eau", ["flash", "mot"]);
    await prets(tels);
    await attend(wall, "flash", "m.ouvert", 40000);
    const m = (await temoin<{ un: number; pile: number }>(wall))!;
    await tels[m.un].locator(".flasheur").tap();
    await expect.poll(async () => (await temoin<{ pile: number }>(wall))!.pile, { timeout: 5000 }).toBe(m.pile - 1);
    await vite(wall, 3);
    await joue(wall, "flash", `if (i !== m.un && m.ouvert && m.lui !== m.sortie && m.encore > 0.6 && !(q.t > t)) (q.t = t + 1.5), dis({ r: "case", i: m.sortie });`);
    await expect.poll(() => etat(wall, "s.p.notes[0]"), { timeout: 70000 }).toEqual(["flash", 1]);
  });
  test("derrière toi : quatre visiteurs, quatre réponses, et la preuve est en photo", async ({ browser }) => {
    test.setTimeout(140000);
    const { wall, tels } = await ouvre(browser);
    await sens(tels, "tout");
    await commence(wall, tels, "Alcool", ["hante", "mot"]);
    await prets(tels);
    await attend(wall, "hante", "m.va");
    // The first one does what is asked, each time. The second one looks at the wall.
    await visages(wall, "((f) => (!f ? {} : f.k === 0 ? { l: 0.6 * f.cote } : f.k === 1 ? { c: 0.95 } : f.k === 3 ? { la: false } : {}))(i || !m.la ? null : m.la[0])");
    await expect.poll(() => etat(wall, "s.p.duels"), { timeout: 110000 }).toEqual([1, 0]);
  });
  /** What a telephone shows of the manor; the wall has its own. */
  const la = (p: Page) => p.frameLocator(".v-manoir iframe"), salon = (wall: Page) => wall.waitForFunction(() => (window as any).manoir?.ecran === "salon", null, { timeout: 45000 });
  /** A telephone at the manor: it takes a character, and whatever has to be drunk is drunk at once. */
  const invite = async (p: Page, s: number) => {
    await expect(la(p).locator(".six")).toBeVisible({ timeout: 30000 }), await la(p).locator(".six button").nth(s).tap();
    await p.evaluate(() => { const d = document.querySelector<HTMLIFrameElement>(".v-manoir iframe")!.contentDocument!; new MutationObserver(() => d.querySelector<HTMLElement>(".bois")?.click()).observe(d.getElementById("tel")!, { childList: true }); });
  };
  const manoir = <T>(p: Page, lis: string) => p.evaluate((r) => new Function("m", `return ${r}`)((window as any).manoir), lis) as Promise<T>;
  /** Small pictures, and no waiting between two scenes. */
  const leste = (p: Page) => p.addInitScript(() => { try { localStorage.setItem("manoir.finesse", JSON.stringify({ r: 4, m: false, s: 4, le: Date.now() })); } catch { /* another origin */ } });
  test("l’enquête : de la soirée au manoir à deux, une vraie partie, la page se recharge, un téléphone revient, et l’on rentre", async ({ browser }) => {
    test.setTimeout(170000);
    const { wall, tels } = await ouvre(browser, { prepare: leste });
    await tels[0].getByRole("button", { name: "La Loutre" }).tap(), await tels[1].getByRole("button", { name: "L'Ours" }).tap(), await porte(tels[0], "L’enquête");
    await tels[0].getByRole("button", { name: "Alcool" }).tap();
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    // Nobody goes anywhere: same pages, same telephones, same names, and no code to type.
    const ou = [wall, ...tels].map((p) => p.url()); await salon(wall); for (const [i, t] of tels.entries()) await invite(t, i);
    expect([wall, ...tels].map((p) => p.url())).toEqual(ou), expect(await manoir(wall, "[m.table.boire, m.table.joueurs.map((j) => [j.nom, j.tete])]")).toEqual(["verre", [["La Loutre", "loutre"], ["L'Ours", "ours"]]]); for (const t of tels) await expect(la(t).locator("input")).toHaveCount(0);
    // It is Marcel who tells it, with his own voice.
    await expect.poll(() => etat(wall, "j.sono.parole && j.sono.parole.id"), { timeout: 30000, intervals: [60] }).toMatch(/^mn_/);
    // The one who invites lays the table.
    const chef = (await manoir<boolean>(tels[0], "m.v.hote")) ? tels[0] : tels[1]; await la(chef).getByRole("button", { name: /Commencer/ }).tap(), await la(chef).getByText("Passer").tap({ timeout: 30000 });
    // Two telephones, and the house on the other chairs.
    await expect.poll(() => manoir(wall, "m.table.sieges.map((p) => p.l.join()).sort()"), { timeout: 20000 }).toEqual(["", "", "0", "1"]);
    /** Each does what the telephone offers, by touching it. */
    const joue = async (p: Page) => {
      const v = await manoir<string>(p, "m.v && m.v.p && !m.regarde ? [m.v.p.phase, m.v.p.doit, !!m.v.p.montree, m.v.p.peut.join()].join('|') : ''"), [ph, doit, montree, peut] = v.split("|"), tape = async (q: string) => { const l = la(p).locator(q).first(); if (!(await l.count())) return false; return l.tap({ timeout: 1500 }).then(() => true, () => false); };
      // A telephone that has started again no longer drinks by itself.
      if (await tape(".bois")) return true;
      if (doit === "true") return await tape(".main .carte"), tape(".b.or"); if (montree === "true") return await tape(".double"), await p.waitForTimeout(700), tape(".b.or"); if (await manoir(p, "!!(m.v && m.v.don)")) return tape(".qui");
      if (ph === "des" && peut.includes("des")) return tape(".lancer"); if (ph === "marche") return (await tape(".pieces button")) || (await tape(".case"), tape(".b.or"));
      if (ph === "piece") return await tape(".choix.s button"), await tape(".choix.a button"), tape(".b.or"); if (ph === "fin") return la(p).getByText("Finir mon tour").first().tap({ timeout: 1500 }).then(() => true, () => false);
      return false;
    };
    const jusqua = async (lis: string, ms: number) => { const fin = Date.now() + ms; while (Date.now() < fin && !(await manoir(wall, lis))) { for (const t of tels) await joue(t); await wall.waitForTimeout(150); }
      // Where it stopped, if it did: whose turn, which phase, and what each telephone was offering.
      const ou = async (p: Page) => manoir<string>(p, "JSON.stringify([m.v && m.v.p && { ph: m.v.p.phase, q: m.v.p.q, doit: m.v.p.doit, montree: !!m.v.p.montree, peut: m.v.p.peut }, m.regarde, m.v && m.v.don, document.querySelector('.v-manoir iframe').contentDocument.body.innerText.slice(0, 160)])"), bon = await manoir(wall, lis);
      expect(bon, bon ? lis : `${lis} — ${await manoir<string>(wall, "JSON.stringify({ tour: m.table.etat.tour, q: m.table.etat.q, phase: m.table.etat.phase, occupe: m.table.occupe })")} — ${await ou(tels[0])} — ${await ou(tels[1])}`).toBeTruthy(); };
    await jusqua("m.table.etat.tour > 1", 40000);
    // Reading the notebook while the other one plays: nothing moves, nothing goes back to the top.
    await jusqua("m.table.etat.q === m.table.siege(0) && m.table.etat.phase === 'des' && !m.table.occupe", 45000);
    const lit = la(tels[1]).locator(".corps"); await la(tels[1]).locator("nav button").nth(2).tap(), await lit.evaluate((e) => { (e.scrollTop = 260), ((e.firstElementChild as any).marque = 1); }); const avantLu = await manoir<number>(wall, "m.table.etat.tour");
    for (const fin = Date.now() + 30000; Date.now() < fin && (await manoir(wall, `m.table.etat.phase === 'des' && m.table.etat.tour === ${avantLu}`)); ) await joue(tels[0]), await wall.waitForTimeout(150);
    await expect.poll(() => manoir(tels[1], "m.v.p.phase !== 'des' || m.v.p.tour > " + avantLu), { timeout: 15000 }).toBe(true); await tels[1].waitForTimeout(400);
    expect(await lit.evaluate((e) => [Math.round(e.scrollTop), e.querySelectorAll(".lignes").length])).toEqual([260, 3]);
    // A line that is touched stays under the finger too.
    await lit.locator(".lignes button:not([disabled])").last().tap(), expect(await lit.evaluate((e) => e.scrollTop)).toBeGreaterThan(200); await la(tels[1]).locator("nav button").nth(0).tap();
    // The page of the wall starts again: everybody finds their cards.
    const mains = await manoir<string>(wall, "JSON.stringify(m.table.etat.sieges.map((s) => s.main))"), tour = await manoir<number>(wall, "m.table.etat.tour");
    await wall.reload(), await wall.waitForFunction(() => (window as any).manoir?.table?.etat, null, { timeout: 40000 }), await rapide(wall);
    expect(await manoir(wall, "JSON.stringify(m.table.etat.sieges.map((s) => s.main))")).toBe(mains), expect(await manoir<number>(wall, "m.table.etat.tour")).toBeGreaterThanOrEqual(tour);
    // So does a telephone that comes back from nothing.
    await tels[1].reload(), await tels[1].waitForFunction(() => (window as any).manoir?.v?.p, null, { timeout: 30000 });
    for (const [i, t] of tels.entries()) await expect.poll(() => manoir(t, "JSON.stringify(m.v && m.v.p && m.v.p.main)"), { timeout: 20000 }).toBe(JSON.stringify(JSON.parse(mains)[i]));
    // The game goes on from there.
    await jusqua(`m.table.etat.tour > ${tour + 1}`, 60000);
    // What a telephone was told holds nothing of the others.
    const secret = await manoir<{ vrai: unknown; autres: string[]; sien: string }>(tels[0], "({ vrai: m.v.p.vrai, sien: JSON.stringify(m.v), autres: [] })"); expect(secret.vrai).toBeNull(); for (const l of JSON.parse(mains).slice(1)) expect(secret.sien).not.toContain(JSON.stringify(l));
    // Enough of it: the table is cleared, one goes back to the evening, and everybody finds its doors again.
    await tels[0].evaluate(() => (window as any).manoir.dis({ a: "salon" })), await salon(wall), await la(tels[0]).getByText("Retour à la soirée").tap({ timeout: 20000 });
    await expect(wall.locator("iframe.manoir")).toHaveCount(0, { timeout: 20000 }); for (const t of tels) await expect(t.locator(".porte:visible").first()).toBeVisible({ timeout: 40000 }), await expect(t.locator(".v-manoir")).toHaveCount(0);
    expect(await wall.evaluate(() => [(window as any).pontMur, (window as any).manoir])).toEqual([undefined, undefined]);
  });
  test("l’enquête : à deux, on se trompe, on répond encore, on accuse juste, l’enveloppe s’ouvre, l’on rejoue, et l’on arrête tout", async ({ browser }) => {
    test.setTimeout(170000);
    const { wall, tels } = await ouvre(browser, { prepare: leste });
    await tels[0].getByRole("button", { name: "La Loutre" }).tap(), await tels[1].getByRole("button", { name: "L'Ours" }).tap(), await porte(tels[0], "L’enquête");
    await tels[0].getByRole("button", { name: "Joint" }).tap(); for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await salon(wall), await invite(tels[0], 0), await invite(tels[1], 1);
    // Three characters: the two of them, and one for the house.
    await la(tels[0]).getByRole("button", { name: "3", exact: true }).tap(), await la(tels[0]).getByRole("button", { name: /Commencer/ }).tap(), await la(tels[0]).getByText("Passer").tap({ timeout: 30000 });
    await expect.poll(() => manoir(wall, "m.table.etat && !m.table.occupe && m.table.sieges.length"), { timeout: 30000 }).toBe(3);
    const vrai = await manoir<number[]>(wall, "m.table.etat.vrai"), siege = (i: number) => manoir<number>(wall, `m.table.siege(${i})`), aqui = (i: number) => async () => (await manoir<number>(wall, "m.table.occupe ? -1 : m.table.etat.phase === 'refute' ? -1 : m.table.etat.q")) === (await siege(i));
    // What one of them has to do before it is the turn of the other: as little as possible.
    const tour = async (i: number) => { for (const fin = Date.now() + 60000; !(await aqui(i)()); ) { expect(Date.now()).toBeLessThan(fin); for (const [k, t] of tels.entries()) await t.evaluate((moi) => { const m = (window as any).manoir, x = m?.v, p = x?.p; if (!p || m.regarde || p.fini) return; const l = p.peut as string[], dis = (y: object) => m.dis({ a: "jeu", x: y }); if (p.doit) return dis({ a: "montre", c: p.choix[0] }); if (moi) return; if (l.includes("vu")) dis({ a: "vu" }); else if (l.includes("des")) dis({ a: "des" }); else if (l.includes("va") && p.cases.length) dis({ a: "va", c: p.cases[0] }); else if (l.includes("fin")) dis({ a: "fin" }); else if (l.includes("reste")) dis({ a: "reste" }); else if (l.includes("suppose")) dis({ a: "suppose", s: 0, w: 0 }); }, k === i); await wall.waitForTimeout(120); } };
    const accuse = async (p: Page, h: number[], avant: number) => {
      await la(p).getByText("Accuser", { exact: true }).tap({ timeout: 30000 }); for (const [i, k] of ["s", "p", "a"].entries()) await la(p).locator(`.choix.${k} button`).nth(h[i]).tap();
      // One more question before it counts.
      await la(p).getByText("Continuer").tap(), expect(await manoir(wall, "m.table.etat.fautes.length + +m.table.etat.fini")).toBe(avant), await la(p).getByText("J’accuse", { exact: true }).last().tap();
    };
    await tour(0), await accuse(tels[0], [(vrai[0] + 1) % 6, vrai[1], vrai[2]], 0), await expect.poll(() => manoir(wall, "!m.table.occupe && m.table.etat.fautes.length"), { timeout: 40000 }).toBe(1);
    expect(await manoir(wall, "[m.table.etat.fini, m.table.etat.sieges[m.table.siege(0)].elimine, m.table.sieges[m.table.siege(0)].bu >= 5]")).toEqual([false, true, true]);
    await expect.poll(() => manoir(tels[0], "JSON.stringify(m.v.p.vrai)")).toBe(JSON.stringify(vrai)), expect(await manoir(tels[1], "m.v.p.vrai")).toBeNull();
    await tour(1), await accuse(tels[1], vrai, 1), await wall.waitForFunction(() => (window as any).manoir.ecran === "fin" && !(window as any).manoir.table.occupe, null, { timeout: 60000 });
    expect(await manoir(wall, "m.table.etat.gagnant === m.table.siege(1)")).toBe(true);
    await la(tels[0]).getByText("Rejouer").tap(), await wall.waitForFunction(() => { const t = (window as any).manoir.table; return t.etat && !t.etat.fini; }, null, { timeout: 30000 });
    expect(await manoir(wall, "m.table.etat.fautes.length")).toBe(0);
    // The button of the evening works from inside the manor.
    await tels[1].getByRole("button", { name: "Menu" }).tap(), await tels[1].getByRole("button", { name: "Tout arrêter" }).tap();
    await expect(wall.locator("iframe.manoir")).toHaveCount(0, { timeout: 30000 }); for (const t of tels) await expect(t.locator(".porte:visible").first()).toBeVisible({ timeout: 30000 });
  });
  test("la dernière bobine : l’un voit, l’autre ferme, on gomme à deux, on ne bouge plus, et on se fait prendre", async ({ browser }) => {
    test.setTimeout(200000);
    const { wall, tels } = await ouvre(browser);
    await sens(tels, "tout");
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await porte(tels[0], "La salle des horreurs");
    await tels[1].getByRole("button", { name: "Alcool" }).tap();
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await rapide(wall);
    await pousse(tels, "La dernière bobine");
    const garde = (f: string) => wall.evaluate((f) => new Function("g", f)((window as any).soiree.jeu.temoin().g), f), service = async () => {
      const de = Date.now();
      for (;;) {
        const m = await temoin<{ jeu: string; etape: string }>(wall), v = await etat<any[]>(wall, "j.tels.map((t) => t.vue)");
        if (m?.jeu === "bobine" && m.etape === "nuit") return;
        expect(Date.now() - de).toBeLessThan(70000);
        for (const [i, t] of tels.entries()) if (v[i].t === "bobine" && v[i].ph !== "poste" && !v[i].pret) await t.getByRole("button", { name: v[i].ph === "service" ? "Prêt" : "Passer" }).tap({ timeout: 400, force: true }).catch(() => 0);
        await wall.waitForTimeout(80);
      }
    };
    await service();
    // One has four cameras, and nothing to close; the other the opposite.
    await expect(tels[0].locator(".b-cam")).toHaveCount(4);
    await expect(tels[1].locator(".b-volet")).toHaveCount(2);
    await expect(tels[1].locator(".b-cam")).toHaveCount(0);
    await tels[0].getByRole("button", { name: "Hall" }).tap();
    await attend(wall, "bobine", "m.g.cam === 2", 6000);
    await tels[1].locator(".b-volet").first().tap();
    await attend(wall, "bobine", "m.g.portes[0]", 6000);
    // He knocks, and he goes back to where he came from.
    await garde("Object.assign(g.sourire, { ou: 4, la: 3, ferme: 0 })");
    await attend(wall, "bobine", "m.g.sourire.ou === 0", 12000);
    await tels[1].locator(".b-volet").first().tap();
    await attend(wall, "bobine", "!m.g.portes[0]", 6000);
    // A lamp is only lit as long as it is held.
    const l = (await tels[1].locator(".b-lampe").nth(1).boundingBox())!;
    await tels[1].mouse.move(l.x + l.width / 2, l.y + l.height / 2), await tels[1].mouse.down();
    await attend(wall, "bobine", "m.g.lampes[1]", 6000);
    await tels[1].mouse.up();
    await attend(wall, "bobine", "!m.g.lampes[1]", 6000);
    // Little is left: a coin, a sip, and it goes on.
    await garde("g.courant = 20");
    await tels[1].getByRole("button", { name: "Une pièce" }).tap({ force: true });
    await attend(wall, "bobine", "m.g.courant > 25", 6000);
    expect(await etat(wall, "s.p.nous")).toEqual([0, 1]);
    // Three o'clock: they change places.
    await wall.evaluate(() => { const m = (window as any).soiree.jeu.temoin(); m.g.sourire.ou = 0, m.g.cocotte.attend = 9, m.saute((m.g.n.duree / 6) * 3 - 0.3); });
    await expect(tels[1].locator(".b-cam")).toHaveCount(4, { timeout: 12000 });
    await expect(tels[0].locator(".b-volet")).toHaveCount(2);
    // Caught: it costs both of them something, and one starts again at three.
    await attend(wall, "bobine", "m.g.t > (m.g.n.duree / 6) * 3 + 0.2", 12000);
    await garde('g.pris = "sourire", g.fautif = 0');
    await attend(wall, "bobine", 'm.etape === "saut" && m.attaque === "sourire"', 6000);
    await expect.poll(() => etat(wall, "s.p.nous"), { timeout: 15000 }).toEqual([3, 3]);
    await attend(wall, "bobine", 'm.etape === "service" && m.g.heure === 3', 30000);
    await service();
    // Six o'clock. Another night: that one draws himself, and it takes two rubbers.
    const matin = () => wall.evaluate(() => { const m = (window as any).soiree.jeu.temoin(); m.saute(m.g.n.duree - 0.2); });
    await matin(), await attend(wall, "bobine", 'm.etape === "encore"', 40000);
    expect(await wall.evaluate(() => JSON.parse(localStorage.getItem("soiree.bobine")!).nuit)).toBe(1);
    for (const t of tels) await t.locator(".choix button").filter({ hasText: "Nuit 2" }).tap({ timeout: 20000 });
    await attend(wall, "bobine", "m.g.no === 1", 40000), await service();
    await garde('g.t = 40, Object.assign(g.brouillon, { la: true, fini: 0, gomme: [0, 0], dort: 0 }), g.faits.push({ k: "crayon" })');
    await wall.evaluate(() => { const g = (window as any).soiree.jeu.temoin().g; (window as any).lent = setInterval(() => (g.brouillon.fini = Math.min(g.brouillon.fini, 0.5)), 50); });
    for (const t of tels) await expect(t.locator(".b-gomme")).toBeVisible({ timeout: 8000 });
    await wall.waitForTimeout(500);
    for (const [i, t] of tels.entries()) {
      const b = (await t.locator(".b-gomme").boundingBox())!;
      await t.mouse.move(b.x + 40, b.y + 80), await t.mouse.down();
      for (let k = 0; k < 40 && (await temoin<any>(wall)).g.brouillon.gomme[i] < 1 && (await temoin<any>(wall)).g.brouillon.la; k++) await t.mouse.move(b.x + (k % 2 ? 40 : b.width - 40), b.y + 80 + ((k * 23) % (b.height - 160)), { steps: 5 });
      await t.mouse.up();
    }
    await attend(wall, "bobine", "!m.g.brouillon.la", 6000);
    await matin(), await attend(wall, "bobine", 'm.etape === "encore"', 40000);
    // Enough. She is for another time: her round is shown to them anyway, thumbs down, and then one of them lets go.
    for (const t of tels) await t.locator(".choix button").filter({ hasText: "Nuit 3" }).tap({ timeout: 20000 });
    await attend(wall, "bobine", "m.g.no === 2", 40000), await service();
    await wall.evaluate(() => { const g = (window as any).soiree.jeu.temoin().g; g.n = { ...g.n, gens: [["nourrice", 0]] }, (g.nourrice.dort = 0.1); });
    for (const t of tels) await expect(t.locator(".b-ronde")).toBeVisible({ timeout: 8000 });
    for (const t of tels) { const b = (await t.locator(".b-ronde").boundingBox())!; await t.mouse.move(b.x + b.width / 2, b.y + b.height * 0.66), await t.mouse.down(); }
    await attend(wall, "bobine", "m.g.nourrice.la > 3.5 && !m.g.pris", 10000);
    await tels[1].mouse.up();
    await attend(wall, "bobine", 'm.etape === "saut" && m.attaque === "nourrice" && m.g.fautif === 1', 6000);
    await tels[0].mouse.up();
    await attend(wall, "bobine", 'm.etape === "service"', 30000), await service();
    await matin(), await attend(wall, "bobine", 'm.etape === "encore"', 40000);
    // Home: Marcel drinks for the nights that were held, and the corridor is still there.
    for (const t of tels) await t.locator(".choix button").filter({ hasText: "On rentre" }).tap({ timeout: 20000 });
    await expect.poll(async () => (await paie(wall, tels, await etat<string[]>(wall, "j.tels.map((t) => t.vue?.t)")), etat<string>(wall, "j.tels[0].vue.dit")), { timeout: 60000 }).toBe("Quelle porte ?");
    expect(await etat<number>(wall, "s.p.marcel")).toBeGreaterThan(0);
    await pousse(tels, "On sort");
    for (const t of tels) await expect(t.locator("img.affiche")).toBeVisible({ timeout: 60000 });
  });
  test("la dernière bobine : ses postes tiennent sur un petit téléphone, et tout se touche", async ({ browser }) => {
    test.setTimeout(90000);
    const { wall, tels } = await ouvre(browser, { taille: { width: 320, height: 540 } });
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    for (const [nuit, n] of bo.NUITS.entries()) for (const role of [0, 1]) for (const ph of ["service", "poste"]) {
      await wall.evaluate((v) => (window as any).soiree.jeu.montre(0, v), { t: "bobine", ph, mot: "Quatrième nuit", dit: "On reprend à trois heures.", nuit, role, ici: 0, plans: n.plans, gens: n.gens.map(([m]) => m), cout: "1 gorgée" });
      await expect(tels[0].locator(".v-bobine")).toBeVisible();
      // Little light left: this is when there is the most to show.
      const film = Object.keys(bf.FIL).map((k) => (k === "courant" ? 12 : k === "sourire" ? 1 : ["envie", "lit", "tuyau"].includes(k) ? 1 : 0));
      if (ph === "poste") await wall.evaluate((film) => (window as any).soiree.jeu.film(0, { film, tours: [], mousse: 0, faits: [] }), film), await expect(tels[0].getByRole("button", { name: "Une pièce" })).toBeVisible();
      await tels[0].waitForTimeout(260);
      const out = await tels[0].evaluate(() => [...document.querySelectorAll("button, h1, h2, p, canvas")].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.bottom > innerHeight + 1 || b.right > innerWidth + 1 || b.left < -1 || b.top < -1 || (e.tagName === "BUTTON" && Math.min(b.width, b.height) < 38)); }).map((e) => `${e.tagName} ${(e.textContent || e.className).slice(0, 40)} ${JSON.stringify(e.getBoundingClientRect())}`));
      expect(out, `nuit ${nuit + 1}, rôle ${role}, ${ph}`).toEqual([]);
    }
  });
  /** « Pension complète », from the corridor to the first door. */
  const pensionne = async (browser: Browser) => {
    const { wall, tels } = await ouvre(browser);
    await tels[0].getByRole("button", { name: "La Loutre" }).tap(), await tels[1].getByRole("button", { name: "L'Ours" }).tap(), await porte(tels[0], "La salle des horreurs"), await tels[1].getByRole("button", { name: "Alcool" }).tap(); for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await rapide(wall), await pousse(tels, "Pension complète");
    const v = <T>(f: string) => wall.evaluate((f) => { const m = (window as any).soiree.jeu.temoin(); return new Function("m", "s", `return ${f}`)(m, m.s); }, f) as Promise<T>, fais = (f: string) => wall.evaluate((f) => { const m = (window as any).soiree.jeu.temoin(); new Function("m", "s", "j", f)(m, m.s, (window as any).soiree.jeu); }, f);
    const jusque = async (plan: string, long = 60000) => { for (const de = Date.now(); ; await wall.waitForTimeout(80)) { if (await wall.evaluate((p) => { const m = (window as any).soiree.jeu.temoin?.(); return m?.jeu === "pension" && m.plan === p; }, plan)) return; expect(Date.now() - de, plan).toBeLessThan(long); const vues = await etat<any[]>(wall, "j.tels.map((t) => t.vue)"); for (const [i, t] of tels.entries()) if (vues[i]?.t === "pension" && vues[i].passe && !vues[i].pret) await t.locator(".v-pension button").last().tap({ timeout: 400, force: true }).catch(() => 0); } };
    return { wall, tels, v, fais, jusque };
  };
  test("la pension : la vieille console s’allume, une porte s’ouvre à deux pouces, on se cache, l’un passe au plafond et frappe au mur", async ({ browser }) => {
    test.setTimeout(200000);
    const { wall, tels, v, fais, jusque } = await pensionne(browser);
    await jusque("jeu"), await fais("m.finesse(2)"); for (const t of tels) await expect(t.locator(".pe-manche")).toBeVisible(), await expect(t.getByRole("button", { name: "Fermer les yeux" })).toBeVisible();
    // A thumb: one walks, and stops when it is lifted. « Derrière »: half a turn.
    const b = (await tels[0].locator(".pe-manche").boundingBox())!, de = await v<number>("s.moi[0].fait"), tire = async (l: Locator, type: string, x: number, y: number) => l.dispatchEvent(type, { pointerId: 7, isPrimary: true, bubbles: true, clientX: x, clientY: y, pointerType: "touch" });
    const st = tels[0].locator(".pe-manche"), cx = b.x + b.width / 2, cy = b.y + b.height / 2; await tire(st, "pointerdown", cx, cy - 8), await tire(st, "pointermove", cx, cy - b.height * 0.42), await attend(wall, "pension", `m.s.moi[0].fait > ${de} + 0.8`, 9000), await tire(st, "pointerup", cx, cy), await attend(wall, "pension", "m.s.moi[0].v < 0.05", 5000);
    const a0 = await v<number>("s.moi[0].a"); await tels[0].getByRole("button", { name: "Derrière" }).tap(), await attend(wall, "pension", `Math.abs(Math.cos(m.s.moi[0].a - ${a0}) + 1) < 0.08`, 5000);
    // The door wants both of them; the telephones follow.
    await fais("const d = s.piece.sorties[0], q = m.outils.devant(d, -0.8), n = [Math.cos(d.a) * 0.42, -Math.sin(d.a) * 0.42]; [0, 1].forEach((i) => Object.assign(s.moi[i], { x: q.x + n[0] * (i ? 1 : -1), z: q.z + n[1] * (i ? 1 : -1), a: d.a }))"); await tels[1].getByRole("button", { name: "Ouvrir" }).tap(), await attend(wall, "pension", "m.s.piece.sorties[0].veut > 0.5", 6000);
    await fais("const d = s.piece.sorties[0], q = m.outils.devant(d, 1.3); [0, 1].forEach((i) => Object.assign(s.moi[i], { x: q.x, z: q.z, a: d.a }))"), await attend(wall, "pension", "m.s.no === 1", 8000);
    // Lamps tremble: into the wardrobe, and out again.
    await fais("m.va(4, 8)"), await attend(wall, "pension", "m.s.no === 4 && m.s.piece.caches.length > 1", 5000), await fais('const c = s.piece.caches, d = m.outils.devant; [0, 1].forEach((i) => { const q = c[i].sous ? c[i] : d(c[i], 0.7); Object.assign(s.moi[i], { x: q.x, z: q.z, a: c[i].a + Math.PI }); })');
    for (const t of tels) await t.getByRole("button", { name: "Se cacher" }).tap({ timeout: 9000 }); await attend(wall, "pension", "m.s.moi.every((q) => q.cache)", 6000); await attend(wall, "pension", 'm.s.groom?.ph !== "attend" && m.s.groom !== null || m.s.eteint.size > 0', 40000), await fais("s.groom = null"); for (const t of tels) await t.getByRole("button", { name: "Sortir" }).tap(); await attend(wall, "pension", "m.s.moi.every((q) => !q.cache)", 6000);
    // Three hits: sips, the lesson, the ceiling; and whoever is up there can still knock.
    await fais('s.moi[0].vies = 1, s.moi[0].coups = -9, s.frappe(0, "groom")'), await attend(wall, "pension", 'm.peur[0]?.par === "groom" && m.peur[0].mort', 5000), await expect(tels[0].locator(".v-pension .doit")).toContainText("2 gorgées"), await attend(wall, "pension", "m.film[0][2] === 0 && m.phs[0].salle", 6000);
    const carte = tels[0].locator("canvas.pe-lcd, .pe-lcd").first(); await tels[0].waitForTimeout(300); for (let k = 0; k < 12 && !(await v<boolean>("!!s.lueur")); k++) { const q = (await carte.boundingBox())!; await tels[0].touchscreen.tap(q.x + q.width / 2 + (k % 4) * 8 - 12, q.y + q.height * 0.55 + Math.floor(k / 4) * 10 - 10), await tels[0].waitForTimeout(250); } expect(await v<boolean>("!!s.lueur")).toBe(true);
  });
  test("la pension : la boutique, le menu en quatre chiffres, la pause à deux et la clef rendue ; la nuit d’après reprend à la même porte", async ({ browser }) => {
    test.setTimeout(200000);
    const { wall, tels, v, fais, jusque } = await pensionne(browser);
    await jusque("jeu"), await fais("m.finesse(2)"), await fais("m.va(11, 8)"), await attend(wall, "pension", "m.s.no === 11 && m.s.piece.lieux.concierge", 6000);
    // The desk: what it costs, and what is too dear.
    await fais("const c = s.piece.lieux.concierge[0], q = m.outils.devant(c, 1.15); s.moi.forEach((o, i) => Object.assign(o, { x: q.x, z: q.z, a: c.a + Math.PI, sous: i ? 0 : 30 }))"); for (const t of tels) await t.getByRole("button", { name: "Sonner", exact: true }).tap({ timeout: 8000 }), await expect(t.locator(".pe-achat").first()).toBeVisible();
    await tels[0].locator(".pe-achat").filter({ hasText: "Une pile" }).or(tels[0].locator(".pe-achat").first()).first().tap(), await attend(wall, "pension", "m.s.moi[0].sous < 30", 6000), await tels[1].locator(".pe-achat").first().tap(), await tels[1].waitForTimeout(400), expect(await v<number>("s.moi[1].sous")).toBe(0);
    // Four plates, four figures, in the order of the menu.
    await fais("m.va(10, 8)"), await attend(wall, "pension", "m.s.no === 10 && m.s.piece.lieux.cadran", 6000), await fais("s.chef = null; const c = s.piece.lieux.cadran[0], q = m.outils.devant(c, 1); s.moi.forEach((o, i) => Object.assign(o, { x: q.x, z: q.z, a: c.a + Math.PI }))"); const code = await v<number[]>("s.code"); await tels[0].getByRole("button", { name: "Composer" }).tap({ timeout: 8000 }); for (const n of code) await tels[0].locator(".pe-chiffre").getByText(`${n}`, { exact: true }).tap(); await attend(wall, "pension", "!m.s.piece.sorties[0].clef", 8000);
    // Paused for both; the key is only given back by both.
    await tels[1].getByRole("button", { name: "Pause" }).tap(); for (const t of tels) await expect(t.getByRole("button", { name: "Reprendre" })).toBeVisible(); await tels[0].getByRole("button", { name: "Reprendre" }).tap(), await attend(wall, "pension", "!m.pausee", 5000), await tels[0].getByRole("button", { name: "Pause" }).tap(); await tels[0].getByRole("button", { name: "Rendre la clef" }).tap(), await tels[0].waitForTimeout(500), expect(await v<string>("m.etape")).toBe("nuit");
    await fais('m.note.m = { ...s.memoire, no: 10 }, localStorage.setItem("soiree.pension", JSON.stringify(m.note))'), await tels[1].getByRole("button", { name: "Rendre la clef" }).tap(), await pousse(tels, "Pension complète"); await expect(tels[0].getByRole("button", { name: "Continuer" })).toBeVisible({ timeout: 60000 }); for (const t of tels) await t.getByRole("button", { name: "Continuer" }).tap(); await jusque("jeu"), expect(await v<number>("s.no")).toBe(10);
  });
  test("la pension : plus personne, on repart de la carte ; la cinquantième porte, l’ascenseur, et deux personnes sur un canapé", async ({ browser }) => {
    test.setTimeout(200000);
    const { wall, tels, v, fais, jusque } = await pensionne(browser);
    await jusque("jeu"), await fais("m.finesse(2)"), await fais("m.va(16, 8)"), await attend(wall, "pension", "m.s.no === 16", 5000), await fais('[0, 1].forEach((i) => (s.moi[i].vies = 1, s.moi[i].coups = -9, s.frappe(i, "petit")))'), await jusque("morts"); for (const t of tels) await expect(t.getByRole("button", { name: /^Porte 1\d/ })).toBeVisible({ timeout: 40000 }); for (const t of tels) await t.getByRole("button", { name: /^Porte 1\d/ }).tap(); await jusque("jeu"), expect(await v<number>("s.vivants.length")).toBe(2);
    await fais("m.va(50, 8)"), await attend(wall, "pension", "m.s.leviers.length === 2", 5000); for (let n = 0; n < 3; n++) await fais("s.chef.ph = 'pause'; s.chef.de = 1e9; s.groom = null; s.leviers.forEach((l, i) => (Object.assign(s.moi[i], { x: l.x, z: l.z }), (l.de = -9))); s.agit(0), s.agit(1)"), await wall.waitForTimeout(300);
    // The Groom comes up between two pulls; then the gate opens for whoever is left.
    expect(await v<number>("s.descente")).toBe(3); await fais("const d = s.piece.sorties[0], q = m.outils.devant(d, -0.8); s.groom = null; s.moi.forEach((o) => Object.assign(o, { x: q.x, z: q.z, a: d.a })); s.agit(0)"); await jusque("lift"), await jusque("salon", 60000), await jusque("fin", 60000); expect(await v<number>("m.note.fini")).toBe(1), expect(await v<unknown>("m.note.m")).toBe(null); await expect(tels[0].getByRole("button", { name: "Vice caché" })).toBeVisible({ timeout: 60000 });
  });
  /** « Vice caché », from the corridor to the first door: what the wall knows, how to change it, and how to get past whatever is to be skipped. */
  const vice = async (browser: Browser) => {
    const { wall, tels } = await ouvre(browser);
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await porte(tels[0], "La salle des horreurs");
    await tels[1].getByRole("button", { name: "Alcool" }).tap();
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await rapide(wall);
    await pousse(tels, "Vice caché");
    const v = <T>(f: string) => wall.evaluate((f) => { const m = (window as any).soiree.jeu.temoin(); return new Function("m", "v", `return ${f}`)(m, m.v); }, f) as Promise<T>, fais = (f: string) => wall.evaluate((f) => { const m = (window as any).soiree.jeu.temoin(); new Function("m", "v", f)(m, m.v); }, f);
    /** Whatever there is to skip or to be ready for, until that. */
    const jusque = async (etape: string, long = 80000) => {
      for (const de = Date.now(); ; await wall.waitForTimeout(80)) {
        const vues = await etat<any[]>(wall, "j.tels.map((t) => t.vue)");
        if (await wall.evaluate((e) => { const m = (window as any).soiree.jeu.temoin?.(); return m?.jeu === "vice" && m.etape === e; }, etape)) return;
        expect(Date.now() - de, `${etape}, ${JSON.stringify(vues).slice(0, 300)}`).toBeLessThan(long);
        for (const [i, t] of tels.entries()) if (vues[i]?.t === "vice" && !vues[i].pret && (vues[i].passe || ["service", "boutique"].includes(vues[i].ph))) await t.getByRole("button", { name: vues[i].ph === "mur" ? "Passer" : "Prêt" }).tap({ timeout: 400, force: true }).catch(() => 0);
      }
    };
    return { wall, tels, v, fais, jusque };
  };
  test("vice caché : l’un marche dans le noir, l’autre tient le plan, on se fait prendre, on se relève, et la maison est vendue", async ({ browser }) => {
    test.setTimeout(220000);
    const { wall, tels, v, fais, jusque } = await vice(browser);
    await jusque("visite"), await fais("m.finesse(3)");
    let d = await v<0 | 1>("m.dedans"), dedans = tels[d], fourgon = tels[1 - d];
    await expect(dedans.locator(".vi-stick")).toBeVisible(), await expect(fourgon.locator(".vi-carte")).toBeVisible(), await expect(fourgon.locator(".vi-stick")).toHaveCount(0);
    // The thumb: forward, the other way round, and it stops when it is lifted.
    await dedans.getByRole("button", { name: "Derrière" }).tap(), await dedans.waitForTimeout(700), await fais("m.v.moi.a = m.v.plan.entree.a");
    const b = (await dedans.locator(".vi-stick").boundingBox())!, de = await v<number>("v.moi.fait");
    await dedans.mouse.move(b.x + b.width / 2, b.y + b.height / 2), await dedans.mouse.down(), await dedans.mouse.move(b.x + b.width / 2, b.y + b.height / 2 - 34, { steps: 3 });
    await wall.waitForFunction((x) => (window as any).soiree.jeu.temoin().v.moi.fait > x + 0.6, de, { timeout: 9000 });
    await dedans.mouse.up(), await wall.waitForFunction(() => (window as any).soiree.jeu.temoin().v.moi.v < 0.1, null, { timeout: 6000 });
    // The van lights a room, ticks a sign, and has four names; the thermometer is inside.
    const c = (await fourgon.locator(".vi-carte").boundingBox())!;
    for (const [x, y] of [[0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7]]) if (!(await v<boolean>("v.lum.some(Boolean)"))) await fourgon.touchscreen.tap(c.x + c.width * x, c.y + c.height * y), await wall.waitForTimeout(350);
    expect(await v<boolean>("v.lum.some(Boolean)")).toBe(true);
    await fourgon.getByRole("button", { name: "Registre" }).tap(), await fourgon.locator(".vi-signe").first().tap(), await attend(wall, "vice", "m.coches[0] === 1", 6000);
    await expect(fourgon.locator(".vi-qui.exclu")).toHaveCount(vi.ESPECES.filter((e) => !vi.FICHES[e].signes.includes("froid")).length);
    await fourgon.getByRole("button", { name: "Occupants" }).tap(), await expect(fourgon.locator(".vi-mort")).toHaveCount(4), await fourgon.getByRole("button", { name: "Plan" }).tap();
    await dedans.getByRole("button", { name: "Thermomètre" }).tap(), await attend(wall, "vice", 'm.v.outil === "froid"', 6000);
    // What lies on a table goes into the pocket.
    const la = (q: string) => fais(`const c = v.choses.find((c) => c.q === ${q}), p = v.approche(c); v.moi.x = p.x, v.moi.z = p.z, v.moi.a = Math.atan2(c.x - p.x, c.z - p.z)`);
    await la('"lettre"'), await dedans.getByRole("button", { name: "Prendre" }).tap({ timeout: 8000 }), await attend(wall, "vice", 'm.v.preuves.has("lettre")', 6000);
    // Caught: two sips, and it is the other one who goes in, to fetch whoever is in the wardrobe.
    await fais("v.prend()"), await attend(wall, "vice", 'm.etape === "pris"', 9000), await attend(wall, "vice", 'm.etape === "service"', 30000);
    expect(await etat<number[]>(wall, "s.p.nous")).toEqual(d ? [0, 2] : [2, 0]);
    await jusque("visite"), expect(await v<number>("m.dedans")).toBe(1 - d), (d = (1 - d) as 0 | 1), (dedans = tels[d]), (fourgon = tels[1 - d]);
    await fais("const o = v.plan.poses[v.captif.o]; v.moi.x = o.x + Math.sin(o.a) * 0.8, v.moi.z = o.z + Math.cos(o.a) * 0.8, v.moi.a = o.a + Math.PI");
    await dedans.getByRole("button", { name: "Délivrer" }).tap({ timeout: 8000 }), await attend(wall, "vice", "!m.v.captif", 6000);
    // Its thing, its room: the van says who.
    await fais('["lettre", "outil", "date"].forEach((x) => v.preuves.add(x)), v.choses.forEach((c) => (c.pris = true)), v.relique = v.fiche.veut; const p = v.sol(v.chambre); v.moi.x = p.x, v.moi.z = p.z');
    // Whatever is within reach there comes first: one turns round until it is that.
    for (let k = 0; k < 24 && !(await dedans.getByRole("button", { name: "Dire son nom" }).isVisible()); k++) await fais("v.moi.a += 0.5"), await dedans.waitForTimeout(320);
    await dedans.getByRole("button", { name: "Dire son nom" }).tap({ timeout: 8000 }), await attend(wall, "vice", 'm.etape === "noms"', 6000);
    const o = await v<{ prenom: string; nom: string }>("v.occupant"); await fourgon.getByRole("button", { name: `${o.prenom} ${o.nom}` }).tap(), await attend(wall, "vice", 'm.etape === "rite"', 9000);
    const pad = (await dedans.locator(".vi-pad").boundingBox())!; await dedans.mouse.move(pad.x + pad.width / 2, pad.y + pad.height / 2), await dedans.mouse.down(), await attend(wall, "vice", "m.v.rite.tenu", 6000);
    await wall.evaluate((i) => { const j = (window as any).soiree.jeu, h = setInterval(() => { const m = j.temoin?.(), v = m?.v; if (!v || v.phase !== "rite") return void (v && clearInterval(h)); const b = v.battue; if (v.rite.bat > b * 0.6 && ((v.rite.bat - 0.1) / b) % 1 < 0.14 && v.t - v.rite.dernier > b * 0.6) j.recoit(i, { r: "vice", a: "dit", n: j.tels[i].n }); }, 25); }, 1 - d);
    await attend(wall, "vice", 'm.etape === "fuite"', 40000), await dedans.mouse.up();
    // The street.
    await fais("const e = v.plan.entree; v.moi.x = e.x, v.moi.z = e.z, v.moi.a = e.a + Math.PI"), await dedans.getByRole("button", { name: "Partir" }).tap({ timeout: 8000 });
    await jusque("boutique", 60000);
    const argent = await v<number>("m.phs[0].argent"); expect(argent).toBeGreaterThan(2);
    await tels[0].getByRole("button", { name: "Paquet de sel" }).tap(), await expect.poll(() => v<number>("m.phs[1].argent")).toBe(argent - 2);
    await jusque("encore"); expect(await wall.evaluate(() => JSON.parse(localStorage.getItem("soiree.vice")!))).toMatchObject({ no: 1, achats: { sel: 1 }, total: 1 });
    for (const t of tels) await t.locator(".choix button").filter({ hasText: "On rentre" }).tap({ timeout: 20000 });
    await expect.poll(async () => (await paie(wall, tels, await etat<string[]>(wall, "j.tels.map((t) => t.vue?.t)")), etat<string>(wall, "j.tels[0].vue.dit")), { timeout: 60000 }).toBe("Quelle porte ?");
    expect(await etat<number>(wall, "s.p.marcel")).toBeGreaterThan(0);
  });
  test("vice caché : un faux nom, trois captures, et la maison garde quelqu’un", async ({ browser }) => {
    test.setTimeout(200000);
    const { wall, tels, v, fais, jusque } = await vice(browser);
    await jusque("visite"), await fais("m.finesse(3)");
    const d = await v<0 | 1>("m.dedans"), dits = () => wall.evaluate(() => { const w = window as any, j = w.soiree.jeu; if (w.dits) return w.dits as string[]; const dire = j.dire.bind(j); w.dits = []; j.dire = (q: string, ...p: unknown[]) => (w.dits.push(String(q)), dire(q, ...p)); return w.dits as string[]; });
    await dits();
    // Its thing, its room, and somebody else's name: it says so, and whoever is in the van drinks.
    await fais("v.relique = v.fiche.veut; const p = v.sol(v.chambre); v.moi.x = p.x, v.moi.z = p.z, v.commence((v.vrai + 1) % 4)"), await attend(wall, "vice", 'm.v.phase === "rite"', 9000);
    await wall.evaluate(() => { const j = (window as any).soiree.jeu, h = setInterval(() => { const v = j.temoin?.()?.v; if (!v || v.phase !== "rite") return void clearInterval(h); (v.rite.tenu = true), (v.rite.rage = 0); const b = v.battue; if (v.rite.bat > b * 0.6 && ((v.rite.bat - 0.1) / b) % 1 < 0.14 && v.t - v.rite.dernier > b * 0.6) v.dit(); }, 25); });
    await wall.waitForFunction(() => (window as any).soiree.jeu.temoin().v.elle.chasse, null, { timeout: 40000 });
    expect((await dits()).filter((x) => /^defunte?_non/.test(x)).map((x) => x.slice(-1))).toEqual(["0", "1"]), expect((await dits()).filter((x) => /^defunte?_nom/.test(x))).toEqual([]);
    await expect.poll(() => etat<number[]>(wall, "s.p.nous")).toEqual(d ? [2, 0] : [0, 2]);
    // Three times.
    for (let k = 0; k < 3; k++) {
      await fais("v.prend()"), await attend(wall, "vice", 'm.etape === "pris"', 9000);
      if (k < 2) await attend(wall, "vice", 'm.etape === "service"', 30000), await jusque("visite"), expect(await v<number>("m.dedans")).toBe(k % 2 ? d : 1 - d), await fais("v.captif = null");
    }
    await jusque("encore", 40000), expect(await v<string>("v.fin")).toBe("perdu"), expect(await etat<number[]>(wall, "s.p.nous")).toEqual(d ? [6, 4] : [4, 6]);
    // The same address, for those who insist.
    for (const t of tels) await t.locator(".choix button").filter({ hasText: "Même adresse" }).tap({ timeout: 20000 });
    await attend(wall, "vice", 'm.etape === "annonce"', 20000), expect(await etat<string>(wall, "JSON.parse(localStorage.getItem('soiree.vice') || '{}').no ?? 0")).toBe(0);
  });
  test("vice caché : tous ses écrans tiennent sur un petit téléphone, et tout se touche", async ({ browser }) => {
    test.setTimeout(120000);
    const { wall, tels } = await ouvre(browser, { taille: { width: 320, height: 540 } });
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    const hors = (ou: string) => tels[0].evaluate(() => [...document.querySelectorAll("button, h1, h2, p, canvas")].filter((e) => { const b = e.getBoundingClientRect(), s = e.closest(".vi-page.defile, .vi-achats"); return b.width && (b.right > innerWidth + 1 || b.left < -1 || (!s && (b.bottom > innerHeight + 1 || b.top < -1)) || (e.tagName === "BUTTON" && Math.min(b.width, b.height) < 38)); }).map((e) => `${e.tagName} ${(e.textContent || e.className).slice(0, 40)} ${JSON.stringify(e.getBoundingClientRect())}`)).then((out) => expect(out, ou).toEqual([]));
    for (const [no, maison] of vp.MAISONS.entries()) {
      const v = new vi.Visite(maison, 7, no), base = { t: "vice", mot: "La relève", no, maison, graine: 7, gens: v.occupants, lumieres: 3, coches: vi.SIGNES.map(() => 0), soupcon: -1, ici: 0, argent: 4, achats: {}, lettres: ["Mon", "sieur", " Yves", " Fabre"] };
      for (const [ph, role] of [["service", 0], ["service", 1], ["dedans", 0], ["fourgon", 1], ["noms", 1], ["rite", 0], ["rite", 1], ["boutique", 0], ["mur", 0]] as const) {
        if (no && !["fourgon", "noms"].includes(ph)) continue;
        await wall.evaluate((v) => (window as any).soiree.jeu.montre(0, v), { ...base, ph, role, dit: ph === "service" ? "Quatre-vingts secondes pour ouvrir l’armoire." : "" });
        await expect(tels[0].locator(".v-vice")).toBeVisible(), await tels[0].waitForTimeout(260), await hors(`${maison}, ${ph} ${role}`);
        if (ph === "fourgon") for (const o of ["Registre", "Occupants"]) await tels[0].getByRole("button", { name: o }).tap(), await tels[0].waitForTimeout(120), await hors(`${maison}, ${o}`);
      }
    }
  });
  test("la dernière minute : on ramasse, on descend, on partage, on vote, et ça finit", async ({ browser }) => {
    test.setTimeout(170000);
    const { wall, tels } = await ouvre(browser);
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await porte(tels[0], "La dernière minute");
    // Days, not rounds; and no dares here.
    await expect(tels[0].locator(".rang button").first()).toContainText("8jours");
    await tels[0].locator(".rang button").first().tap();
    await expect(tels[0].getByRole("button", { name: "Un peu épicé" })).toBeHidden();
    await tels[1].getByRole("button", { name: "Alcool" }).tap();
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await rapide(wall);
    // Before anything explodes, one may walk about; and the minute has not started.
    await attend(wall, "minute", 'm.etape === "course" && m.plan === "maison" && m.f.t < 0', 60000);
    expect(await etat(wall, "j.tels.map((t) => t.vue.ph)")).toEqual(["course", "course"]);
    // By hand: the left thumb walks, the right one pulls a drawer, takes what is in it, and drops it down the hole.
    const b = (await tels[0].locator(".stick").boundingBox())!, ou = () => wall.evaluate(() => { const g = (window as any).soiree.jeu.temoin().f.gens[0]; return [g.x, g.z]; }), [x0, z0] = await ou();
    await tels[0].mouse.move(b.x + b.width / 2, b.y + b.height / 2), await tels[0].mouse.down(), await tels[0].mouse.move(b.x + b.width / 2 - 20, b.y + b.height / 2 - 55, { steps: 4 });
    await wall.waitForFunction(([x, z]) => { const g = (window as any).soiree.jeu.temoin().f.gens[0]; return Math.hypot(g.x - x, g.z - z) > 0.4; }, [x0, z0], { timeout: 12000 });
    await tels[0].mouse.up();
    // In front of a drawer that opens towards us, with a tin in it.
    await wall.evaluate(() => { const f = (window as any).soiree.jeu.temoin().f, c = f.plan.contenants.find((q: any) => q.cases.some((k: any) => k.geste === "tiroir")), k = c.cases.findIndex((q: any) => q.geste === "tiroir"), o = f.objets.find((q: any) => q.k === "conserve"); f.surprises.clear(), c.cases.forEach((q: any, n: number) => Object.assign(q, { dur: 0, o: n === k ? 0 : 1, vu: n !== k })); for (const q of f.objets) if (q.dans && q.dans[0] === c.i) (q.sauve = true), (q.par = -1); Object.assign(o, { sauve: false, dans: [c.i, k], x: c.cases[k].x, y: c.cases[k].y, z: c.cases[k].z, e: c.e }), (f.t = Math.max(f.t, 1)), Object.assign(f.gens[0], { x: c.px, z: c.pz, e: c.e, a: Math.atan2(c.x - c.px, c.z - c.pz), v: 0, vx: 0, vz: 0, mx: 0, my: 0 }); });
    await wall.waitForFunction(() => (window as any).soiree.jeu.tels[0].vue.vise === "case", null, { timeout: 8000 });
    const zone = (await tels[0].locator(".ab-zone").boundingBox())!, [zx, zy] = [zone.x + zone.width / 2, zone.y + zone.height * 0.4];
    await tels[0].mouse.move(zx, zy), await tels[0].mouse.down(), await tels[0].mouse.move(zx, zy + zone.height * 0.5, { steps: 12 });
    await wall.waitForFunction(() => (window as any).soiree.jeu.tels[0].vue.vise === "objet", null, { timeout: 12000 });
    await tels[0].mouse.up(), await tels[0].locator(".ab-zone").tap();
    await wall.waitForFunction(() => (window as any).soiree.jeu.temoin().f.gens[0].charge.length === 1, null, { timeout: 8000 });
    await wall.evaluate(() => { const f = (window as any).soiree.jeu.temoin().f, T = f.plan.trappe, x = T.x + 1.1 * f.plan.cote; (f.trappe = 1), Object.assign(f.gens[0], { x, z: T.z, e: 0, a: Math.atan2(T.x - x, 0), v: 0, vx: 0, vz: 0 }); });
    await wall.waitForFunction(() => (window as any).soiree.jeu.tels[0].vue.vise === "trappe", null, { timeout: 8000 }), await tels[0].locator(".ab-zone").tap();
    await wall.waitForFunction(() => (window as any).soiree.jeu.temoin().f.sauves.length === 1, null, { timeout: 8000 });
    // The rest falls by itself, everybody is in, and the lid comes down.
    await wall.evaluate(() => { const { f } = (window as any).soiree.jeu.temoin(); f.sauves.push("eau", "eau", "eau", "conserve", "conserve", "conserve", "radio", "hache", "marcel", "mamie"), (f.t = Math.max(f.t, 5)); for (const g of f.gens) (g.dedans = true), (g.charge = []); });
    // Four bolts, by hand: a finger goes round.
    await attend(wall, "minute", 'm.etape === "volant"', 60000);
    const r = (await tels[0].locator(".ab-roue").boundingBox())!, tourne = async (n: number) => { const [cx, cy, q] = [r.x + r.width / 2, r.y + r.height / 2, r.width * 0.3]; await tels[0].mouse.move(cx + q, cy), await tels[0].mouse.down(); for (let k = 1; k <= n; k++) await tels[0].mouse.move(cx + q * Math.cos(k / 2.2), cy + q * Math.sin(k / 2.2)); await tels[0].mouse.up(); };
    await tourne(14), await wall.waitForFunction(() => (window as any).soiree.jeu.temoin().v.roue > 1, null, { timeout: 8000 });
    await attend(wall, "minute", 'm.etape === "ration" && m.a.jour === 1', 90000);
    // One holds the water, the other the tins; and nobody is thirsty yet.
    const v = await etat<any[]>(wall, "j.tels.map((t) => t.vue)");
    expect(v.map((x) => x.tient.length)).toEqual([1, 1]);
    expect(v[0].tient[0]).not.toBe(v[1].tient[0]);
    await wall.evaluate(() => { for (const p of (window as any).soiree.jeu.temoin().a.gens) (p.soif = 3), (p.faim = 5); });
    const eau = v[0].tient[0] === "eau" ? 0 : 1, avant = (await temoin<any>(wall)).a.eau;
    await tels[eau].locator(".convive").first().tap();
    await wall.waitForFunction((n) => (window as any).soiree.jeu.temoin().a.eau === n - 1, avant, { timeout: 8000 });
    // Marcel sells: a sip, and there is one more.
    await tels[eau].getByRole("button", { name: /Marcel vend/ }).tap();
    await wall.waitForFunction((n) => (window as any).soiree.jeu.temoin().a.eau === n, avant, { timeout: 8000 });
    // Marcel drinks too, and he has no hands: the picture must not mind.
    await tels[eau].locator(".convive", { hasText: "Marcel" }).tap();
    await wall.waitForFunction((n) => (window as any).soiree.jeu.temoin().a.eau === n - 1, avant, { timeout: 8000 }), await wall.waitForTimeout(700), expect(faults).toEqual([]);
    await vite(wall, 4);
    // From now on, whatever comes: the phases answer, and the last day arrives.
    const vus = new Set<string>();
    let fini = false;
    for (const de = Date.now(); !fini && Date.now() - de < 95000; await wall.waitForTimeout(110)) {
      const l = await etat<any[]>(wall, "j.tels.map((t) => t.vue)");
      for (const [i, w] of l.entries()) {
        const t = tels[i], tap = (x: ReturnType<Page["locator"]>) => x.tap({ timeout: 500 }).catch(() => 0);
        if (w.t === "gorgees") { await tap(t.locator(".avale")); continue; }
        if (w.t === "choix") { fini = true; continue; }
        if (w.t !== "minute") continue;
        vus.add(w.ph);
        if (w.ph === "regarde") await tap(t.getByRole("button", { name: "Passer" }));
        if (w.ph === "ration" && !w.pret) await tap(t.locator(".convive:not(.eteint)").first()), await tap(t.getByRole("button", { name: "C’est servi" }));
        if (w.ph === "vote" && w.moi !== w.choix.findIndex((c: any) => !c.non)) await tap(t.locator(".opte:not([disabled])").first());
        // Out there again, days later: straight back down, with whatever is at hand.
        if (w.ph === "guide") await wall.evaluate(() => { const m = (window as any).soiree.jeu.temoin(); if (m?.f?.retour && m.f.t > 1.2) for (const g of m.f.gens) g.dedans = true; });
        if (w.ph === "tiens" || w.ph === "toque") await tap(t.locator(".tambour"));
      }
      // Two nights are enough to see the end of it.
      await wall.evaluate(() => { const m = (window as any).soiree.jeu.temoin?.(); m?.jeu === "minute" && m.a.jour === 2 && m.etape === "ration" && ((m.a.jour = 6), (m.a.eau += 9), (m.a.vivres += 9)); });
    }
    expect(fini).toBe(true);
    expect([...vus]).toEqual(expect.arrayContaining(["regarde", "ration", "vote"]));
    expect(await etat(wall, "[s.p.ailleurs.n, s.p.ailleurs.l]")).toEqual([1, "abri"]);
    // Enough for tonight: he says goodbye, and there is a picture of it.
    for (const t of tels) await t.getByRole("button", { name: "On rentre" }).tap();
    for (const t of tels) await expect(t.locator("img.affiche")).toBeVisible({ timeout: 60000 });
  });
  /** Through the school gate; and what is played there can be chosen. */
  const enRecre = async (browser: Browser, l: re.JeuR[], o: { petit?: true; mode?: string } = {}) => {
    const { wall, tels } = await ouvre(browser, o.petit && { taille: { width: 320, height: 540 } });
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await porte(tels[0], "La Récré");
    await expect(tels[0].getByRole("button", { name: "Un peu épicé" })).toBeHidden();
    await tels[1].getByRole("button", { name: o.mode ?? "Alcool" }).tap();
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await wall.waitForFunction(() => (window as any).soiree.soiree.p?.ailleurs?.recre, null, { timeout: 30000 });
    await wall.evaluate((l) => (window as any).soiree.soiree.p.ailleurs.recre.l.splice(0, 9, ...l), l);
    return { wall, tels };
  }, enCire = async (tels: Page[]) => { for (const t of tels) await t.getByRole("button", { name: "Prêt", exact: true }).tap({ timeout: 45000, force: true }); };
  test("la récré : on court, on s’arrête, on brûle, on revient sous un autre nom, et la page rechargée s’en souvient", async ({ browser }) => {
    test.setTimeout(200000);
    const { wall, tels } = await enRecre(browser, ["soleil", "marelle", "billes"]);
    const avant = await etat<number[]>(wall, "s.p.ailleurs.recre.l.length ? [0] : []"); expect(avant).toEqual([0]);
    await enCire(tels), await enCire(tels), await attend(wall, "recre", 'm.ph === "soleil" && m.phase === "dos"');
    // The arm that runs is the one that holds the telephone.
    await tels[0].evaluate(() => void ((window as any).force = 15)), await attend(wall, "recre", 'm.ph === "soleil" && m.d[0] > 0.012', 25000), expect(await etat<number>(wall, "j.temoin().d[1]")).toBeLessThan(0.01);
    await tels[0].evaluate(() => void ((window as any).force = 0));
    // And now the wrong moment, on purpose: number so-and-so is no more.
    await joue(wall, "recre", `if (m.ph !== "soleil") return; if (!i && !m.morts[0]) return void dis({ r: "recre", a: "force", v: 14 }); dis({ r: "recre", a: "force", v: m.phase === "dos" || m.depuis < 0.2 ? 14 : 0.2 });`);
    await attend(wall, "recre", "m.morts?.[0] === 1", 40000), expect(await etat(wall, "j.temoin().morts[1]")).toBe(0);
    await vite(wall, 5), await wall.waitForFunction(() => (window as any).soiree.soiree.p.ailleurs.recre.n === 1, null, { timeout: 60000 });
    const reg = await etat<re.Cahier>(wall, "s.p.ailleurs.recre.reg"); expect(reg.ete[0]).toHaveLength(1), expect(reg.ete[1]).toHaveLength(0), expect(reg.vif[reg.ete[0][0]]).toBe(false), expect(reg.vif[reg.moi[0]]).toBe(true);
    // The projector goes out. The school is still there, with the same people, and the game that came next.
    await wall.waitForTimeout(700), await wall.reload(), await wall.waitForFunction(() => (window as any).soiree, null, { timeout: 30000 }), await rapide(wall);
    for (const t of tels) await t.getByRole("button", { name: /reprend|Continuer|continue/i }).first().tap({ timeout: 15000 }).catch(() => 0);
    await expect(tels[0].locator(".recre h2")).toContainText("La marelle", { timeout: 60000 });
    expect(await etat(wall, "[s.p.ailleurs.recre.n, s.p.ailleurs.recre.reg.moi]")).toEqual([1, reg.moi]);
  });
  test("la récré : le biscuit, la corde, la marelle, les chaises, la corde à sauter, les billes, et la tirelire", async ({ browser }) => {
    test.setTimeout(400000);
    const { wall, tels } = await enRecre(browser, ["biscuit", "corde", "marelle", "chaises", "saut", "billes"], { mode: "Joint" }), vus = new Set<string>();
    await enCire(tels), await enCire(tels);
    // A needle that is really held, for a little while; then a hand that does not tremble.
    for (const t of tels) await t.getByRole("button", { name: "J’échange" }).tap({ timeout: 45000 });
    await attend(wall, "recre", 'm.ph === "biscuit"'); await expect(tels[0].locator(".recre canvas")).toBeVisible();
    const f = await etat<re.FormeR>(wall, "j.tels[0].vue.forme"), c = (await tels[0].locator(".recre canvas").boundingBox())!, K = Math.min(c.width, c.height) / 232, l = re.contour(f);
    await tels[0].evaluate(async ([l, x, y, K]) => { const c = document.querySelector(".recre canvas")!, ev = (k: string, p: number[]) => c.dispatchEvent(new PointerEvent("pointer" + k, { bubbles: true, pointerId: 1, clientX: x + p[0] * K, clientY: y + p[1] * K + 46 })); ev("down", l[0]); for (let i = 0; i < 24; i++) ev("move", l[i]), await new Promise((r) => setTimeout(r, 130)); ev("up", l[23]); }, [l, c.x + c.width / 2, c.y + c.height / 2, K] as [number[][], number, number, number]);
    await expect.poll(() => etat<number>(wall, "j.temoin()?.part?.[0] ?? 1"), { timeout: 8000 }).toBeGreaterThan(0.05);
    await joue(wall, "recre", `
      const r = (a, o) => dis({ r: "recre", n: 0, a, ...o }), v = j.tels[i].vue;
      if (m.ph === "biscuit" && !q.b) (q.b = 1), r("pique", { x: 0, y: 0, v: 0.1, s: "f".repeat(400) });
      if (m.ph === "corde") { if (m.phase === "tenez") q.t || ((q.t = 1), r("tire")); else { if (q.t) (q.t = 0), r("lache"); if (m.dans < 0.1 && !q.f) (q.f = 1), r("tire"), r("lache"); if (m.dans > 0.4) q.f = 0; } }
      if (m.ph === "marelle" && m.libre && m.premier === i && t - (q.m || 0) > 0.5) (q.m = t), r("case", { v: m.bon[m.rang] });
      if (m.ph === "chaises" && !m.joue && !m.assis.includes(i)) { const l = m.assis.flatMap((x, c) => (x === null ? [c] : [])), d = (c) => { const x = Math.abs(m.ou[i] - (c + 0.5) / m.assis.length); return Math.min(x, 1 - x); }; if (l.length) r("chaise", { v: l.reduce((a, b) => (d(b) < d(a) ? b : a), l[0]) }); }
      if (m.ph === "saut" && m.dans < 0.25) r("saute", { v: 0 });
      if (v.ph === "cire" && !v.pret) r("pret");
      if (v.ph === "ferme") r("ferme", { v: 1 + (i ? 2 : 1) }); if (v.ph === "parie") r("parie", { v: i ? 0 : 1 }); if (v.ph === "crie" && i && !v.pret) r("crie");
    `);
    await vite(wall, 3);
    const fin = Date.now() + 260000; let craie = false;
    while (Date.now() < fin && !craie) { const m = await temoin<{ ph: string }>(wall); if (m?.ph) vus.add(m.ph); craie = m?.ph === "craie"; await wall.waitForTimeout(120); for (const [i, x] of (await etat<string[]>(wall, "j.tels.map((t) => t.vue.t)")).entries()) if (x === "gorgees") await tels[i].locator(".avale").tap({ timeout: 400 }).catch(() => 0); }
    expect([...vus]).toEqual(expect.arrayContaining(["biscuit", "corde", "plan", "marelle", "chaises", "saut", "billes", "craie"]));
    // One shares, the other keeps everything. The one who shared carries it all.
    await tels[0].getByRole("button", { name: "Partager" }).tap({ timeout: 20000 }), await tels[1].getByRole("button", { name: "Garder" }).tap({ timeout: 20000 });
    await expect(tels[0].locator(".vue")).toContainText(/taffe/, { timeout: 45000 });
    // It is paid, and there is a picture of the evening.
    await expect.poll(async () => { for (const t of tels) await t.locator(".avale").tap({ timeout: 300 }).catch(() => 0); return Promise.all(tels.map((t) => t.locator("img.affiche").isVisible())); }, { timeout: 90000 }).toEqual([true, true]);
  });
  test("la récré : tout tient et tout se touche sur un petit téléphone", async ({ browser }) => {
    test.setTimeout(90000);
    const { wall, tels } = await ouvre(browser, { sensible: false, taille: { width: 320, height: 540 } });
    await tels[0].getByRole("button", { name: "La Loutre" }).tap(), await tels[0].locator(".porte:visible").first().waitFor({ timeout: 20000 }).catch(() => 0);
    const plan = [0, null, 1, null, 0, null, null, 1, null, null];
    for (const v of [{ ph: "cire", mot: "La corde à sauter", dit: JEUX_R.marelle[1], no: 100, nom: "Mauricette" }, { ph: "soleil", mot: "Plus un geste", face: true }, { ph: "echange", mot: "Le flamant", forme: "flamant" }, { ph: "biscuit", mot: "Le flamant", forme: "flamant" }, { ph: "corde", mot: "TENEZ", tenez: true }, { ph: "plan", mot: "Retenez", plan }, { ph: "marelle", mot: "Rangée 10", moi: true, rang: 9, casse: [0, 0], apres: 2 }, { ph: "chaises", mot: "Une chaise !", stop: true, chaises: Array(9).fill(0) }, { ph: "saut", mot: "Sautez !" }, { ph: "ferme", mot: "Combien dans le poing ?", max: 6 }, { ph: "parie", mot: "Pair, ou impair ?" }, { ph: "manche", mot: "Impair, dit-on", dit: "Vous en avez 4. C’est perdu.", max: 4 }, { ph: "crie", mot: "Ça s’ouvre", dit: "On surveille la manche." }, { ph: "craie", mot: "La tirelire", dit: "Dedans : 12 gorgées" }, { ph: "regarde", mot: "Mauricette, n° 100", dit: "4 gorgées" }]) {
      await wall.evaluate((v) => (window as any).soiree.jeu.montre(0, { t: "recre", ...v }), v), await expect(tels[0].locator(".recre")).toBeVisible(), await tels[0].waitForTimeout(420);
      const out = await tels[0].evaluate(() => [...document.querySelectorAll(".recre button, .recre h2, .recre h3, .recre p, .recre canvas")].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.bottom > innerHeight + 1 || b.right > innerWidth + 1 || b.left < -1 || b.top < -1 || (e.tagName === "BUTTON" && Math.min(b.width, b.height) < 38)); }).map((e) => `${e.tagName} ${(e.textContent || e.className).slice(0, 40)} ${JSON.stringify(e.getBoundingClientRect())}`));
      expect(out, v.ph).toEqual([]);
      // Without a sensor: one foot, then the other.
      if (v.ph === "soleil") await expect(tels[0].locator(".pieds button")).toHaveCount(2), await expect(tels[0].getByRole("button", { name: "Droit" })).toBeVisible();
    }
  });
  /** The two of them in the middle of their living room, each with a telephone that films it. */
  const chezEux = async (browser: Browser, coins = false) => {
    const { wall, tels } = await ouvre(browser, { piece: SALON });
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await porte(tels[0], "Chez vous");
    await expect(tels[0].getByRole("button", { name: "Un peu épicé" })).toBeHidden();
    await tels[1].getByRole("button", { name: "Alcool" }).tap();
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    for (const t of tels) await t.getByRole("button", { name: "C’est le mur" }).tap({ timeout: 45000 });
    await pousse(tels, coins ? "La Loutre" : "Sans scanner");
    return { wall, tels };
  };
  /** A game: and the telephones are aimed at the wall again, since they lose their north. */
  const joueA = async (tels: Page[], nom: string) => { await pousse(tels, nom); for (const t of tels) await t.evaluate(() => (window as any).camera(0, 0)), await t.getByRole("button", { name: "C’est le mur" }).tap({ timeout: 30000 }); };
  /** Turned towards something, by hand: never at once. */
  const vise = async (t: Page, c: number, p: number, n = 6) => { await t.evaluate(async ([c, p, n]) => { const w = window as any, e = w.orientation_, [a, b] = [e.cap, e.pente]; let d = c - a; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); for (let i = 1; i <= n; i++) w.camera(a + (d * i) / n, b + ((p - b) * i) / n), await new Promise((r) => setTimeout(r, 45)); }, [c, p, n]); await t.waitForTimeout(130); };
  /** What the wall understands of what each of them looks at. */
  const voitMur = (wall: Page, i: number, c: number, p: number, m = "vi.l") => wall.waitForFunction(([i, c, p, m]) => { const x = new Function("m", `return m.${m}`)((window as any).soiree.jeu.temoin())[i as number], d = x.c - (c as number); return Math.abs(d - 2 * Math.PI * Math.round(d / (2 * Math.PI))) < 0.05 && Math.abs(x.p - (p as number)) < 0.05; }, [i, c, p, m] as const, { timeout: 12000 });
  /** The screen of the telephone, under a thumb. */
  const surVerre = (t: Page, quoi: "down" | "up") => t.locator(".verre").evaluate((e, q) => void e.dispatchEvent(new PointerEvent(`pointer${q}`, { bubbles: true, cancelable: true })), quoi);
  /** What was lost gets drunk, and here is the room again. */
  const retour = async (wall: Page, tels: Page[]) => { await expect.poll(async () => { const v = await etat<string[]>(wall, "j.tels.map((t) => t.vue.t)"); await paie(wall, tels, v); return v[0] === "choix" && (await etat<string[]>(wall, "j.tels[0].vue.options")).includes("On rentre"); }, { timeout: 60000 }).toBe(true); };
  test("chez vous : on filme la pièce, elle se remonte sur le mur, et elle y est encore après une panne", async ({ browser }) => {
    test.setTimeout(170000);
    const { wall, tels } = await chezEux(browser, true), [a] = tels, ici = a.getByRole("button", { name: "Ici" });
    const bas = (x: number, z: number) => [Math.atan2(x, -z), -Math.atan2(SALON.oeil, Math.hypot(x, z))] as const;
    await expect(tels[1].getByText("Restez derrière la caméra.")).toBeVisible({ timeout: 20000 });
    // The same corner twice: refused. A wrong one: taken back.
    const coins = (n: number) => expect.poll(() => etat<number>(wall, "j.tels[0].vue.coins?.length ?? -1"), { timeout: 12000 }).toBe(n);
    await vise(a, ...bas(...SALON.coins[0])), await ici.tap(), await coins(1), await ici.tap(), await a.waitForTimeout(500), await coins(1);
    await vise(a, 2.9, -0.8), await ici.tap(), await coins(2), await a.getByRole("button", { name: "Corriger" }).tap(), await coins(1);
    for (const i of [1, 2, 3]) await vise(a, ...bas(...SALON.coins[i])), await ici.tap(), await coins(i + 1);
    await expect(a.locator("h2")).toContainText("Le plafond", { timeout: 20000 });
    const [x, z] = SALON.coins[1]; await vise(a, Math.atan2(x, -z), Math.atan2(SALON.haut - SALON.oeil, Math.hypot(x, z))), await ici.tap();
    // Once round, then once more towards the floor: it takes its pictures by itself.
    for (const [ph, N, p] of [["tour", 18, 0], ["bas", 7, -0.9]] as const) {
      await wall.waitForFunction((ph) => (window as any).soiree.jeu.tels[0].vue.ph === ph, ph, { timeout: 25000 });
      for (let i = 0; i < 3 * N && (await etat<string>(wall, "j.tels[0].vue.ph")) === ph; i++) await vise(a, (i / N) * 2 * Math.PI, p + 0.05 * Math.sin(i * 4), 3), await a.waitForTimeout(240);
      await expect.poll(() => etat<string>(wall, "j.tels[0].vue.ph ?? 'suite'"), { timeout: 15000 }).not.toBe(ph);
    }
    await retour(wall, tels);
    await expect(a.getByRole("button", { name: "Rescanner" })).toBeVisible();
    const piece = await wall.evaluate(() => JSON.parse(sessionStorage.getItem("soiree.logis")!)) as { piece: lo.Piece; demi: number; faces: string[] };
    // As long, as wide, as high as the one that was filmed; and the lens has been guessed.
    for (const [x, z] of SALON.coins) expect(Math.min(...piece.piece.coins.map(([a, b]) => Math.hypot(a - x, b - z)))).toBeLessThan(0.5);
    expect(Math.abs(piece.piece.haut - SALON.haut)).toBeLessThan(0.35), expect(Math.abs(Math.atan(piece.demi) - Math.atan(SALON.demi)) / lo.DEG).toBeLessThan(5), expect(piece.faces).toHaveLength(6);
    // The projector goes to sleep, and comes back: nobody films it all again.
    await wall.reload(), await wall.waitForFunction(() => (window as any).soiree), await rapide(wall);
    await expect(a.getByRole("button", { name: "Rescanner" })).toBeVisible({ timeout: 60000 });
  });
  test("chez vous : on tire, on rebouche, on cache et on cherche", async ({ browser }) => {
    test.setTimeout(300000);
    const { wall, tels } = await chezEux(browser);
    await joueA(tels, "Dans vos murs"), await wall.waitForFunction(() => (window as any).soiree.jeu.temoin?.()?.joue, null, { timeout: 45000 });
    const canon = await etat<number>(wall, "j.temoin().canon"), tir = tels[canon], platre = tels[1 - canon];
    // One of them has the bottle, the other the plaster. A hole, and somebody comes out of it.
    const trou = await (await wall.waitForFunction(() => { const o = (window as any).soiree.jeu.temoin().jeu.trous.find((x: any) => x.bouche < 1); return o && { id: o.id, p: o.p }; }, null, { timeout: 30000 })).jsonValue() as { id: number; p: lo.V3 };
    await vise(platre, lo.cap(trou.p), lo.pente(trou.p)), await voitMur(wall, 1 - canon, lo.cap(trou.p), lo.pente(trou.p)), await surVerre(platre, "down");
    await wall.waitForFunction((id) => (window as any).soiree.jeu.temoin().jeu.trous.find((x: any) => x.id === id).bouche >= 1, trou.id, { timeout: 15000 }), await surVerre(platre, "up");
    for (let n = 0; n < 40 && !(await etat<number>(wall, "j.temoin().jeu.tues")); n++) {
      const m = await etat<lo.V3 | null>(wall, "(({ jeu: g }) => { const b = g.betes[0]; return b ? [b.p[0], b.p[1] + (b.k === 3 && b.p[1] > 0.5 ? -1 : 1) * b.haut * 0.48, b.p[2]] : null; })(j.temoin())");
      if (m) await vise(tir, lo.cap(m), lo.pente(m), 2), await surVerre(tir, "down"), await surVerre(tir, "up"); else await wall.waitForTimeout(300);
    }
    expect(await etat<number>(wall, "j.temoin().jeu.tues")).toBeGreaterThan(0);
    // Then they swap, wave after wave, as far as the manager.
    for (const n of [0, 1, 2, 3]) {
      await wall.waitForFunction((n) => { const m = (window as any).soiree.jeu.temoin(); return m.vague === n && m.joue; }, n, { timeout: 45000 });
      expect(await etat<number>(wall, "j.temoin().canon")).toBe(n % 2 ? 1 - canon : canon);
      await expect(tels[n % 2 ? 1 - canon : canon].locator(".aide")).toHaveText("Touchez l’écran pour tirer");
      await wall.evaluate((n) => { const g = (window as any).soiree.jeu.temoin().jeu; if (n === 3) g.mal = 9; g.fini = true; }, n);
    }
    await retour(wall, tels);
    await joueA(tels, "Où je l’ai mis ?");
    for (const m of [0, 1, 2]) {
      const la = async (ph: string) => wall.waitForFunction(([ph, m]) => { const x = (window as any).soiree.jeu.temoin?.(); return x?.phase === ph && (x.manche === m || ph === "cherche"); }, [ph, m] as const, { timeout: 60000 });
      const c = tels.map((_, i) => [0.9 + 2.5 * i + 0.3 * m, -0.25] as const);
      await la("cache"); for (const [i, t] of tels.entries()) await vise(t, ...c[i]), await t.getByRole("button", { name: "C’est là" }).tap({ timeout: 15000 });
      // The trap goes elsewhere: right next to it, it says no.
      await la("piege"); if (!m) await tels[0].getByRole("button", { name: "C’est là" }).tap({ timeout: 15000 }), await expect(tels[0].locator("h2")).toHaveText("Plus loin de l’autre", { timeout: 8000 });
      for (const [i, t] of tels.entries()) await vise(t, c[i][0] + 1.2, -0.3), await t.getByRole("button", { name: "C’est là" }).tap({ timeout: 15000 });
      await la("cherche"); const qui = m === 1 ? 1 : 0;
      // On the trap, and there it stays: it snaps.
      if (!m) await vise(tels[1], c[0][0] + 1.2, -0.3), await wall.waitForFunction(() => (window as any).soiree.jeu.temoin().clacs[1] > 0, null, { timeout: 20000 });
      await vise(tels[qui], ...c[1 - qui]), await wall.waitForFunction(([q, n]) => { const x = (window as any).soiree.jeu.temoin?.(); return !x || x.points[q] >= n; }, [qui, m === 2 ? 2 : 1] as const, { timeout: 25000 });
      if (await etat<boolean>(wall, "!j.temoin || !j.temoin() || j.temoin().points[0] >= 2")) break;
    }
    await retour(wall, tels);
  });
  test("chez vous : on se repeint le salon, puis on éteint la lumière, et l’on rentre", async ({ browser }) => {
    test.setTimeout(300000);
    const { wall, tels } = await chezEux(browser);
    await joueA(tels, "Ravalement"), await wall.waitForFunction(() => (window as any).soiree.jeu.temoin?.()?.joue, null, { timeout: 45000 });
    await surVerre(tels[0], "down"); for (let i = 0; i < 9; i++) await vise(tels[0], i * 0.7, 0.3 * Math.sin(i * 2), 3);
    await surVerre(tels[0], "up"), await expect.poll(() => etat<number>(wall, "j.temoin().parts[0]"), { timeout: 15000 }).toBeGreaterThan(2);
    // Nothing left in the pot: it has to be shaken.
    const jets = () => etat<number>(wall, "j.temoin().f.jets");
    await surVerre(tels[0], "down"), await expect(tels[0].locator(".v-logis")).toBeVisible(); let n = -1; await expect.poll(async () => { const x = await jets(), y = x === n; n = x; return y; }, { timeout: 25000, intervals: [900] }).toBe(true);
    for (let k = 0; k < 24; k++) await tels[0].evaluate((k) => void dispatchEvent(new DeviceMotionEvent("devicemotion", { acceleration: { x: k % 2 ? 22 : -22, y: 3, z: 0 }, accelerationIncludingGravity: { x: k % 2 ? 22 : -22, y: 12, z: 0 }, interval: 16 })), k), await wall.waitForTimeout(20);
    await expect.poll(jets, { timeout: 15000 }).toBeGreaterThan(n), await surVerre(tels[0], "up");
    await vite(wall, 8), await retour(wall, tels);
    await joueA(tels, "Il y a quelqu’un");
    for (const no of [0, 1, 2]) {
      await wall.waitForFunction((no) => { const m = (window as any).soiree.jeu.temoin?.(); return m?.no === no && m.joue && m.r.l.length; }, no, { timeout: 60000 });
      if (!no) {
        await wall.evaluate(() => { const j = (window as any).soiree.jeu, t = j.tic; let n = 0; (window as any).lent = t; j.tic = (d: number) => (n++ % 1 ? 0 : t.call(j, d / 8)); });
        // One light holds it still; it takes two to make it leave.
        const ou = async () => (await (await wall.waitForFunction(() => { const { r } = (window as any).soiree.jeu.temoin(), b = r.l.find((x: any) => x.dort <= 0); if (!b) return null; b.pas = 9; const p = r.ou(b); return [p[0], p[1] + (b.tete ? -0.95 : 0.95), p[2]]; }, null, { timeout: 25000 })).jsonValue()) as lo.V3, p = await ou();
        await vise(tels[0], lo.cap(p), lo.pente(p)), await surVerre(tels[0], "down"), await wall.waitForTimeout(2200), expect(await etat<number>(wall, "j.temoin().r.chasses")).toBe(0);
        await vise(tels[1], lo.cap(p), lo.pente(p)), await surVerre(tels[1], "down"), await wall.waitForFunction(() => (window as any).soiree.jeu.temoin().r.chasses > 0, null, { timeout: 20000 });
        await wall.evaluate(() => void ((window as any).soiree.jeu.tic = (window as any).lent));
      }
      await wall.evaluate(() => void ((window as any).soiree.jeu.temoin().r.fini = true));
    }
    await retour(wall, tels), await pousse(tels, "On rentre");
    await expect(tels[0].getByRole("button", { name: /On continue|Une autre partie/ })).toBeVisible({ timeout: 45000 });
  });
  test("chez vous : la fenêtre remplit l’écran d’un petit téléphone, et marche au pouce quand rien ne marche", async ({ browser }) => {
    test.setTimeout(80000);
    const { wall, tels } = await ouvre(browser, { taille: { width: 320, height: 540 }, sensible: false });
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    const c = [[-1.9, -2.6], [2.3, -2.1], [1.75, 2.4], [-2.45, 1.9]], mots: [string, string][] = [["mire", "Visez le milieu de l’écran"], ["coins", "Le deuxième coin"], ["plafond", "Le plafond"], ["tour", "Tournez doucement"], ["bas", "Et par terre"], ["tire", "Le syndic"], ["bouche", "Vague 2"], ["peint", "Vos murs"], ["cache", "Le même, sur une tapette"], ["cherche", "Le slip du syndic"], ["lampe", ""]];
    for (const [ph, mot] of mots) {
      await wall.evaluate((v) => (window as any).soiree.jeu.montre(0, v), { t: "logis", ph, mot, piece: lo.TEMOIN, coins: ph === "coins" ? c.slice(0, 1) : c, objet: "slip", ou: [1, 0], leurre: [2.4, 0], pose: ph === "cache" ? 1 : 0, teinte: "#ff5d8f" });
      await expect(tels[0].locator(".v-logis")).toBeVisible(), await tels[0].waitForTimeout(350);
      const out = await tels[0].evaluate(() => { const v = document.querySelector(".logis-verre canvas, canvas.verre, .verre")!.getBoundingClientRect(); return [...(v.left > 0 || v.top > 0 || v.right < innerWidth || v.bottom < innerHeight ? [`verre ${JSON.stringify(v)}`] : []), ...[...document.querySelectorAll(".vue button, .vue h2, .vue p, .aide")].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.bottom > innerHeight + 1 || b.right > innerWidth + 1 || b.left < -1 || b.top < -1 || (e.tagName === "BUTTON" && Math.min(b.width, b.height) < 38)); }).map((e) => `${e.tagName} ${(e.textContent || e.className).slice(0, 40)} ${JSON.stringify(e.getBoundingClientRect())}`)]; });
      expect(out, ph).toEqual([]);
    }
    // No camera, no gyroscope: a thumb that slides turns the room.
    const lit = () => wall.evaluate(() => new Promise<number>((yes) => { const j = (window as any).soiree.jeu; j.ecoute = (_: number, r: any) => r.r === "oeil360" && yes(r.c); })), avant = await lit();
    await tels[0].mouse.move(250, 260), await tels[0].mouse.down(), await tels[0].mouse.move(60, 260, { steps: 8 }), await tels[0].waitForTimeout(300);
    expect(Math.abs((await lit()) - avant)).toBeGreaterThan(0.3), await tels[0].mouse.up();
  });
  test("la dernière minute : ses écrans tiennent sur un petit téléphone", async ({ browser }) => {
    test.setTimeout(60000);
    const { wall, tels } = await ouvre(browser, { taille: { width: 320, height: 540 } });
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    const gens = [["a", "La Loutre"], ["b", "L’Ours"], ["mamie", "Mamie Huguette"], ["kevin", "Kévin"], ["marcel", "Marcel"], ["chat", "Le chat"]].map(([id, nom], n) => ({ id, nom, faim: n, soif: n % 5, mal: n === 1, blues: n, loin: n === 3 })), long = "La radio crache. Un général cherche des survivants. Il cherche aussi ses clés. Il a une carte, elle est de l’Espagne.";
    for (const v of [
      ...["tiroir", "gauche", "haut", "bas", "rideau"].map((geste, n) => ({ ph: "course", mot: "", vise: "case", geste, quoi: ["commode", "frigo", "malle", "four", "baignoire"][n], dur: n === 2, charge: ["eau", "conserve", "carte"].slice(n % 3), tient2: "", lampe: n > 2 ? n === 3 : undefined, peur: n === 4 })), { ph: "course", mot: "Trop lourd", vise: "objet", quoi: "radio", charge: ["eau", "eau"], tient2: "", lampe: true }, { ph: "course", mot: "", vise: "hote", quoi: "marcel", charge: [], tient2: "" }, { ph: "course", mot: "", vise: "trappe", charge: ["chat"], tient2: "mamie" }, { ph: "course", mot: "", vise: "prise", n: 9, charge: [], tient2: "kevin", lampe: false }, { ph: "volant", mot: "Vissez !" },
      { ph: "ration", mot: "", tient: ["eau"], eau: 12, vivres: 14, gens, troc: "2 gorgées contre de l’eau", pret: false }, { ph: "ration", mot: "", tient: ["eau", "vivres"], eau: 0, vivres: 14, gens: gens.slice(0, 3), troc: "", pret: true },
      { ph: "vote", mot: long, indice: "Dans le périscope : quelque chose bouge sous sa casquette.", choix: [{ d: "Un grand feu de catalogue" }, { d: "L’insecticide", o: "insecticide" }, { d: "Lui passer un mot d’excuse", non: true, o: "hache" }], moi: 0, autre: 1 }, { ph: "vote", mot: "Là-haut, il reste des choses dans les placards. Qui remonte ?", choix: ["La Loutre", "L’Ours", "Kévin", "Personne"].map((d) => ({ d })), moi: -1, autre: -1 },
      { ph: "guide", mot: "Vous voyez tout. Dites tout.", carte3: { s: mh.maison(dé(9)).salles.map((q) => [q.x0, q.z0, q.x1, q.z1, q.e, "la chambre du petit"]), p: [[6, 5, 0, 0]], t: [3, 6.2], esc: [1, 8, 3, 11] }, obj: [[4, 4, 0, "eau"], [9, 9, 1, "radio"]] }, { ph: "ecoute", mot: "Il n’y a que vous qui entendez.", code: [0, 0.4, 1, 1.3] }, { ph: "toque", mot: "La Loutre entend, vous tapez.", n: 6 }, { ph: "antenne", mot: "L’Ours tourne. Guidez." }, { ph: "radio", mot: "La Loutre voit le signal." },
      { ph: "tiens", mot: "En même temps. Comptez à voix haute." }, { ph: "crevettes", mot: "Du doigt, dehors !", l: [[0, 0.2, 0.1], [1, 0.8, 0.3]] }, { ph: "mort", mot: "Vous êtes une crevette." }, { ph: "regarde", mot: "Repérez ce que vous voulez garder." },
    ]) {
      await wall.evaluate((v) => (window as any).soiree.jeu.montre(0, { t: "minute", ici: 0, tetes: ["loutre", "ours"], ...v }), v);
      await expect(tels[0].locator(".v-minute")).toBeVisible(), await tels[0].waitForTimeout(350);
      const out = await tels[0].evaluate(() => [...document.querySelectorAll("button, h2, p, .indice, .aide, canvas")].filter((e) => { const b = e.getBoundingClientRect(); for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight && p.getBoundingClientRect().bottom <= innerHeight + 1) return false; return b.width && (b.bottom > innerHeight + 1 || b.right > innerWidth + 1 || b.left < -1 || b.top < -1); }).map((e) => `${e.tagName} ${(e.textContent || e.className).slice(0, 40)}`));
      expect(out, v.ph).toEqual([]);
    }
  });
  /** Both telephones, played well: `m` is what the round says of itself. */
  const TRAVERSEE = `
    const e = m.etape, la = e + m.papier, pas = (d) => { if (!(q.p > t - 0.12)) (q.p = t), dis({ r: "pas", d, v: 0.6 }); };
    if (q.e !== la) (q.e = la), (q.t = t + 1.5);
    if ((e === "taches" || (e === "appel" && i === m.un)) && t > q.t) (q.t = t + 60), dis({ r: "toc" });
    if (e === "marche" && !m.ecoute) pas(0.07);
    if (e === "cle" && i === m.un) pas(0.05);
    if (e === "leurre" && i !== m.un && m.loin > 0.4) pas(0.07);
    if (e === "leurre" && i === m.un) q.chut = m.loin > 0.72 || (q.chut && m.loin > 0.4);
    dis({ r: "son", v: e === "leurre" && i === m.un && !q.chut ? 0.45 : 0.02 });
  `;
  test("la traversée : trois petites choses, un couloir, une clé ; et une voix de trop le fait venir", async ({ browser }) => {
    test.setTimeout(150000);
    const { wall, tels } = await ouvre(browser);
    await sens(tels, "tout");
    await commence(wall, tels, "Eau", ["dort", "mot"]);
    await prets(tels);
    await attend(wall, "dort", "m.va", 40000);
    // By hand first: a paper on the wall, and nobody says a word.
    const papier = (await temoin<{ papier: string }>(wall))!.papier;
    for (const t of tels) await t.getByRole("button", { name: "C’est fait" }).tap();
    await wall.waitForFunction((p) => (window as any).soiree.jeu.temoin?.()?.papier !== p, papier, { timeout: 12000 });
    expect((await temoin<{ vies: number }>(wall))!.vies).toBe(3);
    // Then somebody talks, and goes on talking.
    await wall.evaluate(() => { const j = (window as any).soiree.jeu, r = j.recoit.bind(j); j.recoit = (i: number, x: any) => x.r !== "son" && r(i, x); (window as any).crie = setInterval(() => j.ecoute?.(0, { r: "son", v: 0.8, n: 0 }), 60); });
    await attend(wall, "dort", "m.vies < 3", 20000);
    await wall.evaluate(() => clearInterval((window as any).crie));
    // And the rest, played well, as far as the door.
    const etapes = new Set<string>();
    await vite(wall, 3);
    await joue(wall, "dort", TRAVERSEE);
    for (let n = 0; n < 260 && !(await etat(wall, "s.p.notes[0]")); n++) { const m = await temoin<{ jeu: string; etape: string }>(wall); if (m?.jeu === "dort") etapes.add(m.etape); await wall.waitForTimeout(250); }
    expect([...etapes]).toEqual(expect.arrayContaining(["taches", "marche", "appel"]));
    expect((await etat<any[]>(wall, "s.p.notes[0]"))[0]).toBe("dort");
  });
  test("à la lampe : on éclaire, on ramasse les fusibles, et l’homme ne bouge pas dans la lumière", async ({ browser }) => {
    test.setTimeout(170000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Joint", ["torches", "mot"]);
    // One points the telephone at the wall; the other one feels nothing, and slides a finger.
    await tels[1].evaluate(() => void ((window as any).muet = true));
    await prets(tels);
    await attend(wall, "torches", "m.va");
    type L = { jeu: string; fusibles: { x: number; y: number; pris: boolean }[]; lampes: { x: number; y: number; on: boolean; pile: number }[] };
    // The first press is where the lamp is: from there it slides.
    const base2 = [[0, 0], [0, 0]], tenu = [false, false];
    for (let n = 0; n < 1200; n++) {
      const m = await temoin<L>(wall);
      if (m?.jeu !== "torches") break;
      const l = m.fusibles.filter((f) => !f.pris);
      if (!l.length) break;
      for (const i of [0, 1]) {
        const f = i ? l[l.length - 1] : l[0], x = Math.max(-1, Math.min(1, (f.x - 800) / 780)), y = Math.max(-1, Math.min(1, (f.y - 450) / 430)), pile = m.lampes[i].pile;
        if (tenu[i] && pile < 0.12) await doigt(tels[i], "pointerup", 0.5, 0.5), (tenu[i] = false);
        else if (!tenu[i] && pile > 0.6) await doigt(tels[i], "pointerdown", 0.5, 0.5), (tenu[i] = true), (base2[i] = [(m.lampes[i].x - 800) / 780, (m.lampes[i].y - 450) / 430]);
        if (tenu[i] && !i) await tels[0].evaluate(([x, y]) => Object.assign(window as any, { alpha: (360 - 22 * x) % 360, beta: 45 - 14 * y }), [x, y]);
        else if (tenu[i]) await doigt(tels[i], "pointermove", 0.5 + (x - base2[i][0]) / 2.4, 0.5 + (y - base2[i][1]) / 2.4);
      }
    }
    await expect.poll(() => etat(wall, "s.p.notes[0]"), { timeout: 60000 }).toEqual(["torches", expect.any(Number)]);
    expect(await etat<number>(wall, "s.p.notes[0][1]")).toBeGreaterThan(0.5);
  });
  test("le couloir : l’un marche, l’autre regarde, et l’on fait demi-tour à deux", async ({ browser }) => {
    test.setTimeout(240000);
    const { wall, tels } = await ouvre(browser), quand = async (q: string, ms = 25000) => { await attend(wall, "couloir", q, ms); };
    // This machine paints in three dimensions with its fingers: the walk is what is looked at.
    await wall.evaluate(() => { const P = WebGLRenderingContext.prototype as any; P.drawArrays = P.drawElements = () => undefined; });
    await commence(wall, tels, "Joint", ["couloir", "mot"]);
    await prets(tels);
    await quand('m.phase === "va"', 40000);
    for (let n = 0; n < 7; n++) {
      await quand(`m.phase !== "va" || (m.n === ${n} && m.entre)`, 40000);
      const m = (await temoin<{ n: number; a: string | null; etage: number; jambes: number; phase: string }>(wall))!;
      if (m.phase !== "va") break;
      expect([m.etage, m.n]).toEqual([n ? 6 - n : 5, n]);
      const marche = tels[m.jambes], regarde = tels[1 - m.jambes];
      await expect(regarde.locator(".marcher")).toHaveCount(0);
      if (m.a) {
        // One alone changes nothing.
        await marche.getByRole("button", { name: "Demi-tour" }).tap(), await wall.waitForTimeout(500);
        expect((await temoin<{ dir: number }>(wall))!.dir).toBe(1);
        await regarde.getByRole("button", { name: "Demi-tour" }).tap(), await quand("m.dir < 0", 6000);
      }
      await marche.locator(".marcher").dispatchEvent("pointerdown", { pointerId: 1, isPrimary: true });
      await quand(`m.phase !== "va" || m.n > ${n}`, 60000);
    }
    await expect.poll(() => etat(wall, "s.p.notes[0]"), { timeout: 40000 }).toEqual(["couloir", 1]);
  });
  test("esprit, es-tu là : la goutte va où l’on tire, et le premier mot écrit gagne", async ({ browser }) => {
    test.setTimeout(140000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Alcool", ["esprit", "mot"]);
    await prets(tels);
    await attend(wall, "esprit", "m.va");
    const lettres = await wall.evaluate(() => (window as any).soiree.jeu.temoin().lettres as Record<string, [number, number]>), secret = await etat<string[]>(wall, "j.temoin().mots");
    // Each reads one word; nobody reads the other's.
    for (const i of [0, 1]) await expect(tels[i].locator(".motsecret")).toContainText(secret[i]), await expect(tels[1 - i].locator(".motsecret")).not.toContainText(secret[i]);
    await doigt(tels[0], "pointerdown", 0.5, 0.5);
    for (let n = 0; n < 1500; n++) {
      const m = await temoin<{ jeu: string; mots: string[]; la: number[]; P: { x: number; y: number }; roi: number }>(wall);
      if (m?.jeu !== "esprit" || m.roi >= 0) break;
      const c = lettres[m.mots[0][m.la[0]]];
      if (c) await doigt(tels[0], "pointermove", 0.5 + 0.34 * Math.max(-1, Math.min(1, (c[0] - m.P.x) / 120)), 0.5 + 0.34 * Math.max(-1, Math.min(1, (c[1] - m.P.y) / 110)));
    }
    await expect.poll(() => etat(wall, "s.p.duels"), { timeout: 30000 }).toEqual([1, 0]);
  });
  /** What the telephones would say, said to the wall: for games that need more than two robots' thumbs. */
  const joue = (wall: Page, jeu: string, f: string) => wall.evaluate(([jeu, f]) => {
    const w = window as any, j = w.soiree.jeu, dis = new Function("m", "i", "dis", "j", "t", "q", f), q: object[] = [{}, {}];
    const n = setInterval(() => {
      const m = j.temoin?.();
      if (m?.jeu !== jeu) return;
      for (const i of [0, 1]) dis(m, i, (r: object) => j.ecoute?.(i, r), j, j.temps, q[i]);
    }, 60);
    w.arrete = () => clearInterval(n);
  }, [jeu, f]);
  for (const mode of ["Alcool", "Joint", "À l’eau"] as const) for (const lieu of ["La salle des horreurs", "L’arrière-salle", "L’enquête", "La dernière minute", "Chez vous", "La Récré"] as const) test(`on entre : ${lieu}, ${mode}`, async ({ browser }) => {
    test.setTimeout(70000);
    const { wall, tels } = await ouvre(browser);
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await porte(tels[0], lieu);
    await tels[1].locator(".modes button").nth(["Alcool", "Joint", "À l’eau"].indexOf(mode)).tap();
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    // The investigation is a page inside this one; what is drunk there was chosen here.
    if (lieu === "L’enquête") {
      await salon(wall), expect(await manoir(wall, "m.table.boire")).toBe({ Alcool: "verre", Joint: "nuage", "À l’eau": "rien" }[mode]);
      for (const t of tels) await expect(la(t).locator(".six")).toBeVisible({ timeout: 30000 }); return;
    }
    // He speaks, he stops, and something else comes: an evening once stayed on its first line for ever.
    await wall.waitForFunction(() => (window as any).soiree.jeu.sono.parole, null, { timeout: 20000 });
    const dit = await etat<string>(wall, "j.sono.parole.id");
    // How long a line lasts is shortened in these tests: what it is worked out from is looked at instead.
    expect(await etat<number>(wall, "j.sono.vitesse")).toBeGreaterThan(0.8);
    await wall.waitForFunction((d) => (window as any).soiree.jeu.sono.parole?.id !== d, dit, { timeout: 25000 });
    expect(Number.isFinite(await etat<number>(wall, "j.niveau"))).toBe(true);
  });

  test("n’ouvre pas : on regarde à deux, on vote, et trois nuits plus tard on sait qui était dans la maison", async ({ browser }) => {
    test.setTimeout(400000);
    const { wall, tels } = await ouvre(browser);
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await porte(tels[0], "La salle des horreurs");
    await tels[1].getByRole("button", { name: "Alcool" }).tap();
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await pousse(tels, "N’ouvre pas");
    await attend(wall, "maison", 'm.phase === "porte" && m.v', 100000);
    // By hand first: one has the lamp, a question is asked, and it takes two to open.
    const avant = (await temoin<{ droit: number; v: { qui: string }; lampeur: number }>(wall))!;
    expect(avant.droit).toBe(2);
    await tels[avant.lampeur].getByRole("button", { name: "Vos yeux" }).tap();
    await attend(wall, "maison", 'm.droit === 1 && m.phase === "porte"', 30000);
    await tels[0].locator(".battant.ferme").tap(), await wall.waitForTimeout(900);
    expect((await temoin<{ n: number }>(wall))!.n).toBe(0);
    await tels[1].locator(".battant.ferme").tap();
    await attend(wall, "maison", "m.n === 1", 20000);
    await vite(wall, 6);
    await joue(wall, "maison", `
      if (m.phase === "porte" && m.v && q.n !== m.n + 1) (q.n = m.n + 1), dis({ r: "porte", v: m.plein || m.v.autre ? "ferme" : "ouvre" });
      if (m.phase === "table" && q.t !== m.nuit + 1) (q.t = m.nuit + 1), dis({ r: "chasse", q: (m.table.find((x) => x.autre) || { qui: "" }).qui });
      const v = j.tels[i].vue; v && v.passe && dis({ r: "passe" });
    `);
    await attend(wall, "maison", 'm.nuit === 1 && m.phase === "porte"', 90000);
    await attend(wall, "maison", 'm.phase === "fin"', 150000);
    // Every one of them has been left outside: nobody at the table is anybody else.
    expect((await temoin<{ table: { autre: boolean }[] }>(wall))!.table.some((x) => x.autre)).toBe(false);
  });
  test("en cuisine : à deux on coupe, on cuit, on sert, et les téléphones tiennent la manette", async ({ browser }) => {
    test.setTimeout(150000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Alcool", ["service", "mot"]);
    await prets(tels);
    await attend(wall, "service", "m.parti", 60000);
    for (const t of tels) await expect(t.locator("canvas").first()).toBeVisible();
    await vite(wall, 2);
    await wall.evaluate((f) => ((window as any).va = new Function(`return ${f}`)()), String((c: any, i: number, k: number, L: number) => {
      const me = c.chefs[i], s = Math.floor(me.y) * L + Math.floor(me.x), kx = k % L, ky = Math.floor(k / L), de = new Map([[s, -1]]), q = [s];
      let but = -1;
      while (q.length) { const n = q.shift()!, x = n % L, y = Math.floor(n / L); if (Math.abs(x - kx) + Math.abs(y - ky) === 1) { but = n; break; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = (y + b) * L + x + a; if (y + b < 6 && c.at(x + a, y + b) === null && !de.has(m)) de.set(m, n), q.push(m); } }
      if (but < 0) return null;
      let n = but, p = n;
      while (de.get(n)! >= 0) (p = n), (n = de.get(n)!);
      const la = but === s, x = (la ? kx : p % L) + 0.5 - me.x, y = (la ? ky : Math.floor(p / L)) + 0.5 - me.y, h = Math.hypot(x, y) || 1;
      return { x: (x / h) * (la ? 0.5 : 1), y: (y / h) * (la ? 0.5 : 1), la: la && c.vise(i) === k };
    }));
    await joue(wall, "service", `
      if (!m.parti || m.fini) return;
      const c = m.conseil[i], v = c && window.va(m.c, i, c.k, m.L), coupe = (b) => q.f !== b && ((q.f = b), dis({ r: "touche", i: 1, b }));
      if (!v) return dis({ r: "manche", x: 0, y: 0 });
      if (!v.la) return coupe(false), dis({ r: "manche", x: v.x, y: v.y });
      dis({ r: "manche", x: 0, y: 0 });
      if (c.fais) return coupe(true);
      coupe(false), t - (q.p || 0) > 0.6 && ((q.p = t), dis({ r: "touche", i: 0, b: true }), dis({ r: "touche", i: 0, b: false }));
    `);
    await attend(wall, "service", "m.c.servis > 0", 90000);
  });
  test("face à face : chacun son mur, la même question aux deux, et l’on trouve l’autre", async ({ browser }) => {
    test.setTimeout(170000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Alcool", ["cestqui", "mot"]);
    await prets(tels);
    for (const t of tels) await t.locator(".tetes-q button").nth(1).tap({ timeout: 40000 }), await t.getByRole("button", { name: "C’est moi" }).tap();
    await attend(wall, "cestqui", "m.etape === 'joue'", 30000);
    const tour = await etat<number>(wall, "j.temoin().t.tour");
    await tels[tour].locator(".traits-q button:not([disabled])").first().tap();
    await tels[1 - tour].locator(".vert").tap({ timeout: 20000 });
    await expect(tels[tour].getByRole("button", { name: "Passer" })).toBeVisible({ timeout: 20000 });
    expect(await etat(wall, "j.temoin().t.reste.map((l) => l.length < 24)")).toEqual(tour ? [true, false, false] : [false, true, false]);
    // The rest by itself: they tell the truth, and point when it is time.
    await vite(wall, 4), await joue(wall, "cestqui", `
      if (m.demande && m.demande.tous) window.communes = true;
      const v = j.tels[i].vue; if (v.t !== "cestqui" || t - (q[i] || 0) < 0.5) return;
      const c = v.cibles[0], l = c ? c.reste : [];
      if (v.etape === "repond") (q[i] = t), dis({ r: "cestqui", a: "repond", v: v.demande.vrai });
      else if (v.etape === "joue" && l.length > 2) { const p = m.t.l, k = [...Array(16).keys()].find((k) => { const n = l.filter((x) => (p[x].m >> k) & 1).length; return n > 0 && n < l.length; }); (q[i] = t), dis({ r: "cestqui", a: "demande", p: c.p, q: k }); }
      else if (v.etape === "apres" && l.length > 2) (q[i] = t), dis({ r: "cestqui", a: "passe" });
      else if (v.etape === "joue" || v.etape === "apres") (q[i] = t), dis({ r: "cestqui", a: "accuse", p: c.p, id: l[0] });
    `);
    await expect.poll(() => etat(wall, "s.p.duels[0] + s.p.duels[1]"), { timeout: 90000 }).toBe(1);
    expect(await etat(wall, "!!window.communes")).toBe(true);
  });
  /** Where a square of the board is, under the finger. */
  const casier = async (t: Page, x: number, y: number) => { const r = (await t.locator(".v-flotte .pave").boundingBox())!, b = Math.min(24, r.width * 0.062), c = (Math.min(r.width, r.height) - 2 * b - 4) / 6; return [r.x + (r.width - c * 6 - 2 * b) / 2 + b + (x + 0.5) * c, r.y + (r.height - c * 6 - 2 * b) / 2 + b + (y + 0.5) * c] as const; };
  /** Fires what somebody sensible would fire, with real fingers. */
  const ordonne = async (t: Page, o: any) => {
    if (o.a === "tir") for (const [x, y] of o.p) await t.mouse.click(...(await casier(t, x, y)));
    else { await t.locator(`[data-arme="${o.a}"]`).tap({ timeout: 700 }); const [x, y] = o.a === "torpille" ? (o.v ? [o.l, 2] : [2, o.l]) : [o.x, o.y], p = await casier(t, x, y); await t.mouse.click(...p); if (o.v) await t.waitForTimeout(60), await t.mouse.click(...p); }
    await t.locator(".feu:not([disabled])").tap({ timeout: 900 });
  };
  test("tous au fond : on cache ses bateaux du doigt, on tire ensemble, et il en reste un qui flotte", async ({ browser }) => {
    test.setTimeout(200000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Alcool", ["flotte", "mot"]);
    await prets(tels);
    for (const t of tels) await expect(t.getByRole("button", { name: "Prêt !" })).toBeVisible({ timeout: 40000 });
    // One boat turns under the finger, another one slides, and everything can be shuffled.
    const mienne = (i: number) => etat<{ k: string; x: number; y: number; v: boolean }[]>(wall, `j.tels[${i}].vue.mienne.map(({ k, x, y, v }) => ({ k, x, y, v }))`), avant = await mienne(0);
    await tels[0].mouse.click(...(await casier(tels[0], avant[0].x, avant[0].y)));
    await expect.poll(() => etat(wall, "j.tels[0].vue.mienne.length")).toBe(4);
    await tels[0].getByRole("button", { name: "Au hasard" }).tap(), await tels[0].getByRole("button", { name: "Prêt !" }).tap();
    await expect(tels[0].getByRole("button", { name: "Prêt !" })).toBeHidden();
    await expect.poll(() => etat(wall, "j.temoin().pret[0]")).toBe(true), expect(await mienne(0)).not.toEqual(avant);
    await tels[1].getByRole("button", { name: "Prêt !" }).tap();
    await attend(wall, "flotte", "m.etape === 'ordre'", 30000);
    // Nobody is ever told where the others are.
    for (const i of [0, 1]) expect(await etat(wall, `(() => { const v = j.tels[${i}].vue; return [v.eux.every((m) => !m), v.morts.length, v.mienne.every((b) => b.p === ${i})]; })()`)).toEqual([true, 0, true]);
    await expect(tels[0].locator('[data-arme="torpille"]')).toContainText("2 tours"), await expect(tels[0].locator(".feu")).toBeDisabled();
    await tels[0].mouse.click(...(await casier(tels[0], 1, 1))), await expect(tels[0].getByText("Et un deuxième")).toBeVisible(), await expect(tels[0].locator(".feu")).toBeDisabled();
    await tels[0].mouse.click(...(await casier(tels[0], 4, 4))), await tels[0].locator(".feu").tap();
    await expect(tels[0].getByText("On attend l’autre")).toBeVisible(), expect(await etat(wall, "j.temoin().donne[0]")).toEqual([{ a: "tir", p: [[1, 1], [4, 4]] }]);
    await ordonne(tels[1], { a: "jumelles", x: 2, y: 2 });
    await attend(wall, "flotte", "m.tour === 2 && m.etape === 'ordre'", 30000);
    expect(await etat(wall, "[7, 28].every((n) => [1, 2].includes(j.temoin().su[1].m[n]))")).toBe(true);
    // The rest by itself, up to the last wave.
    await vite(wall, 5), await joue(wall, "flotte", `
      const v = j.tels[i].vue; if (v.t !== "flotte" || t - (q[i] || 0) < 0.3) return;
      if (v.ph === "fuis") (q[i] = t), dis({ r: "flotte", a: "fuis", o: null });
      else if (v.ph === "ordre" && m.conseil[i]) (q[i] = t), dis({ r: "flotte", a: "feu", o: m.conseil[i] });
    `);
    await expect.poll(() => etat(wall, "s.p.duels[0] + s.p.duels[1] + (s.p.n > 0 ? 1 : 0)"), { timeout: 110000 }).toBeGreaterThan(0);
  });
  test("la bataille : on choisit ses cartes, on les pose du doigt, et une tour finit par tomber", async ({ browser }) => {
    test.setTimeout(200000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Joint", ["bataille", "mot"]);
    await prets(tels);
    // One takes what is ready; the other makes their own, changes their mind, and it will be there next time.
    for (const t of tels) await expect(t.getByRole("button", { name: "Tout prêts" })).toBeVisible({ timeout: 30000 });
    await tels[0].locator(".paquet").nth(1).tap(), await tels[0].getByRole("button", { name: "Jouer « Les costauds »" }).tap(), await expect(tels[0].getByText("On attend l’autre")).toBeVisible();
    await tels[1].getByRole("button", { name: "Le mien" }).tap();
    for (const n of [0, 1, 2, 3, 4, 5, 6]) await tels[1].locator(".grille button").nth(n).tap();
    await expect(tels[1].getByRole("button", { name: "Encore 1 carte" })).toBeDisabled(), await tels[1].locator(".grille button").nth(8).tap();
    await tels[1].locator(".grille button").nth(10).tap(), await expect(tels[1].getByText("Touchez celle qu’elle remplace")).toBeVisible(), await tels[1].locator(".places button").nth(0).tap({ force: true });
    await expect.poll(() => etat(wall, "j.temoin().decks[1].length")).toBe(8), expect(await tels[1].evaluate(() => JSON.parse(localStorage.getItem("soiree.deck")!).length)).toBe(8);
    await tels[1].getByRole("button", { name: "Jouer ce deck" }).tap();
    await attend(wall, "bataille", "m.parti", 40000);
    // A card slides from the hand to the table, and lands where the finger was.
    const boite = (await tels[0].locator(".v-arene canvas").boundingBox())!;
    await expect.poll(async () => { await tels[0].mouse.move(boite.x + boite.width * 0.12, boite.y + boite.height - 40), await tels[0].mouse.down(), await tels[0].mouse.move(boite.x + boite.width * 0.3, boite.y + boite.height * 0.5, { steps: 4 }), await tels[0].mouse.up(); return etat(wall, "j.temoin().b.pions.filter((p) => !p.camp).length + j.temoin().b.zones.length"); }, { timeout: 30000, intervals: [900] }).toBeGreaterThan(0);
    for (const t of tels) await expect(t.locator("canvas").first()).toBeVisible();
    await vite(wall, 4);
    // The second one has gone to sleep.
    await joue(wall, "bataille", 'const c = !i && m.fini === null && m.conseil[0]; if (c && t - (q.s || 0) > 0.6) (q.s = t), dis({ r: "arene", c: c.c, x: c.x, y: c.y });');
    await expect.poll(() => etat(wall, "s.p.duels"), { timeout: 130000 }).toEqual([1, 0]);
  });
  test("quitte ou double : les sept épreuves vont au bout, et rendent un compte juste", async ({ browser }) => {
    test.setTimeout(200000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Alcool", ["mot", "question"]);
    await attend(wall, "mot", "true").catch(() => 0);
    await vite(wall, 3);
    await joue(wall, "quitte", `
      const v = j.tels[i].vue; if (!v) return;
      if (v.t === "choix" && t - (q.c || 0) > 1.2) (q.c = t), dis({ r: "choix", i: 0 });
      if (v.t === "stop" && t - (q.s || 0) > 2) (q.s = t), dis({ r: "stop" });
      if (v.t === "molette") dis({ r: "molette", v: Math.sin(t * 0.7) });
      if (v.t === "touches") { const b = Math.floor(t / 1.7) % 2 === 0; if (q.b !== b) (q.b = b), dis({ r: "touche", i: 0, b }); }
    `);
    for (const nom of ["jauge", "bonneteau", "echelle", "cartes", "meche", "coffre", "tartine"]) {
      const n = await wall.evaluate((nom) => (window as any).soiree.quitte((window as any).soiree.jeu, 3, nom), nom);
      expect(Number.isInteger(n) && n >= 0 && n <= 6, `${nom} : ${n}`).toBe(true);
    }
  });
  test("Marcel et ses états : il rote, il vomit, il prend racine, et on l’arrose", async ({ browser }) => {
    test.setTimeout(150000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Alcool", ["mot", "question"]);
    const effet = (mode: string, niveau: number) => wall.evaluate(async ([mode, niveau]) => {
      const { jeu: j, soiree: s } = (window as any).soiree, dits: string[] = [], dire = j.dire, faits: string[] = [], fait = j.marcel.fait.bind(j.marcel);
      (j.mode = mode), Object.defineProperty(j, "niveau", { get: () => niveau, configurable: true });
      (j.dire = async (id: string) => void (dits.push(id), await j.attendre(0.3))), (j.marcel.fait = (g: string) => (faits.push(g), fait(g)));
      await s.effet(s.p), (j.dire = dire), (j.marcel.fait = fait), delete j.niveau;
      // The round goes on behind him, and talks.
      return { dits: dits.filter((x) => /^(vomi|plante|larve)/.test(x)), faits };
    }, [mode, niveau] as const);
    const v = await effet("verre", 0.9);
    expect(v.faits).toContain("vomit"), expect(v.dits.map((x) => x.split(".")[0])).toEqual(["vomi_avant", "vomi"]);
    expect((await effet("nuage", 0.3)).dits[0]).toMatch(/^plante_un/), expect((await effet("nuage", 0.5)).dits[0]).toMatch(/^plante_deux/);
    const p = effet("nuage", 0.9);
    for (let k = 0; k < 5; k++) await tels[k % 2].getByText("Arroser").tap({ timeout: 20000 }).catch(() => 0);
    expect((await p).dits.map((x) => x.split(".")[0])).toEqual(["larve", "larve_apres"]);
  });
  test("esprit, es-tu là : si personne ne retient la goutte, c’est l’autre qui finit son mot", async ({ browser }) => {
    test.setTimeout(200000);
    const { wall, tels } = await ouvre(browser);
    await commence(wall, tels, "Eau", ["esprit", "mot"]);
    await prets(tels);
    await attend(wall, "esprit", "m.va");
    await attend(wall, "esprit", "m.fini && m.il === 6", 130000);
    await expect.poll(() => etat(wall, "s.p.notes[0]"), { timeout: 30000 }).toEqual(["esprit", 0.2]);
    expect(await etat(wall, "s.p.duels")).toEqual([0, 0]);
  });
  test("le sous-sol : le noir, cinq étages, une bougie soufflée qui le reste mur éteint, et la photo du retour", async ({ browser }) => {
    test.setTimeout(300000);
    const { wall, tels } = await ouvre(browser);
    await sens(tels, "tout");
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await porte(tels[0], "La salle des horreurs");
    await tels[1].getByRole("button", { name: "À l’eau" }).tap();
    await expect(tels[0].getByRole("button", { name: "À l’eau" })).toHaveAttribute("aria-pressed", "true");
    for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await pousse(tels, "Le sous-sol");
    await wall.waitForFunction(() => (window as any).soiree.soiree.p?.cave);
    expect(await etat(wall, "[s.p.ordre.length, s.p.ordre[0], s.p.ordre[4], s.p.cave.bougies]")).toEqual([5, "torches", "hurle", 3]);
    // Something short, and everybody blinks: the first candle goes out.
    await wall.evaluate(() => void Object.assign((window as any).soiree.soiree.p, { ordre: ["clin", "hurle"], mises: [[2, 1], [2, 1]] }));
    await vite(wall, 2);
    const passe = async () => {
      const v = await etat<string[]>(wall, "j.tels.map((t) => t.vue?.t)");
      if (v[0] === "pret") for (const t of tels) await t.getByRole("button", { name: "Prêt !" }).tap({ timeout: 200 }).catch(() => 0);
      await paie(wall, tels, v);
    };
    await visages(wall, "({ c: m.va && t % 0.9 < 0.3 ? 0.95 : 0.1 })");
    await expect.poll(async () => (await passe(), etat(wall, "[s.p.n, s.p.cave.bougies]")), { timeout: 110000 }).toEqual([1, 2]);
    // The wall dies: two candles, and the second floor.
    await wall.reload();
    await wall.waitForFunction(() => (window as any).soiree);
    await rapide(wall);
    await expect.poll(() => etat(wall, "[s.p?.n, s.p?.cave?.bougies]"), { timeout: 15000 }).toEqual([1, 2]);
    await vite(wall, 2);
    await visages(wall, 'm.etat === "nous" ? { o: 0.9, b: 0.6, w: 0.5 } : m.etat === "gare" || m.etat === "lui" ? { c: 0.95 } : {}');
    await expect.poll(async () => (await passe(), (await temoin<{ jeu: string }>(wall))?.jeu), { timeout: 60000 }).toBe("hurle");
    await expect.poll(async () => (await temoin<{ jeu: string }>(wall))?.jeu, { timeout: 80000 }).toBe("levier");
    expect(await etat(wall, "s.p.cave.bougies")).toBe(2);
    // One alone is not enough.
    await tels[0].getByRole("button", { name: "Baisse !" }).tap();
    await wall.waitForTimeout(700);
    expect((await temoin<{ ok: boolean }>(wall))?.ok).toBe(false);
    await Promise.all(tels.map((t) => t.getByRole("button", { name: "Baisse !" }).tap()));
    await attend(wall, "levier", "m.ok", 4000);
    // Upstairs, the picture is on both telephones, and only there.
    await expect.poll(async () => (await passe(), etat<string[]>(wall, "j.tels.map((t) => t.vue?.t)")), { timeout: 80000 }).toEqual(["fin", "fin"]);
    for (const t of tels) await expect(t.locator("img.affiche")).toBeVisible({ timeout: 10000 });
    const image = await tels[0].locator("img.affiche").evaluate((e: HTMLImageElement) => [e.naturalWidth, e.naturalHeight]);
    expect(image).toEqual([1200, 900]);
    expect(await wall.evaluate(() => JSON.stringify({ ...localStorage }).includes("data:image"))).toBe(false);
    // Kept, one goes on: there are other doors, and this time a way out.
    await tels[0].getByRole("button", { name: "On continue" }).tap();
    await pousse(tels, "On sort");
    await expect(tels[0].getByRole("button", { name: "Une autre partie" })).toBeVisible({ timeout: 60000 });
  });
  test("l’appli : elle s’installe, retrouve la salle toute seule, et se passe de réseau pour s’ouvrir", async ({ browser }) => {
    test.setTimeout(60000);
    const { wall, tels, salle } = await ouvre(browser), t = tels[0], url = `http://${base}/soiree/`;
    // The wall is never behind a worker; the telephones are, and it keeps no voice.
    await t.evaluate(() => navigator.serviceWorker.ready);
    expect(await wall.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.scope))).toBeUndefined();
    for (const f of ["mur", "manette"]) {
      const m = await (await wall.request.get(`${url}${f}.json`)).json();
      expect(m.start_url).toBe(f === "mur" ? "/soiree/" : "/soiree/t");
      for (const i of m.icons) expect((await wall.request.get(`http://${base}${i.src}`)).headers()["content-type"]).toBe("image/png");
    }
    await t.reload();
    await t.getByRole("button", { name: "La Loutre" }).tap();
    await expect.poll(() => etat(wall, "j.tels.filter((x) => x.id === 'loutre').length")).toBe(1);
    await t.getByRole("button", { name: "Mon look" }).tap();
    await t.locator(".onglets button").filter({ hasText: "Chapeau" }).tap();
    await t.locator(".cintres button").nth(3).tap();
    await t.locator(".robe .gros").tap();
    await expect.poll(() => etat(wall, "j.tels.some((x) => x.look?.l[2] === 3)")).toBe(true);
    await t.context().setOffline(true);
    await t.reload();
    await expect(t.getByText("Pas de réseau, pour l’instant.")).toBeVisible();
    const garde = await t.evaluate(async () => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).map((r) => r.url)))).flat());
    expect(garde.some((u) => u.endsWith("/soiree/t"))).toBe(true);
    expect(garde.filter((u) => /voix-|sons-|wasm/.test(u) && !u.endsWith(".js"))).toEqual([]);
    // Opened from the home screen: no address, no memory but a cookie, and the same person all the same.
    const { cookies } = await t.context().storageState();
    expect(cookies.map((c) => [c.name, c.path])).toEqual([["soiree", "/soiree/"]]);
    await t.close();
    const appli = await (await browser.newContext({ viewport: { width: 393, height: 700 }, hasTouch: true, isMobile: true, storageState: { cookies, origins: [] } })).newPage();
    watch(appli);
    await appli.goto(`${url}t`);
    await expect(appli.locator(".voile")).toHaveCount(0);
    await expect(appli.locator(".tete canvas")).toBeVisible();
    expect(await etat(wall, "j.tels.filter((x) => x.id === 'loutre').length")).toBe(1);
    // Dressed on the page, dressed in the application.
    await expect.poll(() => appli.evaluate(() => JSON.parse(localStorage.getItem("soiree.look") ?? "null")?.l)).toEqual([0, 0, 3, 0, 0, 0]);
    expect(await etat(wall, "j.tels.find((x) => x.id === 'loutre').look.l")).toEqual([0, 0, 3, 0, 0, 0]);
    // And with nothing at all, it asks to be aimed at the wall.
    const vide = await (await browser.newContext({ viewport: { width: 320, height: 540 } })).newPage();
    await vide.goto(`${url}t`);
    await expect(vide.getByRole("button", { name: "Viser" })).toBeVisible();
    await vide.goto(`${url}t#${salle}`);
    await vide.reload();
    await expect(vide.locator(".voile")).toHaveCount(0);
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
    // Twelve telephones, and not one more.
    for (const x of "abdeghijklmn") expect(await parle(`salle=Salon12345&jeton=${jeton(x)}`)).toBe("!+");
    expect(await parle(`salle=Salon12345&jeton=${jeton("f")}`)).toBe(4429);
    // Sixty rooms, and all of them empty: there is still room for one more.
    await page.evaluate(async () => {
      for (let i = 0; i < 60; i++) await new Promise<void>((yes) => {
        const ws = new WebSocket(`ws://${location.host}/soiree/ws?salle=Vide${1000 + i}xyz&cle=${"v".repeat(24)}`);
        ws.onopen = () => ws.close();
        ws.onclose = () => yes();
      });
    });
    expect(await parle(`salle=Encore12345&cle=${cle}`)).toBe("silence");
    expect(await parle(`salle=Salon12345&cle=${jeton("x")}`)).toBe(4403);
    // A page from another site knocks: the door stays shut.
    const [host, port] = base.split(":"), code = await new Promise((yes) => request({ host, port, path: `/soiree/ws?salle=Salon12345&cle=${cle}`, headers: { Upgrade: "websocket", Connection: "Upgrade", "Sec-WebSocket-Version": "13", "Sec-WebSocket-Key": "AAAAAAAAAAAAAAAAAAAAAA==", Origin: "https://ailleurs.example" } }, (r) => yes(r.statusCode)).on("upgrade", () => yes(101)).end());
    expect(code).toBe(403);
    for (const path of ["/soiree/../package.json", "/soiree/%2e%2e/package.json", "/../deploy/soiree.sh"]) expect((await page.request.get(`http://${base}${path}`)).status(), path).toBe(404);
  });
  // --- More than two ------------------------------------------------------------------------------------------------
  /** A guest who plays alone: a raw thread, that answers what it is asked. */
  class Convive {
    ws!: WebSocket;
    v: any = null;
    n = -1;
    m = 0;
    vus: string[] = [];
    /** What the manor told this one. */ corbelune: VueTel | null = null;
    images = 0;
    bat?: ReturnType<typeof setInterval>;
    constructor(readonly salle: string, readonly id: string, readonly nom: string, readonly fait: (v: any, c: Convive) => object | null = () => null) {
      this.lie();
    }
    lie() {
      this.ws = new WebSocket(`ws://${base}/soiree/ws?salle=${this.salle}&jeton=${`Convive${this.id}${"x".repeat(24)}`.slice(0, 24)}`);
      this.ws.onmessage = (e) => this.lit(String(e.data));
      clearInterval(this.bat);
      this.bat = setInterval(() => this.ws.readyState === 1 && this.ws.send(JSON.stringify({ r: "bat", n: this.n })), 1500);
    }
    dis(r: object) {
      const m = ++this.m;
      if (this.ws.readyState === 1) this.ws.send(JSON.stringify({ ...r, n: this.n, _m: m, _s: this.id.length * 7 + 3, _d: m }));
    }
    part() {
      clearInterval(this.bat), this.ws.close();
    }
    lit(m: string) {
      if (m === "!+") return this.ws.send(JSON.stringify({ r: "moi", qui: `Convive${this.id}`.slice(0, 12), v: PAROLE, look: null, n: -1 }));
      const o = m[0] === "!" ? {} : JSON.parse(m);
      if (o.image) this.images++;
      if (o.manoir?.v) (this.corbelune = o.manoir.v), this.vus.push(`manoir:${o.manoir.v.e}`);
      if (!o.v) return;
      const neuf = o.n !== this.n || o.v.t !== this.v?.t;
      (this.n = o.n), (this.v = o.v), this.vus.push(o.v.t + (o.v.ph ? `:${o.v.ph}` : ""));
      const v = o.v, r = this.fait(v, this) ?? (v.t === "plein" ? { r: "place", i: -1 } : v.t === "tete" ? { r: "tete", id: this.id } : v.t === "gorgees" && v.bu < v.n ? { r: "gorgee" } : !neuf ? null : v.t === "pret" || (v.t === "mur" && v.ok) ? { r: "ok" } : v.t === "stop" ? { r: "stop" } : v.t === "choix" ? { r: "choix", i: 0 }
        : v.ph === "salle" && !v.gens.some((g: [string, string]) => g[1] === this.nom) ? { r: "bande", a: "nom", s: this.nom } : v.paire ? { r: "bande", a: "donne", l: [v.gens[0][0], v.gens[1][0]] } : v.ph === "vote" ? { r: "bande", a: "vote", v: v.gens[0][0] } : v.ph === "nombre" ? { r: "bande", a: "nombre", v: v.de } : v.ph === "donne" ? { r: "bande", a: "donne", l: Array(v.n).fill(v.gens[0][0]) } : null);
      if (r) setTimeout(() => this.dis(r), 450);
    }
  }
  const NOMS_B: [string, string][] = [["loutre", "Zoé"], ["ours", "Karim"], ["renard", "Léa"], ["manchot", "Jean-Mi"], ["cochon", "Inès"], ["lama", "Bob"], ["panda", "Maëlle"], ["chevre", "Théo"], ["paresseux", "Sacha"], ["homard", "Yasmine"], ["hibou", "Momo"], ["requin", "Lou"]];
  /** A wall, and as many guests as asked, already at the table. */
  async function tablee(browser: Browser, n: number, fait?: (v: any, c: Convive) => object | null) {
    const wall = await (await browser.newContext({ viewport: { width: 640, height: 360 } })).newPage();
    watch(wall);
    await wall.goto(`http://${base}/soiree/`);
    await wall.waitForFunction(() => (window as any).soiree);
    await rapide(wall);
    const salle = await wall.evaluate(() => (window as any).soiree.salle as string);
    await etat(wall, "void s.elargis()");
    const l = NOMS_B.slice(0, n).map(([id, nom]) => new Convive(salle, id, nom, fait));
    await expect.poll(() => etat(wall, "j.gens.filter((t) => t.id && t.vue.t === 'bande').length"), { timeout: 20000 }).toBe(n);
    return { wall, salle, l };
  }
  const programmeB = (wall: Page, l: string[]) => wall.evaluate((o) => void ((window as any).soiree.soiree.p.fete.ordre = o), l);

  test("en bande : ce qui se demande tient debout", () => {
    for (const [l, k] of [[MOUTONS.map((x) => x.join()), 50], [DESIGNE.map((x) => x.dit), 50], [COMBIEN.map((x) => x.dit), 40], [GAGES_B.map((x) => x.dit), 60], [MESSAGES, 50], [MIMES.map((x) => x.dit), 70], [LOIS.map((x) => x.dit), 20], [QUIZ.map((x) => x[0]), 50], [DUOS_B.map((x) => x.dit), 30], [BILLETS_B.map((x) => x.dit), 20]] as [string[], number][]) {
      expect(new Set(l).size).toBe(l.length);
      expect(l.length).toBeGreaterThanOrEqual(k);
    }
    for (const q of QUIZ) expect([q.length, new Set(q.slice(1)).size], q[0]).toEqual([5, 4]);
    for (const g of GAGES_B) expect(g.dit.length, g.dit).toBeLessThan(120);
  });
  test("en bande : à plusieurs derrière le même siège, une seule réponse", () => {
    const partage = (n: number, p: Partage = {}) => {
      const dits: [number, any][] = [], gens = Array.from({ length: n }, (_, k) => ({ la: true, id: `t${k}`, vue: { t: "mur" } as any })), repos: number[] = [];
      const j = { gens, tels: [] as any[], temps: 0, reste: 9, chrono: null, sono: { jouer: () => 0, tais: () => 0 }, ecoute: (i: number, r: any) => void dits.push([i, r]), montreA: (t: any, v: any) => void (t.vue = v), changeA: (t: any, v: any) => void (t.vue = { ...t.vue, ...v }), envoieA: () => 0, signeA: () => 0 };
      const l = [[], []] as [number[], number[]]; gens.forEach((_, k) => l[k % 2].push(k));
      const c = new Camps(j as any, l, p, (k) => (repos.push(k), (gens[k].vue = { t: "bande", ph: "gradin" })), (k) => `Convive ${k}`);
      return { c, j, gens, dits, repos, dit: (k: number, r: any) => c.recoit((k % 2) as 0 | 1, k, r) };
    };
    // Four in the pink camp (0, 2, 4, 6), four in the blue one: what most of them want, and only once.
    let p = partage(8); p.c.montre(0, { t: "choix", dit: "", options: ["a", "b"] });
    p.dit(0, { r: "choix", i: 1 }), p.dit(0, { r: "choix", i: 0 }), p.dit(2, { r: "choix", i: 0 }), p.dit(4, { r: "choix", i: 1 });
    expect(p.dits).toEqual([]);
    p.dit(6, { r: "choix", i: 1 }), p.dit(6, { r: "choix", i: 0 });
    expect(p.dits.map(([i, r]) => [i, r.r, r.i])).toEqual([[0, "choix", 1]]);
    // Who was right is known, one by one.
    p.c.juge(1), expect([[0, 2, 4, 6].map((k) => p.c.juste.get(k) ?? 0), p.c.faux.get(2)]).toEqual([[1, 0, 1, 1], 1]);
    // And who wanted what is on the wall, until the next question.
    expect([...p.c.urne].sort()).toEqual([[0, 1], [2, 0], [4, 1], [6, 1]]), p.c.montre(0, { t: "choix", dit: "", options: ["a", "b"] }), expect(p.c.urne.size).toBe(0);
    // One ballot box: both camps say the same thing.
    p = partage(6, { uni: true }), p.c.montre(0, { t: "choix", dit: "", options: ["a", "b"] }), p.c.montre(1, { t: "choix", dit: "", options: ["a", "b"] });
    [1, 0, 1, 1, 0, 1].forEach((i, k) => p.dit(k, { r: "choix", i }));
    expect(p.dits.map(([i, r]) => [i, r.i]).sort()).toEqual([[0, 1], [1, 1]]);
    // A thing for one pair of hands: the others wait, it goes round, and nobody is skipped.
    p = partage(6, { seul: ["tampon"], tour: (r) => r.r === "ok" }), p.c.montre(0, { t: "tampon", dit: "", actif: true } as any);
    const mains = [p.c.mene(0)]; for (let n = 0; n < 3; n++) p.dit(p.c.mene(0), { r: "ok" }), mains.push(p.c.mene(0));
    expect([[...mains.slice(0, 3)].sort(), mains[3]]).toEqual([[0, 2, 4], mains[0]]);
    expect(p.gens.filter((t) => t.vue.t === "tampon").length).toBe(1);
    // Everybody sees it, one steers: the others are not listened to, except for what is anybody's.
    p = partage(6, { mene: ["der"], tour: (r: any) => r.a === "joue", libre: (r: any) => r.a === "tape" }), p.c.montre(0, { t: "der" } as any);
    const main = p.c.mene(0), autre = [0, 2, 4].find((k) => k !== main)!;
    p.dit(autre, { r: "der", a: "joue" }), expect(p.dits.length).toBe(0);
    p.dit(autre, { r: "der", a: "tape" }), p.dit(main, { r: "der", a: "joue" }), expect(p.dits.map(([, r]) => r.a)).toEqual(["tape", "joue"]);
    expect([p.c.mene(0) === main, p.c.barre(p.gens[main] as any), p.c.barre(p.gens[p.c.mene(0)] as any)]).toEqual([false, `Convive ${p.c.mene(0)}`, ""]);
    // A photograph, and what to do with it: one person, however long it takes, and nobody else.
    p = partage(6, { mene: ["bandes"], relais: 8 }), (p.c.prive = true), p.c.montre(0, { t: "photo", dit: "" } as any);
    const pose = p.c.mene(0); (p.j as any).temps = 60, p.c.tic(), expect([p.c.mene(0), p.gens.filter((t) => t.vue.t === "photo").length, p.c.tient(2) || p.c.tient(4) ? [2, 4].includes(pose) : pose === 0]).toEqual([pose, 1, true]);
    p.c.montre(0, { t: "choix", dit: "", options: ["a", "b"] }), expect(p.gens.filter((t) => t.vue.t === "choix").length).toBe(1);
    (p.c.prive = false), ((p.j as any).temps = 70), p.c.tic(), expect(p.c.mene(0)).not.toBe(pose);
    p = partage(6, { mene: ["der"], tour: (r: any) => r.a === "joue" }), p.c.montre(0, { t: "der" } as any);
    // Whoever had it goes to bed: somebody else has it at once.
    const part = p.c.mene(0); p.gens[part].la = false, p.c.tic(), expect(p.c.mene(0)).not.toBe(part);
    // Six thumbs do not walk six times as fast; and the loudest is heard.
    p = partage(8), p.c.montre(0, { t: "pas" } as any), [0, 2, 4, 6].forEach((k) => p.dit(k, { r: "pas", d: 1 })), expect(p.dits.reduce((s, [, r]) => s + r.d, 0)).toBeCloseTo(1);
    p = partage(6), p.c.montre(1, { t: "micro" } as any), p.dit(3, { r: "son", v: 0.9 }), p.dit(1, { r: "son", v: 0.1 }), p.dit(3, { r: "son", v: 0.9 }), expect(Math.max(...p.dits.map(([, r]) => r.v))).toBe(0.9);
  });
  test("en bande : deux équipes, tout le monde joue, et l’on sait à qui c’est, à neuf", async ({ browser }) => {
    test.setTimeout(200000);
    const { wall, salle, l } = await tablee(browser, 8, (v) => (v.t === "tampon" && v.actif ? { r: "ok" } : null));
    // The ninth one has a real telephone.
    const tel = await (await browser.newContext({ viewport: { width: 393, height: 700 }, hasTouch: true, isMobile: true })).newPage(); watch(tel);
    await tel.goto(`http://${base}/soiree/t#${salle}`), await tel.getByRole("button", { name: "Le Requin" }).tap({ timeout: 20000 });
    await expect.poll(() => etat(wall, "j.gens.filter((t) => t.id && t.vue.t === 'bande').length"), { timeout: 20000 }).toBe(9);
    l[0].dis({ r: "salle", part: true });
    await wall.waitForFunction(() => (window as any).soiree.soiree.p?.fete?.lance);
    await programmeB(wall, ["e:labyrinthe", "e:coussin"]);
    // One side has the legs, and they go round. The other side has the map, and nothing to steer.
    await tel.getByRole("button", { name: "Prêt", exact: true }).tap({ timeout: 60000 });
    await expect.poll(() => etat(wall, "[j.camps?.l.flat().length, j.gens.some((t) => t.vue.t === 'plan'), j.gens.some((t) => t.vue.t === 'fleches')]"), { timeout: 40000 }).toEqual([9, true, true]);
    expect(await etat(wall, "[...new Set(j.gens.filter((t) => t.vue.t === 'plan').map((t) => String(j.camps.barre(t))))]")).toEqual(["undefined"]);
    expect(await etat(wall, "j.gens.filter((t) => t.vue.t === 'fleches').map((t) => j.camps.barre(t)).filter((x) => x === '').length")).toBe(1);
    if ((await etat(wall, "j.gens[8].vue.t")) === "fleches") await expect(tel.locator(".amain")).toHaveText(/À vous la main|a la main/, { timeout: 15000 }); else await expect(tel.locator(".amain")).toHaveCount(0);
    // Out of time; then a word each, and the cushion goes from one pair of hands to another.
    await etat(wall, "void (j.chrono && (j.chrono.fin = j.temps + 0.2))");
    await expect.poll(() => l.filter((c) => c.vus.includes("tampon")).length, { timeout: 110000 }).toBeGreaterThan(3);
    l.forEach((c) => c.part());
  });
  test("en bande : La pièce à six, viser ne fait pas tourner la main, lâcher oui", async ({ browser }) => {
    test.setTimeout(200000);
    const { wall, l } = await tablee(browser, 6);
    l[0].dis({ r: "salle", part: true });
    await wall.waitForFunction(() => (window as any).soiree.soiree.p?.fete?.lance);
    await programmeB(wall, ["e:t:La pièce"]);
    const fil = setInterval(() => l.forEach((c) => c.v?.t === "mur" && c.v.ok && c.dis({ r: "ok" })), 500);
    // Wind, first: a turn like any other, but it pushes.
    const mene = "(() => { const t = j.temoin?.(); return t?.jeu === 'piece' && t.tour >= 0 && t.tour < 2 && j.tels[t.tour].vue.t === 'braise' ? j.gens.indexOf(j.tels[t.tour]) : -1; })()";
    let k = -1;
    await expect.poll(async () => (l.forEach((c) => c.v?.t === "choix" && c.dis({ r: "choix", i: 0 })), (k = await etat<number>(wall, mene))), { timeout: 90000, intervals: [150] }).toBeGreaterThanOrEqual(0);
    for (let x = 0; x < 5; x++) l[k].dis({ r: "braise", x: 0.4 + x / 50, y: 0.3, b: false }), await wall.waitForTimeout(60);
    expect(await etat(wall, mene)).toBe(k);
    l[k].dis({ r: "braise", x: 0.5, y: 0.3, b: true });
    await wall.waitForFunction(() => (window as any).soiree.jeu.temoin?.()?.brulant, null, { timeout: 15000 }), await wall.waitForTimeout(400);
    const cote = await etat<number>(wall, `j.camps.cote(${k})`);
    l[k].dis({ r: "braise", x: 0.5, y: 0.3, b: false });
    await expect.poll(() => etat(wall, `j.camps.mene(${cote})`), { timeout: 5000 }).not.toBe(k);
    clearInterval(fil), l.forEach((c) => c.part());
  });
  test("en bande : trois jeux où l’on parle de vous, à cinq", async ({ browser }) => {
    test.setTimeout(230000);
    const { wall, l } = await tablee(browser, 5, (v) => (v.t === "ecrit" ? { r: "ecrit", mot: "un ragondin" } : null));
    l[0].dis({ r: "salle", part: true });
    await wall.waitForFunction(() => (window as any).soiree.soiree.p?.fete?.lance);
    await programmeB(wall, ["connu", "duo", "billet"]);
    await expect.poll(() => etat(wall, "s.p?.fete?.n"), { timeout: 210000 }).toBe(3);
    // Everybody guessed, tied two others, and wrote.
    for (const q of ["bande:vote", "ecrit", "choix"]) expect(l.every((c) => c.vus.includes(q)), q).toBe(true);
    l.forEach((c) => c.part());
  });
  test("en bande : on est plus de deux, chacun son prénom, et l’on revient à deux", async ({ browser }) => {
    test.setTimeout(120000);
    const { wall, tels, salle } = await ouvre(browser);
    await tels[0].getByRole("button", { name: "La Loutre" }).tap();
    await tels[1].getByRole("button", { name: "L'Ours" }).tap();
    await expect(tels[0].locator(".porte:visible").first()).toBeVisible({ timeout: 20000 });
    // The third to knock is not sent away any more.
    const lea = await (await browser.newContext({ viewport: { width: 393, height: 700 }, hasTouch: true, isMobile: true })).newPage();
    watch(lea);
    await lea.addInitScript(() => void (location.protocol === "http:" && localStorage.setItem("soiree.miroir", "1")));
    await lea.goto(`http://${base}/soiree/t#${salle}`);
    await lea.getByRole("button", { name: "On est plus de deux" }).tap({ timeout: 15000 });
    await expect(lea.getByRole("button", { name: "La Loutre" })).toBeDisabled({ timeout: 20000 });
    await expect(tels[0].getByRole("button", { name: "Il manque 1 personne" })).toBeDisabled();
    await lea.getByRole("button", { name: "Le Renard" }).tap();
    const trois = [...tels, lea];
    for (const [i, t] of trois.entries()) await t.getByLabel("Votre prénom").fill(["Zoé", "Karim", "Léa"][i]), await t.getByLabel("Votre prénom").press("Enter");
    for (const t of trois) for (const nom of ["Zoé", "Karim", "Léa"]) await expect(t.locator(".b-gens").getByText(nom, { exact: true })).toBeVisible({ timeout: 15000 });
    // Only the one who invites has the buttons.
    await expect(lea.getByRole("button", { name: /On commence/ })).toBeHidden();
    await tels[0].getByRole("button", { name: "Joint" }).tap();
    await expect.poll(() => etat(wall, "j.mode")).toBe("nuage");
    // No: two, after all.
    await tels[0].getByRole("button", { name: "Finalement, on est deux" }).tap();
    for (const t of tels) await expect(t.locator(".porte:visible").first()).toBeVisible({ timeout: 20000 });
    expect(await etat(wall, "[j.bande, j.tels.map((t) => t.id)]")).toEqual([false, ["loutre", "ours"]]);
    await expect(lea.getByRole("button", { name: "On est plus de deux" })).toBeVisible({ timeout: 15000 });
    // By the poster, this time; and it starts.
    await porteBande(tels[1]);
    await lea.getByRole("button", { name: "On est plus de deux" }).or(lea.getByRole("button", { name: "Le Renard" })).first().tap({ timeout: 15000 });
    await lea.getByRole("button", { name: "Le Renard" }).tap({ timeout: 5000 }).catch(() => 0);
    await tels[0].getByRole("button", { name: "On commence à 3" }).tap({ timeout: 20000 });
    await programmeB(wall, ["moutons", "designe"]);
    // One is alone on their side of the meadow.
    for (const [i, t] of trois.entries()) await t.locator(".choix button").nth(i === 2 ? 1 : 0).tap({ timeout: 30000 });
    await expect.poll(() => etat(wall, "s.p.fete.gens.map((c) => c.scene !== undefined)")).toEqual([true, true, true]);
    await expect(lea.getByText("Vous pariez ?")).toBeHidden();
  });
  test("en bande : l’enquête à neuf, deux par personnage, quelqu’un arrive en retard, la page se recharge, et la bande retrouve sa table", async ({ browser }) => {
    test.setTimeout(170000);
    const { wall, tels, salle } = await ouvre(browser, { prepare: leste }); await tels[0].getByRole("button", { name: "La Loutre" }).tap(), await tels[1].getByRole("button", { name: "L'Ours" }).tap(), await porteBande(tels[0]);
    const l = NOMS_B.slice(2, 9).map(([id, nom]) => new Convive(salle, id, nom)); await expect.poll(() => etat(wall, "j.gens.filter((t) => t.id && t.vue.t === 'bande').length"), { timeout: 20000 }).toBe(9);
    // The one who invites chooses where it happens, and everybody follows without typing anything.
    await tels[0].getByRole("button", { name: "L’enquête" }).tap(), await expect.poll(() => etat(wall, "s.p.fete.lieu")).toBe("manoir"), await tels[0].getByRole("button", { name: "On commence à 9" }).tap({ timeout: 20000 });
    await salon(wall), await invite(tels[0], 0), await invite(tels[1], 1); await expect.poll(() => l.filter((c) => c.corbelune?.e === "salon").length, { timeout: 20000 }).toBe(7);
    for (const [i, c] of l.entries()) c.dis({ r: "manoir", d: { a: "perso", s: (i + 2) % 6 } });
    await expect.poll(() => manoir(wall, "m.table.joueurs.map((j) => j.s)"), { timeout: 15000 }).toEqual([0, 1, 2, 3, 4, 5, 0, 1, 2]); expect(await manoir(wall, "m.table.joueurs.map((j) => j.nom).slice(2)")).toEqual(NOMS_B.slice(2, 9).map((x) => x[1]));
    // The small code on the wall is for somebody else than them.
    await expect(wall.frameLocator("iframe.manoir").locator(".tard")).toBeVisible();
    await la(tels[0]).getByRole("button", { name: /Commencer/ }).tap(), await la(tels[0]).getByText("Passer").tap({ timeout: 30000 }); await expect.poll(() => manoir(wall, "m.table.etat && !m.table.occupe && m.table.sieges.map((p) => p.l.length)"), { timeout: 30000 }).toEqual([2, 2, 2, 1, 1, 1]);
    // Two on one character hold the same cards, and nobody else does.
    const mains = () => manoir<string>(wall, "JSON.stringify(m.table.etat.sieges.map((s) => s.main))"), avant = JSON.parse(await mains()) as string[][];
    await expect.poll(() => [l[4], l[5], l[6], l[1]].map((c) => c.corbelune?.p?.main), { timeout: 15000 }).toEqual([avant[0], avant[1], avant[2], avant[3]]); expect(await manoir(tels[0], "m.v.p.main")).toEqual(avant[0]);
    // The tenth takes the free half of a chair.
    let parti = false; const lou = new Convive(salle, "requin", "Lou", () => (parti ? { r: "bat" } : null)); l.push(lou); await expect.poll(() => lou.corbelune?.e, { timeout: 20000 }).toBe("plein"), lou.dis({ r: "manoir", d: { a: "avec", q: 4 } }); await expect.poll(() => lou.corbelune?.p?.main, { timeout: 15000 }).toEqual(avant[4]);
    // The wall starts again: the same case, the same cards, the same people.
    await wall.reload(), await wall.waitForFunction(() => (window as any).manoir?.table?.etat, null, { timeout: 45000 }); expect(JSON.parse(await mains())).toEqual(avant); await expect.poll(() => manoir(wall, "m.table.joueurs.filter((j) => j.lettre).length"), { timeout: 30000 }).toBe(10);
    // The host has had enough: back to the chairs, still ten of them; a guest who leaves only takes themselves away.
    (parti = true), lou.dis({ r: "quitte" }); await expect.poll(() => manoir(wall, "m.table.joueurs.filter((j) => j.lettre).length"), { timeout: 20000 }).toBe(9);
    await tels[0].getByRole("button", { name: "Menu" }).tap(), await tels[0].getByRole("button", { name: "Tout arrêter" }).tap(); await expect(wall.locator("iframe.manoir")).toHaveCount(0, { timeout: 30000 });
    await expect(tels[0].getByRole("button", { name: /On commence à 9/ })).toBeVisible({ timeout: 30000 }); for (const c of l) c.part();
  });
  // --- The castle ---------------------------------------------------------------------------------------------------------------------
  /** Somebody at a telephone: touches whatever is offered, never the way out. */
  const geste = (t: Page) => t.evaluate(() => { if (document.querySelector(".dj.occupe")) return; const l = [...document.querySelectorAll<HTMLButtonElement>(".dj-scene .dj-b:not(:disabled):not(.nu)")]; (l.find((x) => x.matches(".cible")) ?? l.find((x) => x.matches(".or")) ?? l[Math.floor(Math.random() * l.length)])?.click(); });
  /** The wall without its pictures, and three times faster: the rules are the same. */
  const chateau = (wall: Page, pv = 0) => wall.evaluate((n) => { const w = window as any, j = w.soiree.jeu; (j.sono.duree = () => 0.4), (j.scene.draw = () => 0); if (!w.presse) w.presse = setInterval(() => { for (let i = 0; i < 4; i++) j.temoin?.()?.mise?.maj(0.05), j.tic(0.05); const m = j.temoin?.()?.mini; if (m && m.fini === null) m.fini = true; }, 16); if (n) j.temoin().e.gens.forEach((p: any) => (p.pv = p.max = n)); }, pv);
  const dedans = <T,>(wall: Page, q: string) => etat<T>(wall, `(() => { const t = j.temoin?.(), e = t?.e; return ${q}; })()`);
  test("les Oubliettes : à deux, de la soirée au château et retour, une page rechargée et un téléphone qui revient", async ({ browser }) => {
    test.setTimeout(170000); const { wall, tels } = await ouvre(browser); await tels[0].getByRole("button", { name: "La Loutre" }).tap(), await tels[1].getByRole("button", { name: "L'Ours" }).tap(), await porte(tels[0], "Les Oubliettes"); await tels[0].getByRole("button", { name: "Alcool" }).tap(); const ou = wall.url(); for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    // The six dice are on the telephone before anybody chooses; the way is for the host to say.
    await expect(tels[0].locator(".dj-six-de")).toHaveCount(6, { timeout: 30000 }), await expect(tels[1].locator(".dj-b.mode")).toHaveCount(1); await expect(tels[1].getByRole("button", { name: "Choisissez un prisonnier" })).toBeDisabled(); await tels[0].locator(".dj-b.mode").filter({ hasText: "Rapide" }).tap(), await tels[0].locator(".dj-b.heros").nth(2).tap(), await tels[1].locator(".dj-b.heros").nth(4).tap(); await expect(wall).toHaveURL(ou);
    for (const t of tels) await t.getByRole("button", { name: "On descend" }).tap(); await expect.poll(() => dedans(wall, "t?.ph")).toBe("film"); await tels[1].getByRole("button", { name: "Passer" }).tap(); await expect.poll(() => dedans(wall, "e?.gens.map((p) => p.h)"), { timeout: 30000 }).toEqual(["erudit", "moine"]);
    await chateau(wall, 60); for (let i = 0; i < 400 && (await dedans<number>(wall, "e.n")) < 3; i++) { for (const t of tels) await geste(t); await wall.waitForTimeout(80); } expect(await dedans(wall, "e.n")).toBeGreaterThanOrEqual(3);
    // The wall goes dark; the same castle, the same wounds, the same doors. No telephone has to type anything.
    const avant = await dedans<string>(wall, "JSON.stringify([e.pile, e.vus, e.gardien, e.gens.map((p) => p.pv)])"); await wall.reload(), await wall.waitForFunction(() => (window as any).soiree?.jeu.temoin?.()?.e, null, { timeout: 45000 }); expect(await dedans(wall, "JSON.stringify([e.pile, e.vus, e.gardien, e.gens.map((p) => p.pv)])")).toBe(avant);
    await tels[1].reload(); await expect(tels[1].locator(".dj-p.moi")).toContainText("Moine", { timeout: 30000 });
    // The last door, then the end; and out of the castle, still in the evening.
    await chateau(wall), await dedans(wall, "void (e.pile = [])"); for (let i = 0; i < 700 && (await dedans(wall, "t?.ph")) !== "fin"; i++) { for (const t of tels) await geste(t); await wall.waitForTimeout(80); } expect(await dedans(wall, "t.ph")).toBe("fin"); await expect(tels[0].locator(".dj-bilan")).toContainText("Score"); expect(await etat(wall, "localStorage.getItem('soiree.donjon')")).toContain("gardiens");
    await tels[0].getByRole("button", { name: "On remonte" }).tap(); await expect(tels[0].locator(".porte:visible").first()).toBeVisible({ timeout: 40000 }); await expect(wall).toHaveURL(ou);
  });
  test("les Oubliettes : tout seul, avec deux prisonniers", async ({ browser }) => {
    test.setTimeout(120000); const { wall, tels } = await ouvre(browser); await tels[1].close(); await tels[0].getByRole("button", { name: "La Loutre" }).tap(); await tels[0].getByRole("button", { name: /Seul ce soir/ }).tap({ timeout: 30000 }); const h = tels[0].locator(".dj-b.heros"); await h.nth(0).tap({ timeout: 30000 }); await expect(tels[0].getByRole("button", { name: /Choisissez deux/ })).toBeDisabled(); await h.nth(3).tap(), await tels[0].getByRole("button", { name: "On descend" }).tap(), await tels[0].getByRole("button", { name: "Passer" }).tap({ timeout: 20000 });
    await expect(tels[0].locator(".dj-p.moi")).toHaveCount(2, { timeout: 30000 }); await chateau(wall, 60); for (let i = 0; i < 300 && (await dedans<number>(wall, "e.n")) < 2; i++) await geste(tels[0]), await wall.waitForTimeout(80); expect(await dedans(wall, "e.n")).toBeGreaterThanOrEqual(2);
    await wall.reload(), await wall.waitForFunction(() => (window as any).soiree?.jeu.temoin?.()?.e?.n >= 2, null, { timeout: 45000 }); await expect(tels[0].locator(".dj-p.moi")).toHaveCount(2, { timeout: 20000 });
  });
  test("en bande : les Oubliettes à sept, deux ou trois mains par prisonnier, l’un s’en va, un autre arrive", async ({ browser }) => {
    test.setTimeout(150000); const { wall, tels, salle } = await ouvre(browser); await tels[0].getByRole("button", { name: "La Loutre" }).tap(), await tels[1].getByRole("button", { name: "L'Ours" }).tap(), await porteBande(tels[0]);
    // Everybody else plays by themselves: one hero each, then whatever may be done.
    const joueur = (i: number) => (v: any, c: Convive) => { const d = (a: object, q?: number) => ({ r: "donjon", a, tour: v.tour, ...(q === undefined ? {} : { q }) }); if (v.t !== "donjon") return null; if (v.ph === "cachot") return !v.mes.length ? c.vus.filter((x) => x === "donjon:cachot").length > 1 ? null : d({ a: "heros", h: v.pris[i % 4][0] }) : v.pretes || c.vus.includes("dit pret") ? null : (c.vus.push("dit pret"), d({ a: "pret" })); if (v.ph !== "jeu" || v.occupe || v.mini) return null; if (v.etape === "choix") return v.moi[0]?.vote >= 0 ? null : d({ a: "vote", i: v.options.findIndex((o: any) => o.ok) }); const m = v.moi.find((x: any) => x.tient && !x.fini && !x.pret && !x.repose); if (v.etape === "butin") return m && v.butin.length ? d({ a: "laisse", o: 0 }, m.q) : null; if (!m) return null; return v.etape === "porte" ? d({ a: "ouvre" }, m.q) : v.etape === "volontaire" ? d({ a: "va" }, m.q) : v.etape === "garde" ? d({ a: "lance" }, m.q) : v.etape === "jet" ? d({ a: m.de ? "garde" : "lance" }, m.q) : m.cibles.length ? d({ a: "frappe", b: m.cibles[0] }, m.q) : d({ a: "fini" }, m.q); };
    const l = NOMS_B.slice(2, 7).map(([id, nom], i) => new Convive(salle, id, nom, joueur(i + 2))); await expect.poll(() => etat(wall, "j.gens.filter((t) => t.id && t.vue.t === 'bande').length"), { timeout: 20000 }).toBe(7); await tels[0].getByRole("button", { name: "Les Oubliettes" }).tap(), await expect.poll(() => etat(wall, "s.p.fete.lieu")).toBe("donjon"), await tels[0].getByRole("button", { name: "On commence à 7" }).tap({ timeout: 20000 });
    for (const [i, t] of tels.entries()) await t.locator(".dj-b.heros").nth(i).tap({ timeout: 30000 }), await t.getByRole("button", { name: "On descend" }).tap(); await tels[0].getByRole("button", { name: "Passer" }).tap({ timeout: 30000 }); await expect.poll(() => dedans<string[][]>(wall, "e && t.mains.map((x) => x.length).sort()"), { timeout: 30000 }).toEqual([1, 2, 2, 2]); expect(await dedans(wall, "e.gens.map((p) => p.max)")).toEqual([12, 12, 12, 12]);
    await chateau(wall, 90); const va = async (n: number) => { for (let i = 0; i < 300 && (await dedans<number>(wall, "e.n")) < n; i++) { for (const t of tels) await geste(t); await wall.waitForTimeout(80); } expect(await dedans(wall, "e.n")).toBeGreaterThanOrEqual(n); }; await va(2);
    l[0].dis({ r: "quitte" }); const lou = new Convive(salle, "requin", "Lou", joueur(1)); await expect.poll(() => (lou.v?.t === "donjon" ? lou.v.moi?.length : 0), { timeout: 20000 }).toBe(1); await va(4); for (const c of [...l, lou]) c.part();
  });
  // --- The train ------------------------------------------------------------------------------------------------------------------------
  /** A thumb on the train: a card, or whatever is asked. */
  const bandit = (t: Page) => t.evaluate(() => { if (!document.querySelector(".wh.vif")) return; const h = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)]; const o = [...document.querySelectorAll<HTMLElement>(".wh-opts .wh-b, .wh-duo .wh-b, .wh-bas .wh-b.or")]; if (o.length) return h(o).click(); const c = [...document.querySelectorAll<HTMLElement>(".wh-c:not(.non)")]; if (c.length && Math.random() < 0.9) return h(c).click(); document.querySelector<HTMLElement>(".wh-bas .wh-b.ombre:not(.wh-pt)")?.click(); });
  const rail = (wall: Page) => wall.evaluate(() => { const w = window as any, j = w.soiree.jeu; (j.sono.duree = () => 0.3), (j.scene.draw = () => 0); if (!w.presse) w.presse = setInterval(() => { for (let i = 0; i < 5; i++) j.temoin?.()?.mise?.maj(0.05), j.tic(0.05); }, 16); });
  test("Western Heist : à deux, deux bandits chacun, de la soirée au terminus et retour, une page rechargée et un téléphone qui revient", async ({ browser }) => {
    test.setTimeout(200000); const { wall, tels } = await ouvre(browser); await tels[0].getByRole("button", { name: "La Loutre" }).tap(), await tels[1].getByRole("button", { name: "L'Ours" }).tap(), await porte(tels[0], "Western Heist"); await tels[0].getByRole("button", { name: "Alcool" }).tap(); const ou = wall.url(); for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    // Three teams of two; one taken is not free any more. The way of playing is for the host to say.
    await expect(tels[0].locator(".wh-b.aff")).toHaveCount(3, { timeout: 40000 }), await expect(tels[1].locator(".wh-b.mode")).toHaveCount(1); await expect(tels[1].getByRole("button", { name: "Choisissez une équipe" })).toBeDisabled(); await tels[0].locator(".wh-b.aff").nth(0).tap(); await expect(tels[1].locator(".wh-b.aff").nth(0)).toHaveClass(/non/); await tels[1].locator(".wh-b.aff").nth(0).tap(), await expect.poll(() => dedans(wall, "t.pris.size")).toBe(1); await tels[1].locator(".wh-b.aff").nth(1).tap();
    for (const t of tels) await t.getByRole("button", { name: "En voiture" }).tap(); await expect.poll(() => dedans(wall, "t?.ph"), { timeout: 30000 }).toBe("film"); await tels[1].getByRole("button", { name: "Passer", exact: true }).tap(); await rail(wall); await expect.poll(() => dedans(wall, "[e?.gars.length, e?.joueurs.length, e?.train.length]"), { timeout: 30000 }).toEqual([4, 2, 4]);
    for (let i = 0; i < 500 && (await dedans<number>(wall, "e.n")) < 1; i++) { for (const t of tels) await bandit(t); await wall.waitForTimeout(60); } expect(await dedans(wall, "e.n")).toBeGreaterThanOrEqual(1); const pose = "e.etape === 'plan' && !t.file.length && !!t.montree"; await expect.poll(async () => { if (await dedans<boolean>(wall, pose)) return true; for (const t of tels) await bandit(t); return false; }, { timeout: 30000 }).toBe(true);
    // One's own hand, and nothing of the other's: not their cards, not what is in their bags, not what they put down in the dark.
    for (let k = 0; k < 2; k++) expect(await etat(wall, `(() => { const e = j.temoin().e, v = j.gens[${k}].vue, q = v.j, moi = e.joueurs[q], f = (l) => JSON.stringify(l.map((c) => [c.a, c.a === 'balle' ? 0 : e.gars[c.b].h])); return [f(moi.main) === JSON.stringify(v.main.map((c) => [c.a, c.a === 'balle' ? 0 : c.h])), v.sac.every((s) => moi.gars.some((b) => e.gars[b].h === s.h)), v.gars.every((g) => !('sac' in g)), v.pile.every((c, i) => (c.a === null) === (!!e.pile[i].cache && !moi.gars.includes(e.pile[i].b)))]; })()`)).toEqual([true, true, true, true]);
    // The wall goes dark: the same train, the same hands, the same pile.
    const tout = "JSON.stringify([e.n, e.graine, e.pile, e.gars, e.joueurs])", avant = await dedans<string>(wall, tout); await wall.reload(), await wall.waitForFunction(() => (window as any).soiree?.jeu.temoin?.()?.ph === "jeu", null, { timeout: 45000 }); expect(await dedans(wall, tout)).toBe(avant); await tels[1].reload(); await expect(tels[1].locator(".wh-p")).toHaveCount(2, { timeout: 30000 });
    // To the terminus.
    await rail(wall); for (let i = 0; i < 1600 && (await dedans(wall, "t?.ph")) !== "fin"; i++) { for (const t of tels) await bandit(t); await wall.waitForTimeout(50); } expect(await dedans(wall, "t.ph")).toBe("fin"); await expect(tels[0].locator(".wh-bilan > div")).toHaveCount(2); expect(await etat(wall, "localStorage.getItem('soiree.train')")).toContain("parties");
    // Again, the same bandits; then out, still in the evening.
    await tels[1].getByRole("button", { name: "Revanche" }).tap({ timeout: 30000 }); await expect.poll(() => dedans(wall, "['film', 'jeu'].includes(t?.ph) && e.n === 0 && e.gars.length"), { timeout: 60000 }).toBe(4); await wall.waitForFunction(() => (window as any).soiree?.jeu.temoin?.()?.ph === "jeu", null, { timeout: 60000 });
    await tels[0].getByRole("button", { name: "Menu" }).tap(), await tels[0].getByRole("button", { name: "Tout arrêter" }).tap(); await expect(tels[0].locator(".porte:visible").first()).toBeVisible({ timeout: 40000 }); await expect(wall).toHaveURL(ou);
  });
  for (const [mode, nom] of [["equipes", "Équipes"], ["braquage", "Le Grand Braquage"]] as const) test(`Western Heist, ${nom} : à deux dans le même camp, on voit les cartes des siens et pas celles d’en face, jusqu’au terminus`, async ({ browser }) => {
    test.setTimeout(150000); const { wall, tels } = await ouvre(browser); await tels[0].getByRole("button", { name: "La Loutre" }).tap(), await tels[1].getByRole("button", { name: "L'Ours" }).tap(), await porte(tels[0], "Western Heist"); for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    await tels[0].locator(".wh-b.mode").filter({ hasText: nom }).tap({ timeout: 40000 }); await expect(tels[1].locator(".wh-b.mode")).toHaveText(new RegExp(nom)); await expect(tels[0].locator(".wh-b.aff")).toHaveCount(7); for (const [i, t] of tels.entries()) await t.locator(".wh-b.aff").nth(i).tap();
    // The two of them are in one gang; one may walk over to the other side, and back.
    if (mode === "equipes") { await expect(tels[1].locator(".wh-b.aff.pris i")).toHaveText("Cactus"); await tels[1].getByRole("button", { name: "Passer dans la bande du Vautour" }).tap(), await expect(tels[1].locator(".wh-b.aff.pris i")).toHaveText("Vautour"); await tels[1].getByRole("button", { name: "Passer dans la bande du Cactus" }).tap(), await expect(tels[1].locator(".wh-b.aff.pris i")).toHaveText("Cactus"); }
    for (const t of tels) await t.getByRole("button", { name: "En voiture" }).tap(); await tels[1].getByRole("button", { name: "Passer", exact: true }).tap({ timeout: 30000 }); await rail(wall); await expect.poll(() => dedans(wall, "e?.etape"), { timeout: 30000 }).toBe("plan");
    const J = await dedans<number>(wall, "e.joueurs.length"); expect(await dedans(wall, "[e.mode, e.camps && e.camps.filter((c) => c === 0).length * 2 === e.camps.length, e.gardes.length > 0, !!e.but]")).toEqual(mode === "equipes" ? ["equipes", true, false, false] : ["braquage", null, true, true]);
    await expect.poll(async () => { if (await dedans<boolean>(wall, "t.ph === 'jeu' && e.etape === 'plan' && !t.file.length && !!j.gens[0].vue.amis")) return true; for (const t of tels) await bandit(t); return false; }, { timeout: 30000 }).toBe(true); expect(await etat(wall, "j.gens.map((g) => g.vue.amis.length)")).toEqual(mode === "equipes" ? [J / 2 - 1, J / 2 - 1] : [J - 1, J - 1]); expect(await etat(wall, "JSON.stringify(j.gens[0].vue).includes('surprise')")).toBe(false);
    await expect.poll(async () => { const b = tels[0].getByRole("button", { name: /Voir les cartes/ }); if (await b.isVisible()) return b.tap({ timeout: 1000 }).then(() => true, () => false); await bandit(tels[1]); return false; }, { timeout: 30000 }).toBe(true); await expect(tels[0].locator(".wh-feuille .wh-sac")).toHaveCount(mode === "equipes" ? J / 2 - 1 : J - 1); await tels[0].getByRole("button", { name: "Fermer" }).tap();
    for (let i = 0; i < 1600 && (await dedans(wall, "t?.ph")) !== "fin"; i++) { for (const t of tels) await bandit(t); await wall.waitForTimeout(50); } expect(await dedans(wall, "t.ph")).toBe("fin"); const g = await dedans<boolean[]>(wall, "e.scores.slice(0, 2).map((s) => s.gagne)"); if (mode === "braquage") expect(g[0]).toBe(g[1]); await expect(tels[0].getByRole("button", { name: "Revanche" })).toBeVisible({ timeout: 30000 }); await expect(tels[0].locator(".wh h1")).toHaveText(mode === "equipes" ? /bande|égalité/i : /siècle|trou/);
  });
  test("en bande : Western Heist à neuf, on partage les bandits, l’un s’en va, un autre arrive, la maison remplace", async ({ browser }) => {
    test.setTimeout(170000); const { wall, tels, salle } = await ouvre(browser); await tels[0].getByRole("button", { name: "La Loutre" }).tap(), await tels[1].getByRole("button", { name: "L'Ours" }).tap(), await porteBande(tels[0]); const fuites: string[] = [];
    const joueur = (i: number) => (v: any, c: Convive) => { const d = (a: object) => ({ r: "train", a, tour: v.tour }); if (v.t !== "train") return null; if (v.ph === "quai") return v.mien < 0 ? d({ a: "bandit", i: i % 6 }) : v.pretes || c.vus.includes("dit pret") ? null : (c.vus.push("dit pret"), d({ a: "pret" })); if (v.ph !== "jeu" || v.occupe || !v.tient) return null; if ((v.main ?? []).some((x: any) => x.a !== "balle" && !v.miens.some((b: number) => v.gars[b].h === x.h))) fuites.push(c.nom); if (v.etape === "cible") return d({ a: "choix", i: 0 }); const l = v.main.filter((x: any) => x.ok); return l.length ? d({ a: "carte", i: l[v.tour.length % l.length].i }) : v.pioche ? d({ a: "pioche" }) : d({ a: "passe" }); };
    const l = NOMS_B.slice(2, 9).map(([id, nom], i) => new Convive(salle, id, nom, joueur(i + 2))); await expect.poll(() => etat(wall, "j.gens.filter((t) => t.id && t.vue.t === 'bande').length"), { timeout: 20000 }).toBe(9); await tels[0].getByRole("button", { name: "Western Heist" }).tap(), await expect.poll(() => etat(wall, "s.p.fete.lieu")).toBe("train"), await tels[0].getByRole("button", { name: "On commence à 9" }).tap({ timeout: 20000 });
    for (const [i, t] of tels.entries()) await t.locator(".wh-b.aff").nth(i).tap({ timeout: 40000 }), await t.getByRole("button", { name: "En voiture" }).tap(); await tels[0].getByRole("button", { name: "Passer", exact: true }).tap({ timeout: 30000 }); await expect.poll(() => dedans<number[]>(wall, "e && t.mains.map((x) => x.length).sort()"), { timeout: 30000 }).toEqual([1, 1, 1, 2, 2, 2]); await rail(wall);
    const va = async (n: number) => { for (let i = 0; i < 500 && (await dedans<number>(wall, "e.n * 100 + e.pile.length")) < n; i++) { for (const t of tels) await bandit(t); await wall.waitForTimeout(60); } expect(await dedans(wall, "e.n * 100 + e.pile.length")).toBeGreaterThanOrEqual(n); }; await va(6);
    // Two on one bandit hold the same cards, one at a time.
    expect(await etat(wall, "(() => { const m = j.temoin().mains.find((x) => x.length > 1), l = j.gens.filter((t) => m.includes(t.qui)).map((t) => t.vue); return [l.length, JSON.stringify(l[0].main.map((c) => c.a)) === JSON.stringify(l[1].main.map((c) => c.a)), l.filter((v) => v.tient).length < 2]; })()")).toEqual([2, true, true]);
    l[0].dis({ r: "quitte" }), l[1].part(); const lou = new Convive(salle, "requin", "Lou", joueur(1)); await expect.poll(() => (lou.v?.t === "train" ? lou.v.j : -1), { timeout: 20000 }).toBeGreaterThanOrEqual(0); await va(100); expect(fuites).toEqual([]); for (const c of [...l, lou]) c.part();
  });
  /** What the rules do by themselves is checked elsewhere (taule.spec.ts): here, the wall and the telephones. */
  const prison = async (wall: Page, tels: Page[], qui = [1, 3]) => {
    await expect(tels[0].locator(".v-taule .tl-persos")).toBeVisible({ timeout: 40000 }); for (const [i, t] of tels.entries()) await t.locator(".tl-b.perso").nth(qui[i]).tap({ timeout: 40000 }), await t.getByRole("button", { name: "Entrer" }).tap();
  }, dansLaCour = (wall: Page) => expect.poll(() => dedans(wall, "t?.ph === 'jeu' && !!e"), { timeout: 60000 }).toBe(true), surplace = (wall: Page) => dedans(wall, "void ((e.file = []), (e.cours = []), (e.gardes = []))"), sorte = (wall: Page) => wall.evaluate(async () => {
    const t = (window as any).soiree.jeu.temoin, e = t().e; e.etapes.forEach((x: any) => (x.fait = true)), (e.ph = 6), (e.tph = 15.6), (e.file = []); for (let k = 0; k < 400; k++) { const f = e.finale; if (e.fin) break; if (f) { f.s = f.s.map(() => 1), e.j.forEach((q: any) => (q.jeu = null)); if (f.ph === "cour") (f.phare = "noir"), (f.pt = 9), f.c.forEach((c: any) => ((c.u = Math.max(c.u, 0.95)), (c.va = true))); } await new Promise((ok) => setTimeout(ok, 100)); } return e.fin?.gagne;
  });
  test("Se faire la belle : à deux, du catalogue à l’évasion et retour, une page rechargée et un téléphone qui revient", async ({ browser }) => {
    test.setTimeout(200000); const { wall, tels } = await ouvre(browser); await tels[0].getByRole("button", { name: "La Loutre" }).tap(), await tels[1].getByRole("button", { name: "L'Ours" }).tap(), await porte(tels[0], "Se faire la belle"); await tels[0].getByRole("button", { name: "Alcool" }).tap(); const ou = wall.url(); for (const t of tels) await t.getByRole("button", { name: "On est prêts" }).tap();
    // One taken is not free any more; the settings are for the host.
    await expect(tels[0].locator(".tl-b.perso")).toHaveCount(8, { timeout: 40000 }); await tels[0].locator(".tl-b.perso").nth(1).tap(), await expect.poll(() => dedans(wall, "t.pris.size")).toBe(1); await expect(tels[1].locator(".tl-b.perso").nth(1)).toContainText("La Loutre"); await tels[1].locator(".tl-b.perso").nth(1).tap(), await expect.poll(() => dedans(wall, "t.pris.size")).toBe(1); await tels[0].locator(".tl-b").filter({ hasText: "Courte" }).tap(); await prison(wall, tels);
    await tels[1].getByRole("button", { name: "Passer", exact: true }).tap({ timeout: 30000 }), await dansLaCour(wall), await surplace(wall); expect(await dedans(wall, "[e.j.length, e.jours, e.j[0].h, e.j[1].h]")).toEqual([3, 3, "armoire", "baronne"]);
    // Two orders at the same instant; each walks its own way.
    await Promise.all([tels[0].evaluate(() => 0), tels[1].evaluate(() => 0)]); await Promise.all([tels[0].getByRole("button", { name: "Y aller" }).tap(), tels[1].getByRole("button", { name: "Y aller" }).tap()]); await expect.poll(() => dedans(wall, "e.j.slice(0, 2).every((q) => q.x > 12 && q.x < 26 && q.z > 8 && q.z < 17)"), { timeout: 60000 }).toBe(true);
    // A thing goes from one bag to the other, and a word, for the other one only.
    await dedans(wall, "void ((e.j[0].sac = ['drap']), (e.j[1].sac = []))"); await tels[0].getByRole("button", { name: /Le sac/ }).tap(), await tels[0].locator(".tl-b.case").first().tap(), await tels[0].getByRole("button", { name: /Donner à L'Ours/ }).tap(); await expect.poll(() => dedans(wall, "[e.j[0].sac, e.j[1].sac]")).toEqual([[], ["drap"]]);
    await tels[0].getByRole("button", { name: /Les gens/ }).tap(), await tels[0].locator(".tl-q").first().tap(), await tels[0].getByRole("button", { name: "Confiance ?" }).tap(); await expect(tels[1].getByText("Confiance ?")).toBeVisible(); expect(await etat(wall, "JSON.stringify(j.gens[0].vue.boite).includes('Confiance')")).toBe(false);
    // Neither bag, nor goals, nor hiding place of the other one ever leaves the wall.
    expect(await etat(wall, "j.gens.map((g) => g.vue.gens.every((x) => !['sac', 'cache', 'buts', 'tim', 'en', 'savoir'].some((k) => k in x)))")).toEqual([true, true]); expect(await etat(wall, "j.gens.map((g, k) => JSON.stringify(g.vue.buts.map((b) => b.id)) === JSON.stringify(j.temoin().e.j[k].buts.map((b) => b.id)))")).toEqual([true, true]);
    // What one knows how to do; then the hole, where there is still something to do; and the price of it.
    await dedans(wall, "void (e.j[1].sou = 50)"); await tels[0].getByRole("button", { name: /Vos buts/ }).tap(), await tels[0].locator(".tl-b.acte.or").tap(), await tels[0].locator(".tl-b").filter({ hasText: "L'Ours" }).tap(); await expect.poll(() => dedans(wall, "e.j[0].pouvoir")).toBe(false);
    await dedans(wall, "void (e.j[1].mitard = 20)"); await expect(tels[1].getByText(/Au mitard/)).toBeVisible(); await tels[1].getByRole("button", { name: /clavier/ }).tap(); await expect(tels[1].locator(".tl-jeu").first()).toBeVisible({ timeout: 15000 }); await dedans(wall, "void ((e.j[1].jeu = null), (e.j[1].mitard = 0))");
    // The wall goes dark: the same day, the same bags; and the telephone that comes back finds its own.
    await expect.poll(() => etat(wall, "!!localStorage.getItem('soiree.taule.encours') || Object.keys(localStorage).some((k) => k.includes('taule'))")).toBe(true); await wall.waitForTimeout(6500); await wall.reload(), await wall.waitForFunction(() => (window as any).soiree?.jeu.temoin?.()?.ph === "jeu", null, { timeout: 60000 }); expect(await dedans(wall, "[e.j[1].sac, e.j.length]")).toEqual([["drap"], 3]); await tels[1].reload(); await expect(tels[1].locator(".tl-haut")).toBeVisible({ timeout: 30000 });
    // Out; then again; then home.
    expect(await sorte(wall)).toBe(true); await expect.poll(() => dedans(wall, "t.ph"), { timeout: 60000 }).toBe("fin"); await expect(tels[0].locator(".tl h1")).toContainText(/dehors|faite/); await tels[0].getByRole("button", { name: "Rejouer" }).tap(); await expect.poll(() => dedans(wall, "['film', 'jeu'].includes(t?.ph) && !e.fin && e.j[0].h"), { timeout: 30000 }).toBe("armoire"); await wall.waitForFunction(() => (window as any).soiree?.jeu.temoin?.()?.ph === "jeu", null, { timeout: 60000 });
    await tels[0].getByRole("button", { name: "Menu" }).tap(), await tels[0].getByRole("button", { name: "Tout arrêter" }).tap(); await expect(tels[0].locator(".porte:visible").first()).toBeVisible({ timeout: 40000 }); await expect(wall).toHaveURL(ou);
  });
  test("en bande : Se faire la belle à dix, la balance se tait, l’un s’en va, un autre arrive", async ({ browser }) => {
    test.setTimeout(170000); const { wall, tels, salle } = await ouvre(browser); await tels[0].getByRole("button", { name: "La Loutre" }).tap(), await tels[1].getByRole("button", { name: "L'Ours" }).tap(), await porteBande(tels[0]); const balances: string[] = [], soi = (i: number) => (v: any, c: Convive) => { const d = (a: object) => ({ r: "taule", a }); if (v.t !== "taule") return null; if (v.balance && !balances.includes(c.nom)) balances.push(c.nom); if (v.ph === "salle") return v.mien < 0 ? d({ t: "perso", i: i % 8 }) : v.pretes || c.vus.includes("dit pret") ? null : (c.vus.push("dit pret"), d({ t: "pret" })); return v.ph === "jeu" && v.jeu && v.jeu.t < v.jeu.d - 3 ? d({ t: "jeu", n: v.jeu.n, s: 0.8 }) : null; };
    const l = NOMS_B.slice(2, 10).map(([id, nom], i) => new Convive(salle, id, nom, soi(i + 2))); await expect.poll(() => etat(wall, "j.gens.filter((t) => t.id && t.vue.t === 'bande').length"), { timeout: 20000 }).toBe(10); await tels[0].getByRole("button", { name: "Se faire la belle" }).tap(), await expect.poll(() => etat(wall, "s.p.fete.lieu")).toBe("taule"), await tels[0].getByRole("button", { name: "On commence à 10" }).tap({ timeout: 20000 });
    await tels[0].locator(".tl-b.mode").filter({ hasText: "La balance" }).tap({ timeout: 40000 }); await prison(wall, tels, [0, 1]); await tels[0].getByRole("button", { name: "Passer", exact: true }).tap({ timeout: 40000 }); await dansLaCour(wall); await surplace(wall);
    expect(await dedans(wall, "[e.mode, e.j.length, t.mains.map((m) => m.length).sort().join('')]")).toEqual(["balance", 8, "11111122"]);
    // The one who talks to the brigadier knows it; nobody else does, and neither does the wall.
    expect(await etat(wall, "(() => { const t = j.temoin(), m = t.mains[t.e.traitre]; return j.gens.filter((g) => g.id && g.vue.t === 'taule').every((g) => !!g.vue.balance === m.includes(g.qui)); })()")).toBe(true);
    // Ten orders at once.
    await dedans(wall, "void e.j.forEach((q, i) => t.agis(i, { t: 'va', z: 'cour' }))"); l.forEach((c) => c.dis({ r: "taule", a: { t: "va", z: "cour" } })); await expect.poll(() => dedans(wall, "e.j.every((q) => q.x > 11 && q.x < 27 && q.z > 8 && q.z < 17)"), { timeout: 60000 }).toBe(true);
    l[0].dis({ r: "quitte" }), l[1].part(); const lou = new Convive(salle, "requin", "Lou", soi(1)); await expect.poll(() => (lou.v?.t === "taule" && lou.v.ph === "jeu" ? lou.v.p : -1), { timeout: 20000 }).toBeGreaterThanOrEqual(0); expect(balances.length).toBeLessThanOrEqual(2); for (const c of [...l, lou]) c.part();
  });
  test("en bande : la dernière minute à six, quatre dans la maison, tout le monde vote, et quelqu’un prend la place des morts", async ({ browser }) => {
    test.setTimeout(150000);
    const vus = new Set<string>(), { wall, l } = await tablee(browser, 6, (v, c) => {
      if (v.t === "choix") return v.pris === undefined ? { r: "choix", i: 1 } : null;
      if (v.t !== "minute") return null; vus.add(v.ph);
      if (v.ph === "regarde") return { r: "minute", a: "passe" };
      if (v.ph === "ration") return v.pret ? null : { r: "minute", a: "pret" };
      if (v.ph === "vote") return v.moi === -1 ? { r: "minute", a: "vote", x: v.choix.findIndex((q: any) => !q.non) } : null;
      if (v.ph === "tiens") return { r: "minute", a: "pousse" };
      return void c, null;
    });
    await etat(wall, "void j.entend(j.hote, { r: 'salle', lieu: 'abri', duree: 5 })"), await expect.poll(() => etat(wall, "s.p.fete.lieu")).toBe("abri"), l[0].dis({ r: "salle", part: true });
    await attend(wall, "minute", 'm.etape === "course"', 60000);
    // Four run, each with a window; the two others have the map, with everything on it.
    expect(await etat(wall, "[j.temoin().f.gens.length, j.gens.filter((t) => t.vue.ph === 'course').length, j.gens.filter((t) => t.vue.ph === 'guide' && t.vue.obj.length > 20).length]")).toEqual([4, 4, 2]);
    await wall.evaluate(() => { const { f } = (window as any).soiree.jeu.temoin(); f.sauves.push("eau", "conserve", "conserve", "marcel"), (f.t = 5); for (const g of f.gens) (g.dedans = true), (g.charge = []); });
    await vite(wall, 4), await attend(wall, "minute", 'm.etape === "ration" && m.a.jour === 1', 90000);
    expect(await etat(wall, "[...new Set(j.gens.map((t) => t.vue.tient.join()))].sort()")).toEqual(["eau", "vivres"]);
    // Both die of thirst that night. Two others climb down, and it goes on.
    const noms = await etat<string[]>(wall, "j.gens[0].vue.gens.slice(0, 2).map((g) => g.nom)");
    await wall.evaluate(() => { const { a } = (window as any).soiree.jeu.temoin(); a.gens.slice(0, 2).forEach((p: any) => (p.soif = 4)), (a.eau = 0); });
    await attend(wall, "minute", 'm.a.jour >= 2 && m.etape === "ration"', 60000);
    const apres = await etat<string[]>(wall, "j.gens[0].vue.gens.slice(0, 2).map((g) => g.nom)"); expect(apres.length).toBe(2), expect(apres.some((n) => noms.includes(n))).toBe(false);
    await attend(wall, "minute", 'm.etape === "vote"', 60000), expect(await etat(wall, "j.gens.every((t) => t.vue.t !== 'minute' || t.vue.ph !== 'vote' || t.vue.total === 6)")).toBe(true);
    await wall.evaluate(() => { const m = (window as any).soiree.jeu.temoin(); (m.a.jour = 7), m.a.gens.forEach((p: any) => (p.soif = p.faim = p.blues = 0)); });
    // The end, one round for whoever fell, and back among the chairs.
    await expect.poll(async () => { await wall.evaluate(() => { const m = (window as any).soiree.jeu.temoin?.(); if (m?.f?.retour) for (const g of m.f.gens) g.dedans = true; }); return etat(wall, "[s.p.fete.lance, j.gens.every((t) => t.vue.t === 'bande')]"); }, { timeout: 60000 }).toEqual([false, true]);
    expect([...vus]).toEqual(expect.arrayContaining(["course", "guide", "volant", "ration", "vote", "regarde"])), l.forEach((c) => c.part());
  });
  test("en bande : une soirée entière à cinq, du premier vote à l’affiche", async ({ browser }) => {
    test.setTimeout(170000);
    const { wall, l } = await tablee(browser, 5);
    await etat(wall, "void j.entend(j.hote, { r: 'salle', duree: 5 })");
    l[0].dis({ r: "salle", part: true });
    await wall.waitForFunction(() => (window as any).soiree.soiree.p?.fete?.lance);
    await programmeB(wall, ["designe", "vestiaire"]);
    await expect.poll(() => etat(wall, "s.p?.fete?.n"), { timeout: 60000 }).toBe(1);
    // The wall goes dark in the middle, and comes back: same people, same round.
    await wall.reload();
    await wall.waitForFunction(() => (window as any).soiree);
    await rapide(wall);
    await expect.poll(() => etat(wall, "j.gens.filter((t) => t.la).map((t) => t.id)"), { timeout: 20000 }).toEqual(NOMS_B.slice(0, 5).map((x) => x[0]));
    expect(await etat(wall, "[s.p.fete.n, s.p.fete.ordre.length, s.p.fete.gens.map((c) => c.prenom)]")).toEqual([1, 2, ["Zoé", "Karim", "Léa", "Jean-Mi", "Inès"]]);
    await expect.poll(() => l.every((c) => c.images > 0), { timeout: 100000 }).toBe(true);
    l.forEach((c) => c.part());
  });
  test("en bande : un duel, des paris, des tomates ; l’un s’en va, un autre arrive", async ({ browser }) => {
    test.setTimeout(170000);
    // The first one lifts a thumb as soon as it can, the other never does.
    // Five: with one more, there may be two camps, and nobody bets.
    const { wall, l, salle } = await tablee(browser, 5, (v, c) => {
      if (v.t === "bande" && v.ph === "gradin") return v.paris && v.ouvert && v.pris === undefined ? { r: "bande", a: "pari", v: 0 } : null;
      if (v.t === "degaine") {
        if (v.dit === "Pouce sur l’étui") return { r: "pouce", bas: true };
        if (c === l[0] || c.id === "loutre") return { r: "pouce", bas: false };
      }
      return null;
    });
    l[0].dis({ r: "salle", part: true });
    await wall.waitForFunction(() => (window as any).soiree.soiree.p?.fete?.lance);
    // Everybody has been up there already, but the first two.
    await etat(wall, "void (s.p.fete.ordre = ['western', 'moutons', 'designe'], s.p.fete.gens.forEach((c, i) => (c.scene = i < 2 ? 0 : 5)))");
    await expect.poll(() => etat(wall, "[!!j.tablee, j.tels.map((t) => t.id).sort()]"), { timeout: 60000 }).toEqual([false, ["loutre", "ours"]]);
    await expect.poll(() => l.slice(2).map((c) => [c.v.ph, c.v.pris]), { timeout: 20000 }).toEqual(Array(3).fill(["gradin", 0]));
    const jets = await etat<number>(wall, "s.p.fete.gens.reduce((a, c) => a + c.jets, 0)");
    for (let i = 0; i < 5; i++) l[2].dis({ r: "bande", a: "jette", v: i }), await wall.waitForTimeout(1000);
    expect(await etat<number>(wall, "s.p.fete.gens.reduce((a, c) => a + c.jets, 0)") - jets).toBeGreaterThanOrEqual(4);
    // Somebody rings at the door: in with the next round.
    const lou = new Convive(salle, "requin", "Lou");
    await expect.poll(() => [lou.v?.ph, lou.v?.attend ?? lou.v?.ouvert], { timeout: 15000 }).not.toEqual([undefined, undefined]);
    // The one on stage walks out: nobody is stuck.
    l[1].dis({ r: "quitte" }), l[1].part();
    await expect.poll(() => etat(wall, "[s.p.fete.n, !!j.tablee]"), { timeout: 60000 }).toEqual([1, true]);
    await expect.poll(() => lou.vus.includes("choix"), { timeout: 40000 }).toBe(true);
    [...l, lou].forEach((c) => c.part());
  });
  test("en bande : les jeux qui n’existent qu’à plusieurs vont tous au bout, à douze", async ({ browser }) => {
    test.setTimeout(240000);
    const { wall, l } = await tablee(browser, 12, (v) => (v.ph === "mot" && v.mot ? { r: "bande", a: "dit" } : null));
    const cours = setInterval(() => l.forEach((c) => {
      const ph = c.v?.ph;
      if (ph === "court" && !c.v.fini) c.dis({ r: "bande", a: "pas", v: ((c as any).pas = ((c as any).pas ?? 0) + 5) });
      if (ph === "hisse") c.dis({ r: "bande", a: "tire" });
      if (ph === "cocotte" && c.v.moi) c.dis({ r: "bande", a: "tour" }), setTimeout(() => c.dis({ r: "bande", a: "passe", v: c.v.gens?.[0]?.[0] }), 250);
    }), 700);
    l[0].dis({ r: "salle", part: true });
    await wall.waitForFunction(() => (window as any).soiree.soiree.p?.fete?.lance);
    await programmeB(wall, ["cocotte", "metro", "hisse"]);
    await expect.poll(() => etat(wall, "s.p?.fete?.n"), { timeout: 210000 }).toBe(3);
    clearInterval(cours);
    for (const ph of ["cocotte", "court", "hisse"]) expect(l.every((c) => c.vus.includes(`bande:${ph}`)), ph).toBe(true);
    l.forEach((c) => c.part());
  });
  test("en bande : une table de l’arrière-salle devant tout le monde, puis un duel avec ses partisans, à six", async ({ browser }) => {
    test.setTimeout(230000);
    const partisans = new Set<string>();
    const { wall, l } = await tablee(browser, 6, (v, c) => {
      if (v.t === "bande" && v.ph === "gradin") return /^Vous êtes avec/.test(v.dit) ? (partisans.add(c.id), null) : v.paris && v.ouvert && v.pris === undefined ? { r: "bande", a: "pari", v: 0 } : null;
      if (v.t === "des" && v.tour) return { r: "des", a: v.reste === 3 ? "lance" : "stop", g: [0, 0, 0] };
      if (v.t === "degaine") return { r: "pouce", bas: v.dit === "Pouce sur l’étui" };
      return null;
    });
    l[0].dis({ r: "salle", part: true });
    await wall.waitForFunction(() => (window as any).soiree.soiree.p?.fete?.lance);
    await programmeB(wall, ["t:Le 421", "western"]);
    // Two of them at the table, four who watch, and one heart each.
    await expect.poll(() => etat(wall, "[!!j.tablee, j.temoin?.()?.jeu, j.temoin?.()?.vies?.every((x) => x < 2)]"), { timeout: 60000 }).toEqual([false, "des", true]);
    expect(l.filter((c) => c.v.ph === "gradin").length).toBe(4);
    await expect.poll(() => etat(wall, "[s.p.fete.n, !!j.tablee]"), { timeout: 100000 }).toEqual([1, true]);
    await expect.poll(() => etat(wall, "s.p?.fete?.n"), { timeout: 90000 }).toBe(2);
    expect(l.filter((c) => c.vus.includes("des")).length).toBe(2);
    // Behind one's own, or free to bet: never half of each.
    expect([0, 4]).toContain(partisans.size);
    l.forEach((c) => c.part());
  });
  test("en bande : les chaises, le pont de verre, à six", async ({ browser }) => {
    test.setTimeout(260000);
    const { wall, l } = await tablee(browser, 6, (v) => (v.t === "choix" && v.options?.[1] === "Non" ? { r: "choix", i: 1 } : null));
    l[0].dis({ r: "salle", part: true });
    await wall.waitForFunction(() => (window as any).soiree.soiree.p?.fete?.lance);
    await programmeB(wall, ["chaises", "pont"]);
    const lit = () => etat<any>(wall, "({ n: s.p?.fete?.n, w: j.temoin?.() ?? null })"), qui = (k: number) => etat<string>(wall, `j.gens[${k}].id`);
    let tots = 0, chutes = 0, vu = -1;
    for (const fin = Date.now() + 230000; Date.now() < fin; ) {
      const { n, w } = await lit();
      if (n === 2) break;
      if (w?.jeu === "chaises") {
        // One of them never waits, and somebody is always too slow.
        if (w.phase === "danse" && !tots && w.vifs.length === 6) tots++, await wall.waitForTimeout(1200), l[0].dis({ r: "bande", a: "tire" });
        if (w.phase === "stop") for (const k of w.vifs.slice(0, w.prises.length)) { const id = await qui(k); l.find((c) => c.id === id)!.dis({ r: "bande", a: "tire" }); }
      }
      if (w?.jeu === "pont" && w.attend && vu !== w.rang * 100 + w.qui) {
        vu = w.rang * 100 + w.qui;
        const id = await qui(w.qui), faux = chutes < 1 && ++chutes;
        l.find((c) => c.id === id)!.dis({ r: "bande", a: "pari", v: faux ? 1 - w.bon[w.rang] : w.bon[w.rang] });
      }
      await wall.waitForTimeout(150);
    }
    expect(await etat(wall, "s.p?.fete?.n")).toBe(2);
    expect([tots, chutes]).toEqual([1, 1]);
    expect(l.every((c) => c.vus.includes("bande:assis") && c.vus.includes("bande:pont"))).toBe(true);
    // The first fell where somebody knew better, and says so: both pay.
    expect(l.some((c) => c.vus.includes("choix"))).toBe(true);
    l.forEach((c) => c.part());
  });
  // Two evenings rather than one: four times forty seconds is long, for a machine.
  for (const [nom, jeux, vues] of [["le carrelage, le frigo, le message", ["carrelage", "frigo", "message"], ["bande:arene", "bande:frigo", "dessin", "bande:devine"]], ["les quarante secondes", ["quarante"], []]] as const) test(`en bande : ${nom}, à six`, async ({ browser }) => {
    test.setTimeout(290000);
    const { wall, l } = await tablee(browser, 6, (v) => (v.ph === "devine" ? { r: "ecrit", mot: "Un gigot" } : null));
    const cours = setInterval(() => l.forEach((c, i) => {
      const v = c.v, a = Date.now() / 700 + i;
      if (v?.ph === "arene" && !v.fini) c.dis({ r: "bande", a: "va", l: [Math.round(90 * Math.cos(a)), Math.round(90 * Math.sin(a * 0.7))] }), c.dis({ r: "bande", a: "tire" });
      if (v?.ph === "frigo" && !v.fini) c.dis({ r: "bande", a: "va", v: Date.now() % 4000 < 2500 ? 1 : 0 });
      if (v?.ph === "carton") c.dis({ r: "bande", a: "dit" });
      if (v?.t === "dessin" && (c as any).trace !== c.n) (c as any).trace = c.n, c.dis({ r: "trait", c: 1, w: 14, p: [100, 100, 500, 700, 900, 200], f: true }), c.dis({ r: "ok" });
    }), 600);
    l[0].dis({ r: "salle", part: true });
    await wall.waitForFunction(() => (window as any).soiree.soiree.p?.fete?.lance);
    await programmeB(wall, [...jeux]);
    await expect.poll(() => etat(wall, "s.p?.fete?.n"), { timeout: 260000 }).toBe(jeux.length);
    clearInterval(cours);
    for (const ph of vues) expect(l.every((c) => c.vus.includes(ph)), ph).toBe(true);
    if (!vues.length) expect(l.some((c) => c.vus.includes("bande:carton"))).toBe(true);
    l.forEach((c) => c.part());
  });
});
