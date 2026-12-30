// The heist, by the book: every card, every place, every bullet. It knows neither the screen nor the phones. One state, plain data; one door in, `joue`; and what happened, in order, comes out.
import { A_PART, AVEC, BANDITS, type BanditId } from "./bandits.ts";
import { BIJOU, BOURSES, BUTS, laManche, MALLETTE, MANCHES, PRIME, SURPRISES, VAUT_BUT, WAGONS, type ButId, type EvenementId, type Manche, type Tour } from "./manches.ts";

export type Acte = "va" | "etage" | "tir" | "poing" | "vole" | "marshal" | Atout;
/** One of these for each player and each round of the chaos; it does not come back. */
export type Atout = "dynamite" | "lasso" | "poche";
export const ATOUTS: readonly Atout[] = ["dynamite", "lasso", "poche"];
const estAtout = (a: string): a is Atout => (ATOUTS as readonly string[]).includes(a);
/** A card: something bandit `b` may do; or a bullet that somebody put there (-1: the marshal). */
export type Carte = { a: Acte; b: number } | { a: "balle"; de: number };
export interface Butin { id: number; k: "bourse" | "bijou" | "mallette"; v: number }
export interface Gars { h: BanditId; /** Whose. */ j: number; w: number; toit: boolean; sac: Butin[]; /** Bullets that have hit somebody. */ tirs: number; recu: number; plus: number; stats: { rate: number; poings: number; vols: number; marshal: number; pas: number } }
export interface Joueur { gars: number[]; pioche: Carte[]; main: Carte[]; /** The card kept aside before the shuffle (two bandits each). */ tient?: Carte | null; /** The first turn is still to come: the ghost may hide. */ neuf: boolean; /** Which purses they have looked into. */ sait: number[] }
export interface Wagon { /** -1: the engine. */ id: number; sol: [Butin[], Butin[]] }
export interface Pose { b: number; a: Acte; cache: boolean }
/** Somebody paid to stand there. `ko`: for how many more rounds they are out of it. */
export interface Garde3 { w: number; ko: number }
export type ModeH = "classique" | "express" | "duel" | "chaos" | "equipes" | "braquage" | "dernier";
/** What each way of playing changes: the same engine for all. */
export interface Reglage { nom: string; dit: string; manches: number; /** Cars, when it is not one per player. */ wagons?: number; /** Two people, two bandits each. */ paires: boolean; officiel: boolean; /** A surprise somewhere in the pile, or once it is over. */ surprise?: "milieu" | "fin"; atouts?: true; camps?: true; /** All of them against the train. */ coop?: true; /** Rounds per train, when there are several. */ parTrain?: number; /** Cards drawn, and bullets, when they are counted. */ pioche?: number; balles?: number }
export const MODES_H: Record<ModeH, Reglage> = {
  classique: { nom: "Classique", dit: "Cinq manches, les règles d’origine.", manches: 5, paires: true, officiel: true },
  express: { nom: "Express", dit: "Trois manches, un train plus court.", manches: 3, paires: true, officiel: false },
  duel: { nom: "Duel", dit: "À deux, un seul bandit chacun. Variante maison.", manches: 5, wagons: 3, paires: false, officiel: false },
  chaos: { nom: "Chaos", dit: "Un imprévu par manche, et une carte spéciale chacun.", manches: 5, paires: true, officiel: false, surprise: "milieu", atouts: true },
  equipes: { nom: "Équipes", dit: "Deux bandes, un seul magot par bande.", manches: 5, paires: false, officiel: false, camps: true },
  braquage: { nom: "Le Grand Braquage", dit: "Tous ensemble contre le train et ses gardes.", manches: 5, paires: false, officiel: false, surprise: "fin", coop: true },
  dernier: { nom: "Dernier Train", dit: "Trois trains, des balles comptées, un contrat secret chacun.", manches: 6, paires: false, officiel: false, surprise: "fin", parTrain: 2, pioche: 2, balles: 3 },
};
/** place: who starts at the very end. garde: the card one keeps. manche: the round is shown. plan: cards go down. action: they are turned over. cible: somebody must choose. */
export type Etape = "place" | "garde" | "manche" | "plan" | "action" | "cible" | "evenement" | "bilan" | "fin";
export interface Etat {
  v: 1; mode: ModeH; graine: number; etape: Etape; n: number; manches: string[]; tour: number; /** Whose turn within the turn, and how many cards they still have to play. */ rang: number; reste: number; premier: number;
  gars: Gars[]; joueurs: Joueur[]; train: Wagon[]; marshal: number; neutres: number; mallettes: number; pile: Pose[]; i: number;
  /** The shot has been played: another bandit may follow at once. */ couvre: number; attend: number[]; choix: Option[]; poing: { c: number; butin?: number; garde?: boolean } | null; ids: number; scores: Score[] | null;
  /** Only where the rules are ours. */ gardes: Garde3[]; /** The car that burns, and until the end of which round. */ feu: number; feuN: number; /** The round everybody plays in the dark. */ mine: number; surprise: { i: number; id: EvenementId } | null; vues: EvenementId[]; camps: number[] | null; /** What they must bring back together, and how many bullets the guards have for them. */ but: { somme: number; mallettes: number; balles: number } | null; perdu: "" | "balles" | "temps"; voie: number; contrats: ButId[]; depuis: { vols: number; poings: number; tirs: number; recu: number; pas: number }[];
}
/** What may be chosen while a card is being carried out. */
export type Option = { k: "wagon"; w: number; toit: boolean } | { k: "cible"; b: number } | { /** A guard; -1: the marshal. */ k: "vigile"; v: number } | { k: "butin"; id: number; t: Butin["k"]; v?: number; n: number } | { k: "garde"; oui: boolean };
export type Action = { a: "place"; i: number } | { a: "garde"; i: number } | { a: "carte"; i: number; cache?: boolean } | { a: "pioche" } | { a: "passe" } | { a: "choix"; i: number } | { a: "suite" };
export type Rate = "personne" | "rien" | "vide";
export interface Score { j: number; sacs: number; bijoux: number; mallettes: number; plus: number; prime: number; total: number; tirs: number; recu: number; gagne: boolean; camp?: number }
export type Evt =
  | { k: "place"; b: number; w: number } | { k: "manche"; n: number; id: string } | { k: "main"; j: number; n: number } | { k: "tour"; i: number; t: Tour } | { k: "pose"; j: number; b: number; a: Acte; cache: boolean; couvre?: true } | { k: "pioche"; j: number; n: number } | { k: "passe"; j: number }
  | { k: "action" } | { k: "revele"; i: number; b: number; a: Acte; cache: boolean } | { k: "rate"; b: number; a: Acte; r: Rate } | { k: "va"; b: number; de: number; w: number; toit: boolean } | { k: "etage"; b: number; de: number; w: number; toit: boolean }
  | { k: "tir"; b: number; c: number; de: number; w: number; toit: boolean; toitC: boolean; reste: number; recul: number | null } | { k: "poing"; b: number; c: number; butin: Butin | null; garde: boolean; de: number; w: number; toit: boolean } | { k: "vole"; b: number; butin: Butin; w: number; toit: boolean }
  | { k: "marshal"; de: number; w: number } | { k: "balle"; c: number; w: number; vide: boolean; d: Dou; v?: number } | { k: "fuite"; c: number; w: number } | { k: "evenement"; id: EvenementId } | { k: "pousse"; c: number; de: number; w: number } | { k: "malle"; butin: Butin; w: number } | { k: "perd"; c: number; butin: Butin; w: number } | { k: "gagne"; c: number; v: number } | { k: "bilan"; n: number } | { k: "fin" }
  | { k: "boum"; b: number; w: number; toit: boolean; l: { c: number; butin: Butin | null }[] } | { k: "lasso"; b: number; c: number; de: number; w: number; toit: boolean } | { k: "poche"; b: number; c: number; butin: Butin; w: number; toit: boolean } | { k: "vise"; b: number; v: number; de: number; w: number; reste: number; recul: number | null } | { k: "assomme"; c: number; v: number }
  | { k: "garde"; v: number; de: number; w: number } | { k: "reveil"; v: number } | { k: "coule"; c: number; butin: Butin; w: number } | { k: "tombe"; c: number; w: number } | { k: "cavale"; c: number; de: number; w: number } | { k: "razzia"; w: number; ids: number[] } | { k: "feu"; w: number } | { k: "eteint"; w: number } | { k: "depose"; butin: Butin; w: number } | { k: "detache"; w: number; id: number; ids: number[] } | { k: "glisse"; id: number; w: number } | { k: "contrat"; j: number; id: ButId; ok: boolean } | { k: "train"; n: number };
