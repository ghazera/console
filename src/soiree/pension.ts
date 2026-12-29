// One night, full board. Two guests, fifty doors, and the staff. No picture and no sound here: only who is where, and who is about to regret it.
import { tirage } from "./vice-plan.ts";
import { battant, bouge, DERNIERE, dedans, dessine, devant, etageDe, portesDe, programme, Sol, TAILLES, voit, type Boite, type Butin, type Evt, type Fiche, type Piece, type Point, type Porte } from "./pension-plan.ts";

export type Joueur = 0 | 1;
export type Tueur = "groom" | "armoire" | "fausse" | "dame" | "petit" | "double" | "epoux" | "baigneuse" | "yeux" | "mains" | "mannequins" | "chef" | "linge" | "couloir";
export type Objet = "pile" | "pancarte" | "fiole";
export interface Moi { x: number; z: number; a: number; v: number; court: boolean; fait: number; lampe: boolean; pile: number; yeux: boolean; /** Which hiding place, in which room. */ cache: { p: number; k: number; de: number; haut?: boolean } | null; vies: number; esprit: boolean; /** Doors to go before one comes back. */ retour: number; clef: boolean; sous: number; sac: Record<Objet, number>; /** Le Petit Monsieur, since when. */ dos: number; pris: number; coups: number; patins: boolean; tours: number[] }
export interface Cmd { avant: number; tour: number; court: boolean }
/** Somebody to be drawn: what they do, and who can see them. */
export interface Quelquun { id: string; m: "groom" | "chef" | "dame" | "petit" | "baigneuse" | "veuf" | "mannequin" | "mariee" | "concierge" | "voyageur"; x: number; y: number; z: number; a: number; v: number; g: string; u?: number; n?: number; s?: number; vu?: number; pour?: Joueur; tete?: Joueur }
export type Fait =
  | { k: "piece"; n: number } | { k: "porte"; x: number; z: number; n: number } | { k: "claque"; x: number; z: number } | { k: "verrou" | "attend" | "refuse"; i: Joueur } | { k: "butin"; i: Joueur; q: Butin; n: number; x: number; z: number; mot?: number } | { k: "ouvreclef"; i: Joueur }
  | { k: "coup"; i: Joueur; par: Tueur; reste: number } | { k: "mort"; i: Joueur; par: Tueur } | { k: "revient"; i: Joueur } | { k: "tousmorts" } | { k: "sauve"; i: Joueur; par: Tueur } | { k: "premier"; e: Evt }
  | { k: "tremble"; n: number; d: number } | { k: "passe"; de: Point; a: Point } | { k: "parti" } | { k: "cache"; i: Joueur; on: boolean; haut: boolean } | { k: "respire"; i: Joueur } | { k: "perche"; i: Joueur } | { k: "arrache"; i: Joueur } | { k: "regarde"; i: Joueur; u: number } | { k: "sens"; i: Joueur; s: 1 | -1 }
  | { k: "bruit"; x: number; z: number; f: number; q: "banc" | "cloche" | "vanne" | "levier" | "faux" | "esprit" } | { k: "entend"; x: number; z: number } | { k: "couvert"; i: Joueur; plat: number; chiffre: number } | { k: "code"; ok: boolean; i: Joueur } | { k: "vanne"; n: number } | { k: "levier"; i: Joueur; ok: boolean; n: number } | { k: "linge" } | { k: "station"; i: Joueur; n: number; ok: boolean } | { k: "lampe"; i: Joueur; on: boolean; vide?: boolean } | { k: "eveil"; u: number } | { k: "ascenseur" } | { k: "fin" };
/** What the hand would do now. The order is the one the telephones know. */
export const GESTES = ["", "Ouvrir", "Fouiller", "Se cacher", "Sortir", "Tourner la clef", "Fermée à clef", "Arracher", "Tourner la vanne", "Sonner la cloche", "Lire", "Composer", "Sonner", "Tirer le levier", "On attend l’autre", "Monter", "Descendre", "Occupé", "Appeler", "Bloquée"] as const;
export type Geste = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19;
export const PLATS = 6, PRIX = { pile: 6, pancarte: 14, fiole: 10, patins: 18 } as const;
export type Article = keyof typeof PRIX;
export interface Memoire { no: number; graine: number; vies: [number, number]; sous: [number, number]; sacs: [Moi["sac"], Moi["sac"]]; patins: [boolean, boolean]; vus: Evt[]; morts: number }
const { sin, cos, PI, hypot, min, max, abs, atan2, floor } = Math, clamp = (x: number, a = 0, b = 1) => max(a, min(b, x));
export const ecart = (a: number, b: number) => { let d = b - a; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return d; };
const dist = (a: Point, b: Point) => hypot(a.x - b.x, a.z - b.z), AUTRE = (i: Joueur): Joueur => (i ? 0 : 1), DEUX: readonly Joueur[] = [0, 1];
export const MARCHE = 2.05, COURSE = 3.7;

export class Sejour {
  readonly graine: number; readonly prog: Fiche[]; private R: ReturnType<typeof tirage>; t = 0; /** The room both are in. */ no = 0; pieces: Piece[] = []; portes: Porte[] = []; moi: [Moi, Moi]; faits: Fait[] = []; gens: Quelquun[] = []; morts = 0; vus: Evt[]; /** 0 dark, 1 lit; flickers in between. */ lum = new Map<number, number>(); eteint = new Set<number>(); depuis = 0; sol: Sol | null = null; fini = false; plein = false;
  memoire: Memoire;
  // --- What is going on in this room ---
  groom: { ph: "attend" | "tremble" | "passe" | "entre"; de: number; n: number; reste: number; dir: 1 | -1; l: Point[]; u: number; x: number; z: number; a: number } | null = null;
  dame: { x: number; z: number; a: number; ire: [number, number]; ph: "assise" | "leve"; de: number; qui: Joueur; bouge: number } | null = null; petit: { ph: "guette" | "dos"; de: number; i: Joueur } | null = null; double: { x: number; z: number; a: number; v: number; pour: Joueur; de: number; ouvre: number } | null = null;
  epoux: { s: 1 | -1; de: number; loin: number; tours: number; prochain: number; faux: number; qui: Joueur; x: number } | null = null; baigneuse: { x: number; z: number; a: number; but: Point | null; ph: "nage" | "sort" | "pause"; de: number; v: number; ouie: number; /** Her chin on the edge: she listens before she comes out. */ bord: number } | null = null; yeux = 0; mannequins: { x: number; z: number; a: number; n: number; v: number; vu: boolean }[] = []; chef: { x: number; z: number; a: number; v: number; ph: "ronde" | "ecoute" | "fonce" | "pause"; de: number; but: Point | null; r: number } | null = null;
  renverse: "" | "echange" | "inverse" | "plafond" = ""; linge: { d: number; v: number; l: { x: number; z: number; d: number; a: number }[]; parti: boolean; x: number; z: number; a: number; tour: number } | null = null; couverts: { x: number; z: number; plat: number; chiffre: number; lu: [boolean, boolean]; vide: boolean }[] = []; code: number[] = []; menu: number[] = []; vannes: { x: number; z: number; a: number; n: number }[] = []; cloches: { x: number; z: number; de: number }[] = []; leviers: { x: number; z: number; a: number; de: number }[] = []; descente = 0; stations: { bon: [number[], number[]]; ou: [number, number]; cote: [Joueur | -1, Joueur | -1]; de: [number, number] } | null = null; ascenseur = 0; surprise = "";

