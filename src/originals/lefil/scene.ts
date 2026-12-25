import { RADIUS, REJOIN_TIME, SHADE, flowers, type GameEvent, type World } from "./engine";
import { level } from "./level";

// Everything here is presentation: nothing feeds back into the simulation.
const VIEW = { w: 1600, h: 900 };
type RGB = [number, number, number];
const EMBER: RGB = [255, 170, 84];
const MIST: RGB = [104, 214, 255];
const GOLD: RGB = [255, 226, 140];
const PETALS: RGB[] = [[255, 150, 170], [255, 214, 120], [150, 226, 255], [196, 164, 255]];
const css = ([r, g, b]: RGB, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t,
];
const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const noise = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

interface Particle {
  x: number; y: number; vx: number; vy: number;
  life: number; span: number; size: number; color: RGB; weight: number;
}

function glowSprite(color: RGB) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const c = canvas.getContext("2d")!;
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, css(color, 0.9));
  g.addColorStop(0.25, css(color, 0.38));
  g.addColorStop(0.6, css(color, 0.1));
  g.addColorStop(1, css(color, 0));
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  return canvas;
}

export class Scene {
  private c: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private particles: Particle[] = [];
  private bloom = flowers.map(() => 0);
  private lamp = level.checkpoints.map(() => 0);
  private squash = [0, 0];
  private sag = { x: 0, y: 0, vx: 0, vy: 0, ready: false };
  private pluck = 0;
  private shake = 0;
  private dawn = 0;
  private opened = 0;
  private flash = 0;
  private clock = 0;
  private cam = { x: 700, y: 480, zoom: 1, ready: false };
  private glows = {
    ember: glowSprite(EMBER), mist: glowSprite(MIST), gold: glowSprite(GOLD),
    white: glowSprite([255, 255, 255]), shade: glowSprite([150, 90, 220]),
  };
  calm: boolean;
  /** Leave room for the title panel and keep the lights visible beside it. */
  title = false;

