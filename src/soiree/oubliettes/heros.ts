// Those who wake up down there: who they are, what they did, and what their die looks like.
import type { Face } from "./regles.ts";
export type HerosId = "forgeron" | "voleur" | "erudit" | "chasseur" | "moine" | "alchimiste";
export interface Heros { id: HerosId; nom: string; dit: string; /** Why they are here. */ tort: string; de: readonly [Face, Face, Face, Face, Face, Face]; /** Ink on the wall and on the telephone. */ c: string }
const F: Face = { t: "F" }, R: Face = { t: "R" }, S: Face = { t: "S" }, FF: Face = { t: "F", d: true }, RR: Face = { t: "R", d: true }, SS: Face = { t: "S", d: true };
export const HEROS: Record<HerosId, Heros> = {
  forgeron: { id: "forgeron", nom: "Le Forgeron", dit: "Force. Et encore de la force.", tort: "A forgé la clé de sa propre cellule. Trop grande.", de: [FF, FF, F, F, R, S], c: "#c8562f" },
  voleur: { id: "voleur", nom: "Le Voleur", dit: "Ruse. On ne l’a pas vu entrer.", tort: "A volé la serrure et laissé la porte.", de: [RR, RR, R, R, F, S], c: "#5f8f6a" },
  erudit: { id: "erudit", nom: "L’Érudit", dit: "Sagesse. Il a lu que ça finirait mal.", tort: "A corrigé l’orthographe d’un arrêt de mort. Le sien.", de: [SS, SS, S, S, F, R], c: "#5c7fb0" },
  chasseur: { id: "chasseur", nom: "Le Chasseur", dit: "Force et ruse, à parts égales.", tort: "A tiré le cerf du roi. Puis la tapisserie qui allait avec.", de: [FF, F, RR, R, S, S], c: "#8a7a3a" },
  moine: { id: "moine", nom: "Le Moine", dit: "Force et sagesse, à parts égales.", tort: "A fait vœu de silence. Puis un discours.", de: [FF, F, SS, S, R, R], c: "#9a6a4a" },
  alchimiste: { id: "alchimiste", nom: "L’Alchimiste", dit: "Sagesse et ruse, à parts égales.", tort: "A changé l’or du roi en plomb. Il cherchait l’inverse.", de: [SS, S, RR, R, F, F], c: "#8a5fa8" },
};
export const LISTE_H = Object.keys(HEROS) as HerosId[];
