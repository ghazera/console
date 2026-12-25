import { RADIUS, REJOIN_TIME, SHADE, levelOf, type GameEvent, type World } from "./engine";
import { PALETTES, backdrop, foreground, type Frame } from "./backdrop";
import { guardian, nova, stopped, strength } from "./guardians";
import { carrying, hangings, hint, keycap, lamps, machinery, plants, solids, type Keys, type View } from "./props";
import { Brush, EMBER, GOLD, MIST, TINTS, VIOLET, WHITE, clamp, css, mix, type RGB } from "./paint";

// Everything here is presentation: nothing feeds back into the simulation.
const VIEW = { w: 1600, h: 900 };
interface Particle {
  x: number; y: number; vx: number; vy: number;
  life: number; span: number; size: number; color: RGB; weight: number; petal?: boolean;
}
interface Wave { x: number; y: number; life: number; span: number; size: number; color: RGB; width: number }

export class Scene {
  private c: CanvasRenderingContext2D;
  private b: Brush;
  private canvas: HTMLCanvasElement;
  private soft = document.createElement("canvas");
  private particles: Particle[] = [];
  private waves: Wave[] = [];
  private trails: { x: number; y: number }[][] = [[], []];
  private bloom: number[] = [];
  private lamp: number[] = [];
  private squash = [0, 0];
  private sag = { x: 0, y: 0, vx: 0, vy: 0, ready: false };
  private pluck = 0;
  private shake = 0;
  private dawn = 0;
  private opened = 0;
  private flash = 0;
  private wound = 0;
  private freed = 0;
  private punch = 0;
  private clock = 0;
  private world: World | null = null;
  private cam = { x: 700, y: 480, zoom: 1, ready: false };
  /** Frame pacing: soft bloom, then resolution, give way on slow machines. */
  private pace = { average: 1 / 60, wait: 1.5, detail: 2 };
  calm: boolean;
  /** Leave room for the title panel and keep the lights visible beside it. */
  title = false;
  keys: [Keys, Keys] = [{ jump: "", grip: "" }, { jump: "", grip: "" }];

