// The table where they fight: a bar, a low table, a bathroom floor. And whatever runs down the middle.
import { type Bataille, type Balle, type Camp, FICHES, HAUT, LARGE, PONTS, RIVE, type Pion, type Tour } from "./bataille";
import { marcelRond } from "./arsenal";
import { miam } from "./pictos";
import { abs, back, box, clamp, cos, disc, floor, max, min, PI, sin, smooth, write, type G } from "./pinceau";
import { tete } from "./tetes";
import type { Mode, Tete } from "./textes";
import { forme, pave, rond, toileDe, trait } from "./traits";
import { troupe, type Famille } from "./troupes";

export const U = 82, V = 73, OX = 62, OY = 118;
export const X = (x: number) => OX + x * U, Y = (y: number) => OY + y * V;
export interface Effet { k: string; x: number; y: number; de: number; camp: Camp }
const TABLES: Record<Mode, { bois: [string, string, string]; eau: [string, string, string]; pont: [string, string]; dalle: string }> = {
  verre: { bois: ["#a8643a", "#8f5230", "#c07a4a"], eau: ["#e89a1c", "#ffc24a", "#fff6e2"], pont: ["#e6cfa8", "#c9a878"], dalle: "rgba(255,240,214,.16)" },
  nuage: { bois: ["#54745a", "#486650", "#668a6c"], eau: ["#7a5fa8", "#a68ad0", "#eee2ff"], pont: ["#fffaf0", "#dccfb8"], dalle: "rgba(255,255,255,.12)" },
  eau: { bois: ["#e3ebee", "#cbd8de", "#f6fafb"], eau: ["#2b9bd6", "#6cc6f0", "#fff"], pont: ["#ff9db8", "#e07a9a"], dalle: "rgba(60,120,150,.12)" },
};
const FONDS: Record<string, HTMLCanvasElement> = {};
function table(mode: Mode): HTMLCanvasElement {
  return (FONDS[mode] ??= toileDe(1600, 900, (g) => {
    const T = TABLES[mode], alea = (n: number) => { const s = sin(n * 127.1) * 43758.5; return s - floor(s); };
    g.fillStyle = "#150a1a", g.fillRect(0, 0, 1600, 900);
    g.save(), (g.shadowColor = "rgba(0,0,0,.6)"), (g.shadowBlur = 40), (g.shadowOffsetY = 14), pave(g, T.bois[1], OX - 34, OY - 28, LARGE * U + 68, HAUT * V + 60, 44), g.restore();
    g.save(), box(g, OX - 24, OY - 20, LARGE * U + 48, HAUT * V + 40, 36), g.clip();
    if (mode === "eau") {
      for (let y = 0; y < 14; y++) for (let x = 0; x < 26; x++) (g.fillStyle = (x + y) % 2 ? T.bois[0] : T.bois[2]), g.fillRect(OX - 24 + x * 60, OY - 20 + y * 60, 58, 58);
      (g.fillStyle = "rgba(43,155,214,.07)"), g.fillRect(0, 0, 1600, 900);
    } else for (let y = 0; y < 10; y++) {
      g.fillStyle = T.bois[y % 3], g.fillRect(OX - 24, OY - 20 + y * 78, LARGE * U + 48, 77), (g.fillStyle = "rgba(0,0,0,.25)"), g.fillRect(OX - 24, OY - 20 + y * 78 + 75, LARGE * U + 48, 3);
      for (let i = 0; i < 7; i++) { const x = alea(y * 9 + i) * 1500 + 40, w = 90 + 170 * alea(y + i * 5); g.strokeStyle = "rgba(0,0,0,.09)", (g.lineWidth = 3), g.beginPath(), g.moveTo(x, OY + y * 78 + 6 + 40 * alea(i + y)), g.quadraticCurveTo(x + w / 2, OY + y * 78 + 12 + 40 * alea(i + y), x + w, OY + y * 78 + 5 + 42 * alea(i + y)), g.stroke(); }
    }
    // Two roads, worn by many evenings.
    for (const p of PONTS) pave(g, T.dalle, X(2.2), Y(p) - 44, U * 13.6, 88, 44);
    for (const x of [3.1, LARGE - 3.1]) pave(g, T.dalle, X(x) - 40, Y(PONTS[0]), 80, Y(PONTS[1]) - Y(PONTS[0]), 40);
    // Crumbs, rings, and what is left of the last ones who tried.
    for (let i = 0; i < 26; i++) { const x = OX + alea(i) * LARGE * U, y = OY + alea(i + 40) * HAUT * V; if (abs(x - X(RIVE)) > 90) mode === "verre" ? miam(g, "cacahuete", x, y, 7, i) : mode === "nuage" ? rond(g, i % 3 ? "rgba(140,200,120,.5)" : "rgba(255,255,255,.3)", x, y, 6, 3, i) : (rond(g, "rgba(255,255,255,.9)", x, y, 9), rond(g, "rgba(140,205,235,.4)", x + 2, y + 2, 6)); }
    if (mode === "verre") for (let i = 0; i < 5; i++) { g.strokeStyle = "rgba(255,235,200,.16)", (g.lineWidth = 7), disc(g, OX + 200 + alea(i + 3) * 1100, OY + 80 + alea(i + 9) * 560, 46), g.stroke(); }
    // The banks.
    g.fillStyle = "rgba(0,0,0,.35)", rive(g, 74, 0), g.fill(), (g.fillStyle = T.eau[0]), rive(g, 64, 0), g.fill();
    g.restore();
    const l = g.createRadialGradient(800, 470, 200, 800, 470, 950);
    l.addColorStop(0, "rgba(255,240,200,.14)"), l.addColorStop(0.6, "rgba(0,0,0,0)"), l.addColorStop(1, "rgba(10,2,16,.6)"), (g.fillStyle = l), g.fillRect(0, 0, 1600, 900);
  }));
}
const rive = (g: G, w: number, t: number) => { g.beginPath(); for (let k = 0; k <= 16; k++) g.lineTo(X(RIVE) - w + 7 * sin(k * 1.1 + t), OY - 20 + (k / 16) * (HAUT * V + 40)); for (let k = 16; k >= 0; k--) g.lineTo(X(RIVE) + w + 7 * sin(k * 1.3 + 2 + t), OY - 20 + (k / 16) * (HAUT * V + 40)); g.closePath(); };
function riviere(g: G, mode: Mode, t: number) {
  const T = TABLES[mode];
  g.save(), rive(g, 58, 0), g.clip();
  g.fillStyle = T.eau[1];
  for (let i = 0; i < 9; i++) { const y = OY - 60 + ((i * 97 + t * 70) % (HAUT * V + 120)); disc(g, X(RIVE) + 34 * sin(i * 2.3), y, 30, 8, 0.2 * sin(i)), g.fill(); }
  if (mode === "verre") for (let i = 0; i < 16; i++) rond(g, "rgba(255,250,225,.75)", X(RIVE) - 48 + ((i * 37) % 96), OY + HAUT * V + 20 - ((i * 71 + t * 46) % (HAUT * V + 40)), 3 + (i % 3) * 2);
  if (mode === "nuage") for (let i = 0; i < 7; i++) rond(g, "rgba(238,226,255,.3)", X(RIVE) + 30 * sin(i * 1.7 + t * 0.5), OY + ((i * 131 + t * 30) % (HAUT * V)), 40, 26);
  g.restore();
  for (const s of [-1, 1]) for (let k = 0; k < 24; k++) rond(g, T.eau[2], X(RIVE) + s * (60 + 5 * sin(k * 1.9 + t)), OY - 10 + k * 32, 11 + 4 * sin(k * 2.7), 8);
  for (const p of PONTS) {
    const y = Y(p);
    pave(g, "rgba(0,0,0,.35)", X(RIVE) - 92, y - 46, 184, 104, 12), pave(g, T.pont[1], X(RIVE) - 92, y - 52, 184, 104, 12);
    for (let k = 0; k < 8; k++) pave(g, k % 2 ? T.pont[0] : T.pont[1], X(RIVE) - 90 + k * 22.6, y - 52, 21, 96, 5);
  }
}
const CAMPS = ["#ff5d8f", "#5cc9ff"] as const;
function barre(g: G, x: number, y: number, w: number, q: number, c: string) {
  pave(g, "rgba(10,4,14,.75)", x - w / 2 - 2, y - 2, w + 4, 12, 6), pave(g, c, x - w / 2, y, max(8, w * clamp(q)), 8, 4);
}
function tour(g: G, q: Tour, t: number, b: Bataille, mode: Mode, noms: Tete[], marcel: boolean, joie: number) {
  const x = X(q.x), y = Y(q.y) + 30, c = CAMPS[q.camp], tremble = b.t - q.touche < 0.18 ? 4 * sin(t * 70) : 0;
  if (q.mort) {
    const u = b.t - q.mort;
    for (let i = 0; i < 9; i++) pave(g, i % 2 ? "#5b4a56" : "#7d6a76", x - 46 + ((i * 29) % 86), y - 20 + ((i * 17) % 32), 24, 17, 4);
    for (let i = 0; i < 4; i++) { const v = (t * 0.4 + i / 4) % 1; rond(g, `rgba(60,50,64,${0.4 * (1 - v)})`, x + 20 * sin(i * 2 + t), y - 20 - v * 90, 18 + 26 * v); }
    if (u < 0.6) for (let i = 0; i < 14; i++) rond(g, `rgba(255,${180 - i * 8},60,${1 - u / 0.6})`, x + 210 * u * cos(i * 0.45 * 2), y - 40 + 150 * u * sin(i * 0.9), 26 * (1 - u));
    return;
  }
  g.save(), g.translate(x + tremble, y);
  const w = q.roi ? 74 : 54, h = q.roi ? 74 : 92;
  rond(g, "rgba(0,0,0,.4)", 0, 6, w + 12, 26), rond(g, c, 0, 0, w + 6, 24), rond(g, "rgba(255,255,255,.25)", 0, -4, w - 2, 18);
  if (mode === "nuage") for (let k = 0; k < (q.roi ? 4 : 5); k++) { const d = 5 * sin(k * 2.7 + q.x); pave(g, k % 2 ? "#d9b88a" : "#c9a06a", -w + d, -20 - k * 18, w * 2, 19, 4), pave(g, "rgba(0,0,0,.14)", -w + d, -5 - k * 18, w * 2, 4, 2), rond(g, "#d9352f", d, -10 - k * 18, 7, 5); }
  else if (mode === "verre") { pave(g, "#7a3a1e", -w, -h, w * 2, h, 8), pave(g, "#a5522c", -w, -h, w * 2, 12, 6), pave(g, "#a5522c", -w, -h / 2, w * 2, 9, 4); for (let k = 0; k < 4; k++) pave(g, k % 2 ? "#0f5a3c" : "#7a4a1c", -w + 9 + k * ((w * 2 - 14) / 4), -h - 18, 17, 24, 4), pave(g, "#ffd35a", -w + 12 + k * ((w * 2 - 14) / 4), -h - 23, 11, 7, 2); }
  else { for (let k = 0; k < 4; k++) pave(g, ["#ffb0c6", "#bfeaff", "#fff6e2", "#c8efa0"][k], -w + 3 * (k % 2), -22 - k * (h / 4.4), w * 2 - 6 * (k % 2), h / 4.4 + 2, 9), pave(g, "rgba(255,255,255,.5)", -w + 10, -18 - k * (h / 4.4), w, 5, 2); }
  // Who lives there.
  if (q.roi) {
    if (marcel) marcelRond(g, 0, -h - 40, 52, t, joie);
    else noms.forEach((n, i) => tete(g, n, noms.length > 1 ? (i ? 34 : -34) : 0, -h - 38 + (noms.length > 1 && i ? 6 : 0), noms.length > 1 ? 40 : 50, { t, joie }));
  } else {
    const a = b.t - q.coup;
    g.save(), g.translate(0, -h - (mode === "nuage" ? 14 : 22)), g.scale(q.camp ? -1 : 1, 1), g.translate(a < 0.2 ? -8 : 0, 0), pave(g, "#22262d", -12, -16, 48, 20, 9), rond(g, "#3a3f49", -8, -4, 20, 18), rond(g, c, -8, -6, 9), rond(g, "#0f1115", 36, -6, 6, 9), a < 0.16 && rond(g, "#ffe07a", 48, -6, 13), g.restore();
  }
  if (b.t < q.gel) (g.globalAlpha = 0.6), pave(g, "#bfeaff", -w - 6, -h - 30, w * 2 + 12, h + 40, 16), (g.globalAlpha = 1);
  g.restore();
  barre(g, x, y + 24, w * 1.7, q.pv / q.max, c);
}
function pion(g: G, p: Pion, b: Bataille, t: number, f: Famille) {
  const F = FICHES[p.k], x = X(p.x), y = Y(p.y) + 22, u = b.t - p.ne, tombe = u < 0.32 ? (1 - u / 0.32) ** 2 * 190 : 0, ecrase = u > 0.32 && u < 0.55 ? 1 - 0.28 * sin(((u - 0.32) / 0.23) * PI) : 1, fige = b.t < p.gel, k = p.k === "tank" ? (f === "marcel" ? 0.72 : 1.04) : p.k === "essaim" ? 0.86 : p.k === "mur" || p.k === "source" ? 0.86 : f === "marcel" ? 0.8 : 0.84;
  rond(g, "rgba(0,0,0,.32)", x, y + 2, F.r * 62, F.r * 26), (g.strokeStyle = CAMPS[p.camp]), (g.lineWidth = 4), disc(g, x, y + 2, F.r * 62, F.r * 26), g.stroke();
  if (b.t < p.elan) for (let i = 0; i < 3; i++) trait(g, "rgba(255,227,107,.8)", 4, x - p.dx * (28 + i * 11), y - 14 - i * 17, x - p.dx * (50 + i * 11), y - 14 - i * 17);
  g.save(), g.translate(x, y - tombe), g.scale(2 - ecrase, ecrase);
  if (b.t - p.touche < 0.09) g.translate(-p.dx * 5, 0);
  troupe(g, f, p.k, 0, 0, k * 1.14, p.dx, { marche: fige ? 0 : p.marche, coup: b.t - p.coup, t: fige ? 0 : t + p.id });
  if (fige) (g.globalAlpha = 0.55), pave(g, "#bfeaff", -F.r * 70, -F.r * 150 - 20, F.r * 140, F.r * 150 + 26, 12), (g.globalAlpha = 1), pave(g, "rgba(255,255,255,.8)", -F.r * 58, -F.r * 140 - 8, 8, F.r * 90, 4);
  g.restore();
  if (p.pv < p.max * 0.99 || p.k === "tank") barre(g, x, y - (F.vole ? 128 : p.k === "tank" ? 138 : p.k === "essaim" ? 52 : 104), p.k === "tank" ? 82 : p.k === "essaim" || p.k === "nuee" ? 34 : 54, p.pv / p.max, CAMPS[p.camp]);
}
function balle(g: G, o: Balle, f: Famille, t: number) {
  const k = clamp((t - o.t) / o.d), x = X(o.x), y = Y(o.y) - 26 - 40 * sin(k * PI), a = Math.atan2(o.vers[1] - o.de[1], o.vers[0] - o.de[0]);
  if (o.k === "tour") return rond(g, "rgba(255,200,80,.4)", x, y, 15), rond(g, "#22262d", x, y, 8);
  g.save(), g.translate(x, y), g.rotate(a);
  if (o.k === "tireur") f === "verre" ? (pave(g, "#d9a566", -10, -8, 20, 16, 4), rond(g, "rgba(255,250,235,.7)", -20, 0, 10, 5)) : f === "nuage" ? (rond(g, "#ff7a1c", 0, 0, 14, 10), rond(g, "#ffe07a", 3, 0, 8, 6)) : f === "eau" ? (rond(g, "#6cc6f0", 0, 0, 15, 8), rond(g, "#fff", 5, -2, 4)) : (rond(g, "#8fa83a", 0, 0, 10), rond(g, "#d9352f", 6, 0, 4));
  else if (o.k === "souffleur") for (let i = 0; i < 4; i++) rond(g, f === "verre" ? "rgba(255,130,170,.8)" : f === "marcel" ? "rgba(255,211,90,.8)" : "rgba(235,240,245,.75)", -i * 9, 5 * sin(t * 20 + i), 15 - i * 3);
  else rond(g, f === "nuage" ? "#6dbf52" : f === "marcel" ? "#fff" : "#ff5d8f", 0, 0, 9, 6);
  g.restore();
}
const COULEUR: Record<Famille, string> = { verre: "255,224,74", nuage: "255,120,50", eau: "255,150,190", marcel: "150,190,70" };
export interface Scene { t: number; mode: Mode; familles: [Famille, Famille]; noms: [Tete, Tete]; ensemble: boolean; effets: Effet[]; joie: [number, number] }
export function champ(g: G, b: Bataille, s: Scene) {
  const { t, mode } = s, f = (c: Camp) => s.familles[c];
  g.drawImage(table(mode), 0, 0), riviere(g, mode, t);
  for (const z of b.zones) {
    const u = b.t - z.de, x = X(z.x), y = Y(z.y), k = back(min(1, u * 5)), a = 1 - smooth((u - 1.2) / 1), R = z.r * U * k, H = z.r * V * k;
    const c = z.k === "gel" ? "170,230,255" : z.k === "elan" ? "255,227,107" : COULEUR[f(z.camp)];
    rond(g, `rgba(${c},${0.45 * a})`, x, y, R, H), (g.strokeStyle = `rgba(${c},${a})`), (g.lineWidth = 7), disc(g, x, y, R * 0.98, H * 0.98), g.stroke();
    for (let i = 0; i < 14; i++) { const q = i * 2.4, d = 0.3 + 0.65 * ((i * 0.37) % 1); if (z.k === "gel") g.save(), g.translate(x + R * d * cos(q), y + H * d * sin(q)), g.rotate(q), forme(g, `rgba(240,252,255,${a})`, -5, 9, 0, -20 * k, 5, 9), g.restore(); else rond(g, `rgba(${c},${a})`, x + R * d * cos(q), y + H * d * sin(q) - (z.k === "elan" ? u * 60 : 26 * abs(sin(u * 7 + i))), 7 * (1.2 - u / 2.4)); }
  }
  const l: { y: number; d: () => void }[] = b.tours.map((q) => ({ y: q.y + (q.roi ? 0.1 : 0), d: () => tour(g, q, t, b, mode, s.ensemble ? (q.camp ? [] : [...s.noms]) : [s.noms[q.camp]], s.ensemble && q.camp === 1, s.joie[q.camp]) }));
  for (const p of b.pions) l.push({ y: p.y + (FICHES[p.k].vole ? 3 : 0), d: () => pion(g, p, b, t, f(p.camp)) });
  l.sort((p, q) => p.y - q.y).forEach((q) => q.d());
  for (const o of b.balles) balle(g, o, f(o.camp), b.t);
  for (const e of s.effets) {
    const u = t - e.de, x = X(e.x), y = Y(e.y);
    if (u > 0.7) continue;
    if (e.k === "mort") for (let i = 0; i < 6; i++) rond(g, `rgba(255,246,226,${0.8 * (1 - u / 0.7)})`, x + 70 * u * cos(i * 1.05), y - 20 + 46 * u * sin(i * 1.05) - 40 * u, 17 * (1 - u));
    else if (e.k === "pose") (g.strokeStyle = `rgba(255,255,255,${0.8 * (1 - u / 0.7)})`), (g.lineWidth = 6), disc(g, x, y + 20, 30 + 130 * u, 12 + 52 * u), g.stroke();
    else if (e.k === "coup") for (let i = 0; i < 4; i++) trait(g, `rgba(255,240,170,${1 - u / 0.3})`, 4, x + 24 * cos(i * 1.6 + e.x), y - 22 + 24 * sin(i * 1.6 + e.x), x + 38 * cos(i * 1.6 + e.x), y - 22 + 38 * sin(i * 1.6 + e.x));
  }
}
/** Top of the wall: who, how much is left to spend, and the time. */
export function bandeau(g: G, b: Bataille, s: Scene) {
  g.fillStyle = "rgba(12,4,18,.6)", box(g, 0, 0, 1600, 84, 0), g.fill();
  const cote = (i: number, x: number, sens: 1 | -1, w: number, tetee: () => void) => {
    const j = b.joueurs[i];
    tetee();
    const x0 = sens > 0 ? x + 48 : x - 48 - w;
    pave(g, "rgba(0,0,0,.5)", x0, 46, w, 20, 10), pave(g, "#8f3fd6", x0, 46, max(18, (w * j.mousse) / 10), 20, 10), pave(g, "rgba(255,255,255,.35)", x0 + 6, 49, max(4, (w * j.mousse) / 10 - 12), 5, 2);
    for (let k = 1; k < 10; k++) (g.fillStyle = "rgba(12,4,18,.5)"), g.fillRect(x0 + (w * k) / 10 - 1, 46, 2, 20);
  };
  const roi = (x: number, n: number, c: string) => { for (let k = 0; k < 3; k++) { const o = k < n; g.save(), g.translate(x + k * 34, 24), forme(g, o ? c : "rgba(255,255,255,.16)", -13, 9, -15, -8, -6, 0, 0, -12, 6, 0, 15, -8, 13, 9), g.restore(); } };
  if (s.ensemble) {
    cote(0, 50, 1, 230, () => tete(g, s.noms[0], 50, 44, 36, { t: s.t, joie: s.joie[0] })), cote(1, 390, 1, 230, () => tete(g, s.noms[1], 390, 44, 36, { t: s.t, joie: s.joie[0] })), cote(2, 1550, -1, 380, () => marcelRond(g, 1550, 44, 36, s.t, s.joie[1]));
    roi(110, b.couronnes(0), CAMPS[0]), roi(1420, b.couronnes(1), CAMPS[1]);
  } else {
    cote(0, 50, 1, 420, () => tete(g, s.noms[0], 50, 44, 36, { t: s.t, joie: s.joie[0] })), cote(1, 1550, -1, 420, () => tete(g, s.noms[1], 1550, 44, 36, { t: s.t, joie: s.joie[1] }));
    roi(116, b.couronnes(0), CAMPS[0]), roi(1416, b.couronnes(1), CAMPS[1]);
  }
  const r = max(0, b.duree - b.t), presse = r < 11, d = b.double;
  pave(g, d ? "#8f3fd6" : "#fff6e2", 720, 8, 160, 68, 26), write(g, `${floor(r / 60)}:${String(floor(r % 60)).padStart(2, "0")}`, 800, 42, { size: 46 * (presse ? 1 + 0.1 * abs(sin(s.t * 6)) : 1), color: presse ? "#ff3b4e" : d ? "#fff" : "#2b1220" });
  if (d) write(g, "Double !", 800, 100, { size: 34, color: "#d9a8ff", shade: "rgba(0,0,0,.6)" });
}
