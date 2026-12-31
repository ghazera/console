// What becomes of a flamingo who smokes: a shoot, leaves, then a pot. And what comes out of one who drinks.
import { back, box, clamp, cos, disc, hypot, lerp, max, min, PI, random, sin, smooth, TAU, write, type G } from "./pinceau";

const VERTS = ["#2f9e5b", "#46b86c", "#237a48", "#6ccf7d"];
/** One leaf, from its stem, with its veins. `o`: how open. */
export function feuille(g: G, x: number, y: number, l: number, a: number, k: number, o = 1) {
  if (l < 2) return;
  g.save(), g.translate(x, y), g.rotate(a);
  const w = l * 0.32 * o;
  g.fillStyle = VERTS[k % 4], g.beginPath(), g.moveTo(0, 0), g.bezierCurveTo(l * 0.2, -w * 1.3, l * 0.7, -w * 1.1, l, 0), g.bezierCurveTo(l * 0.7, w * 1.1, l * 0.2, w * 1.3, 0, 0), g.fill();
  g.fillStyle = "rgba(255,255,255,.14)", g.beginPath(), g.moveTo(0, 0), g.bezierCurveTo(l * 0.2, -w * 1.3, l * 0.7, -w * 1.1, l, 0), g.lineTo(0, 0), g.fill();
  g.strokeStyle = "rgba(10,60,34,.5)", (g.lineWidth = max(1.4, l * 0.03)), (g.lineCap = "round"), g.beginPath(), g.moveTo(0, 0), g.lineTo(l * 0.92, 0);
  for (let i = 1; i < 5; i++) { const q = (l * i) / 5.6; g.moveTo(q, 0), g.lineTo(q + l * 0.13, -w * 0.62 * sin((i / 5) * PI)), g.moveTo(q, 0), g.lineTo(q + l * 0.13, w * 0.62 * sin((i / 5) * PI)); }
  g.stroke(), g.restore();
}
/** On the head: first one shoot, then a whole bush. `soif`: how much it hangs; `fleur`: what comes when somebody waters it. */
export function pousse(g: G, x: number, y: number, p: number, t: number, soif = 0, fleur = 0) {
  if (p < 0.03) return;
  const h = 70 * smooth(p * 2.6), n = 2 + Math.floor(clamp((p - 0.2) * 1.4) * 7);
  g.strokeStyle = "#2f9e5b", (g.lineWidth = 8), (g.lineCap = "round"), g.beginPath(), g.moveTo(x, y), g.quadraticCurveTo(x - 8, y - h * 0.6, x + 6 * sin(t * 1.3), y - h), g.stroke();
  for (let i = n; i--; ) {
    const nee = back(p * 9 - i * 0.9), s = i % 2 ? 1 : -1, q = 1 - Math.floor(i / 2) * 0.2;
    feuille(g, x + 5 * sin(t * 1.3) * q, y - h * max(0.2, q), (44 + 56 * p) * nee * (0.8 + 0.2 * q), -PI / 2 + s * (0.55 + i * 0.17) * (1 + 0.32 * soif) + (0.07 - 0.03 * soif) * sin(t * 1.7 + i), i, 1 - 0.3 * soif);
  }
  if (fleur > 0.02) eclot(g, x + 6 * sin(t * 1.3), y - h - 34 * fleur, fleur, t);
}
/** Pink, all the same. */
function eclot(g: G, x: number, y: number, k: number, t: number) {
  g.strokeStyle = "#2f9e5b", (g.lineWidth = 7), g.beginPath(), g.moveTo(x, y + 40 * k), g.lineTo(x, y), g.stroke();
  g.save(), g.translate(x, y), g.rotate(0.12 * sin(t * 1.5) + (1 - k) * 1.6), g.scale(k, k);
  for (const [c, n, l, w, d] of [["#e23d70", 7, 46, 17, 0], ["#ff7d9f", 7, 37, 14, 0.45]] as const) for (let i = 0; i < n; i++) { const a = d + (i / n) * TAU; g.fillStyle = c, disc(g, cos(a) * l * 0.62, sin(a) * l * 0.62, l * 0.5, w, a), g.fill(); }
  g.fillStyle = "#ffd23f", disc(g, 0, 0, 14), g.fill(), (g.fillStyle = "#e89a1c");
  for (let i = 0; i < 6; i++) disc(g, 7 * cos(i * 1.05), 7 * sin(i * 1.05), 2.2), g.fill();
  g.restore();
}
/** Along the neck. `pts`: both edges of it; `nee`: how much each leaf is there. */
export function tige(g: G, gauche: [number, number][], droite: [number, number][], p: number, t: number, nee: (i: number) => number, soif = 0) {
  for (let i = 0; i < 9; i++) {
    const n = max(back((p - 0.24) * 3.4 - i * 0.16), nee(i));
    if (n <= 0) continue;
    const k = 5 + i * 2, l = i % 2 === 0, [x, y] = (l ? gauche : droite)[min(k, gauche.length - 1)];
    feuille(g, x, y, (54 + 40 * max(p, nee(i))) * n, (l ? PI + 0.5 - 0.95 * soif : -0.5 + 0.95 * soif) + 0.09 * sin(t * 1.4 + i * 1.3), i + 1, 1 - 0.25 * soif);
  }
}
/** The mouth of the pot, seen a little from above: its height, half its width, half its depth. */
const COL = 236, RX = 154, RY = 33;
const bord = (g: G, rx: number, ry: number, y: number, a: number, b: number, sens = false) => g.ellipse(0, y, rx, ry, 0, a, b, sens);
/** What is behind him: the far lip, the dark inside, the earth. He is drawn after it. */
export function potFond(g: G) {
  g.save(), g.translate(0, 14 - COL);
  g.fillStyle = "#b9552b", disc(g, 0, 0, RX, RY), g.fill(), (g.fillStyle = "#e58a58"), g.beginPath(), bord(g, RX, RY, 0, PI, TAU), bord(g, RX - 6, RY - 3, 0, TAU, PI, true), g.fill();
  g.fillStyle = "#5e2712", disc(g, 0, 1, RX - 13, RY - 7), g.fill(), (g.fillStyle = "#33200f"), g.beginPath(), bord(g, RX - 17, RY - 10, 6, 0, TAU), g.fill();
  g.fillStyle = "#4b301c"; for (let i = 0; i < 8; i++) disc(g, -104 + i * 30, 2 - 9 * sin((i / 7) * PI) + 2 * sin(i * 2.3), 9, 4), g.fill();
  g.restore();
}
/** What is in front of him: the earth heaped against his belly, the near lip, the side. `tas`: how high the heap; `ecrit`: how much of the label is stuck on; `eau`: how wet it is. */
export function pot(g: G, t: number, sec: number, tas: number, ecrit: number, eau: number) {
  const h = COL;
  g.save(), g.translate(0, 14);
  g.fillStyle = "rgba(0,0,0,.3)", disc(g, 6, 0, 150, 20), g.fill();
  // Earth, up to the near lip, and heaped where he went in.
  const m = 34 * tas;
  g.fillStyle = "#3f2816", g.beginPath(), g.moveTo(-RX + 15, -h + 5), g.bezierCurveTo(-112, -h + 4 - m * 0.3, -96, -h + 2 - m, -52, -h + 4 - m * 0.72), g.bezierCurveTo(-20, -h + 12 - m * 0.5, 22, -h + 10 - m * 0.55, 50, -h + 4 - m * 0.8), g.bezierCurveTo(92, -h + 2 - m, 112, -h + 4 - m * 0.2, RX - 15, -h + 5), bord(g, RX - 15, RY - 5, -h + 4, 0, PI), g.fill();
  g.fillStyle = "#5d3d25"; for (let i = 0; i < 13; i++) disc(g, -108 + i * 18, -h + 14 + 5 * sin(i * 2.3) - m * 0.35 * sin((i / 12) * PI) + 5 * sin((i / 12) * PI), 5 + (i % 3) * 2, 3 + (i % 2)), g.fill();
  if (eau > 0.02) (g.fillStyle = `rgba(150,215,255,${0.45 * eau})`), disc(g, 58, -h + 16, 30, 4), g.fill(), disc(g, -70, -h + 15, 18, 3), g.fill();
  const l = g.createLinearGradient(-RX, 0, RX, 0);
  l.addColorStop(0, "#a34a26"), l.addColorStop(0.32, "#de7843"), l.addColorStop(1, "#8a3b1e");
  // The side, rounder at the bottom.
  g.fillStyle = l, g.beginPath(), g.moveTo(-134, -h + 36), g.lineTo(-102, -8), g.bezierCurveTo(-96, 16, 96, 16, 102, -8), g.lineTo(134, -h + 36), g.fill();
  g.fillStyle = "rgba(60,18,8,.35)", g.beginPath(), bord(g, 137, RY, -h + 46, 0, PI), bord(g, 134, RY - 3, -h + 62, PI, 0, true), g.fill();
  // The near lip goes round him.
  g.fillStyle = l, g.beginPath(), g.moveTo(-RX, -h), bord(g, RX, RY, -h, PI, 0, true), g.lineTo(RX - 5, -h + 42), bord(g, RX - 5, RY, -h + 42, 0, PI), g.closePath(), g.fill();
  g.fillStyle = "#ee9763", g.beginPath(), bord(g, RX, RY, -h, 0, PI), bord(g, RX - 13, RY - 7, -h + 1, PI, 0, true), g.fill();
  if (ecrit > 0.02) {
  g.save(), g.translate(-6, -48 - (1 - ecrit) * 40), g.rotate(-0.04 + (1 - ecrit) * 0.5), g.scale(ecrit, ecrit);
  g.fillStyle = "rgba(0,0,0,.25)", box(g, -82, -64, 172, 72, 8), g.fill(), (g.fillStyle = "#e9d7b0"), box(g, -86, -70, 172, 72, 8), g.fill();
  write(g, "FLAMANTUS", 0, -48, { size: 23, color: "#4a2a18" }), write(g, sec > 0.5 ? "à arroser" : "larvus vulgaris", 0, -18, { size: 24, color: sec > 0.5 ? "#c2263c" : "#4a2a18" });
  g.restore();
  }
  // A ladybird, going round the lip: nobody knows where.
  const a = t * 0.35, c = cos(a), y = -h - 5 + (RY - 3) * sin(a), q = (RX - 6) * c;
  if (sin(a) > 0) g.fillStyle = "#e2343f", disc(g, q, y, 11, 9), g.fill(), (g.fillStyle = "#1d0a22"), disc(g, q - 9, y, 5), g.fill(), disc(g, q - 1, y - 3, 2), g.fill(), disc(g, q + 4, y + 3, 2), g.fill();
  g.restore();
}
/** Down it goes: drops with what he had for lunch. */
export class Rejet {
  private l: { x: number; y: number; vx: number; vy: number; r: number; k: number; a: number }[] = [];
  /** The stream, from the floor up to the beak; `neuf`: where it was cut. */
  private flot: { x: number; y: number; vx: number; vy: number; w: number; neuf: boolean }[] = [];
  /** What is on the floor, and where; it dries. */
  private flaque = 0;
  private ou = 0;
  private coule = false;
  private de = 0;
  get vide() {
    return !this.l.length && !this.flot.length && this.flaque < 0.02;
  }
  /** The floor does not follow him. */
  decale(x: number, y: number) {
    for (const p of this.l) (p.x += x), (p.y += y);
    for (const p of this.flot) (p.x += x), (p.y += y);
    this.ou += x;
  }
  private tombe(x: number, w: number) {
    this.ou = this.flaque < 0.02 ? x : lerp(this.ou, x, 0.04), (this.flaque = min(1, this.flaque + w));
  }
  /** `jet`: how much comes out, now, at `x`, `y`. */
  step(dt: number, jet: number, x: number, y: number, force: number) {
    this.de += dt;
    for (const p of this.flot) (p.vy += 1500 * dt), (p.x += p.vx * dt), (p.y += p.vy * dt);
    while (this.flot.length && this.flot[0].y > 0) {
      const p = this.flot.shift()!; this.tombe(p.x, 0.013);
      if (this.l.length < 90) for (let i = 0; i < 2; i++) this.l.push({ x: p.x, y: -4, vx: 60 + (random() - 0.5) * 420, vy: -90 - random() * 240, r: 3 + random() * 7, k: random() < 0.2 ? 1 : 0, a: 0 });
    }
    if (jet > 0) {
      this.flot.push({ x, y, vx: force, vy: 90, w: 11 + 13 * jet, neuf: !this.coule });
      if (random() < dt * 38 && this.l.length < 90) this.l.push({ x, y, vx: force * (0.8 + 0.7 * random()), vy: 20 + random() * 120, r: 5 + random() * 9, k: random() < 0.3 ? 2 : random() < 0.4 ? 1 : 0, a: random() * TAU });
    }
    this.coule = jet > 0;
    for (let i = this.l.length; i--; ) {
      const p = this.l[i];
      (p.vy += 1500 * dt), (p.x += p.vx * dt), (p.y += p.vy * dt), (p.a += dt * 5);
      if (p.y > 0 && p.vy > 0) this.l.splice(i, 1), this.flaque > 0.02 && this.tombe(this.ou, 0.002);
    }
    if (!this.flot.length) this.flaque = max(0, this.flaque - dt / 14);
  }
  draw(g: G) {
    const x = this.ou;
    if (this.flaque > 0.02) {
      const f = this.flaque ** 0.7;
      for (const [c, k, o] of [["#7f9e2a", 1, 0], ["#b9d14c", 0.93, -3], ["rgba(240,250,180,.6)", 0.34, -7]] as const) g.fillStyle = c, disc(g, x, o, 170 * f * k, 23 * f * k), g.fill(), disc(g, x - 100 * f, 3 + o, 64 * f * k, 12 * f * k), g.fill(), disc(g, x + 126 * f, 2 + o, 46 * f * k, 9 * f * k), g.fill();
      if (f > 0.3) crevette(g, x - 40, -10, 15, 0.3, this.de), crevette(g, x + 70, -6, 13, 2.6, this.de);
    }
    // One stream, as thick as it is slow, in three greens.
    const F = this.flot;
    for (let i = 0; i < F.length; ) {
      let j = i + 1; while (j < F.length && !F[j].neuf) j++;
      if (j - i > 2) for (const [c, k, d] of [["#8fae30", 1, 0], ["#b4ce48", 0.78, -0.1], ["#e6ef9a", 0.2, -0.34]] as const) {
        const a: [number, number][] = [], b: [number, number][] = [];
        for (let q = i; q < j; q++) { const p = F[q], v = hypot(p.vx, p.vy) || 1, w = p.w * k * (0.86 + 0.16 * sin(q * 0.9 + this.de * 9)) * (q - i < 4 ? 0.4 + 0.15 * (q - i) : 1), X = p.x - (p.vy / v) * p.w * d, Y = p.y + (p.vx / v) * p.w * d; a.push([X - (p.vy / v) * w, Y + (p.vx / v) * w]), b.push([X + (p.vy / v) * w, Y - (p.vx / v) * w]); }
        g.fillStyle = c, g.beginPath(), a.forEach(([u, v], q) => (q ? g.lineTo(u, v) : g.moveTo(u, v))); for (let q = b.length; q--; ) g.lineTo(b[q][0], b[q][1]); g.closePath(), g.fill();
      }
      i = j;
    }
    for (const p of this.l) {
      if (p.k === 2) { crevette(g, p.x, p.y, 14, p.a, this.de); continue; }
      g.fillStyle = p.k ? "#e9e07a" : p.r > 8 ? "#a4c23c" : "#c3d95e", disc(g, p.x, p.y, p.r, p.r * 1.25, p.a), g.fill();
    }
  }
}
/** Still in good shape. */
function crevette(g: G, x: number, y: number, r: number, a: number, t: number) {
  g.save(), g.translate(x, y), g.rotate(a + 0.2 * sin(t * 9));
  g.strokeStyle = "#ff8d6e", (g.lineWidth = r * 0.62), (g.lineCap = "round"), g.beginPath(), g.arc(0, 0, r * 0.7, 0.4, 4.2), g.stroke();
  g.strokeStyle = "#ffc2a8", (g.lineWidth = r * 0.14), g.beginPath();
  for (let i = 0; i < 4; i++) { const q = 0.9 + i * 0.8; g.moveTo(r * 0.44 * cos(q), r * 0.44 * sin(q)), g.lineTo(r * cos(q), r * sin(q)); }
  g.stroke(), (g.fillStyle = "#1d0a22"), disc(g, r * 0.7 * cos(0.35), r * 0.7 * sin(0.35), r * 0.13), g.fill(), g.restore();
}
/** A can that tips by itself. `k`: how much it is there. */
export function arrose(g: G, x: number, y: number, k: number, u: number) {
  if (k <= 0) return;
  g.save(), g.translate(x + (1 - k) * 300, y), g.scale(k, k), g.rotate(-0.55 * smooth(u * 1.6));
  for (let i = 0; i < 26; i++) {
    const q = (u * 1.5 + i / 26) % 1;
    if (u < 0.5) break;
    g.save(), g.rotate(0.55), (g.fillStyle = i % 3 ? "#7fd8ff" : "#d8f4ff"), disc(g, -176 - 30 * q - (i % 5) * 9, 96 + q * 420, 4, 11), g.fill(), g.restore();
  }
  g.lineCap = "round", (g.strokeStyle = "#1f7a8a"), (g.lineWidth = 18), g.beginPath(), g.arc(74, -10, 62, -1.7, 1.5), g.stroke();
  g.lineWidth = 24, g.beginPath(), g.moveTo(-52, 40), g.quadraticCurveTo(-110, 30, -160, -46), g.stroke();
  const l = g.createLinearGradient(-80, 0, 80, 0);
  l.addColorStop(0, "#3fb8c4"), l.addColorStop(1, "#1f7a8a");
  g.fillStyle = l, box(g, -74, -62, 148, 146, 20), g.fill(), (g.fillStyle = "rgba(255,255,255,.3)"), box(g, -56, -46, 16, 100, 8), g.fill();
  g.save(), g.translate(-168, -56), g.rotate(-0.7), (g.fillStyle = "#ffd23f"), disc(g, 0, 0, 34, 15), g.fill(), g.restore();
  g.fillStyle = "#ff7d9f", disc(g, 14, 12, 22), g.fill(), g.restore();
}
