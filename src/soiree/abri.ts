// One minute to empty a house, then the cellar: who eats, who drinks, who goes out, and what the wall wants. Rules only; nothing is drawn here.
import { abs, floor, max, min, sin } from "./pinceau.ts";

export type Outil = "radio" | "lampe" | "poele" | "masque" | "trousse" | "carte" | "hache" | "cartes" | "manuel" | "cadenas" | "insecticide" | "harmonica";
export type Hote = "mamie" | "kevin" | "marcel" | "chat";
export type Truc = "conserve" | "eau" | Outil | Hote;
export const OUTILS: Outil[] = ["radio", "lampe", "poele", "masque", "trousse", "carte", "hache", "cartes", "manuel", "cadenas", "insecticide", "harmonica"], HOTES: Hote[] = ["mamie", "kevin", "marcel", "chat"];
export const POIDS: Record<Truc, number> = { conserve: 1, eau: 2, radio: 2, lampe: 1, poele: 2, masque: 2, trousse: 2, carte: 1, hache: 2, cartes: 1, manuel: 1, cadenas: 1, insecticide: 1, harmonica: 1, mamie: 4, kevin: 4, marcel: 3, chat: 2 };
type Hasard = () => number;
const tire = <T>(l: readonly T[], h: Hasard): T => l[min(l.length - 1, floor(h() * l.length))];

// --- The cellar -----------------------------------------------------------------------------------------
export const PIECES = ["salon", "cuisine", "chambre", "bain", "bureau", "garage", "enfant", "buanderie", "veranda", "bar"] as const;
export type PieceM = (typeof PIECES)[number];
export type Id = "a" | "b" | Hote;
export type Fin = "faim" | "soif" | "fievre" | "dehors" | "parti" | "crevette";
export interface Perso { id: Id; faim: number; soif: number; blues: number; mal: number; fin: Fin | null; /** Back on that day. */ dehors: number; pull?: boolean }
export const SOIF = 4, FAIM = 6, BLUES = 5, PORTIONS = 2, JOURS = 14;
export type Issue = "armee" | "poulain" | "glaces" | "soleil" | "morts" | "crevettes";
export interface Abri {
  jour: number; gens: Perso[]; eau: number; vivres: number; outils: Outil[]; casses: Outil[];
  /** Three ways out, three steps each. */
  armee: number; poulain: number; glaces: number;
  vus: string[]; file: { id: string; jour: number }[]; journal: string[]; sortis: number; issue: Issue | null; graine: number;
}
/** What has gone down the hole, and who. Whoever was late has breathed the cloud. */
export function abri(sauves: readonly Truc[], retard: [boolean, boolean], h: Hasard = Math.random): Abri {
  const p = (id: Id): Perso => ({ id, faim: 0, soif: 0, blues: 0, mal: 0, fin: null, dehors: 0 }), gens = [p("a"), p("b"), ...HOTES.filter((k) => sauves.includes(k)).map(p)];
  retard.forEach((r, i) => r && ((gens[i].mal = 1), (gens[i].blues = 1)));
  const n = (k: Truc) => sauves.filter((x) => x === k).length;
  return { jour: 0, gens, eau: n("eau") * PORTIONS, vivres: n("conserve") * PORTIONS, outils: OUTILS.filter((k) => sauves.includes(k)), casses: [], armee: 0, poulain: 0, glaces: 0, vus: [], file: [], journal: [], sortis: 0, issue: null, graine: h() };
}
export const la = (a: Abri) => a.gens.filter((p) => !p.fin && !p.dehors), joueurs = (a: Abri) => a.gens.slice(0, 2).filter((p) => !p.fin), qui = (a: Abri, id: Id) => a.gens.find((p) => p.id === id);
export const peut = (a: Abri, k: Outil) => a.outils.includes(k) && !a.casses.includes(k);
/** The cat only drinks. Marcel only drinks too, but for other reasons. */
export const mange = (id: Id) => id !== "marcel" && id !== "chat";
export function sert(a: Abri, id: Id, quoi: "eau" | "vivres"): boolean {
  const p = qui(a, id);
  if (!p || p.fin || p.dehors || a[quoi] <= 0 || (quoi === "vivres" && !mange(id))) return false;
  const k = quoi === "eau" ? "soif" : "faim";
  if (p[k] <= 0) return false;
  // Mamie does wonders with a tin of ravioli.
  a[quoi]--, (p[k] = max(0, p[k] - (quoi === "eau" ? 3 : qui(a, "mamie") && !qui(a, "mamie")!.fin ? 5 : 3)));
  return true;
}
export type Nouvelle = { id: Id; quoi: "mort" | "revient" | "guerit" | "malade" | "part" };
/** The night falls, and does what nights do. */
export function nuit(a: Abri, h: Hasard = Math.random, jours = JOURS): Nouvelle[] {
  const l: Nouvelle[] = [], fin = (p: Perso, f: Fin) => ((p.fin = f), l.push({ id: p.id, quoi: f === "parti" || f === "crevette" ? "part" : "mort" }));
  a.jour++;
  for (const p of a.gens) {
    if (p.fin) continue;
    if (p.dehors) { if (p.dehors > a.jour) continue; p.dehors = 0; if (h() < 0.12) { fin(p, "dehors"); continue; } l.push({ id: p.id, quoi: "revient" }); }
    p.soif += p.id === "chat" ? 0.5 : 1, (p.faim += mange(p.id) ? 1 : 0);
    if (p.mal) { p.mal++; if (p.mal > 6 && h() < 0.3) { fin(p, "fievre"); continue; } if (p.mal > 2 && h() < 0.25) (p.mal = 0), l.push({ id: p.id, quoi: "guerit" }); }
    if (p.soif > SOIF) fin(p, "soif");
    else if (p.faim > FAIM) fin(p, "faim");
    else if (p.blues >= BLUES && p.id !== "chat") fin(p, p.id === "a" || p.id === "b" ? "crevette" : "parti");
  }
  // Those who are left count each other.
  if (l.some((x) => x.quoi === "mort")) for (const p of la(a)) p.blues = min(BLUES - 1, p.blues + 1);
  const v = joueurs(a);
  if (!v.length) a.issue = a.gens.slice(0, 2).every((p) => p.fin === "crevette") ? "crevettes" : "morts";
  else if (a.armee >= 3 && a.jour >= 7) a.issue = "armee";
  else if (a.poulain >= 3) a.issue = "poulain";
  else if (a.glaces >= 3) a.issue = "glaces";
  else if (a.jour >= jours) a.issue = "soleil";
  return l;
}

/** The knocks through the wall: when each one falls, in seconds. */
export const toque = (n: number, h: Hasard = Math.random): number[] => { const l = [0]; for (let i = 1; i < n; i++) l.push(l[i - 1] + tire([0.28, 0.28, 0.56, 0.84], h)); return l; };
/** Whether the answer sounds like the question. */
export const pareil = (a: number[], b: number[]) => { const n = b.length - 1, k = max(0.8, min(1.25, (a[n] - a[0]) / (b[n] - b[0]))); return a.length === b.length && a.every((x, i) => abs(x - a[0] - (b[i] - b[0]) * k) < 0.2 + 0.04 * i); };
/** Where the station is, tonight: it does not stay in place. */
export const onde = (graine: number, t: number) => 0.5 + 0.38 * sin(graine * 40 + t * 0.22) * (0.8 + 0.2 * sin(t * 0.6));
