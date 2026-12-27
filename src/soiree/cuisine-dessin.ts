// The kitchen, drawn: seen from the ceiling, a little from the front, lit by three lamps and whatever is burning.
import { HT, L, planDe, type Case, type Chef, type Commande, type Comp, type Cuisine, type Etat, type Ingr, type Objet } from "./cuisine";
import { gobelet, joint } from "./mises";
import { miam } from "./pictos";
import { abs, back, box, clamp, cos, disc, floor, lerp, max, min, PI, sin, smooth, TAU, write, type G } from "./pinceau";
import { tete, type Mine } from "./tetes";
import type { Tete } from "./textes";
import { forme, pave, rond, toileDe, trait } from "./traits";

export const T = 108, OX = 152, OY = 196;
export const px = (x: number) => OX + x * T, py = (y: number) => OY + y * T;
interface Decor { sol: [string, string]; plan: [string, string, string]; mur: string; lampe: string }
const DECORS: Record<string, Decor> = {
  bistrot: { sol: ["#caa27a", "#b98d64"], plan: ["#7d3b2c", "#5a2519", "#a65a43"], mur: "#2a1420", lampe: "255,214,150" },
  peniche: { sol: ["#8d6b4a", "#7a5a3c"], plan: ["#2f6d74", "#1d4a52", "#4f979c"], mur: "#0c2633", lampe: "255,226,170" },
  frigo: { sol: ["#cfe6ee", "#b9d6e2"], plan: ["#7f93a6", "#566878", "#b7c8d6"], mur: "#16283a", lampe: "200,235,255" },
};
/** One thing to eat, about `r` around. */
export function aliment(g: G, i: Ingr, e: Etat, x: number, y: number, r: number, t = 0) {
  if (e === "brule") {
    rond(g, "#1c1210", x, y, r * 0.8, r * 0.52), rond(g, "#33221c", x - r * 0.2, y - r * 0.12, r * 0.4, r * 0.2);
    for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3) % 1; rond(g, `rgba(60,55,60,${0.5 * (1 - u)})`, x + 8 * sin(t * 2 + k * 2), y - r * (0.4 + u * 1.6), r * (0.2 + 0.3 * u)); }
    return;
  }
  if (i === "tomate") {
    if (e === "cru") rond(g, "#c9252f", x, y, r * 0.8, r * 0.74), rond(g, "#ef4a45", x - r * 0.1, y - r * 0.1, r * 0.62, r * 0.55), rond(g, "rgba(255,255,255,.6)", x - r * 0.32, y - r * 0.34, r * 0.14, r * 0.09, -0.6), [0, 1, 2, 3, 4].forEach((k) => rond(g, "#3c9a4a", x + r * 0.2 * cos(k * 1.26), y - r * 0.5 + r * 0.12 * sin(k * 1.26), r * 0.2, r * 0.07, k * 1.26));
    else [-0.5, 0, 0.5].forEach((d) => (rond(g, "#c9252f", x + d * r, y + abs(d) * r * 0.2, r * 0.46, r * 0.42), rond(g, "#ff7a6a", x + d * r, y + abs(d) * r * 0.2, r * 0.36, r * 0.32), [0, 1, 2].forEach((k) => rond(g, "#ffd98a", x + d * r + r * 0.17 * cos(k * 2.1), y + abs(d) * r * 0.2 + r * 0.15 * sin(k * 2.1), r * 0.08))));
  } else if (i === "salade") {
    if (e === "cru") { for (let k = 0; k < 9; k++) rond(g, k % 2 ? "#5fae45" : "#4a9a3c", x + r * 0.5 * cos(k * 0.7), y + r * 0.42 * sin(k * 0.7), r * 0.42, r * 0.36); rond(g, "#9ad672", x, y - r * 0.05, r * 0.5, r * 0.42), rond(g, "#c8efa0", x - r * 0.08, y - r * 0.1, r * 0.26, r * 0.2); }
    else for (let k = 0; k < 12; k++) rond(g, ["#7cc55a", "#5fae45", "#b4e58a"][k % 3], x + r * 0.62 * cos(k * 2.4) * (0.4 + (k % 4) * 0.2), y + r * 0.4 * sin(k * 2.4) * (0.4 + (k % 4) * 0.2), r * 0.28, r * 0.1, k * 1.3);
  } else if (i === "crevette") {
    if (e === "cru") g.save(), (g.filter = "saturate(.35) brightness(1.02)"), miam(g, "crevette", x, y, r * 0.86, 0), g.restore();
    else miam(g, "crevette", x - r * 0.24, y - r * 0.06, r * 0.66, -0.3), miam(g, "crevette", x + r * 0.32, y + r * 0.1, r * 0.66, 0.5);
  } else if (i === "fromage") {
    if (e === "cru") miam(g, "fromage", x, y, r * 0.88, 0);
    else [-0.3, 0, 0.3].forEach((d, k) => (forme(g, k === 1 ? "#ffdf74" : "#ffcf3f", x - r * 0.66 + d * r * 0.4, y + d * r - r * 0.14, x + r * 0.6 + d * r * 0.4, y + d * r - r * 0.2, x + r * 0.7 + d * r * 0.4, y + d * r + r * 0.2, x - r * 0.58 + d * r * 0.4, y + d * r + r * 0.26), rond(g, "#f0ad1f", x + d * r, y + d * r, r * 0.08)));
  } else if (i === "pain") {
    pave(g, "#a5642a", x - r * 0.8, y - r * 0.02, r * 1.6, r * 0.5, r * 0.24), rond(g, "#d99a4e", x, y - r * 0.08, r * 0.8, r * 0.5), rond(g, "#edb970", x - r * 0.1, y - r * 0.2, r * 0.56, r * 0.28);
    for (let k = 0; k < 6; k++) rond(g, "#fff0cc", x - r * 0.45 + k * r * 0.17, y - r * (0.24 + 0.1 * (k % 2)), r * 0.06, r * 0.035, k);
  } else {
    const [a, b] = e === "cru" ? ["#b3304a", "#e06a7c"] : ["#5a2f1b", "#8a4f2c"];
    rond(g, a, x, y + r * 0.08, r * 0.86, r * 0.58, -0.1), rond(g, b, x, y - r * 0.02, r * 0.78, r * 0.48, -0.1);
    if (e === "cru") rond(g, "#ffe3dc", x + r * 0.3, y - r * 0.12, r * 0.2, r * 0.12, 0.4), (g.strokeStyle = "#ffd0cc"), (g.lineWidth = r * 0.08), g.beginPath(), g.ellipse(x, y, r * 0.7, r * 0.42, -0.1, 2.6, 5.4), g.stroke();
    else [-0.3, 0, 0.3].forEach((d) => trait(g, "#3d1c0e", r * 0.1, x + d * r - r * 0.2, y + r * 0.26, x + d * r + r * 0.2, y - r * 0.3));
  }
}
const comp = (c: Comp) => c.split(":") as [Ingr, Etat];
/** Whatever can be carried. */
export function objet(g: G, o: Objet, x: number, y: number, r: number, t: number) {
  if (o.k === "ingr") rond(g, "rgba(0,0,0,.28)", x + 2, y + r * 0.45, r * 0.74, r * 0.24), aliment(g, o.i, o.e, x, y, r, t);
  else if (o.k === "assiette") {
    rond(g, "rgba(0,0,0,.3)", x + 3, y + r * 0.42, r * 1.12, r * 0.46), rond(g, "#d9d2c8", x, y + r * 0.26, r * 1.14, r * 0.62), rond(g, "#fffdf8", x, y + r * 0.18, r * 1.12, r * 0.6), rond(g, "#ebe4da", x, y + r * 0.2, r * 0.8, r * 0.4);
    const n = o.l.length;
    [...o.l].sort((a, b) => (a.startsWith("pain") ? -1 : b.startsWith("pain") ? 1 : 0)).forEach((c, k) => { const [i, e] = comp(c), a = n === 1 ? 0 : (k / n) * TAU - 2.4; aliment(g, i, e, x + (n === 1 ? 0 : r * 0.36 * cos(a)), y + r * 0.06 + (n === 1 ? 0 : r * 0.2 * sin(a)), r * (n === 1 ? 0.66 : 0.5), t); });
  } else if (o.k === "verre") g.save(), g.translate(x, y), rond(g, "rgba(0,0,0,.3)", 0, r * 0.62, r * 0.5, r * 0.18), gobelet(g, 0, -r * 0.1, r * 1.5, 0.85, t, "#ffb52e", 0.3), g.restore();
  else rond(g, "#7b8794", x, y + r * 0.3, r * 0.8, r * 0.36), rond(g, "#46505c", x, y + r * 0.26, r * 0.6, r * 0.24), joint(g, x - r * 0.5, y + r * 0.3, r * 1.5, 1, t, -0.5);
}
/** Everything that never moves, once and for all. */
const FONDS: Record<string, HTMLCanvasElement> = {};
let nuit: HTMLCanvasElement | null = null;
function fond(c: Cuisine): HTMLCanvasElement {
  return (FONDS[c.lieu] ??= toileDe(1600, 900, (g) => {
    const D = DECORS[c.lieu], frigo = c.lieu === "frigo";
    g.fillStyle = D.mur, g.fillRect(0, 0, 1600, 900);
    if (c.lieu === "peniche") { const l = g.createLinearGradient(0, 0, 0, 900); l.addColorStop(0, "#123a4c"), l.addColorStop(1, "#0a2030"), (g.fillStyle = l), g.fillRect(0, 0, 1600, 900); }
    g.fillStyle = "rgba(0,0,0,.5)", box(g, OX - 26, OY - 20, L * T + 60, HT * T + 58, 40), g.fill();
    // What hangs on the wall, and nobody has ever washed.
    trait(g, "#8a919c", 8, 28, 250, 124, 250), trait(g, "#8a919c", 8, 28, 560, 124, 560);
    [[52, 250, 30, "#3a3f49"], [104, 250, 22, "#b5653a"]].forEach(([x, y, r, k]) => (trait(g, "#c9ced6", 6, x as number, y as number, x as number, (y as number) + 60), rond(g, "#101218", x as number, (y as number) + 84, (r as number) + 4), rond(g, k as string, x as number, (y as number) + 84, r as number)));
    [[44, "#2ec4a6"], [76, "#ff5d8f"], [108, "#ffcf3f"]].forEach(([x, k]) => (pave(g, k as string, (x as number) - 12, 500, 24, 56, 7), pave(g, k as string, (x as number) - 5, 478, 10, 26, 4), pave(g, "#fffaf0", (x as number) - 12, 520, 24, 18, 2)));
    pave(g, D.plan[1], OX - 22, OY - 26, L * T + 44, HT * T + 52, 34);
    g.save(), box(g, OX, OY, L * T, HT * T, 12), g.clip();
    // The floor.
    for (let y = 0; y < HT * 2; y++) for (let x = 0; x < L * 2; x++) {
      g.fillStyle = D.sol[(x + y) % 2], g.fillRect(OX + (x * T) / 2, OY + (y * T) / 2, T / 2 + 1, T / 2 + 1);
      if (!frigo && (x * 7 + y * 13) % 11 === 0) rond(g, "rgba(90,40,20,.13)", OX + (x * T) / 2 + 20, OY + (y * T) / 2 + 22, 16, 9, x);
    }
    if (c.lieu === "peniche") for (let y = 0; y < HT * 4; y++) (g.fillStyle = "rgba(30,14,6,.28)"), g.fillRect(OX, OY + (y * T) / 4, L * T, 3), (g.fillStyle = "rgba(255,255,255,.05)"), g.fillRect(OX, OY + (y * T) / 4 + 3, L * T, 2);
    if (frigo) for (let k = 0; k < 9; k++) { const x = OX + 180 + ((k * 331) % 1000), y = OY + 150 + ((k * 127) % 330); g.strokeStyle = "rgba(255,255,255,.75)", (g.lineWidth = 5), (g.lineCap = "round"), g.beginPath(), g.moveTo(x, y), g.quadraticCurveTo(x + 40, y - 14, x + 84, y - 30), g.stroke(); }
    // Shadows at the foot of what stands there.
    c.g.forEach((q, k) => { if (q && c.at(k % L, floor(k / L) + 1) === null) { const x = px(k % L), y = py(floor(k / L) + 1), l = g.createLinearGradient(0, y, 0, y + 34); l.addColorStop(0, "rgba(20,6,16,.5)"), l.addColorStop(1, "rgba(20,6,16,0)"), (g.fillStyle = l), g.fillRect(x, y, T, 34); } });
    c.g.forEach((q, k) => q && poste(g, c, q, k % L, floor(k / L), D));
    g.restore();
  }));
}
function poste(g: G, c: Cuisine, q: Case, i: number, n: number, D: Decor) {
  const x = px(i), y = py(n), devant = c.at(i, n + 1) === null, H = devant ? T - 24 : T, cx = x + T / 2, cy = y + T * 0.42;
  g.fillStyle = D.plan[0], g.fillRect(x, y, T + 0.6, H + 0.6), (g.fillStyle = D.plan[2]), g.fillRect(x, y, T + 0.6, 5);
  if (devant) { g.fillStyle = D.plan[1], g.fillRect(x, y + H, T + 0.6, 24), (g.fillStyle = "rgba(255,255,255,.12)"), g.fillRect(x + 8, y + H + 5, T - 16, 3), rond(g, "rgba(255,217,138,.7)", cx, y + H + 14, 4); }
  g.strokeStyle = "rgba(0,0,0,.18)", (g.lineWidth = 2), g.strokeRect(x + 1, y + 1, T - 2, H - 2);
  if (q.s === "planche") pave(g, "rgba(0,0,0,.25)", x + 15, y + 19, T - 26, H - 32, 12), pave(g, "#e0ac6c", x + 12, y + 13, T - 24, H - 30, 12), pave(g, "#f0c78c", x + 12, y + 13, T - 24, H - 37, 12), rond(g, "#a5763e", x + T - 25, y + 26, 5), [0, 1, 2].forEach((k) => trait(g, "rgba(140,90,40,.35)", 2, x + 26 + k * 20, y + 30 + k * 7, x + 50 + k * 14, y + 40 + k * 9));
  else if (q.s === "feu") {
    pave(g, "#2b2f38", x + 6, y + 6, T - 12, H - 14, 14), rond(g, "#12141a", cx, cy + 2, 40, 33);
    for (let k = 0; k < 4; k++) trait(g, "#555c69", 6, cx + 40 * cos((k * PI) / 2 + 0.78), cy + 33 * sin((k * PI) / 2 + 0.78), cx + 14 * cos((k * PI) / 2 + 0.78), cy + 11 * sin((k * PI) / 2 + 0.78));
    devant && rond(g, "#ff6a3d", x + 20, y + H - 13, 4);
  } else if (q.s === "assiettes") for (let k = 0; k < 5; k++) rond(g, k === 4 ? "#fffdf8" : "#cfc7bb", cx, cy + 14 - k * 5, 42, 24), k === 4 && rond(g, "#e6dfd4", cx, cy - 6, 28, 15);
  else if (q.s === "passe") {
    pave(g, "#ffcf3f", x + 5, y + 4, T - 10, H - 8, 10), pave(g, "#1d0a22", x + 12, y + 11, T - 24, H - 22, 8);
    for (let k = 0; k < 3; k++) forme(g, "#ffcf3f", cx - 24 + k * 20, cy - 20, cx - 10 + k * 20, cy + 2, cx - 24 + k * 20, cy + 24, cx - 34 + k * 20, cy + 24, cx - 20 + k * 20, cy + 2, cx - 34 + k * 20, cy - 20);
  } else if (q.s === "poubelle") rond(g, "#30363f", cx, cy + 6, 40, 34), rond(g, "#59626e", cx, cy, 40, 32), rond(g, "#14171c", cx, cy + 2, 30, 23), miam(g, "chaussette", cx + 4, cy - 2, 20, 0.5);
  else if (q.s === "porte") pave(g, "#120810", x + 8, y + 8, T - 16, H - 14, 10), pave(g, "#3b2030", x + 16, y + 14, T - 32, H - 26, 8), rond(g, "#7fd4c9", cx, cy - 6, 15, 12), rond(g, "#ffd98a", x + T - 30, cy + 14, 4);
  else if (q.s === "caisse") {
    pave(g, "#5b3a1e", x + 7, y + 7, T - 14, H - 14, 8), pave(g, "#2e1b0c", x + 14, y + 13, T - 28, H - 27, 6);
    g.save(), box(g, x + 14, y + 13, T - 28, H - 27, 6), g.clip();
    for (let k = 0; k < 5; k++) aliment(g, q.i!, "cru", x + 32 + (k % 3) * 22, y + 28 + floor(k / 3) * 22 + (k % 2) * 4, 21);
    g.restore(), [0, 1].forEach((k) => pave(g, "#8b5d33", x + 7, y + (k ? H - 21 : 5), T - 14, 9, 3));
  }
}
/** Flames, from nothing to too much. */
export function flammes(g: G, x: number, y: number, k: number, t: number) {
  g.save(), (g.globalCompositeOperation = "lighter");
  const l = g.createRadialGradient(x, y - 20, 4, x, y - 20, 150 * k + 20);
  l.addColorStop(0, "rgba(255,150,40,.55)"), l.addColorStop(1, "rgba(255,80,0,0)"), (g.fillStyle = l), disc(g, x, y - 20, 150 * k + 20), g.fill(), g.restore();
  for (const [c, s] of [["#e2341f", 1], ["#ff8a1f", 0.72], ["#ffe07a", 0.42]] as const) for (let i = -2; i <= 2; i++) {
    const h = (70 + 34 * sin(t * 11 + i * 2.1) + 20 * sin(t * 17 + i)) * s * (0.4 + 0.75 * k) * (1 - abs(i) * 0.16), w = 21 * s * (0.6 + 0.5 * k), a = x + i * 17 * (0.5 + 0.6 * k);
    g.fillStyle = c, g.beginPath(), g.moveTo(a - w, y + 8), g.quadraticCurveTo(a - w, y - h * 0.5, a + 7 * sin(t * 9 + i), y - h), g.quadraticCurveTo(a + w, y - h * 0.5, a + w, y + 8), g.fill();
  }
}
export function chef(g: G, c: Chef, who: Tete, couleur: string, t: number, mine: Mine, flou: number) {
  const x = px(c.x), y = py(c.y), v = Math.hypot(c.vx, c.vy), b = v > 0.4 ? sin(c.marche * 5.4) : 0, s = c.dx < -0.2 ? -1 : 1, saut = abs(b) * 7;
  g.save(), g.translate(x, y + 6), g.scale(1.22, 1.22), g.rotate(flou * 0.1 * sin(t * 3));
  rond(g, "rgba(20,6,16,.35)", 0, 26, 38, 15), (g.strokeStyle = couleur), (g.lineWidth = 4), disc(g, 0, 26, 38, 15), g.stroke();
  for (const k of [-1, 1]) rond(g, "#2b1a24", k * 13 + (abs(c.dx) > 0.5 ? b * k * 9 * s : 0), 24 - max(0, b * k) * 8, 13, 9);
  g.translate(0, -saut), g.rotate(b * 0.05);
  pave(g, couleur, -28, -26, 56, 50, 22), pave(g, "#fffaf0", -17, -10, 34, 34, 10), trait(g, "rgba(120,90,100,.35)", 2, -11, 8, 11, 8), rond(g, "#fffaf0", -22, -20, 5), rond(g, "#fffaf0", 22, -20, 5);
  const bosse = c.occupe ? 7 * sin(t * 26) : 0;
  // What is held goes in front, or behind when he turns his back.
  const tient = () => { if (c.tient) objet(g, c.tient, c.dx * 34, c.dy * 14 + 4 - (c.dy < -0.5 ? 10 : 0), 25, t); for (const k of [-1, 1]) rond(g, "#fff0d8", c.dx * 26 + k * (c.tient ? 24 : 27), 2 + c.dy * 9 + (c.occupe && k === s ? bosse : 0), 9); if (c.occupe) g.save(), g.translate(c.dx * 34 + s * 20, bosse - 10 + c.dy * 10), g.rotate(s * 0.4), pave(g, "#dfe5ea", -4, -34, 15, 34, 4), pave(g, "#3b2030", -4, 0, 9, 18, 4), g.restore(); };
  if (c.dy < -0.5) tient();
  tete(g, who, 0, -48, 37, mine);
  g.save(), g.translate(0, -82), g.rotate(0.07 * b), pave(g, "#fff", -23, -8, 46, 20, 6), rond(g, "#fff", -15, -17, 16), rond(g, "#fff", 15, -17, 16), rond(g, "#fff", 0, -24, 19), pave(g, couleur, -24, 0, 48, 13, 4), g.restore();
  if (c.dy >= -0.5) tient();
  if (flou > 0) for (let k = 0; k < 3; k++) { const a = t * 3 + k * 2.1; rond(g, ["#ffe36b", "#9be36a", "#ff85a6"][k], 44 * cos(a), -96 + 12 * sin(a), 5); }
  g.restore();
}
/** What somebody wants, on a rail. */
function ticket(g: G, c: Commande, x: number, u: number, t: number) {
  const w = 264, h = 172, q = c.reste / c.total, presse = q < 0.28;
  g.save(), g.translate(x + w / 2, -10), g.rotate(0.03 * sin(t * 1.6 + c.n) + (presse ? 0.03 * sin(t * 22) : 0)), g.translate(-w / 2, lerp(-190, 0, back(u * 2)));
  pave(g, "rgba(0,0,0,.35)", 5, 9, w, h, 8), pave(g, presse ? "#ffd9d2" : "#fffaf0", 0, 0, w, h, 8);
  for (let k = 0; k < 13; k++) rond(g, presse ? "#ffd9d2" : "#fffaf0", 12 + k * 20, h, 9);
  write(g, c.plat.nom, w / 2, 36, { size: 29, w: w - 22, rows: 1, color: "#2b1220" });
  c.plat.l.forEach((k, i) => {
    const [a, e] = comp(k), n = c.plat.l.length, X = w / 2 + (i - (n - 1) / 2) * 60;
    aliment(g, a, e, X, 88, 29);
    // How it is wanted: a knife, a flame, or just like that.
    if (e === "coupe") g.save(), g.translate(X, 130), g.rotate(-0.8), pave(g, "#8c99a6", -4, -16, 9, 18, 3), pave(g, "#4b2a1a", -4, 2, 7, 11, 3), g.restore();
    else if (e === "cuit") (g.fillStyle = "#ff6a2a"), g.beginPath(), g.moveTo(X - 9, 136), g.quadraticCurveTo(X - 11, 124, X + 1, 114), g.quadraticCurveTo(X + 11, 125, X + 9, 136), g.fill();
  });
  pave(g, "rgba(0,0,0,.14)", 14, h - 23, w - 28, 11, 5), pave(g, q > 0.5 ? "#2ec4a6" : q > 0.28 ? "#f0ad1f" : "#ff3b4e", 14, h - 23, max(11, (w - 28) * clamp(q)), 11, 5);
  g.restore();
}
export interface Client { n: number; qui: Tete; de: number; /** Gone since; and how. */ part: number; content: boolean }
export interface Vues { t: number; clients: Client[]; noms: [Tete, Tete]; mines: [Mine, Mine]; couleurs: readonly [string, string]; arrive: Map<number, number>; but: number; reste: number; bulles: { x: number; y: number; mot: string; de: number; c: string }[] }
export function scene(g: G, c: Cuisine, v: Vues) {
  const { t } = v, D = DECORS[c.lieu], houle = c.lieu === "peniche" ? 0.014 * sin(c.t * 0.95) * max(0, sin(c.t * 0.31) + 0.55) : 0;
  g.save(), g.translate(800, 520), g.rotate(houle * 2), g.translate(-800, -520);
  if (houle || c.lieu === "peniche") g.fillStyle = "#0a2030", g.fillRect(-60, -60, 1720, 1020);
  g.drawImage(fond(c), 0, 0);
  // The stations in front of each chef light up.
  c.chefs.forEach((_, i) => { const k = c.vise(i); if (k >= 0) { const x = px(k % L), y = py(floor(k / L)); g.strokeStyle = v.couleurs[i], (g.lineWidth = 6), (g.globalAlpha = 0.75 + 0.25 * sin(t * 7)), box(g, x + 4 + i * 5, y + 4 + i * 5, T - 8 - i * 10, T - 12 - i * 10, 14), g.stroke(), (g.globalAlpha = 1); } });
  c.g.forEach((q, k) => {
    if (!q) return;
    const x = px(k % L) + T / 2, y = py(floor(k / L)) + T * 0.4;
    if (q.s === "feu" && (q.o || q.flamme)) {
      if (!q.flamme) for (let i = 0; i < 6; i++) { const a = i * 1.05 + t; rond(g, i % 2 ? "#4aa8ff" : "#8fd0ff", x + 32 * cos(a), y + 6 + 24 * sin(a), 5 + 2 * sin(t * 13 + i)); }
      g.save(), g.translate(x, y - 2), g.rotate(0.02 * sin(t * 20)), trait(g, "#15171c", 13, 30, 6, 60, 20), rond(g, "#15171c", 0, 5, 38, 28), rond(g, "#3a3f49", 0, 1, 34, 23), g.restore();
      if (q.o) objet(g, q.o, x, y - 6 + (q.flamme ? 0 : 1.5 * sin(t * 30)), 25, t);
      if (!q.flamme && q.o?.k === "ingr") {
        for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; rond(g, `rgba(255,255,255,${0.28 * (1 - u)})`, x + 14 * sin(t * 2 + i * 2), y - 20 - u * 50, 8 + 12 * u); }
        const cuit = q.o.e === "cuit", p = cuit ? (q.p - 5) / 6.5 : q.p / 5;
        g.lineWidth = 9, (g.lineCap = "round"), (g.strokeStyle = "rgba(0,0,0,.5)"), g.beginPath(), g.arc(x, y, 44, 0, TAU), g.stroke();
        g.strokeStyle = cuit ? (p > 0.55 && sin(t * 16) > 0 ? "#fff" : "#ff3b4e") : "#2ec4a6", g.beginPath(), g.arc(x, y, 44, -PI / 2, -PI / 2 + TAU * clamp(p)), g.stroke();
        if (cuit) pave(g, p > 0.55 ? "#ff3b4e" : "#2ec4a6", x - 40, y - 78, 80, 34, 17), write(g, p > 0.55 ? "Vite !" : "Cuit", x, y - 60, { size: 25, color: "#fff" });
      }
      if (q.flamme) flammes(g, x, y + 6, q.flamme, t);
      return;
    }
    if (q.o) {
      const offre = q.o.k === "verre" || q.o.k === "joint";
      if (offre) { const l = g.createRadialGradient(x, y, 4, x, y, 78); l.addColorStop(0, "rgba(255,227,107,.6)"), l.addColorStop(1, "rgba(255,227,107,0)"), (g.fillStyle = l), disc(g, x, y, 78), g.fill(); }
      objet(g, q.o, x, y - (offre ? 6 + 5 * abs(sin(t * 4)) : 0), offre ? 30 : 27, t);
    }
    if (q.s === "planche" && q.p > 0) pave(g, "rgba(0,0,0,.55)", x - 38, y - 46, 76, 14, 7), pave(g, "#ffcf3f", x - 36, y - 44, 72 * clamp(q.p), 10, 5);
  });
  const r = c.rat;
  if (r) { const x = px(r.x), y = py(r.y), s = (r.fuit ? r.x < L / 2 : (r.cible % L) + 0.5 < r.x) ? -1 : 1; g.save(), g.translate(x, y), g.scale(s, 1), g.rotate(0.07 * sin(t * 24)), rond(g, "rgba(0,0,0,.35)", 0, 20, 34, 9), (g.strokeStyle = "#e6a0ae"), (g.lineWidth = 6), (g.lineCap = "round"), g.beginPath(), g.moveTo(-28, 8), g.quadraticCurveTo(-56, 18 + 9 * sin(t * 12), -72, -4), g.stroke(), rond(g, "#6d6472", 0, 4, 34, 20), rond(g, "#857b8a", 26, -4, 19, 15), rond(g, "#e6a0ae", 16, -18, 9), rond(g, "#111", 32, -7, 3.4), rond(g, "#ff85a6", 45, -1, 4), r.vole && objet(g, r.vole, 44, -14, 20, t), g.restore(); }
  [0, 1].sort((a, b) => c.chefs[a].y - c.chefs[b].y).forEach((i) => chef(g, c.chefs[i], v.noms[i], v.couleurs[i], t, v.mines[i], clamp((c.chefs[i].flou - c.t) / 3)));
  // The light: three lamps, or none at all.
  const noir = c.t - c.noir < 6 ? smooth(min((c.t - c.noir) * 5, (6 - c.t + c.noir) * 2)) : 0;
  if (noir > 0) {
    const l = c.chefs.map((q) => [px(q.x), py(q.y) - 30]);
    // Two halos on a small dark sheet of their own: where they cross, it is only brighter.
    if (!nuit) (nuit = document.createElement("canvas")), (nuit.width = 450), (nuit.height = 275);
    const n = nuit.getContext("2d")!;
    n.setTransform(0.25, 0, 0, 0.25, 25, 25), (n.globalCompositeOperation = "copy"), (n.fillStyle = "rgb(6,2,12)"), n.fillRect(-100, -100, 1800, 1100), (n.globalCompositeOperation = "destination-out");
    for (const [x, y] of l) { const h = n.createRadialGradient(x, y, 60, x, y, 176); h.addColorStop(0, "#000"), h.addColorStop(1, "rgba(0,0,0,0)"), (n.fillStyle = h), n.fillRect(x - 180, y - 180, 360, 360); }
    g.save(), (g.globalAlpha *= 0.93 * noir), g.drawImage(nuit, -100, -100, 1800, 1100), g.restore();
  } else {
    g.save(), (g.globalCompositeOperation = "soft-light");
    for (const x of [430, 800, 1170]) { const l = g.createRadialGradient(x, 470, 20, x, 470, 470); l.addColorStop(0, `rgba(${D.lampe},.5)`), l.addColorStop(1, `rgba(${D.lampe},0)`), (g.fillStyle = l), g.fillRect(x - 480, 0, 960, 900); }
    g.restore();
  }
  g.restore();
  v.bulles.forEach((b) => { const u = t - b.de; if (u < 0 || u > 1.3) return; g.globalAlpha = 1 - smooth((u - 0.8) * 2), write(g, b.mot, px(b.x) + T / 2, py(b.y) - 40 * smooth(u) + 10, { size: 46 * back(u * 4), color: b.c, shade: "rgba(0,0,0,.6)" }), (g.globalAlpha = 1); });
  // Those who are waiting, on the other side of the pass.
  v.clients.forEach((q) => {
    const k = c.commandes.findIndex((o) => o.n === q.n), s = q.part ? (t - q.part) * 1.6 : 0;
    if (s > 1.2) return;
    const rang = k < 0 ? 0 : k, p = k < 0 ? 0 : c.commandes[k].reste / c.commandes[k].total, x = 1530 + 170 * (1 - back((t - q.de) * 1.8)) + (q.part ? 200 * s * s : 0), y = 268 + rang * 138 + (p < 0.28 && !q.part ? 4 * sin(t * 26) : 3 * sin(t * 2 + q.n));
    if (q.part && !q.content) for (let i = 0; i < 3; i++) rond(g, "rgba(255,255,255,.4)", x - 30 - i * 14, y - 40 - i * 12, 7);
    rond(g, "rgba(0,0,0,.35)", x, y + 46, 40, 11), tete(g, q.qui, x, y, 48, { t: t + q.n, joie: q.part ? (q.content ? 1 : -1) : lerp(-1, 0.8, clamp(p * 1.4)) });
    if (!q.part) (g.lineWidth = 7), (g.lineCap = "round"), (g.strokeStyle = "rgba(0,0,0,.4)"), g.beginPath(), g.arc(x, y, 57, 0, TAU), g.stroke(), (g.strokeStyle = p > 0.5 ? "#2ec4a6" : p > 0.28 ? "#f0ad1f" : "#ff3b4e"), g.beginPath(), g.arc(x, y, 57, -PI / 2, -PI / 2 + TAU * clamp(p)), g.stroke();
  });
  // The rail and its tickets.
  g.fillStyle = "rgba(10,4,14,.6)", g.fillRect(0, 0, 1600, 26), (g.fillStyle = "#c9ced6"), g.fillRect(0, 14, 1600, 7), (g.fillStyle = "#8a919c"), g.fillRect(0, 21, 1600, 3);
  c.commandes.forEach((q, k) => ticket(g, q, 160 + k * 284, t - (v.arrive.get(q.n) ?? t), t));
  // Served so far, and the clock.
  rond(g, "rgba(10,4,14,.72)", 74, 116, 62), rond(g, "#fffaf0", 74, 116, 52), write(g, `${c.servis}`, 60, 112, { size: 54, color: "#2b1220" }), write(g, `/${v.but}`, 90, 130, { size: 28, color: "#8d7480" });
  const s = max(0, v.reste), presse = s < 15;
  rond(g, "rgba(10,4,14,.72)", 1526, 116, 62), (g.lineWidth = 10), (g.lineCap = "round"), (g.strokeStyle = "rgba(255,255,255,.16)"), g.beginPath(), g.arc(1526, 116, 50, 0, TAU), g.stroke(), (g.strokeStyle = presse ? "#ff3b4e" : "#ffcf3f"), g.beginPath(), g.arc(1526, 116, 50, -PI / 2, -PI / 2 + TAU * clamp(s / 100)), g.stroke(), write(g, String(Math.ceil(s)), 1526, 118, { size: 46 * (presse ? 1 + 0.12 * abs(sin(t * 6)) : 1), color: presse ? "#ff6a78" : "#fff6e2" });
}
/** For the sign at the door, and nothing else. */
export const nomLieu = (c: Cuisine) => planDe(c.lieu);
