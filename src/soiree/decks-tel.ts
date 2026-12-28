// Eight cards to choose, before the battle: one of the nine that are ready, or one's own.
import { CARTES, DECKS, deckBon, FICHES, prixMoyen } from "./bataille";
import { auHasard, conseil, jauges, NOMS_DECKS, nomDeck, NOUVELLES, traits, type Vraie } from "./decks";
import { carte, combattant, dePres, image } from "./encrage";
import { keep, kept } from "./fil";
import type { Main } from "./mallette";
import { cos, disc, min, PI, sin, type G } from "./pinceau";
import { NOMS_CARTES } from "./troupes";
import type { Vue } from "./vues";

type Dit = Extract<Vue, { t: "deck" }>;
/** Kept until the end of the evening, and for the next one. */
const garde = (): Vraie[] => { try { const l = JSON.parse(kept("soiree.deck") ?? "[]"); return Array.isArray(l) ? (l.filter((k, i) => CARTES.includes(k) && l.indexOf(k) === i).slice(0, 8) as Vraie[]) : []; } catch { return []; } };
let onglet: "prets" | "mien" = "prets", choisi = -1, mien: Vraie[] | null = null;
export function deck(k: Main, v: Dit): (Node | string | false)[] {
  const { el, toile } = k, f = v.f, l = (mien ??= garde());
  let vue: Vraie = l[0] ?? "brute", attente: Vraie | null = null, pris = v.pris;
  const file: [HTMLCanvasElement, (g: G, w: number) => void][] = [];
  // Two a frame, once they can be seen: nobody waits for all twenty-four.
  const image_ = (d: (g: G, w: number) => void, cls: string) => { const c = el("canvas", { class: cls }); file.push([c, d]); return c; };
  let tour = 0; const peint = () => { let n = 0; for (let i = 0; i < file.length && n < 2; i++) { const [c, d] = file[i], w = c.clientWidth, z = Math.min(3, devicePixelRatio); if (!w) continue; const g = c.getContext("2d")!; (c.width = Math.round(w * z)), (c.height = Math.round(c.clientHeight * z)), g.scale(z, z), d(g, w), file.splice(i--, 1), n++; } tour = requestAnimationFrame(peint); };
  (tour = requestAnimationFrame(peint)), k.fin(() => cancelAnimationFrame(tour));
  const bouton = (s: string, c: string, onclick: () => void) => el("button", { class: c, onclick }, s), petite = (c: Vraie, nom?: string) => image_((g, w) => carte(g, f, c, w * 0.09, w * 0.09, w * 0.9, { nom }), "carte");
  // --- Ready-made ---
  const paquets = DECKS.map((d, i) => { const [nom, dit] = NOMS_DECKS[d.id]; return el("button", { class: "paquet", "aria-pressed": String(choisi === i), onclick: () => (k.vibre(10), (choisi = i), (paquets.forEach((b, n) => b.setAttribute("aria-pressed", String(n === i)))), pied()) }, el("b", {}, nom), el("i", {}, String(prixMoyen(d.l)).replace(".", ",")), el("small", {}, dit), image_((g, w) => { const z = w / 8; d.l.forEach((c, n) => carte(g, f, c as Vraie, n * z + z * 0.12, z * 0.12, z * 0.84, { nom: "" })); }, "huit")); });
  // --- One's own ---
  const nom = el("b", {}), dit = el("span", {}), marques = el("p", { class: "marques" }), barres = el("div", { class: "barres" }), cadre = el("div", { class: "scene-c" }, toile((g, w, h, t) => scene(g, f, vue, w, h, t), true));
  const montre = (c: Vraie) => { (vue = c), (nom.textContent = NOMS_CARTES[f][c][0]), (dit.textContent = NOMS_CARTES[f][c][1]), marques.replaceChildren(...traits(c).map((s, i) => el("em", { class: i ? "" : "role" }, s))), barres.replaceChildren(...jauges(c).filter(([, n]) => n > 0).map(([s, n]) => el("span", {}, s, el("u", {}, ...[1, 2, 3, 4, 5].map((q) => el("s", { class: q <= n ? "la" : "" })))))); };
  const places = el("div", { class: "places" }), mot = el("span", {}), prix = el("i", {}), grille = el("div", { class: "grille" });
  const cases = new Map<Vraie, HTMLElement>();
  const envoie = (ok = false) => { const d = onglet === "mien" ? l : choisi >= 0 ? (DECKS[choisi].l as Vraie[]) : []; k.dis({ r: "deck", l: d, ok }); };
  const change = () => { keep("soiree.deck", JSON.stringify(l)), envoie(), mets(); };
  const touche = (c: Vraie) => {
    k.vibre(10), montre(c);
    const i = l.indexOf(c);
    if (i >= 0) l.splice(i, 1), (attente = null);
    else if (l.length < 8) l.push(c), (attente = null);
    else attente = attente === c ? null : c;
    change();
  };
  function mets() {
    places.classList.toggle("echange", !!attente);
    places.replaceChildren(...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const c = l[i]; return el("button", { class: c ? "" : "vide", "aria-label": c ? NOMS_CARTES[f][c][0] : "Vide", onclick: () => { if (!c) return; if (attente) (l[i] = attente), montre(attente), (attente = null), k.vibre([15, 30, 15]), change(); else touche(c); } }, c ? petite(c, "") : ""); }));
    cases.forEach((e, c) => (e.classList.toggle("dedans", l.includes(c)), e.classList.toggle("attend", attente === c)));
    (mot.textContent = attente ? "Touchez celle qu’elle remplace" : conseil(l)), mot.classList.toggle("bien", conseil(l) === "Un beau deck"), (prix.textContent = l.length ? String(prixMoyen(l)).replace(".", ",") : "–");
    pied();
  }
  [...CARTES].sort((a, b) => FICHES[a].prix - FICHES[b].prix).forEach((c_) => { const c = c_ as Vraie, e = el("button", { "aria-label": NOMS_CARTES[f][c][0], onclick: () => touche(c) }, petite(c), NOUVELLES.includes(c) && el("sup", {}, "neuf")); cases.set(c, e), grille.append(e); });
  // --- The two tabs, and the only button that matters ---
  const tetes = (["prets", "mien"] as const).map((o) => bouton(o === "prets" ? "Tout prêts" : "Le mien", "", () => ((onglet = o), k.vibre(8), page()))), va = bouton("", "gros vert", () => { if (va.disabled) return; k.vibre(30), (pris = true), envoie(true), page(); }), autre = bouton("", "petit", () => { k.vibre(8); if (pris) return (pris = false), envoie(), page(); if (onglet === "prets") { if (choisi >= 0) l.splice(0, 8, ...(DECKS[choisi].l as Vraie[])); onglet = "mien"; change(), page(); } else l.splice(0, 8, ...auHasard()), (attente = null), montre(l[0]), change(); });
  function pied() { const bon = onglet === "mien" ? deckBon(l) : choisi >= 0; (va.disabled = !bon), (va.textContent = onglet === "mien" ? (bon ? "Jouer ce deck" : conseil(l)) : bon ? `Jouer « ${NOMS_DECKS[DECKS[choisi].id][0]} »` : "Touchez un deck"), (autre.textContent = onglet === "mien" ? "Au hasard" : "Le modifier"), (autre.style.visibility = onglet === "mien" || choisi >= 0 ? "" : "hidden"); }
  const listes = el("div", { class: "paquets" }, ...paquets), atelier = el("div", { class: "atelier" }, el("div", { class: "fiche-c" }, cadre, el("div", {}, nom, dit, marques, barres)), places, el("p", { class: "conseil" }, mot, prix), grille), prete = el("div", { class: "milieu" }), boite = el("div", { class: "decks" }, el("div", { class: "rang" }, ...tetes), listes, atelier, prete, va, autre);
  function page() {
    const sien = onglet === "mien";
    tetes.forEach((b, i) => b.setAttribute("aria-pressed", String(sien === !!i))), tetes[0].parentElement!.toggleAttribute("hidden", pris), listes.toggleAttribute("hidden", pris || sien), atelier.toggleAttribute("hidden", pris || !sien), prete.toggleAttribute("hidden", !pris), va.toggleAttribute("hidden", pris), pied();
    if (pris) { const d = sien ? l : (DECKS[choisi]?.l as Vraie[]) ?? l; prete.replaceChildren(el("h2", {}, nomDeck(d)), el("div", { class: "main8" }, ...d.map((c) => petite(c))), el("p", {}, "On attend l’autre")), (autre.textContent = "Changer d’avis"), (autre.style.visibility = ""); }
  }
  montre(vue), mets(), page();
  return [boite];
}
/** The one that was touched, at work, in its small window. */
function scene(g: G, f: Dit["f"], c: Vraie, w: number, h: number, t: number) {
  const F = FICHES[c], z = min(w / 150, h / 150), y = h * 0.86, tourne = (t * 0.5) % 2, frappe = tourne > 1.05 && F.vite > 0, q = dePres(f, c), coup = frappe ? ((tourne - 1.05) * 1.9) % 0.95 : 9;
  (g.fillStyle = "rgba(30,8,40,.35)"), disc(g, w / 2, y, w * 0.32, w * 0.07), g.fill();
  if (F.sort) { const u = (t * 0.7) % 1.6, v = min(1, u * 1.8); g.save(), g.translate(w / 2, y - 6 * z - 90 * z * (1 - v * v)), g.scale(v === 1 ? 1 + 0.25 * sin(min(1, (u - 0.55) * 4) * PI) : 1, v === 1 ? 1 - 0.25 * sin(min(1, (u - 0.55) * 4) * PI) : 1), g.rotate(c === "fut" ? t * 4 : (1 - v) * 0.6), combattant(g, f, c, q.m + q.c, 0, c === "fut" ? 34 * z : 0, z * 1.1, 1, q), g.restore(); return; }
  for (let i = 0; i < min(3, F.n); i++) combattant(g, f, c, image(t * 1.5 + i, coup, !frappe && F.vite > 0, t, q), w / 2 + (F.n > 1 ? [-30, 28, 0][i] * z : 0) + (frappe && coup < 0.3 ? 9 * sin(coup * 10) * z : 0), y - (i === 2 ? -4 : 0) - (F.vite && !frappe ? 4 * z * Math.abs(cos(t * 5 + i)) : 0), z * (F.n > 1 ? 1.1 : c === "tank" ? 0.85 : 1), 1, q);
}
