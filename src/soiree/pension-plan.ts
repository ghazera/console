// A hotel that is drawn as one walks: fifty numbered doors, five floors, and never twice the same room behind the same door.
import { tirage } from "./vice-plan.ts";

export type Mur = "sang" | "rideau" | "kaki" | "moquette" | "parquet" | "damier" | "platre" | "bois" | "planches" | "lino" | "faience" | "pierre" | "enfant" | "dechire" | "chair" | "piscine" | "eau" | "dort" | "veille" | "mains" | "brique" | "combles" | "velours" | "moquette2" | "cheveux" | "dents" | "visages" | "caissons" | "drap" | "noir";
/** Width, depth, height: measured on the models. */
export const TAILLES = { applique: [0.17, 0.24, 0.35], armoire: [1.31, 0.65, 2.23], ascenseur: [1.96, 0.1, 2.82], baignoire: [1.69, 0.8, 0.82], banc: [1.6, 0.38, 0.47], banquet: [3.88, 1.43, 0.76], berceau: [0.73, 1.1, 1.31], billard: [2.72, 1.58, 0.84], boitemusique: [0.26, 0.2, 0.23], bougie: [0.25, 0.16, 0.37], brancard: [0.78, 1.86, 1.04], bureau: [3.2, 0.84, 1.16], buste: [0.41, 0.32, 1.55], cabine: [1.05, 0.97, 2.08], caisse: [0.77, 0.77, 0.8], canape: [1.93, 0.86, 1.06], candelabre: [0.25, 0.16, 0.37], cartons: [0.86, 0.5, 0.7], casier: [1.25, 0.81, 2.06], chaise: [0.44, 0.54, 1.04], chariot: [1.34, 0.78, 1.97], chaudiere: [1.7, 1.59, 2.98], cheval: [0.36, 1.59, 1.15], chevet: [0.52, 0.45, 0.57], cireA: [0.73, 0.53, 1.96], cireB: [0.88, 0.73, 1.89], cireC: [0.88, 0.73, 1.89], cloche: [0.17, 0.17, 0.12], cocon: [0.56, 0.57, 2.08], coffre: [0.78, 0.62, 0.85], colonne: [0.63, 0.63, 3], comptoir: [1.89, 0.69, 1.09], couvert: [0.44, 0.31, 0.14], disjoncteur: [0.62, 0.22, 1.95], etagere: [1.55, 0.41, 2.15], fauteuil: [0.9, 0.9, 0.98], glace: [0.75, 0.04, 1.17], horloge: [0.51, 0.39, 2.01], lampadaire: [0.42, 0.42, 1.56], landau: [0.69, 1.35, 1.25], lavabo: [0.64, 0.46, 1], laveuse: [0.66, 0.72, 0.84], levier: [0.26, 0.3, 0.42], lit: [1.77, 2.1, 1.26], lustre: [1.09, 1.09, 0.89], neon: [0.2, 0.05, 0.25], ours: [0.47, 0.39, 0.56], panier: [1.13, 0.8, 1.1], paravent: [1.83, 0.27, 1.75], perfusion: [0.49, 0.49, 1.91], pharmacie: [0.97, 0.37, 1.8], phono: [0.42, 0.38, 0.63], piano: [1.52, 1.92, 1.21], plafonnier: [0.41, 0.41, 0.3], plante: [1.56, 1.25, 1.28], poupee: [0.43, 0.52, 0.68], radiateur: [0.89, 0.09, 0.69], radio: [0.3, 0.18, 0.2], reveil: [0.16, 0.07, 0.23], rideau: [1.85, 0.17, 2.42], ronde: [1.41, 1.4, 0.75], roulante: [0.68, 1, 1.03], service: [0.96, 0.56, 1.89], sonnette: [0.12, 0.12, 0.08], statue: [0.6, 0.6, 1.73], table: [2.1, 1, 0.78], tableau: [0.83, 0.05, 0.72], tableauclefs: [1.5, 0.09, 0.8], tele: [0.92, 0.47, 1.42], telephone: [0.24, 0.18, 0.14], tonneau: [0.66, 0.67, 0.84], transat: [0.67, 1.81, 0.71], tuyaux: [1.8, 0.05, 0.88], valise: [0.65, 0.26, 0.51], vanne: [1.2, 0.29, 1.7], wc: [0.48, 0.67, 0.83] } as const satisfies Record<string, readonly [number, number, number]>;
export type Meuble = keyof typeof TAILLES;
export interface Point { x: number; z: number }
export interface Boite { x0: number; z0: number; x1: number; z1: number; h: number }
/** One rectangle of floor. A room is one, two or three of them. */
export interface Case extends Boite { mur?: Mur; bas?: Mur | null; sol?: Mur; plafond?: Mur; /** Under water, this deep. */ eau?: number }
/** A hole in a wall: `axe` 0, the wall runs along x at z = c. */
export interface Trou { axe: 0 | 1; c: number; a: number; b: number; h: number }
export interface Pose { m: Meuble; x: number; y: number; z: number; a: number; s: number; /** Nothing to bump into. */ libre?: boolean }
export type Butin = "rien" | "sous" | "clef" | "pile" | "pancarte" | "fiole" | "note";
export interface Tiroir { x: number; z: number; y: number; pose: number; ouvert: boolean; butin: Butin; n: number }
export interface Cache { x: number; z: number; a: number; pose: number; /** Somebody is already in there. */ prise: boolean; sous?: boolean }
export interface Porte { x: number; z: number; axe: 0 | 1; /** Where one is heading when one goes through. */ a: number; n: number; vraie: boolean; clef: boolean; ouverte: number; veut: number; vu?: boolean }
export interface Lampe { x: number; y: number; z: number; r: number; c: readonly [number, number, number]; k: number; nerveuse: boolean }
export interface Habit { mur: Mur; bas?: Mur; sol: Mur; plafond: Mur; ton: readonly [number, number, number] }
export type Genre = "reception" | "couloir" | "chambre" | "salon" | "bureau" | "reserve" | "enfants" | "lingerie" | "vestiaire" | "douches" | "chaufferie" | "long" | "mains" | "yeux" | "attente" | "atelier" | "grenier" | "valises" | "palier" | "diner" | "lessive" | "bassin" | "separes" | "fin";
export type Evt = "groom" | "dame" | "petit" | "double" | "epoux" | "eau" | "yeux" | "mains" | "mannequins" | "renverse" | "palier" | "diner" | "lessive" | "bassin" | "separes" | "fin";
export interface Fiche { evts: Evt[]; clef?: boolean; fausse?: boolean; noir?: boolean; occupee?: boolean; genre?: Genre }
export interface Piece { i: number; etage: number; genre: Genre; fiche: Fiche; ox: number; oz: number; a: number; cases: Case[]; trous: Trou[]; murs: Boite[]; poses: Pose[]; solides: Boite[]; caches: Cache[]; tiroirs: Tiroir[]; entree: Porte; sorties: Porte[]; lampes: Lampe[]; habit: Habit; /** Places that matter, by name. */ lieux: Record<string, (Point & { a: number; y?: number })[]> }
export const HP = 2.2, LARGE = 1.14, RAYON = 0.27, DERNIERE = 50, PAR_ETAGE = 10;
export const etageDe = (i: number) => Math.min(4, Math.floor(Math.max(0, i - 1) / PAR_ETAGE));
export const ETAGES = ["Réception", "Les chambres", "Les bains", "L’étage fermé", "Les combles"] as const;

