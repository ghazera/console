// « Tous au fond »: two seas side by side, everybody fires at the same time, and one watches it fall.
import { marcelRond } from "./arsenal";
import type { Place } from "./cartouches";
import { colle, mot, pouf, vide } from "./encrage";
import { at, auHasard, type Bateau, type Camp, cases, COULE, DE, EAU, type Evenement, evenement, Flotte, lis, LONG, N, NAVIRES, neuf, type Navire, type Ordre, pense, REPERE, tient, TOUCHE, trajet, type Coup, type Impact } from "./flotte";
import { bassin, BORD, caisse, casquette, compte, couche, duree, EAUX, epave, finale, flanc, marques, morsure, mouette, ou, peau as teintes, planche, PW, quand, vignette, type Case, type Peau } from "./flotte-dessin";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { unite } from "./mises";
import { autre, maj, nomDe, type Manche } from "./outils";
import { ENCRE } from "./pantins";
import { back, box, clamp, disc, floor, lerp, max, min, PI, pick, random, sin, smooth, write, type G } from "./pinceau";
import type { Son } from "./sono";
import { tete } from "./tetes";
import type { Occasion } from "./textes";
import { pave, rond, toileDe } from "./traits";
import type { Maison } from "./tromblon";
import type { Vue } from "./vues";

