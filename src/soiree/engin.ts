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
export const RUBRIQUES = ["fils", "signes", "bouton", "radio", "mots"] as const;
export type Genre = (typeof RUBRIQUES)[number];

/** What is on the bomb: all of it may be seen by the one who holds it. */
export type Module =
  | { k: "fils"; fils: Fil[]; coupes: number[] }
  | { k: "signes"; touches: number[]; ok: number[] }
  /** `bande`: the light that comes on while it is held. */
  | { k: "bouton"; couleur: Bouton; dit: string; bande: Bouton | null }
  /** Short 0, long 1. */
  | { k: "radio"; code: number[] }
  | { k: "mots"; ecran: string; touches: string[]; etape: number };
/** What is in the paper: a sentence, then what to do. */
export interface Journal {
  fils: [string, string][];
  signes: number[][];
  bouton: { regles: [string, string][]; lumieres: [Bouton, number][] };
  radio: [number[], number][];
  mots: [string, string][];
}
export interface Engin {
  modules: Module[];
  journal: Journal;
  fait: boolean[];
  /** What must be done, for each module. Never sent. */
  cles: Cle[];
}
export type Cle = { k: "fils"; i: number } | { k: "signes"; ordre: number[] } | { k: "bouton"; long: boolean; chiffre: Record<Bouton, number> } | { k: "radio"; station: number } | { k: "mots"; ecrans: string[]; touches: string[][] };

