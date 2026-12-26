// The picnic: what defends it, and what is hungry. The same drawings on the wall and on the phones.
import { abs, back, box, clamp, cos, disc, exp, max, min, PI, sin, TAU, write, type G } from "./pinceau";
import { coussinPeteur } from "./objets";
import { CHEMIN, HAUT, LARGE, type Bete, type Piege } from "./siege";

/** The path, as wide as one wants. */
export function sentier(g: G) {
  g.beginPath();
  CHEMIN.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
}
/** Grass, sand, and a tablecloth: painted once on the wall. */
export function pelouse(g: G, nuit: boolean) {
  const sol = g.createLinearGradient(0, 0, LARGE, HAUT);
  sol.addColorStop(0, nuit ? "#1f5a4a" : "#5fae4a");
  sol.addColorStop(1, nuit ? "#123f3d" : "#3c8a45");
  g.fillStyle = sol;
  g.fillRect(0, 0, LARGE, HAUT);
  for (let i = 0; i < 190; i++) {
    const x = (i * 271.3) % LARGE, y = (i * 157.7) % HAUT;
    g.strokeStyle = i % 3 ? "rgba(255,255,255,.1)" : "rgba(0,30,20,.16)";
    g.lineWidth = 3.5;
    g.lineCap = "round";
    g.beginPath();
    for (const k of [-1, 0, 1]) g.moveTo(x, y), g.quadraticCurveTo(x + k * 3, y - 7, x + k * 7, y - 12);
    g.stroke();
  }
  g.lineJoin = g.lineCap = "round";
  for (const [w, c, dy] of [[88, "rgba(0,0,0,.2)", 6], [82, nuit ? "#7d7358" : "#c79a5b", 0], [68, nuit ? "#a3977a" : "#ecc98a", 0]] as const) {
    g.save();
    g.translate(0, dy);
    sentier(g);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
    g.restore();
  }
  for (let i = 0; i < 90; i++) {
    const [x, y] = CHEMIN[(i * 7) % CHEMIN.length], u = ((i * 61) % 100) / 100, [bx, by] = CHEMIN[min(CHEMIN.length - 1, ((i * 7) % CHEMIN.length) + 1)];
    g.fillStyle = "rgba(90,60,20,.16)";
    disc(g, x + (bx - x) * u + ((i * 37) % 50) - 25, y + (by - y) * u + ((i * 23) % 50) - 25, 2 + (i % 3), 2);
    g.fill();
  }
  for (const [x, y, c] of [[350, 26, "#ff7d9f"], [560, 590, "#ffd23f"], [930, 24, "#ffd23f"], [980, 585, "#ff7d9f"], [28, 150, "#fff6e2"], [690, 588, "#fff6e2"], [30, 410, "#ffd23f"], [350, 595, "#ff7d9f"]] as const) {
    g.fillStyle = c;
    for (let k = 0; k < 5; k++) disc(g, x + cos((k * TAU) / 5) * 8, y + sin((k * TAU) / 5) * 8, 6.5), g.fill();
    g.fillStyle = c === "#ffd23f" ? "#ff9f1c" : "#ffd23f";
    disc(g, x, y, 5);
    g.fill();
  }
  // The cloth, checked, as it must be.
  g.save();
  g.translate(112, 520);
  g.rotate(-0.04);
  g.fillStyle = "rgba(0,0,0,.25)";
  g.fillRect(-96, -82, 200, 178);
  g.fillStyle = "#fff6e2";
  g.fillRect(-100, -90, 200, 178);
  g.fillStyle = "rgba(230,50,75,.62)";
  for (let i = 0; i < 8; i++) i % 2 || (g.fillRect(-100 + i * 25, -90, 25, 178), g.fillRect(-100, -90 + i * 22.25, 200, 22.25));
  g.restore();
}
/** Eight things to save, in the order they go. */
export function plat(g: G, i: number, x: number, y: number, k = 1, turn = 0) {
  const fill = (c: string, ...a: [number, number, number, number?, number?]) => ((g.fillStyle = c), disc(g, ...a), g.fill());
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(k, k);
  fill("rgba(0,0,0,.2)", 2, 5, 25, 20);
  if (i === 0) fill("#3f9e4d", 0, 0, 12, 14), fill("#d8263f", 6, -3, 4), fill("#2c6e37", -4, -4, 3);
  else if (i === 1) for (let q = 0; q < 6; q++) fill(q % 2 ? "#ffd23f" : "#ffbe2e", cos(q * 1.9) * 11, sin(q * 2.3) * 9, 12, 7, q);
  else if (i === 2) {
    fill("#ffd76a", 0, 0, 24, 18);
    for (const [a, b] of [[-9, -4], [6, 3], [10, -7], [-3, 8]]) fill("#e0a72c", a, b, 4);
  } else if (i === 3) {
    g.fillStyle = "#f6deb0";
    g.beginPath();
    for (const [a, b] of [[-24, 14], [24, 14], [0, -20]]) g.lineTo(a, b);
    g.fill();
    g.fillStyle = "#59b84c";
    g.fillRect(-17, 3, 34, 5);
    g.fillStyle = "#ff5d6f";
    g.fillRect(-13, -2, 26, 5);
  } else if (i === 4) {
    fill("#fff", 0, 2, 25, 19);
    fill("#d98a3d", 0, 0, 21, 16);
    fill("#c1273f", 0, -1, 16, 12);
    for (let q = 0; q < 5; q++) fill("#ff8fa3", cos(q * 1.26) * 9, sin(q * 1.26) * 6 - 1, 3.4);
  } else if (i === 5) {
    g.fillStyle = "#9d3536";
    box(g, -27, -9, 54, 19, 9);
    g.fill();
    for (let q = 0; q < 5; q++) fill("#f3b7a5", -19 + q * 9.5, 0, 2.6);
    fill("#e9c9a0", 27, 0, 4, 8);
  } else if (i === 6) {
    g.fillStyle = "#ffd6e6";
    box(g, -20, -12, 40, 26, 6);
    g.fill();
    g.fillStyle = "#ff5d8f";
    box(g, -20, -14, 40, 10, 5);
    g.fill();
    for (const q of [-10, 0, 10]) (g.fillStyle = "#fff6e2"), g.fillRect(q - 1.5, -27, 3, 13), fill("#ff9f1c", q, -29, 3, 4.5);
  } else pizza(g, 0, 0, 27);
  g.restore();
}
export function pizza(g: G, x: number, y: number, r: number) {
  const fill = (c: string, ...a: [number, number, number, number?]) => ((g.fillStyle = c), disc(g, ...a), g.fill());
  fill("#c9802f", x, y, r, r * 0.8);
  fill("#ffcf4a", x, y, r * 0.84, r * 0.66);
  for (let q = 0; q < 6; q++) fill("#d8263f", x + cos(q * 1.05 + 0.4) * r * 0.5, y + sin(q * 1.05 + 0.4) * r * 0.38, r * 0.15, r * 0.12);
  fill("#3f9e4d", x + r * 0.05, y - r * 0.05, r * 0.09);
}

