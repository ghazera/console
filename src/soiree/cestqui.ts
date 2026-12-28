// Twenty-four faces that nobody has ever met, and which one is yours. No picture here, only what can be asked.
import type { Place } from "./cartouches";
import { abs, floor, max, min, random } from "./pinceau.ts";

/** What can be seen on a face, and therefore asked. The first three share the top of the head. */
export const TRAITS = ["chapeau", "bigoudis", "chauve", "lunettes", "moustache", "barbe", "boucles", "cocard", "pansement", "bec", "bete", "noeud", "dent", "rouge", "mono", "dort"] as const;
export type Trait = (typeof TRAITS)[number];
export const THEMES = ["garde", "mariage", "camping", "boite", "retraite", "ecole"] as const;
export type Theme = (typeof THEMES)[number];
export const AFFICHES: Record<Theme, string> = { garde: "Garde à vue", mariage: "Le mariage", camping: "Camping du Lac", boite: "Le Crabe Disco", retraite: "Les Glycines", ecole: "Réunion parents-profs" };
/** Said on a button, with room for nothing else. */
export const COURTS: Record<Trait, string> = { chapeau: "Chapeau", bigoudis: "Bigoudis", chauve: "Chauve", lunettes: "Lunettes", moustache: "Moustache", barbe: "Barbe", boucles: "Boucles d’oreilles", cocard: "Cocard", pansement: "Pansement", bec: "Au bec", bete: "Une bête", noeud: "Nœud pap", dent: "Dent en or", rouge: "Rouge à lèvres", mono: "Un seul sourcil", dort: "Yeux fermés" };
const NOMS = ["Jean-Parking", "Marie-Grillage", "Tonton Cric", "Mémé Turbo", "Dédé Fusible", "Tata Javel", "Docteur Merguez", "Jojo Parpaing", "Madame Truite", "Kiki la Vis", "Le Beau-Frère", "Gégé Moquette", "Bébert 2", "Paulo Tuba", "Nono Béton", "Princesse Gaz", "Lulu Bitume", "Oncle Robinet", "Ginette 3000", "Le Notaire", "Zaza Perceuse", "Momo Plinthe", "Cousine Herse", "Fifi Goudron", "Dame Choucroute", "Riton Boulon", "Tatie Frein", "Monsieur Presque", "Le Sosie", "Bob Tiroir", "Yvette Laser", "Jean-Moquette", "Le Voisin", "La Remplaçante", "Nadège Orage", "Pépé Wifi", "Sœur Gravier", "Marraine", "Josy Tracteur", "Gérard Bis", "Colette Airbag", "Karim Échelle", "Fatou Klaxon", "Aïcha Dynamo", "Mamadou Jazz", "Linh Cascade", "Diego Placo", "Olga Chausson", "Le Type du 4e", "Personne"];
const ICI: Record<Theme, string[]> = {
  garde: ["L’Avocat", "Le Complice", "L’Indic", "Marco la Clim", "L’Autre", "Deux de Tension", "La Taupe", "Jo l’Agrafe"],
  mariage: ["Le Témoin", "L’Ex", "Le Traiteur", "Belle-Maman", "Le DJ", "Table 9", "Une Cousine", "Pas Invité"],
  camping: ["Emplacement 12", "Tonton Sardine", "Miss Tong", "Le Gérant", "Papa Tarp", "La Glacière", "Bernard Piquet", "Le Hollandais"],
  boite: ["Le Videur", "DJ Courgette", "Le Physio", "Vestiaire 40", "Miss Mousse", "Le Patron", "Carré VIP", "Tony Fumigène"],
  retraite: ["Papi Nitro", "Chambre 8", "L’Animatrice", "Mamie Disjoncte", "Loulou Tisane", "Le Kiné", "Roger Encore", "Miss Glycines"],
  ecole: ["Prof de Techno", "Le CPE", "Maman de Léo", "Papa de Léo", "Autre Papa de Léo", "La Cantinière", "Prof de Flûte", "Délégué 4e B"],
};
export interface Perso {
  id: number;
  nom: string;
  /** One bit for each thing that can be asked. */
  m: number;
  /** What cannot be asked: the shape of a nose, the colour of a shirt. 0..1 each. */
  v: number[];
  /** Which hat, which animal: as different as they can be from one to the next. */
  h: number;
  b: number;
}
/** The same faces everywhere, from one number. */
export function graines(n: number) {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const N = 24;
export const a = (p: Perso, q: number) => (p.m >> q) % 2 === 1;
const bits = (m: number) => { let n = 0; for (; m; m &= m - 1) n++; return n; };
/** How many of the twenty-four, at least and at most, for each thing after the top of the head. */
const DOSE: [number, number][] = [[8, 11], [8, 10], [6, 8], [8, 10], [5, 7], [5, 7], [6, 9], [6, 8], [6, 9], [5, 7], [7, 9], [6, 8], [6, 8]];
/** Twenty-four of them: no two alike but for one thing, nobody plain, nobody with everything. */
export function planche(graine: number, theme: number): Perso[] {
  const h = graines(graine * 31 + theme), entre = (x: number, y: number) => x + floor(h() * (y - x + 1)), melange = <T>(l: T[]) => { for (let i = l.length; i-- > 1; ) { const k = floor(h() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
  const m: number[] = Array(N).fill(0), nc = entre(6, 8), nb = entre(4, 5), nr = entre(5, 6);
  melange(m.map((_, i) => i)).forEach((id, i) => (m[id] = i < nc ? 1 : i < nc + nb ? 2 : i < nc + nb + nr ? 4 : 0));
  DOSE.forEach(([x, y], q) => melange(m.map((_, i) => i)).slice(0, entre(x, y)).forEach((id) => (m[id] |= 1 << (q + 3))));
  const mal = (l: number[]) => {
    let c = 0;
    for (let i = 0; i < N; i++) {
      const n = bits(l[i]);
      c += max(0, 3 - n) + max(0, n - 7);
      for (let k = 0; k < i; k++) c += max(0, 2 - bits(l[i] ^ l[k])) * 4;
    }
    return c;
  };
  // What is wrong is swapped with somebody, until nothing is.
  let c = mal(m);
  for (let k = 0; c && k < 4000; k++) {
    const x = floor(h() * N), y = floor(h() * N), q = entre(2, 15), f = q === 2 ? 7 : 1 << q;
    if ((m[x] & f) === (m[y] & f)) continue;
    const d = (m[x] ^ m[y]) & f;
    (m[x] ^= d), (m[y] ^= d);
    const n = mal(m);
    n <= c ? (c = n) : ((m[x] ^= d), (m[y] ^= d));
  }
  const noms = melange([...melange([...ICI[THEMES[theme]]]).slice(0, 6), ...melange([...NOMS]).slice(0, N - 6)]);
  const hats = melange([...Array(12).keys()]), betes = [...melange([...Array(6).keys()]), ...melange([...Array(6).keys()])];
  let nh = 0, nbe = 0;
  return m.map((x, id) => ({ id, nom: noms[id], m: x, v: Array.from({ length: 14 }, h), h: x & 1 ? hats[nh++ % 12] : 0, b: (x >> 10) & 1 ? betes[nbe++ % 12] : 0 }));
}
/** One question, and what was answered to it. */
export interface Dit { de: Place; a: Place; q: number; r: boolean; vrai: boolean }
export interface Partie {
  l: Perso[];
  /** Whose face is whose; -1 until it is chosen. */
  secret: number[];
  /** Who is still standing, on the wall of each. */
  reste: number[][];
  dits: Dit[];
  /** Accused, and it was not them. */
  hors: number[][];
  /** Everyone may lie once. */
  menti: boolean[];
  vu: boolean[];
  tour: Place;
  saute: number[];
  /** Only the two of them: Marcel has no face to hide, and never plays. */
  duel: boolean;
}
export const ouvre = (l: Perso[], tour: Place, duel = false): Partie => ({ duel, l, secret: [-1, -1, -1], reste: [0, 1, 2].map(() => l.map((p) => p.id)), dits: [], hors: [[], [], []], menti: [false, false, false], vu: [false, false, duel], tour, saute: [0, 0, 0] });
/** Six to choose from, each time others. */
export const offre = (l: Perso[], pris: number[]) => l.map((p) => p.id).filter((i) => !pris.includes(i)).map((i) => [random(), i]).sort((x, y) => x[0] - y[0]).slice(0, 6).map((x) => x[1]).sort((x, y) => x - y);
export const PLACES = [0, 1, 2] as const;
export const cibles = (t: Partie, p: Place) => PLACES.filter((q) => q !== p && !t.vu[q]);
export const verite = (t: Partie, p: Place, q: number) => a(t.l[t.secret[p]], q);
/** Only what makes somebody fall, whatever the answer. */
export const utiles = (t: Partie, p: Place) => TRAITS.map((_, q) => q).filter((q) => { const n = t.reste[p].filter((i) => a(t.l[i], q)).length; return n > 0 && n < t.reste[p].length; });
/** An answer is given, true or not: who falls. */
export function repond(t: Partie, de: Place, p: Place, q: number, r: boolean): number[] {
  const vrai = verite(t, p, q) === r, tombe = t.reste[p].filter((i) => a(t.l[i], q) !== r);
  if (!vrai) t.menti[p] = true;
  t.dits.push({ de, a: p, q, r, vrai });
  t.reste[p] = t.reste[p].filter((i) => !tombe.includes(i));
  return tombe;
}
/** The lie that is still believed, if there is one. */
export const mensonge = (t: Partie, p: Place) => t.dits.find((d) => d.a === p && !d.vrai);
/** What tells them both the most, asked of both at once: as near to a half as it gets, on each wall. */
export function commune(t: Partie): number {
  const vaut = (p: Place, q: number) => { const n = t.reste[p].length; return n < 2 ? 0 : abs(t.reste[p].filter((i) => a(t.l[i], q)).length / n - 0.5); };
  return TRAITS.map((_, q) => q).filter((q) => !t.dits.some((d) => d.q === q)).map((q) => [vaut(0, q) + vaut(1, q) + 0.08 * random(), q]).sort((x, y) => x[0] - y[0])[0]?.[1] ?? -1;
}
/** Found out: the answer is turned over, and everything is counted again. Who stands up, who falls. */
export function corrige(t: Partie, p: Place) {
  t.dits.forEach((d) => { if (d.a === p && !d.vrai) (d.r = !d.r), (d.vrai = true); });
  const avant = t.reste[p];
  t.reste[p] = t.l.filter((x) => !t.hors[p].includes(x.id) && t.dits.every((d) => d.a !== p || a(x, d.q) === d.r)).map((x) => x.id);
  return { leve: t.reste[p].filter((i) => !avant.includes(i)), tombe: avant.filter((i) => !t.reste[p].includes(i)) };
}
/** Pointed at: it is that one, or it is not, or there is nobody left, and somebody has lied. */
export function accuse(t: Partie, p: Place, id: number): "oui" | "non" | "vide" {
  if (t.secret[p] === id) return (t.vu[p] = true), "oui";
  t.hors[p].push(id), (t.reste[p] = t.reste[p].filter((i) => i !== id));
  return t.reste[p].length ? "non" : "vide";
}
/** The last one nobody has recognised. */
export const seul = (t: Partie): Place | -1 => { const l = PLACES.filter((p) => !t.vu[p]); return l.length === 1 ? l[0] : -1; };
/** Whose turn comes next; those who must wait, wait. */
export function suivant(t: Partie): Place[] {
  const dort: Place[] = [];
  for (;;) {
    t.tour = ((t.tour + 1) % (t.duel ? 2 : 3)) as Place;
    if (!t.saute[t.tour]) return dort;
    t.saute[t.tour]--, dort.push(t.tour);
  }
}
// --- How Marcel thinks -------------------------------------------------------------------------------
export type Idee24 = { a: "demande"; p: Place; q: number } | { a: "accuse"; p: Place; id: number };
const un = (l: number[]) => l[floor(random() * l.length)];
/** `f`: how far gone he is, 0..1. */
export function pense(t: Partie, p: Place, f: number): Idee24 {
  const l = cibles(t, p), reste = (c: Place) => t.reste[c].length;
  // Whoever is nearly caught, or whoever is having too quiet an evening.
  const but = l.map((c) => [reste(c) < 4 && random() < 0.7 ? 0 : 40 - reste(c) + random() * 14, c] as const).sort((x, y) => x[0] - y[0])[0][1], n = t.reste[but].length, q = utiles(t, but);
  if (n === 1 || !q.length) return { a: "accuse", p: but, id: un(t.reste[but]) };
  const vaut = (k: number) => abs(t.reste[but].filter((i) => a(t.l[i], k)).length - n / 2) + random() * (1.6 + 3 * f);
  return { a: "demande", p: but, q: q.map((k) => [vaut(k), k]).sort((x, y) => x[0] - y[0])[0][1] };
}
/** Whether he points at somebody, now that so many are left. */
export const ose = (n: number, f: number) => n === 1 || (n === 2 && random() < 0.3 + 0.3 * f) || (n === 3 && random() < 0.05 + 0.1 * f);
/** Whether he lies, this once: when it begins to smell. */
export function ment(t: Partie, q: number) {
  if (t.menti[2]) return false;
  const v = verite(t, 2, q), apres = t.reste[2].filter((i) => a(t.l[i], q) === v).length, faux = t.reste[2].length - apres;
  return faux > 1 && random() < (apres < 3 ? 0.7 : apres < 6 ? 0.45 : 0.12);
}
export const paie = { rate: 2, vu: 3, ment: 3, vide: 4, crie: 1 } as const;
/** Pointed at while so many others were standing: it counts double. */
export const flair = (n: number) => min(2, n >= 4 ? 2 : 1);
