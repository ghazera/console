// Marcel: a flamingo on springs. He is told what to feel; how it looks is decided here.
import { chapeau } from "./accessoires";
import { abs, atan2, box, clamp, cos, disc, exp, floor, hypot, lerp, max, min, PI, random, Ressort, sin, smooth, TAU, type G } from "./pinceau";
import { pot, pousse, Rejet, tige } from "./plante";
import type { Mode } from "./textes";

export type Humeur = "calme" | "joie" | "choc" | "doute" | "tendre" | "fier" | "dort";
export type Geste = "salue" | "boit" | "tire" | "eau" | "montre" | "rit" | "hoquet" | "secoue" | "applaudit" | "tombe" | "pete" | "phone" | "tousse" | "danse" | "rote" | "vomit";
/** Dressed for a number. */
export type Tenue = "lunettes" | "roule" | "bleu" | "casse" | "gilet" | "pharaon" | "canne" | "cowboy" | "arbitre" | "limier";
const DURE: Record<Geste, number> = { rote: 1.5, vomit: 4.2, salue: 1.8, boit: 3.4, tire: 4.6, eau: 3.4, montre: 1.6, rit: 1.8, hoquet: 0.6, secoue: 0.8, applaudit: 1.8, tombe: 1e9, pete: 1.5, phone: 600, tousse: 1.9, danse: 600 };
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
  /** Comes with a hiccup. */
  bulle?: boolean;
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
  /** Not a feather moves: he is being watched. Only the beak still speaks. */
  fige = false;
  private t = 0;
  private geste: Geste | null = null;
  private depuis = 0;
  private suite: Geste[] = [];
  /** Something exploded near him: 1, then it wears off. */
  suie = 0;
  /** The last sip, the last puff: 1, then it wears off. */
  coup = 0;
  tenue: Tenue | null = null;
  /** 0: a bird. 1: a houseplant, in its pot. `sec`: it should be watered. */
  vert = 0;
  /** Forced for a while, whatever he has smoked; below zero, he decides. */
  verdit = -1;
  sec = 0;
  private rejet = new Rejet();
  private mis = 0;
  private bleu = 0;
  /** One eyelid is later than the other. */
  private tard = 0;
  private sorti = false;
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
  arrete() {
    if (this.geste === "danse") this.geste = null;
  }
  habille(t: Tenue | null) {
    if (t === this.tenue) return;
    this.tenue = t;
    this.mis = this.t;
  }
  /** The tie ends up where everybody's tie ends up. */
  private get bandeau() {
    return this.mode === "verre" && this.niveau > 0.74 && this.geste !== "tombe";
  }
  /** Seconds of a gesture. */
  static dure = (g: Geste) => DURE[g];
  get occupe() {
    return this.geste;
  }
  step(dt: number) {
    if (this.fige) {
      this.s.beak.to = this.voix * 1.15;
      this.s.beak.step(dt);
      return;
    }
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
    if (this.mode === "nuage") lid = lerp(0.34, 0.5, n) + this.coup * 0.08;
    if (this.mode === "nuage") headY += sin(t * 1.5) * 16 * n;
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
    // Three coughs, bent in two, and what comes out with them.
    if (ge === "tousse") {
      const k = u % 0.52, hit = u < 1.56 ? exp(-k * 9) : 0;
      [hipY, lean, headX, headY, headR, lid, brow, smile, wide, bx, by] = [hipY + hit * 26, 0.2 + hit * 0.16, 30 + hit * 70, 40 + hit * 60, 0.24 + hit * 0.4, u < 1.56 ? 0.05 : 0.5, 14, u < 1.56 ? -0.9 : 0.8, 1.2, 90, -90];
      if (hit > 0.5 && u < 1.6) for (let i = 0; i < 2; i++) this.smoke.push({ x: this.mouth.x, y: this.mouth.y, vx: 160 + random() * 190, vy: -40 + random() * 90, r: 8 + random() * 8, age: 0, life: 0.9 + random() * 0.7 });
    }
    // All of it comes up; one bends, one waits, one feels better.
    if (ge === "rote") {
      const o = u > 0.42 && u < 1.15;
      [headY, headR, lid, brow, smile, puff, wide, bx, by] = [u < 0.42 ? 50 : -34, u < 0.42 ? 0.3 : -0.42 + sin(u * 70) * 0.05, u < 0.42 ? 0.7 : 0.05, 16, u > 1.15 ? 0.8 : -0.5, u < 0.42 ? 1.3 : 0, o ? 1 : 0.2, -60, 70];
      if (o && (this.fume -= dt) < 0) (this.fume = 0.16), this.smoke.push({ x: this.mouth.x + 10, y: this.mouth.y, vx: 210, vy: -30, r: 14, age: 0, life: 1.1, ring: true });
    }
    if (ge === "vomit") {
      const v = u > 1.25 && u < 2.7;
      if (u < 1.25) [headY, headR, lid, brow, smile, puff, wide, bx, by, hipY] = [30 + sin(u * 30) * 6 * u, 0.1 + sin(u * 19) * 0.08 * u, 0.02, 20, -1, 0.4 + u, 1, this.mouth.x - 6, this.mouth.y + 292 - s.hipY.x + 20, hipY + sin(u * 34) * 5 * u];
      else if (v) [lean, headX, headY, headR, lid, brow, smile, wide, bx, by, ax, ay] = [0.36, 60 + sin(u * 26) * 8, 120 + sin(u * 31) * 7, 0.62, 1, 20, -1, 0, -70, 90, -20, 60];
      else [lean, headY, headR, lid, brow, smile, bx, by] = [0.06, 30, -0.1, 0.55, 8, u > 3.3 ? 0.9 : 0, u < 3.4 ? this.mouth.x - 10 + sin(u * 14) * 24 : -120, u < 3.4 ? this.mouth.y + 330 - s.hipY.x : 20];
      if (v && u > 1.4) this.rejet.jette(this.mouth.x + 6, this.mouth.y + 8, 150 + 90 * sin(u * 9));
    }
    if (ge === "danse") [hipY, lean, headX, headR, bx, by, ax, ay, smile, wide] = [-abs(sin(u * 7)) * 26, sin(u * 3.5) * 0.24, sin(u * 7) * 34, sin(u * 3.5) * 0.2, -150 + sin(u * 7) * 40, -120 - cos(u * 7) * 50, 130 + sin(u * 7) * 26, -130 + cos(u * 7) * 40, 1, 1];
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
    // It takes a moment to reach the eyes.
    const vient = (ge === "boit" && u > 2.2) || (ge === "eau" && u > 2.2) || (ge === "tire" && u > 2.6) || (ge === "tousse" && u > 0.2);
    this.coup = vient ? min(1, this.coup + dt * 2.6) : max(0, this.coup - dt / 14);
    // One does not drink with a microphone in the way.
    if ((ge === "boit" || ge === "eau" || ge === "tire") && u < 2.4) [ax, ay] = [96, 6];
    s.fall.to = ge === "tombe" ? 1 : 0;
    if (ge === "tombe") [lid, smile, headY, headR, brow, ax, ay, bx, by, leg] = [1, 0.5, 60, 0.35, 0, 130, 60, -130, 60, 0];
    // Smoke makes him greener, little by little; then there is no more flamingo.
    this.vert = lerp(this.vert, this.verdit >= 0 ? this.verdit : this.mode === "nuage" ? clamp((n - 0.16) * 0.95, 0, 0.66) : 0, 1 - exp(-dt * (this.verdit >= 0 ? 1.1 : 0.5)));
    if (this.vert > 0.72 && ge !== "tombe") {
      const k = smooth((this.vert - 0.72) / 0.2);
      [lean, headX, headR, hipY, bx, by, ax, ay, leg] = [lerp(lean, 0.05 * sin(t * 0.8), k), lerp(headX, 10 * sin(t * 0.8), k), lerp(headR, 0.08 * sin(t * 0.8 + 1), k), lerp(hipY, 10, k), lerp(bx, -150, k), lerp(by, -70 + 8 * sin(t), k), lerp(ax, 150, k), lerp(ay, -90 + 8 * sin(t + 1), k), 0];
      if (!this.voix) (lid = lerp(lid, 0.62, k)), (smile = lerp(smile, 1, k));
    }
    this.rejet.step(dt);
    // --- Eyelids, now and then -----------------------------------------------------------------
    if ((this.clin -= dt) < 0) this.clin = 1.6 + random() * 3.4;
    if (this.clin < (this.mode === "nuage" ? 0.12 + n * 0.5 : 0.12)) lid = 1;
    this.tard = lerp(this.tard, lid, 1 - exp(-dt * lerp(26, 5, this.mode === "eau" ? 0 : n)));
    const h = this.head, dx = this.regard.x - h.x, dy = this.regard.y - h.y, far = max(80, hypot(dx, dy));
    Object.assign(s.px, { to: clamp(dx / far, -1, 1) * 7 + sin(t * 1.7) * 3 * n }), (s.py.to = clamp(dy / far, -1, 1) * 6 + cos(t * 1.3) * 3 * n);
    for (const [k, v] of Object.entries({ hipY, lean, headX, headY, headR, lid, brow, leg, smile, ax, ay, bx, by, puff, wide })) s[k as keyof typeof s].to = v;
    s.beak.to = this.voix * 1.15 + (ge === "rit" ? 0.5 + sin(u * 26) * 0.3 : 0) + (this.humeur === "choc" ? 0.5 : 0) + (ge === "tire" && u > 2.8 && u < 4.1 ? 0.35 : 0) + (ge === "rote" && u > 0.42 && u < 1.15 ? 1 : 0) + (ge === "vomit" && u > 1.25 && u < 2.7 ? 1.1 : 0);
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
    const { mouth: m } = this;
    // A hiccup leaves a bubble or two behind it.
    if (ge === "hoquet" && !this.sorti) for (let i = 0; i < 3; i++) this.smoke.push({ x: m.x, y: m.y, vx: 30 + i * 34, vy: -70 - random() * 50, r: 6 + random() * 7, age: 0, life: 1.6 + random(), bulle: true });
    this.sorti = ge === "hoquet";
    // It has to come out: by the ears, then by itself.
    if (this.mode === "nuage" && ge !== "tombe" && random() < dt * (this.coup * 7 + n * 2)) this.smoke.push({ x: h.x + (random() < 0.5 ? -46 : 40), y: h.y - 14, vx: random() * 50 - 25, vy: -40 - random() * 40, r: 5, age: 0, life: 1.6 + random() });
    // Full to the brim.
    if (this.mode === "eau" && random() < dt * n * 7) this.smoke.push({ x: h.x + (random() < 0.5 ? -52 : 46), y: h.y - 20, vx: random() * 40 - 20, vy: 90, r: 4 + random() * 3, age: 0, life: 0.9, bulle: true });
    this.bleu = clamp(this.bleu + (this.tenue === "bleu" ? dt : -dt) * 1.4);
    this.suie = max(0, this.suie - dt / 11);
    if (this.suie > 0.35 && random() < dt * 9) this.smoke.push({ x: h.x - 30 + random() * 40, y: h.y - 60, vx: 10 - random() * 20, vy: -70, r: 7, age: 0, life: 1.7 });
    // The joint burns by itself.
    if (this.mode === "nuage" && ge !== "tombe" && random() < dt * 5) this.smoke.push({ x: this.hand.x + 34, y: this.hand.y - 12, vx: 6 - random() * 12, vy: -46, r: 3, age: 0, life: 1.6 });
  }
  /** Tip of the neck, seen from the feet. */
  get head() {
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
    const empote = clamp((this.vert - 0.74) / 0.16);
    if (empote < 1) this.leg(g, -16, hip, lerp(-24, 34, up), lerp(0, -150, up), c(OMBRE), up), this.leg(g, 14, hip, 12, 0, c("#f2638a"), 0);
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
    // So much water has to be somewhere.
    if (this.mode === "eau") g.scale(1 + n * 0.2 + sin(t * 5) * 0.025 * n, 1 + n * 0.26 - sin(t * 5) * 0.03 * n);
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
    g.fillStyle = this.tenue === "casse" || this.tenue === "gilet" ? "#e8ff3b" : this.mode === "nuage" ? "#234f63" : this.mode === "eau" ? "#1c7fa6" : "#3b1c5a";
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
    pot(g, empote, t, this.sec);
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
    tige(g, left, right, this.vert, t);
    const laine = this.tenue === "roule" ? clamp((t - this.mis) / 5) : 0;
    if (laine) this.pull(g, left, right, laine);
    // --- Bow tie: straight at first ------------------------------------------------------------
    g.save();
    g.globalAlpha = this.bandeau || laine ? 0 : 1;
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
    // Older by forty years.
    if (this.tenue === "canne") {
      const x = -14 + s.bx.x, y = -292 + hy + s.by.x;
      for (const [q, w] of [["#5b3216", 17], ["#a8683a", 9]] as const) {
        g.strokeStyle = q;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(x - 34, y + 6);
        g.quadraticCurveTo(x - 26, y - 34, x, y - 26);
        g.quadraticCurveTo(x + 16, y - 20, x + 12, y + 14);
        g.lineTo(x + 2, -2);
        g.stroke();
      }
    }
    g.restore();
    if (!this.rejet.vide) this.rejet.draw(g, 330);
    // --- Smoke stays where it is ---------------------------------------------------------------
    for (const f of this.smoke) {
      const a = 1 - f.age / f.life;
      if (f.bulle) {
        g.globalAlpha = clamp(a * 3) * 0.8;
        g.fillStyle = this.mode === "eau" ? "#5cd6ff" : "rgba(255,244,200,.35)";
        g.strokeStyle = "#fff6d8";
        g.lineWidth = 2.5;
        disc(g, f.x, f.y, min(f.r, 13));
        g.fill();
        if (this.mode !== "eau") g.stroke();
        continue;
      }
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
    const nausee = this.geste === "vomit" ? clamp(this.depuis * 1.2) * clamp(3.6 - this.depuis) * 0.8 : 0, vert = max(smooth((this.vert - 0.67) / 0.12) * 0.84, nausee);
    if (u < 0.02 && !this.bleu && vert < 0.02) return color;
    let n = parseInt(color.slice(1), 16);
    if (vert) {
      const l = ((n >> 16) + ((n >> 8) & 255) * 2 + (n & 255)) / 1020, to = (a: number, b: number) => floor(lerp(a, clamp(b, 0, 255), vert));
      n = (to(n >> 16, 40 + l * 90) << 16) | (to((n >> 8) & 255, 90 + l * 160) << 8) | to(n & 255, 60 + l * 80);
    }
    if (this.bleu) {
      // As at a certain opening ceremony.
      const l = ((n >> 16) + ((n >> 8) & 255) * 2 + (n & 255)) / 1020, to = (a: number, b: number) => floor(lerp(a, clamp(b, 0, 255), this.bleu));
      n = (to(n >> 16, l * 110) << 16) | (to((n >> 8) & 255, 40 + l * 190) << 8) | to(n & 255, 150 + l * 150);
    }
    const mix = (a: number, b: number) => Math.round(lerp(a, b, u));
    return `rgb(${mix(n >> 16, 44)},${mix((n >> 8) & 255, 34)},${mix(n & 255, 42)})`;
  };
  /** To save on heating. It keeps growing. */
  private pull(g: G, left: [number, number][], right: [number, number][], u: number) {
    const to = max(2, floor(u * 26));
    g.fillStyle = "#2f3f63";
    g.beginPath();
    for (let i = 0; i <= to; i++) g.lineTo(lerp(right[i][0], left[i][0], 1.16), lerp(right[i][1], left[i][1], 1.16));
    for (let i = to; i >= 0; i--) g.lineTo(lerp(left[i][0], right[i][0], 1.16), lerp(left[i][1], right[i][1], 1.16));
    g.fill();
    g.strokeStyle = "rgba(255,255,255,.16)";
    g.lineWidth = 3;
    for (let k = 1; k < 6; k++) {
      g.beginPath();
      for (let i = 0; i <= to; i++) g.lineTo(lerp(left[i][0], right[i][0], k / 6), lerp(left[i][1], right[i][1], k / 6));
      g.stroke();
    }
    g.strokeStyle = "#415583";
    g.lineWidth = 24;
    g.beginPath();
    g.moveTo(lerp(left[to][0], right[to][0], -0.14), lerp(left[to][1], right[to][1], -0.14));
    g.lineTo(lerp(right[to][0], left[to][0], -0.14), lerp(right[to][1], left[to][1], -0.14));
    g.stroke();
  }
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
    // Cheeks redden with the evening, and so does the beak of whoever drinks.
    const { mode, coup } = this;
    g.globalAlpha = clamp((mode === "eau" ? 0.12 : 0.16 + n * 0.6) + (mode === "verre" ? coup * 0.3 : 0));
    g.fillStyle = mode === "eau" ? "#5cc9ff" : "#ff1f4b";
    disc(g, -4, 20, 17 + n * 5, 11 + n * 3);
    g.fill();
    if (mode === "verre") {
      const nose = g.createRadialGradient(62, 0, 2, 62, 0, 30);
      nose.addColorStop(0, "rgba(255,30,60,.95)");
      nose.addColorStop(1, "rgba(255,30,60,0)");
      g.globalAlpha = clamp(n * 1.1 + coup * 0.35);
      g.fillStyle = nose;
      disc(g, 62, 0, 27, 22, 0.5);
      g.fill();
    }
    g.globalAlpha = 1;
    // Eyes.
    // Red after a puff, crossed after a glass.
    const fume = mode === "nuage", wide = 1 + s.wide.x * 0.18 + (fume ? 0.06 + n * 0.08 : 0), red = clamp(fume ? 0.24 + n * 0.85 + coup * 0.6 : mode === "verre" ? n * 0.4 + coup * 0.18 : 0), cross = mode === "verre" ? smooth((n - 0.2) / 0.5) * 8 + coup * 2.5 : 0, look = 1 - clamp(cross / 10);
    if (fume) for (const [ex, ey, r] of [[-10, -24, 21], [25, -27, 24]] as const) {
      // Luggage for a long trip.
      g.strokeStyle = `rgba(150,20,80,${0.25 + n * 0.4})`;
      g.lineWidth = 4;
      for (let k = 0; k < (n > 0.45 ? 2 : 1); k++) g.beginPath(), g.arc(ex, ey + 2, r * wide + 5 + k * 7, 0.7, PI - 0.7), g.stroke();
    }
    for (const [ex, ey, r] of [[-10, -24, 21], [25, -27, 24]] as const) {
      const R = r * wide, mine = clamp(ex > 0 ? this.tard : s.lid.x), drop = mine * R * 0.62, px = ex + 3 + s.px.x * look + (ex > 0 ? -cross : cross * 0.9);
      g.save();
      g.fillStyle = `rgb(255,${floor(250 - red * 128)},${floor(246 - red * 132)})`;
      disc(g, ex, ey, R);
      g.fill();
      g.clip();
      if (red > 0.3) {
        // Every little vein, from the edge towards the pupil.
        g.strokeStyle = `rgba(214,16,44,${clamp((red - 0.2) * 1.3)})`;
        g.lineWidth = 1.7;
        for (let i = 0; i < 9; i++) {
          const a = i * 0.7 + (ex > 0 ? 0.3 : 0), l = R * (0.42 + ((i * 7) % 5) * 0.05), x0 = ex + cos(a) * R, y0 = ey + sin(a) * R, x1 = ex + cos(a + 0.16) * (R - l * 0.55), y1 = ey + sin(a + 0.16) * (R - l * 0.55);
          g.beginPath();
          g.moveTo(x0, y0);
          g.quadraticCurveTo(ex + cos(a - 0.12) * (R - l * 0.3), ey + sin(a - 0.12) * (R - l * 0.3), x1, y1);
          g.lineTo(ex + cos(a - 0.05) * (R - l), ey + sin(a - 0.05) * (R - l));
          g.moveTo(x1, y1);
          g.lineTo(ex + cos(a + 0.36) * (R - l * 0.9), ey + sin(a + 0.36) * (R - l * 0.9));
          g.stroke();
        }
      }
      g.fillStyle = ENCRE;
      disc(g, px, ey + 1 + s.py.x + drop, R * (fume ? 0.48 + n * 0.12 + coup * 0.06 : 0.46));
      g.fill();
      g.fillStyle = "#fff";
      disc(g, px + 4, ey - 5 + s.py.x + drop, R * (0.15 + (mode === "verre" ? n * 0.07 : 0)));
      g.fill();
      // The lid comes down as a curtain; the lower one follows a smile.
      const lid = clamp(mine + (ex > 0 ? 0 : n * 0.12));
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
    pousse(g, -4, -44, this.vert, t);
    this.chapeau(g);
    g.restore();
    this.tour(g, x, y);
  }
  /** What he wears on his head, or in front of his eyes. */
  private chapeau(g: G) {
    const { t, tenue } = this, k = clamp((t - this.mis) * 2.4), pop = 1 + (1 - k) * 0.5;
    if (this.bandeau && !tenue) {
      g.save();
      g.translate(0, -58);
      g.rotate(-0.2);
      g.fillStyle = "#1fb5a8";
      box(g, -47, -8, 92, 17, 8);
      g.fill();
      g.translate(-50, 4);
      g.rotate(1.5 + sin(t * 1.6) * 0.12);
      for (const d of [-1, 1]) {
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(d * 24, -30, d * 44, -18);
        g.quadraticCurveTo(d * 34, 0, d * 44, 20);
        g.quadraticCurveTo(d * 24, 28, 0, 0);
        g.fill();
      }
      g.fillStyle = "#127f78";
      disc(g, 0, 0, 10);
      g.fill();
      g.restore();
    }
    if (!tenue) return;
    g.save();
    g.translate(0, (1 - k) * -90);
    if (tenue === "lunettes") {
      g.scale(pop, pop);
      g.strokeStyle = "#e8c15a";
      g.lineWidth = 4;
      for (const [x, y, r] of [[-12, -22, 25], [30, -25, 29]] as const) {
        const glass = g.createLinearGradient(x, y - r, x, y + r);
        glass.addColorStop(0, "#1c2b4a");
        glass.addColorStop(0.6, "#4a86c8");
        glass.addColorStop(1, "#ffb36b");
        g.fillStyle = glass;
        g.beginPath();
        g.moveTo(x - r, y - r * 0.7);
        g.quadraticCurveTo(x, y - r, x + r, y - r * 0.7);
        g.bezierCurveTo(x + r * 1.05, y + r * 0.6, x + r * 0.4, y + r * 1.15, x, y + r);
        g.bezierCurveTo(x - r * 0.7, y + r, x - r * 1.05, y + r * 0.2, x - r, y - r * 0.7);
        g.fill();
        g.stroke();
        g.fillStyle = "rgba(255,255,255,.55)";
        disc(g, x - r * 0.35, y - r * 0.35, r * 0.28, r * 0.1, -0.6);
        g.fill();
      }
      g.beginPath();
      g.moveTo(8, -36);
      g.lineTo(8, -36);
      g.moveTo(-36, -38);
      g.lineTo(-54, -30);
      g.stroke();
    }
    if (tenue === "bleu") {
      for (let i = 0; i < 11; i++) {
        const a = PI + 0.2 + (i / 10) * (PI - 0.4), x = 4 + cos(a) * 52, y = -22 + sin(a) * 38;
        g.fillStyle = i % 2 ? "#4f9a3c" : "#7bc25a";
        disc(g, x, y, 17, 8, a + (i % 2 ? 0.6 : -0.6));
        g.fill();
      }
      g.fillStyle = "#ffcf3f";
      for (let i = 0; i < 4; i++) disc(g, -30 + i * 24, -58 + abs(i - 1.5) * 7, 7), g.fill();
      g.fillStyle = "#8d3bd1";
      for (let i = 0; i < 6; i++) disc(g, -48 + (i % 3) * 9, -30 + floor(i / 3) * 10, 6), g.fill();
    }
    if (tenue === "gilet") {
      // The helmet of a man who has every right to be there.
      g.save();
      g.translate(-6, -52 - (1 - k) * 160);
      g.rotate(-0.12);
      g.scale(pop, pop);
      g.fillStyle = "#ff9f1c";
      g.beginPath();
      g.arc(0, 0, 52, PI, TAU);
      g.fill();
      box(g, -56, -7, 128, 15, 7);
      g.fill();
      g.fillStyle = "#ffd08a";
      box(g, -10, -56, 20, 52, 9);
      g.fill();
      g.restore();
    }
    if (tenue === "cowboy") g.save(), g.translate(-6, -48 - (1 - k) * 160), g.rotate(-0.14), g.scale(pop, pop), chapeau(g, 0, 0, 78, "#c98a4a"), g.restore();
    if (tenue === "limier") {
      // Two peaks, two flaps tied on top, and checks: he has solved nothing yet, but he is dressed for it.
      g.save(), g.translate(-4, -42 - (1 - k) * 160), g.rotate(-0.1), g.scale(pop, pop);
      g.fillStyle = "#6d4f33", g.beginPath(), g.moveTo(-46, -2), g.quadraticCurveTo(-92, 2, -100, 22), g.quadraticCurveTo(-60, 14, -30, 8), g.fill(), g.beginPath(), g.moveTo(44, -4), g.quadraticCurveTo(92, -6, 106, 18), g.quadraticCurveTo(66, 14, 26, 8), g.fill();
      g.save(), g.beginPath(), g.moveTo(-54, 6), g.bezierCurveTo(-60, -66, 60, -68, 54, 6), g.quadraticCurveTo(0, 16, -54, 6), g.closePath(), (g.fillStyle = "#b08a5b"), g.fill(), g.clip();
      g.strokeStyle = "rgba(92,60,34,.55)", (g.lineWidth = 7); for (let i = -3; i < 4; i++) g.beginPath(), g.moveTo(i * 22, -70), g.lineTo(i * 26, 20), g.stroke(), g.beginPath(), g.moveTo(-70, i * 20 - 24), g.quadraticCurveTo(0, i * 20 - 12, 70, i * 20 - 24), g.stroke();
      g.restore(), (g.fillStyle = "#6d4f33"), g.beginPath(), g.moveTo(-2, -48), g.quadraticCurveTo(-38, -66, -34, -36), g.quadraticCurveTo(-16, -38, -2, -48), g.quadraticCurveTo(34, -66, 32, -36), g.quadraticCurveTo(14, -38, -2, -48), g.fill(), (g.fillStyle = "#d9b47e"), disc(g, -2, -48, 6), g.fill();
      g.restore();
    }
    if (tenue === "arbitre") {
      // A visor, and the authority that comes with it.
      g.save();
      g.translate(-4, -46 - (1 - k) * 160);
      g.rotate(-0.12);
      g.scale(pop, pop);
      g.fillStyle = "#1d1420";
      g.beginPath();
      g.arc(0, 0, 50, PI, TAU);
      g.fill();
      g.fillStyle = "#fff";
      for (const q of [-30, -8, 14]) g.beginPath(), g.moveTo(q, -Math.sqrt(2500 - q * q)), g.lineTo(q + 11, -Math.sqrt(max(0, 2500 - (q + 11) ** 2))), g.lineTo(q + 11, 0), g.lineTo(q, 0), g.fill();
      g.fillStyle = "#ff3355";
      box(g, -54, -8, 126, 15, 7);
      g.fill();
      g.restore();
    }
    if (tenue === "casse") {
      g.fillStyle = "#ffcf3f";
      g.beginPath();
      g.moveTo(-40, -44);
      for (let i = 0; i < 5; i++) g.lineTo(-40 + i * 21, -92 + abs(i - 2) * 8), i < 4 && g.lineTo(-29 + i * 21, -62);
      g.lineTo(44, -44);
      g.quadraticCurveTo(2, -58, -40, -44);
      g.fill();
      for (let i = 0; i < 5; i++) {
        g.fillStyle = ["#ff3b5c", "#5cd6ff", "#2ec4a6", "#5cd6ff", "#ff3b5c"][i];
        disc(g, -40 + i * 21, -92 + abs(i - 2) * 8, 6 + max(0, sin(t * 5 + i * 1.4)) * 2);
        g.fill();
      }
    }
    if (tenue === "pharaon") {
      for (const d of [-1, 1]) for (let i = 0; i < 6; i++) {
        g.fillStyle = i % 2 ? "#2456b8" : "#ffcf3f";
        g.beginPath();
        g.moveTo(d * 40 + 2, -36 + i * 17);
        g.lineTo(d * (58 + i * 3) + 2, -30 + i * 17);
        g.lineTo(d * (61 + i * 3) + 2, -13 + i * 17);
        g.lineTo(d * 42 + 2, -19 + i * 17);
        g.fill();
      }
      for (let i = 0; i < 5; i++) {
        g.fillStyle = i % 2 ? "#2456b8" : "#ffcf3f";
        g.beginPath();
        g.ellipse(4, -34, 58 - i * 9, 44 - i * 8, 0, PI, TAU);
        g.fill();
      }
      g.fillStyle = "#ffcf3f";
      box(g, -52, -44, 112, 13, 6);
      g.fill();
    }
    g.restore();
  }
  /** What turns around his head, late in the evening. */
  private tour(g: G, x: number, y: number) {
    const { t, niveau: n, mode } = this;
    if (this.geste === "tombe") return;
    if (mode === "nuage" && n > 0.4) {
      // A small weather of his own.
      g.fillStyle = "#e9fff6";
      for (let i = 0; i < 7; i++) {
        const a = t * 0.35 + i * 0.9;
        g.globalAlpha = 0.16 * smooth((n - 0.4) * 2.4);
        disc(g, x + cos(a) * 84, y - 66 + sin(a * 1.7) * 14, 40 + 8 * sin(t + i), 21);
        g.fill();
      }
      g.globalAlpha = 1;
    }
    if (mode !== "verre" || n < 0.55) return;
    const u = smooth((n - 0.55) * 5);
    for (let i = 0; i < 4; i++) {
      const a = t * 2.1 + (i / 4) * TAU, z = sin(a);
      g.save();
      g.globalAlpha = u * (0.65 + 0.35 * z);
      g.translate(x + cos(a) * 92, y - 92 + z * 20);
      g.scale((0.8 + z * 0.24) * u, (0.8 + z * 0.24) * u);
      g.rotate(a);
      // Shrimps, of course.
      g.strokeStyle = "#ff8a5c";
      g.lineWidth = 11;
      g.beginPath();
      g.arc(0, 0, 13, 0.4, 4.3);
      g.stroke();
      g.strokeStyle = "#ffd0b5";
      g.lineWidth = 2;
      for (let k = 0; k < 3; k++) g.beginPath(), g.moveTo(cos(1 + k) * 7, sin(1 + k) * 7), g.lineTo(cos(1 + k) * 19, sin(1 + k) * 19), g.stroke();
      g.fillStyle = ENCRE;
      disc(g, cos(0.5) * 13, sin(0.5) * 13 - 2, 2.4);
      g.fill();
      g.restore();
    }
    g.globalAlpha = 1;
  }
}
