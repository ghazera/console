// « Bientôt au cinéma »: a trailer with your faces in it, made up on the spot. Then, what did you see?
import { acteur, pellicule, plan, textesDuFilm, type Plan, type Plateau } from "./film-dessin";
import { DEUX, type Qui } from "./jeu";
import { CAMP } from "./joute";
import { CRITIQUES_FILM, DIALOGUES_FILM, TITRES_FILM } from "./mots-trombines";
import { maj, nomDe, son, type Manche } from "./outils";
import { back, floor, random, write } from "./pinceau";
import type { Occasion } from "./textes";
import { questions, tourne } from "./tirages";
import { INK, pave, rond } from "./traits";
import { cause, modele, pose, trombine, trombineDe } from "./trombines";

const LENT: [Plan, Occasion | null, number][] = [["monde", "affiche_monde", 4.4], ["heros", "affiche_heros", 5.4], ["danger", "affiche_danger", 4.6], ["cuisine", null, 6.6], ["fuite", "affiche_fuite", 5], ["boum", "affiche_boum", 5.6], ["amour", "affiche_amour", 5.6], ["vide", "affiche_vide", 4.8], ["presse", "affiche_presse", 6], ["titre", "affiche_titre", 3.6], ["bientot", "affiche_bientot", 2.6]];
export const film: Manche["joue"] = async (j) => {
  textesDuFilm((n) => DIALOGUES_FILM[n], (n) => CRITIQUES_FILM[n], (n) => TITRES_FILM[n]);
  await pose(j, ["normale", "peur", "amour", "colere"], "Essais caméra", "#1c0f22");
  const f = tourne(), noms: [string, string] = [maj(j.camps?.prenom(0) ?? nomDe(j, 0)), maj(j.camps?.prenom(1) ?? nomDe(j, 1))], p: Plateau = { f, noms, camp: CAMP, tete: (g, i, mine, x, y, r, o = {}) => trombine(g, trombineDe(j, i, mine), modele(j, i), x, y, r, { t: j.scene.t, joie: mine === "amour" ? 1 : mine === "peur" ? -1 : 0, ...o }) };
  // What the voice says is chosen before the pictures: they have to agree.
  const dites: Partial<Record<Plan, string>> = {};
  for (const [k, o] of LENT) if (o) { const id = j.une(o), n = Number(id.split(".")[1]); (dites[k] = id), k === "monde" && (f.monde = n), k === "danger" && (f.danger = n), k === "titre" && (f.titre = n); }
  const colles = questions(f, noms), ordre = LENT.map((x) => x[0]), score = [0, 0];
  let ici = -1, depuis = 0, dur = 1, fin = false, q = -1, rep = [-1, -1], juge = -9, salle = 0;
  j.seuls = true, (j.ligne = 1400), (j.montreTetes = false);
  j.tableau((g) => {
    const T = j.scene.t, t = j.temps;
    if (!fin) {
      if (ici < 0) { (g.fillStyle = "#050208"), g.fillRect(0, 0, 1600, 900); const u = t - depuis; write(g, String(Math.max(1, 3 - floor(u))), 800, 460, { size: 300 * (1 - 0.3 * (u % 1)), color: "#fff6e2" }), (g.strokeStyle = "rgba(255,246,226,.6)"), (g.lineWidth = 9), g.beginPath(), g.arc(800, 450, 250, -Math.PI / 2, -Math.PI / 2 + (u % 1) * Math.PI * 2), g.stroke(), pellicule(g, T); return; }
      plan(g, ordre[ici], t - depuis, dur, T, p), pellicule(g, T);
      return;
    }
    // The lights go up: a small cinema, two seats taken.
    (g.fillStyle = "#1c0f22"), g.fillRect(0, 0, 1600, 900); for (const s of [0, 1]) for (let a = 0; a < 5; a++) pave(g, a % 2 ? "#7a1f34" : "#96283f", s ? 1600 - (a + 1) * 42 : a * 42, 0, 43, 900, 0);
    pave(g, INK, 246, 46, 1108, 520, 14), pave(g, "#fdf3dc", 258, 58, 1084, 496, 8);
    const c = colles[q];
    if (c) {
      const u = t - salle, r = juge > 0 ? t - juge : -1; write(g, c.dit, 800, 166, { size: 58, w: 1000, rows: 2, color: INK });
      c.l.forEach((x, n) => { const X = n % 2 ? 1064 : 536, y = 316 + floor(n / 2) * 128, k = back(u * 4 - n * 0.35), bon = r >= 0 && n === c.bon; if (k <= 0) return; g.save(), g.translate(X, y), g.scale(k * (bon ? 1.05 : 1), k * (bon ? 1.05 : 1)), (g.globalAlpha = r >= 0 && !bon ? 0.35 : 1), pave(g, INK, -246, -54, 492, 108, 24), pave(g, bon ? "#57c98a" : "#ffcf3f", -239, -47, 478, 94, 18), write(g, x, 0, 2, { size: 40, w: 440, rows: 2, color: INK }), g.restore(); if (r >= 0) DEUX.forEach((i) => rep[i] === n && trombine(g, trombineDe(j, i, n === c.bon ? "amour" : "peur"), j.nom(i), X + (i ? 258 : -258), y + (i ? 24 : -24) - 20 * back(r * 3), 50, { t: T, bouche: n === c.bon ? cause(T, i) : 0.4 })); });
      for (let n = 0; n < colles.length; n++) rond(g, INK, 800 + (n - 2) * 44, 84, 13), rond(g, n < q ? "#ffcf3f" : n === q ? "#ff5d8f" : "#fffdf5", 800 + (n - 2) * 44, 84, 9);
    } else write(g, "FIN", 800, 310, { size: 210, color: INK });
    for (let r = 0; r < 2; r++) for (let a = 0; a < 9; a++) { const x = a * 190 + (r ? -60 : 30), y = 690 + r * 120; if (r === 0 && (a === 3 || a === 4)) DEUX.forEach((i) => a === 3 + i && acteur(g, p, i, x + 80, y + 210, 0.94, T, { pose: juge > 0 && t - juge < 2.6 ? (rep[i] === c?.bon ? "amour" : "peur") : "normale", bouche: juge > 0 && t - juge < 1.6 ? 0.5 : 0, b: rep[i] >= 0 ? [0.1, 0.9] : [0.1, 0.1] })); pave(g, INK, x - 6, y - 6, 172, 240, 34), pave(g, r ? "#6a1a2e" : "#8a2238", x, y, 160, 240, 28); }
    DEUX.forEach((i) => { const x = i ? 1440 : 160; pave(g, INK, x - 66, 596, 132, 74, 20), pave(g, CAMP[i], x - 59, 603, 118, 60, 15), write(g, String(score[i]), x, 634, { size: 46, color: INK }); });
  });
  j.temoin = () => ({ jeu: "film", plan: ici, fin, q, bon: colles[q]?.bon, rep, score, juge, f, colles, passe: () => (dur = 0) });
  j.tous({ t: "mur", mot: "Regardez bien" }), (depuis = j.temps);
  for (let n = 0; n < 3; n++) j.sono.jouer("bip", { rate: 0.7 }), await j.attendre(1);
  j.sono.musique("guet");
  for (const [k, , d] of LENT) {
    ici++, (depuis = j.temps), (dur = d);
    if (dites[k]) (dur = Math.max(d, j.sono.duree(dites[k]!) + (k === "titre" ? 1.6 : 0.8))), void j.dire(dites[k]!).catch(() => 0);
    const s = j.sono, la = depuis;
    if (k !== "cuisine" && k !== "presse") s.jouer("corne", { vol: 0.3, rate: k === "titre" ? 0.5 : 0.62 });
    if (k === "danger") s.jouer((["porte", "machine", "perce", "vague"] as const)[f.danger], { vol: 0.5, apres: 1 }), s.jouer("grogne", { vol: 0.4, apres: 1.8, rate: 0.7 });
    if (k === "cuisine") for (let n = 0; n < 3; n++) s.jouer("babil", { vol: 0.5, apres: 0.15 + (n * dur) / 3, rate: n % 2 ? 1.15 : 0.82 });
    if (k === "fuite") s.jouer("freins", { vol: 0.35, apres: 0.2 }), s.jouer("klaxon", { vol: 0.35, apres: 1.6 }), s.jouer((["claque_porte", "couac", "patin", "machine"] as const)[f.qui], { vol: 0.5, apres: 2.4 });
    if (k === "boum") for (let n = 0; n < f.boum; n++) s.jouer("explose", { vol: 0.55, apres: 0.4 + (n * (dur - 1)) / f.boum, rate: 0.85 + 0.1 * (n % 3), pan: (n % 2 ? 1 : -1) * 0.4 });
    if (k === "amour") s.musique(null), s.jouer("mouette", { vol: 0.4, apres: 0.5 }), s.jouer("poc", { vol: 0.9, apres: dur * 0.62 + 0.05, rate: 0.7 }), s.jouer("etoiles", { vol: 0.5, apres: dur * 0.62 + 0.3 });
    if (k === "vide") s.musique("guet"), s.jouer("oh", { vol: 0.5, apres: 1.2 });
    if (k === "titre") s.jouer("tonnerre", { vol: 0.7, apres: 0.15 }), s.musique(null);
    await j.jusqua(() => j.temps - la >= dur, 14);
  }
  fin = true, (salle = j.temps), j.sono.musique("apero"), j.sono.jouer("applaudit", { vol: 0.35 }), j.sono.jouer("toux", { vol: 0.5, apres: 0.7 });
  await j.dire(j.une("affiche_quiz"));
  for (q = 0; q < colles.length; q++) {
    const c = colles[q]; (rep = [-1, -1]), (juge = -9), (salle = j.temps), j.sono.jouer("revele", { vol: 0.5 });
    j.tous({ t: "choix", dit: c.dit, options: c.l });
    j.ecoute = (i: Qui, r) => { if (r.r !== "choix" || rep[i] >= 0 || !c.l[r.i]) return; (rep[i] = floor(r.i)), (j.fait[i] = true), j.sono.jouer("tic", son(i)), j.change(i, { pris: rep[i] }); };
    j.compte(16), await j.jusqua(() => rep[0] >= 0 && rep[1] >= 0, 16), j.compte(null), (j.ecoute = null), (j.fait = [false, false]);
    await j.attendre(0.5), (juge = j.temps), j.juge(c.bon); const ok = DEUX.map((i) => rep[i] === c.bon); DEUX.forEach((i) => (ok[i] && score[i]++, (j.joie[i] = ok[i] ? 1 : -1), j.signe(i, ok[i] ? "oui" : "non")));
    j.sono.jouer(ok[0] && ok[1] ? "bon" : ok[0] || ok[1] ? "cloche" : "faux", { vol: 0.7 });
    await Promise.all([j.attendre(2.1), ok[0] && ok[1] && random() < 0.5 ? j.dire(j.une("affiche_oui")) : !ok[0] && !ok[1] ? j.dire(j.une("affiche_non")) : Promise.resolve()]);
  }
  juge = -9; const n = score[0] + score[1], ok = n >= 7;
  j.tous({ t: "mur", mot: ok ? "Public attentif" : "Public endormi" }), await j.dire(j.une(ok ? "affiche_gagne" : "affiche_perdu")), await j.attendre(0.5);
  return { ok, note: n / 10 };
};
