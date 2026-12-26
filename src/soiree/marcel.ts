// Marcel: a flamingo on springs. He is told what to feel; how it looks is decided here.
import { abs, atan2, box, clamp, cos, disc, exp, floor, hypot, lerp, max, min, PI, random, Ressort, sin, smooth, TAU, type G } from "./pinceau";
import type { Mode } from "./textes";

export type Humeur = "calme" | "joie" | "choc" | "doute" | "tendre" | "fier" | "dort";
export type Geste = "salue" | "boit" | "tire" | "eau" | "montre" | "rit" | "hoquet" | "secoue" | "applaudit" | "tombe" | "pete" | "phone";
const DURE: Record<Geste, number> = { salue: 1.8, boit: 3.4, tire: 4.6, eau: 3.4, montre: 1.6, rit: 1.8, hoquet: 0.6, secoue: 0.8, applaudit: 1.8, tombe: 1e9, pete: 1.5, phone: 600 };
const ROSE = "#ff7d9f", VIF = "#ff5480", PALE = "#ffc2cf", OMBRE = "#d8406f", ENCRE = "#2b1230";
interface Fumee {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  age: number;
  life: number;
  ring?: boolean;
}
export class Marcel {
  mode: Mode = "verre";
  humeur: Humeur = "calme";
  /** 0: fresh. 1: gone. */
  niveau = 0;
  /** What he looks at, seen from him. */
  regard = { x: 400, y: -300 };
  /** How far the beak is open, from the voice. */
  voix = 0;
  /** Dances when the music does: beats a second, 0 for none. */
  tempo = 0;
  micro = true;
  private t = 0;
  private geste: Geste | null = null;
  private depuis = 0;
  private suite: Geste[] = [];
  /** Something exploded near him: 1, then it wears off. */
  suie = 0;
  private smoke: Fumee[] = [];
  private fume = 0;
  private clin = 2;
  private s = {
    hipY: new Ressort(0, 90, 0.5), lean: new Ressort(0, 60, 0.5), headX: new Ressort(0, 70, 0.48), headY: new Ressort(0, 80, 0.46), headR: new Ressort(0, 90, 0.5), beak: new Ressort(0, 600, 0.7), lid: new Ressort(0.1, 160, 0.9), brow: new Ressort(0, 160, 0.6), leg: new Ressort(1, 60, 0.7),
    ax: new Ressort(0, 90, 0.55), ay: new Ressort(0, 90, 0.55), bx: new Ressort(0, 90, 0.55), by: new Ressort(0, 90, 0.55), px: new Ressort(0, 200, 0.9), py: new Ressort(0, 200, 0.9), puff: new Ressort(0, 90, 0.7), fall: new Ressort(0, 26, 0.55), smile: new Ressort(0, 100, 0.8), wide: new Ressort(0, 120, 0.6),
  };
  /** Does something with his body, now or after what he is doing. */
  fait(g: Geste) {
    if (this.geste === "tombe") return;
    if (this.geste && this.geste !== "hoquet" && this.geste !== "secoue") this.suite.push(g);
    else [this.geste, this.depuis] = [g, 0];
  }
  releve() {
    this.geste = null;
    this.suite = [];
  }
  raccroche() {
    if (this.geste === "phone") this.geste = null;
  }
  /** Seconds of a gesture. */
  static dure = (g: Geste) => DURE[g];
  get occupe() {
    return this.geste;
  }
  step(dt: number) {
    const { s } = this, n = this.niveau, slow = this.mode === "nuage" ? 0.6 : 1;
    this.t += dt * lerp(1, 0.72, n) * slow;
    this.depuis += dt;
    if (this.geste && this.depuis > DURE[this.geste]) {
      this.geste = this.suite.shift() ?? null;
      this.depuis = 0;
    }
    const { t } = this, ge = this.geste, u = this.depuis, beat = this.tempo ? abs(sin(PI * t * this.tempo)) : 0, sway = sin(t * 1.1) * lerp(0.035, 0.16, n) + sin(t * 0.63 + 1) * 0.1 * n;
    // --- At rest, and by mood -----------------------------------------------------------------
    let hipY = sin(t * 2) * 4 - beat * 16, lean = sway, headX = sin(t * 0.9) * 9 + sway * 130, headY = sin(t * 2 + 0.6) * 5 - beat * 10, headR = sin(t * 0.7) * 0.05 + sway * 0.9, lid = lerp(0.12, 0.5, n), brow = 0, leg = sin(t * 0.21) > -0.75 ? 1 : 0, smile = 0.35, wide = 0;
    // Hands, seen from the shoulders: a holds the microphone, b does the talking.
    let ax = 118, ay = -128 + headY, bx = -138, by = -46 + cos(t * 1.3) * 6, puff = 0;
    if (this.mode === "nuage") lid = lerp(0.42, 0.66, n);
    if (this.humeur === "joie") [brow, smile, headY, wide] = [10, 1, headY - 14, 0.4];
    if (this.humeur === "choc") [brow, smile, headY, lid, headX, wide] = [18, -0.7, headY - 34, 0, headX - 24, 1];
    if (this.humeur === "doute") [brow, smile, headR, lid] = [-7, -0.25, headR + 0.2, lid + 0.22];
    if (this.humeur === "tendre") [brow, smile, headR, lid] = [6, 0.8, headR - 0.16, lid + 0.16];
    if (this.humeur === "fier") [brow, smile, headY, headR, lid] = [4, 0.7, headY - 24, headR - 0.14, lid + 0.3];
    if (this.humeur === "dort") [brow, smile, headY, headR, lid, leg] = [0, 0.1, 120 + sin(t * 1.4) * 8, 0.5, 1, 1];
    if (this.voix > 0.02) {
      headY -= this.voix * 16;
      headR += sin(t * 5.3) * 0.07 * (0.3 + this.voix);
      if (!ge) [bx, by] = [-120 + sin(t * 3.1) * 60, 6 + cos(t * 2.3) * 66];
    }
    if (ge === "salue") [bx, by, headR, smile] = [-150 + sin(u * 11) * 34, -150, headR + 0.12, 1];
    if (ge === "montre") [bx, by, headR] = [190, -34 - sin(u * 5) * 12, headR + 0.08];
    if (ge === "rit") [headY, headR, lid, smile, hipY] = [-26 + sin(u * 26) * 12, -0.3 + sin(u * 26) * 0.05, 0.8, 1, hipY + sin(u * 26) * 7];
    if (ge === "applaudit") [ax, ay, bx, by, smile] = [96 + sin(u * 22) * 26, -20, 64 - sin(u * 22) * 26, -16, 1];
    if (ge === "secoue") [headR, headX] = [sin(u * 42) * 0.4 * (1 - u), headX + sin(u * 42) * 30 * (1 - u)];
    // He lifts what must be lifted, and looks elsewhere.
    if (ge === "pete") [hipY, lean, headX, headY, headR, lid, brow, smile, wide, bx, by] = [-10 + sin(u * 60) * 5 * max(0, 1 - u), 0.3, 40, 30, -0.3, u > 0.8 ? 0.1 : 0.85, u > 0.8 ? 18 : -6, u > 0.8 ? 1 : -0.4, 2.2 * max(0, 1 - u), -150, 40];
    if (ge === "phone") [bx, by, headR, lid] = [this.head.x + 4, this.head.y + 366 - s.hipY.x, 0.22 + sin(t * 1.3) * 0.06, 0.3];
    if (ge === "hoquet") [hipY, headY, lid] = [u < 0.14 ? 46 : -34 * exp(-u * 5), u < 0.14 ? 30 : -70 * exp(-u * 5), 0];
    if (ge === "boit" || ge === "eau") {
      const up = u > 0.35 && u < 2.3;
      const m = this.mouth;
      if (up) [bx, by, headR, headX, headY, lid, smile] = [m.x + 62, m.y + 292 - s.hipY.x + 42, -0.42, -8, 66, 0.92, 0];
      else if (u >= 2.3) [headR, lid, brow, bx, by, smile] = [sin(u * 34) * 0.22 * max(0, 3 - u), 0.02, 16, -120, 30, 0.9];
      else [bx, by, headY] = [120, -30, 40];
    }
    if (ge === "tire") {
      const m = this.mouth;
      if (u < 0.7) [bx, by, headY] = [120, -70, 40];
      if (u >= 0.7 && u < 1.9) [bx, by, lid, puff, headR, smile] = [m.x + 42, m.y + 292 - s.hipY.x + 6, 0.72, (u - 0.7) / 1.2, -0.06, -0.2];
      if (u < 1.9) headY = 58;
      if (u >= 1.9 && u < 2.7) [bx, by, lid, puff, headY, brow] = [-60, 60, 0.08, 1.1, -30, 14];
      if (u >= 2.7) [lid, puff, headR, headY, smile, bx, by] = [0.9, 0, -0.4, -10, 1, -70, 80];
      if (u > 2.8 && u < 4.2 && (this.fume -= dt) < 0) {
        this.fume = 0.035;
        const m = this.mouth;
        this.smoke.push({ x: m.x, y: m.y, vx: 70 + random() * 80, vy: -90 - random() * 60, r: 9, age: 0, life: 2.6 + random() });
      }
      if (u > 3.6 && !this.smoke.some((f) => f.ring && f.age < 1.2)) this.smoke.push({ x: this.mouth.x, y: this.mouth.y, vx: 74, vy: -66, r: 12, age: 0, life: 4, ring: true });
    }
    // One does not drink with a microphone in the way.
    if ((ge === "boit" || ge === "eau" || ge === "tire") && u < 2.4) [ax, ay] = [96, 6];
    s.fall.to = ge === "tombe" ? 1 : 0;
    if (ge === "tombe") [lid, smile, headY, headR, brow, ax, ay, bx, by, leg] = [1, 0.5, 60, 0.35, 0, 130, 60, -130, 60, 0];
    // --- Eyelids, now and then -----------------------------------------------------------------
    if ((this.clin -= dt) < 0) this.clin = 1.6 + random() * 3.4;
    if (this.clin < 0.12) lid = 1;
    const h = this.head, dx = this.regard.x - h.x, dy = this.regard.y - h.y, far = max(80, hypot(dx, dy));
    Object.assign(s.px, { to: clamp(dx / far, -1, 1) * 7 + sin(t * 1.7) * 3 * n }), (s.py.to = clamp(dy / far, -1, 1) * 6 + cos(t * 1.3) * 3 * n);
    for (const [k, v] of Object.entries({ hipY, lean, headX, headY, headR, lid, brow, leg, smile, ax, ay, bx, by, puff, wide })) s[k as keyof typeof s].to = v;
    s.beak.to = this.voix * 1.15 + (ge === "rit" ? 0.5 + sin(u * 26) * 0.3 : 0) + (this.humeur === "choc" ? 0.5 : 0) + (ge === "tire" && u > 2.8 && u < 4.1 ? 0.35 : 0);
    for (const r of Object.values(s)) r.step(dt);
    for (const f of this.smoke) {
      f.age += dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vx *= 1 - dt * 0.9;
      f.vy *= 1 - dt * 0.35;
      f.r += dt * (f.ring ? 24 : 30);
      f.x += sin(f.age * 3 + f.life * 9) * 14 * dt;
    }
    this.smoke = this.smoke.filter((f) => f.age < f.life);
    this.suie = max(0, this.suie - dt / 11);
    if (this.suie > 0.35 && random() < dt * 9) this.smoke.push({ x: h.x - 30 + random() * 40, y: h.y - 60, vx: 10 - random() * 20, vy: -70, r: 7, age: 0, life: 1.7 });
    // The joint burns by itself.
    if (this.mode === "nuage" && ge !== "tombe" && random() < dt * 5) this.smoke.push({ x: this.hand.x + 34, y: this.hand.y - 12, vx: 6 - random() * 12, vy: -46, r: 3, age: 0, life: 1.6 });
  }
  /** Tip of the neck, seen from the feet. */
  private get head() {
    const { s } = this;
    return { x: 74 + s.headX.x + s.lean.x * 60, y: -560 + s.hipY.x + s.headY.x };
  }
  private get mouth() {
    const h = this.head, r = this.s.headR.x;
    return { x: h.x + cos(r) * 96 - sin(r) * 40, y: h.y + sin(r) * 96 + cos(r) * 40 };
  }
  private get hand() {
    const { s } = this;
    return { x: -14 + s.bx.x, y: -292 + s.hipY.x + s.by.x };
  }
  draw(g: G) {
    const c = this.teinte, { s, t } = this, n = this.niveau, fall = s.fall.x, hy = s.hipY.x;
    g.save();
    // Asleep on his side.
    g.translate(fall * -40, fall * -46);
    g.rotate(-fall * 1.32);
    g.lineCap = g.lineJoin = "round";
    // --- Legs ----------------------------------------------------------------------------------
    const up = s.leg.x, hip = -196 + hy;
    this.leg(g, -16, hip, lerp(-24, 34, up), lerp(0, -150, up), c(OMBRE), up);
    this.leg(g, 14, hip, 12, 0, c("#f2638a"), 0);
    g.save();
    g.translate(0, -250 + hy);
    g.rotate(s.lean.x * 0.6);
    // --- Tail ----------------------------------------------------------------------------------
    for (let i = 0; i < 5; i++) {
      g.save();
      g.translate(-78, -12);
      g.rotate(-2.62 + i * 0.24 + sin(t * 2 + i * 0.5) * 0.05 + s.wide.x * (i - 2) * 0.08);
      g.fillStyle = i % 2 ? c(VIF) : c(OMBRE);
      g.beginPath();
      g.moveTo(0, -12);
      g.quadraticCurveTo(66, -30, 104 - abs(i - 2) * 10, 0);
      g.quadraticCurveTo(66, 26, 0, 12);
      g.fill();
      g.restore();
    }
    // The far wing comes forward to bring something to the beak.
    const near = this.geste === "phone" || ((this.geste === "boit" || this.geste === "eau" || this.geste === "tire") && this.depuis < 2.4);
    if (!near) this.wing(g, -14, -42, s.bx.x, s.by.x, c(OMBRE), "b");
    // --- Body, and the waistcoat of a man who has known better days --------------------------------
    const skin = g.createLinearGradient(-40, -90, 40, 90);
    skin.addColorStop(0, c("#ff97b2"));
    skin.addColorStop(1, c(VIF));
    g.fillStyle = skin;
    g.beginPath();
    g.moveTo(-122, -26);
    g.bezierCurveTo(-96, -96, 40, -112, 92, -54);
    g.bezierCurveTo(134, 0, 84, 86, 0, 82);
    g.bezierCurveTo(-72, 80, -112, 34, -122, -26);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = this.mode === "nuage" ? "#234f63" : this.mode === "eau" ? "#1c7fa6" : "#3b1c5a";
    g.beginPath();
    g.moveTo(-34, -120);
    g.bezierCurveTo(-52, -20, -30, 50, 4, 110);
    g.lineTo(160, 110);
    g.lineTo(160, -30);
    g.bezierCurveTo(108, 24, 66, -10, 44, -92);
    g.fill();
    for (let i = 0; i < 34; i++) {
      const a = (i * 0.618 * TAU) % TAU, r = 118 * Math.sqrt((i + 0.5) / 34), x = 44 + cos(a) * r, y = 8 + sin(a) * r * 0.85, shine = max(0, sin(t * 2.4 + i * 1.9)) ** 6;
      if (x < -30 + abs(y) * 0.06 || (y < -8 && x > 34 + (y + 92) * 0.5)) continue;
      g.fillStyle = shine > 0.3 ? "#fff6df" : this.mode === "nuage" ? "#4fa3a0" : "#c58bff";
      g.globalAlpha = 0.35 + shine * 0.65;
      disc(g, x, y, 2.6 + shine * 2.6);
      g.fill();
    }
    g.globalAlpha = 1;
    g.restore();
    g.fillStyle = "#ffd23f";
    for (let i = 0; i < 3; i++) disc(g, 36 + i * 3, 2 + i * 26, 5), g.fill();
    g.restore();
    // --- Neck: thick below, thin above, with whatever is going down it ---------------------------
    const h = this.head, bx = 56, by = -304 + hy, gulp = this.geste === "boit" || this.geste === "eau" ? this.depuis : -1, N = 26, left: [number, number][] = [], right: [number, number][] = [], P = [[bx, by + 20], [bx + 118 - s.puff.x * 10, by - 70], [h.x - 156 * clamp((by - h.y) / 250, 0.5, 1.1), lerp(by, h.y, 0.56)], [h.x - 10, h.y + 14]];
    for (let i = 0; i <= N; i++) {
      const q = i / N, a = (1 - q) ** 3, b = 3 * q * (1 - q) ** 2, c = 3 * q * q * (1 - q), d = q ** 3, x = a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], y = a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1];
      const tx = 3 * (1 - q) ** 2 * (P[1][0] - P[0][0]) + 6 * q * (1 - q) * (P[2][0] - P[1][0]) + 3 * q * q * (P[3][0] - P[2][0]), ty = 3 * (1 - q) ** 2 * (P[1][1] - P[0][1]) + 6 * q * (1 - q) * (P[2][1] - P[1][1]) + 3 * q * q * (P[3][1] - P[2][1]), l = hypot(tx, ty) || 1;
      let w = lerp(40, 23, smooth(q)) + s.puff.x * 17 * sin(q * PI);
      for (let k = 0; k < 3; k++) {
        const at = 1 - (gulp - 0.85 - k * 0.42) / 0.75;
        if (gulp > 0 && at > 0 && at < 1) w += 15 * exp(-(((q - at) / 0.075) ** 2));
      }
      left.push([x - (ty / l) * w, y + (tx / l) * w]);
      right.push([x + (ty / l) * w, y - (tx / l) * w]);
    }
    g.fillStyle = c(ROSE);
    g.beginPath();
    left.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    [...right].reverse().forEach(([x, y]) => g.lineTo(x, y));
    g.fill();
    disc(g, bx, by + 22, 40);
    g.fill();
    g.strokeStyle = "rgba(255,226,232,.5)";
    g.lineWidth = 7;
    g.beginPath();
    for (let i = 5; i < N - 5; i++) {
      const [x, y] = [lerp(right[i][0], left[i][0], 0.24), lerp(right[i][1], left[i][1], 0.24)];
      i > 5 ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
    // --- Bow tie: straight at first ------------------------------------------------------------
    g.save();
    g.translate(lerp(left[4][0], right[4][0], 0.42), lerp(left[4][1], right[4][1], 0.42));
    g.rotate(0.18 + n * 0.75 + sin(t * 1.4) * 0.05);
    g.fillStyle = "#1fb5a8";
    for (const k of [-1, 1]) {
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(k * 26, -34, k * 48, -20);
      g.quadraticCurveTo(k * 38, 0, k * 48, 22);
      g.quadraticCurveTo(k * 26, 32, 0, 0);
      g.fill();
    }
    g.fillStyle = "#127f78";
    box(g, -9, -11, 18, 22, 7);
    g.fill();
    g.restore();
    this.face(g, h.x, h.y);
    this.wing(g, 26, -286 + hy, s.ax.x, s.ay.x, c(VIF), "a");
    if (near) this.wing(g, -14, -292 + hy, s.bx.x, s.by.x, c(OMBRE), "b");
    g.restore();
    // --- Smoke stays where it is ---------------------------------------------------------------
    for (const f of this.smoke) {
      const a = 1 - f.age / f.life;
      g.globalAlpha = a * (f.ring ? 0.7 : 0.26);
      if (f.ring) {
        g.strokeStyle = "#e9fff6";
        g.lineWidth = 9 * a + 2;
        disc(g, f.x, f.y, f.r * 0.62, f.r, 0.4);
        g.stroke();
      } else {
        g.fillStyle = "#e9fff6";
        disc(g, f.x, f.y, f.r);
        g.fill();
      }
    }
    g.globalAlpha = 1;
  }
  /** His colours, and those of a flamingo well done. */
  private teinte = (color: string) => {
    const u = clamp(this.suie * 2.4) * 0.84;
    if (u < 0.02) return color;
    const n = parseInt(color.slice(1), 16), mix = (a: number, b: number) => Math.round(lerp(a, b, u));
    return `rgb(${mix(n >> 16, 44)},${mix((n >> 8) & 255, 34)},${mix(n & 255, 42)})`;
  };
  private leg(g: G, x: number, y: number, fx: number, fy: number, color: string, up: number) {
    const kx = lerp((x + fx) / 2 - 6, x - 74, up), ky = lerp((y + fy) / 2, y + 84, up);
    g.strokeStyle = color;
    g.lineWidth = 13;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(kx, ky);
    g.lineTo(fx, fy - 8);
    g.stroke();
    g.fillStyle = color;
    disc(g, kx, ky, 12);
    g.fill();
    g.beginPath();
    const f = up * 0.9;
    g.save();
    g.translate(fx, fy);
    g.rotate(f);
    g.moveTo(-12, -14);
    g.quadraticCurveTo(30, -14, 54, 0);
    g.quadraticCurveTo(20, 6, -16, 2);
    g.closePath();
    g.fill();
    g.restore();
  }
  /** Two bones from the shoulder to the hand, three feathers for fingers. */
  private wing(g: G, x: number, y: number, tx: number, ty: number, color: string, which: "a" | "b") {
    const L = which === "a" ? 106 : 124, d = clamp(hypot(tx, ty), 20, L * 1.98), a = atan2(ty, tx), bend = Math.acos(clamp(d / (2 * L), -1, 1)) * (which === "a" ? 1 : -1), ex = x + cos(a + bend) * L, ey = y + sin(a + bend) * L, hx = x + cos(a) * d, hy = y + sin(a) * d, r = atan2(hy - ey, hx - ex);
    g.strokeStyle = g.fillStyle = color;
    g.lineWidth = 34;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(ex, ey, hx, hy);
    g.stroke();
    // Feathers hang from the arm.
    for (let i = 0; i < 4; i++) {
      const q = 0.3 + i * 0.17, px = lerp(lerp(x, ex, q), lerp(ex, hx, q), q), py = lerp(lerp(y, ey, q), lerp(ey, hy, q), q);
      disc(g, px, py + 20, 13, 24, 0.2 - i * 0.12);
      g.fill();
    }
    if (which === "a" && this.micro) this.mic(g, hx, hy);
    if (which === "b") this.prop(g, hx, hy, r);
    g.fillStyle = color;
    for (let i = -1; i < 2; i++) {
      disc(g, hx + cos(r + i * 0.55) * 20, hy + sin(r + i * 0.55) * 20, 19, 10, r + i * 0.4);
      g.fill();
    }
  }
  private mic(g: G, x: number, y: number) {
    g.save();
    g.translate(x, y);
    g.rotate(-0.5 + this.s.headR.x * 0.4);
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
  private prop(g: G, x: number, y: number, r: number) {
    if (this.geste === "phone") {
      g.save();
      g.translate(x + 8, y - 26);
      g.rotate(-0.62);
      g.fillStyle = "#1fb5a8";
      box(g, -13, -56, 24, 112, 12);
      g.fill();
      for (const k of [-1, 1]) box(g, -6, k * 48 - 20, 40, 40, 13), g.fill();
      g.restore();
      return;
    }
    const drinking = this.geste === "boit" || this.geste === "eau" ? this.depuis : -1;
    if (this.mode === "nuage") {
      if (this.geste === "tombe") return;
      if (this.geste === "tire" && this.depuis > 0.5 && this.depuis < 2) x -= 26;
      const hot = this.geste === "tire" && this.depuis > 0.7 && this.depuis < 1.9;
      g.save();
      g.translate(x, y);
      g.rotate(this.geste === "tire" && this.depuis < 2 ? 0.1 : -0.35);
      g.fillStyle = "#fff6e2";
      g.beginPath();
      g.moveTo(-18, -3);
      g.lineTo(40, -8);
      g.lineTo(40, 6);
      g.lineTo(-18, 4);
      g.fill();
      g.fillStyle = hot ? "#ffb347" : "#e2572b";
      disc(g, 41, -1, hot ? 10 : 7);
      g.fill();
      if (hot) {
        g.globalAlpha = 0.35;
        disc(g, 41, -1, 26);
        g.fill();
      }
      g.restore();
      return;
    }
    // A glass: held flat, however much he leans.
    const tip = drinking > 0.6 && drinking < 2.2 ? smooth((drinking - 0.6) / 0.5) * -1.05 : 0, full = drinking > 0 ? 1 - smooth((drinking - 0.7) / 1.4) : 1;
    g.save();
    g.translate(x, y - 14);
    g.rotate(tip + (drinking < 0 ? sin(this.t * 1.1) * 0.12 * this.niveau : 0) + (this.geste === "tombe" ? 1.4 : 0) + r * 0);
    if (this.mode === "verre") {
      g.fillStyle = "rgba(255,255,255,.34)";
      g.beginPath();
      g.moveTo(-44, -78);
      g.lineTo(44, -78);
      g.lineTo(5, -26);
      g.lineTo(5, 14);
      g.lineTo(-5, 14);
      g.lineTo(-5, -26);
      g.fill();
      disc(g, 0, 16, 24, 6);
      g.fill();
      if (full > 0.02) {
        g.fillStyle = "#ffb52e";
        g.beginPath();
        g.moveTo(-40 * full, -26 - 48 * full);
        g.lineTo(40 * full, -26 - 48 * full);
        g.lineTo(4, -26);
        g.lineTo(-4, -26);
        g.fill();
      }
      g.fillStyle = "#ff3b5c";
      disc(g, 22, -84, 9);
      g.fill();
    } else {
      g.fillStyle = "rgba(255,255,255,.3)";
      box(g, -26, -80, 52, 96, 9);
      g.fill();
      if (full > 0.02) {
        g.fillStyle = "#5cc9ff";
        box(g, -22, 12 - 80 * full, 44, 80 * full, 7);
        g.fill();
      }
    }
    g.restore();
  }
  private face(g: G, x: number, y: number) {
    const c = this.teinte, { s, t } = this, n = this.niveau, open = clamp(s.beak.x), smile = s.smile.x;
    g.save();
    g.translate(x, y);
    g.rotate(s.headR.x);
    // Hair: three feathers with opinions.
    for (let i = 0; i < 4; i++) {
      g.save();
      g.translate(-22 + i * 9, -44);
      g.rotate(-0.95 + i * 0.3 + sin(t * 2.2 + i) * 0.05 - s.headY.v * 0.0006 - n * 0.5);
      g.fillStyle = i % 2 ? c(OMBRE) : c(VIF);
      g.beginPath();
      g.moveTo(-9, 6);
      g.quadraticCurveTo(-24, -34, 4, -64 + i * 7);
      g.quadraticCurveTo(18, -30, 9, 6);
      g.fill();
      g.restore();
    }
    // Lower beak, then the head over it.
    g.save();
    g.translate(32, 14);
    g.rotate(open * 0.62 + 0.06);
    g.fillStyle = "#e9b98f";
    g.beginPath();
    g.moveTo(-16, -8);
    g.quadraticCurveTo(34, -10, 66, 14);
    g.quadraticCurveTo(66, 26, 54, 25);
    g.quadraticCurveTo(14, 20, -16, 10);
    g.fill();
    g.fillStyle = ENCRE;
    g.beginPath();
    g.moveTo(46, 2);
    g.quadraticCurveTo(58, 7, 66, 14);
    g.quadraticCurveTo(66, 26, 54, 25);
    g.quadraticCurveTo(48, 24, 40, 22);
    g.fill();
    if (open > 0.15) {
      g.fillStyle = "#c92d57";
      disc(g, 16, 2, 20 * open, 6 * open, 0.3);
      g.fill();
    }
    g.restore();
    g.fillStyle = c(ROSE);
    disc(g, 0, -2, 56, 50);
    g.fill();
    disc(g, 6, -26, 46, 34);
    g.fill();
    // Upper beak: big, bent, black at the tip.
    g.save();
    g.translate(38, 4);
    g.rotate(-open * 0.16);
    g.fillStyle = "#ffe3c4";
    g.beginPath();
    g.moveTo(-8, -26);
    g.bezierCurveTo(34, -30, 70, -10, 82, 34);
    g.bezierCurveTo(83, 46, 70, 46, 64, 36);
    g.bezierCurveTo(50, 16, 20, 18, -10, 20);
    g.closePath();
    g.fill();
    g.fillStyle = ENCRE;
    g.beginPath();
    g.moveTo(58, -4);
    g.quadraticCurveTo(77, 12, 82, 34);
    g.bezierCurveTo(83, 46, 70, 46, 64, 36);
    g.quadraticCurveTo(56, 24, 44, 20);
    g.quadraticCurveTo(58, 12, 58, -4);
    g.fill();
    g.strokeStyle = "rgba(43,18,48,.55)";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(-8, 18);
    g.quadraticCurveTo(-18, 14 - smile * 4, -22, 8 - smile * 12);
    g.stroke();
    disc(g, 24, -8, 3.4, 2.4, 0.5);
    g.fillStyle = "rgba(43,18,48,.5)";
    g.fill();
    g.restore();
    // Cheeks redden with the evening.
    g.globalAlpha = 0.16 + n * 0.5;
    g.fillStyle = "#ff2f5e";
    disc(g, -4, 20, 17, 11);
    g.fill();
    g.globalAlpha = 1;
    // Eyes.
    const wide = 1 + s.wide.x * 0.18, red = this.mode === "nuage" ? 0.2 + n * 0.55 : n * 0.25;
    for (const [ex, ey, r] of [[-10, -24, 21], [25, -27, 24]] as const) {
      const R = r * wide, drop = clamp(s.lid.x) * R * 0.62;
      g.save();
      g.fillStyle = `rgb(255,${floor(250 - red * 70)},${floor(246 - red * 76)})`;
      disc(g, ex, ey, R);
      g.fill();
      g.clip();
      g.fillStyle = ENCRE;
      disc(g, ex + 3 + s.px.x, ey + 1 + s.py.x + drop, R * 0.46);
      g.fill();
      g.fillStyle = "#fff";
      disc(g, ex + 7 + s.px.x, ey - 5 + s.py.x + drop, R * 0.15);
      g.fill();
      // The lid comes down as a curtain; the lower one follows a smile.
      const lid = clamp(s.lid.x + (ex > 0 ? 0 : n * 0.12));
      g.fillStyle = "#e85f88";
      g.beginPath();
      g.rect(ex - R - 2, ey - R - 2, R * 2 + 4, R * 2 * lid + 1);
      g.fill();
      g.fillStyle = c(OMBRE);
      g.fillRect(ex - R - 2, ey - R - 1 + R * 2 * lid, R * 2 + 4, 3.5);
      const low = max(0, smile - 0.55) * 0.5;
      g.fillStyle = c(ROSE);
      disc(g, ex, ey + R * 1.9 - low * R * 1.2, R * 1.3, R);
      g.fill();
      g.restore();
      g.strokeStyle = "#a3204d";
      g.lineWidth = 8;
      g.beginPath();
      const b = s.brow.x, k = ex > 0 ? 1 : -1;
      g.moveTo(ex - 15, ey - R - 9 - b + k * min(0, b) * 0.9);
      g.quadraticCurveTo(ex, ey - R - 17 - b, ex + 16, ey - R - 9 - b - k * min(0, b) * 0.9);
      g.stroke();
    }
    g.fillStyle = c(PALE);
    g.globalAlpha = 0.5;
    disc(g, -30, -8, 7, 12, 0.4);
    g.fill();
    g.globalAlpha = 1;
    g.restore();
  }
}
