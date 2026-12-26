// What the duels are played with, drawn the same on the wall and on the telephones.
import { abs, box, cos, disc, lerp, PI, sin, TAU, type G } from "./pinceau";

const INK = "#2b1230";
/** Green, and best avoided. */
export function nuee(g: G, x: number, y: number, r: number, t: number, a = 1, color = "#b6e052") {
  g.fillStyle = color;
  for (let i = 0; i < 9; i++) {
    const q = i * 2.399 + t * 1.7;
    g.globalAlpha = a * (0.32 + 0.1 * sin(i * 3));
    disc(g, x + cos(q) * r * 0.55 * ((i % 4) / 3 + 0.2), y + sin(q) * r * 0.42 * ((i % 3) / 2 + 0.3), r * (0.42 + 0.1 * sin(t * 6 + i)));
    g.fill();
  }
  g.globalAlpha = 1;
}
/** A whole arm: from a shoulder to a glove, with an elbow that hangs. */
export function bras(g: G, x0: number, y0: number, x: number, y: number, s: number, serre: number, manche: string, coude = 40) {
  const mx = (x0 + x) / 2, my = (y0 + y) / 2 + coude, a = Math.atan2(y - my, x - mx);
  g.lineCap = "round";
  for (const [c, w, d] of [["rgba(43,18,48,.9)", 70, 0], [manche, 60, 0], ["rgba(0,0,0,.13)", 20, 16]] as const) (g.strokeStyle = c), (g.lineWidth = w * s), g.beginPath(), g.moveTo(x0, y0 + d * s), g.quadraticCurveTo(mx, my + d * s, x - Math.cos(a) * 78 * s, y - Math.sin(a) * 78 * s + d * s), g.stroke();
  gant(g, x, y, s, a, serre, manche, 26);
}
/** A white glove at the end of a sleeve. `serre`: 0 open, 1 closed. */
export function gant(g: G, x: number, y: number, s: number, turn: number, serre: number, manche: string, long = 360) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(s, s);
  g.fillStyle = manche;
  box(g, -60 - long, -36, long, 72, 14);
  g.fill();
  g.fillStyle = "rgba(0,0,0,.16)";
  if (long > 100) g.fillRect(-60 - long, 10, long - 4, 26);
  g.fillStyle = "#fff6e2";
  box(g, -76, -42, 30, 84, 13);
  g.fill();
  g.strokeStyle = "#2b1230";
  g.lineWidth = 5;
  g.lineCap = g.lineJoin = "round";
  const doigt = (py: number, l: number, a: number) => {
    const ex = 22 + l * cos(a) * (1 - serre * 0.62), ey = py + l * sin(a) + serre * (py < 0 ? 12 : -2);
    g.strokeStyle = "#2b1230";
    g.lineWidth = 29;
    g.beginPath(), g.moveTo(8, py), g.lineTo(ex, ey), g.stroke();
    g.strokeStyle = "#fff";
    g.lineWidth = 20;
    g.beginPath(), g.moveTo(8, py), g.lineTo(ex, ey), g.stroke();
  };
  g.fillStyle = "#2b1230";
  disc(g, -8, 0, 44, 40);
  g.fill();
  doigt(-23, 46, -0.12), doigt(-2, 54, 0), doigt(20, 48, 0.12);
  g.fillStyle = "#fff";
  disc(g, -8, 0, 39, 35);
  g.fill();
  g.strokeStyle = "#2b1230";
  g.lineWidth = 28;
  g.beginPath(), g.moveTo(-14, -24), g.lineTo(12 + serre * 16, -50 + serre * 16), g.stroke();
  g.strokeStyle = "#fff";
  g.lineWidth = 19;
  g.beginPath(), g.moveTo(-14, -24), g.lineTo(12 + serre * 16, -50 + serre * 16), g.stroke();
  g.restore();
}
export function chapeau(g: G, x: number, y: number, r: number, color: string, turn = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(r / 100, r / 100);
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(-140, 4);
  g.quadraticCurveTo(-118, -34, -70, -18);
  g.bezierCurveTo(-66, -120, -34, -130, 0, -104);
  g.bezierCurveTo(34, -130, 66, -120, 70, -18);
  g.quadraticCurveTo(118, -34, 140, 4);
  g.quadraticCurveTo(70, 34, 0, 30);
  g.quadraticCurveTo(-70, 34, -140, 4);
  g.fill();
  g.fillStyle = "rgba(0,0,0,.35)";
  g.beginPath();
  g.moveTo(-71, -30), g.quadraticCurveTo(0, -4, 71, -30), g.lineTo(72, -8), g.quadraticCurveTo(0, 18, -72, -8);
  g.fill();
  g.fillStyle = "#ffcf3f";
  disc(g, 0, -10, 9);
  g.fill();
  g.restore();
}
/** The weapon: pink, and full of beans. */
export function petoire(g: G, x: number, y: number, s: number, turn: number, dir: number) {
  g.save();
  g.translate(x, y);
  g.scale(dir * s, s);
  g.rotate(turn);
  g.fillStyle = INK;
  box(g, -8, -19, 88, 28, 9), g.fill();
  box(g, -20, -8, 27, 52, 10), g.fill();
  g.fillStyle = "#ff5d8f";
  box(g, -3, -14, 78, 18, 6), g.fill();
  g.fillStyle = "#8a4a2a";
  box(g, -15, -3, 17, 42, 7), g.fill();
  g.fillStyle = "#b6e052";
  disc(g, 28, -20, 15, 12);
  g.fill();
  g.restore();
}
export function saucisson(g: G, x: number, y: number, s: number, turn: number, t: number) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(s, s);
  g.fillStyle = "#6e2226";
  box(g, -104, -34, 208, 68, 34), g.fill();
  g.fillStyle = "#a8434a";
  box(g, -98, -32, 196, 52, 26), g.fill();
  g.fillStyle = "rgba(255,240,230,.75)";
  for (let i = 0; i < 16; i++) disc(g, -84 + ((i * 53) % 170), -20 + ((i * 29) % 36), 3 + (i % 3) * 1.6, 2.5), g.fill();
  g.strokeStyle = "#f3e2c0";
  g.lineWidth = 4;
  for (const q of [-56, -8, 42]) g.beginPath(), g.moveTo(q, -33), g.quadraticCurveTo(q + 13, 0, q, 33), g.stroke();
  g.beginPath(), g.moveTo(104, 0), g.quadraticCurveTo(136, -12 + 4 * sin(t * 4), 128, -34), g.stroke();
  // It would rather not be here either.
  g.fillStyle = "#fff";
  for (const q of [-36, 16]) disc(g, q, -8, 11, 13), g.fill();
  g.fillStyle = INK;
  for (const q of [-36, 16]) disc(g, q + 3 * sin(t * 2.3), -7, 5), g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.beginPath(), g.arc(-10, 20, 9, PI + 0.4, TAU - 0.4), g.stroke();
  g.restore();
}
export function boite(g: G, x: number, y: number, s: number, c: [string, string, string], ouvre: number, t: number, choisie: boolean) {
  g.save();
  g.translate(x, y + (choisie && !ouvre ? 6 * abs(sin(t * 9)) * -1 : 0));
  g.scale(s, s);
  g.fillStyle = "rgba(0,0,0,.35)", disc(g, 0, 118, 150, 26), g.fill();
  g.fillStyle = c[1], box(g, -124, -84, 248, 204, 14), g.fill();
  g.fillStyle = c[0], box(g, -124, -84, 208, 204, 14), g.fill();
  g.fillStyle = c[2], g.fillRect(-26, -84, 46, 204);
  if (ouvre > 0.05) (g.fillStyle = "#1d0a22"), disc(g, 0, -84, 112, 16 * ouvre), g.fill();
  g.save();
  g.translate(-130, -84);
  g.rotate(-ouvre * 1.9);
  g.translate(130, 0);
  g.fillStyle = c[1], box(g, -138, -48, 276, 52, 12), g.fill();
  g.fillStyle = c[0], box(g, -138, -48, 276, 40, 12), g.fill();
  g.fillStyle = c[2], g.fillRect(-26, -48, 46, 48);
  g.strokeStyle = c[2], (g.lineWidth = 15), (g.lineCap = "round");
  for (const d of [-1, 1]) g.beginPath(), g.moveTo(-3, -50), g.bezierCurveTo(d * 30, -112, d * 92, -92, d * 44 - 3, -54), g.stroke();
  g.restore();
  g.restore();
}
export const PAPIERS: [string, string, string][] = [["#ff3b5c", "#c21f43", "#ffe3a8"], ["#3a86ff", "#2560c8", "#ffe3a8"]];
export function pomme(g: G, x: number, y: number, r: number, t: number, chaud: number, peur: number, turn = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(r / 100, r / 100);
  const b = 1 + 0.05 * chaud * sin(t * (6 + chaud * 26));
  g.scale(b, 2 - b);
  g.fillStyle = `rgba(255,110,40,${0.18 + 0.4 * chaud})`, disc(g, 0, 0, 142 + 14 * sin(t * 9), 118 + 12 * sin(t * 9)), g.fill();
  g.strokeStyle = INK, (g.lineWidth = 9), (g.lineCap = "round");
  for (const d of [-1, 1]) g.beginPath(), g.moveTo(d * 92, 12), g.quadraticCurveTo(d * 134, 10 - 50 * peur, d * 142, -30 - 40 * peur + 8 * sin(t * 12 + d)), g.stroke(), g.beginPath(), g.moveTo(d * 34, 74), g.lineTo(d * 40, 104 + 5 * sin(t * 14 + d * 2)), g.lineTo(d * 58, 106), g.stroke();
  g.fillStyle = `rgb(${lerp(196, 232, chaud)},${lerp(140, 84, chaud)},${lerp(82, 48, chaud)})`;
  g.beginPath(), g.moveTo(-108, 8), g.bezierCurveTo(-112, -70, -40, -92, 18, -80), g.bezierCurveTo(84, -76, 122, -30, 104, 26), g.bezierCurveTo(90, 86, 20, 88, -30, 80), g.bezierCurveTo(-82, 76, -106, 52, -108, 8), g.fill();
  g.fillStyle = "rgba(90,45,20,.35)";
  for (const [a, c, d] of [[-66, -34, 8], [70, 38, 9], [-40, 52, 6], [58, -46, 6]]) disc(g, a, c, d, d * 0.7), g.fill();
  g.fillStyle = "#fff";
  for (const d of [-1, 1]) disc(g, d * 25, -14, 19, 21 + peur * 5), g.fill();
  g.fillStyle = INK;
  for (const d of [-1, 1]) disc(g, d * 25 + 4 * sin(t * 3), -12, 8 - peur * 3), g.fill();
  disc(g, 0, 32, 14 + peur * 8, 5 + peur * 16), g.fill();
  // The fuse: nobody can tell how long it really is.
  g.strokeStyle = "#e8dcc0", (g.lineWidth = 9), g.beginPath(), g.moveTo(8, -78), g.quadraticCurveTo(20, -116, 48, -112), g.stroke();
  for (let i = 0; i < 7; i++) (g.fillStyle = i % 2 ? "#ffe36b" : "#ff8a2b"), disc(g, 48 + cos(i * 0.9 + t * 20) * (10 + 18 * ((t * 5 + i * 0.3) % 1)), -114 + sin(i * 0.9 + t * 17) * (10 + 18 * ((t * 5 + i * 0.3) % 1)), 6 * (1 - ((t * 5 + i * 0.3) % 1)) + 2), g.fill();
  g.restore();
}
/** What is being sent, as it looks in the hand. */
export function charge(g: G, quoi: "gorgee" | "taffe" | "gage", x: number, y: number, r: number, t: number) {
  if (quoi === "gage") {
    g.fillStyle = "#fff6e2", box(g, x - r, y - r * 0.68, r * 2, r * 1.36, r * 0.12), g.fill();
    g.strokeStyle = "rgba(43,18,48,.35)", (g.lineWidth = r * 0.07), g.beginPath(), g.moveTo(x - r, y - r * 0.6), g.lineTo(x, y + r * 0.14), g.lineTo(x + r, y - r * 0.6), g.stroke();
    g.fillStyle = "#ff3355", disc(g, x, y + r * 0.12, r * 0.26 * (1 + 0.06 * sin(t * 6))), g.fill();
  } else if (quoi === "taffe") {
    for (let i = 0; i < 3; i++) (g.strokeStyle = `rgba(233,255,246,${0.9 - i * 0.25})`), (g.lineWidth = r * (0.26 - i * 0.05)), disc(g, x, y - i * r * 0.28, r * (0.72 + i * 0.12) * (1 + 0.04 * sin(t * 4 + i)), r * (0.5 + i * 0.09)), g.stroke();
  } else {
    g.fillStyle = "#ff5d8f";
    g.beginPath(), g.moveTo(x, y - r), g.bezierCurveTo(x + r * 1.05, y + r * 0.12, x + r * 0.7, y + r * 0.92, x, y + r * 0.92), g.bezierCurveTo(x - r * 0.7, y + r * 0.92, x - r * 1.05, y + r * 0.12, x, y - r), g.fill();
    g.fillStyle = "rgba(255,255,255,.6)", disc(g, x - r * 0.28, y + r * 0.34, r * 0.13, r * 0.24, 0.5), g.fill();
  }
}
