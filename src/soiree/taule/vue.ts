// What a telephone knows of the prison: what everybody can see, and its own pockets. Never anybody else's, and never who the snitch is.
import type { ActeId, ButId, EventId, JeuId, ModeT, Objet, PlanId } from "./choses";
import type { PersoId, Stat } from "./gens";
import type { ZoneId } from "./plan";
import type { Action, Finale, JeuP } from "./regles";

export type DureeId = "courte" | "normale" | "longue";
export interface ActeV { a: ActeId; n?: number; /** What is being built; whom one talks to. */ nom?: string }
export interface GensV { p: number; h: PersoId; qui: string; z: ZoneId; x: number; y: number; ici: boolean; sou: number; mitard: boolean; allie: boolean; /** Who has asked whom. */ demande?: "moi" | "lui" }
export interface BilanV { h: PersoId; nom: string; points: number; libre: boolean; moi: boolean; titre: string; buts: string[]; balance?: true }
export interface VueTl {
  t: "taule"; ph: "salle" | "film" | "jeu" | "fin"; hote: boolean; vol?: [number, number, number]; doit?: string; doitDe?: number;
  // Before.
  mode?: ModeT; modes?: ModeT[]; duree?: DureeId; rude?: 0 | 1 | 2; trahir?: boolean; choix?: { h: PersoId; qui: string[]; libre: boolean }[]; mien?: number; bots?: number; botsMin?: number; botsMax?: number; pretes?: boolean; manque?: number; suite?: string; palmares?: string; passe?: boolean;
  // Inside.
  p?: number; h?: PersoId; pause?: boolean; jour?: number; jours?: number; phase?: { nom: string; i: number; reste: number; heure: number; lieu: ZoneId | null }; alerte?: number; descentes?: number; planId?: PlanId; planque?: ZoneId; etapes?: { mis: Objet[]; manque: Objet[]; fait: boolean }[]; reserve?: Objet[]; utiles?: Objet[]; fermes?: ZoneId[]; evenement?: string;
  ici?: ZoneId; x?: number; y?: number; va?: { z: ZoneId; a?: ActeId }; fait?: { a: ActeId; d: number; t: number }; en?: number; sou?: number; rep?: number; tim?: number; stats?: Record<Stat, number>; sac?: Objet[]; cache?: Objet[]; chez?: boolean; pouvoir?: boolean; mitard?: number; buts?: { id: ButId; ok: boolean }[]; savoir?: EventId[]; balance?: { peut: boolean }; denonce?: boolean;
  actes?: Partial<Record<ZoneId, ActeV[]>>; gens?: GensV[]; pnj?: { n: number; z: ZoneId; x: number; y: number; a: boolean }[]; gardes?: { x: number; y: number; a: number }[]; etal?: { o: Objet; prix: number }[];
  jeu?: { n: number; j: JeuId; niv: number; graine: number; t: number; d: number; pour: JeuP["pour"]; qui?: string; tete?: string; avec?: string[] }; choix2?: { id: EventId; fait: number; t: number }; vote?: { fait: number }; boite?: { de: number; s: string; n: number }[]; finale?: { ph: Finale["ph"]; phare: Finale["phare"]; u: number; va: boolean; ko: boolean; chutes: number; pris: boolean; arrive: number; n: number; sur: number };
  // And after.
  fin?: BilanV[]; gagne?: boolean; verdict?: string; sous?: string;
}
export type DitTl = Action | { t: "mode"; m: ModeT } | { t: "duree"; d: DureeId } | { t: "rude"; r: 0 | 1 | 2 } | { t: "trahir"; oui: boolean } | { t: "perso"; i: number } | { t: "bots"; n: number } | { t: "pret" } | { t: "reprend" } | { t: "vol"; i: 0 | 1 | 2; v: number } | { t: "passe" } | { t: "pause" } | { t: "encore" } | { t: "change" } | { t: "rentre" };
