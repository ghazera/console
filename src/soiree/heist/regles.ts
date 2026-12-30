// The heist, by the book: every card, every place, every bullet. It knows neither the screen nor the phones. One state, plain data; one door in, `joue`; and what happened, in order, comes out.
import { A_PART, AVEC, BANDITS, type BanditId } from "./bandits.ts";
import { BIJOU, BOURSES, laManche, MALLETTE, MANCHES, PRIME, WAGONS, type EvenementId, type Tour } from "./manches.ts";

export type Acte = "va" | "etage" | "tir" | "poing" | "vole" | "marshal";
/** A card: something bandit `b` may do; or a bullet that somebody put there (-1: the marshal). */
export type Carte = { a: Acte; b: number } | { a: "balle"; de: number };
export interface Butin { id: number; k: "bourse" | "bijou" | "mallette"; v: number }
export interface Gars { h: BanditId; /** Whose. */ j: number; w: number; toit: boolean; sac: Butin[]; /** Bullets that have hit somebody. */ tirs: number; recu: number; plus: number; stats: { rate: number; poings: number; vols: number; marshal: number; pas: number } }
export interface Joueur { gars: number[]; pioche: Carte[]; main: Carte[]; /** The card kept aside before the shuffle (two bandits each). */ tient?: Carte | null; /** The first turn is still to come: the ghost may hide. */ neuf: boolean; /** Which purses they have looked into. */ sait: number[] }
export interface Wagon { /** -1: the engine. */ id: number; sol: [Butin[], Butin[]] }
export interface Pose { b: number; a: Acte; cache: boolean }
export type ModeH = "classique" | "express" | "duel";
/** What each way of playing changes: the same engine for all. */
export interface Reglage { nom: string; dit: string; manches: number; /** Cars, when it is not one per player. */ wagons?: number; /** Two people, two bandits each. */ paires: boolean; officiel: boolean }
export const MODES_H: Record<ModeH, Reglage> = {
  classique: { nom: "Classique", dit: "Cinq manches, les règles d’origine.", manches: 5, paires: true, officiel: true },
  express: { nom: "Express", dit: "Trois manches, un train plus court.", manches: 3, paires: true, officiel: false },
  duel: { nom: "Duel", dit: "À deux, un seul bandit chacun. Variante maison.", manches: 5, wagons: 3, paires: false, officiel: false },
};
/** place: who starts at the very end. garde: the card one keeps. manche: the round is shown. plan: cards go down. action: they are turned over. cible: somebody must choose. */
export type Etape = "place" | "garde" | "manche" | "plan" | "action" | "cible" | "evenement" | "bilan" | "fin";
export interface Etat {
  v: 1; mode: ModeH; graine: number; etape: Etape; n: number; manches: string[]; tour: number; /** Whose turn within the turn, and how many cards they still have to play. */ rang: number; reste: number; premier: number;
  gars: Gars[]; joueurs: Joueur[]; train: Wagon[]; marshal: number; neutres: number; mallettes: number; pile: Pose[]; i: number;
  /** The shot has been played: another bandit may follow at once. */ couvre: number; attend: number[]; choix: Option[]; poing: { c: number; butin?: number; garde?: boolean } | null; ids: number; scores: Score[] | null;
}
/** What may be chosen while a card is being carried out. */
export type Option = { k: "wagon"; w: number; toit: boolean } | { k: "cible"; b: number } | { k: "butin"; id: number; t: Butin["k"]; v?: number; n: number } | { k: "garde"; oui: boolean };
export type Action = { a: "place"; i: number } | { a: "garde"; i: number } | { a: "carte"; i: number; cache?: boolean } | { a: "pioche" } | { a: "passe" } | { a: "choix"; i: number } | { a: "suite" };
export type Rate = "personne" | "rien" | "vide";
export interface Score { j: number; sacs: number; bijoux: number; mallettes: number; plus: number; prime: number; total: number; tirs: number; recu: number; gagne: boolean }
export type Evt =
  | { k: "place"; b: number; w: number } | { k: "manche"; n: number; id: string } | { k: "main"; j: number; n: number } | { k: "tour"; i: number; t: Tour } | { k: "pose"; j: number; b: number; a: Acte; cache: boolean; couvre?: true } | { k: "pioche"; j: number; n: number } | { k: "passe"; j: number }
  | { k: "action" } | { k: "revele"; i: number; b: number; a: Acte; cache: boolean } | { k: "rate"; b: number; a: Acte; r: Rate } | { k: "va"; b: number; de: number; w: number; toit: boolean } | { k: "etage"; b: number; de: number; w: number; toit: boolean }
  | { k: "tir"; b: number; c: number; de: number; w: number; toit: boolean; toitC: boolean; reste: number; recul: number | null } | { k: "poing"; b: number; c: number; butin: Butin | null; garde: boolean; de: number; w: number; toit: boolean } | { k: "vole"; b: number; butin: Butin; w: number; toit: boolean }
  | { k: "marshal"; de: number; w: number } | { k: "balle"; c: number; w: number; vide: boolean; d: "rencontre" | "toit" | "revolte" } | { k: "fuite"; c: number; w: number } | { k: "evenement"; id: EvenementId } | { k: "pousse"; c: number; de: number; w: number } | { k: "malle"; butin: Butin; w: number } | { k: "perd"; c: number; butin: Butin; w: number } | { k: "gagne"; c: number; v: number } | { k: "bilan"; n: number } | { k: "fin" };

