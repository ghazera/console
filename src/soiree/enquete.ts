// The case, on the wall: the storm, the house that opens, who walks where, the lights that go out, the accusation acted out, and what really happened.
import { affaire, contre, reste, TOURS, type Affaire, type Hyp, type Indice } from "./affaire";
import { keep, kept } from "./fil";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement } from "./joute";
import { coin, dehors, facade, flacon, LH, limier, LW, LX, maisonOuverte, Marcheur, methode, milieu, pluie, salle, SOLS, TOUR } from "./manoir";
import { unite } from "./mises";
import { allure, dit, FLOU, GENS_M, maj, matiere, nomP, nomS, nomT, refus, trouve, VICTIMES } from "./mots-enquete";
import { nomDe } from "./outils";
import { back, box, clamp, disc, exp, floor, lerp, max, min, pick, random, shuffle, sin, smooth, TEXTE, write, type G } from "./pinceau";
import type { Musique } from "./sono";
import { bete, bo, li, objet, ro, stature } from "./suspects";
import type { Occasion } from "./textes";
import type { Note, Vue } from "./vues";

export interface Appel { duel: boolean; no: number; bu: (i: Qui, n: number) => void; fond: (m: Musique | null) => void }
/** What it costs: Marcel's share, and yours. */
export interface Verdict { marcel: number; eux: [number, number]; juste: boolean }
const K = 0.46, LARGE = 1.1, PAYE = { verre: 4, nuage: 2, eau: 5 } as const, PLACE = [-122, -8, 104, -66, 48, 150];
const cle = (x: Indice): string => (x.k === "trait" ? `${x.t}.${x.v}` : x.k === "sol" || x.k === "etage" || x.k === "matiere" || x.k === "vacarme" ? `${x.k}.${x.v}` : x.k === "intact" ? `intact.${x.o}` : x.k);

