// What is seen of the house: the hole in the door, the hall, the table in the morning. Pictures were made
// ahead (tools/soiree/gens3d); here they are lit, moved, and made to breathe.
import type { Theme, Gens } from "./mots-maison";
import { THEMES } from "./mots-maison";
import { abs, clamp, cos, disc, exp, floor, lerp, max, PI, random, sin, smooth, TAU, type G } from "./pinceau";
import { toileDe } from "./traits";

const SRC = import.meta.glob("./images/*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const VUES = new Map<string, HTMLImageElement>();
/** Ready to be drawn, or not yet. */
export function image(n: string): HTMLImageElement | null {
  let i = VUES.get(n);
  if (!i) {
    const s = SRC[`./images/${n}.webp`];
    if (!s) return null;
    (i = new Image()), (i.decoding = "async"), (i.src = s), VUES.set(n, i);
  }
  return i.complete && i.naturalWidth ? i : null;
}
export const existe = (n: string) => `./images/${n}.webp` in SRC;
/** Fetched, and unpacked: nothing must blink when it appears. */
export const charge = (l: string[]) => Promise.all(l.filter(existe).map((n) => (image(n), VUES.get(n)!.decode().catch(() => 0)))).then(() => 0);
export function oublie(garde: (n: string) => boolean) {
  for (const n of [...VUES.keys()]) if (!garde(n)) VUES.delete(n);
}
const SERIF = "Georgia, 'Times New Roman', serif";
/** Sober letters. */
export function ecris(g: G, s: string, x: number, y: number, size: number, color = "#e9e2d2", o: { align?: CanvasTextAlign; it?: boolean; w?: number; esp?: number; ombre?: boolean } = {}) {
  g.save(), (g.font = `${o.it ? "italic " : ""}400 ${size}px ${SERIF}`), (g.textAlign = o.align ?? "center"), (g.textBaseline = "middle"), (g.fillStyle = color);
  if (o.ombre !== false) (g.shadowColor = "rgba(0,0,0,.95)"), (g.shadowBlur = 10);
  const mots = s.split(" "), l: string[] = [];
  for (const m of mots) { const q = l.length ? `${l[l.length - 1]} ${m}` : m; if (l.length && g.measureText(q).width > (o.w ?? 1e9)) l.push(m); else l[max(0, l.length - 1)] = q; }
  l.forEach((q, i) => g.fillText(q, x, y + (i - (l.length - 1) / 2) * size * 1.28)), g.restore();
}
let bruit: HTMLCanvasElement | null = null;
/** The picture is alive, the way old film is. */
export function grain(g: G, a = 0.07) {
  bruit ??= toileDe(256, 256, (q) => {
    const d = q.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = random() < 0.5 ? 0 : 255; (d.data[i] = d.data[i + 1] = d.data[i + 2] = v), (d.data[i + 3] = 90 * random()); }
    q.putImageData(d, 0, 0);
  });
  g.save(), (g.globalAlpha = a), g.translate(-floor(random() * 256), -floor(random() * 256)), g.scale(1.6, 1.6);
  for (let y = 0; y < 800; y += 256) for (let x = 0; x < 1300; x += 256) g.drawImage(bruit, x, y);
  g.restore();
}
let bords: HTMLCanvasElement | null = null;
export function vignette(g: G, a = 1) {
  bords ??= toileDe(400, 225, (q) => { const v = q.createRadialGradient(200, 112, 60, 200, 112, 240); v.addColorStop(0, "rgba(2,2,4,0)"), v.addColorStop(0.7, "rgba(2,2,4,.55)"), v.addColorStop(1, "rgba(2,2,4,.95)"), (q.fillStyle = v), q.fillRect(0, 0, 400, 225); });
  g.save(), (g.globalAlpha = a), g.drawImage(bords, 0, 0, 1600, 900), g.restore();
}
export const nuit = (g: G, a = 1) => ((g.fillStyle = `rgba(2,2,4,${clamp(a)})`), g.fillRect(-20, -20, 1640, 940));

