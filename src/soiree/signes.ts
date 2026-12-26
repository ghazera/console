// What hands say: how a sign is read from twenty-one points, and how Marcel draws it with his glove on.
import { box, cos, disc, hypot, sin, type G } from "./pinceau";

/** In the order of the lines "signe_oui" and "signe_non". */
export const SIGNES = ["pouce", "victoire", "index", "cornes", "allo", "paume", "poing", "jul", "parfait", "coeur"] as const;
export type Signe = (typeof SIGNES)[number];
/** The one nobody asked for. */
export type Vu = Signe | "doigt";
export interface Point {
  x: number;
  y: number;
}
const far = (a: Point, b: Point) => hypot(a.x - b.x, a.y - b.y);
/** Thumb, index, middle, ring, little: straight or not. */
function doigts(h: Point[]): boolean[] {
  const palm = far(h[0], h[9]), out = [far(h[4], h[5]) > palm * 0.5 && far(h[4], h[17]) > far(h[2], h[17]) * 1.12];
  for (let f = 5; f < 21; f += 4) {
    const a = h[f], b = h[f + 1], c = h[f + 3], u = { x: b.x - a.x, y: b.y - a.y }, v = { x: c.x - b.x, y: c.y - b.y }, l = hypot(u.x, u.y) * hypot(v.x, v.y) || 1;
    out.push((u.x * v.x + u.y * v.y) / l > 0.5 && far(c, h[0]) > far(b, h[0]) * 1.08);
  }
  return out;
}
/** One hand, points in a square space, y going down. */
export function lisMain(h: Point[]): Vu | null {
  const palm = far(h[0], h[9]);
  if (palm < 0.02) return null;
  const [t, i, m, a, o] = doigts(h);
  if (far(h[4], h[8]) < palm * 0.36 && m && a && o) return "parfait";
  if (i && m && a && o) return "paume";
  if (i && m && !a && !o) return t ? "jul" : "victoire";
  if (i && !m && !a && o) return "cornes";
  if (i && !m && !a && !o) return "index";
  if (!i && m && !a && !o) return "doigt";
  if (!i && !m && !a && o) return t ? "allo" : null;
  if (i || m || a || o) return null;
  // Up means up: above every knuckle.
  return t && h[4].y < Math.min(h[5].y, h[9].y, h[6].y) - palm * 0.12 ? "pouce" : "poing";
}
/** All that is seen; a heart takes two hands. */
export function lisMains(all: Point[][]): Vu[] {
  if (all.length > 1) {
    const [a, b] = all, palm = (far(a[0], a[9]) + far(b[0], b[9])) / 2;
    if (far(a[8], b[8]) < palm * 0.8 && far(a[4], b[4]) < palm * 0.85 && Math.min(a[8].y, b[8].y) < Math.min(a[4].y, b[4].y) - palm * 0.12) return ["coeur"];
  }
  return all.map(lisMain).filter((s): s is Vu => !!s);
}
/** A V made with a loose thumb is still a V. */
export const vaut = (vu: readonly string[], veut: Signe) => vu.includes(veut) || (veut === "victoire" && vu.includes("jul")) || (veut === "poing" && vu.includes("pouce"));

