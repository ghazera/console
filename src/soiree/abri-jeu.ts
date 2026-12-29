// The last minute, from the bang to the end credits: a house to empty, then days, and days, and somebody who knocks.
import { abri, joueurs, la, nuit as passe, onde, OUTILS, pareil, qui, sert, toque, type Abri, type Id, type Issue, type Nouvelle, type Outil, type Truc } from "./abri";
import { SIEGE, SOL } from "./abri-cave";
import { applique, possible, tireFait, type Dessin, type Epreuve, type Fait, type Suite } from "./abri-faits";
import { Bipede } from "./abri-gens";
import { Antre, LW, lunette, mx, SEUIL, TX, TZ, type Cam3, type VueA } from "./abri-antre";
import { Course, Planche, TEINTES, TONS } from "./abri-course";
import { cellule, flot, nomLieu, pente } from "./abri-plan";
import { P } from "./abri-murs";
import { pose } from "./abri-objets";
import { keep, kept } from "./fil";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement } from "./joute";
import { unite } from "./mises";
import { faitNo, FINS, NOMS_G, nouvelle } from "./mots-abri";
import { maj, nomDe } from "./outils";
import { ENCRE, plein } from "./pantins";
import { abs, atan2, back, box, clamp, disc, exp, floor, hypot, lerp, max, min, PI, random, sin, TAU, TEXTE, write, type G } from "./pinceau";
import type { Musique, Son } from "./sono";
import type { Mode, Occasion } from "./textes";
import type { Vue } from "./vues";

export interface AppelM { no: number; jours: number; bu: (i: Qui, n: number) => void; fond: (m: Musique | null) => void }
export interface BilanM { issue: Issue; jour: number; marcel: number; eux: [number, number] }
type VM = Extract<Vue, { t: "minute" }>;
/** What is seen through the lens before one decides; and what is seen down here. */
const PASSANTS = new Set<string>(["vendeur", "gerard", "faux", "scouts", "pizza", "voleurs", "apotre", "robe", "camion", "helico", "syndic", "file"]), PAYE: Record<Mode, [number, number]> = { verre: [4, 3], nuage: [2, 2], eau: [5, 4] };
const ORDRE: Id[] = ["a", "b", "mamie", "kevin", "marcel", "chat"], MOTS_MUR = ["VOUS ÊTES|UN DE TROP", "ILS ONT|LA CLÉ", "NE DORS PAS|PRÈS DU MUR", "C’EST LEUR|ABRI", "COMPTE|LES PATTES"];
/** Cut in lines that fit. */
const lignes = (g: G, s: string, w: number) => { const l: string[] = []; let c = ""; for (const m of s.split(" ")) { const q = c ? `${c} ${m}` : m; if (g.measureText(q).width > w && c) l.push(c), (c = m); else c = q; } return [...l, c]; };

