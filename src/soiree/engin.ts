// A bomb, and the newspaper that tells how to stop it. Both are drawn by lot, together, every time.
import { pick, shuffle } from "./pinceau";

export const FILS = ["rouge", "bleu", "jaune", "vert", "blanc"] as const;
export type Fil = (typeof FILS)[number];
export const BOUTONS = ["rouge", "bleu", "jaune", "vert"] as const;
export type Bouton = (typeof BOUTONS)[number];
export const DITS = ["POUET", "OUPS", "NON", "MIAM"] as const;
/** Said the same way, written another way: spell them. */
export const FAMILLES = [["SEAU", "SAUT", "SOT", "SCEAU"], ["VERT", "VERRE", "VERS", "VER"], ["CENT", "SANG", "SANS", "S’EN"], ["COUP", "COU", "COÛT", "COUD"], ["TANT", "TEMPS", "TAON", "T’EN"], ["PET", "PAIX", "PAIE", "PAÎT"], ["FOIE", "FOIS", "FOI", "FOIX"], ["MÈRE", "MER", "MAIRE", "MÈRES"], ["POIDS", "POIS", "POIX", "POUAH"], ["CHAMP", "CHANT", "CHAMPS", "CHANTS"]] as const;
export const SIGNES = 20;
export const RUBRIQUES = ["fils", "signes", "bouton", "radio", "mots", "chorale", "marais", "memoire", "code", "etoiles", "coffre", "suspect", "fioles"] as const;
export type Genre = (typeof RUBRIQUES)[number];
export const COLLES = ["banane", "canard", "cactus", "fantôme", "chaussette", "crevette"] as const;
export type Colle = (typeof COLLES)[number];
/** What is written on the side: some rules ask for it. */
export interface Boite {
  serie: string;
  piles: number;
  colles: Colle[];
}
/** Five by five: where one cannot go from each square. 1 up, 2 right, 4 down, 8 left. */
export const COTE = 5;
export interface Plan {
  reperes: [number, number];
  murs: number[];
}
/** Hat, eyes, nose, mouth, and the detail that gives him away. */
export type Traits = [number, number, number, number, number];
export const TRAITS: Traits = [5, 5, 4, 5, 4];
/** Four by four stars, six of them in a figure. */
export const ETOILES = 6;

/** What is on the bomb: all of it may be seen by the one who holds it. */
export type Module =
  | { k: "fils"; fils: Fil[]; coupes: number[] }
  | { k: "signes"; touches: number[]; ok: number[] }
  /** `bande`: the light that comes on while it is held. */
  | { k: "bouton"; couleur: Bouton; dit: string; bande: Bouton | null }
  /** Short 0, long 1. */
  | { k: "radio"; code: number[] }
  | { k: "mots"; ecran: string; touches: string[]; etape: number }
  /** What it sings so far, and how much of it has been answered. */
  | { k: "chorale"; suite: Bouton[]; n: number; etape: number }
  | { k: "marais"; moi: number; but: number; reperes: [number, number]; mur: [number, number] | null }
  | { k: "memoire"; ecran: number; touches: number[]; etape: number }
  | { k: "code"; roues: string[]; debut: number[] }
  | { k: "etoiles"; nom: string }
  | { k: "coffre"; etape: number }
  | { k: "suspect"; traits: Traits; noms: string[] }
  | { k: "fioles"; nom: string; robinets: Bouton[]; verse: [Bouton, number][] };
/** What is in the paper: a sentence, then what to do. */
export type Regles = [string, string][];
export type Page =
  | { k: "fils"; regles: Regles }
  | { k: "signes"; colonnes: number[][] }
  | { k: "bouton"; regles: Regles; lumieres: [Bouton, number][] }
  | { k: "radio"; airs: [number[], number][] }
  | { k: "mots"; couples: [string, string][] }
  | { k: "chorale"; si: string; oui: [Bouton, Bouton][]; non: [Bouton, Bouton][] }
  | { k: "marais"; plans: Plan[] }
  | { k: "memoire"; etapes: string[][] }
  | { k: "code"; mots: string[] }
  | { k: "etoiles"; figures: [string, number[]][] }
  | { k: "coffre"; regles: Regles }
  | { k: "suspect"; avis: [string, Traits][] }
  | { k: "fioles"; recettes: [string, [Bouton, number][]][] };
