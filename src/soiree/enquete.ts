// The case, on the wall: a storm, a host who is no longer all there, a house of nine rooms, dice, and every suspicion acted out until somebody shows a card.
import { acteur, course, innocent, LECORPS, repos, rire, SERVANT } from "./acteurs";
import { affaire, ARMES, atteint, Carnet, devine, heure, innocente, lance, LISTES, MAJORDOME, MARCEL, montree, parmi, PASSAGE, PIECES, portee, repond, songe, TOURS, type Affaire, type Arme, type Carte, type Hyp, type Piece } from "./affaire";
import { marcel as flamant } from "./abri-objets";
import { Calque, coin, facade, LH, LW, maison, Marcheur, pluie } from "./demeure";
import { abattue, carte, dos, evenement, EVS, limier, NOM_EV, R, TEMPS, type Ev, type Moment } from "./evenements";
import { keep, kept } from "./fil";
import { Fouille, imagesDe } from "./fouilles";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement } from "./joute";
import { arme } from "./macabre";
import { charge, image, oublie } from "./maison-dessin";
import { BRUITAGE, COUP, DUREE, meurtre, type Crime } from "./meurtres";
import { unite } from "./mises";
import { accord, dansP, maj, nomC, nomP, nomS, nomT } from "./mots-enquete";
import { nomDe } from "./outils";
import { buste, ENCRE, eclab, fil, GENS, mare, plein } from "./pantins";
import { abs, back, box, clamp, cos, disc, exp, floor, lerp, max, min, PI, random, shuffle, sin, smooth, TAU, write, type G } from "./pinceau";
import { adieu, decouverte, TITRES, VOIT } from "./recits";
import type { Musique, Son } from "./sono";
import { tete as visage } from "./tetes";
import type { Occasion } from "./textes";
import type { Ligne, Reponse, Vue } from "./vues";

export interface Appel { duel: boolean; no: number; bu: (i: Qui, n: number) => void; fond: (m: Musique | null) => void }
/** What it costs: Marcel's share, and yours. */
export interface Verdict { marcel: number; eux: [number, number]; juste: boolean }
type Plan = "dehors" | "corps" | "rang" | "maison" | "fouille" | "crime" | "ev" | "accuse" | "fin";
const K = 0.43, PLACE = [0.22, 0.5, 0.78, 0.36, 0.64, 0.86], PLACE_L = [0.4, 0.6, 0.16], BRUITS_F: Record<string, [Son, number, number?]> = { gratte: ["gratte", 0.6], terre: ["creuse", 0.6], vide: ["baignoire", 0.6], tambour: ["tambour", 0.6], livre: ["livre", 0.6], tissu: ["decoupe", 0.55], cloche: ["cloche", 0.6], levier: ["levier", 0.6], dalle: ["dalle", 0.65], chair: ["chair", 0.6], arrache: ["arrache", 0.8], os: ["os", 0.6], verse: ["verse", 0.6], essuie: ["essuie", 0.55], bande: ["bande", 0.5], spray: ["spray", 0.5], ouvre: ["revele", 0.4], trouve: ["revele", 0.6] };
/** What the search looks like, once it is open: nothing in it tells anything, except the card. */
const MORCEAUX = ["poil.noir", "poil.roux", "acc.lunettes", "acc.gants", "acc.foulard", "taille.true", "etage.haut"];
/** A die, thrown by nobody in particular. A one is a magnifying glass. */
export function de(g: G, x: number, y: number, s: number, n: number, r: number) {
  g.save(), g.translate(x, y), g.rotate(r), box(g, -s / 2 + s * 0.09, -s / 2 + s * 0.11, s, s, s * 0.2), plein(g, "#c9b48a", s * 0.06), box(g, -s / 2, -s / 2, s, s, s * 0.2), plein(g, n === 1 ? "#e2394a" : "#fff8e6", s * 0.06);
  if (n === 1) (g.lineCap = "round"), (g.strokeStyle = "#fff"), (g.lineWidth = s * 0.11), g.beginPath(), g.moveTo(s * 0.1, s * 0.1), g.lineTo(s * 0.28, s * 0.28), g.stroke(), disc(g, -s * 0.06, -s * 0.06, s * 0.2), (g.lineWidth = s * 0.08), g.stroke();
  else for (const [a, b] of [[], [], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, 1], [-1, 1], [1, -1]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]]][n]) disc(g, a * s * 0.25, b * s * 0.25, s * 0.09), (g.fillStyle = ENCRE), g.fill();
  g.restore();
}

