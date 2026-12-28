// Five nights of guard duty, without a drawing in them: who walks, who waits, what it costs, and what holds them off.
import type { Monstre } from "./bobine-gens.ts";
export type Cote = 0 | 1;
export type Cauchemar = 0 | 1 | 2 | 3 | 4;
/** What each camera looks at: the name of a set. */
export type Plan2 = "ecran" | "salle" | "hall" | "couloir" | "atelier" | "encre" | "gaines" | "reserve" | "manege" | "comptoir" | "allee" | "train" | "dortoir" | "linge" | "escalier" | "chute";
export interface Nuit {
  nom: string;
  plans: Plan2[];
  /** Seconds from midnight to six. */
  duree: number;
  /** Who is awake, and from which hour. */
  gens: [Monstre, number][];
  /** 1: slow. More: they hurry. */
  vite: number;
  /** Seconds one has, once they are there. */
  patience: number;
  /** Which post it is drawn as, when it is not its own. */
  decor?: Cauchemar;
}
export const NUITS: Nuit[] = [
  { nom: "Le guichet", plans: ["ecran", "salle", "hall", "couloir"], duree: 156, gens: [["sourire", 0], ["cocotte", 1]], vite: 1, patience: 5.4 },
  { nom: "L’atelier", plans: ["atelier", "encre", "reserve", "gaines"], duree: 174, gens: [["cocotte", 0], ["asticots", 0], ["brouillon", 1], ["sourire", 3]], vite: 1.05, patience: 4.8 },
  { nom: "La fête", plans: ["manege", "allee", "train", "comptoir"], duree: 186, gens: [["hector", 0], ["boniface", 1], ["sourire", 1]], vite: 1.14, patience: 4.6 },
  { nom: "La nursery", plans: ["dortoir", "linge", "escalier", "couloir"], duree: 192, gens: [["nourrice", 0], ["cocotte", 2], ["asticots", 3]], vite: 1.15, patience: 4.3 },
  { nom: "Dans la bobine", plans: ["chute", "salle", "atelier", "manege"], duree: 216, gens: [["fin", 0], ["sourire", 0], ["cocotte", 1], ["brouillon", 2], ["nourrice", 3], ["hector", 4]], vite: 1.2, patience: 4 },
  { nom: "La sixième nuit", plans: ["manege", "salle", "gaines", "comptoir"], duree: 240, gens: [["fin", 0], ["sourire", 0], ["cocotte", 0], ["hector", 1], ["asticots", 1], ["brouillon", 2], ["boniface", 3], ["nourrice", 3]], vite: 1.28, patience: 3.8, decor: 4 },
];
export const HEURES = 6, PIECE = { verre: 9, nuage: 22, eau: 9 } as const;
/** What burns, every second. */
export const COUTE = { fond: 0.21, porte: 0.95, lampe: 0.62, cam: 0.36 };
export const TROIS = [0, 1, 2] as const, ENVIES = ["main", "oeil", "soulier", "dent"] as const, LITS = 6;
export type Envie = (typeof ENVIES)[number];
/** What happened, for the ears and the eyes; `c`: which side, `n`: whatever counts. */
export type Fait = { k: "pas" | "arrive" | "toque" | "repart" | "chante" | "silence" | "souffle" | "vole" | "crayon" | "gomme" | "manege" | "galop" | "faim" | "mange" | "berce" | "pleure" | "mord" | "entre" | "sort" | "casse" | "noir" | "heure" | "releve" | "lumiere" | "pris"; c?: Cote; n?: number; qui?: Monstre; q?: 0 | 1 };

