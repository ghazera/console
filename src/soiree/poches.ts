// In the back room, a telephone is what one hides under the table.
import { cartouche, marcelRond, nomOutil, NOMS_OUTILS, outil, tromblon as arme } from "./arsenal";
import type { Outil, Place } from "./cartouches";
import { carteJeu, crocodile, dent } from "./crocodile";
import { NOMS_CARTES, type Carte } from "./menteurs";
import type { Main } from "./mallette";
import { min, sin } from "./pinceau";
import { tete } from "./tetes";
import type { Mode, Tete } from "./textes";
import type { Vue } from "./vues";

type Enfants = (Node | string | null | false | undefined)[];
type Dit<T extends Vue["t"]> = Extract<Vue, { t: T }>;
const ton = () => (document.documentElement.dataset.ton ?? "verre") as Mode;
const visage = (k: Main, qui: Tete | null) => k.toile((g, w) => (qui ? tete(g, qui, w / 2, w / 2, w / 2, { t: 3.3, joie: 0.5 }) : marcelRond(g, w / 2, w / 2, w / 2, 3.3)));
/** Hearts, lit or not. */
const coeurs = (k: Main, n: number, max: number) => k.el("span", { class: "coeurs", "aria-label": `${n} vie${n > 1 ? "s" : ""}` }, ...Array.from({ length: max }, (_, i) => k.el("i", { class: i < n ? "" : "vide" }, "♥")));

export function tromblon(k: Main, v: Dit<"tromblon">): Enfants {
  const boite = k.el("div", { class: "table" });
  /** What is about to be used: shown before it is. */
  let choisi: Outil | null = null, tire = false, avant = v;
  const cartouches = () => k.toile((g, w, h, t) => {
    const n = v.file.length, p = min(w / (n + 1.3), h * 0.62), x0 = w / 2 - ((n - 1) * p) / 2;
    v.file.forEach((c, i) => {
      const x = x0 + i * p, r = i ? h * 0.27 : h * 0.36;
      if (!i) (g.fillStyle = "rgba(255,226,150,.2)"), g.beginPath(), g.arc(x, h * 0.48, r * 1.28, 0, 7), g.fill();
      cartouche(g, c, x, h * 0.48 + (i ? h * 0.06 : 2 * sin(t * 4)), r, i ? 0 : 0.05 * sin(t * 3));
    });
  }, true, "bande");
  const rang = () => k.el("div", { class: "rang-t" }, k.el("h2", {}, v.vies ? (v.tour ? "À vous !" : `Tour : ${v.qui}`) : "Fantôme"), coeurs(k, v.vies, v.max));
  const attente = (): Enfants => [
    rang(), cartouches(),
    v.vies ? null : k.el("p", { class: "souffle" }, v.file.length ? "Vous voyez la prochaine. Aidez… ou mentez." : "Vous verrez la prochaine cartouche."),
    k.el("div", { class: "objets" }, ...v.outils.map((o) => k.el("div", { class: "objet" }, k.toile((g, w) => outil(g, o.k, w / 2, w / 2, w * 0.42, 2, ton() === "nuage"))))),
    k.el("button", { class: "gros grand nargue", onclick: () => (k.vibre(20), k.dis({ r: "tromblon", a: "nargue" })) }, "Mettre la pression"),
  ];
  const cible = (p: Place, qui: Tete | null, act: () => void, on = false) => k.el("button", { class: "cible", "aria-pressed": String(on), onclick: act }, visage(k, qui), k.el("span", {}, p === 2 ? "Marcel" : qui === k.moi() ? "Moi" : "L’autre"));
  const tour = (): Enfants => {
    const o = choisi && v.outils.find((x) => x.k === choisi);
    const sers = (c?: Place) => {
      if (tire) return;
      tire = true;
      k.vibre(30), k.bip(520, 0.12, "triangle", 880);
      k.dis({ r: "outil", k: choisi!, ...(c === undefined ? {} : { c }) });
    };
    return [
      rang(), cartouches(),
      v.outils.length ? k.el("div", { class: "objets" }, ...v.outils.map((x) => k.el("button", { class: "objet", "aria-label": nomOutil(x.k, ton()), "aria-pressed": String(choisi === x.k), disabled: !x.bon, onclick: () => ((choisi = choisi === x.k ? null : x.k), k.bip(600), dessine()) }, k.toile((g, w) => outil(g, x.k, w / 2, w / 2, w * 0.42, 2, ton() === "nuage"))))) : null,
      o ? k.el("div", { class: "fiche" }, k.el("b", {}, nomOutil(o.k, ton())), k.el("span", {}, NOMS_OUTILS[o.k][1])) : null,
      ...(o
        ? o.sur && o.sur.length > 1
          ? [k.el("div", { class: "cibles" }, ...o.sur.map((p) => cible(p, p === 2 ? null : (v.cibles.find((c) => c.p === p)?.tete ?? null), () => sers(p)))), k.el("button", { class: "petit", onclick: () => ((choisi = null), dessine()) }, "Non, rien")]
          : [k.el("button", { class: "gros vert", onclick: () => sers(o.sur?.[0]) }, "Utiliser"), k.el("button", { class: "petit", onclick: () => ((choisi = null), dessine()) }, "Non, rien")]
        : [
          k.el("div", { class: "cibles" }, ...v.cibles.map((c) => cible(c.p, c.tete, () => (k.vibre(15), k.bip(300), k.dis({ r: "tromblon", a: "vise", c: c.p })), v.vise === c.p))),
          k.el("button", { class: `gros feu ${v.double ? "double" : ""}`, disabled: v.vise < 0, onclick: () => {
            if (tire || v.vise < 0) return;
            tire = true;
            k.vibre(60), k.bip(180, 0.1, "square", 90);
            k.dis({ r: "tromblon", a: "feu", c: v.vise });
          } }, k.toile((g, w, h) => arme(g, w * 0.4, h * 0.52, h / 190, 0, { gros: v.double ? 1 : 0 })), v.vise < 0 ? "Sur qui ?" : v.double ? "Feu ! ×2" : "Feu !"),
        ]),
    ];
  };
  const dessine = () => boite.replaceChildren(...(v.tour ? tour() : attente()).filter((x): x is Node | string => !!x));
  dessine();
  k.suivre((x) => {
    if (x.t !== "tromblon") return;
    // Something new is known, or gone: the finger may act again.
    if (x.outils.map((o) => o.k).join() !== avant.outils.map((o) => o.k).join() || x.tour !== avant.tour || x.file.length !== avant.file.length) choisi = null;
    tire = false;
    if (x.tour && !avant.tour) k.vibre([40, 60, 40]), k.bip(660, 0.14, "triangle", 990);
    v = avant = x;
    dessine();
  });
  return [boite];
}

