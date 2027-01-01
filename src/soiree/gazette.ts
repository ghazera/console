// La Gazette du Marais: tonight's issue, printed for tonight's bomb. One tears through it looking for the right page.
import { bombeNue, CALME, MODELES } from "./bombes";
import type { Bouton, Genre, Page, Regles } from "./engin";
import { tourne, type Main } from "./mallette";
import { disc, floor, max, min, sin } from "./pinceau";
import { glyphe, TEINTES } from "./rebus";
import { NOMS, plan, trogne, vignette } from "./trognes";
import type { Vue } from "./vues";

type Enfant = Node | string | null | false | undefined;
const ENCRE = "#2b1f1a";
/** Three headlines for each page; the news is never quite about the bomb. */
const TITRES: Record<Genre, [string, string, string]> = {
  fils: ["Des fils en baisse", "Il coupe le mauvais fil, sa belle-mère aussi", "Le fil de l’histoire s’arrête là"],
  signes: ["Vos quatre signes", "L’horoscope avait tout prévu, sauf lui-même", "Ascendant limace : méfiance"],
  bouton: ["Vends gros bouton", "Gros bouton, peu servi, cause peur", "Il appuie pour voir. Il a vu."],
  radio: ["Ce soir, des prouts", "La fanfare joue à huis clos, et c’est tant mieux", "Un concert applaudi fenêtre ouverte"],
  mots: ["Mots croisés", "Dictée : le maire recopie cent fois « maire »", "Il épelle son nom, personne ne vient"],
  chorale: ["La chorale chante faux, exprès", "Quatre voix, aucune d’accord", "Le rouge chante, le voisin déménage"],
  marais: ["Perdu dans le marais", "Promenade : revenez, on vous le demande", "Le sentier était une anguille"],
  memoire: ["La mémoire de Mémé", "Elle se souvient de tout, surtout de vous", "Où ai-je mis mes clés, tome IV"],
  code: ["Il manque des lettres", "Le facteur les rapporte dans le désordre", "Un mot de cinq lettres, et de trop"],
  etoiles: ["Le ciel cette nuit", "Une constellation en forme de slip divise la ville", "Astronomie : il fallait lever la tête"],
  coffre: ["Le coffre du notaire", "Il oublie le code, il épouse le serrurier", "Vol à la banque : il manquait une pile"],
  suspect: ["Avis de recherche", "Ils courent toujours, sauf un, qui boite", "Six suspects, un seul peigne"],
  fioles: ["La recette du jour", "Santé : remuez, mais pas trop près", "Le bar rouvre, sans plafond"],
};
const UNES: Record<string, [string, string]> = {
  colis: ["Un colis sème la panique", "Il n’était pas affranchi."], gateau: ["Trente bougies, une mèche", "La fête est maintenue."], cocotte: ["Elle siffle depuis mardi", "Le voisin aussi."], canard: ["Le canard refuse de parler", "Il a demandé un avocat."],
  jukebox: ["Il ne joue plus que tic tac", "Les gens dansent quand même."], nain: ["Le nain était au courant", "Le jardin a été évacué."], grille: ["Petit-déjeuner reporté", "Beurrez, mais de loin."],
};
export function gazette(k: Main, v: Extract<Vue, { t: "journal" }>): Enfant[] {
  const { el } = k, { journal: p } = v, m = MODELES[v.modele] ?? MODELES[0], dessin = (g: Genre) => k.toile((c, w) => ((c.fillStyle = c.strokeStyle = ENCRE), vignette(c, g, w)));
  /** A finger strikes out what cannot be: the paper is theirs. */
  const raye = <T extends HTMLElement>(e: T) => (e.addEventListener("click", () => (e.classList.toggle("barre"), k.bip(1300, 0.04, "sine", 700))), e);
  const puce = (c: Bouton, dit?: string | number) => {
    const b = el("span", { class: "puce", "aria-label": c }, dit === undefined ? c : String(dit));
    b.style.background = TEINTES[c];
    return b;
  };
  const regles = (l: Regles) => el("ol", {}, ...l.map(([si, fais]) => raye(el("li", {}, el("span", {}, si), el("b", {}, fais)))));
  const corps = (x: Page): [string, Enfant[]] => {
    if (x.k === "fils") return ["Du haut vers le bas, la première phrase vraie décide. Coupez :", [regles(x.regles), el("small", {}, "Un fil coupé compte encore.")]];
    if (x.k === "signes") return ["Une seule colonne les contient tous. Appuyez de haut en bas.", [el("div", { class: "colonnes" }, ...x.colonnes.map((c, i) => el("div", {}, el("b", {}, ["Flamant", "Crevette", "Limace"][i]), ...c.map((s) => raye(k.toile((g, w, h) => glyphe(g, s, w / 2, h / 2, min(w, h) * 0.42)))))))]];
    if (x.k === "bouton") return ["La première phrase vraie décide.", [regles(x.regles), el("p", { class: "dit" }, "Tenu, il s’allume. Lâchez quand l’horloge montre un…"), el("div", { class: "lumieres" }, ...x.lumieres.map(([c, n]) => {
      const b = el("span", {}, el("b", {}, String(n)), c);
      b.style.background = TEINTES[c];
      return b;
    }))]];
    if (x.k === "radio") return ["Quatre notes, courtes ou longues. À chaque air sa station.", [el("div", { class: "airs" }, ...x.airs.map(([c, n]) => raye(el("div", {}, el("span", {}, ...c.map((q) => el("i", { class: q ? "long" : "" }))), el("b", {}, String(n))))))]];
    if (x.k === "mots") return ["Si l’écran dit le premier, touchez le second. Épelez !", [el("div", { class: "couples" }, ...x.couples.map(([a, b]) => raye(el("div", {}, el("span", {}, a), el("b", {}, b)))))]];
    if (x.k === "chorale") return ["À chaque voix, répondez par une autre. Dans l’ordre.", [el("div", { class: "deux-c" }, ...([[x.si, x.oui], ["Sinon", x.non]] as const).map(([t, l]) => raye(el("div", {}, el("b", {}, t), ...l.map(([a, b]) => el("p", {}, puce(a), el("i", {}, "→"), puce(b)))))))]];
    if (x.k === "marais") return ["Deux ronds verts sur la bombe : une seule carte a les mêmes. On ne traverse pas les traits.", [el("div", { class: "cartes-m" }, ...x.plans.map((q) => raye(k.toile((g, w, h) => {
      const s = min(w - 20, h - 20), x0 = (w - s) / 2 + 6, y0 = (h - s) / 2 + 6;
      plan(g, x0, y0, s, q.reperes, q.murs, ENCRE, "#2f9a50"), (g.fillStyle = ENCRE), (g.font = "800 10px 'Archivo Variable', sans-serif"), (g.textAlign = "center"), (g.textBaseline = "middle");
      for (let i = 0; i < 5; i++) g.fillText("ABCDE"[i], x0 + (s / 5) * (i + 0.5), y0 - 8), g.fillText(String(i + 1), x0 - 9, y0 + (s / 5) * (i + 0.5));
    }))))]];
    if (x.k === "memoire") return ["Lisez le grand chiffre, étape par étape. Et retenez ce que vous touchez !", [el("div", { class: "etapes-g" }, ...x.etapes.map((l, i) => el("div", {}, el("b", {}, `Étape ${i + 1}`), ...l.map((d, n) => el("p", {}, el("i", {}, String(n + 1)), d)))))]];
    if (x.k === "code") return ["Un seul de ces mots peut s’écrire avec les lettres des roues.", [el("div", { class: "mots-c" }, ...x.mots.map((w) => raye(el("span", {}, w))))]];
    if (x.k === "etoiles") return ["Cherchez le nom, et guidez le doigt. Dans un sens ou dans l’autre.", [el("div", { class: "figures" }, ...x.figures.map(([n, c]) => raye(el("div", {}, k.toile((g, w, h) => {
      const s = min(w, h), q = s / 4, at = (i: number) => [(w - s) / 2 + ((i % 4) + 0.5) * q, (h - s) / 2 + (floor(i / 4) + 0.5) * q] as const;
      (g.fillStyle = "rgba(43,31,26,.4)");
      for (let i = 0; i < 16; i++) disc(g, ...at(i), q * 0.08), g.fill();
      (g.strokeStyle = "#b3243f"), (g.lineWidth = q * 0.13), (g.lineCap = g.lineJoin = "round"), g.beginPath(), c.forEach((i) => g.lineTo(...at(i))), g.stroke(), (g.fillStyle = ENCRE), c.forEach((i) => (disc(g, ...at(i), q * 0.17), g.fill()));
    }), el("span", {}, n)))))]];
    if (x.k === "coffre") return ["La première phrase vraie donne les trois numéros.", [regles(x.regles), el("small", {}, "Une erreur, et on reprend au premier.")]];
    if (x.k === "suspect") return ["Un seul est sur la photo. Les autres lui ressemblent. Donnez son nom.", [el("div", { class: "avis" }, ...x.avis.map(([n, t]) => raye(el("div", {}, k.toile((g, w, h) => trogne(g, t, w / 2, h * 0.55, min(w / 2.9, h / 3.9))), el("span", {}, n)))))]];
    return ["Cherchez le nom. Versez chaque couleur jusqu’à son trait, dans l’ordre.", [el("div", { class: "recettes" }, ...x.recettes.map(([n, l]) => raye(el("div", {}, el("b", {}, n), el("p", {}, ...l.map(([c, q]) => puce(c, `${c} ${q}`)))))))]];
  };
  const tampons = new Map<Genre, HTMLElement>(), tuiles = new Map<Genre, HTMLElement>(), pages: (HTMLElement | null)[] = p.pages.map(() => null);
  const page = (i: number) => {
    if (pages[i]) return pages[i]!;
    const x = p.pages[i], [dit, l] = corps(x), t = el("div", { class: "cachet-g" }, "Réglé");
    tampons.set(x.k, t);
    pages[i] = el("article", { class: `p-${x.k}` }, el("div", { class: "une" }, dessin(x.k), el("div", {}, el("h3", {}, TITRES[x.k][p.titres[i]]), el("p", {}, dit))), ...l, t, el("i", { class: "pli" }));
    return regle(), pages[i]!;
  };
  const [gros, petit] = UNES[m.id], une = el("article", { class: "p-une" }, el("div", { class: "photo-u" }, k.toile((g, w, h) => {
    // A photograph on bad paper: dots, and no colour.
    const c = document.createElement("canvas"), pas = 2.6, W = floor(w / pas), H = floor(h / pas), q = c.getContext("2d")!;
    (c.width = W), (c.height = H), (q.fillStyle = "#d9cdb0"), q.fillRect(0, 0, W, H), q.translate(W / 2, H * 0.52), q.scale(min(W / 900, H / 540), min(W / 900, H / 540)), bombeNue(q, m, { ...CALME, T: 1.2, fait: [false, false, false] });
    // The paper is its own grey: a pale cake would vanish on it, so what is not paper is printed darker.
    const d = q.getImageData(0, 0, W, H).data;
    g.fillStyle = ENCRE;
    for (let y = 0; y < H; y++) for (let x = y % 2; x < W; x += 2) {
      const o = (y * W + x) * 4, sombre = 1 - (d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11) / 255, n = Math.hypot(d[o] - 217, d[o + 1] - 205, d[o + 2] - 176) < 14 ? 0.1 : min(1, 0.3 + sombre * 0.95);
      disc(g, x * pas, y * pas, max(0, n * 2.5 - 0.15)), g.fill();
    }
  }), el("div", {}, el("h3", {}, gros), el("p", {}, petit))), el("div", { class: "sommaire" }, ...p.pages.map((x, i) => {
    const b = el("button", { "data-rubrique": x.k, onclick: () => va(i + 1) }, dessin(x.k), el("b", {}, NOMS[x.k]));
    return tuiles.set(x.k, b), b;
  })));
  let ici = 0, faits = v.faits;
  const regle = () => faits.forEach((g) => (tampons.get(g)?.classList.add("on"), tuiles.get(g)?.classList.add("barre")));
  const feuille = el("div", { class: "page" }, une), titre = el("span", {}, "Le sommaire"), onglets = [el("button", { "aria-label": "Page précédente", onclick: () => va(ici - 1) }, "‹"), el("button", { "aria-label": "Sommaire", onclick: () => va(0) }, titre), el("button", { "aria-label": "Page suivante", onclick: () => va(ici + 1) }, "›")];
  const va = (n: number) => {
    const i = (n + p.pages.length + 1) % (p.pages.length + 1), sens = n < ici;
    if (i === ici) return;
    (ici = i), (titre.textContent = i ? "Sommaire" : "Le sommaire"), k.bip(sens ? 600 : 900, 0.05, "sine", 500), tourne(feuille, () => feuille.replaceChildren(ici ? page(ici - 1) : une), "Y", sens ? "100% 50%" : "0% 50%", 110);
  };
  // A thumb turns the page.
  let x0 = 0, y0 = 0;
  feuille.addEventListener("pointerdown", (e) => ((x0 = e.clientX), (y0 = e.clientY)));
  feuille.addEventListener("pointerup", (e) => Math.abs(e.clientX - x0) > 60 && Math.abs(e.clientX - x0) > 2 * Math.abs(e.clientY - y0) && va(ici + (e.clientX < x0 ? 1 : -1)));
  const cadran = k.toile((g, w, h, t) => {
    const s = max(0, Math.ceil(k.reste()));
    (g.fillStyle = s < 30 ? "#b3243f" : ENCRE), (g.font = `400 ${h * (0.86 + (s < 30 ? 0.05 * sin(t * 8) : 0))}px Shrikhand, serif`), (g.textAlign = "right"), (g.textBaseline = "middle"), g.fillText(`${floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, w, h * 0.55);
  }, true, "heure-g");
  k.suivre((x) => x.t === "journal" && ((faits = x.faits), regle()));
  regle();
  return [el("div", { class: "gazette" }, el("header", {}, el("b", {}, "La Gazette du Marais"), el("span", {}, `N° ${p.numero} · Édition explosive`), cadran), feuille), el("nav", { class: "rubriques" }, ...onglets)];
}
