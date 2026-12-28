// What is picked up off the carpet, in a small bag with a label.
import type { Dossier } from "./vues";
import { abs, box, cos, disc, PI, sin, type G } from "./pinceau";
import { bo, buste, fo, li, objet, ro } from "./suspects";

const main = (g: G) => { for (const [x, l] of [[-34, 40], [-12, 56], [11, 58], [33, 46]]) li(g, "rgba(90,60,120,.75)", 17, x, 4, x * 1.12, -l); ro(g, "rgba(90,60,120,.75)", 0, 22, 45, 36), li(g, "rgba(90,60,120,.75)", 17, 38, 22, 64, 0); };
const marches = (g: G, goutte: boolean, t: number) => { for (let i = 0; i < 4; i++) bo(g, i % 2 ? "#a8683a" : "#c98a52", -80 + i * 40, 52 - i * 34, 40, 34 * (i + 1), 3); if (goutte) for (let i = 0; i < 4; i++) ro(g, "#8e1f3b", -58 + i * 40 + 5 * sin(i * 3), 48 - i * 34, 9 + 1.5 * sin(t * 3 + i), 5); else li(g, "#fff1d6", 5, 10, -70, 34, -46), li(g, "#fff1d6", 5, 34, -70, 10, -46); };
/** `d`: "peau.plume", "sol.tapis", "intact.3"… drawn a hundred from the middle to the edge. */
export function trouvaille(g: G, a: Dossier, d: string, x: number, y: number, r: number, t: number) {
  const [k, v] = d.split(".");
  g.save(), g.translate(x, y), g.scale(r / 100, r / 100);
  if (d === "peau.plume") g.rotate(0.5 + 0.06 * sin(t * 2)), fo(g, "#5b2a86", 0, 86, [-56, 30, -34, -62], [-10, -96, 8, -94], [48, -50, 0, 86]), fo(g, "#8d5bbd", 0, 80, [26, 10, 8, -90], [48, -44, 0, 80]), li(g, "#fff1d6", 5, 0, 98, 4, -78), li(g, "#3b1c5a", 3, -20, 6, 0, 24), li(g, "#3b1c5a", 3, -24, -26, 2, -4);
  else if (d === "peau.poil") for (let i = 0; i < 15; i++) { const q = -0.95 + i * 0.135; g.strokeStyle = i % 3 ? "#8a5a3c" : "#c98a52", (g.lineWidth = 6), (g.lineCap = "round"), g.beginPath(), g.moveTo(i - 7, 60), g.quadraticCurveTo(sin(q) * 50, 0, sin(q) * 92 + 4 * sin(t * 2 + i), -cos(q) * 78), g.stroke(); }
  else if (d === "peau.lisse") ro(g, "#7ed6a5", 0, 26, 84, 40), ro(g, "#a9eec6", -20, 14, 46, 18), ro(g, "#7ed6a5", 62, 58, 19, 10), ro(g, "#fff", -34, 8, 12, 6), fo(g, "#7ed6a5", -8, 0, [-20, -40, 0, -78 + 5 * sin(t * 3)], [20, -40, 10, 0]);
  else if (k === "taille") { main(g); const s = v === "grand" ? -1 : 1; li(g, "#c1121f", 11, -84, 46 * -s, -84, 46 * s), li(g, "#c1121f", 11, -104, 26 * s, -84, 50 * s, -64, 26 * s); }
  else if (d === "porte.haut") g.rotate(-0.12), bo(g, "#c1121f", -88, -16, 176, 34, 5), fo(g, "#d94050", -10, 0, [-62, -48, -66, 2], [-60, 44, -10, 0]), fo(g, "#d94050", 10, 0, [62, -48, 66, 2], [60, 44, 10, 0]), ro(g, "#8c0d17", 0, 0, 16, 19);
  else if (d === "porte.echarpe") { for (let i = 0; i < 4; i++) (g.strokeStyle = i % 2 ? "#d7263d" : "#ef5a6c"), (g.lineWidth = 9), (g.lineCap = "round"), g.beginPath(), g.moveTo(-84, -30 + i * 22), g.bezierCurveTo(-30, -90 + i * 34, 20, 70 - i * 12, 84, -20 + i * 14 + 3 * sin(t * 2 + i)), g.stroke(); }
  else if (d === "porte.monocle") ro(g, "rgba(190,230,250,.75)", 0, 0, 66), (g.strokeStyle = "#ffcf3f"), (g.lineWidth = 12), g.beginPath(), g.arc(0, 0, 66, 0.4, PI * 1.62), g.stroke(), li(g, "#3b2452", 4, -10, -58, 6, -10, -22, 16, 14, 60), li(g, "#3b2452", 4, 6, -10, 52, -28), li(g, "rgba(255,255,255,.9)", 8, -40, -20, -18, -42);
  else if (d === "sol.carrelage") g.rotate(0.2), bo(g, "#7f9db0", -62, -62, 124, 124, 6), bo(g, "#e9eef2", -62, -62, 62, 62, 3), bo(g, "#e9eef2", 0, 0, 62, 62, 3), li(g, "#33203a", 4, -62, 20, -20, 6, 4, 32, 26, 62);
  else if (d === "sol.parquet") g.rotate(-0.5), fo(g, "#b77645", -92, -16, [58, -20], [96, 4], [40, 18], [-86, 16]), li(g, "#7c4a2d", 4, -80, -4, 48, -6), li(g, "#7c4a2d", 4, -74, 8, 30, 8);
  else if (d === "sol.tapis") { bo(g, "#8e1f3b", -80, -56, 160, 64, 6); for (let i = 0; i < 4; i++) fo(g, "#d8a448", -58 + i * 39, -44, [-44 + i * 39, -24], [-58 + i * 39, -4], [-72 + i * 39, -24]); for (let i = 0; i < 11; i++) li(g, "#d8a448", 6, -75 + i * 15, 8, -75 + i * 15 + 4 * sin(t * 2 + i), 50); }
  else if (k === "etage") marches(g, v === "0", t);
  else if (k === "matiere") {
    if (v === "metal") g.rotate(0.3), li(g, "#8b97a6", 34, -54, 0, 30, 0), ro(g, "#b9c3cf", 44, 0, 36), ro(g, "#59636f", 44, 0, 17), li(g, "#5c6773", 4, -52, -14, -44, 14), li(g, "#5c6773", 4, -34, -14, -26, 14), li(g, "#5c6773", 4, -16, -14, -8, 14);
    else if (v === "plastique") g.rotate(-0.2), fo(g, "#22b8cf", -62, 34, [-46, -44], [6, -62], [62, -18], [40, 48], [-14, 56]), fo(g, "#66d9e8", -40, -34, [4, -50], [20, -30], [-28, -6]);
    else for (let i = 0; i < 12; i++) ro(g, i % 2 ? "#f3c6d8" : "#ffe3ee", 46 * cos(i * 0.9 + 0.05 * sin(t + i)), 32 * sin(i * 1.7), 30 - i, 26 - i);
  } else if (k === "vacarme") {
    if (v === "true") { fo(g, "#f2bd98", -50, -30, [-46, -84, 6, -78], [48, -70, 34, -16], [24, 6, 14, 20], [8, 74, -30, 60], [-50, 48, -36, 20], [-50, 0, -50, -30]), (g.strokeStyle = "#b9785a"), (g.lineWidth = 7), g.beginPath(), g.arc(-8, -32, 24, PI, PI * 2.3), g.stroke(); for (let i = 0; i < 3; i++) (g.strokeStyle = `rgba(193,18,31,${0.4 + 0.6 * abs(sin(t * 5 - i))})`), (g.lineWidth = 9), g.beginPath(), g.arc(34, -14, 30 + i * 20, -0.8, 0.8), g.stroke(); }
    else ro(g, "#33203a", 6, 36, 78, 40), ro(g, "#33203a", -52, 20, 36, 32), fo(g, "#33203a", -80, 4, [-82, -36], [-58, -12]), fo(g, "#33203a", -46, -12, [-26, -38], [-20, 2]), li(g, "#fff1d6", 4, -72, 20, -60, 20), li(g, "#fff1d6", 4, -46, 20, -34, 20), [0, 1, 2].forEach((i) => { const u = (t * 0.4 + i / 3) % 1; g.globalAlpha = 1 - u, li(g, "#5b2a86", 6, -10 + i * 22 + u * 14, -24 - u * 50, 8 + i * 22 + u * 14, -24 - u * 50, -10 + i * 22 + u * 14, -6 - u * 50, 8 + i * 22 + u * 14, -6 - u * 50); }), (g.globalAlpha = 1);
  } else if (k === "intact") { objet(g, a.trucs[+v], 0, 0, 82, 0); g.strokeStyle = "rgba(120,110,130,.75)", (g.lineWidth = 3); for (let i = 0; i < 5; i++) g.beginPath(), g.moveTo(-92, -92), g.lineTo(-92 + cos(i * 0.39) * 120, -92 + sin(i * 0.39) * 120), g.stroke(); for (let q = 1; q < 4; q++) g.beginPath(), g.arc(-92, -92, q * 32, 0, PI / 2), g.stroke(); for (let i = 0; i < 14; i++) ro(g, "rgba(150,140,150,.6)", ((i * 53) % 170) - 85, ((i * 37) % 120) - 50, 4 + (i % 3) * 2); }
  else ro(g, "#ffcf3f", 0, 0, 40), li(g, "#3b2452", 12, -20, 0, -4, 18, 24, -18);
  g.restore();
}
/** A line of the notebook: who said it, or what was found. */
export function vignetteNote(g: G, a: Dossier, q: number, d: string, x: number, y: number, r: number, t = 0) {
  if (q >= 0) return buste(g, a.gens[q].id, a.gens[q].porte, x, y, r, t, { flou: q === a.flou ? (a.mode === "nuage" ? "nuage" : "verre") : null });
  g.fillStyle = "#f3e7cf", box(g, x - r, y - r, r * 2, r * 2, r * 0.3), g.fill(), trouvaille(g, a, d, x, y, r * 0.76, t);
  void disc;
}
