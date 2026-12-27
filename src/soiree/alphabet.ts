// What the dead spell, and where the letters are.
import { cos, sin } from "./pinceau";

/** Six letters each; never the same letter twice in a row. */
export const MOTS_MORTS = ["TUYAUX", "SIPHON", "CAMION", "CACHOT", "POULET", "BAVOIR", "FLAMBE", "TARTRE", "MOUFLE", "PATINS", "SAUCES", "BIDETS", "RADIUS", "CORNET", "PLOMBS", "BOUDIN", "CANARD", "NOUGAT", "MOULES", "RADOTE", "CORNES", "LAPINS", "PANTIN", "SOUPES", "BIGOTE", "GENOUX"];
/** Where each letter is on the board: two arcs, as it should be. */
export const LETTRES: Record<string, [number, number]> = {};
[..."ABCDEFGHIJKLM"].forEach((c, i) => { const a = -1.04 + (i / 12) * 2.08; LETTRES[c] = [800 + sin(a) * 640, 640 - cos(a) * 330 + 40]; });
[..."NOPQRSTUVWXYZ"].forEach((c, i) => { const a = -1 + (i / 12) * 2; LETTRES[c] = [800 + sin(a) * 600, 770 - cos(a) * 290 + 26]; });
