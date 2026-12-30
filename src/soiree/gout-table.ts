// « Goûte-moi ça », as the wall sees it: two shelves of tall glasses, two secrets under two tea towels, and a flamingo who drinks the evidence.
import { marcelRond } from "./arsenal";
import type { Ensemble } from "./arriere";
import type { Place } from "./cartouches";
import { Bar, BOUTEILLES, ESSAIS, ETAGES_G, lucide, NB, plein, possibles, recette, verse, type Essai, type Verre } from "./gout";
import { bouteille, cerise, filet, glacon, torchon, verre } from "./gout-dessin";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { CAMP, claque, rayons } from "./joute";
import { unite } from "./mises";
import { deNom, maj, son } from "./outils";
import { back, clamp, floor, lerp, max, min, random, sin, smooth, write, type G } from "./pinceau";
import type { Salle } from "./salle";
import { tete } from "./tetes";
import type { Occasion } from "./textes";
import { forme, INK, pave, rond, toileDe } from "./traits";
import type { Maison } from "./tromblon";
import type { Vue } from "./vues";

/** The shelves: where the first glass stands, how far apart, and the secret at the end of each. */
const X0 = 172, PAS = 112, BASE = [272, 556] as const, GW = 74, GH = 138, SX = 1128, SW = 104, SH = 178;
/** The big one, on the felt, and the bottles that wait behind it. */
const VX = 380, VY = 868, VW = 128, VH = 228, BX = 560, BP = 96, BY = 852, BH = 172;
type VueG = Extract<Vue, { t: "gout" }>;
type Tas = (number | null)[];
interface Marque { bien: number; mal: number; de: number }
export async function gout(j: Jeu, salle: Salle, premier: Place, maison: Maison, duel = false): Promise<Place | Ensemble> {
  const fume = j.mode === "nuage", rien = (): Tas => Array.from({ length: ETAGES_G }, () => null), marc = recette();
  /** What is being poured, by whom, and when each floor went in. */
  let ph: "secret" | "joue" | "attend" | "fini" = "secret", tas: [Tas, Tas] = [rien(), rien()], ok = [false, false], coule = [-9, -9, -9, -9], libre = false, sert: Qui | 2 = 0, bar: Bar | null = null, versee: { b: number; e: number; de: number } | null = null, envol = -9, fini = -9, bus = 0, mots = "", motDe = -9, couleur = "#ffe36b", tremble = -9;
  const marques: [Marque[], Marque[]] = [[], []], neuf: [number[], number[]] = [[], []], prend = Array.from({ length: NB }, () => -9);
  const crie = (m: string, c = "#ffe36b") => ((mots = m), (motDe = j.temps), (couleur = c)), parle = (o: Occasion) => j.dire(j.une(o)).catch(() => undefined);
  /** Who looks for what on each shelf. */
  const cherche = (q: 0 | 1): Place => (duel ? q : q ? 2 : 0), cache = (q: 0 | 1): Place => (duel ? ((1 - q) as Place) : q ? 0 : 2);
  const visage = (g: G, q: 0 | 1, celui: boolean, x: number, y: number, r: number, T: number) => {
    const p = celui ? cache(q) : cherche(q);
    if (p === 2) marcelRond(g, x, y, r, T);
    else if (duel) tete(g, j.nom(p as Qui), x, y, r, { t: T, joie: j.joie[p] });
    else DEUX.forEach((i) => tete(g, j.nom(i), x + (i ? 0.52 : -0.52) * r, y + (i ? 0.16 : -0.1) * r, r * 0.76, { t: T, joie: j.joie[i] }));
  };
  // --- The picture ----------------------------------------------------------------------------------
  const etageres = (g: G) => {
    for (const y of [BASE[0] - 20, BASE[1] - 20]) {
      pave(g, "rgba(24,8,18,.86)", 10, y - 204, 1206, 262, 26), pave(g, "rgba(255,210,150,.07)", 18, y - 196, 1190, 200, 20);
      pave(g, "rgba(0,0,0,.45)", 14, y + 8, 1206, 26, 8), pave(g, "#3a1a10", 8, y, 1206, 26, 8), pave(g, "#8a4f2c", 11, y + 2, 1200, 17, 6), pave(g, "rgba(255,226,170,.3)", 14, y + 3, 1194, 4, 2);
      // Brass, and small holes for what has not been poured yet.
      for (const x of [60, 1160]) forme(g, "#c99a3a", x, y + 26, x + 26, y + 26, x + 13, y + 46);
      for (let i = 0; i < ESSAIS; i++) rond(g, "rgba(20,6,14,.5)", X0 - 14 + i * PAS, y + 10, 34, 5);
    }
  };
  let bois: HTMLCanvasElement | null = null;
  const garniture = (g: G, m: Marque, x: number, y: number, now: number) => {
    const n = m.bien + m.mal;
    if (!n) { const k = back((now - m.de - 0.3) * 3); k > 0 && write(g, "Rien", x, y + 4, { size: 30 * k, color: "#e8a7b8" }); return; }
    for (let i = 0; i < n; i++) { const u = now - m.de - i * 0.42, k = back(u * 3.4), a = x + (i - (n - 1) / 2) * 27; if (k > 0) i < m.bien ? cerise(g, a, y + 7, 12.5 * k) : glacon(g, a, y + 5, 10.6 * k, 0.2 * (i % 2 ? -1 : 1)); }
  };
  const rangee = (g: G, q: 0 | 1, now: number, T: number) => {
    const y = BASE[q], actif = ph !== "secret" && ph !== "fini" && bar?.tour === q, l = bar?.l[q] ?? [], leve = fini > 0 ? smooth((now - fini - 0.7) * 1.2) : 0, code = bar?.code[q] ?? null;
    if (actif) pave(g, `rgba(255,227,107,${0.55 + 0.25 * sin(T * 5)})`, 30, y - 146, 92, 92, 30);
    visage(g, q, false, 76, y - 100, 36, T);
    write(g, "cherche", 76, y - 38, { size: 19, color: "#ffe9a8" });
    l.forEach((e, i) => { const u = now - neuf[q][i], v = clamp(u * 1.8), k = v < 1 ? lerp(1.7, 1, smooth(v)) : 1, x = lerp(1330, X0 + i * PAS, smooth(v)), gy = lerp(y - 120, y, smooth(v)) - 60 * sin(v * 3.1416); verre(g, x, gy, GW * k, GH * k, e.v, T + i, { penche: (1 - v) * 0.7 }); if (marques[q][i]) garniture(g, marques[q][i], x, y + 31, now); });
    if (actif && l.length < ESSAIS) { const x = X0 + l.length * PAS; (g.globalAlpha = 0.35 + 0.2 * sin(T * 5)), verre(g, x, y, GW, GH, [], T), (g.globalAlpha = 1); }
    // The secret, and whose it is.
    const secoue = now - tremble < 1.2 && q === bar?.tour ? 5 * sin(T * 40) : 0;
    if (code) verre(g, SX, y, SW, SH, code, T);
    torchon(g, SX + secoue, y + 2, SW * 1.18, SH * 1.04, T + q * 2, leve, cache(q) === 2 ? "#ff7fa6" : duel ? CAMP[cache(q) as Qui] : "#5cc9ff");
    if (leve < 0.4) visage(g, q, true, SX + secoue, y - 84, 33, T);
  };
  const comptoir = (g: G, now: number, T: number) => {
    if (ph === "secret") {
      // Nobody looks: two towels and what clinks underneath.
      (duel ? DEUX : [0 as Qui]).forEach((i, _, a) => { const x = a.length > 1 ? (i ? 870 : 420) : 640, n = tas[i].filter((b) => b !== null).length, s = now - coule.reduce((m, c) => max(m, c), -9) < 0.5 ? 4 * sin(T * 50) : 0; torchon(g, x + s, 868, 150, 190, T + i, 0, duel ? CAMP[i] : "#5cc9ff"), duel ? tete(g, j.nom(i), x + s, 782, 50, { t: T, joie: 0.5 }) : DEUX.forEach((d) => tete(g, j.nom(d), x + s + (d ? 30 : -30), 780 + (d ? 7 : 0), 40, { t: T, joie: 0.5 })); for (let k = 0; k < ETAGES_G; k++) rond(g, INK, x + 142, 846 - k * 40, 15), rond(g, k < n ? "#ffe36b" : "rgba(255,255,255,.2)", x + 142, 846 - k * 40, 11); });
      return;
    }
    if (ph === "fini") return;
    const v = versee, u = v ? now - v.de : 9;
    for (let i = 0; i < NB; i++) {
      const x = BX + i * BP, la = v?.b === i && u < 0.95, k = back((now - prend[i]) * 2.4);
      if (k <= 0) continue;
      if (!la) { g.save(), g.translate(x, BY + (1 - k) * 200), bouteille(g, i, BH, T + i), g.restore(); continue; }
      // Up, over the glass, and back again.
      const vient = smooth(u * 4) * (1 - smooth((u - 0.68) * 4)), hx = lerp(x, VX + 96, vient), hy = lerp(BY, VY - VH - 96, vient), turn = -1.95 * smooth((u - 0.14) * 6) * (1 - smooth((u - 0.6) * 6));
      if (u > 0.26 && u < 0.7) filet(g, VX + 2, VY - VH - 40, VY - VH * (0.06 + 0.225 * (v.e + clamp((u - 0.28) * 2.6))), BOUTEILLES[i].c, 13, T);
      g.save(), g.translate(hx, hy), g.translate(0, -BH * 0.5), g.rotate(turn), g.translate(0, BH * 0.5), bouteille(g, i, BH, T, 0.8, turn), g.restore();
    }
    const t0 = tas[sert === 2 || !duel ? 0 : sert], part = envol > 0 ? smooth((now - envol) * 1.7) : 0, monte = v ? clamp((u - 0.3) * 2.6) : 1;
    if (part < 1) (g.globalAlpha = 1 - part ** 4), verre(g, lerp(VX, 1210, part), lerp(VY, 640, part) - 90 * sin(part * 3.1416), VW, VH, t0, T, { monte: v && t0[v.e] !== null && t0.slice(v.e + 1).every((b) => b === null) ? monte : 1, vide: true, penche: part * 0.6 }), (g.globalAlpha = 1);
    // Whose hands are on it.
    if (part <= 0) sert === 2 ? marcelRond(g, 226, 790, 52, T, 0.8) : duel ? tete(g, j.nom(sert), 226, 790, 56, { t: T, joie: j.joie[sert] }) : DEUX.forEach((i) => { const y = i ? 706 : 818; tete(g, j.nom(i), 226, y, 44, { t: T, joie: j.joie[i] }), ok[i] && (rond(g, INK, 262, y + 26, 17), rond(g, "#57c98a", 262, y + 26, 14), write(g, "✓", 262, y + 28, { size: 20, color: "#fff", family: "sans-serif", weight: 900 })); });
  };
  /** What each of them means, for as long as somebody might forget. */
  const legende = (g: G) => { pave(g, "rgba(20,8,24,.7)", 1140, 744, 236, 112, 24), cerise(g, 1176, 780, 14), write(g, "bon étage", 1204, 776, { size: 26, color: "#fff6e2", align: "left" }), glacon(g, 1176, 826, 12), write(g, "autre étage", 1204, 826, { size: 26, color: "#fff6e2", align: "left" }); };
  const peint = (g: G, u: number) => {
    const now = j.temps, T = j.scene.t;
    j.marcel.regard = ph === "secret" ? { x: 700, y: -500 } : { x: -900, y: sert === 2 ? 200 : -200 };
    salle.table(g), salle.ombre(g), g.drawImage((bois ??= toileDe(1230, 640, etageres)), 0, 0);
    ([0, 1] as const).forEach((q) => rangee(g, q, now, T)), comptoir(g, now, T), ph !== "fini" && legende(g);
    if (ph === "secret") write(g, duel ? (j.camps ? "Chaque équipe cache son verre" : "Chacun cache son verre") : "Cachez votre recette", 640, 640, { size: 46, w: 900, rows: 1, color: "#ffe36b", shade: "rgba(0,0,0,.6)" });
    if (fini > 0 && bar?.gagne !== null && bar) { const w = now - fini - 1.2, q = bar.gagne!, i = bar.l[q].length - 1; if (w > 0) rayons(g, SX, BASE[q] - 90, 300 * min(1, w * 2), T * 2, "#ffcf3f", 0.35), verre(g, SX, BASE[q], SW, SH, bar.code[q], T), verre(g, X0 + i * PAS, BASE[q], GW * 1.12, GH * 1.12, bar.l[q][i].v, T); }
    salle.verre(g, u), claque(g, mots, 640, 400, now - motDe, 116, couleur);
  };
  // --- The telephones -------------------------------------------------------------------------------
  const tour = (i: Qui) => ph === "joue" && (duel ? sert === i : sert !== 2), a = (i: Qui): 0 | 1 => (duel ? i : 0), miens = (i: Qui) => (duel ? [0, 1, 2, 3] : i ? [2, 3] : [0, 1]), haut = (q: 0 | 1) => (bar?.l[q] ?? []).map((e): Essai => ({ ...e }));
  let codes: [Verre, Verre] = [marc, marc];
  const vue = (i: Qui): VueG => ({ t: "gout", ph: ph === "secret" ? "secret" : ph === "fini" ? "fini" : tour(i) ? "joue" : "attend", v: ph === "secret" || tour(i) || !duel ? [...tas[a(i)]] : rien(), miens: miens(i), essais: haut(a(i)), code: ph === "secret" ? null : codes[duel ? i : 0], pris: ok[i], autre: salle.nom((1 - i) as Place), de: deNom(j, (1 - i) as Qui), pret: !duel && ok[1 - i], duel, encore: ESSAIS - (bar?.l[a(i)].length ?? 0) });
  const envoie = (neuve = false) => DEUX.forEach((i) => (neuve ? j.montre(i, vue(i)) : j.change(i, vue(i))));
  j.temoin = () => ({ jeu: "gout", ph, sert, libre, v: tas, ok, tour: bar?.tour ?? null, l: bar?.l ?? null, code: bar?.code ?? null, gagne: bar?.gagne ?? null, duel });
  j.ecoute = (i, r) => {
    if (r.r !== "gout" || !libre || (ph !== "secret" && !tour(i))) return;
    const t = tas[a(i)], e = Number(r.e), b = Number(r.b);
    if (r.a === "ok") return void (plein(t) && !ok[i] && ((ok[i] = true), j.sono.jouer("pose", son(i)), envoie()));
    if (!miens(i).includes(e) || ok[i]) return;
    if (r.a === "vide") return void (t[e] !== null && ((t[e] = null), (ok = duel ? ok : [false, false]), j.sono.jouer("goutte", { vol: 0.5 }), envoie()));
    if (r.a !== "verse" || !(b >= 0 && b < NB) || b % 1 || t[e] === b) return;
    (t[e] = b), (coule[e] = j.temps), duel || (ok = [false, false]), j.sono.jouer("sirop", { vol: 0.7, rate: 0.86 + 0.1 * e, pan: i ? 0.3 : -0.3 }), ph === "joue" && (versee = { b, e, de: j.temps }), envoie();
  };
  const pretes = () => (duel && ph !== "secret" ? ok[sert as Qui] : ok[0] && ok[1]);
  /** Whatever is missing when the time is up is poured by chance. */
  const finitVerre = (t: Tas) => t.forEach((b, e) => b === null && (t[e] = floor(random() * NB)));
  // --- The game -------------------------------------------------------------------------------------
  j.tableau(peint), (j.seuls = true), (j.ligne = 1100), j.scene.pose(1392, 806, 0.86), (j.pendule = 1520), j.sono.musique("sirops"), (libre = true), envoie(true);
  void parle("gout_secret"), j.compte(70), await j.jusqua(pretes, 70), j.compte(null), (libre = false);
  (duel ? tas : [tas[0]]).forEach(finitVerre), j.sono.tais();
  codes = duel ? [[...tas[0]] as Verre, [...tas[1]] as Verre] : [[...tas[0]] as Verre, marc];
  // On each shelf, what the other one hides.
  bar = new Bar(duel ? [codes[1], codes[0]] : [marc, codes[0]], (duel ? (premier < 2 ? premier : 0) : 0) as 0 | 1), (ph = "attend"), envoie(), j.sono.jouer("carte"), prend.forEach((_, i) => ((prend[i] = j.temps + 0.25 + i * 0.09), j.sono.jouer("piece_verre", { vol: 0.3, apres: 0.35 + i * 0.09, rate: 0.9 + i * 0.05 }))), await j.attendre(1.2);
  while (!bar.fini) {
    const q = bar.tour, moi = !duel && q === 1;
    sert = moi ? 2 : duel ? (q as Qui) : 0, (tas = [rien(), rien()]), (ok = [false, false]), (versee = null), (envol = -9);
    if (moi) {
      // He is thinking. One can hear it.
      (ph = "attend"), envoie();
      const v = verse(bar.l[1], j.mode === "eau" ? 0.8 : lucide(bus)), dit = parle(bus > 3 && j.mode !== "eau" && random() < 0.5 ? "gout_ivre" : "gout_moi");
      await j.attendre(0.8);
      for (let e = 0; e < ETAGES_G; e++) (tas[0][e] = v[e]), (versee = { b: v[e], e, de: j.temps }), j.sono.jouer("sirop", { vol: 0.6, rate: 0.86 + 0.1 * e }), await j.attendre(0.98);
      await Promise.race([dit, j.attendre(2.4)]);
    } else {
      (ph = "joue"), (libre = true), envoie(), (duel ? [q as Qui] : DEUX).forEach((i) => j.signe(i, "toc")), j.compte(duel ? 60 : 75);
      await j.jusqua(pretes, duel ? 60 : 75), j.compte(null), (libre = false), finitVerre(tas[duel ? q : 0]);
      if (versee !== null) await j.jusqua(() => j.temps - versee!.de > 0.95, 1);
    }
    // --- He tastes. It is his job.
    const v = [...tas[moi || !duel ? 0 : q]] as Verre;
    (ph = "attend"), (versee = null), envoie(), (envol = j.temps), j.sono.jouer("whoosh", { vol: 0.5 }), await j.attendre(0.5);
    j.marcel.fait(j.mode === "verre" ? "boit" : "eau"), j.sono.jouer("glou", { apres: 0.4 }), bus++, await j.attendre(1.5);
    const e = bar.goute(v), i = bar.l[q].length - 1, gagne = e.bien === ETAGES_G;
    neuf[q].push(j.temps), marques[q].push({ bien: e.bien, mal: e.mal, de: j.temps + 0.9 });
    // One at a time: that is where it hurts.
    for (let k = 0; k < e.bien + e.mal; k++) j.sono.jouer(k < e.bien ? "cerise" : "glacon", { apres: 0.95 + k * 0.42, rate: 0.9 + 0.1 * k });
    j.sono.jouer("roule", { vol: 0.35, apres: 0.4 }), envoie(), await j.attendre(1.1 + 0.42 * max(1, e.bien + e.mal));
    if (!moi) (duel ? [q as Qui] : DEUX).forEach((d) => ((j.joie[d] = gagne ? 1 : e.bien > 1 ? 0.6 : e.bien + e.mal ? 0 : -0.8), e.bien + e.mal === 0 && j.signe(d, "non")));
    if (bar.fini) break;
    if (moi) {
      // He is getting warm: one drinks to that.
      if (e.bien === 3) (tremble = j.temps), crie("Il brûle !", "#ff7a5c"), await parle("gout_presque");
      if (e.bien === 3 && !fume) await maison.tous(1), envoie(true);
    } else {
      const o: Occasion = e.bien + e.mal === 0 ? "gout_rien" : e.bien === 3 ? "gout_presque" : e.bien + e.mal === 4 ? "gout_mal" : e.bien + e.mal > 1 ? "gout_mieux" : "gout_peu";
      if (e.bien + e.mal === 0) (tremble = j.temps), crie(fume ? "Rien !" : duel ? `1 ${unite(j.mode, 1)}` : `1 ${unite(j.mode, 1)} chacun`, "#ff9a5c"), j.sono.jouer("faux", { vol: 0.6 });
      if (e.bien !== 3 || random() < 0.6 || i < 2) await parle(o);
      if (e.bien + e.mal === 0 && !fume) { if (duel) await maison.sert(q as Qui, 1, false); else await maison.tous(1); envoie(true); }
    }
  }
  // --- The towels come off --------------------------------------------------------------------------
  const g0 = bar.gagne, n = g0 === null ? 0 : bar.l[g0].length, fois = n <= 4 ? 2 : 1;
  (ph = "fini"), (fini = j.temps), (libre = false), j.sono.tais(), envoie(), j.sono.jouer("roule", { vol: 0.7 }), await j.attendre(1.1), j.sono.jouer(g0 === null ? "perdu" : "revele"), salle.secoue(0.8);
  if (g0 === null) return await parle("gout_sec"), await j.attendre(0.6), fin(), possibles(bar.l[0]).length <= possibles(bar.l[1]).length ? (duel ? 0 : 3) : duel ? 1 : 2;
  const roi = cherche(g0), dose = (b: number) => (fume ? `1 ${unite(j.mode, 1)}` : `${b} ${unite(j.mode, b)}${fois > 1 ? " ×2" : ""}`);
  j.sono.jouer("gong"), j.sono.jouer("applaudit", { vol: 0.6, apres: 0.4 }), j.scene.fete(SX, 340, 80), DEUX.forEach((i) => ((j.joie[i] = roi === i || (!duel && roi === 0) ? 1 : -0.9), j.signe(i, j.joie[i] > 0 ? "oui" : "non")));
  await Promise.all([parle(duel ? "gout_duel_trouve" : g0 ? "gout_moi_trouve" : "gout_trouve"), j.attendre(2.4)]);
  if (fois > 1) crie(`En ${n} verres !`), await j.attendre(1.3);
  if (duel) crie(`${maj(salle.nom((1 - g0) as Place))} : ${dose(2)}`, "#ff5d8f"), await j.attendre(0.9), (!fume || maison.libre()) && (await maison.donne((1 - g0) as Qui, fume ? 1 : 2 * fois));
  else if (g0) { crie(`${dose(2)} chacun`, "#ff5d8f"), await j.attendre(0.9); if (!fume) await maison.tous(2 * fois); else if (maison.libre()) await maison.donne(0, 1), await maison.donne(1, 1); }
  else crie(`Marcel : ${dose(2)}`), await j.attendre(0.6), await maison.marcel(fume ? 1 : 2 * fois);
  return fin(), duel || g0 ? roi : 3;
  function fin() { (j.ecoute = null), j.scene.pose(730, 800, 0.96), (j.ligne = 720), (j.pendule = 1500); }
}
