// Everybody's name, and how it is said. Corbelune is ours: the guests, the rooms, what was found in them.
import type { Hyp } from "./regles.ts";

export interface Nom { /** In a sentence. */ nom: string; /** On a label. */ court: string }
export interface Suspect extends Nom { metier: string; ton: string; /** What one knows of them, on the back of the card. */ dit: string }
export const GENS: Suspect[] = [
  { nom: "le capitaine Tourmente", court: "Tourmente", metier: "Aérostier", ton: "#e8843f", dit: "Son ballon s’est posé dans le parc à 22 h 10. Il dit que c’était prévu." },
  { nom: "la Zerbina", court: "Zerbina", metier: "Cantatrice", ton: "#ee4470", dit: "Trois rappels à Milan, deux procès à Lyon. Elle connaissait très bien Octave." },
  { nom: "Anatole Cadran", court: "Cadran", metier: "Horloger", ton: "#8fc257", dit: "Il venait remonter la grande pendule. Il est resté dîner." },
  { nom: "la docteure Malmort", court: "Malmort", metier: "Médecin légiste", ton: "#4f9bee", dit: "Elle est arrivée avec sa trousse. On n’avait encore appelé personne." },
  { nom: "Mirabelle Fauve", court: "Fauve", metier: "Dresseuse de corbeaux", ton: "#ab8af2", dit: "Son corbeau répète tout. Depuis ce soir, il se tait." },
  { nom: "Barnabé Quenouille", court: "Quenouille", metier: "Taxidermiste", ton: "#efe0c2", dit: "L’ours du fumoir est de lui. Il avait demandé à mesurer Octave." },
];
export const OUTILS: Nom[] = [
  { nom: "le cordon de rideau", court: "Cordon" }, { nom: "le coupe-papier", court: "Coupe-papier" }, { nom: "le tisonnier", court: "Tisonnier" },
  { nom: "le buste en bronze", court: "Buste" }, { nom: "le pistolet de duel", court: "Pistolet" }, { nom: "la fiole de poison", court: "Fiole" },
];
export const LIEUX: Nom[] = [
  { nom: "la cuisine", court: "Cuisine" }, { nom: "la salle à manger", court: "Salle à manger" }, { nom: "la bibliothèque", court: "Bibliothèque" },
  { nom: "l’observatoire", court: "Observatoire" }, { nom: "le fumoir", court: "Fumoir" }, { nom: "la salle de bal", court: "Salle de bal" },
  { nom: "la serre", court: "Serre" }, { nom: "le vestibule", court: "Vestibule" }, { nom: "le cabinet", court: "Cabinet" },
];
export const maj = (t: string) => t[0].toUpperCase() + t.slice(1);
/** "Tourmente, bibliothèque, tisonnier", in full. */
export const phrase = (h: Hyp) => `${maj(GENS[h[0]].nom)}, dans ${LIEUX[h[1]].nom}, avec ${OUTILS[h[2]].nom}`;
export const nomCarte = (c: string) => { const n = +c.slice(1); return (c[0] === "s" ? GENS : c[0] === "p" ? LIEUX : OUTILS)[n]; };
