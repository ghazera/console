// The wall of the manor. It opens inside the evening, holds the game, checks everything, and shows it; the telephones ask, Marcel tells.
import "./mur.css";
import { Cadence, FINESSES, Pas, televiseur } from "../cadence";
import { keep, kept } from "../fil";
import type { Tete } from "../mots-tetes";
import { qr } from "../qr";
import { Acteur, prevoit } from "./acteurs.ts";
import { tete } from "./cartes.ts";
import { Conteur } from "./conteur.ts";
import { el, mets } from "./dom.ts";
import { Gros, type Vu } from "./gros.ts";
import { GENS, LIEUX, OUTILS } from "./noms.ts";
import { PLACES } from "./pas.ts";
import { pontDe, type PontMur } from "./pont.ts";
import { atteint, type Etat, type Fait } from "./regles.ts";
import { Son } from "./son.ts";
import { type Boire, deNom, ensemble, fois, mi, type Gorgees, type Scene, Table } from "./table.ts";
import { pause, Vue } from "./vue.ts";

const pont = pontDe<PontMur>("pontMur")!;
// Opened by itself, from an old address: the manor is a place of the evening, and that is the way in.
if (!pont) location.replace("./");
const racine = document.getElementById("mur")!;
const son = new Son(), conte = new Conteur(pont, son), canvas = el("canvas", { id: "plateau" }), vue = new Vue(canvas), gros = new Gros(son, conte);
const appris = () => { try { const { r, m, s, le } = JSON.parse(kept("manoir.finesse") ?? ""); if (Date.now() - le < 30 * 864e5) return new Cadence(r, m, s); } catch { /* Nothing learned yet. */ } return new Cadence(televiseur(navigator.userAgent, navigator.hardwareConcurrency) ? 2 : 0); };
const cadence = appris(), regle = () => { const w = FINESSES[cadence.rang]; if (canvas.width !== w) (canvas.width = w), (canvas.height = (w * 9) / 16); };
// --- What is hung in front of the house --------------------------------------------------------------
const noms = LIEUX.map((l) => el("span", null, l.court)), plaques = el("div", { class: "lieux" }, ...noms), actif = el("div", { class: "actif" }), gens = el("ol", { class: "gens" }), histo = el("ol", { class: "histo" }), sousTitre = el("p", { class: "dit" }), carton = el("div", { class: "carton" }), annonce = el("div", { class: "annonce" });
const face = (n: number) => el("i", { class: `f${n}` }, ...Array.from({ length: n }, () => el("s"))), de = () => el("div", { class: "de" }, ...[1, 2, 3, 4, 5, 6].map(face)), DES = [de(), de()], des = el("div", { class: "des" }, ...DES, el("b"));
const salon = el("section", { class: "salon" }), fin = el("section", { class: "fin" });
const hud = el("section", { class: "hud" }, actif, gens, histo, des, annonce), scene = el("div", { id: "scene" }, canvas, plaques, hud, gros.boite, salon, fin, carton, conte.canvas, sousTitre);
racine.append(scene);
/** One rem is a hundredth of the picture, whatever the screen. */
const taille = () => (document.documentElement.style.fontSize = `${Math.min(innerWidth, (innerHeight * 16) / 9) / 100}px`); taille(), addEventListener("resize", taille);
/** The heads of the evening, as they are dressed: the same ones here. */
let portraits = new Map<Tete, string>();
const figure = (id: Tete) => { let u = portraits.get(id); if (!u) { const c = el("canvas"); (c.width = c.height = 128), pont.tete(c.getContext("2d")!, id, 128), portraits.set(id, (u = c.toDataURL())); } return el("img", { class: "figure", src: u, alt: "" }); }, figures = (l: Tete[]) => el("span", { class: "figures" }, ...l.map(figure));
type Ecran = "charge" | "salon" | "jeu" | "fin"; let ecran: Ecran = "charge";
const va = (e: Ecran) => { (ecran = e), (document.body.dataset.e = e); };
let passe: (() => void) | null = null, no = 0;
/** What may be skipped, with everything that comes with it. */
const coupable = async (f: (vit: () => boolean) => Promise<void>) => { let on = true; await Promise.race([f(() => on), new Promise<void>((y) => (passe = y))]); (on = false), (passe = null), son.tais(), conte.tais(); };
const nomDe = (t: Table, q: number): Vu => ({ nom: t.nomDe(q), s: t.etat!.sieges[q].s, maison: t.maison(q) }), vus = (t: Table) => t.sieges.map((_, q) => nomDe(t, q)), affiche = (t: Table, q: number) => t.nomDe(q) || GENS[t.etat!.sieges[q].s].court;
/** Everybody at the table is the house: no need to take one's time. */
const vif = (t: Table) => t.maison(t.etat!.q);
// --- The seats, the turn, what was said --------------------------------------------------------------
function peins(t: Table) {
  const e = t.etat; if (!e) return; const la = t.attendu();
  mets(gens, ...e.sieges.map((s, q) => { const moi = !t.maison(q), seul = moi && !t.ici(q); return el("li", { class: `${q === e.q ? "tour" : ""} ${s.elimine ? "sorti" : ""} ${seul ? "loin" : ""}`, "data-q": q, style: `--ton:${GENS[s.s].ton}` }, tete(s.s), el("b", null, affiche(t, q)), el("span", null, seul ? "téléphone éteint" : s.elimine ? "accusation fausse" : moi ? GENS[s.s].court : "la maison", el("u", null, `, ${s.main.length} cartes`)), moi && figures(t.tetesDe(q)), t.boire !== "rien" && moi && t.sieges[q].bu > 0 && el("em", null, String(t.sieges[q].bu))); }));
  const s = e.sieges[e.q], n = e.des ? e.des[0] + e.des[1] : 0, quoi = e.fini ? "" : la >= 0 && la !== e.q ? `attend la réponse ${deNom(affiche(t, la))}` : e.phase === "des" ? "va lancer les dés" : e.phase === "marche" ? `avance de ${n}` : e.phase === "piece" ? "cherche une hypothèse" : e.phase === "vue" ? "regarde une carte" : "termine son tour";
  actif.style.setProperty("--ton", GENS[s.s].ton), mets(actif, tete(s.s), el("div", null, el("small", null, `Tour ${e.tour}${t.boire !== "rien" && fois(e) > 1 ? `, tout compte ×${fois(e)}` : ""}`), el("b", null, affiche(t, e.q)), el("span", null, quoi)), !t.maison(e.q) && figures(t.tetesDe(e.q)));
  mets(histo, ...(e.histo.length ? [el("li", { class: "h" }, "Hypothèses")] : []), ...e.histo.slice(-5).reverse().map((l, i) => el("li", { class: i ? "" : "neuf" }, tete(e.sieges[l.q].s), el("p", null, `${GENS[l.h[0]].court}, ${LIEUX[l.h[1]].court.toLowerCase()}, ${OUTILS[l.h[2]].court.toLowerCase()}`), l.r < 0 ? el("span", null, "aucune réponse") : tete(e.sieges[l.r].s, "rep"))));
  vue.actif = e.fini ? -1 : s.s;
}
/** Where one could go, once the dice have spoken. */
const cases = (e: Etat | null) => vue.montreCases(e && e.phase === "marche" ? [...atteint(e).keys()] : []);
const suis = (s: number, z = 1.7) => { const p = vue.pions[s]; vue.regarde(p.x, p.y, z); };
let suivi = -1;
const jeu: Scene = {
  salon(t) { if (ecran !== "salon") va("salon"), gros.vide(), conte.place("salon"), son.joue("salon"), vue.large(), vue.montreCases([]), (vue.pions = []), (vue.armes = []), (vue.actif = -1), void recoit(t); peinsSalon(t); },
  async debut(t) {
    va("jeu"), conte.place("coin"), ivre(1), (vue.veutNoir = 0), gros.vide(), vue.installe(t.etat!.ou, t.etat!.armes), peins(t), gens.classList.add("vide"), (actif.hidden = true); const premiere = !kept("manoir.vu"); keep("manoir.vu", "1"), son.joue("enquete");
    await coupable(async (vit) => {
      mets(carton, el("small", null, "Le manoir de"), el("h1", null, "Corbelune"), el("p", null, "Octave de Corbelune, 23 h 12")), (carton.className = "carton la"), son.bruit("comtoise", 0.9); vue.regarde(13, 7.5, 2.4); await pause(900); if (!vit()) return; await conte.dit(premiere ? "intro1" : "encore"); if (!vit()) return;
      if (premiere) { vue.large(), await conte.dit("intro2"); if (!vit()) return; } (carton.className = "carton"), vue.regarde(13, 7.5, 2.9); if (vit()) await conte.dit("regle", { geste: "montre" });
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
      else if (f.f === "passage") { (suivi = f.s), suis(f.s, 1.9), await pause(500); const p = vue.passage(f.s, f.de, f.a); setTimeout(() => (suivi = -1), 900), void conte.dit("passage"), await p, await pause(200), vue.large(); }
      else if (f.f === "suppose") {
        // Those who are named come in first: the room fills, then the sentence is said.
        const l: Promise<void>[] = []; vue.salle(f.h[1]), vue.eclaire(f.h[1]); while (faits[i + 1]?.f === "tire" || faits[i + 1]?.f === "arme") { const g = faits[++i] as Extract<Fait, { f: "tire" | "arme" }>; l.push(pause(450 + l.length * 160).then(() => (son.bruit("souffle", 0.7), g.f === "tire" ? vue.tire(g.s, g.a) : vue.arme(g.w, g.a)))); }
        await Promise.all([pause(700), ...l]), await pause(250), conte.place("haut"), await gros.suppose(f.q, f.h, vus(t), vif(t) && Math.random() < 0.6, mot(t, f)), gros.cherche(e.cherche);
      } else if (f.f === "tire") son.bruit("souffle", 0.7), await vue.tire(f.s, f.a);
      else if (f.f === "rien") await gros.rien(f.s), e.cherche >= 0 && gros.cherche(e.cherche);
      else if (f.f === "montre") await gros.montre(f.s, vif(t)), await gros.ferme(), conte.place("coin"), vue.large(), vue.eclaire(-1);
      else if (f.f === "personne") await gros.personne(), await gros.ferme(), conte.place("coin"), vue.large(), vue.eclaire(-1);
      else if (f.f === "accuse") { conte.place("haut"), (vue.veutNoir = 0.7), await gros.accuse(f.q, f.h, e.vrai, f.juste, vus(t)), f.juste || (conte.place("coin"), (vue.veutNoir = 0), son.joue("enquete"), peins(t)); }
      else if (f.f === "tour") peins(t), await tourDe(t);
      else if (f.f === "fin") { if (f.gagnant < 0) (vue.veutNoir = 0.7), await conte.dit("tousfaux", { humeur: "choc" }), await gros.revele(e.vrai, true); else await son.dit(`gagne_${e.sieges[f.gagnant].s}`), await conte.dit(t.maison(f.gagnant) ? "maison" : "juste", { humeur: "fier", geste: "applaudit" }); finit(t, f.gagnant); }
      }
    }
    peins(t);
  },
  bois(l, t) { peins(t), son.bruit("verre", 0.6); for (const g of l) for (const q of g.q) { const li = gens.querySelector(`[data-q="${q}"]`); li?.append(el("strong", null, `+${g.n}`)); } dire(l.map((g) => phraseBois(g, t)).join(" · ")); },
  attend(t) { const n = t.joueurs.filter((j) => j.lettre).length, p = t.etat && !t.etat.fini ? t.attendu() : -1, seul = p >= 0 && !t.maison(p) && !t.ici(p); t.etat && !t.etat.fini && ecran === "fin" && va("jeu"), peins(t), !n ? dire("Partie en pause : tous les téléphones sont éteints", true) : seul ? dire(`On attend ${mi(t.nomDe(p))} quelques secondes`, true) : dire(""); if (n !== presents) n < presents && t.etat && !conte.parle && !t.occupe && void conte.dit("parti"), n > presents && presents && t.etat && !conte.parle && !t.occupe && void conte.dit("retour"), (presents = n); },
  son(m) { (son.muet = m), pont.muet(m), keep("manoir.muet", m ? "1" : null); },
  async soiree() { gros.vide(), va("charge"), conte.place("salon"), son.joue(null), (vue.veutNoir = 1), await Promise.race([conte.dit("fin", { humeur: "tendre", geste: "salue" }), pause(9000)]), pont.rentre(); },
  passe() { passe?.(); },
};
let presents = 0;
/** What he notices in a guess: oneself, the same words again, the same name for ever. */
function mot(t: Table, f: Extract<Fait, { f: "suppose" }>): string {
  const e = t.etat!, l = e.histo.slice(0, -1); if (t.maison(f.q)) return "";
  if (l.some((x) => x.q === f.q && x.h.join() === f.h.join())) return "deja"; if (e.sieges[f.q].s === f.h[0] && Math.random() < 0.6) return "soi";
  return e.histo.length > 2 && e.histo.slice(-3).every((x) => x.h[0] === f.h[0]) ? "acharne" : "";
}
/** The later it is, the less he stands straight. */
const ivre = (k: number) => pont.niveau(pont.boire === "rien" ? 0 : k > 2 ? 0.75 : k > 1 ? 0.42 : 0.12);
const uniteB = (m: Boire, n: number) => `${n} ${m === "nuage" ? "taffe" : "gorgée"}${n > 1 ? "s" : ""}`;
const phraseBois = (g: Gorgees, t: Table) => `${ensemble(g.q.map((q) => t.nomDe(q)))} : ${uniteB(t.boire, g.n)}${g.pourquoi.slice(0, 2) === "de" ? ` ${g.pourquoi}` : ""}`;
let horlogeDire = 0;
function dire(m: string, reste = false) { clearTimeout(horlogeDire), (annonce.textContent = m), annonce.classList.toggle("la", !!m), m && !reste && (horlogeDire = window.setTimeout(() => annonce.classList.remove("la"), 5200)); }
/** One card each, round the table. */
async function distribue(t: Table) {
  const e = t.etat!; gens.classList.remove("vide"); const m = scene.getBoundingClientRect(), l = [...gens.children] as HTMLElement[], n = 18; vue.regarde(13, 7.5, 1.35);
  await Promise.all(Array.from({ length: n }, async (_, i) => { await pause(i * 75); const c = el("div", { class: "donne" }, el("div", { class: "dos" })), b = l[i % e.sieges.length].getBoundingClientRect(); scene.append(c), c.offsetWidth, (c.style.transform = `translate(${b.left - m.left + b.width * 0.5 - m.width / 2}px,${b.top - m.top + b.height / 2 - m.height * 0.46}px) rotate(${i * 37}deg) scale(.45)`), i % 2 || son.bruit("carte", 0.5, 0.95 + Math.random() * 0.15); await pause(520); c.remove(); })); vue.large();
}
let multiple = 1;
async function tourDe(t: Table) {
  const e = t.etat!; peins(t), cases(null); if (e.fini) return; const s = e.sieges[e.q].s, k = fois(e), maison = vif(t);
  if (e.tour === 1) multiple = 1;
  if (t.boire !== "rien" && k > multiple) { (multiple = k), son.bruit("minuit", 0.8), dire(`Tout compte ×${k}`), await pause(1500), ivre(k), await conte.dit(k === 2 ? "minuit" : "trois", { geste: t.boire === "nuage" ? "tire" : "boit" }); }
  // Now and then something happens outside, which has nothing to do with it.
  else if (!maison && e.tour > 2 && Math.random() < 0.2) { (vue.eclair = 1), son.bruit("tonnerre", 0.55), await pause(700), await conte.dit("nuit"); }
  son.bruit("tour", 0.6); if (maison) await pause(350); else suis(s, 1.45), await conte.dit(`tour${s}`), vue.large();
}
const FACES: Record<number, [number, number]> = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
async function lance(d: [number, number], vite: boolean) {
  des.classList.add("la"), des.classList.remove("pose"), son.bruit("des", 1); const total = des.querySelector("b")!; total.textContent = "";
  DES.forEach((x, i) => { const [a, b] = FACES[d[i]]; (x.style.transition = "none"), (x.style.transform = `translate(${i ? 8 : -8}em,-5em) rotateX(${-500 - i * 90}deg) rotateY(${400 + i * 130}deg)`), x.offsetWidth, (x.style.transition = ""), (x.style.transform = `translate(0,0) rotateX(${a - 14}deg) rotateY(${b + (i ? 12 : -14)}deg)`); });
  await pause(vite ? 1000 : 1350), (total.textContent = String(d[0] + d[1])), des.classList.add("pose"), await pause(vite ? 250 : 500); if (d[0] === d[1] && !vite) table.boire !== "rien" && void conte.dit("double", { humeur: "joie" });
}
// --- Before and after --------------------------------------------------------------------------------
const acteurs = GENS.map(() => new Acteur("acteur", 0.5)), places = GENS.map((g, s) => el("li", { style: `--ton:${g.ton}` }, acteurs[s].canvas, el("b", null, g.court), el("span", null, g.metier), el("em"))), manque = el("p", { class: "manque" }), regles = el("p", { class: "reglages" });
let poses: string[] = [];
/** He welcomes them, explains once, then loses patience, twice. */
async function recoit(t: Table) {
  const ici = () => ecran === "salon", libre = () => !conte.parle; let dit = 0; await pause(500); if (!ici()) return;
  await conte.dit("bonsoir", { humeur: "fier", geste: "salue" }); if (!ici()) return; await conte.dit(t.serre ? "deux" : "choix", { geste: "montre" });
  while (ici() && dit < 2) { for (let k = 0; k < 26 && ici(); k++) await pause(1000); if (ici() && libre()) dit++, await conte.dit("patience", { humeur: "doute" }); }
}
function peinsSalon(t: Table) {
  if (!salon.childElementCount) {
    let tard: HTMLElement | null = null;
    // For whoever comes late, and only when there are many of them: the same square as everywhere else tonight.
    if (pont.lien) { const c = el("canvas"), m = qr(pont.lien), n = m.length + 4, g = c.getContext("2d")!; (c.width = c.height = n * 6), (g.fillStyle = "#f3e6ca"), g.fillRect(0, 0, n * 6, n * 6), (g.fillStyle = "#1a0d0f"), m.forEach((l, y) => l.forEach((v, x) => v && g.fillRect((x + 2) * 6, (y + 2) * 6, 6, 6))), (tard = el("div", { class: "tard" }, c, el("small", null, "Quelqu’un en plus ?"))); }
    mets(salon, el("div", { class: "droite" }, el("h2", null, "Qui êtes-vous, ce soir ?"), regles, manque), tard, el("ol", { class: "six" }, ...places));
    GENS.forEach((_, s) => prevoit(`attente-${s}`));
  }
  GENS.forEach((_, s) => { const l = t.joueurs.filter((j) => j.s === s), ici = l.some((j) => j.lettre), cle = l.map((j) => j.tete + j.nom).join(), pris = l.length ? "pris" : "libre"; places[s].className = `${pris} ${l.length && !ici ? "loin" : ""}`; const em = places[s].lastElementChild!; if (em.getAttribute("data-c") !== cle) em.setAttribute("data-c", cle), mets(em, l.length > 0 && figures(l.map((j) => j.tete)), l.length > 0 && el("strong", null, ensemble(l.map((j) => j.nom)))); if (poses[s] !== pris) { const avant = poses[s]; (poses[s] = pris), void acteurs[s].joue(s, "attente").then(() => l.length || acteurs[s].fige()); if (l.length && avant && !conte.parle) void son.dit(`choisi_${s}`); } });
  const l = t.joueurs.filter((j) => j.lettre), m = new Set(l.filter((j) => j.s >= 0).map((j) => j.s)).size, n = Math.max(t.places, m), k = Math.max(0, n - Math.max(m, Math.min(6, l.length))); mets(regles, el("b", null, `${n} personnages`), k ? `, dont ${k} ${k > 1 ? "joués" : "joué"} par la maison${t.flair ? ", qui prend des notes" : ""}` : "", t.boire === "rien" ? "" : `. On compte en ${t.boire === "nuage" ? "taffes" : "gorgées"}`);
  const chef = t.joueurs[t.hote]; manque.textContent = !l.length ? "" : t.manque() || (m ? `${chef?.nom} peut commencer` : "");
}
function finit(t: Table, g: number) {
  const e = t.etat!; va("fin"), conte.place("coin"), peins(t); const gagne = g >= 0; if (gagne) son.joue("salon");
  mets(fin, el("div", { class: "gagne", style: gagne ? `--ton:${GENS[e.sieges[g].s].ton}` : "" }, gagne && tete(e.sieges[g].s), gagne && figures(t.tetesDe(g)), el("div", null, el("small", null, gagne ? "Affaire résolue par" : "Affaire non résolue"), el("h1", null, gagne ? affiche(t, g) : "Personne"), el("p", null, `${e.tour} ${e.tour > 1 ? "tours" : "tour"}, ${e.histo.length} ${e.histo.length > 1 ? "hypothèses" : "hypothèse"}, ${e.fautes.length} ${e.fautes.length > 1 ? "erreurs" : "erreur"}`))), t.boire !== "rien" && el("ul", null, ...t.sieges.map((p, q) => p.l.length > 0 && el("li", null, figures(t.tetesDe(q)), el("b", null, t.nomDe(q)), el("span", null, uniteB(t.boire, p.bu))))), el("p", { class: "suite" }, "Rejouer : sur le téléphone de ", el("b", null, t.joueurs[t.hote]?.nom ?? "l’hôte")));
}
// --- The evening around ------------------------------------------------------------------------------
const table = new Table({ dit: (l, d) => pont.dit(l, d), scene: jeu, attends: pause, garde: (x) => keep("manoir.partie", x) });
// What was going on here comes back before anybody speaks; another evening begins with another case.
if (pont.neuve) keep("manoir.partie", null);
const reprise = table.reprend(kept("manoir.partie")); let ouvert = false;
if (!reprise) table.boire = pont.boire;
/** Whose turn it is has been waiting for a while: said once a turn. */
let dort = 0, dormeur = "";
setInterval(() => { const e = table.etat, q = table.attendu(), k = e && q >= 0 && !table.occupe && !table.maison(q) && table.ici(q) ? `${e.tour} ${e.phase} ${q}` : ""; if (k !== dormeur) (dormeur = k), (dort = 0); else if (k && ++dort === 45 && !conte.parle) void conte.dit("relance", { humeur: "doute" }); etat(); }, 1000);
const souci = el("p", { class: "souci" }); scene.append(souci);
let pret = 0;
const eveille = () => (son.reveille(), void setTimeout(etat, 200));
function etat() { const m = pont.souci() || (son.perime ? "Rechargez la page" : !son.entend ? "Appuyez sur OK pour le son" : ""); if (souci.textContent !== m) (souci.textContent = m), souci.classList.toggle("ok", m.indexOf("OK") > 0); }
for (const k of ["keydown", "pointerdown", "click"]) addEventListener(k, () => (eveille(), pont.reveille()));
addEventListener("keydown", (e) => { if (e.key === "m" || e.key === "M") (table.muet = !table.muet), jeu.son(table.muet), table.dis(); if ((e.key === "Enter" || e.key === " ") && passe && document.activeElement === document.body) passe(); });
conte.sousTitre = (t) => { sousTitre.classList.toggle("la", !!t); if (t) (sousTitre.textContent = t), sousTitre.style.setProperty("--ton", "#ffb3c6"); };
son.sousTitre = (t, qui) => { sousTitre.classList.toggle("la", !!t); if (t) (sousTitre.textContent = t), sousTitre.style.setProperty("--ton", GENS[+qui[1]].ton); };
son.muet = kept("manoir.muet") === "1"; table.muet = son.muet; pont.muet(son.muet); vue.bruit = (b) => (b === "pas" ? son.bruit(Math.random() < 0.5 ? "pas" : "pas2", 0.32, 0.92 + Math.random() * 0.2) : son.bruit(b, b === "porte" ? 0.5 : 0.8));
son.reveille(), son.charge();
document.addEventListener("visibilitychange", () => son.dort(document.hidden));
// --- Each picture ------------------------------------------------------------------------------------
regle(); const pas = new Pas(); let last = performance.now(), impaire = false;
const CENTRES = PLACES.map((l) => { const a = l.map(([x]) => x), b = l.map(([, y]) => y); return [(Math.min(...a) + Math.max(...a)) / 2, Math.max(...b) + 0.4] as const; }), avant: string[] = [];
const tour = (now: number) => {
  requestAnimationFrame(tour); if (cadence.moitie && (impaire = !impaire)) return; const ms = now - last; last = now;
  if (document.hidden) return; if (pret === 1 && cadence.vu(ms)) keep("manoir.finesse", JSON.stringify({ r: cadence.rang, m: cadence.moitie, s: cadence.plafond, le: Date.now() })), regle();
  const dt = pas.lisse(ms); suivi >= 0 && vue.pions[suivi] && suis(suivi, vue.vise.z);
  conte.tic(dt, cadence.leger);
  if (gros.ouvert && gros.boite.classList.contains("bas")) { vue.cam = { ...vue.vise }; return; }
  vue.tic(dt); if (ecran === "jeu") CENTRES.forEach(([x, y], i) => { const [u, v] = vue.ecran(x, y, 0), s = `translate(${(u * 100).toFixed(2)}rem,${(v * 56.25).toFixed(2)}rem) translate(-50%,-50%)`; if (s !== avant[i]) (avant[i] = s), (noms[i].style.transform = s), (noms[i].style.setProperty("--o", vue.cam.z > 1.6 ? "0" : "1")); });
};
const commence = () => {
  if (ouvert) return; requestAnimationFrame(tour), (vue.veutNoir = 0); ouvert = true, table.gens(pont.gens());
  // A page that was reloaded takes up the game where it was.
  if (reprise) { const e = table.etat!; jeu.son(table.muet), conte.place("coin"), va("jeu"), vue.installe(e.ou, e.armes), son.joue("enquete"), ivre(fois(e)), (multiple = fois(e)), peins(table), cases(e), e.fini ? finit(table, e.gagnant) : (jeu.attend(table), void conte.dit("reprise")), table.suite(), table.dis(); }
  etat();
};
void vue.charge(cadence.leger, (p) => ((pret = p), pont.charge(p))).then(() => pont.ouvre({
  commence, recoit: (l, d) => { if (ouvert) table.recoit(l, d); }, gens: () => { portraits = new Map(); if (ouvert) table.gens(pont.gens()), table.etat && peins(table); }, reveille: eveille,
})).catch((e) => pont.rate((e as Error).message));
Object.assign(parent, { manoir: { table, vue, son, conte, gros, get ecran() { return ecran; } } });