// --- The night, in advance: what waits behind which door ---------------------------------------------------------------------------
const F = (evts: Evt[] = [], x: Partial<Fiche> = {}): Fiche => ({ evts, ...x });
/** The first time one meets somebody, one meets only them. What follows is shuffled. */
export function programme(graine: number): Fiche[] {
  const R = tirage(graine * 7 + 3), l: Fiche[] = [F([], { genre: "reception" })], suite = (fixes: Fiche[], reste: Fiche[]) => l.push(...fixes, ...R.mele(reste));
  suite([F([], { genre: "chambre" }), F([], { clef: true }), F([], { noir: true }), F(["groom"]), F([], { fausse: true }), F(["petit"], { noir: true })], [F([], { clef: true, fausse: true }), F(["groom"], { occupee: true }), F(["petit"], { fausse: true })]), l.push(F(["diner"], { genre: "diner" }));
  suite([F(["palier"], { genre: "palier" }), F(["dame"]), F(["double"]), F(["epoux"], { genre: "long" })], [F([], { clef: true, genre: "enfants" }), F(["groom"], { clef: true }), F(["dame"], { fausse: true }), F(["groom"], { occupee: true }), F(["petit"], { noir: true, clef: true })]), l.push(F(["lessive"], { genre: "lessive" }));
  suite([F(["palier"], { genre: "palier" }), F(["eau"])], [F(["groom"]), F(["eau"], { clef: true }), F(["petit"], { fausse: true }), F(["dame"], { clef: true }), F(["groom"], { occupee: true, fausse: true }), F(["double"], { noir: true }), F(["eau"], { fausse: true })]), l.push(F(["bassin"], { genre: "bassin" }));
  suite([F(["palier"], { genre: "palier" }), F(["yeux"]), F(["mains"], { genre: "mains" }), F(["renverse"])], [F(["groom"], { occupee: true }), F(["yeux"], { clef: true }), F(["mains"], { genre: "mains", noir: true }), F(["renverse"], { fausse: true }), F(["double", "groom"])]), l.push(F(["separes"], { genre: "separes" }));
  suite([F(["palier"], { genre: "palier" }), F(["mannequins"])], [F(["groom"], { occupee: true }), F(["mannequins"], { clef: true }), F(["epoux"], { genre: "long" }), F(["petit"], { noir: true, fausse: true }), F(["groom", "petit"]), F(["yeux"], { fausse: true }), F(["mannequins"], { fausse: true })]), l.push(F(["fin"], { genre: "fin" }));
  return l;
}
const PARETAGE: Genre[][] = [["couloir", "chambre", "salon", "bureau", "couloir", "reserve"], ["chambre", "couloir", "enfants", "lingerie", "chambre", "salon"], ["vestiaire", "douches", "chaufferie", "vestiaire", "couloir"], ["attente", "couloir", "chambre", "salon", "yeux"], ["grenier", "valises", "atelier", "couloir", "grenier"]];

// --- Clothes ---------------------------------------------------------------------------------------------------------------------------
const HABITS: Habit[][] = [
  [{ mur: "sang", bas: "bois", sol: "moquette2", plafond: "caissons", ton: [1, 1, 1] }, { mur: "kaki", bas: "bois", sol: "parquet", plafond: "platre", ton: [1, 0.98, 0.9] }, { mur: "rideau", bas: "bois", sol: "moquette2", plafond: "platre", ton: [0.95, 0.95, 0.95] }],
  [{ mur: "kaki", sol: "moquette", plafond: "platre", ton: [0.9, 1, 0.9] }, { mur: "rideau", bas: "bois", sol: "planches", plafond: "platre", ton: [0.85, 0.92, 1] }, { mur: "sang", sol: "moquette2", plafond: "platre", ton: [0.8, 0.8, 0.9] }],
  [{ mur: "piscine", sol: "faience", plafond: "platre", ton: [0.8, 1, 0.98] }, { mur: "faience", sol: "damier", plafond: "platre", ton: [0.82, 1, 0.92] }, { mur: "faience", bas: "piscine", sol: "lino", plafond: "platre", ton: [0.8, 0.98, 0.95] }],
  [{ mur: "dechire", sol: "moquette2", plafond: "platre", ton: [1, 0.86, 0.8] }, { mur: "dechire", bas: "chair", sol: "planches", plafond: "cheveux", ton: [1, 0.84, 0.8] }, { mur: "chair", sol: "dents", plafond: "chair", ton: [1, 0.86, 0.82] }],
  [{ mur: "combles", sol: "planches", plafond: "combles", ton: [1, 0.94, 0.82] }, { mur: "brique", sol: "planches", plafond: "combles", ton: [0.95, 0.88, 0.8] }, { mur: "planches", sol: "planches", plafond: "combles", ton: [0.9, 0.85, 0.8] }],
];
/** Fog: colour, where it begins, where there is nothing any more. */
export const BRUMES: readonly (readonly [number, number, number, number, number])[] = [[0.02, 0.012, 0.012, 5, 15], [0.012, 0.018, 0.022, 4, 13], [0.07, 0.11, 0.11, 2.5, 12], [0.075, 0.014, 0.016, 3, 11.5], [0.035, 0.024, 0.016, 3.5, 12]];
const LUMIERES: readonly (readonly [number, number, number])[] = [[1.5, 1.05, 0.62], [1.2, 1.0, 0.72], [0.85, 1.25, 1.08], [1.5, 0.42, 0.3], [1.35, 0.86, 0.4]];

/** What stands along the walls of each kind of room, the likeliest first. `t`: something on top of it. */
const MEUBLES: Partial<Record<Genre, Meuble[]>> = {
  couloir: ["chevet", "plante", "horloge", "chaise", "statue", "radiateur", "chariot"], chambre: ["lit", "chevet", "chaise", "valise", "lavabo", "fauteuil", "horloge", "radiateur"], salon: ["canape", "fauteuil", "piano", "horloge", "plante", "tele", "phono", "lampadaire", "chevet"], bureau: ["bureau", "etagere", "coffre", "chaise", "chevet", "horloge", "lampadaire"], reserve: ["etagere", "caisse", "cartons", "tonneau", "valise", "service", "caisse", "chevet"],
  enfants: ["berceau", "cheval", "landau", "chevet", "lit", "etagere", "poupee", "ours"], lingerie: ["laveuse", "laveuse", "panier", "etagere", "panier", "chevet", "cartons"], vestiaire: ["banc", "lavabo", "banc", "pharmacie", "radiateur", "valise"], douches: ["lavabo", "lavabo", "baignoire", "banc", "wc", "pharmacie"], chaufferie: ["chaudiere", "tonneau", "vanne", "caisse", "etagere", "tonneau"],
  long: ["radiateur"], mains: [], yeux: ["fauteuil", "chevet", "chaise", "plante"], attente: ["chaise", "chaise", "roulante", "brancard", "perfusion", "pharmacie", "chevet", "chaise"], atelier: ["buste", "etagere", "caisse", "bureau", "buste", "valise"], grenier: ["caisse", "valise", "cheval", "cartons", "buste", "horloge", "landau", "chevet", "tonneau"], valises: ["valise", "valise", "chariot", "valise", "caisse", "valise", "etagere"],
};
const FOUILLES = new Set<Meuble>(["chevet", "bureau", "etagere", "valise", "pharmacie", "panier", "caisse", "coffre", "landau"]), DESSUS = new Set<Meuble>(["chevet", "bureau", "table", "ronde", "piano"]), BIBELOTS: Meuble[] = ["telephone", "radio", "reveil", "boitemusique", "bougie", "phono", "cloche", "poupee", "ours"], CACHES: Meuble[][] = [["armoire", "rideau", "armoire"], ["armoire", "armoire", "rideau"], ["casier", "cabine", "casier"], ["armoire", "rideau", "casier"], ["armoire", "armoire", "casier"]];

