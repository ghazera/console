// At their place: the hall with its four doors, the neighbours, the paint, and what is hidden behind the sofa.
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement } from "./joute";
import { ecart, DEG, pente, touche, type V3, vers } from "./logis";
import { type Feuille, oeil3 } from "./logis3d";
import { cadre, LOCATAIRES, objet, OBJETS, type Objet } from "./logis-gens";
import { nuits } from "./logis-nuit";
import { type Bete, Fresque, Invasion, VAGUES } from "./logis-regles";
import { accroche, Salon, teintee, titreL, vignette } from "./logis-salon";
import { attendMur, cale, scanne } from "./logis-scan";
import { unite } from "./mises";
import { choisir, nomDe, son } from "./outils";
import { ENCRE, plein } from "./pantins";
import { back, box, clamp, cos, disc, floor, hypot, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TAU, write, type G } from "./pinceau";
import type { Musique } from "./sono";
import type { Son } from "./sono";
import { tete } from "./tetes";
import type { Occasion } from "./textes";
import { toileDe } from "./traits";
import type { Reponse, Vue } from "./vues";

export interface BilanL { marcel: number; eux: [number, number] }
export interface AppelL { lots: (v: BilanL) => Promise<void>; fond: (m: Musique | null) => void }
type VL = Extract<Vue, { t: "logis" }>;
export const COULEURS = ["#ff4f8b", "#25c1ff"] as const;
const RVB = [[1, 0.31, 0.55], [0.145, 0.757, 1]] as const, LUEURS = [[0.5, 0.16, 0.27], [0.07, 0.36, 0.5]] as const, r3 = (x: number) => Math.round(x * 1000) / 1000;
export const JEUX_L = [{ nom: "Dans vos murs", dit: "Les voisins veulent leur perceuse" }, { nom: "Ravalement", dit: "Un pot chacun. Un seul bail." }, { nom: "Où je l’ai mis ?", dit: "L’un cache, l’autre cherche. Et ça mord." }, { nom: "Il y a quelqu’un", dit: "Éteignez la lumière. Pour de vrai." }];
/** Where both telephones point. */
export class Visee {
  readonly l = DEUX.map(() => ({ c: 0, p: 0, b: false, vc: 0, vp: 0, de: -9 }));
  lit(i: Qui, r: Reponse, t: number) { if (r.r !== "oeil360" || !Number.isFinite(r.c) || !Number.isFinite(r.p)) return; const x = this.l[i]; (x.c = r.c), (x.p = clamp(r.p, -1.5, 1.5)), (x.b = !!r.b), (x.de = t); }
  suis(dt: number) { for (const x of this.l) { const d = x.c - x.vc, k = 1 - Math.exp(-dt * 14); (x.vc += (d - TAU * Math.round(d / TAU)) * k), (x.vp += (x.p - x.vp) * k); } }
  v(i: Qui) { return vers(this.l[i].vc, this.l[i].vp); }
}
const voix = (j: Jeu, o: Occasion) => void j.dire(j.une(o), "doute", "phone").catch(() => 0);
const montreL = (j: Jeu, s: Salon, f: (i: Qui) => Partial<VL>) => DEUX.forEach((i) => j.montre(i, { t: "logis", ph: "tire", mot: "", piece: s.piece, ...(s.reel && { demi: r3(s.demi) }), ...f(i) } as VL));
const bruit = (j: Jeu, s: Son, vol = 0.6, rate = 1, pan = 0, apres = 0) => j.sono.jouer(s, { vol, rate, pan, apres });
/** The two of them in the middle of their room, and what each is looking at. */
function eux(g: G, j: Jeu, s: Salon, vi: Visee, t: number, fil = true) {
  const o = [-0.24, 0.24].map((x) => s.ou([x, -0.1, 0])); if (fil) DEUX.forEach((i) => { const q = touche(s.piece, vi.v(i)), a = o[i], b = s.ou(q.p); if (!a || !b) return; (g.strokeStyle = COULEURS[i]), (g.globalAlpha = 0.55), (g.lineWidth = 5), g.setLineDash([14, 12]), (g.lineDashOffset = -t * 60), g.beginPath(), g.moveTo(a.x, a.y), g.lineTo(b.x, b.y), g.stroke(), g.setLineDash([]), (g.globalAlpha = 1), disc(g, b.x, b.y, 13), (g.lineWidth = 5), g.stroke(), disc(g, b.x, b.y, 4), (g.fillStyle = "#fff"), g.fill(); });
  DEUX.map((i) => i).sort((a, b) => (o[a]?.y ?? 0) - (o[b]?.y ?? 0)).forEach((i) => o[i] && tete(g, j.nom(i), o[i]!.x, o[i]!.y - 14, clamp(o[i]!.k * 0.27, 26, 60), { t: j.scene.t, joie: j.joie[i] }));
}
const jauge = (g: G, x: number, y: number, w: number, u: number, c: string) => (box(g, x, y, w, 26, 13), plein(g, "#0b1533", 6), u > 0.01 && (box(g, x + 5, y + 5, (w - 10) * clamp(u), 16, 8), plein(g, c, 0)));

