// « Têtes de foot »: your two photographs, one ball, and whoever lets one in pays for it.
import { marcel } from "./abri-objets";
import { BUTS, Foot, MATCH, REGLES, RT, SOL, type Commande, type Regle } from "./ballon";
import { ballon, cage, confettis, corpsFoot, stade } from "./foot-dessin";
import { DEUX, type Qui } from "./jeu";
import { battement, CAMP, claque, rayons } from "./joute";
import { autre, maj, nomDe, son, type Manche } from "./outils";
import { abs, back, clamp, floor, max, min, random, sin, smooth, write } from "./pinceau";
import type { Occasion } from "./textes";
import { INK, pave, rond } from "./traits";
import { cause, pose, trombine, trombineDe, type PoseT } from "./trombines";

const DIT_R: Record<Exclude<Regle, "aucune">, Occasion> = { deux: "comm_deux", grosse: "comm_grosse", lune: "comm_lune", glace: "comm_glace", petites: "comm_petites", or: "comm_or", marcel: "comm_marcel", beton: "comm_beton" };
export const foot: Manche["joue"] = async (j) => {
  await pose(j, ["normale", "joie", "peine"], "Photo d’équipe", "#123a2a");
  const f = new Foot(MATCH), c: [Commande, Commande] = [{ x: 0, saut: false, tir: false }, { x: 0, saut: false, tir: false }], pas = battement(j), secoue = [0, 0], traces: { x: number; y: number; de: number; c: string }[] = [];
  let joue = false, but: { i: Qui; de: number; contre: boolean; n: number; x: number } | null = null, regleDe = -9, parle = -9, dix = false, fin = -9, vide = 0, sifflet = -9;
  const dis = (o: Occasion, force = false) => { if (!force && (j.sono.parole || j.temps - parle < 3.2)) return; (parle = j.temps), void j.dire(j.une(o)).catch(() => 0); };
  /** Whatever happens to somebody is written on their face, for a while. */
  const mine = (i: Qui): PoseT => { const u = but ? j.temps - but.de : 99; return fin > 0 ? (f.score[i] >= f.score[autre(i)] ? "joie" : "peine") : u < 4.2 ? (but!.i === i ? "joie" : "peine") : "normale"; };
  const visage = (g: CanvasRenderingContext2D, i: Qui, x: number, y: number, r: number, T: number, o: { bouche?: number; penche?: number; sy?: number } = {}) => trombine(g, trombineDe(j, i, mine(i)), j.nom(i), x, y, r, { t: T, joie: mine(i) === "joie" ? 1 : mine(i) === "peine" ? -1 : 0.2, ...o });
  j.tableau((g) => {
    const T = j.scene.t, dt = pas(), t = j.temps, fete = but ? clamp(1 - (t - but.de) / 3.4) : fin > 0 ? 1 : 0;
    if (joue && !f.fini) { f.pas(dt, c); for (const x of f.dit.splice(0)) fait(x); if (!dix && f.reste < 10.5 && !f.prolonge && f.reste > 0) (dix = true), dis("comm_dix"); if ((vide += dt) > 13) (vide = 0), dis("comm_vide"); }
    DEUX.forEach((i) => (secoue[i] = max(0, secoue[i] - dt * 1.2)));
    g.save(); const choc = but && t - but.de < 0.4 ? 14 * (1 - (t - but.de) / 0.4) : 0; g.translate(choc * sin(T * 70), choc * sin(T * 53));
    stade(g, T, fete, f.regle), cage(g, 0, f.barre, false, secoue[0], T), cage(g, 1, f.barre, false, secoue[1], T);
    if (f.marcel) marcel(g, f.marcel.x, SOL + 4 - 8 * abs(sin(T * 9)), 1.25, T, { vers: f.marcel.dir, marche: 1 });
    for (const i of [1, 0] as const) {
      const p = f.j[i], r = RT * p.k * 1.2, sol = p.y >= SOL, tape = p.touche < 0.22 ? 1 - p.touche / 0.22 : 0;
      corpsFoot(g, p, i, T, CAMP[i]);
      const cri = fin > 0 ? (mine(i) === "joie" ? cause(T, i) : 0.1) : but && t - but.de < 3 ? (but.i === i ? cause(T, i) : 0.75) : p.tir < 0.3 ? 0.8 : !sol ? 0.45 : clamp(0.5 - p.choc) * 1.6;
      visage(g, i, p.x + 5 * sin(T * 6 + i) * (abs(p.vx) > 60 ? 1 : 0.3), p.y - 62 - RT * p.k - 6 * abs(sin(T * 15)) * (abs(p.vx) > 60 && sol ? 1 : 0), r, T, { bouche: cri, penche: clamp(p.vx / 2600, -0.2, 0.2) + 0.05 * sin(T * 3 + i), sy: 1 - 0.14 * tape });
    }
    for (const b of f.b) ballon(g, b, f.regle === "beton", T);
    cage(g, 0, f.barre, true, 0, T), cage(g, 1, f.barre, true, 0, T);
    for (const x of traces) { const u = (t - x.de) * 3; if (u > 1) continue; g.save(), (g.globalAlpha = 1 - u), g.translate(x.x, x.y), (g.strokeStyle = x.c), (g.lineWidth = 8), (g.lineCap = "round"); for (let q = 0; q < 7; q++) { const a = (q * 6.283) / 7; g.beginPath(), g.moveTo(Math.cos(a) * (24 + 40 * u), Math.sin(a) * (24 + 40 * u)), g.lineTo(Math.cos(a) * (34 + 74 * u), Math.sin(a) * (34 + 74 * u)), g.stroke(); } g.restore(); } while (traces.length && t - traces[0].de > 0.4) traces.shift();
    if (but) confettis(g, t - but.de, but.x, but.x < 800 ? 330 : 1270);
    g.restore();
    // --- The scoreboard, which was somebody's kitchen board.
    pave(g, INK, 520, 14, 560, 108, 22), pave(g, "#17324a", 528, 22, 544, 92, 16);
    DEUX.forEach((i) => { const x = i ? 1010 : 590, z = but && but.i === i ? 1 + 0.35 * max(0, 1 - (t - but.de) * 1.4) : 1; visage(g, i, x, 72, 58, T), write(g, String(f.score[i]), i ? 906 : 694, 70, { size: 74 * z, color: CAMP[i], shade: "rgba(0,0,0,.6)" }); });
    const s = max(0, Math.ceil(f.reste)); write(g, f.prolonge ? "But en or" : `${floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, 800, 70, { size: f.prolonge ? 32 : 46, w: 150, rows: 2, color: s < 11 ? "#ff7a5c" : "#fff6e2" });
    // --- What has changed
    if (f.regle !== "aucune" && !(but && t - but.de < 2.2 && t - regleDe < 2.6)) { const [nom, dit, long] = REGLES[f.regle], u = t - regleDe, k = back(u * 2.6), petit = smooth((u - 2.2) * 2), y = 214 - 60 * petit, z = k * (1 - 0.38 * petit); if (k > 0) g.save(), g.translate(800, y), g.scale(z, z), g.rotate(-0.02 * (1 - petit)), pave(g, INK, -330, -62, 660, 124, 26), pave(g, "#ffe36b", -322, -54, 644, 108, 20), pave(g, "rgba(29,10,34,.16)", -322, 40, 644 * clamp(f.regleT / long), 14, 7), write(g, nom, 0, -14, { size: 58, w: 620, rows: 1, color: INK }), write(g, dit, 0, 27, { size: 24, w: 600, rows: 1, color: "#6a3a10", family: "'Archivo Variable', sans-serif", weight: 700 }), g.restore(); }
    if (but) { const u = t - but.de; claque(g, but.contre ? "Contre son camp !" : but.n > 1 ? "But double !" : "BUUUT !", 800, 420, u, but.contre ? 130 : 190, but.contre ? "#ff7a5c" : "#ffe36b", -0.05, 1.9); if (u > 0.5 && u < 2.7) { const q = autre(but.i), n = "gorgée", m = but.n * (but.contre ? 2 : 1), k = back((u - 0.5) * 3) * (1 - smooth((u - 2.4) * 4)); g.save(), g.translate(q ? 1350 : 250, 250), g.scale(k, k), pave(g, INK, -196, -44, 392, 88, 44), pave(g, CAMP[q], -188, -36, 376, 72, 36), write(g, j.mode === "nuage" ? `+ ${m > 1 ? (m % 2 ? `${floor(m / 2)} ½` : m / 2) : "½"} taffe${m > 3 ? "s" : ""}` : `+ ${m} ${n}${m > 1 ? "s" : ""}`, 0, 2, { size: 46, w: 350, rows: 1, color: "#fffdf5" }), g.restore(); } }
    if (!joue && sifflet < 0) { const k = 1; (g.fillStyle = "rgba(10,10,40,.35)"), g.fillRect(0, 130, 1600, 420), DEUX.forEach((i) => visage(g, i, i ? 1090 : 510, 350, 190 * k, T, { bouche: 0.3 + 0.3 * sin(T * 2 + i), penche: (i ? 1 : -1) * 0.06 + 0.03 * sin(T * 2) })), write(g, "contre", 800, 350, { size: 92, color: "#ffe36b", shade: "rgba(0,0,0,.6)" }); }
    if (fin > 0) { const u = t - fin, r = f.score[0] > f.score[1] ? 0 : 1; (g.fillStyle = `rgba(10,8,34,${0.6 * smooth(u * 2)})`), g.fillRect(0, 0, 1600, 900), rayons(g, 800, 400, 420 * min(1, u * 2), T, "#ffcf3f", 0.35), visage(g, r, 800, 400, 250 * back(u * 1.8), T, { bouche: cause(T), penche: 0.06 * sin(T * 4) }), visage(g, autre(r), 190, 640, 110 * back(u * 1.8 - 0.4), T, { bouche: 0.15, penche: -0.18 }), rond(g, "rgba(92,201,255,.9)", 210 + 3 * sin(T * 6), 656 + ((T * 90) % 130), 10, 14), write(g, `${maj(nomDe(j, r))} : ${f.score[r]} à ${f.score[autre(r)]}`, 800, 780, { size: 92, w: 1100, rows: 1, color: CAMP[r], shade: "rgba(0,0,0,.75)" }); }
  });
  const fait = (x: (typeof f.dit)[number]) => {
    const s = j.sono;
    if (x.k === "saut") s.jouer("saut", { vol: 0.32, ...son(x.i as Qui) });
    else if (x.k === "tete") s.jouer("balle", { vol: 0.35 + 0.5 * x.f!, rate: 0.85 + 0.2 * x.f! }), x.f! > 0.45 && (traces.push({ x: x.x!, y: x.y!, de: j.temps, c: "#fffdf5" }), (vide = 0), random() < 0.3 && dis("comm_tete"));
    else if (x.k === "tir") s.jouer("coup", { vol: 0.55, ...son(x.i as Qui) }), s.jouer("balle", { vol: 0.7, rate: 1.1 }), traces.push({ x: x.x!, y: x.y!, de: j.temps, c: "#ffe36b" }), j.signe(x.i as Qui, "toc"), (vide = 0), random() < 0.22 && dis("comm_tir");
    else if (x.k === "rebond") x.f! > 0.2 && s.jouer("bond", { vol: 0.2 + 0.35 * x.f! });
    else if (x.k === "poteau") s.jouer("cloche_bord", { vol: 0.55, rate: 1.5 }), (j.scene.secousse = 0.3), (vide = 0), random() < 0.6 && dis("comm_poteau");
    else if (x.k === "bec") s.jouer("couac", { vol: 0.7 }), traces.push({ x: x.x!, y: x.y!, de: j.temps, c: "#ff8fb0" });
    else if (x.k === "regle") (regleDe = j.temps), s.jouer("revele", { vol: 0.6 }), s.jouer("sifflet", { vol: 0.4, apres: 0.1 }), dis(DIT_R[f.regle as Exclude<Regle, "aucune">], true);
    else if (x.k === "but") { const i = x.i as Qui, q = autre(i); (but = { i, de: j.temps, contre: !!x.contre, n: x.n!, x: x.x! }), (secoue[q] = 1), (vide = 0), s.jouer("applaudit", { vol: 0.9 }), s.jouer("sirene", { vol: 0.28, apres: 0.15 }), s.jouer(x.contre ? "perdu" : "gagne", { vol: 0.6, apres: 0.2 }), j.signe(i, "oui"), j.signe(q, "non"), (j.joie[i] = 1), (j.joie[q] = -1), dis(x.contre ? "comm_contre" : f.score[0] === f.score[1] && random() < 0.6 ? "comm_egal" : "comm_but", true); }
    else if (x.k === "fin") fin = j.temps;
  };
  j.seuls = true, (j.ligne = 1400), (j.montreTetes = false);
  j.temoin = () => ({ jeu: "foot", joue, score: f.score, reste: f.reste, fini: f.fini, regle: f.regle, j: f.j.map((p) => [p.x, p.y]), b: f.b.map((b) => [b.x, b.y]), dette: f.dette, prolonge: f.prolonge, f });
  j.tous((i) => ({ t: "foot", c: CAMP[i], vers: i ? -1 : 1 }));
  j.sono.jouer("sifflet", { vol: 0.5 }), await j.attendre(1.6);
  j.ecoute = (i, r) => { if (r.r === "pied") c[i] = { x: r.x > 0 ? 1 : r.x < 0 ? -1 : 0, saut: !!r.s, tir: !!r.f }; };
  for (const n of [3, 2, 1]) j.sono.jouer("bip", { rate: 0.8 }), (j.tampon = { mot: String(n), color: "#ffcf3f", de: j.temps }), await j.attendre(0.62);
  (sifflet = j.temps), j.sono.jouer("sifflet", { vol: 0.7 }), dis("comm_engage", true), (joue = true);
  let prol = false;
  await j.jusqua(() => { if (f.prolonge && !prol) (prol = true), dis("comm_prolonge", true); return f.fini; }, 400);
  j.ecoute = null, (joue = false), fin < 0 && (fin = j.temps);
  if (f.score[0] === f.score[1]) f.score[random() < 0.5 ? 0 : 1]++;
  const r: Qui = f.score[0] > f.score[1] ? 0 : 1, ecart = f.score[r] - f.score[autre(r)];
  j.joie[r] = 1, (j.joie[autre(r)] = -1), j.sono.jouer("sifflet", { vol: 0.8 }), j.sono.jouer("applaudit", { vol: 1, apres: 0.2 }), j.sono.jouer("fanfare", { vol: 0.5, apres: 0.4 }), j.scene.fete(800, 300, 110);
  j.tous((i) => ({ t: "mur", mot: i === r ? "Quel match !" : "La douche est froide." }));
  await j.attendre(1.2), await j.dire(j.une("comm_fin")), await j.attendre(0.6);
  return { ok: true, duel: r, note: clamp(0.4 + ecart / (BUTS + 2)), dette: j.mode === "nuage" ? [min(3, floor(f.dette[0] / 2)), min(3, floor(f.dette[1] / 2))] : [min(6, f.dette[0]), min(6, f.dette[1])] };
};
