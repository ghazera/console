// Somebody filmed from head to toe, and what is made of it on the wall: a puppet with an animal's head. Pure numbers here, then the drawing.
import { atan2, clamp, cos, disc, hypot, lerp, max, min, PI, sin, type G } from "./pinceau";
import { tete, TEINTES } from "./tetes";
import type { Tete } from "./textes";

/** Nose, shoulders, elbows, wrists, hips, knees, ankles: x to the right, y down. */
export type Corps13 = [number, number][];
/** Eight limbs, by the points they join: arm, forearm, thigh, shin, on either side. */
const MEMBRES = [[1, 3], [3, 5], [2, 4], [4, 6], [7, 9], [9, 11], [8, 10], [10, 12]] as const;
/** 0: straight down; 90: towards the right of the picture; 180: up. Arm and forearm, left of the picture then right; thigh and shin, left then right; how the trunk leans. */
export type Pose = [number, number, number, number, number, number, number, number, number];
const RAD = PI / 180, dir = (a: number) => [sin(a * RAD), cos(a * RAD)] as const;
/** The model, standing on its feet: one unit from head to toe, more or less. */
export function modele(p: Pose): Corps13 {
  const [ux, uy] = [sin(p[8] * RAD), -cos(p[8] * RAD)], T = 0.3, hx = 0, hy = 0, cou = [hx + ux * T, hy + uy * T], ep = [[cou[0] + uy * 0.1, cou[1] - ux * 0.1], [cou[0] - uy * 0.1, cou[1] + ux * 0.1]], ha = [[hx - 0.065, hy], [hx + 0.065, hy]];
  const va = (o: number[], a: number, l: number) => [o[0] + dir(a)[0] * l, o[1] + dir(a)[1] * l], c = [va(ep[0], p[0], 0.17), va(ep[1], p[2], 0.17)], po = [va(c[0], p[1], 0.16), va(c[1], p[3], 0.16)], g = [va(ha[0], p[4], 0.23), va(ha[1], p[6], 0.23)], ch = [va(g[0], p[5], 0.23), va(g[1], p[7], 0.23)], bas = max(ch[0][1], ch[1][1]);
  return [[cou[0] + ux * 0.13, cou[1] + uy * 0.13], ep[0], ep[1], c[0], c[1], po[0], po[1], ha[0], ha[1], g[0], g[1], ch[0], ch[1]].map(([x, y]) => [x, y - bas] as [number, number]);
}
const angle = (a: readonly number[], b: readonly number[]) => atan2(b[0] - a[0], b[1] - a[1]) / RAD, ecart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
/** Seen from the other side: right becomes left. */
const retourne = (c: Corps13): Corps13 => [0, 2, 1, 4, 3, 6, 5, 8, 7, 10, 9, 12, 11].map((i) => (c[i][0] < -5 ? c[i] : [-c[i][0], c[i][1]]));
/** In the picture, the left arm is wherever it is: sorted by side, so that facing or turning one's back changes nothing. */
export const range = (c: Corps13): Corps13 => {
  const a = vu(c, 1) && vu(c, 2) ? c[1][0] > c[2][0] : vu(c, 7) && vu(c, 8) && c[7][0] > c[8][0];
  return a ? [0, 2, 1, 4, 3, 6, 5, 8, 7, 10, 9, 12, 11].map((i) => c[i]) : c;
};
export const vu = (c: Corps13, i: number) => c[i][0] > -5;
/** 0..1: how much this body does what the model does. A mirror is as good. What is not seen counts for nothing. */
export function ressemble(c0: Corps13, p: Pose): number {
  const m = modele(p), juge = (c: Corps13) => {
    let s = 0, n = 0;
    MEMBRES.forEach(([a, b], i) => {
      const poids = i < 4 ? 1.25 : 0.8;
      n += poids;
      if (!vu(c, a) || !vu(c, b)) return;
      s += poids * clamp(1.18 - ecart(angle(c[a], c[b]), angle(m[a], m[b])) / 62);
    });
    if (vu(c, 1) && vu(c, 2) && vu(c, 7) && vu(c, 8)) n += 0.7, (s += 0.7 * clamp(1.2 - ecart(angle(mi(c, 7, 8), mi(c, 1, 2)), angle(mi(m, 7, 8), mi(m, 1, 2))) / 34));
    return s / n;
  }, c = range(c0);
  return max(juge(c), juge(range(retourne(c))));
}
const mi = (c: Corps13, a: number, b: number) => [(c[a][0] + c[b][0]) / 2, (c[a][1] + c[b][1]) / 2];
/** From the nose to the feet, in heights of the picture. Null: something is missing. */
export function taille(c: Corps13): number | null {
  if (!vu(c, 0) || (!vu(c, 11) && !vu(c, 12))) return null;
  return max(vu(c, 11) ? c[11][1] : -9, vu(c, 12) ? c[12][1] : -9) - c[0][1];
}
/** What the telephone says, thirteen points in thousandths, made into numbers one can trust. */
export function lisCorps(p: unknown): Corps13 | null {
  if (!Array.isArray(p) || p.length !== 26) return null;
  const c = Array.from({ length: 13 }, (_, i) => [Number(p[i * 2]), Number(p[i * 2 + 1])] as [number, number]);
  if (c.some(([x, y]) => !Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 6000 || Math.abs(y) > 6000)) return null;
  return c.filter(([x, y]) => x >= 0 || y >= 0).length < 5 ? null : c.map(([x, y]) => (x < 0 && y < 0 ? [-9, -9] : [x / 1000, y / 1000]));
}
/** Follows a body without shaking. */
export class Suit {
  c: Corps13 | null = null;
  private but: Corps13 | null = null;
  private quand = -9;
  /** How tall, standing: learned while it stands. */
  debout = 0;
  lit(p: unknown, t: number) {
    const c = lisCorps(p);
    if (!c) return;
    this.but = c, (this.quand = t);
    const h = taille(c);
    if (h && h > this.debout * 0.94) this.debout = this.debout ? lerp(this.debout, h, 0.2) : h;
  }
  pas(dt: number) {
    const { but } = this;
    if (!but) return;
    if (!this.c) return void (this.c = but.map(([x, y]) => [x, y]));
    const k = 1 - Math.exp(-dt * 14);
    this.c = this.c.map(([x, y], i) => (!vu(but, i) ? [x, y] : x < -5 ? but[i] : [lerp(x, but[i][0], k), lerp(y, but[i][1], k)]));
  }
  la = (t: number) => t - this.quand < 1;
  entier = (t: number) => this.la(t) && !!this.but && [0, 1, 2, 5, 6, 11, 12].filter((i) => vu(this.but!, i)).length > 5;
}
/** Hangs a body in the scene: feet at (x, y), `h` for somebody who stands. */
export function pose(c: Corps13, x: number, y: number, h: number, debout?: number): Corps13 {
  const bas = max(vu(c, 11) ? c[11][1] : -9, vu(c, 12) ? c[12][1] : -9), pied = bas > -5 ? bas : max(...c.filter((p) => p[0] > -5).map((p) => p[1])), l = c.filter((_, i) => (i === 7 || i === 8) && vu(c, i)), mx = l.length ? l.reduce((n, p) => n + p[0], 0) / l.length : c[0][0], k = h / max(0.1, debout ?? pied - c[0][1]);
  return c.map((p) => (p[0] < -5 ? [-9999, 0] : [x + (p[0] - mx) * k, y + (p[1] - pied) * k]));
}
/** A puppet: thick limbs, gloves, boots, and the head one has chosen. */
export function pantin(g: G, c: Corps13, id: Tete, h: number, t: number, o: { ombre?: string; joie?: number } = {}) {
  const [clair, , ] = TEINTES[id], e = h * 0.085, ok = (i: number) => c[i][0] > -900, teinte = o.ombre ?? clair, trait = (l: number[], w: number, s: string) => {
    g.strokeStyle = s, (g.lineWidth = w), g.beginPath();
    l.filter(ok).forEach((i) => g.lineTo(c[i][0], c[i][1]));
    g.stroke();
  };
  g.save(), (g.lineCap = g.lineJoin = "round");
  for (const [w, s] of (o.ombre ? [[e, teinte]] : [[e * 1.32, "#2b1230"], [e, teinte]]) as [number, string][]) {
    trait([7, 9, 11], w, s), trait([8, 10, 12], w, s);
    if (ok(1) && ok(2) && ok(7) && ok(8)) (g.fillStyle = s), (g.strokeStyle = s), (g.lineWidth = w * 0.9), g.beginPath(), [1, 2, 8, 7].forEach((i) => g.lineTo(c[i][0], c[i][1])), g.closePath(), g.fill(), g.stroke();
    trait([1, 3, 5], w * 0.86, s), trait([2, 4, 6], w * 0.86, s);
  }
  if (!o.ombre) {
    for (const i of [5, 6]) if (ok(i)) (g.fillStyle = "#2b1230"), disc(g, c[i][0], c[i][1], e * 0.86), g.fill(), (g.fillStyle = "#fff6e2"), disc(g, c[i][0], c[i][1], e * 0.68), g.fill();
    for (const i of [11, 12]) if (ok(i)) (g.fillStyle = "#2b1230"), disc(g, c[i][0], c[i][1], e, e * 0.72), g.fill(), (g.fillStyle = "#ff5d8f"), disc(g, c[i][0], c[i][1] - e * 0.06, e * 0.8, e * 0.54), g.fill();
    if (ok(1) && ok(2)) {
      // His bow tie: on everybody.
      const x = (c[1][0] + c[2][0]) / 2, y = (c[1][1] + c[2][1]) / 2;
      g.fillStyle = "#1fb5a5";
      for (const s of [-1, 1]) g.beginPath(), g.moveTo(x, y), g.lineTo(x + s * e * 0.9, y - e * 0.5), g.lineTo(x + s * e * 0.9, y + e * 0.5), g.fill();
    }
  }
  if (ok(0)) {
    const r = h * 0.115;
    if (o.ombre) (g.fillStyle = teinte), disc(g, c[0][0], c[0][1] - r * 0.1, r), g.fill();
    else tete(g, id, c[0][0], c[0][1] - r * 0.1, r * 1.12, { t, joie: o.joie ?? 0.5 });
  }
  g.restore();
}
void hypot, void min;
