// The battle on the table: one against the other, or two against the flamingo. First the decks, then the war.
import { Bataille, type Bruit, type Camp, CARTES, type Carte, deckAuHasard, deckBon, FICHES, LARGE, pense, prixMoyen } from "./bataille";
import { apprete, bandeau, CAMPS, champ, DUREE, type Scene } from "./combat-dessin";
import { auHasard, jauges, nomDeck, NOUVELLES, type Vraie } from "./decks";
import { carte, combattant, cuit, dePres, dos, etoile, image, mot, pouf, ROLES, vide } from "./encrage";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement } from "./joute";
import type { Place } from "./cartouches";
import type { Maison } from "./tromblon";
import { autre, maj, nomDe, type Manche } from "./outils";
import { ENCRE, plein } from "./pantins";
import { abs, back, box, clamp, cos, disc, floor, max, min, PI, random, shuffle, sin, smooth, TAU, write, type G } from "./pinceau";
import type { Son } from "./sono";
import { tete } from "./tetes";
import type { Occasion } from "./textes";
import { type Famille, NOMS_CARTES } from "./troupes";
import { pave, rond, toileDe } from "./traits";

const BRUIT: Record<Bruit["k"], [Son, number, number]> = { pose: ["invoque", 0.4, 1], coup: ["epee", 0.22, 1.2], tir: ["poc", 0.28, 1], mort: ["pop", 0.3, 0.7], tour: ["effondre", 0.9, 1], roi: ["effondre", 1, 0.8], sort: ["epee", 0.4, 0.7], boum: ["explose", 0.8, 1], soin: ["soigne", 0.35, 1], pique: ["piecette", 0.4, 1], croche: ["grappin", 0.6, 1], casse: ["fracas", 0.5, 1] };
const TOMBE: Partial<Record<Carte, [Son, number, number]>> = { degats: ["splatch", 0.7, 1], gel: ["vitre", 0.7, 1.1], elan: ["clairon", 0.6, 1], vortex: ["siphon", 0.75, 1], double: ["magie", 0.7, 1], fut: ["roule_fut", 0.8, 1] };
let rayons: HTMLCanvasElement | null = null;
/** Two camps, one lightning between them. */
const affiche = () => (rayons ??= toileDe(1600, 900, (g) => {
  for (const c of [0, 1] as const) {
    g.save(), g.beginPath(), c ? (g.moveTo(860, 0), g.lineTo(1600, 0), g.lineTo(1600, 900), g.lineTo(740, 900), g.lineTo(830, 420), g.lineTo(770, 450)) : (g.moveTo(0, 0), g.lineTo(860, 0), g.lineTo(770, 450), g.lineTo(830, 420), g.lineTo(740, 900), g.lineTo(0, 900)), g.closePath(), g.clip();
    (g.fillStyle = c ? "#1f6fc2" : "#d6386e"), g.fillRect(0, 0, 1600, 900), (g.fillStyle = c ? "#2b86dd" : "#ef4f84");
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; g.beginPath(), g.moveTo(c ? 1330 : 270, 330), g.lineTo((c ? 1330 : 270) + 1600 * cos(a), 330 + 1600 * sin(a)), g.lineTo((c ? 1330 : 270) + 1600 * cos(a + 0.17), 330 + 1600 * sin(a + 0.17)), g.fill(); }
    g.restore();
  }
  (g.strokeStyle = ENCRE), (g.lineWidth = 22), (g.lineJoin = "round"), g.beginPath(), g.moveTo(862, -20), g.lineTo(770, 450), g.lineTo(830, 420), g.lineTo(738, 920), g.stroke(), (g.strokeStyle = "#fff6e2"), (g.lineWidth = 8), g.stroke();
}));
/** One fighter after the other, in the middle: what it does, in one line. */
function vitrine(g: G, f: Famille, k: Vraie, u: number, t: number) {
  const F = FICHES[k], [role, clair, fonce] = ROLES[k], v = back(clamp(u * 3)), marche = u < 1.5 && F.vite > 0, q_ = dePres(f, k), coup = u > 1.6 ? ((u - 1.6) * 1.3) % 0.9 : 9;
  g.save(), g.translate(800, 0), box(g, -222, 140, 444, 640, 40), plein(g, "#fff6e2", 12), box(g, -206, 156, 412, 330, 28), plein(g, clair, 0), g.save(), box(g, -206, 156, 412, 330, 28), g.clip();
  g.fillStyle = "rgba(255,255,255,.22)"; for (let i = 0; i < 9; i++) { const a = i * 0.698 + t * 0.12; g.beginPath(), g.moveTo(0, 330), g.lineTo(420 * cos(a), 330 + 420 * sin(a)), g.lineTo(420 * cos(a + 0.35), 330 + 420 * sin(a + 0.35)), g.fill(); }
  (g.fillStyle = "rgba(40,10,60,.28)"), disc(g, 0, 452, 118, 24), g.fill();
  if (F.sort) { const w = clamp(u * 1.6), y = 452 - 330 * (1 - w * w), s = w === 1 ? sin(clamp((u - 0.62) * 4) * PI) : 0; g.save(), g.translate(0, y - 8), g.scale(1 + 0.25 * s, 1 - 0.25 * s), k === "fut" ? (g.translate(0, -84), g.rotate(t * 3), g.translate(0, 84)) : g.rotate(0.5 * (1 - w)), combattant(g, f, k, q_.m + q_.c, 0, 0, 2.5, 1, q_), g.restore(), u > 0.62 && u < 1.2 && pouf(g, 0, 448, 190, (u - 0.62) / 0.58, 9); }
  else for (let i = 0; i < min(3, F.n); i++) { const q = u < 0.3 ? (1 - u / 0.3) ** 2 : 0, tape = coup < 0.3 ? sin((coup / 0.3) * PI) : 0; g.save(), g.translate((F.n > 1 ? [-92, 92, 0][i] : 0) + 30 * tape * (F.portee < 1.2 ? 1 : -0.3), 452 + (i === 2 ? 10 : 0) - 300 * q - (marche ? 10 * abs(sin(t * 7 + i)) : 0)), g.rotate(marche ? 0.06 * sin(t * 7 + i) : 0.14 * tape), g.scale(1 + 0.08 * tape, 1 - 0.06 * tape + 0.25 * q), combattant(g, f, k, image(t * 1.3 + i, coup, marche, t, q_), 0, 0, k === "tank" ? 2 : F.n > 1 ? 2.1 : 2.4, 1, q_), g.restore(); }
  if (!F.sort && coup < 0.2 && u > 1.6 && !F.soigne && F.mal) etoile(g, 130, 380, 46 * back(coup * 9), "#fff", floor(u * 1.4), 9, 0.48, 7);
  g.restore(), box(g, -206, 156, 412, 330, 28), (g.strokeStyle = ENCRE), (g.lineWidth = 6), g.stroke();
  g.save(), g.translate(-196, 168), g.scale(v, v), rond(g, ENCRE, 0, 0, 46), rond(g, "#a24be8", 0, 0, 38), write(g, String(F.prix), 0, 3, { size: 56, color: "#fff" }), g.restore();
  write(g, NOMS_CARTES[f][k][0], 0, 528, { size: 52, w: 400, rows: 1, color: ENCRE }), pave(g, fonce, -90, 560, 180, 38, 19), write(g, role, 0, 580, { size: 24, color: "#fff" }), write(g, NOMS_CARTES[f][k][1], 0, 638, { size: 30, w: 390, rows: 2, color: "#5a2a55", family: "'Archivo Variable', sans-serif", weight: 700 });
  jauges(k).filter(([, n]) => n > 0).slice(0, 4).forEach(([s, n], i, l) => { const x = (i - (l.length - 1) / 2) * 104; write(g, s, x, 700, { size: 21, color: "#5a2a55", family: "'Archivo Variable', sans-serif", weight: 700 }); for (let q = 0; q < 5; q++) pave(g, q < n * clamp(u * 3) ? fonce : "#e2d2bd", x - 42 + q * 17, 718, 14, 22, 5); });
  if (NOUVELLES.includes(k)) mot(g, "NOUVELLE", 132, 158, 40 * v, "#ffcf3f", 0.12);
  g.restore();
}
/** Eight cards each. */
async function choisit(j: Jeu, f: Famille, ensemble: boolean, prepare: (() => boolean) | null): Promise<[Carte[], Carte[]]> {
  const quand = j.temps, l: Vraie[][] = [[], []], pret = [false, false], poses = [new Map<Vraie, number>(), new Map<Vraie, number>()], file = [...shuffle(NOUVELLES as Vraie[]), ...shuffle((CARTES as Vraie[]).filter((k) => !NOUVELLES.includes(k)))], tampon = [0, 0];
  let revele = 0;
  j.tableau((g) => {
    const t = j.temps, u = t - quand, n = floor(u / 3.6), dernier = revele ? t - revele : -1;
    if (prepare?.()) prepare = null;
    g.drawImage(affiche(), 0, 0), write(g, revele ? "À table !" : ensemble ? "Vos cartes, contre les siennes" : j.camps ? "Huit cartes par équipe" : "Huit cartes chacun", 800, 66, { size: 74 * back(clamp(u * 2)), color: "#fff6e2", shade: ENCRE });
    if (!revele) vitrine(g, f, file[n % file.length], u - n * 3.6, t);
    DEUX.forEach((i) => {
      const x = i ? 1330 : 270, on = pret[i], ouvert = ensemble || revele > 0, z = 104;
      (g.fillStyle = ENCRE), disc(g, x, 218, 92), g.fill(), tete(g, j.nom(i), x, 218, 84, { t, joie: on ? 1 : 0.3 });
      write(g, ouvert && l[i].length === 8 ? nomDeck(l[i]) : maj(nomDe(j, i)), x, 344, { size: 42, w: 500, rows: 1, color: "#fff6e2", shade: ENCRE });
      for (let q = 0; q < 8; q++) {
        const X = x - 2 * (z + 14) + 7 + (q % 4) * (z + 14), Y = 384 + floor(q / 4) * 168, c = l[i][q], a = c ? clamp((t - (poses[i].get(c) ?? 0)) * 4) : 0, r = revele && !ensemble ? clamp((dernier - 0.1 - q * 0.07) * 4) : 1;
        box(g, X - 1, Y - 1, z + 2, z * 1.42 + 2, 14), (g.fillStyle = "rgba(30,8,40,.38)"), g.fill(), (g.setLineDash([12, 9])), (g.strokeStyle = "rgba(255,246,226,.5)"), (g.lineWidth = 4), g.stroke(), g.setLineDash([]);
        if (!c) continue;
        const face = ouvert && r > 0.5, e = ouvert && !ensemble ? abs(cos(r * PI)) : 1, k = 0.55 + 0.45 * back(a);
        g.save(), g.translate(X + z / 2, Y + z * 0.71), g.scale(k * max(0.04, e), k), g.rotate((1 - a) * 0.3), face ? carte(g, f, c, -z / 2, -z * 0.71, z, { R: 1.3 }) : dos(g, -z / 2, -z * 0.71, z), g.restore();
      }
      if (ouvert && l[i].length) write(g, `Coût moyen : ${String(prixMoyen(l[i])).replace(".", ",")}`, x, 742, { size: 26, color: "#fff6e2", family: "'Archivo Variable', sans-serif", weight: 700 });
      if (on && !revele) mot(g, "PRÊT !", x, 440, 92 * back(clamp((t - tampon[i]) * 4)), "#ffcf3f", i ? 0.12 : -0.12);
    });
    if (revele && !ensemble) mot(g, "VS", 800, 430, 190 * back(clamp(dernier * 2.4)), "#ffcf3f", -0.08);
  });
  j.horloge = 830, j.compte(80);
  j.tous({ t: "deck", f, reste: j.reste, pris: false });
  j.ecoute = (i, r) => {
    if (r.r !== "deck" || !Array.isArray(r.l) || revele) return;
    const n = (r.l as Vraie[]).filter((k, q) => CARTES.includes(k) && r.l.indexOf(k) === q).slice(0, 8), ok = r.ok && deckBon(n);
    for (const k of n) if (!l[i].includes(k)) poses[i].set(k, j.temps + (n.length - l[i].length > 2 ? n.indexOf(k) * 0.05 : 0));
    if (n.join() !== l[i].join()) j.sono.jouer("carte", { vol: 0.5, rate: 0.9 + 0.2 * random() });
    l[i] = n; if (ok && !pret[i]) (tampon[i] = j.temps), j.sono.jouer("tampon", { vol: 0.8 }); pret[i] = ok;
  };
  j.temoin = () => ({ jeu: "bataille", decks: l, pret, parti: false });
  void j.dire(j.une(ensemble ? "alliance_choix" : "bataille_choix")).catch(() => 0);
  let presse = false;
  await j.jusqua(() => { if (!presse && u40()) (presse = true), void j.dire(j.une("bataille_presse")).catch(() => 0); return pret.every(Boolean); }, 80);
  function u40() { return pret.some(Boolean) && !pret.every(Boolean) && j.temps - quand > 34; }
  (j.ecoute = null), j.compte(null);
  // Not finished: it is finished for them.
  DEUX.forEach((i) => { const m: Vraie[] = l[i]; if (!deckBon(l[i] as unknown)) l[i] = m.length > 3 ? [...m, ...shuffle((CARTES as Vraie[]).filter((k) => !m.includes(k)))].slice(0, 8) : auHasard(); l[i].forEach((k) => poses[i].has(k) || poses[i].set(k, j.temps)); });
  (revele = j.temps), j.sono.jouer(ensemble ? "invoque" : "clairon", { vol: 0.7 }), j.tous({ t: "mur", mot: "À table !" });
  await j.attendre(ensemble ? 1.4 : 2.8);
  return [l[0], l[1]];
}
async function combat(j: Jeu, ensemble: boolean) {
  const mode = j.mode, f: Famille = mode, sien = deckAuHasard();
  j.seuls = true, j.montreTetes = false;
  const pieces = (l: Carte[], q: Famille) => [...l, ...(l.includes("pack") ? ["bout" as const] : []), ...(l.includes("source") && !l.includes("essaim") ? ["essaim" as const] : [])].map((k): [Famille, Carte] => [q, k]);
  const deck = await choisit(j, f, ensemble, ensemble ? apprete(mode, pieces(sien, "marcel")) : null), dur = 1.12 + 0.05 * clamp(j.niveau, 0, 4);
  let aFaire: (() => boolean) | null = apprete(mode, pieces([...new Set([...deck[0], ...deck[1]])], f));
  const b = new Bataille(ensemble ? [{ camp: 0, deck: deck[0], debit: 0.6 }, { camp: 0, deck: deck[1], debit: 0.6 }, { camp: 1, deck: sien, debit: dur }] : [{ camp: 0, deck: deck[0] }, { camp: 1, deck: deck[1] }]);
  // --- The battle ---
  const s: Scene = { t: 0, mode, familles: [f, ensemble ? "marcel" : f], noms: [j.nom(0), j.nom(1)], ensemble, effets: [], joie: [0.3, 0.3] }, dt = battement(j), der: Record<string, number> = {}, vus = new Set<string>();
  let parti = 0, fin = 0, dit = -9, pensee = 0, vu = false, sig = ["", ""], tante = false, filme = 0, faits: [string, number, number, number][] = [];
  const crie = (o: Occasion, force = false) => { if (!force && (j.sono.parole || j.temps - dit < 9)) return; (dit = j.temps), void j.dire(j.une(o)).catch(() => 0); };
  /** Once an evening is enough, for each of those. */
  const remarque = (o: Occasion) => { if (!vus.has(o) && !j.sono.parole && j.temps - dit > 6) vus.add(o), crie(o); };
  const camp = (i: Qui): Camp => (ensemble ? 0 : i);
  const main = (i: Qui, neuf = false) => {
    const q = b.joueurs[i], v = { t: "arene" as const, f, main: q.main, suite: q.pile[0], mousse: Math.round(q.mousse * 100) / 100, debit: parti ? b.debit(q) : 0, camp: camp(i), tours: b.debout(), gorgees: q.gorgees, noms: s.noms, ensemble, parti: !!parti };
    const cle = JSON.stringify([v.main, v.debit, v.tours, v.gorgees]);
    if (cle === sig[i] && !neuf) return;
    (sig[i] = cle), neuf ? j.montre(i, v) : j.change(i, v);
  };
  const entend = (e: Bruit) => {
    const [n, vol, rate] = BRUIT[e.k], t = j.temps, cle = e.k + (e.k === "sort" ? e.c : ""), pan = clamp((e.x / LARGE - 0.5) * 1.4, -0.8, 0.8);
    if (e.k !== "tir") s.effets.push({ k: e.k, x: e.x, y: e.y, de: b.t, camp: e.camp, c: e.c, dx: e.dx, s: random() });
    if (e.k !== "tir" && e.k !== "pique" && e.k !== "soin" && faits.length < 9) faits.push([e.k, e.camp, Math.round(e.x * 20), Math.round(e.y * 20)]);
    if (t - (der[cle] ?? -9) > (e.k === "coup" || e.k === "tir" ? 0.16 : e.k === "soin" || e.k === "pique" ? 0.5 : 0.05)) (der[cle] = t), j.sono.jouer(n, { vol, rate: rate * (0.9 + 0.2 * random()), pan });
    if (e.k === "sort" && e.c && TOMBE[e.c]) { const [m, w, q] = TOMBE[e.c]!; j.sono.jouer(m, { vol: w, rate: q, pan, apres: FICHES[e.c].roule ? 0.2 : 0.62 }), remarque(e.c === "vortex" ? "bataille_vortex" : "bataille_sort"); }
    if (e.k === "boum") (j.scene.secousse = max(j.scene.secousse, 0.6)), remarque("bataille_boum");
    if (e.k === "croche") remarque("bataille_croche");
    if (e.k === "pose" && e.c === "taupe") j.sono.jouer("creuse", { vol: 0.6, pan }), remarque("bataille_taupe");
    if (e.k === "mort" && e.c === "tank" && (!ensemble || e.camp)) remarque("bataille_gros");
    if (e.k === "tour" || e.k === "roi") {
      const g = e.camp ? 0 : 1;
      (j.scene.secousse = e.k === "roi" ? 1.4 : 0.8), (s.joie[g] = 1), (s.joie[1 - g] = -0.9);
      DEUX.forEach((i) => j.signe(i, camp(i) === e.camp ? "non" : "oui"));
      if (e.k === "tour") crie(ensemble ? (e.camp ? "alliance_tour" : "alliance_aie") : "bataille_tour", true);
    }
    if (e.k === "pose" && e.c === "tank" && ensemble && e.camp && !tante) (tante = true), crie("alliance_tante", true);
  };
  j.tableau((g) => {
    const d = dt();
    s.t = j.temps;
    if (aFaire?.()) aFaire = null;
    if (parti && !fin) {
      for (let k = 0; k < 2; k++) b.pas(d / 2);
      for (const e of b.bruits.splice(0)) entend(e);
      if (ensemble && j.temps - pensee > 0.8) { pensee = j.temps; const p = pense(b, 2, 0.8); if (p) b.joue(2, p.c, p.x, p.y); }
      if (b.double && !vu) (vu = true), j.sono.jouer("cor", { vol: 0.8 }), crie("bataille_double", true);
      DEUX.forEach((i) => main(i));
      if (j.temps - filme > 0.12) { filme = j.temps; const film = b.photo(), tours = b.tours.map((q) => Math.round((100 * q.pv) / q.max)); DEUX.forEach((i) => j.film(i, { film, tours, mousse: Math.round(b.joueurs[i].mousse * 100) / 100, faits })), (faits = []); }
      if (b.fini !== null) fin = j.temps;
    } else if (fin) b.t += d;
    s.effets = s.effets.filter((e) => b.t - e.de < (DUREE[e.k] ?? 0.8));
    // The end is seen from closer, and slower.
    const w_ = b.fini as Camp | -1 | null, roi = fin && w_ !== null && w_ >= 0 ? b.tours.find((q) => q.roi && q.camp !== w_) : null, zoom = roi?.mort ? 1 + 0.55 * smooth((j.temps - fin) * 1.6) * (1 - smooth((j.temps - fin - 1.7) * 2)) : 1;
    g.save(); if (zoom > 1.001 && roi) { const x = roi.camp ? 1500 : 100; g.translate(x, 470), g.scale(zoom, zoom), g.translate(-x, -470); }
    champ(g, b, s), g.restore(), bandeau(g, b, s);
    if (!parti) (g.fillStyle = "rgba(14,4,18,.5)"), box(g, 0, 600, 1600, 170, 0), g.fill(), write(g, ensemble ? `${j.camps ? "Vous tous" : "Vous deux"} contre Marcel` : `${maj(nomDe(j, 0))} contre ${nomDe(j, 1)}`, 800, 688, { size: 92, w: 1500, rows: 1, color: "#fff6e2", shade: "rgba(0,0,0,.6)" });
    if (fin) {
      const u = j.temps - fin - (roi?.mort ? 2.1 : 0.7);
      if (u > 0) {
        const w = b.fini as Camp | -1, c = w === -1 ? "#fff6e2" : CAMPS[w];
        (g.fillStyle = `rgba(20,6,34,${0.6 * smooth(u * 2)})`), g.fillRect(0, 0, 1600, 900), g.save(), g.translate(800, 440), g.rotate(-0.03), g.scale(1, back(u * 3)), colleBande(g, c), g.restore();
        write(g, w < 0 ? "Personne." : ensemble ? (w ? "Marcel gagne" : "Marcel est à terre !") : `${maj(nomDe(j, w as Qui))} gagne la table !`, 800, 430, { size: 118 * back(u * 2.2), w: 1400, rows: 1, color: w < 0 ? ENCRE : "#fff6e2", shade: w < 0 ? "" : ENCRE }), mot(g, `${b.couronnes(0)} - ${b.couronnes(1)}`, 800, 610, 130 * back(clamp(u * 2 - 0.5)), "#ffcf3f", -0.04);
      }
    }
  });
  j.temoin = () => ({ jeu: "bataille", b, parti: !!parti, fini: b.fini, ensemble, conseil: DEUX.map((i) => (parti && !fin ? pense(b, i, 0.7) : null)) });
  DEUX.forEach((i) => main(i, true));
  for (const n of [3, 2, 1]) j.sono.jouer("bip", { rate: 0.8 }), (j.tampon = { mot: String(n), color: "#ffcf3f", de: j.temps }), await j.attendre(0.7);
  // The last sheets, if this wall is a slow one.
  await j.jusqua(() => !aFaire, 6);
  j.sono.jouer("cor"), (j.tampon = { mot: "À table !", color: "#2ec4a6", de: j.temps }), (parti = j.temps);
  j.ecoute = (i, r) => {
    if (r.r === "arene") {
      const ok = Number.isInteger(r.c) && r.c >= 0 && r.c < 4 && b.joue(i, r.c, r.x, r.y);
      if (!ok) j.signe(i, "non"), main(i, true);
    }
    if (r.r === "arene_bois" && b.boit(i)) j.sono.jouer(mode === "nuage" ? "taffe" : "gorgee"), s.effets.push({ k: "pose", x: camp(i) ? LARGE - 1.2 : 1.2, y: 5, de: b.t, camp: camp(i), s: 0 }), crie("bataille_bois");
  };
  await j.jusqua(() => !!fin, b.duree + 20), (j.ecoute = null);
  if (!fin) fin = j.temps;
  if (b.tours.some((q) => q.roi && q.mort)) await j.attendre(1.7);
  return b;
}
const colleBande = (g: G, c: string) => { const q = cuit(`b.${c}`, 1700, 260, 850, 130, 1, 1, (o) => { o.beginPath(), o.moveTo(-830, -86), o.lineTo(830, -100), o.lineTo(830, 92), o.lineTo(-830, 100), o.closePath(), (o.fillStyle = c), o.fill(); }, 9, 0.16); g.drawImage(q.c, -850, -130); };
const conclus = async (j: Jeu, w: Camp | -1, ensemble: boolean) => {
  const bon = ensemble ? w === 0 : w >= 0;
  j.tous((i) => ({ t: "mur", mot: w < 0 ? "Égalité" : (ensemble ? 0 : i) === w ? "Gagné !" : "Perdu…" }));
  j.sono.jouer(bon ? "gagne" : "perdu", { apres: 0.5 }), bon && j.scene.fete(800, 260, 100);
  await j.attendre(2.4);
  await j.dire(j.une(ensemble ? (w === 0 ? "alliance_ok" : "alliance_rate") : w < 0 ? "bataille_nul" : "bataille_gagne"), bon ? "choc" : "joie");
  // Fifty sheets of small people: they are not kept for the rest of the evening.
  vide("t."), vide("k."), vide("v.");
};
export const bataille: Manche["joue"] = async (j) => {
  const b = await combat(j, false), w = (b.fini ?? -1) as Qui | -1;
  if (w >= 0) (j.joie[w as Qui] = 1), (j.joie[autre(w as Qui)] = -0.9);
  await conclus(j, w, false);
  return { ok: true, duel: w, note: w < 0 ? 0.5 : clamp(0.6 + 0.13 * abs(b.couronnes(0) - b.couronnes(1))) };
};
export const alliance: Manche["joue"] = async (j) => {
  const b = await combat(j, true), ok = b.fini === 0;
  j.joie = ok ? [1, 1] : [-0.8, -0.8];
  await conclus(j, b.fini ?? -1, true);
  return { ok, note: clamp(ok ? 0.65 + 0.12 * b.couronnes(0) : max(0.1, 0.18 * b.couronnes(0))) };
};

/** The same, in the back room: each tower costs something. */
export async function baston(j: Jeu, maison: Maison, ensemble: boolean): Promise<Place> {
  const b = await combat(j, ensemble), w = b.fini ?? -1;
  if (!ensemble && w >= 0) (j.joie[w as Qui] = 1), (j.joie[autre(w as Qui)] = -0.9);
  if (ensemble) j.joie = w === 0 ? [1, 1] : [-0.8, -0.8];
  await conclus(j, w, ensemble);
  if (ensemble) {
    if (w === 0) return j.mode !== "nuage" && (await maison.marcel(1 + b.couronnes(0))), (random() < 0.5 ? 0 : 1) as Place;
    if (maison.libre()) for (const i of DEUX) await maison.donne(i, j.mode === "nuage" ? 1 : 1 + b.couronnes(1));
    return 2;
  }
  if (w === -1) return 2;
  if (maison.libre()) await maison.donne(autre(w as Qui), j.mode === "nuage" ? 1 : 1 + b.couronnes(w));
  return w as Place;
}
