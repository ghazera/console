// The change, as a small number: the shoot goes in, green comes up from the feet, it all bursts out, he jumps, the pot slides under him. And back.
import { clamp, cos, disc, exp, lerp, max, PI, random, sin, smooth, TAU, type G } from "./pinceau";
import { feuille } from "./plante";

/** Seconds, on the way there: green starts, the bush bursts, he jumps, he lands, the label is planted. */
export const MUE = { vert: 0.85, jaillit: 1.95, saute: 2.5, pose: 3.1, plante: 3.42 };
/** And on the way back: the pot breaks, he lands, he shakes it off, it is over. */
export const RETOUR = { casse: 0.55, pose: 1.02, fini: 1.7 };
const SOL = 24, CIEL = -760;

/** One clock each way; below zero, it is not running. */
export class Mue {
  a = -1;
  r = -1;
  private l: { x: number; y: number; vx: number; vy: number; a: number; va: number; l: number; k: number; q: "feuille" | "terre" | "eclat"; age: number }[] = [];
  /** In the pot, or on the way to it. */
  get la() {
    return this.a >= 0 && this.r < RETOUR.casse;
  }
  /** Both feet in the earth. */
  get empote() {
    return this.a >= MUE.pose && this.r < RETOUR.casse;
  }
  /** How high the green has come: a height, or nothing if it is not coming. */
  get onde() {
    return this.a > MUE.vert && this.a < MUE.jaillit ? lerp(SOL, CIEL, smooth((this.a - MUE.vert) / (MUE.jaillit - MUE.vert)) ** 0.9) : null;
  }
  get vert() {
    return this.a >= MUE.jaillit && this.r < RETOUR.casse;
  }
  /** His feet leave the floor. */
  get saut() {
    const vol = (q: number, h: number) => (q > 0 && q < 1 ? -4 * h * q * (1 - q) : 0);
    return this.r >= 0 ? vol((this.r - RETOUR.casse) / (RETOUR.pose - RETOUR.casse), 150) : vol((this.a - MUE.saute) / (MUE.pose - MUE.saute), 205);
  }
  /** Above zero, flatter; below, longer. */
  get tasse() {
    const { a, r } = this, choc = (u: number, k: number) => (u > 0 ? k * exp(-6 * u) * cos(19 * u) : 0), file = (u: number, k: number) => (u > 0 && u < 0.4 ? -k * (1 - u / 0.4) : 0);
    if (r >= 0) return r < RETOUR.casse ? 0.13 * smooth(r / RETOUR.casse) + 0.022 * sin(r * 70) * clamp(r * 3) : file(r - RETOUR.casse, 0.13) + choc(r - RETOUR.pose, 0.12);
    return a < 0 ? 0 : a < MUE.saute ? 0.12 * smooth((a - 2.24) / 0.24) : a < MUE.pose ? file(a - MUE.saute, 0.12) : choc(a - MUE.pose, 0.17);
  }
  /** The shoot trembles, is sucked in; later, a whole bush at once. How much of what smoke gave is left, and the size of the burst. */
  get garde() {
    return this.a < 0 || this.r >= RETOUR.casse ? 1 : 1 - smooth((this.a - 0.42) / 0.24);
  }
  get buisson() {
    if (!this.vert) return 0;
    const u = this.a - MUE.jaillit;
    return 1 - exp(-7 * u) * cos(15 * u) + (this.r >= 0 ? 0.04 * sin(this.r * 64) - 0.16 * smooth(this.r / RETOUR.casse) : 0);
  }
  /** The leaves along the neck come out as the green goes by. */
  cou(i: number) {
    if (this.a < 0 || this.r >= RETOUR.casse) return 0;
    const u = this.a - 1.46 - i * 0.055;
    return u > 0 ? 1 - exp(-9 * u) * cos(17 * u) : 0;
  }
  /** Where the pot is, and how it leans while it brakes. */
  get pot(): [number, number] | null {
    if (this.a < MUE.saute - 0.06 || this.r >= RETOUR.casse) return null;
    const u = clamp((this.a - MUE.saute + 0.06) / 0.46), v = this.a - MUE.saute - 0.4;
    return [-900 * (1 - u) ** 3, u < 1 ? -0.16 * (1 - u) : 0.09 * exp(-7 * v) * sin(17 * v)];
  }
  seme(n: number, x: number, y: number, v: number, q: "feuille" | "terre" | "eclat", large = 60) {
    for (let i = 0; i < n && this.l.length < 80; i++) {
      const a = -PI * random();
      this.l.push({ x: x + (random() - 0.5) * large * 2, y: y + (random() - 0.5) * 50, vx: cos(a) * v * (0.4 + random() * 0.8), vy: sin(a) * v * (0.5 + random() * 0.7), a: random() * TAU, va: (random() - 0.5) * 12, l: q === "feuille" ? 26 + random() * 30 : q === "terre" ? 5 + random() * 9 : 26 + random() * 30, k: i, q, age: 0 });
    }
  }
  decale(x: number, y: number) {
    for (const p of this.l) (p.x += x), (p.y += y);
  }
  /** `verdit`: he is told to change, or to come back. */
  step(dt: number, verdit: boolean) {
    const a = this.a, r = this.r, passe = (av: number, ap: number, s: number) => av < s && ap >= s;
    if (verdit) (this.r = -1), (this.a = max(0, a) + (a < 0 ? 0 : dt));
    // Called back before anything could be seen: he simply stays as he was.
    else if (a >= 0 && r < 0 && a < MUE.vert) this.a = -1;
    else if (a >= 0) (this.r = r < 0 ? 0 : r + dt), this.r > RETOUR.fini && (this.a = this.r = -1);
    if (verdit) {
      if (passe(a, this.a, MUE.jaillit)) this.seme(16, 70, -640, 520, "feuille");
      if (passe(a, this.a, MUE.pose)) this.seme(16, 0, -215, 460, "terre", 100), this.seme(5, 0, -230, 380, "feuille", 90);
    } else if (this.a >= 0 && passe(r, this.r, RETOUR.casse)) this.seme(24, 40, -430, 640, "feuille", 90), a > MUE.saute && (this.seme(11, 0, -120, 560, "eclat", 110), this.seme(16, 0, -170, 520, "terre", 100));
    if (!this.l.length) return;
    for (const p of this.l) {
      const f = p.q === "feuille"; p.age += dt;
      if (p.y >= 0 && p.vy >= 0) { (p.y = 0), (p.vx *= exp(-dt * 9)), (p.va = 0), (p.x += p.vx * dt); if (p.vy > 260 && !f) p.vy *= -0.3; else p.vy = 0; if (p.vy < 0) p.y = -1; continue; }
      // Leaves take their time.
      if (f) (p.vx *= exp(-dt * 1.7)), (p.vy = p.vy * exp(-dt * 1.7) + 520 * dt), (p.x += 46 * sin(p.age * 4 + p.k) * dt); else p.vy += 1700 * dt;
      (p.x += p.vx * dt), (p.y += p.vy * dt), (p.a += p.va * dt);
    }
    this.l = this.l.filter((p) => p.age < (p.q === "feuille" ? 3.4 : 1.7));
  }
  draw(g: G) {
    for (const p of this.l) {
      const o = clamp(((p.q === "feuille" ? 3.4 : 1.7) - p.age) * 2.5);
      g.globalAlpha = o;
      if (p.q === "feuille") feuille(g, p.x, p.y, p.l, p.a, p.k, 1.2);
      else if (p.q === "terre") (g.fillStyle = p.k % 2 ? "#5a3826" : "#3a2218"), disc(g, p.x, p.y, p.l, p.l * 0.75, p.a), g.fill();
      else {
        const l = p.l; g.save(), g.translate(p.x, p.y - 6), g.rotate(p.a), (g.fillStyle = p.k % 3 ? "#d9713f" : "#a34a26"), g.beginPath(), g.moveTo(-l, -l * 0.5), g.lineTo(l * 0.7, -l * 0.7), g.lineTo(l, l * 0.3), g.lineTo(-l * 0.2, l * 0.7), g.closePath(), g.fill(), (g.fillStyle = "rgba(255,255,255,.2)"), g.beginPath(), g.moveTo(-l, -l * 0.5), g.lineTo(l * 0.7, -l * 0.7), g.lineTo(l * 0.6, -l * 0.4), g.closePath(), g.fill(), g.restore();
      }
    }
    g.globalAlpha = 1;
  }
  /** Leaves that turn around him, where the green is. `devant`: those in front. */
  tourne(g: G, devant: boolean) {
    const y = this.onde; if (y === null) return;
    const bas = clamp((-y - 120) / 90), haut = clamp((-y - 330) / 90), R = lerp(lerp(70, 172, bas), 92, haut), x = lerp(0, 52, haut), k = clamp((this.a - MUE.vert) * 6);
    for (let i = 0; i < 11; i++) {
      const a = this.a * 9 + (i / 11) * TAU, s = sin(a);
      if (s > 0 === devant) feuille(g, x + R * cos(a), y + 26 * s + 34 * sin(i * 2.4), (38 + 16 * s + (i % 3) * 7) * k, a + PI / 2 + 0.5 * sin(this.a * 11 + i), i, 1.15);
    }
  }
}
