// Behind the cabaret: which game, who pays for it, and one more.
import type { Musique } from "./sono";
import { baston } from "./combat";
import { encre } from "./encrage";
import { NIVEAUX, type Place } from "./cartouches";
import { cornet, de, des } from "./des";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { tromblon as embleme } from "./arsenal";
import { choisir, maj } from "./outils";
import { abs, back, clamp, max, min, pick, random, sin, write, type G } from "./pinceau";
import { iris, Salle } from "./salle";
import { sort } from "./envoi";
import { tete } from "./tetes";
import { unite } from "./mises";
import type { Occasion } from "./textes";
import { bluff, eclate } from "./bluff";
import { chanteur } from "./chorale-dessin";
import { carteDer } from "./der-dessin";
import { cestqui } from "./cestqui-table";
import { trombines } from "./cestqui-dessin";
import { der } from "./der-table";
import { chorale } from "./chorale";
import { huitre } from "./huitres-dessin";
import { huitres } from "./huitres";
import { menteur } from "./menteur";
import { OBJETS, palette } from "./objets-pile";
import { vignetteFlotte } from "./flotte-dessin";
import { gout } from "./gout-table";
import { vignetteGout } from "./gout-dessin";
import { sombre } from "./naval";
import { sous } from "./sous-table";
import { vignetteSous } from "./sous-dessin";
import { piece, vignettePiece } from "./piece";
import { pile } from "./pile";
import { plinko, vignette } from "./plinko";
import { tartine } from "./tartines-dessin";
import { tartines } from "./tartines";
import { vannesTable } from "./vannes";
import { pave, rond } from "./traits";
import { crocodile } from "./crocodile";
import { coureur, tierce } from "./tierce";
import { tromblon, type Maison } from "./tromblon";
import { carte21, vingtun } from "./vingtun";

