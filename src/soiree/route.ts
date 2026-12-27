// A road that comes towards you, whatever country it goes through: fields, or the living room of Monique.
import { abs, clamp, cos, disc, floor, max, min, PI, sin, TAU, write, type G } from "./pinceau";
import type { Look } from "./garde-robe";
import { tete } from "./tetes";
import type { Tete } from "./textes";
import { forme, INK, pave, rond, trait } from "./traits";

export type Pays = "champs" | "tournesols" | "soir" | "village" | "mer" | "salon" | "frigo";
const HY = 330, h = (n: number) => { const x = sin(n * 91.7 + 47.3) * 24634.6345; return x - floor(x); };
const TEINTES: Record<Pays, { ciel: [string, string]; sol: [string, string]; route: [string, string]; bord: [string, string]; ligne: string }> = {
  champs: { ciel: ["#6fc7f5", "#e6f7ff"], sol: ["#8fca5a", "#83bf50"], route: ["#5d5a66", "#575460"], bord: ["#fffaf0", "#e2343f"], ligne: "#fffaf0" },
  tournesols: { ciel: ["#ffb84d", "#fff0c0"], sol: ["#c9b04a", "#bfa540"], route: ["#6a6468", "#645e62"], bord: ["#fffaf0", "#7a5a2a"], ligne: "#fff6c9" },
  soir: { ciel: ["#5a3a8a", "#ff9f7a"], sol: ["#5a7a5a", "#527052"], route: ["#4a4458", "#443e52"], bord: ["#ffd9b8", "#8a4a6a"], ligne: "#ffe9a8" },
  village: { ciel: ["#8fd0ff", "#fff1e0"], sol: ["#d9c9a0", "#d0bf94"], route: ["#6b6570", "#655f6a"], bord: ["#fffaf0", "#3a86ff"], ligne: "#fffaf0" },
  mer: { ciel: ["#0d4a7a", "#1f8fb0"], sol: ["#d9c48a", "#cdb67a"], route: ["#2f7a8a", "#2a7080"], bord: ["#ff8fb0", "#ffcf3f"], ligne: "#9ff0e0" },
  salon: { ciel: ["#e8b0a0", "#f3d3b8"], sol: ["#a8683a", "#9c5e33"], route: ["#b3364f", "#a82f47"], bord: ["#ffcf3f", "#7a1f33"], ligne: "#ffe3b0" },
  frigo: { ciel: ["#dff3ff", "#f6fcff"], sol: ["#e6f3fb", "#dbebf6"], route: ["#b9cfdd", "#b0c7d6"], bord: ["#ffffff", "#8fb8d0"], ligne: "#5c93b5" },
};
/** Something beside the road, or on it: its feet at (0, 0), about 100 tall. */
export type Bord = "arbre" | "tournesol" | "maison" | "botte" | "poteau" | "corail" | "poisson" | "canape" | "lampe" | "yaourt" | "fromage" | "vache" | "mouton" | "brebis";
const BORDS: Record<Pays, Bord[]> = { champs: ["arbre", "arbre", "botte"], tournesols: ["tournesol", "tournesol", "tournesol", "botte"], soir: ["arbre", "poteau", "arbre"], village: ["maison", "maison", "arbre"], mer: ["corail", "poisson", "corail"], salon: ["canape", "lampe", "maison"], frigo: ["yaourt", "fromage", "yaourt"] };
export function bord(g: G, k: Bord, n: number, t: number, o: { fuit?: number; face?: number } = {}) {
  g.lineCap = g.lineJoin = "round";
  if (k === "arbre") trait(g, "#6a4a2a", 9, 0, 0, 0, -44), rond(g, "#4f9a4a", -14, -58, 25), rond(g, "#5fae55", 14, -64, 27), rond(g, "#6fbe62", 0, -84, 23);
  else if (k === "tournesol") { trait(g, "#4f8a3a", 6, 0, 0, 3 * sin(t + n), -64); g.save(), g.translate(3 * sin(t + n), -70); for (let i = 0; i < 9; i++) g.rotate(TAU / 9), rond(g, "#ffcf3f", 0, -17, 7, 12); rond(g, "#6a3a1a", 0, 0, 13), rond(g, "#fff", -4, -3, 3), rond(g, "#fff", 5, -3, 3), g.restore(); }
  else if (k === "maison") pave(g, ["#fff1d6", "#ffd9b8", "#e9e0ff"][abs(n) % 3], -56, -76, 112, 76, 0), forme(g, "#b3553a", -66, -74, 0, -118, 66, -74), pave(g, "#5c93b5", -40, -56, 24, 26, 3), pave(g, "#8a5a2a", 8, -46, 26, 46, 3);
  else if (k === "botte") rond(g, "#e0b84a", 0, -26, 34, 28), rond(g, "#c99a30", 0, -26, 20, 17), rond(g, "#e0b84a", 0, -26, 9, 8);
  else if (k === "poteau") trait(g, "#4a3a3a", 7, 0, 0, 0, -120), trait(g, "#4a3a3a", 6, -30, -104, 30, -104);
  else if (k === "corail") for (let i = -2; i < 3; i++) trait(g, ["#ff5d8f", "#ff9f1c", "#b794ff"][abs(n) % 3], 11, 0, 0, i * 11, -40, i * 24 + 5 * sin(t * 1.5 + i), -78 + abs(i) * 12);
  else if (k === "poisson") { const c = ["#ffcf3f", "#ff7a4a", "#7be0ff"][abs(n) % 3]; g.save(), g.translate(24 * sin(t * 0.9 + n), -96 + 8 * sin(t * 2 + n)), rond(g, c, 0, 0, 30, 20), forme(g, c, 24, 0, 48, -17, 48, 17), rond(g, "#fff", -13, -4, 7), rond(g, INK, -15, -4, 3.5), g.restore(); }
  else if (k === "canape") pave(g, "#7a9a5a", -84, -78, 168, 60, 18), pave(g, "#8fb06a", -96, -52, 36, 46, 14), pave(g, "#8fb06a", 60, -52, 36, 46, 14), pave(g, "#93b56e", -62, -40, 124, 32, 10), pave(g, "#ff9f1c", -46, -68, 30, 30, 6);
  else if (k === "lampe") trait(g, "#8a5a2a", 7, 0, 0, 0, -92), forme(g, "#ffe9a8", -34, -84, 34, -84, 20, -130, -20, -130), rond(g, "rgba(255,240,170,.25)", 0, -86, 74);
  else if (k === "yaourt") forme(g, ["#ff8fb0", "#fff6e2", "#8fd6f0"][abs(n) % 3], -32, -76, 32, -76, 24, 0, -24, 0), pave(g, "#e6eef4", -37, -84, 74, 11, 4), pave(g, "#fff", -20, -52, 40, 24, 5), rond(g, "#e2343f", 0, -40, 7);
  else if (k === "fromage") forme(g, "#ffd257", -62, 0, 62, 0, 62, -34, -62, -64), forme(g, "#ffe389", -62, -64, 62, -34, 40, -58), rond(g, "#e0ad2f", -20, -26, 10), rond(g, "#e0ad2f", 24, -16, 7);
  else {
    // On the road, looking straight at you.
    const f = o.fuit ?? 0;
    g.save(), g.translate(0, -abs(sin(f * 22)) * 14 * min(1, f * 6));
    if (k === "vache") {
      for (const s of [-1, 1]) trait(g, "#e9dccb", 13, s * 24, -8, s * 24, -40);
      rond(g, "#fff6ea", 0, -66, 48, 36), rond(g, "#3a2a2a", -24, -74, 17, 13), rond(g, "#3a2a2a", 26, -56, 14, 12), rond(g, "#fff6ea", 0, -98, 27, 25), rond(g, "#3a2a2a", 13, -106, 11, 13), rond(g, "#f7a8b8", 0, -84, 20, 12), rond(g, "#8a4a5a", -7, -84, 3), rond(g, "#8a4a5a", 7, -84, 3);
      for (const s of [-1, 1]) rond(g, "#fff6ea", s * 34, -106, 13, 7, s * 0.4), trait(g, "#d9c9a0", 6, s * 15, -120, s * 20, -132), rond(g, "#fff", s * 11, -104, 6), rond(g, INK, s * 11, -103, 3), trait(g, INK, 2.5, s * 5, -109, s * 17, -109);
      trait(g, "#8ac24a", 3, 9, -78, 24, -72);
    } else {
      for (const s of [-1, 1]) trait(g, "#3a3036", 9, s * 17, -4, s * 17, -28);
      for (let i = 0; i < 8; i++) rond(g, "#fffaf0", cos((i / 8) * TAU) * 24, -50 + sin((i / 8) * TAU) * 16, 17);
      rond(g, "#3a3036", 0, -58, 16, 20), rond(g, "#fff", -6, -62, 5), rond(g, "#fff", 6, -62, 5), rond(g, INK, -6, -62, 2.4), rond(g, INK, 6, -62, 2.4), rond(g, "#fffaf0", 0, -78, 14, 9), rond(g, "#3a3036", 0, -44, 6, 2 + 4 * min(1, f * 5));
      for (const s of [-1, 1]) rond(g, "#3a3036", s * 21, -62, 10, 5, s * 0.3);
    }
    g.restore();
  }
}
export interface Obstacle { k: Bord; z: number; x: number; fuit: number; tape?: boolean }
/** `z`: how far the next fork is; the road splits there. */
export function route(g: G, pays: Pays, pos: number, x: number, c: number, t: number, o: { fourche: number | null; betes: Obstacle[]; vache?: number; tremble?: number }) {
  const T = TEINTES[pays], ciel = g.createLinearGradient(0, 0, 0, HY);
  ciel.addColorStop(0, T.ciel[0]), ciel.addColorStop(1, T.ciel[1]), (g.fillStyle = ciel), g.fillRect(0, 0, 1600, HY + 2);
  const fuite = -c * 340000;
  if (pays === "salon") { for (let i = 0; i < 16; i++) (g.fillStyle = "rgba(255,255,255,.16)"), g.fillRect(((i * 110 + fuite * 0.2) % 1760 + 1760) % 1760 - 80, 0, 36, HY); pave(g, "#8a5a2a", 620 + fuite * 0.3, 60, 300, 190, 8), pave(g, "#fff1d6", 638 + fuite * 0.3, 78, 264, 154, 4), rond(g, "#e4e0f2", 770 + fuite * 0.3, 132, 44, 36), rond(g, "#f2c9b0", 770 + fuite * 0.3, 162, 32, 38), rond(g, INK, 758 + fuite * 0.3, 158, 4), rond(g, INK, 782 + fuite * 0.3, 158, 4), write(g, "Monique", 770 + fuite * 0.3, 218, { size: 22, color: INK }); }
  else if (pays === "mer") for (let i = 0; i < 14; i++) { const u = (t * 0.12 + i / 14) % 1; g.fillStyle = "rgba(255,255,255,.3)", disc(g, 120 * i + 30 * sin(t + i), HY - u * HY, 5 + (i % 4) * 4), g.fill(); }
  else if (pays === "frigo") { for (let i = 0; i < 3; i++) (g.fillStyle = "#c9dfea"), g.fillRect(0, 70 + i * 92, 1600, 7); rond(g, "#fff9d0", 800, 24, 90, 40); for (let i = 0; i < 12; i++) pave(g, ["#e2343f", "#7bc24a", "#ff9f1c"][i % 3], ((i * 150 + fuite * 0.3) % 1800 + 1800) % 1800 - 100, 186, 46, 68, 12); }
  else {
    rond(g, "#fff6d0", 1210, 96, 46);
    const loin = { champs: "#7fb878", tournesols: "#d8a84a", soir: "#6a4a7a", village: "#b8c890" }[pays];
    for (let i = -1; i < 7; i++) rond(g, loin, ((i * 330 + fuite * 0.4) % 2300 + 2300) % 2300 - 300, HY + 26, 260, 96 + 40 * h(i));
  }
  const M = 46, cote = o.fourche, objets: { z: number; draw: () => void }[] = [], P = (z: number) => ({ y: HY + 5600 / z, w: 8200 / z, x: 800 - (x * 8200) / z + 4600 * c * z });
  // How far apart the two roads are, and how wide each.
  const part = (z: number) => (cote === null || z < cote ? 0 : min(2.6, 0.5 + (z - cote) * 0.05));
  for (let i = M; i >= 0; i--) {
    const z0 = 9 + i * i * 0.11 + i * 0.6, z1 = 9 + (i + 1) * (i + 1) * 0.11 + (i + 1) * 0.6, a = P(z1), b = P(z0), k = floor((pos + z0) / 9) % 2 ? 1 : 0;
    g.fillStyle = T.sol[k], g.fillRect(0, a.y - 1, 1600, b.y - a.y + 2);
    const qa = part(z1), qb = part(z0);
    for (const s of qb || qa ? [-1, 1] : [0]) {
      const l = s ? 0.66 : 1, ax = a.x + s * qa * a.w, bx = b.x + s * qb * b.w;
      forme(g, T.bord[k], ax - a.w * l * 1.1, a.y - 1, ax + a.w * l * 1.1, a.y - 1, bx + b.w * l * 1.1, b.y + 1, bx - b.w * l * 1.1, b.y + 1);
      forme(g, T.route[k], ax - a.w * l, a.y - 1, ax + a.w * l, a.y - 1, bx + b.w * l, b.y + 1, bx - b.w * l, b.y + 1);
      if (k) forme(g, T.ligne, ax - a.w * 0.03, a.y, ax + a.w * 0.03, a.y, bx + b.w * 0.03, b.y, bx - b.w * 0.03, b.y);
    }
  }
  const L = BORDS[pays];
  for (let n = floor((pos + 12) / 13); n * 13 - pos < 240; n++) for (const s of [-1, 1]) {
    const z = n * 13 - pos;
    if (z < 10 || (cote !== null && z > cote - 14) || h(n * 3 + s) < 0.2) continue;
    objets.push({ z, draw: () => bord(g, L[floor(h(n * 7 + s * 3) * L.length)], n, t) });
    const o2 = objets[objets.length - 1], p = P(z), k = p.w / 210, px = p.x + s * p.w * (1.55 + h(n + s * 9) * 1.1), draw = o2.draw;
    o2.draw = () => (g.save(), g.translate(px, p.y), g.scale(k, k), draw(), g.restore());
  }
  for (const b of o.betes) if (b.z > 9 && b.z < 240) {
    const p = P(b.z), k = p.w / 260;
    objets.push({ z: b.z, draw: () => (g.save(), g.translate(p.x + b.x * p.w, p.y), g.scale(k, k), g.fillStyle = "rgba(0,0,0,.25)", disc(g, 0, 2, 46, 9), g.fill(), bord(g, b.k, 0, t, { fuit: b.fuit }), g.restore()) });
  }
  if (cote !== null && cote > 9 && cote < 240) {
    const p = P(cote), k = p.w / 300;
    objets.push({ z: cote, draw: () => {
      g.save(), g.translate(p.x, p.y), g.scale(k, k), trait(g, "#8a8f9a", 12, 0, 0, 0, -120), forme(g, "#ffcf3f", 0, -210, 60, -106, -60, -106), pave(g, INK, -5, -176, 10, 34, 4), rond(g, INK, 0, -126, 6), g.restore();
      if (o.vache) g.save(), g.translate(p.x + o.vache * p.w * 1.5, p.y), g.scale(k * 1.4, k * 1.4), bord(g, "vache", 0, t), g.restore();
    } });
  }
  objets.sort((a, b) => b.z - a.z).forEach((q) => q.draw());
}
/** Seen from behind, with the suitcases and the two of them inside. */
export function voiture(g: G, x: number, y: number, a: number, t: number, o: { v: number; choc: number; tetes: { id: Tete; look?: Look | null; joie: number }[]; pilote: number; pays: Pays }) {
  const s = 1.28, b = 2.4 * sin(t * 30) * clamp(o.v / 50) + 26 * abs(sin(o.choc * 9)) * max(0, 1 - o.choc);
  g.save(), g.translate(x, y - b), g.scale(s, s), g.rotate(a * 0.07 + 0.2 * sin(o.choc * 14) * max(0, 1 - o.choc)), (g.lineCap = g.lineJoin = "round");
  g.fillStyle = "rgba(0,0,0,.35)", disc(g, 0, b / s + 4, 150, 16), g.fill();
  for (const k of [-1, 1]) pave(g, "#241c26", k * 104 - 20, -38, 40, 42, 9);
  // The roof rack: everything they own, and a rubber ring.
  pave(g, "#8a5a2a", -84, -262, 92, 42, 7), pave(g, "#c98f5a", -70, -296, 62, 38, 7), pave(g, "#3a86ff", 12, -254, 66, 34, 9), g.save(), g.translate(44, -274), g.scale(1, 0.62), (g.strokeStyle = "#ff8fb0"), (g.lineWidth = 17), disc(g, 0, 0, 27), g.stroke(), g.restore(), trait(g, "#e6e0ea", 5, -100, -218, 100, -218);
  g.fillStyle = "#4fb8a8", g.beginPath(), g.moveTo(-100, -118), g.quadraticCurveTo(-92, -216, -58, -218), g.lineTo(58, -218), g.quadraticCurveTo(92, -216, 100, -118), g.fill();
  g.save(), g.beginPath(), g.moveTo(-82, -124), g.quadraticCurveTo(-76, -202, -50, -203), g.lineTo(50, -203), g.quadraticCurveTo(76, -202, 82, -124), g.closePath(), g.fillStyle = o.pays === "mer" ? "#7fd0e6" : "#cfeefa", g.fill(), g.clip();
  o.tetes.forEach((q, i) => tete(g, q.id, (i === o.pilote ? -40 : 40) - a * 8, -138 + 3 * sin(t * 12 + i), 38, { t, joie: q.joie, oeil: a * 0.8 }));
  g.restore();
  pave(g, "#4fb8a8", -128, -124, 256, 92, 30), pave(g, "#3a9a8c", -128, -72, 256, 40, 16), pave(g, "#e6e0ea", -134, -52, 268, 17, 8);
  for (const k of [-1, 1]) rond(g, "#e2343f", k * 104, -92, 13, 16), rond(g, "#ff9f1c", k * 104, -70, 8);
  pave(g, "#fffaf0", -44, -92, 88, 30, 5), write(g, "MAR 100", 0, -76, { size: 20, w: 84, rows: 1, color: INK });
  g.globalAlpha = 0.5 * clamp(o.v / 40);
  for (let i = 0; i < 3; i++) { const u = (t * 2 + i / 3) % 1; rond(g, "#e9e4ee", 84 + u * 34, -26 + u * 14, 6 + u * 16); }
  g.restore();
}
/** A little face in a box, and what it thinks of you. */
export function boitier(g: G, x: number, y: number, r: number, t: number, o: { humeur: number; bouche: number; mot: string; fleche: number }) {
  g.save(), g.translate(x, y), g.scale(r / 100, r / 100), g.rotate(0.02 * sin(t * 2)), (g.lineCap = "round");
  trait(g, "#2b2b36", 20, 0, 80, 0, 190), pave(g, "#2b2b36", -150, -100, 300, 190, 28), pave(g, o.humeur < 0 ? "#5a2a3f" : "#1f5a5f", -134, -84, 268, 158, 16);
  const c = o.humeur < 0 ? "#ff9fb4" : "#9ff0d8", cl = (t * 0.31) % 1 > 0.96 ? 0.1 : 1;
  g.save(), g.translate(-60, -8);
  for (const s of [-1, 1]) rond(g, c, s * 26, -16, 8, 14 * cl), trait(g, c, 6, s * 13, -42 - o.humeur * -9, s * 40, -42 + o.humeur * 9 * -1 + (o.humeur < 0 ? -14 : 0));
  if (o.bouche > 0.08) rond(g, c, 0, 26, 20, 5 + 20 * o.bouche);
  else g.strokeStyle = c, (g.lineWidth = 6), g.beginPath(), o.humeur < 0 ? g.arc(0, 40, 18, PI + 0.4, TAU - 0.4) : g.arc(0, 14, 18, 0.4, PI - 0.4), g.stroke();
  g.restore();
  if (o.fleche) g.save(), g.translate(68, -24), g.scale(o.fleche, 1), forme(g, "#ffcf3f", 34, 0, 0, -30, 0, -12, -32, -12, -32, 12, 0, 12, 0, 30), g.restore();
  write(g, o.mot, o.fleche ? 68 : 62, o.fleche ? 44 : 0, { size: 28, w: 120, rows: 3, color: "#fffaf0" });
  g.restore();
}