  constructor(m: Memoire) {
    (this.memoire = m), (this.graine = m.graine), (this.prog = programme(m.graine)), (this.R = tirage(m.graine * 977 + m.no * 31 + m.morts * 7 + 1)), (this.vus = [...m.vus]), (this.morts = m.morts);
    this.moi = DEUX.map((i): Moi => ({ x: 0, z: 0, a: 0, v: 0, court: false, fait: 0, lampe: false, pile: 100, yeux: false, cache: null, vies: m.vies[i], esprit: false, retour: 0, clef: false, sous: m.sous[i], sac: { ...m.sacs[i] }, dos: 0, pris: 0, coups: 0, patins: m.patins[i], tours: [] })) as [Moi, Moi]; this.pose(m.no);
  }
  static neuve(graine: number): Memoire { return { no: 0, graine, vies: [3, 3], sous: [0, 0], sacs: [{ pile: 0, pancarte: 0, fiole: 0 }, { pile: 0, pancarte: 0, fiole: 0 }], patins: [false, false], vus: [], morts: 0 }; }
  /** Both of them just inside that room. */
  private pose(n: number) {
    this.no = n; const p = dessine(this.graine + this.morts * 1000, n, this.prog[n], { x: 0, z: 0, a: 0 }, [], this.prog[n + 1]); (this.pieces = [p]), this.suite(p); const d = devant(p.entree, n ? 0.9 : 1.2), c = cos(p.a), s = sin(p.a); this.moi.forEach((m, i) => { const e = i ? -0.5 : 0.5; (m.x = d.x + c * e), (m.z = d.z - s * e), (m.a = p.a), (m.cache = null), (m.dos = 0), (m.pris = 0), (m.clef = false), (m.esprit = false), (m.retour = 0), (m.vies = max(m.vies, 2)); }); this.lie(), this.entre();
  }
  private suite(p: Piece) { if (p.i >= DERNIERE) return; const s = p.sorties[0], q = dessine(this.graine + this.morts * 1000, p.i + 1, this.prog[p.i + 1], s, this.pieces.flatMap((o) => o.cases), this.prog[p.i + 2]); (q.entree = s), this.pieces.push(q); }
  private lie() { (this.portes = portesDe(this.pieces)), (this.sol = null); for (const p of this.pieces) this.lum.has(p.i) || this.lum.set(p.i, 1); }
  get piece(): Piece { return this.pieces.find((p) => p.i === this.no) ?? this.pieces[0]; }
  get etage() { return etageDe(this.no); }
  get vivants(): Joueur[] { return DEUX.filter((i) => !this.moi[i].esprit); }
  /** Which room somebody stands in. */
  ou(m: Point): number { return (this.pieces.find((p) => dedans(p, m.x, m.z)) ?? this.piece).i; }
  dit(f: Fait) { this.faits.push(f); }
  private premier(e: Evt) { if (this.vus.includes(e)) return; this.vus.push(e), this.dit({ k: "premier", e }); }
  private grille(): Sol { return (this.sol ??= new Sol([this.piece])); }

  // --- A new room, once both are in it ---------------------------------------------------------------------------------------------
  private entre() {
    const p = this.piece, f = p.fiche, { R } = this, e = (v: Evt) => f.evts.includes(v); (this.depuis = this.t), (this.groom = this.dame = this.petit = this.double = this.epoux = this.baigneuse = this.chef = this.linge = this.stations = null), (this.yeux = 0), (this.mannequins = []), (this.couverts = []), (this.vannes = []), (this.cloches = []), (this.leviers = []), (this.renverse = ""), (this.descente = 0), (this.sol = null), (this.surprise = "");
    for (const i of DEUX) { const m = this.moi[i]; m.pris = 0; if (m.esprit && (--m.retour <= 0 || ["palier", "separes", "fin", "diner"].includes(p.genre))) this.ramene(i); }
    if (p.i % 10 === 1 && p.i > 1) this.moi.forEach((m) => (m.vies = max(m.vies, 3))); if (p.i % 5 === 1 && p.i) this.memoire = { no: p.i, graine: this.graine, vies: [this.moi[0].vies, this.moi[1].vies], sous: [this.moi[0].sous, this.moi[1].sous], sacs: [{ ...this.moi[0].sac }, { ...this.moi[1].sac }], patins: [this.moi[0].patins, this.moi[1].patins], vus: this.vus, morts: this.morts };
    const L = p.lieux, au = (n: string) => L[n] ?? [], jeu: Joueur = R.r() < 0.5 ? 0 : 1, seul = this.vivants.length < 2 ? this.vivants[0] : null;
    if (e("groom")) this.groom = { ph: "attend", de: this.t + 1 + R.r() * 3.5, n: 1, reste: this.etage < 1 ? 1 : 1 + R.i(this.etage > 2 ? 3 : 2), dir: 1, l: [], u: 0, x: 0, z: 0, a: 0 };
    if (e("dame") && au("dame")[0]) { const d = au("dame")[0]; this.dame = { x: d.x, z: d.z, a: d.a + PI, ire: [0, 0], ph: "assise", de: this.t, qui: 0, bouge: this.t + 9 }; }
    if (e("petit")) this.petit = { ph: "guette", de: this.t + 4 + R.r() * 5, i: seul ?? jeu };
    if (e("double") && seul === null) { const s = devant(p.sorties[0], -1.6); this.double = { x: s.x, z: s.z, a: p.sorties[0].a + PI, v: 0, pour: jeu, de: this.t, ouvre: 0 }; }
    if (e("epoux")) this.epoux = { s: 1, de: this.t, loin: 0, tours: 0, prochain: 4.5, faux: 0, qui: seul ?? jeu, x: 0 };
    if (e("eau")) { const l = p.cases[0]; this.baigneuse = { x: (l.x0 + l.x1) / 2, z: (l.z0 + l.z1) / 2, a: 0, but: null, ph: "nage", de: this.t, v: 0, ouie: 0, bord: 0 }; const q = devant(p.sorties[0], -1.2); (this.baigneuse.x = q.x), (this.baigneuse.z = q.z); }
    if (e("mannequins")) this.mannequins = au("mannequin").map((m) => ({ x: m.x, z: m.z, a: m.a, n: R.i(6), v: 0, vu: true }));
    if (e("renverse")) this.renverse = R.un(["echange", "inverse", "plafond"] as const);
    if (e("diner")) { const c = au("chef")[0]; this.chef = { x: c.x, z: c.z, a: c.a, v: 0, ph: "ronde", de: this.t + 4, but: null, r: 0 }; const pl = R.mele([0, 1, 2, 3, 4, 5]), ch = R.mele([1, 2, 3, 4, 5, 6, 7, 8, 9]); (this.menu = R.mele(pl.slice(0, 4))), (this.code = this.menu.map((q) => ch[q])), (this.couverts = au("couvert").map((c, k) => ({ x: c.x, z: c.z, plat: k < 4 ? this.menu[k] : 0, chiffre: k < 4 ? this.code[k] : 0, lu: [false, false], vide: k >= 4 }))); }
    if (e("lessive")) { const l: { x: number; z: number; d: number; a: number }[] = [], P = (q: Point) => { const v = l[l.length - 1]; l.push({ x: q.x, z: q.z, a: v ? atan2(q.x - v.x, q.z - v.z) : p.a, d: v ? v.d + dist(v, q) : 0 }); }; P(devant(p.entree, -3)), P(devant(p.entree, 0.5)); const T = au("gauche").concat(au("droite")); au("bon").forEach((b) => { const m = [...T].sort((x, y) => dist(x, b) - dist(y, b))[0]; P(m), P(b); }), P(au("bout")[0] ?? p.sorties[0]); this.linge = { d: 0, v: 0, l, parti: false, x: l[0].x, z: l[0].z, a: p.a, tour: 0 }; }
    if (e("bassin")) { const b = au("baigneuse")[0]; (this.baigneuse = { x: b.x, z: b.z, a: b.a, but: null, ph: "nage", de: this.t, v: 0, ouie: 0, bord: 0 }), (this.vannes = au("vanne").map((v) => ({ x: v.x, z: v.z, a: v.a, n: 0 }))), (this.cloches = au("cloche").map((c) => ({ x: c.x, z: c.z, de: -9 }))); }
    if (e("separes")) { const l = () => [0, 1, 2, 3, 4].map(() => R.i(3)); this.stations = { bon: [l(), l()], ou: [0, 0], cote: [-1, -1], de: [0, 0] }; }
    if (e("fin")) { const c = au("chef")[0]; (this.chef = { x: c.x, z: c.z, a: c.a, v: 0, ph: "ronde", de: this.t + 8, but: null, r: 0 }), (this.leviers = au("levier").map((l) => ({ x: l.x, z: l.z, a: l.a, de: -9 }))), (this.descente = 0); }
    this.dit({ k: "piece", n: p.i }); for (const v of f.evts) if (!["palier", "petit", "groom", "double"].includes(v)) this.premier(v);
  }
  private ramene(i: Joueur) { const m = this.moi[i], o = this.moi[AUTRE(i)], p = this.piece, d = devant(p.entree, 0.9); (m.esprit = false), (m.vies = 2), (m.x = o.esprit ? d.x : o.x), (m.z = o.esprit ? d.z : o.z), (m.a = o.a), (m.lampe = false), (m.retour = 0), this.dit({ k: "revient", i }); }
  /** Something got somebody. True when it was the last time. */
  frappe(i: Joueur, par: Tueur, fatal = false): boolean {
    const m = this.moi[i]; if (m.esprit || this.t - m.coups < 1.6) return false; m.coups = this.t; if ((par === "groom" || par === "chef" || par === "dame") && m.sac.pancarte > 0) { m.sac.pancarte--, this.dit({ k: "sauve", i, par }); return false; }
    m.vies = fatal ? 0 : m.vies - 1; (m.pris = 0), (m.dos = 0); if (this.petit?.ph === "dos" && this.petit.i === i) this.petit = null;
    if (m.vies > 0) { this.dit({ k: "coup", i, par, reste: m.vies }); return false; }
    (m.vies = 0), (m.esprit = true), (m.retour = 2), (m.cache = null), (m.lampe = false), (m.yeux = false), this.dit({ k: "mort", i, par }); const o = this.moi[AUTRE(i)]; if (m.clef) (m.clef = false), o.esprit || (o.clef = true); if (o.esprit) (this.plein = true), this.dit({ k: "tousmorts" }); return true;
  }
  /** Back to the last card. */
  recommence() { const m = { ...this.memoire, vus: this.vus, morts: this.morts + 1 }; (this.morts = m.morts), (this.R = tirage(this.graine * 977 + m.no * 31 + m.morts * 7 + 1)), (this.plein = false), this.lum.clear(), this.eteint.clear(), this.moi.forEach((q, i) => ((q.vies = 3), (q.sous = m.sous[i]), (q.sac = { ...m.sacs[i] }), (q.pile = max(q.pile, 60)), (q.lampe = false), (q.yeux = false), (q.patins = m.patins[i]))), this.pose(m.no); this.memoire = m; }

