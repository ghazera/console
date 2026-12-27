// The places two trolleys go through, what stands in the way, and who sits in them.
import type { Look } from "./garde-robe";
import { abs, clamp, disc, floor, max, PI, sin, TAU, write, type G } from "./pinceau";
import { tete } from "./tetes";
import type { Tete } from "./textes";
import { forme, INK, pave, rond, trait } from "./traits";

export type Lieu = "rayon" | "pente" | "plage" | "glace" | "noce" | "lune";
export type Truc = "boites" | "flaque" | "promo" | "poubelle" | "poule" | "bosse" | "trou" | "pingouin" | "gateau" | "cure" | "champagne" | "bouquet" | "cratere" | "meteore";
export const LANE = 446;
/** Always the same for the same number: scenery does not dance. */
const h = (n: number) => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x); };
const file = (cam: number, pas: number, vite: number, draw: (x: number, n: number) => void) => {
  const c = cam * vite, a = floor((c - 200) / pas);
  for (let n = a; n * pas - c < 1800; n++) draw(n * pas - c, n);
};
const ciel = (g: G, a: string, b: string, y: number) => {
  const c = g.createLinearGradient(0, 0, 0, y);
  c.addColorStop(0, a), c.addColorStop(1, b), (g.fillStyle = c), g.fillRect(-60, -60, 1760, y + 60);
};
/** `y`: the ground. */
export function decor(g: G, l: Lieu, cam: number, y: number, t: number) {
  if (l === "rayon") {
    ciel(g, "#dff3ee", "#bfe3e6", y);
    file(cam, 340, 0.35, (x) => pave(g, "#fffef4", x, 14, 220, 16, 6));
    file(cam, 420, 0.6, (x, n) => {
      pave(g, "#7a8ba0", x, 58, 380, y - 74, 6);
      for (let r = 0; r < 4; r++) {
        g.fillStyle = "#5a6a80", g.fillRect(x, 58 + r * 74 + 62, 380, 9);
        for (let k = 0; k < 9; k++) {
          const q = h(n * 91 + r * 13 + k), c = ["#ff5d8f", "#ffcf3f", "#2ec4a6", "#5cc9ff", "#ff9f1c", "#b794ff"][floor(q * 6)], w = 24 + q * 12, k2 = 32 + h(q * 99) * 24;
          pave(g, c, x + 14 + k * 40, 58 + r * 74 + 62 - k2, w, k2, 4), g.fillStyle = "rgba(255,255,255,.5)", g.fillRect(x + 18 + k * 40, 58 + r * 74 + 62 - k2 * 0.62, w - 9, 7);
        }
      }
      if (n % 2) pave(g, "#ffcf3f", x + 110, 74, 160, 58, 8), write(g, ["Yaourts", "Dentiers", "Slips −50 %", "Croquettes", "Soupe"][abs(n) % 5], x + 190, 104, { size: 28, w: 146, rows: 1, color: "#b3122f" });
    });
    g.fillStyle = "#e9ddc6", g.fillRect(-60, y, 1760, 140);
    file(cam, 120, 1, (x, n) => n % 2 && (g.fillStyle = "#d9c9ab", g.beginPath(), g.moveTo(x, y), g.lineTo(x + 120, y), g.lineTo(x + 90, y + 140), g.lineTo(x - 40, y + 140), g.fill()));
  } else if (l === "pente") {
    ciel(g, "#ffb27a", "#ffe3b0", y), rond(g, "#fff3d0", 1240, 90, 52);
    file(cam, 260, 0.4, (x, n) => {
      const H = 130 + h(n) * 110, c = ["#c96a5a", "#e0a16a", "#8a7ab0", "#6a9a8a"][abs(n) % 4];
      pave(g, c, x, y - H, 236, H + 40, 0), forme(g, "#7a3a3a", x - 12, y - H, x + 118, y - H - 74, x + 248, y - H);
      for (let k = 0; k < 6; k++) pave(g, h(n * 7 + k) > 0.5 ? "#ffe9a8" : "#5a3a4a", x + 26 + (k % 3) * 70, y - H + 26 + floor(k / 3) * 66, 38, 42, 4);
    });
    g.fillStyle = "#5a5560", g.fillRect(-60, y, 1760, 160), (g.fillStyle = "#8a8590"), g.fillRect(-60, y, 1760, 9);
    file(cam, 200, 1, (x) => pave(g, "#fff1d6", x, y + 32, 96, 10, 3));
  } else if (l === "plage") {
    ciel(g, "#5cc9ff", "#dff6ff", y - 110), rond(g, "#fff3b0", 300, 84, 46);
    g.fillStyle = "#2f9fd0", g.fillRect(-60, y - 128, 1760, 80), (g.fillStyle = "#7fd6ee");
    file(cam, 180, 0.3, (x, n) => (disc(g, x + 30 * sin(t + n), y - 96 + (n % 3) * 14, 60, 4), g.fill()));
    g.fillStyle = "#f3dca2", g.fillRect(-60, y - 56, 1760, 240);
    file(cam, 430, 0.75, (x, n) => {
      trait(g, "#fffaf0", 9, x, y - 30, x - 14, y - 178);
      for (let k = 0; k < 6; k++) (g.fillStyle = k % 2 ? "#fffaf0" : ["#ff5d8f", "#ff9f1c", "#2ec4a6"][abs(n) % 3]), g.beginPath(), g.moveTo(x - 14, y - 206), g.arc(x - 14, y - 150, 96, PI + (k * PI) / 6, PI + ((k + 1) * PI) / 6), g.fill();
      pave(g, "#5cc9ff", x + 60, y - 34, 170, 16, 6), rond(g, "#e8a07a", x + 84, y - 48, 17), pave(g, "#e8806a", x + 100, y - 58, 116, 24, 12), pave(g, "#ff5d8f", x + 146, y - 60, 34, 27, 6);
    });
    g.fillStyle = "#e9cb85";
    file(cam, 74, 1, (x, n) => (disc(g, x, y + 22 + h(n) * 60, 13, 4), g.fill()));
  } else if (l === "glace") {
    ciel(g, "#1d2a5a", "#4a6ab0", y);
    file(cam, 62, 0.45, (x, n) => rond(g, ["#ffb38a", "#c98a6a", "#8a5a3a", "#ffd9b8"][abs(n) % 4], x, 116 + (n % 2) * 24 + 5 * abs(sin(t * 5 + n)), 19));
    file(cam, 62, 0.5, (x, n) => rond(g, ["#d98a6a", "#ffc79a", "#a86a4a"][abs(n) % 3], x + 20, 172 + 6 * abs(sin(t * 5 + n * 2)), 23));
    g.fillStyle = "#fffaf0", g.fillRect(-60, y - 172, 1760, 118);
    file(cam, 460, 0.8, (x, n) => write(g, ["Chez Dédé", "Pâtée Royale", "Marcel & fils", "Colle à dentier"][abs(n) % 4], x, y - 112, { size: 46, w: 380, rows: 1, color: ["#ff5d8f", "#3a86ff", "#ff9f1c"][abs(n) % 3] }));
    g.fillStyle = "#d9f2ff", g.fillRect(-60, y - 54, 1760, 260), (g.fillStyle = "rgba(255,255,255,.8)"), g.fillRect(-60, y, 1760, 6);
    file(cam, 150, 1, (x, n) => trait(g, "#a9dcf2", 4, x, y + 24 + (n % 3) * 22, x + 70, y + 18 + (n % 3) * 22));
  } else if (l === "noce") {
    ciel(g, "#ffe6ef", "#ffd0dd", y);
    file(cam, 300, 0.4, (x) => (pave(g, "#fff6fa", x, 0, 60, y, 0), pave(g, "#ffb8cc", x + 120, 60, 116, 190, 58)));
    g.strokeStyle = "#ff8fb0", (g.lineWidth = 7);
    file(cam, 260, 0.6, (x, n) => (g.beginPath(), g.moveTo(x, 26), g.quadraticCurveTo(x + 130, 116, x + 260, 26), g.stroke(), rond(g, ["#ffcf3f", "#5cc9ff", "#ff5d8f"][abs(n) % 3], x + 130, 72, 15)));
    file(cam, 132, 0.8, (x, n) => {
      const b = 5 * abs(sin(t * 4 + n)), c = ["#3a86ff", "#7a5ab0", "#2ec4a6", "#ff9f1c", "#5a3a4a"][abs(n) % 5];
      pave(g, c, x, y - 112 - b, 74, 96, 26), rond(g, ["#ffd9b8", "#c98a6a", "#ffb38a"][abs(n) % 3], x + 37, y - 132 - b, 27), n % 3 || forme(g, "#ff5d8f", x, y - 148 - b, x + 74, y - 148 - b, x + 52, y - 172 - b, x + 22, y - 172 - b);
    });
    g.fillStyle = "#b3364f", g.fillRect(-60, y, 1760, 150), (g.fillStyle = "#ffcf3f"), g.fillRect(-60, y, 1760, 7), g.fillRect(-60, y + 56, 1760, 5);
  } else {
    ciel(g, "#070414", "#1a1238", y), rond(g, "#2f7fd0", 1220, 118, 74), rond(g, "#6fc06a", 1196, 96, 30, 19, 0.4), rond(g, "#6fc06a", 1248, 140, 25, 17, -0.4);
    g.fillStyle = "#fff";
    file(cam, 46, 0.12, (x, n) => (disc(g, x, h(n) * 240, 1 + h(n * 3) * 2.4), g.fill()));
    file(cam, 620, 0.7, (x, n) => (trait(g, "#c9c3d5", 6, x, y - 20, x, y - 190), pave(g, ["#ff5d8f", "#ffcf3f"][abs(n) % 2], x + 3, y - 190, 116, 66, 4), write(g, ["Marcel", "Privé"][abs(n) % 2], x + 61, y - 156, { size: 27, w: 100, rows: 1, color: "#fffaf0" })));
    g.fillStyle = "#a9a3b8", g.fillRect(-60, y, 1760, 160), (g.fillStyle = "#8a849c");
    file(cam, 170, 1, (x, n) => (disc(g, x, y + 30 + (n % 3) * 20, 40 + 20 * h(n), 9), g.fill()));
  }
}
/** Standing on the ground at (x, y). `u`: seconds since it was hit; below zero: not yet. */
export function truc(g: G, k: Truc, x: number, y: number, t: number, u = -1) {
  g.save(), g.translate(x, y);
  if (u >= 0) g.translate(u * 260, -u * 620 + u * u * 900), g.rotate(u * 7), (g.globalAlpha = clamp(1.4 - u));
  if (k === "boites") for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) pave(g, ["#e2343f", "#ffcf3f", "#2ec4a6"][(r + i) % 3], -57 + r * 19 + i * 38, -30 - r * 29, 36, 28, 5), pave(g, "rgba(255,255,255,.6)", -52 + r * 19 + i * 38, -20 - r * 29, 26, 8, 3);
  else if (k === "flaque") rond(g, "#8fd6f0", 0, 4, 66, 10), rond(g, "#d9f6ff", -14, 2, 24, 4), forme(g, "#ffcf3f", 40, 4, 74, 4, 57, -54), trait(g, INK, 5, 57, -36, 57, -18), rond(g, INK, 57, -10, 3);
  else if (k === "promo") trait(g, "#8a5a2a", 8, 0, 0, 0, -60), pave(g, "#e2343f", -46, -124, 92, 72, 8), write(g, "−70 %", 0, -88, { size: 32, w: 84, rows: 1, color: "#fff6e2" });
  else if (k === "poubelle") pave(g, "#3f8a5a", -36, -92, 72, 92, 8), pave(g, "#2f6a44", -43, -106, 86, 18, 8), trait(g, "#2f6a44", 5, -14, -76, -14, -16), trait(g, "#2f6a44", 5, 14, -76, 14, -16);
  else if (k === "poule") { const b = 6 * abs(sin(t * 12)); rond(g, "#fffaf0", 0, -34 - b, 34, 27), rond(g, "#fffaf0", -24, -62 - b, 17), forme(g, "#ff9f1c", -39, -64 - b, -54, -58 - b, -39, -54 - b), rond(g, "#e2343f", -24, -80 - b, 8, 7), rond(g, INK, -28, -64 - b, 3), trait(g, "#ff9f1c", 5, -7, -10 - b, -7 + 8 * sin(t * 12), 0), trait(g, "#ff9f1c", 5, 9, -10 - b, 9 - 8 * sin(t * 12), 0); }
  else if (k === "bosse") forme(g, "#ffcf3f", -82, 2, -38, -26, 38, -26, 82, 2), forme(g, INK, -52, 0, -30, -24, -12, -24, -30, 0), forme(g, INK, 10, 0, 30, -24, 46, -22, 32, 0);
  else if (k === "trou") rond(g, "#1f5f9a", 0, 8, 88, 15), rond(g, "#123f70", 0, 11, 74, 10), trait(g, "#8a5a2a", 5, 96, 0, 82, -84, 40, -104), trait(g, "#fff", 2, 40, -104, 34, 4), rond(g, "#6a4a86", 108, -34, 20, 32), rond(g, "#ffb38a", 104, -76, 15);
  else if (k === "pingouin") { const a = 0.12 * sin(t * 8); g.rotate(a), rond(g, "#1f2433", 0, -44, 32, 46), rond(g, "#fffaf0", -5, -38, 21, 34), forme(g, "#ff9f1c", -20, -70, -42, -64, -20, -60), rond(g, "#fff", -10, -74, 6), rond(g, INK, -12, -74, 3), rond(g, "#ff9f1c", -12, 0, 14, 6), rond(g, "#ff9f1c", 14, 0, 14, 6); }
  else if (k === "gateau") pave(g, "#fff6fa", -50, -44, 100, 44, 8), pave(g, "#ffd0dd", -38, -80, 76, 38, 8), pave(g, "#fff6fa", -25, -112, 50, 34, 8), [-36, -12, 12, 36].forEach((a) => rond(g, "#e2343f", a, -46, 6)), pave(g, INK, -10, -138, 9, 24, 3), rond(g, "#ffd9b8", -6, -142, 6), forme(g, "#fff", 2, -114, 18, -114, 10, -138), rond(g, "#ffd9b8", 10, -142, 6);
  else if (k === "cure") pave(g, "#2b2433", -30, -96, 60, 96, 22), pave(g, "#fff", -9, -98, 18, 8, 2), rond(g, "#ffc9a8", 0, -120, 25), rond(g, "#8a8590", 0, -138, 23, 9), rond(g, INK, -9, -122, 3), rond(g, INK, 9, -122, 3), rond(g, "#7a2a3a", 0, -108, 7, 5 + 3 * abs(sin(t * 7))), trait(g, "#2b2433", 13, 24, -76, 50, -100 + 12 * sin(t * 9)), pave(g, "#8a5a2a", 40, -128 + 12 * sin(t * 9), 30, 36, 4);
  else if (k === "champagne") for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) { const a = -38 + r * 19 + i * 38, b = -r * 30; forme(g, "rgba(255,230,150,.9)", a - 15, b - 28, a + 15, b - 28, a + 2, b - 10, a - 2, b - 10), trait(g, "#fff", 3, a, b - 10, a, b), trait(g, "#fff", 3, a - 9, b, a + 9, b); }
  else if (k === "bouquet") g.translate(0, -176 + 9 * sin(t * 4)), g.rotate(0.3 * sin(t * 3)), forme(g, "#2ec4a6", -9, 34, 9, 34, 22, 0, -22, 0), [[-18, -6], [0, -18], [18, -6], [-8, 4], [10, 4]].forEach(([a, b], i) => rond(g, i % 2 ? "#fff" : "#ff5d8f", a, b, 13)), rond(g, "#ffe9a8", 0, -8, 5);
  else if (k === "cratere") rond(g, "#4a4460", 0, 10, 128, 21), rond(g, "#2a2440", 0, 14, 110, 14);
  else (g.translate(0, -168 + 34 * sin(t * 2.1 + x * 0.01)), g.rotate(t)), rond(g, "#7a6a8a", 0, 0, 38, 34), rond(g, "#5a4a6a", -10, -8, 10), rond(g, "#5a4a6a", 13, 9, 8);
  g.restore();
}
export interface Chariot {
  id: Tete;
  look?: Look | null;
  t: number;
  rot: number;
  /** In the air, 0..1; cake on the face; the bouquet in her hand; holding the button. */
  vole: number;
  gateau: boolean;
  bouquet: boolean;
  prout: boolean;
  bouche: number;
  v: number;
  c: string;
  /** Since the last fall; big when there has been none. */
  chute: number;
}
/** The wheels touch the ground at (x, y). Behind it, the one who pushes; inside, the one who shouts. */
export function chariot(g: G, x: number, y: number, k: Chariot) {
  const { t } = k, court = k.vole ? 0 : sin(t * (8 + k.v * 0.02)), chu = clamp(k.chute / 1.1), tombe = k.chute < 1.1;
  g.save(), g.translate(x, y);
  g.fillStyle = "rgba(0,0,0,.22)", disc(g, 0, 6 + k.vole * 0, 104 - k.vole * 40, 9), g.fill();
  g.translate(0, tombe ? -46 * sin(chu * PI) : 0), g.translate(0, -62), g.rotate(k.rot + (tombe ? chu * TAU : 0) + (k.vole ? 0 : 0.012 * sin(t * 34))), g.translate(0, 62);
  g.lineCap = g.lineJoin = "round";
  // The legs that run, and the arms.
  for (const s of [-1, 1]) trait(g, "#2a3a6a", 15, -112, -52, -112 + 26 * court * s, -26, -124 + 40 * court * s, -3 - 10 * max(0, -court * s)), rond(g, "#fffaf0", -118 + 40 * court * s, -3 - 10 * max(0, -court * s), 14, 8);
  pave(g, k.c, -136, -104, 48, 60, 18), trait(g, k.c, 14, -106, -92, -78, -84, -62, -96);
  tete(g, k.id, -114, -134, 38, { t, joie: tombe ? -1 : k.vole ? 1 : 0.6, oeil: 0.8 });
  // The trolley.
  if (k.prout) for (let i = 0; i < 4; i++) { const u = (t * 2.4 + i / 4) % 1; g.globalAlpha = 0.7 * (1 - u), rond(g, "#b6e052", -40 - u * 60, 8 + u * 66, 12 + u * 26), (g.globalAlpha = 1); }
  // Her, or what one sees of her.
  const m = tombe ? 58 * sin(chu * PI) : 0, b = 3 * sin(t * 9);
  g.save(), g.translate(6, -92 - m + b), g.rotate(tombe ? 0.5 * sin(chu * 9) : 0.05 * sin(t * 5));
  pave(g, "#7a5ab0", -34, -26, 68, 66, 24), rond(g, "#ffcf3f", 0, -20, 7);
  const bx = k.bouquet ? 60 : 56, by = -46 + 10 * sin(t * 10);
  trait(g, "#7a5ab0", 14, 26, -12, bx, by), rond(g, "#f2c9b0", bx, by, 9);
  if (k.bouquet) rond(g, "#ff5d8f", bx + 4, by - 16, 11), rond(g, "#fff", bx - 9, by - 13, 9), rond(g, "#ff5d8f", bx + 15, by - 8, 8);
  else pave(g, "#8a3a30", bx - 6, by - 4, 36, 28, 8), (g.strokeStyle = "#8a3a30"), (g.lineWidth = 4), g.beginPath(), g.arc(bx + 12, by - 4, 11, PI, 0), g.stroke();
  rond(g, "#e4e0f2", 0, -74, 37, 35), rond(g, "#e4e0f2", 0, -112, 17, 14), rond(g, "#f2c9b0", 4, -58, 29, 31);
  for (const s of [-1, 1]) (g.strokeStyle = "#5a3a2a"), (g.lineWidth = 4), disc(g, 8 + s * 13, -63, 11), g.stroke(), rond(g, "#fff", 8 + s * 13, -63, 9), rond(g, INK, 10 + s * 13, -62, 3.6);
  const o = max(k.bouche, tombe ? 0.8 : k.vole ? 0.5 : 0);
  rond(g, "#6a1f2f", 10, -39, 10 + 3 * o, 3 + 14 * o), o > 0.3 && rond(g, "#fffaf0", 10, -44 - 4 * o, 5, 3);
  if (k.gateau) g.globalAlpha = 0.96, rond(g, "#fff6fa", 8, -66, 30, 18), rond(g, "#ffd0dd", -8, -52, 13, 10), rond(g, "#e2343f", 16, -80, 7), rond(g, INK, 21, -62, 3.6), (g.globalAlpha = 1);
  g.restore();
  g.fillStyle = "rgba(210,225,240,.34)", g.beginPath(), g.moveTo(-62, -96), g.lineTo(74, -88), g.lineTo(56, -34), g.lineTo(-48, -34), g.fill();
  for (let i = 0; i <= 6; i++) trait(g, "#c9d6e6", 4, -62 + i * 22.6, -96 + i * 1.3, -48 + i * 17.3, -34);
  for (const q of [0, 0.5, 1]) trait(g, "#e6eef7", q ? 5 : 8, -62 + q * 14, -96 + q * 62, 74 - q * 18, -88 + q * 54);
  trait(g, "#e2343f", 10, -76, -102, -56, -98), trait(g, "#8a96a8", 7, -44, -34, -38, -16, 48, -16, 52, -34);
  for (const q of [-34, 44]) g.save(), g.translate(q, -9), g.rotate(t * 14), rond(g, "#2b2b36", 0, 0, 10), rond(g, "#c9d6e6", 3, 0, 3), g.restore();
  g.restore();
}
