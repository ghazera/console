// The wall of the manor. It holds the game, checks everything, and tells it; the telephones ask.
import "./mur.css";
import { Cadence, FINESSES, Pas, televiseur } from "../cadence";
import { Fil, keep, kept, secret } from "../fil";
import { qr } from "../qr";
import { Acteur, prevoit } from "./acteurs.ts";
import { tete } from "./cartes.ts";
import { el, mets } from "./dom.ts";
import { Gros, type Vu } from "./gros.ts";
import { GENS, LIEUX, OUTILS } from "./noms.ts";
import { PLACES } from "./pas.ts";
import { atteint, type Etat, type Fait } from "./regles.ts";
import { Son } from "./son.ts";
import { fois, Table, type Boire, type Gorgees, type Scene } from "./table.ts";
import { pause, Vue } from "./vue.ts";

const q0 = new URLSearchParams(location.search), deSoiree = q0.get("de") === "soiree", au = <T>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)];
const salle = kept("soiree.salle", () => secret(10)) ?? secret(10), cle = kept("soiree.cle", () => secret(24)) ?? secret(24), racine = document.getElementById("mur")!, adresse = `${location.host}/soiree/m`;
const son = new Son(), canvas = el("canvas", { id: "plateau" }), vue = new Vue(canvas), gros = new Gros(son);
const appris = () => { try { const { r, m, s, le } = JSON.parse(kept("manoir.finesse") ?? ""); if (Date.now() - le < 30 * 864e5) return new Cadence(r, m, s); } catch { /* Nothing learned yet. */ } return new Cadence(televiseur(navigator.userAgent, navigator.hardwareConcurrency) ? 2 : 0); };
const cadence = appris(), regle = () => { const w = FINESSES[cadence.rang]; if (canvas.width !== w) (canvas.width = w), (canvas.height = (w * 9) / 16); };
// --- What is hung in front of the house --------------------------------------------------------------
const noms = LIEUX.map((l) => el("span", null, l.court)), plaques = el("div", { class: "lieux" }, ...noms), actif = el("div", { class: "actif" }), gens = el("ol", { class: "gens" }), histo = el("ol", { class: "histo" }), code = el("b"), coin = el("div", { class: "coin" }, el("span", null, "Rejoindre : ", code)), sousTitre = el("p", { class: "dit" }), carton = el("div", { class: "carton" }), annonce = el("div", { class: "annonce" });
const face = (n: number) => el("i", { class: `f${n}` }, ...Array.from({ length: n }, () => el("s"))), de = () => el("div", { class: "de" }, ...[1, 2, 3, 4, 5, 6].map(face)), DES = [de(), de()], des = el("div", { class: "des" }, ...DES, el("b"));
const bSon = el("button", { class: "son", "aria-label": "Couper le son", onclick: () => tableDit("son") }, ""), bSort = el("button", { class: "sort", onclick: () => sors() }, "Quitter");
const accueil = el("section", { class: "accueil" }), salon = el("section", { class: "salon" }), fin = el("section", { class: "fin" });
const hud = el("section", { class: "hud" }, actif, gens, histo, des, annonce), scene = el("div", { id: "scene" }, canvas, plaques, hud, gros.boite, salon, accueil, fin, carton, sousTitre, el("nav", null, coin, bSon, bSort));
racine.append(scene);
/** One rem is a hundredth of the picture, whatever the screen. */
const taille = () => (document.documentElement.style.fontSize = `${Math.min(innerWidth, (innerHeight * 16) / 9) / 100}px`); taille(), addEventListener("resize", taille);
type Ecran = "charge" | "accueil" | "salon" | "jeu" | "fin"; let ecran: Ecran = "charge";
const va = (e: Ecran) => { (ecran = e), (document.body.dataset.e = e); };
let passe: (() => void) | null = null, no = 0;
/** What may be skipped, with everything that comes with it. */
const coupable = async (f: (vit: () => boolean) => Promise<void>) => { let on = true; await Promise.race([f(() => on), new Promise<void>((y) => (passe = y))]); (on = false), (passe = null), son.tais(); };
const nomDe = (t: Table, q: number): Vu => ({ nom: t.nomDe(q), s: t.etat!.sieges[q].s, maison: t.sieges[q].j < 0 }), vus = (t: Table) => t.sieges.map((_, q) => nomDe(t, q)), affiche = (t: Table, q: number) => t.nomDe(q) || GENS[t.etat!.sieges[q].s].court;
/** Everybody at the table is the house: no need to take one's time. */
const vif = (t: Table) => t.sieges[t.etat!.q].j < 0;
// --- The seats, the turn, what was said --------------------------------------------------------------
function peins(t: Table) {
  const e = t.etat; if (!e) return; const la = t.attendu();
  mets(gens, ...e.sieges.map((s, q) => { const j = t.sieges[q].j, seul = j >= 0 && !t.la(j); return el("li", { class: `${q === e.q ? "tour" : ""} ${s.elimine ? "sorti" : ""} ${seul ? "loin" : ""}`, "data-q": q, style: `--ton:${GENS[s.s].ton}` }, tete(s.s), el("b", null, affiche(t, q)), el("span", null, seul ? "parti" : s.elimine ? "accusation fausse" : j < 0 ? "la maison" : GENS[s.s].court), el("u", null, `${s.main.length} cartes`), t.boire !== "rien" && j >= 0 && t.sieges[q].bu > 0 && el("em", null, String(t.sieges[q].bu))); }));
  const s = e.sieges[e.q], n = e.des ? e.des[0] + e.des[1] : 0, quoi = e.fini ? "" : la >= 0 && la !== e.q ? `attend la réponse de ${affiche(t, la)}` : e.phase === "des" ? "va lancer les dés" : e.phase === "marche" ? `avance de ${n}` : e.phase === "piece" ? "cherche une hypothèse" : e.phase === "vue" ? "regarde une carte" : "termine son tour";
  actif.style.setProperty("--ton", GENS[s.s].ton), mets(actif, tete(s.s), el("div", null, el("small", null, `Tour ${e.tour}${t.boire !== "rien" && fois(e) > 1 ? `, tout compte ×${fois(e)}` : ""}`), el("b", null, affiche(t, e.q)), el("span", null, quoi)));
  mets(histo, ...(e.histo.length ? [el("li", { class: "h" }, "Hypothèses")] : []), ...e.histo.slice(-5).reverse().map((l, i) => el("li", { class: i ? "" : "neuf" }, tete(e.sieges[l.q].s), el("p", null, `${GENS[l.h[0]].court}, ${LIEUX[l.h[1]].court.toLowerCase()}, ${OUTILS[l.h[2]].court.toLowerCase()}`), l.r < 0 ? el("span", null, "aucune réponse") : tete(e.sieges[l.r].s, "rep"))));
  bSon.dataset.m = t.muet ? "1" : ""; vue.actif = e.fini ? -1 : s.s;
}
/** Where one could go, once the dice have spoken. */
const cases = (e: Etat | null) => vue.montreCases(e && e.phase === "marche" ? [...atteint(e).keys()] : []);
const suis = (s: number, z = 1.7) => { const p = vue.pions[s]; vue.regarde(p.x, p.y, z); };
let suivi = -1;
const jeu: Scene = {
  salon(t) { if (ecran === "accueil" && !t.joueurs.length) return; if (ecran !== "salon") va("salon"), gros.vide(), son.joue("salon"), vue.large(), vue.montreCases([]), (vue.pions = []), (vue.armes = []), (vue.actif = -1), void son.dit(au(["attente1", "attente2"])); peinsSalon(t); },
  async debut(t) {
    va("jeu"), (vue.veutNoir = 0), gros.vide(), vue.installe(t.etat!.ou, t.etat!.armes), peins(t), gens.classList.add("vide"), (actif.hidden = true); const premiere = !kept("manoir.vu"); keep("manoir.vu", "1"), son.joue("enquete");
    await coupable(async (vit) => {
      mets(carton, el("small", null, "Le manoir de"), el("h1", null, "Corbelune"), el("p", null, "Octave de Corbelune, 23 h 12")), (carton.className = "carton la"), son.bruit("comtoise", 0.9); vue.regarde(13, 7.5, 2.4); await pause(900); if (!vit()) return; await son.dit(premiere ? "intro1" : "encore"); if (!vit()) return;
      if (premiere) { vue.large(), await son.dit("intro2"); if (!vit()) return; } (carton.className = "carton"), vue.regarde(13, 7.5, 2.9); if (vit()) await son.dit("intro3");
    });
    (carton.className = "carton"), vue.large(), await distribue(t), (actif.hidden = false), await tourDe(t);
  },
  async montre(faits, t) {
    const e = t.etat!, n = ++no;
    for (let i = 0; i < faits.length; i++) {
      const f = faits[i]; if (n !== no) return;
      // Whatever happens to a picture or a voice, the evening goes on.
      await Promise.race([une(f), pause(45000)]).catch((x) => console.warn("scène", f.f, x));
      async function une(f: Fait) {
      if (f.f === "des") await lance(f.d, vif(t)), cases(e);
      else if (f.f === "marche") { cases(null), (suivi = f.s), suis(f.s, 1.8), await vue.chemin(f.s, e.depuis, f.l, vif(t) ? 5 : 3.9), (suivi = -1), des.classList.remove("la"), await pause(150), vue.large(), vue.eclaire(-1); }
      else if (f.f === "passage") { (suivi = f.s), suis(f.s, 1.9), await pause(500); const p = vue.passage(f.s, f.de, f.a); setTimeout(() => (suivi = -1), 900), void son.dit(`passage${au([1, 2, 3])}`), await p, await pause(200), vue.large(); }
      else if (f.f === "suppose") {
        // Those who are named come in first: the room fills, then the sentence is said.
        const l: Promise<void>[] = []; vue.salle(f.h[1]), vue.eclaire(f.h[1]); while (faits[i + 1]?.f === "tire" || faits[i + 1]?.f === "arme") { const g = faits[++i] as Extract<Fait, { f: "tire" | "arme" }>; l.push(pause(450 + l.length * 160).then(() => (son.bruit("souffle", 0.7), g.f === "tire" ? vue.tire(g.s, g.a) : vue.arme(g.w, g.a)))); }
        await Promise.all([pause(700), ...l]), await pause(250), await gros.suppose(f.q, f.h, vus(t), vif(t) && Math.random() < 0.6), gros.cherche(e.cherche);
      } else if (f.f === "tire") son.bruit("souffle", 0.7), await vue.tire(f.s, f.a);
      else if (f.f === "rien") await gros.rien(f.s), e.cherche >= 0 && gros.cherche(e.cherche);
      else if (f.f === "montre") await gros.montre(f.s, vif(t)), await gros.ferme(), vue.large(), vue.eclaire(-1);
      else if (f.f === "personne") await gros.personne(), await gros.ferme(), vue.large(), vue.eclaire(-1);
      else if (f.f === "accuse") { (vue.veutNoir = 0.7), await gros.accuse(f.q, f.h, e.vrai, f.juste, vus(t)), f.juste || ((vue.veutNoir = 0), son.joue("enquete"), peins(t)); }
      else if (f.f === "tour") peins(t), await tourDe(t);
      else if (f.f === "fin") { if (f.gagnant < 0) (vue.veutNoir = 0.7), await son.dit("tousfaux"), await gros.revele(e.vrai, true); else await son.dit(`gagne_${e.sieges[f.gagnant].s}`), await son.dit(`juste${au([1, 2, 3])}`); finit(t, f.gagnant); }
      }
    }
    peins(t);
  },
  bois(l, t) { peins(t), son.bruit("verre", 0.6); for (const g of l) for (const q of g.q) { const li = gens.querySelector(`[data-q="${q}"]`); li?.append(el("strong", null, `+${g.n}`)); } dire(l.map((g) => phraseBois(g, t)).join(" · ")); },
  attend(t) { const n = t.joueurs.filter((j) => j.lettre).length, p = t.etat && !t.etat.fini && t.attendu(), j = typeof p === "number" && p >= 0 ? t.sieges[p].j : -1; t.etat && !t.etat.fini && ecran === "fin" && va("jeu"), peins(t), !n ? dire("Partie en pause : tous les téléphones sont partis", true) : j >= 0 && !t.la(j) ? dire(`On attend ${t.joueurs[j].nom} quelques secondes`, true) : dire(""); },
  son(m) { (son.muet = m), (bSon.dataset.m = m ? "1" : ""), keep("manoir.muet", m ? "1" : null); },
  soiree() { void son.dit("fin"), (vue.veutNoir = 1), setTimeout(() => location.assign("./"), 2600); },
  passe() { passe?.(); },
};
const uniteB = (m: Boire, n: number) => `${n} ${m === "nuage" ? "taffe" : "gorgée"}${n > 1 ? "s" : ""}`;
const phraseBois = (g: Gorgees, t: Table) => `${g.q.map((q) => t.nomDe(q)).join(" et ")} : ${uniteB(t.boire, g.n)}${g.pourquoi.slice(0, 2) === "de" ? ` ${g.pourquoi}` : ""}`;
let horlogeDire = 0;
function dire(m: string, reste = false) { clearTimeout(horlogeDire), (annonce.textContent = m), annonce.classList.toggle("la", !!m), m && !reste && (horlogeDire = window.setTimeout(() => annonce.classList.remove("la"), 5200)); }
/** One card each, round the table. */
async function distribue(t: Table) {
  const e = t.etat!; gens.classList.remove("vide"); const m = scene.getBoundingClientRect(), l = [...gens.children] as HTMLElement[], n = 18; vue.regarde(13, 7.5, 1.35);
  await Promise.all(Array.from({ length: n }, async (_, i) => { await pause(i * 75); const c = el("div", { class: "donne" }, el("div", { class: "dos" })), b = l[i % e.sieges.length].getBoundingClientRect(); scene.append(c), c.offsetWidth, (c.style.transform = `translate(${b.left - m.left + b.width * 0.5 - m.width / 2}px,${b.top - m.top + b.height / 2 - m.height * 0.46}px) rotate(${i * 37}deg) scale(.45)`), i % 2 || son.bruit("carte", 0.5, 0.95 + Math.random() * 0.15); await pause(520); c.remove(); })); vue.large();
}
const NUITS = [1, 2, 3, 4, 5, 6, 7, 8]; let nuits: number[] = [], multiple = 1;
async function tourDe(t: Table) {
  const e = t.etat!; peins(t), cases(null); if (e.fini) return; const s = e.sieges[e.q].s, k = fois(e), maison = vif(t);
  if (e.tour === 1) multiple = 1;
  if (t.boire !== "rien" && k > multiple) { (multiple = k), son.bruit("minuit", 0.8), dire(`Tout compte ×${k}`), await pause(1500), await son.dit(k === 2 ? "minuit" : "trois"); }
  // Now and then something happens outside, which has nothing to do with it.
  else if (!maison && e.tour > 2 && Math.random() < 0.14) { if (!nuits.length) nuits = [...NUITS].sort(() => Math.random() - 0.5); (vue.eclair = 1), son.bruit("tonnerre", 0.55), await pause(700), await son.dit(`nuit${nuits.pop()}`); }
  son.bruit("tour", 0.6); if (maison) await pause(350); else suis(s, 1.45), await son.dit(`tour${s}${au(["a", "b"])}`), vue.large();
}
const FACES: Record<number, [number, number]> = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
async function lance(d: [number, number], vite: boolean) {
  des.classList.add("la"), des.classList.remove("pose"), son.bruit("des", 1); const total = des.querySelector("b")!; total.textContent = "";
  DES.forEach((x, i) => { const [a, b] = FACES[d[i]]; (x.style.transition = "none"), (x.style.transform = `translate(${i ? 8 : -8}em,-5em) rotateX(${-500 - i * 90}deg) rotateY(${400 + i * 130}deg)`), x.offsetWidth, (x.style.transition = ""), (x.style.transform = `translate(0,0) rotateX(${a - 14}deg) rotateY(${b + (i ? 12 : -14)}deg)`); });
  await pause(vite ? 1000 : 1350), (total.textContent = String(d[0] + d[1])), des.classList.add("pose"), await pause(vite ? 250 : 500); if (d[0] === d[1] && !vite) void son.dit(table.boire === "rien" ? "" : au(["double1", "double2"]));
}
// --- Before and after --------------------------------------------------------------------------------
const acteurs = GENS.map(() => new Acteur("acteur", 0.5)), places = GENS.map((g, s) => el("li", { style: `--ton:${g.ton}` }, acteurs[s].canvas, el("b", null, g.court), el("span", null, g.metier), el("em"))), qrc = el("canvas"), manque = el("p", { class: "manque" }), regles = el("p", { class: "reglages" });
let poses: string[] = [];
function peinsSalon(t: Table) {
  if (!salon.childElementCount) {
    const m = qr(`${location.origin}/soiree/m#${salle}`), n = m.length + 4, g = qrc.getContext("2d")!; (qrc.width = qrc.height = n * 8), (g.fillStyle = "#f3e6ca"), g.fillRect(0, 0, n * 8, n * 8), (g.fillStyle = "#1a0d0f"), m.forEach((l, y) => l.forEach((v, x) => v && g.fillRect((x + 2) * 8, (y + 2) * 8, 8, 8)));
    mets(salon, el("div", { class: "entree" }, qrc, el("div", null, el("small", null, "Visez, ou allez sur"), el("b", null, adresse), el("small", null, "et donnez le code"), el("strong", { class: "code" }, "····"))), el("div", { class: "droite" }, el("h2", null, "Qui êtes-vous, ce soir ?"), regles, manque), el("ol", { class: "six" }, ...places));
    GENS.forEach((_, s) => prevoit(`attente-${s}`)), codeEst(leCode);
  }
  GENS.forEach((_, s) => { const i = t.joueurs.findIndex((j) => j.s === s), j = t.joueurs[i], cle2 = j ? "pris" : "libre"; places[s].className = `${cle2} ${j && !j.lettre ? "loin" : ""}`; places[s].lastElementChild!.textContent = j ? j.nom || "…" : ""; if (poses[s] !== cle2) { const avant = poses[s]; (poses[s] = cle2), void acteurs[s].joue(s, "attente").then(() => j || acteurs[s].fige()); if (j && avant) void son.dit(`choisi_${s}`); } });
  const n = Math.max(t.places, t.joueurs.length), m = t.joueurs.filter((j) => j.lettre).length; mets(regles, el("b", null, `${n} à table`), n > m ? `, dont ${n - m} ${n - m > 1 ? "joués" : "joué"} par la maison${t.flair ? ", qui prend des notes" : ""}` : "", t.boire === "rien" ? "" : `. On compte en ${t.boire === "nuage" ? "taffes" : "gorgées"}`);
  const chef = t.joueurs[t.hote]; manque.textContent = !m ? "" : t.manque() || `${chef?.nom} peut commencer`;
}
function finit(t: Table, g: number) {
  const e = t.etat!; va("fin"), peins(t); const gagne = g >= 0; if (gagne) son.joue("salon");
  mets(fin, el("div", { class: "gagne", style: gagne ? `--ton:${GENS[e.sieges[g].s].ton}` : "" }, gagne && tete(e.sieges[g].s), el("div", null, el("small", null, gagne ? "Affaire résolue par" : "Affaire non résolue"), el("h1", null, gagne ? affiche(t, g) : "Personne"), el("p", null, `${e.tour} tours, ${e.histo.length} hypothèses, ${e.fautes.length} ${e.fautes.length > 1 ? "erreurs" : "erreur"}`))), t.boire !== "rien" && el("ul", null, ...t.sieges.map((p, q) => p.j >= 0 && el("li", null, tete(e.sieges[q].s), el("b", null, t.nomDe(q)), el("span", null, uniteB(t.boire, p.bu))))), el("p", { class: "suite" }, "Rejouer : sur le téléphone de ", el("b", null, t.joueurs[t.hote]?.nom ?? "la personne qui invite")));
}
function peinsAccueil() {
  const tactile = matchMedia("(pointer:coarse)").matches && innerWidth < 1000; va("accueil"), son.joue("salon"), vue.large();
  mets(accueil, el("div", null, el("small", null, "Le manoir de"), el("h1", null, "Corbelune"), el("p", null, "Un mort, six invités, neuf pièces. De deux à six, la maison prend les chaises vides."), el("div", { class: "boutons" }, el("button", { class: "b", onclick: () => cree() }, "Créer une partie"), el("button", { class: "b", onclick: () => location.assign("./m") }, "Rejoindre une partie"), deSoiree && el("button", { class: "b", onclick: () => location.assign("./") }, "Retour à la soirée")))), (accueil.querySelectorAll("button")[tactile ? 1 : 0] as HTMLElement).focus();
}
function cree() { son.reveille(), (accueil.className = "accueil"), va("charge"), jeu.salon(table); }
function sors() {
  // Twice: a remote control presses quickly.
  if (bSort.dataset.sur !== "1") return (bSort.dataset.sur = "1"), (bSort.textContent = "Vraiment ?"), void setTimeout(() => ((bSort.dataset.sur = ""), (bSort.textContent = "Quitter")), 3500);
  keep("manoir.partie", null), deSoiree ? location.assign("./") : location.replace("./manoir");
}
const tableDit = (a: "son") => { son.reveille(); if (a === "son") (table.muet = !table.muet), jeu.son(table.muet), table.dis(); };
// --- The thread to the telephones --------------------------------------------------------------------
let leCode = "", fil: Fil | null = null, relie = false, refus = 0, entendu = 0, echo = false;
const codeEst = (c: string) => { (leCode = c), (code.textContent = c), keep("manoir.code", c || null); const s = salon.querySelector(".code"); s && c && (s.textContent = c); };
const table = new Table({ dit: (l, d) => fil?.say(`${l}|${JSON.stringify(d)}`), scene: jeu, attends: pause, garde: (x) => keep("manoir.partie", x), soiree: deSoiree });
// What was going on here comes back before anybody speaks: a telephone that arrives first must not write over it.
const boire0 = q0.get("m"), reprise = table.reprend(kept("manoir.partie"), !!boire0), tot = new Map<string, string>(); let ouvert = false;
if (boire0) reprise || (boire0 !== "verre" && boire0 !== "nuage") || (table.boire = boire0), history.replaceState(null, "", deSoiree ? "?de=soiree" : location.pathname);
fil = new Fil(`salle=${salle}&cle=${cle}`, (m) => {
  const k = m.indexOf("|"), qui = m.slice(0, k), t = m.slice(k + 1); entendu = Date.now();
  if (qui !== "!") {
    // A telephone from the evening: it is told where we are.
    if (t.slice(0, 5) === '{"r":' || t.indexOf('"r":"moi"') >= 0) return fil!.say(`${qui}|{"va":"manoir"}`);
    if (t.indexOf('"a":"moi"') >= 0) fil!.say(`${qui}|{"salle":"${salle}"}`); if (ecran === "accueil") va("charge");
    // The house is still in the dark: they may sit down, nothing more.
    if (!ouvert && (reprise || t.indexOf('"a":"commence"') >= 0)) return t.indexOf('"a":"moi"') >= 0 ? void tot.set(qui, t) : t.slice(0, 7) === '{"a":"la' ? undefined : fil!.say(`${qui}|{"non":"Le manoir s’éclaire…"}`);
    return table.recoit(qui, t);
  }
  if (t === "?") echo = true; else if (t[0] === "#") codeEst(t.slice(1)); else if (t[0] === "-") tot.delete(t.slice(1)), table.part(t.slice(1));
}, (on, c) => { (relie = on), (refus = on ? 0 : c), on ? ((entendu = Date.now()), (echo = false), fil?.say(`#|${kept("manoir.code") ?? ""}`)) : table.personne(); if (c === 4403) keep("soiree.salle", null); if (c === 4409) son.dort(true); etat(); });
setInterval(() => { if (!relie) return; fil?.say("?|"), echo && Date.now() - entendu > 8000 && fil?.relance(), etat(); }, 1000);
const souci = el("p", { class: "souci" }); scene.append(souci);
let pret = 0;
function etat() { const m = refus === 4409 ? "Ouvert sur un autre écran" : refus === 4403 || son.perime ? "Rechargez la page" : !relie ? "Connexion…" : pret < 1 ? `Le manoir s’éclaire… ${Math.floor(pret * 100)} %` : !son.entend ? "Appuyez sur OK pour le son" : ""; if (souci.textContent !== m) (souci.textContent = m), souci.classList.toggle("ok", m.indexOf("OK") > 0); }
for (const k of ["keydown", "pointerdown", "click"]) addEventListener(k, () => (son.reveille(), setTimeout(etat, 200)));
addEventListener("keydown", (e) => { if (e.key === "m" || e.key === "M") tableDit("son"); if ((e.key === "Enter" || e.key === " ") && passe && document.activeElement === document.body) passe(); });
son.sousTitre = (t, qui) => { sousTitre.classList.toggle("la", !!t); if (t) (sousTitre.textContent = t), sousTitre.style.setProperty("--ton", qui[0] === "g" ? GENS[+qui[1]].ton : "#ecdcb9"); };
son.muet = kept("manoir.muet") === "1"; table.muet = son.muet; vue.bruit = (b) => (b === "pas" ? son.bruit(Math.random() < 0.5 ? "pas" : "pas2", 0.32, 0.92 + Math.random() * 0.2) : son.bruit(b, b === "porte" ? 0.5 : 0.8));
son.reveille(), son.charge();
const veille = () => !document.hidden && void (navigator as { wakeLock?: { request(k: "screen"): Promise<unknown> } }).wakeLock?.request("screen").catch(() => 0);
document.addEventListener("visibilitychange", () => (veille(), refus !== 4409 && son.dort(document.hidden))), veille();
// --- Each picture ------------------------------------------------------------------------------------
regle(); const pas = new Pas(); let last = performance.now(), impaire = false, t0 = 0;
const CENTRES = PLACES.map((l) => { const a = l.map(([x]) => x), b = l.map(([, y]) => y); return [(Math.min(...a) + Math.max(...a)) / 2, Math.max(...b) + 0.4] as const; }), avant: string[] = [];
const tour = (now: number) => {
  requestAnimationFrame(tour); if (cadence.moitie && (impaire = !impaire)) return; const ms = now - last; last = now;
  if (document.hidden || refus === 4409) return; if (pret === 1 && cadence.vu(ms)) keep("manoir.finesse", JSON.stringify({ r: cadence.rang, m: cadence.moitie, s: cadence.plafond, le: Date.now() })), regle();
  const dt = pas.lisse(ms); (t0 += dt), suivi >= 0 && vue.pions[suivi] && suis(suivi, vue.vise.z);
  // Nobody is playing yet: one walks round the house.
  if (ecran === "accueil") vue.vise = { x: 0.5 + 0.12 * Math.sin(t0 * 0.07), y: 0.48 + 0.1 * Math.sin(t0 * 0.093), z: 1.5 };
  if (gros.ouvert && gros.boite.classList.contains("bas")) { vue.cam = { ...vue.vise }; return; }
  vue.tic(dt); if (ecran === "jeu") CENTRES.forEach(([x, y], i) => { const [u, v] = vue.ecran(x, y, 0), s = `translate(${(u * 100).toFixed(2)}rem,${(v * 56.25).toFixed(2)}rem) translate(-50%,-50%)`; if (s !== avant[i]) (avant[i] = s), (noms[i].style.transform = s), (noms[i].style.setProperty("--o", vue.cam.z > 1.6 ? "0" : "1")); });
};
void vue.charge(cadence.leger, (p) => ((pret = p), etat())).then(() => {
  requestAnimationFrame(tour), (vue.veutNoir = 0); ouvert = true;
  // A page that was reloaded takes up the game where it was.
  if (reprise) { jeu.son(table.muet); const e = table.etat!; va("jeu"), vue.installe(e.ou, e.armes), son.joue("enquete"), peins(table), cases(e), e.fini ? finit(table, e.gagnant) : jeu.attend(table), table.suite(), table.dis(), tot.forEach((t, q) => table.recoit(q, t)), tot.clear(); }
  else if (deSoiree || table.joueurs.some((j) => j.lettre)) table.muet = son.muet, cree(); else peinsAccueil();
  etat();
}).catch((e) => { souci.textContent = `Le manoir ne s’ouvre pas : ${(e as Error).message}`; });
Object.assign(window, { manoir: { table, vue, son, gros, salle, get code() { return leCode; }, get ecran() { return ecran; } } });
