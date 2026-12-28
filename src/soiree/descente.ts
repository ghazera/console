// Five floors down: which ones, tonight.
import { shuffle } from "./pinceau";
import type { Ronde } from "./textes";

/** What is played down there: first in the dark, last in front of the boiler. */
export const FROUSSES: Ronde[] = ["torches", "clin", "dort", "couloir", "hante", "guet", "allo", "flash", "esprit", "hurle"];
export const ETAGES = 5, BOUGIES = 3;
export interface Descente {
  bougies: number;
  /** The fuses have been put back. */
  fini?: true;
}
/** Five floors, never the same three in the middle; `use`: how many times each has been played. */
export function plan(use: (r: Ronde) => number, sans: (r: Ronde) => boolean): Ronde[] {
  const l = shuffle(FROUSSES.slice(1, -1)).filter((r) => !sans(r)).sort((a, b) => use(a) - use(b)).slice(0, 3), bouts = [FROUSSES[0], FROUSSES[FROUSSES.length - 1]].map((r) => (sans(r) ? null : r));
  const tout = [bouts[0], ...shuffle(l), bouts[1]].filter((r): r is Ronde => !!r);
  // Everything has been crossed out but one: it comes back.
  while (tout.length && tout.length < ETAGES) tout.splice(1, 0, tout[(tout.length * 2) % tout.length]);
  return tout.length ? tout : ["torches", "clin", "dort", "couloir", "hurle"];
}
