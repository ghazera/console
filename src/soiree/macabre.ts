// What is left of somebody, one piece at a time, in ink and flat colour. Every piece moves with what the finger has done to it. Drawn in a square, -240 to 240.
import type { Arme, Plaie, Sol } from "./affaire";
import { image } from "./maison-dessin";
import { cou_, ENCRE, eclab, fil, GRAS, mare, OS, patte, plein, SANG, SANG2, tete, tranche, tube, TR, VIANDE, teinte, gicle, type Pantin } from "./pantins";
import { abs, atan2, box, clamp, cos, disc, floor, hypot, lerp, min, PI, sin, smooth, TAU, write, type G } from "./pinceau";

const h1 = (n: number) => { const x = sin(n * 91.7 + 1.3) * 43758.5; return x - floor(x); };
export const POILS = { noir: "#1b1622", roux: "#ea6a1e", gris: "#d3d3dc" } as const;
const ongle = (g: G, x: number, y: number, a: number, c = "#ffe9dc", w = 9, h = 12) => { g.save(), g.translate(x, y), g.rotate(a), box(g, -w, -h, w * 2, h * 1.9, 7), plein(g, c, 2.4), g.restore(); };
const pli = (g: G, ...p: number[]) => fil(g, "rgba(40,15,50,.55)", 2.6, ...p);

