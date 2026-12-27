// The corridor, on paper: what is in it, what may have changed, and the way through. Nothing is drawn here.
export type Gens = "nadia" | "moussa" | "armand" | "solene" | "linh" | "yvon" | "odette" | "ferrand" | "ingrid" | "bruno";
export const GENS_MUR: Gens[] = ["nadia", "moussa", "armand", "solene", "linh", "yvon", "odette", "ferrand", "ingrid", "bruno"];
export type Decor = "hotel" | "bains";
export interface Porte { s: -1 | 1; z: number; n: string; /** Which side the handle is; 0: none. */ poignee: -1 | 0 | 1; /** Radians. */ ouverte: number; /** Fingers around the edge. */ main?: boolean; mot?: string }
export interface Cadre { s: -1 | 1; z: number; qui: Gens; mine: "jour" | "vrai" | "clair-ferme" | "vide"; envers?: boolean }
export interface Passant { /** `-dos`: he comes on walking backwards. */ mine: "" | "-sourire" | "-vide" | "-dos"; k: number; deux?: boolean; mur?: boolean; court?: boolean }
export interface Contenu {
  decor: Decor;
  portes: Porte[];
  cadres: Cadre[];
  lampes: { s: -1 | 1; z: number; on: boolean }[];
  rouge: boolean;
  /** All the lights go out, half way. */
  noir: boolean;
  papier: "" | "-yeux";
  sol: "" | "-bleue";
  sortie: string;
  fleche: number;
  pendule: "" | "envers" | "folle" | "sans";
  plante: "" | "-morte" | "absente";
  extincteur: boolean;
  /** Where the shoes are, and how many pairs. */
  chaussures: number;
  traces: boolean;
  tache: boolean;
  large: number;
  haut: number;
  passant: Passant | null;
  femme: boolean;
  son: "" | "souffle" | "toc" | "echo";
}
export const L = 20, W = 3, H = 2.6, D = 5;
type Regle = [mot: string, faire: (c: Contenu, r: () => number) => void, ou?: Decor];
const p = (c: Contenu, r: () => number) => c.portes[1 + Math.floor(r() * (c.portes.length - 1))];
const f = (c: Contenu, r: () => number) => c.cadres[Math.floor(r() * c.cadres.length)];
/** What may have changed, and how it is said afterwards. */
export const ANOMALIES = {
  vide: ["Il n’y avait plus personne dans le cadre", (c, r) => void (f(c, r).mine = "vide")],
  regard: ["Le portrait avait changé d’yeux", (c, r) => void (f(c, r).mine = "vrai")],
  envers: ["Un portrait était à l’envers", (c, r) => void (f(c, r).envers = true)],
  meme: ["C’était la même personne sur tous les portraits", (c) => c.cadres.forEach((x) => (x.qui = c.cadres[0].qui))],
  dorment: ["Tous les portraits fermaient les yeux", (c) => c.cadres.forEach((x) => (x.mine = "clair-ferme"))],
  numero: ["Deux portes avaient le même numéro", (c) => void (c.portes[2].n = c.portes[1].n)],
  ouverte: ["Une porte était entrouverte", (c, r) => void (p(c, r).ouverte = 0.42)],
  doigts: ["Quelqu’un tenait la porte", (c, r) => { const x = p(c, r); (x.ouverte = 0.16), (x.main = true); }],
  poignee: ["Une poignée avait changé de côté", (c, r) => { const x = p(c, r); x.poignee = -x.poignee as 1 | -1; }],
  sans: ["Une porte n’avait plus de poignée", (c, r) => void (p(c, r).poignee = 0)],
  moins: ["Il manquait une porte", (c, r) => void c.portes.splice(1 + Math.floor(r() * (c.portes.length - 1)), 1)],
  plus: ["Il y avait une porte de trop", (c) => { const a = c.portes.filter((x) => x.s < 0), z = (a[0].z + a[1].z) / 2; c.cadres = c.cadres.filter((x) => x.s > 0 || Math.abs(x.z - z) > 1.2), c.lampes = c.lampes.filter((x) => x.s > 0 || Math.abs(x.z - z) > 0.8), c.portes.push({ s: -1, z, n: "0", poignee: 1, ouverte: 0 }); }],
  aide: ["« Aidez-moi », sur la poignée", (c) => void (c.portes.find((x) => x.mot)!.mot = "AIDEZ-MOI")],
  eteinte: ["Une lampe était éteinte", (c, r) => void (c.lampes[1 + Math.floor(r() * (c.lampes.length - 2))].on = false)],
  rouge: ["La lumière était rouge", (c) => void (c.rouge = true)],
  noir: ["La lumière s’est éteinte. Vous n’étiez plus seuls", (c) => void (c.noir = true)],
  tapis: ["Le tapis avait changé de couleur", (c) => void (c.sol = "-bleue"), "hotel"],
  yeux: ["Le papier peint vous regardait", (c) => void (c.papier = "-yeux"), "hotel"],
  reste: ["« SORTIE » était devenu « RESTEZ »", (c) => void (c.sortie = "RESTEZ")],
  fleche: ["La flèche montrait le sol", (c) => void (c.fleche = 1)],
  pendule: ["L’horloge tournait à l’envers", (c) => void (c.pendule = "envers")],
  aiguilles: ["L’horloge n’avait plus d’aiguilles", (c) => void (c.pendule = "sans")],
  morte: ["La plante était morte", (c) => void (c.plante = "-morte")],
  plante: ["La plante avait disparu", (c) => void (c.plante = "absente")],
  extincteur: ["L’extincteur avait disparu", (c) => void (c.extincteur = false)],
  chaussures: ["Il y avait des chaussures devant toutes les portes", (c) => void (c.chaussures = 9)],
  pieds: ["Quelqu’un était passé pieds nus", (c) => void (c.traces = true)],
  tache: ["Il y avait une tache au plafond", (c) => void (c.tache = true)],
  etroit: ["Le couloir s’était resserré", (c) => void (c.large = 0.7)],
  bas: ["Le plafond était descendu", (c) => void (c.haut = 0.84)],
  sourire: ["L’homme souriait", (c) => void (c.passant!.mine = "-sourire")],
  aveugle: ["L’homme n’avait pas d’yeux", (c) => void (c.passant!.mine = "-vide")],
  recule: ["L’homme marchait à reculons", (c) => void (c.passant!.mine = "-dos")],
  geant: ["L’homme touchait le plafond", (c) => void (c.passant!.k = 1.42)],
  deux: ["L’homme était deux", (c) => void (c.passant!.deux = true)],
  mur: ["L’homme regardait le mur", (c) => void (c.passant!.mur = true)],
  personne: ["Vous n’avez croisé personne", (c) => void (c.passant = null)],
  court: ["Il courait", (c) => void (c.passant!.court = true)],
  femme: ["Une femme attendait au bout, de dos", (c) => void (c.femme = true)],
  souffle: ["Quelqu’un respirait", (c) => void (c.son = "souffle")],
  toc: ["On frappait, de l’intérieur", (c) => void (c.son = "toc")],
  echo: ["Il y avait un pas de plus que les vôtres", (c) => void (c.son = "echo")],
} satisfies Record<string, Regle>;
export type Anomalie = keyof typeof ANOMALIES;
export const motDe = (a: Anomalie) => ANOMALIES[a][0] as string;
/** What may happen in this place; the loud ones are kept for later. */
export const possibles = (d: Decor) => (Object.keys(ANOMALIES) as Anomalie[]).filter((a) => { const o = (ANOMALIES[a] as Regle)[2]; return !o || o === d; });
export const FORTES: Anomalie[] = ["noir", "court", "geant", "rouge", "doigts", "femme", "yeux", "aveugle"];
/** Everything as it should be. */
export function modele(decor: Decor, r: () => number = Math.random): Contenu {
  const g = [...GENS_MUR];
  for (let i = g.length - 1; i; i--) { const k = Math.floor(r() * (i + 1)); [g[i], g[k]] = [g[k], g[i]]; }
  const n = 10 * (1 + Math.floor(r() * 8)), m = r() < 0.5 ? 1 : -1, s = (x: number) => (x * m) as 1 | -1, b = r() * 0.6 - 0.3;
  const portes: Porte[] = ([[-1, -3.2], [1, -6.1], [-1, -10.4], [1, -13.2], [-1, -17.4]] as const).map(([c, z], i) => ({ s: s(c), z: z + b, n: String(n + i + 1), poignee: s(c) > 0 ? -1 : 1, ouverte: 0 }));
  portes[3].mot = "Ne pas déranger";
  return {
    decor, portes, rouge: false, noir: false, papier: "", sol: "", sortie: "SORTIE", fleche: 0, pendule: "", plante: "", extincteur: true, chaussures: 1 + 2 * Math.floor(r() * 2), traces: false, tache: false, large: 1, haut: 1, femme: false, son: "",
    cadres: ([[1, -3.1], [-1, -6.7], [1, -9.6], [-1, -14], [1, -16.9]] as const).map(([c, z], i) => ({ s: s(c), z: z + b, qui: g[i], mine: "jour" })),
    lampes: ([[1, -1.4], [-1, -4.95], [1, -7.9], [-1, -8.6], [1, -11.4], [-1, -12.2], [1, -15.1], [-1, -19]] as const).map(([c, z]) => ({ s: s(c), z: z + b, on: true })),
    passant: { mine: "", k: 1 },
  };
}
export function change(c: Contenu, a: Anomalie | null, r: () => number = Math.random): Contenu {
  const n = JSON.parse(JSON.stringify(c)) as Contenu;
  if (a) (ANOMALIES[a] as Regle)[1](n, r);
  return n;
}
/** What the next corridors will be: first a look around, then two out of three are wrong; never three quiet ones in a row, the loud ones after the second floor. */
export function programme(decor: Decor, n: number, vus: string[], r: () => number = Math.random): (Anomalie | null)[] {
  const tri = (l: Anomalie[]) => l.map((a) => [r() + (vus.includes(a) ? 10 + vus.indexOf(a) : 0), a] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const doux = tri(possibles(decor).filter((a) => !FORTES.includes(a))), fort = tri(possibles(decor).filter((a) => FORTES.includes(a))), l: (Anomalie | null)[] = [];
  for (let i = 0; i < n; i++) {
    const calme = l.length > 1 && !l[i - 1] && !l[i - 2] ? 0 : i && !l[i - 1] ? 0.18 : 0.4;
    l.push(r() < calme ? null : i > 1 && (i % 3 === 2 || r() < 0.25) && fort.length ? fort.shift()! : doux.shift() ?? null);
  }
  return l;
}
// --- The way through ---------------------------------------------------------------------------
/** From behind the corner, down the corridor, and behind the next corner. `s`: metres walked. */
const R = 1.15, Q = (R * Math.PI) / 2, A = D - 1.9 - R, B = L + 3 - 2 * R;
export const BOUT = A + Q + B + Q + 1.9 - R;
/** Where the corridor itself begins and ends. */
export const DEBUT = A + Q, FIN = A + Q + B;
export function chemin(s: number): { x: number; z: number; /** 0: down the corridor (-z); positive: to the left. */ cap: number } {
  if (s < A) return { x: D - 1.9 - s, z: 1.5, cap: Math.PI / 2 };
  s -= A;
  if (s < Q) { const a = s / R; return { x: R - R * Math.sin(a), z: 1.5 - R + R * Math.cos(a), cap: Math.PI / 2 - a }; }
  s -= Q;
  if (s < B) return { x: 0, z: 1.5 - R - s, cap: 0 };
  s -= B;
  const z = -L - 1.5 + R;
  if (s < Q) { const a = s / R; return { x: -R + R * Math.cos(a), z: z - R * Math.sin(a), cap: a }; }
  return { x: -R - (s - Q), z: z - R, cap: Math.PI / 2 };
}
