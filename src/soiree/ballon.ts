// « Têtes de foot »: two very large heads, two very small legs, one ball, and rules that change while one plays.
export type Cote = 0 | 1;
export const SOL = 748, MURX = 1600, CAGE = 118, BARRE = SOL - 236, RT = 74, RB = 33, MATCH = 100, BUTS = 5;
export interface Joueur { x: number; y: number; vx: number; vy: number; /** Size of the head. */ k: number; dir: number; saute: boolean; tir: number; gel: number; choc: number; touche: number }
export interface Balle { x: number; y: number; vx: number; vy: number; a: number; va: number; feu: number; or: boolean; de: Cote | 2 | -1; /** Seconds since each last touched it. */ vu: [number, number] }
export type Regle = "aucune" | "deux" | "grosse" | "lune" | "glace" | "petites" | "or" | "marcel" | "beton";
export const REGLES: Record<Exclude<Regle, "aucune">, [nom: string, dit: string, s: number]> = {
  deux: ["Deux ballons", "On en a commandé trop", 14], grosse: ["Grosse tête", "Pour qui perd", 14], lune: ["Sur la Lune", "On saute haut, on retombe tard", 13], glace: ["Patinoire", "Quelqu’un a lavé par terre", 13],
  petites: ["Petits buts", "Ils ont rétréci au lavage", 14], or: ["Ballon d’or", "Il compte double", 13], marcel: ["Marcel traverse", "Il avait oublié ses clés", 9], beton: ["Ballon de plage", "Il n’en fait qu’à sa tête", 13],
};
export interface Fait { k: "tir" | "tete" | "rebond" | "poteau" | "saut" | "but" | "regle" | "fin" | "bec"; i?: Cote | 2; f?: number; contre?: boolean; n?: number; x?: number; y?: number }
/** What a telephone holds down. */
export interface Commande { x: -1 | 0 | 1; saut: boolean; tir: boolean }
const borne = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const joueur = (i: Cote): Joueur => ({ x: i ? 1240 : 360, y: SOL, vx: 0, vy: 0, k: 1, dir: i ? -1 : 1, saute: false, tir: 9, gel: 0, choc: 9, touche: 9 });
const balle = (x = 800): Balle => ({ x, y: 300, vx: 0, vy: -60, a: 0, va: 0, feu: 0, or: false, de: -1, vu: [9, 9] });
export class Foot {
  j: [Joueur, Joueur] = [joueur(0), joueur(1)]; b: Balle[] = [balle()]; score: [number, number] = [0, 0]; /** Sips: what each one has let in. */ dette: [number, number] = [0, 0]; reste: number; regle: Regle = "aucune"; regleT = 0; fini = false; arret = 0; marcel: { x: number; dir: number } | null = null; prolonge = false;
  readonly dit: Fait[] = []; private vues: Regle[] = []; private prochaine = 11; private h: () => number;
  constructor(duree = MATCH, h: () => number = Math.random) { (this.reste = duree), (this.h = h); }
  /** Height of a goal, now. */
  get barre() { return this.regle === "petites" ? SOL - 166 : BARRE; }
  private annonce(r: Regle) {
    (this.regle = r), (this.regleT = r === "aucune" ? 0 : REGLES[r][2]); const [a, z] = this.j; (a.k = z.k = 1), this.b.forEach((b) => (b.or = false));
    if (r === "deux") this.b.push({ ...balle(this.h() < 0.5 ? 560 : 1040), y: -40 }); else if (this.b.length > 1) this.b.length = 1;
    if (r === "grosse") { const p = this.score[0] === this.score[1] ? (this.h() < 0.5 ? 0 : 1) : this.score[0] < this.score[1] ? 0 : 1; this.j[p].k = 1.62; }
    if (r === "or") this.b[0].or = true;
    this.marcel = r === "marcel" ? { x: this.h() < 0.5 ? -120 : 1720, dir: 0 } : null; if (this.marcel) this.marcel.dir = this.marcel.x < 0 ? 1 : -1;
    if (r !== "aucune") this.vues.push(r), this.dit.push({ k: "regle" });
  }
  /** Another rule: one that has not been seen yet, if there is one left. */
  change() { const l = (Object.keys(REGLES) as Exclude<Regle, "aucune">[]).filter((r) => r !== this.regle), n = l.filter((r) => !this.vues.includes(r)), o = n.length ? n : l; this.annonce(o[Math.floor(this.h() * o.length)]); }
  private engage(vers: Cote) { (this.b = [{ ...balle(), vx: vers ? 60 : -60, or: this.regle === "or" }]), ([0, 1] as const).forEach((i) => { const k = this.j[i].k; this.j[i] = { ...joueur(i), k }; }); }
  pas(dt: number, c: readonly [Commande, Commande]) {
    if (this.fini) return; if (this.arret > 0) { this.arret -= dt; if (this.arret <= 0) this.engage(this.dernier); return; }
    this.reste -= dt, (this.prochaine -= dt);
    if (this.regle !== "aucune" && (this.regleT -= dt) <= 0) this.annonce("aucune"), (this.prochaine = 5 + this.h() * 4); if (this.prochaine <= 0 && this.regle === "aucune" && this.reste > 8) this.change(), (this.prochaine = 99);
    if (this.reste <= 0) { if (this.score[0] === this.score[1]) (this.prolonge = true), (this.reste = 0.001); else return this.siffle(); }
    const n = 4, d = dt / n; for (let q = 0; q < n; q++) this.bouge(d, c); if (Math.max(...this.score) >= BUTS + 2) this.siffle();
  }
  private dernier: Cote = 0;
  private siffle() { (this.fini = true), this.dit.push({ k: "fin" }); }
  private bouge(d: number, c: readonly [Commande, Commande]) {
    const lune = this.regle === "lune" ? 0.42 : 1, glace = this.regle === "glace";
    this.j.forEach((p, i) => {
      const m = c[i], libre = p.gel <= 0, veut = libre ? m.x * 520 * (p.k > 1 ? 0.86 : 1) : 0; (p.gel = Math.max(0, p.gel - d)), (p.tir += d), (p.choc += d), (p.touche += d);
      p.vx += (veut - p.vx) * (1 - Math.exp(-d * (glace ? 1.9 : 13))); if (m.x) p.dir = m.x; if (libre && m.saut && p.y >= SOL && !p.saute) (p.vy = -1000 * (lune < 1 ? 0.86 : 1)), (p.saute = true), this.dit.push({ k: "saut", i: i as Cote }); if (!m.saut) p.saute = false;
      if (libre && m.tir && p.tir > 0.34) p.tir = 0; (p.vy += 2900 * lune * d), (p.x = borne(p.x + p.vx * d, 70, MURX - 70)), (p.y += p.vy * d); if (p.y > SOL) (p.y = SOL), (p.vy = 0);
    });
    // The two of them do not go through each other: they push.
    const [a, z] = this.j, ea = Math.abs(a.x - z.x), min = RT * (a.k + z.k) * 0.86; if (ea < min && Math.abs(a.y - z.y) < 150) { const s = a.x < z.x ? -1 : 1, q = (min - ea) / 2; (a.x = borne(a.x + s * q, 70, MURX - 70)), (z.x = borne(z.x - s * q, 70, MURX - 70)); }
    if (this.marcel) this.marcel.x += this.marcel.dir * 250 * d;
    for (const b of this.b) this.roule(b, d, lune);
    // Squeezed between two foreheads that will not give way: after a while, it slips out from above.
    const b = this.b[0], serre = b && Math.abs(b.x - a.x) < 130 && Math.abs(b.x - z.x) < 130 && Math.abs(b.x - this.colle.x) < 90 && b.y > SOL - 330; if (!serre) this.colle = { x: b ? b.x : 0, t: 0 };
    else if ((this.colle.t += d) > 1.5) (b.y = Math.min(b.y, a.y - 330 - RB)), (b.vy = -900 - 260 * this.h()), (b.vx = (this.h() < 0.5 ? -1 : 1) * (300 + 420 * this.h())), (b.de = 2), (this.colle = { x: 0, t: 0 }), this.dit.push({ k: "bec", x: b.x, y: b.y });
  }
  private colle = { x: 0, t: 0 };
  private roule(b: Balle, d: number, lune: number) {
    const plage = this.regle === "beton", g = (plage ? 620 : 1500) * lune, max = plage ? 820 : 1500; (b.vy += g * d), (b.feu = Math.max(0, b.feu - d)), (b.vu[0] += d), (b.vu[1] += d); if (plage) (b.vx *= 1 - 0.7 * d), (b.vy *= 1 - 0.5 * d); b.x += b.vx * d, (b.y += b.vy * d), (b.va = b.vx / RB), (b.a += b.va * d);
    // --- The heads
    this.j.forEach((p, i) => {
      const r = RT * p.k, hx = p.x, hy = p.y - 62 - r, dx = b.x - hx, dy = b.y - hy, l = Math.hypot(dx, dy) || 1, m = r + RB;
      if (l < m) { const nx = dx / l, ny = dy / l, rv = (b.vx - p.vx) * nx + (b.vy - p.vy) * ny; (b.x = hx + nx * m), (b.y = hy + ny * m); if (rv < 0) { const f = -rv * 1.72 + 90; (b.vx += nx * f), (b.vy += ny * f), (b.de = i as Cote), (b.vu[i] = 0); if (p.touche > 0.16) (p.touche = 0), -rv > 620 && (p.choc = 0), this.dit.push({ k: "tete", i: i as Cote, f: Math.min(1, -rv / 1100), x: b.x, y: b.y }); } }
      // --- The foot: short, and convinced.
      const vers = i ? -1 : 1, fx = p.x + vers * (46 + 40 * Math.min(1, p.tir * 9)), fy = p.y - 26 - 34 * Math.min(1, p.tir * 6); if (p.tir < 0.2 && Math.hypot(b.x - fx, b.y - fy) < RB + 50) { const haut = Math.max(0, Math.min(1, (p.y - 20 - b.y) / 90)); (b.vx = vers * (1010 + 260 * haut) + p.vx * 0.35), (b.vy = -(330 + 420 * (1 - haut)) + p.vy * 0.2), (b.de = i as Cote), (b.vu[i] = 0), (b.feu = 0.8), (p.tir = 0.2), this.dit.push({ k: "tir", i: i as Cote, x: b.x, y: b.y }); }
    });
    // --- Somebody is walking through
    if (this.marcel && Math.abs(b.x - this.marcel.x) < 74 && b.y > SOL - 330 && Math.sign(b.x - this.marcel.x) !== Math.sign(b.vx || -1)) (b.vx = Math.sign(b.x - this.marcel.x) * (640 + 400 * this.h())), (b.vy = -520 - 300 * this.h()), (b.de = 2), this.dit.push({ k: "bec", x: b.x, y: b.y });
    // --- Ground, ceiling, walls, posts, goals
    if (b.y > SOL - RB) { if (b.vy > 160) this.dit.push({ k: "rebond", f: Math.min(1, b.vy / 1200) }); (b.y = SOL - RB), (b.vy = -b.vy * (plage ? 0.86 : 0.7)), (b.vx *= this.regle === "glace" ? 0.998 : 0.985); if (Math.abs(b.vy) < 60) b.vy = 0; } if (b.y < RB) (b.y = RB), (b.vy = Math.abs(b.vy) * 0.7);
    const bar = this.barre; for (const s of [0, 1] as const) { const bord = s ? MURX - CAGE : CAGE, dedans = s ? b.x > bord : b.x < bord;
      if (dedans && b.y > bar + RB * 0.6) { if (s ? b.x > bord + RB : b.x < bord - RB) return this.but(b, s); continue; }
      // On the net from above, or on the bar.
      if (dedans && b.y < bar && b.y > bar - RB - 4 && b.vy > 0) (b.y = bar - RB - 4), (b.vy = -Math.max(260, b.vy * 0.6)), (b.vx += (s ? -1 : 1) * 130), this.dit.push({ k: "poteau", x: b.x, y: b.y });
      const px = b.x - bord, py = b.y - bar, l = Math.hypot(px, py) || 1; if (l < RB + 6 && !dedans) { const nx = px / l, ny = py / l, rv = b.vx * nx + b.vy * ny; (b.x = bord + nx * (RB + 6)), (b.y = bar + ny * (RB + 6)); if (rv < 0) (b.vx -= 1.75 * rv * nx), (b.vy -= 1.75 * rv * ny), this.dit.push({ k: "poteau", x: b.x, y: b.y }); } }
    if (b.x < RB) (b.x = RB), (b.vx = Math.abs(b.vx) * 0.8); if (b.x > MURX - RB) (b.x = MURX - RB), (b.vx = -Math.abs(b.vx) * 0.8); const v = Math.hypot(b.vx, b.vy); if (v > max) (b.vx *= max / v), (b.vy *= max / v);
  }
  private but(b: Balle, s: Cote) {
    const pour: Cote = s ? 0 : 1, n = b.or ? 2 : 1, contre = b.de === s && b.vu[pour] > 1.5; (this.score[pour] += n), (this.dette[s] += n * (contre ? 2 : 1)), (this.dernier = s), this.dit.push({ k: "but", i: pour, contre, n, x: b.x, y: b.y });
    if (this.b.length > 1) return void this.b.splice(this.b.indexOf(b), 1); (this.arret = 2.6), (this.b = []); if (this.prolonge || this.score[pour] >= BUTS + 2) (this.arret = 0), this.siffle();
  }
}
/** Somebody who has seen football once: for the tests, and for a telephone that has gone to sleep. */
export function robot(f: Foot, i: Cote, h: () => number = Math.random): Commande {
  const p = f.j[i], v = i ? -1 : 1, b = [...f.b].sort((a, z) => (i ? z.x - a.x : a.x - z.x))[0]; if (!b) return { x: 0, saut: false, tir: false }; const vise = b.x + b.vx * 0.12 - v * 62, d = vise - p.x, pres = Math.abs(b.x - p.x) < 150; return { x: Math.abs(d) < 14 ? 0 : d > 0 ? 1 : -1, saut: pres && b.y < SOL - 200 && h() < 0.2, tir: pres && (b.x - p.x) * v > 0 && b.y > SOL - 170 };
}