/** A fist, cut at the wrist, that will not let go. `d`: four fingers, 0 shut, 1 open. */
export function poing(g: G, p: Pantin, d: number[], poil: keyof typeof POILS, t: number) {
  const c = p.peau, libre = min(1, d.reduce((a, b) => a + b, 0) / 4);
  g.save(), g.translate(0, 22), g.scale(0.9, 0.9), mare(g, 10, 206, 120, 3), tube(g, c, 66, 0, 176, 0, 90), tranche(g, 0, 208, 36, 17, 0, c, [[-0.3, 0], [0.34, 0.05]]);
  // The palm, then what it holds, then the fingers over it.
  cou_(g, () => { g.moveTo(-34, 118), g.quadraticCurveTo(-86, 60, -80, -34), g.quadraticCurveTo(-78, -62, -50, -62), g.lineTo(52, -62), g.quadraticCurveTo(80, -60, 82, -30), g.quadraticCurveTo(84, 60, 34, 118), g.closePath(); }, c);
  pli(g, -52, 6, -10, 34, 40, 78), pli(g, -58, -20, 0, 2, 62, -14);
  const up = -46 * smooth(libre * 1.2 - 0.2), C = POILS[poil];
  g.save(), g.translate(0, up), g.rotate(0.05 * sin(t * 2) * libre);
  for (const [w, k] of [[TR * 2 + 9, ENCRE], [9, C]] as const) for (let i = 0; i < 13; i++) { const u = i / 12 - 0.5, q = 6 * sin(t * 1.7 + i); (g.strokeStyle = k), (g.lineWidth = w), (g.lineCap = "round"), g.beginPath(), g.moveTo(-128 - 34 * abs(u) + q, -34 + u * 74), g.bezierCurveTo(-60, 4 + u * 40, 50, -6 + u * 34, 128 + 30 * h1(i) - q, 26 + u * 90 + 20 * sin(i)), g.stroke(); }
  for (let i = 0; i < 6; i++) fil(g, teinte(C, poil === "noir" ? 0.25 : 0.4), 2, -110, -34 + i * 10, 0, 10 + i * 4, 110, 0 + i * 12);
  eclab(g, 122, 34, 13, 4, 0.8), g.restore();
  for (let i = 0; i < 4; i++) {
    const o = smooth(d[i] ?? 0), x = -60 + i * 40, L = [148, 172, 164, 128][i], y = lerp(44 - abs(i - 1.4) * 6, -62 - L, o), sp = (i - 1.5) * 9 * o, tr = (o > 0.02 && o < 0.98 ? 2 * sin(t * 40 + i) : 0) + (o === 0 ? 0.7 * sin(t * 9 + i * 2) : 0);
    tube(g, c, 33, x, -52, x + sp * 0.5 + tr, (y - 52) / 2, x + sp + tr, y);
    if (o < 0.5) ongle(g, x + tr, y + 2, PI, "#ffe9dc", 9, 11), pli(g, x - 12, -20, x, -16, x + 12, -20); else for (const q of [0.36, 0.68]) pli(g, x + sp * q - 12, lerp(-52, y, q), x + sp * q, lerp(-52, y, q) + 5, x + sp * q + 12, lerp(-52, y, q));
  }
  const th = smooth(libre * 1.6), tx = lerp(-16, 132, th), ty = lerp(30, -30, th);
  tube(g, c, 36, 62, 62, lerp(74, 104, th), lerp(26, 24, th), tx, ty), th < 0.5 && ongle(g, tx - 4, ty, -PI / 2, "#ffe9dc", 9, 12), g.restore();
}
/** An eye that still looks at you. `d`: how far the splinter is out. */
export function oeil(g: G, d: number, fx: number, fy: number, t: number, iris = "#3f9ac0") {
  const R = 138, a = atan2(fy - 10, fx), k = min(46, hypot(fx, fy) * 0.32), tr = d > 0.02 && d < 1 ? 3 * sin(t * 46) : 0, bx = cos(a) * k, by = sin(a) * k;
  mare(g, 6, 176, 150, 5);
  g.save(), g.translate(tr, 0);
  for (const [w, c] of [[40, ENCRE], [32, "#e2788a"], [10, "#c23a52"]] as const) (g.strokeStyle = c), (g.lineWidth = w), (g.lineCap = "round"), g.beginPath(), g.moveTo(-96, 84), g.bezierCurveTo(-190, 120 + 10 * sin(t * 2), -120, 210, -218, 206), g.stroke();
  disc(g, 0, 10, R), plein(g, "#fffdf6", 5), g.save(), g.clip(), (g.fillStyle = "rgba(120,60,150,.16)"), disc(g, 40, 56, R * 1.1), g.fill(), (g.fillStyle = "#fffdf6"), disc(g, -26, -22, R * 0.98), g.fill();
  (g.strokeStyle = "#e0404a"), (g.lineCap = "round");
  for (let i = 0; i < 15; i++) { const q = (i / 15) * TAU + h1(i) * 0.4, l = 0.45 + 0.35 * h1(i * 3); g.lineWidth = 2 + 2.4 * h1(i * 5), g.beginPath(), g.moveTo(cos(q) * R, 10 + sin(q) * R), g.quadraticCurveTo(cos(q + 0.24) * R * 0.86, 10 + sin(q + 0.24) * R * 0.86, cos(q + 0.05) * R * l, 10 + sin(q + 0.05) * R * l), g.stroke(); }
  const r = 58 + 3 * sin(t * 3); disc(g, bx, 10 + by, r), plein(g, iris, 4.5); for (let i = 0; i < 18; i++) { const q = (i / 18) * TAU; fil(g, "rgba(20,10,50,.35)", 3, bx + cos(q) * r * 0.5, 10 + by + sin(q) * r * 0.5, bx + cos(q) * r * 0.9, 10 + by + sin(q) * r * 0.9); }
  (g.fillStyle = ENCRE), disc(g, bx, 10 + by, lerp(18, 34, min(1, d * 1.4))), g.fill(), (g.fillStyle = "#fff"), disc(g, bx - 20, by - 14, 13, 9, -0.5), g.fill(), g.restore();
  // The glass: a slice of somebody's spectacles.
  const out = smooth(d) * 178, A = -0.86, X = 62 + cos(A) * out, Y = -34 + sin(A) * out;
  if (d < 1) (g.fillStyle = SANG), disc(g, 62, -34, 21, 12, A + PI / 2), g.fill(), eclab(g, 60, -28, 13, 7, 2.4 + 2 * d);
  else gicle(g, 62, -34, A, 86, t), (g.fillStyle = SANG2), disc(g, 62, -34, 19, 9, A + PI / 2), g.fill();
  g.save(), d < 1 && (g.beginPath(), g.moveTo(62 + cos(A + PI / 2) * 200, -34 + sin(A + PI / 2) * 200), g.lineTo(62 - cos(A + PI / 2) * 200, -34 - sin(A + PI / 2) * 200), g.lineTo(62 - cos(A + PI / 2) * 200 + cos(A) * 500, -34 - sin(A + PI / 2) * 200 + sin(A) * 500), g.lineTo(62 + cos(A + PI / 2) * 200 + cos(A) * 500, -34 + sin(A + PI / 2) * 200 + sin(A) * 500), g.clip());
  g.translate(X, Y), g.rotate(A + PI / 2 + 0.05 * sin(t * 3) * d), cou_(g, () => { g.moveTo(-6, 78), g.lineTo(-40, -44), g.quadraticCurveTo(-4, -84, 44, -58), g.lineTo(20, 14), g.closePath(); }, "#bfe9f7", 4), g.save(), g.clip(), (g.fillStyle = "rgba(255,255,255,.75)"), g.beginPath(), g.moveTo(-26, -70), g.lineTo(-6, -70), g.lineTo(-18, 80), g.lineTo(-34, 60), g.fill(), (g.fillStyle = SANG), g.fillRect(-60, 26 + 8 * sin(1), 120, 60), g.restore();
  for (const [w, c] of [[15, ENCRE], [8, "#ffcf3f"]] as const) (g.strokeStyle = c), (g.lineWidth = w), g.beginPath(), g.moveTo(-46, -40), g.quadraticCurveTo(-4, -92, 54, -60), g.stroke();
  g.restore(), g.restore();
}
/** Teeth that bit. `m`: jaw; `d`: the leather tip. */
export function bouche(g: G, p: Pantin, m: number, d: number, t: number) {
  const k = 3.05; mare(g, 0, 196, 170, 8), g.save(), g.translate(0, -36), g.scale(k, k);
  tranche(g, 2, p.h * 0.98 + m * 9, 17, 6.5, 0, p.peau), tete(g, p, t, { mort: true, sang: 0.7, gueule: (x, y, w) => {
    const H = lerp(5, 21, m) + (m > 0.02 && m < 0.98 ? 0.4 * sin(t * 40) : 0), W = w * 1.35;
    box(g, x - W, y - H * 0.75, W * 2, H * 1.9, 9), plein(g, "#4a0a1c", 3), g.save(), g.clip(), (g.fillStyle = "#f07a8a"), disc(g, x, y + H * 1.05, W * 0.72, H * 0.6), g.fill();
    (g.fillStyle = "#fffbe4"), box(g, x - W, y - H * 0.75, W * 2, 7, 2), g.fill(), box(g, x - W, y + H * 1.15 - 6.5, W * 2, 8, 2), g.fill();
    for (let i = -3; i < 4; i++) fil(g, ENCRE, 1.3, x + i * W * 0.29, y - H, x + i * W * 0.29, y - H * 0.75 + 7), fil(g, ENCRE, 1.3, x + i * W * 0.29, y + H * 1.15 - 6, x + i * W * 0.29, y + H * 1.4);
    fil(g, ENCRE, 1.5, x - W, y - H * 0.75 + 7, x + W, y - H * 0.75 + 7), fil(g, ENCRE, 1.5, x - W, y + H * 1.15 - 6.5, x + W, y + H * 1.15 - 6.5), g.restore();
    // Still between the teeth.
    const u = smooth(d), X = x + 4 + u * 26, Y = y + 3 + u * 22; g.save(), u < 1 && (g.beginPath(), g.rect(x - 200, y - H * 0.75 + 3, 400, 200), g.clip()); g.translate(X, Y), g.rotate(-0.5 + u * 0.9 + 0.03 * sin(t * 5)), g.scale(1 + u * 0.55, 1 + u * 0.55), tube(g, "#3a3148", 10, 0, -9, 1, 0, 0, 11), fil(g, "#8b7ca8", 1.6, -3, -5, -2.5, 4, -3, 10), cou_(g, () => g.ellipse(0, -13, 5.6, 3, 0, 0, TAU), VIANDE, 1.8), (g.fillStyle = OS), disc(g, 0, -13, 2, 1.2), g.fill(), g.restore();
  } }), g.restore();
}
/** Nails that scratched somebody's scarf. `d`: three threads to pull. */
export function ongles(g: G, p: Pantin, d: number[], t: number) {
  const c = p.peau; mare(g, -6, 210, 130, 2), tube(g, c, 74, 0, 190, 0, 96), tranche(g, 0, 216, 40, 17, 0, c, [[-0.3, 0], [0.34, 0.05]]);
  cou_(g, () => { g.moveTo(-40, 122), g.quadraticCurveTo(-88, 70, -88, -10), g.quadraticCurveTo(-80, -44, 0, -46), g.quadraticCurveTo(84, -44, 90, -6), g.quadraticCurveTo(88, 70, 40, 122), g.closePath(); }, c);
  tube(g, c, 38, 76, 66, 128, 34, 150, -26), ongle(g, 153, -34, 0.35, "#b33a52", 12, 15);
  for (let i = 0; i < 4; i++) { const x = -66 + i * 44, L = [118, 150, 142, 104][i], sp = (i - 1.5) * 10, y = -40 - L; tube(g, c, 37, x, -26, x + sp * 0.5, -40 - L / 2, x + sp, y); for (const q of [0.4, 0.44]) pli(g, x + sp * q - 13, -30 - L * q, x + sp * q, -34 - L * q, x + sp * q + 13, -30 - L * q); ongle(g, x + sp, y - 2, 0, i < 3 ? "#8f1a30" : "#ffe3da", 13, 16); if (i < 3) (g.fillStyle = SANG), disc(g, x + sp, y - 17, 13, 6), g.fill(); }
  for (let i = 0; i < 3; i++) {
    const u = smooth(d[i] ?? 0), x = -66 + i * 44 + (i - 1.5) * 10, y = -40 - [118, 150, 142][i] - 16, ex = x + lerp(26, 190 - i * 40, u), ey = y + lerp(18, 230 + i * 20, u), f = u >= 1 ? 1 : 0;
    for (const [w, k] of [[14, ENCRE], [8, "#f02a38"]] as const) { (g.strokeStyle = k), (g.lineWidth = w), (g.lineCap = "round"), (g.lineJoin = "round"), g.beginPath(); for (let q = 0; q <= 16; q++) { const v = q / 16, on = (1 - u * 0.7) * 13 * sin(v * 22 + t * 2 + i), X = lerp(f ? ex - 60 : x, ex, v), Y = lerp(f ? ey - 14 : y, ey, v); q ? g.lineTo(X + on * 0.7, Y + on) : g.moveTo(X, Y); } g.stroke(); }
    for (const q of [-1, 0, 1]) fil(g, "#ff7a84", 2.4, ex, ey, ex + 12, ey + q * 9);
  }
}
/** A shoe with somebody still in it. `d`: tipped over. */
export function chaussure(g: G, p: Pantin, d: number, grand: boolean, t: number) {
  const k = grand ? 1.22 : 0.86, u = smooth(d), verse = clamp((d - 0.3) * 3) * clamp((0.96 - d) * 8);
  mare(g, -70, 190, 60 + 110 * clamp((d - 0.35) * 1.6), 6);
  if (d < 0.97) {
    g.save(), g.translate(20, 40 - u * 40), g.rotate(-u * 1.9), g.scale(k, k);
    tube(g, p.peau, 58, -62, -52, -66, -108), tranche(g, -66, -130, 32, 14, 0.04, p.peau), tube(g, "#fff6e0", 68, -62, -28, -64, -56);
    for (let i = 0; i < 2; i++) fil(g, "#c0323a", 7, -92, -50 + i * 15, -64, -44 + i * 15, -34, -50 + i * 15);
    cou_(g, () => { g.moveTo(-108, -26), g.quadraticCurveTo(-112, 30, -106, 62), g.lineTo(122, 62), g.quadraticCurveTo(134, 24, 96, 8), g.quadraticCurveTo(30, -4, -14, -34), g.quadraticCurveTo(-60, -14, -108, -26); }, "#4a2f7a", 4), cou_(g, () => { g.moveTo(-110, 58), g.lineTo(126, 58), g.lineTo(126, 78), g.lineTo(-40, 78), g.lineTo(-46, 92), g.lineTo(-112, 92), g.closePath(); }, "#2a1a44", 4);
    for (let i = 0; i < 3; i++) fil(g, "#ffcf3f", 6, -8 + i * 22, -24 + i * 11, 10 + i * 22, -34 + i * 11); fil(g, "rgba(255,255,255,.4)", 6, 60, 22, 92, 24, 104, 40); eclab(g, -70, 10, 15, 3, 1.2), g.restore();
  } else {
    // The sole, and what is written on it.
    g.save(), g.rotate(0.12 + 0.02 * sin(t * 2)), g.scale(k, k), cou_(g, () => { g.moveTo(-34, 168), g.bezierCurveTo(-70, 120, -34, 60, -52, 0), g.bezierCurveTo(-84, -80, -58, -168, 6, -170), g.bezierCurveTo(74, -168, 82, -78, 52, 0), g.bezierCurveTo(34, 60, 74, 130, 34, 168), g.quadraticCurveTo(0, 186, -34, 168); }, "#3a2560", 5);
    for (let i = 0; i < 6; i++) fil(g, "#6a4aa0", 7, -40 + i * 2, -122 + i * 21, 8, -132 + i * 21, 52 - i * 2, -122 + i * 21); (g.fillStyle = "#6a4aa0"), box(g, -34, 92, 68, 62, 18), g.fill(), write(g, grand ? "46" : "37", 2, 124, { size: 54, color: "#ffcf3f" }), eclab(g, 30, 40, 18, 9, 1), g.restore();
  }
  if (verse > 0) { const X = 20 - 150 * k * sin(1.2 * u + 0.35), Y = -40 - 90 * k * cos(u * 1.9), w = 34 * verse; for (const [q, c] of [[w + 9, ENCRE], [w, SANG]] as const) (g.strokeStyle = c), (g.lineWidth = q), (g.lineCap = "round"), g.beginPath(), g.moveTo(X, Y), g.bezierCurveTo(X - 40, Y + 20, -84 + 5 * sin(t * 20), 60, -84 + 4 * sin(t * 16), 184), g.stroke(); fil(g, "rgba(255,190,190,.6)", 5, X - 8, Y + 8, -92, 60, -92, 160); }
}
/** The sole of a foot, and what it walked on. */
export function pied(g: G, p: Pantin, d: number[], sol: Sol, t: number) {
  const c = p.peau, b = 2.5 * sin(t * 7) * clamp(1 - d.reduce((a, x) => a + x, 0) / 3); mare(g, 0, 214, 120, 9);
  cou_(g, () => { g.moveTo(-50, 190), g.bezierCurveTo(-88, 130, -40, 60, -78, -20), g.bezierCurveTo(-104, -90, -70, -140, 0, -140), g.bezierCurveTo(78, -140, 104, -80, 84, -14), g.bezierCurveTo(66, 60, 82, 130, 48, 190), g.quadraticCurveTo(0, 222, -50, 190); }, c, 4);
  (g.fillStyle = "rgba(220,70,90,.25)"), disc(g, 0, -82, 72, 44), g.fill(), disc(g, 0, 146, 44, 46), g.fill(); pli(g, -30, 60, 0, 48, 34, 62), pli(g, -28, 82, 0, 72, 30, 84);
  for (const [x, y, r] of [[-68, -158, 31], [-24, -178, 22], [14, -178, 20], [48, -166, 19], [78, -144, 17]] as const) disc(g, x + b, y + b * 0.4, r, r * 1.14), plein(g, c, 4), pli(g, x - r * 0.4 + b, y + r * 0.3, x + b, y + r * 0.5, x + r * 0.4 + b, y + r * 0.3);
  for (let i = 0; i < 3; i++) {
    const [x, y, a] = ([[-30, -84, -2.2], [42, -34, -0.7], [6, 132, 2.6]] as const)[i], u = smooth(d[i] ?? 0), o = u * 150, X = x + cos(a) * o, Y = y + sin(a) * o;
    (g.fillStyle = SANG), disc(g, x, y, 17, 13), g.fill(), eclab(g, x, y + 2, 9, i + 2, 1.6 + 2 * u), u >= 1 && gicle(g, x, y, -PI / 2 + (i - 1) * 0.4, 46, t, i);
    g.save(), g.translate(X, Y), g.rotate(a + PI / 2 + (u >= 1 ? 0.12 * sin(t * 2 + i) : u > 0 ? 0.04 * sin(t * 44) : 0));
    if (sol === "parquet") cou_(g, () => { g.moveTo(0, 30), g.lineTo(-15, -46), g.lineTo(-4, -84), g.lineTo(8, -62), g.lineTo(16, -92), g.lineTo(19, -34), g.closePath(); }, "#b8733a", 3.6), fil(g, "#7a4522", 3, 0, 14, -3, -60), fil(g, "#7a4522", 3, 7, 4, 9, -50);
    else if (sol === "carrelage") cou_(g, () => { g.moveTo(0, 28), g.lineTo(-38, -40), g.lineTo(-14, -78), g.lineTo(40, -52), g.closePath(); }, "#eafaff", 3.6), cou_(g, () => { g.moveTo(-3, 22), g.lineTo(-34, -38), g.lineTo(-24, -52), g.lineTo(10, -6), g.closePath(); }, "#4aa8d8", 0), fil(g, "#2f7fb0", 4, -14, -58, 24, -44);
    else cou_(g, () => { g.moveTo(-8, 26), g.lineTo(-38, -8), g.lineTo(-30, -48), g.lineTo(4, -62), g.lineTo(36, -42), g.lineTo(34, 2), g.lineTo(12, 26), g.closePath(); }, "#9a96a8", 3.6), fil(g, "#6d6880", 3.4, -20, -32, 4, -20, 12, 4), fil(g, "#cfcbdc", 4, -22, -46, 2, -54);
    g.restore();
  }
}
const BOYAUX = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + 0.5, r = 26 + 17 * Math.sqrt(i) * 1.5; return [cos(a) * r, sin(a) * r * 0.8 + 6, a] as const; });
/** Go on, put your hand in. `d`: how far each loop has been pushed. */
export function tripes(g: G, p: Pantin, d: number[], etage: 0 | 1, t: number) {
  mare(g, 0, 40, 226, 4, 0.72, SANG2);
  cou_(g, () => g.ellipse(0, 20, 178, 142, 0, 0, TAU), p.habit, 5), cou_(g, () => g.ellipse(0, 20, 158, 122, 0, 0, TAU), p.peau, 4), cou_(g, () => g.ellipse(0, 20, 142, 106, 0, 0, TAU), GRAS, 0), cou_(g, () => g.ellipse(0, 20, 130, 96, 0, 0, TAU), "#6a0a18", 4);
  // The key was swallowed.
  const libre = d.reduce((a, b) => a + b, 0) / 9, up = smooth((libre - 0.72) * 4); g.save(), g.translate(14, 6 - 60 * up), g.scale(0.7 + up, 0.7 + up), g.rotate(-0.35 * (1 - up) + 0.04 * sin(t * 3)), cle(g, etage), g.restore();
  BOYAUX.forEach(([x, y, a], i) => {
    const u = smooth(d[i] ?? 0), X = x + cos(a) * u * 150, Y = y + sin(a) * u * 112, b = 1 + 0.05 * sin(t * 2.4 + i * 1.7), q = a + 1.4 + 0.2 * sin(t * 1.3 + i), L = 46, c = ["#f08a98", "#e8707f", "#f5a0a8"][i % 3];
    for (const [w, k] of [[40 * b, ENCRE], [32 * b, c]] as const) (g.strokeStyle = k), (g.lineWidth = w), (g.lineCap = "round"), g.beginPath(), g.moveTo(X - cos(q) * L, Y - sin(q) * L), g.bezierCurveTo(X + sin(q) * 40, Y - cos(q) * 40, X - sin(q) * 40, Y + cos(q) * 40, X + cos(q) * L, Y + sin(q) * L), g.stroke();
    fil(g, "rgba(255,255,255,.55)", 6, X - cos(q) * L * 0.8 - 5, Y - sin(q) * L * 0.8 - 7, X + sin(q) * 30 - 5, Y - cos(q) * 30 - 7, X - 4, Y - 7); for (const v of [-0.55, 0.5]) fil(g, "rgba(120,20,50,.5)", 3, X + cos(q) * L * v - sin(q) * 13, Y + sin(q) * L * v + cos(q) * 13, X + cos(q) * L * v + sin(q) * 10, Y + sin(q) * L * v - cos(q) * 10);
  });
}
export function cle(g: G, etage: 0 | 1) {
  disc(g, -44, 0, 24), plein(g, "#ffcf3f", 4), disc(g, -44, 0, 10), plein(g, "#6a0a18", 3.4), box(g, -21, -6, 74, 12, 3), plein(g, "#ffcf3f", 4), box(g, 32, 4, 9, 17, 2), plein(g, "#ffcf3f", 3.4), box(g, 46, 4, 9, 22, 2), plein(g, "#ffcf3f", 3.4);
  fil(g, ENCRE, 3, -56, 18, -66, 34), g.save(), g.translate(-62, 54), g.rotate(-0.14), box(g, -46, -20, 92, 40, 7), plein(g, "#fff1d6", 4), write(g, etage ? "En bas" : "Étage", 0, 2, { size: 22, color: ENCRE }), g.restore();
}
/** What it did to the chest. The blood is wiped off by somebody else. */
export function torse(g: G, p: Pantin, m: Plaie, t: number) {
  cou_(g, () => { g.moveTo(-236, 236), g.quadraticCurveTo(-222, -90, -150, -190), g.quadraticCurveTo(-70, -236, 0, -224), g.quadraticCurveTo(70, -236, 150, -190), g.quadraticCurveTo(222, -90, 236, 236), g.closePath(); }, p.habit, 5);
  tranche(g, 0, -212, 60, 24, 0, p.peau), gicle(g, 0, -214, -PI / 2, 60, t);
  for (let i = 0; i < 3; i++) disc(g, 0, 92 + i * 52, 9), plein(g, p.col, 3.4);
  if (m === "tranche") {
    for (const [x, y, a, l] of [[-10, -40, -0.42, 150], [26, 56, -0.36, 104]] as const) { g.save(), g.translate(x, y), g.rotate(a), cou_(g, () => { g.moveTo(-l, 0), g.quadraticCurveTo(0, -46, l, 0), g.quadraticCurveTo(0, 46, -l, 0); }, p.peau, 4), cou_(g, () => { g.moveTo(-l * 0.86, 0), g.quadraticCurveTo(0, -36, l * 0.86, 0), g.quadraticCurveTo(0, 36, -l * 0.86, 0); }, GRAS, 0), cou_(g, () => { g.moveTo(-l * 0.76, 0), g.quadraticCurveTo(0, -27, l * 0.76, 0), g.quadraticCurveTo(0, 27, -l * 0.76, 0); }, "#a01228", 3), g.save(), g.clip(); for (let i = -2; i < 3; i++) box(g, i * l * 0.26 - 9, -30, 18, 60, 8), plein(g, OS, 3); g.restore(), g.restore(); }
  } else if (m === "perce") {
    for (const [x, y, r] of [[-62, -76, 34], [56, -20, 42], [-30, 72, 30]] as const) cou_(g, () => { for (let i = 0; i <= 12; i++) { const a = (i / 12) * TAU, q = r * (i % 2 ? 1.36 : 1.02); i ? g.lineTo(x + cos(a) * q, y + sin(a) * q) : g.moveTo(x + cos(a) * q, y + sin(a) * q); } }, p.peau, 4), disc(g, x, y, r * 0.94), plein(g, GRAS, 0), disc(g, x, y, r * 0.8), plein(g, "#a01228", 3), disc(g, x + 3, y + 3, r * 0.5), plein(g, "#2a0510", 3), eclab(g, x + r * 0.5, y + r * 0.9, 9, r, 3);
  } else {
    // Flattened. Everything that was inside looked for a way out.
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.2; g.save(), g.translate(0, 4), g.rotate(a), box(g, 58, -9, 74 + 26 * h1(i), 18, 8), plein(g, OS, 4), disc(g, 132 + 26 * h1(i), -7, 10), plein(g, OS, 3.4), disc(g, 132 + 26 * h1(i), 8, 10), plein(g, OS, 3.4), g.restore(); }
    cou_(g, () => { for (let i = 0; i <= 18; i++) { const a = (i / 18) * TAU, q = i % 2 ? 116 : 74 + 14 * h1(i); i ? g.lineTo(cos(a) * q, 4 + sin(a) * q * 0.9) : g.moveTo(cos(a) * q, 4 + sin(a) * q * 0.9); } }, "#8a2a6a", 4), cou_(g, () => g.ellipse(0, 4, 70, 58, 0, 0, TAU), "#a01228", 4); for (let i = 0; i < 5; i++) { const a = h1(i) * TAU; disc(g, cos(a) * 34, 4 + sin(a) * 26, 15), plein(g, ["#f08a98", "#e2394a", "#6a2a5a"][i % 3], 3); } fil(g, "rgba(255,255,255,.4)", 6, -30, -24, 0, -36, 28, -26);
  }
}
/** Somebody left it running. */
export function magneto(g: G, a: number, u: number, bruit: boolean, t: number) {
  mare(g, 30, 176, 150, 12), box(g, -206, -130, 412, 270, 26), plein(g, "#e8a23a", 5), box(g, -206, 60, 412, 80, 26), plein(g, "#b8742a", 5), box(g, -176, -108, 352, 144, 18), plein(g, "#2a1a3c", 4);
  for (const s of [-1, 1]) { const r = 46 + s * 12 * (1 - 2 * u); fil(g, ENCRE, 3, s * 88, -36), disc(g, s * 88, -36, r), plein(g, "#6b4630", 4), disc(g, s * 88, -36, 27), plein(g, "#fff1d6", 4); g.save(), g.translate(s * 88, -36), g.rotate(a); for (let i = 0; i < 3; i++) g.rotate(TAU / 3), box(g, 9, -5, 13, 10, 4), plein(g, "#2a1a3c", 0); g.restore(); }
  fil(g, "#8a5a3a", 5, -88, 12, 0, 24, 88, 12);
  for (let i = 0; i < 4; i++) box(g, -126 + i * 66, 74, 54, 44, 8), plein(g, i === 1 ? "#d0121c" : "#fff1d6", 4); g.save(), g.translate(-33, 96), patte(g, "rgba(143,10,24,.9)", -4, 4, -1.1, 0.9), g.restore();
  // What it says: a flat line, a scream, and perhaps an engine.
  box(g, 130, 74, 58, 44, 8), plein(g, "#1c3a2a", 4); for (let i = 0; i < 6; i++) { const q = u > 0.05 && u < 1 ? (bruit ? 0.5 + 0.5 * abs(sin(t * 31 + i * 2)) : u > 0.6 ? abs(sin(t * 23 + i)) : 0.12) : 0.1; (g.fillStyle = q > 0.8 ? "#ff5a4a" : "#7dffb0"), g.fillRect(137 + i * 8, 112 - 32 * q, 5, 32 * q); }
}
/** In the blue light, only blood shines. */
export function luminol(g: G, o: Arme, d: number, x: number, y: number, b: boolean, t: number) {
  (g.fillStyle = "#0d1436"), g.fillRect(-900, -900, 1800, 1800); const l = g.createRadialGradient(0, 0, 40, 0, 0, 300); l.addColorStop(0, "rgba(70,110,255,.75)"), l.addColorStop(1, "rgba(70,110,255,0)"), (g.fillStyle = l), g.fillRect(-300, -300, 600, 600);
  for (let i = 0; i < 9; i++) { const a = i * 2.3, r = 170 + 50 * h1(i); (g.fillStyle = `rgba(90,240,255,${0.85 * clamp(d * 3 - i * 0.2)})`), disc(g, cos(a) * r, sin(a) * r * 0.86, 5 + 9 * h1(i * 3)), g.fill(); }
  arme(g, o, 0, 0, 330, -0.3, t);
  if (b) { g.save(), g.translate(x + 42, y + 34), g.rotate(-0.25); for (let i = 0; i < 14; i++) { const u = (i / 14 + t * 2.4) % 1; (g.fillStyle = `rgba(170,240,255,${0.75 * (1 - u)})`), disc(g, -42 - u * 90, -34 - u * 14 + (h1(i) - 0.5) * 90 * u, 3 + 9 * u), g.fill(); } box(g, -20, 4, 44, 96, 10), plein(g, "#e8f6ff", 4), box(g, -36, -44, 52, 26, 6), plein(g, "#ff5a4a", 4), box(g, -8, -20, 20, 26, 3), plein(g, "#ff5a4a", 4), box(g, -14, 34, 32, 40, 4), plein(g, "#3f7fe0", 3), g.restore(); }
}
/** One of the twelve. */
export function arme(g: G, o: Arme, x: number, y: number, r: number, a = 0, t = 0, sang = false) {
  const i = image(`crime-${sang ? "a" : "p"}-${o}`) ?? image(`crime-a-${o}`); g.save(), g.translate(x, y), g.rotate(a + (o === "tronconneuse" || o === "scie" ? 0.012 * sin(t * 60) : 0)), i ? g.drawImage(i, -r / 2, -r / 2, r, r) : (box(g, -r * 0.3, -r * 0.06, r * 0.6, r * 0.12, 6), plein(g, "#c8d0dc")), g.restore();
}
/** Scratched off with a finger. */
export class Voile {
  c = document.createElement("canvas"); g = this.c.getContext("2d")!; cases = new Set<number>(); private de: [number, number] | null = null; n: number;
  constructor(peins: (g: G) => void, n = 480) { (this.n = n), (this.c.width = this.c.height = n), this.g.save(), this.g.translate(n / 2, n / 2), this.g.scale(n / 480, n / 480), peins(this.g), this.g.restore(), (this.g.globalCompositeOperation = "destination-out"), (this.g.lineCap = "round"); }
  leve() { this.de = null; }
  frotte(x: number, y: number, r = 40) {
    const k = this.n / 480, q = this.de ?? [x, y], g = this.g; (g.lineWidth = r * 2 * k), g.beginPath(), g.moveTo((q[0] + 240) * k, (q[1] + 240) * k), g.lineTo((x + 240) * k, (y + 240) * k + 0.01), g.stroke();
    for (let u = 0; u <= 1; u += 0.25) { const X = lerp(q[0], x, u), Y = lerp(q[1], y, u); for (let i = -4; i < 4; i++) for (let j = -4; j < 4; j++) hypot(i * 40 + 20 - X, j * 40 + 20 - Y) < r + 10 && this.cases.add(i * 100 + j); }
    this.de = [x, y];
  }
  /** Of the middle, how much is clean. */
  get part() { return min(1, this.cases.size / 46); }
  dessine(g: G, a = 1) { a > 0.01 && ((g.globalAlpha *= a), g.drawImage(this.c, -240, -240, 480, 480), (g.globalAlpha /= a)); }
}
