// The signs of the last twelve rounds: about 100 on each side, around the middle.
import { maisonnette } from "./judas";
import { chariot } from "./caddie-dessin";
import { aliment, flammes } from "./cuisine-dessin";
import { encre } from "./encrage";
import { trombines } from "./cestqui-dessin";
import { vignetteFlotte } from "./flotte-dessin";
import { quelquun } from "./ombre";
import { abs, PI, sin, write, type G } from "./pinceau";
import { tombeur } from "./pompiers";
import { boitier } from "./route";
import { tete } from "./tetes";
import type { Ronde } from "./textes";
import { forme, INK, pave, rond, trait } from "./traits";

/** False: it is not one of them. */
export function enseigne(g: G, r: Ronde, t: number): boolean {
  const b = sin(t * 4);
  if (r === "foot") {
    for (const s of [-1, 1] as const) tete(g, s < 0 ? "homard" : "raton", s * 74, 4 - 16 * abs(sin(t * 4 + (s > 0 ? 1.3 : 0))), 50, { t, joie: 1 });
    g.save(), g.translate(0, -78 + 26 * abs(b)), g.rotate(t * 3), rond(g, INK, 0, 0, 33), rond(g, "#fffdf5", 0, 0, 28), (g.fillStyle = INK), g.beginPath(); for (let q = 0; q < 5; q++) g.lineTo(12 * Math.cos((q * 2 * PI) / 5), 12 * sin((q * 2 * PI) / 5)); g.fill(); for (let q = 0; q < 5; q++) trait(g, INK, 4, 11 * Math.cos((q * 2 * PI) / 5), 11 * sin((q * 2 * PI) / 5), 27 * Math.cos((q * 2 * PI) / 5), 27 * sin((q * 2 * PI) / 5)); g.restore(), trait(g, "#46b86a", 10, -130, 70, 130, 70);
  } else if (r === "broyeur") {
    pave(g, INK, -112, -58, 224, 92, 18), pave(g, "#d8d5c7", -104, -50, 208, 76, 12), pave(g, INK, -84, -44, 168, 9, 4); for (const s of [-1, 1]) rond(g, INK, s * 38, -14, 17), rond(g, "#fffdf5", s * 38, -14, 12.5), rond(g, INK, s * 38 + 3 * b, -10, 5), pave(g, "#b4b1a2", s * 38 - 15, -30, 30, 13, 3); g.save(), g.beginPath(), g.rect(-90, -130, 180, 88), g.clip(), pave(g, "#fffaf0", -58, -128 + 16 * ((t * 0.7) % 1), 116, 100, 3), tete(g, "raton", 0, -88 + 16 * ((t * 0.7) % 1), 32, { t }), g.restore();
    for (let q = 0; q < 7; q++) g.save(), g.translate(-66 + q * 22, 32), g.rotate(0.12 * sin(t * 5 + q)), pave(g, INK, -10, 0, 20, 68 + 12 * (q % 3), 2), pave(g, q % 2 ? "#ff8fae" : "#fffaf0", -7, 0, 14, 64 + 12 * (q % 3), 2), g.restore();
  } else if (r === "film") {
    pave(g, INK, -118, -36, 236, 128, 12), pave(g, "#2b2340", -110, -28, 220, 112, 8), write(g, "PRISE 1", 0, 30, { size: 42, color: "#ffe36b" }), g.save(), g.translate(-114, -38), g.rotate(-0.32 * abs(sin(t * 2.6)) - 0.02), pave(g, INK, -4, -34, 240, 36, 6); for (let q = 0; q < 6; q++) forme(g, "#fffdf5", 6 + q * 39, -28, 26 + q * 39, -28, 14 + q * 39, -4, -4 + q * 39, -4); g.restore();
  } else if (r === "caddie") g.save(), g.translate(20, 74), g.scale(0.78, 0.78), chariot(g, 0, 0, { id: "chevre", t, rot: 0, vole: 0, gateau: false, bouquet: false, prout: false, bouche: 0.5 + 0.5 * b, v: 300, c: "#ff5d8f", chute: 9 }), g.restore();
  else if (r === "bataille" || r === "alliance") g.save(), encre(g, "verre", "brute", -52, 92, 1.1, 1, { t, marche: t, coup: (t * 1.3) % 1.4 }), encre(g, r === "alliance" ? "marcel" : "eau", r === "alliance" ? "tank" : "brute", 62, 92, r === "alliance" ? 0.8 : 1.1, -1, { t, marche: t, coup: (t * 1.3 + 0.7) % 1.4 }), g.restore();
  else if (r === "flotte" || r === "armada") vignetteFlotte(g, t, r === "armada");
  else if (r === "cestqui") g.save(), g.translate(-4, 14), trombines(g, t), g.restore();
  else if (r === "judas") g.save(), g.translate(-150, -150), maisonnette(g, 300, 300), g.restore();
  else if (r === "service") g.save(), g.translate(0, 26), flammes(g, 0, 30, 0.55 + 0.2 * b, t), rond(g, "#15171c", 0, 22, 74, 30), rond(g, "#3a3f49", 0, 14, 66, 24), trait(g, "#15171c", 20, 66, 22, 126, 34), aliment(g, "crevette", "cuit", 0, -4 - 40 * abs(b), 44, t), g.restore();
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
    pave(g, "#1c1c20", -96, -80, 192, 144, 16), pave(g, "#0b140d", -82, -66, 164, 116, 6), g.save(), g.beginPath(), g.rect(-82, -66, 164, 116), g.clip(), (g.fillStyle = "#3f6a49"), g.fillRect(-82, -66, 164, 116), rond(g, "#0a100b", -20, 48, 46, 30), rond(g, "#0a100b", -20, 6, 19, 25), quelquun(g, 40 + 4 * b, 76, 128, "#050705", "#e6efdf", 0.12);
    for (let y = -66; y < 50; y += 7) (g.fillStyle = "rgba(0,0,0,.28)"), g.fillRect(-82, y + ((t * 12) % 7), 164, 3);
    g.restore(), rond(g, (t * 2) % 2 < 1 ? "#d8372f" : "#4a1a18", 76, 57, 4);
  } else if (r === "esprit") {
    pave(g, "#1d100a", -102, -64, 204, 134, 10), pave(g, "#5a371e", -97, -59, 194, 124, 8), (g.font = "700 25px Georgia, serif"), (g.textAlign = "center"), (g.textBaseline = "middle"), (g.fillStyle = "#120904"), [..."OUI  NON"].forEach((c, i) => g.fillText(c, -77 + i * 22, -36)), [..."ABCDEFGH"].forEach((c, i) => g.fillText(c, -77 + i * 22, 4 - 9 * sin(((i + 0.5) / 8) * PI)));
    g.save(), g.translate(22 * sin(t * 1.3), 26), g.rotate(0.2 * sin(t)), g.fillStyle = "#b39a6e", g.beginPath(), g.moveTo(0, -46), g.bezierCurveTo(18, -24, 40, -8, 37, 14), g.bezierCurveTo(34, 38, -34, 38, -37, 14), g.bezierCurveTo(-40, -8, -18, -24, 0, -46), g.fill(), rond(g, "#2a1a0e", 0, -2, 14), g.restore();
  } else if (r === "torches") {
    g.save(), g.rotate(-0.5 + 0.12 * b), forme(g, "rgba(255,240,170,.5)", -26, -20, 26, -20, 82, -118, -82, -118), pave(g, "#e2343f", -30, -22, 60, 24, 6), pave(g, "#b3222f", -18, 0, 36, 88, 8), rond(g, "#fff6c9", 0, -21, 29, 8), rond(g, "#ffcf3f", 0, 28, 8), g.restore();
  } else if (r === "clin") {
    g.fillStyle = "#fffdf6";
    const f = (t * 0.5) % 1 > 0.9 ? 0.08 : 1;
    g.beginPath(), g.moveTo(-96, 0), g.quadraticCurveTo(0, -100 * f, 96, 0), g.quadraticCurveTo(0, 100 * f, -96, 0), g.fill();
    g.save(), g.clip(), rond(g, "#c9b57a", 0, 0, 46), rond(g, "#6a5426", 0, 0, 46, 46), rond(g, "#0a0808", 0, 0, 31), quelquun(g, 0, 26, 50, "#d8dccb", "#0a0808", 0.1 * b), rond(g, "rgba(255,255,255,.75)", -18, -20, 7), g.restore(), trait(g, "#a8322c", 2, -86, 4, -66, -2, -52, 8), trait(g, "#a8322c", 2, 88, -4, 70, 4, 56, -6);
  } else if (r === "dort") {
    // A head with a bandage where the eyes were, and a finger that is not his.
    g.save(), g.rotate(0.05 * b), rond(g, "#cfc8bb", 0, -2, 56, 80), rond(g, "#bdb5a6", 0, 34, 40, 42), forme(g, "#a58f68", -62, -34, 62, -26, 60, 6, -60, -2), forme(g, "#8b7753", -60, -14, 60, -6, 60, 2, -60, -6), rond(g, "rgba(40,14,10,.7)", -22, -14, 13, 10), rond(g, "rgba(40,14,10,.7)", 23, -11, 13, 10), rond(g, "#1c0c0a", 0, 44, 15, 4 + 3 * abs(b)), g.restore();
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) (g.strokeStyle = `rgba(255,214,150,${0.7 - ((t * 0.8 + k / 3) % 1) * 0.7})`), (g.lineWidth = 4), g.beginPath(), g.arc(s * 62, 0, 14 + ((t * 0.8 + k / 3) % 1) * 34, s > 0 ? -0.9 : 2.24, s > 0 ? 0.9 : 4.04), g.stroke();
  } else if (r === "guet") {
    for (let k = 0; k < 6; k++) { const x = -98 + (k % 3) * 68, y = -62 + (k > 2 ? 66 : 0), on = Math.floor(t * 0.7) % 6 === k; pave(g, "#17171b", x, y, 62, 56, 6), pave(g, on ? "#b9cdbd" : "#4c5a52", x + 5, y + 5, 52, 42, 3), k === 4 ? quelquun(g, x + 34, y + 47, 34, "#0a0d0b", "", 0.1 * b) : pave(g, on ? "#5c6e63" : "#2b342f", x + 12 + 5 * k, y + 28, 24, 19, 2), rond(g, on ? "#d8372f" : "#4a1a18", x + 52, y + 51, 2.4); }
  } else if (r === "allo") {
    g.save(), g.rotate(-0.42 + 0.05 * sin(t * 26) * (t % 2 < 0.7 ? 1 : 0)), pave(g, "#1b1b20", -86, -22, 172, 40, 20), rond(g, "#26262d", -66, 14, 34, 28), rond(g, "#26262d", 66, 14, 34, 28), rond(g, "#0c0c0f", -66, 24, 22, 14), rond(g, "#0c0c0f", 66, 24, 22, 14), g.restore();
    (g.strokeStyle = "#1b1b20"), (g.lineWidth = 6), g.beginPath(), g.moveTo(54, 6), g.bezierCurveTo(98, 60, 10, 58, 40, 96), g.stroke();
  } else if (r === "flash") {
    const f = (t * 0.6) % 1 < 0.14;
    pave(g, f ? "#6d5a4e" : "#0d0b0c", -98, -78, 196, 156, 6);
    for (const x of [-62, 0, 62]) pave(g, f ? "#a89a88" : "#171416", x - 25, -46, 50, 116, 2), pave(g, "#050405", x - 20, -41, 40, 111, 0);
    if (f) quelquun(g, 62, 68, 100, "#d9d2c2", "#0a0808"); else rond(g, "#e6ddc8", 58, -22, 2.2), rond(g, "#e6ddc8", 66, -22, 2.2);
  } else if (r === "couloir") {
    forme(g, "#d8cdb4", -96, -84, 96, -84, 30, -32, -30, -32), forme(g, "#5a2029", -96, 88, 96, 88, 30, 34, -30, 34), forme(g, "#a5834f", -96, -84, -30, -32, -30, 34, -96, 88), forme(g, "#93733f", 96, -84, 30, -32, 30, 34, 96, 88), pave(g, "#2a1d14", -30, -32, 60, 66, 0), forme(g, "#4a2c1a", -82, -36, -52, -18, -52, 46, -82, 72), forme(g, "#4a2c1a", 82, -36, 52, -18, 52, 46, 82, 72), pave(g, "#fff2cf", -13, -62, 26, 5, 1), pave(g, "#1f7a4c", -15, -27, 30, 10, 1), quelquun(g, 0, 46, 62, "#050507", "", 0.1 * b);
  } else if (r === "hurle") {
    rond(g, "#0c0a0c", 0, 6, 88, 92), rond(g, "#c8c4b6", 0, -4, 52, 78), rond(g, "#a9a596", 0, 44, 36, 34);
    for (const s of [-1, 1]) rond(g, "#2a2422", s * 20, -20, 15, 17), rond(g, "#050404", s * 20, -19, 11, 13), rond(g, "#e8e4d6", s * 20 + 1, -18, 2.4);
    rond(g, "#120606", 0, 40, 19, 24 + 9 * b), forme(g, "#d8cfb4", -13, 20 - 4 * b, 13, 20 - 4 * b, 10, 28 - 4 * b, -10, 28 - 4 * b);
  } else return false;
  return true;
}
