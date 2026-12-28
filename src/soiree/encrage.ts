// Cartoon printing: whatever is drawn flat gets an ink line around it and a shadow on one side, once, then moves as a picture.
import { type Carte, FICHES } from "./bataille";
import { box, cos, disc, floor, max, min, PI, sin, TAU, write, type G } from "./pinceau";
import { ENCRE, plein } from "./pantins";
import { NOMS_CARTES, troupe, type Famille } from "./troupes";
import { pave, rond } from "./traits";

/** `ox`, `oy`: where its feet are, in the picture; `k`: how much bigger it was made. */
export interface Cliche { c: HTMLCanvasElement; w: number; h: number; ox: number; oy: number; k: number; n: number; col: number }
const FAITS = new Map<string, Cliche>();
let A: HTMLCanvasElement | null = null, B: HTMLCanvasElement | null = null;
const prete = (c: HTMLCanvasElement | null, w: number, h: number) => { const q = c ?? document.createElement("canvas"); if (q.width < w || q.height < h) (q.width = max(q.width, w)), (q.height = max(q.height, h)); const g = q.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0), (g.globalCompositeOperation = "source-over"), (g.globalAlpha = 1), g.clearRect(0, 0, q.width, q.height); return q; };
/** `n` pictures of the same thing, on one sheet. */
export function cuit(cle: string, w: number, h: number, ox: number, oy: number, k: number, n: number, dessine: (g: G, i: number) => void, bord = 4.4, ombre = 0.27): Cliche {
  const deja = FAITS.get(cle); if (deja) return deja;
  const W = Math.ceil(w * k), H = Math.ceil(h * k), col = max(1, min(n, floor(4000 / W))), c = document.createElement("canvas"); (c.width = W * col), (c.height = H * Math.ceil(n / col));
  const g = c.getContext("2d")!, e = bord * k;
  for (let i = 0; i < n; i++) {
    (A = prete(A, W, H)), (B = prete(B, W, H)); const a = A.getContext("2d")!, b = B.getContext("2d")!, X = (i % col) * W, Y = floor(i / col) * H;
    a.setTransform(k, 0, 0, k, ox * k, oy * k), (a.lineCap = a.lineJoin = "round"), dessine(a, i), a.setTransform(1, 0, 0, 1, 0, 0);
    for (let q = 0; q < 14; q++) b.drawImage(A, 0, 0, W, H, e * cos((q / 14) * TAU), e * sin((q / 14) * TAU), W, H);
    // What is half see-through must not leave a grey line: twice over, it is ink.
    b.drawImage(B, 0, 0), (b.globalCompositeOperation = "source-in"), (b.fillStyle = ENCRE), b.fillRect(0, 0, W, H);
    (a.globalAlpha = 1), (a.globalCompositeOperation = "source-atop"), (a.fillStyle = `rgba(38,10,84,${ombre})`), a.beginPath(), a.rect(0, 0, W, H), a.ellipse(W * 0.4, H * 0.42, W * 0.4, H * 0.47, 0.32, 0, TAU, true), a.fill("evenodd");
    g.drawImage(B, 0, 0, W, H, X, Y, W, H), g.drawImage(A, 0, 0, W, H, X, Y, W, H);
  }
  const r = { c, w, h, ox, oy, k, n, col }; FAITS.set(cle, r);
  return r;
}
export const vide = (debut = "") => { for (const [k, q] of [...FAITS]) if (k.startsWith(debut)) (q.c.width = q.c.height = 1), FAITS.delete(k); };
export function colle(g: G, q: Cliche, i: number, x: number, y: number, k: number, s = 1) {
  const W = q.c.width / q.col, H = Math.ceil(q.h * q.k), n = ((i % q.n) + q.n) % q.n;
  if (s < 0) { g.save(), g.translate(x, y), g.scale(-1, 1), g.drawImage(q.c, (n % q.col) * W, floor(n / q.col) * H, W, H, -q.ox * k, -q.oy * k, (W / q.k) * k, (H / q.k) * k), g.restore(); return; }
  g.drawImage(q.c, (n % q.col) * W, floor(n / q.col) * H, W, H, x - q.ox * k, y - q.oy * k, (W / q.k) * k, (H / q.k) * k);
}
// --- Those who fight ---
const PAS = TAU / 7;
/** How many steps, moments of a blow, breaths; and how large. A telephone has fewer of them. */
export interface Finesse { m: number; c: number; r: number; R: number }
export const MURAL: Finesse = { m: 6, c: 5, r: 3, R: 1.26 }, POCHE: Finesse = { m: 4, c: 3, r: 1, R: 1.15 }, LOUPE: Finesse = { m: 4, c: 3, r: 1, R: 2.1 };
const PETITS: Carte[] = ["essaim", "bout"];
const place = (f: Famille, k: Carte): [w: number, h: number, ox: number, oy: number] => PETITS.includes(k) ? [66, 78, 33, 66] : k === "nuee" ? [76, 112, 38, 92] : k === "volant" ? [126, 136, 60, 120] : f === "marcel" && k === "tank" ? [186, 214, 86, 200] : k === "tank" ? [160, 142, 80, 128] : k === "crochet" || (f === "marcel" && k !== "mur" && k !== "source" && k !== "rayon") ? [150, 150, 70, 138] : [140, 158, 68, 144];
/** Its whole sheet. */
export const planche = (f: Famille, k: Carte, q = MURAL) => { const [w, h, ox, oy] = place(f, k); return cuit(`t.${f}.${k}.${q.R}`, w, h, ox, oy, q.R, q.m + q.c + q.r, (g, i) => troupe(g, f, k, 0, 0, 1, 1, i < q.m ? { marche: (i / q.m) * PAS, coup: 9, t: i * 0.137 } : i < q.m + q.c ? { marche: 0, coup: ((i - q.m) / q.c) * 0.5, t: 0.3 + i * 0.05 } : { marche: 0, coup: 9, t: (i - q.m - q.c) * 0.21 })); };
/** Which picture: walking, hitting, or nothing much. */
export const image = (marche: number, coup: number, bouge: boolean, t: number, q = MURAL) => (coup < 0.5 ? q.m + floor((coup / 0.5) * q.c) : bouge ? floor((((marche % PAS) + PAS) % PAS) / PAS * q.m) : q.m + q.c + floor(t * 5) % q.r);
/** Seen from close, one at a time. */
let loupe = "";
export const dePres = (f: Famille, k: Carte) => { const c = `t.${f}.${k}.${LOUPE.R}`; if (c !== loupe) loupe && vide(loupe), (loupe = c); return LOUPE; };
export const combattant = (g: G, f: Famille, k: Carte, i: number, x: number, y: number, z: number, s = 1, q = MURAL) => colle(g, planche(f, k, q), i, x, y, z, s);