const C = 88, COTE = C * N, BX = [40, 948] as const, BY = 84, EX = [BX[0] + 4 + BORD, BX[1] + 4 + BORD] as const, EY = BY + 4 + BORD, PRIX: Record<Navire, number> = { pedalo: 1, sous: 2, yacht: 2, cargo: 3 };
type VueF = Extract<Vue, { t: "flotte" }>;
type Bandeau = { mot: string; de: number; c: string };
const DOUBLE = { verre: "TOURNÉE GÉNÉRALE", nuage: "ÇA TOURNE", eau: "GRANDES EAUX" };
async function guerre(j: Jeu, ensemble: boolean, maison: Maison | null): Promise<{ p: Flotte; w: Camp | -1 }> {
  const { mode } = j, fume = mode === "nuage", bouton = `1 ${unite(mode, 1)}`;
  j.seuls = true, j.montreTetes = false, (j.ligne = 1100), j.marcel.habille(null);
  j.scene.pose(800, 806, 0.62);
  // Who owns what: a sea each, or one for two.
  const miens: Navire[][] = ensemble ? [["pedalo", "cargo"], ["sous", "yacht"]] : [[...NAVIRES], [...NAVIRES]], camp = (i: Qui): Camp => (ensemble ? 0 : i), poses: Bateau[][] = [auHasard(miens[0]), []], pret = [false, false], vraiment = [false, false];
  poses[1] = auHasard(miens[1], ensemble ? poses[0] : []);
  let p: Flotte | null = null;
  const peauDe = (c: Camp, k: Navire): Peau => (ensemble ? (c ? 2 : miens[0].includes(k) ? 0 : 1) : c), visage = (qui: Place, joie = 0.4) => (g: G, x: number, y: number, r: number) => { rond(g, ENCRE, x, y, r + r * 0.09), qui === 2 ? marcelRond(g, x, y, r, j.scene.t, 0.2) : tete(g, j.nom(qui as Qui), x, y, r, { t: j.scene.t, joie }), casquette(g, x, y, r); };
  /** Whoever stands on that boat. */
  const equipage = (c: Camp, k: Navire): Place => (ensemble ? (c ? 2 : miens[0].includes(k) ? 0 : 1) : c), nom = (c: Camp) => (ensemble ? (c ? "Marcel" : j.camps ? "Vous tous" : "Vous deux") : maj(nomDe(j, c)));
  // --- What the wall knows: a little later than what is true.
  const su = [0, 1].map(() => ({ m: Array(N * N).fill(0) as number[], de: Array(N * N).fill(-9) as number[], vus: [] as { x: number; y: number; n: number }[], morts: [] as Bateau[], flotte: [] as Bateau[] })), cache = new Set<number>();
  let kaisse: { x: number; y: number } | null = null, sable: HTMLCanvasElement | null = null, bois: HTMLCanvasElement | null = null, bande: Bandeau | null = null, tour = 0;
  const releve = (c: Camp) => {
    const M = p!.mers[c], s = su[c];
    M.m.forEach((n, i) => { const v = c && ensemble && cache.has(i) && n !== COULE ? EAU : n; if (n === COULE) cache.delete(i); if (s.m[i] !== v) (s.m[i] = v), (s.de[i] = j.temps + 0.04 * (i % 5)); });
    (s.vus = M.vus.map((v) => ({ ...v }))), (s.morts = M.l.filter((b) => b.coule).map((b) => ({ ...b }))), (s.flotte = M.l.map((b) => ({ ...b, pv: [...b.pv] }))), (kaisse = p!.caisse);
  };
  // --- The strip of pictures, when there is one
  let bandes: { q: Case; x: number; sens: number; titre: string; dur: number }[] = [], debut = 0, fin = 0, mord: ({ c: Camp; r: Impact | null })[] | null = null, vol: { de: number; vers: ([number, number] | null)[] } | null = null, passe: { v: boolean; l: number; de: number } | null = null, finit = 0, gagnant: Camp | -1 = -1;
  const prevu: { a: number; f: () => void }[] = [], dans = (s: number, f: () => void) => prevu.push({ a: j.temps + s, f }), bruit = (n: Son, s = 0, vol = 0.7, pan = 0, rate = 1) => j.sono.jouer(n, { apres: s, vol, pan, rate });
  const fond = () => (sable ??= toileDe(1600, 900, (g) => {
    const E = EAUX[mode], l = g.createLinearGradient(0, 0, 0, 900); l.addColorStop(0, E.o[2]), l.addColorStop(1, E.loin), (g.fillStyle = l), g.fillRect(0, 0, 1600, 900), (g.strokeStyle = E.o[0]), (g.lineWidth = 7), (g.lineCap = "round"), (g.globalAlpha = 0.5);
    for (let y = 0; y < 13; y++) for (let x = -1; x < 12; x++) { const X = x * 150 + (y % 2 ? 75 : 0), Y = 34 + y * 72; g.beginPath(), g.arc(X, Y, 24, PI * 1.12, PI * 1.88), g.arc(X + 42, Y, 24, PI * 1.12, PI * 1.88), g.stroke(); }
  }));
  j.scene.piece = (g) => g.drawImage(fond(), 0, 0);
  let etape: "place" | "ordre" | "fuis" | "feu" = "place", combien = 1, dit = -9, menti = 0, douteur: Qui | null = null, aDouter = false;
  const donne: Ordre[][] = [[], []], vise: (Ordre | null)[] = [null, null], fuite: (null | "reste" | "bouge")[] = [null, null], soif = [0, 0], pop = [-9, -9];
  // --- Drawing
  const mire = (g: G, c: Camp, o: Ordre, col: string, t: number, plein: boolean) => { for (const [x, y] of trajet(o)) { const X = EX[c] + (x + 0.5) * C, Y = EY + (y + 0.5) * C, r = C * (0.33 + 0.03 * sin(t * 6)); (g.strokeStyle = ENCRE), (g.lineWidth = 11), disc(g, X, Y, r), g.stroke(), (g.strokeStyle = col), (g.lineWidth = 6), g.stroke(); if (plein) rond(g, col, X, Y, 8); } };
  const mer = (g: G, c: Camp, t: number) => {
    const s = su[c], x = EX[c], y = EY, ici = ensemble && !c ? (p ? s.flotte : [...poses[0], ...poses[1]]) : null;
    g.drawImage((bois ??= bassin(mode, C, BORD)), BX[c], BY);
    // Ripples that come and go.
    (g.strokeStyle = EAUX[mode].o[3]), (g.lineWidth = 3.5), (g.lineCap = "round"); for (let i = 0; i < 7; i++) { const u = (t * 0.22 + i / 7) % 1, X = x + ((i * 173 + 40) % (COTE - 80)) + 30 * u, Y = y + ((i * 97 + 30) % (COTE - 60)) + 20; (g.globalAlpha = 0.75 * sin(u * PI)), g.beginPath(), g.arc(X, Y, 12, PI * 1.12, PI * 1.88), g.arc(X + 21, Y, 12, PI * 1.12, PI * 1.88), g.stroke(); } g.globalAlpha = 1;
    s.morts.forEach((b) => epave(g, b.k, peauDe(c, b.k), x + b.x * C, y + b.y * C, C, b.v, t, 1));
    ici?.forEach((b) => b.coule || couche(g, b.k, peauDe(c, b.k), x + b.x * C, y + b.y * C + 2 * sin(t * 1.8 + b.x), C, b.v, 1));
    ici?.forEach((b) => b.coule || cases(b).forEach(([a, d], i) => b.pv[i] && marques(g, su[c].m.map((_, q) => (q === at(a, d) ? TOUCHE : 0)), x, y, C, t, 1)));
    s.vus.forEach((v) => { g.save(), g.beginPath(), g.rect(x - 30, y - 40, COTE + 70, COTE + 60), g.clip(), compte(g, x + (v.x + 0.5) * C, y + (v.y + 0.5) * C, v.n, C, t), g.restore(); });
    marques(g, ici ? s.m.map((n) => (n === TOUCHE || n === COULE ? 0 : n)) : s.m, x, y, C, t, 1, (i) => s.de[i]);
    if (kaisse) caisse(g, x + (kaisse.x + 0.5) * C, y + (kaisse.y + 0.5) * C, 0.92, t);
    if (passe) {
      // Something goes round, along a line.
      const { v, l } = passe, u = ((t - passe.de) * 0.34) % 1, a = lerp(-0.6, N + 0.6, u), X = x + (v ? (l + 0.5) * C : a * C), Y = y + (v ? a * C : (l + 0.5) * C);
      (g.fillStyle = `rgba(224,36,79,${0.26 + 0.12 * sin(t * 7)})`), v ? g.fillRect(x + l * C, y, C, COTE) : g.fillRect(x, y + l * C, COTE, C), g.save(), g.beginPath(), g.rect(x - 4, y - 4, COTE + 8, COTE + 8), g.clip(), g.translate(X, Y), v && g.rotate(PI / 2), rond(g, "rgba(20,4,40,.4)", 0, 0, 78, 30), (g.fillStyle = ENCRE), g.beginPath(), g.moveTo(-40, 6), g.quadraticCurveTo(-8, -58, 26, -48), g.quadraticCurveTo(8, -20, 30, 8), g.closePath(), g.fill(), (g.fillStyle = "#5a6a86"), g.beginPath(), g.moveTo(-32, 2), g.quadraticCurveTo(-6, -48, 17, -42), g.quadraticCurveTo(2, -18, 21, 3), g.closePath(), g.fill(), g.restore();
    }
  };
  /** Under each sea: who is in command, and what is left. */
  const banc = (g: G, c: Camp, t: number) => {
    const x = BX[c] + 306, y = 796, l = NAVIRES, qui: Place[] = ensemble ? (c ? [2] : [0, 1]) : [c], w = 600, dd = p ? p.mers[c].l : null, haut = qui.length > 1 ? 40 : 58, a = c ? 1 : -1;
    pave(g, "rgba(20,4,30,.4)", x - w / 2 + 5, y - 72 + 8, w, 150, 36), pave(g, ENCRE, x - w / 2, y - 72, w, 150, 36), pave(g, ensemble ? (c ? "#7a2348" : "#3d2a6a") : teintes(c)[1], x - w / 2 + 6, y - 66, w - 12, 138, 31);
    qui.forEach((q, i) => visage(q, q < 2 ? j.joie[q as Qui] : 0)(g, x + a * (w / 2 - 74 - (qui.length > 1 ? i * 88 - 6 : 0)), y + 12, haut));
    const dx = c ? -46 : qui.length > 1 ? 86 : 46, pas = qui.length > 1 ? 92 : 106;
    l.forEach((k, i) => {
      const X = x + dx + (i - 1.5) * pas, b = su[c].morts.some((m) => m.k === k), cap = p ? p.caps.findIndex((q) => q.camp === c && q.navires.includes(k)) : -1, att = p && cap >= 0 && !b ? p.caps[cap].attente[k] : 0, h = dd?.find((m) => m.k === k);
      (g.globalAlpha = b ? 0.35 : 1), g.save(), g.translate(X, y + (b ? 18 : 8 + 2 * sin(t * 2 + i))), g.rotate(b ? 0.5 : 0), g.scale(0.25, 0.25), colle(g, flanc(k, peauDe(c, k)), 0, 0, 0, 1), g.restore(), (g.globalAlpha = 1);
      if (b) mot(g, "GLOU", X, y + 2, 26, "#fff6e2", -0.2);
      else if (p && (ensemble || k)) for (let q = 0; q < LONG[k]; q++) pave(g, su[c].m && h && cases(h).filter((_, z) => h.pv[z]).length > q && (ensemble && !c) ? "#ff5a2a" : att ? "rgba(255,255,255,.35)" : "#ffe36b", X - LONG[k] * 8 + q * 16, y + 40, 12, 9, 3);
    });
    if (etape === "ordre" || etape === "place" || etape === "fuis") qui.forEach((q, i) => { if (q < 2 && pret[q]) mot(g, "PRÊT", x + a * (w / 2 - 74 - (qui.length > 1 ? i * 88 - 6 : 0)), y + 50, (qui.length > 1 ? 34 : 46) * back(clamp((t - pop[q]) * 4)), "#ffcf3f", -0.12); });
  };
  /** Whose sea. */
  const noms = (g: G) => ([0, 1] as const).forEach((c) => { const x = BX[c] + 306; write(g, p ? `La mer ${ensemble ? (c ? "de Marcel" : j.camps ? "à vous tous" : "à vous deux") : deQui(nomDe(j, c))}` : nom(c), x, 46, { size: 46, w: 590, rows: 1, color: "#fff6e2", shade: ENCRE }); });
  let gel = false, plaque: HTMLCanvasElement | null = null;
  j.tableau((g) => {
    const t = j.temps, u = t - debut, k = fin ? smooth(u * 3) * (1 - smooth((t - fin + 0.3) * 3.4)) : 0;
    for (let i = prevu.length; i--; ) if (t >= prevu[i].a) prevu.splice(i, 1)[0].f(), (gel = false);
    if (finit) {
      const w = t - finit, l = gagnant === -1 ? [] : p!.mers[gagnant].l.filter((b) => !b.coule), eau: Place[] = gagnant < 0 ? (ensemble ? [0, 1, 2] : [0, 1]) : ensemble ? (gagnant ? [0, 1] : [2]) : [(1 - gagnant) as Place];
      finale(g, mode, t, w, (l.length ? l : p!.mers[max(0, gagnant)].l.slice(0, gagnant < 0 ? 0 : 1)).map((b) => ({ k: b.k, p: peauDe(gagnant as Camp, b.k), eq: visage(equipage(gagnant as Camp, b.k), 1) })), eau.map((q) => visage(q, -1)));
      mot(g, gagnant === -1 ? "TOUS AU FOND !" : ensemble ? (gagnant ? "MARCEL GAGNE" : "LA MER EST À VOUS") : `${maj(nomDe(j, gagnant))} GAGNE`.toUpperCase(), 800, 150, (gagnant < 0 ? 130 : 104) * back(clamp((w - 0.4) * 2.2)), gagnant < 0 ? "#fff6e2" : "#ffcf3f", -0.03);
      return;
    }
    // Behind the panels, nothing moves but what changes: one picture, already dark, instead of two whole seas.
    const mers = (g: G) => (([0, 1] as const).forEach((c) => (mer(g, c, t), banc(g, c, t))), noms(g));
    if (k < 1) (gel = false), mers(g);
    else if (!gel) { plaque ??= toileDe(1600, 900, () => 0); const q = plaque.getContext("2d")!; (gel = true), q.save(), q.clearRect(0, 0, 1600, 900), mers(q), (q.globalAlpha = 1), (q.fillStyle = "rgba(20,4,34,.62)"), q.fillRect(0, 0, 1600, 900), q.restore(); }
    if (gel) g.drawImage(plaque!, 0, 0);
    if (etape === "place" && !ensemble) DEUX.forEach((i) => { const x = EX[i] + COTE / 2, y = EY + COTE / 2; for (let q = 0; q < 7; q++) { (g.globalAlpha = 0.5), rond(g, "#fff", x + 210 * sin(q * 2.4 + t * 0.2), y - 200 + q * 66, 190, 50); } (g.globalAlpha = 1), mot(g, pret[i] ? "CACHÉS !" : "CHUT…", x, y, pret[i] ? 96 : 84 + 4 * sin(t * 4), pret[i] ? "#ffcf3f" : "#fff6e2", -0.08); });
    if (ensemble && p && etape === "ordre") DEUX.forEach((i) => { const l = [...donne[i], ...(donne[i].length < combien && vise[i] ? [vise[i]!] : [])]; l.forEach((o, n) => o.a !== "fuite" && mire(g, 1, o, teintes(i)[0], t, n < donne[i].length)); });
    if (p && tour && !k) { const X = 800, Y = 150; pave(g, ENCRE, X - 88, Y - 38, 176, 76, 38), pave(g, "#fff6e2", X - 82, Y - 32, 164, 64, 32), write(g, `Tour ${tour}`, X, Y + 2, { size: 38, color: ENCRE }); }
    if (vol) {
      const w = t - vol.de; ([0, 1] as const).forEach((c) => { const v = vol!.vers[c]; if (!v) return; const X = EX[c] + (v[0] + 0.5) * C, Y = EY + (v[1] + 0.5) * C, a = clamp(w / 1.5), b = clamp((w - 1.5) / 1.4), mx = w < 1.5 ? lerp(c ? 1700 : -100, X, smooth(a)) : lerp(X, c ? -100 : 1700, b * b), my = w < 1.5 ? lerp(-60, Y - 150, smooth(a)) - 30 * sin(a * PI) : lerp(Y - 150, -140, b); if (w > 1.5 && w < 1.85) { const q = (w - 1.5) / 0.35; rond(g, ENCRE, X, Y - 120 + 118 * q * q, 13, 18), rond(g, "#fffdf2", X, Y - 120 + 118 * q * q, 9, 14); } if (w > 1.85 && w < 2.4) pouf(g, X, Y, 70, (w - 1.85) / 0.55, 6, "#fffdf2"); mouette(g, mx, my, 1.05, t, (w < 1.5) === !c ? 1 : -1); });
      if (w > 3) vol = null;
    }
    if (k > 0) { if (!gel) (g.fillStyle = `rgba(20,4,34,${0.62 * k})`), g.fillRect(0, 0, 1600, 900); if (mord) mord.forEach(({ c, r }) => { const x = c ? 822 : 20; planche(g, x, 176, min(1, k), c ? 1 : -1, null, "", () => morsure(g, mode, r?.k ? peauDe(c, r.k) : c, r?.k ?? null, u, t, r?.k ? visage(equipage(c, r.k), -1) : () => 0)); }); else bandes.forEach((b) => planche(g, b.x, 176, min(1, k), b.sens, b.q.tireur, b.titre, () => vignette(g, b.q, max(0, u - 0.2), t))); }
    if (bande && t - bande.de < 2.3) { const v = t - bande.de, z = back(clamp(v * 3.4)) * (1 - smooth((v - 1.9) * 3)); if (z > 0.02) g.save(), g.translate(800, 430), g.rotate(-0.04), g.scale(1, z), (g.fillStyle = ENCRE), box(g, -900, -84, 1800, 168, 0), g.fill(), (g.fillStyle = bande.c), g.fillRect(-900, -72, 1800, 144), g.restore(), mot(g, bande.mot, 800, 430, min(112, 1500 / bande.mot.length) * z, "#fff6e2", -0.04); }
  });
  const crie = (m: string, c = "#e0244f") => (bande = { mot: m, de: j.temps, c }), parle = (o: Occasion, force = false) => { if (!force && (j.sono.parole || j.temps - dit < 7)) return Promise.resolve(); return (dit = j.temps), j.dire(j.une(o)).catch(() => undefined); };
  // --- The telephones
  const vue = (i: Qui): VueF => {
    const c = camp(i), o = (1 - c) as Camp, l = p ? su[c].flotte : ensemble ? [...poses[0], ...poses[1]] : poses[i], b = (k: Navire) => p!.mers[c].l.find((q) => q.k === k)!, fait = etape === "ordre" ? donne[i].length >= combien : etape === "fuis" ? fuite[i] !== null : false;
    return {
      t: "flotte", mode, reste: j.chrono ? j.reste : 0, ph: etape === "feu" || (etape !== "place" && fait) ? "attend" : etape, peau: ensemble ? i : c, pret: etape !== "feu" && pret[i],
      mienne: l.filter((q) => !q.coule).map((q) => ({ k: q.k, x: q.x, y: q.y, v: q.v, pv: q.pv, moi: miens[i].includes(q.k), p: peauDe(c, q.k) })), mm: su[c].m,
      eux: su[o].m, vus: su[o].vus.map((v) => [v.x, v.y, v.n]), morts: su[o].morts.map((q) => ({ k: q.k, x: q.x, y: q.y, v: q.v, p: peauDe(o, q.k) })), coules: su[c].morts.map((q) => ({ k: q.k, x: q.x, y: q.y, v: q.v, p: peauDe(c, q.k) })), caisse: kaisse ? [kaisse.x, kaisse.y] : null,
      armes: [["tir", 0], ...miens[i].map((k): [Ordre["a"], number] => [({ cargo: "salve", sous: "torpille", yacht: "jumelles", pedalo: "fuite" } as const)[k], p && b(k).coule ? -1 : p && donne[i].some((q) => q.a !== "tir" && DE[q.a] === k) ? 9 : p ? p.caps[i].attente[k] : 0])], obus: ensemble ? 1 : 2, encore: combien - donne[i].length,
      autre: ensemble ? { nom: maj(nomDe(j, autre(i))), o: [...donne[autre(i)], ...(vise[autre(i)] && donne[autre(i)].length < combien ? [vise[autre(i)]!] : [])] } : null, bete: passe ? [passe.v, passe.l] : null,
      boire: p && soif[i] < 2 && etape === "ordre" && miens[i].some((k) => !b(k).coule && p!.caps[i].attente[k]) ? bouton : "", doute: ensemble && etape === "ordre" && aDouter && douteur === null,
    };
  };
  const envoie = (neuve = false) => DEUX.forEach((i) => (neuve ? j.montre(i, vue(i)) : j.change(i, vue(i))));
  j.temoin = () => ({ jeu: "flotte", p, etape, pret, donne, tour, ensemble, su, cache: [...cache], conseil: DEUX.map((i) => (p && etape === "ordre" && donne[i].length < combien ? pense(p, i, 0.2, [...donne[0], ...donne[1]].slice(0, ensemble ? 9 : 0).concat(ensemble ? [] : donne[i])) : null)), fini: finit ? gagnant : null });
  j.ecoute = (i, r) => {
    if (r.r !== "flotte") return;
    if (r.a === "place" && etape === "place" && !vraiment[i]) {
      const q = Array.isArray(r.l) ? r.l : [], l = miens[i].map((k, n) => { const c = q[n]; return Array.isArray(c) && Number.isInteger(c[0]) && Number.isInteger(c[1]) ? neuf(k, c[0], c[1], !!c[2]) : null; });
      if (l.some((b) => !b)) return;
      const bons = l as Bateau[], eux = ensemble ? poses[autre(i)] : [];
      // Two at once on the same water: the first one stays.
      if (!bons.every((b) => tient([...bons, ...eux], b))) return void (j.signe(i, "non"), j.change(i, vue(i)));
      if (JSON.stringify(poses[i]) !== JSON.stringify(bons)) (poses[i] = bons), ensemble && (bruit("rame", 0, 0.35), j.change(autre(i), vue(autre(i))));
      if (r.ok && !pret[i]) (pret[i] = true), (pop[i] = j.temps), bruit("tampon", 0, 0.8), j.change(i, vue(i));
      return;
    }
    if (!p) return;
    if (r.a === "boit" && etape === "ordre" && vue(i).boire) { soif[i]++; for (const k of miens[i]) p.caps[i].attente[k] = 0; bruit(fume ? "taffe" : "gorgee"), bruit("clairon", 0.3, 0.4), void parle(fume ? "flotte_bois_nuage" : "flotte_bois"); return void envoie(); }
    if (r.a === "doute" && etape === "ordre" && aDouter && ensemble && douteur === null) return void (douteur = i);
    if (r.a === "fuis" && etape === "fuis" && fuite[i] === null) {
      const o = lis(r.o), ok = o?.a === "fuite" && miens[i].includes(p.mers[camp(i)].l[o.b]?.k) && p.bouge(camp(i), o.b, o.dx, o.dy);
      if (o?.a === "fuite" && ok) p.fuit(camp(i), o.b, o.dx, o.dy), (fuite[i] = "bouge"), bruit("rame"), releve(camp(i));
      else if (!r.o) fuite[i] = "reste";
      else return void j.signe(i, "non");
      return (pret[i] = true), (pop[i] = j.temps), envoie();
    }
    if ((r.a === "vise" || r.a === "feu") && etape === "ordre" && donne[i].length < combien) {
      const o = lis(r.o); if (!o || !p.permis(i, o) || donne[i].some((q) => q.a !== "tir" && q.a === o.a) || (o.a === "fuite" && !miens[i].includes(p.mers[camp(i)].l[o.b].k))) return void (r.a === "feu" && (j.signe(i, "non"), envoie()));
      vise[i] = o; if (r.a === "feu") donne[i].push(o), (vise[i] = null), j.signe(i, "oui"), bruit("ricoche", 0, 0.3), donne[i].length >= combien && ((pret[i] = true), (pop[i] = j.temps), bruit("tampon", 0, 0.7));
      ensemble ? envoie() : j.change(i, vue(i));
    }
  };
  /** Both of them, or time is up. */
  const attend = async (s: number, fait: (i: Qui) => boolean) => { (j.horloge = 268), (j.pendule = 800), j.compte(s), envoie(), await j.jusqua(() => (fait(0) && fait(1)) || douteur !== null, s); if (douteur === null) j.compte(null); };
  // --- To begin with: where they hide
  j.sono.musique("large"), envoie(true), bruit("cloche_bord", 0.4, 0.6);
  void j.dire(j.une("flotte_place")).catch(() => 0);
  await attend(60, (i) => pret[i]), DEUX.forEach((i) => (vraiment[i] = true));
  p = new Flotte(ensemble ? NAVIRES.map((k) => [...poses[0], ...poses[1]].find((b) => b.k === k)!) : poses[0], ensemble ? auHasard() : poses[1], ensemble ? [{ camp: 0, navires: miens[0], obus: 1 }, { camp: 0, navires: miens[1], obus: 1 }, { camp: 1, navires: NAVIRES, obus: 1 }] : [{ camp: 0, navires: NAVIRES }, { camp: 1, navires: NAVIRES }]);
  releve(0), releve(1), (etape = "feu"), envoie(), crie("À L’ATTAQUE !", "#2ec4a6"), bruit("corne", 0, 0.8), await j.attendre(1.9);
  const deja: Evenement[] = [];
  /** One after the other, or both at once: what is seen of it, and when it is heard. */
  const montre = async (l: Coup[]) => {
    const f = l.map((c) => { const lance = p!.caps[c.cap].camp === 0 ? (ensemble ? c.cap : 0) : ensemble ? 2 : 1, q: Case = { c, peau: c.o.a === "fuite" ? peauDe(p!.caps[c.cap].camp, "pedalo") : c.l.find((r) => r.k)?.k ? peauDe(c.camp, c.l.find((r) => r.k)!.k!) : ensemble ? (c.camp ? 2 : 0) : c.camp, mode, tireur: visage(lance as Place, 0.7), equipage: (g, x, y, r, joie) => visage(c.l.find((z) => z.k) ? equipage(c.camp, c.l.find((z) => z.k)!.k!) : 2, joie)(g, x, y, r), graine: floor(random() * 90) }; return { q, titre: ou(c), dur: duree(c) }; });
    // A lie, now and then: never when it sinks.
    if (ensemble && menti < 2) for (const b of f) if (b.q.c.camp === 1 && !cache.size && b.q.c.l.length && b.q.c.l.some((r) => r.r === "touche") && !b.q.c.l.some((r) => r.r === "coule") && random() < 0.24) { (b.q.faux = true), menti++; for (const r of b.q.c.l) if (r.r === "touche") cache.add(at(r.x, r.y)); break; }
    bandes = f.map((b, i) => ({ ...b, x: f.length > 1 ? (ensemble ? i : b.q.c.camp) * 802 + 20 : (1600 - PW) / 2, sens: (ensemble ? i : b.q.c.camp) ? 1 : -1 })), (debut = j.temps), (fin = j.temps + 0.2 + max(...f.map((b) => b.dur)));
    for (const { q, x } of bandes) {
      const { c } = q, pan = f.length > 1 ? (x > 400 ? 0.5 : -0.5) : 0, d = 0.2, { a } = c.o;
      if (a === "torpille") bruit("torpille", d + 0.1, 0.75, pan); else if (a === "jumelles") bruit("ping", d + 0.2, 0.6, pan), bruit("ping", d + 1, 0.8, pan, 1.2), c.n || bruit("mouette", d + 1.1, 0.5, pan); else if (a === "fuite") bruit("rame", d, 0.8, pan), bruit("siphon", d + 0.4, 0.3, pan); else bruit("canonnade", 0, 0.6, pan);
      c.l.forEach((r, i) => {
        const T = quand(c, a === "torpille" ? 0 : i) + d; if (a === "torpille" && i < c.l.length - 1) return;
        if (a !== "torpille") bruit("obus", max(0, T - 0.75), 0.4, pan, 0.95 + 0.1 * random());
        if (r.r === "eau" || q.faux) return void bruit("plouf", T, 0.75, pan, 0.92 + 0.16 * random());
        bruit("explose_mer", T, 0.9, pan), dans(T, () => { (j.scene.secousse = max(j.scene.secousse, 0.8)); if (r.k) { const e = equipage(c.camp, r.k), tir = ensemble ? c.cap : p!.caps[c.cap].camp; e < 2 && (j.signe(e as Qui, "non"), (j.joie[e as Qui] = -0.8)); tir < 2 && (j.signe(tir as Qui, "oui"), (j.joie[tir as Qui] = 1)); } });
        if (r.r === "coule") bruit("naufrage", T + 0.4, 0.9, pan), bruit("corne", T + 1.1, 0.4, pan, 0.8);
      });
    }
    const vrais = f.filter((b) => !b.q.faux).flatMap((b) => b.q.c.l), touche = vrais.some((r) => r.r === "touche"), coule = vrais.some((r) => r.r === "coule"), lui = ensemble && f[0].q.c.camp === 1, pire = max(...f.map((b) => b.dur));
    dans(min(pire - 0.6, coule ? 2.2 : 1.7), () => void (coule ? parle(lui ? "flotte_moi_coule" : "flotte_coule", true) : touche ? random() < 0.6 && parle(lui ? "flotte_moi_touche" : "flotte_touche") : f.some((b) => b.q.c.esquive) ? parle("flotte_esquive") : f.some((b) => b.q.c.o.a === "fuite") ? random() < 0.5 && parle("flotte_fuite") : f.some((b) => b.q.c.o.a === "jumelles") ? random() < 0.5 && parle("flotte_vus") : random() < 0.4 && parle("flotte_plouf")));
    await j.attendre(fin - j.temps + 0.25), (fin = 0), (bandes = []);
    for (const c of new Set(l.map((q) => q.camp))) releve(c); if (l.some((q) => q.o.a === "fuite")) releve(0), releve(1);
    envoie();
    if (l.some((q) => q.caisse)) for (const c of l) if (c.caisse) await butin(c);
  };
  const butin = async (c: Coup) => {
    const n = c.caisse!, t = ensemble ? null : ((1 - p!.caps[c.cap].camp) as Qui); releve(0), releve(1);
    crie(n === "recharge" ? "TOUT RECHARGÉ" : n === "fusee" ? "FUSÉE ÉCLAIRANTE" : maison && !fume ? "TOURNÉE !" : "TOUT RECHARGÉ", "#c98a4a"), bruit(n === "fusee" ? "canonnade" : "clairon", 0, 0.7), bruit("fracas", 0, 0.5);
    if (n === "tournee") { if (!maison || fume) for (const k of p!.caps[c.cap].navires) p!.caps[c.cap].attente[k] = 0; }
    await j.attendre(1.9);
    if (n === "tournee" && maison && !fume) { if (t !== null) await maison.donne(t, 2); else if (c.cap < 2) await maison.marcel(1); else for (const i of DEUX) await maison.donne(i, 1); envoie(true); }
  };
  const paie = async (l: Coup[], morsures: Impact[][] = [[], []]) => {
    if (!maison) return;
    const du = [0, 0, 0]; for (const [c, k] of [...l.flatMap((q) => q.l.filter((r) => r.r === "coule").map((r) => [q.camp, r.k!] as const)), ...morsures.flatMap((m, c) => m.filter((r) => r.r === "coule").map((r) => [c as Camp, r.k!] as const))]) ensemble ? (c ? (du[2] += PRIX[k]) : ((du[0] += 1), (du[1] += 1))) : (du[c] += PRIX[k]);
    if (du[2] && !fume) await maison.marcel(min(3, du[2]));
    if (!du[0] && !du[1]) return;
    if (fume && !maison.libre()) return;
    for (const i of DEUX) if (du[i]) await maison.donne(i, fume ? 1 : min(4, du[i]));
    envoie(true);
  };
  const accuse = async (i: Qui) => {
    const vrai = cache.size > 0; j.sono.tais(), bruit("sifflet"), crie("MENTEUR !"), j.signe(i, "toc"), await j.attendre(1.3);
    if (vrai) { cache.clear(), p!.montre(1), releve(1), bruit("oh"), (j.joie = [1, 1]), j.scene.fete(1254, 390, 40), await j.dire(j.une("flotte_menti_moi"), "doute").catch(() => 0); }
    else { p!.caps[i].attente = { pedalo: p!.caps[i].attente.pedalo + 1, sous: p!.caps[i].attente.sous + 1, yacht: p!.caps[i].attente.yacht + 1, cargo: p!.caps[i].attente.cargo + 1 }; bruit("faux"), j.signe(i, "non"), await j.dire(j.une("flotte_vrai")).catch(() => 0); }
    aDouter = false;
  };
  // --- Turn after turn
  while (p.fini === null) {
    tour = p.tour, (pret[0] = pret[1] = false), (combien = 1);
    const e = evenement(p.tour, deja), morsures: Impact[][] = [[], []];
    if (e) deja.push(e);
    if (e === "caisse" && p.jette()) crie("UNE CAISSE !", "#c98a4a"), bruit("cloche_bord"), bruit("plouf", 0.4, 0.5), releve(0), releve(1), void parle("flotte_caisse", true), await j.attendre(1.8);
    if (e === "double") (combien = 2), crie(DOUBLE[mode], "#a24be8"), bruit("clairon"), void parle("flotte_double", true), await j.attendre(1.9);
    if (e === "mouette") { const flot: Flotte = p!, v: ([number, number] | null)[] = ([0, 1] as const).map((c): [number, number] | null => flot.montre(c)); (vol = { de: j.temps, vers: v }), bruit("mouette", 0.2, 0.8), bruit("splatch", 1.85, 0.6), void parle("flotte_mouette", true), await j.attendre(1.9), releve(0), releve(1), v.forEach((c, i) => c && (su[i].m[at(c[0], c[1])] = REPERE)), await j.attendre(1); }
    if (e === "bete") {
      const v = random() < 0.5, l = floor(random() * N), touche = (c: Camp) => p!.mers[c].l.some((b) => !b.coule && cases(b).some(([x, y]) => (v ? x : y) === l));
      // It would be a pity to come for nothing.
      let L = l; for (let q = 0; q < 12 && !(touche(0) && touche(1)); q++) { L = floor(random() * N); if (([0, 1] as const).every((c) => p!.mers[c].l.some((b) => !b.coule && cases(b).some(([x, y]) => (v ? x : y) === L)))) break; }
      (passe = { v, l: L, de: j.temps }), crie("LA BÊTE !", "#1a2c5a"), bruit("bete", 0, 0.9), bruit("orage", 0.6, 0.5), (etape = "fuis"), (fuite[0] = fuite[1] = null), envoie(), void parle("flotte_bete", true), await attend(16, (i) => fuite[i] !== null);
      if (ensemble) { const M = p.mers[1], i = M.l.findIndex((b) => !b.coule && cases(b).some(([x, y]) => (v ? x : y) === L)), d = (v ? [[1, 0], [-1, 0]] : [[0, 1], [0, -1]]).filter(([x, y]) => i >= 0 && p!.bouge(1, i, x, y)); if (d.length && random() < 0.6) p.fuit(1, i, ...(pick(d) as [number, number])), releve(1); }
      (etape = "feu"), envoie(), (mord = ([0, 1] as const).map((c): { c: Camp; r: Impact | null } => ({ c, r: p!.mord(c, v, L) }))), mord.forEach(({ c, r }) => r && morsures[c].push(r)), (debut = j.temps), (fin = j.temps + 3), (passe = null), bruit("bete", 0.2, 1), bruit(mord.some((m) => m.r) ? "fracas" : "plouf", 1.25, 0.9), dans(1.25, () => (j.scene.secousse = 1)), mord.forEach(({ c, r }) => r?.k && equipage(c, r.k) < 2 && dans(1.25, () => j.signe(equipage(c, r.k!) as Qui, "non")));
      await j.attendre(2.3), void parle(mord.some((m) => m.r) ? "flotte_mange" : "flotte_faim", true), await j.attendre(0.95), (fin = 0), (mord = null), releve(0), releve(1), envoie(), await paie([], morsures), (pret[0] = pret[1] = false);
      if (p.fini !== null) break;
    }
    // Aim.
    (etape = "ordre"), (donne[0] = []), (donne[1] = []), (vise[0] = vise[1] = null), envoie(), DEUX.forEach((i) => j.signe(i, "toc"));
    if (tour === 1 || random() < 0.16) void parle("flotte_feu", tour === 1);
    const reste = 30 + 12 * (combien - 1), t0 = j.temps;
    await attend(reste, (i) => donne[i].length >= combien);
    if (douteur !== null) { const i = douteur; j.compte(null), await accuse(i), envoie(), (douteur = null), await attend(max(10, reste - (j.temps - t0)), (q) => donne[q].length >= combien); }
    // Asleep: somebody has touched the button for them.
    DEUX.forEach((i) => { while (donne[i].length < combien) donne[i].push(vise[i] && p!.permis(i, vise[i]!) && !donne[i].some((q) => q.a === vise[i]!.a && q.a !== "tir") ? vise[i]! : pense(p!, i, 0.6, donne[i])), (vise[i] = null); });
    (etape = "feu"), envoie();
    const siens: Ordre[] = []; if (ensemble) for (let q = 0; q < 2 * combien; q++) siens.push(pense(p, 2, clamp(0.18 + 0.5 * j.niveau), siens));
    const l = p.feu([...DEUX.flatMap((i) => donne[i].map((o) => ({ cap: i as number, o }))), ...siens.map((o) => ({ cap: 2, o }))]);
    aDouter = false;
    if (ensemble) {
      const a = l.filter((c) => c.camp === 1), b = l.filter((c) => c.camp === 0);
      for (let q = 0; q < a.length; q += 2) await montre(a.slice(q, q + 2)); aDouter = a.some((c) => c.l.some((r) => r.r === "eau" || cache.has(at(r.x, r.y))));
      if (p.debout(1)) for (let q = 0; q < b.length; q += 2) await montre(b.slice(q, q + 2));
    } else for (let q = 0; q < combien; q++) { const s = DEUX.map((i) => l.filter((c) => c.cap === i)[q]).filter(Boolean); if (s.length) await montre(s); }
    releve(0), releve(1), await paie(l), await j.attendre(0.35);
  }
  // --- What floats
  (gagnant = p.fini as Camp | -1), (j.ecoute = null), j.compte(null), (finit = j.temps);
  const vainq = p.fini as Camp | -1, bon = ensemble ? vainq === 0 : vainq >= 0;
  if (vainq === -1) j.joie = [-0.6, -0.6]; else if (ensemble) j.joie = vainq ? [-0.8, -0.8] : [1, 1]; else (j.joie[vainq] = 1), (j.joie[vainq ? 0 : 1] = -0.9);
  j.tous((i) => ({ t: "mur", mot: gagnant < 0 ? "Tous au fond !" : (ensemble ? 0 : i) === gagnant ? "Gagné !" : "Perdu…" })), bruit(bon ? "gagne" : "perdu", 0.4), bruit("corne", 0, 0.7), bon && j.scene.fete(800, 240, 90), j.scene.pose(-420, 884, 0.4);
  await j.attendre(1.6), await j.dire(j.une(gagnant < 0 ? "flotte_nul" : ensemble ? (gagnant ? "armada_rate" : "armada_ok") : "flotte_gagne")).catch(() => 0);
  if (cache.size) await j.dire(j.une("flotte_avoue"), "doute").catch(() => 0);
  await j.attendre(0.6), (j.temoin = null), j.tableau(null), (j.scene.piece = null), j.scene.pose(300), (j.ligne = 720); 
  // The sheets of boats are not kept for the rest of the evening.
  for (const q of ["fl.", "de.", "ma.", "col.", "bt.", "be."]) vide(q);
  return { p, w: gagnant };
}
const deQui = (n: string) => n.replace(/^le /, "du ").replace(/^la /, "de la ").replace(/^l’/, "de l’").replace(/^l'/, "de l’").replace(/^les /, "des ");
export const flotte: Manche["joue"] = async (j) => {
  const { p, w } = await guerre(j, false, null);
  return { ok: true, duel: w, note: w === -1 ? 0.5 : clamp(0.6 + 0.1 * p.debout(w)) };
};
export const armada: Manche["joue"] = async (j) => {
  const { p, w } = await guerre(j, true, null);
  return { ok: w === 0, note: clamp(w === 0 ? 0.6 + 0.1 * p.debout(0) : 0.04 * p.touches(1)) };
};
/** In the back room: a boat that sinks is drunk there and then, and those that still float are drunk by the other one. */
export async function sombre(j: Jeu, maison: Maison, ensemble: boolean): Promise<Place> {
  const { p, w } = await guerre(j, ensemble, maison), fume = j.mode === "nuage", n = w === -1 ? 0 : max(1, p.debout(w));
  if (ensemble) { if (w === 0) return fume || (await maison.marcel(min(3, n))), (random() < 0.5 ? 0 : 1) as Place; if (maison.libre()) for (const i of DEUX) await maison.donne(i, fume ? 1 : 2); return 2; }
  if (w === -1) { if (maison.libre()) for (const i of DEUX) await maison.donne(i, fume ? 1 : 2); return 2; }
  if (maison.libre()) await maison.donne(autre(w as Qui), fume ? 1 : n);
  return w;
}