export async function enquete(j: Jeu, h: Appel): Promise<Verdict> {
  // --- What has been seen before comes last ---
  const lis = () => JSON.parse(kept("soiree.manoir3") ?? "{}") as Record<string, Record<string, number>>;
  const moins = <T extends string>(nom: string, l: readonly T[], n: number): T[] => { const vu = lis(); return l.map((x) => [x, (vu[nom]?.[x] ?? 0) + random() * (nom === "recits" || nom === "evs" ? 0.9 : 1.6)] as const).sort((a, b) => a[1] - b[1]).slice(0, n).map(([x]) => x); };
  const retient = (nom: string, l: readonly string[]) => { const vu = lis(); for (const x of l) (vu[nom] ??= {})[x] = (vu[nom][x] ?? 0) + 1; keep("soiree.manoir3", JSON.stringify(vu)); };
  const a: Affaire = affaire(j.mode, h.no, h.duel, moins), pas = battement(j), V = LECORPS, nuage = a.mode === "nuage", ids = () => [j.nom(0), j.nom(1)] as Moment["ids"];
  retient("gens", a.gens), retient("pieces", a.pieces), retient("trucs", a.trucs), retient("recits", [a.recit]);
  // The one in the dark uses something that is on nobody's list.
  const autre = { arme: moins("noires", (Object.keys(ARMES) as Arme[]).filter((x) => !a.trucs.includes(x)), 1)[0], piece: (Object.keys(PIECES) as Piece[]).find((p) => !a.pieces.includes(p))! }; retient("noires", [autre.arme]);
  const pret_ = charge([...imagesDe(a), ...[...a.trucs, autre.arme].flatMap((o) => [`crime-p-${o}`, `crime-a-${o}`]), "crime-dehors", ...["manger", "salon", "biblio", "chapelle", "bains", autre.piece].map((p) => `crime-piece-${p}`), "crime-f-cloche"]);
  let nuit: HTMLCanvasElement | null = null, ouverte: HTMLCanvasElement | null = null;
  const S = a.gens.map((_, s) => new Marcheur(a.pieces, a.la[s], PLACE[s])), L = [0, 1, 2].map((i) => new Marcheur(a.pieces, 4, PLACE_L[i])), CS = a.gens.map(() => new Calque(300, 400, 0.9)), CL = [0, 1, 2].map(() => new Calque(240, 330, 0.9)), objets = [...a.objets], lum = Array(9).fill(1) as number[]; let noir = false;
  let plan: Plan = "dehors", planDe = 0, eclair = 0, prochain = 5, titre = 0, bandeau = "", bandeauDe = 0, vus = 0, qui = -1, tour = 0, F: Fouille | null = null, moment: Moment | null = null, crime: { c: Crime; de: number; stop: number; vite: number; mot: string; titre: string } | null = null, table: { passes: number[]; r: number; de: number; carte: Carte | null; vers: number; montre: number } | null = null, tampon: { s: string; de: number; or?: boolean } | null = null, pris = false, trouve: { c: Carte | null; de: number } | null = null, vise = -1, libres: number[] = [];
  const morts = new Set<number>(), hors = [false, false, false], jets: { n: [number, number]; de: number } = { n: [2, 5], de: -99 }, lignes: Ligne[] = [], bu: { s: number; n: number; de: number }[] = [], fouillees: [Set<number>, Set<number>, Set<number>] = [new Set(), new Set(), new Set()];
  const vers = (p: Plan) => ((plan = p), (planDe = j.temps), (j.ligne = p === "maison" ? 560 : 760), p === "maison" ? j.scene.pose(-420, 884) : 0), dis = (s: string) => ((bandeau = s), (bandeauDe = j.temps)), tamponne = (s: string, or = false) => (tampon = { s, de: j.temps, or });
  const nomQ = (s: number) => (s < 2 ? maj(nomDe(j, s as Qui)) : s === MARCEL ? "Marcel" : "Le Majordome"), aQ = (s: number) => (s < 2 ? `À ${nomDe(j, s as Qui)}`.replace(/^À le /, "Au ") : s === MARCEL ? "À Marcel" : "Au Majordome"), COUL = ["#ff9a3a", "#5ab0e0", "#ff7fa3", "#c9b8e6"];
  const face = (g: G, s: number, x: number, y: number, r: number, t: number, joie = 0.4) => {
    disc(g, x, y, r), plein(g, COUL[s], max(4, r * 0.08)); if (s < 2) return visage(g, j.nom(s as Qui), x, y, r * 0.92, { t, joie, rond: true }); if (s === MAJORDOME) return buste(g, SERVANT, x, y, r, t, { humeur: joie - 0.4 }, COUL[3]);
    g.save(), disc(g, x, y, r * 0.96), g.clip(), flamant(g, x - r * 0.88, y + r * 3.5, r * 0.0245, t, { vers: 1, verre: false, content: joie }), g.restore();
  };
  // --- People, small ---
  const gens = (g: G, t: number) => {
    const tous = [...S.map((m, s) => ({ m, s })), ...L.map((m, i) => ({ m, s: 10 + i }))].sort((x, y) => x.m.y - y.m.y);
    for (const { m, s } of tous) {
      const ph = m.fait / (K * m.k) / 126, va = m.allure > 0;
      if (s >= 10) { const i = s - 10; if (hors[i]) continue; CL[i].pose(g, m.x, m.y, K * m.k * 1.1, t, (q) => (i === MARCEL ? flamant(q, 0, 0, 1.42, t, { verre: false, marche: va ? 2.2 : 0, content: 0.5 }) : limier(q, ids()[i], 0, 0, 1, t, va ? course(ph, 0.35) : repos(t, i), { ombre: true })), m.a, m.vers); if (qui === i && plan === "maison") { const y = m.y - 158 - 8 * abs(sin(t * 4)); g.beginPath(), g.moveTo(m.x - 15, y), g.lineTo(m.x + 15, y), g.lineTo(m.x, y + 20), g.closePath(), plein(g, "#ffcf3f", 4); } continue; }
      if (morts.has(s)) { mare(g, m.x, m.y - 4, 52, s + 2, 0.22), g.save(), g.translate(m.x + 44, m.y - 9), g.rotate(-PI / 2 + 0.06), acteur(g, GENS[a.gens[s]], 0, 0, K, 0.4, repos(0), { mort: true, sang: 1, ombre: false }), g.restore(); continue; }
      const n = floor(t / 5 + s * 1.7) % 7; CS[s].pose(g, m.x, m.y, K * m.k, t + s * 0.013, (q) => acteur(q, GENS[a.gens[s]], 0, 0, 1, t + s * 1.7, va ? course(ph, 0.12) : n === 3 ? innocent(t) : n === 5 && s % 2 ? rire(t) : repos(t, s), { regard: [sin(t * 0.7 + s) * 0.7, 0], humeur: n === 5 ? 0.8 : 0 }), m.a, m.vers);
    }
  };
  // --- The house, whole; and the table beside it ---
  // The clock, the envelope, and everything that was asked: a picture, as long as nothing moves in it.
  const X = 1370, marge = document.createElement("canvas"); (marge.width = 460), (marge.height = 900); let margeDe = "";
  const pendule = (g: G) => {
    const H_ = min(24, heure(max(1, tour))), an = ((H_ % 12) / 12) * TAU - PI / 2; disc(g, X - 124, 106, 84), plein(g, "#5a3520", 8), disc(g, X - 124, 106, 68), plein(g, "#fff1d6", 5); for (let i = 0; i < 12; i++) { const q = (i / 12) * TAU; fil(g, ENCRE, i % 3 ? 3 : 7, X - 124 + cos(q) * 54, 106 + sin(q) * 54, X - 124 + cos(q) * 62, 106 + sin(q) * 62); } fil(g, ENCRE, 9, X - 124, 106, X - 124 + cos(an) * 34, 106 + sin(an) * 34), fil(g, "#e2394a", 5, X - 124, 106, X - 124, 56), write(g, H_ === 24 ? "Minuit" : `${H_} h`, X - 124, 216, { size: 38 });
    g.save(), g.translate(X + 96, 116), g.rotate(0.05), box(g, -112, -72, 224, 144, 8), plein(g, "#e8d3a4", 7), g.beginPath(), g.moveTo(-112, -70), g.lineTo(0, 24), g.lineTo(112, -70), (g.strokeStyle = ENCRE), (g.lineWidth = 6), g.stroke(), disc(g, 0, 22, 30), plein(g, "#c1121f", 6), write(g, "?", 0, 26, { size: 40 }), g.restore(), write(g, "La vérité", X + 96, 216, { size: 30 });
  };
  const faits = (g: G, e: number) => {
    lignes.slice(-6).reverse().forEach((l, i) => { const y = 382 + i * 86, u = i ? 1 : back(min(1, e * 3)); g.save(), g.translate(X + 460 * (1 - u), y), (g.globalAlpha = 1 - i * 0.11), box(g, -214, -37, 428, 74, 14), plein(g, "#fff1d6", 5), face(g, l.q, -178, 0, 27, 0.4), buste(g, GENS[a.gens[l.h[0]]], -112, 0, 30, 0.4, {}, "#4a2f7a"), g.save(), box(g, -72, -28, 86, 56, 8), g.save(), g.clip(); const im = image(`crime-piece-${a.pieces[l.h[1]]}`); im && g.drawImage(im, -76, -30, 94, 61), g.restore(), (g.strokeStyle = ENCRE), (g.lineWidth = 4), g.stroke(), g.restore(), arme(g, a.trucs[l.h[2]], 54, 0, 62), fil(g, ENCRE, 6, 96, 0, 128, 0), fil(g, ENCRE, 6, 118, -9, 128, 0, 118, 9); if (l.r < 0) write(g, "Rien", 169, 3, { size: 30, w: 66, rows: 1, color: "#c1121f" }); else face(g, l.r, 166, 0, 27, 0.4), g.save(), g.translate(196, 13), g.rotate(0.2), dos(g, 24, 34), g.restore(); g.restore(); });
  };
  /** The banner makes room for what is being said. */
  let range = 0;
  const outils: HTMLCanvasElement[] = [], icone = (k: (typeof a.trucs)[number]) => { const c = document.createElement("canvas"); c.width = c.height = 132; const q = c.getContext("2d")!; q.scale(1.5, 1.5), q.translate(44, 44), arme(q, k, 0, 0, 48, 0); return c; };
  const dedans = (g: G, t: number, dt: number) => {
    ouverte && g.drawImage(ouverte, 0, 0);
    for (let p = 0; p < 9; p++) lum[p] = lerp(lum[p], noir ? 0 : 1, 1 - exp(-dt * 7));
    if (libres.length) for (let p = 0; p < 9; p++) if (!libres.includes(p)) { const [x, y] = coin(p); (g.fillStyle = "rgba(14,5,32,.55)"), g.fillRect(x, y, LW, LH); }
    objets.forEach((p, o) => { const [x, y] = coin(p), n = objets.slice(0, o).filter((q) => q === p).length; g.save(), g.translate(x + LW - 38 - n * 58, y + 44), disc(g, 0, 0, 30), (g.fillStyle = "rgba(26,13,36,.72)"), g.fill(), g.rotate(0.06 * sin(t * 2 + o)), (outils[o] ??= icone(a.trucs[o])), g.drawImage(outils[o], -44, -44, 88, 88), g.restore(); });
    gens(g, t);
    for (let p = 0; p < 9; p++) {
      const [x, y] = coin(p); if (lum[p] < 0.99) (g.fillStyle = `rgba(9,4,26,${0.95 * (1 - lum[p])})`), g.fillRect(x, y, LW, LH);
      if (libres.includes(p)) (g.strokeStyle = p === vise ? "#ffcf3f" : `rgba(255,207,63,${0.55 + 0.35 * sin(t * 5)})`), (g.lineWidth = 9), box(g, x + 3, y + 3, LW - 6, LH - 6, 6), g.stroke();
      box(g, x + 8, y + 7, 26 + nomP(a, p).length * 11, 34, 9), (g.fillStyle = "rgba(26,13,36,.78)"), g.fill(), write(g, maj(nomP(a, p)), x + 20, y + 26, { size: 22, align: "left", color: "#fff1d6" });
      if (PASSAGE[p] !== undefined) g.save(), g.translate(x + (p % 3 ? LW - 26 : 26), y + LH - 24), box(g, -17, -17, 34, 34, 5), plein(g, "#241a2e", 4), [0, 1, 2].forEach((k) => fil(g, "#ffcf3f", 4, -10 + k * 5, -8 + k * 8, 11, -8 + k * 8)), g.restore();
    }
    if (lum[0] < 0.5) S.forEach((m, s) => { if (!morts.has(s) && (t * 0.4 + s * 0.31) % 1 < 0.93) for (const k of [-1, 1]) disc(g, m.x + k * 7, m.y - (GENS[a.gens[s]].grand ? 92 : 70), 6), plein(g, "#fffdf6", 0), disc(g, m.x + k * 7 + 1, m.y - (GENS[a.gens[s]].grand ? 92 : 70), 2), plein(g, ENCRE, 0); });
    const calme = t - ligneDe > 0.45, cle = `${tour}.${lignes.length}`; if (calme && cle !== margeDe) { margeDe = cle; const q = marge.getContext("2d")!; q.setTransform(1, 0, 0, 1, 0, 0), q.clearRect(0, 0, 460, 900), q.translate(-1140, 0), pendule(q), faits(q, 9); }
    calme ? g.drawImage(marge, 1140, 0) : (pendule(g), faits(g, t - ligneDe));
    if (qui >= 0) box(g, X - 214, 246, 428, 82, 18), plein(g, COUL[qui], 7), face(g, qui, X - 168, 287, 46, t), write(g, qui === MARCEL ? "Marcel joue" : aQ(qui), X + 34, 292, { size: 40, w: 306, rows: 1, color: ENCRE });
    // Two dice, across the whole house.
    const v = t - jets.de; if (v < 3) jets.n.forEach((n, i) => { const u = min(1, v / 1), r = (1 - u) * (9 + i * 3), x = lerp(-120, 470 + i * 210, smooth(u)), y = 410 - 260 * abs(cos(u * PI * 2.5)) * (1 - u); g.save(), v > 2.6 && (g.globalAlpha = (3 - v) / 0.4), de(g, x, y + i * 26, 150, u < 0.9 ? 2 + (floor(v * 14 + i) % 5) : n, r + (i ? 0.14 : -0.1)), g.restore(); });
    if (bandeau) { const u = back((t - bandeauDe) * 3); range = lerp(range, j.sono.parole ? 1 : 0, 1 - exp(-dt * 9)); const z = clamp(u, 0, 1.1) * lerp(1, 0.7, range); g.save(), g.translate(lerp(576, 300, range), 826), g.rotate(-0.015), g.scale(z, z), box(g, -400, -44, 800, 88, 16), plein(g, "#ffcf3f", 6), write(g, bandeau, 0, 4, { size: 44, w: 770, rows: 1, color: ENCRE }), g.restore(); }
  };
  let ligneDe = 0;
  // --- Round the table: who has nothing, who shows ---
  const tourTable = (g: G, t: number) => {
    if (!table || !crime) return; const T = t - table.de, l = [...table.passes, ...(table.r >= 0 ? [table.r] : [])], n = l.length; (g.fillStyle = `rgba(20,6,40,${0.5 * smooth(T / 0.3)})`), g.fillRect(0, 600, 1600, 300);
    l.forEach((s, i) => { const e = T - i * 0.75; if (e <= 0) return; const x = 800 + (i - (n - 1) / 2) * 330, k = back(min(1, e * 3)), montre = i === n - 1 && table!.r >= 0; g.save(), g.translate(x, 722), g.scale(k, k), face(g, s, 0, 0, 84, t, montre ? 0.8 : -0.1), box(g, -104, 72, 208, 46, 12), plein(g, COUL[s], 5), write(g, nomQ(s), 0, 97, { size: 30, w: 196, rows: 1, color: ENCRE }), g.restore(); if (!montre && e > 0.4) { const q = back(min(1, (e - 0.4) * 4)); g.save(), g.translate(x + 96, 658), g.rotate(-0.16), g.scale(q, q), box(g, -74, -32, 148, 64, 12), plein(g, "#fff1d6", 6), write(g, "Rien", 0, 4, { size: 44, color: "#c1121f" }), g.restore(); } });
    if (table.montre > 0) { const e = t - table.montre, x = 800 + ((n - 1) / 2) * 330; if (table.carte) abattue(g, a, table.carte, 800, 400, 330, e, t, -0.04); else { const u = smooth(e / 0.8); g.save(), g.translate(lerp(x, table.vers < 2 ? 800 : 1480, u), lerp(700, table.vers < 2 ? 380 : 160, u)), g.rotate(u * 6.4), dos(g, 170 + 110 * sin(PI * u * 0.5), 238 + 154 * sin(PI * u * 0.5)), g.restore(); } }
  };
  const scene = (g: G, t: number) => {
    if (!crime) return; const e = min((t - crime.de) * crime.vite, crime.stop); meurtre(g, crime.c, e, t), tourTable(g, t);
    if (crime.titre) box(g, 300, 20, 1000, 70, 16), plein(g, "#ffcf3f", 6), write(g, crime.titre, 800, 58, { size: 42, w: 970, rows: 1, color: ENCRE });
  };
  // --- In a row, facing forward ---
  const vuDe = [0, 0, 0, 0, 0, 0], rang = (g: G, t: number) => {
    (g.fillStyle = "#e9d9b0"), g.fillRect(0, 0, 1600, 900); for (let i = 0; i < 9; i++) fil(g, "rgba(120,80,60,.4)", 4, 0, 96 + i * 74, 1600, 96 + i * 74), write(g, `${200 - i * 20}`, 52, 80 + i * 74, { size: 30, color: "rgba(120,80,60,.75)" }); (g.fillStyle = "#7a5a8a"), g.fillRect(0, 690, 1600, 230), fil(g, ENCRE, 8, 0, 690, 1600, 690);
    a.gens.forEach((q, s) => { if (s >= vus) return; const x = 170 + s * 252, e = t - vuDe[s], P = GENS[q], m = smooth(e / 0.8); g.save(), acteur(g, P, x - 1700 * (1 - m), 716, 1.72, t + s, e < 0.8 ? course(-(1700 * (1 - m)) / 1.72 / 190 + 20, 0.5) : [repos, innocent, repos, rire, repos, innocent][s](t + s), { regard: [s < 3 ? 0.5 : -0.5, 0], humeur: [0, 0.5, -0.2, 0.7, 0.3, 0][s], sang: [0.7, 0, 0.5, 0.9, 0, 0.6][s] }), g.restore(); if (e > 0.5) write(g, maj(nomS(a, s)), x, 776, { size: 38, w: 246, rows: 1, shade: "rgba(0,0,0,.6)" }); const f = 1 - (e - 0.8) * 6; if (e > 0.8 && f > 0) (g.fillStyle = `rgba(255,255,255,${0.7 * f})`), g.fillRect(x - 126, 0, 252, 900); });
  };
  const dehors = (g: G, t: number) => { const z = 1 + 0.16 * smooth((t - planDe) / 9); (g.fillStyle = "#1c0d38"), g.fillRect(0, 0, 1600, 900), g.save(), g.translate(840, 470), g.scale(z, z), g.translate(-840, -470), nuit && g.drawImage(nuit, 0, 0), g.restore(), pluie(g, t, j.leger() ? 34 : 74); };
  const recherche = (g: G, t: number) => {
    const p = L[max(0, qui)].p, im = image(`crime-piece-${a.pieces[p]}`); im && g.drawImage(im, -40, -64, 1680, 1098), (g.fillStyle = "rgba(24,8,44,.42)"), g.fillRect(0, 0, 1600, 900); const u = back(min(1, (t - planDe) * 2)), e = trouve ? t - trouve.de : -1;
    F && (g.save(), g.translate(900, 60 + 900 * (1 - u)), F.dessine(g, 640, 780, t, false), g.restore()), qui >= 0 && qui < 2 && limier(g, ids()[qui], 470, 850, 2.1, t, F && !F.fini ? { ...repos(t), nx: 74 + 8 * sin(t * 7), ny: -44, r: 0.32, hy: -66, th: -0.12 } : { ...repos(t), nx: 34, ny: -110 }, { joie: e >= 0 ? 0.9 : 0.2 }); if (trouve) abattue(g, a, trouve.c, 800, 420, 340, e, t, -0.05); };
  // --- An envelope, and what one thinks is in it ---
  let env: { h: Hyp[]; qui: number[]; ouvre: number; juste: boolean[] } | null = null; const accusation = (g: G, t: number) => {
    (g.fillStyle = "#b8793f"), g.fillRect(0, 0, 1600, 900), (g.fillStyle = "rgba(90,45,20,.35)"); for (let i = 0; i < 120; i++) disc(g, (i * 397) % 1600, (i * 211) % 900, 5 + (i % 4), 3), g.fill(); (g.strokeStyle = "#5a3018"), (g.lineWidth = 34), g.strokeRect(0, 0, 1600, 900), eclab(g, 1490, 160, 60, 5, 1.6), eclab(g, 110, 740, 54, 8, 1.2);
    if (!env) { write(g, "J’accuse…", 800, 90, { size: 80, shade: ENCRE }); const l = joue(); l.forEach((i, r) => { const H = accuse[h.duel ? i : 0], y = l.length > 1 ? 290 + r * 320 : 460, w = l.length > 1 ? 180 : 290; face(g, i, l.length > 1 ? 380 : 190, y, 74, t, 0.1), !h.duel && face(g, 1, 190, y + 176, 74, t, 0.1); [0, 1, 2].forEach((q) => { g.save(), g.translate((l.length > 1 ? 640 : 520) + q * (w + 70), y), g.rotate((q - 1) * 0.04 + 0.008 * sin(t * 2 + q)), h.duel || H[q] < 0 ? dos(g, w, w * 1.4) : carte(g, a, LISTES[q] + H[q], w, t), g.restore(); }), (signe[i] || (!h.duel && signe[0] && signe[1])) && (g.save(), g.translate(1330, y), g.rotate(-0.14), box(g, -130, -44, 260, 88, 12), plein(g, "#5fd08a", 6), write(g, "Signé", 0, 5, { size: 56, color: ENCRE }), g.restore()); }); return; }
    const E = env, T = t - planDe, N = E.h.length, o = E.ouvre ? t - E.ouvre : -1; E.h.forEach((H, r) => { const y = N > 1 ? 172 + r * (580 / (N - 1)) : 470, w = N > 1 ? (N > 2 ? 138 : 170) : 226, X0 = N > 1 ? 460 : 372; face(g, E.qui[r], N > 1 ? 250 : 140, y, N > 1 ? 70 : 90, t, o > 0 ? (E.juste[r] ? 1 : -0.7) : 0.1), H.forEach((x, q) => abattue(g, a, h.duel && o < 0 ? null : LISTES[q] + x, X0 + q * (w + 26), y, w, T - r * 0.2 - q * 0.15, t, 0)); if (o > 1.1 + r * 0.7) { const k = back(min(1, (o - 1.1 - r * 0.7) * 4)); g.save(), g.translate(X0 + (w + 26), y), g.rotate(-0.12), g.scale(k, k), box(g, -170, -54, 340, 108, 16), plein(g, E.juste[r] ? "#5fd08a" : "#c1121f", 8), write(g, E.juste[r] ? "Exact" : "Faux", 0, 6, { size: 84, color: E.juste[r] ? ENCRE : "#fff" }), g.restore(); } });
    const ou = o > 0 ? smooth(o / 0.5) : 0; g.save(), g.translate(1262, 470 + 6 * sin(t * 2)), g.rotate(0.05), g.scale(1.9, 1.9), box(g, -112, -72, 224, 144, 8), plein(g, "#e8d3a4", 5), o > 0.4 && [0, 1, 2].forEach((q) => { g.save(), g.translate((q - 1) * 62, -60 - 34 * clamp((o - 0.4) * 3)), g.rotate((q - 1) * 0.14), g.beginPath(), g.rect(-60, -130, 120, 130), dos(g, 66, 92), g.restore(); }), box(g, -112, -30, 224, 102, 8), plein(g, "#e8d3a4", 5), g.beginPath(), g.moveTo(-112, -70 + 0), g.lineTo(0, lerp(24, -140, ou)), g.lineTo(112, -70), ou > 0.5 ? ((g.strokeStyle = ENCRE), (g.lineWidth = 5), g.stroke()) : plein(g, "#dcc490", 5), ou < 0.4 && (disc(g, 0, 20, 26), plein(g, "#c1121f", 5), write(g, "?", 0, 23, { size: 34 })), g.restore();
  };
  const decor = (g: G) => {
    const t = j.temps, dt = pas(); S.forEach((m, s) => !morts.has(s) && m.step(dt)), L.forEach((m) => m.step(dt)), F?.suit(dt), (eclair = max(0, eclair - dt * 2.4));
    if ((prochain -= dt) < 0) (prochain = 12 + random() * 14), (eclair = 1), j.sono.jouer("tonnerre", { vol: 0.2, rate: 0.85 + random() * 0.3, apres: 0.5 });
    g.save();
    if (plan === "dehors") dehors(g, t); else if (plan === "corps") decouverte(g, a, t - planDe, t); else if (plan === "rang") rang(g, t); else if (plan === "fouille") recherche(g, t); else if (plan === "crime") scene(g, t); else if (plan === "accuse") accusation(g, t); else if (plan === "fin") adieu(g, a, pris, t - planDe, t, j.invite > 0.12);
    else if (plan === "ev" && moment) { moment.e = t - evDe, moment.t = t, evenement(g, moment); const u = clamp(back((t - planDe) * 3), 0, 1.1) * smooth((2.2 - (t - planDe)) / 0.3); if (u > 0) g.save(), g.translate(800, 96), g.rotate(-0.03), g.scale(u, u), box(g, -330, -58, 660, 116, 18), plein(g, "#c1121f", 8), write(g, NOM_EV[moment.k], 0, 6, { size: 72, w: 620, rows: 1, color: "#fff1d6" }), g.restore(); }
    else dedans(g, t, dt);
    g.restore(); if (eclair > 0.02 && (plan === "dehors" || plan === "maison" || plan === "corps")) (g.fillStyle = `rgba(226,214,255,${(plan === "dehors" ? 0.5 : 0.2) * eclair * (sin(eclair * 40) > -0.3 ? 1 : 0.3)})`), g.fillRect(0, 0, 1600, 900);
    if (tampon) { const u = t - tampon.de, k = lerp(2.4, 1, smooth(u / 0.14)), f = smooth((1.9 - u) / 0.3); if (f > 0) g.save(), (g.globalAlpha = f * clamp(u * 9)), g.translate(800, 300), g.rotate(-0.1), g.scale(k, k), box(g, -360, -92, 720, 184, 20), plein(g, tampon.or ? "#ffcf3f" : "#c1121f", 10), write(g, tampon.s, 0, 8, { size: 118, w: 680, rows: 1, color: tampon.or ? ENCRE : "#fff" }), g.restore(); }
    // What has just been drunk, and by whom.
    bu.filter((q) => t - q.de < 2.4).forEach((q, i) => { const u = t - q.de, k = back(min(1, u * 3)) * smooth((2.4 - u) / 0.3), x = 1390 - i * 330; g.save(), g.translate(x, 150), g.scale(k, k), box(g, -150, -46, 300, 92, 46), plein(g, "#fff1d6", 7), face(g, q.s, -104, 0, 54, t, -0.4), write(g, `${q.n} ${unite(a.mode, q.n)}`, 46, 4, { size: 38, w: 190, rows: 1, color: ENCRE }), g.restore(); });
  };
  let evDe = 0;
  j.tableau((g) => { const t = j.temps; if (titre > 0) { const u = smooth((t - titre) / 0.6) * smooth((titre + 5.4 - t) / 0.5); if (u > 0) g.save(), (g.globalAlpha = u), g.translate(800, 700), g.rotate(-0.03), box(g, -470, -92, 940, 184, 20), plein(g, "#c1121f", 9), write(g, `Affaire n° ${a.no}`, 0, -44, { size: 46, color: "#ffcf3f" }), write(g, TITRES[a.recit], 0, 30, { size: 86, w: 880, rows: 1, color: "#fff1d6" }), g.restore(); } });
  j.scene.piece = decor, (j.seuls = true), j.marcel.habille("enquete"), j.scene.pose(-420, 884, 0.36), (j.montreTetes = false), h.fond(null);
  // --- What is known, and by whom ---
  const commun = h.duel ? null : new Carnet(a, [0, 1]), C = [commun ?? new Carnet(a, [0]), commun ?? new Carnet(a, [1]), new Carnet(a, [MARCEL])], sues = [new Set(a.mains[0]), new Set(a.mains[1]), new Set(a.mains[MARCEL])], montrees = new Map<string, Carte[]>();
  if (!h.duel) for (const i of DEUX) for (const c of a.mains[i ? 0 : 1]) sues[i].add(c);
  const eux = (i: number) => (h.duel || i === MARCEL ? [i] : [0, 1]), sait = (i: number, c: Carte, ou: number | null) => { for (const k of eux(i)) sues[k].add(c); ou === null ? C[i].hors(c) : C[i].vu(c, ou); }, ou = (c: Carte) => { const s = a.mains.findIndex((m) => m.includes(c)); return s >= 0 ? s : a.mains.length; }, tousSavent = (c: Carte) => [0, 1, MARCEL].forEach((i) => sait(i, c, ou(c)));
  const accuse: [Hyp, Hyp] = [[-1, -1, -1], [-1, -1, -1]], signe = [false, false], main = (i: Qui) => (h.duel ? a.mains[i] : [...a.mains[0], ...a.mains[1]]);
  const pub = { no: a.no, mode: a.mode, gens: a.gens, pieces: a.pieces, trucs: a.trucs };
  let ph: [string, string] = ["regarde", "regarde"], mot: [string, string] = ["", ""], peut: string[] = [], choix: [Carte[], Carte[]] = [[], []], montre: [string, string] = ["", ""], de_: [string, string] = ["", ""], saute = [false, false], geste = "", sort = 0, hyp: number[] = [-1, 0, -1], indices: string[] = [];
  const vue = (i: Qui): Vue => ({ t: "enquete", ph: ph[i] as "regarde", a: pub, moi: i, mot: mot[i], duel: h.duel, qui, tour, tours: TOURS, peut, ici: L[i].p, la: L.map((m) => m.p), libres, fouilles: [...fouillees[h.duel ? i : 0]], dessin: F ? F.cle : "", main: main(i), sues: [...sues[i]], morts: [...morts], choix: choix[i], carte: montre[i], de: de_[i], h: hyp, acc: accuse[h.duel ? i : 0], signe: signe[i], hors: [...hors], lignes: lignes.map((l) => ({ ...l, c: l.c && eux(l.q).includes(i) ? l.c : "" })), indices, ev: moment?.k ?? "", geste, sort });
  const envoie = (i?: Qui) => (i === undefined ? DEUX : [i]).forEach((k) => j.change(k, vue(k))), neuf = (p: string, i?: Qui) => (i === undefined ? DEUX : [i]).forEach((k) => ((ph[k] = p), j.montre(k, vue(k)))), autre_ = (i: Qui): Qui => (i ? 0 : 1), regarde = (s = "", l: readonly Qui[] = DEUX) => l.forEach((i) => ((mot[i] = s), neuf("regarde", i)));
  j.temoin = () => ({ jeu: "enquete", ph, tour, qui, a, plan, hors, accuse, duel: h.duel, lignes, peut, libres, sues: sues.map((s) => [...s]), ev: moment?.k ?? "", geste, morts: [...morts], fouille: F && { e: F.e, piece: F.piece, genre: F.genre, u: F.u, fini: F.fini } });
  type Rep = Extract<Reponse, { r: "enquete" }>;
  let recu: ((i: Qui, r: Rep) => void) | null = null;
  j.ecoute = (i, r) => { if (r.r !== "enquete") return; if (r.a === "passe") (saute[i] = true), saute[0] && saute[1] ? j.sono.tais() : j.signe(i, "oui"); else recu?.(i, r); };
  const passe = () => (saute = [false, false]), assez = () => saute[0] && saute[1], attend = (s: number) => j.jusqua(assez, s), dire = async (o: string, hum?: Parameters<Jeu["dire"]>[1], ges?: Parameters<Jeu["dire"]>[2]) => { if (!assez()) await j.dire(o.includes(".") ? o : j.une(o as Occasion), hum, ges); };
  const glisse = (o: string) => void (j.sono.parole || j.dire(o.includes(".") ? o : j.une(o as Occasion), "doute").catch(() => 0)), son = (s: Son, vol = 0.7, rate = 1, apres = 0) => j.sono.jouer(s, { vol, rate, apres }), toc = () => DEUX.forEach((i) => j.signe(i, "toc"));
  /** On the spot: no bill at the end for these. */
  const boit = (s: number, n: number) => { if (n <= 0) return; bu.push({ s, n, de: j.temps }), son(nuage ? "bouffee" : "gorgee", 0.7), s < 2 && (h.bu(s as Qui, n), j.signe(s as Qui, "toc")); };
  let ardoise = 0; const petite = (s: number) => { if (nuage && ardoise++ % 2) return; if (s < 2 && !h.duel) DEUX.forEach((i) => boit(i, 1)); else boit(s, 1); };
  /** Waits for one answer from that phone. */
  const attends = async <T,>(i: Qui, p: string, s: number, lit: (r: Rep) => T | undefined, defaut: () => T): Promise<T> => { let v: T | undefined; recu = (k, r) => { if (k === i && v === undefined) v = lit(r); }; neuf(p, i), j.signe(i, "toc"), j.compte(s, true), await j.jusqua(() => v !== undefined, s), j.compte(null), (recu = null); return v === undefined ? defaut() : v; };
  // --- 1. The storm; what is left of him; who was there ---
  regarde("Regardez le mur."), passe(), await Promise.race([pret_, new Promise((r) => setTimeout(r, 6000))]);
  (nuit = facade()), (ouverte = maison(a.pieces)), vers("dehors"), (eclair = 1), (prochain = 14), son("tonnerre", 0.8), (titre = j.temps), h.fond("manoir"), await attend(1.2), await dire("enq_debut", "doute", "montre"), await attend(0.5);
  (titre = 0), vers("corps"), await attend(VOIT - 0.05), son("eclabousse", 0.8), son("cri_manoir", 0.5), (j.scene.secousse = 0.4), toc(), await attend(1), await dire(`enq_recit.${["chantage", "testament", "masques", "fiancailles", "chasse", "seance", "encheres", "recital", "anniversaire", "orage"].indexOf(a.recit)}`, "choc", "secoue"), await attend(0.6);
  vers("rang"), regarde("Retenez les têtes."); const rang_ = dire("enq_rang", "fier", "montre"); for (let s = 0; s < 6; s++) (vus = s + 1), (vuDe[s] = j.temps), son("photo", 0.3, 1 + s * 0.05, 0.8), await attend(0.5); await rang_, await attend(1);
  tour = 1, vers("maison"), L.forEach((m, i) => m.pose(4, PLACE_L[i])), regarde("");
  if (!kept("soiree.manoir.regle3")) await dire("enq_regle.0", "fier", "montre"), await dire("enq_regle.1", "fier"), keep("soiree.manoir.regle3", "1");
  // --- 2. Somebody, somewhere, with something ---
  let nHyp = 0; const armesVues = new Set<number>(), bruite = async (o: Arme, de = 0, jusqu = 99, v = 1) => { for (const [q, s, r] of BRUITAGE[o]) if (q >= de && q < jusqu) son(s as Son, 0.85, r ?? 1, (q - de) / v); };
  /** Plays it up to the blow and a little beyond, or to the end. */
  const joueCrime = async (c: Crime, titre_: string, court: boolean) => {
    const de0 = court ? COUP - 1.5 : 0, v = 1; crime = { c, de: j.temps - de0 / v, stop: 1e9, vite: v, mot: "", titre: titre_ }, vers("crime"), h.fond("valse"); if (!court) [0.3, 0.8, 1.3].forEach((q, i) => son(i % 2 ? "pas_b" : "pas_a", 0.4, 0.9, q));
    await attend((COUP - de0) / v), son("tranche", 0.5), (j.scene.secousse = 0.7), toc(), void bruite(c.arme);
  };
  const suppose = async (q: number, H: Hyp): Promise<boolean> => {
    const [s, p, o] = H, n = nHyp++, vu = armesVues.has(o); armesVues.add(o), S[s].pose(p, PLACE[s]), (objets[o] = p), passe(), regarde(`${maj(nomS(a, s))}, ${nomP(a, p)}, ${nomT(a, o)} ?`);
    const T = `${maj(nomS(a, s))}, ${nomP(a, p)}, ${nomT(a, o)} ?`, court = vu || q === MARCEL; if (q === MARCEL) glisse("enq_hyp"); await joueCrime({ qui: GENS[a.gens[s]], victime: V, piece: a.pieces[p], arme: a.trucs[o], n: n * 3 + a.no }, T, court), await attend(court ? 1.7 : 2.9);
    // Round the table.
    const r = repond(a, q, H), cr = crime!; cr.stop = (j.temps - cr.de) * cr.vite, (table = { passes: r.passes, r: r.qui, de: j.temps, carte: null, vers: q, montre: 0 }); let c: Carte | null = null; for (const _ of r.passes) son("tape", 0.5, 0.8), await j.attendre(0.75); await j.attendre(0.7);
    [0, 1, MARCEL].forEach((i) => (h.duel ? i !== q : i === MARCEL ? q !== MARCEL : q === MARCEL) && C[i].entend(r, H)), q < 2 && C[q].entend(r, H);
    if (r.qui >= 0) {
      const cleM = `${r.qui}>${h.duel ? q : q === MARCEL ? 2 : 0}`, deja = montrees.get(cleM) ?? [], d = () => montree(r.cartes, deja);
      if (r.qui < 2) { const i = r.qui as Qui; choix[i] = r.cartes, (mot[i] = q === MARCEL ? "Marcel" : nomDe(j, q as Qui)), glisse("enq_doit"), (c = await attends(i, "montre", 25, (x) => (x.a === "montre" && typeof x.c === "string" && r.cartes.includes(x.c) ? x.c : undefined), d)), (choix[i] = []), regarde(T, [i]); }
      else await j.attendre(0.5), (c = d());
      montrees.set(cleM, [...deja, c]), (table.montre = j.temps), son("carte", 0.8), sait(q, c, r.qui); if (!h.duel && q < 2) table.carte = c;
      if (q < 2) { for (const i of eux(q) as Qui[]) (montre[i] = c), (de_[i] = nomQ(r.qui)), neuf("carte", i), j.signe(i, "toc"); }
      // For a sip, one may know what kind of card went by.
      const e = h.duel ? DEUX.find((i) => i !== q && i !== r.qui && !hors[i]) : undefined; if (e !== undefined) { mot[e] = nomQ(r.qui); let paye = false; recu = (i, x) => { if (i === e && x.a === "ev" && !paye) (paye = true), boit(e, 1), (montre[e] = c![0]), envoie(e); }; neuf("espion", e); }
      await j.attendre(q < 2 ? 2.2 : 1.2); tamponne("Faux"), son("tampon", 0.9), (j.scene.secousse = 0.3), await j.attendre(0.6), petite(q), q < 2 && random() < 0.6 && glisse("enq_refute"), await j.attendre(e !== undefined ? 2.6 : 1.4), (recu = null);
    } else {
      // Nobody can say otherwise. The scene goes on.
      if (r.passes.length) await j.attendre(0.3); table = null; const reste = min(cr.stop, DUREE); (cr.de = j.temps - reste / cr.vite), (cr.stop = 1e9), tamponne("Personne…", true), son("suspense_coup", 0.8), h.duel || q === MARCEL ? [0, 1, MARCEL].filter((i) => i !== q && !hors[i] && (h.duel || i < 2)).forEach((i) => boit(i, nuage ? 1 : 2)) : boit(MARCEL, nuage ? 1 : 2), await j.jusqua(() => assez() || (j.temps - cr.de) * cr.vite > DUREE - 0.4, 9), glisse("enq_passe"), await j.attendre(1.2);
    }
    lignes.push({ q, h: H, p: r.passes, r: r.qui, c: c ?? "" }), (ligneDe = j.temps), (table = null), (crime = null), DEUX.forEach((i) => (montre[i] = "")), vers("maison"), h.fond("manoir"), regarde(""); return r.qui < 0;
  };
  // --- 3. What happens in the meantime ---
  const evs = moins("evs", EVS, EVS.length); let evTour = 0, gagnant = -1;
  const arrive = async (i: number) => {
    evTour = tour; const cachees = () => a.cachees.filter((q) => !fouillees[0].has(q.p) || (h.duel && !fouillees[1].has(q.p))), vivant = a.gens.map((_, s) => s).filter((s) => !morts.has(s)), connues = new Set([...sues[0]].filter((c) => sues[1].has(c)));
    const possible = (k: Ev) => (k === "poison" ? !morts.has(a.morts[1]) && tour > 1 : k === "monteplats" ? cachees().length > 0 : k === "aveu" ? !!innocente(a, connues, "s") : k === "sieste" ? !hors[MARCEL] : k === "portrait" || k === "rodeur" || k === "telephone" || k === "placard" ? i < 2 : true);
    const k = evs.find(possible); if (!k) return; evs.splice(evs.indexOf(k), 1), retient("evs", [k]);
    const q = (i < 2 ? i : random() < 0.5 ? 0 : 1) as Qui, inno = (l?: "s" | "p" | "o") => innocente(a, connues, l)!, M: Moment = (moment = { a, k, e: 0, t: 0, qui: q, ids: ids(), piece: L[q].p, cartes: [], s: vivant.find((s) => s !== a.vrai[0]) ?? 0, sort: [0, 0], de: 0, tenu: 0, oui: false, ici: [...morts] }); (geste = ""), (sort = 0), (evDe = j.temps), vers("ev"), regarde(NOM_EV[k]), passe(), son("alarme", 0.2), toc();
    const E = () => j.temps - evDe, dit = dire(`enq_ev.${EVS.indexOf(k)}`, "choc", "montre"), secret = (i_: Qui, c: Carte, d: string) => eux(i_).forEach((x) => { sait(x, c, ou(c)), (montre[x as Qui] = c), (de_[x as Qui] = d), neuf("carte", x as Qui), j.signe(x as Qui, "toc"); }), fini = async (s: number) => { await dit, await j.jusqua(() => E() > s, s); };
    if (k === "majordome") { M.cartes = [montree(a.mains[MARCEL], [])], son("plateau", 0.8, 1, 1.2), await attend(2.5), tousSavent(M.cartes[0]), await fini(TEMPS[k]); }
    else if (k === "telephone") {
      for (let z = 0; z < 3; z++) son("telephone_vieux", 0.6, 1, z * 1.9); geste = "choix"; const oui = await attends(q, "ev", 9, (r) => (r.a === "ev" ? r.c === "oui" : undefined), () => false); geste = ""; if (oui) (M.oui = true), (M.de = E()), regarde(NOM_EV[k]), boit(q, 1), son("decroche", 0.7), await j.attendre(1.5), son("arrache", 0.5), await j.attendre(0.5), secret(q, inno(), "Au téléphone"), await j.attendre(3); else await j.attendre(0.6); await dit;
    } else if (k === "lettre" || k === "chien" || k === "police") { M.cartes = [inno(k === "chien" ? "o" : k === "police" ? "p" : undefined) ?? inno()], k === "chien" ? son("aboie", 0.8, 1, 0.2) : k === "police" ? (son("tranche", 0.9, 1, 2.5), son("tete_roule", 0.7, 1, 3)) : son("papier", 0.6); await j.attendre(R), tousSavent(M.cartes[0]), await fini(TEMPS[k]); }
    else if (k === "placard") { M.cartes = [inno()], son("grince", 0.7, 1, 0.9), son("corps_tombe", 0.9, 1, 1.5), await j.attendre(1.4), (j.scene.secousse = 0.6), await j.attendre(R - 1.2), secret(q, M.cartes[0], "Dans sa main"), await fini(TEMPS[k] + 0.6); }
    else if (k === "silhouettes" || k === "seance" || k === "miroir") { M.cartes = parmi(a, k === "silhouettes" ? 0 : k === "seance" ? 1 : 2), k === "silhouettes" ? [0.8, 1.5, 2.6, 3.4].forEach((d) => son("tonnerre", 0.4, 1 + d * 0.1, d)) : son(k === "seance" ? "murmures" : "essuie", 0.6, 1, 1), await j.attendre(5); [0, 1, MARCEL].forEach((x) => { C[x].parmi(M.cartes); }), (indices = [...indices, `${NOM_EV[k]} : ${M.cartes.map((c) => nomC(a, c)).join(", ")}.`]), envoie(), await fini(TEMPS[k] + 1); }
    else if (k === "echange") {
      const l = h.duel ? [0, 1, 2] : [0, 2], suivant = (s: number) => l[(l.indexOf(s) + 1) % l.length], dons = new Map<number, Carte>([[MARCEL, montree(a.mains[MARCEL], montrees.get("2>0") ?? [])]]), J_: readonly Qui[] = h.duel ? DEUX : [0]; J_.forEach((x) => (choix[x] = main(x))), (geste = "donne"), (recu = (x, r) => { if (r.a === "montre" && typeof r.c === "string" && J_.includes(x) && choix[x].includes(r.c)) dons.set(x, r.c), (choix[x] = []), regarde("Faites passer.", [x]); }), J_.forEach((x) => ((mot[x] = nomQ(suivant(x))), neuf("montre", x))), j.compte(20, true), await j.jusqua(() => J_.every((x) => dons.has(x)), 20), j.compte(null), (recu = null); J_.forEach((x) => { dons.has(x) || dons.set(x, montree(main(x), [])), (choix[x] = []); });
      (M.oui = true), (M.de = E()), son("carte", 0.8), await j.attendre(1.2), l.forEach((s) => { const v = suivant(s), c = dons.get(s)!; v < 2 ? secret(v as Qui, c, nomQ(s)) : sait(v, c, ou(c)); }), await dit, await j.attendre(3), (geste = "");
    } else if (k === "sieste") {
      // His eyes open without a warning; well, hardly any.
      (M.sort = [0, 0]), await dit, son("ronfle", 0.6); let tient = false; geste = "tiens"; recu = (x, r) => { if (x === q && r.a === "ev") tient = r.c === "1"; }; neuf("ev", q), j.signe(q, "toc"); let reveil = j.temps + 1.6 + random() * 2, ouvert = 0, av = j.temps; const fin = j.temps + 24;
      while (j.temps < fin && M.tenu < 1 && !M.sort[q]) { await j.attendre(0.05); const n = j.temps, d = n - av; av = n; if (!ouvert) { if (tient) M.tenu = min(1, M.tenu + d / 4.2); if (n > reveil - 0.5 && geste === "tiens") (geste = "attention"), envoie(q), son("ronfle_coupe", 0.6); if (n > reveil) (ouvert = n), (M.de = E()), (geste = "fige"), envoie(q), son("bouh", 0.4); } else { if (tient && n - ouvert > 0.45) M.sort[q] = 2; if (n - ouvert > 1.5) (ouvert = 0), (M.de = 0), (reveil = n + 1.4 + random() * 2.4), (geste = "tiens"), envoie(q); } }
      (geste = ""), (recu = null); if (M.tenu >= 1) { M.sort[q] = 1; const n = a.mains[MARCEL].find((x) => !sues[q].has(x)) ?? a.mains[MARCEL][0]; son("carte", 0.8), secret(q, n, "Sous l’aile de Marcel"), await j.attendre(3); } else regarde("Raté.", [q]), glisse("enq_touche"), boit(q, nuage ? 1 : 2), await j.attendre(2);
    } else if (k === "rodeur") {
      await dit, (geste = "pose"); let pose = false, raté = false; recu = (x, r) => { if (x !== q || r.a !== "ev") return; if (r.c === "1") pose = true; else if (pose || r.c === "bouge") raté = true; }; neuf("ev", q), j.signe(q, "toc"), son("ombre_entre", 0.9), await j.jusqua(() => pose, 4); if (!pose) raté = true; else (geste = "fige"), envoie(q), await j.jusqua(() => raté, 3.6 + random() * 1.6);
      (M.sort[q] = raté ? 2 : 1), (M.de = E()), (geste = ""), (recu = null), regarde(raté ? "Trop tard." : "Parti.", [q]); if (raté) son("coup_lame", 0.95), (j.scene.secousse = 0.8), toc(), boit(q, nuage ? 1 : 2), glisse("enq_touche"); else glisse("enq_ouf"), secret(q, inno(), "Ce qu’il a laissé tomber"); await j.attendre(3);
    } else if (k === "lustre") {
      await dit, (geste = "attends"); const t_: [number, number] = [0, 0]; let tombe = 0; recu = (x, r) => { if (r.a === "ev" && !t_[x]) t_[x] = j.temps; }; neuf("ev"), son("corde_grince", 0.6), await j.attendre(1.6 + random() * 3), (M.de = E()), (tombe = j.temps), (geste = "saute"), envoie(), toc(), son("corde_lache", 0.8), await j.jusqua(() => !!t_[0] && !!t_[1], 0.85); DEUX.forEach((x) => (M.sort[x] = t_[x] > tombe && t_[x] < tombe + 0.85 ? 1 : 2)), (recu = null), await j.jusqua(() => j.temps > tombe + 0.42, 1), son("lustre_tombe", 1), (j.scene.secousse = 0.9), (geste = ""), DEUX.forEach((x) => regarde(M.sort[x] > 1 ? "Aplati." : "Sauvé.", [x])), await j.attendre(1), DEUX.forEach((x) => M.sort[x] > 1 && boit(x, nuage ? 1 : 2)), await j.attendre(2.2);
    } else if (k === "poison") { (M.s = a.morts[1]), (M.cartes = [`s${M.s}`]), son("gonfle", 0.7, 1, 2), await j.attendre(4), son("explose_chair", 1), (j.scene.secousse = 0.9), toc(), await j.attendre(1), morts.add(M.s), S[M.s].pose(L[q].p, 0.72), tousSavent(M.cartes[0]), await fini(TEMPS[k]); }
    else if (k === "aveu") { const c = inno("s"); (M.s = +c[1]), (M.cartes = [c]), son("sanglots", 0.6, 1, 0.6), await j.attendre(R + 0.6), tousSavent(c), await fini(TEMPS[k]); }
    else if (k === "monteplats") { const l = cachees(); (M.cartes = l.map((x) => `p${x.p}`)), son("monte_plats", 0.8), son("cloche", 0.7, 1, 1.8), await j.attendre(3.4), (indices = [...indices, `Il reste une carte cachée ici : ${l.map((x) => nomP(a, x.p)).join(", ")}.`]), envoie(), await fini(TEMPS[k]); }
    else { son("grince", 0.7, 1, 1.4), son("arrache", 0.6, 1, 2.2), await j.attendre(2.6); const p = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8].filter((x) => x !== L[q].p && !fouillees[h.duel ? q : 0].has(x)))[0] ?? 4; L[q].pose(p, PLACE_L[q]), (enleve = q), await fini(TEMPS[k]); }
    (moment = null), (geste = ""), DEUX.forEach((x) => (montre[x] = "")), vers("maison"), regarde("");
  };
  let enleve = -1;
  // --- 4. The envelope ---
  const fin = () => gagnant >= 0, joue = () => (h.duel ? DEUX.filter((i) => accusent.includes(i)) : [0 as Qui]); let accusent: number[] = [], vies = 2;
  const ouvre = async (l: { q: number; h: Hyp }[]): Promise<boolean[]> => {
    const juste = l.map((x) => x.h.every((v, q) => v === a.vrai[q])); (env = { h: l.map((x) => x.h), qui: l.map((x) => x.q), ouvre: 0, juste }), vers("accuse"), regarde("L’enveloppe."), h.fond("suspense"), await dire("enq_enveloppe", "doute", "montre"), await j.attendre(1), (env.ouvre = j.temps), son("papier", 0.9), await j.attendre(1.2); for (const x of juste) son(x ? "gagne" : "craque", 0.8), toc(), await j.attendre(0.8); await j.attendre(0.8); return juste;
  };
  /** Three names, in secret or by both hands. */
  const formule = async (l: Qui[], s: number) => {
    (accusent = l), (env = null), l.forEach((i) => ((signe[i] = false), (accuse[h.duel ? i : 0] = LISTES.map((x) => { const r = C[i].reste(x).filter((c) => !sues[i].has(c)); return h.duel ? -1 : r.length === 1 ? +r[0][1] : -1; }) as Hyp))), h.duel || (signe[0] = signe[1] = false), vers("accuse"), j.compte(s), regarde("", DEUX.filter((i) => h.duel && !l.includes(i))), (recu = (i, r) => {
      if (h.duel && !l.includes(i)) return; const H = accuse[h.duel ? i : 0]; if (r.a === "choisit" && Array.isArray(r.h) && r.h.length === 2 && [0, 1, 2].includes(r.h[0]) && r.h[1] >= 0 && r.h[1] < [6, 9, 6][r.h[0]]) { if (h.duel && signe[i]) return; (H[r.h[0]] = r.h[1] | 0), h.duel ? 0 : (signe[0] = signe[1] = false), son("pose", 0.5, 0.9 + 0.1 * r.h[0]), envoie(); }
      else if (r.a === "signe" && H.every((x) => x >= 0)) (signe[i] = !signe[i]), son("tape", 0.6), envoie(); else if (r.a === "fin" && peut.includes("fin")) (renonce = true);
    }); let renonce = false; const qui_ = h.duel ? l : DEUX; qui_.forEach((i) => neuf("accuse", i)), await j.jusqua(() => renonce || qui_.every((i) => signe[i]), s), j.compte(null), (recu = null); return !renonce;
  }, complete = (H: Hyp, i: number): Hyp => { const d = devine(C[i]); return H.map((x, q) => (x >= 0 ? x : d[q])) as Hyp; };
  const accuseMaintenant = async (i: Qui) => {
    peut = ["fin"]; const ok = await formule(h.duel ? [i] : [0], 60), H = accuse[h.duel ? i : 0]; peut = []; if (!ok || H.some((x) => x < 0)) return void (vers("maison"), regarde(""));
    const [juste] = await ouvre([{ q: i, h: [...H] as Hyp }]); if (juste) return void (gagnant = i); h.fond("manoir"), await dire("enq_elimine", "doute", "secoue"); (h.duel ? [i] : DEUX).forEach((x) => boit(x, nuage ? 2 : 4)); if (h.duel) hors[i] = true; else if (!--vies) (hors[0] = hors[1] = true); await j.attendre(1.6), (env = null), vers("maison"), regarde("");
  };
  // --- 5. Turn after turn, until midnight ---
  const va = async (i: number, p: number) => { L[i].va(p, PLACE_L[i], 1.9), [0, 0.35, 0.7].forEach((d, k) => son(k % 2 ? "pas_b" : "pas_a", 0.4, 1, d)), await j.jusqua(() => L[i].arrive, 4), await j.attendre(0.25); }, jette = async (): Promise<number[]> => { (jets.n = lance()), (jets.de = j.temps), son("des_roulent", 0.8), await j.attendre(1.5); return jets.n; };
  const tourDe = async (i: Qui) => {
    (qui = i), (hyp = [-1, 0, -1]), dis(h.duel ? aQ(i) : `${aQ(i)}, avec ${nomDe(j, autre_(i))}`), regarde(""), (peut = ["des", ...(PASSAGE[L[i].p] !== undefined ? ["passage"] : []), ...(enleve === i ? ["reste"] : []), "accuse"]); enleve = -1;
    let quoi = await attends(i, "tour", 45, (r) => (peut.includes(r.a) ? r.a : undefined), () => "des" as Rep["a"]); peut = []; regarde("", [i]);
    if (quoi === "accuse") { await accuseMaintenant(i); if (fin() || hors[i]) return; (qui = i), (quoi = "des"); }
    if (quoi === "passage") { const p = PASSAGE[L[i].p]; son("grince", 0.7), dis("Passage secret"), await j.attendre(0.5), L[i].pose(p, PLACE_L[i]), await j.attendre(0.5); }
    else if (quoi === "des") {
      const d = await jette(); if ((d.includes(1) || (i === 1 && evTour < tour)) && !fin()) { await j.attendre(0.6), await arrive(i), (qui = i); }
      if ((enleve as number) !== i) { (libres = atteint(L[i].p, portee(d))), dis(`${nomQ(i)} : ${portee(d)} pièce${portee(d) > 1 ? "s" : ""}`); const p = await attends(i, "ou", 40, (r) => (r.a === "va" && typeof r.c === "string" && libres.includes(+r.c) ? +r.c : undefined), () => shuffle(libres)[0]); vise = p, son("pose", 0.6), regarde("", [i]), await j.attendre(0.3), (libres = []), (vise = -1), envoie(), await va(i, p); } enleve = -1;
    }
    // What is hidden there, if anything is.
    const p = L[i].p, x = a.cachees.find((q) => q.p === p), F_ = fouillees[h.duel ? i : 0];
    if (!F_.has(p)) {
      F_.add(p); if (x) {
        (F = new Fouille(pub, p, shuffle(MORCEAUX)[0])), (trouve = null), vers("fouille"), regarde("Regardez le mur.", [autre_(i)]); let ok = false; recu = (k, r) => { if (k !== i || !F) return; if (r.a === "geste" && Array.isArray(r.h)) { F.recoit(r.h); const b = typeof r.c === "string" ? BRUITS_F[r.c] : null; b && j.sono.jouer(b[0], { vol: b[1], rate: (b[2] ?? 1) * (0.92 + random() * 0.16) }); } else if (r.a === "trouve") ok = true; };
        neuf("fouille", i), j.signe(i, "toc"), j.compte(45, true), await j.jusqua(() => ok, 45), j.compte(null), (recu = null), (trouve = { c: h.duel ? null : x.c, de: j.temps }), son("revele", 0.8), son("eclabousse", 0.5), eux(i).forEach((k) => { sait(k, x.c, a.mains.length), (montre[k as Qui] = x.c), (de_[k as Qui] = maj(nomP(a, p))), neuf("carte", k as Qui); }), random() < 0.7 && glisse("enq_trouve"), await j.attendre(3.2), (F = null), (trouve = null), DEUX.forEach((k) => (montre[k] = "")), vers("maison"), regarde("");
      } else son("grince", 0.4), dis(`Rien à trouver ${dansP(a, p)}`), await j.attendre(1.2);
    }
    hyp = [-1, p, -1], dis(`${maj(nomP(a, p))} : qui, avec quoi ?`); const H = await attends(i, "qui", 60, (r) => (r.a === "demande" && Array.isArray(r.h) && r.h.length === 2 && [r.h[0], r.h[1]].every((q) => Number.isInteger(q) && q >= 0 && q < 6) ? ([r.h[0], p, r.h[1]] as Hyp) : undefined), () => songe(C[i], [p], F_, [i]).h(p));
    const sec = await suppose(i, H); (qui = i); if (sec || C[i].sur) { peut = ["fin", "accuse"]; const q = await attends(i, "tour", 20, (r) => (peut.includes(r.a) ? r.a : undefined), () => "fin" as Rep["a"]); (peut = []), regarde("", [i]); if (q === "accuse") await accuseMaintenant(i); }
  };
  const tourMarcel = async () => {
    qui = MARCEL, dis("Marcel réfléchit"), regarde(""), random() < 0.5 && glisse("enq_tour"), await j.attendre(0.8); const c = C[MARCEL];
    // Sometimes he is sure, and sometimes he only says so.
    if (c.sur || (c.flou <= 3 && tour > 3 && random() < 0.4)) { const H = c.sur ?? devine(c), [juste] = await ouvre([{ q: MARCEL, h: H }]); if (juste) return void (gagnant = MARCEL); (hors[MARCEL] = true), h.fond("manoir"), await dire("enq_marcel_tort", "triste" as never, "secoue"), boit(MARCEL, nuage ? 2 : 4), await j.attendre(1.4), (env = null), vers("maison"), regarde(""); return; }
    const d = await jette(), l = atteint(L[MARCEL].p, portee(d)), s = songe(c, PASSAGE[L[MARCEL].p] !== undefined ? [...l, PASSAGE[L[MARCEL].p]] : l, fouillees[MARCEL], [MARCEL]); if (d.includes(1) && evTour < tour) await arrive(MARCEL), (qui = MARCEL); await va(MARCEL, s.p); const x = a.cachees.find((q) => q.p === s.p); if (x && !fouillees[MARCEL].has(s.p)) sait(MARCEL, x.c, a.mains.length), dis("Marcel a trouvé quelque chose"), son("revele", 0.5), await j.attendre(1.2); fouillees[MARCEL].add(s.p); await suppose(MARCEL, s.h(s.p));
  };
  for (tour = 1; tour <= TOURS && !fin(); tour++) {
    if (tour > 1) son("horloge", 0.6), dis(`Il est ${heure(tour)} h`), await j.attendre(1.4); if (tour === TOURS) await dire("enq_dernier", "doute", "montre");
    for (const i of DEUX) if (!fin() && !hors[i]) await tourDe(i);
    if (!fin() && !hors[MARCEL]) await tourMarcel(); if (hors[0] && hors[1] && !fin()) { gagnant = MARCEL; break; }
    // In the dark, one fewer.
    if (tour === 3 && !fin() && !morts.has(a.morts[0])) {
      const m = a.morts[0]; qui = -1, passe(), regarde("Regardez le mur."), (eclair = 1), son("tonnerre", 0.8), await attend(0.5), son("fusible"), (noir = true), toc(), await dire("enq_coupure", "choc"), await attend(0.6); await joueCrime({ qui: null, victime: GENS[a.gens[m]], piece: autre.piece, arme: autre.arme, n: a.no + 1 }, "", false), await attend(DUREE - COUP), (crime = null), morts.add(m), S[m].pose(S[m].p, 0.5), vers("maison"), son("courant"), (noir = false), await attend(0.5), dis(`${maj(nomS(a, m))} : ${accord(a, `s${m}`)}`), tousSavent(`s${m}`), envoie(), await dire("enq_second", "doute", "montre"), await attend(1), regarde("");
    }
  }
  // --- 6. Midnight: everybody at once ---
  let justes = [false, false, false], finales: Hyp[] = [];
  if (!fin()) {
    tour = TOURS, qui = -1, son("minuit", 0.9), dis("Minuit"), await j.attendre(1), void j.dire(j.une(h.duel ? "enq_accuse_duel" : "enq_accuse"), "fier", "montre").catch(() => 0); const l = DEUX.filter((i) => !hors[i]); await formule(h.duel ? l : [0], 100);
    const x = [...(h.duel ? l : [0]).map((i) => ({ q: i as number, h: complete(accuse[h.duel ? i : 0], i) })), ...(hors[MARCEL] ? [] : [{ q: MARCEL, h: devine(C[MARCEL]) }])], r = await ouvre(x); (finales = x.map((y) => y.h)), x.forEach((y, q) => (justes[y.q] = r[q])); const g = x.filter((_, q) => r[q]).map((y) => y.q); gagnant = g.length === 1 ? g[0] : g.length ? (g.some((q) => q < 2) ? (h.duel && g.includes(0) && g.includes(1) ? 3 : g.find((q) => q < 2)!) : g[0]) : 4;
  } else justes[gagnant] = true;
  // --- 7. What really happened ---
  const bon = gagnant < 2 || gagnant === 3; pris = gagnant < 4; regarde("Regardez le mur."), passe(), h.fond(null), await dire("enq_vrai", "fier", "montre"), (table = null), await joueCrime({ qui: GENS[a.gens[a.vrai[0]]], victime: V, piece: a.pieces[a.vrai[1]], arme: a.trucs[a.vrai[2]], n: a.no }, `${maj(nomS(a, a.vrai[0]))}, ${nomP(a, a.vrai[1])}, ${nomT(a, a.vrai[2])}`, false), await attend(DUREE - COUP + 0.4);
  h.fond("manoir"), vers("fin"), (crime = null), await attend(pris ? 0.5 : 1.3), son(pris ? "verrou" : "pas_b"), await attend(0.8), await dire(`enq_m_${a.gens[a.vrai[0]]}.${a.motif}`), await attend(0.5);
  await dire(gagnant === MARCEL ? "enq_marcel_gagne" : gagnant === 4 ? "enq_rate" : gagnant === 3 ? "enq_egal_duel" : h.duel ? "enq_gagne_duel" : "enq_juste", bon ? "joie" : "doute", bon ? "applaudit" : "secoue"); if (bon) j.scene.fete(800, 300, 90), son("gagne"); await attend(0.6);
  // --- What it costs ---
  const plein_ = nuage ? 2 : 4, erre = (i: number) => (finales[i] ?? finales[0] ?? [-1, -1, -1]).filter((x, q) => x !== a.vrai[q]).length, note = (i: number) => (justes[i] ? 0 : gagnant === 4 ? min(plein_, max(1, erre(h.duel ? i : 0))) : plein_);
  j.scene.piece = null, (j.ecoute = j.temoin = null), j.tableau(null), j.marcel.habille(null), j.scene.pose(300), (j.montreTetes = true), oublie((n) => !n.startsWith("crime-"));
  return { juste: bon, marcel: justes[MARCEL] || !bon ? 0 : plein_, eux: h.duel ? [note(0), note(1)] : bon ? [0, 0] : [note(0), note(0)] };
}
