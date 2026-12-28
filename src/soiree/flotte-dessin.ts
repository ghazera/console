// « Tous au fond », as it is drawn: a sea in a wooden frame, boats seen from above, and a comic strip each time something falls.
import { colle, cuit, eclats, etoile, bouffee, mot, pouf, type Cliche } from "./encrage";
import { LONG, N, type Coup, type Navire } from "./flotte";
import { cou_, ENCRE, plein, teinte } from "./pantins";
import { abs, back, box, clamp, cos, disc, floor, lerp, max, min, PI, sin, smooth, TAU, write, type G } from "./pinceau";
import type { Mode } from "./textes";
import { pave, rond, toileDe, trait } from "./traits";

/** The three seas: water, light, deep, foam, sky above, sky below, frame, its shade. */
export const EAUX: Record<Mode, { o: [string, string, string, string]; ciel: [string, string]; bois: [string, string]; loin: string }> = {
  verre: { o: ["#f3a62b", "#ffc552", "#d9831a", "#fff4d6"], ciel: ["#ff7f6e", "#ffd18a"], bois: ["#8a4a26", "#b06a38"], loin: "#c25a5a" },
  nuage: { o: ["#6d55cf", "#8f79ec", "#4d399f", "#e9defe"], ciel: ["#241452", "#7a4bb8"], bois: ["#33254f", "#54407c"], loin: "#3c2873" },
  eau: { o: ["#2ba9e6", "#63cdf8", "#1a82c4", "#ffffff"], ciel: ["#bfeefc", "#eefcff"], bois: ["#d7e6ee", "#f6fbff"], loin: "#8fd6ea" },
};
export const NOMS_B: Record<Navire, string> = { pedalo: "Pédalo", sous: "Sous-marin", yacht: "Yacht", cargo: "Cargo" };
/** Yours, theirs, his: the hull says whose it is. */
export type Peau = 0 | 1 | 2;
const PEAUX: [string, string][] = [["#ff5d8f", "#c2265e"], ["#35b6ff", "#1c6fa0"], ["#ff9a3d", "#c25a1c"]];

// --- Seen from the side ---------------------------------------------------------------------------------------------------
/** Where the captain's head comes out. */
export const HUBLOT: Record<Navire, [number, number, number]> = { pedalo: [-14, -44, 25], sous: [-6, -92, 22], yacht: [-62, -66, 24], cargo: [-112, -112, 22] };
function profil(g: G, k: Navire, [c, f]: [string, string], casse: boolean) {
  if (k === "pedalo") {
    // Half swan, half bench.
    cou_(g, () => { g.moveTo(-92, -22), g.quadraticCurveTo(-98, 26, -58, 34), g.lineTo(62, 34), g.quadraticCurveTo(104, 26, 98, -20), g.quadraticCurveTo(0, 2, -92, -22); }, "#fffaf0");
    pave(g, c, -84, 6, 172, 13, 6), cou_(g, () => { g.moveTo(-94, -20), g.quadraticCurveTo(-134, -62, -98, -74), g.quadraticCurveTo(-92, -46, -58, -16); }, "#fffaf0");
    g.beginPath(), g.moveTo(74, -10), g.bezierCurveTo(126, -30, 78, -76, 92, -104), (g.lineWidth = 34), (g.strokeStyle = ENCRE), g.stroke(), (g.lineWidth = 27), (g.strokeStyle = "#fffaf0"), g.stroke();
    cou_(g, () => { g.moveTo(112, -118), g.lineTo(156, -106), g.lineTo(114, -94); }, "#ff9a2e"), cou_(g, () => g.ellipse(98, -112, 25, 22, 0, 0, TAU), "#fffaf0"), rond(g, ENCRE, 106, -115, 5.5), rond(g, "#fff", 108, -117, 2), trait(g, ENCRE, 4, 94, -127, 116, -122), rond(g, "rgba(255,120,150,.5)", 92, -103, 7, 5);
    cou_(g, () => g.arc(-62, 26, 25, PI, TAU), "#8b93a8"); for (let i = 1; i < 5; i++) trait(g, ENCRE, 3, -62, 25, -62 + 24 * cos(PI + (i / 5) * PI), 25 + 24 * sin(PI + (i / 5) * PI));
    trait(g, "#5a6378", 7, -44, -16, -48, -62, -34, -62), pave(g, f, -34, -26, 46, 16, 6);
  } else if (k === "sous") {
    cou_(g, () => { g.moveTo(-126, -20), g.lineTo(-160, -52), g.lineTo(-150, -8), g.lineTo(-160, 36), g.lineTo(-120, 8); }, f), cou_(g, () => g.ellipse(0, -6, 138, 50, 0, 0, TAU), c), g.save(), g.beginPath(), g.ellipse(0, -6, 136, 48, 0, 0, TAU), g.clip(), (g.fillStyle = "rgba(255,255,255,.26)"), disc(g, -10, -38, 120, 18), g.fill(), (g.fillStyle = f), g.fillRect(-140, 16, 290, 40), g.restore();
    // It has teeth, and thinks that is enough.
    cou_(g, () => { g.moveTo(128, 2), g.quadraticCurveTo(84, 34, 44, 14), g.quadraticCurveTo(88, 12, 134, -10); }, "#5a0f28"); g.fillStyle = "#fff"; for (let i = 0; i < 6; i++) g.beginPath(), g.moveTo(54 + i * 13, 13 - i * 2.4), g.lineTo(66 + i * 13, 11 - i * 2.4), g.lineTo(61 + i * 13, 24 - i * 2), g.fill();
    cou_(g, () => g.ellipse(88, -20, 14, 15, 0, 0, TAU), "#fff"), rond(g, ENCRE, 93, -18, 6), trait(g, ENCRE, 6, 72, -40, 104, -30);
    for (const x of [-84, -40, 4]) cou_(g, () => g.arc(x, -10, 14, 0, TAU), "#ffe58a"), rond(g, "#fff", x - 4, -14, 4);
    cou_(g, () => box(g, -44, -78, 66, 34, 10), c), trait(g, ENCRE, 13, 6, -76, 6, -122, 30, -122), trait(g, "#8b93a8", 6, 6, -76, 6, -122, 28, -122), rond(g, "#9adcff", 34, -122, 6);
  } else if (k === "yacht") {
    cou_(g, () => { g.moveTo(-138, -26), g.lineTo(160, -34), g.quadraticCurveTo(122, 34, 86, 38), g.lineTo(-116, 38), g.quadraticCurveTo(-142, 10, -138, -26); }, "#fffaf0"), g.save(), g.beginPath(), g.rect(-140, 6, 300, 16), g.clip(), cou_(g, () => { g.moveTo(-138, -26), g.lineTo(160, -34), g.quadraticCurveTo(122, 34, 86, 38), g.lineTo(-116, 38), g.quadraticCurveTo(-142, 10, -138, -26); }, c, 0), g.restore();
    cou_(g, () => { g.moveTo(-96, -28), g.lineTo(-88, -66), g.lineTo(40, -66), g.lineTo(78, -31); }, "#fff"), cou_(g, () => { g.moveTo(-20, -34), g.lineTo(-18, -56), g.lineTo(36, -56), g.lineTo(58, -34); }, "#27324f"), trait(g, "#6f86c0", 5, 0, -38, 12, -52), cou_(g, () => { g.moveTo(-34, -66), g.lineTo(-28, -92), g.lineTo(26, -92), g.lineTo(40, -66); }, "#fff"), pave(g, "#27324f", -20, -87, 42, 14, 4);
    trait(g, ENCRE, 5, -104, -28, -104, -118), cou_(g, () => { g.moveTo(-150, -102), g.quadraticCurveTo(-104, -156, -58, -102); }, c); g.fillStyle = "#fffaf0"; for (const x of [-134, -104, -76]) g.beginPath(), g.moveTo(-104, -128), g.lineTo(x - 8, -104), g.lineTo(x + 8, -104), g.fill();
    trait(g, ENCRE, 4, 0, -92, 0, -122), rond(g, f, 0, -124, 6), cou_(g, () => { g.moveTo(98, -34), g.lineTo(98, -52), g.lineTo(84, -70), g.lineTo(114, -70), g.lineTo(98, -52); }, "#ff8a3d", 4), rond(g, "#8fe06a", 110, -74, 6);
  } else {
    cou_(g, () => { g.moveTo(-178, -44), g.lineTo(-96, -40), g.lineTo(-88, -22), g.lineTo(120, -22), g.lineTo(130, -52), g.lineTo(196, -62), g.quadraticCurveTo(170, 26, 140, 42), g.lineTo(-154, 42), g.quadraticCurveTo(-180, 10, -178, -44); }, c), g.save(), g.beginPath(), g.rect(-190, 12, 390, 40), g.clip(), cou_(g, () => { g.moveTo(-176, 0), g.lineTo(186, 0), g.quadraticCurveTo(166, 30, 140, 40), g.lineTo(-153, 40), g.quadraticCurveTo(-174, 20, -176, 0); }, f, 0), g.restore();
    const col = ["#ffcf3f", "#2ec4a6", "#ff6a55", "#7a6ae0", "#ff9ac0", "#5cc9ff", "#8fce4a"]; [[-72, 0], [-14, 0], [44, 0], [-52, 1], [14, 1], [-20, 2]].forEach(([x, n], i) => { cou_(g, () => g.rect(x, -56 - n * 34, 56, 33), col[i]); for (let q = 1; q < 5; q++) trait(g, "rgba(30,8,40,.25)", 3, x + q * 11, -52 - n * 34, x + q * 11, -28 - n * 34); });
    cou_(g, () => g.rect(-162, -104, 58, 62), "#fffaf0"), pave(g, "#27324f", -154, -96, 42, 15, 3), cou_(g, () => g.rect(-150, -148, 26, 44), f), pave(g, "#fffaf0", -148, -138, 22, 9, 0);
    rond(g, ENCRE, 150, -20, 7), trait(g, ENCRE, 5, 150, -16, 150, 6, 141, 0), trait(g, ENCRE, 5, 150, 6, 159, 0);
  }
  if (!casse) return;
  // What is left of it: a hole, a board nailed over the wrong place, a plaster.
  const [x, y] = { pedalo: [22, 14], sous: [-60, 8], yacht: [4, 8], cargo: [40, 6] }[k];
  g.save(), g.translate(x, y), etoile(g, 0, 0, 27, "#2a0f22", 0.3, 8, 0.58, 0), g.rotate(-0.35), cou_(g, () => box(g, -36, -22, 60, 13, 3), "#c98a4a"), cou_(g, () => box(g, -20, 6, 60, 13, 3), "#c98a4a"), rond(g, ENCRE, -30, -16, 2.5), rond(g, ENCRE, 32, 12, 2.5), g.restore();
}
export const flanc = (k: Navire, p: Peau): Cliche => cuit(`fl.${k}.${p}`, 420, 240, 208, 172, 1, 2, (g, i) => profil(g, k, PEAUX[p], !!i), 5, 0.2);