/** Like the bare drawing, with its ink. */
export const encre = (g: G, f: Famille, k: Carte, x: number, y: number, z: number, s: number, p: { t: number; marche: number; coup: number }) => combattant(g, f, k, image(p.marche * 0.9, p.coup, p.marche > 0, p.t), x, y, z, s);

// --- The cards ---
export const ROLES: Record<Exclude<Carte, "bout">, [nom: string, clair: string, fonce: string]> = (() => {
  const c = ["Costaud", "#ff9a7a", "#c2413f"] as [string, string, string], g = ["Groupe", "#ffce5a", "#d9802a"] as typeof c, l = ["À distance", "#8fe08a", "#2f8f5a"] as typeof c, v = ["Volant", "#9adcff", "#3a84cc"] as typeof c, r = ["Rusé", "#7ae6d2", "#1f8a90"] as typeof c, t = ["Casse-tours", "#ff9ac0", "#c23b7a"] as typeof c, b = ["Bâtiment", "#e6c79a", "#96693f"] as typeof c, s = ["Sort", "#d6a4ff", "#7438b8"] as typeof c;
  return { essaim: g, nuee: v, tank: c, brute: c, pack: c, tireur: l, souffleur: l, colle: l, volant: v, voleur: r, crochet: r, taupe: r, soin: r, fonceur: t, bombe: t, mur: b, source: b, rayon: b, degats: s, gel: s, elan: s, fut: s, vortex: s, double: s };
})();
const portrait = (f: Famille, k: Carte, R: number) => { const [w, h, ox, oy] = place(f, k); return cuit(`v.${f}.${k}.${R}`, w, h, ox, oy, R, 1, (g) => troupe(g, f, k, 0, 0, 1, 1, { marche: 0.2, coup: 9, t: 0.35 })); };
/** A card, `w` wide and 1.42 times as high. `plein`: how much of it is paid for. */
export function carte(g: G, f: Famille, k: Exclude<Carte, "bout">, x: number, y: number, w: number, { paye = 1, nom = NOMS_CARTES[f][k][0], R = 2 } = {}) {
  const prets = document.fonts.check("20px Shrikhand"), cle = `k.${f}.${k}.${nom}.${R}.${prets}`;
  const p = portrait(f, k, R), [, a, b] = ROLES[k], q = cuit(cle, 120, 164, 12, 12, R, 1, (o) => {
    const l = o.createLinearGradient(0, 0, 0, 142); l.addColorStop(0, a), l.addColorStop(1, b);
    pave(o, "#fff6e2", 0, 0, 100, 142, 14), (o.fillStyle = l), box(o, 5, 5, 90, 132, 10), o.fill(), o.save(), box(o, 5, 5, 90, 132, 10), o.clip();
    (o.fillStyle = "rgba(255,255,255,.16)"); for (let i = 0; i < 9; i++) { const c = i * 0.698; o.beginPath(), o.moveTo(50, 62), o.lineTo(50 + 130 * cos(c), 62 + 130 * sin(c)), o.lineTo(50 + 130 * cos(c + 0.35), 62 + 130 * sin(c + 0.35)), o.fill(); }
    (o.fillStyle = "rgba(40,10,60,.26)"), disc(o, 50, nom ? 101 : 118, 34, 8), o.fill();
    const bas = nom ? 102 : 120, z = min(88 / p.w, (bas - 8) / p.h) * (k === "essaim" || k === "nuee" ? 0.68 : k === "fut" || k === "vortex" ? 1.12 : 1);
    for (const [u, v] of k === "essaim" ? [[-24, -4], [24, -4], [0, 3]] : k === "nuee" ? [[-22, 2], [24, -8], [2, -32]] : [[(p.ox - p.w / 2) * z, k === "volant" ? 4 : k === "fut" || k === "vortex" ? -14 : 0]]) colle(o, p, 0, 50 + u, bas + v, z);
    o.restore();
    if (nom) pave(o, "#fff6e2", 3, 110, 94, 29, 8), write(o, nom, 50, 124.5, { size: 17, w: 88, rows: 1, color: ENCRE });
    pave(o, ENCRE, -8, -8, 36, 38, 18), rond(o, "#a24be8", 10, 11, 14.5, 15.5), rond(o, "#d49bff", 7, 6, 6, 4), write(o, String(FICHES[k].prix), 10, 12, { size: 23, color: "#fff" });
  }, 4, 0);
  const z = w / 100; colle(g, q, 0, x, y, z);
  if (paye < 1) { const h = 146 * z; g.save(), box(g, x - 2 * z, y - 2 * z, 104 * z, h, 15 * z), g.clip(), (g.fillStyle = "rgba(24,10,44,.66)"), g.fillRect(x - 3 * z, y - 3 * z, 106 * z, h * (1 - paye) + z), (g.fillStyle = "rgba(24,10,44,.34)"), g.fillRect(x - 3 * z, y - 3 * z, 106 * z, h + 6 * z), g.restore(); }
}
/** Its back: nobody has to know. */
export const dos = (g: G, x: number, y: number, w: number) => colle(g, cuit("k.dos", 120, 164, 12, 12, 1.6, 1, (o) => { pave(o, "#fff6e2", 0, 0, 100, 142, 14), pave(o, "#ff5d8f", 5, 5, 90, 132, 10); for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) (i + j) % 2 && pave(o, "#ff8fb2", 6 + i * 15, 6 + j * 15, 14, 14, 3); rond(o, "#fff6e2", 50, 71, 27), rond(o, "#2ec4a6", 50, 71, 22), write(o, "?", 50, 73, { size: 36, color: "#fff6e2" }); }, 4, 0), 0, x, y, w / 100);

