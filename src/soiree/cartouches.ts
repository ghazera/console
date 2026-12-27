// The blunderbuss, without a picture: what is in the barrel, who still stands, and what Marcel would do about it.

/** Left, right, and Marcel. */
export type Place = 0 | 1 | 2;
/** A cream pie, or a fart. */
export type Coup = "tarte" | "prout";
export type Outil = "loupe" | "biere" | "entonnoir" | "menottes" | "camembert" | "telephone" | "main" | "spatule";
export const OUTILS: Outil[] = ["loupe", "biere", "entonnoir", "menottes", "camembert", "telephone", "main", "spatule"];
/** On somebody else. */
export const VISE: Outil[] = ["menottes", "main"];
/** On the table in front of each, at most. */
export const POCHES = 4;
export interface Table {
  vies: number[];
  max: number;
  outils: Outil[][];
  /** What is still in the barrel: the first one leaves first. */
  file: Coup[];
  /** What has left it since it was last loaded. */
  parties: Coup[];
  tour: Place;
  /** The funnel is on: the next shot counts twice. */
  double: boolean;
  /** Tied up: misses a turn. */
  lie: boolean[];
  /** What each knows of the barrel, shell by shell. */
  sait: (Coup | null)[][];
  /** The last one who hit each: one does not forget. */
  rancune: (Place | -1)[];
}
type Hasard = () => number;
const parmi = <T>(l: readonly T[], h: Hasard) => l[Math.floor(h() * l.length)];
/** From left to right, as one sees them: Marcel sits in the middle. */
const ORDRE: Place[] = [0, 2, 1];
/** How hard each game of the night is: lives, and what falls on the table at each loading. */
export const NIVEAUX = [{ vies: 2, outils: 1 }, { vies: 3, outils: 2 }, { vies: 4, outils: 3 }] as const;

