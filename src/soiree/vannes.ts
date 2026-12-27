// One question, three stupid answers: theirs, and his. Voting for his costs something.
import { marcelRond } from "./arsenal";
import type { Place } from "./cartouches";
import { Estrade } from "./estrade";
import { contient, prefere } from "./gouts";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { cadre, CAMP, cote, rayons } from "./joute";
import { unite } from "./mises";
import { IMPOSES, VANNES, type Vanne } from "./mots-vannes";
import { CX, son, type Manche } from "./outils";
import { tableau } from "./papier";
import { back, box, clamp, disc, floor, lerp, max, min, pick, random, shuffle, sin, smooth, TEXTE, write, type G } from "./pinceau";
import type { Salle } from "./salle";
import { SCENES, type Scene } from "./scenes";
import { tete } from "./tetes";
import { pave, rond } from "./traits";
import type { Maison } from "./tromblon";
import type { Occasion } from "./textes";

type Carte = { p: Place; mot: string; soufflee: boolean; place: boolean; voix: Qui[] };
type Sorte = "mot" | "message" | "scene";
interface Hote {
  /** Where the middle of it all is; everything is painted around it. */
  pose: (peins: (g: G, t: number) => void) => void;
  marque: (p: Place, n: number) => void;
  /** Somebody laughed at the bird: it has to be paid for. */
  paye: (i: Qui) => Promise<void>;
  prix: string;
}
const LETTRES = ["A", "B", "C"], ENCRE = "#3a1a2e", PAPIER = "#fff6e2";
const etoile = (g: G, x: number, y: number, r: number, c: string) => {
  g.fillStyle = c, g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r;
    g.lineTo(x + Math.cos(a) * q, y + sin(a) * q);
  }
  g.fill();
};
/** The question, on whatever it was written on: about 900 by 380, around (0, 0). */
function question(g: G, v: Vanne, s: Scene | null, t: number, impose: string) {
  if (s) cadre(g, -400, -225, 800, 450, () => (g.translate(-400, -225), g.scale(0.5, 0.5), tableau(g, s, t)), 26);
  else if (v.k === "sms") {
    const nom = v.de!, l = 760;
    pave(g, "rgba(0,0,0,.35)", -l / 2 + 6, -176, l, 380, 54), pave(g, "#f1ecf7", -l / 2, -190, l, 380, 54);
    rond(g, "#b7a6d6", -l / 2 + 74, -128, 38), write(g, nom === "Numéro inconnu" ? "?" : nom.split(" ").pop()![0].toUpperCase(), -l / 2 + 74, -126, { size: 44, color: "#fff" });
    write(g, nom, -l / 2 + 130, -128, { size: 40, align: "left", color: ENCRE }), g.fillStyle = "rgba(58,26,46,.14)", g.fillRect(-l / 2 + 30, -78, l - 60, 3);
    pave(g, "#fff", -l / 2 + 34, -54, 600, 118, 40), write(g, v.q, -l / 2 + 334, 6, { size: 42, w: 550, rows: 2, color: ENCRE, family: TEXTE, weight: 700 });
    // The answer that does not come.
    pave(g, "#ff5d8f", l / 2 - 214, 84, 180, 76, 38);
    for (let i = 0; i < 3; i++) rond(g, "#fff", l / 2 - 164 + i * 40, 122 - 9 * max(0, sin(t * 6 - i)), 10);
  } else if (v.k === "avis") {
    pave(g, "rgba(0,0,0,.35)", -404, -156, 820, 340, 30), pave(g, "#fff", -410, -170, 820, 340, 30);
    write(g, v.q[0].toUpperCase() + v.q.slice(1), 0, -96, { size: 58, w: 760, rows: 1, color: ENCRE });
    for (let i = 0; i < 5; i++) etoile(g, (i - 2) * 88, 8, 38, i ? "#e6dfe8" : "#ffb300");
    write(g, "Une étoile. Pourquoi ?", 0, 108, { size: 42, color: "#8d7a92", family: TEXTE, weight: 700 });
  } else if (v.k === "sigle") {
    const l = v.q.split(".").filter(Boolean), w = min(170, 800 / l.length);
    l.forEach((c, i) => {
      const x = (i - (l.length - 1) / 2) * (w + 14);
      g.save(), g.translate(x, -20), g.rotate(0.05 * sin(i * 2.4) + 0.02 * sin(t * 2 + i));
      pave(g, "rgba(0,0,0,.35)", -w / 2 + 5, -w / 2 + 9, w, w * 1.12, 22), pave(g, ["#ff5d8f", "#ffcf3f", "#5cc9ff", "#4fd1a5"][i % 4], -w / 2, -w / 2, w, w * 1.12, 22);
      write(g, c, 0, w * 0.07, { size: w * 0.82, color: "#fff", shade: "rgba(0,0,0,.3)" }), g.restore();
    });
    write(g, "Ça veut dire quoi ?", 0, 142, { size: 46, color: PAPIER, shade: "rgba(0,0,0,.5)" });
  } else {
    g.save(), g.rotate(-0.012);
    pave(g, "rgba(0,0,0,.35)", -442, -140, 900, 310, 26), pave(g, PAPIER, -450, -155, 900, 310, 26);
    g.strokeStyle = "rgba(226,72,122,.5)", (g.lineWidth = 5), box(g, -434, -139, 868, 278, 16), g.stroke();
    write(g, v.q, 0, 4, { size: 72, w: 800, rows: 3, color: ENCRE }), g.restore();
  }
  if (impose) g.save(), g.translate(s ? 330 : 350, s ? 226 : 182), g.rotate(-0.06 + 0.015 * sin(t * 3)), pave(g, "#ffcf3f", -168, -38, 336, 76, 20), write(g, `« ${impose} » +1`, 0, 2, { size: 40, w: 310, rows: 1, color: ENCRE }), g.restore();
}
/** One question, from the paper to the bill. */
async function tour(j: Jeu, h: Hote, sorte: Sorte, impose: string, double: boolean) {
  const s = sorte === "scene" ? SCENES[j.tire("vannes_scenes", SCENES)] : null;
  const v: Vanne = s ? { k: "scene", q: "", r: s.r } : VANNES[j.tire("vannes", VANNES, (x) => (sorte === "mot" ? x.k === "mot" : x.k !== "mot") && (!x.epice || j.epice) && (!x.nuage || j.mode === "nuage"))];
  const cartes: Carte[] = [], remis = [0, 0, 0], quand = [-9, -9, -9], fx = double ? 2 : 1;
  let phase: "ecrit" | "lis" | "vote" | "fin" = "ecrit", de = j.temps, montre = 0, neuve = -9, lit: Qui | -1 = -1, coeur: { i: Qui; de: number } | null = null, ouverte = -1, ouvertDe = -9;
  const debut = j.temps, gains: { p: Place; n: number; de: number }[] = [];
  const figure = (g: G, p: Place, x: number, y: number, r: number, joie = 0.4) => (p === 2 ? marcelRond(g, x, y, r, j.scene.t, joie) : (disc(g, x, y, r * 1.12), (g.fillStyle = CAMP[p as Qui]), g.fill(), tete(g, j.nom(p as Qui), x, y, r, { t: j.scene.t, joie })));
  h.pose((g, t) => {
    const now = j.temps, m = phase === "ecrit" ? 0 : smooth((now - de) * 2.4), k = back(clamp((now - debut) * 1.8)), q = lerp(1, s ? 0.62 : 0.56, m);
    if (double) rayons(g, 0, 380, 620, t, j.tons.or, 0.1);
    g.save(), g.translate(0, lerp(s ? 340 : 330, s ? 226 : 160, m)), g.scale(q * k, q * k), question(g, v, s, t, impose), g.restore();
    if (phase === "ecrit") {
      if (double) write(g, "Points doubles", 0, 92, { size: 46, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
      // Three desks.
      ([0, 2, 1] as Place[]).forEach((p, i) => {
        const x = (i - 1) * 330, y = 668, u = now - quand[p], ok = remis[p];
        pave(g, "rgba(0,0,0,.3)", x - 134, y - 62, 268, 152, 26);
        if (ok) {
          const b = back(clamp(u * 2.6));
          g.save(), g.translate(x + 40, y + 14 - 30 * (1 - b)), g.rotate(0.06 * (i - 1)), g.scale(b, b), pave(g, PAPIER, -80, -46, 160, 100, 10), (g.strokeStyle = "#e2487a"), (g.lineWidth = 4), g.beginPath(), g.moveTo(-80, -44), g.lineTo(0, 14), g.lineTo(80, -44), g.stroke(), rond(g, "#e2343f", 0, 12, 15), g.restore();
        } else {
          for (let l = 0; l < 3; l++) pave(g, "rgba(255,246,226,.55)", x - 24, y - 30 + l * 32, clamp((now * 0.7 + i * 0.33 - l * 0.32) % 1.3) * 130, 9, 4);
          g.save(), g.translate(x - 20 + ((now * 90 + i * 40) % 130), y + 18 + 9 * sin(now * 17 + i)), g.rotate(0.6), pave(g, "#ffcf3f", -7, -72, 14, 58, 4), pave(g, PAPIER, -7, -16, 14, 10, 2), pave(g, ENCRE, -3, -7, 6, 8, 2), g.restore();
        }
        figure(g, p, x - 88, y + 10, 46 + (ok ? 5 * sin(min(1, u * 3) * Math.PI) : 1.5 * sin(t * 3 + i)), ok ? 1 : 0.2);
      });
      return;
    }
    const haut = s ? 416 : 344, pas = s ? 130 : 152, hh = pas - 18;
    cartes.forEach((c, i) => {
      if (i >= montre) return;
      const u = back(clamp(i === montre - 1 ? (now - neuve) * 2.4 : 1)), y = haut + i * pas, vu = phase === "fin" && (ouverte < 0 ? false : ORDRE.indexOf(i) <= ouverte), ici = vu && ORDRE.indexOf(i) === ouverte ? back(clamp((now - ouvertDe) * 2.4)) : 1, moi = lit >= 0 && i === montre - 1 && phase === "lis", star = coeur && c.p === coeur.i;
      g.save(), g.translate(0, y + hh / 2), g.scale(u, u), g.rotate((i - 1) * 0.008);
      pave(g, "rgba(0,0,0,.35)", -434, -hh / 2 + 9, 930, hh, 28), pave(g, moi ? "#fff" : star ? "#ffe9a8" : PAPIER, -440, -hh / 2, 930, hh, 28);
      if (vu) g.save(), g.translate(-380, 0), g.scale(ici, ici), figure(g, c.p, 0, 0, hh * 0.36, c.voix.length ? 1 : c.p === 2 ? 0 : -0.4), g.restore();
      else rond(g, "#e2487a", -380, 0, hh * 0.3), write(g, LETTRES[i], -380, 2, { size: hh * 0.42, color: "#fff" });
      write(g, c.mot || "…", -316, 3, { size: c.mot.length > 25 ? hh * 0.36 : 54, w: 640, rows: 2, color: ENCRE, align: "left" });
      if (vu) c.voix.forEach((q, n) => { const b = back(clamp((now - (ORDRE.indexOf(i) === ouverte ? ouvertDe + 0.35 + n * 0.25 : -9)) * 3)); if (b > 0) g.save(), g.translate(440 - n * 78, 0), g.scale(b, b), figure(g, q, 0, 0, hh * 0.26, 1), g.restore(); });
      if (vu && c.soufflee) pave(g, "#8d7a92", -434, hh / 2 - 28, 108, 26, 8), write(g, "soufflée", -380, hh / 2 - 14, { size: 21, color: "#fff" });
      if (star) { const b = back(clamp((now - coeur!.de) * 2.4)); g.save(), g.translate(-436, -hh / 2 + 6), g.scale(b, b), marcelRond(g, 0, 0, 32, t, 1), g.restore(); }
      g.restore();
      const gain = gains.filter((x) => x.p === c.p).reduce((a, x) => a + x.n, 0), dern = max(-9, ...gains.filter((x) => x.p === c.p).map((x) => x.de));
      if (vu && gain) { const b = back(clamp((now - dern) * 3)); g.save(), g.translate(514, y + hh / 2), g.scale(b, b), rond(g, j.tons.or, 0, 0, 40), write(g, `+${gain}`, 0, 2, { size: 44, color: ENCRE }), g.restore(); }
    });
    // Whose turn it is to put some talent in it.
    if (phase === "lis" && lit !== -1) { const qui = lit, y = haut + (montre - 1) * pas + hh / 2, b = back(clamp((now - neuve) * 2 - 0.3)); if (b > 0) g.save(), g.translate(qui ? 518 : -474, y), g.scale(b, b), figure(g, qui, 0, 0, 44 + 3 * sin(t * 9), 1), g.restore(); }
  });
  let ORDRE = [0, 1, 2];
  j.tous({ t: "mur", mot: s ? "Regardez le mur" : "Écoutez bien…", non: "Passer" });
  j.temoin = () => ({ jeu: "vannes", phase, k: v.k, cartes: cartes.map((c) => c.p) });
  if (double) await j.dire(j.une("vannes_finale"), "fier", "montre");
  await j.attendre(0.4);
  j.sono.jouer("carte");
  await j.dire(v.voix !== undefined ? `vanne.${v.voix}` : j.une(s ? "vannes_scene" : "vannes_sigle"), "fier", "montre");
  if (impose && random() < 0.6) await j.dire(j.une("vannes_mot"), "joie", "montre");
  // --- Writing ------------------------------------------------------------------------------------------------
  const textes: [string, string] = ["", ""], DUREE = 80;
  const remet = (p: Place) => ((remis[p] = 1), (quand[p] = j.temps), j.sono.jouer("carte", p < 2 ? son(p as Qui) : undefined));
  DEUX.forEach((i) => j.montre(i, { t: "vanne", dit: s ? "Une légende ?" : v.k === "sigle" ? v.q : v.k === "avis" ? `Une étoile pour ${v.q}` : v.q, de: v.de, bouee: v.r[1 + i], impose, max: 70 }));
  j.fait = [false, false];
  j.ecoute = (i, r) => {
    if (r.r !== "ecrit" || remis[i] || typeof r.mot !== "string") return;
    const mot = r.mot.replace(/\s+/g, " ").trim().slice(0, 70);
    if (!mot) return;
    textes[i] = mot, (j.fait[i] = true), remet(i);
    j.montre(i, { t: "mur", mot: "C’est envoyé" });
  };
  let presse = false;
  const limite = j.temps + DUREE, marcel = j.temps + 7 + 8 * random();
  j.compte(DUREE);
  j.sono.musique("velours");
  while (!(remis[0] && remis[1]) && j.temps < limite) {
    await j.jusqua(() => (!!remis[0] && !!remis[1]) || (!remis[2] && j.temps > marcel) || (!presse && !!(remis[0] || remis[1])), limite - j.temps);
    if (!remis[2] && j.temps > marcel) remet(2), void j.dire(j.une("vannes_attente"), "joie", "rit").catch(() => 0);
    else if (!presse && (remis[0] || remis[1]) && !(remis[0] && remis[1])) {
      presse = true;
      // The other one has no longer the whole night.
      await j.attendre(6);
      if (!(remis[0] && remis[1]) && !j.sono.parole) void j.dire(j.une("vannes_presse"), "doute", "montre").catch(() => 0);
      if (!(remis[0] && remis[1]) && limite - j.temps > 40) j.compte(40), await j.jusqua(() => !!remis[0] && !!remis[1], 40);
      break;
    }
  }
  j.compte(null), (j.ecoute = null), (j.fait = [false, false]);
  if (!remis[2]) remet(2);
  await j.attendre(0.7);
  DEUX.forEach((i) => cartes.push({ p: i, mot: textes[i] || v.r[1 + i], soufflee: !textes[i] || textes[i] === v.r[1 + i], place: !!impose && contient(textes[i], impose), voix: [] }));
  cartes.push({ p: 2, mot: v.r[0], soufflee: false, place: false, voix: [] });
  cartes.splice(0, 3, ...shuffle(cartes));
  // --- Out loud -----------------------------------------------------------------------------------------------
  phase = "lis", (de = j.temps);
  j.tous({ t: "mur", mot: "On lit à voix haute" });
  j.sono.musique(null);
  if (random() < 0.5) await j.dire(j.une("vannes_lis"), "fier", "montre");
  else await j.attendre(0.6);
  const premier = floor(random() * 2);
  for (let i = 0; i < 3; i++) {
    let lu = false;
    lit = ((premier + i) % 2) as Qui, (montre = i + 1), (neuve = j.temps);
    j.sono.jouer("revele", { vol: 0.5, rate: 1 + i * 0.08 });
    j.montre(lit, { t: "mur", mot: `À voix haute : la ${LETTRES[i]}`, ok: "C’est lu" });
    j.montre((1 - lit) as Qui, { t: "mur", mot: "On écoute…" });
    const qui = lit;
    j.ecoute = (q, r) => void (q === qui && r.r === "ok" && (lu = true));
    await j.attendre(0.8);
    await j.jusqua(() => lu, 5 + cartes[i].mot.length * 0.09);
    j.ecoute = null;
    j.sono.jouer("badum", { vol: 0.8 }), i && j.sono.jouer("rires", { vol: 0.35 + 0.15 * i, rate: 0.95 + random() * 0.1 });
    await j.attendre(0.9);
  }
  // --- The vote -----------------------------------------------------------------------------------------------
  lit = -1, (phase = "vote");
  const choix = DEUX.map((i) => cartes.map((_, k) => k).filter((k) => cartes[k].p !== i)), voix = [-1, -1];
  DEUX.forEach((i) => j.montre(i, { t: "choix", dit: "La plus drôle ?", options: choix[i].map((k) => `${LETTRES[k]} · ${cartes[k].mot}`) }));
  void j.dire(j.une("vannes_vote"), "fier", "montre").catch(() => 0);
  j.ecoute = (i, r) => {
    if (r.r !== "choix" || voix[i] >= 0 || choix[i][r.i] === undefined) return;
    voix[i] = choix[i][r.i], (j.fait[i] = true), j.change(i, { pris: r.i }), j.sono.jouer("pop", son(i));
  };
  j.compte(25);
  await j.jusqua(() => voix[0] >= 0 && voix[1] >= 0, 25);
  j.compte(null), (j.ecoute = null), (j.fait = [false, false]);
  j.tous({ t: "mur", mot: "Qui a écrit quoi ?" });
  await j.attendre(0.5);
  voix.forEach((k, i) => k >= 0 && cartes[k].voix.push(i as Qui));
  // --- Whose is it? The least loved first ---------------------------------------------------------------------
  ORDRE = [0, 1, 2].sort((a, b) => cartes[a].voix.length - cartes[b].voix.length || (cartes[a].p === 2 ? -1 : 1));
  phase = "fin";
  j.sono.jouer("rouleau", { vol: 0.5 });
  const gagne = (p: Place, n: number) => (gains.push({ p, n, de: j.temps }), h.marque(p, n));
  for (let k = 0; k < 3; k++) {
    const c = cartes[ORDRE[k]];
    await j.attendre(k ? 0.5 : 0.9);
    ouverte = k, (ouvertDe = j.temps);
    j.sono.jouer("carte");
    await j.attendre(0.55 + 0.25 * c.voix.length);
    if (c.voix.length) j.sono.jouer("bon", { vol: 0.7 }), j.sono.jouer("rires", { vol: 0.7 }), c.p < 2 && j.signe(c.p as Qui, "oui"), c.p < 2 && (j.joie[c.p as Qui] = 1), gagne(c.p, (c.soufflee ? 1 : 2) * c.voix.length * fx);
    if (c.place && c.p < 2) await j.attendre(0.4), gagne(c.p, fx), j.sono.jouer("clochette");
    if (c.p === 2 && c.voix.length) {
      // The bird is delighted. Somebody pays.
      j.tous((i) => ({ t: "mur", mot: c.voix.includes(i) ? `C’était Marcel… ${h.prix}` : "C’était Marcel !" }));
      await j.dire(j.une(c.voix.length > 1 ? "vannes_deux" : "vannes_marcel"), "joie", "rit");
      for (const i of c.voix) await h.paye(i);
    } else if (c.soufflee && c.voix.length) await j.dire(j.une("vannes_idee"), "doute", "montre");
    else await j.attendre(0.7);
  }
  if (voix[0] >= 0 && voix[1] >= 0 && cartes[voix[0]].p === 1 && cartes[voix[1]].p === 0) j.joie = [1, 1], await j.dire(j.une("vannes_croise"), "doute", "secoue");
  else if (cartes.some((c) => c.place) && random() < 0.6) await j.dire(j.une("vannes_place"), "joie", "applaudit");
  // --- And his own favourite, for reasons of his own ----------------------------------------------------------
  const a = cartes.find((c) => c.p === 0)!, b = cartes.find((c) => c.p === 1)!, p = prefere(a.soufflee ? "" : a.mot, b.soufflee ? "" : b.mot);
  if (p) {
    coeur = { i: p.i, de: j.temps };
    j.sono.jouer("clochette"), gagne(p.i, fx), j.signe(p.i, "oui");
    j.tous((i) => ({ t: "mur", mot: i === p.i ? "Coup de cœur de Marcel" : "Marcel a mauvais goût" }));
    await j.dire(j.une(`gout_${p.motif}` as Occasion), "tendre", "montre");
  }
  await j.attendre(1.2);
}
/** Which kinds, in which order; and a word to put in, from the second one on. */
const programme = (n: number) => {
  const l = [...shuffle(["mot", "message", "scene"] as Sorte[]), "mot" as Sorte].slice(0, n), ou = 1 + floor(random() * (n - 1));
  return l.map((sorte, i) => ({ sorte, impose: i === ou || (i > ou && random() < 0.25), double: i === n - 1 }));
};
const motImpose = (j: Jeu) => IMPOSES[j.tire("vannes_mots", IMPOSES)];

export const vannes: Manche["joue"] = async (j) => {
  const pts = [0, 0, 0], quand = [-9, -9, -9], dette: [number, number] = [0, 0], nuage = j.mode === "nuage";
  const h: Hote = {
    prix: `+1 ${unite(j.mode, 1)}`,
    marque: (p, n) => ((pts[p] += n), (quand[p] = j.temps), p < 2 && j.scene.eclat(CX + cote(p as Qui) * 470, 92, CAMP[p as Qui], 16, 320)),
    paye: async (i) => void ((!nuage || !dette[i]) && dette[i]++, j.sono.jouer("gobelet", { vol: 0.5, ...son(i) })),
    pose: (peins) => (j.tableau((g) => {
      j.horloge = 214;
      DEUX.forEach((i) => {
        const x = CX + cote(i) * 480, u = j.temps - quand[i], b = u < 0.6 ? sin((u / 0.6) * Math.PI) : 0;
        pave(g, "rgba(0,0,0,.42)", i ? x - 126 : x - 52, 56, 178, 72, 36), (g.fillStyle = CAMP[i]), disc(g, x, 92, 50 + b * 10), g.fill(), tete(g, j.nom(i), x, 92, 44 + b * 10, { t: j.scene.t, joie: j.joie[i] });
        write(g, String(pts[i]), x - cote(i) * 88, 96, { size: 56 * (1 + 0.4 * b), color: j.tons.or });
        for (let k = 0; k < min(4, dette[i]); k++) rond(g, "#ff8a3c", x - cote(i) * (150 + k * 26), 92, 9);
      });
      g.save(), g.translate(CX, 20), peins(g, j.scene.t), g.restore();
    }), (j.seuls = true)),
  };
  j.joie = [0.3, 0.3];
  for (const { sorte, impose, double } of programme(3)) await tour(j, h, sorte, impose ? motImpose(j) : "", double);
  const [a, b] = pts;
  return { ok: true, duel: a > b ? 0 : b > a ? 1 : -1, note: clamp(0.5 + max(a, b) / 20), dette };
};
/** The same thing at the table: there, he plays to win. */
export async function vannesTable(j: Jeu, salle: Salle, _premier: Place, maison: Maison): Promise<Place> {
  const pts = [0, 0, 0], quand = [-9, -9, -9], gain = ["", "", ""];
  let peins: ((g: G, t: number) => void) | null = null;
  const e = new Estrade(j, salle, "#e2487a", (g, _, t) => {
    j.horloge = 236;
    const c = g.createRadialGradient(800, 420, 80, 800, 420, 980);
    c.addColorStop(0, "#7a2a6a"), c.addColorStop(1, "#2a0d33");
    g.fillStyle = c, g.fillRect(0, 0, 1600, 900);
    // Paper confetti that has been there since the last party.
    for (let i = 0; i < 40; i++) g.fillStyle = ["#ff5d8f", "#ffcf3f", "#5cc9ff", "#4fd1a5"][i % 4], g.globalAlpha = 0.16, g.fillRect((i * 419) % 1600, (i * 251 + t * 9) % 920 - 10, 16, 26);
    g.globalAlpha = 1;
    g.save(), g.translate(800, 26), peins?.(g, t), g.restore();
    ([0, 2, 1] as Place[]).forEach((p, i) => e.plaque(g, p, p === 2 ? 132 : [132, 0, 1468][i], p === 2 ? 800 : 84, { mot: String(pts[p]), joie: p < 2 ? j.joie[p as Qui] : 0.5, gain: gain[p], gainDe: quand[p] }, 210));
  });
  const h: Hote = {
    prix: `1 ${unite(j.mode, 1)} !`,
    marque: (p, n) => ((pts[p] += n), (gain[p] = `+${n}`), (quand[p] = j.temps)),
    paye: (i) => maison.sert(i, 1, false),
    pose: (f) => void (peins = f),
  };
  if (j.mode === "nuage") h.prix = "";
  j.joie = [0.3, 0.3];
  for (const { sorte, impose, double } of programme(4)) await tour(j, h, sorte, impose ? motImpose(j) : "", double);
  j.tous({ t: "mur", mot: "Les comptes…" });
  const m = max(...pts), l = ([0, 1, 2] as Place[]).filter((p) => pts[p] === m), roi = l.includes(2) && l.length > 1 ? pick(l.filter((p) => p < 2)) : pick(l);
  await e.ferme();
  return roi;
}