// --- Through the hole in the door -------------------------------------------------------------------
export interface Vitre {
  theme: Theme;
  qui: Gens | null;
  /** 0: nobody there yet; 1: right against the door. */
  la: number;
  presse: number;
  lx: number;
  ly: number;
  lampe: number;
  /** How open the mouth is, from the voice. */
  bouche: number;
  miroir: boolean;
  tic: boolean;
  /** What the glass is covered with: breath. */
  buee: number;
  sourire: boolean;
  /** Seconds since the other face was shown. */
  vrai: number;
  noir: number;
}
export const vitre = (theme: Theme): Vitre => ({ theme, qui: null, la: 0, presse: 0, lx: 800, ly: 430, lampe: 0, bouche: 0, miroir: false, tic: false, buee: 0, sourire: false, vrai: -1, noir: 1 });
const R = 436, X0 = 800, Y0 = 450;
let corps: HTMLCanvasElement | null = null, cercle: HTMLCanvasElement | null = null, halo: HTMLCanvasElement | null = null, brume: HTMLCanvasElement | null = null;
const PARTIE = { a: [0.34, 0.54, 0.32, 0.22], o: [0.34, 0.54, 0.32, 0.22], ferme: [0.3, 0.38, 0.4, 0.15] } as const;
/** One face, mouth and eyelids where they should be, in a 640 square. */
function visage(q: G, v: Vitre, lum: "sombre" | "clair", t: number) {
  const n = `${v.qui}-`, base = image(n + (v.vrai >= 0 ? "vrai" : v.sourire && lum === "clair" ? "clair-sourire" : lum)) ?? image(n + lum);
  if (!base) return;
  q.drawImage(base, 0, 0, 640, 640);
  if (v.vrai >= 0 || (v.sourire && lum === "clair")) return;
  const pose = (k: keyof typeof PARTIE, a = 1) => { const i = image(`${n}${lum}-${k}`), [x, y, w, h] = PARTIE[k]; if (i) (q.globalAlpha = a), q.drawImage(i, x * 640, y * 640, w * 640, h * 640), (q.globalAlpha = 1); };
  // In the cold, those lips do not move.
  if (!(v.tic && v.theme === "neige")) v.bouche > 0.34 ? pose("o", clamp((v.bouche - 0.2) * 3)) : v.bouche > 0.08 && pose("a", clamp(v.bouche * 5));
  // Everybody blinks. Nearly everybody.
  const c = (t + 1.7) % 4.3, c2 = (t + 0.4) % 7.1;
  if (!(v.tic && v.theme === "brume") && (c < 0.13 || c2 < 0.12)) pose("ferme");
}
function temps(g: G, k: Theme, t: number, devant: boolean) {
  if (k === "neige") {
    g.fillStyle = devant ? "rgba(235,242,255,.75)" : "rgba(190,205,230,.45)";
    for (let i = 0; i < (devant ? 34 : 60); i++) { const p = devant ? 260 + (i % 5) * 70 : 90 + (i % 5) * 26, y = ((i * 97.3 + t * p) % 960) - 30, x = X0 - R + ((i * 173.7 + 40 * sin(t * 0.7 + i) - t * p * 0.34 + 9e4) % (2 * R)), r = devant ? 2.5 + (i % 4) * 1.4 : 1.6; g.beginPath(), disc(g, x, y, r), g.fill(); }
  } else if (k === "crue") {
    g.strokeStyle = devant ? "rgba(200,215,235,.32)" : "rgba(150,175,205,.2)", (g.lineWidth = devant ? 2.2 : 1.4), g.beginPath();
    for (let i = 0; i < (devant ? 40 : 70); i++) { const p = devant ? 1900 : 1300, y = ((i * 131.7 + t * p) % 1100) - 100, x = X0 - R - 60 + ((i * 211.3 + 9e4) % (2 * R + 120)), l = devant ? 62 : 34; g.moveTo(x, y), g.lineTo(x - l * 0.14, y + l); }
    g.stroke();
  } else if (k === "brume") {
    brume ??= toileDe(256, 256, (q) => { for (let i = 0; i < 26; i++) { const x = 50 + random() * 156, y = 80 + random() * 96, r = 26 + random() * 48, v = q.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, "rgba(170,186,205,.16)"), v.addColorStop(1, "rgba(170,186,205,0)"), (q.fillStyle = v), q.fillRect(0, 0, 256, 256); } });
    g.save(), (g.globalAlpha = devant ? 0.55 : 0.9);
    for (let i = 0; i < 3; i++) { const w = 900 + i * 220, x = ((i * 640 + t * (devant ? 34 : 15) * (i % 2 ? 1 : -1) + 9e5) % 1900) - 500; g.drawImage(brume, x, (devant ? 420 : 210) + i * 60 + 16 * sin(t * 0.3 + i), w, w * 0.55); }
    g.restore();
  }
}
/** The whole hole: outside, somebody, the glass. */
export function judas(g: G, v: Vitre, t: number) {
  corps ??= toileDe(640, 640, () => undefined), (cercle ??= toileDe(1600, 900, (q) => {
    // The inside of the door, right against the eye.
    (q.fillStyle = "#070504"), q.fillRect(0, 0, 1600, 900);
    for (let i = 0; i < 60; i++) (q.fillStyle = `rgba(${40 + 20 * random()},${22 + 10 * random()},14,${0.1 + 0.12 * random()})`), q.fillRect(i * 27 + 9 * random(), 0, 5 + 16 * random(), 900);
    const o = q.createRadialGradient(X0, Y0, R, X0, Y0, 820); o.addColorStop(0, "rgba(0,0,0,.1)"), o.addColorStop(1, "rgba(0,0,0,.93)"), (q.fillStyle = o), q.fillRect(0, 0, 1600, 900);
    const l = q.createLinearGradient(400, 60, 1200, 860); l.addColorStop(0, "#7a5c2a"), l.addColorStop(0.32, "#2a1d0c"), l.addColorStop(0.62, "#57401c"), l.addColorStop(1, "#171007"), (q.strokeStyle = l), (q.lineWidth = 34), q.beginPath(), q.arc(X0, Y0, R + 12, 0, TAU), q.stroke();
    (q.strokeStyle = "rgba(0,0,0,.85)"), (q.lineWidth = 9), q.beginPath(), q.arc(X0, Y0, R - 2, 0, TAU), q.stroke(), (q.strokeStyle = "rgba(255,226,160,.28)"), (q.lineWidth = 2), q.beginPath(), q.arc(X0, Y0, R + 26, PI * 0.95, PI * 1.6), q.stroke();
    (q.fillStyle = "#000"), (q.globalCompositeOperation = "destination-out"), q.beginPath(), q.arc(X0, Y0, R - 5, 0, TAU), q.fill(), (q.globalCompositeOperation = "source-over");
    const b = q.createRadialGradient(X0, Y0, R * 0.55, X0, Y0, R); b.addColorStop(0, "rgba(0,0,0,0)"), b.addColorStop(0.75, "rgba(0,0,2,.42)"), b.addColorStop(1, "rgba(0,0,2,.97)"), (q.fillStyle = b), q.beginPath(), q.arc(X0, Y0, R, 0, TAU), q.fill();
    // Somebody has already put their eye here.
    (q.strokeStyle = "rgba(230,240,255,.05)"), (q.lineWidth = 1.2);
    for (let i = 0; i < 9; i++) { const a = random() * TAU, r = random() * R * 0.8, x = X0 + r * cos(a), y = Y0 + r * sin(a), d = random() * TAU; q.beginPath(), q.moveTo(x, y), q.lineTo(x + 60 * cos(d), y + 60 * sin(d)), q.stroke(); }
  })), (halo ??= toileDe(256, 256, (q) => { const h = q.createRadialGradient(128, 128, 0, 128, 128, 128); h.addColorStop(0, "rgba(0,0,0,1)"), h.addColorStop(0.45, "rgba(0,0,0,.9)"), h.addColorStop(1, "rgba(0,0,0,0)"), (q.fillStyle = h), q.fillRect(0, 0, 256, 256); }));
  const fond = image(`perron-${THEMES[v.theme].image}`), saute = v.tic && v.theme === "antenne" && v.la > 0.9 ? (t % 6.7 < 0.09 ? 1 : t % 9.1 < 0.06 ? -1 : 0) : 0;
  g.fillStyle = "#04050a", g.fillRect(0, 0, 1600, 900);
  g.save(), g.beginPath(), g.arc(X0, Y0, R, 0, TAU), g.clip();
  const bx = 3 * sin(t * 0.43), by = 2 * sin(t * 0.61);
  fond && g.drawImage(fond, X0 - 466 + bx, Y0 - 466 + by, 932, 932);
  temps(g, v.theme, t, false);
  if (v.qui && v.la > 0) {
    // They come up from the path, a little too slowly.
    const u = smooth(v.la), k = lerp(0.2, 1, u * u) * (1 + 0.13 * v.presse) * (v.vrai >= 0 ? 1.25 + 0.5 * clamp(v.vrai * 3) : 1), souffle = v.tic && v.theme === "crue" ? 0 : 1;
    const x = X0 + 5 * sin(t * 0.37) + 3 * sin(t * 1.13) + (1 - u) * 30 + saute * 26 + (v.vrai >= 0 ? 12 * sin(t * 61) : 0), y = Y0 + lerp(150, 40, u) + (1 - u) * 9 * abs(sin(t * 3.4)) + souffle * 2.4 * sin(t * 1.7) + (v.vrai >= 0 ? 60 : 0), w = 900 * k * (1 + souffle * 0.004 * sin(t * 1.7));
    const pose = (i: CanvasImageSource, a: number) => { g.save(), g.translate(x, y), v.miroir && g.scale(-1, 1), (g.globalAlpha = a), g.drawImage(i, -w / 2, -w / 2, w, w); if (saute) (g.globalAlpha = 0.5 * a), g.drawImage(i, 0, 190, 640, 120, -w / 2 + 60 * saute, -w / 2 + (190 / 640) * w, w, (120 / 640) * w); g.restore(); };
    const q = corps.getContext("2d")!;
    q.clearRect(0, 0, 640, 640), visage(q, v, "sombre", t);
    if (u < 0.98) (q.globalCompositeOperation = "source-atop"), (q.fillStyle = `rgba(6,9,16,${0.9 * (1 - u)})`), q.fillRect(0, 0, 640, 640), (q.globalCompositeOperation = "source-over");
    // Nobody has legs in the dark: the bottom of the coat goes with the ground.
    if (u < 0.98) { const b = q.createLinearGradient(0, 380, 0, 640); b.addColorStop(0, "rgba(0,0,0,1)"), b.addColorStop(1, `rgba(0,0,0,${u * u})`), (q.globalCompositeOperation = "destination-in"), (q.fillStyle = b), q.fillRect(0, 0, 640, 640), (q.globalCompositeOperation = "source-over"); }
    pose(corps, clamp(v.la * 6));
    // And again with the light on, only where the light is.
    if (v.lampe > 0.01 || v.vrai >= 0) {
      const lx = ((v.lx - x) * (v.miroir ? -1 : 1) / w + 0.5) * 640, ly = ((v.ly - y) / w + 0.5) * 640, r = 268 / k;
      q.clearRect(0, 0, 640, 640), visage(q, v, "clair", t);
      if (v.vrai < 0) (q.globalCompositeOperation = "destination-in"), q.drawImage(halo, lx - r, ly - r, 2 * r, 2 * r), (q.globalCompositeOperation = "source-over");
      pose(corps, v.vrai >= 0 ? (t * 23) % 1 > 0.22 ? 1 : 0.3 : v.lampe * (0.94 + 0.06 * sin(t * 31)));
    }
  }
  temps(g, v.theme, t, true);
  if (v.lampe > 0.01) { const h = g.createRadialGradient(v.lx, v.ly, 10, v.lx, v.ly, 330); h.addColorStop(0, `rgba(255,236,200,${0.13 * v.lampe})`), h.addColorStop(1, "rgba(255,236,200,0)"), (g.fillStyle = h), g.fillRect(X0 - R, Y0 - R, 2 * R, 2 * R); }
  if (v.buee > 0) { const y = Y0 + 150, h = g.createRadialGradient(X0, y, 20, X0, y, 380); h.addColorStop(0, `rgba(206,216,226,${0.86 * clamp(v.buee)})`), h.addColorStop(0.6, `rgba(196,208,220,${0.6 * clamp(v.buee)})`), h.addColorStop(1, "rgba(190,204,218,0)"), (g.fillStyle = h), g.fillRect(X0 - R, Y0 - R, 2 * R, 2 * R); }
  v.noir > 0 && nuit(g, v.noir);
  g.restore();
  g.drawImage(cercle, 0, 0), grain(g);
}
/** Closer: what has been asked for, in the light of the lamp. `u`: 0..1..0. */
export function pres(g: G, n: string, u: number, lx: number, ly: number, t: number, titre = "") {
  const i = image(n), k = smooth(u);
  nuit(g, k);
  if (i) {
    const main = n.includes("-mains"), W = main ? 860 : n.includes("-jour") ? 720 : 1330, H = (W * i.naturalHeight) / i.naturalWidth, z = 1 + 0.06 * (1 - k), x = 800 + (800 - lx) * 0.05 + 3 * sin(t * 1.9), y = 440 + (440 - ly) * 0.05 + 3 * sin(t * 1.3);
    g.save(), (g.globalAlpha = k), g.drawImage(i, x - (W * z) / 2, y - (H * z) / 2, W * z, H * z), g.restore();
    // The light of a small lamp: an oval, and nothing around it.
    const v = g.createRadialGradient((lx - 800) * 0.25, (ly - 440) * 0.25, 60, 0, 0, 500);
    v.addColorStop(0, `rgba(2,2,4,${0.04 * (1 + sin(t * 27))})`), v.addColorStop(0.45, `rgba(2,2,4,${0.22 * k})`), v.addColorStop(0.8, `rgba(2,2,4,${0.86 * k})`), v.addColorStop(1, `rgba(2,2,4,${k})`);
    g.save(), g.translate(x, y), g.scale((W * z) / 2 / 490, (H * z) / 2 / 490), (g.fillStyle = v), g.fillRect(-4000, -4000, 8000, 8000), g.restore();
  }
  if (titre) ecris(g, titre, 800, 850, 34, `rgba(233,226,210,${0.8 * k})`, { it: true });
  grain(g, 0.08 * k);
}
/** A heart, heard through wood: only what a hand would feel. */
export function pouls(g: G, u: number, bat: number, bat2: number, t: number) {
  nuit(g, 0.96 * smooth(u)), (g.lineWidth = 3);
  for (const [b, x] of [[bat, bat2 >= 0 ? 700 : 800], [bat2, 900]] as const) {
    if (b < 0) continue;
    const e = exp(-b * 5);
    for (let i = 0; i < 4; i++) (g.strokeStyle = `rgba(196,60,52,${(0.5 - i * 0.11) * (0.16 + e) * u})`), g.beginPath(), disc(g, x, 450, 60 + i * 54 + 46 * e, 60 + i * 54 + 46 * e), g.stroke();
  }
  grain(g, 0.09 * u), void t;
}
// --- The house --------------------------------------------------------------------------------------
const plan = (g: G, i: HTMLImageElement | null, k = 1, x = 800, y = 450) => { nuit(g); if (i) g.save(), g.translate(x, y), g.scale(k, k), g.translate(-x, -y), g.drawImage(i, 0, 0, 1600, 900), g.restore(); };
export interface Entree { vue: "clair" | "noir" | "ouvert"; avance: number; secoue: number; lampe: number; radio: number }
export function entree(g: G, e: Entree, t: number) {
  const k = 1 + 9 * e.avance ** 3 + 0.02 * sin(t * 0.21), s = e.secoue > 0 ? 5 * e.secoue * sin(t * 70) : 0;
  g.save(), g.translate(s, s * 0.4), plan(g, image(e.vue), k, 762, 342);
  // The bulb hesitates; so does the dial of the radio.
  if (e.vue === "clair") { const f = 1 - e.lampe * (0.05 + (sin(t * 1.7) * sin(t * 13.3) > 0.86 ? 0.4 : 0)); nuit(g, 1 - f); }
  if (e.radio > 0 && e.avance < 0.3) { const h = g.createRadialGradient(1330, 530, 4, 1330, 530, 210), a = e.radio * (0.2 + 0.06 * sin(t * 17)); h.addColorStop(0, `rgba(255,186,90,${a})`), h.addColorStop(1, "rgba(255,186,90,0)"), g.save(), (g.globalCompositeOperation = "lighter"), (g.fillStyle = h), g.fillRect(1100, 300, 460, 460), g.restore(); }
  g.restore(), vignette(g, 0.75), e.avance > 0.6 && nuit(g, (e.avance - 0.6) * 2.5), grain(g);
}
const PLACES = [800, 522, 1080, 246, 1354] as const;
export const place = (k: number) => PLACES[k % 5];
export interface Convive { qui: Gens; miroir: boolean; part: number; parle: number; vise: boolean }
export function table(g: G, l: (Convive | null)[], t: number, a = 1) {
  plan(g, image("matin"));
  l.forEach((c, k) => {
    if (!c) return;
    const i = image(`${c.qui}-jour`), x = place(k), h = 392, w = (h * 460) / 560, y = 610 - h + 3 * sin(t * 1.1 + k * 2) + 20 * c.part;
    if (i) g.save(), (g.globalAlpha = 1 - c.part), g.translate(x, y + h), c.miroir && g.scale(-1, 1), g.rotate(0.012 * sin(t * 0.7 + k) + 0.02 * c.parle * sin(t * 9)), g.drawImage(i, -w / 2, -h, w, h), g.restore();
  });
  const d = image("matin-table");
  d && g.drawImage(d, 0, 0, 1600, 900);
  l.forEach((c, k) => { if (c?.vise) { const h = g.createRadialGradient(place(k), 420, 90, place(k), 420, 900); h.addColorStop(0, "rgba(2,2,4,0)"), h.addColorStop(0.35, "rgba(2,2,4,.62)"), h.addColorStop(1, "rgba(2,2,4,.8)"), (g.fillStyle = h), g.fillRect(0, 0, 1600, 900); } });
  vignette(g, 0.5), a < 1 && nuit(g, 1 - a), grain(g, 0.05);
}
/** The window over the garden; `qui` has come to look. */
export function fenetre(g: G, qui: Gens | null, u: number, miroir: boolean, lui: "sombre" | "vrai", t: number) {
  plan(g, image("fenetre"));
  const i = qui && image(`${qui}-${lui}`);
  if (i && u > 0) {
    g.save(), g.beginPath();
    for (const [x, w] of [[466, 318], [820, 312]]) for (const [y, h] of [[0, 228], [258, 320], [608, 292]]) g.rect(x, y, w, h);
    g.clip(), g.translate(700, 520 + (1 - smooth(u)) * 330), miroir && g.scale(-1, 1), g.drawImage(i, -330, -330, 660, 660), g.restore();
  }
  vignette(g, 0.8), grain(g, 0.09), void t;
}
/** The stairs; and what stands at the top of them. */
export function marches(g: G, qui: string | null, u: number, t: number) {
  plan(g, image("escalier"), 1 + 0.03 * u, 815, 330);
  const i = qui && image(qui);
  if (i) { const h = 236, w = (h * i.naturalWidth) / i.naturalHeight; g.save(), g.beginPath(), g.rect(664, 40, 300, 336), g.clip(), (g.globalAlpha = 0.9 * clamp(u * 3)), g.drawImage(i, 815 - w / 2 + 2 * sin(t * 0.8), 384 - h, w, h), g.restore(); }
  const f = 0.12 + (sin(t * 2.3) * sin(t * 17) > 0.8 ? 0.5 : 0);
  nuit(g, f), vignette(g, 0.9), grain(g, 0.1);
}
