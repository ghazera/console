// The house, cut open: nine rooms, people who walk through doors, and a storm outside. All of it in ink.
import type { Piece } from "./affaire";
import { image } from "./maison-dessin";
import { cou_, ENCRE, eclab, fil, gicle, mare, OS, plein, SANG, SANG2, tete, tranche, tube, type Pantin } from "./pantins";
import { abs, box, clamp, cos, disc, floor, hypot, lerp, min, PI, sin, smooth, TAU, type G } from "./pinceau";
import { toileDe } from "./traits";

/** Three by three, on the left; the table is on the right. */
export const LW = 372, LH = 242, X0 = 8, Y0 = 8, PAS = 379, ETAGE = 249;
export const coin = (p: number): [number, number] => [X0 + (p % 3) * PAS, Y0 + floor(p / 3) * ETAGE];
/** Where the painted door stands, from the left. */
const PORTE: Record<Piece, number> = { cuisine: -17, bains: 17, buanderie: 17, froide: -17, biblio: 16, salon: -18, chambre: -18, manger: 18, cave: 17, serre: -18, garage: 18, chapelle: -18 };
export const porte = (q: Piece) => 0.5 + (PORTE[q] * 0.71) / 52;
const h1 = (n: number) => { const x = sin(n * 71.3 + 5.1) * 43758.5; return x - floor(x); };