  // --- What the hand can do -----------------------------------------------------------------------------------------------------------
  private devantLui(m: Moi, q: Point, d: number, cone = 0.75): boolean { const l = dist(m, q); return l < d && (l < 0.45 || abs(ecart(m.a, atan2(q.x - m.x, q.z - m.z))) < cone); }
  geste(i: Joueur): Geste {
    const m = this.moi[i], o = this.moi[AUTRE(i)]; if (m.esprit || this.fini || this.ascenseur) return 0; const p = this.pieces.find((q) => q.i === this.ou(m)) ?? this.piece; if (m.cache) return m.cache.haut ? 18 : 4; if (m.pris) return 0;
    if (!o.esprit && (o.dos || o.pris) && dist(m, o) < 1.7) return 7;
    if (this.chef && this.leviers.length) { if (this.leviers.some((l) => this.devantLui(m, l, 1.2, 1.2))) return 13; }
    if (this.vannes.some((v) => v.n < 4 && this.devantLui(m, v, 1.15, 1.3))) return 8; if (this.cloches.some((c) => this.devantLui(m, c, 1.15, 1.2))) return 9; if (this.couverts.some((c) => !c.lu[i] && this.devantLui(m, c, 1.25, 1))) return 10;
    const ca = p.lieux.cadran?.[0]; if (ca && p.sorties[0].veut === 0 && p.sorties[0].clef && this.devantLui(m, ca, 1.6, 0.9)) return 11; const co = p.lieux.concierge?.[0]; if (co && this.devantLui(m, co, 2.3, 0.7)) return 12;
    const c = this.cacheDevant(m, p); if (c >= 0) { const k = p.caches[c]; void k; return o.cache && o.cache.p === p.i && o.cache.k === c && !o.cache.haut && !o.esprit ? 17 : 3; } const h = this.hautDevant(m, p); if (h >= 0) return 15;
    const d = this.porteDevant(m, p); if (d) { if (d.veut > 0) return 0; if (d.vraie && !this.ensemble(p)) return 14; if (d.vraie && this.groom && this.groom.ph !== "attend") return 19; if (!d.vraie) return d.vu ? 0 : 1; return d.clef ? (p.genre === "diner" ? 0 : m.clef ? 5 : 6) : 1; }
    if (p.tiroirs.some((q) => !q.ouvert && this.devantLui(m, q, 1.15, 0.9))) return 2; return 0;
  }
  private ensemble(p: Piece) { return p.i === this.no && this.vivants.every((k) => this.ou(this.moi[k]) === p.i); }
  private cacheDevant(m: Moi, p: Piece): number { let b = -1, bd = 9; p.caches.forEach((c, k) => { const q = c.sous ? { x: clamp(m.x, c.x - (abs(sin(c.a)) > 0.7 ? 0.7 : 1.7), c.x + (abs(sin(c.a)) > 0.7 ? 0.7 : 1.7)), z: clamp(m.z, c.z - (abs(sin(c.a)) > 0.7 ? 1.7 : 0.7), c.z + (abs(sin(c.a)) > 0.7 ? 1.7 : 0.7)) } : devant(c, 0.25), d = dist(m, q); if (d < bd && (c.sous ? d < 0.95 && this.devantLui(m, q, 0.95, 1.1) : d < 1.5 && this.devantLui(m, q, 1.5, 0.75) && cos(ecart(c.a, atan2(m.x - c.x, m.z - c.z))) > 0.2)) (b = k), (bd = d); }); return b; }
  private hautDevant(m: Moi, p: Piece): number { return (p.lieux.haut ?? []).findIndex((h) => this.devantLui(m, h, 1.35, 0.9)); }
  private porteDevant(m: Moi, p: Piece): Porte | null { return p.sorties.find((d) => this.devantLui(m, d, 1.45, 0.75)) ?? null; }
  /** The big button. */
  agit(i: Joueur): Geste {
    const g = this.geste(i), m = this.moi[i], o = this.moi[AUTRE(i)], p = this.pieces.find((q) => q.i === this.ou(m)) ?? this.piece;
    switch (g) {
      case 1: case 5: { const d = this.porteDevant(m, p)!; if (!d.vraie) { (d.vu = true), (d.veut = 0.2), this.dit({ k: "bruit", x: d.x, z: d.z, f: 1, q: "faux" }), this.frappe(i, "fausse"); break; } if (g === 5) (m.clef = false), (d.clef = false), this.dit({ k: "ouvreclef", i }); if (this.epoux && !(this.epoux.tours > 1 && this.epoux.s > 0)) { this.dit({ k: "refuse", i }); break; } if (this.linge && !this.linge.parti) break; this.ouvre(d); break; }
      case 2: { const t = p.tiroirs.filter((q) => !q.ouvert && this.devantLui(m, q, 1.15, 0.9)).sort((a, b) => dist(m, a) - dist(m, b))[0]; (t.ouvert = true), this.prend(i, t.butin, t.n, t); break; }
      case 3: { const k = this.cacheDevant(m, p), c = p.caches[k]; (m.cache = { p: p.i, k, de: this.t }), (m.x = c.x), (m.z = c.z), (m.a = c.sous ? m.a + PI : c.a), (m.v = 0), (m.lampe = false), this.dit({ k: "cache", i, on: true, haut: false }); break; }
      case 15: { const k = this.hautDevant(m, p), h = p.lieux.haut[k]; (m.cache = { p: p.i, k, de: this.t, haut: true }), (m.x = h.x), (m.z = h.z), (m.v = 0), this.dit({ k: "cache", i, on: true, haut: true }); break; }
      case 18: this.dit({ k: "bruit", x: m.x, z: m.z, f: 1, q: "banc" }), this.entend(m, 12); break;
      case 4: this.sort(i); break; case 6: case 19: this.dit({ k: "verrou", i }); break; case 14: this.dit({ k: "attend", i }); break; case 17: this.dit({ k: "verrou", i }); break;
      case 7: if (o.dos) (o.dos = 0), (this.petit = this.petit && this.etage > 1 && this.R.r() < 0.4 ? { ph: "guette", de: this.t + 9, i } : null); else o.pris = 0; this.dit({ k: "arrache", i: AUTRE(i) }); break;
      case 8: { const v = this.vannes.find((q) => q.n < 4 && this.devantLui(m, q, 1.15, 1.3))!; v.n++, this.dit({ k: "bruit", x: v.x, z: v.z, f: 1, q: "vanne" }), this.entend(v, 8); if (v.n === 4) { const n = this.vannes.filter((q) => q.n > 3).length; this.dit({ k: "vanne", n }); if (n === this.vannes.length) (p.sorties[0].clef = false), (this.surprise = "vide"); } break; }
      case 9: { const c = this.cloches.find((q) => this.devantLui(m, q, 1.15, 1.2))!; if (this.t - c.de < 1.2) break; (c.de = this.t), this.dit({ k: "bruit", x: c.x, z: c.z, f: 1, q: "cloche" }), this.entend(c, 30, true); break; }
      case 10: { const c = this.couverts.find((q) => !q.lu[i] && this.devantLui(m, q, 1.25, 1))!; c.lu[i] = true; if (c.vide) { c.lu = [true, true]; const n = 2 + this.R.i(4); (m.sous += n), this.dit({ k: "butin", i, q: "sous", n, x: c.x, z: c.z }); } else this.dit({ k: "couvert", i, plat: c.plat, chiffre: c.chiffre }); break; }
      case 13: { const l = this.leviers.find((q) => this.devantLui(m, q, 1.2, 1.2))!; if (this.t - l.de < 0.6) break; l.de = this.t; const autre = this.leviers.find((q) => q !== l)!, ok = this.t - autre.de < 1.5 || this.vivants.length < 2; this.dit({ k: "bruit", x: l.x, z: l.z, f: 1, q: "levier" }), this.entend(l, 20); if (ok && !this.groom && this.descente < 3) { this.descente++, (autre.de = l.de = -9); if (this.descente === 3) (p.sorties[0].clef = false), this.dit({ k: "ascenseur" }); else this.groom = { ph: "attend", de: this.t + 2.2, n: 1, reste: this.descente, dir: 1, l: [], u: 0, x: 0, z: 0, a: 0 }; } this.dit({ k: "levier", i, ok, n: this.descente }); break; }
    } return g;
  }
  private ouvre(d: Porte) { if (d.veut > 0) return; (d.veut = 1), this.dit({ k: "porte", x: d.x, z: d.z, n: d.n }); const p = this.pieces.find((q) => q.i === d.n); if (p) this.suite(p), this.lie(); if (this.no >= DERNIERE) (this.ascenseur = this.t), this.dit({ k: "fin" }); }
  private prend(i: Joueur, q: Butin, n: number, t: Point) { const m = this.moi[i]; if (q === "sous") m.sous += n; else if (q === "clef") m.clef = true; else if (q === "pile" || q === "pancarte" || q === "fiole") m.sac[q]++; this.dit({ k: "butin", i, q, n, x: t.x, z: t.z, mot: q === "note" ? this.R.i(1000) : undefined }); }
  sort(i: Joueur, force = false) { const m = this.moi[i], c = m.cache; if (!c) return; const p = this.pieces.find((q) => q.i === c.p) ?? this.piece, k = c.haut ? p.lieux.haut[c.k] : p.caches[c.k], g = new Sol([p]); let b: Point | null = null, bd = 9; for (let r = 0.5; r < 2.2 && !b; r += 0.25) for (let q = 0; q < 16; q++) { const a = (q / 16) * 2 * PI, s = { x: k.x + sin(a) * r, z: k.z + cos(a) * r }; if (g.plein[g.i(s.x, s.z)] || !dedans(p, s.x, s.z)) continue; const e = abs(ecart(a, c.haut || (k as { sous?: boolean }).sous ? m.a : k.a)) + r; if (e < bd) (bd = e), (b = s); } if (b) (m.a = c.haut ? m.a : atan2(b.x - k.x, b.z - k.z)), (m.x = b.x), (m.z = b.z); (m.cache = null), this.dit({ k: "cache", i, on: false, haut: !!c.haut }); void force; }
  lampe(i: Joueur) { const m = this.moi[i]; if (m.esprit || (m.cache && !m.cache.haut)) return; if (!m.lampe && m.pile <= 0) return this.dit({ k: "lampe", i, on: false, vide: true }); (m.lampe = !m.lampe), this.dit({ k: "lampe", i, on: m.lampe }); }
  dos(i: Joueur): boolean { const m = this.moi[i]; if (m.esprit || m.cache || m.pris) return false; m.tours = [...m.tours.filter((q) => this.t - q < 3.2), this.t]; if (m.dos && m.tours.length > 2) (m.dos = 0), (this.petit = null), this.dit({ k: "arrache", i }); return true; }
  sert(i: Joueur, q: Objet): boolean { const m = this.moi[i]; if (m.esprit || m.sac[q] < 1 || q === "pancarte") return false; if (q === "pile") { if (m.pile > 92) return false; m.pile = min(100, m.pile + 60); } else { if (m.vies > 2) return false; m.vies++; } m.sac[q]--; return true; }
  achete(i: Joueur, q: Article): boolean { const m = this.moi[i]; if (m.sous < PRIX[q] || (q === "patins" ? m.patins : m.sac[q] > 2)) return false; m.sous -= PRIX[q]; if (q === "patins") m.patins = true; else m.sac[q]++; return true; }
  compose(i: Joueur, c: number[]): boolean { const p = this.piece; if (this.geste(i) !== 11) return false; const ok = c.length === 4 && c.every((q, k) => q === this.code[k]); this.dit({ k: "code", ok, i }); if (ok) (p.sorties[0].clef = false), this.vivants.length && this.ouvre(p.sorties[0]); else this.entend(p.lieux.cadran[0], 99, true); return ok; }

