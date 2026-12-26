// The three moods of the evening: their names, their pictures.
import { box, cos, disc, min, PI, sin, type G } from "./pinceau";
import type { Mode } from "./textes";

export const NOMS: Record<Mode, [nom: string, dit: string]> = { verre: ["Alcool", "Marcel boit, vous trinquez"], nuage: ["Joint", "Marcel plane, rien ne presse"], eau: ["À l’eau", "Zéro degré, mêmes bêtises"] };
export function dessineMode(g: G, m: Mode, x: number, y: number, r: number, t: number) {
  g.save();
  g.translate(x, y);
  g.scale(r / 100, r / 100);
  g.rotate(0.05 * sin(t * 2.4));
  if (m === "verre") {
    g.fillStyle = "rgba(255,255,255,.65)";
    g.beginPath();
    for (const [a, b] of [[-78, -78], [78, -78], [7, 12], [7, 74], [44, 88], [-44, 88], [-7, 74], [-7, 12]]) g.lineTo(a, b);
    g.fill();
    g.fillStyle = "#ff5d8f";
    g.beginPath();
    for (const [a, b] of [[-60, -58], [60, -58], [3, 6], [-3, 6]]) g.lineTo(a, b);
    g.fill();
    g.fillStyle = "#c42d5c";
    disc(g, 30, -84, 17);
    g.fill();
    g.strokeStyle = "#2ec4a6";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(34, -100);
    g.lineTo(-20, -20);
    g.stroke();
  } else if (m === "nuage") {
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.28 + i / 4) % 1;
      g.globalAlpha = 0.45 * (1 - u) * min(1, u * 5);
      g.fillStyle = "#eafff2";
      disc(g, 62 + 18 * sin(u * 6 + i), -34 - u * 90, 13 + u * 26);
      g.fill();
    }
    g.globalAlpha = 1;
    g.rotate(-0.5);
    g.fillStyle = "#fff6e2";
    g.beginPath();
    for (const [a, b] of [[-88, -7], [66, -17], [66, 17], [-88, 7]]) g.lineTo(a, b);
    g.fill();
    g.fillStyle = "#d9a86a";
    g.beginPath();
    for (const [a, b] of [[-88, -7], [-48, -10], [-48, 10], [-88, 7]]) g.lineTo(a, b);
    g.fill();
    g.fillStyle = "#6b5a52";
    box(g, 62, -17, 20, 34, 8);
    g.fill();
    g.fillStyle = `rgba(255,120,40,${0.6 + 0.4 * sin(t * 5)})`;
    disc(g, 82, 0, 8, 14);
    g.fill();
  } else {
    g.fillStyle = "rgba(255,255,255,.35)";
    g.beginPath();
    for (const [a, b] of [[-52, -84], [52, -84], [42, 86], [-42, 86]]) g.lineTo(a, b);
    g.fill();
    g.fillStyle = "#5cd6ff";
    g.beginPath();
    g.moveTo(-44, -38);
    g.quadraticCurveTo(-20, -48 - 6 * cos(t * 3), 0, -38);
    g.quadraticCurveTo(20, -28 + 6 * cos(t * 3), 44, -38);
    g.lineTo(37, 78);
    g.lineTo(-37, 78);
    g.fill();
    g.fillStyle = "#ffd23f";
    g.beginPath();
    g.arc(50, -78, 26, 0, PI * 2);
    g.fill();
  }
  g.restore();
}
