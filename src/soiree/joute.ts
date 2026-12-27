// One against the other: two heads at the top, their points, and the little things every duel needs.
import { back, box, clamp, cos, disc, lerp, max, min, PI, sin, smooth, TAU, write, type G } from "./pinceau";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { CX, son } from "./outils";
import { tete } from "./tetes";

/** Left, right: the same colours everywhere. */
export const CAMP = ["#ff5d8f", "#5cc9ff"] as const;
export const cote = (i: Qui) => (i ? 1 : -1);
/** A duel says who won; -1: nobody. */
export interface Issue {
  ok: boolean;
  note: number;
  duel: Qui | -1;
}
export class Joute {
  readonly pts: [number, number] = [0, 0];
  private quand = [-9, -9];
  /** In the picture itself: no heads at the top. */
  readonly but: number;
  private j: Jeu;
  private dite = false;
  constructor(j: Jeu, but: number) {
    this.j = j;
    this.but = but;
    j.joie = [0.3, 0.3];
    j.fait = [false, false];
  }
  get fini() {
    return this.pts[0] >= this.but || this.pts[1] >= this.but;
  }
  /** Who is ahead. */
  get tete(): Qui | -1 {
    const [a, b] = this.pts;
    return a > b ? 0 : b > a ? 1 : -1;
  }
  marque(i: Qui) {
    const { j } = this;
    this.pts[i]++;
    this.quand[i] = j.temps;
    j.joie[i] = 1;
    j.joie[1 - i] = -0.8;
    j.signe(i, "oui");
    j.signe((1 - i) as Qui, "non");
    j.sono.jouer("bon", { vol: 0.7, ...son(i) });
    j.scene.eclat(CX + cote(i) * 400, 92, CAMP[i], 18, 340);
  }
  /** What he says after a point: the point itself, or that the next one is the last. */
  async commente(id: string | null = null, humeur: "joie" | "choc" = "joie") {
    const { j } = this;
    if (id) await j.dire(id, humeur, Math.random() < 0.4 ? "rit" : "montre");
    else if (Math.random() < 0.6) await j.dire(j.une("point"), humeur, Math.random() < 0.5 ? "applaudit" : "montre");
    if (!this.dite && !this.fini && this.pts.some((p) => p === this.but - 1) && this.but > 1) (this.dite = true), await j.dire(j.une("balle"), "choc", "montre");
  }
  rend(): Issue {
    const [a, b] = this.pts, q = this.tete;
    return { ok: true, duel: q, note: q < 0 ? 0.5 : clamp(0.55 + Math.abs(a - b) / this.but / 2.2) };
  }
  /** Heads, and lamps that light up, on either side of the top. */
  affiche(g: G, y = 94) {
    const { j } = this;
    j.horloge = y + 122;
    DEUX.forEach((i) => {
      const s = cote(i), x = CX + s * 440, u = j.temps - this.quand[i], pop = u < 0.6 ? sin((u / 0.6) * PI) : 0;
      g.fillStyle = "rgba(0,0,0,.42)";
      const l = 112 + this.but * 44;
      box(g, s < 0 ? x - 54 : x + 54 - l, y - 36, l, 72, 36);
      g.fill();
      for (let k = 0; k < this.but; k++) {
        const px = x - s * (78 + k * 44), on = k < this.pts[i], neuf = on && k === this.pts[i] - 1 ? back(u * 3) : 1;
        g.fillStyle = on ? CAMP[i] : "rgba(255,255,255,.2)";
        disc(g, px, y, on ? 16 * neuf : 9);
        g.fill();
        if (on) (g.fillStyle = "rgba(255,255,255,.7)"), disc(g, px - 5, y - 6, 4), g.fill();
      }
      g.fillStyle = CAMP[i];
      disc(g, x, y, 53 + pop * 12);
      g.fill();
      tete(g, j.nom(i), x, y, 47 + pop * 12, { t: j.scene.t, joie: j.joie[i] });
    });
  }
}
/** Seconds since the last picture, for what moves by itself. */
export function battement(j: Jeu) {
  let avant = j.temps;
  return () => {
    const dt = clamp(j.temps - avant, 0, 0.05);
    avant = j.temps;
    return dt;
  };
}
/** A place of its own, with rounded corners, where a scene is painted. */
export function cadre(g: G, x: number, y: number, w: number, h: number, draw: () => void, r = 44) {
  g.fillStyle = "rgba(0,0,0,.4)";
  box(g, x + 4, y + 14, w, h, r);
  g.fill();
  g.save();
  box(g, x, y, w, h, r);
  g.clip();
  draw();
  g.restore();
  g.strokeStyle = "rgba(255,241,214,.9)";
  g.lineWidth = 7;
  box(g, x, y, w, h, r);
  g.stroke();
}
/** A word that falls flat on the wall. */
export function claque(g: G, mot: string, x: number, y: number, u: number, size: number, color: string, turn = -0.05, tient = 1.6) {
  if (u < 0 || u > tient + 0.3) return;
  const k = u < 0.16 ? lerp(2.3, 1, smooth(u / 0.16)) : 1 + 0.02 * sin(u * 20) * max(0, 1 - u * 2);
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(k, k);
  g.globalAlpha = min(1, u * 14) * (1 - smooth((u - tient) / 0.3));
  g.lineJoin = "round";
  write(g, mot, 0, 0, { size, w: 900, rows: 1, color, shade: "rgba(0,0,0,.55)" });
  g.restore();
  g.globalAlpha = 1;
}
/** Rays that turn behind what matters. */
export function rayons(g: G, x: number, y: number, r: number, t: number, color: string, a = 0.3) {
  g.save();
  g.translate(x, y);
  g.rotate(t * 0.35);
  g.fillStyle = color;
  g.globalAlpha = a;
  g.beginPath();
  for (let i = 0; i < 12; i++) {
    const q = (i / 12) * TAU;
    g.moveTo(0, 0);
    g.lineTo(cos(q) * r, sin(q) * r);
    g.lineTo(cos(q + 0.24) * r, sin(q + 0.24) * r);
  }
  g.fill();
  g.restore();
  g.globalAlpha = 1;
}
