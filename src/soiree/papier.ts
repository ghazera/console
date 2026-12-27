// Saint-Glinglin: a village cut out of paper with the wrong scissors, and moved by hand, eight pictures a second.
import { cos, disc, floor, max, PI, sin, TAU, write, type G } from "./pinceau";
import { rond, toileDe, trait } from "./traits";

const N = "#2a1c26", OMBRE = "rgba(30,14,30,.3)";
/** A piece of paper: its shadow, then itself. Points, in pairs. */
export function bout(g: G, c: string, ...p: number[]) {
  for (const [q, dx, dy] of [[OMBRE, 3, 4], [c, 0, 0]] as const) {
    g.fillStyle = q, g.beginPath();
    for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i] + dx, p[i + 1] + dy) : g.moveTo(p[0] + dx, p[1] + dy);
    g.closePath(), g.fill();
  }
}
/** Round, but cut by somebody in a hurry: a polygon with a few straight sides. */
export function patate(g: G, c: string, x: number, y: number, rx: number, ry = rx, n = 13, graine = 0) {
  const p: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + graine, k = 1 + 0.05 * sin(i * 2.7 + graine * 9);
    p.push(x + cos(a) * rx * k, y + sin(a) * ry * k);
  }
  bout(g, c, ...p);
}
const rec = (g: G, c: string, x: number, y: number, w: number, h: number, a = 0) => bout(g, c, x + a, y, x + w - a * 0.4, y + a * 0.5, x + w, y + h, x + a * 0.3, y + h - a * 0.4);
/** Written on a chest: still readable once turned round. */
let miroir = 1;
const mot = (g: G, m: string, x: number, y: number, color: string) => (g.save(), g.translate(x, y), g.scale(miroir, 1), write(g, m, 0, 0, { size: 24, color }), g.restore());
/** Everything here moves on eights. */
export const saccade = (t: number, n = 8) => floor(t * n) / n;
const hasard = (k: number) => {
  const x = sin(k * 127.1 + 3.7) * 43758.5453;
  return x - floor(x);
};
export interface Habitant {
  nom: string;
  /** How high it speaks. */
  ton: number;
  /** Standing on (0, 0): what is under the head. */
  corps: (g: G, t: number) => void;
  /** Around (0, 0), about 50 in radius. */
  tete: (g: G, t: number) => void;
  /** After the face: hat, glasses, moustache. */
  coiffe?: (g: G, t: number) => void;
  /** Where the neck ends. */
  cou: number;
  yeux: [x: number, y: number, r: number][];
  bouche: [x: number, y: number, w: number];
}
const pieds = (g: G, c = N, d = 20) => (patate(g, c, -d, -5, 17, 8, 9), patate(g, c, d, -5, 17, 8, 9, 1));
const bras = (g: G, c: string, peau: string, w: number, y = -76, t = 0) => {
  for (const k of [-1, 1]) g.save(), g.translate(k * w, y), g.rotate(-k * (0.35 + 0.05 * sin(t * 6 + k))), rec(g, c, -9, 0, 18, 44, 2), patate(g, peau, 0, 50, 10, 10, 8), g.restore();
};
export const HABITANTS = {
  maire: { nom: "Firmin Tractopelle, maire", ton: 0.8, cou: -98, yeux: [[-17, -10, 15], [17, -8, 13]], bouche: [0, 27, 26],
    corps: (g, t) => (pieds(g), rec(g, "#39404f", -26, -34, 22, 30), rec(g, "#39404f", 4, -34, 22, 30), bras(g, "#4a5468", "#f6b89a", 38, -84, t), bout(g, "#4a5468", -36, -92, 36, -90, 46, -28, -45, -30), bout(g, "#fff8ea", -10, -92, 12, -92, 2, -58), g.save(), g.rotate(0), bout(g, "#2f5fd0", -36, -86, -26, -91, 40, -38, 38, -28), bout(g, "#fff", -39, -76, -34, -86, 41, -30, 34, -29), bout(g, "#e2343f", -42, -64, -38, -76, 26, -29, 12, -29), g.restore()),
    tete: (g) => (patate(g, "#f6b89a", 0, 0, 46, 52, 14, 0.3), patate(g, "#b9a58e", -44, 2, 10, 20, 8), patate(g, "#b9a58e", 45, 4, 10, 20, 8, 2)),
    coiffe: (g) => (patate(g, "#e2584a", 0, 8, 12, 10, 9), bout(g, "#8a7560", -28, 22, 0, 12, 28, 21, 20, 30, 0, 23, -20, 31), trait(g, "#8a7560", 3, -6, -50, -12, -64), trait(g, "#8a7560", 3, 2, -51, 6, -66)) },
  mamie: { nom: "Mamie Bazooka", ton: 1.35, cou: -78, yeux: [[-18, -4, 18], [19, -3, 18]], bouche: [0, 31, 20],
    corps: (g, t) => (pieds(g, "#ff85a6", 16), bras(g, "#8a55b8", "#f3c7ac", 34, -66, t), bout(g, "#8a55b8", -28, -74, 28, -73, 42, -10, -41, -11), [[-20, -30], [4, -44], [22, -24], [-6, -20], [16, -60], [-16, -58]].forEach(([x, y], i) => patate(g, i % 2 ? "#ffd23f" : "#ffb3cf", x, y, 6, 6, 6)), bout(g, "#fff", -20, -76, 0, -62, 20, -75, 0, -82)),
    tete: (g) => (patate(g, "#d9d6e0", 0, -8, 52, 50, 12), patate(g, "#d9d6e0", 2, -62, 22, 18, 9), patate(g, "#f3c7ac", 0, 4, 42, 42, 13, 0.4)),
    coiffe: (g) => (trait(g, N, 5, -4, -4, 4, -4), g.save(), (g.strokeStyle = N), (g.lineWidth = 5), disc(g, -18, -4, 20), g.stroke(), disc(g, 19, -3, 20), g.stroke(), g.restore(), patate(g, "#e59a7a", 0, 14, 7, 6, 7), trait(g, "#d9a88a", 2.5, -30, 24, -22, 30), trait(g, "#d9a88a", 2.5, 30, 24, 22, 30)) },
  gendarme: { nom: "Adjudant Dupneu", ton: 0.9, cou: -96, yeux: [[-15, -4, 13], [15, -4, 13]], bouche: [0, 32, 22],
    corps: (g, t) => (pieds(g), rec(g, "#1f2f5a", -26, -34, 22, 30), rec(g, "#1f2f5a", 4, -34, 22, 30), bras(g, "#5c8fd0", "#f0b48e", 38, -84, t), bout(g, "#5c8fd0", -35, -92, 35, -92, 38, -30, -38, -30), rec(g, N, -39, -40, 78, 11), rec(g, "#ffd23f", -7, -42, 14, 14), rec(g, "#1f2f5a", -5, -90, 10, 46), rec(g, "#ffd23f", 16, -80, 13, 9)),
    tete: (g) => bout(g, "#f0b48e", -38, -40, 36, -42, 42, 38, -40, 41),
    coiffe: (g) => (bout(g, "#1f2f5a", -40, -36, -36, -68, 36, -70, 40, -38), rec(g, "#ffd23f", -40, -46, 80, 8), bout(g, N, -48, -36, 48, -38, 38, -26, -40, -25), rec(g, "#e2584a", -7, 4, 14, 14), bout(g, N, -32, 26, -8, 16, 0, 20, 8, 16, 32, 25, 14, 29, 0, 25, -14, 30)) },
  boulangere: { nom: "Madame Croûton", ton: 1.15, cou: -92, yeux: [[-17, -8, 14], [17, -8, 14]], bouche: [0, 21, 26],
    corps: (g, t) => (pieds(g, "#8a4a2a"), bras(g, "#ff9f6a", "#ffcdb5", 42, -78, t), bout(g, "#ff9f6a", -34, -88, 34, -87, 48, -8, -47, -9), bout(g, "#fffaf0", -24, -78, 24, -78, 34, -10, -33, -11), g.save(), g.translate(46, -48), g.rotate(-0.5), patate(g, "#d9954e", 0, 0, 11, 58, 13), [-32, -10, 12, 34].forEach((y) => trait(g, "#a8642a", 4, -6, y + 5, 6, y - 5)), g.restore()),
    tete: (g) => (patate(g, "#ffcdb5", 0, 0, 48, 46, 14, 0.2), patate(g, "#ff9f9f", -30, 12, 10, 7, 7), patate(g, "#ff9f9f", 30, 12, 10, 7, 7)),
    coiffe: (g) => (patate(g, "#c9782e", -26, -44, 20, 14, 9), patate(g, "#d98a3a", 0, -52, 22, 16, 9, 1), patate(g, "#c9782e", 27, -43, 20, 14, 9, 2), trait(g, "#8a4a1c", 3, -10, -62, -6, -42), trait(g, "#8a4a1c", 3, 10, -62, 8, -42), patate(g, "#f2a888", 0, 6, 7, 6, 7), patate(g, "#fff", 34, -16, 5, 4, 6)) },
  docteur: { nom: "Docteur Placebo", ton: 1, cou: -100, yeux: [[-13, -16, 12], [14, -14, 15]], bouche: [0, 26, 18],
    corps: (g, t) => (pieds(g), rec(g, "#6b7a8f", -22, -30, 18, 26), rec(g, "#6b7a8f", 4, -30, 18, 26), bras(g, "#f4f8fb", "#e8c4a4", 34, -88, t), bout(g, "#f4f8fb", -30, -96, 30, -96, 38, -20, -38, -21), bout(g, "#5cc9ff", -9, -96, 9, -96, 0, -66), trait(g, "#55606e", 4, -14, -94, -16, -60, 10, -56), patate(g, "#aab6c4", 12, -54, 8, 8, 8), rec(g, "#e2343f", 14, -78, 12, 4), rec(g, "#e2343f", 18, -82, 4, 12)),
    tete: (g) => bout(g, "#e8c4a4", -28, -48, 26, -52, 34, 10, 22, 42, -10, 50, -32, 26),
    coiffe: (g) => (bout(g, "#55423a", -32, -30, -30, -58, 6, -66, 32, -54, 32, -34, 18, -46, -18, -42), patate(g, "#cfd8e2", 8, -50, 13, 13, 11), patate(g, "#fff", 8, -50, 5, 5, 7), bout(g, "#55423a", -12, 38, 14, 36, 2, 62), bout(g, "#d9a27e", -4, -4, 6, -4, 10, 12, -6, 12)) },
  gamin: { nom: "Titouan-Enzo", ton: 1.7, cou: -58, yeux: [[-17, -4, 17], [18, -6, 15]], bouche: [2, 27, 24],
    corps: (g, t) => (pieds(g, "#e2343f", 13), rec(g, "#3f6fd0", -20, -24, 17, 20), rec(g, "#3f6fd0", 3, -24, 17, 20), bras(g, "#ffd23f", "#ffd2b0", 25, -50, t), bout(g, "#ffd23f", -23, -56, 23, -56, 26, -20, -26, -20), rec(g, "#3ddc84", -25, -46, 50, 8), rec(g, "#3ddc84", -26, -31, 52, 8)),
    tete: (g) => (patate(g, "#ffd2b0", 0, 0, 46, 44, 12, 0.6), patate(g, "#ffd2b0", -46, 4, 9, 11, 7), patate(g, "#ffd2b0", 46, 4, 9, 11, 7)),
    coiffe: (g, t) => (bout(g, "#e2343f", -42, -22, -34, -50, 0, -60, 34, -50, 42, -22), bout(g, "#3f6fd0", 0, -60, 34, -50, 42, -22, 12, -24), g.save(), g.translate(0, -66), g.scale(cos(t * 9), 1), bout(g, "#ffd23f", -26, -5, 0, 0, 26, -5, 26, 5, 0, 1, -26, 5), g.restore(), patate(g, "#f0a880", 0, 9, 7, 6, 7), bout(g, "#a8e06a", 3, 14, 10, 14, 9, 28 + 5 * sin(t * 2), 5, 28 + 5 * sin(t * 2))) },
  stagiaire: { nom: "Kévina, de la mairie", ton: 1.05, cou: -88, yeux: [[14, -6, 15]], bouche: [2, 25, 18],
    corps: (g, t) => (pieds(g, "#fffaf0"), rec(g, "#33394a", -24, -34, 20, 30), rec(g, "#33394a", 4, -34, 20, 30), bras(g, "#6a4fc0", "#d9a27e", 36, -76, t), bout(g, "#6a4fc0", -34, -86, 34, -86, 40, -26, -40, -26), bout(g, "#523a9c", -20, -52, 20, -52, 26, -30, -26, -30), trait(g, "#fff", 3, -8, -84, -8, -64), trait(g, "#fff", 3, 8, -84, 8, -60), g.save(), g.translate(48, -30), g.rotate(-0.3), rec(g, N, -10, -16, 20, 32), rec(g, "#5cd6ff", -7, -12, 14, 23), g.restore()),
    tete: (g) => (patate(g, "#523a9c", 0, 2, 54, 54, 12), patate(g, "#d9a27e", 2, 2, 40, 43, 13, 0.5)),
    coiffe: (g) => (bout(g, "#ff5da8", -42, -8, -30, -46, 14, -50, 38, -26, 8, -28, -2, 22, -22, 34), bout(g, "#ff8fc4", -30, -40, 4, -46, -14, 14, -24, 22), patate(g, "#c28a64", 8, 9, 6, 5, 7)) },
  cure: { nom: "Père Sévère", ton: 0.7, cou: -106, yeux: [[-11, -8, 11], [11, -8, 11]], bouche: [0, 25, 26],
    corps: (g, t) => (pieds(g), bras(g, "#2b2733", "#f3d2b8", 32, -92, t), bout(g, "#2b2733", -24, -102, 24, -102, 44, -8, -44, -8), [-84, -66, -48, -30].forEach((y) => patate(g, "#5a5566", 0, y, 3.5, 3.5, 6)), rec(g, "#fff", -12, -106, 24, 9), trait(g, "#ffd23f", 4, -20, -78, -20, -52), trait(g, "#ffd23f", 4, -28, -69, -12, -69)),
    tete: (g) => bout(g, "#f3d2b8", -20, -46, 18, -48, 44, 30, 20, 44, -24, 44, -42, 28),
    coiffe: (g) => (bout(g, "#8a8294", -24, -40, -18, -56, 16, -58, 23, -40, 10, -48, -10, -47), bout(g, "#6b6478", -24, -26, -4, -18, -4, -14, -24, -20), bout(g, "#6b6478", 24, -26, 4, -18, 4, -14, 24, -20), bout(g, "#e0ac8a", 0, -6, 9, 14, -8, 14)) },
  vache: { nom: "Raymonde", ton: 0.62, cou: -96, yeux: [[-20, -16, 15], [20, -16, 15]], bouche: [0, 30, 34],
    corps: (g, t) => (pieds(g, "#4a3a3a", 22), rec(g, "#fffaf0", -34, -40, 24, 36), rec(g, "#fffaf0", 10, -40, 24, 36), bras(g, "#fffaf0", "#4a3a3a", 46, -80, t), patate(g, "#fffaf0", 0, -62, 48, 40, 14), patate(g, "#4a3a3a", -26, -72, 17, 13, 9), patate(g, "#4a3a3a", 28, -48, 14, 17, 9), patate(g, "#ffb3c1", 0, -36, 18, 11, 9), rec(g, "#8a3a2a", -30, -102, 60, 11), patate(g, "#ffd23f", 0, -84, 12, 13, 8)),
    tete: (g) => (patate(g, "#e8d9c4", -36, -48, 7, 15, 7), patate(g, "#e8d9c4", 36, -48, 7, 15, 7), patate(g, "#4a3a3a", -52, -22, 16, 9, 8, 0.3), patate(g, "#4a3a3a", 52, -22, 16, 9, 8), bout(g, "#fffaf0", -34, -44, 34, -46, 40, 10, -38, 12), patate(g, "#4a3a3a", 22, -22, 21, 22, 9)),
    coiffe: (g) => (patate(g, "#ffb3c1", 0, 20, 44, 26, 13), patate(g, "#8a4a5a", -18, 12, 5, 7, 7), patate(g, "#8a4a5a", 18, 12, 5, 7, 7)) },
  pigeon: { nom: "Jean-Pigeon", ton: 1.25, cou: -84, yeux: [[-15, -8, 15], [17, -7, 17]], bouche: [0, 14, 16],
    corps: (g, t) => (trait(g, "#ff7a5a", 6, -12, -22, -13, 0, -24, 2), trait(g, "#ff7a5a", 6, 12, -22, 13, 0, 25, 2), patate(g, "#8f97ab", 0, -52, 40, 36, 13), g.save(), g.translate(-36, -62), g.rotate(0.3 + 0.06 * sin(t * 5)), bout(g, "#6f778c", -10, -10, 12, -8, 6, 40, -16, 34), g.restore(), g.save(), g.translate(36, -62), g.rotate(-0.3), bout(g, "#6f778c", 10, -10, -12, -8, -6, 40, 16, 34), g.restore(), bout(g, "#e2343f", -7, -78, 7, -78, 10, -44, 0, -34, -10, -44)),
    tete: (g) => (patate(g, "#5fb89a", 0, 34, 28, 14, 9), patate(g, "#8f97ab", 0, 0, 38, 38, 12)),
    coiffe: (g) => (bout(g, "#ffb35c", -13, 8, 13, 8, 0, 34), patate(g, "#fff", 0, 6, 11, 6, 8), bout(g, N, -30, -28, 30, -30, 22, -36, 18, -56, -18, -55, -22, -35)) },
  coach: { nom: "Zénon, coach de vie", ton: 1.1, cou: -98, yeux: [[-16, -8, 12], [16, -8, 12]], bouche: [0, 22, 34],
    corps: (g, t) => (pieds(g, "#fff"), rec(g, "#ff5d8f", -26, -34, 21, 30), rec(g, "#ff5d8f", 5, -34, 21, 30), bras(g, "#e08a3c", "#e08a3c", 40, -86, t), bout(g, "#e08a3c", -34, -94, 34, -94, 32, -30, -32, -30), bout(g, "#3ddcc0", -24, -94, -14, -94, -6, -76, 8, -76, 14, -94, 24, -94, 32, -30, -32, -30), mot(g, "OM", 0, -52, "#fff")),
    tete: (g) => (patate(g, "#e08a3c", 0, 0, 42, 48, 13, 0.2), patate(g, "#fff", 0, 21, 22, 9, 9)),
    coiffe: (g) => (bout(g, "#f7e08a", -42, -16, -40, -44, 0, -56, 40, -46, 43, -18, 24, -34, -24, -34), patate(g, "#f7e08a", 0, -64, 14, 13, 8), rec(g, "#ff5d8f", -43, -34, 86, 11), patate(g, "#c06a22", 0, 4, 7, 6, 7)) },
  tonton: { nom: "Tonton Merguez", ton: 0.75, cou: -92, yeux: [[-16, -12, 13], [16, -12, 13]], bouche: [0, 30, 28],
    corps: (g, t) => (pieds(g, "#8a6a3a", 24), rec(g, "#e8d2a0", -30, -30, 24, 26), rec(g, "#e8d2a0", 6, -30, 24, 26), bras(g, "#ff8a6a", "#ff8a6a", 48, -80, t), patate(g, "#5cc9ff", 0, -56, 52, 42, 14), bout(g, "#fff8ea", -28, -86, 28, -86, 38, -18, -38, -18), mot(g, "CHEF", 0, -54, "#e2343f"), g.save(), g.translate(-60, -40), g.rotate(0.2), trait(g, "#8f97ab", 5, 0, 20, 0, -40), patate(g, "#a8432a", 0, -52, 9, 24, 10), trait(g, "#6a2414", 3, -4, -58, 5, -62), trait(g, "#6a2414", 3, -4, -46, 5, -50), g.restore()),
    tete: (g) => (patate(g, "#ff8a6a", 0, 0, 46, 46, 13, 0.1), patate(g, "#ff8a6a", 0, 30, 36, 20, 10)),
    coiffe: (g) => (bout(g, "#fffaf0", -44, -22, -40, -52, 40, -54, 44, -24), bout(g, "#e2343f", 30, -32, 74, -26, 72, -18, 34, -22), patate(g, "#e25a3a", 0, 6, 15, 12, 9), bout(g, "#6b4a2a", -30, 18, 30, 17, 24, 26, -24, 27)) },
} as const satisfies Record<string, Habitant>;
export type Qui = keyof typeof HABITANTS;
export const TOUS = Object.keys(HABITANTS) as Qui[];

