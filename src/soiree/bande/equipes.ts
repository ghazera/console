// Two camps, and everybody plays: what was made for two is held by six on each side. Nobody only watches.
import { back, clamp, floor, max, min, shuffle, sin, smooth, TEXTE, write, type G } from "../pinceau";
import { affiche as vignette, MONTEES, monte } from "../arriere";
import { Camps, EQUIPES, TEINTE, type Partage } from "../camps";
import { carte, DEUX, Fini, Lache, type Jeu, type Qui } from "../jeu";
import { rayons } from "../joute";
import { MANCHES } from "../manches";
import { tireMises, vaut } from "../mises";
import { embleme } from "../objets";
import type { Ronde } from "../textes";
import { tete } from "../tetes";
import { INK, pave, rond } from "../traits";
import type { Reponse } from "../vues";
import type { Regie } from "./fete";
import { LOIS } from "./mots-bande";
import { CX, type Fete, type Table } from "./table";

interface Epreuve extends Partage { /** What it becomes, with that many hands. */ regle: string; min?: number; /** Its name, when the old one counts to two. */ titre?: string }
/** Asked, answered, accused: the next one's turn. */
const QUI = (r: Reponse) => r.r === "cestqui" && ["demande", "accuse", "repond", "passe"].includes(r.a);
/** The rounds for two, and how they are shared. */
export const EN_CAMPS: Partial<Record<Ronde, Epreuve>> = {
  bataille: { regle: "Une main de cartes par équipe. Tout le monde peut poser.", seul: ["deck"] },
  flotte: { regle: "Une flotte par équipe. À chaque tir, le canon change de mains.", mene: ["flotte"], tour: (r) => r.r === "flotte" && r.a !== "vise" },
  cestqui: { regle: "Une tête cachée par équipe. Chacun pose sa question, l’équipe souffle.", mene: ["cestqui"], tour: QUI },
  smack: { regle: "Toute l’équipe embrasse en même temps. Le plus fort, le plus long, le plus vite." },
  intrus: { regle: "Un seul n’a rien à faire là. Premier doigt dessus, toutes équipes confondues." },
  esprit: { regle: "Chaque équipe tire vers son mot, tous ensemble. Quelqu’un d’autre écrit aussi." },
  guet: { regle: "Six caméras. La télécommande tourne, tout le monde signale.", mene: ["cam"], relais: 13 },
  allo: { regle: "Une équipe écoute où il est. L’autre verrouille la bonne porte." },
  flash: { regle: "Une équipe a l’éclair, et se le passe. L’autre choisit où aller. Parlez-vous.", mene: ["toc"], tour: (r) => r.r === "toc" },
  judas: { regle: "Trois visiteurs. Une équipe a la lampe, l’autre sait quoi regarder.", mene: ["torche"], relais: 12 },
  service: { regle: "Deux en cuisine, et on se relaie. Les autres commandent.", seul: ["manche"], relais: 14 },
  alliance: { titre: "Tous contre Marcel", regle: "Toutes vos mains, contre toute sa famille.", seul: ["deck"] },
  armada: { regle: "Une flotte pour vous tous. Le canon tourne. Et lui, il ment.", mene: ["flotte"], tour: (r) => r.r === "flotte" && r.a !== "vise" },
  telepathie: { regle: "Deux équipes, la même réponse. Et sans parler à ceux d’en face." },
  flan: { regle: "Vrai, ou n’importe quoi ? Chacun vote. Qui se trompe paie.", uni: true },
  monstre: { regle: "Une équipe fait le haut, l’autre le bas. Tous les doigts à la fois." },
  souffle: { regle: "Appuyez tous quand la lune grandit, relâchez quand elle rétrécit." },
  question: { regle: "Une équipe pour, une équipe contre. Puis on vote, et on a le droit de trahir.", uni: true },
  prout: { regle: "Ça monte ! Lâchez pendant les grands bruits. Un seul dans le silence, et c’est fichu." },
  labyrinthe: { regle: "Une équipe a le plan, l’autre a les jambes. Les jambes se relaient.", mene: ["va"], relais: 11 },
  soleil: { regle: "Il danse : secouez tous. Il se retourne : plus personne ne bouge." },
  zapping: { regle: "Tous les téléphones sur les ventres. Quatre clips, et on se retient." },
  clown: { regle: "Une équipe s’allonge, l’autre fait le clown. Puis on échange." },
  envers: { regle: "Qu’a dit Marcel ? Chacun vote, la majorité parle." },
  coussin: { regle: "Un mot chacun, à tour de rôle. Quatorze avant qu’il explose.", seul: ["tampon"], tour: (r) => r.r === "ok" },
  buffet: { regle: "Tout le monde pose ses pièges. Une seule caisse pour tous." },
  regard: { regle: "Un seul par équipe le surveille, et on se relaie. Jamais tous les yeux fermés.", mene: ["visage"], relais: 9 },
  colonel: { regle: "Le colonel ordonne, tout le monde obéit. Vite." },
  levres: { regle: "Un seul articule, sans un bruit. L’équipe d’en face lit et vote.", seul: ["levres"] },
  ardoise: { regle: "Une équipe fait les côtés, l’autre la hauteur. Un seul dessin." },
  philo: { regle: "Un grand penseur, ou un type sur un canapé ? Qui se trompe paie.", uni: true },
  roule: { regle: "Roulez vers le haut, chaque équipe son bout. Arrêtez-vous dans le vert." },
  episode: { regle: "Un mot chacun, au hasard, et ça passe à la télé.", seul: ["vanne"], tour: (r) => r.r === "ecrit" },
  clin: { regle: "Un seul par équipe le fixe, et on se relaie. Qu’il cligne, et l’autre avance.", mene: ["visage"], relais: 9 },
  dort: { regle: "Il ne voit rien, il entend tout. Traversez sa maison sans un bruit." },
  couloir: { regle: "Pareil ? On avance. Un détail a changé ? On vote le demi-tour.", mene: ["marche", "torche"], relais: 15 },
  broyeur: { regle: "Elle a avalé vos têtes. Chaque équipe recolle celle d’en face, en se passant les ciseaux.", mene: ["bandes"], relais: 8 },
  film: { regle: "Une bande-annonce avec vos têtes. Regardez tout : après, on interroge tout le monde.", uni: true },
};
/** Pressed, then let go: aiming alone does not pass the hand on. */
const lache = () => { let bas = false; return (r: Reponse) => { if (r.r !== "braise") return false; const fin = bas && !r.b; bas = r.b; return fin; }; };
/** The tables of the back room that come up for everybody. */
export const TABLES_C: Record<string, Partage & { regle: string; min?: number; /** Which way to play it, when there are two. */ sorte?: number }> = {
  "Sous-entendus": { regle: "Une équipe dit un mot et un chiffre. L’autre trouve lesquels. Puis on échange.", mene: ["sous"], tour: (r) => r.r === "sous" && r.a !== "vise" && r.a !== "aide" },
  "Goûte-moi ça": { regle: "Chaque équipe cache sa recette, chacun son étage. Retrouvez celle d’en face.", mene: ["gout"], tour: (r) => r.r === "gout" && r.a !== "vide", sorte: 1 },
  // The hand of cards goes round; slapping the pile and shouting are for everybody.
  "La Der": { regle: "Même couleur, ou même chiffre. Une main par équipe, et on pose à tour de rôle.", mene: ["der"], tour: (r) => r.r === "der" && ["joue", "pioche", "garde"].includes(r.a), libre: (r) => r.r === "der" && ["der", "pris", "tape", "boit"].includes(r.a) },
  "La pièce": { regle: "Un trou de braise chacun son tour. L’équipe qui fait tomber la pièce a perdu.", mene: ["braise"], tour: lache() },
};
/** The law of the moment, stuck in a corner. */
export function ruban(j: Jeu, f: Fete) {
  const l = f.loi == null ? null : LOIS[f.loi];
  j.rappel = l ? (g) => {
    g.save(), g.translate(248, 852), g.rotate(-0.02), pave(g, "rgba(0,0,0,.4)", -226, -30, 460, 72, 8), pave(g, "#ffd23f", -232, -36, 460, 72, 8), write(g, l.dit, -2, 1, { size: 27, w: 430, rows: 2, color: INK, lead: 1.05 }), g.restore();
  } : null;
}
/** A table of the back room, brought upstairs: two of you, or two camps, and Marcel. */
export const montee = (j: Jeu, t: Table, o: Regie, nom: string, de: () => [number, number]): Pick<(typeof MANCHES)[Ronde], "titre" | "regle" | "joue"> => ({
  titre: nom, regle: MONTEES[nom], joue: async () => {
    const c = (i: 0 | 1) => t.convive(de()[i]), roi = await monte(j, {
      bu: (i) => void c(i).bu++, taffe: () => [0, 1].forEach((i) => (c(i as 0 | 1).taffe = Date.now())), sobre: () => Date.now() - max(c(0).taffe, c(1).taffe) < 150e3, fond: o.fond,
      marcel: async (n) => { for (let i = 0; i < min(2, n); i++) j.marcel.fait(j.mode === "verre" ? "boit" : j.mode === "nuage" ? "tire" : "eau"), j.sono.jouer(j.mode === "nuage" ? "taffe" : "glou", { apres: 0.4 }), await j.attendre(1.7); },
    }, nom, TABLES_C[nom]?.sorte && j.camps ? TABLES_C[nom].sorte : 0);
    return { ok: roi !== 2, note: roi === 2 ? 0 : 1, ...(roi < 2 ? { duel: roi as 0 | 1 } : {}) };
  },
});
export const logoDe = (j: Jeu, r: string) => (g: G, x: number, y: number, k: number, u: number) => {
  if (!r.startsWith("t:")) return embleme(g, r as Ronde, x, y, k, u);
  g.save(), g.translate(x, y), g.scale(k / 150, k / 150), rond(g, j.tons.nuit, 0, 0, 150), g.beginPath(), g.arc(0, 0, 150, 0, 7), g.clip(), g.translate(0, 34), vignette(g, r.slice(2), u), g.restore();
};
/** Half on one side, half on the other: those who were together last time are mixed. */
function partage(l: number[]): [number[], number[]] {
  const s = shuffle(l), m = floor((s.length + (s.length % 2 ? Math.round(Math.random()) : 0)) / 2);
  return [s.slice(0, m), s.slice(m)];
}
export async function equipes(j: Jeu, f: Fete, t: Table, o: Regie, r: string): Promise<boolean> {
  const salle = r.startsWith("t:") ? r.slice(2) : "", p: Partage & { regle?: string; min?: number } = salle ? TABLES_C[salle] : EN_CAMPS[r as Ronde]!;
  t.ouvre();
  if (!p || t.jeu.length < (p.min ?? 3)) return false;
  const l = partage(t.jeu), cote = (k: number) => (l[0].includes(k) ? 0 : 1) as Qui, logo = logoDe(j, r);
  let c: Camps | null = null;
  const m = salle ? montee(j, t, o, salle, () => (c ? [c.mene(0), c.mene(1)] : [l[0][0], l[1][0]])) : MANCHES[r as Ronde], titre = (p as Epreuve).titre ?? m.titre, regle = p.regle ?? MONTEES[salle], n = min(2, vaut(tireMises(j.mode, 4)[1]));
  ruban(j, f), o.fond("duel"), j.sono.jouer("roule");
  // --- Who is with whom.
  const colonne = (g: G, i: Qui, u: number, y0: number, h: number) => {
    const x = CX + (i ? 300 : -300), q = l[i], col = q.length > 3 ? 2 : 1, pas = h / Math.ceil(q.length / col), R = min(58, pas * 0.36);
    pave(g, "rgba(0,0,0,.35)", x - 236, y0 - 66, 480, h + 84, 26), pave(g, j.tons.nuit, x - 242, y0 - 72, 480, h + 84, 26), pave(g, TEINTE[i], x - 242, y0 - 72, 480, 62, 26), write(g, EQUIPES[i], x - 2, y0 - 40, { size: 40, w: 440, rows: 1, color: INK });
    q.forEach((k, a) => {
      const v = clamp((u - 0.25 - 0.09 * (a * 2 + i)) * 2.4), z = smooth(v), X = x + (col > 1 ? ((a % 2) - 0.5) * 230 : 0), Y = y0 + pas * (floor(a / col) + 0.42), b = t.place(k);
      if (v <= 0) return;
      tete(g, t.id(k), b.x + (X - b.x) * z, b.y + (Y - b.y) * z - 90 * sin(z * 3.14), R, { t: j.scene.t + a, joie: t.fait[k] ? 1 : 0.4, rond: true }), z > 0.95 && write(g, t.nom(k), X, Y + R + 17, { size: min(30, R * 0.6), w: 210, rows: 1, color: t.fait[k] ? j.tons.frais : j.tons.texte });
    });
  };
  t.pose((g, u) => (write(g, "Deux équipes, tout le monde joue", CX, 66, { size: 56, w: 980, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.45)" }), DEUX.forEach((i) => colonne(g, i, u, 196, 380))));
  t.montre((k) => ({ t: "mur", mot: `Vous êtes dans ${EQUIPES[cote(k)].replace("L’", "l’")}` })), t.jeu.forEach((k) => t.dis(k, null));
  void j.dire(t.une("bande_camps"), "fier", "montre").catch(() => 0);
  for (let i = 0; i < l[0].length + l[1].length; i++) j.sono.jouer("pop", { apres: 0.3 + 0.09 * i, vol: 0.5, rate: 0.9 + 0.05 * i });
  await j.attendre(2.6), await j.jusqua(() => !j.sono.parole, 4);
  // --- What to do.
  const vus = new Set<number>(); let autre = false;
  (t.fait = []), t.montre((k) => ({ t: "mur", mot: titre, ok: "Prêt", ...(k === j.hote ? { non: "Autre chose" } : {}) }));
  j.entend = (k, x) => {
    if (x.r === "ok" && !vus.has(k)) vus.add(k), (t.fait[k] = true), (t.saut[k] = j.temps), j.sono.jouer("pop", { vol: 0.6, rate: 0.9 + 0.04 * k }), j.montreA(t.tel(k), { t: "mur", mot: EQUIPES[cote(k)] });
    else if (x.r === "passe" && k === j.hote) autre = true;
  };
  t.pose((g, u) => {
    carte(g, CX, 304, 900, 456, u, j.tons.carte, () => {
      logo(g, 0, -108, 100, u), write(g, titre, 0, 46, { w: 820, size: 84, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.35)" }), write(g, regle, 0, 146, { w: 800, size: 35, rows: 3, family: TEXTE, weight: 600, color: j.tons.texte, lead: 1.2 });
      DEUX.forEach((i) => l[i].slice(0, 6).forEach((k, a) => tete(g, t.id(k), (i ? 1 : -1) * (386 - (a % 2) * 62), -168 + floor(a / 2) * 62, 27, { t: j.scene.t + a, joie: t.fait[k] ? 1 : 0.2 })));
    });
  });
  j.compte(20), await j.jusqua(() => autre || t.jeu.filter(t.ici).every((k) => vus.has(k)), 20), j.compte(null), (j.entend = null);
  if (autre || DEUX.some((i) => !l[i].some(t.ici))) return false;
  j.sono.jouer("cloche"), (t.fait = []), (t.bulle = []);
  // --- All of them on stage. The round believes there are two.
  o.fond("apero"), t.gradin.ouvre([], titre, [l[0][0], l[1][0]]), (j.tablee = false), (j.montreTetes = true), (j.joie = [0.4, 0.4]), (j.fait = [false, false]), (j.version = "");
  j.camps = c = new Camps(j, l, p, (k) => t.gradin.pour(k), (k) => t.nom(k)), (j.entend = (k, x) => void t.gradin.recoit(k, x)), (j.scene.place = { x: 300, y: 812, k: 0.98 });
  let manque = 0, res: Awaited<ReturnType<typeof m.joue>> | null = null, lache = false;
  const veille = setInterval(() => { if (j.absent) manque++; else manque = 0; if (manque > 25) j.arrete(() => new Lache()); }, 1000);
  try {
    res = await m.joue(j, () => 0);
  } catch (e) {
    if (e instanceof Fini) throw e;
    if (!(e instanceof Lache)) console.error(e);
    lache = true;
  } finally {
    clearInterval(veille), t.gradin.ferme(), (j.entend = null);
  }
  const { niveau, mode } = j;
  j.remet(), (j.niveau = niveau), (j.mode = mode), t.ouvre(), ruban(j, f), o.fond("apero");
  if (lache || !res || res.annule) return t.mur("On oublie ça"), await j.attendre(0.8), lache;
  if (!salle) o.joue(r as Ronde);
  await paie(j, t, l, res.duel === undefined ? null : res.duel, !!res.ok, n, c);
  return true;
}
/** One camp pays, or everybody, or only those who were wrong. */
async function paie(j: Jeu, t: Table, l: [number[], number[]], duel: number | null, ok: boolean, n: number, c: Camps) {
  const du = new Map<number, number>(), chacun = c.juste.size + c.faux.size > 0, nul = duel === -1;
  const forts = chacun ? t.jeu.filter((k) => (c.juste.get(k) ?? 0) > (c.faux.get(k) ?? 0)) : duel === null ? (ok ? t.jeu : []) : nul ? [] : l[duel], faibles = chacun ? t.jeu.filter((k) => (c.faux.get(k) ?? 0) > (c.juste.get(k) ?? 0)) : t.jeu.filter((k) => !forts.includes(k));
  forts.forEach((k) => (t.points(k, chacun ? 1 + (c.juste.get(k) ?? 0) : 3), (t.joie[k] = 1), (t.saut[k] = j.temps))), faibles.forEach((k) => (du.set(k, nul ? 1 : n), (t.joie[k] = -0.8)));
  if (chacun) t.jeu.forEach((k) => { const a = c.juste.get(k) ?? 0, b = a + (c.faux.get(k) ?? 0); b && t.dis(k, `${a} sur ${b}`, forts.includes(k) ? j.tons.frais : j.tons.vif); });
  const gagne = chacun ? forts.length > 0 : duel === null ? ok : !nul, mot = chacun ? (forts.length ? "Bien vu !" : "Tout le monde s’est fait avoir") : nul ? "Égalité !" : duel === null ? (ok ? "Bravo tout le monde !" : "Raté, tous ensemble !") : `${EQUIPES[duel]} gagne !`;
  t.pose((g, u) => {
    const q = gagne ? forts : t.jeu, L = min(6, q.length), k = back(u * 2);
    rayons(g, CX, 270, 400, j.scene.t, duel !== null && !nul ? TEINTE[duel] : gagne ? j.tons.or : j.tons.vif, 0.24);
    q.slice(0, 12).forEach((x, i) => { const y = floor(i / 6), d = min(L, q.length - y * 6); tete(g, t.id(x), CX + ((i % 6) - (d - 1) / 2) * (900 / max(4, L)), (q.length > 6 ? 200 + y * 160 : 270) + 9 * sin(u * 7 + i), (q.length > 6 ? 66 : 84) * max(0.01, k), { t: j.scene.t + i, joie: gagne ? 1 : -0.9, rond: false }); });
    write(g, mot, CX, 500, { size: 92, w: 1000, rows: 1, color: gagne ? (duel !== null && !nul ? TEINTE[duel] : j.tons.or) : j.tons.vif, shade: "rgba(0,0,0,.45)" });
  });
  t.mur("Regardez le mur"), j.sono.jouer(gagne ? "gagne" : "perdu"), gagne && (j.sono.jouer("applaudit", { vol: 0.6 }), j.scene.fete(CX, 260, 90));
  await j.dire(t.une(nul ? "bande_nul" : gagne ? "bande_gagne" : "bande_perd"), gagne ? "joie" : "doute", gagne ? "applaudit" : "rit"), await j.attendre(0.4);
  // Won against him, all together: it is his round.
  if (duel === null && ok && !chacun && j.mode !== "eau") j.marcel.fait(j.mode === "nuage" ? "tire" : "boit"), j.sono.jouer(j.mode === "nuage" ? "taffe" : "glou", { apres: 0.4 }), await j.attendre(1.5);
  await t.sert(du, chacun ? "Ceux qui se sont trompés" : duel === null ? "Tout le monde" : nul ? "Les deux équipes" : EQUIPES[1 - duel]);
}
