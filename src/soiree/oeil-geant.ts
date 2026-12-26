// One eye, very large, on both screens.
import { clamp, cos, disc, lerp, max, sin, type G } from "./pinceau";

/** An eye as big as a wheel. `ferme`: 0 open, 1 shut; `rouge`: how much it burns. */
export function oeilGeant(g: G, x: number, y: number, r: number, { ferme = 0, rouge = 0, vers = { x: 0, y: 0 }, color = "#ff7d9f", t = 0 }) {
  g.save();
  g.translate(x, y);
  g.scale(r / 100, r / 100);
  g.fillStyle = "rgba(0,0,0,.35)";
  disc(g, 5, 10, 104, 98);
  g.fill();
  const n = Math.round(255 - rouge * 45), m = Math.round(250 - rouge * 125);
  g.fillStyle = `rgb(${n},${m},${m})`;
  disc(g, 0, 0, 100, 94);
  g.fill();
  g.save();
  g.clip();
  g.strokeStyle = "#d61f3c";
  g.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = i * 0.52 + 0.2;
    g.globalAlpha = clamp(rouge * 1.4 - (i % 3) * 0.16);
    g.lineWidth = 4 - (i % 3);
    g.beginPath();
    g.moveTo(cos(a) * 100, sin(a) * 94);
    g.quadraticCurveTo(cos(a + 0.12) * 78, sin(a + 0.12) * 74, cos(a - 0.05) * (48 + (i % 4) * 5), sin(a - 0.05) * (46 + (i % 4) * 5));
    g.stroke();
  }
  g.globalAlpha = 1;
  const d = max(1, Math.hypot(vers.x, vers.y)), px = (vers.x / d) * 34 * Math.min(1, d / 200) + sin(t * 23) * rouge * 2.5, py = (vers.y / d) * 30 * Math.min(1, d / 200);
  g.fillStyle = color;
  disc(g, px, py, 46);
  g.fill();
  g.fillStyle = "#1d0a22";
  disc(g, px, py, 27 - rouge * 6);
  g.fill();
  g.fillStyle = "#fff";
  disc(g, px - 13, py - 15, 10);
  g.fill();
  // The lid comes down like a shop's.
  g.fillStyle = color;
  g.fillRect(-120, -130, 240, 36 + ferme * 194);
  g.fillStyle = "rgba(0,0,0,.22)";
  g.fillRect(-120, -130, 240, 36 + ferme * 194);
  g.restore();
  g.strokeStyle = "#2b1230";
  g.lineWidth = 9;
  const ly = lerp(-60, 60, ferme);
  g.beginPath();
  g.moveTo(-96, ly * 0.4);
  g.quadraticCurveTo(0, ly * 1.9, 96, ly * 0.4);
  g.stroke();
  for (let i = -2; i < 3; i++) g.beginPath(), g.moveTo(i * 34, ly * (1.15 - i * i * 0.13)), g.lineTo(i * 44, ly * (1.15 - i * i * 0.13) + (ferme > 0.5 ? 26 : -24)), g.stroke();
  g.restore();
}