const POSE: Record<Vu, string> = { pouce: "10000", victoire: "01100", index: "01000", cornes: "01001", allo: "10001", paume: "11111", poing: "00000", jul: "11100", parfait: "00111", coeur: "", doigt: "00100" };
/** A white glove of a hundred or so, seen from the front. */
function main(g: G, pose: string, ok = false) {
  const on = [...pose].map((c) => c === "1"), INK = "#2b1230", bone = (x: number, y: number, x1: number, y1: number, w: number) => {
    for (const [c, l] of [[INK, w + 9], ["#fffaf0", w]] as const) {
      g.strokeStyle = c;
      g.lineWidth = l;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x1, y1);
      g.stroke();
    }
  };
  g.lineCap = g.lineJoin = "round";
  if (pose === POSE.pouce) {
    // Seen from the side: four fingers folded towards you, and the thumb, proud.
    g.fillStyle = "#ff5480";
    box(g, -150, 2, 74, 62, 14);
    g.fill();
    bone(-34, 6, -14, -84, 34);
    g.fillStyle = "#fffaf0";
    g.strokeStyle = INK;
    g.lineWidth = 5;
    box(g, -88, -26, 112, 118, 34);
    g.fill();
    g.stroke();
    g.fillStyle = "#fffaf0";
    disc(g, -30, -8, 17);
    g.fill();
    for (let i = 0; i < 4; i++) bone(-10, -8 + i * 27, 44 - i * 5, -8 + i * 27, 22);
    return;
  }
  // A pink wrist, and the frill of the glove.
  g.fillStyle = "#ff5480";
  box(g, -24, 92, 48, 60, 14);
  g.fill();
  const F = [[-34, -4, -0.2, 62], [-12, -12, -0.06, 74], [11, -12, 0.06, 68], [33, -3, 0.24, 52]];
  F.forEach(([x, y, a, l], i) => on[i + 1] && bone(x, y, x + sin(a) * l, y - cos(a) * l, 23));
  if (on[0]) bone(-34, 46, -86, 4, 25);
  g.fillStyle = "#fffaf0";
  g.strokeStyle = INK;
  g.lineWidth = 5;
  box(g, -50, -14, 100, 104, 34);
  g.fill();
  g.stroke();
  if (on[0]) {
    // The thumb grows out of the palm: no line between them.
    g.strokeStyle = "#fffaf0";
    g.lineWidth = 25;
    g.beginPath();
    g.moveTo(-32, 47);
    g.lineTo(-58, 27);
    g.stroke();
  }
  if (ok) {
    // Thumb and index close the ring.
    for (const [c, w] of [[INK, 31], ["#fffaf0", 22]] as const) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.arc(-50, -10, 27, 0.9, 5.9);
      g.stroke();
    }
  } else F.forEach(([x, y], i) => !on[i + 1] && bone(x, y + 6, x * 0.94, y + 36, 21));
  if (!on[0] && !ok) bone(-38, 58, 4, 48, 23);
  g.strokeStyle = "rgba(43,18,48,.4)";
  g.lineWidth = 4;
  for (const k of [-1, 0, 1]) g.beginPath(), g.moveTo(k * 15, 66), g.lineTo(k * 14, 80), g.stroke();
}
export function gant(g: G, s: Vu, x: number, y: number, r: number, turn = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(r / 110, r / 110);
  if (s === "coeur") {
    for (const k of [-1, 1]) for (const [c, w] of [["#2b1230", 45], ["#fffaf0", 34]] as const) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(k * 7, 62);
      g.bezierCurveTo(k * 84, 12, k * 74, -74, k * 34, -72);
      g.quadraticCurveTo(k * 12, -70, k * 7, -40);
      g.stroke();
      g.beginPath();
      g.moveTo(k * 62, 0);
      g.lineTo(k * 92, 84);
      g.stroke();
    }
    g.fillStyle = "#ff3b5c";
    g.beginPath();
    g.moveTo(0, 32);
    g.bezierCurveTo(-52, -4, -32, -44, 0, -20);
    g.bezierCurveTo(32, -44, 52, -4, 0, 32);
    g.fill();
  } else if (s === "jul") for (const k of [-1, 1]) {
    g.save();
    g.scale(k * 0.74, 0.74);
    g.translate(70, 6);
    g.rotate(-0.12);
    g.scale(-1, 1);
    g.translate(-24, 0);
    main(g, POSE.jul);
    g.restore();
  }
  else main(g, POSE[s], s === "parfait");
  g.restore();
}
export const NOMS_SIGNES: Record<Signe, string> = { pouce: "Pouce en l’air", victoire: "Victoire", index: "Un doigt", cornes: "Du métal", allo: "Allô ?", paume: "Tope là", poing: "Le poing", jul: "Le signe de JuL", parfait: "Parfait", coeur: "Un cœur à deux" };
/** A quarter turn is a matter of taste. */
