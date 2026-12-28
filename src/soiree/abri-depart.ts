// Before: a fine morning, a quiet street, and the prawn factory of Saint-Glinglin, at the end of it.
import { crevette } from "./abri-cave";
import { chat } from "./abri-objets";
import { cou_, ENCRE, fil, plein } from "./pantins";
import { back, box, clamp, cos, disc, lerp, max, min, PI, sin, smooth, TAU, write, type G } from "./pinceau";

const carre = (g: G, c: string | CanvasGradient, x: number, y: number, w: number, h: number, r = 4, l = 4) => (box(g, x, y, w, h, r), plein(g, c, l)), tache = (g: G, c: string, x: number, y: number, a: number, b = a) => ((g.fillStyle = c), disc(g, x, y, a, b), g.fill()), rond = (g: G, c: string, x: number, y: number, a: number, b = a, l = 5) => (disc(g, x, y, a, b), plein(g, c, l));
const BOUM = 2.9;
/** The mushroom: pink, soft, and enormous. */
function champignon(g: G, x: number, y: number, k: number, t: number) {
  g.save(), g.translate(x, y), g.scale(k, k); const bosse = (n: number, r: number, h: number, c: string, d: number) => { for (let i = 0; i < n; i++) { const a = PI + (i / (n - 1)) * PI; rond(g, c, cos(a) * r, h + sin(a) * r * 0.42, 74 + 13 * sin(i * 2.3 + t * 1.6 + d), undefined, 7); } };
  for (let i = 0; i < 7; i++) rond(g, i % 2 ? "#ff8fcb" : "#ff7ac0", 17 * sin(i * 1.9 + t), -26 - i * 44, 62 - i * 2, 46, 6); bosse(7, 215, -360, "#f063ae", 0), bosse(6, 160, -430, "#ff8fcb", 1); (g.fillStyle = "#ff8fcb"), disc(g, 0, -400, 200, 84), g.fill(); bosse(5, 96, -486, "#ffb4de", 2), (g.fillStyle = "#ffb4de"), disc(g, 0, -462, 116, 52), g.fill();
  for (let i = 0; i < 9; i++) rond(g, i % 2 ? "#ffb4de" : "#ff7ac0", (i - 4) * 74, 6 + 9 * sin(i + t * 2), 52 + 9 * sin(i * 2), 30, 6);
  // Two of the workers left early.
  for (const i of [0, 1]) { const u = clamp((t * 0.3 + i * 0.4) % 1); g.save(), g.translate((i ? 1 : -1) * (150 + 330 * u), -420 - 260 * sin(u * PI)), g.rotate(t * 5 * (i ? 1 : -1)), crevette(g, 0, 60, 0.62, t * 3, { bras: 1 }), g.restore(); } g.restore();
}
export function depart(g: G, u: number, t: number, no: number) {
  const z = 1 + 0.12 * smooth(u / 9), rose = smooth((u - BOUM) / 4), sol = 640; g.save(), g.translate(800, 500), g.scale(z, z), g.translate(-800, -500);
  const q = g.createLinearGradient(0, 0, 0, sol); q.addColorStop(0, "#5cc9ff"), q.addColorStop(1, "#fff3cf"), (g.fillStyle = q), g.fillRect(-120, -80, 1840, 1080); if (rose > 0) { const p = g.createLinearGradient(0, 0, 0, sol); p.addColorStop(0, "#8a3a9a"), p.addColorStop(1, "#ffa6d2"), g.save(), (g.globalAlpha = rose), (g.fillStyle = p), g.fillRect(-120, -80, 1840, 1080), g.restore(); }
  rond(g, "#ffe36b", 1340, 150, 66, undefined, 6); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + t * 0.2; fil(g, ENCRE, 13, 1340 + cos(a) * 88, 150 + sin(a) * 88, 1340 + cos(a) * 112, 150 + sin(a) * 112), fil(g, "#ffe36b", 6, 1340 + cos(a) * 88, 150 + sin(a) * 88, 1340 + cos(a) * 112, 150 + sin(a) * 112); }
  for (const [x, y, k] of [[260, 130, 1], [760, 90, 0.7], [1080, 210, 0.8]] as const) for (const [a, b, r] of [[-60, 8, 36], [0, -8, 48], [58, 10, 34]] as const) tache(g, "rgba(255,255,255,.85)", x + ((t * 6) % 60) + a * k, y + b * k, r * k, r * 0.72 * k);
  // Hills; the factory; its pride, on the roof.
  for (const [x, r, c] of [[220, 420, "#7fd06a"], [820, 520, "#6ac05a"], [1450, 460, "#8fd87a"]] as const) rond(g, c, x, sol + r * 0.62, r, r * 0.8, 6);
  const secoue = u > BOUM - 1 && u < BOUM ? 7 * sin(t * 60) : 0; g.save(), g.translate(770 + secoue, 480);
  if (u < BOUM + 0.12) { carre(g, "#dfe6f2", -190, -120, 380, 170, 6, 6), carre(g, "#c9d2e2", 90, -190, 60, 74, 4, 6), carre(g, "#c9d2e2", 24, -170, 50, 54, 4, 6); for (let i = 0; i < 6; i++) carre(g, "#5a7ab0", -170 + i * 58, -44, 36, 42, 4, 5); carre(g, "#ff5d8f", -176, -106, 230, 46, 8, 6), write(g, "CREVETTERIE", -61, -81, { size: 31, w: 214, rows: 1 }); for (let i = 0; i < 4; i++) { const k = (t * 0.4 + i / 4) % 1; tache(g, `rgba(${u > 1.6 ? "255,120,190" : "255,255,255"},${0.8 * (1 - k)})`, 120 + 40 * k, -196 - 130 * k, 18 + 38 * k); } crevette(g, -90, -118, 0.66 + 0.02 * sin(t * 3), t, { habit: "toque", bras: 0.7 + 0.3 * sin(t * 4) }); }
  else { const k = back(min(1, (u - BOUM) * 0.9)) * lerp(1, 1.5, smooth((u - BOUM) / 6)); champignon(g, 0, 60, k, t), carre(g, "#8a5a7a", -190, 0, 120, 50, 4, 6), carre(g, "#8a5a7a", 60, 14, 130, 36, 4, 6); } g.restore();
  // The street: a mailbox, a cat, and nobody worried.
  g.fillStyle = "#5fb04a"; g.fillRect(-120, sol, 1840, 400), fil(g, ENCRE, 7, -120, sol, 1720, sol), (g.fillStyle = "#8a86a0"), g.fillRect(-120, sol + 118, 1840, 112), fil(g, ENCRE, 6, -120, sol + 118, 1720, sol + 118), fil(g, ENCRE, 6, -120, sol + 230, 1720, sol + 230); for (let i = 0; i < 12; i++) (g.fillStyle = "#fff6e2"), g.fillRect(-90 + i * 150, sol + 168, 80, 12);
  for (const [x, c, d] of [[-30, "#ffb26b", "#c2402f"], [1290, "#b89af0", "#5a3f9a"]] as const) carre(g, c, x, sol - 190, 300, 210, 4, 7), cou_(g, () => { g.moveTo(x - 36, sol - 186), g.lineTo(x + 150, sol - 330), g.lineTo(x + 336, sol - 186), g.closePath(); }, d, 7), carre(g, "#cfeeff", x + 34, sol - 150, 84, 70, 5, 6), carre(g, "#cfeeff", x + 180, sol - 150, 84, 70, 5, 6), carre(g, d, x + 118, sol - 90, 66, 108, 6, 6);
  fil(g, ENCRE, 15, 420, sol + 90, 420, sol + 10), fil(g, "#fffdf6", 8, 420, sol + 90, 420, sol + 10), carre(g, "#3a8fd0", 384, sol - 34, 80, 50, 12, 5); const c = u < BOUM ? 1 : 0; chat(g, u < BOUM + 0.6 ? 1120 - 40 * u : 1010 - (u - BOUM - 0.6) * 900, sol + 104, 1.7, t, -1, c ? 0.9 : 3.6);
  g.restore();
  if (u > BOUM && u < BOUM + 0.7) (g.fillStyle = `rgba(255,255,255,${1 - (u - BOUM) / 0.7})`), g.fillRect(0, 0, 1600, 900);
  // A title, as for a film.
  const v = back(clamp((u - BOUM - 0.9) * 2)); if (v > 0.01) g.save(), g.translate(800, 742), g.rotate(-0.035), g.scale(v, v), box(g, -500, -82, 1000, 164, 28), plein(g, "#ffcf3f", 10), write(g, "La dernière minute", 0, 8, { size: 108, w: 960, rows: 1, shade: ENCRE }), g.restore(), no > 1 && u > BOUM + 1.6 && (g.save(), g.translate(1262, 650), g.rotate(0.12), carre(g, "#ff5d8f", -92, -32, 184, 64, 12, 6), write(g, `n° ${no}`, 0, 3, { size: 40 }), g.restore()); void max(0, 0);
}
