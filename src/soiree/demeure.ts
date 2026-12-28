// The house, cut open: six rooms, people who walk through doors, a storm outside, and the crime acted out. All of it in ink.
import { ARMES, type Arme, type Piece } from "./affaire";
import { tete as visage } from "./tetes";
import type { Tete } from "./textes";
import { arme } from "./macabre";
import { image } from "./maison-dessin";
import { cou_, ENCRE, eclab, fil, gicle, haut, mare, OS, pantin, patte, plein, SANG, SANG2, tete, tranche, tube, type Pantin, type Pose } from "./pantins";
import { abs, box, clamp, cos, disc, exp, floor, hypot, lerp, max, min, PI, sin, smooth, TAU, type G } from "./pinceau";
import { toileDe } from "./traits";

/** Three by two, almost the whole wall. */
export const LW = 516, LH = 338, X0 = 18, Y0 = 16, PAS = 524, ETAGE = 348;
export const coin = (p: number): [number, number] => [X0 + (p % 3) * PAS, Y0 + floor(p / 3) * ETAGE];
/** Where the painted door stands, from the left. */
const PORTE: Record<Piece, number> = { cuisine: -17, bains: 17, buanderie: 17, froide: -17, biblio: 16, salon: -18, chambre: -18, manger: 18, cave: 17, serre: -18, garage: 18, chapelle: -18 };
export const porte = (q: Piece) => 0.5 + (PORTE[q] * 0.71) / 52;
const h1 = (n: number) => { const x = sin(n * 71.3 + 5.1) * 43758.5; return x - floor(x); };

