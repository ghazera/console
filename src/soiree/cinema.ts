// A paper theatre: a scene in its frame, that can take the whole wall; bubbles, somebody who tells the story, and scissors between two pictures.
import type { Jeu } from "./jeu";
import { CAMP } from "./joute";
import { bout, HABITANTS, tableau, type Qui as Habitant, type Tableau } from "./papier";
import { back, box, clamp, font, lerp, max, min, random, smooth, TEXTE, type G } from "./pinceau";

export interface Mot {
  m: string;
  /** Who wrote it. */
  de?: 0 | 1;
}
interface Bulle {
  qui: Habitant | "voix";
  mots: Mot[];
  de: number;
  /** Pictures a second are for the characters: words come at their own pace. */
  vite: number;
}
const LARGE = 1600, HAUT = 900, ENCRE = "#2a1c26", BLA = ["bla_a", "bla_o", "bla_i", "bla_e"] as const;
/** Lines of words, each with its place and its colour. */
function range(g: G, mots: Mot[], w: number, size: number) {
  font(g, size, TEXTE, 800);
  const lignes: { m: string; de?: 0 | 1; x: number; w: number }[][] = [[]], esp = g.measureText(" ").width;
  let x = 0;
  for (const { m, de } of mots) for (const [i, p] of m.split(/ (?![?!»:;])/).entries()) {
    if (!p) { if (i) x += 0; continue; }
    // A comma just after a hole sticks to it.
    const l = g.measureText(p).width, colle = i === 0 && /^[.,!?»…]/.test(p) && !/^[!?»]/.test(p);
    const der = lignes[lignes.length - 1];
    // Nor does an opening quote stay behind.
    if (!colle && x + l > w && der.length) { const o = der.length > 1 && /^«/.test(der[der.length - 1].m) && der[der.length - 1].m.length < 3 ? der.pop() : null; lignes.push(o ? [{ ...o, x: 0 }] : []), (x = o ? o.w + esp : 0); }
    if (colle && lignes[lignes.length - 1].length) x -= esp;
    lignes[lignes.length - 1].push({ m: p, de, x, w: l }), (x += l + esp);
  }
  return { lignes, large: max(...lignes.map((l) => (l.length ? l[l.length - 1].x + l[l.length - 1].w : 0))) };
}
export class Cine {
  plan: Tableau | null = null;
  /** 1: the whole wall. */
  grand = 0;
  private k = 0;
  private de = -9;
  private coupe = -9;
  private bulle: Bulle | null = null;
  private avant = 0;
  private j: Jeu;
  /** Around it when it is small; over it, in its own 1600 by 900. */
  autour: ((g: G, u: number) => void) | null = null;
  dessus: ((g: G, t: number) => void) | null = null;
  /** Somebody else's voice moves the mouths. */
  bouche: Habitant | null = null;
  /** The ground shakes: 0..1. */
  tremble = 0;
  cadre = { x: 452, y: 168, w: 1096, h: 616 };
  constructor(j: Jeu) {
    this.j = j;
    this.avant = j.temps;
  }
  pose() {
    this.j.tableau((g, u) => this.draw(g, u));
    this.j.seuls = true;
  }
  private draw(g: G, u: number) {
    const { j, cadre: c } = this, now = j.temps, t = j.scene.t, d = clamp(now - this.avant, 0, 0.05);
    this.avant = now;
    this.k = lerp(this.k, this.grand, 1 - Math.exp(-d * 5));
    this.tremble = max(0, this.tremble - d * 0.9);
    const k = this.k > 0.995 ? 1 : this.k < 0.005 ? 0 : this.k, x = lerp(c.x, 0, k), y = lerp(c.y, 0, k), w = lerp(c.w, LARGE, k), h = lerp(c.h, HAUT, k), r = lerp(40, 0, k);
    if (k < 1) this.autour?.(g, u);
    g.save();
    if (k < 1) (g.fillStyle = "rgba(0,0,0,.4)"), box(g, x + 4, y + 14, w, h, r), g.fill();
    box(g, x, y, w, h, r), g.clip();
    g.translate(x, y), g.scale(w / LARGE, h / HAUT);
    g.save();
    if (this.tremble > 0) g.translate((random() - 0.5) * 60 * this.tremble, (random() - 0.5) * 44 * this.tremble);
    if (this.plan) {
      const b = this.bulle, n = b ? b.mots.reduce((a, m) => a + m.m.length, 0) / b.vite : 0, parle = this.bouche ?? (b && b.qui !== "voix" && now - b.de < n ? (b.qui as Habitant) : null);
      // They hop in, one after the other.
      const v = now - this.de, p = this.plan;
      tableau(g, v < 1.2 ? { ...p, qui: p.qui.map(([q, px, o, s, py], i) => [q, px, o, s, (py ?? 800) + 520 * (1 - back(clamp(v * 2.4 - i * 0.28)))]) } : p, t, parle);
    } else (g.fillStyle = "#1c0d1c"), g.fillRect(0, 0, LARGE, HAUT);
    this.dessus?.(g, t);
    g.restore();
    if (this.bulle) this.parle(g, this.bulle, now);
    // Two halves of a sheet that meet, then part.
    const q = now - this.coupe;
    if (q < 0.8) {
      const f = q < 0.32 ? smooth(q / 0.32) : 1 - smooth((q - 0.44) / 0.36), z = 860 * f;
      if (f > 0) bout(g, "#ff5d8f", -20, -20, -20, 920, z - 60, 920, z + 20, 700, z - 50, 560, z + 30, 380, z - 40, 210, z + 10, -20), bout(g, "#ffcf3f", 1620, -20, 1620, 920, 1600 - z + 60, 920, 1600 - z - 20, 700, 1600 - z + 50, 560, 1600 - z - 30, 380, 1600 - z + 40, 210, 1600 - z - 10, -20);
    }
    g.restore();
    if (k < 1) (g.strokeStyle = "rgba(255,241,214,.9)"), (g.lineWidth = 7 * (1 - k)), box(g, x, y, w, h, r), g.stroke();
  }
  private parle(g: G, b: Bulle, now: number) {
    const u = now - b.de, voix = b.qui === "voix", s = voix ? null : this.plan?.qui.find((q) => q[0] === b.qui), envers = Math.abs(s?.[2]?.a ?? 0) > 2, cote = envers && s![1] < 700 ? 1 : -1, size = 44, { lignes, large } = range(g, b.mots, voix ? 1180 : envers ? 400 : 660, size), h = lignes.length * size * 1.18 + 52, w = max(170, large + 76);
    const taille = s ? (s[3] ?? 1.75) : 1.75, tetey = s ? (envers ? (s[4] ?? 800) + 230 * taille : (s[4] ?? 800) - 236 * taille) : 0, x = voix ? LARGE / 2 : clamp(s ? s[1] + (envers ? cote * (w / 2 + 160) : 0) : LARGE / 2, w / 2 + 40, LARGE - w / 2 - 40), y = voix ? 46 + h / 2 : envers ? tetey - 110 : clamp(tetey - h / 2 - 26, h / 2 + 34, 600), k = back(clamp(u * 4));
    g.save(), g.translate(x, y), g.scale(k, k), g.rotate(voix ? 0.004 : -0.012);
    const a = -w / 2, c = voix ? "#ffe9a8" : "#fff";
    // The tail goes to whoever speaks.
    if (envers) bout(g, c, cote * (a + 12), -24, cote * (a - 50), 6, cote * (a + 12), 22);
    else if (!voix && s) { const tx = clamp(s[1] - x, a + 60, -a - 60), haut = tetey > y; bout(g, c, tx - 26, (haut ? h : -h) / 2 - (haut ? 8 : -8), tx + 22, (haut ? h : -h) / 2 - (haut ? 8 : -8), tx + (s[2]?.tourne ? 16 : -16), (haut ? h / 2 + 42 : -h / 2 - 42)); }
    bout(g, c, a, -h / 2 + 7, a + w * 0.3, -h / 2 - 5, -a - 8, -h / 2 + 3, -a + 5, 0, -a - 4, h / 2 - 4, a + w * 0.45, h / 2 + 5, a + 7, h / 2 - 5, a - 5, 4);
    font(g, size, TEXTE, 800), (g.textAlign = "left"), (g.textBaseline = "middle");
    let n = u * b.vite;
    lignes.forEach((l, i) => l.forEach((m) => {
      if (n > 0) {
        const mx = -large / 2 + m.x, my = -h / 2 + 26 + size * 1.18 * (i + 0.5), p = m.de === undefined ? 1 : back(clamp(n / 5));
        if (m.de !== undefined) (g.fillStyle = CAMP[m.de]), box(g, mx - 7, my - size * 0.56 * p, m.w + 14, size * 1.12 * p, 9), g.fill();
        g.fillStyle = ENCRE, g.fillText(m.m, mx, my + 2);
      }
      n -= m.m.length + 1;
    }));
    g.restore();
  }
  /** Something said on paper: gibberish for the ears, words for the eyes. */
  async dit(qui: Habitant | "voix", mots: Mot[], reste = 1.1) {
    const { j } = this, n = mots.reduce((a, m) => a + m.m.length, 0), vite = 27, dure = n / vite;
    this.bulle = { qui, mots, de: j.temps, vite };
    if (mots.some((m) => m.de !== undefined)) j.sono.jouer("poc", { vol: 0.5 });
    const fin = j.temps + dure, ton = qui === "voix" ? 0.62 : HABITANTS[qui].ton, place = qui === "voix" ? 0 : clamp(((this.plan?.qui.find((q) => q[0] === qui)?.[1] ?? 800) - 800) / 900, -0.8, 0.8);
    while (j.temps < fin - 0.05) {
      if (random() < 0.86) j.sono.jouer(BLA[Math.floor(random() * 4)], { rate: ton * (0.92 + 0.2 * random()), vol: qui === "voix" ? 0.3 : 0.55, pan: place });
      await j.attendre(0.105 + 0.05 * random());
    }
    await j.attendre(reste + min(1.6, n * 0.012));
  }
  /** Shown while somebody's own voice says it. */
  montre(qui: Habitant, mots: Mot[], vite: number) {
    this.bulle = { qui, mots, de: this.j.temps, vite }, (this.bouche = qui);
  }
  tais() {
    this.bulle = null;
  }
  /** Scissors, then another place. */
  async change(plan: Tableau) {
    const { j } = this;
    this.coupe = j.temps;
    j.sono.jouer("ciseaux", { vol: 0.7 });
    await j.attendre(0.36);
    this.bulle = null, (this.plan = plan), (this.de = j.temps + 0.16);
    plan.qui.forEach((_, i) => void j.attendre(0.3 + i * 0.12).then(() => j.sono.jouer("poc", { vol: 0.55, rate: 0.9 + i * 0.14 })).catch(() => 0));
    await j.attendre(1);
  }
}
