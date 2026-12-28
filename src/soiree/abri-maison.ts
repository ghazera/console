// The house, cut open like a cake: ten rooms, a staircase, a hole; and the sky, that turns pink.
import { bord, G0, G1, LARGEUR, SOLS, TRAPPE, type PieceM, type Rafle } from "./abri";
import { hote, marcel, pose, reveille } from "./abri-objets";
import { cou_, ENCRE, fil, plein, teinte } from "./pantins";
import { box, clamp, cos, disc, floor, lerp, max, PI, sin, TAU, write, type G } from "./pinceau";
import type { Tete } from "./textes";
import { toileDe } from "./traits";

const carre = (g: G, c: string | CanvasGradient, x: number, y: number, w: number, h: number, r = 4, l = 3.4) => (box(g, x, y, w, h, r), plein(g, c, l)), rond = (g: G, c: string, x: number, y: number, a: number, b = a, l = 3.4) => (disc(g, x, y, a, b), plein(g, c, l)), plat = (g: G, c: string | CanvasGradient, x: number, y: number, w: number, h: number) => ((g.fillStyle = c), g.fillRect(x, y, w, h)), tache = (g: G, c: string, x: number, y: number, a: number, b = a) => ((g.fillStyle = c), disc(g, x, y, a, b), g.fill());
const poly = (g: G, c: string, ...p: number[]) => cou_(g, () => { for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath(); }, c);
/** Height of a room, from floor to ceiling. */
const HP = 316;
const MURS: Record<PieceM, [mur: string, bas: string, sol: string]> = { salon: ["#ffb26b", "#e8894a", "#8a4a3a"], cuisine: ["#8fe0c8", "#5fb8a0", "#d9a05a"], chambre: ["#b89af0", "#8f6fd0", "#7a4a8a"], bain: ["#9fdcff", "#6ab4e0", "#5a8fc0"], bureau: ["#7fb06a", "#5a8a4a", "#6a4430"], garage: ["#b8bccb", "#8f94aa", "#6a6e84"], enfant: ["#ffd76a", "#f0a83a", "#c06a4a"], buanderie: ["#ffc0d0", "#e890aa", "#a86a80"], veranda: ["#c8f0a0", "#8fc86a", "#b08a5a"], bar: ["#c25a5a", "#8f3a44", "#4a2a38"] };
/** Places where the outside can be seen, from the left of the room. */
const VITRES: Record<PieceM, [number, number, number, number]> = { salon: [104, -262, 92, 92], cuisine: [170, -268, 88, 80], chambre: [112, -270, 84, 100], bain: [118, -272, 64, 64], bureau: [30, -266, 80, 90], garage: [30, -262, 70, 50], enfant: [106, -264, 88, 80], buanderie: [186, -262, 70, 64], veranda: [22, -276, 256, 170], bar: [110, -268, 80, 62] };
/** Furniture: the two shelves are where things stand (at 116 and 250, seventy-four high). */
const MEUBLES: Record<PieceM, (g: G) => void> = {
  salon(g) {
    carre(g, "#c2402f", 34, -92, 164, 72, 16), carre(g, "#e2583f", 26, -62, 180, 44, 14), carre(g, "#c2402f", 18, -74, 26, 58, 11), carre(g, "#c2402f", 188, -74, 26, 58, 11), fil(g, ENCRE, 3, 116, -60, 116, -22);
    carre(g, "#6a4430", 216, -74, 66, 74, 5), carre(g, "#3a2f5e", 222, -66, 54, 40, 5), fil(g, "#6a5a9a", 4, 230, -54, 246, -58), carre(g, "#ffe9a8", 224, -20, 50, 12, 2, 2); fil(g, ENCRE, 6, 60, -230, 60, -232), carre(g, "#fffdf6", 222, -236, 56, 70, 3), poly(g, "#ff7fa3", 236, -178, 250, -222, 264, -178), tache(g, "#ff7fa3", 256, -222, 7);
  },
  cuisine(g) {
    carre(g, "#f4f8ff", 14, -196, 70, 196, 9), fil(g, ENCRE, 3, 14, -120, 84, -120), fil(g, ENCRE, 5, 74, -170, 74, -140), fil(g, ENCRE, 5, 74, -106, 74, -60), tache(g, "#e2394a", 34, -160, 5), tache(g, "#ffcf3f", 48, -148, 5), carre(g, "#fffdf6", 28, -100, 18, 22, 1, 2);
    carre(g, "#fff1d6", 92, -66, 194, 66, 4), carre(g, "#c98a4a", 88, -75, 202, 12, 4); for (const x of [104, 166, 228]) carre(g, "#ffe0a8", x, -54, 52, 46, 4, 2.6), tache(g, ENCRE, x + 26, -44, 3); carre(g, "#dfe6f2", 180, -82, 36, 9, 3, 2.6), fil(g, ENCRE, 9, 198, -82, 198, -104, 210, -104), fil(g, "#c9d2e2", 4, 198, -82, 198, -104, 210, -104); for (let i = 0; i < 4; i++) fil(g, ENCRE, 3, 100 + i * 15, -232, 100 + i * 15, -214), rond(g, ["#c9822e", "#c9d2e2", "#e2394a", "#3a3f55"][i], 100 + i * 15, -206, 8, 9, 2.4); fil(g, ENCRE, 5, 92, -232, 156, -232);
  },
  chambre(g) {
    carre(g, "#6a3f8a", 20, -128, 20, 128, 7), carre(g, "#fffdf6", 34, -62, 172, 36, 12), carre(g, "#ff8fb8", 74, -66, 136, 46, 12), carre(g, "#fffdf6", 40, -84, 48, 28, 12), carre(g, "#6a3f8a", 200, -74, 16, 74, 6); for (const [x, y] of [[104, -46], [140, -52], [172, -40]] as const) tache(g, "#ffd0e4", x, y, 8);
    carre(g, "#8a5aa8", 226, -74, 56, 74, 5), fil(g, ENCRE, 3, 226, -38, 282, -38), tache(g, "#ffcf3f", 254, -56, 4), tache(g, "#ffcf3f", 254, -20, 4); poly(g, "#ffe9a8", 58, -190, 92, -190, 84, -220, 66, -220); fil(g, ENCRE, 3, 75, -220, 75, -HP); carre(g, "#ffcf3f", 224, -240, 50, 60, 4), rond(g, "#ffd9b0", 240, -214, 9), rond(g, "#ffd9b0", 258, -212, 9);
  },
  bain(g) {
    carre(g, "#fffdf6", 24, -70, 168, 54, 24), carre(g, "#dff2ff", 16, -78, 184, 16, 8); for (const x of [44, 172]) rond(g, "#ffcf3f", x, -8, 11, 8); for (let i = 0; i < 6; i++) rond(g, "#fffdf6", 52 + i * 24, -82 - (i % 2) * 7, 13 + (i % 3) * 3, 12, 2.4); cou_(g, () => { g.ellipse(120, -104, 13, 9, 0, 0, TAU); }, "#ffcf3f", 2.6), rond(g, "#ffcf3f", 130, -114, 8, 8, 2.6), poly(g, "#ff8a3f", 137, -116, 146, -112, 137, -110);
    carre(g, "#fffdf6", 224, -74, 58, 16, 7), carre(g, "#dff2ff", 242, -58, 22, 58, 4), carre(g, "#dff2ff", 216, -190, 70, 76, 34), fil(g, "rgba(255,255,255,.95)", 5, 236, -140, 258, -172), fil(g, ENCRE, 7, 34, -78, 34, -180, 60, -180), fil(g, "#c9d2e2", 3, 34, -78, 34, -180, 60, -180), rond(g, "#c9d2e2", 64, -176, 13, 6);
  },
  bureau(g) {
    carre(g, "#6a4430", 128, -262, 150, 150, 4); for (let r = 0; r < 3; r++) { fil(g, ENCRE, 3, 128, -214 + r * 50, 278, -214 + r * 50); for (let i = 0; i < 9; i++) { const h = 28 + ((i * 7 + r * 5) % 12); if ((i + r) % 5) carre(g, ["#e2394a", "#3a8fd0", "#ffcf3f", "#5fd0a0", "#b89af0"][(i * 3 + r) % 5], 134 + i * 15, -214 + r * 50 - h, 12, h, 1, 2); } }
    carre(g, "#a86a3a", 68, -76, 218, 14, 4); for (const x of [78, 262]) carre(g, "#8a5030", x, -62, 14, 62, 3); carre(g, "#8a5030", 210, -62, 50, 50, 3), tache(g, "#ffcf3f", 235, -38, 4), carre(g, "#3a3f55", 156, -118, 62, 42, 5), carre(g, "#a9e4ff", 162, -112, 50, 28, 2, 2), carre(g, "#3f8a4a", 26, -64, 36, 64, 9), carre(g, "#3f8a4a", 20, -110, 34, 60, 12);
  },
  garage(g) {
    cou_(g, () => { g.moveTo(8, -26), g.lineTo(12, -62), g.lineTo(54, -68), g.lineTo(82, -112), g.lineTo(168, -112), g.lineTo(192, -64), g.lineTo(206, -56), g.lineTo(206, -26), g.closePath(); }, "#e2394a"), poly(g, "#cfeeff", 64, -70, 88, -104, 120, -104, 120, -70), poly(g, "#cfeeff", 128, -70, 128, -104, 162, -104, 182, -70); for (const x of [52, 166]) rond(g, "#2b2440", x, -22, 23), rond(g, "#c9d2e2", x, -22, 10, 10, 2.4); tache(g, "#ffe9a8", 14, -48, 7), fil(g, ENCRE, 3, 124, -66, 124, -30);
    carre(g, "#8f5a34", 218, -74, 72, 10, 3), fil(g, ENCRE, 7, 226, -64, 226, 0), fil(g, ENCRE, 7, 282, -64, 282, 0), carre(g, "#6a6e84", 122, -240, 160, 70, 3); for (const [x, c] of [[140, "#e2394a"], [168, "#ffcf3f"], [198, "#5cc9ff"], [226, "#e2394a"], [256, "#5fd0a0"]] as const) fil(g, ENCRE, 9, x, -228, x, -188), fil(g, "#c98a4a", 4, x, -228, x, -200), carre(g, c, x - 9, -198, 18, 13, 3, 2.4);
  },
  enfant(g) {
    carre(g, "#3a8fd0", 22, -148, 14, 148, 4), carre(g, "#3a8fd0", 192, -148, 14, 148, 4), carre(g, "#fffdf6", 30, -76, 168, 26, 6), carre(g, "#5fd0a0", 60, -80, 138, 28, 7), carre(g, "#fffdf6", 30, -142, 168, 22, 6), carre(g, "#ff8a3f", 60, -146, 138, 24, 7); for (let i = 0; i < 4; i++) fil(g, ENCRE, 4, 192, -30 - i * 30, 206, -30 - i * 30);
    carre(g, "#e2394a", 222, -74, 62, 74, 6), carre(g, "#ffcf3f", 230, -62, 46, 22, 4, 2.6), carre(g, "#5cc9ff", 230, -32, 46, 22, 4, 2.6); for (let i = 0; i < 3; i++) cou_(g, () => { const x = 226 + i * 26, y = -218 + (i % 2) * 22; for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU - PI / 2, r = k % 2 ? 5 : 12; k ? g.lineTo(x + cos(a) * r, y + sin(a) * r) : g.moveTo(x + cos(a) * r, y + sin(a) * r); } g.closePath(); }, "#fffdf6", 2.4);
  },
  buanderie(g) {
    for (const [x, c] of [[24, "#fffdf6"], [96, "#e6ecf6"]] as const) carre(g, c, x, -76, 66, 76, 7), rond(g, "#6ab4e0", x + 33, -32, 22), tache(g, "#cfeeff", x + 27, -38, 8), tache(g, "#e2394a", x + 12, -66, 4), carre(g, "#3a3f55", x + 28, -70, 28, 7, 2, 2);
    carre(g, "#c98a4a", 216, -76, 70, 10, 3), fil(g, ENCRE, 6, 224, -66, 224, 0), fil(g, ENCRE, 6, 278, -66, 278, 0), carre(g, "#e8c07a", 224, -36, 54, 36, 7), fil(g, ENCRE, 3, 8, -236, 90, -224, 176, -236); for (const [x, c] of [[26, "#ff5d8f"], [66, "#5cc9ff"], [112, "#ffcf3f"]] as const) poly(g, c, x, -230, x + 30, -230, x + 34, -190, x - 4, -190);
  },
  veranda(g) {
    for (const [x, c, h] of [[30, "#e8733a", 92], [206, "#5cc9ff", 74]] as const) poly(g, c, x, -52, x + 52, -52, x + 44, 0, x + 8, 0), cou_(g, () => { for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * 0.45; g.moveTo(x + 26, -50), g.quadraticCurveTo(x + 26 + cos(a - 0.35) * h * 0.7, -50 + sin(a - 0.35) * h * 0.7, x + 26 + cos(a) * h, -50 + sin(a) * h), g.quadraticCurveTo(x + 26 + cos(a + 0.35) * h * 0.7, -50 + sin(a + 0.35) * h * 0.7, x + 26, -50); } }, "#3f9a4a", 2.8);
    carre(g, "#fffdf6", 92, -76, 106, 11, 5), fil(g, ENCRE, 8, 145, -66, 145, -6), fil(g, "#fffdf6", 4, 145, -66, 145, -6), fil(g, ENCRE, 6, 116, 0, 174, 0), carre(g, "#fffdf6", 224, -76, 62, 9, 4);
  },
  bar(g) {
    carre(g, "#6a3a2a", 60, -76, 226, 76, 8), carre(g, "#a8602f", 52, -84, 242, 14, 6); for (let i = 0; i < 4; i++) carre(g, "#8a4a2f", 74 + i * 54, -60, 40, 48, 5, 2.6); carre(g, "#3a2230", 204, -250, 80, 104, 4); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) carre(g, ["#5fd0a0", "#ffcf3f", "#ff8a3f", "#b89af0"][(i + r) % 4], 212 + i * 18, -232 + r * 50, 11, 30, 4, 2.2), carre(g, "#fff1d6", 215 + i * 18, -240 + r * 50, 5, 9, 1, 1.6); for (const x of [22]) fil(g, ENCRE, 9, x + 10, -50, x + 10, 0), rond(g, "#e2394a", x + 10, -52, 21, 8);
  },
};
/** Where the light comes from, and how pink it is. */
export function ciel(g: G, u: number, t: number, w = 1600, h = 900) {
  const q = g.createLinearGradient(0, 0, 0, h), m = (a: string, b: string) => { const f = (s: string, i: number) => parseInt(s.slice(i, i + 2), 16), z = clamp(u); return `rgb(${[1, 3, 5].map((i) => lerp(f(a, i), f(b, i), z) | 0).join(",")})`; };
  q.addColorStop(0, m("#7fd4ff", "#8a2a7a")), q.addColorStop(1, m("#e8f8ff", "#ff9ad0")), plat(g, q, 0, 0, w, h);
  if (u < 0.9) (g.globalAlpha = 1 - u), rond(g, "#ffe36b", w * 0.86, h * 0.13, 52, 52, 4), (g.globalAlpha = 1);
  // It comes from the left, slowly at first; it has a belly, and it breathes.
  const x = lerp(-w * 0.42, w * 1.24, u * u * 0.35 + u * 0.65);
  for (let r = 2; r >= 0; r--) { (g.fillStyle = ["#ffb0dc", "#ff7fc4", "#e85aa8"][r]), g.beginPath(), g.moveTo(-60, h + 60), g.lineTo(-60, -60), g.lineTo(x - 90 + r * 46, -60); for (let i = 0; i <= 9; i++) { const y = -60 + ((h + 120) * i) / 9, d = 46 * sin(i * 2.1 + r * 1.7 + t * 0.7); g.quadraticCurveTo(x + 70 + r * 46 + d, y - (h + 120) / 18, x - 26 + r * 46 + d * 0.4, y); } g.closePath(), g.fill(); }
}
let fonds: { cle: string; c: HTMLCanvasElement; vitres: [number, number, number, number][] } | null = null;
export const oublieMaison = () => (fonds = null);
/** All that does not move, painted once; what is seen through the windows is left empty. */
function fond(l: readonly PieceM[]) {
  const cle = l.join();
  if (fonds?.cle === cle) return fonds;
  const vitres: [number, number, number, number][] = [], c = toileDe(1600, 900, (g) => {
    // The lawn, and what is under it.
    plat(g, "#5fb04a", 0, SOLS[0] + 16, 1600, 200), plat(g, "#3f8a3a", 0, SOLS[0] + 16, 1600, 12), plat(g, "#6a3f2a", 0, SOLS[0] + 44, 1600, 200); for (let i = 0; i < 46; i++) tache(g, i % 3 ? "#4f2d20" : "#8f5a3a", (i * 173) % 1600, SOLS[0] + 60 + ((i * 47) % 70), 5 + (i % 4) * 3, 4 + (i % 3) * 2);
    // The roof: it leaks, but not today.
    poly(g, "#c2402f", G0 - 56, SOLS[1] - HP + 4, 330, 14, 1270, 14, G1 + 56, SOLS[1] - HP + 4); for (let r = 0; r < 3; r++) for (let i = 0; i < 26; i++) { const y = 36 + r * 28, d = (y - 14) * 3.6; if (300 - d + i * 60 < 1290 + d) (g.strokeStyle = "rgba(60,10,30,.35)"), (g.lineWidth = 4), g.beginPath(), g.arc(316 - d + i * 60 + (r % 2) * 30, y, 26, 0.1, PI - 0.1), g.stroke(); }
    carre(g, "#a8503a", 1180, -30, 66, 100, 4), carre(g, "#8a3a2a", 1172, -34, 82, 18, 4);
    carre(g, "#fff1d6", G0 - 22, SOLS[1] - HP, G1 - G0 + 44, SOLS[0] - SOLS[1] + HP + 18, 8, 6);
    l.forEach((p, i) => {
      const e = i < 4 ? 0 : 1, x = bord(i % 4), y = SOLS[e], [mur, bas, sol] = MURS[p];
      g.save(), g.beginPath(), g.rect(x + 3, y - HP + 8, LARGEUR - 6, HP + 8), g.clip();
      const q = g.createLinearGradient(0, y - HP, 0, y); q.addColorStop(0, teinte(mur, 0.12)), q.addColorStop(1, mur), plat(g, q, x, y - HP, LARGEUR, HP);
      // Wallpaper, each its own.
      (g.globalAlpha = 0.3); for (let k = 0; k < 40; k++) { const X = x + (k % 8) * 40 + (floor(k / 8) % 2) * 20, Y = y - HP + 26 + floor(k / 8) * 46; i % 3 === 0 ? tache(g, bas, X, Y, 7) : i % 3 === 1 ? plat(g, bas, X - 6, y - HP, 10, HP) : fil(g, bas, 5, X - 8, Y + 6, X, Y - 6, X + 8, Y + 6); } g.globalAlpha = 1;
      plat(g, bas, x, y - 36, LARGEUR, 36), plat(g, ENCRE, x, y - 39, LARGEUR, 3), plat(g, sol, x, y - 6, LARGEUR, 24), plat(g, ENCRE, x, y - 8, LARGEUR, 3);
      const [vx, vy, vw, vh] = VITRES[p]; vitres.push([x + vx, y + vy, vw, vh]);
      g.translate(x, y - 6), MEUBLES[p](g), g.restore();
    });
    // The well of the stairs, both floors.
    for (const e of [0, 1]) { const y = SOLS[e]; plat(g, e ? "#e8c890" : "#d9b070", 683, y - HP + 8, 234, HP + 8), plat(g, "#a8683a", 683, y - 6, 234, 24), plat(g, ENCRE, 683, y - 8, 234, 3); }
    for (let i = 0; i < 9; i++) { const y = SOLS[0] - 6 - i * 38, x = 690 + i * 9; carre(g, i % 2 ? "#c98a4a" : "#b8743a", x, y - 38, 104 - i * 4, 38, 3, 3); }
    fil(g, ENCRE, 11, 700, SOLS[0] - 96, 790, SOLS[1] - 62), fil(g, "#e2394a", 6, 700, SOLS[0] - 96, 790, SOLS[1] - 62);
    // Upstairs, a hole above the hole.
    plat(g, "#d9b070", TRAPPE - 42, SOLS[1] - 9, 84, 29), fil(g, ENCRE, 5, TRAPPE - 44, SOLS[1] + 18, TRAPPE - 44, SOLS[1] - 8), fil(g, ENCRE, 5, TRAPPE + 44, SOLS[1] + 18, TRAPPE + 44, SOLS[1] - 8); for (const s of [-1, 1]) fil(g, ENCRE, 9, TRAPPE + s * 46, SOLS[1] - 8, TRAPPE + s * 46, SOLS[1] - 58), fil(g, "#fffdf6", 4, TRAPPE + s * 46, SOLS[1] - 8, TRAPPE + s * 46, SOLS[1] - 58);
    // Doorways: the walls between two rooms stop above the heads.
    for (const e of [0, 1]) { const y = SOLS[e]; for (const x of [bord(1), 683, 917, bord(3)]) carre(g, "#fff1d6", x - 7, y - HP, 14, HP - 206, 2, 3), carre(g, "#c98a4a", x - 10, y - 214, 20, 12, 3, 3); }
    carre(g, "#c98a4a", G0 - 26, SOLS[1] - 2, G1 - G0 + 52, 20, 3, 4), plat(g, "#d9b070", TRAPPE - 41, SOLS[1] - 5, 82, 26);
    // The sky is what is missing.
    g.globalCompositeOperation = "destination-out"; for (const [x, y, w, h] of vitres) box(g, x, y, w, h, 8), g.fill(); g.globalCompositeOperation = "source-over";
    for (const [x, y, w, h] of vitres) box(g, x, y, w, h, 8), (g.strokeStyle = ENCRE), (g.lineWidth = 13), g.stroke(), (g.strokeStyle = "#fffdf6"), (g.lineWidth = 7), g.stroke(), fil(g, "#fffdf6", 5, x + w / 2, y + 3, x + w / 2, y + h - 3), fil(g, "#fffdf6", 5, x + 3, y + h / 2, x + w - 3, y + h / 2);
  });
  return (fonds = { cle, c, vitres });
}
/** The hole: a lid that opens, a light underneath. `f`: 1, shut. */
export function trappe(g: G, f: number, t: number, sauves: number) {
  const y = SOLS[0] - 6; g.save(), g.translate(TRAPPE, y);
  cou_(g, () => { g.moveTo(-60, 0), g.lineTo(60, 0), g.lineTo(52, 130), g.lineTo(-52, 130), g.closePath(); }, "#2b1a3a"), (g.globalAlpha = (0.55 + 0.1 * sin(t * 5)) * (1 - f)), poly(g, "#ffe08a", -46, 4, 46, 4, 40, 126, -40, 126), (g.globalAlpha = 1);
  for (let i = 0; i < 4; i++) fil(g, "#8a5a3a", 6, -20, 22 + i * 28, 20, 22 + i * 28); fil(g, "#8a5a3a", 7, -20, 0, -20, 128), fil(g, "#8a5a3a", 7, 20, 0, 20, 128);
  g.save(), g.translate(62, 0), g.rotate(lerp(1.25, 0, f)), carre(g, "#8f94aa", -124, -13, 124, 14, 4), carre(g, "#5a5f78", -72, -22, 24, 10, 4), g.restore();
  if (sauves && f < 0.5) g.save(), g.translate(-86, -10), rond(g, "#ffcf3f", 0, 0, 20), write(g, String(sauves), 0, 1, { size: 25, color: "#2b1230" }), g.restore();
  g.restore();
}
export interface VueR { ids: [Tete, Tete]; t: number; reste: number; f: number; /** Shown under the nearest thing. */ aide?: boolean }
const PIEGE = { skate: (g: G) => { carre(g, "#ff5d8f", -30, -15, 60, 8, 4, 3), rond(g, "#ffcf3f", -18, -4, 5, 5, 2.4), rond(g, "#ffcf3f", 18, -4, 5, 5, 2.4); }, banane: (g: G) => { for (const a of [-1.9, -1.2, -0.4]) g.save(), g.rotate(a), cou_(g, () => { g.moveTo(0, -5), g.quadraticCurveTo(18, -11, 27, 2), g.quadraticCurveTo(15, 5, 0, 5); }, "#ffe04a", 2.6), g.restore(); }, canard: (g: G) => { rond(g, "#ffe04a", 0, -11, 17, 11, 3), rond(g, "#ffe04a", 11, -25, 9, 9, 3), poly(g, "#ff8a3f", 18, -26, 28, -23, 18, -20), tache(g, ENCRE, 13, -27, 1.8); } };
/** Everything, sixty times a second. */
export function scene(g: G, r: Rafle, v: VueR) {
  const { t } = v, u = clamp(1 - v.reste / 60), f = fond(r.pieces);
  ciel(g, u, t), g.drawImage(f.c, 0, 0);
  // Pink light on the walls, a little more each second; and red, at the end.
  if (u > 0.3) (g.globalCompositeOperation = "multiply"), plat(g, `rgba(255,150,210,${(0.55 * (u - 0.3)) / 0.7})`, G0 - 20, SOLS[1] - HP, G1 - G0 + 40, SOLS[0] - SOLS[1] + HP + 16), (g.globalCompositeOperation = "source-over");
  if (v.reste < 12) (g.globalAlpha = 0.2 * max(0, sin(t * 9))), plat(g, "#ff2040", 0, 0, 1600, 900), (g.globalAlpha = 1);
  trappe(g, v.f, t, r.sauves.length);
  for (const p of r.pieges) if (p.pris < 5.4) g.save(), g.translate(p.x, SOLS[p.e] - 4), g.rotate(p.pris > 0 ? p.pris * 5 : 0), PIEGE[p.k](g), g.restore();
  const pres = v.aide === false ? [-1, -1] : [r.proche(0), r.proche(1)];
  r.poses.forEach((p, q) => {
    if (!p.la || p.par !== null) return;
    const y = SOLS[p.e] - 5 - p.h, vise = pres.includes(q), saut = vise ? 5 + 4 * sin(t * 8) : 0, tourne = p.vole !== undefined ? t * 9 : 0;
    if (vise) (g.globalAlpha = 0.5), tache(g, "#fff6b0", p.x, y - (p.k in PERSONNES ? 70 : 28), p.k in PERSONNES ? 62 : 46), (g.globalAlpha = 1);
    p.k in PERSONNES && p.vole === undefined ? (p.k === "marcel" ? marcel(g, p.x, y - saut, 1.05, t, { vers: p.x < 800 ? 1 : -1 }) : hote(g, p.k as keyof typeof PERSONNES, p.x, y - saut, p.k === "chat" ? 0.62 : 0.66, t, { vers: p.x < 800 ? 1 : -1, humeur: u > 0.6 ? -0.8 : 0 })) : pose(g, p.k, p.x, y - saut + (tourne ? 26 : 0), 1, tourne);
  });
  for (const i of r.gens[0].monte ? [0, 1] : [1, 0]) {
    const m = r.gens[i]; if (m.dedans) continue;
    const k = m.monte / (0.42 + 0.05 * r.poids(i)), y = m.monte ? lerp(SOLS[m.de ? 0 : 1], SOLS[m.de], k) : SOLS[m.e], vite = Math.abs(m.vx) / 470;
    reveille(g, v.ids[i], i, m.x, y - 4, 0.88, t, { vers: m.vers, marche: m.monte ? 3.4 : vite > 0.06 ? 1.6 + 2.2 * vite : 0, porte: m.charge.map((q) => r.poses[q].k), tombe: m.tombe, joie: u > 0.75 ? -0.9 : m.charge.length ? 0.7 : 0.2, yeux: m.vers * 0.5 });
    if (vite > 0.55 && !m.tombe) for (let n = 0; n < 3; n++) (g.globalAlpha = 0.5 - n * 0.14), tache(g, "#fffdf6", m.x - m.vers * (42 + n * 20 + ((t * 90) % 20)), y - 8 - n * 5, 9 - n * 2), (g.globalAlpha = 1);
    if (m.tombe > 0.2) for (let n = 0; n < 3; n++) { const a = t * 6 + (n * TAU) / 3; write(g, "★", m.x + cos(a) * 40, y - 74 + sin(a) * 12, { size: 28, color: "#ffe36b", shade: ENCRE }); }
  }
}
const PERSONNES = { mamie: 1, kevin: 1, marcel: 1, chat: 1 } as const;
