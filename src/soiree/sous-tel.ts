// « Sous-entendus » and « Goûte-moi ça », in a hand: a key nobody else sees, and a glass with four floors.
import { BOUTEILLES, NB } from "./gout";
import { bouteille, cerise, glacon, verre } from "./gout-dessin";
import type { Main } from "./mallette";
import { LOUCHES } from "./mots-sous";
import { min } from "./pinceau";
import type { Vue } from "./vues";

type Enfants = (Node | string | null | false | undefined)[];
const haut = (s: string) => s[0].toUpperCase() + s.slice(1);
/** The same page, changed: nothing blinks. */
const page = (k: Main, cls: string, fait: () => Enfants) => { const boite = k.el("div", { class: `table ${cls}` }), refais = () => boite.replaceChildren(...fait().filter((x): x is Node | string => !!x)); return { boite, refais }; };
export function sous(k: Main, v: Extract<Vue, { t: "sous" }>): Enfants {
  let sur = -1, attend = false;
  const TITRES = { donne: "Un mot, à voix haute", ecoute: `${haut(v.autre)} cherche un mot`, tais: "Plus un mot", cherche: "", noir: "À tâtons", fini: "" };
  const p = page(k, "sous", () => {
    const joue = (v.ph === "cherche" || v.ph === "noir") && v.encore > 0, la = joue ? (sur >= 0 ? sur : -1) : v.vise;
    const titre = v.ph === "cherche" ? (v.indice ? "Un indice de Marcel" : `Un mot, pour ${v.n}`) : v.ph === "fini" ? "Regardez le mur" : TITRES[v.ph];
    const dit = v.ph === "donne" ? "Pour faire deviner les verts. Jamais les rouges." : v.ph === "ecoute" ? "Vos mots à vous, pour tout à l’heure" : v.ph === "tais" ? "Pas même un sourcil" : v.ph === "cherche" ? (v.indice ? `« ${v.indice} »` : v.faits ? `${v.faits} de trouvé${v.faits > 1 ? "s" : ""}. Encore ?` : "Touchez ce qui va avec") : v.ph === "noir" ? (v.encore ? `Il vous en reste ${v.encore}. Aucune erreur.` : `Plus rien pour vous. ${haut(v.autre)} finit.`) : "";
    return [
      k.el("h2", { class: "centre" }, titre), dit ? k.el("p", { class: "centre" }, dit) : null,
      k.el("div", { class: `bocks ${v.cle ? "avec-cle" : ""} ${v.ph === "ecoute" ? "loin" : ""}` }, ...v.mots.map((m, c) => {
        const mot = LOUCHES[m][0], cle = v.cle?.[c] ?? "", fini = v.pris[c] || (!v.cle && v.vide[c]);
        return k.el("button", { class: `${cle} ${v.pris[c] ? "pris" : ""} ${v.vide[c] ? "vide" : ""} ${la === c ? "la" : ""}`, style: `font-size: calc(min(4.7vw, 18.5px) * ${min(1, 7 / mot.length).toFixed(3)})`, disabled: !joue || fini || !v.peut || attend, "aria-pressed": String(la === c), onclick: () => ((sur = c), k.vibre(12), k.bip(560), k.dis({ r: "sous", a: "vise", v: c }), p.refais()) }, mot);
      })),
      v.ph === "donne" ? k.el("div", { class: "combien" }, k.el("span", {}, "Pour combien ?"), ...[1, 2, 3, 4].map((n) => k.el("button", { class: "gros", disabled: !v.peut || n > v.encore || attend, onclick: () => ((attend = true), k.vibre(22), k.bip(520, 0.08, "triangle", 760), k.dis({ r: "sous", a: "n", v: n }), p.refais()) }, String(n)))) : null,
      v.ph === "donne" && v.aide ? k.el("button", { class: "petit", disabled: !v.peut || attend, onclick: () => ((attend = true), k.vibre(22), k.dis({ r: "sous", a: "aide" }), p.refais()) }, v.aide === "gratuit" ? "Marcel, un indice" : `Marcel, un indice (${v.aide})`) : null,
      joue ? k.el("button", { class: "gros rose", disabled: sur < 0 || !v.peut || attend, onclick: () => ((attend = true), k.vibre([30, 40, 60]), k.bip(330, 0.14, "triangle", 220), k.dis({ r: "sous", a: "touche", v: sur }), p.refais()) }, sur < 0 ? "Lequel ?" : `${LOUCHES[v.mots[sur]][0]} !`) : null,
      v.ph === "cherche" && v.faits > 0 ? k.el("button", { class: "petit", disabled: !v.peut || attend, onclick: () => ((attend = true), k.vibre(12), k.dis({ r: "sous", a: "stop" }), p.refais()) }, "On s’arrête là") : null,
    ];
  });
  p.refais();
  k.suivre((x) => { if (x.t !== "sous") return; (v = x), (attend = false); if (sur >= 0 && (v.pris[sur] || v.vide[sur] || v.vise !== sur)) sur = -1; p.refais(); });
  return [p.boite];
}
export function gout(k: Main, v: Extract<Vue, { t: "gout" }>): Enfants {
  /** The floor being filled; and what has been touched but not confirmed by the wall yet. */
  let ou = v.miens.find((e) => v.v[e] === null) ?? v.miens[0], attend = false;
  const petits = () => {
    const l = v.essais;
    return k.el("div", { class: "essais" }, ...l.map((e, i) => k.el("div", {}, k.toile((g, w, h) => { const n = e.bien + e.mal; verre(g, w / 2, h - 30, w * 0.66, h - 38, e.v, i); if (!n) (g.fillStyle = "#cdbcd2"), (g.font = "800 12px 'Archivo Variable', sans-serif"), (g.textAlign = "center"), g.fillText("rien", w / 2, h - 10); for (let q = 0; q < n; q++) { const x = w / 2 + ((q % 2) - (n === 1 || (n === 3 && q === 2) ? 0 : 0.5)) * 13, y = h - (n < 3 ? 13 : q < 2 ? 20 : 7); q < e.bien ? cerise(g, x, y, 4.9) : glacon(g, x, y, 4.5); } }, false))));
  };
  const p = page(k, "gout", () => {
    const main = (v.ph === "secret" || v.ph === "joue") && !v.pris, complet = v.v.every((b) => b !== null), moitie = v.miens.length < 4;
    const titre = v.ph === "secret" ? (moitie ? "Votre recette secrète" : "Cachez votre recette") : v.ph === "joue" ? (moitie ? "La recette de Marcel ?" : `La recette ${v.de} ?`) : v.ph === "fini" ? "Regardez le mur" : "Marcel goûte…";
    const dit = main ? (moitie ? (v.miens[0] ? "À vous les deux du haut" : "À vous les deux du bas") : v.ph === "secret" ? "Personne ne regarde" : `Encore ${v.encore} verre${v.encore > 1 ? "s" : ""}`) : v.pris && v.ph !== "attend" && v.ph !== "fini" ? (v.duel && v.ph === "secret" ? `On attend ${v.autre}` : v.pret ? "C’est parti" : `On attend ${v.autre}`) : "";
    const n = v.essais.length && v.ph !== "secret" ? petits() : null;
    return [
      k.el("h2", { class: "centre" }, titre), dit ? k.el("p", { class: "centre" }, dit) : null, n,
      k.el("div", { class: "verre-g" }, ...[3, 2, 1, 0].map((e) => { const b = v.v[e], mien = v.miens.includes(e); return k.el("button", { class: `${b === null ? "creux" : ""} ${mien ? "" : "autre"} ${main && ou === e ? "la" : ""}`, style: b === null ? "" : `background: ${BOUTEILLES[b].c}; color: ${b === 0 || b === 3 || b === 4 ? "#fff" : "#1d0a22"}`, disabled: !main || !mien || attend, onclick: () => ((ou = e), k.vibre(12), k.bip(480 + 60 * e), p.refais()) }, b === null ? (main && ou === e ? "Versez ici" : "") : BOUTEILLES[b].nom); })),
      main ? k.el("div", { class: "sirops" }, ...Array.from({ length: NB }, (_, b) => k.el("button", { "aria-label": BOUTEILLES[b].nom, disabled: attend, onclick: () => { k.vibre(18), k.bip(360 + 50 * ou, 0.12, "sine", 620), k.dis({ r: "gout", a: "verse", e: ou, b }), (v = { ...v, v: v.v.map((x, e) => (e === ou ? b : x)) }); const suit = v.miens.find((e) => v.v[e] === null); suit !== undefined && (ou = suit), p.refais(); } }, k.toile((g, w, h) => (g.save(), g.translate(w / 2, h - 4), bouteille(g, b, h - 14, b), g.restore()), false), k.el("span", {}, BOUTEILLES[b].nom)))) : null,
      main ? k.el("button", { class: "gros rose", disabled: !complet || attend, onclick: () => ((attend = true), k.vibre([30, 40, 60]), k.bip(520, 0.1, "triangle", 780), k.dis({ r: "gout", a: "ok" }), p.refais()) }, v.ph === "secret" ? "On cache" : complet || !moitie ? "Goûte-moi ça !" : `${haut(v.autre)} verse…`) : null,
    ];
  });
  p.refais();
  k.suivre((x) => { if (x.t !== "gout") return; const change = x.ph !== v.ph; (v = x), (attend = false); if (change || !v.miens.includes(ou)) ou = v.miens.find((e) => v.v[e] === null) ?? v.miens[0]; p.refais(); });
  return [p.boite];
}
