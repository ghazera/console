// The case, in the hand: a map to choose from, a torch, faces that answer, a notebook, and an accusation.
import { BETES, PIECES } from "./affaire";
import { trouvaille, vignetteNote } from "./conviction";
import { salle, limier, LH, LW } from "./manoir";
import type { Main } from "./mallette";
import { allure, FLOU, matiere, maj, nomP, nomS, nomT } from "./mots-enquete";
import { cos, exp, hypot, lerp, max, min, random, sin, type G } from "./pinceau";
import { buste, objet } from "./suspects";
import type { Dossier, Vue } from "./vues";

type E = Extract<Vue, { t: "enquete" }>;
/** Ticked by hand; forgotten with the next case. */
let croix: { no: string; m: Map<string, "non" | "oui"> } = { no: "", m: new Map() }, onglet: "manoir" | "carnet" = "manoir", choisie = -1, tourVu = 0;
const LISTES = ["s", "p", "o"] as const;
const piece = (g: G, a: Dossier, p: number, w: number, h: number) => { const k = max(w / LW, h / LH), W = w / k, H = h / k; g.drawImage(salle(a.pieces[p]), (LW - W), (LH - H), W * 2, H * 2, 0, 0, w, h); };
export function enquete(k: Main, v: E) {
  const { el, toile, dis } = k, A = v.a as never as Parameters<typeof nomS>[0], cle = `${v.a.no}.${v.a.victime}`, gros = (s: string, f: () => void, c = "") => el("button", { class: `gros ${c}`, onclick: f }, s);
  if (croix.no !== cle) (croix = { no: cle, m: new Map() }), (onglet = "manoir"), (choisie = -1), (tourVu = 0);
  let etat = v;
  if (v.ph === "regarde") {
    const b = el("button", { class: "petit", onclick: () => ((b.disabled = true), (b.textContent = "On attend l’autre"), dis({ r: "enquete", a: "passe" })) }, "Passer"), h = el("h2", {}, v.mot);
    k.suivre((x) => { h.textContent = (x as E).mot; });
    return [el("div", { class: "milieu" }, toile((g, w, _, t) => (g.save(), g.translate(w / 2, w * 0.96), limier(g, k.moi()!, 0, 0, w / 260, t), g.restore()), true, "embleme"), h), b];
  }
  if (v.ph === "route") return [el("div", { class: "milieu" }, toile((g, w, h, t) => (piece(g, v.a, v.cible[0] === "p" ? +v.cible[1] : v.ici[+v.cible[1]], w, h), limier(g, k.moi()!, w * (0.2 + 0.6 * ((t * 0.5) % 1)), h * 0.95, h / 330, t, { marche: 2.4 })), true, "scene"), el("h2", {}, v.cible[0] === "p" ? maj(nomP(A, +v.cible[1])) : maj(nomS(A, +v.cible[1]))))];
  if (v.ph === "fouille") return fouille(k, v);
  if (v.ph === "dit") {
    const s = v.cible[0] === "s" ? +v.cible[1] : -1, p = el("p", { class: "paroles" }), flou = s >= 0 && s === v.a.flou;
    const debut = performance.now(), dure = min(2600, v.texte.length * 24), ecrit = () => { const u = min(1, (performance.now() - debut) / dure); p.textContent = v.texte.slice(0, Math.ceil(v.texte.length * u)); if (u < 1 && p.isConnected !== false) id = requestAnimationFrame(ecrit); };
    let id = requestAnimationFrame(ecrit);
    k.fin(() => cancelAnimationFrame(id)), k.vibre(14);
    return [
      s >= 0 ? toile((g, w, h, t) => buste(g, v.a.gens[s].id, v.a.gens[s].porte, w / 2, h / 2, min(w, h) * 0.49, t, { parle: performance.now() - debut < dure ? 1 : 0, joie: 0.2, flou: flou ? (v.a.mode === "nuage" ? "nuage" : "verre") : null }), true, "temoin") : toile((g, w, h, t) => ((g.fillStyle = "#f3e7cf"), g.beginPath(), g.arc(w / 2, h / 2, min(w, h) * 0.49, 0, 7), g.fill(), trouvaille(g, v.a, v.dessin, w / 2, h / 2, min(w, h) * 0.33, t)), true, "temoin"),
      el("h2", {}, s >= 0 ? maj(nomS(A, s)) : "Trouvé"), flou && el("p", { class: "flou" }, `${maj(FLOU[v.a.mode][0])}. ${FLOU[v.a.mode][1]}`), p, el("div", { class: "ressort" }),
      el("div", { class: "bas" }, v.plus && gros(`${s >= 0 ? "Insister" : "Fouiller encore"} : ${v.plus}`, () => dis({ r: "enquete", a: "paye" }), "rose"), gros("C’est noté", () => dis({ r: "enquete", a: "note" }), "or")),
    ];
  }
  if (v.ph === "choix" && v.tour !== tourVu) (tourVu = v.tour), (onglet = "manoir"), (choisie = -1);
  if (v.ph === "pret") onglet = "carnet";
  if (v.ph === "accuse" && tourVu !== 99) (tourVu = 99), (onglet = "manoir");
  // --- Map, notebook, accusation: one page, two tabs ---
  const corps = el("div", { class: "corps" }), nomA = v.ph === "accuse" ? "J’accuse" : "Manoir", tabs = v.ph === "pret" ? null : el("div", { class: "onglets" }, ...(["manoir", "carnet"] as const).map((o) => el("button", { onclick: () => ((onglet = o), peint()) }, o === "manoir" ? nomA : "Carnet")));
  function carte() {
    const plan = el("div", { class: "maquette" }, ...v.a.pieces.map((_, p) => {
      const la = v.a.gens.map((_, s) => s).filter((s) => etat.ici[s] === p);
      return el("button", { class: `piece${choisie === p ? " on" : ""}`, onclick: () => ((choisie = p), k.bip(420 + p * 40, 0.05), peint()) }, toile((g, w, h, t) => { piece(g, v.a, p, w, h); const r = min(w * 0.17, h * 0.21); la.forEach((s, i) => buste(g, v.a.gens[s].id, v.a.gens[s].porte, w * (la.length < 2 ? 0.5 : 0.2 + (0.6 * i) / (la.length - 1)), h - r - 3, r, t)); }), el("span", {}, maj(nomP(A, p).replace(/^(la salle de |la salle d’|la |le |l’)/, ""))));
    }));
    if (choisie < 0) return [plan, el("div", { class: "ressort" }), el("h2", { class: "consigne" }, "Quelle pièce ?"), el("p", { class: "aide" }, etat.autre ? `L’autre va ${etat.autre[0] === "p" ? "fouiller" : "parler"} : ${etat.autre[0] === "p" ? nomP(A, +etat.autre[1]) : nomS(A, +etat.autre[1])}.` : "Une seule chose par tour. Une chacun."), el("div", { class: "ressort" })];
    const la = v.a.gens.map((_, s) => s).filter((s) => etat.ici[s] === choisie), vu = (c: string) => etat.faits.includes(c), pris = (c: string) => etat.autre === c;
    const bouton = (c: string, s: string, dessin: (g: G, w: number, h: number, t: number) => void) => el("button", { class: "acte", disabled: pris(c), onclick: (e: Event) => ((e.currentTarget as HTMLButtonElement).disabled = true, k.vibre(12), dis({ r: "enquete", a: "va", c })) }, toile(dessin, true), el("span", {}, s), el("small", {}, pris(c) ? "Déjà pris" : vu(c) ? "Déjà vu" : ""));
    return [plan, el("div", { class: "actes" }, bouton(`p${choisie}`, "Fouiller", (g, w, h, t) => limier(g, k.moi()!, w / 2, h * 0.94, h / 250, t)), ...la.map((s) => bouton(`s${s}`, maj(nomS(A, s)), (g, w, h, t) => buste(g, v.a.gens[s].id, v.a.gens[s].porte, w / 2, h / 2, min(w, h) / 2, t, { flou: s === v.a.flou ? (v.a.mode === "nuage" ? "nuage" : "verre") : null }))))];
  }
  const nom = (l: string, i: number) => (l === "s" ? nomS : l === "p" ? nomP : nomT)(A, i), image = (l: string, i: number) => (g: G, w: number, h: number, t = 0) => (l === "s" ? buste(g, v.a.gens[i].id, v.a.gens[i].porte, w / 2, h / 2, min(w, h) * 0.49, t) : l === "p" ? piece(g, v.a, i, w, h) : objet(g, v.a.trucs[i], w / 2, h / 2, min(w, h) * 0.42));
  const detail = (l: string, i: number) => `${maj(nom(l, i))} : ${l === "s" ? allure(A, i) : l === "p" ? `${PIECES[v.a.pieces[i]]}, ${i < 3 ? "à l’étage" : "en bas"}` : matiere(v.a.trucs[i])}`;
  function carnet() {
    const info = el("p", { class: "info" }, "Touchez pour barrer, encore pour entourer."), casier = el("div", { class: "casier" }, ...LISTES.flatMap((l) => [0, 1, 2, 3, 4, 5].map((i) => {
      const id = l + i, b = el("button", { class: `jeton ${l} ${croix.m.get(id) ?? ""}`, onclick: () => { const q = croix.m.get(id); q === "oui" ? croix.m.delete(id) : croix.m.set(id, q ? "oui" : "non"), (b.className = `jeton ${l} ${croix.m.get(id) ?? ""}`), (info.textContent = detail(l, i)), k.bip(q === "non" ? 760 : 300, 0.05); } }, toile(image(l, i)));
      b.setAttribute("aria-label", nom(l, i));
      return b;
    }))), liste = el("div", { class: "depots" }, ...(etat.notes.length ? [...etat.notes].reverse().map((n) => el("div", { class: `depot${n.flou ? " trouble" : ""}` }, toile((g, w, h) => vignetteNote(g, v.a, n.q, n.d, w / 2, h / 2, min(w, h) * 0.48)), el("p", {}, n.q >= 0 && el("b", {}, `${maj(nomS(A, n.q))}${n.flou ? `, ${FLOU[v.a.mode][0]}` : ""} `), n.dit))) : [el("p", { class: "aide" }, "Rien pour l’instant.")]));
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
  peint(), k.suivre((x) => { const y = x as E, bouge = y.autre !== etat.autre || y.acc.join() !== etat.acc.join() || y.signe !== etat.signe || y.notes.length !== etat.notes.length; etat = y; if (bouge) peint(); });
  return [tabs, v.ph === "pret" && el("p", { class: "aide" }, "L’autre n’a pas fini."), corps];
}
/** Dark, and a torch that follows the finger. Something shines, somewhere. */
function fouille(k: Main, v: E) {
  const p = +v.cible[1], ou = { x: 0.1 + random() * 0.8, y: 0.42 + random() * 0.48 };
  let vx = 0.5, doigt = { x: 0.5, y: 0.5 }, sur = 0, fini = false, avant = performance.now(), large = 1;
  const c = k.toile((g, w, h, t) => {
    const dt = min(0.05, (performance.now() - avant) / 1000); avant = performance.now();
    const W = max(w, (h * LW) / LH); large = W / w;
    vx = lerp(vx, doigt.x, 1 - exp(-dt * 5));
    const dx = -(W - w) * vx, X = doigt.x * w, Y = doigt.y * h, ox = dx + ou.x * W, oy = ou.y * h, R = min(w, h) * 0.24, pres = hypot(X - ox, Y - oy) < R * 0.62;
    g.drawImage(salle(v.a.pieces[p]), 0, 0, LW * 2, LH * 2, dx, 0, W, h);
    const q = 0.6 + 0.4 * sin(t * 5); g.save(), g.translate(ox, oy), g.rotate(t * 0.8), (g.fillStyle = `rgba(255,248,200,${0.75 * q})`); for (let i = 0; i < 4; i++) g.rotate(Math.PI / 2), g.beginPath(), g.moveTo(0, -17 * q), g.lineTo(3.4, -3.4), g.lineTo(-3.4, -3.4), g.fill(); g.beginPath(), g.arc(0, 0, 5, 0, 7), g.fill(), g.restore();
    const d = g.createRadialGradient(X, Y, R * 0.3, X, Y, R); d.addColorStop(0, "rgba(6,3,18,0)"), d.addColorStop(0.7, "rgba(6,3,18,.35)"), d.addColorStop(1, "rgba(6,3,18,.965)"), (g.fillStyle = d), g.fillRect(0, 0, w, h);
    sur = pres && !fini ? sur + dt : max(0, sur - dt * 2);
    if (sur > 0) (g.strokeStyle = "#ffcf3f"), (g.lineWidth = 6), (g.lineCap = "round"), g.beginPath(), g.arc(ox, oy, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * min(1, sur / 0.5)), g.stroke();
    if (sur > 0.5 && !fini) (fini = true), k.vibre([20, 30, 50]), k.bip(880, 0.12), k.dis({ r: "enquete", a: "trouve" });
    void cos;
  }, true, "noire");
  const suit = (e: PointerEvent) => { const b = c.getBoundingClientRect(); doigt = { x: min(1, max(0, (e.clientX - b.left) / b.width)), y: min(1, max(0, (e.clientY - b.top) / b.height)) }; };
  c.addEventListener("pointerdown", (e) => (c.setPointerCapture?.(e.pointerId), suit(e))), c.addEventListener("pointermove", suit);
  void large, void BETES;
  return [k.el("h2", {}, "Cherchez ce qui brille"), c];
}
