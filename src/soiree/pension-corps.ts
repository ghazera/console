// How the guests move: twelve drawings a second, like on that console, and none of them walks the way one should.
import { PI, TAU, abs, clamp, cos, floor, lerp, max, sin, smooth } from "./pinceau";
import { Corps, type Pose } from "./vice-corps";
import type { Os } from "./vice3d";
import type { Nom } from "./pension3d";

export type Qui = Extract<Nom, "groom" | "chef" | "dame" | "petit" | "baigneuse" | "veuf" | "mannequin" | "mariee" | "concierge" | "voyageur">;
export type Geste = "debout" | "marche" | "pousse" | "assise" | "seleve" | "perche" | "rampe" | "ecoute" | "attaque" | "fige" | "salue" | "yeux" | "nage" | "porte" | "mort" | "invite" | "couche";
export interface Jeu { t: number; dt: number; v: number; g: Geste; /** 0..1 in what it is doing, or which pose. */ u?: number; n?: number; regard?: readonly [number, number] }
const bruit = (t: number, g: number) => sin(t * 1.3 + g * 7.1) * 0.5 + sin(t * 2.9 + g * 3.3) * 0.3 + sin(t * 7.1 + g) * 0.2, hache = (n: number) => { const x = sin(n * 127.1) * 43758.5453; return x - floor(x); };
const PAS: Record<Qui, { pas: number; haut: number; saccade: number }> = { groom: { pas: 0.78, haut: 0.2, saccade: 12 }, chef: { pas: 0.9, haut: 0.15, saccade: 9 }, dame: { pas: 0.6, haut: 0.05, saccade: 10 }, petit: { pas: 0.5, haut: 0.1, saccade: 14 }, baigneuse: { pas: 0.7, haut: 0.05, saccade: 10 }, veuf: { pas: 0.62, haut: 0.03, saccade: 8 }, mannequin: { pas: 0.6, haut: 0.04, saccade: 30 }, mariee: { pas: 0.5, haut: 0.03, saccade: 8 }, concierge: { pas: 0.5, haut: 0.05, saccade: 9 }, voyageur: { pas: 0.62, haut: 0.12, saccade: 14 } };
/** What a dressmaker's dummy does while nobody looks. */
const PRISES: Pose[] = [
  { brasL: [-6, 0, 12], brasR: [-6, 0, -12], avantL: [20, 0, 0], avantR: [20, 0, 0] },
  { brasL: [-70, 0, 6], avantL: [26, 0, 0], brasR: [-10, 0, -16], avantR: [10, 0, 0], tete: [0, 0, 24], torse: [0, 14, 0] },
  { brasL: [-150, 0, 30], avantL: [-46, 0, 0], brasR: [-150, 0, -30], avantR: [-46, 0, 0], tete: [-20, 0, 0], ventre: [-8, 0, 0] },
  { brasL: [-88, 0, -14], brasR: [-88, 0, 14], avantL: [-20, 0, 0], avantR: [-20, 0, 0], doigtsL: [-20, 0, 0], doigtsR: [-20, 0, 0], ventre: [16, 0, 0], cou: [-14, 0, 0], tete: [4, 0, 38] },
  { brasL: [-52, -34, 0], avantL: [-86, -26, 0], brasR: [-52, 34, 0], avantR: [-86, 26, 0], ventre: [12, 0, 0], tete: [18, 0, 0] },
  { racine: [0, 24, 0], cou: [0, 60, 0], tete: [0, 80, 0], brasL: [20, 0, 8], brasR: [-46, 0, -8], avantR: [-60, 0, 0] },
];
export class Pantin extends Corps {
  readonly qui: Qui; private j: Jeu = { t: 0, dt: 0, v: 0, g: "debout" }; private pret = true;
  constructor(qui: Qui, os: Os[]) { super("semblable", os), (this.qui = qui), (this.al = { ...PAS[qui], mou: 20 }), this.joue({ t: 0, dt: 0, v: 0, g: "debout" }); }
  /** One drawing further on. */
  joue(j: Jeu) { (this.j = j), this.anime({ t: j.t, dt: j.dt, v: j.v, allure: j.g === "fige" ? "fige" : j.g === "attaque" ? "attaque" : "debout", u: j.u, n: j.n, regard: j.regard }); }
  protected override choix(): Pose {
    if (!this.pret) return {}; const { j, qui } = this, sac = this.al.saccade, t = floor(j.t * sac) / sac, m = clamp(j.v / 0.7), b = (g: number, k = 1) => bruit(t, g) * k, p = this.phase * TAU, sw = sin(p), sw2 = cos(p), [rx = 0, ry = 0] = j.regard ?? [], u = j.u ?? 0, tic = hache(floor(j.t * 1.7) + qui.length) > 0.78 ? (hache(floor(j.t * 9)) - 0.5) * 60 : 0;
    const q: Pose = {}, pieds = (h = 0) => { q.h = [0.03 * sw2 * m, -(0.03 + 0.045 * this.al.pas) * m - 0.012 + h, 0]; if (m > 0.04) this.marche(q, this.al.pas * clamp(0.35 + 0.65 * m), this.al.haut, 0); else this.jambe(q, "L", 0.05, 0.012 - h, 0, 4), this.jambe(q, "R", -0.06, 0.012 - h, 0, 5); };
    if (j.g === "attaque") {
      // Everything it has, at the glass.
      const k = smooth(u * 7), w = smooth((u - 0.12) * 4), tr = (g: number) => (hache(floor(j.t * 24) + g) - 0.5) * 18 * (0.4 + u); this.jambe(q, "L", 0.2, 0.02), this.jambe(q, "R", -0.25, 0.04, 20);
      return { ...q, ventre: [14 * k, 0, tr(1) * 0.3], torse: [10 * k, 0, 0], cou: [-12 * k, tr(2) * 0.6, 0], tete: [-10 * k + tr(3) * 0.5, tr(4), tr(5) * 0.9 + (qui === "concierge" ? 0 : 14 * sin(j.t * 31))], machoire: [44 * k, 0, 0], brasL: [-30 * k - 58 * w, 13 * w, 30 * k - 24 * w + tr(6) * 0.4], avantL: [-40 * k + 16 * w, 4 * w, 0], mainL: [-24 * k + 30 * w, 0, 0], doigtsL: [-20 * k + tr(7), 0, 0], brasR: [-30 * k - 58 * w, -13 * w, -30 * k + 24 * w + tr(8) * 0.4], avantR: [-40 * k + 16 * w, -4 * w, 0], mainR: [-24 * k + 30 * w, 0, 0], doigtsR: [-20 * k + tr(9), 0, 0] };
    }
    if (j.g === "mort") return { h: [0, -0.72, -0.1], racine: [-82, 0, 6], cuisseL: [-8, 0, 12], cuisseR: [-30, 0, -14], tibiaR: [44, 0, 0], brasL: [-20, 0, 60], brasR: [-10, 0, -44], tete: [10, 30, 20] };
    if (j.g === "couche") return { h: [0, -0.78, 0], racine: [-88, 0, 0], brasL: [-10, 0, 8], brasR: [-10, 0, -8] };
    if (j.g === "assise" || j.g === "seleve") {
      // In the armchair, the face in the hands. She gets up in one go, and she is taller than that.
      const k = j.g === "seleve" ? smooth(u * 1.4) : 0, r = lerp(1, 0, k), c = (a: number, z: number) => lerp(a, z, k), s = 1.4 * sin(t * 1.4) + tic * 0.12; q.h = [0, c(-0.4, 0.06), c(-0.12, 0.08)]; this.jambe(q, "L", 0.36 * r + 0.06, c(0.36, 0) * 1, 0, 6), this.jambe(q, "R", 0.32 * r - 0.08, c(0.36, 0) * 1, 0, 7); void s;
      return { ...q, racine: [c(-4, 6), 0, 0], ventre: [c(16, 8) + s, 0, tic * 0.1], torse: [c(16, 10), 0, 0], cou: [c(16, -14), tic * 0.3 * k, 0], tete: [c(20, -10), tic * 0.4 * k, c(0, 26)], machoire: [c(0, 50), 0, 0], brasL: [c(-46, -70), c(-34, 10), c(0, 14)], avantL: [c(-84, 6), c(-26, 0), c(0, 0)], mainL: [c(-6, 24), 0, 0], doigtsL: [c(-10, -30), 0, 0], brasR: [c(-46, -70), c(34, -10), c(0, -14)], avantR: [c(-84, 6), c(26, 0), c(0, 0)], mainR: [c(-6, 24), 0, 0], doigtsR: [c(-16, -30), 0, 0] };
    }
    if (j.g === "perche") // Astride somebody's back, both hands around the neck.
      return { h: [0, 0, 0], ventre: [18, 0, 5 * sin(t * 2.2)], torse: [16, 0, 0], cou: [-20 + 8 * sin(t * 1.7), 24 * sin(t * 0.9), 0], tete: [-10, 20 * sin(t * 0.9) + tic, 14 * sin(t * 1.3)], machoire: [10 + 14 * max(0, sin(t * 5)), 0, 0], brasL: [-66, -22, 0], avantL: [4, -40, 0], mainL: [10, -20, 0], doigtsL: [-50, 0, 0], brasR: [-66, 22, 0], avantR: [4, 40, 0], mainR: [10, 20, 0], doigtsR: [-50, 0, 0], cuisseL: [-78, 0, 16], tibiaL: [92, 0, 0], piedL: [30, 0, 0], cuisseR: [-78, 0, -16], tibiaR: [92, 0, 0], piedR: [30, 0, 0] };
    if (j.g === "rampe" || j.g === "nage") {
      const W = j.g === "nage", c = (w: number) => { const z = ((w % 1) + 1) % 1; return z < 0.6 ? [lerp(1, -1, z / 0.6), 0] : [lerp(-1, 1, smooth((z - 0.6) / 0.4)), sin(((z - 0.6) / 0.4) * PI)]; }, f = W ? t * 0.7 : this.phase, L = c(f), R = c(f + 0.5), k = W ? 30 : 26 * max(m, 0.12);
      return { h: [0, W ? -0.5 : -0.6 + 0.03 * sin(p * 2), -0.1], racine: [W ? 70 : 76, 6 * sin(f * TAU), 0], ventre: [-8, 8 * sin(f * TAU), 0], torse: [-10, -10 * sin(f * TAU), 0], cou: [-44 - ry * 14, rx * 24, b(3, 6)], tete: [-40, rx * 30 + tic, 26 * sin(t * 0.9)], machoire: [22 + 16 * max(0, b(5)), 0, 0], brasL: [-92 - L[0] * k, 0, 32 + 16 * L[1]], avantL: [-24 - 48 * L[1], 0, -26], mainL: [64, 0, 0], brasR: [-92 - R[0] * k, 0, -32 - 16 * R[1]], avantR: [-24 - 48 * R[1], 0, 26], mainR: [64, 0, 0], cuisseL: [-112 - R[0] * k, 0, 40], tibiaL: [102 + 22 * R[1], 0, 0], piedL: [40, 0, 0], cuisseR: [-112 - L[0] * k, 0, -40], tibiaR: [102 + 22 * L[1], 0, 0], piedR: [40, 0, 0] };
    }
    if (qui === "mannequin") { const z = PRISES[abs(j.n ?? 0) % PRISES.length]; this.jambe(q, "L", 0.08 + 0.12 * ((j.n ?? 0) % 2), 0.02), this.jambe(q, "R", -0.1, 0.02); return { ...q, ...z }; }
    if (qui === "groom") { // The luggage goes first; he runs behind, and he smiles.
      pieds(); if (j.g === "salue") return { ...q, ventre: [30 * u, 0, 0], torse: [24 * u, 0, 0], cou: [-30 * u, 0, 0], tete: [-20 * u, 0, 34 * u], brasR: [-30 - 60 * u, 0, 20 * u], avantR: [-90 * u, 0, 40 * u], machoire: [26 * u, 0, 0] };
      return { ...q, racine: [10 * m, 5 * sw * m, 3 * sw2 * m], ventre: [12 * m + 2, 0, 0], torse: [14 * m + 4, -6 * sw * m, 0], cou: [-20 * m, tic * 0.3 + rx * 14, 0], tete: [-6 * m, tic * 0.8 + rx * 20, (j.v > 0.4 ? 22 : 10) * sin(t * 6)], machoire: [16 + 16 * max(0, sin(t * 9)), 0, 0], ...(j.g === "pousse" ? { brasL: [-52, 0, 4], avantL: [-4, 0, 0], brasR: [-52, 0, -4], avantR: [-4, 0, 0], doigtsL: [-70, 0, 0], doigtsR: [-70, 0, 0] } : { brasL: [26 * sw * m, 0, 8], avantL: [26, 0, 0], brasR: [-26 * sw * m, 0, -8], avantR: [26, 0, 0], mainL: [16, 0, 0], mainR: [16, 0, 0] }) } as Pose;
    }
    if (qui === "chef") { const ec = j.g === "ecoute" ? 1 : 0, c = sin(t * 0.8), k = sin(t * 2.3); pieds(-0.05); return { ...q, racine: [4 + 6 * m, 7 * sw * m, 4 * sw2 * m], ventre: [8 + 10 * ec, 8 * c * (1 - ec), 0], torse: [12 + 6 * ec, 8 * c * (1 - ec), 0], cou: [8 - 14 * ec, 24 * sin(t * 0.63) * (1 - ec), 26 * ec], tete: [-8, rx * 30 + tic * (1 - ec) * 0.6, 34 * ec], brasL: [-56 + 12 * k, 0, 8 + 14 * c], avantL: [6 + 10 * k, 0, 0], mainL: [-10 + 16 * sin(t * 4.3), 0, 0], doigtsL: [-20 + 24 * sin(t * 5.1), 0, 0], brasR: [-12 - 10 * k, 0, -8], avantR: [-34 + 8 * c, 20, 0], doigtsR: [-60, 0, 0] }; }
    if (qui === "concierge") { const k = j.g === "salue" ? u : 0; this.jambe(q, "L", 0.04, 0.012), this.jambe(q, "R", -0.04, 0.012); q.h = [0, -0.012, 0]; return { ...q, ventre: [4 + 10 * k + 1.2 * sin(t * 1.1), 0, 0], torse: [4 + 8 * k, 0, 0], cou: [rx * 0 + 4, rx * 26, 0], tete: [-ry * 8, rx * 20 + tic * 0.5, 10 * sin(t * 0.7)], brasL: [-14, 0, 4], avantL: [-18, -30, 0], mainL: [26, 0, 0], brasR: [-14 - 56 * k, 0, -4], avantR: [-18 + 10 * k, 30 - 24 * k, 0], mainR: [6, 0, 0], doigtsR: [-20 * k, 0, 0] }; }
    if (qui === "veuf" || qui === "mariee") { pieds(); const k = j.g === "invite" ? smooth(u) : 0; return { ...q, racine: [2, 4 * sw * m, 5 * sw2 * m], ventre: [6, 0, 0], torse: [8, 0, 3 * sin(t * 0.9)], cou: [14 * (1 - k), rx * 20, 0], tete: [12 * (1 - k), rx * 20 + tic * 0.7, 16 * sin(t * 0.5) * (1 - k) + 24 * k], machoire: [30 * k, 0, 0], brasL: [-10 - 58 * k, 0, 2 + 4 * k], avantL: [-26 + 20 * k, -34 + 34 * k, 0], brasR: [-10 - 58 * k, 0, -2 - 4 * k], avantR: [-26 + 20 * k, 34 - 34 * k, 0], doigtsL: [-40, 0, 0], doigtsR: [-40, 0, 0] }; }
    if (qui === "voyageur") {
      pieds(); const w: Pose = { ...q, racine: [3 * m, 6 * sw * m, 0], ventre: [3, -4 * sw * m, 0], torse: [4 + 1.2 * sin(t * 1.5), -6 * sw * m, 0], cou: [2, rx * 12, 0], tete: [2 - ry * 14, rx * 18, 0], brasL: [22 * sw * m, 0, 7], avantL: [16, 0, 0], mainL: [14, 0, 0], brasR: [-18, 0, -6], avantR: [-10 + 3 * sin(p * 2), 0, 0], doigtsR: [-62, 0, 0], doigtsL: [-22, 0, 0] };
      if (j.g === "yeux") return { ...w, cou: [16, 0, 0], tete: [16, 0, 0], brasL: [-52, -34, 0], avantL: [-86, -26, 0], brasR: [-52, 34, 0], avantR: [-86, 26, 0], mainL: [-8, 0, 0], mainR: [-8, 0, 0] };
      if (j.g === "invite") return { ...w, machoire: [50 * u, 0, 0], cou: [0, 0, 20 * u], tete: [-10 * u, 0, 50 * u], brasL: [-80 * u, 0, 10], brasR: [-80 * u, 0, -10], avantL: [-10, 0, 0], avantR: [-10, 0, 0] }; return w;
    }
    // La Dame, la Baigneuse, le Petit Monsieur, on two feet.
    pieds(); return { ...q, racine: [4, 8 * sw * m, 6 * sw2 * m], ventre: [8, 0, -8 + b(1, 4)], torse: [14, -6 * sw * m, 8 + b(2, 4)], cou: [18, tic * 0.4 + rx * 10, -10], tete: [10 - ry * 8, tic + rx * 14, -16 + b(3, 9)], machoire: [14 + 20 * max(0, b(6)), 0, 0], brasL: [10 * sw * m + 6, 0, 6], avantL: [24 + b(4, 9), 0, 0], mainL: [10, 0, 0], brasR: [-14 * sw * m - 22, 0, -5], avantR: [4 + b(5, 12), 14, 0], mainR: [-14 + b(7, 14), 0, 0], doigtsL: [-20, 0, 0], doigtsR: [-30 + b(8, 20), 0, 0] };
  }
}
