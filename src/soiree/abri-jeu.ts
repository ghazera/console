// The last minute, from the bang to the end credits: a house to empty, then days, and days, and somebody who knocks.
import { abri, avance, baisse, chemin, joueurs, la, LOURD, marche, nuit as passe, onde, pareil, qui, Rafle, saute, sert, toque, TRAPPE, type Abri, type Id, type Issue, type Marche, type Nouvelle, type Outil, type Rencontre, type Truc } from "./abri";
import { cave, crevette, ombrelle, fin as adieu, FOND, oublieCave, pasDehors, SIEGE, SOL, sortie, TROU, type Passant, type VueC } from "./abri-cave";
import { applique, possible, tireFait, type Epreuve, type Fait, type Suite } from "./abri-faits";
import { maisonVoit, oublieMaison, pasMaison, scene as maison, secoue } from "./abri-maison";
import { Bipede, fantome } from "./abri-gens";
import { pose } from "./abri-objets";
import { depart } from "./abri-depart";
import { keep, kept } from "./fil";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement } from "./joute";
import { unite } from "./mises";
import { faitNo, FINS, NOMS_G, nouvelle } from "./mots-abri";
import { maj, nomDe } from "./outils";
import { ENCRE, plein } from "./pantins";
import { abs, back, box, clamp, disc, exp, floor, lerp, max, min, random, sin, smooth, TEXTE, write, type G } from "./pinceau";
import type { Musique, Son } from "./sono";
import type { Mode, Occasion } from "./textes";
import { toileDe } from "./traits";
import type { Vue } from "./vues";

export interface AppelM { no: number; jours: number; bu: (i: Qui, n: number) => void; fond: (m: Musique | null) => void }
export interface BilanM { issue: Issue; jour: number; marcel: number; eux: [number, number] }
type VM = Extract<Vue, { t: "minute" }>;
const PASSANTS = new Set<string>(["vendeur", "gerard", "faux", "scouts", "pizza", "voleurs", "apotre", "robe", "camion", "helico", "syndic", "file"]), PAYE: Record<Mode, [number, number]> = { verre: [4, 3], nuage: [2, 2], eau: [5, 4] };
/** Cut in lines that fit. */
const lignes = (g: G, s: string, w: number) => { const l: string[] = []; let c = ""; for (const m of s.split(" ")) { const q = c ? `${c} ${m}` : m; if (g.measureText(q).width > w && c) l.push(c), (c = m); else c = q; } return [...l, c]; };

