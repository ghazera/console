// Small pictures that everybody can name: on the cards, on the lily pads, on the reels, on the telephones.
import { signe } from "./objets";
import { box, cos, disc, max, PI, sin, TAU, type G } from "./pinceau";
import type { NOMS_PICTOS } from "./textes";

export type Picto = keyof typeof NOMS_PICTOS;
export const PICTOS: Picto[] = ["crevette", "slip", "moustache", "pizza", "cactus", "canard", "fromage", "couronne", "chaussette", "lune"];
/** « la crevette » */
export const nomPicto = (nom: string) => nom[0].toLowerCase() + nom.slice(1).replace(" !", "");
export type Miam = "cacahuete" | "crevette" | "fromage" | "or" | "slip" | "chaussette" | "poisson";
const outils = (g: G) => ({
  f: (c: string, ...p: [number, number, number, number?, number?]) => ((g.fillStyle = c), disc(g, ...p), g.fill()),
  poly: (c: string, ...p: number[]) => {
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.closePath();
    g.fill();
  },
});
/** What falls from the sky, or lies on a plate. */
export function miam(g: G, k: Miam, x: number, y: number, r: number, a: number) {
  const { f, poly } = outils(g);
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(r / 50, r / 50);
  if (k === "cacahuete" || k === "or") {
    const [c, d] = k === "or" ? ["#ffd23f", "#fff3b0"] : ["#d9a05a", "#eec38a"];
    f(c, -20, 0, 27, 23), f(c, 21, 0, 30, 25), f(d, -24, -8, 9, 6), f(d, 17, -9, 11, 7);
    if (k === "or") for (let i = 0; i < 4; i++) f("#fff", cos(i * 1.6 + a * 3) * 58, sin(i * 1.6 + a * 3) * 44, 5);
  } else if (k === "crevette") {
    g.lineCap = "round";
    for (const [c, w] of [["#ff8a6b", 27], ["#ffb8a0", 11]] as const) (g.strokeStyle = c), (g.lineWidth = w), g.beginPath(), g.arc(0, 6, 27, -2.8, 1.5), g.stroke();
    poly("#ff6f52", 4, 34, -22, 24, -20, 50), f("#2b1230", -22, -8, 4);
  } else if (k === "fromage") poly("#ffcf3f", -46, 24, 46, 24, 40, -26), poly("#f0ad1f", -46, 24, 46, 24, 46, 38, -46, 38), f("#f0ad1f", 14, 4, 8), f("#f0ad1f", -10, 16, 6), f("#f0ad1f", 30, -6, 5);
  else if (k === "slip") {
    poly("#fff6e2", -52, -28, 52, -28, 48, 0, 16, 34, -16, 34, -48, 0), (g.strokeStyle = "#b99bb0"), (g.lineWidth = 5), (g.lineJoin = "round"), g.stroke(), poly("#ff5d8f", -52, -28, 52, -28, 51, -17, -51, -17);
    for (const [a1, b1] of [[-22, 0], [20, -4], [0, 16]]) f("#ff3b5c", a1 - 4, b1, 6), f("#ff3b5c", a1 + 4, b1, 6), poly("#ff3b5c", a1 - 9, b1 + 3, a1 + 9, b1 + 3, a1, b1 + 13);
  } else if (k === "chaussette") poly("#8fa3b8", -20, -48, 16, -48, 16, 10, 46, 22, 44, 42, -8, 42, -20, 22), poly("#ff5d8f", -20, -48, 16, -48, 16, -34, -20, -34), f("#5f7288", 34, 32, 12), f("rgba(140,220,90,.6)", -34 + 5 * sin(a * 9), -16, 7), f("rgba(140,220,90,.6)", -40, -36 + 5 * sin(a * 7), 5);
  else {
    // A herring with an opinion.
    f("#7fb2c9", 0, 0, 44, 20), poly("#7fb2c9", 34, 0, 62, -20, 62, 20), f("#fff", -26, -4, 7), poly("#5f8ea6", -8, -18, 12, -34, 20, -16);
    g.strokeStyle = "#2b1230";
    g.lineWidth = 3;
    for (const d of [-1, 1]) g.beginPath(), g.moveTo(-26 - 4, -4 - 4 * d), g.lineTo(-26 + 4, -4 + 4 * d), g.stroke();
  }
  g.restore();
}
/** One picture, about `r` around its middle. */
export function picto(g: G, k: Picto, x: number, y: number, r: number, t = 0) {
  if (k === "crevette" || k === "slip" || k === "fromage" || k === "chaussette") return miam(g, k, x, y, r * 0.88, 0);
  const { f, poly } = outils(g);
  g.save();
  g.translate(x, y);
  g.scale(r / 50, r / 50);
  g.lineCap = g.lineJoin = "round";
  if (k === "moustache") signe(g, "moustache", 0, 4, 46, "#4a2a1a");
  else if (k === "lune") f("#ffe08a", 0, 0, 42), f("#efc65a", -12, -14, 9), f("#efc65a", 14, 8, 12), f("#efc65a", -10, 20, 6), f("#efc65a", 18, -20, 5), f("#2b1230", -13, -1, 4), f("#2b1230", 11, -1, 4), (g.strokeStyle = "#2b1230"), (g.lineWidth = 4), g.beginPath(), g.arc(-1, 7, 9, 0.3, PI - 0.3), g.stroke();
  else if (k === "cactus") {
    poly("#c8703a", -24, 26, 24, 26, 18, 48, -18, 48), f("#9e5228", 0, 27, 26, 5);
    g.strokeStyle = "#2fa562";
    g.lineWidth = 22;
    g.beginPath(), g.moveTo(0, 18), g.lineTo(0, -34), g.stroke();
    g.lineWidth = 13;
    g.beginPath(), g.moveTo(0, 4), g.lineTo(-27, 4), g.lineTo(-27, -14), g.moveTo(0, -8), g.lineTo(27, -8), g.lineTo(27, -26), g.stroke();
    f("#ff5d8f", 0, -46, 8), f("#1c1022", -5, -20, 3), f("#1c1022", 5, -20, 3);
  } else if (k === "canard") {
    f("#ffd23f", 6, 16, 38, 26), f("#ffd23f", -14, -16, 22), poly("#ffd23f", 26, 14, 50, -8, 44, 22), f("#f3b51c", 12, 14, 18, 11, -0.2), poly("#ff8a2b", -32, -18, -52, -12, -32, -6), f("#2b1230", -19, -22, 4);
  } else if (k === "couronne") {
    poly("#ffc531", -42, 30, -48, -22, -22, 2, 0, -38, 22, 2, 48, -22, 42, 30), poly("#e09d12", -42, 30, 42, 30, 41, 18, -41, 18);
    for (const [a, b, c] of [[-48, -24, "#ff4358"], [0, -40, "#4d9dff"], [48, -24, "#ff4358"], [0, 8, "#3ddc84"]] as const) f(c, a, b, 6.5);
  } else {
    // A slice, still warm.
    poly("#c9802f", -42, -30, 42, -30, 40, -18, -40, -18), poly("#ffcf4a", -38, -20, 38, -20, 2, 46);
    for (const [a, b] of [[-14, -6], [15, -4], [1, 16]]) f("#d8263f", a, b, 8.5);
    f("#3f9e4d", 4, 2, 4), (g.fillStyle = "#ffcf4a"), box(g, -20, 14, 7, 22 + 4 * sin(t * 3), 3.5), g.fill();
  }
  g.restore();
}
/** Seven fingers, most of the time. */
export function chanvre(g: G, x: number, y: number, r: number, a = 0, color = "#3fae5a", nerf = "rgba(6,60,40,.4)", doigts = 7) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(r / 100, r / 100);
  g.fillStyle = color;
  g.strokeStyle = nerf;
  g.lineCap = "round";
  const m = (doigts - 1) / 2;
  for (let i = 0; i < doigts; i++) {
    const q = (i - m) / max(1, m), l = 100 - 62 * Math.abs(q) ** 1.35, w = 5 + l * 0.11;
    g.save();
    g.rotate(q * 1.95);
    g.beginPath();
    g.moveTo(0, 4);
    // Teeth, up one side and down the other.
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) {
      const v = s < 0 ? k / 6 : 1 - k / 6, large = sin(v ** 0.8 * PI) * w;
      if (s < 0) g.lineTo(-large * 1.12, -v * l), g.lineTo(-large * 0.74, -(v + 0.05) * l);
      else g.lineTo(large * 0.74, -(v - 0.03) * l), g.lineTo(large * 1.12, -(v - 0.08) * l);
      if (s < 0 && k === 5) g.lineTo(0, -l);
    }
    g.closePath();
    g.fill();
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -l * 0.82);
    g.stroke();
    g.restore();
  }
  g.strokeStyle = color;
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(3, 18, -2, 34);
  g.stroke();
  g.restore();
}
/** A marsh leaf to stand on: seen from above, a little from the side. */
export function nenuphar(g: G, x: number, y: number, r: number, color: string, turn = 0) {
  const forme = (dy: number, q: number) => {
    g.beginPath();
    g.moveTo(cos(turn) * r * 0.1, dy + sin(turn) * r * 0.056);
    g.ellipse(0, dy, r * q, r * q * 0.56, 0, turn + 0.2, turn + TAU - 0.2);
    g.closePath();
  };
  g.save();
  g.translate(x, y);
  forme(r * 0.17, 1.03), (g.fillStyle = "rgba(0,0,0,.28)"), g.fill();
  forme(r * 0.08, 1), (g.fillStyle = color), g.fill(), (g.fillStyle = "rgba(0,0,0,.34)"), g.fill();
  forme(0, 1), (g.fillStyle = color), g.fill();
  g.strokeStyle = "rgba(255,255,255,.24)";
  g.lineWidth = r * 0.03;
  g.beginPath();
  for (let i = 1; i < 10; i++) {
    const a = turn + (i / 10) * TAU;
    g.moveTo(cos(a) * r * 0.6, sin(a) * r * 0.336);
    g.lineTo(cos(a) * r * 0.92, sin(a) * r * 0.515);
  }
  g.stroke();
  g.restore();
}
