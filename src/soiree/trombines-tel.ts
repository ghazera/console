// In your hand: two arrows, a jump and a kick; or the strips of somebody's face.
import type { Main } from "./mallette";
import { PI, sin, write, type G } from "./pinceau";
import { forme, INK, pave, rond } from "./traits";
import type { Vue } from "./vues";

type Enfants = (Node | string)[];
/** A key that knows it is held, whatever finger holds it. */
function touche(k: Main, cls: string, c: string, dessine: (g: G, w: number, h: number, t: number) => void, va: (oui: boolean) => void, nom: string) {
  const b = k.el("button", { class: `commande ${cls}`, style: `--c:${c}`, "aria-label": nom }, k.toile(dessine, false));
  let tenu = false;
  const dit = (oui: boolean) => (e: Event) => { e.preventDefault(); if (tenu === oui) return; (tenu = oui), b.classList.toggle("bas", oui), oui && k.vibre(14), va(oui); };
  b.addEventListener("pointerdown", (e) => { dit(true)(e); try { b.setPointerCapture(e.pointerId); } catch { /* Already gone. */ } });
  for (const q of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(q, dit(false));
  b.addEventListener("contextmenu", (e) => e.preventDefault());
  return b;
}
const fleche = (v: number) => (g: G, w: number, h: number) => { const r = Math.min(w, h) * 0.27; forme(g, INK, w / 2 + v * r, h / 2, w / 2 - v * r * 0.7, h / 2 - r, w / 2 - v * r * 0.7, h / 2 + r); };
export function footTel(k: Main, v: Extract<Vue, { t: "foot" }>): Enfants {
  const e = { g: false, d: false, s: false, f: false };
  let der = "", quand = 0;
  const dis = (force = false) => { const x = e.g === e.d ? 0 : e.g ? -1 : 1, s = `${x}${e.s}${e.f}`; if (s === der && !force) return; (der = s), (quand = performance.now()), k.dis({ r: "pied", x, s: e.s ? 1 : 0, f: e.f ? 1 : 0 }); };
  // Said again while something is held: a lost word must not leave somebody running.
  const id = setInterval(() => performance.now() - quand > 700 && (e.g || e.d || e.s || e.f) && dis(true), 200);
  k.fin(() => clearInterval(id));
  // One may slide from an arrow to the other without lifting the thumb.
  const bas = k.el("div", { class: "fleches" }, k.el("i", {}, k.toile(fleche(-1), false)), k.el("i", {}, k.toile(fleche(1), false)));
  let doigt = -1;
  const ou = (x: PointerEvent) => { const b = bas.getBoundingClientRect(), d = x.clientX > b.left + b.width / 2; (e.d === d && e.g === !d) || k.vibre(12), (e.d = d), (e.g = !d), bas.children[0].classList.toggle("bas", e.g), bas.children[1].classList.toggle("bas", e.d), dis(); };
  bas.addEventListener("pointerdown", (x) => { x.preventDefault(), (doigt = x.pointerId), ou(x); try { bas.setPointerCapture(doigt); } catch { /* Already gone. */ } });
  bas.addEventListener("pointermove", (x) => x.pointerId === doigt && ou(x));
  for (const q of ["pointerup", "pointercancel", "lostpointercapture"] as const) bas.addEventListener(q, (x) => { if ((x as PointerEvent).pointerId !== doigt) return; (doigt = -1), (e.g = e.d = false), [...bas.children].forEach((b) => b.classList.remove("bas")), dis(); });
  const saut = touche(k, "saut", "#ffe36b", (g, w, h) => { const r = Math.min(w, h) * 0.2; forme(g, INK, w / 2, h / 2 - r * 1.7, w / 2 + r, h / 2 - r * 0.5, w / 2 - r, h / 2 - r * 0.5), pave(g, INK, w / 2 - r * 0.36, h / 2 - r * 0.6, r * 0.72, r * 1.1, 4), write(g, "Saut", w / 2, h / 2 + r * 1.3, { size: Math.min(34, w * 0.2), color: INK }); }, (oui) => ((e.s = oui), dis()), "Sauter");
  const tir = touche(k, "tir", v.c, (g, w, h, t) => { const r = Math.min(w, h) * 0.17; rond(g, INK, w / 2, h / 2 - r * 0.6, r + 4), rond(g, "#fffdf5", w / 2, h / 2 - r * 0.6, r); (g.fillStyle = INK), g.beginPath(); for (let q = 0; q < 5; q++) g.lineTo(w / 2 + r * 0.42 * sin((q * 2 * PI) / 5 + t * 0), h / 2 - r * 0.6 - r * 0.42 * Math.cos((q * 2 * PI) / 5)); g.fill(), write(g, "Tir", w / 2, h / 2 + r * 1.55, { size: Math.min(34, w * 0.2), color: INK }); }, (oui) => ((e.f = oui), dis()), "Tirer");
  return [k.el("div", { class: `terrain ${v.vers < 0 ? "gauche" : ""}` }, k.el("small", {}, v.vers > 0 ? "Vous marquez à droite" : "Vous marquez à gauche"), bas, k.el("div", { class: "pieds" }, saut, tir))];
}
/** Everything happens on the wall: this is only what one holds the strips by. */
export function bandesTel(k: Main, v: Extract<Vue, { t: "bandes" }>): Enfants {
  const dit = k.el("p", { class: "centre consigne" }), rang = k.el("div", { class: "lames" }), bas = k.el("div", { class: "outils-b" });
  const agit = (a: "touche" | "tourne" | "donne", i = 0) => { k.vibre(12), k.dis({ r: "bandes", a, i }); };
  const tourne = k.el("button", { onclick: () => agit("tourne") }, "Retourner"), donne = k.el("button", { onclick: () => agit("donne") }, "Donner");
  let m = -1;
  const pose = (x: typeof v) => {
    v = x;
    if (m !== v.m) (m = v.m), rang.replaceChildren(...Array.from({ length: m }, (_, i) => k.el("button", { class: "lame", "aria-label": `Bande ${i + 1}`, onclick: () => agit("touche", i) }, k.el("b", {}, String(i + 1)))));
    [...rang.children].forEach((e, i) => { e.classList.toggle("pris", i === v.pris), e.classList.toggle("offre", i === v.offre); });
    dit.textContent = v.offre >= 0 ? `${v.autre} doit en donner une aussi` : v.pris >= 0 ? "Une autre, et elles échangent leur place" : v.tend ? `${v.autre} vous tend une bande` : "Regardez le mur, touchez une bande";
    dit.classList.toggle("tend", v.tend && v.offre < 0);
    if (!bas.childElementCount) bas.append(...(v.tourne ? [tourne] : []), ...(v.donne ? [donne] : []));
    (tourne as HTMLButtonElement).disabled = (donne as HTMLButtonElement).disabled = v.pris < 0;
  };
  pose(v), k.suivre((x) => x.t === "bandes" && pose(x));
  return [dit, rang, bas];
}
