// The telephone, when there are more than two of you: a chair, a finger, a tomato, a lid, two feet.
import "./bande.css";
import type { Main } from "../mallette";
import { dessineMode, NOMS } from "../modes";
import { clamp, cos, PI, sin, TAU, type G } from "../pinceau";
import { keep, kept } from "../fil";
import { gobelet, joint } from "../mises";
import { tete } from "../tetes";
import type { Mode, Tete } from "../textes";
import type { Vue } from "../vues";
import { cocotte } from "./jeux-corps-dessin";
import { JETS, peinsJet } from "./gradin-dessin";

type V = Extract<Vue, { t: "bande" }>;
type P<K extends V["ph"]> = Extract<V, { ph: K }>;
type Enfants = (Node | string | null | false)[];
const MODES: Mode[] = ["verre", "nuage", "eau"];
/** Said again each time one sits down, wherever it is. */
let presente = "";
function moi(k: Main) {
  const nom = kept("soiree.prenom") ?? "";
  if (nom && nom !== presente) (presente = nom), k.dis({ r: "bande", a: "nom", s: nom });
}
export function bandeTel(k: Main, v: V): Enfants {
  const vues: { [K in V["ph"]]: (x: P<K>) => Enfants } = { salle: (x) => salle(k, x), vote: (x) => vote(k, x), donne: (x) => donne(k, x), nombre: (x) => nombre(k, x), gradin: (x) => gradin(k, x), cocotte: (x) => marmite(k, x), court: (x) => court(k, x), hisse: (x) => hisse(k, x), mot: (x) => mot(k, x) };
  return vues[v.ph](v as never);
}
const visage = (k: Main, id: Tete, joie = 0.7) => k.toile((g, w) => tete(g, id, w / 2, w / 2, w / 2, { t: 3.3, joie }));
const suis = <K extends V["ph"]>(k: Main, ph: K, f: (x: P<K>) => void) => k.suivre((x) => x.t === "bande" && x.ph === ph && f(x as P<K>));

