// A body that weighs something: where the hips are, where each foot is, where each hand goes. Feet that touch the ground stay on it.
import type { Truc } from "./abri";
import { cou_, ENCRE, fil, plein, tube } from "./pantins";
import { abs, box, clamp, cos, disc, floor, hypot, lerp, max, min, PI, Ressort, sin, smooth, sqrt, TAU, type G } from "./pinceau";
import { tete as visage } from "./tetes";
import type { Tete } from "./textes";

const tache = (g: G, c: string, x: number, y: number, a: number, b = a) => ((g.fillStyle = c), disc(g, x, y, a, b), g.fill());
/** x goes forwards, y goes down. Hips and feet are told from the ground; hands and head, from the hips, along the back. */
export interface Os {
  hx: number; hy: number; /** The back leans forward. */ r: number;
  /** The far foot, the near foot: ankle, and how it points. */ ax: number; ay: number; aq: number; bx: number; by: number; bq: number;
  /** The far hand, the near hand. */ mx: number; my: number; nx: number; ny: number;
  /** The head turns by itself. */ th: number; /** The gown: flies behind, lifts. */ pan: number; leve: number; /** Flattened, or stretched. */ e: number;
}
const CUISSE = 42, BRAS = 32, EP = -55, EPX = 17;
/** A hand, by its two angles: 0 hangs, a positive one goes forward. */
export const main = (a: number, b: number, s: 1 | -1): [number, number] => [s * EPX + BRAS * (sin(a) + sin(a + b)), EP + BRAS * (cos(a) + cos(a + b))];
const os = (o: Partial<Os>): Os => ({ hx: 0, hy: -76, r: 0.03, ax: -13, ay: -8, aq: 0, bx: 15, by: -8, bq: 0, mx: -30, my: 2, nx: 32, ny: 2, th: 0, pan: 0, leve: 0, e: 0, ...o });
/** How far a whole stride goes, for a pace of 0..1.3. */
export const foulee = (w: number, lourd = 0) => (112 + 146 * clamp(w, 0, 1.3)) * (1 - 0.06 * lourd);
/** A foot over one stride: on the ground, it goes back exactly as fast as the body goes on; then it comes round, heel first. */
function pied(u: number, L: number, s: number, w: number): [number, number, number] {
  u -= floor(u); const X = (L * s) / 2;
  if (u < s) { const q = u / s; return [lerp(X, -X, q) + 3, -8 - (q > 0.72 ? (q - 0.72) * 34 : 0), q < 0.16 ? -0.34 * (1 - q / 0.16) : q > 0.66 ? ((q - 0.66) / 0.34) * 0.75 : 0]; }
  const q = (u - s) / (1 - s), h = 9 + 20 * w; return [lerp(-X, X, q * q * (3 - 2 * q)) + 3 + 12 * w * sin(PI * q), -8 - h * (0.7 * sin(PI * q) + 0.75 * w * sin(PI * min(1, q * 1.7))), lerp(0.75 + 0.4 * w, -0.34, q)];
}
/** Walking or running: it is the same thing, faster. `ph`: which part of the stride; `w`: the pace. */
export function course(ph: number, w: number, lourd = 0): Os {
  const c = clamp(w), L = foulee(w, lourd), s = 0.62 - 0.27 * c + 0.03 * lourd, [bx, by, bq] = pied(ph, L, s, c), [ax, ay, aq] = pied(ph + 0.5, L, s, c), m = cos(2 * TAU * (ph - s / 2)), C = cos(TAU * ph - 0.25), A = 0.42 + 0.7 * c, coude = 0.25 + 1.3 * c;
  const [mx, my] = main(C * A + 0.12, coude + 0.35 * C, -1), [nx, ny] = main(-C * A + 0.12, coude - 0.35 * C, 1);
  return os({ hy: -74 + m * lerp(-2.6, 7.5, c) + 3 * c + 2 * lourd, hx: 1.5 * c, r: 0.04 + 0.23 * c - 0.05 * lourd, ax, ay, aq, bx, by, bq, mx, my, nx, ny, th: -0.12 * c + 0.05 * sin(TAU * ph) * (0.4 + c), pan: 5 + 21 * c + 5 * sin(2 * TAU * ph) * c, leve: 5 * c, e: -0.035 * m * c });
}
export const repos = (t: number, n = 0): Os => { const b = sin(t * 2.1 + n * 1.7), [mx, my] = main(-0.12 + 0.03 * b, 0.22, -1), [nx, ny] = main(0.1 - 0.03 * b, 0.24, 1); return os({ hy: -76 + 0.8 * b, r: 0.02 + 0.008 * b, mx, my, nx, ny, th: 0.03 * sin(t * 0.8 + n), e: 0.008 * b }); };
export const assis = (t: number, n = 0): Os => { const b = sin(t * 1.7 + n * 2.1); return os({ hx: -2, hy: -46, r: -0.1 + 0.02 * b, ax: 30, ay: -8, bx: 47, by: -8, aq: 0.05, bq: -0.1 - 0.16 * max(0, sin(t * 3.1 + n)) * (sin(t * 0.37 + n) > 0.3 ? 1 : 0), mx: 30, my: 0 + b, nx: 42, ny: 2 - b, th: 0.05 * sin(t * 0.7 + n * 2), e: 0.01 * b }); };
/** Off the ground: `v` 1, going up; -1, coming down. */
export const enlair = (v: number, t = 0): Os => { const u = clamp(v * 0.5 + 0.5), [mx, my] = main(lerp(-2.5, -1.2, u), -0.35, -1), [nx, ny] = main(lerp(2.3, 1.5, u) + 0.12 * sin(t * 19), 0.7, 1); return os({ hy: -78, r: lerp(-0.06, 0.2, u), bx: lerp(15, 26, u), by: lerp(-3, -34, u), bq: lerp(0.4, 0.15, u), ax: lerp(-12, -30, u), ay: lerp(-9, -16, u), aq: lerp(0.35, 1.1, u), mx, my, nx, ny, th: lerp(0.12, -0.14, u), pan: lerp(6, 18, u), leve: lerp(30, -4, u), e: 0.05 }); };
/** Both heels dug in, going the wrong way. */
export const derape = (t: number): Os => { const [mx, my] = main(-2.2 + 0.5 * sin(t * 23), 0.3, -1), [nx, ny] = main(1.7 + 0.5 * sin(t * 23 + 2), 0.4, 1); return os({ hx: -11, hy: -63, r: -0.36, ax: 21, ay: -7, aq: -0.36, bx: 45, by: -8, bq: -0.42, mx, my, nx, ny, th: 0.3, pan: -12, leve: 8, e: 0.03 }); };
/** On one's bottom, feet first, under what comes. */
export const glissade = (t: number): Os => os({ hx: -16, hy: -24, r: -0.62, ax: 28, ay: -16, aq: -0.3, bx: 60, by: -10, bq: -0.5, mx: -46, my: -6, nx: 34 + 2 * sin(t * 30), ny: -92, th: 0.42, pan: 30, leve: 6, e: -0.02 });
/** Down the pole. */
export const poteau = (t: number): Os => os({ hy: -70, hx: -8, r: -0.1, ax: 18, ay: -10, aq: 0.7, bx: 21, by: -30, bq: 0.35, mx: 26, my: -84, nx: 25, ny: -108 + 1.5 * sin(t * 40), th: 0.14, pan: 4, leve: 40, e: 0.05 });
/** Seated on nothing, nose held. */
export const plonge = (u: number): Os => os({ hy: -70, r: 0.12 - 0.3 * u, ax: 20, ay: -36, aq: 0.3, bx: 32, by: -30, bq: 0.2, mx: -34, my: -106, nx: 24, ny: -92, th: -0.1, leve: 14 + 34 * u, pan: 6, e: 0.04 });
export const COUCHE = os({ hx: 0, hy: -19, r: -1.52, ax: 46, ay: -9, aq: -0.7, bx: 62, by: -8, bq: -1.1, mx: -34, my: -92, nx: 48, ny: -40, th: 0.12, pan: -8, leve: 0, e: -0.03 });
/** From one to the other, all of it. */
export function entre(a: Os, b: Os, k: number): Os { if (k >= 1) return b; if (k <= 0) return a; const o = { ...a }; for (const q in o) o[q as keyof Os] = lerp(a[q as keyof Os], b[q as keyof Os], k); return o; }
export const CHUTE = 1.15;
/** The slip, `e` seconds in: the feet go first, the rest thinks about it, and then there is the floor. Gives the height too. */
export function chute(e: number, t: number): [Os, number] {
  const cadre = (r: number, hy: number, l: [number, number, number, number]): Partial<Os> => { const [x0, y0, x1, y1] = l, c = cos(r), s = sin(r); return { r, hy, ax: x0 * c - y0 * s, ay: hy + x0 * s + y0 * c, aq: r, bx: x1 * c - y1 * s, by: hy + x1 * s + y1 * c, bq: r }; };
  const moulin = (): Partial<Os> => { const [mx, my] = main(-1.9 + 0.8 * sin(t * 26), 0.4, -1), [nx, ny] = main(1.9 + 0.8 * sin(t * 26 + 1.5), 0.4, 1); return { mx, my, nx, ny }; };
  if (e < 0.34) { const u = e / 0.34; return [os({ ...cadre(lerp(-0.1, -1.72, u), -74 + 16 * u, [10 + 12 * sin(u * 9), 72 - 22 * u, 26 + 12 * sin(u * 9 + 2), 70 - 30 * u]), ...moulin(), th: 0.3, leve: 20 * u, pan: 10 }), 66 * sin(PI * min(1, u * 1.05)) - 34 * u * u]; }
  if (e < 0.52) { const u = (e - 0.34) / 0.18, b = sin(PI * u); return [entre(os({ ...cadre(-1.6, -19, [18, 62, 34, 44]), ...moulin(), th: -0.2, leve: 14, e: -0.2 * (1 - u) }), COUCHE, u), 9 * b]; }
  if (e < 0.8) return [{ ...COUCHE, by: COUCHE.by - 3 * max(0, sin(e * 30)), th: 0.12 + 0.1 * sin(e * 16) }, 0];
  // Up again, one hand on the floor, and the head shaken.
  const u = smooth((e - 0.8) / (CHUTE - 0.8)), a = os({ hx: 4, hy: -34, r: -0.3, ax: 34, ay: -8, bx: 22, by: -8, mx: -44, my: 18, nx: 46, ny: -10, th: 0.2 }); return [u < 0.5 ? entre(COUCHE, a, u * 2) : { ...entre(a, repos(t), u * 2 - 1), th: 0.22 * sin(e * 34) * (1.3 - u) }, 0];
}
/** Up a ladder, or down: hands and feet, crosswise. `q`: how many rungs so far. */
export function echelle(q: number): Os { const a = sin(q * PI), b = cos(q * PI); return os({ hy: -70 + 2 * b * a, r: 0.05 * a, ax: -12, ay: -22 - 17 * a, aq: 0.3, bx: 13, by: -22 + 17 * a, bq: 0.3, mx: -27, my: -88 + 22 * a, nx: 27, ny: -88 - 22 * a, th: 0.06 * a, leve: 4 }); }
/** What the hands do while the legs mind their own business. */
export function porter(o: Os, t: number, lourd: number, gens = false): Os { return { ...o, mx: gens ? -4 : 41, my: gens ? -10 : -17, nx: gens ? 40 : 53, ny: gens ? -14 : -13, r: o.r - 0.05 - 0.035 * lourd, th: o.th + (lourd > 3 ? 0.05 * sin(t * 21) : 0) }; }
export function lancer(o: Os, u: number): Os { const k = smooth(u * 2.4), [nx, ny] = main(lerp(-2.7, 1.75, k), lerp(-0.5, 0.05, k), 1), [mx, my] = main(lerp(-2.3, 1.5, k), lerp(-0.4, 0.15, k), -1), f = 1 - smooth((u - 0.6) / 0.4); return entre(o, { ...o, nx, ny, mx, my, r: o.r + lerp(-0.3, 0.34, k), th: lerp(0.16, -0.12, k), e: lerp(0.05, -0.05, k) }, f); }
/** Towards a thing: `x`, `y`, from the feet. */
export function tendre(o: Os, u: number, x: number, y: number): Os { const k = sin(PI * clamp(u)), bas = clamp((-70 - y) / -70), r = o.r + (0.2 + 0.42 * bas) * k, hy = o.hy + 21 * bas * k, X = x - o.hx, Y = y - hy, a = X * cos(r) + Y * sin(r), b = -X * sin(r) + Y * cos(r); return { ...o, r, hy, nx: lerp(o.nx, a, k), ny: lerp(o.ny, b, k), mx: lerp(o.mx, a - 12, k * 0.8), my: lerp(o.my, b + 6, k * 0.8), th: o.th + 0.1 * k }; }
const plier = (x0: number, y0: number, x1: number, y1: number, l: number, s: number): [number, number, number, number] => { const dx = x1 - x0, dy = y1 - y0, d = max(1, hypot(dx, dy)), u = min(1, (2 * l) / d), X = x0 + dx * u, Y = y0 + dy * u, D = d * u, h = sqrt(max(0, l * l - (D * D) / 4)) * s; return [(x0 + X) / 2 + (dy / d) * h, (y0 + Y) / 2 - (dx / d) * h, X, Y]; };
/** A limb through its joint. */
const membre = (g: G, c: string, w: number, x0: number, y0: number, [kx, ky, x1, y1]: [number, number, number, number]) => tube(g, c, w, x0, y0, 2 * kx - (x0 + x1) / 2, 2 * ky - (y0 + y1) / 2, x1, y1);
export interface Chair { joie?: number; yeux?: number; mal?: boolean; masque?: boolean; sale?: number; dort?: boolean; sueur?: number; /** What is held, drawn along the back, before the near arm. */ charge?: (g: G) => void; /** Turned: -1..1. */ face?: number; z?: number; ombre?: boolean }
/** Drawn from the feet, at x, y. Rabbit slippers: they were on offer. */
export function corps(g: G, id: Tete, i: number, x: number, y: number, k: number, t: number, o: Os, v: Chair = {}) {
  const C = i ? "#4fb3ea" : "#ff7aa8", D = i ? "#2f86c0" : "#d94a80", P = "#ffd9b0", face = v.face ?? 1, z = v.z ?? 0, f = abs(face) < 0.16 ? (face < 0 ? -0.16 : 0.16) : face;
  g.save(), g.translate(x, y), (g.lineJoin = g.lineCap = "round"); if (v.ombre !== false) { const q = 1 / (1 + max(0, z) / 90); tache(g, `rgba(20,8,40,${0.3 * q})`, 0, 0, 46 * k * q, 9 * k * q); }
  g.translate(0, -z), g.scale(k * f * (1 - o.e * 0.6), k * (1 + o.e));
  const c = cos(o.r), s = sin(o.r), rep = (X: number, Y: number): [number, number] => [o.hx + X * c - Y * s, o.hy + X * s + Y * c], inv = (X: number, Y: number): [number, number] => { const a = X - o.hx, b = Y - o.hy; return [a * c + b * s, -a * s + b * c]; };
  const jambe = (n: -1 | 1, X: number, Y: number, q: number) => { const [x0, y0] = rep(n * 10, -2), l = plier(x0, y0, X, Y, CUISSE, 1); membre(g, "#fff1d6", 13, x0, y0, l); g.save(), g.translate(l[2], l[3]), g.rotate(q); const m = clamp(-q * 0.5 + 0.05, -0.5, 0.5); for (const [a, b] of [[1, -0.3], [9, 0.22]]) cou_(g, () => { g.ellipse(a + m * 7, -9, 4, 9, b + m, 0, TAU); }, "#fffdf6", 2.4); cou_(g, () => g.ellipse(5, 3, 17, 8.5, 0, 0, TAU), "#fffdf6", 3), tache(g, ENCRE, 15, 1, 1.8), tache(g, "#ff9fb8", 21, 3, 2), g.restore(); return l; };
  const bras = (n: -1 | 1, X: number, Y: number, col: string) => { const l = plier(n * EPX, EP + 2, X, Y, BRAS, -1); membre(g, col, 14, n * EPX, EP + 2, l), cou_(g, () => g.arc(l[2], l[3], 8, 0, TAU), P, 3), fil(g, ENCRE, 2, l[2] + 1, l[3] - 3, l[2] + 6, l[3] - 1); };
  g.save(), g.translate(o.hx, o.hy), g.rotate(o.r), bras(-1, o.mx, o.my, D), g.restore();
  const ja = jambe(-1, o.ax, o.ay, o.aq), jb = jambe(1, o.bx, o.by, o.bq);
  g.save(), g.translate(o.hx, o.hy), g.rotate(o.r);
  // The gown goes where the knees push it, and where the wind takes it.
  const [ka, kay] = inv(ja[0], ja[1]), [kb, kby] = inv(jb[0], jb[1]), av = clamp(max(ka, kb) + 13, 30, 62), ar = clamp(min(ka, kb) - 13, -58, -29) - o.pan, ha = clamp((ka > kb ? kay : kby) - 2, 12, 32) - max(0, o.leve) * 0.35, hr = 32 - o.leve - o.pan * 0.42;
  cou_(g, () => { g.moveTo(-23, EP - 7), g.quadraticCurveTo(-31, -8, ar, hr), g.quadraticCurveTo((ar + av) / 2 - 6, max(ha, hr) + 9 + 3 * sin(t * 5), av, ha), g.quadraticCurveTo(29, -8, 23, EP - 7), g.quadraticCurveTo(0, EP - 19, -23, EP - 7); }, C);
  (g.fillStyle = "rgba(60,10,60,.13)"), g.beginPath(), g.moveTo(-20, EP - 4), g.quadraticCurveTo(-28, -8, ar + 5, hr - 1), g.quadraticCurveTo((ar + av) / 2 - 20, max(ha, hr) + 4, -6, 32), g.quadraticCurveTo(-12, -10, -20, EP - 4), g.fill();
  cou_(g, () => { g.moveTo(-10, EP - 11), g.lineTo(6, -16), g.lineTo(18, EP - 10), g.closePath(); }, "#fff1d6", 2.6), fil(g, D, 9, -30, -9, 0, -3, 30, -10), fil(g, D, 7, 8, -5, 12 - o.pan * 0.5, 10, 14 - o.pan, 20 + 4 * sin(t * 6 + 1));
  g.save(), g.translate(2, -106), g.rotate(o.th);
  // (The very moment when they blink.)
  visage(g, id, 0, 0, 46, { t: v.dort ? 2.6486 : t, joie: v.mal ? -0.7 : (v.joie ?? 0.2), rond: false, oeil: v.yeux ?? 0.3 });
  if (v.dort) for (let n = 0; n < 3; n++) { const u = (t * 0.32 + n / 3 + i * 0.4) % 1; g.save(), (g.globalAlpha *= sin(PI * u)), g.translate(34 + 26 * u + 7 * sin(u * 8), -34 - 74 * u), g.rotate(0.2 * sin(u * 6)), g.scale(0.5 + 0.8 * u, 0.5 + 0.8 * u), fil(g, ENCRE, 9, -9, -10, 9, -10, -9, 10, 9, 10), fil(g, "#fffdf6", 4.5, -9, -10, 9, -10, -9, 10, 9, 10), g.restore(); }
  if (v.mal) g.save(), (g.globalAlpha *= 0.34), tache(g, "#ff5dc8", 0, 6, 44, 42), g.restore(), tache(g, "#ff9fe0", -22, 12, 5), tache(g, "#ff9fe0", 26, -4, 4), tache(g, "#ff9fe0", 8, 24, 3.5);
  if (v.masque) box(g, -30, -20, 66, 40, 17), plein(g, "#ff8a3f", 3.4), g.save(), (g.globalAlpha *= 0.72), box(g, -22, -13, 50, 25, 10), plein(g, "#a9e4ff", 2.6), g.restore(), fil(g, ENCRE, 13, 40, 8, 54, -20, 48, -52), fil(g, "#ff8a3f", 7, 40, 8, 54, -20, 48, -52);
  if (v.sueur) for (let n = 0; n < 3; n++) { const u = (t * 1.7 + n / 3) % 1; g.save(), (g.globalAlpha *= (1 - u) * min(1, v.sueur)), g.translate(-34 - 26 * u + n * 6, -30 - 22 * sin(PI * u) + 26 * u * u + n * 7), g.rotate(-0.7), cou_(g, () => { g.moveTo(0, -9), g.quadraticCurveTo(7, 1, 0, 5), g.quadraticCurveTo(-7, 1, 0, -9); }, "#a9e4ff", 2.4), g.restore(); }
  g.restore();
  if (v.sale) for (let n = 0; n < 6 * min(1, v.sale); n++) tache(g, "#ff9fe0", -26 + ((n * 23) % 54), EP + 14 + ((n * 31) % 70), 3 + (n % 3) * 2);
  v.charge?.(g), bras(1, o.nx, o.ny, C), g.restore(), g.restore();
}
/** Somebody who moves: what the legs were doing a moment ago still counts. */
export class Corps {
  ph = 0; face = 1; lance = 9; repos = 0; tour = 9;
  /** Squashed on landing; and what is carried, that comes along late. */
  ecr = new Ressort(0, 300, 0.32); bal = new Ressort(0, 80, 0.24); dernier: Os = os({}); etat = ""; de: Os = os({}); mel = 1;
  /** `vx`: in heights of the drawing a second. Says which foot has just come down. */
  avance(dt: number, vx: number, vers: number, lourd: number, w: number): number {
    const a = this.ph; this.ph += (abs(vx) * dt) / foulee(w, lourd); this.lance += dt, (this.tour += dt), (this.repos = abs(vx) < 14 ? this.repos + dt : 0);
    this.face = lerp(this.face, vers, 1 - Math.exp(-dt * 19)), abs(this.face - vers) < 0.03 && (this.face = vers), this.ecr.step(dt), (this.bal.to = clamp(-vx * 0.0019, -1, 1)), this.bal.step(dt);
    return abs(vx) > 40 && floor(this.ph * 2) !== floor(a * 2) ? 1 : 0;
  }
  /** A new pose takes a tenth of a second to become true. */
  pose(etat: string, o: Os, dt: number): Os {
    if (etat !== this.etat) (this.de = this.dernier), (this.mel = this.etat ? 0 : 1), (this.etat = etat);
    this.mel = min(1, this.mel + dt / 0.11); const r = entre(this.de, o, smooth(this.mel)); this.dernier = r; const e = this.ecr.x; return e ? { ...r, e: r.e + e } : r;
  }
}
export type Tenu = Truc;
