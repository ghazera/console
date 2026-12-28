// « C'est qui ? », in a hand: a face to keep to oneself, sixteen things to ask, and somebody to point at.
import type { Place } from "./cartouches";
import { a as porte, COURTS, N, planche, TRAITS } from "./cestqui";
import { H, icone24, L, tirage } from "./cestqui-dessin";
import type { Main } from "./mallette";
import { floor, min } from "./pinceau";
import type { Vue } from "./vues";

type Enfants = (Node | string | null | false | undefined)[];
type Dit = Extract<Vue, { t: "cestqui" }>;
export function cestqui(k: Main, v: Dit): Enfants {
  const l = planche(v.graine, v.theme), boite = k.el("div", { class: "table" });
  /** Pointing: who, then which one. */
  let choix = -1, montre = false, sur = -1, envoye = false, avant = v;
  const photo = (id: number, cls = "") => k.toile((g, w, h) => { const z = min(w / L, h / H); g.drawImage(tirage(l[id], v.graine, v.theme, v.mode, 1), (w - L * z) / 2, (h - H * z) / 2, L * z, H * z); }, false, cls);
  const dis = (r: Omit<Extract<import("./vues").Reponse, { r: "cestqui" }>, "n" | "r">, attend = true) => { if (envoye) return; (envoye = attend), k.vibre(22), k.bip(520, 0.08, "triangle", 760), k.dis({ r: "cestqui", ...r }), dessine(); };
  /** As many columns as it takes for them to be as large as possible. */
  const range = (m: HTMLElement, n: number) => queueMicrotask(() => {
    const w = m.clientWidth, h = m.clientHeight;
    if (!w || !h || !n) return;
    let best = 0, cols = 1;
    for (let c = 1; c <= 8; c++) { const x = min(w / c, (h / Math.ceil(n / c)) * (L / H), 190); if (x > best + 0.5) (best = x), (cols = c); }
    (m.style.gridTemplateColumns = `repeat(${min(cols, n)}, ${floor(best)}px)`), (m.style.gridAutoRows = `${floor((best * H) / L)}px`);
  });
  const tetes = (ids: number[], on: number, f: (id: number) => void) => {
    const m = k.el("div", { class: "tetes-q" }, ...ids.map((id) => k.el("button", { class: on === id ? "la" : on >= 0 ? "non" : "", "aria-label": l[id].nom, onclick: () => f(id) }, photo(id))));
    return range(m, ids.length), m;
  };
  const cri = () => v.crie ? k.el("button", { class: "gros cri", onclick: () => (k.vibre([50, 40, 50]), k.bip(300, 0.16, "square"), k.dis({ r: "cestqui", a: "crie" })) }, "Mensonge !") : null;
  const cible = () => v.cibles.find((c) => c.p === v.vise) ?? v.cibles[0];
  const onglets = () => k.el("div", { class: `onglets-q ${v.cibles.length < 2 ? "seul" : ""}` }, ...v.cibles.map((c) => k.el("button", { class: c.p === cible().p ? "la" : "", "aria-pressed": String(c.p === cible().p), onclick: () => c.p !== cible().p && ((v = { ...v, vise: c.p }), (sur = -1), k.vibre(12), k.bip(640), k.dis({ r: "cestqui", a: "vise", p: c.p }), dessine()) }, k.el("b", {}, c.nom), k.el("i", {}, `${c.reste.length}`))));
  const montrer = (p: Place): Enfants => {
    const c = v.cibles.find((x) => x.p === p) ?? cible(), seule = c.reste.length === 1;
    if (sur < 0 && seule) sur = c.reste[0];
    return [k.el("h2", { class: "centre" }, sur >= 0 ? `${l[sur].nom} ?` : `C’est qui, ${c.nom} ?`), tetes(c.reste, sur, (id) => ((sur = sur === id ? -1 : id), k.vibre(12), k.bip(640), dessine())),
      k.el("button", { class: "gros rose", disabled: sur < 0 || envoye, onclick: () => dis({ a: "accuse", p: c.p, id: sur }) }, "J’accuse !")];
  };
  const dessine = () => {
    let e: Enfants;
    if (v.etape === "choix") {
      e = [k.el("h2", { class: "centre" }, "Votre tête, ce soir ?"), tetes(v.offre, choix, (id) => ((choix = id), k.vibre(12), k.bip(640), dessine())), k.el("button", { class: "gros", disabled: choix < 0 || envoye, onclick: () => dis({ a: "choix", id: choix }) }, choix < 0 ? "Choisissez" : "C’est moi")];
    } else if (v.etape === "repond" && v.demande) {
      const { q, vrai, qui } = v.demande, un = (r: boolean) => k.el("button", { class: `gros ${r === vrai ? "vert" : "ment"}`, disabled: envoye, onclick: () => dis({ a: "repond", v: r }) }, r ? "Oui" : "Non", r === vrai ? null : k.el("small", {}, "un mensonge, le seul"));
      e = [k.el("h2", { class: "centre" }, `${qui} : ${COURTS[TRAITS[q]].toLowerCase()} ?`), k.el("div", { class: "moi-q" }, photo(v.moi), k.toile((g, w, h) => icone24(g, q, w / 2, h / 2, min(w, h) * 0.9, v.mode), false, "quoi")), v.ment ? k.el("div", { class: "deux-q" }, un(true), un(false)) : un(vrai)];
    } else if (v.etape === "joue" || v.etape === "apres") {
      const c = cible(), n = c.reste.length, apres = v.etape === "apres";
      if (n === 1 || montre) e = [apres || v.cibles.length < 2 ? null : onglets(), ...montrer(c.p), n > 1 ? k.el("button", { class: "petit", onclick: () => ((montre = false), (sur = -1), dessine()) }, apres ? "Finalement, non" : "Plutôt une question") : null, apres && n === 1 ? k.el("button", { class: "petit", disabled: envoye, onclick: () => dis({ a: "passe" }) }, "Passer la main") : null, apres ? cri() : null];
      else if (apres) e = [k.el("h2", { class: "centre" }, `${c.nom} : plus que ${n}`), tetes(c.reste, -1, (id) => ((montre = true), (sur = id), k.vibre(12), k.bip(640), dessine())), k.el("div", { class: "deux-q" }, k.el("button", { class: "gros rose", onclick: () => ((montre = true), k.vibre(12), dessine()) }, "Accuser"), k.el("button", { class: "gros", disabled: envoye, onclick: () => dis({ a: "passe" }) }, "Passer")), cri()];
      else {
        const sert = (q: number) => { const o = c.reste.filter((i) => porte(l[i], q)).length; return o > 0 && o < n; };
        e = [onglets(), k.el("div", { class: "traits-q" }, ...TRAITS.map((t, q) => k.el("button", { class: sert(q) ? "" : "non", disabled: !sert(q) || envoye, onclick: () => dis({ a: "demande", p: c.p, q }) }, k.toile((g, w, h) => icone24(g, q, w / 2, h / 2, min(w, h) * 0.98, v.mode)), k.el("span", {}, COURTS[t])))), k.el("button", { class: "gros rose", onclick: () => ((montre = true), k.vibre(12), dessine()) }, "J’accuse…")];
      }
    } else {
      e = [k.el("h2", { class: "centre" }, v.vu ? "Trouvé ! Vengeance." : v.moi < 0 ? "…" : "Vous, ce soir"), v.moi >= 0 ? k.el("div", { class: `moi-q ${v.vu ? "vu" : ""}` }, photo(v.moi)) : null, k.el("p", { class: "centre" }, v.vu ? "Il en reste à démasquer." : v.reste === N ? "Personne ne sait rien." : v.reste === 1 ? "Il ne reste que vous au mur." : `Encore ${v.reste} têtes possibles.`), cri()];
    }
    boite.replaceChildren(...e.filter((x): x is Node | string => !!x));
  };
  dessine();
  k.suivre((x) => {
    if (x.t !== "cestqui") return;
    const change = x.etape !== avant.etape || x.vise !== avant.vise;
    if (x.etape !== avant.etape && (x.etape === "joue" || x.etape === "repond")) k.vibre([40, 60, 40]), k.bip(660, 0.14, "triangle", 990);
    if (change) (montre = false), (sur = -1);
    // The same thing said again does not wipe out what a finger has begun.
    const pareil = !envoye && JSON.stringify(x) === JSON.stringify(avant);
    (envoye = false), (v = avant = x), pareil || dessine();
  });
  return [boite];
}