export async function enquete(j: Jeu, h: Appel): Promise<Verdict> {
  const moins = <T extends string>(nom: string, l: readonly T[], n: number): T[] => {
    const vu = JSON.parse(kept("soiree.manoir") ?? "{}") as Record<string, Record<string, number>>;
    return l.map((x) => [x, (vu[nom]?.[x] ?? 0) + random() * 1.6] as const).sort((a, b) => a[1] - b[1]).slice(0, n).map(([x]) => x);
  };
  const a: Affaire = affaire(j.mode, h.no, moins), pas = battement(j);
  a.victime = j.tire(`enquete.${j.mode}`, VICTIMES[j.mode]);
  { const vu = JSON.parse(kept("soiree.manoir") ?? "{}") as Record<string, Record<string, number>>; for (const [nom, l] of [["gens", a.gens.map((q) => q.id)], ["pieces", a.pieces], ["trucs", a.trucs]] as const) for (const x of l) (vu[nom] ??= {})[x] = (vu[nom][x] ?? 0) + 1; keep("soiree.manoir", JSON.stringify(vu)); }
  const nuit = dehors(), ouverte = maisonOuverte(a.pieces), devant = facade(), S = a.gens.map((_, s) => new Marcheur(a.a22[s], PLACE[s])), L = DEUX.map((i) => new Marcheur(4, i ? 60 : -60));
  const lum = [1, 1, 1, 1, 1, 1], but = [1, 1, 1, 1, 1, 1], parle: number[] = [0, 0, 0, 0, 0, 0], fait: ("" | "fouille" | "note" | "boit")[] = ["", ""];
  let ouvre = 0, ouvert = 0, eclair = 0, prochain = 5, heure = "", titre = 0, montreL = 0, vide: { x: number; a: number } | null = null, anneau: number[] = [], bandeau = "", bandeauDe = 0, tient = -1, voit = -1, gens = true;
  let plan: ((g: G, u: number, t: number) => void) | null = null, planDe = 0;
  // --- The picture ---
  const dedans = (g: G, t: number, dt: number) => {
    g.drawImage(ouverte, 0, 0, 1600, 900);
    for (let p = 0; p < 6; p++) lum[p] = lerp(lum[p], but[p], 1 - exp(-dt * 7));
    const qui = [...(gens ? S.map((m, s) => [m, s] as const) : voit >= 0 ? [[S[voit], voit] as const] : [])].sort((x, y) => stature(a.gens[y[1]].id) - stature(a.gens[x[1]].id));
    for (const [m, s] of qui) {
      const q = a.gens[s];
      if (anneau.includes(s)) (g.strokeStyle = "#7dffb0"), (g.lineWidth = 6), disc(g, m.x, m.y - 4, 46 + 3 * sin(t * 6), 13), g.stroke();
      bete(g, q.id, q.porte, m.x, m.y, K, t + s * 1.7, { vers: m.vers, marche: m.allure, parle: parle[s] > t ? 1 : 0, flou: s === a.flou ? (a.mode === "nuage" ? "nuage" : "verre") : null, joie: 0.1, bras: tient === s ? 1 : 0 }, tient === s ? (g) => objet(g, a.trucs[a.vrai[0] === s && !faux ? a.vrai[2] : objetDe], 0, 0, 46, t) : undefined);
    }
    if (montreL) DEUX.forEach((i) => limier(g, j.nom(i), L[i].x, L[i].y, K * LARGE * montreL, t, { vers: L[i].vers, marche: L[i].allure, fait: fait[i] }));
    for (let p = 0; p < 6; p++) if (lum[p] < 0.99) { const [x, y] = coin(p); (g.fillStyle = `rgba(9,5,26,${0.9 * (1 - lum[p])})`), g.fillRect(x, y, LW, LH); }
    // In the dark there are only eyes left.
    if (lum[0] + lum[4] < 0.7) for (const [m, s] of qui) if ((t * 0.4 + s * 0.31) % 1 < 0.93) { const y = m.y - (stature(a.gens[s].id) - 40) * K; for (const k of [-1, 1]) ro(g, "#fdf3d3", m.x + k * 9, y, 6), ro(g, "#0d0716", m.x + k * 9 + 2, y + 1, 3); }
    for (const [m, s] of qui) if (parle[s] > t) bulle(g, m.x + 44 * m.vers, m.y - stature(a.gens[s].id) * K - 6, t, s === a.flou);
    if (vide) flacon(g, a.mode, a.victime, vide.x, 806, 96, 0, t, vide.a);
  };
  const decor = (g: G, t: number) => {
    const dt = pas();
    S.forEach((m) => m.step(dt)), L.forEach((m) => m.step(dt)), (ouvert = lerp(ouvert, ouvre, 1 - exp(-dt * 2.6))), (eclair = max(0, eclair - dt * 2.4));
    if ((prochain -= dt) < 0) (prochain = 11 + random() * 13), (eclair = 1), j.sono.jouer("tonnerre", { vol: 0.28, rate: 0.85 + random() * 0.3, apres: 0.5 });
    g.drawImage(nuit, 0, 0, 1600, 900), eclair > 0.02 && ((g.fillStyle = `rgba(214,224,255,${0.5 * eclair * (sin(eclair * 40) > -0.3 ? 1 : 0.3)})`), g.fillRect(0, 0, 1600, 716));
    pluie(g, t, j.leger() ? 22 : 46);
    if (ouvert > 0.004) dedans(g, t, dt);
    else S.forEach((m) => void m.x);
    if (ouvert < 0.996) {
      const W = devant.width / 2, w = W * (1 - ouvert);
      if (ouvert < 0.004) g.drawImage(ouverte, 0, 0, 1600, 166, 0, 0, 1600, 166);
      g.drawImage(devant, 0, 0, W, 546, LX - 22, 166, w, 546), g.drawImage(devant, W, 0, W, 546, LX - 22 + devant.width - w, 166, w, 546);
      g.globalAlpha = 1 - ouvert, bo(g, "#e8d9bd", TOUR - 12, 112, 180, 600, 4), bo(g, "#4d3e6e", TOUR, 122, 156, 590), bo(g, "#ffd98a", TOUR + 50, 170, 56, 92, 28), bo(g, "#ffd98a", TOUR + 50, 420, 56, 92, 28), (g.globalAlpha = 1);
    }
    if (heure) bo(g, "#5a2f14", 706, 732, 188, 74, 12), bo(g, "#1d1026", 714, 740, 172, 58, 8), write(g, heure, 800, 771, { size: 44, color: "#ffcf3f" });
  };
  const bulle = (g: G, x: number, y: number, t: number, flou: boolean) => {
    bo(g, "#fff8e6", x - 40, y - 40, 80, 38, 16), (g.fillStyle = "#fff8e6"), g.beginPath(), g.moveTo(x - 14, y - 4), g.lineTo(x - 22, y + 13), g.lineTo(x + 4, y - 4), g.fill();
    for (let i = 0; i < 3; i++) flou ? ((g.strokeStyle = "#8a3460"), (g.lineWidth = 4), disc(g, x - 20 + i * 20, y - 21 + 3 * sin(t * 6 + i), 5 + 2 * sin(t * 5 + i)), g.stroke()) : li(g, "#5a4a70", 5, x - 26, y - 29 + i * 9, x - 26 + 20 + 26 * (0.5 + 0.5 * sin(t * 7 + i * 2)), y - 29 + i * 9);
  };
  let faux = false, objetDe = 0;
  const tableau = () => j.tableau((g) => {
    const t = j.temps;
    if (titre > 0) { const u = smooth((t - titre) / 0.7) * smooth((titre + 7.4 - t) / 0.5); if (u > 0) (g.globalAlpha = u), bo(g, "rgba(16,9,30,.82)", 400, 724, 800, 116, 18), write(g, `Affaire n° ${a.no}`, 800, 755, { size: 32, family: TEXTE, weight: 650, color: "#ffcf3f" }), write(g, VICTIMES[a.mode][a.victime], 800, 800, { size: 52, w: 760, rows: 1 }), (g.globalAlpha = 1); }
    if (plan) plan(g, t - planDe, t);
    if (bandeau) { const u = back((t - bandeauDe) * 3); g.save(), g.translate(800, 774), g.scale(1, clamp(u, 0, 1.1)), bo(g, "rgba(16,9,30,.86)", -430, -38, 860, 76, 16), write(g, bandeau, 0, 3, { size: 40, w: 820, rows: 1, color: "#fff1d6" }), g.restore(); }
  });
  const pose = (f: typeof plan) => ((plan = f), (planDe = j.temps)), dis = (s: string) => ((bandeau = s), (bandeauDe = j.temps));
  j.scene.piece = decor, tableau(), (j.seuls = true), j.marcel.habille("enquete"), j.scene.pose(210, 884, 0.4), (j.montreTetes = true), h.fond("enquete");
  // --- What the telephones know ---
  const notes: [Note[], Note[]] = [[], []], faits = new Map<string, number>(), paye = [0, 0], accuse: [Hyp, Hyp] = [[-1, -1, -1], [-1, -1, -1]], tout: Indice[] = [], signe = [false, false];
  const pub = { no: a.no, mode: a.mode, victime: a.victime, gens: a.gens, pieces: a.pieces, trucs: a.trucs, flou: a.flou };
  let ph: [string, string] = ["regarde", "regarde"], tour = 0, saute = [false, false], cible = ["", ""], texte = ["", ""], dessin = ["", ""], plus = [0, 0], reste_ = 0, mot = "";
  const vue = (i: Qui): Vue => ({ t: "enquete", ph: ph[i] as "regarde", a: pub, mot, ici: tour ? a.tours[tour - 1] : [], tour, tours: TOURS, cible: cible[i], autre: cible[i ? 0 : 1], faits: [...faits.keys()], notes: notes[i], texte: texte[i], dessin: dessin[i], plus: plus[i] && paye[i] < PAYE[a.mode] ? `une ${unite(a.mode, 1)}` : "", acc: accuse[h.duel ? i : 0], duel: h.duel, signe: signe[i], reste: reste_ });
  const envoie = (i?: Qui) => (i === undefined ? DEUX : [i]).forEach((k) => j.change(k, vue(k))), neuf = (p: string, i?: Qui) => (i === undefined ? DEUX : [i]).forEach((k) => ((ph[k] = p), j.montre(k, vue(k))));
  j.temoin = () => ({ jeu: "enquete", ph, tour, a, notes, faits: [...faits.keys()], accuse, duel: h.duel });
  // --- To be skipped, if both say so ---
  const passe = () => { saute = [false, false]; j.ecoute = (i, r) => { if (r.r === "enquete" && r.a === "passe") saute[i] = true, saute[0] && saute[1] ? j.sono.tais() : j.signe(i, "oui"); }; }, assez = () => saute[0] && saute[1], attend = (s: number) => j.jusqua(assez, s), dire = async (o: string, hum?: Parameters<Jeu["dire"]>[1], ges?: Parameters<Jeu["dire"]>[2]) => { if (!assez()) await j.dire(o.includes(".") ? o : j.une(o as Occasion), hum, ges); };
  const eteint = (x: boolean) => but.fill(x ? 0 : 1), bruit = () => j.sono.jouer(a.mode === "nuage" ? "bouffee" : "gorgee", { rate: 0.8 + random() * 0.4 });
  // --- 1. The storm, and what happened at eleven ---
  passe(), (mot = "Regardez le mur."), neuf("regarde");
  await attend(0.9), (eclair = 1), (prochain = 9), j.sono.jouer("tonnerre", { vol: 0.7 }), (titre = j.temps);
  await dire("enq_debut", "doute", "montre");
  if (titre + 3.4 > j.temps) await attend(titre + 3.4 - j.temps);
  ouvre = 1, j.sono.jouer("grince", { vol: 0.6 }), (titre = 0), (heure = "21 h 00"), await attend(1.3);
  for (const [t, txt] of [[1.5, "22 h 00"], [1.9, "22 h 58"]] as const) { if (assez()) break; S.forEach((m, s) => m.va(floor(random() * 6), PLACE[s], t)), await attend(t), (heure = txt), j.sono.jouer("tic"); }
  await attend(0.6), (heure = "23 h 00"), (eclair = 1), j.sono.jouer("tonnerre", { vol: 0.9 }), j.sono.jouer("fusible"), eteint(true), DEUX.forEach((i) => j.signe(i, "toc"));
  await attend(1);
  for (let k = 0; k < 4 && !assez(); k++) bruit(), await attend(0.42);
  tour = 1, S.forEach((m, s) => m.pose(a.tours[0][s], PLACE[s])), await attend(0.5), j.sono.jouer("casse", { vol: 0.5 }), await attend(0.4), j.sono.jouer("courant"), eteint(false), (heure = "23 h 12"), (vide = { x: 1240, a: 1.4 });
  for (let u = 0; u < 1; u += 0.1) { if (assez()) break; vide.x = lerp(1240, 1010, smooth(u + 0.1)), (vide.a = 1.4 - 5 * smooth(u + 0.1)), u < 0.05 && j.sono.jouer("roule", { vol: 0.5 }), await attend(0.09); }
  vide = { x: 1010, a: 0 };
  await dire(`enq_${a.mode}.${a.victime}`, "choc", "secoue");
  // --- 2. In a row, facing forward ---
  heure = "", (vide = null), (titre = 0);
  let vus = 0;
  pose((g, u, t) => {
    bo(g, "#d9cfae", 60, 60, 1480, 660, 18);
    for (let i = 0; i < 7; i++) li(g, "rgba(90,74,60,.35)", 3, 70, 150 + i * 72, 1530, 150 + i * 72), write(g, `${190 - i * 25}`, 104, 134 + i * 72, { size: 24, family: TEXTE, weight: 700, color: "rgba(90,74,60,.7)" });
    bo(g, "#6d5a45", 60, 640, 1480, 80, 6);
    a.gens.forEach((q, s) => {
      if (s >= vus) return;
      const x = 238 + s * 232, k = back((u - 0.35 - s * 0.62) * 3);
      bete(g, q.id, q.porte, x, 662, 1.18 * clamp(k, 0, 1.1), t + s, { joie: [-0.4, 0.3, 0, 0.6, -0.2, 0.2][s], regarde: s < 3 ? 0.6 : -0.6, flou: s === a.flou ? (a.mode === "nuage" ? "nuage" : "verre") : null });
      write(g, maj(GENS_M[q.id][0]), x, 748, { size: 36, w: 220, rows: 1, shade: "rgba(0,0,0,.6)" }), write(g, GENS_M[q.id][1], x, 786, { size: 21, w: 210, rows: 2, family: TEXTE, weight: 600, shade: "rgba(0,0,0,.7)" });
      if (s === a.flou && u > 5.2) g.save(), g.translate(x, 250), g.rotate(-0.14), g.scale(back((u - 5.2) * 3), back((u - 5.2) * 3)), bo(g, "#c1121f", -92, -34, 184, 68, 8), bo(g, "#fff1d6", -86, -28, 172, 56, 5), write(g, FLOU[a.mode][0], 0, 3, { size: 42, color: "#c1121f" }), g.restore();
    });
  });
  mot = "Retenez les têtes.", DEUX.forEach((i) => j.change(i, vue(i)));
  const rang = dire("enq_rang", "fier", "montre");
  for (let s = 0; s < 6; s++) { (vus = s + 1), !assez() && j.sono.jouer("photo", { vol: 0.35, rate: 1 + s * 0.05 }), await attend(0.62); }
  await rang, await attend(0.8), await dire(a.mode === "nuage" ? "enq_lent" : "enq_ivre", "doute");
  if (h.no === 1 || !kept("soiree.manoir.regle")) await dire("enq_regle", "fier", "montre"), keep("soiree.manoir.regle", "1");
  await attend(0.4), pose(null), (montreL = 1), L.forEach((m, i) => ((m.x = TOUR + 40 + i * 60), (m.y = SOLS[1])));
  // --- 3. One room each, turn after turn ---
  const ajoute = (i: Qui, x: Indice, sorte: number) => { tout.push(x), notes[i].push({ q: sorte, dit: sorte < 0 ? trouve(a, x) : dit(a, x), flou: sorte === a.flou ? 1 : 0, d: cle(x), par: i }); }, liste = (c: string) => (c[0] === "p" ? a.caches[+c[1]] : a.dires[+c[1]]), epuise = (c: string) => (faits.get(c) ?? 0) >= liste(c).length;
  const libre = (i: Qui, c: string) => /^[ps][0-5]$/.test(c) && cible[i ? 0 : 1] !== c && !epuise(c);
  for (tour = 1; tour <= TOURS; tour++) {
    const fini = [false, false], avant: [number, number] = [notes[0].length, notes[1].length];
    S.forEach((m, s) => m.va(a.tours[tour - 1][s], PLACE[s], 1.8)), (cible = ["", ""]), (fait[0] = fait[1] = ""), dis(tour === TOURS ? "Dernier tour" : `Tour ${tour} sur ${TOURS}`);
    void j.dire(j.une(tour === TOURS ? "enq_dernier" : "enq_tour"), "fier", "montre").catch(() => 0);
    (reste_ = 60), neuf("choix"), j.compte(60);
    const mene = async (i: Qui, c: string) => {
      cible[i] = c, (ph[i] = "route"), j.montre(i, vue(i)), envoie(i ? 0 : 1), j.sono.jouer("pas_a", { vol: 0.4 });
      const p = c[0] === "p" ? +c[1] : a.tours[tour - 1][+c[1]];
      L[i].va(p, c[0] === "s" ? PLACE[+c[1]] + (PLACE[+c[1]] > 60 ? -62 : 62) : i ? 40 : -90, 1.7), await j.jusqua(() => L[i].arrive, 4), (L[i].vers = c[0] === "s" ? (L[i].x > S[+c[1]].x ? -1 : 1) : 1);
      if (c[0] === "s") (S[+c[1]].vers = L[i].x > S[+c[1]].x ? 1 : -1), (fait[i] = "note"), j.sono.jouer("bon", { vol: 0.25, rate: 0.7 }), livre(i, c);
      else (fait[i] = "fouille"), j.sono.jouer("papier", { vol: 0.6 }), (ph[i] = "fouille"), j.montre(i, vue(i));
    }, livre = (i: Qui, c: string) => {
      const n = faits.get(c) ?? 0, x = liste(c)[n];
      if (!x) return;
      faits.set(c, n + 1), ajoute(i, x, c[0] === "s" ? +c[1] : -1);
      const y = notes[i][notes[i].length - 1];
      (texte[i] = y.dit), (dessin[i] = y.d), (plus[i] = liste(c).length > n + 1 ? 1 : 0), (ph[i] = "dit"), j.montre(i, vue(i)), envoie(i ? 0 : 1);
      if (c[0] === "s") { const s = +c[1]; parle[s] = j.temps + 1.4 + y.dit.length * 0.028; for (let k = 0; k < 7; k++) j.sono.jouer((["bla_a", "bla_o", "bla_i", "bla_e"] as const)[floor(random() * 4)], { vol: 0.3, rate: [0.72, 1.5, 0.95, 1.3, 1.1, 0.62][s] * (0.92 + random() * 0.16), pan: i ? 0.3 : -0.3, apres: k * 0.17 }); }
      else j.sono.jouer("revele", { vol: 0.5, pan: i ? 0.3 : -0.3 });
    };
    j.ecoute = (i, r) => {
      if (r.r !== "enquete") return;
      if (r.a === "va" && ph[i] === "choix" && typeof r.c === "string" && libre(i, r.c)) void mene(i, r.c).catch(() => 0);
      else if (r.a === "trouve" && ph[i] === "fouille") livre(i, cible[i]);
      else if (r.a === "paye" && ph[i] === "dit" && plus[i] && paye[i] < PAYE[a.mode]) paye[i]++, h.bu(i, 1), (fait[i] = "boit"), j.sono.jouer(a.mode === "nuage" ? "bouffee" : "gorgee"), livre(i, cible[i]), random() < 0.4 && !j.sono.parole && void j.dire(j.une("enq_paye")).catch(() => 0);
      else if (r.a === "note" && ph[i] === "dit") (fini[i] = true), (ph[i] = "pret"), (fait[i] = ""), j.sono.jouer("carte", { vol: 0.5 }), j.montre(i, vue(i)), envoie(i ? 0 : 1);
    };
    await j.jusqua(() => DEUX.every((i) => ph[i] !== "choix"), 60), j.compte(null);
    // Nobody chose: they go somewhere all the same.
    for (const i of DEUX) if (ph[i] === "choix") { const c = shuffle(["p0", "p1", "p2", "p3", "p4", "p5", "s0", "s1", "s2", "s3", "s4", "s5"]).find((x) => libre(i, x)); if (c) await mene(i, c); else fini[i] = true; }
    bandeau = "", (reste_ = 75), j.compte(75, true);
    await j.jusqua(() => fini[0] && fini[1], 75), j.compte(null);
    for (const i of DEUX) if (!fini[i] && ph[i] === "fouille") livre(i, cible[i]);
    j.ecoute = null, (fait[0] = fait[1] = ""), (cible = ["", ""]), (plus = [0, 0]);
    // Together, what one knows the other knows, once the turn is over.
    if (!h.duel) { const n0 = notes[0].slice(avant[0]), n1 = notes[1].slice(avant[1]); notes[0].push(...n1), notes[1].push(...n0); }
    if (tour === 3) {
      passe(), (mot = "Regardez le mur."), neuf("regarde"), await j.attendre(0.5), (eclair = 1), j.sono.jouer("tonnerre", { vol: 0.8 }), await j.attendre(0.5), j.sono.jouer("fusible"), eteint(true), DEUX.forEach((i) => j.signe(i, "toc"));
      await dire("enq_coupure", "choc");
      for (let k = 0; k < 4 && !assez(); k++) bruit(), await attend(0.4);
      await attend(0.5), j.sono.jouer("casse", { vol: 0.5 }), await attend(0.3), j.sono.jouer("courant"), eteint(false), (anneau = [...a.coupure]), dis("Un deuxième flacon. Vide.");
      const x: Indice = { k: "ensemble", l: a.coupure };
      tout.push(x), DEUX.forEach((i) => notes[i].push({ q: -1, dit: trouve(a, x), flou: 0, d: "ensemble", par: -1 }));
      await dire("enq_deux", "doute", "montre"), await attend(1), (anneau = []), (bandeau = ""), (j.ecoute = null);
    }
  }
  tour = TOURS;
  // --- 4. Who, where, with what ---
  const pret = () => accuse.map((l) => l.every((x) => x >= 0));
  S.forEach((m, s) => m.va(4, -150 + s * 60, 2.4)), L.forEach((m, i) => m.va(4, i ? 178 : -184, 2.2));
  pose((g, u, t) => {
    bo(g, "rgba(16,9,30,.9)", 210, 96, 1180, 600, 26), write(g, "J’accuse…", 800, 160, { size: 64, color: "#ffcf3f" });
    (h.duel ? DEUX : [0 as Qui]).forEach((i) => {
      const H = accuse[i], y = h.duel ? 318 + i * 236 : 420, k = h.duel ? 0.55 : 1;
      if (h.duel) write(g, maj(nomDe(j, i)), 330, y, { size: 34, w: 190, rows: 2, color: signe[i] ? "#7dffb0" : "#fff1d6" });
      [0, 1, 2].forEach((q) => {
        const x = (h.duel ? 610 : 460) + q * (h.duel ? 270 : 340), w = 300 * k, H2 = 380 * k, ok = H[q] >= 0, cache = h.duel;
        g.save(), g.translate(x, y), g.rotate((q - 1) * 0.03 + 0.008 * sin(t * 2 + q)), bo(g, ok ? "#f3e7cf" : "rgba(255,255,255,.1)", -w / 2, -H2 / 2, w, H2, 16);
        if (!ok || cache) write(g, ok ? "…" : "?", 0, 6, { size: 150 * k, color: ok ? "#5a4a70" : "rgba(255,255,255,.35)" });
        else if (q === 0) g.save(), g.beginPath(), box(g, -w / 2 + 8, -H2 / 2 + 8, w - 16, H2 - 84, 10), g.clip(), bo(g, "#4a3768", -w / 2, -H2 / 2, w, H2), bete(g, a.gens[H[0]].id, a.gens[H[0]].porte, 0, H2 / 2 - 84, min(0.92, 270 / stature(a.gens[H[0]].id)), t, { joie: -0.4 }), g.restore();
        else if (q === 1) g.drawImage(salle(a.pieces[H[1]]), LW * 0.32, 0, LW * 1.36, LH * 2, -w / 2 + 8, -H2 / 2 + 8, w - 16, H2 - 84);
        else objet(g, a.trucs[H[2]], 0, -34, 104, t);
        if (ok && !cache) write(g, maj([nomS, nomP, nomT][q](a, H[q])), 0, H2 / 2 - 38, { size: 34, w: w - 24, rows: 1, color: "#2b1238" });
        g.restore();
      });
    });
    void u;
  });
  mot = "", (reste_ = 100), neuf("accuse"), j.compte(100), h.fond("suspense");
  void j.dire(j.une(h.duel ? "enq_accuse_duel" : "enq_accuse"), "fier", "montre").catch(() => 0);
  j.ecoute = (i, r) => {
    if (r.r !== "enquete") return;
    const H = accuse[h.duel ? i : 0];
    if (r.a === "choisit" && Array.isArray(r.h) && r.h.length === 2 && r.h[0] >= 0 && r.h[0] < 3 && r.h[1] >= 0 && r.h[1] < 6) {
      if (h.duel && signe[i]) return;
      (H[r.h[0] | 0] = r.h[1] | 0), h.duel ? (signe[i] = false) : (signe[0] = signe[1] = false), j.sono.jouer("pose", { vol: 0.5, rate: 0.9 + 0.1 * r.h[0] }), envoie();
    } else if (r.a === "accuse" && H.every((x) => x >= 0)) (signe[i] = !signe[i]), (j.fait = [signe[0], signe[1]]), j.sono.jouer("tape", { vol: 0.6 }), envoie();
  };
  await j.jusqua(() => signe[0] && signe[1], 100), j.compte(null), (j.ecoute = null), (j.fait = [false, false]);
  // Time is up: the blanks are filled by chance.
  const H: [Hyp, Hyp] = [accuse[0], h.duel ? accuse[1] : accuse[0]].map((l) => l.map((x) => (x >= 0 ? x : floor(random() * 6))) as Hyp) as [Hyp, Hyp];
  void pret;
  // --- 5. Acted out ---
  const erre = H.map((l) => l.filter((x, q) => x !== a.vrai[q]).length) as [number, number], tousIndices: Indice[] = [...tout, ...a.dires.flat(), ...a.caches.flat()];
  passe(), (mot = "Reconstitution."), neuf("regarde");
  async function reco(hyp: Hyp, juste: boolean, nom: string) {
    const [c, r, o] = hyp, raison = juste ? "" : refus(a, contre(a, tousIndices, hyp), hyp);
    pose(null), (heure = "23 h 00"), (faux = true), (objetDe = o), (gens = juste), (montreL = 0), (voit = c), (tient = c), but.fill(0.22), (but[r] = 1), dis(nom || `${maj(nomS(a, c))}, ${nomP(a, r)}, ${nomT(a, o)}`);
    S.forEach((m, s) => m.pose(a.a23[s], PLACE[s])), (S[c].x = TOUR + 60), (S[c].y = SOLS[r < 3 ? 0 : 1]);
    await attend(0.5), S[c].va(r, 0, 2.3), j.sono.jouer("pas_a"), await j.jusqua(() => S[c].arrive || assez(), 4), await attend(0.35);
    const de = j.temps;
    let stop = Infinity;
    pose((g, _, t) => {
      const u = min((t - de) / 5.2, juste ? 1 : stop < Infinity ? 0.46 : 0.46);
      methode(g, a, hyp, u, t, stop < t);
      if (stop < t) { const k = back((t - stop) * 4); g.save(), g.translate(800, 380), g.rotate(-0.1), g.scale(k, k), bo(g, "#c1121f", -330, -100, 660, 200, 18), bo(g, "#fff1d6", -316, -86, 632, 172, 12), write(g, "Impossible", 0, raison ? -26 : 4, { size: 104, color: "#c1121f" }), raison && write(g, raison, 0, 50, { size: 32, w: 600, rows: 1, family: TEXTE, weight: 700, color: "#2b1238" }), g.restore(); }
    });
    j.sono.jouer("piece", { vol: 0.4 });
    for (let k = 0; k < (juste ? 11 : 5) && !assez(); k++) await attend(k ? 0.42 : 0.9), bruit();
    if (!juste) (stop = j.temps), j.sono.jouer("alarme", { vol: 0.35 }), j.sono.jouer("craque"), (j.scene.secousse = 0.5), DEUX.forEach((i) => j.signe(i, "toc")), await attend(1.5);
    else await attend(0.7), j.sono.jouer("hoquet");
    bandeau = "";
  }
  h.fond(null), await dire("enq_reco", "fier", "montre");
  const gagne = h.duel ? (erre[0] === erre[1] ? -1 : erre[0] < erre[1] ? 0 : 1) : -1, bon = min(erre[0], erre[1]) === 0;
  const suite: [Hyp, string][] = h.duel && H[0].join() !== H[1].join() ? DEUX.map((i) => [H[i], `D’après ${nomDe(j, i)}`]) : [[H[0], ""]];
  for (const [x, nom] of suite) if (x.some((v, q) => v !== a.vrai[q])) await reco(x, false, nom), await dire("enq_faux", "doute", "secoue");
  if (!bon || h.duel) { if (!(h.duel && bon && suite.length === 1)) await dire("enq_vrai", "fier"); }
  await reco(a.vrai, true, "");
  // Bars come down; and there is always a reason.
  heure = "";
  const [c, r, o] = a.vrai, fem = /^(autruche|caille|girafe|taupe)$/.test(a.gens[c].id);
  pose((g, u, t) => {
    bo(g, "#e8d9bd", 300, 150, 1000, 560, 34), g.save(), g.beginPath(), box(g, 314, 164, 972, 532, 24), g.clip(), bo(g, "#4b4468", 300, 150, 1000, 560);
    for (let q = 0; q < 6; q++) for (let k = 0; k < 9; k++) (q + k) % 3 === 0 && bo(g, "rgba(255,255,255,.05)", 320 + k * 112 + (q % 2) * 50, 170 + q * 92, 104, 84, 6);
    bete(g, a.gens[c].id, a.gens[c].porte, 800, 690, 1.36, t, { joie: 0.5, parle: j.invite > 0.12 ? 1 : 0, plein: 1, flou: a.mode === "nuage" ? "nuage" : "verre", menottes: true });
    const y = back((u - 0.25) * 2.2) * 540; for (let k = 0; k < 11; k++) bo(g, "#2b2b36", 340 + k * 92, 150 - 540 + y, 20, 560, 8), bo(g, "rgba(255,255,255,.2)", 344 + k * 92, 150 - 540 + y, 5, 560, 3);
    g.restore(), write(g, `${maj(nomS(a, c))}, ${nomP(a, r)}, ${nomT(a, o)}`, 800, 752, { size: 42, w: 1060, rows: 1, color: "#ffcf3f", shade: "rgba(0,0,0,.6)" });
  });
  await attend(0.35), j.sono.jouer("verrou"), await attend(0.75);
  await dire(`${fem ? "enq_motif_f" : "enq_motif"}.${j.tire("enquete.motif", MOTS)}`);
  await attend(0.5);
  if (h.duel) await dire(gagne < 0 ? "enq_egal_duel" : "enq_gagne_duel", "fier", "montre");
  else await dire(!erre[0] ? "enq_juste" : H[0][0] === c ? "enq_presque" : "enq_rate", erre[0] ? "doute" : "joie", erre[0] ? "secoue" : "applaudit");
  if (bon) j.scene.fete(800, 300, 90), j.sono.jouer("gagne");
  // --- What it costs ---
  const d = a.mode === "nuage" ? 1 : 1, plafond = a.mode === "nuage" ? 2 : 4, note = (n: number) => min(plafond, n * d + (n === 3 ? 1 : 0));
  j.scene.piece = null, (j.ecoute = j.temoin = null), j.tableau(null), j.marcel.habille(null), j.scene.pose(300);
  return { juste: bon, marcel: h.duel ? 0 : erre[0] ? 0 : a.mode === "nuage" ? 2 : 4, eux: h.duel ? (gagne < 0 ? (erre[0] ? [note(erre[0]), note(erre[1])] : [0, 0]) : gagne ? [note(max(1, erre[0])), 0] : [0, note(max(1, erre[1]))]) : [note(erre[0]), note(erre[0])] };
}
const MOTS = Array.from({ length: 24 }, (_, i) => i);
void reste, void allure, void matiere, void pick, void milieu, void clamp;
