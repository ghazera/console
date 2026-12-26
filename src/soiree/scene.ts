// Where it happens: a cabaret for the glass and the water, a pond under the moon for after midnight.
import { abs, clamp, cos, disc, exp, floor, lerp, max, min, PI, random, sin, smooth, TAU, type G } from "./pinceau";
import { Asterion, Nuage, type Allure } from "./asterion";
import { Marcel } from "./marcel";
import type { Mode } from "./textes";

export const W = 1600, H = 900;
export interface Tons {
  fond: string;
  nuit: string;
  carte: string;
  vif: string;
  or: string;
  frais: string;
  texte: string;
}
export const TONS: Record<Mode, Tons> = {
  verre: { fond: "#3a1238", nuit: "#1d0a22", carte: "#5a1f4f", vif: "#ff5d8f", or: "#ffc94d", frais: "#2ec4a6", texte: "#fff1d6" },
  nuage: { fond: "#0d3a4a", nuit: "#041722", carte: "#14505c", vif: "#b794ff", or: "#ffe9a8", frais: "#7be0a6", texte: "#eafff2" },
  eau: { fond: "#0f3b66", nuit: "#071d38", carte: "#175389", vif: "#ff7d9f", or: "#ffd76a", frais: "#5cd6ff", texte: "#eef8ff" },
};
interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
  va: number;
  age: number;
  life: number;
  color: string;
  shape: 0 | 1 | 2;
  g: number;
}
export class Scene {
  readonly g: G;
  readonly marcel = new Marcel();
  readonly mino = new Asterion();
  readonly vent = new Nuage();
  /** Where Astérion is, where he goes, how fast. Off the stage, he is not drawn. */
  readonly la = { x: 1900, y: 836, k: 0.92, to: 1900, vite: 330 };
  /** What he does once he is there. */
  minoFait: Allure = "pose";
  mode: Mode = "verre";
  /** Where Marcel stands, and how big. */
  place = { x: 300, y: 812, k: 0.98 };
  private at = { ...this.place };
  /** Glasses emptied, or water lilies opened. */
  verres = 0;
  private shown = 0;
  /** 0: the decor alone. 1: something is played in front of it. */
  sombre = 0;
  private dim = 0;
  secousse = 0;
  t = 0;
  private canvas: HTMLCanvasElement;
  private back: HTMLCanvasElement | null = null;
  private bits: Bit[] = [];
  private k = 1;
  private slow = 0;
  private frames = 0;
  private flies = Array.from({ length: 22 }, () => ({ a: random() * TAU, x: random() * W, y: 330 + random() * 430, s: 0.4 + random() }));
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.g = canvas.getContext("2d", { alpha: false })!;
    addEventListener("resize", () => this.size());
    this.size();
  }
  set ambiance(m: Mode) {
    this.mode = this.marcel.mode = m;
    this.back = null;
  }
  get tons() {
    return TONS[this.mode];
  }
  private size() {
    const w = min(1920, innerWidth * min(2, devicePixelRatio)) * this.k;
    this.canvas.width = round8(w);
    this.canvas.height = round8((w * innerHeight) / max(1, innerWidth));
    this.back = null;
  }
  /** A projector is not a computer: draws fewer points when it is out of breath. */
  watch(ms: number) {
    this.frames++;
    this.slow = lerp(this.slow, ms, 0.04);
    if (this.frames > 90 && this.slow > 27 && this.k > 0.45) {
      this.k *= 0.8;
      this.frames = 0;
      this.slow = 16;
      this.size();
    }
  }
  /** The whole picture always fits, whatever the shape of the wall. */
  private frame(g: G) {
    const { width: w, height: h } = this.canvas, k = min(w / W, h / H);
    g.setTransform(k, 0, 0, k, (w - W * k) / 2, (h - H * k) / 2);
  }
  // --- Confetti, bubbles, petals ---------------------------------------------------------------
  fete(x = W / 2, y = 260, n = 90) {
    const { vif, or, frais, texte } = this.tons, c = [vif, or, frais, texte];
    for (let i = 0; i < n; i++) {
      const a = random() * TAU, v = 200 + random() * 620;
      this.bits.push({ x, y, vx: cos(a) * v, vy: sin(a) * v - 260, r: 7 + random() * 9, a, va: (random() - 0.5) * 14, age: 0, life: 1.8 + random() * 1.4, color: c[i % 4], shape: this.mode === "nuage" ? 1 : 0, g: this.mode === "nuage" ? 160 : 760 });
    }
  }
  eclat(x: number, y: number, color: string, n = 16, v = 320) {
    for (let i = 0; i < n; i++) {
      const a = random() * TAU, s = v * (0.3 + random());
      this.bits.push({ x, y, vx: cos(a) * s, vy: sin(a) * s - v * 0.4, r: 4 + random() * 8, a, va: 0, age: 0, life: 0.5 + random() * 0.6, color, shape: 2, g: 900 });
    }
  }
  step(dt: number) {
    this.t += dt;
    const { at, place } = this, k = 1 - exp(-dt * 4.5);
    at.x = lerp(at.x, place.x, k);
    at.y = lerp(at.y, place.y, k);
    at.k = lerp(at.k, place.k, k);
    this.dim = lerp(this.dim, this.sombre, 1 - exp(-dt * 5));
    this.shown = this.shown < this.verres ? min(this.verres, this.shown + dt * 1.6) : this.verres;
    this.secousse = max(0, this.secousse - dt * 2.2);
    this.marcel.step(dt);
    this.vent.step(dt);
    const { la } = this, far = la.to - la.x;
    la.x += min(abs(far), la.vite * dt) * (far < 0 ? -1 : 1);
    if (this.minoLa) (this.mino.allure = abs(far) > 2 ? "marche" : this.minoFait), this.mino.step(dt);
    if (this.bits.length > 260) this.bits.splice(0, this.bits.length - 260);
    for (const b of this.bits) {
      b.age += dt;
      b.vy += b.g * dt;
      b.vx *= 1 - dt * 1.4;
      if (b.shape < 2) b.vy *= 1 - dt * 2;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += b.va * dt;
    }
    this.bits = this.bits.filter((b) => b.age < b.life);
  }
  get minoLa() {
    return this.la.x > -220 && this.la.x < W + 220;
  }
  /** Astérion where one wants him: in front of what is played, or behind it. */
  dessineMino(g: G) {
    const { la } = this;
    if (!this.minoLa) return;
    g.save();
    g.translate(la.x, la.y);
    g.scale(la.k, la.k);
    g.fillStyle = "rgba(0,0,0,.28)";
    disc(g, 0, 4, 150, 17);
    g.fill();
    this.mino.draw(g);
    g.restore();
  }
  /** Behind Marcel, something happened. */
  petDe(qui: "marcel" | "mino") {
    const { at, la } = this;
    if (qui === "marcel") this.vent.souffle(at.x - 100 * at.k, at.y - 250 * at.k, -1, 13);
    else this.vent.souffle(la.x + 60 * la.k, la.y - 160 * la.k, 1, 16, 1.2);
  }
  draw(front: (g: G) => void, over: (g: G) => void) {
    const { g, canvas, t, tons } = this;
    if (!this.back) this.paint();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.drawImage(this.back!, 0, 0);
    this.frame(g);
    if (this.secousse) g.translate(sin(t * 71) * 16 * this.secousse, cos(t * 57) * 12 * this.secousse);
    if (this.mode === "nuage") this.pond(g);
    else this.bulbs(g);
    if (this.dim > 0.01) {
      g.fillStyle = tons.nuit;
      g.globalAlpha = this.dim * 0.5;
      g.fillRect(-W, -H, W * 3, H * 3);
      g.globalAlpha = 1;
    }
    this.trophies(g);
    g.save();
    g.translate(this.at.x, this.at.y);
    g.scale(this.at.k, this.at.k);
    g.fillStyle = "rgba(0,0,0,.28)";
    disc(g, 6, 6, 118, 15);
    g.fill();
    this.marcel.draw(g);
    g.restore();
    if (!this.sombre) this.dessineMino(g);
    this.vent.draw(g);
    if (this.mode === "nuage") this.ripple(g);
    front(g);
    for (const b of this.bits) {
      g.globalAlpha = clamp((b.life - b.age) * 2.4);
      g.fillStyle = b.color;
      if (b.shape === 2) disc(g, b.x, b.y, b.r * clamp((b.life - b.age) * 3)), g.fill();
      else if (b.shape === 1) disc(g, b.x + sin(b.age * 4 + b.r) * 16, b.y, b.r, b.r * 0.5, b.a), g.fill();
      else {
        g.save();
        g.translate(b.x, b.y);
        g.rotate(b.a);
        g.scale(1, cos(b.age * 9 + b.r));
        g.fillRect(-b.r, -b.r * 0.6, b.r * 2, b.r * 1.2);
        g.restore();
      }
    }
    g.globalAlpha = 1;
    over(g);
    g.setTransform(1, 0, 0, 1, 0, 0);
    // Outside the picture, if the wall has another shape.
    const k = min(canvas.width / W, canvas.height / H), mx = (canvas.width - W * k) / 2, my = (canvas.height - H * k) / 2;
    g.fillStyle = "#000";
    if (mx > 1) g.fillRect(0, 0, mx, canvas.height), g.fillRect(canvas.width - mx, 0, mx, canvas.height);
    if (my > 1) g.fillRect(0, 0, canvas.width, my), g.fillRect(0, canvas.height - my, canvas.width, my);
  }
  // --- What does not move, painted once --------------------------------------------------------
  private paint() {
    const c = (this.back = document.createElement("canvas"));
    c.width = this.canvas.width;
    c.height = this.canvas.height;
    const g = c.getContext("2d", { alpha: false })!, { fond, nuit, vif, or } = this.tons;
    this.frame(g);
    if (this.mode === "nuage") {
      const sky = g.createLinearGradient(0, 0, 0, 640);
      sky.addColorStop(0, nuit);
      sky.addColorStop(0.6, "#0b3142");
      sky.addColorStop(1, "#1d6a6a");
      g.fillStyle = sky;
      g.fillRect(0, 0, W, 640);
      for (let i = 0; i < 130; i++) {
        const y = random() ** 1.4 * 520;
        g.globalAlpha = 0.25 + random() * 0.6;
        g.fillStyle = i % 7 ? "#dffcf0" : or;
        disc(g, random() * W, y, 0.8 + random() * 1.8);
        g.fill();
      }
      g.globalAlpha = 1;
      const halo = g.createRadialGradient(1120, 300, 120, 1120, 300, 520);
      halo.addColorStop(0, "rgba(255,240,190,.5)");
      halo.addColorStop(1, "rgba(255,240,190,0)");
      g.fillStyle = halo;
      g.fillRect(0, 0, W, 640);
      g.fillStyle = "#fff2c9";
      disc(g, 1120, 300, 172);
      g.fill();
      g.fillStyle = "rgba(214,190,130,.4)";
      for (const [x, y, r] of [[1070, 250, 34], [1160, 330, 46], [1090, 380, 22], [1190, 230, 18], [1040, 330, 14]]) disc(g, x, y, r), g.fill();
      for (const [y, h, a] of [[640, 130, "#0f4a52"], [640, 74, "#0a3843"]] as const) {
        g.fillStyle = a;
        g.beginPath();
        g.moveTo(0, y);
        for (let x = 0; x <= W; x += 20) g.lineTo(x, y - h * (0.45 + 0.3 * sin(x * 0.0043 + h) + 0.2 * sin(x * 0.011 + h * 2)));
        g.lineTo(W, y);
        g.fill();
      }
      const water = g.createLinearGradient(0, 640, 0, H);
      water.addColorStop(0, "#1a6066");
      water.addColorStop(1, "#052431");
      g.fillStyle = water;
      g.fillRect(0, 638, W, H - 638);
      return;
    }
    const wall = g.createRadialGradient(W * 0.5, 380, 80, W * 0.5, 420, 1000);
    wall.addColorStop(0, fond);
    wall.addColorStop(1, nuit);
    g.fillStyle = wall;
    g.fillRect(0, 0, W, H);
    // A sun of the seventies.
    g.save();
    g.translate(300, 470);
    for (let i = 0; i < 28; i++) {
      g.fillStyle = i % 2 ? "rgba(255,255,255,.028)" : "rgba(0,0,0,.07)";
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, 1700, (i / 28) * TAU, ((i + 1) / 28) * TAU);
      g.fill();
    }
    for (const [r, col] of [[350, vif], [300, or], [250, "#ff8a4c"], [200, fond]] as const) {
      g.globalAlpha = 0.85;
      g.fillStyle = col;
      disc(g, 0, 0, r);
      g.fill();
    }
    g.globalAlpha = 1;
    g.restore();
    // Stage.
    g.fillStyle = "rgba(0,0,0,.35)";
    g.beginPath();
    g.ellipse(W / 2, 940, 1050, 190, 0, 0, TAU);
    g.fill();
    const floorPaint = g.createLinearGradient(0, 750, 0, H);
    floorPaint.addColorStop(0, this.mode === "eau" ? "#1f6ea6" : "#8a2f55");
    floorPaint.addColorStop(1, nuit);
    g.fillStyle = floorPaint;
    g.beginPath();
    g.ellipse(W / 2, 952, 1040, 190, 0, 0, TAU);
    g.fill();
    // Curtains.
    for (const side of [0, 1]) {
      g.save();
      if (side) g.translate(W, 0), g.scale(-1, 1);
      const cloth = this.mode === "eau" ? ["#0d4f86", "#1a78b8"] : ["#7a1238", "#c12a55"];
      for (let i = 3; i >= 0; i--) {
        const x = -40 + i * 34, fold = g.createLinearGradient(x, 0, x + 62, 0);
        fold.addColorStop(0, cloth[0]);
        fold.addColorStop(0.45, cloth[1]);
        fold.addColorStop(1, cloth[0]);
        g.fillStyle = fold;
        g.beginPath();
        g.moveTo(x, -10);
        g.lineTo(x + 66, -10);
        g.bezierCurveTo(x + 60, 300, x + 40 - i * 8, 560, x + 34 - i * 6, H);
        g.lineTo(x - 20, H);
        g.fill();
      }
      g.restore();
    }
    // Valance.
    for (let i = 0; i < 12; i++) {
      g.fillStyle = i % 2 ? (this.mode === "eau" ? "#1a78b8" : "#c12a55") : this.mode === "eau" ? "#0f5c98" : "#a11d47";
      disc(g, i * 146 - 4, -34, 92, 100);
      g.fill();
    }
    g.fillStyle = or;
    for (let i = 0; i < 56; i++) disc(g, i * 29.2 - 4, 58 - 9 * abs(cos((i * 29.2 * PI) / 146)), 4), g.fill();
  }
  private bulbs(g: G) {
    const { t, tons } = this, n = 40, chase = this.marcel.tempo || 1.2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, on = 0.35 + 0.65 * max(0, sin((i / n) * TAU * 4 - t * PI * chase)) ** 2;
      g.globalAlpha = on;
      g.fillStyle = "#fff6d8";
      disc(g, 300 + cos(a) * 325, 470 + sin(a) * 325, 9);
      g.fill();
      g.globalAlpha = on * 0.22;
      g.fillStyle = tons.or;
      disc(g, 300 + cos(a) * 325, 470 + sin(a) * 325, 22);
      g.fill();
    }
    g.globalAlpha = 0.09;
    g.fillStyle = "#fff6d8";
    g.beginPath();
    g.moveTo(640, -20);
    g.lineTo(720, -20);
    g.lineTo(this.at.x + 230, 830);
    g.lineTo(this.at.x - 190, 830);
    g.fill();
    g.globalAlpha = 1;
  }
  private pond(g: G) {
    const { t } = this, high = this.marcel.niveau;
    g.fillStyle = "#fff2c9";
    for (let i = 0; i < 17; i++) {
      const y = 652 + i * 14.5, w = (150 - i * 3) * (0.55 + 0.45 * sin(t * 1.1 + i * 1.7));
      g.globalAlpha = 0.4 * (1 - i / 19);
      disc(g, 1120 + sin(t * 0.8 + i * 0.9) * 14, y, abs(w), 3);
      g.fill();
    }
    // The later it is, the more the sky wanders.
    if (high > 0.15) for (let k = 0; k < 3; k++) {
      g.globalAlpha = 0.1 * high;
      g.strokeStyle = ["#7be0a6", "#b794ff", "#5cd6ff"][k];
      g.lineWidth = 60;
      g.beginPath();
      for (let x = -40; x <= W + 40; x += 80) g.lineTo(x, 150 + k * 60 + sin(x * 0.004 + t * 0.4 + k * 2) * 60 + sin(x * 0.009 - t * 0.3) * 26);
      g.stroke();
    }
    g.globalAlpha = 1;
    for (const side of [0, 1]) for (let i = 0; i < 7; i++) {
      const x = side ? W - 20 - i * 26 : 6 + i * 20, h = 250 + ((i * 97) % 170), bend = sin(t * 0.7 + i * 0.8 + side) * 14;
      g.strokeStyle = i % 2 ? "#0b3b3e" : "#0f4d49";
      g.lineWidth = 8;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x, H + 20);
      g.quadraticCurveTo(x, H - h * 0.5, x + bend, H - h);
      g.stroke();
      if (i % 2) {
        g.fillStyle = "#5b3a2a";
        disc(g, x + bend, H - h - 24, 10, 34, bend * 0.01);
        g.fill();
      }
    }
    for (const f of this.flies) {
      const x = f.x + sin(t * 0.3 * f.s + f.a) * 90, y = f.y + cos(t * 0.42 * f.s + f.a * 2) * 46, on = max(0, sin(t * 1.3 * f.s + f.a * 3));
      g.globalAlpha = on * 0.25;
      g.fillStyle = "#d9ff9a";
      disc(g, x, y, 13);
      g.fill();
      g.globalAlpha = on;
      disc(g, x, y, 3.4);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  private ripple(g: G) {
    const { t, at } = this;
    g.strokeStyle = "rgba(223,252,240,.34)";
    g.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.32 + i / 3) % 1;
      g.globalAlpha = (1 - u) * 0.8;
      disc(g, at.x + 14, at.y + 2, 24 + u * 150, 5 + u * 26);
      g.stroke();
    }
    g.globalAlpha = 1;
  }
  /** What has been won is there, at his feet. */
  private trophies(g: G) {
    for (let i = 0; i < this.shown; i++) {
      const u = smooth(clamp(this.shown - i)), row = floor(i / 6), x = 500 + (i % 6) * 66 + row * 33 - (i % 2) * 6, y = 846 + row * 24 - (i % 2) * 8;
      g.save();
      g.translate(x, y);
      g.scale(u, u);
      if (this.mode === "nuage") {
        g.translate(0, sin(this.t * 1.1 + i) * 3);
        g.fillStyle = "#1f7d5c";
        disc(g, 0, 6, 34, 10);
        g.fill();
        for (let k = 0; k < 7; k++) {
          const a = PI + (k / 6) * PI;
          g.fillStyle = k % 2 ? "#ffd6e6" : "#ffffff";
          disc(g, cos(a) * 11, -6 + sin(a) * 10, 7, 15, a + PI / 2);
          g.fill();
        }
        g.fillStyle = "#ffd23f";
        disc(g, 0, -6, 6);
        g.fill();
      } else {
        g.fillStyle = "rgba(255,255,255,.32)";
        g.rotate(i % 3 === 2 ? 0.12 : 0);
        if (this.mode === "verre") {
          g.beginPath();
          g.moveTo(-25, -62);
          g.lineTo(25, -62);
          g.lineTo(3, -30);
          g.lineTo(3, -4);
          g.lineTo(-3, -4);
          g.lineTo(-3, -30);
          g.fill();
          disc(g, 0, -2, 16, 5);
          g.fill();
        } else g.fillRect(-15, -52, 30, 52);
      }
      g.restore();
    }
  }
}
const round8 = (x: number) => max(16, floor(x / 8) * 8);