export async function minute(j: Jeu, h: AppelM): Promise<BilanM> {
  const ids = [j.nom(0), j.nom(1)] as [ReturnType<Jeu["nom"]>, ReturnType<Jeu["nom"]>], pas = battement(j), pl = new Planche(j.leger()), son = (s: Son, vol = 0.7, rate = 1, pan = 0, apres = 0) => j.sono.jouer(s, { vol, rate, pan, apres }), CLE = "soiree.abri";
  const vus = JSON.parse(kept(CLE) ?? "{}") as Record<string, number>;
  let plan: "noir" | "maison" | "cave" | "haut" = "noir", planDe = j.temps, a: Abri = abri([], [false, false]), noirBut = 0, titre = { mot: "", de: -9 }, papier: { s: string; de: number; ok?: number; gains?: [Truc, number][] } | null = null, votes: { l: string[]; non: boolean[]; v: [number, number] } | null = null, c: Course | null = null, antre: Antre | null = null, but = 0, sombre = 1, sombreBut = 0;
  const vers = (p: typeof plan) => ((plan = p), (planDe = j.temps)), eux = new Map<Id, Bipede>(), v: VueA = { t: 0, dt: 0, a, eux, tons: TONS, tetes: [P.tetes, P.tetes + 2], ouvert: 0, roue: 0, verrous: 4, noir: 0, tremble: 0, visite: null, parle: null, bouche: {}, dort: false, sursaut: 0, fuite: false, poulain: false, telephone: false, bar: false, coin: false, intrus: "", pince: 0, chutes: [], tombes: [], gyro: false, traces: false, mot: "" };
  // --- The camera down there: where it is, where it goes ---
  const large: Cam3 = { x: 4.35, y: 1.42, z: 4.3, a: PI, tangue: -0.08, champ: 0.86 }; let but3: Cam3 = large; const cam: Cam3 = { ...large }, vise = (q: Cam3, net = false) => { (but3 = q), net && Object.assign(cam, q); };
  /** A shot of one spot of the bench, of the ladder, of the hole in the wall, of the shaft, of the lens. */
  const vers3 = (x: number, z: number, X: number, y: number, Z: number, h = 1.35, champ = 1): Cam3 => { const dx = X - x, dz = Z - z; return { x, y: h, z, a: atan2(dx, dz), tangue: atan2(y - h, hypot(dx, dz)), champ }; };
  const face = (X: number, d = 2.3) => vers3(clamp(X + (4.2 - X) * 0.3, 0.9, 7.5), 0.6 + d, clamp(X, 0.8, 7.7), 1.08, 0.5), ECHELLE = vers3(TX + 2.1, 3.7, TX + 0.2, 1.75, TZ - 0.3, 1.3), PUITS: Cam3 = { x: TX + 0.03, y: 1.5, z: TZ + 0.42, a: PI, tangue: 1.3, champ: 1.05 }, ROUE: Cam3 = { ...PUITS, y: 2.05, tangue: 1.24 }, MUR = vers3(6.25, 2.55, LW, 1.12, 1.72, 1.3, 0.92), LENTILLE: Cam3 = { x: TX + 0.1, y: SEUIL + 0.44, z: TZ - 0.45, a: 0, tangue: 0.16, champ: 0.95 }, STOCK = vers3(6.7, 2.4, 7.3, 0.95, 0.3), COIN = vers3(5.6, 3.6, 8.1, 1.05, 0.5, 1.3);
  const regarde = (q: Cam3 = large, net = false) => vise(q, net), chez = (id: Id) => face(mx(eux.get(id)?.la ? eux.get(id)!.x : SIEGE[id]), 1.95);
  // --- What the hands do ---
  let jauge = 0.5, epreuve: Epreuve | null = null, descente: { x: number; de: number; i: Qui; id: number; tape: number }[] = [], signal = 0, cherche = 0.5, graine = 0, sortant: Qui | -1 = -1, outil: Outil = "trousse";
  const gens = (k: Id) => eux.get(k)!, moi = (i: Qui) => gens(i ? "b" : "a"), peuple = () => { for (const p of a.gens) eux.has(p.id) || eux.set(p.id, new Bipede(p.id)); }, chacun = () => DEUX.forEach((i) => vivant(i) && moi(i).la && moi(i).ou !== "assis" && moi(i).retourne());
  const secoue = (n: number) => (v.tremble = max(v.tremble, n));
  const besoins = (g: G, t: number) => { // What is wrong shows above the head, and nothing when all is well.
    if (!antre || v.dort || v.noir > 0.5 || votes) return; for (const p of a.gens) { const e = eux.get(p.id); if (!e || !e.la || p.fin || p.dehors || e.ou !== "assis" || (v.bouche[p.id]?.de ?? -9) + 1.5 > t) continue; const l: ("eau" | "conserve" | "trousse" | "blues")[] = []; p.soif >= 3 && l.push("eau"), p.faim >= 4 && l.push("conserve"), p.mal > 0 && l.push("trousse"), p.blues >= 3 && l.push("blues"); const w = antre.tete(p.id), q = w && antre.proj(w[0], w[1] + 0.16, w[2]); if (!l.length || !q || q[0] < 40 || q[0] > 1560 || q[1] < 60 || q[1] > 760) continue; const k = clamp(q[2] / 210, 0.7, 1.25), W = 20 + l.length * 40; g.save(), g.translate(q[0], q[1] + 3 * sin(t * 3 + q[0])), g.scale(k, k), g.beginPath(), g.moveTo(-9, -2), g.lineTo(9, -2), g.lineTo(0, 14), g.closePath(), plein(g, "#fffdf6", 3.4), box(g, -W / 2, -48, W, 48, 14), plein(g, "#fffdf6", 3.4); l.forEach((o, n) => { const X = (n - (l.length - 1) / 2) * 40; if (o === "blues") { (g.fillStyle = "#6a7ab0"), g.beginPath(), g.ellipse(X - 6, -27, 11, 8, 0, 0, TAU), g.ellipse(X + 6, -29, 12, 10, 0, 0, TAU), g.fill(), (g.strokeStyle = "#4a90e0"), (g.lineWidth = 3), g.beginPath(), g.moveTo(X - 5, -15), g.lineTo(X - 8, -7), g.moveTo(X + 6, -15), g.lineTo(X + 3, -7), g.stroke(); } else pose(g, o, X, -7, 0.55); }); g.restore(); }
  };
  const enCave = (g: G, t: number, dt: number) => {
    for (const e of eux.values()) e.pas(dt, t); (v.ouvert = lerp(v.ouvert, but, 1 - exp(-dt * 9))), (v.noir = lerp(v.noir, noirBut, 1 - exp(-dt * 4))), (v.tremble = max(0, v.tremble - dt * 1.3)); const k = 1 - exp(-dt * 2.7); for (const n of ["x", "y", "z", "tangue", "champ"] as const) cam[n] += (but3[n] - cam[n]) * k; { let d = but3.a - cam.a; while (d > PI) d -= TAU; while (d < -PI) d += TAU; cam.a += d * k; }
    const d = pl.bat(t); if (d && antre && pl.E && !pl.E.perdu) { Object.assign(v, { t, dt: d, a, leve: votes ? [votes.v[0] >= 0, votes.v[1] >= 0] : undefined, pousse: epreuve === "tiens" ? jauge : undefined }), Object.assign(antre.cam, cam, { x: cam.x + 0.02 * sin(t * 0.5), y: cam.y + 0.014 * sin(t * 0.83), a: cam.a + 0.006 * sin(t * 0.61), roule: 0.006 * sin(t * 0.47) }); const l = epreuve === "crevettes" ? descente.flatMap((q) => { const u = (t - q.de) / 2.4; if (u < 0 || (q.tape && t - q.tape > 0.7)) return []; const f = q.tape ? t - q.tape : 0; return [{ k: "crevette", x: 1.3 + q.x * 5.4 + f * 4 * (q.i ? 1 : -1), de: 0, z: 1.75 + f * 1.4, y: lerp(2.3, 0, min(1, u)) + f * 3.4 - f * f * 6, a: t * 3 + q.id + f * 14 }]; }) : []; antre.pluie = l, antre.peint(v, plan === "haut" ? "haut" : "cave"); } pl.colle(g);
    if (v.fin) v.fin.u = t - planDe; else if (plan === "haut") lunette(g); else besoins(g, t);
    if (epreuve === "tiens") bandeau(g, "Poussez ENSEMBLE", jauge, "#ff5d8f"); else if (epreuve === "radio") bandeau(g, "Trouvez la voix", jauge, "#5fd0a0"); else if (epreuve === "crevettes") bandeau(g, "Dehors !", jauge, "#ffcf3f"); else if (gele === "volant") bandeau(g, "Vissez !", visse, "#ff5d8f");
  };
  let visse = 0;
  const bandeau = (g: G, s: string, u: number, k: string) => { box(g, 420, 26, 760, 92, 20), plein(g, "#fffdf6", 6), write(g, s, 800, 55, { size: 38, color: ENCRE }), box(g, 450, 82, 700, 20, 10), plein(g, "#3a2a4a", 4), u > 0.02 && (box(g, 450, 82, 700 * clamp(u), 20, 10), plein(g, k, 4)); };
  const decor = (g: G) => {
    const t = j.temps, dt = pas(); g.save(); if (plan !== "noir") (g.fillStyle = "#07040c"), g.fillRect(0, 0, 1600, 900);
    if (plan === "maison" && c) c.avance(dt), c.dessine(g); else if ((plan === "cave" || plan === "haut") && antre) enCave(g, t, dt);  else (g.fillStyle = "#07040c"), g.fillRect(0, 0, 1600, 900);
    sombre = lerp(sombre, sombreBut, 1 - exp(-dt * 6)); if (sombre > 0.01) (g.globalAlpha = sombre), (g.fillStyle = "#07040c"), g.fillRect(0, 0, 1600, 900); g.restore();
  };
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
    if (votes) votes.l.forEach((s, i) => { const y = 96 + i * 92, W = 640; g.globalAlpha = votes!.non[i] ? 0.5 : 1, box(g, 60, y - 38, W, 76, 18), plein(g, "#fffdf6", 5), write(g, s, 380, y + 3, { size: 34, w: W - 170, rows: 1, color: ENCRE, family: TEXTE, weight: 700 }); DEUX.forEach((q) => { if (votes!.v[q] === i) disc(g, q ? 666 : 94, y, 22), plein(g, TEINTES[q], 5); }), (g.globalAlpha = 1); });
  };
  j.tableau((g) => dessus(g)), (j.scene.piece = (g) => decor(g)), (j.seuls = true), (j.montreTetes = false), (j.ligne = 1100), j.scene.pose(-600, 884, 0.3), h.fond(null);
  // --- What the telephones know ---
  let phs: [Partial<VM>, Partial<VM>] = [{ ph: "regarde", mot: "Regardez le mur." }, { ph: "regarde", mot: "Regardez le mur." }];
  const vue = (i: Qui): Vue => ({ ...(phs[i] as VM), t: "minute", ici: i, tetes: ids, jour: a.jour, jours: h.jours }), montre = (f: Partial<VM> | ((i: Qui) => Partial<VM>)) => ((phs = DEUX.map((i) => (typeof f === "function" ? f(i) : f)) as typeof phs), DEUX.forEach((i) => j.montre(i, vue(i)))), change = (i: Qui, p: Partial<VM>) => { Object.assign(phs[i], p), j.change(i, vue(i)); }, murs = (mot = "Regardez le mur.") => montre({ ph: "regarde", mot });
  const vivant = (i: Qui) => !a.gens[i].fin && !a.gens[i].dehors, nomI = (k: Id) => (k === "a" ? maj(nomDe(j, 0)) : k === "b" ? maj(nomDe(j, 1)) : NOMS_G[k]);
  const dire = (o: string, hum?: Parameters<Jeu["dire"]>[1], ges?: Parameters<Jeu["dire"]>[2]) => j.dire(o.includes(".") ? o : j.une(o as Occasion), hum, ges).catch(() => 0), glisse = (o: Occasion) => void (j.sono.parole || dire(o)), boit = (n: number, l: readonly Qui[] = DEUX) => { for (const i of l) h.bu(i, n), j.signe(i, "toc"), change(i, { doit: `${n} ${unite(j.mode, n)}`, doitDe: (phs[i].doitDe ?? 0) + 1 }); son(j.mode === "nuage" ? "taffe" : "glou", 0.6); };
  let gele: string = "soir";
  j.temoin = () => ({ jeu: "minute", etape: gele, plan, f: c?.f, a, v, epreuve, jauge, cherche, bon: onde(graine, j.temps), signal, votes, dehors: sortant, visse, phs, moteur: pl, outils: { cellule, flot, pente }, presse: (x: number) => { if (c) c.f.t = max(c.f.t, (c.f.retour?.air ?? 60) - x); } });
  /** The lid, from there to there. */
  const glisse3 = async (de: number, vers_: number, dure: number) => { const t0 = j.temps; while (j.temps - t0 < dure) { const u = (j.temps - t0) / dure; (v.ouvert = but = lerp(de, vers_, u * u)), await j.attendre(0.02); } v.ouvert = but = vers_; };
  let assez = [false, false]; const libre = () => { (assez = [false, false]), (j.ecoute = (i, q) => { if (q.r === "minute" && q.a === "passe") (assez[i] = true), j.signe(i, "oui"), assez[0] && assez[1] && j.sono.tais(); }); }, passe2 = () => assez[0] && assez[1];

  // ------------------------------------------------------------------ 1. A lovely evening
  murs("Une belle soirée."); if (!(await pl.pret(ids))) { murs("Cet écran ne sait pas afficher ce jeu."); await j.attendre(5); return finis({ issue: "morts", jour: 0, marcel: 0, eux: [0, 0] }); }
  { c = new Course(j, pl, 2), (c.change = change), (c.tape = (i, k) => j.signe(i, k)); const lecon = !kept("soiree.abri.regle3") || h.no % 7 === 1, f = c.f; f.t = lecon ? -15 : -10; montre((i) => c!.vue(i)), h.fond("calme_soir"), vers("maison"), (gele = "course"), (c.court = true), (titre = { mot: "Dimanche soir", de: j.temps + 0.3 }); j.ecoute = (i, q) => c!.ecoute(i, q as never); void dire(lecon ? "min_regle" : "min_vite", "fier"), keep("soiree.abri.regle3", "1");
    await j.jusqua(() => f.t >= 0), h.fond("cavale"), void j.attendre(0.5).then(() => { j.sono.tais(), (titre = { mot: "Videz la maison !", de: j.temps }), void dire("min_boum", "choc"); }); await j.jusqua(() => f.t >= 60 || f.fini), h.fond(null), await j.jusqua(() => f.fini); }
  const retard = c.f.gens.map((g) => g.retard) as [boolean, boolean], sauves = c.f.sauves; await j.attendre(c.f.gens.every((g) => !g.retard) ? 0.7 : 0.3); c.silence();
  // ------------------------------------------------------------------ 2. The lid
  (sombreBut = 1), await j.attendre(0.35), (gele = "trou"), (j.ecoute = null), (a = abri([], retard)), (a.gens = abri(sauves, retard).gens), peuple(), (antre = new Antre(pl.E!)), vers("cave"), vise(PUITS, true), (but = 1), (v.ouvert = 1), (v.gyro = true), (v.verrous = 0), (v.noir = noirBut = 0.42), (sombreBut = 0), murs("Levez la tête.");
  a.gens.forEach((p) => (gens(p.id).ou = "parti")); await j.attendre(1.1); if (retard[0] || retard[1]) (titre = { mot: retard[0] && retard[1] ? "Trop tard" : `${maj(nomDe(j, retard[0] ? 0 : 1))}, trop tard`, de: j.temps }), son("trombe", 0.7), DEUX.forEach((i) => retard[i] && j.signe(i, "toc")), await j.attendre(1.6);
  son("ab_trappe_grince", 0.95), await glisse3(1, 0.17, 1.7); if (c.f.voisine) { son("ab_dame_voit", 0.8), (but = v.ouvert = 0.12), (v.pince = 0.02), son("ab_coince", 0.9, 0.7), secoue(0.5); const de = j.temps; while (j.temps - de < 1.7) (v.pince = 0.05 + 0.9 * clamp((j.temps - de) / 1.8)), (v.ouvert = but = 0.12 + 0.05 * abs(sin(j.temps * 9))), await j.attendre(0.03); son("ab_pince", 0.95), (v.pince = 0), v.tombes.push({ x: TX + 0.55, y: 0.06, z: TZ + 0.75, a: 2.1 }); }
  await glisse3(v.ouvert, 0, 0.13), son("ab_trappe_ferme", 1), secoue(1.6), DEUX.forEach((i) => j.signe(i, "toc")), await j.attendre(0.9);
  // Four bolts, two pairs of hands.
  { (gele = "volant"), (visse = 0), vise(ROUE), void dire("min_visse", "choc"), montre({ ph: "volant", mot: "Vissez !" }); const tours = [0, 0]; let clos = 0, coup = j.temps + 0.7, cr = 0; j.ecoute = (i, q) => { if (q.r !== "molette") return; const d = clamp(+q.v || 0, tours[i] - 3, tours[i] + 3) - tours[i]; (tours[i] += d), (v.roue += d * 0.5), (visse = min(1, visse + abs(d) / (TAU * 7.5))), (cr += abs(d)) > 2.4 && ((cr = 0), son("ab_roue", 0.5, 0.85 + 0.3 * random())); };
    const de = j.temps; while (visse < 1 && j.temps - de < 16) { await j.attendre(0.04); v.verrous = visse * 4; if (floor(visse * 4 + 0.001) > clos) clos++, son("ab_verrou", 0.95, 0.9 + clos * 0.05), secoue(0.5), DEUX.forEach((i) => j.signe(i, "oui")); if (j.temps > coup) (coup = j.temps + 1.2 + random()), son("ab_coups", 0.85, 0.9 + 0.2 * random()), secoue(0.9 - 0.5 * visse), (v.ouvert = 0.07 * (1 - visse)), DEUX.forEach((i) => j.signe(i, "toc")); } while (clos < 4) clos++, son("ab_verrou", 0.95), (v.verrous = clos), secoue(0.4), await j.attendre(0.22); (v.verrous = 4), (visse = 1), (gele = "trou"), (j.ecoute = null); }
  murs("Chut."), (v.gyro = false), (noirBut = 1), son("ab_silence", 0.35), await j.attendre(1.7), son("ab_toc3", 1), await j.attendre(2.7), j.sono.tais(), await dire("voisine_trappe"), await j.attendre(0.5);
  // ------------------------------------------------------------------ 3. What fell in the hole
  (sombreBut = 1), await j.attendre(0.3), vise(large, true), (v.noir = 1), (sombreBut = 0), son("ab_ampoule", 0.9), a.gens.forEach((p, n) => gens(p.id).rentre(true, j.temps - 1.1 + n * 0.02)), await j.attendre(0.5), (noirBut = 0), h.fond("abri3"), murs("Voyons ce qu’on a."); { const tout = sauves.filter((k) => !a.gens.some((p) => p.id === k)); tout.forEach((k, n) => (v.chutes.push({ k, de: j.temps + 0.5 + n * 0.11, x: TX + 0.5 + 0.2 * (n % 7), z: TZ + 0.3 + 0.13 * (n % 5) }), son("pose", 0.35, 0.8 + (n % 5) * 0.1, -0.4, 1.1 + n * 0.11))); vise(vers3(3.6, 3.6, 2.4, 0.6, 1.4)), await j.attendre(1.9 + tout.length * 0.11); (a = abri(sauves, retard)), (v.chutes = []), son("fanfaron", 0.4), vise(STOCK), await j.attendre(1.5), regarde(); }
  libre(), await dire(!sauves.length ? "min_rien" : sauves.length < 9 ? "min_peu" : "min_bien", sauves.length < 9 ? "doute" : "fier"), passe2() || (await dire(sauves.includes("marcel") ? "min_marcel_oui" : "min_marcel_non", sauves.includes("marcel") ? "tendre" : "doute"));
  // ------------------------------------------------------------------ 4. Days
  const troc = [false, false], nuits = new Set<string>(), ferme = () => { if (but > 0) (but = 0), son("ab_trappe_ferme", 0.7), secoue(0.5); };
  const ecris = async (s: string, dure = 0, ok?: boolean, gains?: [Truc, number][]) => { papier = { s, de: j.temps, ok: ok === undefined ? undefined : +ok, gains }; await j.jusqua(passe2, dure || 1.6 + s.length * 0.045 + (gains?.length ? 0.8 : 0)); };
  for (;;) {
    gele = "nuit", libre(), (papier = null), (votes = null), Object.assign(v, { visite: null, coin: false, telephone: false, bar: false, fuite: false, intrus: "", poulain: false, traces: false }), (but = 0), murs("Bonne nuit."), regarde(), (noirBut = 0.7), (v.dort = true), son("ronfle", 0.3), await j.attendre(1.3), (noirBut = 0.96); const nouv = passe(a, random, h.jours); await frisson(nouv.length > 1);
    (titre = { mot: `Jour ${a.jour}`, de: j.temps }), son("ab_ampoule", 0.6), (noirBut = 0), regarde(), void j.attendre(0.7).then(() => (v.dort = false)), await j.attendre(1.5);
    for (const n of nouv.slice(0, 4)) await annonce(n);
    if (a.issue) break;
    if (random() < 0.42 && !nouv.length) await dire("min_jour", "doute"), await j.attendre(0.2);
    await ration(); if (!joueurs(a).length) continue;
    await visite();
    if (a.jour % 3 === 2 && !a.issue) await excursion();
  }
  /** What goes on in the dark, and that nobody mentions in the morning. Never twice the same. */
  async function frisson(court: boolean) {
    const l = ["coin", "lit", "roue", "gratte", "respire", "dessus", "traces", "oeil", "faux", "toc"].filter((k) => !nuits.has(k)); if (court || a.jour < 1 || random() < 0.28 || !l.length) return void (await j.attendre(1)); const q = l[floor(random() * l.length)]; nuits.add(q);
    if (q === "coin") (v.intrus = "coin"), vise(COIN), await j.attendre(1.9), (noirBut = 0.55), son("ab_etranger", 0.75), await j.attendre(1.1), (noirBut = 1), await j.attendre(0.5), (v.intrus = ""), await j.attendre(0.4);
    else if (q === "lit") (v.intrus = "lit"), vise(vers3(3, 3.2, 0.7, 1.5, 3.1, 1.5)), son("ab_respire", 0.9), await j.attendre(1.6), (noirBut = 0.5), await j.attendre(1.6), (noirBut = 1), await j.attendre(0.4), (v.intrus = "");
    else if (q === "roue") { vise(ROUE), await j.attendre(1.2), (noirBut = 0.6), son("ab_volant", 0.95); const de = j.temps; while (j.temps - de < 2.4) (v.roue -= 0.03 * max(0, sin((j.temps - de) * 7.6))), (v.verrous = 4 - 0.5 * clamp((j.temps - de) / 2.4)), await j.attendre(0.03); son("ab_verrou", 0.8), (v.verrous = 4), secoue(0.4), await j.attendre(0.6); }
    else if (q === "gratte") vise(ECHELLE), son("ab_gratte", 0.95), await j.attendre(3); else if (q === "respire") son("ab_respire", 1), vise(face(3.3, 1.7)), await j.attendre(3.4); else if (q === "dessus") vise(ECHELLE), son("ab_dessus", 1), (v.tremble = 0.3), await j.attendre(1.2), secoue(0.35), await j.attendre(1.2), secoue(0.35), await j.attendre(1.2); else if (q === "traces") (v.traces = true), son("ab_dame", 0.4), vise(vers3(3.4, 4, TX + 0.6, 0.1, TZ + 1, 1.7)), await j.attendre(1.6), (noirBut = 0.35), await j.attendre(1.6); else if (q === "oeil") (v.poulain = true), vise(MUR), son("ab_oeil", 0.9), await j.attendre(2.4), (v.poulain = false); else if (q === "faux") vise(vers3(5.7, 2.2, 5.95, 1.75, 0)), son("ab_gratte", 0.6, 1.3), (noirBut = 0.4), await j.attendre(2.4); else son("ab_toc3", 0.95), vise(ECHELLE), await j.attendre(3);
  }
  async function annonce(n: Nouvelle) {
    const mort = n.quoi === "mort"; regarde(chez(n.id)), mort && (h.fond(null), son("gong", 0.5, 0.7)), n.quoi === "revient" && (son("ab_trappe_ouvre", 0.6), (but = 1), gens(n.id).rentre(), regarde(ECHELLE)), n.quoi === "part" && (son("ab_trappe_ouvre", 0.6), (but = 1), gens(n.id).sort(), regarde(ECHELLE));
    const p = ecris(nouvelle(n, nomI(n.id), qui(a, n.id)!.fin), 0, n.quoi === "guerit" || n.quoi === "revient"); if (mort) glisse("min_mort"); else if (n.quoi === "part") glisse("min_part"); await p; if (mort && !joueurs(a).some((x) => x.id === n.id) && (n.id === "a" || n.id === "b")) boit(PAYE[j.mode][1]);
    (papier = null), regarde(), ferme(), await j.attendre(0.5), mort && h.fond("abri3");
  }
  // --- Who eats, who drinks ---
  async function ration() {
    gele = "ration"; const pret = [false, false], tient = (i: Qui): ("eau" | "vivres")[] => (vivant(i) ? (vivant(i ? 0 : 1) ? [(a.jour + i) % 2 ? "eau" : "vivres"] : ["eau", "vivres"]) : []); troc.fill(false);
    const etat = (i: Qui): Partial<VM> => (vivant(i) ? { ph: "ration", mot: "", tient: tient(i), eau: a.eau, vivres: a.vivres, gens: a.gens.filter((p) => !p.fin).map((p) => ({ id: p.id, nom: nomI(p.id), faim: p.faim, soif: p.soif, mal: p.mal > 0, blues: p.blues, loin: p.dehors > 0 })), troc: !troc[i] && la(a).some((p) => p.id === "marcel") ? `${PAYE[j.mode][1] - 1} ${unite(j.mode, PAYE[j.mode][1] - 1)} contre ${tient(i)[0] === "eau" ? "de l’eau" : "des raviolis"}` : "", pret: pret[i] } : { ph: "mort", mot: a.gens[i].fin === "crevette" ? "Vous êtes une crevette." : a.gens[i].fin ? "Vous hantez l’abri." : "Vous êtes dehors." });
    const dit_ = () => DEUX.forEach((i) => change(i, etat(i))); montre(etat);
    j.ecoute = (i, q) => {
      if (q.r !== "minute" || !vivant(i)) return;
      if (q.a === "sert" && (q.x === 0 || q.x === 1)) { const quoi = q.x ? "vivres" : "eau", p = a.gens.find((g) => g.id === q.q); if (tient(i).includes(quoi) && p && sert(a, p.id, quoi)) (v.bouche[p.id] = { de: j.temps, quoi }), son(quoi === "eau" ? "glou" : "ouvre_boite", 0.55, 0.9 + random() * 0.3), dit_(); }
      else if (q.a === "troc" && !troc[i] && la(a).some((p) => p.id === "marcel")) { (troc[i] = true), boit(PAYE[j.mode][1] - 1, [i]), a[tient(i)[0]]++, son("caisse", 0.6), glisse("min_troc"), dit_(); }
      else if (q.a === "pret") (pret[i] = !pret[i]), dit_();
    };
    const fin_ = () => DEUX.every((i) => pret[i] || !vivant(i)); await j.jusqua(fin_, 45), j.ecoute = null;
  }
  // --- Who knocks ---
  async function visite() {
    const f: Fait = tireFait(a, vus), vrai = random() < 0.5, d = typeof f.dessin === "function" ? f.dessin(vrai) : f.dessin; a.vus.push(f.id), (vus[f.id] = (vus[f.id] ?? 0) + 1), keep(CLE, JSON.stringify(vus)), (gele = "visite");
    murs(f.ou === "trappe" ? "On frappe." : f.ou === "mur" ? "Écoutez." : "Tiens.");
    if (PASSANTS.has(d)) {
      // Steps over the ceiling; everybody looks up; then somebody has to put an eye to it.
      vise(ECHELLE), d === "camion" ? son("glacier", 0.6) : d === "helico" ? son("helice", 0.6) : son("ab_dessus", 0.8), secoue(0.3), await j.attendre(1.5), (v.sursaut = j.temps), d === "helico" || d === "camion" ? 0 : (son("ab_toc3", 0.9), secoue(0.25)); await j.attendre(d === "helico" || d === "camion" ? 0.9 : 2.1); (sombreBut = 1), await j.attendre(0.3), (v.visite = { q: d as Dessin, de: j.temps, u: 0, marche: true }), (but = 1), (v.ouvert = 1), vers("haut"), vise(LENTILLE, true), (sombreBut = 0), son("ab_presence", 0.7); const de = j.temps, dure = 2.7; while (j.temps - de < dure) (v.visite.u = (j.temps - de) / dure), await j.attendre(0.03); (v.visite.u = 1), (v.visite.marche = false);
    } else if (d === "poulain") (v.poulain = true), (v.sursaut = j.temps), son("toque", 0.8, 0.8, 0.8), vise(MUR), await j.attendre(0.7), son("ab_oeil", 0.7), await j.attendre(0.6);
    else if (d === "radio") son("parasites", 0.5, 1, 0.4), vise(face(6.4, 1.8)), await j.attendre(0.9);
    else if (d === "fuite") (v.fuite = true), son("goutte_sang", 0.6), vise(vers3(4.6, 4.1, 5.2, 0.9, 1.9, 1.5)), await j.attendre(0.8);
    else if (d === "telephone") (v.telephone = true), (v.sursaut = j.temps), son("telephone_vieux", 0.7), vise(vers3(5.3, 3.7, 5.9, 0.6, 1.5, 1.2)), await j.attendre(1.2);
    else if (d === "coin") (v.coin = true), son("ab_presence", 0.6), vise(COIN), await j.attendre(1);
    else if (d === "bar") (v.bar = true), son("caisse", 0.5), vise(vers3(5.1, 3.9, 5.8, 0.95, 1.2, 1.3)), await j.attendre(0.8);
    else if (d === "banc") (v.intrus = "banc"), (noirBut = 0.35), regarde(), son("ab_etranger", 0.9), await j.attendre(1.7), vise(face(5, 1.5)), await j.attendre(1);
    else if (d === "lit") (v.intrus = "lit"), (noirBut = 0.4), son("ab_respire", 0.9), vise(vers3(3, 3.4, 0.7, 1.4, 3.1, 1.5)), await j.attendre(1.8);
    else if (d === "roue") { vise(ROUE), (noirBut = 0.35), son("ab_volant", 1); const de = j.temps; while (j.temps - de < 2.2) (v.roue -= 0.05 * max(0, sin((j.temps - de) * 7.6))), (v.verrous = 4 - 2 * clamp((j.temps - de) / 2.2)), await j.attendre(0.03); (v.sursaut = j.temps), son("ab_verrou", 0.9), secoue(0.5); }
    else if (d === "traces") (v.traces = true), son("ab_presence", 0.7), vise(vers3(3.4, 4, TX + 0.6, 0.1, TZ + 1, 1.7)), await j.attendre(1.5);
    else if (d === "mots") (v.mot = MOTS_MUR[floor(random() * MOTS_MUR.length)]), (noirBut = 0.3), vise(face(3.2, 2.2)), son("ab_gratte", 0.7), await j.attendre(1.7);
    else if (d === "noir") (noirBut = 0.97), son("ab_coupure", 0.9), regarde(), await j.attendre(1.2), son("ab_respire", 1), await j.attendre(1.6);
    else if (d === "voix") vise(ECHELLE), (noirBut = 0.35), son("ab_toc3", 1), await j.attendre(2.5);
    else regarde(f.qui ? chez(f.qui) : face(4, 2.6)), await j.attendre(0.6);
    // Read out; one of you knows a little more.
    const s = f.texte, sait: Qui = (a.jour + h.no) % 2 ? 1 : 0; v.parle = f.qui && la(a).some((p) => p.id === f.qui) ? f.qui : null; void dire(`min_fait.${faitNo(f.id)}`, "doute"), papier = { s, de: j.temps }; await j.attendre(min(3.4, 0.8 + s.length * 0.022));
    const l = f.choix.map((c) => ({ c, ok: possible(a, c) })), choisis = await vote(l.map(({ c, ok }) => ({ d: c.dit, o: c.outil, non: !ok })), f.indice && vivant(sait) ? [sait, f.indice(vrai)] : null); (papier = null), (votes = null), (v.parle = null);
    const c = l[choisis].c; let x: Suite = c.fait(a, random, vrai); if (c.epreuve) x = (await joue(c.epreuve.quoi, f)) ? c.epreuve.oui : c.epreuve.non;
    const gains: [Truc, number][] = []; x.eau && gains.push(["eau", x.eau > 0 ? x.eau : -min(a.eau, -x.eau)]), x.vivres && gains.push(["conserve", x.vivres > 0 ? x.vivres : -min(a.vivres, -x.vivres)]), x.gagne && gains.push([x.gagne, 1]), x.casse && gains.push([x.casse, -1]); applique(a, x); murs();
    const bien = !!x.bien || ((x.blues ?? 0) < 0 && !x.bu), dehors_ = plan === "haut"; son(bien ? "gagne" : x.bu || x.malade || (x.vivres ?? 0) < 0 || (x.eau ?? 0) < 0 ? "perdu" : "couac", 0.45);
    // It goes well, and they walk off into the pink; it does not, and they come right up to the glass.
    if (dehors_ && v.visite) { const V = v.visite, de = j.temps; if (bien || !x.bu) { V.marche = true; void j.jusqua(() => { V.u = max(0, 1 - (j.temps - de) / 2.6); return V.u <= 0; }, 3).then(() => (V.marche = false)); } else { son("ab_emprunte", 0.8), secoue(1.2), (sombreBut = 1), await j.attendre(0.25), rentreCave(), vise(ECHELLE, true), (sombreBut = 0), son("ab_trappe_ferme", 0.9), (but = 0), secoue(1), DEUX.forEach((i) => j.signe(i, "toc")); } }
    x.bu && (secoue(0.5), boit(x.bu, DEUX.filter(vivant))); libre(), await ecris(x.dit, 0, bien, gains.filter(([, n]) => n)); (papier = null); if (plan === "haut") (sombreBut = 1), await j.attendre(0.3), rentreCave(), vise(ECHELLE, true), (sombreBut = 0), ferme(), await j.attendre(0.5); regarde(), ferme(), (v.visite = null), (v.poulain = false), (v.verrous = 4), (v.intrus = ""), (v.mot = ""), (noirBut = 0);
  }
  function rentreCave() { vers("cave"), (v.visite = null); }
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
      v.poulain = true, vivant(A) && moi(A).va(1300), deux && moi(B).va(1180), vise(vers3(5.6, 3.9, 7.4, 1.05, 1.5, 1.35));
      const code = toque(min(6, 4 + floor(a.jour / 4)));
      for (let e = 0; e < 2 && !ok; e++) {
        let l: number[] | null = null; montre((i) => (deux && i === A ? { ph: "ecoute", mot: "Il n’y a que vous qui entendez.", code } : i === B || !deux ? { ph: "toque", mot: deux ? `${maj(nomDe(j, A))} entend, vous tapez.` : "Tapez pareil.", code: deux ? undefined : code, n: code.length, essai: e } : { ph: "mort", mot: "" })), papier = { s: e ? "Encore une fois. Elle a remis ses lunettes." : `${code.length} coups. ${deux ? `${maj(nomDe(j, A))} entend, ${nomDe(j, B)} tape.` : ""}`, de: j.temps };
        j.ecoute = (i, q) => { if (q.r !== "minute" || i !== B) return; if (q.a === "coup") son("toque_un", 0.7, 1.1, 0.6); else if (q.a === "code" && Array.isArray(q.l)) l = q.l.map(Number); }; await j.jusqua(() => !!l, 28); ok = !!l && pareil(l, code); son(ok ? "gagne" : "perdu", 0.4), await j.attendre(0.7);
      } papier = null;
    } else if (quoi === "radio") {
      graine = random(), (signal = 0), (cherche = 0.5); let x = 0.5; montre((i) => (deux && i === A ? { ph: "antenne", mot: `${maj(nomDe(j, B))} tourne. Guidez.` } : { ph: "radio", mot: deux ? `${maj(nomDe(j, A))} voit le signal.` : "Cherchez." })), papier = null, vise(face(6.2, 2)), moi(B).va(1122);
      j.ecoute = (i, q) => { if (q.r === "minute" && q.a === "tourne" && i === B) (x = clamp(+q.x! || 0)), (cherche = x); }; const de = j.temps; let av = de, der = 0; son("parasites", 0.4);
      while (j.temps - de < 30 && jauge < 1) { await j.attendre(0.05); const t = j.temps, d = abs(x - onde(graine, t)); signal = clamp(1 - d / 0.3); jauge = clamp(jauge + (t - av) * (d < 0.075 ? 0.24 : -0.1)); av = t; DEUX.forEach((i) => j.film(i, { film: [round2(signal), round2(jauge)], tours: [], mousse: 0, faits: [] })); if (t - der > 2.4) (der = t), son("parasites", 0.12 + 0.3 * (1 - signal)); } ok = jauge >= 1;
    } else if (quoi === "tiens") {
      jauge = 0.5; const coup = [-9, -9]; montre((i) => (vivant(i) ? { ph: "tiens", mot: deux ? "En même temps. Comptez à voix haute." : "Poussez en rythme." } : { ph: "mort", mot: "" })), papier = null, f.ou === "mur" ? vise(vers3(5.7, 3.4, 7.8, 1.1, 1.6, 1.3)) : vise(ECHELLE); DEUX.forEach((i) => vivant(i) && (f.ou === "mur" ? moi(i).va(1346 - 84 * i) : moi(i).sort(SOL + (i === A ? 236 : 420))));
      j.ecoute = (i, q) => { if (q.r !== "minute" || q.a !== "pousse" || !vivant(i)) return; const t = j.temps, o = coup[i ? 0 : 1]; coup[i] = t; if (!deux ? true : t - o < 0.34) { (jauge = min(1, jauge + (deux ? 0.12 : 0.055))), coup.fill(-9), son("effort", 0.5, 1.1), son("poignee", 0.5), DEUX.forEach((k) => j.signe(k, "oui")); } else if (deux) jauge = max(0, jauge - 0.012); };
      const de = j.temps; let av = de, der = 0; while (j.temps - de < 22 && jauge > 0 && jauge < 1) { await j.attendre(0.05); const t = j.temps, force = 0.045 + 0.05 * clamp((t - de) / 22) + 0.05 * max(0, sin((t - de) * 1.7)); jauge = clamp(jauge - (t - av) * force); av = t; secoue(0.12 + 0.3 * (1 - jauge)), f.ou === "mur" || (v.ouvert = but = 0.3 * (1 - jauge)); if (t - der > 1.6) (der = t), son("poignee", 0.3 + 0.4 * (1 - jauge), 0.7); } ok = jauge > 0.35; (epreuve = null), f.ou === "mur" || (ok ? ferme() : (but = 0.8));
    } else {
      const n = 14 + min(10, a.jour), dure = 13, t0 = j.temps + 1.4; descente = Array.from({ length: n }, (_, k) => ({ id: k, i: (deux ? (k % 2) : A) as Qui, x: 0.06 + 0.88 * random(), de: t0 + (k / n) * dure * 0.86, tape: 0 })); but = 0.9, papier = null, regarde(), son("babil", 0.7), son("ab_crevettes", 0.8), DEUX.forEach((i) => vivant(i) && moi(i).va(560 + 330 * i)); let faites = 0, ratees = 0;
      son("claquettes", 0.55), montre((i) => (vivant(i) ? { ph: "crevettes", mot: "Du doigt, dehors !", l: descente.filter((c) => c.i === i).map((c) => [c.id, round2(c.x), round2(c.de - j.temps)]) } : { ph: "mort", mot: "" }));
      j.ecoute = (i, q) => { const c = descente[q.r === "minute" ? q.x! : -1]; if (q.r !== "minute" || !c || c.i !== i || c.tape) return; if (q.a === "tape") { const e = moi(i), X = 330 + c.x * 760; e.va(X - 46 * (X > e.x ? 1 : -1)); } (c.tape = j.temps), faites++, (jauge = faites / n), son("couine", 0.5, 1 + random() * 0.6, i ? 0.4 : -0.4); }; await j.attendre(dure + 2.6), (ratees = n - faites), (ok = ratees <= n * 0.3), (descente = []), ferme();
    }
    (epreuve = null), (j.ecoute = null), chacun(), regarde(); await j.attendre(0.3); return ok;
  }
  // --- Up there ---
  async function excursion() {
    gele = "sortie"; const peuvent = DEUX.filter(vivant), kevin = la(a).some((p) => p.id === "kevin"); if (!peuvent.length) return; regarde(ECHELLE), son("ab_ampoule", 0.4);
    const mot = "Là-haut, il reste des choses dans les placards. Qui remonte ?", l = [...peuvent.map((i) => ({ d: maj(nomDe(j, i)), i })), ...(kevin ? [{ d: "Kévin", i: 2 }] : []), { d: "Personne", i: -1 }]; papier = { s: mot, de: j.temps }; const n = l[await vote(l.map(({ d }) => ({ d })), null, mot)]; (papier = null), (votes = null);
    if (n.i < 0) return void (await ecris("Vous êtes restés. La trappe a l’air déçue.", 2.4), (papier = null), regarde());
    if (n.i === 2) { const k = qui(a, "kevin")!; (k.dehors = a.jour + 2), (but = 1), son("ab_trappe_ouvre", 0.7), gens("kevin").sort(); return void (await ecris("Kévin est monté sans enlever son casque. Il a dit « deux minutes ».", 3), (papier = null), regarde(), ferme()); }
    // The same house, in the pink. One goes; the other has the map, and a voice.
    const S = (sortant = n.i as Qui), G: Qui = S ? 0 : 1, guide = vivant(G), f = c!.f, a2 = (k: Outil) => a.outils.includes(k) && !a.casses.includes(k); a.sortis++; outil = OUTILS.find((k) => !a.outils.includes(k) && !f.objets.some((o) => o.k === k && !o.sauve)) ?? "cartes";
    moi(S).sort(), (but = 1), son("ab_trappe_ouvre", 0.8), murs(guide ? "Montez. Écoutez l’autre." : "Montez."), await dire("min_sort", "doute"), await j.jusqua(() => moi(S).ou === "parti", 4); (sombreBut = 1), await j.attendre(0.4), h.fond(null);
    const reste = f.objets.filter((o) => !o.sauve).length, plus: Truc[] = [...Array<Truc>(max(2, 7 - floor(reste / 3))).fill("conserve"), ...Array<Truc>(max(2, 7 - floor(reste / 3))).fill("eau"), ...(a.outils.includes(outil) ? [] : [outil])]; f.remonte(S, 50 + (a2("masque") ? 22 : 0) + (a2("lampe") ? 6 : 0), plus), (c = new Course(j, pl, 2, f)), (c.seul = S), (c.L.retour = true), (c.change = change), (c.tape = (i, k) => j.signe(i, k)), (gele = "dehors");
    const pl3 = f.plan, carte3 = { s: pl3.salles.map((q) => [round2(q.x0), round2(q.z0), round2(q.x1), round2(q.z1), q.e, nomLieu[q.k]] as [number, number, number, number, number, string]), p: pl3.portes.map((q) => [round2(q.x), round2(q.z), q.e, q.axe] as [number, number, number, number]), t: [round2(pl3.trappe.x), round2(pl3.trappe.z)] as [number, number], esc: [pl3.escalier.x0, pl3.escalier.z0, pl3.escalier.x1, pl3.escalier.z1].map(round2) }, objets = () => f.objets.filter((o) => !o.sauve && o.par < 0).map((o) => [round2(o.x), round2(o.z), o.e, o.k] as [number, number, number, string]);
    montre((i) => (i === S ? c!.vue(S) : guide ? { ph: "guide", mot: "Vous voyez tout. Dites tout.", carte3, obj: objets() } : { ph: "mort", mot: "Vous regardez d’en haut." })), (j.ecoute = (i, q) => { if (i === S) c!.ecoute(S, q as never); }), vers("maison"), (sombreBut = 0), h.fond("veillee"), (titre = { mot: guide ? `${maj(nomDe(j, G))} guide` : "Seul là-haut", de: j.temps }), (c.court = true); let vu = JSON.stringify(objets()), der = 0;
    while (!f.fini) { await j.attendre(0.05); if (guide && j.temps - der > 0.16) { der = j.temps; const g = f.gens[S], w = f.voisine!, o = objets(), k = JSON.stringify(o); j.film(G, { film: [round2(g.x), round2(g.z), g.e, round2(g.a), round2(w.x), round2(w.z), w.e, w.etat === "court" ? 1 : 0, floor(f.reste), f.retour!.air], tours: [], mousse: 0, faits: [] }); if (k !== vu) (vu = k), change(G, { obj: o }); } }
    const ok = !f.retour!.rate, sac = f.sauves; c.silence(), h.fond(null), await j.attendre(ok ? 0.8 : 0.4), (sombreBut = 1), await j.attendre(0.35), (antre = new Antre(pl.E!)), rentreCave(), vise(ECHELLE, true), (but = v.ouvert = 1), (v.gyro = false), (sombreBut = 0), moi(S).rentre(!ok, j.temps), h.fond("abri3"), murs(), await j.attendre(0.7), ferme(); sortant = -1;
    const eau = sac.filter((k) => k === "eau").length, viv = sac.filter((k) => k === "conserve").length, gains: [Truc, number][] = []; (a.eau += eau * 2), (a.vivres += viv * 2), eau && gains.push(["eau", eau * 2]), viv && gains.push(["conserve", viv * 2]); for (const k of sac) if ((OUTILS as readonly string[]).includes(k)) applique(a, { dit: "", gagne: k as Outil }), gains.push([k, 1]); for (const k of ["mamie", "kevin", "marcel", "chat"] as const) if (sac.includes(k) && !a.gens.some((p) => p.id === k)) ramene(k);
    const glace = ok && sac.length >= 3 && a.glaces < 3 && random() < 0.55, p = a.gens[S]; if (glace) a.glaces++; if (!ok) (p.mal ||= 1), boit(2, [S]), guide && boit(1, [G]);
    son(ok ? "gagne" : "perdu", 0.5), glisse(ok ? "min_rentre" : "min_rate"), libre(), await ecris(!ok ? "Rentrée sur le ventre. Le sac est resté là-haut. Le rose est entré." : glace ? `Dans la baignoire, une roue de camion de glaces. ${["", "Il en faut trois.", "Encore une.", "Le camion est complet. Il démarre."][min(3, a.glaces)]}` : gains.length ? "Tout le monde est rentré. Le nombre de pattes est correct." : "Un aller-retour pour rien. Mais quel air.", 3.6, ok, gains.slice(0, 5)), (papier = null), regarde();
  }
  /** Somebody left behind, brought back after all: they have changed a little. */
  function ramene(k: Id) { a.gens.push({ id: k, faim: 3, soif: 2, mal: random() < 0.4 ? 1 : 0, blues: 2, fin: null, dehors: 0 } as Abri["gens"][number]), a.gens.sort((x, y) => ORDRE.indexOf(x.id) - ORDRE.indexOf(y.id)), eux.set(k, new Bipede(k)), gens(k).rentre(); }
  // ------------------------------------------------------------------ 5. The end
  gele = "fin"; const issue = a.issue!, perdu = issue === "morts" || issue === "crevettes"; murs(FINS[issue][0]), (papier = null), (votes = null), (noirBut = 1), (sombreBut = 1), await j.attendre(1), (sombreBut = 0), h.fond(issue === "morts" ? null : issue === "crevettes" ? "velours" : issue === "glaces" ? "minute" : "fete"), montreFin(issue), son(perdu ? "gong" : "fanfare", 0.7);
  if (issue === "crevettes") void j.attendre(2.2).then(() => son("ab_crevettes", 0.7)); if (issue === "morts") void j.attendre(2.3).then(() => son("ab_etranger", 0.8)); issue === "armee" && son("helice", 0.6), issue === "glaces" && son("glacier", 0.6); await j.attendre(1.6), await dire(`min_fin_${issue}` as Occasion, perdu ? "doute" : "fier", perdu ? undefined : "salue"), (titre = { mot: `${a.jour} jour${a.jour > 1 ? "s" : ""}`, de: j.temps }), await ecris(FINS[issue][1], 4.5, !perdu), (papier = null), await j.attendre(1.2);
  const [mar, vous] = PAYE[j.mode]; return finis({ issue, jour: a.jour, marcel: perdu ? 0 : mar + (issue === "soleil" ? 0 : 1), eux: perdu ? [vous, vous] : [a.gens[0].fin ? vous : 0, a.gens[1].fin ? vous : 0] });
  /** The last picture, in the same ink: down there with whoever stays, or up there with the door gone. */
  function montreFin(q: Issue) { const bas = q === "morts" || q === "crevettes" || q === "poulain"; (v.fin = { q, u: 0 }), Object.assign(v, { visite: q === "armee" || q === "glaces" ? { q: q === "armee" ? "helico" : "camion", de: j.temps, u: 0, marche: true } : null, intrus: "", mot: "", parle: null, dort: false, gyro: false, bouche: {} }), (but = v.ouvert = bas ? 0 : 1), (noirBut = v.noir = q === "morts" ? 0.62 : q === "crevettes" ? 0.3 : 0), vers(bas ? "cave" : "haut"); if (q === "poulain") vise(vers3(3.2, 2.2, 7.8, 1.1, 1.75, 1.35, 1), true), vise(vers3(4.3, 1.85, 8, 1.15, 1.72, 1.3, 0.92)); else if (bas) vise({ ...large, champ: 1 }, true), vise(q === "morts" ? vers3(4.7, 3.3, 4.7, 0.95, 0.5, 1.2, 0.86) : vers3(3.85, 3, 3.83, 0.95, 0.5, 1.2, 0.8)); else { vise({ x: TX + 0.1, y: SEUIL + 0.5, z: TZ - 1, a: 0, tangue: 0.1, champ: 0.9 }, true), vise({ x: TX + 0.1, y: SEUIL + 1.45, z: TZ - 1.05, a: 0, tangue: -0.04, champ: 0.98 }); if (v.visite) { const de = j.temps; void j.jusqua(() => { v.visite && (v.visite.u = min(1, (j.temps - de) / 3)); return j.temps - de > 3; }, 4).then(() => v.visite && (v.visite.marche = false)); } } }
  function finis(b: BilanM): BilanM { c?.silence(), pl.ferme(), (antre = null), (j.scene.piece = null), (j.seuls = false), (j.ligne = 720), (j.temoin = null), j.tableau(null);
return b; }
}
const round2 = (x: number) => Math.round(x * 100) / 100;
