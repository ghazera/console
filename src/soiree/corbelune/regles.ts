// The rules, all of them, and nothing else: who may do what, and what each may know. The wall holds this; a phone only ever gets `pour(e, its own seat)`.
import { chemins, DEPARTS, estSalle, PASSAGE, PORTES, SALLE, num, type Case } from "./plan.ts";

export const SUSPECTS = ["capitaine", "cantatrice", "horloger", "docteure", "dompteuse", "taxidermiste"] as const;
export const ARMES = ["cordon", "coupepapier", "tisonnier", "buste", "pistolet", "fiole"] as const;
/** "s0".."s5": who; "p0".."p8": where; "a0".."a5": with what. */
export type Carte = string;
/** Who, where, with what. */
export type Hyp = readonly [qui: number, ou: number, quoi: number];
export const LISTES = ["s", "p", "a"] as const, NOMBRE = { s: 6, p: 9, a: 6 } as const;
export const cartesDe = (h: Hyp): Carte[] => h.map((x, i) => LISTES[i] + x);
export const TOUTES: Carte[] = LISTES.flatMap((l) => Array.from({ length: NOMBRE[l] }, (_, i) => l + i));
export type Hasard = () => number;
export type Phase = "des" | "marche" | "piece" | "refute" | "vue" | "fin" | "finie";
/** What everybody at the table heard. Which card was shown is not part of it. */
export interface Ligne { tour: number; q: number; h: Hyp; passes: number[]; /** Who showed something; -1: nobody could. */ r: number }
export interface Siege { /** Which of the six. */ s: number; elimine: boolean; main: Carte[]; vues: { c: Carte; de: number; tour: number }[]; /** Its own notes. */ notes: Record<Carte, number> }
export interface Etat {
  sieges: Siege[]; vrai: Hyp; tour: number; q: number; phase: Phase; des: [number, number] | null;
  /** The six pawns: a square, or a room. */ ou: Case[]; /** The six weapons: a room. */ armes: number[];
  /** Pulled into a room by somebody else's words: may speak there without walking. */ traine: boolean[];
  /** The room one started from this turn: one does not walk back into it. */ depuis: Case;
  h: Hyp | null; /** Whose turn it is to look in their hand. */ cherche: number; passes: number[]; montree: Carte | null;
  histo: Ligne[]; fautes: { q: number; h: Hyp }[]; gagnant: number; fini: boolean;
}
export type Action =
  | { a: "des" } | { a: "passage" } | { a: "reste" } | { a: "va"; c: Case } | { a: "suppose"; s: number; w: number }
  | { a: "montre"; c: Carte } | { a: "rien" } | { a: "vu" } | { a: "accuse"; h: Hyp } | { a: "fin" };
/** What the wall has to show, in order. */
export type Fait =
  | { f: "des"; d: [number, number] } | { f: "marche"; s: number; l: Case[] } | { f: "passage"; s: number; de: number; a: number }
  | { f: "suppose"; q: number; h: Hyp } | { f: "tire"; s: number; de: Case; a: Case } | { f: "arme"; w: number; de: number; a: number }
  | { f: "rien"; s: number } | { f: "montre"; s: number; a: number } | { f: "personne" } | { f: "accuse"; q: number; h: Hyp; juste: boolean } | { f: "tour"; q: number } | { f: "fin"; gagnant: number };
export type Retour = { ok: true; faits: Fait[] } | { ok: false; non: string };

