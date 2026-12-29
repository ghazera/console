// How they move. Twenty-two bones, two legs that know where the floor is, and a different way of being wrong for each of them.
import type { Espece } from "./vice";
import type { Os } from "./vice3d";
import { PI, TAU, abs, clamp, cos, exp, floor, lerp, max, min, sin, smooth, sqrt } from "./pinceau";

type A3 = readonly [number, number, number];
const NOMS = ["racine", "ventre", "torse", "cou", "tete", "machoire", "claviculeL", "brasL", "avantL", "mainL", "doigtsL", "claviculeR", "brasR", "avantR", "mainR", "doigtsR", "cuisseL", "tibiaL", "piedL", "cuisseR", "tibiaR", "piedR"] as const;
type Nom = (typeof NOMS)[number];
export type Pose = Partial<Record<Nom, A3>> & { /** Hips: aside, up, forward. */ h?: A3 };
export type Allure = "debout" | "marche" | "attaque" | "fige" | "rite" | "couche" | "fini";
export interface Etat { t: number; dt: number; /** Metres a second. */ v: number; allure: Allure; /** 0..1 in what it is doing; or which pose. */ u?: number; n?: number; /** Where one is, seen from it: left or right, up. */ regard?: readonly [number, number] }
const D = PI / 180, bruit = (t: number, g: number) => sin(t * 1.3 + g * 7.1) * 0.5 + sin(t * 2.9 + g * 3.3) * 0.3 + sin(t * 7.1 + g) * 0.2, hache = (n: number) => { const x = sin(n * 127.1) * 43758.5453; return x - floor(x); };
/** Clothes, weight, habits. `sac`: how many drawings a second: some of them skip. */
const ALLURES: Record<Espece, { pas: number; haut: number; saccade: number; mou: number }> = {
  veilleuse: { pas: 0.5, haut: 0.05, saccade: 0, mou: 40 }, locataire: { pas: 0.78, haut: 0.09, saccade: 0, mou: 9 }, noyee: { pas: 0.6, haut: 0.04, saccade: 11, mou: 16 }, aveugle: { pas: 0.7, haut: 0.12, saccade: 0, mou: 7 },
  plafond: { pas: 0.9, haut: 0.16, saccade: 14, mou: 22 }, visiteur: { pas: 1.05, haut: 0.07, saccade: 0, mou: 6 }, couturiere: { pas: 0, haut: 0, saccade: 0, mou: 4 }, semblable: { pas: 0.72, haut: 0.1, saccade: 0, mou: 9 },
};
const POSES: Pose[] = [
  // La Veilleuse, five ways of having been caught moving.
  { brasL: [-24, 8, -14], avantL: [-72, 0, -44], mainL: [-10, 0, -20], brasR: [-24, -8, 14], avantR: [-72, 0, 44], mainR: [-10, 0, 20], cou: [10, 0, 0], tete: [14, 0, 0], doigtsL: [-30, 0, 0], doigtsR: [-30, 0, 0] },
  { brasR: [-92, 0, 6], avantR: [-6, 0, 0], mainR: [8, 0, 0], brasL: [6, 0, 6], cou: [4, 0, 14], tete: [2, 0, 34], machoire: [16, 0, 0], ventre: [6, -8, 0], cuisseL: [-22, 0, 0], tibiaL: [26, 0, 0], cuisseR: [12, 0, 0] },
  { brasL: [-64, 0, -26], avantL: [-104, 0, -30], brasR: [-64, 0, 26], avantR: [-104, 0, 30], mainL: [-20, 0, 0], mainR: [-20, 0, 0], tete: [22, 0, 0], cou: [16, 0, 0], ventre: [12, 0, 0], torse: [12, 0, 0] },
  { brasL: [-70, 0, 44], avantL: [-26, 0, 0], brasR: [-70, 0, -44], avantR: [-26, 0, 0], doigtsL: [-34, 0, 0], doigtsR: [-34, 0, 0], mainL: [-24, 0, 0], mainR: [-24, 0, 0], ventre: [18, 0, 0], torse: [12, 0, 0], cou: [-16, 0, 0], tete: [-14, 0, -16], machoire: [30, 0, 0], cuisseR: [-44, 0, 0], tibiaR: [46, 0, 0], cuisseL: [18, 0, 0], tibiaL: [14, 0, 0], h: [0, -0.07, 0.04] },
  { cou: [0, 0, 40], tete: [4, 0, 52], brasL: [4, 0, 4], brasR: [4, 0, -4], machoire: [8, 0, 0], torse: [0, 0, -8] },
];
export class Corps {
  readonly m = new Float32Array(NOMS.length * 12); protected r = new Float32Array(NOMS.length * 3); protected but = new Float32Array(NOMS.length * 3); protected h = [0, 0, 0]; protected hb = [0, 0, 0]; protected g: Float32Array[] = NOMS.map(() => new Float32Array(12)); protected phase = 0; protected t0 = -1; protected neuf = true; protected readonly l1: number; protected readonly l2: number; readonly e: Espece; protected os: Os[];
  protected al: { pas: number; haut: number; saccade: number; mou: number };
  constructor(e: Espece, os: Os[]) { (this.e = e), (this.os = os), (this.al = ALLURES[e]); const c = os[16], t = os[17], p = os[18]; (this.l1 = Math.hypot(c.y - t.y, c.z - t.z)), (this.l2 = Math.hypot(t.y - p.y, t.z - p.z)), this.anime({ t: 0, dt: 0, v: 0, allure: "debout" }); }
  /** Where its eyes are, once it has moved: in its own axes. */
  get tete(): A3 { const g = this.g[4], o = this.os[4], x = o.x, y = o.y + 0.1, z = o.z + 0.08; return [g[0] * x + g[1] * y + g[2] * z + g[3], g[4] * x + g[5] * y + g[6] * z + g[7], g[8] * x + g[9] * y + g[10] * z + g[11]]; }
  /** The foot goes there; the knee follows. */
  protected jambe(q: Pose, s: "L" | "R", z: number, y: number, pointe = 0, ecart = 0) { const { l1, l2 } = this, H = l1 + l2, dy = H - y, d = clamp(sqrt(z * z + dy * dy), 0.2, H * 0.998), a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = PI - Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1)), th = Math.atan2(z, dy) + a; (q[`cuisse${s}`] = [-th / D, 0, s === "L" ? ecart : -ecart]), (q[`tibia${s}`] = [k / D, 0, 0]), (q[`pied${s}`] = [(th - k) / D + pointe, 0, 0]); }
  /** Two feet on the floor, and the hips above them. */
  protected marche(q: Pose, pas: number, haut: number, boite = 0) { const p = this.phase, bas = 0.035 + 0.05 * pas; for (const s of ["L", "R"] as const) { const u = (p + (s === "L" ? 0 : 0.5)) % 1, tr = s === "L" ? boite : 0; let z: number, y = 0, po = 0; if (u < 0.6) { const w = u / 0.6; (z = lerp(pas * 0.55, -pas * 0.55, w)), (po = w < 0.15 ? -18 * (1 - w / 0.15) : w > 0.7 ? 30 * ((w - 0.7) / 0.3) : 0), (y = w > 0.7 ? 0.07 * ((w - 0.7) / 0.3) : 0); } else { const w = (u - 0.6) / 0.4; (z = lerp(-pas * 0.55, pas * 0.55, smooth(w))), (y = 0.07 * (1 - w) + haut * (1 - tr) * sin(w * PI)), (po = lerp(30, -18, w)); } this.jambe(q, s, z, y - bas * 0 + (q.h ? -q.h[1] : 0), po, 2); } }
  protected choix(s: Etat): Pose {
    const { e } = this, al = this.al, t = al.saccade ? floor(s.t * al.saccade) / al.saccade : s.t, m = clamp(s.v / 0.7), b = (g: number, k = 1) => bruit(t, g) * k, p = this.phase * TAU, [rx = 0, ry = 0] = s.regard ?? [];
    if (s.allure === "attaque") {
      // First that face, alone; then a hand on each side of the lens. Never in front of the eyes.
      const u = s.u ?? 0, k = smooth(u * 6), w = smooth((u - 0.16) * 3.2), tr = (g: number) => (hache(floor(s.t * 24) + g) - 0.5) * 16 * (0.4 + u), q: Pose = { ventre: [14 * k, 0, tr(1) * 0.3], torse: [10 * k, 0, 0], cou: [-12 * k, tr(2) * 0.6, 0], tete: [-10 * k + tr(3) * 0.5, tr(4), tr(5) * 0.9 + (e === "semblable" ? 0 : 12 * sin(s.t * 31))], machoire: [(e === "couturiere" ? 26 : e === "visiteur" ? 30 : 46) * k, 0, 0], brasL: [-30 * k - 58 * w, 13 * w, 30 * k - 24 * w + tr(6) * 0.4], avantL: [-40 * k + 16 * w, 4 * w, 0], mainL: [-24 * k + 30 * w, 0, 0], doigtsL: [-20 * k + tr(7), 0, 0], brasR: [-30 * k - 58 * w, -13 * w, -30 * k + 24 * w + tr(8) * 0.4], avantR: [-40 * k + 16 * w, -4 * w, 0], mainR: [-24 * k + 30 * w, 0, 0], doigtsR: [-20 * k + tr(9), 0, 0], h: [0, -0.02 * k, 0] };
      this.jambe(q, "L", 0.18, 0.02), this.jambe(q, "R", -0.24, 0.04, 20); return q;
    }
    if (e === "veilleuse") { const q = { ...POSES[(s.n ?? 0) % POSES.length] }; if (s.allure === "rite") return { ...POSES[2], racine: [b(1, 3), b(2, 4), 0] }; if (s.v < 0.05 && s.allure === "debout") return { ...q, torse: [b(1, 1.2), 0, 0] }; return q; }
    if (e === "plafond") {
      // On all fours, on whatever surface it calls the floor.
      const q: Pose = { h: [0, -0.62 + 0.03 * sin(p * 2), -0.1], racine: [78, 5 * sin(p), 0], ventre: [-8, 7 * sin(p), 0], torse: [-10, -9 * sin(p), 0], cou: [-44 - ry * 14, rx * 24, b(3, 6)], tete: [-42 - ry * 18, rx * 30, 22 * sin(t * 0.9) + b(4, 14)], machoire: [18 + 14 * max(0, b(5)), 0, 0] };
      const c = (u: number) => { const w = u % 1; return w < 0.6 ? [lerp(1, -1, w / 0.6), 0] : [lerp(-1, 1, smooth((w - 0.6) / 0.4)), sin(((w - 0.6) / 0.4) * PI)]; }, L = c(this.phase), Rr = c(this.phase + 0.5), k = 26 * m;
      (q.brasL = [-92 - L[0] * k, 0, 32 + 16 * L[1]]), (q.avantL = [-24 - 48 * L[1], 0, -26]), (q.mainL = [64, 0, 0]), (q.doigtsL = [-14 + 30 * L[1], 0, 0]), (q.brasR = [-92 - Rr[0] * k, 0, -32 - 16 * Rr[1]]), (q.avantR = [-24 - 48 * Rr[1], 0, 26]), (q.mainR = [64, 0, 0]), (q.doigtsR = [-14 + 30 * Rr[1], 0, 0]);
      (q.cuisseL = [-118 - Rr[0] * k * 0.9 - 10 * Rr[1], 0, 40]), (q.tibiaL = [102 + 22 * Rr[1], 0, 0]), (q.piedL = [40, 0, 0]), (q.cuisseR = [-118 - L[0] * k * 0.9 - 10 * L[1], 0, -40]), (q.tibiaR = [102 + 22 * L[1], 0, 0]), (q.piedR = [40, 0, 0]); return q;
    }
    if (e === "couturiere") { const c = s.t * 1.15, a = sin(c * TAU * 0.5), q: Pose = { h: [0, 0.1 + 0.05 * sin(s.t * 0.9), 0], racine: [7 + 3 * sin(s.t * 0.6), 0, 3 * sin(s.t * 0.7)], ventre: [6, 0, 2 * sin(s.t)], torse: [16, 0, 0], cou: [18, rx * 16, 0], tete: [6 - ry * 12, rx * 22, 7 * sin(s.t * 0.4) + b(2, 3)], machoire: [3 * max(0, sin(s.t * 3)), 0, 0], brasL: [-34, 0, 10], avantL: [-68, 0, -34], mainL: [6, 0, 0], doigtsL: [-24, 0, 0], brasR: [-34 - 26 * max(0, a), 0, -12 - 34 * max(0, a)], avantR: [-74 - 20 * a, 0, 32 - 40 * max(0, a)], mainR: [-12 + 24 * a, 0, 0], doigtsR: [-44, 0, 0], cuisseL: [6 + 4 * sin(s.t), 0, 0], cuisseR: [10 + 4 * cos(s.t), 0, 0] }; return q; }
    const q: Pose = {}, sw = sin(p), sw2 = cos(p), hanche = -(0.03 + 0.045 * al.pas) * m - 0.012 * (1 - m); q.h = [0.03 * sw2 * m, hanche + 0.022 * m * cos(p * 2 + 0.6), 0];
    if (m > 0.04) this.marche(q, al.pas * clamp(0.35 + 0.65 * m), al.haut, e === "noyee" ? 0.85 : 0); else this.jambe(q, "L", 0.05, -hanche, 0, 4), this.jambe(q, "R", -0.06, -hanche, 0, 5);
    if (e === "locataire") return { ...q, racine: [6 * m, 7 * sw * m, 4 * sw2 * m], ventre: [9 + 2 * b(1), -6 * sw * m, 0], torse: [12 + 1.6 * sin(t * 1.6), -8 * sw * m, -3 * sw2 * m], cou: [6, rx * 14, 0], tete: [-10 - ry * 12, rx * 24 + b(2, 5), b(3, 6)], machoire: [6 + 6 * max(0, sin(t * 1.6)), 0, 0], brasL: [24 * sw * m - 8, 0, 20 + b(4, 3)], avantL: [-28 - 10 * sw * m, 0, 0], brasR: [-24 * sw * m - 8, 0, -20 - b(5, 3)], avantR: [-28 + 10 * sw * m, 0, 0], doigtsL: [-46, 0, 0], doigtsR: [-46, 0, 0] };
    if (e === "noyee") { const s1 = hache(floor(s.t * 1.4)), tic = s1 > 0.72 ? (s1 - 0.86) * 300 : 0; return { ...q, racine: [4, 10 * sw * m, 7 * m * sw2 + 4], ventre: [8, 0, -9 + b(1, 4)], torse: [14, -6 * sw * m, 10 + b(2, 4)], cou: [24, tic * 0.4, -12], tete: [16 - ry * 8, tic + rx * 12, -18 + b(3, 9)], machoire: [10 + 18 * max(0, b(6)), 0, 0], brasL: [10 * sw * m + 4, 0, 5], avantL: [-10 + b(4, 7), 0, 0], mainL: [-16, 0, 0], brasR: [-14 * sw * m - 26, 0, -3], avantR: [-34 + b(5, 9), 0, 14], mainR: [-34 + b(7, 14), 0, 0], doigtsL: [-20, 0, 0], doigtsR: [-30 + b(8, 20), 0, 0] }; }
    if (e === "aveugle") { const c = sin(t * 0.8), k = sin(t * 2.3); return { ...q, racine: [3, 6 * sw * m, 0], ventre: [6, 6 * c, 0], torse: [8, 8 * c, 3 * k], cou: [6, 22 * sin(t * 0.63), 10 * sin(t * 0.41)], tete: [-6, 34 * sin(t * 0.63), 20 * sin(t * 0.41) + b(3, 4)], machoire: [14 + 8 * sin(t * 1.1), 0, 0], brasL: [-74 + 16 * k, 0, 16 + 16 * c], avantL: [-14 + 10 * sin(t * 3.1), 0, -8], mainL: [-10 + 16 * sin(t * 4.3), 0, 0], doigtsL: [-8 + 18 * sin(t * 5.1), 0, 0], brasR: [-70 - 16 * k, 0, -16 + 16 * c], avantR: [-18 + 10 * sin(t * 2.7), 0, 8], mainR: [-10 + 16 * sin(t * 3.7), 0, 0], doigtsR: [-8 + 18 * sin(t * 4.6), 0, 0] }; }
    if (e === "visiteur") { const c = smooth(clamp(sin(t * 0.35) * 2)); return { ...q, racine: [2, 4 * sw * m, 0], ventre: [1, 0, 0], torse: [2, -4 * sw * m, 0], cou: [4, rx * 20, 8 * c], tete: [4 - ry * 16, rx * 26, 30 * c], machoire: [6 * c, 0, 0], brasL: [9 * sw * m, 0, 3], avantL: [-8, 0, 0], brasR: [-9 * sw * m, 0, -3], avantR: [-8, 0, 0], doigtsL: [-10 + 12 * sin(t * 1.7), 0, 0], doigtsR: [-10 + 12 * sin(t * 2.1), 0, 0] }; }
    // Le Semblable walks like you do. It holds a torch, too.
    const tour = s.n ?? 0; return { ...q, racine: [3 * m, 6 * sw * m, 0], ventre: [3, -4 * sw * m, 0], torse: [4 + 1.2 * sin(t * 1.5), -6 * sw * m, 0], cou: [2, rx * 12 + tour * 70, 0], tete: [2 - ry * 10, rx * 16 + tour * 95, tour * 8], brasL: [20 * sw * m, 0, 7], avantL: [-18, 0, 0], brasR: [-34, 0, -8], avantR: [-52 + 3 * sin(p * 2), 0, 12], doigtsR: [-62, 0, 0], doigtsL: [-22, 0, 0] };
  }
  anime(s: Etat) {
    const al = this.al; if (s.allure === "fige" && !this.neuf) return; if (s.allure !== "fige") this.phase = (this.phase + (s.v * s.dt) / max(0.3, al.pas * 2 * 0.92 * (this.e === "plafond" ? 0.8 : 1))) % 1; const q = this.choix(s), pas = al.saccade ? floor(s.t * al.saccade) : 0; if (al.saccade && s.allure !== "attaque" && pas === this.t0 && !this.neuf) return; this.t0 = pas;
    NOMS.forEach((n, i) => { const a = q[n]; for (let c = 0; c < 3; c++) this.but[i * 3 + c] = (a?.[c] ?? 0) * D; }); for (let c = 0; c < 3; c++) this.hb[c] = q.h?.[c] ?? 0;
    const k = this.neuf || this.e === "veilleuse" || al.saccade ? 1 : 1 - exp(-s.dt * (s.allure === "attaque" ? 34 : al.mou)); for (let i = 0; i < this.r.length; i++) { const pied = i >= 48; this.r[i] += (this.but[i] - this.r[i]) * (pied && !this.neuf ? min(1, k + 0.6) : k); } for (let c = 0; c < 3; c++) this.h[c] += (this.hb[c] - this.h[c]) * k; this.neuf = false; this.monte();
  }
  /** Bone after bone, from the hips out. */
  protected monte() {
    const { os, g, r, m } = this;
    for (let i = 0; i < NOMS.length; i++) {
      const o = os[i], a = r[i * 3], b = r[i * 3 + 1], c = r[i * 3 + 2], sa = sin(a), ca = cos(a), sb = sin(b), cb = cos(b), sc = sin(c), cc = cos(c);
      // Rz·Ry·Rx, around where the bone starts.
      const R = [cb * cc, sa * sb * cc - ca * sc, ca * sb * cc + sa * sc, cb * sc, sa * sb * sc + ca * cc, ca * sb * sc - sa * cc, -sb, sa * cb, ca * cb], T = [0, 0, 0]; for (let k = 0; k < 3; k++) T[k] = [o.x, o.y, o.z][k] - (R[k * 3] * o.x + R[k * 3 + 1] * o.y + R[k * 3 + 2] * o.z) + (i ? 0 : this.h[k]);
      const L = g[i], p = o.pere >= 0 ? g[o.pere] : null; for (let k = 0; k < 3; k++) { if (p) { for (let j = 0; j < 3; j++) L[k * 4 + j] = p[k * 4] * R[j] + p[k * 4 + 1] * R[3 + j] + p[k * 4 + 2] * R[6 + j]; L[k * 4 + 3] = p[k * 4] * T[0] + p[k * 4 + 1] * T[1] + p[k * 4 + 2] * T[2] + p[k * 4 + 3]; } else (L[k * 4] = R[k * 3]), (L[k * 4 + 1] = R[k * 3 + 1]), (L[k * 4 + 2] = R[k * 3 + 2]), (L[k * 4 + 3] = T[k]); }
      m.set(L, i * 12);
    }
  }
}
/** Turns towards something, never the long way. */
export const vire = (a: number, b: number, k: number) => { let d = b - a; while (d > PI) d -= TAU; while (d < -PI) d += TAU; return a + d * min(1, k); };
export { abs };
