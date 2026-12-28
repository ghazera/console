// A table, a river, two bridges, and everything that was on the tray. The rules, without a picture.
const { hypot, max, min, random, abs, cos, sin, round } = Math;
export const LARGE = 18, HAUT = 10, RIVE = 9, PONTS = [2.4, 7.6] as const;
export type Carte = "essaim" | "tank" | "brute" | "tireur" | "souffleur" | "volant" | "nuee" | "mur" | "source" | "degats" | "gel" | "elan"
  | "bombe" | "soin" | "fonceur" | "voleur" | "pack" | "crochet" | "taupe" | "colle" | "rayon" | "fut" | "vortex" | "double" | "bout";
export type Camp = 0 | 1;
export interface Fiche {
  prix: number;
  pv: number;
  /** Per blow; seconds between two. */
  mal: number;
  cadence: number;
  portee: number;
  vite: number;
  n: number;
  r: number;
  /** Splash. */
  aire?: number;
  vole?: true;
  /** Hits what flies. */
  ciel?: true;
  /** Only cares for towers. */
  tetu?: true;
  /** Does not move, and wears out. */
  fixe?: number;
  sort?: true;
  /** Blows up on whatever it meets. */
  boum?: true;
  /** Looks after its own, instead of hitting the others. */
  soigne?: true;
  /** Jumps over the river. */
  saute?: true;
  /** Energy for each blow. */
  pique?: number;
  /** What comes out of it once it is broken. */
  casse?: number;
  /** Fetches from afar. */
  tire?: true;
  /** Comes out of the ground, anywhere. */
  partout?: true;
  lent?: true;
  /** Hits harder and harder. */
  rampe?: true;
  /** A spell that starts from home. */
  roule?: true;
}
export const FICHES: Record<Carte, Fiche> = {
  essaim: { prix: 2, pv: 74, mal: 34, cadence: 0.9, portee: 0.55, vite: 1.75, n: 5, r: 0.3 },
  tank: { prix: 5, pv: 2000, mal: 170, cadence: 1.5, portee: 0.8, vite: 0.72, n: 1, r: 0.72, tetu: true },
  brute: { prix: 3, pv: 700, mal: 104, cadence: 1.1, portee: 0.75, vite: 1.1, n: 1, r: 0.48 },
  tireur: { prix: 4, pv: 320, mal: 84, cadence: 0.95, portee: 4.3, vite: 0.95, n: 1, r: 0.42, ciel: true },
  souffleur: { prix: 4, pv: 430, mal: 68, cadence: 1.35, portee: 3.1, vite: 0.95, n: 1, r: 0.46, aire: 1.15, ciel: true },
  volant: { prix: 4, pv: 480, mal: 98, cadence: 1.3, portee: 2.4, vite: 1.25, n: 1, r: 0.45, vole: true, ciel: true },
  nuee: { prix: 3, pv: 96, mal: 46, cadence: 0.95, portee: 0.8, vite: 1.95, n: 3, r: 0.28, vole: true, ciel: true },
  mur: { prix: 3, pv: 1200, mal: 82, cadence: 0.9, portee: 4.4, vite: 0, n: 1, r: 0.6, fixe: 22, ciel: true },
  source: { prix: 4, pv: 800, mal: 0, cadence: 2.35, portee: 0, vite: 0, n: 1, r: 0.6, fixe: 30 },
  degats: { prix: 3, pv: 0, mal: 235, cadence: 0, portee: 0, vite: 0, n: 0, r: 1.9, sort: true, ciel: true },
  gel: { prix: 3, pv: 0, mal: 30, cadence: 0, portee: 0, vite: 0, n: 0, r: 2.3, sort: true, ciel: true },
  elan: { prix: 2, pv: 0, mal: 0, cadence: 0, portee: 0, vite: 0, n: 0, r: 2.4, sort: true },
  bombe: { prix: 3, pv: 360, mal: 400, cadence: 1, portee: 0.5, vite: 2.1, n: 1, r: 0.42, aire: 1.8, boum: true },
  soin: { prix: 3, pv: 420, mal: 74, cadence: 1.1, portee: 2.6, vite: 1, n: 1, r: 0.42, soigne: true },
  fonceur: { prix: 4, pv: 820, mal: 140, cadence: 1.4, portee: 0.75, vite: 1.95, n: 1, r: 0.5, tetu: true, saute: true },
  voleur: { prix: 3, pv: 400, mal: 58, cadence: 0.85, portee: 0.65, vite: 1.55, n: 1, r: 0.4, pique: 0.36 },
  pack: { prix: 4, pv: 660, mal: 88, cadence: 1.25, portee: 0.75, vite: 0.95, n: 1, r: 0.55, casse: 4 },
  crochet: { prix: 4, pv: 720, mal: 88, cadence: 1.35, portee: 0.85, vite: 0.95, n: 1, r: 0.48, tire: true, ciel: true },
  taupe: { prix: 3, pv: 560, mal: 78, cadence: 0.95, portee: 0.65, vite: 1.25, n: 1, r: 0.42, partout: true },
  colle: { prix: 3, pv: 390, mal: 34, cadence: 0.9, portee: 3.5, vite: 1, n: 1, r: 0.42, lent: true, ciel: true, aire: 0.7 },
  rayon: { prix: 4, pv: 950, mal: 15, cadence: 0.25, portee: 3.9, vite: 0, n: 1, r: 0.58, fixe: 24, ciel: true, rampe: true },
  fut: { prix: 2, pv: 0, mal: 125, cadence: 0, portee: 6.6, vite: 5.2, n: 0, r: 1.05, sort: true, roule: true },
  vortex: { prix: 3, pv: 0, mal: 42, cadence: 0, portee: 0, vite: 0, n: 0, r: 2.7, sort: true, ciel: true },
  double: { prix: 3, pv: 0, mal: 0, cadence: 0, portee: 0, vite: 0, n: 0, r: 2.3, sort: true },
  // Never in a hand: it only comes out of a broken one.
  bout: { prix: 0, pv: 90, mal: 36, cadence: 0.95, portee: 0.55, vite: 1.65, n: 1, r: 0.3 },
};
export const CARTES: Carte[] = (Object.keys(FICHES) as Carte[]).filter((k) => k !== "bout");
export const TOUTES = Object.keys(FICHES) as Carte[];
export interface Deck { id: string; l: Carte[] }
export const DECKS: Deck[] = [
  { id: "ruee", l: ["essaim", "nuee", "brute", "volant", "elan", "degats", "tireur", "source"] },
  { id: "costauds", l: ["tank", "brute", "souffleur", "tireur", "gel", "degats", "essaim", "nuee"] },
  { id: "siege", l: ["mur", "rayon", "source", "souffleur", "taupe", "fut", "tireur", "brute"] },
  { id: "ciel", l: ["volant", "nuee", "tireur", "souffleur", "elan", "gel", "fonceur", "brute"] },
  { id: "malin", l: ["gel", "elan", "tank", "essaim", "tireur", "volant", "degats", "brute"] },
  { id: "boum", l: ["bombe", "pack", "vortex", "voleur", "tireur", "colle", "fut", "brute"] },
  { id: "glu", l: ["colle", "crochet", "rayon", "vortex", "brute", "essaim", "degats", "nuee"] },
  { id: "dessous", l: ["taupe", "voleur", "crochet", "fut", "fonceur", "nuee", "brute", "tireur"] },
  { id: "hopital", l: ["tank", "soin", "pack", "souffleur", "double", "brute", "nuee", "degats"] },
];
/** Eight different ones, all of them real. */
export const deckBon = (l: unknown): l is Carte[] => Array.isArray(l) && l.length === 8 && new Set(l).size === 8 && l.every((k) => CARTES.includes(k as Carte));
export const prixMoyen = (l: readonly Carte[]) => (l.length ? round((l.reduce((a, k) => a + FICHES[k].prix, 0) / l.length) * 10) / 10 : 0);
export interface Pion {
  id: number;
  k: Carte;
  camp: Camp;
  /** Whose card it was. */
  a: number;
  x: number;
  y: number;
  pv: number;
  max: number;
  /** Next blow; last one. */
  pret: number;
  coup: number;
  ne: number;
  /** When it can move. */
  leve: number;
  gel: number;
  elan: number;
  lent: number;
  touche: number;
  /** Seconds spent on the same target; and where that is. */
  chauffe: number;
  vise: number;
  vx: number;
  vy: number;
  dx: number;
  marche: number;
  /** A copy: it breaks at once. */
  faux: boolean;
}
export interface Tour { camp: Camp; roi: boolean; x: number; y: number; pv: number; max: number; pret: number; coup: number; touche: number; gel: number; mort: number }
export interface Balle { x: number; y: number; de: [number, number]; vers: [number, number]; t: number; d: number; k: Carte | "tour"; camp: Camp; mal: number; aire: number; cible: number; ciel: boolean }
/** `de`: when it lands. */
export interface Zone { k: Carte; x: number; y: number; camp: Camp; de: number; r: number; fait: boolean; lui: Set<number> }
export type Bruit = { k: "pose" | "coup" | "tir" | "mort" | "tour" | "roi" | "sort" | "boum" | "soin" | "pique" | "croche" | "casse"; c?: Carte; camp: Camp; x: number; y: number; dx?: number };
export interface Joueur { camp: Camp; main: Carte[]; pile: Carte[]; mousse: number; debit: number; /** How many times one may still drink for it. */ gorgees: number }
/** Between the hand that throws and what it does to the table. */
export const CHUTE = 0.62;
/** How far from home one may put something down, at that height: further, once the tower in front has fallen. */
export const limite = (camp: Camp, y: number, la: readonly boolean[]) => (la[(camp ? 0 : 3) + (y < HAUT / 2 ? 0 : 1)] ? RIVE - 0.9 : RIVE + 3.1);

