// The wardrobe: a coat, a hat, glasses, something in the mouth, something round the neck, and what is behind.
import { b, BAINS, BLANC, coeur, dome, etoile, f, INK, NOIR, o, OR, q, ROUGE, t, trempe } from "./couture";
import { ALLURES, JOUES, YEUX } from "./fard";
import { abs, cos, disc, lerp, max, min, PI, sin, TAU, type G } from "./pinceau";
import type { Tete } from "./mots-tetes";

/** One number for each shelf (0: nothing), and the name one gives oneself. */
export interface Look {
  /** Coat, background, hat, glasses, mouth, neck. */
  l: [number, number, number, number, number, number];
  /** Eyes, cheeks, and how one stands. */
  p?: [number, number, number];
  /** The dye of the hat, the glasses, the mouth and the neck. */
  c?: [number, number, number, number];
  nom?: string;
}
export const RAYONS = ["Pelage", "Fond", "Chapeau", "Lunettes", "Bouche", "Cou", "Yeux", "Joues", "Allure"] as const;
export const NU: Look = { l: [0, 0, 0, 0, 0, 0] };
export const LONG_NOM = 12;
/** What each of you wears, by head: the wall and the telephones draw from the same drawer. */
export const LOOKS: Partial<Record<Tete, Look>> = {};