export async function logis(j: Jeu, h: AppelL, premier: boolean): Promise<void> {
  let s: Salon; j.seuls = true, j.scene.pose(-600, 884, 0.3), h.fond("plan");
  try { s = new Salon(j); } catch { accroche(j, (g) => { (g.fillStyle = "#0b1533"), g.fillRect(0, 0, 1600, 900), titreL(g, "Cet écran ne sait pas faire de 3D.", 430, 64), titreL(g, "Choisissez un autre lieu.", 520, 44); }), await j.attendre(6), j.tableau(null); return; }
  const cadre_ = s.d.a("cadre"); if (!cadre_) for (const l of [0, 1]) s.d.image(`cadre${l}`, toileDe(200, 200, (g) => cadre(g, 0, !l))); OBJETS.forEach(({ id }) => s.d.image(id, toileDe(200, 200, (g) => (g.translate(100, 100), g.scale(1.9, 1.9), objet(g, id, 0)))));
  try {
    if (!(await s.reprend())) await entree(j, s, premier);
    for (let n = 0; ; n++) {
      h.fond("plan"), (j.seuls = true), (j.montreTetes = false), j.scene.pose(-600, 884, 0.3); const x = await hall(j, s, n === 0); if (x < 0) break;
      if (x === 4) { Salon.oublie(), await entree(j, s, false, true); n = -1; continue; }
      const v = await [voisins, ravalement, cachette, nuits][x](j, s, h); j.ecoute = null, j.temoin = null, j.tableau(null), s.d.lave(), await h.lots(v);
    }
    await j.dire(j.une("log_salue"), "tendre", "phone");
  } finally { j.ecoute = null, j.tableau(null), s.fin(); }
}
/** Who films; or nobody. */
async function entree(j: Jeu, s: Salon, premier: boolean, vite = false) {
  const pas = battement(j); s.prete(); accroche(j, (g) => { const t = j.temps, o = s.tourne(pas()); s.papier(g), s.d.rend(o, t, { feuilles: s.marcel(o, t) }), s.pose(g, 30), titreL(g, "Chez vous", 70, 76); });
  if (!vite) await j.dire(j.une("log_entre"), "joie", "phone"); void premier; j.tableau(null); await cale(j, s);
  const q0 = battement(j); accroche(j, (g) => { const t = j.temps, o = s.tourne(q0()); s.papier(g), (g.globalAlpha = 0.5), s.d.rend(o, t), s.pose(g, 30), (g.globalAlpha = 1), titreL(g, "Qui filme la pièce ?", 70); });
  voix(j, "log_qui"); const l = await choisir(j, "Qui filme la pièce ?", [nomDe(j, 0), nomDe(j, 1), "Sans scanner"], 40), v = l.filter((x) => x >= 0), qui = v.includes(2) || !v.length ? 2 : pick(v); j.tableau(null);
  if (qui < 2 && (await scanne(j, s, qui as Qui))) return; s.prete(); const p = battement(j); accroche(j, (g) => { const t = j.temps, o = s.tourne(p()); s.papier(g), s.d.rend(o, t, { feuilles: s.marcel(o, t) }), s.pose(g, 30); }); attendMur(j), await j.dire(j.une("log_voila_faux"), "doute", "phone"), j.tableau(null);
}
/** 0 to 3: one of the games. 4: the room again. -1: out. */
async function hall(j: Jeu, s: Salon, premier: boolean): Promise<number> {
  const pas = battement(j), de = j.temps, W = 340, H = 250, murs = JEUX_L.map((_, i) => toileDe(W, H, (q) => vignette(q, i, W, H, 0))); let voix_: [number, number] = [-1, -1], tour = 0, pris = -1, prisDe = 0;
  accroche(j, (g) => {
    const t = j.temps, u = t - de, o = s.tourne(pas(), 0.13, 0.7, 1.12); s.papier(g), s.d.taille(j.leger()), s.d.rend(o, t, { feuilles: s.marcel(o, t) }), s.pose(g, 26, 0.98); titreL(g, "Chez vous", 66, 72);
    tour = (tour + 1) % (j.leger() ? 8 : 4); if (tour < 4) { const q = murs[tour].getContext("2d")!; q.clearRect(0, 0, W, H), vignette(q, tour, W, H, t); }
    JEUX_L.forEach((x, i) => { const k = back(clamp(u * 2.4 - i * 0.18)), X = i % 2 ? 1382 : 218, Y = i < 2 ? 268 : 640, z = pris === i ? 1 + 0.1 * smooth(clamp((t - prisDe) * 2)) : 1; if (k <= 0) return; g.save(), g.translate(X, Y), g.rotate((i % 2 ? 0.02 : -0.02) * (i < 2 ? 1 : -1)), g.scale(k * z, k * z), box(g, -W / 2 - 10, -H / 2 - 10, W + 20, H + 96, 26), plein(g, "#fffdf4", 6), g.drawImage(murs[i], -W / 2, -H / 2), write(g, x.nom, 0, H / 2 + 30, { size: 36, color: ENCRE, w: W }), write(g, x.dit, 0, H / 2 + 64, { size: 19, color: "#6d5a7a", w: W }), g.restore(); DEUX.forEach((d) => voix_[d] === i && tete(g, j.nom(d), X + (d ? 130 : -130), Y - H / 2 - 4, 40, { t: j.scene.t, joie: 0.7 })); });
  });
  voix(j, premier ? "log_choix" : "log_encore"); const l = await choisir(j, "On joue à quoi, chez vous ?", [...JEUX_L.map((x) => x.nom), s.reel ? "Rescanner" : "Scanner la pièce", "On rentre"], 90), v = l.filter((x) => x >= 0); voix_ = l as [number, number]; if (v.length && v.every((x) => x === 5)) return j.tableau(null), -1;
  const n = v.filter((x) => x < 5), x = n.length ? pick(n) : v.length ? -1 : 0; (pris = x), (prisDe = j.temps); if (x >= 0 && x < 4) bruit(j, "porte", 0.6); await j.attendre(0.7), j.tableau(null); return x;
}

