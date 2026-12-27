// The signs of the last twelve rounds: about 100 on each side, around the middle.
import { chariot } from "./caddie-dessin";
import { nain, spectre } from "./nain";
import { abs, disc, PI, sin, write, type G } from "./pinceau";
import { tombeur } from "./pompiers";
import { boitier } from "./route";
import type { Ronde } from "./textes";
import { forme, INK, pave, rond, trait } from "./traits";

/** False: it is not one of them. */
export function enseigne(g: G, r: Ronde, t: number): boolean {
  const b = sin(t * 4);
  if (r === "caddie") g.save(), g.translate(20, 74), g.scale(0.78, 0.78), chariot(g, 0, 0, { id: "chevre", t, rot: 0, vole: 0, gateau: false, bouquet: false, prout: false, bouche: 0.5 + 0.5 * b, v: 300, c: "#ff5d8f", chute: 9 }), g.restore();
  else if (r === "gps") g.save(), g.translate(0, -8), boitier(g, 0, 0, 58, t, { humeur: -1, bouche: abs(sin(t * 5)), mot: "Demi-tour", fleche: 0 }), g.restore();
  else if (r === "pompiers") {
    g.save(), g.translate(0, -30 - 44 * abs(b)), g.scale(0.62, 0.62), g.rotate(0.16 * sin(t * 2)), tombeur(g, "frigo", t, 1), g.restore();
    g.fillStyle = "#ff8f3a", g.beginPath(), g.moveTo(-90, 40), g.quadraticCurveTo(0, 104 - 30 * abs(b), 90, 40), g.quadraticCurveTo(0, 126 - 30 * abs(b), -90, 56), g.fill(), rond(g, "#ffd9b8", -90, 46, 12), rond(g, "#ffd9b8", 90, 46, 12);
  } else if (r === "traite") {
    for (const s of [-1, 1]) rond(g, "#f3e6d6", s * 74, -34, 30, 15, s * 0.3), rond(g, "#f7b8c4", s * 74, -33, 18, 8), trait(g, "#e2d2ac", 11, s * 34, -62, s * 46, -92);
    rond(g, "#fffaf0", 0, -12, 60, 66), rond(g, "#4a332e", 26, -42, 26, 28), rond(g, "#f7a8b8", 0, 34, 52, 34);
    for (const s of [-1, 1]) rond(g, "#fff", s * 25, -20, 15), rond(g, INK, s * 25 + 4 * b, -19, 7), pave(g, s > 0 ? "#6a4a42" : "#e6d6c4", s * 25 - 17, -38, 34, 17, 6), rond(g, "#a85a6c", s * 17, 28, 6, 9);
    trait(g, "#a85a6c", 5, -14, 50, 14, 50);
  } else if (r === "sourcils") {
    rond(g, "#ffb38a", 0, 14, 74, 72);
    for (const s of [-1, 1]) rond(g, "#fff", s * 27, 6, 20), rond(g, INK, s * 27, 6, 8), g.save(), g.translate(s * 28, -40 - 30 * abs(b)), g.rotate(s * 0.14), pave(g, "#3a2030", -25, -9, 50, 18, 9), g.restore(), g.save(), g.translate(s * 78, 24), g.scale(s, 1), g.rotate(-0.6 * b), rond(g, "#ff5d8f", 24, 0, 32, 14), g.restore();
    rond(g, "#7a1f3f", 0, 50, 13, 11 + 6 * abs(b));
  } else if (r === "hante") {
    pave(g, "#2b2b36", -94, -78, 188, 140, 22), pave(g, "#16321f", -80, -64, 160, 112, 12), g.save(), g.beginPath(), g.rect(-80, -64, 160, 112), g.clip(), spectre(g, 1, 34 + 6 * b, -8, 34, t, 0.4), rond(g, "#0a140d", -26, 40, 34, 40), rond(g, "#0a140d", -26, -6, 24), (g.fillStyle = "rgba(80,255,130,.16)"), g.fillRect(-80, -64, 160, 112), g.restore(), rond(g, (t * 2) % 2 < 1 ? "#ff4040" : "#5a2020", 72, -54, 6), pave(g, "#2b2b36", -24, 62, 48, 18, 4);
  } else if (r === "esprit") {
    pave(g, "#c98f4f", -98, -62, 196, 128, 20), [..."ESPRIT"].forEach((c, i) => write(g, c, -70 + i * 28, -28 - 9 * sin(((i + 0.5) / 6) * PI), { size: 26, color: "#4a2410" }));
    g.save(), g.translate(22 * sin(t * 1.3), 26), g.rotate(0.2 * sin(t)), g.fillStyle = "#8a4a2a", g.beginPath(), g.moveTo(0, -46), g.bezierCurveTo(18, -24, 40, -8, 37, 14), g.bezierCurveTo(34, 38, -34, 38, -37, 14), g.bezierCurveTo(-40, -8, -18, -24, 0, -46), g.fill(), rond(g, "#dff3f6", 0, -6, 15), g.restore();
  } else if (r === "torches") {
    g.save(), g.rotate(-0.5 + 0.12 * b), forme(g, "rgba(255,240,170,.5)", -26, -20, 26, -20, 82, -118, -82, -118), pave(g, "#e2343f", -30, -22, 60, 24, 6), pave(g, "#b3222f", -18, 0, 36, 88, 8), rond(g, "#fff6c9", 0, -21, 29, 8), rond(g, "#ffcf3f", 0, 28, 8), g.restore();
  } else if (r === "clin") {
    g.fillStyle = "#fffdf6";
    const f = (t * 0.5) % 1 > 0.9 ? 0.08 : 1;
    g.beginPath(), g.moveTo(-96, 0), g.quadraticCurveTo(0, -100 * f, 96, 0), g.quadraticCurveTo(0, 100 * f, -96, 0), g.fill();
    g.save(), g.beginPath(), disc(g, 0, 0, 44, 44 * f), g.clip(), rond(g, "#2ec4a6", 0, 0, 44), rond(g, INK, 0, 0, 29), nain(g, 0, 24, 46, t), g.restore(), trait(g, "#e2343f", 3, -86, 4, -52, 8), trait(g, "#e2343f", 3, 88, -4, 58, -12, 50, -4);
  } else if (r === "dort") {
    rond(g, "#355a46", 0, 40 + 3 * b, 96, 54), rond(g, "#2c4a3a", -26, 24 + 3 * b, 58, 44);
    for (const s of [-1, 1]) (g.strokeStyle = "#12241a"), (g.lineWidth = 6), g.beginPath(), g.arc(-26 + s * 20, 18 + 3 * b, 11, 0.3, PI - 0.3), g.stroke();
    forme(g, "#fff1c9", -66, -6, -76, -40, -46, -16), forme(g, "#fff1c9", 10, -12, 28, -44, 32, -2), [0, 1, 2].forEach((i) => write(g, "Z", 34 + i * 22, -34 - i * 24 + 4 * sin(t * 2 + i), { size: 24 + i * 12, color: "#bfd6ff" }));
  } else if (r === "couloir") {
    forme(g, "#e4d6bd", -96, -84, 96, -84, 34, -36, -34, -36), forme(g, "#a83a4a", -96, 88, 96, 88, 34, 34, -34, 34), forme(g, "#c6876f", -96, -84, -34, -36, -34, 34, -96, 88), forme(g, "#bd7d66", 96, -84, 34, -36, 34, 34, 96, 88), pave(g, "#d49a84", -34, -36, 68, 70, 0), pave(g, "#3a2f3f", -15, -12, 30, 46, 2), forme(g, "#5a7a4a", -80, -38, -52, -22, -52, 48, -80, 70), forme(g, "#5a7a4a", 80, -38, 52, -22, 52, 48, 80, 70), pave(g, "#1d7a4a", -14, -29, 28, 11, 2), nain(g, 34, 82, 62, 0, {});
  } else if (r === "hurle") {
    rond(g, "#b794ff", 0, 0, 80, 90);
    for (const s of [-1, 1]) rond(g, "#fff", s * 30, -30, 21, 23), rond(g, INK, s * 30, -30, 7), trait(g, INK, 7, s * 12, -66 - 5 * b, s * 46, -60 - 5 * b);
    rond(g, "#4a0f1c", 0, 36, 30, 34 + 9 * b), rond(g, "#ff7d9f", 0, 56 + 5 * b, 20, 12), g.save(), g.translate(64, 62), rond(g, "#e2343f", 0, 0, 25), trait(g, "#fffaf0", 5, -9, -5, -9, 5), trait(g, "#fffaf0", 5, -11, -11, 13, 13), forme(g, "#fffaf0", -11, -5, -1, -5, 8, -13, 8, 13, -1, 5, -11, 5), g.restore();
  } else return false;
  return true;
}
