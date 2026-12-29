// The twenty-one cards, on the wall and in the hand.
import "./cartes.css";
import { el } from "./dom.ts";
import { GENS, nomCarte } from "./noms.ts";
import { image } from "./images.ts";

export const fig = (c: string) => { const n = +c.slice(1); return c[0] === "s" ? `background-image:url(${image(`tete-${n}`)})` : c[0] === "p" ? `background-image:url(${image(`lieu-${n}`)})` : `background-image:url(${image(`arme-${n}`)});background-size:400% 300%;background-position:66.7% 0`; };
export const SORTE = { s: "Suspect", p: "Lieu", a: "Arme" } as Record<string, string>;
/** Face up. */
export const carte = (c: string, cl = "") => el("div", { class: `carte ${c[0]} ${cl}`, "data-c": c, style: c[0] === "s" ? `--ton:${GENS[+c.slice(1)].ton}` : undefined }, el("i", { style: fig(c) }), el("b", null, nomCarte(c).court), el("u", null, SORTE[c[0]]));
/** Two sides; `montre` turns it over. */
export const double = (c: string) => el("div", { class: "double" }, el("div", { class: "dos" }), carte(c));
/** Somebody's head, on their colour. */
export const tete = (s: number, cl = "") => el("i", { class: `tete ${cl}`, style: `background-image:url(${image(`tete-${s}`)});--ton:${GENS[s].ton}` });
