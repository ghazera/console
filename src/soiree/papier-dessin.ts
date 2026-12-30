// What a burnt sheet looks like, lit by one lamp: computed point by point, because nothing else shows how it sags.
import { Papier, NB, NF, type Matiere } from "./papier-feu";
import { cos, ECONOME, exp, floor, hypot, max, min, PI, random, sin, TAU, write, type G } from "./pinceau";
import { rond, toileDe, trait } from "./traits";

/** Seen from above, leaning: how flat the circle is, how far down a unit goes. */
export const PLAT = 0.6, CREUX = 0.82;
const T = 448;
/** The sheet itself, before anybody comes near it. */
function texture(mat: Matiere) {
  const c = toileDe(T, T, (g) => {
    const fond = { mouchoir: "#f6f3ec", sopalin: "#fbf7ee", feuille: "#ece4d2", ticket: "#f8f6f2", nappe: "#fdf8ec" }[mat.id] ?? "#f6f3ec";
    g.fillStyle = fond, g.fillRect(0, 0, T, T);
    if (mat.id === "sopalin") {
      // Embossed: a small leaf in every square.
      for (let y = -1; y < 13; y++) for (let x = -1; x < 13; x++) {
        const a = x * 38 + (y % 2) * 19, b = y * 38;
        g.save(), g.translate(a, b), g.rotate(((x + y) % 4) * 0.8);
        for (const [o, k] of [[1.6, "rgba(120,100,70,.2)"], [0, "rgba(255,255,255,.75)"]] as const) trait(g, k, 2.4, -11, o, 0, 6 + o, 11, o), trait(g, k, 1.6, 0, 6 + o, 0, -11 + o);
        g.restore();
      }
    } else if (mat.id === "ticket") {
      g.save(), g.translate(T / 2, 40), g.rotate(-0.09);
      ["SUPER MARCHÉ DU PORT", "", "CREVETTES ROSES 500G   7,90", "CREVETTES ROSES 500G   7,90", "CREVETTES ROSES 500G   7,90", "PAPIER TOILETTE X24    9,45", "DÉODORANT PLUMES       3,20", "BOUGIE « REGRET »      4,99", "CITRON (1)             0,35", "", "TOTAL EUR            36,69", "ESPÈCES               36,00", "RESTE DÛ               0,69", "", "MERCI MARCEL. À DEMAIN."].forEach((l, i) => write(g, l, 0, i * 25, { size: i === 0 ? 24 : 18, color: "rgba(40,34,46,.72)", family: "monospace", weight: 700 }));
      g.restore();
    } else if (mat.id === "feuille") {
      for (let i = 0; i < 60; i++) trait(g, "rgba(150,125,80,.1)", 1, 0, i * 8, T, i * 8 + 6);
      g.fillStyle = "rgba(255,225,140,.5)", g.fillRect(0, 60, T, 14);
      for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) g.save(), g.translate(70 + x * 110 + (y % 2) * 40, 140 + y * 110), g.rotate(-0.4), write(g, "LARVE", 0, 0, { size: 24, color: "rgba(150,120,70,.24)" }), g.restore();
    } else if (mat.id === "nappe") {
      for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU; g.strokeStyle = "rgba(170,140,90,.4)", (g.lineWidth = 2), g.beginPath(), g.arc(T / 2 + 190 * cos(a), T / 2 + 190 * sin(a), 27, 0, TAU), g.stroke(); }
      for (const r of [0.3, 0.52, 0.75]) (g.strokeStyle = "rgba(170,140,90,.34)"), (g.lineWidth = 2.4), g.beginPath(), g.arc(T / 2, T / 2, (T / 2) * r, 0, TAU), g.stroke();
      for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; g.save(), g.translate(T / 2 + 92 * cos(a), T / 2 + 92 * sin(a)), g.rotate(a), rond(g, "rgba(200,150,160,.3)", 0, 0, 14, 6), rond(g, "rgba(120,160,120,.26)", 16, 0, 10, 4), g.restore(); }
    } else {
      // Folded in four, and carried in a pocket.
      for (const [a, b] of [["rgba(90,80,70,.2)", 0], ["rgba(255,255,255,.8)", 2]] as const) trait(g, a, 2, T / 2 + 40 + b, 0, T / 2 + 34 + b, T), trait(g, a, 2, 0, T / 2 - 60 + b, T, T / 2 - 52 + b);
      for (let k = 0; k < 4; k++) (g.strokeStyle = "rgba(120,150,190,.22)"), (g.lineWidth = 3), g.beginPath(), g.arc(T / 2, T / 2, T * (0.44 + k * 0.016), 0, TAU), g.stroke();
    }
    for (let i = 0; i < 2600; i++) (g.fillStyle = random() < 0.5 ? "rgba(90,70,50,.05)" : "rgba(255,255,255,.16)"), g.fillRect(random() * T, random() * T, 1 + random() * 5, 1);
  });
  return c.getContext("2d")!.getImageData(0, 0, T, T).data;
}
export class Rendu {
  private c: HTMLCanvasElement;
  private g: G;
  private img: ImageData;
  private tex: Uint8ClampedArray;
  private plis = new Float32Array(NB * NB);
  private der = -9;
  private p: Papier;
  readonly l: number;
  readonly h: number;
  constructor(p: Papier) {
    this.p = p;
    this.l = ECONOME.on ? 300 : 420;
    const R = this.l / 2;
    this.h = Math.ceil(R * PLAT * 2 + R * CREUX * 0.34);
    this.c = toileDe(this.l, this.h, () => 0), (this.g = this.c.getContext("2d")!), (this.img = this.g.createImageData(this.l, this.h));
    this.tex = texture(p.mat);
    // Creases: a few straight ones, softened, and a grain.
    const l = Array.from({ length: 9 }, () => [random() * TAU, (random() - 0.5) * 1.4, 0.5 + random()]);
    for (let y = 0; y < NB; y++) for (let x = 0; x < NB; x++) {
      const a = x / (NB / 2) - 1, b = y / (NB / 2) - 1;
      let s = (random() - 0.5) * 0.09;
      for (const [t, d, f] of l) { const q = a * cos(t) + b * sin(t) - d; s += f * 0.1 * max(-1, min(1, q * 42)) * exp(-Math.abs(q) * 13); }
      this.plis[y * NB + x] = s;
    }
  }
  /** The sheet, its middle at (x, y), `R` wide. */
  draw(g: G, x: number, y: number, R: number, t: number) {
    if (this.p.neuf && t - this.der > 0.03) this.calcule(), (this.der = t), (this.p.neuf = false);
    const k = R / (this.l / 2);
    g.drawImage(this.c, x - R, y - R * PLAT, this.l * k, this.h * k);
  }
  private calcule() {
    const { p, l, h, tex, plis } = this, d = this.img.data, R = l / 2, ry = R * PLAT, kz = R * CREUX, { m, e, c, z, piece, h: eau, s: colle } = p, pas = (NF - 1) / 2, RB = NB / 2 - 1.5, X = piece.tombe ? 9 : piece.x, Y = piece.y, pr = piece.r, tend = 0.5 + p.tension;
    for (let sy = 0, o = 0; sy < h; sy++) for (let sx = 0; sx < l; sx++, o += 4) {
      const u = (sx + 0.5 - R) / R;
      let v = (sy + 0.5 - ry) / ry, q = 0, gx = 0, gy = 0;
      d[o + 3] = 0;
      if (u * u + v * v > 1.5) continue;
      for (let n = 0; n < 3; n++) {
        const a = (u + 1) * pas, b = max(0, min(NF - 1.001, (v + 1) * pas)), i = floor(a), j = floor(b), fa = a - i, fb = b - j, k = j * NF + i, A = z[k], B = z[k + 1] || 0, C = z[k + NF] || 0, D = z[k + NF + 1] || 0;
        q = (A * (1 - fa) + B * fa) * (1 - fb) + (C * (1 - fa) + D * fa) * fb;
        gx = (B - A) * (1 - fb) + (D - C) * fb, (gy = (C - A) * (1 - fa) + (D - B) * fa);
        v = (sy + 0.5 - ry + q * kz) / ry;
      }
      if (u * u + v * v > 0.996) continue;
      const i = floor(v * RB + NB / 2) * NB + floor(u * RB + NB / 2), w = m[i];
      if (w <= 0.02) continue;
      const tx = (floor((v + 1) * 0.5 * (T - 1)) * T + floor((u + 1) * 0.5 * (T - 1))) * 4, dx = u - X, dy = v - Y, r = hypot(dx, dy);
      // One lamp, high on the left; folds that start from the coin, deeper as it pulls.
      let lum = 0.97 - 0.2 * (u * 0.35 + v * 0.2 + 0.5 * (u * u + v * v)) - (gx * 5.2 + gy * 3.6) + plis[i];
      if (r < 0.75) lum += 0.13 * tend * sin(Math.atan2(dy, dx) * 15 + 2 * sin(r * 9)) * exp(-(r - pr) * 5) * (r > pr ? 1 : 0);
      const sh = hypot(dx - 0.05, dy - 0.06);
      if (sh < pr * 1.35) lum *= 0.5 + 0.5 * max(0, (sh / pr - 0.9) / 0.45);
      const hu = eau[i], co = colle[i];
      const br = min(1, c[i]), noir = br > 0.62 ? (br - 0.62) / 0.38 : 0, f = e[i];
      let a = tex[tx] * lum, b = tex[tx + 1] * lum, k = tex[tx + 2] * lum;
      if (co) { const pt = co < 2 && (floor(u * 70) & 3) + (floor(v * 70) & 3) === 0 ? 0.8 : 1, bd = colle[i + 2] !== co || colle[i - 2] !== co || colle[i + 2 * NB] !== co || colle[i - 2 * NB] !== co ? 0.78 : 1; (a = (co > 1 ? 255 : 228) * lum * pt * bd), (b = (co > 1 ? 240 : 146) * lum * pt * bd), (k = (co > 1 ? 222 : 98) * lum * pt * bd); }
      if (hu > 0) (a *= 1 - 0.34 * hu), (b *= 1 - 0.24 * hu), (k *= 1 - 0.1 * hu);
      (a = a * (1 - br) + (150 * lum + 6) * br), (b = b * (1 - br) + (92 * lum + 2) * br), (k = k * (1 - br) + 44 * lum * br);
      (a *= 1 - 0.88 * noir), (b *= 1 - 0.9 * noir), (k *= 1 - 0.86 * noir);
      if (f > 0.04) { const s = min(1, f * 1.5); (a = a * (1 - s) + 255 * s), (b = b * (1 - s) + (90 + 150 * f) * s), (k = k * (1 - s) + (20 + 120 * f * f) * s); }
      (d[o] = a), (d[o + 1] = b), (d[o + 2] = k), (d[o + 3] = 255 * min(1, w * 2.4 + 0.1, (0.996 - u * u - v * v) * 48));
    }
    this.g.putImageData(this.img, 0, 0);
  }
}
/** A flamingo in profile, and a value that nobody checks. */
let face: HTMLCanvasElement | null = null;
const pile = () => (face ??= toileDe(220, 220, (g) => {
  const l = g.createRadialGradient(80, 70, 10, 110, 110, 120);
  l.addColorStop(0, "#fff3c4"), l.addColorStop(0.45, "#e2b04a"), l.addColorStop(1, "#9a6a1e");
  g.fillStyle = l, g.beginPath(), g.arc(110, 110, 108, 0, TAU), g.fill();
  (g.strokeStyle = "rgba(90,55,10,.65)"), (g.lineWidth = 4), g.beginPath(), g.arc(110, 110, 94, 0, TAU), g.stroke();
  (g.strokeStyle = "rgba(255,246,200,.7)"), (g.lineWidth = 3), g.beginPath(), g.arc(110, 111, 98, 0, TAU), g.stroke();
  for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; trait(g, "rgba(90,55,10,.5)", 2, 110 + 100 * cos(a), 110 + 100 * sin(a), 110 + 106 * cos(a), 110 + 106 * sin(a)); }
  for (const [o, k] of [[2.5, "rgba(255,248,210,.8)"], [0, "#7d5314"]] as const) {
    g.save(), g.translate(o, o), (g.strokeStyle = k), (g.fillStyle = k), (g.lineWidth = 11), (g.lineCap = "round");
    g.beginPath(), g.moveTo(140, 150), g.bezierCurveTo(70, 150, 150, 92, 108, 66), g.stroke();
    g.beginPath(), g.arc(104, 66, 16, 0, TAU), g.fill(), g.beginPath(), g.moveTo(90, 60), g.quadraticCurveTo(60, 64, 66, 92), g.quadraticCurveTo(78, 78, 96, 78), g.fill();
    g.beginPath(), g.ellipse(142, 148, 30, 18, -0.3, 0, TAU), g.fill();
    g.restore();
  }
  write(g, "2", 164, 78, { size: 62, color: "#7d5314" }), write(g, "PLUMES", 108, 188, { size: 24, color: "#7d5314" });
}));
/** `n`: how many, one on the other. In the plane of the sheet: it leans with it. */
export function monnaie(g: G, x: number, y: number, R: number, o: { x: number; y: number; z: number; ax: number; ay: number; r: number }, n = 1, tourne = 0) {
  const ep = R * 0.03;
  for (let k = 0; k < n * 3; k++) {
    const haut = k === n * 3 - 1, bord = k % 3 === 2;
    g.save();
    g.translate(x + R * o.x + (k > 2 ? 3 * sin(floor(k / 3) * 2.4) : 0), y + R * PLAT * o.y - R * CREUX * o.z - k * ep * 0.42);
    g.transform(R, -R * CREUX * o.ax, 0, R * PLAT - R * CREUX * o.ay, 0, 0);
    g.beginPath(), g.arc(0, 0, o.r, 0, TAU);
    if (haut) { g.clip(), g.rotate(tourne), g.drawImage(pile(), -o.r, -o.r, o.r * 2, o.r * 2); }
    else (g.fillStyle = bord ? "#c8953a" : k % 3 ? "#8a5d1a" : "#5d3c10"), g.fill();
    g.restore();
  }
}
/** The glass under it: what is seen through the holes, then what is seen in front. */
export function verreFond(g: G, x: number, y: number, R: number, t: number, eau: string, agite = 0) {
  const ry = R * PLAT, h = R * 0.86, l = g.createLinearGradient(0, y - ry, 0, y + ry);
  l.addColorStop(0, "#150b18"), l.addColorStop(1, "#3a2440");
  g.fillStyle = l, g.beginPath(), g.ellipse(x, y, R * 1.01, ry * 1.01, 0, 0, TAU), g.fill();
  g.save(), g.beginPath(), g.ellipse(x, y, R, ry, 0, 0, TAU), g.clip();
  const by = y + h * 0.5, vague = 5 + 26 * agite;
  g.globalAlpha = 0.9, (g.fillStyle = eau), g.beginPath(), g.ellipse(x, by, R * 0.86, ry * 0.8, 0, 0, TAU), g.fill();
  g.globalAlpha = 0.35, (g.strokeStyle = "#fff"), (g.lineWidth = 5);
  for (let k = 0; k < 3; k++) { const q = (t * 0.25 + k / 3) % 1; (g.globalAlpha = 0.28 * (1 - q)), g.beginPath(), g.ellipse(x + 30 * sin(k * 2 + t * 0.4), by + vague * sin(t * 9 + k), R * 0.7 * q, ry * 0.62 * q, 0, 0, TAU), g.stroke(); }
  g.restore(), (g.globalAlpha = 1);
  for (const [o, w, k] of [[9, 13, "#8a1a2c"], [6, 3, "#d8606e"]] as const) (g.strokeStyle = k), (g.lineWidth = w), g.beginPath(), g.ellipse(x, y + o, R * 1.015, ry * 1.02, 0, PI, 0), g.stroke();
}
export function verreDevant(g: G, x: number, y: number, R: number, eau: string, mat: Matiere) {
  const ry = R * PLAT, h = R * 0.92, k = 0.78;
  g.save();
  // Seen from outside: the wall of it, what is in it, the light that runs down.
  g.beginPath(), g.moveTo(x - R, y), g.bezierCurveTo(x - R * 0.98, y + h * 0.6, x - R * k, y + h * 0.7, x - R * k, y + h), g.ellipse(x, y + h, R * k, ry * k, 0, PI, 0, true), g.bezierCurveTo(x + R * k, y + h * 0.7, x + R * 0.98, y + h * 0.6, x + R, y), g.ellipse(x, y, R, ry, 0, 0, PI);
  const l = g.createLinearGradient(x - R, 0, x + R, 0);
  l.addColorStop(0, "rgba(255,255,255,.42)"), l.addColorStop(0.1, "rgba(180,200,220,.16)"), l.addColorStop(0.5, "rgba(120,130,170,.1)"), l.addColorStop(0.86, "rgba(210,225,245,.16)"), l.addColorStop(1, "rgba(255,255,255,.34)");
  g.fillStyle = "rgba(22,12,28,.72)", g.fill(), g.clip();
  g.globalAlpha = 0.72, (g.fillStyle = eau), g.beginPath(), g.moveTo(x - R, y + h * 0.42), g.ellipse(x, y + h * 0.42, R, ry * 0.86, 0, PI, 0, true), g.lineTo(x + R, y + h * 2), g.lineTo(x - R, y + h * 2), g.fill();
  g.globalAlpha = 0.5, (g.strokeStyle = "rgba(255,255,255,.8)"), (g.lineWidth = 3), g.beginPath(), g.ellipse(x, y + h * 0.42, R * 0.95, ry * 0.86, 0, 0, PI), g.stroke(), (g.globalAlpha = 1);
  g.fillStyle = l, g.fillRect(x - R, y - ry, R * 2, h * 3);
  g.globalAlpha = 0.5, trait(g, "#fff", 12, x - R * 0.74, y + ry * 0.86, x - R * 0.62, y + h * 1.1), (g.globalAlpha = 0.22), trait(g, "#fff", 26, x + R * 0.6, y + ry * 0.94, x + R * 0.52, y + h * 1.1), (g.globalAlpha = 1);
  g.restore();
  // What hangs over the edge, in folds, under a rubber band.
  const c = mat.id === "feuille" ? "#dcd2bc" : "#e9e3d6", n = 46;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI, b = ((i + 1) / n) * PI, bas = 40 + 15 * sin(i * 2.7) + 9 * sin(i * 7.1), s = i % 2;
    g.fillStyle = s ? c : "#c4bcae", g.beginPath(), g.moveTo(x + R * 1.0 * cos(a), y + ry * sin(a) - 1), g.lineTo(x + R * 1.0 * cos(b), y + ry * sin(b) - 1), g.lineTo(x + R * 1.045 * cos(b), y + ry * 1.03 * sin(b) + bas + 8 * s), g.lineTo(x + R * 1.045 * cos(a), y + ry * 1.03 * sin(a) + bas), g.fill();
  }
  for (const [o, w, k2] of [[17, 15, "rgba(60,10,20,.55)"], [14, 12, "#c2263c"], [11, 3.5, "#ff8d98"]] as const) (g.strokeStyle = k2), (g.lineWidth = w), g.beginPath(), g.ellipse(x, y + o, R * 1.02, ry * 1.02, 0, -0.06, PI + 0.06), g.stroke();
}
/** What burns: a match, a joint, a stick of incense. Its end is at (x, y); `h`: how far above the paper; `reste`: what is left of a match. */
export function feu(g: G, quoi: "allumette" | "joint" | "encens", x: number, y: number, h: number, t: number, o: { bas?: boolean; reste?: number; cote?: 1 | -1; c?: string } = {}) {
  const s = o.cote ?? 1, a = -0.9, L = 250, py = y - h, dx = cos(a) * s, dy = sin(a);
  g.fillStyle = `rgba(20,8,20,${0.34 - min(0.24, h / 400)})`, g.beginPath(), g.ellipse(x + h * 0.4, y + 3, 11 + h * 0.13, 6 + h * 0.07, 0, 0, TAU), g.fill();
  g.save(), (g.lineCap = "round");
  const P = (q: number) => [x + dx * q, py + dy * q] as const, seg = (c: string, w: number, q0: number, q1: number) => (([a0, b0], [a1, b1]) => trait(g, c, w, a0, b0, a1, b1))(P(q0), P(q1));
  if (quoi === "allumette") {
    const r = 1 - (o.reste ?? 1);
    seg("#6d4a22", 17, 14, L), seg("#e8c080", 12, 14, L), seg("rgba(255,255,255,.4)", 3, 20, L), seg("#2a1a1a", 13, 8, 14 + 130 * r);
  } else if (quoi === "joint") {
    const N = (c: string, k: number, q0: number, q1: number, w0: number, w1: number) => { const [a0, b0] = P(q0), [a1, b1] = P(q1), nx = -dy, ny = dx * s * s; g.fillStyle = c, g.beginPath(), g.moveTo(a0 + nx * w0 * k, b0 + ny * w0 * k), g.lineTo(a1 + nx * w1 * k, b1 + ny * w1 * k), g.lineTo(a1 - nx * w1, b1 - ny * w1), g.lineTo(a0 - nx * w0, b0 - ny * w0), g.fill(); };
    N("#b9ab90", 1, 10, 190, 17, 12), N("#fbf5e6", 0.6, 10, 190, 17, 12), N("#d49a4e", 1, 188, 262, 12, 11), N("#efbb74", 0.5, 188, 262, 12, 11), seg("#5b5358", 26, 4, 12);
    for (let q = 30; q < 180; q += 24) seg("rgba(120,100,70,.2)", 2, q, q + 12);
  } else seg("#4b2a1c", 8, 0, 250), seg("#8b5a34", 4, 6, 250), seg("#7c7478", 9, 0, 22);
  // The end of it, and what rises.
  const f = o.bas ? 1 : 0.62 + 0.1 * sin(t * 8), l = g.createRadialGradient(x, py, 0, x, py, 90 * f);
  l.addColorStop(0, `rgba(255,170,60,${0.65 * f})`), l.addColorStop(1, "rgba(255,110,30,0)");
  g.globalCompositeOperation = "lighter", (g.fillStyle = l), g.fillRect(x - 90, py - 90, 180, 180), (g.globalCompositeOperation = "source-over");
  if (quoi === "allumette") {
    const k = 1 + 0.12 * sin(t * 23) + 0.08 * sin(t * 37);
    for (const [c, w, H] of [["rgba(255,120,30,.85)", 17, 74], ["rgba(255,205,80,.95)", 11, 50], ["#fff6d8", 6, 26]] as const) g.fillStyle = c, g.beginPath(), g.moveTo(x - w, py - 6), g.quadraticCurveTo(x - w * 0.9, py - H * 0.5 * k, x + 5 * sin(t * 11), py - H * k), g.quadraticCurveTo(x + w * 1.1, py - H * 0.45 * k, x + w, py - 6), g.arc(x, py - 4, w, 0, PI), g.fill();
  } else rond(g, "#ff6a24", x, py, 8 + 3 * f, 7 + 2 * f), rond(g, "#ffd87a", x - 1, py - 1, 5 * f, 4 * f);
  for (let i = 0; i < 7; i++) {
    const v = (t * (o.bas ? 0.6 : 0.36) + i / 7) % 1;
    rond(g, `rgba(226,222,236,${(o.bas ? 0.2 : 0.12) * (1 - v) * min(1, v * 6)})`, x + sin(v * 6 + i * 1.7 + t) * 22 * v, py - 20 - v * 220, 7 + v * 34);
  }
  g.restore();
}