export interface Jouer {
  /** Mouth open: it speaks. */
  parle?: boolean;
  /** Runs, or walks: it rocks from one foot to the other. */
  marche?: boolean;
  /** -1 cross or afraid; 1 delighted. */
  joie?: number;
  /** Looks to the other side. */
  tourne?: boolean;
  /** Turned by hand. */
  a?: number;
  /** Squashed, 0..1. */
  plat?: number;
  /** Not there any more: only the shoes. */
  mort?: boolean;
}
/** Somebody, standing on (x, y); s = 1: about two hundred high. */
export function habitant(g: G, qui: Qui, x: number, y: number, s: number, temps: number, o: Jouer = {}) {
  const h: Habitant = HABITANTS[qui], k = TOUS.indexOf(qui), t = saccade(temps + k * 0.37), joie = o.joie ?? 0.3, pas = floor(temps * 8 + k);
  g.save(), g.translate(x, y), g.scale(s * (o.tourne ? -1 : 1), s);
  rond(g, "rgba(30,14,30,.25)", 4, 2, 46, 9);
  g.rotate((o.a ?? 0) + (o.marche ? (pas % 2 ? 0.1 : -0.1) : 0));
  if (o.marche) g.translate(0, pas % 2 ? -9 : 0);
  if (o.plat) g.scale(1 + 0.6 * o.plat, 1 - 0.75 * o.plat);
  miroir = o.tourne ? -1 : 1, g.save(), h.corps(g, o.marche || o.parle ? t : saccade(temps, 2)), g.restore();
  if (!o.mort) {
    const saut = o.parle ? hasard(pas) : 0;
    g.save(), g.translate((hasard(pas + 3) - 0.5) * 3 * (o.parle ? 2 : 0), h.cou - 34 - saut * 11), g.rotate(o.parle ? (hasard(pas + 9) - 0.5) * 0.2 : 0.015 * sin(t * 2 + k));
    h.tete(g, t);
    // Glued on: eyes that look where they want.
    const cligne = hasard(floor(temps * 1.6) + k * 7) > 0.93;
    for (const [i, [ex, ey, r]] of h.yeux.entries()) {
      if (cligne) trait(g, N, 4, ex - r, ey, ex + r, ey);
      else {
        const a = hasard(floor(temps * 0.9) + k) * TAU, d = r * 0.34;
        rond(g, N, ex, ey, r + 2.4), rond(g, "#fff", ex, ey, r), rond(g, N, ex + cos(a) * d, ey + sin(a) * d, r * 0.4), rond(g, "#fff", ex + cos(a) * d + r * 0.12, ey + sin(a) * d - r * 0.14, r * 0.12);
      }
      if (joie < -0.3) bout(g, N, ex - r * 1.1, ey - r * (i ? 0.7 : 1.5), ex + r * 1.1, ey - r * (i ? 1.5 : 0.7), ex + r * 1.1, ey - r * (i ? 1.15 : 0.35), ex - r * 1.1, ey - r * (i ? 0.35 : 1.15));
    }
    // Under the moustache, or over the muzzle.
    if (h.coiffe && qui !== "vache" && qui !== "pigeon") bouche(g, h.bouche, o.parle ? pas : -1, joie), h.coiffe(g, t);
    else h.coiffe?.(g, t), qui === "pigeon" ? o.parle && pas % 2 && bout(g, "#e08a2a", -9, 24, 9, 24, 0, 40) : bouche(g, h.bouche, o.parle ? pas : -1, joie);
    g.restore();
  }
  g.restore();
}
function bouche(g: G, [x, y, w]: Habitant["bouche"], pas: number, joie: number) {
  const k = pas < 0 ? 0 : 1 + floor(hasard(pas * 1.7) * 3.99);
  if (k === 0 || k === 4) {
    g.strokeStyle = N, (g.lineWidth = 5), (g.lineCap = "round"), g.beginPath();
    if (joie < -0.3) g.arc(x, y + w * 0.5, w * 0.6, PI * 1.25, PI * 1.75);
    else g.arc(x, y - w * 0.45, w * 0.7, PI * (0.5 - 0.3 * max(0.2, joie)), PI * (0.5 + 0.3 * max(0.2, joie)));
    g.stroke();
  } else if (k === 1) patate(g, N, x, y, w * 0.34, w * 0.36, 9);
  else if (k === 2) patate(g, N, x, y + 3, w * 0.6, w * 0.5, 11), rond(g, "#ff5d7a", x, y + w * 0.34, w * 0.34, w * 0.16), bout(g, "#fff", x - w * 0.36, y - w * 0.32, x + w * 0.36, y - w * 0.34, x + w * 0.3, y - w * 0.14, x - w * 0.3, y - w * 0.12);
  else bout(g, "#fff", x - w * 0.62, y - w * 0.16, x + w * 0.62, y - w * 0.18, x + w * 0.52, y + w * 0.24, x - w * 0.54, y + w * 0.22), trait(g, N, 2.5, x - w * 0.56, y + 1, x + w * 0.56, y), [-0.3, 0, 0.3].forEach((q) => trait(g, N, 2, x + q * w, y - w * 0.14, x + q * w, y + w * 0.2));
}