/** A small burst, where something has just happened. */
interface Eclat { v: V3; de: number; c: string; mot?: string; n: number }
const eclats = (g: G, s: Salon, l: Eclat[], t: number) => { for (let i = l.length; i--; ) { const e = l[i], u = (t - e.de) * 1.7; if (u > 1) { l.splice(i, 1); continue; } const q = s.ou(e.v); if (!q) continue; g.globalAlpha = 1 - u * u; for (let k = 0; k < e.n; k++) { const a = (k / e.n) * TAU + e.de * 7, r = (30 + 70 * back(u)) * (0.8 + 0.4 * sin(k * 5)); disc(g, q.x + cos(a) * r, q.y + sin(a) * r * 0.8 + 60 * u * u, 9 * (1 - u) + 2), plein(g, e.c, 2.5); } if (e.mot) write(g, e.mot, q.x, q.y - 30 - 60 * u, { size: 50, color: "#fffdf4", shade: ENCRE }); g.globalAlpha = 1; } };
const PLOPS = ["PLOP", "PAN", "OUILLE", "AÏE", "BOING", "CLONK"];

// --- In the walls -------------------------------------------------------------------------------------------------------
async function voisins(j: Jeu, s: Salon, h: AppelL): Promise<BilanL> {
  await cale(j, s, "Visez l’écran"); const vi = new Visee(), pas = battement(j), l: Eclat[] = [], colles: { p: V3; n: V3; r: number }[] = [], pots: [number, number] = [0, 0]; let jeu = new Invasion(s.piece, 0), vague = 0, canon: Qui = random() < 0.5 ? 0 : 1, joue = false, mal = 0, tues = 0, envoi = 0, rouge = 0, carton: { a: string; b: string; de: number } | null = null, truelle: ReturnType<Jeu["sono"]["boucle"]> | null = null, volDe = -9; const total = () => mal + jeu.mal;
  j.temoin = () => ({ jeu, canon, joue, vague, total: total(), vi }); s.d.lave(); truelle = j.sono.boucle(["truelle"], 0, 1, 0);
  accroche(j, (g) => {
    const t = j.temps, dt = pas(); vi.suis(dt), s.d.taille(j.leger()); if (joue && !jeu.fini) { jeu.pas(dt); if (vi.l[canon ? 0 : 1].b && t - vi.l[canon ? 0 : 1].de < 2) { const x = jeu.platre(vers(vi.l[canon ? 0 : 1].c, vi.l[canon ? 0 : 1].p), dt); truelle?.regle(x ? 0.6 : 0.3, 1); } else truelle?.regle(0, 1); } else truelle?.regle(0, 1);
    for (const f of jeu.faits.splice(0)) {
      const pan = clamp(f.p[0] * 0.4, -0.8, 0.8);
      if (f.k === "trou") bruit(j, "mur_perce", 0.7, 0.9 + 0.2 * random(), pan), l.push({ v: f.p, de: t, c: "#e9ddc6", n: 9 });
      if (f.k === "sort") bruit(j, (["voisin", "raton", "mouette", "balai", "voisin"] as const)[f.b ?? 0], 0.5, 0.95 + 0.15 * random(), pan);
      if (f.k === "syndic") bruit(j, "syndic", 0.9, 1, pan), (rouge = 0.4), l.push({ v: f.p, de: t, c: "#c9bfae", n: 16 });
      if (f.k === "touche") bruit(j, "couic", 0.4, f.b === 4 ? 0.6 : 1.2, pan), l.push({ v: f.p, de: t, c: "#ffd23f", n: 5 });
      if (f.k === "meurt") bruit(j, "couic", 0.7, f.b === 4 ? 0.5 : 0.9 + 0.3 * random(), pan), l.push({ v: f.p, de: t, c: "#ff8fb0", n: 11, mot: f.b === 4 ? "DÉMISSION" : pick(PLOPS) }), (j.joie = [1, 1]);
      if (f.k === "bouche") bruit(j, "platre", 0.7, 1, pan), l.push({ v: f.p, de: t, c: "#f4efe4", n: 7 }); if (f.k === "repart") voix(j, "log_syndic_part"), l.push({ v: f.p, de: t, c: "#fffdf4", n: 14, mot: "Une annexe !" });
      if (f.k === "aie") (rouge = 1), (j.joie = [-1, -1]), bruit(j, "aspire", 0.8, 1.2), DEUX.forEach((i) => j.film(i, trame(jeu, 1))), t - volDe > 11 && ((volDe = t), voix(j, j.mode === "nuage" ? "log_vole_nuage" : "log_vole"));
    }
    if (joue && (envoi -= dt) <= 0) (envoi = 0.09), DEUX.forEach((i) => j.film(i, trame(jeu, 0)));
    const o = s.tourne(dt, 0.09, 0.72, 1.04), f: Feuille[] = [], dedans = (p: V3, n: V3) => n[0] * (o.p[0] - p[0]) + n[1] * (o.p[1] - p[1]) + n[2] * (o.p[2] - p[2]) > 0; for (const c of colles) if (dedans(c.p, c.n)) f.push(Salon.contre("platre", c.p, c.n, c.r, c.r)); for (const x of jeu.trous) if (x.bouche < 1 || x.grand || dedans(x.p, x.n)) f.push(Salon.contre(x.bouche >= 1 && !x.grand ? "platre" : "trou", x.p, x.n, x.r * 1.12 * back(clamp((jeu.t - x.de) * 2.4)))), x.bouche > 0.05 && x.bouche < 1 && !x.grand && f.push(Salon.contre("platre", x.p, x.n, x.r * x.bouche));
    const L = [...jeu.betes].sort((a, b) => loin(b, o.p) - loin(a, o.p)); for (const b of L) { const au = b.p[1] > 0.5 && b.k === 3, H = b.haut * 1.45; f.push({ image: "ombre", p: [b.p[0], -s.piece.oeil + 0.02, b.p[2]], x: [b.haut * 0.46, 0, 0], y: [0, 0, b.haut * 0.46], a: 0.8 }), f.push(s.debout(o, `${LOCATAIRES[b.k]}${b.blanc > 0.35 ? 2 : floor(t * 5 + b.id) % 2}`, b.p, au ? -H : H, au ? -1 : 1, b.colle > 0 ? [0.95, 0.93, 0.86] : undefined, 0.09 * sin(t * 9 + b.id))); }
    s.papier(g), s.d.rend(o, t, { jour: [0.86, 0.84, 0.9], lampes: DEUX.map((i) => ({ v: vi.v(i), c: LUEURS[i], large: 11 })), feuilles: f }), s.pose(g, 34), eux(g, j, s, vi, t, joue), eclats(g, s, l, t);
    if ((rouge = max(0, rouge - dt * 1.7)) > 0) (g.fillStyle = `rgba(220,20,60,${0.45 * rouge})`), g.fillRect(-20, -20, 1640, 940);
    if (joue) { jauge(g, 520, 30, 560, jeu.reste / VAGUES[vague].s, vague === 3 ? "#ff4f6d" : "#ffd23f"); if (vague === 3) write(g, "Le syndic", 800, 80, { size: 40, color: "#fffdf4", shade: "#0b1533" }), jauge(g, 560, 104, 480, jeu.dossier / 48, "#ff4f6d"); else write(g, `Vague ${vague + 1}`, 800, 82, { size: 42, color: "#fffdf4", shade: "#0b1533" }); DEUX.forEach((i) => { const x = i ? 1400 : 200; tete(g, j.nom(i), x, 780, 62, { t: j.scene.t, joie: j.joie[i] }), write(g, canon === i ? "Le bouchon" : "Le plâtre", x, 868, { size: 34, color: COULEURS[i], shade: "#0b1533" }); }); const n = total(); write(g, `Volé : ${n} ${unite(j.mode, max(1, n))}`, 800, 862, { size: 38, color: n ? "#ff8fa3" : "#7be0a6", shade: "#0b1533" }); }
    if (carton) { const u = t - carton.de, k = back(clamp(u * 3)) * clamp((2.6 - u) * 5); if (k > 0) g.save(), g.translate(800, 430), g.scale(k, k), g.rotate(-0.03), box(g, -400, -120, 800, 240, 34), plein(g, "#ffd23f", 9), write(g, carton.a, 0, -24, { size: 96, color: ENCRE, w: 740 }), write(g, carton.b, 0, 62, { size: 40, color: "#7a3b12", w: 740 }), g.restore(); }
    void pots;
  });
  j.ecoute = (i, r) => { vi.lit(i, r, j.temps); if (r.r === "logis" && r.a === "feu" && i === canon && joue) { const v = vers(Number(r.c) || 0, Number(r.p) || 0), q = jeu.tire(v); bruit(j, "bouchon", 0.55, 0.9 + 0.25 * random(), son(i).pan); if (!q) l.push({ v: touche(s.piece, v).p, de: j.temps, c: "#d9a566", n: 4 }); } };
  h.fond("suspense"), attendMur(j), await j.dire(j.une("log_voisins"), "doute", "phone"); h.fond("voisins");
  const nomme = (n: string) => montreL(j, s, (i) => ({ ph: i === canon ? "tire" : "bouche", mot: n }));
  for (vague = 0; vague < 4; vague++) {
    for (const x of jeu.trous) colles.push({ p: x.p, n: x.n, r: x.r }); mal += jeu.mal, tues += jeu.tues, (jeu = new Invasion(s.piece, vague)), (jeu.faits.length = 0);
    const nom = vague === 3 ? "Le syndic" : `Vague ${vague + 1}`; if (vague) (canon = canon ? 0 : 1); (carton = { a: nom, b: vague === 3 ? "Il a le procès-verbal" : vague ? "On échange" : "Dos à dos", de: j.temps }), bruit(j, vague === 3 ? "cor" : "toque", 0.6);
    if (!vague) nomme(nom); else DEUX.forEach((i) => j.change(i, { ph: i === canon ? "tire" : "bouche", mot: nom } as Partial<Vue>)); if (vague === 3) await j.dire(j.une("log_syndic"), "doute", "phone"); else if (vague) voix(j, "log_echange"); await j.attendre(vague ? 1 : 2.4);
    joue = true; await j.jusqua(() => jeu.fini, 150); joue = false; await j.attendre(1.1);
  }
  const boss = jeu.gagne && jeu.dossier <= 0, M = total(); tues += jeu.tues; truelle?.coupe(), attendMur(j), h.fond("velours"), bruit(j, boss ? "fanfaron" : "claque_porte", 0.7); await j.dire(j.une(boss ? "log_syndic_mort" : "log_syndic_gagne"), boss ? "choc" : "joie", "phone"); await j.dire(j.une(M <= 4 ? "log_propre" : "log_sale"), "doute", "phone");
  return M <= 4 ? { marcel: M ? 2 : 4, eux: [0, 0] } : { marcel: 0, eux: [1, 1].map(() => clamp(Math.round(M / 4), 1, 4)) as [number, number] };
}
const loin = (b: Bete, p: V3) => hypot(b.p[0] - p[0], b.p[1] - p[1], b.p[2] - p[2]);
/** What a telephone needs to see them. */
const trame = (x: Invasion, mousse: number) => { const t = x.trous.filter((o) => o.bouche < 1 || o.grand); return { film: [x.betes.length, t.length, ...x.betes.flatMap((b) => [b.id, b.k, ...b.p.map(r3), r3(b.blanc), b.haut]), ...t.flatMap((o) => [o.id, ...o.p.map(r3), ...o.n.map(r3), o.r, o.grand ? 0 : r3(o.bouche)])], tours: [], mousse, faits: [] as [string, number, number, number][] }; };

