// The telephone at the manor: one hand of cards, one notebook, and what may be done now. It opens inside the page of the evening, and speaks through it. It decides nothing: it asks the wall.
import "./tel.css";
import { keep, kept } from "../fil";
import type { Tete } from "../mots-tetes";
import { carte, double, fig, tete } from "./cartes.ts";
import { el, mets } from "./dom.ts";
import { image } from "./images.ts";
import { GENS, LIEUX, maj, nomCarte, OUTILS } from "./noms.ts";
import { chemins, estSalle, PASSAGE, PORTES, SALLE, xy, type Case } from "./plan.ts";
import { pose } from "./regard.ts";
import { pontDe, type PontTel } from "./pont.ts";
import { LISTES, NOMBRE, type Action, type Carte, type Hyp, type Pour } from "./regles.ts";
import { type Boire, type Demande, deNom, ENSEMBLE, ensemble, mi, type VueTel } from "./table.ts";

type Page = "jouer" | "cartes" | "carnet" | "journal"; const PAGES: [Page, string][] = [["jouer", "Jouer"], ["cartes", "Cartes"], ["carnet", "Carnet"], ["journal", "Journal"]];
const racine = document.getElementById("tel")!, tetiere = el("header"), corps = el("section", { class: "corps" }), bas = el("nav"), mot = el("p", { class: "mot" });
racine.append(tetiere, corps, bas, mot);
let v: VueTel | null = null, page: Page = "jouer", regarde = false, brut = "", cle = "", vueCle = "", lu = "", doigt = false, remis = false, neuf = 0, envoye = 0, buK = -1;
/** What the fingers have chosen and not yet said. */
let qui = -1, quoi = -1, ou = -1, accuse: 0 | 1 | 2 = 0, garde = "", vuCarte = "", prete = "", voitVrai = false;
// --- The evening around ------------------------------------------------------------------------------
const pont = pontDe<PontTel>("pontTel")!;
// Opened by itself, from an old address: the evening knows the way.
if (!pont) location.replace(`./t${location.hash}`);
const [haut, dessous] = pont.bords(); document.documentElement.style.setProperty("--haut", `${haut}px`), document.documentElement.style.setProperty("--bas", `${dessous}px`);
const dis = (d: Demande) => pont.dis(d);
pont.ecoute((d) => {
  if ("regarde" in d) (envoye = 0), (regarde = true), peins();
  else if ("non" in d) (envoye = 0), dit(d.non), peins(true);
  else recois(d.v, JSON.stringify(d.v));
});
// Said again now and then: what the wall answers may be lost.
const bat = () => document.hidden || dis({ a: "la" }); setInterval(bat, 3500), document.addEventListener("visibilitychange", bat);
/** A head of the evening, as it is dressed. */
const figure = (id: Tete, c = 44) => { const t = el("canvas", { class: "figure", style: `width:${c}px;height:${c}px` }); (t.width = t.height = c * 2), pont.tete(t.getContext("2d")!, id, c * 2); return t; };
function recois(x: VueTel, m: string) {
  if (m === brut && regarde === x.regarde) return void (envoye && Date.now() - envoye > 3000 && ((envoye = 0), peins(true)));
  (brut = m), (envoye = 0), (v = x), (regarde = x.regarde);
  if (x.bois && x.bois.k !== buK) { const deja = kept("manoir.bu") === String(x.bois.k); (buK = x.bois.k), keep("manoir.bu", String(x.bois.k)), deja || boisson(x.bois.n, x.bois.pourquoi, x.boire); } if (!x.bois) buK = -1;
  // Never under a finger: a page redrawn there loses its place, and the touch.
  doigt ? ((remis = true), setTimeout(leve, 4000)) : peins();
}
const leve = () => { (doigt = false), remis && ((remis = false), setTimeout(() => (doigt ? (remis = true) : peins()), 60)); };
racine.addEventListener("touchstart", () => (doigt = true), { passive: true }), racine.addEventListener("touchend", (e) => e.touches.length || leve(), { passive: true }), racine.addEventListener("touchcancel", leve, { passive: true });
let hMot = 0; function dit(t: string) { clearTimeout(hMot), (mot.textContent = t), mot.classList.add("la"), (hMot = window.setTimeout(() => mot.classList.remove("la"), 2600)); }
/** One thing at a time, and never the finger that was meant for the screen before. */
const agis = (x: Action) => () => { if (envoye || Date.now() - neuf < 260) return; (envoye = Date.now()), dis({ a: "jeu", x }), racine.classList.add("part"), setTimeout(() => envoye && Date.now() - envoye >= 3000 && ((envoye = 0), racine.classList.remove("part")), 3100); };
const bouton = (t: string, f: () => void, cl = "", non = false) => el("button", { class: `b ${cl}`, onclick: f, disabled: non }, t);
const nomSiege = (q: number) => v!.gens[q].nom || GENS[v!.gens[q].s].court, /** Two people on one character. */ deux = (q: number) => v!.gens[q].tetes.length > 1, unite = (n: number, m: Boire = v!.boire) => `${n} ${m === "nuage" ? "taffe" : "gorgée"}${n > 1 ? "s" : ""}`;
// --- Everything is redrawn when something changed; where one was looking stays put -------------------
function peins(force = false) {
  const p = v?.p, k = !v ? "entre" : v.e === "salon" ? "salon" : v.e === "plein" ? "plein" : `${page}|${regarde}|${p!.tour}|${p!.phase}|${p!.doit}|${p!.fini}|${v.don}`, etat = k !== cle, /** What is being read stays where it is, whoever plays. */ kv = p && page !== "jouer" ? `${page}|` : k, change = kv !== vueCle; vueCle = kv;
  if (etat) { (cle = k), (neuf = Date.now()), p && (p.phase === "piece" || (accuse && !p.fini) || ((qui = -1), (quoi = -1))), (garde = ""); if (p?.montree !== prete) (prete = p?.montree ?? ""), (vuCarte = ""); if (!p || p.fini || p.q !== p.moi) accuse = 0; }
  racine.classList.remove("part"), (document.body.dataset.e = k.split("|")[0]); const y = change ? 0 : corps.scrollTop, plan = corps.querySelector(".plan"), px = plan && !change ? [plan.scrollLeft, plan.scrollTop] : null;
  tetes(); const e = v?.e ?? "entre"; bas.hidden = e !== "jeu"; mets(bas, ...(e === "jeu" ? PAGES.map(([n, t]) => el("button", { class: page === n ? "ici" : n === "jouer" && aMoi() ? "appel" : "", onclick: () => ((page = n), peins(true), (corps.scrollTop = 0)) }, el("i", { class: `ic ${n}` }), t)) : []));
  if (p && page !== "jouer") { const x = JSON.stringify([page, p.main, p.vues, p.notes, p.histo, p.fautes, p.h, p.phase === "refute", v!.gens.map((g) => g.nom)]); if (x === lu && !force && !change) return; lu = x; }
  const c = !v ? [el("div", { class: "seuil" }, el("h2", null, "On allume les bougies…"))] : e === "salon" ? salon() : e === "plein" ? plein() : page === "cartes" ? cartes(p!) : page === "carnet" ? carnet(p!) : page === "journal" ? journal(p!) : jouer(p!);
  corps.className = `corps ${change ? "vient" : ""} c-${k.split("|")[0]}`; mets(corps, ...([] as (Node | string | null | false | undefined)[]).concat(c)), change && void corps.offsetWidth; if (corps.scrollTop !== y) corps.scrollTop = y; const q = corps.querySelector(".plan"); if (q) px ? ((q.scrollLeft = px[0]), (q.scrollTop = px[1])) : centre(q);
}
const aMoi = () => { const p = v?.p; return !!p && !regarde && (p.doit || p.peut.length > 0 || v!.don > 0); };
function tetes() { const p = v?.p; tetiere.hidden = !v; if (!v) return; const s = p ? p.s : (-1), t = p ? GENS[p.s].court : "Corbelune"; mets(tetiere, s >= 0 && tete(s), el("b", { style: s >= 0 ? `--ton:${GENS[s].ton}` : "" }, t), p && v.boire !== "rien" && v.gens[p.moi].bu > 0 && el("em", null, unite(v.gens[p.moi].bu)), el("button", { class: `son ${v.muet ? "muet" : ""}`, "aria-label": v.muet ? "Remettre le son" : "Couper le son", onclick: () => dis({ a: "son" }) })); }
// --- Coming in ---------------------------------------------------------------------------------------
/** It has begun without them: there is a chair wherever somebody plays alone, or where the house does. */
const plein = () => { const l = v!.gens.map((g, q) => ({ g, q })).filter(({ g }) => g.tetes.length < ENSEMBLE); return [el("div", { class: "seuil" }, el("h2", null, l.length ? "Avec qui ?" : "Complet"), el("p", null, l.length ? "La partie a commencé. On vous fait une place." : "Regardez l’écran. La prochaine sera la vôtre.")), ...l.map(({ g, q }) => el("button", { class: "qui", onclick: () => dis({ a: "avec", q }) }, tete(g.s), el("b", null, GENS[g.s].court), el("small", null, g.nom || "la maison")))]; };
function salon() {
  const x = v!, moi = x.gens[x.toi]; if (!moi) return []; const seul = x.gens.length > 6;
  const seg = <T>(l: [T, string][], la: T, f: (x: T) => void) => el("div", { class: "seg" }, ...l.map(([k, t]) => el("button", { class: k === la ? "ici" : "", onclick: () => f(k) }, t))), chef = x.gens.find((g) => g.hote), n = new Set(x.gens.filter((g) => g.s >= 0).map((g) => g.s)).size, vides = x.places - Math.max(n, Math.min(6, x.gens.length));
  return [el("h2", { class: "titre" }, "Qui êtes-vous, ce soir ?"), el("div", { class: "six" }, ...GENS.map((g, s) => { const l = x.gens.filter((y) => y.s === s), mien = moi.s === s, autres = l.filter((y) => y !== moi); return el("button", { class: `${mien ? "mien" : l.length >= ENSEMBLE ? "pris" : ""}`, disabled: !mien && l.length >= ENSEMBLE, onclick: () => dis({ a: "perso", s: mien ? -1 : s }), style: `--ton:${g.ton}` }, tete(s), l.length > 0 && el("em", null, ...l.map((y) => figure(y.tetes[0], 38))), el("b", null, g.court), el("span", null, autres.length ? `${mien ? "" : "Avec "}${mien ? ensemble(autres.map((y) => y.nom)) : mi(ensemble(autres.map((y) => y.nom)))}` : g.metier)); })),
    moi.s >= 0 ? el("p", { class: "dit" }, GENS[moi.s].dit) : el("p", { class: "note" }, seul ? "Deux par personnage : mêmes cartes, même carnet." : "Un personnage chacun. Ou le même à deux : vous jouez ensemble."),
    ...(x.hote ? [el("p", { class: "note" }, vides > 0 ? `Combien de personnages ? La maison en joue ${vides}.` : "Combien de personnages ?"), seg([3, 4, 5, 6].map((k) => [k, String(k)] as [number, string]), x.places, (k) => dis({ a: "places", n: k })), vides > 0 && seg([[0, "Maison distraite"], [1, "Maison attentive"]], x.flair, (k) => dis({ a: "flair", k })), x.manque || !n ? el("p", { class: "note grand" }, x.manque || "Choisissez votre personnage.") : bouton("Commencer", () => dis({ a: "commence" }), "or colle"), bouton("Retour à la soirée", () => dis({ a: "soiree" }), "fin")]
      : [el("p", { class: "note grand" }, moi.s < 0 ? "Choisissez votre personnage." : x.manque || `${chef?.nom ?? "L’hôte"} lance la partie.`)])];
}
// --- Playing -----------------------------------------------------------------------------------------
const lieuDe = (c: Case) => (estSalle(c) ? LIEUX[c - SALLE] : null);
function jouer(p: Pour) {
  const x = v!; if (p.fini) return finie(p); if (x.don && !regarde) return donner(x.don);
  if (accuse) return accuser(p);
  if (regarde) return [el("div", { class: "seuil" }, el("div", { class: "oeil" }), el("h2", null, "Regardez l’écran"), x.hote && !p.histo.length && p.tour <= 1 && p.phase === "des" && bouton("Passer", () => dis({ a: "passe" }), "fin")), mini(p)];
  if (p.doit) return montrer(p);
  if (p.montree) return regarder(p);
  if (!p.peut.length) return attends(p);
  const la = lieuDe(p.ou[p.s]), peut = (a: Action["a"]) => p.peut.indexOf(a) >= 0, acc = peut("accuse") && bouton("Accuser", () => ((accuse = 1), (qui = quoi = ou = -1), peins(true)), "autre");
  if (p.phase === "des") return [el("div", { class: "seuil" }, el("small", null, "À vous"), el("h2", null, la ? maj(la.nom) : "Dans le couloir")), peut("des") && el("button", { class: "lancer", onclick: agis({ a: "des" }) }, el("i"), el("i"), el("b", null, "Lancer les dés")), peut("reste") && bouton("Rester ici et faire une hypothèse", agis({ a: "reste" })), peut("passage") && bouton(`Passage secret : ${LIEUX[PASSAGE[p.ou[p.s] - SALLE]].court.toLowerCase()}`, agis({ a: "passage" })), peut("fin") && bouton("Tout est bouché, passer", agis({ a: "fin" })), acc];
  if (p.phase === "marche") return marcher(p);
  if (p.phase === "piece") { const h = qui >= 0 && quoi >= 0, r = p.ou[p.s] - SALLE; return [el("div", { class: "piece", style: `background-image:url(${image(`lieu-${r}`)})` }, el("h2", null, maj(LIEUX[r].nom))), choix("s", p, qui, (n) => (qui = n)), choix("a", p, quoi, (n) => (quoi = n)), bouton(h ? `${maj(GENS[qui].court)}, ${OUTILS[quoi].court.toLowerCase()} : je propose` : "Qui, et avec quoi ?", h ? agis({ a: "suppose", s: qui, w: quoi }) : () => 0, "or colle", !h), acc]; }
  return [el("div", { class: "seuil" }, el("h2", null, "Encore un mot ?")), bouton("Finir mon tour", agis({ a: "fin" }), "or"), acc];
}
/** What one already knows of a card, from one's own hand and one's own eyes. */
const connu = (p: Pour, c: Carte) => (p.main.indexOf(c) >= 0 ? "moi" : p.vues.some((x) => x.c === c) ? "vue" : p.notes[c] === 1 ? "non" : p.notes[c] === 3 ? "oui" : p.notes[c] === 2 ? "doute" : "");
const choix = (l: "s" | "p" | "a", p: Pour, la: number, f: (n: number) => void) => el("div", { class: `choix ${l}` }, ...Array.from({ length: NOMBRE[l] }, (_, n) => { const c = l + n; return el("button", { class: `${la === n ? "ici" : ""} k-${connu(p, c)}`, onclick: () => (f(n), peins(true)) }, el("i", { style: fig(c) + (l === "s" ? `;--ton:${GENS[n].ton}` : "") }), el("b", null, nomCarte(c).court)); }));
function attends(p: Pour) {
  const q = p.phase === "refute" ? p.cherche : p.q, n = nomSiege(q), a = v!.attend; return [el("div", { class: "seuil" }, tete(p.table[q].s, "grande"), v!.gens[q].tetes.length > 0 && el("em", { class: "eux" }, ...v!.gens[q].tetes.map((t) => figure(t, 40))), el("h2", null, a ? `On attend ${mi(a.nom)}` : p.phase === "refute" ? `${n} ${deux(q) ? "regardent leurs" : "regarde ses"} cartes` : `Au tour ${deNom(n)}`), p.elimine && el("p", null, "Vous ne pouvez plus gagner, mais vos cartes comptent encore."), p.elimine && secretDe(p)), mini(p)];
}
const mini = (p: Pour) => p.histo.length > 0 && el("div", { class: "mini" }, ligne(p, p.histo[p.histo.length - 1]));
const secretDe = (p: Pour) => p.vrai && (voitVrai ? el("div", { class: "main petite" }, ...p.vrai.map((n, i) => carte(LISTES[i] + n))) : bouton("Revoir l’enveloppe", () => ((voitVrai = true), peins(true), setTimeout(() => ((voitVrai = false), peins(true)), 6000)), "fin"));
function montrer(p: Pour) {
  const h = p.h!, n = nomSiege(p.q); return [el("div", { class: "seuil" }, el("small", null, `${n} pense à`), el("h2", null, `${GENS[h[0]].court}, ${LIEUX[h[1]].court.toLowerCase()}, ${OUTILS[h[2]].court.toLowerCase()}`), el("p", null, p.choix.length > 1 ? `Une seule carte, et ${n} sera la seule personne à la voir.` : `Vous devez la montrer. Seulement à ${n}.`)),
    el("div", { class: "main" }, ...p.choix.map((c) => { const k = carte(c, garde === c || p.choix.length === 1 ? "ici" : ""); k.addEventListener("click", () => ((garde = c), peins(true))); return k; })), bouton("Montrer cette carte", garde || p.choix.length === 1 ? agis({ a: "montre", c: garde || p.choix[0] }) : () => dit("Choisissez une carte"), "or colle", !garde && p.choix.length > 1)];
}
function regarder(p: Pour) {
  const c = p.montree!, d = double(c), l = p.histo[p.histo.length - 1]; if (vuCarte === c) d.classList.add("vu"); d.addEventListener("click", () => { if (vuCarte === c) return; (vuCarte = c), d.classList.add("vu"), setTimeout(() => peins(true), 750); });
  return [el("div", { class: "seuil" }, el("small", null, l && l.r >= 0 ? `${nomSiege(l.r)} vous ${deux(l.r) ? "montrent" : "montre"}` : "On vous montre"), el("div", { class: "seule" }, d), el("p", null, vuCarte ? "Personne d’autre ne l’a vue." : "Touchez-la, à l’abri des regards.")), vuCarte && bouton("C’est noté", agis({ a: "vu" }), "or")];
}
function marcher(p: Pour) {
  const pieces = p.cases.filter(estSalle), n = p.des![0] + p.des![1], PX = 30, W = Math.round(PX * 45 * Math.SQRT1_2 * 1.4142), H = Math.round((W * 9) / 16), at = (c: Case) => { const [x, y] = xy(c), [u, w] = pose(x + 0.5, y + 0.5); return `left:${(u * W).toFixed(1)}px;top:${(w * H).toFixed(1)}px`; };
  // Which way in, and how far it still is: a wall is not a door.
  const tout = chemins(p.ou[p.s], 90, new Set(p.ou.filter((c, s) => s !== p.s && !estSalle(c)))), loin = LIEUX.map((_, i) => SALLE + i).filter((c) => pieces.indexOf(c) < 0).map((c) => ({ c, m: c === p.ou[p.s] ? -1 : tout.has(c) ? tout.get(c)!.length - 1 - n : 99 })).sort((a, b) => a.m - b.m);
  const plan = el("div", { class: "plan" }, el("div", { style: `width:${W}px;height:${H}px;background-image:url(${image("carte")})` }, ...PORTES.map((d) => { const [x, y] = d.dehors, [i, j] = d.dedans, [u, w] = pose((x + i) / 2 + 0.5, (y + j) / 2 + 0.5), [a, b] = pose(x + 0.5, y + 0.5), [e, f] = pose(i + 0.5, j + 0.5), c = SALLE + d.p; return el("button", { class: `entree ${pieces.indexOf(c) >= 0 ? "ouverte" : ""}`, "aria-label": LIEUX[d.p].court, style: `left:${(u * W).toFixed(1)}px;top:${(w * H).toFixed(1)}px;--a:${Math.atan2((f - b) * H, (e - a) * W).toFixed(2)}rad`, onclick: () => { if (pieces.indexOf(c) >= 0) return agis({ a: "va", c })(); const l = loin.find((q) => q.c === c); l && dit(`${LIEUX[d.p].court} : ${reste(l.m)}`); } }, el("i")); }), ...p.cases.filter((c) => !estSalle(c)).map((c) => el("button", { class: `case ${garde === String(c) ? "ici" : ""}`, style: at(c), "aria-label": "Aller ici", onclick: () => ((garde = String(c)), peins(true)) })), ...p.table.map(({ s }) => !estSalle(p.ou[s]) && el("i", { class: `pion ${s === p.s ? "moi" : ""}`, style: `${at(p.ou[s])};--ton:${GENS[s].ton}` }))));
  const couloir = p.cases.length > pieces.length;
  return [el("h2", { class: "titre" }, `${n} pas`), pieces.length > 0 && el("div", { class: "pieces" }, ...pieces.map((c) => el("button", { onclick: agis({ a: "va", c }), style: `background-image:url(${image(`lieu-${c - SALLE}`)})` }, el("b", null, LIEUX[c - SALLE].court)))), couloir && el("p", { class: "note" }, pieces.length ? "Ou s’arrêter dans le couloir :" : "Aucune porte à portée. Où s’arrêter ?"), couloir && plan, couloir && garde && bouton("Aller là", agis({ a: "va", c: +garde }), "or colle"), p.peut.indexOf("fin") >= 0 && bouton("Tout est bouché, passer", agis({ a: "fin" }), "or"), loin.length > 0 && el("div", { class: "loin" }, ...loin.map(({ c, m }) => el("span", null, el("b", null, LIEUX[c - SALLE].court), el("em", null, reste(m)))))];
}
/** Why not this room. */
const reste = (m: number) => (m < 0 ? "vous en sortez" : m > 80 ? "porte bouchée" : `encore ${m} pas`);
function centre(q: Element) { const m = q.querySelector(".pion.moi, .case") as HTMLElement | null; const p = v?.p; if (m && p && !estSalle(p.ou[p.s])) (q.scrollLeft = m.offsetLeft - q.clientWidth / 2), (q.scrollTop = m.offsetTop - q.clientHeight / 2); else { const l = [...q.querySelectorAll(".case")] as HTMLElement[], x = l.reduce((a, e) => a + e.offsetLeft, 0) / (l.length || 1), y = l.reduce((a, e) => a + e.offsetTop, 0) / (l.length || 1); (q.scrollLeft = x - q.clientWidth / 2), (q.scrollTop = y - q.clientHeight / 2); } }
function accuser(p: Pour) {
  const h: Hyp = [qui, ou, quoi], tout = qui >= 0 && ou >= 0 && quoi >= 0, revient = bouton("Revenir", () => ((accuse = accuse === 2 ? 1 : 0), peins(true)), "fin");
  if (accuse === 2 && tout) return [el("div", { class: "seuil" }, el("h2", null, "C’est votre dernier mot ?"), el("div", { class: "main petite" }, ...h.map((n, i) => carte(LISTES[i] + n))), el("p", null, "Si c’est faux, vous ne pourrez plus gagner.")), bouton("J’accuse", () => (agis({ a: "accuse", h })()), "sang"), revient];
  return [el("div", { class: "seuil" }, el("h2", null, "J’accuse")), choix("s", p, qui, (n) => (qui = n)), choix("p", p, ou, (n) => (ou = n)), choix("a", p, quoi, (n) => (quoi = n)), bouton(tout ? "Continuer" : "Qui, où, avec quoi ?", () => ((accuse = 2), peins(true), (corps.scrollTop = 0)), "sang colle", !tout), revient];
}
const donner = (n: number) => [el("div", { class: "seuil" }, el("small", null, "Un double"), el("h2", null, `${unite(n)} à donner`)), ...v!.gens.map((g, q) => !g.maison && q !== v!.p!.moi && el("button", { class: "qui", onclick: () => dis({ a: "donne", q }) }, tete(g.s), el("b", null, g.nom))), v!.gens.filter((g) => !g.maison).length < 2 && bouton("Personne à qui les donner", () => dis({ a: "donne", q: v!.gens.findIndex((g) => g.maison) }), "or")];
function finie(p: Pour) {
  const g = p.gagnant; return [el("div", { class: "seuil" }, g >= 0 && tete(p.table[g].s, "grande"), el("h2", null, g === p.moi ? "Affaire résolue" : g >= 0 ? `${nomSiege(g)} ${deux(g) ? "ont" : "a"} trouvé` : "Personne n’a trouvé"), p.vrai && !regarde && el("div", { class: "main petite" }, ...p.vrai.map((n, i) => carte(LISTES[i] + n)))), ...(regarde ? [] : v!.hote ? [bouton("Rejouer", () => dis({ a: "rejoue" }), "or"), bouton("Changer la table", () => dis({ a: "salon" })), bouton("Retour à la soirée", () => dis({ a: "soiree" }), "fin")] : [el("p", { class: "note grand" }, `${v!.gens.find((x) => x.hote)?.nom ?? ""} choisit la suite.`)])];
}
// --- The hand, the notebook, what was said -----------------------------------------------------------
const cartes = (p: Pour) => [el("h2", { class: "titre" }, "Vos cartes"), el("div", { class: "main" }, ...p.main.map((c) => carte(c))), p.vues.length > 0 && el("h2", { class: "titre" }, "On vous a montré"), p.vues.length > 0 && el("div", { class: "main petite" }, ...p.vues.filter((x, i, l) => l.findIndex((y) => y.c === x.c) === i).map((x) => el("div", null, carte(x.c), el("small", null, nomSiege(x.de)))))];
function carnet(p: Pour) {
  return LISTES.flatMap((l) => {
    const rangs = Array.from({ length: NOMBRE[l] }, (_, n) => l + n), reste = rangs.filter((c) => { const k = connu(p, c); return k !== "moi" && k !== "vue" && k !== "non"; }).length;
    return [el("h3", null, { s: "Suspects", p: "Lieux", a: "Armes" }[l], el("small", null, reste === 1 ? "plus qu’un" : `${reste} possibles`)), el("div", { class: "lignes" }, ...rangs.map((c) => { const k = connu(p, c), sur = k === "moi" || k === "vue", de = p.vues.find((x) => x.c === c); return el("button", { class: `k-${k}`, disabled: sur, onclick: () => { const n = ((p.notes[c] ?? 0) + 1) % 4; n ? (p.notes[c] = n) : delete p.notes[c]; dis({ a: "note", c, v: n }), peins(true); } }, el("i", { style: fig(c) + (l === "s" ? `;--ton:${GENS[+c[1]].ton}` : "") }), el("b", null, nomCarte(c).court), el("span", null, k === "moi" ? "à vous" : de ? nomSiege(de.de) : ""), el("u"))}))];
  }).concat(el("p", { class: "note" }, "Touchez une ligne : non, peut-être, oui."));
}
const ligne = (p: Pour, l: Pour["histo"][number]) => { const vue = l.q === p.moi ? p.vues.find((x) => x.tour === l.tour && x.de === l.r) : null; return el("div", { class: "ligne" }, tete(p.table[l.q].s), el("div", null, el("b", null, `${GENS[l.h[0]].court}, ${LIEUX[l.h[1]].court.toLowerCase()}, ${OUTILS[l.h[2]].court.toLowerCase()}`), l.passes.length > 0 && el("span", null, `Rien chez ${l.passes.map((q) => mi(nomSiege(q))).join(", ")}`), el("span", { class: "r" }, l.r < 0 ? (p.h && l === p.histo[p.histo.length - 1] && p.phase === "refute" ? "…" : "Personne n’a répondu") : vue ? `${nomSiege(l.r)} vous ${deux(l.r) ? "ont" : "a"} montré : ${nomCarte(vue.c).court.toLowerCase()}` : `${nomSiege(l.r)} ${deux(l.r) ? "ont" : "a"} montré une carte`))); };
const journal = (p: Pour) => [el("h2", { class: "titre" }, "Ce qui s’est dit"), ...(p.histo.length || p.fautes.length ? [] : [el("p", { class: "note" }, "Rien encore.")]), ...p.fautes.map((f) => el("div", { class: "ligne faute" }, tete(p.table[f.q].s), el("div", null, el("b", null, `${GENS[f.h[0]].court}, ${LIEUX[f.h[1]].court.toLowerCase()}, ${OUTILS[f.h[2]].court.toLowerCase()}`), el("span", null, `Fausse accusation ${deNom(nomSiege(f.q))}`)))), ...[...p.histo].reverse().map((l) => ligne(p, l))];
/** To be drunk, or smoked: it stays until a finger says it is done. */
function boisson(n: number, pourquoi: string, m: Boire) { racine.querySelector(".bois")?.remove(); const b = el("button", { class: "bois", onclick: () => b.remove() }, el("strong", null, String(n)), el("b", null, unite(n, m).replace(/^\d+ /, "")), el("p", null, maj(pourquoi)), el("span", null, "C’est fait")); racine.append(b); }
peins(true), bat();
Object.assign(parent, { manoir: { get v() { return v; }, get regarde() { return regarde; }, dis } });