export interface Allure {
  t: number;
  /** Seconds since it last worked. */
  tir?: number;
  vise?: number;
  niveau?: number;
  assomme?: boolean;
}
/** A trap, about `r` wide. */
export function piege(g: G, k: Piege, x: number, y: number, r: number, { t, tir = 9, vise = 0.4, niveau = 0, assomme = false }: Allure) {
  const fill = (c: string, ...a: [number, number, number, number?, number?]) => ((g.fillStyle = c), disc(g, ...a), g.fill()), hit = exp(-tir * 6), or = ["#8a5a3a", "#b9c3d3", "#ffd23f"][niveau];
  g.save();
  g.translate(x, y);
  g.scale(r / 40, r / 40);
  if (assomme) g.rotate(0.13 * sin(t * 24));
  fill("rgba(0,0,0,.28)", 0, 22, 36, 13);
  fill("#5a3a24", 0, 17, 31, 13);
  fill(or, 0, 13, 29, 12);
  if (k === "tapette") {
    const a = vise + PI / 2, coup = tir < 0.12 ? tir / 0.12 : max(0, 1 - (tir - 0.12) * 3.2);
    fill("#ff9f1c", 0, 6, 13, 11);
    g.save();
    g.translate(0, 2);
    g.rotate((cos(vise) < 0 ? -1 : 1) * (coup * 1.5 - 0.25) + (tir > 1 ? 0.07 * sin(t * 3) : 0) + a * 0);
    g.strokeStyle = "#fff6e2";
    g.lineWidth = 6;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -34);
    g.stroke();
    g.fillStyle = "#ff3b5c";
    box(g, -17, -68, 34, 38, 9);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,.55)";
    g.lineWidth = 2.4;
    g.beginPath();
    for (const q of [-8, 0, 8]) g.moveTo(q, -64), g.lineTo(q, -34);
    for (const q of [-57, -49, -41]) g.moveTo(-13, q), g.lineTo(13, q);
    g.stroke();
    g.restore();
  } else if (k === "ventilo") {
    g.fillStyle = "#dfe7f2";
    g.fillRect(-5, -14, 10, 28);
    fill("#2c6f8f", 0, -26, 31);
    fill("#123a4c", 0, -26, 26);
    g.save();
    g.translate(0, -26);
    g.rotate(assomme ? 0 : t * (13 + niveau * 6));
    for (let i = 0; i < 3 + niveau; i++) {
      g.rotate(TAU / (3 + niveau));
      fill("#5cd6ff", 0, -13, 7.5, 13, 0.35);
    }
    g.restore();
    fill("#fff6e2", 0, -26, 6);
    g.strokeStyle = "rgba(255,255,255,.45)";
    g.lineWidth = 2;
    for (const q of [12, 19, 27]) disc(g, 0, -26, q), g.stroke();
  } else if (k === "cacahuete") {
    const recul = hit * 9;
    fill("#3f7d3a", 0, 2, 17, 14);
    g.save();
    g.translate(-cos(vise) * recul, -8 - sin(vise) * recul);
    g.rotate(vise);
    g.fillStyle = "#58a84c";
    box(g, -12, -11, 42 + niveau * 4, 22, 9);
    g.fill();
    fill("#2c5a2a", 31 + niveau * 4, 0, 6, 13);
    fill("#7fd06c", -3, -4, 10, 4);
    if (tir < 0.09) fill("#ffe36b", 42, 0, 13);
    g.restore();
    noix(g, 0, -33 - 3 * abs(sin(t * 2)), 9, 0.3);
  } else {
    const gonfle = tir < 0.4 ? 0.62 + tir * 0.5 : min(1, 0.82 + tir * 0.07);
    coussinPeteur(g, 0, -10, 34 * gonfle * (1 + 0.03 * sin(t * 6)), "");
  }
  for (let i = 0; i < niveau; i++) {
    g.fillStyle = "#ffe36b";
    g.beginPath();
    for (let q = 0; q < 10; q++) g.lineTo(-7 + i * 14 - (niveau - 2) * 7 - 7 + sin((q * PI) / 5) * (q % 2 ? 3 : 7), 24 - cos((q * PI) / 5) * (q % 2 ? 3 : 7));
    g.fill();
  }
  if (assomme) for (let i = 0; i < 3; i++) fill("#b6e052", cos(t * 4 + i * 2.1) * 24, -52 + sin(t * 4 + i * 2.1) * 7, 5);
  g.restore();
}
export function noix(g: G, x: number, y: number, r: number, a: number) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = "#c98f4b";
  disc(g, -r * 0.55, 0, r * 0.72, r * 0.6);
  g.fill();
  disc(g, r * 0.55, 0, r * 0.66, r * 0.55);
  g.fill();
  g.fillStyle = "rgba(255,240,200,.5)";
  disc(g, -r * 0.7, -r * 0.2, r * 0.2, r * 0.14);
  g.fill();
  g.restore();
}
/** Something that walks towards the cheese; it looks where it goes. `a` is only left or right for those with a back. */
export function bete(g: G, k: Exclude<Bete, "boss">, x: number, y: number, a: number, t: number, { gaz = false, fige = false, mal = 0 } = {}) {
  const fill = (c: string, ...q: [number, number, number, number?, number?]) => ((g.fillStyle = c), disc(g, ...q), g.fill()), line = (c: string, w: number, ...p: number[]) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.stroke();
  }, sens = cos(a) < -0.1 ? -1 : 1, pas = fige ? 0 : t;
  g.save();
  g.translate(x, y);
  g.lineCap = g.lineJoin = "round";
  if (k !== "moustique") fill("rgba(0,0,0,.25)", 0, k === "raton" ? 24 : 11, k === "raton" ? 34 : 21, k === "raton" ? 9 : 6);
  if (fige) g.rotate(0.12 * sin(t * 30));
  g.scale(sens * (1 + mal * 0.2), 1 - mal * 0.16);
  const oeil = (ex: number, ey: number, r: number) => (fill("#fff", ex, ey, r), fill("#1d1026", ex + r * 0.3, ey, r * 0.5));
  if (k === "fourmi") {
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) line("#2a1420", 2.6, -4 + i * 6, 0, -8 + i * 8 + 3 * sin(pas * 17 + i * 2 + s), s > 0 ? 11 : 9);
    fill(gaz ? "#5c7a2e" : "#5a2438", -13, -2, 10, 8);
    fill(gaz ? "#6d8f36" : "#6d2c42", 0, -1, 6.5, 6);
    fill(gaz ? "#7ea341" : "#7f344c", 12, -4, 8.5, 8);
    line("#2a1420", 2, 14, -10, 19, -18 + 2 * sin(t * 9));
    line("#2a1420", 2, 17, -8, 25, -14 + 2 * sin(t * 9 + 1));
    oeil(15, -6, 3.6);
  } else if (k === "limace") {
    const s = 0.12 * sin(pas * 5);
    fill("rgba(200,240,140,.35)", -30, 11, 26, 4);
    g.save();
    g.scale(1 + s, 1 - s);
    fill(gaz ? "#9dbb3c" : "#e58a3a", -4, 2, 27, 11);
    fill(gaz ? "#b9d650" : "#f7a556", -8, -4, 16, 8);
    fill(gaz ? "#9dbb3c" : "#e58a3a", 19, -5, 10, 11);
    g.restore();
    for (const q of [0, 8]) line(gaz ? "#9dbb3c" : "#e58a3a", 3.4, 18 + q, -12, 20 + q + 2 * sin(t * 4 + q), -25), oeil(20 + q + 2 * sin(t * 4 + q), -27, 4.4);
    line("#7c3d10", 2.2, 23, -1, 28, 1);
  } else if (k === "escargot") {
    fill(gaz ? "#a8c64a" : "#e8c58e", 0, 7, 28, 7);
    fill(gaz ? "#a8c64a" : "#e8c58e", 23, -2, 8, 12);
    for (const q of [0, 7]) line(gaz ? "#a8c64a" : "#e8c58e", 3, 21 + q, -10, 24 + q + 2 * sin(t * 4 + q), -23), oeil(24 + q + 2 * sin(t * 4 + q), -25, 4);
    fill("#7a4a8f", -4, -9, 20);
    fill("#a86cc4", -4, -9, 15);
    g.strokeStyle = "#5c3270";
    g.lineWidth = 3.4;
    g.beginPath();
    for (let i = 0; i < 26; i++) g.lineTo(-4 + cos(i * 0.45) * i * 0.6, -9 + sin(i * 0.45) * i * 0.6);
    g.stroke();
  } else if (k === "moustique") {
    const h = -24 + 6 * sin(t * 6);
    fill("rgba(0,0,0,.2)", 0, 11, 12, 4);
    g.translate(0, h);
    for (const q of [-1, 1]) (g.globalAlpha = 0.6), fill("#dff6ff", -4 + q * 3, -13, 6, 14 * (0.55 + 0.45 * abs(sin(t * 46))), q * 0.7);
    g.globalAlpha = 1;
    for (const q of [-6, -1, 4]) line("#243149", 1.8, q, 4, q - 3, 13, q - 1 + 2 * sin(t * 8 + q), 20);
    fill(gaz ? "#71903a" : "#4a6fa5", -7, 1, 12, 5.5, 0.2);
    fill(gaz ? "#86a944" : "#5f8ac4", 6, -2, 7);
    line("#243149", 2.4, 11, 0, 25, 7);
    oeil(8, -4, 4.4);
  } else {
    const b = 3 * sin(pas * 11);
    g.save();
    g.translate(-26, 2);
    g.rotate(-0.5 + 0.18 * sin(t * 5));
    for (let i = 0; i < 5; i++) fill(i % 2 ? "#3a3340" : "#9a94a3", -i * 8, 0, 10 - i, 9 - i * 0.7);
    g.restore();
    for (const q of [-14, -2, 10, 18]) line("#3a3340", 7, q, 10, q + 5 * sin(pas * 11 + q), 24);
    fill(gaz ? "#8fa652" : "#8d8796", 0, -2 + b * 0.4, 28, 18);
    fill(gaz ? "#a6bf60" : "#aaa4b3", 24, -12 + b * 0.5, 17, 15);
    for (const q of [14, 31]) fill("#6d6776", q, -26 + b * 0.5, 6, 7);
    fill("#2c2531", 27, -13 + b * 0.5, 14, 6, 0.1);
    oeil(23, -13 + b * 0.5, 3.8);
    oeil(33, -12 + b * 0.5, 3.8);
    fill("#1d1026", 41, -6 + b * 0.5, 4, 3);
  }
  g.restore();
}
/** How many cushions, fans… : a price, with its nut. */
export function prix(g: G, n: number, x: number, y: number, size: number, color: string) {
  noix(g, x - size * 0.75, y, size * 0.42, -0.5);
  write(g, String(n), x + size * 0.35, y + 2, { size, color });
}
export const pop = (u: number) => back(clamp(u));
