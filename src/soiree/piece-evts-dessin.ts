// The fly, the ice, the powder, the wind: what they look like over the glass, and the card that announces them.
import { PLAT } from "./papier-dessin";
import { EVTS, type Bazar, type Evt } from "./piece-evts";
import { back, clamp, cos, exp, lerp, max, min, PI, sin, smooth, write, type G } from "./pinceau";
import { INK, pave, rond, trait } from "./traits";

type Sol = (x: number, y: number) => { x: number; y: number };
/** `s`: 1 on the sheet. */
export function mouche(g: G, x: number, y: number, s: number, a: number, t: number, vole: boolean, cuite = 0) {
  if (vole) rond(g, "rgba(20,8,20,.22)", x + 10 * s, y + 34 * s, 15 * s, 7 * s);
  g.save(), g.translate(x, y), g.scale(s, s * 0.86), g.rotate(cuite ? a + 0.4 : a + PI / 2), (g.lineCap = "round");
  if (cuite) {
    for (let i = 0; i < 3; i++) for (const k of [-1, 1]) trait(g, "#1a0c18", 3, k * 6, -6 + i * 7, k * 15, -14 + i * 9);
    rond(g, "#1a0c18", 0, 3, 10, 15), rond(g, "#2c1626", 0, -13, 9, 8), trait(g, "#8a5a4a", 2, -6, -16, -2, -11), trait(g, "#8a5a4a", 2, -2, -16, -6, -11), trait(g, "#8a5a4a", 2, 2, -16, 6, -11), trait(g, "#8a5a4a", 2, 6, -16, 2, -11);
  } else {
    for (let i = 0; i < 3; i++) for (const k of [-1, 1]) trait(g, "#1a1420", 2.6, k * 6, -4 + i * 6, k * (15 + (vole ? 0 : 2 * sin(t * 9 + i * 2 + k))), -11 + i * 10);
    const b = vole ? 0.5 + 0.5 * sin(t * 90) : 0.12;
    for (const k of [-1, 1]) g.save(), g.translate(k * 4, -2), g.rotate(k * (-0.35 - b)), rond(g, "rgba(214,232,246,.72)", k * 7, 13, 7, 17), g.restore();
    rond(g, "#241a2e", 0, 4, 8.5, 14), rond(g, "#3f7a5c", 0, 7, 6, 9), rond(g, "#241a2e", 0, -11, 9, 8), rond(g, "#b3243a", -5, -14, 4.6, 5), rond(g, "#b3243a", 5, -14, 4.6, 5), rond(g, "rgba(255,255,255,.8)", -6, -16, 1.4), rond(g, "rgba(255,255,255,.8)", 4, -16, 1.4);
  }
  g.restore();
}
/** A cube with rounded corners, and what is caught in it. `u`: how far it has melted. */
export function glace(g: G, x: number, y: number, s: number, u: number, t: number) {
  const k = s * (1 - 0.62 * u), h = 0.62;
  g.save(), g.translate(x, y), g.scale(k, k), (g.lineJoin = "round");
  rond(g, "rgba(20,40,60,.3)", 8, 6, 58, 26);
  const face = (c: string, l: number[]) => { g.fillStyle = c, (g.strokeStyle = c), (g.lineWidth = 9), g.beginPath(); for (let i = 0; i < l.length; i += 2) i ? g.lineTo(l[i], l[i + 1]) : g.moveTo(l[0], l[1]); g.closePath(), g.fill(), g.stroke(); };
  face("rgba(120,190,226,.86)", [-44, -58 * h, 0, -34 * h, 0, 26, -44, 8]), face("rgba(84,158,206,.88)", [44, -58 * h, 0, -34 * h, 0, 26, 44, 8]), face("rgba(214,242,255,.95)", [-44, -58 * h, 0, -84 * h, 44, -58 * h, 0, -34 * h]);
  trait(g, "rgba(255,255,255,.85)", 5, -34, -24, -34, 0), trait(g, "rgba(255,255,255,.5)", 4, -24, -40, 4, -48), rond(g, "rgba(255,255,255,.5)", 16, -2, 5), rond(g, "rgba(255,255,255,.35)", 24, -12, 3);
  for (let i = 0; i < 2; i++) { const v = (t * 0.7 + i * 0.5) % 1; rond(g, `rgba(190,232,255,${0.9 * (1 - v)})`, i ? 34 : -30, 6 + 24 * v, 4.5, 6); }
  g.restore();
}
/** Under the coin, when it leaves. */
export function pattes(g: G, x: number, y: number, r: number, t: number, u: number, sens: number) {
  const k = back(clamp(u * 1.6)), va = u > 0.9 ? 1 : 0;
  g.save(), g.translate(x, y), (g.lineCap = "round");
  for (const [i, a] of [[0, -1.9], [1, -0.7], [2, 0.7], [3, 1.9]]) {
    const q = va * sin(t * 17 + i * 2.1), hx = r * 0.86 * sin(a), hy = r * 0.34 * cos(a) + r * 0.16, px = hx + sens * q * 13, py = hy + (24 - va * 11 * max(0, cos(t * 17 + i * 2.1))) * k;
    trait(g, "#5d3c10", 8, hx, hy, (hx + px) / 2 + 5 * sens, (hy + py) / 2), trait(g, "#5d3c10", 8, (hx + px) / 2 + 5 * sens, (hy + py) / 2, px, py), rond(g, "#c2263c", px + 6 * sens * k, py + 3, 13 * k, 7 * k), rond(g, "#fff6e2", px + 6 * sens * k, py + 7, 13 * k, 3 * k);
  }
  g.restore();
}
/** What lies on the sheet, before the coin is drawn. */
export function dessous(g: G, b: Bazar, sol: Sol) {
  for (const q of b.poudre) {
    if (q.f === 2) continue;
    const s = sol(q.x, q.y), n = (q.x * 917 + q.y * 311) % 1;
    if (q.f) { const k = 1 - q.u / 0.3; g.globalCompositeOperation = "lighter", rond(g, `rgba(255,150,40,${0.5 * k})`, s.x, s.y, 34 * k + 6), rond(g, "#fff2b0", s.x, s.y - 3, 8 * k + 2), (g.globalCompositeOperation = "source-over"); for (let i = 0; i < 3; i++) trait(g, "#ffd87a", 2.5, s.x, s.y, s.x + 34 * k * cos(i * 2.3 + n * 40), s.y - 10 - 28 * k * (0.4 + 0.6 * ((i * 0.37 + n * 9) % 1))); }
    else for (let i = 0; i < 4; i++) rond(g, i ? "#2a222c" : "#5a5260", s.x + 7 * sin(i * 2.4 + n * 30), s.y + 4.5 * cos(i * 3.1 + n * 17), 5.6 - i * 0.7, 4 - i * 0.5);
  }
}
/** What stands on it, or flies over. */
export function dessus(g: G, b: Bazar, sol: Sol, t: number) {
  const z = b.glacon, m = b.mouche, f = b.fugue;
  if (z) { const s = sol(z.x, z.y), c = 1 - z.chute; if (c > 0) rond(g, `rgba(10,20,40,${0.3 * z.chute})`, s.x, s.y, 50, 24); glace(g, s.x, s.y - 420 * c * c, 1.5, z.u, t); }
  if (f) {
    const s = sol(f.x, f.y), k = f.eteinte ? max(0, 1 - f.eteinte * 3) : 1;
    g.globalCompositeOperation = "lighter", rond(g, `rgba(255,120,30,${0.45 * k})`, s.x, s.y, 58 + 8 * sin(t * 19)), (g.globalCompositeOperation = "source-over");
    rond(g, "#ff6a24", s.x, s.y, 13 * k, 9 * k), rond(g, "#ffe39a", s.x, s.y - 1, 7 * k, 5 * k);
    for (let i = 0; i < 5; i++) { const v = (t * 1.3 + i / 5) % 1; rond(g, f.eteinte ? `rgba(226,222,236,${0.5 * (1 - v)})` : `rgba(255,190,80,${1 - v})`, s.x + 26 * sin(i * 2.6 + t * 3) * v, s.y - 70 * v, f.eteinte ? 6 + 18 * v : 4 * (1 - v) + 1); }
    if (!f.eteinte) { const u = 1 - f.reste / f.sur; pave(g, "rgba(18,8,20,.82)", s.x - 74, s.y - 132, 148, 30, 15), u > 0.03 && pave(g, "#8fe0ff", s.x - 68, s.y - 126, 136 * u, 18, 9); }
  }
  if (m && !m.assise) { const s = sol(m.x, m.y); mouche(g, s.x, s.y - (m.pose || m.cuite ? 6 : 34 + 9 * sin(t * 6)), 1.7, m.a, t, !m.pose && !m.cuite, m.cuite); if (m.cuite) for (let i = 0; i < 4; i++) { const v = (m.cuite * 0.8 + i / 4) % 1; rond(g, `rgba(70,60,76,${0.4 * (1 - v)})`, s.x + 14 * sin(i * 2 + t), s.y - 20 - 90 * v, 8 + 20 * v); } }
}
/** The air: long strokes, small papers. */
export function souffle(g: G, a: number, f: number, t: number) {
  if (f < 0.01) return;
  const dx = cos(a), dy = sin(a) * PLAT;
  g.lineCap = "round";
  for (let i = 0; i < 16; i++) {
    const v = (t * (0.7 + 0.05 * (i % 5)) + i * 0.377) % 1, l = ((i * 0.618) % 1) * 2 - 1, x = 800 + dx * lerp(-900, 900, v) - dy * l * 620, y = 440 + dy * lerp(-900, 900, v) + dx * l * 400, k = sin(v * PI) * min(1, f * 11);
    if (i % 4) trait(g, `rgba(226,240,255,${0.55 * k})`, 3 + (i % 3) * 2, x, y, x + dx * 150, y + dy * 150 + 12 * sin(t * 3 + i));
    else g.save(), g.translate(x, y), g.rotate(t * 5 + i), (g.fillStyle = `rgba(255,246,226,${0.9 * k})`), g.fillRect(-11, -8, 22, 16), g.restore();
  }
}
/** One puff, from a head: `u` since it left; `cote`: -1 from the left. */
export function bouffee(g: G, u: number, cote: number, x: number, y: number) {
  if (u < 0 || u > 0.7) return;
  const k = 1 - u / 0.7;
  for (let i = 0; i < 9; i++) { const v = clamp(u * 2.4 - i * 0.05); if (v <= 0) continue; rond(g, `rgba(232,244,255,${0.42 * k})`, lerp(800 + cote * 640, x, smooth(v)) + 20 * sin(i * 3), lerp(700, y, v) + 34 * sin(i * 1.9 + v * 5), 18 + 34 * v); }
}
/** The small picture of each. */
export function signe(g: G, e: Evt, x: number, y: number, r: number, t: number) {
  g.save(), g.translate(x, y), g.scale(r / 100, r / 100), (g.lineCap = g.lineJoin = "round");
  rond(g, INK, 5, 8, 104), rond(g, "#fff6e2", 0, 0, 104), rond(g, EVTS[e].c, 0, 0, 94), g.beginPath(), g.arc(0, 0, 94, 0, 7), g.clip(), rond(g, "rgba(255,255,255,.16)", -30, -46, 96, 60);
  const piece = (px: number, py: number, q: number) => (rond(g, "#8a5d1a", px, py + 5, q, q * 0.55), rond(g, "#ffd35a", px, py, q, q * 0.55), rond(g, "#e2b04a", px, py, q * 0.72, q * 0.38));
  const joue = (px: number, py: number, s: number) => (rond(g, "#ffc9a0", px, py, 40), rond(g, "#ff8f7a", px + 14 * s, py + 14, 13, 9), rond(g, "#7a2f3a", px + 38 * s, py + 12, 8, 10), rond(g, INK, px + 10 * s, py - 10, 5, 7));
  const air = (px: number, py: number, L: number, w = 8) => { g.strokeStyle = "#eaf7ff", (g.lineWidth = w), g.beginPath(), g.moveTo(px, py), g.bezierCurveTo(px + L * 0.4, py - 16, px + L * 0.6, py + 16, px + L, py + 5 * sin(t * 6)), g.stroke(); };
  if (e === "vent") air(-70, -34, 120), air(-50, 0, 124, 11), air(-74, 36, 110), g.save(), g.translate(44, -44 + 8 * sin(t * 4)), g.rotate(t * 2), (g.fillStyle = "#ffe36b"), g.fillRect(-13, -10, 26, 20), g.restore();
  else if (e === "souffle") joue(-40, 6, 1), air(12, 0, 64), air(14, 24, 50, 6), air(12, -22, 46, 6);
  else if (e === "miroir") for (const s of [-1, 1]) { g.fillStyle = s < 0 ? "#fff6e2" : "#ffe36b"; g.beginPath(), g.moveTo(s * 78, s * 24), g.lineTo(s * 34, s * 24 - 34), g.lineTo(s * 34, s * 24 - 14), g.lineTo(-s * 50, s * 24 - 14), g.lineTo(-s * 50, s * 24 + 14), g.lineTo(s * 34, s * 24 + 14), g.lineTo(s * 34, s * 24 + 34), g.fill(); }
  else if (e === "mouche") mouche(g, 4 * sin(t * 3), 4, 3, -PI / 2 + 0.2 * sin(t * 4), t, true);
  else if (e === "poudre") { for (let i = 0; i < 26; i++) rond(g, "#1a1218", -76 + i * 5, 34 - 40 * sin(i * 0.12) + 4 * sin(i * 5), 7, 5); const q = 0.7 + 0.3 * sin(t * 20); rond(g, "#ffb347", 54, 26, 24 * q), rond(g, "#fff2b0", 54, 26, 12 * q); for (let i = 0; i < 6; i++) trait(g, "#ffe39a", 5, 54 + 26 * cos(i + t * 3), 26 + 26 * sin(i + t * 3), 54 + 40 * cos(i + t * 3), 26 + 40 * sin(i + t * 3)); }
  else if (e === "mains") for (const s of [-1, 1]) { g.save(), g.translate(s * 34, s * 8), g.rotate(s * -0.35 + 0.06 * sin(t * 4)), g.scale(s, 1), rond(g, "#ffc9a0", 0, 14, 25, 28); for (let i = 0; i < 4; i++) trait(g, "#ffc9a0", 12, -17 + i * 12, 0, -21 + i * 14, -38 + 7 * Math.abs(i - 1.5)); trait(g, "#ffc9a0", 13, -20, 20, -42, 4), g.restore(); }
  else if (e === "pari") piece(0, 40, 56), write(g, "?", 0, -26 + 5 * sin(t * 4), { size: 104, color: "#fff6e2" });
  else if (e === "pattes") pattes(g, 0, 14, 62, t, 1, 1), piece(0, 4, 66), rond(g, "#fff", -16, -8, 11, 12), rond(g, "#fff", 14, -8, 11, 12), rond(g, INK, -12, -7, 5), rond(g, INK, 18, -7, 5);
  else if (e === "eternue") { rond(g, "#ff85a6", -30, -16, 44), rond(g, "#fff0d8", 14, 0, 30, 19, 0.3), rond(g, INK, 38, 12, 12, 9, 0.6), trait(g, INK, 7, -34, -28, -14, -22); for (let i = 0; i < 8; i++) { const v = (t * 1.4 + i / 8) % 1; rond(g, "#d9f3ff", 44 + 50 * v, 18 + (i - 3.5) * 13 * v, 6, 8); } }
  else if (e === "glacon") glace(g, 0, 26, 1.35, 0, t);
  else if (e === "fugue") { rond(g, "rgba(255,200,90,.5)", 0, 6, 52 + 4 * sin(t * 13)), rond(g, "#ffb347", 0, 6, 34), rond(g, "#fff2b0", 0, 6, 20); for (const s of [-1, 1]) trait(g, "#fff2b0", 8, s * 16, 40, s * 16 + 14 * sin(t * 12 + s), 66); trait(g, "#fff6e2", 6, -76, -8, -52, -8), trait(g, "#fff6e2", 6, -84, 14, -54, 14); }
  else { g.rotate(-0.5), pave(g, "#e9b487", -72, -26, 144, 52, 26), pave(g, "#f8e4d0", -24, -26, 48, 52, 6); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) rond(g, "rgba(120,60,30,.4)", s * (42 + (i % 2) * 14), i < 2 ? -9 : 9, 3); }
  g.restore();
}
/** Two seconds, across everything. */
export function annonce(g: G, e: Evt, u: number, t: number) {
  const L = 2.1; if (u < 0 || u > L) return;
  const k = smooth(clamp(u * 4)) * (1 - smooth(clamp((u - L + 0.3) / 0.3))), q = back(clamp(u * 2.6 - 0.2)), d = EVTS[e];
  g.save(), (g.fillStyle = `rgba(12,5,14,${0.55 * k})`), g.fillRect(0, 0, 1600, 900);
  g.translate(800, 440), g.rotate(-0.035), g.scale(1, max(0.001, k));
  g.fillStyle = "#fff6e2", g.fillRect(-1000, -138, 2000, 276), (g.fillStyle = d.c), g.fillRect(-1000, -126, 2000, 252), (g.fillStyle = "rgba(255,255,255,.1)");
  for (let i = -8; i < 9; i++) { const x = i * 130 + ((t * 60) % 130); g.beginPath(), g.moveTo(x, -126), g.lineTo(x + 54, -126), g.lineTo(x - 30, 126), g.lineTo(x - 84, 126), g.fill(); }
  if (q > 0.01) signe(g, e, -470, 0, 150 * q * (1 + 0.05 * exp(-u * 2) * sin(u * 30)), t);
  const glisse = 260 * (1 - smooth(clamp(u * 3 - 0.3)));
  write(g, d.mot, 150 + glisse, -26, { size: 96, w: 900, rows: 1, color: "#fff6e2", shade: "rgba(0,0,0,.45)" }), write(g, d.dit, 150 + glisse * 1.5, 62, { size: 44, w: 900, rows: 1, color: "#ffe9a8", family: "'Archivo Variable', sans-serif", weight: 700 });
  g.restore();
}
/** What still holds, under the pot. */
export const rappel = (g: G, e: Evt, u: number, t: number) => { const k = back(clamp(u * 2.2)); if (k <= 0) return; g.save(), g.translate(1384, 440), g.scale(k, k), pave(g, "rgba(18,8,20,.82)", -168, -38, 336, 76, 38), signe(g, e, -130, 0, 44, t), write(g, EVTS[e].mot, 30, 2, { size: 31, w: 236, rows: 1, color: "#fff6e2" }), g.restore(); };