export class Bataille {
  t = 0;
  readonly duree: number;
  pions: Pion[] = [];
  tours: Tour[] = [];
  balles: Balle[] = [];
  zones: Zone[] = [];
  bruits: Bruit[] = [];
  joueurs: Joueur[];
  fini: Camp | -1 | null = null;
  private num = 100;
  constructor(joueurs: { camp: Camp; deck: Carte[]; debit?: number }[], duree = 130) {
    this.duree = duree;
    this.joueurs = joueurs.map(({ camp, deck, debit = 1 }) => {
      // The first hand is never all in the air, nor all too dear.
      let l = [...deck];
      for (let e = 0; e < 12; e++) { l = [...deck].sort(() => random() - 0.5); const m = l.slice(0, 4); if (m.filter((k) => FICHES[k].sort).length < 2 && m.some((k) => !FICHES[k].sort && FICHES[k].prix < 4)) break; }
      return { camp, main: l.slice(0, 4), pile: l.slice(4), mousse: 5, debit, gorgees: 3 };
    });
    for (const camp of [0, 1] as const) for (const [x, y, roi] of [[3.1, PONTS[0], false], [3.1, PONTS[1], false], [1.25, 5, true]] as const) this.tours.push({ camp, roi, x: camp ? LARGE - x : x, y, pv: roi ? 1100 : 560, max: roi ? 1100 : 560, pret: 0, coup: -9, touche: -9, gel: -9, mort: 0 });
  }
  get double() { return this.duree - this.t < 40; }
  /** Per second. */
  debit = (j: Joueur) => (j.debit * (this.double ? 2 : 1)) / 1.9;
  couronnes = (camp: Camp) => this.tours.filter((q) => q.camp !== camp && q.mort).length;
  debout = () => this.tours.map((q) => !q.mort);
  /** `x` along the table, `y` across. False: not allowed. */
  joue(i: number, carte: number, x: number, y: number): boolean {
    const j = this.joueurs[i], k = j?.main[carte], f = k && FICHES[k];
    if (!f || this.fini !== null || j.mousse < f.prix || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    (x = max(0.6, min(LARGE - 0.6, x))), (y = max(0.5, min(HAUT - 0.5, y)));
    // One's own side of the river, unless it is thrown, or digs.
    if ((!f.sort || f.roule) && !f.partout) { const L = limite(j.camp, y, this.debout()); x = j.camp ? max(LARGE - L, x) : min(L, x); }
    j.mousse -= f.prix;
    const s = j.pile.shift()!;
    j.pile.push(k), (j.main[carte] = s);
    this.bruits.push({ k: f.sort ? "sort" : "pose", c: k, camp: j.camp, x, y });
    if (f.sort) this.zones.push({ k, x, y, camp: j.camp, de: this.t + (f.roule ? 0.25 : CHUTE), r: f.r, fait: false, lui: new Set() });
    else for (let n = 0; n < f.n; n++) this.pose(k, j.camp, x + (f.n > 1 ? 0.5 * cos((n / f.n) * 6.283) : 0), y + (f.n > 1 ? 0.5 * sin((n / f.n) * 6.283) : 0), i, f.partout ? 1.35 : 0.75);
    return true;
  }
  /** For real, in the room. */
  boit(i: number) {
    const j = this.joueurs[i];
    if (!j || j.gorgees < 1 || this.fini !== null) return false;
    j.gorgees--, (j.mousse = min(10, j.mousse + 4));
    return true;
  }
  pose(k: Carte, camp: Camp, x: number, y: number, a = -1, quand = 0.75): Pion {
    const f = FICHES[k], p: Pion = { id: ++this.num, k, camp, a, x, y, pv: f.pv, max: f.pv, pret: this.t + quand + (f.n > 1 ? random() * 0.4 : 0), coup: -9, ne: this.t, leve: this.t + quand, gel: -9, elan: -9, lent: -9, touche: -9, chauffe: 0, vise: -9, vx: x, vy: y, dx: camp ? -1 : 1, marche: random() * 9, faux: false };
    this.pions.push(p);
    return p;
  }
  /** Under the table, on its way. */
  dessous = (p: Pion) => !!FICHES[p.k].partout && this.t < p.leve;
  private tombe(z: Zone) {
    const { k, camp, x, y } = z, f = FICHES[k];
    z.fait = true;
    if (f.roule || k === "vortex") return;
    if (k === "double") { for (const p of [...this.pions]) if (p.camp === camp && !FICHES[p.k].fixe && !p.faux && hypot(p.x - x, p.y - y) < f.r + 0.2) { const q = this.pose(p.k, camp, p.x + (random() - 0.5) * 0.5, p.y + (p.y > HAUT / 2 ? -0.6 : 0.6), p.a, 0.2); (q.faux = true), (q.pv = min(p.pv, p.max * 0.22)); } return; }
    for (const p of this.pions) {
      if (hypot(p.x - x, p.y - y) > f.r + 0.2) continue;
      if (k === "elan") { if (p.camp === camp) (p.elan = this.t + 5), (p.pv = min(p.max, p.pv + p.max * 0.35)); }
      else if (p.camp !== camp && !this.dessous(p)) this.blesse(p, f.mal), k === "gel" && (p.gel = this.t + 3);
    }
    if (k !== "elan") for (const q of this.tours) if (q.camp !== camp && !q.mort && hypot(q.x - x, q.y - y) < f.r + 0.5) this.frappe(q, f.mal * 0.4), k === "gel" && (q.gel = this.t + 2.4);
  }
  private blesse(p: Pion, m: number) {
    if (p.pv <= 0) return;
    (p.pv -= m), (p.touche = this.t);
    if (p.pv <= 0) this.bruits.push({ k: "mort", c: p.k, camp: p.camp, x: p.x, y: p.y, dx: p.dx });
  }
  private frappe(q: Tour, m: number) {
    if (q.mort) return;
    (q.pv -= m), (q.touche = this.t);
    if (q.pv > 0) return;
    (q.pv = 0), (q.mort = this.t), this.bruits.push({ k: q.roi ? "roi" : "tour", camp: q.camp, x: q.x, y: q.y });
    if (q.roi) this.fini = q.camp ? 0 : 1;
  }
  /** Nobody can touch the big one while both small ones stand. */
  private ouvert = (q: Tour) => !q.mort && (!q.roi || this.tours.some((r) => r.camp === q.camp && !r.roi && r.mort));
  private cherche(p: Pion): { x: number; y: number; r: number; p?: Pion; q?: Tour } | null {
    const f = FICHES[p.k];
    let best = null as { x: number; y: number; r: number; p?: Pion; q?: Tour } | null, v = 5.2;
    if (f.soigne) {
      // The one that hurts most; failing that, whoever walks in front.
      let m = 1;
      for (const o of this.pions) if (o.camp === p.camp && o !== p && !FICHES[o.k].fixe && !FICHES[o.k].soigne && hypot(o.x - p.x, o.y - p.y) < 6) { const w = o.pv / o.max + 0.02 * hypot(o.x - p.x, o.y - p.y); if (w < m + 0.2) (m = w), (best = { x: o.x, y: o.y, r: FICHES[o.k].r, p: o }); }
      if (best) return best;
    } else if (!f.tetu) for (const o of this.pions) {
      if (o.camp === p.camp || o.pv <= 0 || (FICHES[o.k].vole && !f.ciel) || this.dessous(o)) continue;
      const d = hypot(o.x - p.x, o.y - p.y);
      if (d < v) (v = d), (best = { x: o.x, y: o.y, r: FICHES[o.k].r, p: o });
    }
    // It stops for a wall, stubborn or not.
    else for (const o of this.pions) if (o.camp !== p.camp && FICHES[o.k].fixe && o.pv > 0) { const d = hypot(o.x - p.x, o.y - p.y); if (d < v) (v = d), (best = { x: o.x, y: o.y, r: FICHES[o.k].r, p: o }); }
    if (best || !f.vite) return best;
    let w = 99;
    for (const q of this.tours) if (q.camp !== p.camp && this.ouvert(q)) { const d = hypot(q.x - p.x, (q.y - p.y) * 1.6); if (d < w) (w = d), (best = { x: q.x, y: q.y, r: q.roi ? 0.95 : 0.75, q }); }
    return best;
  }
  private saute(p: Pion) {
    const f = FICHES[p.k];
    this.bruits.push({ k: "boum", c: p.k, camp: p.camp, x: p.x, y: p.y });
    for (const o of this.pions) if (o.camp !== p.camp && !FICHES[o.k].vole && hypot(o.x - p.x, o.y - p.y) < f.aire! + FICHES[o.k].r * 0.5) this.blesse(o, f.mal);
    for (const q of this.tours) if (q.camp !== p.camp && hypot(q.x - p.x, q.y - p.y) < f.aire! + 0.6 && this.ouvert(q)) this.frappe(q, f.mal * 0.7);
  }
  private zone(z: Zone, dt: number) {
    const { t } = this, f = FICHES[z.k], s = z.camp ? -1 : 1;
    if (t < z.de) return;
    if (!z.fait) this.tombe(z);
    if (f.roule) {
      if (t - z.de > f.portee / f.vite) return;
      z.x += s * f.vite * dt;
      for (const p of this.pions) if (p.camp !== z.camp && !FICHES[p.k].vole && !this.dessous(p) && !z.lui.has(p.id) && abs(p.x - z.x) < 0.6 + FICHES[p.k].r * 0.5 && abs(p.y - z.y) < f.r) z.lui.add(p.id), this.blesse(p, f.mal), FICHES[p.k].fixe || (p.x += s * (p.k === "tank" ? 0.5 : 1.3), (p.pret = max(p.pret, t + 0.5)));
      for (const [n, q] of this.tours.entries()) if (q.camp !== z.camp && !q.mort && !z.lui.has(-n - 1) && hypot(q.x - z.x, q.y - z.y) < 1.1) z.lui.add(-n - 1), this.frappe(q, f.mal * 0.4);
    } else if (z.k === "vortex" && t - z.de < 1.9) for (const p of this.pions) {
      const d = hypot(p.x - z.x, p.y - z.y);
      if (p.camp === z.camp || d > f.r || this.dessous(p)) continue;
      this.blesse(p, f.mal * dt);
      if (d > 0.25 && !FICHES[p.k].fixe) { const v = (p.k === "tank" ? 1.6 : 3.4) * dt; (p.x += ((z.x - p.x) / d) * v), (p.y += ((z.y - p.y) / d) * v); }
    }
  }
  pas(dt: number) {
    if (this.fini !== null) return;
    this.t += dt;
    const { t } = this;
    for (const j of this.joueurs) j.mousse = min(10, j.mousse + this.debit(j) * dt);
    for (const z of this.zones) this.zone(z, dt);
    const nes: Pion[] = [];
    for (const p of [...this.pions]) {
      const f = FICHES[p.k];
      if (p.pv <= 0) continue;
      if (f.fixe) p.pv -= (f.pv / f.fixe) * dt;
      if (p.gel > t || t < p.leve) continue;
      const vif = (p.elan > t ? 1.6 : 1) * (p.lent > t ? 0.6 : 1);
      if (p.k === "source") { if (t > p.pret) (p.pret = t + f.cadence / vif), (p.coup = t), this.pose("essaim", p.camp, p.x + (p.camp ? -0.8 : 0.8), p.y + (random() - 0.5), p.a, 0.3); continue; }
      const c = this.cherche(p);
      if (!c) { p.chauffe = 0; continue; }
      const d = hypot(c.x - p.x, c.y - p.y), num = c.p ? c.p.id : -this.tours.indexOf(c.q!) - 1;
      if (abs(c.x - p.x) > 0.1) p.dx = c.x > p.x ? 1 : -1;
      // Caught, and brought back.
      if (f.tire && c.p && !FICHES[c.p.k].fixe && d > 1.7 && d < 4.4 && t >= p.pret) {
        const o = c.p, k = o.k === "tank" ? 0.45 : 1; (p.pret = t + 1.9), (p.coup = t), (p.vise = t), (p.vx = o.x), (p.vy = o.y);
        this.bruits.push({ k: "croche", c: p.k, camp: p.camp, x: o.x, y: o.y }), (o.x += (p.x + p.dx * 0.95 - o.x) * k), (o.y += (p.y - o.y) * k), (o.pret = max(o.pret, t + 0.7)), this.blesse(o, f.mal * 0.6);
        continue;
      }
      if (d <= f.portee + c.r + f.r * 0.5) {
        (p.vise = t), (p.vx = c.x), (p.vy = c.y);
        if (f.rampe) { if (p.a !== num) (p.chauffe = 0), (p.a = num); p.chauffe += dt; }
        if (t < p.pret) continue;
        (p.pret = t + f.cadence / vif), (p.coup = t);
        if (f.boum) { this.saute(p), (p.pv = 0); continue; }
        if (f.soigne) { if (c.p) { if (c.p.pv < c.p.max) this.bruits.push({ k: "soin", camp: p.camp, x: c.p.x, y: c.p.y }); for (const o of this.pions) if (o.camp === p.camp && !o.faux && hypot(o.x - c.p.x, o.y - c.p.y) < 1.3) o.pv = min(o.max, o.pv + f.mal); } else this.frappe(c.q!, f.mal * 0.5); continue; }
        const mal = f.rampe ? f.mal * (1 + min(7, p.chauffe * 1.9)) : f.partout && c.q ? f.mal * 0.55 : f.mal;
        if (f.rampe) { c.p ? this.blesse(c.p, mal) : this.frappe(c.q!, mal * 0.5); continue; }
        if (f.portee > 1.2) this.balles.push({ x: p.x, y: p.y, de: [p.x, p.y], vers: [c.x, c.y], t, d: max(0.12, d / 9), k: p.k, camp: p.camp, mal, aire: f.aire ?? 0, cible: num, ciel: !!f.ciel }), this.bruits.push({ k: "tir", c: p.k, camp: p.camp, x: p.x, y: p.y });
        else {
          c.p ? this.blesse(c.p, mal) : this.frappe(c.q!, mal), this.bruits.push({ k: "coup", c: p.k, camp: p.camp, x: c.x - p.dx * c.r * 0.6, y: c.y });
          if (f.pique) { const j = this.joueurs[p.a] ?? this.joueurs.find((q) => q.camp === p.camp); if (j) (j.mousse = min(10, j.mousse + f.pique)), this.bruits.push({ k: "pique", camp: p.camp, x: p.x, y: p.y }); }
        }
        continue;
      }
      if (!f.vite) continue;
      // Straight on, or over one of the two bridges.
      let bx = c.x, by = c.y;
      if (!f.vole && !f.saute && ((p.x < RIVE - 0.7) !== (c.x < RIVE - 0.7) || abs(p.x - RIVE) < 0.8)) {
        const y = PONTS.reduce((a, b) => (abs(b - p.y) + abs(b - c.y) * 0.5 < abs(a - p.y) + abs(a - c.y) * 0.5 ? b : a)), s = c.x > p.x ? 1 : -1;
        if (abs(p.y - y) > 0.42 && abs(p.x - RIVE) > 0.75) (bx = RIVE - s * 0.95), (by = y);
        else (bx = RIVE + s * 1.4), (by = y);
      }
      const e = hypot(bx - p.x, by - p.y) || 1, v = f.vite * vif * dt;
      (p.x += ((bx - p.x) / e) * v), (p.y += ((by - p.y) / e) * v), (p.marche += v);
    }
    // They do not stand on each other.
    for (let a = 0; a < this.pions.length; a++) for (let b = a + 1; b < this.pions.length; b++) {
      const p = this.pions[a], q = this.pions[b], f = FICHES[p.k], h = FICHES[q.k];
      if (!!f.vole !== !!h.vole || this.dessous(p) || this.dessous(q)) continue;
      const dx = q.x - p.x, dy = q.y - p.y, d = hypot(dx, dy) || 0.01, m = (f.r + h.r) * 0.85;
      if (d >= m) continue;
      const k = min(0.06, (m - d) / 2), wa = f.vite ? h.pv / (f.pv + h.pv) : 0, wb = h.vite ? f.pv / (f.pv + h.pv) : 0;
      (p.x -= (dx / d) * k * wa * 2), (p.y -= (dy / d) * k * wa * 2), (q.x += (dx / d) * k * wb * 2), (q.y += (dy / d) * k * wb * 2);
    }
    for (const p of this.pions) {
      (p.y = max(0.4, min(HAUT - 0.4, p.y))), (p.x = max(0.4, min(LARGE - 0.4, p.x)));
      // Nobody walks on the river.
      if (!FICHES[p.k].vole && !FICHES[p.k].saute && abs(p.x - RIVE) < 0.6) { const y = PONTS.reduce((a, b) => (abs(b - p.y) < abs(a - p.y) ? b : a)); p.y = max(y - 0.55, min(y + 0.55, p.y)); }
    }
    for (const q of this.tours) {
      if (q.mort || q.gel > t || t < q.pret || (q.roi && this.ouvert(q) === false)) continue;
      let c: Pion | null = null, v = q.roi ? 5 : 4.4;
      for (const p of this.pions) if (p.camp !== q.camp && p.pv > 0 && !this.dessous(p)) { const d = hypot(p.x - q.x, p.y - q.y); if (d < v) (v = d), (c = p); }
      if (c) (q.pret = t + 0.85), (q.coup = t), this.balles.push({ x: q.x, y: q.y, de: [q.x, q.y], vers: [c.x, c.y], t, d: max(0.12, v / 10), k: "tour", camp: q.camp, mal: 36, aire: 0, cible: c.id, ciel: true });
    }
    this.balles = this.balles.filter((b) => {
      const o = b.cible > 0 ? this.pions.find((p) => p.id === b.cible) : null, q = b.cible < 0 ? this.tours[-b.cible - 1] : null, colle = b.k === "colle";
      if (o) b.vers = [o.x, o.y];
      const k = min(1, (t - b.t) / b.d);
      (b.x = b.de[0] + (b.vers[0] - b.de[0]) * k), (b.y = b.de[1] + (b.vers[1] - b.de[1]) * k);
      if (k < 1) return true;
      if (b.aire) { for (const p of this.pions) if (p.camp !== b.camp && !this.dessous(p) && hypot(p.x - b.x, p.y - b.y) < b.aire + FICHES[p.k].r * 0.5) this.blesse(p, b.mal), colle && (p.lent = t + 2); if (q) this.frappe(q, b.mal); }
      else if (o && o.pv > 0) this.blesse(o, b.mal);
      else if (q) this.frappe(q, b.mal);
      return false;
    });
    // What was in the box gets out.
    for (const p of this.pions) if (p.pv <= 0 && FICHES[p.k].casse && !p.faux) { this.bruits.push({ k: "casse", c: p.k, camp: p.camp, x: p.x, y: p.y }); for (let n = 0; n < FICHES[p.k].casse!; n++) nes.push({ ...p, x: p.x + 0.45 * cos(n * 1.571 + 0.6), y: p.y + 0.45 * sin(n * 1.571 + 0.6) }); }
    this.pions = this.pions.filter((p) => p.pv > 0), (this.zones = this.zones.filter((z) => t - z.de < 2.4));
    for (const p of nes) this.pose("bout", p.camp, p.x, p.y, p.a, 0.35);
    if (t >= this.duree && this.fini === null) {
      const n = ([0, 1] as const).map((c) => [this.couronnes(c), this.tours.filter((q) => q.camp === c).reduce((a, q) => a + q.pv, 0)]);
      this.fini = n[0][0] !== n[1][0] ? (n[0][0] > n[1][0] ? 0 : 1) : abs(n[0][1] - n[1][1]) < 40 ? -1 : n[0][1] > n[1][1] ? 0 : 1;
    }
  }
  /** Everybody on the table, small enough to be sent all the time: six numbers each. */
  photo(): number[] {
    const { t } = this;
    return this.pions.flatMap((p) => [p.id, TOUTES.indexOf(p.k), p.camp | (p.gel > t ? 2 : 0) | (p.elan > t ? 4 : 0) | (t - p.coup < 0.3 ? 8 : 0) | (this.dessous(p) ? 16 : 0) | (p.faux ? 32 : 0) | (p.lent > t ? 64 : 0) | (p.dx > 0 ? 128 : 0), round(p.x * 20), round(p.y * 20), round((100 * p.pv) / p.max)]);
  }
}
/** What somebody who has played before would do with this hand; null: wait. `soin`: 0 plays anything anywhere, 1 answers what comes. */
export function pense(b: Bataille, i: number, soin = 1): { c: number; x: number; y: number } | null {
  const j = b.joueurs[i], s = j.camp ? -1 : 1, X = (k: number) => (j.camp ? LARGE - k : k), peut = (k: Carte) => { const n = j.main.indexOf(k); return n >= 0 && j.mousse >= FICHES[k].prix ? n : -1; };
  const eux = b.pions.filter((p) => p.camp !== j.camp && !b.dessous(p)), nous = b.pions.filter((p) => p.camp === j.camp), pres = eux.filter((p) => (p.x - RIVE) * s < 1.5).sort((p, q) => abs(p.x - X(1)) - abs(q.x - X(1)));
  const prends = (l: Carte[], x: number, y: number) => { for (const k of l) { const c = peut(k); if (c >= 0) return { c, x, y }; } return null; };
  if (random() < soin && pres.length) {
    const p = pres[0], la = pres.filter((q) => hypot(q.x - p.x, q.y - p.y) < 2), ici = X(max(2.2, min(8, abs(p.x - X(0)) - 1.4))), vole = FICHES[p.k].vole;
    if (la.length > 3) { const r = (!vole ? prends(["fut"], X(max(1, abs(p.x - X(0)) - 1.8)), p.y) : null) ?? prends(["degats", "vortex"], p.x, p.y) ?? prends(["souffleur", ...(vole ? [] : ["bombe" as const]), "colle", "mur"], ici, p.y); if (r) return r; }
    if (vole) { const r = prends(["tireur", "souffleur", "nuee", "colle", "mur", "volant", "rayon", "crochet"], ici, p.y); if (r) return r; }
    if (p.k === "tank" || p.k === "pack" || p.k === "fonceur") { const r = prends(["rayon", "essaim", "bombe", "brute", "crochet", "nuee", "mur", "colle", "tireur"], ici, p.y); if (r) return r; }
    if (nous.filter((q) => hypot(q.x - p.x, q.y - p.y) < 3.5).length < 2) { const r = prends(["brute", "essaim", "bombe", "crochet", "voleur", "souffleur", "colle", "tireur", "mur", "pack", "volant", "nuee", "taupe"], ici, p.y); if (r) return r; }
    if (la.length > 1 && j.mousse > 7) { const r = prends(["gel", "vortex"], p.x, p.y); if (r) return r; }
  }
  const front = nous.filter((p) => (p.x - RIVE) * s > -2 && !FICHES[p.k].fixe);
  if (front.length > 3 && random() < 0.5) { const r = prends(["elan", "double"], front[0].x, front[0].y); if (r) return r; }
  const gros = nous.find((p) => p.k === "tank" || p.k === "pack" || p.k === "fonceur");
  if (gros && j.mousse > 4) { const r = prends(["soin", "tireur", "souffleur", "colle", "volant", "nuee"], gros.x - s * 1.6, gros.y) ?? (random() < 0.3 ? prends(["double"], gros.x, gros.y) : null); if (r) return r; }
  if (j.mousse < 8.5 - random() * 2) return null;
  // It digs where nobody looks.
  const faible = b.tours.filter((o) => o.camp !== j.camp && !o.mort && !o.roi).sort((p, q) => p.pv - q.pv)[0];
  if (faible && random() < 0.35) { const r = prends(["taupe"], faible.x + s * 1.1, faible.y); if (r) return r; }
  const y = PONTS[random() < 0.5 ? 0 : 1] + (random() - 0.5), l = j.main.map((k, c) => ({ k, c })).filter(({ k }) => FICHES[k].prix <= j.mousse && !FICHES[k].sort && k !== "taupe" && (k !== "soin" || nous.some((q) => !FICHES[q.k].fixe))).sort(() => random() - 0.5)[0];
  if (!l) return j.mousse > 9.5 && faible ? prends(["taupe", "degats", "gel"], faible.x, faible.y) ?? prends(["fut", "soin", "vortex", "double", "elan"], X(7.4), y) : null;
  return { c: l.c, x: FICHES[l.k].fixe ? X(5.5) : l.k === "tank" ? X(4.2) : X(5 + random() * 3), y };
}
/** Enough against what flies, not too much that is only thrown, and something that walks. */
export const deckAuHasard = (): Carte[] => { const l = [...CARTES].sort(() => random() - 0.5).slice(0, 8); return l.filter((k) => FICHES[k].ciel && !FICHES[k].sort).length > 1 && l.filter((k) => FICHES[k].sort).length < 3 && l.filter((k) => FICHES[k].fixe).length < 3 && prixMoyen(l) < 3.8 ? l : deckAuHasard(); };
