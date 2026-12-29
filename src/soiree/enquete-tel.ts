// The case, in the hand: dice to throw, a house to walk through, something to open, a name and a tool to put forward, a card to show; and a notebook that is always there.
import { repos } from "./acteurs";
import { PASSAGE, type Affaire, type Carte } from "./affaire";
import { carte as dessine, limier, NOM_EV, type Ev } from "./evenements";
import { Fouille, imagesDe } from "./fouilles";
import { arme } from "./macabre";
import { charge, image as photo } from "./maison-dessin";
import type { Main } from "./mallette";
import { unite } from "./mises";
import { accord, maj, nomC, nomP, nomS, nomT } from "./mots-enquete";
import { buste, ENCRE, GENS } from "./pantins";
import { clamp, disc, max, min, sin, smooth, write, type G } from "./pinceau";
import type { Dossier, Vue } from "./vues";

type E = Extract<Vue, { t: "enquete" }>;
/** Ticked by hand; forgotten with the next case. */
let croix: { no: string; m: Map<string, "non" | "peut" | "oui"> } = { no: "", m: new Map() }, choisi: { cle: string; s: number; o: number } = { cle: "", s: -1, o: -1 };
const LISTES = [["s", 6, "Qui"], ["p", 9, "Où"], ["o", 6, "Avec quoi"]] as const;
const piece = (g: G, a: Dossier, p: number, w: number, h: number, z = 1) => { const im = photo(`crime-piece-${a.pieces[p]}`); if (!im) return void ((g.fillStyle = "#4a2f7a"), g.fillRect(0, 0, w, h)); const k = max(w / 1200, h / 785) * z; g.drawImage(im, (w - 1200 * k) / 2, h - 785 * k, 1200 * k, 785 * k); };
const court = (s: string) => maj(s.replace(/^(la salle |la |le |l’)/, (m) => (m === "la salle " ? "salle " : ""))).replace(/(pharma|cuisi|tronçon|biblio|violo|chirur|buan)(?=[a-zè]{4})/i, "$1\u00ad");
export function enquete(k: Main, v: E) {
  const { el, toile, dis } = k, A = v.a as never as Affaire, cle = `${v.a.no}.${v.a.pieces.join()}`, gros = (s: string, f: () => void, c = "", off = false) => { const b = el("button", { class: `gros ${c}`, onclick: () => ((b.disabled = true), k.vibre(14), f()) }, s); b.disabled = off; return b; };
  if (croix.no !== cle) croix = { no: cle, m: new Map() };
  void charge(imagesDe(v.a)); let etat = v; const suit: (() => void)[] = [];
  k.suivre((x) => { etat = x as E; suit.forEach((f) => f()); });
  const mort = (s: number) => etat.morts.includes(s), tete = (g: G, s: number, x: number, y: number, r: number, t: number) => buste(g, GENS[v.a.gens[s]], x, y, r, t + s, { mort: mort(s), sang: mort(s) ? 1 : 0 }, mort(s) ? "#7a1420" : "#4a2f7a");
  const image = (c: string) => (g: G, w: number, h: number, t = 0) => { const i = +c[1]; c[0] === "s" ? tete(g, i, w / 2, h / 2, min(w, h) * 0.48, t) : c[0] === "p" ? piece(g, v.a, i, w, h, 1.1) : arme(g, v.a.trucs[i], w / 2, h / 2, min(w, h) * 0.96); };
  const grande = (c: Carte | null, cl = "carte-g") => { let de = -1; return toile((g, w, h, t) => { de < 0 && (de = t); const u = clamp((t - de) * 2.4), f = -Math.cos(Math.PI * smooth(u)), W = min(w * 0.94, h / 1.46); g.save(), g.translate(w / 2, h / 2), dessine(g, A, c, W, t, c ? f : -1), g.restore(); }, true, cl); };
  /** All of it, small: what one holds, what one has seen, what one supposes. */
  const carnet = (plein = true) => {
    const info = el("p", { class: "info" }, "Touchez : barré, peut-être, sûr."), boite = el("div", { class: "casiers" }), liste = el("div", { class: "depots" });
    const peint = () => {
      boite.replaceChildren(...LISTES.map(([l, n, titre]) => el("div", { class: `bloc ${l}` }, el("b", {}, titre), el("div", { class: "casier" }, ...Array.from({ length: n }, (_, i) => {
        const id = l + i, sur = etat.sues.includes(id), mien = etat.main.includes(id), st = () => (sur ? "non" : (croix.m.get(id) ?? "")), b = el("button", { class: `jeton ${l} ${st()}${mien ? " mien" : ""}`, onclick: () => { if (!sur) { const q = croix.m.get(id); q === "oui" ? croix.m.delete(id) : croix.m.set(id, q === "peut" ? "oui" : q ? "peut" : "non"), (b.className = `jeton ${l} ${st()}`), k.bip(q === "non" ? 520 : q ? 760 : 300, 0.05); } info.textContent = `${maj(nomC(A, id))}${mien ? " : dans vos cartes" : sur ? ` : ${accord(A, id)}` : { non: " : barré", peut: " : peut-être", oui: " : c’est ça", "": "" }[st()] ?? ""}`; } }, toile(image(id))); b.setAttribute("aria-label", nomC(A, id)); return b;
      })))));
      const noms = (s: number) => (s < 2 ? (s === v.moi ? "Vous" : "L’autre") : s === 2 ? "Marcel" : "Le Majordome");
      liste.replaceChildren(...(etat.lignes.length || etat.indices.length ? [...etat.indices.map((x) => el("p", { class: "depot indice" }, x)).reverse(), ...[...etat.lignes].reverse().map((l) => el("p", { class: "depot" }, el("b", {}, `${noms(l.q)} : `), `${nomS(A, l.h[0])}, ${nomP(A, l.h[1])}, ${nomT(A, l.h[2])}. `, el("i", {}, l.r < 0 ? "Personne n’a rien montré." : l.c ? `${noms(l.r)} : ${nomC(A, l.c)}.` : `${noms(l.r)} ${l.r === v.moi || (!etat.duel && l.r < 2) ? "avez" : "a"} montré une carte.${l.p.length ? ` ${l.p.map(noms).join(", ")} : rien.` : ""}`)))] : [el("p", { class: "aide" }, "Rien pour l’instant.")]));
    };
    peint(), void charge(imagesDe(v.a)).then(() => boite.isConnected && peint()); let avant = ""; suit.push(() => { const s = `${etat.sues.length}.${etat.lignes.length}.${etat.indices.length}.${etat.morts.length}`; if (s !== avant) (avant = s), peint(); });
    return el("div", { class: "corps c-carnet" }, boite, info, plein && liste);
  };
  const main = () => el("div", { class: "eventail" }, ...v.main.map((c) => { const q = el("div", { class: `mini ${c[0]}` }, toile(image(c)), el("span", {}, court(nomC(A, c)))); return q; }));
  if (v.ph === "regarde") {
    const h = el("h2", { class: "consigne" }, v.mot); suit.push(() => (h.textContent = etat.mot));
    // Before the first turn there is nothing to note down: the wall has the floor.
    if (!v.tour) return [el("div", { class: "milieu" }, toile((g, w, h_, t) => limier(g, k.moi()!, w / 2, h_ * 0.95, h_ / 262, t, repos(t)), true, "embleme"), h), passer()];
    return [h, main(), carnet(), v.mot && passer()];
  }
  function passer() { const b = el("button", { class: "petit", onclick: () => ((b.disabled = true), (b.textContent = "On attend l’autre"), dis({ r: "enquete", a: "passe" })) }, "Passer"); return b; }
  if (v.ph === "tour") {
    const des = v.peut.includes("des"), fin = v.peut.includes("fin"); return [el("h2", {}, fin ? "Et maintenant ?" : "À vous"), main(), carnet(false), el("div", { class: "bas" },
      des && gros("Lancer les dés", () => (k.vibre([12, 30, 12, 30, 20]), dis({ r: "enquete", a: "des" })), "or"), v.peut.includes("passage") && gros(`Passage secret : ${nomP(A, PASSAGE[v.ici])}`, () => dis({ r: "enquete", a: "passage" }), "nuit"), v.peut.includes("reste") && gros(`Rester : ${nomP(A, v.ici)}`, () => dis({ r: "enquete", a: "reste" }), "nuit"),
      fin && gros("Au suivant", () => dis({ r: "enquete", a: "fin" }), "or"), v.peut.includes("accuse") && gros("J’accuse !", () => dis({ r: "enquete", a: "accuse" }), "rose"))];
  }
  if (v.ph === "ou") {
    let vise = -1; const b = gros("On y va", () => dis({ r: "enquete", a: "va", c: String(vise) }), "or", true), plan = el("div", { class: "maquette" }, ...v.a.pieces.map((_, p) => { const ok = v.libres.includes(p), q = el("button", { class: "piece", onclick: () => ((vise = p), k.bip(420 + p * 30, 0.05), [...plan.children].forEach((x, i) => x.classList.toggle("on", i === p)), (b.disabled = false), (b.textContent = maj(nomP(A, p)))) }, toile((g, w, h, t) => { piece(g, v.a, p, w, h, 1.12); v.la.forEach((l, i) => { if (l === p) disc(g, w * (0.26 + 0.24 * i), h * 0.7, h * 0.15 + (l === v.ici && i === v.qui ? 1.5 * sin(t * 5) : 0)), (g.fillStyle = ["#ff9a3a", "#5ab0e0", "#ff7fa3"][i]), g.fill(), (g.strokeStyle = ENCRE), (g.lineWidth = 3), g.stroke(); }); }, true), el("span", {}, court(nomP(A, p))), v.sues.includes(`p${p}`) ? el("i", { class: "vu" }) : v.fouilles.includes(p) && el("i", { class: "fait" })); q.disabled = !ok; return q; })) as HTMLElement;
    return [el("h2", {}, "Quelle pièce ?"), plan, el("p", { class: "aide" }, "Barrée : innocentée. Point : déjà fouillée."), carnet(false), b];
  }
  if (v.ph === "fouille") return fouille(k, v);
  if (v.ph === "qui") {
    const c0 = `${cle}.${v.tour}.${v.qui}`; if (choisi.cle !== c0) choisi = { cle: c0, s: -1, o: -1 }; const p = v.h[1], phrase = el("p", { class: "phrase" }), b = gros("Voyons ça", () => dis({ r: "enquete", a: "demande", h: [choisi.s, choisi.o] }), "or"), etats: (() => void)[] = [];
    const rang = (l: "s" | "o") => el("div", { class: "rangee" }, ...[0, 1, 2, 3, 4, 5].map((i) => { const id = l + i, q = el("button", { onclick: () => (l === "s" ? (choisi.s = i) : (choisi.o = i), k.bip(500 + i * 40, 0.05), peint()) }, toile(image(id)), el("span", {}, court(nomC(A, id)))); etats.push(() => (q.className = `jeton ${l} ${v.sues.includes(id) ? "non" : (croix.m.get(id) ?? "")}${(l === "s" ? choisi.s : choisi.o) === i ? " pris" : ""}`)); q.setAttribute("aria-label", nomC(A, id)); return q; }));
    const peint = () => (etats.forEach((f) => f()), (phrase.textContent = `${choisi.s < 0 ? "Qui ?" : maj(nomS(A, choisi.s))}, ${nomP(A, p)}, ${choisi.o < 0 ? "avec quoi ?" : nomT(A, choisi.o)}`), (b.disabled = choisi.s < 0 || choisi.o < 0)), l = [rang("s"), rang("o")]; peint();
    return [el("h2", {}, maj(nomP(A, p))), el("div", { class: "corps c-accuse" }, ...l, phrase, el("div", { class: "ressort" }), b)];
  }
  if (v.ph === "montre") return [el("h2", {}, v.geste === "donne" ? "Une carte à faire passer" : v.choix.length > 1 ? "Laquelle montrer ?" : "Il faut la montrer"), el("p", { class: "aide" }, `Seulement pour ${v.mot}.`), el("div", { class: `mains n${min(6, v.choix.length)}` }, ...v.choix.map((c) => { const b = el("button", { class: "choisir", onclick: () => (k.vibre(16), [...b.parentElement!.children].forEach((x) => ((x as HTMLButtonElement).disabled = true)), dis({ r: "enquete", a: "montre", c })) }, grande(c)); b.setAttribute("aria-label", nomC(A, c)); return b; }))];
  if (v.ph === "carte") return [el("h2", {}, v.de), grande(v.carte, "carte-seule"), el("p", { class: "aide" }, `${maj(nomC(A, v.carte))} : ${accord(A, v.carte)}. C’est noté.`)];
  if (v.ph === "espion") {
    const dit = el("h2", { class: "consigne" }, `${v.mot} montre une carte`), b = gros(`Espionner : une ${unite(v.a.mode, 1)}`, () => dis({ r: "enquete", a: "ev", c: "oui" }), "rose"); suit.push(() => { if (etat.carte) (dit.textContent = { s: "C’est un suspect.", p: "C’est une pièce.", o: "C’est une arme." }[etat.carte[0]] ?? ""), k.vibre(20); }); return [dit, carnet(), b];
  }
  if (v.ph === "ev") return evenement(k, v, suit, () => etat, gros);
  // --- Who, where, with what: to sign ---
  const phrase = el("p", { class: "phrase" }), b = el("button", { class: "gros or", onclick: () => (k.vibre([20, 30, 40]), dis({ r: "enquete", a: "signe" })) }), etats: (() => void)[] = [];
  const l = LISTES.map(([x, n], q) => el("div", { class: `rangee r-${x}` }, ...Array.from({ length: n }, (_, i) => { const id = x + i, c = el("button", { onclick: () => (k.bip(500 + q * 90, 0.05), dis({ r: "enquete", a: "choisit", h: [q, i] })) }, toile(image(id)), el("span", {}, court(nomC(A, id)))); etats.push(() => ((c.className = `jeton ${x} ${etat.sues.includes(id) ? "non" : (croix.m.get(id) ?? "")}${etat.acc[q] === i ? " pris" : ""}`), (c.disabled = etat.duel && etat.signe))); c.setAttribute("aria-label", nomC(A, id)); return c; })));
  const peint = () => (etats.forEach((f) => f()), (phrase.textContent = etat.acc.every((x) => x < 0) ? "Qui ? Où ? Avec quoi ?" : etat.acc.map((x, q) => (x < 0 ? ["Qui ?", "où ?", "avec quoi ?"][q] : q ? [nomS, nomP, nomT][q](A, x) : maj(nomS(A, x)))).join(", ")), (b.disabled = etat.acc.some((x) => x < 0)), (b.textContent = etat.signe ? (etat.duel ? "Signé" : "On attend l’autre") : "J’accuse !"), (b.className = `gros ${etat.signe ? "vert" : "or"}`)); peint(), suit.push(peint);
  return [el("h2", {}, "J’accuse…"), el("div", { class: "corps c-accuse" }, ...l, phrase, el("div", { class: "ressort" }), b, v.peut.includes("fin") && el("button", { class: "petit", onclick: () => dis({ r: "enquete", a: "fin" }) }, "Finalement, non"))];
}
/** Five things a thumb can do in a haunted house: answer, hold on, let go, jump, and not move at all. */
function evenement(k: Main, v: E, suit: (() => void)[], lire: () => E, gros: (s: string, f: () => void, c?: string) => HTMLElement) {
  const { el, dis } = k, ev = v.ev as Ev, h = el("h2", { class: "consigne" }), dit = (c: string) => dis({ r: "enquete", a: "ev", c });
  if (ev === "telephone") return [el("div", { class: "milieu" }, k.toile((g, w, h_, t) => { const b = sin(t * 50) * (sin(t * 4) > -0.2 ? 1 : 0); g.save(), g.translate(w / 2 + b * 5, h_ / 2), g.rotate(b * 0.1), g.scale(h_ / 190, h_ / 190); (g.lineJoin = "round"), (g.fillStyle = "#241a2e"), (g.strokeStyle = "#ffcf3f"), (g.lineWidth = 5), g.beginPath(), g.moveTo(-70, 50), g.quadraticCurveTo(-56, -24, -30, -28), g.lineTo(30, -28), g.quadraticCurveTo(56, -24, 70, 50), g.closePath(), g.fill(), g.stroke(), disc(g, 0, 16, 24), (g.fillStyle = "#fff1d6"), g.fill(), g.translate(0, -46), g.rotate(b * 0.14), g.beginPath(), g.roundRect ? g.roundRect(-74, -12, 148, 24, 12) : g.rect(-74, -12, 148, 24), (g.fillStyle = "#241a2e"), g.fill(), g.stroke(), g.restore(); }, true, "embleme"), el("h2", {}, "Ça sonne")), el("div", { class: "bas" }, gros(`Décrocher : une ${unite(v.a.mode, 1)}`, () => dit("oui"), "or"), gros("Laisser sonner", () => dit("non"), "nuit"))];
  // Hold; keep still; or jump.
  let bas = false, x0 = 0, y0 = 0, parti = false, de = performance.now(), avant = v.geste; const mots: Record<string, string> = { tiens: "Tenez pour tirer la carte", attention: "Il bouge…", fige: ev === "sieste" ? "Lâchez !" : "Ne bougez plus", pose: "Posez le doigt. Et plus un geste.", attends: "Quand il tombe, touchez", saute: "Sautez !" }; h.textContent = mots[v.geste] ?? NOM_EV[ev];
  const c = k.toile((g, w, h_, t) => {
    const e = lire(), G_ = e.geste, u = (performance.now() - de) / 1000, rouge = G_ === "saute" || (G_ === "fige" && ev === "sieste"), r = min(w, h_) * 0.34, bat = 1 + 0.05 * sin(t * (G_ === "fige" ? 9 : 4)); (g.fillStyle = rouge ? "#c1121f" : G_ === "fige" ? "#0d0616" : "#2a1540"), g.fillRect(0, 0, w, h_);
    if (G_ === "fige" && ev === "rodeur") for (const s of [-1, 1]) disc(g, w / 2 + s * w * 0.13, h_ * 0.16, w * 0.07, w * 0.045 * smooth(u * 2), s * 0.3), (g.fillStyle = "#ff2a38"), g.fill(), disc(g, w / 2 + s * w * 0.13 + 4 * sin(t), h_ * 0.16, w * 0.017), (g.fillStyle = "#12001c"), g.fill();
    disc(g, w / 2, h_ * 0.56, r * bat * (bas ? 0.92 : 1)), (g.fillStyle = rouge ? "#ffcf3f" : bas ? "#5fd08a" : "#7a4fb0"), g.fill(), (g.strokeStyle = ENCRE), (g.lineWidth = 8), g.stroke(); write(g, rouge ? (ev === "sieste" ? "Lâchez !" : "Sautez !") : ev === "lustre" ? "Attendez" : bas ? (G_ === "fige" ? "Chut" : "Doucement") : "Ici", w / 2, h_ * 0.565, { size: min(56, r * 0.4), w: r * 1.7, rows: 1, color: rouge ? ENCRE : "#fff" });
  }, true, "fouille");
  c.addEventListener("pointerdown", (x) => { x.preventDefault(), c.setPointerCapture?.(x.pointerId), (bas = true), (x0 = x.clientX), (y0 = x.clientY), k.vibre(12), dit("1"); }), c.addEventListener("pointermove", (x) => { if (bas && !parti && lire().geste === "fige" && ev === "rodeur" && Math.hypot(x.clientX - x0, x.clientY - y0) > 26) (parti = true), k.vibre([60, 30, 90]), dit("bouge"); }); for (const n of ["pointerup", "pointercancel"] as const) c.addEventListener(n, () => { if (bas) (bas = false), dit("0"); });
  suit.push(() => { const g = lire().geste; if (g !== avant) (avant = g), (de = performance.now()), (h.textContent = mots[g] ?? NOM_EV[ev]), k.vibre(g === "saute" ? 90 : g === "attention" ? [10, 40, 10] : 24); }); return [h, c];
}
/** Something to open, then something to take out: the card is in there. The wall shows the same. */
function fouille(k: Main, v: E) {
  const F = new Fouille(v.a, v.ici, v.dessin), h2 = k.el("h2", { class: "geste" }, F.mot); let doigt = { x: 0, y: 0, b: false }, avant = performance.now(), envoi = 0, dernier = "", dit = false;
  const parle = (c = "") => k.dis({ r: "enquete", a: "geste", h: F.etat(), ...(c ? { c } : {}) });
  const c = k.toile((g, w, h, t) => {
    const n = performance.now(), dt = min(0.05, (n - avant) / 1000); avant = n; const s = F.touche(doigt.x, doigt.y, doigt.b, dt);
    if (s) (dernier = s), k.vibre(s === "trouve" || s === "arrache" ? [18, 24, 40] : 9); if (F.mot !== h2.textContent) h2.textContent = F.mot;
    if (!F.fini || dernier) if ((envoi += dt) > 0.12 || dernier === "trouve" || (dernier && envoi > 0.05)) parle(dernier), (envoi = 0), (dernier = "");
    if (F.fini && !dit && n - F.quand > 900) (dit = true), k.dis({ r: "enquete", a: "trouve" }); F.dessine(g, w, h, t);
  }, true, "fouille");
  const suitD = (x: PointerEvent, b: boolean) => { const r = c.getBoundingClientRect(), q = 480 / min(r.width, r.height); doigt = { x: clamp((x.clientX - r.left - r.width / 2) * q, -300, 300), y: clamp((x.clientY - r.top - r.height / 2) * q, -300, 300), b }; };
  c.addEventListener("pointerdown", (x) => { x.preventDefault(), c.setPointerCapture?.(x.pointerId), suitD(x, true); }), c.addEventListener("pointermove", (x) => doigt.b && suitD(x, true)); for (const n of ["pointerup", "pointercancel"] as const) c.addEventListener(n, (x) => { suitD(x, false), (F.b = false); });
  return [h2, c];
}
