// The telephone, when there are more than two of you: a chair, a finger, a tomato, a lid, two feet.
import "./bande.css";
import type { Main } from "../mallette";
import { dessineMode, NOMS } from "../modes";
import { clamp, cos, PI, sin, TAU, type G } from "../pinceau";
import { keep, kept } from "../fil";
import { gobelet, joint } from "../mises";
import { traits } from "../objets";
import { tete } from "../tetes";
import type { Mode, Tete } from "../textes";
import { affiche } from "../lieux";
import { JOURS_M } from "../lieux";
import type { LieuB, Vue } from "../vues";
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
  const vues: { [K in V["ph"]]: (x: P<K>) => Enfants } = { salle: (x) => salle(k, x), vote: (x) => vote(k, x), donne: (x) => donne(k, x), nombre: (x) => nombre(k, x), gradin: (x) => gradin(k, x), cocotte: (x) => marmite(k, x), court: (x) => court(k, x), arene: (x) => arene(k, x), frigo: (x) => frigo(k, x), assis: (x) => assis(k, x), pont: (x) => pont(k, x), devine: (x) => devine(k, x), carton: (x) => carton(k, x), hisse: (x) => hisse(k, x), mot: (x) => mot(k, x) };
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
  const regle = (r: Partial<{ lieu: LieuB; mode: Mode; duree: number; epice: boolean; gages: boolean; part: true; deux: true }>) => (k.vibre(12), k.dis({ r: "salle", ...r }));
  const modes = MODES.map((m) => el("button", { onclick: () => regle({ mode: m }) }, k.toile((g, w) => dessineMode(g, m, w / 2, w / 2, w * 0.42, 0.4)), NOMS[m][0]));
  const durees = [5, 10, 16, 24].map((d) => el("button", { onclick: () => regle({ duree: d }) }, el("b", {}, String(d)), { 5: "Courte", 10: "Normale", 16: "Longue", 24: "Folle" }[d]!));
  const LIEUX = ["soiree", "abri", "manoir", "train", "taule", "donjon"] as const, lieux = LIEUX.map((l) => el("button", { onclick: () => regle({ lieu: l }) }, k.toile((g, w, h) => affiche(g, l, w, h, 0.4)), el("span", {}, l === "soiree" ? "La soirée" : l === "manoir" ? "L’enquête" : l === "donjon" ? "Les Oubliettes" : l === "train" ? "Western Heist" : l === "taule" ? "Se faire la belle" : "La dernière minute"))), rangD = el("div", { class: "rang" }, ...durees);
  const inter = (s: string, act: () => void) => el("button", { class: "epice", onclick: act }, el("span", {}, s), el("i"));
  const epice = inter("Un peu épicé", () => regle({ epice: !v.epice })), gages = inter("Gages", () => regle({ gages: !v.gages })), part = el("button", { class: "gros vert", onclick: () => regle({ part: true }) }), deux = el("button", { class: "petit", onclick: () => regle({ deux: true }) }, "Finalement, on est deux");
  const hote = el("div", { style: "display:flex;flex-direction:column;gap:10px" }, el("div", { class: "b-lieux" }, ...lieux.slice(0, 2), el("b", {}, "Les grandes aventures"), ...lieux.slice(2)), el("div", { class: "modes" }, ...modes), rangD, epice, gages);
  const pose = (x: typeof v) => {
    v = x;
    const s = JSON.stringify(x.gens);
    // Heads are only drawn again when somebody comes, goes, or changes.
    if (s !== sig) (sig = s), gens.classList.toggle("nombreux", x.gens.length > 6), gens.replaceChildren(...x.gens.map(([id, n]) => el("div", { class: id === k.moi() ? "moi" : "" }, visage(k, id), el("span", {}, n || " "))));
    titre.textContent = x.attend ? "Vous entrez au prochain tour" : x.gens.length < x.min ? `Encore ${x.min - x.gens.length}…` : `${x.gens.length} à table`;
    hote.hidden = part.hidden = deux.hidden = !x.hote || !!x.attend;
    note.textContent = x.attend ? "Une chaise arrive." : !x.hote ? "On commence dès que tout le monde est là." : x.mode === "eau" ? (x.lieu === "manoir" ? "Rien à boire, rien à fumer : seulement un mort." : x.lieu === "donjon" ? "Rien à boire, rien à fumer. Il fait froid, c’est tout." : x.lieu === "train" ? "Rien à boire, rien à fumer. Du plomb, en revanche." : x.lieu === "taule" ? "Rien à boire, rien à fumer. C’est le règlement." : x.lieu === "abri" ? "Rien à boire, rien à fumer. Et bientôt plus de raviolis." : "Aucun alcool, aucun joint : seulement des gages.") : "Entre adultes. On peut toujours dire non.";
    modes.forEach((b, i) => b.setAttribute("aria-pressed", String(MODES[i] === x.mode))), durees.forEach((b, i) => b.setAttribute("aria-pressed", String([5, 10, 16, 24][i] === x.duree)));
    epice.setAttribute("aria-pressed", String(x.epice)), gages.setAttribute("aria-pressed", String(x.gages)), (gages.hidden = x.mode === "eau" || x.lieu !== "soiree"), (epice.hidden = x.lieu !== "soiree"), (rangD.hidden = x.lieu !== "soiree" && x.lieu !== "abri"), durees.forEach((b, i) => { const d = [5, 10, 16, 24][i]; b.replaceChildren(el("b", {}, String(x.lieu === "abri" ? JOURS_M[d] : d)), x.lieu === "abri" ? "jours" : ["Courte", "Normale", "Longue", "Folle"][i]); }), lieux.forEach((b, i) => b.setAttribute("aria-pressed", String(LIEUX[i] === x.lieu)));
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
  if (v.paire) return paire(k, v);
  let pris = v.pris;
  const l = tetes(k, v.gens, (n) => { if (pris !== undefined) return; k.vibre(20), k.dis({ r: "bande", a: "vote", v: n }), pose(n); });
  const pose = (n?: number) => { pris = n, l.classList.toggle("fini", n !== undefined), [...l.children].forEach((b, i) => b.classList.toggle("pris", v.gens[i][0] === n)); };
  pose(pris), suis(k, "vote", (x) => pose(x.pris));
  return [k.el("h2", {}, v.dit), l];
}
/** Two of them: the first one stays lit, the second one closes the bracelet. */
function paire(k: Main, v: P<"vote">): Enfants {
  let l: number[] = [], fini = !!v.fini;
  const sous = k.el("p", { style: "text-align:center" }), grille = tetes(k, v.gens, (n) => {
    if (fini) return;
    l = l.includes(n) ? l.filter((x) => x !== n) : [...l, n], k.vibre(l.length > 1 ? 40 : 15), k.bip(420 + 160 * l.length);
    if (l.length > 1) (fini = true), k.dis({ r: "bande", a: "donne", l });
    pose();
  });
  const pose = () => { grille.classList.toggle("fini", fini), [...grille.children].forEach((b, i) => b.classList.toggle("pris", l.includes(v.gens[i][0]))), (sous.textContent = fini ? "C’est noté" : l.length ? "Et avec qui ?" : "Montrez deux personnes"); };
  pose(), suis(k, "vote", (x) => (x.fini && (fini = true), pose()));
  return [k.el("h2", {}, v.dit), sous, grille];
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
/** A stick that appears under the thumb, wherever it lands; and something big to hit with the other one. */
function arene(k: Main, v0: P<"arene">): Enfants {
  const { el } = k;
  if (v0.fini) return [el("div", { class: "milieu" }, k.toile((g, w, _, t) => tete(g, k.moi() ?? "loutre", w / 2, w / 2, w / 2, { t, joie: 1 }), true, "embleme petite"), el("h1", {}, v0.mot))];
  const tape = () => (k.vibre(30), k.dis({ r: "bande", a: "tire" }));
  if (v0.mort) { const b = el("button", { class: "b-tire", style: "background:#d9b27a" }, "Boum"); b.addEventListener("pointerdown", () => { b.classList.add("vide"), setTimeout(() => b.classList.remove("vide"), 4500), tape(); }), k.vibre([80, 60, 160]); return [el("h2", {}, "Vous êtes chez le voisin"), b, el("small", { style: "text-align:center" }, "Au balai, dans le plafond. Une dalle toutes les quatre secondes.")]; }
  let d: [number, number] = [0, 0], dit = "", o: [number, number] | null = null;
  const zone = el("div", { class: "b-stick" }), b = el("button", { class: "b-pousse" }, "Pousser");
  zone.append(k.toile((g, w, h) => {
    const x = o ? o[0] : w / 2, y = o ? o[1] : h / 2, r = Math.min(w, h) * 0.3;
    (g.fillStyle = "rgba(255,255,255,.1)"), g.beginPath(), g.arc(x, y, r, 0, TAU), g.fill(), (g.strokeStyle = "rgba(255,255,255,.3)"), (g.lineWidth = 4), g.stroke(), (g.fillStyle = "#ffd23f"), g.beginPath(), g.arc(x + d[0] * r, y + d[1] * r, r * 0.42, 0, TAU), g.fill();
  }, true));
  const ici = (e: PointerEvent): [number, number] => { const c = zone.getBoundingClientRect(); return [e.clientX - c.left, e.clientY - c.top]; };
  zone.addEventListener("pointerdown", (e) => (zone.setPointerCapture(e.pointerId), (o = ici(e)), (d = [0, 0])));
  zone.addEventListener("pointermove", (e) => {
    if (!o || !zone.hasPointerCapture(e.pointerId)) return;
    const [x, y] = ici(e), c = zone.getBoundingClientRect(), r = Math.min(c.width, c.height) * 0.3, l = Math.max(1, Math.hypot(x - o[0], y - o[1]) / r);
    d = [(x - o[0]) / r / l, (y - o[1]) / r / l];
  });
  for (const x of ["pointerup", "pointercancel"]) zone.addEventListener(x, () => ((o = null), (d = [0, 0]), envoie()));
  const envoie = () => { const l = d.map((x) => Math.round(x * 10) * 10), s = l.join(); if (s !== dit) (dit = s), k.dis({ r: "bande", a: "va", l }); }, id = setInterval(envoie, 60);
  k.fin(() => clearInterval(id));
  b.addEventListener("pointerdown", () => { if (b.classList.contains("vide")) return; b.classList.add("vide"), setTimeout(() => b.classList.remove("vide"), 1300), envoie(), tape(); });
  return [el("div", { class: "b-arene" }, zone, b)];
}
/** Held, one goes; let go, one is a piece of furniture. */
function frigo(k: Main, v0: P<"frigo">): Enfants {
  const { el } = k;
  if (v0.fini) return [el("div", { class: "milieu" }, k.toile((g, w, _, t) => tete(g, k.moi() ?? "loutre", w / 2, w / 2, w / 2, { t, joie: 1 }), true, "embleme petite"), el("h1", {}, v0.fini))];
  let v = 0;
  const b = el("button", { class: "b-tire b-pointe" }, "Tenez"), dit = (n: number) => { if (n !== v) (v = n), k.dis({ r: "bande", a: "va", v: n }), b.classList.toggle("va", !!n), (b.textContent = n ? "Chut…" : "Tenez"); }, bat = setInterval(() => v && k.vibre(6), 380);
  b.addEventListener("pointerdown", (e) => (b.setPointerCapture(e.pointerId), dit(1)));
  for (const x of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(x, () => dit(0));
  k.fin(() => (clearInterval(bat), dit(0)));
  suis(k, "frigo", (x) => { b.classList.toggle("vide", x.mot === "vu"); if (x.mot === "vu") k.vibre([120, 60, 120]), k.bip(140, 0.3, "sawtooth"), dit(0), (b.textContent = "Vu !"); else if (!v) b.textContent = "Tenez"; });
  return [b, el("small", { style: "text-align:center" }, "S’il ne ronfle plus, lâchez.")];
}
function assis(k: Main, v0: P<"assis">): Enfants {
  const { el } = k;
  if (v0.fini) return [el("div", { class: "milieu" }, k.toile((g, w, _, t) => tete(g, k.moi() ?? "loutre", w / 2, w / 2, w / 2, { t, joie: 1 }), true, "embleme petite"), el("h1", {}, v0.mot))];
  const b = el("button", { class: "b-tire", style: "background:#ffb347" }, "S’asseoir"), pose = (x: typeof v0) => { b.classList.toggle("vide", !!x.mot), (b.textContent = x.mot || "S’asseoir"), x.mot === "Trop tôt" ? k.vibre([120, 60, 120]) : x.mot && k.vibre(40); };
  b.addEventListener("pointerdown", () => { if (!b.classList.contains("vide")) k.vibre(20), k.dis({ r: "bande", a: "tire" }); });
  pose(v0), suis(k, "assis", pose);
  return [b, el("small", { style: "text-align:center" }, "Quand la musique s’arrête. Pas avant.")];
}
function pont(k: Main, v0: P<"pont">): Enfants {
  const { el } = k, bonne = v0.su[0] * 2 - 1 + v0.su[1];
  if (v0.moi) {
    let pris = false;
    const l = el("div", { class: "b-cotes" }, ...["Gauche", "Droite"].map((s, i) => { const no = String(v0.rang * 2 - 1 + i); const b = el("button", { class: "b-tire", style: `background:${i ? "#96d6ec" : "#d6aae8"}`, onclick: () => { if (pris) return; (pris = true), k.vibre(40), l.classList.add("fini"), b.classList.add("pris"), k.dis({ r: "bande", a: "pari", v: i }); } }, el("b", {}, no), el("small", {}, s)); return b; }));
    return k.vibre([40, 40, 40]), [el("h2", {}, "Laquelle tient ?"), l, el("small", { style: "text-align:center" }, v0.su[0] === v0.rang ? `Celle-là, vous la connaissez : la ${bonne}.` : "Demandez autour de vous.")];
  }
  const ici = v0.mot === "C’est la vôtre";
  if (ici) k.vibre([30, 50, 30]);
  return [el("div", { class: `milieu b-secret ${ici ? "ici" : ""}` }, el("p", {}, "La dalle qui tient"), el("h1", {}, String(bonne)), el("p", {}, `et pas la ${bonne + (v0.su[1] ? -1 : 1)}`), el("small", {}, ici ? "C’est maintenant. Dites-le. Ou pas." : v0.rang > v0.su[0] ? "Trop tard. Tout le monde le sait." : v0.rang ? "Personne d’autre ne le sait. Peut-être." : "Retenez. Vous direz ce que vous voudrez."))];
}
function devine(k: Main, v: P<"devine">): Enfants {
  const { el } = k, page = el("div", { class: "papier b-page" }, k.toile((g, w, h) => traits(g, v.l, 0, 0, w, h))), i = el("input", { type: "text", maxlength: 60, placeholder: "C’est…", autocomplete: "off", spellcheck: "false", enterkeyhint: "send", "aria-label": "Votre réponse" }) as HTMLInputElement;
  let parti = false;
  const ok = el("button", { class: "gros vert", onclick: () => { const mot = i.value.trim(); if (!mot || parti) return; (parti = true), i.blur(), k.vibre(20), k.dis({ r: "ecrit", mot }); } }, "C’est ça");
  i.addEventListener("keydown", (e) => e.key === "Enter" && ok.click());
  return [el("h2", {}, v.l.length ? "C’est quoi, ça ?" : "Rien. Inventez."), page, el("div", { class: "b-nom" }, i), ok];
}
function carton(k: Main, v0: P<"carton">): Enfants {
  const { el } = k, mot = el("h1", { class: "b-carton" }, v0.mot);
  suis(k, "carton", (x) => (mot.textContent = x.mot));
  return [el("small", { style: "text-align:center" }, "Sans un mot, sans un bruit"), el("div", { class: "milieu" }, mot), el("div", { class: "b-deux" }, el("button", { class: "gros", onclick: () => (k.vibre(12), k.dis({ r: "bande", a: "passe" })) }, "Passer"), el("button", { class: "gros vert", onclick: () => (k.vibre(30), k.dis({ r: "bande", a: "dit" })) }, "Trouvé !"))];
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
