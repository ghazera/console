// Where it happens: a cabaret for the glass and the water, a pond under the moon for after midnight.
import { abs, clamp, cos, disc, exp, floor, lerp, max, min, PI, random, sin, TAU, type G } from "./pinceau";
import { Asterion, Nuage, type Allure } from "./asterion";
import { Marcel } from "./marcel";
import { reserve } from "./mises";
import { chanvre } from "./pictos";
import { etiquette, Poussin } from "./poussin";
import { Colonel } from "./toncar";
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
  shape: 0 | 1 | 2 | 3;
  g: number;
}
export class Scene {
  readonly g: G;
  readonly marcel = new Marcel();
  readonly mino = new Asterion();
  readonly vent = new Nuage();
  /** Where Astérion is, where he goes, how fast. Off the stage, he is not drawn. */
  readonly la = { x: 1900, y: 836, k: 0.92, to: 1900, vite: 330 };
  /** Marcel's son, once there is one. */
  fils: Poussin | null = null;
  /** What he does once he is there. */
  minoFait: Allure = "pose";
  /** The colonel, and where he is posted. */
  readonly colonel = new Colonel();
  readonly ici = { x: 1900, y: 838, k: 0.94, to: 1900, vite: 420 };
  /** Hung behind everybody, for a while. */
  derriere: ((g: G, t: number) => void) | null = null;
  /** What hangs from the ceiling, for the rest of the night. */
  plafond: ((g: G, t: number) => void) | null = null;
  mode: Mode = "verre";
  /** Where Marcel stands, and how big. */
  place = { x: 300, y: 812, k: 0.98 };
  at = { ...this.place };
  /** What he has had, and how much it takes to lay him down. 0: nothing is being counted. */
  bu = 0;
  but = 0;
  private shown = 0;
  /** 0: the decor alone. 1: something is played in front of it. */
  sombre = 0;
  private dim = 0;
  secousse = 0;
  /** What the eye is brought closer to: a point of the picture, and how much. */
  vise = { x: W / 2, y: H / 2, k: 1 };
  private oeil = { ...this.vise };
  /** A place of its own, instead of the cabaret. */
  piece: ((g: G, t: number) => void) | null = null;
  /** Over everybody: the dark, when the lights are out. */
  noir: ((g: G, t: number) => void) | null = null;
  t = 0;
  private canvas: HTMLCanvasElement;
  private back: HTMLCanvasElement | null = null;
  private bits: Bit[] = [];
  /** Points across, at most. */
  private large = 1920;
  /** A wall that is out of breath does without what is only pretty. */
  leger = false;
  private flies = Array.from({ length: 22 }, () => ({ a: random() * TAU, x: random() * W, y: 330 + random() * 430, s: 0.4 + random() }));
  /** What the wind brings, in this pond. */
  private feuilles = Array.from({ length: 5 }, (_, i) => ({ a: random() * TAU, x: random() * W, p: i / 5 + random() * 0.1, s: 0.7 + random() * 0.6 }));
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
    const w = min(this.large, innerWidth * min(2, devicePixelRatio));
    this.canvas.width = round8(w);
    this.canvas.height = round8((w * innerHeight) / max(1, innerWidth));
    this.back = null;
  }
  /** A projector is not a computer: fewer points when it is out of breath. */
  finesse(large: number, leger: boolean) {
    this.leger = leger;
    if (large === this.large) return;
    this.large = large;
    this.size();
  }
  /** The whole picture always fits, whatever the shape of the wall. */
  private frame(g: G) {
    const { width: w, height: h } = this.canvas, k = min(w / W, h / H);
    g.setTransform(k, 0, 0, k, (w - W * k) / 2, (h - H * k) / 2);
  }
  // --- Confetti, bubbles, petals ---------------------------------------------------------------
  fete(x = W / 2, y = 260, n = 90) {
    if (this.leger) n = Math.ceil(n * 0.55);
    const { vif, or, frais, texte } = this.tons, c = [vif, or, frais, texte];
    for (let i = 0; i < n; i++) {
      const a = random() * TAU, v = 200 + random() * 620;
      this.bits.push({ x, y, vx: cos(a) * v, vy: sin(a) * v - 260, r: 7 + random() * 9, a, va: (random() - 0.5) * 14, age: 0, life: 1.8 + random() * 1.4, color: c[i % 4], shape: this.mode === "nuage" ? (i % 3 ? 1 : 3) : 0, g: this.mode === "nuage" ? 160 : 760 });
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
    const { x, y } = at, bout = 1250 * dt;
    // He walks there: quickly, but on his feet.
    at.x += clamp(lerp(at.x, place.x, k) - at.x, -bout, bout);
    at.y = lerp(at.y, place.y, k);
    at.k = lerp(at.k, place.k, k);
    this.marcel.marche((at.x - x) / at.k, (at.y - y) / at.k, dt);
    this.dim = lerp(this.dim, this.sombre, 1 - exp(-dt * 5));
    for (const c of ["x", "y", "k"] as const) this.oeil[c] = lerp(this.oeil[c], this.vise[c], 1 - exp(-dt * 3.4));
    this.shown = this.bu > this.shown ? min(this.bu, this.shown + dt * 4) : this.bu;
    this.secousse = max(0, this.secousse - dt * 2.2);
    this.marcel.step(dt);
    this.fils?.step(dt);
    this.vent.step(dt);
    const { la } = this, far = la.to - la.x;
    la.x += min(abs(far), la.vite * dt) * (far < 0 ? -1 : 1);
    if (this.minoLa) (this.mino.allure = abs(far) > 2 ? "marche" : this.minoFait), this.mino.step(dt);
    const { ici } = this, loin = ici.to - ici.x;
    ici.x += min(abs(loin), ici.vite * dt) * (loin < 0 ? -1 : 1);
    if (this.colonelLa) (this.colonel.marche = abs(loin) > 2), this.colonel.step(dt);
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
  /** Puts Marcel somewhere at once: he does not slide there. */
  pose(x: number, y = 812, k = 0.98) {
    this.place = { x, y, k };
    this.at = { x, y, k };
  }
  /** Where his face is, on the wall. */
  get bec() {
    const { at } = this, h = this.marcel.head;
    return { x: at.x + (h.x + 26) * at.k, y: at.y + h.y * at.k };
  }
  get minoLa() {
    return this.la.x > -220 && this.la.x < W + 220;
  }
  get colonelLa() {
    return this.ici.x > -220 && this.ici.x < W + 200;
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
    if (this.piece) (g.fillStyle = "#0b0610"), g.fillRect(0, 0, canvas.width, canvas.height);
    else g.drawImage(this.back!, 0, 0);
    this.frame(g);
    if (this.secousse) g.translate(sin(t * 71) * 16 * this.secousse, cos(t * 57) * 12 * this.secousse);
    const { oeil } = this;
    if (abs(oeil.k - 1) > 0.002) g.translate(W / 2, H / 2), g.scale(oeil.k, oeil.k), g.translate(-oeil.x, -oeil.y);
    if (this.piece) this.piece(g, t);
    else if (this.mode === "nuage") this.pond(g);
    else this.bulbs(g);
    if (!this.piece) this.plafond?.(g, t);
    if (this.dim > 0.01 && !this.piece) {
      g.fillStyle = tons.nuit;
      g.globalAlpha = this.dim * 0.5;
      g.fillRect(-W, -H, W * 3, H * 3);
      g.globalAlpha = 1;
    }
    this.derriere?.(g, t);
    this.reserve(g);
    g.save();
    g.translate(this.at.x, this.at.y);
    g.scale(this.at.k, this.at.k);
    g.fillStyle = "rgba(0,0,0,.28)";
    disc(g, 6, 6, 118, 15);
    g.fill();
    this.marcel.draw(g);
    g.restore();
    if (!this.sombre) this.dessineMino(g);
    if (this.colonelLa) {
      const { ici } = this;
      g.save();
      g.translate(ici.x, ici.y);
      g.scale(ici.k, ici.k);
      g.fillStyle = "rgba(0,0,0,.28)";
      disc(g, 0, 4, 96, 13);
      g.fill();
      this.colonel.draw(g);
      g.restore();
    }
    if (this.fils) this.fils.draw(g), this.fils.nom && etiquette(g, this.fils.nom, this.fils.x, 812);
    this.vent.draw(g);
    if (this.mode === "nuage" && !this.piece) this.ripple(g);
    this.noir?.(g, t);
    front(g);
    for (const b of this.bits) {
      g.globalAlpha = clamp((b.life - b.age) * 2.4);
      g.fillStyle = b.color;
      if (b.shape === 2) disc(g, b.x, b.y, b.r * clamp((b.life - b.age) * 3)), g.fill();
      else if (b.shape === 3) {
        const d = b.r * 2.1;
        g.save(), g.translate(b.x + sin(b.age * 4 + b.r) * 16, b.y), g.rotate(b.a), g.scale(1, cos(b.age * 5 + b.r)), g.drawImage(feuille(), -d, -d, d * 2, d * 2), g.restore();
      } else if (b.shape === 1) disc(g, b.x + sin(b.age * 4 + b.r) * 16, b.y, b.r, b.r * 0.5, b.a), g.fill();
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
      // A constellation the Greeks did not dare to name.
      g.save();
      g.translate(640, 246);
      g.strokeStyle = "rgba(223,252,240,.2)";
      g.lineWidth = 1.6;
      const pointes = [-3, -2, -1, 0, 1, 2, 3].map((i) => [sin(i * 0.65) * (120 - 26 * abs(i) + 6 * (i % 2)), -cos(i * 0.65) * (120 - 26 * abs(i) + 6 * (i % 2))]);
      for (const [x, y] of pointes) {
        g.beginPath(), g.moveTo(0, 0), g.lineTo(x * 0.5 - y * 0.09, y * 0.5 + x * 0.09), g.lineTo(x, y), g.lineTo(x * 0.5 + y * 0.09, y * 0.5 - x * 0.09), g.lineTo(0, 0), g.stroke();
        g.fillStyle = "rgba(255,240,190,.28)", disc(g, x, y, 7), g.fill();
        g.fillStyle = "#fff6da", disc(g, x, y, 2.8), g.fill();
      }
      g.beginPath(), g.moveTo(0, 0), g.lineTo(3, 44), g.stroke();
      g.fillStyle = "#fff6da", disc(g, 3, 44, 2.4), disc(g, 0, 0, 3), g.fill();
      g.restore();
      // Somebody has been gardening on both banks.
      for (const [x, y, h, c] of [[104, 800, 390, "#0c4038"], [1508, 806, 420, "#0c4038"], [30, 850, 470, "#13584a"], [1580, 856, 500, "#13584a"]] as const) {
        g.strokeStyle = c;
        g.lineCap = "round";
        g.lineWidth = 11;
        g.beginPath(), g.moveTo(x, y + 60), g.quadraticCurveTo(x + 8, y - h * 0.5, x - 4, y - h), g.stroke();
        for (let k = 0; k < 6; k++) {
          const v = k / 5, py = y - h * (0.16 + v * 0.8), r = lerp(118, 52, v), px = x + 6 * sin(v * 3);
          for (const s of [-1, 1]) chanvre(g, px + s * r * 0.34, py + 14, r, s * (1.12 - v * 0.42), c, "rgba(150,240,190,.16)");
        }
        chanvre(g, x - 4, y - h + 12, 62, 0, c, "rgba(150,240,190,.16)");
      }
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
    const bulbe = lueur("#fff6d8", tons.or, 9, 22, 0.22);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      g.globalAlpha = 0.35 + 0.65 * max(0, sin((i / n) * TAU * 4 - t * PI * chase)) ** 2;
      g.drawImage(bulbe, 276 + cos(a) * 325, 446 + sin(a) * 325, 48, 48);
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
    if (high > 0.15 && !this.leger) for (let k = 0; k < 3; k++) {
      g.globalAlpha = 0.1 * high;
      g.strokeStyle = ["#7be0a6", "#b794ff", "#5cd6ff"][k];
      g.lineWidth = 60;
      g.beginPath();
      for (let x = -40; x <= W + 40; x += 80) g.lineTo(x, 150 + k * 60 + sin(x * 0.004 + t * 0.4 + k * 2) * 60 + sin(x * 0.009 - t * 0.3) * 26);
      g.stroke();
    }
    g.globalAlpha = 1;
    // Leaves, in no hurry at all.
    for (const f of this.feuilles) {
      const v = (t * 0.021 * f.s + f.p) % 1, x = f.x + sin(t * 0.5 * f.s + f.a) * 120 + v * 160, d = 44 * f.s;
      g.save();
      g.translate(((x + 60) % (W + 120)) - 60, -40 + v * 780);
      g.rotate(f.a + sin(t * 0.7 + f.a) * 0.9);
      g.scale(1, 0.35 + 0.65 * abs(cos(t * 0.6 * f.s + f.a)));
      g.globalAlpha = 0.7 * min(1, v * 8, (1 - v) * 5);
      g.drawImage(feuille(), -d, -d, d * 2, d * 2);
      g.restore();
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
    const mouche = lueur("#d9ff9a", "#d9ff9a", 3.4, 13, 0.25);
    for (const f of this.flies) {
      const x = f.x + sin(t * 0.3 * f.s + f.a) * 90, y = f.y + cos(t * 0.42 * f.s + f.a * 2) * 46, on = max(0, sin(t * 1.3 * f.s + f.a * 3));
      if (on < 0.02) continue;
      g.globalAlpha = on;
      g.drawImage(mouche, x - 14, y - 14, 28, 28);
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
  /** What is left for him to drink, at his feet, and how much he has had. */
  private reserve(g: G) {
    if (this.but) reserve(g, this.mode, 478, 852, 1 - this.shown / this.but, this.bu, this.t);
  }
}
const lueurs = new Map<string, HTMLCanvasElement>();
/** A small light and its halo, painted once. */
function lueur(coeur: string, halo: string, r: number, R: number, a: number) {
  const key = coeur + halo + r, had = lueurs.get(key), d = Math.ceil(R) + (R === 22 ? 2 : 1);
  if (had) return had;
  const c = document.createElement("canvas"), g = c.getContext("2d")!;
  c.width = c.height = d * 4;
  g.scale(2, 2);
  g.fillStyle = halo;
  g.globalAlpha = a;
  disc(g, d, d, R), g.fill();
  g.globalAlpha = 1;
  g.fillStyle = coeur;
  disc(g, d, d, r), g.fill();
  lueurs.set(key, c);
  return c;
}
const round8 = (x: number) => max(16, floor(x / 8) * 8);
let sprite: HTMLCanvasElement | null = null;
/** One leaf, painted once: it has many teeth. */
function feuille() {
  if (sprite) return sprite;
  sprite = document.createElement("canvas");
  sprite.width = sprite.height = 128;
  chanvre(sprite.getContext("2d")!, 64, 78, 66, 0, "#4fae72", "rgba(6,60,40,.45)");
  return sprite;
}
