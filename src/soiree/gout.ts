// « Goûte-moi ça »: four layers, six bottles, and somebody who drinks everything he is asked to judge.
type Hasard = () => number;
export type Verre = number[];
export interface Essai { v: Verre; bien: number; mal: number }
export const ETAGES_G = 4, ESSAIS = 8;
/** In the order of the shelf. */
export const BOUTEILLES = [{ nom: "Grenadine", c: "#e4324c" }, { nom: "Citron", c: "#ffd23f" }, { nom: "Menthe", c: "#2fae6b" }, { nom: "Curaçao", c: "#2f8fe0" }, { nom: "Violette", c: "#9a55d8" }, { nom: "Orgeat", c: "#f6ecd8" }] as const;
export const NB = BOUTEILLES.length;
/** A cherry: the right bottle on the right floor. An ice cube: the right bottle, on another one. */
export function juge(code: Verre, v: Verre): { bien: number; mal: number } { let bien = 0, commun = 0; for (let i = 0; i < ETAGES_G; i++) if (code[i] === v[i]) bien++; for (let c = 0; c < NB; c++) commun += Math.min(code.filter((x) => x === c).length, v.filter((x) => x === c).length); return { bien, mal: commun - bien }; }
export const plein = (v: readonly (number | null)[]): v is Verre => v.length === ETAGES_G && v.every((x) => typeof x === "number" && x >= 0 && x < NB && x % 1 === 0);
const TOUS: Verre[] = Array.from({ length: NB ** ETAGES_G }, (_, n) => Array.from({ length: ETAGES_G }, (_, i) => Math.floor(n / NB ** i) % NB));
/** Never four times the same: that is not a recipe, it is a bottle. */
export const recette = (h: Hasard = Math.random): Verre => { for (;;) { const v = TOUS[Math.floor(h() * TOUS.length)]; if (new Set(v).size > 2) return [...v]; } };
export const possibles = (l: readonly Essai[]) => TOUS.filter((c) => l.every((e) => { const j = juge(c, e.v); return j.bien === e.bien && j.mal === e.mal; }));
/** How clear his head is: he drinks what he judges, theirs and his. */
export const lucide = (bus: number) => Math.max(0.35, 0.86 - 0.075 * bus);
/** What Marcel pours: something that could be it, as long as he can still count. */
export function verse(l: readonly Essai[], clair: number, h: Hasard = Math.random): Verre { const ok = possibles(l), vu = (v: Verre) => l.some((e) => e.v.every((x, i) => x === v[i])); if (ok.length && h() < clair) return [...ok[Math.floor(h() * ok.length)]]; for (;;) { const v = [...(l.length ? l[Math.floor(h() * l.length)].v : recette(h))]; for (let k = 0; k < 2; k++) v[Math.floor(h() * ETAGES_G)] = Math.floor(h() * NB); if (!vu(v)) return v; } }
/** Two shelves: whose turn it is, and what has been poured on each. */
export class Bar {
  /** What each side is looking for; and what it has tried. */
  readonly code: [Verre, Verre]; readonly l: [Essai[], Essai[]] = [[], []]; tour: 0 | 1 = 0; gagne: 0 | 1 | null = null; fini = false;
  constructor(code: [Verre, Verre], premier: 0 | 1 = 0) { (this.code = code), (this.tour = premier); }
  goute(v: Verre): Essai { const q = this.tour, e = { v: [...v], ...juge(this.code[q], v) }; this.l[q].push(e); if (e.bien === ETAGES_G) (this.gagne = q), (this.fini = true); else if (this.l[0].length >= ESSAIS && this.l[1].length >= ESSAIS) this.fini = true; this.tour = q ? 0 : 1; return e; }
}
