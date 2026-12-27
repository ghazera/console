// What people put on top of each other when nobody stops them.
import { disc, PI, sin, type G } from "./pinceau";
import { forme, pave, rond, trait } from "./traits";

export interface Objet {
  nom: string;
  /** Half its width, its height, its weight. */
  w: number;
  h: number;
  m: number;
  /** Drawn standing on (0, 0). */
  peins: (g: G, t: number) => void;
}
const N = "#2b1230";
export const OBJETS: Objet[] = [
  { nom: "Un frigo", w: 54, h: 150, m: 6, peins: (g) => (pave(g, "#b9d4da", -54, -150, 108, 146, 14), pave(g, "#e4f3f5", -50, -147, 96, 138, 12), trait(g, "#a4c2c9", 4, -50, -98, 46, -98), pave(g, "#8fa9b0", 26, -86, 8, 34, 4), pave(g, "#8fa9b0", 26, -132, 8, 24, 4), pave(g, "#ffd23f", -36, -84, 22, 16, 3), pave(g, "#ff5d8f", -34, -58, 16, 20, 3), pave(g, N, -44, -4, 14, 5, 2), pave(g, N, 30, -4, 14, 5, 2)) },
  { nom: "Un canapé", w: 122, h: 84, m: 5, peins: (g) => (pave(g, "#8a2a4e", -106, -84, 212, 60, 24), pave(g, "#c2426e", -98, -78, 96, 50, 16), pave(g, "#c2426e", 2, -78, 96, 50, 16), pave(g, "#d9588a", -98, -40, 196, 26, 12), pave(g, "#a83460", -122, -58, 34, 52, 15), pave(g, "#a83460", 88, -58, 34, 52, 15), pave(g, N, -108, -7, 12, 8, 2), pave(g, N, 96, -7, 12, 8, 2)) },
  { nom: "Une vache", w: 104, h: 112, m: 7, peins: (g, t) => {
    for (const x of [-74, -52, 42, 64]) pave(g, "#efe6da", x, -36, 16, 36, 5), pave(g, N, x, -8, 16, 8, 3);
    pave(g, "#fffaf0", -88, -98, 168, 68, 30), rond(g, "#3a302f", -40, -76, 25, 17, 0.4), rond(g, "#3a302f", 26, -52, 22, 14, -0.3), rond(g, "#3a302f", 50, -88, 13, 9);
    rond(g, "#ffb3c1", 34, -30, 17, 9), trait(g, "#fffaf0", 6, -86, -84, -102, -60, -98 + 5 * sin(t * 3), -42);
    pave(g, "#fffaf0", 62, -112, 42, 46, 14), pave(g, "#ffb3c1", 66, -82, 40, 21, 10), rond(g, N, 78, -74, 3), rond(g, N, 94, -74, 3), rond(g, N, 76, -96, 4), rond(g, N, 92, -96, 4), forme(g, "#3a302f", 62, -106, 44, -112, 58, -94);
  } },
  { nom: "Un piano", w: 108, h: 124, m: 9, peins: (g) => {
    pave(g, "#1d0f1e", -108, -124, 216, 76, 8), pave(g, "#39203c", -102, -118, 204, 62, 5), pave(g, "#1d0f1e", -108, -52, 216, 14, 4);
    pave(g, "#fff8ea", -100, -56, 200, 14, 2);
    for (let i = 0; i < 20; i++) i % 7 !== 2 && i % 7 !== 6 && pave(g, "#1d0f1e", -96 + i * 10, -56, 5, 8, 1);
    pave(g, "#1d0f1e", -104, -40, 14, 40, 3), pave(g, "#1d0f1e", 90, -40, 14, 40, 3), pave(g, "#ffd23f", -8, -14, 7, 14, 3), pave(g, "#ffd23f", 4, -14, 7, 14, 3), pave(g, "#fff8ea", -30, -108, 60, 40, 3);
  } },
  { nom: "Une baignoire", w: 112, h: 82, m: 6, peins: (g, t) => {
    for (const x of [-72, 72]) rond(g, "#e0a13a", x, -8, 13, 8);
    g.fillStyle = "#dfe9ee", g.beginPath(), g.moveTo(-108, -66), g.lineTo(108, -66), g.quadraticCurveTo(98, -8, 60, -8), g.lineTo(-60, -8), g.quadraticCurveTo(-98, -8, -108, -66), g.fill();
    pave(g, "#fff", -112, -74, 224, 15, 7);
    for (let i = 0; i < 9; i++) rond(g, i % 2 ? "#eafaff" : "#cdeeff", -78 + i * 19, -76 - 4 * Math.abs(sin(t * 1.5 + i)), 14);
    rond(g, "#ffd23f", 34, -92, 14, 11), rond(g, "#ffd23f", 45, -104, 9), forme(g, "#ff9f1c", 53, -106, 64, -102, 53, -99), rond(g, N, 47, -106, 2);
  } },
  { nom: "Un camembert", w: 72, h: 44, m: 2, peins: (g) => (pave(g, "#d8b06a", -72, -40, 144, 40, 8), pave(g, "#f7ecd0", -66, -44, 132, 36, 8), rond(g, "#fffdf2", 0, -42, 66, 9), pave(g, "#e2343f", -34, -30, 68, 17, 4), trait(g, "#fff", 3, -24, -21, 24, -21)) },
  { nom: "Un tonneau", w: 54, h: 96, m: 5, peins: (g) => {
    g.fillStyle = "#8a4e22", g.beginPath(), g.moveTo(-46, 0), g.quadraticCurveTo(-64, -48, -46, -96), g.lineTo(46, -96), g.quadraticCurveTo(64, -48, 46, 0), g.fill();
    for (const x of [-24, 0, 24]) trait(g, "#6b3a16", 3, x, -2, x * 1.2, -48, x, -94);
    for (const y of [-80, -22]) trait(g, "#9fb0bb", 9, -52, y, 52, y);
    rond(g, "#5a2f10", 0, -50, 8);
  } },
  { nom: "Une vieille télé", w: 80, h: 110, m: 4, peins: (g, t) => {
    trait(g, "#9fb0bb", 4, -6, -86, -34, -110), trait(g, "#9fb0bb", 4, 6, -86, 30, -108);
    pave(g, "#7a4a22", -80, -88, 160, 84, 12), pave(g, "#1d2a3a", -70, -80, 108, 66, 14), pave(g, "#fff8ea", -56, -72, 80, 50, 12);
    for (let i = 0; i < 5; i++) (g.globalAlpha = 0.5), pave(g, ["#ff5d8f", "#ffd23f", "#4fd1a5", "#5cc9ff", "#a56bff"][(i + Math.floor(t * 4)) % 5], -56 + i * 16, -72, 16, 50, 0), (g.globalAlpha = 1);
    rond(g, "#ffd98a", 58, -66, 8), rond(g, "#ffd98a", 58, -44, 8), pave(g, N, -66, -4, 12, 5, 1), pave(g, N, 54, -4, 12, 5, 1);
  } },
  { nom: "Une valise", w: 74, h: 66, m: 3, peins: (g) => (trait(g, N, 6, -18, -58, -18, -66, 18, -66, 18, -58), pave(g, "#c98a3a", -74, -58, 148, 58, 10), pave(g, "#8a5a1c", -46, -58, 10, 58, 0), pave(g, "#8a5a1c", 36, -58, 10, 58, 0), pave(g, "#ff5d8f", -26, -40, 26, 18, 4), pave(g, "#5cc9ff", 6, -28, 22, 16, 4)) },
  { nom: "Une tortue", w: 78, h: 64, m: 4, peins: (g, t) => {
    for (const x of [-46, 38]) rond(g, "#7fb84a", x, -7, 14, 8);
    rond(g, "#7fb84a", 70, -26 + 2 * sin(t * 2), 17, 13), rond(g, N, 76, -30 + 2 * sin(t * 2), 2.6), trait(g, N, 2.5, 72, -21, 82, -22);
    g.fillStyle = "#3f7a3a", g.beginPath(), g.ellipse(-4, -14, 64, 50, 0, PI, 0), g.fill(), (g.fillStyle = "#5fa04f");
    for (const [x, y] of [[-34, -28], [-4, -40], [26, -28], [-20, -22], [12, -22]]) disc(g, x, y, 12, 8), g.fill();
    pave(g, "#d8c27a", -70, -18, 134, 10, 5);
  } },
  { nom: "Un gâteau", w: 66, h: 92, m: 2, peins: (g, t) => {
    pave(g, "#ffb3cf", -64, -36, 128, 36, 8), pave(g, "#fff6e2", -48, -66, 96, 34, 8);
    for (let i = 0; i < 8; i++) rond(g, "#ff5d8f", -56 + i * 16, -36, 9);
    for (let i = 0; i < 6; i++) rond(g, "#ffd23f", -40 + i * 16, -64, 8);
    for (const x of [-24, 0, 24]) pave(g, "#5cc9ff", x - 3, -86, 6, 20, 2), rond(g, "#ff9f1c", x, -91 + sin(t * 9 + x), 4, 7);
  } },
  { nom: "Une machine à laver", w: 64, h: 122, m: 7, peins: (g, t) => {
    pave(g, "#c4ccd6", -64, -122, 128, 122, 10), pave(g, "#f2f5f9", -60, -119, 120, 113, 8), pave(g, "#9fb0c0", -60, -119, 120, 22, 8), rond(g, "#ff5d8f", 42, -108, 6), pave(g, "#2b1230", -50, -113, 40, 10, 3);
    rond(g, "#8fa3b5", 0, -50, 42), rond(g, "#2a5a7a", 0, -50, 34);
    g.save(), disc(g, 0, -50, 34), g.clip(), g.translate(0, -50), g.rotate(t * 3), rond(g, "#ff5d8f", 14, 12, 15), rond(g, "#ffd23f", -14, 10, 13), rond(g, "#fff", 2, -16, 12), g.restore(), rond(g, "rgba(255,255,255,.3)", -12, -64, 10, 6, -0.6);
  } },
  { nom: "Le trône d’Astérion", w: 56, h: 128, m: 5, peins: (g) => (pave(g, "#eef3f7", -46, -128, 92, 54, 10), pave(g, "#c4d0da", 20, -116, 16, 10, 4), pave(g, "#fff", -52, -78, 104, 16, 8), forme(g, "#eef3f7", -46, -64, 46, -64, 26, -22, -26, -22), pave(g, "#d5dfe7", -30, -24, 60, 24, 6), forme(g, "#fff1d6", -40, -128, -58, -150, -52, -124), forme(g, "#fff1d6", 40, -128, 58, -150, 52, -124)) },
  { nom: "Un flamant en plastique", w: 40, h: 126, m: 2, peins: (g) => (trait(g, "#8fa3b5", 6, -6, -2, -6, -52), trait(g, "#8fa3b5", 6, 10, -2, 10, -52), pave(g, "#3fb862", -40, -8, 80, 8, 4), rond(g, "#ff6b98", 2, -66, 36, 22), (g.strokeStyle = "#ff6b98"), (g.lineWidth = 11), g.beginPath(), g.moveTo(26, -72), g.bezierCurveTo(48, -88, 8, -102, 22, -116), g.stroke(), rond(g, "#ff6b98", 22, -116, 10), forme(g, N, 30, -120, 46, -110, 30, -110), rond(g, N, 23, -118, 2.4)) },
];
export const palette = (g: G) => {
  for (let i = 0; i < 5; i++) pave(g, i % 2 ? "#b07a3e" : "#c98f50", -178 + i * 72, 0, 68, 14, 3);
  for (const x of [-170, -20, 130]) pave(g, "#8a5a28", x, 14, 40, 18, 2);
  pave(g, "#a06a30", -178, 32, 356, 10, 3);
};