export function melange<T>(l: readonly T[], r: Hasard): T[] { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [q[i], q[k]] = [q[k], q[i]]; } return q; }
/** Three to six round the table. `qui`: the suspect each of them plays. */
export function partie(qui: readonly number[], r: Hasard = Math.random): Etat {
  if (qui.length < 3 || qui.length > 6 || new Set(qui).size !== qui.length || qui.some((s) => !Number.isInteger(s) || s < 0 || s > 5)) throw new Error("De 3 à 6 joueurs, chacun son personnage");
  const vrai = LISTES.map((l) => Math.floor(r() * NOMBRE[l])) as unknown as Hyp, dedans = cartesDe(vrai), tas = melange(TOUTES.filter((c) => !dedans.includes(c)), r);
  const sieges = qui.map((s): Siege => ({ s, elimine: false, main: [], vues: [], notes: {} }));
  // One card each, round the table, until there are none left.
  tas.forEach((c, i) => sieges[i % sieges.length].main.push(c));
  sieges.forEach((s) => s.main.sort((a, b) => TOUTES.indexOf(a) - TOUTES.indexOf(b)));
  return { sieges, vrai, tour: 1, q: Math.floor(r() * sieges.length), phase: "des", des: null, ou: [...DEPARTS], armes: melange([0, 1, 2, 3, 4, 5, 6, 7, 8], r).slice(0, 6), traine: Array(6).fill(false), depuis: -1, h: null, cherche: -1, passes: [], montree: null, histo: [], fautes: [], gagnant: -1, fini: false };
}
const moi = (e: Etat) => e.sieges[e.q].s;
/** Squares with somebody on them; a room holds everybody. */
export const pris = (e: Etat, sauf: number) => new Set(e.ou.filter((c, i) => i !== sauf && !estSalle(c)));
/** Where the pawn may stop, and by which way. */
export function atteint(e: Etat): Map<Case, Case[]> { return e.phase === "marche" && e.des ? chemins(e.ou[moi(e)], e.des[0] + e.des[1], pris(e, moi(e))) : new Map(); }
/** Every way out has somebody in it. */
export const coince = (e: Etat) => !chemins(e.ou[moi(e)], 1, pris(e, moi(e))).size;
const passageDe = (e: Etat) => { const c = e.ou[moi(e)]; return estSalle(c) ? (PASSAGE[c - SALLE] ?? -1) : -1; };
/** What the one whose turn it is may do now. */
export function peut(e: Etat): Action["a"][] {
  if (e.fini) return [];
  const c = e.ou[moi(e)], l: Action["a"][] = [];
  if (e.phase === "des") { if (!coince(e)) l.push("des"); if (passageDe(e) >= 0) l.push("passage"); if (estSalle(c) && e.traine[moi(e)]) l.push("reste"); l.push("accuse"); if (coince(e)) l.push("fin"); }
  else if (e.phase === "marche") l.push("va", ...(atteint(e).size ? [] : (["fin"] as const)));
  else if (e.phase === "piece") l.push("suppose", "accuse");
  else if (e.phase === "vue") l.push("vu");
  else if (e.phase === "fin") l.push("accuse", "fin");
  return l;
}
/** The cards somebody could show, of the three that were named. */
export const possibles = (e: Etat, siege: number): Carte[] => (e.h ? e.sieges[siege].main.filter((c) => cartesDe(e.h!).includes(c)) : []);
const suivant = (e: Etat, faits: Fait[]) => {
  const n = e.sieges.length;
  if (e.sieges.every((s) => s.elimine)) return void ((e.fini = true), (e.phase = "finie"), faits.push({ f: "fin", gagnant: -1 }));
  do e.q = (e.q + 1) % n; while (e.sieges[e.q].elimine);
  e.tour++, (e.phase = "des"), (e.des = null), (e.depuis = -1), (e.h = null), (e.cherche = -1), (e.passes = []), (e.montree = null), faits.push({ f: "tour", q: e.q });
};
const refuse = (non: string): Retour => ({ ok: false, non });
const entier = (x: unknown, n: number): x is number => Number.isInteger(x) && (x as number) >= 0 && (x as number) < n;
/** Seat `q` wants to do something. Nothing changes unless it may. */
export function joue(e: Etat, q: number, x: Action, r: Hasard = Math.random): Retour {
  const faits: Fait[] = [], S = moi(e);
  if (e.fini) return refuse("La partie est finie");
  if (x.a === "montre" || x.a === "rien") {
    if (e.phase !== "refute" || e.cherche !== q || !e.h) return refuse("Ce n’est pas à vous de répondre");
    const l = possibles(e, q);
    if (x.a === "rien") {
      if (l.length) return refuse("Vous avez une de ces cartes : il faut la montrer");
      e.passes.push(q), faits.push({ f: "rien", s: q }), (e.cherche = (q + 1) % e.sieges.length);
      if (e.cherche === e.q) e.histo.push({ tour: e.tour, q: e.q, h: e.h, passes: [...e.passes], r: -1 }), (e.cherche = -1), (e.phase = "fin"), faits.push({ f: "personne" });
      return { ok: true, faits };
    }
    if (!l.includes(x.c)) return refuse("Cette carte ne répond pas");
    (e.montree = x.c), e.sieges[e.q].vues.push({ c: x.c, de: q, tour: e.tour }), e.histo.push({ tour: e.tour, q: e.q, h: e.h, passes: [...e.passes], r: q });
    (e.cherche = -1), (e.phase = "vue"), faits.push({ f: "montre", s: q, a: e.q });
    return { ok: true, faits };
  }
  if (q !== e.q) return refuse("Ce n’est pas votre tour");
  if (x.a === "accuse") {
    if (!["des", "piece", "fin"].includes(e.phase)) return refuse("Pas maintenant");
    if (!Array.isArray(x.h) || x.h.length !== 3 || !entier(x.h[0], 6) || !entier(x.h[1], 9) || !entier(x.h[2], 6)) return refuse("Il faut un nom, un lieu et une arme");
    const h: Hyp = [x.h[0], x.h[1], x.h[2]], juste = h.every((v, i) => v === e.vrai[i]); faits.push({ f: "accuse", q, h, juste });
    if (juste) return (e.fini = true), (e.phase = "finie"), (e.gagnant = q), faits.push({ f: "fin", gagnant: q }), { ok: true, faits };
    (e.sieges[q].elimine = true), e.fautes.push({ q, h });
    // Nobody stays planted in front of a door for the rest of the game.
    const d = PORTES.find((p) => num(...p.dehors) === e.ou[S]); if (d) faits.push({ f: "tire", s: S, de: e.ou[S], a: SALLE + d.p }), (e.ou[S] = SALLE + d.p);
    return suivant(e, faits), { ok: true, faits };
  }
  if (!peut(e).includes(x.a)) return refuse("Pas maintenant");
  if (x.a === "des") (e.des = [1 + Math.floor(r() * 6), 1 + Math.floor(r() * 6)]), (e.depuis = e.ou[S]), (e.phase = "marche"), (e.traine[S] = false), faits.push({ f: "des", d: e.des });
  else if (x.a === "passage") { const de = e.ou[S] - SALLE, a = passageDe(e); (e.ou[S] = SALLE + a), (e.traine[S] = false), (e.phase = "piece"), faits.push({ f: "passage", s: S, de, a }); }
  else if (x.a === "reste") (e.traine[S] = false), (e.phase = "piece");
  else if (x.a === "va") {
    const l = atteint(e).get(x.c); if (!l) return refuse("Trop loin, ou déjà pris");
    (e.ou[S] = x.c), (e.phase = estSalle(x.c) ? "piece" : "fin"), faits.push({ f: "marche", s: S, l });
  } else if (x.a === "suppose") {
    if (!entier(x.s, 6) || !entier(x.w, 6)) return refuse("Il faut un nom et une arme");
    const P = e.ou[S], p = P - SALLE, de = e.ou[x.s]; (e.h = [x.s, p, x.w]), faits.push({ f: "suppose", q, h: e.h });
    if (de !== P) { (e.ou[x.s] = P), faits.push({ f: "tire", s: x.s, de, a: P }); if (x.s !== S) e.traine[x.s] = true; }
    if (e.armes[x.w] !== p) faits.push({ f: "arme", w: x.w, de: e.armes[x.w], a: p }), (e.armes[x.w] = p);
    (e.phase = "refute"), (e.passes = []), (e.cherche = (q + 1) % e.sieges.length);
  } else if (x.a === "vu") (e.phase = "fin"), (e.montree = null);
  else if (x.a === "fin") suivant(e, faits);
  return { ok: true, faits };
}
/** All that seat `q` may know: its own hand, what was shown to it, and what everybody saw. */
export function pour(e: Etat, q: number) {
  const s = e.sieges[q], aMoi = e.q === q;
  return {
    moi: q, s: s.s, main: [...s.main], vues: s.vues.map((v) => ({ ...v })), notes: { ...s.notes }, elimine: s.elimine, tour: e.tour, q: e.q, phase: e.phase, des: e.des,
    ou: [...e.ou], armes: [...e.armes], h: e.h, cherche: e.cherche, passes: [...e.passes], histo: e.histo.map((l) => ({ ...l })), fautes: e.fautes.map((f) => ({ ...f })), fini: e.fini, gagnant: e.gagnant,
    table: e.sieges.map((x) => ({ s: x.s, n: x.main.length, elimine: x.elimine })), peut: aMoi ? peut(e) : [],
    cases: aMoi ? [...atteint(e).keys()] : [], choix: e.phase === "refute" && e.cherche === q ? possibles(e, q) : [], doit: e.phase === "refute" && e.cherche === q,
    montree: aMoi && e.phase === "vue" ? e.montree : null, /** Whoever was wrong has seen the envelope, and says nothing. */
    vrai: e.fini || s.elimine ? e.vrai : null,
  };
}
export type Pour = ReturnType<typeof pour>;
