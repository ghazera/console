// Bodies for faces: a photograph goes in the hole, the rest is not negotiable.
import { box, cos, disc, PI, sin, TAU } from "./pinceau";
import { tete, TEINTES } from "./tetes";
import type { Tete } from "./textes";

export const CORPS = ["flamant", "minotaure", "danseuse", "homard", "cosmonaute"] as const;
export type Corps = (typeof CORPS)[number];
const FONDS: Record<Corps, [string, string]> = { flamant: ["#1fb5a8", "#8fe8d2"], minotaure: ["#7a1238", "#ff9f6b"], danseuse: ["#5f4bb3", "#f7b6e0"], homard: ["#1f5fc4", "#9fdcff"], cosmonaute: ["#1d0a22", "#6b4bb8"] };
/** Size of the finished picture, and where the face is in it. */
export const L = 400, HT = 540, VX = 200, VY = 176, RX = 76, RY = 96;
/** In the photograph itself: the oval drawn on the telephone. */
export const OVALE = { x: 0.5, y: 0.48, rx: 0.36, ry: 0.36 };
export function portrait(k: Corps, img: HTMLImageElement | null, who: Tete): HTMLCanvasElement {
  const c = document.createElement("canvas"), g = c.getContext("2d")!, [a, b] = FONDS[k];
  c.width = L;
  c.height = HT;
  const sky = g.createLinearGradient(0, 0, 0, HT);
  sky.addColorStop(0, a);
  sky.addColorStop(1, b);
  g.fillStyle = sky;
  g.fillRect(0, 0, L, HT);
  g.fillStyle = "rgba(255,255,255,.08)";
  for (let i = 0; i < 9; i++) {
    g.beginPath();
    g.moveTo(VX, VY + 120);
    g.arc(VX, VY + 120, 700, (i * TAU) / 9, ((i + 0.5) * TAU) / 9);
    g.fill();
  }
  g.lineCap = g.lineJoin = "round";
  const f = (color: string, x: number, y: number, rx: number, ry = rx, t = 0) => {
    g.fillStyle = color;
    disc(g, x, y, rx, ry, t);
    g.fill();
  }, l = (color: string, w: number, ...p: number[]) => {
    g.strokeStyle = color;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(p[0], p[1]);
    if (p.length === 6) g.quadraticCurveTo(p[2], p[3], p[4], p[5]);
    else g.lineTo(p[2], p[3]);
    g.stroke();
  }, poly = (color: string, ...p: number[]) => {
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.fill();
  };
  // --- Behind the face -------------------------------------------------------------------------
  if (k === "flamant") {
    l("#d8406f", 11, 178, 440, 150, 486, 178, 540);
    l("#f2638a", 11, 226, 440, 226, 540);
    for (let i = 0; i < 5; i++) f(i % 2 ? "#ff5480" : "#d8406f", 96 - i * 6, 372 + i * 12, 52, 15, -0.5 + i * 0.22);
    f("#ff7d9f", 200, 390, 104, 74);
    l("#ff7d9f", 62, 246, 372, 288, 300, 212, 250);
    f("#ff5480", 160, 388, 66, 42, 0.25);
    f("#ff97b2", 150, 380, 46, 26, 0.25);
    for (const i of [-1, 0, 1]) l("#ff5480", 12, 200 + i * 8, 96, 200 + i * 26, 56, 200 + i * 38 + 8, 40);
  } else if (k === "minotaure") {
    for (const s of [-1, 1]) {
      g.fillStyle = "#fff0cf";
      g.beginPath();
      g.moveTo(VX + s * 52, 112);
      g.bezierCurveTo(VX + s * 140, 108, VX + s * 160, 50, VX + s * 132, 6);
      g.bezierCurveTo(VX + s * 122, 54, VX + s * 92, 74, VX + s * 34, 82);
      g.fill();
      f("#74452c", VX + s * 104, 164, 42, 19, s * 0.4);
      f("#e79a92", VX + s * 106, 166, 25, 10, s * 0.4);
      l("#74452c", 50, VX + s * 100, 326, VX + s * 176, 350, VX + s * 150, 236);
      f("#dcae82", VX + s * 150, 224, 27);
      l("#74452c", 56, VX + s * 46, 470, VX + s * 58, 540);
    }
    box(g, 88, 262, 224, 220, 92);
    g.fillStyle = "#9b6242";
    g.fill();
    f("#dcae82", VX, 392, 76, 72);
    f("rgba(43,18,48,.4)", VX, 408, 5, 7);
    poly("#fff6e8", 92, 440, 308, 440, 318, 508, 214, 512, 200, 494, 186, 512, 82, 508);
    l("#ff3f63", 15, 94, 440, 200, 456, 306, 440);
    g.font = "26px sans-serif";
    g.fillStyle = "#ff3f63";
    for (const [x, y] of [[112, 488], [160, 476], [226, 480], [276, 490]]) g.fillText("♥", x - 6, y + 8);
  } else if (k === "danseuse") {
    l("#ffd9c2", 22, 184, 440, 172, 500, 186, 540);
    l("#ffd9c2", 22, 220, 440, 286, 452, 322, 502);
    f("#ff7d9f", 328, 508, 13, 22, -0.6);
    for (const s of [-1, 1]) l("#ffd9c2", 20, VX + s * 46, 300, VX + s * 150, 260, VX + s * 60, 40 + 46);
    poly("#b794ff", 154, 282, 246, 282, 232, 400, 168, 400);
    for (let i = 0; i < 12; i++) f(i % 2 ? "#ffe3f3" : "#ffc4e4", VX + cos((i / 11) * PI) * 130, 418 + sin((i / 11) * PI) * 22, 40, 22, (i / 11 - 0.5) * 0.8);
    f("#ffd9f0", VX, 412, 128, 26);
    poly("#ffc94d", 152, 92, 146, 44, 176, 66, 200, 34, 224, 66, 254, 44, 248, 92);
    f("#ff5d8f", 200, 66, 7);
  } else if (k === "homard") {
    for (const s of [-1, 1]) {
      l("#ff8a5c", 6, VX + s * 26, 96, VX + s * 60, 20, VX + s * 150, 24);
      for (let i = 0; i < 3; i++) l("#c43a22", 11, VX + s * 64, 372 + i * 40, VX + s * 130, 360 + i * 44, VX + s * 128, 410 + i * 48);
      l("#ff5a3c", 28, VX + s * 76, 320, VX + s * 150, 320, VX + s * 142, 232);
      f("#ff5a3c", VX + s * 142, 188, 38, 54, s * 0.2);
      poly(FONDS[k][0], VX + s * 142, 196, VX + s * 118, 124, VX + s * 158, 122);
    }
    g.fillStyle = "#ff5a3c";
    box(g, 122, 268, 156, 190, 62);
    g.fill();
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? "#ff5a3c" : "#e24a2e";
      box(g, 128 + i * 9, 372 + i * 38, 144 - i * 18, 44, 20);
      g.fill();
    }
    for (const s of [-1, 0, 1]) f("#c43a22", VX + s * 34, 528, 26, 16, s * 0.5);
  } else {
    for (const s of [-1, 1]) {
      l("#e9e2f5", 48, VX + s * 74, 326, VX + s * 150, 356, VX + s * 160, 270);
      f("#ff9f1c", VX + s * 162, 256, 27);
      l("#d5cbe8", 58, VX + s * 38, 470, VX + s * 44, 540);
    }
    g.fillStyle = "#f7f3ff";
    box(g, 104, 268, 192, 216, 54);
    g.fill();
    g.fillStyle = "#c9bde2";
    box(g, 148, 352, 104, 66, 12);
    g.fill();
    for (const [i, col] of ["#ff5d8f", "#ffd23f", "#2ec4a6"].entries()) f(col, 170 + i * 30, 376, 9);
    f("#f7f3ff", VX, VY, 128, 130);
    f("#2b1a4a", VX, VY, 104, 110);
  }
  // --- The face ----------------------------------------------------------------------------------
  g.save();
  disc(g, VX, VY, RX, RY);
  g.clip();
  if (img) {
    const w = RX / OVALE.rx, h = RY / OVALE.ry, z = Math.max(w / img.width, h / img.height);
    g.drawImage(img, VX - img.width * OVALE.x * z, VY - img.height * OVALE.y * z, img.width * z, img.height * z);
  } else {
    g.fillStyle = TEINTES[who][2];
    g.fillRect(0, 0, L, HT);
    tete(g, who, VX, VY, RY, { t: 3.3, joie: 1, rond: false });
  }
  g.restore();
  g.lineWidth = 8;
  g.strokeStyle = { flamant: "#ff7d9f", minotaure: "#74452c", danseuse: "#ffe3f3", homard: "#c43a22", cosmonaute: "#c9bde2" }[k];
  disc(g, VX, VY, RX, RY);
  g.stroke();
  if (k === "cosmonaute") (g.globalAlpha = 0.35), l("#fff", 13, VX - 74, VY - 40, VX - 62, VY - 84, VX - 24, VY - 98), (g.globalAlpha = 1);
  if (k === "flamant") {
    poly("#fff1d6", VX - 30, VY + 66, VX + 30, VY + 66, VX + 22, VY + 108, VX - 22, VY + 108);
    poly("#2b1230", VX - 23, VY + 100, VX + 23, VY + 100, VX, VY + 128);
  }
  if (k === "minotaure") g.strokeStyle = "#ffc93c", g.lineWidth = 8, g.beginPath(), g.arc(VX, VY + 58, 19, -0.1 * PI, 1.1 * PI), g.stroke();
  return c;
}
