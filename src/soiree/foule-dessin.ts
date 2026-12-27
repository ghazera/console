// The crowd, painted: a few heads made once, and shown many times.
import { lampes, place, type Motif } from "./foule";
import type { Look } from "./garde-robe";
import { disc, max, min, sin, smooth, type G } from "./pinceau";
import { tete } from "./tetes";
import type { Tete } from "./mots-tetes";

export interface Foule {
  qui: Tete;
  motif: Motif;
  seed: number;
  /** The outfits; which one each head wears; which head is the one. */
  looks: Look["l"][];
  porte: number[];
  ou: number;
}
/** Paints a crowd; keeps its heads as long as their size does not change. */
export class Peintre {
  private f: Foule;
  private taille = 0;
  private l: HTMLCanvasElement[] = [];
  constructor(f: Foule) {
    this.f = f;
  }
  private fais(px: number) {
    if (Math.abs(px - this.taille) < 3) return;
    this.taille = px;
    this.l = this.f.looks.map((l) => {
      const c = document.createElement("canvas"), m = Math.ceil(px * 1.9);
      c.width = c.height = m * 2;
      tete(c.getContext("2d")!, this.f.qui, m, m, px, { t: 1.2, joie: 0.55, essai: { l } });
      return c;
    });
  }
  /** `aide`: 0..1, the one we want cannot stand still any more. `vu`: 0..1, only it remains. */
  draw(g: G, w: number, h: number, t: number, { aide = 0, vu = 0, rate = -1, rateDe = 9 } = {}) {
    const { motif, seed, porte, ou } = this.f, n = porte.length, k = Math.hypot(g.getTransform().a, g.getTransform().b), r0 = place(motif, 0, n, 0, w, h, seed)[2];
    this.fais(r0 * k);
    const pose = (i: number, x: number, y: number, r: number, a: number) => {
      const c = this.l[porte[i]], d = (c.width / 2 / this.taille) * r;
      g.save(), g.translate(x, y), g.rotate(a), g.drawImage(c, -d, -d, d * 2, d * 2), g.restore();
    };
    for (let i = 0; i < n; i++) {
      if (vu > 0 && i === ou) continue;
      const [x, y, r, a] = place(motif, i, n, t, w, h, seed), q = i === ou ? 1 + 0.2 * aide * max(0, sin(t * 9)) : i === rate && rateDe < 0.4 ? 1 - 0.25 * sin((rateDe / 0.4) * 3.14) : 1;
      if (vu < 1) (g.globalAlpha = 1 - 0.85 * vu), pose(i, x, y, r * q, a);
    }
    g.globalAlpha = 1;
    if (vu > 0) {
      const [x, y, r, a] = place(motif, ou, n, t, w, h, seed), q = 1 + 0.35 * smooth(vu);
      g.fillStyle = "rgba(255,227,107,.35)", disc(g, x, y, r * 1.9 * smooth(vu)), g.fill();
      pose(ou, x, y, r * q, a);
    }
    if (motif === "nuit" && vu < 1) {
      // All black, but for two lamps.
      const m = min(w, h);
      g.save(), g.beginPath(), g.rect(-4, -4, w + 8, h + 8);
      const l = lampes(t);
      // Holes made one after the other: where they cross, it must not be dark again.
      g.fillStyle = `rgba(10,4,22,${0.965 * (1 - vu)})`;
      const [a, b] = l.map(([x, y, r]) => [x * w, y * h, r * m]);
      g.moveTo(a[0] + a[2], a[1]), g.arc(a[0], a[1], a[2], 0, Math.PI * 2, true), g.closePath();
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) > a[2] + b[2]) g.moveTo(b[0] + b[2], b[1]), g.arc(b[0], b[1], b[2], 0, Math.PI * 2, true), g.closePath();
      g.fill(), g.restore();
      for (const q of l) (g.strokeStyle = `rgba(255,236,170,${0.5 * (1 - vu)})`), (g.lineWidth = m * 0.012), disc(g, q[0] * w, q[1] * h, q[2] * m), g.stroke();
    }
  }
}
/** Two of them, very big, and a ring around what gave it away. */
export function compare(g: G, f: Foule, x: number, y: number, r: number, t: number, shelf: number, u: number) {
  const k = smooth(u * 2.4);
  [f.looks[f.porte[f.ou ? 0 : 1]], f.looks[f.porte[f.ou]]].forEach((l, i) => {
    const px = x + (i ? 1 : -1) * r * 1.5 * k, q = i ? 1 : 0.86;
    tete(g, f.qui, px, y, r * q, { t, joie: i ? -0.7 : 0.6, essai: { l } });
    const [dy, rr] = ([[0, 1.12], [0, 1.12], [-0.98, 0.62], [-0.2, 0.62], [0.36, 0.5], [0.86, 0.56]] as const)[shelf];
    if (i && u > 0.5) (g.strokeStyle = "#ff3f63"), (g.lineWidth = r * 0.075), g.setLineDash([r * 0.16, r * 0.1]), (g.lineDashOffset = -t * r * 0.3), disc(g, px, y + dy * r, r * rr * (1 + 0.05 * sin(t * 7))), g.stroke(), g.setLineDash([]);
  });
}