/** Five cards, and a straight face. */
export function menteur(k: Main, v: Dit<"menteur">): Enfants {
  const boite = k.el("div", { class: "table" });
  let pris = new Set<number>(), envoye = false, avant = v;
  const carte = (c: Carte, i: number) => {
    const b = k.el("button", { class: "carte-m", "aria-pressed": String(pris.has(i)), "aria-label": NOMS_CARTES[c][0], onclick: () => {
      if (!v.tour || v.doit || envoye) return;
      if (pris.has(i)) pris.delete(i);
      else if (pris.size < 3) pris.add(i);
      else return k.vibre(60);
      k.vibre(10), k.bip(480 + 90 * pris.size), dessine();
    } }, k.toile((g, w, h) => carteJeu(g, c, w / 2, h / 2, min(h * 0.92, w * 1.3), 0, 1, 2)));
    return b;
  };
  const dessine = () => {
    const n = pris.size, d = v.dernier, [un, des] = NOMS_CARTES[v.table];
    const accuse = v.tour && d && !d.moi && k.el("button", { class: "gros rose", onclick: () => !envoye && ((envoye = true), k.vibre(70), k.bip(220, 0.2, "square", 140), k.dis({ r: "menteur", a: "accuse" })) }, "Menteur !");
    boite.replaceChildren(...[
      k.el("div", { class: "rang-t" }, k.el("h2", {}, v.vies ? (v.tour ? "À vous !" : `Tour : ${v.qui}`) : "Fantôme"), coeurs(k, v.vies, v.max)),
      k.el("p", { class: "souffle" }, d ? `${d.qui} : « ${d.n} ${d.n > 1 ? des : un} »` : `On ne pose que des ${des}.`),
      v.vu ? k.el("div", { class: "vues" }, ...v.vu.map((c) => k.toile((g, w, h) => carteJeu(g, c, w / 2, h / 2, min(h * 0.92, w * 1.3), 0, 1, 2)))) : null,
      v.vies ? k.el("div", { class: `mains ${v.tour ? "" : "attend"}` }, ...v.main.map(carte)) : k.el("p", { class: "souffle" }, v.vu ? "Vous voyez les cartes. Aidez… ou mentez." : "Vous verrez les cartes posées."),
      v.tour && !v.doit ? k.el("button", { class: "gros vert", disabled: !n || envoye, onclick: () => n && !envoye && ((envoye = true), k.vibre(25), k.dis({ r: "menteur", a: "pose", c: [...pris].sort((a, b) => a - b) })) }, n ? `« ${n} ${n > 1 ? des : un} »` : "1 à 3 cartes") : null,
      accuse || null,
      v.vies && !v.tour ? k.el("p", { class: "souffle" }, "Restez de marbre.") : null,
    ].filter((x) => !!x) as HTMLElement[]);
  };
  dessine();
  k.suivre((x) => {
    if (x.t !== "menteur") return;
    if (x.main.length !== avant.main.length || x.tour !== avant.tour || x.table !== avant.table) pris = new Set();
    envoye = false;
    if (x.tour && !avant.tour) k.vibre([40, 60, 40]), k.bip(660, 0.14, "triangle", 990);
    v = avant = x;
    dessine();
  });
  return [boite];
}
/** One finger, and courage. */
export function croco(k: Main, v: Dit<"croco">): Enfants {
  let fait = -1;
  const L = 640, z = k.el("div", { class: "pave gueule" }, k.toile((g, w, h, t) => crocodile(g, w / 2, h * 0.5, min(w / L, h / 470), { dents: v.dents.map((d, i) => d || i === fait), ouvre: 1, dort: 0.85 + 0.15 * sin(t), t }), true));
  v.dents.forEach((d, i) => {
    const [x, y] = dent(i, v.dents.length), b = k.el("button", { class: "dent", "aria-label": `Dent ${i + 1}`, disabled: d, onclick: () => {
      if (fait >= 0) return;
      fait = i;
      k.vibre(45), k.bip(420, 0.12, "triangle", 260);
      k.dis({ r: "dent", i });
    } });
    // Over the picture, wherever it ended up.
    b.style.setProperty("--x", String(x)), b.style.setProperty("--y", String(y - 14));
    z.append(b);
  });
  const place = () => z.isConnected && z.style.setProperty("--s", String(min(z.clientWidth / L, z.clientHeight / 470)));
  requestAnimationFrame(place);
  const id = setInterval(place, 400);
  k.fin(() => clearInterval(id));
  return [k.el("h2", { style: "text-align:center" }, v.n > 1 ? `Encore ${v.n} dents` : "Appuyez sur une dent"), z];
}
