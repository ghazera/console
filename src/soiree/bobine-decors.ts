// The five posts and the sixteen cameras, painted in grey wash, as backgrounds were: once, and then left alone.
import type { Garde, Plan2 } from "./bobine";
import { asticot, boniface, brouillon, cocotte, hector, nourrice, poupon, sourire, teteBoniface, type Allure2 } from "./bobine-gens";
import { B, boite, encre, forme, G1, G2, G3, G4, G5, gant, h1, N, rond, trace } from "./gomme";
import { abs, box, clamp, cos, disc, floor, lerp, max, PI, sin, TAU, write, type G } from "./pinceau";
import { frisson, vit, type Frisson } from "./bobine-vie";
import { toileDe } from "./traits";

const degrade = (g: G, x0: number, y0: number, x1: number, y1: number, ...c: string[]) => { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach((x, i) => q.addColorStop(i / (c.length - 1), x)); return q; };
export const halo = (g: G, x: number, y: number, r: number, c: string, a = 1, ry = r) => { g.save(), g.translate(x, y), g.scale(1, ry / r); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${c},${a})`), q.addColorStop(0.5, `rgba(${c},${a * 0.42})`), q.addColorStop(1, `rgba(${c},0)`), (g.fillStyle = q), g.fillRect(-r, -r, r * 2, r * 2), g.restore(); };
/** The paper under the wash: blots, bristles, a thumb. */
const papier = (g: G, w: number, h: number, n = 240, s = 0) => { for (let i = 0; i < n; i++) { const x = h1(i + s) * w, y = h1(i * 3 + s + 1) * h, r = 20 + 150 * h1(i * 7 + s); halo(g, x, y, r, i % 2 ? "12,10,11" : "243,238,225", 0.05, r * (0.3 + 0.6 * h1(i + 9))); } for (let i = 0; i < n; i++) { const x = h1(i * 5 + s) * w, y = h1(i * 11 + s) * h; (g.strokeStyle = `rgba(12,10,11,${0.05 + 0.07 * h1(i)})`), (g.lineWidth = 1 + 2 * h1(i + 2)), g.beginPath(), g.moveTo(x, y), g.lineTo(x + 60 * (h1(i + 4) - 0.5), y + 26 * (h1(i + 6) - 0.5)), g.stroke(); } };
const planches = (g: G, x: number, y: number, w: number, h: number, n: number, a = "#4a4540", b = "#3f3a36") => { for (let i = 0; i < n; i++) (g.fillStyle = i % 2 ? a : b), g.fillRect(x + (w / n) * i, y, w / n + 1, h), trace(g, 2.4, "rgba(12,10,11,.6)", x + (w / n) * i, y, x + (w / n) * i + 2, y + h); };
const affiche = (g: G, x: number, y: number, w: number, h: number, s: string, qui: ((g: G, t: number, o?: Allure2) => void) | null, k = 0.4) => { boite(g, x - 8, y - 8, w + 16, h + 16, 4, G5, 4), (g.fillStyle = "#bdb5a5"), g.fillRect(x, y, w, h); if (qui) g.save(), g.beginPath(), g.rect(x, y, w, h), g.clip(), halo(g, x + w / 2, y + h * 0.5, w * 0.7, "243,238,225", 0.8), g.translate(x + w / 2, y + h * 0.84), g.scale(k, k), qui(g, 0.3), g.restore(); write(g, s, x + w / 2, y + h * 0.92, { size: h * 0.11, w: w * 0.92, rows: 1, color: N }); };
const carreaux = (g: G, y: number, h: number, w: number, a: string, b: string, n = 14, fuite = w / 2) => { for (let r = 0; r < 7; r++) { const u0 = (r / 7) ** 1.7, u1 = ((r + 1) / 7) ** 1.7; for (let i = -n; i < n; i++) { const p = (k: number, u: number) => fuite + (k * w * (0.5 + 1.3 * u)) / n; g.beginPath(), g.moveTo(p(i, u0), y + h * u0), g.lineTo(p(i + 1, u0), y + h * u0), g.lineTo(p(i + 1, u1), y + h * u1), g.lineTo(p(i, u1), y + h * u1), g.closePath(), (g.fillStyle = (i + r) & 1 ? a : b), g.fill(); } } };

// --- The two doorways: on the side walls, so they lean in. -------------------------------------------------------------
export const BAIE = { h: [150, 212] as const, b: [862, 748] as const, x: [44, 372] as const };
const baie = (g: G, c: 0 | 1, m = 0) => { const X = (x: number) => (c ? 1600 - x : x); g.beginPath(), g.moveTo(X(BAIE.x[0] - m), BAIE.h[0] - m), g.lineTo(X(BAIE.x[1] + m), BAIE.h[1] - m), g.lineTo(X(BAIE.x[1] + m), BAIE.b[1] + m), g.lineTo(X(BAIE.x[0] - m), BAIE.b[0] + m), g.closePath(); };

const FONDS: Record<number, (g: G) => void> = {
  // The ticket booth: panels, a brass window, and the hall behind.
  0: (g) => {
    planches(g, 0, 0, 1600, 760, 32, "#4d4741", "#443f39"), (g.fillStyle = degrade(g, 0, 0, 0, 760, "rgba(12,10,11,.75)", "rgba(12,10,11,.05)", "rgba(12,10,11,.3)")), g.fillRect(0, 0, 1600, 760);
    for (let i = 0; i < 9; i++) boite(g, 404 + i * 90, 640, 74, 96, 4, "#554e47", 3);
    g.save(), g.beginPath(), g.moveTo(500, 600), g.lineTo(500, 300), g.quadraticCurveTo(500, 120, 800, 116), g.quadraticCurveTo(1100, 120, 1100, 300), g.lineTo(1100, 600), g.closePath(), encre(g, 34, G5), encre(g, 20, "#8a8276"), encre(g, 6, B), g.clip();
    (g.fillStyle = degrade(g, 0, 116, 0, 600, "#1c1919", "#5e5850", "#8f887b")), g.fillRect(490, 110, 620, 500), carreaux(g, 470, 140, 620, "#6d675f", "#a29b8f", 9, 800);
    for (const x of [540, 640, 930, 1030]) (g.fillStyle = degrade(g, x, 0, x + 46, 0, "#4a4540", "#b7afa0", "#4a4540")), g.fillRect(x, 200, 44, 290), boite(g, x - 8, 188, 60, 22, 4, G2, 4), boite(g, x - 8, 478, 60, 20, 4, G2, 4);
    affiche(g, 730, 236, 140, 200, "CE SOIR", sourire, 0.34); trace(g, 4, N, 800, 116, 800, 160); for (let i = 0; i < 9; i++) rond(g, 740 + i * 15, 168 + 16 * sin((i / 8) * PI), 6, 9, B, 2); halo(g, 800, 190, 190, "255,250,235", 0.5);
    g.restore(); boite(g, 470, 592, 660, 26, 6, "#8a8276", 5), boite(g, 738, 540, 124, 54, 26, G5, 5); for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) (g.fillStyle = "#8a8276"), disc(g, 762 + i * 19, 554 + k * 13, 4), g.fill();
    boite(g, 640, 40, 320, 62, 10, G5, 5), write(g, "CAISSE", 800, 74, { size: 50, color: G1 });
  },
  // The drawing room: a sheet as large as a man, and the pipes above.
  1: (g) => {
    (g.fillStyle = degrade(g, 0, 0, 0, 760, "#2a2725", "#5e5850", "#4a4540")), g.fillRect(0, 0, 1600, 760);
    for (let i = 0; i < 40; i++) { const x = 400 + 800 * h1(i), y = 150 + 470 * h1(i + 50), a = (h1(i + 7) - 0.5) * 0.3; g.save(), g.translate(x, y), g.rotate(a), (g.fillStyle = "rgba(0,0,0,.4)"), g.fillRect(-34, -40, 76, 92), (g.fillStyle = i % 3 ? "#b3ab9b" : "#cfc7b6"), g.fillRect(-38, -46, 76, 92); for (let k = 0; k < 3; k++) (g.strokeStyle = G4), (g.lineWidth = 2.4), g.beginPath(), g.ellipse(6 * (h1(i + k) - 0.5), -14 + 6 * k, 9 + 16 * h1(i * 2 + k), 12 + 10 * h1(i + k * 3), h1(i) * 2, 0, TAU), g.stroke(); (g.fillStyle = N), disc(g, 0, -44, 3.4), g.fill(), g.restore(); }
    // Pipes, with three mouths.
    for (let i = 0; i < 3; i++) { const x = 560 + i * 240; (g.fillStyle = degrade(g, 0, 22, 0, 92, "#8f887b", "#d3ccbd", "#3b3734")), g.fillRect(380, 22, 840, 70), trace(g, 4, N, 380, 22, 1220, 22), trace(g, 4, N, 380, 92, 1220, 92); void x; }
    for (let i = 0; i < 3; i++) { const x = 560 + i * 240; boite(g, x - 66, 14, 132, 104, 10, "#8f887b", 5), boite(g, x - 52, 28, 104, 76, 8, "#070506", 4), rond(g, x, 134, 17, 17, G1, 4), write(g, String(i + 1), x, 137, { size: 25, color: N }); }
    trace(g, 13, N, 610, 740, 660, 168), trace(g, 13, N, 990, 740, 940, 168), trace(g, 9, "#6b5f52", 610, 740, 660, 168), trace(g, 9, "#6b5f52", 990, 740, 940, 168);
    (g.fillStyle = "rgba(0,0,0,.45)"), g.fillRect(612, 182, 400, 500), boite(g, 600, 172, 400, 496, 3, "#e6dfcf", 5), boite(g, 578, 660, 444, 22, 4, "#6b5f52", 5);
  },
  // The booth of the fair: stripes, bulbs, and the carousel in the fog.
  2: (g) => {
    planches(g, 0, 0, 1600, 760, 26, "#5a534a", "#4b453e"), (g.fillStyle = degrade(g, 0, 0, 0, 760, "rgba(12,10,11,.8)", "rgba(12,10,11,.1)", "rgba(12,10,11,.4)")), g.fillRect(0, 0, 1600, 760);
    g.save(), g.beginPath(), g.rect(440, 170, 720, 440), g.clip(), (g.fillStyle = degrade(g, 0, 170, 0, 610, "#141212", "#3b3734", "#8f887b")), g.fillRect(440, 170, 720, 440), halo(g, 800, 470, 330, "243,238,225", 0.5, 200);
    // The carousel.
    forme(g, () => { g.moveTo(560, 330), g.lineTo(800, 210), g.lineTo(1040, 330), g.closePath(); }, "#a29b8f", 5); for (let i = 0; i < 6; i++) forme(g, () => { g.moveTo(800, 210), g.lineTo(560 + i * 80, 330), g.lineTo(600 + i * 80, 330), g.closePath(); }, G4, 0); for (let i = 0; i < 12; i++) rond(g, 566 + i * 42.6, 336, 7, 7, B, 3);
    rond(g, 800, 510, 262, 28, G4, 5), (g.fillStyle = degrade(g, 0, 420, 0, 610, "rgba(190,182,168,0)", "rgba(190,182,168,.75)")), g.fillRect(440, 420, 720, 190); g.restore(), g.beginPath(), g.rect(440, 170, 720, 440), encre(g, 24, G5), encre(g, 12, "#8a8276");
    for (let i = 0; i < 12; i++) forme(g, () => { const x = 410 + i * 65; g.moveTo(x, 96), g.lineTo(x + 65, 96), g.lineTo(x + 65, 178), g.quadraticCurveTo(x + 32, 214, x, 178), g.closePath(); }, i % 2 ? G5 : "#c9c1b1", 4); boite(g, 400, 78, 800, 24, 6, G4, 4), boite(g, 410, 602, 780, 34, 6, "#6b5f52", 5);
    trace(g, 4, N, 372, 60, 800, 26, 1228, 60); for (let i = 0; i < 13; i++) { const u = i / 12; rond(g, 372 + 856 * u, 60 - 17 * sin(u * PI) + 14, 10, 13, i % 5 === 3 ? G4 : B, 3.4); }
  },
  // The ward: six cradles, a tall window, the moon.
  3: (g) => {
    (g.fillStyle = degrade(g, 0, 0, 0, 760, "#1d1a1a", "#565049", "#7d766a")), g.fillRect(0, 0, 1600, 760), (g.fillStyle = "#3b3734"), g.fillRect(0, 520, 1600, 240); for (let i = 0; i < 40; i++) boite(g, i * 40, 520, 38, 34, 2, i % 2 ? "#4f4942" : "#575048", 2);
    for (const x of [470, 1000]) { boite(g, x, 110, 130, 330, 60, G5, 6), (g.fillStyle = degrade(g, 0, 110, 0, 440, "#8f887b", "#d3ccbd")), box(g, x + 10, 120, 110, 310, 52), g.fill(), trace(g, 7, G5, x + 65, 116, x + 65, 434), trace(g, 7, G5, x + 8, 230, x + 122, 230), trace(g, 7, G5, x + 8, 330, x + 122, 330); }
    rond(g, 1040, 190, 24, 24, B, 0); halo(g, 1040, 190, 90, "255,250,235", 0.6); for (const x of [470, 1000]) g.save(), (g.globalAlpha = 0.13), (g.fillStyle = B), g.beginPath(), g.moveTo(x + 10, 440), g.lineTo(x + 120, 440), g.lineTo(x + 40, 760), g.lineTo(x - 170, 760), g.closePath(), g.fill(), g.restore();
    boite(g, 690, 250, 220, 58, 8, G5, 5), write(g, "CHUT", 800, 282, { size: 44, color: G1 });
  },
  // Inside: frames after frames, and a round light at the far end.
  4: (g) => {
    (g.fillStyle = "#050404"), g.fillRect(0, 0, 1600, 900); for (let i = 0; i < 9; i++) { const u = (i / 9) ** 1.4, x = lerp(30, 640, u), y = lerp(-40, 330, u), v = 26 + 92 * u; g.save(), g.translate(800, 420), g.rotate((i - 4) * 0.035), g.translate(-800, -420), boite(g, x, y, 1600 - 2 * x, 900 - 2 * y - 60, 30 * (1 - u) + 6, `rgb(${v},${v - 3},${v - 8})`, 7 * (1 - u) + 2); const n = 14, w = (1600 - 2 * x) / n; for (let k = 0; k < n; k++) for (const s of [0, 1]) (g.fillStyle = "#050404"), box(g, x + k * w + w * 0.25, s ? 900 - y - 60 - (24 * (1 - u) + 8) : y + 8 * (1 - u) + 2, w * 0.5, 16 * (1 - u) + 5, 4), g.fill(); g.restore(); }
    halo(g, 800, 420, 330, "255,250,235", 0.95);
  },
};
/** The desk one sits behind, in front of everything. */
function bureau(g: G, no: number) {
  (g.fillStyle = degrade(g, 0, 756, 0, 900, "#6b645a", "#2a2725", "#141212")), g.beginPath(), g.moveTo(120, 900), g.lineTo(250, 782), g.lineTo(1350, 782), g.lineTo(1480, 900), g.closePath(), g.fill(), encre(g, 7); trace(g, 3, "rgba(243,238,225,.35)", 262, 790, 1338, 790);
  for (let i = 0; i < 16; i++) trace(g, 1.6, "rgba(12,10,11,.4)", 280 + i * 66, 796 + 5 * h1(i), 250 + i * 72, 880);
  // An ashtray, a roll of tickets, and two cups.
  rond(g, 330, 838, 46, 15, G4, 5), rond(g, 330, 834, 32, 9, G5, 0), trace(g, 9, N, 340, 830, 372, 812), trace(g, 5, B, 340, 830, 366, 815);
  for (const x of [1210, 1290]) boite(g, x - 23, 796, 46, 48, 8, B, 5), disc(g, x + 31, 820, 12, 13), encre(g, 5), rond(g, x, 798, 21, 6, G5, 3);
  if (no === 0) for (let i = 0; i < 4; i++) rond(g, 470, 850 - i * 6, 46, 17, i % 2 ? G1 : B, 4); else if (no === 1) for (let i = 0; i < 6; i++) trace(g, 12, N, 430 + i * 16, 866, 460 + i * 13, 806), trace(g, 7, i % 2 ? G2 : B, 430 + i * 16, 866, 460 + i * 13, 806); else if (no === 2) for (let i = 0; i < 3; i++) rond(g, 460 + i * 36, 848 - (i % 2) * 12, 20, 20, i % 2 ? G2 : B, 5); else if (no === 3) boite(g, 440, 806, 40, 60, 10, B, 5), boite(g, 449, 790, 22, 18, 5, G3, 4), boite(g, 500, 820, 34, 46, 8, G2, 5);
}
const CACHE: (HTMLCanvasElement | null)[] = [];
const fond = (no: number) => (CACHE[no] ??= toileDe(1600, 900, (g) => {
  FONDS[no](g); if (no < 4) { // The floor.
    (g.fillStyle = degrade(g, 0, 700, 0, 900, "#3b3734", "#1a1717")), g.fillRect(0, 736, 1600, 170), trace(g, 6, N, 372, 738, 1228, 738);
    for (const c of [0, 1] as const) { const X = (x: number) => (c ? 1600 - x : x); g.beginPath(), g.moveTo(X(0), 0), g.lineTo(X(400), 0), g.lineTo(X(400), 738), g.lineTo(X(0), 900), g.closePath(), (g.fillStyle = degrade(g, X(0), 0, X(400), 0, "rgba(6,5,6,.86)", "rgba(6,5,6,.35)")), g.fill(), encre(g, 5); baie(g, c, 24), (g.fillStyle = "#6b645a"), g.fill(), encre(g, 6), baie(g, c, 7), (g.fillStyle = G5), g.fill(); }
  } else for (const c of [0, 1] as const) baie(g, c, 20), (g.fillStyle = G2), g.fill(), encre(g, 8, N), baie(g, c, 5), (g.fillStyle = N), g.fill();
  papier(g, 1600, 900, 200, no * 31), bureau(g, no);
}));
export const oublieDecors = () => { CACHE.length = 0, PETITS.clear(); };

export interface EtatPoste { g: Garde; t: number; /** 0: open, 1: shut. */ vantail: [number, number]; lueur: [number, number]; vie?: Frisson | null; }
/** What one sees from the chair. */
export function poste(g: G, v: EtatPoste) {
  const { g: n, t } = v, no = n.n.decor ?? n.no, f = no === 4 ? 0.5 + 0.5 * sin(t * 0.7) : 1; g.drawImage(fond(no), 0, 0); if (no !== 4) vit(g, no, t, n);
  // --- What stands in the doorways.
  for (const c of [0, 1] as const) {
    const L = v.lueur[c], X = c ? 1600 - 212 : 212, la = c === 0 ? n.sourire.ou >= n.n.plans.length : n.cocotte.u >= 1 && n.la("cocotte"), che = n.hector.galop > 0 && n.hector.c === c, m = c === 0 ? 1 - clamp(n.sourire.la / n.patience) : 1 - clamp(n.cocotte.la / (n.patience * 0.68));
    g.save(), baie(g, c), g.clip(), (g.fillStyle = "#050404"), g.fillRect(c ? 1200 : 0, 100, 400, 800);
    if (L > 0.02) { (g.globalAlpha = L), (g.fillStyle = degrade(g, 0, 150, 0, 860, "#2a2725", "#8f887b", "#c9c1b1")), g.fillRect(c ? 1200 : 0, 100, 400, 800); for (let i = 0; i < 5; i++) { const x = c ? 1600 - (64 + i * 34) : 64 + i * 34; trace(g, 4, "rgba(12,10,11,.5)", x, 170 + i * 26, x, 850 - i * 34); } halo(g, X, 260, 260, "255,250,235", 0.9), (g.fillStyle = "rgba(12,10,11,.5)"), g.beginPath(), g.moveTo(X - 200, 870), g.lineTo(X - 70, 700), g.lineTo(X + 70, 700), g.lineTo(X + 200, 870), g.fill(), (g.globalAlpha = 1); }
    if (la) {
      g.save(), g.translate(X + (c ? 34 : -20), 800), g.scale(c ? -1.5 : 1.5, 1.5); if (L > 0.3) (g.globalAlpha = clamp(L * 1.2)), c ? cocotte(g, t, { mal: 0.35 + 0.65 * m, ouvre: 0.12 + 0.5 * m * abs(sin(t * 9)), tend: m }) : sourire(g, t, { mal: 0.25 + 0.75 * m, penche: m * 0.6, tend: m * 0.9, ouvre: m * 0.24 }); g.restore();
      // In the dark: two dots that do not blink.
      if (L <= 0.3) { const y = c ? 380 : 372, k = 0.35 + 0.65 * m; for (const s of [-1, 1]) (g.fillStyle = `rgba(243,238,225,${k})`), disc(g, X + s * 17 + 3 * sin(t * 0.7), y - 26 * m, 5.5), g.fill(); if (!c && m > 0.3) for (let i = 0; i < 9; i++) (g.fillStyle = `rgba(243,238,225,${(m - 0.3) * 0.9})`), box(g, X - 46 + i * 10.4, y + 34 - 12 * abs(i - 4) * 0.5 - 26 * m, 8.6, 13, 2), g.fill(); }
    }
    if (che) { const u = 1 - clamp(n.hector.galop / (n.patience * 1.05)), k = 0.5 + 1.1 * u; g.save(), g.translate(X + (c ? 96 : -96), 790 + 90 * u), g.scale(c ? -k : k, k), (g.globalAlpha = 0.35 + 0.65 * max(L, u)), hector(g, t, { marche: 1, mal: u, ouvre: 0.6 * u }), g.restore(); }
    // The shutter.
    const d = v.vantail[c]; if (d > 0.01) { const h = (x: number) => lerp(BAIE.h[0], BAIE.h[1], x), b = (x: number) => lerp(BAIE.b[0], BAIE.b[1], x), Q = (x: number) => { const y = lerp(BAIE.x[0], BAIE.x[1], x); return c ? 1600 - y : y; }; g.beginPath(), g.moveTo(Q(0), h(0)), g.lineTo(Q(1), h(1)), g.lineTo(Q(1), lerp(h(1), b(1), d)), g.lineTo(Q(0), lerp(h(0), b(0), d)), g.closePath(), (g.fillStyle = degrade(g, Q(0), 0, Q(1), 0, "#3b3734", "#8f887b", "#6d675f")), g.fill(), encre(g, 6); for (let i = 1; i < 13; i++) { const u = i / 13; if (u > d) break; const y = u + (1 - d); void y; trace(g, 4, "rgba(12,10,11,.75)", Q(0), lerp(h(0), b(0), u), Q(1), lerp(h(1), b(1), u)), trace(g, 2, "rgba(243,238,225,.28)", Q(0), lerp(h(0), b(0), u) + 5, Q(1), lerp(h(1), b(1), u) + 4); } }
    g.restore();
    // The bulb above.
    const bx = c ? 1600 - 212 : 212; rond(g, bx, 112, 15, 18, n.volee > 0 ? G5 : L > 0.2 ? B : G3, 5); if (n.volee > 0) trace(g, 3, G1, bx - 8, 104, bx, 114, bx + 8, 102); if (L > 0.05) halo(g, bx, 112, 120, "255,250,235", 0.8 * L);
  }
  // --- What the middle is about.
  if (no === 0) { const s = n.sourire; if (n.plansOu("hall") === s.ou) g.save(), g.beginPath(), g.rect(516, 130, 568, 460), g.clip(), g.translate(620 + 34 * sin(t * 0.2), 560), g.scale(0.62, 0.62), (g.globalAlpha = 0.92), sourire(g, t, { regard: [0.9, 0.4] }), g.restore(); }
  if (no === 1) {
    if (n.brouillon.la) { const u = n.brouillon.fini, e = 1 - (n.brouillon.gomme[0] + n.brouillon.gomme[1]) / 2; g.save(), g.translate(800, 640), g.scale(1.38 + 0.12 * u, 1.38 + 0.12 * u), (g.globalAlpha = 0.25 + 0.75 * e), brouillon(g, t, u, { mal: u > 0.8 ? 0.5 : 0, regard: [0, 0.6] }), g.restore(), g.save(), g.globalAlpha = 0.85; for (const i of [0, 1]) for (let k = 0; k < 14 * n.brouillon.gomme[i]; k++) (g.fillStyle = "#e6dfcf"), g.save(), g.translate(i ? 960 - 150 * h1(k) : 640 + 150 * h1(k), 220 + 400 * h1(k + 20)), g.rotate(-0.5), g.fillRect(-60, -15, 120, 30), g.restore(); g.restore(); }
    const a = n.asticots; if (n.la("asticots") && a.dort <= 0 && a.u > 0.55) { const x = 560 + a.tuyau * 240, k = (a.u - 0.55) / 0.45; g.save(), box(g, x - 52, 28, 104, 76, 8), g.clip(), g.translate(x - 4, 150 + 60 * (1 - k)), g.scale(0.95, 0.95), asticot(g, t, 0, { mal: k }), g.restore(); }
    for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) trace(g, 5, "#8f887b", 516 + i * 240 + k * 17.5, 30, 516 + i * 240 + k * 17.5, 102);
  }
  if (no === 2) { const b = n.boniface; if (b.la) { const u = 1 - clamp(b.la / 9); g.save(), g.beginPath(), g.rect(452, 182, 696, 422), g.clip(), g.translate(800, 760 - 40 * u), g.scale(1.5 + 0.3 * u, 1.5 + 0.3 * u), boniface(g, t, { mal: 0.2 + 0.8 * u, ouvre: 0.15 * abs(sin(t * 3)) * (1 + 2 * u) }), g.restore(), gant(g, 560, 600, -1.5, 1.4, "griffe", 1.2), gant(g, 1040, 600, -1.6, 1.4, "griffe", 1.2, -1); } }
  if (no === 3) for (let i = 0; i < 6; i++) { const r = floor(i / 3), x = 560 + (i % 3) * 240 + (r ? 0 : 0), y = r ? 700 : 560, k = r ? 1.05 : 0.82, l = n.lits, q = l.qui === i, s = q ? 0.05 * sin(t * 14) : 0.012 * sin(t + i); g.save(), g.translate(x, y), g.scale(k, k), g.rotate(s), q && poupon(g, 0, -52, 0.86, t, { pleure: l.faux ? 0 : 1, faux: l.faux }), boite(g, -76, -40, 152, 62, 14, "#a29b8f", 5); for (let b = 0; b < 7; b++) trace(g, 5, G4, -60 + b * 20, -34, -60 + b * 20, 16); forme(g, () => { g.moveTo(-84, 34), g.quadraticCurveTo(0, 64, 84, 34), g.quadraticCurveTo(0, 48, -84, 34), g.closePath(); }, G4, 4), rond(g, 0, -8, 17, 17, B, 4), write(g, String(i + 1), 0, -5, { size: 25, color: N }), g.restore(); }
  if (no === 4 && n.boniface.la) { const u = 1 - clamp(n.boniface.la / 9); g.save(), g.translate(800, 780 - 40 * u), g.scale(1.3 + 0.3 * u, 1.3 + 0.3 * u), boniface(g, t, { mal: 0.4 + 0.6 * u, ouvre: 0.15 * abs(sin(t * 3)) }), g.restore(); }
  if (no === 4) { halo(g, 800, 420, 260 + 40 * f, "255,250,235", 0.6 * clamp(n.fin.lumiere / 60)), vit(g, no, t, n); if (n.brouillon.la) { const u = n.brouillon.fini; g.save(), g.translate(800, 600), g.scale(1.1 + 0.3 * u, 1.1 + 0.3 * u), brouillon(g, t, u, { mal: u > 0.8 ? 0.5 : 0 }), g.restore(); } }
  if (v.vie) frisson(g, no, t, v.vie, n);
}
/** She crosses the room: she is as tall as the ceiling, and she has to bend. `u`: how far through. */
export function passage(g: G, u: number, t: number, vise: number) {
  const x = lerp(1900, -300, clamp(u)), k = 2.05, y = 1010 + 16 * sin(t * 2.2); halo(g, x, 420, 620, "6,5,6", 0.75); g.save(), g.translate(x, y), g.scale(-k, k), nourrice(g, t, { mal: 0.35 + 0.5 * abs(vise), penche: 0.7 + 0.3 * sin(t * 0.8), tend: 0.5 + 0.5 * sin(t * 1.1), regard: [vise, 0.8] }), g.restore();
}

// --- The cameras ---------------------------------------------------------------------------------------------------------
const PETITS = new Map<string, HTMLCanvasElement>(), W = 640, H = 480;
const piece = (g: G, mur: string, sol: string, y = 300) => { (g.fillStyle = degrade(g, 0, 0, 0, y, G5, mur)), g.fillRect(0, 0, W, y), (g.fillStyle = degrade(g, 0, y, 0, H, sol, G5)), g.fillRect(0, y, W, H - y), trace(g, 4, N, 0, y, W, y); };
const SETS: Record<Plan2, (g: G) => void> = {
  ecran: (g) => { piece(g, "#2a2725", "#3b3734", 360), boite(g, 90, 50, 460, 270, 4, "#d9d2c2", 8), halo(g, 320, 180, 260, "255,250,235", 0.7); for (const s of [0, 1]) for (let i = 0; i < 4; i++) forme(g, () => { const x = s ? 640 - i * 24 : i * 24; g.moveTo(x, 0), g.quadraticCurveTo(x + (s ? -34 : 34), 170, x + (s ? -10 : 10), 372), g.lineTo(x + (s ? -40 : 40), 372), g.lineTo(x + (s ? -40 : 40), 0), g.closePath(); }, i % 2 ? G4 : G5, 4); },
  salle: (g) => { piece(g, "#3b3734", "#2a2725", 210), (g.fillStyle = "rgba(243,238,225,.15)"), g.beginPath(), g.moveTo(320, 60), g.lineTo(0, 300), g.lineTo(0, 440), g.lineTo(640, 440), g.lineTo(640, 300), g.fill(); for (let r = 0; r < 4; r++) for (let i = 0; i < 8 - r; i++) { const k = 0.7 + r * 0.28, w = 60 * k, x = 320 + (i - (7 - r) / 2) * w * 1.18 - w / 2, y = 226 + r * 66; boite(g, x, y, w, 78 * k, 16 * k, r % 2 ? G4 : "#4a4540", 4), trace(g, 3, "rgba(243,238,225,.25)", x + 9, y + 10, x + w - 9, y + 10); } },
  hall: (g) => { piece(g, "#6d675f", "#8f887b"), carreaux(g, 300, 180, 640, "#6d675f", "#a29b8f", 8); for (const x of [50, 190, 410, 550]) (g.fillStyle = degrade(g, x, 0, x + 40, 0, G4, G1, G4)), g.fillRect(x, 0, 40, 310), boite(g, x - 8, 300, 56, 18, 4, G2, 4); affiche(g, 270, 90, 110, 160, "RIGOLO", cocotte, 0.36); },
  couloir: (g) => { (g.fillStyle = "#1d1a1a"), g.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { const u = i / 6, x = lerp(0, 230, u), y = lerp(0, 150, u), v = 104 - 80 * u; (g.fillStyle = `rgb(${v},${v - 4},${v - 9})`), g.fillRect(x, y, W - 2 * x, H - 2 * y + 40 * u), g.beginPath(), g.rect(x, y, W - 2 * x, H - 2 * y + 40 * u), encre(g, 4); } boite(g, 262, 172, 116, 172, 2, "#070506", 5), halo(g, 320, 60, 190, "255,250,235", 0.4); for (const x of [70, 500]) boite(g, x, 150, 66, 110, 4, G2, 5), rond(g, x + 33, 200, 18, 22, G4, 0); },
  atelier: (g) => { piece(g, "#5e5850", "#4a4540", 290); for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) { const x = 90 + i * 210 - k * 40, y = 300 + k * 90; boite(g, x - 70, y, 150, 14, 3, "#8a7d6d", 4), forme(g, () => { g.moveTo(x - 54, y), g.lineTo(x - 30, y - 60), g.lineTo(x + 54, y - 60), g.lineTo(x + 50, y), g.closePath(); }, "#d9d2c2", 4), trace(g, 6, N, x + 60, y, x + 70, y - 70, x + 30, y - 92), forme(g, () => { g.moveTo(x + 40, y - 104), g.lineTo(x + 14, y - 88), g.lineTo(x + 34, y - 76), g.closePath(); }, G5, 3); } for (let i = 0; i < 12; i++) (g.fillStyle = i % 2 ? "#b3ab9b" : "#cfc7b6"), g.fillRect(30 + i * 50, 60 + 60 * h1(i), 36, 48); },
  encre: (g) => { piece(g, "#4a4540", "#2a2725", 330); for (let r = 0; r < 3; r++) { boite(g, 40, 100 + r * 80, 560, 12, 2, "#8a7d6d", 4); for (let i = 0; i < 11; i++) { const h = 32 + 26 * h1(i + r * 9); boite(g, 56 + i * 50, 100 + r * 80 - h, 34, h, 7, i % 3 ? G4 : G2, 4), boite(g, 64 + i * 50, 92 + r * 80 - h, 18, 9, 3, G5, 3); } } (g.fillStyle = N), g.beginPath(), g.ellipse(330, 420, 240, 40, 0, 0, TAU), g.fill(), trace(g, 4, "rgba(243,238,225,.4)", 180, 408, 260, 398, 340, 400); for (let i = 0; i < 6; i++) box(g, 110 + i * 80, 322, 9, 60 + 50 * h1(i), 4), (g.fillStyle = N), g.fill(); },
  reserve: (g) => { piece(g, "#3b3734", "#2a2725", 340); for (let c = 0; c < 5; c++) for (let r = 0; r < 4; r++) rond(g, 76 + c * 122, 66 + r * 78, 46, 34, r % 2 ? "#8f887b" : "#6d675f", 5), rond(g, 76 + c * 122, 62 + r * 78, 13, 9, G5, 3), rond(g, 76 + c * 122 + 26, 62 + r * 78, 6, 5, G5, 0), rond(g, 76 + c * 122 - 26, 62 + r * 78, 6, 5, G5, 0); trace(g, 10, N, 500, 480, 500, 20), trace(g, 10, N, 580, 480, 560, 20); for (let i = 0; i < 9; i++) trace(g, 8, N, 500, 50 + i * 50, 562 + i * 2, 50 + i * 50); },
  gaines: (g) => { (g.fillStyle = "#1d1a1a"), g.fillRect(0, 0, W, H); for (let i = 0; i < 3; i++) { const x = 60 + i * 190; (g.fillStyle = degrade(g, x, 0, x + 140, 0, G4, "#b7afa0", G4)), g.fillRect(x, 0, 140, 480), (g.fillStyle = "#070506"), g.fillRect(x + 22, 0, 96, 480); for (let k = 0; k < 6; k++) trace(g, 6, G5, x, 40 + k * 82, x + 22, 40 + k * 82), trace(g, 6, G5, x + 118, 40 + k * 82, x + 140, 40 + k * 82); rond(g, x + 70, 446, 27, 27, B, 5), write(g, String(i + 1), x + 70, 450, { size: 40, color: N }); } },
  manege: (g) => { piece(g, "#2a2725", "#6d675f", 330), halo(g, 320, 250, 300, "243,238,225", 0.45); forme(g, () => { g.moveTo(40, 130), g.lineTo(320, 10), g.lineTo(600, 130), g.closePath(); }, "#b7afa0", 6); for (let i = 0; i < 6; i++) forme(g, () => { g.moveTo(320, 10), g.lineTo(40 + i * 93, 130), g.lineTo(86 + i * 93, 130), g.closePath(); }, G4, 0); for (let i = 0; i < 13; i++) rond(g, 46 + i * 46, 138, 9, 9, B, 3); rond(g, 320, 420, 300, 44, G4, 6), rond(g, 320, 408, 296, 40, "#8f887b", 5), boite(g, 284, 150, 72, 262, 8, G3, 5); },
  comptoir: (g) => { piece(g, "#5a534a", "#2a2725", 350); for (let i = 0; i < 10; i++) forme(g, () => { const x = i * 64; g.moveTo(x, 0), g.lineTo(x + 64, 0), g.lineTo(x + 64, 60), g.quadraticCurveTo(x + 32, 88, x, 60), g.closePath(); }, i % 2 ? G5 : "#c9c1b1", 4); boite(g, 0, 370, 640, 120, 4, "#6b5f52", 6); },
  allee: (g) => { piece(g, "#1d1a1a", "#4a4540", 280), halo(g, 320, 290, 300, "190,182,168", 0.5, 130); for (const s of [0, 1]) for (let i = 0; i < 3; i++) { const x = s ? 640 - (20 + i * 74) : 20 + i * 74, k = 1 - i * 0.24; boite(g, x - 52 * k, 300 - 150 * k, 104 * k, 190 * k, 4, i % 2 ? "#5a534a" : G4, 4), forme(g, () => { g.moveTo(x - 66 * k, 300 - 150 * k), g.lineTo(x, 300 - 220 * k), g.lineTo(x + 66 * k, 300 - 150 * k), g.closePath(); }, "#a29b8f", 4); } trace(g, 3, N, 0, 60, 320, 130, 640, 60); for (let i = 0; i < 12; i++) rond(g, 24 + i * 54, 74 + 30 * sin((i / 11) * PI), 7, 9, i % 4 ? B : G4, 3); },
  train: (g) => { piece(g, "#1d1a1a", "#3b3734", 350), forme(g, () => { g.moveTo(130, 360), g.lineTo(130, 190), g.bezierCurveTo(130, 10, 510, 10, 510, 190), g.lineTo(510, 360), g.closePath(); }, "#a29b8f", 7), forme(g, () => { g.moveTo(200, 360), g.lineTo(200, 262), g.quadraticCurveTo(320, 200, 440, 262), g.lineTo(440, 360), g.closePath(); }, "#040303", 6); for (const s of [-1, 1]) rond(g, 320 + s * 82, 140, 36, 46, "#040303", 6); for (let i = 0; i < 9; i++) boite(g, 210 + i * 25, 244 - 22 * sin((i / 8) * PI), 21, 34, 4, B, 3); trace(g, 7, G2, 250, 480, 296, 340), trace(g, 7, G2, 390, 480, 344, 340); for (let i = 0; i < 6; i++) trace(g, 7, N, 256 + i * 6, 470 - i * 22, 384 - i * 6, 470 - i * 22); },
  dortoir: (g) => { piece(g, "#4a4540", "#6d675f", 200), boite(g, 270, 20, 100, 150, 46, "#b7afa0", 5), trace(g, 5, N, 320, 20, 320, 170), halo(g, 320, 90, 150, "255,250,235", 0.35); },
  linge: (g) => { piece(g, "#3b3734", "#2a2725", 370); for (let r = 0; r < 2; r++) { trace(g, 4, B, 0, 70 + r * 90, 320, 110 + r * 90, 640, 70 + r * 90); for (let i = 0; i < 4; i++) forme(g, () => { const x = 50 + i * 145 + r * 50, y = 84 + r * 90 + 14 * sin((i / 3) * PI); g.moveTo(x, y), g.lineTo(x + 104, y + 4), g.quadraticCurveTo(x + 112, y + 110, x + 96, y + 190), g.quadraticCurveTo(x + 60, y + 176, x + 8, y + 196), g.closePath(); }, r ? "#d9d2c2" : "#a29b8f", 5); } boite(g, 60, 372, 130, 80, 10, "#8a7d6d", 5); },
  escalier: (g) => { (g.fillStyle = degrade(g, 0, 0, 0, H, G5, "#5e5850")), g.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) boite(g, 120 + i * 34, 430 - i * 44, 520 - i * 34, 60, 0, i % 2 ? "#8f887b" : "#6d675f", 4); for (let i = 0; i < 9; i++) trace(g, 6, N, 132 + i * 34, 430 - i * 44, 132 + i * 34, 330 - i * 44); trace(g, 12, N, 120, 336, 420, -52), rond(g, 122, 330, 15, 15, B, 5); },
  chute: (g) => { (g.fillStyle = "#050404"), g.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { const u = i / 8; g.save(), g.translate(320, 240), g.rotate(i * 0.12), boite(g, -300 * (1 - u), -220 * (1 - u), 600 * (1 - u), 440 * (1 - u), 12, i % 2 ? "#0c0a0b" : "#3b3734", 4), g.restore(); } halo(g, 320, 240, 110, "255,250,235", 0.9); },
};
const set = (p: Plan2) => { let c = PETITS.get(p); if (!c) PETITS.set(p, (c = toileDe(W, H, (g) => (SETS[p](g), papier(g, W, H, 50, p.length * 7))))); return c; };
/** What a camera needs to know: sent to the telephone that looks. */
export interface VueCam { p: Plan2; /** Monsieur Sourire is in here. */ s?: 1; /** The pipe, and how far. */ a?: [number, number]; h?: 0 | 1 | 2 | 3; b?: string; l?: [number, 0 | 1]; n?: 1; vide?: 1 }
const POSES: Partial<Record<Plan2, [number, number, number]>> = { ecran: [320, 350, 0.86], salle: [180, 330, 0.8], hall: [470, 440, 1.05], couloir: [320, 452, 1.15], atelier: [470, 430, 1], encre: [330, 430, 1.05], reserve: [210, 450, 1.1], gaines: [320, 480, 1.1], manege: [130, 440, 1], allee: [320, 440, 0.9], train: [320, 430, 0.75], comptoir: [160, 470, 1], chute: [320, 420, 0.9], linge: [400, 470, 1.1], escalier: [300, 400, 0.9], dortoir: [320, 330, 0.7] };
export function camera(g: G, v: VueCam, t: number) {
  g.drawImage(set(v.p), 0, 0);
  if (v.p === "dortoir") for (let i = 0; i < 6; i++) { const r = floor(i / 3), x = 130 + (i % 3) * 190, y = r ? 420 : 280, k = r ? 0.95 : 0.74, q = v.l?.[0] === i; g.save(), g.translate(x, y), g.scale(k, k), q ? poupon(g, 0, -56, 0.95, t, { pleure: v.l![1] ? 0 : 1, faux: !!v.l![1], r: [0, 0] }) : poupon(g, 0, -40, 0.8, t, { dort: true }), boite(g, -74, -40, 148, 58, 14, "#a29b8f", 5); for (let b = 0; b < 7; b++) trace(g, 5, G4, -58 + b * 19, -34, -58 + b * 19, 12); rond(g, 0, -10, 18, 18, B, 4), write(g, String(i + 1), 0, -7, { size: 27, color: N }), g.restore(); }
  if (v.p === "manege") { for (let i = 0; i < 4; i++) { const u = (t * (v.h === undefined ? 0 : 0.09) + i / 4) % 1; if (i || v.h === 2 || v.h === 3) { const x = 320 + 230 * cos(u * TAU), y = 370 + 22 * sin(u * TAU); if (sin(u * TAU) > -0.9) g.save(), g.translate(x, y), g.scale(0.36, 0.36), (g.globalAlpha = 0.85), i || v.h! < 2 ? hector(g, t + i, {}) : trace(g, 20, G1, 0, -500, 0, 60), g.restore(); } } if (v.h === 1) g.save(), g.translate(300, 420), g.scale(0.95, 0.95), hector(g, t, { regard: [0, 0.3] }), g.restore(); if (v.h === 2 || v.h === 3) write(g, v.h === 2 ? "◀" : "▶", v.h === 2 ? 70 : 570, 260, { size: 130, color: B, family: "sans-serif" }); }
  if (v.p === "gaines" && v.a) { const [k, u] = v.a, x = 60 + k * 190 + 70; g.save(), g.beginPath(), g.rect(x - 48, 0, 96, 414), g.clip(), g.translate(x - 26, 40 + 370 * u), g.scale(0.62, 0.62), g.rotate(1.2), asticot(g, t, 0, { mal: u }), g.restore(); for (let q = 1; q < 3; q++) if (u > 0.16 * q) g.save(), g.beginPath(), g.rect(x - 48, 0, 96, 414), g.clip(), g.translate(x - 26, 40 + 370 * (u - 0.16 * q)), g.scale(0.52, 0.52), g.rotate(1.2), asticot(g, t + q, q, { mal: u }), g.restore(); }
  if (v.p === "comptoir" && v.b) { teteBoniface(g, 200, 250, 1.35, t, { mal: 0.3, ouvre: 0.14 * abs(sin(t * 4)) }), rond(g, 380, 170, 10, 10, B, 4), rond(g, 410, 140, 16, 14, B, 4), rond(g, 510, 130, 96, 78, B, 6), envie(g, v.b, 510, 130, 1.25, t); }
  if (v.p === "chute") halo(g, 320, 240, 90 + 20 * sin(t * 3), "255,250,235", 0.6);
  if (v.s) { const [x, y, k] = POSES[v.p] ?? [320, 440, 1]; g.save(), g.translate(x, y), g.scale(k, k), sourire(g, t, { regard: [0, 0.15], mal: 0.12 }), g.restore(); }
}
/** What Boniface has in mind. */
export function envie(g: G, e: string, x: number, y: number, k: number, t = 0) {
  g.save(), g.translate(x, y), g.scale(k, k);
  if (e === "main") gant(g, -14, 26, -1.5, 1, "ouvert", 1);
  else if (e === "oeil") rond(g, 0, 0, 34, 34, B, 6), rond(g, 5, 2, 15, 15, G4, 4), rond(g, 6, 2, 7, 7, N, 0), trace(g, 5, G3, -30, 14, -48, 26 + 3 * sin(t * 4), -44, 40), trace(g, 4, G3, -26, 20, -34, 36, -30, 46);
  else if (e === "soulier") g.save(), g.translate(-24, 20), g.scale(1.4, 1.4), forme(g, () => { g.moveTo(-12, 4), g.lineTo(-14, -34), g.lineTo(8, -34), g.quadraticCurveTo(8, -16, 28, -14), g.quadraticCurveTo(46, -10, 44, 4), g.closePath(); }, N, 0), trace(g, 5, G2, -12, 6, 45, 6), trace(g, 3, B, 6, -22, 16, -18), trace(g, 3, B, 4, -29, 12, -26), g.restore();
  else forme(g, () => { g.moveTo(-28, -30), g.bezierCurveTo(-14, -42, -8, -28, 0, -28), g.bezierCurveTo(8, -28, 14, -42, 28, -30), g.bezierCurveTo(38, -4, 22, 12, 20, 38), g.quadraticCurveTo(10, 44, 6, 12), g.quadraticCurveTo(0, 4, -6, 12), g.quadraticCurveTo(-10, 44, -20, 38), g.bezierCurveTo(-22, 12, -38, -4, -28, -30), g.closePath(); }, B, 6);
  g.restore();
}