// --- The coat --------------------------------------------------------------------------------------------------
/** A tile, twice as fine as it is shown. */
function tuile(n: number, fond: string, peins: (g: G) => void) {
  let p: CanvasPattern | null = null;
  return (g: G) => {
    if (p) return p;
    const c = document.createElement("canvas");
    c.width = c.height = n * 2;
    const q = c.getContext("2d")!;
    q.scale(2, 2), (q.fillStyle = fond), q.fillRect(0, 0, n, n), peins(q);
    p = g.createPattern(c, "repeat")!;
    p.setTransform?.(new DOMMatrix().scale(0.5));
    return p;
  };
}
const tache = (g: G, n: number, x: number, y: number, rx: number, ry: number, a = 0) => {
  // Across the edges, or one sees where it was cut.
  for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) disc(g, x + dx, y + dy, rx, ry, a), g.fill();
};
/** Name, plain colour, darker one, and what is printed on it. */
export const PELAGES: { nom: string; c: string; f: string; motif?: (g: G) => CanvasPattern }[] = [
  { nom: "Naturel", c: "", f: "" },
  { nom: "Rose bonbon", c: "#ff8fb8", f: "#c94a7c" },
  { nom: "Turquoise", c: "#4fd8cf", f: "#1f8f8a" },
  { nom: "Violet", c: "#a77bff", f: "#6a3fc4" },
  { nom: "Menthe", c: "#9be8a8", f: "#4b9c63" },
  { nom: "Feu", c: "#ff6a3d", f: "#b5301a" },
  { nom: "Bleu nuit", c: "#4460c9", f: "#24357f" },
  { nom: "Charbon", c: "#5a5566", f: "#2f2b38" },
  { nom: "Neige", c: "#f7f4ff", f: "#b8b2cc" },
  { nom: "Léopard", c: "#f2b84b", f: "#9c5f1a", motif: tuile(46, "#f2b84b", (g) => {
    for (const [x, y, r] of [[9, 10, 6], [32, 7, 5], [21, 25, 7], [40, 29, 5.5], [8, 38, 5.5], [30, 42, 5]]) (g.fillStyle = "#5c3310"), tache(g, 46, x, y, r, r * 0.85, x), (g.fillStyle = "#c9812b"), tache(g, 46, x, y, r * 0.5, r * 0.42, x);
  }) },
  { nom: "Zèbre", c: "#f7f4ee", f: "#2b2733", motif: tuile(40, "#f7f4ee", (g) => {
    g.strokeStyle = "#2b2733", (g.lineWidth = 6.5);
    for (let i = -1; i < 4; i++) g.beginPath(), g.moveTo(-4, i * 13.33 + 4), g.bezierCurveTo(10, i * 13.33 - 5, 26, i * 13.33 + 13, 44, i * 13.33 + 4), g.stroke();
  }) },
  { nom: "Vache", c: "#fbf7ef", f: "#6b5c55", motif: tuile(64, "#fbf7ef", (g) => {
    g.fillStyle = "#3a302f";
    for (const [x, y, r] of [[13, 13, 12], [22, 19, 8], [48, 36, 13], [40, 44, 9], [12, 52, 8], [54, 6, 7]]) tache(g, 64, x, y, r, r * 0.78, x);
  }) },
  { nom: "Écossais", c: "#c93440", f: "#6d1420", motif: tuile(36, "#c93440", (g) => {
    g.fillStyle = "rgba(20,40,90,.55)", g.fillRect(4, 0, 11, 36), g.fillRect(0, 4, 36, 11);
    g.fillStyle = "rgba(255,226,120,.85)", g.fillRect(24, 0, 2, 36), g.fillRect(0, 24, 36, 2);
    g.fillStyle = "rgba(255,255,255,.5)", g.fillRect(9, 0, 1.4, 36), g.fillRect(0, 9, 36, 1.4);
  }) },
  { nom: "Galaxie", c: "#5a3a9e", f: "#241250", motif: tuile(70, "#2a1660", (g) => {
    for (const [x, y, r, c] of [[18, 20, 24, "rgba(255,90,190,.34)"], [50, 48, 26, "rgba(70,170,255,.34)"], [56, 12, 14, "rgba(170,110,255,.5)"]] as const) (g.fillStyle = c), tache(g, 70, x, y, r, r * 0.7, 0.5);
    g.fillStyle = "#fff";
    for (let i = 0; i < 19; i++) disc(g, (i * 37) % 70, (i * 53) % 70, i % 5 ? 0.9 : 1.9), g.fill();
  }) },
  { nom: "Arc-en-ciel", c: "#ff8f5a", f: "#7a3fb0", motif: tuile(72, "#ff5d8f", (g) => {
    ["#ff5d6c", "#ff9f3d", "#ffd84a", "#5fd38a", "#53a8ff", "#a673ff"].forEach((c, i) => ((g.fillStyle = c), g.fillRect(0, i * 12, 72, 12.5)));
  }) },
  { nom: "Pastèque", c: "#4fb45c", f: "#1f6b34", motif: tuile(34, "#5cc46a", (g) => {
    g.strokeStyle = "#247a3c", (g.lineWidth = 8), g.beginPath(), g.moveTo(17, -4), g.bezierCurveTo(9, 8, 27, 14, 17, 17), g.bezierCurveTo(9, 24, 25, 28, 17, 38), g.stroke();
  }) },
  { nom: "Plaqué or", c: "#ffcf45", f: "#b97d10", motif: tuile(120, "#ffcf45", (g) => {
    const q = g.createLinearGradient(0, 0, 120, 120);
    [["0", "#ffcf45"], [".2", "#fff6c8"], [".34", "#ffc22e"], [".6", "#d9930f"], [".8", "#ffe58a"], ["1", "#ffcf45"]].forEach(([k, c]) => q.addColorStop(Number(k), c));
    g.fillStyle = q, g.fillRect(0, 0, 120, 120);
  }) },
  { nom: "Citron", c: "#ffe04a", f: "#c99a0c" },
  { nom: "Chocolat", c: "#7b4a2d", f: "#4a2714" },
  { nom: "Tigre", c: "#ff9a3c", f: "#8a3f0c", motif: tuile(52, "#ff9a3c", (g) => {
    g.fillStyle = "#3a1a10";
    for (const [x, y, s] of [[0, 8, 1], [52, 8, 1], [26, 24, -1], [0, 40, 1], [52, 40, 1]]) g.beginPath(), g.moveTo(x - 17, y), g.quadraticCurveTo(x, y + s * 9 - 5, x + 17, y), g.quadraticCurveTo(x, y + s * 9 + 4, x - 17, y), g.fill();
  }) },
  { nom: "Dalmatien", c: "#fdfbf7", f: "#8d8794", motif: tuile(58, "#fdfbf7", (g) => {
    g.fillStyle = "#241c28";
    for (const [x, y, r] of [[10, 9, 5], [33, 14, 7], [50, 30, 4.5], [20, 33, 6], [40, 47, 6], [6, 50, 4.5], [24, 54, 3]]) tache(g, 58, x, y, r, r * 0.9, x);
  }) },
  { nom: "Camo", c: "#7d9150", f: "#3e4a26", motif: tuile(66, "#8fa35c", (g) => {
    for (const [x, y, r, c] of [[14, 14, 15, "#56682f"], [46, 24, 13, "#3b4622"], [22, 46, 14, "#c2b27a"], [55, 55, 13, "#56682f"], [38, 4, 9, "#c2b27a"], [4, 34, 8, "#3b4622"]] as const) (g.fillStyle = c), tache(g, 66, x, y, r, r * 0.6, x), tache(g, 66, x + 6, y + 6, r * 0.6, r * 0.5, y);
  }) },
  { nom: "Fraise", c: "#f0384f", f: "#8f1228", motif: tuile(34, "#f0384f", (g) => {
    g.fillStyle = "#ffe08a";
    for (const [x, y] of [[8, 8], [25, 25]]) tache(g, 34, x, y, 2.6, 4.2);
  }) },
  { nom: "Damier", c: "#f7f4ff", f: "#2b2733", motif: tuile(32, "#f7f4ff", (g) => ((g.fillStyle = "#2b2733"), g.fillRect(0, 0, 16, 16), g.fillRect(16, 16, 16, 16))) },
  { nom: "Jean", c: "#4d74b8", f: "#26406f", motif: tuile(48, "#4d74b8", (g) => {
    g.strokeStyle = "rgba(255,255,255,.14)", (g.lineWidth = 1.2);
    for (let i = -48; i < 48; i += 4) g.beginPath(), g.moveTo(i, 48), g.lineTo(i + 48, 0), g.stroke();
    g.strokeStyle = "#f2b04a", (g.lineWidth = 2), g.setLineDash([5, 3]), g.beginPath(), g.moveTo(0, 24), g.lineTo(48, 24), g.stroke(), g.setLineDash([]);
  }) },
];
/** Behind the head. */
export const FONDS: { nom: string; c: string; peins?: (g: G) => void }[] = [
  { nom: "D’origine", c: "" },
  { nom: "Bonbon", c: "#ff7fae" }, { nom: "Citron", c: "#ffd84a" }, { nom: "Lagon", c: "#4fc7ff" }, { nom: "Pomme", c: "#8fdc6a" }, { nom: "Prune", c: "#8a5cf0" }, { nom: "Nuit", c: "#2b2350", peins: (g) => {
    g.fillStyle = "#fff6cf";
    for (let i = 0; i < 16; i++) disc(g, ((i * 61) % 190) - 95, ((i * 47) % 170) - 90, i % 4 ? 2 : 4), g.fill();
    disc(g, 54, -52, 17), g.fill(), (g.fillStyle = "#2b2350"), disc(g, 46, -56, 15), g.fill();
  } },
  { nom: "Vedette", c: "#ff9f1c", peins: (g) => {
    g.fillStyle = "#ffe08a", g.beginPath();
    for (let i = 0; i < 10; i++) g.moveTo(0, 0), g.lineTo(130 * cos((i * TAU) / 10), 130 * sin((i * TAU) / 10)), g.lineTo(130 * cos((i * TAU) / 10 + 0.31), 130 * sin((i * TAU) / 10 + 0.31));
    g.fill();
  } },
  { nom: "Disco", c: "#3a1f70", peins: (g) => {
    const l = ["#ff4fa0", "#ffd23f", "#4fd1ff", "#7be07a", "#a56bff"];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) (g.fillStyle = l[(x * 3 + y * 2 + ((x * y) % 3)) % 5]), g.fillRect(-100 + x * 25, -100 + y * 25, 23, 23);
  } },
  { nom: "Cœurs", c: "#ff5d8f", peins: (g) => {
    g.fillStyle = "#ffc4d8";
    for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) coeur(g, -92 + x * 38 + (y % 2) * 19, -84 + y * 42, 11);
  } },
  { nom: "Plage", c: "#7fdcff", peins: (g) => {
    g.fillStyle = "#ffd84a", disc(g, 48, -52, 22), g.fill(), (g.fillStyle = "#2fa8d8"), g.fillRect(-100, 10, 200, 40), (g.fillStyle = "#ffe3a3"), g.fillRect(-100, 46, 200, 60);
  } },
  { nom: "Enfer", c: "#7a1420", peins: (g) => {
    for (const [c, h, k] of [["#ff5a2a", 120, 0], ["#ffb52e", 74, 0.5]] as const) for (let i = -1; i < 8; i++) {
      const x = -104 + (i + k) * 30, y = 100 - h * (i % 2 ? 1 : 0.72);
      g.fillStyle = c, g.beginPath(), g.moveTo(x - 24, 104), g.bezierCurveTo(x - 26, 70, x + 4, 100 - h * 0.45, x - 4, y), g.bezierCurveTo(x + 22, 100 - h * 0.6, x + 26, 70, x + 24, 104), g.fill();
    }
  } },
  { nom: "Couchant", c: "#ff8a5c", peins: (g) => {
    ["#5a2a7a", "#a83a7a", "#e8567a", "#ff8a5c", "#ffc06a"].forEach((c, i) => ((g.fillStyle = c), g.fillRect(-100, -100 + i * 32, 200, 33))), (g.fillStyle = "#fff0b0"), disc(g, 0, 30, 46), g.fill(), (g.fillStyle = "#3a1a5a"), g.fillRect(-100, 44, 200, 60);
  } },
  { nom: "Jungle", c: "#1f7a4a", peins: (g) => {
    for (let i = 0; i < 11; i++) g.save(), g.translate(98 * cos((i * TAU) / 11), 98 * sin((i * TAU) / 11)), g.rotate((i * TAU) / 11 + PI / 2), (g.fillStyle = i % 2 ? "#35b86a" : "#8fdc6a"), disc(g, 0, 16, 15, 46), g.fill(), (g.strokeStyle = "#14563a"), (g.lineWidth = 3), g.beginPath(), g.moveTo(0, -24), g.lineTo(0, 56), g.stroke(), g.restore();
  } },
  { nom: "Flocons", c: "#8fc8f2", peins: (g) => {
    g.strokeStyle = "#fff", (g.lineWidth = 3.4);
    for (const [x, y, r] of [[-62, -46, 15], [56, -58, 18], [-20, -82, 10], [78, 4, 11], [-84, 14, 12], [14, -44, 8]]) for (let i = 0; i < 3; i++) g.beginPath(), g.moveTo(x - r * cos((i * PI) / 3), y - r * sin((i * PI) / 3)), g.lineTo(x + r * cos((i * PI) / 3), y + r * sin((i * PI) / 3)), g.stroke();
  } },
  { nom: "Cible", c: "#fffaf0", peins: (g) => [96, 74, 52, 30].forEach((r, i) => ((g.fillStyle = i % 2 ? "#fffaf0" : "#e2343f"), disc(g, 0, 0, r), g.fill())) },
  { nom: "Nuages", c: "#7cc6ff", peins: (g) => {
    g.fillStyle = "#fff";
    for (const [x, y, s] of [[-56, -52, 1], [58, -34, 1.2], [-74, 24, 0.9], [4, -86, 0.7]]) disc(g, x, y, 24 * s, 14 * s), g.fill(), disc(g, x - 10 * s, y - 9 * s, 13 * s), g.fill(), disc(g, x + 9 * s, y - 6 * s, 11 * s), g.fill();
  } },
  { nom: "Laser", c: "#1a0b38", peins: (g) => {
    ["#ff3fa0", "#3fd8ff", "#8dff5a", "#ffd23f"].forEach((c, i) => ((g.strokeStyle = c), (g.lineWidth = 5), g.beginPath(), g.moveTo(-110 + i * 70, 110), g.lineTo(90 - i * 62, -110), g.stroke()));
  } },
];
// --- What one puts on --------------------------------------------------------------------------------------------
type Piece = { nom: string; peins: (g: G, u: number) => void };
const RIEN: Piece = { nom: "Rien", peins: () => 0 };
/** Drawn on a head 112 wide: (0, 0) is the middle of its forehead, up is up. */
export const CHAPEAUX: Piece[] = [
  RIEN,
  { nom: "Haut-de-forme", peins: (g) => (o(g, INK, 0, 0, 72, 11), f(g, INK, -42, 0, -47, -70, 47, -70, 42, 0), o(g, "#4a2a55", 0, -70, 47, 8), f(g, ROUGE, -43, -8, -44.5, -24, 44.5, -24, 43, -8)) },
  { nom: "Béret", peins: (g) => (o(g, "#25408f", 6, -16, 66, 24, -0.12), o(g, "#1a2f6e", 0, 0, 50, 8), t(g, "#25408f", 6, 10, -38, 14, -52), o(g, "rgba(255,255,255,.16)", -20, -24, 24, 7, -0.3)) },
  { nom: "Couronne", peins: (g) => (f(g, OR, -46, 2, -54, -48, -26, -24, 0, -62, 26, -24, 54, -48, 46, 2), f(g, "#e79a00", -46, 2, -47, -9, 47, -9, 46, 2), o(g, ROUGE, 0, -18, 7), o(g, "#3d8bff", -27, -14, 5), o(g, "#22c27a", 27, -14, 5), [[-54, -48], [0, -62], [54, -48]].forEach(([x, y]) => o(g, "#fff3b8", x, y, 6))) },
  { nom: "Bob", peins: (g) => (f(g, "#ff9f1c", -40, 0, -32, -42, 32, -42, 40, 0), f(g, "#ffb84d", -72, 14, -42, -8, 42, -8, 72, 14), o(g, "#ffb84d", 0, 12, 70, 9), o(g, "#ff9f1c", 0, -42, 32, 8), t(g, "#e07d00", 3, -40, -8, 40, -8)) },
  { nom: "Casquette", peins: (g) => (dome(g, "#e2343f", 56, 44, 4), b(g, "#a81826", -56, -2, 112, 12, 6), o(g, "#a81826", 0, -40, 6, 4), (g.fillStyle = q("#ffe1c4")), g.beginPath(), g.ellipse(0, 2, 20, 17, 0, PI, 0), g.fill(), t(g, "#fff", 4, -19, 1, 19, 1)) },
  { nom: "Cow-boy", peins: (g) => (g.fillStyle = q("#9c5a28"), g.beginPath(), g.moveTo(-84, -20), g.quadraticCurveTo(-60, 16, 0, 12), g.quadraticCurveTo(60, 16, 84, -20), g.quadraticCurveTo(50, 0, 0, 0), g.quadraticCurveTo(-50, 0, -84, -20), g.fill(), g.beginPath(), g.moveTo(-40, 4), g.quadraticCurveTo(-46, -62, -18, -56), g.quadraticCurveTo(0, -44, 18, -56), g.quadraticCurveTo(46, -62, 40, 4), g.fill(), t(g, "#5c3112", 8, -40, -6, 0, 2, 40, -6), o(g, OR, 0, -3, 6)) },
  { nom: "Bonnet à pompon", peins: (g, u) => (dome(g, "#2ec4a6", 58, 62, 2), b(g, BLANC, -62, -10, 124, 21, 10), [-36, -12, 12, 36].forEach((x) => t(g, "#1f8f79", 5, x, -14, x * 0.7, -44)), o(g, BLANC, 3 * sin(u * 3), -64, 17)) },
  { nom: "Toque", peins: (g) => ([[-30, -52, 24], [0, -62, 28], [30, -52, 24], [0, -44, 30]].forEach(([x, y, r]) => o(g, BLANC, x, y, r)), b(g, "#fff", -44, -42, 88, 44, 6), [-22, 0, 22].forEach((x) => t(g, "#d8d0c4", 3, x, -34, x, -8))) },
  { nom: "Casque de chantier", peins: (g) => (dome(g, "#ffc531", 58, 54, 0), b(g, "#e79a00", -66, -5, 132, 11, 5), b(g, "#ffde80", -9, -56, 18, 54, 8), o(g, "#fff", 0, -22, 11), f(g, "#e2343f", 0, -31, 9, -15, -9, -15)) },
  { nom: "Charlotte", peins: (g) => (dome(g, "#bfe8ff", 66, 60, 2), [...Array(9)].forEach((_, i) => o(g, "#e8f7ff", -62 + i * 15.5, 2, 10)), [[-28, -26], [6, -42], [32, -20], [-2, -14]].forEach(([x, y]) => o(g, "#ff9fc4", x, y, 7))) },
  { nom: "Cornes d’Astérion", peins: (g) => [-1, 1].forEach((k) => ((g.fillStyle = q("#fff1d6")), g.beginPath(), g.moveTo(k * 26, 6), g.bezierCurveTo(k * 88, 0, k * 92, -46, k * 66, -76), g.bezierCurveTo(k * 72, -42, k * 50, -26, k * 22, -22), g.fill(), t(g, "#c9a56a", 4, k * 44, 0, k * 50, -22), t(g, "#c9a56a", 4, k * 60, -10, k * 60, -32), o(g, "#6b3f22", k * 26, -6, 9, 15))) },
  { nom: "Hélice", peins: (g, u) => (dome(g, "#3d8bff", 54, 42, 2), [["#ffd23f", -36], ["#e2343f", 0], ["#22c27a", 36]].forEach(([c, x]) => ((g.fillStyle = q(c as string)), g.beginPath(), g.ellipse((x as number) * 0.55, 2, 11, 42, 0, PI, 0), g.fill())), b(g, "#24357f", -56, -4, 112, 10, 5), t(g, INK, 5, 0, -40, 0, -56), o(g, ROUGE, 0, -58, 44 * max(0.12, abs(cos(u * 9))), 6), o(g, OR, 0, -58, 6)) },
  { nom: "Afro disco", peins: (g) => (g.fillStyle = q("#5c2f7a"), [...Array(11)].forEach((_, i) => (disc(g, 66 * cos(PI + (i * PI) / 10), 2 + 62 * sin(PI + (i * PI) / 10), 25), g.fill())), dome(g, "#5c2f7a", 70, 66, 6), t(g, OR, 9, -58, -6, 0, -26, 58, -6)) },
  { nom: "Slip", peins: (g) => (f(g, BLANC, -60, 2, -56, -22, 56, -22, 60, 2, 22, 2, 14, -58, -14, -58, -22, 2), dome(g, BLANC, 46, 58, -6), b(g, "#ff5d8f", -60, -6, 120, 11, 5), [[-20, -30], [18, -36], [0, -48]].forEach(([x, y]) => ((g.fillStyle = q("#ff5d8f")), coeur(g, x, y, 7)))) },
  { nom: "Entonnoir", peins: (g) => (f(g, "#c9d3de", -50, 2, 50, 2, 9, -46, 7, -84, -7, -84, -9, -46), f(g, "#eef4f8", -34, 2, -18, 2, -4, -46, -4, -84, -7, -84, -9, -46), o(g, "#9fb0c0", 0, 2, 50, 7)) },
  { nom: "Cône de chantier", peins: (g) => (b(g, "#c9461a", -52, -4, 104, 13, 4), f(g, "#ff7a2a", -36, -2, 36, -2, 8, -88, -8, -88), f(g, "#fff", -27, -28, 27, -28, 20, -50, -20, -50)) },
  { nom: "Lapin", peins: (g, u) => (t(g, INK, 6, -54, 2, 0, -24, 54, 2), [-1, 1].forEach((k) => (o(g, BLANC, k * 24 + 2 * sin(u * 2), -56, 14, 40, k * 0.16), o(g, "#ffb3c8", k * 24 + 2 * sin(u * 2), -54, 7, 30, k * 0.16)))) },
  { nom: "Auréole", peins: (g, u) => ((g.globalAlpha = 0.35), t(g, "#fff3b8", 1, 0, 0, 0, 0), (g.strokeStyle = q("#fff3b8")), (g.lineWidth = 17), disc(g, 0, -46 + 3 * sin(u * 2), 44, 12), g.stroke(), (g.globalAlpha = 1), (g.strokeStyle = q(OR)), (g.lineWidth = 8), disc(g, 0, -46 + 3 * sin(u * 2), 44, 12), g.stroke()) },
  { nom: "Sorcier", peins: (g) => (g.fillStyle = q("#4a2f9e"), g.beginPath(), g.moveTo(-46, 0), g.lineTo(-10, -84), g.quadraticCurveTo(14, -112, 44, -84), g.quadraticCurveTo(18, -88, 16, -70), g.lineTo(46, 0), g.fill(), o(g, "#3a2280", 0, 0, 78, 12), f(g, OR, -44, -6, -39, -20, 40, -20, 44, -6), [[-6, -44], [14, -34], [2, -70]].forEach(([x, y]) => o(g, "#ffe36b", x, y, 4.5))) },
  { nom: "Camembert", peins: (g) => (o(g, "#d8b06a", 0, 0, 58, 13), b(g, "#f7ecd0", -58, -26, 116, 27, 6), o(g, "#fffdf2", 0, -26, 58, 13), f(g, "#ffe08a", 0, -26, 58, -26, 42, -17, 42, 9, 0, -2), t(g, "#e2d3a4", 3, -34, -24, -10, -30)) },
  { nom: "Baguette", peins: (g) => (g.save(), g.rotate(-0.1), b(g, "#a8641f", -96, -26, 192, 32, 16), b(g, "#e0a04a", -93, -25, 186, 25, 13), [-60, -26, 8, 42].forEach((x) => t(g, "#fbe0a8", 7, x, -4, x + 22, -20)), g.restore()) },
  { nom: "Ananas", peins: (g) => (o(g, "#f0a92c", 0, -30, 36, 36), [-20, 0, 20].forEach((x) => (t(g, "#b36f0c", 3, x - 14, -6, x + 14, -56), t(g, "#b36f0c", 3, x + 14, -6, x - 14, -56))), [-2, -1, 0, 1, 2].forEach((k) => f(g, k % 2 ? "#2f8f4a" : "#3fb862", k * 5 - 7, -58, k * 17, -104 + abs(k) * 11, k * 5 + 7, -58))) },
  { nom: "Poulpe", peins: (g, u) => (dome(g, "#ff6a8a", 44, 62, -4), [-2, -1, 0, 1, 2].forEach((k) => t(g, "#ff6a8a", 13, k * 18, -8, k * 25 + 5 * sin(u * 3 + k), 8, k * 31, 15 + 5 * sin(u * 3 + k))), [-1, 1].forEach((k) => (o(g, "#fff", k * 15, -34, 10), o(g, INK, k * 15 + 2, -33, 5)))) },
  { nom: "Lampe de bureau", peins: (g) => (f(g, "#1f8a5a", -20, -58, 20, -58, 58, 2, -58, 2), f(g, "#3fb87e", -14, -58, -4, -58, -26, 2, -46, 2), o(g, "#fff3a8", 0, 2, 58, 9), t(g, OR, 3, 30, 4, 32, 26), o(g, OR, 32, 28, 4)) },
  { nom: "Viking", peins: (g) => (dome(g, "#b9c3cf", 57, 56, 2), b(g, "#d99a3a", -61, -8, 122, 14, 6), b(g, "#d99a3a", -7, -54, 14, 54, 5), [-1, 1].forEach((k) => (o(g, "#d99a3a", k * 54, -16, 13), (g.fillStyle = q("#fff1d6")), g.beginPath(), g.moveTo(k * 52, -8), g.bezierCurveTo(k * 92, -12, k * 98, -48, k * 84, -76), g.bezierCurveTo(k * 82, -46, k * 72, -32, k * 50, -26), g.fill())), [-36, 36].forEach((x) => o(g, "#fff3cf", x, -1, 4))) },
  { nom: "Chapeau de paille", peins: (g) => (o(g, "#d9a53e", 0, 2, 94, 17), o(g, "#f2cc6b", 0, -2, 94, 16), dome(g, "#f2cc6b", 48, 50, -4), b(g, "#e2343f", -48, -18, 96, 14, 3), [-30, -10, 10, 30].forEach((x) => t(g, "#d9a53e", 2.5, x, -20, x * 0.7, -46)), [-70, -44, 44, 70].forEach((x) => t(g, "#d9a53e", 2.5, x, -8, x * 1.1, 4))) },
  { nom: "Crête", peins: (g) => ([-3, -2, -1, 0, 1, 2, 3].forEach((k) => f(g, k % 2 ? "#ff3f8f" : "#c41f68", k * 11 - 12, 2, k * 19, -78 + abs(k) * 11, k * 11 + 12, 2)), b(g, "#8f1149", -42, -4, 84, 10, 5)) },
  { nom: "Casque audio", peins: (g) => ((g.strokeStyle = q("#3a3550")), (g.lineWidth = 13), g.beginPath(), g.arc(0, 26, 66, PI + 0.2, -0.2), g.stroke(), (g.strokeStyle = q("#ff5d8f")), (g.lineWidth = 4), g.beginPath(), g.arc(0, 26, 66, PI + 0.5, -0.5), g.stroke(), [-1, 1].forEach((k) => (b(g, "#3a3550", k * 66 - 14, 6, 28, 46, 12), b(g, "#ff5d8f", k * 73 - 6, 13, 12, 32, 6)))) },
  { nom: "Ventouse", peins: (g, u) => (g.save(), g.rotate(0.1 * sin(u * 2.2)), b(g, "#e0a04a", -5, -104, 10, 74, 5), b(g, "#a8641f", 1, -104, 4, 74, 2), dome(g, "#d8313c", 36, 36, 0), b(g, "#a81826", -40, -6, 80, 11, 5), g.restore()) },
  { nom: "Bigoudis", peins: (g) => ([[-42, -8, -0.5], [0, -14, 0], [42, -8, 0.5], [-22, -36, -0.2], [22, -36, 0.2]].forEach(([x, y, a]) => (g.save(), g.translate(x, y), g.rotate(a), b(g, "#ff9fc4", -20, -13, 40, 26, 11), [-10, 0, 10].forEach((d) => t(g, "#d9567f", 3, d, -11, d, 11)), b(g, "#ffd9e6", -16, -10, 32, 6, 3), g.restore()))) },
  { nom: "Gâteau", peins: (g, u) => (b(g, "#ff8fb8", -46, -34, 92, 38, 8), b(g, "#fff1d6", -46, -40, 92, 17, 8), [-34, -12, 10, 32].forEach((x, i) => o(g, "#fff1d6", x, -22, 9, 9 + (i % 2) * 5)), [-28, 0, 28].forEach((x, i) => (b(g, ["#3d8bff", "#ffd23f", "#35b86a"][i], x - 4, -66, 8, 28, 3), o(g, "#ff9f1c", x + sin(u * 4.4 + i), -75, 6, 10), o(g, "#fff3a8", x, -72, 3, 5)))) },
  { nom: "Oreilles de chat", peins: (g) => (t(g, INK, 6, -54, 2, 0, -22, 54, 2), [-1, 1].forEach((k) => (f(g, "#3a3047", k * 50, -4, k * 46, -60, k * 10, -14), f(g, "#ff9fc4", k * 44, -14, k * 41, -44, k * 20, -18)))) },
  { nom: "Nid", peins: (g, u) => (o(g, "#7a4a22", 0, -4, 54, 18), [-40, -24, -8, 8, 24, 40].forEach((x, i) => (t(g, "#b97a3c", 4, x - 16, -12 + (i % 2) * 9, x + 16, 2 - (i % 2) * 9), t(g, "#5c3515", 3, x - 12, 4, x + 13, -10))), o(g, "#ffd84a", 0, -34 + 3 * sin(u * 4.4), 23, 21), f(g, "#ff8f2e", -6, -34 + 3 * sin(u * 4.4), 6, -34 + 3 * sin(u * 4.4), 0, -23 + 3 * sin(u * 4.4)), [-1, 1].forEach((k) => o(g, NOIR, k * 9, -40 + 3 * sin(u * 4.4), 3)), b(g, "#94602c", -46, -14, 92, 16, 8)) },
  { nom: "Couronne de fleurs", peins: (g) => (t(g, "#3f9e55", 9, -56, 4, 0, -28, 56, 4), [-2, -1, 0, 1, 2].forEach((k) => ([0, 1, 2, 3, 4].forEach((n) => o(g, ["#ff6fa5", "#fff", "#ffb03a", "#fff", "#ff6fa5"][k + 2], k * 25 + 10 * cos(n * 1.257), -14 + k * k * 4 + 10 * sin(n * 1.257), 8)), o(g, "#ffd23f", k * 25, -14 + k * k * 4, 6)))) },
];
/** Eyes at (±gap, 0), of radius `er`. */
export const LUNETTES: { nom: string; peins: (g: G, gap: number, er: number, u: number) => void }[] = [
  { nom: "Rien", peins: () => 0 },
  { nom: "Soleil", peins: (g, p, r) => [-1, 1].forEach((k) => (f(g, INK, k * (p - r * 1.9), -r * 1.2, k * (p + r * 2.2), -r * 1.35, k * (p + r * 1.9), r * 0.9, k * (p + r * 0.2), r * 1.6, k * (p - r * 1.5), r * 0.9), t(g, INK, 5, 0, -r * 0.7, k * p, -r * 0.8), t(g, "rgba(255,255,255,.55)", 3, k * p - r, -r * 0.4, k * p - r * 0.2, r * 0.6))) },
  { nom: "Cœurs", peins: (g, p, r) => (t(g, "#c2265e", 5, -p, -2, p, -2), [-1, 1].forEach((k) => ((g.fillStyle = q("#c2265e")), coeur(g, k * p, 1, r * 2.3), (g.fillStyle = q("#ff5d8f")), coeur(g, k * p, 1, r * 1.8), o(g, "rgba(255,255,255,.7)", k * p - r * 0.8, -r * 0.7, 3.4)))) },
  { nom: "Étoiles", peins: (g, p, r) => (t(g, "#e79a00", 5, -p, 0, p, 0), [-1, 1].forEach((k) => ((g.fillStyle = q(OR)), g.beginPath(), [...Array(10)].forEach((_, i) => g.lineTo(k * p + r * (i % 2 ? 1.2 : 2.7) * sin((i * PI) / 5), -r * (i % 2 ? 1.2 : 2.7) * cos((i * PI) / 5))), g.fill(), o(g, "rgba(43,18,48,.75)", k * p, 0, r * 0.95)))) },
  { nom: "Vue", peins: (g, p, r) => (t(g, INK, 4.5, -p + r * 1.7, -2, 0, -6, p - r * 1.7, -2), [-1, 1].forEach((k) => (o(g, "rgba(255,255,255,.22)", k * p, 0, r * 1.8), (g.strokeStyle = q(INK)), (g.lineWidth = 4.5), g.stroke(), t(g, INK, 4.5, k * (p + r * 1.8), -2, k * (p + r * 3.2), -7)))) },
  { nom: "Trois D", peins: (g, p, r) => (b(g, BLANC, -p - r * 2.4, -r * 1.7, p * 2 + r * 4.8, r * 3.4, 6), b(g, "rgba(230,40,60,.9)", -p - r * 1.7, -r * 1.1, r * 3.2, r * 2.2, 4), b(g, "rgba(40,150,240,.9)", p - r * 1.5, -r * 1.1, r * 3.2, r * 2.2, 4)) },
  { nom: "Monocle", peins: (g, p, r) => (o(g, "rgba(255,255,255,.25)", p, 0, r * 2), (g.strokeStyle = q(OR)), (g.lineWidth = 5), g.stroke(), t(g, OR, 2.5, p + r * 1.8, r, p + r * 3, r * 4, p + r * 1.6, r * 7), t(g, INK, 5, -p - r * 1.4, -r * 2.2, -p, -r * 1.7, -p + r * 1.4, -r * 1.9)) },
  { nom: "Piscine", peins: (g, p, r) => (t(g, "#1f6fb0", 7, -p - r * 4, -3, -p, 0), t(g, "#1f6fb0", 7, p, 0, p + r * 4, -3), t(g, "#1f6fb0", 5, -p, 0, p, 0), [-1, 1].forEach((k) => (o(g, "#1f6fb0", k * p, 0, r * 2.1, r * 1.8), o(g, "rgba(150,230,255,.85)", k * p, 0, r * 1.6, r * 1.3), o(g, INK, k * p, 1, r * 0.6)))) },
  { nom: "Concombres", peins: (g, p, r) => [-1, 1].forEach((k) => (o(g, "#2f8f4a", k * p, 0, r * 2.1), o(g, "#c9f0a8", k * p, 0, r * 1.75), [...Array(6)].forEach((_, i) => o(g, "#8fca6a", k * p + r * 0.9 * cos(i * 1.05), r * 0.9 * sin(i * 1.05), 2.6)))) },
  { nom: "Pirate", peins: (g, p, r) => (t(g, INK, 5, -p - r * 3.4, -r * 2.4, p + r * 3.4, r * 0.2), o(g, INK, p, 0, r * 2.1, r * 1.9), t(g, "#fff", 2.5, p - 5, -4, p + 5, 5), t(g, "#fff", 2.5, p + 5, -4, p - 5, 5)) },
  { nom: "Masque de héros", peins: (g, p, r) => (g.fillStyle = q("#7a2fd0"), g.beginPath(), g.moveTo(0, -r * 1.4), g.quadraticCurveTo(p, -r * 3, p + r * 3, -r * 2.6), g.quadraticCurveTo(p + r * 2.6, r * 2.2, p, r * 2), g.quadraticCurveTo(r, r * 2, 0, r * 0.6), g.quadraticCurveTo(-r, r * 2, -p, r * 2), g.quadraticCurveTo(-p - r * 2.6, r * 2.2, -p - r * 3, -r * 2.6), g.quadraticCurveTo(-p, -r * 3, 0, -r * 1.4), g.fill(), [-1, 1].forEach((k) => (o(g, "#fff", k * p, 0, r * 1.4, r * 1.1, k * -0.2), o(g, INK, k * p, 1, r * 0.8)))) },
  { nom: "Pixels", peins: (g, p, r) => (g.fillStyle = q("#15101c"), g.fillRect(-p - r * 2.4, -r * 1.2, p * 2 + r * 4.8, r * 0.7), [-1, 1].forEach((k) => (g.fillStyle = q("#15101c"), g.fillRect(k * p - r * 1.7, -r * 1.2, r * 3.4, r * 1.8), g.fillRect(k * p - r * 1.1, r * 0.6, r * 2.2, r * 0.6), (g.fillStyle = q("#fff")), g.fillRect(k * p - r * 1.2, -r * 0.6, r * 0.6, r * 0.6), g.fillRect(k * p - r * 0.6, 0, r * 0.6, r * 0.6)))) },
  { nom: "Œil au beurre noir", peins: (g, p, r) => ((g.globalAlpha = 0.6), o(g, "#5a2f7a", p, 2, r * 2.2, r * 2), (g.globalAlpha = 1), o(g, "#fff", p, 0, r * 1.2, r * 0.8), o(g, INK, p, 0, r * 0.6), g.save(), g.translate(-p, -r * 2.8), g.rotate(-0.2), b(g, "#f2c9a0", -14, -5, 28, 11, 5), b(g, "#d99f6c", -5, -5, 10, 11, 1), g.restore()) },
  { nom: "Rondes", peins: (g, p, r) => (t(g, OR, 4, -p + r * 1.7, -1, 0, -6, p - r * 1.7, -1), [-1, 1].forEach((k) => (g.save(), (g.globalAlpha = 0.62), o(g, "#8a5cf0", k * p, 0, r * 1.75), g.restore(), (g.strokeStyle = q(OR)), (g.lineWidth = 4), disc(g, k * p, 0, r * 1.75), g.stroke(), t(g, "rgba(255,255,255,.7)", 3, k * p - r, -r * 0.2, k * p - r * 0.2, -r)))) },
  { nom: "Papillon", peins: (g, p, r) => (t(g, "#e2343f", 6, -p, -r * 0.6, p, -r * 0.6), [-1, 1].forEach((k) => ((g.fillStyle = q("#e2343f")), g.beginPath(), g.moveTo(k * (p - r * 1.9), -r * 0.9), g.quadraticCurveTo(k * (p + r), -r * 1.3, k * (p + r * 3.4), -r * 2.7), g.quadraticCurveTo(k * (p + r * 2.6), r * 1.5, k * p, r * 1.7), g.quadraticCurveTo(k * (p - r * 1.8), r * 1.3, k * (p - r * 1.9), -r * 0.9), g.fill(), o(g, "rgba(20,10,30,.82)", k * (p + r * 0.2), r * 0.1, r * 1.3, r * 1.05), t(g, "rgba(255,255,255,.7)", 3, k * p - r * 0.6, -r * 0.2, k * p, -r * 0.6), [0, 1].forEach((n) => o(g, "#fff", k * (p + r * (2.7 - n * 0.7)), -r * (2 - n * 0.55), 2.4))))) },
  { nom: "Ski", peins: (g, p, r) => (b(g, "#25408f", -p - r * 5, -r * 0.7, p * 2 + r * 10, r * 1.5, 5), b(g, "#f2f4f8", -p - r * 2.7, -r * 2.2, p * 2 + r * 5.4, r * 4.3, r * 2), b(g, "#ff7a3c", -p - r * 2.1, -r * 1.7, p * 2 + r * 4.2, r * 3.2, r * 1.5), f(g, "#ffc93f", -p + r, -r * 1.6, p * 0.4, -r * 1.6, -p * 0.2, r * 1.4, -p - r * 0.4, r * 1.4)) },
  { nom: "Ressorts", peins: (g, p, r, u) => (t(g, INK, 5, -p, 0, p, 0), [-1, 1].forEach((k) => { const l = r * (3.4 + 0.7 * sin(u * 4.4 + k)), x = k * (p + r * 0.9); for (let i = 0; i < 4; i++) (g.strokeStyle = q("#9aa6b8")), (g.lineWidth = 3), disc(g, lerp(k * p, x, i / 4), (l * i) / 4, r * 0.75, r * 0.4), g.stroke(); o(g, "#fff", x, l, r * 1.6), o(g, NOIR, x + 2 * sin(u * 2.2), l + r * 0.4, r * 0.7), o(g, INK, k * p, 0, r * 1.1, r * 0.7); })) },
  { nom: "Loupe", peins: (g, p, r) => (t(g, "#7a3f1c", 10, p + r * 1.9, r * 2, p + r * 4, r * 5), o(g, "#eaf6ff", p, 0, r * 2.7), o(g, "#fff", p, 0, r * 2.2), o(g, NOIR, p, 0, r * 1.35), o(g, "#fff", p + 5, -r * 0.6, r * 0.45), (g.strokeStyle = q("#d99a3a")), (g.lineWidth = 6), disc(g, p, 0, r * 2.7), g.stroke()) },
];
/** The mouth is at (0, 0); the nose, a little above. */
export const BOUCHES: Piece[] = [
  RIEN,
  { nom: "Moustache", peins: (g) => [-1, 1].forEach((k) => ((g.fillStyle = q("#5a3218")), g.beginPath(), g.moveTo(0, -13), g.bezierCurveTo(k * 14, -22, k * 32, -10, k * 46, -20), g.bezierCurveTo(k * 42, 0, k * 14, 4, 0, -5), g.fill())) },
  { nom: "Guidon", peins: (g) => [-1, 1].forEach((k) => (t(g, INK, 8, 0, -8, k * 20, -2, k * 36, -14), (g.strokeStyle = q(INK)), (g.lineWidth = 5), g.beginPath(), g.arc(k * 34, -21, 7, 0, 5), g.stroke())) },
  { nom: "Barbe blanche", peins: (g) => (g.fillStyle = q(BLANC), g.beginPath(), g.moveTo(-52, -16), g.bezierCurveTo(-58, 40, -26, 78, 0, 84), g.bezierCurveTo(26, 78, 58, 40, 52, -16), g.bezierCurveTo(30, -2, 14, -14, 0, -10), g.bezierCurveTo(-14, -14, -30, -2, -52, -16), g.fill(), o(g, "#c2505e", 0, 5, 11, 6), t(g, "#dcd6e4", 3, -22, 26, -14, 56), t(g, "#dcd6e4", 3, 20, 24, 14, 54)) },
  { nom: "Nez de clown", peins: (g) => (o(g, ROUGE, 0, -20, 16), o(g, "rgba(255,255,255,.7)", -5, -26, 4.5)) },
  { nom: "Rose", peins: (g) => (t(g, "#2f8f4a", 4.5, -34, 4, 36, -2), f(g, "#3fb862", 8, 1, 20, 12, 24, 0), o(g, "#c2183a", 42, -5, 13), o(g, "#ff4d6a", 40, -8, 7), t(g, "#ff93a5", 2.5, 36, -9, 42, -13, 47, -6)) },
  { nom: "Tétine", peins: (g) => (o(g, "#ffd23f", 0, 2, 22, 14), o(g, "#ff9fc4", 0, 2, 11), (g.strokeStyle = q("#ff5d8f")), (g.lineWidth = 5), disc(g, 0, 17, 10), g.stroke()) },
  { nom: "Langue", peins: (g) => ((g.fillStyle = q(INK)), g.beginPath(), g.ellipse(0, -2, 18, 9, 0, 0, PI), g.fill(), b(g, "#ff6a8a", -10, 0, 20, 27, 10), t(g, "#d9486a", 2.5, 0, 4, 0, 18)) },
  { nom: "Dents en or", peins: (g) => (b(g, INK, -20, -6, 40, 17, 8), [-3, -2, -1, 0, 1, 2].forEach((i) => b(g, i % 2 ? OR : "#ffe58a", i * 6 + 0.6, -3, 5, 10, 2))) },
  { nom: "Paille", peins: (g) => (t(g, "#fff", 7, 4, 2, 30, -22, 52, -26), [0.15, 0.4, 0.65, 0.9].forEach((q) => o(g, ROUGE, 4 + 46 * q, 2 - 28 * q * (1.7 - 0.7 * q), 3.6))) },
  { nom: "Bulle", peins: (g, u) => (o(g, "#ff8fc0", 0, 6, 18 + 5 * sin(u * 2.2), 17 + 5 * sin(u * 2.2)), o(g, "rgba(255,255,255,.7)", -7, -1, 4.5)) },
  { nom: "Baguette", peins: (g) => (g.save(), g.rotate(-0.12), b(g, "#a8641f", -62, -8, 124, 17, 8), b(g, "#e0a04a", -60, -8, 120, 13, 7), [-38, -14, 10, 34].forEach((x) => t(g, "#fbe0a8", 4, x, 3, x + 12, -5)), g.restore()) },
  { nom: "Bec de canard", peins: (g) => (o(g, "#ff9f1c", 0, -4, 31, 12), o(g, "#e07d00", 0, 5, 27, 8), t(g, "#b35c00", 3, -28, -1, 0, 4, 28, -1), o(g, "#b35c00", -7, -10, 2), o(g, "#b35c00", 7, -10, 2)) },
  { nom: "Vampire", peins: (g) => (t(g, INK, 5, -20, -3, 0, 5, 20, -3), [-1, 1].forEach((k) => f(g, "#fff", k * 6, 0, k * 15, -2, k * 11, 15)), o(g, ROUGE, 11, 18, 3, 4.5)) },
  { nom: "Rouge à lèvres", peins: (g) => ((g.fillStyle = q("#d8263f")), g.beginPath(), g.moveTo(-23, 0), g.quadraticCurveTo(-10, -15, 0, -7), g.quadraticCurveTo(10, -15, 23, 0), g.quadraticCurveTo(0, 21, -23, 0), g.fill(), t(g, "#8f1023", 2.5, -18, 0, 0, 5, 18, 0), t(g, "rgba(255,255,255,.7)", 3, -8, 7, 0, 10, 6, 8)) },
  { nom: "Sucette", peins: (g) => (t(g, "#fff", 5, 2, 2, 34, 12), o(g, "#ff5d8f", 46, 15, 18), (g.strokeStyle = "#fff"), (g.lineWidth = 3.5), g.beginPath(), [...Array(26)].forEach((_, i) => g.lineTo(46 + i * 0.62 * cos(i * 0.5), 15 + i * 0.62 * sin(i * 0.5))), g.stroke()) },
  { nom: "Croissant", peins: (g) => ((g.fillStyle = q("#c97a2c")), g.beginPath(), g.moveTo(-42, 12), g.quadraticCurveTo(-34, -24, 0, -23), g.quadraticCurveTo(34, -24, 42, 12), g.quadraticCurveTo(24, -3, 0, -2), g.quadraticCurveTo(-24, -3, -42, 12), g.fill(), [[-24, -14, -29, 1], [-9, -21, -10, -3], [9, -21, 10, -3], [24, -14, 29, 1]].forEach((p) => t(g, "#f2bd6b", 5, ...p))) },
  { nom: "Bagues", peins: (g) => ((g.fillStyle = q(INK)), g.beginPath(), g.ellipse(0, -5, 25, 19, 0, 0, PI), g.fill(), [-2, -1, 0, 1, 2].forEach((i) => b(g, "#fff", i * 8.6 - 4, -5, 7.6, 10 - abs(i) * 1.4, 2)), t(g, "#8fa3b8", 2.4, -20, 0, 20, 0), [-2, -1, 0, 1, 2].forEach((i) => o(g, "#3d8bff", i * 8.6, 0, 2.3))) },
  { nom: "Barbe rousse", peins: (g) => ((g.fillStyle = q("#c4541e")), g.beginPath(), g.moveTo(-50, -22), g.bezierCurveTo(-54, 18, -34, 48, 0, 52), g.bezierCurveTo(34, 48, 54, 18, 50, -22), g.bezierCurveTo(34, -4, 18, -18, 0, -12), g.bezierCurveTo(-18, -18, -34, -4, -50, -22), g.fill(), o(g, "#7a1f16", 0, 3, 12, 6), t(g, "#e88a4a", 3, -26, 8, -18, 34), t(g, "#e88a4a", 3, 25, 8, 17, 34), t(g, "#e88a4a", 3, 0, 20, 0, 42)) },
];
/** Below the chin; (0, 0) is the throat. */
export const COUS: Piece[] = [
  RIEN,
  { nom: "Nœud papillon", peins: (g) => (f(g, ROUGE, 0, 0, -32, -16, -32, 16), f(g, ROUGE, 0, 0, 32, -16, 32, 16), o(g, "#a81826", 0, 0, 9, 10), [-22, 22].forEach((x) => o(g, "#fff", x, 0, 3.5))) },
  { nom: "Cravate", peins: (g) => (f(g, "#3d8bff", -10, -10, 10, -10, 6, 4, 17, 44, -17, 44, -6, 4), t(g, OR, 4, -10, 18, 12, 28), t(g, OR, 4, -13, 32, 15, 42)) },
  { nom: "Écharpe", peins: (g) => (b(g, "#e2343f", -54, -14, 108, 25, 12), b(g, "#c21f30", 18, 0, 25, 46, 6), [-34, -10, 14, 38].forEach((x) => t(g, "#ffe1c4", 5, x, -12, x - 6, 9)), t(g, "#ffe1c4", 5, 19, 26, 42, 26)) },
  { nom: "Collier de fleurs", peins: (g) => [-3, -2, -1, 0, 1, 2, 3].forEach((i) => ([0, 1, 2, 3, 4].forEach((q) => o(g, ["#ff5d8f", "#ffd23f", "#fff", "#a56bff"][(i + 3) % 4], i * 17 + 7 * cos(q * 1.257), 7 - i * i * 3.4 + 7 * sin(q * 1.257), 6)), o(g, "#ff9f1c", i * 17, 7 - i * i * 3.4, 4))) },
  { nom: "Chaîne en or", peins: (g) => (t(g, OR, 9, -46, -30, 0, 10, 46, -30), t(g, "#b97d10", 2.5, -40, -26, 0, 6, 40, -26), o(g, OR, 0, 4, 18), o(g, "#e79a00", 0, 4, 13), t(g, "#fff3b8", 4.5, -6, 10, -6, -2, 0, 5, 6, -2, 6, 10)) },
  { nom: "Fraise", peins: (g) => ([...Array(11)].forEach((_, i) => o(g, i % 2 ? "#fff" : "#e6e0ee", -70 + i * 14, 4 + 3 * (i % 2), 13, 17)), b(g, "#fff", -60, -10, 120, 12, 6)) },
  { nom: "Bavoir", peins: (g) => (f(g, "#fff", -34, -12, 34, -12, 42, 44, -42, 44), t(g, ROUGE, 3, -34, -10, 34, -10), o(g, ROUGE, 0, 18, 9, 13), [-1, 1].forEach((k) => (t(g, ROUGE, 4, k * 7, 12, k * 18, 2), o(g, ROUGE, k * 19, 0, 6, 7)))) },
  { nom: "Saucisses", peins: (g) => ([-2, -1, 0, 1, 2].forEach((i) => o(g, "#c9563a", i * 24, 4 - i * i * 7, 14, 8, -i * 0.35)), [-1.5, -0.5, 0.5, 1.5].forEach((i) => o(g, "#7a2a18", i * 24, 4 - i * i * 7, 3)), [-2, -1, 0, 1, 2].forEach((i) => o(g, "rgba(255,255,255,.35)", i * 24 - 2, 1 - i * i * 7, 8, 2.4, -i * 0.35))) },
  { nom: "Cape", peins: (g) => (f(g, "#c2183a", -30, -10, -96, 70, 96, 70, 30, -10), f(g, "#ff5d6c", -30, -10, -70, 70, -40, 70, -14, -10), t(g, OR, 7, -30, -8, 0, 4, 30, -8), o(g, OR, 0, -1, 8)) },
  { nom: "Boa", peins: (g, u) => [...Array(13)].forEach((_, i) => { const x = -72 + i * 12, y = 16 - ((x * x) / 5200) * 34; for (const n of [0, 1, 2]) o(g, n ? "#ff5dc0" : "#c42a8e", x + 6 * cos(n * 2.1 + i), y + 6 * sin(n * 2.1 + i + 0.15 * sin(u * 2.2)), 12); }) },
  { nom: "Perles", peins: (g) => [...Array(11)].forEach((_, i) => { const x = -50 + i * 10, y = 14 - (x * x) / 95; o(g, "#d8cfe0", x, y + 1.5, 7.5), o(g, BLANC, x, y, 7), o(g, "#fff", x - 2, y - 2.5, 2.2); }) },
  { nom: "Médaille", peins: (g) => (f(g, "#2f6fd6", -30, -18, -14, -18, 5, 16, -7, 20), f(g, "#2f6fd6", 30, -18, 14, -18, -5, 16, 7, 20), t(g, "#fff", 4, -22, -18, -1, 18), t(g, "#fff", 4, 22, -18, 1, 18), o(g, "#e79a00", 0, 30, 19), o(g, OR, 0, 29, 16), etoile(g, "#fff3b8", 0, 29, 10)) },
  { nom: "Clochette", peins: (g, u) => (t(g, ROUGE, 13, -52, -16, 0, 14, 52, -16), g.save(), g.translate(0, 4), g.rotate(0.22 * sin(u * 4.4)), o(g, "#e79a00", 0, 27, 6), (g.fillStyle = q(OR)), g.beginPath(), g.moveTo(-19, 25), g.quadraticCurveTo(-15, 14, -13, 5), g.quadraticCurveTo(0, -11, 13, 5), g.quadraticCurveTo(15, 14, 19, 25), g.fill(), t(g, "#fff3b8", 3.5, -6, 6, -8, 18), g.restore()) },
  { nom: "Ail", peins: (g) => (t(g, "#b99a5a", 4, -56, -18, 0, 12, 56, -18), [-2, -1, 0, 1, 2].forEach((i) => { const x = i * 23, y = 12 - i * i * 6; o(g, BLANC, x, y, 12, 11), f(g, BLANC, x - 6, y - 7, x, y - 19, x + 6, y - 7), t(g, "#cdb8d8", 2, x - 4, y - 7, x - 6, y + 7), t(g, "#cdb8d8", 2, x + 4, y - 7, x + 6, y + 7); })) },
  { nom: "Bouée", peins: (g) => (o(g, "#e8b400", 0, 17, 80, 22), o(g, "#ffd84a", 0, 11, 80, 22), o(g, "rgba(120,80,0,.4)", 0, 5, 54, 9), o(g, "#ffd84a", 46, -10, 18), f(g, "#ff8f2e", 58, -13, 78, -8, 58, -2), o(g, NOIR, 51, -15, 3.4), o(g, "rgba(255,255,255,.6)", -46, 11, 15, 5, 0.3)) },
];
/** Where a hat sits, and how wide: some have eyes on their forehead. */
const FRONT: Record<Tete, [y: number, w: number, x?: number]> = {
  loutre: [-46, 54], homard: [-62, 40], chevre: [-50, 38], hibou: [-46, 52], meduse: [-40, 56], ours: [-48, 56], renard: [-46, 54], grenouille: [-66, 50], manchot: [-54, 52], cochon: [-46, 54], panda: [-50, 56], licorne: [-50, 42], requin: [-52, 46], paresseux: [-50, 56], raton: [-46, 56], lama: [-58, 46],
};
const COU: Partial<Record<Tete, number>> = { chevre: 70, meduse: 58, homard: 60, lama: 68, hibou: 68, licorne: 70, grenouille: 64 };
export const compte = [PELAGES, FONDS, CHAPEAUX, LUNETTES, BOUCHES, COUS].map((l) => l.length);
/** Whatever a telephone sends, only what exists is worn. */
export function propre(x: unknown): Look | null {
  const { l, p, c, nom: n } = (x ?? {}) as Partial<Look>;
  if (!Array.isArray(l) || l.length !== 6) return null;
  const nom = typeof n === "string" ? n.replace(/[^\p{L}\p{N} '’.\-!?]/gu, "").replace(/\s+/g, " ").trim().slice(0, LONG_NOM) : "", borne = (v: unknown, max: number) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) < max ? (v as number) : 0), lus = (q: unknown, max: number[]) => max.map((m, i) => borne((Array.isArray(q) ? q : [])[i], m));
  const plus = lus(p, [YEUX.length, JOUES.length, ALLURES.length]) as Look["p"], bains = lus(c, Array(4).fill(BAINS.length)) as Look["c"];
  return { l: lus(l, compte) as Look["l"], ...(plus!.some(Boolean) ? { p: plus } : {}), ...(bains!.some(Boolean) ? { c: bains } : {}), ...(nom ? { nom } : {}) };
}
/** One word for everything that is worn: two drawings with the same word are the same drawing. */
export const cleLook = (k: Look | undefined) => (k ? `${k.l.join()}|${k.p?.join() ?? ""}|${k.c?.join() ?? ""}` : "");
/** Behind the chin, below the face. */
export function cou(g: G, who: Tete, k: Look, u: number) {
  if (!k.l[5]) return;
  g.save(), g.translate(0, COU[who] ?? 62), trempe(k.c?.[3]), COUS[k.l[5]].peins(g, u), trempe(), g.restore();
}
/** On the face, once it is painted. Eyes: height, distance, radius; mouth: height, or nowhere. */
export function visage(g: G, who: Tete, k: Look, u: number, ey: number, gap: number, er: number, my: number) {
  if (k.l[4]) g.save(), g.translate(0, my > 200 ? 34 : who === "homard" ? my + 4 : my), trempe(k.c?.[2]), BOUCHES[k.l[4]].peins(g, u), trempe(), g.restore();
  if (k.l[3]) g.save(), g.translate(0, ey), trempe(k.c?.[1]), LUNETTES[k.l[3]].peins(g, gap, min(12, max(er, 9)), u), trempe(), g.restore();
}
export function coiffe(g: G, who: Tete, k: Look, u: number) {
  if (!k.l[2]) return;
  const [y, w, x = 0] = FRONT[who], s = w / 56;
  g.save(), g.translate(x, y), g.scale(s, s), trempe(k.c?.[0]), CHAPEAUX[k.l[2]].peins(g, u), trempe(), g.restore();
}
/** "du Homard", "de la Loutre", "d’Oscar". */
export const avecDe = (nom: string) => `de ${nom}`.replace("de le ", "du ").replace(/^de (?=[aeiouyéèêàâîôûhAEIOUYÉÈÊÀÂÎÔÛH])/, "d’");
