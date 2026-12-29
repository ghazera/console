// Those who live in the cellar: they sit, they get up, they climb out, they come back, they sleep badly.
import { SOL, FOND, SIEGE, TROU } from "./abri-cave";
import { assis, chute, CHUTE, Corps, corps, course, echelle, entre, lancer, main, repos, type Os } from "./abri-corps";
import type { Id } from "./abri";
import { casque, KEVIN, MAMIE, marcel, chat, truc } from "./abri-objets";
import { pantin, type Pose } from "./pantins";
import { abs, clamp, lerp, min, PI, sin, smooth, type G } from "./pinceau";
import type { Tete } from "./textes";

const BAS = FOND - 12, K = 0.98, HAUTEUR: Record<Id, number> = { a: 1, b: 1, mamie: 0.78, kevin: 0.7, marcel: 1.16, chat: 0.74 };
/** Half asleep on the mattress, or against a wall. */
const dodo = (t: number, n: number): Os => { const b = sin(t * 1.1 + n); return { ...assis(0, n), hy: -42 + b, hx: -6, r: -0.3 + 0.015 * b, th: 0.42 + 0.03 * b, mx: 8, my: -4 + b, nx: 26, ny: -6 + b, bq: 0.1, e: 0.012 * b }; };
const manger = (t: number, boit: boolean): Os => ({ ...assis(t, 0), nx: 30, ny: boit ? -86 : -74 + 6 * abs(sin(t * 7)), mx: 22, my: boit ? -40 : -58, r: boit ? -0.2 : -0.02, th: boit ? -0.32 : 0.04 + 0.07 * sin(t * 14) });
const pousser = (t: number, u: number): Os => ({ ...repos(t), hy: -64 + 2 * sin(t * 31), hx: 6, r: 0.42 - 0.2 * u, ax: -44, ay: -8, aq: 0.5, bx: -8, by: -8, mx: 44, my: -58, nx: 50, ny: -72, th: -0.2 + 0.03 * sin(t * 27), e: 0.02 * sin(t * 31) });
export interface Humeur { t: number; dt: number; tete?: Tete; mal?: boolean; bas?: boolean; blues: number; dort: boolean; mange?: "eau" | "vivres" | null; parle?: boolean; regarde: boolean; leve?: boolean; sursaut: number; pousse?: number; vers?: number }
/** One of them: where they are, and what they were told to do. */
export class Bipede {
  id: Id; i: number; x: number; y = BAS; vx = 0; vers: 1 | -1; ou: "assis" | "va" | "echelle" | "debout" | "tombe" | "parti" = "assis";
  corps = new Corps(); de = 0; barreau = 0; tape = -9; tapeVers: 1 | -1 = 1;
  but: number | null = null; puis: "assis" | "debout" | "monte" = "assis"; hautBut = SOL - 60;
  constructor(id: Id) { (this.id = id), (this.i = id === "a" ? 0 : 1), (this.x = SIEGE[id]), (this.vers = id === "b" || id === "mamie" || id === "kevin" || id === "marcel" ? -1 : 1); }
  /** Up, and somewhere else. */
  va(x: number, puis: "assis" | "debout" | "monte" = "debout") { if (this.ou === "echelle" || this.ou === "tombe") return; (this.but = x), (this.puis = puis), (this.ou = "va"); }
  sort(y = SOL - 60) { (this.hautBut = y), abs(this.x - TROU) < 4 ? ((this.ou = "echelle"), (this.de = -1)) : this.va(TROU, "monte"); }
  /** From above: rung by rung, or all at once. */
  rentre(tombe = false, t = 0) { (this.x = TROU + (tombe ? 60 + 90 * this.i : 0)), (this.y = SOL - 60), (this.ou = tombe ? "tombe" : "echelle"), (this.de = tombe ? t : 1), (this.vx = 0); }
  retourne() { this.ou === "echelle" ? (this.de = 1) : this.va(SIEGE[this.id], "assis"); }
  assieds() { (this.x = SIEGE[this.id]), (this.y = BAS), (this.ou = "assis"), (this.but = null); }
  get la() { return this.ou !== "parti"; }
  get arrive() { return this.ou !== "va" && this.ou !== "echelle" && this.ou !== "tombe"; }
  pas(dt: number, t: number) {
    if (this.ou === "va" && this.but !== null) {
      const d = this.but - this.x, v = clamp(d * 6, -430, 430); (this.vx += clamp(v - this.vx, -2600 * dt, 2600 * dt)), (this.x += this.vx * dt), abs(d) > 4 && (this.vers = d > 0 ? 1 : -1);
      if (abs(d) < 5) { (this.x = this.but), (this.vx = 0), (this.but = null); if (this.puis === "monte") (this.ou = "echelle"), (this.de = -1); else (this.ou = this.puis), this.puis === "assis" && (this.vers = this.id === "a" || this.id === "chat" ? 1 : -1); }
    } else if (this.ou === "echelle") { const v = this.de < 0 && this.y <= this.hautBut ? 0 : 400 * dt; (this.barreau += v / 43), (this.y += this.de * v); if (this.de < 0 && this.y <= this.hautBut) this.hautBut < SOL ? (this.ou = "parti") : (this.y = this.hautBut); if (this.de > 0 && this.y >= BAS) (this.y = BAS), (this.ou = "assis"), this.va(SIEGE[this.id], "assis"); }
    else if (this.ou === "tombe") { const e = t - this.de; if (e < 0) return; const v = SOL - 60 + 1500 * e * e; if (v < BAS) this.y = v; else { this.y = BAS; const u = e - Math.sqrt((BAS - SOL + 60) / 1500); if (u > CHUTE - 0.34) (this.ou = "assis"), this.va(SIEGE[this.id], "assis"); } }
    else this.vx = 0;
    this.corps.avance(dt, this.vx / K, this.vers, 0, clamp(abs(this.vx) / 360, 0.14, 1));
  }
  /** `h`: how they feel about it. */
  dessine(g: G, h: Humeur) {
    const { t, dt } = h, id = this.id, c = this.corps, w = clamp(abs(this.vx) / 360, 0.14, 1), marche = abs(this.vx) > 20, saut = h.sursaut > 0 ? 26 * sin(PI * h.sursaut) : 0;
    if (this.ou === "parti") return; if (this.ou === "tombe" && t < this.de) return;
    if (id === "a" || id === "b") {
      let etat: string = this.ou, o: Os, z = 0, y = this.y, x = this.x;
      if (this.ou === "tombe") { const e = t - this.de - Math.sqrt((BAS - SOL + 60) / 1500); (etat = "tombe"), ([o, z] = chute(e < 0 ? 0.3 + 0.03 * sin(t * 30) : 0.34 + e, t)); if (e < 0) z = 0; }
      else if (this.ou === "echelle") (o = echelle(this.barreau)), h.pousse !== undefined && this.y <= this.hautBut && ((etat = "tient"), (o = { ...o, hy: -70 + 2 * sin(t * 33), mx: -15, my: -108 + 9 * h.pousse, nx: 16, ny: -110 + 9 * h.pousse, th: 0.05 * sin(t * 29) })); else if (marche) (etat = "va"), (o = course(c.ph, w));
      else if (h.pousse !== undefined) (etat = "pousse"), (o = pousser(t + this.i, h.pousse));
      else if (this.ou === "assis") (y -= 24), (etat = h.dort ? "dort" : h.mange ? "mange" : "assis"), (o = h.dort ? dodo(t, this.i * 2) : h.mange ? manger(t, h.mange === "eau") : assis(t, this.i));
      else (etat = "debout"), (o = repos(t, this.i));
      if (h.leve && this.ou === "assis") { const [nx, ny] = main(2.75 + 0.06 * sin(t * 5), 0.12, 1); (o = { ...o, nx, ny }), (etat = "leve"); }
      (z += saut), (o = c.pose(etat, o, dt)); if (t - this.tape < 0.32) (o = lancer(entre(o, repos(t), 0.6), (t - this.tape) / 0.32)); if (saut) o = { ...o, th: o.th - 0.2, ny: o.ny - 30 * h.sursaut, my: o.my - 30 * h.sursaut };
      corps(g, h.tete!, this.i, x, y, K, t, o, { joie: h.mange ? 1 : h.mal ? -0.6 : saut ? -1 : h.bas ? -0.7 : 0.35 - 0.24 * h.blues, mal: h.mal, face: t - this.tape < 0.32 ? this.tapeVers : c.face, z: z * K, dort: h.dort, ombre: this.ou !== "echelle", yeux: h.regarde ? -0.6 : 0.3, sueur: h.pousse !== undefined ? 1 : 0, charge: h.mange && this.ou === "assis" ? (q) => { q.save(), q.translate(46, h.mange === "eau" ? -88 : -66), q.rotate(h.mange === "eau" ? -2.2 : -0.35), truc(q, h.mange === "eau" ? "eau" : "conserve", 0, 22, 0.72), q.restore(); } : undefined });
      return;
    }
    const k = HAUTEUR[id], v = marche ? this.vers : (h.vers ?? this.vers), y = this.y - saut, mv = marche ? clamp(abs(this.vx) / 120, 1.2, 3.4) : 0, souffle = h.dort ? 1 + 0.02 * sin(t * 1.4 + this.x) : 1;
    g.save(), g.translate(this.x, y), g.scale(1, souffle);
    if (id === "marcel") h.dort && this.ou === "assis" ? (g.rotate(0.06 * sin(t * 0.9)), marcel(g, 0, 0, k, t * 0.4, { vers: v, content: 0, verre: false, sale: h.mal ? 1 : 0 })) : marcel(g, 0, 0, k, t, { vers: v, sale: h.mal ? 1 : 0, content: 1 - h.blues / 5, marche: mv });
    else if (id === "chat") this.ou === "assis" && h.dort ? (g.scale(1.12, 0.72), chat(g, 0, 0, k * 1.8, t * 0.3, v)) : chat(g, 0, 0, k * 1.8, t, v, mv);
    else {
      const m = id === "mamie", grimpe = this.ou === "echelle", o: Pose = { vers: v, marche: grimpe ? 3 : mv, humeur: saut ? -1 : h.mal || h.bas ? -0.8 : h.mange ? 1 : 0.4 - 0.25 * h.blues, bras: saut ? "peur" : grimpe ? "leve" : h.mange ? "tient" : "repos", parle: h.parle ? 1 : 0, dort: h.dort, regard: h.regarde ? [0.8, -0.5] : undefined, main: h.mange ? (q) => { q.rotate(h.mange === "eau" ? 2.2 : 0), truc(q, h.mange === "eau" ? "eau" : "conserve", 0, 14, 0.8); } : undefined };
      // Kévin keeps time, down here too.
      if (!m && !marche && !h.dort && !h.mange) g.rotate(0.03 * sin(t * PI)), g.scale(1, 1 - 0.02 * abs(sin(t * PI * 2)));
      pantin(g, m ? MAMIE : KEVIN, 0, 0, k, t + this.x, o); if (!m) casque(g, 292 * k + 2, k);
    }
    g.restore();
    if (h.dort) zz(g, this.x + 30, y - (id === "chat" ? 60 : id === "marcel" ? 210 : 190), t + this.x);
  }
}
export const zz = (g: G, x: number, y: number, t: number) => { for (let n = 0; n < 3; n++) { const u = (t * 0.3 + n / 3) % 1; g.save(), (g.globalAlpha *= sin(PI * u)), g.translate(x + 26 * u + 7 * sin(u * 8), y - 74 * u), g.scale(0.5 + 0.7 * u, 0.5 + 0.7 * u); for (const [c, w] of [["#1a0d24", 9], ["#fffdf6", 4.5]] as const) (g.strokeStyle = c), (g.lineWidth = w), (g.lineJoin = g.lineCap = "round"), g.beginPath(), g.moveTo(-9, -10), g.lineTo(9, -10), g.lineTo(-9, 10), g.lineTo(9, 10), g.stroke(); g.restore(); } };
/** On a pink cloud, with a ring: they were not so bad. */
export function fantome(g: G, id: Id, tete: Tete | undefined, u: number, t: number) {
  if (u <= 0 || u >= 1) return; const x = SIEGE[id] + 26 * sin(u * 9), y = lerp(BAS - 10, SOL - 120, smooth(u) * 0.8 + u * 0.2); g.save(), (g.globalAlpha *= 0.62 * min(1, u * 6, (1 - u) * 4)), g.translate(x, y);
  for (const s of [-1, 1]) (g.fillStyle = "#fffdf6"), g.beginPath(), g.moveTo(s * 12, -90), g.quadraticCurveTo(s * 70, -150 - 18 * sin(t * 7), s * 84, -96 - 26 * sin(t * 7)), g.quadraticCurveTo(s * 48, -78, s * 12, -66), g.fill();
  if (id === "a" || id === "b") corps(g, tete!, id === "a" ? 0 : 1, 0, 0, 0.9, t, { ...repos(t), ax: -6, ay: -2, aq: 0.9, bx: 12, by: -6, bq: 0.8, leve: -6 }, { ombre: false, joie: 0.6 }); else if (id === "marcel") marcel(g, 0, 0, 1, t); else if (id === "chat") chat(g, 0, 0, 1.3, t); else pantin(g, id === "mamie" ? MAMIE : KEVIN, 0, 0, 0.72, t, { humeur: 0.8 });
  (g.strokeStyle = "#ffe36b"), (g.lineWidth = 7), g.beginPath(), g.ellipse(0, -(id === "chat" ? 86 : 232) - 4 * sin(t * 3), 32, 9, 0, 0, PI * 2), g.stroke(), g.restore();
}