// --- Seen from above ------------------------------------------------------------------------------------------------------
/** One square is 100. Its bow is on the right. */
function dessus(g: G, k: Navire, [c, f]: [string, string]) {
  const L = LONG[k] * 100, h = 33, pont = (r: number, col: string) => { g.moveTo(14 + r, 50 - h + r), g.lineTo(L - 62, 50 - h + r), g.quadraticCurveTo(L - 12 - r, 50 - h + r + 4, L - 7 - r * 1.4, 50), g.quadraticCurveTo(L - 12 - r, 50 + h - r - 4, L - 62, 50 + h - r), g.lineTo(14 + r, 50 + h - r), g.quadraticCurveTo(4 + r, 50, 14 + r, 50 - h + r), void col; };
  if (k === "sous") {
    cou_(g, () => { g.moveTo(26, 50), g.lineTo(4, 22), g.lineTo(26, 34), g.lineTo(26, 66), g.lineTo(4, 78); }, f), cou_(g, () => g.ellipse(L / 2 + 8, 50, L / 2 - 18, 31, 0, 0, TAU), c), rond(g, "rgba(255,255,255,.28)", L / 2, 36, L / 2 - 50, 8), cou_(g, () => g.ellipse(L / 2 - 10, 50, 36, 19, 0, 0, TAU), f), cou_(g, () => g.arc(L / 2 + 2, 50, 9, 0, TAU), "#ffe58a");
    for (const y of [26, 74]) cou_(g, () => g.ellipse(L - 52, y, 11, 8, 0, 0, TAU), "#fff"), rond(g, ENCRE, L - 48, y, 4);
    return;
  }
  cou_(g, () => pont(0, c), k === "cargo" ? c : "#fffaf0"), cou_(g, () => pont(9, c), k === "cargo" ? "#b06a4a" : k === "yacht" ? "#e0a468" : c, 3);
  if (k === "pedalo") {
    for (const y of [36, 64]) cou_(g, () => box(g, 52, y - 11, 34, 22, 7), f, 3);
    cou_(g, () => g.ellipse(150, 50, 21, 17, 0, 0, TAU), "#fffaf0"), cou_(g, () => { g.moveTo(168, 42), g.lineTo(196, 50), g.lineTo(168, 58); }, "#ff9a2e", 3); for (const y of [42, 58]) rond(g, ENCRE, 158, y, 3.4);
    for (const y of [22, 78]) pave(g, "#8b93a8", 20, y - 5, 26, 10, 3);
  } else if (k === "yacht") {
    cou_(g, () => box(g, 92, 30, 106, 40, 12), "#fff"), pave(g, "#27324f", 168, 34, 20, 32, 7), cou_(g, () => g.arc(52, 50, 24, 0, TAU), c, 3); g.fillStyle = "#fffaf0"; for (let i = 0; i < 3; i++) g.beginPath(), g.moveTo(52, 50), g.arc(52, 50, 22, i * 2.09, i * 2.09 + 1.05), g.fill();
    cou_(g, () => g.ellipse(226, 50, 13, 10, 0, 0, TAU), "#6fd0f0", 3);
  } else {
    const col = ["#ffcf3f", "#2ec4a6", "#ff6a55", "#7a6ae0", "#ff9ac0", "#5cc9ff"];
    for (let i = 0; i < 6; i++) cou_(g, () => g.rect(104 + (i % 3) * 66, i < 3 ? 27 : 51, 62, 22), col[i], 3);
    cou_(g, () => box(g, 32, 28, 50, 44, 6), "#fffaf0", 3), pave(g, "#27324f", 66, 33, 10, 34, 3), cou_(g, () => g.arc(48, 50, 9, 0, TAU), f, 3);
  }
}
export const vuDeHaut = (k: Navire, p: Peau, R = 0.8): Cliche => cuit(`de.${k}.${p}.${R}`, LONG[k] * 100 + 24, 124, 12, 12, R, 1, (g) => dessus(g, k, PEAUX[p]), 5, 0.16);
/** Lying in its squares, `c` wide each. */
export function couche(g: G, k: Navire, p: Peau, x: number, y: number, c: number, v: boolean, R = 0.8) {
  g.save(), g.translate(x, y), v && (g.translate(c, 0), g.rotate(PI / 2)), colle(g, vuDeHaut(k, p, R), 0, 0, 0, c / 100), g.restore();
}
// --- The sea in its frame -------------------------------------------------------------------------------------------------
export const BORD = 38;
/** `c`: how wide a square is; the frame is `b` thick. */
export function bassin(mode: Mode, c: number, b: number, lettres = true): HTMLCanvasElement {
  const E = EAUX[mode], l = c * N, W = l + b * 2;
  return toileDe(Math.ceil(W + 16), Math.ceil(W + 18), (g) => {
    g.translate(4, 4), pave(g, "rgba(20,4,30,.35)", 6, 10, W, W, 26), pave(g, ENCRE, -4, -4, W + 8, W + 8, 28), pave(g, E.bois[0], 0, 0, W, W, 24), g.save(), box(g, 0, 0, W, W, 24), g.clip();
    (g.fillStyle = E.bois[1]); for (let i = 0; i < 9; i++) g.fillRect(0, i * (W / 9) + 3, W, W / 9 - 6);
    g.restore(), pave(g, ENCRE, b - 5, b - 5, l + 10, l + 10, 12), g.save(), box(g, b, b, l, l, 8), g.clip(), g.translate(b, b), (g.fillStyle = E.o[0]), g.fillRect(0, 0, l, l);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) (x + y) % 2 && ((g.fillStyle = E.o[1]), (g.globalAlpha = 0.34), g.fillRect(x * c, y * c, c, c), (g.globalAlpha = 1));
    (g.strokeStyle = E.o[2]), (g.lineWidth = max(2, c * 0.045)), (g.lineCap = "round");
    for (let i = 0; i < 46; i++) { const x = ((i * 137.5) % l), y = ((i * 89.3 + 17) % l), r = c * 0.13; g.beginPath(), g.arc(x, y, r, PI * 1.12, PI * 1.88), g.arc(x + r * 1.75, y, r, PI * 1.12, PI * 1.88), (g.globalAlpha = 0.5), g.stroke(), (g.globalAlpha = 1); }
    // Foam along the edge.
    (g.fillStyle = E.o[3]); for (let i = 0; i < 40; i++) { const u = (i / 40) * l; for (const [x, y] of [[u, 0], [u, l], [0, u], [l, u]]) disc(g, x, y, c * (0.09 + 0.05 * sin(i * 2.3))), g.fill(); }
    (g.strokeStyle = E.o[3]), (g.globalAlpha = 0.5), (g.lineWidth = max(1.5, c * 0.025)), g.setLineDash([c * 0.12, c * 0.1]);
    for (let i = 1; i < N; i++) g.beginPath(), g.moveTo(i * c, 0), g.lineTo(i * c, l), g.moveTo(0, i * c), g.lineTo(l, i * c), g.stroke();
    g.restore();
    if (lettres) for (let i = 0; i < N; i++) write(g, "ABCDEF"[i], b + (i + 0.5) * c, b / 2, { size: b * 0.66, color: mode === "eau" ? "#3a6a86" : "#ffe9c4" }), write(g, String(i + 1), b / 2, b + (i + 0.5) * c, { size: b * 0.66, color: mode === "eau" ? "#3a6a86" : "#ffe9c4" });
  });
}
// --- What is known of a square --------------------------------------------------------------------------------------------
const marque = (n: number, R: number) => cuit(`ma.${n}.${R}`, 100, 100, 50, 50, R, n === 2 ? 4 : 1, (g, i) => {
  if (n === 1) { (g.strokeStyle = "#fff"), (g.lineCap = "round"), (g.lineWidth = 9); for (let q = 0; q < 3; q++) g.beginPath(), g.arc(0, 4, 23, q * 2.09 + 0.3, q * 2.09 + 1.75), g.stroke(); rond(g, "#fff", 0, 4, 7); }
  else if (n === 2) { etoile(g, 0, 18, 27, "#3a1024", 0.2, 8, 0.6, 0); const s = sin(i * 1.57); cou_(g, () => { g.moveTo(-23, 16), g.quadraticCurveTo(-32, -8, -15, -20), g.quadraticCurveTo(-12, -8, -7, -8), g.quadraticCurveTo(-11, -32, 5 + 5 * s, -42), g.quadraticCurveTo(4, -22, 14, -16), g.quadraticCurveTo(19, -20, 18 - 4 * s, -28), g.quadraticCurveTo(33, -8, 23, 16), g.quadraticCurveTo(0, 29, -23, 16); }, "#ff5a2a", 0), cou_(g, () => { g.moveTo(-12, 17), g.quadraticCurveTo(-15, 2, -4, -6), g.quadraticCurveTo(0, -18 - 5 * s, 4, -20), g.quadraticCurveTo(5, -8, 12, 0), g.quadraticCurveTo(16, 10, 11, 17), g.quadraticCurveTo(0, 23, -12, 17); }, "#ffd23f", 0); }
  else if (n === 4) (g.strokeStyle = "rgba(255,255,255,.85)"), (g.lineWidth = 7), g.setLineDash([11, 10]), disc(g, 0, 2, 24), g.stroke(), g.setLineDash([]), write(g, "?", 0, 4, { size: 40, color: "#fff" });
  else { // A gull has been there.
    g.fillStyle = "#fffdf2"; for (const [x, y, r, q] of [[0, 4, 21, 18], [-19, 13, 9, 8], [18, 16, 8, 9], [12, -16, 8, 9], [-13, -14, 6, 7], [2, 28, 5, 8]]) disc(g, x, y, r, q), g.fill(); write(g, "!", 0, 5, { size: 42, color: "#e0244f" });
  }
}, 4.5, 0);
export function marques(g: G, m: number[], x: number, y: number, c: number, t: number, R = 0.9, quand?: (i: number) => number) {
  m.forEach((n, i) => {
    if (!n || n === 3) return;
    const u = quand ? back(clamp((t - quand(i)) * 4)) : 1, X = x + ((i % N) + 0.5) * c, Y = y + (floor(i / N) + 0.5) * c;
    if (u > 0.02) colle(g, marque(n, R), n === 2 ? floor(t * 9 + i) % 4 : 0, X, Y + (n === 1 ? 1.5 * sin(t * 2 + i) : 0), (c / 100) * u * (n === 2 ? 1.08 : n === 5 ? 1 : 0.82));
  });
}
/** On the bottom: its shape, darker, and bubbles. */
export function epave(g: G, k: Navire, p: Peau, x: number, y: number, c: number, v: boolean, t: number, R = 0.8) {
  g.save(), (g.globalAlpha = 0.5), couche(g, k, p, x, y, c, v, R), (g.globalAlpha = 1), g.restore();
  const n = LONG[k], cx = x + (v ? 0.5 : n / 2) * c, cy = y + (v ? n / 2 : 0.5) * c;
  for (let i = 0; i < n * 2; i++) { const u = (t * 0.5 + i * 0.37) % 1, a = (i + 0.5) / (n * 2) - 0.5; (g.globalAlpha = 0.8 * (1 - u)), (g.strokeStyle = "#fff"), (g.lineWidth = c * 0.03), disc(g, cx + (v ? 0 : a * n * c) + c * 0.1 * sin(t * 2 + i), cy + (v ? a * n * c : 0) - c * 0.3 * u, c * (0.05 + 0.05 * u)), g.stroke(); }
  (g.globalAlpha = 1), colle(g, cuit(`cr.${R}`, 100, 100, 50, 50, R, 1, crane, 5, 0.12), 0, cx, cy, c / 110);
}
const crane = (g: G) => { trait(g, "#fff6e0", 10, -30, 22, 30, -4), trait(g, "#fff6e0", 10, 30, 22, -30, -4); for (const [x, y] of [[-32, 24], [32, 24], [-32, -6], [32, -6]]) rond(g, "#fff6e0", x, y, 7); rond(g, "#fff6e0", 0, -8, 24, 22), pave(g, "#fff6e0", -12, 6, 24, 15, 5); for (const s of [-1, 1]) rond(g, ENCRE, s * 9, -8, 7, 8); trait(g, ENCRE, 3, -4, 13, -4, 21), trait(g, ENCRE, 3, 4, 13, 4, 21); };
export const caisse = (g: G, x: number, y: number, k: number, t: number) => { g.save(), g.translate(x, y + 3 * sin(t * 2.4)), g.rotate(0.09 * sin(t * 1.7)), colle(g, cuit("cai", 100, 100, 50, 50, 1, 1, (o) => { pave(o, "#c98a4a", -32, -32, 64, 64, 6), trait(o, "#8a5426", 9, -28, 28, 28, -28), (o.strokeStyle = "#8a5426"), (o.lineWidth = 9), o.strokeRect(-28, -28, 56, 56), write(o, "?", 0, 3, { size: 58, color: "#fff6e2", shade: ENCRE }); }, 5, 0.18), 0, 0, 0, k), g.restore(); };
/** How many are in there, all around. */
export function compte(g: G, x: number, y: number, n: number, c: number, t: number) {
  g.save(), g.setLineDash([c * 0.14, c * 0.1]), (g.lineDashOffset = -t * 14), (g.lineWidth = c * 0.05), (g.strokeStyle = "#fff"), box(g, x - 1.44 * c, y - 1.44 * c, 2.88 * c, 2.88 * c, c * 0.3), g.stroke(), g.restore(), rond(g, ENCRE, x + 1.32 * c, y - 1.32 * c, c * 0.31), rond(g, "#ffe36b", x + 1.32 * c, y - 1.32 * c, c * 0.25), write(g, String(n), x + 1.32 * c, y - 1.3 * c, { size: c * 0.38, color: ENCRE });
}
/** A cap, on whoever commands. */
export function casquette(g: G, x: number, y: number, r: number) { colle(g, cuit("cap", 220, 130, 110, 96, 0.9, 1, (o) => { cou_(o, () => { o.moveTo(-74, -22), o.quadraticCurveTo(-92, -74, 0, -78), o.quadraticCurveTo(92, -74, 74, -22); }, "#fffdf6"), cou_(o, () => { o.moveTo(-70, -30), o.quadraticCurveTo(0, -12, 70, -30), o.lineTo(70, -8), o.quadraticCurveTo(0, 10, -70, -8); }, "#27324f"), cou_(o, () => { o.moveTo(-60, -2), o.quadraticCurveTo(0, 14, 60, -2), o.quadraticCurveTo(56, 24, 0, 24), o.quadraticCurveTo(-56, 24, -60, -2); }, "#141a2c"), rond(o, "#ffcf3f", 0, -30, 13), trait(o, "#a8651a", 3, 0, -38, 0, -23), trait(o, "#a8651a", 3, -7, -28, 0, -22, 7, -28); }, 5, 0.12), 0, x, y - r * 0.72, r / 92); }

