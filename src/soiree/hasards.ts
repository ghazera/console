// Dice, twenty-one and flamingos, without a picture: the rules, and what Marcel makes of them.
import type { Place } from "./cartouches";

type Hasard = () => number;
export const ORDRE_TABLE: Place[] = [0, 2, 1];
export const suivant = (p: Place, ok: (p: Place) => boolean): Place | null => {
  for (let k = 1; k <= 3; k++) {
    const q = ORDRE_TABLE[(ORDRE_TABLE.indexOf(p) + k) % 3];
    if (ok(q)) return q;
  }
  return null;
};

// --- Four, two, one ---------------------------------------------------------------------------------------
/** What three dice are worth, what they are called, and what the loser owes. */
export function vaut(d: number[]): { n: number; nom: string; paie: number } {
  const s = [...d].sort((a, b) => b - a), k = s.join("");
  if (k === "421") return { n: 1000, nom: "421 !", paie: 3 };
  if (k === "111") return { n: 900, nom: "Trois as !", paie: 3 };
  if (s[1] === 1 && s[2] === 1) return { n: 800 + s[0], nom: `Deux as et un ${s[0]}`, paie: 2 };
  if (s[0] === s[2]) return { n: 700 + s[0], nom: `Trois ${s[0]}`, paie: 2 };
  if (s[0] - s[1] === 1 && s[1] - s[2] === 1) return { n: 680 + s[0], nom: `Suite ${s[2]}-${s[1]}-${s[0]}`, paie: 2 };
  // The worst there is has a pretty name.
  if (k === "221") return { n: 0, nom: "Nénette !", paie: 1 };
  return { n: Number(k), nom: s.join("-"), paie: 1 };
}
export const roule = (d: number[], garde: boolean[], h: Hasard = Math.random) => d.map((x, i) => (garde[i] ? x : 1 + Math.floor(h() * 6)));
/** What he keeps, and whether he throws again. `bat`: what must be beaten. */
export function pense421(d: number[], reste: number, bat: number, h: Hasard = Math.random): { stop: boolean; garde: boolean[] } {
  const v = vaut(d).n, garde = [false, false, false], prend = (x: number) => {
    const i = d.findIndex((y, k) => y === x && !garde[k]);
    if (i >= 0) garde[i] = true;
    return i >= 0;
  };
  if (!reste || v >= 800 || (v >= 680 && v > bat) || (bat > 0 && v > bat && v > 540 && h() < 0.7)) return { stop: true, garde };
  // Towards four, two, one; or towards aces.
  if (d.filter((x) => x === 1).length >= 2) prend(1), prend(1);
  else prend(4), prend(2), prend(1);
  if (garde.every(Boolean)) return { stop: true, garde };
  return { stop: false, garde };
}

