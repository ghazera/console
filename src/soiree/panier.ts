// The picnic in one's hand: a small map with ten letters, two traps of one's own, one purse for two, one great idea.
import type { Main } from "./mallette";
import { noix, piege, sentier } from "./pieges";
import { max, PI, TAU, type G } from "./pinceau";
import { HAUT, LARGE, LETTRES, NIVEAUX, PIEGES, PLACES, prixDe, SUPERS, ATTENTE, type Piege } from "./siege";
import type { Vue } from "./vues";

type Etat = Extract<Vue, { t: "siege" }>;
export function panier(k: Main, v: Etat): (Node | string | null)[] {
  const { el } = k, now = () => performance.now() / 1000, mien = (Object.keys(PIEGES) as Piege[]).filter((p) => PIEGES[p].camp === v.camp), poses = PLACES.map(() => -9);
  let etat = v, ici: number | null = null, pret = now() + v.sup, sonne = v.sup <= 0;
  const sous = el("output", {}, String(v.sous)), reste = el("span", {}), choix = el("div", { class: "choix-s" });
  const carte = el("div", { class: "carte-s" }, k.toile((g, w, h, t) => {
    g.save();
    g.scale(w / LARGE, h / HAUT);
    g.lineCap = g.lineJoin = "round";
    for (const [q, c] of [[86, "rgba(0,0,0,.25)"], [70, "#ecc98a"]] as const) sentier(g), (g.strokeStyle = c), (g.lineWidth = q), g.stroke();
    g.strokeStyle = "rgba(120,80,30,.5)";
    g.lineWidth = 9;
    g.setLineDash([4, 44]);
    g.lineDashOffset = -t * 40;
    sentier(g);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = "#fff6e2";
    g.fillRect(14, 432, 196, 172);
    g.fillStyle = "rgba(230,50,75,.6)";
    for (let i = 0; i < 4; i++) g.fillRect(14 + i * 49, 432, 24, 172), g.fillRect(14, 432 + i * 43, 196, 21);
    etat.postes.forEach((p, i) => p && piege(g, p[0], PLACES[i][0], PLACES[i][1] + 12, 62 * (1 + 0.5 * max(0, 1 - (now() - poses[i]) * 3)), { t: t + i, tir: (t + i * 0.7) % 1.6, vise: 0.4, niveau: p[1] }));
    g.restore();
  }, true));
  const places = PLACES.map(([x, y], i) => {
    const b = el("button", { "aria-label": `Place ${LETTRES[i]}`, style: `left:${Math.min(93, max(7, (x / LARGE) * 100))}%;top:${(y / HAUT) * 100}%`, onclick: () => {
      ici = ici === i ? null : i;
      k.bip(500 + i * 30, 0.05, "triangle");
      k.dis({ r: "siege", a: "vise", c: ici ?? -1 });
      peint();
    } }, LETTRES[i]);
    return b;
  });
  carte.append(...places);
  const icone = (p: Piege, niveau: number) => k.toile((g: G, w, h, t) => piege(g, p, w / 2, h * 0.62, Math.min(w, h) * 0.4, { t, tir: t % 1.5, vise: 0.3, niveau }), true), cout = (n: number) => el("b", {}, k.toile((g, w, h) => noix(g, w / 2, h / 2, w * 0.36, -0.5)), String(n));
  let vieux = "";
  /** Only what changes: a finger must not miss its button. */
  function peint() {
    const p = ici === null ? null : etat.postes[ici], key = JSON.stringify([ici, p]);
    sous.textContent = String(etat.sous);
    reste.textContent = etat.vague ? `Vague ${etat.vague}/5` : "À vos pièges !";
    places.forEach((b, i) => (b.classList.toggle("ici", i === ici), b.classList.toggle("pris", !!etat.postes[i])));
    if (key !== vieux) {
      vieux = key;
      if (ici === null) choix.replaceChildren(el("p", {}, "Touchez une lettre."));
      else if (p) {
        const [t, n] = p, c = ici;
        choix.replaceChildren(n < NIVEAUX - 1 ? el("button", { "data-prix": prixDe(t, n + 1), onclick: () => (k.vibre(25), k.dis({ r: "siege", a: "monte", c })) }, icone(t, n + 1), el("span", {}, "Améliorer"), cout(prixDe(t, n + 1))) : el("p", {}, `${PIEGES[t].nom} : au maximum !`));
      } else {
        const c = ici;
        choix.replaceChildren(...mien.map((t) => el("button", { "data-prix": PIEGES[t].prix, onclick: () => (k.vibre(25), k.dis({ r: "siege", a: "pose", c, k: t })) }, icone(t, 0), el("span", {}, PIEGES[t].nom), el("small", {}, PIEGES[t].dit), cout(PIEGES[t].prix))));
      }
    }
    for (const b of choix.querySelectorAll<HTMLButtonElement>("[data-prix]")) b.disabled = Number(b.dataset.prix) > etat.sous;
  }
  const grand = el("button", { class: "grand-s", onclick: () => (k.vibre([30, 40, 90]), k.dis({ r: "siege", a: "super" })) }, k.toile((g, w, h) => {
    const u = 1 - max(0, pret - now()) / ATTENTE, on = u >= 1 && !!etat.vague, r = h * 0.36;
    if (on !== !grand.disabled) grand.disabled = !on;
    if (on && !sonne) (sonne = true), k.bip(700, 0.1), k.bip(1050, 0.18), k.vibre(40);
    g.lineWidth = r * 0.34;
    g.strokeStyle = "rgba(0,0,0,.28)";
    g.beginPath();
    g.arc(w / 2, h / 2, r, 0, TAU);
    g.stroke();
    g.strokeStyle = "#fff6e2";
    g.beginPath();
    g.arc(w / 2, h / 2, r, -PI / 2, -PI / 2 + TAU * Math.min(1, u));
    g.stroke();
  }, true), SUPERS[v.camp]);
  peint();
  k.suivre((x) => {
    if (x.t !== "siege") return;
    x.postes.forEach((p, i) => p && JSON.stringify(p) !== JSON.stringify(etat.postes[i]) && (poses[i] = now()));
    const mange = x.assiettes < etat.assiettes;
    etat = x;
    pret = now() + x.sup;
    if (x.sup > 0) sonne = false;
    if (mange) k.vibre([60, 40, 60]), carte.animate([0, -8, 7, -5, 0].map((d) => ({ transform: `translateX(${d}px)` })), 300);
    peint();
  });
  return [el("div", { class: "bourse" }, k.toile((g, w, h) => noix(g, w / 2, h / 2, w * 0.36, -0.5)), sous, reste), carte, choix, grand];
}
