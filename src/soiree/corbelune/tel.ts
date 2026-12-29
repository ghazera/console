// The telephone at the manor: one hand of cards, one notebook, and what may be done now. It decides nothing: it asks the wall.
import "./tel.css";
import { Fil, keep, kept, secret } from "../fil";
import { carte, double, fig, tete } from "./cartes.ts";
import { el, mets } from "./dom.ts";
import { image } from "./images.ts";
import { GENS, LIEUX, maj, nomCarte, OUTILS } from "./noms.ts";
import { estSalle, PASSAGE, SALLE, xy, type Case } from "./plan.ts";
import { pose } from "./regard.ts";
import { LISTES, NOMBRE, type Action, type Carte, type Hyp, type Pour } from "./regles.ts";
import type { Boire, Demande, Dit, VueTel } from "./table.ts";

type Page = "jouer" | "cartes" | "carnet" | "journal"; const PAGES: [Page, string][] = [["jouer", "Jouer"], ["cartes", "Cartes"], ["carnet", "Carnet"], ["journal", "Journal"]];
const racine = document.getElementById("tel")!, tetiere = el("header"), corps = el("section", { class: "corps" }), bas = el("nav"), voile = el("div", { class: "voile" }), mot = el("p", { class: "mot" });
racine.append(tetiere, corps, bas, voile, mot);
let v: VueTel | null = null, page: Page = "jouer", regarde = false, brut = "", cle = "", neuf = 0, envoye = 0, relie = false, code = 0, entendu = 0, buK = -1;
/** What the fingers have chosen and not yet said. */
let qui = -1, quoi = -1, ou = -1, accuse: 0 | 1 | 2 = 0, garde = "", vuCarte = "", prete = "", voitVrai = false, note = "";
// --- The thread --------------------------------------------------------------------------------------
let salle = location.hash.slice(1).match(/^[A-Za-z0-9]{8,40}/)?.[0] ?? "", jeton = "", fil: Fil | null = null;
const jetonDe = (s: string) => kept(`soiree.jeton.${s}`, () => secret(24)) ?? secret(24), dis = (d: Demande) => fil?.say(JSON.stringify(d));
function relieA(s: string, lettres = "") {
  fil?.end(), (code = 0), (jeton = s ? jetonDe(s) : jeton || secret(24));
  if (s) (salle = s), keep("soiree.ma-salle", s), history.replaceState(null, "", `#${s}`);
  fil = new Fil(s ? `salle=${s}&jeton=${jeton}` : `code=${lettres}&jeton=${jeton}`, (m) => {
    if (m === "!+") return dis({ a: "moi", qui: jeton.slice(0, 12) }); if (m === "!-") return (relie = false), peins(true);
    let d: (Dit & { salle?: string; va?: string }) | null = null; try { d = JSON.parse(m); } catch { return; } entendu = Date.now(), relie || ((relie = true), voileDe());
    if (!d) return;
    // Let in with four letters: from now on it knows the way, and comes back with the same chair.
    if (d.salle) { if (!salle) { const deja = kept(`soiree.jeton.${d.salle}`); if (deja && deja !== jeton) return relieA(d.salle); keep(`soiree.jeton.${d.salle}`, jeton), (salle = d.salle), keep("soiree.ma-salle", salle), history.replaceState(null, "", `#${salle}`); } return; }
    if (d.va === "soiree") return location.assign(`./t#${salle}`);
    if ("regarde" in d) (envoye = 0), (regarde = true), peins();
    else if ("non" in d) (envoye = 0), dit(d.non), peins(true);
    // What the evening shows is not for here.
    else if ("v" in d && typeof d.v?.e === "string") recois(d.v, m);
  }, (on, c) => { if (!on) (relie = false), (code = c), (c === 4404 || c === 4403) && fil?.end(); peins(true); });
}
setInterval(() => { if (document.hidden || !relie) return; if (entendu && Date.now() - entendu > 9000) return fil?.relance(); dis({ a: "la" }); }, 3500);
document.addEventListener("visibilitychange", () => { if (document.hidden) return; const t = Date.now(); dis({ a: "la" }), setTimeout(() => !document.hidden && fil?.open && entendu < t && fil.relance(), 2500); });
function recois(x: VueTel, m: string) {
  if (m === brut && regarde === x.regarde) return void (envoye && Date.now() - envoye > 3000 && ((envoye = 0), peins(true)));
  (brut = m), (envoye = 0), (v = x), (regarde = x.regarde);
  if (x.bois && x.bois.k !== buK) { const deja = kept("manoir.bu") === `${salle}${x.bois.k}`; (buK = x.bois.k), keep("manoir.bu", `${salle}${x.bois.k}`), deja || boisson(x.bois.n, x.bois.pourquoi, x.boire); } if (!x.bois) buK = -1;
  peins();
}
let hMot = 0; function dit(t: string) { clearTimeout(hMot), (mot.textContent = t), mot.classList.add("la"), (hMot = window.setTimeout(() => mot.classList.remove("la"), 2600)); }
/** One thing at a time, and never the finger that was meant for the screen before. */
const agis = (x: Action) => () => { if (envoye || Date.now() - neuf < 260) return; (envoye = Date.now()), dis({ a: "jeu", x }), racine.classList.add("part"), setTimeout(() => envoye && Date.now() - envoye >= 3000 && ((envoye = 0), racine.classList.remove("part")), 3100); };
const bouton = (t: string, f: () => void, cl = "", non = false) => el("button", { class: `b ${cl}`, onclick: f, disabled: non }, t);
const nomSiege = (q: number) => v!.gens[q].nom || GENS[v!.gens[q].s].court, unite = (n: number, m: Boire = v!.boire) => `${n} ${m === "nuage" ? "taffe" : "gorgée"}${n > 1 ? "s" : ""}`;
// --- Everything is redrawn when something changed; where one was looking stays put -------------------
function peins(force = false) {
  const p = v?.p, k = !v || (!salle && !relie) || code === 4404 ? "entre" : v.e === "salon" ? "salon" : v.e === "plein" ? "plein" : `${page}|${regarde}|${p!.tour}|${p!.phase}|${p!.doit}|${p!.fini}|${v.don}`, change = k !== cle;
  if (change) { (cle = k), (neuf = Date.now()), p && (p.phase === "piece" || (accuse && !p.fini) || ((qui = -1), (quoi = -1))), (garde = ""); if (p?.montree !== prete) (prete = p?.montree ?? ""), (vuCarte = ""); if (!p || p.fini || p.q !== p.moi) accuse = 0; }
  if (!force && !change && document.activeElement instanceof HTMLInputElement && corps.contains(document.activeElement)) return tetes();
  racine.classList.remove("part"), (document.body.dataset.e = k.split("|")[0]); const y = change ? 0 : corps.scrollTop, plan = corps.querySelector(".plan"), px = plan && !change ? [plan.scrollLeft, plan.scrollTop] : null;
  tetes(); const e = v?.e ?? "entre"; bas.hidden = e !== "jeu"; mets(bas, ...(e === "jeu" ? PAGES.map(([n, t]) => el("button", { class: page === n ? "ici" : n === "jouer" && aMoi() ? "appel" : "", onclick: () => ((page = n), peins(true), (corps.scrollTop = 0)) }, el("i", { class: `ic ${n}` }), t)) : []));
  const c = k === "entre" ? entre() : e === "salon" ? salon() : e === "plein" ? plein() : page === "cartes" ? cartes(p!) : page === "carnet" ? carnet(p!) : page === "journal" ? journal(p!) : jouer(p!);
  corps.className = `corps ${change ? "vient" : ""} c-${k.split("|")[0]}`; mets(corps, ...([] as (Node | string | null | false | undefined)[]).concat(c)), change && void corps.offsetWidth; corps.scrollTop = y; const q = corps.querySelector(".plan"); if (q) px ? ((q.scrollLeft = px[0]), (q.scrollTop = px[1])) : centre(q); voileDe();
}
const aMoi = () => { const p = v?.p; return !!p && !regarde && (p.doit || p.peut.length > 0 || v!.don > 0); };
function tetes() { const p = v?.p; tetiere.hidden = !v || v.e === "plein"; if (!v || tetiere.hidden) return; const s = p ? p.s : (v.gens[v.toi]?.s ?? -1), t = p ? `${p.s >= 0 ? GENS[p.s].court : ""}` : "Le manoir de Corbelune"; mets(tetiere, s >= 0 && tete(s), el("b", { style: s >= 0 ? `--ton:${GENS[s].ton}` : "" }, t), p && v.boire !== "rien" && v.gens[p.moi].bu > 0 && el("em", null, unite(v.gens[p.moi].bu)), el("button", { class: `son ${v.muet ? "muet" : ""}`, "aria-label": v.muet ? "Remettre le son" : "Couper le son", onclick: () => dis({ a: "son" }) })); }
function voileDe() { const t = relie || !fil || code === 4404 || code === 4403 ? "" : code === 4409 ? "Ouvert dans une autre fenêtre" : code === 4429 ? "La table est pleine" : fil.open ? "L’écran ne répond pas encore…" : "Connexion…"; voile.textContent = t; voile.classList.toggle("la", !!t); }
// --- Coming in ---------------------------------------------------------------------------------------
function entre() {
  const i = el("input", { class: "lettres", maxlength: "4", autocapitalize: "characters", autocomplete: "off", spellcheck: "false", placeholder: "ABCD", "aria-label": "Code de la partie" }) as HTMLInputElement, va = () => { const c = i.value.toUpperCase().replace(/[^A-Z]/g, ""); if (c.length !== 4) return dit("Quatre lettres"); (salle = ""), (v = null), i.blur(), relieA("", c), voileDe(); };
  i.addEventListener("input", () => { i.value = i.value.toUpperCase().replace(/[^A-Z]/g, ""); if (i.value.length === 4) va(); });
  const avant = kept("soiree.ma-salle");
  return [el("div", { class: "seuil" }, el("small", null, "Le manoir de"), el("h1", null, "Corbelune"), el("p", null, code === 4404 ? "Aucune partie avec ce code." : code === 4403 ? "Cette partie n’existe plus." : "Le code est affiché sur le grand écran."), i, bouton("Rejoindre", va, "or"), avant && !fil && bouton("Revenir à la dernière table", () => relieA(avant), "fin"))];
}
const plein = () => [el("div", { class: "seuil" }, el("h1", null, "Complet"), el("p", null, "La partie a commencé sans vous, ou les six places sont prises."), bouton("Réessayer", () => dis({ a: "moi", qui: jeton.slice(0, 12) }), "or"))];
function salon() {
  const x = v!, moi = x.gens[x.toi]; if (!moi) return []; const pris = (s: number) => x.gens.findIndex((g) => g.s === s), i = el("input", { maxlength: "12", autocomplete: "off", spellcheck: "false", placeholder: "Pseudonyme", value: moi.nom || kept("manoir.nom") || "", "aria-label": "Pseudonyme" }) as HTMLInputElement;
  const nomme = () => { const n = i.value.trim(); n && n !== moi.nom && (keep("manoir.nom", n), dis({ a: "nom", nom: n })); }; i.addEventListener("change", nomme), i.addEventListener("keydown", (e) => e.key === "Enter" && i.blur()); if (!moi.nom && i.value && !note) (note = "1"), setTimeout(nomme, 50);
  const seg = <T>(l: [T, string][], la: T, f: (x: T) => void) => el("div", { class: "seg" }, ...l.map(([k, t]) => el("button", { class: k === la ? "ici" : "", onclick: () => f(k) }, t))), chef = x.gens.find((g) => g.hote);
  return [i, el("div", { class: "six" }, ...GENS.map((g, s) => { const q = pris(s), mien = q === x.toi; return el("button", { class: `${mien ? "mien" : q >= 0 ? "pris" : ""}`, disabled: q >= 0 && !mien, onclick: () => (nomme(), dis({ a: "perso", s: mien ? -1 : s })), style: `--ton:${g.ton}` }, tete(s), el("b", null, g.court), el("span", null, q >= 0 && !mien ? x.gens[q].nom || "Pris" : g.metier)); })),
    moi.s >= 0 && el("p", { class: "dit" }, GENS[moi.s].dit),
    ...(x.hote ? [el("h3", null, "À table"), seg([3, 4, 5, 6].map((n) => [n, String(n)] as [number, string]), x.places, (n) => dis({ a: "places", n })), el("p", { class: "note" }, x.places > x.gens.length ? `La maison joue ${x.places - x.gens.length === 1 ? "la chaise vide" : `les ${x.places - x.gens.length} chaises vides`}.` : "Toutes les chaises sont prises."), x.places > x.gens.length && seg([[0, "Maison distraite"], [1, "Maison attentive"]], x.flair, (k) => dis({ a: "flair", k })),
      el("h3", null, "On consomme"), seg<Boire>([["verre", "Gorgées"], ["nuage", "Taffes"], ["rien", "Rien"]], x.boire, (m) => dis({ a: "boire", m })), bouton("Commencer", () => (nomme(), setTimeout(() => dis({ a: "commence" }), 60)), "or", !!x.manque), x.manque && el("p", { class: "note" }, x.manque), x.soiree && bouton("Retour à la soirée", () => dis({ a: "soiree" }), "fin")]
      : [el("p", { class: "note grand" }, moi.nom && moi.s >= 0 ? `${chef?.nom || "La première personne arrivée"} lance la partie.` : moi.nom ? "Choisissez votre personnage." : "Donnez un nom.")])];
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
  const q = p.phase === "refute" ? p.cherche : p.q, n = nomSiege(q), a = v!.attend; return [el("div", { class: "seuil" }, tete(p.table[q].s, "grande"), el("h2", null, a ? `On attend ${a.nom}` : p.phase === "refute" ? `${n} regarde ses cartes` : `Au tour de ${n}`), p.elimine && el("p", null, "Vous ne pouvez plus gagner, mais vos cartes comptent encore."), p.elimine && secretDe(p)), mini(p)];
}
const mini = (p: Pour) => p.histo.length > 0 && el("div", { class: "mini" }, ligne(p, p.histo[p.histo.length - 1]));
const secretDe = (p: Pour) => p.vrai && (voitVrai ? el("div", { class: "main petite" }, ...p.vrai.map((n, i) => carte(LISTES[i] + n))) : bouton("Revoir l’enveloppe", () => ((voitVrai = true), peins(true), setTimeout(() => ((voitVrai = false), peins(true)), 6000)), "fin"));
function montrer(p: Pour) {
  const h = p.h!, n = nomSiege(p.q); return [el("div", { class: "seuil" }, el("small", null, `${n} pense à`), el("h2", null, `${GENS[h[0]].court}, ${LIEUX[h[1]].court.toLowerCase()}, ${OUTILS[h[2]].court.toLowerCase()}`), el("p", null, p.choix.length > 1 ? `Une seule carte, et ${n} sera la seule personne à la voir.` : `Vous devez la montrer. Seulement à ${n}.`)),
    el("div", { class: "main" }, ...p.choix.map((c) => { const k = carte(c, garde === c || p.choix.length === 1 ? "ici" : ""); k.addEventListener("click", () => ((garde = c), peins(true))); return k; })), bouton("Montrer cette carte", garde || p.choix.length === 1 ? agis({ a: "montre", c: garde || p.choix[0] }) : () => dit("Choisissez une carte"), "or colle", !garde && p.choix.length > 1)];
}
function regarder(p: Pour) {
  const c = p.montree!, d = double(c), l = p.histo[p.histo.length - 1]; if (vuCarte === c) d.classList.add("vu"); d.addEventListener("click", () => { if (vuCarte === c) return; (vuCarte = c), d.classList.add("vu"), setTimeout(() => peins(true), 750); });
  return [el("div", { class: "seuil" }, el("small", null, l && l.r >= 0 ? `${nomSiege(l.r)} vous montre` : "On vous montre"), el("div", { class: "seule" }, d), el("p", null, vuCarte ? "Personne d’autre ne l’a vue." : "Touchez-la, à l’abri des regards.")), vuCarte && bouton("C’est noté", agis({ a: "vu" }), "or")];
}
function marcher(p: Pour) {
  const pieces = p.cases.filter(estSalle), n = p.des![0] + p.des![1], PX = 30, W = Math.round(PX * 45 * Math.SQRT1_2 * 1.4142), H = Math.round((W * 9) / 16), at = (c: Case) => { const [x, y] = xy(c), [u, w] = pose(x + 0.5, y + 0.5); return `left:${(u * W).toFixed(1)}px;top:${(w * H).toFixed(1)}px`; };
  const plan = el("div", { class: "plan" }, el("div", { style: `width:${W}px;height:${H}px;background-image:url(${image("carte")})` }, ...p.cases.filter((c) => !estSalle(c)).map((c) => el("button", { class: `case ${garde === String(c) ? "ici" : ""}`, style: at(c), "aria-label": "Aller ici", onclick: () => ((garde = String(c)), peins(true)) })), ...p.table.map(({ s }) => !estSalle(p.ou[s]) && el("i", { class: `pion ${s === p.s ? "moi" : ""}`, style: `${at(p.ou[s])};--ton:${GENS[s].ton}` }))));
  return [el("h2", { class: "titre" }, `${n} pas`), pieces.length > 0 && el("div", { class: "pieces" }, ...pieces.map((c) => el("button", { onclick: agis({ a: "va", c }), style: `background-image:url(${image(`lieu-${c - SALLE}`)})` }, el("b", null, LIEUX[c - SALLE].court)))), p.cases.length > pieces.length && el("p", { class: "note" }, pieces.length ? "Ou s’arrêter dans le couloir :" : "Aucune pièce à portée. Où s’arrêter ?"), p.cases.length > pieces.length && plan, p.cases.length > pieces.length && garde && bouton("Aller là", agis({ a: "va", c: +garde }), "or colle"), p.peut.indexOf("fin") >= 0 && bouton("Tout est bouché, passer", agis({ a: "fin" }), "or")];
}
function centre(q: Element) { const m = q.querySelector(".pion.moi, .case") as HTMLElement | null; const p = v?.p; if (m && p && !estSalle(p.ou[p.s])) (q.scrollLeft = m.offsetLeft - q.clientWidth / 2), (q.scrollTop = m.offsetTop - q.clientHeight / 2); else { const l = [...q.querySelectorAll(".case")] as HTMLElement[], x = l.reduce((a, e) => a + e.offsetLeft, 0) / (l.length || 1), y = l.reduce((a, e) => a + e.offsetTop, 0) / (l.length || 1); (q.scrollLeft = x - q.clientWidth / 2), (q.scrollTop = y - q.clientHeight / 2); } }
function accuser(p: Pour) {
  const h: Hyp = [qui, ou, quoi], tout = qui >= 0 && ou >= 0 && quoi >= 0, revient = bouton("Revenir", () => ((accuse = accuse === 2 ? 1 : 0), peins(true)), "fin");
  if (accuse === 2 && tout) return [el("div", { class: "seuil" }, el("h2", null, "C’est votre dernier mot ?"), el("div", { class: "main petite" }, ...h.map((n, i) => carte(LISTES[i] + n))), el("p", null, "Si c’est faux, vous ne pourrez plus gagner.")), bouton("J’accuse", () => (agis({ a: "accuse", h })()), "sang"), revient];
  return [el("div", { class: "seuil" }, el("h2", null, "J’accuse")), choix("s", p, qui, (n) => (qui = n)), choix("p", p, ou, (n) => (ou = n)), choix("a", p, quoi, (n) => (quoi = n)), bouton(tout ? "Continuer" : "Qui, où, avec quoi ?", () => ((accuse = 2), peins(true), (corps.scrollTop = 0)), "sang colle", !tout), revient];
}
const donner = (n: number) => [el("div", { class: "seuil" }, el("small", null, "Un double"), el("h2", null, `${unite(n)} à donner`)), ...v!.gens.map((g, q) => !g.maison && q !== v!.p!.moi && el("button", { class: "qui", onclick: () => dis({ a: "donne", q }) }, tete(g.s), el("b", null, g.nom))), v!.gens.filter((g) => !g.maison).length < 2 && bouton("Personne à qui les donner", () => dis({ a: "donne", q: v!.gens.findIndex((g) => g.maison) }), "or")];
function finie(p: Pour) {
  const g = p.gagnant; return [el("div", { class: "seuil" }, g >= 0 && tete(p.table[g].s, "grande"), el("h2", null, g === p.moi ? "Affaire résolue" : g >= 0 ? `${nomSiege(g)} a trouvé` : "Personne n’a trouvé"), p.vrai && !regarde && el("div", { class: "main petite" }, ...p.vrai.map((n, i) => carte(LISTES[i] + n)))), ...(regarde ? [] : v!.hote ? [bouton("Rejouer", () => dis({ a: "rejoue" }), "or"), bouton("Changer la table", () => dis({ a: "salon" })), v!.soiree && bouton("Retour à la soirée", () => dis({ a: "soiree" }), "fin")] : [el("p", { class: "note grand" }, `${v!.gens.find((x) => x.hote)?.nom ?? ""} choisit la suite.`)])];
}
// --- The hand, the notebook, what was said -----------------------------------------------------------
const cartes = (p: Pour) => [el("h2", { class: "titre" }, "Vos cartes"), el("div", { class: "main" }, ...p.main.map((c) => carte(c))), p.vues.length > 0 && el("h2", { class: "titre" }, "On vous a montré"), p.vues.length > 0 && el("div", { class: "main petite" }, ...p.vues.filter((x, i, l) => l.findIndex((y) => y.c === x.c) === i).map((x) => el("div", null, carte(x.c), el("small", null, nomSiege(x.de)))))];
function carnet(p: Pour) {
  return LISTES.flatMap((l) => {
    const rangs = Array.from({ length: NOMBRE[l] }, (_, n) => l + n), reste = rangs.filter((c) => { const k = connu(p, c); return k !== "moi" && k !== "vue" && k !== "non"; }).length;
    return [el("h3", null, { s: "Suspects", p: "Lieux", a: "Armes" }[l], el("small", null, reste === 1 ? "plus qu’un" : `${reste} possibles`)), el("div", { class: "lignes" }, ...rangs.map((c) => { const k = connu(p, c), sur = k === "moi" || k === "vue", de = p.vues.find((x) => x.c === c); return el("button", { class: `k-${k}`, disabled: sur, onclick: () => { const n = ((p.notes[c] ?? 0) + 1) % 4; n ? (p.notes[c] = n) : delete p.notes[c]; dis({ a: "note", c, v: n }), peins(true); } }, el("i", { style: fig(c) + (l === "s" ? `;--ton:${GENS[+c[1]].ton}` : "") }), el("b", null, nomCarte(c).court), el("span", null, k === "moi" ? "à vous" : de ? nomSiege(de.de) : ""), el("u"))}))];
  }).concat(el("p", { class: "note" }, "Touchez une ligne : non, peut-être, oui."));
}
const ligne = (p: Pour, l: Pour["histo"][number]) => { const vue = l.q === p.moi ? p.vues.find((x) => x.tour === l.tour && x.de === l.r) : null; return el("div", { class: "ligne" }, tete(p.table[l.q].s), el("div", null, el("b", null, `${GENS[l.h[0]].court}, ${LIEUX[l.h[1]].court.toLowerCase()}, ${OUTILS[l.h[2]].court.toLowerCase()}`), l.passes.length > 0 && el("span", null, `Rien chez ${l.passes.map(nomSiege).join(", ")}`), el("span", { class: "r" }, l.r < 0 ? (p.h && l === p.histo[p.histo.length - 1] && p.phase === "refute" ? "…" : "Personne n’a répondu") : vue ? `${nomSiege(l.r)} vous a montré : ${nomCarte(vue.c).court.toLowerCase()}` : `${nomSiege(l.r)} a montré une carte`))); };
const journal = (p: Pour) => [el("h2", { class: "titre" }, "Ce qui s’est dit"), ...(p.histo.length || p.fautes.length ? [] : [el("p", { class: "note" }, "Rien encore.")]), ...p.fautes.map((f) => el("div", { class: "ligne faute" }, tete(p.table[f.q].s), el("div", null, el("b", null, `${GENS[f.h[0]].court}, ${LIEUX[f.h[1]].court.toLowerCase()}, ${OUTILS[f.h[2]].court.toLowerCase()}`), el("span", null, `Fausse accusation de ${nomSiege(f.q)}`)))), ...[...p.histo].reverse().map((l) => ligne(p, l))];
/** To be drunk, or smoked: it stays until a finger says it is done. */
function boisson(n: number, pourquoi: string, m: Boire) { racine.querySelector(".bois")?.remove(); const b = el("button", { class: "bois", onclick: () => b.remove() }, el("strong", null, String(n)), el("b", null, unite(n, m).replace(/^\d+ /, "")), el("p", null, maj(pourquoi)), el("span", null, "C’est fait")); racine.append(b); }
if (salle) relieA(salle); peins(true);
Object.assign(window, { manoir: { get v() { return v; }, get regarde() { return regarde; }, dis } });
