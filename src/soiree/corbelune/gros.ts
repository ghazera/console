// The close-ups: a guess is played in the room it speaks of, an accusation in the dark, and the envelope opens in front of everybody.
import { Acteur, Arme, prevoit } from "./acteurs.ts";
import { double, tete } from "./cartes.ts";
import type { Conteur } from "./conteur.ts";
import { el, mets } from "./dom.ts";
import { image } from "./images.ts";
import { GENS, LIEUX, maj, OUTILS } from "./noms.ts";
import type { Hyp } from "./regles.ts";
import type { Son } from "./son.ts";
import { pause } from "./vue.ts";

/** What the wall knows of a seat. */
export interface Vu { nom: string; s: number; maison: boolean }
const au = <T>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)];
export class Gros {
  readonly boite = el("section", { class: "gros" }); private son: Son; private conte: Conteur; private lui = new Acteur("acteur lui"); private autre = new Acteur("acteur autre"); private arme = new Arme(); private rang = el("div", { class: "rang" }); private dalles: HTMLElement[] = []; private qui: Vu[] = []; private dit = el("p", { class: "etat" });
  ouvert = false;
  constructor(son: Son, conte: Conteur) { (this.son = son), (this.conte = conte); }
  /** A sentence that takes shape, one word at a time. */
  private trois = (h: Hyp) => [maj(GENS[h[0]].nom), LIEUX[h[1]].nom, OUTILS[h[2]].nom];
  /** `mot`: something about this guess that he cannot keep to himself. */
  async suppose(q: number, h: Hyp, vus: Vu[], vif: boolean, mot = "") {
    const { son, conte, boite } = this, [qui, ou, quoi] = this.trois(h), moi = vus[q].s === h[0]; (this.qui = vus);
    prevoit(`suppose-${vus[q].s}`, `surprise-${h[0]}`, `attente-${h[0]}`, `arme-${h[2]}`);
    const noms = [el("span", { style: `--ton:${GENS[h[0]].ton}` }, qui), el("span", null, `dans ${ou}`), el("span", null, `avec ${quoi}`)];
    mets(this.rang, ...this.suite(q, vus.length).map((i) => (this.dalles[i] = el("div", { class: "dalle", "data-q": i }, tete(vus[i].s), el("b", null, vus[i].nom || GENS[vus[i].s].court), el("em"))))), (this.dit.textContent = "");
    mets(boite, el("img", { class: "decor", src: image(`fond-${h[1]}`), alt: "" }), el("div", { class: "ombre" }), this.arme.canvas, this.lui.canvas, this.autre.canvas, el("div", { class: "titre" }, el("small", null, `${vus[q].nom || GENS[vus[q].s].court} pense à`), ...noms), this.rang, this.dit);
    this.arme.ote(), this.autre.ote(), (boite.className = "gros hyp"), (this.ouvert = true); await pause(30); boite.classList.add("la"), son.bruit("soupcon_bruit", 0.8);
    void this.lui.joue(vus[q].s, "suppose"); if (!vif && Math.random() < 0.5) await son.dit(`${au(["idee1", "idee2"])}_${vus[q].s}`); else await pause(500);
    boite.classList.add("un"), noms[0].classList.add("la"); if (!moi) void this.autre.joue(h[0], "surprise"); await conte.dit(`s${h[0]}`, { nom: true });
    noms[1].classList.add("la"), await conte.dit(`p${h[1]}`, { nom: true }); boite.classList.add("trois"), noms[2].classList.add("la"), void this.arme.joue(h[2]), son.bruit("carte", 0.7), await conte.dit(`a${h[2]}`, { nom: true });
    if (mot) await conte.dit(mot, { humeur: "doute" });
    else if (!vif && !moi && Math.random() < 0.55) await son.dit(`${au(["soupcon1", "soupcon2", "soupcon3"])}_${h[0]}`);
    if (!moi) void this.autre.joue(h[0], "attente"); void this.lui.joue(vus[q].s, "attente"); boite.classList.add("bas");
  }
  /** The seats, clockwise from the next one. */
  private suite = (q: number, n: number) => Array.from({ length: n - 1 }, (_, i) => (q + 1 + i) % n);
  cherche(q: number) { if (!this.ouvert) return; this.dalles.forEach((d, i) => d.classList.toggle("ici", i === q)); const v = this.qui[q]; this.dit.textContent = v ? `${v.nom || GENS[v.s].court} regarde ses cartes` : ""; }
  async rien(q: number) { const d = this.dalles[q]; if (!this.ouvert || !d) return; d.classList.add("rien"), (d.lastElementChild!.textContent = "Rien"), this.son.bruit("tic", 0.8), await pause(560); }
  async montre(q: number, vif: boolean) {
    const d = this.dalles[q]; if (!this.ouvert || !d) return; d.classList.add("montre"), (d.lastElementChild!.textContent = "Montre une carte"); this.dit.textContent = "";
    const c = el("div", { class: "vole" }, el("div", { class: "dos" })), a = d.getBoundingClientRect(), b = this.lui.canvas.getBoundingClientRect(), m = this.boite.getBoundingClientRect(); this.boite.append(c);
    c.style.transform = `translate(${a.left - m.left + a.width / 2}px,${a.top - m.top}px) translate(-50%,-50%) scale(.6)`, c.offsetWidth, (c.style.transform = `translate(${b.left - m.left + b.width / 2}px,${b.top - m.top + b.height * 0.55}px) translate(-50%,-50%) rotate(-14deg)`), this.son.bruit("glisse", 0.9);
    await Promise.all([pause(900), vif ? 0 : Math.random() < 0.6 ? pause(250).then(() => this.conte.dit("montre")) : 0]); c.classList.add("parti"), await pause(vif ? 150 : 350);
  }
  async personne() { this.dit.textContent = "Personne ne peut répondre"; this.son.bruit("comtoise", 0.7), await Promise.all([pause(1300), this.conte.dit("personne", { humeur: "doute" })]); }
  async ferme() { if (!this.ouvert) return; (this.ouvert = false), this.boite.classList.remove("la"), await pause(420), this.vide(); }
  vide() { this.lui.ote(), this.autre.ote(), this.arme.ote(), mets(this.boite), (this.boite.className = "gros"), (this.ouvert = false); }
  /** Everything stops. Three words, then the envelope. */
  async accuse(q: number, h: Hyp, vrai: Hyp, juste: boolean, vus: Vu[]) {
    const { son, conte, boite } = this, s = vus[q].s; prevoit(`accuse-${s}`, `coupable-${vrai[0]}`, `fond-${vrai[1]}`, `arme-${vrai[2]}`); son.joue(null), son.bruit("stupeur", 1);
    const l = (["s", "p", "a"] as const).map((x, i) => double(x + h[i])), env = this.enveloppe();
    mets(boite, el("img", { class: "decor", src: image("fond-7"), alt: "" }), el("div", { class: "ombre" }), this.lui.canvas, el("div", { class: "titre" }, el("small", null, `${vus[q].nom || GENS[s].court} accuse`)), el("div", { class: "preuves" }, ...l), env);
    this.autre.ote(), this.arme.ote(), (boite.className = "gros acc"), (this.ouvert = true); await pause(30); boite.classList.add("la"); void this.lui.joue(s, "accuse"), await pause(260), await son.dit(`accuse_${s}`); son.joue("soupcon"), await conte.dit("accuse", { humeur: "choc" });
    for (const [i, id] of [`s${h[0]}`, `p${h[1]}`, `a${h[2]}`].entries()) l[i].classList.add("vu"), son.bruit("carte", 0.9), await conte.dit(id, { nom: true });
    await pause(350); boite.classList.add("env"), await conte.dit("ouvre"), env.classList.add("ouvre"), son.bruit("enveloppe", 1), await pause(2300);
    if (!juste) {
      // The one who was wrong has seen; the others only see them close it.
      env.classList.remove("ouvre"), son.joue(null), son.bruit("faux", 1), boite.classList.add("faux"), await pause(900); void this.lui.joue(s, "surprise"); await son.dit(`faux_${s}`), await conte.dit("faux", { humeur: "doute", geste: "secoue" }), await this.ferme(); return;
    }
    son.joue(null), await this.revele(vrai);
  }
  private enveloppe = () => el("div", { class: "enveloppe" }, el("div", { class: "fond" }), el("div", { class: "lettre" }), el("div", { class: "devant" }), el("div", { class: "rabat" }), el("div", { class: "sceau" }));
  /** Who it was, where, with what. */
  async revele(vrai: Hyp, seul = false) {
    const { son, boite } = this, [qui, ou, quoi] = this.trois(vrai), l = (["s", "p", "a"] as const).map((x, i) => double(x + vrai[i]));
    if (seul) { const env = this.enveloppe(); mets(boite, el("img", { class: "decor", src: image("fond-7"), alt: "" }), el("div", { class: "ombre" }), env), (boite.className = "gros acc env"), (this.ouvert = true), await pause(30), boite.classList.add("la"), await pause(500), env.classList.add("ouvre"), son.bruit("enveloppe", 1), await pause(2200); }
    const v = el("div", { class: "verite" }, ...l.map((c) => el("div", null, c))); boite.append(v), boite.classList.add("vrai");
    for (const c of l) await pause(620), c.classList.add("vu"), son.bruit("carte", 1);
    await pause(500), son.bruit("juste", 1), await pause(900);
    (boite.className = "gros fin"), this.lui.ote(), mets(boite, el("img", { class: "decor", src: image(`fond-${vrai[1]}`), alt: "" }), el("div", { class: "ombre" }), this.arme.canvas, this.autre.canvas, el("div", { class: "titre" }, el("span", { style: `--ton:${GENS[vrai[0]].ton}`, class: "la" }, qui), el("span", { class: "la" }, `dans ${ou}`), el("span", { class: "la" }, `avec ${quoi}`)));
    await pause(30); boite.classList.add("la", "un", "trois"), void this.arme.joue(vrai[2]), void this.autre.joue(vrai[0], "coupable"); await pause(700), await son.dit(`coupable_${vrai[0]}`);
  }
}
