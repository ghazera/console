// The kitchen, without a picture: who holds what, what burns, who is waiting. Two chefs, and never everything on the same side.
const { floor, hypot, max, min, random, sin } = Math;
export type Ingr = "tomate" | "salade" | "crevette" | "fromage" | "pain" | "steak";
export type Etat = "cru" | "coupe" | "cuit" | "brule";
export type Comp = `${Ingr}:${Etat}`;
export type Objet = { k: "ingr"; i: Ingr; e: Etat } | { k: "assiette"; l: Comp[] } | { k: "verre" } | { k: "joint" };
export type Station = "plan" | "planche" | "feu" | "assiettes" | "passe" | "poubelle" | "caisse" | "porte";
export interface Case {
  s: Station;
  /** What a crate is full of. */
  i?: Ingr;
  o: Objet | null;
  /** 0..1: cut so far; on the stove, seconds. */
  p: number;
  /** Burning: how high. */
  flamme: number;
}
export interface Plat {
  id: string;
  nom: string;
  l: Comp[];
}
export const PLATS: Plat[] = [
  { id: "salade", nom: "La salade du remords", l: ["salade:coupe", "tomate:coupe"] },
  { id: "croque", nom: "Le croque-crevette", l: ["pain:cru", "crevette:cuit", "fromage:coupe"] },
  { id: "burger", nom: "Le burger de mamie", l: ["pain:cru", "steak:cuit", "salade:coupe"] },
  { id: "plancha", nom: "Crevettes minute", l: ["crevette:cuit", "tomate:coupe"] },
  { id: "plateau", nom: "Le fromage, point", l: ["fromage:coupe", "pain:cru"] },
  { id: "steak", nom: "Steak, sans discussion", l: ["steak:cuit", "tomate:coupe"] },
  { id: "tout", nom: "Le Marcel", l: ["pain:cru", "steak:cuit", "fromage:coupe", "tomate:coupe"] },
];
export type Lieu = "bistrot" | "peniche" | "frigo";
export const L = 12, HT = 6;
/** t s c f p m: crates; C: board; F: fire; A: plates; P: the pass; X: bin; #: a plain top; W: the door at the back. */
const PLANS: Record<Lieu, { nom: string; dit: string; l: string[] }> = {
  // Two rooms, and a counter between them: nobody can do it alone.
  bistrot: { nom: "Le bistrot", dit: "Un comptoir au milieu : passez-vous les choses.", l: ["#tsCF##FCfp#", "A.....#....P", "#.....#....P", "#.....#....#", "c.....#....m", "#CX#W##A#C##"] },
  peniche: { nom: "La péniche", dit: "Ça tangue.", l: ["#tCs#FF#fCp#", "A..........P", "#..#CC##...P", "#..####X...#", "c..........m", "##W#F##C#A##"] },
  frigo: { nom: "La chambre froide", dit: "Le sol est gelé.", l: ["#t#C#FF#C#s#", "A..........P", "#..........P", "#...#XX#...#", "c..........m", "#pW#C##F#fA#"] },
};
export const LIEUX = Object.keys(PLANS) as Lieu[];
export const planDe = (l: Lieu) => PLANS[l];
const INGR: Record<string, Ingr> = { t: "tomate", s: "salade", c: "crevette", f: "fromage", p: "pain", m: "steak" };
export interface Chef {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Which way he looks. */
  dx: number;
  dy: number;
  tient: Objet | null;
  /** Until when it is in his legs; how many he has had. */
  flou: number;
  combien: number;
  /** Doing something with both hands. */
  occupe: boolean;
  marche: number;
}
export interface Commande {
  plat: Plat;
  /** Seconds left before they go; how many there were. */
  reste: number;
  total: number;
  n: number;
}
export type Fait = { k: "prend" | "pose" | "coupe" | "coupe_fini" | "cuit" | "feu" | "eteint" | "sert" | "refuse" | "part" | "boit" | "jette" | "commande" | "rat" | "tournee" | "mange" | "bloque"; i: number; x?: number; y?: number };
export class Cuisine {
  readonly lieu: Lieu;
  readonly g: (Case | null)[] = [];
  readonly chefs: [Chef, Chef];
  commandes: Commande[] = [];
  servis = 0;
  perdus = 0;
  t = 0;
  faits: Fait[] = [];
  mode: "verre" | "nuage" | "eau";
  /** The rat: where, and what it has taken. */
  rat: { x: number; y: number; cible: number; vole: Objet | null; fuit: boolean } | null = null;
  /** In the dark since. */
  noir = -99;
  private n = 0;
  private prochaine = 0;
  private tournee = 14 + 5 * random();
  private evt = 26 + 10 * random();
  private carte: Plat[];
  private vus: string[] = [];
  constructor(lieu: Lieu, mode: "verre" | "nuage" | "eau", carte?: Plat[]) {
    this.lieu = lieu, (this.mode = mode);
    const simple = PLATS.filter((p) => p.l.length === 2).sort(() => random() - 0.5).slice(0, 3), gros = PLATS.filter((p) => p.l.length > 2).sort(() => random() - 0.5).slice(0, 2);
    this.carte = carte ?? [...simple, ...gros];
    PLANS[lieu].l.forEach((r) => [...r].forEach((c) => this.g.push(c === "." ? null : { s: INGR[c] ? "caisse" : c === "C" ? "planche" : c === "F" ? "feu" : c === "A" ? "assiettes" : c === "P" ? "passe" : c === "X" ? "poubelle" : c === "W" ? "porte" : "plan", i: INGR[c], o: null, p: 0, flamme: 0 })));
    const chef = (x: number, y: number): Chef => ({ x, y, vx: 0, vy: 0, dx: 0, dy: -1, tient: null, flou: -9, combien: 0, occupe: false, marche: 0 });
    this.chefs = [chef(2.5, 3), chef(9.5, 3)];
  }
  at = (x: number, y: number): Case | null | undefined => (x < 0 || y < 0 || x >= L || y >= HT ? undefined : this.g[y * L + x]);
  private dis(k: Fait["k"], i: number, x?: number, y?: number) {
    this.faits.push({ k, i, x, y });
  }
  /** The station a chef has in front of him; -1. */
  vise(i: number): number {
    const c = this.chefs[i];
    let best = -1, v = 1.12;
    for (let y = max(0, floor(c.y) - 1); y <= min(HT - 1, floor(c.y) + 1); y++) for (let x = max(0, floor(c.x) - 1); x <= min(L - 1, floor(c.x) + 1); x++) {
      if (!this.at(x, y)) continue;
      const a = x + 0.5 - c.x, b = y + 0.5 - c.y, d = hypot(a, b), dos = (a * c.dx + b * c.dy) / (d || 1);
      if (dos < 0.35) continue;
      const s = d - dos * 0.4 + 0.4;
      if (s < v) (v = s), (best = y * L + x);
    }
    return best;
  }
  /** Drunk: it is not quite where one meant to go. Stoned: slowly. */
  effet(i: number): { tourne: number; vite: number } {
    const c = this.chefs[i], q = min(1, max(0, c.flou - this.t) / 3);
    return this.mode === "nuage" ? { tourne: 0.22 * q * sin(this.t * 1.7 + i), vite: 1 - 0.45 * q } : this.mode === "verre" ? { tourne: q * min(1.1, 0.5 + 0.12 * c.combien) * sin(this.t * 2.6 + i * 2), vite: 1 } : { tourne: 0, vite: 1 + 0.25 * q };
  }
  pas(dt: number, cmd: { x: number; y: number; fais: boolean }[]) {
    this.t += dt;
    this.chefs.forEach((c, i) => {
      const e = this.effet(i), m = cmd[i], l = min(1, hypot(m.x, m.y)), co = Math.cos(e.tourne), si = sin(e.tourne), ax = m.x * co - m.y * si, ay = m.x * si + m.y * co;
      c.occupe = false;
      if (l > 0.18) (c.dx = ax / hypot(ax, ay)), (c.dy = ay / hypot(ax, ay));
      const V = 3.9 * e.vite, glace = this.lieu === "frigo" ? 2.1 : 11, bras = m.fais ? 0.15 : 1, k = 1 - Math.exp(-dt * glace);
      c.vx += (ax * V * bras - c.vx) * k, (c.vy += (ay * V * bras - c.vy) * k);
      // The river does what it likes.
      const houle = this.lieu === "peniche" ? 1.25 * sin(this.t * 0.95) * max(0, sin(this.t * 0.31) + 0.55) : 0;
      this.bouge(c, (c.vx + houle) * dt, c.vy * dt);
      c.marche += hypot(c.vx, c.vy) * dt;
      if (m.fais) this.fais(i, dt);
    });
    const [a, b] = this.chefs, d = hypot(a.x - b.x, a.y - b.y);
    if (d < 0.62 && d > 0.001) { const q = (0.62 - d) / 2 / d; this.bouge(a, (a.x - b.x) * q, (a.y - b.y) * q), this.bouge(b, (b.x - a.x) * q, (b.y - a.y) * q); }
    // --- What cooks, what burns ---
    this.g.forEach((c, k) => {
      if (!c || c.s !== "feu") return;
      if (c.flamme) { c.flamme = min(1, c.flamme + dt * 0.25); return; }
      const o = c.o;
      if (!o || o.k !== "ingr") return;
      c.p += dt;
      if (o.e === "cru" && c.p > 5) (o.e = "cuit"), this.dis("cuit", -1, k % L, floor(k / L));
      if (o.e === "cuit" && c.p > 11.5) (o.e = "brule"), (c.flamme = 0.2), this.dis("feu", -1, k % L, floor(k / L));
    });
    // --- The customers ---
    if (this.t > this.prochaine && this.commandes.length < 4) this.commande();
    for (const c of [...this.commandes]) if ((c.reste -= dt) <= 0) this.commandes.splice(this.commandes.indexOf(c), 1), this.perdus++, this.dis("part", -1);
    // --- What is offered to the staff ---
    if (this.t > this.tournee && this.t < 1e8) {
      const l = this.g.map((c, k) => ({ c, k })).filter(({ c, k }) => c && c.s === "plan" && !c.o && this.accessible(k));
      if (l.length) { const q = l[floor(random() * l.length)]; (q.c!.o = { k: this.mode === "nuage" ? "joint" : "verre" }), this.dis("tournee", -1, q.k % L, floor(q.k / L)); }
      this.tournee = this.t + 15 + 7 * random();
    }
    if (this.t > this.evt) {
      this.evt = this.t + 24 + 12 * random();
      if (random() < 0.5 && !this.rat) this.lacheRat();
      else (this.noir = this.t), this.dis("bloque", -1);
    }
    this.ratBouge(dt);
  }
  private accessible = (k: number) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => this.at((k % L) + a, floor(k / L) + b) === null);
  commande(p?: Plat) {
    const l = this.carte.filter((q) => !this.vus.slice(-2).includes(q.id)), plat = p ?? (this.n < 1 ? this.carte[0] : l[floor(random() * l.length)]), total = 34 + 9 * plat.l.length;
    this.vus.push(plat.id), this.commandes.push({ plat, reste: total, total, n: ++this.n }), this.dis("commande", -1);
    this.prochaine = this.t + 13 + 5 * random();
  }
  private libre(x: number, y: number) {
    for (const [a, b] of [[-0.3, -0.22], [0.3, -0.22], [-0.3, 0.3], [0.3, 0.3]]) if (this.at(floor(x + a), floor(y + b)) !== null) return false;
    return true;
  }
  private bouge(c: { x: number; y: number; vx?: number; vy?: number }, dx: number, dy: number) {
    if (this.libre(c.x + dx, c.y)) c.x += dx;
    else if (c.vx) c.vx *= -0.2;
    if (this.libre(c.x, c.y + dy)) c.y += dy;
    else if (c.vy) c.vy *= -0.2;
  }
  /** Take it, or put it down. */
  prend(i: number) {
    const c = this.chefs[i], k = this.vise(i), q = k < 0 ? null : this.g[k]!, x = k % L, y = floor(k / L), rate = () => this.dis("refuse", i, x, y);
    if (!q) return;
    if (q.flamme) return rate();
    if (!c.tient) {
      if (q.o && !(q.s === "feu" && q.o.k !== "ingr")) {
        const o = q.o;
        (q.o = null), (q.p = 0);
        if (o.k === "verre" || o.k === "joint") return this.boit(i, x, y);
        return (c.tient = o), this.dis("prend", i, x, y);
      }
      if (q.s === "caisse") return (c.tient = { k: "ingr", i: q.i!, e: "cru" }), this.dis("prend", i, x, y);
      if (q.s === "assiettes") return (c.tient = { k: "assiette", l: [] }), this.dis("prend", i, x, y);
      return rate();
    }
    const o = c.tient;
    if (q.s === "poubelle") return (c.tient = null), this.dis("jette", i, x, y);
    if (q.s === "passe") return o.k === "assiette" ? this.sert(i, o.l, x, y) : rate();
    // Something on a plate, whichever of the two is held.
    if (q.o) {
      if (q.o.k === "assiette" && o.k === "ingr" && this.garnit(q.o.l, o)) return (c.tient = null), this.dis("pose", i, x, y);
      if (o.k === "assiette" && q.o.k === "ingr" && this.garnit(o.l, q.o)) return (q.o = null), (q.p = 0), this.dis("pose", i, x, y);
      return rate();
    }
    if (o.k === "assiette" && q.s === "caisse" && q.i === "pain" && this.garnit(o.l, { i: "pain", e: "cru" })) return this.dis("pose", i, x, y);
    if (q.s === "feu") return o.k === "ingr" && (o.i === "crevette" || o.i === "steak") && o.e === "cru" ? ((q.o = o), (q.p = 0), (c.tient = null), this.dis("pose", i, x, y)) : rate();
    if (q.s === "plan" || q.s === "planche") return (q.o = o), (q.p = 0), (c.tient = null), this.dis("pose", i, x, y);
    rate();
  }
  private garnit(l: Comp[], o: { i: Ingr; e: Etat }) {
    const c = `${o.i}:${o.e}` as Comp;
    // Raw meat, whole tomatoes: not on my plates.
    if (l.length >= 4 || l.includes(c) || !PLATS.some((p) => p.l.includes(c))) return false;
    return l.push(c), true;
  }
  private sert(i: number, l: Comp[], x: number, y: number) {
    const c = this.commandes.filter((q) => q.plat.l.length === l.length && q.plat.l.every((k) => l.includes(k))).sort((a, b) => a.reste - b.reste)[0];
    if (!c) return this.dis("refuse", i, x, y);
    this.commandes.splice(this.commandes.indexOf(c), 1), (this.chefs[i].tient = null), this.servis++, this.dis("sert", i, x, y);
    if (this.commandes.length < 2) this.prochaine = min(this.prochaine, this.t + 2);
  }
  /** It costs him his legs; and everybody waits a little longer, with a smile. */
  private boit(i: number, x: number, y: number) {
    const c = this.chefs[i];
    (c.flou = max(c.flou, this.t) + 11), c.combien++, this.dis("boit", i, x, y);
    for (const q of this.commandes) q.reste = min(q.total, q.reste + 14);
  }
  /** Held down: cut, or put out a fire. */
  private fais(i: number, dt: number) {
    const k = this.vise(i), q = k < 0 ? null : this.g[k]!, c = this.chefs[i];
    if (!q) return;
    if (q.flamme) { (c.occupe = true), (q.flamme = q.flamme - dt * 0.9); if (q.flamme <= 0) (q.flamme = 0), (q.o = null), (q.p = 0), this.dis("eteint", i, k % L, floor(k / L)); return; }
    const o = q.o;
    if (q.s !== "planche" || !o || o.k !== "ingr" || o.e !== "cru" || o.i === "pain" || o.i === "crevette" || o.i === "steak") return;
    const avant = floor(q.p * 6);
    (c.occupe = true), (q.p += dt / 1.7);
    if (floor(q.p * 6) !== avant) this.dis("coupe", i, k % L, floor(k / L));
    if (q.p >= 1) (o.e = "coupe"), (q.p = 0), this.dis("coupe_fini", i, k % L, floor(k / L));
  }
  // --- The rat ---------------------------------------------------------------------------------------------
  private lacheRat() {
    const l = this.g.map((c, k) => (c && c.o && (c.s === "plan" || c.s === "planche") && c.o.k !== "verre" && c.o.k !== "joint" && this.accessible(k) ? k : -1)).filter((k) => k >= 0);
    if (!l.length) return void (this.evt = this.t + 5);
    this.rat = { x: random() < 0.5 ? 1.5 : L - 1.5, y: HT - 1.4, cible: l[floor(random() * l.length)], vole: null, fuit: false }, this.dis("rat", -1);
  }
  private ratBouge(dt: number) {
    const r = this.rat;
    if (!r) return;
    const tx = r.fuit ? (r.x < L / 2 ? -1 : L + 1) : (r.cible % L) + 0.5, ty = r.fuit ? HT - 1.4 : floor(r.cible / L) + 0.5, d = hypot(tx - r.x, ty - r.y), v = r.fuit ? 3.4 : 2.2;
    // It goes wherever it wants: it is a rat.
    (r.x += ((tx - r.x) / (d || 1)) * v * dt), (r.y += ((ty - r.y) / (d || 1)) * v * dt);
    if (!r.fuit && this.chefs.some((c) => hypot(c.x - r.x, c.y - r.y) < 0.75)) r.fuit = true;
    else if (!r.fuit && d < 0.35) { const q = this.g[r.cible]; if (q?.o) (r.vole = q.o), (q.o = null), (q.p = 0), this.dis("mange", -1, r.cible % L, floor(r.cible / L)); r.fuit = true; }
    if (r.fuit && (r.x < -0.6 || r.x > L + 0.6)) this.rat = null;
  }
}
/** What a robot, or a test, would do next for this chef: go there, then take, or do. Null: nothing. */
export function conseil(c: Cuisine, i: number): { k: number; fais: boolean } | null {
  const me = c.chefs[i], cote = c.lieu === "bistrot" ? (me.x < L / 2 ? 0 : 1) : -1, la = (k: number) => { const x = k % L, y = floor(k / L); return ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).some(([a, b]) => c.at(x + a, y + b) === null && (cote < 0 || (x + a < L / 2 ? 0 : 1) === cote)); };
  const pres = (l: number[]) => l.filter(la).sort((a, b) => hypot((a % L) + 0.5 - me.x, floor(a / L) + 0.5 - me.y) - hypot((b % L) + 0.5 - me.x, floor(b / L) + 0.5 - me.y))[0];
  const ou = (f: (q: Case) => boolean) => pres(c.g.map((q, k) => (q && f(q) ? k : -1)).filter((k) => k >= 0)), va = (k: number | undefined, fais = false) => (k === undefined ? null : { k, fais });
  const feu = ou((q) => !!q.flamme);
  if (feu !== undefined && !me.tient) return va(feu, true);
  const cmd = [...c.commandes].sort((a, b) => a.reste - b.reste)[0];
  if (!cmd) return null;
  const t = me.tient, milieu = () => ou((q) => q.s === "plan" && !q.o);
  if (t) {
    if (t.k === "assiette") {
      if (c.commandes.some((q) => q.plat.l.length === t.l.length && q.plat.l.every((k) => t.l.includes(k)))) return va(ou((q) => q.s === "passe")) ?? va(passe(c, la) ?? milieu());
      const m = cmd.plat.l.filter((k) => !t.l.includes(k)), p = ou((q) => !!q.o && q.o.k === "ingr" && m.includes(`${q.o.i}:${q.o.e}` as Comp));
      return va(p) ?? (m.includes("pain:cru") ? va(ou((q) => q.s === "caisse" && q.i === "pain")) : null) ?? (cote === 1 ? null : va(passe(c, la) ?? milieu()));
    }
    if (t.k !== "ingr") return null;
    if (t.e === "brule") return va(ou((q) => q.s === "poubelle") ?? milieu());
    const veut = cmd.plat.l.find((k) => k.split(":")[0] === t.i)?.split(":")[1];
    if (t.e === "cru" && veut === "coupe") return va(ou((q) => q.s === "planche" && !q.o) ?? milieu());
    if (t.e === "cru" && veut === "cuit") return va(ou((q) => q.s === "feu" && !q.o && !q.flamme) ?? milieu());
    if (cote === 0) return va(passe(c, la) ?? ou((q) => q.s === "poubelle"));
    return va(ou((q) => !!q.o && q.o.k === "assiette" && !q.o.l.includes(`${t.i}:${t.e}` as Comp) && cmd.plat.l.includes(`${t.i}:${t.e}` as Comp))) ?? va(passe(c, la) ?? milieu());
  }
  const coupe = ou((q) => q.s === "planche" && !!q.o && q.o.k === "ingr" && q.o.e === "cru" && ["tomate", "salade", "fromage"].includes(q.o.i));
  if (coupe !== undefined) return va(coupe, true);
  const cuit = ou((q) => q.s === "feu" && !!q.o && q.o.k === "ingr" && q.o.e === "cuit");
  if (cuit !== undefined) return va(cuit);
  const fini = cote === 0 ? ou((q) => q.s === "planche" && !!q.o && q.o.k === "ingr" && q.o.e === "coupe") : undefined;
  if (fini !== undefined && passe(c, la) !== undefined) return va(fini);
  const la_ = new Set<string>();
  c.g.forEach((q) => { if (q?.o) q.o.k === "assiette" ? q.o.l.forEach((x) => la_.add(x.split(":")[0])) : q.o.k === "ingr" && la_.add(q.o.i); }), c.chefs.forEach((x) => { if (x.tient?.k === "ingr") la_.add(x.tient.i); else if (x.tient?.k === "assiette") x.tient.l.forEach((y) => la_.add(y.split(":")[0])); });
  // Two rooms: on the left one prepares, on the right one serves.
  if (cote === 0) {
    for (const q of c.commandes) for (const k of q.plat.l) { const n = k.split(":")[0], p = la_.has(n) ? undefined : ou((z) => z.s === "caisse" && z.i === n); if (p !== undefined) return va(p); }
    return passe(c, la) === undefined ? va(ou((q) => !!q.o && q.o.k === "ingr")) : null;
  }
  for (const k of cmd.plat.l) { const n = k.split(":")[0]; if (!la_.has(n) && !(n === "pain")) { const p = ou((q) => q.s === "caisse" && q.i === n); if (p !== undefined) return va(p); } }
  // Raw things waiting where the other one left them.
  const cru = ou((q) => (q.s === "plan" || q.s === "planche") && !!q.o && q.o.k === "ingr" && q.o.e === "cru" && q.o.i !== "pain" && cmd.plat.l.some((k) => k.startsWith((q.o as { i: string }).i)));
  if (cru !== undefined) return va(cru);
  const plat = ou((q) => !!q.o && q.o.k === "assiette");
  const autre = c.chefs[1 - i].tient?.k === "assiette", pret = cmd.plat.l.every((k) => k === "pain:cru" || c.g.some((q) => q?.o && (q.o.k === "ingr" ? `${q.o.i}:${q.o.e}` === k : q.o.k === "assiette" && q.o.l.includes(k))));
  if (pret && !autre) return va(plat) ?? va(ou((q) => q.s === "assiettes"));
  return null;
}
/** A place both sides can reach. */
function passe(c: Cuisine, la: (k: number) => boolean) {
  if (c.lieu !== "bistrot") return undefined;
  const l = [1, 2, 3, 4].map((y) => y * L + 6).filter((k) => !c.g[k]!.o && la(k));
  return l[0];
}