/** Someone who walks down the cameras and ends up at a door. */
interface Pas { ou: number; dans: number; la: number; vu: number; ferme: number }
export class Garde {
  readonly no: number;
  readonly n: Nuit;
  t = 0;
  courant = 100;
  portes: [boolean, boolean] = [false, false];
  lampes: [boolean, boolean] = [false, false];
  cam = 0;
  /** The set of cameras is on. */
  ecran = true;
  /** Seconds of snow left, or a bulb that is missing. */
  neige = 0;
  volee = 0;
  /** Which telephone looks: the other one has the doors. */
  yeux: 0 | 1 = 0;
  faits: Fait[] = [];
  pris: Monstre | null = null;
  fautif: 0 | 1 | -1 = -1;
  gagne = false;
  // --- One by one.
  sourire: Pas = { ou: 0, dans: 9, la: 0, vu: 0, ferme: 0 };
  /** 0: far; 1: at the door. `feinte`: she only takes a breath. */
  cocotte = { u: 0, tait: 0, feinte: 0, ferme: 0, la: 0, duree: 24, attend: 5 };
  asticots = { tuyau: 0 as 0 | 1 | 2, u: 0, dort: 8, recule: 0 };
  brouillon = { fini: 0, dort: 14, gomme: [0, 0] as [number, number], la: false };
  hector = { boite: 100, galop: 0, c: 0 as Cote, ferme: 0 };
  boniface = { la: 0, envie: "main" as Envie, dort: 12, faute: 0 };
  nourrice = { dort: 22, la: 0, pose: [false, false] as [boolean, boolean], bouge: [0, 0] as [number, number] };
  lits = { qui: -1, depuis: 0, dort: 9, faux: false, berce: 0 };
  fin = { lumiere: 100, noir: 0 };
  /** The dark, once everything is spent: how long before the end. */
  panne = 0;
  pieces: [number, number] = [0, 0];
  private de: () => number;
  private readonly dur: number;
  /** `aide`: how many times they were caught tonight. It shows a little mercy, and says nothing. */
  private readonly aide: number;
  constructor(no: number, de: () => number = Math.random, depart = 0, aide = 0, dur = 1) {
    this.aide = Math.min(3, aide), this.dur = dur;
    this.no = no, this.n = NUITS[no], this.de = de, this.t = (this.n.duree / HEURES) * depart, this.yeux = depart >= 3 ? 1 : 0;
    this.sourire.dans = this.entre(9, 13), this.cocotte.duree = this.entre(20, 27);
    if (depart) this.courant = 100 - depart * 11;
  }
  private entre(a: number, b: number) { return a + (b - a) * this.de(); }
  private dit(k: Fait["k"], x: Omit<Fait, "k"> = {}) { this.faits.push({ k, ...x }); }
  get heure() { return Math.min(HEURES, Math.floor((this.t / this.n.duree) * HEURES)); }
  /** Awake tonight, at this hour. */
  la(m: Monstre) { return this.n.gens.some(([q, h]) => q === m && this.heure >= h); }
  /** Which camera has this set, or nothing that matches. */
  plansOu(p: Plan2) { const k = this.n.plans.indexOf(p); return k < 0 ? -9 : k; }
  get mains(): 0 | 1 { return this.yeux ? 0 : 1; }
  /** Faster when it is late, faster still when they are angry. */
  get patience() { return (this.n.patience * (1 + 0.1 * this.aide)) / this.dur; }
  get allure() { return this.n.vite * this.dur * (1 - 0.04 * this.aide) * (1 + 0.32 * (this.t / this.n.duree)); }
  get conso() { return COUTE.fond + (this.portes[0] ? COUTE.porte : 0) + (this.portes[1] ? COUTE.porte : 0) + (this.lampes[0] ? COUTE.lampe : 0) + (this.lampes[1] ? COUTE.lampe : 0) + (this.ecran && this.neige <= 0 ? COUTE.cam : 0); }
  private attrape(m: Monstre, qui: 0 | 1 | -1) { if (!this.pris) (this.pris = m), (this.fautif = qui), this.dit("pris", { qui: m }); }