// --- The strip ------------------------------------------------------------------------------------------------------------
/** A picture in the strip: 760 × 470, the water line at 300. */
export const PW = 760, PH = 470, LIGNE = 292;
const fonds = new Map<Mode, HTMLCanvasElement>(), vagues = new Map<string, HTMLCanvasElement>();
const fondDe = (m: Mode) => { let c = fonds.get(m); if (!c) fonds.set(m, (c = toileDe(PW + 40, PH, (g) => {
  const E = EAUX[m], l = g.createLinearGradient(0, 0, 0, LIGNE); l.addColorStop(0, E.ciel[0]), l.addColorStop(1, E.ciel[1]), (g.fillStyle = l), g.fillRect(0, 0, PW + 40, PH);
  if (m === "eau") { (g.strokeStyle = "rgba(90,170,200,.35)"), (g.lineWidth = 4); for (let x = 0; x < PW + 40; x += 74) g.beginPath(), g.moveTo(x, 0), g.lineTo(x, LIGNE), g.stroke(); for (let y = 30; y < LIGNE; y += 74) g.beginPath(), g.moveTo(0, y), g.lineTo(PW + 40, y), g.stroke(); cou_(g, () => { g.moveTo(560, -10), g.lineTo(560, 58), g.quadraticCurveTo(560, 96, 606, 96), g.lineTo(640, 96), g.lineTo(640, 132), g.lineTo(676, 132), g.lineTo(676, 60), g.lineTo(604, 60), g.lineTo(604, -10); }, "#c3d3de", 6); }
  else { if (m === "verre") rond(g, "#fff0b8", 580, 210, 74); else (g.fillStyle = "#f4e9ff"), g.beginPath(), g.arc(580, 92, 50, 0.55, 5.05), g.arc(604, 78, 43, 4.55, 1.05, true), g.fill(); if (m === "nuage") { (g.fillStyle = "#fff"); for (let i = 0; i < 34; i++) disc(g, (i * 151) % 800, (i * 67) % 210, 1.5 + (i % 3)), g.fill(); } else { (g.fillStyle = "rgba(255,255,255,.2)"); for (let i = 0; i < 12; i++) { const a = PI + (i / 12) * PI; g.beginPath(), g.moveTo(580, 210), g.lineTo(580 + 700 * cos(a), 210 + 700 * sin(a)), g.lineTo(580 + 700 * cos(a + 0.12), 210 + 700 * sin(a + 0.12)), g.fill(); } } }
  // An island nobody asked for.
  if (m !== "eau") cou_(g, () => { g.moveTo(60, LIGNE), g.quadraticCurveTo(100, 226, 160, 236), g.quadraticCurveTo(214, 220, 268, LIGNE); }, E.loin, 5), g.beginPath(), g.moveTo(150, 240), g.quadraticCurveTo(152, 190, 176, 160), (g.lineWidth = 15), (g.strokeStyle = ENCRE), g.stroke(), (g.lineWidth = 7), (g.strokeStyle = teinte(E.loin, -0.3)), g.stroke(), [0, 1, 2, 3, 4].forEach((i) => cou_(g, () => { const a = 0.3 + i * 0.62 + PI; g.moveTo(176, 160), g.quadraticCurveTo(176 + 34 * cos(a) + 6, 160 + 34 * sin(a) - 12, 176 + 62 * cos(a), 168 + 44 * sin(a) + 20); }, m === "nuage" ? "#4fa07a" : "#3f8a5a", 4));
  (g.fillStyle = "rgba(255,255,255,.75)"); for (const [x, y, r] of [[330, 70, 30], [364, 58, 38], [402, 72, 28], [60, 110, 22], [86, 102, 28], [114, 112, 20]]) disc(g, x, y, r, r * 0.62), g.fill();
}))); return c; };
/** One row of waves, wider than the picture by one of them: it slides. */
const LV = 190, vagueDe = (m: Mode, n: number) => { const cle = m + n; let c = vagues.get(cle); if (!c) vagues.set(cle, (c = toileDe(PW + LV * 2, 230, (g) => {
  const E = EAUX[m], trace = (dy: number) => { g.beginPath(), g.moveTo(-20, 240); for (let x = -20; x <= PW + LV * 2 + 20; x += 6) { const u = (((x % LV) + LV) % LV) / LV; g.lineTo(x, 34 + dy - 22 * (1 - abs(sin(u * PI + n)) ** 0.75)); } g.lineTo(PW + LV * 2 + 20, 240), g.closePath(); };
  trace(0), plein(g, [E.o[2], E.o[0], E.o[1]][n], 6), trace(13), (g.globalAlpha = 0.55), plein(g, E.o[3], 0), (g.globalAlpha = 1), trace(21), plein(g, [E.o[2], E.o[0], E.o[1]][n], 0);
}))); return c; };
const houle = (g: G, m: Mode, n: number, y: number, x: number) => g.drawImage(vagueDe(m, n), -(((x % LV) + LV) % LV), y);
const colonne = (m: Mode) => cuit(`col.${m}`, 260, 340, 130, 326, 0.9, 6, (g, i) => {
  // Water goes up, hesitates, and comes down again.
  const E = EAUX[m], u = i / 5, h = 290 * sin(PI * (0.16 + 0.72 * u)), w = 34 + 44 * u;
  cou_(g, () => { g.moveTo(-w - 20, 0), g.quadraticCurveTo(-w * 0.5, -h * 0.35, -w * 0.72, -h * 0.8), g.quadraticCurveTo(-w * 0.3, -h * 0.68, 0, -h), g.quadraticCurveTo(w * 0.3, -h * 0.68, w * 0.76, -h * 0.84), g.quadraticCurveTo(w * 0.5, -h * 0.35, w + 20, 0), g.quadraticCurveTo(0, 22, -w - 20, 0); }, E.o[1], 0), cou_(g, () => { g.moveTo(-w * 0.4, -6), g.quadraticCurveTo(-w * 0.2, -h * 0.4, -w * 0.3, -h * 0.6), g.quadraticCurveTo(0, -h * 0.5, w * 0.32, -h * 0.62), g.quadraticCurveTo(w * 0.2, -h * 0.3, w * 0.44, -6); }, E.o[3], 0);
  for (let q = 0; q < 7; q++) { const a = -PI / 2 + (q - 3) * 0.32, r = h * (0.72 + 0.32 * u + 0.08 * sin(q * 2)); rond(g, q % 2 ? E.o[3] : E.o[1], r * 0.62 * cos(a), min(-8, r * sin(a) + 90 * u * u), 9 - 3 * u); }
}, 5, 0.1);
/** What comes up when nothing was there. */
const BETISES: ((g: G) => void)[] = [
  (g) => { cou_(g, () => { g.moveTo(-14, -34), g.lineTo(16, -34), g.lineTo(18, 6), g.quadraticCurveTo(48, 10, 44, 30), g.lineTo(-18, 30), g.quadraticCurveTo(-22, 0, -14, -34); }, "#8a5a34"), pave(g, "#5a3820", -20, 24, 66, 9, 4), trait(g, "#fff6e2", 4, 0, -20, 14, -14), trait(g, "#fff6e2", 4, 0, -8, 15, -2); },
  (g) => { cou_(g, () => { g.moveTo(-34, 0), g.lineTo(-58, -20), g.lineTo(-54, 20); }, "#ff8a3d"), cou_(g, () => g.ellipse(0, 0, 40, 25, 0, 0, TAU), "#ffb03f"), rond(g, "#fff", 18, -7, 10), rond(g, ENCRE, 21, -6, 4.5), trait(g, ENCRE, 4, 26, 10, 38, 7); },
  (g) => { cou_(g, () => g.ellipse(0, 12, 36, 24, 0, 0, TAU), "#ffd23f"), cou_(g, () => g.arc(20, -16, 20, 0, TAU), "#ffd23f"), cou_(g, () => { g.moveTo(36, -20), g.lineTo(58, -12), g.lineTo(36, -6); }, "#ff8a2e"), rond(g, ENCRE, 24, -20, 4); },
  (g) => { g.save(), g.rotate(0.5), cou_(g, () => { g.moveTo(-13, 40), g.lineTo(-13, -10), g.quadraticCurveTo(-6, -20, -6, -42), g.lineTo(6, -42), g.quadraticCurveTo(6, -20, 13, -10), g.lineTo(13, 40); }, "#3f8a4a"), pave(g, "#fff6e2", -12, 2, 24, 20, 2), g.restore(); },
  (g) => { cou_(g, () => { g.moveTo(-30, -20), g.lineTo(30, -20), g.lineTo(26, 2), g.quadraticCurveTo(12, 6, 6, 26), g.lineTo(-6, 26), g.quadraticCurveTo(-12, 6, -26, 2); }, "#fffaf0"); g.fillStyle = "#ff5d8f"; for (const [x, y] of [[-16, -10], [4, -8], [18, -12], [0, 8]]) disc(g, x, y, 4), g.fill(); },
];
const betise = (i: number) => cuit(`bt.${i % BETISES.length}`, 140, 110, 66, 56, 1, 1, BETISES[i % BETISES.length], 5, 0.14);
export const obus = () => cuit("obus", 110, 60, 60, 30, 1, 1, (g) => { cou_(g, () => { g.moveTo(-34, -15), g.lineTo(8, -15), g.quadraticCurveTo(36, -12, 40, 0), g.quadraticCurveTo(36, 12, 8, 15), g.lineTo(-34, 15); }, "#3a3f55"), pave(g, "#ffcf3f", -30, -15, 9, 30, 0), rond(g, "#fff", 12, -5, 6), rond(g, "#fff", 12, 6, 6), rond(g, ENCRE, 14, -5, 2.6), rond(g, ENCRE, 14, 6, 2.6); }, 4.5, 0.14);
export const poisson = () => cuit("torp", 170, 70, 96, 34, 1, 1, (g) => { cou_(g, () => { g.moveTo(-54, 0), g.lineTo(-82, -24), g.lineTo(-72, 0), g.lineTo(-82, 24); }, "#c2265e"), cou_(g, () => { g.moveTo(-58, -17), g.lineTo(30, -17), g.quadraticCurveTo(62, -14, 64, 0), g.quadraticCurveTo(62, 14, 30, 17), g.lineTo(-58, 17); }, "#ffcf3f"), pave(g, "#e0244f", -22, -17, 13, 34, 0), cou_(g, () => g.arc(34, -4, 8.5, 0, TAU), "#fff", 3), rond(g, ENCRE, 37, -3, 4), trait(g, ENCRE, 4, 24, -17, 42, -12), trait(g, ENCRE, 3, 44, 9, 58, 5); }, 4.5, 0.16);
/** Something very large, that had been asleep. */
export const bete = (m: Mode) => cuit(`be.${m}`, 420, 430, 210, 400, 0.9, 2, (g, i) => {
  const c = { verre: "#3f9a7a", nuage: "#c84f9a", eau: "#ffc52e" }[m], f = teinte(c, -0.28), o = i ? 1 : 0;
  cou_(g, () => { g.moveTo(-150, 40), g.bezierCurveTo(-190, -150, -150, -280, -70, -330 + 30 * o), g.lineTo(70, -330 + 30 * o), g.bezierCurveTo(150, -280, 190, -150, 150, 40); }, c, 0), (g.fillStyle = f); for (const [x, y, r] of [[-118, -120, 17], [-132, -60, 12], [122, -100, 18], [136, -40, 11], [-104, -30, 9]]) disc(g, x, y, r), g.fill();
  // The mouth, and what is in it.
  cou_(g, () => g.ellipse(0, -236 + 30 * o, 112, 92 - 46 * o, 0, 0, TAU), "#5a0f28", 6), cou_(g, () => g.ellipse(0, -190 + 6 * o, 62, 40 - 16 * o, 0, 0, TAU), "#ff6a8a", 0); (g.fillStyle = "#fffdf0");
  for (let q = 0; q < 7; q++) { const x = -84 + q * 28, y = -236 + 30 * o, h = (92 - 46 * o) * Math.sqrt(max(0, 1 - (x / 112) ** 2)); g.beginPath(), g.moveTo(x - 14, y - h), g.lineTo(x + 14, y - h), g.lineTo(x, y - h + 34 - 8 * o), g.fill(), g.beginPath(), g.moveTo(x - 14, y + h), g.lineTo(x + 14, y + h), g.lineTo(x, y + h - 34 + 8 * o), g.fill(); }
  for (const s of [-1, 1]) cou_(g, () => g.ellipse(s * 92, -330 + 24 * o, 34, 36, 0, 0, TAU), "#fff", 6), rond(g, ENCRE, s * 88, -326 + 24 * o, 12), cou_(g, () => { g.moveTo(s * 54, -350 + 24 * o), g.lineTo(s * 130, -378 + 24 * o), g.lineTo(s * 128, -352 + 24 * o); }, f, 0), cou_(g, () => { g.moveTo(s * 148, -100), g.quadraticCurveTo(s * 214, -130, s * 204, -50), g.quadraticCurveTo(s * 180, -60, s * 152, -40); }, f, 0);
}, 6, 0.2);
export const mouette = (g: G, x: number, y: number, k: number, t: number, s = 1) => { const i = floor(t * 8) % 3; colle(g, cuit("mou", 190, 150, 95, 80, 1, 3, (o, n) => { const a = [-54, -8, 34][n]; cou_(o, () => { o.moveTo(-14, -6), o.quadraticCurveTo(-44, a - 14, -86, a), o.quadraticCurveTo(-48, a + 16, -18, 14); }, "#e8edf2"), cou_(o, () => { o.moveTo(14, -6), o.quadraticCurveTo(30, a - 18, 66, a - 8), o.quadraticCurveTo(36, a + 12, 14, 14); }, "#fff"), cou_(o, () => o.ellipse(0, 6, 36, 21, 0, 0, TAU), "#fff"), cou_(o, () => o.arc(34, -8, 17, 0, TAU), "#fff"), cou_(o, () => { o.moveTo(46, -12), o.lineTo(76, -3), o.lineTo(46, 3); }, "#ffb02e"), rond(o, ENCRE, 40, -12, 4), trait(o, ENCRE, 4, 28, -22, 46, -17); }, 5, 0.12), i, x, y, k, s); };

