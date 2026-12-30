// What a telephone knows of the train: what everybody can see, and its own hand. Never anybody else's.
import type { BanditId } from "./bandits";
import type { EvenementId, Tour } from "./manches";
import type { Acte, Action, Etape, ModeH } from "./regles";

/** A card in one's own hand. `i`: its place in the hand; `de`: who fired, null for the marshal. */
export interface CarteV { i: number; h: BanditId; a: Acte | "balle"; de?: BanditId | null; ok: boolean }
export interface GarsV { h: BanditId; j: number; qui: string; balles: number; bourses: number; bijoux: number; mallettes: number; w: number; toit: boolean }
export interface OptionV { s: string; sous?: string; ic: "gauche" | "droite" | "haut" | "bas" | "bourse" | "bijou" | "mallette" | "oui" | "non"; h?: BanditId; n?: number }
export interface AfficheV { h: BanditId[]; nom: string; lignes: { s: string; v: number }[]; total: number; gagne: boolean; moi: boolean }
export interface VueT {
  t: "train"; ph: "quai" | "film" | "jeu" | "fin"; hote: boolean;
  // On the platform.
  mode?: ModeH; modes?: ModeH[]; choix?: { h: BanditId[]; qui: string[]; libre: boolean }[]; mien?: number; paires?: boolean; bots?: number; botsMin?: number; botsMax?: number; pretes?: boolean; manque?: number; suite?: string; vol?: [number, number, number]; vite?: boolean; palmares?: string;
  // Aboard. `tour`: which moment this is; an answer to another one means nothing.
  tour?: string; occupe?: boolean; etape?: Etape; j?: number; tient?: boolean; qui?: string; dit?: string; aMoi?: boolean; gars?: GarsV[]; /** Which car the marshal is in; how many there are. */ marshal?: number; long?: number; miens?: number[]; main?: CarteV[]; pioche?: number; passe?: boolean; cache?: boolean; couvre?: boolean;
  pile?: { h: BanditId; a: Acte | null }[]; manche?: { nom: string; n: number; sur: number; tours: readonly Tour[]; tour: number; ev?: EvenementId }; sac?: { h: BanditId; l: { k: "bourse" | "bijou" | "mallette"; v: number }[]; plus: number }[]; options?: OptionV[]; carte?: { a: Acte; h: BanditId };
  place?: BanditId[]; paquet?: CarteV[]; doit?: string; doitDe?: number;
  // And after.
  fin?: AfficheV[]; prix?: { h: BanditId; titre: string; dit: string }[];
}
export type DitT = Action | { a: "mode"; m: ModeH } | { a: "bandit"; i: number } | { a: "bots"; n: number } | { a: "melange" } | { a: "pret" } | { a: "reprend" } | { a: "vite"; oui: boolean } | { a: "vol"; i: 0 | 1 | 2; v: number } | { a: "accelere" } | { a: "revanche" } | { a: "encore" } | { a: "rentre" };