  // --- What the telephones do ----------------------------------------------------------------------------------------
  porte(c: Cote, v = !this.portes[c]) { if (!this.panne) this.portes[c] = v; }
  lampe(c: Cote, v = !this.lampes[c]) { if (!this.panne && this.volee <= 0) this.lampes[c] = v; else this.lampes[c] = false; }
  regarde(k: number) { if (k >= 0 && k < this.n.plans.length) this.cam = k; }
  allume(v: boolean) { this.ecran = v; }
  souffle(k: number) { if (this.panne) return; this.courant -= 1.4; const a = this.asticots; this.dit("souffle", { n: k }); if (a.dort <= 0 && a.tuyau === k && a.u > 0.05) (a.u = 0), (a.dort = this.entre(9, 14) / this.allure), (a.recule = 1), this.dit("repart", { qui: "asticots", n: k }); }
  frotte(i: 0 | 1, v: number) { const b = this.brouillon; if (!b.la) return; b.gomme[i] = Math.min(1, b.gomme[i] + v); if (b.gomme[0] >= 1 && b.gomme[1] >= 1) (b.la = false), (b.fini = 0), (b.dort = this.entre(26, 38) / this.allure), this.dit("gomme"); }
  remonte(v: number) { if (this.panne) return; if (this.la("hector") && !this.hector.galop) this.hector.boite = Math.min(100, this.hector.boite + v); if (this.la("fin")) this.fin.lumiere = Math.min(100, this.fin.lumiere + v); }
  sert(e: Envie) { const b = this.boniface; if (!b.la) return; if (e === b.envie) (b.la = 0), (b.faute = 0), (b.dort = this.entre(17, 27) / this.allure), this.dit("mange", { n: 1 }); else { b.faute++, this.dit("mange", { n: 0 }); if (b.faute > 1) this.attrape("boniface", this.mains); else (b.la = Math.min(b.la, 6)), (b.envie = this.autre(b.envie)); } }
  private autre(e?: Envie) { const l = ENVIES.filter((x) => x !== e); return l[Math.floor(this.de() * l.length)]; }
  berce(k: number) { const l = this.lits; if (l.qui < 0 || k !== l.qui) { if (l.qui >= 0) this.courant -= 1.5; return; } if (l.faux) (l.qui = -1), (l.dort = this.entre(8, 12)), (this.courant -= 9), this.dit("mord", { n: k }); else { l.berce += 0.34; if (l.berce >= 1) (l.qui = -1), (l.berce = 0), (l.dort = this.entre(8, 14) / this.allure), this.dit("berce", { n: k }); } }
  pose(i: 0 | 1, v: boolean) { this.nourrice.pose[i] = v; }
  /** The telephone felt something. */
  bouge(i: 0 | 1, v: number) { this.nourrice.bouge[i] = Math.max(this.nourrice.bouge[i], v); }
  /** A coin in the meter: one drinks, and the light comes back a little. */
  piece(i: 0 | 1, v: number): boolean { if (this.pieces[i] > 0) return false; this.pieces[i] = this.n.duree / HEURES, this.courant = Math.min(100, this.courant + v); if (this.panne) (this.panne = 0), (this.ecran = true), this.dit("lumiere"); return true; }

