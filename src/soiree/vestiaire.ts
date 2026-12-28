// The mirror, on the telephone: one shelf at a time, and everything one tries is seen at once on the wall.
import { appareil } from "./appareil";
import { BAINS } from "./couture";
import { ALLURES, JOUES, YEUX } from "./fard";
import { BOUCHES, CHAPEAUX, cleLook, COUS, FONDS, LONG_NOM, LUNETTES, NU, PELAGES, propre, RAYONS, type Look } from "./garde-robe";
import type { Main } from "./mallette";
import { keep, kept } from "./fil";
import { TETES, type Tete } from "./mots-tetes";
import { disc } from "./pinceau";
import { tete } from "./tetes";

const ETAGERES = [PELAGES, FONDS, CHAPEAUX, LUNETTES, BOUCHES, COUS, YEUX, JOUES, ALLURES] as { nom: string }[][];
/** The order in which one gets dressed. */
/** -3: no animal at all, a photograph. */
const ONGLETS = [-2, -1, -3, 2, 3, 6, 7, 4, 0, 5, 8, 1], NOMS = (o: number) => (o === -2 ? "Tenues" : o === -3 ? "Ma vraie tête" : o < 0 ? "Bête" : RAYONS[o]);
/** What lies on shelf `o`, and the same clothes with something else from it. */
const porte = (k: Look, o: number) => (o < 6 ? k.l[o] : (k.p?.[o - 6] ?? 0));
const avec = (k: Look, o: number, i: number): Look => {
  const l = [...k.l] as Look["l"], p = [...(k.p ?? [0, 0, 0])] as NonNullable<Look["p"]>;
  if (o < 6) l[o] = i;
  else p[o - 6] = i;
  return { ...k, l, p };
};
/** Whole outfits, for those who never know what to put on: shelf, thing, and its dye. */
const TENUES: { nom: string; look: Look }[] = ([
  ["Au naturel"],
  ["Pirate", [2, "Cow-boy", 9], [3, "Pirate"], [4, "Dents en or"], [5, "Chaîne en or"], [7, "Balafre"], [1, "Couchant"]],
  ["Star", [3, "Soleil"], [4, "Rouge à lèvres"], [5, "Boa"], [7, "Paillettes"], [1, "Vedette"], [8, "Élancée"]],
  ["Disco", [2, "Afro disco"], [3, "Rondes", 8], [5, "Chaîne en or"], [7, "Paillettes"], [8, "Danseuse"], [1, "Disco"]],
  ["Vacances", [2, "Chapeau de paille"], [3, "Soleil"], [4, "Paille"], [5, "Bouée"], [1, "Plage"]],
  ["Punk", [2, "Crête", 4], [6, "Fardés"], [4, "Langue"], [5, "Chaîne en or", 9], [7, "Balafre"], [1, "Laser"]],
  ["Vampire", [2, "Haut-de-forme"], [6, "Dorés"], [4, "Vampire"], [5, "Cape"], [0, "Neige"], [1, "Nuit"]],
  ["Viking", [2, "Viking"], [4, "Barbe rousse"], [7, "Guerre"], [6, "Fâchés"], [8, "Trapue"], [1, "Flocons"]],
  ["Hippie", [2, "Couronne de fleurs"], [3, "Rondes", 2], [5, "Collier de fleurs"], [7, "Cœurs"], [1, "Nuages"]],
  ["Héros", [3, "Masque de héros", 1], [5, "Cape", 6], [8, "Trapue"], [1, "Cible"]],
  ["Fête", [2, "Gâteau"], [3, "Étoiles"], [5, "Nœud papillon", 8], [7, "Rosies"], [1, "Cœurs"]],
  ["Mariage", [2, "Haut-de-forme"], [3, "Monocle"], [4, "Rose"], [5, "Nœud papillon", 9], [6, "Amour"], [1, "Bonbon"]],
  ["Bébé", [2, "Charlotte"], [4, "Tétine"], [5, "Bavoir"], [6, "Manga"], [7, "Poupée"], [8, "Grosse tête"], [1, "Lagon"]],
  ["Dimanche", [2, "Bigoudis"], [3, "Concombres"], [4, "Rouge à lèvres"], [5, "Perles"], [1, "Prune"]],
  ["Cousin d’Astérion", [2, "Cornes d’Astérion"], [0, "Chocolat"], [5, "Clochette"], [6, "Endormis"], [7, "Cœurs"], [1, "Cœurs"]],
  ["Dans l’espace", [2, "Casque audio", 5], [3, "Ski", 7], [0, "Galaxie"], [4, "Bulle"], [8, "Gélatine"], [1, "Nuit"]],
] as [string, ...[number, string, number?][]][]).map(([nom, ...l]) => {
  let look: Look = { l: [0, 0, 0, 0, 0, 0], p: [0, 0, 0], c: [0, 0, 0, 0] };
  for (const [o, quoi, bain] of l) (look = avec(look, o, ETAGERES[o].findIndex((x) => x.nom === quoi))), bain && (look.c![o - 2] = bain);
  return { nom, look };
});

