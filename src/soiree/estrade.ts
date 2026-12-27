// A stage of its own, over the table: a frame that opens, words that fall, three plates with three heads, and what Marcel says of it.
import { marcelRond } from "./arsenal";
import type { Place } from "./cartouches";
import type { Jeu, Qui } from "./jeu";
import { battement, claque } from "./joute";
import { back, box, clamp, lerp, min, PI, sin, smooth, write, type G } from "./pinceau";
import type { Salle } from "./salle";
import { tete } from "./tetes";
import { coeur, INK, pave, rond, trait } from "./traits";

export * from "./traits";

/** A picture made once, at the size of the stage. */
export function toileDe(w: number, h: number, peins: (g: G) => void) {
  const c = document.createElement("canvas");
  (c.width = w), (c.height = h);
  peins(c.getContext("2d")!);
  return c;
}
export interface Plaque {
  /** What is written on it; or hearts. */
  mot?: string;
  vies?: number;
  max?: number;
  tour?: boolean;
  mort?: boolean;
  joie?: number;
  /** Something won, or lost, since `gainDe`. */
  gain?: string;
  gainDe?: number;
  c?: string;
}
export class Estrade {
  private mots = "";
  private motDe = -9;
  private couleur = "";
  private ouvert: number;
  private sort = -9;
  parle = false;
  private j: Jeu;
  /** `peins`: on a stage of 1600 by 900, with the seconds since the last picture. */
  constructor(j: Jeu, salle: Salle, bord: string, peins: (g: G, d: number, t: number) => void) {
    const dt = battement(j);
    this.j = j;
    this.ouvert = j.temps;
    j.sono.jouer("revele");
    j.tableau((g, u) => {
      const now = j.temps, d = dt(), t = j.scene.t, k = back((now - this.ouvert) * 1.6) * (this.sort > 0 ? 1 - smooth((now - this.sort) * 2) : 1);
      // Behind a stage that is open, nobody sees them.
      if (k < 0.99) salle.joueurs(g, {}, u + 2);
      salle.table(g), salle.ombre(g);
      if (k > 0) {
        g.save();
        g.translate(800, 450), g.scale(0.94 * k, 0.94 * k), g.translate(-800, -430);
        g.fillStyle = bord, box(g, -16, -16, 1632, 932, 34), g.fill();
        g.save(), box(g, 0, 0, 1600, 900, 24), g.clip();
        peins(g, d, t);
        g.restore();
        claque(g, this.mots, 800, 450, now - this.motDe, 170, this.couleur, -0.05, 1.5);
        g.restore();
      }
      salle.verre(g, u);
    });
    j.seuls = true;
  }
  crie(mot: string, c = "#ffe36b") {
    (this.mots = mot), (this.motDe = this.j.temps), (this.couleur = c);
  }
  /** Something to say, unless he is already speaking. */
  dit(id: string, humeur: "joie" | "choc" | "fier" | "doute" = "joie") {
    if (this.parle) return;
    this.parle = true;
    void this.j.dire(this.j.une(id as never), humeur, "montre").catch(() => 0).then(() => (this.parle = false));
  }
  async silence(s = 5) {
    await this.j.jusqua(() => !this.parle, s);
  }
  async ferme() {
    this.sort = this.j.temps;
    await this.j.attendre(0.55);
  }
  tete(g: G, p: Place, x: number, y: number, r: number, joie = 0.4, oeil = 0) {
    if (p === 2) marcelRond(g, x, y, r, this.j.scene.t, joie);
    else tete(g, this.j.nom(p as Qui), x, y, r, { t: this.j.scene.t, joie, oeil });
  }
  /** Head and score, at (x, y). */
  plaque(g: G, p: Place, x: number, y: number, o: Plaque, w = 290) {
    const now = this.j.temps, t = this.j.scene.t;
    g.save();
    g.translate(x, y);
    g.globalAlpha = o.mort ? 0.45 : 1;
    if (o.tour) pave(g, "#ffe36b", -w / 2 - 7, -50 - 7, w + 14, 114, 57);
    pave(g, "rgba(24,8,30,.9)", -w / 2, -50, w, 100, 50);
    this.tete(g, p, -w / 2 + 50, o.tour ? 4 * sin(t * 5) : 0, 43, o.mort ? -1 : o.joie ?? 0.4);
    if (o.max) for (let i = 0; i < o.max; i++) coeur(g, -w / 2 + 128 + i * 46, 0, i < (o.vies ?? 0) ? 17 + 1.5 * sin(t * 4 + i) : 14, i < (o.vies ?? 0) ? "#ff3f63" : "rgba(255,255,255,.16)");
    else if (o.mot !== undefined) write(g, o.mot, -w / 2 + 96 + (w - 116) / 2, 3, { size: 58, w: w - 120, rows: 1, color: o.c ?? "#ffe36b" });
    g.globalAlpha = 1;
    const u = now - (o.gainDe ?? -9);
    if (o.gain && u < 2.2) (g.globalAlpha = 1 - smooth((u - 1.6) / 0.6)), write(g, o.gain, 20, 84 + 10 * (1 - back(u * 3)), { size: 54 * clamp(back(u * 3), 0.01, 1.2), color: /^[-−]/.test(o.gain) ? "#ff85a6" : "#7be0a6", shade: "rgba(0,0,0,.65)" });
    g.restore();
    g.globalAlpha = 1;
  }
}
/** A head on two legs. `marche`: how much they kick; `cri`: arms up. */
export function bonhomme(g: G, s: Estrade, p: Place, x: number, y: number, r: number, t: number, { a = 0, joie = 0.4, cri = 0, jambes = 1 } = {}) {
  g.save();
  g.translate(x, y), g.rotate(a);
  g.lineCap = "round";
  const c = p === 2 ? "#ff5d8f" : INK, h = r * 0.62 * jambes;
  for (const k of [-1, 1]) {
    const q = cri ? 0.7 * sin(t * 22 + k * 1.6) : 0;
    trait(g, c, r * 0.13, k * r * 0.32, -h - r * 0.1, k * r * 0.34 + q * h, -4), trait(g, c, r * 0.16, k * r * 0.34 + q * h, -4, k * r * 0.34 + q * h + k * r * 0.22, -4);
    const b = cri ? -1.1 + 0.5 * sin(t * 26 + k) : 0.5 + 0.1 * sin(t * 3 + k);
    trait(g, c, r * 0.12, k * r * 0.86, -h - r * 0.85, k * r * (0.86 + 0.5 * Math.cos(b)), -h - r * 0.85 + r * 0.55 * sin(b));
  }
  s.tete(g, p, 0, -h - r, r, joie);
  g.restore();
}
/** Falling things: a sheet of drops, thrown up and coming back. */
export class Gouttes {
  private l: { x: number; y: number; vx: number; vy: number; r: number; c: string; u: number }[] = [];
  jette(x: number, y: number, c: string[], n: number, force = 500) {
    for (let i = 0; i < n && this.l.length < 260; i++) {
      const a = -PI / 2 + (Math.random() - 0.5) * 1.9, v = force * (0.35 + 0.65 * Math.random());
      this.l.push({ x, y, vx: Math.cos(a) * v, vy: sin(a) * v, r: 4 + Math.random() * 11, c: c[i % c.length], u: 0 });
    }
  }
  draw(g: G, d: number, sol = 1e9) {
    this.l = this.l.filter((p) => (p.u += d) < 2 && p.y < sol);
    for (const p of this.l) (p.vy += 1300 * d), (p.x += p.vx * d), (p.y += p.vy * d), rond(g, p.c, p.x, p.y, p.r * lerp(1, 0.5, min(1, p.u)));
  }
}