export interface Case { c: Coup; peau: Peau; mode: Mode; /** Who fires, who is hit: their faces. */ tireur: (g: G, x: number, y: number, r: number) => void; equipage: (g: G, x: number, y: number, r: number, joie: number) => void; graine: number; /** What Marcel says it was. */ faux?: boolean }
const DEBUT = 0.85, PAS = 0.55;
/** When each of them lands, and how long the picture stays. */
export const quand = (c: Coup, i: number) => (c.o.a === "torpille" ? 1.75 : DEBUT + i * PAS);
export const duree = (c: Coup) => { const n = c.o.a === "torpille" ? 0 : max(0, c.l.length - 1); return c.o.a === "jumelles" ? 2.7 : c.o.a === "fuite" ? 2.2 : quand(c, n) + (c.l.some((i) => i.r === "coule") ? 2.5 : 1.45); };
export const ou = (c: Coup): string => { const n = (x: number, y: number) => "ABCDEF"[x] + (y + 1), o = c.o; return o.a === "tir" ? o.p.map(([x, y]) => n(x, y)).join(" · ") : o.a === "salve" ? `${n(o.x, o.y)} ×3` : o.a === "torpille" ? (o.v ? `Colonne ${"ABCDEF"[o.l]}` : `Ligne ${o.l + 1}`) : o.a === "jumelles" ? n(o.x, o.y) : "En fuite"; };
/** What happens in one picture, `u` seconds after it opened. */
export function vignette(g: G, q: Case, u: number, t: number) {
  const { c, mode, peau } = q, E = EAUX[mode], n = c.l.length, torp = c.o.a === "torpille", choc = c.l.reduce((s, r, i) => { const w = u - quand(c, torp ? 0 : i); return r.r !== "eau" && w > 0 && w < 0.4 && (!torp || i === n - 1) ? max(s, 1 - w / 0.4) : s; }, 0);
  g.save(), g.translate(12 * choc * sin(u * 80), 9 * choc * cos(u * 67)), g.drawImage(fondDe(mode), -20, 0);
  houle(g, mode, 0, LIGNE - 26, t * 22 + 60);
  if (c.o.a === "jumelles") return jumelles(g, q, u, t), g.restore();
  if (c.o.a === "fuite") {
    const x = lerp(-190, PW + 200, u / 2.2);
    g.save(), g.translate(x, LIGNE + 6 + 5 * sin(t * 14)), g.rotate(-0.07 + 0.03 * sin(t * 14)), colle(g, flanc("pedalo", peau), 0, 0, 0, 1), q.tireur(g, ...HUBLOT.pedalo), g.restore();
    for (let i = 0; i < 5; i++) { const w = (t * 2.2 + i / 5) % 1; bouffee(g, x - 110 - 90 * w, LIGNE + 10 - 40 * sin(w * PI), 20 * (1 - w) + 4, E.o[3], i, 3.5); }
    houle(g, mode, 2, LIGNE + 14, -t * 46), g.restore(), u > 0.4 && mot(g, "ÇA A BOUGÉ…", PW / 2, 110, 74 * back(clamp((u - 0.4) * 4)), "#ffe36b", -0.05);
    return;
  }
  // Whoever is hit comes out of the mist, one boat each.
  const eux: { k: Navire; x: number; de: number; fini: number; fois: number }[] = [], X = (i: number) => (torp ? 430 : PW / 2 + (i - (n - 1) / 2) * (n > 2 ? 205 : 250));
  c.l.forEach((r, i) => { if (!r.k || r.r === "eau" || q.faux) return; const T = quand(c, torp ? 0 : i), e = eux.find((o) => o.k === r.k); if (e) (e.x = (e.x + X(i)) / 2), (e.fois += 1), r.r === "coule" && (e.fini = T); else eux.push({ k: r.k, x: X(i), de: T, fini: r.r === "coule" ? T : 99, fois: 1 }); });
  for (const e of eux) {
    const w = u - e.de; if (w < 0) continue;
    const s = max(0, u - e.fini - 0.35), z = e.k === "cargo" ? 0.98 : 1.08, saute = torp ? -70 * sin(clamp(w * 1.6) * PI) : -16 * sin(clamp(w * 3) * PI), pench = 0.07 * sin(t * 2) + 0.2 * sin(clamp(w * 2.4) * PI);
    if (!s) g.save(), g.translate(e.x, LIGNE + 8 + 4 * sin(t * 2.2) + saute), g.rotate(pench), g.scale(z, z), colle(g, flanc(e.k, peau), 1, 0, 0, 1), q.equipage(g, ...HUBLOT[e.k], -0.8), g.restore();
    else for (const h of [-1, 1]) {
      // In two, and each half has its own idea of the bottom.
      const d = 260 * clamp(s / 2) ** 1.5; g.save(), g.translate(e.x + h * (14 + 26 * s), LIGNE + 8 + d), g.rotate(h * min(1.15, 0.75 * s)), g.scale(z, z), g.beginPath(), g.moveTo(h * -6, -190), g.lineTo(h * 10, -90), g.lineTo(h * -8, -40), g.lineTo(h * 10, 10), g.lineTo(h * -6, 90), g.lineTo(h * 230, 90), g.lineTo(h * 230, -190), g.closePath(), g.clip(), colle(g, flanc(e.k, peau), 1, 0, 0, 1), g.restore();
    }
    if (s) { const x = e.x + 6 * sin(t * 2), y = LIGNE + 4 + 5 * sin(t * 2.6) + 60 * (1 - back(clamp(s * 1.6))); g.save(), g.translate(x, y), g.rotate(0.12 * sin(t * 2)), cou_(g, () => g.ellipse(0, 12, 52, 22, 0, 0, TAU), "#ff5a3a", 6); for (let i = 0; i < 4; i++) pave(g, "#fffaf0", -48 + i * 26, 2 + 7 * abs(1.5 - i) * -0.6 + 6, 11, 18, 3); q.equipage(g, 0, -18, 32, -1), g.restore(); }
  }
  // Mist over everything that nobody knows.
  for (let i = 0; i < 6; i++) { const x = ((i * 158 + t * 12) % (PW + 200)) - 100, d = eux.reduce((s, e) => max(s, u > e.de ? 1 - abs(x - e.x) / 220 : 0), 0); if (d < 0.95) (g.globalAlpha = 0.55 * (1 - max(0, d))), rond(g, "#fff", x, LIGNE - 18 + 6 * sin(i * 2 + t), 118, 24); } g.globalAlpha = 1;
  houle(g, mode, 1, LIGNE + 2, -t * 30);
  c.l.forEach((r, i) => {
    if (torp && i < n - 1) return;
    const T = quand(c, torp ? 0 : i), x = X(i), w = u - T;
    if (!torp && w < 0 && w > -0.55) { const v = 1 + w / 0.55, a = lerp(-1, 0, v), px = x + 330 * a * 0.62, py = LIGNE - 10 + 420 * a; g.save(), g.translate(px, py), g.rotate(1.02), eclatsTraine(g), colle(g, obus(), 0, 0, 0, 1.15), g.restore(), rond(g, "rgba(30,8,40,.35)", x, LIGNE + 12, 50 * v, 11 * v); }
    if (w < 0) return;
    if (r.r === "eau" || q.faux) {
      if (torp && !q.faux) return;
      const v = w / 1.05; if (v < 1) colle(g, colonne(mode), min(5, floor(v * 6)), x, LIGNE + 26, 0.96);
      const b = w / 1.25, bois = r.r !== "eau";
      // Whoever looks closely sees what really comes up.
      if (bois && b < 1.3) { for (let p = 0; p < 5; p++) { const a = -PI / 2 + (p - 2) * 0.36, d = 330 * w; g.save(), g.translate(x + d * cos(a), LIGNE - 30 + d * sin(a) + 330 * w * w), g.rotate(w * (5 + p)), pave(g, ENCRE, -27, -9, 54, 18, 4), pave(g, p % 2 ? "#c98a4a" : PEAUX[peau][0], -23, -5, 46, 10, 2), g.restore(); } w > 0.5 && bouffee(g, x, LIGNE - 40 - 60 * w, 20, "#7a6680", 1, 3.5); }
      else if (b < 1) { const k = q.graine + i; g.save(), g.translate(x + 60 * (b - 0.2) * (k % 2 ? 1 : -1), LIGNE + 10 - 250 * sin(PI * clamp(b * 1.06))), g.rotate(w * 5 * (k % 2 ? 1 : -1)), colle(g, betise(k), 0, 0, 0, 1), g.restore(); }
    } else {
      const y = LIGNE - 34; w < 0.14 ? ((g.fillStyle = "rgba(255,255,240,.75)"), g.fillRect(-20, -20, PW + 40, PH + 40)) : 0;
      if (w < 0.7) { const v = w / 0.7, z = back(clamp(w * 7)) * (1 - smooth((v - 0.6) * 2.5)); etoile(g, x, y, 158 * z, "#ff5a2a", 0.2, 11, 0.62, 8), etoile(g, x, y, 108 * z, "#ffcf3f", 0.5, 10, 0.6, 0), etoile(g, x, y, 56 * z, "#fffbe0", 0.1, 9, 0.6, 0); }
      w > 0.2 && pouf(g, x, y - 20, 210, clamp((w - 0.2) / 0.9), 8, "#fff1dc", i), w < 0.9 && eclats(g, x, y, 170, w / 0.9, 11, "#ffcf3f", i);
      for (let p = 0; p < 7; p++) { const a = -PI / 2 + (p - 3) * 0.4 + 0.2 * sin(p * 5), d = (250 + 190 * ((p * 0.618) % 1)) * w; g.save(), g.translate(x + d * cos(a), y + d * sin(a) + 420 * w * w), g.rotate(w * (6 + p)), pave(g, ENCRE, -24, -8, 48, 16, 4), pave(g, p % 2 ? "#c98a4a" : PEAUX[peau][0], -20, -4.5, 40, 9, 2), g.restore(); }
    }
  });
  for (const e of eux) if (u - e.de > 0.8 && u < e.fini + 0.4) for (let i = 0; i < 3; i++) { const w = (t * 0.8 + i / 3) % 1; bouffee(g, e.x - 30 + 30 * w + 12 * i, LIGNE - 70 - 120 * w, 14 + 22 * w, i % 2 ? "#5a4660" : "#7a6680", i, 3.5); }
  for (const e of eux) if (u > e.fini + 0.6) for (let i = 0; i < 7; i++) { const w = (t * 1.1 + i / 7) % 1; (g.strokeStyle = "#fff"), (g.lineWidth = 4), (g.globalAlpha = 1 - w), disc(g, e.x - 90 + i * 30, LIGNE + 90 - 80 * w, 6 + 9 * w), g.stroke(), (g.globalAlpha = 1); }
  houle(g, mode, 2, LIGNE + 46, -t * 52), torp && torpille(g, q, u, t), g.restore();
  // The word, last, on top of everything.
  c.l.forEach((r, i) => {
    if (torp && i < n - 1) return; const w = u - quand(c, torp ? 0 : i); if (w < 0.05) return;
    const x = torp ? PW / 2 : X(i), autre = r.r === "touche" && c.l.some((o, p) => p > i && o.k === r.k && u > quand(c, p)), z = back(clamp((w - 0.05) * 5)) * (r.r === "coule" ? 1 : 1 - smooth((w - 1.1) * 3));
    if (r.r === "eau" || q.faux) torp && !q.faux ? w > 0.5 && mot(g, "RIEN.", x, 120, 96 * z, "#fff6e2", -0.06) : mot(g, c.esquive && c.o.a !== "tir" ? "ESQUIVÉ !" : "PLOUF", x, 96 + (i % 2) * 46, (n > 2 ? 54 : 74) * z, "#fff6e2", -0.09 + 0.09 * (i % 2));
    else if (!autre && z > 0.02) mot(g, r.r === "coule" ? "COULÉ !" : "TOUCHÉ !", clamp(x, 200, PW - 200), r.r === "coule" ? 92 : 104 + (i % 2) * 40, (r.r === "coule" ? 118 : n > 2 ? 66 : 88) * z, r.r === "coule" ? "#ff4a5e" : "#ffcf3f", -0.07);
  });
}
const eclatsTraine = (g: G) => { for (let i = 0; i < 3; i++) trait(g, "rgba(255,255,255,.8)", 6 - i, -60 - i * 12, -14 + i * 14, -170 - i * 22, -14 + i * 14); };
function torpille(g: G, q: Case, u: number, t: number) {
  const { c, mode } = q, touche = c.l.some((r) => r.r !== "eau"), x = touche ? lerp(-120, 380, u / 1.75) : lerp(-120, 760, u / 1.75), y = LIGNE + 96 + 7 * sin(t * 7);
  if (u < 1.75) {
    for (let i = 0; i < 9; i++) { const w = (t * 2 + i / 9) % 1; (g.strokeStyle = "#fff"), (g.lineWidth = 3), (g.globalAlpha = 0.9 - w * 0.9), disc(g, x - 90 - 150 * w, y - 40 * w + 8 * sin(i * 3), 4 + 10 * w), g.stroke(); } g.globalAlpha = 1;
    (g.globalAlpha = 0.9), colle(g, poisson(), 0, x, y, 1.2), (g.globalAlpha = 1);
  } else if (!touche) { const w = u - 1.75, a = clamp(w / 0.95); if (a < 1) g.save(), g.translate(680 - 330 * a, LIGNE + 30 - 270 * sin(a * PI)), g.rotate(-w * 5), colle(g, poisson(), 0, 0, 0, 1.1), g.restore(), a < 0.25 && colle(g, colonne(mode), floor(a * 20), 670, LIGNE + 30, 0.7); }
}
function jumelles(g: G, q: Case, u: number, t: number) {
  const { c, mode, peau } = q, n = c.n ?? 0, dx = 70 * sin(t * 1.3);
  if (n) for (let i = 0; i < min(3, n); i++) { g.save(), g.translate(PW / 2 + (i - (min(3, n) - 1) / 2) * 190 - dx, LIGNE + 6 + 4 * sin(t * 2 + i)), (g.globalAlpha = 0.5), rond(g, ENCRE, 0, -8, 96, 30), rond(g, ENCRE, -20, -40, 34, 26), pave(g, ENCRE, 14, -92, 9, 70, 3), g.restore(); }
  else mouette(g, PW / 2 + 176 - dx * 0.4, LIGNE - 66, 1.35, t * 0.4);
  houle(g, mode, 1, LIGNE + 2, -t * 30), houle(g, mode, 2, LIGNE + 46, -t * 52), void peau;
  const k = back(clamp(u * 3)); (g.fillStyle = "#120a1c"), g.beginPath(), g.rect(-60, -60, PW + 120, PH + 120); for (const s of [-1, 1]) g.moveTo(PW / 2 + s * 184 + 180 * k, 220), g.arc(PW / 2 + s * 184, 220, 180 * k, 0, TAU); g.fill("evenodd");
  // Two holes.
  for (const s of [-1, 1]) (g.strokeStyle = "rgba(255,255,255,.18)"), (g.lineWidth = 9), disc(g, PW / 2 + s * 184, 220, 176 * k), g.stroke(), trait(g, "rgba(255,255,255,.5)", 3, PW / 2 + s * 184 - 38, 220, PW / 2 + s * 184 + 38, 220), trait(g, "rgba(255,255,255,.5)", 3, PW / 2 + s * 184, 182, PW / 2 + s * 184, 258);
  if (u > 1) n ? mot(g, `${n} !`, PW / 2, 150, 170 * back(clamp((u - 1) * 4)), "#ffe36b", -0.06) : mot(g, "PERSONNE", PW / 2, 120, 90 * back(clamp((u - 1) * 4)), "#fff6e2", -0.04);
}
/** Its frame, leaning a little, and who is firing. `k`: open, 0..1. */
export function planche(g: G, x: number, y: number, k: number, sens: number, tireur: Case["tireur"] | null, titre: string, dedans: () => void) {
  if (k <= 0) return;
  const z = back(k), forme = () => { g.beginPath(), g.moveTo(-10, sens > 0 ? 10 : -6), g.lineTo(PW + 8, sens > 0 ? -6 : 12), g.lineTo(PW + (sens > 0 ? 12 : -8), PH + 4), g.lineTo(sens > 0 ? -8 : 10, PH - 8), g.closePath(); };
  g.save(), g.translate(x + PW / 2 + sens * (1 - k) * 500, y + PH / 2), g.rotate(sens * 0.012), g.scale(z, z), g.translate(-PW / 2, -PH / 2);
  g.save(), g.translate(8, 14), forme(), (g.fillStyle = "rgba(20,4,30,.4)"), g.fill(), g.restore(), forme(), (g.lineJoin = "round"), (g.lineWidth = 34), (g.strokeStyle = ENCRE), g.stroke(), (g.lineWidth = 22), (g.strokeStyle = "#fffaf0"), g.stroke();
  g.save(), forme(), g.clip(), dedans(), g.restore(), forme(), (g.lineWidth = 6), (g.strokeStyle = ENCRE), g.stroke();
  if (!tireur) return g.restore();
  // Bottom left: the one who did it.
  const w = 250 + titre.length * 9; pave(g, ENCRE, 30, PH - 74, w, 66, 33), pave(g, "#fffaf0", 35, PH - 69, w - 10, 56, 28), tireur(g, 68, PH - 44, 40), write(g, titre, 118, PH - 40, { size: 34, w: w - 120, rows: 1, color: ENCRE, align: "left" }), g.restore();
}
/** It comes up, it closes, it goes home. `k`: who was in its way. */
export function morsure(g: G, m: Mode, p: Peau, k: Navire | null, u: number, t: number, equipage: Case["equipage"]) {
  const monte = smooth(u * 1.6 - 0.35) * (1 - smooth((u - 2.1) * 1.5)), ferme = u > 1.25, secoue = ferme && u < 1.9 ? 9 * sin(u * 60) : 0, E = EAUX[m];
  g.save(), g.drawImage(fondDe(m), -20, 0), houle(g, m, 0, LIGNE - 26, t * 22 + 60);
  if (k && u < 1.3) g.save(), g.translate(PW / 2, LIGNE + 8 - 150 * smooth((u - 0.5) * 1.6)), g.rotate(0.08 * sin(t * 3) - 0.3 * smooth((u - 0.6) * 2)), colle(g, flanc(k, p), 0, 0, 0, 0.8), equipage(g, HUBLOT[k][0] * 0.8, HUBLOT[k][1] * 0.8, HUBLOT[k][2] * 0.8, -1), g.restore();
  g.save(), g.translate(PW / 2 + secoue, LIGNE + 480 - 440 * monte), colle(g, bete(m), ferme ? 1 : 0, 0, 0, 1.06), g.restore();
  if (u > 0.2 && u < 1) for (let i = 0; i < 6; i++) { const w = (t * 1.4 + i / 6) % 1; (g.strokeStyle = "#fff"), (g.lineWidth = 5), disc(g, PW / 2 - 130 + i * 52, LIGNE + 20 - 20 * w, 8 + 18 * w), (g.globalAlpha = 1 - w), g.stroke(), (g.globalAlpha = 1); }
  houle(g, m, 1, LIGNE + 2, -t * 30);
  if (ferme && u < 2) for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * 0.4, w = u - 1.25, d = 420 * w; g.save(), g.translate(PW / 2 + d * cos(a), 80 + d * sin(a) + 520 * w * w), g.rotate(w * (6 + i)), k ? (pave(g, ENCRE, -24, -8, 48, 16, 4), pave(g, i % 2 ? "#c98a4a" : PEAUX[p][0], -20, -4.5, 40, 9, 2)) : rond(g, E.o[1], 0, 0, 9), g.restore(); }
  houle(g, m, 2, LIGNE + 46, -t * 52), g.restore();
  if (ferme) mot(g, k ? "CRONCH !" : "RIEN À MANGER", PW / 2, 90, (k ? 110 : 66) * back(clamp((u - 1.25) * 5)), k ? "#ff4a5e" : "#fff6e2", -0.06);
}
/** The last picture: those who float, and those who swim. */
export function finale(g: G, m: Mode, t: number, u: number, flotte: { k: Navire; p: Peau; eq: (g: G, x: number, y: number, r: number) => void }[], nageurs: ((g: G, x: number, y: number, r: number) => void)[]) {
  g.save(), g.scale(1600 / PW, 1600 / PW), g.translate(0, 0), g.drawImage(fondDe(m), -20, -46), houle(g, m, 0, LIGNE - 60, t * 22);
  flotte.forEach((b, i) => { const x = lerp(-200 - i * 150, 150 + (flotte.length - 1 - i) * (flotte.length > 2 ? 172 : 260), smooth(u * 0.6)); g.save(), g.translate(x, LIGNE - 22 + 5 * sin(t * 2 + i)), g.rotate(0.05 * sin(t * 1.7 + i)), g.scale(0.62, 0.62), colle(g, flanc(b.k, b.p), 0, 0, 0, 1), b.eq(g, ...HUBLOT[b.k]), g.restore(); });
  houle(g, m, 1, LIGNE - 32, -t * 30);
  nageurs.forEach((q, i) => { const x = PW / 2 + (nageurs.length > 1 ? (i - (nageurs.length - 1) / 2) * 210 : 236), y = LIGNE + 32 + 6 * sin(t * 2.4 + i); g.save(), g.translate(x, y), g.rotate(0.12 * sin(t * 2 + i)), g.scale(0.9, 0.9), cou_(g, () => g.ellipse(0, 12, 52, 22, 0, 0, TAU), "#ff5a3a", 6); for (let n = 0; n < 4; n++) pave(g, "#fffaf0", -48 + n * 26, 7, 11, 18, 3); q(g, 0, -18, 32), mouette(g, 6, -82, 0.42, t * 0.3), g.restore(); });
  houle(g, m, 2, LIGNE + 36, -t * 52), g.restore();
}
export const peau = (p: Peau) => PEAUX[p];
export { LV as VAGUE };
/** On its sign: a duck, a shell, and what comes next. */
export const vignetteFlotte = (g: G, t: number, lui = false) => { const u = (t * 0.7) % 2, b = sin(t * 2.2); colle(g, flanc(lui ? "sous" : "pedalo", lui ? 2 : 0), 0, -34, 40 + 4 * b, 0.62); if (u < 1) g.save(), g.translate(lerp(150, 60, u), lerp(-130, 34, u)), g.rotate(2.2), rond(g, ENCRE, 0, 0, 17, 10), rond(g, "#5a6078", 0, 0, 13, 6), g.restore(); else if (u < 1.35) etoile(g, 66, 30, 54 * back((u - 1) * 4), "#ffcf3f", 0.3, 9, 0.55, 5); };
