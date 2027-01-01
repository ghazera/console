// What is drawn the same way on the bomb and in the paper: wanted faces, stickers, and a picture for each page.
import type { Bouton, Colle, Genre, Traits } from "./engin";
import { box, cos, disc, PI, sin, TAU, type G } from "./pinceau";
import { glyphe } from "./rebus";

const L = (g: G, ...p: number[]) => {
  g.beginPath(), g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
}, D = (g: G, x: number, y: number, r: number, ry = r) => (g.beginPath(), disc(g, x, y, r, ry), g.fill()), C = (g: G, x: number, y: number, r: number, ry = r) => (g.beginPath(), disc(g, x, y, r, ry), g.stroke());
/** An ugly mug, in ink. Hat, eyes, nose, mouth, detail. `r`: half the width of the head. */
export function trogne(g: G, [chapeau, yeux, nez, bouche, detail]: Traits, x: number, y: number, r: number, encre = "#2b1f1a", papier = "#fbf4e2") {
  g.save(), g.translate(x, y), g.scale(r / 50, r / 50), (g.lineCap = g.lineJoin = "round"), (g.lineWidth = 4.2), (g.strokeStyle = encre);
  // Shoulders, ears, head.
  g.fillStyle = encre, g.beginPath(), g.moveTo(-62, 92), g.quadraticCurveTo(-52, 60, -18, 56), g.lineTo(18, 56), g.quadraticCurveTo(52, 60, 62, 92), g.fill();
  g.fillStyle = papier;
  for (const k of [-1, 1]) g.beginPath(), disc(g, k * 46, 4, 9, 13), g.fill(), g.stroke();
  g.beginPath(), g.moveTo(-44, -14), g.bezierCurveTo(-46, -62, 46, -62, 44, -14), g.bezierCurveTo(44, 44, 26, 64, 0, 64), g.bezierCurveTo(-26, 64, -44, 44, -44, -14), g.fill(), g.stroke();
  g.fillStyle = encre;
  if (chapeau === 0) for (const k of [-24, -12, 0, 12, 24]) L(g, k, -48, k * 1.35, -64);
  if (chapeau === 1) g.beginPath(), g.moveTo(-48, -34), g.bezierCurveTo(-44, -76, 44, -76, 48, -34), g.closePath(), g.fill(), L(g, 0, -64, 5, -76);
  if (chapeau === 2) box(g, -30, -98, 60, 62, 5), g.fill(), box(g, -56, -42, 112, 10, 5), g.fill(), (g.fillStyle = papier), g.fillRect(-30, -56, 60, 8), (g.fillStyle = encre);
  if (chapeau === 3) g.beginPath(), g.moveTo(-46, -36), g.bezierCurveTo(-46, -74, 46, -74, 46, -36), g.fill(), box(g, 10, -44, 68, 10, 5), g.fill();
  if (chapeau === 4) for (const [a, b, q] of [[-38, -44, 15], [-18, -58, 18], [6, -62, 18], [28, -54, 17], [42, -36, 13]]) D(g, a, b, q);
  if (yeux === 0) for (const k of [-1, 1]) D(g, k * 18, -10, 5.4);
  if (yeux === 1) L(g, -31, -12, 31, -12), box(g, -36, -18, 31, 19, 6), g.fill(), box(g, 5, -18, 31, 19, 6), g.fill();
  if (yeux === 2) for (const k of [-1, 1]) C(g, k * 18, -10, 13), D(g, k * 18, -10, 4), k > 0 && L(g, -5, -10, 5, -10);
  if (yeux === 3) D(g, 18, -10, 5.4), L(g, -38, -34, 40, -14), g.beginPath(), disc(g, -18, -9, 14, 12), g.fill();
  if (yeux === 4) for (const k of [-1, 1]) L(g, k * 30, -24, k * 8, -15), g.beginPath(), g.arc(k * 18, -10, 7, 0, PI), g.fill();
  if (nez === 0) L(g, 0, -4, 7, 12, -2, 13);
  if (nez === 1) (g.fillStyle = papier), g.beginPath(), disc(g, 0, 9, 13, 11), g.fill(), g.stroke(), (g.fillStyle = encre);
  if (nez === 2) (g.fillStyle = papier), g.beginPath(), g.moveTo(-5, -4), g.quadraticCurveTo(34, 2, 33, 11), g.quadraticCurveTo(14, 18, -6, 14), g.fill(), g.stroke(), (g.fillStyle = encre);
  if (nez === 3) D(g, -4, 11, 2.6), D(g, 5, 11, 2.6);
  if (bouche === 0) L(g, -14, 34, 14, 34);
  if (bouche === 1) g.beginPath(), g.arc(0, 26, 18, 0.25, PI - 0.25), g.stroke();
  if (bouche === 2) for (const k of [-1, 1]) g.beginPath(), g.moveTo(0, 22), g.bezierCurveTo(k * 12, 14, k * 26, 34, k * 38, 18), g.bezierCurveTo(k * 36, 42, k * 8, 40, 0, 29), g.fill();
  if (bouche === 3) g.beginPath(), g.moveTo(-42, 14), g.bezierCurveTo(-30, 30, -20, 22, 0, 24), g.bezierCurveTo(20, 22, 30, 30, 42, 14), g.bezierCurveTo(44, 70, 20, 82, 0, 82), g.bezierCurveTo(-20, 82, -44, 70, -42, 14), g.fill(), (g.fillStyle = papier), g.beginPath(), disc(g, 0, 40, 11, 4.5), g.fill(), (g.fillStyle = encre);
  if (bouche === 4) box(g, -17, 27, 34, 14, 4), g.stroke(), L(g, -17, 34, 17, 34), L(g, -6, 27, -6, 41), L(g, 6, 27, 6, 41);
  if (detail === 1) (g.lineWidth = 3.4), L(g, 24, 2, 38, 24), L(g, 24, 13, 33, 7), L(g, 30, 21, 38, 15);
  if (detail === 2) (g.lineWidth = 3.6), C(g, -47, 23, 7);
  if (detail === 3) D(g, -27, 17, 5.2);
  g.restore();
}
/** What is stuck on the side. `s`: the whole width. */
export function colle(g: G, c: Colle, x: number, y: number, s: number) {
  g.save(), g.translate(x, y), g.scale(s / 100, s / 100), g.rotate(-0.08), (g.lineCap = g.lineJoin = "round");
  (g.fillStyle = "rgba(0,0,0,.28)"), D(g, 2, 5, 47), (g.fillStyle = "#fffaf0"), D(g, 0, 0, 47), (g.fillStyle = { banane: "#8fd9ff", canard: "#ff9ec4", cactus: "#ffd58a", fantôme: "#8b6bd9", chaussette: "#bfe8a6", crevette: "#9ad7d0" }[c]), D(g, 0, 0, 41);
  const plein = (col: string) => ((g.fillStyle = col), g.fill());
  if (c === "banane") g.beginPath(), g.moveTo(-26, -16), g.bezierCurveTo(-20, 26, 18, 30, 30, 6), g.bezierCurveTo(12, 12, -8, 6, -16, -20), g.closePath(), plein("#ffd23f"), (g.strokeStyle = "#7a5410"), (g.lineWidth = 5), L(g, -22, -18, -21, -26), L(g, 30, 6, 32, 3);
  if (c === "canard") g.beginPath(), disc(g, -4, 12, 25, 16), plein("#ffd23f"), g.beginPath(), disc(g, 12, -10, 14), plein("#ffd23f"), box(g, 22, -11, 16, 8, 4), plein("#ff7a1c"), (g.fillStyle = "#1e1624"), D(g, 15, -13, 2.8);
  if (c === "cactus") (g.strokeStyle = "#2f9a50"), (g.lineWidth = 17), L(g, 0, -20, 0, 14), (g.lineWidth = 9), L(g, 0, 4, -20, 4, -20, -10), L(g, 0, -4, 20, -4, 20, -16), g.beginPath(), g.moveTo(-17, 14), g.lineTo(17, 14), g.lineTo(12, 32), g.lineTo(-12, 32), plein("#d8623a");
  if (c === "fantôme") g.beginPath(), g.moveTo(-22, 28), g.bezierCurveTo(-24, -40, 24, -40, 22, 28), g.lineTo(11, 19), g.lineTo(0, 28), g.lineTo(-11, 19), g.closePath(), plein("#fff"), (g.fillStyle = "#1e1624"), D(g, -8, -6, 4, 6), D(g, 8, -6, 4, 6), D(g, 0, 9, 4, 5);
  if (c === "chaussette") g.beginPath(), g.moveTo(-8, -30), g.lineTo(14, -30), g.lineTo(14, 4), g.quadraticCurveTo(12, 28, -16, 28), g.quadraticCurveTo(-32, 26, -26, 12), g.quadraticCurveTo(-8, 8, -8, -4), g.closePath(), plein("#e5303d"), (g.fillStyle = "#fff"), g.fillRect(-8, -30, 22, 7), g.fillRect(-8, -14, 22, 5), g.fillRect(-8, -3, 22, 5);
  if (c === "crevette") (g.strokeStyle = "#ff7a5c"), (g.lineWidth = 15), g.beginPath(), g.arc(2, 2, 19, -2.4, 1.9), g.stroke(), (g.strokeStyle = "#ffb29c"), (g.lineWidth = 3), [-1.4, -0.6, 0.2, 1].forEach((a) => L(g, 2 + cos(a) * 12, 2 + sin(a) * 12, 2 + cos(a) * 26, 2 + sin(a) * 26)), (g.strokeStyle = "#ff7a5c"), L(g, -14, -14, -34, -8), L(g, -12, -16, -32, -20), (g.fillStyle = "#1e1624"), D(g, -8, -14, 3);
  g.restore();
}
export const NOMS: Record<Genre, string> = { fils: "Fils", signes: "Signes", bouton: "Bouton", radio: "Radio", mots: "Mots", chorale: "Chorale", marais: "Marais", memoire: "Mémoire", code: "Lettres", etoiles: "Étoiles", coffre: "Coffre", suspect: "Suspect", fioles: "Fioles" };
/** Notes for the four colours. */
export const NOTES: Record<Bouton, number> = { rouge: 330, bleu: 440, jaune: 554, vert: 660 };
/** The picture that goes with a page: one looks for it before one reads. */
export function vignette(g: G, k: Genre, s: number) {
  g.save(), g.scale(s / 100, s / 100), (g.lineWidth = 6), (g.lineCap = g.lineJoin = "round");
  const etoile = (x: number, y: number, r: number) => {
    g.beginPath();
    for (let i = 0; i < 10; i++) g.lineTo(x + cos(-PI / 2 + (i * PI) / 5) * (i % 2 ? r * 0.42 : r), y + sin(-PI / 2 + (i * PI) / 5) * (i % 2 ? r * 0.42 : r));
    g.fill();
  };
  if (k === "fils") for (let i = 0; i < 4; i++) g.beginPath(), g.moveTo(12, 22 + i * 19), i === 2 ? (g.lineTo(40, 62), g.moveTo(60, 66), g.lineTo(88, 60)) : g.bezierCurveTo(36, 32 + i * 19, 64, 32 + i * 19, 88, 22 + i * 19), g.stroke();
  if (k === "signes") glyphe(g, 12, 32, 34, 21, String(g.strokeStyle)), glyphe(g, 5, 70, 68, 21, String(g.strokeStyle));
  if (k === "bouton") C(g, 50, 62, 37, 22), D(g, 50, 46, 27, 16);
  if (k === "radio") box(g, 13, 38, 74, 44, 8), g.stroke(), D(g, 35, 60, 12), L(g, 62, 38, 80, 12), L(g, 58, 54, 76, 54), L(g, 58, 67, 76, 67);
  if (k === "mots") for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) (x + y * 2) % 4 === 1 ? g.fillRect(17 + x * 22, 17 + y * 22, 22, 22) : g.strokeRect(17 + x * 22, 17 + y * 22, 22, 22);
  if (k === "chorale") D(g, 26, 72, 13, 10), D(g, 70, 62, 13, 10), L(g, 37, 72, 37, 24, 81, 14, 81, 62), L(g, 37, 38, 81, 28);
  if (k === "marais") L(g, 14, 86, 14, 14, 86, 14, 86, 86, 34, 86), L(g, 34, 86, 34, 34, 66, 34), L(g, 66, 52, 66, 66, 52, 66), D(g, 50, 50, 5);
  if (k === "memoire") C(g, 50, 44, 32, 30), g.beginPath(), g.moveTo(37, 34), g.quadraticCurveTo(40, 24, 50, 24), g.quadraticCurveTo(66, 26, 60, 40), g.quadraticCurveTo(50, 46, 50, 54), g.stroke(), D(g, 50, 65, 3.6), D(g, 24, 82, 7), D(g, 12, 93, 4);
  if (k === "code") for (let i = 0; i < 3; i++) box(g, 10 + i * 28, 28, 24, 44, 5), g.stroke(), g.beginPath(), g.moveTo(16 + i * 28, 20), g.lineTo(22 + i * 28, 11), g.lineTo(28 + i * 28, 20), g.fill(), g.beginPath(), g.moveTo(16 + i * 28, 80), g.lineTo(22 + i * 28, 89), g.lineTo(28 + i * 28, 80), g.fill(), L(g, 17 + i * 28, 50, 27 + i * 28, 50);
  if (k === "etoiles") (g.lineWidth = 3.5), L(g, 18, 30, 46, 18, 60, 48, 84, 58, 66, 84), etoile(18, 30, 12), etoile(46, 18, 9), etoile(60, 48, 12), etoile(84, 58, 9), etoile(66, 84, 12);
  if (k === "coffre") box(g, 10, 12, 80, 72, 8), g.stroke(), C(g, 50, 48, 21), L(g, 50, 48, 62, 34), L(g, 22, 90, 32, 90), L(g, 68, 90, 78, 90);
  if (k === "suspect") trogne(g, [2, 1, 0, 2, 0], 50, 58, 27, String(g.strokeStyle), "rgba(255,255,255,.35)");
  if (k === "fioles") g.beginPath(), g.moveTo(38, 12), g.lineTo(38, 40), g.lineTo(16, 82), g.quadraticCurveTo(14, 90, 24, 90), g.lineTo(76, 90), g.quadraticCurveTo(86, 90, 84, 82), g.lineTo(62, 40), g.lineTo(62, 12), g.stroke(), L(g, 32, 12, 68, 12), g.beginPath(), g.moveTo(29, 64), g.lineTo(71, 64), g.lineTo(80, 85), g.lineTo(20, 85), g.fill();
  g.restore();
}
/** The labyrinth, seen from above. `murs`: only what one may know. */
export function plan(g: G, x: number, y: number, s: number, reperes: readonly number[], murs: readonly number[] | null, encre: string, vert: string) {
  const c = s / 5;
  g.save(), g.translate(x, y), (g.fillStyle = encre), (g.globalAlpha = 0.45);
  for (let i = 0; i < 25; i++) D(g, (i % 5) * c + c / 2, ((i / 5) | 0) * c + c / 2, c * 0.07);
  (g.globalAlpha = 1), (g.strokeStyle = vert), (g.lineWidth = c * 0.13);
  for (const r of reperes) g.beginPath(), g.arc((r % 5) * c + c / 2, ((r / 5) | 0) * c + c / 2, c * 0.31, 0.3, TAU - 0.3), g.stroke();
  (g.strokeStyle = encre), (g.lineCap = "round"), (g.lineWidth = Math.max(1, c * 0.035)), g.strokeRect(0, 0, s, s), (g.lineWidth = c * 0.13), g.beginPath();
  murs?.forEach((m, i) => {
    const a = (i % 5) * c, b = ((i / 5) | 0) * c;
    if (m & 1) g.moveTo(a, b), g.lineTo(a + c, b);
    if (m & 2) g.moveTo(a + c, b), g.lineTo(a + c, b + c);
    if (m & 4) g.moveTo(a, b + c), g.lineTo(a + c, b + c);
    if (m & 8) g.moveTo(a, b), g.lineTo(a, b + c);
  });
  g.stroke(), g.restore();
}