/** Where a bullet of nobody's comes from. */
export type Dou = "rencontre" | "toit" | "revolte" | "garde" | "gang" | "foudre" | "embuscade";

/** The next number: the state carries its own chance along, so that a reloaded page goes on with the same train. */
const hasard = (e: Etat) => { let t = (e.graine = (e.graine + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mele = <T,>(e: Etat, l: T[]): T[] => { for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(hasard(e) * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
export const BALLES = 6, NEUTRES = 13;
export const queue = (e: Etat) => e.train.length - 1;
export const paire = (e: Etat) => e.joueurs[0].gars.length > 1;
const jeu = (b: number): Carte[] => (["va", "va", "etage", "etage", "tir", "tir", "vole", "vole", "poing", "marshal"] as Acte[]).map((a) => ({ a, b }) as Carte);

export interface Depart { mode: ModeH; /** Which side each player is on. */ camps?: number[]; /** One line per player: their bandit, or their two. */ joueurs: BanditId[][]; graine: number }
/** Two teams, as the rules draw them. */
export const equipes = (h: () => number): BanditId[][] => { const m = <T,>(l: readonly T[]) => l.map((x) => [h(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]), a = m(A_PART), b = m(AVEC); return a.map((x, i) => [x, b[i]]); };
const VIDE = { gardes: [], feu: -1, feuN: -1, mine: -1, surprise: null, vues: [], camps: null, but: null, perdu: "", voie: 0, contrats: [], depuis: [] } as const;
/** A game that was put away before those ways of playing existed. */
export const complete = (e: Etat): Etat => ({ ...(JSON.parse(JSON.stringify(VIDE)) as typeof VIDE), ...e }) as Etat;
const neufB = (e: Etat, k: Butin["k"], v: number): Butin => ({ id: e.ids++, k, v });
/** A train is put together: the engine, `n` cars, what lies in them. */
function attelle(e: Etat, n: number, bourses: number[]) {
  const b = (): Butin => neufB(e, "bourse", bourses.length ? bourses.pop()! : BOURSES[Math.floor(hasard(e) * BOURSES.length)]);
  e.train = [{ id: -1, sol: [[neufB(e, "mallette", MALLETTE)], []] }, ...mele(e, WAGONS.map((_, i) => i)).slice(0, n).map((id): Wagon => ({ id, sol: [[...Array.from({ length: WAGONS[id].bourses }, b), ...Array.from({ length: WAGONS[id].bijoux }, () => neufB(e, "bijou", BIJOU))], []] }))];
}
const enQueue = (e: Etat) => { for (let k = 0; k < e.joueurs.length; k++) { const g = e.gars[e.joueurs[(e.premier + k) % e.joueurs.length].gars[0]]; (g.w = queue(e) - (k % 2)), (g.toit = false); } };
/** One secret each: never the same for two people, never twice for one. */
function signe(e: Etat, avant: readonly ButId[]) { const l = mele(e, Object.keys(BUTS) as ButId[]); (e.contrats = e.joueurs.map((_, j) => l.splice(Math.max(0, l.findIndex((x) => x !== avant[j])), 1)[0])), (e.depuis = e.gars.map((g) => ({ vols: g.stats.vols, poings: g.stats.poings, tirs: g.tirs, recu: g.recu, pas: g.stats.pas }))); }
export function nouvelle({ mode, joueurs, graine, camps }: Depart): Etat {
  const e: Etat = complete({ v: 1, mode, graine: graine | 0, etape: "manche", n: 0, manches: [], tour: 0, rang: 0, reste: 1, premier: 0, gars: [], joueurs: [], train: [], marshal: 0, neutres: NEUTRES, mallettes: 1, pile: [], i: 0, couvre: -1, attend: [], choix: [], poing: null, ids: 0, scores: null } as unknown as Etat), R = MODES_H[mode], duo = joueurs[0].length > 1, np = joueurs.length;
  for (const [j, l] of joueurs.entries()) { const gars: number[] = []; for (const h of l) gars.push(e.gars.push({ h, j, w: 0, toit: false, sac: [neufB(e, "bourse", 250)], tirs: 0, recu: 0, plus: 0, stats: { rate: 0, poings: 0, vols: 0, marshal: 0, pas: 0 } }) - 1); e.joueurs.push({ gars, pioche: [], main: [], neuf: true, sait: [] }); }
  // Eleven cards for a pair: one of each for both, and a single marshal.
  for (const p of e.joueurs) p.pioche = duo ? [...p.gars.flatMap((b) => (["va", "etage", "tir", "poing", "vole"] as Acte[]).map((a): Carte => ({ a, b }) as Carte)), { a: "marshal", b: p.gars[0] }] : jeu(p.gars[0]);
  // As many cars as players; three for two pairs, four for three.
  const n = R.coop ? Math.min(6, Math.max(4, np + 1)) : R.parTrain ? Math.max(3, np) : Math.max(2, (R.wagons ?? (duo ? np + 1 : np)) - (mode === "express" && np > 2 ? 1 : 0)), bourses = mele(e, BOURSES.slice(Math.min(8, e.gars.length)));
  // Everybody knows what is in a starting purse.
  for (const p of e.joueurs) p.sait = e.gars.map((g) => g.sac[0].id);
  attelle(e, n, bourses);
  // Four rounds and a station; the small cards up to four people. An express keeps the station.
  e.manches = [...mele(e, [...MANCHES[np > 4 ? "grandes" : "petites"]]).slice(0, R.manches - 1), mele(e, [...MANCHES.gares])[0]].map((m) => m.id);
  e.premier = Math.floor(hasard(e) * np); if (R.camps) e.camps = camps ?? joueurs.map((_, j) => j % 2);
  if (R.coop) {
    // Three suitcases, a guard in front of two of them, and one more guard for a big gang.
    const l = mele(e, Array.from({ length: n - 1 }, (_, i) => i + 1)); for (const w of l.slice(0, 2)) e.train[w].sol[0].push(neufB(e, "mallette", MALLETTE)), e.mallettes++; e.gardes = l.slice(0, np > 3 ? 3 : 2).map((w) => ({ w, ko: 0 })); const B = BUTIN_COOP[Math.min(6, Math.max(2, np)) - 2]; (e.but = { mallettes: 3, somme: B[0], balles: B[1] }), (e.neutres = B[1]);
  }
  if (R.parTrain) (e.neutres = 18), signe(e, []);
  if (duo) (e.etape = "place"), (e.attend = joueurs.map((_, j) => j)); else enQueue(e);
  return e;
}
/** For two to six of them: how much, and how many bullets before it is over. */
export const BUTIN_COOP: readonly (readonly [number, number])[] = [[4500, 11], [6000, 13], [7000, 16], [8000, 19], [8700, 22]];
export const coop = (e: Etat) => !!e.but;
/** On the same side; the two bandits of one person in the classic game are not: they may shoot each other. */
export const amis = (e: Etat, a: number, b: number) => a !== b && (coop(e) || (!!e.camps && e.camps[e.gars[a].j] === e.camps[e.gars[b].j]));
/** How many bullets that one may still fire. */
export const barillet = (e: Etat, b: number) => Math.max(0, (MODES_H[e.mode].balles ? MODES_H[e.mode].balles! + e.voie : BALLES) - e.gars[b].tirs);
/** What the gang has together. */
export const magot = (e: Etat) => e.gars.reduce((a, g) => a + g.plus + g.sac.reduce((q, x) => q + x.v, 0), 0), mallettesA = (e: Etat) => e.gars.reduce((a, g) => a + g.sac.filter((x) => x.k === "mallette").length, 0);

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
  return galant(e, l.filter((c) => !amis(e, b, c)));
}
/** Those one may hit. When everybody is on the same side, one throws a friend into the next car: it helps. */
export const frappes = (e: Etat, b: number) => galant(e, ici(e, e.gars[b].w, e.gars[b].toit).filter((x) => x !== b && (coop(e) || !amis(e, b, x))));
/** Guards one may put to sleep from there; and the marshal, who only steps back. */
export function gardesVus(e: Etat, b: number): number[] { const g = e.gars[b], la = (w: number) => (g.toit ? g.h === "corbeau" && w === g.w : Math.abs(w - g.w) === 1), l = e.gardes.flatMap((x, v) => (!x.ko && la(x.w) ? [v] : [])); if (coop(e) && la(e.marshal)) l.push(-1); return l; }
/** Whom a rope can reach: two cars away inside, three on the roofs. */
const lassos = (e: Etat, b: number) => { const g = e.gars[b]; return e.gars.flatMap((c, i) => (i !== b && c.toit === g.toit && c.w !== g.w && Math.abs(c.w - g.w) <= (g.toit ? 3 : 2) ? [i] : [])); };
/** Objects, as somebody who must choose sees them: purses all look alike, unless they have held them. */
const tas = (l: readonly Butin[], sait: readonly number[]): Option[] => { const r: Option[] = []; for (const x of l) { const v = x.k !== "bourse" || sait.includes(x.id) ? x.v : undefined, m = r.find((o) => o.k === "butin" && o.t === x.k && o.v === v); if (m && m.k === "butin") m.n++; else r.push({ k: "butin", id: x.id, t: x.k, v, n: 1 }); } return r; };
/** What may be done with that card, now. Nothing: it is lost. */
export function options(e: Etat, b: number, a: Acte): Option[] {
  const g = e.gars[b], la = (w: number, toit: boolean): Option[] => (w >= 0 && w <= queue(e) ? [{ k: "wagon", w, toit }] : []);
  switch (a) {
    case "va": return (g.toit ? [-3, -2, -1, 1, 2, 3] : [-1, 1]).flatMap((d) => la(g.w + d, g.toit));
    case "etage": return g.h === "voltige" ? [0, -1, 1].flatMap((d) => la(g.w + d, !g.toit)) : la(g.w, !g.toit);
    case "tir": return barillet(e, b) ? [...viseurs(e, b).map((c): Option => ({ k: "cible", b: c })), ...gardesVus(e, b).map((v): Option => ({ k: "vigile", v }))] : [];
    case "poing": return frappes(e, b).map((c) => ({ k: "cible", b: c }));
    case "vole": return tas(e.train[g.w].sol[+g.toit], e.joueurs[g.j].sait);
    case "dynamite": return [...la(g.w - 1, g.toit), ...la(g.w + 1, g.toit)];
    case "lasso": return lassos(e, b).map((c) => ({ k: "cible", b: c }));
    case "poche": return ici(e, g.w, g.toit).filter((c) => c !== b && !amis(e, b, c) && e.gars[c].sac.length).map((c) => ({ k: "cible", b: c }));
    case "marshal": return [...la(e.marshal - 1, false), ...la(e.marshal + 1, false)];
  }
}

// --- What it does -----------------------------------------------------------------------------------------------------------------
/** A bullet each from the marshal; if there are not enough for everybody, nobody gets one. */
const neutre = (e: Etat, l: number[], d: Dou, f: Evt[], v?: number) => { const tous = e.neutres >= l.length; for (const c of l) { const g = e.gars[c], assez = tous || (coop(e) && e.neutres > 0); if (assez) e.neutres--, g.recu++, e.joueurs[g.j].pioche.unshift({ a: "balle", de: -1 }); if (d === "rencontre") g.stats.marshal++; f.push({ k: "balle", c, w: g.w, vide: !assez, d, ...(v === undefined ? {} : { v }) }); } };
/** Nobody stays with the marshal, nor with a guard, nor in the flames. */
const rencontre = (e: Etat, f: Evt[]) => {
  const monte = (l: number[], w: number) => { for (const c of l) (e.gars[c].toit = true), f.push({ k: "fuite", c, w }); }, l = ici(e, e.marshal, false);
  // He has never seen the ghost: they climb all the same, but without a bullet.
  if (l.length) neutre(e, l.filter((c) => !coop(e) || e.gars[c].h !== "fantome"), "rencontre", f), monte(l, e.marshal);
  e.gardes.forEach((q, v) => { if (q.ko) return; const m = ici(e, q.w, false); if (!m.length) return; const c = coop(e) ? m.find((x) => e.gars[x].h === "cogneur") : undefined; if (c !== undefined) return (q.ko = 1), void f.push({ k: "assomme", c, v }); neutre(e, m.filter((x) => !coop(e) || e.gars[x].h !== "dame"), "garde", f, v), monte(m, q.w); });
  if (e.feu >= 0) monte(ici(e, e.feu, false), e.feu);
};
const prend = (e: Etat, b: number, id: number): Butin => { const g = e.gars[b], l = e.train[g.w].sol[+g.toit], x = l.splice(l.findIndex((y) => y.id === id), 1)[0]; g.sac.push(x), voit(e, b, x); return x; };
const voit = (e: Etat, b: number, x: Butin) => { const s = e.joueurs[e.gars[b].j].sait; if (!s.includes(x.id)) s.push(x.id); };
/** The choice has been made (or there was only one). */
function fait(e: Etat, b: number, a: Acte, o: Option, f: Evt[]) {
  const g = e.gars[b], de = g.w;
  if (a === "va" && o.k === "wagon") (g.stats.pas += Math.abs(o.w - de)), (g.w = o.w), f.push({ k: "va", b, de, w: o.w, toit: g.toit }), rencontre(e, f);
  else if (a === "etage" && o.k === "wagon") (g.stats.pas += 1 + Math.abs(o.w - de)), (g.w = o.w), (g.toit = o.toit), f.push({ k: "etage", b, de, w: o.w, toit: o.toit }), rencontre(e, f);
  else if (a === "vole" && o.k === "butin") g.stats.vols++, f.push({ k: "vole", b, butin: prend(e, b, o.id), w: g.w, toit: g.toit });
  else if (a === "marshal" && o.k === "wagon") { const m = e.marshal; (e.marshal = o.w), f.push({ k: "marshal", de: m, w: o.w }), rencontre(e, f); }
  else if (a === "dynamite" && o.k === "wagon") { const l = ici(e, o.w, o.toit).map((c) => ({ c, butin: petite(e, c) })); for (const { c, butin } of l) (e.gars[c].toit = !o.toit), butin && e.train[o.w].sol[+o.toit].push(butin); f.push({ k: "boum", b, w: o.w, toit: o.toit, l }), rencontre(e, f); }
  else if (a === "lasso" && o.k === "cible") { const c = e.gars[o.b], d = c.w; (c.w = g.w), f.push({ k: "lasso", b, c: o.b, de: d, w: g.w, toit: g.toit }), rencontre(e, f); }
  else if (a === "poche" && o.k === "cible") { const s = e.gars[o.b].sac, l = s.filter((x) => x.k === "bourse"), x = l.length ? l[Math.floor(hasard(e) * l.length)] : s[Math.floor(hasard(e) * s.length)]; s.splice(s.indexOf(x), 1), g.sac.push(x), voit(e, b, x), g.stats.vols++, f.push({ k: "poche", b, c: o.b, butin: x, w: g.w, toit: g.toit }); }
  else if (a === "tir" && o.k === "vigile") {
    g.tirs++; if (o.v >= 0) { const q = e.gardes[o.v]; (q.ko = g.h === "tireur" ? 2 : 1), f.push({ k: "vise", b, v: o.v, de, w: q.w, reste: barillet(e, b), recul: null }); }
    else { const w = e.marshal, r = w + (Math.sign(w - g.w) || -1), ok = r >= 0 && r <= queue(e); if (ok) e.marshal = r; f.push({ k: "vise", b, v: -1, de, w, reste: barillet(e, b), recul: ok ? r : null }), rencontre(e, f); }
  }
  else if (a === "tir" && o.k === "cible") { const c = e.gars[o.b], sens = Math.sign(c.w - g.w), w = c.w, r = c.w + sens; g.tirs++, c.recu++, e.joueurs[c.j].pioche.unshift({ a: "balle", de: b }); const recul = g.h === "tireur" && sens && r >= 0 && r <= queue(e) ? r : null; f.push({ k: "tir", b, c: o.b, de, w, toit: g.toit, toitC: c.toit, reste: barillet(e, b), recul }); if (recul !== null) (c.w = recul), rencontre(e, f); }
}
/** The smallest purse of that bag leaves it. */
const petite = (e: Etat, c: number): Butin | null => { const s = e.gars[c].sac, x = s.filter((y) => y.k === "bourse").sort((a, b) => a.v - b.v)[0]; return x ? s.splice(s.indexOf(x), 1)[0] : null; };
/** A fist, one question after another: whom, what falls, where they land, and for the bruiser: pick it up? */
function poing(e: Etat, b: number, f: Evt[]) {
  const g = e.gars[b], p = e.poing!, c = e.gars[p.c]; let l: Option[];
  if (amis(e, b, p.c)) (p.butin = -1), (p.garde = false);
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
function distribue(e: Etat, f: Evt[]) { for (const [j, p] of e.joueurs.entries()) { mele(e, p.pioche), (p.main = p.tient ? [p.tient] : []), (p.tient = null), (p.neuf = true); pioche(p, p.gars.some((b) => e.gars[b].h === "docteur") ? 7 : 6); if (MODES_H[e.mode].atouts) p.main.push({ a: ATOUTS[Math.floor(hasard(e) * 3)], b: p.gars[Math.floor(hasard(e) * p.gars.length)] }); f.push({ k: "main", j, n: p.main.length }); } }
/** The round as it is played: deep in the mine, nobody sees anything. */
export const mancheE = (e: Etat): Manche => { const m = laManche(e.manches[e.n]), S = MODES_H[e.mode].surprise; return e.mine !== e.n && S !== "fin" ? m : { ...m, ...(S === "fin" ? { ev: undefined } : {}), tours: e.mine === e.n ? m.tours.map((t) => (t === "plein" ? "tunnel" : t)) : m.tours }; };
export const tours = (e: Etat) => mancheE(e).tours;
/** Something nobody has seen yet tonight; and that can happen here. */
function tire(e: Etat) {
  const S = MODES_H[e.mode].surprise; e.surprise = null; if (!S || (MODES_H[e.mode].parTrain && !e.voie)) return; const ok = SURPRISES.filter((x) => (x !== "mine" || e.n + 1 < e.manches.length) && (x !== "attelage" || queue(e) > 2) && (x !== "gang" || !coop(e) || e.n > 0)), l = ok.filter((x) => !e.vues.includes(x)), id = (l.length ? l : ok)[Math.floor(hasard(e) * (l.length || ok.length))], N = tours(e).length * e.joueurs.length;
  (e.surprise = { id, i: S === "fin" ? 999 : 1 + Math.floor(hasard(e) * N * 0.7) }), e.vues.push(id);
}
/** Who plays in that place. */
export const qui = (e: Etat, rang = e.rang): number => { const n = e.joueurs.length, s = tours(e)[e.tour] === "retour" ? -1 : 1; return (((e.premier + s * rang) % n) + n) % n; };
const debutTour = (e: Etat, f: Evt[]) => { const t = tours(e)[e.tour]; (e.rang = 0), (e.reste = t === "double" ? 2 : 1), (e.couvre = -1), (e.attend = [qui(e)]), f.push({ k: "tour", i: e.tour, t }); };
function suivant(e: Etat, f: Evt[]) {
  (e.couvre = -1), (e.joueurs[qui(e)].neuf = false);
  if (--e.reste > 0) return; if (++e.rang < e.joueurs.length) return void ((e.reste = tours(e)[e.tour] === "double" ? 2 : 1), (e.attend = [qui(e)]));
  if (++e.tour < tours(e).length) return debutTour(e, f);
  // Whatever is left in the hands goes back on top.
  for (const p of e.joueurs) p.pioche.unshift(...p.main.filter((c) => !estAtout(c.a))), (p.main = []); (e.etape = "action"), (e.i = 0), (e.attend = []), f.push({ k: "action" });
}
/** May that card go down now? A bullet never may. */
export const jouable = (e: Etat, j: number, c: Carte | undefined): boolean => !!c && c.a !== "balle" && e.etape === "plan" && qui(e) === j && (e.couvre < 0 || (c.b !== e.couvre && c.a !== "marshal"));
export const cachable = (e: Etat, j: number) => e.etape === "plan" && tours(e)[e.tour] === "plein" && e.couvre < 0 && e.joueurs[j].neuf && e.joueurs[j].gars.some((b) => e.gars[b].h === "fantome");
export const peutPiocher = (e: Etat, j: number) => e.etape === "plan" && qui(e) === j && e.couvre < 0 && e.joueurs[j].pioche.length > 0;
export const piocheN = (e: Etat) => MODES_H[e.mode].pioche ?? 3;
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
  else if (id === "sable") for (const c of toit()) { const g = e.gars[c], de = g.w; if (de < queue(e)) g.w++, f.push({ k: "pousse", c, de, w: g.w }); else continue; }
  else if (id === "pont") for (const c of toit()) { const x = petite(e, c); if (x) f.push({ k: "coule", c, butin: x, w: e.gars[c].w }); }
  else if (id === "canyon") { for (const c of toit()) (e.gars[c].toit = false), f.push({ k: "tombe", c, w: e.gars[c].w }); rencontre(e, f); }
  else if (id === "cheval") { if (queue(e) > 1) e.gars.forEach((g, c) => { if (g.w === queue(e)) f.push({ k: "cavale", c, de: g.w, w: 1 }), (g.w = 1), (g.toit = true); }); }
  else if (id === "gang") { const w = queue(e), ids: number[] = []; e.train[w].sol.forEach((l, t) => { ids.push(...l.filter((x) => x.k !== "mallette").map((x) => x.id)), (e.train[w].sol[t] = l.filter((x) => x.k === "mallette")); }); f.push({ k: "razzia", w, ids }), neutre(e, [...ici(e, w, false), ...ici(e, w, true)], "gang", f); }
  else if (id === "feu") (e.feu = 1 + Math.floor(hasard(e) * queue(e))), (e.feuN = e.n + 1), f.push({ k: "feu", w: e.feu }), rencontre(e, f);
  else if (id === "gare") for (let w = 1; w <= queue(e); w++) { const x = neufB(e, "bourse", BOURSES[Math.floor(hasard(e) * BOURSES.length)]); e.train[w].sol[0].push(x), f.push({ k: "depose", butin: x, w }); }
  else if (id === "orage") { const l = e.train.map((_, w) => ici(e, w, true)), m = Math.max(...l.map((x) => x.length)), k = mele(e, l.filter((x) => m && x.length === m))[0]; if (k) neutre(e, k, "foudre", f); }
  else if (id === "mine") e.mine = e.n + 1;
  else if (id === "attelage") {
    // Whoever and whatever counts jumps in time; the rest goes down the slope.
    const w = queue(e), W = e.train.pop()!, m = W.sol.flat(), sauve = m.filter((x) => x.k === "mallette"); e.train[w - 1].sol[0].push(...sauve), f.push({ k: "detache", w, id: W.id, ids: m.filter((x) => x.k !== "mallette").map((x) => x.id) }); for (const x of sauve) f.push({ k: "glisse", id: x.id, w: w - 1 });
    e.gars.forEach((g, c) => { if (g.w === w) (g.w = w - 1), f.push({ k: "pousse", c, de: w, w: w - 1 }); }); e.gardes.forEach((q, v) => { if (q.w === w) (q.w = w - 1), f.push({ k: "garde", v, de: w, w: w - 1 }); }); if (e.feu === w) e.feu = -1; if (e.marshal === w) (e.marshal = w - 1), f.push({ k: "marshal", de: w, w: w - 1 }); rencontre(e, f);
  }
  else if (id === "embuscade") neutre(e, e.gars.flatMap((g, b) => (ici(e, g.w, g.toit).length === 1 ? [b] : [])), "embuscade", f);
  else if (id === "ronde") e.gardes.forEach((q, v) => {
    if (q.ko) { if (!--q.ko) f.push({ k: "reveil", v }), rencontre(e, f); return; } const l = e.gars.filter((g) => !g.toit).map((g) => g.w).sort((a, b) => Math.abs(a - q.w) - Math.abs(b - q.w)), d = l.length ? Math.sign(l[0] - q.w) : hasard(e) < 0.5 ? -1 : 1, w = Math.min(queue(e), Math.max(1, q.w + d)); if (w !== q.w && !e.gardes.some((x) => x !== q && x.w === w)) { const de = q.w; (q.w = w), f.push({ k: "garde", v, de, w }), rencontre(e, f); }
  });
  else if (id === "otage") e.gars.forEach((g, c) => { if (!g.w) (g.plus += 250), f.push({ k: "gagne", c, v: 250 }); });
}
/** A bullet of one's own colour in one's own cards: that bandit shot the other one. */
const bavures = (e: Etat, j: number) => [...e.joueurs[j].pioche, ...e.joueurs[j].main].filter((c) => c.a === "balle" && c.de >= 0 && e.gars[c.de].j === j).length;
export function compte(e: Etat): Score[] {
  const l: Score[] = e.joueurs.map((p, j) => { const g = p.gars.map((b) => e.gars[b]), s = (k: Butin["k"]) => g.reduce((a, x) => a + x.sac.filter((y) => y.k === k).reduce((q, y) => q + y.v, 0), 0); return { j, sacs: s("bourse"), bijoux: s("bijou"), mallettes: s("mallette"), plus: g.reduce((a, x) => a + x.plus, 0), prime: 0, total: 0, ...(e.camps ? { camp: e.camps[j] } : {}), tirs: g.reduce((a, x) => a + x.tirs, 0) - bavures(e, j), recu: g.reduce((a, x) => a + x.recu, 0), gagne: false }; });
  // The fastest gun is worth a thousand, to each of them if they are several.
  const m = Math.max(...l.map((s) => s.tirs)); for (const s of l) (s.prime = !e.but && m > 0 && s.tirs === m ? PRIME : 0), (s.total = s.sacs + s.bijoux + s.mallettes + s.plus + s.prime);
  if (e.but) { for (const s of l) s.gagne = !e.perdu; return l; }
  // Two gangs: what counts is what each has together; and if it is the same, who has been shot the least.
  if (e.camps) { const c = [0, 1].map((k) => l.filter((s) => s.camp === k).reduce((a, s) => ({ t: a.t + s.total, r: a.r + s.recu }), { t: 0, r: 0 })), d = c[0].t - c[1].t || c[1].r - c[0].r; for (const s of l) s.gagne = !d || (d > 0 ? 0 : 1) === s.camp; return l; }
  const t = Math.max(...l.map((s) => s.total)), h = l.filter((s) => s.total === t), r = Math.min(...h.map((s) => s.recu)); for (const s of h) s.gagne = s.recu === r; return l;
}

/** Has that secret been kept? Looked at when the train stops. */
export function tenu(e: Etat, j: number): boolean {
  const b = e.joueurs[j].gars[0], g = e.gars[b], d = e.depuis[b]; switch (e.contrats[j]) {
    case "tete": return g.w === 0; case "queue": return g.w === queue(e); case "toit": return g.toit; case "propre": return g.recu === d.recu; case "feu": return g.tirs - d.tirs >= 2; case "poing": return g.stats.poings - d.poings >= 2; case "vols": return g.stats.vols - d.vols >= 3; case "chemin": return g.stats.pas - d.pas >= 8;
    case "bijou": case "mallette": return g.sac.some((x) => x.k === e.contrats[j]); default: return false;
  }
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
    if (a.a === "pioche" && peutPiocher(e, j)) return f.push({ k: "pioche", j, n: pioche(p, piocheN(e)) }), suivant(e, f), f;
    if (a.a === "passe" && peutPasser(e, j)) return e.couvre < 0 && f.push({ k: "passe", j }), suivant(e, f), f.length || f.push({ k: "passe", j }), f;
    return f;
  }
  if (e.etape === "cible" && a.a === "choix") {
    const o = e.choix[a.i], c = e.pile[e.i]; if (!o) return f;
    if (c.a !== "poing") return fait(e, c.b, c.a, o, f), avance(e), f;
    if (o.k === "cible") e.poing = { c: o.b }; else if (o.k === "butin") e.poing!.butin = o.id; else if (o.k === "garde") e.poing!.garde = o.oui; else return o.k === "wagon" ? (ejecte(e, c.b, o.w, f), f) : f;
    (e.attend = []), poing(e, c.b, f); if (!f.length) f.push({ k: "passe", j }); return f;
  }
  return f;
}
/** What goes on by itself, once it has been seen. */
function passe(e: Etat, f: Evt[]): boolean {
  const perd = () => (coop(e) && e.neutres <= 0 ? ((e.perdu = "balles"), (e.etape = "fin"), (e.attend = []), (e.scores = compte(e)), f.push({ k: "fin" }), true) : false);
  if (e.etape === "manche") { tire(e), distribue(e, f), (e.etape = "plan"), (e.tour = 0), (e.pile = []), debutTour(e, f); return true; }
  if (e.etape === "action") {
    if (perd()) return true; const s = e.surprise; if (s && e.i >= s.i) return (e.surprise = null), evenement(e, s.id, f), true;
    const c = e.pile[e.i]; if (!c) { e.etape = "evenement"; const ev = s ? s.id : mancheE(e).ev; e.surprise = null; if (ev) evenement(e, ev, f); if (e.gardes.length) evenement(e, "ronde", f); if (coop(e) && e.neutres > 0) evenement(e, "marshal", f); if (e.feu >= 0 && e.feuN <= e.n && ev !== "feu") f.push({ k: "eteint", w: e.feu }), (e.feu = -1); f.push({ k: "bilan", n: e.n }); return true; }
    f.push({ k: "revele", i: e.i, b: c.b, a: c.a, cache: c.cache }); const l = options(e, c.b, c.a), g = e.gars[c.b];
    if (!l.length) g.stats.rate++, f.push({ k: "rate", b: c.b, a: c.a, r: c.a === "tir" && !barillet(e, c.b) ? "vide" : c.a === "vole" ? "rien" : "personne" }), avance(e);
    else if (l.length > 1) demande(e, g.j, l); else if (c.a === "poing") (e.poing = { c: (l[0] as { b: number }).b }), poing(e, c.b, f); else fait(e, c.b, c.a, l[0], f), avance(e); return true;
  }
  if (e.etape === "evenement") {
    // The cards go back to whom they belong.
    for (const c of e.pile) if (!estAtout(c.a)) e.joueurs[e.gars[c.b].j].pioche.push({ a: c.a, b: c.b }); (e.pile = []), (e.i = 0); if (perd()) return true; const T = MODES_H[e.mode].parTrain, bout = e.n + 1 >= e.manches.length;
    // Enough, together: they jump off at once. Too late: the station is full of uniforms.
    if (e.but) { const ok = mallettesA(e) >= e.but.mallettes && magot(e) >= e.but.somme; if (!ok && bout) e.perdu = "temps"; if (ok || bout) return (e.etape = "fin"), (e.scores = compte(e)), f.push({ k: "fin" }), true; }
    if (T && (e.n + 1) % T === 0) e.contrats.forEach((id, j) => { const ok = tenu(e, j); if (ok) e.gars[e.joueurs[j].gars[0]].plus += VAUT_BUT; f.push({ k: "contrat", j, id, ok }); });
    if (bout) return (e.etape = "fin"), (e.scores = compte(e)), f.push({ k: "fin" }), true;
    e.n++, (e.premier = (e.premier + 1) % e.joueurs.length), (e.etape = paire(e) ? "garde" : "manche"), (e.attend = paire(e) ? e.joueurs.map((_, i) => i) : []);
    // Another train, harder than the last: a guard on the second, two and a second suitcase on the third.
    if (T && e.n % T === 0) { e.voie++, (e.feu = -1), (e.mine = -1), (e.marshal = 0), e.gars.forEach((g) => (g.toit = false)); attelle(e, Math.min(6, Math.max(3, e.joueurs.length) + (e.voie > 1 ? 1 : 0)), []); e.mallettes++; const l = mele(e, Array.from({ length: queue(e) - 2 }, (_, i) => i + 1)); e.gardes = l.slice(0, e.voie).map((w) => ({ w, ko: 0 })); if (e.voie > 1) e.train[l[0]].sol[0].push(neufB(e, "mallette", MALLETTE)), e.mallettes++; enQueue(e), signe(e, e.contrats), f.push({ k: "train", n: e.voie }); } f.push({ k: "manche", n: e.n, id: e.manches[e.n] }); return true;
  }
  return false;
}
export const nomB = (e: Etat, b: number) => BANDITS[e.gars[b].h].nom;
