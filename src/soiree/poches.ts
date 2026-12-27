// In the back room, a telephone is what one hides under the table.
import { cartouche, marcelRond, nomOutil, NOMS_OUTILS, outil, tromblon as arme } from "./arsenal";
import type { Outil, Place } from "./cartouches";
import { carteJeu, crocodile, dent } from "./crocodile";
import { NOMS_CARTES, type Carte } from "./menteurs";
import type { Main } from "./mallette";
import { cornet, de } from "./des";
import { COUPS, COUREURS, somme } from "./hasards";
import { min, sin } from "./pinceau";
import { tete } from "./tetes";
import type { Mode, Tete } from "./textes";
import { coureur, farce } from "./tierce";
import { carte21 } from "./vingtun";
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

// --- The other tables ----------------------------------------------------------------------------------------
/** Three dice in a hand: a touch keeps one. They tumble from the throw until the wall says what they show. */
export function des(k: Main, v: Dit<"des">): Enfants {
  const boite = k.el("div", { class: "table" }), T = () => performance.now() / 1000;
  /** `de`: since when it rolls; `pose`: when it lands. */
  const roule = v.des.map(() => ({ de: -9, pose: -9 }));
  let pris = [...v.garde], envoye = false, lance = false;
  const jette = (garde: boolean[], t: number) => roule.forEach((r, i) => !garde[i] && ((r.de = t), (r.pose = t + 9)));
  const dis = (a: "lance" | "stop") => () => {
    if (envoye || !v.tour) return;
    (envoye = true), k.vibre(a === "lance" ? [20, 40, 20, 40, 60] : 30), a === "lance" ? k.bip(180, 0.25, "square", 420) : k.bip(520, 0.12);
    k.dis({ r: "des", a, g: pris });
    // The hand has let go: no waiting for the wall to see them roll.
    if (a === "lance") (lance = true), jette(pris, T());
    marque();
  };
  // The three of them stay the same from one throw to the next: only what they show changes.
  const les = v.des.map((_, i) => k.el("button", { class: "le-de", onclick: () => ((pris[i] = !pris[i]), k.vibre(12), k.bip(440 + 120 * i, 0.05), marque()) }, k.toile((g, w, h) => {
    const r = roule[i], t = T(), q = t < r.pose ? 1 : Math.max(0, 1 - (t - r.pose) * 3.2), u = t - r.de, s = min(w * 0.68, h * 0.42), sens = i % 2 ? -1 : 1;
    // In the air it turns; it lands on its face, and rocks once.
    const saute = q === 1 ? 0.16 + 0.84 * Math.abs(sin(u * 7.5 + i * 1.1)) : q * q * Math.abs(sin(q * 5)), face = q === 1 ? 1 + ((Math.floor(u * 13) * 5 + i * 2) % 6) : v.des[i];
    de(g, face, w / 2, h * 0.58 - h * 0.17 * saute, s, sens * (q === 1 ? 0.5 * sin(u * 9 + i) : 0.45 * q * q * sin(q * 9)), !!pris[i] && q < 1);
  }, true)));
  const trois = k.el("div", { class: "trois" }), cuir = k.toile((g, w, h, t) => cornet(g, w / 2, h / 2, min(h * 0.7, w * 0.5), 0.12 * sin(t * 2)), true);
  const relance = k.el("button", { class: "gros rose", onclick: dis("lance") }), garde = k.el("button", { class: "gros vert", onclick: dis("stop") }, "Je garde");
  const marque = () => {
    const jeu = v.des.some((x) => x > 0);
    les.forEach((b, i) => {
      b.setAttribute("aria-pressed", String(!!pris[i]));
      b.setAttribute("aria-label", v.des[i] ? `Dé ${v.des[i]}` : "Dé");
      b.disabled = envoye || !v.tour || !v.des[i] || !v.reste;
    });
    relance.disabled = envoye || pris.every(Boolean), (garde.disabled = envoye);
    relance.textContent = jeu ? `Relancer (${v.reste})` : "Lancer !";
  };
  const dessine = () => {
    const jeu = v.des.some((x) => x > 0), la = v.tour || jeu;
    if (trois.firstChild !== (la ? les[0] : cuir)) trois.replaceChildren(...(la ? les : [cuir]));
    marque();
    boite.replaceChildren(...[
      k.el("div", { class: "rang-t" }, k.el("h2", {}, v.vies ? (v.tour ? "À vous !" : `Tour : ${v.qui}`) : "Fantôme"), coeurs(k, v.vies, 2)),
      k.el("p", { class: "souffle" }, v.bat ? `À battre : ${v.bat}` : v.tour ? "Visez 4, 2, 1." : "Croisez les doigts."),
      trois,
      v.tour && jeu && v.reste ? k.el("p", { class: "souffle" }, "Touchez ceux que vous gardez") : null,
      v.tour && v.reste ? relance : null,
      v.tour && jeu ? garde : null,
    ].filter((x) => !!x) as HTMLElement[]);
  };
  dessine();
  k.suivre((x) => {
    if (x.t !== "des") return;
    const t = T();
    if (x.roule !== v.roule && x.tour) {
      // Those that were not kept land one after the other. Thrown by the wall itself: they roll a moment first.
      let n = 0;
      roule.forEach((r, i) => {
        if (lance ? r.pose <= t : pris[i] && v.des[i] === x.des[i]) return;
        if (!lance) r.de = t;
        r.pose = t + (lance ? 0.05 : 0.6) + 0.13 * n++;
      });
      k.vibre([15, 90, 15, 90, 15]), (lance = false);
    } else if (!x.tour) (lance = false), roule.forEach((r) => (r.pose = min(r.pose, t)));
    if (x.tour && !v.tour) k.vibre([40, 60, 40]), k.bip(660, 0.14, "triangle", 990);
    (pris = [...x.garde]), (envoye = lance), (v = x), dessine();
  });
  return [boite];
}
export function vingt(k: Main, v: Dit<"vingt">): Enfants {
  const boite = k.el("div", { class: "table" });
  let envoye = false;
  const dis = (a: "carte" | "reste" | "refile") => () => {
    if (envoye || !v.tour) return;
    (envoye = true), k.vibre(25), k.bip(a === "refile" ? 300 : 520, 0.12, "triangle", a === "refile" ? 900 : 640), k.dis({ r: "vingt", a }), dessine();
  };
  const dessine = () => {
    const s = somme(v.main), n = v.main.length;
    boite.replaceChildren(...[
      k.el("div", { class: "rang-t" }, k.el("h2", {}, v.vies ? (v.tour ? "À vous !" : `Tour : ${v.qui}`) : "Fantôme"), coeurs(k, v.vies, 2)),
      n ? k.el("p", { class: `total ${s > 21 ? "trop" : s === 21 ? "pile" : ""}` }, `${s}`, k.el("small", {}, " / 21")) : null,
      k.el("div", { class: `mains ${v.tour ? "" : "attend"}` }, ...v.main.map((c, i) => k.el("div", { class: "carte-m", "data-cachee": i ? null : "1" }, k.toile((g, w, h) => carte21(g, c, w / 2, h / 2, min(h * 0.9, w * 1.3), 0, 1))))),
      n ? k.el("p", { class: "souffle" }, v.stop && !v.tour ? "Vous restez là." : "La première est secrète.") : k.el("p", { class: "souffle" }, "Vous hantez la table."),
      v.tour ? k.el("div", { class: "deux" }, k.el("button", { class: "gros vert", disabled: envoye, onclick: dis("carte") }, "Carte"), k.el("button", { class: "gros", disabled: envoye, onclick: dis("reste") }, "Je reste")) : null,
      v.tour && v.refile ? k.el("button", { class: "gros rose", disabled: envoye, onclick: dis("refile") }, `Refiler le ${v.main[n - 1]}`) : null,
    ].filter((x) => !!x) as HTMLElement[]);
  };
  dessine();
  k.suivre((x) => {
    if (x.t !== "vingt") return;
    if (x.main.length > v.main.length && v.main.length) k.vibre(20);
    if (x.tour && !v.tour) k.vibre([40, 60, 40]), k.bip(660, 0.14, "triangle", 990);
    (envoye = false), (v = x), dessine();
  });
  return [boite];
}
/** First a bet; then four birds, three tricks, and no shame. */
export function tierce(k: Main, v: Dit<"tierce">): Enfants {
  const boite = k.el("div", { class: "table" });
  const dessine = () => {
    const mise = v.coups.length === 0;
    boite.replaceChildren(
      k.el("h2", { class: "centre" }, mise ? (v.mien < 0 ? "Vous misez sur…" : "C’est noté.") : "Trichez !"),
      ...v.noms.map((nom, o) => k.el(mise ? "button" : "div", { class: `coureur ${v.mien === o ? "mien" : ""}`, style: `--c:${COUREURS[o].c}`, ...(mise ? { disabled: v.mien >= 0, onclick: () => (k.vibre(25), k.bip(520, 0.1), k.dis({ r: "tierce", o, c: -1 })) } : {}) },
        k.toile((g, w, h, t) => coureur(g, o, w * 0.44, h * 0.95, h / 200, t + o, { v: mise ? 0.35 : 1 }), true),
        mise && k.el("b", {}, nom),
        ...(mise ? [] : COUPS.map((c, q) => k.el("button", { class: "farce", disabled: v.coups[q], "aria-label": `${["Banane", "Café", "Bisou"][q]} : ${nom}`, onclick: () => !v.coups[q] && ((v.coups = v.coups.map((x, z) => x || z === q)), k.vibre(40), k.bip([300, 700, 880][q], 0.15, "triangle", [90, 1100, 1200][q]), k.dis({ r: "tierce", o, c: q }), dessine()) }, k.toile((g, w, h) => farce(g, c, w / 2, h / 2, min(w, h) * 0.4)))))),
      ),
    );
  };
  dessine();
  k.suivre((x) => {
    if (x.t !== "tierce") return;
    const neuf = x.mien !== v.mien || x.coups.length !== v.coups.length || x.coups.some((c, i) => c !== v.coups[i]);
    v = { ...x, coups: [...x.coups] };
    if (neuf) dessine();
  });
  return [boite];
}
