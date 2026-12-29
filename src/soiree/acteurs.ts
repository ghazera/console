// The people of the manor, with bones: knees that bend, a back that leans, feet that stay where they are put. How they creep up, strike, shake and laugh.
import { chute, course, entre, foulee, main, repos, type Os } from "./abri-corps";
import { cou_, ENCRE, eclab, fil, gicle, haut, patte, tete, tranche, tube, type Pantin, type Pose } from "./pantins";
import { abs, clamp, cos, disc, hypot, lerp, max, min, PI, sin, smooth, sqrt, type G } from "./pinceau";

export interface Role extends Omit<Pose, "vers" | "marche" | "bras" | "main" | "force"> { /** Turned: -1..1. */ vers?: number; z?: number; ombre?: boolean; /** Held in the near hand, along the forearm. */ tient?: (g: G) => void; /** In front of everything but the near arm. */ devant?: (g: G) => void; /** The head hangs. */ penche?: number; /** Nothing to show where something is missing. */ muet?: boolean; /** Legs, and nobody on them. */ seules?: boolean }
const TORSE = -62, EPX = 17, CUISSE = 36.5, BRAS = 34;
const plier = (x0: number, y0: number, x1: number, y1: number, l: number, s: number): [number, number, number, number] => { const dx = x1 - x0, dy = y1 - y0, d = max(1, hypot(dx, dy)), u = min(1, (2 * l) / d), X = x0 + dx * u, Y = y0 + dy * u, D = d * u, h = sqrt(max(0, l * l - (D * D) / 4)) * s; return [(x0 + X) / 2 + (dy / d) * h, (y0 + Y) / 2 - (dx / d) * h, X, Y]; };
const membre = (g: G, c: string, w: number, x0: number, y0: number, [kx, ky, x1, y1]: [number, number, number, number]) => tube(g, c, w, x0, y0, 2 * kx - (x0 + x1) / 2, 2 * ky - (y0 + y1) / 2, x1, y1);
/** Feet at x, y. */
export function acteur(g: G, p: Pantin, x: number, y: number, k: number, t: number, o: Os, v: Role = {}) {
  const q = haut(p) / 236, W = 25 * (p.gros ?? 1), f0 = v.vers ?? 1, f = abs(f0) < 0.16 ? (f0 < 0 ? -0.16 : 0.16) : f0, z = v.z ?? 0, sans = v.sans ?? [], c = cos(o.r), s = sin(o.r), E = TORSE * q, hx = o.hx * q, hy = o.hy * q;
  g.save(), g.translate(x, y), (g.lineJoin = g.lineCap = "round"); if (v.ombre !== false) { const a = 1 / (1 + max(0, z) / 110); (g.fillStyle = `rgba(20,8,40,${0.32 * a})`), disc(g, 0, 0, W * 1.8 * k * a, 9 * k * a), g.fill(); }
  g.translate(0, -z), g.scale(k * f * (1 - o.e * 0.6), k * (1 + o.e));
  const rep = (X: number, Y: number): [number, number] => [hx + X * c - Y * s, hy + X * s + Y * c], inv = (X: number, Y: number): [number, number] => { const a = X - hx, b = Y - hy; return [a * c + b * s, -a * s + b * c]; };
  const jambe = (n: -1 | 1, X: number, Y: number, a: number) => {
    const [x0, y0] = rep(n * W * 0.4, 0); if (n > 0 && sans.includes("jambe")) { tranche(g, x0, y0 + 14, 12, 7, 0, p.bas), gicle(g, x0, y0 + 18, PI / 2, 40, t); return [x0, y0, x0, y0] as const; }
    const l = plier(x0, y0, X * q, Y * q, CUISSE * q, 1); membre(g, p.robe ? p.peau : p.bas, p.robe ? 9 : 14, x0, y0, l);
    g.save(), g.translate(l[2], l[3]), g.rotate(a), cou_(g, () => { g.moveTo(-9, 9), g.lineTo(-8, -5), g.quadraticCurveTo(4, -7, 10, -1), g.quadraticCurveTo(24, 0, 23, 9), g.closePath(); }, "#241a2e", 3), g.restore(); return l;
  };
  const bras = (n: -1 | 1, X: number, Y: number) => {
    const ex = n * W * 0.74, ey = E + 13; if (v.seules || (v.muet && sans.includes("bras"))) return; if (n > 0 && sans.includes("bras")) return void (tranche(g, ex + 4, ey + 2, 10, 12, 0.2, p.habit), gicle(g, ex + 8, ey, -0.5, 60, t));
    const l = plier(ex, ey, (X - n * EPX) * q + ex, Y * q * 1.1 + 2, BRAS * q, -1), a = Math.atan2(l[3] - l[1], l[2] - l[0]), M = p.acc === "gants" ? p.gant! : p.peau; membre(g, p.habit, 13, ex, ey, l);
    if (n > 0 && sans.includes("main")) return void (tranche(g, l[2], l[3], 8, 7, a, p.peau), gicle(g, l[2], l[3], a, 44, t));
    if (n > 0 && v.tient) g.save(), g.translate(l[2] + cos(a) * 8, l[3] + sin(a) * 8), g.rotate(a + PI / 2), v.tient(g), g.restore();
    if (p.acc === "gants") tube(g, M, 11, lerp(l[0], l[2], 0.45), lerp(l[1], l[3], 0.45), l[2], l[3]); patte(g, M, l[2], l[3], a, 1, n > 0 && v.tient ? 1 : 0);
  };
  g.save(), g.translate(hx, hy), g.rotate(o.r), bras(-1, o.mx, o.my), g.restore();
  const ja = jambe(-1, o.ax, o.ay, o.aq), jb = jambe(1, o.bx, o.by, o.bq); g.save(), g.translate(hx, hy), g.rotate(o.r); if (v.seules) return void (tranche(g, 0, 0, W * 0.8, 9, 0, p.peau), gicle(g, 0, -4, -PI / 2, 60, t), g.restore(), g.restore());
  if (p.robe) {
    const [ka, kay] = inv(ja[0], ja[1]), [kb, kby] = inv(jb[0], jb[1]), av = clamp(max(ka, kb) + 14, W * 1.15, W * 2.5), ar = clamp(min(ka, kb) - 14, -W * 2.4, -W * 1.15) - o.pan * 0.8, bas = 34 * q, ha = clamp((ka > kb ? kay : kby) + 4, 10, bas) - max(0, o.leve) * 0.3, hr = bas - o.leve * 0.8 - o.pan * 0.35;
    cou_(g, () => { g.moveTo(-W * 0.72, E), g.quadraticCurveTo(-W * 0.66, -10, ar, hr), g.quadraticCurveTo((ar + av) / 2 - 5, max(ha, hr) + 10 + 3 * sin(t * 5), av, ha), g.quadraticCurveTo(W * 0.66, -10, W * 0.72, E), g.quadraticCurveTo(0, E - 12, -W * 0.72, E); }, p.habit);
    (g.fillStyle = "rgba(40,10,60,.15)"), g.beginPath(), g.moveTo(-W * 0.6, E + 4), g.quadraticCurveTo(-W * 0.54, -8, ar + 5, hr - 1), g.lineTo(-W * 0.2, bas), g.quadraticCurveTo(-W * 0.3, -10, -W * 0.6, E + 4), g.fill();
  } else { const G_ = (p.gros ?? 1) - 1; cou_(g, () => { g.moveTo(-W * 0.8, E + 2), g.bezierCurveTo(-W * (0.92 + 0.35 * G_), E + 30, -W * (0.72 + 0.8 * G_), 0, -W * 0.72, 10), g.lineTo(W * 0.72, 10), g.bezierCurveTo(W * (0.72 + 0.8 * G_), 0, W * (0.92 + 0.35 * G_), E + 30, W * 0.8, E + 2), g.quadraticCurveTo(0, E - 12, -W * 0.8, E + 2); }, p.habit), (g.fillStyle = "rgba(40,10,60,.15)"), g.beginPath(), g.moveTo(-W * 0.72, E + 4), g.quadraticCurveTo(-W * 0.9, -20, -W * 0.64, 8), g.lineTo(-W * 0.2, 8), g.quadraticCurveTo(-W * 0.4, -20, -W * 0.72, E + 4), g.fill(); }
  if (p.plus === "blouse") fil(g, ENCRE, 2.4, 3, E + 8, 5, p.robe ? 16 : 6), cou_(g, () => { g.moveTo(-11, E - 4), g.lineTo(2, E + 20), g.lineTo(13, E - 4); }, p.col, 2.6);
  if (p.plus === "tablier") { cou_(g, () => { g.moveTo(-W * 0.5, E + 12), g.lineTo(W * 0.5, E + 12), g.lineTo(W * 0.82, 24), g.lineTo(-W * 0.82, 24), g.closePath(); }, p.robe ? "#fdf6e8" : p.col, 2.8); if (!p.robe) (g.fillStyle = "rgba(60,0,10,.35)"), disc(g, 6, E + 44, 12, 9), g.fill(), disc(g, -10, E + 60, 7, 5), g.fill(); }
  if (p.plus === "noeud") for (const n of [-1, 1]) cou_(g, () => { g.moveTo(3, E + 4), g.lineTo(3 + n * 15, E - 5), g.lineTo(3 + n * 15, E + 13), g.closePath(); }, "#e2394a", 2.6);
  if (p.plus === "bijoux") for (let i = -3; i < 4; i++) cou_(g, () => g.arc(i * 7 + 2, E + 12 - i * i * 1.3, 4, 0, 7), p.col, 2);
  if (v.sang) eclab(g, W * 0.1, E + 34, 20 * v.sang, 3, 1.2), eclab(g, -W * 0.4, -4, 12 * v.sang, 8, 0.8);
  if (!sans.includes("tete")) {
    tube(g, p.peau, 13, 1, E + 2, 2 + 8 * sin(o.th), E - 14);
    if (p.acc === "foulard") cou_(g, () => { g.moveTo(-19, E - 7), g.quadraticCurveTo(2, E + 9, 22, E - 7), g.quadraticCurveTo(26, E + 5, 14, E + 11), g.quadraticCurveTo(0, E + 15, -16, E + 8), g.quadraticCurveTo(-24, E + 2, -19, E - 7); }, "#e8222e"), cou_(g, () => { const w = o.pan; g.moveTo(-12, E + 6), g.quadraticCurveTo(-20 - w * 0.7, E + 26 - w * 0.4, -17 - w * 1.5 + 3 * sin(t * 6), E + 40 - w), g.lineTo(-5 - w * 1.2, E + 38 - w * 0.6), g.quadraticCurveTo(-6, E + 24, -1, E + 8); }, "#e8222e", 3);
    g.save(), g.translate(3, E - 8), g.rotate(o.th + (v.penche ?? 0) + (v.ivre ? 0.09 * sin(t * 1.5) : 0)), g.translate(0, -6 - p.h * 0.94), tete(g, p, t, v as Pose), g.restore();
  } else if (!v.muet) tranche(g, 1, E - 5, 13, 8, 0, p.peau), gicle(g, 1, E - 6, -PI / 2 + 0.2, 70, t, 1), gicle(g, 1, E - 6, -PI / 2 - 0.35, 56, t, 5);
  v.devant?.(g), bras(1, o.nx, o.ny), g.restore(), g.restore();
}
/** Nobody yet: a cloak, two eyes, all the teeth. With the same bones. */
export function silhouette(g: G, x: number, y: number, k: number, t: number, o: Os, v: Role = {}) {
  const N = "#0d0616", q = 1.2, hx = o.hx * q, hy = o.hy * q; g.save(), g.translate(x, y - (v.z ?? 0)), g.scale(k * (v.vers ?? 1), k * (1 + o.e)), (g.lineJoin = g.lineCap = "round"), (g.strokeStyle = N);
  for (const [X, Y] of [[o.ax, o.ay], [o.bx, o.by]]) (g.lineWidth = 17), g.beginPath(), g.moveTo(hx, hy), g.lineTo(X * q, Y * q), g.lineTo(X * q + 14, Y * q + 5), g.stroke();
  g.translate(hx, hy), g.rotate(o.r); const bras = (n: number, X: number, Y: number) => { const l = plier(n * 22, TORSE * q + 12, X * q, Y * q * 1.1, 42, -1); (g.strokeStyle = N), (g.lineWidth = 17), g.beginPath(), g.moveTo(n * 20, TORSE * q + 12), g.lineTo(l[0], l[1]), g.lineTo(l[2], l[3]), g.stroke(); return l; };
  bras(-1, o.mx, o.my), (g.fillStyle = N), g.beginPath(), g.moveTo(-62 - o.pan, 62); for (let i = 1; i <= 9; i++) g.lineTo(-62 - o.pan + ((124 + o.pan) * i) / 9, (i % 2 ? 50 : 66) + 4 * sin(t * 6 + i)); g.bezierCurveTo(58, -20, 52, -80, 32, TORSE * q - 6), g.quadraticCurveTo(26, TORSE * q - 88, 2, TORSE * q - 92), g.quadraticCurveTo(-24, TORSE * q - 88, -32, TORSE * q - 6), g.bezierCurveTo(-52, -80, -58, -20, -62 - o.pan, 62), g.fill(), (g.strokeStyle = "rgba(160,120,255,.4)"), (g.lineWidth = 3), g.stroke();
  g.save(), g.translate(2, TORSE * q - 44), g.rotate(o.th); for (const s of [-1, 1]) (g.fillStyle = "#fff"), disc(g, s * 14 + 4, -4, 10, 11), g.fill(), (g.fillStyle = "#e2101c"), disc(g, s * 14 + 7, -3, 3.6), g.fill(); g.beginPath(), g.moveTo(-18, 20), g.quadraticCurveTo(6, 42, 30, 16), g.quadraticCurveTo(6, 58, -18, 20), (g.fillStyle = "#fff"), g.fill(); for (let i = -1; i < 4; i++) fil(g, N, 2.4, -4 + i * 8, 20, -3 + i * 8, 48); g.restore();
  const l = bras(1, o.nx, o.ny), a = Math.atan2(l[3] - l[1], l[2] - l[0]); if (v.tient) g.save(), g.translate(l[2] + cos(a) * 8, l[3] + sin(a) * 8), g.rotate(a + PI / 2), v.tient(g), g.restore(); g.restore();
}
// --- What they do with it -------------------------------------------------------------------------------
const mains = (o: Os, a: [number, number], b: [number, number]): Os => { const [mx, my] = main(a[0], a[1], -1), [nx, ny] = main(b[0], b[1], 1); return { ...o, mx, my, nx, ny }; };
/** On tiptoe, knees very high, hands like a rat. */
export const sournois = (ph: number): Os => { const o = course(ph, 0.3), b = sin(ph * 4 * PI); return mains({ ...o, hx: -4, hy: -64 + 4 * b, r: 0.42, ay: o.ay * 1.9 + 7, by: o.by * 1.9 + 7, aq: o.aq + 0.3, bq: o.bq + 0.3, th: -0.34 + 0.05 * b, pan: 4 }, [1.1 + 0.1 * b, 1.5], [0.7 - 0.1 * b, 1.7]); };
export const pasSournois = foulee(0.3);
/** Up and back, on the toes. */
export const leve = (u: number, t: number): Os => { const k = smooth(u), v = 0.02 * sin(t * 40) * k, o = repos(t); return entre(o, mains({ ...o, hx: -9, hy: -82, r: -0.24 + v, ax: -30, ay: -9, aq: 0.35, bx: 27, by: -9, bq: -0.2, th: 0.16, e: 0.07 }, [1.3, 0.3], [-2.75 + v, -0.35]), k); };
/** And down, with all the weight. */
export const abat = (t: number): Os => { const o = repos(t); return mains({ ...o, hx: 17, hy: -57, r: 0.6, ax: -42, ay: -8, aq: 0.6, bx: 48, by: -8, bq: 0, th: -0.3, e: -0.05, pan: 14 }, [-1.5, 0.3], [0.85, 0.2]); };
/** Once: the wind-up, the blow, the hold. `u` over the whole of it. */
export const coup = (u: number, t: number): Os => (u < 0.5 ? leve(u / 0.4, t) : u < 0.6 ? entre(leve(1, t), abat(t), smooth((u - 0.5) / 0.08)) : entre(abat(t), repos(t), smooth((u - 0.78) / 0.22)));
/** Knees together, hands on the cheeks. */
export const peur = (t: number, k = 1): Os => { const v = 1.5 * sin(t * 43) * k; return { ...repos(t), hx: -5 + v, hy: -70, r: -0.14, ax: -9, ay: -8, aq: -0.1, bx: 9, by: -8, bq: 0.2, mx: -27 + v, my: -91, nx: 33 - v, ny: -89, th: 0.02 * sin(t * 50), e: 0.03, pan: 0 }; };
/** The head thrown back, the shoulders going up and down. */
export const rire = (t: number): Os => { const b = abs(sin(t * 9)); return mains({ ...repos(t), hx: -5, hy: -72 - 4 * b, r: -0.18 + 0.05 * b, th: 0.28, e: 0.03 * b }, [0.9, 1.5], [0.3 + 0.1 * b, 0.3]); };
/** Both hands out in front, pushing or holding. */
export const pousse = (t: number, f = 1): Os => { const o = repos(t); return { ...o, hx: 8 + 9 * f, hy: -66, r: 0.34, ax: -40, ay: -8, aq: 0.5, bx: 32, by: -8, mx: 48, my: -48 + 2 * sin(t * 30) * f, nx: 58, ny: -40 + 2 * sin(t * 30 + 1) * f, th: -0.2, e: 0.01 }; };
/** Hands behind the back, looking elsewhere. */
export const innocent = (t: number): Os => ({ ...repos(t), mx: -36, my: -8, nx: -24, ny: -4, r: -0.08, th: -0.3 + 0.06 * sin(t * 3), hy: -76 + 3 * abs(sin(t * 4)) });
/** Turning a handle. */
export const tourne = (a: number, t: number): Os => { const o = repos(t); return { ...o, hx: 8 + 4 * cos(a), hy: -70 + 4 * sin(a), r: 0.22 + 0.08 * sin(a), ax: -30, bx: 34, nx: 62 + 15 * cos(a), ny: -26 + 15 * sin(a), mx: 34, my: -26, th: -0.1 }; };
export const titube = (t: number, k = 1): Os => { const a = sin(t * 5), o = course(t * 0.9, 0.2); return mains({ ...o, r: 0.2 * a * k, hx: 10 * a * k, th: -0.3 * a * k }, [-1.4 + 0.5 * a, 0.4], [1.4 + 0.5 * a, 0.4]); };
export { chute, course, entre, foulee, repos, type Os };
/** The host. He is found dead every time; one ends up getting used to it. */
export const LECORPS: Pantin = { peau: "#efc9ae", poil: "#6a5648", coupe: "couronne", habit: "#8a1f3c", bas: "#5a1430", col: "#ffcf3f", l: 36, h: 48, m: 0.5, nez: 17, grand: true, robe: true, barbe: "moustache", sourcil: 1.1, vieux: 0.6, plus: "noeud" };
/** He holds cards, and trays, and his tongue. */
export const SERVANT: Pantin = { peau: "#e8ddd0", poil: "#2a2430", coupe: "gomina", habit: "#221c30", bas: "#17131f", col: "#f4efe6", l: 30, h: 54, m: 0.45, nez: 22, grand: true, sourcil: 0.5, vieux: 1, plus: "noeud", acc: "gants", gant: "#fffdf6" };
