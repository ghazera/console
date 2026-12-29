// Whoever knocks: what they are drawn like, seen through the lens; and where everybody sits, down below.
import type { Id } from "./abri";
import { truc } from "./abri-objets";
import { cou_, ENCRE, fil, GENS, pantin, plein, teinte, tube, type Pantin, type Pose } from "./pantins";
import { abs, box, cos, disc, PI, sin, write, type G } from "./pinceau";

const carre = (g: G, c: string | CanvasGradient, x: number, y: number, w: number, h: number, r = 4, l = 3.4) => (box(g, x, y, w, h, r), plein(g, c, l)), rond = (g: G, c: string, x: number, y: number, a: number, b = a, l = 3.4, q = 0) => (disc(g, x, y, a, b, q), plein(g, c, l)), tache = (g: G, c: string, x: number, y: number, a: number, b = a, q = 0) => ((g.fillStyle = c), disc(g, x, y, a, b, q), g.fill());
const poly = (g: G, c: string, ...p: number[]) => cou_(g, () => { for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath(); }, c);

/** A cocktail umbrella: they all come down with one. */
export function ombrelle(g: G, x: number, y: number, k: number, t: number, c: string) {
  g.save(), g.translate(x, y), g.rotate(0.12 * sin(t * 2.4)), g.scale(k, k), (g.lineJoin = g.lineCap = "round"), fil(g, ENCRE, 7, 0, 0, 0, -92), fil(g, "#e8c48a", 3, 0, 0, 0, -92);
  const bord = () => { g.moveTo(-62, -64), g.quadraticCurveTo(-46, -112, 0, -116), g.quadraticCurveTo(46, -112, 62, -64); for (let i = 2; i > -3; i--) g.quadraticCurveTo(i * 24.8 + 0, -78, i * 24.8 - 12.4, -64); g.closePath(); };
  cou_(g, bord, c), g.save(), g.beginPath(), bord(), g.clip(), (g.fillStyle = "rgba(255,255,255,.75)"); for (const i of [-1, 1]) g.beginPath(), g.moveTo(0, -120), g.lineTo(i * 15, -58), g.lineTo(i * 39, -58), g.closePath(), g.fill();
  g.restore(), rond(g, "#e8c48a", 0, -118, 5), g.restore();
}
/** What the cloud makes of a shrimp. It stands up, it has opinions. */
export function crevette(g: G, x: number, y: number, k: number, t: number, o: { vers?: number; marche?: number; habit?: "robe" | "cravate" | "casquette" | "toque" | "couronne"; couleur?: string; bras?: number; triste?: boolean } = {}) {
  const c = o.couleur ?? "#ff8a7a", f = teinte(c.length === 7 ? c : "#ff8a7a", -0.2), u = t * (o.marche ?? 0) * PI, d = o.marche ? abs(sin(u)) * 7 : 2 * sin(t * 2); g.save(), g.translate(x, y - d), g.scale(k * (o.vers ?? 1), k), (g.lineJoin = g.lineCap = "round"), tache(g, "rgba(30,6,40,.3)", 0, d, 44, 8);
  // Too many legs, and shoes on only two of them.
  for (let i = 0; i < 4; i++) { const p = o.marche ? sin(u + i * 1.5) * 13 : 0; tube(g, f, 6, -14 + i * 11, -44, -18 + i * 12 + p, -22, -20 + i * 14 + p * 1.3, -3), i % 3 === 0 && rond(g, "#3a2f5e", -16 + i * 14 + p * 1.3, -3, 10, 6, 2.6); }
  // The tail comes round behind.
  for (let i = 0; i < 5; i++) { const a = 2.5 + i * 0.32; rond(g, i % 2 ? c : f, -8 + cos(a) * 44, -62 + sin(a) * 40, 19 - i * 2, 16 - i * 1.6, 3); } cou_(g, () => { g.moveTo(-50, -40), g.quadraticCurveTo(-84, -40, -80, -14), g.quadraticCurveTo(-64, -16, -56, -26), g.quadraticCurveTo(-58, -8, -42, -4), g.quadraticCurveTo(-34, -24, -44, -40); }, "#ff6a5a", 3);
  cou_(g, () => { g.moveTo(-30, -40), g.bezierCurveTo(-48, -84, -34, -150, 4, -160), g.bezierCurveTo(38, -156, 40, -104, 30, -44), g.quadraticCurveTo(0, -30, -30, -40); }, c, 3.6); for (let i = 0; i < 4; i++) fil(g, f, 5, -30 + i * 1.5, -66 - i * 19, 2, -58 - i * 19, 31, -68 - i * 19);
  if (o.habit === "robe") cou_(g, () => { g.moveTo(-33, -112), g.quadraticCurveTo(-46, -60, -44, -28), g.quadraticCurveTo(0, -18, 42, -28), g.quadraticCurveTo(40, -70, 34, -112), g.quadraticCurveTo(0, -98, -33, -112); }, "#8a5ac0"), fil(g, "#ffd0e0", 6, -39, -70, 0, -62, 38, -70), fil(g, ENCRE, 2.6, 2, -104, 4, -24);
  if (o.habit === "cravate") poly(g, "#fffdf6", -14, -112, 26, -112, 10, -88), poly(g, "#2f4a8a", 2, -108, 12, -108, 18, -62, 8, -50, -1, -62);
  const b = o.bras ?? 0; for (const s of [-1, 1]) tube(g, f, 7, s * 24 + 4, -104, s * 46 + 4, -96 - 26 * b, s * 40 + 10, -72 - 74 * b + 3 * sin(t * 4 + s)), rond(g, c, s * 40 + 10, -76 - 74 * b + 3 * sin(t * 4 + s), 11, 8, 3, s * 0.5);
  // The face: two eyes on stalks, whiskers, and a very human mouth.
  for (const s of [-1, 1]) { const X = 8 + s * 13, Y = -184 + 2 * sin(t * 2.4 + s); tube(g, c, 5, 6 + s * 7, -152, X, -166, X, Y), rond(g, "#fffdf6", X, Y, 12, 12.5, 3), tache(g, ENCRE, X + 3 + 2 * sin(t * 0.9), Y + 1, 3.6), fil(g, "#ff6a5a", 3, 16 + s * 6, -148, 50 + s * 9, -168 + s * 13, 78 + 6 * sin(t * 2 + s), -132 + s * 22); }
  o.triste ? fil(g, ENCRE, 3.6, 2, -122, 13, -130, 25, -121) : cou_(g, () => { g.moveTo(0, -132), g.quadraticCurveTo(14, -110, 29, -134), g.quadraticCurveTo(14, -128, 0, -132); }, "#7a1a34", 3), !o.triste && ((g.fillStyle = "#fffdf6"), g.fillRect(8, -130, 12, 5));
  if (o.habit === "casquette") cou_(g, () => { g.moveTo(-18, -192), g.quadraticCurveTo(8, -222, 34, -192), g.closePath(); }, "#3a8fd0"), fil(g, ENCRE, 9, 30, -192, 56, -188), fil(g, "#2f6ea8", 4, 30, -192, 56, -188);
  if (o.habit === "toque") cou_(g, () => { g.moveTo(-14, -192), g.lineTo(-20, -222), g.quadraticCurveTo(-26, -248, 0, -240), g.quadraticCurveTo(10, -258, 24, -240), g.quadraticCurveTo(48, -244, 36, -222), g.lineTo(30, -192), g.closePath(); }, "#fffdf6");
  if (o.habit === "couronne") poly(g, "#ffcf3f", -14, -194, -20, -226, -4, -210, 8, -232, 20, -210, 38, -226, 30, -194);
  g.restore();
}
// --- Who knocks -----------------------------------------------------------------------------------------
const POULAIN: Pantin = { peau: "#f0c0a0", poil: "#d8562a", coupe: "chignon", habit: "#3f9a8a", bas: "#2f6e64", col: "#ffe9a8", l: 42, h: 44, m: 0.6, nez: 15, grand: false, gros: 1.35, acc: "foulard", robe: true, sourcil: 1.1, vieux: 0.8, plus: "tablier" }, VENDEUR: Pantin = { peau: "#f6caa8", poil: "#3a2a24", coupe: "gomina", habit: "#e0b04a", bas: "#6a4a2a", col: "#fffdf6", l: 34, h: 50, m: 0.7, nez: 14, grand: true, barbe: "moustache", sourcil: 1.1, plus: "noeud" }, GENERAL: Pantin = { peau: "#e0a080", poil: "#c9c9c4", coupe: "ras", habit: "#5a7a4a", bas: "#46603a", col: "#ffcf3f", l: 44, h: 46, m: 1, nez: 14, grand: true, gros: 1.3, barbe: "moustache", sourcil: 1.8, vieux: 0.8, plus: "bijoux" }, SCOUT: Pantin = { peau: "#fbd7ba", poil: "#c98a3a", coupe: "raie", habit: "#c9a86a", bas: "#4a6a9a", col: "#e2394a", l: 40, h: 40, m: 0.4, nez: 7, grand: false, acc: "foulard", sourcil: 0.8 }, LIVREUR: Pantin = { peau: "#b98a68", poil: "#1b1622", coupe: "epis", habit: "#e2394a", bas: "#2b2440", col: "#fffdf6", l: 35, h: 45, m: 0.5, nez: 10, grand: true, sourcil: 1 }, GERARD: Pantin = { peau: "#f3bfa6", poil: "#8a6a4a", coupe: "couronne", habit: "#8fb0d0", bas: "#6a5a4a", col: "#fffdf6", l: 44, h: 44, m: 0.8, nez: 17, grand: false, gros: 1.4, barbe: "ombre", sourcil: 1.3, vieux: 0.4 };
export type Passant = "vendeur" | "gerard" | "faux" | "scouts" | "pizza" | "voleurs" | "apotre" | "robe" | "camion" | "helico" | "syndic" | "file" | "poulain";
/** Standing on the ground line, about two hundred and twenty high. */
export function passant(g: G, q: Passant, x: number, y: number, t: number, o: Pose = {}) {
  const k = 0.74, m = o.marche, v = o.vers ?? 1;
  switch (q) {
    case "vendeur": pantin(g, VENDEUR, x, y, k, t, { ...o, humeur: 1, bras: "tient", main: (h) => { fil(h, ENCRE, 13, 0, 0, 26, 76), fil(h, "#c9d2e2", 7, 0, 0, 26, 76), carre(h, "#e2394a", 8, 74, 66, 26, 11); } }); break;
    case "gerard": case "faux": pantin(g, GERARD, x, y, k, t, { ...o, humeur: 0.6 }); if (q === "faux") { const h = y - 236 * k; for (const s of [-1, 1]) fil(g, "#ff6a5a", 5, x + s * 12, h - 20, x + s * 30, h - 74, x + s * 62 + 8 * sin(t * 3 + s), h - 62), rond(g, "#ff8a7a", x + s * 62 + 8 * sin(t * 3 + s), h - 62, 6, 6, 2.4); } g.save(), g.translate(x, y - 236 * k - 8), g.scale(v, 1), cou_(g, () => { g.moveTo(-34, 2), g.quadraticCurveTo(0, -46, 34, 2), g.closePath(); }, "#5a8a4a"), fil(g, ENCRE, 10, 28, 1, 56, 5), g.restore(); break;
    case "scouts": for (const i of [0, 1, 2]) pantin(g, { ...SCOUT, poil: ["#c98a3a", "#3a2a24", "#e8641c"][i] }, x + (i - 1) * 104 * v, y, 0.6 + i * 0.04, t + i, { ...o, humeur: 0.8, bras: i === 1 ? "leve" : "repos" }); break;
    case "pizza": { pantin(g, LIVREUR, x, y, k, t, { ...o, humeur: 0.4 }); for (const s of [-1, 1]) for (const n of [0, 1]) { const X = x + s * (78 + n * 14), Y = y - 150 + n * 44 + 5 * sin(t * 3 + n + s); tube(g, "#e2394a", 10, x + s * 22, y - 130 + n * 20, X, Y + 16, X, Y), rond(g, "#b98a68", X, Y, 9, 9, 3), carre(g, "#f4efe6", X - 36, Y - 20, 72, 14, 2, 3), tache(g, "#e2394a", X, Y - 13, 6, 3); } break; }
    case "voleurs": for (const i of [0, 1, 2]) pantin(g, [{ ...GERARD, habit: "#7a8ab0", robe: true }, { ...POULAIN, habit: "#c06a8a", poil: "#5a4a3a", plus: undefined }, { ...VENDEUR, habit: "#8ab07a", robe: true, plus: undefined }][i], x + (i - 1) * 118, y, 0.7, t + i * 1.3, { ...o, humeur: 0.7, bras: i === 1 ? "leve" : "repos", main: i === 1 ? (h) => truc(h, "hache", 0, 30, 1.7) : undefined }); break;
    case "apotre": crevette(g, x, y, 1.02, t, { vers: v, marche: m, habit: "cravate", bras: 0.4 }), carre(g, "#2b2440", x + v * 40 - 16, y - 170, 36, 46, 4), fil(g, "#ffcf3f", 4, x + v * 40 + 2, y - 160, x + v * 40 + 2, y - 136), fil(g, "#ffcf3f", 4, x + v * 40 - 7, y - 152, x + v * 40 + 11, y - 152); break;
    case "robe": crevette(g, x, y, 1.1, t, { vers: v, marche: m, habit: "robe" }); break;
    case "syndic": pantin(g, { ...GENS.notaire, habit: "#6a5a8a" }, x, y, k, t, { ...o, humeur: -0.2, bras: "tient", main: (h) => { carre(h, "#fffdf6", -8, -38, 48, 62, 3); for (let i = 0; i < 5; i++) fil(h, "#8a86a0", 3, 0, -26 + i * 10, 30 - (i % 2) * 9, -26 + i * 10); } }); break;
    case "file": for (let i = 0; i < 5; i++) crevette(g, x - i * 74 * v, y, 0.46, t + i * 0.3, { vers: v, marche: m, habit: i === 0 ? "casquette" : undefined }), write(g, String(48 + i), x - i * 74 * v + 3, y - 34, { size: 22, color: ENCRE }); break;
    case "camion": camion(g, x, y, 1, t); break;
    case "helico": { const Y = y - 210 + 9 * sin(t * 2.2); g.save(), g.translate(x, Y), g.scale(v, 1), fil(g, ENCRE, 15, -70, 0, -190, -20), fil(g, "#5a7a4a", 8, -70, 0, -190, -20), rond(g, "#5a7a4a", -196, -24, 9, 24), cou_(g, () => { g.moveTo(-90, -8), g.quadraticCurveTo(-70, -62, 20, -58), g.quadraticCurveTo(96, -50, 96, 4), g.quadraticCurveTo(80, 40, 0, 38), g.quadraticCurveTo(-78, 34, -90, -8); }, "#6a8a56"), cou_(g, () => { g.moveTo(26, -46), g.quadraticCurveTo(84, -40, 86, 2), g.lineTo(26, 2), g.closePath(); }, "#cfeeff"), fil(g, ENCRE, 6, -60, 56, 70, 56), fil(g, ENCRE, 5, -30, 38, -36, 56), fil(g, ENCRE, 5, 40, 36, 46, 56), fil(g, ENCRE, 8, 0, -58, 0, -78); const w = 190 * abs(cos(t * 26)) + 16; (g.globalAlpha = 0.55), carre(g, "#dfe6f2", -w, -84, w * 2, 8, 4, 2), (g.globalAlpha = 1), g.restore(); break; }
    default: pantin(g, POULAIN, x, y, k, t, { ...o, humeur: 0.3, bras: "tient", main: (h) => { fil(h, ENCRE, 10, 0, 10, 10, -34), fil(h, "#dfe6f2", 5, 0, 10, 10, -34), rond(h, "#dfe6f2", 13, -46, 11, 15, 3, 0.2); } });
  }
}
export const personnage = (k: "general" | "poulain") => (k === "general" ? GENERAL : POULAIN);
/** The ice cream van: `n` pieces of it found so far. */
export function camion(g: G, x: number, y: number, k: number, t: number, n = 3, vers = 1) {
  g.save(), g.translate(x, y - 2 * abs(sin(t * 9)) * (n > 2 ? 1 : 0)), g.scale(k * vers, k); const m = n > 2;
  carre(g, "#fffdf6", -150, -176, 214, 146, 12, 4.5), carre(g, "#ff8fc0", -150, -70, 214, 40, 6, 4), cou_(g, () => { g.moveTo(64, -140), g.lineTo(112, -140), g.quadraticCurveTo(142, -96, 150, -84), g.lineTo(150, -30), g.lineTo(64, -30), g.closePath(); }, "#5cd0e8", 4.5), poly(g, "#cfeeff", 76, -128, 106, -128, 128, -88, 76, -88), carre(g, "#4a2f5e", -124, -150, 126, 62, 5); for (let i = 0; i < 7; i++) poly(g, i % 2 ? "#ff5d8f" : "#fffdf6", -132 + i * 20, -158, -112 + i * 20, -158, -112 + i * 20, -136, -122 + i * 20, -128, -132 + i * 20, -136);
  // The cone on the roof turns, when it works.
  g.save(), g.translate(-40, -176), g.rotate(m ? 0.1 * sin(t * 6) : 0.35), poly(g, "#e0a050", -20, -36, 20, -36, 0, 4), rond(g, "#ffb0d0", 0, -48, 26, 22), rond(g, "#fffdf6", 3, -72, 19, 17), rond(g, "#e2394a", 6, -92, 8, 8, 3), g.restore();
  for (const [X, ok] of [[-92, n > 0], [96, n > 1]] as const) ok ? (rond(g, "#2b2440", X, -26, 27), g.save(), g.translate(X, -26), g.rotate(m ? t * 9 : 0), rond(g, "#ffcf3f", 0, 0, 12, 12, 3), fil(g, ENCRE, 3, -10, 0, 10, 0), g.restore()) : (rond(g, "#4a2f5e", X, -26, 14), carre(g, "#8a5a3a", X - 26, -12, 52, 12, 2, 3));
  rond(g, "#ffe9a8", 148, -56, 8, 11, 3), g.restore();
}
// --- The section -------------------------------------------------------------------------------------------
export const SOL = 268, FOND = 822, HAUT = 344, G_ = 118, D_ = 1392, TROU = 236;
/** Where each one sits. */
export const SIEGE: Record<Id, number> = { a: 520, b: 672, mamie: 834, kevin: 968, marcel: 1096, chat: 398 };
// --- How it ends --------------------------------------------------------------------------------------------------
