// The big break: a hundred pupils in yellow raincoats, seven games, one piggy bank. The rules, and nothing else.
import { ELEVES } from "./recre-eleves.ts";
type Hasard = () => number;
const { max, min, abs, floor, hypot, exp, PI, sin, cos, atan2 } = Math, TAU = PI * 2, borne = (x: number, a = 0, b = 1) => max(a, min(b, x));
export type Moi = 0 | 1;
export type JeuR = "soleil" | "biscuit" | "corde" | "marelle" | "chaises" | "saut" | "billes";
/** The sun first, the marbles last: they are the only game where one of the two has to lose. */
export function programmeR(duree: number, h: Hasard = Math.random): JeuR[] {
  const n = duree <= 5 ? 1 : duree <= 10 ? 3 : duree <= 16 ? 4 : 5, l: JeuR[] = ["biscuit", "corde", "marelle", "chaises", "saut"]; for (let i = l.length - 1; i > 0; i--) { const k = floor(h() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return ["soleil", ...l.slice(0, n), "billes"];
}

// --- The register -----------------------------------------------------------------------------------------------------------
export const CENT = 100;
/** What is written down between two games, in case the wall goes out. */
export interface Cahier { noms: number[]; vif: boolean[]; moi: [number, number]; ete: [number[], number[]] }
/** Who is still there. The two of them are somebody, until that somebody dies: then they are the next one. */
export class Registre {
  /** For each number, who wears it: an index in the list of names. */
  readonly noms: number[];
  readonly vif: boolean[];
  moi: [number, number];
  /** Everybody they have been, in order. */
  readonly ete: [number[], number[]];
  private h: Hasard;
  constructor(h: Hasard = Math.random, c?: Cahier | null) { this.h = h; (this.vif = c?.vif ?? Array.from({ length: CENT }, () => true)), (this.ete = c?.ete ?? [[], []]); const l = ELEVES.map((_, i) => i); for (let i = l.length - 1; i > 0; i--) { const k = floor(h() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } this.noms = c?.noms ?? l.slice(0, CENT); const a = floor(h() * CENT); let b = floor(h() * (CENT - 1)); if (b >= a) b++; this.moi = c?.moi ?? [a, b]; }
  get cahier(): Cahier { const { noms, vif, moi, ete } = this; return { noms, vif, moi, ete }; }
  get reste() { return this.vif.filter(Boolean).length; }
  eleve(n: number) { const [nom, dit] = ELEVES[this.noms[n]]; return { n, no: n + 1, nom, dit }; }
  /** Anybody but them, still standing. */
  autres() { return this.vif.flatMap((v, i) => (v && !this.moi.includes(i) ? [i] : [])); }
  /** So many of the others do not come back from this one. Always a few left, or there would be nobody to replace them. */
  fauche(n: number): number[] { const l = this.autres(), out: number[] = []; for (n = min(n, l.length - 6); out.length < n; ) out.push(...l.splice(floor(this.h() * l.length), 1)); for (const x of out) this.vif[x] = false; return out; }
  /** One of the two is dead. Somebody else puts the raincoat on. */
  meurt(i: Moi): { mort: number; suivant: number } { const mort = this.moi[i], l = this.autres(); this.vif[mort] = false; this.ete[i].push(mort); const suivant = l.length ? l[floor(this.h() * l.length)] : mort; if (!l.length) this.vif[mort] = true; this.moi[i] = suivant; return { mort, suivant }; }
}
/** The piggy bank: it fills up as the others go. */
export const tirelire = (morts: number) => borne(3 + floor(morts / 10), 3, 12);
/** What each of the two writes: share, or keep everything (that is: leave it all to the other). */
export const partage = (pot: number, v: [boolean, boolean]): { marcel: number; eux: [number, number] } => v[0] && v[1] ? { marcel: pot, eux: [0, 0] } : v[0] || v[1] ? { marcel: 0, eux: v[0] ? [min(8, pot), 0] : [0, min(8, pot)] } : { marcel: 0, eux: [Math.ceil(min(8, pot) / 2) + 1, Math.ceil(min(8, pot) / 2) + 1] };

// --- One, two, three, sun -----------------------------------------------------------------------------------------------------
export interface Coureur { x: number; d: number; v: number; nerf: number; mort: number; la: boolean; bouge: number; no: number }
export type FaitS = { k: "chante" | "tourne" | "brule" | "arrive" | "dos"; i?: number; s?: number };
/** Seconds of singing: it never sings twice the same way. */
const CHANTS = [3.4, 2.6, 4.2, 1.7, 3, 2.2, 1.4, 3.8];
export class Soleil {
  t = 0; reste: number; phase: "dos" | "face" = "dos"; de = 0; fin = 0; tours = 0; fini = false;
  readonly l: Coureur[] = [];
  readonly faits: FaitS[] = [];
  /** How much each of the two moves, m/s², as their telephone says. */
  readonly force: [number, number] = [0, 0];
  private h: Hasard;
  constructor(autres: number[], moi: [number, number], h: Hasard = Math.random, s = 80) { this.h = h; this.reste = s; [...moi, ...autres].forEach((no, i) => this.l.push({ x: i < 2 ? (i ? 0.16 : -0.16) : -1 + 2 * h(), d: i < 2 ? 0 : 0.03 * h(), v: i < 2 ? 0 : 0.028 + 0.03 * h(), nerf: h(), mort: 0, la: false, bouge: 0, no })); this.chante(); }
  private chante() { const s = this.tours < 1 ? 3.6 : CHANTS[floor(this.h() * CHANTS.length)]; (this.phase = "dos"), (this.de = this.t), (this.fin = this.t + s), this.tours++, this.faits.push({ k: "chante", s }); }
  /** What it does not forgive: less and less. */
  get seuil() { return max(1.3, 2.6 - 0.18 * this.tours); }
  /** The time it leaves them to stop, once it has turned. */
  get grace() { return max(0.55, 0.85 - 0.05 * this.tours); }
  pas(dt: number) {
    if (this.fini) return; this.t += dt; this.reste -= dt; const { h } = this, dos = this.phase === "dos";
    this.l.forEach((c, i) => {
      if (c.mort || c.la) return;
      if (i < 2) { const f = this.force[i as Moi], v = dos ? borne((f - 2.2) / 11) * 0.062 : 0; c.v += (v - c.v) * min(1, dt * 7); c.bouge = f; if (dos) c.d += c.v * dt; else if (this.t - this.de > this.grace && f > this.seuil) return void this.brule(i); }
      else if (dos) { const reste = this.fin - this.t, prudent = 0.25 + 0.7 * (1 - c.nerf); c.bouge = reste > prudent * 0.6 ? 1 : 0; c.d += c.v * c.bouge * dt * (0.8 + 0.4 * sin(this.t * 3 + c.x * 9)); }
      if (c.d >= 1) (c.d = 1), (c.la = true), this.faits.push({ k: "arrive", i });
    });
    if (this.t >= this.fin) { if (dos) { (this.phase = "face"), (this.de = this.t), (this.fin = this.t + 1.7 + 1.9 * h()), this.faits.push({ k: "tourne" }); this.l.forEach((c, i) => { if (i > 1 && !c.mort && !c.la && h() < 0.02 + 0.075 * c.nerf) c.bouge = 2 + h(); }); } else this.chante(), this.faits.push({ k: "dos" }); }
    // The others burn one after the other, and it takes its time.
    if (!dos && this.t - this.de > this.grace) this.l.forEach((c, i) => { if (i > 1 && c.bouge > 1 && this.t - this.de > (c.bouge - 1.6) * 1.1) this.brule(i); });
    if (this.reste <= 0) { this.l.forEach((c, i) => !c.la && !c.mort && this.brule(i)); this.fini = true; } else if (this.l[0].la && this.l[1].la) this.fini = true;
  }
  private brule(i: number) { const c = this.l[i]; (c.mort = this.t), (c.bouge = 0), this.faits.push({ k: "brule", i }); }
  /** Somebody else takes the place of the one who burnt, once it has turned its back: a little further away. */
  releve(i: Moi, no: number) { const c = this.l[i]; Object.assign(c, { mort: 0, la: false, d: max(0, c.d - 0.12), v: 0, bouge: 0, no }); }
}

// --- The biscuit --------------------------------------------------------------------------------------------------------------
export type FormeR = "rond" | "botte" | "flamant" | "corse";
export const FORMES_R: { id: FormeR; nom: string }[] = [{ id: "rond", nom: "Le rond" }, { id: "botte", nom: "La botte" }, { id: "flamant", nom: "Le flamant" }, { id: "corse", nom: "La Corse" }];
const PLANS: Record<Exclude<FormeR, "rond">, number[]> = {
  botte: [-34, -78, 16, -80, 18, -10, 24, 16, 58, 28, 74, 46, 72, 70, -36, 72, -40, 30, -34, -20],
  flamant: [-8, 84, -4, 40, -34, 36, -58, 14, -70, -8, -44, -6, -22, -20, 4, -18, 14, -34, 0, -52, 4, -76, 28, -86, 50, -72, 66, -52, 58, -46, 44, -58, 30, -62, 24, -50, 40, -28, 40, 0, 26, 26, 8, 38, 4, 84],
  corse: [22, -92, 32, -90, 34, -60, 42, -44, 44, 0, 36, 36, 28, 48, 32, 60, 16, 86, 4, 74, -8, 66, -4, 54, -24, 46, -14, 34, -34, 22, -24, 10, -42, 0, -28, -12, -42, -26, -26, -34, -34, -48, -12, -56, 4, -58, 16, -68],
};
/** The line to cut, as points at the same distance from each other. The biscuit is a disc of radius 100. */
export function contour(f: FormeR, ecart = 3): [number, number][] {
  const p: [number, number][] = []; if (f === "rond") for (let i = 0; i < 64; i++) p.push([62 * cos((i / 64) * TAU - PI / 2), 62 * sin((i / 64) * TAU - PI / 2)]); else for (let i = 0; i < PLANS[f].length; i += 2) p.push([PLANS[f][i] * 0.86, PLANS[f][i + 1] * 0.86]);
  const out: [number, number][] = []; let garde = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = hypot(b[0] - a[0], b[1] - a[1]); let d = garde; for (; d < l; d += ecart) out.push([a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l]); garde = d - l; } return out;
}
/** A needle, a biscuit, a hand that shakes. */
export class Biscuit {
  readonly points: [number, number][]; readonly coupe: boolean[]; f: FormeR;
  /** From 0 to 1: at 1 it breaks. */
  peine = 0; felures: { x: number; y: number; a: number }[] = []; casse = false; fini = false;
  private der: [number, number] | null = null; private cran = 0;
  constructor(f: FormeR) { (this.f = f), (this.points = contour(f)), (this.coupe = this.points.map(() => false)); }
  get part() { return this.coupe.filter(Boolean).length / this.coupe.length; }
  static LARGE = 7; static VITE = 36; private v = 0;
  /** The needle at a place, for a while. Tells what it costs. */
  pique(x: number, y: number, dt: number): "coupe" | "force" | "rien" {
    if (this.casse || this.fini || dt <= 0) return "rien"; if (this.der) this.v += (hypot(x - this.der[0], y - this.der[1]) / dt - this.v) * min(1, dt * 9); const { v } = this; this.der = [x, y]; let d = 1e9, neuf = false;
    this.points.forEach((p, i) => { const e = hypot(p[0] - x, p[1] - y); d = min(d, e); if (e < Biscuit.LARGE * 0.8 && v < Biscuit.VITE * 1.6 && !this.coupe[i]) (this.coupe[i] = true), (neuf = true); });
    const loin = hypot(x, y) > 100 ? 0 : max(0, d - Biscuit.LARGE) / 9, trop = max(0, v - Biscuit.VITE) / 40, mal = min(3, loin * 1.5 + trop) * dt; this.peine = borne(this.peine + mal * 0.62 - (mal ? 0 : dt * 0.02));
    if (floor(this.peine * 4) > this.cran) (this.cran = floor(this.peine * 4)), this.felures.push({ x, y, a: atan2(y, x) }); if (this.peine >= 1) this.casse = true; if (this.part > 0.985) this.fini = true; return mal > 0.0005 ? "force" : neuf ? "coupe" : "rien";
  }
  leve() { (this.der = null), (this.v = 0); }
}

// --- The rope -----------------------------------------------------------------------------------------------------------------
/** The two of them at one end, the staff room at the other, and a hole in the middle. */
export class Corde {
  t = 0; x = 0; fini = false; gagne = false; phase: "hisse" | "tenez" = "hisse"; de = 0; fin = 11; temps: number; coup = 0; n = 0;
  readonly tient: [boolean, boolean] = [false, false]; readonly der: [number, number] = [-9, -9]; private fait: [number, number] = [-1, -1];
  readonly faits: { k: "coup" | "tire" | "rate" | "ensemble" | "tenez" | "hisse"; i?: Moi; q?: number }[] = []; private h: Hasard;
  private fort: number;
  constructor(h: Hasard = Math.random, fort = 1) { (this.h = h), (this.fort = fort), (this.temps = 1.35); this.coup = 1.6; }
  /** Pulled, now. As close to the shout as possible, and both together. */
  tire(i: Moi) {
    if (this.fini || this.phase !== "hisse") { if (this.phase === "tenez" && !this.fini) this.x -= 0.02; return; } const a = this.t - (this.coup - this.temps), b = this.coup - this.t, e = min(a, b), n = a < b ? this.n - 1 : this.n; if (this.fait[i] === n) return; this.fait[i] = n; const q = exp(-((e / 0.2) ** 2)); (this.der[i] = this.t);
    if (q < 0.2) return void this.faits.push({ k: "rate", i }); this.x += 0.056 * q; this.faits.push({ k: "tire", i, q }); if (this.fait[0] === n && this.fait[1] === n && abs(this.der[0] - this.der[1]) < 0.17) (this.x += 0.055), this.faits.push({ k: "ensemble" });
  }
  pas(dt: number) {
    if (this.fini) return; this.t += dt; const { fort } = this;
    if (this.phase === "hisse") { this.x -= dt * (0.05 + 0.001 * this.t) * fort; if (this.t >= this.coup) (this.coup += this.temps), (this.n++), (this.temps = max(0.82, this.temps * 0.985)), this.faits.push({ k: "coup" }); }
    // They pull back all together: hold on, and do not move.
    else { const n = +this.tient[0] + +this.tient[1]; this.x -= dt * (n === 2 ? 0.006 : n ? 0.1 : 0.24) * fort; }
    if (this.t >= this.fin) { if (this.phase === "hisse") (this.phase = "tenez"), (this.fin = this.t + 2.6 + 1.4 * this.h()), this.faits.push({ k: "tenez" }); else (this.phase = "hisse"), (this.fin = this.t + 7 + 4 * this.h()), (this.coup = this.t + this.temps), this.faits.push({ k: "hisse" }); this.de = this.t; }
    this.x = max(-1, this.x); if (this.x <= -1) this.fini = true; if (this.x >= 1) this.fini = this.gagne = true;
  }
}

// --- Hopscotch ----------------------------------------------------------------------------------------------------------------
export const RANGS = 10;
/** Two panes in each row: one holds. Four rows one of them has seen, four the other, and two nobody has. */
export class Marelle {
  readonly bon: Moi[]; /** Who has seen which row; 2: nobody. */ readonly vu: (Moi | 2)[]; readonly casse: [boolean, boolean][]; rang = 0; apres = 2; reste = 85; fini = false;
  readonly ici: [Moi, Moi] = [0, 1];
  constructor(h: Hasard = Math.random) { this.bon = Array.from({ length: RANGS }, () => (h() < 0.5 ? 0 : 1)); const l: (Moi | 2)[] = [0, 0, 0, 0, 1, 1, 1, 1, 2, 2]; do for (let i = l.length - 1; i > 0; i--) { const k = floor(h() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } while (l[0] === 2); this.vu = l; this.casse = this.bon.map(() => [false, false]); }
  /** Whose turn it is to go first. */
  get premier(): Moi { return (this.rang % 2) as Moi; }
  /** Somebody jumps. True: it held. */
  saute(c: Moi): boolean { const ok = this.bon[this.rang] === c; if (ok) { this.ici[0] = this.ici[1] = c; if (++this.rang >= RANGS) this.fini = true; } else this.casse[this.rang][c] = true; return ok; }
  /** « After you. » Somebody else goes first, at random, and we know. */
  envoie(h: Hasard = Math.random): { c: Moi; ok: boolean } | null { if (this.apres <= 0 || this.fini) return null; this.apres--; const c: Moi = h() < 0.5 ? 0 : 1, ok = this.bon[this.rang] === c; if (!ok) this.casse[this.rang][c] = true; return { c, ok }; }
}

// --- Musical chairs -----------------------------------------------------------------------------------------------------------
export const TOURS_C = [{ gens: 12, chaises: 9 }, { gens: 9, chaises: 6 }, { gens: 6, chaises: 4 }, { gens: 4, chaises: 2 }];
/** One stop of the music: `n` people going round, `c` chairs, and who sits where. */
export class Chaises {
  t = 0; /** When it stops, for good. */ stop: number; /** When it only pretends. */ feinte: number; assis: (number | null)[]; fini = false; readonly gens: number; a = 0; readonly faux: [number, number] = [-9, -9]; private vers: { q: number; c: number; quand: number }[] = []; private bots: number[]; readonly faits: { k: "stop" | "assis" | "feinte" | "faux" | "pris"; q?: number; c?: number }[] = []; readonly vit: [boolean, boolean];
  constructor(tour: number, h: Hasard = Math.random, vit: [boolean, boolean] = [true, true]) { const { gens, chaises } = TOURS_C[tour]; (this.gens = gens), (this.vit = vit); this.stop = 4 + 6 * h(); this.feinte = h() < 0.55 && this.stop > 5.4 ? 2.2 + (this.stop - 4) * h() : -1; this.assis = Array.from({ length: chaises }, () => null); this.bots = Array.from({ length: gens }, () => 0.9 + 0.8 * h() - 0.05 * tour); }
  static gens = (tour: number): number | undefined => TOURS_C[tour]?.gens;
  get joue() { return this.t < this.stop; }
  /** Where somebody is on the ring, in turns. */
  ou(q: number) { return (((q / this.gens + this.a) % 1) + 1) % 1; }
  loin(q: number, c: number) { const d = abs(this.ou(q) - (c + 0.5) / this.assis.length); return min(d, 1 - d) * 2; }
  /** A finger on a chair. */
  va(i: Moi, c: number) { if (this.fini || !this.vit[i] || this.assis.includes(i) || !(c in this.assis)) return; if (this.joue) { if (this.t - this.faux[i] > 0.6) (this.faux[i] = this.t), this.faits.push({ k: "faux", q: i }); return; } if (this.assis[c] !== null) return void this.faits.push({ k: "pris", q: i, c }); if (this.vers.some((v) => v.q === i && v.c === c)) return; const retard = this.t - this.faux[i] < 1.4 ? 0.7 : 0; this.vers = this.vers.filter((v) => v.q !== i); this.vers.push({ q: i, c, quand: this.t + 0.16 + 0.42 * this.loin(i, c) + retard }); }
  pas(dt: number) {
    if (this.fini) return; const avant = this.t; this.t += dt; if (this.joue) this.a += dt * 0.11; const passe = (x: number) => avant < x && this.t >= x; if (this.feinte > 0 && passe(this.feinte)) this.faits.push({ k: "feinte" }); if (passe(this.stop)) this.faits.push({ k: "stop" });
    if (this.joue) return; const s = this.t - this.stop; for (let q = 2; q < this.gens; q++) if (s >= this.bots[q] && !this.assis.includes(q)) { const l = this.assis.flatMap((x, c) => (x === null ? [c] : [])); if (!l.length) break; this.pose(q, l.reduce((m, c) => (this.loin(q, c) < this.loin(q, m) ? c : m), l[0])); this.bots[q] = 99; }
    for (const v of [...this.vers].sort((x, y) => x.quand - y.quand)) if (this.t >= v.quand) { this.vers = this.vers.filter((x) => x !== v); if (this.assis[v.c] === null) this.pose(v.q, v.c); else this.faits.push({ k: "pris", q: v.q, c: v.c }); }
    if (this.assis.every((x) => x !== null) || s > 9) this.fini = true;
  }
  private pose(q: number, c: number) { (this.assis[c] = q), this.faits.push({ k: "assis", q, c }); }
  /** Left standing. */
  debout(): number[] { return Array.from({ length: this.gens }, (_, q) => q).filter((q) => !this.assis.includes(q) && (q > 1 || this.vit[q as Moi])); }
}

// --- The skipping rope --------------------------------------------------------------------------------------------------------
/** It goes round; each time it passes underneath, both have to be in the air. */
export class Saut {
  t = 0; /** Turns done, and how far in this one: it touches the ground at every whole number. */ a = 0.35; v = 0.42; n = 0; fini = false; readonly but: number; readonly saut: [number, number] = [-9, -9]; readonly tombe: [number, number] = [-9, -9]; readonly faits: { k: "passe" | "saute" | "prend" | "vite" | "ensemble"; i?: Moi }[] = []; private h: Hasard; private cap = 0.42; ens = 0;
  constructor(h: Hasard = Math.random, but = 22) { (this.h = h), (this.but = but); }
  static AIR = 0.46;
  saute(i: Moi) { if (this.fini || this.t - this.saut[i] < Saut.AIR + 0.08 || this.t - this.tombe[i] < 2) return; (this.saut[i] = this.t), this.faits.push({ k: "saute", i }); }
  enLair(i: Moi) { const u = this.t - this.saut[i]; return u >= 0 && u < Saut.AIR; }
  /** How long before it passes. */
  get dans() { return (Math.ceil(this.a) - this.a) / this.v; }
  pas(dt: number) {
    if (this.fini) return; this.t += dt; this.v += (this.cap - this.v) * min(1, dt * 2.5); const n0 = floor(this.a); this.a += this.v * dt; if (floor(this.a) === n0) return; this.n++; this.faits.push({ k: "passe" }); const la = [0, 1].map((i) => this.t - this.tombe[i] < 2 || this.enLair(i as Moi)); la.forEach((x, i) => { if (!x) (this.tombe[i] = this.t), this.faits.push({ k: "prend", i: i as Moi }); }); if (abs(this.saut[0] - this.saut[1]) < 0.12 && la[0] && la[1] && this.enLair(0)) this.ens++, this.faits.push({ k: "ensemble" });
    // Faster, then slower, which is worse.
    if (this.n % 4 === 0) (this.cap = min(1.02, 0.44 + 0.03 * this.n) * (this.n > 7 && this.h() < 0.35 ? 0.66 : 1)), this.faits.push({ k: "vite" }); if (this.n >= this.but) this.fini = true;
  }
}

// --- The marbles --------------------------------------------------------------------------------------------------------------
export const BILLES = 10;
/** A closed fist, odd or even; and while it opens, one marble can always fall in a sleeve. */
export class Billes {
  readonly a: [number, number] = [BILLES, BILLES]; tour = 0; cache = 0; mise: 0 | 1 | null = null; triche = false; crie = false; fini = false; static TOURS = 9;
  qui: Moi;
  constructor(qui: Moi = 0) { this.qui = qui; }
  get autre(): Moi { return this.qui ? 0 : 1; }
  ferme(n: number) { if (!this.cache) this.cache = borne(Math.round(n), 1, min(6, this.a[this.qui])); }
  /** 0: even, 1: odd. */
  parie(p: 0 | 1) { if (this.cache && this.mise === null) this.mise = p; }
  /** Up the sleeve, one of them. Only with something left in the hand. */
  glisse() { if (this.mise !== null && !this.triche && this.cache > 1) this.triche = true; }
  /** « Cheat! » */
  denonce() { if (this.mise !== null) this.crie = true; }
  ouvre(): { n: number; juste: boolean; pris: "triche" | "faux" | null; passe: number; vers: Moi } {
    const n = this.cache - (this.triche ? 1 : 0), juste = n % 2 === this.mise, { qui, autre } = this; let vers: Moi = juste ? autre : qui, passe = n, pris: "triche" | "faux" | null = null; if (this.crie && this.triche) (pris = "triche"), (vers = autre), (passe = 4); else if (this.crie) (pris = "faux"), (vers = qui), (passe = max(3, juste ? 3 : n + 1));
    const de: Moi = vers ? 0 : 1; passe = min(passe, this.a[de]); this.a[de] -= passe; this.a[vers] += passe; this.tour++; if (this.a[0] <= 0 || this.a[1] <= 0 || this.tour >= Billes.TOURS) this.fini = true; (this.cache = 0), (this.mise = null), (this.triche = this.crie = false), (this.qui = autre); return { n, juste, pris, passe, vers };
  }
  /** Nobody when they have the same. */
  get perdant(): Moi | null { return this.a[0] === this.a[1] ? null : this.a[0] < this.a[1] ? 0 : 1; }
}