/** What this telephone wears, from one evening to the next. */
export const monLook = (): Look | null => {
  try {
    return propre(JSON.parse(kept("soiree.look") ?? "null"));
  } catch {
    return null;
  }
};
export function vestiaire(k: Main, qui: Tete, face: () => Tete | null, dit: (look: Look, id?: Tete, f?: true) => void, vrai: () => number = () => 0) {
  const { el } = k;
  let look: Look = monLook() ?? { ...NU, l: [...NU.l] }, id = qui, onglet = monLook() ? 2 : -2, attend = 0;
  const stop: (() => void)[] = [], moi: Main = { ...k, fin: (f) => stop.push(f) };
  const garde = (tete?: Tete) => (keep("soiree.look", JSON.stringify(look)), dit(look, tete));
  const miroir = k.toile((g, w, h, t) => tete(g, id, w / 2, h * 0.56, h * 0.4, { t: t + 0.5, joie: 0.52 + 0.3 * Math.sin(t * 1.4), essai: look }), true, "miroir");
  const nom = el("input", { type: "text", maxlength: LONG_NOM, placeholder: "Petit nom", autocomplete: "off", autocapitalize: "words", enterkeyhint: "done", "aria-label": "Votre petit nom", value: look.nom ?? "" });
  const change = () => {
    const l = propre({ ...look, nom: nom.value })!;
    if (l.nom !== look.nom) (look = l), garde();
  };
  nom.addEventListener("input", () => (clearTimeout(attend), (attend = window.setTimeout(change, 500))));
  nom.addEventListener("keydown", (e) => e.key === "Enter" && nom.blur());
  nom.addEventListener("blur", change);
  const choix = el("div", { class: "cintres" }), onglets = ONGLETS.map((o) => el("button", { onclick: () => ((onglet = o), k.vibre(12), range()) }, NOMS(o)));
  // The dye: only for what one puts on.
  const bains = el("div", { class: "bains" }, ...BAINS.map(({ nom, c }, i) => el("button", { "aria-label": `Couleur : ${nom}`, onclick: () => {
    const l = [...(look.c ?? [0, 0, 0, 0])] as NonNullable<Look["c"]>;
    (l[onglet - 2] = i), (look = { ...look, c: l }), k.vibre(12), k.bip(520 + i * 30, 0.06), garde(), marque();
  } }, el("i", { style: c ? `background:${c}` : "" }))));
  const essaie = (i: number) => {
    look = onglet < 0 ? { ...TENUES[i].look, nom: look.nom } : avec(onglet === 6 && i ? avec(look, 3, 0) : look, onglet, i);
    k.vibre(18), k.bip(420 + i * 22, 0.07);
    garde();
    marque();
  };
  let boutons: HTMLButtonElement[] = [];
  const memes = (a: Look, b: Look) => cleLook(propre(a)!) === cleLook(propre(b)!);
  const marque = () => {
    const o = onglet, teint = o > 1 && o < 6 && porte(look, o) > 0;
    bains.classList.toggle("cache", !teint);
    if (teint) [...bains.children].forEach((b, i) => b.setAttribute("aria-pressed", String((look.c?.[o - 2] ?? 0) === i)));
    boutons.forEach((b, i) => {
      b.setAttribute("aria-pressed", String(o === -2 ? memes(look, TENUES[i].look) : o < 0 ? TETES[i].id === id : porte(look, o) === i));
      // Seen on oneself, with the rest of what one wears.
      const qui2 = o === -1 ? TETES[i].id : id, essai = o === -2 ? TENUES[i].look : o < 0 ? look : avec(o === 6 ? avec(look, 3, 0) : look, o, i);
      b.replaceChildren(moi.toile((g, w, h) => {
        if (o === 1) return g.save(), g.beginPath(), disc(g, w / 2, h / 2, w * 0.46), g.clip(), tete(g, qui2, w / 2, h / 2, w * 0.46, { t: 3.3, joie: 0.6, essai }), g.restore();
        tete(g, qui2, w / 2, h * 0.57, w * 0.4, { t: 3.3, joie: 0.6, essai });
      }), el("span", {}, o === -2 ? TENUES[i].nom : o < 0 ? TETES[i].nom.replace(/^(la |le |l')/, "") : ETAGERES[o][i].nom));
    });
  };
  // --- The photograph
  let camera: (() => void)[] = [], vu = vrai(), veille = 0;
  const lache = () => (camera.forEach((f) => f()), (camera = []), clearInterval(veille));
  const portrait = (refaire = false) => {
    lache(), (vu = vrai()), (boutons = []), bains.classList.add("cache"), (choix.scrollTop = 0);
    const dis = k.dis;
    if (vu && !refaire) choix.replaceChildren(el("p", {}, vu > 0 ? "Sur le mur, c’est votre vraie tête. Le chapeau et les lunettes se posent dessus." : "Sur le mur, c’est l’animal."), el("button", { class: "gros", onclick: () => (k.vibre(18), dis({ r: "tronche", a: vu > 0 ? "non" : "oui" })) }, vu > 0 ? "Remettre l’animal" : "Ma vraie tête"), el("button", { class: "petit", onclick: () => portrait(true) }, "Refaire la photo"));
    else choix.replaceChildren(...appareil({ ...k, fin: (f) => camera.push(f), suivre: () => 0, dis: (r) => (r.r === "photo" ? dis({ r: "tronche", a: "photo", d: r.d, k: r.k, sur: r.sur }) : r.r === "mine" ? dis({ r: "tronche", a: "mine", o: r.o }) : r.r === "passe" && ((onglet = -2), range())) }, { t: "photo", dit: "Ce soir, elle remplace l’animal" }, () => 0));
    veille = window.setInterval(() => vrai() !== vu && portrait(), 250);
  };
  const range = () => {
    lache(), choix.classList.toggle("selfie", onglet === -3), v.classList.toggle("en-photo", onglet === -3);
    onglets.forEach((b, i) => b.setAttribute("aria-pressed", String(ONGLETS[i] === onglet)));
    onglets[ONGLETS.indexOf(onglet)].scrollIntoView({ inline: "center", block: "nearest" });
    if (onglet === -3) return portrait();
    boutons = (onglet === -2 ? TENUES : onglet < 0 ? TETES : ETAGERES[onglet]).map((x, i) => el("button", { disabled: onglet === -1 && (x as { id?: Tete }).id === face(), onclick: () => {
      if (onglet !== -1) return essaie(i);
      id = TETES[i].id;
      k.vibre(18), k.bip(520, 0.07), garde(id), marque();
    } }));
    choix.replaceChildren(...boutons);
    choix.scrollTop = 0;
    marque();
  };
  const hasard = () => {
    const de = (n: number) => Math.floor(Math.random() * n), n = ETAGERES.map((e, i) => (Math.random() < [1, 1, 0.8, 0.6, 0.6, 0.7, 0.6, 0.5, 0.4][i] ? de(e.length) : 0));
    look = { nom: look.nom, l: n.slice(0, 6) as Look["l"], p: n.slice(6) as Look["p"], c: [0, 1, 2, 3].map(() => (Math.random() < 0.5 ? de(BAINS.length) : 0)) as Look["c"] };
    k.vibre([20, 40, 20]), k.bip(660, 0.08), garde(), marque();
  };
  const ferme = () => {
    if (!v.isConnected) return;
    clearTimeout(attend), lache(), change(), stop.forEach((f) => f()), dit(look, undefined, true), v.remove();
  };
  const v = el("div", { class: "voile feuille robe" }, el("div", { class: "psyche" }, miroir, el("div", {}, nom, el("button", { class: "petit", onclick: hasard }, "Au hasard"))), el("div", { class: "onglets" }, ...onglets), choix, bains, el("button", { class: "gros vert", onclick: ferme }, "Superbe"));
  document.body.append(v);
  range();
  return ferme;
}
