// There is somebody in their flat. The wall is what he sees: the room, and the two of them, from behind.
import { DEUX, type Jeu } from "./jeu";
import { battement } from "./joute";
import { DEG, ecart, tour, type V3, vers } from "./logis";
import { type Feuille, oeil3 } from "./logis3d";
import type { AppelL, BilanL } from "./logis-jeu";
import { NUITS_L, type Rode, Rodeurs } from "./logis-regles";
import { accroche, type Salon } from "./logis-salon";
import { attendMur, cale } from "./logis-scan";
import { charge, ecris, image } from "./maison-dessin";
import { back, clamp, disc, exp, hypot, lerp, min, random, sin } from "./pinceau";
import type { Son } from "./sono";
import { toileDe } from "./traits";
import type { Vue } from "./vues";

type VL = Extract<Vue, { t: "logis" }>;
const TITRES = ["Il y a quelqu’un", "Il marche au plafond", "Ils sont deux"], r3 = (x: number) => Math.round(x * 1000) / 1000;
/** From behind, holding a telephone; nobody in particular. */
const dos = (i: number) => toileDe(200, 420, (g) => { const f = g.createLinearGradient(0, 0, 0, 420); f.addColorStop(0, "#3a3f4c"), f.addColorStop(1, "#14161d"), (g.fillStyle = f); const k = i ? 0.93 : 1; g.translate(100, 420), g.scale(k, k), disc(g, i ? -4 : 4, -362, 31, 38), g.fill(), g.beginPath(), g.moveTo(-12, -330), g.lineTo(12, -330), g.quadraticCurveTo(18, -312, 56, -300), g.quadraticCurveTo(74, -290, 72, -240), g.lineTo(62, -160), g.lineTo(44, -166), g.lineTo(44, -150), g.lineTo(38, 0), g.lineTo(6, 0), g.lineTo(0, -140), g.lineTo(-6, 0), g.lineTo(-38, 0), g.lineTo(-44, -150), g.lineTo(-44, -166), g.lineTo(-62, -160), g.lineTo(-72, -240), g.quadraticCurveTo(-74, -290, -56, -300), g.quadraticCurveTo(-18, -312, -12, -330), g.fill(); if (i) g.beginPath(), g.moveTo(-36, -372), g.quadraticCurveTo(-4, -416, 32, -372), g.quadraticCurveTo(40, -330, 26, -300), g.lineTo(-32, -300), g.quadraticCurveTo(-44, -330, -36, -372), g.fill(); });
export async function nuits(j: Jeu, s: Salon, h: AppelL): Promise<BilanL> {
  void charge(["grand", "femme", "aveugle-debout", "grand-noir", "grand-buste-o"]); await cale(j, s, "Visez l’écran"); for (const i of [0, 1]) if (!s.d.a(`dos${i}`)) s.d.image(`dos${i}`, dos(i)); s.d.lave();
  const lampes = DEUX.map(() => ({ c: 0, p: 0, b: false, vc: 0, vp: 0, de: -9 })), pas = battement(j), eux: [number, number] = [0, 0], neige = toileDe(400, 225, (g) => { const m = g.createImageData(400, 225); for (let i = 0; i < m.data.length; i += 4) { const v = random() * 255; (m.data[i] = m.data[i + 1] = m.data[i + 2] = v), (m.data[i + 3] = 255); } g.putImageData(m, 0, 0); }), bruit = (n: Son, vol = 0.6, rate = 1, pan = 0, apres = 0) => j.sono.jouer(n, { vol, rate, pan, apres });
  let r = new Rodeurs(s.piece, 0), no = 0, joue = false, quel = 0, change = -9, envoi = 0, prise = -9, carton: { a: string; b: string; de: number } | null = null, prisDe = 0, eblouit = 0, noir = 1, dit = -9, coeur = 0, vx = 0, avance: V3 = [0, 0, 0], souffle: ReturnType<Jeu["sono"]["boucle"]> | null = j.sono.boucle(["nuque"], 0, 1, 0);
  const seuls = () => DEUX.filter((i) => j.temps - lampes[i].de < 6).length < 2; j.temoin = () => ({ r, no, joue, eux, lampes });
  accroche(j, (g) => {
    const t = j.temps, dt = pas(); s.d.taille(j.leger()); for (const x of lampes) { const k = 1 - exp(-dt * 12); (x.vc += tour(x.c - x.vc) * k), (x.vp += (x.p - x.vp) * k); }
    if (joue && !r.fini && t - prise > 2.2) r.pas(dt, lampes.map((x) => ({ c: x.c, p: x.p, b: x.b && t - x.de < 2.5 })));
    for (const f of r.faits.splice(0)) {
      const b = r.l[f.i], pan = clamp(sin(b.a) * 0.8, -0.8, 0.8); if (f.k === "la" || f.k === "pas") (quel = f.i), (change = t), (avance = r.ou(b)); if (f.k === "la") bruit("cadreur", 0.5, 0.9 + 0.2 * random()), bruit(b.tete ? "gratte" : "pas_parquet", 0.55, 0.9, pan, 0.4);
      if (f.k === "pas") bruit(b.tete ? "gratte" : "pas_parquet", clamp(1.2 - b.d * 0.22, 0.4, 1), 0.85 + 0.15 * random(), pan), b.d < 1.4 && t - dit > 14 && ((dit = t), void j.dire(j.une("log_pres"), "doute", "phone").catch(() => 0));
      if (f.k === "vu") bruit("os", 0.35, 1.2, pan); if (f.k === "part") bruit("recule", 0.8, 0.95 + 0.1 * random(), pan), (eblouit = 1), t - dit > 16 && random() < 0.5 && ((dit = t), void j.dire(j.une("log_part"), "doute", "phone").catch(() => 0));
      if (f.k === "prend") (prise = t), (prisDe = b.k), DEUX.forEach((i) => (eux[i]++, j.film(i, { film: [0, 0], tours: [], mousse: 1, faits: [] }))), bruit("cri_salon", 1), (j.joie = [-1, -1]);
    }
    const eveille = r.l.filter((b) => b.dort <= 0), pres = eveille.reduce((m, b) => min(m, b.d), 9); souffle?.regle(joue && pres < 2.4 ? clamp(1.25 - pres * 0.45) : 0, 1); if (joue && t > coeur && pres < 3.4) (coeur = t + lerp(0.42, 1, clamp((pres - 0.9) / 2.5))), bruit("coeur_peur", 0.35 + 0.3 * clamp(2 - pres));
    if (joue && (envoi -= dt) <= 0 && t - prise > 1.6) (envoi = 0.08), DEUX.forEach((i) => j.film(i, { film: [eveille.length, r3(r.pile[i]), ...eveille.flatMap((b) => [b.k, ...r.ou(b).map(r3), r3(b.vu), +b.tete])], tours: [], mousse: 0, faits: [] }));
    if (r.l[quel].dort > 0 && eveille.length) (quel = r.l.indexOf(eveille[0])), (change = t); else if (eveille.length > 1 && t - change > 3.2) (quel = 1 - quel), (change = t), bruit("cadreur", 0.25, 1.2);
    // --- Through his eyes ---
    const b: Rode = r.l[quel], la = b.dort <= 0, p = la ? r.ou(b) : ([s.piece.coins[1][0] * 0.86, s.piece.haut - s.piece.oeil - 0.25, s.piece.coins[1][1] * 0.86] as V3); for (const i of [0, 1, 2]) avance[i] = lerp(avance[i], p[i], 1 - exp(-dt * (t - change < 0.1 ? 60 : 5))); vx += dt * (la ? 1.7 : 0.4);
    const haut = la ? (b.tete ? -0.22 : 1.72) : 0, tr = la ? b.vu * 0.05 : 0, o = oeil3([avance[0] * 0.98 + 0.02 * sin(vx * 1.3) + (random() - 0.5) * tr, avance[1] + haut + 0.025 * sin(vx * 2), avance[2] * 0.98 + (random() - 0.5) * tr], [0.05 * sin(vx * 0.6), la ? -0.15 : -0.8, 0], la ? 1.02 : 1.2, b.tete && la ? Math.PI + 0.05 * sin(vx) : 0.02 * sin(vx * 0.8)), pr: V3 = o.pose[0];
    const L = lampes.map((x, i) => ({ on: joue && x.b && r.pile[i] > 0.02 && t - x.de < 2.5, v: vers(x.vc, x.vp) })), F: Feuille[] = [-0.3, 0.3].map((x, i) => { const k = 0.86; return { image: `dos${i}`, p: [x, -s.piece.oeil + k, 0.02 * i], x: [pr[0] * 0.41 * (b.tete && la ? -1 : 1), 0, pr[2] * 0.41 * (b.tete && la ? -1 : 1)], y: [0, k, 0], c: lampes[i].b && joue ? [0.3, 0.29, 0.28] : [0.12, 0.13, 0.16] } as Feuille; }); if (o.p[0] * 0 + hypot(o.p[0] - 0.3, o.p[2]) < hypot(o.p[0] + 0.3, o.p[2])) F.reverse(); F.reverse();
    s.d.rend(o, t, { jour: r.n.noir ? [0.065, 0.09, 0.105] : [0.1, 0.135, 0.15], lampes: L.map((x) => ({ v: x.v, c: x.on ? [1.5, 1.35, 1] : [0, 0, 0], large: 15 })), feuilles: F, tranche: false }); (g.fillStyle = "#020304"), g.fillRect(-20, -20, 1640, 940), s.pose(g, 0, 1.03);
    // Two small lights, held at arm's length; and when one of them finds the eye, there is nothing else.
    let plein = 0; L.forEach((x, i) => { const q = s.ou([(i ? 0.3 : -0.3) + x.v[0] * 0.34, -0.12, x.v[2] * 0.34], 0, 1.03); if (!x.on || !q) return; const face = la ? clamp(1 - ecart(x.v, p) / (26 * DEG)) : 0; plein += face; const R = 60 + 520 * face, c = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, R); c.addColorStop(0, `rgba(255,250,230,${0.75 + 0.25 * face})`), c.addColorStop(0.18, `rgba(255,236,190,${0.35 + 0.4 * face})`), c.addColorStop(1, "rgba(255,230,180,0)"), (g.fillStyle = c), g.fillRect(q.x - R, q.y - R, 2 * R, 2 * R); });
    if ((plein = min(1, plein * 0.42) + (eblouit = Math.max(0, eblouit - dt * 2))) > 0) (g.fillStyle = `rgba(255,250,235,${min(1, plein * 0.7)})`), g.fillRect(-20, -20, 1640, 940);
    const saut = clamp(1 - (t - change) * 3.2); (g.globalAlpha = 0.07 + 0.5 * saut), g.drawImage(neige, -random() * 300, -random() * 200, 2400, 1350), (g.globalAlpha = 1); for (let i = 0; i < 3; i++) (g.fillStyle = "rgba(0,0,0,.12)"), g.fillRect(0, ((t * 60 + i * 310) % 960) - 40, 1600, 26); const V = g.createRadialGradient(800, 450, 330, 800, 450, 980); V.addColorStop(0, "rgba(0,0,0,0)"), V.addColorStop(1, "rgba(0,0,0,.94)"), (g.fillStyle = V), g.fillRect(-20, -20, 1640, 940);
    // How many times it has been sent away.
    if (joue) for (let i = 0; i < r.n.chasse; i++) disc(g, 800 + (i - (r.n.chasse - 1) / 2) * 30, 866, 7), (g.fillStyle = i < r.chasses ? "#e9e2d2" : "rgba(233,226,210,.18)"), g.fill();
    if (t - prise < 1.7) { const u = t - prise, im = image("grand-buste-o"), z = 1.05 + 0.55 * back(clamp(u * 5)); (g.fillStyle = "#000"), g.fillRect(-20, -20, 1640, 940); if (im?.complete && im.naturalWidth && u < 1.25) { const H = 900 * z, W = (H * im.naturalWidth) / im.naturalHeight; g.save(), g.translate(800 + (random() - 0.5) * 60 * (1 - u), 470 + (random() - 0.5) * 50 * (1 - u)), (g.globalAlpha = u < 0.9 ? 1 : (1.25 - u) * 2.8), g.drawImage(im, -W / 2, -H / 2, W, H), g.restore(); } void prisDe; }
    noir = clamp(noir + dt * (carton ? 1.6 : -0.7)); if (noir > 0) (g.fillStyle = `rgba(0,0,0,${noir})`), g.fillRect(-20, -20, 1640, 940); if (carton) { const u = t - carton.de, a = clamp(u * 1.4 - 0.4) * clamp(8 - u); (g.globalAlpha = a), ecris(g, carton.a, 800, 430, 92), ecris(g, carton.b, 800, 510, 36, "#9a937f"), (g.globalAlpha = 1); }
  });
  j.ecoute = (i, x) => { if (x.r !== "oeil360" || !Number.isFinite(x.c) || !Number.isFinite(x.p)) return; const q = lampes[i]; if (x.b && !q.b) bruit("lampe", 0.3, i ? 1.1 : 1); (q.c = x.c), (q.p = clamp(x.p, -1.5, 1.5)), (q.b = !!x.b), (q.de = j.temps); }; j.sobre = true; h.fond("chezvous");
  try {
    for (no = 0; no < NUITS_L.length; no++) {
      (r = new Rodeurs(s.piece, no, Math.random, seuls() ? 2 : 1)), (quel = 0), (carton = { a: TITRES[no], b: ["Éteignez la lumière", "Regardez en l’air", "Ne vous quittez pas"][no], de: j.temps }), attendMur(j, ""), bruit("noir_total", 0.6), await j.dire(j.une((["log_nuit", "log_nuit2", "log_nuit3"] as const)[no]), "doute", "phone"), await j.attendre(0.8);
      DEUX.forEach((i) => j.montre(i, { t: "logis", ph: "lampe", mot: "", piece: s.piece, ...(s.reel && { demi: r3(s.demi) }) } as VL)), (carton = null), (joue = true); await j.attendre(1), (r = new Rodeurs(s.piece, no, Math.random, seuls() ? 2 : 1)); await j.jusqua(() => r.fini, 200); joue = false; await j.attendre(1.4); if (no < 2 && r.prises) await j.dire(j.une("log_pris"), "doute", "phone");
    }
    (carton = { a: "Rallumez.", b: "", de: j.temps }), attendMur(j, "Rallumez."), await j.dire(j.une("log_nuit_fin"), "doute", "phone");
  } finally { souffle?.coupe(), (souffle = null), (j.sobre = false); }
  const n = eux[0]; return n ? { marcel: n < 2 ? 2 : 0, eux: [min(4, n), min(4, n)] } : { marcel: 4, eux: [0, 0] };
}
