// Small things, drawn the same on the wall and on a telephone: what is lost, what is found, who lives there.
import type { Course, Habitant, Trouvaille } from "./mots-palais";
import { abs, box, cos, disc, PI, sin, TAU, type G } from "./pinceau";

const INK = "#2b1230";
type Dessin = (g: G, f: (c: string, x: number, y: number, rx: number, ry?: number, a?: number) => void, b: (c: string, x: number, y: number, w: number, h: number, r?: number) => void, l: (c: string, w: number, ...p: number[]) => void, t: number) => void;
const COEUR = (g: G, x: number, y: number, k: number, c: string) => {
  g.fillStyle = c;
  g.beginPath(), g.moveTo(x, y + 9 * k), g.bezierCurveTo(x - 14 * k, y - k, x - 8 * k, y - 11 * k, x, y - 4.5 * k), g.bezierCurveTo(x + 8 * k, y - 11 * k, x + 14 * k, y - k, x, y + 9 * k), g.fill();
};
const CHOSES: Record<Course | Trouvaille | "cle" | "escalier" | "araignee", Dessin> = {
  papier: (_g, f, b) => (b("#fff", -33, -27, 66, 60, 9), f("#eef2fa", 0, -27, 33, 15), f("#b08a5e", 0, -27, 12, 6), b("#fff", 20, -22, 13, 72, 2)),
  cles: (g, f, _b, l) => {
    l("#c9d2e6", 7, 0, -22, -20, 40), l("#ffc94d", 9, 2, -22, 26, 38), l("#c9d2e6", 7, -20, 40, -8, 43), l("#c9d2e6", 7, -14, 24, -3, 27), l("#ffc94d", 8, 26, 38, 38, 32), l("#ffc94d", 8, 19, 20, 30, 15);
    g.strokeStyle = "#ff5d8f", (g.lineWidth = 8), disc(g, 0, -30, 17), g.stroke();
    f("#ff5d8f", 0, -48, 5);
  },
  telecommande: (_g, f, b) => {
    b(INK, -20, -48, 40, 96, 11), f("#ff4d5e", 0, -34, 7);
    for (let i = 0; i < 9; i++) f(i === 4 ? "#ffc94d" : "#cfd6e6", -11 + (i % 3) * 11, -12 + Math.floor(i / 3) * 15, 3.8);
  },
  chargeur: (_g, _f, b, l) => (l("#fff", 7, 0, 12, 2, 46, -34, 40, -38, 8), b("#fff", -24, -30, 48, 44, 9), b("#c9d2e6", -14, -48, 7, 20, 2), b("#c9d2e6", 7, -48, 7, 20, 2), l("#2ec4a6", 6, 4, -22, -6, -7), l("#2ec4a6", 6, -6, -7, 6, -7), l("#2ec4a6", 6, 6, -7, -4, 8)),
  slip: (g) => {
    g.fillStyle = "#fff6f9", g.beginPath(), g.moveTo(-44, -28), g.lineTo(44, -28), g.lineTo(40, 14), g.quadraticCurveTo(8, 6, 0, 36), g.quadraticCurveTo(-8, 6, -40, 14), g.closePath(), g.fill();
    g.fillStyle = "#ff5d8f", g.fillRect(-45, -32, 90, 11);
    for (const [x, y] of [[-26, -6], [0, -10], [26, -6], [-6, 10], [8, 12]]) COEUR(g, x, y, 0.62, "#ff4d7a");
  },
  pizza: (g, f) => {
    g.fillStyle = "#c9823f", g.beginPath(), g.moveTo(-44, -34), g.quadraticCurveTo(0, -54, 44, -34), g.lineTo(0, 48), g.fill();
    g.fillStyle = "#ffd15c", g.beginPath(), g.moveTo(-36, -25), g.quadraticCurveTo(0, -40, 36, -25), g.lineTo(0, 42), g.fill();
    f("#e2432b", -14, -16, 8), f("#e2432b", 15, -14, 8), f("#e2432b", 0, 10, 8);
  },
  doudou: (_g, f) => {
    for (let i = 0; i < 9; i++) f("#fff6ea", cos((i / 9) * TAU) * 28, 6 + sin((i / 9) * TAU) * 22, 17);
    f("#fff6ea", 0, 6, 30), f("#5b4a5e", 0, -8, 19, 22), f("#5b4a5e", -24, -14, 11, 6, 0.5), f("#5b4a5e", 24, -14, 11, 6, -0.5), f("#fff", -7, -12, 5), f("#fff", 7, -12, 5), f(INK, -6, -12, 2.4), f(INK, 8, -12, 2.4);
  },
  cafe: (g, f, b, l, t) => {
    g.strokeStyle = "#fff", (g.lineWidth = 9), disc(g, 32, 8, 14), g.stroke();
    b("#fff", -36, -18, 66, 58, 14), f("#5a3421", -3, -18, 32, 9);
    for (const k of [-1, 1]) l("rgba(255,255,255,.7)", 5, k * 11 - 3, -30, k * 11 + 6 * sin(t * 3 + k), -40, k * 11 - 5, -52);
  },
  briquet: (_g, f, b, _l, t) => (b("#ff5d8f", -19, -12, 38, 60, 8), b("#c9d2e6", -19, -26, 38, 16, 3), f("#8a93a8", 13, -28, 9), f("#ff9f1c", -7, -40 + 2 * sin(t * 13), 9, 15), f("#ffe9a8", -7, -36, 4.5, 8)),
  lunettes: (g, f, _b, l) => {
    f("rgba(140,220,255,.6)", -24, 2, 21), f("rgba(140,220,255,.6)", 24, 2, 21);
    g.strokeStyle = "#ffc94d", (g.lineWidth = 7), disc(g, -24, 2, 21), g.stroke(), disc(g, 24, 2, 21), g.stroke();
    l("#ffc94d", 7, -5, -2, 0, -7, 5, -2), l("#fff", 4, -34, -4, -24, -12), l("#fff", 4, 14, -4, 24, -12);
  },
  croquettes: (_g, f, b) => {
    for (const [x, y] of [[-20, -10], [-6, -20], [8, -12], [20, -18], [2, -30], [-14, -26], [14, -28]]) f("#b8763a", x, y, 9, 7);
    b("#5cc9ff", -44, -8, 88, 44, 14), f("#fff", 0, 18, 9, 7), f("#fff", -9, 7, 4), f("#fff", 0, 4, 4), f("#fff", 9, 7, 4);
  },
  tirebouchon: (g, _f, b) => {
    b("#c9823f", -36, -44, 72, 20, 10);
    g.strokeStyle = "#dfe6f4", (g.lineWidth = 7), (g.lineCap = "round"), g.beginPath(), g.moveTo(0, -26);
    for (let i = 0; i <= 40; i++) g.lineTo(sin(i * 0.72) * (i < 5 ? i * 2 : 12), -20 + i * 1.65);
    g.stroke();
  },
  lampe: (_g, f, b, l) => {
    for (let i = 0; i < 8; i++) l("#ffe45c", 6, cos((i * PI) / 4) * 36, -8 + sin((i * PI) / 4) * 36, cos((i * PI) / 4) * 47, -8 + sin((i * PI) / 4) * 47);
    f("#ffd23f", 0, -8, 27), f("#fff6c9", -7, -15, 9), b("#c9d2e6", -12, 17, 24, 20, 5);
  },
  sablier: (g, _f, b) => {
    g.fillStyle = "#d9f3ff", g.beginPath(), g.moveTo(-26, -38), g.lineTo(26, -38), g.lineTo(4, 0), g.lineTo(26, 38), g.lineTo(-26, 38), g.lineTo(-4, 0), g.fill();
    g.fillStyle = "#ff9f1c", g.beginPath(), g.moveTo(-15, -20), g.lineTo(15, -20), g.lineTo(0, 4), g.fill(), g.beginPath(), g.moveTo(0, 14), g.lineTo(22, 38), g.lineTo(-22, 38), g.fill();
    b("#8d5a3b", -33, -48, 66, 12, 5), b("#8d5a3b", -33, 36, 66, 12, 5);
  },
  sifflet: (g, f, b) => {
    f("#ff5d8f", -8, 8, 29), b("#ff5d8f", -8, -21, 56, 23, 5), f("#fff", -8, 8, 11), f(INK, -8, 8, 6);
    g.strokeStyle = "#ffc94d", (g.lineWidth = 6), disc(g, -30, -24, 10), g.stroke();
  },
  pioche: (_g, _f, _b, l) => (l("#8d5a3b", 11, 28, 40, -10, -16), l("#c9d2e6", 13, -44, 6, -26, -24, 10, -40)),
  cadeau: (_g, f, b) => (b("#2ec4a6", -36, -18, 72, 58, 7), b("#ff5d8f", -8, -18, 16, 58, 0), b("#46dcbf", -41, -28, 82, 18, 5), f("#ff5d8f", -14, -36, 14, 9, 0.5), f("#ff5d8f", 14, -36, 14, 9, -0.5)),
  cle: (g, f, _b, l) => {
    l("#ffc94d", 12, 0, -10, 0, 44), l("#ffc94d", 11, 0, 42, 18, 42), l("#ffc94d", 11, 0, 24, 14, 24);
    g.strokeStyle = "#ffc94d", (g.lineWidth = 12), disc(g, 0, -24, 19), g.stroke(), f("#ff5d8f", 0, -24, 7);
  },
  escalier: (g) => {
    ["#fff1d6", "#ffd98a", "#ffc94d", "#ff9f1c"].forEach((c, i) => ((g.fillStyle = c), g.fillRect(-44 + i * 22, 24 - i * 20, 22, 20 + i * 20)));
  },
  araignee: (g) => {
    g.strokeStyle = "rgba(255,255,255,.55)", (g.lineWidth = 3), g.beginPath();
    for (let i = 0; i < 8; i++) g.moveTo(0, 0), g.lineTo(cos((i * PI) / 4) * 48, sin((i * PI) / 4) * 48);
    for (const r of [16, 30, 44]) for (let i = 0; i <= 8; i++) i ? g.quadraticCurveTo(cos((i - 0.5) * (PI / 4)) * r * 0.78, sin((i - 0.5) * (PI / 4)) * r * 0.78, cos((i * PI) / 4) * r, sin((i * PI) / 4) * r) : g.moveTo(r, 0);
    g.stroke();
  },
};
export type Chose = keyof typeof CHOSES;
const outils = (g: G) => [(c: string, x: number, y: number, rx: number, ry = rx, a = 0) => ((g.fillStyle = c), disc(g, x, y, rx, ry, a), g.fill()), (c: string, x: number, y: number, w: number, h: number, r = 4) => ((g.fillStyle = c), box(g, x, y, w, h, r), g.fill()), (c: string, w: number, ...p: number[]) => {
  g.strokeStyle = c, (g.lineWidth = w), (g.lineCap = g.lineJoin = "round"), g.beginPath();
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
}] as const;
export function chose(g: G, k: Chose, x: number, y: number, r: number, t = 0) {
  g.save(), g.translate(x, y), g.scale(r / 50, r / 50);
  const [f, b, l] = outils(g);
  CHOSES[k](g, f, b, l, t);
  g.restore();
}
/** Who one meets. `d`: which way it looks, for the one with the torch. */
export function habitant(g: G, k: Exclude<Habitant, "double">, x: number, y: number, r: number, t: number, d = 1) {
  const [f, b, l] = outils(g), yeux = (y0: number, e = 11, q = 5.5) => {
    for (const s of [-1, 1]) f("#fff", s * e, y0, q), f(INK, s * e + 1.5 * cos((d - 1) * PI / 2), y0 + 1.5 * sin((d - 1) * PI / 2), q * 0.5);
  };
  g.save(), g.translate(x, y), g.scale(r / 50, r / 50);
  if (k === "mamie") {
    f("#8a5bb8", 0, 34, 34, 26), f("#ffd9b8", 0, -4, 25, 26), f("#e8e4f2", 0, -34, 15);
    for (let i = 0; i < 7; i++) f("#e8e4f2", -24 + i * 8, -22 - 6 * sin((i / 6) * PI), 10);
    g.strokeStyle = "#ffc94d", (g.lineWidth = 3), disc(g, -10, -2, 9), g.stroke(), disc(g, 10, -2, 9), g.stroke();
    f(INK, -10, -2, 3), f(INK, 10, -2, 3), l(INK, 3, -7, 12, 0, 12 + 5 * abs(sin(t * 7)), 7, 12);
  } else if (k === "souris") {
    const v = sin(t * 15) * 12;
    for (const s of [-1, 1]) (g.fillStyle = "#6a4a86"), g.beginPath(), g.moveTo(s * 8, 0), g.quadraticCurveTo(s * 30, -34 - v, s * 50, -10 - v), g.quadraticCurveTo(s * 40, -4, s * 36, 14 - v * 0.4), g.quadraticCurveTo(s * 24, 2, s * 8, 14), g.fill(), (g.fillStyle = "#54386e"), g.beginPath(), g.moveTo(s * 4, -14), g.lineTo(s * 14, -36), g.lineTo(s * 18, -8), g.fill();
    f("#54386e", 0, 0, 19, 21), yeux(-4, 8, 6), (g.fillStyle = "#fff"), g.beginPath(), g.moveTo(-5, 9), g.lineTo(-2, 16), g.lineTo(0, 9), g.lineTo(3, 16), g.lineTo(5, 9), g.fill();
  } else if (k === "mouton") {
    for (const s of [-14, 14]) l("#4a3c50", 7, s, 24, s, 42);
    for (let i = 0; i < 10; i++) f("#fff6ea", cos((i / 10) * TAU) * 30, 4 + sin((i / 10) * TAU) * 20, 15);
    f("#fff6ea", 0, 4, 30, 22), f("#4a3c50", 22, -14, 17, 19), f("#4a3c50", 6, -18, 9, 5, 0.4), f("#fff", 18, -18, 5), f("#fff", 29, -18, 5), f(INK, 19, -18, 2.4), f(INK, 30, -18, 2.4);
  } else if (k === "facteur") {
    f("#ffc94d", 0, 32, 29, 24), f("#ffd9b8", 0, -6, 23, 24), b("#2f5fb8", -26, -36, 52, 18, 8), b("#1d4188", -28, -22, 56, 7, 3), yeux(-6, 9, 5), l("#6b3f22", 5, -12, 8, 0, 4, 12, 8), b("#fff", 14, 18, 32, 22, 3), l("#ff5d8f", 3, 14, 18, 30, 30, 46, 18);
  } else if (k === "fantome") {
    g.globalAlpha *= 0.9, (g.fillStyle = "#e9f4ff"), g.beginPath(), g.moveTo(-34, 40), g.bezierCurveTo(-42, -70, 42, -70, 34, 40);
    for (let i = 0; i < 4; i++) g.quadraticCurveTo(34 - i * 17 - 5, 26 + 5 * sin(t * 6 + i), 34 - (i + 1) * 17, 40);
    g.fill(), f(INK, -11, -14, 6, 8), f(INK, 11, -14, 6, 8), f(INK, 0, 6, 7, 9), f("#ffb3c1", -22, 2, 6, 4), f("#ffb3c1", 22, 2, 6, 4);
  } else {
    f("#2f3760", 0, 34, 32, 24), f("#ffd9b8", 0, -4, 24, 24), b("#1d2242", -27, -36, 54, 19, 8), b("#11142b", -30, -20, 60, 7, 3), f("#ffc94d", 0, -28, 6), yeux(-6, 9, 5), l("#5a3421", 6, -13, 9, -4, 5, 4, 5, 13, 9);
  }
  g.restore();
}
/** What is under the silver, in the box, at the bottom of the hole. */
export const SYMBOLES = ["marcel", "moi", "autre", "bisou", "double", "gage", "rien"] as const;
export type Symbole = (typeof SYMBOLES)[number];
export function symbole(g: G, k: Symbole, x: number, y: number, r: number, t = 0) {
  g.save(), g.translate(x, y), g.scale(r / 50, r / 50);
  const [f, b, l] = outils(g), goutte = (c: string) => ((g.fillStyle = c), g.beginPath(), g.moveTo(0, -44), g.bezierCurveTo(44, 4, 30, 42, 0, 42), g.bezierCurveTo(-30, 42, -44, 4, 0, -44), g.fill(), f("rgba(255,255,255,.6)", -11, 14, 6, 12, 0.5));
  if (k === "marcel") {
    // His head: he drinks.
    f("#ff6f96", 2, -8, 27, 24), l("#ff6f96", 15, -14, 6, -26, 26, -16, 46), f("#ffe3c4", 24, 0, 16, 11, 0.4), f(INK, 33, 9, 10, 8, 0.9), f("#fff", 4, -14, 8), f(INK, 6, -13, 4);
    for (let i = 0; i < 3; i++) f("#d8406f", -10 + i * 9, -36 + (i % 2) * 5, 6, 11, (i - 1) * 0.4);
  } else if (k === "moi") goutte("#ff5d8f");
  else if (k === "autre") {
    goutte("#5cc9ff");
    l("#fff", 8, -15, 8, 15, 8), l("#fff", 8, 5, -3, 16, 8, 5, 19);
  } else if (k === "bisou") {
    COEUR(g, 0, 4, 3.4 + 0.2 * sin(t * 5), "#ff4d7a"), f("rgba(255,255,255,.6)", -16, -14, 7, 10, 0.6);
  } else if (k === "double") write2(g, "×2");
  else if (k === "gage") b("#ffc94d", -30, -40, 60, 80, 9), b("#fff6e2", -22, -32, 44, 64, 5), l(INK, 5, -12, -14, 12, -14), l(INK, 5, -12, 0, 12, 0), l(INK, 5, -12, 14, 4, 14);
  else f("#8a93a8", 0, 0, 34), f("#6d768c", 0, 4, 34, 30), f(INK, -11, -4, 5), f(INK, 11, -4, 5), l(INK, 5, -10, 17, 0, 12, 10, 17);
  g.restore();
}
const write2 = (g: G, s: string) => {
  g.font = "400 62px Shrikhand, serif", (g.textAlign = "center"), (g.textBaseline = "middle"), (g.fillStyle = "#7a1238"), g.fillText(s, 3, 7), (g.fillStyle = "#ffc531"), g.fillText(s, 0, 3);
};
