// The table where they fight, as a cartoon: ink around everything, things that stretch, squash, fly off and explode. And whatever runs down the middle.
import { type Bataille, type Balle, type Camp, type Carte, CHUTE, FICHES, HAUT, LARGE, PONTS, RIVE, type Pion, type Tour, type Zone } from "./bataille";
import { marcelRond } from "./arsenal";
import { bouffee, colle, combattant, cuit, eclats, etoile, image, mot, planche, pouf } from "./encrage";
import { cou_, ENCRE, fil, plein, teinte } from "./pantins";
import { miam } from "./pictos";
import { abs, atan2, back, box, clamp, cos, disc, floor, hypot, lerp, max, min, PI, sin, smooth, TAU, write, type G } from "./pinceau";
import { tete } from "./tetes";
import type { Mode, Tete } from "./textes";
import { forme, pave, rond, toileDe } from "./traits";
import type { Famille } from "./troupes";

export const U = 82, V = 73, OX = 62, OY = 118;
export const X = (x: number) => OX + x * U, Y = (y: number) => OY + y * V;
export interface Effet { k: string; x: number; y: number; de: number; camp: Camp; c?: Carte; dx?: number; s: number }
export const CAMPS = ["#ff5d8f", "#35b6ff"] as const;
export const TABLES: Record<Mode, { sol: [string, string, string]; bord: string; eau: [string, string, string]; pont: [string, string]; voie: string }> = {
  verre: { sol: ["#c57f49", "#b87241", "#d18d56"], bord: "#7a3f22", eau: ["#f0a020", "#ffc94a", "#fffbe8"], pont: ["#f2dcb4", "#d9ba86"], voie: "#dc9c64" },
  nuage: { sol: ["#6f9f78", "#64936e", "#7cac84"], bord: "#33563f", eau: ["#8a6cc0", "#b69ae2", "#f4ecff"], pont: ["#fffaf0", "#e2d5bd"], voie: "#8ab891" },
  eau: { sol: ["#d9eef2", "#c6e2e9", "#eaf8fa"], bord: "#5a9bb0", eau: ["#2ea4e2", "#7ccff6", "#ffffff"], pont: ["#ffb6cb", "#ea8aa8"], voie: "#f6fdff" },
};
const alea = (n: number) => { const s = sin(n * 127.1) * 43758.5; return s - floor(s); };
const bord = (t: number, c: number) => (k: number) => 9 * sin(k * 1.1 + c) + 3 * sin(k * 2.3 + t);
const rive = (g: G, w: number, t = 0) => { const a = bord(t, 0), b = bord(t, 2); g.beginPath(); for (let k = 0; k <= 22; k++) g.lineTo(X(RIVE) - w + a(k * 0.8), OY - 24 + (k / 22) * (HAUT * V + 48)); for (let k = 22; k >= 0; k--) g.lineTo(X(RIVE) + w + b(k * 0.8), OY - 24 + (k / 22) * (HAUT * V + 48)); g.closePath(); };
const FONDS: Record<string, HTMLCanvasElement> = {};
/** Whatever was left on the table before the war. */
const reste = (g: G, m: Mode, i: number) => colle(g, cuit(`r.${m}.${i}`, 170, 170, 85, 85, 1.2, 1, (q) => {
  if (m === "verre") i === 0 ? (rond(q, "#e8d9bd", 0, 0, 66), rond(q, "#fff6e2", -2, -3, 58), (q.strokeStyle = "#c9472f"), (q.lineWidth = 6), disc(q, -2, -3, 46), q.stroke(), (rond(q, "#7d9a34", -2, -3, 24, 20), rond(q, "#a9c455", -7, -8, 12, 9), rond(q, "#d9352f", 12, 3, 7))) : i === 1 ? (rond(q, "#f7d72f", 0, 0, 50), rond(q, "#fff7b0", 0, 0, 42), [0, 1, 2, 3, 4, 5, 6].forEach((k) => (q.save(), q.rotate(k * 0.898), forme(q, "#ffe04a", 0, -5, 11, -36, -11, -36), q.restore()))) : i === 2 ? (rond(q, "#c22f3f", 0, 0, 36), rond(q, "#e8596a", -4, -5, 27), rond(q, "#c22f3f", -4, -5, 17)) : [0, 1, 2].forEach((k) => miam(q, "cacahuete", -34 + k * 34, 14 * sin(k * 3), 24, k));
  else if (m === "nuage") i === 0 ? (rond(q, "#4a5564", 0, 0, 66), rond(q, "#6b7889", -3, -4, 58), rond(q, "#2c3440", 0, 0, 44), [0, 1, 2].forEach((k) => (q.save(), q.rotate(k * 2.1), pave(q, "#fffaf0", 18, -6, 34, 12, 4), pave(q, "#ff9a3a", 14, -6, 8, 12, 3), q.restore()))) : i === 1 ? (pave(q, "#ff5a3c", -52, -34, 104, 68, 8), pave(q, "#ffd35a", -44, -26, 88, 20, 4), pave(q, "#fff", -44, 2, 88, 22, 3)) : i === 2 ? (pave(q, "#2fa8e0", -17, -48, 34, 88, 10), pave(q, "#c9ced6", -17, -52, 34, 20, 4), rond(q, "#ff3b4e", 6, -54, 9)) : [0, 1, 2, 3, 4].forEach((k) => rond(q, k % 2 ? "#5fae45" : "#4a8f38", 30 * cos(k * 1.26), 22 * sin(k * 1.26), 21));
  else i === 0 ? (rond(q, "#ffd84a", 0, 6, 54, 40), rond(q, "#ffe27a", -6, 0, 44, 30), rond(q, "#ffd84a", 34, -30, 25), forme(q, "#ff8a2f", 54, -38, 78, -28, 54, -20), rond(q, "#1a0d24", 40, -36, 5)) : i === 1 ? (pave(q, "#ff9ab8", -44, -26, 88, 54, 24), pave(q, "#ffc4d6", -38, -22, 60, 26, 13)) : i === 2 ? (pave(q, "#5fd0b0", -9, -60, 18, 104, 8), pave(q, "#fff", -15, -64, 30, 32, 5)) : [0, 1, 2, 3, 4].forEach((k) => rond(q, "#fff", 34 * cos(k * 1.26), 24 * sin(k * 1.26), 23));
}, 6), 0, 0, 0, 1);
function table(m: Mode): HTMLCanvasElement {
  return (FONDS[m] ??= toileDe(1600, 900, (g) => {
    const T = TABLES[m], x0 = OX - 30, y0 = OY - 24, w = LARGE * U + 60, h = HAUT * V + 48;
    const l = g.createLinearGradient(0, 0, 0, 900); l.addColorStop(0, "#2a1244"), l.addColorStop(1, "#3d1a4a"), (g.fillStyle = l), g.fillRect(0, 0, 1600, 900);
    box(g, x0 - 12, y0 + 14, w + 24, h + 14, 46), (g.fillStyle = teinte(T.bord, -0.45)), g.fill(), box(g, x0 - 12, y0 - 10, w + 24, h + 18, 46), plein(g, T.bord, 9);
    g.save(), box(g, x0, y0, w, h, 34), g.clip();
    if (m === "eau") { for (let y = 0; y < 12; y++) for (let x = 0; x < 22; x++) (g.fillStyle = T.sol[(x + y) % 2 ? 0 : 2]), g.fillRect(x0 + x * 72, y0 + y * 72, 72, 72); (g.strokeStyle = "rgba(60,130,150,.34)"), (g.lineWidth = 4); for (let i = 0; i < 24; i++) g.beginPath(), g.moveTo(x0 + i * 72, y0), g.lineTo(x0 + i * 72, y0 + h), g.moveTo(x0, y0 + i * 72), g.lineTo(x0 + w, y0 + i * 72), g.stroke(); }
    else if (m === "nuage") {
      // The rug, and what the rug has seen.
      for (let y = 0; y < 9; y++) for (let x = 0; x < 17; x++) { const X_ = x0 + x * 96, Y_ = y0 + y * 96; (g.fillStyle = T.sol[(x + y) % 2 ? 1 : 2]), g.fillRect(X_, Y_, 96, 96), (g.strokeStyle = "rgba(20,50,30,.24)"), (g.lineWidth = 5), g.beginPath(), (x + y) % 2 ? (g.moveTo(X_ + 48, Y_ + 14), g.lineTo(X_ + 82, Y_ + 48), g.lineTo(X_ + 48, Y_ + 82), g.lineTo(X_ + 14, Y_ + 48), g.closePath()) : g.arc(X_ + 48, Y_ + 48, 17, 0, TAU), g.stroke(); }
      for (let i = 0; i < 260; i++) fil(g, "rgba(20,50,30,.16)", 4, x0 + alea(i) * w, y0 + alea(i + 400) * h, x0 + alea(i) * w + 9, y0 + alea(i + 400) * h + 5);
    } else for (let y = 0; y < 9; y++) {
      (g.fillStyle = T.sol[y % 3]), g.fillRect(x0, y0 + y * 88, w, 88), fil(g, "rgba(40,14,40,.42)", 5, x0, y0 + y * 88, x0 + w, y0 + y * 88);
      const c = alea(y * 7) * w * 0.8 + 120; fil(g, "rgba(40,14,40,.42)", 5, x0 + c, y0 + y * 88, x0 + c, y0 + y * 88 + 88);
      for (let i = 0; i < 6; i++) { const x = x0 + alea(y * 9 + i) * w, v = y0 + y * 88 + 16 + 56 * alea(y + i * 5); fil(g, "rgba(50,16,40,.2)", 4, x, v, x + 60, v + 7 * sin(i * 3), x + 90 + 90 * alea(i * 3 + y), v); }
    }
    // Whose side it is, at a glance.
    for (const c of [0, 1] as const) (g.globalCompositeOperation = "color"), (g.fillStyle = c ? "rgba(58,140,214,.72)" : "rgba(226,74,96,.6)"), g.fillRect(c ? 800 : 0, 0, 800, 900), (g.globalCompositeOperation = "source-over"), (g.fillStyle = c ? "rgba(40,120,230,.16)" : "rgba(255,90,120,.14)"), g.fillRect(c ? 800 : 0, 0, 800, 900);
    // Two roads.
    const voies = () => { g.beginPath(); for (const p of PONTS) g.roundRect ? g.roundRect(X(2.1), Y(p) - 42, U * 13.8, 84, 40) : g.rect(X(2.1), Y(p) - 42, U * 13.8, 84); };
    voies(), (g.strokeStyle = "rgba(40,14,40,.3)"), (g.lineWidth = 7), g.stroke(), (g.globalAlpha = 0.72), (g.fillStyle = T.voie), voies(), g.fill(), (g.globalAlpha = 1);
    for (const p of PONTS) for (let i = 0; i < 26; i++) (g.fillStyle = "rgba(40,14,40,.13)"), disc(g, X(2.6) + i * 43 + 9 * sin(i * 3), Y(p) - 22 + 44 * alea(i + p), 9, 5, i), g.fill();
    for (const [i, x, y, a, k] of [[0, 6.3, 5, -0.3, 0.92], [1, 12, 5.1, 0.5, 0.86], [2, 7.4, 9.5, 0.2, 0.74], [3, 11.4, 0.42, -0.2, 0.62], [2, 15.6, 5.2, 0.9, 0.55], [3, 4.4, 5.6, 0.4, 0.48]] as const) g.save(), g.translate(X(x), Y(y)), g.rotate(a), g.scale(k, k), reste(g, m, i), g.restore();
    rive(g, 78), (g.fillStyle = "rgba(40,14,40,.28)"), g.fill(), rive(g, 64), plein(g, T.eau[0], 8);
    g.restore(), box(g, x0, y0, w, h, 34), (g.strokeStyle = ENCRE), (g.lineWidth = 8), g.stroke();
  }));
}
const pont = (g: G, m: Mode, y: number) => colle(g, cuit(`p.${m}`, 230, 140, 115, 70, 1.2, 1, (q) => { const T = TABLES[m]; pave(q, T.pont[1], -98, -44, 196, 98, 10); for (let k = 0; k < 8; k++) pave(q, k % 2 ? T.pont[0] : teinte(T.pont[0], -0.09), -98 + k * 24.5, -48, 23, 90, 4); for (const s of [-52, 46]) pave(q, T.pont[1], -104, s, 208, 12, 6), pave(q, teinte(T.pont[1], 0.3), -100, s + 1, 200, 4, 2); }, 6, 0), 0, X(RIVE), y, 1);
function riviere(g: G, m: Mode, t: number) {
  const T = TABLES[m]; g.save(), rive(g, 60), g.clip();
  for (let i = 0; i < 10; i++) { const y = OY - 70 + ((i * 89 + t * 78) % (HAUT * V + 140)), x = X(RIVE) + 34 * sin(i * 2.3); (g.strokeStyle = T.eau[1]), (g.lineWidth = 9), (g.lineCap = "round"), g.beginPath(), g.moveTo(x - 24, y), g.quadraticCurveTo(x - 10, y + 13 + 3 * sin(t * 3 + i), x, y), g.quadraticCurveTo(x + 10, y - 11, x + 24, y), g.stroke(); }
  // Foam against the two banks, as the banks go.
  for (const s of [0, 1]) { const b_ = bord(0, s * 2), l: number[] = []; for (let k = 0; k <= 44; k++) { const y = OY - 20 + (k / 44) * (HAUT * V + 40), h = 9 + 6 * sin(k * 1.3 + t * 2) + 4 * sin(k * 0.5 - t * 1.3); l.push(X(RIVE) + (s ? 1 : -1) * (56 - h) + b_((k / 44) * 17.6), y); } (g.fillStyle = T.eau[2]), g.beginPath(), g.moveTo(X(RIVE) + (s ? 110 : -110), OY - 30); for (let i = 0; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); g.lineTo(X(RIVE) + (s ? 110 : -110), 890), g.fill(); }
  // Something always floats by.
  for (let i = 0; i < 2; i++) { const y = OY - 90 + ((t * 52 + i * 430) % (HAUT * V + 200)); if (y > OY - 60 && y < OY + HAUT * V + 60) g.save(), g.translate(X(RIVE) + 16 * sin(t + i * 3), y), g.rotate(t * 0.5 + i), g.scale(0.42, 0.42), reste(g, m, i ? 1 : 3), g.restore(); }
  g.restore();
  for (const p of PONTS) pont(g, m, Y(p));
}
function barre(g: G, x: number, y: number, w: number, q: number, c: string, h = 11) {
  box(g, x - w / 2 - 4, y - 4, w + 8, h + 8, 8), (g.fillStyle = ENCRE), g.fill(), box(g, x - w / 2, y, w, h, 5), (g.fillStyle = "#5a3a55"), g.fill();
  if (q > 0.01) box(g, x - w / 2, y, max(6, w * clamp(q)), h, 5), (g.fillStyle = q < 0.3 ? "#ffcf3f" : c), g.fill(), box(g, x - w / 2 + 3, y + 2, max(2, w * clamp(q) - 6), 3, 1.5), (g.fillStyle = "rgba(255,255,255,.5)"), g.fill();
}
// --- Towers ---
const HT = (roi: boolean) => (roi ? 84 : 98);
export const corps = (m: Mode, roi: boolean, camp: Camp, etat: number) => cuit(`o.${m}.${roi}.${camp}.${etat}`, roi ? 210 : 164, 190, roi ? 105 : 82, 158, 1.35, 1, (g) => {
  const w = roi ? 76 : 54, h = HT(roi), c = CAMPS[camp];
  rond(g, teinte(c, -0.35), 0, 4, w + 14, 24), rond(g, c, 0, -2, w + 8, 21);
  if (m === "nuage") for (let k = 0; k < 5; k++) { const d = 6 * sin(k * 2.7 + camp * 2); pave(g, k % 2 ? "#e6c79a" : "#cfa56a", -w + d, -20 - k * 19, w * 2, 20, 5), pave(g, "rgba(60,20,40,.2)", -w + d, -5 - k * 19, w * 2, 5, 2), rond(g, "#e8453a", d - w * 0.4, -10 - k * 19, 9, 6), rond(g, "#6fbf52", d + w * 0.3, -10 - k * 19, 7, 5); }
  else if (m === "verre") { pave(g, "#8a4522", -w, -h, w * 2, h, 9), pave(g, "#b4602f", -w, -h, w * 2, 17, 7), pave(g, "#b4602f", -w, -h * 0.55, w * 2, 14, 4), pave(g, "#ffd35a", -w * 0.5, -h * 0.4, w, 26, 6); for (let k = 0; k < (roi ? 5 : 4); k++) { const x = -w + 13 + k * ((w * 2 - 24) / (roi ? 4 : 3)); pave(g, k % 2 ? "#1f7a50" : "#8a5520", x - 10, -h - 22, 20, 26, 5), pave(g, k % 2 ? "#1f7a50" : "#8a5520", x - 5, -h - 32, 10, 13, 3); } }
  else for (let k = 0; k < 4; k++) pave(g, ["#ff9ab8", "#9fe0f7", "#fff6e2", "#b9ea8e"][k], -w + 4 * (k % 2), -4 - (k + 1) * (h / 4), w * 2 - 8 * (k % 2), h / 4 + 3, 11), pave(g, "rgba(255,255,255,.6)", -w + 14, 2 - (k + 1) * (h / 4), w * 0.9, 6, 3);
  // Cracks, then a plaster, then holes.
  if (etat > 0) (g.strokeStyle = ENCRE), (g.lineWidth = 5), g.beginPath(), g.moveTo(-w * 0.5, -h), g.lineTo(-w * 0.28, -h * 0.72), g.lineTo(-w * 0.5, -h * 0.55), g.lineTo(-w * 0.2, -h * 0.3), g.stroke(), g.save(), g.translate(w * 0.4, -h * 0.3), g.rotate(0.6), pave(g, "#f7d9b0", -20, -7, 40, 14, 6), g.restore();
  if (etat > 1) (g.fillStyle = ENCRE), disc(g, w * 0.42, -h * 0.72, 17, 14, 0.4), g.fill(), g.beginPath(), g.moveTo(w, -h - 34), g.lineTo(w * 0.55, -h * 0.86), g.lineTo(w * 0.8, -h * 0.7), g.lineTo(w + 6, -h * 0.76), g.fill();
}, 6.5);
export const canon = (camp: Camp) => cuit(`c.${camp}`, 110, 80, 45, 50, 1.35, 1, (g) => (pave(g, "#3a3f55", -10, -18, 52, 24, 10), pave(g, "#5a607c", -8, -16, 46, 8, 4), rond(g, "#4a5070", -10, -4, 23, 21), rond(g, CAMPS[camp], -10, -6, 11), rond(g, ENCRE, 40, -6, 7, 11)), 5);
function tour(g: G, q: Tour, t: number, b: Bataille, m: Mode, noms: Tete[], marcel: boolean, joie: number) {
  const x = X(q.x), y = Y(q.y) + 30, c = CAMPS[q.camp], u = b.t - q.touche, sec = u < 0.22 ? 1 - u / 0.22 : 0, w = q.roi ? 76 : 54, h = HT(q.roi);
  if (q.mort) {
    const v = b.t - q.mort; rond(g, "rgba(30,8,40,.4)", x, y + 4, w + 24, 26);
    for (let i = 0; i < 9; i++) g.save(), g.translate(x - w + ((i * 31) % (w * 2)), y - 6 - ((i * 17) % 26)), g.rotate(i * 0.9), pave(g, ENCRE, -17, -12, 34, 24, 5), pave(g, i % 2 ? teinte(TABLES[m].bord, 0.35) : "#9a8a9a", -13, -8, 26, 16, 3), g.restore();
    for (let i = 0; i < 3; i++) { const k = (t * 0.35 + i / 3) % 1; g.globalAlpha = 0.8 * (1 - k), bouffee(g, x + 22 * sin(i * 2 + t), y - 26 - k * 110, 14 + 22 * k, "#6a5a78", i, 4), (g.globalAlpha = 1); }
    if (v < 1.1) { for (let i = 0; i < 12; i++) { const a = i * 0.55 + 0.3, d = 260 * v * (0.6 + 0.5 * alea(i)), Z = 200 * v * (1.1 - v) * 1.6; g.save(), g.translate(x + d * cos(a), y - 30 + d * 0.45 * sin(a) - Z), g.rotate(v * 9 + i), pave(g, ENCRE, -16, -12, 32, 24, 5), pave(g, i % 3 ? teinte(TABLES[m].bord, 0.35) : c, -12, -8, 24, 16, 3), g.restore(); } pouf(g, x, y - 30, 190, v / 1.1, 10, "#fff1dc", 1); if (v < 0.34) etoile(g, x, y - 46, 150 * back(v * 5), "#ffcf3f", v, 11, 0.55, 8), etoile(g, x, y - 46, 92 * back(v * 5), "#fff", -v, 9, 0.55, 5); }
    return;
  }
  const etat = q.pv < q.max * 0.34 ? 2 : q.pv < q.max * 0.67 ? 1 : 0;
  rond(g, "rgba(30,8,40,.34)", x + 8, y + 8, w + 20, 26);
  g.save(), g.translate(x + sec * 7 * sin(t * 80), y), g.scale(1 + 0.07 * sec, 1 - 0.09 * sec), colle(g, corps(m, q.roi, q.camp, etat), 0, 0, 0, 1);
  if (etat > 1) for (let i = 0; i < 2; i++) { const k = (t * 0.6 + i / 2) % 1; (g.globalAlpha = 0.75 * (1 - k)), bouffee(g, w * 0.42 + 6 * sin(t * 2 + i), -h * 0.75 - k * 60, 7 + 13 * k, "#5a4a68", i, 3.5), (g.globalAlpha = 1); }
  // Who lives there.
  if (q.roi) {
    if (marcel) (g.fillStyle = ENCRE), disc(g, 0, -h - 44, 60), g.fill(), marcelRond(g, 0, -h - 44, 54, t, joie);
    else noms.forEach((n, i) => { const two = noms.length > 1, X_ = two ? (i ? 36 : -36) : 0, Y_ = -h - 42 + (two && i ? 6 : 0) - 5 * abs(sin(t * 3 + i)) * max(0, joie), r = two ? 42 : 52; (g.fillStyle = ENCRE), disc(g, X_, Y_, r + 6), g.fill(), tete(g, n, X_, Y_, r, { t, joie }); });
  } else {
    const a = b.t - q.coup, k = a < 0.24 ? a / 0.24 : 1;
    g.save(), g.translate(0, -h - (m === "nuage" ? 16 : m === "verre" ? 40 : 20)), g.scale(q.camp ? -1 : 1, 1), g.translate(-15 * sin(k * PI), 0), g.scale(1 - 0.2 * sin(k * PI), 1 + 0.16 * sin(k * PI)), colle(g, canon(q.camp), 0, 0, 0, 1), a < 0.12 && etoile(g, 58, -6, 30, "#ffe36b", a * 20, 7, 0.45, 4), g.restore();
  }
  if (b.t < q.gel) glace(g, 0, 8, w * 2 + 30, h + 60);
  g.restore(), barre(g, x, y + 27, w * 1.7, q.pv / q.max, c, 13);
}
const glace = (g: G, x: number, y: number, w: number, h: number) => { g.save(), (g.globalAlpha *= 0.62), g.beginPath(), g.moveTo(x - w / 2, y), g.lineTo(x - w * 0.44, y - h * 0.8), g.lineTo(x - w * 0.1, y - h), g.lineTo(x + w * 0.34, y - h * 0.92), g.lineTo(x + w / 2, y - h * 0.2), g.lineTo(x + w * 0.4, y), g.closePath(), plein(g, "#b6ecff", 6), (g.globalAlpha = 0.9), fil(g, "#fff", 7, x - w * 0.3, y - h * 0.25, x - w * 0.3, y - h * 0.7), fil(g, "#fff", 5, x - w * 0.14, y - h * 0.5, x - w * 0.14, y - h * 0.8), g.restore(); };
// --- Fighters ---
const TAILLE: Partial<Record<Carte, number>> = { essaim: 1.2, bout: 1.2, nuee: 1.2, tank: 1.26, mur: 1.08, source: 1.12, rayon: 1.04, soin: 1.18, taupe: 1.26 };
const taille = (k: Carte, f: Famille) => (k === "tank" && f === "marcel" ? 0.96 : (TAILLE[k] ?? 1.26)), tete_ = (k: Carte) => (FICHES[k].vole ? (k === "nuee" ? 96 : 134) : k === "tank" ? 150 : k === "essaim" || k === "bout" ? 62 : k === "rayon" ? 146 : k === "mur" ? 124 : 120);
const RAYONS: Record<Famille, [string, string]> = { verre: ["#ff5dc0", "#fff0fb"], nuage: ["#ff4d8d", "#ffe0ec"], eau: ["#ff9a3a", "#fff6d8"], marcel: ["#b07aff", "#f3e8ff"] };
function pion(g: G, p: Pion, b: Bataille, t: number, f: Famille) {
  const F = FICHES[p.k], x = X(p.x), y = Y(p.y) + 22, u = b.t - p.ne, k = taille(p.k, f), fige = b.t < p.gel, c = CAMPS[p.camp], sac = b.t - p.coup, la = b.t - p.vise < 0.12;
  if (b.dessous(p)) {
    // It is on its way, underneath.
    const v = clamp(u / (p.leve - p.ne)), k_ = 0.6 + 0.4 * sin(t * 26); rond(g, "rgba(30,8,40,.3)", x, y, 54, 20);
    for (let i = 0; i < 7; i++) bouffee(g, x + (20 + 22 * v) * cos(i * 0.9), y + 9 * sin(i * 0.9) - 5 * k_, 11 + 5 * v, i % 2 ? "#9a6038" : "#7d4a28", i, 4);
    for (let i = 0; i < 4; i++) { const w = (t * 2.4 + i / 4) % 1; rond(g, ENCRE, x + 46 * w * cos(i * 2), y - 60 * w * (1 - w) * 2.4, 7), rond(g, "#9a6038", x + 46 * w * cos(i * 2), y - 60 * w * (1 - w) * 2.4, 4.5); }
    return;
  }
  const monte = F.partout ? clamp((b.t - p.leve) / 0.3) : 1, T = F.partout ? 9 : u, chute = T < 0.34 ? (1 - T / 0.34) ** 1.6 : 0, plouf = T > 0.34 && T < 0.72 ? 1 - (T - 0.34) / 0.38 : 0;
  // Somewhere between bracing, throwing itself forward, and coming back.
  const arme = la && !fige && F.vite ? clamp(1 - (p.pret - b.t) / 0.24) : 0, elan_ = sac < 0.3 && F.portee < 1.2 ? sin((sac / 0.3) * PI) : 0, a = atan2((p.vy - p.y) * V, (p.vx - p.x) * U), D = F.portee < 1.2 ? 34 : -10, recul = sac < 0.22 && F.portee > 1.2 ? sin((sac / 0.22) * PI) : 0;
  const marche = !la && !fige && F.vite > 0 && b.t > p.leve, pas = marche ? abs(sin(p.marche * 7)) : 0, r = F.r * 62, mal = b.t - p.touche < 0.13 ? 1 - (b.t - p.touche) / 0.13 : 0;
  let sx = 1, sy = 1, px = 0, py = -pas * 6, rot = marche ? 0.07 * sin(p.marche * 7) : 0;
  sy *= 1 + 0.32 * chute - 0.36 * sin(plouf * PI) * (plouf > 0 ? 1 : 0), (sx *= 1 - 0.2 * chute + 0.34 * sin(plouf * PI)), (sy *= 1 - 0.12 * arme + 0.1 * elan_), (sx *= 1 + 0.1 * arme + 0.06 * elan_), (rot += p.dx * (-0.2 * arme + 0.3 * elan_ - 0.18 * recul)), (px = cos(a) * D * elan_ - p.dx * (9 * arme + 9 * recul) - p.dx * 5 * mal), (py += sin(a) * D * 0.6 * elan_ - chute * 330), (sy *= 1 - 0.12 * mal), (sx *= 1 + 0.12 * mal);
  if (F.partout) (sy *= back(monte)), (sx *= 2 - back(monte)); if (!F.vite) (sy *= 1 + 0.018 * sin(t * 4 + p.id));
  if (F.boum && la) (sx *= 1 + 0.12 * abs(sin(t * 30))), (sy *= 1 + 0.12 * abs(sin(t * 30)));
  rond(g, `rgba(30,8,40,${0.36 - 0.2 * chute})`, x, y + 2, r * (1 - 0.4 * chute), r * 0.42 * (1 - 0.4 * chute)), (g.strokeStyle = c), (g.lineWidth = 5), disc(g, x, y + 2, r, r * 0.42), g.stroke();
  if (b.t < p.lent) for (let i = 0; i < 5; i++) rond(g, i % 2 ? "rgba(120,220,120,.9)" : "rgba(160,240,150,.9)", x - r + i * r * 0.5, y + 3 + 3 * sin(t * 4 + i), 13, 6);
  if (b.t < p.elan) { for (let i = 0; i < 3; i++) { const q = (t * 3 + i / 3) % 1; fil(g, `rgba(255,220,80,${1 - q})`, 7, x - p.dx * (24 + 46 * q), y - 14 - i * 26, x - p.dx * (54 + 46 * q), y - 14 - i * 26); } etoile(g, x, y - 40, 62 + 5 * sin(t * 12), "rgba(255,225,90,.35)", t * 2, 12, 0.72, 0); }
  if (F.rampe && la) { const n = min(1, p.chauffe / 3.4), X2 = X(p.vx), Y2 = Y(p.vy) - 26, X1 = x, Y1 = y - 80, [c1, c2] = RAYONS[f], j = 7 * sin(t * 70); for (const [w, q] of [[13 + 17 * n, ENCRE], [8 + 15 * n, c1], [3 + 7 * n, c2]] as const) fil(g, q, w, X1, Y1, (X1 + X2) / 2 + j, (Y1 + Y2) / 2 - j, X2, Y2); etoile(g, X2, Y2, 20 + 26 * n + 5 * sin(t * 40), c2, t * 8, 8, 0.5, 4); }
  if (F.tire && sac < 0.42 && hypot(p.vx - p.x, p.vy - p.y) > 1.6) { const q = 1 - sac / 0.42, X2 = lerp(x, X(p.vx), q), Y2 = lerp(y, Y(p.vy), q) - 34; fil(g, ENCRE, 13, x, y - 46, X2, Y2), fil(g, "#e8eef2", 6, x, y - 46, X2, Y2), g.save(), g.translate(X2, Y2), g.rotate(atan2(Y2 - y + 46, X2 - x)), (g.strokeStyle = ENCRE), (g.lineWidth = 14), g.beginPath(), g.arc(0, 0, 13, -1.6, 1.9), g.stroke(), (g.strokeStyle = "#e8eef2"), (g.lineWidth = 7), g.stroke(), g.restore(); }
  g.save(), g.translate(x + px, y + py), g.rotate(rot), g.scale(sx, sy), p.faux && (g.globalAlpha = 0.58 + 0.1 * sin(t * 11 + p.id));
  const i = image(p.marche, fige ? 9 : sac, marche, t + p.id * 0.37);
  combattant(g, f, p.k, fige ? 14 : i, 0, 0, k, p.dx);
  if (mal > 0 || plouf > 0.7) (g.globalCompositeOperation = "lighter"), (g.globalAlpha = 0.65 * max(mal, plouf > 0.7 ? 0.5 : 0)), combattant(g, f, p.k, i, 0, 0, k, p.dx), (g.globalCompositeOperation = "source-over"), (g.globalAlpha = 1);
  if (fige) glace(g, 0, 6, r * 2.5, tete_(p.k) * k * (F.vole ? 1 : 0.95));
  g.restore();
  if (plouf > 0) pouf(g, x, y + 2, r * 2.2, 1 - plouf, p.k === "tank" ? 9 : 5, "#fff3dd", p.id);
  if (p.pv < p.max * 0.99 || p.k === "tank") barre(g, x, y - tete_(p.k) * k - 12, p.k === "tank" ? 84 : r > 26 ? 56 : 36, p.pv / p.max, c, 9);
}
// --- What flies ---
function balle(g: G, o: Balle, f: Famille, t: number) {
  const k = clamp((t - o.t) / o.d), haut = o.k === "tour" ? 30 : o.k === "colle" ? 60 : 46, pos = (q: number) => [X(lerp(o.de[0], o.vers[0], q)), Y(lerp(o.de[1], o.vers[1], q)) - 34 - haut * sin(q * PI) - (o.k === "tour" ? 60 * (1 - q) : 0)], [x, y] = pos(k), [x1, y1] = pos(max(0, k - 0.09)), a = atan2(y - y1, x - x1);
  const c = o.k === "tour" ? "#3a3f55" : { verre: "#e8b070", nuage: "#ff8a2a", eau: "#4fc0ff", marcel: "#a5c24a" }[f];
  rond(g, "rgba(30,8,40,.25)", X(o.x), Y(o.y) + 22, 11, 5);
  for (let i = 1; i < 5; i++) { const [p, q] = pos(max(0, k - i * 0.055)); (g.globalAlpha = 0.5 - i * 0.1), rond(g, o.k === "tour" ? "#ffe36b" : c, p, q, 11 - i * 2); } g.globalAlpha = 1;
  g.save(), g.translate(x, y), g.rotate(a);
  if (o.k === "souffleur") for (let i = 0; i < 3; i++) bouffee(g, -i * 16, 5 * sin(t * 22 + i), 15 - i * 3, f === "verre" ? "#ffb0cc" : f === "marcel" ? "#ffe27a" : "#eef6f4", i, 4);
  else if (o.k === "colle") cou_(g, () => { g.moveTo(16, 0), g.quadraticCurveTo(8, -15, -10, -9), g.quadraticCurveTo(-26, 0, -10, 9), g.quadraticCurveTo(8, 15, 16, 0); }, { verre: "#4fc26a", nuage: "#ff7ab8", eau: "#c8f5e8", marcel: "#ffc04a" }[f], 5);
  else if (o.k === "tireur" && f === "verre") g.rotate(t * 22), box(g, -12, -9, 24, 18, 5), plein(g, "#e8b978", 5);
  else if (o.k === "tireur" && f === "nuage") cou_(g, () => { g.moveTo(18, 0), g.quadraticCurveTo(6, -15, -10, -9), g.lineTo(-24, 0), g.lineTo(-10, 9), g.quadraticCurveTo(6, 15, 18, 0); }, "#ff7a1c", 5), rond(g, "#ffe07a", 5, 0, 7, 5);
  else disc(g, 0, 0, o.k === "tour" ? 11 : 12, o.k === "tour" ? 11 : 9), plein(g, c, 5), rond(g, "rgba(255,255,255,.8)", 3, -3, 3);
  g.restore();
}
const COULEUR: Record<Famille, string> = { verre: "#ffe04a", nuage: "#ff8a3a", eau: "#ff9ac0", marcel: "#a8c84a" };
const teint = (z: { k: Carte }, f: Famille) => (z.k === "gel" ? "#9fe6ff" : z.k === "elan" ? "#ffe36b" : z.k === "double" ? "#d9a8ff" : z.k === "vortex" ? { verre: "#f0a020", nuage: "#7ae0c8", eau: "#4fc0ff", marcel: "#ff8aa8" }[f] : COULEUR[f]);
/** On the table: the puddles, the ice, the whirlpool. */
function auSol(g: G, z: Zone, b: Bataille, t: number, f: Famille) {
  const u = b.t - z.de, x = X(z.x), y = Y(z.y), c = teint(z, f), R = z.r * U, H = z.r * V;
  if (z.k === "fut") return;
  if (u < 0) { const v = 1 + u / CHUTE; g.save(), (g.globalAlpha = 0.35 + 0.35 * v), g.setLineDash([22, 14]), (g.lineDashOffset = -t * 60), (g.strokeStyle = c), (g.lineWidth = 8), disc(g, x, y, R, H), g.stroke(), g.setLineDash([]), (g.globalAlpha = 0.18), (g.fillStyle = c), disc(g, x, y, R * v, H * v), g.fill(), g.restore(); return; }
  const k = back(min(1, u * 5)), a = 1 - smooth((u - 1.5) / 0.8); if (a <= 0) return;
  g.save(), (g.globalAlpha = a);
  if (z.k === "vortex") {
    disc(g, x, y, R * k, H * k), plein(g, teinte(c, -0.3), 7); g.lineCap = "round";
    for (let q = 0; q < 4; q++) for (const [w, col] of [[15, ENCRE], [8, c]] as const) { (g.strokeStyle = col), (g.lineWidth = w), g.beginPath(); for (let i = 0; i < 18; i++) { const an = t * 7 + q * 1.571 + i * 0.24, r = (1 - i / 19) * 0.94 * k; g.lineTo(x + R * r * cos(an), y + H * r * sin(an)); } g.stroke(); }
    rond(g, ENCRE, x, y, 26, 20);
  } else {
    g.beginPath(); for (let i = 0; i < 54; i++) { const q = (i / 54) * TAU, r = 0.94 + 0.05 * sin(q * 7 + z.x) + 0.04 * sin(q * 4 + z.y); g.lineTo(x + R * k * r * cos(q), y + H * k * r * sin(q)); } g.closePath(), (g.lineJoin = "round"), (g.globalAlpha = a * (z.k === "elan" || z.k === "double" ? 0.6 : 0.85)), plein(g, c, 7), (g.globalAlpha = a);
    for (let i = 0; i < 9; i++) { const q = i * 2.4, d = 0.25 + 0.6 * ((i * 0.37) % 1), X_ = x + R * d * cos(q), Y_ = y + H * d * sin(q); if (z.k === "gel") g.save(), g.translate(X_, Y_), g.rotate(sin(i) * 0.4), cou_(g, () => (g.moveTo(-11, 9), g.lineTo(0, -34 * k), g.lineTo(11, 9), g.closePath()), "#e8fbff", 4), g.restore(); else rond(g, "rgba(255,255,255,.65)", X_, Y_, 13, 8, q); }
  }
  g.restore();
}
/** In the air: what comes down, and the barrel on its way. */
function enLair(g: G, z: Zone, b: Bataille, t: number, f: Famille) {
  const u = b.t - z.de, s = z.camp ? -1 : 1, x = X(z.x), y = Y(z.y);
  if (z.k === "fut") {
    const F = FICHES.fut, d = u * F.vite; if (u < 0) { const v = 1 + u / 0.25; combattant(g, f, "fut", 14, x, y + 40 - 260 * (1 - v), 1.5); return; }
    if (d > F.portee) { const v = (d - F.portee) / F.vite; if (v < 0.5) pouf(g, x, y + 10, 100, v * 2, 7, "#fff3dd"); return; }
    rond(g, "rgba(30,8,40,.34)", x, y + 38, 62, 20); for (const k of [-0.62, 0.62]) { g.save(), g.translate(x, y + 40 + k * V * 0.7 - 50 - 10 * abs(sin(d * 3))), g.rotate(s * d * 1.6), g.translate(0, 50), combattant(g, f, "fut", 14, 0, 0, 1.46), g.restore(); }
    for (let i = 0; i < 4; i++) { const v = (t * 3 + i / 4) % 1; (g.globalAlpha = 1 - v), bouffee(g, x - s * (40 + 70 * v), y + 36 - 30 * v * (i % 2), 10 + 12 * v, "#fff3dd", i, 4); } g.globalAlpha = 1;
    return;
  }
  const c = teint(z, f), R = z.r * U;
  if (u < 0) { const v = 1 + u / CHUTE, q = v * v, X0 = z.camp ? 1500 : 100; g.save(), g.translate(lerp(X0, x, v), lerp(-60, y + 40, q) - 150 * sin(v * PI)), g.rotate(s * 0.9 * (1 - v)), g.scale(1 - 0.16 * v, 1 + 0.24 * v), combattant(g, f, z.k, 14, 0, 0, 1.75), g.restore(); return; }
  if (u < 0.55) { const v = u / 0.55; (z.k === "degats" || z.k === "gel") && v < 0.45 && etoile(g, x, y - 20, R * 0.82 * back(v * 3), "#fff", v, 13, 0.6, 7); eclats(g, x, y - 16, R * 0.95, v, 14, c, z.x); pouf(g, x, y, R * 1.1, v, 9, teinte(c.length === 7 ? c : "#ffffff", 0.45), z.y); }
  if (z.k === "elan" || z.k === "double") for (let i = 0; i < 7; i++) { const v = (u * 1.1 + i / 7) % 1; if (u < 1.6) (g.globalAlpha = (1 - v) * (1 - smooth((u - 1) / 0.6))), g.save(), g.translate(x + R * 0.7 * sin(i * 2.4), y + z.r * V * 0.5 * cos(i * 1.7) - 110 * v), z.k === "elan" ? cou_(g, () => (g.moveTo(0, -20), g.lineTo(17, 0), g.lineTo(6, 0), g.lineTo(6, 18), g.lineTo(-6, 18), g.lineTo(-6, 0), g.lineTo(-17, 0), g.closePath()), "#fff3a0", 4) : etoile(g, 0, 0, 16, "#f0dcff", u * 5 + i, 5, 0.5, 4), g.restore(); g.globalAlpha = 1; }
}
const MOTS: Record<string, string[]> = { coup: ["PAF", "BAM", "TCHAK", "BING", "SPLAF"], boum: ["BOUM !"], tour: ["CRAC !"], roi: ["KABOUM !"], croche: ["HOP LÀ"], casse: ["CLONG"], pique: ["+"], degats: ["SPLATCH !"], gel: ["CRRR !"], elan: ["SANTÉ !"], vortex: ["SLURP !"], double: ["HIPS !"] };
function effet(g: G, e: Effet, t: number, f: Famille, m: Mode) {
  const u = t - e.de, x = X(e.x), y = Y(e.y), c = CAMPS[e.camp];
  if (e.k === "mort") {
    const F = FICHES[e.c!], z = taille(e.c!, f), n = floor(e.s * 3), s = -(e.dx ?? 1);
    if (u < 0.5) pouf(g, x, y - 6, 74 + F.r * 60, u / 0.5, F.r > 0.5 ? 9 : 6, "#fff3dd", e.s * 9), eclats(g, x, y - 26, 84, u / 0.5, 9, c, e.s * 5);
    if (u < 0.2) etoile(g, x, y - 34, (46 + 60 * F.r) * back(u * 7), "#fff3a0", e.s * 6, 9, 0.5, 6);
    if (!F.fixe && u < 1.25) {
      // Some spin away, some come and flatten against the glass, some have a soul.
      if (n === 0 || F.r < 0.35) { const v = u / 0.95; if (v < 1) g.save(), g.translate(x + s * 260 * v, y - 40 - 330 * v * (1 - v) * 1.5 + 60 * v), g.rotate(s * u * 14), (g.globalAlpha = 1 - smooth((v - 0.75) * 4)), combattant(g, f, e.c!, 8, 0, 44, z * (1 - 0.35 * v)), g.restore(); }
      else if (n === 1 && F.r > 0.41) { const v = clamp(u / 0.42), w = clamp((u - 0.42) / 0.83); g.save(), g.translate(x + s * 60 * v, lerp(y, y - 140, sin(v * PI * 0.5)) + 150 * w * w), g.rotate(s * (1 - v) * 9 + 0.2), g.scale(1 + 1.5 * v + (w > 0 && w < 0.12 ? 0.3 : 0), 1 + 1.5 * v - (w > 0 && w < 0.12 ? 0.4 : 0)), (g.globalAlpha = 1 - smooth((w - 0.5) * 2)), combattant(g, f, e.c!, 9, 0, 50, z), g.restore(); if (w > 0 && w < 0.3) (g.globalAlpha = 1 - w / 0.3), eclats(g, x + s * 60, y - 140, 190, w / 0.3, 12, "#fff"), (g.globalAlpha = 1); }
      else { const v = u / 1.25; g.save(), g.translate(x + 12 * sin(u * 7), y - 30 - 150 * v), (g.globalAlpha = 0.72 * (1 - v)), (g.globalCompositeOperation = "source-over"), combattant(g, f, e.c!, 14, 0, 30, z * 0.9), (g.strokeStyle = "#fff3a0"), (g.lineWidth = 6), disc(g, 0, -tete_(e.c!) * z * 0.8, 24, 8), g.stroke(); for (const q of [-1, 1]) g.save(), g.translate(q * 26, -16), g.rotate(q * (0.3 + 0.4 * sin(t * 18))), disc(g, q * 18, -6, 22, 10, q * -0.4), plein(g, "#fff", 4), g.restore(); g.restore(); }
    } else if (F.fixe && u < 0.9) for (let i = 0; i < 9; i++) { const a = i * 0.7, d = 150 * u; g.save(), g.translate(x + d * cos(a), y - 30 + d * 0.5 * sin(a) - 240 * u * (0.9 - u)), g.rotate(u * 9 + i), pave(g, ENCRE, -13, -10, 26, 20, 4), pave(g, i % 2 ? "#c98a4c" : c, -9, -6, 18, 12, 3), g.restore(); }
  } else if (e.k === "coup" && u < 0.24) { const v = u / 0.24; etoile(g, x, y - 26, (24 + 13 * e.s) * back(v * 3) * (1 - 0.5 * v), v < 0.5 ? "#fff" : "#ffe36b", e.s * 9, 8, 0.44, 5), eclats(g, x, y - 26, 52, v, 6, "#fff3a0", e.s * 5); }
  else if (e.k === "boum" && u < 0.9) { const v = u / 0.9; u < 0.3 && (etoile(g, x, y - 20, 160 * back(u * 6), "#ff7a2a", 1, 13, 0.6, 9), etoile(g, x, y - 20, 104 * back(u * 6), "#ffe36b", 2, 11, 0.6, 5), etoile(g, x, y - 20, 52 * back(u * 6), "#fff", 3, 9, 0.6, 0)), pouf(g, x, y - 10, 190, v, 11, "#5a4a68", 1), pouf(g, x, y - 26, 130, min(1, v * 1.2), 8, "#ffb03a", 2); }
  else if (e.k === "soin" && u < 0.7) for (let i = 0; i < 3; i++) { const v = clamp(u / 0.7 - i * 0.12); g.save(), g.translate(x - 24 + i * 24, y - 40 - 70 * v), (g.globalAlpha = 1 - v), colle(g, cuit("e.plus", 60, 60, 30, 30, 1.2, 1, (o) => (pave(o, "#5ff08f", -7, -20, 14, 40, 3), pave(o, "#5ff08f", -20, -7, 40, 14, 3)), 5, 0), 0, 0, 0, 0.86), g.restore(); }
  else if (e.k === "pique" && u < 0.8) { const v = u / 0.8, B = e.camp ? 1500 : 100; (g.globalAlpha = 1 - v * v), g.save(), g.translate(lerp(x, B, v * v * v), lerp(y - 60, 60, v * v)), disc(g, 0, 0, 15), plein(g, "#b45cf0", 5), rond(g, "#e6c0ff", -4, -5, 5), g.restore(), (g.globalAlpha = 1); }
  else if (e.k === "pose" && u < 0.5) (g.strokeStyle = "#fff"), (g.lineWidth = 9 * (1 - u * 2)), disc(g, x, y + 20, 30 + 190 * u, 13 + 76 * u), g.stroke();
  else if (e.k === "casse" && u < 0.4) etoile(g, x, y - 20, 70 * back(u * 5), "#fff", u * 3, 10, 0.5, 6);
  void m;
}
/** The words are on top of everything. */
function crie(g: G, e: Effet, t: number) {
  const u = t - e.de, l = MOTS[e.k === "sort" ? e.c! : e.k]; if (!l || e.k === "pique" || (e.k === "coup" && e.s < 0.93)) return;
  const gros = e.k === "tour" || e.k === "roi" ? 1.7 : e.k === "boum" || e.k === "sort" ? 1 : 0.62, de = e.k === "sort" ? CHUTE : 0, v = u - de; if (v < 0 || v > 0.85) return;
  g.globalAlpha = 1 - smooth((v - 0.55) / 0.3), mot(g, l[floor(e.s * 37) % l.length], clamp(X(e.x), 200, 1400), max(150, Y(e.y) - 90 - 40 * v), 76 * gros * back(v * 5), e.k === "sort" ? "#fff6e2" : "#ffcf3f", (e.s - 0.5) * 0.5), (g.globalAlpha = 1);
}
export interface Scene { t: number; mode: Mode; familles: [Famille, Famille]; noms: [Tete, Tete]; ensemble: boolean; effets: Effet[]; joie: [number, number] }
export const DUREE: Record<string, number> = { mort: 1.3, sort: 1.6, tour: 1, roi: 1, boum: 0.95, pique: 0.8, soin: 0.7 };
/** So that nobody is drawn for the first time in the middle of the fight. */
export function apprete(m: Mode, l: [Famille, Carte][]) { let i = 0; return () => { if (i === 0) table(m), pont(document.createElement("canvas").getContext("2d")!, m, 0), i++; else if (i <= l.length) planche(...l[i++ - 1]); return i > l.length; }; }
export function champ(g: G, b: Bataille, s: Scene) {
  const { t, mode } = s, f = (c: Camp) => s.familles[c];
  g.drawImage(table(mode), 0, 0), riviere(g, mode, t);
  for (const z of b.zones) auSol(g, z, b, t, f(z.camp));
  const l: { y: number; d: () => void }[] = b.tours.map((q) => ({ y: q.y + (q.roi ? 0.1 : 0), d: () => tour(g, q, t, b, mode, s.ensemble ? (q.camp ? [] : [...s.noms]) : [s.noms[q.camp]], s.ensemble && q.camp === 1, s.joie[q.camp]) }));
  for (const p of b.pions) l.push({ y: p.y + (FICHES[p.k].vole ? 3 : 0), d: () => pion(g, p, b, t, f(p.camp)) });
  l.sort((p, q) => p.y - q.y).forEach((q) => q.d());
  for (const o of b.balles) balle(g, o, f(o.camp), b.t);
  for (const z of b.zones) enLair(g, z, b, t, f(z.camp));
  for (const e of s.effets) effet(g, e, t, f(e.camp), mode);
  for (const e of s.effets) crie(g, e, t);
}
/** Top of the wall: who, how much is left to spend, and the time. */
export function bandeau(g: G, b: Bataille, s: Scene) {
  const cote = (i: number, x: number, sens: 1 | -1, w: number, tetee: () => void) => {
    const j = b.joueurs[i], x0 = sens > 0 ? x + 34 : x - 34 - w; box(g, x0, 48, w, 24, 12), plein(g, "#3a1a52", 6);
    for (let k = 0; k < 10; k++) { const v = clamp(j.mousse - k); if (v > 0.03) box(g, x0 + 4 + (k * (w - 6)) / 10, 52, ((w - 6) / 10 - 3) * v, 16, 5), (g.fillStyle = v < 1 ? "#7a3fae" : "#c46cff"), g.fill(), v === 1 && (box(g, x0 + 8 + (k * (w - 6)) / 10, 54, (w - 6) / 10 - 12, 4, 2), (g.fillStyle = "rgba(255,255,255,.55)"), g.fill()); }
    (g.fillStyle = ENCRE), disc(g, x, 46, 43), g.fill(), tetee();
  };
  const roi = (x: number, n: number, c: string) => { for (let k = 0; k < 3; k++) { const o = k < n; g.save(), g.translate(x + k * 40, 24), cou_(g, () => { g.moveTo(-15, 11), g.lineTo(-18, -9), g.lineTo(-7, 0), g.lineTo(0, -14), g.lineTo(7, 0), g.lineTo(18, -9), g.lineTo(15, 11), g.closePath(); }, o ? c : "#7d5a9c", 5), g.restore(); } };
  if (s.ensemble) {
    cote(0, 52, 1, 230, () => tete(g, s.noms[0], 52, 46, 38, { t: s.t, joie: s.joie[0] })), cote(1, 392, 1, 230, () => tete(g, s.noms[1], 392, 46, 38, { t: s.t, joie: s.joie[0] })), cote(2, 1548, -1, 400, () => marcelRond(g, 1548, 46, 38, s.t, s.joie[1]));
    roi(120, b.couronnes(0), "#ffcf3f"), roi(1396, b.couronnes(1), "#ffcf3f");
  } else {
    cote(0, 52, 1, 440, () => tete(g, s.noms[0], 52, 46, 38, { t: s.t, joie: s.joie[0] })), cote(1, 1548, -1, 440, () => tete(g, s.noms[1], 1548, 46, 38, { t: s.t, joie: s.joie[1] }));
    roi(124, b.couronnes(0), "#ffcf3f"), roi(1392, b.couronnes(1), "#ffcf3f");
  }
  const r = max(0, b.duree - b.t), presse = r < 11, d = b.double, k = presse ? 1 + 0.08 * abs(sin(s.t * 6)) : 1;
  g.save(), g.translate(800, 43), g.scale(k, k), box(g, -84, -36, 168, 72, 24), plein(g, d ? "#a24be8" : "#fff6e2", 7), write(g, `${floor(r / 60)}:${String(floor(r % 60)).padStart(2, "0")}`, 0, 2, { size: 48, color: presse ? "#ff3b4e" : d ? "#fff" : ENCRE }), g.restore();
  if (d) mot(g, "x2", 906, 54, 58 + 5 * sin(s.t * 8), "#ffcf3f", 0.14);
}

