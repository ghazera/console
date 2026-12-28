// « Sous-entendus »: twenty beer mats. Each of the two sees what the other one has to find, and what will burn them both.
type Hasard = () => number;
export type Moi = 0 | 1;
/** What a mat is, for whoever gives the words. */
export type Cle = "oui" | "non" | "mort";
export const CARTES_S = 20, TOURS_S = 8, A_TROUVER = 12, AIDES = 2;
/** The two keys, put together: seven each, two of them in common; three that burn, one in common. */
const PAIRES: readonly (readonly [Cle, Cle, number])[] = [["oui", "oui", 2], ["mort", "mort", 1], ["oui", "mort", 1], ["mort", "oui", 1], ["mort", "non", 1], ["non", "mort", 1], ["oui", "non", 4], ["non", "oui", 4], ["non", "non", 5]];
export const melange = <T>(l: readonly T[], h: Hasard = Math.random): T[] => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const k = Math.floor(h() * (i + 1)); [o[i], o[k]] = [o[k], o[i]]; } return o; };
/** Twenty of them, none of those one has just had. */
export function tirage(total: number, vus: readonly number[], h: Hasard = Math.random): number[] { const loin = new Set(vus.slice(-Math.max(0, total - CARTES_S * 2))), l = Array.from({ length: total }, (_, i) => i); return melange(l.filter((i) => !loin.has(i)), h).slice(0, CARTES_S); }
export type FaitS = "oui" | "non" | "mort" | "gagne" | "perdu" | "deja";
export class Sous {
  readonly mots: number[]; readonly cle: [Cle[], Cle[]];
  /** Who found each of them; and, for each of the two who give, what has been touched for nothing. */
  readonly pris: (Moi | null)[]; readonly vide: [boolean[], boolean[]];
  /** Matches left. The one who has the floor gives a word: the other touches. */
  reste = TOURS_S; donne: Moi; phase: "donne" | "cherche" | "noir" | "fini" = "donne"; combien = 0; faits = 0; gagne = false; aides = AIDES; aide: { c: number } | null = null; brule = -1;
  private h: Hasard;
  constructor(mots: number[], donne: Moi, h: Hasard = Math.random) { this.h = h; (this.mots = mots), (this.donne = donne); const l = melange(PAIRES.flatMap(([a, b, n]) => Array.from({ length: n }, () => [a, b] as const)), h); (this.cle = [l.map((x) => x[0]), l.map((x) => x[1])]), (this.pris = l.map(() => null)), (this.vide = [l.map(() => false), l.map(() => false)]); }
  get trouve() { return this.pris.filter((x) => x !== null).length; }
  get cherche(): Moi { return this.donne ? 0 : 1; }
  /** What is still to be found with the words of one of them. */
  aFaire(i: Moi) { return this.cle[i].flatMap((k, c) => (k === "oui" && this.pris[c] === null ? [c] : [])); }
  libre(i: Moi, c: number) { return c in this.pris && this.pris[c] === null && !this.vide[i][c]; }
  /** « One word, and so many. » */
  nombre(i: Moi, n: number) { if (this.phase !== "donne" || i !== this.donne) return false; (this.combien = Math.max(1, Math.min(7, Math.round(n)))), (this.faits = 0), (this.phase = "cherche"); return true; }
  /** Marcel sells one of the seven. It takes the place of the word. */
  demande(i: Moi): number | null { const l = this.aFaire(this.donne); if (this.phase !== "donne" || i !== this.donne || !this.aides || !l.length) return null; const c = l[Math.floor(this.h() * l.length)]; this.aides--, (this.aide = { c }), (this.combien = 1), (this.faits = 0), (this.phase = "cherche"); return c; }
  /** A finger on a mat. In the dark, both may, and nothing is forgiven. */
  touche(i: Moi, c: number): FaitS | null {
    const noir = this.phase === "noir", de: Moi = noir ? (i ? 0 : 1) : this.donne; if (!noir && (this.phase !== "cherche" || i !== this.cherche)) return null; if (!this.libre(de, c)) return "deja"; const k = this.cle[de][c];
    if (k === "mort" || (noir && k !== "oui")) { (this.brule = c), (this.phase = "fini"); return k === "mort" ? "mort" : "perdu"; }
    if (k === "non") { this.vide[de][c] = true; this.suite(); return "non"; }
    (this.pris[c] = i), this.faits++; if (this.trouve >= A_TROUVER) return (this.phase = "fini"), (this.gagne = true), "gagne"; if (!noir && !this.aFaire(de).length) this.suite(); return "oui";
  }
  /** Enough. Not before having tried one. */
  stop(i: Moi) { if (this.phase !== "cherche" || i !== this.cherche || !this.faits) return false; this.suite(); return true; }
  /** The match has gone out. */
  souffle() { if (this.phase === "cherche" || this.phase === "donne") this.suite(); }
  private suite() { this.reste--, (this.aide = null), (this.combien = 0); const q: Moi = this.donne ? 0 : 1; if (this.aFaire(q).length) this.donne = q; this.phase = this.reste > 0 ? "donne" : "noir"; }
}
/** What Marcel owes when they have them all: the matches that are left. */
export const rince = (reste: number) => Math.max(3, Math.min(6, 2 + reste));
