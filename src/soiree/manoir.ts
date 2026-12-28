// The manor, cut open like a doll's house: six rooms, a staircase, a storm. Each room is painted once and kept.
import { PIECES, type Affaire, type Piece, type Sol, type Truc } from "./affaire";
import { abs, atan2, box, clamp, cos, disc, exp, floor, hypot, lerp, max, min, PI, random, sin, smooth, TAU, type G } from "./pinceau";
import { bete, bo, fo, li, objet, ro } from "./suspects";
import { tete } from "./tetes";
import type { Mode, Tete } from "./textes";

/** Where things are on the wall. */
export const LX = 116, LW = 392, LH = 250, PAS = 400, TOUR = 1330, HAUT = [178, 446] as const;
export const SOLS = [178 + 238, 446 + 238] as const;
export const coin = (p: number): [number, number] => [LX + (p % 3) * PAS, HAUT[floor(p / 3)]];
export const milieu = (p: number, d = 0): [number, number] => [LX + (p % 3) * PAS + LW / 2 + d, SOLS[floor(p / 3)]];

const deg = (g: G, y0: number, y1: number, ...c: string[]) => { const d = g.createLinearGradient(0, y0, 0, y1); c.forEach((x, i) => d.addColorStop(i / (c.length - 1), x)); return d; };
const toile = (w: number, h: number, f: (g: G) => void, k = 1) => { const c = document.createElement("canvas"); c.width = Math.ceil(w * k), (c.height = Math.ceil(h * k)); const g = c.getContext("2d")!; g.scale(k, k), f(g); return c; };
const cadre = (g: G, x: number, y: number, w: number, h: number, c: string, d = "#d9a441") => (bo(g, "rgba(0,0,0,.28)", x + 3, y + 5, w, h, 3), bo(g, d, x, y, w, h, 3), bo(g, c, x + 6, y + 6, w - 12, h - 12, 2));
const fenetre = (g: G, x: number, y: number, w: number, h: number, r: string) => {
  bo(g, "#f0e2c8", x - 6, y - 6, w + 12, h + 12, 4), (g.fillStyle = deg(g, y, y + h, "#1b2350", "#35427e")), g.fillRect(x, y, w, h);
  for (let i = 0; i < 9; i++) li(g, "rgba(180,205,255,.35)", 1.6, x + ((i * 37) % w), y + ((i * 53) % (h - 14)), x + ((i * 37) % w) - 3, y + ((i * 53) % (h - 14)) + 13);
  g.fillStyle = "#f0e2c8", g.fillRect(x + w / 2 - 2.5, y, 5, h), g.fillRect(x, y + h * 0.45, w, 4);
  for (const k of [-1, 1]) { const X = k < 0 ? x - 16 : x + w + 16; fo(g, r, X, y - 14, [X - k * (w * 0.42), y - 14], [X - k * w * 0.36, y + h * 0.45, X - k * 2, y + h * 0.62], [X - k * 5, y + h + 22], [X + k * 4, y + h + 22]); }
  bo(g, "#c98f3a", x - 26, y - 19, w + 52, 8, 4);
};
const lustre = (g: G, x: number, l: number, c = "#ffd98a") => {
  li(g, "#33203a", 3, x, 0, x, l); const d = g.createRadialGradient(x, l + 14, 4, x, l + 14, 150); d.addColorStop(0, "rgba(255,222,150,.55)"), d.addColorStop(1, "rgba(255,222,150,0)"), (g.fillStyle = d), g.fillRect(x - 150, l - 130, 300, 300);
  fo(g, "#c98f3a", x - 26, l + 16, [x - 14, l - 4], [x + 14, l - 4], [x + 26, l + 16]), ro(g, c, x, l + 17, 12, 7);
};
const table = (g: G, x: number, y: number, w: number, h: number, c: string) => (bo(g, c, x, y, w, 11, 4), bo(g, c, x + 9, y + 9, 9, h - 9), bo(g, c, x + w - 18, y + 9, 9, h - 9));
const plante = (g: G, x: number, y: number, h: number, pot = "#c1602f") => { for (let i = -3; i <= 3; i++) g.strokeStyle = i % 2 ? "#2f8f4e" : "#3fae62", (g.lineWidth = 9), (g.lineCap = "round"), g.beginPath(), g.moveTo(x, y - 30), g.quadraticCurveTo(x + i * 9, y - h, x + i * 17, y - h + abs(i) * 15), g.stroke(); fo(g, pot, x - 21, y - 34, [x + 21, y - 34], [x + 15, y], [x - 15, y]); };
const livres = (g: G, x: number, y: number, w: number, h: number, s: number) => { const C = ["#b23a48", "#2f6690", "#e0a458", "#4f772d", "#6d4c7d", "#f0e2c8", "#1d3557"]; for (let X = x, i = s; X < x + w - 8; i++) { const l = 7 + ((i * 7) % 6), q = h * (0.72 + ((i * 13) % 9) / 32); bo(g, C[(i * 5 + s) % 7], X, y + h - q, l, q, 1.5), (X += l + 1.5); } };

