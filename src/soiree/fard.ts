// Make-up: the eyes one gives oneself, what is on the cheeks, and the way one stands.
import { coeur, etoile, INK, o, t } from "./couture";
import { cos, max, PI, sin, TAU, type G } from "./pinceau";

/** `peins`: instead of the plain eye, open; `sur`: over it, whatever it does. Side, place, radius, where it looks, seconds, coat. */
interface Oeil {
  nom: string;
  peins?: (g: G, k: number, x: number, y: number, r: number, l: number, u: number) => void;
  sur?: (g: G, k: number, x: number, y: number, r: number, u: number, poil: string) => void;
}
const iris = (nom: string, a: string, b = a): Oeil => ({ nom, peins: (g, k, x, y, r, l) => {
  o(g, "#fff", x, y, r * 1.5), o(g, k < 0 ? a : b, x + l * 4, y, r * 1.06), o(g, INK, x + l * 5, y, r * 0.58), o(g, "#fff", x + l * 5 + 3, y - r * 0.45, r * 0.34);
} });
const rond = (g: G, x: number, y: number, r: number, l: number) => (o(g, INK, x + l * 5, y, r, r * 1.1), o(g, "#fff", x + l * 5 + 3, y - r * 0.4, r * 0.32));
export const YEUX: Oeil[] = [
  { nom: "D’origine" },
  iris("Bleus", "#3d9bff"), iris("Verts", "#35b86a"), iris("Violets", "#9a5cf0"), iris("Dorés", "#f2a81e"), iris("Vairons", "#3d9bff", "#a8622a"),
  { nom: "Grands cils", sur: (g, k, x, y, r) => [0, 1, 2].forEach((i) => t(g, INK, 4, x + k * r * (0.5 + i * 0.32), y - r * (1.05 - i * 0.3), x + k * r * (0.9 + i * 0.75), y - r * (2.05 - i * 0.5))) },
  { nom: "Manga", peins: (g, _k, x, y, r, l) => (o(g, "#fff", x, y, r * 1.7, r * 2), o(g, "#6a3fd4", x + l * 3, y + 1, r * 1.35, r * 1.7), o(g, INK, x + l * 3, y - 1, r * 0.9, r * 1.15), o(g, "#fff", x + l * 3 + r * 0.45, y - r * 0.8, r * 0.5), o(g, "#fff", x + l * 3 - r * 0.45, y + r * 0.75, r * 0.28)) },
  { nom: "Amour", peins: (g, _k, x, y, r, _l, u) => ((g.fillStyle = "#ff2f5e"), coeur(g, x, y, r * (1.45 + 0.14 * sin(u * 4.4))), o(g, "#fff", x - r * 0.65, y - r * 0.65, r * 0.26)) },
  { nom: "Étoilés", peins: (g, _k, x, y, r, _l, u) => (o(g, INK, x, y, r * 1.45), etoile(g, "#ffd23f", x, y, r * 1.35, 0.2 * sin(u * 2.2))) },
  { nom: "Endormis", sur: (g, _k, x, y, r, _u, poil) => ((g.fillStyle = poil), g.beginPath(), g.arc(x, y, r * 1.75, PI - 0.05, 0.05), g.fill(), t(g, INK, 4, x - r * 1.5, y, x + r * 1.5, y)) },
  { nom: "Fâchés", sur: (g, k, x, y, r) => t(g, INK, 7, x - k * r * 1.5, y - r * 1.15, x + k * r * 1.6, y - r * 2.35) },
  { nom: "Étonnés", peins: (g, _k, x, y, r, l) => (o(g, "#fff", x, y, r * 2), (g.strokeStyle = INK), (g.lineWidth = 3), g.stroke(), o(g, INK, x + l * 7, y, r * 0.52)) },
  { nom: "Monosourcil", sur: (g, k, x, y, r) => t(g, "#3a2014", 9, 0, y - r * 1.75, x, y - r * 2.7, x + k * r * 1.6, y - r * 1.8) },
  { nom: "Hypnose", peins: (g, k, x, y, r, _l, u) => {
    o(g, "#fff", x, y, r * 1.8), (g.strokeStyle = INK), (g.lineWidth = 2.8), g.beginPath();
    for (let i = 0; i < 34; i++) g.lineTo(x + ((r * 1.6 * i) / 33) * cos(i * 0.5 - k * u * 4.4), y + ((r * 1.6 * i) / 33) * sin(i * 0.5 - k * u * 4.4));
    g.stroke();
  } },
  { nom: "K.-O.", peins: (g, _k, x, y, r) => (t(g, INK, 6, x - r, y - r, x + r, y + r), t(g, INK, 6, x + r, y - r, x - r, y + r)) },
  { nom: "De chat", peins: (g, _k, x, y, r, l) => (o(g, "#b6e04a", x, y, r * 1.6, r * 1.35), o(g, INK, x + l * 5, y, r * 0.42, r * 1.25), o(g, "#fff", x + l * 5 + 3, y - r * 0.55, r * 0.26)) },
  { nom: "Fardés", peins: (g, _k, x, y, r, l) => rond(g, x, y, r, l), sur: (g, k, x, y, r) => (g.save(), (g.globalAlpha = 0.8), (g.fillStyle = "#2f8fe0"), g.beginPath(), g.ellipse(x + k * 2, y - r * 0.9, r * 1.9, r * 1.25, -k * 0.25, PI, 0), g.fill(), g.restore(), t(g, INK, 4.5, x - k * r * 1.2, y - r * 0.8, x, y - r * 1.6, x + k * r * 2.2, y - r * 1.5)) },
];
/** On the cheeks: (0, 0) is between the two, `e` is how far they are; up is up. */
export const JOUES: { nom: string; peins: (g: G, e: number, u: number) => void }[] = [
  { nom: "Rien", peins: () => 0 },
  { nom: "Rosies", peins: (g, e) => [-1, 1].forEach((k) => (g.save(), (g.globalAlpha = 0.62), o(g, "#ff5f7e", k * e, 0, 14, 10), g.restore())) },
  { nom: "Poupée", peins: (g, e) => [-1, 1].forEach((k) => (o(g, "#ff3f5e", k * e, 1, 11), o(g, "rgba(255,255,255,.7)", k * e - 4, -3, 3))) },
  { nom: "Taches de rousseur", peins: (g, e) => [-1, 1].forEach((k) => [[-9, -2], [0, -6], [9, -1], [-5, 6], [6, 6]].forEach(([x, y]) => o(g, "#a4501e", k * e + x, y, 2.6))) },
  { nom: "Paillettes", peins: (g, e, u) => [-1, 1].forEach((k) => [[-12, 0], [-1, -8], [10, -2], [1, 6], [-9, 10], [13, 8]].forEach(([x, y], i) => etoile(g, ["#ffe36b", "#ff8fd0", "#8fe6ff"][i % 3], k * e + x, y, 4 + 2.2 * max(0, sin(u * 4.4 + i * 1.7 + k)), i))) },
  { nom: "Larme", peins: (g, e, u) => { const q = (u / (TAU / 2.2)) % 1; o(g, "#5cc4ff", e - 8, -8 + q * 34, 5.5, 8), o(g, "#fff", e - 10, -10 + q * 34, 1.8); } },
  { nom: "Balafre", peins: (g, e) => (t(g, "#b0364a", 4.5, e + 6, -24, e - 4, 16), [-14, -2, 10].forEach((y) => t(g, "#b0364a", 3, e - 6 - y * 0.24, y - 1, e + 8 - y * 0.24, y + 2))) },
  { nom: "Pansement", peins: (g, e) => (g.save(), g.translate(-e, 0), g.rotate(-0.5), (g.fillStyle = "#f4c79c"), g.beginPath(), g.ellipse(0, 0, 20, 8.5, 0, 0, TAU), g.fill(), g.fillRect(-14, -8, 28, 16), (g.fillStyle = "#e3a878"), g.fillRect(-6, -8, 12, 16), [-3, 1].forEach((x) => [-3, 2].forEach((y) => o(g, "#c4865a", x + 1, y, 1.3))), g.restore()) },
  { nom: "Guerre", peins: (g, e) => [-1, 1].forEach((k) => ["#2b1230", "#e2343f"].forEach((c, i) => t(g, c, 7, k * (e - 15), -3 + i * 10, k * (e + 15), -7 + i * 10))) },
  { nom: "Bisou", peins: (g, e) => (g.save(), g.translate(e + 1, 0), g.rotate(0.35), (g.fillStyle = "#e0193f"), g.beginPath(), g.moveTo(-16, -1), g.quadraticCurveTo(-7, -12, 0, -5), g.quadraticCurveTo(7, -12, 16, -1), g.quadraticCurveTo(0, 2, -16, -1), g.fill(), g.beginPath(), g.moveTo(-15, 2), g.quadraticCurveTo(0, 5, 15, 2), g.quadraticCurveTo(0, 18, -15, 2), g.fill(), g.restore()) },
  { nom: "Cœurs", peins: (g, e, u) => [-1, 1].forEach((k) => ((g.fillStyle = "#ff3f78"), coeur(g, k * e, 0, 9.5 + 1.4 * sin(u * 4.4)))) },
  { nom: "Moustaches", peins: (g, e) => [-1, 1].forEach((k) => [-1, 0, 1].forEach((i) => t(g, INK, 3, k * (e - 12), 6 + i * 6, k * (e + 26), 3 + i * 13))) },
  { nom: "Supporter", peins: (g, e) => [-1, 1].forEach((k) => ["#2350c8", "#fff", "#e2343f"].forEach((c, i) => ((g.fillStyle = c), g.fillRect(k * e - 13.5 + i * 9, -8, 9.2, 17)))) },
  { nom: "Éclair", peins: (g, e) => ((g.fillStyle = "#ff3f4f"), g.beginPath(), [[-2, -54], [16, -50], [8, -20], [20, -18], [-8, 26], [-2, -6], [-14, -8]].forEach(([x, y]) => g.lineTo(e + x, y)), g.fill(), (g.strokeStyle = "#ffd23f"), (g.lineWidth = 3), g.closePath(), g.stroke()) },
];
/** Width, height, tilt, and a hop: every movement fits a whole number of times in a breath, or it would jump. */
export const ALLURES: { nom: string; bouge: (u: number) => [x: number, y: number, a?: number, saut?: number] }[] = [
  { nom: "Naturelle", bouge: () => [1, 1] },
  { nom: "Élancée", bouge: () => [0.84, 1.12] },
  { nom: "Trapue", bouge: () => [1.18, 0.84] },
  { nom: "Grosse tête", bouge: () => [1.17, 1.17] },
  { nom: "Mini", bouge: () => [0.7, 0.7] },
  { nom: "Penchée", bouge: () => [1, 1, 0.24] },
  { nom: "Gélatine", bouge: (u) => [1 + 0.09 * sin(u * 4.4), 1 - 0.09 * sin(u * 4.4)] },
  { nom: "Danseuse", bouge: (u) => [1, 1, 0.17 * sin(u * 2.2), -5 * Math.abs(sin(u * 2.2))] },
  { nom: "Survoltée", bouge: (u) => [1 - 0.05 * sin(u * 8.8), 1 + 0.05 * sin(u * 8.8), 0, -11 * Math.abs(sin(u * 4.4))] },
];