  // --- The night ---------------------------------------------------------------------------------------------------------
  pas(dt: number) {
    if (this.pris || this.gagne) return;
    const h = this.heure; this.t += dt;
    if (this.heure !== h) { if (this.heure >= HEURES) return void (this.gagne = true); this.dit("heure", { n: this.heure }); if (this.heure === 3) (this.yeux = this.yeux ? 0 : 1), this.dit("releve"); }
    for (const i of [0, 1] as const) this.pieces[i] = Math.max(0, this.pieces[i] - dt);
    this.neige = Math.max(0, this.neige - dt), this.volee > 0 && (this.volee -= dt) <= 0 && (this.volee = 0);
    this.courant = Math.max(0, this.courant - this.conso * dt * (100 / this.budget));
    if (this.courant <= 0 && !this.panne) (this.panne = 0.001), (this.portes = [false, false]), (this.lampes = [false, false]), (this.ecran = false), this.dit("noir");
    if (this.panne) { this.panne += dt; if (this.panne > 11) this.attrape("sourire", -1); return; }
    // She stops the others: they are afraid of her too.
    const v = dt * this.allure, calme = this.nourrice.la > 0;
    if (this.la("nourrice")) this.ronde(dt);
    if (this.la("sourire") && !calme) this.marche(dt, v);
    if (this.la("cocotte") && !calme) this.chant(dt, v);
    if (this.la("asticots") && !calme) this.rampe(dt, v);
    if (this.la("brouillon") && !calme) this.trait(dt, v);
    if (this.la("hector") && !calme) this.tourne(dt, v);
    if (this.la("boniface") && !calme) this.faim(dt);
    if (this.la("fin")) this.iris(dt);
  }
  /** Longer nights have a bigger battery, a little. */
  get budget() { return 92 + (this.n.duree - 156) * 0.42; }
  /** He only walks when nobody looks. Stare too long, and the camera gives up. */
  private marche(dt: number, v: number) {
    const s = this.sourire, bout = this.n.plans.length;
    if (s.ou < bout) {
      const vu = this.ecran && this.neige <= 0 && this.cam === s.ou;
      if (vu) { s.vu += dt; if (s.vu > 5.5) (s.vu = 0), (this.neige = 3.2), (s.dans = Math.min(s.dans, 1.2)), this.dit("casse"); return; }
      s.vu = Math.max(0, s.vu - dt * 0.5), s.dans -= v;
      if (s.dans <= 0) (s.ou++, s.vu = 0, s.dans = this.entre(6.2, 10.5)), s.ou < bout ? this.dit("pas", { c: 0, n: s.ou / bout }) : ((s.la = this.patience), (s.ferme = 0), this.dit("arrive", { c: 0, qui: "sourire" }));
      return;
    }
    if (this.portes[0]) { const q = s.ferme; s.ferme += dt; if (q < 1 && s.ferme >= 1) this.dit("toque", { c: 0 }); if (s.ferme > 3.4) (s.ou = 0), (s.dans = this.entre(8, 13)), this.dit("repart", { c: 0, qui: "sourire" }); }
    else if ((s.la -= dt) <= 0) this.attrape("sourire", this.mains);
  }
  /** One hears her come. When one does not hear her any more, she is there. */
  private chant(dt: number, v: number) {
    const c = this.cocotte;
    if (c.attend > 0) { c.attend -= v; if (c.attend <= 0) (c.u = 0), (c.duree = this.entre(18, 26)), this.dit("chante", { c: 1 }); return; }
    if (c.u < 1) {
      if (c.feinte > 0) { c.feinte -= dt; if (c.feinte <= 0) this.dit("chante", { c: 1 }); return; }
      const q = c.u; c.u += v / c.duree;
      // From the second night on she sometimes only takes a breath.
      if (this.no > 0 && q < 0.6 && c.u >= 0.6 && this.de() < 0.45) (c.feinte = 0.9), this.dit("silence", { c: 1, n: 0 });
      if (c.u >= 1) (c.la = this.patience * 0.68), (c.ferme = 0), this.dit("silence", { c: 1, n: 1 });
      return;
    }
    if (this.portes[1]) { const q = c.ferme; c.ferme += dt; if (q < 0.8 && c.ferme >= 0.8) this.dit("toque", { c: 1 }); if (c.ferme > 3) (c.attend = this.entre(6, 11)), (c.u = 0), this.dit("repart", { c: 1, qui: "cocotte" }); }
    else if ((c.la -= dt) <= 0) this.attrape("cocotte", this.mains);
  }
  /** Three pipes, three hats. They do not bite: they steal what holds the others off. */
  private rampe(dt: number, v: number) {
    const a = this.asticots; a.recule = Math.max(0, a.recule - dt);
    if (a.dort > 0) { if ((a.dort -= v) <= 0) (a.tuyau = Math.floor(this.de() * 3) as 0 | 1 | 2), (a.u = 0), this.dit("pas", { qui: "asticots", n: a.tuyau }); return; }
    if ((a.u += v / 11) >= 1) (a.dort = this.entre(10, 16)), (a.u = 0), (this.volee = 16), (this.neige = Math.max(this.neige, 5)), (this.lampes = [false, false]), this.dit("vole");
  }
  /** He draws himself. Two rubbers are needed, together. */
  private trait(dt: number, v: number) {
    const b = this.brouillon;
    if (!b.la) { if ((b.dort -= v) <= 0) (b.la = true), (b.fini = 0), (b.gomme = [0, 0]), this.dit("crayon"); return; }
    if ((b.fini += dt / (this.patience * 2.1)) >= 1) this.attrape("brouillon", b.gomme[0] < b.gomme[1] ? 0 : 1);
  }
  /** As long as the music box turns, he stays on his pole. */
  private tourne(dt: number, v: number) {
    const x = this.hector;
    if (!x.galop) { if (this.la("fin")) x.boite = Math.min(x.boite, this.fin.lumiere + 30); if ((x.boite -= v * 4.3) <= 0) (x.boite = 0), (x.galop = this.patience * 1.05), (x.c = this.de() < 0.5 ? 0 : 1), (x.ferme = 0), this.dit("galop", { c: x.c }); return; }
    if (this.portes[x.c]) { if ((x.ferme += dt) > 1.6) (x.galop = 0), (x.boite = 55), this.dit("repart", { c: x.c, qui: "hector" }); }
    else if ((x.galop -= dt) <= 0) this.attrape("hector", this.mains);
  }
  /** He wants something; only the camera shows what. */
  private faim(dt: number) {
    const b = this.boniface;
    if (!b.la) { if ((b.dort -= dt * this.allure) <= 0) (b.la = 9.6 / this.n.vite), (b.envie = this.autre(b.envie)), (b.faute = 0), this.dit("faim"); return; }
    if ((b.la -= dt) <= 0) this.attrape("boniface", this.mains);
  }
  /** The round: thumbs down, and nobody moves. And six cradles, that call her. */
  private ronde(dt: number) {
    const o = this.nourrice, l = this.lits;
    if (o.la > 0) {
      const u = o.la; o.la += dt;
      // Two seconds and a half to lie down.
      if (o.la > 2.5) for (const i of [0, 1] as const) if (!o.pose[i] || o.bouge[i] > 1) return this.attrape("nourrice", i);
      if (u < 2.5) o.bouge = [0, 0];
      if (o.la > 8) (o.la = 0), (o.dort = this.entre(26, 36) / this.allure), this.dit("sort");
      return;
    }
    if ((o.dort -= dt) <= 0) return void ((o.la = 0.001), (o.pose = [false, false]), (o.bouge = [0, 0]), this.dit("entre"));
    if (this.no !== 3) return;
    if (l.qui < 0) { if ((l.dort -= dt * this.allure) <= 0) (l.qui = Math.floor(this.de() * LITS)), (l.faux = this.heure > 0 && this.de() < 0.3), (l.depuis = 0), (l.berce = 0), this.dit("pleure", { n: l.qui }); return; }
    if ((l.depuis += dt) > (l.faux ? 7 : 11)) { if (!l.faux) (o.dort = Math.min(o.dort, 0.4)); (l.qui = -1), (l.dort = this.entre(8, 13)); }
  }
  /** The light of the projector is what keeps the circle open. */
  private iris(dt: number) {
    const f = this.fin;
    if (f.noir) { if (f.lumiere > 12) (f.noir = 0), this.dit("lumiere"); else if ((f.noir += dt) > 6) this.attrape("fin", -1); return; }
    if ((f.lumiere -= dt * 3.2 * this.allure) <= 0) (f.lumiere = 0), (f.noir = 0.001), this.dit("noir", { qui: "fin" });
  }
}
