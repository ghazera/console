// What moves in the five posts when nothing happens: half of it is a clue, the other half is for nobody's good.
import type { Garde } from "./bobine";
import { asticot, cocotte, hector, masqueNourrice, nourrice, sourire, teteSourire } from "./bobine-gens";
import { B, boite, encre, forme, G1, G2, G3, G4, G5, gant, h1, N, rond, trace } from "./gomme";
import { clamp, cos, disc, floor, max, PI, sin, smooth, TAU, type G } from "./pinceau";

/** `noir`: the light dips, and somebody is there for two pictures. `c`: which side. `n`: which variant. */
export interface Frisson { k: "noir" | "passe" | "main" | "yeux" | "tasse"; de: number; c: 0 | 1; n: number }
export const DUREES_F: Record<Frisson["k"], number> = { noir: 1.5, passe: 4.6, main: 3.4, yeux: 4, tasse: 1.6 };

/** Always there, twelve times a second. */
export function vit(g: G, no: number, t: number, n: Garde) {
  const h = n.heure;
  if (no === 0) {
    // He is only on his poster when he is nowhere else.
    const la = n.sourire.ou === 0, x = 800, y = 404; g.save(), g.beginPath(), g.rect(730, 236, 140, 176), g.clip(), (g.fillStyle = "#c6beae"), g.fillRect(730, 236, 140, 180);
    if (la) g.translate(x, y), g.scale(0.34, 0.34), sourire(g, t, { mal: 0.1 * h, regard: [0.9 * sin(t * 0.31), 0.3] }); else (g.fillStyle = "rgba(243,238,225,.55)"), disc(g, x, 296, 27, 32), g.fill(), g.beginPath(), g.moveTo(x - 24, 326), g.quadraticCurveTo(x - 40, 380, x - 26, 412), g.lineTo(x + 26, 412), g.quadraticCurveTo(x + 40, 380, x + 24, 326), g.fill(), trace(g, 2, "rgba(12,10,11,.35)", x - 50, 412, x - 20, 402), trace(g, 2, "rgba(12,10,11,.35)", x + 12, 404, x + 52, 412); g.restore();
    for (let i = 0; i < 9; i++) if ((floor(t * 3) + i * 5) % 11 === 0) rond(g, 740 + i * 15, 168 + 16 * sin((i / 8) * PI), 6, 9, G3, 2);
  } else if (no === 1) {
    // The drawings open their eyes, a few more every hour.
    for (let i = 0; i < 40; i++) { const x = 400 + 800 * h1(i), y = 150 + 470 * h1(i + 50); if ((x > 556 && x < 1044) || y < 200 || h1(i + 90) > 0.12 + h * 0.14 || sin(t * 0.7 + i * 2.3) < -0.86) continue; g.save(), g.translate(x, y - 6), g.rotate((h1(i + 7) - 0.5) * 0.3); for (const s of [-1, 1]) rond(g, s * 9, 0, 7.5, 10, B, 2.6), (g.fillStyle = N), disc(g, s * 9 + clamp((800 - x) / 200, -1, 1) * 3, 3, 3.2, 4.4), g.fill(); g.restore(); }
    // A hand feels its way round the sheet, before it starts.
    const b = n.brouillon; if (n.la("brouillon") && !b.la && b.dort < 5) { const u = smooth(clamp((5 - b.dort) / 2)); g.save(), g.beginPath(), g.rect(1000, 160, 260, 500), g.clip(), gant(g, 930 + 78 * u, 360 + 40 * sin(t * 1.3), 0.2 * sin(t * 3), 1.15, "griffe", 1.3), g.restore(); }
  } else if (no === 2) {
    // It turns as fast as the music box does.
    const v = n.la("hector") ? clamp(n.hector.boite / 60) : 1, a0 = TOUR.a, vide = n.hector.galop > 0; (TOUR.a += clamp(t - TOUR.t, 0, 0.2) * (0.08 + 0.7 * v)), (TOUR.t = t); g.save(), g.beginPath(), g.rect(456, 214, 688, 384), g.clip();
    for (const avant of [false, true]) { if (avant) trace(g, 14, G4, 800, 340, 800, 500), trace(g, 5, G3, 797, 344, 797, 496); for (let i = 0; i < 6; i++) { const a = a0 + (i / 6) * TAU, z = sin(a), x = 800 + 214 * cos(a), k = 0.86 + 0.24 * z, y = 442 + 24 * z + 15 * sin(a * 2 + i * 2); if (z > 0 !== avant) continue; trace(g, 6 * k, z > 0 ? G1 : G3, x, 342, x, 500 + 18 * z); if (vide && !i) continue; const s = sin(a) > 0 ? 1 : -1; g.save(), g.translate(x, y), g.scale(k * s, k), forme(g, () => { g.moveTo(-34, 0), g.quadraticCurveTo(0, -20, 26, -12), g.lineTo(40, -42), g.lineTo(46, -52), g.lineTo(50, -42), g.lineTo(66, -26), g.lineTo(60, -18), g.lineTo(44, -22), g.lineTo(32, 14), g.lineTo(38, 42), g.lineTo(28, 42), g.lineTo(18, 18), g.lineTo(-18, 18), g.lineTo(-30, 42), g.lineTo(-40, 40), g.lineTo(-30, 14), g.closePath(); }, z > 0 ? G1 : G3, 4), trace(g, 5, G4, -34, 2, -48, 10, -44, 26), (g.fillStyle = h > 3 && z > 0.4 ? B : N), disc(g, 50, -33, 3.6), g.fill(); if (h > 3 && z > 0.4) (g.fillStyle = N), disc(g, 50, -33, 1.6), g.fill(); g.restore(); } }
    g.restore(); for (let i = 0; i < 13; i++) { const u = i / 12; rond(g, 372 + 856 * u, 60 - 17 * sin(u * PI) + 14, 10, 13, (i + floor(t * 5 * max(0.15, v))) % 3 && i % 5 !== 3 ? B : G4, 3.4); }
  } else if (no === 3) {
    trace(g, 4, N, 800, 0, 800, 110); for (const avant of [false, true]) for (let i = 0; i < 4; i++) { const a = t * 0.4 + (i * TAU) / 4, z = sin(a); if (z > 0 !== avant) continue; const x = 800 + 118 * cos(a), y = 152 + 14 * z, k = 1 + 0.18 * z; trace(g, 3, N, 800, 110, x, y), rond(g, x, y + 18, 17 * k, 17 * k, i % 2 ? G2 : B, 4); if (z > -0.3) for (const s of [-1, 1]) rond(g, x + s * 6 * k, y + 15, 2.4, h > 2 ? 5 : 3, N, 0); if (h > 2 && z > 0) trace(g, 2.4, N, x - 8, y + 24, x, y + 30, x + 8, y + 24); }
    // The moon opens its eye when she is on her way.
    const o = n.nourrice, u = n.la("nourrice") && !o.la ? smooth(clamp((9 - o.dort) / 5)) : 0; if (u > 0.02) rond(g, 1040, 190, 24, 24, B, 4), g.save(), g.beginPath(), g.ellipse(1040, 190, 22, 17 * u, 0, 0, TAU), g.clip(), (g.fillStyle = G2), g.fillRect(1010, 160, 60, 60), rond(g, 1040 - 7, 192, 10, 13, N, 0), rond(g, 1036, 187, 3, 4, B, 0), g.restore(), g.beginPath(), g.ellipse(1040, 190, 22, 17 * u, 0, 0, TAU), encre(g, 4);
    for (let i = 0; i < 3; i++) trace(g, 5 - i, "rgba(12,10,11,.62)", 478, 300 - i * 50, 520 + 8 * sin(t * 0.7 + i), 280 - i * 46, 560 + 14 * sin(t * 0.6 + i), 236 - i * 40);
  } else {
    // He comes from the light, one picture at a time.
    const s = n.sourire, N_ = n.n.plans.length; if (n.la("sourire") && s.ou < N_ && !n.boniface.la && !n.brouillon.la) { const k = 0.2 + 0.3 * (s.ou / N_); g.save(), g.translate(800 + 26 * sin(s.ou * 3), 470 + 150 * k), g.scale(k, k), (g.globalAlpha = 0.9), sourire(g, floor(t * 6) / 6, { mal: s.ou / N_, marche: 0 }), g.restore(); }
    for (let i = 0; i < 5; i++) { const x = 420 + ((i * 190 + t * 260) % 860), y = 96 + 6 * sin(i); boite(g, x, y, 34, 17, 4, "#050404", 0); }
  }
  // Somebody was smoking.
  for (let i = 0; i < 5; i++) { const u = (t * 0.22 + i / 5) % 1; (g.strokeStyle = `rgba(243,238,225,${0.2 * (1 - u)})`), (g.lineWidth = 3 + 9 * u), (g.lineCap = "round"), g.beginPath(), g.moveTo(372 + 22 * sin(u * 5 + t * 0.6), 806 - 210 * u), g.quadraticCurveTo(372 + 36 * sin(u * 5 + t * 0.6 + 0.5), 806 - 210 * u - 20, 372 + 22 * sin(u * 5 + t * 0.6 + 1), 806 - 210 * u - 40), g.stroke(); }
}
const TOUR = { a: 0, t: 0 };
/** Nothing that counts. That is what makes it worse. */
export function frisson(g: G, no: number, t: number, f: Frisson, n: Garde) {
  const u = (t - f.de) / DUREES_F[f.k]; if (u < 0 || u > 1) return; const X = f.c ? 1388 : 212, libre = !n.portes[f.c] && n.lampes[f.c] === false;
  if (f.k === "noir") {
    const c = floor(u * 18), bas = [0, 1, 3, 4, 5, 7, 8, 9, 10, 11, 12].includes(c); if (!bas) return; (g.fillStyle = `rgba(5,4,4,${c > 6 ? 0.94 : 0.7})`), g.fillRect(-20, -20, 1640, 940);
    if (c < 9 || c > 11) return; g.save(); if (f.n % 4 === 0) g.translate(800, 620), teteSourire(g, 0, -120, 2.5, t, { mal: 1, regard: [0, 0] }); else if (f.n % 4 === 1) for (let i = 0; i < 9; i++) teteSourire(g, 150 + i * 163, 420 + 60 * (i % 2), 0.62, t, { mal: 0.7, regard: [0, 0] }); else if (f.n % 4 === 2) masqueNourrice(g, 800, 400, 2.4, t, { mal: 1, regard: [0, 0] }); else g.translate(860, 900), g.scale(1.75, 1.75), cocotte(g, t, { mal: 1, ouvre: 0.8 }); g.restore();
  } else if (f.k === "passe") {
    // Behind the glass, from one side to the other, without a look.
    const v = f.c ? 1 - u : u, x = 380 + 840 * v; g.save(), g.beginPath(), no === 0 ? g.rect(520, 180, 560, 408) : no === 2 ? g.rect(456, 214, 688, 384) : no === 3 ? (g.rect(480, 120, 110, 310), g.rect(1010, 120, 110, 310)) : no === 1 ? g.rect(382, 150, 200, 580) : g.rect(560, 250, 480, 330); g.clip(); g.translate(no === 1 ? 380 + 60 * sin(u * PI) : x, no === 3 ? 640 : 610), g.scale((f.c ? -1 : 1) * (no === 3 ? 1.6 : 0.9), no === 3 ? 1.6 : 0.9), (g.globalAlpha = 0.9); const s = floor(u * 30) / 30; no === 3 ? nourrice(g, t, { penche: 0.3 }) : no === 1 ? asticot(g, t, f.n % 3, {}) : f.n % 2 && no === 2 ? hector(g, t, { marche: 1 }) : f.n % 2 ? cocotte(g, t, { marche: 1 }) : sourire(g, t, { marche: 1, regard: s > 0.45 && s < 0.6 ? [0, 0] : [1, 0] }); g.restore();
  } else if (f.k === "main" && libre) {
    // Four fingers round the frame. Then none.
    const k = smooth(clamp(u * 5)) * smooth(clamp((1 - u) * 9)), x = f.c ? 1600 - 372 : 372, y = 420 + 60 * (f.n % 3); for (let i = 0; i < 4; i++) { const d = clamp(k * 1.6 - i * 0.18), w = (f.c ? 1 : -1) * (6 - 46 * d + 5 * sin(t * 6 + i)); trace(g, 27, N, x - (f.c ? -26 : 26) * (1 - d), y + i * 27, x - w * 0.9, y + i * 27 + 4), d > 0.05 && trace(g, 17, B, x - (f.c ? -26 : 26) * (1 - d), y + i * 27, x - w * 0.9, y + i * 27 + 4); }
  } else if (f.k === "yeux" && libre) {
    // Small ones, low down, too many.
    for (let i = 0; i < 5; i++) { const o = clamp(u * 6 - i * 0.5) * clamp((1 - u) * 8 - i * 0.3), c = sin(t * 2.3 + i * 4) > 0.9 ? 0.1 : 1; if (o <= 0) continue; const x = X - 92 + i * 44 + 8 * sin(i * 9), y = 690 + 40 * h1(i + f.n); for (const s of [-1, 1]) (g.fillStyle = `rgba(243,238,225,${0.72 * o})`), disc(g, x + s * 8, y, 4.6, 5.4 * c), g.fill(); }
  } else if (f.k === "tasse") { const d = 3 * sin(t * 70) * (1 - u); (g.fillStyle = "#2a2725"), g.fillRect(1182, 786, 152, 60); for (const x of [1210, 1290]) boite(g, x - 23 + d + (x > 1250 ? -20 * smooth(clamp(u * 2)) : 0), 796, 46, 48, 8, B, 5), rond(g, x + d + (x > 1250 ? -20 * smooth(clamp(u * 2)) : 0), 798, 21, 6, G5, 3); }
}
