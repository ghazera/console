// A hand of cards in a hand: as large as they can be, however many there are.
import { FAMILLES, NOMS_FAMILLES, type CarteD, type Robe } from "./der";
import { carteDer, TEINTE } from "./der-dessin";
import type { Main } from "./mallette";
import { floor, min, sin } from "./pinceau";
import { rond } from "./traits";
import type { Vue } from "./vues";
import type { Place } from "./cartouches";

type Enfants = (Node | string | null | false | undefined)[];
type Dit = Extract<Vue, { t: "der" }>;
const NOMS: Record<CarteD["k"], string> = { n: "", plus: "Plus deux", sieste: "Sieste", retour: "Demi-tour", tournee: "Tournée", tape: "Tapez", joker: "Joker", cuite: "Plus quatre", echange: "Échange" };
export const nomCarte = (c: CarteD) => (c.k === "n" ? `${c.n}` : NOMS[c.k]) + (c.c >= 0 ? ` ${NOMS_FAMILLES[c.c as Robe].toLowerCase()}` : "");
export function der(k: Main, v: Dit): Enfants {
  const boite = k.el("div", { class: "table" });
  /** One that asks a question before it is put down. */
  let choix: CarteD | null = null, qui: Place | null = null, envoye = false, feu = 0, avant = v;
  const pose = (c: CarteD, f?: Robe, q?: Place) => {
    if (envoye) return;
    (envoye = true), (choix = null), (qui = null), k.vibre(25), k.bip(520, 0.08, "triangle", 780), k.dis({ r: "der", a: "joue", c: c.id, ...(f === undefined ? {} : { f }), ...(q === undefined ? {} : { q }) }), dessine();
  };
  const carte = (c: CarteD) => {
    const on = v.tour && v.libres.includes(c.id) && !envoye;
    return k.el("button", { class: `carte-d ${on ? "" : "non"}`, "aria-label": nomCarte(c), "aria-disabled": String(!on), onclick: () => {
      if (!on || envoye) return k.vibre(50);
      if (c.c >= 0) return pose(c);
      (choix = c), (qui = null), k.vibre(12), k.bip(640), dessine();
    } }, k.toile((g, w, h) => carteDer(g, c, w / 2, h / 2 - 1, min(h * 0.94, w * 1.4), 0, 1, 2, { fume: v.fume, eteint: v.tour && !on })));
  };
  /** As many columns as it takes for them to be as large as possible. */
  const range = (m: HTMLElement) => {
    const w = m.clientWidth, h = m.clientHeight, n = v.main.length;
    if (!w || !h || !n) return;
    let best = 0, cols = 1;
    for (let c = 1; c <= 8; c++) { const l = min(w / c, (h / Math.ceil(n / c)) * 0.71, 132); if (l > best + 0.5) (best = l), (cols = c); }
    m.style.gridTemplateColumns = `repeat(${min(cols, n)}, ${floor(best)}px)`, (m.style.gridAutoRows = `${floor(best / 0.71)}px`);
  };
  const petits = () => k.el("div", { class: "seconds" },
    k.el("button", { class: `gros or ${v.der ? "la" : ""}`, disabled: !v.der, onclick: () => (k.vibre(40), k.bip(880, 0.12), k.dis({ r: "der", a: "der" })) }, "Der !"),
    k.el("button", { class: "gros pris", onclick: () => (k.vibre(40), k.bip(300, 0.12, "square"), k.dis({ r: "der", a: "pris" })) }, "Pris !"));
  const tete = () => k.el("div", { class: "etat" },
    k.toile((g, w, h, t) => carteDer(g, v.dessus, w / 2, h / 2, h * 0.96, 0.05 * sin(t * 2), 1, t, { fume: v.fume, couleur: v.dessus.c < 0 ? v.couleur : -1 }), true),
    k.el("div", {}, k.el("h2", {}, v.tour ? (v.dette ? `+${v.dette} pour vous` : "À vous !") : `Tour : ${v.qui}`), k.el("p", { class: "autres" }, ...v.autres.map((a) => k.el("span", { class: a.n === 1 ? "seul" : "" }, `${a.nom} ${a.n}`)))),
    k.toile((g, w, h) => rond(g, TEINTE[v.couleur][0], w / 2, h / 2, min(w, h) * 0.42), false, "pastille"));
  const dessine = () => {
    let l: Enfants;
    if (v.tape) {
      const on = v.tape === "feu", fait = v.tape === "fait" || envoye;
      l = [k.el("button", { class: `gros grand tapis ${on && !fait ? "feu" : ""}`, disabled: fait, onpointerdown: () => { if (fait || envoye) return; (envoye = true), k.vibre(on ? 40 : [60, 40, 60]), k.dis({ r: "der", a: "tape", v: on ? performance.now() - feu : -1 }), dessine(); } }, fait ? "…" : on ? "Tapez !" : "Pas encore…")];
    } else if (choix && choix.k === "echange" && qui === null) {
      l = [k.el("h2", { class: "centre" }, "Échanger avec qui ?"), ...v.autres.map((a) => k.el("button", { class: "gros rose grand", onclick: () => ((qui = a.p), k.vibre(12), dessine()) }, `${a.nom} (${a.n})`)), k.el("button", { class: "petit", onclick: () => ((choix = null), dessine()) }, "Non")];
    } else if (choix) {
      const c = choix;
      l = [k.el("h2", { class: "centre" }, "Quelle couleur ?"), k.el("div", { class: "familles" }, ...FAMILLES.map((f) => k.el("button", { style: `background:${TEINTE[f][0]}`, onclick: () => pose(c, f, qui ?? undefined) }, NOMS_FAMILLES[f]))), k.el("button", { class: "petit", onclick: () => ((choix = null), (qui = null), dessine()) }, "Non")];
    } else {
      const mains = k.el("div", { class: "mains-d" }, ...v.main.map(carte)), rien = v.tour && !envoye;
      l = [tete(), mains, k.el("div", { class: "premiers" },
        v.garde ? k.el("button", { class: "gros bleu", disabled: !rien, onclick: () => ((envoye = true), k.vibre(20), k.dis({ r: "der", a: "garde" }), dessine()) }, "Je garde")
          : k.el("button", { class: "gros bleu", disabled: !rien, onclick: () => ((envoye = true), k.vibre(20), k.dis({ r: "der", a: "pioche" }), dessine()) }, v.tour && v.dette ? `Piocher ${v.dette}` : "Piocher"),
        v.boit ? k.el("button", { class: "gros rose", disabled: !rien, onclick: () => ((envoye = true), k.vibre(30), k.dis({ r: "der", a: "boit" }), dessine()) }, v.boit) : null), petits()];
      queueMicrotask(() => range(mains));
    }
    boite.replaceChildren(...l.filter((x): x is Node | string => !!x));
  };
  dessine();
  k.suivre((x) => {
    if (x.t !== "der") return;
    if (x.tour && !avant.tour) k.vibre([40, 60, 40]), k.bip(660, 0.14, "triangle", 990);
    if (x.tape === "feu" && avant.tape !== "feu") (feu = performance.now()), k.vibre(80);
    if (choix && !(x.tour && x.libres.includes(choix.id))) (choix = null), (qui = null);
    // Something moved: the finger may act again.
    envoye = false, (v = avant = x), dessine();
  });
  return [boite];
}
