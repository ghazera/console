// The cellar, cut in two: the pink desert on top, with whoever knocks; and below, two people, some tins, and the ones that were saved.
import { ALLURE, CHEMIN, PORTIONS, type Abri, type Hote, type Id, type Marche, type Outil, type Rencontre } from "./abri";
import { chute, Corps, corps, course, derape, enlair, glissade, plonge, repos, type Os } from "./abri-corps";
import type { Bipede } from "./abri-gens";
import { hote, marcel, reveille, truc, type Allure } from "./abri-objets";
import { cou_, ENCRE, fil, GENS, pantin, plein, teinte, tube, type Pantin, type Pose } from "./pantins";
import { abs, back, box, clamp, cos, disc, floor, lerp, max, min, PI, random, sin, smooth, TAU, write, type G } from "./pinceau";
import type { Tete } from "./textes";
import { toileDe } from "./traits";

const carre = (g: G, c: string | CanvasGradient, x: number, y: number, w: number, h: number, r = 4, l = 3.4) => (box(g, x, y, w, h, r), plein(g, c, l)), rond = (g: G, c: string, x: number, y: number, a: number, b = a, l = 3.4, q = 0) => (disc(g, x, y, a, b, q), plein(g, c, l)), plat = (g: G, c: string | CanvasGradient, x: number, y: number, w: number, h: number) => ((g.fillStyle = c), g.fillRect(x, y, w, h)), tache = (g: G, c: string, x: number, y: number, a: number, b = a, q = 0) => ((g.fillStyle = c), disc(g, x, y, a, b, q), g.fill());
const poly = (g: G, c: string, ...p: number[]) => cou_(g, () => { for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath(); }, c), h1 = (n: number) => { const x = sin(n * 127.1 + 3.7) * 43758.5; return x - floor(x); };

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
    case "gerard": case "faux": pantin(g, GERARD, x, y, k, t, { ...o, humeur: 0.6 }); if (q === "faux") { const h = y - 236 * k; for (const s of [-1, 1]) fil(g, "#ff6a5a", 5, x + s * 12, h - 20, x + s * 30, h - 74, x + s * 62 + 8 * sin(t * 3 + s), h - 62), rond(g, "#ff8a7a", x + s * 62 + 8 * sin(t * 3 + s), h - 62, 6, 6, 2.4); } g.save(), g.translate(x, y - 236 * k - 30), g.scale(v, 1), cou_(g, () => { g.moveTo(-34, 2), g.quadraticCurveTo(0, -46, 34, 2), g.closePath(); }, "#5a8a4a"), fil(g, ENCRE, 10, 28, 1, 56, 5), g.restore(); break;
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
const CLOUS: Record<Outil, [number, number]> = { radio: [1196, 500], lampe: [392, 470], poele: [470, 470], masque: [548, 470], trousse: [626, 470], carte: [704, 470], hache: [782, 470], cartes: [860, 470], manuel: [938, 470], cadenas: [1016, 470], insecticide: [470, 566], harmonica: [860, 556] };
let fond_: HTMLCanvasElement | null = null;
export const oublieCave = () => (fond_ = null);
const fond = () => (fond_ ??= toileDe(1600, 900, (g) => {
  // Earth, bones, a pipe, somebody's old bicycle.
  plat(g, "#5a3226", 0, SOL, 1600, 640), plat(g, "#8a3a6a", 0, SOL, 1600, 20), plat(g, ENCRE, 0, SOL - 2, 1600, 5), (g.globalAlpha = 0.5); for (let i = 0; i < 90; i++) tache(g, i % 3 ? "#472519" : "#74452f", (i * 211) % 1600, SOL + 34 + ((i * 89) % 590), 7 + (i % 5) * 4, 5 + (i % 4) * 3); g.globalAlpha = 1;
  for (const [x, y, q] of [[44, 520, 0.4], [70, 748, -0.6]] as const) g.save(), g.translate(x, y), g.rotate(q), fil(g, ENCRE, 15, -26, 0, 26, 0), fil(g, "#fff1d6", 9, -26, 0, 26, 0); for (const _ of [0]) void _; g.restore(), g.restore();
  // The room: concrete, painted by somebody who had half a tin of each.
  carre(g, "#3a2a4a", G_ - 18, HAUT - 18, D_ - G_ + 36, FOND - HAUT + 36, 22, 6); const q = g.createLinearGradient(0, HAUT, 0, FOND); q.addColorStop(0, "#6f8f86"), q.addColorStop(0.6, "#8fb09a"), q.addColorStop(1, "#7a9a8a"), carre(g, q, G_, HAUT, D_ - G_, FOND - HAUT, 8, 4); plat(g, "#c9a25a", G_ + 2, 640, D_ - G_ - 4, FOND - 642), plat(g, ENCRE, G_, 638, D_ - G_, 4); (g.globalAlpha = 0.2); for (let i = 0; i < 26; i++) i % 2 && plat(g, "#7a4a20", G_ + i * 49, 642, 24, FOND - 642); for (let i = 0; i < 40; i++) fil(g, "#2f4a44", 3, G_ + 30 + ((i * 157) % 1210), HAUT + 24 + ((i * 53) % 260), G_ + 56 + ((i * 157) % 1210), HAUT + 28 + ((i * 53) % 260)); g.globalAlpha = 1;
  plat(g, "#6a4a3a", G_ + 2, FOND - 14, D_ - G_ - 4, 14), plat(g, ENCRE, G_, FOND - 17, D_ - G_, 4);
  // The way up.
  plat(g, "#3a2a4a", TROU - 56, SOL, 112, HAUT - SOL + 6), plat(g, ENCRE, TROU - 60, SOL, 5, HAUT - SOL), plat(g, ENCRE, TROU + 56, SOL, 5, HAUT - SOL); for (const s of [-1, 1]) fil(g, ENCRE, 13, TROU + s * 30, SOL + 8, TROU + s * 30, FOND - 14), fil(g, "#b8743a", 7, TROU + s * 30, SOL + 8, TROU + s * 30, FOND - 14); for (let i = 0; i < 12; i++) fil(g, ENCRE, 12, TROU - 28, SOL + 40 + i * 43, TROU + 28, SOL + 40 + i * 43), fil(g, "#d9a05a", 6, TROU - 28, SOL + 40 + i * 43, TROU + 28, SOL + 40 + i * 43);
  // A plank with nails; a mattress; a carpet that has seen the war.
  carre(g, "#8a5a3a", 356, 416, 700, 17, 3), tache(g, "rgba(150,40,80,.55)", 660, FOND - 6, 330, 9), carre(g, "#e6d9f0", 436, FOND - 62, 330, 40, 17), carre(g, "#8fa8d8", 436, FOND - 38, 330, 24, 9), fil(g, "#b8a6cc", 4, 520, FOND - 58, 520, FOND - 40), fil(g, "#b8a6cc", 4, 660, FOND - 58, 660, FOND - 40);
  // Shelves for what is left.
  carre(g, "#6a4430", 1150, 560, 232, FOND - 576, 6, 4); for (let r = 0; r < 4; r++) carre(g, "#3a2430", 1160, 570 + r * 60, 212, 52, 3, 3); carre(g, "#8a5a3a", 1150, 546, 232, 15, 3);
  // Next door.
  carre(g, "#4a2f3a", 1440, HAUT + 40, 220, FOND - HAUT - 40, 14, 5), carre(g, "#d9b0a0", 1452, HAUT + 52, 220, FOND - HAUT - 66, 6, 4); for (let i = 0; i < 5; i++) for (let r = 0; r < 3; r++) i > 1 && rond(g, "#5a2a4a", 1470 + i * 28, HAUT + 90 + r * 34, 12, 12, 3);
}));
/** The big one, far away: only its shape, in four steps. */
let geante_: HTMLCanvasElement | null = null;
const geante = () => (geante_ ??= toileDe(4 * 340, 360, (g) => { for (let i = 0; i < 4; i++) crevette(g, 170 + i * 340, 345, 1.5, i / 2, { marche: 1 }); (g.globalCompositeOperation = "source-in"), plat(g, "#c04f93", 0, 0, 1360, 360); }));
const lueur = (g: G, c: string, a: number, ...p: number[]) => { g.save(), (g.globalAlpha *= a), (g.fillStyle = c), g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath(), g.fill(), g.restore(); };
/** Outside, at any width: the same pink day for ever. */
export function dehors(g: G, cam: number, y: number, t: number, w = 1600) {
  const q = g.createLinearGradient(0, 0, 0, y); q.addColorStop(0, "#7a2f86"), q.addColorStop(0.55, "#e8609f"), q.addColorStop(1, "#ffc09a"), plat(g, q, 0, 0, w, y + 4), tache(g, "rgba(255,240,190,.9)", w * 0.7, y * 0.52, y * 0.17), tache(g, "rgba(255,240,190,.25)", w * 0.7, y * 0.52, y * 0.26);
  const z = y / 268, rep = (p: number, pas: number, f: (x: number, i: number) => void) => { const s = cam * p, i0 = floor((s - pas) / pas); for (let i = i0; i * pas - s < w + pas; i++) f(i * pas - s, i); };
  (g.globalAlpha = 0.55), rep(0.04, 300, (x, i) => { (g.fillStyle = "#ff9fd0"), g.beginPath(), g.ellipse(x + 40 * sin(i), y * (0.16 + 0.14 * h1(i)), 120 * z, 22 * z, 0, 0, TAU), g.fill(); }), (g.globalAlpha = 1);
  // Far away, what is left of town; and something that walks through it.
  rep(0.1, 210, (x, i) => { const H = (56 + 70 * h1(i * 3)) * z, W = (74 + 40 * h1(i)) * z; (g.fillStyle = "#b8458a"), g.beginPath(), g.moveTo(x, y), g.lineTo(x, y - H), g.lineTo(x + W * 0.3, y - H * 0.8), g.lineTo(x + W * 0.5, y - H * 1.06), g.lineTo(x + W * 0.72, y - H * 0.7), g.lineTo(x + W, y - H * 0.86), g.lineTo(x + W, y), g.fill(), (g.fillStyle = "#ff9ac0"); for (let n = 0; n < 5; n++) h1(i * 7 + n) > 0.4 && g.fillRect(x + W * (0.16 + 0.34 * (n % 2)), y - H * (0.62 - 0.18 * floor(n / 2)), 10 * z, 12 * z); });
  { const x = ((t * 9 - cam * 0.12 + 700) % (w + 500) + w + 500) % (w + 500) - 250, H = 270 * z, n = floor(t * 1.6) % 4; g.drawImage(geante(), n * 340, 0, 340, 360, x - H * 0.47, y - H + 8 * z, H * 0.944, H); }
  rep(0.4, 390, (x, i) => { const n = ((i % 4) + 4) % 4; (g.fillStyle = "#7a2a6a"); if (n === 0) fil(g, "#7a2a6a", 9 * z, x, y, x + 14 * z, y - 150 * z), fil(g, "#7a2a6a", 6 * z, x - 24 * z, y - 118 * z, x + 50 * z, y - 132 * z); else if (n === 1) box(g, x, y - 46 * z, 118 * z, 34 * z, 12 * z), g.fill(), box(g, x + 26 * z, y - 72 * z, 62 * z, 34 * z, 9 * z), g.fill(), disc(g, x + 26 * z, y - 10 * z, 13 * z), g.fill(), disc(g, x + 94 * z, y - 10 * z, 13 * z), g.fill(); else if (n === 2) { for (let k = 0; k < 4; k++) disc(g, x + k * 17 * z, y - 8 * z, (22 - k * 2) * z, 30 * z), g.fill(); } else fil(g, "#7a2a6a", 8 * z, x, y, x, y - 78 * z), g.fillRect(x - 40 * z, y - 104 * z, 84 * z, 38 * z); });
}
export interface VueC {
  ids: [Tete, Tete]; t: number; a: Abri; /** 0..1: the lid. */ lid?: number; visite?: { q: Passant; x: number; marche: boolean; vers?: number } | null;
  /** Who is talking; and who has just been given something. */
  parle?: Id | null; bouche?: Partial<Record<Id, { de: number; quoi: "eau" | "vivres" }>>; /** Where everybody is. */ eux: Map<Id, Bipede>; dt: number; dort?: boolean; leve?: [boolean, boolean]; /** When something banged. */ sursaut?: number; pousse?: number; nuit?: number; tremble?: number; fuite?: boolean; poulain?: boolean; coin?: boolean; telephone?: boolean; bar?: boolean; crevettes?: { x: number; y: number }[];
}
const cadre = (g: G, x: number, y: number, dessine: () => void) => { carre(g, "#ffcf3f", x - 40, y - 50, 80, 94, 5, 4), carre(g, "#4a2f7a", x - 31, y - 41, 62, 76, 2, 3), g.save(), box(g, x - 30, y - 40, 60, 74, 2), g.clip(), dessine(), g.restore(), fil(g, ENCRE, 15, x + 44, y - 60, x - 44, y + 54 - 100); };
let loin: HTMLCanvasElement | null = null, loinDe = -1;
/** The sky, and what is left of the house. */
function lointain(g: G, t: number) { dehors(g, 260, SOL, t), poly(g, "#d9b0b8", 520, SOL + 2, 520, 150, 566, 172, 590, 120, 640, 158, 690, 96, 742, 170, 790, 140, 812, SOL + 2), poly(g, "#8a2f5a", 560, SOL, 560, 196, 618, 196, 618, SOL), poly(g, "#ff9ac0", 668, 232, 668, 184, 726, 184, 726, 232); }
/** What hangs on the walls: painted again when there is less of it. */
let murs_: HTMLCanvasElement | null = null, mursCle = "";
function accroche(g: G, a: Abri, t: number) {
  // Days, in fives.
  for (let i = 0; i < a.jour; i++) { const X = 1080 + (i % 5) * 11 + floor(i / 5) * 72 - (floor(i / 15) * 216), Y = 396 + floor(i / 15) * 40; i % 5 === 4 ? fil(g, "#fff1d6", 4, X - 50, Y + 22, X - 4, Y - 2) : fil(g, "#fff1d6", 4, X, Y - 4, X + 2, Y + 24); }
  for (const k of a.outils) { const [x, y] = CLOUS[k], bas = k === "radio"; bas || (fil(g, ENCRE, 3, x, y - 46, x, y - 34)); g.save(), a.casses.includes(k) && (g.globalAlpha = 0.45); k === "radio" ? truc(g, k, 1226, 546, 1.1, 0, t) : truc(g, k, x, y + 22 + 0 * sin(t), 0.92, 0.04 * sin(t * 1.3 + x), t); g.restore(), a.casses.includes(k) && (fil(g, "#e2394a", 7, x - 20, y - 26, x + 20, y + 14), fil(g, "#e2394a", 7, x + 20, y - 26, x - 20, y + 14)); }
  // What is left: one can count it from the sofa.
  const reste = (n: number, k: "eau" | "conserve", r0: number) => { const b = Math.ceil(n / PORTIONS); for (let i = 0; i < min(16, b); i++) { const X = 1178 + (i % 8) * 25.5, Y = 621 + (r0 + floor(i / 8)) * 60; g.save(), i === b - 1 && n % PORTIONS && (g.globalAlpha = 0.45 + 0.2 * (n % PORTIONS)), truc(g, k, X, Y, k === "eau" ? 0.66 : 0.72), g.restore(); } }; reste(a.vivres, "conserve", 0), reste(a.eau, "eau", 2);
}
/** The whole of it. */
export function cave(g: G, v: VueC) {
  // Outside goes by at its own pace: twelve pictures a second are enough for clouds.
  const { t, a } = v; if (!loin || t - loinDe > 0.084 || t < loinDe) (loin ??= toileDe(1600, SOL + 6, () => 0)), (loinDe = t), lointain(loin.getContext("2d")!, t); g.drawImage(loin, 0, 0);
  if (v.visite) passant(g, v.visite.q, v.visite.x, SOL + 4, t, { marche: v.visite.marche ? 1.6 : 0, vers: v.visite.vers ?? (v.visite.x > TROU ? -1 : 1), parle: v.parle ? 0 : 0.6 });
  g.drawImage(fond(), 0, 0);
  // The lid.
  g.save(), g.translate(TROU + 60, SOL + 2), g.rotate(1.9 * (v.lid ?? 0) + (v.tremble ? 0.05 * sin(t * 40) * v.tremble : 0)), carre(g, "#8f94aa", -124, -14, 128, 16, 5, 4), carre(g, "#5a5f78", -76, -24, 28, 11, 4, 3), g.restore(); if ((v.lid ?? 0) > 0.05) lueur(g, "#ff9fd0", 0.35 * v.lid!, TROU - 54, SOL + 10, TROU + 54, SOL + 10, TROU + 116, FOND - 18, TROU - 114, FOND - 18);
  { const cle = [a.jour, a.outils, a.casses, a.eau, a.vivres].join("|"); if (cle !== mursCle || !murs_) (mursCle = cle), (murs_ ??= toileDe(1600, 900, () => 0)), murs_.getContext("2d")!.clearRect(0, 0, 1600, 900), accroche(murs_.getContext("2d")!, a, t); g.drawImage(murs_, 0, 0); }
  if (v.fuite) for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i * 0.27) % 1; tache(g, "#ff7fc4", 900 + (i % 2) * 34, HAUT + 6 + u * u * (FOND - HAUT - 30), 6, 11); } if (v.fuite) tache(g, "#ff7fc4", 916, HAUT + 4, 60, 9), tache(g, "#ff7fc4", 916, FOND - 14, 74, 8);
  if (v.telephone) { carre(g, "#8a5a3a", 1046, FOND - 88, 74, 74, 4), g.save(), g.translate(1083, FOND - 90), g.rotate(0.12 * sin(t * 44) * (sin(t * 3) > 0 ? 1 : 0)), carre(g, "#e2394a", -30, -34, 60, 34, 9), rond(g, "#fffdf6", 0, -15, 11), fil(g, ENCRE, 19, -34, -42, 0, -56, 34, -42), fil(g, "#e2394a", 12, -34, -42, 0, -56, 34, -42), g.restore(); }
  // Those who are there, or what is left of them.
  for (const p of [...a.gens.slice(2), ...a.gens.slice(0, 2)]) {
    const e = v.eux.get(p.id); if (!e) continue; const x = SIEGE[p.id], i = (p.id === "a" ? 0 : p.id === "b" ? 1 : -1) as number, mal = p.mal > 0, bas = p.soif >= 3 || p.faim >= 5, chez = e.la && !(e.ou === "assis" && (p.fin || p.dehors)), m = v.bouche?.[p.id], mange = m && m.de + 1.5 > t ? m.quoi : null;
    if (!chez) {
      if (p.dehors) { g.save(), g.setLineDash([9, 9]), (g.strokeStyle = "rgba(255,241,214,.8)"), (g.lineWidth = 4), disc(g, x, FOND - 96, 38, 66), g.stroke(), g.restore(); continue; }
      if (p.fin === "crevette" || p.fin === "parti" || !p.fin) continue;
      cadre(g, x, 720, () => (i >= 0 ? reveille(g, v.ids[i as 0], i, x, 850, 0.62, 0) : p.id === "marcel" ? marcel(g, x - 8, 800, 0.62, 0) : hote(g, p.id as Hote, x, p.id === "chat" ? 744 : 850, p.id === "chat" ? 0.7 : 0.5, 0))); tube(g, "#fffdf6", 9, x, FOND - 16, x, FOND - 40), (g.fillStyle = "#ffcf3f"), disc(g, x, FOND - 52, 5, 9 + 2 * sin(t * 11)), g.fill(); continue;
    }
    if (p.id === "marcel") carre(g, "#8a5a3a", x - 34, FOND - 58, 68, 48, 5), v.bar && (carre(g, "#c25a5a", x - 96, FOND - 86, 58, 76, 6), write(g, "BAR", x - 67, FOND - 50, { size: 25 }));
    g.save(), p.id === "marcel" && e.ou === "assis" && g.translate(0, -46); e.dessine(g, { t, dt: v.dt, tete: i >= 0 ? v.ids[i as 0] : undefined, mal, bas, blues: p.blues, dort: !!v.dort && e.ou === "assis", mange, parle: v.parle === p.id, regarde: !!v.visite, leve: !!v.leve?.[i], sursaut: v.sursaut ? clamp(1 - (t - v.sursaut - 0.05 * (x / 200)) * 2.6) * (t > v.sursaut + 0.05 * (x / 200) ? 1 : 0) : 0, pousse: i >= 0 ? v.pousse : undefined, vers: p.id === "chat" && v.coin ? -1 : undefined }), g.restore();
    // What is wrong shows above the head, and nothing when all is well.
    const l: ("eau" | "conserve" | "trousse" | "blues")[] = []; p.soif >= 3 && l.push("eau"), p.faim >= 4 && l.push("conserve"), mal && l.push("trousse"), p.blues >= 3 && l.push("blues"); if (l.length && !mange && !v.dort && e.ou === "assis") { const h = p.id === "chat" ? 92 : p.id === "kevin" ? 268 : p.id === "marcel" ? 270 : p.id === "mamie" ? 246 : 252, W = 20 + l.length * 40; g.save(), g.translate(x, FOND - 12 - h + 3 * sin(t * 3 + x)), carre(g, "#fffdf6", -W / 2, -46, W, 48, 15, 3.4), poly(g, "#fffdf6", -8, 0, 8, 0, 0, 13), plat(g, "#fffdf6", -9, -5, 18, 6); l.forEach((k, n) => { const X = (n - (l.length - 1) / 2) * 40; k === "blues" ? (tache(g, "#6a7ab0", X - 7, -26, 10, 8), tache(g, "#6a7ab0", X + 6, -28, 12, 10), fil(g, "#5cb0ff", 3, X - 5, -14, X - 8, -6), fil(g, "#5cb0ff", 3, X + 6, -14, X + 3, -6)) : truc(g, k, X, -6, 0.58); }); g.restore(); }
  }
  for (const c of v.crevettes ?? []) crevette(g, c.x, c.y, 0.4, t + c.x, { marche: 2, vers: 1 });
  // Next door, there is a life too.
  if (v.poulain ?? a.poulain > 0) g.save(), box(g, 1454, HAUT + 54, 146, FOND - HAUT - 70, 5), g.clip(), pantin(g, POULAIN, 1540, FOND - 14, 0.72, t, { vers: -1, humeur: 0.6, bras: "tient", main: (h) => { fil(h, ENCRE, 10, 0, 10, 10, -34), fil(h, "#dfe6f2", 5, 0, 10, 10, -34); } }), g.restore();
  // One bulb. It swings when somebody walks upstairs.
  const b = 0.05 * sin(t * 1.3) + (v.visite?.marche ? 0.09 * sin(t * 5) : 0), n = v.nuit ?? 0; g.save(), g.translate(748, HAUT), g.rotate(b), fil(g, ENCRE, 5, 0, 0, 0, 40); if (n < 0.95) lueur(g, "#fff3a8", 0.17 * (1 - n), -14, 44, 14, 44, 420, 460, -420, 460); rond(g, n > 0.6 ? "#7a7a8a" : "#fff3a8", 0, 50, 13, 15, 3), carre(g, "#3a3f55", -9, 28, 18, 12, 3, 3), g.restore();
  if (n > 0) (g.globalCompositeOperation = "multiply"), plat(g, `rgba(44,34,110,${0.82 * n})`, 0, 0, 1600, 900), (g.globalCompositeOperation = "source-over");
}
// --- The walk ---------------------------------------------------------------------------------------------------
export function rencontre(g: G, k: Rencontre["k"], x: number, y: number, z: number, t: number, outil: Outil = "trousse") {
  g.save(), g.translate(x, y), g.scale(z, z);
  if (k === "crevette") crevette(g, 0, 0, 0.62, t, { vers: -1, marche: 1.4, habit: "casquette" });
  else if (k === "flaque") { cou_(g, () => { for (let i = 0; i <= 10; i++) { const a = (i / 10) * TAU, r = 1 + 0.12 * sin(i * 2.6 + t * 2); i ? g.lineTo(cos(a) * 66 * r, sin(a) * 15 * r - 2) : g.moveTo(66 * r, -2); } g.closePath(); }, "#ff4fb0"), tache(g, "#ffc0e4", -20, -6, 15, 4); for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; rond(g, "#ff8fd0", -30 + i * 30, -6 - u * 34, 9 * (1 - u) + 3, undefined, 2.6); } }
  else if (k === "caddie") { poly(g, "#c9d2e2", -46, -86, 46, -76, 34, -34, -36, -34); for (let i = 1; i < 5; i++) fil(g, ENCRE, 2.6, -46 + i * 18, -84 + i * 2, -36 + i * 14, -36); fil(g, ENCRE, 9, -46, -86, -66, -96), fil(g, "#e2394a", 5, -46, -86, -66, -96), fil(g, ENCRE, 6, -36, -34, -30, -14, 34, -14), rond(g, "#2b2440", -26, -8, 9), rond(g, "#2b2440", 28, -8, 9), truc(g, "conserve", 0, -74, 0.8, 0.3); }
  else if (k === "mouette") { const w = 26 * sin(t * 12); g.translate(0, -152 + 5 * sin(t * 3)); for (const s of [-1, 1]) cou_(g, () => { g.moveTo(s * 8, -4), g.quadraticCurveTo(s * 44, -34 - w, s * 82, -8 - w * 1.3), g.quadraticCurveTo(s * 44, -2 - w * 0.4, s * 10, 12); }, "#fffdf6"); rond(g, "#fffdf6", 0, 6, 27, 20), poly(g, "#ff8a3f", -24, 4, -52, 10, -22, 16); for (const [X, Y] of [[-14, -4], [-2, -9], [9, -3]] as const) rond(g, "#e6ff7a", X, Y, 6.6, 6.6, 2.6), tache(g, ENCRE, X - 1, Y, 2.3); }
  else if (k === "branche") { fil(g, ENCRE, 13, 26, -330, 10, -190, 0, -118), fil(g, "#5a4a6a", 6, 26, -330, 10, -190, 0, -118), rond(g, "#ffcf3f", 0, -118, 11, 11, 3); for (let i = 0; i < 4; i++) { const q = i * 1.6 + floor(t * 14) * 1.3; fil(g, "#fff6a0", 5, cos(q) * 14, -118 + sin(q) * 14, cos(q + 0.5) * 30, -118 + sin(q + 0.5) * 30, cos(q) * 44, -118 + sin(q) * 44); } }
  else if (k === "glace") tache(g, "rgba(255,255,220,.6)", 0, -34, 46 + 4 * sin(t * 6)), rond(g, "#2b2440", 0, -32, 30), rond(g, "#ffcf3f", 0, -32, 13), write(g, "★", 0, -30, { size: 20, color: ENCRE });
  else tache(g, "rgba(255,255,220,.6)", 0, -28, 42 + 4 * sin(t * 6)), truc(g, k === "outil" ? outil : k, 0, 0, 1.15, 0.08 * sin(t * 4));
  g.restore();
}
export interface VueD { id: Tete; i: number; t: number; dt: number; /** Seconds out here. */ u: number; m: Marche; l: Rencontre[]; masque: boolean; /** How far one sees. */ vue: number; outil: Outil; crie?: { mot: string; de: number } | null }
export const COUREUR = 400, TERRE = 742;
interface Trace { c: Corps; grains: { x: number; y: number; vx: number; vy: number; de: number; r: number; c: string }[]; pris: Map<Rencontre, number>; fini: number; mal: number; air: boolean }
const traces = new WeakMap<Marche, Trace>();
/** The feet that have come down out there. */
export const pasDehors = { n: 0 };
export function sortie(g: G, v: VueD) {
  const { m, t, dt } = v, cam = m.d, T: Trace = traces.get(m) ?? { c: new Corps(), grains: [], pris: new Map(), fini: 0, mal: 0, air: false }; traces.set(m, T); dehors(g, cam, TERRE, t);
  const poudre = (x: number, y: number, n: number, dx: number, r = 9, c = "#ffc0e4") => { for (let k = 0; k < n && T.grains.length < 60; k++) T.grains.push({ x: x + 20 * (random() - 0.5) + cam, y, vx: dx * (0.4 + 0.6 * random()) + 60 * (random() - 0.5), vy: -30 - 90 * random(), de: t, r: r * (0.6 + 0.6 * random()), c }); };
  plat(g, "#a83a7a", 0, TERRE, 1600, 160), plat(g, "#c9508f", 0, TERRE, 1600, 26), plat(g, ENCRE, 0, TERRE - 2, 1600, 5); for (let i = floor(cam / 130); i * 130 - cam < 1700; i++) { const x = i * 130 - cam; tache(g, "#7a2560", x, TERRE + 60 + 50 * h1(i), 26, 9), h1(i * 5) > 0.55 && (fil(g, ENCRE, 7, x + 40, TERRE + 8, x + 34 + 5 * sin(t + i), TERRE - 26), fil(g, "#5fd0a0", 3, x + 40, TERRE + 8, x + 34 + 5 * sin(t + i), TERRE - 26)); }
  // The way home, at both ends.
  for (const x of [COUREUR - cam, COUREUR + ALLURE * CHEMIN - cam]) if (x > -200 && x < 1800) carre(g, "#8f94aa", x - 66, TERRE - 14, 132, 16, 5), g.save(), g.translate(x + 62, TERRE - 8), g.rotate(1.9), carre(g, "#8f94aa", -124, -13, 124, 14, 4), g.restore();
  for (const r of v.l) {
    const x = r.x - cam + COUREUR, bon = r.k === "eau" || r.k === "conserve" || r.k === "outil" || r.k === "glace", y = TERRE + 4 - (bon && r.h ? 138 : 0); if (x < -400 || x > 1750) continue;
    if (!r.pris) { rencontre(g, r.k, x, y, 1.12, t, v.outil); continue; }
    // What was hit flies; what was taken goes to the bag, which is not far.
    if (!T.pris.has(r)) T.pris.set(r, t); const e = t - T.pris.get(r)!;
    if (bon) { if (e < 0.4) { const k = smooth(e / 0.4); g.save(), (g.globalAlpha = 1 - 0.4 * k), rencontre(g, r.k, lerp(x + ALLURE * e, 60, k), lerp(y, 856, k) - 90 * sin(PI * k), lerp(1.12, 0.7, k), t, v.outil), g.restore(); } }
    else if (r.k === "flaque" || r.k === "branche") rencontre(g, r.k, x, y, r.k === "flaque" ? 1.12 + 0.3 * max(0, 1 - e * 3) : 1.12, t);
    else if (e < 1.2) g.save(), g.translate(x + 760 * e, y - 60 - 620 * e + 1100 * e * e), g.rotate(e * 11), rencontre(g, r.k, 0, r.k === "mouette" ? 150 : 60, 1.12, t), g.restore();
  }
  // Out of the hole, along the road, over things, under others, and back in the hole.
  const vif = m.d > 0 && !m.fini, allure = m.touche > 0.6 ? 0.45 : 1; T.fini = m.fini ? T.fini + dt : 0; let etat = "debout", o: Os = repos(t, v.i), z = m.y, y = TERRE + 8, coupe = false;
  if (T.c.avance(dt, vif && m.y <= 0 && m.baisse <= 0 ? (ALLURE * allure) / 1.02 : 0, 1, 0, 1.1) && vif) poudre(COUREUR - 14, TERRE + 6, 3, -160), pasDehors.n++;
  if (T.air && m.y <= 0) (T.c.ecr.v = -4.6), poudre(COUREUR, TERRE + 6, 8, -120, 11), pasDehors.n++; T.air = m.y > 0; if (m.touche > T.mal + 0.3) (T.c.ecr.v = 3), poudre(COUREUR + 30, TERRE - 90, 9, 220, 9, "#fff6b0"); T.mal = m.touche;
  if (m.fini && m.coeurs > 0) { (etat = "plonge"), (o = plonge(clamp(T.fini / 0.5))), (z = 240 * T.fini - 760 * T.fini * T.fini), (coupe = true); if (T.fini > 0.62) z = -900; }
  else if (m.fini) { const [a, b] = chute(min(0.72, T.fini), t); (etat = "chute"), (o = a), (z = b); }
  else if (!vif) { const k = smooth(v.u / 0.5); if (k < 1) (etat = "sort"), (o = enlair(1 - k, t)), (z = lerp(-240, 0, k) + 70 * sin(PI * k)), (coupe = true); }
  else if (m.touche > 0.75) (etat = "mal"), (o = { ...derape(t), r: -0.3 + 0.2 * sin(t * 30) }), (z += 20 * abs(sin((m.touche - 0.75) * 9)));
  else if (m.y > 0) (etat = "air"), (o = enlair(m.vy / 760, t)); else if (m.baisse > 0) (etat = "glisse"), (o = glissade(t)), random() < dt * 40 && poudre(COUREUR + 40, TERRE + 6, 1, 60, 10);
  else (etat = "court"), (o = course(T.c.ph, 1.1));
  o = T.c.pose(etat, o, dt); if (vif && allure === 1 && m.y <= 0) { g.globalAlpha = 0.4; for (let n = 0; n < 3; n++) fil(g, "#fffdf6", 5, COUREUR - 78 - n * 12, y - 40 - n * 56, COUREUR - 130 - 34 * abs(sin(t * 15 + n * 2)), y - 40 - n * 56); g.globalAlpha = 1; }
  if (m.touche <= 0 || m.fini || floor(t * 14) % 3) { g.save(); if (coupe) g.beginPath(), g.rect(0, 0, 1600, TERRE - 4), g.clip(); corps(g, v.id, v.i, COUREUR, y, 1.02, t, o, { masque: v.masque, joie: m.touche > 0 || (m.fini && !m.coeurs) ? -1 : m.y > 0 ? 0.8 : 0.2, sale: 3 - m.coeurs, z, ombre: !coupe, sueur: vif ? 0.6 : 0 }), g.restore(); }
  T.grains = T.grains.filter((p) => t - p.de < 0.5); for (const p of T.grains) { const e = t - p.de; tache(g, p.c, p.x + p.vx * e - cam, p.y + p.vy * e + 160 * e * e, p.r * (1 - e * 1.5)); }
  // The cloud: one sees one's feet, and not much else.
  const x = COUREUR + v.vue, q = g.createLinearGradient(x - 130, 0, x + 230, 0); q.addColorStop(0, "rgba(255,150,205,0)"), q.addColorStop(0.55, "rgba(255,150,205,.9)"), q.addColorStop(1, "#ff96cd"), plat(g, q, x - 130, 0, 360, 900), plat(g, "#ff96cd", x + 229, 0, 1600 - x - 229 + 2, 900);
  for (let i = 0; i < 9; i++) { const y = 60 + i * 100; tache(g, i % 2 ? "rgba(255,190,225,.5)" : "rgba(240,110,180,.35)", x + 130 + 46 * sin(t * 0.8 + i * 2), y, 110 + 30 * sin(i * 3), 66); }
  for (let i = 0; i < 3; i++) { const X = 60 + i * 62, ok = i < m.coeurs; cou_(g, () => { g.moveTo(X, 74), g.bezierCurveTo(X - 40, 46, X - 22, 16, X, 36), g.bezierCurveTo(X + 22, 16, X + 40, 46, X, 74); }, ok ? "#ff3f5f" : "rgba(60,20,60,.5)"); }
  // How far, and what is in the bag.
  carre(g, "rgba(43,18,48,.55)", 270, 40, 520, 18, 9, 3), carre(g, "#ffcf3f", 270, 40, 520 * clamp(m.d / (ALLURE * CHEMIN)), 18, 9, 3); m.sac.forEach((k, i) => truc(g, k === "outil" ? v.outil : k === "glace" ? "conserve" : k === "eau" ? "eau" : "conserve", 60 + i * 44, 856, 0.86));
  if (v.crie) { const u = t - v.crie.de; u < 0.7 && write(g, v.crie.mot, COUREUR + 60, TERRE - 260 - u * 60, { size: 70 * back(min(1, u * 5)), color: "#fff6b0", shade: ENCRE }); }
}
// --- How it ends --------------------------------------------------------------------------------------------------
export function fin(g: G, a: Abri, ids: [Tete, Tete], t: number, u: number) {
  const s = a.issue, sol = 720, vifs = a.gens.filter((p) => !p.fin), eux = (x0: number, pas: number, o: Allure, y = sol) => vifs.forEach((p, n) => { const x = x0 + n * pas; p.id === "a" || p.id === "b" ? reveille(g, ids[p.id === "a" ? 0 : 1], p.id === "a" ? 0 : 1, x, y, 1, t + n, o) : hote(g, p.id, x, y, p.id === "chat" ? 0.8 : 0.8, t + n, { vers: o.vers, marche: o.marche }); });
  if (s === "soleil") {
    const q = g.createLinearGradient(0, 0, 0, sol); q.addColorStop(0, "#5cc9ff"), q.addColorStop(1, "#fff1c8"), plat(g, q, 0, 0, 1600, 900); for (let i = 0; i < 14; i++) g.save(), g.translate(800, 470), g.rotate(t * 0.1 + (i * TAU) / 14), (g.globalAlpha = 0.24), (g.fillStyle = "#fff6b0"), g.beginPath(), g.moveTo(0, 0), g.lineTo(1200, -110), g.lineTo(1200, 110), g.fill(), g.restore(); rond(g, "#ffe36b", 800, lerp(760, 380, smooth(u / 3)), 130, 130, 6); plat(g, "#6ac04a", 0, sol, 1600, 180), plat(g, ENCRE, 0, sol - 3, 1600, 6);
    // Everybody is back to normal. The neighbours, a little less.
    for (const [x, h, d] of [[180, "robe", 4], [340, "casquette", 4.6], [1300, "toque", 5.2], [1460, "cravate", 5.8]] as const) crevette(g, x, sol + 10 + 260 * (1 - smooth((u - d) / 0.7)), 1.15, t + x, { habit: h, bras: 0.5 + 0.4 * sin(t * 3 + x), vers: x < 800 ? 1 : -1 }); poly(g, "#8f94aa", 730, sol + 6, 870, sol + 6, 856, sol + 20, 744, sol + 20), eux(800 - (vifs.length - 1) * 66, 132, { bras: u > 6 ? "haut" : "repos", joie: 1 });
  } else if (s === "armee") {
    dehors(g, 0, sol, t), plat(g, "#a83a7a", 0, sol, 1600, 180), plat(g, ENCRE, 0, sol - 3, 1600, 6); const m = smooth((u - 5.2) / 3.4) * 640, X = lerp(-420, 860, smooth(u / 2.6)); passant(g, "helico", X, sol - 150 - m, t); if (u > 2.4) fil(g, ENCRE, 7, X, sol - 330 - m, X - 4 + 14 * sin(t * 2), sol - 40 - m * 1.02), pantin(g, GENERAL, 1230, sol + 6, 0.98, t, { vers: -1, humeur: 0.8, bras: "leve", parle: u < 6 ? 1 : 0 });
    if (u < 5.2) eux(lerp(120, 380, smooth(u / 3)), 118, { vers: 1, marche: u < 3 ? 2.2 : 0, joie: 1, bras: "haut" }); else vifs.forEach((p, n) => { const y = sol - m - 10 + n * 74 - vifs.length * 60; p.id === "a" || p.id === "b" ? reveille(g, ids[p.id === "a" ? 0 : 1], p.id === "a" ? 0 : 1, X - 4 + (n % 2 ? 26 : -26), y + 130, 0.72, t + n, { bras: "haut", joie: 1 }) : hote(g, p.id, X + (n % 2 ? 26 : -26), y + 130, 0.56, t); });
  } else if (s === "glaces") {
    dehors(g, u * 420, sol, t), plat(g, "#a83a7a", 0, sol, 1600, 180), plat(g, ENCRE, 0, sol - 3, 1600, 6); for (let i = 0; i < 12; i++) { const x = ((i * 160 - u * 700) % 1920 + 1920) % 1920 - 160; plat(g, "#ffd0e8", x, sol + 80, 90, 12); } const X = lerp(-300, 860, smooth(u / 2.2)), y = sol + 40;
    vifs.forEach((p, n) => { const x = X - 170 + n * 84, Y = y - 372 + 5 * abs(sin(t * 9 + n)); p.id === "a" || p.id === "b" ? reveille(g, ids[p.id === "a" ? 0 : 1], p.id === "a" ? 0 : 1, x, Y + 76, 0.8, t + n, { bras: "haut", joie: 1 }) : hote(g, p.id, x, Y + 70, p.id === "chat" ? 0.8 : 0.6, t); }), camion(g, X, y, 1.8, t); for (let i = 0; i < 4; i++) crevette(g, X - 520 - i * 120, y - 6, 0.86, t + i * 0.4, { marche: 2.6, bras: 1, habit: (["casquette", "robe", "toque", "cravate"] as const)[i] });
    for (let i = 0; i < 6; i++) { const q = (t * 0.5 + i / 6) % 1; write(g, i % 2 ? "♪" : "♫", X - 60 - q * 300, y - 380 - q * 160 + 24 * sin(q * 9), { size: 46, color: "#fff6b0", shade: ENCRE }); }
  } else if (s === "poulain") {
    plat(g, "#7a4a3a", 0, 0, 1600, 900); for (let i = 0; i < 60; i++) tache(g, i % 2 ? "#5f3628" : "#8f5a44", (i * 211) % 1600, (i * 97) % 900, 20, 12); carre(g, "#c98a7a", 60, 90, 1480, 690, 30, 8), plat(g, "#8a4a4a", 66, 640, 1468, 134); for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) rond(g, (i + r) % 3 ? "#6a2a4a" : "#3f6a4a", 150 + i * 118, 170 + r * 66, 25), rond(g, "#e0b070", 150 + i * 118, 170 + r * 66, 9, 9, 3); carre(g, "#8a5a3a", 420, 600, 760, 26, 8, 5), plat(g, ENCRE, 480, 626, 14, 130), plat(g, ENCRE, 1100, 626, 14, 130); for (let i = 0; i < 7; i++) i % 2 ? truc(g, "conserve", 480 + i * 104, 600, 1.1) : (fil(g, ENCRE, 4, 480 + i * 104, 600, 480 + i * 104, 568), cou_(g, () => { g.moveTo(462 + i * 104, 536), g.lineTo(498 + i * 104, 536), g.quadraticCurveTo(496 + i * 104, 570, 480 + i * 104, 572), g.quadraticCurveTo(464 + i * 104, 570, 462 + i * 104, 536); }, "#c2203a")); pantin(g, POULAIN, 1300, 770, 1.5, t, { vers: -1, humeur: 1, bras: "leve", parle: 1 }), eux(300, 150, { joie: 1, bras: sin(t * 2) > 0 ? "haut" : "repos" }, 772);
  } else if (s === "crevettes") {
    dehors(g, u * 40, sol, t), plat(g, "#a83a7a", 0, sol, 1600, 180), plat(g, ENCRE, 0, sol - 3, 1600, 6); const k = smooth(u / 2.4); [0, 1].forEach((i) => { const x = 660 + i * 290; if (u < 2.2 && floor(t * (4 + u * 6)) % 2) reveille(g, ids[i], i, x, sol + 6, 1.4, t, { mal: true, joie: -0.4, vers: i ? -1 : 1 }); else crevette(g, x, sol + 6, 1.5 * (0.9 + 0.1 * k), t + i, { vers: i ? -1 : 1, habit: "robe", bras: u > 3 ? 0.8 : 0.1 }); }); if (u > 4) for (let i = 0; i < 5; i++) { const q = ((u - 4) * 0.4 + i / 5) % 1; write(g, "♥", 805 + 60 * sin(q * 7 + i), 420 - q * 260, { size: 60 * (1 - q * 0.5), color: "#ff3f5f", shade: ENCRE }); }
  } else {
    plat(g, "#241336", 0, 0, 1600, 900); for (const [i, id] of ids.entries()) { const x = 560 + i * 480; carre(g, "#ffcf3f", x - 170, 170, 340, 420, 10, 7), carre(g, "#4a2f7a", x - 140, 200, 280, 360, 4, 5), g.save(), box(g, x - 138, 202, 276, 356, 4), g.clip(), reveille(g, id, i, x, 760, 1.9, 0.4, { joie: 0.6 }), g.restore(), fil(g, ENCRE, 40, x - 172, 500, x - 60, 590); for (const s of [-1, 1]) tube(g, "#fffdf6", 24, x + s * 210, 700, x + s * 210, 620), (g.fillStyle = "#ffcf3f"), disc(g, x + s * 210, 590, 11, 21 + 4 * sin(t * 9 + s + i)), g.fill(); } marcel(g, 800, 860, 2.4, t, { content: 0.2 }); void max(0, 0);
  }
}