  constructor(canvas: HTMLCanvasElement, calm: boolean) {
    this.canvas = canvas;
    this.c = canvas.getContext("2d", { alpha: false })!;
    this.b = new Brush(this.c);
    this.calm = calm;
  }
  resize() {
    // A 4K television does not need four times the fill cost for soft shapes.
    const box = this.canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 1920 / Math.max(1, box.width), 1200 / Math.max(1, box.height))
      * (this.pace.detail ? 1 : 0.7);
    this.canvas.width = Math.max(1, Math.round(box.width * ratio));
    this.canvas.height = Math.max(1, Math.round(box.height * ratio));
    this.soft.width = Math.max(1, this.canvas.width >> 3);
    this.soft.height = Math.max(1, this.canvas.height >> 3);
  }
  private load(w: World) {
    this.world = w;
    this.bloom = w.flowers.map(() => 0);
    this.lamp = w.lamps.map(() => 0);
    this.particles = [];
    this.waves = [];
    this.trails = [[], []];
    this.sag.ready = this.cam.ready = false;
    this.dawn = this.opened = this.flash = this.wound = this.freed = this.shake = 0;
  }

  private burst(x: number, y: number, color: RGB, count: number, speed: number, size = 4, weight = 260, petal = false) {
    if (this.particles.length > 520) return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random() * 0.7);
      const span = (petal ? 1.1 : 0.45) + Math.random() * 0.7;
      this.particles.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: span, span,
        size: size * (0.5 + Math.random()), color, weight, petal,
      });
    }
  }
  private wave(x: number, y: number, color: RGB, size: number, span = 0.6, width = 6) {
    this.waves.push({ x, y, color, size, span, life: span, width });
  }
  react(e: GameEvent) {
    const { x, y, type } = e, tint = TINTS[e.who === 1 ? 1 : 0];
    const petals = this.world ? PALETTES[levelOf(this.world).biome].petals : [GOLD];
    if (type === "jump") {
      this.squash[e.who!] = 0.3;
      this.burst(x, y + RADIUS, tint, 6, 110, 3);
    } else if (type === "land") {
      this.squash[e.who!] = -0.38 * (e.power ?? 0.5);
      this.burst(x, y, [190, 205, 240], 7, 130, 3);
    } else if (type === "grip") {
      this.burst(x, y, tint, 9, 120, 3, 0);
      this.wave(x, y, tint, 44, 0.3, 4);
    } else if (type === "release") this.pluck = Math.max(this.pluck, e.power ?? 0);
    else if (type === "star") {
      this.burst(x, y, GOLD, 16, 240);
      this.wave(x, y, GOLD, 74, 0.45, 5);
    } else if (type === "flower") this.burst(x, y - 18, petals[(x | 0) % petals.length], 2, 80, 4, 30, true);
    else if (type === "lamp") {
      this.burst(x, y, GOLD, 30, 360, 5, 90);
      this.burst(x, y, petals[0], 16, 260, 6, 60, true);
      this.wave(x, y, GOLD, 300, 0.9, 9);
    } else if (type === "link") {
      this.pluck = 1;
      this.sag.ready = false;
      this.burst(x, y, WHITE, 26, 260, 4, 0);
      this.wave(x, y, WHITE, 150, 0.5);
    } else if (type === "snap") {
      this.shake = Math.max(this.shake, 0.85);
      this.burst(x, y, EMBER, 18, 420);
      this.burst(x, y, MIST, 18, 420);
    } else if (type === "hit") {
      this.shake = Math.max(this.shake, 0.7);
      this.wave(x, y, [255, 110, 120], 120, 0.4, 7);
    } else if (type === "shade") {
      this.pluck = 1;
      this.burst(x, y, [170, 120, 240], 30, 330, 6, 0);
      this.burst(x, y, GOLD, 12, 220);
      this.wave(x, y, VIOLET, 130, 0.5);
    } else if (type === "respawn") {
      this.sag.ready = false;
      this.burst(x, y, WHITE, 22, 220, 4, 0);
      this.wave(x, y, WHITE, 160, 0.6);
    } else if (type === "plate" || type === "open") {
      this.wave(x, y, GOLD, type === "open" ? 200 : 70, 0.5, 5);
      if (type === "open") this.burst(x, y, GOLD, 18, 260, 4, 60);
    } else if (type === "close") this.burst(x, y, [190, 205, 240], 10, 140, 3);
    else if (type === "crystal") {
      this.burst(x, y, GOLD, 26, 330, 4, 40);
      this.wave(x, y, GOLD, 210, 0.7, 8);
    } else if (type === "dive") this.wave(x, y, [255, 130, 170], 200, 0.5);
    else if (type === "catch" || type === "bounce") {
      this.pluck = 1;
      this.shake = Math.max(this.shake, 0.55);
      this.burst(x, y, GOLD, 26, 420, 5, 100);
      this.wave(x, y, WHITE, 190, 0.45, 9);
    } else if (type === "escape" || type === "break" || type === "slam") {
      this.shake = Math.max(this.shake, type === "break" ? 0.45 : 0.75);
      this.burst(x, y - 10, [255, 170, 120], 22, 360, 5, 500);
      this.wave(x, y, [255, 170, 130], 150, 0.45);
    } else if (type === "hurt") {
      this.wound = this.punch = this.shake = 1;
      this.burst(x, y, WHITE, 40, 640, 7, 60);
      this.burst(x, y, petals[0], 40, 520, 8, 90, true);
      for (const [size, span] of [[260, 0.5], [520, 0.8], [900, 1.1]]) this.wave(x, y, GOLD, size, span, 12);
    } else if (type === "freeze") {
      this.wave(x, y, VIOLET, 260, 0.6, 9);
      this.wave(x, y, WHITE, 120, 0.4);
    } else if (type === "ray") {
      this.shake = Math.max(this.shake, 0.6);
      this.burst(x, y, [255, 90, 120], 22, 420, 6, 300);
    } else if (type === "nova") {
      this.shake = 1;
      this.wave(x, y, [255, 70, 110], 1300, 0.9, 20);
    } else if (type === "shield") {
      this.punch = 0.5;
      this.burst(x, y, GOLD, 40, 560, 5, 0);
      for (const size of [220, 520]) this.wave(x, y, GOLD, size, size / 700, 14);
    } else if (type === "calm") {
      this.flash = 0.8;
      this.punch = 1;
      for (const color of petals) this.burst(x, y, color, 26, 620, 8, 70, true);
      this.wave(x, y, GOLD, 1200, 1.4, 16);
    } else if (type === "win" && !this.world?.boss) this.flash = 1;
  }

  draw(w: World, dt: number, lead = 0) {
    if (this.world !== w) this.load(w);
    const c = this.c, level = levelOf(w), boss = w.boss;
    this.keepPace(dt);
    const { width, height } = this.canvas;
    this.clock = this.b.clock += dt;
    const ease = (rate: number) => 1 - Math.exp(-rate * dt);
    const lights = w.lights.map((l) => ({
      ...l, x: l.x + (l.hold || l.frozen > 0 ? 0 : l.vx * lead), y: l.y + (l.hold || l.frozen > 0 ? 0 : l.vy * lead),
    }));
    const [a, b] = lights, freed = boss?.mode === "calm" || (w.won && !!boss), over = w.won || freed;
    const progress = boss ? ((boss.max - boss.hp) / boss.max) * 0.35 : (w.lamps.filter(Boolean).length / (w.lamps.length || 1)) * 0.68;
    this.dawn += ((over ? 1 : progress) - this.dawn) * ease(over ? 0.8 : 1.4);
    if (over) this.opened += (1 - this.opened) * ease(0.8);
    if (freed) this.freed += (1 - this.freed) * ease(1.3);
    this.shake = Math.max(0, this.shake - dt * 2.4);
    this.flash = Math.max(0, this.flash - dt * 0.7);
    this.wound = Math.max(0, this.wound - dt * 1.3);
    this.punch *= Math.exp(-3.5 * dt);
    this.pluck *= Math.exp(-3.4 * dt);

    // Camera: frame both lights with a little room ahead, or the whole arena.
    const aspect = width / height, vw = Math.max(VIEW.w, VIEW.h * aspect), vh = vw / aspect;
    let zoomTo = clamp(Math.min(vw / (Math.abs(a.x - b.x) + 760), vh / (Math.abs(a.y - b.y) + 520)), 0.5, 1.06);
    if (this.title) zoomTo = 1.06;
    else if (boss) zoomTo = vw / (level.right - 80);
    const half = vw / 2 / this.cam.zoom, ahead = clamp((a.vx + b.vx) * 0.16, -110, 110);
    const inner = [half + 10, level.right - half];
    let xTo = inner[0] > inner[1] ? level.right / 2 : clamp((a.x + b.x) / 2 + ahead, inner[0], inner[1]);
    let yTo = Math.min((a.y + b.y) / 2 - (w.won ? 170 : 70), 1010 - vh / 2 / this.cam.zoom);
    if (this.title) xTo = (a.x + b.x) / 2 - vw * 0.25;
    else if (boss) {
      xTo = level.right / 2 + ((a.x + b.x) / 2 - level.right / 2) * 0.04;
      yTo = 835 - vh / 2 / zoomTo;
    }
    if (!this.cam.ready) Object.assign(this.cam, { x: xTo, y: yTo, zoom: zoomTo, ready: true });
    this.cam.zoom += (zoomTo - this.cam.zoom) * ease(2.2);
    this.cam.x += (xTo - this.cam.x) * ease(3.6);
    this.cam.y += (yTo - this.cam.y) * ease(3.2);
    const zoom = this.cam.zoom * (1 + (this.calm ? 0 : this.punch * 0.045));
    const scale = (width / vw) * zoom, jolt = this.calm ? 0 : this.shake * this.shake * 13;
    const eye = { x: this.cam.x + Math.sin(this.clock * 71) * jolt, y: this.cam.y + Math.cos(this.clock * 83) * jolt };
    const view: View = { left: this.cam.x - half - 140, right: this.cam.x + half + 140, dawn: this.dawn, title: this.title };
    const frame: Frame = { width, height, camX: this.cam.x, camY: this.cam.y, dawn: this.dawn, opened: this.opened };

    c.setTransform(1, 0, 0, 1, 0, 0);
    backdrop(this.b, level.biome, frame);
    c.setTransform(scale, 0, 0, scale, width / 2 - eye.x * scale, height / 2 - eye.y * scale);
    w.lamps.forEach((on, i) => { this.lamp[i] += ((on ? 1 : 0) - this.lamp[i]) * ease(4); });
    w.flowers.forEach((on, i) => {
      if ((on || (over && this.opened > ((i * 37) % 100) / 125)) && this.bloom[i] < 1) this.bloom[i] = Math.min(1, this.bloom[i] + dt * 1.9);
    });
    if (boss) guardian(this.b, w, boss, this.freed, this.wound);
    hangings(this.b, w, view);
    lamps(this.b, w, view, this.lamp);
    solids(this.b, w, view);
    plants(this.b, w, view, this.bloom);
    machinery(this.b, w, view);
    if (!this.title && !over) for (const h of level.hints) {
      const near = Math.min(Math.abs(a.x - h.x), Math.abs(b.x - h.x));
      const early = boss ? clamp(5 - w.time) * (boss.hp === boss.max ? 1 : 0) : clamp((470 - near) / 160);
      hint(this.b, h, early, this.keys);
    }
    this.stars(w, view);
    this.shades(w, dt);
    this.ribbons(lights, dt);
    this.thread(w, a, b, dt);
    lights.forEach((l, i) => {
      this.light(l, i, w, dt);
      stopped(this.b, l.x, l.y, l.frozen, i);
    });
    nova(this.b, w, lights);
    if (boss?.mode === "caught") lights.forEach((l, i) => {
      if (!l.hold) keycap(this.b, this.keys[i].grip, l.x, l.y - 74, i as 0 | 1, this.clock % 0.4 < 0.2);
    });
    this.dust(dt, view, PALETTES[level.biome].dust);
    this.guide(w, a, b);

    c.setTransform(1, 0, 0, 1, 0, 0);
    if (!boss) foreground(this.b, level.biome, frame);
    if (this.pace.detail > 1) {
      // Bright areas bleed softly into their surroundings.
      const soft = this.soft.getContext("2d")!;
      soft.globalCompositeOperation = "copy";
      soft.drawImage(this.canvas, 0, 0, this.soft.width, this.soft.height);
      soft.globalCompositeOperation = "multiply";
      soft.drawImage(this.soft, 0, 0);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.34;
      c.drawImage(this.soft, 0, 0, width, height);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
    }
    const shadow = c.createRadialGradient(width / 2, height / 2, height * 0.45, width / 2, height / 2, width * 0.66);
    shadow.addColorStop(0, "rgba(4,4,16,0)");
    shadow.addColorStop(1, `rgba(4,4,16,${0.58 - this.dawn * 0.36})`);
    c.fillStyle = shadow;
    c.fillRect(0, 0, width, height);
    if (boss && !this.title) strength(this.b, boss, width, height / 900);
    if (w.fading > 0) {
      // An iris closes on the pair instead of a cut to black.
      const t = clamp(w.fading / 0.7), x = width / 2 + ((a.x + b.x) / 2 - eye.x) * scale, y = height / 2 + ((a.y + b.y) / 2 - eye.y) * scale;
      c.fillStyle = "#05061a";
      c.beginPath();
      c.rect(0, 0, width, height);
      c.arc(clamp(x, 0, width), clamp(y, 0, height), Math.max(0, t * t * width), 0, Math.PI * 2, true);
      c.fill();
    }
    if (this.flash > 0) {
      c.fillStyle = `rgba(255,244,214,${this.flash * (this.calm ? 0.2 : 0.6)})`;
      c.fillRect(0, 0, width, height);
    }
  }
  private keepPace(dt: number) {
    const p = this.pace;
    p.average += (dt - p.average) * 0.03;
    p.wait -= dt;
    if (p.wait > 0 || p.detail === 0 || p.average < 1 / 46) return;
    p.detail--;
    p.wait = 3;
    if (!p.detail) this.resize();
  }

  private stars(w: World, view: View) {
    levelOf(w).stars.forEach((p, i) => {
      if (w.stars[i] || p.x < view.left || p.x > view.right) return;
      const y = p.y + Math.sin(this.clock * 2 + i) * 5;
      this.b.glow(GOLD, p.x, y, 52, 0.6 + 0.14 * Math.sin(this.clock * 3 + i * 2));
      this.b.star(p.x, y, 13, Math.sin(this.clock + i) * 0.25, "#ffe9a6");
    });
  }

  private shades(w: World, dt: number) {
    const c = this.c;
    w.shades.forEach((s, i) => {
      if (s.gone) return;
      this.b.glow(VIOLET, s.x, s.y, 105, 0.5);
      if (Math.random() < dt * 14)
        this.particles.push({ x: s.x + (Math.random() - 0.5) * 40, y: s.y - 10, vx: 0, vy: -45, life: 0.8, span: 0.8, size: 8, color: [58, 34, 96], weight: -40 });
      c.fillStyle = "#170d2c";
      c.strokeStyle = "#a274ea";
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
      for (const side of [-1, 1]) this.b.oval(s.x + side * 11 + look, s.y - 5, 5, 8, "#e8d9ff", side * 0.35);
    });
  }

  /** A short comet tail follows quick moves. */
  private ribbons(lights: { x: number; y: number }[], dt: number) {
    if (this.calm || dt <= 0) return;
    lights.forEach((l, i) => {
      const trail = this.trails[i];
      const last = trail[0];
      if (last && Math.hypot(last.x - l.x, last.y - l.y) > 200) trail.length = 0;
      trail.unshift({ x: l.x, y: l.y });
      if (trail.length > 16) trail.pop();
      const c = this.c;
      c.globalCompositeOperation = "lighter";
      for (let k = trail.length - 1; k > 0; k--) {
        const p = trail[k], n = trail[k - 1], t = 1 - k / 16;
        this.b.line([[p.x, p.y], [n.x, n.y]], css(TINTS[i], 0.2 * t), RADIUS * 1.7 * t);
      }
      c.globalCompositeOperation = "source-over";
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
    if (carrying(w)) for (let k = 0; k < 7; k++) {
      const p = points[Math.floor((((this.clock * 1.5 + k / 7) % 1) * 24))];
      this.b.glow(GOLD, p.x, p.y, 26, 0.5);
      this.b.disc(p.x, p.y, 3.5, "#fffbe8");
    }
  }

  private light(l: World["lights"][number], i: number, w: World, dt: number) {
    const c = this.c, tint = i ? MIST : EMBER, r = RADIUS;
    this.b.glow(tint, l.x, l.y, w.linked ? 175 : 112, w.linked ? 0.62 : 0.4);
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

  private dust(dt: number, view: View, color: RGB) {
    const c = this.c;
    if (this.particles.length < 260 && Math.random() < dt * 13)
      this.particles.push({
        x: view.left + Math.random() * (view.right - view.left), y: this.cam.y + (Math.random() - 0.4) * 700,
        vx: (Math.random() - 0.5) * 22, vy: -14 - Math.random() * 18, life: 5, span: 5, size: 2.6,
        color: this.dawn > 0.4 ? mix(color, GOLD, 0.6) : color, weight: 0,
      });
    this.particles = this.particles.filter((p) => (p.life -= dt) > 0);
    for (const p of this.particles) {
      p.vy += p.weight * dt;
      if (p.petal) {
        p.vx *= Math.exp(-2.2 * dt);
        p.vy *= Math.exp(-2.2 * dt);
        p.x += Math.sin(p.life * 6 + p.size) * 34 * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const t = p.life / p.span, alpha = Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.5) * 0.9;
      if (p.petal) this.b.oval(p.x, p.y, p.size, p.size * 0.55, css(p.color, alpha), p.life * 4 + p.size);
      else this.b.disc(p.x, p.y, p.size * (0.4 + 0.6 * t), css(p.color, alpha));
    }
    this.waves = this.waves.filter((v) => (v.life -= dt) > 0);
    c.globalCompositeOperation = "lighter";
    for (const v of this.waves) {
      const t = 1 - v.life / v.span;
      this.b.ring(v.x, v.y, v.size * (1 - (1 - t) ** 3), css(v.color, (1 - t) * 0.8), v.width * (1 - t) + 0.5);
    }
    c.globalCompositeOperation = "source-over";
  }
}