export const dresse = (vies: number, tour: Place): Table => ({ vies: [vies, vies, vies], max: vies, outils: [[], [], []], file: [], parties: [], tour, double: false, lie: [false, false, false], sait: [[], [], []], rancune: [-1, -1, -1] });
export const debout = (t: Table) => ([0, 1, 2] as Place[]).filter((p) => t.vies[p] > 0);
export const compte = (l: Coup[]) => [l.filter((c) => c === "tarte").length, l.filter((c) => c === "prout").length] as const;
/** Two to seven shells, always one of each. */
export function charge(t: Table, combien: number, h: Hasard = Math.random) {
  const n = 2 + Math.floor(h() * (2 + Math.min(4, t.max))), tartes = Math.max(1, Math.min(n - 1, Math.round(n * (0.36 + h() * 0.28)))), l: Coup[] = Array.from({ length: n }, (_, i) => (i < tartes ? "tarte" : "prout"));
  for (let i = n - 1; i > 0; i--) {
    const k = Math.floor(h() * (i + 1));
    [l[i], l[k]] = [l[k], l[i]];
  }
  t.file = l;
  t.parties = [];
  t.double = false;
  t.sait = [0, 1, 2].map(() => l.map(() => null));
  const recu: Outil[][] = [[], [], []];
  for (const p of debout(t)) while (recu[p].length < combien && t.outils[p].length < POCHES) {
    // Nobody needs cheese when nobody is hurt; and never three of a kind.
    const k = parmi(OUTILS.filter((o) => (o !== "camembert" || t.vies[p] < t.max || h() < 0.3) && t.outils[p].filter((x) => x === o).length < 2 && (o !== "main" || recu[p].length)), h);
    recu[p].push(k), t.outils[p].push(k);
  }
  return recu;
}
const part = (t: Table) => {
  const c = t.file.shift()!;
  t.parties.push(c);
  t.sait.forEach((s) => s.shift());
  return c;
};
export interface Tir {
  coup: Coup;
  degats: number;
  /** A fart in one's own face: one plays again. */
  rejoue: boolean;
  sorti: boolean;
}
export function tire(t: Table, cible: Place): Tir {
  const de = t.tour, coup = part(t), degats = coup === "tarte" ? Math.min(t.vies[cible], t.double ? 2 : 1) : 0;
  t.vies[cible] -= degats;
  t.double = false;
  if (degats && cible !== de) t.rancune[cible] = de;
  const sorti = degats > 0 && !t.vies[cible];
  if (sorti) t.outils[cible] = [], (t.lie[cible] = false);
  return { coup, degats, rejoue: coup === "prout" && cible === de, sorti };
}
/** Whose turn it is now; those who are tied up are passed over once. */
export function suivant(t: Table) {
  const passes: Place[] = [];
  for (let k = 0; k < 6; k++) {
    t.tour = ORDRE[(ORDRE.indexOf(t.tour) + 1) % 3];
    if (!t.vies[t.tour]) continue;
    if (!t.lie[t.tour]) break;
    t.lie[t.tour] = false;
    passes.push(t.tour);
  }
  return passes;
}
export interface Effet {
  k: Outil;
  /** Seen: which shell from now, and what it is. */
  vu?: [rang: number, coup: Coup];
  ejecte?: Coup;
  cible?: Place;
  pris?: Outil;
}
/** Can it be used, now? */
export function sert(t: Table, p: Place, k: Outil): boolean {
  if (!t.outils[p].includes(k) || !t.file.length) return false;
  if (k === "entonnoir") return !t.double;
  if (k === "camembert") return t.vies[p] < t.max;
  if (k === "loupe") return !t.sait[p][0];
  if (k === "telephone") return t.file.length > 1;
  if (k === "menottes") return debout(t).some((q) => q !== p && !t.lie[q]);
  if (k === "main") return debout(t).some((q) => q !== p && t.outils[q].length);
  return true;
}
export const cibles = (t: Table, p: Place, k: Outil) => debout(t).filter((q) => q !== p && (k === "main" ? t.outils[q].length > 0 : !t.lie[q]));
export function utilise(t: Table, p: Place, k: Outil, sur: Place | null, h: Hasard = Math.random): Effet | null {
  if (!sert(t, p, k)) return null;
  let cible: Place | undefined;
  if (VISE.includes(k)) {
    const l = cibles(t, p, k);
    cible = sur !== null && l.includes(sur) ? sur : parmi(l, h);
  }
  t.outils[p].splice(t.outils[p].indexOf(k), 1);
  const e: Effet = { k, cible };
  if (k === "loupe") (t.sait[p][0] = t.file[0]), (e.vu = [0, t.file[0]]);
  else if (k === "telephone") {
    const l = t.file.map((_, i) => i).filter((i) => i && !t.sait[p][i]), i = parmi(l.length ? l : [1], h);
    (t.sait[p][i] = t.file[i]), (e.vu = [i, t.file[i]]);
  } else if (k === "biere") e.ejecte = part(t);
  else if (k === "entonnoir") t.double = true;
  else if (k === "camembert") t.vies[p]++;
  else if (k === "menottes") t.lie[cible!] = true;
  else if (k === "main") {
    const l = t.outils[cible!], i = Math.floor(h() * l.length);
    e.pris = l.splice(i, 1)[0];
    t.outils[p].push(e.pris);
  } else {
    const inv = (c: Coup | null): Coup | null => c && (c === "tarte" ? "prout" : "tarte");
    t.file[0] = inv(t.file[0])!;
    t.sait.forEach((s) => (s[0] = inv(s[0])));
  }
  return e;
}
export type Idee = { a: "outil"; k: Outil; c: Place | null } | { a: "feu"; c: Place };
/** What a flamingo makes of it. `ivre`: 0..1, how badly he counts. `juste`: how many of each had been loaded. */
export function pense(t: Table, p: Place, ivre: number, h: Hasard = Math.random): Idee {
  const moi = t.sait[p], reste = [...t.file], [tartes] = compte(reste), connus = moi.map((s, i) => (s ? i : -1)).filter((i) => i >= 0), vues = connus.filter((i) => moi[i] === "tarte").length;
  // He counts what is left, minus what he has seen; and he counts less and less well.
  let q = moi[0] ? (moi[0] === "tarte" ? 1 : 0) : (tartes - vues) / Math.max(1, reste.length - connus.length);
  const flou = ivre * 0.4;
  if (!moi[0]) q = Math.max(0, Math.min(1, q + (h() - 0.5) * flou));
  const a = (k: Outil) => sert(t, p, k), autres = debout(t).filter((x) => x !== p), sait = q >= 0.99 || q <= 0.01;
  // The one who hit him; or the one who is easiest to finish.
  const proie = t.rancune[p] >= 0 && t.vies[t.rancune[p]] > 0 && h() < 0.55 ? (t.rancune[p] as Place) : h() < 0.6 ? autres.reduce((m, x) => (t.vies[x] < t.vies[m] ? x : m), parmi(autres, h)) : parmi(autres, h);
  if (h() > ivre * 0.5) {
    if (a("camembert")) return { a: "outil", k: "camembert", c: null };
    if (a("main") && h() < 0.7) return { a: "outil", k: "main", c: null };
    if (!sait && a("loupe")) return { a: "outil", k: "loupe", c: null };
    if (a("telephone") && h() < 0.6) return { a: "outil", k: "telephone", c: null };
    if (!sait && a("biere") && q > 0.3 && q < 0.7) return { a: "outil", k: "biere", c: null };
    if (q <= 0.01 && a("spatule")) return { a: "outil", k: "spatule", c: null };
    if (q > 0.5 && a("menottes") && t.file.length > 1) return { a: "outil", k: "menottes", c: proie };
    if (q >= 0.74 && a("entonnoir") && t.vies[proie] > 1) return { a: "outil", k: "entonnoir", c: null };
  }
  return { a: "feu", c: q > 0.5 || (q === 0.5 && h() < 0.65) ? proie : p };
}
