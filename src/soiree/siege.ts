// « Touche pas au buffet »: what walks, what waits for it, and what it costs. Nothing here is drawn.
import { atan2, clamp, cos, hypot, max, min, pick, random, sin } from "./pinceau";

export const LARGE = 1000, HAUT = 620;
/** From the reeds to the tablecloth: long lines, round corners. */
const COINS: [number, number][] = [[1040, 90], [140, 90], [140, 300], [860, 300], [860, 515], [215, 515]], R = 62;
export const CHEMIN: [number, number][] = (() => {
  const out: [number, number][] = [COINS[0]];
  for (let i = 1; i < COINS.length - 1; i++) {
    const [ax, ay] = COINS[i - 1], [x, y] = COINS[i], [bx, by] = COINS[i + 1], da = hypot(ax - x, ay - y), db = hypot(bx - x, by - y), p = [x + ((ax - x) / da) * R, y + ((ay - y) / da) * R], q = [x + ((bx - x) / db) * R, y + ((by - y) / db) * R];
    for (let k = 0; k <= 8; k++) {
      const u = k / 8, a = (1 - u) ** 2, b = 2 * u * (1 - u), c = u * u;
      out.push([a * p[0] + b * x + c * q[0], a * p[1] + b * y + c * q[1]]);
    }
  }
  return [...out, COINS[COINS.length - 1]];
})();
const PAS = CHEMIN.reduce<number[]>((l, [x, y], i) => [...l, i ? l[i - 1] + hypot(x - CHEMIN[i - 1][0], y - CHEMIN[i - 1][1]) : 0], []);
export const LONGUEUR = PAS[PAS.length - 1];
/** Where one is after `d`, and which way one looks. */
export function ou(d: number): { x: number; y: number; a: number } {
  let i = 1;
  while (i < PAS.length - 1 && PAS[i] < d) i++;
  const [ax, ay] = CHEMIN[i - 1], [bx, by] = CHEMIN[i], u = clamp((d - PAS[i - 1]) / (PAS[i] - PAS[i - 1]), -1, 1);
  return { x: ax + (bx - ax) * u, y: ay + (by - ay) * u, a: atan2(by - ay, bx - ax) };
}
/** Ten places, each with a letter: one must be able to say « en C ! ». */
export const PLACES: [number, number][] = [[265, 195], [432, 195], [599, 195], [766, 195], [928, 195], [265, 407], [432, 407], [599, 407], [766, 407], [52, 300]];
export const LETTRES = "ABCDEFGHIJ";

export type Piege = "tapette" | "ventilo" | "cacahuete" | "coussin";
interface Modele {
  camp: 0 | 1;
  nom: string;
  dit: string;
  prix: number;
  portee: number;
  /** Seconds between two. */
  cadence: number;
  degats: number;
}
export const PIEGES: Record<Piege, Modele> = {
  tapette: { camp: 0, nom: "Tapette", dit: "Écrase, de près", prix: 40, portee: 150, cadence: 1.05, degats: 3.1 },
  ventilo: { camp: 0, nom: "Ventilo", dit: "Ralentit, nuages ×2", prix: 45, portee: 175, cadence: 0, degats: 0 },
  cacahuete: { camp: 1, nom: "Cacahuètes", dit: "Tire de loin", prix: 40, portee: 245, cadence: 0.62, degats: 1 },
  coussin: { camp: 1, nom: "Coussin", dit: "Nuage toxique", prix: 55, portee: 158, cadence: 3.3, degats: 1.15 },
};
export const SUPERS = ["Coup de torchon", "Prout géant"] as const;
export const NIVEAUX = 3, ATTENTE = 26, ASSIETTES = 8;
/** What a level multiplies, and what it costs. */
const FORCE = [1, 1.75, 2.9], LOIN = [1, 1.08, 1.18];
export const prixDe = (k: Piege, niveau: number) => Math.round((PIEGES[k].prix * [1, 1.15, 1.9][niveau]) / 5) * 5;