// --- Paint --------------------------------------------------------------------------------------------------------------
const DUREE_P = 80;
async function ravalement(j: Jeu, s: Salon, h: AppelL): Promise<BilanL> {
  await cale(j, s, "Visez l’écran"); const f = new Fresque(s.piece), vi = new Visee(), pas = battement(j), l: Eclat[] = [], R = 0.165; let joue = false, reste = DUREE_P, no = 0, neufs: [string, number, number, number][] = [], envoi = 0, parts: [number, number] = [0, 0], prochain = 14, fin = -1; const vu: [number, number] = [0, 0];
  s.d.propre(); j.temoin = () => ({ f, joue, reste, parts, vi });
  accroche(j, (g) => {
    const t = j.temps, dt = pas(); vi.suis(dt), s.d.taille(j.leger()); if (joue) { reste = max(0, reste - dt); if (DUREE_P - reste > prochain && f.cadres.length < 4) (prochain += 17), f.cadre(t), voix(j, "log_cadre"), bruit(j, "ping", 0.5); }
    if (joue && (envoi -= dt) <= 0) { envoi = 0.1; const film = f.cadres.flatMap((c) => [...c.p.map(r3), ...c.n.map(r3), c.w]); if (neufs.length || film.length) DEUX.forEach((i) => j.film(i, { film, tours: [], mousse: 0, faits: neufs })); neufs = []; }
    const o = s.tourne(dt, fin > 0 ? 0.5 : 0.13), F = f.cadres.map((c) => Salon.contre(`cadre${c.w < 0 ? 0 : 1}`, c.p, c.n, 0.34 * back(clamp((t - c.de) * 2)) * (c.w < 0 ? 1 + 0.08 * sin(t * 6) : 1))); s.papier(g), s.d.rend(o, t, { feuilles: F }), s.pose(g, 40), fin < 0 && eux(g, j, s, vi, t, joue), eclats(g, s, l, t);
    // Who owns the flat.
    const but = f.parts(), k = 1 - Math.exp(-dt * 5); parts = but; for (const i of DEUX) vu[i] += (but[i] - vu[i]) * k; const T = max(1, vu[0] + vu[1]), m = clamp(0.5 + (vu[0] - vu[1]) / max(24, T) / 2), X = 260, W = 1080; box(g, X - 8, 28, W + 16, 54, 27), plein(g, "#0b1533", 7), g.save(), box(g, X, 36, W, 38, 19), g.clip(), (g.fillStyle = COULEURS[0]), g.fillRect(X, 36, W * m, 38), (g.fillStyle = COULEURS[1]), g.fillRect(X + W * m, 36, W, 38), g.restore(), box(g, X + W * m - 7, 22, 14, 66, 7), plein(g, "#fffdf4", 5);
    DEUX.forEach((i) => { const x = i ? 1420 : 180, z = fin > 0 ? back(clamp((t - fin) * 1.6 - 0.4)) : 1; tete(g, j.nom(i), x, 58, 46, { t: j.scene.t, joie: j.joie[i] }), g.save(), g.translate(i ? 1440 : 160, fin > 0 ? 470 : 150), g.scale(z * (fin > 0 ? 1.7 : 1), z * (fin > 0 ? 1.7 : 1)), write(g, `${Math.round(vu[i])} %`, 0, 0, { size: 68, color: COULEURS[i], shade: "#0b1533" }), g.restore(); });
    if (joue) { const u = reste < 10 ? 1 + 0.25 * (reste % 1) : 1; write(g, String(Math.ceil(reste)), 800, 840, { size: 74 * u, color: reste < 10 ? "#ff6f7f" : "#fffdf4", shade: "#0b1533" }); }
  });
  j.ecoute = (i, r) => { vi.lit(i, r, j.temps); if (r.r !== "logis" || r.a !== "jet" || !joue) return; const c = Number(r.c) || 0, p = clamp(Number(r.p) || 0, -1.5, 1.5), v = vers(c, p), a = f.gagnes[i], n = ++no; f.jette(v, R, i), s.d.eclabousse(v, R * 1.55, `tache${n % 4}`, RVB[i], n * 1.3), neufs.push([COULEURS[i], n + R, r3(c), r3(p)]), bruit(j, "gicle", 0.34, 0.85 + 0.4 * random(), son(i).pan); if (f.gagnes[i] > a) (j.joie = i ? [-0.8, 1] : [1, -0.8]), bruit(j, "bon", 0.8), l.push({ v, de: j.temps, c: "#ffd23f", n: 14, mot: "+5" }); };
  h.fond("suspense"), attendMur(j), await j.dire(j.une("log_ravale"), "joie", "phone"), montreL(j, s, (i) => ({ ph: "peint", mot: "Vos murs", teinte: COULEURS[i] })); h.fond("ravalement"), await j.attendre(1.6), bruit(j, "cor", 0.6), (joue = true); await j.jusqua(() => reste <= 0, DUREE_P + 5); joue = false, (fin = j.temps), bruit(j, "cloche", 0.7), attendMur(j);
  const d = parts[0] - parts[1], egal = Math.abs(d) < 1; j.joie = egal ? [0.4, 0.4] : d > 0 ? [1, -1] : [-1, 1]; await j.attendre(2.4), await j.dire(j.une("log_peint"), "joie", "phone"); const n = clamp(1 + floor(Math.abs(d) / 9), 1, 4); return { marcel: egal ? 2 : 0, eux: egal ? [0, 0] : d > 0 ? [0, n] : [n, 0] };
}

