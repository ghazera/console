// Five forks, five ways of saying it, and one side each time.
import { VILLAGES } from "./mots-monde";
import { random, shuffle } from "./pinceau";
import type { Occasion } from "./textes";

type Sorte = "vers" | "simple" | "pas" | "boude" | "doute" | "vache";
export interface Fourche { sorte: Sorte; bon: -1 | 1; noms: [string, string]; dit: string; z: number }
const PAS = 880;
export function itineraire(une: (o: Occasion) => string): Fourche[] {
  const v = shuffle(VILLAGES), sortes: Sorte[] = ["vers", ...shuffle(["vers", "pas", "boude", "doute", "vache", "simple"] as Sorte[])].slice(0, 5) as Sorte[];
  return sortes.map((sorte, i) => {
    const bon = random() < 0.5 ? -1 : 1, noms: [string, string] = [v[i * 2], v[i * 2 + 1]], q = bon < 0 ? "gauche" : "droite", non = bon < 0 ? "droite" : "gauche";
    return { sorte, bon, noms, z: (i + 1) * PAS, dit: sorte === "vers" ? `gps_vers.${VILLAGES.indexOf(noms[bon < 0 ? 0 : 1])}` : une((sorte === "simple" ? `gps_${q}` : sorte === "pas" ? `gps_pas_${non}` : sorte === "vache" ? "gps_vache" : `gps_${sorte}_${q}`) as Occasion) };
  });
}