type Cote = "fond" | "devant" | "gauche" | "droite";
const ANGLE: Record<Cote, number> = { devant: 0, gauche: Math.PI / 2, fond: Math.PI, droite: -Math.PI / 2 };
export const croise = (a: Boite, b: Boite, m = 0) => a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.z0 < b.z1 + m && a.z1 > b.z0 - m;
const T = (m: Meuble) => TAILLES[m];
/** Someone drawing a room, facing the way one comes in: `u` to the right, `w` ahead. */
class Trace {
  readonly R: ReturnType<typeof tirage>; readonly p: Piece; loc: [number, number, number, number][] = []; pris: Boite[] = [];
  constructor(R: ReturnType<typeof tirage>, p: Piece) { (this.R = R), (this.p = p); }
  xz(u: number, w: number): Point { const { ox, oz, a } = this.p, s = Math.round(Math.sin(a)), c = Math.round(Math.cos(a)); return { x: ox - c * u + s * w, z: oz + s * u + c * w }; }
  ang(t: number) { return this.p.a - t; }
  boite(u0: number, w0: number, u1: number, w1: number, h = 9): Boite { const a = this.xz(u0, w0), b = this.xz(u1, w1); return { x0: Math.min(a.x, b.x), z0: Math.min(a.z, b.z), x1: Math.max(a.x, b.x), z1: Math.max(a.z, b.z), h }; }
  salle(u0: number, w0: number, u1: number, w1: number, h = 2.7, x: Partial<Case> = {}) { this.loc.push([u0, w0, u1, w1]), this.p.cases.push({ ...this.boite(u0, w0, u1, w1, h), ...x }); return this.loc.length - 1; }
  /** A way through, on a line that runs ahead (`long`) or across. */
  passage(long: boolean, c: number, a: number, b: number, h = HP) { const A = long ? this.xz(c, a) : this.xz(a, c), B = long ? this.xz(c, b) : this.xz(b, c), axe = Math.abs(A.x - B.x) < 0.01 ? 1 : 0; this.p.trous.push(axe ? { axe, c: A.x, a: Math.min(A.z, B.z), b: Math.max(A.z, B.z), h } : { axe, c: A.z, a: Math.min(A.x, B.x), b: Math.max(A.x, B.x), h }); }
  /** Somewhere along a wall: 0 left, 1 right, for whoever looks at it from inside. */
  long(k: number, c: Cote, t: number, recul = 0): [number, number] { const [u0, w0, u1, w1] = this.loc[k]; return c === "fond" ? [u0 + (u1 - u0) * t, w1 - recul] : c === "devant" ? [u1 + (u0 - u1) * t, w0 + recul] : c === "gauche" ? [u0 + recul, w0 + (w1 - w0) * t] : [u1 - recul, w1 + (w0 - w1) * t]; }
  porte(k: number, c: Cote, t: number, n: number, vraie = true): Porte { const [u, w] = this.long(k, c, t), q = this.xz(u, w), a = this.ang(ANGLE[c] + Math.PI), axe = Math.abs(Math.sin(a)) > 0.7 ? 1 : 0, d: Porte = { ...q, axe, a, n, vraie, clef: false, ouverte: 0, veut: 0 }; this.p.sorties.push(d); return d; }
  /** Room kept in front of doors and ways through. */
  seuils(): Boite[] { const { p } = this, l = [...p.sorties, p.entree].map((d) => (d.axe ? { x0: d.x - 1.15, z0: d.z - 0.72, x1: d.x + 1.15, z1: d.z + 0.72, h: 9 } : { x0: d.x - 0.72, z0: d.z - 1.15, x1: d.x + 0.72, z1: d.z + 1.15, h: 9 })); for (const t of p.trous) l.push(t.axe ? { x0: t.c - 0.85, z0: t.a - 0.05, x1: t.c + 0.85, z1: t.b + 0.05, h: 9 } : { x0: t.a - 0.05, z0: t.c - 0.85, x1: t.b + 0.05, z1: t.c + 0.85, h: 9 }); return l; }
  boiteDe(m: Meuble, x: number, z: number, a: number, s = 1): Boite { const [l, p, h] = T(m), q = Math.abs(Math.sin(a)) > 0.7, i = ((q ? p : l) * s) / 2, j = ((q ? l : p) * s) / 2; return { x0: x - i, z0: z - j, x1: x + i, z1: z + j, h: h * s }; }
  pose(m: Meuble, u: number, w: number, t: number, x: Partial<Pose> = {}): Pose { const q: Pose = { m, ...this.xz(u, w), y: 0, a: this.ang(t), s: 1, ...x }; this.p.poses.push(q); if (!q.libre) this.pris.push(this.boiteDe(m, q.x, q.z, q.a, q.s)); return q; }
  /** Back to the wall, where there is room. */
  contre(m: Meuble, k: number, cotes: Cote[], essais = 18, y = 0, vide = 0.06): Pose | null {
    const { R, p } = this, [l, prof] = T(m), se = this.seuils(), haut = y > 0; for (let i = 0; i < essais; i++) {
      const c = R.un(cotes), [u0, w0, u1, w1] = this.loc[k], L = c === "fond" || c === "devant" ? u1 - u0 : w1 - w0; if (L < l + 0.2) continue; const t = (l / 2 + 0.08 + R.r() * (L - l - 0.16)) / L, [u, w] = this.long(k, c, t, prof / 2 + 0.07), q = this.xz(u, w), a = this.ang(ANGLE[c]), b = this.boiteDe(m, q.x, q.z, a);
      if (se.some((s) => croise(b, s, haut ? -0.35 : 0)) || (haut ? this.murales : this.pris).some((s) => croise(b, s, vide)) || (haut && this.pris.some((s) => s.h > y - 0.1 && croise(b, s, 0.05)))) continue; const o: Pose = { m, ...q, y, a, s: 1, ...(haut ? { libre: true } : {}) }; p.poses.push(o), (haut ? this.murales : this.pris).push(b); return o;
    } return null;
  }
  murales: Boite[] = [];
  lampe(u: number, w: number, y: number, k = 1, r = 6.5) { const { R, p } = this, c = LUMIERES[p.etage], n = R.r() < 0.16; p.lampes.push({ ...this.xz(u, w), y, r, c, k: p.fiche.noir ? 0 : k, nerveuse: n }); }
  lieu(nom: string, u: number, w: number, t = 0, y = 0) { (this.p.lieux[nom] ??= []).push({ ...this.xz(u, w), a: this.ang(t), y }); }
}
export const devant = (o: { x: number; z: number; a: number }, d: number): Point => ({ x: o.x + Math.sin(o.a) * d, z: o.z + Math.cos(o.a) * d });

/** Walls: every side of every rectangle, minus its holes. */
export function murs(p: Piece): Boite[] {
  const l: Boite[] = [], EP = 0.05; for (const s of p.cases) for (const [axe, c, a, b] of [[0, s.z0, s.x0, s.x1], [0, s.z1, s.x0, s.x1], [1, s.x0, s.z0, s.z1], [1, s.x1, s.z0, s.z1]] as const) { let de = a; for (const [x, y] of [...percees(p, axe, c, a, b), [Infinity, Infinity]]) { const f = Math.min(b, x); if (f - de > 0.02) l.push(axe ? { x0: c - EP, z0: de, x1: c + EP, z1: f, h: s.h } : { x0: de, z0: c - EP, x1: f, z1: c + EP, h: s.h }); de = Math.max(de, y); } } return l;
}
/** Where one can get through that wall: from, to, how high. */
export const percees = (p: Piece, axe: 0 | 1, c: number, a: number, b: number): [number, number, number][] => [...p.trous.filter((t) => t.axe === axe && Math.abs(t.c - c) < 0.02 && t.b > a && t.a < b).map((t): [number, number, number] => [Math.max(a, t.a), Math.min(b, t.b), t.h]), ...[p.entree, ...p.sorties].filter((d) => d.axe === axe && Math.abs((axe ? d.x : d.z) - c) < 0.02).map((d): [number, number, number] => { const m = axe ? d.z : d.x; return [m - LARGE / 2, m + LARGE / 2, HP]; }).filter(([x, y]) => y > a && x < b)].sort((x, y) => x[0] - y[0]);

