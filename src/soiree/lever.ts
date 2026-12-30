// Curtain up: a neon flamingo draws itself, the name lights up, and the evening is behind.
import { abs, back, clamp, cos, exp, font, lerp, max, min, PI, random, sin, smooth, TAU, write, type G } from "./pinceau";
import type { Sono } from "./sono";

/** One line, or nearly: beak, crest, neck, belly, tail; then the wing, and a leg he does not need. Also in `soiree-tel.html`. */
const TRAITS: [string, number, number][] = [
  ["M152 92 C157 72 146 57 131 52 C128 30 104 22 91 37 C80 51 90 67 97 82 C106 106 134 116 135 145 C136 178 108 193 84 191 C56 189 33 172 20 148 C44 156 60 140 84 136 C99 134 110 138 116 146", 0, 1.05],
  ["M152 92 C141 86 138 74 121 74 C110 74 103 71 99 64", 0.75, 0.3],
  ["M50 160 C68 180 96 178 107 158", 0.8, 0.3], ["M90 191 L95 230 L89 270 L113 270", 0.85, 0.35], ["M74 190 L54 214 L88 226", 0.95, 0.3],
];
const FIN = 4.5, OUVRE = 3.05, LETTRES = [..."du Flamant"];
interface Trait { p: Path2D; l: number; de: number; dure: number; at: (l: number) => { x: number; y: number } }
interface Grain { x: number; y: number; vx: number; vy: number; a: number; d: number }
export class Lever {
  private t = 0;
  private avant = 0;
  private toile: HTMLCanvasElement | null = null;
  private traits: Trait[];
  private grains: Grain[] = [];
  private dits = 0;
  private sono: Sono;
  /** The curtain parts: somebody should be ready. */
  ouvert: () => void;
  constructor(sono: Sono, ouvert: () => void) {
    (this.sono = sono), (this.ouvert = ouvert);
    this.traits = TRAITS.map(([d, de, dure]) => { const e = document.createElementNS("http://www.w3.org/2000/svg", "path"); e.setAttribute("d", d); return { p: new Path2D(d), l: e.getTotalLength(), de: de + 0.25, dure, at: (l) => e.getPointAtLength(l) }; });
  }
  get fini() { return this.t >= FIN; }
  /** In a hurry. */
  passe() { if (this.t > 0.2 && this.t < OUVRE) this.t = OUVRE; }
  /** Velvet, painted once. */
  private velours() {
    const c = document.createElement("canvas"), g = c.getContext("2d")!; (c.width = 440), (c.height = 460);
    const f = g.createLinearGradient(0, 0, 440, 0); for (let i = 0; i <= 44; i++) { const q = 0.5 + 0.5 * sin(i * 1.43 + 0.6 * sin(i * 0.7)), v = 0.35 + 0.65 * q * q; f.addColorStop(i / 44, `rgb(${Math.round(150 * v + 14)},${Math.round(18 * v + 5)},${Math.round(58 * v + 14)})`); }
    g.fillStyle = f, g.fillRect(0, 0, 440, 460); const o = g.createLinearGradient(0, 0, 0, 460); o.addColorStop(0, "rgba(16,4,22,.78)"), o.addColorStop(0.3, "rgba(16,4,22,.1)"), o.addColorStop(0.75, "rgba(16,4,22,.16)"), o.addColorStop(1, "rgba(16,4,22,.7)"), (g.fillStyle = o), g.fillRect(0, 0, 440, 460);
    g.fillStyle = "#c98a2a", g.fillRect(0, 436, 440, 9), (g.fillStyle = "#ffd36b"); for (let x = 2; x < 440; x += 6) g.fillRect(x, 440, 3, 18);
    return c;
  }
  private une(k: number, au: number, f: () => void) { if (this.t >= au && this.dits === k) this.dits++, f(); }
  draw(g: G) {
    const now = performance.now(), dt = this.avant ? min(0.05, (now - this.avant) / 1000) : 0; (this.avant = now), (this.t += dt);
    const { t } = this; if (t >= FIN) return;
    const j = this.sono; this.une(0, 0.25, () => j.jouer("gresille", { vol: 0.3 })), this.une(1, 1.65, () => j.jouer("neon", { vol: 0.7 })), this.une(2, OUVRE, () => (this.ouvert(), j.jouer("ab_rideau"), j.jouer("whoosh", { vol: 0.5, rate: 0.7 })));
    const o = smooth((t - OUVRE) / 1.15), T = (this.toile ??= this.velours()), N = o > 0 && o < 1 ? 64 : 16;
    g.save();
    // Two halves, gathered from the bottom, in strips: the cloth is late on the rope.
    for (const s of [-1, 1]) for (let i = 0; i < N && o < 1; i++) {
      const h = 940 / N, y = i * h - 20, q = i / (N - 1), tard = clamp(o * 1.35 - 0.35 * q * (1 - o)), w = 830 * (1 - tard) * (1 + 0.05 * sin(q * 4 - o * 7) * sin(o * PI)) + 12 * sin(t * 1.3 + q * 3) * (1 - o);
      if (w > 1) s < 0 ? g.drawImage(T, 0, (i * 460) / N, 440, 460 / N, -10, y, w, h + 1) : (g.save(), g.translate(1610, 0), g.scale(-1, 1), g.drawImage(T, 0, (i * 460) / N, 440, 460 / N, 0, y, w, h + 1), g.restore());
    }
    // The sign: off, being drawn, then on for good, after some thought.
    const mont = smooth((t - OUVRE - 0.1) / 0.8), gres = t < 1.65 ? 0.5 : t < 1.95 ? (sin(t * 90) > 0.1 ? 1 : 0.25) : 0.94 + 0.06 * sin(t * 40), a = 1 - smooth((t - OUVRE - 0.35) / 0.5);
    g.globalAlpha = a, g.translate(800, 372 - mont * 620), g.scale(1.62, 1.62), g.rotate(0.03 * sin(t * 2.1)), g.translate(-86, -150), (g.lineCap = g.lineJoin = "round");
    if (t > 1.65 && gres > 0.5) { const l = g.createRadialGradient(86, 150, 10, 86, 150, 330); l.addColorStop(0, `rgba(255,84,128,${0.3 * gres})`), l.addColorStop(1, "rgba(255,84,128,0)"), (g.fillStyle = l), g.fillRect(-260, -190, 700, 680); }
    for (const e of this.traits) {
      const k = smooth((t - e.de) / e.dure); if (k <= 0) continue;
      g.setLineDash([e.l * k, e.l * 2]);
      for (const [c, w, f] of [["#ff2f6d", 26, 0.1], ["#ff2f6d", 15, 0.18], ["#ff5f8f", 7.5, 1], ["#ffe3ea", 2.6, 1]] as const) (g.strokeStyle = c), (g.lineWidth = w), (g.globalAlpha = a * f * (f < 1 ? gres : 0.35 + 0.65 * gres)), g.stroke(e.p);
      g.setLineDash([]);
      if (k < 1) { const p = e.at(e.l * k); if (this.grains.length < 90) for (let i = 0; i < 2; i++) { const r = random() * TAU, v = 30 + random() * 120; this.grains.push({ ...p, vx: cos(r) * v, vy: sin(r) * v - 40, a: 0, d: 0.3 + random() * 0.4 }); } g.globalAlpha = 1, (g.fillStyle = "#fff"), g.beginPath(), g.arc(p.x, p.y, 5, 0, TAU), g.fill(); }
    }
    if (t > 1.65) (g.globalAlpha = a * gres), (g.fillStyle = "#fff"), g.beginPath(), g.arc(114, 47, 4.6, 0, TAU), g.fill();
    g.fillStyle = "#ffd36b"; for (const p of this.grains) (p.a += dt), (p.vy += 260 * dt), (p.x += p.vx * dt), (p.y += p.vy * dt), (g.globalAlpha = max(0, 1 - p.a / p.d)), g.fillRect(p.x - 1.3, p.y - 1.3, 2.6, 2.6);
    this.grains = this.grains.filter((p) => p.a < p.d);
    g.restore(), g.save(), g.translate(0, mont * 420);
    // The name: small, then letter after letter.
    const l1 = back((t - 1.85) * 3); if (l1 > 0.02) (g.globalAlpha = a), g.save(), g.translate(800, 676), g.scale(l1, l1), write(g, "La Nuit", 0, 0, { size: 58, color: "#ffd36b", shade: "rgba(0,0,0,.45)" }), g.restore();
    font(g, 118); const nom = "du Flamant", large = g.measureText(nom).width, L = LETTRES.map((c, i) => g.measureText(nom.slice(0, i)).width + g.measureText(c).width / 2);
    LETTRES.forEach((c, i) => { const u = t - 2 - i * 0.045, k = clamp(u * 6); if (u <= 0 || c === " ") return; const saute = -90 * exp(-u * 7) * abs(cos(u * 13)); g.save(), (g.globalAlpha = a * k), g.translate(800 + L[i] - large / 2, 786 + saute), g.rotate(0.05 * sin(t * 3 + i)), g.scale(lerp(1.5, 1, k), lerp(1.5, 1, k)), write(g, c, 0, 0, { size: 118, color: i < 2 ? "#ffd36b" : "#fff1d6", shade: "rgba(0,0,0,.5)" }), g.restore(); });
    g.restore();
  }
}
