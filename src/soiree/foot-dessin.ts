// The municipal stadium, by night: a stand that jumps, boards nobody pays for, and two heads on legs.
import { CAGE, MURX, RB, SOL, type Balle, type Joueur, type Regle } from "./ballon";
import { abs, clamp, cos, disc, floor, lerp, max, min, PI, sin, smooth, TAU, write, type G } from "./pinceau";
import { forme, INK, pave, rond, toileDe, trait } from "./traits";

const rnd = (n: number) => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x); };
const PUBS = [["BOUCHERIE NADÈGE", "#b3122f", "#fff6e2"], ["GARAGE FINI · FERMÉ", "#ffcf3f", "#1d0a22"], ["PISCINES D’OCCASION", "#1f7fb4", "#fff6e2"], ["MAMIE TRICOT ASSURANCES", "#7a3b9a", "#ffe36b"], ["ICI VOTRE PUB. S’IL VOUS PLAÎT.", "#fff6e2", "#1d0a22"], ["KEBAB DU STADE · OUI", "#1e8a5a", "#fff6e2"], ["DIDIER, RAPPELLE-NOUS", "#2b1230", "#ff8fb0"]] as const;
let ciel: HTMLCanvasElement | null = null, espace: HTMLCanvasElement | null = null, herbe: Record<string, HTMLCanvasElement> = {}, bandeau: HTMLCanvasElement | null = null, rangs: HTMLCanvasElement[] = [];
const fondCiel = () => (ciel ??= toileDe(1600, 640, (g) => {
  const c = g.createLinearGradient(0, 0, 0, 640); c.addColorStop(0, "#0c1a4a"), c.addColorStop(0.55, "#3a2f86"), c.addColorStop(1, "#b0567c"), (g.fillStyle = c), g.fillRect(0, 0, 1600, 640);
  for (let i = 0; i < 70; i++) (g.fillStyle = `rgba(255,246,220,${0.25 + 0.6 * rnd(i)})`), disc(g, rnd(i + 90) * 1600, rnd(i + 170) * 260, 1 + 2 * rnd(i + 300)), g.fill();
  // Flats, with somebody at a window who does not like football.
  for (let i = 0; i < 11; i++) { const x = i * 160 - 40, h = 120 + 120 * rnd(i + 5); pave(g, "#1b1440", x, 330 - h, 150, 420, 6); for (let r = 0; r < 5; r++) for (let q = 0; q < 4; q++) if (rnd(i * 31 + r * 7 + q) > 0.55) pave(g, i === 7 && r === 1 && q === 2 ? "#ff7a5c" : "#ffd98a", x + 18 + q * 32, 346 - h + r * 36, 18, 22, 3); }
  // The roof of the stand.
  forme(g, INK, 0, 214, 1600, 214, 1600, 250, 0, 250), forme(g, "#d8446f", 0, 218, 1600, 218, 1600, 240, 0, 240);
  for (let i = 0; i < 27; i++) pave(g, "#fff6e2", i * 60 + 6, 218, 28, 22, 2);
  forme(g, "#22103a", 0, 250, 1600, 250, 1600, 640, 0, 640);
  for (const x of [250, 800, 1350]) trait(g, INK, 16, x, 246, x, 640), trait(g, "#6a5aa8", 8, x, 246, x, 640);
}));
const fondLune = () => (espace ??= toileDe(1600, 640, (g) => {
  (g.fillStyle = "#07061c"), g.fillRect(0, 0, 1600, 640); for (let i = 0; i < 190; i++) (g.fillStyle = `rgba(255,250,235,${0.3 + 0.7 * rnd(i)})`), disc(g, rnd(i + 9) * 1600, rnd(i + 77) * 640, 1 + 2.4 * rnd(i + 40)), g.fill();
  rond(g, "#0d2a5a", 1260, 210, 132), rond(g, "#3f9fd8", 1260, 210, 124), (g.fillStyle = "#5fc07a"); for (const [x, y, a, b, r] of [[1220, 160, 52, 34, 0.4], [1300, 250, 40, 58, -0.3], [1190, 266, 26, 18, 0]]) disc(g, x, y, a, b, r), g.fill();
  (g.fillStyle = "rgba(255,255,255,.7)"), disc(g, 1250, 128, 46, 9), g.fill(), disc(g, 1290, 206, 60, 8), g.fill(), (g.fillStyle = "rgba(7,6,28,.45)"), g.beginPath(), g.arc(1260, 210, 124, -PI / 2, PI / 2), g.quadraticCurveTo(1330, 210, 1260, 86), g.fill();
  for (let i = 0; i < 8; i++) forme(g, "#2a2848", i * 230 - 100, 640, i * 230 + 60, 480 + 60 * rnd(i), i * 230 + 240, 640);
}));
/** Five rows of heads and scarves, each on its own sheet: they jump by moving the sheet. */
const tribune = () => (rangs.length ? rangs : (rangs = [0, 1, 2, 3, 4].map((r) => toileDe(1660, 110, (g) => {
  for (let i = 0; i < 34 - r; i++) {
    const n = i + r * 50, x = i * (1660 / (33 - r)) + 12 * rnd(n), y = 52 + 8 * rnd(n + 3), k = 0.82 + r * 0.075, c = ["#ff5d8f", "#5cc9ff", "#ffe36b", "#f2efe6", "#7be0b0", "#ffa04a"][floor(rnd(n + 8) * 6)], p = ["#ffd9b0", "#c98a5a", "#8a5a3a", "#ffb7a0", "#7fd3c4", "#e9a0c8"][floor(rnd(n + 13) * 6)];
    g.save(), g.translate(x, y), g.scale(k, k), rond(g, INK, 0, 48, 30, 34), rond(g, c, 0, 50, 26, 31), rond(g, INK, 0, 0, 24, 26), rond(g, p, 0, 0, 20.5, 22.5);
    rond(g, "#fff", -7, -3, 5.4), rond(g, "#fff", 7, -3, 5.4), rond(g, INK, -7 + 2 * (rnd(n) - 0.5), -2, 2.4), rond(g, INK, 7 + 2 * (rnd(n) - 0.5), -2, 2.4), rond(g, INK, 0, 10, 6, 2 + 5 * rnd(n + 21));
    const q = rnd(n + 30); q < 0.2 ? forme(g, INK, -22, -12, 22, -12, 0, -44) : q < 0.42 ? (rond(g, INK, 0, -16, 22, 12), rond(g, c, 0, -17, 19, 10)) : q < 0.5 && (trait(g, INK, 5, -14, -18, -28, -42), trait(g, INK, 5, 14, -18, 28, -42));
    pave(g, INK, -24, 20, 48, 13, 5), pave(g, rnd(n + 41) < 0.5 ? "#ff5d8f" : "#5cc9ff", -21, 22, 42, 9, 4), g.restore();
  }
}))));
const pelouse = (k: "vert" | "glace" | "lune") => (herbe[k] ??= toileDe(1600, 300, (g) => {
  const [a, b] = k === "vert" ? ["#2f9a55", "#38ab60"] : k === "glace" ? ["#a9dcef", "#c4ecf8"] : ["#8d8aa6", "#9b98b4"];
  (g.fillStyle = a), g.fillRect(0, 0, 1600, 300);
  for (let i = -1; i < 11; i += 2) forme(g, b, 800 + (i - 5) * 150, 0, 800 + (i - 4) * 150, 0, 800 + (i - 4) * 210, 300, 800 + (i - 5) * 210, 300);
  g.strokeStyle = "rgba(255,255,255,.75)", (g.lineWidth = 7), disc(g, 800, 130, 210, 62), g.stroke(), trait(g, "rgba(255,255,255,.75)", 7, 800, 0, 800, 300), trait(g, "rgba(255,255,255,.75)", 7, 0, 262, 1600, 262);
  if (k === "lune") for (let i = 0; i < 14; i++) { const x = rnd(i + 2) * 1600, y = 20 + rnd(i + 60) * 260, r = 18 + 34 * rnd(i + 8); rond(g, "#6d6a88", x, y, r, r * 0.34), rond(g, "#7d7a98", x + 3, y + 4, r * 0.86, r * 0.26); }
  if (k === "glace") for (let i = 0; i < 18; i++) trait(g, "rgba(255,255,255,.85)", 3, rnd(i) * 1600, rnd(i + 30) * 290, rnd(i) * 1600 + 70, rnd(i + 30) * 290 - 14);
  const o = g.createLinearGradient(0, 0, 0, 70); o.addColorStop(0, "rgba(10,20,40,.45)"), o.addColorStop(1, "rgba(10,20,40,0)"), (g.fillStyle = o), g.fillRect(0, 0, 1600, 70);
}));
const pubs = () => (bandeau ??= toileDe(PUBS.length * 460, 74, (g) => PUBS.forEach(([mot, fond, c], i) => { (g.fillStyle = INK), g.fillRect(i * 460, 0, 460, 74), (g.fillStyle = fond), g.fillRect(i * 460 + 4, 5, 452, 62), write(g, mot, i * 460 + 230, 38, { size: 34, w: 420, rows: 1, color: c, family: "'Archivo Variable', sans-serif", weight: 900 }); })));
export function stade(g: G, t: number, joie: number, regle: Regle) {
  const lune = regle === "lune";
  g.drawImage(lune ? fondLune() : fondCiel(), 0, 0);
  if (!lune) {
    tribune().forEach((c, r) => g.drawImage(c, -30 + 6 * sin(t * 0.7 + r), 258 + r * 54 - abs(sin(t * (joie > 0 ? 9 : 2.2) + r * 1.1)) * (joie > 0 ? 34 * joie : 5)));
    // Floodlights, and the dust in them.
    for (const [x, d] of [[90, 1], [1510, -1]] as const) { trait(g, INK, 16, x, 0, x, 260), pave(g, INK, x - 66, 34, 132, 74, 10); for (let q = 0; q < 8; q++) rond(g, "#fffbe0", x - 45 + (q % 4) * 30, 54 + floor(q / 4) * 32, 12); (g.fillStyle = "rgba(255,250,215,.075)"), g.beginPath(), g.moveTo(x - 60, 100), g.lineTo(x + 60, 100), g.lineTo(x + d * 900 + 260, 900), g.lineTo(x + d * 330 - 260, 900), g.fill(); }
  }
  const w = PUBS.length * 460, o = (t * 46) % w; g.drawImage(pubs(), -o, 538), o > w - 1600 && g.drawImage(pubs(), w - o, 538);
  g.drawImage(pelouse(lune ? "lune" : regle === "glace" ? "glace" : "vert"), 0, 606);
}
/** `devant`: the post nearest to us, over whoever is in the goal. */
export function cage(g: G, s: 0 | 1, bar: number, devant: boolean, secoue: number, t: number) {
  g.save(); if (s) g.translate(MURX, 0), g.scale(-1, 1);
  const x = CAGE, y = bar, fond = 26 + 10 * sin(t * 30) * secoue;
  if (!devant) {
    g.strokeStyle = "rgba(255,255,255,.55)", (g.lineWidth = 2.4), g.beginPath();
    for (let q = 0; q <= 7; q++) { const u = q / 7; g.moveTo(lerp(-14, x, u), y - 20 + 4 * u), g.lineTo(lerp(-30 + fond, x - 6, u), SOL + 4); }
    for (let q = 0; q <= 8; q++) { const u = q / 8, yy = lerp(y - 16, SOL, u); g.moveTo(-20, yy), g.quadraticCurveTo(x * 0.45, yy + (8 + 16 * secoue * sin(t * 26 + q)), x - 3, yy + 4 * u); }
    g.stroke(), trait(g, INK, 15, -20, y - 22, x, y - 1), trait(g, "#fffdf5", 9, -20, y - 22, x, y - 1);
  } else trait(g, INK, 18, x, y, x, SOL + 10), trait(g, "#fffdf5", 11, x, y, x, SOL + 9), rond(g, INK, x, y, 12), rond(g, "#fffdf5", x, y, 8.5);
  g.restore();
}
export function ballon(g: G, b: Balle, plage: boolean, t: number) {
  const h = clamp(1 - (SOL - b.y) / 700); rond(g, `rgba(10,20,30,${0.12 + 0.26 * h})`, b.x, SOL + 14, RB * (0.6 + 0.5 * h), 8);
  const v = Math.hypot(b.vx, b.vy);
  // Behind a good strike: fire, in three colours.
  if (b.feu > 0 && v > 500) for (let q = 5; q > 0; q--) (g.globalAlpha = clamp(b.feu * 1.6)), rond(g, ["#ffe36b", "#ffb02e", "#ff7a2e", "#ff4f3a", "#c43a4e"][q - 1], b.x - (b.vx / v) * q * 17 + 5 * sin(t * 40 + q), b.y - (b.vy / v) * q * 17 + 5 * cos(t * 33 + q), RB * (1.08 - q * 0.15)); g.globalAlpha = 1;
  g.save(), g.translate(b.x, b.y), g.rotate(b.a);
  if (b.or) { g.rotate(-b.a), (g.fillStyle = "rgba(255,227,107,.28)"); for (let q = 0; q < 6; q++) { const a = t * 1.4 + (q * TAU) / 6; g.beginPath(), g.moveTo(0, 0), g.arc(0, 0, 74, a, a + 0.36), g.fill(); } g.rotate(b.a); }
  rond(g, INK, 0, 0, RB + 4);
  if (plage) ["#ff5d8f", "#fff6e2", "#5cc9ff", "#fff6e2", "#ffcf3f", "#fff6e2"].forEach((c, q) => { (g.fillStyle = c), g.beginPath(), g.moveTo(0, 0), g.arc(0, 0, RB, (q * TAU) / 6, ((q + 1) * TAU) / 6), g.fill(); }), rond(g, "#fff6e2", 0, 0, 7);
  else { rond(g, b.or ? "#ffcf3f" : "#fffdf5", 0, 0, RB); const c = b.or ? "#c98a1a" : INK; g.fillStyle = c; const pent = (x: number, y: number, r: number, a: number) => { g.beginPath(); for (let q = 0; q < 5; q++) g.lineTo(x + r * cos(a + (q * TAU) / 5), y + r * sin(a + (q * TAU) / 5)); g.fill(); }; g.save(), disc(g, 0, 0, RB), g.clip(), pent(0, 0, 12, 0); for (let q = 0; q < 5; q++) { const a = (q * TAU) / 5; pent(cos(a) * 31, sin(a) * 31, 12, a + PI), trait(g, c, 3, cos(a) * 11, sin(a) * 11, cos(a) * 22, sin(a) * 22); } g.restore(); }
  g.restore(), rond(g, "rgba(255,255,255,.55)", b.x - 11, b.y - 13, 7, 5, -0.6);
}
/** A body the size of an apology: a shirt, shorts, two legs. The head comes after. */
export function corpsFoot(g: G, p: Joueur, i: 0 | 1, t: number, c: string) {
  const v = i ? -1 : 1, court = abs(p.vx) > 60 && p.y >= SOL, ph = t * 15, air = p.y < SOL - 4, tape = p.tir < 0.26 ? sin(clamp(p.tir / 0.26) * PI) : 0;
  const h = clamp(1 - (SOL - p.y) / 500); rond(g, `rgba(10,20,30,${0.14 + 0.24 * h})`, p.x, SOL + 14, 54 * p.k * (0.7 + 0.3 * h), 12);
  g.save(), g.translate(p.x, p.y);
  const jambe = (s: number, a: number, fort: boolean) => { const hx = s * 13, kx = hx + sin(a) * 17, ky = -24 + cos(a) * 9, fx = kx + sin(a * 1.25) * 17, fy = min(4, ky + cos(a) * 21); trait(g, INK, 19, hx, -34, kx, ky, fx, fy), trait(g, "#f2c49a", 11, hx, -34, kx, ky, fx, fy), trait(g, c, 12, kx, ky + 5, fx, fy - 2), pave(g, INK, fx - 14 + v * 7, fy - 9, 32, 18, 8), pave(g, fort ? "#ffe36b" : "#fffdf5", fx - 10 + v * 7, fy - 6, 24, 11, 5); };
  const a = air ? 0.7 : court ? 0.95 * sin(ph) : 0; jambe(-v, -a, false), jambe(v, tape ? v * 1.75 * tape : a, true);
  const arm = court || air ? 0.9 * sin(ph) : 0.2 * sin(t * 3), leve = p.touche < 0.4 ? 1 - p.touche * 2.5 : 0;
  for (const s of [-1, 1]) { const ax = s * 26, bx = ax + s * (16 + 8 * leve), by = lerp(-36, -78, max(leve, air ? 0.5 : 0)) + 9 * arm * s; trait(g, INK, 18, ax, -58, bx, by), trait(g, c, 10, ax, -58, bx, by), rond(g, INK, bx, by, 10), rond(g, "#f2c49a", bx, by, 6.6); }
  forme(g, INK, -31, -72, 31, -72, 27, -28, -27, -28), forme(g, c, -26, -68, 26, -68, 22.5, -33, -22.5, -33), forme(g, INK, -28, -42, 28, -42, 26, -18, 3, -18, 0, -27, -3, -18, -26, -18), forme(g, "#fffdf5", -23, -37, 23, -37, 21, -23, 6, -23, 0, -33, -6, -23, -21, -23);
  write(g, i ? "8" : "10", 0, -54, { size: 22, color: "#fffdf5", family: "'Archivo Variable', sans-serif", weight: 900 }), g.restore();
}
/** Bits of paper, thrown by people who had them ready. */
export function confettis(g: G, u: number, graine: number, x: number) {
  if (u < 0 || u > 3) return;
  for (let q = 0; q < 70; q++) { const a = -PI / 2 + (rnd(q + graine) - 0.5) * 1.9, v = 500 + 620 * rnd(q + 9), px = x + cos(a) * v * u * 0.9 + 26 * sin(u * 6 + q), py = 640 + sin(a) * v * u + 560 * u * u; if (py > 900) continue; g.save(), g.translate(px, py), g.rotate(q + u * (4 + 6 * rnd(q))), (g.fillStyle = ["#ff5d8f", "#5cc9ff", "#ffe36b", "#fffdf5", "#7be0b0"][q % 5]), g.globalAlpha = 1 - smooth((u - 2.2) / 0.8), g.fillRect(-9, -5, 18, 10 * abs(cos(u * 8 + q))), g.restore(); }
  g.globalAlpha = 1;
}