const SOL: Record<Sol, (g: G) => void> = {
  carrelage: (g) => { g.fillStyle = "#e9eef2", g.fillRect(0, 208, LW, 42); for (let r = 0; r < 3; r++) for (let i = -2; i < 16; i++) if ((i + r) % 2) { const y = 208 + r * 14, a = 1 + r * 0.12, b = a + 0.12, X = (q: number, k: number) => LW / 2 + (q * 30 - LW / 2) * k; fo(g, "#7f9db0", X(i, a), y, [X(i + 1, a), y], [X(i + 1, b), y + 14], [X(i, b), y + 14]); } },
  parquet: (g) => { g.fillStyle = "#a8683a", g.fillRect(0, 208, LW, 42); for (let r = 0; r < 3; r++) { g.fillStyle = ["#a8683a", "#b77645", "#99592f"][r], g.fillRect(0, 208 + r * 14, LW, 14), li(g, "rgba(60,25,10,.45)", 1.6, 0, 208 + r * 14, LW, 208 + r * 14); for (let i = 0; i < 6; i++) li(g, "rgba(60,25,10,.45)", 1.6, 40 + i * 74 - r * 27, 209 + r * 14, 36 + i * 74 - r * 27, 221 + r * 14); } },
  tapis: (g) => { g.fillStyle = "#7c4a2d", g.fillRect(0, 208, LW, 42), fo(g, "#8e1f3b", 34, 215, [LW - 34, 215], [LW - 10, 245], [10, 245]), fo(g, "#d8a448", 46, 218, [LW - 46, 218], [LW - 27, 242], [27, 242]), fo(g, "#a42a49", 53, 221, [LW - 53, 221], [LW - 37, 239], [37, 239]); for (let i = 0; i < 8; i++) fo(g, "#d8a448", 82 + i * 33, 224, [92 + i * 33, 230], [82 + i * 33, 236], [72 + i * 33, 230]); for (let i = 0; i < 15; i++) li(g, "#d8a448", 2, 14 + i * 26, 245, 12 + i * 26, 249); },
};
const MUR: Record<Piece, [string, string, string]> = {
  cuisine: ["#f1c27b", "#d99a4e", "#8c4f2b"], bains: ["#9adbd3", "#69b8b4", "#2f7f86"], buanderie: ["#b9c7e8", "#8fa3cf", "#4e6396"], veranda: ["#cfe8b2", "#9ec97b", "#4d8048"],
  biblio: ["#8c5a3c", "#6b3f28", "#40220f"], billard: ["#3f8f6b", "#2a6e51", "#17452f"], musique: ["#c78fc4", "#9a5f9e", "#5a2f63"], armes: ["#9d8f86", "#76685f", "#443730"],
  salon: ["#d9645a", "#ac403f", "#641c26"], chambre: ["#8c9be8", "#6573c4", "#343f86"], bureau: ["#6fae9b", "#478675", "#1f4f45"], boudoir: ["#f2a0bd", "#d6749a", "#8a3460"],
};
/** What each room is made of, in 392 by 250. */
const MEUBLES: Record<Piece, (g: G) => void> = {
  cuisine: (g) => {
    fenetre(g, 166, 42, 62, 66, "#d7263d"), bo(g, "#f6ead6", 250, 30, 124, 48, 5), bo(g, "#e0cfae", 254, 34, 56, 40, 3), bo(g, "#e0cfae", 314, 34, 56, 40, 3), ro(g, "#8c4f2b", 304, 54, 3), ro(g, "#8c4f2b", 320, 54, 3);
    bo(g, "#3a3f4b", 20, 118, 92, 96, 6), bo(g, "#22252e", 30, 146, 72, 52, 5), bo(g, "#ff9d3c", 38, 156, 56, 32, 4), bo(g, "#c9d2dc", 20, 112, 92, 10, 3); for (let i = 0; i < 4; i++) ro(g, "#e8ecf1", 34 + i * 21, 134, 5);
    fo(g, "#8b97a6", 26, 40, [106, 40], [118, 84], [14, 84]), bo(g, "#8b97a6", 48, 0, 36, 42), bo(g, "#d7263d", 36, 88, 38, 25, 5), li(g, "#8c1c2c", 5, 74, 98, 92, 94);
    table(g, 226, 150, 146, 62, "#8c4f2b"), ro(g, "#fff1d6", 268, 146, 24, 6), ro(g, "#e36a5c", 260, 139, 9), ro(g, "#e0a92f", 274, 138, 9), bo(g, "#3f7d58", 324, 118, 13, 33, 4), bo(g, "#3f7d58", 328, 107, 5, 14, 2);
  },
  bains: (g) => {
    for (let y = 0; y < 5; y++) for (let x = 0; x < 14; x++) (g.strokeStyle = "rgba(255,255,255,.28)"), (g.lineWidth = 1.5), g.strokeRect(x * 28, 74 + y * 27, 28, 27);
    fenetre(g, 44, 26, 48, 46, "#fff1d6"), cadre(g, 280, 40, 72, 82, "#cfeef2"), li(g, "rgba(255,255,255,.7)", 5, 296, 96, 326, 62);
    fo(g, "#fff", 28, 140, [196, 140], [190, 206, 160, 208], [64, 208], [34, 206, 28, 140]), bo(g, "#fff", 20, 132, 184, 14, 7), ro(g, "#c98f3a", 60, 211, 9), ro(g, "#c98f3a", 160, 211, 9), li(g, "#c9d2dc", 7, 190, 132, 190, 104, 172, 104); for (const [x, y, r] of [[54, 128, 15], [76, 120, 19], [102, 124, 17], [126, 128, 13], [88, 134, 14]]) ro(g, "#eefaff", x, y, r);
    ro(g, "#ffcf3f", 146, 126, 11, 9), ro(g, "#ffcf3f", 154, 117, 7), fo(g, "#ff8c2b", 159, 116, [167, 118], [159, 121]);
    bo(g, "#fff", 268, 144, 96, 16, 6), bo(g, "#fff", 304, 158, 24, 54), li(g, "#c9d2dc", 6, 316, 144, 316, 130, 302, 130), bo(g, "#e2739b", 224, 118, 30, 50, 4), li(g, "#c9d2dc", 4, 218, 118, 260, 118);
  },
  buanderie: (g) => {
    for (const x of [22, 118]) bo(g, "#f4f6fa", x, 112, 86, 100, 8), ro(g, "#8b97a6", x + 43, 164, 32), ro(g, "#22304f", x + 43, 164, 25), ro(g, "#6ab7e8", x + 43, 170, 20, 14), ro(g, "#e2739b", x + 37, 165, 9, 6), bo(g, "#ffcf3f", x + 10, 120, 24, 8, 3), ro(g, "#d7263d", x + 70, 124, 5);
    li(g, "#f0e2c8", 3, 0, 46, 392, 34); for (const [x, c, w, h] of [[34, "#d7263d", 38, 48], [92, "#fff1d6", 46, 40], [160, "#2f6690", 30, 56], [214, "#e0a458", 44, 38], [286, "#3fae62", 34, 50]] as const) bo(g, c, x, 45 - x * 0.03, w, h, 4), bo(g, "#8c4f2b", x + 5, 38 - x * 0.03, 5, 13, 1), bo(g, "#8c4f2b", x + w - 10, 38 - x * 0.03, 5, 13, 1);
    table(g, 236, 146, 132, 66, "#c9d2dc"), fo(g, "#495a86", 262, 145, [318, 145], [306, 126, 278, 122]), li(g, "#22304f", 7, 276, 121, 304, 119), bo(g, "#fff", 334, 122, 26, 24, 3), bo(g, "#ffcf3f", 338, 128, 18, 8, 2);
  },
  veranda: (g) => {
    g.fillStyle = "#1c2756", g.fillRect(0, 0, LW, 150); for (let i = 0; i < 26; i++) li(g, "rgba(180,205,255,.4)", 1.6, (i * 61) % LW, (i * 43) % 130, ((i * 61) % LW) - 4, ((i * 43) % 130) + 16);
    ro(g, "#f5edd0", 320, 40, 19), ro(g, "#1c2756", 328, 35, 17); for (let i = 0; i <= 6; i++) bo(g, "#f0e2c8", i * 65 - 3, 0, 6, 156); bo(g, "#f0e2c8", 0, 72, LW, 5), bo(g, "#f0e2c8", 0, 148, LW, 10), bo(g, "#7fae62", 0, 158, LW, 50);
    plante(g, 44, 212, 138), plante(g, 356, 212, 160, "#2f6690"), plante(g, 306, 212, 84, "#e0a458"), fo(g, "#b9783f", 110, 212, [118, 150], [214, 150], [222, 212], [206, 212], [200, 178], [132, 178], [126, 212]), fo(g, "#d49a5e", 114, 150, [120, 96, 166, 92], [212, 96, 218, 150]), bo(g, "#e2739b", 134, 142, 64, 13, 6), bo(g, "#c98f3a", 240, 160, 40, 7, 3), li(g, "#c98f3a", 5, 260, 166, 260, 210), bo(g, "#fff1d6", 252, 146, 15, 14, 3);
  },
  biblio: (g) => {
    for (const x of [14, 268]) { bo(g, "#3a1d0c", x, 26, 112, 186, 4); for (let r = 0; r < 4; r++) bo(g, "#251005", x + 7, 33 + r * 44, 98, 37), livres(g, x + 9, 35 + r * 44, 94, 35, x + r * 3); }
    cadre(g, 162, 28, 70, 56, "#2f6690"), ro(g, "#f5edd0", 197, 50, 12), fo(g, "#1d3557", 168, 78, [186, 58], [200, 70], [216, 54], [226, 78]);
    li(g, "#b9783f", 7, 144, 212, 156, 22), li(g, "#b9783f", 7, 166, 212, 172, 22); for (let i = 0; i < 7; i++) li(g, "#b9783f", 5, 147 + i * 1.6, 188 - i * 25, 169 + i * 0.6, 188 - i * 25);
    fo(g, "#8e1f3b", 188, 212, [190, 148], [184, 118, 220, 116], [254, 118, 250, 148], [252, 212]), bo(g, "#a42a49", 182, 168, 76, 26, 10), bo(g, "#33203a", 192, 208, 8, 8), bo(g, "#33203a", 240, 208, 8, 8);
  },
  billard: (g) => {
    cadre(g, 34, 34, 82, 60, "#c1121f"), ro(g, "#fff1d6", 75, 64, 20), ro(g, "#1d1026", 75, 64, 12), ro(g, "#c1121f", 75, 64, 5), li(g, "#ffcf3f", 3, 75, 64, 106, 40);
    for (let i = 0; i < 4; i++) li(g, ["#d49a5e", "#b9783f", "#e0b77e", "#8c4f2b"][i], 5, 324 + i * 13, 178, 328 + i * 13, 44); bo(g, "#40220f", 314, 160, 66, 12, 3), bo(g, "#40220f", 316, 62, 62, 8, 3);
    bo(g, "#5a2f14", 78, 138, 236, 26, 8), bo(g, "#1f9d63", 88, 134, 216, 13, 4), bo(g, "#40220f", 96, 162, 20, 50, 4), bo(g, "#40220f", 276, 162, 20, 50, 4); for (const [x, c] of [[134, "#ffcf3f"], [152, "#d7263d"], [200, "#fff"], [240, "#2f6690"], [256, "#1d1026"]] as const) ro(g, c, x, 129, 7), ro(g, "rgba(255,255,255,.7)", x - 2, 127, 2);
    bo(g, "#1f4f3a", 136, 60, 120, 18, 9), li(g, "#33203a", 3, 160, 0, 160, 60), li(g, "#33203a", 3, 232, 0, 232, 60);
  },
  musique: (g) => {
    fenetre(g, 40, 38, 58, 78, "#5a2f63"), cadre(g, 300, 32, 62, 72, "#fff1d6"), ro(g, "#5a2f63", 331, 64, 15, 18), bo(g, "#fff", 318, 50, 26, 9, 4);
    fo(g, "#171021", 132, 146, [150, 108, 230, 112], [300, 112, 316, 146], [316, 164], [132, 164]), fo(g, "#2b1e3b", 176, 112, [236, 50], [318, 82], [302, 118]), bo(g, "#fff", 124, 146, 76, 9, 2); for (let i = 0; i < 8; i++) bo(g, "#171021", 129 + i * 9, 146, 4, 5); bo(g, "#171021", 150, 162, 10, 50), bo(g, "#171021", 294, 162, 10, 50), bo(g, "#8e1f3b", 82, 176, 40, 10, 5), li(g, "#33203a", 6, 90, 186, 86, 211), li(g, "#33203a", 6, 114, 186, 118, 211);
    li(g, "#d49a5e", 9, 356, 118, 356, 172), ro(g, "#b9783f", 356, 176, 22, 18), ro(g, "#b9783f", 356, 200, 27, 21), ro(g, "#5a2f14", 356, 188, 6);
  },
  armes: (g) => {
    ro(g, "#8e1f3b", 100, 66, 36, 42), ro(g, "#ffcf3f", 100, 66, 23, 27), ro(g, "#8e1f3b", 100, 66, 10, 12); for (const k of [-1, 1]) li(g, "#dfe6ee", 6, 100 - k * 48, 18, 100 + k * 48, 116), li(g, "#c98f3a", 8, 100 + k * 40, 100, 100 + k * 34, 108);
    fo(g, "#b9c3cf", 256, 104, [256, 74, 280, 72], [304, 74, 304, 104]), bo(g, "#33203a", 262, 90, 36, 7, 3), li(g, "#d7263d", 7, 280, 72, 292, 50), fo(g, "#8b97a6", 246, 108, [314, 108], [308, 160], [252, 160]), li(g, "#b9c3cf", 15, 248, 118, 240, 156), li(g, "#b9c3cf", 15, 312, 118, 320, 156), bo(g, "#8b97a6", 256, 158, 19, 50, 4), bo(g, "#8b97a6", 285, 158, 19, 50, 4), li(g, "#8c4f2b", 6, 326, 210, 326, 60), fo(g, "#dfe6ee", 318, 62, [326, 34], [334, 62]);
    bo(g, "#5a2f14", 40, 156, 124, 56, 6), bo(g, "#40220f", 40, 176, 124, 7), bo(g, "#ffcf3f", 95, 172, 14, 18, 3);
  },
  salon: (g) => {
    bo(g, "#f0e2c8", 132, 118, 124, 94, 4), bo(g, "#1d0f14", 150, 138, 88, 74, 3), bo(g, "#fff1d6", 124, 108, 140, 13, 4); for (const [x, h, c] of [[172, 30, "#ff7a2b"], [194, 44, "#ff9d3c"], [216, 28, "#ff7a2b"], [194, 24, "#ffe08a"]] as const) fo(g, c, x - 14, 210, [x - 12, 210 - h * 0.7, x, 210 - h], [x + 13, 210 - h * 0.6, x + 14, 210]);
    cadre(g, 150, 26, 88, 70, "#2f6690"), ro(g, "#f7a6c1", 194, 60, 14, 17), li(g, "#f7a6c1", 6, 194, 72, 202, 94), fo(g, "#33203a", 204, 56, [220, 62], [204, 66]);
    bo(g, "#2f6690", 14, 132, 100, 54, 16), bo(g, "#3a7db0", 6, 158, 116, 40, 14), bo(g, "#33203a", 18, 196, 9, 16), bo(g, "#33203a", 100, 196, 9, 16), bo(g, "#ffcf3f", 34, 140, 30, 28, 6);
    li(g, "#c98f3a", 5, 330, 210, 330, 100), fo(g, "#ffe0a0", 302, 102, [316, 62], [344, 62], [358, 102]), ro(g, "#c98f3a", 330, 211, 20, 5), table(g, 276, 164, 40, 48, "#5a2f14");
  },
  chambre: (g) => {
    fenetre(g, 286, 36, 62, 74, "#343f86"), fo(g, "#5a2f14", 26, 212, [26, 104], [70, 78, 114, 104], [114, 212]), bo(g, "#5a2f14", 26, 168, 214, 34, 5), bo(g, "#fff1d6", 34, 146, 200, 32, 12), bo(g, "#fff", 40, 126, 64, 30, 12), fo(g, "#8e1f3b", 106, 146, [170, 134, 234, 148], [240, 192], [106, 192]), bo(g, "#5a2f14", 232, 140, 12, 72, 4);
    table(g, 262, 166, 44, 46, "#8c4f2b"), bo(g, "#d7263d", 272, 146, 20, 20, 9), ro(g, "#fff", 282, 156, 7), li(g, "#33203a", 2, 282, 156, 282, 151), cadre(g, 134, 34, 56, 46, "#e0a458"), ro(g, "#fff1d6", 162, 57, 12);
    bo(g, "#40220f", 336, 128, 48, 84, 4), bo(g, "#5a2f14", 341, 134, 38, 34, 3), bo(g, "#5a2f14", 341, 172, 38, 34, 3), ro(g, "#ffcf3f", 360, 151, 3), ro(g, "#ffcf3f", 360, 189, 3);
  },
  bureau: (g) => {
    bo(g, "#40220f", 16, 34, 92, 178, 4); for (let r = 0; r < 4; r++) bo(g, "#25130a", 22, 40 + r * 42, 80, 35), livres(g, 24, 42 + r * 42, 76, 33, 5 + r * 4);
    bo(g, "#5a2f14", 170, 150, 164, 14, 4), bo(g, "#7c4a2d", 178, 162, 46, 50, 3), bo(g, "#7c4a2d", 280, 162, 46, 50, 3), ro(g, "#ffcf3f", 201, 184, 3), ro(g, "#ffcf3f", 303, 184, 3), li(g, "#c98f3a", 5, 304, 150, 304, 122), fo(g, "#2f8f4e", 278, 124, [290, 106], [318, 106], [330, 124]), bo(g, "#fff1d6", 200, 143, 44, 7, 2), bo(g, "#d7263d", 206, 136, 34, 7, 2), bo(g, "#171021", 250, 130, 18, 20, 3);
    ro(g, "#2f6690", 356, 160, 24), fo(g, "#7fae62", 344, 148, [360, 142, 364, 156], [354, 168, 344, 148]), li(g, "#c98f3a", 5, 356, 184, 356, 210), ro(g, "#c98f3a", 356, 211, 17, 4), cadre(g, 156, 38, 96, 68, "#e9d8a6"), li(g, "#c1121f", 3, 172, 90, 190, 70, 210, 82, 236, 54);
  },
  boudoir: (g) => {
    fenetre(g, 40, 40, 56, 72, "#8a3460"), ro(g, "#d9a441", 250, 84, 40, 52), ro(g, "#dff3f7", 250, 84, 32, 44), li(g, "rgba(255,255,255,.8)", 5, 236, 104, 258, 66), table(g, 200, 146, 100, 66, "#fff1d6"); for (const [x, c, h] of [[214, "#d7263d", 20], [228, "#2f6690", 15], [276, "#ffcf3f", 24]] as const) bo(g, c, x, 146 - h, 10, h, 3), ro(g, "#fff1d6", x + 5, 144 - h, 4);
    fo(g, "#8a3460", 26, 212, [22, 146, 44, 144], [66, 146, 66, 172], [152, 172], [176, 172, 176, 212]), bo(g, "#c4517f", 30, 168, 142, 22, 10), bo(g, "#ffcf3f", 72, 154, 28, 20, 7);
    for (let i = 0; i < 4; i++) bo(g, i % 2 ? "#e9d8a6" : "#d7a5bd", 318 + i * 16, 74 + (i % 2) * 5, 17, 136, 3); ro(g, "#2f8f4e", 334, 108, 5, 12, 0.5), ro(g, "#d7263d", 352, 128, 7), ro(g, "#2f8f4e", 366, 98, 5, 12, -0.5);
  },
};
const peinte: Partial<Record<Piece, HTMLCanvasElement>> = {};
/** One room, 392 by 250, twice as fine. */
export function salle(p: Piece): HTMLCanvasElement {
  return (peinte[p] ??= toile(LW, LH, (g) => {
    const [a, b, d] = MUR[p];
    g.fillStyle = deg(g, 0, 208, a, b), g.fillRect(0, 0, LW, 208);
    if (p !== "bains" && p !== "veranda") for (let x = 14; x < LW; x += 28) bo(g, "rgba(255,255,255,.075)", x, 0, 13, 208);
    bo(g, "rgba(0,0,0,.14)", 0, 0, LW, 9);
    if (p !== "veranda") bo(g, d, 0, 190, LW, 18), bo(g, "rgba(255,255,255,.18)", 0, 190, LW, 3);
    SOL[PIECES[p]](g), bo(g, "rgba(0,0,0,.25)", 0, 208, LW, 5), MEUBLES[p](g), p !== "veranda" && p !== "billard" && lustre(g, p === "biblio" ? 210 : LW / 2, 14);
  }, 2));
}
/** Everything that does not move: cut walls, roof, tower. */
export function maisonOuverte(l: readonly Piece[]): HTMLCanvasElement {
  return toile(1600, 900, (g) => {
    fo(g, "#241a3d", LX - 60, 172, [LX + 60, 58], [LX + 1060, 58], [LX + 1210, 172]);
    for (let r = 0; r < 6; r++) for (let i = 0; i < 46; i++) { const y = 62 + r * 18, x = LX - 46 + i * 28 + (r % 2) * 14, m = (172 - y) * 1.06; if (x > LX - 60 + m && x < LX + 1196 - m) ro(g, (i * 7 + r * 3) % 5 ? "#33254f" : "#3f2f60", x, y, 13, 11); }
    bo(g, "#4d3b66", LX + 180, 8, 58, 74, 4), bo(g, "#6a5487", LX + 172, 2, 74, 14, 4), bo(g, "#4d3b66", LX + 860, 18, 52, 60, 4), bo(g, "#6a5487", LX + 853, 12, 66, 13, 4);
    for (const x of [LX + 380, LX + 620]) fo(g, "#33254f", x - 10, 128, [x + 42, 74], [x + 94, 128]), bo(g, "#8a7a9c", x + 8, 108, 68, 58, 3), bo(g, "#ffd98a", x + 18, 116, 48, 44, 2), bo(g, "#8a7a9c", x + 40, 116, 4, 44);
    bo(g, "#e8d9bd", LX - 22, 166, PAS * 3 + 24, 546, 4), bo(g, "#cdb994", LX - 22, 434, PAS * 3 + 24, 6);
    l.forEach((p, i) => { const [x, y] = coin(i); g.drawImage(salle(p), x, y, LW, LH); });
    // Doors in the cuts.
    for (const r of [0, 1]) for (const c of [0, 1, 2]) bo(g, "#5a4630", LX + c * PAS + LW - 1, SOLS[r] - 128, 11, 140);
    // The tower and its stairs.
    fo(g, "#241a3d", TOUR - 26, 118, [TOUR + 78, -8], [TOUR + 182, 118]), bo(g, "#e8d9bd", TOUR - 12, 112, 180, 600, 4), (g.fillStyle = deg(g, 120, 700, "#6d5a92", "#43345f")), g.fillRect(TOUR, 122, 156, 574);
    bo(g, "#1b2350", TOUR + 50, 150, 56, 84, 28), bo(g, "#f0e2c8", TOUR + 76, 150, 4, 84);
    bo(g, "#8c4f2b", TOUR, SOLS[0], 60, 12), bo(g, "#8c4f2b", TOUR, SOLS[1], 156, 12);
    for (let i = 0; i < 14; i++) { const y = lerp(SOLS[1], SOLS[0], (i + 1) / 14), x = TOUR + 148 - i * 7.4; bo(g, i % 2 ? "#a8683a" : "#b77645", x - 34, y, 40, SOLS[1] - y + 6 > 24 ? 22 : 14, 2); }
    li(g, "#5a2f14", 7, TOUR + 152, SOLS[1] - 74, TOUR + 48, SOLS[0] - 66), li(g, "#5a2f14", 5, TOUR + 60, SOLS[0], TOUR + 60, SOLS[0] - 62);
    bo(g, "#5a4a70", LX - 40, 706, PAS * 3 + 260, 18, 4);
  });
}
/** The front, shut: windows lit, a door, a coat of arms with a bottle on it. */
export function facade(): HTMLCanvasElement {
  return toile(PAS * 3 + 24, 546, (g) => {
    const W = PAS * 3 + 24; g.fillStyle = deg(g, 0, 546, "#5b4a7d", "#3b2e58"), g.fillRect(0, 0, W, 546);
    for (let r = 0; r < 21; r++) for (let i = 0; i < 28; i++) if ((i * 5 + r * 3) % 7 < 2) bo(g, "rgba(255,255,255,.05)", i * 46 + (r % 2) * 22, r * 26 + 3, 40, 20, 3);
    bo(g, "#8a7a9c", 0, 262, W, 14);
    for (const y of [64, 336]) for (let i = 0; i < 6; i++) { const x = 76 + i * 200 - (i > 2 ? 0 : 0); if (y > 300 && (i === 2 || i === 3)) continue; bo(g, "#8a7a9c", x - 10, y - 10, 92, 144, 46), bo(g, "#ffd98a", x, y, 72, 124, 36), bo(g, "#8a7a9c", x + 33, y, 6, 124), bo(g, "#8a7a9c", x, y + 60, 72, 6), bo(g, "rgba(200,60,60,.5)", x, y, 14, 124, 8), bo(g, "rgba(200,60,60,.5)", x + 58, y, 14, 124, 8); }
    bo(g, "#8a7a9c", W / 2 - 92, 322, 184, 224, 92), bo(g, "#5a2f14", W / 2 - 72, 342, 144, 204, 72), bo(g, "#3b1d0a", W / 2 - 2, 344, 4, 202), ro(g, "#ffcf3f", W / 2 - 16, 456, 6), ro(g, "#ffcf3f", W / 2 + 16, 456, 6);
    ro(g, "#ffcf3f", W / 2, 298, 27), ro(g, "#8e1f3b", W / 2, 298, 21), bo(g, "#fff1d6", W / 2 - 5, 290, 10, 20, 3), bo(g, "#fff1d6", W / 2 - 2.5, 282, 5, 10, 2);
  });
}
/** Night, hill, gate: behind everything. */
export function dehors(): HTMLCanvasElement {
  return toile(1600, 900, (g) => {
    g.fillStyle = deg(g, 0, 760, "#0d1030", "#232a5c", "#4a3f77"), g.fillRect(0, 0, 1600, 900);
    const d = g.createRadialGradient(1490, 96, 10, 1490, 96, 260); d.addColorStop(0, "rgba(255,244,205,.5)"), d.addColorStop(1, "rgba(255,244,205,0)"), (g.fillStyle = d), g.fillRect(1200, 0, 400, 400), ro(g, "#fdf3d3", 1512, 92, 44), ro(g, "#e8dcb4", 1500, 82, 9), ro(g, "#e8dcb4", 1526, 104, 6);
    for (const [x, y, w] of [[80, 90, 190], [420, 40, 240], [1130, 60, 220], [1540, 210, 180]]) for (let i = 0; i < 5; i++) ro(g, "rgba(70,72,128,.55)", x + (i - 2) * w * 0.2, y + abs(i - 2) * 9, w * 0.2, 30 - abs(i - 2) * 6);
    fo(g, "#1b1838", 0, 640, [90, 560, 200, 660], [1400, 700], [1520, 560, 1600, 620], [1600, 900], [0, 900]);
    for (const [x, h] of [[24, 300], [70, 220], [1556, 280]]) for (let i = 0; i < 5; i++) fo(g, "#14122b", x - 46 + i * 7, 760 - i * h * 0.18, [x, 760 - h * 0.42 - i * h * 0.17], [x + 46 - i * 7, 760 - i * h * 0.18]);
    g.fillStyle = deg(g, 700, 900, "#1f3a34", "#0e1c22"), g.fillRect(0, 712, 1600, 188), fo(g, "#4b4468", 560, 712, [1040, 712], [1220, 900], [380, 900]), fo(g, "rgba(255,217,138,.14)", 660, 712, [940, 712], [1060, 900], [540, 900]);
    for (let i = 0; i < 90; i++) li(g, "#2b5247", 2.4, (i * 97) % 1600, 744 + ((i * 41) % 140), ((i * 97) % 1600) + 3, 733 + ((i * 41) % 140));
  });
}
/** Somebody in the house, going from room to room by the doors and the stairs. */
export class Marcheur {
  x: number; y: number; vers = 1; marche = 0;
  private route: [number, number][] = [];
  private v = 0;
  readonly sol: () => number;
  constructor(p: number, d: number) { const [x, y] = milieu(p, d); (this.x = x), (this.y = y), (this.sol = () => (this.y < 500 ? 0 : 1)); }
  get arrive() { return !this.route.length; }
  va(p: number, d: number, s = 2.2) {
    const [X, Y] = milieu(p, d);
    this.route = abs(Y - this.y) < 4 ? [[X, Y]] : this.y < 500 ? [[TOUR + 30, SOLS[0]], [TOUR + 138, SOLS[1]], [X, Y]] : [[TOUR + 138, SOLS[1]], [TOUR + 30, SOLS[0]], [X, Y]];
    let l = 0, x = this.x, y = this.y;
    for (const [a, b] of this.route) (l += hypot(a - x, b - y)), (x = a), (y = b);
    this.v = max(150, l / s);
  }
  pose(p: number, d: number) { [this.x, this.y] = milieu(p, d), (this.route = []), (this.marche = 0); }
  step(dt: number) {
    let l = this.v * dt;
    this.marche = this.route.length ? 1 : 0;
    while (this.route.length && l > 0) {
      const [X, Y] = this.route[0], d = hypot(X - this.x, Y - this.y);
      if (abs(X - this.x) > 1) this.vers = X > this.x ? 1 : -1;
      if (d <= l) (this.x = X), (this.y = Y), (l -= d), this.route.shift();
      else (this.x += ((X - this.x) / d) * l), (this.y += ((Y - this.y) / d) * l), (l = 0);
    }
  }
  get allure() { return this.marche ? clamp(this.v / 120, 1.6, 4.4) : 0; }
}
/** What was emptied. `plein`: what is left of it, 0..1. */
export function flacon(g: G, mode: Mode, v: number, x: number, y: number, h: number, plein: number, t: number, a = 0) {
  g.save(), g.translate(x, y), g.rotate(a), g.scale(h / 200, h / 200);
  const T = mode === "nuage" ? ["#6fbf5a", "#4d9a47", "#8ccf63"][v % 3] : mode === "eau" ? ["#5ec8f2", "#8fe0ea"][v % 2] : ["#c9781f", "#a3202f", "#e5b94a", "#7ec850", "#d9e4ea"][v % 5];
  const f = mode === "nuage" ? (o: number) => (g.beginPath(), g.roundRect ? g.roundRect(-52 + o, -128 + o, 104 - 2 * o, 128 - 2 * o, 18) : g.rect(-52 + o, -128 + o, 104 - 2 * o, 128 - 2 * o)) : (o: number) => { const L = [36, 44, 32][v % 3] - o; g.beginPath(), g.moveTo(-13 + o * 0.4, -196 + o), g.lineTo(13 - o * 0.4, -196 + o), g.lineTo(13 - o * 0.4, -150), g.quadraticCurveTo(L, -138, L, -104), g.lineTo(L, -10), g.quadraticCurveTo(L, -o, L - 10, -o), g.lineTo(-L + 10, -o), g.quadraticCurveTo(-L, -o, -L, -10), g.lineTo(-L, -104), g.quadraticCurveTo(-L, -138, -13 + o * 0.4, -150), g.closePath(); };
  f(0), (g.fillStyle = "rgba(225,240,255,.3)"), g.fill();
  g.save(), f(5), g.clip();
  const Hh = mode === "nuage" ? 118 : 150, n = -Hh * clamp(plein), w = a ? -a * 40 : 0;
  if (plein > 0.004) {
    if (mode === "nuage") for (let i = 0; i < 26; i++) { const Y = -10 - floor(i / 5) * 24; if (Y > n) ro(g, i % 3 ? T : "#3d7f3a", -40 + (i % 5) * 20 + (floor(i / 5) % 2) * 8, Y, 16, 14), ro(g, "rgba(255,160,60,.8)", -36 + (i % 5) * 20 + (floor(i / 5) % 2) * 8, Y - 5, 3); }
    else g.fillStyle = T, g.beginPath(), g.moveTo(-60, 4), g.lineTo(-60, n - w + 2 * sin(t * 5)), g.quadraticCurveTo(0, n + 3 * sin(t * 6 + 1), 60, n + w - 2 * sin(t * 5)), g.lineTo(60, 4), g.fill();
  }
  g.restore(), f(0), (g.strokeStyle = "rgba(240,248,255,.8)"), (g.lineWidth = 4), g.stroke();
  if (mode === "nuage") bo(g, "#c98f3a", -56, -146, 112, 22, 6), bo(g, "#fff1d6", -30, -84, 60, 36, 5), fo(g, "#3d7f3a", 0, -80, [7, -68], [18, -68], [8, -61], [0, -52], [-8, -61], [-18, -68], [-7, -68]);
  else bo(g, "#5a2f14", -11, -210, 22, 20, 5), bo(g, "#fff1d6", -30, -92, 60, 50, 4), bo(g, ["#8e1f3b", "#1d3557", "#2f7d5b"][v % 3], -30, -80, 60, 9), ro(g, "#ffcf3f", 0, -56, 9);
  li(g, "rgba(255,255,255,.55)", 6, -24, -118, -24, -20), g.restore();
}
/** How it was done, seen close: from the bottle, through the thing, into the one who did it. u: 0..1. */
export function methode(g: G, a: Affaire, [c, r, o]: readonly number[], u: number, t: number, triche = false) {
  const q = a.gens[c], T = a.trucs[o] as Truc, v = clamp((u - 0.16) / 0.66), fume = a.mode === "nuage", b = smooth(u / 0.12);
  g.save(), g.beginPath(), box(g, 300, 150, 1000, 560, 34), (g.fillStyle = "#e8d9bd"), g.fill(), g.beginPath(), box(g, 314, 164, 972, 532, 24), g.clip();
  g.drawImage(salle(a.pieces[r]), 0, 0, LW * 2, LH * 2, 314, 88, 972, 620), (g.fillStyle = "rgba(20,8,32,.42)"), g.fillRect(300, 150, 1000, 560);
  const bx = 470, by = 470, ox = 760, oy = 400, mx = 1064, my = 372;
  bete(g, q.id, q.porte, 1110, 690, 1.42 * (0.9 + 0.1 * b), t, { vers: -1, joie: 0.9, parle: v > 0 && v < 1 ? 0.5 : 0, plein: v, flou: v > 0.75 ? (fume ? "nuage" : "verre") : null, bras: 0.8 });
  const pt = (k: number): [number, number] => (k < 0.5 ? [lerp(bx + 60, ox, k * 2), lerp(by - 150, oy, k * 2) - sin(k * 2 * PI) * 66] : [lerp(ox, mx, k * 2 - 1), lerp(oy, my, k * 2 - 1) - sin((k * 2 - 1) * PI) * 54]);
  if (v > 0 && v < 1) for (let i = 0; i < 26; i++) { const k = (t * 0.55 + i / 26) % 1, [x, y] = pt(k); if (fume) ro(g, `rgba(226,240,230,${0.32 + 0.2 * sin(i)})`, x + 7 * sin(t * 4 + i), y + 9 * cos(t * 3 + i * 2), 17 + 9 * sin(i * 2.1)); else ro(g, ["#c9781f", "#a3202f", "#e5b94a", "#7ec850", "#d9e4ea"][a.victime % 5], x, y + 4 * sin(i + t * 9), 9 + 3 * sin(i)); }
  flacon(g, a.mode, a.victime, bx, by + 170, 330, 1 - v, t, 0.34 * b * (v < 1 ? 1 : 0.3)), objet(g, T, ox, oy + 6 * sin(t * 21) * (v > 0 && v < 1 ? 1 : 0), 108 * b, t, 0.05 * sin(t * 17) * (v > 0 && v < 1 ? 1 : 0));
  if (triche) (g.fillStyle = "rgba(30,10,20,.35)"), g.fillRect(300, 150, 1000, 560);
  g.restore();
}
/** Rain outside, a few strokes a frame. */
export function pluie(g: G, t: number, n = 46) {
  g.strokeStyle = "rgba(190,210,255,.42)", (g.lineWidth = 2), g.beginPath();
  for (let i = 0; i < n; i++) { const x = (i * 173.7 + 40 * sin(i)) % 1660, y = (i * 91.3 + t * (900 + (i % 5) * 130)) % 960; g.moveTo(x, y - 30), g.lineTo(x - 7, y + 4); }
  g.stroke();
}
void atan2, void exp, void min, void random, void TAU, void disc;
/** One of you, in a raincoat: it goes in, it looks under the carpet. */
export function limier(g: G, id: Tete, x: number, y: number, k: number, t: number, { vers = 1, marche = 0, fait = "" }: { vers?: number; marche?: number; fait?: string } = {}) {
  const u = t * marche * PI, p = marche ? sin(u) : 0, saut = marche ? abs(cos(u)) * 6 : 0, C = "#c9a877", D = "#a5834f", b = fait === "fouille" ? 0.12 * sin(t * 5) : 0;
  g.save(), g.translate(x + (fait === "fouille" ? 34 * sin(t * 1.4) : 0), y), g.scale(k * (fait === "fouille" ? (cos(t * 1.4) < 0 ? -1 : 1) : vers), k), ro(g, "rgba(0,0,0,.3)", 0, 0, 52, 8), g.translate(0, -saut);
  // The torch lights what is in front of it.
  if (fait === "fouille") { const d = g.createLinearGradient(50, 0, 260, 0); d.addColorStop(0, "rgba(255,244,190,.62)"), d.addColorStop(1, "rgba(255,244,190,0)"), fo(g, d, 56, -96, [260, -190 + b * 200], [260, 10 + b * 200], [56, -84]); }
  for (const q of [-1, 1]) li(g, "#2b1e3b", 14, q * 13, -44, q * 13 + q * p * 16, -8 - max(0, q * cos(u)) * (marche ? 9 : 0)), bo(g, "#1c1026", q * 13 + q * p * 16 - 8, -12 - max(0, q * cos(u)) * (marche ? 9 : 0), 28, 12, 6);
  li(g, D, 15, -24, -106, -34, -72 + p * 9), fo(g, C, -28, -122, [0, -132, 28, -122], [38, -70], [42, -24], [0, -16, -42, -24], [-38, -70]), li(g, D, 7, -36, -74, 36, -74), bo(g, "#5a3516", -7, -80, 15, 13, 3), li(g, D, 3, 2, -120, 4, -30), fo(g, D, -24, -124, [0, -96], [24, -124], [13, -134], [-13, -134]);
  g.save(), g.translate(0, -158), g.scale(1, 1), tete(g, id, 0, 0, 46, { t, joie: 0.4, rond: false }), g.translate(0, -34), g.rotate(-0.07), ro(g, "#6b5636", 0, 0, 50, 11), fo(g, "#7d6744", -29, 0, [-31, -34, -14, -36], [0, -29, 14, -36], [31, -34, 29, 0]), bo(g, "#3b2a1c", -29, -9, 58, 8), g.restore();
  if (fait === "note") li(g, C, 14, 24, -106, 44, -84), bo(g, "#fff8e6", 36, -100, 34, 26, 3), li(g, "#c1121f", 5, 62 + 4 * sin(t * 13), -108, 54 + 4 * sin(t * 13), -88);
  else if (fait === "boit") li(g, C, 14, 24, -106, 40, -142), fo(g, "rgba(230,240,255,.75)", 28, -166, [58, -160], [50, -134], [32, -136]);
  else if (fait === "fouille") li(g, C, 14, 24, -106, 48, -90), bo(g, "#2b2b36", 44, -98, 28, 13, 4);
  else li(g, C, 14, 24, -106, 34, -72 - p * 9);
  g.restore();
}
