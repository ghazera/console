// What Marcel puts on, what goes round his head, and what he sings into.
import { chapeau } from "./accessoires";
import type { Tenue } from "./marcel";
import { abs, box, clamp, cos, disc, floor, lerp, max, PI, sin, smooth, TAU, type G } from "./pinceau";
import type { Mode } from "./textes";

const ENCRE = "#2b1230";
export interface Porte { t: number; tenue: Tenue | null; mis: number; bandeau: boolean; niveau: number; mode: Mode }
/** What he wears on his head, or in front of his eyes. */
export function coiffe(g: G, m: Porte) {
  const { t, tenue } = m, k = clamp((t - m.mis) * 2.4), pop = 1 + (1 - k) * 0.5;
  if (m.bandeau && !tenue) {
    g.save();
    g.translate(0, -58);
    g.rotate(-0.2);
    g.fillStyle = "#1fb5a8";
    box(g, -47, -8, 92, 17, 8);
    g.fill();
    g.translate(-50, 4);
    g.rotate(1.5 + sin(t * 1.6) * 0.12);
    for (const d of [-1, 1]) {
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(d * 24, -30, d * 44, -18);
      g.quadraticCurveTo(d * 34, 0, d * 44, 20);
      g.quadraticCurveTo(d * 24, 28, 0, 0);
      g.fill();
    }
    g.fillStyle = "#127f78";
    disc(g, 0, 0, 10);
    g.fill();
    g.restore();
  }
  if (!tenue) return;
  g.save();
  g.translate(0, (1 - k) * -90);
  if (tenue === "lunettes") {
    // Resting on the beak: two big lenses, one bridge, and an arm that goes behind the head.
    g.translate(0, -30), g.rotate(0.03), g.scale(pop, pop), g.translate(0, 30), (g.lineJoin = "round");
    const verre = (x0: number, x1: number, d: number) => { const w = x1 - x0; g.beginPath(), g.moveTo(x0 + 5, -53 + d), g.lineTo(x1 - 5, -54 + d), g.quadraticCurveTo(x1 + 1, -54 + d, x1, -46 + d), g.bezierCurveTo(x1 - 1, -14 + d, x1 - w * 0.1, d, x0 + w * 0.5, d), g.bezierCurveTo(x0 + w * 0.1, d, x0 + 1, -14 + d, x0, -46 + d), g.quadraticCurveTo(x0 - 1, -53 + d, x0 + 5, -53 + d), g.closePath(); };
    g.strokeStyle = "#1a0f22", (g.lineWidth = 7), g.beginPath(), g.moveTo(-41, -44), g.quadraticCurveTo(-50, -43, -57, -34), g.stroke();
    g.lineWidth = 6.5, g.beginPath(), g.moveTo(-6, -40), g.quadraticCurveTo(1, -48, 8, -40), g.stroke();
    [[-43, -2], [3, 45]].forEach(([a, b], i) => {
      const q = g.createLinearGradient(0, -54, 0, 0); q.addColorStop(0, "#241238"), q.addColorStop(0.5, "#7a2a72"), q.addColorStop(0.82, "#ff6f61"), q.addColorStop(1, "#ffc25e");
      g.fillStyle = q, verre(a, b, 0), g.fill();
      g.save(), verre(a, b, 0), g.clip(), (g.fillStyle = "rgba(255,255,255,.3)");
      const z = a + 6 + i * 2; g.beginPath(), g.moveTo(z + 9, -58), g.lineTo(z + 19, -58), g.lineTo(z + 3, 2), g.lineTo(z - 7, 2), g.fill(), g.beginPath(), g.moveTo(z + 23, -58), g.lineTo(z + 27, -58), g.lineTo(z + 11, 2), g.lineTo(z + 7, 2), g.fill();
      // Now and then, light runs across.
      const l = ((t * 0.28 + i * 0.06) % 1) * 5; if (l < 1) (g.fillStyle = "rgba(255,255,255,.45)"), g.beginPath(), g.moveTo(a - 20 + l * 70, -58), g.lineTo(a - 8 + l * 70, -58), g.lineTo(a - 24 + l * 70, 2), g.lineTo(a - 36 + l * 70, 2), g.fill();
      g.restore(), (g.strokeStyle = "#1a0f22"), (g.lineWidth = 6), verre(a, b, 0), g.stroke();
      g.strokeStyle = "rgba(255,255,255,.28)", (g.lineWidth = 1.8), g.beginPath(), g.moveTo(a + 6, -55), g.lineTo(b - 7, -56), g.stroke(), (g.fillStyle = "#f2c14e"), disc(g, i ? b - 1 : a + 1, -47, 2.6), g.fill();
    });
  }
  if (tenue === "bleu") {
    for (let i = 0; i < 11; i++) {
      const a = PI + 0.2 + (i / 10) * (PI - 0.4), x = 4 + cos(a) * 52, y = -22 + sin(a) * 38;
      g.fillStyle = i % 2 ? "#4f9a3c" : "#7bc25a";
      disc(g, x, y, 17, 8, a + (i % 2 ? 0.6 : -0.6));
      g.fill();
    }
    g.fillStyle = "#ffcf3f";
    for (let i = 0; i < 4; i++) disc(g, -30 + i * 24, -58 + abs(i - 1.5) * 7, 7), g.fill();
    g.fillStyle = "#8d3bd1";
    for (let i = 0; i < 6; i++) disc(g, -48 + (i % 3) * 9, -30 + floor(i / 3) * 10, 6), g.fill();
  }
  if (tenue === "gilet") {
    // The helmet of a man who has every right to be there.
    g.save();
    g.translate(-6, -52 - (1 - k) * 160);
    g.rotate(-0.12);
    g.scale(pop, pop);
    g.fillStyle = "#ff9f1c";
    g.beginPath();
    g.arc(0, 0, 52, PI, TAU);
    g.fill();
    box(g, -56, -7, 128, 15, 7);
    g.fill();
    g.fillStyle = "#ffd08a";
    box(g, -10, -56, 20, 52, 9);
    g.fill();
    g.restore();
  }
  if (tenue === "cowboy") g.save(), g.translate(-6, -48 - (1 - k) * 160), g.rotate(-0.14), g.scale(pop, pop), chapeau(g, 0, 0, 78, "#c98a4a"), g.restore();
  if (tenue === "limier") {
    // Two peaks, two flaps tied on top, and checks: he has solved nothing yet, but he is dressed for it.
    g.save(), g.translate(-4, -42 - (1 - k) * 160), g.rotate(-0.1), g.scale(pop, pop);
    g.fillStyle = "#6d4f33", g.beginPath(), g.moveTo(-46, -2), g.quadraticCurveTo(-92, 2, -100, 22), g.quadraticCurveTo(-60, 14, -30, 8), g.fill(), g.beginPath(), g.moveTo(44, -4), g.quadraticCurveTo(92, -6, 106, 18), g.quadraticCurveTo(66, 14, 26, 8), g.fill();
    g.save(), g.beginPath(), g.moveTo(-54, 6), g.bezierCurveTo(-60, -66, 60, -68, 54, 6), g.quadraticCurveTo(0, 16, -54, 6), g.closePath(), (g.fillStyle = "#b08a5b"), g.fill(), g.clip();
    g.strokeStyle = "rgba(92,60,34,.55)", (g.lineWidth = 7); for (let i = -3; i < 4; i++) g.beginPath(), g.moveTo(i * 22, -70), g.lineTo(i * 26, 20), g.stroke(), g.beginPath(), g.moveTo(-70, i * 20 - 24), g.quadraticCurveTo(0, i * 20 - 12, 70, i * 20 - 24), g.stroke();
    g.restore(), (g.fillStyle = "#6d4f33"), g.beginPath(), g.moveTo(-2, -48), g.quadraticCurveTo(-38, -66, -34, -36), g.quadraticCurveTo(-16, -38, -2, -48), g.quadraticCurveTo(34, -66, 32, -36), g.quadraticCurveTo(14, -38, -2, -48), g.fill(), (g.fillStyle = "#d9b47e"), disc(g, -2, -48, 6), g.fill();
    g.restore();
  }
  if (tenue === "arbitre") {
    // A visor, and the authority that comes with it.
    g.save();
    g.translate(-4, -46 - (1 - k) * 160);
    g.rotate(-0.12);
    g.scale(pop, pop);
    g.fillStyle = "#1d1420";
    g.beginPath();
    g.arc(0, 0, 50, PI, TAU);
    g.fill();
    g.fillStyle = "#fff";
    for (const q of [-30, -8, 14]) g.beginPath(), g.moveTo(q, -Math.sqrt(2500 - q * q)), g.lineTo(q + 11, -Math.sqrt(max(0, 2500 - (q + 11) ** 2))), g.lineTo(q + 11, 0), g.lineTo(q, 0), g.fill();
    g.fillStyle = "#ff3355";
    box(g, -54, -8, 126, 15, 7);
    g.fill();
    g.restore();
  }
  if (tenue === "casse") {
    g.fillStyle = "#ffcf3f";
    g.beginPath();
    g.moveTo(-40, -44);
    for (let i = 0; i < 5; i++) g.lineTo(-40 + i * 21, -92 + abs(i - 2) * 8), i < 4 && g.lineTo(-29 + i * 21, -62);
    g.lineTo(44, -44);
    g.quadraticCurveTo(2, -58, -40, -44);
    g.fill();
    for (let i = 0; i < 5; i++) {
      g.fillStyle = ["#ff3b5c", "#5cd6ff", "#2ec4a6", "#5cd6ff", "#ff3b5c"][i];
      disc(g, -40 + i * 21, -92 + abs(i - 2) * 8, 6 + max(0, sin(t * 5 + i * 1.4)) * 2);
      g.fill();
    }
  }
  if (tenue === "pharaon") {
    for (const d of [-1, 1]) for (let i = 0; i < 6; i++) {
      g.fillStyle = i % 2 ? "#2456b8" : "#ffcf3f";
      g.beginPath();
      g.moveTo(d * 40 + 2, -36 + i * 17);
      g.lineTo(d * (58 + i * 3) + 2, -30 + i * 17);
      g.lineTo(d * (61 + i * 3) + 2, -13 + i * 17);
      g.lineTo(d * 42 + 2, -19 + i * 17);
      g.fill();
    }
    for (let i = 0; i < 5; i++) {
      g.fillStyle = i % 2 ? "#2456b8" : "#ffcf3f";
      g.beginPath();
      g.ellipse(4, -34, 58 - i * 9, 44 - i * 8, 0, PI, TAU);
      g.fill();
    }
    g.fillStyle = "#ffcf3f";
    box(g, -52, -44, 112, 13, 6);
    g.fill();
  }
  g.restore();
}
/** What turns around his head, late in the evening. */
export function ronde(g: G, m: Porte, x: number, y: number) {
  const { t, niveau: n, mode } = m;
  if (mode === "nuage" && n > 0.4) {
    // A small weather of his own.
    g.fillStyle = "#e9fff6";
    for (let i = 0; i < 7; i++) {
      const a = t * 0.35 + i * 0.9;
      g.globalAlpha = 0.16 * smooth((n - 0.4) * 2.4);
      disc(g, x + cos(a) * 84, y - 66 + sin(a * 1.7) * 14, 40 + 8 * sin(t + i), 21);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  if (mode !== "verre" || n < 0.55) return;
  const u = smooth((n - 0.55) * 5);
  for (let i = 0; i < 4; i++) {
    const a = t * 2.1 + (i / 4) * TAU, z = sin(a);
    g.save();
    g.globalAlpha = u * (0.65 + 0.35 * z);
    g.translate(x + cos(a) * 92, y - 92 + z * 20);
    g.scale((0.8 + z * 0.24) * u, (0.8 + z * 0.24) * u);
    g.rotate(a);
    // Shrimps, of course.
    g.strokeStyle = "#ff8a5c";
    g.lineWidth = 11;
    g.beginPath();
    g.arc(0, 0, 13, 0.4, 4.3);
    g.stroke();
    g.strokeStyle = "#ffd0b5";
    g.lineWidth = 2;
    for (let k = 0; k < 3; k++) g.beginPath(), g.moveTo(cos(1 + k) * 7, sin(1 + k) * 7), g.lineTo(cos(1 + k) * 19, sin(1 + k) * 19), g.stroke();
    g.fillStyle = ENCRE;
    disc(g, cos(0.5) * 13, sin(0.5) * 13 - 2, 2.4);
    g.fill();
    g.restore();
  }
  g.globalAlpha = 1;
}
/** To save on heating. It keeps growing. */
export function pull(g: G, left: [number, number][], right: [number, number][], u: number) {
  const to = max(2, floor(u * 26));
  g.fillStyle = "#2f3f63";
  g.beginPath();
  for (let i = 0; i <= to; i++) g.lineTo(lerp(right[i][0], left[i][0], 1.16), lerp(right[i][1], left[i][1], 1.16));
  for (let i = to; i >= 0; i--) g.lineTo(lerp(left[i][0], right[i][0], 1.16), lerp(left[i][1], right[i][1], 1.16));
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.16)";
  g.lineWidth = 3;
  for (let k = 1; k < 6; k++) {
    g.beginPath();
    for (let i = 0; i <= to; i++) g.lineTo(lerp(left[i][0], right[i][0], k / 6), lerp(left[i][1], right[i][1], k / 6));
    g.stroke();
  }
  g.strokeStyle = "#415583";
  g.lineWidth = 24;
  g.beginPath();
  g.moveTo(lerp(left[to][0], right[to][0], -0.14), lerp(left[to][1], right[to][1], -0.14));
  g.lineTo(lerp(right[to][0], left[to][0], -0.14), lerp(right[to][1], left[to][1], -0.14));
  g.stroke();
}
export function micro(g: G, x: number, y: number, a: number) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = "#33203f";
  box(g, -8, -18, 16, 74, 7);
  g.fill();
  g.fillStyle = "#ffd23f";
  box(g, -11, -24, 22, 10, 4);
  g.fill();
  g.fillStyle = "#e9e2ee";
  disc(g, 0, -42, 21);
  g.fill();
  g.strokeStyle = "rgba(43,18,48,.28)";
  g.lineWidth = 2.5;
  for (let i = -1; i < 2; i++) {
    g.beginPath();
    g.moveTo(-19, -42 + i * 10);
    g.lineTo(19, -42 + i * 10);
    g.stroke();
  }
  g.restore();
}
