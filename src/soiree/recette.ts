// The trapped shaker: four bottles for one, a page of rules for the other. The first true rule wins.
import { floor, pick, random, shuffle } from "./pinceau";
import type { Bouteille } from "./vues";

export const COULEURS = ["rouge", "jaune", "bleue", "verte"] as const, FORMES = ["ronde", "longue", "carrée"] as const, SIGNES = ["lune", "étoile", "cactus", "moustache", "poisson", "cœur"] as const;
const RANG = ["la première", "la deuxième", "la troisième", "la dernière"], AVEC: Record<Bouteille["signe"], string> = { lune: "à la lune", étoile: "à l’étoile", cactus: "au cactus", moustache: "à la moustache", poisson: "au poisson", cœur: "au cœur" };
export interface Page {
  rang: Bouteille[];
  regles: string[];
  /** The bottle to pour. */
  bonne: number;
}
type Test = [dit: string, vrai: (r: Bouteille[]) => boolean];
const count = (r: Bouteille[], f: (b: Bouteille) => boolean) => r.filter(f).length;
function tests(): Test[] {
  const c = pick(COULEURS), d = pick(COULEURS.filter((x) => x !== c)), s = pick(SIGNES), z = pick(SIGNES.filter((x) => x !== s)), f = pick(FORMES), h = pick(FORMES.filter((x) => x !== f)), n = floor(random() * 4);
  return [
    [`Aucune bouteille ${c}`, (r) => !count(r, (b) => b.couleur === c)],
    [`Deux bouteilles ${d}s, ou plus`, (r) => count(r, (b) => b.couleur === d) > 1],
    [`Il y a ${s === "étoile" || s === "lune" || s === "moustache" ? "une" : "un"} ${s}`, (r) => count(r, (b) => b.signe === s) > 0],
    [`Pas de ${z}`, (r) => !count(r, (b) => b.signe === z)],
    [`${RANG[n][0].toUpperCase()}${RANG[n].slice(1)} est ${f}`, (r) => r[n].forme === f],
    [`${RANG[3 - n][0].toUpperCase()}${RANG[3 - n].slice(1)} est ${c}`, (r) => r[3 - n].couleur === c],
    [`Plus de ${f}s que de ${h}s`, (r) => count(r, (b) => b.forme === f) > count(r, (b) => b.forme === h)],
  ];
}
/** What to pour, said without doubt possible: by its place, or by what it alone has. */
function ordres(r: Bouteille[]): [string, number][] {
  const out: [string, number][] = RANG.map((x, i) => [x, i]);
  r.forEach((b, i) => {
    if (count(r, (x) => x.couleur === b.couleur) === 1) out.push([`la ${b.couleur}`, i], [`la ${b.couleur}`, i]);
    if (count(r, (x) => x.forme === b.forme) === 1) out.push([`la ${b.forme}`, i]);
    if (count(r, (x) => x.signe === b.signe) === 1) out.push([`celle ${AVEC[b.signe]}`, i], [`celle ${AVEC[b.signe]}`, i]);
  });
  return out;
}
export function page(): Page {
  const signs = shuffle(SIGNES), rang: Bouteille[] = Array.from({ length: 4 }, (_, i) => ({ couleur: pick(COULEURS), forme: pick(FORMES), signe: signs[i] })), all = shuffle(tests()), wrong = all.filter(([, t]) => !t(rang)), right = all.filter(([, t]) => t(rang)), regles: string[] = [];
  const any = () => pick([...RANG, ...COULEURS.map((c) => `la ${c}`), ...SIGNES.map((s) => `celle ${AVEC[s]}`)]), write = (test: string, what: string) => regles.push(`${test} : ${what}.`);
  const [what, bonne] = pick(ordres(rang)), before = wrong.slice(0, 1 + floor(random() * 2));
  before.forEach(([t]) => write(t, any()));
  // Sometimes nothing is true, and the last line decides.
  if (right.length && (wrong.length < 2 || random() < 0.8)) {
    write(right[0][0], what);
    const more = all.filter((x) => x !== right[0] && !before.includes(x))[0];
    if (more && regles.length < 3) write(more[0], any());
    regles.push(`Sinon : ${any()}.`);
  } else {
    wrong.slice(before.length, 3).forEach(([t]) => write(t, any()));
    regles.push(`Sinon : ${what}.`);
  }
  return { rang, regles, bonne };
}
