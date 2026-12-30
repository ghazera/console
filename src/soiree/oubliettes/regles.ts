// The rules of the escape, and nothing else: no picture, no sound, no telephone. One state, one function that changes it, and the list of what happened.
// The wall holds the state: whatever a telephone says is only a wish, and a wish that is not allowed changes nothing.
import { BETES, GARDIENS, type Bete, type Don } from "./betes.ts";
import { CHAPITRES, type Chapitre, type Fx, type Noeud } from "./chapitres.ts";
import { HEROS, type HerosId } from "./heros.ts";
import { OBJETS, type Effet, type Objet } from "./objets.ts";

export type Trait = "F" | "R" | "S";
export const TRAITS: readonly Trait[] = ["F", "R", "S"], NOM_T: Record<Trait, string> = { F: "Force", R: "Ruse", S: "Sagesse" };
export interface Face { t: Trait; /** Two at once, and a shield. */ d?: true }
export type ModeO = "classique" | "rapide" | "cauchemar" | "expedition";
export const MODES_O: Record<ModeO, { nom: string; dit: string; n: number; pv: number; deg: number; des: number; rare: boolean }> = {
  classique: { nom: "Classique", dit: "Quinze portes, un gardien.", n: 15, pv: 0, deg: 0, des: 0, rare: false },
  rapide: { nom: "Rapide", dit: "Sept portes, un gardien.", n: 7, pv: 0, deg: 0, des: 0, rare: false },
  cauchemar: { nom: "Cauchemar", dit: "Vingt portes. Tout est pire.", n: 20, pv: 0, deg: 0, des: 1, rare: true },
  expedition: { nom: "Expédition", dit: "Tant que vous tenez debout.", n: 5, pv: 0, deg: 0, des: 0, rare: false },
};
/** Life at the start: one or two, three, four. */
export const PV = (n: number) => (n <= 2 ? 18 : n === 3 ? 14 : 12);
export const MAINS = 2;

/** What one carries: which, and how much is left of it. */
export interface Tenu { o: string; /** Uses left; -1: it never wears out. */ u: number; /** Already used in this fight. */ c?: true }
export type Mal = "poison" | "maudit" | "beni" | "fievre";
export interface Prisonnier { h: HerosId; pv: number; max: number; sac: Tenu[]; maux: { k: Mal; n: number }[]; /** For the last page. */ coups: number; parades: number; blessures: number; ouvert: number }
export interface Adv { b: string; /** What is still to be taken from it. */ s: Trait[]; max: number; deg: number; dons: Don[]; /** For those who remember. */ m: number; mot?: Trait | null; mort?: true }
export interface De { f: Face; /** Hits left in it. */ n: number; /** Rolled again already. */ r?: true }
export interface Combat {
  l: Adv[]; tour: number; boss: boolean; phase: 1 | 2;
  /** Who rests this round. */ repos: number;
  /** The one before. */ avant: number;
  des: (De | null)[]; pret: boolean[]; fini: boolean[]; pare: boolean[];
  /** It will not strike this time. */ fige: boolean;
  /** Whom it has chosen; -1: nobody in particular. */ vise: number;
  /** Nothing counts from that trait, this round. */ nul: Trait | null;
  butin: boolean; gagne?: Noeud; fuite?: Noeud;
}
export interface Jet { qui: number[]; des: (De | null)[]; pret: boolean[]; essai: number; /** What the whole party still needs. */ reste: Trait[]; ok: boolean[] }
export type Etape = "porte" | "recit" | "choix" | "volontaire" | "jet" | "jeu" | "garde" | "frappe" | "butin" | "fin";
export interface Etat {
  v: 1; mode: ModeO; r: number; etape: Etape;
  gens: Prisonnier[];
  /** The doors still to come, those behind, and who waits at the end. */ pile: string[]; vus: string[]; gardien: string; total: number;
  pioche: string[]; defausse: string[];
  /** Who opened the last one. */ ouvre: number;
  n: number; noeud: Noeud | null;
  votes: number[]; combat: Combat | null; jet: Jet | null;
  butin: string[]; /** Once this is over: what follows. */ apres: "porte" | "fin" | "gardien";
  issue: null | "libre" | "mort"; mort?: number;
  /** The long way: how many lords have fallen, and what one is worth. */ rang: number; score: number;
  /** What will be known of the next door. */ su: string | null;
  stats: { tues: string[]; objets: string[]; gardiens: string[]; tours: number };
}
export type Action =
  | { a: "ouvre" } | { a: "suite" } | { a: "vote"; i: number } | { a: "va" } | { a: "lance" } | { a: "repos" } | { a: "debout" }
  | { a: "frappe"; b: number; t?: number } | { a: "fini" } | { a: "garde" }
  | { a: "objet"; i: number; sur?: number; b?: number; t?: Trait }
  | { a: "prend"; o: number; i?: number } | { a: "laisse"; o: number } | { a: "donne"; i: number; sur: number; j?: number } | { a: "jette"; i: number }
  | { a: "jeu"; ok: boolean };
