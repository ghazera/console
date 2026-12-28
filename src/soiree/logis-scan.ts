// Filming a living room: the corners, the ceiling, all the way round, then the floor. On the wall it builds itself, wall after wall.
import { son } from "./outils";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement } from "./joute";
import { auSol, cap, type Cliche360, DEG, DEMI, egalise, OEIL, pente, type Piece, type Pose, raccorde, redresse, tour, type V3 } from "./logis";
import { oeil3, type Photo360 } from "./logis3d";
import { accroche, Salon, titreL } from "./logis-salon";
import { ENCRE, plein } from "./pantins";
import { back, box, clamp, cos, disc, floor, hypot, lerp, max, min, PI, sin, smooth, TAU, write, type G } from "./pinceau";
import { tete } from "./tetes";
import { toileDe } from "./traits";
import type { Reponse, Vue } from "./vues";

type VL = Extract<Vue, { t: "logis" }>;
export const attendMur = (j: Jeu, mot = "Regardez l’écran.") => j.tous({ t: "mur", mot });
/** Both aim at the wall, and say so: from there on, their north is the wall. */
export async function cale(j: Jeu, s: Salon, mot = "Visez le milieu de l’écran") {
  const la: [boolean, boolean] = [false, false], pas = battement(j), de = j.temps; accroche(j, (g) => { const t = j.temps, dt = pas(); s.papier(g); s.d.rend(s.tourne(dt), t, {}), (g.globalAlpha = 0.35), s.pose(g), (g.globalAlpha = 1); cible(g, 800, 450, t, clamp((t - de) * 2)); titreL(g, "Au milieu de la pièce, côte à côte", 96, 58); DEUX.forEach((i) => tete(g, j.nom(i), i ? 1130 : 470, 470, 66, { t: j.scene.t, joie: la[i] ? 1 : 0 })); DEUX.forEach((i) => la[i] && write(g, "Calé", i ? 1130 : 470, 580, { size: 40, color: "#7be0a6", shade: "#0b1533" })); });
  j.tous({ t: "logis", ph: "mire", mot, piece: s.reel ? s.piece : undefined, demi: s.reel ? s.demi : undefined }); j.ecoute = (i, r) => { if (r.r === "logis" && r.a === "mire" && !la[i]) (la[i] = true), j.sono.jouer("scan_coin", { vol: 0.6, ...son(i) }); };
  await j.jusqua(() => la[0] && la[1], 60), (j.ecoute = null), await j.attendre(0.5);
}
function cible(g: G, x: number, y: number, t: number, u: number) { g.save(), g.translate(x, y), g.scale(back(u), back(u)); for (const [r, c] of [[150, "#ff4f6d"], [112, "#fffdf4"], [74, "#ff4f6d"], [36, "#fffdf4"]] as const) disc(g, 0, 0, r + 3 * sin(t * 3 + r)), plein(g, c, r === 150 ? 8 : 0); disc(g, 0, 0, 12), plein(g, ENCRE, 0), g.restore(); }
/** The pieces of a picture, put back together. */
export class Bobines {
  private l = new Map<string, string[]>();
  recoit(r: Reponse, pret: (g: "coin" | "tour" | "bas", i: number, img: HTMLImageElement, q: Pose, demi: number) => void) {
    if (r.r !== "vue360" || typeof r.d !== "string" || r.d.length > 50000 || !(r.sur >= 1 && r.sur <= 6) || !(r.k >= 0 && r.k < r.sur) || !["coin", "tour", "bas"].includes(r.g) || !(r.i >= 0 && r.i < 40) || !Array.isArray(r.m) || r.m.length < 10 || !r.m.every((x) => Number.isFinite(x) && Math.abs(x) < 2)) return;
    const id = `${r.g}${r.i}`, b = r.k ? (this.l.get(id) ?? []) : []; (b[r.k] = r.d), this.l.set(id, b); if (b.filter((x) => x !== undefined).length < r.sur) return; const url = b.join(""); this.l.delete(id); if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(url)) return;
    const img = new Image(), m = r.m, q: Pose = [[m[0], m[1], m[2]], [m[3], m[4], m[5]], [m[6], m[7], m[8]]]; (img.onload = () => pret(r.g, r.i, img, q, m[9])), (img.src = url);
  }
}
const ptit = (img: HTMLImageElement, q: Pose): Cliche360 => { const h = 160, w = max(24, Math.round((h * img.naturalWidth) / img.naturalHeight)), d = toileDe(w, h, (g) => g.drawImage(img, 0, 0, w, h)).getContext("2d")!.getImageData(0, 0, w, h).data, gris = new Float32Array(w * h); for (let i = 0; i < gris.length; i++) gris[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.6 + d[i * 4 + 2] * 0.1; return { gris, w, h, pose: q }; };
/** What nobody filmed takes the colour of what is next to it. */
function bandes(l: Photo360[], demi: number, k: number[]): HTMLCanvasElement {
  const W = 36, H = 16, s = new Float32Array(W * H * 4), p = toileDe(9, 16, () => 0), pg = p.getContext("2d", { willReadFrequently: true })!; l.forEach((c, n) => { pg.drawImage(c.img, 0, 0, 9, 16); const d = pg.getImageData(0, 0, 9, 16).data, r = c.img.width / c.img.height; for (let y = 0; y < 16; y++) for (let x = 0; x < 9; x++) { const a = (((x + 0.5) / 9) * 2 - 1) * demi * r, b = (1 - ((y + 0.5) / 16) * 2) * demi, v = [0, 1, 2].map((m) => c.pose[2][m] + c.pose[0][m] * a + c.pose[1][m] * b) as V3, i = (floor((0.5 - pente(v) / PI) * H) * W + (floor((cap(v) / TAU + 0.5) * W) % W)) * 4; for (const m of [0, 1, 2]) s[i + m] += min(255, d[(y * 9 + x) * 4 + m] * k[n]); s[i + 3]++; } });
  for (let t = 0; t < 40; t++) { const o = s.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (s[i + 3]) continue; for (const [a, b] of [[1, 0], [W - 1, 0], [0, 1], [0, -1]]) { const q = y + b; if (q < 0 || q >= H) continue; const n = (q * W + ((x + a) % W)) * 4; if (s[n + 3]) for (const m of [0, 1, 2, 3]) o[i + m] += m < 3 ? (s[n + m] / s[n + 3]) * 0.96 : 1; } } s.set(o); }
  return toileDe(W * 4, H * 4, (g) => { const im = g.createImageData(W, H); for (let i = 0; i < W * H; i++) for (const m of [0, 1, 2, 3]) im.data[i * 4 + m] = m < 3 ? s[i * 4 + m] / max(1, s[i * 4 + 3]) : 255; const c = toileDe(W, H, (q) => q.putImageData(im, 0, 0)); (g.imageSmoothingEnabled = true), (g.imageSmoothingQuality = "high"), g.drawImage(c, 0, 0, W * 4, H * 4); });
}
/** `false`: they would rather borrow Marcel's. */
export async function scanne(j: Jeu, s: Salon, qui: Qui): Promise<boolean> {
  const autre: Qui = qui ? 0 : 1, pas = battement(j), coins: [number, number][] = [], poses: number[] = [], b = new Bobines(), photos: { g: string; i: number; img: HTMLImageElement; pose: Pose; demi: number; de: number }[] = []; let etape: "coins" | "plafond" | "tour" | "bas" | "calcul" | "voila" = "coins", de = j.temps, faux = false, haut = 0.02, but = 0.02, avance = 0, boulot: (() => void) | null = null;
  const vers_ = (e: typeof etape) => ((etape = e), (de = j.temps)); s.d.vu = 0.02, s.d.lave();
  const plan = (p: Piece) => { s.d.monte(p); };
  accroche(j, (g) => {
    const t = j.temps, dt = pas(), u = t - de; s.papier(g); boulot?.();
    if (etape === "coins") {
      const o = oeil3([8 * sin(t * 0.08), 7, 8 * cos(t * 0.08)], [0, -1.2, 0], 0.62); s.d.regarde(o); const sol = (x: number, z: number) => s.ou([x, -OEIL, z])!;
      (g.lineWidth = 1.6), (g.strokeStyle = "rgba(170,215,255,.28)"); for (let i = -4; i <= 4; i++) for (const m of [0, 1]) { const a = m ? sol(i, -4) : sol(-4, i), q = m ? sol(i, 4) : sol(4, i); g.beginPath(), g.moveTo(a.x, a.y), g.lineTo(q.x, q.y), g.stroke(); }
      const l = coins.map((c, i) => ({ q: sol(...c), k: back(clamp((t - poses[i]) * 2.6)) })), moi = sol(0, 0); disc(g, moi.x, moi.y, 20 + 14 * ((t * 0.9) % 1), 9 + 6 * ((t * 0.9) % 1)), (g.strokeStyle = `rgba(255,210,63,${1 - ((t * 0.9) % 1)})`), (g.lineWidth = 5), g.stroke(), tete(g, j.nom(qui), moi.x, moi.y - 50, 40, { t: j.scene.t, joie: 0.6 }), tete(g, j.nom(autre), moi.x + 62, moi.y - 34, 30, { t: j.scene.t, joie: 0.2 });
      (g.lineCap = g.lineJoin = "round"), g.beginPath(), l.forEach(({ q }) => g.lineTo(q.x, q.y)), l.length > 3 && g.closePath(), (g.strokeStyle = "rgba(6,12,30,.7)"), (g.lineWidth = 15), g.stroke(), (g.strokeStyle = "#ffd23f"), (g.lineWidth = 8), g.stroke();
      l.forEach(({ q, k }, i) => { g.beginPath(), g.moveTo(q.x, q.y), g.quadraticCurveTo(q.x - 30 * k, q.y - 44 * k, q.x, q.y - 88 * k), g.quadraticCurveTo(q.x + 30 * k, q.y - 44 * k, q.x, q.y), plein(g, "#ff5d8f", 5), k > 0.2 && write(g, String(i + 1), q.x, q.y - 54 * k, { size: 32 * k }); });
    } else {
      haut = lerp(haut, but, 1 - Math.exp(-dt * 3.4)); if (Math.abs(haut - s.piece.haut) > 0.004) plan({ ...s.piece, haut: max(0.02, haut) });
      const v = etape === "voila" ? smooth(clamp(u / 2.6)) : 0; s.d.vu = etape === "plafond" ? 0.02 : etape === "voila" ? 1.1 * v : 1.1; const o = s.tourne(dt, etape === "voila" ? lerp(1.1, 0.16, clamp(u / 3.4)) : 0.14, lerp(0.72, 0.62, v), etape === "voila" ? lerp(1.12, 0.98, v) : 1.04); s.d.rend(o, t, { feuilles: etape === "voila" && u > 2.4 ? s.marcel(o, t) : [] }), s.pose(g, 20);
      if (etape === "tour" || etape === "bas") {
        // Each of them flies to its wall.
        for (const p of photos) { const k = clamp((t - p.de) * 1.7); if (k >= 1) continue; const f = p.pose[2], a = s.ou([f[0] * 1.8, f[1] * 1.8, f[2] * 1.8]) ?? { x: 800, y: 450 }, e = smooth(k), x = lerp(qui ? 1370 : 230, a.x, e), y = lerp(700, a.y, e) - 120 * sin(e * PI), h = lerp(300, 60, e), w = (h * p.img.naturalWidth) / p.img.naturalHeight; g.save(), g.translate(x, y), g.rotate(0.5 * (1 - e) * sin(p.i * 2.3)), (g.fillStyle = "#fffdf4"), g.fillRect(-w / 2 - 7, -h / 2 - 7, w + 14, h + 24), g.drawImage(p.img, -w / 2, -h / 2, w, h), g.restore(); }
        const N = etape === "tour" ? 18 : 7, X = qui ? 1450 : 150; for (let i = 0; i < N; i++) { const a = (i / N) * TAU - PI / 2; g.beginPath(), g.arc(X, 780, 104, a - (0.42 * TAU) / N, a + (0.42 * TAU) / N), (g.lineWidth = 15), (g.lineCap = "butt"), (g.strokeStyle = photos.some((p) => p.g === etape && p.i === i) ? "#7be0a6" : "rgba(255,255,255,.2)"), g.stroke(); } 
      }
      if (etape === "calcul") box(g, 520, 112, 560, 30, 15), plein(g, "#0b1533", 6), box(g, 526, 118, 548 * clamp(avance), 18, 9), plein(g, "#ffd23f", 0);
      if (etape !== "voila") tete(g, j.nom(qui), qui ? 1450 : 150, 790, 70, { t: j.scene.t, joie: 0.7 });
    }
    titreL(g, { coins: ["Le premier coin", "Le deuxième", "Le troisième", "Le dernier", ""][coins.length] || "Voilà", plafond: "Et le plafond", tour: "Un tour complet, doucement", bas: "Le même, vers le sol", calcul: "On recolle", voila: s.reel ? "Chez vous" : "" }[etape]);
  });
  const vue = (p: Partial<VL>) => { j.montre(qui, { t: "logis", ph: "coins", mot: "", ...p } as VL), j.montre(autre, { t: "mur", mot: "Restez derrière la caméra." }); };
  j.ecoute = (i, r) => {
    if (i !== qui) return; b.recoit(r, (g, k, img, q, demi) => { if (photos.some((p) => p.g === g && p.i === k)) return; photos.push({ g, i: k, img, pose: q, demi, de: j.temps }); if (g !== "coin") j.sono.jouer("scan_photo", { vol: 0.5, rate: 0.9 + 0.02 * photos.length }), boulotPose(photos[photos.length - 1]); });
    if (r.r !== "logis" || typeof r.a !== "string") return; const c = Number(r.c) || 0, p = Number(r.p) || 0;
    if (r.a === "sans") faux = true;
    else if (r.a === "efface" && etape === "coins") coins.pop(), poses.pop(), photos.pop(), j.change(qui, { coins: [...coins] } as Partial<Vue>);
    else if (r.a === "coin" && etape === "coins" && coins.length < 4 && p < -5 * DEG) { const q = auSol(c, p); if (coins.some((x) => hypot(x[0] - q[0], x[1] - q[1]) < 0.4)) return void j.signe(qui, "non"); coins.push(q), poses.push(j.temps), j.sono.jouer("scan_coin", { vol: 0.8, rate: 0.9 + 0.1 * coins.length }), j.change(qui, { coins: [...coins], mot: ["", "Le deuxième coin", "Le troisième", "Le dernier", "Voilà"][coins.length] } as Partial<Vue>); }
    else if (r.a === "plafond" && etape === "plafond" && p > 3 * DEG) { const q = s.piece.coins, n = q.reduce((m, x) => (Math.abs(tour(Math.atan2(x[0], -x[1]) - c)) < Math.abs(tour(Math.atan2(m[0], -m[1]) - c)) ? x : m), q[0]); (but = clamp(OEIL + hypot(n[0], n[1]) * Math.tan(p), 2.1, 4.6)), j.sono.jouer("scan_coin", { vol: 0.8, rate: 1.4 }), vers_("tour"); }
    else if ((r.a === "tour" || r.a === "bas") && etape === r.a) avance = 9;
  };
  // Laid on the wall one at a time, between two pictures.
  const file: Photo360[] = [], boulotPose = (p: (typeof photos)[number]) => { file.push({ img: p.img, pose: p.pose }); let fois = 0; boulot ??= () => { const x = file.shift(); if (!x || fois > 90) return void (boulot = null); fois++, s.d.cuit([x], p.demi); }; };
  const fin = (x: boolean) => ((j.ecoute = null), j.tableau(null), x), voix = (o: Parameters<Jeu["une"]>[0]) => void j.dire(j.une(o), "doute", "phone").catch(() => 0);
  voix("log_coins"), vue({ ph: "coins", mot: "Le premier coin", coins: [] }); await j.jusqua(() => coins.length === 4 || faux, 240); if (faux || coins.length < 4) return fin(false); await j.attendre(0.7);
  const l = redresse(coins); plan({ coins: l, haut: 0.02, oeil: OEIL }), s.d.fond(toileDe(4, 4, (g) => ((g.fillStyle = "#33549b"), g.fillRect(0, 0, 4, 4)))), (s.reel = true), (but = 0.25), vers_("plafond"), voix("log_plafond"), vue({ ph: "plafond", mot: "Le plafond", coins: l }); await j.jusqua(() => but > 2 || faux, 90); if (faux) return fin(false); if (but < 2) but = 2.5; if ((etape as string) === "plafond") vers_("tour");
  const piece = (): Piece => ({ coins: l, haut: but, oeil: OEIL }); voix("log_tour"), vue({ ph: "tour", mot: "Tournez doucement", piece: piece() }); await j.jusqua(() => avance > 1 || faux, 150), await j.attendre(0.8); if (photos.filter((p) => p.g === "tour").length < 5) return fin(false);
  (avance = 0), vers_("bas"), voix("log_bas"), vue({ ph: "bas", mot: "Et par terre", piece: piece() }); await j.jusqua(() => avance > 1 || faux, 90), await j.attendre(0.8);
  (avance = 0), vers_("calcul"), attendMur(j), voix("log_calcule");
  const T = photos.filter((p) => p.g === "tour").sort((a, c) => a.i - c.i), gen = raccorde(T.map((p) => ptit(p.img, p.pose))); let r: { demi: number; poses: Pose[] } | null = null; boulot = () => { const e = performance.now(); while (!r && performance.now() - e < 14) { const x = gen.next(); x.done ? (r = x.value) : (avance = x.value); } };
  await j.jusqua(() => !!r, 25); const R: { demi: number; poses: Pose[] } = r ?? { demi: T[0].demi || DEMI, poses: T.map((p) => p.pose) }; boulot = null; T.forEach((p, i) => (p.pose = R.poses[i]));
  const tout = [...photos.filter((p) => p.g === "coin"), ...photos.filter((p) => p.g === "bas"), ...T], k = egalise(tout.map((p) => ptit(p.img, p.pose)), R.demi), im = tout.map((p) => ({ img: p.img, pose: p.pose })); (avance = 1), await j.attendre(0.1), plan(piece()), (haut = but), s.d.fond(bandes(im, R.demi, k)), s.d.cuit(im, R.demi, k), (s.demi = R.demi), vers_("voila"), j.sono.jouer("scan_voila", { vol: 0.8 }), s.range();
  await j.attendre(2.2), await j.dire(j.une("log_voila"), "joie", "phone"), await j.attendre(0.6); return fin(true);
}
