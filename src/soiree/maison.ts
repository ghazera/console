// Somebody knocks. Who comes, what betrays them, what happens while you sleep: only the rules, no picture.
import { excuses, GENS, LISTE, PERSONNES, retire, THEMES, type Gens, type Marque, type Theme } from "./mots-maison.ts";
import { pick, random, shuffle } from "./pinceau.ts";

export const ENDROITS = ["yeux", "dents", "mains", "souffle", "coeur", "recit"] as const;
/** What can be asked through the door; the face is seen for nothing. */
export type Demande = (typeof ENDROITS)[number];
export type Endroit = Demande | "face";
export const ou = (m: Marque) => m.split("_")[0] as Endroit;
export const DEMANDES = 2, CHAISES = 5, NUITS = 3, PAR_NUIT = 3;
export interface Visite {
  qui: Gens;
  /** Not one of us. */
  autre: boolean;
  marques: Marque[];
  /** Does the small thing that nobody mentions. */
  tic: boolean;
  /** Which of the three ways of knocking. */
  salut: number;
  vu: Demande[];
}
export type Evenement = "appel" | "fenetre" | "coupure" | "conseil";
export interface Maison {
  theme: Theme;
  /** Three true signs, and one that the radio will take back. */
  vrais: Marque[];
  faux: Marque | null;
  nuits: number;
  parNuit: number;
  nuit: number;
  /** How many have knocked. */
  n: number;
  file: Visite[];
  dedans: Visite[];
  dehors: Visite[];
  /** Taken while the house was asleep. */
  pris: Visite[];
  chasses: Visite[];
  evenements: Evenement[];
  /** Nights when the thing found nobody but you. */
  visites: number;
}
/** What this one may show and explain. */
const peut = (q: Gens, m: Marque) => (ou(m) === "face" ? !!PERSONNES[q].cicatrice : ou(m) === "recit" || excuses(q).includes(m));
/** True signs in three different places, two of which can be looked at. */
export function signes(t: Theme): Marque[] {
  for (let k = 0; k < 60; k++) {
    const l = shuffle(THEMES[t].marques).reduce<Marque[]>((a, m) => (a.length < 3 && !a.some((x) => ou(x) === ou(m)) ? [...a, m] : a), []);
    if (l.length === 3 && l.filter((m) => ["yeux", "dents", "mains"].includes(ou(m))).length >= 2 && !(l.includes("souffle_rien") && ["coeur_rien"].some((m) => l.includes(m as Marque)))) return l;
  }
  return ["yeux_laiteux", "mains_terre", "dents_noires"];
}
/** One of them. A living person may have one sign, with a reason; the others nearly always have two. */
export function visite(q: Gens, autre: boolean, vrais: Marque[], tout = false): Visite {
  const v: Visite = { qui: q, autre, marques: [], tic: autre && random() < 0.65, salut: 0, vu: [] };
  const siens = vrais.filter((m) => m !== "face_miroir" || peut(q, m));
  if (autre) { const u = tout ? 0 : random(); v.marques = shuffle(siens).slice(0, u < 0.2 ? 3 : u < 0.78 ? 2 : 1); }
  else {
    const dit = siens.filter((m) => m !== "recit_faux" && m !== "face_miroir" && peut(q, m));
    if (dit.length && random() < 0.75) v.marques = [pick(dit)];
  }
  // Something else is odd about them, and it means nothing at all.
  const bruit = excuses(q).filter((m) => !vrais.includes(m) && !v.marques.some((x) => ou(x) === ou(m)));
  if (bruit.length && random() < (autre ? 0.3 : 0.55)) v.marques.push(pick(bruit));
  return v;
}
export function maison(o: { theme: Theme; gens?: Gens[]; nuits?: number; parNuit?: number }): Maison {
  const nuits = o.nuits ?? NUITS, parNuit = o.parNuit ?? PAR_NUIT, N = nuits * parNuit, vrais = signes(o.theme), gens = (o.gens ?? shuffle([...GENS])).slice(0, N);
  // One or two of them a night; never the very first to knock, more often than not.
  const qui: boolean[] = [];
  for (let k = 0; k < nuits; k++) {
    const m = parNuit < 3 ? 1 : k === 0 && nuits > 1 ? 1 : random() < 0.55 ? 2 : 1, l = shuffle(Array.from({ length: parNuit }, (_, i) => i < m));
    if (k === 0 && l[0] && random() < 0.7) l.reverse();
    qui.push(...l);
  }
  const faux = pick(LISTE.filter((m) => retire(m) && !vrais.includes(m) && vrais.every((x) => ou(x) !== ou(m) || random() < 0.4)));
  return { theme: o.theme, vrais, faux: nuits > 1 ? faux : null, nuits, parNuit, nuit: 0, n: 0, file: gens.map((q, i) => visite(q, qui[i], vrais, i >= N - parNuit && random() < 0.3)), dedans: [], dehors: [], pris: [], chasses: [], evenements: [], visites: 0 };
}
export interface Note { m: Marque; barre?: true; neuf?: true }
/** What is written in the notebook tonight. */
export function carnet(m: Maison): Note[] {
  if (m.nuits < 2) return m.vrais.map((x) => ({ m: x, neuf: true }));
  const l: Note[] = [{ m: m.vrais[0], ...(m.nuit ? {} : { neuf: true as const }) }, { m: m.vrais[1], ...(m.nuit ? {} : { neuf: true as const }) }];
  if (m.faux) l.splice(1, 0, m.nuit ? { m: m.faux, barre: true } : { m: m.faux, neuf: true });
  if (m.nuit) l.push({ m: m.vrais[2], ...(m.nuit === 1 ? { neuf: true as const } : {}) });
  return l;
}
export const marque = (v: Visite, e: Endroit): Marque | null => v.marques.find((x) => ou(x) === e) ?? null;
export const plein = (m: Maison) => m.dedans.length >= CHAISES;
export const suivant = (m: Maison): Visite | null => m.file[m.n] ?? null;
export function decide(m: Maison, ouvre: boolean) {
  const v = m.file[m.n++];
  (ouvre ? m.dedans : m.dehors).push(v);
  return v;
}
/** What the night brings, never twice the same. */
export function evenement(m: Maison): Evenement | null {
  const l = (["appel", "coupure", "fenetre", "conseil"] as Evenement[]).filter((e) => !m.evenements.includes(e) && (e !== "appel" || m.dedans.length > 0) && (e !== "fenetre" || m.dehors.length > 0) && (e !== "conseil" || m.n < m.file.length));
  if (!l.length) return null;
  const e = pick(l);
  m.evenements.push(e);
  return e;
}
/** Who is on the telephone: the real one, if somebody has taken their place. */
export function appelle(m: Maison): Visite | null {
  const faux = m.dedans.filter((v) => v.autre);
  return faux.length ? pick(faux) : null;
}
/** While you sleep. Every one of them takes somebody; when there is nobody left, they come up the stairs. */
export function dort(m: Maison): Visite[] {
  const parti: Visite[] = [];
  for (const _ of m.dedans.filter((v) => v.autre)) {
    const l = m.dedans.filter((v) => !v.autre);
    if (!l.length) { m.visites++; continue; }
    const v = pick(l);
    m.dedans.splice(m.dedans.indexOf(v), 1), m.pris.push(v), parti.push(v);
  }
  return parti;
}
export function chasse(m: Maison, q: Gens): Visite {
  const v = m.dedans.find((x) => x.qui === q)!;
  m.dedans.splice(m.dedans.indexOf(v), 1), m.chasses.push(v);
  return v;
}
export type Issue = "propre" | "perte" | "dedans" | "vide";
export function issue(m: Maison): Issue {
  if (m.dedans.some((v) => v.autre)) return "dedans";
  if (!m.dedans.length && !m.pris.length) return "vide";
  return m.pris.length + m.visites + m.chasses.filter((v) => !v.autre).length || m.dehors.filter((v) => !v.autre).length > 1 ? "perte" : "propre";
}
/** People alive under your roof, minus what it has cost. */
export function compte(m: Maison) {
  const sauves = m.dedans.filter((v) => !v.autre).length, erreurs = m.pris.length + m.visites + m.chasses.filter((v) => !v.autre).length + m.dedans.filter((v) => v.autre).length, abandon = m.dehors.filter((v) => !v.autre).length;
  return { sauves, erreurs, abandon, vus: m.file.slice(0, m.n).filter((v) => v.autre).length, arretes: m.dehors.concat(m.chasses).filter((v) => v.autre).length };
}
/** What a careful pair would do: how likely it is that this one is not one of us. For the robots, and for the balance. */
export function doute(m: Maison, v: Visite, vu: readonly Endroit[] = [...v.vu, "face"]) {
  const l = carnet(m).filter((x) => !x.barre);
  let bon = 0, mal = 0;
  for (const { m: s } of l) if (vu.includes(ou(s))) v.marques.includes(s) ? bon++ : mal++;
  return bon - mal * 0.55 - 0.1;
}