  constructor(canvas: HTMLCanvasElement, calm: boolean) {
    this.canvas = canvas;
    this.c = canvas.getContext("2d", { alpha: false })!;
    this.calm = calm;
  }
  resize() {
    // A 4K television does not need four times the fill cost for soft shapes.
    const box = this.canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 1920 / Math.max(1, box.width), 1200 / Math.max(1, box.height));
    this.canvas.width = Math.max(1, Math.round(box.width * ratio));
    this.canvas.height = Math.max(1, Math.round(box.height * ratio));
  }

  private burst(x: number, y: number, color: RGB, count: number, speed: number, size = 4, weight = 260) {
    if (this.particles.length > 500) return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random() * 0.7);
      const span = 0.45 + Math.random() * 0.7;
      this.particles.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: span, span,
        size: size * (0.5 + Math.random()), color, weight,
      });
    }
  }
  react(e: GameEvent) {
    const tint = e.who === 1 ? MIST : EMBER;
    if (e.type === "jump") {
      this.squash[e.who!] = 0.3;
      this.burst(e.x, e.y + RADIUS, tint, 6, 110, 3);
    } else if (e.type === "land") {
      this.squash[e.who!] = -0.38 * (e.power ?? 0.5);
      this.burst(e.x, e.y, [190, 205, 240], 7, 130, 3);
    } else if (e.type === "grip") {
      this.burst(e.x, e.y, tint, 9, 120, 3, 0);
    } else if (e.type === "release") this.pluck = Math.max(this.pluck, e.power ?? 0);
    else if (e.type === "star") this.burst(e.x, e.y, GOLD, 16, 230);
    else if (e.type === "flower") this.burst(e.x, e.y - 18, PETALS[(e.x | 0) % 4], 3, 70, 3, 40);
    else if (e.type === "lamp") this.burst(e.x, e.y, GOLD, 44, 360, 5, 90);
    else if (e.type === "link") {
      this.pluck = 1;
      this.sag.ready = false;
      this.burst(e.x, e.y, [255, 255, 255], 26, 260, 4, 0);
    } else if (e.type === "snap") {
      this.shake = 1;
      this.burst(e.x, e.y, EMBER, 18, 420);
      this.burst(e.x, e.y, MIST, 18, 420);
    } else if (e.type === "hit") this.shake = Math.max(this.shake, 0.7);
    else if (e.type === "shade") {
      this.pluck = 1;
      this.burst(e.x, e.y, [170, 120, 240], 34, 330, 6, 0);
      this.burst(e.x, e.y, GOLD, 14, 220);
    } else if (e.type === "respawn") {
      this.sag.ready = false;
      this.burst(e.x, e.y, [255, 255, 255], 22, 220, 4, 0);
    } else if (e.type === "win") this.flash = 1;
  }

  draw(w: World, dt: number, lead = 0) {
    const c = this.c;
    const { width, height } = this.canvas;
    this.clock += dt;
    const ease = (rate: number) => 1 - Math.exp(-rate * dt);
    const lights = w.lights.map((l) => ({
      ...l, x: l.x + (l.hold ? 0 : l.vx * lead), y: l.y + (l.hold ? 0 : l.vy * lead),
    }));
    const [a, b] = lights;
    this.dawn += ((w.won ? 1 : (w.lamps.filter(Boolean).length / w.lamps.length) * 0.72) - this.dawn) * ease(w.won ? 0.7 : 1.4);
    if (w.won) this.opened += (1 - this.opened) * ease(0.8);
    this.shake = Math.max(0, this.shake - dt * 2.6);
    this.flash = Math.max(0, this.flash - dt * 0.7);
    this.pluck *= Math.exp(-3.4 * dt);

    // Camera: frame both lights, with a little room ahead of them.
    const aspect = width / height, vw = Math.max(VIEW.w, VIEW.h * aspect), vh = vw / aspect;
    const zoomTo = this.title ? 1.06 : clamp(Math.min(vw / (Math.abs(a.x - b.x) + 760), vh / (Math.abs(a.y - b.y) + 520)), 0.5, 1.06);
    const ahead = clamp((a.vx + b.vx) * 0.16, -110, 110);
    if (!this.cam.ready) Object.assign(this.cam, { x: (a.x + b.x) / 2 - (this.title ? vw * 0.25 : 0), y: (a.y + b.y) / 2 - 60, zoom: zoomTo, ready: true });
    this.cam.zoom += (zoomTo - this.cam.zoom) * ease(2.2);
    const half = vw / 2 / this.cam.zoom;
    const xTo = this.title ? (a.x + b.x) / 2 - vw * 0.25 : clamp((a.x + b.x) / 2 + ahead, half + 10, 8000 - half);
    const yTo = Math.min((a.y + b.y) / 2 - (w.won ? 170 : 70), 1010 - vh / 2 / this.cam.zoom);
    this.cam.x += (xTo - this.cam.x) * ease(3.6);
    this.cam.y += (yTo - this.cam.y) * ease(3.2);
    const scale = (width / vw) * this.cam.zoom;
    const jolt = this.calm ? 0 : this.shake * this.shake * 12;
    const view = {
      x: this.cam.x + Math.sin(this.clock * 71) * jolt,
      y: this.cam.y + Math.cos(this.clock * 83) * jolt,
      left: this.cam.x - half - 140, right: this.cam.x + half + 140,
    };

    c.setTransform(1, 0, 0, 1, 0, 0);
    this.sky(width, height);
    c.setTransform(scale, 0, 0, scale, width / 2 - view.x * scale, height / 2 - view.y * scale);
    this.props(w, view, dt);
    this.solids(w, view);
    this.plants(w, view, dt);
    if (!this.title && !w.won) this.signs(a, b);
    this.stars(w, view);
    this.shades(w, dt);
    this.thread(w, a, b, dt);
    lights.forEach((l, i) => this.light(l, i, w, dt));
    this.dust(dt, view);
    this.guide(w, a, b);

    c.setTransform(1, 0, 0, 1, 0, 0);
    const shadow = c.createRadialGradient(width / 2, height / 2, height * 0.45, width / 2, height / 2, width * 0.66);
    shadow.addColorStop(0, "rgba(4,6,20,0)");
    shadow.addColorStop(1, `rgba(4,6,20,${0.55 - this.dawn * 0.3})`);
    c.fillStyle = shadow;
    c.fillRect(0, 0, width, height);
    if (w.fading > 0) {
      c.fillStyle = `rgba(6,8,24,${clamp(1.15 - w.fading / 0.7)})`;
      c.fillRect(0, 0, width, height);
    }
    if (this.flash > 0) {
      c.fillStyle = `rgba(255,244,214,${this.flash * (this.calm ? 0.25 : 0.7)})`;
      c.fillRect(0, 0, width, height);
    }
  }

  private glow(sprite: HTMLCanvasElement, x: number, y: number, r: number, alpha: number) {
    const c = this.c;
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = clamp(alpha);
    c.drawImage(sprite, x - r, y - r, r * 2, r * 2);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }

  private sky(width: number, height: number) {
    const c = this.c, d = this.dawn, u = height / 900;
    const g = c.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, css(mix([9, 12, 38], [38, 50, 112], d)));
    g.addColorStop(0.55, css(mix([24, 30, 72], [104, 92, 158], d)));
    g.addColorStop(1, css(mix([38, 44, 92], [248, 160, 140], d)));
    c.fillStyle = g;
    c.fillRect(0, 0, width, height);
    for (let i = 0; i < 110; i++) {
      const x = (((noise(i) * 2200 - this.cam.x * 0.03) % 2200) + 2200) % 2200;
      const twinkle = 0.35 + 0.35 * Math.sin(this.clock * (0.6 + noise(i + 9)) + i);
      c.fillStyle = `rgba(226,234,255,${twinkle * (1 - d * 0.55)})`;
      const s = (1 + noise(i + 40) * 1.7) * u;
      c.fillRect((x - 100) * u * (width / height / 1.6), noise(i + 80) * 560 * u, s, s);
    }
    this.moon(width * 0.73 + (width * 0.5 - width * 0.73) * this.opened, height * (0.27 + 0.03 * this.opened), (112 + 70 * this.opened) * u);
    for (let layer = 0; layer < 3; layer++) {
      const depth = [0.08, 0.17, 0.3][layer];
      const base = [mix([26, 32, 78], [120, 96, 160], d), mix([19, 24, 62], [82, 74, 136], d), mix([13, 17, 48], [50, 52, 106], d)][layer];
      const drop = (this.cam.y - 480) * depth * 0.5;
      c.fillStyle = css(base);
      c.beginPath();
      c.moveTo(0, height);
      for (let px = 0; px <= width + 24 * u; px += 24 * u) {
        const x = px / u + this.cam.x * depth;
        const y = 560 + layer * 92 - drop
          - Math.sin(x * 0.0031 + layer * 2.1) * (74 - layer * 14)
          - Math.sin(x * 0.0083 + layer * 4) * 27 - Math.sin(x * 0.021 + layer) * 7;
        c.lineTo(px, y * u);
      }
      c.lineTo(width, height);
      c.fill();
    }
  }

  private moon(x: number, y: number, r: number) {
    const c = this.c, breath = Math.sin(this.clock * 0.9) * (1 - this.opened);
    const lit = 0.3 + 0.7 * this.dawn;
    this.glow(this.glows.gold, x, y, r * (2.5 + this.opened * 1.2), 0.18 + this.dawn * 0.4);
    c.save();
    c.translate(x, y + breath * r * 0.02);
    c.rotate(-0.12 * (1 - this.opened));
    const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    g.addColorStop(0, css(mix([170, 178, 220], [255, 250, 226], lit)));
    g.addColorStop(1, css(mix([88, 96, 152], [255, 212, 146], lit)));
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = css(mix([82, 90, 146], [236, 184, 122], lit), 0.35);
    for (const [cx, cy, cr] of [[-0.52, -0.42, 0.15], [0.5, -0.56, 0.1], [0.66, 0.3, 0.13], [-0.3, 0.68, 0.11]]) {
      c.beginPath();
      c.arc(cx * r, cy * r, cr * r, 0, Math.PI * 2);
      c.fill();
    }
    const ink = css(mix([44, 48, 100], [98, 62, 70], lit));
    c.strokeStyle = c.fillStyle = ink;
    c.lineWidth = r * 0.045;
    c.lineCap = "round";
    for (const side of [-1, 1]) {
      c.beginPath();
      if (this.opened < 0.35) c.arc(side * r * 0.32, -r * 0.03, r * 0.13, 0.15 * Math.PI, 0.85 * Math.PI);
      else c.ellipse(side * r * 0.32, r * 0.03, r * 0.085, r * 0.13 * clamp((this.opened - 0.3) * 2), 0, 0, Math.PI * 2);
      if (this.opened < 0.35) c.stroke();
      else c.fill();
    }
    c.beginPath();
    c.arc(0, r * 0.24, r * (0.09 + 0.12 * this.opened), 0.12 * Math.PI, 0.88 * Math.PI);
    c.stroke();
    c.fillStyle = `rgba(255,140,140,${0.16 + this.opened * 0.25})`;
    for (const side of [-1, 1]) {
      c.beginPath();
      c.arc(side * r * 0.55, r * 0.26, r * 0.12, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
    if (this.opened < 0.2) {
      c.fillStyle = "rgba(226,232,255,.6)";
      for (let i = 0; i < 3; i++) {
        const t = (this.clock * 0.22 + i / 3) % 1;
        c.globalAlpha = Math.sin(t * Math.PI) * 0.7;
        c.font = `600 ${r * (0.16 + t * 0.16)}px "Inter Variable", sans-serif`;
        c.fillText("z", x + r * (0.72 + t * 0.5), y - r * (0.62 + t * 0.7));
      }
      c.globalAlpha = 1;
    }
  }

  private props(w: World, view: { left: number; right: number }, dt: number) {
    const c = this.c;
    const hang = (p: { x: number; y: number }, held: boolean, handle: boolean) => {
      if (p.x < view.left || p.x > view.right) return;
      const swing = Math.sin(this.clock * 0.8 + p.x) * 4;
      const string = c.createLinearGradient(0, p.y - 420, 0, p.y);
      string.addColorStop(0, "rgba(210,220,255,0)");
      string.addColorStop(1, "rgba(210,220,255,.42)");
      c.strokeStyle = string;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(p.x, p.y - 420);
      c.lineTo(p.x + swing * 0.3, p.y - 26);
      c.stroke();
      this.glow(this.glows.gold, p.x, p.y, held ? 160 : 120, held ? 0.55 : 0.36 + Math.sin(this.clock * 1.6 + p.x) * 0.06);
      c.save();
      c.translate(p.x + swing * 0.3, p.y);
      if (handle) {
        c.strokeStyle = css(held ? [255, 246, 214] : [240, 198, 120]);
        c.lineWidth = 7;
        c.beginPath();
        c.arc(0, 0, 21, 0, Math.PI * 2);
        c.stroke();
      } else {
        const g = c.createLinearGradient(0, -26, 0, 26);
        g.addColorStop(0, held ? "#fff3c9" : "#f6cf84");
        g.addColorStop(1, held ? "#ffbe6a" : "#d98855");
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(0, 0, 25, 27, 0, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = "#7b4a3d55";
        c.lineWidth = 1.6;
        for (const k of [0.4, 0.8]) {
          c.beginPath();
          c.ellipse(0, 0, 25 * k, 27, 0, 0, Math.PI * 2);
          c.stroke();
        }
        c.fillStyle = "#3a2b46";
        c.fillRect(-11, -30, 22, 6);
        c.fillRect(-9, 24, 18, 5);
      }
      c.restore();
    };
    const held = (kind: string, ref: number) => w.lights.some((l) => l.hold?.kind === kind && l.hold.ref === ref);
    level.lanterns.forEach((p, i) => hang(p, held("lantern", i), false));
    level.handles.forEach((p, i) => hang(p, held("handle", i), true));

    level.checkpoints.forEach((p, i) => {
      this.lamp[i] += ((w.lamps[i] ? 1 : 0) - this.lamp[i]) * (1 - Math.exp(-4 * dt));
      if (p.x < view.left || p.x > view.right) return;
      const t = this.lamp[i];
      this.glow(this.glows.gold, p.x, p.y - 96, 90 + t * 260, 0.08 + t * 0.62);
      c.strokeStyle = css(mix([58, 66, 116], [116, 92, 122], t));
      c.lineWidth = 7;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.quadraticCurveTo(p.x - 7, p.y - 50, p.x, p.y - 82);
      c.stroke();
      // A closed bud that opens around its lamp.
      for (const k of [-1, 1]) {
        c.fillStyle = css(mix([74, 84, 140], [255, 158, 142], t));
        c.beginPath();
        c.ellipse(p.x + k * (6 + t * 13), p.y - 92 + t * 5, 10, 21, k * (0.12 + t * 0.7), 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = css(mix([104, 114, 170], [255, 240, 190], t));
      c.beginPath();
      c.arc(p.x, p.y - 97, 8 + t * 6, 0, Math.PI * 2);
      c.fill();
    });
  }

  private solids(w: World, view: { left: number; right: number }) {
    const c = this.c, d = this.dawn;
    level.solids.forEach((s, i) => {
      const { x, y } = w.solids[i];
      if (x + s.w < view.left || x > view.right) return;
      const g = c.createLinearGradient(0, y, 0, y + Math.min(520, s.h));
      g.addColorStop(0, css(mix([48, 58, 116], [92, 86, 150], d)));
      g.addColorStop(s.move ? 1 : 0.35, css(mix([26, 32, 74], [54, 54, 108], d)));
      if (!s.move) g.addColorStop(1, css(mix([11, 14, 40], [28, 30, 72], d)));
      c.fillStyle = g;
      c.beginPath();
      c.roundRect(x, y, s.w, s.h, s.move ? 17 : [14, 14, 0, 0]);
      c.fill();
      c.fillStyle = css(mix([84, 100, 168], [150, 168, 200], d));
      c.beginPath();
      c.roundRect(x, y, s.w, 9, [9, 9, 3, 3]);
      c.fill();
      if (s.move) {
        this.glow(this.glows.mist, x + s.w / 2, y + s.h, 90, 0.35);
        return;
      }
      // Pebbles give the large faces some scale.
      c.fillStyle = "rgba(180,196,255,.055)";
      for (let n = 0; n < s.w / 55; n++) {
        const px = x + 20 + noise(n + s.x) * (s.w - 40), py = y + 40 + noise(n + s.x + 7) * Math.min(440, s.h - 60);
        c.beginPath();
        c.ellipse(px, py, 7 + noise(n) * 16, 5 + noise(n + 3) * 9, 0.3, 0, Math.PI * 2);
        c.fill();
      }
    });
  }

  private plants(w: World, view: { left: number; right: number }, dt: number) {
    const c = this.c;
    flowers.forEach((p, i) => {
      if ((w.flowers[i] || (w.won && this.opened > noise(i) * 0.8)) && this.bloom[i] < 1) this.bloom[i] = Math.min(1, this.bloom[i] + dt * 1.9);
      if (p.x < view.left || p.x > view.right) return;
      const raw = this.bloom[i];
      // A small overshoot makes each flower pop open.
      const t = raw === 1 ? 1 : 1 - (1 - raw) ** 3 + Math.sin(raw * Math.PI) * 0.18;
      const tall = 20 + noise(i) * 27, lean = Math.sin(this.clock * 1.3 + i) * (2 + 3 * t) + (noise(i + 5) - 0.5) * 9;
      const hx = p.x + lean, hy = p.y - tall * (0.62 + 0.38 * t);
      const petal = PETALS[i % 4];
      if (raw > 0) {
        c.fillStyle = `rgba(122,220,178,${0.5 * raw})`;
        c.beginPath();
        c.ellipse(p.x, p.y + 4, 27 * raw, 5, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.strokeStyle = css(mix([66, 78, 138], [104, 206, 158], t));
      c.lineWidth = 3;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.quadraticCurveTo(p.x, p.y - tall * 0.5, hx, hy);
      c.stroke();
      if (i % 3 === 0) {
        c.beginPath();
        c.moveTo(p.x - 7, p.y);
        c.quadraticCurveTo(p.x - 8, p.y - 11, p.x - 13 - 4 * t, p.y - 15);
        c.stroke();
      }
      c.fillStyle = css(mix([92, 104, 166], petal, t));
      if (t < 0.25) {
        c.beginPath();
        c.ellipse(hx, hy, 4, 7, 0, 0, Math.PI * 2);
        c.fill();
      } else {
        for (let k = 0; k < 5; k++) {
          const angle = (k / 5) * Math.PI * 2 + i;
          c.beginPath();
          c.arc(hx + Math.cos(angle) * 6.5 * t, hy + Math.sin(angle) * 6.5 * t, 5 * t, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = "#fff6cf";
        c.beginPath();
        c.arc(hx, hy, 3.6 * t, 0, Math.PI * 2);
        c.fill();
      }
    });
  }

  private signs(a: { x: number }, b: { x: number }) {
    const c = this.c;
    c.textAlign = "center";
    for (const s of level.signs) {
      const near = Math.min(Math.abs(a.x - s.x), Math.abs(b.x - s.x));
      const alpha = clamp((560 - near) / 200);
      if (!alpha) continue;
      c.font = '600 27px "Inter Variable", sans-serif';
      c.fillStyle = `rgba(8,11,36,${alpha * 0.55})`;
      c.fillText(s.text, s.x, s.y + 2);
      c.fillStyle = `rgba(240,244,255,${alpha * 0.95})`;
      c.fillText(s.text, s.x, s.y);
    }
    c.textAlign = "left";
  }

  private stars(w: World, view: { left: number; right: number }) {
    const c = this.c;
    level.stars.forEach((p, i) => {
      if (w.stars[i] || p.x < view.left || p.x > view.right) return;
      const y = p.y + Math.sin(this.clock * 2 + i) * 5;
      this.glow(this.glows.gold, p.x, y, 46, 0.55);
      c.save();
      c.translate(p.x, y);
      c.rotate(Math.sin(this.clock + i) * 0.25);
      c.fillStyle = "#ffe9a6";
      c.beginPath();
      for (let k = 0; k < 10; k++) {
        const r = k % 2 ? 6 : 13, t = (k / 10) * Math.PI * 2 - Math.PI / 2;
        c.lineTo(Math.cos(t) * r, Math.sin(t) * r);
      }
      c.closePath();
      c.lineJoin = "round";
      c.lineWidth = 4;
      c.strokeStyle = "#ffe9a6";
      c.stroke();
      c.fill();
      c.restore();
    });
  }

  private shades(w: World, dt: number) {
    const c = this.c;
    w.shades.forEach((s, i) => {
      if (s.gone) return;
      this.glow(this.glows.shade, s.x, s.y, 105, 0.5);
      if (Math.random() < dt * 14)
        this.particles.push({ x: s.x + (Math.random() - 0.5) * 40, y: s.y - 10, vx: 0, vy: -45, life: 0.8, span: 0.8, size: 8, color: [58, 34, 96], weight: -40 });
      c.fillStyle = "#170d2c";
      c.strokeStyle = "#8a5cd0";
      c.lineWidth = 2.5;
      c.beginPath();
      for (let k = 0; k <= 26; k++) {
        const t = (k / 26) * Math.PI * 2;
        const r = SHADE + Math.sin(t * 5 + this.clock * 5 + i) * 3.4 + (Math.sin(t) < -0.3 ? Math.sin(t * 9 + this.clock * 7) * 5 : 0);
        c.lineTo(s.x + Math.cos(t) * r, s.y + Math.sin(t) * r);
      }
      c.fill();
      c.stroke();
      const look = clamp(((w.lights[0].x + w.lights[1].x) / 2 - s.x) / 200, -1, 1) * 6;
      c.fillStyle = "#e8d9ff";
      for (const side of [-1, 1]) {
        c.beginPath();
        c.ellipse(s.x + side * 11 + look, s.y - 5, 5, 8, side * 0.35, 0, Math.PI * 2);
        c.fill();
      }
    });
  }

  private thread(w: World, a: { x: number; y: number }, b: { x: number; y: number }, dt: number) {
    const c = this.c;
    if (!w.linked) return;
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const slack = Math.sqrt(Math.max(0, w.rest * w.rest - d * d)) * 0.62;
    const s = this.sag;
    if (!s.ready) Object.assign(s, { x: middle.x, y: middle.y + slack, vx: 0, vy: 0, ready: true });
    const time = Math.min(dt, 1 / 30);
    s.vx += ((middle.x - s.x) * 190 - s.vx * 13) * time;
    s.vy += ((middle.y + slack - s.y) * 190 - s.vy * 13) * time;
    s.x += s.vx * time;
    s.y += s.vy * time;
    const nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d;
    const tremble = this.pluck * 15 + clamp(w.tension - 0.45) * 13;
    const points = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24, u = 1 - t;
      const wave = Math.sin(t * Math.PI * 3) * Math.sin(this.clock * 62) * tremble;
      return {
        x: u * u * a.x + 2 * u * t * s.x + t * t * b.x + nx * wave,
        y: u * u * a.y + 2 * u * t * s.y + t * t * b.y + ny * wave,
      };
    });
    const danger = clamp((w.tension - 0.5) * 2);
    const g = c.createLinearGradient(a.x, a.y, b.x + 0.01, b.y);
    const hot: RGB = [255, 96, 92];
    g.addColorStop(0, css(mix(EMBER, hot, danger)));
    g.addColorStop(0.5, css(mix([255, 246, 226], hot, danger * 0.6)));
    g.addColorStop(1, css(mix(MIST, hot, danger)));
    c.strokeStyle = g;
    c.lineCap = c.lineJoin = "round";
    c.globalCompositeOperation = "lighter";
    for (const [size, alpha] of [[15, 0.13], [7, 0.3], [Math.max(2, 4 - w.tension * 2.4), 1]]) {
      c.globalAlpha = alpha;
      c.lineWidth = size;
      c.beginPath();
      points.forEach((p) => c.lineTo(p.x, p.y));
      c.stroke();
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }

  private light(l: World["lights"][number], i: number, w: World, dt: number) {
    const c = this.c, tint = i ? MIST : EMBER, r = RADIUS;
    this.glow(i ? this.glows.mist : this.glows.ember, l.x, l.y, w.linked ? 175 : 112, w.linked ? 0.62 : 0.4);
    this.squash[i] *= Math.exp(-9 * dt);
    const fast = clamp(Math.abs(l.vy) / 1400, 0, 0.18);
    const sy = 1 + this.squash[i] + fast + Math.sin(this.clock * 3.2 + i * 2) * 0.02, sx = 1 / sy;
    const blinking = (this.clock + i * 1.7) % 3.6 < 0.13;
    c.save();
    c.translate(l.x, l.y + r);
    c.scale(sx, sy);
    c.translate(0, -r);
    const drag = clamp(-l.vx / 600, -0.8, 0.8), flick = Math.sin(this.clock * 9 + i) * 0.08;
    c.fillStyle = css(mix(tint, [255, 255, 255], 0.18));
    if (i === 0) {
      // Braise carries a flame…
      c.beginPath();
      c.moveTo(-11, -13);
      c.quadraticCurveTo(-9 + drag * 9, -30, (drag + flick) * 22, -42);
      c.quadraticCurveTo(8 + drag * 7, -28, 11, -13);
      c.fill();
    } else {
      // …and Brume a young shoot.
      c.strokeStyle = c.fillStyle;
      c.lineWidth = 3.4;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(0, -16);
      c.quadraticCurveTo(drag * 5, -26, drag * 13, -31);
      c.stroke();
      for (const side of [-1, 1]) {
        c.beginPath();
        c.ellipse(drag * 13 + side * 9, -35 - side * drag * 3, 10, 5.4, side * (-0.45 + flick) + drag * 0.4, 0, Math.PI * 2);
        c.fill();
      }
    }
    const body = c.createRadialGradient(-6, -8, 2, 0, 0, r + 1);
    body.addColorStop(0, "#fffef6");
    body.addColorStop(0.5, css(mix(tint, [255, 255, 255], 0.5)));
    body.addColorStop(1, css(tint));
    c.fillStyle = body;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();
    const look = l.face * 5.4, up = clamp(l.vy / 260, -3, 3);
    c.fillStyle = c.strokeStyle = "#2b2143";
    c.lineWidth = 2.4;
    c.lineCap = "round";
    for (const side of [-1, 1]) {
      const x = look + side * 5.7, y = -2 + up;
      c.beginPath();
      if (l.stun > 0) {
        c.moveTo(x - 3, y - 3); c.lineTo(x + 3, y + 3);
        c.moveTo(x + 3, y - 3); c.lineTo(x - 3, y + 3);
        c.stroke();
      } else if (blinking || w.won) {
        c.arc(x, y + 1, 3, Math.PI * 1.1, Math.PI * 1.9);
        c.stroke();
      } else {
        c.ellipse(x, y, 2.6, 4.3, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
    // An effort shows on the face, a comfortable thread leaves a smile.
    c.beginPath();
    if (w.tension > 0.28) c.arc(look, 10 + up, 3, Math.PI * 1.1, Math.PI * 1.9);
    else c.arc(look, 4 + up, 3.4, Math.PI * 0.15, Math.PI * 0.85);
    c.stroke();
    if (l.hold) {
      c.strokeStyle = css(tint, 0.85);
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(0, 0, r + 7, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }

  private guide(w: World, a: { x: number; y: number }, b: { x: number; y: number }) {
    if (w.linked || w.fading > 0) return;
    const c = this.c, left = clamp(w.rejoin / REJOIN_TIME);
    c.setLineDash([4, 14]);
    c.lineDashOffset = -this.clock * 40;
    c.lineCap = "round";
    c.lineWidth = 3;
    c.strokeStyle = "rgba(255,255,255,.55)";
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.stroke();
    c.setLineDash([]);
    [a, b].forEach((l, i) => {
      c.strokeStyle = "rgba(255,255,255,.16)";
      c.lineWidth = 5;
      c.beginPath();
      c.arc(l.x, l.y, 36, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = left < 0.35 ? "#ff7d74" : css(i ? MIST : EMBER);
      c.beginPath();
      c.arc(l.x, l.y, 36, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left);
      c.stroke();
    });
  }

  private dust(dt: number, view: { left: number; right: number }) {
    const c = this.c;
    if (this.particles.length < 260 && Math.random() < dt * 9)
      this.particles.push({
        x: view.left + Math.random() * (view.right - view.left), y: this.cam.y + (Math.random() - 0.4) * 700,
        vx: (Math.random() - 0.5) * 22, vy: -14 - Math.random() * 18, life: 5, span: 5, size: 2.4,
        color: this.dawn > 0.4 ? GOLD : [170, 200, 255], weight: 0,
      });
    this.particles = this.particles.filter((p) => (p.life -= dt) > 0);
    for (const p of this.particles) {
      p.vy += p.weight * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const t = p.life / p.span;
      c.fillStyle = css(p.color, Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.5) * 0.9);
      c.beginPath();
      c.arc(p.x, p.y, p.size * (0.4 + 0.6 * t), 0, Math.PI * 2);
      c.fill();
    }
  }
}
