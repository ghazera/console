// The case, in the hand: the house to choose from, something to scrape, pull or cut open, faces that answer, a notebook, and an accusation.
import { PIECES, type Affaire } from "./affaire";
import { limier } from "./demeure";
import { Fouille, imagesDe, vignette } from "./fouilles";
import { arme } from "./macabre";
import { charge, image as photo } from "./maison-dessin";
import type { Main } from "./mallette";
import { allure, flou as nomFlou, FLOU, matiere, maj, nomP, nomS, nomT } from "./mots-enquete";
import { buste, ENCRE, GENS, mare, SANG, type Pose } from "./pantins";
import { clamp, disc, lerp, max, min, sin, smooth, write, type G } from "./pinceau";
import type { Dossier, Vue } from "./vues";

type E = Extract<Vue, { t: "enquete" }>;
/** Ticked by hand; forgotten with the next case. */
let croix: { no: string; m: Map<string, "non" | "oui"> } = { no: "", m: new Map() }, onglet: "manoir" | "carnet" = "manoir", choisie = -1, tourVu = 0;
const LISTES = ["s", "p", "o"] as const, SOLS = { carrelage: "carrelage", parquet: "parquet", pierre: "pierre" };
const piece = (g: G, a: Dossier, p: number, w: number, h: number, z = 1) => { const im = photo(`crime-piece-${a.pieces[p]}`); if (!im) return void ((g.fillStyle = "#4a2f7a"), g.fillRect(0, 0, w, h)); const k = max(w / 1200, h / 785) * z; g.drawImage(im, (w - 1200 * k) / 2, h - 785 * k, 1200 * k, 785 * k); };
export function enquete(k: Main, v: E) {
  const { el, toile, dis } = k, A = v.a as never as Affaire, cle = `${v.a.no}.${v.a.victime}`, gros = (s: string, f: () => void, c = "") => el("button", { class: `gros ${c}`, onclick: f }, s);
  if (croix.no !== cle) (croix = { no: cle, m: new Map() }), (onglet = "manoir"), (choisie = -1), (tourVu = 0);
  void charge(imagesDe(v.a));
  let etat = v;
  const pose = (s: number, o: Pose = {}): Pose => ({ ivre: s === v.a.flou ? (v.a.mode === "nuage" ? "nuage" : "verre") : null, sans: s === etat.manchot ? ["bras"] : undefined, mort: s === etat.mort, sang: s === etat.mort ? 1 : 0, ...o });
  const tete = (g: G, s: number, x: number, y: number, r: number, t: number, o: Pose = {}) => buste(g, GENS[v.a.gens[s]], x, y, r, t + s, pose(s, o), s === etat.mort ? "#7a1420" : s === v.a.flou ? "#3f7a5a" : "#4a2f7a");
  if (v.ph === "regarde") {
    const b = el("button", { class: "petit", onclick: () => ((b.disabled = true), (b.textContent = "On attend l’autre"), dis({ r: "enquete", a: "passe" })) }, "Passer"), h = el("h2", {}, v.mot);
    k.suivre((x) => { h.textContent = (x as E).mot; });
    return [el("div", { class: "milieu" }, toile((g, w, h_, t) => limier(g, k.moi()!, w / 2, h_ * 0.95, h_ / 250, t, { fait: "note" }), true, "embleme"), h), b];
  }
  if (v.ph === "route") return [el("div", { class: "milieu" }, toile((g, w, h, t) => (piece(g, v.a, v.cible[0] === "p" ? +v.cible[1] : v.ici[+v.cible[1]], w, h), limier(g, k.moi()!, w * (0.12 + 0.76 * min(1, t / 1.8)), h * 0.95, h / 320, t, { marche: t < 1.8 ? 2.2 : 0 })), true, "scene"), el("h2", {}, v.cible[0] === "p" ? maj(nomP(A, +v.cible[1])) : maj(nomS(A, +v.cible[1]))))];
  if (v.ph === "fouille") return fouille(k, v);
  if (v.ph === "dit") {
    const s = v.cible[0] === "s" ? +v.cible[1] : -1, p = el("p", { class: "paroles" }), flou = s >= 0 && s === v.a.flou && s !== v.mort;
    const debut = performance.now(), dure = min(2600, v.texte.length * 24), ecrit = () => { const u = min(1, (performance.now() - debut) / dure); p.textContent = v.texte.slice(0, Math.ceil(v.texte.length * u)); if (u < 1 && p.isConnected !== false) id = requestAnimationFrame(ecrit); };
    let id = requestAnimationFrame(ecrit);
    k.fin(() => cancelAnimationFrame(id)), k.vibre(14);
    return [
      toile((g, w, h, t) => (s >= 0 ? tete(g, s, w / 2, h / 2, min(w, h) * 0.48, t, { parle: s !== v.mort && performance.now() - debut < dure + 400 ? 1 : 0 }) : vignette(g, v.a, v.dessin, w / 2, h / 2, min(w, h) * 0.48, t)), true, "temoin"),
      el("h2", {}, s < 0 ? "Trouvé" : s === v.mort ? `${maj(nomS(A, s))}, en morceaux` : maj(nomS(A, s))), flou && el("p", { class: "flou" }, `${maj(nomFlou(A, s))}. ${FLOU[v.a.mode][1]}`), p, el("div", { class: "ressort" }),
      el("div", { class: "bas" }, v.plus && gros(`${s < 0 ? "Fouiller encore" : s === v.mort ? "L’autre poche" : "Insister"} : ${v.plus}`, () => dis({ r: "enquete", a: "paye" }), "rose"), gros("C’est noté", () => dis({ r: "enquete", a: "note" }), "or")),
    ];
  }
  if (v.ph === "choix" && v.tour !== tourVu) (tourVu = v.tour), (onglet = "manoir"), (choisie = -1);
  if (v.ph === "pret") onglet = "carnet";
  if (v.ph === "accuse" && tourVu !== 99) (tourVu = 99), (onglet = "manoir");
  // --- House, notebook, accusation: one page, two tabs ---
  const corps = el("div", { class: "corps" }), nomA = v.ph === "accuse" ? "J’accuse" : "La maison", tabs = v.ph === "pret" ? null : el("div", { class: "onglets" }, ...(["manoir", "carnet"] as const).map((o) => el("button", { onclick: () => ((onglet = o), peint()) }, o === "manoir" ? nomA : "Carnet")));
  function carte() {
    const plan = el("div", { class: "maquette" }, ...v.a.pieces.map((_, p) => {
      const la = v.a.gens.map((_, s) => s).filter((s) => etat.ici[s] === p);
      return el("button", { class: `piece${choisie === p ? " on" : ""}`, onclick: () => ((choisie = p), k.bip(420 + p * 40, 0.05), peint()) }, toile((g, w, h, t) => {
        piece(g, v.a, p, w, h, 1.12); const r = min(w * 0.18, h * 0.23);
        la.forEach((s, i) => tete(g, s, w * (la.length < 2 ? 0.5 : 0.2 + (0.6 * i) / (la.length - 1)), h - r - 4, r, t));
        if (etat.autre === `p${p}` || (etat.autre[0] === "s" && etat.ici[+etat.autre[1]] === p)) (g.strokeStyle = "#5ab0e0"), (g.lineWidth = 5), g.strokeRect(3, 3, w - 6, h - 6);
      }, true), el("span", {}, maj(nomP(A, p).replace(/^(la salle |la |le )/, (m) => (m === "la salle " ? "Salle " : "")))));
    }));
    if (choisie < 0) return [plan, el("div", { class: "ressort" }), el("h2", { class: "consigne" }, "Quelle pièce ?"), el("p", { class: "aide" }, etat.autre ? `L’autre va ${etat.autre[0] === "p" ? "fouiller" : "voir"} : ${etat.autre[0] === "p" ? nomP(A, +etat.autre[1]) : nomS(A, +etat.autre[1])}.` : "Une fouille ou une question par tour."), el("div", { class: "ressort" })];
    const la = v.a.gens.map((_, s) => s).filter((s) => etat.ici[s] === choisie), vu = (c: string) => etat.faits.includes(c), pris = (c: string) => etat.autre === c;
    const bouton = (c: string, s: string, dessin: (g: G, w: number, h: number, t: number) => void) => el("button", { class: "acte", disabled: pris(c), onclick: (e: Event) => ((e.currentTarget as HTMLButtonElement).disabled = true, k.vibre(12), dis({ r: "enquete", a: "va", c })) }, toile(dessin, true), el("span", {}, s), el("small", {}, pris(c) ? "Déjà pris" : vu(c) ? "Déjà vu" : ""));
    return [plan, el("div", { class: "actes" }, bouton(`p${choisie}`, "Fouiller", (g, w, h, t) => limier(g, k.moi()!, w / 2, h * 0.95, h / 262, t, { fait: "fouille" })), ...la.map((s) => bouton(`s${s}`, s === etat.mort ? "Vider ses poches" : maj(nomS(A, s)), (g, w, h, t) => tete(g, s, w / 2, h / 2, min(w, h) * 0.49, t))))];
  }
  const nom = (l: string, i: number) => (l === "s" ? nomS : l === "p" ? nomP : nomT)(A, i), image = (l: string, i: number) => (g: G, w: number, h: number, t = 0) => (l === "s" ? tete(g, i, w / 2, h / 2, min(w, h) * 0.48, t) : l === "p" ? piece(g, v.a, i, w, h, 1.1) : arme(g, v.a.trucs[i], w / 2, h / 2, min(w, h) * 0.98));
  const detail = (l: string, i: number) => `${maj(nom(l, i))} : ${l === "s" ? allure(A, i) : l === "p" ? `${SOLS[PIECES[v.a.pieces[i]]]}, ${i < 3 ? "à l’étage" : "en bas"}` : matiere(v.a.trucs[i])}`;
  function carnet() {
    const info = el("p", { class: "info" }, "Touchez pour barrer, encore pour entourer."), casier = el("div", { class: "casier" }, ...LISTES.flatMap((l) => [0, 1, 2, 3, 4, 5].map((i) => {
      const id = l + i, b = el("button", { class: `jeton ${l} ${croix.m.get(id) ?? ""}`, onclick: () => { const q = croix.m.get(id); q === "oui" ? croix.m.delete(id) : croix.m.set(id, q ? "oui" : "non"), (b.className = `jeton ${l} ${croix.m.get(id) ?? ""}`), (info.textContent = detail(l, i)), k.bip(q === "non" ? 760 : 300, 0.05); } }, toile(image(l, i)));
      b.setAttribute("aria-label", nom(l, i));
      return b;
    }))), liste = el("div", { class: "depots" }, ...(etat.notes.length ? [...etat.notes].reverse().map((n) => el("div", { class: `depot${n.flou ? " trouble" : ""}` }, toile((g, w, h) => (n.q >= 0 ? tete(g, n.q, w / 2, h / 2, min(w, h) * 0.48, 0.4, { mort: false, sang: 0 }) : n.d === "ensemble" ? (mare(g, w / 2, h * 0.6, w * 0.4, 3, 0.7), disc(g, w / 2, h / 2, 3)) : vignette(g, v.a, n.d, w / 2, h / 2, min(w, h) * 0.48))), el("p", {}, n.q >= 0 && el("b", {}, `${maj(nomS(A, n.q))}${n.flou ? `, ${nomFlou(A, n.q)}` : ""} `), n.dit))) : [el("p", { class: "aide" }, "Rien pour l’instant.")]));
    return [casier, info, liste];
  }
  function accusation() {
    return [...LISTES.map((l, q) => el("div", { class: "rangee" }, ...[0, 1, 2, 3, 4, 5].map((i) => el("button", { class: `jeton ${l} ${croix.m.get(l + i) === "non" ? "non" : ""}${etat.acc[q] === i ? " pris" : ""}`, disabled: etat.duel && etat.signe, onclick: () => (k.bip(500 + q * 90, 0.05), dis({ r: "enquete", a: "choisit", h: [q, i] })) }, toile(image(l, i)))))), el("p", { class: "phrase" }, etat.acc.map((x, q) => (x < 0 ? ["Qui", "où", "avec quoi"][q] + " ?" : q ? nom(LISTES[q], x) : maj(nom("s", x)))).join(", ")), el("div", { class: "ressort" }), gros(etat.signe ? "On attend l’autre" : "J’accuse !", () => (k.vibre([20, 30, 40]), dis({ r: "enquete", a: "accuse" })), etat.signe ? "vert" : "or")];
  }
  const pages = { manoir: v.ph === "accuse" ? accusation : carte, carnet };
  function peint() {
    tabs && [...tabs.children].forEach((b, i) => b.setAttribute("aria-pressed", String((i ? "carnet" : "manoir") === onglet)));
    corps.className = `corps ${onglet === "carnet" ? "c-carnet" : v.ph === "accuse" ? "c-accuse" : "c-carte"}`;
    corps.replaceChildren(...pages[onglet]().filter(Boolean) as Node[]);
    const b = corps.querySelector<HTMLButtonElement>(".c-accuse > .gros"); if (b) b.disabled = etat.acc.some((x) => x < 0);
  }
  // Pictures land after the page: what does not move is drawn again.
  peint(), void charge(imagesDe(v.a)).then(() => corps.isConnected && peint());
  k.suivre((x) => { const y = x as E, bouge = y.autre !== etat.autre || y.acc.join() !== etat.acc.join() || y.signe !== etat.signe || y.notes.length !== etat.notes.length; etat = y; if (bouge) peint(); });
  return [tabs, v.ph === "pret" && el("p", { class: "aide" }, "L’autre n’a pas fini."), corps];
}
/** Something to open, then something to take out. The wall shows the same. And when somebody comes in, the finger goes up. */
function fouille(k: Main, v: E) {
  const F = new Fouille(v.a, +v.cible[1], v.dessin), h2 = k.el("h2", { class: "geste" }, F.mot); let e = v, doigt = { x: 0, y: 0, b: false }, avant = performance.now(), envoi = 0, dernier = "", dit = false, depuis = 0;
  const parle = (c = "") => k.dis({ r: "enquete", a: "geste", h: F.etat(), ...(c ? { c } : {}) });
  const c = k.toile((g, w, h, t) => {
    const n = performance.now(), dt = min(0.05, (n - avant) / 1000); avant = n;
    // While it is in the room, nothing moves forward: only the finger counts.
    const s = e.ombre ? "" : F.touche(doigt.x, doigt.y, doigt.b, dt); if (e.ombre) F.b = doigt.b;
    if (s) (dernier = s), k.vibre(s === "trouve" || s === "arrache" ? [18, 24, 40] : 9);
    if (F.mot !== h2.textContent && !e.ombre) h2.textContent = F.mot;
    if (!F.fini || dernier) if ((envoi += dt) > 0.12 || dernier === "trouve" || (dernier && envoi > 0.05)) parle(dernier), (envoi = 0), (dernier = "");
    if (F.fini && !dit && n - F.quand > 900 && !e.ombre) (dit = true), k.dis({ r: "enquete", a: "trouve" });
    F.dessine(g, w, h, t);
    if (e.ombre) {
      const u = smooth((n - depuis) / 260), rate = e.ombre === 3; (g.fillStyle = rate ? `rgba(193,18,31,${0.86 * u})` : `rgba(8,0,18,${0.84 * u})`), g.fillRect(0, 0, w, h);
      if (!rate) for (const q of [-1, 1]) disc(g, w / 2 + q * w * 0.13, h * 0.3, w * 0.075 * (0.7 + 0.3 * u), w * 0.05 * (1 + 0.1 * sin(t * 3)), q * 0.3), (g.fillStyle = "#ff2a38"), g.fill(), disc(g, w / 2 + q * w * 0.13, h * 0.3, w * 0.018), (g.fillStyle = "#12001c"), g.fill();
      else for (let q = 0; q < 3; q++) (g.strokeStyle = ENCRE), (g.lineWidth = 20), (g.lineCap = "round"), g.beginPath(), g.moveTo(w * 0.1, h * (0.12 + 0.2 * q)), g.lineTo(lerp(w * 0.1, w * 0.92, u), h * (0.2 + 0.24 * q)), g.stroke(), (g.strokeStyle = SANG), (g.lineWidth = 11), g.stroke();
      write(g, rate ? "Trop tard" : doigt.b ? "Lâchez tout !" : "Ne touchez à rien", w / 2, h * 0.62 + (doigt.b && !rate ? 3 * sin(t * 40) : 0), { size: min(54, w * 0.135), w: w - 26, rows: 2, color: doigt.b || rate ? "#ffcf3f" : "#fff1d6" });
      if (rate) write(g, k.moi() ? (v.a.mode === "nuage" ? "Une taffe" : "Une gorgée") : "", w / 2, h * 0.76, { size: min(38, w * 0.1), w: w - 26, rows: 1 });
    }
  }, true, "fouille");
  const suit = (x: PointerEvent, b: boolean) => { const r = c.getBoundingClientRect(), q = 480 / min(r.width, r.height); doigt = { x: clamp((x.clientX - r.left - r.width / 2) * q, -300, 300), y: clamp((x.clientY - r.top - r.height / 2) * q, -300, 300), b }; };
  c.addEventListener("pointerdown", (x) => { x.preventDefault(), c.setPointerCapture?.(x.pointerId), suit(x, true); if (e.ombre) parle(); }), c.addEventListener("pointermove", (x) => doigt.b && suit(x, true));
  for (const n of ["pointerup", "pointercancel"] as const) c.addEventListener(n, (x) => { suit(x, false), (F.b = false); if (e.ombre) parle(); });
  k.suivre((x) => { const y = x as E; if (y.ombre !== e.ombre) { depuis = performance.now(); y.ombre && k.vibre(y.ombre === 3 ? [80, 40, 120] : [30, 40, 30]); h2.textContent = y.ombre ? "Quelqu’un est entré" : F.mot; } (e = y), parle(); });
  return [h2, c];
}