/** What the evening remembers of it. */
export interface Compte {
  score: [number, number, number];
  /** How many games of each. */
  parties: Record<string, number>;
}
export interface Hote {
  compte: Compte;
  /** One sip, or one puff, for one of you. */
  bu: (i: Qui) => void;
  marcel: (n: number) => Promise<void>;
  /** Too soon for a puff; or no alcohol at all. */
  sobre: () => boolean;
  taffe: () => void;
  garde: () => void;
  fond: (nom: Musique | null) => void;
}
/** Both of you have won, together. */
export type Ensemble = 3;
interface Table {
  /** Said the first time, then afterwards, then when one of you wins, then when Marcel does. */
  dit: [string, string, string, string];
  c: string;
  joue: (j: Jeu, salle: Salle, deja: number, premier: Place, maison: Maison, sorte: number) => Promise<Place | Ensemble>;
  /** Played in more than one way: with Marcel, or without. What is said the first time, for each. */
  sortes?: { mot: string; options: string[]; dit: [Occasion | null, Occasion | null] };
  /** Everything has been drunk on the way: nothing left to settle. */
  regle?: true;
}
const TABLES: Record<string, Table> = {
  "Sous-entendus": { dit: ["sous.0", "sous_vite", "table_gagne", "table_marcel"], c: "#7a3a1c", regle: true, joue: (j, s, _, p, m) => sous(j, s, p, m) },
  "Goûte-moi ça": { dit: ["gout.0", "gout_vite", "table_gagne", "table_marcel"], c: "#1f5f63", regle: true, sortes: { mot: "Contre qui ?", options: ["Vous deux contre Marcel", "L’un contre l’autre"], dit: [null, "gout_duel"] }, joue: (j, s, _, p, m, k) => gout(j, s, p, m, !!k) },
  "La Der": { dit: ["der.0", "der_vite", "table_gagne", "table_marcel"], c: "#8d1546", regle: true, joue: (j, s, _, p, m) => der(j, s, p, m) },
  "C’est qui ?": { dit: ["cest.0", "cest_vite", "table_gagne", "table_marcel"], c: "#6a2350", regle: true, sortes: { mot: "Qui se cache ?", options: ["Vous deux, face à face", "À trois, avec Marcel"], dit: ["cestqui", null] }, joue: (j, s, _, p, m, k) => cestqui(j, s, p, m, !k) },
  "Tous au fond": { dit: ["flotte.0", "flotte_vite", "table_gagne", "table_marcel"], c: "#1c5a8a", regle: true, sortes: { mot: "Contre qui ?", options: ["L’un contre l’autre", "Vous deux contre Marcel"], dit: [null, "armada"] }, joue: (j, _s, _d, _p, m, k) => sombre(j, m, !!k) },
  "La pièce": { dit: ["piece.0", "piece_vite", "table_gagne", "table_marcel"], c: "#b04a1c", joue: (j, s, _, p, m) => piece(j, s, p, m) },
  "La baston": { dit: ["bataille.0", "bataille_choix", "table_gagne", "table_marcel"], c: "#8a3a1c", joue: (j, _s, _d, _p, m) => baston(j, m, false) },
  "Contre Marcel": { dit: ["alliance.0", "alliance_choix", "table_gagne", "table_marcel"], c: "#b0406a", joue: (j, _s, _d, _p, m) => baston(j, m, true) },
  "Les vannes": { dit: ["vannes_salle.0", "vannes_vite", "table_gagne", "table_marcel"], c: "#8a2a7a", joue: (j, s, _, p, m) => vannesTable(j, s, p, m) },
  "Le plinko": { dit: ["table_plinko.0", "plinko_vite", "table_gagne", "table_marcel"], c: "#a02a5e", joue: (j, s, _, p, m) => plinko(j, s, p, m) },
  "Les tartines": { dit: ["tartines.0", "tartines_vite", "table_gagne", "table_marcel"], c: "#c2761c", joue: (j, s, _, p, m) => tartines(j, s, p, m) },
  "La dernière huître": { dit: ["huitres.0", "huitres_vite", "table_gagne", "table_marcel"], c: "#1f5f7a", joue: (j, s, _, p, m) => huitres(j, s, p, m) },
  "La chorale": { dit: ["chorale.0", "chorale_vite", "table_gagne", "table_marcel"], c: "#5a1f6a", joue: (j, s, _, p, m) => chorale(j, s, p, m) },
  "La pile": { dit: ["pile.0", "pile_vite", "table_gagne", "table_marcel"], c: "#4a3a8a", joue: (j, s, _, p, m) => pile(j, s, p, m) },
  "Dés menteurs": { dit: ["bluff.0", "bluff_vite", "table_gagne", "table_marcel"], c: "#1a5a3c", joue: (j, s, _, p, m) => bluff(j, s, p, m) },
  "Le Tromblon": { dit: ["tromblon.0", "tromblon_vite", "tromblon_gagne", "tromblon_marcel"], c: "#7a1c3a", joue: (j, s, d, p, m) => tromblon(j, s, min(d, NIVEAUX.length - 1), p, m) },
  "Menteur !": { dit: ["menteur.0", "menteur_vite", "menteur_gagne", "table_marcel"], c: "#1f5a50", joue: (j, s, _, p, m) => menteur(j, s, p, m) },
  "Le 421": { dit: ["des421.0", "des421_vite", "table_gagne", "table_marcel"], c: "#7a4a1c", joue: (j, s, _, p, m) => des(j, s, p, m) },
  "21 pourri": { dit: ["vingtun.0", "vingtun_vite", "table_gagne", "table_marcel"], c: "#243a7a", joue: (j, s, _, p, m) => vingtun(j, s, p, m) },
  "Le tiercé": { dit: ["tierce.0", "tierce_vite", "table_gagne", "table_marcel"], c: "#2f6a3a", joue: (j, s, _, p, m) => tierce(j, s, p, m) },
};
/** Who pours, and when: the same rules for every table. */
const tient = (salle: Salle, h: Pick<Hote, "bu" | "marcel" | "sobre" | "taffe">, fume: boolean, court?: true): Maison => ({
  court,
  sert: async (i: Qui, n: number, sorti: boolean) => {
    // Smoke needs time: only what puts one out of the game costs a puff.
    if (fume && (!sorti || h.sobre())) return;
    if (fume) h.taffe();
    await salle.boit([i], fume ? 1 : n, h.bu);
  },
  marcel: h.marcel,
  tous: (n: number) => salle.boit([0, 1], n, h.bu),
  libre: () => !fume || !h.sobre(),
  donne: async (i: Qui, n: number) => {
    if (fume) h.taffe();
    await salle.boit([i], n, h.bu);
  },
});
/** The tables that can be brought up to the stage: two of you, Marcel, and people who shout. Short, and clear from afar. */
export const MONTEES: Record<string, string> = {
  "Le 421": "Trois dés, trois lancers. Le plus nul perd un cœur.", "21 pourri": "Vingt et un, sans dépasser. Une carte se refile.", "Le tiercé": "Trois courses de flamants. On parie, on triche.",
  "Le plinko": "Votre tête, des clous, et la gravité.", "Les tartines": "Celles qui tremblent tombent dans la fondue.", "La dernière huître": "Une, ou deux. Qui gobe la dernière a perdu.",
  "La chorale": "Ils chantent, vous répétez.", "La pile": "On empile. Qui fait tomber paie.", "Dés menteurs": "On annonce, on monte, on crie menteur.", "Le Tromblon": "De la crème, ou du vent. Sur vous, ou sur quelqu’un.", "Menteur !": "Des cartes cachées, un crocodile.",
};
/** One game, at one table, and back upstairs: who has won? */
export async function monte(j: Jeu, h: Pick<Hote, "bu" | "marcel" | "sobre" | "taffe" | "fond">, nom: string, sorte = 0): Promise<Place | Ensemble> {
  const table = TABLES[nom], salle = new Salle(j), vide = (g: G, u: number) => (salle.joueurs(g, {}, u + 2), salle.table(g), salle.bras(g, {}, 0.016), salle.ombre(g));
  j.tous({ t: "mur", mot: nom }), h.fond(null), await passe(j, true, null), salle.entre(), j.sono.jouer("trappe", { vol: 0.7 }), h.fond("salle");
  try {
    await passe(j, false, vide), j.tableau(vide), (j.seuls = true);
    // What is said below may speak of a longer game.
    await j.dire(nom === "Dés menteurs" || sorte ? j.une(table.dit[1] as Occasion) : table.dit[0], "fier", "montre");
    const roi = await table.joue(j, salle, 0, (random() < 0.5 ? 0 : 1) as Place, tient(salle, h, j.mode === "nuage", true), sorte);
    await j.attendre(0.6), await passe(j, true, vide);
    return roi;
  } finally {
    salle.sort();
  }
}
const SORTIE = "On rentre", JEUX = [...Object.keys(TABLES), SORTIE];
/** The black circle that closes on one place, and opens on another. */
async function passe(j: Jeu, ferme: boolean, sous: ((g: G, u: number) => void) | null, s = 0.75) {
  j.tableau((g, u) => (sous?.(g, u), iris(g, ferme ? 1 - u / s : u / s)));
  j.seuls = true;
  await j.attendre(s);
}
export async function arriere(j: Jeu, h: Hote) {
  const { compte: c } = h, salle = new Salle(j), fume = j.mode === "nuage";
  salle.score.splice(0, 3, ...c.score);
  j.montreTetes = true;
  j.tous({ t: "mur", mot: "Suivez Marcel…", non: "Passer" });
  h.fond(null);
  await passe(j, true, null);
  salle.entre();
  const vide = (g: G, u: number) => (salle.joueurs(g, {}, u + 2), salle.table(g), salle.bras(g, {}, 0.016), salle.ombre(g));
  j.sono.jouer("trappe", { vol: 0.7 });
  h.fond("salle");
  await passe(j, false, vide);
  j.tableau(vide);
  j.seuls = true;
  if (!Object.keys(c.parties).length) await j.dire(j.une("ouverture_salle"), "fier", "salue");
  for (let tour = 0; ; tour++) {
    // --- What are we playing? ---------------------------------------------------------------------
    // Nobody leaves before having played; a wall that comes back remembers that one has.
    // Some tables bring their own music, or want none: the room's comes back.
    h.fond("salle");
    const joue = tour > 0 || Object.keys(c.parties).length > 0, libres = JEUX.slice(0, joue ? undefined : -1);
    let nom: string = libres[0];
    if (libres.length > 1) {
      void j.dire(j.une(joue ? "salle_encore" : "salle_choix"), "fier", "montre").catch(() => 0);
      let voix: [number, number] = [-1, -1];
      j.tableau((g, u) => {
        vide(g, u);
        libres.forEach((n, i) => {
          const rangs = libres.length > 14 ? 3 : 2, haut = Math.ceil(libres.length / rangs), r = Math.floor(i / haut), l = min(haut, libres.length - r * haut), pas = min(rangs > 2 ? 216 : 258, 1548 / haut), k = 0.66 * (pas / 258) * back(u * 2.8 - i * 0.05), x = 800 + ((i % haut) - (l - 1) / 2) * pas, y = rangs > 2 ? 218 + r * 196 : 318 + r * 258;
          if (k <= 0) return;
          g.save(), g.translate(x, y), g.scale(k, k), g.rotate(0.02 * sin(u * 2 + i));
          g.fillStyle = "rgba(0,0,0,.45)", g.fillRect(-176, -146, 368, 316);
          g.fillStyle = TABLES[n]?.c ?? "#3a2a52", g.fillRect(-184, -156, 368, 316);
          g.strokeStyle = "#ffe9a8", (g.lineWidth = 5), g.strokeRect(-170, -142, 340, 288);
          affiche(g, n, u);
          write(g, n, 0, 106, { size: 46, w: 320, rows: 1, color: "#ffe9a8" });
          g.restore();
          DEUX.forEach((q) => voix[q] === i && tete(g, j.nom(q), x + (q ? 92 : -92), y - 96, 42, { t: j.scene.t, joie: 0.7 }));
        });
      });
      j.seuls = true;
      voix = await choisir(j, "On joue à quoi ?", [...libres], 60);
      j.sono.tais();
      await j.attendre(0.8);
      // Two against leaving is not needed: one who wants to play is enough.
      const dits = voix.filter((v) => v >= 0), reste = dits.filter((v) => libres[v] !== SORTIE);
      nom = libres[reste.length ? pick(reste) : dits.length ? dits[0] : 0];
    }
    if (nom === SORTIE) break;
    const table = TABLES[nom];
    j.tableau(vide);
    j.seuls = true;
    let sorte = 0;
    if (table.sortes) {
      const v = (await choisir(j, table.sortes.mot, table.sortes.options, 30)).filter((x) => x >= 0);
      if (v.length) sorte = pick(v);
      j.seuls = true;
    }
    const cle = sorte ? `${nom} ${sorte}` : nom, deja = c.parties[cle] ?? 0, autre = table.sortes?.dit[sorte];
    // --- The game --------------------------------------------------------------------------------
    j.tous({ t: "mur", mot: nom, non: "Passer" });
    await j.dire(autre && !deja ? j.une(autre) : deja ? j.une(table.dit[1] as Occasion) : fume && (table.dit[0] === "der.0" || table.dit[0] === "cest.0") ? table.dit[0].replace(".", "_nuage.") : table.dit[0], "fier", "montre");
    if (deja === 1 && nom === "Le Tromblon") await j.dire("tromblon_objets.0", "joie", "montre");
    const premier = (random() < 0.5 ? 0 : 1) as Place;
    const maison = tient(salle, h, fume);
    const roi = await table.joue(j, salle, deja, premier, maison, sorte);
    // --- Who pays --------------------------------------------------------------------------------
    for (const q of roi === 3 ? DEUX : [roi]) c.score[q]++, salle.score[q]++;
    c.parties[cle] = deja + 1;
    h.garde();
    await finit(j, salle, h, roi, table, vide);
    // What was poured at the end counts too, even if the wall goes dark.
    h.garde();
  }
  j.tous({ t: "mur", mot: "On rentre…" });
  await j.dire("salle_sort.0", "tendre", "salue");
  await passe(j, true, vide);
  salle.sort();
}
export const affiche = (g: G, nom: string, u: number) => {
  if (nom === "La Der") ([[3, "n", 5], [0, "plus", 0], [1, "n", 7], [2, "tournee", 0]] as const).forEach(([c, k, n], i) => carteDer(g, { id: i, c, k, n }, -96 + i * 64, -30 + abs(i - 1.5) * 12 + 4 * sin(u * 3 + i), 142, (i - 1.5) * 0.19, 1, u));
  else if (nom === "C’est qui ?") g.save(), g.translate(0, -26), g.scale(0.72, 0.72), trombines(g, u), g.restore();
  else if (nom === "Sous-entendus") vignetteSous(g, u);
  else if (nom === "Goûte-moi ça") vignetteGout(g, u);
  else if (nom === "Tous au fond") g.save(), g.translate(0, -36), vignetteFlotte(g, u), g.restore();
  else if (nom === "La pièce") g.save(), g.beginPath(), g.rect(-168, -140, 336, 216), g.clip(), vignettePiece(g, u), g.restore();
  else if (nom === "La baston") encre(g, "verre", "brute", -72, 66, 1.35, 1, { t: u, marche: u, coup: (u * 1.3) % 1.4 }), encre(g, "eau", "tank", 76, 66, 1.05, -1, { t: u, marche: u, coup: (u * 1.3 + 0.7) % 1.4 });
  else if (nom === "Contre Marcel") encre(g, "marcel", "tank", 30, 72, 0.98, -1, { t: u, marche: u, coup: (u * 1.1) % 1.6 }), encre(g, "nuage", "essaim", -96, 72, 1.2, 1, { t: u, marche: u, coup: 9 }), encre(g, "nuage", "essaim", -132, 58, 1.1, 1, { t: u, marche: u + 1, coup: 9 });
  else if (nom === "Le Tromblon") embleme(g, -20, -26, 0.95, -0.22 + 0.05 * sin(u * 3), { gros: 0 });
  else if (nom === "Menteur !") crocodile(g, 0, -38, 0.42, { dents: [false, true, false, false], ouvre: 0.6 + 0.4 * sin(u * 2), dort: 1, t: u });
  else if (nom === "Le 421") cornet(g, -56, -50, 118, -0.5 + 0.12 * sin(u * 5)), [4, 2, 1].forEach((n, i) => de(g, n, 6 + i * 62, 4 - (i % 2) * 14 - 8 * Math.abs(sin(u * 3 + i)), 58, 0.2 * (i - 1)));
  else if (nom === "21 pourri") [10, 3, 8].forEach((n, i) => carte21(g, n, -72 + i * 72, -36 + Math.abs(i - 1) * 10, 138, 0.18 * (i - 1) + 0.03 * sin(u * 2 + i), 1));
  else if (nom === "Le tiercé") coureur(g, 3, -8, 48, 0.98, u, { v: 1 });
  else if (nom === "Les vannes") [[-60, -78, "#5cc9ff"], [58, -44, "#ffcf3f"], [-44, 4, "#ff5d8f"]].forEach(([x, y, c], i) => (g.save(), g.translate(x as number, (y as number) + 4 * sin(u * 3 + i * 2)), g.rotate(0.08 * (i - 1)), pave(g, c as string, -86, -30, 172, 60, 22), write(g, ["Ha !", "Hi hi", "Mouais"][i], 0, 2, { size: 40, color: "#2a1c26" }), g.restore()));
  else if (nom === "Le plinko") g.save(), g.beginPath(), g.rect(-168, -140, 336, 216), g.clip(), vignette(g, (h, x, y, r, a) => (h.save(), h.translate(x, y), h.rotate(a), tete(h, "chevre", 0, 0, r, { t: u, joie: -0.6 }), h.restore()), u), g.restore();
  else if (nom === "Les tartines") g.save(), g.beginPath(), g.rect(-168, -140, 336, 216), g.clip(), rond(g, "#ffc53a", 0, 76, 190, 60), tartine(g, 0, 2 + 4 * sin(u * 2), 0.92, 0.2, 0.5 + 0.5 * sin(u * 1.3), true, u), g.restore();
  else if (nom === "La dernière huître") [[-84, -10], [84, -10], [0, -52], [0, 32]].forEach(([x, y], i) => huitre(g, x, y, 54, i, { t: u, louche: i === 3 ? 1 : 0, ouvre: i === 2 ? 1 : 0, dedans: i === 2 ? "perle" : "" }));
  else if (nom === "La chorale") [0, 1, 2, 3].forEach((i) => chanteur(g, i, -120 + i * 80, 4, 40, u, Math.floor(u * 2.5) % 4 === i ? 1 - ((u * 2.5) % 1) : 0));
  else if (nom === "La pile") g.save(), g.translate(0, 50), g.scale(0.62, 0.62), palette(g), [4, 2, 11].reduce((y, k, i) => (g.save(), g.translate(8 * sin(u * 2) * (i + 1) * 0.4, -y), OBJETS[k].peins(g, u), g.restore(), y + OBJETS[k].h * (i === 2 ? 0 : 1)), 0), g.restore();
  else if (nom === "Dés menteurs") cornet(g, -76, -30, 128, Math.PI + 0.1 * sin(u * 6)), [5, 1].forEach((n, i) => de(g, n, 26 + i * 70, 16 - i * 8, 62, 0.2 * (i ? 1 : -1), n === 1)), g.save(), g.translate(56, -82), g.rotate(-0.06), eclate(g, 88, 36, "#ff3f63"), write(g, "Menteur !", 0, 2, { size: 32, color: "#fff" }), g.restore();
  else {
    g.fillStyle = "#2a1410", g.fillRect(-52, -120, 104, 176);
    g.fillStyle = "#ffe9a8", g.globalAlpha = 0.6 + 0.3 * sin(u * 3), g.beginPath(), g.moveTo(-40, -110), g.lineTo(34, -96), g.lineTo(34, 40), g.lineTo(-40, 56), g.fill(), (g.globalAlpha = 1);
  }
};
/** The last one standing decides for the others. */
async function finit(j: Jeu, salle: Salle, h: Hote, roi: Place | Ensemble, table: Table, vide: (g: G, u: number) => void) {
  const fume = j.mode === "nuage", n = fume ? 1 : 3;
  salle.approche(null);
  j.sono.jouer(roi === 2 ? "perdu" : "gagne");
  j.sono.jouer("applaudit", { vol: 0.5 });
  if (roi === 3) (j.joie[0] = j.joie[1] = 1), j.scene.fete(800, 260, 120);
  else if (roi < 2) (j.joie[roi as Qui] = 1), (j.joie[(1 - roi) as Qui] = -0.7), j.scene.fete(800, 260, 90);
  j.tableau((g, u) => {
    vide(g, u);
    const k = clamp(back(u * 2), 0, 1.1);
    g.save(), g.translate(800, 440), g.scale(max(0.01, k), max(0.01, k)), g.rotate(-0.03);
    write(g, roi === 3 ? "Vous gagnez !" : `${maj(salle.nom(roi))} gagne !`, 0, 0, { size: 124, w: 1200, rows: 1, color: roi === 2 ? "#ff85a6" : "#ffe36b", shade: "rgba(0,0,0,.7)" });
    g.restore();
  });
  j.seuls = true;
  j.tous((i) => ({ t: "mur", mot: i === roi || roi === 3 ? "Gagné !" : "Perdu…" }));
  await j.dire(j.une(roi === 3 ? "table_deux" : (table.dit[roi === 2 ? 3 : 2] as Occasion)), roi === 2 ? "fier" : "joie", roi === 2 ? "rit" : "applaudit");
  if (table.regle || roi === 3) return;
  const gage = fume && h.sobre() && !j.sansGage;
  if (roi === 2) {
    if (gage) return;
    if (fume) h.taffe();
    return salle.boit([0, 1], fume ? 1 : 2, h.bu);
  }
  const q = roi as Qui, l = [...(gage ? [] : [`${n} ${unite(j.mode, n)} pour l’autre`]), ...(j.sansGage ? [] : ["Un gage pour l’autre"]), "Tout pour Marcel"];
  let pris = -1;
  j.montre(q, { t: "choix", dit: "Vous régalez qui ?", options: l });
  j.montre((1 - q) as Qui, { t: "mur", mot: "Souriez. Ça aide." });
  j.ecoute = (i, r) => i === q && r.r === "choix" && l[r.i] && (pris = r.i);
  await j.jusqua(() => pris >= 0, 40);
  j.ecoute = null;
  const mot = l[max(0, pris)];
  j.sono.jouer("revele");
  if (mot === "Tout pour Marcel") return h.marcel(n);
  if (mot === "Un gage pour l’autre") return sort(j, (1 - q) as Qui);
  if (fume) h.taffe();
  return salle.boit([(1 - q) as Qui], n, h.bu);
}