// --- Where it happens ----------------------------------------------------------------------------------------
export type Lieu = "terrain" | "place" | "tribunal" | "salle" | "rondpoint" | "cuisine" | "lune" | "champ" | "hopital";
const ciel = (g: G, a: string, b: string) => {
  const m = g.createLinearGradient(0, 0, 0, 640);
  m.addColorStop(0, a), m.addColorStop(1, b), (g.fillStyle = m), g.fillRect(0, 0, 1600, 900);
};
const nuage = (g: G, x: number, y: number, s: number) => (patate(g, "#fff", x, y, 60 * s, 30 * s, 9), patate(g, "#fff", x + 46 * s, y + 8 * s, 44 * s, 24 * s, 9, 1), patate(g, "#fff", x - 46 * s, y + 10 * s, 40 * s, 20 * s, 9, 2));
const colline = (g: G, c: string, y: number, h: number, k: number) => {
  const p = [-10, 910];
  for (let i = 0; i <= 14; i++) p.push((i * 1620) / 14 - 10, y - h * (0.5 + 0.5 * sin(i * 0.9 + k)) - 6 * (i % 2));
  bout(g, c, ...p, 1620, 910);
};
export function maison(g: G, x: number, y: number, w: number, h: number, c: string, toit: string, o: { porte?: string; mot?: string; vitres?: boolean } = {}) {
  bout(g, c, x, y - h, x + w, y - h + 3, x + w + 2, y, x - 2, y);
  bout(g, toit, x - 16, y - h + 6, x + w / 2 - 4, y - h - w * 0.42, x + w + 17, y - h + 8);
  bout(g, o.porte ?? "#7a4a2a", x + w * 0.38, y - 70, x + w * 0.62, y - 71, x + w * 0.62, y, x + w * 0.38, y), rond(g, "#ffd23f", x + w * 0.57, y - 34, 4);
  for (const k of [0.1, 0.68]) for (const v of h > 190 ? [0.42, 0.78] : [0.66]) rec(g, o.vitres === false ? "#1d1a2a" : "#bfe9ff", x + w * k, y - h * v - 20, w * 0.22, 42), trait(g, "#fff8ea", 4, x + w * (k + 0.11), y - h * v - 20, x + w * (k + 0.11), y - h * v + 22), trait(g, "#fff8ea", 4, x + w * k, y - h * v, x + w * (k + 0.22), y - h * v);
  if (o.mot) rec(g, "#fff8ea", x + w * 0.14, y - h * 0.5 - 14, w * 0.72, 32), write(g, o.mot, x + w / 2, y - h * 0.5 + 3, { size: 23, w: w * 0.68, rows: 1, color: N });
}
export const arbre = (g: G, x: number, y: number, s: number) => (rec(g, "#8a5a2a", x - 9 * s, y - 70 * s, 18 * s, 70 * s), patate(g, "#4fae5a", x, y - 104 * s, 46 * s, 50 * s, 10), patate(g, "#6fc96a", x - 10 * s, y - 116 * s, 28 * s, 26 * s, 8));
const PEINT: Record<Lieu, (g: G) => void> = {
  terrain: (g) => {
    ciel(g, "#7fd0ff", "#dff4ff"), patate(g, "#ffe06a", 1360, 130, 66, 66, 16), nuage(g, 260, 140, 1.1), nuage(g, 900, 90, 0.8), nuage(g, 1180, 210, 0.7);
    colline(g, "#8fd07a", 560, 130, 1), colline(g, "#6fbb62", 610, 90, 3);
    bout(g, "#e8d2a4", -10, 660, 1620, 656, 1620, 910, -10, 910);
    for (let i = 0; i < 26; i++) patate(g, "#d9bd86", (i * 263) % 1600, 700 + ((i * 97) % 180), 22, 7, 7, i);
  },
  place: (g) => {
    PEINT.terrain(g);
    // The church, the town hall, the bakery, a house that leans.
    maison(g, 90, 660, 170, 190, "#f0d6a8", "#c25a3a", { mot: "PAIN" }), rec(g, "#e8dcc8", 330, 330, 110, 330), bout(g, "#6b7a9c", 316, 336, 385, 190, 454, 338), trait(g, "#ffd23f", 7, 385, 192, 385, 148), trait(g, "#ffd23f", 7, 370, 164, 400, 164), patate(g, "#fff8ea", 385, 392, 30, 30, 13), trait(g, N, 5, 385, 392, 385, 372), trait(g, N, 5, 385, 392, 398, 398), rec(g, "#7a4a2a", 362, 580, 46, 80);
    maison(g, 1020, 660, 250, 250, "#ffe9b8", "#5c6a8a", { mot: "MAIRIE" }), trait(g, "#8f97ab", 6, 1145, 306, 1145, 230), rec(g, "#2f5fd0", 1147, 232, 22, 40), rec(g, "#fff", 1169, 232, 22, 40), rec(g, "#e2343f", 1191, 232, 22, 40);
    maison(g, 1370, 662, 150, 160, "#d9b3e0", "#8a4a6a"), arbre(g, 560, 664, 1), arbre(g, 920, 660, 0.8);
  },
  rondpoint: (g) => {
    ciel(g, "#9fdcff", "#f4fbff"), nuage(g, 420, 130, 1), nuage(g, 1220, 170, 1.2), colline(g, "#8fd07a", 540, 110, 2);
    maison(g, 60, 560, 130, 120, "#ffd9c2", "#c25a3a"), maison(g, 1420, 560, 130, 120, "#c2e0ff", "#5c6a8a");
    bout(g, "#6b7080", -10, 560, 1620, 556, 1620, 910, -10, 910), patate(g, "#fff8ea", 800, 720, 620, 150, 22), patate(g, "#6fbb62", 800, 712, 596, 140, 22);
    // The town spent everything on this.
    rec(g, "#cfd6de", 720, 470, 160, 200), rec(g, "#e2e8ee", 700, 640, 200, 34), patate(g, "#ffd23f", 800, 420, 90, 66, 14), [[-34, -14], [22, -26], [40, 18], [-14, 22]].forEach(([x, y]) => patate(g, "#e0a81e", 800 + x, 420 + y, 15, 12, 8)), write(g, "Saint-Glinglin", 800, 556, { size: 26, w: 150, color: N });
    for (const x of [330, 1270]) trait(g, "#8f97ab", 9, x, 700, x, 540), patate(g, "#2f5fd0", x, 510, 44, 44, 14), trait(g, "#fff", 8, x - 16, 516, x, 494, x + 18, 516);
  },
  tribunal: (g) => {
    g.fillStyle = "#7a4a2a", g.fillRect(0, 0, 1600, 900);
    for (let i = 0; i < 9; i++) rec(g, i % 2 ? "#8a5832" : "#945f38", i * 180 - 6, -8, 186, 640, 2);
    rec(g, "#fff1d6", 640, 60, 320, 190), write(g, "LIBERTÉ, ÉGALITÉ, FROMAGE", 800, 156, { size: 40, w: 280, rows: 3, color: "#7a2a2a" });
    bout(g, "#5a3018", 480, 360, 1120, 356, 1160, 660, 440, 662), bout(g, "#6b3c20", 440, 340, 1162, 336, 1162, 374, 440, 376), rec(g, "#ffd23f", 760, 440, 80, 14), trait(g, "#ffd23f", 7, 800, 420, 800, 540), trait(g, "#ffd23f", 6, 730, 446, 870, 446), patate(g, "#ffd23f", 730, 500, 30, 12, 8), patate(g, "#ffd23f", 870, 500, 30, 12, 8);
    bout(g, "#c98f5a", -10, 660, 1620, 656, 1620, 910, -10, 910);
    for (let i = 0; i < 10; i++) trait(g, "rgba(90,48,20,.35)", 4, i * 180, 662, i * 210 - 160, 900);
  },
  salle: (g) => {
    g.fillStyle = "#f2e2b8", g.fillRect(0, 0, 1600, 900);
    for (let i = 0; i < 8; i++) rec(g, i % 2 ? "#ead6a2" : "#f6e9c6", i * 204 - 6, -8, 206, 640, 2);
    ["#ff5d8f", "#ffd23f", "#4fd1a5", "#5cc9ff"].forEach((c, k) => { for (let i = 0; i < 6; i++) { const x = 60 + (i * 4 + k) * 64; bout(g, c, x, 58 + 26 * sin((x / 1600) * PI * 3), x + 46, 58 + 26 * sin(((x + 46) / 1600) * PI * 3), x + 22, 118 + 26 * sin((x / 1600) * PI * 3)); } });
    rec(g, "#fff8ea", 560, 170, 480, 100), write(g, "SALLE DES FÊTES", 800, 222, { size: 50, w: 440, rows: 1, color: "#c2426e" });
    bout(g, "#b07a4a", -10, 640, 1620, 636, 1620, 910, -10, 910);
    for (const x of [120, 1180]) rec(g, "#fff", x, 560, 300, 26), rec(g, "#e8eef4", x + 6, 586, 288, 60), [40, 110, 180, 250].forEach((d, i) => patate(g, ["#ffd23f", "#ff8a6a", "#a56bff", "#7be0a6"][i], x + d, 548, 20, 13, 8));
  },
  cuisine: (g) => {
    g.fillStyle = "#cfeee6", g.fillRect(0, 0, 1600, 900);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 20; x++) (x + y) % 2 || rec(g, "#dff7f1", x * 82, y * 82, 78, 78);
    rec(g, "#fff", 1240, 200, 190, 460), trait(g, "#c2d4d4", 6, 1244, 370, 1426, 370), rec(g, "#8fa9b0", 1262, 400, 10, 90), rec(g, "#8fa9b0", 1262, 290, 10, 56);
    rec(g, "#ff9f6a", 160, 500, 620, 160), rec(g, "#fff8ea", 146, 480, 648, 28), rec(g, "#3a3a4a", 470, 540, 150, 104), rec(g, "#5a5a6a", 486, 556, 118, 60), patate(g, "#8f97ab", 540, 462, 54, 26, 10), trait(g, "#8f97ab", 9, 590, 458, 650, 448);
    rec(g, "#7fd0ff", 240, 180, 220, 190), trait(g, "#fff", 10, 350, 180, 350, 370), trait(g, "#fff", 10, 240, 276, 460, 276);
    bout(g, "#e8b98a", -10, 660, 1620, 656, 1620, 910, -10, 910);
  },
  lune: (g) => {
    ciel(g, "#0c0a24", "#2a1f56");
    for (let i = 0; i < 70; i++) patate(g, i % 5 ? "#fff6cf" : "#ffb3cf", (i * 397) % 1600, (i * 173) % 560, i % 7 ? 3 : 7, i % 7 ? 3 : 7, 5, i);
    patate(g, "#5cc9ff", 1280, 190, 100, 100, 18), patate(g, "#6fc96a", 1250, 160, 44, 30, 9), patate(g, "#6fc96a", 1312, 220, 34, 38, 9, 1);
    colline(g, "#b9b3c9", 620, 90, 0.5), bout(g, "#d5d0e2", -10, 660, 1620, 650, 1620, 910, -10, 910);
    [[240, 740, 90], [660, 830, 120], [1140, 730, 76], [1420, 830, 100]].forEach(([x, y, r]) => (patate(g, "#aaa3bd", x, y, r, r * 0.3, 14), patate(g, "#8f88a6", x + 4, y + 5, r * 0.78, r * 0.2, 12)));
  },
  champ: (g) => {
    ciel(g, "#ffd9a0", "#fff4d6"), patate(g, "#ff9f6a", 300, 250, 90, 90, 16), nuage(g, 900, 130, 1.2), colline(g, "#c9d06a", 520, 100, 2.2), colline(g, "#a8c25a", 590, 80, 0.4), arbre(g, 1360, 640, 1.3);
    bout(g, "#8fbf52", -10, 650, 1620, 646, 1620, 910, -10, 910);
    for (let i = 0; i < 40; i++) bout(g, i % 3 ? "#7aa83f" : "#a5d062", (i * 211) % 1600, 700 + ((i * 83) % 190), ((i * 211) % 1600) + 8, 672 + ((i * 83) % 190), ((i * 211) % 1600) + 16, 700 + ((i * 83) % 190));
    for (let i = 0; i < 8; i++) trait(g, "#8a5a2a", 10, i * 230 + 10, 690, i * 230 + 10, 600), trait(g, "#8a5a2a", 6, i * 230 - 100, 630, i * 230 + 130, 626);
  },
  hopital: (g) => {
    g.fillStyle = "#e4f2f4", g.fillRect(0, 0, 1600, 900), rec(g, "#bfe3e0", -10, 420, 1620, 240), rec(g, "#fff", 1080, 130, 260, 200), write(g, "AÏE", 1210, 232, { size: 92, color: "#e2343f" }), rec(g, "#fff", 180, 130, 150, 230);
    ["A", "E Z", "R O T", "P R O U T"].forEach((m, i) => write(g, m, 255, 176 + i * 48, { size: 48 - i * 9, w: 140, rows: 1, color: N }));
    rec(g, "#fff", 460, 540, 420, 70), rec(g, "#cfe0ea", 460, 600, 420, 30), rec(g, "#8f97ab", 480, 630, 12, 60), rec(g, "#8f97ab", 850, 630, 12, 60), patate(g, "#fff", 520, 530, 54, 24, 9), rec(g, "#8f97ab", 452, 470, 12, 150);
    bout(g, "#b9d4d6", -10, 680, 1620, 676, 1620, 910, -10, 910);
  },
};
const FAITS: Partial<Record<Lieu, HTMLCanvasElement>> = {};
export const lieu = (k: Lieu) => (FAITS[k] ??= toileDe(1600, 900, PEINT[k]));