// --- Twenty-one ------------------------------------------------------------------------------------------------
export interface Vingt {
  vies: number[];
  /** The first one of each is hidden. */
  mains: number[][];
  pioche: number[];
  stop: boolean[];
  refile: boolean[];
  tour: Place;
}
export const vingt = (vies: number, tour: Place): Vingt => ({ vies: [vies, vies, vies], mains: [[], [], []], pioche: [], stop: [false, false, false], refile: [false, false, false], tour });
export const somme = (l: number[]) => l.reduce((n, x) => n + x, 0);
export const enVie = (t: { vies: number[] }) => ([0, 1, 2] as Place[]).filter((p) => t.vies[p] > 0);
export function donne(t: Vingt, h: Hasard = Math.random) {
  // Twice one to eleven: enough for three, and nobody can count them after midnight.
  const l = [...Array(22)].map((_, i) => 1 + (i % 11));
  for (let i = l.length - 1; i > 0; i--) {
    const k = Math.floor(h() * (i + 1));
    [l[i], l[k]] = [l[k], l[i]];
  }
  t.mains = [0, 1, 2].map((p) => (t.vies[p] ? l.splice(0, 2) : []));
  t.pioche = l;
  t.stop = t.vies.map((v) => !v);
  t.refile = [false, false, false];
  if (!t.vies[t.tour]) t.tour = suivant(t.tour, (p) => t.vies[p] > 0)!;
}
export const finie = (t: Vingt) => t.stop.every(Boolean) || !t.pioche.length;
/** To whom an unwanted card goes: the next one who is still in. */
export const voisin = (t: Vingt, p: Place) => suivant(p, (q) => q !== p && t.vies[q] > 0);
/** One move. What was drawn, or whom it was given to; null: it is not allowed. */
export function joue(t: Vingt, p: Place, a: "carte" | "reste" | "refile"): { a: typeof a; c: number; a_qui: Place } | null {
  if (t.tour !== p || t.stop[p]) return null;
  let c = 0, q = p;
  if (a === "carte") {
    if (!t.pioche.length) return null;
    (c = t.pioche.pop()!), t.mains[p].push(c);
  } else if (a === "reste") t.stop[p] = true;
  else {
    const v = voisin(t, p);
    if (t.refile[p] || t.mains[p].length < 3 || v === null) return null;
    (c = t.mains[p].pop()!), t.mains[v].push(c), (t.refile[p] = true), (q = v);
    // Whoever was done has to think again.
    t.stop[v] = false;
  }
  t.tour = suivant(p, (k) => !t.stop[k]) ?? p;
  return { a, c, a_qui: q };
}
/** The further from twenty-one, the worse; over it, worse still. */
export const loin = (l: number[]) => (somme(l) > 21 ? 100 + somme(l) : 21 - somme(l));
export function verdict(t: Vingt): { perdants: Place[]; gagnants: Place[] } {
  const l = enVie(t), d = l.map((p) => loin(t.mains[p])), pire = Math.max(...d), mieux = Math.min(...d);
  return { perdants: pire === mieux ? [] : l.filter((_, i) => d[i] === pire), gagnants: l.filter((_, i) => d[i] === mieux) };
}
export function pense21(t: Vingt, ivre: number, h: Hasard = Math.random): "carte" | "reste" | "refile" {
  const s = somme(t.mains[2]), vus = ([0, 1] as Place[]).filter((p) => t.vies[p]).map((p) => somme(t.mains[p].slice(1)));
  if (s > 21) return !t.refile[2] && t.mains[2].length > 2 ? "refile" : "reste";
  if (s >= 20) return "reste";
  const menace = Math.max(0, ...vus) > 14 ? 1 : 0;
  return s < 15 + menace + (h() < 0.3 + ivre * 0.4 ? 2 : 0) ? "carte" : "reste";
}

// --- Four flamingos -------------------------------------------------------------------------------------------------
export const COUREURS = [{ nom: "Dudule", c: "#ff5d8f" }, { nom: "Genou Fragile", c: "#5cc9ff" }, { nom: "Tornade", c: "#ffc531" }, { nom: "Ma Tante", c: "#7be0a6" }] as const;
export const COUPS = ["banane", "cafe", "bisou"] as const;
export type Coup = (typeof COUPS)[number];
export interface Coureur {
  x: number;
  v: number;
  /** Seconds left of each trouble, or of each pleasure. */
  glisse: number;
  file: number;
  aime: number;
  forme: number;
  t: number;
  arrive: number;
}
export const depart = (h: Hasard = Math.random): Coureur[] => COUREURS.map(() => ({ x: 0, v: 0, glisse: 0, file: 0, aime: 0, forme: 0.92 + h() * 0.16, t: h() * 9, arrive: 0 }));
/** One small step. Whoever crosses the line gets a rank, from 1. */
export function court(l: Coureur[], dt: number, longueur = 24) {
  const n = l.filter((c) => c.arrive).length;
  let rang = n;
  const tete = Math.max(...l.map((c) => c.x));
  l.forEach((c) => {
    c.t += dt;
    // The last ones find their second wind: it stays open until the end.
    const elan = 1 + (tete - c.x) * 0.55, but = c.glisse > 0 || c.aime > 0 ? 0.04 : (1 / longueur) * c.forme * elan * (1 + 0.28 * Math.sin(c.t * 0.9 + c.forme * 40)) * (c.file > 0 ? 2.1 : 1);
    c.v += (but - c.v) * Math.min(1, dt * (c.glisse > 0 ? 9 : 3));
    c.glisse = Math.max(0, c.glisse - dt), (c.file = Math.max(0, c.file - dt)), (c.aime = Math.max(0, c.aime - dt));
    if (c.arrive) return void (c.x += c.v * dt * 0.7);
    c.x += c.v * dt;
    if (c.x >= 1) c.arrive = ++rang;
  });
}
export function coup(l: Coureur[], k: Coup, i: number): boolean {
  const c = l[i];
  if (!c || c.arrive) return false;
  if (k === "banane") (c.glisse = 1.5), (c.file = 0);
  else if (k === "cafe") (c.file = 2.2), (c.glisse = c.aime = 0);
  else c.aime = 2;
  return true;
}
/** Points for a rank: 1, 2, 3, 4. */
export const POINTS = [0, 3, 2, 1, 0];
