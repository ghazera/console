// A sheet of paper stretched over a glass, a coin in the middle, and something that burns. No picture here: only what happens.
const { abs, min, max, hypot, random, floor, sqrt, sin, cos, PI } = Math;
/** Points across for what burns; knots across for what pulls. */
export const NB = 224, NF = 25;
const RB = NB / 2 - 1.5, PASF = 2 / (NF - 1), clamp = (x: number, a = 0, b = 1) => max(a, min(b, x));
export interface Matiere {
  id: string;
  nom: string;
  /** How fast it goes; how much it holds; how far it turns brown; how long it goes on by itself. */
  vite: number;
  tient: number;
  roussit: number;
  court: number;
  /** Holes that were there before anybody came: x, y, r. */
  troue?: [number, number, number][];
}
const dentelle: [number, number, number][] = [];
for (let i = 0; i < 12; i++) dentelle.push([0.84 * cos((i / 12) * PI * 2), 0.84 * sin((i / 12) * PI * 2), 0.045]), i % 2 && dentelle.push([0.66 * cos((i / 12) * PI * 2), 0.66 * sin((i / 12) * PI * 2), 0.03]);
export const MATIERES: Matiere[] = [
  { id: "mouchoir", nom: "Un mouchoir", vite: 1, tient: 1, roussit: 1, court: 0.5 },
  { id: "sopalin", nom: "Du sopalin", vite: 0.8, tient: 1.04, roussit: 1.1, court: 0.44 },
  { id: "feuille", nom: "Une feuille longue", vite: 1.25, tient: 0.94, roussit: 0.7, court: 0.58 },
  { id: "ticket", nom: "Un ticket de caisse", vite: 0.92, tient: 0.98, roussit: 2.6, court: 0.42 },
  { id: "nappe", nom: "Le napperon de mamie", vite: 0.9, tient: 1.02, roussit: 1, court: 0.44, troue: dentelle },
];
export interface Trou {
  /** Its middle, how large (in thousandths of the sheet), and how many older holes it has opened into. */
  x: number;
  y: number;
  aire: number;
  relie: number;
  /** From its edge to the coin. */
  pres: number;
}
export class Papier {
  readonly m = new Float32Array(NB * NB);
  /** What glows, what has turned brown. */
  readonly e = new Float32Array(NB * NB);
  readonly c = new Float32Array(NB * NB);
  /** What is damp, and does not burn; what has been stuck on it (1), and the soft part in the middle (2). */
  readonly h = new Float32Array(NB * NB);
  readonly s = new Uint8Array(NB * NB);
  /** Other things that lie on it, and weigh. */
  charges: { x: number; y: number; r: number; p: number }[] = [];
  /** Nothing tears for that long: what has just been stuck is taking up the load. */
  private treve = 0;
  /** How low each knot hangs. */
  readonly z = new Float32Array(NF * NF);
  readonly mat: Matiere;
  /** The coin: where, how low, which way it leans. */
  piece = { x: 0, y: 0, z: 0, ax: 0, ay: 0, r: 0.19, vx: 0, vy: 0, v: 0, tombe: 0 };
  /** What lies on it: it may grow. */
  poids = 0.75;
  /** 1: a new sheet. */
  sec = 1;
  /** Times it has torn, since the beginning. */
  dechire = 0;
  /** 0: slack; 1: it is about to go. */
  tension = 0;
  /** Something changed in the picture since it was last asked. */
  neuf = true;
  private vif = new Set<number>();
  /** The threads: from, to, how long (squared), how solid; and what each lies on. */
  private LA!: Uint16Array;
  private LB!: Uint16Array;
  private LD!: Float32Array;
  private LW!: Float32Array;
  private bouts: number[][] = [];
  private X = new Float32Array(NF * NF);
  private Y = new Float32Array(NF * NF);
  private F = new Float32Array(NF * NF);
  private K = new Float32Array(NF * NF);
  private pris = new Uint8Array(NF * NF);
  pire = 0;
  private libre: number[] = [];
  private etiq: Int32Array | null = null;
  private avant: Float32Array;
  private grain = new Float32Array(NB * NB);
  constructor(mat: Matiere) {
    this.mat = mat;
    for (let i = 0; i < NB * NB; i++) (this.grain[i] = 0.45 + 1.1 * random()), (this.m[i] = this.dedans(i) ? 1 : 0);
    for (const [x, y, r] of mat.troue ?? []) this.perce(x, y, r);
    const A: number[] = [], B: number[] = [], D: number[] = [];
    for (let i = 0; i < NF * NF; i++) [this.X[i], this.Y[i]] = this.noeud(i);
    for (let y = 0; y < NF; y++) for (let x = 0; x < NF; x++) {
      const i = y * NF + x, q = this.noeud(i);
      if (hypot(q[0], q[1]) > 1.02) continue;
      if (hypot(q[0], q[1]) < 0.965) this.libre.push(i);
      for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) {
        const X = x + dx, Y = y + dy, b = Y * NF + X;
        if (X < 0 || X >= NF || Y >= NF || hypot(...this.noeud(b)) > 1.02) continue;
        const o = this.noeud(b), bouts: number[] = [];
        for (let k = 0; k <= 6; k++) { const p = this.ou(q[0] + ((o[0] - q[0]) * k) / 6, q[1] + ((o[1] - q[1]) * k) / 6); p >= 0 && this.dedans(p) && bouts.push(p); }
        A.push(i), B.push(b), D.push(dx && dy ? 2 : 1), this.bouts.push(bouts);
      }
    }
    (this.LA = Uint16Array.from(A)), (this.LB = Uint16Array.from(B)), (this.LD = Float32Array.from(D)), (this.LW = new Float32Array(A.length).fill(1));
    this.pese(), (this.avant = this.m.slice());
  }
  private noeud = (i: number): [number, number] => [(i % NF) * PASF - 1, floor(i / NF) * PASF - 1];
  private dedans = (i: number) => hypot((i % NB) - NB / 2 + 0.5, floor(i / NB) - NB / 2 + 0.5) <= RB;
  /** The point under (x, y); -1 outside. */
  ou(x: number, y: number) {
    const a = Math.round(x * RB + NB / 2 - 0.5), b = Math.round(y * RB + NB / 2 - 0.5);
    return a < 0 || b < 0 || a >= NB || b >= NB ? -1 : b * NB + a;
  }
  private autour(x: number, y: number, r: number, f: (i: number, d: number) => void) {
    const cx = x * RB + NB / 2 - 0.5, cy = y * RB + NB / 2 - 0.5, R = r * RB;
    for (let b = max(0, floor(cy - R)); b <= min(NB - 1, cy + R + 1); b++) for (let a = max(0, floor(cx - R)); a <= min(NB - 1, cx + R + 1); a++) {
      const d = hypot(a - cx, b - cy) / R;
      if (d <= 1) f(b * NB + a, d);
    }
  }
  private perce(x: number, y: number, r: number) {
    this.autour(x, y, r, (i) => (this.m[i] = 0));
  }
  /** How solid each thread still is. */
  private pese() {
    for (let i = 0; i < this.LW.length; i++) if (this.LW[i] > 0) {
      const l = this.bouts[i];
      let n = 0;
      for (const p of l) if (this.m[p] > 0.35) n++;
      if (l.length) this.LW[i] = min(this.LW[i], n / l.length);
      if (this.LW[i] < 0.3) this.LW[i] = 0;
    }
  }
  /** Something hot, held at (x, y). `depuis`: for how long. True where there was still paper. */
  brule(x: number, y: number, depuis: number, dt: number): boolean {
    let la = false;
    // The heat dries the whole sheet: a little less strong after each hole, and more after a big one.
    this.sec *= 1 - 0.045 * dt;
    const r = 0.026 + min(0.1, depuis * 0.034) * this.mat.vite;
    this.autour(x, y, r * 2.4, (i, d) => { if (this.m[i] > 0) this.c[i] = min(1, this.c[i] + dt * 2.2 * (1 - d) * this.mat.roussit); });
    this.autour(x, y, r, (i, d) => {
      if (this.m[i] <= 0 || this.h[i] > 0.5) return;
      la = true, (this.e[i] = max(this.e[i], (1 - d * 0.7) * min(1, 0.35 + depuis * 1.6))), this.vif.add(i);
    });
    this.neuf = true;
    return la;
  }
  /** Fire put there by something else: a spark, a line of powder. */
  allume(x: number, y: number, r: number, force = 0.8) {
    this.autour(x, y, r, (i) => { if (this.m[i] > 0 && this.h[i] <= 0.5) (this.e[i] = max(this.e[i], force)), this.vif.add(i); });
    this.neuf = true;
  }
  /** How hot it is there. */
  chaud(x: number, y: number) {
    const i = this.ou(x, y);
    return i < 0 ? 0 : this.e[i];
  }
  /** Water: what is under it goes out, and does not burn any more. */
  mouille(x: number, y: number, r: number) {
    this.autour(x, y, r, (i, d) => { const k = clamp((1.02 - d) * 6); if (k > this.h[i]) this.h[i] = k; if (this.h[i] > 0.5 && this.e[i]) (this.e[i] = 0), this.vif.delete(i); });
    this.neuf = true;
  }
  /** A sticking plaster: there is paper again under it, and threads. */
  colle(x: number, y: number, a: number, L = 0.21, H = 0.085) {
    const c = cos(a), s = sin(a), dans = (X: number, Y: number, k = 1) => { const u = abs((X - x) * c + (Y - y) * s), v = abs((Y - y) * c - (X - x) * s), b = min(H, 0.06) * k; return u < L * k && v < H * k && hypot(max(0, u - L * k + b), max(0, v - H * k + b)) < b; };
    this.autour(x, y, L * 1.15, (i) => {
      const X = this.Xp(i), Y = this.Yp(i);
      if (this.dedans(i) && dans(X, Y)) (this.m[i] = 1), (this.e[i] = 0), this.vif.delete(i), (this.c[i] = 0), (this.h[i] = 0), (this.s[i] = abs((X - x) * c + (Y - y) * s) < L * 0.36 ? 2 : 1);
    });
    const touche = new Set<number>();
    this.LW.forEach((w, i) => { const l = this.bouts[i]; if (w < 1 && l.some((p) => this.s[p])) { let n = 0; for (const p of l) if (this.m[p] > 0.35) n++; const v = n / max(1, l.length); if (v > w && v >= 0.3) (this.LW[i] = v), touche.add(this.LA[i]), touche.add(this.LB[i]); } });
    // A knot that nothing held any more hangs very low: it is picked up where its neighbours are.
    const p = this.piece;
    touche.forEach((i) => { const r = hypot(this.X[i], this.Y[i]), bas = p.z * clamp(1 - r); if (this.z[i] < bas - 0.02) this.z[i] = bas; });
    this.treve = 0.8, (this.neuf = true);
  }
  get braise() {
    return this.vif.size;
  }
  /** The fire goes on a little by itself; the threads pull; the coin does what coins do. */
  pas(dt: number) {
    if (this.vif.size) {
      let ote = false;
      for (const i of [...this.vif]) {
        const e = this.e[i], g = this.grain[i];
        if (e < 0.05 || this.m[i] <= 0 || this.h[i] > 0.5) { this.e[i] = 0, this.vif.delete(i); continue; }
        this.m[i] -= e * g * dt * 4.2 * this.mat.vite, (this.c[i] = min(1, this.c[i] + dt * 6 * e));
        if (this.m[i] <= 0) {
          this.m[i] = 0, (this.e[i] = 0), this.vif.delete(i), (ote = true);
          for (const d of [1, -1, NB, -NB]) {
            const k = i + d;
            if (k < 0 || k >= NB * NB || this.m[k] <= 0) continue;
            const v = e * this.mat.court * (0.5 + 0.9 * random());
            this.c[k] = min(1, this.c[k] + 0.3 * this.mat.roussit), v > this.e[k] && ((this.e[k] = v), v > 0.12 && this.vif.add(k));
          }
        } else this.e[i] = e * (1 - dt * 1.5);
      }
      ote && this.pese(), (this.neuf = true);
    }
    const p = this.piece;
    if (p.tombe) { p.tombe += dt; return; }
    // --- The threads: each knot goes where the others pull it; those under the coin go together. ---
    const sous: number[] = [], { z, F, K, pris, LA, LB, LD, LW } = this, nl = LA.length, tient = 0.00128 * this.mat.tient * this.sec;
    pris.fill(0);
    for (const i of this.libre) if (hypot(this.X[i] - p.x, this.Y[i] - p.y) < p.r * 0.96) sous.push(i), (pris[i] = 1);
    let casse = false, pire = 0;
    this.treve = max(0, this.treve - dt);
    const poses = this.charges.map((q) => { const l = this.libre.filter((i) => !pris[i] && hypot(this.X[i] - q.x, this.Y[i] - q.y) < q.r); return { l, p: q.p / max(1, l.length) }; });
    for (let n = 0; n < 8; n++) {
      F.fill(0), K.fill(0);
      for (let i = 0; i < nl; i++) {
        const w = LW[i];
        if (w <= 0) continue;
        const a = LA[i], b = LB[i], d = z[b] - z[a], q = (d * d) / LD[i], t = (w * (1 + 260 * q)) / LD[i];
        (F[a] += t * d), (F[b] -= t * d), (K[a] += t), (K[b] += t);
        if (!n && q > 0.0001) { const u = q / (tient * w * w); if (u > pire) pire = u; if (u > 1 && !this.treve) (LW[i] = 0), (casse = true), this.fend(this.bouts[i]); }
      }
      for (const q of poses) for (const i of q.l) F[i] -= q.p;
      for (const i of this.libre) if (!pris[i]) z[i] += K[i] > 0.02 ? (F[i] / K[i]) * 0.9 : -0.004;
      // The coin: heavy, flat, held by whatever is left around it.
      let f = 0, k = 0, mx = 0, my = 0, kx = 0, ky = 0;
      for (const i of sous) {
        const x = this.X[i] - p.x, y = this.Y[i] - p.y;
        (f += F[i]), (k += K[i]), (mx += F[i] * x), (my += F[i] * y), (kx += K[i] * x * x), (ky += K[i] * y * y);
      }
      p.z += clamp((f - this.poids) / max(6, k * 0.8), -0.012, 0.012);
      (p.ax = clamp(p.ax + clamp(mx / max(0.1, kx * 1.4), -0.03, 0.03), -1.4, 1.4)), (p.ay = clamp(p.ay + clamp(my / max(0.1, ky * 1.4), -0.03, 0.03), -1.4, 1.4));
      for (const i of sous) z[i] = p.z + p.ax * (this.X[i] - p.x) + p.ay * (this.Y[i] - p.y);
    }
    if (casse) this.pese(), (this.neuf = true);
    this.pire = pire;
    // It slides, once it leans enough.
    const a = hypot(p.ax, p.ay);
    if (a > 0.3) (p.vx -= p.ax * dt * 0.5), (p.vy -= p.ay * dt * 0.5);
    p.vx *= 1 - min(1, dt * 3.4), (p.vy *= 1 - min(1, dt * 3.4)), (p.x += p.vx * dt), (p.y += p.vy * dt);
    // What is left to hold it, all around.
    let tour = 0, reste = 0;
    for (let i = 0; i < nl; i++) if (pris[LA[i]] !== pris[LB[i]]) tour++, (reste += LW[i]);
    const vide = 1 - this.sous();
    this.tension = clamp(max(pire * 0.85, 1.25 - (reste / max(1, tour)) * 1.5, -p.z * 1.7));
    if (!tour || reste / tour < 0.13 || p.z < -0.5 || vide > 0.62 || hypot(p.x, p.y) > 0.86) (p.tombe = 0.001), this.creve();
    if (abs(p.v - p.z) > 0.0012) (p.v = p.z), (this.neuf = true);
  }
  /** It goes through: a ragged hole, a little larger than the coin. */
  private creve() {
    const p = this.piece, k = random() * 9;
    this.autour(p.x, p.y, p.r * 1.45, (i, d) => {
      const a = Math.atan2(this.Yp(i) - p.y, this.Xp(i) - p.x);
      if (d * 1.45 < 1.08 + 0.16 * sin(a * 5 + k) + 0.1 * sin(a * 13 + k * 2) + 0.05 * this.grain[i]) (this.m[i] = 0), (this.e[i] = 0), this.vif.delete(i);
    });
    this.dechire++, this.pese(), (this.neuf = true);
  }
  Xp = (i: number) => ((i % NB) - NB / 2 + 0.5) / RB;
  Yp = (i: number) => (floor(i / NB) - NB / 2 + 0.5) / RB;
  /** Small enough to travel: one bit for each of 64 by 64 places, six to a letter. */
  resume() {
    let s = "", b = 0, n = 0;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const i = min(NB - 1, Math.round((y + 0.5) * 3.5)) * NB + min(NB - 1, Math.round((x + 0.5) * 3.5));
      (b = b * 2 + (this.dedans(i) && this.m[i] <= 0.3 ? 1 : 0)), ++n === 6 && ((s += String.fromCharCode(48 + b)), (n = 0), (b = 0));
    }
    return s + String.fromCharCode(48 + b * 2 ** (6 - n) % 64);
  }
  /** How much paper there still is under the coin. */
  private sous() {
    let n = 0, s = 0;
    this.autour(this.piece.x, this.piece.y, this.piece.r, (i) => (n++, (s += this.m[i] > 0.3 ? 1 : 0)));
    return n ? s / n : 0;
  }
  private fend(l: number[]) {
    this.dechire++;
    for (const p of l) for (const d of [0, 1, NB]) if (p + d < NB * NB && this.m[p + d] > 0) (this.m[p + d] = 0), (this.c[p + d] = max(this.c[p + d], 0.05));
  }
  /** Before a turn: what is already missing. */
  marque() {
    this.avant = this.m.slice(), (this.etiq = this.compte());
  }
  /** Each hole has its number. */
  private compte() {
    const l = new Int32Array(NB * NB), pile: number[] = [];
    let n = 0;
    for (let i = 0; i < NB * NB; i++) {
      if (l[i] || this.m[i] > 0.3 || !this.dedans(i)) continue;
      n++, (l[i] = n), pile.push(i);
      while (pile.length) {
        const k = pile.pop()!;
        for (const d of [1, -1, NB, -NB]) { const q = k + d; if (q >= 0 && q < NB * NB && !l[q] && this.m[q] <= 0.3 && this.dedans(q)) (l[q] = n), pile.push(q); }
      }
    }
    return l;
  }
  trous() {
    const l = this.compte(), t = new Map<number, number>();
    for (const x of l) x && t.set(x, (t.get(x) ?? 0) + 1);
    return [...t.values()].filter((n) => n > 5).length;
  }
  /** After it: the hole that has just been made; null: the paper is only warm. */
  mesure(): Trou | null {
    let n = 0, x = 0, y = 0, pres = 9;
    const p = this.piece, touche = new Set<number>(), l = this.etiq ?? this.compte(), tailles = new Map<number, number>();
    for (const q of l) q && tailles.set(q, (tailles.get(q) ?? 0) + 1);
    for (let i = 0; i < NB * NB; i++) if (this.avant[i] > 0.3 && this.m[i] <= 0.3) {
      const a = ((i % NB) - NB / 2 + 0.5) / RB, b = (floor(i / NB) - NB / 2 + 0.5) / RB;
      n++, (x += a), (y += b), (pres = min(pres, hypot(a - p.x, b - p.y) - p.r));
      for (const d of [1, -1, NB, -NB]) l[i + d] && tailles.get(l[i + d])! > 9 && touche.add(l[i + d]);
    }
    return n < 6 ? null : { x: x / n, y: y / n, aire: (n / (PI * RB * RB)) * 1000, relie: touche.size, pres: max(0, pres) };
  }
  /** How much is left all around (x, y): 1, nothing is missing. */
  plein(x: number, y: number, r: number) {
    let n = 0, s = 0;
    this.autour(x, y, r, (i) => (n++, (s += this.dedans(i) && this.m[i] > 0.3 ? 1 : 0)));
    return n ? s / n : 0;
  }
  /** Where somebody careful would go. `quoi`: what is asked. `main`: 0..1, how steady. */
  conseille(quoi: Defi, main: number): { x: number; y: number; s: number } {
    let best = { x: 0.6, y: 0, v: -9 };
    const p = this.piece;
    for (let k = 0; k < 90; k++) {
      const a = random() * PI * 2, r = quoi === "pres" ? p.r + 0.09 + 0.06 * random() : 0.34 + 0.5 * random(), x = (quoi === "pres" ? p.x : 0) + r * cos(a), y = (quoi === "pres" ? p.y : 0) + r * sin(a);
      if (hypot(x, y) > 0.86 || hypot(x - p.x, y - p.y) < p.r + 0.05) continue;
      const ici = this.plein(x, y, 0.07), large = this.plein(x, y, 0.2), v = quoi === "relie" ? (ici > 0.55 && ici < 0.97 ? 1 : 0) + large * 0.4 : ici * 1.4 + large + (quoi === "grand" ? r : 0.4 * r);
      if (v + (1 - main) * random() > best.v) best = { x, y, v: v + (1 - main) * random() };
    }
    const s = quoi === "grand" ? 1.4 + 0.9 * random() : quoi === "relie" ? 1 + 0.4 * random() : 0.34 + (1 - main) * 0.7 * random();
    return { x: best.x, y: best.y, s: s * (0.9 + 0.2 * random()) / sqrt(this.mat.vite) };
  }
}
export type Defi = "petit" | "grand" | "relie" | "pres" | "noir" | "double";
export const DEFIS: Record<Defi, { mot: string; dit: string }> = {
  petit: { mot: "Petit trou", dit: "Le plus petit gagne" },
  grand: { mot: "Grand trou", dit: "Le plus grand gagne" },
  relie: { mot: "Trous reliés", dit: "Reliez-en deux" },
  pres: { mot: "Au plus près", dit: "Frôlez la pièce" },
  noir: { mot: "Dans le noir", dit: "Petit trou, sans lumière" },
  double: { mot: "Deux trous", dit: "Deux chacun, sans trembler" },
};
/** Who wins a round. `l`: one hole each, or none. Nobody, sometimes. */
export function gagnant(quoi: Defi, l: ({ aire: number; relie: number; pres: number } | null)[]): number {
  const note = l.map((t) => (!t ? -1e9 : quoi === "grand" ? t.aire : quoi === "relie" ? (t.relie > 1 ? 1000 * t.relie : t.relie ? 100 - t.aire : -1e8) : quoi === "pres" ? -t.pres * 1000 - t.aire * 0.01 : -t.aire)), m = max(...note);
  return m <= -1e8 ? -1 : note.indexOf(m);
}
