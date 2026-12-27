// Oysters, and what may be hiding in them.
import { clamp, cos, lerp, PI, sin, smooth, TAU, type G } from "./pinceau";
import { forme, rond, trait } from "./traits";

export type Surprise = "" | "perle" | "crabe" | "chaussette" | "citron";
/** A shell of radius r. `ouvre`: 0..1, `vide`: eaten, `louche`: 0..1, how long it has been lying there. */
export function huitre(g: G, x: number, y: number, r: number, i: number, { vide = false, choisie = false, t = 0, louche = 0, ouvre = 0, terne = false, dedans = "" as Surprise } = {}) {
  const a = ((i * 67) % 70) / 100 - 0.35;
  g.save();
  g.translate(x, y), g.rotate(a), g.scale(r / 60, r / 60);
  if (vide) g.scale(0.8, 0.8), (g.globalAlpha = 0.42);
  if (choisie) g.globalAlpha = 0.85, rond(g, "#ffe36b", 0, 2, 69 + 2 * sin(t * 6), 60 + 2 * sin(t * 6)), (g.globalAlpha = 1);
  rond(g, "rgba(0,20,40,.3)", 4, 12, 58, 46);
  // The lower shell, and what lives in it.
  coque(g, "#5f6f7c", "#8b9ba6", 1);
  if (vide || ouvre > 0) {
    coque(g, "#dfe7ea", "#f7fafa", 0.86);
    if (!vide) {
      const v = lerp(0, 1, louche);
      rond(g, v > 0.5 ? "#9fb04a" : "#c9d2c0", 0, 4, 34, 24), rond(g, v > 0.5 ? "#c4d060" : "#eef0dc", -3, 0, 25, 17), trait(g, v > 0.5 ? "#6f7f2a" : "#8a9a90", 3, -24, 16, -8, 22, 10, 21, 25, 14);
      if (dedans) surprise(g, dedans, 0, -4, 24, t);
    } else rond(g, "rgba(120,140,150,.35)", 0, 5, 30, 20);
  }
  if (!vide && ouvre < 1) {
    // The lid: it flies away when it is opened.
    g.save();
    const o = smooth(ouvre);
    g.translate(0, -90 * o), g.rotate(-1.4 * o), (g.globalAlpha = 1 - clamp(o * 1.6 - 0.6));
    coque(g, louche > 0.6 ? "#4c5a2e" : terne ? "#46545f" : "#53626e", louche > 0.6 ? "#7d8d44" : terne ? "#75858f" : "#93a4af", 0.97);
    g.lineCap = "round";
    for (let k = 0; k < 6; k++) trait(g, "rgba(30,40,50,.35)", 3, 0, 40, -42 + k * 17, -20 - 14 * sin((k / 5) * PI)), trait(g, "rgba(255,255,255,.2)", 2, 4, 38, -36 + k * 17, -16 - 14 * sin((k / 5) * PI));
    rond(g, "rgba(255,255,255,.28)", -20, -16, 13, 7, -0.6);
    g.restore();
  }
  g.restore();
  if (!vide && louche > 0.3) {
    // It has been out for some time.
    g.lineCap = "round";
    for (let k = 0; k < 3; k++) {
      const u = (t * 0.5 + k / 3) % 1, px = x - r * 0.4 + k * r * 0.4;
      g.globalAlpha = louche * (1 - u) * 0.8, (g.strokeStyle = "#b8d050"), (g.lineWidth = r * 0.08), g.beginPath();
      for (let q = 0; q < 8; q++) g.lineTo(px + r * 0.1 * sin(q * 1.3 + t * 5), y - r * (0.5 + u * 0.9) - q * r * 0.07);
      g.stroke();
    }
    g.globalAlpha = 1;
    if (louche > 0.6) rond(g, "#1d0a22", x + r * 0.9 * cos(t * 3.1), y - r * 0.5 + r * 0.35 * sin(t * 5.3), r * 0.06), rond(g, "rgba(255,255,255,.6)", x + r * 0.9 * cos(t * 3.1), y - r * 0.6 + r * 0.35 * sin(t * 5.3), r * 0.07, r * 0.04);
  }
}
function coque(g: G, bord: string, c: string, s: number) {
  for (const [k, q] of [[bord, 1], [c, 0.9]] as const) {
    g.fillStyle = k, g.beginPath();
    for (let i = 0; i <= 26; i++) {
      const a = (i / 26) * TAU, f = (1 + 0.055 * sin(a * 9) * (sin(a) < 0.6 ? 1 : 0.2)) * s * q, x = 60 * cos(a) * f * (1 - 0.18 * sin(a)), y = 50 * sin(a) * f;
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.fill();
  }
}
export function surprise(g: G, k: Surprise, x: number, y: number, r: number, t: number) {
  g.save(), g.translate(x, y), g.scale(r / 24, r / 24);
  if (k === "perle") rond(g, "rgba(255,255,255,.35)", 0, 0, 30 + 4 * sin(t * 6)), rond(g, "#e9e4f4", 0, 0, 19), rond(g, "#fff", -5, -6, 9, 7), rond(g, "rgba(255,150,200,.35)", 6, 7, 9, 6);
  else if (k === "crabe") {
    g.lineCap = "round";
    for (const q of [-1, 1]) {
      for (let i = 0; i < 3; i++) trait(g, "#c2301c", 3.5, q * 12, 4 + i * 4, q * 27, 2 + i * 8 + 3 * sin(t * 14 + i));
      trait(g, "#c2301c", 5, q * 14, -4, q * 25, -15), rond(g, "#ff5a3a", q * 28, -22, 10, 9), forme(g, "#7a1c10", q * 28, -22, q * 24, -34, q * 36, -30);
    }
    rond(g, "#ff5a3a", 0, 3, 20, 14);
    for (const q of [-1, 1]) trait(g, "#ff5a3a", 3, q * 7, -6, q * 8, -16), rond(g, "#fff", q * 8, -18, 5), rond(g, "#1d0a22", q * 8, -18, 2.4);
    trait(g, "#7a1c10", 2.5, -6, 8, 6, 8);
  } else if (k === "chaussette") {
    g.rotate(0.3), forme(g, "#f4efe6", -10, -26, 10, -26, 10, 4, 26, 12, 24, 24, -4, 24, -10, 12), forme(g, "#e2343f", -10, -26, 10, -26, 10, -19, -10, -19), forme(g, "#e2343f", -10, -14, 10, -14, 10, -9, -10, -9), rond(g, "#e2343f", 20, 18, 6, 6);
  } else if (k === "citron") {
    rond(g, "#e8b80a", 0, 0, 23), rond(g, "#fff6c4", 0, 0, 20), (g.fillStyle = "#ffdf3a");
    for (let i = 0; i < 8; i++) g.beginPath(), g.moveTo(0, 0), g.arc(0, 0, 17, (i * TAU) / 8 + 0.08, ((i + 1) * TAU) / 8 - 0.08), g.fill();
  }
  g.restore();
}
