// Things that are drawn on both screens: bottles, signs, strokes of a pen.
import { box, cos, disc, PI, sin, TAU, write, type G } from "./pinceau";
import type { Ronde } from "./textes";
import { ENCRES, type Bouteille } from "./vues";

export const VERRES: Record<Bouteille["couleur"], [string, string]> = { rouge: ["#ff4d5e", "#b3203a"], jaune: ["#ffd23f", "#c98f12"], bleue: ["#4d9dff", "#1f5fc4"], verte: ["#3ddc84", "#17935a"] };
export function signe(g: G, s: Bouteille["signe"], x: number, y: number, r: number, color = "#2b1230") {
  g.save();
  g.translate(x, y);
  g.scale(r / 10, r / 10);
  g.fillStyle = g.strokeStyle = color;
  g.lineWidth = 2;
  g.lineCap = g.lineJoin = "round";
  g.beginPath();
  if (s === "lune") {
    g.arc(0, 0, 9, 0.7, 5.6);
    g.arc(4.6, -1.4, 7, 5, 1.1, true);
    g.fill();
  } else if (s === "étoile") {
    for (let i = 0; i < 10; i++) {
      const a = -PI / 2 + (i * PI) / 5, q = i % 2 ? 4.2 : 10;
      g.lineTo(cos(a) * q, sin(a) * q);
    }
    g.fill();
  } else if (s === "cactus") {
    box(g, -2.8, -10, 5.6, 20, 2.8);
    g.fill();
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(-2, 3);
    g.lineTo(-8, 3);
    g.lineTo(-8, -3);
    g.moveTo(2, 0);
    g.lineTo(8, 0);
    g.lineTo(8, -7);
    g.stroke();
  } else if (s === "moustache") {
    for (const k of [-1, 1]) {
      g.beginPath();
      g.moveTo(0, -3);
      g.bezierCurveTo(k * 5, -7, k * 8, 1, k * 11, -5);
      g.bezierCurveTo(k * 11, 5, k * 3, 6, 0, 2);
      g.fill();
    }
  } else if (s === "poisson") {
    disc(g, -1.5, 0, 7.5, 5);
    g.fill();
    g.beginPath();
    g.moveTo(4, 0);
    g.lineTo(10.5, -5.5);
    g.lineTo(10.5, 5.5);
    g.fill();
    g.fillStyle = "#fff";
    disc(g, -5, -1.2, 1.3);
    g.fill();
  } else {
    g.moveTo(0, 9);
    g.bezierCurveTo(-14, -1, -8, -11, 0, -4.5);
    g.bezierCurveTo(8, -11, 14, -1, 0, 9);
    g.fill();
  }
  g.restore();
}
/** A bottle standing on `y`, `h` high. */
export function bouteille(g: G, b: Bouteille, x: number, y: number, h: number) {
  const [light, dark] = VERRES[b.couleur], k = h / 100;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.fillStyle = "#c79a63";
  box(g, -6, -100, 12, 10, 3);
  g.fill();
  g.fillStyle = light;
  if (b.forme === "ronde") {
    box(g, -7, -92, 14, 34, 4);
    g.fill();
    disc(g, 0, -34, 34);
    g.fill();
  } else if (b.forme === "longue") {
    g.beginPath();
    g.moveTo(-7, -92);
    g.lineTo(7, -92);
    g.lineTo(7, -72);
    g.quadraticCurveTo(19, -64, 19, -50);
    g.lineTo(19, -4);
    g.quadraticCurveTo(19, 0, 14, 0);
    g.lineTo(-14, 0);
    g.quadraticCurveTo(-19, 0, -19, -4);
    g.lineTo(-19, -50);
    g.quadraticCurveTo(-19, -64, -7, -72);
    g.fill();
  } else {
    box(g, -7, -92, 14, 34, 4);
    g.fill();
    box(g, -31, -64, 62, 64, 9);
    g.fill();
  }
  g.fillStyle = dark;
  g.globalAlpha = 0.3;
  if (b.forme === "ronde") {
    g.beginPath();
    g.arc(0, -34, 34, -PI / 2.6, PI / 1.7);
    g.arc(-9, -34, 34, PI / 1.9, -PI / 2.4, true);
    g.fill();
  } else box(g, b.forme === "longue" ? 9 : 18, b.forme === "longue" ? -60 : -58, b.forme === "longue" ? 8 : 11, 54, 5), g.fill();
  g.globalAlpha = 1;
  g.fillStyle = "#fff6e2";
  disc(g, 0, b.forme === "longue" ? -30 : -33, b.forme === "longue" ? 15 : 21);
  g.fill();
  signe(g, b.signe, 0, b.forme === "longue" ? -30 : -33, b.forme === "longue" ? 10 : 13.5);
  g.restore();
}
/** A drawing: strokes in thousandths of the page. */
export interface Trait {
  c: number;
  w: number;
  p: number[];
}
export function traits(g: G, list: Trait[], x: number, y: number, w: number, h: number) {
  g.save();
  g.lineCap = g.lineJoin = "round";
  for (const s of list) {
    g.strokeStyle = g.fillStyle = ENCRES[s.c] ?? ENCRES[0];
    g.lineWidth = (s.w * w) / 1000;
    const at = (i: number): [number, number] => [x + (s.p[i] * w) / 1000, y + (s.p[i + 1] * h) / 1000];
    if (s.p.length < 4) {
      g.beginPath();
      g.arc(...at(0), g.lineWidth / 2, 0, TAU);
      g.fill();
      continue;
    }
    g.beginPath();
    g.moveTo(...at(0));
    // Through the middles, so that a quick hand stays round.
    for (let i = 2; i < s.p.length - 2; i += 2) {
      const [ax, ay] = at(i), [bx, by] = at(i + 2);
      g.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2);
    }
    g.lineTo(...at(s.p.length - 2));
    g.stroke();
  }
  g.restore();
}
/** Strokes as they arrive, in bits: `f` closes the one that is open. */
export function recoitTrait(list: Trait[], open: { on: boolean }, r: { c: number; w: number; p: number[]; f: boolean }) {
  const ok = Array.isArray(r.p) && r.p.length < 2000 && r.p.every((n) => typeof n === "number" && n > -200 && n < 1200);
  if (!ok || list.reduce((n, s) => n + s.p.length, 0) > 60000) return;
  const last = list[list.length - 1];
  if (open.on && last) last.p.push(...r.p);
  else if (r.p.length) list.push({ c: r.c | 0, w: Math.min(120, Math.max(2, r.w)), p: [...r.p] });
  open.on = !r.f;
}
/** One picture for each round, on its title card and in your hands. */
export function embleme(g: G, r: Ronde, x: number, y: number, size: number, t = 0) {
  const fill = (c: string, ...a: [number, number, number, number?, number?]) => {
    g.fillStyle = c;
    disc(g, ...a);
    g.fill();
  }, rect = (c: string, ...a: [number, number, number, number, number]) => {
    g.fillStyle = c;
    box(g, ...a);
    g.fill();
  }, poly = (c: string, ...p: number[]) => {
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.fill();
  }, arc = (c: string, w: number, ax: number, ay: number, q: number, a: number, b: number) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.arc(ax, ay, q, a, b);
    g.stroke();
  }, INK = "#2b1230", beat = sin(t * 4);
  g.save();
  g.translate(x, y);
  g.scale(size / 100, size / 100);
  g.lineCap = g.lineJoin = "round";
  if (r === "telepathie") {
    for (const k of [-1, 1]) {
      fill(k < 0 ? "#ff5d8f" : "#5cc9ff", k * 52, 18, 34);
      fill("#fff", k * 52 - k * 10, 12, 8);
      fill(INK, k * 52 - k * 12, 13, 4);
      for (let i = 0; i < 3; i++) (g.globalAlpha = 0.35 + 0.65 * (((t * 1.4 + i / 3) % 1) > 0.5 ? 1 : 0)), arc("#ffd23f", 6, k * 52, 18, 46 + i * 13, k < 0 ? -1.05 : PI + 0.35, k < 0 ? -0.35 : PI + 1.05);
      g.globalAlpha = 1;
    }
  } else if (r === "shaker") {
    g.rotate(beat * 0.12);
    poly("#dfe7f2", -38, -20, 38, -20, 28, 78, -28, 78);
    poly("#b9c5d6", 12, -20, 38, -20, 28, 78, 8, 78);
    poly("#c3cfdf", -34, -26, 34, -26, 20, -62, -20, -62);
    rect("#ffd23f", -13, -84, 26, 24, 7);
    poly("#ff5d8f", 0, 4, 9, 24, 30, 24, 13, 38, 20, 60, 0, 46, -20, 60, -13, 38, -30, 24, -9, 24);
  } else if (r === "plateau") {
    g.rotate(beat * 0.09);
    rect("#ffd23f", -84, 34, 168, 14, 7);
    poly("rgba(255,255,255,.85)", -62, -34, -14, -34, -36, -2, -36, 28, -40, 28, -40, -2);
    fill("#ff5d8f", -38, -20, 14, 6);
    rect("#8d5a3b", 6, 2, 56, 32, 6);
    rect("#fff1d6", 6, -10, 56, 16, 7);
    fill("#ff3355", 34, -17, 9);
  } else if (r === "rire") {
    fill("#ffd23f", 0, 0, 74);
    arc(INK, 8, -28, -8, 15, PI * 1.1, PI * 1.9);
    arc(INK, 8, 28, -8, 15, PI * 1.1, PI * 1.9);
    g.fillStyle = INK;
    g.beginPath();
    g.arc(0, 16, 38, 0, PI);
    g.fill();
    fill("#ff5d8f", 0, 42, 20, 10);
    fill("#5cc9ff", -64 - beat * 3, 12, 10, 16, 0.5);
    fill("#5cc9ff", 64 + beat * 3, 12, 10, 16, -0.5);
  } else if (r === "mime") {
    fill("#fff", 0, 6, 64, 70);
    for (const k of [-1, 1]) {
      poly(INK, k * 26 - 10, 0, k * 26, -34, k * 26 + 10, 0, k * 26, 30);
      fill("#fff", k * 26, -1, 8);
      fill(INK, k * 26 + beat * 3, 0, 5);
    }
    fill("#ff3355", 0, 48, 16, 7);
    fill("#ff5d8f", 0, -62, 56, 17);
    rect("#ff5d8f", -5, -90, 10, 22, 5);
  } else if (r === "nous") {
    poly("#ffd23f", -54, 26, -60, -34, -28, -8, 0, -52, 28, -8, 60, -34, 54, 26);
    rect("#ff9f1c", -54, 30, 108, 18, 7);
    fill("#ff5d8f", 0, 6, 9);
    fill("#5cc9ff", -30, 12, 7);
    fill("#5cc9ff", 30, 12, 7);
  } else if (r === "flan") {
    g.scale(1 + beat * 0.03, 1 - beat * 0.05);
    fill("#fff1d6", 0, 62, 86, 14);
    poly("#ffd98a", -58, 58, -40, -30, 40, -30, 58, 58);
    poly("#b3541e", -45, -4, -40, -34, 40, -34, 45, -4, 28, 10, 16, -4, 0, 14, -14, -2, -30, 12);
    fill("#c9672b", 0, -34, 40, 11);
    fill(INK, -16, 26, 6);
    fill(INK, 16, 26, 6);
    arc(INK, 5, 0, 32, 10, 0.2, PI - 0.2);
  } else if (r === "monstre") {
    fill("#8f7ae0", 0, -14, 58, 50);
    fill("#fff", 0, -22, 25);
    fill(INK, beat * 7, -20, 12);
    poly("#ffd23f", -46, -46, -64, -88, -22, -58);
    poly("#ffd23f", 46, -46, 64, -88, 22, -58);
    rect("#fff", -90, 32, 180, 4, 2);
    poly("#2ec4a6", -56, 40, 56, 40, 40, 72, 22, 58, 0, 80, -22, 58, -40, 72);
  } else if (r === "dessin") {
    g.rotate(0.7 + beat * 0.05);
    rect("#ff9f1c", -17, -80, 34, 116, 4);
    rect("#ffb84d", -17, -80, 12, 116, 4);
    rect("#ff7d9f", -17, -96, 34, 22, 8);
    poly("#ffe3b8", -17, 36, 17, 36, 0, 76);
    poly(INK, -6, 62, 6, 62, 0, 78);
  } else if (r === "souffle") {
    const q = 0.75 + 0.25 * beat;
    g.globalAlpha = 0.25;
    fill("#7be0a6", 0, 0, 84 * q);
    g.globalAlpha = 0.45;
    fill("#a5f0c8", 0, 0, 62 * q);
    g.globalAlpha = 1;
    fill("#fff2c9", 0, 0, 40);
    fill("#e5d2a0", -12, -8, 8);
    fill("#e5d2a0", 12, 10, 11);
  } else if (r === "question") {
    write(g, "?", -34, 4, { size: 120, color: "#ff5d8f" });
    write(g, "!", 36, 4, { size: 120, color: "#5cc9ff" });
  } else {
    poly("#fff1d6", -72, -44, 72, -44, 72, 48, -72, 48);
    poly("#ffdfa8", -72, -44, 72, -44, 0, 14);
    g.fillStyle = "#ff3355";
    g.save();
    g.translate(0, 8);
    signe(g, "cœur", 0, 0, 24 + beat * 2, "#ff3355");
    g.restore();
  }
  g.restore();
}