/** One room, through that door. */
export function dessine(graine: number, i: number, fiche: Fiche, avant: { x: number; z: number; a: number }, interdit: Boite[], suite?: Fiche): Piece {
  const heurte = (p: Piece, l: Boite[]) => p.cases.some((c) => l.some((b) => croise(c, b, -0.06))); let p!: Piece; for (let e = 0; e < 60; e++) {
    p = essai(tirage(graine * 131 + i * 1009 + e * 17), i, fiche, avant); if (heurte(p, interdit) || !complet(p)) continue;
    // The great rooms have one shape only: there must be room for them behind this door.
    if (!suite?.genre || !GRANDES[suite.genre] || !heurte(essai(tirage(1), i + 1, suite, p.sorties[0]), p.cases)) break;
  } return p;
}
function complet(p: Piece): boolean {
  if (!["palier", "lessive", "separes", "bassin", "fin", "diner", "reception"].includes(p.genre)) { if (p.fiche.evts.includes("groom") && p.caches.length < (p.fiche.occupee ? 3 : 2)) return false; if (p.fiche.clef && !p.tiroirs.some((t) => t.butin === "clef")) return false; if (p.fiche.evts.includes("eau") && !(p.lieux.haut?.length > 1)) return false; if (p.fiche.evts.includes("dame") && !p.lieux.dame) return false; }
  // One must be able to reach everything.
  const g = new Sol([p], 0.28), d = g.depuis(devant(p.entree, 0.5)), va = (q: Point, r = 1.1) => { for (let x = -r; x <= r; x += 0.2) for (let z = -r; z <= r; z += 0.2) if (x * x + z * z <= r * r && d[g.i(q.x + x, q.z + z)] < 1e9) return true; return false; };
  return p.sorties.every((s) => va({ x: s.x - Math.sin(s.a) * 0.5, z: s.z - Math.cos(s.a) * 0.5 }, 0.3)) && p.caches.every((c) => va(devant(c, 0.7), 0.5)) && p.tiroirs.every((t) => va(t, 0.62)) && Object.values(p.lieux).every((l) => l.every((q) => va(q, 1.3)));
}
function essai(R: ReturnType<typeof tirage>, i: number, fiche: Fiche, av: { x: number; z: number; a: number }): Piece {
  const etage = etageDe(i), genre = fiche.genre ?? R.un(PARETAGE[etage].filter((g) => (fiche.evts.includes("eau") ? g === "douches" || g === "vestiaire" : fiche.evts.includes("mannequins") ? g === "atelier" || g === "grenier" : fiche.evts.includes("yeux") ? g !== "couloir" : fiche.evts.includes("dame") ? g !== "couloir" && g !== "chaufferie" : true)));
  const h0 = R.un(HABITS[etage]), ev = (e: Evt) => fiche.evts.includes(e), habit: Habit = genre === "enfants" ? { mur: "enfant", sol: "planches", plafond: "platre", ton: [1, 0.96, 0.86] } : genre === "chaufferie" ? { mur: "brique", sol: "pierre", plafond: "platre", ton: [0.9, 1, 0.96] } : ev("yeux") ? { mur: "dort", sol: etage === 4 ? "planches" : "moquette2", plafond: "platre", ton: [0.95, 1, 0.95] } : ev("mains") ? { mur: "mains", sol: "moquette2", plafond: "cheveux", ton: [1, 0.92, 0.82] } : genre === "long" && etage === 1 ? { mur: "velours", sol: "moquette2", plafond: "platre", ton: [0.8, 0.8, 0.9] } : h0;
  const entree: Porte = { x: av.x, z: av.z, axe: Math.abs(Math.sin(av.a)) > 0.7 ? 1 : 0, a: av.a, n: i, vraie: true, clef: false, ouverte: 0, veut: 0 }, p: Piece = { i, etage, genre, fiche, ox: av.x, oz: av.z, a: av.a, cases: [], trous: [], murs: [], poses: [], solides: [], caches: [], tiroirs: [], entree, sorties: [], lampes: [], habit, lieux: {} }, t = new Trace(R, p), n = i + 1, e = (a: number, b: number) => a + R.r() * (b - a);
  const G = GRANDES[genre]; if (G) G(t, n, e); else {
    // --- The shape, then the doors ---
    const long = genre === "long" || genre === "mains", couloir = genre === "couloir" || long, H = etage === 4 ? 2.5 : 2.7; let k = 0;
    if (couloir) {
      const W = genre === "mains" ? 2.7 : e(2.3, 2.9), D = genre === "long" ? 17 : genre === "mains" ? e(9.5, 11.5) : e(6.5, 9.5), o = e(-0.3, 0.3); t.salle(-W / 2 + o, 0, W / 2 + o, D, H);
      const s = R.r() < 0.5 ? -1 : 1; if (!long && R.r() < 0.55) { const L = e(3.2, 5), l = e(2.3, 2.8), u = o + (s * W) / 2; k = t.salle(Math.min(u, u + s * L), D - l, Math.max(u, u + s * L), D, H), t.passage(true, u, D - l, D, H); }
      // Bedrooms along the corridor: open, unlit, not empty.
      if (!long) for (const q of R.mele([-1, 1])) { if (k && q === s && D < 8) continue; const l = e(3.1, 3.9), L = e(3, 3.9), w = e(0.6, Math.max(0.7, D - l - (k ? 3.2 : 0.8))), u = o + (q * W) / 2, a = t.salle(Math.min(u, u + q * L), w, Math.max(u, u + q * L), w + l, H), m = w + e(0.9, l - 0.9); t.passage(true, u, m - LARGE / 2, m + LARGE / 2), t.lieu("annexe", u + (q * L) / 2, w + l / 2), (p.lieux.annexe[p.lieux.annexe.length - 1].y = a); if (R.r() < 0.45) break; }
      const c: Cote = k ? (s < 0 ? "gauche" : "droite") : "fond"; t.porte(k, c, 0.5, n); if (fiche.fausse) { const d = k ? "fond" : s < 0 ? "gauche" : "droite"; k ? t.porte(0, "fond", 0.5, n + (R.r() < 0.5 ? 1 : -2), false) : t.porte(0, d, d === "gauche" ? 0.9 : 0.1, n + (R.r() < 0.5 ? 1 : -2), false); }
    } else {
      const big = ev("dame") || ev("mannequins") || ev("eau") || ev("groom"), W = e(big ? 5.4 : 4.4, 7), D = e(big ? 5.8 : 4.8, 7.4), o = e(-0.28, 0.28) * W; t.salle(-W / 2 + o, 0, W / 2 + o, D, H);
      if (R.r() < 0.4) { const q = R.r() < 0.5 ? -1 : 1, l = e(3, Math.min(4, D - 0.6)), L = e(2.6, 3.6), w = e(0.2, D - l - 0.2), u = o + (q * W) / 2, m = w + e(0.9, l - 0.9), a = t.salle(Math.min(u, u + q * L), w, Math.max(u, u + q * L), w + l, H); t.passage(true, u, m - LARGE / 2, m + LARGE / 2), t.lieu("annexe", u + (q * L) / 2, w + l / 2), (p.lieux.annexe[p.lieux.annexe.length - 1].y = a); }
      const cotes = R.mele((["fond", "fond", "gauche", "droite"] as Cote[]).filter((c) => c === "fond" || !t.loc[1] || (c === "gauche" ? t.loc[1][2] > t.loc[0][0] + 0.1 : t.loc[1][0] < t.loc[0][2] - 0.1))), pl = (c: Cote) => (c === "fond" ? e(0.2, 0.8) : c === "gauche" ? e(0.4, 0.8) : e(0.2, 0.6)); t.porte(0, cotes[0], pl(cotes[0]), n);
      if (fiche.fausse) { const c = cotes.find((x) => x !== cotes[0]); c ? t.porte(0, c, pl(c), n + (R.r() < 0.5 ? 1 : -2), false) : 0; }
    }
    if (fiche.clef) p.sorties[0].clef = true;
    // --- What one can hide in, what one can open, and the rest ---
    const TOUS: Cote[] = ["fond", "gauche", "droite", "devant"], COTES: Cote[] = couloir ? ["gauche", "droite"] : TOUS, cases = t.loc.map((_, q) => q), nc = ev("groom") ? (fiche.occupee ? 3 : 2) : long ? 0 : R.r() < 0.5 ? 1 : 2;
    if (ev("dame")) { const [u0, w0, u1, w1] = t.loc[0], u = e(u0 + 1.3, u1 - 1.3), w = e(w0 + (w1 - w0) * 0.55, w1 - 1.3); if (!t.seuils().some((s) => croise(t.boiteDe("fauteuil", t.xz(u, w).x, t.xz(u, w).z, 0), s))) t.pose("fauteuil", u, w, 0, { libre: false }), t.lieu("dame", u, w, 0); }
    if (ev("eau")) { for (let q = 0; q < 3; q++) { const [u0, w0, u1, w1] = t.loc[0], u = e(u0 + 1.1, u1 - 1.1), w = e(w0 + 1.4, w1 - 1), z = R.r() < 0.5 ? 0 : Math.PI / 2, x = t.xz(u, w), b = t.boiteDe("banc", x.x, x.z, t.ang(z)); if (t.seuils().some((s) => croise(b, s)) || t.pris.some((s) => croise(b, s, 0.7))) continue; t.pose("banc", u, w, z, { s: 1.12 }), t.lieu("haut", u, w, z, 0.52); } for (const c of p.cases) c.eau = 0.34; }
    for (let q = 0, f = 0; q < nc && f < 14; f++) { const m = R.un(CACHES[etage]), o = t.contre(m, couloir && R.r() < 0.55 && cases.length > 1 ? R.un(cases.slice(1)) : R.un(cases), COTES, 14); if (o) p.caches.push({ x: o.x, z: o.z, a: o.a, pose: p.poses.indexOf(o), prise: false }), q++; }
    if (fiche.occupee && p.caches.length > 1) R.un(p.caches).prise = true;
    const envies = MEUBLES[genre] ?? [], ch = MEUBLES.chambre!; cases.forEach((c) => { const annexe = couloir && c > 0 && c !== k, l = annexe ? ch : envies, nb = annexe ? 4 : couloir ? 3 : 7; let mis = 0; for (const m of l) { if (mis >= nb) break; if (couloir && !annexe && T(m)[1] > 0.5) continue; if (R.r() < 0.78 && t.contre(m, c, annexe ? TOUS : couloir ? COTES : TOUS)) mis++; } });
    if (!couloir && !ev("dame") && !ev("eau") && !ev("mannequins") && R.r() < 0.5) { const [u0, w0, u1, w1] = t.loc[0], m = R.un(genre === "salon" ? (["ronde", "billard", "ronde"] as Meuble[]) : genre === "attente" ? (["brancard", "roulante"] as Meuble[]) : (["ronde", "table"] as Meuble[])), u = (u0 + u1) / 2, w = (w0 + w1) / 2, b = t.boiteDe(m, t.xz(u, w).x, t.xz(u, w).z, t.ang(0)); if (!t.seuils().some((s) => croise(b, s)) && !t.pris.some((s) => croise(b, s, 0.75))) t.pose(m, u, w, 0); }
    if (ev("mannequins")) for (let q = 0, f = 0; q < 6 && f < 60; f++) { const [u0, w0, u1, w1] = t.loc[0], u = e(u0 + 0.7, u1 - 0.7), w = e(w0 + 2.4, w1 - 0.6), x = t.xz(u, w), b = t.boiteDe("buste", x.x, x.z, 0); if (t.pris.some((s) => croise(b, s, 0.4)) || t.seuils().some((s) => croise(b, s)) || (p.lieux.mannequin ?? []).some((m) => Math.hypot(m.x - x.x, m.z - x.z) < 1.1)) continue; t.lieu("mannequin", u, w, Math.PI + e(-0.5, 0.5)), q++; }
    p.poses.forEach((o, q) => { if (!FOUILLES.has(o.m)) return; const f = devant(o, T(o.m)[1] / 2 + 0.1); p.tiroirs.push({ ...f, y: Math.min(1.1, T(o.m)[2] * 0.7), pose: q, ouvert: false, butin: "rien", n: 0 }); });
    const mel = R.mele(p.tiroirs); let q = 0; if (fiche.clef && mel[0]) (mel[q++].butin = "clef"); for (; q < mel.length; q++) { const x = R.r(); mel[q].butin = x < 0.46 ? "sous" : x < 0.6 ? "pile" : x < 0.66 ? "pancarte" : x < 0.71 ? "fiole" : x < 0.8 ? "note" : "rien"; if (mel[q].butin === "sous") mel[q].n = 1 + R.i(4) + etage; }
    // --- On the walls, on the furniture, from the ceiling ---
    for (const c of cases) { const L = Math.max(p.cases[c].x1 - p.cases[c].x0, p.cases[c].z1 - p.cases[c].z0); for (let q = 0; q < Math.round(L / 2.2); q++) { const m: Meuble = etage === 2 ? R.un(["glace", "tuyaux", "tuyaux"] as Meuble[]) : etage === 4 ? R.un(["glace", "tableau"] as Meuble[]) : R.un(["tableau", "tableau", "glace", "applique"] as Meuble[]); if (!(etage === 4 && R.r() < 0.5)) t.contre(m, c, TOUS, 10, m === "glace" ? 0.95 : m === "tuyaux" ? 1.5 : 1.3, 0.3); } }
    for (const o of [...p.poses]) if (DESSUS.has(o.m) && R.r() < 0.66) { const m = R.un(etage === 1 ? [...BIBELOTS, "poupee", "ours"] as Meuble[] : BIBELOTS); p.poses.push({ m, x: o.x + (R.r() - 0.5) * 0.12, z: o.z + (R.r() - 0.5) * 0.12, y: T(o.m)[2] * (o.m === "bureau" ? 0.68 : o.m === "piano" ? 0.98 : 1) - 0.01, a: o.a + (R.r() - 0.5) * 0.8, s: 1, libre: true }); }
    if (etage === 3 && !long) for (let q = 0; q < 2 + R.i(3); q++) { const [u0, w0, u1, w1] = t.loc[R.un(cases)], u = e(u0 + 0.6, u1 - 0.6), w = e(w0 + 1, w1 - 0.8), x = t.xz(u, w), b = t.boiteDe("cocon", x.x, x.z, 0); if (!t.seuils().some((s) => croise(b, s)) && !t.pris.some((s) => croise(b, s, 0.5))) t.pose("cocon", u, w, R.r() * 6, { y: 0.35 }); }
    cases.forEach((c) => { const [u0, w0, u1, w1] = t.loc[c], L = w1 - w0, W = u1 - u0, nb = Math.max(1, Math.round(Math.max(L, W) / 6)), annexe = couloir && c > 0 && c !== k; for (let q = 0; q < nb; q++) { const f = (q + 0.5) / nb, u = L >= W ? (u0 + u1) / 2 : u0 + W * f, w = L >= W ? w0 + L * f : (w0 + w1) / 2; if (annexe && R.r() < 0.45) continue; const m: Meuble = etage === 2 ? "neon" : genre === "salon" && !fiche.noir ? "lustre" : "plafonnier"; t.pose(m, u, w, R.r() * 3, { libre: true, y: p.cases[c].h - T(m)[2] - (m === "neon" ? 0 : 0.01) }), t.lampe(u, w, p.cases[c].h - 0.5, 1); } });
  }
  p.solides = t.pris, p.murs = murs(p); return p;
}
// --- The rooms that are drawn by hand ------------------------------------------------------------------------------------------------------
type Main = (t: Trace, n: number, e: (a: number, b: number) => number) => void;
const GRANDES: Partial<Record<Genre, Main>> = {
  reception: (t, n) => {
    Object.assign(t.p.habit, { mur: "sang", bas: "bois", sol: "damier", plafond: "caissons", ton: [1, 1, 1] }); t.salle(-3.6, 0, 3.6, 8.4, 3.5), t.porte(0, "fond", 0.5, n);
    t.pose("comptoir", 2.55, 5.2, -Math.PI / 2, { s: 1.15 }), t.pose("sonnette", 2.45, 4.7, -Math.PI / 2, { y: 1.25, libre: true }), t.pose("tableauclefs", 3.53, 5.2, -Math.PI / 2, { y: 1.35, libre: true }), t.lieu("concierge", 3.2, 5.2, -Math.PI / 2), t.lieu("comptoir", 1.7, 5.2, Math.PI / 2);
    t.pose("canape", -3.05, 3.2, Math.PI / 2), t.pose("horloge", -3.35, 5.6, Math.PI / 2), t.pose("plante", -2.9, 7.6, 1), t.pose("plante", 2.9, 7.7, 2), t.pose("chariot", 2.4, 1.6, 0.6), t.pose("fauteuil", -2.6, 1.4, 0.8), t.pose("tableau", -3.55, 3.2, Math.PI / 2, { y: 1.5, libre: true }), t.pose("tableau", -2.2, 8.36, Math.PI, { y: 1.5, libre: true }), t.pose("glace", 2.2, 8.36, Math.PI, { y: 1.1, libre: true }), t.pose("lustre", 0, 4.4, 0, { y: 2.6, libre: true, s: 1.3 }), t.lampe(0, 4.4, 2.8, 1.25, 8.5), t.lampe(2.6, 5.2, 2.2, 0.6, 3.6);
  },
  palier: (t, n) => {
    t.salle(-2.9, 0, 2.9, 5.6, 2.9), t.porte(0, "fond", 0.5, n); t.pose("comptoir", 2.05, 2.9, -Math.PI / 2), t.pose("sonnette", 1.95, 2.4, -Math.PI / 2, { y: 1.09, libre: true }), t.pose("bougie", 2.05, 3.5, -Math.PI / 2, { y: 1.09, libre: true }), t.pose("tableauclefs", 2.84, 2.9, -Math.PI / 2, { y: 1.3, libre: true }), t.lieu("concierge", 2.6, 2.9, -Math.PI / 2), t.lieu("comptoir", 1.15, 2.9, Math.PI / 2);
    t.pose("banc", -2.6, 2.6, Math.PI / 2), t.pose("plante", -2.2, 4.8, 1), t.pose("horloge", -2.62, 1.1, Math.PI / 2), t.pose("tableau", -2.85, 2.6, Math.PI / 2, { y: 1.4, libre: true }), t.pose("lampadaire", 2.4, 4.9, 0), t.pose("plafonnier", 0, 2.8, 0, { y: 2.6, libre: true }), t.lampe(0, 2.8, 2.4, 1.15, 7), t.lampe(2, 3.4, 1.5, 0.7, 3);
  },
  diner: (t, n) => {
    Object.assign(t.p.habit, { mur: "sang", bas: "bois", sol: "damier", plafond: "caissons", ton: [0.95, 0.95, 0.95] }); t.salle(-5.6, 0, 5.6, 13, 3.8), t.porte(0, "fond", 0.5, n).clef = true;
    for (const [u, w] of [[-2.7, 4.3], [2.7, 4.3], [-2.7, 8.4], [2.7, 8.4]]) { t.pose("banquet", u, w, Math.PI / 2, { s: 0.92 }); const c = t.xz(u, w); t.p.caches.push({ ...c, a: t.ang(u < 0 ? Math.PI / 2 : -Math.PI / 2), pose: t.p.poses.length - 1, prise: false, sous: true }); for (const d of [-1, 0, 1]) for (const s of [-1, 1]) t.R.r() < 0.72 && t.pose("chaise", u + s * 1.02, w + d * 1.05, s < 0 ? Math.PI / 2 : -Math.PI / 2, { libre: true }); }
    const inv = t.R.mele(["cireA", "cireB", "cireC", "cireA", "cireB"] as Meuble[]); [[-3.9, 3.3], [1.5, 5.2], [-1.5, 9.2], [3.9, 7.6], [-3.9, 8.6]].forEach(([u, w], q) => t.pose(inv[q], u, w, u < 0 ? (q === 2 ? -Math.PI / 2 : Math.PI / 2) : q === 1 ? Math.PI / 2 : -Math.PI / 2, { s: 0.92, libre: true }));
    const pl = t.R.mele([-1.25, 0, 1.25].flatMap((d) => [[-3.05, 4.3 + d], [2.35, 4.3 + d], [-2.35, 8.4 + d], [3.05, 8.4 + d]])).slice(0, 9); pl.forEach(([u, w]) => t.lieu("couvert", u, w, 0, 0.7));
    for (const [u, w] of [[-4.6, 1], [4.6, 1], [-4.8, 11.8], [4.8, 11.8]]) t.pose("colonne", u, w, 0, { s: 1.25 }); t.pose("service", 5.1, 6.3, -Math.PI / 2), t.pose("horloge", -5.3, 6.4, Math.PI / 2), t.pose("piano", -4.1, 11.1, 2.2, { libre: false }), t.pose("tableau", 5.55, 3.4, -Math.PI / 2, { y: 1.6, libre: true, s: 1.4 }), t.pose("tableau", -5.55, 9.6, Math.PI / 2, { y: 1.6, libre: true, s: 1.4 });
    for (const w of [4.3, 8.4]) t.pose("lustre", 0, w, 0, { y: 2.6, libre: true, s: 1.3 }), t.lampe(0, w, 2.9, 0.95, 8); [[0, 1.6], [0, 11.4], [-4.9, 6.4], [4.6, 5.2], [0, 6.3], [-4.6, 2.4], [4.6, 10]].forEach(([u, w]) => t.lieu("ronde", u, w)); t.lieu("chef", 0, 11.2, Math.PI), t.lieu("cadran", 0.95, 12.8, Math.PI, 1.3);
  },
  lessive: (t, n, e) => {
    // Six stretches of corridor; at the end of each, two ways, and one of them is a wall.
    Object.assign(t.p.habit, { mur: "faience", sol: "lino", plafond: "platre", ton: [0.95, 0.98, 1] }); let u = 0, w = 0; const W = 3; for (let k = 0; k < 6; k++) {
      const D = k ? 9.5 : 11, c = t.salle(u - W / 2, w, u + W / 2, w + D, 2.7); for (let q = 0; q < (k ? 3 : 2); q++) { const f = w + D * ((q + 1) / (k ? 4 : 3.4)) + e(-0.4, 0.4), s = t.R.r() < 0.5 ? -1 : 1, m = t.R.un(["panier", "laveuse", "banc", "cartons"] as Meuble[]); t.pose(m, u + s * (W / 2 - T(m)[0] / 2 - 0.06), f, 0), t.lieu("obstacle", u - s * 0.6, f); } for (const f of [0.25, 0.75]) t.pose("neon", u, w + D * f, 0, { y: 2.45, libre: true }), t.lampe(u, w + D * f, 2.2, 0.9, 6); void c;
      if (k === 5) { t.porte(t.loc.length - 1, "fond", 0.5, n); t.lieu("bout", u, w + D - 0.6); break; } const s = t.R.r() < 0.5 ? -1 : 1, L = 3.1, w1 = w + D, H = 2.7; t.salle(u - W / 2 - L, w1, u + W / 2 + L, w1 + 2.8, H), t.passage(false, w1, u - W / 2, u + W / 2, H); const nu = u + s * (L + 0.05); t.passage(false, w1 + 2.8, nu - W / 2 + 0.35, nu + W / 2 - 0.35, H); t.lieu(s < 0 ? "gauche" : "droite", u, w1 + 1.4), t.lieu("bon", nu, w1 + 2.4), t.lieu("mur", u - s * (L + 0.05), w1 + 2.5), t.lampe(nu, w1 + 1.4, 2, 1, 5), (t.p.lieux.bon[k].y = s), (u = nu), (w = w1 + 2.8);
    }
  },
  bassin: (t, n) => {
    Object.assign(t.p.habit, { mur: "piscine", sol: "faience", plafond: "platre", ton: [0.75, 0.98, 1] }); t.salle(-6, 0, 6, 15, 4.2), t.porte(0, "fond", 0.5, n).clef = true;
    // The pool: nobody walks there, except her.
    const b = t.boite(-3.4, 2.8, 3.4, 12.2, 0.02); t.pris.push(b), t.lieu("eau", -3.4, 2.8), t.lieu("eau", 3.4, 12.2);
    [[-5.72, 4.2, Math.PI / 2], [5.72, 8, -Math.PI / 2], [-5.72, 11.6, Math.PI / 2]].forEach(([u, w, a]) => (t.pose("vanne", u, w, a, { libre: true }), t.lieu("vanne", u - Math.sign(u) * 0.75, w, a))); [[4.9, 2.2], [-4.9, 7.9], [4.9, 12.9]].forEach(([u, w]) => (t.pose("tonneau", u, w, 0, { s: 0.75 }), t.pose("cloche", u, w, 0, { y: 0.63, s: 2.2, libre: true }), t.lieu("cloche", u, w - 0.1)));
    for (const [u, w, a] of [[-4.8, 1.6, 0.2], [5, 5, -1.4], [-4.9, 9.7, 1.6]] as const) t.pose("transat", u, w, a, { s: 0.9 }); for (const [u, w, a] of [[5.35, 10.2, -Math.PI / 2], [-5.35, 6.1, Math.PI / 2], [-5.35, 13.6, Math.PI / 2], [5.35, 3.6, -Math.PI / 2]] as const) { const o = t.pose("cabine", u, w, a); t.p.caches.push({ x: o.x, z: o.z, a: o.a, pose: t.p.poses.indexOf(o), prise: false }); }
    for (const w of [3.5, 7.5, 11.5]) t.pose("neon", 0, w, 0, { y: 3.9, libre: true, s: 1.4 }), t.lampe(0, w, 3.6, 0.8, 8.5); t.lieu("baigneuse", 0, 7.5, Math.PI);
  },
  separes: (t, n) => {
    // Two corridors side by side. Five times, three doors; the right one is written in the other corridor.
    Object.assign(t.p.habit, { mur: "chair", sol: "dents", plafond: "chair", ton: [1, 0.88, 0.84] }); t.salle(-2.6, 0, 2.6, 3.2, 2.9), t.lampe(0, 1.6, 2.4, 1.1); const L = 4.6; for (const s of [-1, 1]) { const u = s * 1.55; t.passage(false, 3.2, u - 0.57, u + 0.57); for (let k = 0; k < 5; k++) { const w = 3.2 + k * L, c = t.salle(s < 0 ? -4.4 : 0.35, w, s < 0 ? -0.35 : 4.4, w + L, 2.7), cu = s * 2.375; void c; t.lampe(cu, w + 2, 2.2, 0.8, 5), t.lieu(s < 0 ? "stationG" : "stationD", cu, w + L - 1.3, 0, 0); for (const d of [-1, 0, 1]) { const x = cu + d * 1.27; t.passage(false, w + L, x - 0.5, x + 0.5, 2.1), t.lieu(s < 0 ? "porteG" : "porteD", x, w + L, 0); } } }
    const w = 3.2 + 5 * L; t.salle(-4.4, w, 4.4, w + 3.6, 2.9), t.lampe(0, w + 1.8, 2.4, 1.2, 7), t.porte(t.loc.length - 1, "fond", 0.5, n), t.lieu("retrouve", 0, w + 1.6);
  },
  fin: (t, n) => {
    Object.assign(t.p.habit, { mur: "dechire", bas: "bois", sol: "damier", plafond: "caissons", ton: [0.9, 0.86, 0.82] }); t.salle(-5.2, 0, 5.2, 15, 4), t.porte(0, "fond", 0.5, n).clef = true; t.pose("ascenseur", 0, 14.8, Math.PI, { libre: true, s: 1.2 });
    t.pose("comptoir", 3.6, 3.4, -Math.PI / 2, { s: 1.15 }), t.pose("tableauclefs", 5.13, 3.4, -Math.PI / 2, { y: 1.35, libre: true }), t.lieu("concierge", 4.4, 3.4, -Math.PI / 2); for (const [u, w] of [[-2.4, 5.4], [2.4, 7.6], [-2.4, 9.8]]) t.pose("banquet", u, w, 0, { s: 0.8 }), t.p.caches.push({ ...t.xz(u, w), a: t.ang(Math.PI), pose: t.p.poses.length - 1, prise: false, sous: true });
    for (const [u, w, a] of [[-4.75, 3, Math.PI / 2], [4.75, 10.4, -Math.PI / 2], [-4.75, 12.4, Math.PI / 2], [4.75, 5.9, -Math.PI / 2]] as const) { const o = t.pose("armoire", u, w, a); t.p.caches.push({ x: o.x, z: o.z, a: o.a, pose: t.p.poses.indexOf(o), prise: false }); }
    [[-5.1, 7.4, Math.PI / 2], [5.1, 13, -Math.PI / 2]].forEach(([u, w, a]) => (t.pose("levier", u, w, a, { y: 1.05, s: 1.5, libre: true }), t.lieu("levier", u - Math.sign(u) * 0.6, w, a))); for (const [u, w] of [[-3.6, 1.2], [3.7, 0.9]]) t.pose("chariot", u, w, u); for (const w of [4, 10]) t.pose("lustre", 0, w, 0, { y: 2.8, libre: true, s: 1.4 }), t.lampe(0, w, 3, 0.9, 8.5); t.lampe(0, 14, 2.6, 0.9, 4.5);
    [[0, 2], [0, 6.6], [0, 12.6], [3.6, 9], [-3.8, 8], [-3.6, 13], [3.4, 12.4]].forEach(([u, w]) => t.lieu("ronde", u, w)), t.lieu("chef", 0, 12.4, Math.PI);
  },
};

