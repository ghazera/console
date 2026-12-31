// Marcel: a flamingo on springs. He is told what to feel; how it moves is decided here, how it looks in `marcel-corps.ts`.
import { roule, volutes } from "./joint";
import { aile, bec, boule, buste, cou, noeud, OMBRE, patte, peintCou, queue, VIF, visage, type P, type Tete } from "./marcel-corps";
import { coiffe, micro, pull, ronde } from "./marcel-habits";
import { abs, back, box, clamp, cos, disc, exp, floor, hypot, lerp, max, min, PI, random, Ressort, sin, smooth, TAU, type G } from "./pinceau";
import { pot, potFond, pousse, Rejet, tige } from "./plante";
import { Mue, MUE, RETOUR } from "./mue";
import type { Mode } from "./textes";

export type Humeur = "calme" | "joie" | "choc" | "doute" | "tendre" | "fier" | "dort";
export type Geste = "salue" | "boit" | "tire" | "eau" | "montre" | "rit" | "hoquet" | "secoue" | "applaudit" | "tombe" | "pete" | "phone" | "tousse" | "danse" | "rote" | "vomit";
/** Dressed for a number. */
export type Tenue = "lunettes" | "roule" | "bleu" | "casse" | "gilet" | "pharaon" | "canne" | "cowboy" | "arbitre" | "limier";
const DURE: Record<Geste, number> = { rote: 1.5, vomit: 4.2, salue: 1.8, boit: 3.4, tire: 4.6, eau: 3.4, montre: 1.6, rit: 1.8, hoquet: 0.6, secoue: 0.8, applaudit: 1.8, tombe: 1e9, pete: 1.5, phone: 600, tousse: 1.9, danse: 600 };
/** The body does not wait for its turn: these start at once, as their noises do. */
const CORPS: Partial<Record<Geste, true>> = { vomit: true, rote: true, tousse: true, pete: true, hoquet: true };
const JOINT = 112;
/** Where the far hand goes while he speaks. */
const PAROLES: P[] = [[-150, -70], [-120, 16], [-168, -20], [-104, -118], [-138, 40]];
type Objet = "verre" | "tel" | null;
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
  /** On the telephone, whatever else he does meanwhile. */
  private tel = false;
  /** What his far hand holds, and how much it is there. */
  private tient: Objet = "verre";
  private present = 1;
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
  private mue = new Mue();
  /** How thirsty the leaves are, how open the flower is, and where the joint was when he let go of it. */
  private soif = 0;
  private fleur = 0;
  private lance: P = [0, 0];
  private rejet = new Rejet();
  private mis = 0;
  private bleu = 0;
  /** One eyelid is later than the other. */
  private tard = 0;
  private cil = 0;
  private sorti = false;
  private smoke: Fumee[] = [];
  private fume = 0;
  private clin = 2;
  /** The voice, a moment ago; and what the hand says with it. */
  private avant = 0;
  private accent = 0;
  private main = 0;
  /** How fast he is being moved, and how far he has walked. */
  private va = 0;
  private pas = 0;
  private bouge = 0;
  private s = {
    hipY: new Ressort(0, 90, 0.5), lean: new Ressort(0, 60, 0.52), headX: new Ressort(0, 74, 0.5), headY: new Ressort(0, 84, 0.48), headR: new Ressort(0, 92, 0.52), beak: new Ressort(0, 620, 0.72), lid: new Ressort(0.1, 180, 0.9), brow: new Ressort(0, 170, 0.6), leg: new Ressort(1, 60, 0.7),
    ax: new Ressort(0, 84, 0.58), ay: new Ressort(0, 84, 0.58), bx: new Ressort(0, 84, 0.58), by: new Ressort(0, 84, 0.58), px: new Ressort(0, 420, 0.85), py: new Ressort(0, 420, 0.85), puff: new Ressort(0, 90, 0.7), fall: new Ressort(0, 26, 0.55), smile: new Ressort(0, 100, 0.8), wide: new Ressort(0, 120, 0.6),
    /** How much the far hand is held by the head: at the ear, at the beak. */
    colle: new Ressort(0, 120, 0.9),
    /** What only follows: crest, tail, feathers of both wings, bow tie. */
    huppe: new Ressort(0, 70, 0.28), queue: new Ressort(0, 60, 0.3), ta: new Ressort(0, 60, 0.3), tb: new Ressort(0, 60, 0.3), noeud: new Ressort(0, 90, 0.25),
  };
  /** Does something with his body, now or after what he is doing. */
  fait(g: Geste) {
    if (this.geste === "tombe") return;
    if (g === "phone") return void (this.tel = true);
    if (CORPS[g] || !this.geste || this.geste === "hoquet" || this.geste === "secoue") [this.geste, this.depuis] = [g, 0];
    // What has waited too long is no longer an answer to anything.
    else this.suite.push(g), (this.suite = this.suite.slice(-2));
  }
  releve() {
    this.geste = null;
    this.suite = [];
    this.tel = false;
  }
  raccroche() {
    this.tel = false;
  }
  arrete() {
    this.suite = this.suite.filter((g) => g !== "danse");
    if (this.geste === "danse") this.geste = null;
  }
  habille(t: Tenue | null) {
    if (t === this.tenue) return;
    this.tenue = t;
    this.mis = this.t;
  }
  /** The stage moves him by that much: he walks, and what is on the floor stays there. */
  marche(dx: number, dy: number, dt: number) {
    this.va = dt > 0 ? dx / dt : 0;
    this.pas += abs(dx) / 210;
    this.rejet.decale(-dx, -dy), this.mue.decale(-dx, -dy);
    for (const f of this.smoke) (f.x -= dx), (f.y -= dy);
  }
  /** The tie ends up where everybody's tie ends up. */
  private get bandeau() {
    return this.mode === "verre" && this.niveau > 0.74 && this.geste !== "tombe";
  }
  /** Seconds of a gesture. */
  static dure = (g: Geste) => DURE[g];
  get occupe(): Geste | null {
    return this.geste ?? (this.tel ? "phone" : null);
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
    const boit = ge === "boit" || ge === "eau";
    // --- At rest, and by mood -----------------------------------------------------------------
    let hipY = sin(t * 2) * 4 - beat * 16, lean = sway, headX = sin(t * 0.9) * 9 + sway * 130, headY = sin(t * 2 + 0.6) * 5 - beat * 10, headR = sin(t * 0.7) * 0.05 + sway * 0.9, lid = lerp(0.12, 0.5, n), brow = 0, leg = sin(t * 0.21) > -0.75 ? 1 : 0, smile = 0.35, wide = 0;
    // Hands, seen from the shoulders: a holds the microphone, b does the talking.
    let ax = 126, ay = -148 + headY, bx = -132, by = -40 + cos(t * 1.3) * 6, puff = 0, colle = 0;
    if (this.mode === "nuage") lid = lerp(0.34, 0.5, n) + this.coup * 0.08;
    if (this.mode === "nuage") headY += sin(t * 1.5) * 16 * n;
    if (this.humeur === "joie") [brow, smile, headY, wide] = [10, 1, headY - 14, 0.4];
    if (this.humeur === "choc") [brow, smile, headY, lid, headX, wide] = [18, -0.7, headY - 34, 0, headX - 24, 1];
    if (this.humeur === "doute") [brow, smile, headR, lid] = [-7, -0.25, headR + 0.2, lid + 0.22];
    if (this.humeur === "tendre") [brow, smile, headR, lid] = [6, 0.8, headR - 0.16, lid + 0.16];
    if (this.humeur === "fier") [brow, smile, headY, headR, lid] = [4, 0.7, headY - 24, headR - 0.14, lid + 0.3];
    if (this.humeur === "dort") [brow, smile, headY, headR, lid, leg] = [0, 0.1, 120 + sin(t * 1.4) * 8, 0.5, 1, 1];
    // Stressed syllables: the head lands on them, and the hand finds something else to say.
    this.accent += dt;
    if (this.voix > 0.32 && this.voix > this.avant + 0.16 && this.accent > 0.34) {
      if (!ge) (s.headY.v += 120 + 90 * random()), (s.headR.v += (random() - 0.35) * 1.5), (s.brow.v -= 60);
      if (this.accent > 0.6 && random() < 0.7) this.main = (this.main + 1 + floor(random() * (PAROLES.length - 1))) % PAROLES.length;
      this.accent = 0;
    }
    this.avant = lerp(this.avant, this.voix, 1 - exp(-dt * 9));
    if (this.voix > 0.02) {
      headY -= this.voix * 14;
      headR += sin(t * 2.7) * 0.05 * (0.4 + this.voix);
      if (!ge) [bx, by] = [PAROLES[this.main][0] + sin(t * 3.1) * 12, PAROLES[this.main][1] - this.voix * 22];
    }
    if (ge === "salue") [bx, by, headR, smile] = [-140 + sin(u * 11) * 42, -168 + abs(cos(u * 11)) * 8, headR + 0.12, 1];
    if (ge === "montre") [bx, by, headR, lean] = u < 0.16 ? [-120, 10, headR - 0.1, lean - 0.06] : [214, -20 - sin(u * 5) * 10, headR + 0.08, lean + 0.05];
    if (ge === "rit") [headY, headR, lid, smile, hipY] = [-26 + sin(u * 26) * 12, -0.3 + sin(u * 26) * 0.05, 0.86, 1, hipY + sin(u * 26) * 7];
    if (ge === "applaudit") [ax, ay, bx, by, smile] = [128 + sin(u * 22) * 20, -62, 214 - sin(u * 22) * 20, -44, 1];
    if (ge === "secoue") [headR, headX] = [sin(u * 42) * 0.4 * (1 - u), headX + sin(u * 42) * 30 * (1 - u)];
    // At the ear, unless the hand is needed; what he does then, he does to whoever is on the line too.
    if (this.tel && !boit && ge !== "tire" && ge !== "applaudit" && ge !== "danse") (colle = 1), ([bx, by] = [-40, -210]), (headR += 0.1), (lid = max(lid, 0.22));
    // He lifts what must be lifted, and looks elsewhere.
    if (ge === "pete") [hipY, lean, headX, headY, headR, lid, brow, smile, wide, bx, by] = [-10 + sin(u * 60) * 5 * max(0, 1 - u), 0.3, 40, 30, -0.3, u > 0.8 ? 0.1 : 0.85, u > 0.8 ? 18 : -6, u > 0.8 ? 1 : -0.4, 2.2 * max(0, 1 - u), -150, 40];
    if (ge === "hoquet") [hipY, headY, lid] = [u < 0.14 ? 46 : -34 * exp(-u * 5), u < 0.14 ? 30 : -70 * exp(-u * 5), 0];
    // Three coughs, bent in two, and what comes out with them.
    if (ge === "tousse") {
      const k = u % 0.52, hit = u < 1.56 ? exp(-k * 9) : 0;
      [hipY, lean, headX, headY, headR, lid, brow, smile, wide, puff] = [hipY + hit * 26, 0.2 + hit * 0.16, 30 + hit * 70, 40 + hit * 60, 0.24 + hit * 0.4, u < 1.56 ? 0.94 : 0.5, 14, u < 1.56 ? -0.9 : 0.8, 1.2, u < 1.56 ? 0.7 * (1 - hit) : 0];
      // At arm's length: nobody coughs into a telephone, nor on a drink.
      [colle, bx, by, ax, ay] = [0, -176, -120 + hit * 20, 92, -70];
      if (hit > 0.5 && u < 1.6) for (let i = 0; i < 2; i++) this.smoke.push({ x: this.mouth.x, y: this.mouth.y, vx: 160 + random() * 190, vy: -40 + random() * 90, r: 8 + random() * 8, age: 0, life: 0.9 + random() * 0.7 });
    }
    // All of it comes up; one bends, one waits, one feels better.
    if (ge === "rote") {
      const o = u > 0.42 && u < 1.15;
      [headY, headR, lid, brow, smile, puff, wide] = [u < 0.42 ? 50 : -34, u < 0.42 ? 0.3 : -0.36 + sin(u * 70) * 0.05, u < 0.42 ? 0.7 : 0.05, 16, u > 1.15 ? 0.8 : -0.5, u < 0.42 ? 1.3 : 0, o ? 1 : 0.2];
      [colle, bx, by] = this.tel ? [0, -170, -140] : [0, -140, 0];
      if (o && (this.fume -= dt) < 0) (this.fume = 0.16), this.smoke.push({ x: this.mouth.x + 10, y: this.mouth.y, vx: 210, vy: -30, r: 14, age: 0, life: 1.1, ring: true });
    }
    let jet = 0;
    if (ge === "vomit") {
      const v = u > 1.3 && u < 2.8, gros = 0.6 + 0.4 * abs(sin((u - 1.3) * 6.3));
      // Whatever he holds goes as far as possible behind him, and level.
      [colle, bx, by] = [0, -178, this.tel ? -110 : -70];
      if (u < 1.05) [headY, headR, headX, lid, brow, smile, puff, wide, hipY, ax, ay] = [24 + sin(u * 30) * 7 * u, 0.1 + sin(u * 19) * 0.08 * u, headX - 10, 0.02, 20, -1, 0.3 + u, 1, hipY + sin(u * 34) * 5 * u, 104, -60];
      // One last look at the ceiling.
      else if (u < 1.3) [headY, headX, headR, lid, brow, smile, puff, wide, hipY, lean, ax, ay] = [-40, -30, -0.24, 0, 22, -1, 1.7, 1.4, hipY - 14, -0.08, 90, 30];
      else if (v) [lean, headX, headY, headR, lid, brow, smile, wide, ax, ay, hipY] = [0.34, 66 + sin(u * 26) * 6, 112 + sin(u * 31) * 7 - gros * 16, 0.5, 1, 20, -1, 0, 26, 110, hipY + 10 + gros * 8];
      else [lean, headY, headX, headR, lid, brow, smile, ax, ay, puff] = [0.06, 34 + sin(u * 5) * 8, 10, -0.06, 0.55, 8, u > 3.3 ? 0.9 : -0.2, 92, -20, 0];
      if (v && u > 1.4 && this.bouge < 0.3) jet = gros;
    }
    if (ge === "danse") [hipY, lean, headX, headR, bx, by, ax, ay, smile, wide] = [-abs(sin(u * 7)) * 26, sin(u * 3.5) * 0.24, sin(u * 7) * 34, sin(u * 3.5) * 0.2, -140 + sin(u * 7) * 40, -120 - cos(u * 7) * 50, 126 + sin(u * 7) * 26, -150 + cos(u * 7) * 40, 1, 1];
    if (boit) {
      if (u < 0.35) [bx, by, headY] = [-110, 20, 24];
      else if (u < 2.3) [colle, bx, by, headR, headX, headY, lid, smile] = [1, 180, -90, -0.42, -8, 30, 0.92, 0];
      else [headR, lid, brow, bx, by, smile] = [sin(u * 34) * 0.22 * max(0, 3 - u), 0.02, 16, -120, 30, 0.9];
    }
    if (ge === "tire") {
      if (u < 0.5) [bx, by, headY] = [-110, 0, 40];
      else if (u < 1.9) [colle, bx, by, lid, puff, headR, smile, headY] = [1, 160, -130, 0.72, max(0, u - 0.7) / 1.2, -0.06, -0.2, 40];
      if (u >= 1.9 && u < 2.7) [bx, by, lid, puff, headY, brow] = [-110, 50, 0.08, 1.1, -30, 14];
      if (u >= 2.7) [lid, puff, headR, headY, smile, bx, by] = [0.9, 0, -0.4, -10, 1, -120, 40];
      if (u > 2.8 && u < 4.2 && (this.fume -= dt) < 0) {
        this.fume = 0.035;
        const m = this.mouth;
        this.smoke.push({ x: m.x, y: m.y, vx: 70 + random() * 80, vy: -90 - random() * 60, r: 9, age: 0, life: 2.6 + random() });
      }
      if (u > 3.6 && !this.smoke.some((f) => f.ring && f.age < 1.2)) this.smoke.push({ x: this.mouth.x, y: this.mouth.y, vx: 74, vy: -66, r: 12, age: 0, life: 4, ring: true });
    }
    // It takes a moment to reach the eyes.
    const vient = (boit && u > 2.2) || (ge === "tire" && u > 2.6) || (ge === "tousse" && u > 0.2);
    this.coup = vient ? min(1, this.coup + dt * 2.6) : max(0, this.coup - dt / 14);
    // One does not drink with a microphone in the way.
    if ((boit || ge === "tire") && u < 2.4) [ax, ay] = [84, 34];
    s.fall.to = ge === "tombe" ? 1 : 0;
    if (ge === "tombe") [lid, smile, headY, headR, brow, ax, ay, bx, by, leg] = [1, 0.5, 60, 0.35, 0, 130, 40, -130, 60, 0];
    // Smoke makes him greener, little by little; then there is no more flamingo.
    this.vert = lerp(this.vert, this.mode === "nuage" ? clamp((n - 0.16) * 0.95, 0, 0.66) : 0, 1 - exp(-dt * 0.5));
    const q = this.mue, avant = q.a, rend = q.r;
    q.step(dt, this.verdit >= 0);
    if (avant < 2.05 && q.a >= 2.05) this.lance = [this.hand[0], this.hand[1] - 40];
    if (rend < RETOUR.casse && q.r >= RETOUR.casse) this.vert = 0;
    this.soif = lerp(this.soif, q.empote && this.sec > 0.5 ? smooth((q.a - 3.9) / 1.6) : 0, 1 - exp(-dt * 5)), (this.fleur = q.empote && this.sec < 0.5 && q.a > MUE.pose ? min(1.4, this.fleur + dt * 1.3) : 0);
    if (q.a >= 0 && ge !== "tombe") {
      const { a, r } = q;
      leg = colle = 0;
      // It pulls. He looks up: something is wrong with the ceiling.
      if (r < 0 && a < MUE.vert) [lid, brow, wide, smile, headR, headY, bx, by] = [0, 18, 0.7, -0.5, -0.26 + sin(t * 40) * 0.03, headY + (a < 0.42 ? -8 : 26 * exp(-60 * (a - 0.5) * (a - 0.5))), -150, 10];
      // It is coming up, and he holds it in.
      else if (r < 0 && a < MUE.jaillit) { const k = (a - MUE.vert) / (MUE.jaillit - MUE.vert); [lean, headX, headR, headY, lid, brow, smile, puff, wide, hipY, bx, by, ax, ay] = [-0.05, sin(t * 47) * 7 * k, sin(t * 39) * 0.07 * k, -30 * k, 0.02, 20, -1, 0.3 + 1.5 * k, 0.6 + k, -8 * k + sin(t * 53) * 5 * k, -166, -30 - 50 * k, 168, -40 - 60 * k]; }
      else if (r < 0 && a < MUE.saute) [headX, headY, headR, lid, brow, smile, wide, hipY, bx, by, ax, ay] = [0, a < 2.24 ? -46 : 34, a < 2.24 ? -0.2 : 0.1, 0, 20, a < 2.24 ? 0.2 : -0.6, 1.4, a < 2.24 ? -8 : 34, a < 2.24 ? -170 : -110, a < 2.24 ? -110 : 60, a < 2.24 ? 170 : 104, a < 2.24 ? -120 : 30];
      else if (r < 0 && a < MUE.pose) [headY, headR, lid, brow, smile, wide, hipY, bx, by, ax, ay] = [-24, -0.12, 0, 20, 0.6, 1.4, -6, -170, -120, 168, -130];
      // There. He sways, and is told nothing any more.
      else if (r < 0) {
        const k = smooth((a - MUE.pose) / 0.5), so = this.soif;
        [lean, headX, headR, headY, hipY, bx, by, ax, ay] = [0.05 * sin(t * 0.8) - 0.05, 10 * sin(t * 0.8) + 14 * so, 0.08 * sin(t * 0.8 + 1) + 0.16 * so, lerp(44, headY + 50 * so, k), -14, -150, -96 + 8 * sin(t) + 70 * so, 150, -90 + 8 * sin(t + 1)];
        if (!this.voix) (lid = lerp(0, this.fleur ? 0.36 : 0.62, k)), (smile = this.fleur ? 1 : lerp(0.2, 1 - 0.8 * so, k)), (brow = lerp(16, 2, k));
      }
      // Something wants out.
      else if (r < RETOUR.casse) [headX, headR, headY, lid, brow, smile, puff, wide, bx, by, ax, ay] = [sin(t * 50) * 9 * r, sin(t * 43) * 0.12 * r, 30, 0, 20, -0.9, 1.5 * r / RETOUR.casse, 1, -130, 0, 130, -20];
      else if (r < RETOUR.pose) [headY, headR, lid, brow, smile, wide, bx, by, ax, ay] = [-30, -0.2, 0, 18, 1, 1.5, -172, -110, 168, -130];
      // Off it comes, to the last leaf.
      else { const k = 1 - (r - RETOUR.pose) / (RETOUR.fini - RETOUR.pose); [headR, headX, hipY, lid, smile, wide] = [sin(r * 40) * 0.38 * k, sin(r * 40) * 26 * k, 14 * k + sin(r * 48) * 5 * k, 0.8 * k, 0.8, 1.3 * k]; }
    }
    // Being moved: he trots, and leans where he goes.
    const vite = clamp((abs(this.va) - 40) / 260), sens = this.va < 0 ? -1 : 1;
    this.bouge = lerp(this.bouge, ge === "tombe" ? 0 : vite, 1 - exp(-dt * 14));
    if (this.bouge > 0.02) (leg = lerp(leg, 0, this.bouge)), (hipY -= abs(sin(this.pas * TAU)) * 15 * this.bouge), (lean += 0.12 * sens * this.bouge), (headX += sin(this.pas * TAU) * 16 * this.bouge);
    this.va *= exp(-dt * 20);
    // --- Eyelids, now and then: shut fast, open slowly ----------------------------------------------
    if ((this.clin -= dt) < 0) this.clin = random() < 0.16 ? 0.42 : 1.6 + random() * 3.4;
    const L = this.mode === "nuage" ? 0.2 + n * 0.5 : 0.2;
    this.cil = this.clin < L ? smooth(min(1, (L - this.clin) / 0.05)) * smooth(this.clin / (L * 0.6)) : 0;
    this.tard = lerp(this.tard, max(s.lid.x, this.cil), 1 - exp(-dt * lerp(60, 6, this.mode === "eau" ? 0 : n)));
    const h = this.head, dx = this.regard.x - h.x, dy = this.regard.y - h.y, far = max(80, hypot(dx, dy)), saut = floor(t * 0.7);
    s.px.to = clamp(dx / far, -1, 1) * 7 + sin(saut * 12.9) * 1.6 + sin(t * 1.7) * 3 * n, (s.py.to = clamp(dy / far, -1, 1) * 6 + sin(saut * 7.3) * 1.2 + cos(t * 1.3) * 3 * n);
    const but = { hipY, lean, headX, headY, headR, lid, brow, leg, smile, ax, ay, bx, by, puff, wide, colle };
    for (const k in but) s[k as keyof typeof but].to = but[k as keyof typeof but];
    s.beak.to = this.voix * 1.15 + (ge === "rit" ? 0.5 + sin(u * 26) * 0.3 : 0) + (this.humeur === "choc" ? 0.4 : 0) + (ge === "tire" && u > 2.8 && u < 4.1 ? 0.35 : 0) + (ge === "tousse" && u < 1.56 ? exp(-(u % 0.52) * 7) : 0) + (ge === "rote" && u > 0.42 && u < 1.15 ? 1 : 0) + (ge === "vomit" && u > 1.3 && u < 2.8 ? 1.25 : 0) + (q.vert && q.a < 2.24 ? 1.2 : 0) + (q.r > RETOUR.casse && q.r < RETOUR.pose ? 0.9 : 0) + (boit && u > 0.6 && u < 2.2 ? 0.12 : 0);
    // What follows, follows late.
    s.huppe.to = clamp(-s.headY.v * 0.0011 - s.headR.v * 0.14 + s.wide.x * 0.1, -0.5, 0.5), (s.queue.to = clamp(s.hipY.v * 0.0014 + s.lean.v * 0.3 + sin(this.pas * TAU) * 0.2 * this.bouge, -0.5, 0.5));
    (s.ta.to = clamp(-s.ax.v * 0.0014, -0.9, 0.9)), (s.tb.to = clamp(-s.bx.v * 0.0014, -0.9, 0.9)), (s.noeud.to = clamp((s.headY.v + s.hipY.v) * 0.0016, -0.6, 0.6));
    for (const r of Object.values(s)) r.step(dt);
    // From one thing to another: it goes, then the other comes.
    const veut: Objet = ge === "applaudit" || (this.mue.a > 2.05 && this.mue.r < RETOUR.pose) ? null : this.tel && !boit && ge !== "tire" ? "tel" : "verre";
    if (this.tient !== veut) (this.present -= dt * 9) <= 0 && ((this.tient = veut), (this.present = 0));
    else this.present = min(1, this.present + dt * 6);
    const m = this.mouth;
    this.rejet.step(dt, jet, m.x, m.y, 130 + 80 * sin(u * 9));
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
    if (this.mode === "nuage" && ge !== "tombe" && this.tient === "verre" && random() < dt * 5) { const b = this.hand, [bx, by, br] = this.braise; this.smoke.push({ x: b[0] + bx + cos(br) * (JOINT + 10), y: b[1] + by + sin(br) * (JOINT + 10), vx: 6 - random() * 12, vy: -46, r: 3, age: 0, life: 1.6 }); }
  }
  /** Tip of the neck, seen from the feet. */
  get head() {
    const { s } = this;
    return { x: 74 + s.headX.x + s.lean.x * 60, y: -560 + s.hipY.x + s.headY.x };
  }
  /** Something on his head, seen from the feet. */
  private surTete(x: number, y: number): P {
    const h = this.head, r = this.s.headR.x;
    return [h.x + cos(r) * x - sin(r) * y, h.y + sin(r) * x + cos(r) * y];
  }
  private get mouth() {
    const [x, y] = this.surTete(62, 40);
    return { x, y };
  }
  /** Where a wing starts, wherever the body leans. */
  private epaule(k: "a" | "b"): P {
    const r = this.s.lean.x * 0.6, [x, y] = k === "a" ? [18, -20] : [-22, -44];
    return [x * cos(r) - y * sin(r), -250 + this.s.hipY.x + x * sin(r) + y * cos(r)];
  }
  /** How far the glass is tipped. */
  private get penche() {
    const u = this.geste === "boit" || this.geste === "eau" ? this.depuis : -1;
    return u > 0.6 && u < 2.2 ? -1.05 * smooth((u - 0.6) / 0.5) : 0;
  }
  /** The far hand: free, or exactly where the head wants it. */
  private get hand(): P {
    const { s } = this, [x, y] = this.epaule("b"), lx = x + s.bx.x, ly = y + s.by.x, k = clamp(s.colle.x);
    if (k < 0.01) return [lx, ly];
    const m = this.mouth, p = this.penche, [cx, cy]: P = this.tient === "tel" ? this.surTete(-4, 34) : this.mode === "nuage" ? [m.x + 22, m.y + 18] : [m.x - 72 * sin(p) + 9, m.y + 72 * cos(p) + 15];
    return [lerp(lx, cx, k), lerp(ly, cy, k)];
  }
  draw(g: G) {
    const { mue } = this, y = mue.onde, e = mue.tasse;
    g.save(), g.scale(1 + e, 1 - e), g.translate(0, mue.saut), mue.tourne(g, false);
    if (y === null) (this.feuillu = mue.vert), this.corps(g);
    else for (const bas of [false, true]) {
      // Pink above, green below, and nothing brown in between.
      const vague = (x: number) => y + 9 * sin(x * 0.05 + this.t * 11) + 5 * sin(x * 0.11 - this.t * 7);
      g.save(), g.beginPath(), g.moveTo(-420, vague(-420));
      for (let x = -400; x <= 420; x += 20) g.lineTo(x, vague(x));
      g.lineTo(420, bas ? 90 : -1000), g.lineTo(-420, bas ? 90 : -1000), g.closePath(), g.clip(), (this.feuillu = bas), this.corps(g), g.restore();
    }
    mue.tourne(g, true), this.plantoir(g), g.restore();
    this.reste(g), mue.draw(g);
  }
  /** What he was smoking turns twice in the air, and ends up planted next to him. */
  private plantoir(g: G) {
    const { a, r } = this.mue;
    if (this.mode !== "nuage" || a < 2.05 || r >= RETOUR.casse) return;
    const q = clamp((a - 2.05) / 1.3), [x0, y0] = this.lance, x = lerp(x0, -34, q), y = lerp(y0, -212, q) - 4 * 210 * q * (1 - q) - this.mue.saut, v = a - 3.35, rot = q < 1 ? lerp(-0.95, -1.75 + TAU * 2, q) : -1.75 + 0.3 * exp(-7 * v) * sin(26 * v);
    g.save(), g.translate(x, y), g.rotate(rot), roule(g, JOINT * 0.84, 5.6, 10, { t: this.t, chaud: 0 }), g.restore();
    if (q === 1) volutes(g, x + cos(rot) * 102, y + sin(rot) * 102 - 4, 90, this.t, 0.8);
  }
  private feuillu = false;
  private corps(g: G) {
    const c = this.teinte, { s, t } = this, n = this.niveau, fall = s.fall.x, hy = s.hipY.x, eau = this.mode === "eau";
    g.save();
    // Asleep on his side.
    g.translate(fall * -40, fall * -46);
    g.rotate(-fall * 1.32);
    g.lineCap = g.lineJoin = "round";
    // --- Legs ----------------------------------------------------------------------------------
    const up = s.leg.x, hip = -196 + hy, vole = clamp(-this.mue.saut / 90), b = this.bouge, trot = (d: number): P => { const q = (this.pas + d) % 1, a = q < 0.5 ? 1 - q * 4 : (q - 0.5) * 4 - 1; return [a * 52 * b * (this.va < 0 ? -1 : 1), q < 0.5 ? 0 : -58 * sin((q - 0.5) * TAU) * b]; };
    const la = this.mue.pot, vase = (f: () => void) => la && (g.save(), g.translate(la[0], -this.mue.saut), g.rotate(la[1]), f(), g.restore());
    vase(() => potFond(g));
    if (!this.mue.empote) { const l = trot(0.5), r = trot(0); patte(g, -16, hip, lerp(-24, 2, up) + l[0], lerp(0, -108, up) + l[1] - 62 * vole, up + 0.5 * vole + clamp(-l[1] / 80), c("#a92a56"), c(OMBRE)), patte(g, 14, hip, 12 + r[0], r[1] - 74 * vole, 0.6 * vole + clamp(-r[1] / 80), c("#c93a68"), c("#f2638a")); }
    // --- Far wing, tail, body ------------------------------------------------------------------
    const [bx, by] = this.epaule("b"), [hx, hby] = this.hand, front = this.tient === "tel" && s.colle.x > 0.3, loin = { x: bx, y: by, hx, hy: hby, l: 122, cote: hx > bx + 60 && this.tient !== "tel" ? 1 : -1, traine: s.tb.x, c: [c(OMBRE), c("#c93565"), c("#a92a56"), c("#ee6b92")] as const, t }, tenu = (x: number, y: number) => this.objet(g, x, y);
    g.save(), g.translate(0, -250 + hy), g.rotate(s.lean.x * 0.6), queue(g, c, t, s.wide.x, s.queue.x), g.restore();
    aile(g, loin, true, !front, tenu);
    g.save(), g.translate(0, -250 + hy), g.rotate(s.lean.x * 0.6);
    // He breathes, and he is soft. So much water has to be somewhere.
    const mou = clamp(s.hipY.v * 0.00035, -0.07, 0.07), air = 0.008 * sin(t * 2 + 1);
    g.scale(1 - mou + air + (eau ? n * 0.2 + sin(t * 5) * 0.025 * n : 0), 1 + mou + air + (eau ? n * 0.26 - sin(t * 5) * 0.03 * n : 0));
    const jaune = this.tenue === "casse" || this.tenue === "gilet", gris = this.mode === "nuage";
    buste(g, c, { gilet: jaune ? "#dff02e" : gris ? "#234f63" : eau ? "#1c7fa6" : "#3b1c5a", revers: jaune ? "#f6ff8f" : gris ? "#397a8f" : eau ? "#35a5cf" : "#623295", paillette: gris ? "#4fa3a0" : "#c58bff", t });
    g.restore();
    vase(() => pot(g, t, this.sec, back((this.mue.a - MUE.pose) * 5), back((this.mue.a - MUE.plante) * 4), clamp(this.fleur * 2)));
    // --- Neck, with whatever is going down it, or up ---------------------------------------------
    const h = this.head, u = this.depuis, boit = this.geste === "boit" || this.geste === "eau", r = s.lean.x * 0.6, nx = 56 * cos(r) + 54 * sin(r), ny = -250 + hy + 56 * sin(r) - 54 * cos(r);
    const neck = cou(nx, ny, h.x, h.y, s.headR.x, (q) => s.puff.x * 15 * sin(q * PI) + (boit ? boule(q, u - 0.85) : this.geste === "vomit" ? boule(q, u - 0.35, true) + (u > 1.3 && u < 2.8 ? 7 * sin(q * 9 - u * 24) : 0) : this.geste === "rote" ? boule(q, u + 0.1, true) : 0)), { gauche, droite } = neck;
    peintCou(g, c, neck);
    tige(g, gauche, droite, this.vert * this.mue.garde, t, (i) => this.mue.cou(i), this.soif);
    const laine = this.tenue === "roule" ? clamp((t - this.mis) / 5) : 0;
    if (laine) pull(g, gauche, droite, laine);
    // --- Bow tie: straight at first ------------------------------------------------------------
    if (!this.bandeau && !laine) noeud(g, lerp(gauche[7][0], droite[7][0], 0.4), lerp(gauche[7][1], droite[7][1], 0.4), 0.18 + n * 0.75 + s.noeud.x * 0.3 + sin(t * 1.4) * 0.04, s.noeud.x);
    this.face(g, h.x, h.y);
    const [ax, ay] = this.epaule("a");
    aile(g, { x: ax, y: ay, hx: ax + s.ax.x, hy: ay + s.ay.x, l: 108, cote: 1, traine: s.ta.x, c: [c(VIF), c("#ee4775"), c(OMBRE), c("#ff92ae")], t }, true, true, this.micro ? (x, y) => micro(g, x, y, -0.5 + s.headR.x * 0.4) : undefined);
    if (front) aile(g, loin, false, true, tenu);
    // Older by forty years.
    if (this.tenue === "canne") {
      for (const [q, w] of [["#5b3216", 17], ["#a8683a", 9]] as const) {
        g.strokeStyle = q;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(hx - 34, hby + 6);
        g.quadraticCurveTo(hx - 26, hby - 34, hx, hby - 26);
        g.quadraticCurveTo(hx + 16, hby - 20, hx + 12, hby + 14);
        g.lineTo(hx + 2, -2);
        g.stroke();
      }
    }
    g.restore();
  }
  /** What does not move with him. */
  private reste(g: G) {
    const eau = this.mode === "eau";
    if (!this.rejet.vide) this.rejet.draw(g);
    // --- Smoke stays where it is ---------------------------------------------------------------
    for (const f of this.smoke) {
      const a = 1 - f.age / f.life;
      if (f.bulle) {
        g.globalAlpha = clamp(a * 3) * 0.8;
        g.fillStyle = eau ? "#5cd6ff" : "rgba(255,244,200,.35)";
        g.strokeStyle = "#fff6d8";
        g.lineWidth = 2.5;
        disc(g, f.x, f.y, min(f.r, 13));
        g.fill();
        if (!eau) g.stroke();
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
    const nausee = this.geste === "vomit" ? clamp(this.depuis * 1.2) * clamp(3.6 - this.depuis) * 0.72 : 0, vert = max(this.feuillu ? 0.86 : 0, nausee);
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
  /** Where the joint starts from the hand, and which way it points. */
  private get braise(): [number, number, number] { const k = clamp(this.s.colle.x); return [lerp(-20, -30, k), lerp(20, -22, k), lerp(-0.95, 0.1 + this.s.headR.x * 0.5, k)]; }
  /** What the far hand holds. */
  private objet(g: G, x: number, y: number) {
    if (!this.tient || this.present <= 0.01 || (this.geste === "tombe" && this.mode === "nuage")) return;
    const k = smooth(this.present), u = this.geste === "boit" || this.geste === "eau" ? this.depuis : -1;
    g.save(), g.translate(x, y);
    if (this.tient === "tel") {
      // The old kind, that one can hang up on somebody.
      g.rotate(lerp(-0.3, this.s.headR.x - 0.62, clamp(this.s.colle.x))), g.scale(k, k), g.translate(8, -6);
      g.fillStyle = "#17948b", box(g, -15, -56, 26, 112, 13), g.fill();
      for (const d of [-1, 1]) (g.fillStyle = "#17948b"), box(g, -12, d * 50 - 21, 45, 42, 14), g.fill(), (g.fillStyle = "#1fb5a8"), box(g, -14, d * 50 - 22, 42, 39, 14), g.fill(), (g.fillStyle = "#127f78"), box(g, 27, d * 50 - 15, 8, 28, 4), g.fill();
      g.fillStyle = "#1fb5a8", box(g, -15, -56, 22, 112, 11), g.fill(), (g.fillStyle = "rgba(255,255,255,.3)"), box(g, -11, -42, 5, 84, 3), g.fill();
    } else if (this.mode === "nuage") {
      // Between two feathers; when he pulls, the tip is in the beak and all of it can be seen.
      const k2 = clamp(this.s.colle.x), chaud = this.geste === "tire" ? clamp((this.depuis - 0.7) * 4) * clamp((2 - this.depuis) * 4) : 0, [bx, by, br] = this.braise;
      g.translate(bx, by), g.rotate(br), g.scale(k, k), roule(g, JOINT, 5.6, 10.5, { t: this.t, chaud }), g.restore(), g.save();
      if (k > 0.9) { const q = JOINT + 8; volutes(g, x + bx + cos(br) * q, y + by + sin(br) * q - 4, 96, this.t, 1 - 0.5 * k2); }
    } else this.verre(g, k, u);
    g.restore();
  }
  /** A glass: held flat, however much he leans; what is in it knows no other way. */
  private verre(g: G, k: number, u: number) {
    const p = this.penche + (u < 0 ? sin(this.t * 1.1) * 0.12 * this.niveau : 0) + (this.geste === "tombe" ? 1.4 : 0), full = u > 0 ? 1 - smooth((u - 0.7) / 1.4) : 1, flot = clamp(this.s.bx.v * 0.0012, -0.35, 0.35);
    g.translate(0, -14), g.rotate(p), g.scale(k, k);
    if (this.mode === "verre") {
      const cone = () => (g.beginPath(), g.moveTo(-46, -80), g.lineTo(46, -80), g.lineTo(4, -26), g.lineTo(-4, -26), g.closePath());
      g.fillStyle = "rgba(255,255,255,.4)", box(g, -3, -28, 6, 42, 3), g.fill(), disc(g, 0, 16, 25, 6), g.fill();
      if (full > 0.02) {
        g.save(), cone(), g.clip(), g.translate(0, -26 - 46 * full), g.rotate(-p * 0.9 + flot);
        g.fillStyle = "#ffb52e", g.fillRect(-90, 0, 180, 120), (g.fillStyle = "#ffd36b"), g.fillRect(-90, 0, 180, 6), g.restore();
      }
      g.fillStyle = "rgba(255,255,255,.2)", cone(), g.fill(), (g.fillStyle = "rgba(255,255,255,.55)"), g.beginPath(), g.moveTo(-36, -74), g.lineTo(-28, -74), g.lineTo(-8, -40), g.lineTo(-10, -38), g.fill();
      g.strokeStyle = "rgba(255,255,255,.7)", (g.lineWidth = 3), g.beginPath(), g.moveTo(-46, -80), g.lineTo(46, -80), g.stroke();
      if (u < 0.6 || u > 2.6) (g.fillStyle = "#c7203f"), disc(g, 25, -86, 9.5), g.fill(), (g.fillStyle = "#ff4a68"), disc(g, 24, -87, 8), g.fill(), (g.fillStyle = "rgba(255,255,255,.7)"), disc(g, 21, -90, 2.4), g.fill();
    } else {
      g.fillStyle = "rgba(255,255,255,.26)", box(g, -26, -80, 52, 96, 9), g.fill();
      if (full > 0.02) g.save(), box(g, -22, -76, 44, 88, 7), g.clip(), g.translate(0, 12 - 80 * full), g.rotate(-p * 0.9 + flot), (g.fillStyle = "#5cc9ff"), g.fillRect(-90, 0, 180, 140), (g.fillStyle = "#b5e9ff"), g.fillRect(-90, 0, 180, 5), g.restore();
      g.fillStyle = "rgba(255,255,255,.5)", box(g, -19, -70, 6, 66, 3), g.fill();
    }
  }
  private face(g: G, x: number, y: number) {
    const { s, t, niveau: n, mode, coup } = this, porte = { t, tenue: this.tenue, mis: this.mis, bandeau: this.bandeau, niveau: n, mode };
    g.save();
    g.translate(x, y);
    g.rotate(s.headR.x);
    const f: Tete = { t, n, mode, coup, ouvert: clamp(s.beak.x), sourire: s.smile.x, joues: clamp(s.puff.x), lid: [max(clamp(s.lid.x) + n * 0.12, this.cil), this.tard], sourcil: s.brow.x, vers: [s.px.x, s.py.x], large: s.wide.x, huppe: s.huppe.x };
    const f0 = this.mue.garde * this.vert, b = this.mue.buisson, tr = this.mue.a >= 0 && this.mue.a < 0.6 ? 5 * sin(t * 60) : 0;
    // Sucked in: behind the face, not across it.
    if (f0 > 0.03 && this.mue.garde < 1) pousse(g, -4 + tr, -44 + 60 * (1 - this.mue.garde), f0, t);
    visage(g, this.teinte, f);
    if (f0 > 0.03 && this.mue.garde === 1) pousse(g, -4 + tr, -44 + 60 * (1 - this.mue.garde), f0, t);
    if (b > 0.02) g.save(), g.translate(-4, -44), g.scale(b, b), pousse(g, 0, 0, 1, t, this.soif, back(this.fleur - 0.1)), g.restore();
    coiffe(g, porte);
    bec(g, f);
    g.restore();
    if (this.geste !== "tombe") ronde(g, porte, x, y);
  }
}
