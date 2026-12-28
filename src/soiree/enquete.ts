// The case, on the wall: a storm, dinner is served, the house cut open, two close-ups while you rummage, somebody who walks about with a blade, the lights that go out, and the crime acted out.
import { affaire, contre, TOURS, type Affaire, type Hyp, type Indice } from "./affaire";
import { autopsie, BOUTS, Calque, coin, facade, LH, lentille, limier, LW, maison, Marcheur, meurtre, ombre, pluie, porte } from "./demeure";
import { servi } from "./demeure";
import { keep, kept } from "./fil";
import { Fouille, imagesDe } from "./fouilles";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement } from "./joute";
import { arme } from "./macabre";
import { charge, image, oublie } from "./maison-dessin";
import { unite } from "./mises";
import { allure, dit, flou as nomFlou, GENS_M, maj, MORTS, nomP, nomS, nomT, refus, trouve } from "./mots-enquete";
import { nomDe } from "./outils";
import { cou_, ENCRE, eclab, fil, GENS, gicle, mare, pantin, plein, SANG, tranche, type Pose } from "./pantins";
import { back, box, clamp, disc, exp, floor, lerp, max, min, random, shuffle, sin, smooth, TEXTE, write, type G } from "./pinceau";
import type { Musique, Son } from "./sono";
import type { Occasion } from "./textes";
import type { Note, Vue } from "./vues";

export interface Appel { duel: boolean; no: number; bu: (i: Qui, n: number) => void; fond: (m: Musique | null) => void }
/** What it costs: Marcel's share, and yours. */
export interface Verdict { marcel: number; eux: [number, number]; juste: boolean }
const K = 0.6, PAYE = { verre: 4, nuage: 2, eau: 5 } as const, PLACE = [0.24, 0.5, 0.74, 0.36, 0.62, 0.86];
const cle = (x: Indice): string => (x.k === "trait" ? `${x.t}.${x.v}` : x.k === "sol" || x.k === "etage" || x.k === "plaie" || x.k === "vacarme" ? `${x.k}.${x.v}` : x.k === "intact" ? `intact.${x.o}` : x.k), bout = (d: string) => BOUTS[d.startsWith("acc.") ? d.slice(4) : d.split(".")[0]] ?? "";
/** What each gesture sounds like. */
export const BRUITS_F: Record<string, [Son, number, number?]> = { gratte: ["gratte", 0.6], terre: ["creuse", 0.6], vide: ["baignoire", 0.6], tambour: ["tambour", 0.6], livre: ["livre", 0.6], tissu: ["decoupe", 0.55], cloche: ["cloche", 0.6], levier: ["levier", 0.6], dalle: ["dalle", 0.65], chair: ["chair", 0.6], arrache: ["arrache", 0.8], os: ["os", 0.6], verse: ["verse", 0.6], essuie: ["essuie", 0.55], bande: ["bande", 0.5], spray: ["spray", 0.5], ouvre: ["revele", 0.4] };