  // --- Time goes by ---------------------------------------------------------------------------------------------------------------------
  /** Whoever died can still knock on a wall: it is heard, and it lights up for a moment. */
  toque(x: number, z: number): boolean { const p = this.piece; if (!dedans(p, x, z)) return false; (this.lueur = { x, z, de: this.t }), this.dit({ k: "bruit", x, z, f: 1, q: "esprit" }), this.entend({ x, z }, 9); return true; }
  lueur: { x: number; z: number; de: number } | null = null;
  /** Somebody heard that. */
  entend(q: Point, portee: number, fort = false) { const c = this.chef, b = this.baigneuse; if (c && c.ph !== "pause" && (c.ph !== "fonce" || fort) && dist(c, q) < portee) { if (c.ph !== "fonce") this.dit({ k: "entend", x: c.x, z: c.z }); (c.but = { x: q.x, z: q.z }), (c.ph = fort || dist(c, q) < portee * 0.55 ? "fonce" : "ecoute"), (c.de = this.t); } if (b && dist(b, q) < portee) (b.but = { x: q.x, z: q.z }), (b.ouie = fort ? 3 : 1), b.ph === "pause" && fort && (b.ph = "nage"); }
  /** Can that one see it: open eyes, in front, nothing in between. */
  regarde(i: Joueur, q: Point, cone = 0.52, d = 11): boolean { const m = this.moi[i]; return !m.esprit && !m.yeux && !(m.cache && !m.cache.haut) && dist(m, q) < d && abs(ecart(m.a, atan2(q.x - m.x, q.z - m.z))) < cone && voit(this.pieces, m, q); }
  pas(dt: number, c: [Cmd, Cmd]) {
    if (this.fini || dt <= 0) return; (this.t += dt), (this.gens = []); const { t } = this; if (this.ascenseur || this.plein) { this.battants(dt); return; }
    DEUX.forEach((i) => this.marche(i, c[i], dt)), this.coude(dt), this.battants(dt), this.passage(); this.lumieres(dt); if (this.plein) return; const p = this.piece;
    this.leGroom(dt), this.laDame(dt), this.lePetit(), this.leDouble(dt), this.lesEpoux(dt), this.laBaigneuse(dt), this.lesYeux(dt), this.lesMains(dt), this.lesMannequins(dt), this.leChef(dt), this.leLinge(dt), this.lesStations(); this.armoires();
    const co = p.lieux.concierge?.[0]; if (co) this.gens.push({ id: "concierge", m: "concierge", x: co.x, y: 0, z: co.z, a: co.a, v: 0, g: t - this.depuis < 2.5 && p.i % 10 === 1 ? "salue" : "debout", u: clamp((t - this.depuis) / 1.2) });
  }
  private marche(i: Joueur, c: Cmd, dt: number) {
    const m = this.moi[i]; if (m.esprit) { (m.v = 0), (m.tours = []); return; } const inv = this.renverse === "inverse" ? -1 : 1, tour = clamp(c.tour, -1, 1) * inv; let av = clamp(c.avant, -1, 1) * inv; if (m.cache) { m.v = 0; if (m.cache.haut) m.a += tour * 2.5 * dt; else { const k = this.piece.caches[m.cache.k]; if (k && !k.sous) m.a = k.a + clamp(ecart(k.a, m.a + tour * 1.6 * dt), -0.5, 0.5); else m.a += tour * 2 * dt; } if (m.cache.haut && av < -0.7) this.sort(i); return; } m.a += tour * 2.7 * dt * (m.pris ? 0.3 : 1);
    if (m.pris) av = 0; const eau = this.piece.cases[0].eau ? 0.78 : 1, co = c.court && av > 0.6, v = av * (av < 0 ? 1.3 : co ? COURSE : MARCHE) * (m.dos ? 0.66 : 1) * eau * (m.yeux ? 0.6 : 1), x = m.x, z = m.z, q = bouge(this.pieces, m.x, m.z, sin(m.a) * v * dt, cos(m.a) * v * dt, undefined, this.barres(i)); (m.x = q.x), (m.z = q.z); const d = hypot(m.x - x, m.z - z), av2 = m.fait; (m.v = d / dt), (m.court = co && m.v > 2.4), (m.fait += d); const enj = m.court ? 1.1 : 0.72; if (floor(m.fait / enj) !== floor(av2 / enj)) this.entend(m, (m.court ? 7.5 : 1.7) * (m.patins ? 0.55 : 1) * (eau < 1 ? 1.3 : 1));
    if (m.lampe) { m.pile = max(0, m.pile - dt / 1.7); if (m.pile <= 0) (m.lampe = false), this.dit({ k: "lampe", i, on: false, vide: true }); }
  }
  /** Two bodies: one does not walk through the other. */
  private coude(dt: number) { const [a, b] = this.moi; if (a.esprit || b.esprit || a.cache || b.cache) return; const dx = b.x - a.x, dz = b.z - a.z, d = hypot(dx, dz); if (d > 0.78) return; const k = min(0.78 - d, dt * 2.2) / 2, ux = d > 0.02 ? dx / d : cos(a.a), uz = d > 0.02 ? dz / d : -sin(a.a); for (const [i, s] of [[0, -1], [1, 1]] as [Joueur, number][]) { const m = this.moi[i]; if (m.pris) continue; const q = bouge(this.pieces, m.x, m.z, ux * s * k, uz * s * k, undefined, this.barres(i)); (m.x = q.x), (m.z = q.z); } }
  /** Ways that are shut to that one only. */
  private barres(i: Joueur): Boite[] { const s = this.stations, l: Boite[] = []; if (s) { const p = this.piece; for (const k of [0, 1] as const) if (s.cote[k] >= 0 && s.cote[k] !== i && !this.moi[AUTRE(i)].esprit) { const c = p.cases[k ? 6 : 1]; if (!dedans(p, this.moi[i].x, this.moi[i].z) || this.stationDe(i) < 0) l.push({ x0: c.x0, x1: c.x1, z0: c.z0, z1: c.z1, h: 3 }); } } if (this.linge && !this.linge.parti) { /* Nobody goes back. */ } return l; }
  private battants(dt: number) { let ch = false; for (const d of this.portes) { const a = d.ouverte; d.ouverte += clamp(d.veut - d.ouverte, -dt * 5, dt * (d.n === DERNIERE + 1 ? 0.8 : 2.4)); if (a < 0.5 !== d.ouverte < 0.5) ch = true; } if (ch) this.sol = null; }
  /** Both through: the door behind them shuts, for good. */
  private passage() { const s = this.piece.sorties[0], q = this.pieces.find((p) => p.i === this.no + 1); if (!q || s.veut < 1) return; if (!this.vivants.every((i) => { const m = this.moi[i], u = (m.x - s.x) * sin(s.a) + (m.z - s.z) * cos(s.a); return u > 0.55 && dedans(q, m.x, m.z, 0.05); })) return; (s.veut = 0), (s.ouverte = min(s.ouverte, 0.6)), this.dit({ k: "claque", x: s.x, z: s.z }), (this.no = q.i), (this.pieces = this.pieces.filter((p) => p.i >= q.i)), this.lie(), this.entre(); }
  private lumieres(dt: number) { const g = this.groom, tr = g && (g.ph === "tremble" || g.ph === "passe" || g.ph === "entre"); for (const p of this.pieces) { const v = this.eteint.has(p.i) || p.fiche.noir ? 0 : tr && p.i === this.no ? (sin(this.t * 41) * sin(this.t * 17.3) > -0.1 ? 1 : 0.12) : this.dame?.ph === "leve" ? 0.25 : 1, a = this.lum.get(p.i) ?? 1; this.lum.set(p.i, tr ? v : a + (v - a) * min(1, dt * 9)); } }

