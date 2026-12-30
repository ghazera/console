// Marcel, who tells the case. He stands in the drawing room with everybody; once it has begun he leans in from a corner when he has something to say, or from the ceiling over a close-up.
import type { Geste, Humeur } from "../marcel.ts";
import type { G } from "../pinceau.ts";
import { el } from "./dom.ts";
import type { PontMur } from "./pont.ts";
import type { Son } from "./son.ts";

/** Where he is seen: how much of him, from where. In units of his own drawing, his feet at nought, his head seven hundred higher. */
export type Ou = "salon" | "coin" | "haut";
const POSES: Record<Ou, { /** Units across, and down. */ w: number; h: number; pose(g: G, u: number, w: number, h: number): void }> = {
  salon: { w: 470, h: 750, pose: (g, u) => g.translate(205, 724 + (1 - u) * 760) },
  coin: { w: 400, h: 470, pose: (g, u) => (g.translate(212, 718 + (1 - u) ** 2 * 500), g.scale(-1, 1)) },
  haut: { w: 400, h: 390, pose: (g, u) => (g.translate(190, -338 - (1 - u) ** 2 * 410), g.rotate(Math.PI)) },
};
export class Conteur {
  readonly canvas = el("canvas", { class: "marcel" }); private g = this.canvas.getContext("2d")!; private pont: PontMur; private son: Son;
  private ou: Ou = "salon"; private veut: Ou = "salon"; private u = 0; private no = 0; private vu = false; /** He is saying something worth being looked at. */ private la = false; private saute = false;
  /** What is said, for those who read; nothing: over. */ sousTitre: (t: string) => void = () => 0;
  constructor(pont: PontMur, son: Son) { (this.pont = pont), (this.son = son), (this.canvas.width = 0); }
  /** Where he will be from now on. He leaves before he comes in somewhere else. */
  place(ou: Ou) { this.veut = ou; }
  get parle() { return this.vu; }
  /** A line for the occasion, never the same twice as long as there is another. Ends with it, or when it is cut. `nom`: only a name, a room, a weapon: it is already written in large. */
  async dit(o: string, { humeur, geste, nom }: { humeur?: Humeur; geste?: Geste; nom?: boolean } = {}) {
    const n = ++this.no, { pont, son } = this; if (humeur) pont.marcel.humeur = humeur; if (geste) pont.marcel.fait(geste);
    const { texte, fini } = pont.conte(o); (this.vu = true), son.tais(), son.baisse(true), nom || ((this.la = true), this.sousTitre(texte)); await fini; if (n !== this.no) return;
    (this.vu = false), son.baisse(false), this.sousTitre(""); setTimeout(() => n === this.no && (this.la = false), 500);
  }
  tais() { if (this.vu) this.pont.tais(); this.no++, (this.vu = this.la = false), this.son.baisse(false), this.sousTitre(""); }
  /** One picture in two is enough for a bird, where there is little strength. */
  tic(dt: number, leger: boolean) {
    const { canvas: c, g } = this, but = this.veut !== this.ou ? 0 : this.ou === "salon" || this.la ? 1 : 0;
    this.u += (but - this.u) * Math.min(1, dt * (but ? 7 : 9)); if (this.veut !== this.ou && this.u < 0.03) (this.ou = this.veut), (this.u = 0), (c.width = 0);
    if (this.u < 0.01) return void (c.style.display !== "none" && (c.style.display = "none")); if (leger && (this.saute = !this.saute)) return;
    const p = POSES[this.ou]; if (c.style.display === "none") c.style.display = ""; if (c.className !== `marcel m-${this.ou}`) c.className = `marcel m-${this.ou}`;
    if (!c.width) { const k = Math.min(1.2, c.clientWidth / p.w || 1) * (leger ? 0.75 : 1); (c.width = Math.round(p.w * k)), (c.height = Math.round(p.h * k)); }
    const k = c.width / p.w; g.setTransform(k, 0, 0, k, 0, 0), g.clearRect(0, 0, p.w, p.h), g.save(), p.pose(g, this.u, p.w, p.h), this.pont.marcel.draw(g), g.restore();
  }
}