// --- What a cartoon is made of ---
export function etoile(g: G, x: number, y: number, r: number, c: string, a = 0, n = 9, creux = 0.52, bord = 5) {
  g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = a + (i / n) * PI, R = r * (i % 2 ? creux : 1 - 0.16 * ((i * 7) % 3) * 0.5); g.lineTo(x + R * cos(q), y + R * sin(q)); }
  g.closePath(), (g.lineJoin = "round"), plein(g, c, bord);
}
/** A puff with a line around it. */
export function bouffee(g: G, x: number, y: number, r: number, c = "#fff8ea", s = 1, bord = 5) {
  const l = [0, 1, 2, 3, 4, 5].map((i) => [x + r * 0.62 * cos(i * 1.047 + s), y + r * 0.44 * sin(i * 1.047 + s), r * (0.5 + 0.12 * sin(i * 2.7 + s * 3))]);
  g.fillStyle = ENCRE; for (const [X, Y, R] of l) disc(g, X, Y, R + bord), g.fill();
  g.fillStyle = c; for (const [X, Y, R] of l) disc(g, X, Y, R), g.fill();
}
/** A cloud that opens and goes. `u`: 0 to 1. */
export function pouf(g: G, x: number, y: number, r: number, u: number, n = 6, c = "#fff8ea", s = 0) {
  if (u >= 1) return; const k = 1 - (1 - u) ** 3;
  for (let i = 0; i < n; i++) { const a = s + (i / n) * TAU, R = r * 0.42 * (1 - u) * (0.8 + 0.4 * ((i * 0.618) % 1)); R > 1.5 && bouffee(g, x + r * k * cos(a), y + r * 0.55 * k * sin(a) - r * 0.25 * u, R, c, i, 3.5); }
}
/** A word that makes a noise, printed once. */
export function mot(g: G, s: string, x: number, y: number, size: number, c: string, a = -0.1) {
  const w = s.length * 74 + 90, q = cuit(`m.${s}.${c}`, w, 170, w / 2, 85, 1.2, 1, (o) => write(o, s, 0, 6, { size: 100, color: c }), 9, 0);
  g.save(), g.translate(x, y), g.rotate(a), colle(g, q, 0, 0, 0, size / 100), g.restore();
}
export const eclats = (g: G, x: number, y: number, r: number, u: number, n: number, c: string, s = 0) => { for (let i = 0; i < n; i++) { const a = s + (i / n) * TAU + ((i * 0.37) % 0.4), d = r * (0.35 + 0.9 * u) * (0.7 + 0.5 * ((i * 0.618) % 1)), L = r * 0.3 * (1 - u); (g.strokeStyle = ENCRE), (g.lineCap = "round"), (g.lineWidth = 9 * (1 - u) + 2), g.beginPath(), g.moveTo(x + d * cos(a), y + d * sin(a) * 0.8), g.lineTo(x + (d + L) * cos(a), y + (d + L) * sin(a) * 0.8), g.stroke(), (g.strokeStyle = c), (g.lineWidth = 5 * (1 - u) + 1), g.stroke(); } };