  // --- Le Groom: when the lights shake, one hides. ---
  private chemin(): Point[] { const p = this.piece, g = this.grille(), a = devant(p.entree, 0.4), b = devant(p.sorties[0], -0.4), l: Point[] = [devant(p.entree, -2.5), a]; let c: Point = a; for (let k = 0; k < 400; k++) { const n = g.vers(c, b); if (!n) break; l.push(n), (c = n); if (dist(c, b) < 0.4) break; } l.push(b, devant(p.sorties[0], 3)); return l; }
  private leGroom(dt: number) {
    const g = this.groom, { t } = this; if (!g) return; const D = [4.8, 4.2, 3.8, 3.5, 3.3][this.etage];
    if (g.ph === "attend" && t > g.de) (g.ph = "tremble"), (g.de = t), (g.n = g.reste), this.premier("groom"), this.dit({ k: "tremble", n: g.reste, d: D });
    else if (g.ph === "tremble" && t - g.de > D) { const l = this.chemin(); (g.l = g.dir > 0 ? l : [...l].reverse()), (g.ph = "passe"), (g.u = 0), (g.x = g.l[0].x), (g.z = g.l[0].z), this.dit({ k: "passe", de: g.l[0], a: g.l[g.l.length - 1] }); }
    else if (g.ph === "passe") {
      let r = 8.6 * dt; while (r > 0 && g.u < g.l.length - 1) { const b = g.l[g.u + 1], d = hypot(b.x - g.x, b.z - g.z); if (d < 1e-3) { g.u++; continue; } const k = min(1, r / d); g.a += ecart(g.a, atan2(b.x - g.x, b.z - g.z)) * min(1, dt * 16), (g.x += (b.x - g.x) * k), (g.z += (b.z - g.z) * k), (r -= d * k); if (k >= 1) g.u++; } for (const d of this.portes) if (dist(d, g) < 1.7) d.ouverte = max(d.ouverte, 0.92);
      for (const i of this.vivants) { const m = this.moi[i]; if ((!m.cache || m.cache.haut) && (dist(m, g) < 1.1 || (dist(m, g) < 5.5 && voit(this.pieces, g, m)))) this.frappe(i, "groom", this.no > 5); } if (this.plein) return;
      const f = devant(g, 0.95); this.gens.push({ id: "groom", m: "groom", x: g.x, y: 0, z: g.z, a: g.a, v: 8, g: "pousse" }), this.gens.push({ id: "chariot", m: "groom", x: f.x, y: 0, z: f.z, a: g.a, v: 0, g: "chariot" });
      if (g.u >= g.l.length - 1) { g.reste--; const s = this.piece.sorties[0]; if (g.reste > 0) (g.ph = "entre"), (g.de = t + 1.7 + this.R.r() * 1.8), (g.dir = g.dir > 0 ? -1 : 1); else { this.dit({ k: "parti" }), (this.groom = null), this.eteint.add(this.no); if (g.dir > 0 && !s.clef && !this.leviers.length && this.piece.genre !== "diner" && s.veut < 1 && this.vivants.every((i) => this.ou(this.moi[i]) === this.no)) this.ouvre(s); if (this.leviers.length) this.eteint.delete(this.no); } }
    } else if (g.ph === "entre" && t > g.de) (g.l = g.dir > 0 ? this.chemin() : this.chemin().reverse()), (g.ph = "passe"), (g.u = 0), (g.x = g.l[0].x), (g.z = g.l[0].z), this.dit({ k: "passe", de: g.l[0], a: g.l[g.l.length - 1] });
  }
  /** One does not live in a wardrobe. And that one is taken. */
  private armoires() { for (const i of this.vivants) { const m = this.moi[i], c = m.cache; if (!c || c.haut) continue; const k = (this.pieces.find((p) => p.i === c.p) ?? this.piece).caches[c.k], d = this.t - c.de, calme = !this.groom || this.groom.ph === "attend", chf = this.chef || this.baigneuse; if (k.prise && d > 0.7) (k.prise = false), this.sort(i), this.frappe(i, "armoire"); else if (!chf && calme && d > 7 && d < 7.1) this.dit({ k: "respire", i }), (c.de -= 0.1); else if (!chf && calme && d > 11) this.sort(i), this.frappe(i, "armoire"); } }
  // --- La Dame: one does not look at her. ---
  private laDame(dt: number) {
    const d = this.dame; if (!d) return; const { t } = this;
    if (d.ph === "assise") {
      for (const i of this.vivants) { const m = this.moi[i], l = dist(m, d), r = this.regarde(i, d, 0.5, 12) && ((this.lum.get(this.no) ?? 1) > 0.4 || (m.lampe && l < 7)); d.ire[i] = clamp(d.ire[i] + (r ? dt / 1.25 : -dt / 2.2)); if (r) this.dit({ k: "regarde", i, u: d.ire[i] }); if (d.ire[i] >= 1 || l < 0.62) { (d.ph = "leve"), (d.de = t), (d.qui = i); break; } }
      if (d.ph === "assise" && this.etage > 1 && t > d.bouge) { // Nobody looked. She moved.
        const s = this.piece.sorties[0], q = devant(s, -1.7 - this.R.r()), o = this.vivants.every((i) => !this.regarde(i, d, 0.7) && !this.regarde(i, q, 0.7)); if (o) (d.x = q.x), (d.z = q.z), (d.a = atan2(this.moi[0].x - q.x, this.moi[0].z - q.z)), (d.bouge = t + 99), (d.ph = "assise"); else d.bouge = t + 0.6; }
      this.gens.push({ id: "dame", m: "dame", x: d.x, y: 0, z: d.z, a: d.a, v: 0, g: d.bouge > t + 50 ? "debout" : "assise", u: 0 });
    } else { const m = this.moi[d.qui], u = (t - d.de) / 1.05; d.a += ecart(d.a, atan2(m.x - d.x, m.z - d.z)) * min(1, dt * 12); if (u > 0.4 && !m.esprit) { const l = dist(m, d), k = min(1, (dt * 9) / max(0.01, l)); if (l > 0.8) (d.x += (m.x - d.x) * k), (d.z += (m.z - d.z) * k); } this.gens.push({ id: "dame", m: "dame", x: d.x, y: 0, z: d.z, a: d.a, v: 0, g: "seleve", u: clamp(u * 2) }); if (u >= 1) this.frappe(d.qui, "dame"), (this.dame = null), this.eteint.add(this.no); }
  }
  // --- Le Petit Monsieur: the other one sees him. ---
  private lePetit() { const p = this.petit, { t } = this; if (!p) return; const m = this.moi[p.i]; if (m.esprit) { this.petit = null; return; } if (p.ph === "guette") { if (t > p.de && !m.cache && this.ou(m) === this.no) (p.ph = "dos"), (p.de = t), (m.dos = t), this.premier("petit"), this.dit({ k: "perche", i: p.i }); return; } if (!m.dos) { this.petit = null; return; } this.gens.push({ id: "petit", m: "petit", x: m.x - sin(m.a) * 0.26, y: 0.42, z: m.z - cos(m.a) * 0.26, a: m.a, v: 0, g: "perche", s: 0.72, pour: AUTRE(p.i) }); if (t - p.de > (this.etage ? 13 : 17)) (this.petit = null), (m.dos = 0), this.frappe(p.i, "petit"); }
  // --- Le Double: there are two of them. Only one casts a light. ---
  private leDouble(dt: number) {
    const d = this.double, { t } = this; if (!d) return; const m = this.moi[d.pour], o = this.moi[AUTRE(d.pour)]; if (m.esprit || o.esprit) { this.double = null; return; } const l = dist(d, m); d.a += ecart(d.a, atan2(m.x - d.x, m.z - d.z)) * min(1, dt * 4);
    if (dist(m, o) < 1.9 && l > 1 && t - d.de > 4) { this.double = null; this.dit({ k: "sauve", i: d.pour, par: "double" }); return; }
    const vu = this.regarde(d.pour, d, 0.55); d.v = 0; if (d.ouvre) { if (t - d.ouvre > 0.75) this.frappe(d.pour, "double"), (this.double = null); } else if (l < 1.35 && t - d.de > 1.5) (d.ouvre = t), this.premier("double"); else if (!vu || l > 5) { const n = this.grille().vers(d, m); if (n) { const k = hypot(n.x - d.x, n.z - d.z) || 1, v = vu ? 0.9 : 1.7; d.v = v; (d.x += ((n.x - d.x) / k) * v * dt), (d.z += ((n.z - d.z) / k) * v * dt); } }
    this.gens.push({ id: "double", m: "voyageur", x: d.x, y: 0, z: d.z, a: d.a, v: d.v, g: d.ouvre ? "invite" : d.v ? "marche" : "debout", u: d.ouvre ? clamp((t - d.ouvre) / 0.5) : 0, pour: d.pour, tete: AUTRE(d.pour) });
  }
  // --- Les époux: never more than an arm apart; and one is told when to turn round. ---
  private lesEpoux(dt: number) {
    const e = this.epoux, { t } = this; if (!e) return; const V = this.vivants, p = this.piece, av = (m: Point) => (m.x - p.ox) * sin(p.a) + (m.z - p.oz) * cos(p.a), A = max(...V.map((i) => av(this.moi[i]))), loin = V.length > 1 && dist(this.moi[0], this.moi[1]) > 2.7;
    if (V.length > 1 && t - e.de > 1.2) { e.loin = clamp(e.loin + (loin ? dt / 1.7 : -dt)); if (e.loin >= 1) { (e.loin = 0), V.forEach((i) => this.frappe(i, "epoux")); return; } }
    if (e.s > 0 && e.tours < 3 && A > e.prochain) (e.s = -1), (e.de = t), (e.faux = 0), (e.x = A), (e.qui = V.length > 1 ? AUTRE(e.qui) : V[0]), this.dit({ k: "sens", i: e.qui, s: -1 }); else if (e.s < 0 && min(...V.map((i) => av(this.moi[i]))) < max(0.9, e.x - 2.9)) (e.s = 1), (e.de = t), e.tours++, (e.faux = 0), (e.prochain = min(13, e.x + 1.6)), (e.qui = V.length > 1 ? AUTRE(e.qui) : V[0]), this.dit({ k: "sens", i: e.qui, s: 1 });
    // Whoever keeps going the wrong way walks into their arms.
    if (t - e.de > 1.9) { const mal = V.some((i) => { const m = this.moi[i]; return e.s < 0 ? av(m) > e.x + 1.1 : false; }) || (e.s < 0 && t - e.de > 9); e.faux = clamp(e.faux + (mal ? dt / 0.7 : -dt)); if (e.faux >= 1) (e.faux = 0), (e.de = t), V.forEach((i) => this.frappe(i, "epoux")), (e.s = 1), e.tours++, (e.prochain = e.x + 2); }
    const s = sin(p.a), c = cos(p.a), M = V.reduce<number>((q, i) => q + av(this.moi[i]), 0) / max(1, V.length), pose = (u: number, id: string, m: "veuf" | "mariee", a: number, g: string) => this.gens.push({ id, m, x: p.ox + s * u + c * (m === "veuf" ? 0.35 : -0.35), y: 0, z: p.oz + c * u - s * (m === "veuf" ? 0.35 : -0.35), a, v: g === "marche" ? 0.6 : 0, g, u: g === "invite" ? clamp((t - e.de) / 1.4) : 0 }); pose(max(0.5, M - 4.2 + e.loin * 2.4), "veuf", "veuf", p.a, "marche"); if (e.s < 0) pose(min(16.4, e.x + 3.1 - clamp(t - e.de - 1, 0, 1.2)), "mariee", "mariee", p.a + PI, "invite");
  }
  // --- La Baigneuse: she hears feet in the water. ---
  private laBaigneuse(dt: number) {
    const b = this.baigneuse, { t } = this; if (!b) return; const p = this.piece, bas = p.genre === "bassin", E = p.lieux.eau, vide = this.surprise === "vide", dansEau = (q: Point) => (bas && E ? q.x > min(E[0].x, E[1].x) && q.x < max(E[0].x, E[1].x) && q.z > min(E[0].z, E[1].z) && q.z < max(E[0].z, E[1].z) : true), mouille = dansEau(b); if (vide) { this.baigneuse = null; return; }
    if (b.ph === "pause") { if (t > b.de) (b.ph = "nage"), (b.but = null); } else {
      if (!b.but || dist(b, b.but) < 0.5) { if (b.but && b.ouie > 0) (b.ouie = 0), (b.de = t); if (t - b.de > (bas ? 2.2 : 1.6) || !b.but) { const c = p.cases[0]; b.but = bas && E ? { x: min(E[0].x, E[1].x) + 0.6 + this.R.r() * 5.6, z: min(E[0].z, E[1].z) + 0.6 + this.R.r() * 8 } : { x: c.x0 + 0.6 + this.R.r() * (c.x1 - c.x0 - 1.2), z: c.z0 + 0.6 + this.R.r() * (c.z1 - c.z0 - 1.2) }; (b.ouie = 0), (b.de = t); } }
      if (bas && mouille) { const l = min(b.x - min(E[0].x, E[1].x), max(E[0].x, E[1].x) - b.x, b.z - min(E[0].z, E[1].z), max(E[0].z, E[1].z) - b.z); if (l > 0.5) b.bord = 0; else if (!dansEau(b.but!) && (b.bord += dt) < 1.7) { (b.v = 0), (b.a += ecart(b.a, atan2(b.but!.x - b.x, b.but!.z - b.z)) * min(1, dt * 5)), this.vue(b, bas, mouille); return; } }
      const v = bas ? (mouille ? (b.ouie ? 3.3 : 1.3) : this.vivants.length > 1 ? 1.35 : 1.1) : b.ouie ? 1.55 : 0.75, but = b.but!, g = bas ? (this.sol ??= new Sol([p], 0.24, true)) : this.grille(), n = dist(b, but) < 0.5 ? but : g.vers(b, but); b.v = 0; if (n) { const k = hypot(n.x - b.x, n.z - b.z); if (k > 0.02) (b.a += ecart(b.a, atan2(n.x - b.x, n.z - b.z)) * min(1, dt * 6)), (b.x += ((n.x - b.x) / k) * min(k, v * dt)), (b.z += ((n.z - b.z) / k) * min(k, v * dt)), (b.v = v); }
      for (const i of this.vivants) { const m = this.moi[i]; if (!m.cache && dist(m, b) < 0.75) { this.frappe(i, "baigneuse"), (b.ph = "pause"), (b.de = t + 3.4), bas && E && ((b.x = (E[0].x + E[1].x) / 2), (b.z = (E[0].z + E[1].z) / 2), (b.de = t + 5)); break; } if (!m.cache && !bas && dist(m, b) < 1.5 && m.v > 0.4) (b.but = { x: m.x, z: m.z }), (b.ouie = 1); if (bas && !mouille && !m.cache && dist(m, b) < 1.9 && voit([p], b, m)) (b.but = { x: m.x, z: m.z }), (b.ouie = 2); }
    }
    this.vue(b, bas, mouille);
  }
  private vue(b: NonNullable<Sejour["baigneuse"]>, bas: boolean, mouille: boolean) {
    const pres = min(9, ...this.vivants.map((i) => dist(this.moi[i], b))); this.gens.push({ id: "baigneuse", m: "baigneuse", x: b.x, y: bas ? (mouille ? -0.62 : 0) : b.ph === "pause" ? 0 : pres < 1.6 ? -0.18 : -0.3, z: b.z, a: b.a, v: b.v, g: bas && !mouille ? "rampe" : b.ph === "pause" && !bas ? "debout" : "nage", vu: 1 });
  }
  // --- The wallpaper sleeps. Lamps wake it, and running. ---
  private lesYeux(dt: number) { if (!this.piece.fiche.evts.includes("yeux")) return; let k = -0.13; for (const i of this.vivants) { const m = this.moi[i]; if (this.ou(m) !== this.no) continue; if (m.lampe) k += 0.3; if (m.court) k += 0.42; } const a = this.yeux; this.yeux = clamp(this.yeux + k * dt); if (floor(a * 4) < floor(this.yeux * 4)) this.dit({ k: "eveil", u: this.yeux }); if (this.yeux >= 1) (this.yeux = 0.2), this.vivants.forEach((i) => this.frappe(i, "yeux")); }
  // --- The hands: stay in the middle; or on the side that is quiet. ---
  main: { cote: 0 | 1 | -1; de: number } = { cote: -1, de: 0 };
  private lesMains(dt: number) {
    if (!this.piece.fiche.evts.includes("mains")) return; const p = this.piece, c = p.cases[0], { t } = this, L = (c.x1 - c.x0) * abs(cos(p.a)) + (c.z1 - c.z0) * abs(sin(p.a)), cx = (c.x0 + c.x1) / 2, cz = (c.z0 + c.z1) / 2; if (t - this.main.de > (this.main.cote < 0 ? 3.4 : 2.6)) (this.main = { cote: this.main.cote < 0 ? (this.R.r() < 0.5 ? 0 : 1) : -1, de: t }), this.main.cote >= 0 && this.dit({ k: "eveil", u: this.main.cote });
    for (const i of this.vivants) { const m = this.moi[i]; if (!dedans(p, m.x, m.z)) continue; const u = -(m.x - cx) * cos(p.a) + (m.z - cz) * sin(p.a), bord = L / 2 - abs(u), long = this.main.cote >= 0 && t - this.main.de > 1.1 ? (u > 0 ? 1 : 0) === this.main.cote : false; if (!m.pris && (bord < 0.5 || (long && bord < L / 2 + 0.05)) && t - m.coups > 2) (m.pris = t), this.premier("mains"), this.dit({ k: "perche", i }); if (m.pris && t - m.pris > (this.vivants.length > 1 ? 3.4 : 1.2)) (m.pris = 0), this.frappe(i, "mains"); } void dt;
  }
  // --- The dummies: they only move when nobody looks. ---
  private lesMannequins(dt: number) { if (!this.mannequins.length) return; const V = this.vivants.filter((i) => this.ou(this.moi[i]) === this.no && !(this.moi[i].cache && !this.moi[i].cache!.haut)); this.mannequins.forEach((q, k) => { q.vu = this.vivants.some((i) => this.regarde(i, q, 0.62, 12) && ((this.lum.get(this.no) ?? 1) > 0.3 || (this.moi[i].lampe && dist(this.moi[i], q) < 8))); q.v = 0; if (!q.vu && V.length && this.t - this.depuis > 2.5) { const i = [...V].sort((a, b) => dist(this.moi[a], q) - dist(this.moi[b], q))[0], m = this.moi[i], n = this.grille().vers(q, m); if (n && !this.mannequins.some((o, j) => j < k && dist(o, n) < 0.5)) { const l = hypot(n.x - q.x, n.z - q.z) || 1, v = 1.5 + 0.12 * k; (q.v = v), (q.x += ((n.x - q.x) / l) * v * dt), (q.z += ((n.z - q.z) / l) * v * dt), (q.a = atan2(m.x - q.x, m.z - q.z)); if (floor(this.t * 1.4 + k) !== floor((this.t - dt) * 1.4 + k)) q.n = this.R.i(6); } if (dist(q, m) < 0.62) { this.frappe(i, "mannequins"); const d = devant(this.piece.sorties[0], -1.2 - 0.5 * k); (q.x = d.x), (q.z = d.z); } } this.gens.push({ id: `mannequin${k}`, m: "mannequin", x: q.x, y: 0, z: q.z, a: q.a, v: q.v, g: "debout", n: q.n }); }); }
  // --- Le Chef de rang: he cannot see. He listens. ---
  private leChef(dt: number) {
    const c = this.chef, { t } = this; if (!c || (this.leviers.length && this.groom && this.groom.ph !== "attend")) return; const p = this.piece, R = p.lieux.ronde ?? []; if (this.t - this.depuis < 3 && !c.but) { this.gens.push({ id: "chef", m: "chef", x: c.x, y: 0, z: c.z, a: c.a, v: 0, g: "ecoute" }); return; }
    if (c.ph === "ecoute" && t - c.de > 1.1) (c.ph = "ronde"), (c.de = t); if (c.ph === "pause" && t > c.de) (c.ph = "ronde"), (c.but = null); if (c.ph === "ronde" && (!c.but || dist(c, c.but) < 0.6)) { const l = R.filter((q) => dist(q, c) > 1.5); c.but = l.length ? this.R.un(l) : null; if (this.R.r() < 0.35) (c.ph = "ecoute"), (c.de = t); }
    if (c.ph === "fonce" && (!c.but || dist(c, c.but) < 0.7)) (c.ph = "ecoute"), (c.de = t + 0.5), (c.but = null);
    const v = c.ph === "fonce" ? 3.5 + 0.2 * this.etage : c.ph === "ronde" ? 1.15 : 0; c.v = 0; if (v && c.but) { const n = dist(c, c.but) < 0.4 ? null : this.grille().vers(c, c.but); if (n) { const l = hypot(n.x - c.x, n.z - c.z) || 1; (c.a += ecart(c.a, atan2(n.x - c.x, n.z - c.z)) * min(1, dt * 7)), (c.x += ((n.x - c.x) / l) * min(l, v * dt)), (c.z += ((n.z - c.z) / l) * min(l, v * dt)), (c.v = v); } else c.but = null; }
    for (const i of this.vivants) { const m = this.moi[i]; if (!m.cache && dist(m, c) < 0.92 && (m.v > 0.15 || c.ph === "fonce" || dist(m, c) < 0.6)) { this.frappe(i, "chef", true), (c.ph = "pause"), (c.de = t + 3); break; } }
    this.gens.push({ id: "chef", m: "chef", x: c.x, y: 0, z: c.z, a: c.a, v: c.v, g: c.ph === "ecoute" ? "ecoute" : "marche" });
  }
  // --- Le Linge: run. ---
  private leLinge(dt: number) {
    const l = this.linge; if (!l) return; const V = this.vivants; if (!l.parti) { if (this.t - this.depuis > 2.2) (l.parti = true), this.dit({ k: "linge" }); return; }
    // How far along each of them is.
    const long = (m: Point) => { let b = 0, bd = 1e9; for (let k = 1; k < l.l.length; k++) { const A = l.l[k - 1], B = l.l[k], L = B.d - A.d || 1, u = clamp(((m.x - A.x) * (B.x - A.x) + (m.z - A.z) * (B.z - A.z)) / (L * L)), q = hypot(A.x + (B.x - A.x) * u - m.x, A.z + (B.z - A.z) * u - m.z); if (q < bd) (bd = q), (b = A.d + u * L); } return b; }, D = V.map((i) => long(this.moi[i])), av = D.length ? max(...D) : 0;
    l.v = min(3.15, l.v + dt * 0.9) + (av - l.d > 9 ? 0.9 : 0); l.v = min(l.v, 4.2); l.d = min(l.l[l.l.length - 1].d - 0.2, l.d + l.v * dt); const k = max(1, l.l.findIndex((q) => q.d >= l.d)), A = l.l[k - 1], B = l.l[k], u = (l.d - A.d) / (B.d - A.d || 1); (l.x = A.x + (B.x - A.x) * u), (l.z = A.z + (B.z - A.z) * u), (l.a += ecart(l.a, B.a) * min(1, dt * 3)); l.tour = floor(max(0, l.l.findIndex((q) => q.d >= av) - 1) / 2);
    V.forEach((i, q) => { if (D[q] < l.d + 0.35 && dist(this.moi[i], l) < 2.6) this.frappe(i, "linge", true); });
  }
  /** Which of the six turns that one is coming to; whose telephone knows it. */
  fleche(): { pour: Joueur; s: 1 | -1; n: number } | null { const l = this.linge; if (!l?.parti || l.tour > 4) return null; const b = this.piece.lieux.bon?.[l.tour]; return b ? { pour: this.vivants.length > 1 ? ((l.tour % 2) as Joueur) : this.vivants[0], s: (b.y ?? 1) > 0 ? 1 : -1, n: l.tour } : null; }
  // --- Apart: the right door is written on the other side of the wall. ---
  stationDe(i: Joueur): number { const m = this.moi[i], p = this.piece; for (let k = 1; k <= 10; k++) { const c = p.cases[k]; if (c && m.x > c.x0 && m.x < c.x1 && m.z > c.z0 && m.z < c.z1) return k - 1; } return -1; }
  private lesStations() {
    const s = this.stations, { t } = this; if (!s) return; const p = this.piece; for (const i of this.vivants) {
      const k = this.stationDe(i), m = this.moi[i], w = (m.x - p.ox) * sin(p.a) + (m.z - p.oz) * cos(p.a), n = s.cote.indexOf(i); if (k < 0) { if (n >= 0 && w > 26) s.cote[n] = -1; continue; } const c = (k > 4 ? 1 : 0) as 0 | 1, q = k % 5; if (n < 0) (s.cote[c] = i), (s.ou[c] = q), (s.de[c] = t); if (s.cote[c] !== i) continue;
      if (q === s.ou[c] + 1) { // Through one of the three doors: which one?
        const L = p.lieux[c ? "porteD" : "porteG"].slice((q - 1) * 3, q * 3), g = L.map((o, j) => [dist(o, m), j]).sort((a, b) => a[0] - b[0])[0][1], ok = g === s.bon[c][q - 1]; if (ok) (s.ou[c] = q), (s.de[c] = t); else { const r = p.lieux[c ? "stationD" : "stationG"][q - 1]; (m.x = r.x - sin(p.a) * 1.6), (m.z = r.z - cos(p.a) * 1.6), this.frappe(i, "couloir"); } this.dit({ k: "station", i, n: q, ok }); }
      if (t - s.de[c] > 24) (s.de[c] = t), this.frappe(i, "couloir");
    }
  }
  /** What is written on that one's wall: for the other one. */
  ecrit(i: Joueur): { n: number; bon: number } | null { const s = this.stations; if (!s) return null; const c = s.cote.indexOf(i), a = s.cote.indexOf(AUTRE(i)); if (c < 0) return null; const o = a < 0 ? (c ? 0 : 1) : a; if (a < 0 && this.vivants.length > 1) return null; const q = a < 0 ? c : o, n = s.ou[q]; return n > 4 ? null : { n, bon: s.bon[q][n] }; }
}
export { battant, TAILLES };
