// Four doors, what is behind them, and what he lets slip.
import { pick, random, shuffle } from "./pinceau";

/** What he sees, hears or smells, where he is; and what is written on the plan. */
export const INDICES: Record<string, string> = { horloge: "L’horloge", gaz: "La gazinière", bain: "La baignoire", lit: "Le lit", manteaux: "Les manteaux", piano: "Le piano", fenetre: "La fenêtre", miroir: "Le miroir", carrelage: "Le carrelage", frigo: "Le frigo", poupees: "Les poupées", livres: "Les livres", lessive: "La lessive", bougies: "Les bougies", tapis: "Le tapis" };
export const NOMS_P = ["Porte 1", "Porte 2", "Porte 3", "Porte 4"];
/** Four rooms, three things in each: every second thing is in two of them. */
export function plan4(): string[][] {
  const l = shuffle(Object.keys(INDICES)), p: string[][] = [[], [], [], []];
  // Two that are shared by two doors, around the house; one that is only there.
  for (let k = 0; k < 4; k++) p[k].push(l[k]), p[(k + 1) % 4].push(l[k]);
  for (let k = 0; k < 4; k++) p[k].push(l[4 + k]);
  return p.map(shuffle);
}
/** What he says, before he tries door `k`: first what leaves a doubt, then what does not. */
export function aveux(p: string[][], k: number, clair = true): string[] {
  const doubles = p[k].filter((x) => p.filter((q) => q.includes(x)).length > 1), seul = p[k].find((x) => !doubles.includes(x))!;
  return clair || random() < 0.5 ? [pick(doubles), seul] : shuffle(doubles);
}