export type Evt =
  | { k: "ouvre"; q: number } | { k: "salle"; id: string } | { k: "gardien"; b: string } | { k: "recit"; s: string; fx?: true } | { k: "choisi"; i: number; dit: string }
  | { k: "va"; q: number } | { k: "repos"; q: number; n: number } | { k: "des"; l: [number, Face][]; pour: "combat" | "jet" } | { k: "relance"; q: number; f: Face } | { k: "change"; q: number; f: Face }
  | { k: "combat"; l: Adv[]; boss: boolean } | { k: "tour"; n: number } | { k: "frappe"; q: number; b: number; t: Trait; o?: string } | { k: "esquive"; b: number; q: number } | { k: "tombe"; b: number } | { k: "victoire" }
  | { k: "riposte"; b: number; l: [q: number, n: number, pare: boolean][] } | { k: "pare"; q: number } | { k: "don"; b: number; d: Don; q?: number; t?: Trait; /** What it shows now. */ s?: Trait[] } | { k: "pousse"; b: number; t: Trait } | { k: "arrive"; b: number; l: Adv }
  | { k: "pv"; q: number; n: number } | { k: "mal"; q: number; m: Mal; n: number } | { k: "objet"; q: number; o: string; sur?: number } | { k: "use"; q: number; o: string }
  | { k: "butin"; l: string[] } | { k: "prend"; q: number; o: string } | { k: "perd"; q: number; o: string } | { k: "donne"; q: number; sur: number; o: string } | { k: "su"; s: string }
  | { k: "essai"; ok: boolean; n: number; l: number[] } | { k: "fuite" } | { k: "phase"; s: Trait[] } | { k: "avance"; n: number } | { k: "fin"; issue: "libre" | "mort"; q?: number };

