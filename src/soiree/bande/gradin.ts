// Those who watch: first they bet, then they throw things. Tomatoes slide down the wall, roses stay a moment.
import { back, clamp, lerp, PI, random, sin, type G } from "../pinceau";
import type { Tete } from "../textes";
import type { Reponse, Vue } from "../vues";
import { tete } from "../tetes";
import { rond, toileDe } from "../traits";
import { JETS, peinsRose, peinsTache, peinsTomate, petit } from "./gradin-dessin";
import type { Table } from "./table";

interface Jet { quoi: number; de: number; qui: Tete; x0: number; x: number; y: number; a: number; mou: boolean }
let tomate: HTMLCanvasElement | null = null, tache: HTMLCanvasElement | null = null, rose: HTMLCanvasElement | null = null;
export class Gradin {
  private jets: Jet[] = [];
  private t: Table;
  private quand: number[] = [];
  private ouvert = false;
  private dernier = -9;
  private bruit = -9;
  /** What each of them has bet: 0 or 1. */
  mises = new Map<number, number>();
  private paris = false;
  private vue: ((k: number) => Vue) | null = null;
  constructor(t: Table) {
    this.t = t;
  }
  /** `paris`: what one may bet on; nothing: one only throws. */
  ouvre(l: number[], dit: string, deux: number[] = [], paris?: [string, string], s = 0, avec?: (k: number) => string) {
    this.mises.clear(), (this.ouvert = true), (this.paris = !!paris), (this.quand = []);
    this.vue = (k) => ({ t: "bande", ph: "gradin", dit: avec?.(k) ?? dit, deux: deux.map((x) => [this.t.id(x), this.t.nom(x)]), paris: paris ?? null, pris: this.mises.get(k), ouvert: this.paris, ...(s && this.paris ? { reste: s } : {}) });
    this.t.montre(this.vue, l);
    this.t.j.voile = (g) => this.peins(g);
  }
  /** For whoever comes in the middle of it. */
  pour(k: number) {
    if (this.ouvert && this.vue) this.t.j.montreA(this.t.tel(k), this.vue(k));
  }
  /** Nothing more is taken. */
  clos(l: number[]) {
    this.paris = false;
    l.forEach((k) => this.t.tel(k).vue.t === "bande" && this.t.j.changeA(this.t.tel(k), { ouvert: false } as Partial<Vue>));
  }
  ferme() {
    this.ouvert = false, (this.paris = false);
  }
  recoit(k: number, r: Reponse): boolean {
    if (r.r !== "bande" || !this.ouvert) return false;
    const { j } = this.t;
    if (r.a === "pari") {
      if (this.paris && (r.v === 0 || r.v === 1)) this.mises.set(k, r.v), j.changeA(this.t.tel(k), { pris: r.v } as Partial<Vue>), j.sono.jouer("piece", { vol: 0.5, rate: 0.95 + 0.03 * k });
      return true;
    }
    if (r.a !== "jette" || !(r.v! >= 0 && r.v! < JETS.length)) return false;
    const now = performance.now() / 1000;
    if (now - (this.quand[k] ?? -9) < 0.9 || now - this.dernier < 0.09) return true;
    this.quand[k] = this.dernier = now, this.t.convive(k).jets++;
    const bord = random() < 0.5 ? lerp(60, 330, random()) : lerp(1330, 1560, random()), quoi = r.v!;
    if (this.jets.length > 13) this.jets.shift();
    this.jets.push({ quoi, de: j.scene.t, qui: this.t.id(k), x0: 180 + random() * 1240, x: random() < 0.6 ? bord : lerp(480, 1500, random()), y: lerp(90, 560, random()), a: (random() - 0.5) * 1.2, mou: false });
    if (quoi === 2) now - this.bruit > 0.8 && ((this.bruit = now), j.sono.jouer("applaudit", { vol: 0.35, rate: 1 + random() * 0.15 }));
    else if (quoi === 3) now - this.bruit > 0.8 && ((this.bruit = now), j.sono.jouer("rires", { vol: 0.4, rate: 0.95 + random() * 0.2 }));
    else if (quoi === 4) j.sono.jouer((["pet_court", "pet_question", "pet_timide"] as const)[Math.floor(random() * 3)], { vol: 0.45, rate: 0.85 + random() * 0.4 });
    return true;
  }
  private peins(g: G) {
    const t = this.t.j.scene.t;
    if (!this.jets.length && !this.ouvert) return void (this.t.j.voile = null);
    tomate ??= toileDe(80, 80, peinsTomate), (tache ??= toileDe(180, 160, peinsTache)), (rose ??= toileDe(80, 120, peinsRose));
    this.jets = this.jets.filter((x) => t - x.de < 4.4);
    for (const x of this.jets) {
      const u = t - x.de, v = clamp(u / 0.55), px = lerp(x.x0, x.x, v), py = lerp(960, x.y, v) - 260 * sin(v * PI) * (1 - v * 0.4), fin = clamp((4.4 - u) / 0.8);
      // Who it was: seen for a second, at the bottom.
      if (u < 1.1) tete(g, x.qui, x.x0, 902 - 46 * sin(clamp(u / 1.1) * PI), 34, { t, joie: 1, rond: false });
      g.save();
      if (v < 1) g.translate(px, py), g.rotate(x.a + v * 7), g.scale(1.5 - 0.5 * v, 1.5 - 0.5 * v), x.quoi === 0 ? g.drawImage(tomate, -40, -40) : x.quoi === 1 ? g.drawImage(rose, -40, -60) : petit(g, x.quoi, 0, 0, 1);
      else {
        if (!x.mou) (x.mou = true), x.quoi === 0 && this.t.j.sono.jouer("splatch", { vol: 0.4, rate: 0.9 + random() * 0.3 });
        g.globalAlpha = fin * (x.quoi === 0 ? 0.93 : 1);
        const z = u - 0.55;
        if (x.quoi === 0) {
          const s = back(z * 6) * 0.8, coule = 22 * z;
          g.translate(x.x, x.y + coule), g.rotate(x.a), g.scale(s, s), g.drawImage(tache, -90, -80), g.rotate(-x.a), rond(g, "#d8233a", -14, 40 + 16 * z, 7, 18 + 13 * z), rond(g, "#d8233a", 18, 34 + 9 * z, 5, 12 + 8 * z);
        } else if (x.quoi === 1) g.translate(x.x, x.y), g.rotate(x.a * 0.8 + 0.06 * sin(t * 3 + x.x)), g.drawImage(rose, -40, -60);
        else petit(g, x.quoi, x.x, x.y - 40 * z, back(z * 5) * (1 + 0.08 * sin(t * 14)));
      }
      g.restore();
    }
  }
}
