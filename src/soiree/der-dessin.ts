// The cards of La Der: a glass that fills up, or a room that does.
import { dessus, type CarteD, type Robe } from "./der";
import { marcelRond } from "./arsenal";
import { abs, box, clamp, cos, disc, max, PI, sin, TAU, write, type G } from "./pinceau";
import { pave, rond } from "./traits";
export { dessus };

/** Light, deep, and what is written on it. */
export const TEINTE: Record<Robe, [string, string, string]> = { 0: ["#ff6f9c", "#8d1546", "#ffe3ec"], 1: ["#ffc53a", "#a35a06", "#fff4d0"], 2: ["#3fd6ae", "#0b5f52", "#dcfff3"], 3: ["#6f8cff", "#232a7d", "#e2e8ff"] };
const INK = "#1b0b24", CREME = "#fff6e2";
/** What each colour is made of, so that one does not need to see colours. */
function marque(g: G, c: Robe, x: number, y: number, r: number, k: string) {
  g.fillStyle = g.strokeStyle = k, (g.lineWidth = r * 0.26), (g.lineCap = "round");
  if (c === 0) g.beginPath(), g.moveTo(x, y + r * 0.9), g.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.7, y - r * 1.1, x, y - r * 0.4), g.bezierCurveTo(x + r * 0.7, y - r * 1.1, x + r * 1.5, y - r * 0.1, x, y + r * 0.9), g.fill();
  else if (c === 1) { rond(g, k, x, y, r * 0.5); for (let i = 0; i < 8; i++) g.beginPath(), g.moveTo(x + cos(i * PI / 4) * r * 0.74, y + sin(i * PI / 4) * r * 0.74), g.lineTo(x + cos(i * PI / 4) * r, y + sin(i * PI / 4) * r), g.stroke(); }
  else if (c === 2) g.beginPath(), g.moveTo(x - r * 0.75, y + r * 0.8), g.quadraticCurveTo(x - r * 1.05, y - r * 0.8, x + r * 0.9, y - r * 0.9), g.quadraticCurveTo(x + r * 0.9, y + r * 0.95, x - r * 0.75, y + r * 0.8), g.fill();
  else g.beginPath(), g.arc(x, y, r * 0.95, 0.6, 5.1), g.quadraticCurveTo(x - r * 0.35, y - r * 0.1, x + r * 0.78, y + r * 0.54), g.fill();
}
/** What is in it, up to `u`: something to drink, or something to breathe. */
function remplit(g: G, u: number, t: number, clair: string, fume: boolean) {
  const y = 49 - 98 * u;
  g.fillStyle = clair;
  if (fume) {
    g.globalAlpha = 0.5, g.fillRect(-36, y + 12, 72, 100);
    for (let i = 0; i < 5; i++) disc(g, -32 + i * 16, y + 12 + 5 * sin(t * 1.3 + i * 2), 14 + 3 * sin(i * 3)), g.fill();
    g.globalAlpha = 0.85, g.fillRect(-36, y + 24, 72, 100);
    for (let i = 0; i < 5; i++) disc(g, -30 + i * 15, y + 25 + 4 * sin(t * 1.7 + i * 1.4), 12), g.fill();
    return void (g.globalAlpha = 1);
  }
  g.beginPath(), g.moveTo(-36, 60);
  for (let i = 0; i <= 8; i++) g.lineTo(-36 + i * 9, y + 2.6 * sin(t * 2.4 + i * 0.9));
  g.lineTo(36, 60), g.fill();
  (g.fillStyle = "rgba(255,255,255,.4)"), g.fillRect(-36, y + 1, 72, 2.4);
  for (let i = 0; i < 6; i++) { const v = (t * 0.22 + i * 0.37) % 1, q = 49 - 98 * u * v; disc(g, -26 + ((i * 23) % 52), q, 1.4 + (i % 3) * 0.9), g.fill(); }
}
const fleche = (g: G, x: number, y: number, a: number, r: number) => { g.save(), g.translate(x, y), g.rotate(a), g.beginPath(), g.moveTo(r, 0), g.lineTo(-r * 0.7, -r), g.lineTo(-r * 0.7, r), g.fill(), g.restore(); };
/** The picture of the ones that do something. */
function signe(g: G, c: CarteD, t: number, k: string, fume: boolean) {
  g.lineCap = g.lineJoin = "round", (g.strokeStyle = k), (g.fillStyle = k), (g.lineWidth = 5);
  if (c.k === "plus" || c.k === "cuite") return write(g, c.k === "plus" ? "+2" : "+4", 0, 2, { size: 46, color: k });
  if (c.k === "sieste") {
    g.beginPath(), g.arc(0, -4, 17, 0.25, PI - 0.25), g.stroke();
    for (const i of [-1, 0, 1]) g.beginPath(), g.moveTo(i * 10, 13 - abs(i) * 3), g.lineTo(i * 13, 22 - abs(i) * 4), g.stroke();
    return write(g, "z", 14, -15 + 2 * sin(t * 2), { size: 22, color: k }), write(g, "z", 24, -28 + 2 * sin(t * 2 + 1), { size: 15, color: k });
  }
  if (c.k === "retour") {
    for (const s of [1, -1]) g.beginPath(), g.arc(0, 0, 19, s > 0 ? -2.6 : 0.54, s > 0 ? -0.5 : 2.64), g.stroke(), fleche(g, 19 * cos(s > 0 ? -0.35 : 2.8), 19 * sin(s > 0 ? -0.35 : 2.8), s > 0 ? 1.35 : 4.5, 9);
    return;
  }
  if (c.k === "tournee") {
    for (let i = 0; i < 3; i++) { const a = -PI / 2 + (i * TAU) / 3 + 0.12 * sin(t * 2), x = 19 * cos(a), y = 19 * sin(a); fume ? (g.save(), g.translate(x, y), g.rotate(-0.6), box(g, -10, -3, 16, 6, 2), g.fill(), rond(g, "#ff7a2a", 9, 0, 3.6), (g.fillStyle = k), g.restore()) : (g.beginPath(), g.moveTo(x - 8, y - 9), g.lineTo(x + 8, y - 9), g.lineTo(x + 5.5, y + 9), g.lineTo(x - 5.5, y + 9), g.fill()); }
    return;
  }
  if (c.k === "tape") {
    // A hand, flat, and what it does to the table.
    for (let i = 0; i < 9; i++) { const a = (i * TAU) / 9, r = 27 + 3 * sin(t * 9 + i); g.lineWidth = 3.4, g.beginPath(), g.moveTo(r * cos(a), r * sin(a)), g.lineTo((r + 7) * cos(a), (r + 7) * sin(a)), g.stroke(); }
    box(g, -12, -2, 24, 20, 8), g.fill();
    for (let i = 0; i < 4; i++) box(g, -12.5 + i * 6.4, -17 + abs(i - 1.4) * 3, 5.4, 22, 2.7), g.fill();
    return g.save(), g.translate(-13, 6), g.rotate(-0.8), box(g, -3, -13, 6, 16, 3), g.fill(), g.restore();
  }
  if (c.k === "echange") {
    for (const s of [-1, 1]) for (const i of [-1, 0, 1]) g.save(), g.translate(s * 13, s * 9), g.rotate(s * 0.25 + i * 0.3), box(g, -5, -15, 10, 17, 2.5), g.fill(), (g.strokeStyle = INK), (g.lineWidth = 1.6), g.stroke(), g.restore();
    return;
  }
  marcelRond(g, 0, 0, 21, t);
}
/** `face`: 0 its back, 1 its front; `couleur`: the one that was asked for, on those that have them all. */
export function carteDer(g: G, c: CarteD | null, x: number, y: number, h: number, a = 0, face = 1, t = 0, o: { fume?: boolean; couleur?: Robe | -1; eteint?: boolean } = {}) {
  const k = abs(cos((1 - face) * PI)), devant = face > 0.5 && !!c, s = h / 104;
  g.save(), g.translate(x, y), g.rotate(a), g.scale(max(0.03, k) * s, s);
  pave(g, "rgba(0,0,0,.32)", -33, -47, 72, 104, 10), pave(g, INK, -38, -52, 76, 104, 11);
  g.save(), box(g, -34.5, -48.5, 69, 97, 8), g.clip();
  if (!devant) {
    (g.fillStyle = "#c21f58"), g.fillRect(-36, -50, 72, 100), (g.strokeStyle = "rgba(255,226,150,.5)"), (g.lineWidth = 1.6);
    for (let i = -8; i < 9; i++) g.beginPath(), g.moveTo(i * 12, -50), g.quadraticCurveTo(i * 12 + 22, 0, i * 12, 50), g.stroke();
    rond(g, INK, 0, 0, 23), rond(g, "#ffcf3f", 0, 0, 20), write(g, "Der", 0, 1, { size: 19, color: INK });
  } else if (c!.c >= 0) {
    const [clair, fonce, encre] = TEINTE[c!.c as Robe];
    (g.fillStyle = fonce), g.fillRect(-36, -50, 72, 100), remplit(g, c!.k === "n" ? 0.1 + 0.11 * c!.n : 0.2, t + c!.id, clair, !!o.fume);
    // The glass itself.
    (g.strokeStyle = "rgba(255,255,255,.22)"), (g.lineWidth = 2), g.beginPath(), g.moveTo(-28, -42), g.lineTo(-28, 30), g.stroke();
    if (c!.k === "n") write(g, `${c!.n}`, 0, 3, { size: 62, color: CREME, shade: "rgba(20,6,26,.55)" });
    else rond(g, "rgba(20,6,26,.5)", 0, 0, 31), signe(g, c!, t, encre, !!o.fume);
    marque(g, c!.c as Robe, -24, -38, 6.4, encre), marque(g, c!.c as Robe, 24, 38, 6.4, encre);
  } else {
    // All four of them, and it turns.
    const q = o.couleur ?? -1;
    (g.fillStyle = INK), g.fillRect(-36, -50, 72, 100);
    for (const i of [0, 1, 2, 3] as Robe[]) (g.fillStyle = q >= 0 ? TEINTE[q as Robe][0] : TEINTE[i][0]), g.beginPath(), g.moveTo(0, 0), g.arc(0, 0, 90, t * 0.5 + (i * TAU) / 4, t * 0.5 + ((i + 1) * TAU) / 4), g.fill();
    rond(g, INK, 0, 0, 31), rond(g, "#34163f", 0, 0, 28), signe(g, c!, t, "#ffe9a8", !!o.fume);
  }
  if (o.eteint) (g.fillStyle = "rgba(18,6,24,.62)"), g.fillRect(-36, -50, 72, 100);
  g.restore(), g.restore();
}
/** The way things go round, on the felt. */
export function ronde(g: G, c: Robe, sens: number, t: number, k: number) {
  const [clair] = TEINTE[c];
  g.save(), (g.globalAlpha = 0.2), rond(g, clair, 800, 842, 840, 178), (g.globalAlpha = 1), (g.fillStyle = clair);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU + t * 0.35 * k, x = 800 + 640 * cos(a), y = 838 + 118 * sin(a), dx = -640 * sin(a) * sens, dy = 118 * cos(a) * sens;
    (g.globalAlpha = 0.28 + 0.5 * clamp(sin(a * 3 - t * 3 * sens))), g.save(), g.translate(x, y), g.scale(1, 0.55), fleche(g, 0, 0, Math.atan2(dy / 0.55, dx), 17), g.restore();
  }
  g.restore();
}