/** Nine rooms in one picture, painted once. */
export function maison(l: readonly Piece[]): HTMLCanvasElement {
  return toileDe(1600, 900, (g) => {
    (g.fillStyle = "#170b26"), g.fillRect(0, 0, 1600, 900); (g.fillStyle = "#2c1944"), g.fillRect(2, 2, 1140, 752);
    l.forEach((q, p) => { const [x, y] = coin(p), i = image(`crime-piece-${q}`); i && g.drawImage(i, x, y, LW, LH), (g.strokeStyle = ENCRE), (g.lineWidth = 7), box(g, x, y, LW, LH, 6), g.stroke(); });
    // The ground, and what is buried in it.
    (g.fillStyle = "#3a2338"), g.fillRect(0, 756, 1600, 200), fil(g, ENCRE, 7, 0, 756, 1600, 756);
    for (let i = 0; i < 46; i++) { (g.fillStyle = i % 3 ? "#4b2f47" : "#2a182c"), disc(g, h1(i) * 1600, 772 + h1(i * 3) * 120, 8 + 22 * h1(i * 7), 5 + 10 * h1(i * 5)), g.fill(); }
    for (const [x, y, a] of [[90, 846, 0.4], [1500, 836, -0.5], [1210, 868, 0.2]] as const) { g.save(), g.translate(x, y), g.rotate(a), box(g, -32, -6, 64, 12, 5), plein(g, OS, 3); for (const s of [-1, 1]) for (const k of [-1, 1]) disc(g, s * 33, k * 6, 8), plein(g, OS, 3); g.restore(); }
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
  x = 0; y = 0; k = 1; a = 1; vers = 1; allure = 0; /** How far, in pixels of the wall: feet are put down by it. */ fait = 0; p: number; private pl: number; private file: { x: number; z: number; p: number; a: number }[] = []; private v = 1; private z = 0; private r: number; pieces: readonly Piece[]; mort = false;
  constructor(pieces: readonly Piece[], p: number, place: number) { (this.pieces = pieces), (this.p = p), (this.pl = place), (this.r = place); }
  get arrive() { return !this.file.length; }
  pose(p: number, place = this.pl) { (this.p = p), (this.pl = this.r = place), (this.file = []), (this.z = 0), (this.a = 1); }
  va(p: number, place = this.pl, v = 1) {
    this.v = v, (this.pl = place), (this.file = []);
    if (p !== this.p) { const o = porte(this.pieces[this.p]), n = porte(this.pieces[p]); this.file.push({ x: o, z: 1, p: this.p, a: 1 }, { x: o, z: 1.12, p: this.p, a: 0 }, { x: n, z: 1.12, p, a: 0 }, { x: n, z: 1, p, a: 1 }); }
    this.file.push({ x: place, z: 0, p, a: 1 });
  }
  step(dt: number) {
    let l = dt * 0.66 * this.v; this.allure = 0;
    while (this.file.length && l > 0) {
      const q = this.file[0]; if (q.p !== this.p) { (this.p = q.p), (this.r = q.x), (this.z = q.z), (this.a = 0), this.file.shift(); continue; }
      const dx = q.x - this.r, dz = (q.z - this.z) * 0.32, da = (q.a - this.a) * 0.13, d = hypot(dx, dz, da); if (abs(dx) > 0.004) this.vers = dx > 0 ? 1 : -1;
      if (d <= l) (this.r = q.x), (this.z = q.z), (this.a = q.a), this.file.shift(), (l -= d);
      else (this.r += (dx * l) / d), (this.z += ((q.z - this.z) * l) / d), (this.a += ((q.a - this.a) * l) / d), (l = 0);
      this.allure = 1.5 * this.v;
    }
    const [X, Y] = coin(this.p), z = min(1, this.z), av = this.x; (this.x = X + this.r * LW), this.allure && (this.fait += min(30, abs(this.x - av))), (this.y = Y + LH * lerp(0.955, 0.795, z)), (this.k = lerp(1, 0.74, z));
  }
}
/** Three of them redrawn in one image, never all nine at once. */
const tour = { de: 0, n: 3 };
/** A drawn person kept as a picture, redrawn a dozen times a second like any cartoon: six of them cost next to nothing. */
export class Calque {
  private c = document.createElement("canvas"); private g = this.c.getContext("2d")!; private de = -1; L: number; H: number; K: number;
  constructor(L: number, H: number, K = 1.3) { (this.L = L), (this.H = H), (this.K = K), (this.c.width = L * K), (this.c.height = H * K); }
  /** `f` draws with the feet at the bottom, in the middle. */
  pose(g: G, x: number, y: number, k: number, t: number, f: (g: G) => void, a = 1, vers = 1) {
    const du = t - this.de, f0 = performance.now(); if (f0 - tour.de > 7) (tour.de = f0), (tour.n = 3);
    if (this.de < 0 || du > 0.19 || ((du > 0.075 || du < 0) && tour.n > 0)) tour.n--, (this.de = t), this.g.setTransform(1, 0, 0, 1, 0, 0), this.g.clearRect(0, 0, this.c.width, this.c.height), this.g.setTransform(this.K, 0, 0, this.K, (this.L / 2) * this.K, (this.H - 14) * this.K), f(this.g);
    if (a <= 0.01) return; const q = g.globalAlpha; (g.globalAlpha = q * a), g.save(), g.translate(x, y), g.scale(k * vers, k), g.drawImage(this.c, -this.L / 2, 14 - this.H, this.L, this.H), g.restore(), (g.globalAlpha = q);
  }
}
/** Blood on the glass between you and them: it lands, and it runs. */
export function lentille(g: G, s: number, u: number, k = 1) {
  if (u <= 0 || u >= 1) return; const e = min(1, u * 14), f = u > 0.75 ? (1 - u) * 4 : 1; g.save(), (g.globalAlpha *= f);
  for (let i = 0; i < 4; i++) { const x = 140 + 1320 * h1(s * 3 + i * 5), y = 60 + 520 * h1(s + i * 7), r = (40 + 92 * h1(s * 7 + i)) * k * (0.6 + 0.4 * e); eclab(g, x, y + 70 * u * u, r, s + i, 0.4 + 3.4 * u, i % 2 ? SANG : SANG2); } g.restore();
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
/** The room, full screen. */
export function plateau(g: G, q: Piece) { const i = image(`crime-piece-${q}`); i ? g.drawImage(i, -40, -64, 1680, 1098) : ((g.fillStyle = "#4a3a6a"), g.fillRect(0, 0, 1600, 900)); }