export type Bete = "fourmi" | "limace" | "moustique" | "escargot" | "raton" | "boss";
export const BETES: Record<Bete, { pv: number; vite: number; gain: number; mange: number; r: number }> = {
  fourmi: { pv: 9, vite: 74, gain: 5, mange: 1, r: 17 },
  moustique: { pv: 11, vite: 108, gain: 6, mange: 1, r: 17 },
  limace: { pv: 44, vite: 40, gain: 10, mange: 1, r: 24 },
  escargot: { pv: 44, vite: 36, gain: 13, mange: 1, r: 25 },
  raton: { pv: 180, vite: 50, gain: 30, mange: 2, r: 36 },
  boss: { pv: 220, vite: 52, gain: 0, mange: 4, r: 58 },
};
/** Who comes, how many, seconds between two, and how long after the wave began. */
type Lot = [Bete, number, number, number];
export const VAGUES: Lot[][] = [
  [["fourmi", 8, 1.05, 0]],
  [["fourmi", 7, 0.95, 0], ["moustique", 5, 1, 4]],
  [["limace", 5, 2.2, 0], ["fourmi", 9, 0.7, 3]],
  [["escargot", 5, 1.9, 0], ["moustique", 8, 0.75, 2.5], ["raton", 1, 1, 8]],
  [["fourmi", 9, 0.6, 0], ["boss", 1, 1, 4], ["raton", 2, 5, 8], ["escargot", 4, 1.8, 9], ["moustique", 6, 0.8, 16]],
];
export interface Marcheur {
  k: Bete;
  /** How far along. */
  d: number;
  pv: number;
  plein: number;
  /** Not all in a line. */
  cote: number;
  ne: number;
  /** Slower until, stopped until, poisoned until. */
  lent: number;
  fige: number;
  gaz: number;
  mal: number;
  /** When he next stops to express himself. */
  pete: number;
}
export interface Poste {
  k: Piege;
  niveau: number;
  /** Last time it worked, where it was looking, and until when it is stunned. */
  tir: number;
  vise: number;
  assomme: number;
  pose: number;
}
export type Fait = { k: "tape" | "crache" | "nuage" | "mort" | "mange" | "pet" | "vague" | "super"; x: number; y: number; bete?: Bete; n?: number };
export class Siege {
  temps = 0;
  sous = 115;
  assiettes = ASSIETTES;
  /** 0 while one prepares. */
  vague = 0;
  /** When the next one comes. */
  suivante: number;
  readonly postes: (Poste | null)[] = PLACES.map(() => null);
  marcheurs: Marcheur[] = [];
  noix: { x: number; y: number; vx: number; vy: number; cible: Marcheur; degats: number }[] = [];
  nuages: { x: number; y: number; r: number; de: number; degats: number }[] = [];
  /** What happened since the last picture: for the ears, and for the eyes. */
  faits: Fait[] = [];
  readonly recharge: [number, number] = [ATTENTE * 0.5, ATTENTE * 0.5];
  private file: { at: number; k: Bete }[] = [];
  private dernier = [-9, -9];
  private doux: number;
  /** `doux`: 1, or less after midnight. */
  constructor(doux = 1, avant = 15) {
    this.doux = doux;
    this.suivante = avant;
  }
  get fini(): boolean | null {
    if (this.assiettes <= 0) return false;
    return this.vague === VAGUES.length && !this.file.length && !this.marcheurs.length ? true : null;
  }
  pose(camp: number, place: number, k: Piege): boolean {
    const m = PIEGES[k];
    if (!m || m.camp !== camp || this.postes[place] !== null || this.sous < m.prix) return false;
    this.sous -= m.prix;
    this.postes[place] = { k, niveau: 0, tir: this.temps, vise: 0, assomme: 0, pose: this.temps };
    return true;
  }
  /** Anyone may improve anything. */
  monte(place: number): boolean {
    const p = this.postes[place];
    if (!p || p.niveau >= NIVEAUX - 1 || this.sous < prixDe(p.k, p.niveau + 1)) return false;
    this.sous -= prixDe(p.k, ++p.niveau);
    p.pose = this.temps;
    return true;
  }
  /** Alone it helps; both at once, it is twice as much. Returns that, or 0. */
  super(camp: 0 | 1): number {
    if (this.temps < this.recharge[camp] || !this.vague) return 0;
    this.recharge[camp] = this.temps + ATTENTE;
    this.dernier[camp] = this.temps;
    const n = this.temps - this.dernier[camp ? 0 : 1] < 1.6 ? 2 : 1;
    for (const b of this.marcheurs) {
      const gros = b.k === "boss" ? 0.35 : 1;
      if (camp) this.blesse(b, 4.5 * n), (b.fige = max(b.fige, this.temps + 1.7 * n * gros));
      else this.blesse(b, 2.5 * n), (b.d = max(0, b.d - 210 * n * gros));
    }
    this.faits.push({ k: "super", x: LARGE / 2, y: HAUT / 2, n });
    return n;
  }
  portee = (p: Poste) => PIEGES[p.k].portee * LOIN[p.niveau];
  /** A cushion near a fan: its cloud goes twice as wide. */
  souffle(place: number) {
    const [x, y] = PLACES[place];
    return this.postes.some((q, i) => q?.k === "ventilo" && q.assomme < this.temps && hypot(PLACES[i][0] - x, PLACES[i][1] - y) < 235);
  }
  private blesse(b: Marcheur, n: number) {
    if (b.pv <= 0) return;
    b.pv -= n;
    b.mal = this.temps;
    if (b.pv > 0) return;
    const { x, y } = ou(b.d);
    this.sous += BETES[b.k].gain;
    this.faits.push({ k: "mort", x, y, bete: b.k, n: BETES[b.k].gain });
  }
  step(dt: number) {
    const T = (this.temps += dt), { marcheurs } = this;
    if (this.fini !== null) return;
    // --- They come -----------------------------------------------------------------------------
    // Nobody left: the next ones do not wait.
    if (this.vague && !this.file.length && !marcheurs.length) this.suivante = min(this.suivante, T + 3);
    if (this.vague < VAGUES.length && T >= this.suivante) {
      for (const [k, n, pas, apres] of VAGUES[this.vague]) for (let i = 0; i < n; i++) this.file.push({ at: T + apres + i * pas, k });
      this.vague++;
      this.sous += this.vague > 1 ? 20 : 0;
      this.suivante = T + 18;
      this.faits.push({ k: "vague", x: 0, y: 0, n: this.vague });
    }
    this.file = this.file.filter((f) => {
      if (f.at > T) return true;
      const pv = BETES[f.k].pv * this.doux;
      marcheurs.push({ k: f.k, d: 0, pv, plein: pv, cote: f.k === "boss" ? 0 : (random() - 0.5) * 34, ne: T, lent: 0, fige: 0, gaz: 0, mal: -9, pete: T + 7 });
      return false;
    });
    // --- What waits ----------------------------------------------------------------------------
    this.postes.forEach((p, i) => {
      if (!p || p.assomme > T) return;
      const m = PIEGES[p.k], [x, y] = PLACES[i], loin = this.portee(p), la = marcheurs.filter((b) => b.pv > 0 && b.d > 5 && ((q) => hypot(q.x - x, q.y - y) < loin)(ou(b.d)));
      if (p.k === "ventilo") return void la.forEach((b) => (b.lent = max(b.lent, T + 0.3 + p.niveau * 0.25)));
      if (T - p.tir < m.cadence || !la.length) return;
      const b = la.reduce((a, c) => (c.d > a.d ? c : a)), q = ou(b.d), force = m.degats * FORCE[p.niveau];
      p.tir = T;
      p.vise = atan2(q.y - y, q.x - x);
      if (p.k === "tapette") {
        // One does not swat a single ant.
        for (const c of la) if (((s) => hypot(s.x - q.x, s.y - q.y) < 48)(ou(c.d))) this.blesse(c, force * (c.k === "moustique" ? 1.7 : 1) * (c.lent > T ? 1.35 : 1));
        this.faits.push({ k: "tape", x: q.x, y: q.y });
      } else if (p.k === "cacahuete") {
        this.noix.push({ x, y: y - 26, vx: cos(p.vise), vy: sin(p.vise), cible: b, degats: force });
        this.faits.push({ k: "crache", x, y });
      } else {
        this.nuages.push({ x, y, r: loin * (this.souffle(i) ? 1.4 : 1), de: T, degats: force });
        this.faits.push({ k: "nuage", x, y });
      }
    });
    this.noix = this.noix.filter((n) => {
      const q = ou(n.cible.d), dx = q.x - n.x, dy = q.y - n.y, l = hypot(dx, dy), v = 620 * dt;
      if (n.cible.pv <= 0) return false;
      if (l <= v + 8) {
        // A shell is a shell.
        this.blesse(n.cible, n.degats * (n.cible.k === "escargot" ? 0.4 : 1));
        return false;
      }
      [n.vx, n.vy] = [dx / l, dy / l];
      n.x += n.vx * v;
      n.y += n.vy * v;
      return true;
    });
    this.nuages = this.nuages.filter((n) => T - n.de < 2.6);
    for (const n of this.nuages) for (const b of marcheurs) {
      if (b.k === "moustique" && T - n.de > 1.3) continue;
      const q = ou(b.d);
      if (hypot(q.x - n.x, q.y - n.y) < n.r * min(1, (T - n.de) * 2.4 + 0.2)) (b.gaz = T + 0.2), this.blesse(b, n.degats * dt * 1.5);
    }
    // --- They walk -----------------------------------------------------------------------------
    for (const b of marcheurs) {
      const m = BETES[b.k];
      if (b.k === "boss" && T > b.pete && b.fige < T) {
        // He, too, has something to say; those who hear it need a moment.
        b.pete = T + 8;
        b.fige = T + 1.5;
        const q = ou(b.d);
        this.postes.forEach((p, i) => p && hypot(PLACES[i][0] - q.x, PLACES[i][1] - q.y) < 215 && (p.assomme = T + 2.6));
        this.faits.push({ k: "pet", x: q.x, y: q.y });
      }
      if (b.fige > T) continue;
      b.d += m.vite * dt * (b.lent > T ? (b.k === "moustique" ? 0.42 : b.k === "boss" ? 0.72 : 0.55) : 1);
      if (b.d < LONGUEUR || b.pv <= 0) continue;
      b.pv = 0;
      this.assiettes = max(0, this.assiettes - m.mange);
      this.faits.push({ k: "mange", x: ou(b.d).x, y: ou(b.d).y, bete: b.k, n: m.mange });
    }
    this.marcheurs = marcheurs.filter((b) => b.pv > 0);
  }
}
/** Two people who listen to each other, more or less: for the tests. `soin`: 0 anything, 1 with care; `pas`: seconds between two ideas. */
export function robot(s: Siege, camp: 0 | 1, soin: number, etat: { quand: number }, pas = 2.2) {
  if (s.temps < etat.quand) return;
  etat.quand = s.temps + pas * (0.6 + random() * 0.8);
  if (s.marcheurs.length > 5 || s.marcheurs.some((b) => b.d > LONGUEUR * 0.72)) if (random() < 0.2 + 0.6 * soin && s.super(camp)) return;
  const libres = PLACES.map((_, i) => i).filter((i) => !s.postes[i]), mien = (Object.keys(PIEGES) as Piege[]).filter((k) => PIEGES[k].camp === camp), plein = s.postes.filter(Boolean).length, haut = s.postes.flatMap((p, i) => (p && p.niveau < NIVEAUX - 1 && s.sous >= prixDe(p.k, p.niveau + 1) ? [i] : []));
  if (haut.length && (plein > 4 || !libres.length) && random() < 0.35 + 0.4 * soin) return void s.monte(pick(haut));
  if (!libres.length) return;
  const milieu = libres.filter((i) => [1, 2, 6, 7].includes(i)), forts = mien.filter((k) => k !== "ventilo" || plein > 2);
  s.pose(camp, random() < soin && milieu.length ? pick(milieu) : pick(libres), pick(random() < soin ? forts : mien));
}
