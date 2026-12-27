// A table, a river, two bridges, and everything that was on the tray. The rules, without a picture.
const { hypot, max, min, random, abs } = Math;
export const LARGE = 18, HAUT = 10, RIVE = 9, PONTS = [2.4, 7.6] as const;
export type Carte = "essaim" | "tank" | "brute" | "tireur" | "souffleur" | "volant" | "nuee" | "mur" | "source" | "degats" | "gel" | "elan";
export type Camp = 0 | 1;
interface Fiche {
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
}
export const FICHES: Record<Carte, Fiche> = {
  essaim: { prix: 2, pv: 74, mal: 34, cadence: 0.9, portee: 0.55, vite: 1.75, n: 5, r: 0.3 },
  tank: { prix: 5, pv: 2000, mal: 170, cadence: 1.5, portee: 0.8, vite: 0.72, n: 1, r: 0.72, tetu: true },
  brute: { prix: 3, pv: 700, mal: 104, cadence: 1.1, portee: 0.75, vite: 1.1, n: 1, r: 0.48 },
  tireur: { prix: 4, pv: 320, mal: 84, cadence: 0.95, portee: 4.3, vite: 0.95, n: 1, r: 0.42, ciel: true },
  souffleur: { prix: 4, pv: 380, mal: 68, cadence: 1.35, portee: 3.1, vite: 0.95, n: 1, r: 0.46, aire: 1.15, ciel: true },
  volant: { prix: 4, pv: 480, mal: 98, cadence: 1.3, portee: 2.4, vite: 1.25, n: 1, r: 0.45, vole: true, ciel: true },
  nuee: { prix: 3, pv: 96, mal: 46, cadence: 0.95, portee: 0.8, vite: 1.95, n: 3, r: 0.28, vole: true, ciel: true },
  mur: { prix: 3, pv: 1200, mal: 82, cadence: 0.9, portee: 4.4, vite: 0, n: 1, r: 0.6, fixe: 22, ciel: true },
  source: { prix: 4, pv: 800, mal: 0, cadence: 2.6, portee: 0, vite: 0, n: 1, r: 0.6, fixe: 30 },
  degats: { prix: 3, pv: 0, mal: 235, cadence: 0, portee: 0, vite: 0, n: 0, r: 1.9, sort: true, ciel: true },
  gel: { prix: 3, pv: 0, mal: 30, cadence: 0, portee: 0, vite: 0, n: 0, r: 2.3, sort: true, ciel: true },
  elan: { prix: 2, pv: 0, mal: 0, cadence: 0, portee: 0, vite: 0, n: 0, r: 2.4, sort: true },
};
export const CARTES = Object.keys(FICHES) as Carte[];
export interface Deck { id: string; l: Carte[] }
export const DECKS: Deck[] = [
  { id: "ruee", l: ["essaim", "nuee", "brute", "volant", "elan", "degats", "tireur", "source"] },
  { id: "costauds", l: ["tank", "brute", "souffleur", "tireur", "gel", "degats", "essaim", "nuee"] },
  { id: "siege", l: ["mur", "source", "tank", "souffleur", "degats", "tireur", "brute", "essaim"] },
  { id: "ciel", l: ["volant", "nuee", "tireur", "souffleur", "elan", "gel", "essaim", "brute"] },
  { id: "malin", l: ["gel", "elan", "tank", "essaim", "tireur", "volant", "degats", "brute"] },
];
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
  gel: number;
  elan: number;
  touche: number;
  cible: number;
  dx: number;
  marche: number;
}
export interface Tour { camp: Camp; roi: boolean; x: number; y: number; pv: number; max: number; pret: number; coup: number; touche: number; gel: number; mort: number }
export interface Balle { x: number; y: number; de: [number, number]; vers: [number, number]; t: number; d: number; k: Carte | "tour"; camp: Camp; mal: number; aire: number; cible: number; ciel: boolean }
export interface Zone { k: Carte; x: number; y: number; camp: Camp; de: number; r: number }
export type Bruit = { k: "pose" | "coup" | "tir" | "mort" | "tour" | "roi" | "sort"; c?: Carte; camp: Camp; x: number; y: number };
export interface Joueur { camp: Camp; main: Carte[]; pile: Carte[]; mousse: number; debit: number; /** How many times one may still drink for it. */ gorgees: number }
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
    this.joueurs = joueurs.map(({ camp, deck, debit = 1 }) => { const l = [...deck].sort(() => random() - 0.5); return { camp, main: l.slice(0, 4), pile: l.slice(4), mousse: 5, debit, gorgees: 3 }; });
    for (const camp of [0, 1] as const) for (const [x, y, roi] of [[3.1, PONTS[0], false], [3.1, PONTS[1], false], [1.25, 5, true]] as const) this.tours.push({ camp, roi, x: camp ? LARGE - x : x, y, pv: roi ? 1100 : 560, max: roi ? 1100 : 560, pret: 0, coup: -9, touche: -9, gel: -9, mort: 0 });
  }
  get double() { return this.duree - this.t < 40; }
  /** Per second. */
  debit = (j: Joueur) => (j.debit * (this.double ? 2 : 1)) / 1.9;
  couronnes = (camp: Camp) => this.tours.filter((q) => q.camp !== camp && q.mort).length;
  /** `x` along the table, `y` across. False: not allowed. */
  joue(i: number, carte: number, x: number, y: number): boolean {
    const j = this.joueurs[i], k = j?.main[carte], f = k && FICHES[k];
    if (!f || this.fini !== null || j.mousse < f.prix || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    (x = max(0.6, min(LARGE - 0.6, x))), (y = max(0.5, min(HAUT - 0.5, y)));
    // One's own side of the river, unless it is thrown.
    if (!f.sort) x = j.camp ? max(RIVE + 0.9, x) : min(RIVE - 0.9, x);
    j.mousse -= f.prix;
    const s = j.pile.shift()!;
    j.pile.push(k), (j.main[carte] = s);
    this.bruits.push({ k: f.sort ? "sort" : "pose", c: k, camp: j.camp, x, y });
    if (f.sort) this.lance(k, j.camp, x, y);
    else for (let n = 0; n < f.n; n++) this.pose(k, j.camp, x + (f.n > 1 ? 0.5 * Math.cos((n / f.n) * 6.283) : 0), y + (f.n > 1 ? 0.5 * Math.sin((n / f.n) * 6.283) : 0), i);
    return true;
  }
  /** For real, in the room. */
  boit(i: number) {
    const j = this.joueurs[i];
    if (!j || j.gorgees < 1 || this.fini !== null) return false;
    j.gorgees--, (j.mousse = min(10, j.mousse + 4));
    return true;
  }
  pose(k: Carte, camp: Camp, x: number, y: number, a = -1, quand = 0.75) {
    const f = FICHES[k];
    this.pions.push({ id: ++this.num, k, camp, a, x, y, pv: f.pv, max: f.pv, pret: this.t + quand + (f.n > 1 ? random() * 0.4 : 0), coup: -9, ne: this.t, gel: -9, elan: -9, touche: -9, cible: -1, dx: camp ? -1 : 1, marche: random() * 9 });
  }
  private lance(k: Carte, camp: Camp, x: number, y: number) {
    const f = FICHES[k];
    this.zones.push({ k, x, y, camp, de: this.t, r: f.r });
    for (const p of this.pions) {
      if (hypot(p.x - x, p.y - y) > f.r + 0.2) continue;
      if (k === "elan") { if (p.camp === camp) (p.elan = this.t + 5), (p.pv = min(p.max, p.pv + p.max * 0.35)); }
      else if (p.camp !== camp) this.blesse(p, f.mal), k === "gel" && (p.gel = this.t + 3);
    }
    if (k !== "elan") for (const q of this.tours) if (q.camp !== camp && !q.mort && hypot(q.x - x, q.y - y) < f.r + 0.5) this.frappe(q, f.mal * 0.4), k === "gel" && (q.gel = this.t + 2.4);
  }
  private blesse(p: Pion, m: number) {
    (p.pv -= m), (p.touche = this.t);
    if (p.pv <= 0) this.bruits.push({ k: "mort", c: p.k, camp: p.camp, x: p.x, y: p.y });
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
    if (!f.tetu) for (const o of this.pions) {
      if (o.camp === p.camp || o.pv <= 0 || (FICHES[o.k].vole && !f.ciel)) continue;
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
  pas(dt: number) {
    if (this.fini !== null) return;
    this.t += dt;
    const { t } = this;
    for (const j of this.joueurs) j.mousse = min(10, j.mousse + this.debit(j) * dt);
    for (const p of this.pions) {
      const f = FICHES[p.k];
      if (f.fixe) p.pv -= (f.pv / f.fixe) * dt;
      if (p.gel > t || t < p.ne + 0.75) continue;
      const vif = p.elan > t ? 1.6 : 1;
      if (p.k === "source") { if (t > p.pret) (p.pret = t + f.cadence / vif), (p.coup = t), this.pose("essaim", p.camp, p.x + (p.camp ? -0.8 : 0.8), p.y + (random() - 0.5), p.a, 0.3); continue; }
      const c = this.cherche(p);
      if (!c) continue;
      const d = hypot(c.x - p.x, c.y - p.y);
      if (abs(c.x - p.x) > 0.1) p.dx = c.x > p.x ? 1 : -1;
      if (d <= f.portee + c.r + f.r * 0.5) {
        if (t < p.pret) continue;
        (p.pret = t + f.cadence / vif), (p.coup = t);
        if (f.portee > 1.2) this.balles.push({ x: p.x, y: p.y, de: [p.x, p.y], vers: [c.x, c.y], t, d: max(0.12, d / 9), k: p.k, camp: p.camp, mal: f.mal, aire: f.aire ?? 0, cible: c.p ? c.p.id : -this.tours.indexOf(c.q!) - 1, ciel: !!f.ciel }), this.bruits.push({ k: "tir", c: p.k, camp: p.camp, x: p.x, y: p.y });
        else (c.p ? this.blesse(c.p, f.mal) : this.frappe(c.q!, f.mal)), this.bruits.push({ k: "coup", c: p.k, camp: p.camp, x: p.x, y: p.y });
        continue;
      }
      if (!f.vite) continue;
      // Straight on, or over one of the two bridges.
      let bx = c.x, by = c.y;
      if (!f.vole && (p.x < RIVE - 0.7) !== (c.x < RIVE - 0.7) || (!f.vole && abs(p.x - RIVE) < 0.8)) {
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
      if (!!f.vole !== !!h.vole) continue;
      const dx = q.x - p.x, dy = q.y - p.y, d = hypot(dx, dy) || 0.01, m = (f.r + h.r) * 0.85;
      if (d >= m) continue;
      const k = min(0.06, (m - d) / 2), wa = f.vite ? h.pv / (f.pv + h.pv) : 0, wb = h.vite ? f.pv / (f.pv + h.pv) : 0;
      (p.x -= (dx / d) * k * wa * 2), (p.y -= (dy / d) * k * wa * 2), (q.x += (dx / d) * k * wb * 2), (q.y += (dy / d) * k * wb * 2);
    }
    for (const p of this.pions) {
      (p.y = max(0.4, min(HAUT - 0.4, p.y))), (p.x = max(0.4, min(LARGE - 0.4, p.x)));
      // Nobody walks on the river.
      if (!FICHES[p.k].vole && abs(p.x - RIVE) < 0.6) { const y = PONTS.reduce((a, b) => (abs(b - p.y) < abs(a - p.y) ? b : a)); p.y = max(y - 0.55, min(y + 0.55, p.y)); }
    }
    for (const q of this.tours) {
      if (q.mort || q.gel > t || t < q.pret || (q.roi && this.ouvert(q) === false)) continue;
      let c: Pion | null = null, v = q.roi ? 5 : 4.4;
      for (const p of this.pions) if (p.camp !== q.camp && p.pv > 0) { const d = hypot(p.x - q.x, p.y - q.y); if (d < v) (v = d), (c = p); }
      if (c) (q.pret = t + 0.85), (q.coup = t), this.balles.push({ x: q.x, y: q.y, de: [q.x, q.y], vers: [c.x, c.y], t, d: max(0.12, v / 10), k: "tour", camp: q.camp, mal: 36, aire: 0, cible: c.id, ciel: true });
    }
    this.balles = this.balles.filter((b) => {
      const o = b.cible > 0 ? this.pions.find((p) => p.id === b.cible) : null, q = b.cible < 0 ? this.tours[-b.cible - 1] : null;
      if (o) b.vers = [o.x, o.y];
      const k = min(1, (t - b.t) / b.d);
      (b.x = b.de[0] + (b.vers[0] - b.de[0]) * k), (b.y = b.de[1] + (b.vers[1] - b.de[1]) * k);
      if (k < 1) return true;
      if (b.aire) { for (const p of this.pions) if (p.camp !== b.camp && hypot(p.x - b.x, p.y - b.y) < b.aire + FICHES[p.k].r * 0.5) this.blesse(p, b.mal); if (q) this.frappe(q, b.mal); }
      else if (o && o.pv > 0) this.blesse(o, b.mal);
      else if (q) this.frappe(q, b.mal);
      return false;
    });
    this.pions = this.pions.filter((p) => p.pv > 0), (this.zones = this.zones.filter((z) => t - z.de < 2.2));
    if (t >= this.duree && this.fini === null) {
      const n = ([0, 1] as const).map((c) => [this.couronnes(c), this.tours.filter((q) => q.camp === c).reduce((a, q) => a + q.pv, 0)]);
      this.fini = n[0][0] !== n[1][0] ? (n[0][0] > n[1][0] ? 0 : 1) : abs(n[0][1] - n[1][1]) < 40 ? -1 : n[0][1] > n[1][1] ? 0 : 1;
    }
  }
}
/** What somebody who has played before would do with this hand; null: wait. `soin`: 0 plays anything anywhere, 1 answers what comes. */
export function pense(b: Bataille, i: number, soin = 1): { c: number; x: number; y: number } | null {
  const j = b.joueurs[i], s = j.camp ? -1 : 1, X = (k: number) => (j.camp ? LARGE - k : k), peut = (k: Carte) => { const n = j.main.indexOf(k); return n >= 0 && j.mousse >= FICHES[k].prix ? n : -1; };
  const eux = b.pions.filter((p) => p.camp !== j.camp), nous = b.pions.filter((p) => p.camp === j.camp), pres = eux.filter((p) => (p.x - RIVE) * s < 1.5).sort((p, q) => abs(p.x - X(1)) - abs(q.x - X(1)));
  const prends = (l: Carte[], x: number, y: number) => { for (const k of l) { const c = peut(k); if (c >= 0) return { c, x, y }; } return null; };
  if (random() < soin && pres.length) {
    const p = pres[0], la = pres.filter((q) => hypot(q.x - p.x, q.y - p.y) < 2), ici = X(max(2.2, min(8, abs(p.x - X(0)) - 1.4)));
    if (la.length > 3) { const r = prends(["degats"], p.x, p.y) ?? prends(["souffleur", "mur"], ici, p.y); if (r) return r; }
    if (FICHES[p.k].vole) { const r = prends(["tireur", "souffleur", "nuee", "mur", "volant"], ici, p.y); if (r) return r; }
    if (p.k === "tank") { const r = prends(["essaim", "brute", "nuee", "mur", "tireur"], ici, p.y); if (r) return r; }
    if (nous.filter((q) => hypot(q.x - p.x, q.y - p.y) < 3.5).length < 2) { const r = prends(["brute", "essaim", "souffleur", "tireur", "mur", "volant", "nuee"], ici, p.y); if (r) return r; }
    if (la.length > 1 && j.mousse > 7) { const r = prends(["gel"], p.x, p.y); if (r) return r; }
  }
  const front = nous.filter((p) => (p.x - RIVE) * s > -2 && !FICHES[p.k].fixe);
  if (front.length > 3 && random() < 0.5) { const r = prends(["elan"], front[0].x, front[0].y); if (r) return r; }
  const tank = nous.find((p) => p.k === "tank");
  if (tank && j.mousse > 4) { const r = prends(["tireur", "souffleur", "volant", "nuee"], tank.x - s * 1.6, tank.y); if (r) return r; }
  if (j.mousse < 8.5 - random() * 2) return null;
  const y = PONTS[random() < 0.5 ? 0 : 1] + (random() - 0.5), l = j.main.map((k, c) => ({ k, c })).filter(({ k }) => FICHES[k].prix <= j.mousse && !FICHES[k].sort).sort(() => random() - 0.5)[0];
  if (!l) { const q = b.tours.find((o) => o.camp !== j.camp && !o.mort && !o.roi); return j.mousse > 9.5 && q ? prends(["degats", "gel"], q.x, q.y) : null; }
  return { c: l.c, x: FICHES[l.k].fixe ? X(5.5) : l.k === "tank" ? X(4.2) : X(5 + random() * 3), y };
}
export const deckAuHasard = (): Carte[] => { const l = [...CARTES].sort(() => random() - 0.5).slice(0, 8); return l.some((k) => FICHES[k].ciel && !FICHES[k].sort) && l.filter((k) => FICHES[k].sort).length < 3 ? l : deckAuHasard(); };
