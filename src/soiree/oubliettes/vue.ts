// What a telephone knows of the castle: only what its owner may do now, and what they need to decide.
import type { HerosId } from "./heros";
import type { MiniV } from "./epreuves";
import type { Action, Etape, Face, Mal, ModeO, Tenu, Trait } from "./regles";

/** What one of my prisoners may do. */
export interface MainO { q: number; /** Several of us hold this one: is it my turn? */ tient: boolean; qui: string; de: (Face & { n: number; nul: boolean }) | null; cibles: number[]; util: number[]; repos: boolean; repose: boolean; pret: boolean; fini: boolean; vote: number }
export interface VueO {
  t: "donjon"; ph: "cachot" | "film" | "jeu" | "fin"; hote: boolean;
  // Before going down.
  mode?: ModeO; pris?: [HerosId, string[]][]; mes?: HerosId[]; manque?: number; min?: number; max?: number; seul?: boolean; pretes?: boolean; suite?: string; carnet?: string; /** Beasts, lords and things already met. */ connus?: { b: string[]; o: string[] }; vol?: [number, number, number];
  // Down there. `tour`: which moment this is; an answer to another one means nothing.
  tour?: string; occupe?: boolean; etape?: Etape; gens?: { h: HerosId; pv: number; max: number; sac: Tenu[]; maux: { k: Mal; n: number }[] }[]; moi?: MainO[];
  options?: { dit: string; ok: boolean }[]; ennemis?: { i: number; nom: string; b: string; s: Trait[]; deg: number }[]; butin?: string[]; dit?: string; su?: boolean; mini?: MiniV; doit?: string; doitDe?: number;
  // And after.
  libre?: boolean; bilan?: string[];
}
export type DitO = Action | { a: "mode"; m: ModeO } | { a: "heros"; h: HerosId } | { a: "pret" } | { a: "reprend" } | { a: "vol"; i: 0 | 1 | 2; v: number } | { a: "passe" } | { a: "j"; x: number; y?: number } | { a: "encore" } | { a: "rentre" };