/** Six rooms in one picture, painted once. */
export function maison(l: readonly Piece[]): HTMLCanvasElement {
  return toileDe(1600, 900, (g) => {
    (g.fillStyle = "#170b26"), g.fillRect(0, 0, 1600, 900); (g.fillStyle = "#2c1944"), g.fillRect(4, 2, 1592, 704);
    l.forEach((q, p) => { const [x, y] = coin(p), i = image(`crime-piece-${q}`); i && g.drawImage(i, x, y, LW, LH), (g.strokeStyle = ENCRE), (g.lineWidth = 7), box(g, x, y, LW, LH, 6), g.stroke(); });
    // The ground, and what is buried in it.
    (g.fillStyle = "#3a2338"), g.fillRect(0, 708, 1600, 200), fil(g, ENCRE, 7, 0, 708, 1600, 708);
    for (let i = 0; i < 46; i++) { (g.fillStyle = i % 3 ? "#4b2f47" : "#2a182c"), disc(g, h1(i) * 1600, 724 + h1(i * 3) * 170, 8 + 22 * h1(i * 7), 5 + 10 * h1(i * 5)), g.fill(); }
    for (const [x, y, a] of [[90, 846, 0.4], [1480, 830, -0.5], [1210, 868, 0.2], [330, 872, -0.2]] as const) { g.save(), g.translate(x, y), g.rotate(a), box(g, -32, -6, 64, 12, 5), plein(g, OS, 3); for (const s of [-1, 1]) for (const k of [-1, 1]) disc(g, s * 33, k * 6, 8), plein(g, OS, 3); g.restore(); }
    disc(g, 1390, 852, 27, 25), plein(g, OS, 3.5), (g.fillStyle = ENCRE), disc(g, 1381, 850, 6, 7), g.fill(), disc(g, 1400, 850, 6, 7), g.fill(), box(g, 1378, 872, 25, 13, 4), plein(g, OS, 3);
  });
}
/** The same, seen from the road: night sky behind the ink. */
export function facade(): HTMLCanvasElement {
  return toileDe(1600, 900, (g) => {
    const c = g.createLinearGradient(0, 0, 0, 760); c.addColorStop(0, "#1b1040"), c.addColorStop(0.55, "#4f2a72"), c.addColorStop(1, "#a0466e"), (g.fillStyle = c), g.fillRect(0, 0, 1600, 900);
    (g.fillStyle = "rgba(246,230,176,.13)"), disc(g, 1330, 150, 150), g.fill(), disc(g, 1330, 150, 80), plein(g, "#f6e6b0", 5), (g.fillStyle = "#e0cc90"); for (const [x, y, r] of [[1306, 128, 17], [1352, 172, 23], [1362, 118, 10]] as const) disc(g, x, y, r), g.fill();
    (g.fillStyle = "rgba(20,10,48,.55)"); for (const [x, y, r] of [[240, 170, 90], [360, 150, 120], [500, 180, 84], [1080, 250, 80], [1200, 232, 108], [1330, 262, 90]] as const) disc(g, x, y, r, r * 0.34), g.fill();
    const i = image("crime-dehors"); i && g.drawImage(i, 0, 0, 1600, 900);
  });
}
export function pluie(g: G, t: number, n = 60, L = 1600, H = 900) {
  (g.strokeStyle = "rgba(196,214,255,.42)"), (g.lineWidth = 2.6), (g.lineCap = "round"), g.beginPath();
  for (let i = 0; i < n; i++) { const v = 1.3 + 0.7 * h1(i), u = (h1(i * 3) + t * v) % 1, x = ((h1(i * 5) * 1.2 - 0.05) * L - u * 130) % L, y = u * (H + 80) - 60; g.moveTo(x, y), g.lineTo(x - 9, y + 46 * v); }
  g.stroke();
}
/** Walks to the door, goes out, comes in next door. */
export class Marcheur {
  x = 0; y = 0; k = 1; a = 1; vers = 1; allure = 0; p: number; private pl: number; private file: { x: number; z: number; p: number; a: number }[] = []; private v = 1; private z = 0; private r: number; pieces: readonly Piece[]; mort = false;
  constructor(pieces: readonly Piece[], p: number, place: number) { (this.pieces = pieces), (this.p = p), (this.pl = place), (this.r = place); }
  get arrive() { return !this.file.length; }
  pose(p: number, place = this.pl) { (this.p = p), (this.pl = this.r = place), (this.file = []), (this.z = 0), (this.a = 1); }
  va(p: number, place = this.pl, v = 1) {
    this.v = v, (this.pl = place), (this.file = []);
    if (p !== this.p) { const o = porte(this.pieces[this.p]), n = porte(this.pieces[p]); this.file.push({ x: o, z: 1, p: this.p, a: 1 }, { x: o, z: 1.12, p: this.p, a: 0 }, { x: n, z: 1.12, p, a: 0 }, { x: n, z: 1, p, a: 1 }); }
    this.file.push({ x: place, z: 0, p, a: 1 });
  }
  step(dt: number) {
    let l = dt * 0.62 * this.v; this.allure = 0;
    while (this.file.length && l > 0) {
      const q = this.file[0]; if (q.p !== this.p) { (this.p = q.p), (this.r = q.x), (this.z = q.z), (this.a = 0), this.file.shift(); continue; }
      const dx = q.x - this.r, dz = (q.z - this.z) * 0.32, da = (q.a - this.a) * 0.13, d = hypot(dx, dz, da); if (abs(dx) > 0.004) this.vers = dx > 0 ? 1 : -1;
      if (d <= l) (this.r = q.x), (this.z = q.z), (this.a = q.a), this.file.shift(), (l -= d);
      else (this.r += (dx * l) / d), (this.z += ((q.z - this.z) * l) / d), (this.a += ((q.a - this.a) * l) / d), (l = 0);
      this.allure = 1.5 * this.v;
    }
    const [X, Y] = coin(this.p), z = min(1, this.z); (this.x = X + this.r * LW), (this.y = Y + LH * lerp(0.955, 0.795, z)), (this.k = lerp(1, 0.74, z));
  }
}
/** A drawn person kept as a picture, redrawn a dozen times a second like any cartoon: six of them cost next to nothing. */
export class Calque {
  private c = document.createElement("canvas"); private g = this.c.getContext("2d")!; private de = -1; L: number; H: number; K: number;
  constructor(L: number, H: number, K = 1.3) { (this.L = L), (this.H = H), (this.K = K), (this.c.width = L * K), (this.c.height = H * K); }
  /** `f` draws with the feet at the bottom, in the middle. */
  pose(g: G, x: number, y: number, k: number, t: number, f: (g: G) => void, a = 1, vers = 1) {
    if (t - this.de > 0.075 || t < this.de) (this.de = t), this.g.setTransform(1, 0, 0, 1, 0, 0), this.g.clearRect(0, 0, this.c.width, this.c.height), this.g.setTransform(this.K, 0, 0, this.K, (this.L / 2) * this.K, (this.H - 14) * this.K), f(this.g);
    if (a <= 0.01) return; const q = g.globalAlpha; (g.globalAlpha = q * a), g.save(), g.translate(x, y), g.scale(k * vers, k), g.drawImage(this.c, -this.L / 2, 14 - this.H, this.L, this.H), g.restore(), (g.globalAlpha = q);
  }
}
/** One of you two, in a coat that was not cheap. Feet at x, y; as tall as they are. */
export function limier(g: G, id: Tete, x: number, y: number, k: number, t: number, { vers = 1, marche = 0, fait = "", sang = 0 }: { vers?: number; marche?: number; fait?: string; sang?: number } = {}) {
  const u = t * marche * PI, p = marche ? sin(u) : 0, saut = marche ? -abs(cos(u)) * 7 : sin(t * 2) * 1.4, C = "#d9a95a", D = "#b8823a"; g.save(), g.translate(x, y), g.scale(k * vers, k), (g.lineJoin = "round");
  (g.fillStyle = "rgba(20,8,40,.32)"), disc(g, 0, 0, 46, 9), g.fill();
  for (const s of [-1, 1]) { const f = p * s, X = s * 12 + f * 24, Y = -5 - (marche ? max(0, cos(u) * s) * 13 : 0); tube(g, "#3a2f5e", 13, s * 11, -78 + saut, s * 12 + f * 9, -40, X, Y - 4), cou_(g, () => { g.moveTo(X - 9, Y + 5), g.lineTo(X - 8, Y - 7), g.quadraticCurveTo(X + 4, Y - 9, X + 10, Y - 3), g.quadraticCurveTo(X + 23, Y - 2, X + 22, Y + 5), g.closePath(); }, "#241a2e", 3); }
  const A = -134 + saut; tube(g, D, 13, -22, A, -36, A + 34, -28 + p * 30, A + 62), patte(g, "#ffd9b0", -28 + p * 30, A + 62, PI / 2);
  cou_(g, () => { g.moveTo(-24, A - 8), g.quadraticCurveTo(-30, -90, -42, -46 + saut), g.quadraticCurveTo(0, -36 + 3 * sin(u * 2) + saut, 42, -46 + saut), g.quadraticCurveTo(30, -90, 24, A - 8), g.quadraticCurveTo(0, A - 20, -24, A - 8); }, C), cou_(g, () => g.rect(-30, -96 + saut, 60, 11), "#6a4420", 3), cou_(g, () => g.rect(-7, -98 + saut, 15, 15), "#ffcf3f", 3), fil(g, ENCRE, 2.6, 2, A + 10, 4, -52 + saut), cou_(g, () => { g.moveTo(-20, A - 8), g.lineTo(-6, A + 18), g.lineTo(2, A + 2), g.lineTo(12, A + 18), g.lineTo(22, A - 8), g.quadraticCurveTo(0, A - 22, -20, A - 8); }, D, 3);
  if (sang) eclab(g, 6, A + 40, 18 * sang, 3, 1.3), eclab(g, -16, A + 72, 10 * sang, 6, 1);
  g.save(), g.translate(2, A - 52), visage(g, id, 0, 0, 46, { t, joie: 0.4, rond: false }), g.translate(0, -34), g.rotate(-0.07), cou_(g, () => g.ellipse(0, 0, 53, 12, 0, 0, TAU), "#8a6530"), cou_(g, () => { g.moveTo(-30, 0), g.quadraticCurveTo(-32, -36, -14, -38), g.quadraticCurveTo(0, -30, 14, -38), g.quadraticCurveTo(32, -36, 30, 0), g.closePath(); }, "#a87c3c"), (g.fillStyle = "#e2394a"), box(g, -29, -11, 58, 9, 2), g.fill(), g.restore();
  if (fait === "note") tube(g, C, 13, 22, A, 40, A + 24, 44, A + 26), cou_(g, () => g.rect(36, A + 4, 36, 28), "#fff8e6", 3), fil(g, "#e2394a", 5, 64 + 4 * sin(t * 13), A - 4, 56 + 4 * sin(t * 13), A + 16), patte(g, "#ffd9b0", 48, A + 28, -0.4);
  else if (fait === "fouille") tube(g, C, 13, 22, A, 40, A + 18, 56, A + 26 + 9 * sin(t * 7)), patte(g, "#ffd9b0", 58, A + 26 + 9 * sin(t * 7), 0.2);
  else tube(g, C, 13, 22, A, 38, A + 34, 30 - p * 30, A + 62), patte(g, "#ffd9b0", 30 - p * 30, A + 62, PI / 2);
  g.restore();
}
/** Whoever did it, before you know: a hole in the picture, with teeth. */
export function ombre(g: G, x: number, y: number, k: number, t: number, o: { vers?: number; marche?: number; leve?: number } = {}) {
  const m = o.marche ?? 0, u = t * m * PI, v = o.leve ?? 0; g.save(), g.translate(x, y), g.scale(k * (o.vers ?? 1), k), (g.fillStyle = "#0d0616");
  const N = 9; g.beginPath(), g.moveTo(-62, 4); for (let i = 0; i <= N; i++) g.lineTo(-62 + (124 * i) / N, (i % 2 ? -10 : 6) + 4 * sin(t * 6 + i)); g.bezierCurveTo(66, -110, 58, -196, 34, -236 + 4 * sin(u * 2)), g.quadraticCurveTo(26, -306, 0, -310), g.quadraticCurveTo(-26, -306, -34, -236 + 4 * sin(u * 2)), g.bezierCurveTo(-58, -196, -66, -110, -62, 4), g.fill(), (g.strokeStyle = "rgba(160,120,255,.35)"), (g.lineWidth = 3), g.stroke();
  (g.strokeStyle = "#0d0616"), (g.lineCap = "round"), (g.lineWidth = 19), g.beginPath(), g.moveTo(34, -206), g.quadraticCurveTo(84, -200 - 60 * v, 76 + 10 * v, lerp(-120, -306, v)), g.stroke(); g.save(), g.translate(76 + 10 * v, lerp(-120, -306, v)), g.rotate(lerp(1.9, -0.5, v)), cou_(g, () => { g.moveTo(-7, 0), g.lineTo(-11, -92), g.lineTo(6, -122), g.lineTo(11, 0), g.closePath(); }, "#dfe6f2", 3), eclab(g, 0, -84, 9, 3, 1.4), g.restore();
  for (const s of [-1, 1]) (g.fillStyle = "#fff"), disc(g, s * 14 + 4, -258, 10, 11), g.fill(), (g.fillStyle = "#e2101c"), disc(g, s * 14 + 7, -257, 3.6), g.fill();
  g.beginPath(), g.moveTo(-18, -234), g.quadraticCurveTo(6, -212, 30, -238), g.quadraticCurveTo(6, -196, -18, -234), (g.fillStyle = "#fff"), g.fill(); for (let i = -1; i < 4; i++) fil(g, "#0d0616", 2.4, -4 + i * 8, -234, -3 + i * 8, -206); g.restore();
}
/** Blood on the glass between you and them: it lands, and it runs. */
export function lentille(g: G, s: number, u: number, k = 1) {
  if (u <= 0 || u >= 1) return; const e = min(1, u * 14), f = u > 0.75 ? (1 - u) * 4 : 1; g.save(), (g.globalAlpha *= f);
  for (let i = 0; i < 4; i++) { const x = 140 + 1320 * h1(s * 3 + i * 5), y = 60 + 520 * h1(s + i * 7), r = (40 + 92 * h1(s * 7 + i)) * k * (0.6 + 0.4 * e); eclab(g, x, y + 70 * u * u, r, s + i, 0.4 + 3.4 * u, i % 2 ? SANG : SANG2); } g.restore();
}
// --- What is left on the table -------------------------------------------------------------------
export const BOUTS: Record<string, string> = { poil: "main", lunettes: "oeil", gants: "tete", foulard: "bras", taille: "chaussure", sol: "pied", etage: "ventre", plaie: "torse" };
/** Laid out, with a chalk line round what is still missing. */
export function autopsie(g: G, p: Pantin, la: Set<string>, t: number) {
  g.save(), mare(g, 0, 50, 520, 3, 0.36), box(g, -640, -170, 1280, 330, 34), plein(g, "#c9d2e2", 6), box(g, -612, -146, 1224, 282, 26), plein(g, "#e8eef8", 4); for (const x of [-560, 560]) disc(g, x, 100, 12), plein(g, "#7f8aa6", 3); mare(g, -40, 20, 260, 7, 0.4);
  const craie = (f: () => void) => { g.save(), g.beginPath(), f(), (g.strokeStyle = "#7f5ac0"), (g.lineWidth = 5), g.setLineDash([16, 13]), (g.lineDashOffset = -t * 14), g.stroke(), (g.fillStyle = "rgba(127,90,192,.10)"), g.fill(), g.restore(); };
  const ok = (q: string) => la.has(q);
  // Head to the left, feet to the right.
  if (ok("tete")) g.save(), g.translate(-400, -4), g.rotate(-PI / 2 + 0.05), g.scale(1.55, 1.55), tranche(g, 0, p.h, 15, 7, 0, p.peau), tete(g, p, t, { mort: true, sang: 0.6 }), g.restore(); else craie(() => g.ellipse(-400, 0, 82, 62, 0, 0, TAU));
  if (ok("torse")) cou_(g, () => { g.moveTo(-262, -62), g.lineTo(-20, -52), g.lineTo(-20, 56), g.lineTo(-262, 64), g.quadraticCurveTo(-284, 0, -262, -62); }, p.habit, 5), tranche(g, -268, 0, 14, 42, 0, p.peau), eclab(g, -150, 4, 34, 3, 0.6); else craie(() => { g.moveTo(-262, -62), g.lineTo(-20, -52), g.lineTo(-20, 56), g.lineTo(-262, 64), g.closePath(); });
  if (ok("ventre")) { cou_(g, () => { g.moveTo(-12, -52), g.lineTo(92, -48), g.lineTo(92, 54), g.lineTo(-12, 56), g.closePath(); }, p.bas, 5); for (let i = 0; i < 4; i++) tube(g, i % 2 ? "#f08a98" : "#e8707f", 19, 6 + i * 20, -14, 24 + i * 14, 26 + 6 * sin(t * 2 + i), 40 + i * 9, -6 + i * 10); } else craie(() => g.rect(-12, -52, 104, 106));
  const bras = (s: number, q: string, m: string) => { const y = s * 104; if (ok(q)) tube(g, p.habit, 27, -240, y * 0.78, -160, y, -84, y), tranche(g, -246, y * 0.74, 9, 14, 0, p.habit); else craie(() => box(g, -252, y - 17, 172, 34, 16)); if (ok(m)) tube(g, p.peau, 17, -66, y, -30, y), patte(g, p.acc === "gants" ? p.gant! : p.peau, -22, y, 0, 2), tranche(g, -72, y, 5, 10, 0, p.peau); else craie(() => g.ellipse(-22, y, 40, 22, 0, 0, TAU)); };
  bras(-1, "bras", "main"), bras(1, "torse", "bras");
  for (const [s, q] of [[-1, "pied"], [1, "chaussure"]] as const) { const y = s * 34; if (ok("ventre")) tube(g, p.bas, 31, 118, y, 250, y * 1.3, 338, y * 1.4), tranche(g, 104, y, 9, 16, 0, p.bas); else craie(() => box(g, 104, y - 19, 240, 38, 18)); if (ok(q)) q === "pied" ? (tube(g, p.peau, 22, 372, y * 1.4, 408, y * 1.4), cou_(g, () => g.ellipse(424, y * 1.4 - 12, 19, 34, 0, 0, TAU), p.peau, 5), tranche(g, 366, y * 1.4, 7, 12, 0, p.peau)) : (tube(g, "#fff6e0", 22, 372, y * 1.4, 402, y * 1.4), cou_(g, () => { g.moveTo(402, y * 1.4 + 20), g.lineTo(402, y * 1.4 - 42), g.quadraticCurveTo(440, y * 1.4 - 46, 440, y * 1.4 + 20), g.closePath(); }, "#4a2f7a", 5)); else craie(() => g.ellipse(420, y * 1.4 - 8, 22, 36, 0, 0, TAU)); }
  if (ok("oeil")) disc(g, -512, 74, 21), plein(g, "#fffdf6", 5), disc(g, -510, 72, 10), plein(g, "#3f9ac0", 3), (g.fillStyle = ENCRE), disc(g, -510, 72, 4.5), g.fill(); else craie(() => g.ellipse(-512, 74, 21, 21, 0, 0, TAU));
  g.restore();
}
/** Dinner is served. `u`: the cloche goes up. */
export function servi(g: G, p: Pantin, u: number, t: number) {
  const f = image("crime-piece-manger"); f && g.drawImage(f, -400, -560, 2400, 1570), (g.fillStyle = "rgba(24,8,40,.5)"), g.fillRect(0, 0, 1600, 900);
  cou_(g, () => { g.moveTo(-20, 620), g.lineTo(1620, 620), g.lineTo(1620, 920), g.lineTo(-20, 920), g.closePath(); }, "#fff4e2", 8), (g.fillStyle = "rgba(120,60,140,.18)"), g.fillRect(0, 650, 1600, 12);
  for (const s of [-1, 1]) { g.save(), g.translate(800 + s * 560, 640), box(g, -14, -190, 28, 200, 10), plein(g, "#ffcf3f", 5), disc(g, 0, 8, 66, 16), plein(g, "#ffcf3f", 5); for (const k of [-1, 0, 1]) { tube(g, "#ffcf3f", 9, 0, -120, k * 60, -110, k * 62, -170), box(g, k * 62 - 11, -258, 22, 90, 5), plein(g, "#fff8ec", 4); const a = 5 * sin(t * 9 + k + s); cou_(g, () => { g.moveTo(k * 62 - 10, -262), g.quadraticCurveTo(k * 62 - 16, -290, k * 62 + a, -314), g.quadraticCurveTo(k * 62 + 17, -288, k * 62 + 10, -262), g.closePath(); }, "#ffb030", 4), (g.fillStyle = "#fff3b0"), disc(g, k * 62, -274, 5, 10), g.fill(); } g.restore(); }
  mare(g, 800, 742, 380 * clamp(u * 1.3), 4, 0.24), disc(g, 800, 706, 330, 62), plein(g, "#dfe6f2", 7), disc(g, 800, 700, 270, 44), plein(g, "#f4f7fc", 4); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.save(), g.translate(800 + cos(a) * 262, 702 + sin(a) * 42), g.rotate(a), cou_(g, () => g.ellipse(0, 0, 32, 14, 0, 0, TAU), i % 2 ? "#5ab84a" : "#3f9a3a", 4), g.restore(); }
  mare(g, 800, 704, 170, 9, 0.2), g.save(), g.translate(800, 560), g.scale(2.7, 2.7), tranche(g, 0, p.h * 0.98, 20, 7, 0, p.peau), tete(g, p, t, { mort: true, sang: 1, gueule: (x, y, w) => { box(g, x - w, y - 8, w * 2, 26, 9), plein(g, "#4a0a1c", 3), disc(g, x, y + 5, 15, 13), plein(g, "#e2394a", 3), (g.fillStyle = "rgba(255,255,255,.6)"), disc(g, x - 5, y, 4, 2.6, -0.5), g.fill(), fil(g, "#6a4420", 2.6, x, y - 7, x + 5, y - 15); } }), g.restore(), gicle(g, 690, 660, PI + 0.5, 60 * clamp(u * 2 - 1), t), gicle(g, 910, 660, -0.5, 60 * clamp(u * 2 - 1), t, 4);
  // The cloche.
  const q = smooth(u), c = image("crime-f-cloche"); if (q < 0.995) { g.save(), g.translate(800 + 160 * q, 700 - 780 * q), g.rotate(0.5 * q), void c, cou_(g, () => { g.moveTo(-310, 6), g.bezierCurveTo(-310, -400, 310, -400, 310, 6), g.quadraticCurveTo(0, 60, -310, 6); }, "#c9d2e6", 8), (g.fillStyle = "rgba(110,90,170,.45)"), g.beginPath(), g.moveTo(60, -294), g.bezierCurveTo(330, -250, 306, -60, 306, 4), g.quadraticCurveTo(150, 34, 60, 32), g.quadraticCurveTo(240, -120, 60, -294), g.fill(), (g.fillStyle = "rgba(255,255,255,.75)"), disc(g, -150, -170, 34, 78, 0.6), g.fill(), disc(g, 0, -318, 31), plein(g, "#ffcf3f", 7); const w = 0.5 * (1 - min(1, u * 9)); g.rotate(w * 0), g.restore(); }
}
// --- The crime, acted out -------------------------------------------------------------------------
/** Where each one is held: from the middle of the picture, and how it is turned. */
export const PRISE: Record<Arme, [number, number, number]> = { hachoir: [-0.18, 0.28, 0.5], rasoir: [0.12, 0.25, -0.5], tronconneuse: [-0.3, -0.1, 0.4], scie: [0, -0.24, 2.2], pic: [-0.17, 0.27, 0.55], crochet: [0.12, -0.25, 2.8], perceuse: [-0.2, 0.18, 0.1], cloueuse: [-0.18, 0.1, 0.1], masse: [-0.1, 0.33, 0.35], fer: [0, -0.24, 3], broyeur: [0, 0.2, 0], moulin: [-0.1, 0.25, 0] };
const tient = (o: Arme, t: number, sang = false) => (g: G) => { const [x, y, a] = PRISE[o], r = o === "broyeur" || o === "moulin" ? 150 : 190; g.save(), g.rotate(a), arme(g, o, -x * r, -y * r, r, 0, ARMES[o].bruit ? t : 0, sang), g.restore(); };
/** The room, full screen. */
export function plateau(g: G, q: Piece) { const i = image(`crime-piece-${q}`); i ? g.drawImage(i, -40, -64, 1680, 1098) : ((g.fillStyle = "#4a3a6a"), g.fillRect(0, 0, 1600, 900)); }
const organe = (g: G, i: number, r: number) => { if (i % 6 === 0) disc(g, 0, 0, r * 0.7), plein(g, "#fffdf6", 4), disc(g, r * 0.16, 0, r * 0.3), plein(g, "#3f9ac0", 3); else if (i % 6 === 1) box(g, -r, -r * 0.2, r * 2, r * 0.4, 6), plein(g, OS, 4), disc(g, -r, 0, r * 0.32), plein(g, OS, 4), disc(g, r, 0, r * 0.32), plein(g, OS, 4); else if (i % 6 === 2) cou_(g, () => { g.moveTo(0, r * 0.9), g.bezierCurveTo(-r * 1.4, 0, -r * 0.6, -r, 0, -r * 0.3), g.bezierCurveTo(r * 0.6, -r, r * 1.4, 0, 0, r * 0.9); }, "#d0121c", 4); else if (i % 6 === 3) tube(g, "#f08a98", r * 0.6, -r, 0, 0, -r, 0, r, r, 0); else if (i % 6 === 4) box(g, -r * 0.6, -r * 0.5, r * 1.2, r, 6), plein(g, "#fffbe4", 4), fil(g, ENCRE, 3, 0, -r * 0.5, 0, r * 0.5); else cou_(g, () => { for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU, q = r * (0.7 + 0.4 * h1(k + i)); k ? g.lineTo(cos(a) * q, sin(a) * q) : g.moveTo(cos(a) * q, sin(a) * q); } g.closePath(); }, "#e2394a", 4); };
export interface Crime { qui: Pantin; victime: Pantin; piece: Piece; arme: Arme; }
/** Beats, from 0 to 1: comes in, lifts it, first blow, the cloud, the pile. `stop`: frozen before the blow. */
export function meurtre(g: G, c: Crime, u: number, t: number, stop = false) {
  const S = (a: number, b: number) => smooth((u - a) / (b - a)), m = ARMES[c.arme].m, coup = u > 0.34, sec = coup && u < 0.42 ? (0.42 - u) * 260 : u > 0.46 && u < 0.78 ? 7 : 0;
  g.save(), g.translate(sec * sin(t * 71), sec * cos(t * 83)); const z = 1 + 0.09 * S(0, 0.34) - 0.05 * S(0.8, 0.9); g.translate(800, 640), g.scale(z, z), g.translate(-800, -640), plateau(g, c.piece);
  (g.fillStyle = `rgba(24,8,44,${0.34 + 0.2 * S(0.2, 0.3)})`), g.fillRect(-100, -100, 1800, 1100);
  const kV = 2.05, vx = 900, vy = 826, H = haut(c.victime), sens = 1, tx = lerp(120, 610, S(0.02, 0.27)), sangQ = u > 0.36 ? 1 : 0;
  // A shadow on the wall, much bigger than it should be.
  if (u > 0.12 && u < 0.46) g.save(), (g.globalAlpha = 0.5 * S(0.12, 0.24)), ombre(g, 330 + 180 * S(0.1, 0.3), 800, 2.2, t, { leve: S(0.2, 0.31) }), g.restore();
  if (u < 0.46) {
    const r = u < 0.27 ? "tient" : u < 0.34 ? "leve" : "abat", P: Pose = { humeur: u < 0.2 ? 0 : 1, bras: r, force: 1, marche: u > 0.02 && u < 0.27 && !stop ? 1.5 : 0, vers: 1, sang: sangQ, main: tient(c.arme, t, coup), regard: [0.9, -0.1] };
    // The first blow does what that thing does.
    const k = S(0.34, 0.45), V: Pose = { vers: sens, humeur: coup ? -1 : u > 0.28 ? -0.6 : 0.4, regard: u > 0.27 ? [-1, 0] : [0.6, 0], bras: coup ? "peur" : "repos" };
    if (!coup) pantin(g, c.victime, vx, vy, kV, t, V);
    else if (m === "tranche") pantin(g, c.victime, vx, vy, kV, t, { ...V, sans: ["tete"] }), g.save(), g.translate(vx + 330 * k, vy - (H - 40) * kV - 330 * sin(k * PI * 0.8)), g.rotate(k * 9), g.scale(kV, kV), tranche(g, 0, c.victime.h, 14, 7, 0, c.victime.peau), tete(g, c.victime, t, { humeur: -1 }), g.restore(), gicle(g, vx + 4, vy - (H - 80) * kV, -PI / 2, 260, t);
    else if (m === "perce") pantin(g, c.victime, vx, vy, kV, t, { ...V, sang: 0.8 }), disc(g, vx + 6, vy - H * 0.5 * kV, 44), plein(g, "#a01228", 7), disc(g, vx + 6, vy - H * 0.5 * kV, 28), plein(g, "#2a0510", 4), gicle(g, vx + 6, vy - H * 0.5 * kV, -0.4, 250, t), gicle(g, vx + 6, vy - H * 0.5 * kV, PI + 0.4, 200, t, 3);
    else { const e = 1 - 0.78 * min(1, k * 3) + 0.08 * sin(k * 30) * (1 - k); g.save(), g.translate(vx, vy), g.scale(1 + (1 - e) * 1.05, e), pantin(g, c.victime, 0, 0, kV, t, { ...V, sang: 0.7 }), g.restore(); for (const s of [-1, 1]) { const q = min(1, k * 1.6), X = vx + s * (60 + 230 * q), Y = vy - 170 - 320 * sin(q * PI * 0.7); tube(g, "#e2788a", 9, vx + s * 26, vy - 90, vx + s * 90, Y + 40, X, Y), disc(g, X, Y, 40), plein(g, "#fffdf6", 6), disc(g, X + s * 9, Y, 11), plein(g, ENCRE, 0); } }
    pantin(g, c.qui, tx, vy + 12, kV, t, P);
  } else if (u < 0.8) {
    // Nobody can see. Everybody can hear.
    const w = 300 + 30 * sin(t * 13), cx = 820, cy = 620; for (let i = 0; i < 16; i++) { const v = (u * 5.5 + i / 16) % 1, a = -PI * h1(i * 3 + floor(u * 5.5 + i / 16)), d = 240 + 720 * v, X = cx + cos(a) * d, Y = cy + sin(a) * d * 0.8 + 520 * v * v; g.save(), g.translate(X, Y), g.rotate(v * 11 + i), organe(g, i, 34 + 16 * h1(i)), g.restore(); }
    for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU + t * 0.9, q = 88 + 34 * sin(t * 11 + i * 2); disc(g, cx + cos(a) * w, cy + sin(a) * w * 0.68, q), plein(g, "#e9dff5", 7); } (g.fillStyle = "#e9dff5"), disc(g, cx, cy, w * 1.02, w * 0.72), g.fill();
    for (let i = 0; i < 7; i++) { const a = h1(i + floor(t * 9)) * TAU; eclab(g, cx + cos(a) * w * 0.7, cy + sin(a) * w * 0.46, 40 + 26 * h1(i), i + floor(t * 9), 0.6); } for (let i = 0; i < 3; i++) { const a = t * 7 + i * 2.1; g.save(), g.translate(cx + cos(a) * w * 0.55, cy + sin(a) * w * 0.4), g.rotate(a), patte(g, i % 2 ? c.victime.peau : c.qui.acc === "gants" ? c.qui.gant! : c.qui.peau, 0, 0, 0, 4), g.restore(); }
    g.save(), g.translate(cx + 150 * sin(t * 17), cy - 230 + 60 * cos(t * 19)), g.rotate(sin(t * 15)), arme(g, c.arme, 0, 0, 340, 0, t, true), g.restore(); for (let i = 0; i < 5; i++) { const a = i * 1.26 + floor(t * 7); g.save(), g.translate(cx + cos(a) * w * 1.25, cy + sin(a) * w * 0.9), g.rotate(a), cou_(g, () => { for (let k = 0; k < 10; k++) { const q = k % 2 ? 22 : 54, b = (k / 10) * TAU; k ? g.lineTo(cos(b) * q, sin(b) * q) : g.moveTo(cos(b) * q, sin(b) * q); } g.closePath(); }, i % 2 ? "#ffcf3f" : "#fff", 6), g.restore(); }
  } else {
    // Neatly stacked.
    const k = S(0.8, 0.86), V = c.victime; mare(g, 960, 820, 400 * k, 6, 0.2); for (let i = 0; i < 9; i++) { g.save(), g.translate(820 + (i % 5) * 66 + 20 * h1(i), 806 - floor(i / 5) * 52 - 260 * (1 - k)), g.rotate((h1(i * 3) - 0.5) * 1.6), i % 3 ? (tube(g, i % 2 ? V.habit : V.bas, 32, -46, 0, 46, 0), tranche(g, -52, 0, 10, 17, 0, V.peau), tranche(g, 52, 0, 10, 17, 0, V.peau)) : organe(g, i, 40), g.restore(); }
    g.save(), g.translate(964, 640 - 420 * (1 - k)), g.rotate(-0.12 + 0.03 * sin(t * 2)), g.scale(1.9, 1.9), tranche(g, 0, V.h, 14, 7, 0, V.peau), tete(g, V, t, { mort: true, sang: 1 }), g.restore();
    pantin(g, c.qui, 520, 838, 2.15, t, { humeur: 1, sang: 1.4, bras: "tient", main: tient(c.arme, 0, true), regard: [0, 0], vers: 1 });
  }
  g.restore(); if (u > 0.34) for (let i = 0; i < 4; i++) lentille(g, i * 3 + 1, clamp((u - 0.35 - i * 0.1) * 2.4));
  if (coup && u < 0.365) (g.fillStyle = "#fff"), g.fillRect(0, 0, 1600, 900);
}
export const suit = (de: number, a: number, dt: number, v = 6) => lerp(de, a, 1 - exp(-dt * v));