export async function enquete(j: Jeu, h: Appel): Promise<Verdict> {
  const lis = () => JSON.parse(kept("soiree.manoir2") ?? "{}") as Record<string, Record<string, number>>;
  const moins = <T extends string>(nom: string, l: readonly T[], n: number): T[] => { const vu = lis(); return l.map((x) => [x, (vu[nom]?.[x] ?? 0) + random() * 1.6] as const).sort((a, b) => a[1] - b[1]).slice(0, n).map(([x]) => x); };
  const a: Affaire = affaire(j.mode, h.no, moins), pas = battement(j), ivre = a.mode === "nuage" ? "nuage" as const : "verre" as const, V = GENS[a.victime];
  { const vu = lis(); for (const [nom, l] of [["gens", a.gens], ["pieces", a.pieces], ["trucs", a.trucs]] as const) for (const x of l) (vu[nom] ??= {})[x] = (vu[nom][x] ?? 0) + 1; keep("soiree.manoir2", JSON.stringify(vu)); }
  // Everything is unpacked while the storm gathers.
  const vues = imagesDe(a), pret_ = charge([...vues, ...a.trucs.map((o) => `crime-p-${o}`), "crime-dehors", "crime-piece-manger", "crime-f-cloche"]);
  let nuit: HTMLCanvasElement | null = null, ouverte: HTMLCanvasElement | null = null;
  const S = a.gens.map((_, s) => new Marcheur(a.pieces, a.a23[s], PLACE[s])), L = DEUX.map((i) => new Marcheur(a.pieces, 4, i ? 0.62 : 0.38)), CS = a.gens.map(() => new Calque(300, 400)), CL = DEUX.map(() => new Calque(240, 300)), rodeur = new Marcheur(a.pieces, a.vrai[0] % 6, 0.5);
  const lum = [1, 1, 1, 1, 1, 1], but = [1, 1, 1, 1, 1, 1], parle: number[] = [0, 0, 0, 0, 0, 0], F: (Fouille | null)[] = [null, null], doigt = [false, false], peur = [0, 0], peurDe = [0, 0], mal = [0, 0], fait = ["", ""], bulle = ["", ""];
  let plan: "dehors" | "table" | "rang" | "maison" | "duo" | "accuse" | "crime" | "fin" = "dehors", planDe = 0, eclair = 0, prochain = 5, titre = 0, bandeau = "", bandeauDe = 0, vus = 0, mort = -1, manchot = -1, anneau: number[] = [], rode = false, couvercle = 0, fenetre = 0, crime: { hyp: Hyp; de: number; juste: boolean; stop: number; raison: string } | null = null, fin = 0;
  const bouts = new Set<string>(), taches: { s: number; de: number; k: number }[] = [], tache = (k = 1) => void (taches.push({ s: floor(random() * 90), de: j.temps, k }), taches.length > 5 && taches.shift());
  const vers = (p: typeof plan) => ((plan = p), (planDe = j.temps), (j.ligne = p === "duo" ? 500 : p === "maison" ? 430 : 720)), dis = (s: string) => ((bandeau = s), (bandeauDe = j.temps));
  // --- People, small ---
  const pose = (s: number, t: number, o: Pose = {}): Pose => ({ ivre: s === a.flou ? ivre : null, parle: parle[s] > t ? 1 : 0, sans: s === manchot ? ["bras"] : undefined, humeur: s === manchot ? -0.45 : 0, ...o });
  const gens = (g: G, t: number, k: number) => {
    const tous = [...S.map((m, s) => ({ m, s })), ...L.map((m, i) => ({ m, s: 10 + i }))].sort((x, y) => x.m.y - y.m.y);
    for (const { m, s } of tous) {
      if (s >= 10) { if (plan === "maison" || plan === "duo") CL[s - 10].pose(g, m.x, m.y, k * m.k * 1.06, t, (q) => limier(q, j.nom((s - 10) as Qui), 0, 0, 1, t, { marche: m.allure, fait: fait[s - 10], sang: mal[s - 10] ? 1 : 0 }), m.a, m.vers); continue; }
      if (anneau.includes(s)) (g.strokeStyle = "#7dffb0"), (g.lineWidth = 6), disc(g, m.x, m.y - 2, 50 + 3 * sin(t * 6), 13), g.stroke();
      if (s === mort) { mare(g, m.x, m.y - 8, 74 * k * 1.5, s + 2, 0.22), g.save(), g.translate(m.x + 70 * k, m.y - 16), g.rotate(-Math.PI / 2 + 0.06), pantin(g, GENS[a.gens[s]], 0, 0, k, 0.4, { mort: true, sang: 1, sans: ["jambe"] }), g.restore(); continue; }
      CS[s].pose(g, m.x, m.y, k * m.k, t + s * 0.013, (q) => pantin(q, GENS[a.gens[s]], 0, 0, 1, t + s * 1.7, pose(s, t, { marche: m.allure })), m.a, m.vers);
    }
    if (rode) ombre(g, rodeur.x, rodeur.y, k * rodeur.k * 0.94, t, { vers: rodeur.vers, marche: rodeur.allure });
  };
  // --- The house, whole ---
  const dedans = (g: G, t: number, dt: number) => {
    ouverte && g.drawImage(ouverte, 0, 0);
    for (let p = 0; p < 6; p++) lum[p] = lerp(lum[p], but[p], 1 - exp(-dt * 7));
    gens(g, t, K);
    for (let p = 0; p < 6; p++) {
      const [x, y] = coin(p); if (lum[p] < 0.99) (g.fillStyle = `rgba(9,4,26,${0.93 * (1 - lum[p])})`), g.fillRect(x, y, LW, LH);
      box(g, x + 10, y + 8, 30 + nomP(a, p).length * 12.6, 38, 10), (g.fillStyle = "rgba(26,13,36,.78)"), g.fill(), write(g, maj(nomP(a, p)), x + 25, y + 29, { size: 25, align: "left", color: "#fff1d6" });
    }
    // In the dark there are only eyes left. And teeth.
    if (lum[0] + lum[4] < 0.7) { S.forEach((m, s) => { if (s !== mort && (t * 0.4 + s * 0.31) % 1 < 0.93) for (const k of [-1, 1]) disc(g, m.x + k * 10, m.y - GENS[a.gens[s]].h * 0 - (GENS[a.gens[s]].grand ? 146 : 112), 8), plein(g, "#fffdf6", 0), disc(g, m.x + k * 10 + 2, m.y - (GENS[a.gens[s]].grand ? 145 : 111), 2.6), plein(g, ENCRE, 0); }); if (rode) ombre(g, rodeur.x, rodeur.y, K, t, { vers: rodeur.vers, marche: rodeur.allure, leve: smooth((t - rodeDe) * 2) }); }
    // Under the house, what has been put back together.
    g.save(), g.translate(330, 806), g.scale(0.5, 0.5), autopsie(g, V, bouts, t), g.restore();
    if (bandeau) { const u = back((t - bandeauDe) * 3); g.save(), g.translate(1300, 806), g.rotate(-0.03), g.scale(clamp(u, 0, 1.1), clamp(u, 0, 1.1)), box(g, -160, -44, 320, 88, 14), plein(g, "#ffcf3f", 6), write(g, bandeau, 0, 4, { size: 42, w: 296, rows: 1, color: ENCRE }), g.restore(); }
  };
  let rodeDe = 0;
  // --- Two close-ups, side by side ---
  const cadre = (g: G, i: Qui, t: number, w: number, H: number) => {
    const c = cible[i], p = c ? (c[0] === "p" ? +c[1] : mortOuTour(+c[1])) : L[i].p, f = F[i], im = image(`crime-piece-${a.pieces[p]}`), z = 1.02 + 0.02 * sin(t * 0.7 + i), fond = (k: number, x = 0.5) => { const q = max(w / 1200, H / 785) * k; im && g.drawImage(im, (w - 1200 * q) * x, H - 785 * q * 1.0, 1200 * q, 785 * q); };
    if (ph[i] === "route") fond(z), limier(g, j.nom(i), lerp(-120, w * 0.62, smooth((t - depart[i]) / 1.6)), H - 26, H / 420, t, { marche: 2 });
    else if (ph[i] === "fouille" && f) { if (h.duel && f.e) fond(1.35), (g.fillStyle = "rgba(24,8,44,.3)"), g.fillRect(0, 0, w, H), limier(g, j.nom(i), w / 2, H + 40, H / 330, t, { fait: "fouille", vers: i ? -1 : 1 }), gicle(g, w * 0.66, H * 0.62, -1.2 + 0.4 * sin(t * 3), 120, t), write(g, "?", w * 0.82, H * 0.3, { size: 190, color: "#ffcf3f", shade: ENCRE }); else f.dessine(g, w, H, t, false); }
    else if (ph[i] === "dit" && c[0] === "s") {
      const s = +c[1], G_ = GENS[a.gens[s]]; fond(1.7, 0.5), (g.fillStyle = "rgba(24,8,44,.34)"), g.fillRect(0, 0, w, H);
      if (s === mort) mare(g, w * 0.5, H - 60, 260, 4, 0.22), g.save(), g.translate(w * 0.82, H - 84), g.rotate(-Math.PI / 2 + 0.04), pantin(g, G_, 0, 0, 1.9, 0.4, { mort: true, sang: 1, sans: ["jambe"] }), g.restore();
      else pantin(g, G_, w * 0.6, H + (G_.grand ? 330 : 190), 2.35, t, pose(s, t, { vers: -1, regard: [0.5, 0.1], humeur: s === manchot ? -0.5 : 0.1 }));
    } else if (ph[i] === "dit" && f) h.duel ? (fond(1.35), (g.fillStyle = "rgba(24,8,44,.3)"), g.fillRect(0, 0, w, H), limier(g, j.nom(i), w / 2, H - 20, H / 400, t, { fait: "note" })) : f.dessine(g, w, H, t, false);
    else fond(z), limier(g, j.nom(i), w / 2, H - 26, H / 420, t, { fait: ph[i] === "pret" ? "note" : "" });
    // What was found, for both to read. Against each other, nobody reads anything.
    if (bulle[i] && !h.duel) { g.save(), g.translate(w / 2, 78), write(g, "", 0, 0), (g.font = `640 30px ${TEXTE}`); const l = g.measureText(bulle[i]).width > (w - 110) * 2 ? 3 : g.measureText(bulle[i]).width > w - 110 ? 2 : 1, B = 34 + l * 38; box(g, -w / 2 + 24, -B / 2 + 16, w - 48, B, 20), plein(g, "#fff8e6", 5), write(g, bulle[i], 0, 18, { size: 30, w: w - 100, rows: 3, family: TEXTE, weight: 640, color: ENCRE, lead: 1.26 }), g.restore(); }
    // Somebody came in.
    const e = peur[i]; if (e) {
      const u = smooth((t - peurDe[i]) / 1.4); (g.fillStyle = `rgba(6,0,14,${0.62 * u})`), g.fillRect(0, 0, w, H);
      if (e < 3) { const lx = i ? w * 0.16 : w * 0.84; g.save(), (g.globalAlpha = u), ombre(g, lerp(i ? -90 : w + 90, lx, u), H + 60, (H / 400) * (1 + 0.1 * u), t, { vers: i ? 1 : -1, leve: e > 1 ? 0.5 + 0.1 * sin(t * 3) : 0, marche: u < 1 ? 1 : 0 }), g.restore(); const q = 1 + 0.05 * sin(t * 9); g.save(), g.translate(w / 2, H - 82), g.scale(q, q), box(g, -210, -42, 420, 84, 18), plein(g, "#c1121f", 6), write(g, "Ne bouge plus", 0, 4, { size: 50 }), g.restore(); }
      else { const v = clamp((t - peurDe[i]) * 2.6); (g.fillStyle = `rgba(200,10,24,${0.7 * (1 - v)})`), g.fillRect(0, 0, w, H), ombre(g, w / 2, H + 260 + 200 * v, (H / 330) * (1.6 + v), t, { leve: 1 - v, vers: i ? 1 : -1 }); for (let q = 0; q < 3; q++) { const y = H * (0.2 + 0.24 * q); fil(g, ENCRE, 26, w * 0.1, y - 60, w * 0.5, y + 50, w * lerp(0.1, 0.94, min(1, v * 3)), y + 150), fil(g, SANG, 16, w * 0.1, y - 60, w * 0.5, y + 50, w * lerp(0.1, 0.94, min(1, v * 3)), y + 150); } }
    }
  };
  const duo = (g: G, t: number) => {
    (g.fillStyle = ENCRE), g.fillRect(0, 0, 1600, 900); const u = back((t - planDe) * 2.2), H = 612;
    DEUX.forEach((i) => {
      g.save(), g.translate((i ? 1 : -1) * 900 * (1 - min(1, u)), 0), g.beginPath(); if (i) g.moveTo(826, 14), g.lineTo(1586, 14), g.lineTo(1586, 14 + H), g.lineTo(786, 14 + H); else g.moveTo(14, 14), g.lineTo(814, 14), g.lineTo(774, 14 + H), g.lineTo(14, 14 + H); g.closePath(), g.save(), g.clip(), g.translate(i ? 786 : 14, 14), cadre(g, i, t, 800, H), g.restore(), (g.strokeStyle = peur[i] ? "#e2101c" : ENCRE), (g.lineWidth = peur[i] ? 12 : 8), g.stroke();
      const x = i ? 1290 : 310, s = `${maj(nomDe(j, i))} ${{ route: "arrive", fouille: "fouille", dit: cible[i][0] === "s" ? "interroge" : "a trouvé", pret: "a fini" }[ph[i]] ?? "cherche"}`; box(g, x - 218, H - 22, 436, 58, 14), plein(g, i ? "#5ab0e0" : "#ff9a3a", 6), write(g, s, x, H + 9, { size: 32, w: 410, rows: 1, color: ENCRE }); g.restore();
    });
    // The house, small, with everybody in it: that is where the shadow goes.
    const z = 0.36, zx = 12, zy = 640; g.save(), g.translate(zx, zy), g.scale(z, z), ouverte && g.drawImage(ouverte, 0, 0, 1600, 706, 0, 0, 1600, 706), g.beginPath(), g.rect(0, 0, 1600, 706), g.clip(), gens(g, t, K * 1.25); for (let p = 0; p < 6; p++) { const [x, y] = coin(p); DEUX.forEach((i) => { if (L[i].p === p && peur[i]) (g.strokeStyle = "#ff2a38"), (g.lineWidth = 18), g.strokeRect(x + 6, y + 6, LW - 12, LH - 12); }); } g.restore();
    box(g, zx, zy, 1600 * z, 706 * z, 8), (g.strokeStyle = "#ffcf3f"), (g.lineWidth = 5), g.stroke(); g.save(), g.translate(1386, 782), g.scale(0.53, 0.53), autopsie(g, V, bouts, t), g.restore();
  };
  // --- Full pictures ---
  const rang = (g: G, t: number) => {
    const u = t - planDe; (g.fillStyle = "#e9d9b0"), g.fillRect(0, 0, 1600, 900); for (let i = 0; i < 9; i++) fil(g, "rgba(120,80,60,.4)", 4, 0, 96 + i * 74, 1600, 96 + i * 74), write(g, `${200 - i * 20}`, 52, 80 + i * 74, { size: 30, color: "rgba(120,80,60,.75)" }); (g.fillStyle = "#7a5a8a"), g.fillRect(0, 676, 1600, 230), fil(g, ENCRE, 8, 0, 676, 1600, 676);
    a.gens.forEach((q, s) => {
      if (s >= vus) return; const x = 170 + s * 252, k = back((t - vuDe[s]) * 2.6), G_ = GENS[q]; g.save(), g.translate(x, 708), g.scale(1, clamp(k, 0.02, 1.12)), pantin(g, G_, 0, 0, 1.66, t + s, pose(s, t, { regard: [s < 3 ? 0.5 : -0.5, 0], humeur: [0, 0.5, -0.2, 0, 0.3, 0][s], sang: [0.7, 0, 0.5, 0.9, 0, 0.6][s] })), g.restore();
      write(g, maj(GENS_M[q][0]), x, 756, { size: 37, w: 246, rows: 1, shade: "rgba(0,0,0,.6)" }), write(g, allure(a, s).replace("cheveux ", ""), x, 792, { size: 24, w: 244, rows: 1, family: TEXTE, weight: 640, shade: "rgba(0,0,0,.7)" });
      if (s === a.flou && u > 5) { const b = back((u - 5) * 3); g.save(), g.translate(x, 300), g.rotate(-0.14), g.scale(b, b), box(g, -108, -38, 216, 76, 10), plein(g, "#c1121f", 6), write(g, nomFlou(a, s), 0, 4, { size: 48 }), g.restore(); }
    });
  }, vuDe = [0, 0, 0, 0, 0, 0];
  const table = (g: G, t: number) => { servi(g, V, couvercle, t); for (const x of [0, 1600]) (g.fillStyle = "rgba(10,2,24,.6)"), disc(g, x, 450, 260, 700), g.fill(); };
  const dehors = (g: G, t: number) => {
    const z = 1 + 0.16 * smooth((t - planDe) / 9); (g.fillStyle = "#1c0d38"), g.fillRect(0, 0, 1600, 900), g.save(), g.translate(840, 470), g.scale(z, z), g.translate(-840, -470), nuit && g.drawImage(nuit, 0, 0);
    // Behind one of the windows, somebody is not having a good time.
    if (fenetre) { const u = t - fenetre, X = 938, Y = 410, W = 62, B = 104; g.save(), g.beginPath(), g.rect(X, Y, W, B), g.clip(), (g.fillStyle = u % 0.5 < 0.06 ? "#fff" : "#ffd45a"), g.fillRect(X, Y, W, B), ombre(g, X + 16, Y + B + 26, 0.42, t * 1.4, { leve: 0.5 + 0.5 * sin(u * 9) }), (g.fillStyle = "#0d0616"), u < 1.6 && (disc(g, X + 48, Y + 66 + 12 * u, 9), g.fill(), box(g, X + 38, Y + 76 + 12 * u, 22, 60, 8), g.fill()), g.restore(); if (u > 0.7) g.save(), g.beginPath(), g.rect(X, Y, W, B + 40), g.clip(), eclab(g, X + 36, Y + 36, 19, 4, 1 + min(2.4, u)), eclab(g, X + 14, Y + 66, 13, 7, 0.6 + min(2.4, u)), g.restore(); }
    g.restore(), pluie(g, t, j.leger() ? 34 : 74);
  };
  const accusation = (g: G, t: number) => {
    (g.fillStyle = "#b8793f"), g.fillRect(0, 0, 1600, 900), (g.fillStyle = "rgba(90,45,20,.35)"); for (let i = 0; i < 120; i++) disc(g, (i * 397) % 1600, (i * 211) % 900, 5 + (i % 4), 3), g.fill(); (g.strokeStyle = "#5a3018"), (g.lineWidth = 34), g.strokeRect(0, 0, 1600, 900), eclab(g, 1470, 150, 70, 5, 1.6), eclab(g, 120, 700, 54, 8, 1.2);
    write(g, "J’accuse…", 800, 76, { size: 70, shade: ENCRE });
    (h.duel ? DEUX : [0 as Qui]).forEach((i) => {
      const A = accuse[i], y = h.duel ? 270 + i * 318 : 400, k = h.duel ? 0.62 : 1, X = [0, 1, 2].map((q) => (h.duel ? 640 : 380) + q * (h.duel ? 300 : 420));
      if (h.duel) box(g, 90, y - 42, 330, 84, 14), plein(g, signe[i] ? "#5fd08a" : "#fff1d6", 6), write(g, maj(nomDe(j, i)), 255, y + 3, { size: 38, w: 300, rows: 1, color: ENCRE });
      [0, 1, 2].forEach((q) => {
        const w = 340 * k, B = 430 * k, ok = A[q] >= 0; g.save(), g.translate(X[q], y), g.rotate((q - 1) * 0.05 + 0.008 * sin(t * 2 + q)), box(g, -w / 2, -B / 2, w, B, 12), plein(g, "#fff8e6", 6);
        g.save(), box(g, -w / 2 + 14 * k, -B / 2 + 14 * k, w - 28 * k, B - 96 * k, 6), (g.fillStyle = "#5a3f8a"), g.fill(), g.clip();
        if (!ok || h.duel) write(g, ok ? "…" : "?", 0, -30 * k, { size: 190 * k, color: ok ? "#ffcf3f" : "rgba(255,255,255,.4)" });
        else if (q === 0) pantin(g, GENS[a.gens[A[0]]], 0, B / 2 + (GENS[a.gens[A[0]]].grand ? 190 : 90), 1.72, t, pose(A[0], t, { humeur: -0.4 }));
        else if (q === 1) { const im = image(`crime-piece-${a.pieces[A[1]]}`); im && g.drawImage(im, 180, 0, 840, 785, -w / 2, -B / 2, w, w * (785 / 840)); } else arme(g, a.trucs[A[2]], 0, -36, 330, 0, t);
        g.restore(), ok && !h.duel && write(g, maj([nomS, nomP, nomT][q](a, A[q])), 0, B / 2 - 42, { size: 37, w: w - 24, rows: 1, color: ENCRE }), g.restore();
      });
      for (const q of [0, 1]) if (A[q] >= 0 && A[q + 1] >= 0) fil(g, ENCRE, 11, X[q], y - 196 * k, (X[q] + X[q + 1]) / 2, y - 150 * k, X[q + 1], y - 196 * k), fil(g, "#e2101c", 6, X[q], y - 196 * k, (X[q] + X[q + 1]) / 2, y - 150 * k, X[q + 1], y - 196 * k); for (const x of X) disc(g, x, y - 198 * k, 15), plein(g, "#e2101c", 5), disc(g, x - 4, y - 202 * k, 4), plein(g, "#fff", 0);
    });
  };
  const adieu = (g: G, t: number) => {
    const [c, r, o] = a.vrai, u = t - planDe, P = GENS[a.gens[c]];
    if (pris) {
      // A cell, and a face that regrets nothing.
      (g.fillStyle = "#4b4468"), g.fillRect(0, 0, 1600, 900); for (let q = 0; q < 9; q++) for (let k = 0; k < 10; k++) (g.strokeStyle = "rgba(20,8,40,.45)"), (g.lineWidth = 5), g.strokeRect(k * 176 - (q % 2) * 88, q * 102, 176, 102); (g.fillStyle = "rgba(255,230,150,.16)"), g.beginPath(), g.moveTo(700, 0), g.lineTo(900, 0), g.lineTo(1300, 900), g.lineTo(300, 900), g.fill();
      pantin(g, P, 800, P.grand ? 1500 : 1330, 3.9, t, pose(c, t, { humeur: 0.9, sang: 1, parle: j.invite > 0.12 ? 1 : 0, regard: [0, 0] }));
      const y = back((u - 0.3) * 2.2) * 900; for (let k = 0; k < 11; k++) box(g, 46 + k * 146, -900 + y - 20, 34, 960, 8), plein(g, "#3a3a4c", 6), box(g, 54 + k * 146, -900 + y - 10, 7, 940, 3), (g.fillStyle = "rgba(255,255,255,.3)"), g.fill();
    } else {
      nuit && g.drawImage(nuit, 0, 0), pluie(g, t, 60); const x = lerp(1010, 420, clamp(u / 9)); mare(g, x + 150, 856, 60 + 60 * clamp(u / 9), 4, 0.2);
      pantin(g, P, x, 852, 1.9, t, pose(c, t, { vers: -1, marche: u < 9 ? 1.1 : 0, humeur: 1, sang: 1, parle: j.invite > 0.12 ? 1 : 0 })); g.save(), g.translate(x + 120, 800 + 5 * sin(t * 7)), g.rotate(0.06 * sin(t * 3.4)), cou_(g, () => { g.moveTo(-24, -92), g.quadraticCurveTo(-96, -20, -74, 40), g.quadraticCurveTo(0, 70, 78, 40), g.quadraticCurveTo(96, -20, 26, -92), g.closePath(); }, "#8a5a3a", 6), eclab(g, 8, 30, 24, 3, 1.5), tranche(g, 34, -96, 17, 11, 0.4, V.peau), g.restore();
      if (u > 1.2) { const b = back((u - 1.2) * 3); g.save(), g.translate(1230, 190), g.rotate(0.09), g.scale(b, b), box(g, -250, -62, 500, 124, 16), plein(g, "#c1121f", 8), write(g, "En fuite", 0, 6, { size: 96 }), g.restore(); }
    }
    box(g, 300, 20, 1000, 72, 16), plein(g, "#ffcf3f", 6), write(g, `${maj(nomS(a, c))}, ${nomP(a, r)}, ${nomT(a, o)}`, 800, 59, { size: 42, w: 970, rows: 1, color: ENCRE });
  };
  let pris = false;
  const decor = (g: G, t0: number) => {
    void t0; const t = j.temps, dt = pas(); S.forEach((m, s) => s !== mort && m.step(dt)), L.forEach((m) => m.step(dt)), rodeur.step(dt), F.forEach((f) => f?.suit(dt)), (eclair = max(0, eclair - dt * 2.4));
    if ((prochain -= dt) < 0) (prochain = 11 + random() * 13), (eclair = 1), j.sono.jouer("tonnerre", { vol: 0.24, rate: 0.85 + random() * 0.3, apres: 0.5 });
    g.save();
    if (plan === "dehors") dehors(g, t); else if (plan === "table") table(g, t); else if (plan === "rang") rang(g, t); else if (plan === "duo") duo(g, t); else if (plan === "accuse") accusation(g, t); else if (plan === "fin") adieu(g, t);
    else if (plan === "crime" && crime) {
      const q = crime, u = min(clamp((t - q.de) / 9), q.stop < 1e9 ? 0.325 : 1), H = q.hyp; meurtre(g, { qui: GENS[a.gens[H[0]]], victime: V, piece: a.pieces[H[1]], arme: a.trucs[H[2]] }, u, q.stop < t ? q.stop : t, q.stop < t);
      if (q.stop < t) { const k = back((t - q.stop) * 4); (g.fillStyle = "rgba(60,20,90,.45)"), g.fillRect(0, 0, 1600, 900), g.save(), g.translate(800, 380), g.rotate(-0.1), g.scale(k, k), box(g, -420, -118, 840, 236, 20), plein(g, "#c1121f", 10), write(g, "Impossible", 0, q.raison ? -26 : 6, { size: 126 }), q.raison && write(g, q.raison, 0, 70, { size: 40, w: 790, rows: 1, family: TEXTE, weight: 700 }), g.restore(); }
    } else dedans(g, t, dt);
    g.restore();
    if (eclair > 0.02 && plan !== "duo") (g.fillStyle = `rgba(226,214,255,${(plan === "dehors" ? 0.5 : 0.24) * eclair * (sin(eclair * 40) > -0.3 ? 1 : 0.3)})`), g.fillRect(0, 0, 1600, 900);
    for (const q of taches) lentille(g, q.s, (t - q.de) / 3.6, q.k);
  };
  j.tableau((g) => { const t = j.temps; if (titre > 0) { const u = smooth((t - titre) / 0.7) * smooth((titre + 4.6 - t) / 0.5); if (u > 0) g.save(), (g.globalAlpha = u), g.translate(800, 726), g.rotate(-0.03), box(g, -330, -66, 660, 132, 18), plein(g, "#c1121f", 8), write(g, `Affaire n° ${a.no}`, 0, 6, { size: 88, w: 620, rows: 1, color: "#fff1d6" }), g.restore(); } });
  j.scene.piece = decor, (j.seuls = true), j.marcel.habille("enquete"), j.scene.pose(-420, 884, 0.36), (j.montreTetes = false), h.fond(null);
  // --- What the telephones know ---
  const notes: [Note[], Note[]] = [[], []], faits = new Map<string, number>(), paye = [0, 0], accuse: [Hyp, Hyp] = [[-1, -1, -1], [-1, -1, -1]], tout: Indice[] = [], signe = [false, false], depart = [0, 0];
  const pub = { no: a.no, mode: a.mode, victime: a.victime, gens: a.gens, pieces: a.pieces, trucs: a.trucs, flou: a.flou };
  let ph: [string, string] = ["regarde", "regarde"], tour = 0, saute = [false, false], cible = ["", ""], texte = ["", ""], dessin = ["", ""], plus = [0, 0], reste_ = 0, mot = "";
  const mortOuTour = (s: number) => a.tours[max(0, tour - 1)][s];
  const vue = (i: Qui): Vue => ({ t: "enquete", ph: ph[i] as "regarde", a: pub, mot, ici: tour ? a.tours[tour - 1] : [], tour, tours: TOURS, cible: cible[i], autre: cible[i ? 0 : 1], faits: [...faits.keys()], notes: notes[i], texte: texte[i], dessin: dessin[i], plus: plus[i] && paye[i] < PAYE[a.mode] ? `une ${unite(a.mode, 1)}` : "", acc: accuse[h.duel ? i : 0], duel: h.duel, signe: signe[i], reste: reste_, mort, manchot, ombre: peur[i], mal: mal[i] });
  const envoie = (i?: Qui) => (i === undefined ? DEUX : [i]).forEach((k) => j.change(k, vue(k))), neuf = (p: string, i?: Qui) => (i === undefined ? DEUX : [i]).forEach((k) => ((ph[k] = p), j.montre(k, vue(k))));
  j.temoin = () => ({ jeu: "enquete", ph, tour, a, notes, faits: [...faits.keys()], accuse, duel: h.duel, peur, plan, mort, fouilles: F.map((f) => f && { e: f.e, piece: f.piece, genre: f.genre, d: f.d, u: f.u, fini: f.fini }) });
  // --- To be skipped, if both say so ---
  const passe = () => { saute = [false, false]; j.ecoute = (i, r) => { if (r.r === "enquete" && r.a === "passe") (saute[i] = true), saute[0] && saute[1] ? j.sono.tais() : j.signe(i, "oui"); }; }, assez = () => saute[0] && saute[1], attend = (s: number) => j.jusqua(assez, s), dire = async (o: string, hum?: Parameters<Jeu["dire"]>[1], ges?: Parameters<Jeu["dire"]>[2]) => { if (!assez()) await j.dire(o.includes(".") ? o : j.une(o as Occasion), hum, ges); };
  const glisse = (o: Occasion) => void (j.sono.parole || j.dire(j.une(o), "doute").catch(() => 0)), eteint = (x: boolean) => but.fill(x ? 0 : 1), son = (s: Son, vol = 0.7, rate = 1, pan = 0) => j.sono.jouer(s, { vol, rate, pan });
  // --- 1. The storm; then dinner ---
  passe(), (mot = "Regardez le mur."), neuf("regarde"), await Promise.race([pret_, new Promise((r) => setTimeout(r, 6000))]);
  (nuit = facade()), (ouverte = maison(a.pieces)), vers("dehors"), (eclair = 1), (prochain = 12), son("tonnerre", 0.8), (titre = j.temps), await attend(1.9);
  (fenetre = j.temps), son("cri_manoir", 0.8), await attend(0.7), son("eclabousse", 0.7), await attend(1.6), (eclair = 1), son("tonnerre", 0.7), await attend(0.7);
  h.fond("manoir"), await dire("enq_debut", "doute", "montre"), (titre = 0), vers("table"), await attend(0.7);
  const go = j.temps; son("cloche", 0.8); while (j.temps - go < 0.9 && !assez()) (couvercle = (j.temps - go) / 0.9), await attend(0.02); (couvercle = 1), son("eclabousse", 0.6), tache(0.8), DEUX.forEach((i) => j.signe(i, "toc"));
  await dire(`enq_mort.${MORTS.indexOf(a.victime)}`, "choc", "secoue"), await attend(0.4);
  // --- 2. In a row, facing forward ---
  vers("rang"), (mot = "Retenez les têtes."), DEUX.forEach((i) => j.change(i, vue(i)));
  const rang_ = dire("enq_rang", "fier", "montre");
  for (let s = 0; s < 6; s++) { (vus = s + 1), (vuDe[s] = j.temps), !assez() && son("photo", 0.35, 1 + s * 0.05), await attend(0.62); }
  await rang_, await attend(0.8), await dire(a.mode === "nuage" ? "enq_lent" : "enq_ivre", "doute");
  tour = 1, S.forEach((m, s) => m.pose(a.tours[0][s], PLACE[s])), L.forEach((m, i) => m.pose(3, i ? 0.62 : 0.38)), vers("maison"), j.scene.pose(1520, 892, 0.34);
  if (h.no === 1 || !kept("soiree.manoir.regle2")) await dire("enq_regle", "fier", "montre"), keep("soiree.manoir.regle2", "1"); else await attend(1.2);
  // --- 3. One room each, turn after turn ---
  const ajoute = (i: Qui, x: Indice, sorte: number) => { tout.push(x), notes[i].push({ q: sorte, dit: sorte < 0 ? trouve(a, x) : sorte === mort ? `Dans sa poche, une lettre. ${dit(a, x)}` : dit(a, x), flou: sorte === a.flou ? 1 : 0, d: cle(x), par: i }); }, liste = (c: string) => (c[0] === "p" ? a.caches[+c[1]] : a.dires[+c[1]]), epuise = (c: string) => (faits.get(c) ?? 0) >= liste(c).length;
  const libre = (i: Qui, c: string) => /^[ps][0-5]$/.test(c) && cible[i ? 0 : 1] !== c && !epuise(c);
  const chute = (i: Qui) => { F[i] = null, (bulle[i] = ""), (doigt[i] = false), (peur[i] = 0); };
  let passage = 0;
  /** It walks from room to room; and sometimes it stops where somebody has their hands full. */
  const rodage = async (n: number, no: number) => {
    const la = () => no === passage && tour === noTour; const noTour = tour; let der = -1;
    for (let k = 0; k < n && la(); k++) {
      await j.attendre(2.4 + random() * 3.6);
      let i = -1; for (let e = 0; e < 60 && la() && i < 0; e++) { const l = DEUX.filter((q) => ph[q] === "fouille" && F[q] && !F[q]!.fini && !peur[q]); l.length ? (i = l.length > 1 && der >= 0 ? (der ? 0 : 1) : l[floor(random() * l.length)]) : await j.attendre(0.4); }
      if (i < 0 || !la()) return; const q = i as Qui; der = i;
      (rode = true), rodeur.pose(L[q].p, porte(a.pieces[L[q].p])), rodeur.va(L[q].p, i ? 0.2 : 0.8, 0.5), (peur[q] = 1), (peurDe[q] = j.temps), son("ombre_entre", 0.85, 1, i ? 0.6 : -0.6), j.signe(q, "toc"), envoie(q), glisse("enq_ombre");
      const encore = () => la() && ph[q] === "fouille"; await j.jusqua(() => !encore(), 1.9); if (!encore()) { (peur[q] = 0), (rode = false), envoie(q); continue; }
      (peur[q] = 2), envoie(q); const pris_ = await j.jusqua(() => doigt[q] || !encore(), 2.7);
      if (pris_ && encore() && doigt[q]) { (peur[q] = 3), (peurDe[q] = j.temps), mal[q]++, son("coup_lame", 0.95), tache(1.3), (j.scene.secousse = 0.6), h.bu(q, 1), j.signe(q, "toc"), envoie(q), await j.attendre(1.5), j.sono.parole || glisse("enq_touche"); }
      else if (encore()) random() < 0.7 && glisse("enq_ouf");
      (peur[q] = 0), (rode = false), envoie(q);
    }
  };
  for (tour = 1; tour <= TOURS; tour++) {
    const fini = [false, false], avant: [number, number] = [notes[0].length, notes[1].length]; passage++;
    vers("maison"), S.forEach((m, s) => s !== mort && m.va(a.tours[tour - 1][s], PLACE[s], 1.5)), (cible = ["", ""]), (fait[0] = fait[1] = ""), dis(tour === TOURS ? "Dernier tour" : `Tour ${tour} sur ${TOURS}`), DEUX.forEach(chute);
    void j.dire(j.une(tour === TOURS ? "enq_dernier" : "enq_tour"), "fier", "montre").catch(() => 0);
    (reste_ = 60), neuf("choix"), j.compte(60);
    const mene = async (i: Qui, c: string) => {
      (cible[i] = c), (ph[i] = "route"), (depart[i] = j.temps), j.montre(i, vue(i)), envoie(i ? 0 : 1), son("pas_a", 0.45, 1, i ? 0.5 : -0.5);
      const p = c[0] === "p" ? +c[1] : a.tours[tour - 1][+c[1]]; L[i].va(p, c[0] === "s" ? clamp(PLACE[+c[1]] + (PLACE[+c[1]] > 0.6 ? -0.2 : 0.2), 0.1, 0.9) : i ? 0.58 : 0.4, 1.7);
      await j.attendre(0.4), ph[i ? 0 : 1] !== "choix" && plan === "maison" && (await j.attendre(0.5), vers("duo"), j.scene.pose(-420, 884)); await j.jusqua(() => L[i].arrive, 3.4);
      if (c[0] === "s") { const s = +c[1]; s !== mort && (S[s].vers = L[i].x > S[s].x ? 1 : -1), (fait[i] = "note"), livre(i, c); }
      else (fait[i] = "fouille"), (F[i] = new Fouille(pub, p, cle(liste(c)[faits.get(c) ?? 0]))), (ph[i] = "fouille"), (dessin[i] = F[i]!.cle), j.montre(i, vue(i));
    }, livre = (i: Qui, c: string) => {
      const n = faits.get(c) ?? 0, x = liste(c)[n]; if (!x) return;
      faits.set(c, n + 1), ajoute(i, x, c[0] === "s" ? +c[1] : -1);
      const y = notes[i][notes[i].length - 1]; (texte[i] = y.dit), (dessin[i] = y.d), (bulle[i] = y.dit), (plus[i] = liste(c).length > n + 1 ? 1 : 0), (peur[i] = 0), (ph[i] = "dit"), j.montre(i, vue(i)), envoie(i ? 0 : 1);
      if (c[0] === "s") { const s = +c[1]; if (s === mort) son("chair", 0.6); else { parle[s] = j.temps + 1.4 + y.dit.length * 0.03; if (!j.sono.parole) void j.dire(j.une(`enq_x_${a.gens[s]}` as Occasion)).catch(() => 0); else for (let k = 0; k < 7; k++) j.sono.jouer((["bla_a", "bla_o", "bla_i", "bla_e"] as const)[floor(random() * 4)], { vol: 0.3, rate: [0.72, 1.5, 0.95, 1.3, 1.1, 0.62][s] * (0.92 + random() * 0.16), pan: i ? 0.3 : -0.3, apres: k * 0.17 }); } }
      else { son("revele", 0.5, 1, i ? 0.3 : -0.3); const b = bout(y.d); b && !bouts.has(b) && (bouts.add(b), tache(0.7), son("eclabousse", 0.5)); random() < 0.6 && glisse("enq_trouve"); }
    };
    j.ecoute = (i, r) => {
      if (r.r !== "enquete") return;
      if (r.a === "va" && ph[i] === "choix" && typeof r.c === "string" && libre(i, r.c)) void mene(i, r.c).catch(() => 0);
      else if (r.a === "geste" && ph[i] === "fouille" && F[i] && Array.isArray(r.h)) { F[i]!.recoit(r.h), (doigt[i] = r.h[4] > 0); const b = typeof r.c === "string" ? BRUITS_F[r.c] : null; b && j.sono.jouer(b[0], { vol: b[1] * (peur[i] ? 0.4 : 1), rate: (b[2] ?? 1) * (0.92 + random() * 0.16), pan: i ? 0.45 : -0.45 }), F[i]!.genre === "vacarme" && r.c === "trouve" && son(F[i]!.cle.endsWith("true") ? "bande_moteur" : "bande_cri", 0.7); }
      else if (r.a === "trouve" && ph[i] === "fouille") livre(i, cible[i]);
      else if (r.a === "paye" && ph[i] === "dit" && plus[i] && paye[i] < PAYE[a.mode]) {
        paye[i]++, h.bu(i, 1), son(a.mode === "nuage" ? "bouffee" : "gorgee"), random() < 0.5 && glisse("enq_paye");
        if (cible[i][0] === "p") (F[i] = new Fouille(pub, +cible[i][1], cle(liste(cible[i])[faits.get(cible[i]) ?? 0]))), (bulle[i] = ""), (ph[i] = "fouille"), (dessin[i] = F[i]!.cle), j.montre(i, vue(i)), envoie(i ? 0 : 1); else livre(i, cible[i]);
      } else if (r.a === "note" && ph[i] === "dit") (fini[i] = true), (ph[i] = "pret"), (fait[i] = ""), (bulle[i] = ""), (F[i] = null), son("carte", 0.5), j.montre(i, vue(i)), envoie(i ? 0 : 1);
    };
    await j.jusqua(() => DEUX.every((i) => ph[i] !== "choix"), 60), j.compte(null);
    // Nobody chose: they go somewhere all the same.
    for (const i of DEUX) if (ph[i] === "choix") { const c = shuffle(["p0", "p1", "p2", "p3", "p4", "p5", "s0", "s1", "s2", "s3", "s4", "s5"]).find((x) => libre(i, x)); if (c) await mene(i, c); else fini[i] = true; }
    if (tour > 1) void rodage(tour === 2 ? 1 : 2, passage).catch(() => 0);
    (reste_ = 80), j.compte(80, true), await j.jusqua(() => fini[0] && fini[1], 80), j.compte(null), passage++, (rode = false);
    for (const i of DEUX) if (!fini[i] && ph[i] === "fouille") livre(i, cible[i]);
    (j.ecoute = null), (fait[0] = fait[1] = ""), (cible = ["", ""]), (plus = [0, 0]), DEUX.forEach(chute);
    // Together, what one knows the other knows, once the turn is over.
    if (!h.duel) { const n0 = notes[0].slice(avant[0]), n1 = notes[1].slice(avant[1]); notes[0].push(...n1), notes[1].push(...n0); }
    vers("maison"), (bandeau = ""), j.scene.pose(1520, 892, 0.34);
    if (tour === 3) {
      const [m, b] = a.coupure, p = a.tours[2][m]; S[m].pose(p, 0.34), S[b].pose(p, 0.66), S.forEach((q, s) => s !== m && s !== b && q.pose(a.tours[2][s], PLACE[s]));
      passe(), (mot = "Regardez le mur."), neuf("regarde"), await j.attendre(0.6), (eclair = 1), son("tonnerre", 0.8), await j.attendre(0.5), son("fusible"), eteint(true), DEUX.forEach((i) => j.signe(i, "toc")), void dire("enq_coupure", "choc"), await attend(1.7);
      (rodeDe = 1e9), (rode = true), rodeur.pose(p, porte(a.pieces[p])), rodeur.va(p, 0.5, 0.42), son("ombre_entre", 0.9), await attend(1.9), (rodeDe = j.temps), await attend(0.6), (eclair = 1), son("tranche", 0.95), tache(1.1), (j.scene.secousse = 0.7), await attend(0.5), son("perce", 0.8), tache(1.3), (eclair = 1), (j.scene.secousse = 0.5), await attend(0.5), son("tete_roule", 0.7), await attend(1.1);
      (mort = m), (manchot = b), (rode = false), (S[m].y = coin(p)[1] + LH * 0.955), son("courant"), eteint(false), (anneau = [b]), DEUX.forEach((i) => j.signe(i, "toc")), await attend(0.7);
      const x: Indice = { k: "ensemble", l: a.coupure }; tout.push(x), DEUX.forEach((i) => notes[i].push({ q: -1, dit: trouve(a, x), flou: 0, d: "ensemble", par: -1 }));
      dis("Et de deux."), await dire("enq_deux", "doute", "montre"), await attend(1.2), (anneau = []), (bandeau = ""), (j.ecoute = null);
    }
  }
  tour = TOURS;
  // --- 4. Who, where, with what ---
  vers("accuse"), j.scene.pose(-420, 884), (mot = ""), (reste_ = 100), neuf("accuse"), j.compte(100), h.fond("suspense"), void j.dire(j.une(h.duel ? "enq_accuse_duel" : "enq_accuse"), "fier", "montre").catch(() => 0);
  j.ecoute = (i, r) => {
    if (r.r !== "enquete") return;
    const H = accuse[h.duel ? i : 0];
    if (r.a === "choisit" && Array.isArray(r.h) && r.h.length === 2 && r.h[0] >= 0 && r.h[0] < 3 && r.h[1] >= 0 && r.h[1] < 6) {
      if (h.duel && signe[i]) return;
      (H[r.h[0] | 0] = r.h[1] | 0), h.duel ? (signe[i] = false) : (signe[0] = signe[1] = false), son("pose", 0.5, 0.9 + 0.1 * r.h[0]), envoie();
    } else if (r.a === "accuse" && H.every((x) => x >= 0)) (signe[i] = !signe[i]), (j.fait = [signe[0], signe[1]]), son("tape", 0.6), envoie();
  };
  await j.jusqua(() => signe[0] && signe[1], 100), j.compte(null), (j.ecoute = null), (j.fait = [false, false]);
  // Time is up: the blanks are filled by chance.
  const H: [Hyp, Hyp] = [accuse[0], h.duel ? accuse[1] : accuse[0]].map((l) => l.map((x) => (x >= 0 ? x : floor(random() * 6))) as Hyp) as [Hyp, Hyp];
  // --- 5. Acted out ---
  const erre = H.map((l) => l.filter((x, q) => x !== a.vrai[q]).length) as [number, number], tousIndices: Indice[] = [...tout, ...a.dires.flat(), ...a.caches.flat()];
  passe(), (mot = "Reconstitution."), neuf("regarde");
  async function reco(hyp: Hyp, juste: boolean, nom: string) {
    crime = { hyp, de: j.temps, juste, stop: juste ? 1e12 : 1e9, raison: juste ? "" : refus(a, contre(a, tousIndices, hyp), hyp) }, vers("crime"), (titre2 = nom || `${maj(nomS(a, hyp[0]))}, ${nomP(a, hyp[1])}, ${nomT(a, hyp[2])}`);
    const m = { hachoir: "tranche", rasoir: "tranche", tronconneuse: "tranche", scie: "tranche", pic: "perce", crochet: "perce", perceuse: "perce", cloueuse: "perce", masse: "ecrase", fer: "ecrase", broyeur: "ecrase", moulin: "ecrase" }[a.trucs[hyp[2]]] as Son;
    son("grince", 0.5), await attend(0.5), son("pas_a", 0.5), await attend(0.8), son("pas_b", 0.5), await attend(1.4);
    if (!juste) { crime.stop = j.temps, son("alarme", 0.35), son("craque"), (j.scene.secousse = 0.5), DEUX.forEach((i) => j.signe(i, "toc")), await attend(2.1); return; }
    await attend(0.34), son(m, 1), (j.scene.secousse = 0.8), DEUX.forEach((i) => j.signe(i, "toc")), await attend(1), son("carnage", 0.95), await attend(3.1), son("morceaux", 0.8), await attend(0.5), son("tete_roule", 0.7), await attend(2);
  }
  let titre2 = "";
  h.fond(null), await dire("enq_reco", "fier", "montre");
  const gagne = h.duel ? (erre[0] === erre[1] ? -1 : erre[0] < erre[1] ? 0 : 1) : -1, bon = min(erre[0], erre[1]) === 0;
  const suite: [Hyp, string][] = h.duel && H[0].join() !== H[1].join() ? DEUX.map((i) => [H[i], `D’après ${nomDe(j, i)}`]) : [[H[0], ""]];
  j.tableau((g) => { if (plan === "crime" && titre2) box(g, 330, 20, 940, 66, 16), plein(g, "#ffcf3f", 6), write(g, titre2, 800, 56, { size: 40, w: 910, rows: 1, color: ENCRE }); });
  for (const [x, nom] of suite) if (x.some((v, q) => v !== a.vrai[q])) await reco(x, false, nom), await dire("enq_faux", "doute", "secoue");
  if ((!bon || h.duel) && !(h.duel && bon && suite.length === 1)) await dire("enq_vrai", "fier");
  await reco(a.vrai, true, "");
  // Either the bars come down, or the gate was left open. And there is always a reason.
  (pris = bon || H.some((l) => l[0] === a.vrai[0])), vers("fin"), (fin = j.temps), void fin, await attend(pris ? 0.45 : 1.3), son(pris ? "verrou" : "pas_b"), await attend(0.75);
  await dire(`enq_m_${a.gens[a.vrai[0]]}.${a.motif}`), await attend(0.5);
  if (h.duel) await dire(gagne < 0 ? "enq_egal_duel" : "enq_gagne_duel", "fier", "montre");
  else await dire(!erre[0] ? "enq_juste" : H[0][0] === a.vrai[0] ? "enq_presque" : "enq_rate", erre[0] ? "doute" : "joie", erre[0] ? "secoue" : "applaudit");
  if (bon) j.scene.fete(800, 300, 90), son("gagne");
  await attend(0.6);
  // --- What it costs ---
  const plafond = a.mode === "nuage" ? 2 : 4, note = (n: number) => min(plafond, n + (n === 3 ? 1 : 0));
  j.scene.piece = null, (j.ecoute = j.temoin = null), j.tableau(null), j.marcel.habille(null), j.scene.pose(300), (j.montreTetes = true), oublie((n) => !n.startsWith("crime-"));
  return { juste: bon, marcel: h.duel ? 0 : erre[0] ? 0 : a.mode === "nuage" ? 2 : 4, eux: h.duel ? (gagne < 0 ? (erre[0] ? [note(erre[0]), note(erre[1])] : [0, 0]) : gagne ? [note(max(1, erre[0])), 0] : [0, note(max(1, erre[1]))]) : [note(erre[0]), note(erre[0])] };
}

