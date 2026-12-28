// What a deck is, told in a few words: for the wall and for the telephones.
import { CARTES, DECKS, deckBon, FICHES, prixMoyen, type Carte } from "./bataille";
import { ROLES } from "./encrage";
import { max, min, round } from "./pinceau";

export type Vraie = Exclude<Carte, "bout">;
export const NOMS_DECKS: Record<string, [string, string]> = {
  ruee: ["La ruée", "Petits, rapides, nombreux"], costauds: ["Les costauds", "Lents, mais on les sent passer"], siege: ["Le siège", "On s’installe, on attend"], ciel: ["Le grand ciel", "Par-dessus la rivière"], malin: ["Les malins", "On gèle, on pousse, on file"],
  boum: ["Le feu d’artifice", "Tout explose, personne ne range"], glu: ["Ça colle", "Ils n’avancent plus, on les cuit"], dessous: ["Par en dessous", "Des voleurs, et une taupe"], hopital: ["L’hôpital", "On soigne, on dédouble, on repart"],
};
export const nomDeck = (l: readonly Carte[]) => NOMS_DECKS[DECKS.find((d) => d.l.every((k) => l.includes(k)))?.id ?? ""]?.[0] ?? "Son deck à soi";
/** Out of five. */
const sur5 = (v: number, a: number, b: number) => max(1, min(5, round(1 + (4 * (v - a)) / (b - a))));
export function jauges(k: Vraie): [string, number][] {
  const f = FICHES[k];
  if (f.sort) return [["Dégâts", f.mal ? sur5(f.mal, 20, 235) : 0], ["Largeur", sur5(f.r, 0.8, 2.7)]];
  const coups = f.boum ? f.mal * 0.7 : f.rampe ? 190 : f.soigne ? 0 : (f.mal * f.n) / max(0.3, f.cadence);
  return [["Vie", sur5((f.pv * f.n) ** 0.5, 15, 44)], ["Dégâts", k === "source" || f.soigne ? 0 : sur5(coups, 30, 260)], ["Vitesse", f.vite ? sur5(f.vite, 0.72, 2) : 0], ["Portée", f.portee > 1.2 ? sur5(f.portee, 1.6, 4.4) : 0]];
}
export function traits(k: Vraie): string[] {
  const f = FICHES[k], l: string[] = [ROLES[k][0]];
  if (f.vole && l[0] !== "Volant") l.push("Vole"); if (f.n > 1) l.push(`× ${f.n}`); if (f.tetu) l.push("Ne vise que les tours"); if (f.ciel && !f.sort) l.push("Touche ce qui vole"); if (f.partout) l.push("Se pose partout"); if (f.saute) l.push("Saute la rivière"); if (f.fixe && l[0] !== "Bâtiment") l.push("Ne bouge pas");
  return l;
}
/** What is wrong with it; "" when nothing is. */
export function conseil(l: readonly Vraie[]): string {
  if (l.length < 8) return l.length ? `Encore ${8 - l.length} ${l.length === 7 ? "carte" : "cartes"}` : "Choisissez huit cartes";
  if (!l.some((k) => FICHES[k].ciel && !FICHES[k].sort)) return "Rien contre ce qui vole";
  if (l.filter((k) => FICHES[k].sort).length > 3) return "Beaucoup de sorts, peu de monde";
  if (prixMoyen(l) > 3.8) return "Très cher : vous poserez peu";
  if (!l.some((k) => FICHES[k].tetu || k === "volant" || k === "brute" || k === "pack")) return "Personne pour casser une tour";
  return "Un beau deck";
}
export const auHasard = (): Vraie[] => { for (;;) { const l = [...CARTES].sort(() => Math.random() - 0.5).slice(0, 8) as Vraie[]; if (deckBon(l) && conseil(l) === "Un beau deck") return l; } };
export const NOUVELLES: readonly Carte[] = ["bombe", "soin", "fonceur", "voleur", "pack", "crochet", "taupe", "colle", "rayon", "fut", "vortex", "double"];
