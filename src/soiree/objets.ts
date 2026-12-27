// Things that are drawn on both screens: bottles, signs, strokes of a pen.
import { escargot } from "./bidules";
import { enseigne } from "./enseignes";
import { boite, chapeau, gant as gantelet, nuee, PAPIERS, petoire, pomme, saucisson } from "./accessoires";
import { masque, neutre, poignee } from "./masque";
import { chanvre } from "./pictos";
import { abs, box, cos, disc, lerp, max, PI, sin, smooth, TAU, write, type G } from "./pinceau";
import { oeilGeant } from "./oeil-geant";
import { gant } from "./signes";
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
export function coussinPeteur(g: G, x: number, y: number, r: number, mot: string) {
  g.save();
  g.translate(x, y);
  g.fillStyle = "#b3203a";
  g.beginPath();
  g.moveTo(-r * 0.22, r * 0.8);
  g.lineTo(-r * 0.34, r * 1.45);
  g.quadraticCurveTo(0, r * 1.62, r * 0.34, r * 1.45);
  g.lineTo(r * 0.22, r * 0.8);
  g.fill();
  g.fillStyle = "#ff4d6b";
  disc(g, 0, 0, r * 1.12, r);
  g.fill();
  g.fillStyle = "rgba(255,255,255,.3)";
  disc(g, -r * 0.45, -r * 0.5, r * 0.3, r * 0.15, -0.6);
  g.fill();
  write(g, mot, 0, r * 0.06, { size: r * 0.56, color: "#ffe9d6" });
  g.restore();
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
  if (enseigne(g, r, t)) return g.restore();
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
  } else if (r === "prout") {
    coussinPeteur(g, 0, -14, 62 + beat * 5, "Chut");
  } else if (r === "memory") {
    for (const [k, c] of [[-1, "#5cc9ff"], [1, "#ff5d8f"]] as const) {
      g.save();
      g.translate(k * 38, k * 6);
      g.rotate(k * (0.14 + beat * 0.03));
      rect("#fff6e2", -34, -56, 68, 104, 12);
      for (const [ax, ay, q] of [[-12, 0, 15], [10, -5, 18], [2, 12, 15]]) fill(c, ax, ay, q);
      fill(INK, -7, 0, 3);
      fill(INK, 7, 0, 3);
      arc(INK, 3, 0, 7, 5, 0.2, PI - 0.2);
      g.restore();
    }
  } else if (r === "labyrinthe") {
    rect("#8a6780", -72, -72, 144, 144, 14);
    g.strokeStyle = "#fff1d6";
    g.lineWidth = 9;
    g.beginPath();
    for (const [ax, ay, bx, by] of [[-72, -30, -24, -30], [-24, -30, -24, 24], [24, -72, 24, -8], [24, -8, 72, -8], [-24, 24, 30, 24], [30, 24, 30, 72], [-48, 24, -48, 72]]) g.moveTo(ax, ay), g.lineTo(bx, by);
    g.stroke();
    fill("#fff", 50, 44 + beat * 3, 13, 15);
    fill("#b08a5e", 50, 40 + beat * 3, 5, 3);
    fill("#ff5d8f", -50, -51, 13);
  } else if (r === "soleil") {
    g.rotate(beat * 0.14);
    for (const k of [-1, 1]) {
      g.fillStyle = "#fff0cf";
      g.beginPath();
      g.moveTo(k * 34, -30);
      g.bezierCurveTo(k * 88, -30, k * 96, -66, k * 80, -96);
      g.bezierCurveTo(k * 72, -64, k * 54, -54, k * 24, -54);
      g.fill();
      fill("#74452c", k * 62, -8, 26, 13, k * 0.4);
    }
    fill("#9b6242", 0, 0, 56, 62);
    fill("#dcae82", 0, 32, 50, 30);
    for (const k of [-1, 1]) fill("#fff", k * 22, -12, 15, 17), fill(INK, k * 22 - 3, -10, 7, 8), fill("#6b3527", k * 20, 26, 7, 9);
    arc("#ffc93c", 6, 0, 42, 14, 0, PI);
    rect("#3b2018", -30, -64, 60, 20, 10);
  } else if (r === "zapping") {
    g.lineWidth = 7;
    g.strokeStyle = "#dfe7f2";
    g.beginPath();
    g.moveTo(-34, -92);
    g.lineTo(0, -56);
    g.lineTo(38, -88);
    g.stroke();
    rect("#ff9f1c", -84, -58, 168, 122, 22);
    rect(INK, -68, -42, 108, 90, 14);
    for (let i = 0; i < 5; i++) rect(["#ff5d8f", "#ffd23f", "#2ec4a6", "#5cc9ff", "#b794ff"][(i + Math.floor(t * 3)) % 5], -60 + i * 19, -34, 17, 74, 3);
    fill("#fff6e2", 62, -20, 10);
    fill("#fff6e2", 62, 12, 10);
  } else if (r === "bruiteur") {
    fill("#ff3355", -24, 4, 48, 34 + beat * 8);
    fill("#5d1330", -24, 4, 34, 19 + beat * 8);
    rect("#fff", -48, -14 - beat * 8, 48, 9, 4);
    for (let i = 0; i < 3; i++) (g.globalAlpha = 0.4 + 0.6 * max(0, sin(t * 6 - i))), arc("#ffd23f", 8, 16, 4, 28 + i * 20, -0.7, 0.7);
    g.globalAlpha = 1;
  } else if (r === "clown") {
    for (const [ax, ay] of [[-60, -26], [60, -26], [-66, 8], [66, 8]]) fill("#ff9f1c", ax, ay, 30);
    fill("#fff1d6", 0, 4, 60, 64);
    for (const k of [-1, 1]) fill("#5cc9ff", k * 24, -14, 15, 22), fill(INK, k * 24, -10, 7, 9);
    arc("#ff3355", 13, 0, 18, 34, 0.25, PI - 0.25);
    fill("#ff3355", 0, 12 + beat * 2, 18);
    poly("#b794ff", -30, -56, 30, -56, 6 + beat * 4, -100);
  } else if (r === "photo") {
    rect("#3a86ff", -80, -40, 160, 104, 20);
    rect("#3a86ff", -34, -62, 68, 34, 10);
    fill("#fff6e2", 0, 12, 42);
    fill(INK, 0, 12, 31);
    fill("#5cc9ff", -9, 3, 10);
    fill(abs(beat) > 0.9 ? "#fff" : "#ffd23f", 56, -20, 9);
  } else if (r === "envers") {
    g.rotate(0.35 + beat * 0.08);
    rect("#33203f", -11, 0, 22, 82, 9);
    fill("#dfe7f2", 0, -34, 40);
    g.strokeStyle = "rgba(43,18,48,.35)";
    g.lineWidth = 5;
    for (let i = -1; i < 2; i++) g.beginPath(), g.moveTo(-36, -34 + i * 17), g.lineTo(36, -34 + i * 17), g.stroke();
    poly("#ffd23f", 48, -84, 74, -92, 62, -66, 86, -68, 50, -30, 60, -56, 40, -54);
  } else if (r === "louche") {
    g.rotate(-0.5 + beat * 0.07);
    rect("#c3cfdf", -8, -88, 16, 110, 8);
    fill("#dfe7f2", 0, 42, 48, 38);
    fill("#ff9f1c", 0, 32, 40, 24);
    write(g, "7", -14, 32, { size: 30, color: INK });
    write(g, "3", 13, 36, { size: 30, color: INK });
  } else if (r === "detecteur") {
    fill("#fff1d6", 0, 0, 62, 58);
    for (const k of [-1, 1]) fill("#fff", k * 26, -20, 15), fill(INK, k * 26, -18, 7);
    rect("#ffb48f", -10, -4, 66 + 22 * beat + 22, 21, 10);
    arc(INK, 7, -8, 32, 16, 0.2, PI - 0.6);
  } else if (r === "bombe") {
    arc("#c9a26a", 9, 34, -66, 34, PI, PI * 1.62);
    for (let i = 0; i < 8; i++) (g.globalAlpha = 0.5 + 0.5 * abs(sin(t * 21 + i * 2))), arc(i % 2 ? "#ffd23f" : "#ff8a3d", 6, 46 + cos(i * 0.785) * 17, -98 + sin(i * 0.785) * 17, 1, 0, 7);
    g.globalAlpha = 1;
    rect("#4a3b52", -20, -76, 40, 24, 6);
    fill("#231829", 0, 14, 68 + beat);
    fill("rgba(255,255,255,.28)", -26, -14, 17, 11, -0.7);
    for (const k of [-1, 1]) fill("#fff", k * 20, 10, 13, 16), fill(INK, k * 20 + 3, 13, 6);
    arc("#fff", 6, 0, 46, 13, PI + 0.3, -0.3);
  } else if (r === "buffet") {
    rect("#fff6e2", -92, 18, 184, 58, 8);
    for (let i = 0; i < 6; i++) rect(i % 2 ? "#ff5d6f" : "#fff6e2", -92 + i * 30.7, 18, 30.7, 58, 0);
    rect("#b8443f", -70, -16, 92, 34, 17);
    for (let i = 0; i < 4; i++) fill("#ffd7c2", -52 + i * 19, 1, 4);
    fill("#ffd23f", 54, 4, 30, 24);
    fill("#ff9f1c", 54, 0, 22, 9);
    for (let i = 0; i < 3; i++) {
      const ax = -66 + i * 58 + beat * 5, ay = -52 - abs(sin(t * 7 + i)) * 7;
      for (const q of [-13, 0, 13]) fill(INK, ax + q, ay, q ? 9 : 8);
      for (const q of [-9, 0, 9]) arc(INK, 3, ax + q, ay + 8, 8, 0.4, 2.2);
    }
  } else if (r === "regard") {
    oeilGeant(g, 0, 0, 76, { ferme: (t * 0.45) % 1 > 0.9 ? 1 : 0, rouge: 0.45 + 0.4 * sin(t), vers: { x: 200 * sin(t * 1.3), y: 30 }, color: "#ff7d9f", t });
  } else if (r === "gobe") {
    fill("#ff5d8f", 0, 6, 74, 70);
    for (const k of [-1, 1]) fill("#fff", k * 26, -40, 18), fill(INK, k * 26, -42, 8);
    fill(INK, 0, 26, 42, 26 + beat * 12);
    fill("#ff3355", 0, 40 + beat * 6, 26, 10 + beat * 3);
    fill("#e2a95c", -9, -84 + ((t * 60) % 88), 13, 11), fill("#e2a95c", 9, -84 + ((t * 60) % 88), 14, 12);
  } else if (r === "signes") {
    gant(g, (["pouce", "cornes", "victoire"] as const)[Math.floor(t * 0.8) % 3], 0, 0, 88, 0.1 * beat);
  } else if (r === "sourire") {
    fill("#ffd23f", 0, 0, 74);
    for (const k of [-1, 1]) fill(INK, k * 26, -14, 9, 12);
    arc(INK, 9, 0, beat > 0.5 ? 14 : 30, 26, beat > 0.5 ? 0.3 : 0.15 + 0.5, beat > 0.5 ? PI - 0.3 : PI - 0.65);
    g.save();
    g.translate(64, 44);
    g.rotate(0.2 + beat * 0.1);
    rect("#ff2f48", -24, -36, 48, 72, 7);
    g.restore();
  } else if (r === "louvre") {
    poly("#a8dcea", 0, -84, 96, 66, 0, 66);
    poly("#5fa8c4", 0, -84, 0, 66, -96, 66);
    g.strokeStyle = "rgba(255,255,255,.7)";
    g.lineWidth = 3;
    for (let i = 1; i < 5; i++) g.beginPath(), g.moveTo(-i * 19, -84 + i * 30), g.lineTo(i * 19, -84 + i * 30), g.stroke();
    g.translate(0, 34 + beat * 5);
    poly("#ffd23f", -40, 20, -46, -24, -22, -6, 0, -40, 22, -6, 46, -24, 40, 20);
    for (const [ax, c] of [[-46, "#ff3b5c"], [0, "#5cc9ff"], [46, "#22e08f"]] as const) fill(c, ax, ax ? -26 : -42, 7);
  } else if (r === "chante") {
    rect("#8e1027", -66, -88, 132, 150, 40);
    rect("#f0304b", -52, -76, 104, 130, 32);
    for (const k of [-1, 1]) rect("#d02640", k * 66 - 17, -6, 34, 74, 14);
    rect("#d02640", -70, 40, 140, 36, 16);
    for (let i = 0; i < 3; i++) (g.globalAlpha = 1 - ((t * 0.6 + i / 3) % 1)), write(g, i % 2 ? "♪" : "♫", -30 + i * 32, 10 - ((t * 0.6 + i / 3) % 1) * 90, { size: 40, family: "sans-serif", color: "#ffd23f" });
    g.globalAlpha = 1;
  } else if (r === "coussin") {
    coussinPeteur(g, 0, -10, 66 + beat * 7, "Prout");
  } else if (r === "cartes") {
    for (const [k, c] of [[-1, "#ff5d8f"], [1, "#fff6e2"]] as const) {
      g.save();
      g.translate(k * 34, k * 6);
      g.rotate(k * (0.2 + 0.03 * beat));
      rect("rgba(0,0,0,.25)", -36, -54, 78, 118, 12), rect("#fff6e2", -40, -60, 78, 118, 12), rect(c, -33, -53, 64, 104, 8);
      if (k < 0) write(g, "?", 0, 2, { size: 70, color: "#fff6e2" });
      else {
        g.lineCap = "round";
        arc("#ff8a6b", 17, -2, 2, 19, -2.8, 1.5), arc("#ffb8a0", 7, -2, 2, 19, -2.8, 1.5);
        poly("#ff6f52", 2, 20, -18, 14, -16, 34);
      }
      g.restore();
    }
  } else if (r === "nenuphars") {
    fill("#1b7f9c", 0, 34, 96, 44), fill("#2ea2c0", 0, 30, 90, 38);
    for (const [ax, ay, c] of [[-44, 40, "#ffc531"], [46, 46, "#ff5d8f"]] as const) fill("rgba(0,0,0,.25)", ax, ay + 7, 40, 18), fill(c, ax, ay, 40, 18), poly("#2ea2c0", ax, ay, ax + 44, ay - 12, ax + 44, ay + 6);
    const q = (t * 0.7) % 1, ax = lerp(-44, 46, smooth(q)), ay = 14 - 84 * sin(PI * smooth(q));
    fill("#2fc46b", ax, ay, 27, 23);
    for (const k of [-1, 1]) fill("#2fc46b", ax + k * 13, ay - 19, 10), fill("#fff", ax + k * 13, ay - 20, 7), fill(INK, ax + k * 13, ay - 20, 3.4);
    arc(INK, 4, ax, ay - 1, 11, 0.2, PI - 0.2);
  } else if (r === "lifting") {
    g.translate(0, 8), g.scale(0.74, 0.74);
    const f = neutre();
    f[8] = 0.7 * beat, f[9] = -0.6 * beat, f[0] = -0.5 * beat, f[1] = -0.7, f[4] = 0.4 + 0.4 * beat, f[14] = 0.3, f[15] = 0.4 + 0.5 * beat;
    masque(g, f, t);
    poignee(g, f, 4, t, true, 15), poignee(g, f, 0, t, true, 15);
  } else if (r === "guimauve") {
    for (const [k, c] of [[1, "#ff5a1f"], [0.66, "#ff9f1c"], [0.36, "#ffe36b"]] as const) for (const q of [-46, 0, 46]) poly(c, q - 32 * k, 84, q - 26 * k, 40, q + 9 * sin(t * 7 + q), 84 - (q ? 74 : 100) * k, q + 28 * k, 42, q + 32 * k, 84);
    g.strokeStyle = "#8a5a34", (g.lineWidth = 9), g.beginPath(), g.moveTo(0, -34), g.lineTo(98, -88), g.stroke();
    for (let i = 0; i < 12; i++) (g.fillStyle = `rgb(${lerp(255, 206, abs(sin(i * 0.8 + 1)))},${lerp(250, 126, abs(sin(i * 0.8 + 1)))},${lerp(243, 54, abs(sin(i * 0.8 + 1)))})`), g.beginPath(), g.moveTo(0, -30), g.arc(0, -30, 47, t + i * 0.524, t + i * 0.524 + 0.56), g.fill();
    fill("#fffaf4", 0, -30, 33);
    for (const k of [-1, 1]) fill(INK, k * 12, -34, 4, 5.5), fill("rgba(255,120,150,.6)", k * 20, -24, 5, 3.5);
    arc(INK, 4, 0, -26, 8, 0.2, PI - 0.2);
  } else if (r === "colonel") {
    chanvre(g, 0, 44, 116, 0.05 * beat, "#4c6a2f", "rgba(0,0,0,.2)");
    poly("#fbf4e2", -22, 92, -34, -50, 34, -50, 22, 92), rect("#ff6a2b", -34, -60, 68, 14, 7);
    poly("#46602b", -44, -22, -54, -48, 54, -48, 44, -22), rect("#8e1c2f", -44, -28, 88, 10, 2), fill("#ffc531", 0, -36, 9);
    for (const k of [-1, 1]) fill("#ffe4df", k * 13, 2, 10, 9), fill(INK, k * 12, 4, 4), poly("#e6d3b4", k * 2, -8, k * 25, -8, k * 25, 0, k * 2, 0);
    poly("#cfc8c4", 0, 18, 26, 16, 44, 6 - 4 * beat, 36, 32, 0, 28, -36, 32, -44, 6 - 4 * beat, -26, 16);
  } else if (r === "western") {
    nuee(g, 74, 26, 40, t, 0.9);
    petoire(g, -34, 42, 1.25, -0.08 - 0.1 * beat, 1);
    chapeau(g, -4, -42, 74, "#8a4a2a", -0.08 + 0.04 * beat);
  } else if (r === "sumo") {
    fill("#1b7f9c", 0, 26, 98, 58), fill("#8a4a1c", 0, 32, 80, 44), fill("#e39a3f", 0, 22, 80, 44), fill("#ffcf5c", 0, 22, 68, 36);
    for (const [ax, ay] of [[-34, 36], [6, 44], [40, 30], [0, 4]]) fill("#c93a2c", ax, ay, 9, 6);
    for (const [k, c, d] of [[-1, "#ff5d8f", "#ffd9c2"], [1, "#5cc9ff", "#e8b890"]] as const) {
      const ax = k * (26 + 12 * (1 - beat));
      fill(d, ax, -8, 27, 23), fill(c, ax, 0, 27, 14), fill(d, ax, -38, 19);
      fill(INK, ax - k * 5, -40, 3), fill(INK, ax - k * 13, -40, 3), arc(INK, 3, ax - k * 8, -28, 5, PI + 0.3, TAU - 0.3);
    }
  } else if (r === "colle") {
    fill("rgba(255,255,255,.16)", 0, -10, 82 + 6 * beat), fill("#2ec4a6", 0, -10, 58), arc("#fff", 7, 0, -10, 58, 0, TAU);
    rect("#ffd9c2", -20, -24, 40, 118, 20), rect("#ffb9a6", -13, -19, 26, 28, 12);
    for (let i = 0; i < 3; i++) fill("#9fe3ff", -34 + i * 34, 28 + ((t * 40 + i * 24) % 54), 5, 8);
  } else if (r === "saucisson") {
    rect("#c98f52", -92, -4, 184, 62, 26);
    saucisson(g, 0, 12, 0.72, 0.03 * beat, t);
    gantelet(g, 24 + 12 * beat, -48, 0.62, PI * 0.72, 0.4 * beat, "#ff5d8f");
  } else if (r === "boites") {
    for (const k of [0, 1]) boite(g, k ? 50 : -50, 10 + (k ? 10 : 0), 0.42, PAPIERS[k], k ? 0 : 0.25 + 0.2 * beat, t, false);
    write(g, "?", 50, 26, { size: 62, color: "#fff6e2" });
  } else if (r === "connais") {
    for (const [k, c] of [[-1, "#ff5d8f"], [1, "#5cc9ff"]] as const) fill(c, k * 42, 44, 46, 34), fill(c, k * 42, -8, 34), fill("#fff", k * 32, -12, 9), fill(INK, k * 32 - k * 3, -12, 4.5);
    fill("#fff6e2", 0, -62, 34, 28), poly("#fff6e2", -14, -42, 14, -42, 26, -22);
    write(g, "?", 0, -60, { size: 48 + 5 * beat, color: INK });
  } else if (r === "patate") {
    pomme(g, 0, 12, 76, t, 0.6 + 0.4 * beat, 0.5, 0.08 * sin(t * 6));
  } else if (r === "barbichette") {
    fill("#ffd9c2", 0, -18, 66, 62);
    for (const k of [-1, 1]) fill(INK, k * 22, -28, 6), rect(INK, k * 22 - 13, -46 - 4 * beat, 26, 6, 3);
    arc(INK, 5, 0, -4 + 10 * (1 - beat), 14, 0.2, PI - 0.2);
    poly("#8a4a2a", -28, 30, 0, 40, 28, 30, 18, 58, 26 + 14 * beat, 94, -6, 66);
    gantelet(g, 40 + 10 * beat, 88, 0.42, PI * 1.02, 0.9, "#5cc9ff");
  } else if (r === "goutte") {
    poly("rgba(255,255,255,.22)", -60, -30, 60, -30, 46, 96, -46, 96), poly("#ffb21c", -59, -24, 59, -24, 45, 92, -45, 92);
    fill("#ffb21c", 0, -24, 59, 13), arc("#fff6e2", 5, 0, 24, 76, -2.44, -0.7);
    g.strokeStyle = "#fff", (g.lineWidth = 7), (g.lineJoin = "round"), g.beginPath(), g.moveTo(-62, -34), g.lineTo(-47, 96), g.lineTo(47, 96), g.lineTo(62, -34), g.stroke();
    const q = (t * 0.9) % 1;
    fill("#ffb21c", 0, -100 + 62 * q * q, 9, 13);
    if (q > 0.7) fill("#ffb21c", 74, -20 + 90 * (q - 0.7) * 3, 6, 9);
  } else if (r === "garcon") {
    g.save(), g.rotate(0.1 * beat);
    fill("#9aa6bb", 0, 44, 100, 24), fill("#eef2f9", 0, 38, 100, 22), fill("#c3cddd", 0, 38, 76, 15);
    poly("rgba(255,255,255,.3)", -34 + 14 * beat, -74, 34 + 14 * beat, -74, 24 + 14 * beat, 36, -24 + 14 * beat, 36), poly("#ffb21c", -30 + 14 * beat, -46 - 5 * beat, 30 + 14 * beat, -46 + 5 * beat, 23 + 14 * beat, 34, -23 + 14 * beat, 34);
    g.restore();
    for (const k of [-1, 1]) poly("#ff5d8f", 0, 84, k * 34, 66, k * 34, 102);
    fill("#fff6e2", 0, 84, 9);
  } else if (r === "pong") {
    for (const [ax, ay] of [[-52, -14], [52, -14], [0, 22]]) poly("#e8304f", ax - 38, ay - 30, ax + 38, ay - 30, ax + 27, ay + 58, ax - 27, ay + 58), fill("#fff6e2", ax, ay - 30, 40, 13), fill("#ffb21c", ax, ay - 29, 33, 9);
    const q = (t * 0.8) % 1;
    fill("#fff", -86 + 86 * q, 10 - 250 * q * (1 - q) - 20 * q, 15), arc("rgba(182,224,82,.7)", 8, 84, -76, 18 + 5 * beat, 0.5, 4.6);
  } else if (r === "enchere") {
    rect("#6e3524", -64, 62, 128, 30, 12);
    g.save(), g.translate(20, 30), g.rotate(-0.75 + 0.3 * beat);
    rect("#8a4b22", -9, -20, 18, 120, 9), rect("#5a2d14", -62, -58, 124, 56, 14), rect("#ffcf3f", -48, -62, 13, 64, 5), rect("#ffcf3f", 35, -62, 13, 64, 5);
    g.restore();
  } else if (r === "front") {
    fill("#ffd9c2", 0, 26, 70, 66);
    for (const k of [-1, 1]) fill(INK, k * 24, 26, 7), arc(INK, 5, k * 24, 12, 13, PI + 0.4, TAU - 0.4);
    arc(INK, 5, 0, 48, 16, 0.2, PI - 0.2);
    rect("#12060f", -78, -62, 156, 66, 14), rect("#ff5d8f", -70, -54, 140, 50, 9);
    write(g, "???", 0, -28, { size: 38 + 3 * beat, color: INK });
  } else if (r === "levres") {
    const o = 14 + 14 * (1 + beat);
    fill("#5e1024", 0, 6, 66, o), arc("#ff5d8f", 20, 0, 6, 68, 0.1, PI - 0.1);
    g.strokeStyle = "#ff5d8f", (g.lineWidth = 20), (g.lineJoin = "round"), g.beginPath(), g.moveTo(-68, 10), g.bezierCurveTo(-46, -34 - o * 0.4, -14, -40 - o * 0.4, 0, -22 - o * 0.3), g.bezierCurveTo(14, -40 - o * 0.4, 46, -34 - o * 0.4, 68, 10), g.stroke();
    g.strokeStyle = "#fff6e2", (g.lineWidth = 12), (g.lineCap = "round"), g.beginPath(), g.moveTo(-84, 84), g.lineTo(84, -84), g.stroke();
  } else if (r === "statues") {
    rect("#ff8a3d", -84, -84, 168, 168, 16);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) (i + k) % 2 || rect("rgba(255,255,255,.18)", -80 + k * 42, -80 + i * 42, 36, 36, 6);
    g.strokeStyle = INK, (g.lineWidth = 24), (g.lineCap = g.lineJoin = "round"), g.beginPath(), g.moveTo(-58, -40 - beat * 6), g.lineTo(0, -12), g.lineTo(58, -40 - beat * 6), g.moveTo(0, -12), g.lineTo(0, 26), g.moveTo(-28, 74), g.lineTo(0, 26), g.lineTo(28, 74), g.stroke(), fill(INK, 0, -48, 20);
  } else if (r === "limbo") {
    for (const k of [-1, 1]) rect("#8a4b22", k * 72 - 8, -52, 16, 134, 6), fill("#ff7a2a", k * 72, -70, 17, 26 + beat * 4), fill("#ffe36b", k * 72, -64, 8, 14);
    for (let i = 0; i < 6; i++) rect(i % 2 ? "#fff6e2" : "#ff3f55", -72 + i * 24, 2, 24, 12, 0);
    g.strokeStyle = "#5cc9ff", (g.lineWidth = 20), (g.lineCap = g.lineJoin = "round"), g.beginPath(), g.moveTo(24, 78), g.lineTo(26, 48), g.lineTo(-22, 38 + beat * 3), g.stroke(), fill("#5cc9ff", -48, 38 + beat * 3, 17);
  } else if (r === "jacques") {
    rect("#fff6e2", -86, -76, 172, 104, 26), poly("#fff6e2", -34, 20, 6, 20, -44, 62);
    write(g, "« … »", 0, -20, { size: 62, color: INK });
    g.save(), g.translate(52, 58), g.rotate(0.12 * beat), rect("#ff5d8f", -11, -52, 22, 62, 11), fill("#ff5d8f", 0, 20, 30, 26), g.restore();
  } else if (r === "smack") {
    g.scale(0.95 + beat * 0.05, 0.95 + beat * 0.05);
    fill("#5e1024", 0, 4, 54, 15), poly("#ff3f6e", -92, 0, -44, -42, 0, -24, 44, -42, 92, 0, 40, -8, -40, -8), arc("#ff3f6e", 26, 0, -12, 58, 0.35, PI - 0.35);
    fill("rgba(255,255,255,.5)", -26, 34, 18, 6, 0.1), signe(g, "cœur", 62, -70, 13 + beat * 2, "#ff5d8f");
  } else if (r === "piou") {
    rect("#2b2b36", -46, -84, 92, 168, 18), rect("#fff1b8", -37, -70, 74, 136, 8);
    fill("#ffd23f", 0, 12 + beat * 3, 30), fill("#ffd23f", 0, -18 + beat * 3, 22), poly("#ff8a1f", -7, -16 + beat * 3, 7, -16 + beat * 3, 0, -6 + beat * 3);
    for (const k of [-1, 1]) fill(INK, k * 9, -24 + beat * 3, 3.5), arc("#ffd23f", 7, k * 50, -10, 20 + 6 * (1 + beat), k > 0 ? -0.8 : PI - 0.8, k > 0 ? 0.8 : PI + 0.8);
  } else if (r === "intrus") {
    for (let i = 0; i < 9; i++) {
      const x = ((i % 3) - 1) * 56, y = (((i / 3) | 0) - 1) * 56, o = i === 5;
      fill(o ? "#ff5d8f" : "#5cc9ff", x, y + (o ? -3 * Math.abs(beat) : 0), 25);
      for (const k of [-1, 1]) fill("#fff", x + k * 8, y - 5, 7), fill(INK, x + k * 8 + (o ? 3 : 0), y - 5, 3.4);
      arc(INK, 4, x, y + (o ? 16 : 6), 8, o ? PI + 0.3 : 0.3, o ? TAU - 0.3 : PI - 0.3);
    }
    arc("#ffe36b", 8, 56, 0, 35 + 2 * beat, 0, TAU);
  } else if (r === "episode") {
    rect("#7a4a2a", -88, -62, 176, 132, 20), rect("#bfe9ff", -72, -48, 118, 100, 14), rect("#8fd07a", -72, 18, 118, 34, 8);
    g.strokeStyle = "#7a4a2a", (g.lineWidth = 8), (g.lineCap = "round"), g.beginPath(), g.moveTo(-34, -98), g.lineTo(0, -62), g.lineTo(38, -102), g.stroke();
    poly("#f6b89a", -46, -26 + beat * 3, 18, -30 + beat * 3, 24, 28 + beat * 3, -50, 26 + beat * 3), fill("#fff", -26, -8 + beat * 3, 12), fill("#fff", 4, -9 + beat * 3, 11), fill(INK, -23, -7 + beat * 3, 5), fill(INK, 1, -7 + beat * 3, 5), poly(INK, -28, 12 + beat * 3, 8, 11 + beat * 3, 0, 20 + 5 * Math.abs(beat), -22, 20 + 5 * Math.abs(beat));
    fill("#ffcf3f", 66, -22, 10), fill("#ffcf3f", 66, 10, 10);
  } else if (r === "doublage") {
    poly("#2a2433", -84, -20, 84, -22, 86, 72, -82, 74);
    g.save(), g.translate(-84, -24), g.rotate(-0.28 - 0.12 * Math.abs(beat)), poly("#fff6e2", 0, -30, 170, -32, 170, -2, 0, 0);
    for (let i = 0; i < 4; i++) poly("#2a2433", 14 + i * 40, -30, 34 + i * 40, -31, 24 + i * 40, -1, 4 + i * 40, 0);
    g.restore(), poly("#ff3f6e", -40, 24, -18, 6, 0, 14, 18, 6, 40, 24, 0, 52 + beat * 4), poly("#5e1024", -28, 25, 28, 25, 0, 36 + beat * 4);
  } else if (r === "proces") {
    g.save(), g.translate(-8, -6), g.rotate(-0.5 + 0.18 * beat), rect("#8a5a2a", -8, -10, 16, 100, 7), rect("#c98f5a", -46, -52, 92, 48, 10), rect("#7a4a22", -54, -56, 16, 56, 6), rect("#7a4a22", 38, -56, 16, 56, 6), g.restore();
    rect("#7a4a22", -84, 66, 104, 20, 8);
  } else if (r === "rot") {
    fill("#ff9f6a", -34, 8, 52), fill("#fff", -50, -14, 13), fill("#fff", -20, -16, 13), fill(INK, -48, -12, 6), fill(INK, -18, -14, 6), fill("#4a0f22", -14, 28, 17 + 3 * beat, 20 + 4 * beat);
    for (let i = 0; i < 3; i++) arc(["#a8e06a", "#8ccf4a", "#6fb03a"][i], 13 - i * 2, 6, 24, 40 + i * 26 + 4 * beat, -0.6, 0.5);
  } else if (r === "vannes") {
    for (const [x, y, c, a] of [[-34, -30, "#5cc9ff", -0.12], [34, -4, "#ffcf3f", 0.1], [-20, 38, "#ff5d8f", -0.05]] as const) {
      g.save(), g.translate(x, y + 2 * beat * (x > 0 ? 1 : -1)), g.rotate(a), rect(c, -58, -27, 116, 54, 18), poly(c, -30, 20, -4, 20, -38, 44);
      for (let i = 0; i < 3; i++) write(g, "ha", -34 + i * 34, 2 + (i % 2) * 5, { size: 30, color: INK });
      g.restore();
    }
  } else if (r === "escargots") {
    escargot(g, -4, 14, 74, "#ff5d8f", t, { va: 0.6 });
  } else if (r === "verlan") {
    for (const k of [-1, 1]) {
      fill("#3b1c44", k * 46, 0, 42), fill(k < 0 ? "#ff5d8f" : "#5cc9ff", k * 46, 0, 35);
      for (let i = 0; i < 3; i++) fill(INK, k * 46 + cos(-t * 2 + (i / 3) * TAU) * 19, sin(-t * 2 + (i / 3) * TAU) * 19, 8);
    }
    poly("#ffd23f", -34, 66, 0, 48, 0, 60, 40, 60, 40, 72, 0, 72, 0, 84);
  } else if (r === "ardoise") {
    rect("#e2343f", -88, -72, 176, 146, 20), rect("#cfd2c6", -68, -56, 136, 92, 8);
    g.strokeStyle = "#2f3440", (g.lineWidth = 6), (g.lineJoin = "round"), g.beginPath(), g.moveTo(-46, 20), g.lineTo(-46, -8), g.lineTo(-16, -8), g.lineTo(-16, -36), g.lineTo(18, -36), g.lineTo(18, 6 + beat * 6), g.stroke();
    for (const k of [-1, 1]) fill("#fffaf0", k * 66, 55, 15), g.save(), g.translate(k * 66, 55), g.rotate(t * k), rect("#c9c3b5", -2, -14, 4, 12, 2), g.restore();
  } else if (r === "philo") {
    rect("#b9b3a6", -50, 60, 100, 26, 6), fill("#e9e4d8", 0, 28, 44, 42), fill("#f1ece0", 0, -14, 42, 48);
    for (let i = -3; i < 4; i++) fill("#d8d2c4", i * 11, 34, 9, 15), fill("#d8d2c4", sin(i * 0.5) * 44, -18 - cos(i * 0.5) * 44, 12);
    for (const k of [-1, 1]) fill("#ff8f8f", k * 16, -16, 8), fill(INK, k * 16, -16, 4), rect("#c9c3b5", k * 16 - 13, -32 - beat * 2, 26, 7, 3);
    fill("rgba(190,232,200,.8)", 58, -66, 26, 18), fill("rgba(190,232,200,.8)", 38, -44, 9, 7);
  } else if (r === "roule") {
    g.rotate(-0.3 + beat * 0.03);
    poly("#fffaf0", -78, -11, 62, -25, 62, 25, -78, 11), fill("#fffaf0", 62, 0, 9, 25), rect("#e8b36a", -92, -12, 28, 24, 4);
    for (let i = 0; i < 5; i++) fill(i % 2 ? "#6fae4e" : "#93cf62", 62 + (i % 2) * 6, -16 + i * 8, 6);
    for (const k of [-1, 1]) fill("#ffd9c2", k * 34, 46, 14, 26, k * 0.3), fill("#fff1ea", k * 34, 30, 8, 9, k * 0.3);
  } else if (r === "fringale") {
    fill("#fffaf0", 0, 66, 78, 13), fill("#d9954e", 0, 40, 56, 18), rect("#7a3a1f", -54, 14, 108, 18, 8), poly("#ffd257", -58, 14, 58, 14, 40, 30, 24, 14, 0, 28, -22, 14), fill("#6fae4e", 0, 8, 58, 7), fill("#d9954e", 0, -10 + beat * 3, 54, 26);
    fill("#ff7fb0", 0, -52 + beat * 4, 30, 24), fill("#fff1d6", 0, -52 + beat * 4, 9, 7);
  } else if (r === "secondes") {
    fill("#ffc94d", 0, 0, 92), fill("#fff6e2", 0, 0, 78);
    for (let i = 0; i < 12; i++) fill(INK, sin((i / 12) * TAU) * 64, -cos((i / 12) * TAU) * 64, i % 3 ? 3 : 6);
    for (const [w, h, v] of [[10, 34, t * -1.3], [7, 54, t * 2.1]]) g.save(), g.rotate(v), rect(INK, -w / 2, -h, w, h + 10, 4), g.restore();
    fill("#ff5d8f", 0, 0, 9);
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
