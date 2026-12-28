// « Sous-entendus », as the wall sees it: twenty beer mats, eight matches, and two people who thought they understood each other.
import { marcelRond } from "./arsenal";
import type { Ensemble } from "./arriere";
import type { Place } from "./cartouches";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { CAMP, claque, rayons } from "./joute";
import { unite } from "./mises";
import { LOUCHES } from "./mots-sous";
import { deNom, maj, son } from "./outils";
import { back, box, clamp, floor, lerp, max, min, random, sin, smooth, write, type G } from "./pinceau";
import type { Salle } from "./salle";
import { A_TROUVER, CARTES_S, rince, Sous, TOURS_S, type FaitS, type Moi } from "./sous";
import { allumette, BH, bock, brasier, BW, carbone, COULEURS, pose, rondelle } from "./sous-dessin";
import { tete } from "./tetes";
import type { Occasion } from "./textes";
import { pave, rond, toileDe } from "./traits";
import type { Maison } from "./tromblon";
import type { Vue } from "./vues";

const COLS = 4, X0 = 60, Y0 = 92, CW = 288, CH = 114, MX = X0 + (CW * COLS - 12) / 2, PARLE = 90, CHERCHE = 75, NOIR = 60;
const ou = (c: number): [number, number] => [X0 + (c % COLS) * CW, Y0 + floor(c / COLS) * CH];
type VueS = Extract<Vue, { t: "sous" }>;
export async function sous(j: Jeu, salle: Salle, premier: Place, maison: Maison): Promise<Place | Ensemble> {
  const p = new Sous(Array.from({ length: CARTES_S }, () => j.tire("sous", LOUCHES)), (premier < 2 ? premier : 0) as Moi), fume = j.mode === "nuage";
  /** The one under a finger, or being turned over. */
  let vise = -1, qui: Qui = 0, essai: { c: number; de: number; dit: number; quoi: FaitS | null } | null = null, mots = "", motDe = -9, couleur = "#ffe36b", fini = -9, noir = 0, feu = { de: 0, s: 1 }, serie = 0, fautes = 0, libre = false, compteur = -9, paye = false;
  let demande = "" as "" | "aide" | "stop";
  const venu = p.mots.map(() => -9), pris = p.mots.map(() => Infinity), rate = DEUX.map(() => p.mots.map(() => -9));
  const crie = (m: string, c = "#ffe36b") => ((mots = m), (motDe = j.temps), (couleur = c)), parle = (o: Occasion) => j.dire(j.une(o)).catch(() => undefined);
  let bois: HTMLCanvasElement | null = null;
  // --- The picture ----------------------------------------------------------------------------------
  const planche = (g: G) => {
    const w = CW * COLS + 24, h = CH * 5 + 22;
    pave(g, "rgba(0,0,0,.45)", 8, 12, w, h, 22), pave(g, "#2a120e", 0, 0, w, h, 22), pave(g, "#6d3a22", 6, 6, w - 12, h - 12, 17), g.save(), box(g, 6, 6, w - 12, h - 12, 17), g.clip();
    for (let i = 0; i < 30; i++) (g.fillStyle = i % 2 ? "rgba(30,8,0,.16)" : "rgba(255,206,150,.07)"), g.fillRect(6, 6 + i * 20 + 5 * sin(i * 3.1), w, 8 + 5 * sin(i * 1.7));
    for (const [x, y, r] of [[210, 160, 58], [820, 410, 66], [1010, 130, 50], [420, 500, 60]]) (g.strokeStyle = "rgba(255,214,160,.10)"), (g.lineWidth = 7), g.beginPath(), g.arc(x, y, r, 0, 6.29), g.stroke();
    g.restore();
  };
  const bloc = (g: G, c: number, now: number, T: number) => {
    const u = now - venu[c];
    if (u < 0) return;
    const [x, y] = ou(c), k = smooth(u * 3.4), prisU = now - pris[c], e = essai?.c === c ? essai : null, la = vise === c || !!e, brule = p.brule === c && fini > 0 ? now - fini : -1;
    g.save(), g.translate(x + BW / 2, y + BH / 2 + (1 - k) * -260), g.rotate((1 - k) * 0.9 * (c % 2 ? 1 : -1) + 0.012 * sin(c * 5.3));
    let s = 1;
    if (la) s = e ? (e.quoi ? lerp(1.3, 1, smooth((now - e.dit - 0.5) * 3)) : 1.1 + 0.2 * smooth((now - e.de) * 2)) : 1.05;
    if (e && !e.quoi) g.rotate(0.03 * sin(T * 43) * smooth((now - e.de) * 1.4));
    const tourne = e?.quoi ? Math.abs(Math.cos(clamp((now - e.dit) * 3.4) * Math.PI)) : 1;
    g.scale(s, s * max(0.03, tourne));
    if (la && brule < 0) pave(g, e?.quoi ? (e.quoi === "oui" || e.quoi === "gagne" ? COULEURS.oui : e.quoi === "mort" || e.quoi === "perdu" ? COULEURS.mort : "#cdbcd2") : `rgba(255,227,107,${0.75 + 0.25 * sin(T * 7)})`, -BW / 2 - 8, -BH / 2 - 7, BW + 16, BH + 12, 23);
    if (prisU >= 0) g.globalAlpha = lerp(1, 0.5, clamp(prisU * 2));
    if (brule < 0.9) g.drawImage(bock(p.mots[c]), -BW / 2, -BH / 2, BW, BH);
    if (brule >= 0) (g.globalAlpha = clamp(brule * 1.3)), g.drawImage(carbone(), -BW / 2, -BH / 2, BW, BH);
    g.globalAlpha = 1;
    // Both keys, once nothing can be done about it.
    if (fini > 0 && now - fini > 2.2 && p.pris[c] === null && brule < 0) DEUX.forEach((i) => { const q = p.cle[i][c], v = back((now - fini - 2.2 - c * 0.03) * 3); q !== "non" && v > 0 && (pave(g, "#1d0a22", i ? BW / 2 - 40 : -BW / 2 + 4, -BH / 2 + 4, 36, 30 * v, 9), pave(g, COULEURS[q], i ? BW / 2 - 37 : -BW / 2 + 7, -BH / 2 + 7, 30, max(0, 30 * v - 6), 7)); });
    DEUX.forEach((i) => p.vide[i][c] && prisU < 0 && rondelle(g, BW / 2 - 34 - (i === 0 && p.vide[1][c] ? 52 : 0), 20, 21, CAMP[i], (now - rate[i][c]) * 3));
    if (p.vide[0][c] && p.vide[1][c]) pave(g, "rgba(30,12,24,.5)", -BW / 2, -BH / 2, BW, BH - 4, 17);
    if (prisU >= 0) { const v = clamp(prisU * 5), q = p.pris[c]; pose(g, j.mode, 92, -6 - (1 - v * v) * 210, q === null ? "#fff" : CAMP[q], T + c, 0.98 + 0.12 * sin(min(1, prisU * 2) * 9) * max(0, 1 - prisU * 2)); }
    if (brule >= 0) brasier(g, -BW / 2, -BH / 2, BW, BH, T, 1.5 * smooth(brule * 2) * (1 - 0.55 * smooth((brule - 3) * 0.6)));
    g.restore();
  };
  const camp = (g: G, i: Qui, now: number, T: number) => {
    const x = i ? 1060 : 212, y = 762, donne = p.donne === i, tour = p.phase === "noir" || (p.phase === "donne" ? donne : !donne), w = 330, h = 128, k = back((now - debut) * 1.6 - 0.3 - i * 0.15);
    if (k <= 0) return;
    g.save(), g.translate(x, y + (1 - k) * 200);
    if (tour && fini < 0) (g.fillStyle = `rgba(255,227,107,${0.55 + 0.25 * sin(T * 5)})`), box(g, -w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 32), g.fill();
    pave(g, "rgba(0,0,0,.4)", -w / 2 + 4, -h / 2 + 9, w, h, 26), pave(g, CAMP[i], -w / 2, -h / 2, w, h, 26), pave(g, "#24102c", -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 22);
    tete(g, j.nom(i), -w / 2 + 66, 2, 48, { t: T, joie: j.joie[i] });
    write(g, maj(salle.nom(i)), -w / 2 + 126, -28, { w: 188, size: 27, rows: 1, color: CAMP[i], align: "left" });
    write(g, fini > 0 ? "" : p.phase === "noir" ? "à tâtons" : p.phase === "donne" ? (donne ? "cherche un mot" : "tend l’oreille") : donne ? "se tait" : "cherche", -w / 2 + 126, 14, { w: 186, size: 27, rows: 2, color: tour ? "#ffe36b" : "#cdbcd2", align: "left" });
    g.restore();
  };
  const debut = j.temps;
  const peint = (g: G, u: number) => {
    const now = j.temps, T = j.scene.t, m = j.marcel;
    noir += ((p.phase === "noir" || (fini > 0 && !p.gagne) ? 1 : 0) - noir) * 0.05, (m.regard = essai || vise >= 0 ? { x: -900, y: -300 } : { x: p.donne ? -500 : -1100, y: 40 });
    salle.table(g), salle.ombre(g), g.drawImage((bois ??= toileDe(CW * COLS + 40, CH * 5 + 44, planche)), X0 - 14, Y0 - 14);
    if (noir > 0.02) (g.fillStyle = `rgba(6,2,14,${0.66 * noir})`), g.fillRect(-1600, -900, 4800, 2700);
    const ordre = p.mots.map((_, c) => c).sort((a, b) => Number(a === vise || a === essai?.c || a === p.brule) - Number(b === vise || b === essai?.c || b === p.brule));
    for (const c of ordre) { const la = c === vise || c === essai?.c || (fini > 0 && c === p.brule); noir > 0.02 && !la && (g.globalAlpha = 1), bloc(g, c, now, T); }
    if (noir > 0.02 && fini < 0) { (g.fillStyle = `rgba(6,2,14,${0.4 * noir})`), g.fillRect(-1600, -900, 4800, 2700); const l = essai?.c ?? vise; if (l >= 0) { bloc(g, l, now, T); const [x, y] = ou(l); allumette(g, x + BW + 6, y - 6, 74, 0.6, true, T, 0.35); } }
    // --- The matches: one a turn, and it burns while one thinks.
    pave(g, "rgba(20,8,24,.78)", 398, 706, 478, 116, 24);
    for (let i = 0; i < TOURS_S; i++) { const use = i < TOURS_S - p.reste, la = !use && i === TOURS_S - p.reste && fini < 0 && (p.phase === "donne" || p.phase === "cherche"), v = back((now - debut - 0.6 - i * 0.07) * 3); if (v > 0) allumette(g, 434 + i * 57.5, 772 + (1 - v) * 90 + (la ? -8 : 0), la ? 86 : 70, use ? 0 : la ? clamp(1 - (now - feu.de) / feu.s, 0.05, 0.99) : 1, la, T, use ? 0.16 * sin(i * 4) : 0.03 * sin(i * 3)); }
    DEUX.forEach((i) => camp(g, i, now, T));
    // --- The word being looked for: only how many.
    const indice = !!p.aide && p.phase === "cherche", w = indice ? 1140 : 640, c = indice ? "#ff9ac0" : p.phase === "noir" ? "#ff7a5c" : CAMP[p.donne];
    if (fini < 0) {
      const v = now - compteur, z = p.phase === "cherche" && v < 0.5 ? 1 + 0.25 * (1 - smooth(v * 2)) : 1, dit = p.phase === "noir" ? "Dans le noir : plus une erreur" : p.phase === "donne" ? `${maj(salle.nom(p.donne))} cherche un mot` : p.aide ? `« ${LOUCHES[p.mots[p.aide.c]][1]} »` : `Un mot ${deNom(j, p.donne)}, pour ${p.combien}`;
      g.save(), g.translate(MX, 46), g.scale(z, z), pave(g, c, -w / 2, -31, w, 62, 20), pave(g, "#1d0a22", -w / 2 + 4, -27, w - 8, 54, 17), write(g, dit, p.phase === "cherche" ? (indice ? 24 : -52) : 0, 3, { w: w - (p.phase === "cherche" ? 150 : 50), size: 36, rows: 1, color: "#ffe36b" }), indice && marcelRond(g, -w / 2 + 34, 0, 23, T);
      if (p.phase === "cherche" && !p.aide) for (let i = 0; i < p.combien; i++) rond(g, i < p.faits ? COULEURS.oui : "rgba(255,255,255,.22)", w / 2 - 30 - (p.combien - 1 - i) * 27, 0, 10);
      g.restore();
    }
    pave(g, "#1d0a22", 1236, 20, 150, 60, 20), write(g, `${p.trouve} / ${A_TROUVER}`, 1311, 53, { size: 38, rows: 1, color: p.trouve > 8 ? "#8ff0b4" : "#fff6e2" });
    if (fini > 0 && p.gagne) (g.fillStyle = `rgba(12,2,16,${0.6 * smooth(now - fini)})`), g.fillRect(-1600, -900, 4800, 2700), rayons(g, MX, 380, 760, T * 2, "#ffcf3f", 0.3), write(g, "Tous trouvés !", MX, 380, { size: 130 * back((now - fini) * 2), w: 1100, rows: 1, color: "#ffe36b", shade: "rgba(0,0,0,.6)" });
    salle.verre(g, u), claque(g, mots, MX, 330, now - motDe, 116, couleur);
  };
  // --- The telephones -------------------------------------------------------------------------------
  const cout = fume ? "" : `1 ${unite(j.mode, 1)}`;
  const vue = (i: Qui): VueS => {
    const donne = p.donne === i, de = (p.phase === "noir" ? 1 - i : p.donne) as Moi, ph: VueS["ph"] = fini > 0 ? "fini" : p.phase === "noir" ? "noir" : p.phase === "donne" ? (donne ? "donne" : "ecoute") : donne ? "tais" : "cherche";
    return { t: "sous", ph, mots: p.mots, cle: ph === "cherche" || ph === "noir" ? null : p.cle[i], pris: p.pris.map((x) => x !== null), vide: p.vide[de].slice(), vise: ph === "cherche" || ph === "tais" || ph === "noir" ? vise : -1, n: p.combien, faits: p.faits, encore: p.aFaire(de).length, aide: p.aides > 0 && ph === "donne" ? (cout || "gratuit") : "", indice: p.aide ? LOUCHES[p.mots[p.aide.c]][1] : "", autre: salle.nom((1 - i) as Place), peut: libre };
  };
  const envoie = (neuf = false) => DEUX.forEach((i) => (neuf ? j.montre(i, vue(i)) : j.change(i, vue(i))));
  j.temoin = () => ({ jeu: "sous", ph: p.phase, donne: p.donne, cherche: p.cherche, cle: p.cle, pris: p.pris, vide: p.vide, reste: p.reste, trouve: p.trouve, libre, gagne: p.gagne, fini: fini > 0 });
  j.ecoute = (i, r) => {
    if (r.r !== "sous" || !libre || fini > 0) return;
    if (r.a === "n") return void (p.phase === "donne" && p.donne === i && p.nombre(i, Number(r.v)) && envoie());
    if (r.a === "aide") return void (p.phase === "donne" && p.donne === i && p.aides > 0 && (demande = "aide"));
    if (r.a === "stop") return void (p.phase === "cherche" && p.cherche === i && p.faits > 0 && !essai && (demande = "stop"));
    const c = Number(r.v), de = (p.phase === "noir" ? 1 - i : p.donne) as Moi;
    if (essai || (p.phase !== "noir" && (p.phase !== "cherche" || p.cherche !== i)) || !p.libre(de, c)) return;
    if (p.phase === "noir" && !p.aFaire(de).length) return;
    // First where one points; then for good.
    if (r.a === "vise") (vise !== c || qui !== i) && ((vise = c), (qui = i), j.sono.jouer("pose", { ...son(i), vol: 0.5 }), envoie());
    else if (r.a === "touche" && vise === c && qui === i) essai = { c, de: j.temps, dit: 0, quoi: null }, envoie();
  };
  /** Everybody drinks, or a puff now and then. */
  const punit = async (n: number, gros = false) => { const avant = libre; (libre = false), envoie(); if (!fume) await maison.tous(n); else if ((gros || ++fautes % 3 === 0) && maison.libre()) await maison.donne(0, 1), await maison.donne(1, 1); (libre = avant), envoie(true); };
  const juge = async () => {
    const { c } = essai!, avant = p.donne, dernier = p.phase === "noir" || p.trouve > 8;
    j.sono.tais(), j.sono.jouer("roule", { vol: 0.6 }), salle.secoue(0.3), DEUX.forEach((i) => j.signe(i, "toc"));
    await j.attendre(dernier ? 2 : 1.25);
    const noirAvant = p.phase === "noir", quoi = p.touche(qui, c)!;
    (essai!.quoi = quoi), (essai!.dit = j.temps), j.sono.jouer("volet", { rate: 1.2 }), await j.attendre(0.42);
    if (quoi === "oui" || quoi === "gagne") {
      (pris[c] = j.temps), j.sono.jouer("adjuge", { vol: 0.6, apres: 0.18 }), j.sono.jouer("bon", { vol: 0.8 }), j.signe(qui, "oui"), (j.joie[0] = j.joie[1] = 0.9), serie++, envoie(), await j.attendre(0.75), (essai = null), (vise = -1), envoie();
      if (quoi === "gagne") return;
      if (serie === 3 && !noirAvant) crie(fume ? "Trois de suite !" : `Marcel : 1 ${unite(j.mode, 1)}`), await Promise.all([parle("sous_serie"), fume ? j.attendre(1.2) : maison.marcel(1)]);
      else if (random() < 0.34) await parle("sous_oui");
      return;
    }
    DEUX.forEach((i) => j.signe(i, "non")), (j.joie[0] = j.joie[1] = -0.8), (serie = 0);
    if (quoi === "mort" || quoi === "perdu") return void ((vise = -1), envoie());
    (rate[avant][c] = j.temps), j.sono.jouer("faux", { vol: 0.7 }), envoie(), await j.attendre(0.7), (essai = null), (vise = -1), envoie();
    await parle(fume ? "sous_non_nuage" : "sous_non");
    if (!fume) crie(`1 ${unite(j.mode, 1)} chacun`, "#ff9a5c");
    await punit(1);
  };
  // --- The game -------------------------------------------------------------------------------------
  j.tableau(peint), (j.seuls = true), (j.ligne = 1100), j.scene.pose(1386, 806, 0.86), (j.pendule = 1520), j.sono.musique("sousbock"), envoie(true);
  for (let c = 0; c < CARTES_S; c++) bock(p.mots[c]), (venu[c] = j.temps + 0.02), j.sono.jouer("bock_pose", { vol: 0.5, rate: 0.9 + 0.02 * (c % 9), pan: ((c % COLS) - 1.5) / 4, apres: 0.28 }), await j.attendre(0.085);
  await j.attendre(0.6);
  let neuf = true;
  while (p.phase !== "fini") {
    if (p.phase === "donne") {
      (libre = true), (demande = ""), (vise = -1), (feu = { de: j.temps, s: PARLE + CHERCHE }), j.sono.jouer("allumette", { vol: 0.7 }), envoie(neuf), (neuf = false), j.signe(p.donne, "toc"), j.compte(PARLE, true);
      if (p.reste === TOURS_S || random() < 0.4) void j.attendre(0.7).then(() => (p.phase === "donne" ? parle("sous_mot") : undefined));
      await j.jusqua(() => p.phase !== "donne" || !!demande, PARLE), j.compte(null);
      if (p.phase === "donne") {
        // Asked for, or nobody has said anything: he speaks instead.
        const voulu = (demande as string) === "aide", i = p.donne;
        (libre = false), envoie(), (p.aides = max(1, p.aides)), j.sono.tais();
        await parle("sous_marcel");
        if (voulu && !fume) await maison.donne(i, 1), envoie(true);
        const c = p.demande(i);
        if (c !== null) (libre = true), envoie(), await j.dire(`sous_indice.${p.mots[c]}`, "fier", "montre").catch(() => undefined);
      }
      compteur = j.temps, j.sono.jouer("revele", { vol: 0.5 }), j.signe(p.cherche, "toc");
    } else if (p.phase === "cherche") {
      (libre = true), (demande = ""), envoie(), j.compte(CHERCHE, true);
      await j.jusqua(() => !!essai || !!demande, CHERCHE), j.compte(null);
      const e = essai as { c: number } | null;
      if (e) (libre = false), await juge();
      else { (vise = -1), j.sono.jouer("carte", { vol: 0.5 }); if (!p.stop(p.cherche)) p.souffle(); (serie = 0), await j.attendre(0.4); }
    } else {
      // No matches left: they may both put a finger down, and nothing is forgiven.
      if (!paye) (paye = true), (libre = false), envoie(), j.sono.jouer("ampoule_vole"), j.sono.musique(null), crie("Plus d’allumettes", "#ff7a5c"), await parle("sous_subite"), j.sono.boucle(["coeur_peur"], 0.5);
      (libre = true), envoie(), j.compte(NOIR), await j.jusqua(() => !!essai, NOIR), j.compte(null);
      if (!essai) { const i = (p.aFaire(0).length ? 1 : 0) as Qui, l = p.mots.map((_, c) => c).filter((c) => p.libre((1 - i) as Moi, c)); (qui = i), (vise = vise >= 0 ? vise : l[floor(random() * l.length)]), (essai = { c: vise, de: j.temps, dit: 0, quoi: null }); }
      (libre = false), envoie(), await juge();
    }
  }
  // --- And then -------------------------------------------------------------------------------------
  (libre = false), (essai = null), (fini = j.temps), j.sono.tais(), envoie();
  const gagne = p.gagne, foisN = max(1, min(3, p.combien || 1));
  if (gagne) {
    j.sono.jouer("jackpot"), j.sono.jouer("applaudit", { vol: 0.6 }), j.scene.fete(MX, 340, 90), (j.joie[0] = j.joie[1] = 1);
    await Promise.all([parle("sous_gagne"), j.attendre(2.2)]);
    const n = fume ? 1 : rince(p.reste);
    crie(`Marcel : ${n} ${unite(j.mode, n)}`), await maison.marcel(n), await j.attendre(0.5);
  } else {
    j.sono.jouer("brule"), j.sono.jouer("pellicule_feu", { vol: 0.7, apres: 0.2 }), j.sono.jouer("oh", { apres: 0.3 }), salle.secoue(2), (j.scene.secousse = 0.6), DEUX.forEach((i) => j.signe(i, "toc"));
    await Promise.all([p.brule >= 0 && p.cle.some((k) => k[p.brule] === "mort") ? parle("sous_mort") : parle("sous_perdu"), j.attendre(4.4)]);
    crie(fume ? `1 ${unite(j.mode, 1)} chacun` : `2 ${unite(j.mode, 2)}${foisN > 1 ? ` ×${foisN}` : ""} chacun`, "#ff5d8f"), await j.attendre(1.2);
    if (fume) await punit(1, true); else await maison.tous(2 * foisN);
  }
  j.ecoute = null, j.scene.pose(730, 800, 0.96), (j.ligne = 720), (j.pendule = 1500);
  return gagne ? 3 : 2;
}
