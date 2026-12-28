// The two of you, as seen from the wall: small heads that breathe, blink and react.
import { clamp, cos, disc, ECONOME, hypot, max, min, PI, round, sin, TAU, type G } from "./pinceau";
import type { Tete } from "./mots-tetes";
import { PLUS } from "./tetes-plus";
import { ALLURES, JOUES, YEUX } from "./fard";
import { cleLook, coiffe, cou, FONDS, LOOKS, PELAGES, visage, type Look } from "./garde-robe";

export const TEINTES: Record<Tete, [skin: string, dark: string, back: string]> = {
  loutre: ["#b07a4f", "#7d5233", "#ffd23f"], homard: ["#ff5a3c", "#c43a22", "#5cc9ff"], chevre: ["#f4ead8", "#b9a88c", "#7bd66b"], hibou: ["#8f7ae0", "#5f4bb3", "#ff9f1c"], meduse: ["#6fe0d2", "#33a79b", "#ff7d9f"], ours: ["#8a5a44", "#5f3b2b", "#a5e0ff"],
  renard: ["#f4802f", "#a8410f", "#3ec7b0"], grenouille: ["#7ecb4c", "#4a8f28", "#ff9fc4"], manchot: ["#2f3760", "#1d2242", "#a5e3ff"], cochon: ["#ffa3b5", "#d9708a", "#8fd16a"], panda: ["#f7f4ee", "#2b2733", "#7fcf9b"],
  licorne: ["#f8f2ff", "#b9a3e0", "#8ad7ff"], requin: ["#7d97b8", "#54708f", "#ffe08a"], paresseux: ["#b59a74", "#6f5537", "#9be08a"], raton: ["#9c9cab", "#3a3747", "#ffb35c"], lama: ["#f0dcc2", "#a98662", "#6fb8ff"],
};
export const ORIGINE = { ...TEINTES };
/** Somebody has been to the wardrobe. */
export function habille(who: Tete, look: Look | null) {
  if (look) LOOKS[who] = look;
  else delete LOOKS[who];
  const [c, f, b] = ORIGINE[who], p = PELAGES[look?.l[0] ?? 0], d = FONDS[look?.l[1] ?? 0];
  TEINTES[who] = [p.c || c, p.f || f, d.c || b];
}
export interface Mine {
  /** Seconds, for breathing and blinking. */
  t: number;
  /** -1 sad … 1 happy. */
  joie?: number;
  oeil?: number;
  rond?: boolean;
  /** Tried on, not worn yet. */
  essai?: Look;
}
/** What they have had, 0..1, by head: it is seen in the eyes. */
export const ETAT: { fume: boolean; n: Partial<Record<Tete, number>> } = { fume: false, n: {} };
const portraits = new Map<string, HTMLCanvasElement>(), POSES = 16, SOUFFLE = TAU / 2.2;
/** Real faces instead of the animals: on the wall only, and only when one has said yes. */
export const VRAIES: Partial<Record<Tete, { on: boolean; /** How many pictures were taken. */ n: number; peins: (g: G, x: number, y: number, r: number, m: Mine) => void }>> = {};
/** A head of radius `r` around a point. On the wall, the small ones are painted once for each breath, then only laid down. */
export function tete(g: G, who: Tete, x: number, y: number, r: number, m: Mine) {
  if (r <= 0) return;
  const vrai = VRAIES[who];
  if (vrai?.on && !m.essai) return vrai.peins(g, x, y, r, m);
  if (!ECONOME.on || m.rond === false || m.essai) return peinsTete(g, who, x, y, r, m);
  const k = hypot(g.getTransform().a, g.getTransform().b), gros = r * k;
  if (gros > 76 || gros < 6) return peinsTete(g, who, x, y, r, m);
  const { t, joie = 0.4, oeil = 0 } = m, px = Math.ceil(gros / 6) * 6, blink = (t * 0.37 + who.length) % 1 > 0.965, pose = Math.floor(((t / SOUFFLE) % 1) * POSES), humeur = joie > 0.85 ? 9 : round(joie * 4), pris = round((ETAT.n[who] ?? 0) * 8), look = LOOKS[who], marge = look?.l[2] ? Math.ceil(px * 0.75) : 0;
  const key = `${who}|${px}|${humeur}|${round(oeil * 3)}|${pose}|${blink}|${pris}${ETAT.fume}|${cleLook(look)}`;
  let c = portraits.get(key);
  if (c) portraits.delete(key);
  else {
    c = document.createElement("canvas");
    c.width = c.height = (px + marge) * 2 + 4;
    peinsTete(c.getContext("2d")!, who, px + marge + 2, px + marge + 2, px, { t: (pose / POSES) * SOUFFLE, joie: humeur === 9 ? 1 : humeur / 4, oeil: round(oeil * 3) / 3 }, blink);
    if (portraits.size > 260) portraits.delete(portraits.keys().next().value!);
  }
  portraits.set(key, c);
  const d = (r * (px + marge + 2)) / px;
  g.drawImage(c, x - d, y - d, d * 2, d * 2);
}
function peinsTete(g: G, who: Tete, x: number, y: number, r: number, { t, joie = 0.4, oeil = 0, rond = true, essai }: Mine, cligne?: boolean) {
  const look = essai ?? LOOKS[who], poil = PELAGES[look?.l[0] ?? 0], fond = FONDS[look?.l[1] ?? 0], [s0, d0, b0] = ORIGINE[who], skin = (poil.motif?.(g) ?? (poil.c || s0)) as string, dark = poil.f || d0, back = fond.c || b0, u = r / 100, blink = cligne ?? (t * 0.37 + who.length) % 1 > 0.965, breathe = sin(t * 2.2 + who.length);
  g.save();
  g.translate(x, y);
  g.scale(u, u);
  g.lineCap = g.lineJoin = "round";
  if (rond) {
    g.save();
    g.fillStyle = back;
    disc(g, 0, 0, 100);
    g.fill();
    g.clip();
    fond.peins?.(g);
  }
  // The way one stands: the head and the hat, but never what is behind.
  const [ax, ay, aa = 0, saut = 0] = ALLURES[look?.p?.[2] ?? 0].bouge(t), pose = () => (g.translate(0, 14 + breathe * 2 + saut), (ax !== 1 || ay !== 1 || aa) && (g.translate(0, 40), g.rotate(aa), g.scale(ax, ay), g.translate(0, -40)));
  pose();
  const paint = (c: string, ...a: Parameters<typeof disc> extends [G, ...infer R] ? R : never) => {
    g.fillStyle = c;
    disc(g, ...a);
    g.fill();
  };
  const line = (c: string, w: number, ...p: number[]) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(p[0], p[1]);
    if (p.length === 6) g.quadraticCurveTo(p[2], p[3], p[4], p[5]);
    else for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.stroke();
  };
  let ey = -8, gap = 26, er = 9;
  const INK = "#2b1230";
  const plus = PLUS[who]?.({ g, t, souffle: breathe * 2, paint, line, skin, dark, encre: INK });
  if (plus) ({ ey, gap, er } = plus);
  if (who === "loutre") {
    for (const k of [-1, 1]) paint(dark, k * 54, -44, 17), paint("#e7b98d", k * 54, -44, 8);
    paint(skin, 0, 0, 66, 60);
    paint(skin, 0, 92, 60, 60);
    paint("#f0d3b0", 0, 26, 40, 27);
    paint("#f0d3b0", 0, 100, 34, 44);
    paint(INK, 0, 8, 15, 10);
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) line("rgba(43,18,48,.5)", 2.5, k * 28, 22 + i * 7, k * 72, 12 + i * 13 + breathe * 2);
    ey = -14;
  } else if (who === "homard") {
    for (const k of [-1, 1]) {
      line(dark, 5, k * 16, -46, k * 40, -98 + breathe * 4, k * 78, -92 + breathe * 7);
      line(skin, 7, k * 22, -34, k * 24, -58);
      // Claws, held up like a boxer.
      paint(skin, k * 80, 34 + breathe * 3, 26, 32, k * 0.4);
      g.fillStyle = back;
      g.beginPath();
      g.moveTo(k * 82, -8 + breathe * 3);
      g.lineTo(k * 74, 28 + breathe * 3);
      g.lineTo(k * 96, 6 + breathe * 3);
      g.fill();
    }
    paint(skin, 0, 6, 52, 56);
    paint(skin, 0, 84, 46, 50);
    for (let i = 0; i < 3; i++) line(dark, 5, -40 + i * 3, 74 + i * 17, 0, 84 + i * 17, 40 - i * 3, 74 + i * 17);
    [ey, gap, er] = [-52, 24, 10];
    for (const k of [-1, 1]) paint("#fff", k * 24, ey, 17);
  } else if (who === "chevre") {
    for (const k of [-1, 1]) {
      line("#8d7a5d", 15, k * 20, -46, k * 30, -98, k * 62, -88);
      paint(dark, k * 66, -18, 28, 12, k * 0.35);
    }
    paint(skin, 0, -4, 48, 56);
    paint(skin, 0, 34, 34, 36);
    paint("#e9b7a4", 0, 48, 20, 13);
    g.fillStyle = skin;
    g.beginPath();
    g.moveTo(-15, 62);
    g.lineTo(0, 98 + breathe * 3);
    g.lineTo(15, 62);
    g.fill();
    paint(skin, 0, -50, 24, 15);
    [ey, gap] = [-12, 28];
  } else if (who === "hibou") {
    g.fillStyle = dark;
    for (const k of [-1, 1]) {
      g.beginPath();
      g.moveTo(k * 26, -52);
      g.lineTo(k * 62, -88);
      g.lineTo(k * 64, -28);
      g.fill();
    }
    paint(skin, 0, 12, 68, 70);
    paint("#cfc4ff", 0, 66, 42, 44);
    for (let i = 0; i < 5; i++) line(dark, 4, -20 + (i % 3) * 20 - (i > 2 ? -10 : 0), 58 + (i > 2 ? 14 : 0), -14 + (i % 3) * 20 - (i > 2 ? -10 : 0), 66 + (i > 2 ? 14 : 0), -8 + (i % 3) * 20 - (i > 2 ? -10 : 0), 58 + (i > 2 ? 14 : 0));
    [ey, gap, er] = [-8, 29, 13];
    for (const k of [-1, 1]) paint("#ffd23f", k * gap, ey, 30), paint("#fff", k * gap, ey, 23);
    g.fillStyle = "#ff9f1c";
    g.beginPath();
    g.moveTo(-10, 12);
    g.lineTo(10, 12);
    g.lineTo(0, 32);
    g.fill();
  } else if (who === "meduse") {
    for (let i = -2; i < 3; i++) line(i % 2 ? dark : skin, 11, i * 22, 30, i * 22 + sin(t * 2.2 + i) * 16, 62, i * 24 + cos(t * 2.2 + i) * 12, 104);
    g.globalAlpha = 0.95;
    g.fillStyle = skin;
    g.beginPath();
    g.moveTo(-70, 34);
    g.bezierCurveTo(-74, -86, 74, -86, 70, 34);
    for (let i = 0; i < 5; i++) g.quadraticCurveTo(56 - i * 28, 52 + breathe * 3, 42 - i * 28, 34);
    g.fill();
    g.globalAlpha = 0.4;
    paint("#fff", -30, -32, 15, 9, -0.6);
    g.globalAlpha = 1;
    [ey, gap] = [2, 26];
  } else if (plus) {
    // Already drawn.
  } else {
    for (const k of [-1, 1]) paint(skin, k * 50, -48, 25), paint("#c98f6f", k * 50, -48, 13);
    paint(skin, 0, 4, 72, 66);
    paint(skin, 0, 100, 80, 50);
    paint("#d9ab86", 0, 28, 34, 25);
    paint(INK, 0, 14, 14, 9);
    ey = -14;
  }
  if (look) cou(g, who, look, t);
  const pris = ETAT.n[who] ?? 0;
  if (pris > 0.04 && who !== "meduse" && !ETAT.fume) for (const k of [-1, 1]) (g.globalAlpha = min(0.75, pris)), paint("#ff4a5e", k * (gap + 14), ey + 25, 15, 10);
  g.globalAlpha = 1;
  // --- Eyes and mouth: the same for all -----------------------------------------------------
  const yeux = YEUX[look?.p?.[0] ?? 0], fard = look?.p?.[1] ?? 0;
  if (fard) g.save(), g.translate(0, ey + (who === "hibou" ? 42 : 27)), JOUES[fard].peins(g, gap + (who === "homard" ? 6 : 15), t), g.restore();
  for (const k of [-1, 1]) {
    // It goes to the eyes: pink, then red, then half shut.
    if (pris > 0.04 && ETAT.fume && !blink) {
      g.globalAlpha = min(1, pris * 2.4);
      const c = Math.round(225 - min(1, pris) * 105);
      paint(`rgb(255,${c},${c})`, k * gap, ey, er * 1.75);
      g.globalAlpha = 1;
      for (let i = 0; i < 3; i++) line("rgba(214,20,50,.75)", 2, k * gap + k * er * 1.7, ey - 6 + i * 6, k * gap + k * er * 1.05, ey - 3 + i * 4);
    }
    if (blink || joie > 0.85) line(INK, 6, k * gap - 11, ey + (joie > 0.85 ? 4 : 0), k * gap, ey - (joie > 0.85 ? 9 : -3), k * gap + 11, ey + (joie > 0.85 ? 4 : 0));
    else if (yeux.peins) yeux.peins(g, k, k * gap, ey, er, oeil, t);
    else {
      paint(INK, k * gap + oeil * 5, ey, er, er * (1.1 + max(0, -joie) * 0.2));
      paint("#fff", k * gap + oeil * 5 + 3, ey - er * 0.4, er * 0.32);
    }
  }
  if (pris > 0.04 && ETAT.fume && !blink && joie <= 0.85) for (const k of [-1, 1]) {
    g.fillStyle = who === "hibou" ? skin : dark;
    g.beginPath();
    g.arc(k * gap, ey, er * 1.95, PI + 0.35 - pris * 0.42, -0.35 + pris * 0.42);
    g.fill();
  }
  if (yeux.sur) for (const k of [-1, 1]) yeux.sur(g, k, k * gap, ey, er, t, skin);
  const my = plus ? plus.my : who === "homard" ? 8 : who === "hibou" ? 1e4 : who === "chevre" ? 54 : who === "meduse" ? 20 : 34, w = plus?.mw ?? 13;
  if (joie > 0.85) {
    g.fillStyle = INK;
    g.beginPath();
    g.ellipse(0, my, w, min(w, 17), 0, 0, PI);
    g.fill();
    if (plus?.dents) {
      g.fillStyle = "#fff";
      g.beginPath();
      for (let i = 0; i < 6; i++) g.moveTo(-w + (i * w) / 3, my), g.lineTo(-w + ((i + 1) * w) / 3, my), g.lineTo(-w + ((i + 0.5) * w) / 3, my + 9);
      g.fill();
    }
  } else if (plus?.dents) {
    // Even sad, one sees the teeth.
    const c = clamp(joie, -1, 1) * 13;
    line(INK, 5, -w, my + (joie < 0 ? 5 : 0), 0, my + c, w, my + (joie < 0 ? 5 : 0));
    g.fillStyle = "#fff";
    for (let i = 1; i < 6; i++) {
      const q = i / 6, x = -w + 2 * w * q, y = my + (joie < 0 ? 5 : 0) + (c - (joie < 0 ? 5 : 0)) * 2 * q * (1 - q);
      g.beginPath(), g.moveTo(x - 4.5, y + 1), g.lineTo(x + 4.5, y + 1), g.lineTo(x, y + 9), g.fill();
    }
  } else line(INK, 5, -w, my + (joie < 0 ? 5 : 0), 0, my + clamp(joie, -1, 1) * 13, w, my + (joie < 0 ? 5 : 0));
  if (look) {
    visage(g, who, look, t, ey, gap, er, my);
    // A hat is taller than any medal.
    if (rond) g.restore(), pose();
    coiffe(g, who, look, t);
  } else if (rond) g.restore();
  g.restore();
}
