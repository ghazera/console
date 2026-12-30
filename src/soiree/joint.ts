// The real thing: a cardboard tip, thin paper that lets the green through, a seam, and an end that burns.
import { abs, clamp, cos, disc, lerp, max, PI, sin, TAU, type G } from "./pinceau";

export interface Roule { t: number; u?: number; feu?: boolean; chaud?: number; tortillon?: number; haut?: 1 | -1; filtre?: number; carton?: number }
const hasard = (i: number) => { const x = sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
/** Lying along x: the tip at 0, the burning end at `L`. `r0`, `r1`: half as thick as each end. `carton`: how thick the tip is, if the paper is not tight around it yet. `haut`: -1 when it is held upside down, so that light still falls from above. */
export function roule(g: G, L: number, r0: number, r1: number, o: Roule) {
  const F = L * (o.filtre ?? 0.19), feu = o.feu ?? true, chaud = clamp(o.chaud ?? 0), a = feu ? lerp(F * 1.35, L, clamp(o.u ?? 1)) : L, R = (x: number) => lerp(r0, r1, clamp(x / L)), ra = R(a), t = o.t, rc = o.carton ?? r0, rf = o.carton ?? R(F);
  g.save(), (g.lineCap = g.lineJoin = "round");
  if (o.haut === -1) g.scale(1, -1);
  const lisse = (r: number, l: [number, string][]) => { const q = g.createLinearGradient(0, -r, 0, r); l.forEach(([k, c]) => q.addColorStop(k, c)); return q; };
  // The tip: a strip of card, rolled; one sees the roll at the end.
  g.fillStyle = lisse(rc, [[0, "#e2b97e"], [0.35, "#d3a263"], [1, "#8f5f2e"]]), g.beginPath(), g.moveTo(0, -rc), g.lineTo(F + rc * 0.4, -rf), g.lineTo(F + rc * 0.4, rf), g.lineTo(0, rc), g.ellipse(0, 0, rc * 0.42, rc, 0, PI / 2, PI * 1.5), g.fill();
  g.fillStyle = "#f3dcb4", disc(g, 0, 0, rc * 0.42, rc), g.fill();
  g.strokeStyle = "#8a5b2c", (g.lineWidth = max(0.8, rc * 0.13)), g.beginPath(), g.moveTo(-rc * 0.06, -rc * 0.84), g.lineTo(rc * 0.16, -rc * 0.3), g.lineTo(-rc * 0.2, 0), g.lineTo(rc * 0.16, rc * 0.3), g.lineTo(-rc * 0.06, rc * 0.84), g.stroke();
  // The paper: never quite straight.
  const w = r0 * 0.09, bord = (s: 1 | -1, k: number) => { const x = lerp(F, a, k); return [x, s * (R(x) + w * sin(k * 9 + s))] as const; }, N = 6;
  const papier = () => { g.beginPath(); for (let i = 0; i <= N; i++) { const [x, y] = bord(-1, i / N); i ? g.lineTo(x, y) : g.moveTo(x, y); } for (let i = N; i >= 0; i--) { const [x, y] = bord(1, i / N); g.lineTo(x, y); } g.closePath(); };
  g.fillStyle = lisse(r1, [[0, "#efe8d6"], [0.28, "#fffdf6"], [0.62, "#f3ead4"], [1, "#bcab88"]]), papier(), g.fill(), g.save(), papier(), g.clip();
  for (let i = 0; i < 15; i++) { const x = lerp(F * 1.12, L, hasard(i)), y = (hasard(i + 40) - 0.5) * 1.5 * R(x); if (x < a) (g.fillStyle = i % 4 ? "rgba(104,138,62,.23)" : "rgba(120,86,40,.2)"), disc(g, x, y, R(x) * (0.24 + 0.3 * hasard(i + 80)), R(x) * 0.2, hasard(i + 9) * 3), g.fill(); }
  // The seam, and the creases near the tip.
  g.strokeStyle = "rgba(128,100,58,.5)", (g.lineWidth = max(0.8, r0 * 0.13)), g.beginPath(), g.moveTo(F, -r0 * 0.3), g.quadraticCurveTo(L * 0.6, r1 * 0.02, L, r1 * 0.42), g.stroke();
  g.strokeStyle = "rgba(255,255,255,.75)", g.beginPath(), g.moveTo(F, -r0 * 0.3 + r0 * 0.2), g.quadraticCurveTo(L * 0.6, r1 * 0.02 + r0 * 0.2, L, r1 * 0.42 + r0 * 0.2), g.stroke();
  g.strokeStyle = "rgba(120,96,60,.26)", (g.lineWidth = max(0.7, r0 * 0.07)), g.beginPath();
  for (let i = 0; i < 4; i++) { const x = F + r0 * (0.5 + i * 0.9); g.moveTo(x, -r0 * (0.9 - i * 0.12)), g.quadraticCurveTo(x + r0 * 0.5, -r0 * 0.4, x + r0 * 0.1, -r0 * (0.1 - i * 0.05)); }
  g.stroke(), (g.fillStyle = "rgba(110,80,40,.28)"), g.fillRect(F - 1, -r1, max(1.2, r0 * 0.2), r1 * 2);
  if (feu) { const q = g.createLinearGradient(a - ra * 1.5, 0, a, 0); q.addColorStop(0, "rgba(120,72,30,0)"), q.addColorStop(0.55, "rgba(110,62,26,.55)"), q.addColorStop(0.85, "#2a1a16"), q.addColorStop(1, "#170f10"), (g.fillStyle = q), g.fillRect(a - ra * 1.5, -ra * 1.3, ra * 1.6, ra * 2.6); }
  g.restore();
  if (feu) {
    // It glows under the ash, and more when somebody pulls.
    const v = 0.55 + 0.45 * chaud + 0.08 * sin(t * 7), h = ra * (1.25 - 0.45 * chaud), q = g.createRadialGradient(a, 0, 0, a, 0, ra * (2.4 + 2.2 * chaud));
    q.addColorStop(0, `rgba(255,140,40,${0.5 * v})`), q.addColorStop(1, "rgba(255,90,20,0)"), (g.fillStyle = q), disc(g, a, 0, ra * (2.4 + 2.2 * chaud)), g.fill();
    const cendre = (k: number, l: number) => { g.beginPath(), g.moveTo(a - ra * 0.1, -ra * k); for (let i = 0; i <= 6; i++) { const b = -PI / 2 + (i / 6) * PI, z = 1 + 0.13 * sin(i * 5.3 + 1); g.lineTo(a + l * cos(b) * z, ra * k * sin(b) * z); } g.closePath(), g.fill(); };
    g.fillStyle = chaud > 0.3 ? "#ffb52e" : "#ff6a1f", cendre(1.02, h * 0.62);
    g.save(), g.translate(ra * (0.22 + 0.2 * chaud), 0), (g.fillStyle = lisse(ra, [[0, "#d6d0cc"], [0.5, "#a59d9b"], [1, "#665f62"]])), cendre(0.9, h), g.restore();
    g.fillStyle = "rgba(70,62,66,.55)"; for (let i = 0; i < 5; i++) disc(g, a + ra * (0.35 + 0.6 * hasard(i + 20)), ra * (hasard(i + 30) - 0.5) * 1.2, ra * 0.13), g.fill();
    g.strokeStyle = `rgba(255,${120 + 90 * chaud},40,${0.6 + 0.4 * chaud})`, (g.lineWidth = max(1, ra * 0.15)), g.beginPath(); for (let i = 0; i < 3; i++) { const y = ra * (i - 1) * 0.5; g.moveTo(a + ra * 0.2, y), g.lineTo(a + ra * (0.5 + 0.35 * hasard(i + 50)), y + ra * 0.18 * (i % 2 ? 1 : -1)); } g.stroke();
  } else tortillon(g, L, r1, o.tortillon ?? 1);
  g.restore();
}
/** The end nobody has lit yet: open and full of green, then twisted shut. */
export function tortillon(g: G, x: number, r: number, k: number) {
  if (k < 0.98) (g.fillStyle = "#e9dfc6"), disc(g, x, 0, r * 0.4, r), g.fill(), (g.fillStyle = "#5d8a3c"), disc(g, x + r * 0.03, 0, r * 0.3, r * 0.84), g.fill(), (g.fillStyle = "#89b95a"), disc(g, x + r * 0.04, -r * 0.24, r * 0.14, r * 0.3), g.fill();
  if (k < 0.02) return;
  const l = r * 2.1 * k, q = g.createLinearGradient(0, -r, 0, r); q.addColorStop(0, "#efe8d6"), q.addColorStop(0.35, "#fffdf6"), q.addColorStop(1, "#bcab88");
  g.fillStyle = q, g.beginPath(), g.moveTo(x - 1, -r), g.bezierCurveTo(x + l * 0.4, -r * 0.95, x + l * 0.45, -r * lerp(0.9, 0.24, k), x + l, -r * lerp(0.9, 0.2, k)), g.lineTo(x + l * 1.35, -r * 0.42), g.lineTo(x + l * 1.45, r * 0.05), g.lineTo(x + l * 1.3, r * 0.4), g.lineTo(x + l, r * lerp(0.9, 0.2, k)), g.bezierCurveTo(x + l * 0.45, r * lerp(0.9, 0.24, k), x + l * 0.4, r * 0.95, x - 1, r), g.closePath(), g.fill();
  g.strokeStyle = "rgba(120,96,60,.55)", (g.lineWidth = max(0.8, r * 0.07)), g.beginPath(); for (let i = 0; i < 5; i++) { const z = x + l * (0.18 + i * 0.19), h = r * lerp(0.9, 0.7 - i * 0.12, k); g.moveTo(z, -h), g.quadraticCurveTo(z + l * 0.2, 0, z + l * 0.08, h); } g.stroke();
}
/** Two threads that go up, and curl. */
export function volutes(g: G, x: number, y: number, l: number, t: number, force = 1) {
  const N = 12, q = g.createLinearGradient(0, y, 0, y - l * 0.8); q.addColorStop(0, `rgba(238,241,247,${0.5 * force})`), q.addColorStop(0.35, `rgba(238,241,247,${0.3 * force})`), q.addColorStop(1, "rgba(238,241,247,0)");
  g.fillStyle = q;
  for (let s = 0; s < 2; s++) {
    const p = (k: number, d: number): [number, number] => [x + sin(k * (5 + s) - t * 1.7 + s * 2.4) * l * 0.13 * k * (1 + k) + l * 0.07 * k * (s ? 1 : -1) + d * l * (0.008 + 0.035 * k) * (1 + 0.5 * sin(k * 9 + t + s)), y - k * l * (1 - 0.18 * s)];
    g.beginPath(); for (let i = 0; i <= N; i++) g.lineTo(...p(i / N, -1)); for (let i = N; i >= 0; i--) g.lineTo(...p(i / N, 1)); g.fill();
  }
}
/** Ground, with little orange hairs. */
export function herbe(g: G, x: number, y: number, r: number, i: number) {
  g.fillStyle = ["#4c7a31", "#6b9c43", "#86b655"][i % 3], g.beginPath();
  for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU + i, z = r * (0.65 + 0.5 * abs(sin(i * 3.1 + k * 2.3))); g.lineTo(x + cos(a) * z, y + sin(a) * z * 0.8); }
  g.closePath(), g.fill();
  if (i % 3 === 0) (g.strokeStyle = "#c9803a"), (g.lineWidth = max(1, r * 0.16)), g.beginPath(), g.moveTo(x - r * 0.5, y), g.quadraticCurveTo(x, y - r * 0.6, x + r * 0.5, y - r * 0.1), g.stroke();
}
