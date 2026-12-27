// A dentist's nightmare, made of green plastic; and the cards that send one there.
import { marcelRond } from "./arsenal";
import type { Carte } from "./menteurs";
import { picto } from "./pictos";
import { box, clamp, cos, disc, lerp, max, PI, sin, type G } from "./pinceau";

const INK = "#0e2a1c";
/** Where a tooth is, seen from the middle of the lower jaw, for a head 600 wide. */
export const dent = (i: number, n: number): [number, number] => {
  const q = n < 2 ? 0 : (i / (n - 1)) * 2 - 1;
  return [q * 196, 92 - Math.sqrt(max(0, 1 - q * q)) * -34];
};
/** Facing us. `ouvre`: 0 closed, 1 wide open; `dort`: its eyelids. */
export function crocodile(g: G, x: number, y: number, s: number, { dents, ouvre, dort, t, colere = 0 }: { dents: boolean[]; ouvre: number; dort: number; t: number; colere?: number }) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineCap = g.lineJoin = "round";
  const haut = lerp(58, -96, ouvre) + 3 * sin(t * 1.6);
  // The lower jaw, and what is in it.
  g.fillStyle = "rgba(0,0,0,.35)", disc(g, 0, 214, 300, 40), g.fill();
  for (const [c, d] of [[INK, 9], ["#3f9a4e", 0]] as const) g.fillStyle = c, g.beginPath(), g.moveTo(-262 - d, 60), g.quadraticCurveTo(-286 - d, 214 + d, 0, 214 + d), g.quadraticCurveTo(286 + d, 214 + d, 262 + d, 60), g.closePath(), g.fill();
  g.fillStyle = "#2c7a3c";
  for (const [a, b, r] of [[-170, 168, 17], [-96, 190, 13], [120, 186, 16], [196, 154, 12]]) disc(g, a, b, r, r * 0.7), g.fill();
  if (ouvre > 0.03) {
    g.fillStyle = "#5e1024", g.beginPath(), g.moveTo(-236, 66), g.quadraticCurveTo(-230, haut + 20, 0, haut + 8), g.quadraticCurveTo(230, haut + 20, 236, 66), g.quadraticCurveTo(210, 146, 0, 150), g.quadraticCurveTo(-210, 146, -236, 66), g.fill();
    g.fillStyle = "#e8567a", disc(g, 0, 118 + 3 * sin(t * 2.2), 132, 34), g.fill();
    g.strokeStyle = "rgba(94,16,36,.5)", (g.lineWidth = 6), g.beginPath(), g.moveTo(0, 90), g.lineTo(0, 146), g.stroke();
    dents.forEach((bas, i) => {
      const [dx, dy] = dent(i, dents.length), h = bas ? 9 : 48;
      g.fillStyle = INK, box(g, dx - 31, dy - h - 5, 62, h + 28, 15), g.fill();
      g.fillStyle = bas ? "#cdbfa2" : "#fff8ea", box(g, dx - 26, dy - h, 52, h + 20, 12), g.fill();
      if (!bas) g.fillStyle = "rgba(255,255,255,.9)", box(g, dx - 18, dy - h + 6, 9, 26, 4), g.fill();
    });
    g.fillStyle = "#e8567a", g.beginPath(), g.moveTo(-246, 84), g.quadraticCurveTo(-190, 142, 0, 146), g.quadraticCurveTo(190, 142, 246, 84), g.quadraticCurveTo(208, 172, 0, 172), g.quadraticCurveTo(-208, 172, -246, 84), g.fill();
  }
  // The upper one, with two eyes and a nose for liars.
  g.save();
  g.translate(0, haut);
  for (const [c, d] of [[INK, 9], ["#4db35c", 0]] as const) {
    g.fillStyle = c;
    g.beginPath(), g.moveTo(-268 - d, 6 + d), g.quadraticCurveTo(-280 - d, -120 - d, -150, -132 - d), g.quadraticCurveTo(0, -156 - d, 150, -132 - d), g.quadraticCurveTo(280 + d, -120 - d, 268 + d, 6 + d), g.quadraticCurveTo(0, 46 + d, -268 - d, 6 + d), g.fill();
    for (const k of [-1, 1]) disc(g, k * 128, -146, 66 + d, 62 + d), g.fill();
  }
  g.fillStyle = "#fff8ea";
  for (let i = 0; i < 8; i++) {
    const q = i / 7 * 2 - 1, px = q * 224, py = 24 - q * q * 16;
    g.beginPath(), g.moveTo(px - 17, py - 8), g.lineTo(px + 17, py - 8), g.lineTo(px, py + 27), g.fill();
  }
  g.fillStyle = "#3f9a4e", g.beginPath(), g.moveTo(-262, 4), g.quadraticCurveTo(0, 40, 262, 4), g.quadraticCurveTo(0, 12, -262, -16), g.fill();
  for (const k of [-1, 1]) {
    g.fillStyle = "#2c7a3c", disc(g, k * 44, -58, 17, 12), g.fill();
    g.fillStyle = "#fff8ea", disc(g, k * 128, -150, 45, 43), g.fill();
    g.fillStyle = "#ffcf3f", disc(g, k * 128, -148, 30), g.fill();
    g.fillStyle = INK, disc(g, k * 128 + 6 * sin(t * 0.8), -146, 7 + colere * 4, 26), g.fill();
    // Eyelids: it sleeps, or it says so.
    const p = clamp(dort + (sin(t * 0.9 + k * 0.1) > 0.985 ? 1 : 0));
    g.save(), g.beginPath(), g.rect(k * 128 - 60, -214, 120, 128 * p), g.clip(), g.fillStyle = "#3f9a4e", disc(g, k * 128, -150, 51, 49), g.fill(), g.restore();
    if (p > 0.7) g.strokeStyle = INK, (g.lineWidth = 6), g.beginPath(), g.arc(k * 128, -146, 34, 0.35, PI - 0.35), g.stroke();
    if (colere > 0.1) g.strokeStyle = INK, (g.lineWidth = 15), g.beginPath(), g.moveTo(k * 172, -214), g.lineTo(k * 88, -188), g.stroke();
  }
  g.restore();
  g.restore();
}
export const TEINTE_CARTE: Record<Carte, string> = { crevette: "#ff8a5c", slip: "#5cc9ff", moustache: "#b98a5a", joker: "#ff5d8f" };
/** `face`: 1 shown, 0 hidden, and what is between while it turns. */
export function carteJeu(g: G, c: Carte, x: number, y: number, h: number, a: number, face: number, t: number) {
  const k = Math.abs(cos(face * PI)), vue = face > 0.5;
  g.save();
  g.translate(x, y), g.rotate(a), g.scale(max(0.03, k) * (h / 100), h / 100);
  g.fillStyle = "rgba(0,0,0,.35)", box(g, -33, -46, 70, 100, 9), g.fill();
  g.fillStyle = "#2b1230", box(g, -37, -52, 74, 104, 10), g.fill();
  g.fillStyle = vue ? "#fff8ea" : "#7a1c3a", box(g, -34, -49, 68, 98, 8), g.fill();
  if (vue) {
    g.fillStyle = TEINTE_CARTE[c], box(g, -28, -43, 56, 86, 6), g.fill();
    g.fillStyle = "#fff8ea", disc(g, 0, 0, 27, 34), g.fill();
    if (c === "joker") marcelRond(g, 0, 0, 24, t);
    else picto(g, c, 0, 0, 22, 0);
  } else {
    g.strokeStyle = "#ffcf3f", (g.lineWidth = 2.4), box(g, -28, -43, 56, 86, 5), g.stroke();
    g.fillStyle = "#ff85a6";
    for (let i = 0; i < 6; i++) disc(g, cos((i / 6) * PI * 2) * 13, sin((i / 6) * PI * 2) * 17, 5, 8, (i / 6) * PI * 2), g.fill();
    g.fillStyle = "#ffcf3f", disc(g, 0, 0, 6), g.fill();
  }
  g.restore();
}