// --- Moving about ----------------------------------------------------------------------------------------------------------------------------------
export const battant = (d: Porte): Boite => (d.axe ? { x0: d.x - 0.06, z0: d.z - LARGE / 2, x1: d.x + 0.06, z1: d.z + LARGE / 2, h: HP } : { x0: d.x - LARGE / 2, z0: d.z - 0.06, x1: d.x + LARGE / 2, z1: d.z + 0.06, h: HP });
export const dedans = (p: Piece, x: number, z: number, m = 0) => p.cases.some((c) => x >= c.x0 - m && x <= c.x1 + m && z >= c.z0 - m && z <= c.z1 + m);
export const portesDe = (l: Piece[]): Porte[] => { const s: Porte[] = []; for (const p of l) for (const d of [p.entree, ...p.sorties]) s.some((q) => q !== d && Math.abs(q.x - d.x) < 0.05 && Math.abs(q.z - d.z) < 0.05) || s.includes(d) || s.push(d); return s; };
/** One step, sliding along whatever is there. */
export function bouge(l: Piece[], x: number, z: number, dx: number, dz: number, r = RAYON, plus: Boite[] = []): Point {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.12)), b: Boite[] = [...plus]; for (const p of l) { if (!dedans(p, x, z, 1.4)) continue; for (const s of [p.murs, p.solides]) for (const m of s) if (m.x1 > x - 1.4 && m.x0 < x + 1.4 && m.z1 > z - 1.4 && m.z0 < z + 1.4) b.push(m); } for (const d of portesDe(l)) if (d.ouverte < 0.5) b.push(battant(d));
  for (let i = 0; i < n; i++) { (x += dx / n), (z += dz / n); for (let k = 0; k < 4; k++) { let ok = true; for (const c of b) { const qx = Math.max(c.x0, Math.min(c.x1, x)), qz = Math.max(c.z0, Math.min(c.z1, z)), ex = x - qx, ez = z - qz, d = Math.hypot(ex, ez); if (d >= r) continue; ok = false; if (d > 1e-5) (x = qx + (ex / d) * (r + 1e-4)), (z = qz + (ez / d) * (r + 1e-4)); else { const o = [x - c.x0, c.x1 - x, z - c.z0, c.z1 - z], m = o.indexOf(Math.min(...o)); m === 0 ? (x = c.x0 - r) : m === 1 ? (x = c.x1 + r) : m === 2 ? (z = c.z0 - r) : (z = c.z1 + r); } } if (ok) break; } }
  return { x, z };
}
/** Is there nothing in between? */
export function voit(l: Piece[], a: Point, b: Point, oeil = 1.45): boolean {
  const dx = b.x - a.x, dz = b.z - a.z, coupe = (q: Boite) => { let t0 = 0.001, t1 = 0.999; for (const [o, d, m, n] of [[a.x, dx, q.x0, q.x1], [a.z, dz, q.z0, q.z1]]) { if (Math.abs(d) < 1e-6) { if (o < m || o > n) return false; continue; } let u = (m - o) / d, v = (n - o) / d; if (u > v) [u, v] = [v, u]; (t0 = Math.max(t0, u)), (t1 = Math.min(t1, v)); if (t0 > t1) return false; } return true; };
  for (const p of l) { for (const m of p.murs) if (coupe(m)) return false; for (const s of p.solides) if (s.h > oeil && coupe(s)) return false; } for (const d of portesDe(l)) if (d.ouverte < 0.4 && coupe(battant(d))) return false; return true;
}
/** The floor, in squares of twenty centimetres. */
export class Sol {
  readonly x0: number; readonly z0: number; readonly W: number; readonly H: number; readonly plein: Uint8Array; private d = new Float32Array(0); private de = -1;
  constructor(l: Piece[], r = 0.24, eau = false) {
    const c = l.flatMap((p) => p.cases); (this.x0 = Math.min(...c.map((q) => q.x0)) - 0.2), (this.z0 = Math.min(...c.map((q) => q.z0)) - 0.2), (this.W = Math.ceil((Math.max(...c.map((q) => q.x1)) + 0.2 - this.x0) / 0.2)), (this.H = Math.ceil((Math.max(...c.map((q) => q.z1)) + 0.2 - this.z0) / 0.2)); const { W, H } = this, P = (this.plein = new Uint8Array(W * H).fill(1)), rem = (b: Boite, m: number, v: number) => { const a0 = Math.max(0, Math.ceil((b.x0 - m - this.x0) / 0.2 - 0.5)), a1 = Math.min(W - 1, Math.floor((b.x1 + m - this.x0) / 0.2 - 0.5)), c0 = Math.max(0, Math.ceil((b.z0 - m - this.z0) / 0.2 - 0.5)), c1 = Math.min(H - 1, Math.floor((b.z1 + m - this.z0) / 0.2 - 0.5)); for (let z = c0; z <= c1; z++) for (let x = a0; x <= a1; x++) P[x + z * W] = v; };
    for (const q of c) rem(q, 0.1, 0); for (const p of l) { for (const m of p.murs) rem(m, r, 1); for (const s of p.solides) (eau && s.h < 0.1) || rem(s, r, 1); } for (const d of portesDe(l)) if (d.ouverte < 0.5) rem(battant(d), 0.1, 1);
  }
  i(x: number, z: number) { const { W, H } = this; return Math.max(0, Math.min(W - 1, Math.floor((x - this.x0) / 0.2))) + W * Math.max(0, Math.min(H - 1, Math.floor((z - this.z0) / 0.2))); }
  xz(c: number): Point { return { x: this.x0 + ((c % this.W) + 0.5) * 0.2, z: this.z0 + (Math.floor(c / this.W) + 0.5) * 0.2 }; }
  /** How far everything is from there, on foot. */
  depuis(q: Point): Float32Array {
    let c0 = this.i(q.x, q.z); const { W, H, plein } = this; if (plein[c0]) { const o = c0; let m = 9; for (let r = 1; r < 8 && m > 8; r++) for (let z = -r; z <= r; z++) for (let x = -r; x <= r; x++) { const X = (o % W) + x, Z = Math.floor(o / W) + z; if (X < 0 || Z < 0 || X >= W || Z >= H || plein[X + Z * W]) continue; const e = Math.hypot(x, z); if (e < m) (m = e), (c0 = X + Z * W); } }
    if (c0 === this.de && this.d.length) return this.d; const d = new Float32Array(W * H).fill(1e9), f = [c0]; d[c0] = 0;
    for (let k = 0; k < f.length; k++) { const c = f[k], x = c % W, z = (c - x) / W; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { if (!i && !j) continue; const X = x + i, Z = z + j; if (X < 0 || Z < 0 || X >= W || Z >= H) continue; const n = X + Z * W; if (plein[n] || (i && j && (plein[x + Z * W] || plein[X + z * W]))) continue; const e = d[c] + (i && j ? 0.283 : 0.2); if (e < d[n] - 1e-4) (d[n] = e), f.push(n); } }
    (this.d = d), (this.de = c0); return d;
  }
  /** One step towards it: where to walk next. */
  vers(a: Point, b: Point): Point | null { const d = this.depuis(b), { W, H, plein } = this, c = this.i(a.x, a.z), x = c % W, z = (c - x) / W; let m = plein[c] ? 1e9 : d[c], s = -1; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) { const X = x + i, Z = z + j; if (X < 0 || Z < 0 || X >= W || Z >= H) continue; const n = X + Z * W; if (plein[n] || d[n] >= m) continue; if (!plein[c] && (Math.abs(i) > 1 || Math.abs(j) > 1) && plein[x + Math.sign(i) + (z + Math.sign(j)) * W]) continue; if (i && j && !plein[c] && (plein[x + Math.sign(i) + z * W] || plein[x + (z + Math.sign(j)) * W])) continue; (m = d[n]), (s = n); } return s < 0 ? null : this.xz(s); }
}
