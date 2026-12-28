// What is drawn by lot when your faces are played with: which film, which questions, which strips.
import { CRITIQUES_FILM, DIALOGUES_FILM, TITRES_FILM } from "./mots-trombines.ts";
import type { Occasion } from "./textes";

type Hasard = () => number;
const autre = (i: number) => 1 - i, melange = <T>(l: readonly T[], h: Hasard = Math.random): T[] => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const k = Math.floor(h() * (i + 1)); [o[i], o[k]] = [o[k], o[i]]; } return o; };
// --- The trailer -------------------------------------------------------------------------------
export const VEHICULES = ["Un caddie", "Un pédalo", "Une tondeuse", "Une baignoire à roulettes"] as const;
export const POURSUIVANTS = ["Un congélateur", "Un canard géant", "Mamie Huguette", "Une photocopieuse"] as const;
export const PASSANTS = ["Un cochon en bouée", "Une machine à laver", "Un dromadaire", "Un parasol tout seul"] as const;
export const COULEURS = [["Rouge", "#e8453c"], ["Jaune", "#ffcf3f"], ["Vert", "#46b86a"], ["Bleu", "#3f9fe0"]] as const;
export const MONDES = ["Les raclettes", "Les feux rouges", "Le canard", "La chaussette", "Les clés"] as const;
export interface Film { monde: number; heros: number; danger: number; veh: number; qui: number; boum: number; passe: number; /** Who holds the other over the edge. */ tient: 0 | 1; dial: number; heure: number; etoiles: number[]; crit: number[]; titre: number; teinte: number }
export const JOURNAUX = ["Le Journal du Parking", "Télé Tupperware", "La voisine du dessous"] as const;
const de = (n: number, h: Hasard = Math.random) => Math.floor(h() * n);
export const tourne = (h: Hasard = Math.random): Film => ({ monde: de(5, h), heros: de(4, h), danger: de(4, h), veh: de(4, h), qui: de(4, h), boum: 2 + de(5, h), passe: de(4, h), tient: de(2, h) as 0 | 1, dial: de(DIALOGUES_FILM.length, h), heure: 1 + de(12, h), etoiles: [de(6, h), de(6, h), de(6, h)], crit: melange(CRITIQUES_FILM.map((_, i) => i), h).slice(0, 3), titre: de(TITRES_FILM.length, h), teinte: de(4, h) });
export interface Colle { dit: string; l: string[]; bon: number }
/** Everything asked was on the screen; every answer is one of four. */
export function questions(f: Film, noms: [string, string], h: Hasard = Math.random): Colle[] {
  const fixe = (dit: string, l: readonly string[], bon: number): Colle => { const o = melange(l.map((x, i) => [x, i === bon] as const), h); return { dit, l: o.map((x) => x[0]), bon: o.findIndex((x) => x[1]) }; };
  /** Four numbers in a row, one of which is right. */
  const nombres = (dit: string, n: number, lo: number, hi: number, suf = (x: number) => String(x)): Colle => { const a = Math.max(lo, Math.min(hi - 3, n - de(4, h))); return { dit, l: [0, 1, 2, 3].map((q) => suf(a + q)), bon: n - a }; };
  const autres = (n: number, sauf: number) => melange(Array.from({ length: n }, (_, i) => i).filter((i) => i !== sauf), h).slice(0, 3), m = autres(MONDES.length, f.monde), t = autres(TITRES_FILM.length, f.titre), q = de(3, h);
  return melange([
    nombres("Combien d’explosions ?", f.boum, 1, 8),
    fixe("Vous fuyez dans quoi ?", VEHICULES, f.veh),
    fixe("Qui vous poursuit ?", POURSUIVANTS, f.qui),
    fixe("Votre véhicule, de quelle couleur ?", COULEURS.map((c) => c[0]), f.teinte),
    fixe("Pendant le baiser, qu’est-ce qui passe derrière ?", PASSANTS, f.passe),
    fixe("Au bord du vide, qui tient l’autre ?", [noms[0], noms[1], "Une corde à linge", "Personne"], f.tient),
    nombres("Dans la cuisine, quelle heure est-il ?", f.heure, 1, 12, (x) => `${x} h`),
    nombres(`Combien d’étoiles pour ${JOURNAUX[q]} ?`, f.etoiles[q], 0, 5),
    fixe("Au début, c’est un monde où il est question de quoi ?", [f.monde, ...m].map((x) => MONDES[x]), 0),
    fixe("Le titre ?", [f.titre, ...t].map((x) => TITRES_FILM[x]), 0),
  ], h).slice(0, 5);
}
// --- The shredder ------------------------------------------------------------------------------
export interface Bande { q: 0 | 1 | 2; n: number; /** Upside down. */ v: boolean; x: number; y: number; a: number; de: number }
/** Four faces each, and what is wrong with the strips. */
export const TOURS: { n: number; t: number; p: "normale" | "colere" | "peur" | "amour"; envers: number; mele: number; oiseau: boolean; dit: Occasion }[] = [
  { n: 6, t: 45, p: "normale", envers: 0, mele: 0, oiseau: false, dit: "broy_un" },
  { n: 7, t: 55, p: "colere", envers: 3, mele: 0, oiseau: false, dit: "broy_deux" },
  { n: 7, t: 75, p: "peur", envers: 0, mele: 3, oiseau: false, dit: "broy_trois" },
  { n: 8, t: 100, p: "amour", envers: 2, mele: 3, oiseau: true, dit: "broy_quatre" },
];
/** What each has in front of them: the other's strips, all of them, but never where they belong. */
export function melee(k: (typeof TOURS)[number], h: Hasard = Math.random): Bande[][] {
  const l = [0, 1].map((i) => Array.from({ length: k.n }, (_, n) => ({ q: autre(i) as 0 | 1 | 2, n, v: false, x: 0, y: 0, a: 0, de: 0 })));
  const pris = [0, 1].map(() => melange(Array.from({ length: k.n }, (_, n) => n)).slice(0, k.mele));
  pris[0].forEach((a, q) => { const b = pris[1][q], s = l[0][a]; (l[0][a] = l[1][b]), (l[1][b] = s); });
  if (k.oiseau) [0, 1].forEach((i) => l[i].push({ q: 2, n: 2 + Math.floor(h() * 4), v: false, x: 0, y: 0, a: 0, de: 0 }));
  return l.map((b) => { let r = b; for (let e = 0; e < 40; e++) { r = melange(b); if (r.filter((x, n) => x.n === n).length < 2) break; } melange(r.filter((x) => x.q < 2)).slice(0, k.envers).forEach((x) => (x.v = true)); return r; });
}
export const recolle = (b: Bande[], i: number, n: number) => b.length === n && b.every((x, q) => x.q === autre(i) && x.n === q && !x.v);