export async function minute(j: Jeu, h: AppelM): Promise<BilanM> {
  const ids = [j.nom(0), j.nom(1)] as [ReturnType<Jeu["nom"]>, ReturnType<Jeu["nom"]>], pas = battement(j), r = new Rafle(), son = (s: Son, vol = 0.7, rate = 1, pan = 0, apres = 0) => j.sono.jouer(s, { vol, rate, pan, apres }), CLE = "soiree.abri";
  const vus = JSON.parse(kept(CLE) ?? "{}") as Record<string, number>;
  let plan: "depart" | "maison" | "cave" | "dehors" | "fin" = "depart", planDe = j.temps, lid = 1, but = 1, reste = 60, court = false, a: Abri = abri([], [false, false]), tremble = 0, noir = 0, noirBut = 0, titre = { mot: "", de: -9 }, papier: { s: string; de: number; ok?: number; gains?: [Truc, number][] } | null = null, chute: { k: Truc; de: number; x: number }[] = [], votes: { l: string[]; non: boolean[]; v: [number, number] } | null = null;
  const v: VueC = { ids, t: 0, a, lid: 0, visite: null, bouche: {}, eux: new Map(), dt: 0 }, cam = { x: 800, y: 450, z: 1 }, vise = { x: 800, y: 450, z: 1 }, regarde = (x = 800, y = 450, z = 1) => Object.assign(vise, { x, y, z }), vers = (p: typeof plan) => ((plan = p), (planDe = j.temps));
  // --- The walk ---
  let m: Marche = marche(), route: Rencontre[] = [], dehors_: Qui = 0, crie: { mot: string; de: number } | null = null, outil: Outil = "trousse", court2 = false, filmDe = 0;
  // --- What the hands do ---
  let jauge = 0.5, epreuve: Epreuve | null = null, descente: { x: number; de: number; i: Qui; id: number; tape: number }[] = [], signal = 0, cherche = 0.5, graine = 0;
  // Everybody down there has legs. Slow machines get fewer pictures of it.
  const fantomes: { id: Id; de: number }[] = [], gens = (k: Id) => v.eux.get(k)!, moi = (i: Qui) => gens(i ? "b" : "a"), peuple = () => { for (const p of a.gens) v.eux.has(p.id) || v.eux.set(p.id, new Bipede(p.id)); }, chacun = () => DEUX.forEach((i) => vivant(i) && moi(i).la && moi(i).ou !== "assis" && moi(i).retourne());
  const feuille = toileDe(1600, 900, () => 0), fg = feuille.getContext("2d")!; let peintDe = -1;
  const enCave = (g: G, t: number, dt: number) => {
    for (const e of v.eux.values()) e.pas(dt, t); const lent = j.leger(), der = v.t; Object.assign(v, { a, lid, tremble, nuit: noir, leve: votes ? [votes.v[0] >= 0, votes.v[1] >= 0] : undefined, pousse: epreuve === "tiens" ? jauge : undefined });
    if (lent && (t - peintDe > 0.07 || t < peintDe)) (v.dt = clamp(t - peintDe, 0, 0.2)), (v.t = peintDe = t), cave(fg, v); else if (!lent) (v.dt = clamp(t - der, 0, 0.1)), (v.t = t);
    for (const k of ["x", "y", "z"] as const) cam[k] = lerp(cam[k], vise[k], 1 - exp(-dt * 3.4));
    const z = cam.z, x = clamp(cam.x, 800 / z, 1600 - 800 / z), y = clamp(cam.y, 450 / z, 900 - 450 / z); g.save(), g.translate(800, 450), g.scale(z, z), g.translate(-x, -y), lent ? g.drawImage(feuille, 0, 0) : cave(g, v); for (const f of fantomes) fantome(g, f.id, f.id === "a" ? ids[0] : f.id === "b" ? ids[1] : undefined, (t - f.de) / 3.6, t);
    for (const c of chute) { const u = t - c.de; if (u > 0 && u < 0.75) pose(g, c.k, c.x + 6 * sin(u * 20), lerp(SOL - 30, FOND - 26, min(1, u * u * 2.4)) - (u > 0.62 ? 30 * sin((u - 0.62) * 24) : 0), 1, u * 7); }
    if (epreuve === "crevettes") for (const c of descente) { const u = (t - c.de) / 2.4; if (u < 0) continue; const X = 330 + c.x * 760, Y = lerp(HAUT_D, FOND - 16, min(1, u)); if (c.tape) { const q = t - c.tape; q < 0.6 && (g.save(), g.translate(X + q * 700 * (c.i ? 1 : -1), Y - q * 500 + q * q * 900), g.rotate(q * 14), petite(g, t), g.restore()); } else if (u < 1.2) g.save(), g.translate(X + (u < 1 ? 16 * sin(t * 2.4 + c.id) : 0), Y), u < 0.97 && ombrelle(g, 26, -48, 0.72, t + c.id, ["#ff5d8f", "#ffcf3f", "#5fd0a0"][c.id % 3]), petite(g, t + c.id), g.restore(); }
    g.restore();
    if (epreuve === "tiens") bandeau(g, "Poussez ENSEMBLE", jauge, "#ff5d8f"); else if (epreuve === "radio") bandeau(g, "Trouvez la voix", jauge, "#5fd0a0"); else if (epreuve === "crevettes") bandeau(g, "Dehors !", jauge, "#ffcf3f");
  }, HAUT_D = 352;
  let mini: HTMLCanvasElement | null = null;
  const petite = (g: G, t: number) => { mini ??= toileDe(240, 130, (o) => { o.scale(1, 1); for (const i of [0, 1]) crevette(o, 60 + i * 120, 122, 0.52, i * 0.5, { marche: 1, habit: "casquette" }); }); g.drawImage(mini, floor(t * 8) % 2 ? 120 : 0, 0, 120, 130, -46, -100, 92, 100); };
  const bandeau = (g: G, s: string, u: number, c: string) => { box(g, 420, 26, 760, 92, 20), plein(g, "#fffdf6", 6), write(g, s, 800, 55, { size: 38, color: ENCRE }), box(g, 450, 82, 700, 20, 10), plein(g, "#3a2a4a", 4), u > 0.02 && (box(g, 450, 82, 700 * clamp(u), 20, 10), plein(g, c, 4)); };
  const decor = (g: G) => {
    const t = j.temps, dt = pas(); g.save();
    if (tremble > 0) (tremble = max(0, tremble - dt)), g.translate((random() - 0.5) * 34 * tremble, (random() - 0.5) * 26 * tremble);
    lid = lerp(lid, but, 1 - exp(-dt * 9)), (noir = lerp(noir, noirBut, 1 - exp(-dt * 4)));
    if (plan === "depart") depart(g, t - planDe, t, h.no);
    else if (plan === "maison") {
      if (court && reste > 0) avanceMaison(dt); else if (!court) r.habite(dt);
      // One is shown round first; then everything at once.
      for (const k of ["x", "y", "z"] as const) cam[k] = lerp(cam[k], vise[k], 1 - exp(-dt * 2.6)); const z = cam.z, X = clamp(cam.x, 800 / z, 1600 - 800 / z), Y = clamp(cam.y, 450 / z, 900 - 450 / z);
      g.save(), g.translate(800, 450), g.scale(z, z), g.translate(-X, -Y), maison(g, r, { ids, t, reste, f: lid, aide: court }), g.restore();
      for (const q of pasMaison(r)) son((q.i + ++foule) % 2 ? "pantoufle_a" : "pantoufle_b", 0.1 + 0.16 * q.w, 0.92 + 0.2 * random(), ((q.x - 800) / 800) * 0.7);
      if (court) { const n = Math.ceil(reste), c = n <= 10 ? "#ff3048" : "#fffdf6", k = n <= 10 ? 1 + 0.25 * (reste % 1) : 1; g.save(), g.translate(800, 62), g.scale(k, k), box(g, -78, -46, 156, 92, 18), plein(g, ENCRE, 6), write(g, String(n), 0, 6, { size: 82, color: c }), g.restore(); }
      DEUX.forEach((i) => { const q = r.gens[i], X = i ? 1590 : 10, n = r.poids(i); if (!court || q.dedans) return; for (let k = 0; k < LOURD; k++) (g.fillStyle = k < n ? (i ? "#4fb3ea" : "#ff7aa8") : "rgba(20,8,40,.35)"), box(g, i ? X - 34 * (k + 1) : X + 34 * k, 860, 28, 28, 7), plein(g, g.fillStyle as string, 4); });
    } else if (plan === "cave") enCave(g, t, dt);
    else if (plan === "dehors") { avanceDehors(dt); sortie(g, { id: ids[dehors_], i: dehors_, t, dt, u: t - planDe, m, l: route, masque: a.outils.includes("masque") && !a.casses.includes("masque"), vue: vueLoin(), outil, crie }); while (pasDehors.n > 0) pasDehors.n--, son(++foule % 2 ? "pantoufle_a" : "pantoufle_b", 0.24, 0.8 + 0.2 * random(), -0.3); }
    else adieu(g, a, ids, t, t - planDe);
    g.restore();
  };
  const vueLoin = () => 330 + (a.outils.includes("masque") && !a.casses.includes("masque") ? 150 : 0) + (a.outils.includes("lampe") && !a.casses.includes("lampe") ? 90 : 0);
  // --- The paper everything is written on ---
  const dessus = (g: G) => {
    // What is written on the paper is not written twice.
    const t = j.temps, u = t - titre.de; j.ligne = papier ? 0 : 1100;
    if (u < 2.6 && titre.mot) { const k = back(min(1, u * 3)), f = clamp((2.6 - u) * 3); g.save(), (g.globalAlpha = f), g.translate(800, 400), g.rotate(-0.04), g.scale(k, k), box(g, -330, -96, 660, 192, 26), plein(g, "#ff5d8f", 9), write(g, titre.mot, 0, 8, { size: 122, w: 620, rows: 1, shade: ENCRE }), g.restore(); }
    if (papier) {
      const q = t - papier.de, k = back(min(1, q * 3.4)), n = floor(max(0, q - 0.15) * 46), d = papier.ok === undefined; g.save(), g.font = `640 40px ${TEXTE}`; const l = lignes(g, papier.s, 1080), H = 62 + l.length * 50 + (papier.gains?.length ? 78 : 0), y = 884 - H * k; g.translate(800, y), box(g, -610, 0, 1220, H + 60, 24), plein(g, d ? "#fff8e6" : papier.ok ? "#d8f7e0" : "#ffdce4", 7);
      let c = 0; l.forEach((s, i) => { const S = s.slice(0, max(0, n - c)); (c += s.length + 1), write(g, S, -555, 52 + i * 50, { size: 40, align: "left", color: ENCRE, family: TEXTE, weight: 640 }); });
      papier.gains?.forEach(([x, z], i) => { const X = -540 + i * 170; pose(g, x, X + 26, 52 + l.length * 50 + 42, 0.92), write(g, `${z > 0 ? "+" : "−"}${abs(z)}`, X + 66, 52 + l.length * 50 + 18, { size: 44, align: "left", color: z > 0 ? "#1f8a4a" : "#d0243a" }); }); g.restore();
    }
    if (votes) votes.l.forEach((s, i) => { const y = 74 + i * 88, W = 660; g.globalAlpha = votes!.non[i] ? 0.5 : 1, box(g, 470, y - 38, W, 76, 18), plein(g, "#fffdf6", 5), write(g, s, 800, y + 3, { size: 34, w: W - 170, rows: 1, color: ENCRE, family: TEXTE, weight: 700 }); DEUX.forEach((q) => { if (votes!.v[q] === i) (g.fillStyle = q ? "#4fb3ea" : "#ff7aa8"), disc(g, q ? 1096 : 504, y, 22), plein(g, q ? "#4fb3ea" : "#ff7aa8", 5); }), (g.globalAlpha = 1); });
  };
  j.tableau((g) => dessus(g)), (j.scene.piece = (g) => decor(g)), (j.seuls = true), (j.montreTetes = false), (j.ligne = 1100), j.scene.pose(-600, 884, 0.3), h.fond(null);
  // --- What the telephones know ---
  let phs: [Partial<VM>, Partial<VM>] = [{ ph: "regarde", mot: "Regardez le mur." }, { ph: "regarde", mot: "Regardez le mur." }];
  const vue = (i: Qui): Vue => ({ ...(phs[i] as VM), t: "minute", ici: i, tetes: ids, jour: a.jour, jours: h.jours }), montre = (f: Partial<VM> | ((i: Qui) => Partial<VM>)) => ((phs = DEUX.map((i) => (typeof f === "function" ? f(i) : f)) as typeof phs), DEUX.forEach((i) => j.montre(i, vue(i)))), change = (i: Qui, p: Partial<VM>) => { Object.assign(phs[i], p), j.change(i, vue(i)); }, murs = (mot = "Regardez le mur.") => montre({ ph: "regarde", mot });
  const vivant = (i: Qui) => !a.gens[i].fin && !a.gens[i].dehors, nomI = (k: Id) => (k === "a" ? maj(nomDe(j, 0)) : k === "b" ? maj(nomDe(j, 1)) : NOMS_G[k]);
  const dire = (o: string, hum?: Parameters<Jeu["dire"]>[1], ges?: Parameters<Jeu["dire"]>[2]) => j.dire(o.includes(".") ? o : j.une(o as Occasion), hum, ges).catch(() => 0), glisse = (o: Occasion) => void (j.sono.parole || dire(o)), boit = (n: number, l: readonly Qui[] = DEUX) => { for (const i of l) h.bu(i, n), j.signe(i, "toc"), change(i, { doit: `${n} ${unite(j.mode, n)}`, doitDe: (phs[i].doitDe ?? 0) + 1 }); son(j.mode === "nuage" ? "taffe" : "glou", 0.6); };
  let gele: string = "depart";
  j.temoin = () => ({ jeu: "minute", etape: gele, plan, reste, a, m, route, r, epreuve, jauge, cherche, bon: onde(graine, j.temps), signal, votes, dehors: dehors_, phs, presse: (x: number) => (reste = min(reste, x)) });
  let foule = 0, assez = [false, false]; const libre = () => { (assez = [false, false]), (j.ecoute = (i, q) => { if (q.r === "minute" && q.a === "passe") (assez[i] = true), j.signe(i, "oui"), assez[0] && assez[1] && j.sono.tais(); }); }, passe2 = () => assez[0] && assez[1];

  // ------------------------------------------------------------------ 1. Boom
  libre(), murs("Une belle journée."), h.fond("matin"), void j.jusqua(() => j.temps - planDe > 2.9, 6).then(() => plan === "depart" && (son("explose", 0.95), son("nuage_rose", 0.6, 1, 0, 0.9), h.fond(null), (tremble = 1.1), DEUX.forEach((i) => j.signe(i, "toc"))));
  await j.jusqua(passe2, 4.4), son("tocsin", 0.5), passe2() || (await dire("min_debut", "choc", "secoue")), await j.jusqua(passe2, 0.5);
  // ------------------------------------------------------------------ 2. The house
  gele = "maison", h.fond("suspense"), vers("maison"), (lid = 1), (but = 1), Object.assign(cam, { x: 260, y: 300, z: 2 });
  const tour_ = async () => { for (const [x, y] of [[420, 300], [1240, 300], [1240, 640], [420, 640]] as const) { if (plan !== "maison" || gele !== "maison") return; regarde(x, y, 1.72), await j.jusqua(passe2, 1.9); } gele === "maison" && regarde(); }; void tour_();
  montre({ ph: "regarde", mot: "Repérez ce que vous voulez garder." });
  const lecon = !kept("soiree.abri.regle") || h.no % 6 === 1; void dire(lecon ? "min_regle" : "min_vite", "fier", "montre"), await j.jusqua(passe2, lecon ? 8 : 5), keep("soiree.abri.regle", "1");
  const etiquette = (i: Qui): Partial<VM> => { const q = r.gens[i], p = r.proche(i), bord_ = r.auTrou(i); return { ph: "course", rond: bord_ ? 2 : p >= 0 ? 1 : 0, a: bord_ ? (q.charge.length ? "Vider" : reste < 25 ? "Sauter" : "Le trou") : p >= 0 ? "Prendre" : "", b: q.charge.length ? "Lancer" : "", dedans: q.dedans }; };
  let dit = ["", ""];
  const dis_ = () => DEUX.forEach((i) => { const e = etiquette(i), s = JSON.stringify(e); if (s !== dit[i]) (dit[i] = s), change(i, e); });
  montre((i) => etiquette(i)), (gele = "course"), regarde();
  j.ecoute = (i, q) => {
    const g = r.gens[i]; if (q.r === "manche") (g.mx = clamp(+q.x || 0, -1, 1)), (g.my = clamp(+q.y || 0, -1, 1));
    else if (q.r === "touche" && q.b && court && reste > 0) q.i ? r.lance(i) : r.auTrou(i) && !g.charge.length ? reste < 25 && r.saute(i) : r.prend(i);
  };
  for (const n of [3, 2, 1]) (titre = { mot: String(n), de: j.temps }), son("bip", 0.6, 0.8 + (3 - n) * 0.1), await j.attendre(0.8);
  (titre = { mot: "Ramassez !", de: j.temps - 0.8 }), son("sirene", 0.55), h.fond("minute"), (but = 0), (court = true);
  let dernier = 60, avant = 60; const crisse = [0, 0];
  function avanceMaison(dt: number) {
    r.pas(dt), (reste = max(0, reste - dt)); for (const i of DEUX) { const m = r.gens[i]; if (m.derape >= 1 && !crisse[i]) (crisse[i] = 1), son("parquet_patine", 0.28, 0.95 + random() * 0.2, ((m.x - 800) / 800) * 0.7); else if (m.derape <= 0) crisse[i] = 0; } const n = Math.ceil(reste); if (n !== dernier) { (dernier = n); if (n === 30) glisse("min_trente"); if (n === 12) glisse("min_dix"); if (n <= 10 && n > 0) son("bip", 0.5, n < 4 ? 1.5 : 1.1); }
    // Three times, the sky clears its throat.
    for (const x of [43, 24, 9]) if (avant > x && reste <= x) secoue(r, x < 10 ? 1.4 : 1), son("maison_tremble", 0.75), (tremble = x < 10 ? 0.9 : 0.6), DEUX.forEach((i) => j.signe(i, "toc")); avant = reste;
    for (const f of r.faits.splice(0)) { const p = ((f.x - 800) / 800) * 0.7; maisonVoit(r, f); if (f.f === "prend") son("pop", 0.6, 0.9 + random() * 0.3, p), j.signe(f.i, "oui"), f.k === "mamie" ? son("mamie_hop", 0.6, 1, p) : f.k === "chat" ? son("chat_hop", 0.6, 1, p) : f.k === "marcel" && son("couac", 0.5, 1, p); else if (f.f === "lourd") son("couac", 0.4, 1, p), change(f.i, { mot: "Trop lourd" }); else if (f.f === "trappe") son("couine", 0.4, 1.2, p), son("trou_choc", 0.6, 0.9 + random() * 0.3, p, 0.34); else if (f.f === "hop") son("saut", 0.4, 1.2, p); else if (f.f === "recoit") son("pantoufle_a", 0.5, 0.7, p); else if (f.f === "barre") son("barre_glisse", 0.6, 1, p); else if (f.f === "rebond") son("pose", 0.4, 1.2, p); else if (f.f === "file") son("whoosh", 0.3, 1.5, p); else if (f.f === "lance") son("whoosh", 0.5, 1.2, p); else if (f.f === "attrape") son("pop", 0.7, 1.4, p), j.signe(f.i, "oui"); else if (f.f === "tombe") son("parquet_patine", 0.7, 1.1, p), son("corps_tombe", 0.8, 1, p, 0.3), (tremble = max(tremble, 0.12)), j.signe(f.i, "toc"); else if (f.f === "saute") son("plume", 0.8, 0.8, p), son("trappe", 0.4, 1.3, p, 0.2); }
    dis_();
  }
  await j.jusqua(() => reste <= 0 || (r.gens[0].dedans && r.gens[1].dedans));
  const retard: [boolean, boolean] = [!r.gens[0].dedans, !r.gens[1].dedans]; if (!retard[0] && !retard[1]) regarde(TRAPPE, 700, 1.7), await j.attendre(0.7); court = false;
  if (retard[0] || retard[1]) { reste = 0, (tremble = 0.9), son("trombe", 0.8), h.fond(null); for (const i of DEUX) if (retard[i]) r.gens[i].tombe = 2, j.signe(i, "toc"); await j.attendre(1.1); }
  (but = 1), son("dalle", 0.9), (tremble = 0.8), h.fond(null), await j.attendre(0.7);
  // ------------------------------------------------------------------ 3. What fell in the hole
  gele = "trou", (a = abri(r.sauves, retard)), oublieMaison(), vers("cave"), regarde(TROU + 180, 560, 1.35), Object.assign(cam, vise), (noir = 0.5), (noirBut = 0.15);
  { const fin_ = a, tout = r.sauves; a = { ...abri([], retard), gens: fin_.gens }; peuple(); a.gens.forEach((p, n) => gens(p.id).rentre(true, j.temps + 0.25 + n * 0.42)); son("corps_tombe", 0.7, 1, -0.5, 0.95), son("corps_tombe", 0.7, 0.9, -0.5, 1.37); murs("Voyons ce qu’on a."); h.fond("abri"); tout.filter((k) => !fin_.gens.some((p) => p.id === k)).forEach((k, n) => (chute.push({ k, de: j.temps + 1.3 + n * 0.14, x: TROU + 40 + ((n * 53) % 150) }), son("pose", 0.4, 0.8 + (n % 5) * 0.1, -0.5, 1.9 + n * 0.14))); await j.attendre(2.4 + tout.length * 0.14), (a = fin_), (chute = []), son("fanfaron", 0.5), regarde(), (noirBut = 0); }
  libre(), await j.attendre(0.8), await dire(!r.sauves.length ? "min_rien" : r.sauves.length < 9 ? "min_peu" : "min_bien", r.sauves.length < 9 ? "doute" : "fier"), passe2() || (await dire(r.sauves.includes("marcel") ? "min_marcel_oui" : "min_marcel_non", r.sauves.includes("marcel") ? "tendre" : "doute"));
  // ------------------------------------------------------------------ 4. Days
  const troc = [false, false];
  const ecris = async (s: string, dure = 0, ok?: boolean, gains?: [Truc, number][]) => { papier = { s, de: j.temps, ok: ok === undefined ? undefined : +ok, gains }; await j.jusqua(passe2, dure || 1.6 + s.length * 0.045 + (gains?.length ? 0.8 : 0)); };
  for (;;) {
    gele = "nuit", libre(), (papier = null), (votes = null), (v.visite = null), Object.assign(v, { coin: false, telephone: false, bar: false, fuite: false }), (but = 1), murs("Bonne nuit."), regarde(), (noirBut = 0.62), (v.dort = true), son("ronfle", 0.35), await j.attendre(1.5), (noirBut = 0.95);
    a.poulain && random() < 0.5 && son("toque", 0.3, 0.7, 0.8); const nouv = passe(a, random, h.jours); await j.attendre(0.7);
    (titre = { mot: `Jour ${a.jour}`, de: j.temps }), son("coq", 0.45, 0.9), (noirBut = 0), void j.jusqua(() => false, 0.7).then(() => (v.dort = false)), await j.attendre(1.5);
    for (const n of nouv.slice(0, 4)) await annonce(n);
    if (a.issue) break;
    if (random() < 0.42 && !nouv.length) await dire("min_jour", "doute"), await j.attendre(0.2);
    await ration(); if (!joueurs(a).length) continue;
    await visite();
    if (a.jour % 3 === 2 && !a.issue) await excursion();
  }
  async function annonce(n: Nouvelle) {
    const mort = n.quoi === "mort"; regarde(SIEGE[n.id], 640, 1.7), mort && (h.fond(null), son("gong", 0.5, 0.7)), n.quoi === "revient" && (son("trappe", 0.5), (but = 0.5), gens(n.id).rentre(), regarde(TROU + 260, 560, 1.4)), mort && fantomes.push({ id: n.id, de: j.temps + 0.4 }), n.quoi === "part" && ((but = 0.4), gens(n.id).sort(), regarde(TROU + 260, 560, 1.4));
    const p = ecris(nouvelle(n, nomI(n.id), qui(a, n.id)!.fin), 0, n.quoi === "guerit" || n.quoi === "revient"); if (mort) glisse("min_mort"); else if (n.quoi === "part") glisse("min_part"); await p; if (mort && !joueurs(a).some((x) => x.id === n.id) && (n.id === "a" || n.id === "b")) boit(PAYE[j.mode][1]);
    (papier = null), regarde(), (but = 1), await j.attendre(0.5), mort && h.fond("abri");
  }
  // --- Who eats, who drinks ---
  async function ration() {
    gele = "ration"; const pret = [false, false], tient = (i: Qui): ("eau" | "vivres")[] => (vivant(i) ? (vivant(i ? 0 : 1) ? [(a.jour + i) % 2 ? "eau" : "vivres"] : ["eau", "vivres"]) : []); troc.fill(false);
    const etat = (i: Qui): Partial<VM> => (vivant(i) ? { ph: "ration", mot: "", tient: tient(i), eau: a.eau, vivres: a.vivres, gens: a.gens.filter((p) => !p.fin).map((p) => ({ id: p.id, nom: nomI(p.id), faim: p.faim, soif: p.soif, mal: p.mal > 0, blues: p.blues, loin: p.dehors > 0 })), troc: !troc[i] && la(a).some((p) => p.id === "marcel") ? `${PAYE[j.mode][1] - 1} ${unite(j.mode, PAYE[j.mode][1] - 1)} contre ${tient(i)[0] === "eau" ? "de l’eau" : "des raviolis"}` : "", pret: pret[i] } : { ph: "mort", mot: a.gens[i].fin === "crevette" ? "Vous êtes une crevette." : a.gens[i].fin ? "Vous hantez l’abri." : "Vous êtes dehors." });
    const dit_ = () => DEUX.forEach((i) => change(i, etat(i))); montre(etat);
    j.ecoute = (i, q) => {
      if (q.r !== "minute" || !vivant(i)) return;
      if (q.a === "sert" && (q.x === 0 || q.x === 1)) { const quoi = q.x ? "vivres" : "eau", p = a.gens.find((g) => g.id === q.q); if (tient(i).includes(quoi) && p && sert(a, p.id, quoi)) (v.bouche![p.id] = { de: j.temps, quoi }), son(quoi === "eau" ? "glou" : "ouvre_boite", 0.55, 0.9 + random() * 0.3), dit_(); }
      else if (q.a === "troc" && !troc[i] && la(a).some((p) => p.id === "marcel")) { (troc[i] = true), boit(PAYE[j.mode][1] - 1, [i]), a[tient(i)[0]]++, son("caisse", 0.6), glisse("min_troc"), dit_(); }
      else if (q.a === "pret") (pret[i] = !pret[i]), dit_();
    };
    const fin_ = () => DEUX.every((i) => pret[i] || !vivant(i)); await j.jusqua(fin_, 45), j.ecoute = null;
  }
  // --- Who knocks ---
  async function visite() {
    const f: Fait = tireFait(a, vus), vrai = random() < 0.5, d = typeof f.dessin === "function" ? f.dessin(vrai) : f.dessin; a.vus.push(f.id), (vus[f.id] = (vus[f.id] ?? 0) + 1), keep(CLE, JSON.stringify(vus)), (gele = "visite");
    murs(f.ou === "trappe" ? "On frappe." : f.ou === "mur" ? "Écoutez." : "Tiens.");
    if (PASSANTS.has(d)) { const X = d === "file" ? 520 : d === "camion" ? 480 : d === "voleurs" || d === "scouts" ? 470 : 380; (v.visite = { q: d as Passant, x: 1700, marche: true }), regarde(760, 300, 1.12); d === "camion" ? son("glacier", 0.6) : d === "helico" ? son("helice", 0.6) : son("gravier", 0.5); const de = j.temps, dure = 2; while (j.temps - de < dure) (v.visite.x = lerp(1500, X, smooth((j.temps - de) / dure))), (vise.x = lerp(900, 560, (j.temps - de) / dure)), await j.attendre(0.02); (v.visite.marche = false), regarde(500, 330, 1.45); if (d !== "helico" && d !== "camion") son("toque", 0.8), (tremble = 0.25), (v.sursaut = j.temps); await j.attendre(0.5), (but = 0.3); }
    else if (d === "poulain") (v.poulain = true), (v.sursaut = j.temps), son("toque", 0.8, 0.8, 0.8), regarde(1300, 620, 1.5), await j.attendre(1);
    else if (d === "radio") son("parasites", 0.5, 1, 0.4), regarde(1180, 560, 1.8), await j.attendre(0.9);
    else if (d === "fuite") (v.fuite = true), son("goutte_sang", 0.6), regarde(910, 560, 1.4), await j.attendre(0.8);
    else if (d === "telephone") (v.telephone = true), (v.sursaut = j.temps), son("sonnerie", 0.6), regarde(1060, 700, 1.8), await j.attendre(1);
    else if (d === "coin") (v.coin = true), son("chat", 0.5), regarde(330, 700, 1.8), await j.attendre(0.8);
    else if (d === "bar") (v.bar = true), son("caisse", 0.5), regarde(1070, 690, 1.8), await j.attendre(0.8);
    else regarde(f.qui ? SIEGE[f.qui] : 600, 660, 1.6), await j.attendre(0.6);
    // Read out; one of you knows a little more.
    const s = typeof f.texte === "function" ? f.texte(a) : f.texte, sait: Qui = (a.jour + h.no) % 2 ? 1 : 0; v.parle = f.qui ?? null; void dire(`min_fait.${faitNo(f.id)}`, "doute"), papier = { s, de: j.temps }; await j.attendre(min(3.4, 0.8 + s.length * 0.022));
    const l = f.choix.map((c) => ({ c, ok: possible(a, c) })), choisis = await vote(l.map(({ c, ok }) => ({ d: c.dit, o: c.outil, non: !ok })), f.indice && vivant(sait) ? [sait, f.indice(vrai)] : null); (papier = null), (votes = null), (v.parle = null);
    const c = l[choisis].c; let x: Suite = c.fait(a, random, vrai); if (c.epreuve) x = (await joue(c.epreuve.quoi, f)) ? c.epreuve.oui : c.epreuve.non;
    const gains: [Truc, number][] = []; x.eau && gains.push(["eau", x.eau > 0 ? x.eau : -min(a.eau, -x.eau)]), x.vivres && gains.push(["conserve", x.vivres > 0 ? x.vivres : -min(a.vivres, -x.vivres)]), x.gagne && gains.push([x.gagne, 1]), x.casse && gains.push([x.casse, -1]); applique(a, x); murs();
    const bien = !!x.bien || ((x.blues ?? 0) < 0 && !x.bu); son(bien ? "gagne" : x.bu || x.malade || (x.vivres ?? 0) < 0 || (x.eau ?? 0) < 0 ? "perdu" : "couac", 0.45); x.bu && ((tremble = 0.4), boit(x.bu, DEUX.filter(vivant))); if (v.visite && !bien) but = 0.9; libre(), await ecris(x.dit, 0, bien, gains.filter(([, n]) => n)), regarde(), (but = 1);
    if (v.visite) { const de = j.temps, x0 = v.visite.x; (v.visite.marche = true), (v.visite.vers = 1); papier = null; while (j.temps - de < 1.3) (v.visite.x = lerp(x0, 1800, ((j.temps - de) / 1.3) ** 1.6)), await j.attendre(0.02); v.visite = null; } (papier = null), (v.poulain = undefined);
  }
  /** Both must want the same; or he decides, and he decides badly. */
  async function vote(l: { d: string; o?: Outil; non?: boolean }[], indice: [Qui, string] | null, texte = ""): Promise<number> {
    gele = "vote"; const moi: [number, number] = [-1, -1], eux = DEUX.filter(vivant), etat = (i: Qui): Partial<VM> => (vivant(i) ? { ph: "vote", mot: texte || papier?.s || "", choix: l, moi: moi[i], autre: moi[i ? 0 : 1], indice: indice?.[0] === i ? indice[1] : "", seul: eux.length < 2 } : { ph: "mort", mot: "On décide sans vous." }); votes = { l: l.map((c) => c.d), non: l.map((c) => !!c.non), v: moi }; montre(etat);
    j.ecoute = (i, q) => { if (q.r === "minute" && q.a === "vote" && vivant(i) && l[q.x!] && !l[q.x!].non) (moi[i] = q.x!), son("pop", 0.4, i ? 1.2 : 1), DEUX.forEach((k) => change(k, etat(k))); };
    const accord = () => eux.every((i) => moi[i] >= 0 && moi[i] === moi[eux[0]]); if (!(await j.jusqua(() => eux.every((i) => moi[i] >= 0), 32)) || !accord()) { if (eux.some((i) => moi[i] >= 0)) son("couac", 0.5), DEUX.forEach((i) => vivant(i) && change(i, { ...etat(i), presse: true })), await j.jusqua(accord, 12); }
    j.ecoute = null; let n = moi[eux[0]]; if (!accord()) { const c = eux.map((i) => moi[i]).filter((x) => x >= 0), t = c.length ? c : l.map((_, i) => i).filter((i) => !l[i].non); n = t[floor(random() * t.length)], (votes.v = [n, n]), await dire("min_tranche", "fier"); } else await j.attendre(0.5);
    return n;
  }
  // --- With your hands ---
  async function joue(quoi: Epreuve, f: Fait): Promise<boolean> {
    gele = quoi, (epreuve = quoi === "toque" ? null : quoi), (jauge = 0); let ok = false; const deux = vivant(0) && vivant(1), A: Qui = vivant(0) ? (deux && random() < 0.5 ? 1 : 0) : 1, B: Qui = deux ? (A ? 0 : 1) : A;
    if (quoi === "toque") {
      vivant(A) && moi(A).va(1338), deux && moi(B).va(1240), regarde(1240, 620, 1.35);
      const code = toque(min(6, 4 + floor(a.jour / 4)));
      for (let e = 0; e < 2 && !ok; e++) {
        let l: number[] | null = null; montre((i) => (deux && i === A ? { ph: "ecoute", mot: "Il n’y a que vous qui entendez.", code } : i === B || !deux ? { ph: "toque", mot: deux ? `${maj(nomDe(j, A))} entend, vous tapez.` : "Tapez pareil.", code: deux ? undefined : code, n: code.length, essai: e } : { ph: "mort", mot: "" })), papier = { s: e ? "Encore une fois. Elle a remis ses lunettes." : `${code.length} coups. ${deux ? `${maj(nomDe(j, A))} entend, ${nomDe(j, B)} tape.` : ""}`, de: j.temps };
        j.ecoute = (i, q) => { if (q.r !== "minute" || i !== B) return; if (q.a === "coup") son("toque_un", 0.7, 1.1, 0.6); else if (q.a === "code" && Array.isArray(q.l)) l = q.l.map(Number); }; await j.jusqua(() => !!l, 28); ok = !!l && pareil(l, code); son(ok ? "gagne" : "perdu", 0.4), await j.attendre(0.7);
      } papier = null;
    } else if (quoi === "radio") {
      graine = random(), (signal = 0), (cherche = 0.5); let x = 0.5; montre((i) => (deux && i === A ? { ph: "antenne", mot: `${maj(nomDe(j, B))} tourne. Guidez.` } : { ph: "radio", mot: deux ? `${maj(nomDe(j, A))} voit le signal.` : "Cherchez." })), papier = null, regarde(1160, 590, 1.55), moi(B).va(1122);
      j.ecoute = (i, q) => { if (q.r === "minute" && q.a === "tourne" && i === B) (x = clamp(+q.x! || 0)), (cherche = x); }; const de = j.temps; let av = de, der = 0; son("parasites", 0.4);
      while (j.temps - de < 30 && jauge < 1) { await j.attendre(0.05); const t = j.temps, d = abs(x - onde(graine, t)); signal = clamp(1 - d / 0.3); jauge = clamp(jauge + (t - av) * (d < 0.075 ? 0.24 : -0.1)); av = t; DEUX.forEach((i) => j.film(i, { film: [round2(signal), round2(jauge)], tours: [], mousse: 0, faits: [] })); if (t - der > 2.4) (der = t), son("parasites", 0.12 + 0.3 * (1 - signal)); } ok = jauge >= 1;
    } else if (quoi === "tiens") {
      jauge = 0.5; const coup = [-9, -9]; montre((i) => (vivant(i) ? { ph: "tiens", mot: deux ? "En même temps. Comptez à voix haute." : "Poussez en rythme." } : { ph: "mort", mot: "" })), papier = null, f.ou === "mur" ? regarde(1330, 620, 1.7) : regarde(320, 440, 1.6); DEUX.forEach((i) => vivant(i) && (f.ou === "mur" ? moi(i).va(1346 - 84 * i) : moi(i).sort(SOL + (i === A ? 236 : 420))));
      j.ecoute = (i, q) => { if (q.r !== "minute" || q.a !== "pousse" || !vivant(i)) return; const t = j.temps, o = coup[i ? 0 : 1]; coup[i] = t; if (!deux ? true : t - o < 0.34) { (jauge = min(1, jauge + (deux ? 0.12 : 0.055))), coup.fill(-9), son("effort", 0.5, 1.1), son("poignee", 0.5), DEUX.forEach((k) => j.signe(k, "oui")); } else if (deux) jauge = max(0, jauge - 0.012); };
      const de = j.temps; let av = de, der = 0; while (j.temps - de < 22 && jauge > 0 && jauge < 1) { await j.attendre(0.05); const t = j.temps, force = 0.045 + 0.05 * clamp((t - de) / 22) + 0.05 * max(0, sin((t - de) * 1.7)); jauge = clamp(jauge - (t - av) * force); av = t; (tremble = max(tremble, 0.12 + 0.2 * (1 - jauge))), f.ou === "mur" || (lid = 1 - 0.35 * (1 - jauge)); if (t - der > 1.6) (der = t), son("poignee", 0.3 + 0.4 * (1 - jauge), 0.7); } ok = jauge > 0.35; epreuve = null, (lid = ok ? 1 : 0.2);
    } else {
      const n = 14 + min(10, a.jour), dure = 13, t0 = j.temps + 1.4; descente = Array.from({ length: n }, (_, k) => ({ id: k, i: (deux ? (k % 2) : A) as Qui, x: 0.06 + 0.88 * random(), de: t0 + (k / n) * dure * 0.86, tape: 0 })); but = 0.2, papier = null, regarde(720, 560, 1.12), son("babil", 0.7), DEUX.forEach((i) => vivant(i) && moi(i).va(560 + 330 * i)); let faites = 0, ratees = 0;
      son("claquettes", 0.55), montre((i) => (vivant(i) ? { ph: "crevettes", mot: "Du doigt, dehors !", l: descente.filter((c) => c.i === i).map((c) => [c.id, round2(c.x), round2(c.de - j.temps)]) } : { ph: "mort", mot: "" }));
      j.ecoute = (i, q) => { const c = descente[q.r === "minute" ? q.x! : -1]; if (q.r !== "minute" || !c || c.i !== i || c.tape) return; if (q.a === "tape") { const e = moi(i), X = 330 + c.x * 760; (e.tapeVers = X > e.x ? 1 : -1), e.va(X - 46 * e.tapeVers), (e.tape = j.temps + 0.05); } (c.tape = j.temps), faites++, (jauge = faites / n), son("couine", 0.5, 1 + random() * 0.6, i ? 0.4 : -0.4); }; await j.attendre(dure + 2.6), (ratees = n - faites), (ok = ratees <= n * 0.3), (descente = []);
    }
    (epreuve = null), (j.ecoute = null), chacun(), regarde(); await j.attendre(0.3); return ok;
  }
  // --- Up there ---
  async function excursion() {
    gele = "sortie"; const peuvent = DEUX.filter(vivant), kevin = la(a).some((p) => p.id === "kevin"); if (!peuvent.length) return; regarde(TROU + 200, 460, 1.3), (but = 0.4), son("trappe", 0.5);
    const mot = "Dehors, il reste peut-être quelque chose. Qui sort ?", l = [...peuvent.map((i) => ({ d: maj(nomDe(j, i)), i })), ...(kevin ? [{ d: "Kévin", i: 2 }] : []), { d: "Personne", i: -1 }]; papier = { s: mot, de: j.temps }; const n = l[await vote(l.map(({ d }) => ({ d })), null, mot)]; (papier = null), (votes = null);
    if (n.i < 0) { but = 1; return void (await ecris("Vous êtes restés. La trappe a l’air déçue.", 2.4), (papier = null), regarde()); }
    if (n.i === 2) { const k = qui(a, "kevin")!; (k.dehors = a.jour + 2), gens("kevin").sort(), son("trappe", 0.6, 1, -0.4, 1.4); return void (await ecris("Kévin est monté sans enlever son casque. Il a dit « deux minutes ».", 3), (papier = null), regarde(), (but = 1)); }
    gele = "sortie", (dehors_ = n.i as Qui), a.sortis++; const guide: Qui = dehors_ ? 0 : 1, avecGuide = vivant(guide); (route = chemin(a.sortis - 1)), (m = marche()), (outil = (["trousse", "lampe", "carte", "hache", "manuel", "radio", "cartes", "cadenas", "insecticide", "masque", "harmonica", "poele"] as Outil[]).find((k) => !a.outils.includes(k) || a.casses.includes(k)) ?? "cartes"); if (a.glaces >= 3 || random() < 0.4) route = route.filter((x) => x.k !== "glace");
    montre((i) => (i === dehors_ ? { ph: "saute", mot: avecGuide ? `Écoutez ${nomDe(j, guide)}.` : "Bonne chance." } : vivant(i) ? { ph: "guide", mot: "Vous avez le périscope. Dites tout.", route: route.map((x) => [floor(x.x), x.k, x.h]) } : { ph: "mort", mot: "Vous le regardez d’en haut." })), moi(dehors_).sort(), regarde(TROU + 220, 520, 1.45), (but = 0.7), await dire("min_sort", "doute"), await j.jusqua(() => !moi(dehors_).la, 4), son("trappe", 0.7), h.fond("desert"), vers("dehors"), (court2 = false), (titre = { mot: "3", de: j.temps }); for (const q of ["3", "2", "1"]) (titre = { mot: q, de: j.temps }), son("bip", 0.5), await j.attendre(0.7);
    (titre = { mot: "Courez !", de: j.temps - 1 }), (court2 = true); j.ecoute = (i, q) => { if (q.r !== "minute" || i !== dehors_) return; if (q.a === "haut") { if (m.y <= 0) son("saut", 0.5, 1.1); saute(m); } else if (q.a === "bas") baisse(m), son("whoosh", 0.35, 0.8); };
    await j.jusqua(() => m.fini, 60), (court2 = false), (j.ecoute = null); const ok = m.coeurs > 0; h.fond(null), await j.attendre(0.6), vers("cave"), (cam.x = TROU + 220), (cam.y = 500), (cam.z = 1.45), regarde(TROU + 220, 560, 1.3), (but = 0.5), moi(dehors_).rentre(!ok, j.temps), h.fond("abri"), murs(); const eau = ok ? m.sac.filter((k) => k === "eau").length : 0, viv = ok ? m.sac.filter((k) => k === "conserve").length : 0, gains: [Truc, number][] = []; (a.eau += eau), (a.vivres += viv), eau && gains.push(["eau", eau]), viv && gains.push(["conserve", viv]);
    if (ok && m.sac.includes("outil")) applique(a, { dit: "", gagne: outil }), gains.push([outil, 1]); const glace = ok && m.sac.includes("glace"); if (glace) a.glaces++; const p = a.gens[dehors_]; if (!ok) (p.mal ||= 1), boit(2, [dehors_]), avecGuide && boit(1, [guide]); else if (m.coeurs === 1) p.blues = min(4, p.blues + 1);
    son(ok ? "gagne" : "perdu", 0.5), glisse(ok ? "min_rentre" : "min_rate"), libre(), await ecris(!ok ? "Rentrée sur le ventre. Le sac est resté dehors. Le rose est entré." : glace ? `Une roue de camion de glaces. ${["", "Il en faut trois.", "Encore une.", "Le camion est complet. Il démarre."][min(3, a.glaces)]}` : gains.length ? "Tout le monde est rentré. Le nombre de pattes est correct." : "Un aller-retour pour rien. Mais quel air.", 3.6, ok, gains), (papier = null), regarde(), (but = 1);
  }
  function avanceDehors(dt: number) { if (!court2) return; const t = j.temps; for (const e of avance(m, route, dt)) e.k === "mal" ? (son("coup", 0.8), (tremble = 0.4), j.signe(dehors_, "toc"), (crie = { mot: e.r.k === "flaque" ? "Splotch" : e.r.k === "mouette" ? "Aïe" : e.r.k === "branche" ? "Bzzt" : "Ouille", de: t })) : (son("pop", 0.6, 1.3), (crie = { mot: e.r.k === "glace" ? "Une roue !" : e.r.k === "outil" ? "Oh !" : "+1", de: t }), j.signe(dehors_, "oui")); const g: Qui = dehors_ ? 0 : 1; if (t - filmDe > 0.08) (filmDe = t), j.film(g, { film: [floor(m.d), m.coeurs, m.y > 0 ? 1 : 0], tours: [], mousse: 0, faits: [] }); }
  // ------------------------------------------------------------------ 5. The end
  gele = "fin"; const issue = a.issue!, perdu = issue === "morts" || issue === "crevettes"; murs(FINS[issue][0]), (papier = null), (votes = null), (noirBut = 1), await j.attendre(1), h.fond(issue === "morts" ? null : issue === "crevettes" ? "velours" : issue === "glaces" ? "minute" : "fete"), vers("fin"), oublieCave(), son(perdu ? "gong" : "fanfare", 0.7);
  issue === "armee" && son("helice", 0.6), issue === "glaces" && son("glacier", 0.6); await j.attendre(1.6), await dire(`min_fin_${issue}` as Occasion, perdu ? "doute" : "fier", perdu ? undefined : "salue"), (titre = { mot: `${a.jour} jour${a.jour > 1 ? "s" : ""}`, de: j.temps }), await ecris(FINS[issue][1], 4.5, !perdu), (papier = null), await j.attendre(1.2);
  (j.scene.piece = null), (j.seuls = false), (j.ligne = 720), (j.temoin = null), j.tableau(null);
  const [mar, vous] = PAYE[j.mode]; return { issue, jour: a.jour, marcel: perdu ? 0 : mar + (issue === "soleil" ? 0 : 1), eux: perdu ? [vous, vous] : [a.gens[0].fin ? vous : 0, a.gens[1].fin ? vous : 0] };
}
const round2 = (x: number) => Math.round(x * 100) / 100;
