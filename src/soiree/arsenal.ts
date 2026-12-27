// What lies on the table of the back room: the blunderbuss, its shells, eight ways to cheat a little, and a lot of cream.
import type { Coup, Outil } from "./cartouches";
import { nuee } from "./accessoires";
import { abs, box, clamp, cos, disc, lerp, PI, sin, TAU, type G } from "./pinceau";

const INK = "#2b1230";
const trait = (g: G, c: string, w: number, f: () => void) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  f();
  g.stroke();
};
/** Along its barrel, towards the right; held at the origin. `gros`: with the funnel on. `ouvre`: the breech, open. */
export function tromblon(g: G, x: number, y: number, s: number, a: number, { gros = 0, ouvre = 0 }: { gros?: number; ouvre?: number } = {}) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  if (cos(a) < 0) g.scale(1, -1);
  g.scale(s, s);
  g.lineCap = g.lineJoin = "round";
  // The stock.
  for (const [c, d] of [[INK, 7], ["#8a4a2a", 0]] as const) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(26 + d, -26 - d), g.lineTo(-30, -20 - d), g.quadraticCurveTo(-90, -14 - d, -148 - d, 18 - d), g.quadraticCurveTo(-160 - d, 44, -146 - d, 74 + d), g.quadraticCurveTo(-92, 40 + d, -34, 32 + d), g.lineTo(26 + d, 22 + d), g.closePath();
    g.fill();
  }
  trait(g, "rgba(255,210,150,.35)", 5, () => (g.moveTo(-132, 26), g.quadraticCurveTo(-84, 0, -20, -8)));
  trait(g, INK, 6, () => (g.arc(2, 34, 20, -0.2, PI + 0.2)));
  g.fillStyle = INK;
  box(g, -2, 20, 8, 24, 4), g.fill();
  // The barrel, which swings open to be fed.
  g.save();
  g.translate(20, 6), g.rotate(ouvre * 0.62), g.translate(-20, -6);
  const laiton = g.createLinearGradient(0, -40, 0, 34);
  laiton.addColorStop(0, "#ffe9a0"), laiton.addColorStop(0.45, "#e0a13a"), laiton.addColorStop(1, "#8a4e1c");
  const tube = (d: number) => {
    g.beginPath();
    g.moveTo(14 - d, -20 - d), g.lineTo(120, -17 - d), g.bezierCurveTo(156, -20 - d, 176, -34 - d, 198 + d, -58 - d), g.quadraticCurveTo(208 + d * 1.4, -2, 198 + d, 54 + d), g.bezierCurveTo(176, 30 + d, 156, 17 + d, 120, 14 + d), g.lineTo(14 - d, 17 + d), g.closePath();
    g.fill();
  };
  g.fillStyle = INK, tube(6);
  g.fillStyle = laiton, tube(0);
  g.fillStyle = "#3a1a10", disc(g, 198, -2, 12, 55), g.fill();
  g.fillStyle = "#c23a5c";
  for (const q of [40, 92]) box(g, q, -22, 15, 42, 4), g.fill();
  trait(g, "rgba(255,255,255,.55)", 5, () => (g.moveTo(24, -11), g.lineTo(122, -9), g.quadraticCurveTo(158, -14, 182, -34)));
  if (gros > 0.02) {
    g.save();
    g.translate(192 + (1 - gros) * 90, -2), g.scale(gros, gros);
    for (const [c, d] of [[INK, 6], ["#ff5d8f", 0]] as const) g.fillStyle = c, g.beginPath(), g.moveTo(-14 - d, -40 - d), g.quadraticCurveTo(40, -52 - d, 88 + d, -96 - d), g.quadraticCurveTo(108 + d, 0, 88 + d, 96 + d), g.quadraticCurveTo(40, 52 + d, -14 - d, 40 + d), g.closePath(), g.fill();
    g.fillStyle = "#7a1c44", disc(g, 88, 0, 17, 93), g.fill();
    trait(g, "rgba(255,255,255,.5)", 7, () => (g.moveTo(6, -30), g.quadraticCurveTo(46, -40, 74, -68)));
    g.restore();
  }
  g.restore();
  // The hammer.
  g.fillStyle = INK, g.beginPath(), g.moveTo(-6, -22), g.quadraticCurveTo(-26, -48, -44, -44), g.quadraticCurveTo(-34, -26, -22, -18), g.fill();
  g.restore();
}
/** Standing up, `r` being half of its height. */
export function cartouche(g: G, c: Coup | null, x: number, y: number, r: number, a = 0, vide = false) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(r / 50, r / 50);
  g.fillStyle = INK, box(g, -25, -52, 50, 104, 9), g.fill();
  g.fillStyle = c === "tarte" ? "#ff3f63" : c === "prout" ? "#86c53d" : "#6a5a78", box(g, -20, -47, 40, 70, 6), g.fill();
  g.fillStyle = "rgba(255,255,255,.3)", box(g, -15, -43, 9, 62, 4), g.fill();
  g.fillStyle = "#e0a13a", box(g, -22, 20, 44, 27, 5), g.fill();
  g.fillStyle = "rgba(255,255,255,.4)", g.fillRect(-22, 26, 44, 4);
  if (vide) g.fillStyle = "#1d0a22", disc(g, 0, -46, 19, 7), g.fill();
  if (c === "tarte") {
    g.fillStyle = "#fff6e2", disc(g, 0, -10, 13, 9), g.fill(), disc(g, -8, -5, 7), g.fill(), disc(g, 8, -5, 7), g.fill();
    g.fillStyle = "#b3122f", disc(g, 0, -21, 6), g.fill();
  } else if (c === "prout") {
    trait(g, "#f2ffd8", 5, () => (g.moveTo(-10, 2), g.bezierCurveTo(8, 2, 14, -8, 4, -12), g.moveTo(-6, -14), g.bezierCurveTo(2, -14, 6, -22, 0, -26)));
  } else {
    g.fillStyle = "#fff", (g.font = "400 34px Shrikhand, serif"), (g.textAlign = "center"), (g.textBaseline = "middle"), g.fillText("?", 0, -10);
  }
  g.restore();
}
export function tarte(g: G, x: number, y: number, r: number, a: number) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(r / 50, r / 50);
  g.fillStyle = INK, disc(g, 0, 14, 56, 30), g.fill();
  g.fillStyle = "#d8903f", disc(g, 0, 12, 51, 25), g.fill();
  g.fillStyle = "#fff6e2";
  for (const [px, py, q] of [[-30, 2, 17], [30, 2, 17], [-12, -10, 21], [14, -11, 21], [0, -28, 15]]) disc(g, px, py, q), g.fill();
  g.fillStyle = "rgba(230,150,120,.35)", disc(g, 4, 2, 34, 8), g.fill();
  g.fillStyle = "#e01f45", disc(g, 0, -46, 10), g.fill();
  g.restore();
}
/** Cream on a face of radius `r`: it lands, it slides, it goes. `u`: seconds since it landed. */
export function creme(g: G, x: number, y: number, r: number, u: number, tient = 11, beaucoup = false) {
  if (u < 0 || u > tient) return;
  const pose = clamp(u / 0.07), glisse = clamp(u / tient) ** 2, part = 1 - clamp((u - tient + 2.5) / 2.5);
  g.save();
  g.translate(x, y);
  g.scale(r / 100, r / 100);
  g.globalAlpha *= part;
  const N = beaucoup ? 13 : 10;
  for (const [c, d] of [["rgba(120,60,50,.28)", 8], ["#fff8ea", 0]] as const) {
    g.fillStyle = c;
    disc(g, 4 * sin(u), 6 + d + glisse * 34, 60 * pose * (beaucoup ? 1.3 : 1), 52 * pose * (beaucoup ? 1.25 : 1)), g.fill();
    for (let i = 0; i < N; i++) {
      const q = i * 2.399, e = (48 + 26 * abs(sin(i * 5.1))) * pose * (beaucoup ? 1.25 : 1), bas = cos(q) * e, s = 13 + 11 * abs(sin(i * 3.3));
      disc(g, sin(q) * e, bas + d + glisse * (34 + 60 * abs(sin(i * 1.7))), s * pose, (s + (bas > 0 ? glisse * 60 : 0)) * pose), g.fill();
    }
  }
  // Two eyes, astonished, and the cherry where it should not be.
  for (const k of [-1, 1]) g.fillStyle = INK, disc(g, k * 25, -6 + glisse * 8, 10, u < 2 ? 13 : (u * 0.6 + k * 0.02) % 1 > 0.93 ? 2 : 9), g.fill();
  g.fillStyle = "#e01f45", disc(g, 34 + glisse * 20, -44 + glisse * 90, 13), g.fill();
  g.fillStyle = "rgba(255,255,255,.7)", disc(g, 30 + glisse * 20, -48 + glisse * 90, 4), g.fill();
  g.restore();
}
/** Pink, and furry: nobody has ever been held by them for long. */
export function menottes(g: G, x: number, y: number, s: number, t: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  trait(g, "#c9cfe0", 6, () => (g.moveTo(-14, 4), g.quadraticCurveTo(0, 16 + 3 * sin(t * 4), 14, 4)));
  for (const k of [-1, 1]) {
    for (const [c, d] of [["#c2265e", 4], ["#ff8fb8", 0]] as const) for (let i = 0; i < 14; i++) {
      const q = (i / 14) * TAU;
      g.fillStyle = c, disc(g, k * 36 + cos(q) * 22, sin(q) * 24 + d * 0.6, 9.5 + sin(i * 2.2 + t * 2) + d * 0.5), g.fill();
    }
    g.fillStyle = "#c9cfe0", disc(g, k * 36, -24, 5), g.fill();
  }
  g.restore();
}
/** What each thing looks like, in a square of side 2r. */
export function outil(g: G, k: Outil, x: number, y: number, r: number, t: number, fume = false) {
  g.save();
  g.translate(x, y);
  g.scale(r / 50, r / 50);
  g.lineCap = g.lineJoin = "round";
  if (k === "loupe") {
    trait(g, INK, 19, () => (g.moveTo(16, 18), g.lineTo(38, 42)));
    trait(g, "#8a4a2a", 11, () => (g.moveTo(17, 19), g.lineTo(38, 42)));
    g.fillStyle = INK, disc(g, -8, -8, 34), g.fill();
    g.fillStyle = "#ffcf3f", disc(g, -8, -8, 30), g.fill();
    g.fillStyle = "#bff0ff", disc(g, -8, -8, 23), g.fill();
    // Something looks back.
    g.fillStyle = INK, disc(g, -8 + 5 * sin(t * 1.7), -6, 9), g.fill();
    g.fillStyle = "rgba(255,255,255,.9)", disc(g, -17, -18, 6, 4, -0.7), g.fill();
  } else if (k === "biere" && fume) {
    // The one who smokes shakes it out.
    g.fillStyle = INK, box(g, -24, -20, 48, 64, 9), g.fill();
    g.fillStyle = "#b794ff", box(g, -19, -15, 38, 54, 6), g.fill();
    g.fillStyle = "#e6e9f5", box(g, -19, -24, 30, 14, 3), g.fill();
    g.fillStyle = "#ff8a2b", g.beginPath(), g.moveTo(-4, -26), g.bezierCurveTo(-18, -38, -2, -46, -3 + 3 * sin(t * 13), -56), g.bezierCurveTo(12, -44, 10, -34, -4, -26), g.fill();
    g.fillStyle = "#ffe36b", disc(g, -3, -32, 4, 7), g.fill();
  } else if (k === "biere") {
    trait(g, INK, 17, () => (g.arc(22, 6, 16, -1.4, 1.4)));
    trait(g, "#dfe9f2", 9, () => (g.arc(22, 6, 16, -1.4, 1.4)));
    g.fillStyle = INK, box(g, -34, -30, 56, 76, 9), g.fill();
    g.fillStyle = "#ffb52e", box(g, -29, -24, 46, 65, 6), g.fill();
    g.fillStyle = "rgba(255,255,255,.35)";
    for (const q of [-22, -7, 8]) box(g, q, -10, 6, 44, 3), g.fill();
    g.fillStyle = "#fff8ea";
    for (const [a, b, c] of [[-26, -30, 12], [-10, -36, 14], [8, -31, 13], [18, -24, 8]]) disc(g, a, b + sin(t * 3 + a) * 1.5, c), g.fill();
  } else if (k === "entonnoir") {
    for (const [c, d] of [[INK, 5], ["#ff5d8f", 0]] as const) g.fillStyle = c, g.beginPath(), g.moveTo(-42 - d, -34 - d), g.lineTo(42 + d, -34 - d), g.lineTo(11 + d, 12), g.lineTo(9 + d, 46 + d), g.lineTo(-9 - d, 46 + d), g.lineTo(-11 - d, 12), g.closePath(), g.fill();
    g.fillStyle = "#7a1c44", disc(g, 0, -34, 41, 10), g.fill();
    trait(g, "rgba(255,255,255,.55)", 6, () => (g.moveTo(-26, -18), g.lineTo(-9, 8)));
  } else if (k === "menottes") menottes(g, 0, 0, 0.82, t);
  else if (k === "camembert") {
    g.fillStyle = INK, disc(g, 0, 8, 46, 34), g.fill();
    g.fillStyle = "#c98a4a", disc(g, 0, 14, 42, 27), g.fill();
    g.fillStyle = "#fff3cf", disc(g, 0, 4, 42, 26), g.fill();
    g.fillStyle = "#ffd23f", g.beginPath(), g.moveTo(0, 4), g.lineTo(34, 19), g.quadraticCurveTo(18, 31, 2, 30), g.fill();
    trait(g, "rgba(180,110,50,.5)", 3, () => (disc(g, 0, 4, 32, 18)));
    g.fillStyle = "#ff3f63", g.save(), g.translate(-12, -4), g.scale(1.3, 1.1), g.beginPath(), g.moveTo(0, 9), g.bezierCurveTo(-14, -1, -8, -11, 0, -4.5), g.bezierCurveTo(8, -11, 14, -1, 0, 9), g.fill(), g.restore();
    trait(g, "rgba(182,224,82,.8)", 4, () => (g.moveTo(14, -24), g.quadraticCurveTo(22, -34 + 2 * sin(t * 3), 14, -44)));
  } else if (k === "telephone") {
    g.rotate(0.05 * sin(t * 26) * (t % 2 < 0.7 ? 1 : 0));
    g.fillStyle = INK, box(g, -36, -8, 72, 50, 14), g.fill();
    g.fillStyle = "#e0304f", box(g, -31, -3, 62, 40, 10), g.fill();
    g.fillStyle = "#fff6e2", disc(g, 0, 17, 17), g.fill();
    g.fillStyle = INK;
    for (let i = 0; i < 8; i++) disc(g, cos(i * 0.785) * 11, 17 + sin(i * 0.785) * 11, 2.6), g.fill();
    trait(g, INK, 25, () => (g.moveTo(-34, -18), g.quadraticCurveTo(0, -36, 34, -18)));
    trait(g, "#e0304f", 16, () => (g.moveTo(-34, -18), g.quadraticCurveTo(0, -36, 34, -18)));
  } else if (k === "main") {
    // A hand that walks on its fingers.
    const p = t * 7;
    for (const [c, w] of [[INK, 21], ["#fff", 13]] as const) for (let i = 0; i < 4; i++) trait(g, c, w, () => (g.moveTo(-18 + i * 12, 0), g.lineTo(-30 + i * 19 + 5 * sin(p + i * 1.6), 34 + 4 * cos(p + i * 1.6))));
    g.fillStyle = INK, disc(g, 0, -8, 33, 25), g.fill();
    g.fillStyle = "#fff", disc(g, 0, -8, 28, 20), g.fill();
    g.fillStyle = "#b794ff", box(g, -21, -46, 42, 24, 8), g.fill();
    trait(g, INK, 4, () => (g.moveTo(-9, -12), g.lineTo(-9, 0), g.moveTo(3, -12), g.lineTo(3, 0)));
  } else {
    // What one turns pancakes with: here, a shell.
    g.rotate(-0.6);
    trait(g, INK, 17, () => (g.moveTo(0, 6), g.lineTo(0, 48)));
    trait(g, "#8a4a2a", 10, () => (g.moveTo(0, 10), g.lineTo(0, 48)));
    g.fillStyle = INK, box(g, -27, -48, 54, 60, 11), g.fill();
    g.fillStyle = "#cfd6e6", box(g, -22, -43, 44, 50, 8), g.fill();
    g.fillStyle = "#7d879e";
    for (const q of [-11, 0, 11]) box(g, q - 3, -36, 6, 34, 3), g.fill();
    g.fillStyle = "#ffcf3f", disc(g, 4, -46 - 12 * abs(sin(t * 3)), 21, 7 * abs(cos(t * 3)) + 3), g.fill();
  }
  g.restore();
}
export const NOMS_OUTILS: Record<Outil, [nom: string, effet: string]> = {
  loupe: ["Le monocle", "Voir la cartouche"],
  biere: ["La bière", "Éjecter la cartouche"],
  entonnoir: ["L’entonnoir", "Le prochain tir compte double"],
  menottes: ["Les menottes", "L’autre passe son tour"],
  camembert: ["Le camembert", "Une vie de plus"],
  telephone: ["Le coup de fil", "Une cartouche de plus loin"],
  main: ["La main baladeuse", "Voler un objet"],
  spatule: ["La spatule", "Tarte devient prout, et l’inverse"],
};
/** Beer is not for every evening. */
export const nomOutil = (k: Outil, mode: string) => (k === "biere" && mode === "nuage" ? "Le briquet" : k === "biere" && mode === "eau" ? "La limonade" : NOMS_OUTILS[k][0]);
/** Marcel, no bigger than a button. */
export function marcelRond(g: G, x: number, y: number, r: number, t: number, joie = 0.4) {
  g.save();
  g.translate(x, y);
  g.scale(r / 100, r / 100);
  g.fillStyle = "#1fb5a8", disc(g, 0, 0, 100), g.fill(), g.clip();
  g.rotate(0.04 * sin(t * 2));
  g.strokeStyle = "#ff85a6", (g.lineWidth = 46), (g.lineCap = "round");
  g.beginPath(), g.moveTo(-34, 130), g.quadraticCurveTo(-70, 40, -16, -6), g.stroke();
  g.fillStyle = "#ff85a6", disc(g, -6, -16, 52, 46), g.fill();
  g.fillStyle = "#fff0d8", g.beginPath(), g.moveTo(30, -40), g.quadraticCurveTo(82, -34, 80, 16), g.quadraticCurveTo(52, 26, 28, 12), g.fill();
  g.fillStyle = INK, g.beginPath(), g.moveTo(81, 2), g.quadraticCurveTo(84, 48, 62, 50), g.quadraticCurveTo(58, 24, 54, 16), g.fill();
  g.fillStyle = "#fff", disc(g, 6, -26, 17, 19), g.fill();
  g.fillStyle = INK, disc(g, 11, -24, 8), g.fill();
  g.strokeStyle = INK, (g.lineWidth = 6), g.beginPath(), g.moveTo(-8, -52 - joie * 6), g.lineTo(20, -50 + joie * 4), g.stroke();
  g.restore();
}
/** The wind it makes, from the muzzle on. */
export function pouet(g: G, x: number, y: number, a: number, u: number, t: number) {
  if (u < 0 || u > 2) return;
  for (let n = 0; n < 4; n++) {
    const d = lerp(30, 210 + n * 30, clamp(u * 2.6 - n * 0.12));
    nuee(g, x + cos(a) * d, y + sin(a) * d - u * 40, 46 + u * 60 + n * 8, t + n * 2, 0.8 * (1 - clamp((u - 0.5) / 1.5)));
  }
}