/** The next number: the state carries its own chance along, so that a reloaded page goes on with the same train. */
const hasard = (e: Etat) => { let t = (e.graine = (e.graine + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mele = <T,>(e: Etat, l: T[]): T[] => { for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(hasard(e) * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
export const BALLES = 6, NEUTRES = 13;
export const queue = (e: Etat) => e.train.length - 1;
export const paire = (e: Etat) => e.joueurs[0].gars.length > 1;
const jeu = (b: number): Carte[] => (["va", "va", "etage", "etage", "tir", "tir", "vole", "vole", "poing", "marshal"] as Acte[]).map((a) => ({ a, b }));

export interface Depart { mode: ModeH; /** One line per player: their bandit, or their two. */ joueurs: BanditId[][]; graine: number }
/** Two teams, as the rules draw them. */
export const equipes = (h: () => number): BanditId[][] => { const m = <T,>(l: readonly T[]) => l.map((x) => [h(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]), a = m(A_PART), b = m(AVEC); return a.map((x, i) => [x, b[i]]); };
export function nouvelle({ mode, joueurs, graine }: Depart): Etat {
  const e: Etat = { v: 1, mode, graine: graine | 0, etape: "manche", n: 0, manches: [], tour: 0, rang: 0, reste: 1, premier: 0, gars: [], joueurs: [], train: [], marshal: 0, neutres: NEUTRES, mallettes: 1, pile: [], i: 0, couvre: -1, attend: [], choix: [], poing: null, ids: 0, scores: null }, R = MODES_H[mode], duo = joueurs[0].length > 1;
  const neuf = (k: Butin["k"], v: number): Butin => ({ id: e.ids++, k, v });
  for (const [j, l] of joueurs.entries()) { const gars: number[] = []; for (const h of l) gars.push(e.gars.push({ h, j, w: 0, toit: false, sac: [neuf("bourse", 250)], tirs: 0, recu: 0, plus: 0, stats: { rate: 0, poings: 0, vols: 0, marshal: 0, pas: 0 } }) - 1); e.joueurs.push({ gars, pioche: [], main: [], neuf: true, sait: [] }); }
  // Eleven cards for a pair: one of each for both, and a single marshal.
  for (const p of e.joueurs) p.pioche = duo ? [...p.gars.flatMap((b) => (["va", "etage", "tir", "poing", "vole"] as Acte[]).map((a): Carte => ({ a, b }))), { a: "marshal", b: p.gars[0] }] : jeu(p.gars[0]);
  // As many cars as players; three for two pairs, four for three.
  const n = Math.max(2, (R.wagons ?? (duo ? joueurs.length + 1 : joueurs.length)) - (mode === "express" && joueurs.length > 2 ? 1 : 0)), bourses = mele(e, BOURSES.slice(Math.min(8, e.gars.length)));
  // Everybody knows what is in a starting purse.
  for (const p of e.joueurs) p.sait = e.gars.map((g) => g.sac[0].id);
  e.train = [{ id: -1, sol: [[neuf("mallette", MALLETTE)], []] }, ...mele(e, WAGONS.map((_, i) => i)).slice(0, n).map((id): Wagon => ({ id, sol: [[...Array.from({ length: WAGONS[id].bourses }, () => neuf("bourse", bourses.pop()!)), ...Array.from({ length: WAGONS[id].bijoux }, () => neuf("bijou", BIJOU))], []] }))];
  // Four rounds and a station; the small cards up to four people. An express keeps the station.
  e.manches = [...mele(e, [...MANCHES[joueurs.length > 4 ? "grandes" : "petites"]]).slice(0, R.manches - 1), mele(e, [...MANCHES.gares])[0]].map((m) => m.id);
  e.premier = Math.floor(hasard(e) * joueurs.length);
  if (duo) (e.etape = "place"), (e.attend = joueurs.map((_, j) => j)); else { for (let k = 0; k < joueurs.length; k++) e.gars[e.joueurs[(e.premier + k) % joueurs.length].gars[0]].w = queue(e) - (k % 2); }
  return e;
}

// --- Where things are -------------------------------------------------------------------------------------------------------------
const ici = (e: Etat, w: number, toit: boolean) => e.gars.flatMap((g, b) => (g.w === w && g.toit === toit ? [b] : []));
/** The lady steps behind the others. */
const galant = (e: Etat, l: number[]) => (l.length > 1 ? l.filter((b) => e.gars[b].h !== "dame") : l);
/** Whom that bandit could shoot, from where they stand. */
export function viseurs(e: Etat, b: number): number[] {
  const g = e.gars[b], l: number[] = [];
  if (!g.toit) l.push(...ici(e, g.w - 1, false), ...ici(e, g.w + 1, false));
  else for (const d of [-1, 1]) for (let w = g.w + d; w >= 0 && w <= queue(e); w += d) { const q = ici(e, w, true); if (q.length) { l.push(...q); break; } }
  if (g.h === "corbeau") l.push(...ici(e, g.w, !g.toit));
  return galant(e, l);
}
export const frappes = (e: Etat, b: number) => galant(e, ici(e, e.gars[b].w, e.gars[b].toit).filter((x) => x !== b));
/** Objects, as somebody who must choose sees them: purses all look alike, unless they have held them. */
const tas = (l: readonly Butin[], sait: readonly number[]): Option[] => { const r: Option[] = []; for (const x of l) { const v = x.k !== "bourse" || sait.includes(x.id) ? x.v : undefined, m = r.find((o) => o.k === "butin" && o.t === x.k && o.v === v); if (m && m.k === "butin") m.n++; else r.push({ k: "butin", id: x.id, t: x.k, v, n: 1 }); } return r; };
/** What may be done with that card, now. Nothing: it is lost. */
export function options(e: Etat, b: number, a: Acte): Option[] {
  const g = e.gars[b], la = (w: number, toit: boolean): Option[] => (w >= 0 && w <= queue(e) ? [{ k: "wagon", w, toit }] : []);
  switch (a) {
    case "va": return (g.toit ? [-3, -2, -1, 1, 2, 3] : [-1, 1]).flatMap((d) => la(g.w + d, g.toit));
    case "etage": return g.h === "voltige" ? [0, -1, 1].flatMap((d) => la(g.w + d, !g.toit)) : la(g.w, !g.toit);
    case "tir": return g.tirs >= BALLES ? [] : viseurs(e, b).map((c) => ({ k: "cible", b: c }));
    case "poing": return frappes(e, b).map((c) => ({ k: "cible", b: c }));
    case "vole": return tas(e.train[g.w].sol[+g.toit], e.joueurs[g.j].sait);
    case "marshal": return [...la(e.marshal - 1, false), ...la(e.marshal + 1, false)];
  }
}

// --- What it does -----------------------------------------------------------------------------------------------------------------
/** A bullet each from the marshal; if there are not enough for everybody, nobody gets one. */
const neutre = (e: Etat, l: number[], d: "rencontre" | "toit" | "revolte", f: Evt[]) => { const assez = e.neutres >= l.length; for (const c of l) { const g = e.gars[c]; if (assez) e.neutres--, g.recu++, e.joueurs[g.j].pioche.unshift({ a: "balle", de: -1 }); if (d === "rencontre") g.stats.marshal++; f.push({ k: "balle", c, w: g.w, vide: !assez, d }); } };
/** Nobody stays with the marshal. */
const rencontre = (e: Etat, f: Evt[]) => { const l = ici(e, e.marshal, false); if (!l.length) return; neutre(e, l, "rencontre", f); for (const c of l) (e.gars[c].toit = true), f.push({ k: "fuite", c, w: e.marshal }); };
const prend = (e: Etat, b: number, id: number): Butin => { const g = e.gars[b], l = e.train[g.w].sol[+g.toit], x = l.splice(l.findIndex((y) => y.id === id), 1)[0]; g.sac.push(x), voit(e, b, x); return x; };
const voit = (e: Etat, b: number, x: Butin) => { const s = e.joueurs[e.gars[b].j].sait; if (!s.includes(x.id)) s.push(x.id); };
/** The choice has been made (or there was only one). */
function fait(e: Etat, b: number, a: Acte, o: Option, f: Evt[]) {
  const g = e.gars[b], de = g.w;
  if (a === "va" && o.k === "wagon") (g.stats.pas += Math.abs(o.w - de)), (g.w = o.w), f.push({ k: "va", b, de, w: o.w, toit: g.toit }), rencontre(e, f);
  else if (a === "etage" && o.k === "wagon") (g.stats.pas += 1 + Math.abs(o.w - de)), (g.w = o.w), (g.toit = o.toit), f.push({ k: "etage", b, de, w: o.w, toit: o.toit }), rencontre(e, f);
  else if (a === "vole" && o.k === "butin") g.stats.vols++, f.push({ k: "vole", b, butin: prend(e, b, o.id), w: g.w, toit: g.toit });
  else if (a === "marshal" && o.k === "wagon") { const m = e.marshal; (e.marshal = o.w), f.push({ k: "marshal", de: m, w: o.w }), rencontre(e, f); }
  else if (a === "tir" && o.k === "cible") { const c = e.gars[o.b], sens = Math.sign(c.w - g.w), w = c.w, r = c.w + sens; g.tirs++, c.recu++, e.joueurs[c.j].pioche.unshift({ a: "balle", de: b }); const recul = g.h === "tireur" && sens && r >= 0 && r <= queue(e) ? r : null; f.push({ k: "tir", b, c: o.b, de, w, toit: g.toit, toitC: c.toit, reste: BALLES - g.tirs, recul }); if (recul !== null) (c.w = recul), rencontre(e, f); }
}
/** A fist, one question after another: whom, what falls, where they land, and for the bruiser: pick it up? */
function poing(e: Etat, b: number, f: Evt[]) {
  const g = e.gars[b], p = e.poing!, c = e.gars[p.c]; let l: Option[];
  if (p.butin === undefined) { l = tas(c.sac, e.joueurs[g.j].sait); if (!l.length) p.butin = -1; else if (l.length > 1) return void demande(e, g.j, l); else p.butin = (l[0] as { id: number }).id; }
  const x = c.sac.find((y) => y.id === p.butin) ?? null;
  if (p.garde === undefined) { if (g.h === "cogneur" && x?.k === "bourse") return void demande(e, g.j, [{ k: "garde", oui: true }, { k: "garde", oui: false }]); p.garde = false; }
  l = [c.w - 1, c.w + 1].flatMap((w): Option[] => (w >= 0 && w <= queue(e) ? [{ k: "wagon", w, toit: c.toit }] : [])); if (l.length > 1) return void demande(e, g.j, l);
  ejecte(e, b, (l[0] as { w: number }).w, f);
}
function ejecte(e: Etat, b: number, w: number, f: Evt[]) {
  const g = e.gars[b], p = e.poing!, c = e.gars[p.c], de = c.w, i = c.sac.findIndex((y) => y.id === p.butin), x = i < 0 ? null : c.sac.splice(i, 1)[0]; if (x) { if (p.garde) g.sac.push(x), voit(e, b, x); else e.train[de].sol[+c.toit].push(x); }
  g.stats.poings++, (c.w = w), f.push({ k: "poing", b, c: p.c, butin: x, garde: !!p.garde, de, w, toit: c.toit }), (e.poing = null), rencontre(e, f), avance(e);
}
const demande = (e: Etat, j: number, l: Option[]) => { (e.etape = "cible"), (e.attend = [j]), (e.choix = l); };
/** On to the next card of the pile. */
const avance = (e: Etat) => { e.i++, (e.etape = "action"), (e.attend = []), (e.choix = []), (e.poing = null); };

// --- Rounds -----------------------------------------------------------------------------------------------------------------------
const pioche = (p: Joueur, n: number) => { const l = p.pioche.splice(0, n); p.main.push(...l); return l.length; };
/** Six cards; seven for the doctor. With two bandits, the one kept aside comes on top. */
function distribue(e: Etat, f: Evt[]) { for (const [j, p] of e.joueurs.entries()) { mele(e, p.pioche), (p.main = p.tient ? [p.tient] : []), (p.tient = null), (p.neuf = true); pioche(p, p.gars.some((b) => e.gars[b].h === "docteur") ? 7 : 6), f.push({ k: "main", j, n: p.main.length }); } }
export const tours = (e: Etat) => laManche(e.manches[e.n]).tours;
/** Who plays in that place. */
export const qui = (e: Etat, rang = e.rang): number => { const n = e.joueurs.length, s = tours(e)[e.tour] === "retour" ? -1 : 1; return (((e.premier + s * rang) % n) + n) % n; };
const debutTour = (e: Etat, f: Evt[]) => { const t = tours(e)[e.tour]; (e.rang = 0), (e.reste = t === "double" ? 2 : 1), (e.couvre = -1), (e.attend = [qui(e)]), f.push({ k: "tour", i: e.tour, t }); };
function suivant(e: Etat, f: Evt[]) {
  (e.couvre = -1), (e.joueurs[qui(e)].neuf = false);
  if (--e.reste > 0) return; if (++e.rang < e.joueurs.length) return void ((e.reste = tours(e)[e.tour] === "double" ? 2 : 1), (e.attend = [qui(e)]));
  if (++e.tour < tours(e).length) return debutTour(e, f);
  // Whatever is left in the hands goes back on top.
  for (const p of e.joueurs) p.pioche.unshift(...p.main), (p.main = []); (e.etape = "action"), (e.i = 0), (e.attend = []), f.push({ k: "action" });
}
/** May that card go down now? A bullet never may. */
export const jouable = (e: Etat, j: number, c: Carte | undefined): boolean => !!c && c.a !== "balle" && e.etape === "plan" && qui(e) === j && (e.couvre < 0 || (c.b !== e.couvre && c.a !== "marshal"));
export const cachable = (e: Etat, j: number) => e.etape === "plan" && tours(e)[e.tour] === "plein" && e.couvre < 0 && e.joueurs[j].neuf && e.joueurs[j].gars.some((b) => e.gars[b].h === "fantome");
export const peutPiocher = (e: Etat, j: number) => e.etape === "plan" && qui(e) === j && e.couvre < 0 && e.joueurs[j].pioche.length > 0;
/** Only when nothing else can be done; or to leave a shot without cover. */
export const peutPasser = (e: Etat, j: number) => e.etape === "plan" && qui(e) === j && (e.couvre >= 0 || (!peutPiocher(e, j) && !e.joueurs[j].main.some((c) => jouable(e, j, c))));

function evenement(e: Etat, id: EvenementId, f: Evt[]) {
  f.push({ k: "evenement", id }); const toit = () => e.gars.flatMap((g, b) => (g.toit ? [b] : []));
  if (id === "marshal") { neutre(e, ici(e, e.marshal, true), "toit", f); if (e.marshal < queue(e)) f.push({ k: "marshal", de: e.marshal, w: ++e.marshal }), rencontre(e, f); }
  else if (id === "potence" || id === "frein") for (const c of toit()) { const g = e.gars[c], de = g.w, w = id === "frein" ? Math.max(0, de - 1) : queue(e); if (w !== de) (g.w = w), f.push({ k: "pousse", c, de, w }); }
  else if (id === "mallette") { const x: Butin = { id: e.ids++, k: "mallette", v: MALLETTE }; e.train[e.marshal].sol[0].push(x), e.mallettes++, f.push({ k: "malle", butin: x, w: e.marshal }); }
  else if (id === "revolte") neutre(e, e.gars.flatMap((g, b) => (g.toit ? [] : [b])), "revolte", f);
  else if (id === "tire") e.gars.forEach((g, b) => { if (ici(e, g.w, g.toit).length > 1) return; const s = e.joueurs[g.j].sait, l = e.train[g.w].sol[+g.toit].filter((x) => x.k === "bourse").sort((x, y) => (s.includes(y.id) ? y.v : 333) - (s.includes(x.id) ? x.v : 333)); if (l[0]) f.push({ k: "vole", b, butin: prend(e, b, l[0].id), w: g.w, toit: g.toit }); });
  else if (id === "vengeance") for (const c of ici(e, e.marshal, true)) { const g = e.gars[c], x = g.sac.filter((y) => y.k === "bourse").sort((a, b) => a.v - b.v)[0]; if (x) g.sac.splice(g.sac.indexOf(x), 1), e.train[g.w].sol[1].push(x), f.push({ k: "perd", c, butin: x, w: g.w }); }
  else if (id === "otage") e.gars.forEach((g, c) => { if (!g.w) (g.plus += 250), f.push({ k: "gagne", c, v: 250 }); });
}
/** A bullet of one's own colour in one's own cards: that bandit shot the other one. */
const bavures = (e: Etat, j: number) => [...e.joueurs[j].pioche, ...e.joueurs[j].main].filter((c) => c.a === "balle" && c.de >= 0 && e.gars[c.de].j === j).length;
export function compte(e: Etat): Score[] {
  const l: Score[] = e.joueurs.map((p, j) => { const g = p.gars.map((b) => e.gars[b]), s = (k: Butin["k"]) => g.reduce((a, x) => a + x.sac.filter((y) => y.k === k).reduce((q, y) => q + y.v, 0), 0); return { j, sacs: s("bourse"), bijoux: s("bijou"), mallettes: s("mallette"), plus: g.reduce((a, x) => a + x.plus, 0), prime: 0, total: 0, tirs: g.reduce((a, x) => a + x.tirs, 0) - bavures(e, j), recu: g.reduce((a, x) => a + x.recu, 0), gagne: false }; });
  // The fastest gun is worth a thousand, to each of them if they are several.
  const m = Math.max(...l.map((s) => s.tirs)); for (const s of l) (s.prime = m > 0 && s.tirs === m ? PRIME : 0), (s.total = s.sacs + s.bijoux + s.mallettes + s.plus + s.prime);
  const t = Math.max(...l.map((s) => s.total)), h = l.filter((s) => s.total === t), r = Math.min(...h.map((s) => s.recu)); for (const s of h) s.gagne = s.recu === r; return l;
}

/** The only door. An empty list: it was not allowed, and nothing has moved. */
export function joue(e: Etat, j: number, a: Action): Evt[] {
  const f: Evt[] = [];
  if (a.a === "suite") return passe(e, f) ? f : [];
  if (!e.attend.includes(j)) return f; const p = e.joueurs[j];
  if (a.a === "place" && e.etape === "place") {
    if (a.i !== 0 && a.i !== 1) return f; const b = p.gars[a.i], c = p.gars[1 - a.i]; (e.gars[b].w = queue(e)), (e.gars[c].w = queue(e) - 1), f.push({ k: "place", b, w: queue(e) }, { k: "place", b: c, w: queue(e) - 1 }), (e.attend = e.attend.filter((x) => x !== j)); if (!e.attend.length) (e.etape = "garde"), (e.attend = e.joueurs.map((_, i) => i)); return f;
  }
  if (a.a === "garde" && e.etape === "garde") {
    const c = p.pioche[a.i]; if (a.i !== -1 && !c) return f; if (c) p.pioche.splice(a.i, 1); (p.tient = c ?? null), (e.attend = e.attend.filter((x) => x !== j)), f.push({ k: "passe", j }); if (!e.attend.length) e.etape = "manche"; return f;
  }
  if (e.etape === "plan") {
    const t = tours(e)[e.tour];
    if (a.a === "carte") {
      const c = p.main[a.i]; if (!jouable(e, j, c) || !c || c.a === "balle") return f; const cache = t === "tunnel" || (!!a.cache && cachable(e, j)); p.main.splice(a.i, 1), e.pile.push({ b: c.b, a: c.a, cache }), f.push({ k: "pose", j, b: c.b, a: c.a, cache, ...(e.couvre >= 0 ? { couvre: true as const } : {}) });
      // Cover: with two bandits, a shot in the open lets the other one move at once.
      if (paire(e) && t === "plein" && c.a === "tir" && !cache && e.couvre < 0 && p.main.some((x) => x.a !== "balle" && x.a !== "marshal" && x.b !== c.b)) return (e.couvre = c.b), (p.neuf = false), f;
      return suivant(e, f), f;
    }
    if (a.a === "pioche" && peutPiocher(e, j)) return f.push({ k: "pioche", j, n: pioche(p, 3) }), suivant(e, f), f;
    if (a.a === "passe" && peutPasser(e, j)) return e.couvre < 0 && f.push({ k: "passe", j }), suivant(e, f), f.length || f.push({ k: "passe", j }), f;
    return f;
  }
  if (e.etape === "cible" && a.a === "choix") {
    const o = e.choix[a.i], c = e.pile[e.i]; if (!o) return f;
    if (c.a !== "poing") return fait(e, c.b, c.a, o, f), avance(e), f;
    if (o.k === "cible") e.poing = { c: o.b }; else if (o.k === "butin") e.poing!.butin = o.id; else if (o.k === "garde") e.poing!.garde = o.oui; else return ejecte(e, c.b, o.w, f), f;
    (e.attend = []), poing(e, c.b, f); if (!f.length) f.push({ k: "passe", j }); return f;
  }
  return f;
}
/** What goes on by itself, once it has been seen. */
function passe(e: Etat, f: Evt[]): boolean {
  if (e.etape === "manche") { distribue(e, f), (e.etape = "plan"), (e.tour = 0), (e.pile = []), debutTour(e, f); return true; }
  if (e.etape === "action") {
    const c = e.pile[e.i]; if (!c) { e.etape = "evenement"; const ev = laManche(e.manches[e.n]).ev; if (ev) evenement(e, ev, f); f.push({ k: "bilan", n: e.n }); return true; }
    f.push({ k: "revele", i: e.i, b: c.b, a: c.a, cache: c.cache }); const l = options(e, c.b, c.a), g = e.gars[c.b];
    if (!l.length) g.stats.rate++, f.push({ k: "rate", b: c.b, a: c.a, r: c.a === "tir" && g.tirs >= BALLES ? "vide" : c.a === "vole" ? "rien" : "personne" }), avance(e);
    else if (l.length > 1) demande(e, g.j, l); else if (c.a === "poing") (e.poing = { c: (l[0] as { b: number }).b }), poing(e, c.b, f); else fait(e, c.b, c.a, l[0], f), avance(e); return true;
  }
  if (e.etape === "evenement") {
    // The cards go back to whom they belong.
    for (const c of e.pile) e.joueurs[e.gars[c.b].j].pioche.push({ a: c.a, b: c.b }); (e.pile = []), (e.i = 0);
    if (e.n + 1 >= e.manches.length) return (e.etape = "fin"), (e.scores = compte(e)), f.push({ k: "fin" }), true;
    e.n++, (e.premier = (e.premier + 1) % e.joueurs.length), (e.etape = paire(e) ? "garde" : "manche"), (e.attend = paire(e) ? e.joueurs.map((_, i) => i) : []), f.push({ k: "manche", n: e.n, id: e.manches[e.n] }); return true;
  }
  return false;
}
export const nomB = (e: Etat, b: number) => BANDITS[e.gars[b].h].nom;