function salle(k: Main, v0: P<"salle">): Enfants {
  const { el } = k;
  let v = v0, sig = "";
  moi(k);
  const gens = el("div", { class: "b-gens" }), titre = el("h2", {}), note = el("small", { style: "text-align:center" });
  const nom = el("input", { type: "text", maxlength: 12, placeholder: "Votre prénom", autocomplete: "off", autocorrect: "off", spellcheck: "false", enterkeyhint: "done", "aria-label": "Votre prénom" }) as HTMLInputElement;
  nom.value = kept("soiree.prenom") ?? "";
  const dit = () => { const s = nom.value.trim(); keep("soiree.prenom", s || null), (presente = s), k.dis({ r: "bande", a: "nom", s }); };
  nom.addEventListener("change", dit), nom.addEventListener("keydown", (e) => e.key === "Enter" && nom.blur());
  const regle = (r: Partial<{ mode: Mode; duree: number; epice: boolean; gages: boolean; part: true; deux: true }>) => (k.vibre(12), k.dis({ r: "salle", ...r }));
  const modes = MODES.map((m) => el("button", { onclick: () => regle({ mode: m }) }, k.toile((g, w) => dessineMode(g, m, w / 2, w / 2, w * 0.42, 0.4)), NOMS[m][0]));
  const durees = [5, 10, 16, 24].map((d) => el("button", { onclick: () => regle({ duree: d }) }, el("b", {}, String(d)), { 5: "Courte", 10: "Normale", 16: "Longue", 24: "Folle" }[d]!));
  const inter = (s: string, act: () => void) => el("button", { class: "epice", onclick: act }, el("span", {}, s), el("i"));
  const epice = inter("Un peu épicé", () => regle({ epice: !v.epice })), gages = inter("Gages", () => regle({ gages: !v.gages })), part = el("button", { class: "gros vert", onclick: () => regle({ part: true }) }), deux = el("button", { class: "petit", onclick: () => regle({ deux: true }) }, "Finalement, on est deux");
  const hote = el("div", { style: "display:flex;flex-direction:column;gap:10px" }, el("div", { class: "modes" }, ...modes), el("div", { class: "rang" }, ...durees), epice, gages);
  const pose = (x: typeof v) => {
    v = x;
    const s = JSON.stringify(x.gens);
    // Heads are only drawn again when somebody comes, goes, or changes.
    if (s !== sig) (sig = s), gens.replaceChildren(...x.gens.map(([id, n]) => el("div", { class: id === k.moi() ? "moi" : "" }, visage(k, id), el("span", {}, n || " "))));
    titre.textContent = x.attend ? "Vous entrez au prochain tour" : x.gens.length < x.min ? `Encore ${x.min - x.gens.length}…` : `${x.gens.length} à table`;
    hote.hidden = part.hidden = deux.hidden = !x.hote || !!x.attend;
    note.textContent = x.attend ? "Une chaise arrive." : !x.hote ? "On commence dès que tout le monde est là." : x.mode === "eau" ? "Aucun alcool, aucun joint : seulement des gages." : "Entre adultes. On peut toujours dire non.";
    modes.forEach((b, i) => b.setAttribute("aria-pressed", String(MODES[i] === x.mode))), durees.forEach((b, i) => b.setAttribute("aria-pressed", String([5, 10, 16, 24][i] === x.duree)));
    epice.setAttribute("aria-pressed", String(x.epice)), gages.setAttribute("aria-pressed", String(x.gages)), (gages.hidden = x.mode === "eau");
    part.textContent = x.gens.length < x.min ? `Il manque ${x.min - x.gens.length} ${x.min - x.gens.length > 1 ? "personnes" : "personne"}` : `On commence à ${x.gens.length}`, ((part as HTMLButtonElement).disabled = x.gens.length < x.min);
  };
  pose(v0), suis(k, "salle", pose);
  return [titre, el("div", { class: "b-salle" }, el("div", { class: "b-nom" }, nom), gens, hote, note), part, deux];
}
/** Heads to touch. */
function tetes(k: Main, gens: [number, Tete, string][], act: (n: number, b: HTMLElement) => void) {
  return k.el("div", { class: `b-gens ${gens.length < 10 ? "gros-t" : ""}` }, ...gens.map(([n, id, nom]) => { const b = k.el("button", { "aria-label": nom, onclick: () => act(n, b) }, visage(k, id), k.el("span", {}, nom), k.el("b", {})); return b; }));
}
function vote(k: Main, v: P<"vote">): Enfants {
  let pris = v.pris;
  const l = tetes(k, v.gens, (n) => { if (pris !== undefined) return; k.vibre(20), k.dis({ r: "bande", a: "vote", v: n }), pose(n); });
  const pose = (n?: number) => { pris = n, l.classList.toggle("fini", n !== undefined), [...l.children].forEach((b, i) => b.classList.toggle("pris", v.gens[i][0] === n)); };
  pose(pris), suis(k, "vote", (x) => pose(x.pris));
  return [k.el("h2", {}, v.dit), l];
}
function donne(k: Main, v: P<"donne">): Enfants {
  let l: number[] = [], parti = false;
  const grille = tetes(k, v.gens, (n) => { if (parti) return; l.length >= v.n && l.shift(), l.push(n), k.vibre(15), k.bip(500 + 80 * l.length), pose(); });
  const tas = k.toile((g, w, h, t) => { const reste = v.n - l.length; for (let i = 0; i < v.n; i++) { const x = w / 2 + (i - (v.n - 1) / 2) * 62; g.globalAlpha = i < reste ? 1 : 0.2, v.mode === "nuage" ? joint(g, x, h / 2, 58, 1, t, -0.4) : gobelet(g, x, h / 2, 54, 0.8, t + i, v.mode === "eau" ? "#8fdcff" : "#ffb347"), (g.globalAlpha = 1); } }, true);
  tas.style.cssText = "width:100%;height:70px;flex:none";
  const ok = k.el("button", { class: "gros vert", onclick: () => { if (parti || l.length < v.n) return; (parti = true), k.vibre(30), k.dis({ r: "bande", a: "donne", l }), pose(); } }, "Envoyer") as HTMLButtonElement;
  const pose = () => { ok.disabled = parti || l.length < v.n, [...grille.children].forEach((b, i) => { const n = l.filter((x) => x === v.gens[i][0]).length; b.lastElementChild!.textContent = n ? String(n) : ""; }); };
  pose();
  return [k.el("h2", {}, v.dit), tas, grille, ok];
}
function nombre(k: Main, v: P<"nombre">): Enfants {
  let pris = v.pris;
  const l = Array.from({ length: v.a - v.de + 1 }, (_, i) => v.de + i), grille = k.el("div", { class: "b-nombres" }, ...l.map((n) => k.el("button", { onclick: () => { if (pris !== undefined) return; k.vibre(20), k.dis({ r: "bande", a: "nombre", v: n }), pose(n); } }, String(n))));
  const pose = (n?: number) => { pris = n, grille.classList.toggle("fini", n !== undefined), [...grille.children].forEach((b, i) => b.classList.toggle("pris", l[i] === n)); };
  pose(pris), suis(k, "nombre", (x) => pose(x.pris));
  return [k.el("h2", {}, v.dit), v.sous ? k.el("p", { style: "text-align:center" }, v.sous) : null, grille];
}
function gradin(k: Main, v0: P<"gradin">): Enfants {
  let v = v0, repos = 0;
  const { el } = k, paris = v.paris ? el("div", { class: "b-paris" }, ...v.paris.map((s, i) => el("button", { onclick: () => v.ouvert && (k.vibre(20), k.dis({ r: "bande", a: "pari", v: i })) }, v.deux.length === 2 && v.paris![0] === v.deux[0][1] ? visage(k, v.deux[i][0]) : null, s))) : null, titre = el("h2", {});
  const jets = el("div", { class: "b-jets" }, ...JETS.map((s, i) => el("button", { "aria-label": s, onclick: () => {
    const t = performance.now();
    if (t < repos) return;
    (repos = t + 950), k.vibre(25), i === 4 ? k.pet() : k.bip(300 + 120 * i, 0.08), k.dis({ r: "bande", a: "jette", v: i }), jets.classList.add("vide"), setTimeout(() => jets.classList.remove("vide"), 950);
  } }, k.toile((g, w, h) => peinsJet(g, i, w / 2, h / 2, w * 0.42)))));
  const pose = (x: typeof v) => {
    v = x, (titre.textContent = x.paris && x.ouvert ? (x.pris === undefined ? "Vous pariez ?" : "C’est noté") : x.dit);
    if (paris) paris.classList.toggle("fini", x.pris !== undefined || !x.ouvert), [...paris.children].forEach((b, i) => b.classList.toggle("pris", x.pris === i)), (paris.style.flex = x.ouvert ? "" : "0 0 auto");
  };
  pose(v0), suis(k, "gradin", pose);
  return [titre, paris, jets];
}
/** The lid turns under the finger; then somebody has to have it. */
function marmite(k: Main, v: P<"cocotte">): Enfants {
  const { el } = k;
  if (v.mort) return [el("div", { class: "milieu" }, el("h1", {}, "Boum."), el("p", {}, "Il y en a jusqu’au plafond."))];
  if (!v.moi) return [el("div", { class: "milieu" }, k.toile((g, w, h, t) => cocotte(g, w / 2, h * 0.62, w / 330, t, 0.25), true, "embleme"), el("h2", {}, "Pas vous. Pas encore."))];
  let tour = 0, dernier = 0, vis = 0, pris = false;
  k.vibre([40, 40, 40]);
  const zone = el("div", { class: "b-vis" }), titre = el("h2", {}, "Vissez !"), l = tetes(k, v.gens, (n) => { if (vis < v.tours || pris) return; (pris = true), k.vibre(40), k.dis({ r: "bande", a: "passe", v: n }); });
  l.hidden = true;
  zone.append(k.toile((g, w, h, t) => {
    const r = Math.min(w, h) * 0.4, x = w / 2, y = h / 2;
    g.save(), g.translate(x, y), g.fillStyle = "rgba(0,0,0,.35)", g.beginPath(), g.arc(6, 10, r * 1.04, 0, TAU), g.fill();
    g.fillStyle = "#c9ced9", g.beginPath(), g.arc(0, 0, r, 0, TAU), g.fill(), (g.strokeStyle = "#ffd23f"), (g.lineWidth = r * 0.09), (g.lineCap = "round"), g.beginPath(), g.arc(0, 0, r * 1.1, -PI / 2, -PI / 2 + TAU * clamp((vis + tour / TAU) / v.tours)), g.stroke();
    g.rotate(tour), (g.fillStyle = "#eef1f6"), g.beginPath(), g.arc(0, 0, r * 0.82, 0, TAU), g.fill(), (g.fillStyle = "#1d0a22"), g.beginPath(), (g.roundRect ? g.roundRect(-r * 0.92, -r * 0.13, r * 1.84, r * 0.26, r * 0.13) : g.rect(-r * 0.92, -r * 0.13, r * 1.84, r * 0.26)), g.fill(), (g.fillStyle = "#e4383f"), g.beginPath(), g.arc(0, 0, r * 0.2 * (1 + 0.1 * sin(t * 20)), 0, TAU), g.fill(), g.restore();
    // Which way: an arrow that goes round.
    if (!vis && tour < 1) for (let i = 0; i < 3; i++) { const a = t * 3 - i * 0.24; (g.fillStyle = `rgba(255,255,255,${0.9 - i * 0.28})`), g.beginPath(), g.arc(x + r * 0.62 * cos(a), y + r * 0.62 * sin(a), 11 - i * 2, 0, TAU), g.fill(); }
  }, true));
  const angle = (e: PointerEvent) => { const b = zone.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2); };
  zone.addEventListener("pointerdown", (e) => (zone.setPointerCapture(e.pointerId), (dernier = angle(e))));
  zone.addEventListener("pointermove", (e) => {
    if (!zone.hasPointerCapture(e.pointerId) || vis >= v.tours) return;
    let d = angle(e) - dernier;
    d > PI ? (d -= TAU) : d < -PI && (d += TAU), (dernier = angle(e)), (tour = Math.max(0, tour + clamp(d, -1.2, 1.2)));
    if (tour < TAU) return;
    tour -= TAU, vis++, k.vibre(30), k.bip(260 + 120 * vis, 0.07, "square"), k.dis({ r: "bande", a: "tour" });
    if (vis >= v.tours) (zone.hidden = true), (l.hidden = false), (titre.textContent = "À qui ?");
  });
  return [titre, zone, l];
}
const pied = (g: G, w: number, h: number, s: number) => {
  g.save(), g.translate(w / 2, h / 2), g.scale((s * w) / 100, w / 100), (g.fillStyle = "currentColor"), (g.fillStyle = "#fff6e2"), g.beginPath(), g.ellipse(2, 30, 21, 27, 0.1, 0, TAU), g.fill(), g.beginPath(), g.ellipse(-3, -16, 26, 31, -0.12, 0, TAU), g.fill();
  [[-23, -52, 10], [-7, -60, 8], [7, -59, 7], [18, -53, 6], [26, -44, 5]].forEach(([x, y, r]) => (g.beginPath(), g.arc(x, y, r, 0, TAU), g.fill())), g.restore();
};
function court(k: Main, v0: P<"court">): Enfants {
  const { el } = k;
  if (v0.fini) return [el("div", { class: "milieu" }, el("h1", {}, v0.fini))];
  let n = 0, dit = 0, suivant = 0, v = v0, haut = 0;
  const pas = [0, 1].map((s) => el("button", { "aria-label": s ? "Pied droit" : "Pied gauche", style: `grid-area:${s ? "d" : "g"}` }, k.toile((g, w, h) => pied(g, w, h, s ? 1 : -1)))), saut = el("button", { class: "saut" }, "Saut"), zone = el("div", { class: "b-court" }, saut, ...pas), marque = () => pas.forEach((b, s) => b.classList.toggle("ici", s === suivant));
  pas.forEach((b, s) => b.addEventListener("pointerdown", () => {
    // One foot after the other: nobody runs on one leg.
    if (s !== suivant || v.mot === "tombe" || v.mot === "attend") return;
    n++, (suivant = 1 - s), k.vibre(8), marque();
  }));
  saut.addEventListener("pointerdown", () => { const t = performance.now(); if (t - haut < 700 || v.mot === "tombe") return; (haut = t), envoie(), k.vibre(30), k.bip(420, 0.16, "triangle", 760), k.dis({ r: "bande", a: "saute" }); });
  const envoie = () => { if (n !== dit) (dit = n), k.dis({ r: "bande", a: "pas", v: n }); }, id = setInterval(envoie, 130);
  k.fin(() => (clearInterval(id), envoie()));
  const pose = (x: typeof v) => {
    if (x.fini) return void zone.replaceWith(el("div", { class: "milieu" }, el("h1", {}, x.fini)));
    v = x, saut.classList.toggle("vite", x.mot === "saute"), (saut.textContent = x.mot === "saute" ? "Sautez !" : x.mot === "tombe" ? "Aïe" : x.mot === "attend" ? "À vos marques" : "Saut"), zone.classList.toggle("tombe", x.mot === "tombe"), x.mot === "saute" && k.vibre([20, 20, 20]);
  };
  marque(), pose(v0), suis(k, "court", pose);
  return [zone];
}
function hisse(k: Main, v: P<"hisse">): Enfants {
  const dit = k.el("div", { class: "b-dit" }, v.dit), b = k.el("button", { class: "b-tire", style: `background:${v.camp ? "#5cc9ff" : "#ff5d8f"}` }, "Tirez !");
  b.addEventListener("pointerdown", () => (k.vibre(25), k.dis({ r: "bande", a: "tire" })));
  suis(k, "hisse", (x) => (dit.textContent = x.dit));
  return [dit, b, k.el("small", { style: "text-align:center" }, "Quand le cercle se ferme. Tous ensemble.")];
}
/** For one pair of eyes: it hides as soon as the finger is up. */
function mot(k: Main, v: P<"mot">): Enfants {
  const { el } = k;
  if (!v.mot) return [el("div", { class: "milieu" }, el("h2", {}, "Un mot arrive…"))];
  const pli = el("div", { class: "pli" }, el("p", { style: "font:400 40px/1.1 Shrikhand,serif" }, v.mot)), z = el("button", { class: "gros grand tiens" }, "Gardez le doigt pour lire"), ok = el("button", { class: "gros vert", onclick: () => ((ok.disabled = true), k.vibre(20), k.dis({ r: "bande", a: "dit" })) }, v.parle ? "C’est dit" : "C’est lu") as HTMLButtonElement;
  if (v.parle) k.vibre([40, 40, 40]);
  ok.disabled = !v.parle;
  z.addEventListener("pointerdown", () => (k.vibre(12), pli.classList.add("lu"), (ok.disabled = false)));
  for (const x of ["pointerup", "pointercancel", "pointerleave"]) z.addEventListener(x, () => pli.classList.remove("lu"));
  return [el("h2", {}, v.dit), pli, z, ok];
}