// --- What they carry, throw, and marry -------------------------------------------------------------------------
export const CHOSES = {
  raclette: (g) => (rec(g, "#8a5a2a", -44, -10, 88, 10), bout(g, "#ffd23f", -36, -10, -34, -56, 34, -54, 38, -10), bout(g, "#e0903a", -38, -52, 36, -56, 38, -46, -36, -42), bout(g, "#ffdf6a", -30, -34, -20, 4, -8, -30, 6, 10, 18, -28)),
  soucoupe: (g, t) => (patate(g, "#bfe9ff", 0, -46, 40, 34, 12), patate(g, "#8f97ab", 0, -26, 92, 24, 16), [-60, -20, 20, 60].forEach((x, i) => patate(g, floor(t * 6 + i) % 2 ? "#ffd23f" : "#ff5d8f", x, -24, 9, 7, 7)), patate(g, "#a8e06a", 0, -50, 17, 20, 9), rond(g, N, -7, -52, 5, 7), rond(g, N, 7, -52, 5, 7)),
  trone: (g) => (rec(g, "#fff", -34, -108, 68, 54), rec(g, "#cfd8e2", 12, -100, 14, 7), patate(g, "#fff", 0, -48, 42, 13, 12), bout(g, "#fff", -34, -44, 34, -45, 18, 0, -19, 0)),
  fusee: (g, t) => (bout(g, "#ff9f1c", -16, -10, 16, -10, 4 * (floor(t * 9) % 2), 34 + 12 * (floor(t * 8) % 2)), bout(g, "#e2343f", -46, 0, -24, -56, -20, -8), bout(g, "#e2343f", 46, 0, 24, -56, 20, -8), bout(g, "#fff8ea", -26, -8, -30, -96, 0, -158, 30, -96, 26, -8), bout(g, "#e2343f", -23, -122, 0, -160, 23, -121), patate(g, "#5cc9ff", 0, -84, 15, 15, 11)),
  cercueil: (g) => (bout(g, "#6b3c20", -44, -40, -30, -58, 60, -52, 66, -38, 60, 0, -30, 0), trait(g, "#ffd23f", 5, 6, -44, 6, -12), trait(g, "#ffd23f", 5, -8, -34, 22, -34)),
  coeur: (g) => (patate(g, "#ff3f63", -18, -58, 25, 24, 10), patate(g, "#ff3f63", 18, -58, 25, 24, 10), bout(g, "#ff3f63", -42, -50, 42, -51, 0, -4)),
  bombe: (g, t) => (patate(g, "#2b2733", 0, -40, 40, 40, 14), rec(g, "#5a5566", -10, -92, 20, 16), trait(g, "#c9a27a", 5, 0, -90, 12, -108, 28, -104), patate(g, floor(t * 9) % 2 ? "#ffd23f" : "#ff9f1c", 32, -106, 11, 11, 7)),
  gateau: (g) => (rec(g, "#ffb3cf", -52, -38, 104, 38), rec(g, "#fff6e2", -36, -68, 72, 32), rec(g, "#ff8fb8", -20, -92, 40, 26), trait(g, "#5cc9ff", 5, 0, -92, 0, -114), patate(g, "#ff9f1c", 0, -120, 5, 8, 6)),
  cone: (g) => (rec(g, "#ff7a2a", -34, -9, 68, 9), bout(g, "#ff7a2a", -22, -9, -5, -76, 6, -76, 23, -9), bout(g, "#fff", -16, -34, -11, -52, 12, -52, 16, -34)),
  slip: (g) => (bout(g, "#fff", -46, -46, 46, -48, 40, -22, 14, -4, -14, -4, -41, -22), rec(g, "#5cc9ff", -46, -50, 92, 8), patate(g, "#ff3f63", -14, -28, 6, 6, 7), patate(g, "#ff3f63", 18, -30, 6, 6, 7)),
  tracteur: (g) => (rec(g, "#e2343f", -60, -78, 90, 44), rec(g, "#bfe9ff", 0, -124, 52, 50), rec(g, "#e2343f", -6, -130, 66, 10), trait(g, "#5a5566", 8, -44, -78, -44, -110), patate(g, N, 34, -34, 36, 36, 14), patate(g, "#ffd23f", 34, -34, 15, 15, 10), patate(g, N, -44, -22, 23, 23, 12), patate(g, "#ffd23f", -44, -22, 9, 9, 8)),
  baguette: (g) => (g.save(), g.rotate(-0.5), patate(g, "#d9954e", 0, -40, 15, 74, 14), [-84, -58, -32, -6].forEach((y) => trait(g, "#a8642a", 5, -8, y + 6, 8, y - 6)), g.restore()),
} as const satisfies Record<string, (g: G, t: number) => void>;
export type Truc = keyof typeof CHOSES;
export interface Tableau {
  ou: Lieu;
  /** Who, where across (0..1600), and how. */
  qui: [qui: Qui, x: number, o?: Jouer, s?: number, y?: number][];
  trucs?: [truc: Truc, x: number, y: number, s: number, a?: number][];
}
/** A whole picture, 1600 by 900. */
export function tableau(g: G, k: Tableau, t: number, parle: Qui | null = null) {
  g.drawImage(lieu(k.ou), 0, 0);
  const truc = (devant: boolean) => k.trucs?.forEach(([n, x, y, s, a]) => {
    if (y > 800 !== devant) return;
    g.save(), g.translate(x, y), g.rotate((a ?? 0) + 0.02 * sin(saccade(t) * 3 + x)), g.scale(s, s), CHOSES[n](g, saccade(t)), g.restore();
  });
  truc(false);
  for (const [q, x, o, s, y] of k.qui) habitant(g, q, x, y ?? 800, s ?? 1.75, t, { ...o, parle: parle === q });
  truc(true);
}