// --- Hidden -------------------------------------------------------------------------------------------------------------
async function cachette(j: Jeu, s: Salon, h: AppelL): Promise<BilanL> {
  await cale(j, s, "Visez l’écran"); const vi = new Visee(), pas = battement(j), points: [number, number] = [0, 0], clacs: [number, number] = [0, 0], sac = shuffle(OBJETS.filter((o) => o.id !== "tapette")); let phase: "cache" | "piege" | "cherche" | "montre" | "vide" = "vide", manche = 0, ou: ([number, number] | null)[] = [null, null], leurre: ([number, number] | null)[] = [null, null], gagne = -1, choses: Objet[] = ["canard", "dentier"], de = j.temps, montre = 0, reste = 0; const l: Eclat[] = [], secousse: [number, number] = [-9, -9];
  j.temoin = () => ({ phase, ou, leurre, points, clacs, manche, choses, vi }); const vers_ = (p: typeof phase) => ((phase = p), (de = j.temps));
  accroche(j, (g) => {
    const t = j.temps, dt = pas(), u = t - de; vi.suis(dt), s.papier(g), s.d.taille(j.leger());
    if (phase === "montre") {
      // From the middle of the room, straight at what nobody had seen.
      const c = ou[montre], w = leurre[montre], q = c && touche(s.piece, vers(...c)), z = w && touche(s.piece, vers(...w)); if (q) { const m: V3 = [q.p[0] * 0.82 + q.n[0] * 0.05, q.p[1], q.p[2] * 0.82], o = oeil3([-q.p[0] * 0.35, 0.25, -q.p[2] * 0.35], m, lerp(1.1, 0.55, smooth(clamp(u / 1.5)))), F: Feuille[] = [Salon.contre(choses[montre], q.p, q.n, 0.24 * back(clamp(u * 1.4 - 0.7)))]; if (z) F.push(Salon.contre("tapette", z.p, z.n, 0.26), Salon.contre(choses[montre], [z.p[0], z.p[1] + 0.05, z.p[2]], z.n, 0.2)); s.d.rend(o, t, { feuilles: F, tranche: false }), s.pose(g, 0, 1); const a = s.ou(q.p, 0, 1); if (a && u > 0.7) { const k = back(clamp(u * 1.4 - 0.9)); (g.strokeStyle = COULEURS[montre]), (g.lineWidth = 12), disc(g, a.x, a.y, 120 * k + 6 * sin(t * 5)), g.stroke(); } tete(g, j.nom(montre as Qui), 150, 770, 76, { t: j.scene.t, joie: 0.8 }), write(g, OBJETS.find((x) => x.id === choses[montre])!.nom, 800, 812, { size: 64, color: "#fffdf4", shade: "#0b1533" }); } return;
    }
    const nuit = phase === "cache" || phase === "piege", o = s.tourne(dt, 0.12); s.d.rend(o, t, { jour: nuit ? [0.3, 0.34, 0.6] : [0.9, 0.9, 0.94], lampes: phase === "cherche" ? DEUX.map((i) => ({ v: vi.v(i), c: LUEURS[i], large: 12 })) : [] }), s.pose(g, 40), eux(g, j, s, vi, t, phase === "cherche"), eclats(g, s, l, t);
    if (nuit) DEUX.forEach((i) => { const fait = !!(phase === "cache" ? ou : leurre)[i], x = i ? 1330 : 270; g.save(), g.translate(x, 440 + 10 * sin(t * 1.6 + i)), g.rotate(0.05 * sin(t + i)), box(g, -130, -150, 260, 300, 28), plein(g, fait ? "#7be0a6" : "#fffdf4", 8), tete(g, j.nom(i), 0, -40, 66, { t: j.scene.t, joie: fait ? 1 : 0.2 }), write(g, fait ? "Caché" : phase === "piege" ? "Le piège…" : "Cache…", 0, 92, { size: 44, color: ENCRE }), g.restore(); });
    if (phase === "cherche") DEUX.forEach((i) => { const a = i ? 0 : 1, c = ou[a], w = leurre[a], v = vers(vi.l[i].c, vi.l[i].p), d = Math.min(c ? ecart(v, vers(...c)) : 3, w ? ecart(v, vers(...w)) : 3) / DEG, k = clamp(1 - (d - 6) / 70), x = i ? 1500 : 100, y = 210, H = 470, e = max(0, 1 - (t - secousse[i]) * 2); g.save(), g.translate(x + sin(t * 70) * 14 * e, 0), box(g, -26, y, 52, H, 26), plein(g, "#0b1533", 7), box(g, -16, y + 10 + (H - 20) * (1 - k), 32, (H - 20) * k, 16), plein(g, `hsl(${lerp(215, 2, k)} 90% 60%)`, 0), disc(g, 0, y + H + 18, 44), plein(g, `hsl(${lerp(215, 2, k)} 90% 60%)`, 7), tete(g, j.nom(i), 0, y + H + 14, 34, { t: j.scene.t, joie: k * 2 - 1 }), g.restore(); });
    titreL(g, { cache: "Dos à dos. Chacun cache.", piege: "Et maintenant, le piège", cherche: "Cherchez !", vide: "Où je l’ai mis ?" }[phase as "cache"], 66, 58); if (phase === "cherche") write(g, String(Math.ceil(reste)), 800, 846, { size: 56, color: "#fffdf4", shade: "#0b1533" }), (reste = max(0, reste - dt));
    DEUX.forEach((i) => { for (let k = 0; k < 2; k++) disc(g, (i ? 940 : 560) + k * 52 * (i ? 1 : 1), 118, 17), plein(g, points[i] > k ? COULEURS[i] : "#0b1533", 6); });
  });
  j.ecoute = (i, r) => {
    vi.lit(i, r, j.temps); if (r.r !== "logis") return; const c = Number(r.c) || 0, p = clamp(Number(r.p) || 0, -1.45, 1.45);
    if (r.a === "cache" && (phase === "cache" || phase === "piege")) { const q = phase === "cache" ? ou : leurre; if (q[i]) return; if (phase === "piege" && ou[i] && ecart(vers(c, p), vers(...ou[i]!)) < 28 * DEG) return j.signe(i, "non"), j.change(i, { mot: "Plus loin de l’autre" } as Partial<Vue>); (q[i] = [r3(c), r3(p)]), bruit(j, "scan_coin", 0.5, i ? 1.2 : 1), j.change(i, { fini: true, mot: "Chut" } as Partial<Vue>); }
    if (phase !== "cherche" || gagne >= 0) return; if (r.a === "trouve") (gagne = i), bruit(j, "trouvaille", 0.9), l.push({ v: touche(s.piece, vers(...ou[i ? 0 : 1]!)).p, de: j.temps, c: "#ffd23f", n: 16, mot: "Trouvé" }); if (r.a === "piege") clacs[i]++, (secousse[i] = j.temps), (j.joie = i ? [1, -1] : [-1, 1]), bruit(j, "tapette", 0.9, 1, son(i).pan), l.push({ v: touche(s.piece, vers(...leurre[i ? 0 : 1]!)).p, de: j.temps, c: "#ff5d6d", n: 14, mot: "CLAC" }), clacs[0] + clacs[1] < 4 && voix(j, "log_clac");
  };
  h.fond("cachette");
  for (manche = 0; manche < 3 && max(...points) < 2; manche++) {
    (ou = [null, null]), (leurre = [null, null]), (gagne = -1), (choses = [sac[(manche * 2) % sac.length].id, sac[(manche * 2 + 1) % sac.length].id]); const nom = (i: number) => OBJETS.find((x) => x.id === choses[i])!.nom;
    if (!manche) attendMur(j), await j.dire(j.une("log_cache"), "doute", "phone"); vers_("cache"), montreL(j, s, (i) => ({ ph: "cache", pose: 0, objet: choses[i], mot: nom(i) })); await j.jusqua(() => !!ou[0] && !!ou[1], 45); for (const i of DEUX) ou[i] ??= [r3(2 + 2 * random()), r3(-0.5 * random())]; await j.attendre(0.8);
    vers_("piege"), montreL(j, s, (i) => ({ ph: "cache", pose: 1, objet: choses[i], mot: "Le même, sur une tapette" })); if (!manche) voix(j, "log_piege"); await j.jusqua(() => !!leurre[0] && !!leurre[1], 45); for (const i of DEUX) leurre[i] ??= [r3(ou[i]![0] + PI * (0.6 + 0.6 * random())), r3(-0.4 * random())]; await j.attendre(0.8);
    if (!manche) attendMur(j), await j.dire(j.une("log_cherche"), "joie", "phone"); (reste = 70), vers_("cherche"), bruit(j, "cor", 0.5), montreL(j, s, (i) => { const a = i ? 0 : 1; return { ph: "cherche", objet: choses[a], ou: ou[a]!, leurre: leurre[a]!, mot: nom(a) }; }); await j.jusqua(() => gagne >= 0, 71);
    if (gagne >= 0) points[gagne]++, (j.joie = gagne ? [-1, 1] : [1, -1]); DEUX.forEach((i) => j.change(i, { fini: true } as Partial<Vue>)), await j.attendre(1.3), attendMur(j); if (gagne >= 0) voix(j, "log_trouve"); for (const m of [0, 1]) (montre = m), vers_("montre"), await j.attendre(3); vers_("vide");
  }
  await j.dire(j.une("log_cache_fin"), "doute", "phone"); const d = points[0] - points[1]; return { marcel: !d && !clacs[0] && !clacs[1] ? 2 : 0, eux: DEUX.map((i) => min(4, clacs[i] + (d && (d > 0) === (i === 1) ? 1 + Math.abs(d) : 0))) as [number, number] };
}
export { teintee, pente };
