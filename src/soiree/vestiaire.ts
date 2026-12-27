// The mirror, on the telephone: one shelf at a time, and everything one tries is seen at once on the wall.
import { BOUCHES, CHAPEAUX, COUS, FONDS, LONG_NOM, LUNETTES, NU, PELAGES, propre, RAYONS, type Look } from "./garde-robe";
import type { Main } from "./mallette";
import { keep, kept } from "./fil";
import { TETES, type Tete } from "./mots-tetes";
import { disc } from "./pinceau";
import { tete } from "./tetes";

const ETAGERES = [PELAGES, FONDS, CHAPEAUX, LUNETTES, BOUCHES, COUS] as { nom: string }[][];
/** The order in which one gets dressed. */
const ONGLETS = [-1, 2, 3, 4, 0, 5, 1];
/** What this telephone wears, from one evening to the next. */
export const monLook = (): Look | null => {
  try {
    return propre(JSON.parse(kept("soiree.look") ?? "null"));
  } catch {
    return null;
  }
};
export function vestiaire(k: Main, qui: Tete, face: () => Tete | null, dit: (look: Look, id?: Tete, f?: true) => void) {
  const { el } = k;
  let look: Look = monLook() ?? { ...NU, l: [...NU.l] }, id = qui, onglet = 2, attend = 0;
  const stop: (() => void)[] = [], moi: Main = { ...k, fin: (f) => stop.push(f) };
  const garde = (tete?: Tete) => (keep("soiree.look", JSON.stringify(look)), dit(look, tete));
  const miroir = k.toile((g, w, h, t) => tete(g, id, w / 2, h * 0.56, h * 0.4, { t: t + 0.5, joie: 0.7 + 0.3 * Math.sin(t * 1.4), essai: look }), true, "miroir");
  const nom = el("input", { type: "text", maxlength: LONG_NOM, placeholder: "Votre petit nom", autocomplete: "off", autocapitalize: "words", enterkeyhint: "done", "aria-label": "Votre petit nom", value: look.nom ?? "" });
  const change = () => {
    const l = propre({ ...look, nom: nom.value })!;
    if (l.nom !== look.nom) (look = l), garde();
  };
  nom.addEventListener("input", () => (clearTimeout(attend), (attend = window.setTimeout(change, 500))));
  nom.addEventListener("keydown", (e) => e.key === "Enter" && nom.blur());
  nom.addEventListener("blur", change);
  const choix = el("div", { class: "cintres" }), onglets = ONGLETS.map((o) => el("button", { onclick: () => ((onglet = o), k.vibre(12), range()) }, o < 0 ? "Bête" : RAYONS[o]));
  const essaie = (i: number) => {
    const l = [...look.l] as Look["l"];
    l[onglet] = i;
    look = { ...look, l };
    k.vibre(18), k.bip(420 + i * 22, 0.07);
    garde();
    marque();
  };
  let boutons: HTMLButtonElement[] = [];
  const marque = () => boutons.forEach((b, i) => {
    b.setAttribute("aria-pressed", String(onglet < 0 ? TETES[i].id === id : look.l[onglet] === i));
    // Seen on oneself, with the rest of what one wears.
    const o = onglet, qui2 = o < 0 ? TETES[i].id : id, l = [...look.l] as Look["l"];
    if (o >= 0) l[o] = i;
    b.replaceChildren(moi.toile((g, w, h) => {
      if (o === 1) return g.save(), g.beginPath(), disc(g, w / 2, h / 2, w * 0.46), g.clip(), tete(g, qui2, w / 2, h / 2, w * 0.46, { t: 3.3, joie: 0.6, essai: { l } }), g.restore();
      tete(g, qui2, w / 2, h * 0.57, w * 0.4, { t: 3.3, joie: 0.6, essai: { l } });
    }), el("span", {}, o < 0 ? TETES[i].nom.replace(/^(la |le |l')/, "") : ETAGERES[o][i].nom));
  });
  const range = () => {
    onglets.forEach((b, i) => b.setAttribute("aria-pressed", String(ONGLETS[i] === onglet)));
    boutons = (onglet < 0 ? TETES : ETAGERES[onglet]).map((x, i) => el("button", { disabled: onglet < 0 && (x as { id?: Tete }).id === face(), onclick: () => {
      if (onglet >= 0) return essaie(i);
      id = TETES[i].id;
      k.vibre(18), k.bip(520, 0.07), garde(id), marque();
    } }));
    choix.replaceChildren(...boutons);
    choix.scrollTop = 0;
    marque();
  };
  const hasard = () => {
    const l = ETAGERES.map((e, i) => (i < 2 || Math.random() < 0.75 ? Math.floor(Math.random() * e.length) : 0)) as Look["l"];
    look = { ...look, l };
    k.vibre([20, 40, 20]), k.bip(660, 0.08), garde(), marque();
  };
  const ferme = () => {
    if (!v.isConnected) return;
    clearTimeout(attend), change(), stop.forEach((f) => f()), dit(look, undefined, true), v.remove();
  };
  const v = el("div", { class: "voile feuille robe" }, el("div", { class: "psyche" }, miroir, el("div", {}, nom, el("button", { class: "petit", onclick: hasard }, "Au hasard"))), el("div", { class: "onglets" }, ...onglets), choix, el("button", { class: "gros vert", onclick: ferme }, "Superbe"));
  range();
  document.body.append(v);
  return ferme;
}
