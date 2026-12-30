// What happens on the sheet while nobody asked for it. No picture here: only what happens.
import type { Papier } from "./papier-feu.ts";
const { abs, atan2, cos, exp, hypot, max, min, PI, random, sin } = Math;

export type Evt = "vent" | "souffle" | "miroir" | "mouche" | "poudre" | "mains" | "pari" | "pattes" | "eternue" | "glacon" | "fugue" | "pansement";
/** `tour`: it lasts as long as somebody burns; the others are over before that. */
export const EVTS: Record<Evt, { mot: string; dit: string; c: string; tour?: true }> = {
  vent: { mot: "Courant d’air", dit: "Ça pousse. Corrigez.", c: "#3f8fb8", tour: true },
  souffle: { mot: "Trois souffles", dit: "Dérangez la main qui brûle", c: "#7a4fc0", tour: true },
  miroir: { mot: "À l’envers", dit: "La gauche est à droite", c: "#c2407e", tour: true },
  mouche: { mot: "La mouche", dit: "Grillez-la, et c’est l’autre qui paie", c: "#3f8f5a", tour: true },
  mains: { mot: "Quatre mains", dit: "L’un la largeur, l’autre la hauteur", c: "#d0692a", tour: true },
  pari: { mot: "Le pari", dit: "Ça tient, ou ça tombe ?", c: "#a8871c", tour: true },
  poudre: { mot: "La poudre", dit: "Ne touchez pas le trait", c: "#5a4a58" },
  pattes: { mot: "Elle a des pattes", dit: "La pièce déménage", c: "#b8862a" },
  eternue: { mot: "Marcel éternue", dit: "Protégez-vous", c: "#e0517f" },
  glacon: { mot: "Le glaçon", dit: "Il pèse, puis il mouille", c: "#3aa0c8" },
  fugue: { mot: "La braise s’échappe", dit: "Tout le monde souffle !", c: "#d8421f" },
  pansement: { mot: "Le pansement", dit: "Rebouchez un trou", c: "#c98a5a" },
};
export const LISTE_EVTS = Object.keys(EVTS) as Evt[];
export interface Mouche { x: number; y: number; a: number; pose: boolean; de: number; dans: number; bx: number; by: number; /** 0: alive; then how long it has been toast. */ cuite: number; /** It sits on the coin. */ assise: boolean }
export interface Fugue { x: number; y: number; a: number; u: number; /** Breath still needed. */ reste: number; sur: number; eteinte: number }
export class Bazar {
  readonly p: Papier;
  t = 0;
  mouche: Mouche | null = null;
  /** `f`: 0 powder, 1 it burns, 2 gone. */
  poudre: { x: number; y: number; f: 0 | 1 | 2; u: number }[] = [];
  glacon: { x: number; y: number; u: number; chute: number } | null = null;
  fugue: Fugue | null = null;
  /** Where the coin is going. */
  pattes: { x: number; y: number; u: number } | null = null;
  vent: { a: number; f: number; de: number } | null = null;
  /** What has been blown on the hand, and fades. */
  pousse = { x: 0, y: 0 };
  /** What has just happened, for the noises. */
  faits: ("meche" | "cuite" | "fondu" | "arrivee" | "eteinte" | "assise")[] = [];
  constructor(p: Papier) {
    this.p = p;
  }
  /** A place with paper all around, far enough from the coin. */
  place(rmin: number, rmax: number, loin: number, large: number): { x: number; y: number } | null {
    let best: { x: number; y: number } | null = null, v = 0.86;
    for (let k = 0; k < 60; k++) {
      const a = random() * PI * 2, r = rmin + (rmax - rmin) * random(), x = r * cos(a), y = r * sin(a);
      if (hypot(x - this.p.piece.x, y - this.p.piece.y) < loin) continue;
      const q = this.p.plein(x, y, large);
      if (q > v) (v = q), (best = { x, y });
    }
    return best;
  }
  // --- How each begins. False: not here, not now. ---
  leve() {
    this.vent = { a: random() * PI * 2, f: 0, de: this.t };
  }
  invite() {
    const a = random() * PI * 2;
    this.mouche = { x: 1.3 * cos(a), y: 1.3 * sin(a), a: a + PI, pose: false, de: this.t, dans: 0.9, bx: 0.4 * cos(a), by: 0.4 * sin(a), cuite: 0, assise: false };
  }
  trace(): boolean {
    const p = this.p.piece;
    for (let k = 0; k < 30; k++) {
      const a = random() * PI * 2, b = a + 1.7 + 0.7 * random(), m = (a + b) / 2, d = 0.52 + 0.14 * random(), l: { x: number; y: number }[] = [];
      for (let i = 0; i <= 40; i++) { const u = i / 40, v = 1 - u, w = 0.028 * sin(u * 17 + k); l.push({ x: v * v * 0.86 * cos(a) + 2 * u * v * d * cos(m) + u * u * 0.86 * cos(b) + w * cos(m), y: v * v * 0.86 * sin(a) + 2 * u * v * d * sin(m) + u * u * 0.86 * sin(b) + w * sin(m) }); }
      if (l.some((q) => hypot(q.x - p.x, q.y - p.y) < p.r + 0.12) || l.filter((q) => this.p.plein(q.x, q.y, 0.03) < 0.9).length > 6) continue;
      this.poudre = l.map((q) => ({ ...q, f: 0, u: 0 }));
      return true;
    }
    return false;
  }
  glace(): boolean {
    const q = this.place(0.4, 0.66, 0.42, 0.2);
    if (q) this.glacon = { ...q, u: 0, chute: 0 };
    return !!q;
  }
  marche(): boolean {
    const p = this.p.piece;
    let best: { x: number; y: number } | null = null, v = 0.9;
    for (let k = 0; k < 60; k++) {
      const a = random() * PI * 2, r = 0.44 * random(), x = r * cos(a), y = r * sin(a), d = hypot(x - p.x, y - p.y);
      if (d < 0.2 || d > 0.5) continue;
      const q = min(this.p.plein(x, y, 0.27), this.p.plein((x + p.x) / 2, (y + p.y) / 2, 0.24) + 0.04) + 0.03 * random();
      if (q > v) (v = q), (best = { x, y });
    }
    if (best) this.pattes = { ...best, u: 0 };
    return !!best;
  }
  sauve(mains: number): boolean {
    const q = this.place(0.5, 0.72, 0.4, 0.14);
    if (q) this.fugue = { ...q, a: random() * PI * 2, u: 0, reste: max(26, mains * 8), sur: max(26, mains * 8), eteinte: 0 };
    return !!q;
  }
  /** Somebody blows on it. */
  souffle() {
    const f = this.fugue;
    if (!f || f.eteinte) return;
    if (--f.reste <= 0) (f.eteinte = 0.001), this.faits.push("eteinte");
  }
  /** Wet drops, and the coin jumps. */
  atchoum() {
    const p = this.p.piece;
    for (let k = 0; k < 7; k++) { const a = random() * PI * 2, r = 0.25 + 0.6 * random(); this.p.mouille(r * cos(a), r * sin(a), 0.025 + 0.035 * random()); }
    let best = { x: p.x, y: p.y }, v = 0;
    for (let k = 0; k < 24; k++) { const a = random() * PI * 2, x = p.x + 0.13 * cos(a), y = p.y + 0.13 * sin(a), q = hypot(x, y) > 0.6 ? 0 : this.p.plein(x, y, 0.24) + 0.2 * random(); if (q > v) (v = q), (best = { x, y }); }
    (p.x = best.x), (p.y = best.y), (this.p.sec *= 0.98);
  }
  /** What the air does to the hand. */
  get air(): { x: number; y: number } {
    const v = this.vent, k = v?.f ?? 0;
    return { x: this.pousse.x + k * cos(v?.a ?? 0), y: this.pousse.y + k * sin(v?.a ?? 0) };
  }
  /** `feu`: the hot end, when it touches the paper; `arme`: when it is pressed. */
  pas(dt: number, feu: { x: number; y: number } | null, arme = false) {
    this.t += dt;
    const { p, t } = this, q = exp(-2.6 * dt);
    (this.pousse.x *= q), (this.pousse.y *= q);
    const v = this.vent;
    if (v) { const u = t - v.de; (v.a += dt * (0.25 + 0.5 * sin(u * 0.7))), (v.f = min(1, u) * (0.05 + 0.17 * max(0, sin(u * 1.5)) ** 2)); }
    // --- The fly: it goes, it stops, it thinks. ---
    const m = this.mouche;
    if (m && m.cuite) m.cuite += dt;
    else if (m && !m.assise) {
      m.dans -= dt;
      if (m.pose) { if (m.dans < 0) { (m.pose = false), (m.dans = 0.5 + 0.7 * random()); const a = random() * PI * 2, r = 0.25 + 0.55 * random(); (m.bx = r * cos(a)), (m.by = r * sin(a)); } }
      else {
        const dx = m.bx - m.x, dy = m.by - m.y, d = hypot(dx, dy), a = atan2(dy, dx) + 0.9 * sin(t * 11);
        (m.a = a), (m.x += cos(a) * min(d * 3 + 0.12, 0.95) * dt), (m.y += sin(a) * min(d * 3 + 0.12, 0.95) * dt);
        if (d < 0.05 || m.dans < -1.6) (m.pose = true), (m.dans = 0.8 + 0.9 * random());
      }
      // The flame is large, for a fly.
      if (arme && feu && hypot(feu.x - m.x, feu.y - m.y) < 0.105) (m.cuite = 0.001), this.faits.push("cuite");
    }
    // --- The powder ---
    if (this.poudre.length) {
      const l = this.poudre;
      l.forEach((g, i) => {
        if (g.f === 0 && (p.chaud(g.x, g.y) > 0.12 || (feu && hypot(feu.x - g.x, feu.y - g.y) < 0.035))) { if (!l.some((x) => x.f)) this.faits.push("meche"); g.f = 1; }
        if (g.f !== 1) return;
        g.u += dt;
        if (g.u - dt < 0.001) p.allume(g.x, g.y, 0.013, 0.55);
        if (g.u > 0.05) { for (const k of [i - 1, i + 1]) if (l[k]?.f === 0) l[k].f = 1; }
        if (g.u > 0.3) g.f = 2;
      });
      if (l.every((g) => g.f === 2)) this.poudre = [];
    }
    // --- The ice: it weighs, it melts, it wets. ---
    const z = this.glacon;
    if (z) {
      if (z.chute < 1) { z.chute = min(1, z.chute + dt / 0.4); if (z.chute === 1) p.charges.push({ x: z.x, y: z.y, r: 0.13, p: 0.2 }); }
      else {
        z.u += dt / 15;
        const c = p.charges[0];
        if (c) c.p = 0.2 * (1 - z.u * 0.9);
        p.mouille(z.x, z.y, 0.07 + 0.12 * min(1, z.u));
        if (z.u >= 1) (this.glacon = null), (p.charges = []), this.faits.push("fondu");
      }
    }
    // --- An ember that goes for a walk ---
    const f = this.fugue;
    if (f && f.eteinte) { f.eteinte += dt; if (f.eteinte > 1) this.fugue = null; }
    else if (f) {
      f.u += dt;
      // Towards the coin, more or less.
      const vise = atan2(p.piece.y - f.y, p.piece.x - f.x), d = atan2(sin(vise - f.a), cos(vise - f.a));
      (f.a += dt * (0.5 * d + 3.2 * sin(t * 2.3 + f.sur))), (f.x += cos(f.a) * 0.13 * dt), (f.y += sin(f.a) * 0.13 * dt);
      if (hypot(f.x, f.y) > 0.86) f.a = atan2(-f.y, -f.x);
      p.allume(f.x, f.y, 0.016, 0.7);
      if (f.u > 7) (f.eteinte = 0.001), this.faits.push("eteinte");
    }
    // --- The coin has places to go. ---
    const e = this.pattes, o = p.piece;
    if (e) {
      e.u += dt;
      const dx = e.x - o.x, dy = e.y - o.y, d = hypot(dx, dy);
      if (e.u > 0.9 && d > 0.01) (o.x += (dx / d) * min(d, 0.17 * dt)), (o.y += (dy / d) * min(d, 0.17 * dt));
      if (o.tombe || e.u > 6 || (e.u > 0.9 && d <= 0.012)) (this.pattes = null), this.faits.push("arrivee");
    }
    if (m?.assise) (m.x = o.x), (m.y = o.y);
  }
  /** The turn is over: the air is still again; a fly that is alive sits down on the coin. True: it did. */
  repose(): boolean {
    this.vent = null, (this.pousse = { x: 0, y: 0 });
    const m = this.mouche;
    if (!m) return false;
    if (m.cuite) return (this.mouche = null), false;
    if (m.assise) return false;
    m.assise = true, (m.pose = true);
    return true;
  }
  /** Blown from that side: it moves the hand, up or down a little. */
  pousseDe(cote: number, k = 1) {
    const s = 0.3 * k;
    (this.pousse.x += -cote * s), (this.pousse.y += (random() - 0.5) * s), (this.pousse.x = max(-0.5, min(0.5, this.pousse.x)));
    if (abs(this.pousse.x) < 0.05) this.pousse.y = 0.2 * k;
  }
}
/** What may happen now, for whom: 2 is Marcel. */
export function possibles(b: Bazar, q: number, o: { noir: boolean; paie: boolean; trous: number }): Evt[] {
  const vous = q < 2, p = b.p;
  return LISTE_EVTS.filter((e) => ({
    vent: true, souffle: true, miroir: vous && !o.noir, mouche: vous && !o.noir && !b.mouche, mains: vous, pari: vous && o.paie,
    poudre: !o.noir && !b.poudre.length, pattes: p.tension < 0.75 && !b.glacon, eternue: vous && p.tension < 0.8, glacon: !b.glacon && !o.noir && p.tension < 0.72,
    fugue: o.trous > 0 && p.tension < 0.78, pansement: !o.noir && o.trous > 2,
  })[e]);
}
