// The doors of the evening: what each place is called, and its poster. The same on the wall and in the hand.
import { crevette } from "./abri-cave";
import { cire, soleil } from "./recre-gens";
import { teteSourire } from "./bobine-gens";
import { quelquun } from "./ombre";
import { box, cos, disc, floor, max, PI, sin, TAU, type G } from "./pinceau";
import { TEINTES, tete } from "./tetes";
import type { Lieu } from "./vues";

export const PLACES: { id: Lieu; nom: string; dit: string; /** One of the long ones: behind the same door. */ grande?: true }[] = [
  { id: "soiree", nom: "La soirée", dit: "Des épreuves à deux, face à Marcel ou face à face." },
  { id: "bande", nom: "En bande", dit: "De trois à douze. Chacun son téléphone." },
  { id: "salle", nom: "L’arrière-salle", dit: "Trois chaises, des cartes, des dés, un tromblon." },
  { id: "horreurs", nom: "La salle des horreurs", dit: "Quinze portes. Derrière chacune, quelqu’un." },
  { id: "manoir", nom: "L’enquête", dit: "Un manoir, six invités, un mort. Marcel raconte.", grande: true },
  { id: "train", nom: "Western Heist", dit: "Un train, un marshal, vos cartes. De deux à douze.", grande: true },
  { id: "taule", nom: "Se faire la belle", dit: "Une prison, un plan, quatre jours. De deux à douze.", grande: true },
  { id: "donjon", nom: "Les Oubliettes", dit: "Un château, des dés, un gardien. Seul, ou jusqu’à douze.", grande: true },
  { id: "abri", nom: "La dernière minute", dit: "Une minute pour tout sauver. Des jours pour le regretter." },
  { id: "chezvous", nom: "Chez vous", dit: "Votre salon en 3D. Et du monde dedans." },
  { id: "recre", nom: "La Récré", dit: "Cent cirés jaunes, des jeux d’enfants. Ça finit mal." },
  { id: "carte", nom: "À la carte", dit: "Vous choisissez les jeux, un par un." },
];
/** What one sees first: the long ones share a door. */
export const AVENTURES = { id: "aventures" as const, nom: "Les grandes aventures", dit: "Un manoir, un train, une prison, un château." };
export const DEVANT: { id: Lieu | "aventures"; nom: string; dit: string }[] = PLACES.flatMap((p): { id: Lieu | "aventures"; nom: string; dit: string }[] => (p.id === "manoir" ? [AVENTURES] : p.grande ? [] : [p]));
/** Days in the cellar, for each length of evening. */
export const JOURS_M: Record<number, number> = { 5: 8, 10: 12, 16: 16, 24: 20 };
/** Games of the big break, for each length of evening. */
export const JEUX_M: Record<number, number> = { 5: 3, 10: 5, 16: 6, 24: 7 };
export const place = (l: Lieu) => PLACES.find((p) => p.id === l) ?? PLACES[0];