// --- Chance, that one can save ------------------------------------------------------------------------------
export const hasard = (e: { r: number }): number => { e.r = (e.r + 0x6d2b79f5) | 0; let t = Math.imul(e.r ^ (e.r >>> 15), 1 | e.r); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const tire = <T>(e: { r: number }, l: readonly T[]): T => l[Math.min(l.length - 1, Math.floor(hasard(e) * l.length))];
const bat = <T>(e: { r: number }, l: readonly T[]): T[] => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(hasard(e) * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
/** The die of the castle: two of each. */
const deCh = (e: Etat): Trait => tire(e, TRAITS);
export const face = (e: { r: number }, h: HerosId): Face => ({ ...tire(e, HEROS[h].de) });
const faible = (e: Etat) => e.gens.reduce((a, p, i) => (p.pv < e.gens[a].pv ? i : a), 0), fort = (e: Etat) => e.gens.reduce((a, p, i) => (p.pv > e.gens[a].pv ? i : a), 0);

// --- The castle ---------------------------------------------------------------------------------------------
/** So many doors, never the same twice, never more than three fights in a row; what was seen last time comes last. */
export function pioche(e: Etat, n: number, sans: readonly string[] = []): string[] {
  const l = bat(e, CHAPITRES.filter((c) => !e.vus.includes(c.id) && !e.pile.includes(c.id)).map((c) => c.id)), pile = [...l.filter((x) => !sans.includes(x)), ...l.filter((x) => sans.includes(x))].slice(0, n);
  const lutte = (id: string) => CHAPITRES.find((c) => c.id === id)!.cat === "combat", o = bat(e, pile);
  for (let i = 3; i < o.length; i++) if ([0, 1, 2, 3].every((k) => lutte(o[i - k]))) { const j = o.findIndex((x, k) => !lutte(x) && (k > i || !lutte(o[Math.max(0, k - 1)]))); if (j >= 0) [o[i], o[j]] = [o[j], o[i]]; }
  return o;
}
export function nouvelle(o: { mode: ModeO; heros: HerosId[]; graine: number; sans?: readonly string[]; gardiens?: readonly string[] }): Etat {
  const pv = PV(o.heros.length), e: Etat = {
    v: 1, mode: o.mode, r: o.graine | 0, etape: "porte", gens: o.heros.map((h) => ({ h, pv, max: pv, sac: [], maux: [], coups: 0, parades: 0, blessures: 0, ouvert: 0 })), pile: [], vus: [], gardien: "", total: MODES_O[o.mode].n, pioche: [], defausse: [], ouvre: 0, n: 0, noeud: null,
    votes: o.heros.map(() => -1), combat: null, jet: null, butin: [], apres: "porte", issue: null, rang: 0, score: 0, su: null, stats: { tues: [], objets: [], gardiens: [], tours: 0 },
  };
  (e.pile = pioche(e, e.total, o.sans)), (e.pioche = bat(e, OBJETS.map((x) => x.id)));
  const g = GARDIENS.map((b) => b.id), neuf = g.filter((x) => !o.gardiens?.includes(x)); e.gardien = tire(e, neuf.length ? neuf : g);
  return e;
}
export const objet = (id: string): Objet => OBJETS.find((x) => x.id === id)!, chapitre = (id: string): Chapitre => CHAPITRES.find((c) => c.id === id)!, bete = (id: string): Bete => (BETES.find((b) => b.id === id) ?? GARDIENS.find((b) => b.id === id))!;
export const tag = (e: Etat, t: string) => e.gens.some((p) => p.sac.some((x) => objet(x.o).tags?.includes(t as never)));
export const metier = (e: Etat, h: string) => e.gens.some((p) => p.h === h);
const a = (p: Prisonnier, m: Mal) => p.maux.find((x) => x.k === m && x.n > 0);

// --- What happens to people ---------------------------------------------------------------------------------
function perdPv(e: Etat, q: number, n: number, l: Evt[], piege = false) {
  const p = e.gens[q]; if (n <= 0 || e.issue) return;
  // A blessing takes the next wound, whatever it is.
  const b = a(p, "beni"); if (b) return (b.n = 0), (p.maux = p.maux.filter((x) => x.n > 0)), void l.push({ k: "pare", q });
  const moins = p.sac.reduce((s, x) => s + (objet(x.o).passif?.[piege ? "piege" : "armure"] ?? 0), 0), x = Math.max(piege ? 0 : 1, n - moins); if (!x) return void l.push({ k: "pare", q });
  (p.pv = Math.max(0, p.pv - x)), (p.blessures += x), l.push({ k: "pv", q, n: -x });
  if (!p.pv) (e.issue = "mort"), (e.mort = q), (e.etape = "fin"), l.push({ k: "fin", issue: "mort", q });
}
function soigne(e: Etat, q: number, n: number, l: Evt[]) { const p = e.gens[q], x = Math.min(n, p.max - p.pv); if (x > 0) (p.pv += x), l.push({ k: "pv", q, n: x }); }
function afflige(e: Etat, q: number, m: Mal, n: number, l: Evt[]) { const p = e.gens[q], x = p.maux.find((y) => y.k === m); if (p.sac.some((y) => objet(y.o).passif?.pur) && m !== "beni") return void l.push({ k: "pare", q }); x ? (x.n = Math.max(x.n, n)) : p.maux.push({ k: m, n }), l.push({ k: "mal", q, m, n }); }
function tireObjets(e: Etat, n: number): string[] { const r: string[] = []; for (let i = 0; i < n; i++) { if (!e.pioche.length) (e.pioche = bat(e, e.defausse)), (e.defausse = []); const o = e.pioche.shift(); if (o) r.push(o); } return r; }
const neuf = (id: string): Tenu => ({ o: id, u: objet(id).u });
/** Applied one after the other, to those it is for. */
function applique(e: Etat, fx: readonly Fx[], l: Evt[], qui = e.ouvre, rates: number[] = []) {
  for (const f of fx) {
    if (e.issue) return;
    const cibles = "a" in f && f.a ? (f.a === "tous" ? e.gens.map((_, i) => i) : f.a === "autres" ? e.gens.map((_, i) => i).filter((i) => i !== qui) : f.a === "faible" ? [faible(e)] : f.a === "fort" ? [fort(e)] : f.a === "rates" ? rates : f.a === "hasard" ? [Math.floor(hasard(e) * e.gens.length)] : [qui]) : [qui];
    if ("pv" in f) for (const q of cibles) f.pv > 0 ? soigne(e, q, f.pv, l) : perdPv(e, q, -f.pv, l, true);
    else if ("mal" in f) for (const q of cibles) afflige(e, q, f.mal, f.n ?? 3, l);
    else if ("guerit" in f) for (const q of cibles) e.gens[q].maux = e.gens[q].maux.filter((m) => m.k === "beni");
    else if ("objet" in f) e.butin.push(...tireObjets(e, f.objet));
    else if ("donne" in f) e.butin.push(f.donne);
    else if ("perd" in f) for (const q of cibles) { const p = e.gens[q], i = f.tag ? p.sac.findIndex((x) => objet(x.o).tags?.includes(f.tag!)) : p.sac.length ? Math.floor(hasard(e) * p.sac.length) : -1; if (i >= 0) { const [o] = p.sac.splice(i, 1); e.defausse.push(o.o), l.push({ k: "perd", q, o: o.o }); if (f.tag) break; } }
    else if ("avance" in f) { if (f.avance > 0) { const x = e.pile.splice(0, Math.min(f.avance, Math.max(0, e.pile.length - 1))); e.vus.push(...x), (e.n += x.length); } else { const x = pioche(e, -f.avance); e.pile.splice(1, 0, ...x), (e.total += x.length); } l.push({ k: "avance", n: f.avance }); }
    else if ("revele" in f) (e.su = e.pile[0] ? chapitre(e.pile[0]).cat : "gardien"), l.push({ k: "su", s: e.su });
  }
}

// --- One room -----------------------------------------------------------------------------------------------
/** Whoever must act, in the piece of story one is in. */
function entre(e: Etat, x: Noeud | undefined | null, l: Evt[]) {
  if (e.issue) return;
  (e.noeud = x ?? null), (e.jet = null), (e.votes = e.gens.map(() => -1));
  if (!x) return sort(e, l);
  switch (x.k) {
    case "recit": l.push({ k: "recit", s: x.dit, ...(x.fx ? { fx: true as const } : {}) }), x.fx && applique(e, x.fx, l), e.issue || (e.etape = "recit"); return;
    case "choix": e.etape = "choix"; return;
    case "jet": if (x.qui === "volontaire") return void (e.etape = "volontaire"); return jette(e, x, x.qui === "ouvre" ? [e.ouvre] : e.gens.map((_, i) => i)); 
    case "jeu": e.etape = "jeu"; return;
    case "combat": return attaque(e, x.l, l, false, x);
  }
}
function jette(e: Etat, x: Extract<Noeud, { k: "jet" }>, qui: number[]) {
  const n = e.gens.length, reste = x.qui === "groupe" ? ([...x.but] as Trait[]).flatMap((t) => (x.par ? Array<Trait>(Math.max(1, Math.round(n * x.par))).fill(t) : [t])) : [];
  (e.etape = "jet"), (e.jet = { qui, des: e.gens.map(() => null), pret: e.gens.map((_, i) => !qui.includes(i)), essai: 0, reste, ok: e.gens.map(() => false) });
}
/** The room is behind; what has been found is shared out first. */
function sort(e: Etat, l: Evt[]) {
  (e.noeud = null), (e.combat = null), (e.jet = null);
  if (e.butin.length) return (e.etape = "butin"), void l.push({ k: "butin", l: [...e.butin] });
  suivante(e, l);
}
function suivante(e: Etat, l: Evt[]) {
  if (e.apres === "fin") return (e.issue = "libre"), (e.etape = "fin"), void l.push({ k: "fin", issue: "libre" });
  (e.etape = "porte"), (e.noeud = null), (e.votes = e.gens.map(() => -1));
}
function ouvre(e: Etat, q: number, l: Evt[]) {
  (e.ouvre = q), e.gens[q].ouvert++, (e.su = null), l.push({ k: "ouvre", q });
  // What one drags along bites at every door; it never finishes anybody.
  e.gens.forEach((p, i) => { const m = a(p, "poison"); if (m) (m.n--, p.pv > 1 && (p.pv--, p.blessures++, l.push({ k: "pv", q: i, n: -1 }))); p.maux = p.maux.filter((y) => y.n > 0); });
  const id = e.pile.shift();
  if (!id) return gardien(e, l);
  e.n++, e.vus.push(id), (e.score += 10), l.push({ k: "salle", id }), entre(e, chapitre(id).noeud, l);
}
function gardien(e: Etat, l: Evt[]) {
  const b = bete(e.gardien); (e.apres = e.mode === "expedition" ? "porte" : "fin"), l.push({ k: "gardien", b: b.id });
  attaque(e, [[b.id]], l, true, { k: "combat", l: [[b.id]], butin: false });
}

// --- Fights --------------------------------------------------------------------------------------------------
function dresse(e: Etat, id: string, moins = 0): Adv {
  const b = bete(id), m = MODES_O[e.mode], n = e.gens.length, dur = e.mode === "expedition" ? e.rang : 0, s: Trait[] = [...(b.s as Iterable<Trait>)] as Trait[];
  for (let i = 0; i < Math.max(0, Math.round(n * b.par * (n > 2 ? 0.88 : 1)) + (b.boss || b.par ? m.des + dur : 0) - moins); i++) s.push(deCh(e));
  return { b: id, s: ordre(s), max: s.length, deg: b.deg + (b.boss && dur > 1 ? 1 : 0), dons: [...(b.dons ?? [])], m: 0 };
}
const ordre = (s: Trait[]) => TRAITS.flatMap((t) => s.filter((x) => x === t));
function attaque(e: Etat, qui: readonly (readonly [string, number?])[], l: Evt[], boss: boolean, x: Extract<Noeud, { k: "combat" }>) {
  const n = e.gens.length, adv = qui.flatMap(([id, k]) => Array.from({ length: k === undefined ? 1 : k < 0 ? n * -k : k }, () => dresse(e, id)));
  e.combat = { l: adv, tour: 0, boss, phase: 1, repos: -1, avant: -1, des: e.gens.map(() => null), pret: e.gens.map(() => false), fini: e.gens.map(() => false), pare: e.gens.map(() => false), fige: false, vise: -1, nul: null, butin: x.butin !== false, gagne: x.gagne, fuite: x.fuite };
  e.gens.forEach((p) => p.sac.forEach((o) => delete o.c)), (e.noeud = x), l.push({ k: "combat", l: JSON.parse(JSON.stringify(adv)) as Adv[], boss });
  // Some weapons speak before anybody else does.
  e.gens.forEach((p, q) => p.sac.forEach((o) => { const c = objet(o.o).passif?.ouvre; if (c && touche(e, c === "*" ? null : c, l, q, o.o)) o.c = true; }));
  if (vaincu(e, l)) return;
  tour(e, l);
  // And some of them do not wait.
  e.combat && e.combat.l.forEach((b, i) => { if (!b.mort && b.dons.includes("hate") && !e.issue) l.push({ k: "don", b: i, d: "hate" }), perdPv(e, e.ouvre, b.deg, l); });
}
function touche(e: Etat, t: Trait | null, l: Evt[], q: number, o?: string, ou = -1): boolean {
  const c = e.combat!, i = ou >= 0 ? ou : c.l.findIndex((b) => !b.mort && exposes(b).some((x) => t === null || x === t)); if (i < 0) return false; const b = c.l[i], k = exposes(b).findIndex((x) => t === null || x === t); if (b.mort || k < 0) return false;
  const v = exposes(b)[k]; b.s.splice(b.s.indexOf(v), 1), e.gens[q].coups++, l.push({ k: "frappe", q, b: i, t: v, ...(o ? { o } : {}) });
  if (!b.s.length) (b.mort = true), e.stats.tues.push(b.b), (e.score += b.max * 2), l.push({ k: "tombe", b: i });
  return true;
}
/** What can be reached now: some hide what is behind. */
export const exposes = (b: Adv): Trait[] => (b.dons.includes("serrures") ? b.s.filter((x) => x === b.s[0]) : b.s);
function tour(e: Etat, l: Evt[]) {
  const c = e.combat!; c.tour++, e.stats.tours++, (c.avant = c.repos), (c.repos = -1), (c.des = e.gens.map(() => null)), (c.pret = e.gens.map(() => false)), (c.fini = e.gens.map(() => false)), (c.pare = e.gens.map(() => false)), (c.fige = false), (c.vise = -1), (c.nul = null), (e.etape = "garde"), l.push({ k: "tour", n: c.tour });
  c.l.forEach((b, i) => {
    if (b.mort) return;
    if (b.dons.includes("hache")) (c.vise = Math.floor(hasard(e) * e.gens.length)), l.push({ k: "don", b: i, d: "hache", q: c.vise });
    if (b.dons.includes("interdit")) (c.nul = deCh(e)), l.push({ k: "don", b: i, d: "interdit", t: c.nul });
    // It wears what you did last time.
    if (b.dons.includes("visages") && b.mot) (c.nul = b.mot), l.push({ k: "don", b: i, d: "visages", t: b.mot });
    if (b.dons.includes("mue") && c.tour > 1) (b.s = ordre(b.s.map(() => deCh(e)))), l.push({ k: "don", b: i, d: "mue", s: [...b.s] });
  });
  e.gens.forEach((p, q) => { if (a(p, "fievre")) p.maux = p.maux.filter((m) => m.k !== "fievre"), l.push({ k: "mal", q, m: "fievre", n: 0 }), perdPv(e, q, 1, l); });
}
export const peutReposer = (e: Etat, q: number) => { const c = e.combat; return !!c && e.etape === "garde" && c.repos < 0 && !c.pret[q] && e.gens.length > 1 && !c.l.some((b) => !b.mort && b.dons.includes("peur")); };
/** All dice are in the air: they come down together. */
function lache(e: Etat, l: Evt[]) {
  const c = e.combat!, r: [number, Face][] = []; if (c.repos >= 0) { const n = 1 + e.gens[c.repos].sac.reduce((s, x) => s + (objet(x.o).passif?.repos ?? 0), 0); l.push({ k: "repos", q: c.repos, n }), soigne(e, c.repos, n, l); }
  e.gens.forEach((p, q) => { if (q === c.repos) return void (c.fini[q] = true); const f = face(e, p.h), m = a(p, "maudit"); r.push([q, f]), (c.des[q] = { f, n: f.d ? 2 : 1 }), f.d && (c.pare[q] = true, p.parades++); if (m && c.tour === 1) (c.des[q]!.n = 0), m.n--; });
  l.push({ k: "des", l: r, pour: "combat" }), (e.etape = "frappe");
  const n = { F: 0, R: 0, S: 0 }; r.forEach(([, f]) => n[f.t]++); c.l.forEach((b) => { if (b.dons.includes("visages")) b.mot = TRAITS.reduce((x, t) => (n[t] > n[x] ? t : x), "F" as Trait); });
  verifie(e, l);
}
export const vaut = (e: Etat, q: number) => { const c = e.combat, d = c?.des[q]; return !!d && d.n > 0 && c!.nul !== d.f.t; };
/** Whom that die may hit. */
export const cibles = (e: Etat, q: number): number[] => { const c = e.combat; if (!c || e.etape !== "frappe" || !vaut(e, q)) return []; const t = c.des[q]!.f.t; return c.l.flatMap((b, i) => (!b.mort && exposes(b).includes(t) ? [i] : [])); };
/** Those with nothing left to do are not waited for. */
function verifie(e: Etat, l: Evt[]) {
  const c = e.combat; if (!c || e.etape !== "frappe" || e.issue) return;
  e.gens.forEach((_, q) => { if (!c.fini[q] && !cibles(e, q).length && !utilisables(e, q).length) c.fini[q] = true; });
  if (c.fini.every((x) => x)) riposte(e, l);
}
function vaincu(e: Etat, l: Evt[]): boolean {
  const c = e.combat!; if (c.l.some((b) => !b.mort)) return false;
  l.push({ k: "victoire" });
  if (c.boss) {
    e.stats.gardiens.push(e.gardien), (e.score += 60);
    if (e.mode === "expedition") { e.rang++, (e.score += 40 * e.rang); const g = GARDIENS.map((b) => b.id).filter((x) => !e.stats.gardiens.includes(x)); e.gardien = tire(e, g.length ? g : GARDIENS.map((b) => b.id)); if (CHAPITRES.length - e.vus.length < 8) e.vus = []; e.pile = pioche(e, 5), (e.total += 5), e.gens.forEach((_, q) => soigne(e, q, 3, l)), e.butin.push(...tireObjets(e, 1)); }
  } else if (c.butin && !(MODES_O[e.mode].rare && hasard(e) < 0.4)) e.butin.push(...tireObjets(e, 1 + (e.gens.some((p) => p.sac.some((x) => objet(x.o).passif?.pie)) && hasard(e) < 0.34 ? 1 : 0)));
  const g = c.gagne; (e.combat = null), g ? entre(e, g, l) : sort(e, l); return true;
}
function riposte(e: Etat, l: Evt[]) {
  const c = e.combat!, blesses = new Set<number>();
  c.l.forEach((b, i) => {
    if (b.mort || e.issue) return; if (c.fige) return void l.push({ k: "riposte", b: i, l: [] });
    let n = b.dons.includes("essaim") ? Math.max(1, Math.ceil(b.s.length / 2)) : b.deg, feu = false;
    // Three breaths in, and it all comes out.
    if (b.dons.includes("souffle")) { b.m++; if (b.m % 3 === 0) (n = b.deg + 3), (feu = true), l.push({ k: "don", b: i, d: "souffle" }); }
    const r: [number, number, boolean][] = [], proie = b.dons.includes("vise") ? e.gens.map((_, q) => q).filter((q) => q !== c.repos).sort((x, y) => e.gens[x].pv - e.gens[y].pv)[0] : -1; e.gens.forEach((_, q) => { if (q === c.repos) return; const p = c.pare[q] && !(b.dons.includes("travers") && !c.des[q]?.f.d), x = n * (c.vise === q && b.dons.includes("hache") ? 2 : 1); if (proie >= 0 && q !== proie) return; r.push([q, p ? 0 : x, p]); });
    void feu, l.push({ k: "riposte", b: i, l: r }); r.forEach(([q, x, p]) => (p ? 0 : (blesses.add(q), perdPv(e, q, x, l))));
    if (e.issue) return; const q0 = [...blesses][0];
    if (b.dons.includes("vole") && q0 !== undefined && e.gens[q0].sac.length) { const [o] = e.gens[q0].sac.splice(Math.floor(hasard(e) * e.gens[q0].sac.length), 1); e.defausse.push(o.o), l.push({ k: "don", b: i, d: "vole", q: q0 }, { k: "perd", q: q0, o: o.o }); }
    if (b.dons.includes("venin")) blesses.forEach((q) => afflige(e, q, "poison", 2, l));
    if (b.dons.includes("peste")) blesses.forEach((q) => afflige(e, q, "fievre", 1, l));
    if (b.dons.includes("vorace") && blesses.size && b.s.length < b.max) { const t = deCh(e); (b.s = ordre([...b.s, t])), l.push({ k: "don", b: i, d: "vorace" }, { k: "pousse", b: i, t }); }
    if (b.dons.includes("repousse") && b.s.length < b.max && c.tour % 3 === 0) { const t = deCh(e); (b.s = ordre([...b.s, t])), l.push({ k: "don", b: i, d: "repousse" }, { k: "pousse", b: i, t }); }
  });
  if (e.issue) return;
  c.l.forEach((b, i) => { if (!b.mort && b.dons.includes("releve") && c.tour % 2 === 0 && c.l.filter((x) => !x.mort).length < 4) { const s = dresse(e, "servant"); c.l.push(s), l.push({ k: "don", b: i, d: "releve" }, { k: "arrive", b: c.l.length - 1, l: { ...s, s: [...s.s] } }); } });
  const g = c.l[0]; if (c.boss && c.phase === 1 && MODES_O[e.mode].des && g.s.length <= g.max / 2 && !g.mort) { c.phase = 2; const plus = Array.from({ length: Math.ceil(e.gens.length / 2) + 1 }, () => deCh(e)); (g.s = ordre([...g.s, ...plus])), (g.max = Math.max(g.max, g.s.length)), l.push({ k: "phase", s: [...g.s] }); }
  tour(e, l);
}

// --- What one carries ----------------------------------------------------------------------------------------
/** Whether that thing can do anything, here and now. */
export function utile(e: Etat, q: number, i: number): boolean {
  const p = e.gens[q], x = p.sac[i], c = e.combat, j = e.jet; if (!x || x.c || !x.u) return false; const o = objet(x.o); if (!o.fait) return false;
  if (o.prix && p.pv <= o.prix) return false;
  const lutte = e.etape === "frappe" && !!c && q !== c.repos && !c.fini[q], jet = e.etape === "jet" && !!j && j.pret.every((y) => y), libre = e.etape === "porte" || e.etape === "butin";
  return o.fait.some((f) => {
    switch (f.k) {
      case "soin": return (libre || lutte || (e.etape === "garde" && !c!.pret[q] && c!.repos !== q)) && (f.sur === "soi" ? p.pv < p.max : e.gens.some((y) => y.pv < y.max));
      case "purge": return libre && e.gens.some((y) => y.maux.some((m) => m.k === "poison" || m.k === "maudit"));
      case "relance": return lutte ? (f.sur === "soi" ? !!c!.des[q] && !c!.pare[q] : c!.des.some((d, k) => d && !c!.pare[k])) : jet && j!.des.some((d, k) => d && !j!.ok[k] && (f.sur !== "soi" || k === q));
      case "tourne": return lutte ? !!c!.des[q] && !cibles(e, q).length : jet && !!j!.des[q] && !j!.ok[q];
      case "double": return lutte && !!c!.des[q] && !c!.des[q]!.f.d && vaut(e, q);
      case "coup": return lutte && c!.l.some((b) => !b.mort && exposes(b).some((t) => !f.t || t === f.t));
      case "pare": return lutte && (f.sur === "soi" ? !c!.pare[q] : c!.pare.some((y, k) => !y && k !== c!.repos));
      case "fige": return lutte && !c!.fige;
      case "rebat": return lutte && c!.l.some((b) => !b.mort);
      case "fuite": return (lutte || e.etape === "garde") && !!c && !c.boss;
      case "regarde": return e.etape === "porte" && !e.su;
    }
    return false;
  });
}
export const utilisables = (e: Etat, q: number) => e.gens[q].sac.map((_, i) => i).filter((i) => utile(e, q, i));
function emploie(e: Etat, q: number, i: number, x: Extract<Action, { a: "objet" }>, l: Evt[]) {
  const p = e.gens[q], t = p.sac[i], o = objet(t.o), c = e.combat, j = e.jet; l.push({ k: "objet", q, o: o.id, ...(x.sur !== undefined ? { sur: x.sur } : {}) });
  if (o.prix) perdPv(e, q, o.prix, l, false); if (e.issue) return;
  const redonne = (k: number, f: Face) => { if (c && e.etape === "frappe") (c.des[k] = { f, n: f.d ? 2 : 1, r: true }), f.d && !c.pare[k] && ((c.pare[k] = true), e.gens[k].parades++), (c.fini[k] = false); else if (j) (j.des[k] = { f, n: f.d ? 2 : 1, r: true }), juge(e, k); };
  for (const f of o.fait as Effet[]) {
    if (e.issue) break;
    switch (f.k) {
      case "soin": (f.sur === "tous" ? e.gens.map((_, k) => k) : [f.sur === "un" ? x.sur ?? faible(e) : q]).forEach((k) => soigne(e, k, f.n, l)); break;
      case "purge": e.gens.forEach((y) => (y.maux = y.maux.filter((m) => m.k !== "poison" && m.k !== "maudit"))); break;
      case "relance": { const l2 = f.sur === "tous" ? e.gens.map((_, k) => k) : [f.sur === "un" ? x.sur ?? q : q]; for (const k of l2) { const d = c && e.etape === "frappe" ? c.des[k] : j?.des[k]; if (!d || (c ? c.pare[k] : j?.ok[k])) continue; const n = face(e, e.gens[k].h); l.push({ k: "relance", q: k, f: n }), redonne(k, n); } break; }
      case "tourne": { const d = c && e.etape === "frappe" ? c.des[q] : j?.des[q]; if (!d) break; const libre: Trait[] = c ? c.l.flatMap((b) => (b.mort ? [] : exposes(b))).filter((y) => y !== c.nul) : j ? (e.noeud?.k === "jet" ? ([...e.noeud.but] as Trait[]) : []) : [], v = f.t ?? (x.t && libre.includes(x.t) ? x.t : libre[0]) ?? d.f.t, n: Face = { t: v, ...(d.f.d || f.d ? { d: true as const } : {}) }; l.push({ k: "change", q, f: n }), redonne(q, n); break; }
      case "double": { const d = c!.des[q]!, n: Face = { t: d.f.t, d: true }; l.push({ k: "change", q, f: n }), redonne(q, n); break; }
      case "coup": for (let k = 0; k < f.n; k++) if (!touche(e, f.t ?? (x.t && c!.l.some((b) => !b.mort && exposes(b).includes(x.t!)) ? x.t : null), l, q, o.id, x.b !== undefined && !c!.l[x.b]?.mort && c!.l[x.b] && exposes(c!.l[x.b]).some((y) => !f.t || y === f.t) ? x.b : -1)) break; break;
      case "pare": (f.sur === "tous" ? e.gens.map((_, k) => k) : [q]).forEach((k) => { if (k !== c!.repos && !c!.pare[k]) (c!.pare[k] = true), l.push({ k: "pare", q: k }); }); break;
      case "fige": c!.fige = true; break;
      case "rebat": c!.l.forEach((b, k) => { if (!b.mort) (b.s = ordre(b.s.map(() => deCh(e)))), l.push({ k: "don", b: k, d: "mue", s: [...b.s] }); }); break;
      case "fuite": { const g = c!.fuite; l.push({ k: "fuite" }), (e.combat = null), consomme(e, q, t, l), g ? entre(e, g, l) : sort(e, l); return; }
      case "regarde": (e.su = e.pile[0] ? chapitre(e.pile[0]).cat : "gardien"), l.push({ k: "su", s: e.su }); break;
    }
  }
  consomme(e, q, t, l);
  if (c && e.combat && !vaincu(e, l)) verifie(e, l);
  if (j && e.jet) conclut(e, l);
}
function consomme(e: Etat, q: number, t: Tenu, l: Evt[]) {
  const p = e.gens[q], o = objet(t.o); if (o.parCombat) t.c = true; if (t.u > 0) t.u--;
  if (!t.u) (p.sac = p.sac.filter((y) => y !== t)), e.defausse.push(t.o), l.push({ k: "use", q, o: t.o });
}

// --- Trials ---------------------------------------------------------------------------------------------------
const vise = (e: Etat) => (e.noeud?.k === "jet" ? e.noeud : null);
/** Whether that face is what was asked. D: any double will do. */
export const bon = (but: string, f: Face) => (but.includes("D") && !!f.d) || but.includes(f.t);
function juge(e: Etat, q: number) { const x = vise(e), j = e.jet!; if (x && x.qui !== "groupe") j.ok[q] = bon(x.but, j.des[q]!.f); }
/** Everybody has seen the dice, and nobody has anything to add. */
function conclut(e: Etat, l: Evt[]) { const j = e.jet!; if (!j.qui.some((q) => !j.ok[q] && utilisables(e, q).length)) return tranche(e, l); }
function tranche(e: Etat, l: Evt[]) {
  const x = vise(e)!, j = e.jet!; j.essai++;
  if (x.qui === "groupe") {
    for (const q of j.qui) { const d = j.des[q]!; for (let k = 0; k < d.n; k++) { const i = j.reste.indexOf(d.f.t); if (i >= 0) j.reste.splice(i, 1); } }
    const ok = !j.reste.length; l.push({ k: "essai", ok, n: j.essai, l: ok ? j.qui : [] }); if (ok) return entre(e, x.oui, l);
    x.rate && applique(e, x.rate, l, e.ouvre, j.qui); if (e.issue) return; if (j.essai >= x.essais) return entre(e, x.non ?? x.oui, l);
    (j.des = e.gens.map(() => null)), (j.pret = e.gens.map((_, i) => !j.qui.includes(i))); return;
  }
  const rates = j.qui.filter((q) => !j.ok[q]); l.push({ k: "essai", ok: !rates.length, n: j.essai, l: j.qui.filter((q) => j.ok[q]) });
  if (rates.length && x.rate) applique(e, x.rate, l, rates.length === 1 ? rates[0] : e.ouvre, rates); if (e.issue) return;
  if (!rates.length || j.essai >= x.essais) return x.qui === "chacun" ? entre(e, rates.length === j.qui.length || (rates.length && x.tous) ? x.non ?? x.oui : x.oui, l) : entre(e, rates.length ? x.non ?? x.oui : x.oui, l);
  // Those who made it wait on the other side.
  (j.qui = rates), (j.des = e.gens.map(() => null)), (j.pret = e.gens.map((_, i) => !rates.includes(i)));
}

/** What has been given for it: that very thing; or, from whoever carries the most, the last one. */
function paie(e: Etat, t: string, l: Evt[]) {
  const q = t === "*" ? e.gens.reduce((m, p, i) => (p.sac.length > e.gens[m].sac.length ? i : m), 0) : e.gens.findIndex((p) => p.sac.some((x) => objet(x.o).tags?.includes(t as never))), p = e.gens[q], i = !p ? -1 : t === "*" ? p.sac.length - 1 : p.sac.findIndex((x) => objet(x.o).tags?.includes(t as never));
  if (i < 0) return; const x = p.sac[i]; if (t !== "*" && x.u > 1) return void x.u--; p.sac.splice(i, 1), e.defausse.push(x.o), l.push({ k: "perd", q, o: x.o });
}

// --- The only way in -------------------------------------------------------------------------------------------
export const possible = (e: Etat, i: number): boolean => { const x = e.noeud; if (x?.k !== "choix") return false; const o = x.l[i]; return !!o && (!o.si || (o.si.tag ? tag(e, o.si.tag) : false) || (o.si.heros ? metier(e, o.si.heros) : false) || (!!o.si.pv && e.gens.every((p) => p.pv > o.si!.pv!)) || (!!o.si.sac && e.gens.some((p) => p.sac.length > 0))); };
/** What prisoner `q` does. An empty list: it was not allowed, and nothing has moved. */
export function joue(e: Etat, q: number, x: Action): Evt[] {
  const l: Evt[] = [], c = e.combat, j = e.jet, p = e.gens[q]; if (!p || e.issue) return l; const libre = e.etape === "porte" || e.etape === "butin";
  switch (x.a) {
    case "ouvre": if (e.etape === "porte") ouvre(e, q, l); break;
    case "suite": if (e.etape === "recit" && e.noeud?.k === "recit") { const s = e.noeud.suite; l.push({ k: "avance", n: 0 }), entre(e, s, l); } break;
    case "vote": {
      if (e.etape !== "choix" || !possible(e, x.i)) break; (e.votes[q] = x.i), l.push({ k: "va", q });
      if (e.votes.some((v) => v < 0)) break; const n = e.votes.reduce<Record<number, number>>((s, v) => ((s[v] = (s[v] ?? 0) + 1), s), {}), m = Math.max(...Object.values(n)), t = Object.keys(n).map(Number).filter((k) => n[k] === m);
      // No majority: whoever opened the door has the last word.
      const i = t.length === 1 ? t[0] : t.includes(e.votes[e.ouvre]) ? e.votes[e.ouvre] : t[0], o = (e.noeud as Extract<Noeud, { k: "choix" }>).l[i]; l.push({ k: "choisi", i, dit: o.dit }); if (o.prend) paie(e, o.prend, l); if (!e.issue) entre(e, o.fait, l); break;
    }
    case "va": if (e.etape === "volontaire" && e.noeud?.k === "jet") (e.ouvre = q), l.push({ k: "va", q }), jette(e, e.noeud, [q]); break;
    case "lance":
      if (e.etape === "garde" && c && !c.pret[q] && c.repos !== q) { (c.pret[q] = true), l.push({ k: "va", q }); if (c.pret.every((y, k) => y || k === c.repos)) lache(e, l); }
      else if (e.etape === "jet" && j && !j.pret[q]) { (j.pret[q] = true), l.push({ k: "va", q }); if (j.pret.every((y) => y)) { const r = j.qui.map((k): [number, Face] => [k, face(e, e.gens[k].h)]); r.forEach(([k, f]) => ((j.des[k] = { f, n: f.d ? 2 : 1 }), juge(e, k))), l.push({ k: "des", l: r, pour: "jet" }), conclut(e, l); } }
      break;
    case "garde": if (e.etape === "jet" && j && j.pret.every((y) => y)) tranche(e, l); break;
    case "repos": if (peutReposer(e, q)) { (c!.repos = q), l.push({ k: "va", q }); if (c!.pret.every((y, k) => y || k === q)) lache(e, l); } break;
    case "debout": if (e.etape === "garde" && c?.repos === q) (c.repos = -1), l.push({ k: "va", q }); break;
    case "frappe": {
      if (!cibles(e, q).includes(x.b)) break; const d = c!.des[q]!; d.n--;
      // Quick ones slip away from a single blow, once a round.
      const b = c!.l[x.b]; if (b.dons.includes("esquive") && !d.f.d && c!.tour % 2 === 1 && b.m !== c!.tour) { (b.m = c!.tour), l.push({ k: "esquive", b: x.b, q }); }
      else touche(e, d.f.t, l, q, undefined, x.b);
      if (!vaincu(e, l)) verifie(e, l); break;
    }
    case "fini": if (e.etape === "frappe" && c && !c.fini[q]) (c.fini[q] = true), l.push({ k: "va", q }), verifie(e, l); break;
    case "objet": if (utile(e, q, x.i)) emploie(e, q, x.i, x, l); break;
    case "prend": {
      const o = e.butin[x.o]; if (e.etape !== "butin" || !o) break; if (p.sac.length >= MAINS) { if (x.i === undefined || !p.sac[x.i]) break; const [v] = p.sac.splice(x.i, 1); e.defausse.push(v.o), l.push({ k: "perd", q, o: v.o }); }
      e.butin.splice(x.o, 1), p.sac.push(neuf(o)), e.stats.objets.push(o), l.push({ k: "prend", q, o }); if (!e.butin.length) suivante(e, l); break;
    }
    case "laisse": { const o = e.butin[x.o]; if (e.etape !== "butin" || !o) break; e.butin.splice(x.o, 1), e.defausse.push(o), l.push({ k: "perd", q, o }); if (!e.butin.length) suivante(e, l); break; }
    case "donne": { const o = p.sac[x.i], s = e.gens[x.sur]; if (!libre || !o || !s || x.sur === q) break; if (s.sac.length >= MAINS) { const r = x.j === undefined ? undefined : s.sac[x.j]; if (!r) break; (s.sac[x.j!] = o), (p.sac[x.i] = r), l.push({ k: "donne", q, sur: x.sur, o: o.o }, { k: "donne", q: x.sur, sur: q, o: r.o }); } else p.sac.splice(x.i, 1), s.sac.push(o), l.push({ k: "donne", q, sur: x.sur, o: o.o }); break; }
    case "jette": if (libre && p.sac[x.i]) { const [o] = p.sac.splice(x.i, 1); e.defausse.push(o.o), l.push({ k: "perd", q, o: o.o }); } break;
    case "jeu": if (e.etape === "jeu" && e.noeud?.k === "jeu") { const n = e.noeud; l.push({ k: "essai", ok: x.ok, n: 1, l: [] }), entre(e, x.ok ? n.oui : n.non, l); } break;
  }
  return l;
}
/** Whom one is waiting for: nobody else has to touch their telephone. */
export function attendus(e: Etat): number[] {
  const t = e.gens.map((_, i) => i), c = e.combat, j = e.jet;
  switch (e.etape) {
    case "choix": return t.filter((q) => e.votes[q] < 0);
    case "garde": return t.filter((q) => !c!.pret[q] && c!.repos !== q);
    case "frappe": return t.filter((q) => !c!.fini[q]);
    case "jet": return j!.pret.every((x) => x) ? j!.qui.filter((q) => !j!.ok[q] && utilisables(e, q).length) : t.filter((q) => !j!.pret[q]);
    case "fin": return [];
    default: return t;
  }
}
