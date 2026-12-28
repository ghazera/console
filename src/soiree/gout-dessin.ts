// A shelf of six syrups, tall glasses with floors, and what Marcel leaves on the rim.
import { BOUTEILLES, ETAGES_G } from "./gout";
import { clamp, cos, lerp, max, min, PI, sin, TAU, type G } from "./pinceau";
import { forme, INK, pave, rond, trait } from "./traits";

/** What is printed on each label, in a circle of radius 12. */
const FRUITS: ((g: G, c: string) => void)[] = [
  (g, c) => { rond(g, c, 0, 2, 10), forme(g, c, -5, -7, -3, -14, 0, -9, 3, -14, 5, -7), rond(g, "#fff", -3, 0, 2), rond(g, "#fff", 3, 4, 2); },
  (g, c) => { rond(g, c, 0, 0, 12, 8.5, -0.4), rond(g, c, 10, -5, 3.5), rond(g, "rgba(255,255,255,.6)", -4, -2, 4, 2, -0.4); },
  (g, c) => { for (const a of [-0.9, 0, 0.9]) rond(g, c, 8 * sin(a), -6 * cos(a) + 3, 4.6, 9, a); trait(g, "#1f6b3f", 2, 0, 12, 0, -8); },
  (g, c) => { (g.strokeStyle = c), (g.lineWidth = 3.6); for (const y of [-6, 1, 8]) { g.beginPath(); for (let x = -12; x <= 12; x += 3) g.lineTo(x, y + 2.6 * sin(x * 0.6)); g.stroke(); } },
  (g, c) => { for (let i = 0; i < 5; i++) rond(g, c, 6.5 * sin((i * TAU) / 5), -6.5 * cos((i * TAU) / 5), 5.4); rond(g, "#ffd23f", 0, 0, 3.4); },
  (g) => { rond(g, "#b98a5a", 0, 0, 8, 12, 0.5), trait(g, "#8a5f36", 1.8, -3, -7, 3, 7), trait(g, "#8a5f36", 1.6, 1, -8, 5, 3); },
];
/** Six silhouettes: half widths from the neck to the foot. */
const GALBES = [[7, 7, 24, 27, 27, 25], [8, 8, 22, 22, 22, 22], [7, 9, 17, 19, 19, 19], [7, 7, 13, 30, 31, 22], [7, 7, 27, 22, 26, 27], [8, 8, 14, 19, 25, 28]];
const HAUTS = [0, 0.26, 0.4, 0.56, 0.86, 1];
/** Standing on its foot at (0, 0), or hanging from a hand. */
export function bouteille(g: G, i: number, h: number, t: number, reste = 0.8, turn = 0) {
  const c = BOUTEILLES[i].c, q = GALBES[i], k = h / 150, X = (n: number) => q[n] * k, Y = (n: number) => -h + HAUTS[n] * h, sombre = i === 5 ? "#8a7a66" : INK;
  const corps = () => { g.beginPath(), g.moveTo(-X(0), Y(0)), g.lineTo(-X(1), Y(1)), g.bezierCurveTo(-X(1), Y(2), -X(2), Y(1) + h * 0.07, -X(2), Y(2)), g.quadraticCurveTo(-X(3) * 1.02, (Y(2) + Y(3)) / 2, -X(3), Y(3)), g.lineTo(-X(4), Y(4)), g.quadraticCurveTo(-X(5), 0, -X(5) * 0.8, 0), g.lineTo(X(5) * 0.8, 0), g.quadraticCurveTo(X(5), 0, X(4), Y(4)), g.lineTo(X(3), Y(3)), g.quadraticCurveTo(X(3) * 1.02, (Y(2) + Y(3)) / 2, X(2), Y(2)), g.bezierCurveTo(X(2), Y(1) + h * 0.07, X(1), Y(2), X(1), Y(1)), g.lineTo(X(0), Y(0)), g.closePath(); };
  (g.lineWidth = 7 * k), (g.strokeStyle = INK), g.lineJoin = "round", corps(), g.stroke(), (g.fillStyle = "rgba(226,240,240,.55)"), g.fill();
  // What is in it stays level, whatever the hand does.
  g.save(), corps(), g.clip(), (g.fillStyle = c), g.translate(0, -h * reste), g.rotate(-turn), g.fillRect(-h * 2, 2.5 * k * sin(t * 3 + i), h * 4, h * 3), g.restore();
  pave(g, "rgba(255,255,255,.4)", -X(3) * 0.78, Y(3), 6 * k, h * 0.3, 3 * k), pave(g, sombre, -X(0) - 2 * k, Y(0) - 9 * k, X(0) * 2 + 4 * k, 13 * k, 3 * k);
  const l = max(17, min(X(3), X(4)) * 0.92 / k) * k;
  pave(g, "#fff8e6", -l, -h * 0.4, l * 2, h * 0.28, 4 * k), g.save(), g.translate(0, -h * 0.26), g.scale(k * 1.06, k * 1.06), g.lineCap = "round", FRUITS[i](g, i === 5 ? "#b98a5a" : c), g.restore();
}
/** Where the inside of the glass is, at some height: 0 at the bottom, 1 at the rim. */
const large = (w: number, u: number) => (w / 2) * lerp(0.76, 1, u);
/** A tall glass on its foot at (x, y). `v`: its floors, from the bottom; `monte`: how full the last one is. */
export function verre(g: G, x: number, y: number, w: number, h: number, v: readonly (number | null)[], t: number, o: { monte?: number; vide?: boolean; penche?: number } = {}) {
  const n = v.length ? ETAGES_G : 0, dedans = h * 0.9, bas = h * 0.06, et = dedans / ETAGES_G, bord = max(2.4, w * 0.045);
  g.save(), g.translate(x, y), o.penche && g.rotate(o.penche), rond(g, "rgba(0,0,0,.3)", 3, 2, w * 0.52, w * 0.12);
  g.beginPath(), g.moveTo(-large(w, 0) - bord, 0), g.lineTo(-large(w, 1) - bord, -h), g.lineTo(large(w, 1) + bord, -h), g.lineTo(large(w, 0) + bord, 0), g.closePath(), (g.fillStyle = "rgba(222,240,246,.24)"), g.fill();
  for (let i = 0; i < n; i++) {
    const b = v[i];
    if (b === null || b === undefined) { o.vide && ((g.strokeStyle = "rgba(255,255,255,.3)"), (g.lineWidth = 2), g.setLineDash([6, 6]), g.beginPath(), g.moveTo(-large(w, (i + 1) / 4), -bas - (i + 1) * et), g.lineTo(large(w, (i + 1) / 4), -bas - (i + 1) * et), g.stroke(), g.setLineDash([])); continue; }
    const der = v.slice(i + 1).every((q) => q === null || q === undefined), k = der ? clamp(o.monte ?? 1) : 1, y0 = -bas - i * et, y1 = y0 - et * k, u0 = i / ETAGES_G, u1 = u0 + k / ETAGES_G, a = der ? w * 0.03 * (k < 1 ? 1.6 : 0.5) : w * 0.012;
    if (k <= 0) continue;
    g.fillStyle = BOUTEILLES[b].c, g.beginPath(), g.moveTo(-large(w, u0), y0 + 1), g.lineTo(-large(w, u1), y1);
    for (let q = 1; q <= 8; q++) g.lineTo(lerp(-large(w, u1), large(w, u1), q / 8), y1 + a * sin(t * 5 + q * 1.3 + i * 2));
    g.lineTo(large(w, u0), y0 + 1), g.fill();
    // Where two of them touch, they pretend not to.
    if (i) (g.fillStyle = "rgba(40,10,30,.16)"), g.fillRect(-large(w, u0), y0 - et * 0.1, large(w, u0) * 2, et * 0.12);
    (g.fillStyle = "rgba(255,255,255,.2)"), g.fillRect(-large(w, u0) * 0.92, y1 + et * 0.1, w * 0.1, et * k * 0.8);
  }
  g.strokeStyle = INK, (g.lineWidth = bord * 1.5), g.lineJoin = "round", g.beginPath(), g.moveTo(-large(w, 1) - bord, -h), g.lineTo(-large(w, 0) - bord, 0), g.lineTo(large(w, 0) + bord, 0), g.lineTo(large(w, 1) + bord, -h), g.stroke();
  (g.strokeStyle = "rgba(255,255,255,.75)"), (g.lineWidth = bord * 0.7), g.beginPath(), g.moveTo(large(w, 1) - w * 0.09, -h * 0.93), g.lineTo(large(w, 0.2) - w * 0.07, -h * 0.25), g.stroke();
  g.restore();
}
/** The right bottle on the right floor. */
export function cerise(g: G, x: number, y: number, r: number) {
  trait(g, "#3c7a35", r * 0.24, x, y - r * 0.6, x + r * 0.5, y - r * 1.7), rond(g, INK, x, y, r * 1.18), rond(g, "#e3213f", x, y, r), rond(g, "#8f0f2a", x + r * 0.3, y + r * 0.36, r * 0.5, r * 0.38), rond(g, "#ff6f86", x - r * 0.2, y - r * 0.2, r * 0.6, r * 0.5), rond(g, "#fff", x - r * 0.38, y - r * 0.42, r * 0.22);
}
/** The right bottle, on another floor. */
export function glacon(g: G, x: number, y: number, r: number, a = 0.2) {
  g.save(), g.translate(x, y), g.rotate(a), pave(g, INK, -r * 1.1, -r * 1.1, r * 2.2, r * 2.2, r * 0.5), pave(g, "#bfeaff", -r * 0.9, -r * 0.9, r * 1.8, r * 1.8, r * 0.36), pave(g, "#eafaff", -r * 0.6, -r * 0.6, r * 1.05, r * 1.05, r * 0.26), trait(g, "#fff", r * 0.2, -r * 0.55, r * 0.6, r * 0.55, r * 0.6), g.restore();
}
/** A tea towel over a secret; `leve`: how far it has been pulled up. */
export function torchon(g: G, x: number, y: number, w: number, h: number, t: number, leve = 0, c = "#ff5d8f") {
  if (leve >= 1) return;
  g.save(), g.translate(x, y - leve * h * 1.7), (g.globalAlpha = 1 - leve ** 3), g.rotate(leve * 0.8);
  const b = w * 0.68, bas = (q: number) => 7 * sin(q * 1.9 + t * 1.4) - 3;
  const drap = () => { g.beginPath(), g.moveTo(-w * 0.42, -h * 1.03), g.quadraticCurveTo(0, -h * 1.1, w * 0.42, -h * 1.03), g.quadraticCurveTo(w * 0.52, -h * 0.5, b, bas(5)); for (let q = 4; q >= 0; q--) g.quadraticCurveTo(lerp(-b, b, (q + 0.5) / 5), bas(q) - 13, lerp(-b, b, q / 5), bas(q)); g.quadraticCurveTo(-w * 0.52, -h * 0.5, -w * 0.42, -h * 1.03); };
  drap(), g.lineJoin = "round", (g.strokeStyle = INK), (g.lineWidth = 6), g.stroke(), (g.fillStyle = "#fff8ea"), g.fill(), g.save(), g.clip(), (g.globalAlpha *= 0.85);
  for (let i = -2; i <= 2; i++) trait(g, c, w * 0.09, i * w * 0.2, -h * 1.1, i * w * 0.31, 20);
  for (let i = 0; i < 3; i++) trait(g, c, w * 0.09, -w, -h * (0.82 - i * 0.34), w, -h * (0.82 - i * 0.34));
  g.restore(), g.restore();
}
/** A stream between a neck and a floor. */
export function filet(g: G, x: number, y0: number, y1: number, c: string, w: number, t: number) {
  g.fillStyle = c, g.beginPath(), g.moveTo(x - w / 2, y0); for (let i = 1; i <= 6; i++) g.lineTo(x - w / 2 + 2 * sin(t * 22 + i), lerp(y0, y1, i / 6)); for (let i = 6; i >= 0; i--) g.lineTo(x + w / 2 + 2 * sin(t * 22 + i + 1), lerp(y0, y1, i / 6)); g.fill();
  for (let i = 0; i < 4; i++) { const u = (t * 3 + i * 0.25) % 1; rond(g, c, x + (i - 1.5) * 8 * u, y1 - 16 * sin(u * PI), 3.4 * (1 - u) + 1); }
}
export function vignetteGout(g: G, u: number) {
  verre(g, -34, 66, 74, 150, [0, 2, 1, 4], u), cerise(g, -58, -92, 15), glacon(g, -20, -98, 14, 0.2 * sin(u * 2)), g.save(), g.translate(66, 66), bouteille(g, 2, 158, u), g.restore(), g.save(), g.translate(-116, 66), bouteille(g, 0, 138, u + 1), g.restore();
}