type Dessin = (g: G, t: number, L: number) => void;
let plan: HTMLImageElement | null = null;
/** Fetched the first time the poster is hung. */
let voie: HTMLImageElement | null = null;
let taule: HTMLImageElement | null = null; const cour = () => { if (!taule) (taule = new Image()), (taule.src = new URL("./taule/images/affiche.webp", import.meta.url).href); return taule.complete && taule.naturalWidth ? taule : null; };
const convoi = () => { if (!voie) (voie = new Image()), (voie.src = new URL("./heist/images/affiche.webp", import.meta.url).href); return voie.complete && voie.naturalWidth ? voie : null; };
const manoir = () => { if (!plan) (plan = new Image()), (plan.src = new URL("./images/affiche-manoir.webp", import.meta.url).href); return plan.complete && plan.naturalWidth ? plan : null; };
const poly = (g: G, c: string | CanvasGradient, ...p: number[]) => {
  g.fillStyle = c, g.beginPath();
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.fill();
}, rond = (g: G, c: string | CanvasGradient, x: number, y: number, a: number, b = a, r = 0) => ((g.fillStyle = c), disc(g, x, y, a, b, r), g.fill()), pave = (g: G, c: string | CanvasGradient, x: number, y: number, w: number, h: number, r = 0) => ((g.fillStyle = c), box(g, x, y, w, h, r), g.fill());
const haut = (g: G, l: [number, string][], a = -100, b = 100) => {
  const q = g.createLinearGradient(0, a, 0, b);
  l.forEach(([k, c]) => q.addColorStop(k, c));
  return q;
}, lueur = (g: G, x: number, y: number, r: number, c: string, z: string) => {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, c), q.addColorStop(1, z);
  return q;
}, trait = (g: G, c: string, w: number, ...p: number[]) => {
  (g.strokeStyle = c), (g.lineWidth = w), (g.lineCap = g.lineJoin = "round"), g.beginPath();
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
};
/** Him, from far away, in the light: a neck, a beak, one leg. */
export function flamant(g: G, x: number, y: number, k: number, t: number) {
  g.save(), g.translate(x, y + 2 * sin(t * 3)), g.scale(k, k);
  trait(g, "#c2305f", 4, 2, 30, 4, 66), trait(g, "#c2305f", 4, -6, 30, -14, 46, 0, 48);
  rond(g, "#ff6f96", -2, 14, 30, 20, -0.15), rond(g, "#ff93b1", -10, 12, 20, 12, -0.3);
  (g.strokeStyle = "#ff6f96"), (g.lineWidth = 11), (g.lineCap = "round"), g.beginPath(), g.moveTo(20, 8), g.bezierCurveTo(46, -2, 6, -26, 24, -44), g.stroke();
  rond(g, "#ff6f96", 26, -48, 13, 11), rond(g, "#ffe3c4", 38, -44, 9, 6, 0.4), rond(g, "#2b1230", 44, -39, 5, 5), rond(g, "#fff", 28, -51, 4), rond(g, "#2b1230", 29, -50, 2);
  // The bow tie, and what he holds.
  poly(g, "#2b1230", 12, -20, 24, -14, 12, -8), poly(g, "#2b1230", 36, -22, 24, -14, 36, -6);
  trait(g, "#ff6f96", 6, 8, 8, 40, 2 + 3 * sin(t * 4)), trait(g, "#ffe9a8", 2.5, 46, 14, 46, 2), poly(g, "#ffe9a8", 36, -14, 56, -14, 46, 3), poly(g, "#ffc531", 39, -9, 53, -9, 46, 2);
  g.restore();
}
/** Four of the doors of the house of horrors have a poster of their own. */
export type Affiche = Lieu | "aventures" | "pension" | "vice" | "bobine" | "cave" | "maison";
const SCENES: Record<Affiche, Dessin> = {
  horreurs: (g, t, L) => {
    pave(g, haut(g, [[0, "#1a0508"], [0.5, "#6a0f1c"], [1, "#16060a"]]), -L, -100, 2 * L, 200);
    for (let i = -6; i < 7; i++) poly(g, "rgba(255,90,60,.07)", i * 20 - 6, -100, i * 64 - 26, 100, i * 64 + 26, 100, i * 20 + 6, -100);
    // Doors on both sides, and at the end the one that opens by itself.
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = [L + 6, 92, 56][i], b = [98, 60, 36][i], h = [86, 58, 38][i], k = [58, 40, 27][i]; poly(g, ["#3d0d15", "#2c0a10", "#1f070b"][i], s * a, -h - 6, s * b, -k - 4, s * b, k + 12, s * a, h + 24), poly(g, "#120406", s * (a - 7), -h + 8, s * (b + 5), -k + 5, s * (b + 5), k + 9, s * (a - 7), h + 14); const x = s * (a + b) * 0.5, o = Math.abs(sin(t * 0.7 + i * 2 + s)); if (o > 0.12) rond(g, "#ffe9c9", x, -8, 9 - i * 2, (6 - i * 1.4) * o), rond(g, "#d3202e", x + 2.4 * sin(t + i), -8, 3 - i * 0.5); }
    const u = 0.5 + 0.5 * sin(t * 0.6), w = 7 + 15 * u; pave(g, "#0a0203", -26, -34, 52, 82), rond(g, lueur(g, 0, 8, 70, `rgba(255,60,40,${0.3 + 0.4 * u})`, "rgba(255,40,30,0)"), 0, 8, 70), pave(g, "#ff5a3c", -24, -32, w * 2, 78), pave(g, "#2a080d", -24 + w * 2, -32, 48 - w * 2, 78);
    quelquun(g, -24 + w, 46, 62 * (0.6 + 0.4 * u), "#070102", "rgba(255,230,200,.95)");
    for (let i = 0; i < 11; i++) { const x = -L + (i + 0.5) * ((2 * L) / 11), h = 10 + 26 * Math.abs(sin(i * 3.1)) + 3 * sin(t + i); pave(g, "#a50f22", x - 13, -108, 27, 20, 6), pave(g, "#a50f22", x - 5, -98, 10, h, 5); }
  },
  pension: (g, t, L) => {
    // Drawn as that console would have: big squares, few colours, and a corridor that is too long.
    const P = 5, sq = (c: string, x: number, y: number, w: number, h: number) => { (g.fillStyle = c), g.fillRect(Math.round(x / P) * P, Math.round(y / P) * P, Math.max(P, Math.round(w / P) * P), Math.max(P, Math.round(h / P) * P)); }, u = (t * 0.5) % 1; sq("#050304", -L, -100, 2 * L, 200);
    for (let i = 0; i < 9; i++) { const z = 9 - i - u, k = 1 / Math.max(0.42, z * 0.52), w = 74 * k, h = 62 * k, c = Math.min(1, 0.12 + 0.75 * k), rg = (a: number, b: number, d: number) => `rgb(${Math.round(a * c)},${Math.round(b * c)},${Math.round(d * c)})`; if (z < 0.6) continue; sq(rg(96, 58, 40), -w, -h, 2 * w, 2 * h), sq(rg(150, 30, 34), -w * 0.42, h * 0.62, w * 0.84, h * 0.4), sq(rg(62, 40, 30), -w, h * 0.3, 2 * w, 6 * k); for (const s of [-1, 1]) sq(rg(58, 28, 18), s * w * 0.8 - w * 0.13, -h * 0.5, w * 0.26, h * 1.42), sq(rg(255, 190, 90), s * w * 0.55 - 4 * k, -h * 0.4, 8 * k, 10 * k); sq("#050304", -w * 0.62, -h * 0.72, w * 1.24, h * 1.5); }
    const f = Math.floor(t * 3) % 7 === 0 ? 3 : 0, r = 0.5 + 0.5 * sin(t * 0.8); sq("#9b1f1c", -14, -22, 28, 14), sq("#d9bfa4", -11, -10, 22, 18), sq("#0a0405", -7, -6 + f, 5, 7), sq("#0a0405", 3, -6 + f, 5, 7), sq("#0a0405", -8, 2, 16, 4 + 5 * r), sq("#7c1a19", -18, 8, 36, 40), sq("#d7a83c", -2, 12, 4, 28), sq("#1b0c0c", -14, 46, 11, 16), sq("#1b0c0c", 4, 46, 11, 16);
    (g.fillStyle = "rgba(0,0,0,.3)"); for (let y = -100; y < 100; y += 5) g.fillRect(-L, y, 2 * L, 2); sq("#c79a3c", -L + 14, -90, 46, 26), sq("#2a1705", -L + 22, -84, 12, 14), sq("#2a1705", -L + 40, -84, 12, 14), sq("#c79a3c", -L + 25, -80, 6, 6), sq("#c79a3c", -L + 43, -80, 6, 6);
  },
  vice: (g, t, L) => {
    const e = sin(t * 0.41) > 0.985 ? 1 : 0; pave(g, haut(g, e ? [[0, "#8fa3bd"], [1, "#dfe8f0"]] : [[0, "#060a12"], [0.7, "#1a2838"], [1, "#0a0e14"]]), -L, -100, 2 * L, 200), rond(g, "rgba(208,218,230,.75)", -L * 0.62, -66, 13);
    // One window is lit. She was not in the advertisement.
    poly(g, "#05070b", -86, 62, -86, -26, -100, -26, -60, -78, 66, -78, 104, -26, 88, -26, 88, 62), pave(g, "#05070b", 36, -98, 16, 34); poly(g, "#090d13", -L, 58, L, 54, L, 100, -L, 100); const k = sin(t * 9) > -0.93 ? 1 : 0.35; for (const [x, y] of [[-66, -12], [36, -12], [-14, -60]]) pave(g, "#101822", x, y, 32, 36);
    (g.globalAlpha = k), rond(g, lueur(g, 52, 6, 74, "rgba(255,176,84,.55)", "rgba(255,160,70,0)"), 52, 6, 74), pave(g, "#ffb648", 34, -16, 36, 42), (g.globalAlpha = 1); g.save(), g.beginPath(), g.rect(34, -16, 36, 42), g.clip(), quelquun(g, 52 + 3 * sin(t * 0.5), 30, 44, "#0a0503", "rgba(255,240,210,.95)"), g.restore(), pave(g, "#05070b", 51, -16, 2.4, 42), pave(g, "#05070b", 34, 3, 36, 2.4), pave(g, "#020304", -22, 16, 28, 46), rond(g, "#8a6a30", 1, 40, 1.8);
    g.save(), g.translate(-L * 0.56, 74), g.rotate(0.06 * sin(t * 1.4) - 0.05), pave(g, "#05070b", -2, -58, 4, 60), pave(g, "#d8d0bb", -29, -62, 58, 30, 2), pave(g, "#c8364f", -29, -62, 58, 11, 2); for (let i = 0; i < 3; i++) pave(g, "#4b3f30", -21, -46 + i * 4.6, 42 - i * 9, 2.2); g.restore();
    (g.strokeStyle = "rgba(190,208,226,.32)"), (g.lineWidth = 1.2), g.beginPath(); for (let i = 0; i < 60; i++) { const x = ((i * 47.3) % (2 * L)) - L, y = ((t * 260 + i * 61) % 220) - 110; g.moveTo(x, y), g.lineTo(x - 2, y + 13); } g.stroke();
  },
  bobine: (g, t, L) => {
    pave(g, haut(g, [[0, "#1a1717"], [0.55, "#8a8276"], [1, "#2a2725"]]), -L, -100, 2 * L, 200), rond(g, lueur(g, 0, 0, 120, "rgba(255,250,235,.75)", "rgba(255,250,235,0)"), 0, 0, 120);
    g.save(), g.translate(0, 26), g.scale(1.02, 1.02), teteSourire(g, 0, 0, 1, floor(t * 12) / 12, { mal: 0.5 + 0.4 * sin(t * 0.7) }), g.restore();
    // Film, above and below, that never stops.
    for (const s of [-1, 1]) { pave(g, "#0c0a0b", -L, s < 0 ? -100 : 78, 2 * L, 22); for (let i = -9; i < 10; i++) pave(g, "#f3eee1", i * 22 - 7 + ((t * 30 * s) % 22), s < 0 ? -95 : 83, 13, 12, 3); }
  },
  soiree: (g, t, L) => {
    pave(g, haut(g, [[0, "#7a1f6a"], [0.7, "#c22d72"], [1, "#ff7a5c"]]), -L, -100, 2 * L, 200);
    for (let i = -3; i < 4; i++) (g.globalAlpha = 0.13 + 0.05 * sin(t * 2 + i)), poly(g, "#fff1b8", i * 26, -112, i * 62 - 26 + 8 * sin(t + i), 100, i * 62 + 26 + 8 * sin(t + i), 100);
    g.globalAlpha = 1;
    rond(g, "#3d0f3a", 0, 104, 190, 44), rond(g, "#ffc94d", 0, 84, 96, 20), rond(g, "#ffe39a", 0, 80, 88, 16);
    flamant(g, -6, 14, 0.98, t);
    // Curtains, held on both sides.
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const x = s * (L - i * 13);
      poly(g, i % 2 ? "#a3123c" : "#d11f4f", x, -100, x - s * 15, -100, x - s * (15 - 5 * i) + 3 * sin(t * 1.3 + i), 20 + i * 4, x + s * 8, 100, x + s * 20, 100);
    }
    for (let i = 0; i < 13; i++) { const x = -L + (i + 0.5) * ((2 * L) / 13), y = -86 + 10 * Math.abs(sin(i * 1.05)); rond(g, (i + floor(t * 3)) % 3 ? "#fff1b8" : "#ff9f3f", x, y, 4.2); }
    for (let i = 0; i < 16; i++) { const y = ((t * 26 + i * 53) % 210) - 105; g.save(), g.translate(sin(i * 7) * L * 0.72 + 6 * sin(t * 2 + i), y), g.rotate(t * 2 + i), pave(g, ["#ffe36b", "#5cd6ff", "#8effc7", "#fff"][i % 4], -3, -1.8, 6, 3.6), g.restore(); }
  },
  salle: (g, t, L) => {
    pave(g, haut(g, [[0, "#0d1f1a"], [1, "#17372b"]]), -L, -100, 2 * L, 200);
    for (let i = -8; i < 9; i++) pave(g, i % 2 ? "rgba(0,0,0,.16)" : "rgba(255,255,255,.02)", i * 26, -100, 26, 200);
    const a = 0.05 * sin(t * 1.2);
    g.save(), g.translate(0, -108), g.rotate(a), trait(g, "#0a0f0c", 3, 0, 0, 0, 44);
    (g.globalAlpha = 0.42), poly(g, haut(g, [[0, "#ffe9a8"], [1, "rgba(255,220,140,0)"]], 50, 210), -30, 58, 30, 58, 128, 210, -128, 210), (g.globalAlpha = 1);
    poly(g, "#c2402f", -34, 60, -12, 38, 12, 38, 34, 60), rond(g, "#fff6d0", 0, 61, 14, 6), g.restore();
    rond(g, "#4a2716", 0, 74, 148, 52), rond(g, "#6e3c20", 0, 68, 146, 50), rond(g, "#1f7a4e", 0, 66, 130, 42), rond(g, "#2a9862", 0, 62, 112, 33);
    [["#fff6e2", "#d6336c"], ["#fff6e2", "#2b1230"], ["#fff6e2", "#d6336c"], ["#ffc94d", "#7a1c3a"]].forEach(([c, d], i) => { g.save(), g.translate(-44, 66), g.rotate(-0.55 + i * 0.3), pave(g, "rgba(0,0,0,.3)", -13, -50, 30, 44, 4), pave(g, c, -15, -53, 30, 44, 4), rond(g, d, 0, -31, 7, 8), g.restore(); });
    for (const [x, y, q, n] of [[38, 54, 0.3, 3], [66, 62, -0.35, 1]] as const) g.save(), g.translate(x, y), g.rotate(q), pave(g, "rgba(0,0,0,.3)", -9, -7, 22, 22, 4), pave(g, "#fff6e2", -11, -11, 22, 22, 4), rond(g, "#d6336c", 0, 0, 2.6), n > 1 && (rond(g, "#d6336c", -6, -6, 2.4), rond(g, "#d6336c", 6, 6, 2.4)), g.restore();
    for (let i = 0; i < 4; i++) rond(g, "#8a1f3a", 14, 84 - i * 5, 15, 6), rond(g, "#e2456f", 14, 82 - i * 5, 15, 6);
    for (let i = 0; i < 5; i++) { const u = (t * 0.12 + i / 5) % 1; (g.globalAlpha = 0.16 * sin(u * PI)), rond(g, "#dfeee6", 92 + 16 * sin(u * 5 + i), 40 - u * 130, 9 + u * 22); }
    g.globalAlpha = 1;
  },
  cave: (g, t, L) => {
    pave(g, "#07080b", -L, -100, 2 * L, 200);
    const nuit = max(0.25, sin(t * 0.9) > 0.94 ? 0.3 : 1 - 0.12 * Math.abs(sin(t * 7)));
    // A corridor, one light, and somebody who should not be there.
    poly(g, "#14171d", -L, -100, -34, -40, -34, 34, -L, 100), poly(g, "#101218", L, -100, 34, -40, 34, 34, L, 100), poly(g, "#1b1f27", -L, 100, -34, 34, 34, 34, L, 100), pave(g, "#1d2129", -34, -40, 68, 74);
    for (let i = 1; i < 5; i++) { const k = 1 / i, x = 34 + (L - 34) * k * 0.9; trait(g, "rgba(0,0,0,.6)", 2.5, -x, -40 - 58 * k, -x, 34 + 62 * k), trait(g, "rgba(0,0,0,.6)", 2.5, x, -40 - 58 * k, x, 34 + 62 * k); }
    (g.globalAlpha = nuit), rond(g, lueur(g, 0, -34, 120, "rgba(255,196,110,.55)", "rgba(255,150,60,0)"), 0, -34, 120), (g.globalAlpha = 1);
    trait(g, "#000", 1.6, 0, -70, 0, -44), rond(g, nuit > 0.5 ? "#ffe9b0" : "#7a5a30", 0, -40, 5, 6);
    quelquun(g, 6 + 1.5 * sin(t * 0.7), 36, 62, "#020203", "rgba(255,240,210,.9)");
    // Candles, near us.
    for (const [x, h, k] of [[-86, 30, 0], [-68, 20, 2]] as const) rond(g, lueur(g, x, 92 - h - 10, 44, "rgba(255,170,70,.4)", "rgba(255,150,60,0)"), x, 92 - h - 10, 44), pave(g, "#e8dcc0", x - 6, 92 - h, 12, h + 10, 3), rond(g, "#ffb648", x + sin(t * 9 + k), 84 - h, 3.4, 7 + sin(t * 13 + k)), rond(g, "#fff6d0", x, 87 - h, 1.8, 3.6);
    poly(g, haut(g, [[0, "rgba(0,0,0,.7)"], [0.4, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,.5)"]]), -L, -100, L, -100, L, 100, -L, 100);
  },
  maison: (g, t, L) => {
    pave(g, haut(g, [[0, "#0b1220"], [0.62, "#1b2a3c"], [1, "#0a0e14"]]), -L, -100, 2 * L, 200);
    rond(g, lueur(g, -72, -58, 62, "rgba(214,228,240,.38)", "rgba(214,228,240,0)"), -72, -58, 62), rond(g, "#dfe7ea", -72, -58, 17), rond(g, "#c3ced4", -66, -62, 4), rond(g, "#c3ced4", -78, -53, 3);
    for (let i = 0; i < 9; i++) { const x = -L + i * (L / 4), h = 62 + 34 * Math.abs(sin(i * 5.1)); poly(g, "#0c131c", x - 20, 70, x, 60 - h, x + 20, 70), poly(g, "#0c131c", x - 26, 74, x, 86 - h, x + 26, 74); }
    poly(g, "#070a0f", -L, 62, -40, 50, 60, 54, L, 46, L, 100, -L, 100);
    // The house. One window; and at the door, somebody.
    poly(g, "#05070b", -6, -8, 46, -52, 98, -8), pave(g, "#0a0d13", 4, -12, 84, 72), pave(g, "#05070b", 74, -50, 12, 26);
    const f = sin(t * 0.8) > 0.97 ? 0.35 : 1;
    (g.globalAlpha = f), rond(g, lueur(g, 66, 12, 46, "rgba(255,190,90,.5)", "rgba(255,170,70,0)"), 66, 12, 46), pave(g, "#ffc46a", 54, 0, 24, 24), (g.globalAlpha = 1), pave(g, "#0a0d13", 65, 0, 2, 24), pave(g, "#0a0d13", 54, 11, 24, 2);
    pave(g, "#241610", 16, 16, 24, 44), rond(g, "#c9a66a", 36, 40, 1.8), poly(g, "rgba(255,190,90,.32)", 16, 60, 40, 60, 58, 88, -4, 88);
    quelquun(g, 8 + 1.2 * sin(t * 0.5), 78, 58, "#010204", "rgba(230,240,255,.85)");
    for (let i = 0; i < 3; i++) (g.globalAlpha = 0.12), rond(g, "#c8d6e2", -90 + i * 90 + 14 * sin(t * 0.3 + i), 84, 70, 9);
    g.globalAlpha = 1;
  },
  manoir: (g, t, L) => {
    // The house itself, from up there; the candles are never quite still.
    pave(g, haut(g, [[0, "#0a0d1c"], [1, "#1a1226"]]), -L, -100, 2 * L, 200);
    const im = manoir(), w = 2 * (L + 16), h = (w * 9) / 16, H = max(h, 216), W = (H * 16) / 9; if (im) g.drawImage(im, -W / 2 + 5 * sin(t * 0.21), -H / 2 + 3 * cos(t * 0.17), W, H);
    const v = 0.1 + 0.05 * sin(t * 7.3) * sin(t * 2.1); (g.globalCompositeOperation = "lighter"), rond(g, lueur(g, 0, 0, 90, `rgba(255,150,60,${v})`, "rgba(255,150,60,0)"), 0, 0, 90), (g.globalCompositeOperation = "source-over");
    pave(g, haut(g, [[0, "rgba(8,4,12,.5)"], [0.3, "rgba(8,4,12,0)"], [0.7, "rgba(8,4,12,0)"], [1, "rgba(8,4,12,.75)"]]), -L, -100, 2 * L, 200);
  },
  train: (g, t, L) => {
    // The train itself; it never quite stands still, and the lamp in front is lit.
    pave(g, haut(g, [[0, "#f4874a"], [1, "#a8452e"]]), -L, -100, 2 * L, 200); const im = convoi(), w = 2 * (L + 14), H = max((w * 9) / 16, 212), W = (H * 16) / 9, k = 0.5 * sin(t * 13); if (im) g.drawImage(im, -W / 2 + 4 * sin(t * 0.23), -H / 2 + k, W, H);
    if (im) { const x = 0.223 * W + 4 * sin(t * 0.23), y = -0.012 * H + k, v = 0.5 + 0.12 * sin(t * 9); (g.globalCompositeOperation = "lighter"), rond(g, lueur(g, x, y, 34, `rgba(255,214,120,${v})`, "rgba(255,190,90,0)"), x, y, 34), (g.globalCompositeOperation = "source-over"); }
    pave(g, haut(g, [[0, "rgba(60,16,8,.35)"], [0.3, "rgba(60,16,8,0)"], [0.72, "rgba(40,10,6,0)"], [1, "rgba(40,10,6,.72)"]]), -L, -100, 2 * L, 200);
  },
  taule: (g, t, L) => {
    // The roll call, at the end of the day; the big lamp goes by, and everybody is very good.
    pave(g, haut(g, [[0, "#3c2c3a"], [1, "#171118"]]), -L, -100, 2 * L, 200); const im = cour(), w = 2 * (L + 14), H = max((w * 9) / 16, 214), W = (H * 16) / 9; if (im) g.drawImage(im, -W / 2 - 0.02 * W + 4 * sin(t * 0.22), -H / 2 - 2, W, H);
    const x = 1.15 * L * sin(t * 0.7); (g.globalCompositeOperation = "lighter"), g.save(), g.scale(1, 0.42), rond(g, lueur(g, x, 40, 74, "rgba(255,226,150,.5)", "rgba(255,210,120,0)"), x, 40, 74), g.restore(), poly(g, "rgba(255,226,150,.10)", -L * 0.66, -112, -L * 0.6, -112, x + 62, 18, x - 62, 18), (g.globalCompositeOperation = "source-over");
    pave(g, haut(g, [[0, "rgba(18,12,22,.35)"], [0.3, "rgba(18,12,22,0)"], [0.72, "rgba(10,8,14,0)"], [1, "rgba(10,8,14,.75)"]]), -L, -100, 2 * L, 200);
  },
  aventures: (g, t, L) => {
    // Four of them, side by side, like the posters of a cinema.
    const l = ["manoir", "train", "taule", "donjon"] as const, e = (2 * L) / 4, p = 15; l.forEach((id, i) => { const a = -L + i * e, k = [0, 12, -6, 18][i]; g.save(), g.beginPath(), g.moveTo(i ? a + p : a - 2, -101), g.lineTo(i < 3 ? a + e + p : L + 2, -101), g.lineTo(i < 3 ? a + e - p : L + 2, 101), g.lineTo(i ? a - p : a - 2, 101), g.closePath(), g.clip(), g.translate(a + e / 2 + k, 0), SCENES[id](g, t, L), g.restore(); });
    for (let i = 1; i < 4; i++) { const a = -L + i * e; trait(g, "#12060f", 7, a + p, -102, a - p, 102), trait(g, "#ffc94d", 2.6, a + p, -102, a - p, 102); }
  },
  donjon: (g, t, L) => {
    // The tower, the storm; one window is lit, and somebody goes by with a lantern.
    const e = max(0, sin(t * 0.9) * sin(t * 2.3 + 1) - 0.72) * 3; pave(g, haut(g, [[0, "#141a26"], [0.6, "#3a2c2a"], [1, "#0c0807"]]), -L, -100, 2 * L, 200); if (e) pave(g, `rgba(220,230,255,${0.5 * e})`, -L, -100, 2 * L, 200);
    rond(g, "rgba(230,215,180,.75)", 58, -58, 17), rond(g, "#1c2230", 52, -62, 15); poly(g, "#0a0706", -L, 100, -L, 52, -70, 40, -52, -6, -48, -6, -48, -44, -54, -44, -54, -56, -46, -56, -46, -50, -40, -50, -40, -56, -32, -56, -32, -50, -26, -50, -26, -56, -18, -56, -18, -44, -24, -44, -24, 6, 6, 6, 6, -66, -2, -66, 18, -94, 38, -66, 30, -66, 30, 14, 62, 14, 62, -18, 56, -18, 71, -42, 86, -18, 80, -18, 80, 34, L, 56, L, 100);
    for (const [x, y] of [[-36, -24], [18, -40], [71, -4], [-8, 26]]) (g.globalAlpha = 0.75 + 0.25 * sin(t * 5 + x)), pave(g, "#ffb648", x - 3, y - 5, 6, 11, 3); g.globalAlpha = 1; pave(g, "#1f130c", 6, 36, 28, 48, 14), pave(g, "#ffb648", 9, 40, 22, 44, 11), pave(g, "#1f130c", 9, 40, 22 * (0.55 + 0.12 * sin(t * 0.7)), 44, 6);
    const x = -14 + 5 * sin(t * 0.6); rond(g, lueur(g, x + 12, 66, 40, "rgba(255,190,90,.7)", "rgba(255,170,70,0)"), x + 12, 66, 40), flamant(g, x - 18, 56, 0.36, t); trait(g, "rgba(190,205,225,.3)", 1); for (let i = 0; i < 26; i++) { const a = ((i * 71) % (2 * L)) - L, b = ((i * 47 + t * 230) % 200) - 100; trait(g, "rgba(190,205,225,.28)", 1, a, b, a - 4, b + 14); }
  },
  chezvous: (g, t, L) => {
    pave(g, haut(g, [[0, "#2f57a6"], [1, "#0d1a3f"]]), -L, -100, 2 * L, 200); for (let i = -12; i <= 12; i++) (g.fillStyle = i % 4 ? "rgba(180,215,255,.07)" : "rgba(180,215,255,.17)"), g.fillRect(i * 14, -100, 1.2, 200), g.fillRect(-L, i * 14, 2 * L, 1.2);
    // A living room, without its roof, on a drawing table; and a beam that goes over it.
    const u = 0.5 + 0.5 * sin(t * 0.9), fond = (c: string, ...p: number[]) => poly(g, c, ...p); fond("rgba(4,8,24,.45)", 0, 84, 104, 36, 0, -6, -104, 36);
    fond("#d8694f", -96, -46, 0, -88, 0, -10, -96, 30), fond("#e8b04a", 0, -88, 96, -46, 96, 30, 0, -10), fond("#c08347", -96, 30, 0, -10, 96, 30, 0, 72), fond("#fff2dc", -96, -46, 0, -88, 96, -46, 96, -50, 0, -94, -96, -50), fond("#3f6f9c", -38, 32, 0, 16, 38, 32, 0, 48), fond("#ff6f96", -20, 32, 0, 24, 20, 32, 0, 40);
    fond("#fff6e2", 32, -56, 66, -41, 66, -6, 32, -21), fond("#23346e", 36, -50, 62, -38.5, 62, -12, 36, -23.5), rond(g, "#fff2c4", 52, -34, 5); fond("#7a4a2a", -78, 14, -52, 3, -52, -44, -78, -33), rond(g, "#ffd23f", -58, -15, 2.4);
    // Somebody comes through the wall.
    g.save(), g.translate(-27, -36), g.transform(1, -0.42, 0, 1, 0, 0), g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = i % 2 ? 21 : 16; g.lineTo(cos(a) * r, sin(a) * r); } (g.fillStyle = "#160b18"), g.fill(), (g.strokeStyle = "#f0e0c4"), (g.lineWidth = 3), g.stroke(), rond(g, "#fffdf4", -6, 2 - 3 * u, 4.6), rond(g, "#fffdf4", 6, 2 - 3 * u, 4.6), rond(g, "#2b1230", -5, 2.6 - 3 * u, 2), rond(g, "#2b1230", 7, 2.6 - 3 * u, 2), g.restore();
    flamant(g, 42, -2, 0.42, t);
    const x = -96 + 192 * u, y = -46 - 42 * (1 - Math.abs(x) / 96); (g.strokeStyle = "rgba(126,240,255,.9)"), (g.lineWidth = 3), g.beginPath(), g.moveTo(x, y), g.lineTo(x, y + 78), g.lineTo(0, 72), g.stroke(); poly(g, "rgba(126,240,255,.16)", x, y, x, y + 78, 0, 72);
    g.save(), g.translate(0, 78), g.rotate(0.06 * sin(t * 2)), pave(g, "#1d0a22", -13, -22, 26, 44, 6), pave(g, "#7ef0ff", -10, -18, 20, 34, 3), rond(g, "#1d0a22", 0, 0, 6), rond(g, "#7ef0ff", 0, 0, 3), g.restore();
  },
  recre: (g, t, L) => {
    // It looks at them; they are not moving.
    const o = 0.5 + 0.5 * sin(t * 0.8), m = L + 20; pave(g, haut(g, [[0, "#3fa7d6"], [0.62, "#d8f1e6"], [0.63, "#58b36a"], [1, "#2f8a55"]]), -L, -100, 2 * L, 200); for (const [x, y, k] of [[-74, -72, 1], [70, -84, 0.8], [-20, -92, 0.6]] as const) for (const [a, b, r] of [[-14, 3, 9], [0, -3, 13], [15, 3, 10]]) rond(g, "rgba(255,253,244,.9)", x + a * k + 4 * sin(t * 0.3), y + b * k, r * k);
    for (let i = 0; i < 5; i++) poly(g, i % 2 ? "rgba(255,255,255,.08)" : "rgba(0,40,20,.07)", -m, 25 + i * i * 4.5, m, 25 + i * i * 4.5, m, 25 + (i + 1) * (i + 1) * 4.5, -m, 25 + (i + 1) * (i + 1) * 4.5);
    trait(g, "#8f5a2c", 8, 0, 30, 0, -10), soleil(g, 0, -28, 44, t, { ouvre: 0.25 + 0.2 * o, regard: [sin(t * 0.8), 0.7], colere: 0.15 }); for (const s of [-1, 1]) poly(g, `rgba(255,120,40,${0.1 + 0.08 * o})`, s * 13, -34, s * 30 - 26, 96, s * 30 + 26, 96);
    for (const [x, y, k, n] of [[-58, 42, 0.3, 21], [58, 44, 0.3, 64], [-28, 50, 0.36, 7], [30, 52, 0.36, 88], [-66, 74, 0.56, 42], [66, 76, 0.56, 13], [0, 92, 0.74, 100]] as const) cire(g, x, y, k, { dos: true, no: n, t });
  },
  abri: (g, t, L) => {
    pave(g, haut(g, [[0, "#ff5d8f"], [0.55, "#ff9f6b"], [1, "#ffd98a"]]), -L, -100, 2 * L, 200);
    // It rises, over the roofs, and it is pink.
    const b = 1 + 0.02 * sin(t * 1.6);
    g.save(), g.translate(34, 34), g.scale(b, b);
    poly(g, "#ffb0cd", -20, 0, -12, -62, 14, -62, 24, 0), rond(g, "#ff86b2", 0, -4, 46, 12);
    for (const [x, y, r] of [[-44, -72, 24], [46, -72, 24], [-22, -94, 28], [24, -96, 28], [0, -76, 34]] as const) rond(g, "#ff86b2", x + 2 * sin(t + x), y, r);
    for (const [x, y, r] of [[-40, -78, 15], [-18, -100, 18], [24, -103, 18], [2, -84, 20], [44, -78, 13]] as const) rond(g, "#ffc6dc", x + 2 * sin(t + x), y, r);
    g.restore();
    poly(g, "#7a3a6a", -L, 42, -70, 42, -70, 24, -46, 6, -22, 24, -22, 42, 40, 42, 40, 30, 62, 14, 84, 30, 84, 44, L, 44, L, 100, -L, 100), pave(g, "#ffe36b", -52, 26, 11, 11, 2), pave(g, "#ffe36b", 57, 32, 9, 9, 2);
    pave(g, "#4a1f3f", -L, 66, 2 * L, 40);
    // The hatch, one hand out of it; and somebody with ten legs, in a hurry.
    rond(g, "#23102a", -58, 72, 38, 10), rond(g, "#8d9bb0", -58, 71, 38, 10), rond(g, "#23102a", -58, 71, 31, 7), g.save(), g.translate(-94, 68), g.rotate(-1.05 + 0.05 * sin(t * 5)), pave(g, "#c8d2e0", 0, -7, 66, 13, 6), g.restore();
    trait(g, "#23102a", 11, -54, 72, -50, 50 + 2 * sin(t * 6)), trait(g, "#ffcfa8", 7, -54, 72, -50, 50 + 2 * sin(t * 6)), rond(g, "#ffcfa8", -49, 46 + 2 * sin(t * 6), 7);
    crevette(g, 52 + 5 * sin(t * 1.4), 92, 0.42, t, { marche: 1, habit: "cravate", vers: -1 });
    g.save(), g.translate(-74, -58), g.rotate(-0.07), pave(g, "#23102a", -43, -25, 86, 50, 11), pave(g, "#3a1220", -38, -20, 76, 40, 7), (g.fillStyle = floor(t * 2) % 2 ? "#ff4a5e" : "#ff8a94"), (g.font = "800 32px Outfit, sans-serif"), (g.textAlign = "center"), (g.textBaseline = "middle"), g.fillText(`0:${String(59 - (floor(t) % 60)).padStart(2, "0")}`, 0, 2), g.restore();
  },
  bande: (g, t, L) => {
    pave(g, haut(g, [[0, "#241a5e"], [0.6, "#6a2a8c"], [1, "#c23a78"]]), -L, -100, 2 * L, 200), rond(g, lueur(g, 0, -10, 150, "rgba(255,214,120,.5)", "rgba(255,200,110,0)"), 0, -10, 150);
    // Little lamps, from one end to the other.
    for (const [y, h] of [[-92, 26], [-98, 12]]) { trait(g, "#1a1040", 2, ...Array.from({ length: 13 }, (_, i) => [-L + (i * L) / 6, y + h * sin(((i % 6) / 6) * PI)]).flat()); for (let i = 0; i < 12; i++) rond(g, (i + floor(t * 3)) % 3 ? "#ffe9a8" : "#ff8a5c", -L + ((i + 0.5) * L) / 6, y + 5 + h * sin((((i + 0.5) % 6) / 6) * PI), 4.6); }
    // Everybody, and nobody is listening to anybody.
    const gens = ["renard", "cochon", "manchot", "loutre", "lama", "ours", "panda"] as const;
    gens.forEach((id, i) => { const x = (i - 3) * 43, h = Math.abs(sin(t * 2.6 + i * 1.9)) * 7; rond(g, TEINTES[id][2], x, 52 - h * 0.3, 27, 24), tete(g, id, x, 12 - h + (i % 2) * 7, 27, { t: t + i, joie: 0.9, rond: false, oeil: sin(t + i) }); });
    pave(g, "#fff6e2", -L, 48, 2 * L, 60), pave(g, "#e4456f", -L, 48, 2 * L, 6); for (let x = -L; x < L; x += 18) rond(g, "#e4456f", x + 9, 54, 7);
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 44, y = 42 - 5 * Math.abs(sin(t * 2.6 + i)); g.save(), g.translate(x, y), g.rotate(0.16 * sin(t * 2.6 + i * 2)), pave(g, "rgba(255,255,255,.4)", -8, -12, 16, 25, 3), pave(g, ["#ffb347", "#ff5d8f", "#8fdcff"][i % 3], -7, -5, 14, 17, 2), g.restore(); }
  },
  carte: (g, t, L) => {
    pave(g, haut(g, [[0, "#ff9f3f"], [1, "#ff5f57"]]), -L, -100, 2 * L, 200);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU + t * 0.12; poly(g, "rgba(255,255,255,.12)", 0, 6, cos(a) * 260, 6 + sin(a) * 260, cos(a + 0.22) * 260, 6 + sin(a + 0.22) * 260); }
    for (let y = 0; y < 3; y++) for (let x = -7; x < 7; x++) pave(g, (x + y) & 1 ? "#fff6e2" : "#d6336c", x * 26, 58 + y * 18, 26, 18);
    const o = 0.5 + 0.5 * sin(t * 1.4), H = 14 + 30 * o;
    rond(g, "rgba(0,0,0,.25)", 0, 72, 92, 14), rond(g, "#c8d2e0", 0, 64, 92, 14), rond(g, "#eef3fa", 0, 61, 84, 10);
    // Under it, a bit of every game.
    rond(g, lueur(g, 0, 40, 76, "rgba(255,255,220,.9)", "rgba(255,255,200,0)"), 0, 40, 76);
    g.save(), g.translate(-30, 44), g.rotate(-0.24), pave(g, "#fff6e2", -12, -20, 26, 36, 4), rond(g, "#d6336c", 1, -2, 6, 7), g.restore(), g.save(), g.translate(32, 48), g.rotate(0.3), pave(g, "#fff6e2", -11, -11, 22, 22, 4), rond(g, "#2b1230", -4, -4, 2.4), rond(g, "#2b1230", 4, 4, 2.4), g.restore(), rond(g, "#2b1230", 0, 44, 13), trait(g, "#8a5832", 3, 7, 34, 14, 26), rond(g, (floor(t * 8) & 1) ? "#ffe36b" : "#ff5a2f", 15, 24, 4);
    g.save(), g.translate(0, 52 - H), g.rotate(-0.1 * o), (g.fillStyle = haut(g, [[0, "#ffffff"], [0.5, "#c8d2e0"], [1, "#8f9db3"]], -70, 0)), g.beginPath(), g.ellipse(0, 0, 78, 66, 0, PI, TAU), g.fill(), rond(g, "#aab6c8", 0, 0, 78, 8), rond(g, "#eef3fa", 0, -70, 8), (g.strokeStyle = "rgba(255,255,255,.8)"), (g.lineWidth = 6), g.beginPath(), g.ellipse(0, 0, 60, 50, 0, PI * 1.12, PI * 1.38), g.stroke(), g.restore();
  },
};
/** A poster, whatever the frame: its middle is always there. */
export function affiche(g: G, l: Affiche, w: number, h: number, t: number) {
  const k = max(w / 260, h / 200);
  g.save(), g.beginPath(), g.rect(0, 0, w, h), g.clip(), g.translate(w / 2, h / 2), g.scale(k, k);
  SCENES[l](g, t, max(130, w / k / 2 + 2));
  g.restore();
}