const RANGS = ["le premier", "le deuxième", "le troisième", "le quatrième", "le cinquième"];
interface Regle<T> {
  si: string;
  vrai: (x: T) => boolean;
}
/** Sentences about wires, true or not. */
function phraseFils(): Regle<Fil[]> {
  const [c, d] = shuffle(FILS), n = (l: Fil[], x: Fil) => l.filter((f) => f === x).length;
  return pick<() => Regle<Fil[]>>([
    () => ({ si: `Aucun fil ${c}`, vrai: (l) => !n(l, c) }),
    () => ({ si: `Au moins deux fils ${c}s`, vrai: (l) => n(l, c) > 1 }),
    () => ({ si: `Un seul fil ${c}`, vrai: (l) => n(l, c) === 1 }),
    () => ({ si: `Le premier est ${c}`, vrai: (l) => l[0] === c }),
    () => ({ si: `Le dernier est ${c}`, vrai: (l) => l[l.length - 1] === c }),
    () => ({ si: `Plus de ${c}s que de ${d}s`, vrai: (l) => n(l, c) > n(l, d) }),
  ])();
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
function liste<T>(x: T, phrase: () => Regle<T>, ordre: () => string, faux: () => string, long: number): [string, string][] {
  const rang = pick(Array.from({ length: long }, (_, i) => i)), out: [string, string][] = [], vus = new Set<string>();
  while (out.length < long - 1) {
    const p = phrase();
    if (vus.has(p.si) || (out.length < rang ? p.vrai(x) : out.length === rang && !p.vrai(x))) continue;
    vus.add(p.si);
    out.push([p.si, out.length === rang ? ordre() : faux()]);
  }
  out.push(["Sinon", rang === long - 1 ? ordre() : faux()]);
  return out;
}
const libre = (l: Fil[]) => pick([...RANGS.slice(0, l.length - 1), "le dernier"]);
function lesFils(): [Module, Cle, Journal["fils"]] {
  const fils = Array.from({ length: 5 }, () => pick(FILS)), [dit, i] = ordreFils(fils);
  return [{ k: "fils", fils, coupes: [] }, { k: "fils", i }, liste(fils, phraseFils, () => dit, () => libre(fils), 4)];
}
function lesSignes(): [Module, Cle, Journal["signes"]] {
  // One column holds the four; the others only share some of them, which is what makes one hesitate.
  const all = shuffle(Array.from({ length: SIGNES }, (_, i) => i)), bonne = all.slice(0, 6), reste = all.slice(6), quatre = shuffle(bonne).slice(0, 4), ordre = bonne.filter((s) => quatre.includes(s));
  const autres = [2, 3].map((n, k) => shuffle([...shuffle(quatre).slice(0, n), ...reste.slice(k * 4, k * 4 + 6 - n)]));
  return [{ k: "signes", touches: shuffle(quatre), ok: [] }, { k: "signes", ordre }, shuffle([bonne, ...autres])];
}
export const COUP = "un petit coup sec", TENIR = "appuyez et ne lâchez plus";
function leBouton(): [Module, Cle, Journal["bouton"]] {
  const couleur = pick(BOUTONS), dit = pick(DITS), long = Math.random() < 0.72, bon = long ? TENIR : COUP;
  const phrase = (): Regle<null> => {
    const c = pick(BOUTONS), d = pick(DITS);
    return pick([{ si: `Bouton ${c}`, vrai: () => c === couleur }, { si: `Il dit « ${d} »`, vrai: () => d === dit }, { si: `Bouton ${c} qui dit « ${d} »`, vrai: () => c === couleur && d === dit }]);
  };
  const chiffres = shuffle([1, 2, 3, 4, 5]), lumieres = BOUTONS.map((b, i) => [b, chiffres[i]] as [Bouton, number]);
  return [{ k: "bouton", couleur, dit, bande: null }, { k: "bouton", long, chiffre: Object.fromEntries(lumieres) as Record<Bouton, number> }, { regles: liste<null>(null, phrase, () => bon, () => pick([COUP, TENIR]), 4), lumieres: shuffle(lumieres) }];
}
function laRadio(): [Module, Cle, Journal["radio"]] {
  const codes: number[][] = [];
  while (codes.length < 6) {
    const c = Array.from({ length: 4 }, () => (Math.random() < 0.5 ? 0 : 1));
    // Four times the same is a rhythm nobody can place.
    if (c.some((x) => x !== c[0]) && !codes.some((d) => d.join() === c.join())) codes.push(c);
  }
  const stations = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]), table = codes.map((c, i) => [c, stations[i]] as [number[], number]), [code, station] = pick(table);
  return [{ k: "radio", code }, { k: "radio", station }, table];
}
function lesMots(): [Module, Cle, Journal["mots"]] {
  // In each family, a word sends to another; two screens in a row, one from each.
  const deux = shuffle(FAMILLES).slice(0, 2), table = deux.flatMap((f) => {
    const l = shuffle(f);
    return l.map((w, i) => [w, l[(i + 1) % l.length]] as [string, string]);
  }), ecrans = deux.map((f) => pick(f)), touches = deux.map((f) => shuffle(f));
  return [{ k: "mots", ecran: ecrans[0], touches: touches[0], etape: 0 }, { k: "mots", ecrans, touches }, shuffle(table)];
}
/** `genres`: what is on this one. The paper always has all its pages. */
export function engin(genres: Genre[]): Engin {
  const [f, s, b, r, m] = [lesFils(), lesSignes(), leBouton(), laRadio(), lesMots()], all = { fils: f, signes: s, bouton: b, radio: r, mots: m };
  return { modules: genres.map((g) => all[g][0]), cles: genres.map((g) => all[g][1]), fait: genres.map(() => false), journal: { fils: f[2], signes: s[2], bouton: b[2], radio: r[2], mots: m[2] } };
}
/** What a finger does. `v`: the wire, the key, the station, or the seconds shown when it lets go. */
export type Geste = "coupe" | "signe" | "appuie" | "lache" | "radio" | "mot";
/** Nothing, a step, solved, or an error. */
export type Effet = "rien" | "pas" | "fait" | "faute";
export function agit(e: Engin, m: number, geste: Geste, v = 0, tenu = 0): Effet {
  const mod = e.modules[m], cle = e.cles[m];
  if (!mod || e.fait[m]) return "rien";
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
    const w = mod.touches[v], bon = e.journal.mots.find(([a]) => a === mod.ecran)![1];
    if (!w) return "rien";
    if (w !== bon) return "faute";
    if (mod.etape) return fini(true);
    return (mod.etape = 1), (mod.ecran = cle.ecrans[1]), (mod.touches = cle.touches[1]), "pas";
  }
  return "rien";
}
export const horloge = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, "0")}`;
