// Whoever fights on that table: four families of twelve, all of them ridiculous, none of them aware of it.
import type { Carte } from "./bataille";
import { abs, box, cos, disc, max, min, PI, sin, TAU, type G } from "./pinceau";
import { miam } from "./pictos";
import { forme, INK, pave, rond, trait } from "./traits";

export type Famille = "verre" | "nuage" | "eau" | "marcel";
export const NOMS_CARTES: Record<Famille, Record<Carte, [nom: string, dit: string]>> = {
  verre: {
    essaim: ["Cacahuètes", "Cinq, et très salées"], tank: ["Le Cubi", "Lent. Ne vise que les tours"], brute: ["La Pinte", "Cogne sans réfléchir"], tireur: ["Le Champagne", "Tire au bouchon, de loin"], souffleur: ["Le Shaker", "Éclabousse tout le monde"], volant: ["Le Petit Parasol", "Passe par-dessus la rivière"],
    nuee: ["Moucherons", "Trois, en l’air, rapides"], mur: ["Le Tonneau", "Barre la route"], source: ["Le Bol", "Refait des cacahuètes"], degats: ["Jus de citron", "Pique une zone"], gel: ["Glaçons", "Tout s’arrête, trois secondes"], elan: ["Tournée générale", "Plus vite, et en forme"],
  },
  nuage: {
    essaim: ["Graines", "Cinq, et pressées"], tank: ["Le Canapé", "Lent. Ne vise que les tours"], brute: ["La Pizza", "Cogne avec la croûte"], tireur: ["Le Briquet", "Tire de loin"], souffleur: ["Le Bang", "Enfume un groupe"], volant: ["La Feuille", "Passe par-dessus la rivière"],
    nuee: ["Papillons de nuit", "Trois, en l’air, rapides"], mur: ["Le Frigo", "Barre la route"], source: ["Le Pochon", "Refait des graines"], degats: ["Cendre chaude", "Brûle une zone"], gel: ["Pause", "Tout s’arrête, trois secondes"], elan: ["La Fringale", "Plus vite, et en forme"],
  },
  eau: {
    essaim: ["Petits pois", "Cinq, et motivés"], tank: ["La Pastèque", "Lente. Ne vise que les tours"], brute: ["La Carotte", "Cogne, et c’est bon pour les yeux"], tireur: ["Le Pistolet à eau", "Tire de loin"], souffleur: ["La Bouilloire", "Siffle sur un groupe"], volant: ["Le Canard", "Passe par-dessus la rivière"],
    nuee: ["Bulles", "Trois, en l’air, rapides"], mur: ["La Baignoire", "Barre la route"], source: ["La Cosse", "Refait des petits pois"], degats: ["Shampoing", "Pique une zone"], gel: ["Eau froide", "Tout s’arrête, trois secondes"], elan: ["Vitamines", "Plus vite, et en forme"],
  },
  marcel: {
    essaim: ["Crevettes", ""], tank: ["Tante Jacqueline", ""], brute: ["Le Cousin", ""], tireur: ["Le Cracheur d’olives", ""], souffleur: ["Le Neveu au tuba", ""], volant: ["La Mouette", ""], nuee: ["Moustiques du lac", ""], mur: ["Le Nid", ""], source: ["La Marmite", ""], degats: ["Le Prout", ""], gel: ["Le Regard", ""], elan: ["La Chanson", ""],
  },
};
export interface Pose {
  /** How far it has walked; seconds since its last blow; frozen. */
  marche: number;
  coup: number;
  t: number;
}
const REPOS: Pose = { marche: 0, coup: 9, t: 0 };
// Little legs, and a look: that is all it takes to be somebody.
const pattes = (g: G, p: Pose, w: number, c = INK, h = 16) => { for (const k of [-1, 1]) { const a = sin(p.marche * 7 + (k > 0 ? PI : 0)); trait(g, c, 7, k * w, -h - 4, k * w + a * 8, -4 - max(0, a) * 5), rond(g, c, k * w + a * 8 + 4, -3 - max(0, a) * 5, 9, 5); } };
const yeux = (g: G, x: number, y: number, s = 1, e = 13) => { for (const k of [-1, 1]) rond(g, "#fff", x + k * e * 0.5 * s, y, 7.5 * s, 9 * s), rond(g, INK, x + k * e * 0.5 * s + 2.4 * s, y + s, 3.6 * s), trait(g, INK, 3 * s, x + k * e * 0.5 * s - 6 * s, y - (k < 0 ? 13 : 9) * s, x + k * e * 0.5 * s + 6 * s, y - (k < 0 ? 9 : 13) * s); };
const bras = (g: G, p: Pose, x: number, y: number, c: string, l = 26) => { const a = p.coup < 0.35 ? -1.5 + 3.2 * (p.coup / 0.35) : 0.4 + 0.15 * sin(p.t * 5); trait(g, c, 8, x, y, x + l * cos(a), y + l * sin(a)), rond(g, c, x + l * cos(a), y + l * sin(a), 8); return [x + l * cos(a), y + l * sin(a), a] as const; };
const lueur = (g: G, c: string, x: number, y: number, w: number, h: number, r: number) => ((g.globalAlpha *= 0.5), pave(g, c, x, y, w, h, r), (g.globalAlpha = 1));
type Dessin = (g: G, p: Pose) => void;
const vol = (p: Pose) => -58 + 7 * sin(p.t * 4);
const flamant = (g: G, p: Pose, k: number, bec = 0) => {
  // Every one of his relatives has the same neck.
  const b = sin(p.marche * 7);
  trait(g, "#e8638a", 6 * k, -4 * k, -34 * k, -4 * k + b * 9 * k, -2), trait(g, "#e8638a", 6 * k, 8 * k, -34 * k, 8 * k - b * 9 * k, -2);
  rond(g, "#ff85a6", -4 * k, -46 * k, 30 * k, 21 * k, -0.1), rond(g, "#e8638a", -18 * k, -48 * k, 18 * k, 11 * k, -0.4);
  (g.strokeStyle = "#ff85a6"), (g.lineWidth = 14 * k), (g.lineCap = "round"), g.beginPath(), g.moveTo(16 * k, -50 * k), g.bezierCurveTo(48 * k, -58 * k, 2 * k, -92 * k, 24 * k, -104 * k), g.stroke();
  rond(g, "#ff85a6", 28 * k, -106 * k, 16 * k, 14 * k), g.save(), g.translate(40 * k, -104 * k), g.rotate(bec), forme(g, "#fff0d8", 0, -8 * k, 20 * k, -2 * k, 14 * k, 8 * k, -2 * k, 8 * k), forme(g, INK, 14 * k, -5 * k, 24 * k, 0, 17 * k, 13 * k, 11 * k, 6 * k), g.restore();
  rond(g, "#fff", 30 * k, -110 * k, 6 * k), rond(g, INK, 32 * k, -109 * k, 3 * k), trait(g, INK, 3 * k, 23 * k, -119 * k, 36 * k, -115 * k);
};
const DESSINS: Record<Famille, Record<Carte, Dessin>> = {
  verre: {
    essaim: (g, p) => { g.save(), g.translate(0, -saut(p) * 9), pattes(g, p, 7, "#7a4a1c", 6), rond(g, "#c98a44", 0, -17, 14, 12), rond(g, "#d9a05a", 0, -34, 13, 12), rond(g, "#eec38a", -4, -38, 5, 3), yeux(g, 3, -33, 0.62), g.restore(); },
    tank: (g, p) => { const b = 2 * sin(p.marche * 9); pattes(g, p, 26), g.translate(0, b), pave(g, "#7a1830", -50, -112, 100, 96, 8), pave(g, "#b3243f", -50, -112, 84, 96, 8), pave(g, "#fff0d8", -40, -98, 62, 34, 6), rond(g, "#7a1830", -10, -82, 11, 13), rond(g, "#7a1830", -20, -78, 8, 9), rond(g, "#7a1830", 0, -78, 8, 9), forme(g, "#c9ced6", 36, -36, 60, -36, 60, -28, 36, -24), rond(g, "#ff3b4e", 48, -42, 9, 6), p.coup < 0.4 && [0, 1, 2].forEach((i) => rond(g, "#b3243f", 62 + i * 13, -28 + i * i * 5, 6 - i)), yeux(g, -4, -46, 1.35, 16), trait(g, "#fff0d8", 7, -26, -118, 0, -132, 22, -118); },
    brute: (g, p) => { pattes(g, p, 13), trait(g, "#e8eef2", 10, -26, -66, -44, -62, -44, -36, -26, -32), pave(g, "rgba(235,245,250,.9)", -30, -82, 60, 68, 9), pave(g, "#f2a51f", -24, -68, 48, 49, 5), lueur(g, "#ffe28a", -19, -64, 9, 40, 4), rond(g, "#fffaf0", -14, -82, 17, 13), rond(g, "#fffaf0", 9, -86, 20, 15), rond(g, "#fffaf0", 24, -76, 11), yeux(g, 5, -50, 1.05), bras(g, p, 28, -46, "#e8eef2"); },
    tireur: (g, p) => { const r = p.coup < 0.25 ? -5 : 0; pattes(g, p, 10), g.translate(r, 0), pave(g, "#0f5a3c", -21, -66, 42, 52, 12), forme(g, "#0f5a3c", -19, -62, 19, -62, 9, -92, -9, -92), pave(g, "#ffd35a", -11, -116, 22, 32, 6), pave(g, "#fff6e2", -19, -48, 38, 26, 3), lueur(g, "#7be0a6", -15, -62, 7, 44, 4), p.coup > 0.3 && pave(g, "#d9a566", -7, -128, 14, 16, 4), yeux(g, 4, -68, 0.95), p.coup < 0.3 && [0, 1, 2, 3].forEach((i) => rond(g, "#fffaf0", 4 + i * 7, -124 - i * 5, 8 - i)); },
    souffleur: (g, p) => { pattes(g, p, 12), g.save(), g.translate(0, -50), g.rotate(p.coup < 0.4 ? 0.4 * sin(p.coup * 50) : 0.04 * sin(p.t * 5)), g.translate(0, 50), forme(g, "#aab4bf", -18, -14, 18, -14, 26, -72, -26, -72), forme(g, "#dfe5ea", -14, -14, 2, -14, 6, -72, -22, -72), pave(g, "#8a949e", -28, -80, 56, 11, 4), forme(g, "#c9ced6", -22, -80, 22, -80, 13, -102, -13, -102), pave(g, "#8a949e", -10, -114, 20, 14, 5), yeux(g, 5, -50, 1), g.restore(); },
    volant: (g, p) => { g.translate(0, vol(p)); const a = p.t * 3; trait(g, "#e0b070", 5, 0, 26, 0, -40), g.beginPath(), (g.fillStyle = "#ff5d8f"), g.ellipse(0, -30, 46, 26, 0, PI, TAU), g.fill(); for (let i = -2; i <= 2; i++) (g.fillStyle = i % 2 ? "#ffcf3f" : "#2ec4a6"), g.beginPath(), g.ellipse(18 * i * cos(a * 0.2), -30, 8, 25 - abs(i) * 5, 0, PI, TAU), g.fill(); rond(g, "#ff3b4e", 0, -57, 6), rond(g, "#e2343f", 0, 14, 14), trait(g, "#4a9a3c", 3, 0, 2, 8, -8), yeux(g, 2, 12, 0.7); },
    nuee: (g, p) => { g.translate(0, vol(p) + 14); const b = sin(p.t * 50); rond(g, "rgba(255,255,255,.5)", -8, -9 + 3 * b, 12, 6, -0.5), rond(g, "rgba(255,255,255,.5)", 8, -9 - 3 * b, 12, 6, 0.5), rond(g, "#3a2a44", 0, 0, 12, 10), yeux(g, 3, -2, 0.62), trait(g, INK, 2, 10, 4, 18, 9); },
    mur: (g) => { rond(g, "#5b3214", 0, -8, 44, 14), pave(g, "#8a5428", -44, -88, 88, 82, 24), pave(g, "#a96a36", -36, -88, 30, 82, 14), pave(g, "#59616c", -45, -76, 90, 10, 4), pave(g, "#59616c", -45, -28, 90, 10, 4), rond(g, "#c98a4c", 0, -88, 40, 12), rond(g, "#8a5428", 0, -88, 32, 8), yeux(g, 5, -48, 1.3); },
    source: (g, p) => { rond(g, "#1c5d66", 0, -10, 32, 12), forme(g, "#2b8f9c", -48, -48, 48, -48, 28, -8, -28, -8), forme(g, "#56b6c2", -48, -48, -10, -48, -14, -8, -28, -8), rond(g, "#1c5d66", 0, -48, 48, 13); for (let i = 0; i < 9; i++) miam(g, "cacahuete", -32 + ((i * 17) % 66), -52 - (i % 3) * 9 - (p.coup < 0.4 ? 8 * sin(p.coup * 8) : 0), 12, i); yeux(g, 4, -28, 1); },
    degats: (g, p) => { rond(g, "#d9b21f", 0, -44, 40, 32, -0.4), rond(g, "#ffe04a", -3, -48, 36, 28, -0.4), rond(g, "#fff3a0", -12, -58, 12, 8, -0.4), forme(g, "#ffe04a", 32, -66, 48, -70, 38, -54), [0, 1, 2].forEach((i) => rond(g, "#ffe04a", -18 + i * 20, -8 + 5 * sin(p.t * 5 + i), 6, 8)); },
    gel: (g) => glacons(g),
    elan: (g, p) => { for (let i = -1; i <= 1; i++) g.save(), g.translate(i * 26, -14 - (i ? 0 : 14)), g.rotate(i * 0.16 + 0.05 * sin(p.t * 6)), pave(g, "rgba(235,245,250,.85)", -13, -46, 26, 46, 5), pave(g, ["#ff5d8f", "#ffcf3f", "#2ec4a6"][i + 1], -10, -34, 20, 31, 3), g.restore(); },
  },
  nuage: {
    essaim: (g, p) => { g.translate(0, -saut(p) * 9), pattes(g, p, 6, "#4b3a20", 6), rond(g, "#8a7142", 0, -22, 13, 16), rond(g, "#a88d58", -3, -25, 9, 12), trait(g, "#5b4a26", 2.5, -6, -34, 2, -20, -4, -10), yeux(g, 3, -24, 0.62); },
    tank: (g, p) => { pattes(g, p, 34, "#3b2417", 10), g.translate(0, 2 * sin(p.marche * 9)), pave(g, "#3f6b4a", -58, -96, 116, 60, 18), pave(g, "#548a60", -52, -90, 50, 44, 12), pave(g, "#548a60", 2, -90, 50, 44, 12), pave(g, "#345a3e", -66, -66, 26, 52, 12), pave(g, "#345a3e", 40, -66, 26, 52, 12), pave(g, "#6aa878", -44, -48, 88, 24, 9), pave(g, "#345a3e", -44, -28, 88, 14, 5), yeux(g, 5, -68, 1.45, 17), rond(g, "#ffcf3f", -30, -50, 13, 9, 0.4); },
    brute: (g, p) => { pattes(g, p, 11), forme(g, "#c97a34", -40, -84, 40, -84, 34, -72, -34, -72), forme(g, "#ffcf3f", -34, -74, 34, -74, 0, -12), rond(g, "#d9352f", -13, -62, 9), rond(g, "#d9352f", 14, -60, 9), rond(g, "#d9352f", 1, -34, 7), rond(g, "#c97a34", 0, -82, 42, 9), rond(g, "#e09a4e", -8, -84, 28, 4), yeux(g, 3, -50, 1), bras(g, p, 24, -56, "#ffcf3f", 28); },
    tireur: (g, p) => { pattes(g, p, 10), pave(g, "#c23b8a", -20, -74, 40, 60, 9), lueur(g, "#ff9ad0", -15, -68, 9, 48, 4), pave(g, "#c9ced6", -20, -92, 40, 20, 4), rond(g, "#59616c", 10, -94, 9), pave(g, "#ff3b4e", -18, -98, 14, 10, 3); const f = p.coup < 0.35 ? 1.6 : 0.6 + 0.2 * sin(p.t * 15); for (const [c, s] of [["#ff7a1c", 1], ["#ffe07a", 0.55]] as const) (g.fillStyle = c), g.beginPath(), g.moveTo(-8 * s - 4, -98), g.quadraticCurveTo(-18 * s - 4, -112, -4, -98 - 40 * f * s), g.quadraticCurveTo(12 * s - 4, -112, 8 * s - 4, -98), g.fill(); yeux(g, 5, -50, 1); },
    souffleur: (g, p) => { pattes(g, p, 12), rond(g, "rgba(150,220,200,.85)", 0, -38, 30, 27), rond(g, "#2f9d8a", 0, -30, 26, 18), pave(g, "rgba(150,220,200,.85)", -9, -112, 18, 60, 5), rond(g, "rgba(200,245,235,.9)", 0, -112, 12, 5), trait(g, "#2f7d70", 7, 20, -46, 40, -66), pave(g, "#b5653a", 32, -78, 18, 14, 4), lueur(g, "#fff", -18, -52, 8, 22, 4), yeux(g, 4, -40, 1); for (let i = 0; i < 3; i++) { const u = (p.t * 0.6 + i / 3) % 1; rond(g, `rgba(230,240,235,${0.6 * (1 - u)})`, 6 * sin(p.t * 2 + i * 2), -118 - u * 34, 8 + 13 * u * (p.coup < 0.5 ? 1.7 : 1)); } },
    volant: (g, p) => { g.translate(0, vol(p) - 6), g.rotate(0.12 * sin(p.t * 3)); for (let i = -3; i <= 3; i++) g.save(), g.rotate(i * 0.5), (g.fillStyle = i % 2 ? "#4a9a3c" : "#5fae45"), g.beginPath(), g.moveTo(0, 14), g.quadraticCurveTo(-11, -18, 0, -52 + abs(i) * 8), g.quadraticCurveTo(11, -18, 0, 14), g.fill(), trait(g, "#357a2c", 1.6, 0, 10, 0, -40 + abs(i) * 8), g.restore(); trait(g, "#357a2c", 4, 0, 12, -4, 34), yeux(g, 3, -6, 0.9); },
    nuee: (g, p) => { g.translate(0, vol(p) + 14); const b = abs(sin(p.t * 14)); for (const s of [-1, 1]) rond(g, "#b59a7a", s * (6 + 9 * b), -5, 4 + 11 * b, 14, s * 0.4), rond(g, "#e6d0b0", s * (6 + 9 * b), -7, 2 + 5 * b, 6); rond(g, "#6b523c", 0, -2, 6, 13), yeux(g, 1, -9, 0.55); },
    mur: (g) => { pave(g, "#a9bccb", -38, -128, 76, 124, 12), pave(g, "#dbe8f0", -34, -124, 56, 116, 10), trait(g, "#8fa3b3", 4, -34, -82, 34, -82), trait(g, "#59616c", 6, 22, -112, 22, -94), trait(g, "#59616c", 6, 22, -70, 22, -38), pave(g, "#ffcf3f", -24, -114, 16, 16, 2), rond(g, "#ff5d8f", -6, -98, 6), yeux(g, -4, -54, 1.2); },
    source: (g, p) => { const s = p.coup < 0.4 ? 1 + 0.1 * sin(p.coup * 8) : 1; g.scale(1 / s, s), pave(g, "rgba(225,240,235,.5)", -36, -76, 72, 72, 13), forme(g, "rgba(225,240,235,.8)", -36, -70, 36, -70, 30, -84, -30, -84), pave(g, "#2ec4a6", -36, -78, 72, 7, 3); for (let i = 0; i < 9; i++) rond(g, i % 2 ? "#8a7142" : "#6d5730", -24 + ((i * 19) % 50), -16 - (i % 3) * 13, 9, 11, i); yeux(g, 3, -48, 1); },
    degats: (g, p) => { rond(g, "#59616c", 0, -18, 46, 20), rond(g, "#22262d", 0, -24, 38, 14), [0, 1, 2, 3, 4].forEach((i) => rond(g, i % 2 ? "#ff6a2a" : "#8a8f99", -22 + i * 11, -28 - (i % 2) * 7, 9, 6)); for (let i = 0; i < 4; i++) { const u = (p.t * 0.7 + i / 4) % 1; rond(g, `rgba(255,140,60,${1 - u})`, -16 + i * 11, -36 - u * 48, 4); } },
    gel: (g) => { pave(g, "#22262d", -24, -92, 48, 88, 11), pave(g, "#3a3f49", -20, -88, 40, 80, 9), rond(g, "#ff3b4e", 0, -72, 8), pave(g, "#fff6e2", -9, -56, 6, 20, 2), pave(g, "#fff6e2", 3, -56, 6, 20, 2); for (let i = 0; i < 6; i++) rond(g, "#8a949e", -11 + (i % 3) * 11, -26 + (i > 2 ? 11 : 0), 4); },
    elan: (g) => { miam(g, "fromage", -8, -28, 34, 0.1), rond(g, "#c97a34", 18, -58, 21), rond(g, "#8a4f24", 18, -58, 7), [0, 1, 2, 3, 4].forEach((i) => pave(g, ["#ff5d8f", "#2ec4a6", "#fff"][i % 3], 5 + ((i * 13) % 26), -72 + ((i * 7) % 24), 7, 3, 1)); },
  },
  eau: {
    essaim: (g, p) => { g.translate(0, -saut(p) * 10), pattes(g, p, 6, "#2f6d2a", 6), rond(g, "#5fae45", 0, -23, 15), rond(g, "#9ad672", -4, -28, 6, 5), yeux(g, 3, -23, 0.66); },
    tank: (g, p) => { pattes(g, p, 22), g.save(), g.translate(0, -62), g.rotate(0.06 * sin(p.marche * 7)), rond(g, "#1f6a35", 0, 0, 56, 50); for (let i = -2; i <= 2; i++) (g.strokeStyle = "#5fbf5a"), (g.lineWidth = 7), g.beginPath(), g.ellipse(0, 0, 6 + abs(i) * 20, 48, 0, i < 0 ? PI / 2 : -PI / 2, i < 0 ? PI * 1.5 : PI / 2), g.stroke(); trait(g, "#7a5a2c", 7, 0, -48, 8, -64), g.restore(), yeux(g, 7, -62, 1.5, 17), p.coup < 0.4 && [0, 1, 2].forEach((i) => rond(g, INK, 60 + i * 15, -60 + i * 6, 5, 3, 0.5)); },
    brute: (g, p) => { pattes(g, p, 9), forme(g, "#d9691c", -21, -82, 21, -82, 6, -12, -6, -12), forme(g, "#ff8a2f", -17, -82, 8, -82, 2, -14, -4, -14), [0, 1, 2].forEach((i) => trait(g, "#c25a12", 3, -13 + i * 2, -36 - i * 13, -2, -34 - i * 13)), [-1, 0, 1].forEach((i) => rond(g, i ? "#3c9a4a" : "#5fae45", i * 11, -98, 7, 20, i * 0.4)), yeux(g, 4, -66, 1), bras(g, p, 16, -58, "#ff8a2f", 28); },
    tireur: (g, p) => { const r = p.coup < 0.22 ? -6 : 0; pattes(g, p, 10), g.translate(r, 0), pave(g, "#1f8ac9", -18, -60, 26, 46, 8), pave(g, "#35a8ea", -30, -84, 62, 32, 10), pave(g, "#ffcf3f", 30, -78, 22, 14, 4), rond(g, "rgba(180,235,255,.9)", -12, -94, 21, 17), rond(g, "#7fd0ff", -12, -90, 17, 11), trait(g, "#1f8ac9", 5, 12, -52, 14, -40), yeux(g, 5, -68, 0.85), p.coup < 0.2 && rond(g, "#bfeaff", 60, -71, 9); },
    souffleur: (g, p) => { pattes(g, p, 13), rond(g, "#c2263c", 0, -40, 34, 30), rond(g, "#e8485c", -5, -45, 26, 22), pave(g, "#8f1830", -20, -74, 40, 9, 4), rond(g, INK, 0, -80, 7), trait(g, "#8f1830", 7, -24, -62, -10, -100, 14, -100, 24, -64), forme(g, "#c2263c", 26, -46, 56, -72, 60, -62, 32, -28), yeux(g, 2, -44, 1.05); for (let i = 0; i < 3; i++) { const u = (p.t * 0.9 + i / 3) % 1; rond(g, `rgba(255,255,255,${0.7 * (1 - u)})`, 60 + u * 18, -72 - u * 24, 6 + 11 * u * (p.coup < 0.5 ? 1.7 : 1)); } },
    volant: (g, p) => { g.translate(0, vol(p) - 4); const a = sin(p.t * 9); rond(g, "#e6b21f", -4, 4, 34, 21), rond(g, "#ffd84a", -4, 0, 33, 20), rond(g, "#ffd84a", 22, -20, 19), forme(g, "#ff8a2f", 38, -24, 58, -18, 38, -12), g.save(), g.translate(-8, -4), g.rotate(-0.4 + 0.6 * a), rond(g, "#f0c02c", -10, 0, 23, 10), g.restore(), yeux(g, 25, -24, 0.7); },
    nuee: (g, p) => { g.translate(0, vol(p) + 12), rond(g, "rgba(150,220,255,.35)", 0, 0, 17), (g.strokeStyle = "rgba(255,255,255,.8)"), (g.lineWidth = 2.5), disc(g, 0, 0, 17 + sin(p.t * 7)), g.stroke(), rond(g, "rgba(255,255,255,.9)", -6, -7, 4, 3, -0.6), yeux(g, 2, 1, 0.6); },
    mur: (g, p) => { for (const k of [-1, 1]) rond(g, "#d9a441", k * 34, -6, 9, 7); forme(g, "#d5e2ea", -56, -60, 56, -60, 40, -10, -40, -10), forme(g, "#fff", -56, -60, 8, -60, 0, -10, -40, -10), pave(g, "#fff", -60, -70, 120, 14, 7), trait(g, "#8a949e", 7, 46, -66, 46, -98, 32, -98), [0, 1, 2, 3, 4].forEach((i) => rond(g, "rgba(210,240,255,.95)", -36 + i * 17, -74 - 5 * sin(p.t * 2 + i), 13)), yeux(g, 4, -34, 1.25); },
    source: (g, p) => { const o = p.coup < 0.4 ? 5 : 0; g.save(), g.translate(0, -34), g.rotate(-0.2), rond(g, "#3c8a35", 0, 6 + o, 52, 20), rond(g, "#6abf52", 0, 0, 44, 13), [-2, -1, 0, 1, 2].forEach((i) => rond(g, i % 2 ? "#9ad672" : "#86cc5e", i * 16, -4 - o, 10)), g.restore(), yeux(g, 4, -20, 0.95); },
    degats: (g) => { pave(g, "#ff85a6", -24, -78, 48, 74, 15), pave(g, "#ffb0c6", -18, -72, 14, 60, 7), pave(g, "#fff", -14, -98, 28, 22, 5), pave(g, "#fff6e2", -16, -56, 32, 26, 5), rond(g, "#35a8ea", 0, -43, 8), [0, 1, 2].forEach((i) => rond(g, "rgba(255,255,255,.9)", 32 + (i % 2) * 11, -30 - i * 20, 9 - i * 2)); },
    gel: (g) => glacons(g),
    elan: (g, p) => { rond(g, "#ff8a1f", 0, -40, 34), rond(g, "#ffb04a", -5, -45, 26), rond(g, "#4a9a3c", 14, -76, 13, 7, -0.5); for (let i = 0; i < 6; i++) { const a = i * 1.05 + p.t; trait(g, "#ffe36b", 5, 44 * cos(a), -40 + 42 * sin(a), 54 * cos(a), -40 + 52 * sin(a)); } },
  },
  marcel: {
    essaim: (g, p) => { g.translate(0, -18 - saut(p) * 12), miam(g, "crevette", 0, 0, 22, 0.2 * sin(p.marche * 7)); },
    tank: (g, p) => { flamant(g, p, 1.42, p.coup < 0.35 ? 0.7 : 0), rond(g, "#8f5bd6", 38, -168, 30, 11, -0.1), rond(g, "#a97be6", 36, -178, 18, 14), rond(g, "#ffcf3f", 54, -172, 7), pave(g, "#3b1f4a", 0, -62, 46, 34, 7), trait(g, "#3b1f4a", 5, 8, -62, 22, -84, 38, -62), rond(g, "#ffcf3f", 23, -56, 4), [0, 1, 2, 3].forEach((i) => rond(g, "#fff", 26 + i * 8 - 6, -92 + abs(i - 1.5) * 4, 4.5)); },
    brute: (g, p) => { flamant(g, p, 0.98, p.coup < 0.3 ? 0.8 : 0), pave(g, INK, -30, -62, 44, 28, 8), pave(g, INK, 18, -115, 32, 9, 4); },
    tireur: (g, p) => { flamant(g, p, 0.86, p.coup < 0.25 ? -0.3 : 0), rond(g, "#8fa83a", 44, -90, p.coup < 0.3 ? 0.1 : 8), forme(g, "#2ec4a6", 8, -100, 38, -100, 22, -124); },
    souffleur: (g, p) => { flamant(g, p, 0.86), (g.strokeStyle = "#d9a441"), (g.lineWidth = 12), g.beginPath(), g.arc(4, -40, 22, 0, TAU), g.stroke(), trait(g, "#d9a441", 9, 24, -44, 40, -80), forme(g, "#ffd35a", -20, -58, -2, -52, -10, -104 - (p.coup < 0.4 ? 8 : 0), -46, -96), rond(g, "#b3802a", -28, -100, 20, 7, 0.2); },
    volant: (g, p) => { g.translate(0, vol(p) - 4); const a = sin(p.t * 8); for (const s of [-1, 1]) g.save(), g.translate(-4, -8), g.rotate(s * (0.5 + 0.5 * a) - 0.2), forme(g, "#c9d2da", 0, -6, s * 14 - 52, -10, -34, 8, 0, 8), g.restore(); rond(g, "#fff", 0, 0, 30, 15), rond(g, "#fff", 26, -13, 14, 12), forme(g, "#ffb52e", 36, -16, 56, -9, 36, -6), yeux(g, 28, -15, 0.6); },
    nuee: (g, p) => { DESSINS.verre.nuee(g, p), trait(g, "#c2263c", 2.5, 10, 2, 24, 8); },
    mur: (g) => { for (let i = 0; i < 16; i++) trait(g, i % 2 ? "#8a5a2c" : "#a97a44", 8, -50 + ((i * 23) % 60), -8 - (i % 5) * 9, -6 + ((i * 31) % 60), -12 - ((i + 2) % 5) * 9); rond(g, "#5b3a1e", 0, -50, 46, 11), [-20, 4, 26].forEach((x, i) => rond(g, "#fff6e2", x, -58 - (i % 2) * 5, 15, 19)), yeux(g, 4, -26, 1.1); },
    source: (g, p) => { const b = p.coup < 0.4 ? 9 * sin(p.coup * 8) : 0; rond(g, "#22262d", 0, -36, 46, 34), rond(g, "#3a3f49", -8, -42, 32, 22), rond(g, "#59616c", 0, -64, 46, 12), rond(g, "#ff8a6b", 0, -65, 38, 8), miam(g, "crevette", -14, -72 - b, 17, 0.4), miam(g, "crevette", 16, -70 - b * 0.6, 15, -0.5), yeux(g, 4, -36, 1.1); },
    degats: (g, p) => { for (let i = 0; i < 5; i++) rond(g, ["#9fbf4a", "#b8d46a", "#8aa83a"][i % 3], 22 * cos(i * 1.3 + p.t), -44 + 15 * sin(i * 1.3 + p.t), 27, 23); },
    gel: (g) => (rond(g, "#fff", 0, -46, 42, 30), rond(g, "#1fb5a8", 6, -46, 20), rond(g, INK, 8, -46, 10), trait(g, INK, 9, -38, -82, 32, -92)),
    elan: (g) => (trait(g, "#ffcf3f", 8, -16, -16, -16, -76, 28, -88, 28, -28), rond(g, "#ffcf3f", -26, -14, 13, 10, -0.3), rond(g, "#ffcf3f", 18, -26, 13, 10, -0.3)),
  },
};
const saut = (p: Pose) => abs(sin(p.marche * 5));
function glacons(g: G) {
  for (const [x, y, a] of [[-16, -28, -0.2], [20, -30, 0.25], [2, -64, 0.1]]) g.save(), g.translate(x, y), g.rotate(a), pave(g, "rgba(120,200,240,.95)", -20, -20, 40, 40, 8), pave(g, "rgba(215,243,255,.95)", -16, -16, 26, 26, 6), pave(g, "rgba(255,255,255,.9)", -12, -12, 9, 9, 3), g.restore();
}
/** Its feet are where one says. `s`: -1 looks the other way. */
export function troupe(g: G, f: Famille, k: Carte, x: number, y: number, k2: number, s = 1, p: Pose = REPOS) {
  g.save(), g.translate(x, y), g.scale(k2 * s, k2), (g.lineJoin = "round"), DESSINS[f][k](g, p), g.restore();
}
const HAUTEUR: Partial<Record<Carte, number>> = { essaim: 44, nuee: 0, volant: 0, mur: 100, tank: 118, source: 78, degats: 88, gel: 88, elan: 78 };
/** The same, in a rectangle: price at the top, name underneath. */
export function carteDe(g: G, f: Famille, k: Carte, prix: number, x: number, y: number, w: number, h: number, t: number, { gris = false, nom = "", ecrit = (_: string, __: number, ___: number, ____: number) => {} } = {}) {
  const FONDS: Record<string, [string, string]> = { essaim: ["#f0b04a", "#b8672a"], nuee: ["#8fc4e8", "#3f78b0"], volant: ["#8fc4e8", "#3f78b0"], degats: ["#d783e8", "#7a3aa0"], gel: ["#9be0f5", "#3a8fb8"], elan: ["#ffd76a", "#d98a1f"], tank: ["#ff9a8a", "#a83246"] }, [a, b] = FONDS[k] ?? ["#8fd6a8", "#2f8a68"];
  g.save(), g.translate(x, y);
  pave(g, "rgba(0,0,0,.35)", 2, 5, w, h, w * 0.13), pave(g, "#fff6e2", 0, 0, w, h, w * 0.13);
  const l = g.createLinearGradient(0, 0, 0, h);
  l.addColorStop(0, a), l.addColorStop(1, b), (g.fillStyle = l), box(g, w * 0.045, w * 0.045, w * 0.91, h - w * 0.09, w * 0.1), g.fill();
  g.save(), box(g, w * 0.045, w * 0.045, w * 0.91, h - w * 0.09, w * 0.1), g.clip(), rond(g, "rgba(255,255,255,.2)", w / 2, h * 0.5, w * 0.42);
  const H = HAUTEUR[k] ?? 112, bas = nom ? h * 0.76 : h * 0.86, e = min((w * 0.66) / 100, (h * 0.55) / max(60, H));
  if (k === "essaim") for (const [q, v] of [[-0.24, 0], [0.24, 0], [0, 0.07]]) troupe(g, f, k, w * (0.5 + q), bas + h * v - h * 0.05, e * 1.12, 1, { ...REPOS, t });
  else if (k === "nuee") for (const [q, v] of [[-0.2, 0.04], [0.22, 0], [0, -0.16]]) troupe(g, f, k, w * (0.5 + q), bas + h * v, e * 1.05, 1, { ...REPOS, t });
  else troupe(g, f, k, w * (f === "marcel" && k !== "tank" ? 0.44 : f === "marcel" ? 0.4 : 0.5), k === "volant" ? bas + h * 0.08 : bas, f === "marcel" && k === "tank" ? e * 0.62 : e * 0.9, 1, { ...REPOS, t });
  g.restore();
  if (nom) ecrit(nom, w / 2, h * 0.885, w * 0.86);
  if (gris) (g.fillStyle = "rgba(20,8,26,.55)"), box(g, 0, 0, w, h, w * 0.13), g.fill();
  rond(g, "rgba(0,0,0,.35)", w * 0.12, w * 0.15, w * 0.17), rond(g, "#8f3fd6", w * 0.11, w * 0.12, w * 0.17), rond(g, "#b86cf0", w * 0.1, w * 0.1, w * 0.13);
  ecrit(String(prix), w * 0.11, w * 0.125, -w * 0.23);
  g.restore();
}