export interface Journal {
  /** Which headline each page has tonight, and which issue it is. */
  titres: number[];
  numero: number;
  pages: Page[];
}
export interface Engin {
  boite: Boite;
  modules: Module[];
  journal: Journal;
  fait: boolean[];
  /** What must be done, for each module. Never sent. */
  cles: Cle[];
}
export type Cle =
  | { k: "fils"; i: number }
  | { k: "signes"; ordre: number[] }
  | { k: "bouton"; long: boolean; chiffre: Record<Bouton, number> }
  | { k: "radio"; station: number }
  | { k: "mots"; ecrans: string[]; touches: string[][]; bons: number[] }
  | { k: "chorale"; suite: Bouton[]; vers: Record<Bouton, Bouton> }
  | { k: "marais"; murs: number[] }
  | { k: "memoire"; etapes: { ecran: number; touches: number[]; bon: number }[] }
  | { k: "code"; mot: string }
  | { k: "etoiles"; chemin: number[] }
  | { k: "coffre"; combinaison: number[] }
  | { k: "suspect"; i: number }
  | { k: "fioles"; recette: [Bouton, number][] };

const RANGS = ["le premier", "le deuxième", "le troisième", "le quatrième", "le cinquième", "le sixième"], suite = (n: number, from = 0) => Array.from({ length: n }, (_, i) => i + from), des = <T>(l: readonly T[], n: number) => shuffle(l).slice(0, n);
interface Regle<T> {
  si: string;
  vrai: (x: T) => boolean;
}
const pair = (b: Boite) => Number(b.serie[b.serie.length - 1]) % 2 === 0, voyelle = (b: Boite) => /[AEU]/.test(b.serie);
/** Sentences about the side of the box, true or not. */
function phraseBoite(): Regle<Boite> {
  const c = pick(COLLES), n = pick([1, 2, 3]);
  return pick<Regle<Boite>>([
    { si: "Numéro qui finit par un chiffre pair", vrai: pair },
    { si: "Numéro qui finit par un chiffre impair", vrai: (b) => !pair(b) },
    { si: "Une voyelle dans le numéro", vrai: voyelle },
    { si: n > 1 ? `Au moins ${n} piles` : "Au moins une pile", vrai: (b) => b.piles >= n },
    { si: "Aucune pile", vrai: (b) => !b.piles },
    { si: `Autocollant ${c}`, vrai: (b) => b.colles.includes(c) },
    { si: `Autocollant ${c}`, vrai: (b) => b.colles.includes(c) },
  ]);
}
/** Sentences about wires. */
function phraseFils(): Regle<Fil[]> {
  const [c, d] = shuffle(FILS), n = (l: Fil[], x: Fil) => l.filter((f) => f === x).length;
  return pick<Regle<Fil[]>>([
    { si: `Aucun fil ${c}`, vrai: (l) => !n(l, c) },
    { si: `Au moins deux fils ${c}s`, vrai: (l) => n(l, c) > 1 },
    { si: `Un seul fil ${c}`, vrai: (l) => n(l, c) === 1 },
    { si: `Le premier est ${c}`, vrai: (l) => l[0] === c },
    { si: `Le dernier est ${c}`, vrai: (l) => l[l.length - 1] === c },
    { si: `Plus de ${c}s que de ${d}s`, vrai: (l) => n(l, c) > n(l, d) },
  ]);
}
/** Which wire a sentence points at, for these wires: only words that leave no doubt. */
function ordreFils(l: Fil[]): [string, number] {
  const last = l.length - 1, all: [string, number][] = l.map((_, i) => [i === last ? "le dernier" : RANGS[i], i]);
  for (const c of new Set(l)) {
    const at = l.flatMap((f, i) => (f === c ? [i] : []));
    if (at.length > 1) all.push([`le premier ${c}`, at[0]], [`le dernier ${c}`, at[at.length - 1]]);
    else all.push([`le ${c}`, at[0]]);
  }
  return pick(all);
}
/** A list where the first true sentence decides, and where it is not always the same one. */
function liste<T>(x: T, phrase: () => Regle<T>, ordre: () => string, faux: () => string, long: number): Regles {
  const rang = pick(suite(long)), out: Regles = [], vus = new Set<string>();
  for (let essais = 0; out.length < long - 1; essais++) {
    const p = phrase();
    // Nothing true left to say about this one: "otherwise" will do.
    if (essais > 300) break;
    if (vus.has(p.si) || (out.length < rang ? p.vrai(x) : out.length === rang && !p.vrai(x))) continue;
    vus.add(p.si);
    out.push([p.si, out.length === rang ? ordre() : faux()]);
  }
  out.push(["Sinon", rang >= out.length ? ordre() : faux()]);
  return out;
}
type Lot = [Module, Cle, Page];
function lesFils(b: Boite): Lot {
  const n = pick([4, 5, 5, 6]), fils = suite(n).map(() => pick(FILS)), [dit, i] = ordreFils(fils);
  const phrase = (): Regle<Fil[]> => {
    if (Math.random() < 0.72) return phraseFils();
    const p = phraseBoite();
    return { si: p.si, vrai: () => p.vrai(b) };
  };
  return [{ k: "fils", fils, coupes: [] }, { k: "fils", i }, { k: "fils", regles: liste(fils, phrase, () => dit, () => pick([...RANGS.slice(0, n - 1), "le dernier"]), 5) }];
}
function lesSignes(): Lot {
  // One column holds the four; the others only share some of them, which is what makes one hesitate.
  const all = shuffle(suite(SIGNES)), bonne = all.slice(0, 6), reste = all.slice(6), quatre = des(bonne, 4), ordre = bonne.filter((s) => quatre.includes(s));
  const autres = [2, 3].map((n, k) => shuffle([...des(quatre, n), ...reste.slice(k * 4, k * 4 + 6 - n)]));
  return [{ k: "signes", touches: shuffle(quatre), ok: [] }, { k: "signes", ordre }, { k: "signes", colonnes: shuffle([bonne, ...autres]) }];
}
export const COUP = "un petit coup sec", TENIR = "appuyez et ne lâchez plus";
function leBouton(b: Boite): Lot {
  const couleur = pick(BOUTONS), dit = pick(DITS), long = Math.random() < 0.72, bon = long ? TENIR : COUP;
  const phrase = (): Regle<null> => {
    const c = pick(BOUTONS), d = pick(DITS), p = phraseBoite();
    return pick([{ si: `Bouton ${c}`, vrai: () => c === couleur }, { si: `Il dit « ${d} »`, vrai: () => d === dit }, { si: `Bouton ${c} qui dit « ${d} »`, vrai: () => c === couleur && d === dit }, { si: p.si, vrai: () => p.vrai(b) }]);
  };
  const chiffres = shuffle([1, 2, 3, 4, 5]), lumieres = BOUTONS.map((x, i) => [x, chiffres[i]] as [Bouton, number]);
  return [{ k: "bouton", couleur, dit, bande: null }, { k: "bouton", long, chiffre: Object.fromEntries(lumieres) as Record<Bouton, number> }, { k: "bouton", regles: liste<null>(null, phrase, () => bon, () => pick([COUP, TENIR]), 4), lumieres: shuffle(lumieres) }];
}
function laRadio(): Lot {
  const codes: number[][] = [];
  while (codes.length < 6) {
    const c = suite(4).map(() => (Math.random() < 0.5 ? 0 : 1));
    // Four times the same is a rhythm nobody can place.
    if (c.some((x) => x !== c[0]) && !codes.some((d) => d.join() === c.join())) codes.push(c);
  }
  const stations = shuffle(suite(9, 1)), airs = codes.map((c, i) => [c, stations[i]] as [number[], number]), [code, station] = pick(airs);
  return [{ k: "radio", code }, { k: "radio", station }, { k: "radio", airs }];
}
function lesMots(): Lot {
  // In each family, a word sends to another; two screens in a row, one from each.
  const deux = des(FAMILLES, 2), couples = deux.flatMap((f) => {
    const l = shuffle(f);
    return l.map((w, i) => [w, l[(i + 1) % l.length]] as [string, string]);
  }), ecrans = deux.map((f) => pick(f)), touches = deux.map((f) => shuffle(f));
  const bons = ecrans.map((e, i) => touches[i].indexOf(couples.find(([a]) => a === e)![1] as never));
  return [{ k: "mots", ecran: ecrans[0], touches: touches[0], etape: 0 }, { k: "mots", ecrans, touches, bons }, { k: "mots", couples: shuffle(couples) }];
}
export const TOURS = 3;
function laChorale(b: Boite): Lot {
  // It sings two notes, then three, then four. Each colour must be answered with another one.
  const table = () => {
    const l = shuffle(BOUTONS);
    return shuffle(l.map((c, i) => [c, l[(i + 1) % 4]] as [Bouton, Bouton]));
  }, p = phraseBoite(), oui = table();
  let non = table();
  while (non.every(([c, d]) => oui.find(([x]) => x === c)![1] === d)) non = table();
  const chant: Bouton[] = [];
  while (chant.length < TOURS + 1) {
    const c = pick(BOUTONS);
    // Twice in a row, one never knows whether it was once.
    if (c !== chant[chant.length - 1]) chant.push(c);
  }
  return [{ k: "chorale", suite: chant.slice(0, 2), n: 0, etape: 0 }, { k: "chorale", suite: chant, vers: Object.fromEntries(p.vrai(b) ? oui : non) as Record<Bouton, Bouton> }, { k: "chorale", si: p.si, oui, non }];
}
/** Up, right, down, left. */
export const PAS = [-COTE, 1, COTE, -1];
export const sort = (c: number, d: number) => (d === 0 ? c < COTE : d === 1 ? c % COTE === COTE - 1 : d === 2 ? c >= COTE * (COTE - 1) : c % COTE === 0);
/** A labyrinth where one can go everywhere, with a few holes in it. */
function dedale(): number[] {
  const murs = suite(COTE * COTE).map(() => 15), vus = new Set([0]), pile = [0], ouvre = (c: number, d: number) => ((murs[c] &= ~(1 << d)), (murs[c + PAS[d]] &= ~(1 << ((d + 2) % 4))));
  while (pile.length) {
    const c = pile[pile.length - 1], d = shuffle([0, 1, 2, 3]).find((x) => !sort(c, x) && !vus.has(c + PAS[x]));
    if (d === undefined) pile.pop();
    else ouvre(c, d), vus.add(c + PAS[d]), pile.push(c + PAS[d]);
  }
  for (let k = 0; k < 3; k++) {
    const c = pick(suite(COTE * COTE)), d = pick([0, 1, 2, 3]);
    if (!sort(c, d)) ouvre(c, d);
  }
  return murs;
}
/** The shortest way, as directions. */
export function chemin(murs: number[], de: number, vers: number): number[] {
  const par = new Map<number, [number, number]>([[de, [-1, -1]]]), file = [de];
  for (const c of file) for (const d of [0, 1, 2, 3]) if (!(murs[c] & (1 << d)) && !par.has(c + PAS[d])) par.set(c + PAS[d], [c, d]), file.push(c + PAS[d]);
  const out: number[] = [];
  for (let c = vers; c !== de; ) {
    const [p, d] = par.get(c)!;
    out.unshift(d), (c = p);
  }
  return out;
}
function leMarais(): Lot {
  // No two maps share a landmark: seeing one of them is enough.
  const ou = shuffle(suite(COTE * COTE)), plans: Plan[] = suite(4).map((i) => ({ reperes: [ou[i * 2], ou[i * 2 + 1]], murs: dedale() })), bon = pick(plans);
  let moi = 0, but = 0, n = 0;
  while (n < 6 || n > 9) (moi = pick(ou)), (but = pick(ou)), (n = moi === but ? 0 : chemin(bon.murs, moi, but).length);
  return [{ k: "marais", moi, but, reperes: bon.reperes, mur: null }, { k: "marais", murs: bon.murs }, { k: "marais", plans }];
}
export const PLACES = ["la première touche", "la deuxième touche", "la troisième touche", "la quatrième touche"];
function laMemoire(): Lot {
  // What was pressed before matters: nobody writes it down for them.
  const etapes: { ecran: number; touches: number[]; bon: number }[] = [], pages: string[][] = [];
  for (let e = 0; e < 3; e++) {
    const touches = shuffle([1, 2, 3, 4]), ecran = pick([1, 2, 3, 4]), dits: [string, number][] = suite(4).map(() => {
      const p = pick([0, 1, 2, 3]), n = pick([1, 2, 3, 4]), avant = pick(suite(max1(e))), genre = e && Math.random() < 0.66 ? pick([2, 3]) : pick([0, 1]);
      if (genre === 0) return [PLACES[p], p];
      if (genre === 1) return [`la touche « ${n} »`, touches.indexOf(n)];
      const a = etapes[avant];
      return genre === 2 ? [`même place qu’à l’étape ${avant + 1}`, a.bon] : [`même chiffre qu’à l’étape ${avant + 1}`, touches.indexOf(a.touches[a.bon])];
    });
    pages.push(dits.map(([d]) => d)), etapes.push({ ecran, touches, bon: dits[ecran - 1][1] });
  }
  return [{ k: "memoire", ecran: etapes[0].ecran, touches: etapes[0].touches, etape: 0 }, { k: "memoire", etapes }, { k: "memoire", etapes: pages }];
}
const max1 = (n: number) => Math.max(1, n);
/** Close to one another, so that one letter is never enough. */
export const MOTS = ["PROUT", "PLUME", "MOULE", "POULE", "FOULE", "COUPE", "SOUPE", "LOUPE", "CHIPS", "FRITE", "TRUIE", "TARTE", "CARTE", "PERLE", "SIROP", "BOTTE", "MOTTE", "HOTTE", "PATTE", "DATTE", "VACHE", "HACHE", "TACHE", "BICHE", "NICHE", "MICHE", "POIRE", "FOIRE", "BALAI", "FILET", "GILET", "TONGS", "RADIS", "TAPIS", "PANSE", "DANSE", "CREPE", "TREVE", "MOCHE", "POCHE", "BOUEE", "FUSEE", "MELON", "SALON", "TALON", "PIZZA", "POMME", "GOMME"];
function leCode(): Lot {
  for (;;) {
    const mots = des(MOTS, 14), mot = pick(mots);
    const roues = [...mot].map((l, i) => shuffle([l, ...des([...new Set([...mots.map((m) => m[i]), ..."AEIOLRSTNP"])].filter((x) => x !== l), 4)]).join(""));
    if (mots.filter((m) => [...m].every((l, i) => roues[i].includes(l))).length > 1) continue;
    const debut = roues.map(() => pick(suite(5)));
    if (debut.every((d, i) => roues[i][d] === mot[i])) continue;
    return [{ k: "code", roues, debut }, { k: "code", mot }, { k: "code", mots: mots.sort() }];
  }
}
export const FIGURES = ["La Petite Louche", "La Grande Louche", "La Louche Percée", "Le Slip Volant", "Le Slip Boréal", "La Moule Ouverte", "La Moule Fermée", "Le Tabouret", "Le Tabouret Boiteux", "La Raclette", "Le Coude", "L’Autre Coude"];
const aretes = (c: number[]) => c.slice(1).map((b, i) => (c[i] < b ? c[i] * 16 + b : b * 16 + c[i])).sort((a, b) => a - b).join();
function figure(): number[] {
  for (;;) {
    const c = [pick(suite(16))];
    while (c.length < ETOILES) {
      const p = c[c.length - 1], x = p % 4, y = p >> 2, l = suite(16).filter((q) => q !== p && Math.abs((q % 4) - x) < 2 && Math.abs((q >> 2) - y) < 2 && !c.includes(q));
      if (!l.length) break;
      c.push(pick(l));
    }
    if (c.length < ETOILES) continue;
    // It must look like something: not a heap in a corner.
    const xs = c.map((p) => p % 4), ys = c.map((p) => p >> 2);
    if (Math.max(...xs) - Math.min(...xs) > 1 && Math.max(...ys) - Math.min(...ys) > 1) return c;
  }
}
function lesEtoiles(): Lot {
  const noms = des(FIGURES, 6), chemins: number[][] = [];
  while (chemins.length < 6) {
    const c = figure();
    if (!chemins.some((d) => aretes(d) === aretes(c))) chemins.push(c);
  }
  const i = pick(suite(6));
  return [{ k: "etoiles", nom: noms[i] }, { k: "etoiles", chemin: chemins[i] }, { k: "etoiles", figures: noms.map((n, q) => [n, chemins[q]]) }];
}
function leCoffre(b: Boite): Lot {
  const trois = () => {
    const l = [pick(suite(12))];
    while (l.length < 3) {
      const n = pick(suite(12));
      if (n !== l[l.length - 1]) l.push(n);
    }
    return l;
  }, combinaison = trois(), dit = (l: number[]) => l.join(" · ");
  return [{ k: "coffre", etape: 0 }, { k: "coffre", combinaison }, { k: "coffre", regles: liste(b, phraseBoite, () => dit(combinaison), () => dit(trois()), 5) }];
}
export const NOMS_S = ["Dédé la Moule", "Momo Biscotte", "Jojo le Tiède", "Nanar Gravier", "Lulu Tringle", "Bébert Courant d’Air", "Riri Papier Peint", "Gégé Marmite", "Tonton Serrure", "Kiki Parpaing", "Mimi Courgette", "Zézé Trottoir"];
function leSuspect(): Lot {
  const bon = TRAITS.map((n) => pick(suite(n))) as Traits, tous = [bon];
  while (tous.length < 6) {
    // Nearly him: one or two things have changed.
    const t = [...bon] as Traits;
    for (const i of des([0, 1, 2, 3, 4], tous.length < 4 ? 1 : 2)) t[i] = (t[i] + 1 + pick(suite(TRAITS[i] - 1))) % TRAITS[i];
    if (!tous.some((x) => x.join() === t.join())) tous.push(t);
  }
  const noms = des(NOMS_S, 6), ordre = shuffle(noms);
  return [{ k: "suspect", traits: bon, noms: ordre }, { k: "suspect", i: ordre.indexOf(noms[0]) }, { k: "suspect", avis: shuffle(noms.map((n, i) => [n, tous[i]] as [string, Traits])) }];
}
export const RECETTES = ["Soupe de tonton", "Soupe de tata", "Sirop de tonton", "Sirop de poutre", "Jus de chaussette", "Jus de chaussée", "Eau de piscine", "Eau de poisson", "Punch du voisin", "Punch de la voisine"];
export const PLEIN = 10;
function lesFioles(): Lot {
  const recette = (): [Bouton, number][] => {
    const [a, b] = shuffle([2, 3, 4]), couleurs = [pick(BOUTONS)];
    while (couleurs.length < 3) {
      const c = pick(BOUTONS);
      if (c !== couleurs[couleurs.length - 1]) couleurs.push(c);
    }
    return couleurs.map((c, i) => [c, [a, a + b, pick([a + b + 2, a + b + 3])][i]]);
  }, noms = des(RECETTES, 5), recettes = noms.map((n) => [n, recette()] as [string, [Bouton, number][]]), [nom, bonne] = pick(recettes);
  return [{ k: "fioles", nom, robinets: shuffle(BOUTONS), verse: [] }, { k: "fioles", recette: bonne }, { k: "fioles", recettes }];
}
const FAIT: Record<Genre, (b: Boite) => Lot> = { fils: lesFils, signes: lesSignes, bouton: leBouton, radio: laRadio, mots: lesMots, chorale: laChorale, marais: leMarais, memoire: laMemoire, code: leCode, etoiles: lesEtoiles, coffre: leCoffre, suspect: leSuspect, fioles: lesFioles };
/** How many pages there are, whatever is on the bomb: one has to look for the right ones. */
export const PAGES = 8;
export function boite(): Boite {
  const l = () => pick(Math.random() < 0.18 ? [..."AEU"] : [..."BCDFGHKLMNPRSTVXZ"]), d = () => String(pick(suite(8, 2)));
  return { serie: `${l()}${l()}${d()}-${l()}${d()}`, piles: pick([0, 1, 2, 2, 3, 4]), colles: des(COLLES, 2) };
}
/** `genres`: what is on this one. */
export function engin(genres: readonly Genre[], cote = boite()): Engin {
  const lots = genres.map((g) => FAIT[g](cote)), autres = des(RUBRIQUES.filter((g) => !genres.includes(g)), Math.max(0, PAGES - genres.length)).map((g) => FAIT[g](cote)[2]), pages = [...lots.map((l) => l[2]), ...autres];
  pages.sort((a, b) => RUBRIQUES.indexOf(a.k) - RUBRIQUES.indexOf(b.k));
  return { boite: cote, modules: lots.map((l) => l[0]), cles: lots.map((l) => l[1]), fait: genres.map(() => false), journal: { titres: pages.map(() => pick([0, 1, 2])), numero: pick(suite(900, 100)), pages } };
}
/** What a finger does. `v`: the wire, the key, the station, or the seconds shown when it lets go. */
export type Geste = "coupe" | "signe" | "appuie" | "lache" | "radio" | "mot" | "chante" | "va" | "memo" | "code" | "trace" | "coffre" | "suspect" | "verse";
/** Nothing, a step, solved, or an error. */
export type Effet = "rien" | "pas" | "fait" | "faute";
/** Six stars in one number, and back. */
export const plie = (c: number[]) => c.reduce((n, p) => n * 16 + p, 0);
export const deplie = (v: number) => {
  const out: number[] = [];
  for (let i = 0, n = v; i < ETOILES; i++, n = Math.floor(n / 16)) out.unshift(n % 16);
  return out;
};
export function agit(e: Engin, m: number, geste: Geste, v = 0, tenu = 0): Effet {
  const mod = e.modules[m], cle = e.cles[m];
  if (!mod || e.fait[m] || v < 0) return "rien";
  const fini = (ok: boolean): Effet => (ok ? ((e.fait[m] = true), "fait") : "faute");
  if (mod.k === "fils" && cle.k === "fils" && geste === "coupe") {
    if (!mod.fils[v] || mod.coupes.includes(v)) return "rien";
    mod.coupes = [...mod.coupes, v];
    return fini(v === cle.i);
  }
  if (mod.k === "signes" && cle.k === "signes" && geste === "signe") {
    if (!mod.touches.includes(v) || mod.ok.includes(v)) return "rien";
    if (cle.ordre[mod.ok.length] !== v) return (mod.ok = []), "faute";
    mod.ok = [...mod.ok, v];
    return mod.ok.length === cle.ordre.length ? fini(true) : "pas";
  }
  if (mod.k === "bouton" && cle.k === "bouton") {
    if (geste === "appuie") return mod.bande ? "rien" : ((mod.bande = pick(BOUTONS)), "pas");
    if (geste !== "lache" || !mod.bande) return "rien";
    const { bande } = mod;
    mod.bande = null;
    // Short or long: half a second makes the difference.
    if (tenu < 0.6) return cle.long ? "faute" : fini(true);
    return cle.long ? fini(horloge(v).includes(String(cle.chiffre[bande]))) : "faute";
  }
  if (mod.k === "radio" && cle.k === "radio" && geste === "radio") return fini(v === cle.station);
  if (mod.k === "mots" && cle.k === "mots" && geste === "mot") {
    if (!mod.touches[v]) return "rien";
    if (v !== cle.bons[mod.etape]) return "faute";
    if (mod.etape) return fini(true);
    return (mod.etape = 1), (mod.ecran = cle.ecrans[1]), (mod.touches = cle.touches[1]), "pas";
  }
  if (mod.k === "chorale" && cle.k === "chorale" && geste === "chante") {
    const c = BOUTONS[v];
    if (!c) return "rien";
    if (cle.vers[mod.suite[mod.n]] !== c) return (mod.n = 0), "faute";
    if (++mod.n < mod.suite.length) return "pas";
    if (mod.etape === TOURS - 1) return fini(true);
    return mod.etape++, (mod.n = 0), (mod.suite = cle.suite.slice(0, mod.etape + 2)), "pas";
  }
  if (mod.k === "marais" && cle.k === "marais" && geste === "va") {
    if (v > 3 || sort(mod.moi, v)) return "rien";
    if (cle.murs[mod.moi] & (1 << v)) return (mod.mur = [mod.moi, v]), "faute";
    (mod.mur = null), (mod.moi += PAS[v]);
    return mod.moi === mod.but ? fini(true) : "pas";
  }
  if (mod.k === "memoire" && cle.k === "memoire" && geste === "memo") {
    if (!mod.touches[v]) return "rien";
    if (v !== cle.etapes[mod.etape].bon) return "faute";
    const x = cle.etapes[mod.etape + 1];
    if (!x) return fini(true);
    return mod.etape++, (mod.ecran = x.ecran), (mod.touches = x.touches), "pas";
  }
  if (mod.k === "code" && cle.k === "code" && geste === "code") return fini(mod.roues.map((r, i) => r[Math.floor(v / 5 ** i) % 5]).join("") === cle.mot);
  if (mod.k === "etoiles" && cle.k === "etoiles" && geste === "trace") return fini(aretes(deplie(v)) === aretes(cle.chemin));
  if (mod.k === "coffre" && cle.k === "coffre" && geste === "coffre") {
    if (v !== cle.combinaison[mod.etape]) return (mod.etape = 0), "faute";
    return ++mod.etape === 3 ? fini(true) : "pas";
  }
  if (mod.k === "suspect" && cle.k === "suspect" && geste === "suspect") return mod.noms[v] ? fini(v === cle.i) : "rien";
  if (mod.k === "fioles" && cle.k === "fioles" && geste === "verse") {
    const c = BOUTONS[Math.floor(v / (PLEIN + 1))], n = v % (PLEIN + 1), [bc, bn] = cle.recette[mod.verse.length], avant = mod.verse.length ? mod.verse[mod.verse.length - 1][1] : 0;
    if (!c || n <= avant) return "rien";
    // Wrong: what was just poured goes down the sink, not the rest.
    if (c !== bc || n !== bn) return "faute";
    mod.verse = [...mod.verse, [c, n]];
    return mod.verse.length === cle.recette.length ? fini(true) : "pas";
  }
  return "rien";
}
export const horloge = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, "0")}`;

// --- What makes tonight's bomb worse --------------------------------------------------------------
export const MALICES = ["gaz", "jus", "sonde", "noir", "bougeotte", "fond"] as const;
export type Malice = (typeof MALICES)[number];
/** It asks things. True: the answer is yes. */
export const SONDES: [string, boolean][] = [["On fait tout sauter ?", false], ["On reste entiers ?", true], ["Vous tenez à vos sourcils ?", true], ["Annuler le désamorçage ?", false], ["Ne pas exploser ?", true], ["Refuser d’exploser ?", true], ["Accélérer le chrono ?", false], ["Renoncer à survivre ?", false], ["Exploser, mais juste un peu ?", false], ["Oublier l’idée d’exploser ?", true], ["Redécorer le salon au plafond ?", false], ["Garder vos dix doigts ?", true]];
/** `t`: seconds left, out of how many. */
export type Piege = { k: "gaz" | "jus"; t: [number, number] } | { k: "sonde"; q: string | null; t: [number, number] };
