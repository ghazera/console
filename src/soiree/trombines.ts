// Your faces, cut out with scissors: a photograph becomes a cardboard head with a jaw that opens. Nothing leaves the wall, nothing is kept.
import { DEUX, type Jeu, type Qui } from "./jeu";
import { autre, son } from "./outils";
import { back, clamp, cos, disc, floor, lerp, max, min, PI, random, sin, smooth, TAU, write, type G } from "./pinceau";
import type { Tete } from "./textes";
import { TEINTES, tete, VRAIES } from "./tetes";
import { coiffe, LOOKS, visage } from "./garde-robe";
import { INK, rond } from "./traits";

/** Size of the cut-out, and how far the face goes in it. */
export const LT = 260, HTT = 330, RXT = 0.36, RYT = 0.375, CYT = 0.53;
export interface Trombine { c: HTMLCanvasElement; /** The mouth, 0..1 from the top of the cut-out. */ b: number }
export const POSES = {
  normale: ["Regardez l’appareil. Normalement.", "Une photo d’identité. Ne souriez pas.", "Votre tête du lundi."],
  joie: ["Vous venez de marquer !", "Vous avez gagné un jambon !", "On vous a cru !"],
  peine: ["Vous venez d’encaisser un but.", "Il n’y a plus de fromage.", "On vous a vu."],
  peur: ["Il y a quelqu’un derrière vous.", "Votre banquier est à la porte.", "Le chat a parlé."],
  amour: ["Vous tombez amoureux d’un poulet rôti.", "Vous regardez l’autre dormir. En moto.", "Un baiser, à l’appareil."],
  colere: ["On a mangé votre dernière part.", "Quelqu’un a touché au thermostat.", "Il a dit pain au chocolat. Ou chocolatine."],
} as const;
export type PoseT = keyof typeof POSES;
/** Those of tonight: one of each, by head; they go with the page. */
const SOIR = new Map<string, Trombine>();
const cleT = (who: Tete, p: PoseT) => `${who}:${p}`, cle = (j: Jeu, i: Qui, p: PoseT) => cleT(j.nom(i), p);
/** The one asked for; failing that, any other of the same person. */
export const trombineDe = (j: Jeu, i: Qui, p: PoseT = "normale") => trombineT(modele(j, i), p);
/** Whose face it is: the one who sat for it, whoever holds the scissors now. */
export const modele = (j: Jeu, i: Qui): Tete => (j.camps?.acteurs && j.gens[j.camps.acteurs[i]].id) || j.nom(i);
function trombineT(who: Tete, p: PoseT): Trombine | null {
  const la = SOIR.get(cleT(who, p));
  if (la) return la;
  for (const q of Object.keys(POSES) as PoseT[]) { const t = SOIR.get(cleT(who, q)); if (t) return t; }
  return null;
}
export const oublieTrombines = () => (SOIR.clear(), (Object.keys(VRAIES) as Tete[]).forEach((k) => delete VRAIES[k]));
/** Somebody else puts this head on: the photographs were not of them. */
export const oublieTete = (who: Tete) => { delete VRAIES[who]; for (const p of Object.keys(POSES) as PoseT[]) SOIR.delete(cleT(who, p)); };
/** The animal steps aside, or comes back. */
export const vraieTete = (j: Jeu, i: Qui, on: boolean, neuve = false) => vraieT(j.nom(i), on, neuve);
function vraieT(who: Tete, on: boolean, neuve = false) {
  const i = who.length % 2, n = (VRAIES[who]?.n ?? 0) + (neuve ? 1 : 0);
  if (!n) return;
  VRAIES[who] = { on, n, peins: (g, x, y, r, m) => {
    const joie = m.joie ?? 0.4, T = trombineT(who, joie > 0.8 ? "joie" : joie < -0.3 ? "peine" : "normale");
    if (!T) return (VRAIES[who]!.on = false), tete(g, who, x, y, r, m);
    if (m.rond !== false) (g.fillStyle = TEINTES[who][2]), disc(g, x, y, r), g.fill();
    trombine(g, T, who, x, y + r * 0.03, r * 1.04, { penche: 0.05 * sin(m.t * 1.7 + i), sy: 1 + 0.012 * sin(m.t * 2.2), bouche: joie > 0.85 ? 0.22 + 0.2 * sin(m.t * 9 + i) : 0 });
    // What was chosen in the wardrobe is worn over the photograph.
    const l = LOOKS[who];
    if (l && (l.l[2] || l.l[3])) g.save(), g.translate(x, y), g.rotate(0.05 * sin(m.t * 1.7 + i)), g.scale(r / 100, r / 100), l.l[3] && (g.save(), g.translate(0, -8), g.scale(1.18, 1.18), visage(g, "panda", { ...l, l: [0, 0, 0, l.l[3], 0, 0] }, m.t, 0, 25, 11, 0), g.restore()), g.translate(0, -18), g.scale(1.04, 1.04), coiffe(g, "panda", l, m.t), g.restore();
  } };
}
/** A picture arrives in pieces, from a telephone that has time. */
const MORCEAUX: Partial<Record<Tete, string[]>> = {}, TRAITS: Partial<Record<Tete, number[]>> = {};
export function tronche(who: Tete, r: { a: "photo" | "mine" | "oui" | "non"; d?: string; k?: number; sur?: number; o?: number[] }, fini: () => void) {
  if (r.a === "oui" || r.a === "non") return vraieT(who, r.a === "oui"), fini();
  if (r.a === "mine") return void (TRAITS[who] = Array.isArray(r.o) && r.o.length === 6 ? r.o.map(Number) : undefined);
  const { d, k = -1, sur = 0 } = r;
  if (typeof d !== "string" || !(sur >= 1 && sur <= 8) || !(k >= 0 && k < sur) || d.length > 50000) return;
  const l = k ? (MORCEAUX[who] ??= []) : (MORCEAUX[who] = []);
  l[k] = d;
  if (l.filter((x) => x !== undefined).length < sur) return;
  const url = l.join(""), img = new Image(), o = TRAITS[who];
  delete MORCEAUX[who], delete TRAITS[who];
  if (!jpeg.test(url)) return;
  // The others were of somebody who looked different.
  (img.onload = () => { for (const p of Object.keys(POSES) as PoseT[]) SOIR.delete(cleT(who, p)); SOIR.set(cleT(who, "normale"), decoupe(img, o)), vraieT(who, true, true), fini(); }), (img.src = url);
}
/** The edge the scissors leave: nearly an egg, with flat bits. */
function bord(g: G, k = 1) {
  g.beginPath();
  for (let q = 0; q <= 26; q++) { const a = (q / 26) * TAU - PI / 2, u = 1 + 0.018 * sin(q * 2.7) + 0.012 * cos(q * 5.1), haut = sin(a) < 0 ? 1.1 : 1; g.lineTo(LT / 2 + cos(a) * LT * RXT * 1.09 * u * k * (1 - 0.1 * max(0, sin(a))), HTT * CYT + sin(a) * HTT * RYT * 1.07 * u * k * haut); }
  g.closePath();
}
/** Fewer tones, stronger colours, dark lines where the light changes: ink on cardboard. */
function encre(c: HTMLCanvasElement) {
  const g = c.getContext("2d")!, w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data, l = new Float32Array(w * h);
  let bas = 255, haut = 0;
  for (let i = 0, p = 0; i < l.length; i++, p += 4) l[i] = d[p] * 0.3 + d[p + 1] * 0.59 + d[p + 2] * 0.11;
  // The light of a living room at midnight: stretched to the whole range, leaving out the extremes.
  const tri = Array.from({ length: 400 }, (_, q) => { const a = (q * 2.399963) % TAU, r = Math.sqrt(q / 400); return l[floor(h * CYT + sin(a) * r * h * RYT) * w + floor(w / 2 + cos(a) * r * w * RXT)] ?? 0; }).sort((a, b) => a - b);
  (bas = tri[12]), (haut = max(tri[388], bas + 40));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, p = i * 4, v = clamp((l[i] - bas) / (haut - bas)), q = (floor(v * 6) + smooth((v * 6 - floor(v * 6) - 0.36) * 3.6)) / 6, k = (24 + 224 * lerp(v, q, 0.75)) / max(8, l[i]);
    const gx = l[i + (x < w - 2 ? 2 : 0)] - l[i - (x > 1 ? 2 : 0)], gy = l[i + (y < h - 2 ? 2 * w : 0)] - l[i - (y > 1 ? 2 * w : 0)], trait = 1 - 0.62 * smooth((Math.abs(gx) + Math.abs(gy)) / (haut - bas) * 1.5 - 0.42), m = l[i] * k;
    for (let z = 0; z < 3; z++) d[p + z] = clamp((m + (d[p + z] * k - m) * 1.38) * trait + (z ? 0 : 5), 0, 255);
  }
  g.putImageData(im, 0, 0);
}
/** Each point takes after its neighbours, but only those that look like it: spots go, outlines stay. */
function lisse(g: G) {
  const w = LT, h = HTT, im = g.getImageData(0, 0, w, h), d = im.data;
  for (let tour = 0; tour < 2; tour++) {
    const s = new Uint8ClampedArray(d);
    for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
      const p = (y * w + x) * 4; let r = s[p] * 2, v = s[p + 1] * 2, b = s[p + 2] * 2, n = 2;
      for (const q of [-4, 4, -w * 4, w * 4, -8, 8, -w * 8, w * 8, -w * 4 - 4, -w * 4 + 4, w * 4 - 4, w * 4 + 4]) if (Math.abs(s[p + q] - s[p]) + Math.abs(s[p + q + 1] - s[p + 1]) + Math.abs(s[p + q + 2] - s[p + 2]) < 78) (r += s[p + q]), (v += s[p + q + 1]), (b += s[p + q + 2]), n++;
      (d[p] = r / n), (d[p + 1] = v / n), (d[p + 2] = b / n);
    }
  }
  g.putImageData(im, 0, 0);
}
/** `o`: what the telephone measured. Without it, the oval that was drawn on its screen will do. */
export function decoupe(img: CanvasImageSource & { width: number; height: number }, o?: number[]): Trombine {
  const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true })!, W = img.width, H = img.height;
  (c.width = LT), (c.height = HTT);
  const sur = !!o && o.length === 6 && o.every(Number.isFinite) && o[2] > 0.08 && o[3] > 0.08 && o[2] < 0.7 && o[3] < 0.7, [cx, cy, rx, ry, b, a] = sur ? o! : [0.5, 0.48, 0.3, 0.32, 0.72, 0], pen = clamp(a, -0.6, 0.6);
  // The same width for everybody, but nobody is stretched.
  const z = max((LT * RXT) / (rx * W), (HTT * RYT) / (ry * H) * 0.94), fond = document.createElement("canvas"), f = fond.getContext("2d")!;
  (fond.width = LT / 2), (fond.height = HTT / 2), (f.imageSmoothingQuality = "high"), f.scale(0.5, 0.5), f.translate(LT / 2, HTT * CYT), f.rotate(-pen), f.scale(z, z), f.drawImage(img, -cx * W, -cy * H);
  // Drawn small, then large: the grain of the evening is gone.
  (g.imageSmoothingQuality = "high"), g.drawImage(fond, 0, 0, LT, HTT), lisse(g), encre(c);
  const p = document.createElement("canvas"), h = p.getContext("2d")!;
  (p.width = LT), (p.height = HTT), (h.lineJoin = "round");
  bord(h, 1.075), (h.fillStyle = INK), h.fill(), bord(h, 1.045), (h.fillStyle = "#fffaf0"), h.fill(), h.save(), bord(h, 0.975), h.clip(), h.drawImage(c, 0, 0), h.restore();
  return { c: p, b: clamp(CYT + ((sur ? clamp(b, 0.6, 0.88) : 0.76) - 0.5) * 2 * ry * H * z / HTT + 0.006, 0.6, 0.86) };
}
export interface JeuDeTete { /** Mouth, 0..1. */ bouche?: number; penche?: number; /** Squashed: 1 is not at all. */ sy?: number; miroir?: boolean; t?: number; joie?: number }
/** `r`: half the height. Without a photograph, the animal. */
export function trombine(g: G, T: Trombine | null, who: Tete, x: number, y: number, r: number, m: JeuDeTete = {}) {
  g.save(), g.translate(x, y), g.rotate(m.penche ?? 0), g.scale((m.miroir ? -1 : 1) * (2 - (m.sy ?? 1)), m.sy ?? 1);
  if (!T) { tete(g, who, 0, 0, r * 0.86, { t: m.t ?? 0, joie: m.joie ?? 0.4 }), g.restore(); return; }
  const h = (r * 2) / (RYT * 2.2), w = (h * LT) / HTT, k = clamp(m.bouche ?? 0), yb = T.b * HTT, top = -h * CYT, bas = k * h * 0.13;
  if (k > 0.03) {
    // What is behind a jaw: dark, a row of teeth, a tongue.
    const y0 = top + T.b * h, large = w * 0.24;
    g.fillStyle = INK, g.beginPath(), g.moveTo(-large * 1.32, y0 - 3), g.lineTo(large * 1.32, y0 - 3), g.lineTo(large * 1.2, y0 + bas + 5), g.lineTo(-large * 1.2, y0 + bas + 5), g.fill();
    g.fillStyle = "#5a1022", g.fillRect(-large, y0, large * 2, bas + 2), rond(g, "#e0506e", 0, y0 + bas + 3, large * 0.62, bas * 0.55), (g.fillStyle = "#fffdf5"), g.fillRect(-large * 0.72, y0 - 2, large * 1.44, min(h * 0.022, bas * 0.4));
  }
  g.drawImage(T.c, 0, 0, LT, yb, -w / 2, top, w, h * T.b);
  g.save(), g.translate(0, top + h * T.b + bas), g.rotate(k * 0.03), g.drawImage(T.c, 0, yb, LT, HTT - yb, -w / 2, 0, w, h * (1 - T.b)), g.restore();
  g.restore();
}
/** A flapping jaw for somebody who talks: never quite regular. */
export const cause = (t: number, i = 0) => clamp(0.5 + 0.5 * sin(t * 17 + i * 2) + 0.35 * sin(t * 7.3 + i));
const jpeg = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/;
/** Both of you in front of the camera, one face after the other. True when everybody has at least one. */
export async function pose(j: Jeu, voulues: PoseT[], titre: string, fond = "#241038"): Promise<boolean> {
  const manque = DEUX.map((i) => voulues.filter((p) => !SOIR.has(cle(j, i, p)))), n = [0, 0], fini = DEUX.map((i) => !manque[i].length), pris: { i: Qui; T: Trombine; de: number; p: PoseT }[] = [], bits: Record<string, string[]> = {}, mines: Record<string, number[]> = {}; let demande = -1; const dit = DEUX.map((i) => manque[i].map((p) => { const l = POSES[p]; return l[floor(random() * l.length)]; })), rate = [0, 0];
  const c = j.camps; if (c) c.acteurs = [c.mene(0), c.mene(1)];
  if (fini[0] && fini[1]) return true;
  if (c) c.prive = true;
  const total = max(manque[0].length, manque[1].length), vue = (i: Qui) => (fini[i] ? { t: "mur" as const, mot: "Dans la boîte" } : { t: "photo" as const, dit: dit[i][n[i]], pose: n[i], encore: rate[i] });
  j.tableau((g, u) => {
    const T = j.scene.t;
    g.fillStyle = fond, g.fillRect(0, 0, 1600, 900), g.save(), g.translate(800, 470), (g.fillStyle = "rgba(255,255,255,.035)");
    for (let q = 0; q < 12; q += 2) g.beginPath(), g.moveTo(0, 0), g.arc(0, 0, 1200, (q * TAU) / 12 + T * 0.05, ((q + 1) * TAU) / 12 + T * 0.05), g.fill();
    g.restore(), write(g, demande > 0 ? "Partout, toute la soirée ?" : titre, 800, 104 - 60 * (1 - smooth(u * 3)), { size: 76, color: "#ffe36b", shade: "rgba(0,0,0,.5)" });
    DEUX.forEach((i) => {
      const x = i ? 1170 : 430, dernier = pris.filter((p) => p.i === i).pop(), la = dernier ? back((j.temps - dernier.de) * 2.4) : 0;
      // The frame, and the red light.
      g.save(), g.translate(x, 470), g.rotate((i ? 1 : -1) * 0.025), (g.fillStyle = INK), g.fillRect(-222, -272, 444, 560), (g.fillStyle = "#fffaf0"), g.fillRect(-212, -262, 424, 540), (g.fillStyle = i ? "#2f86c4" : "#d8446f"), g.fillRect(-188, -238, 376, 430);
      g.save(), g.beginPath(), g.rect(-188, -238, 376, 430), g.clip();
      if (dernier) trombine(g, dernier.T, j.nom(i), 0, 10 + (1 - la) * 300, 182, { penche: (1 - la) * 0.5 + 0.03 * sin(T * 2 + i), bouche: clamp(1.4 - (j.temps - dernier.de) * 1.5), t: T });
      else tete(g, j.nom(i), 0, 0, 118 + 4 * sin(T * 4 + i), { t: T, joie: 0.4 });
      if (dernier && j.temps - dernier.de < 0.35) (g.fillStyle = `rgba(255,255,255,${1 - (j.temps - dernier.de) / 0.35})`), g.fillRect(-188, -238, 376, 430);
      g.restore();
      for (let q = 0; q < total; q++) rond(g, INK, (q - (total - 1) / 2) * 46, 236, 16), rond(g, q < n[i] || fini[i] ? "#57c98a" : "#e6dcc8", (q - (total - 1) / 2) * 46, 236, 12);
      g.restore();
      if (!fini[i]) write(g, dit[i][n[i]] ?? "", x, 812, { size: 44, w: 620, rows: 2, color: "#fff6e2", shade: "rgba(0,0,0,.6)" });
    });
  });
  j.seuls = true, DEUX.forEach((i) => j.montre(i, vue(i)));
  const suit = (i: Qui) => { if (++n[i] >= manque[i].length) (fini[i] = true), (j.fait[i] = true), j.montre(i, vue(i)); else j.change(i, vue(i)); };
  j.ecoute = (i, r) => {
    if (fini[i]) return;
    if (r.r === "passe") return void ((fini[i] = j.fait[i] = true), j.montre(i, { t: "mur", mot: "Sans la photo" }));
    if (r.r === "mine") return void (Array.isArray(r.o) && r.o.length === 6 && (mines[`${i}${r.p}`] = r.o.map(Number)));
    if (r.r !== "photo" || r.p !== n[i] || typeof r.d !== "string" || !(r.sur >= 1 && r.sur <= 8) || !(r.k >= 0 && r.k < r.sur) || r.d.length > 50000) return;
    const c = `${i}${r.p}`, l = r.k ? (bits[c] ??= []) : (bits[c] = []), la = n[i];
    l[r.k] = r.d;
    if (l.filter((x) => x !== undefined).length < r.sur) return;
    const url = l.join(""), rat = () => { if (!fini[i] && n[i] === la) (rate[i] += 1), j.change(i, vue(i)); };
    delete bits[c];
    if (!jpeg.test(url)) return rat();
    const img = new Image();
    (img.onerror = rat), (img.onload = () => {
      if (fini[i] || n[i] !== la) return;
      const p = manque[i][la], T = decoupe(img, mines[c]);
      SOIR.set(cle(j, i, p), T), (VRAIES[j.nom(i)] ? vraieTete(j, i, VRAIES[j.nom(i)]!.on, true) : 0), pris.push({ i, T, de: j.temps, p }), j.sono.jouer("photo", son(i)), suit(i);
    });
    img.src = url;
  };
  const s = c ? 30 + 12 * total : 30 + 22 * total;
  j.compte(s), await j.jusqua(() => fini[0] && fini[1], s), j.compte(null), (j.ecoute = null), (j.fait = [false, false]);
  await j.attendre(pris.length ? 1.1 : 0.2);
  // Asked once: the wardrobe can change it later.
  const neufs = DEUX.filter((i) => pris.some((p) => p.i === i) && !VRAIES[j.nom(i)]);
  if (neufs.length) {
    const rep: (boolean | null)[] = DEUX.map((i) => (neufs.includes(i) ? null : false));
    demande = j.temps, neufs.forEach((i) => j.montre(i, { t: "choix", dit: "Cette tête partout, toute la soirée ?", options: ["Oui, ma vraie tête", "Non, l’animal"] }));
    j.ecoute = (i, r) => { if (r.r !== "choix" || rep[i] !== null || (r.i !== 0 && r.i !== 1)) return; (rep[i] = r.i === 0), (j.fait[i] = true), vraieTete(j, i, r.i === 0, true), j.sono.jouer(r.i ? "tic" : "pop", son(i)), j.montre(i, { t: "mur", mot: r.i ? "L’animal reste" : "C’est vous, partout" }); };
    j.compte(14), await j.jusqua(() => rep.every((x) => x !== null), 14), j.compte(null), (j.ecoute = null), (j.fait = [false, false]);
    neufs.forEach((i) => rep[i] === null && vraieTete(j, i, false, true)), await j.attendre(0.5);
  }
  if (c) c.prive = false, (c.acteurs = [c.mene(0), c.mene(1)]);
  // Somebody without a camera plays with the animal: nobody is left out.
  return DEUX.every((i) => trombineDe(j, i) !== null || trombineDe(j, autre(i)) !== null);
}
/** A cardboard body has a neck: the little shadow under the chin. */
export const ombreDeTete = (g: G, x: number, y: number, r: number) => ((g.fillStyle = "rgba(29,10,34,.35)"), disc(g, x, y, r * 0.5, r * 0.12), g.fill());
