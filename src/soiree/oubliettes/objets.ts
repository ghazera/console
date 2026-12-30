// What is found on the way out. Each does something precise, said in one line: nothing here is only a picture.
import type { Trait } from "./regles.ts";
export type Sur = "soi" | "un" | "tous";
export type Effet =
  | { k: "soin"; n: number; sur: Sur } | { k: "purge" } | { k: "relance"; sur: Sur } | { k: "tourne"; t?: Trait; d?: true } | { k: "double" }
  | { k: "coup"; t?: Trait; n: number } | { k: "pare"; sur: "soi" | "tous" } | { k: "fige" } | { k: "rebat" } | { k: "fuite" } | { k: "regarde" };
export type Tag = "cle" | "lumiere" | "corde" | "arme" | "relique" | "livre" | "vivres" | "or";
export type Cat = "arme" | "bouclier" | "potion" | "relique" | "artefact" | "talisman" | "maudit" | "consommable";
/** What it does by itself, as long as one carries it. */
export interface Passif { /** Less from each wound. */ armure?: number; /** Less from traps. */ piege?: number; /** One blow of that kind before any fight. */ ouvre?: Trait | "*"; /** More, resting. */ repos?: number; /** Neither poison nor curse. */ pur?: true; /** Sometimes two finds instead of one. */ pie?: true }
export interface Objet { id: string; nom: string; cat: Cat; dit: string; /** How many times; -1: it stays. */ u: number; /** Once in each fight. */ parCombat?: true; fait?: readonly Effet[]; passif?: Passif; tags?: readonly Tag[]; /** What it takes from whoever uses it. */ prix?: number }
const o = (id: string, nom: string, cat: Cat, dit: string, u: number, x: Omit<Objet, "id" | "nom" | "cat" | "dit" | "u"> = {}): Objet => ({ id, nom, cat, dit, u, ...x });
export const OBJETS: readonly Objet[] = [
  // --- Weapons
  o("epee", "Épée rouillée", "arme", "Une fois par combat : retire une Force.", -1, { parCombat: true, fait: [{ k: "coup", t: "F", n: 1 }], tags: ["arme"] }),
  o("dague", "Dague de manche", "arme", "Une fois par combat : retire une Ruse.", -1, { parCombat: true, fait: [{ k: "coup", t: "R", n: 1 }], tags: ["arme"] }),
  o("sceptre", "Sceptre ébréché", "arme", "Une fois par combat : retire une Sagesse.", -1, { parCombat: true, fait: [{ k: "coup", t: "S", n: 1 }], tags: ["arme"] }),
  o("masse", "Masse du geôlier", "arme", "Trois coups. Chacun retire une Force.", 3, { fait: [{ k: "coup", t: "F", n: 1 }], tags: ["arme"] }),
  o("arbalete", "Arbalète à un carreau", "arme", "Un seul carreau : retire deux symboles.", 1, { fait: [{ k: "coup", n: 2 }], tags: ["arme"] }),
  o("filet", "Filet de rétiaire", "arme", "Une fois : il ne frappe pas ce tour-ci.", 1, { fait: [{ k: "fige" }], tags: ["arme", "corde"] }),
  o("pique", "Pique de la garde", "arme", "Frappe la première : une Force avant chaque combat.", -1, { passif: { ouvre: "F" }, tags: ["arme"] }),
  o("fronde", "Fronde d’enfant", "arme", "Frappe la première : une Ruse avant chaque combat.", -1, { passif: { ouvre: "R" }, tags: ["arme"] }),
  o("hachette", "Hachette de cuisine", "arme", "Deux coups. Chacun retire n’importe quel symbole.", 2, { fait: [{ k: "coup", n: 1 }], tags: ["arme"] }),
  // --- Shields
  o("bouclier", "Bouclier fissuré", "bouclier", "Une fois par combat : pare la riposte.", -1, { parCombat: true, fait: [{ k: "pare", sur: "soi" }] }),
  o("pavois", "Pavois d’arbalétrier", "bouclier", "Une fois : pare la riposte pour tout le monde.", 1, { fait: [{ k: "pare", sur: "tous" }] }),
  o("cotte", "Cotte de mailles", "bouclier", "Une blessure de moins à chaque coup reçu (jamais moins d’une).", -1, { passif: { armure: 1 } }),
  o("marmite", "Marmite sur la tête", "bouclier", "Deux fois : pare la riposte. Ça résonne.", 2, { fait: [{ k: "pare", sur: "soi" }], tags: ["vivres"] }),
  o("porte", "Morceau de porte", "bouclier", "Trois fois : pare la riposte.", 3, { fait: [{ k: "pare", sur: "soi" }] }),
  o("semelles", "Semelles de plomb", "bouclier", "Une blessure de moins dans chaque piège.", -1, { passif: { piege: 1 } }),
  // --- Potions
  o("soin", "Potion de soin", "potion", "Rend quatre points de vie à l’un de vous.", 1, { fait: [{ k: "soin", n: 4, sur: "un" }] }),
  o("grandsoin", "Grande potion de soin", "potion", "Rend sept points de vie à l’un de vous.", 1, { fait: [{ k: "soin", n: 7, sur: "un" }] }),
  o("tisane", "Tisane du bourreau", "potion", "Rend deux points de vie à chacun.", 1, { fait: [{ k: "soin", n: 2, sur: "tous" }], tags: ["vivres"] }),
  o("chance", "Potion de chance", "potion", "Tout le monde peut relancer son dé, une fois.", 1, { fait: [{ k: "relance", sur: "tous" }] }),
  o("vif", "Vif-argent", "potion", "Trois gouttes. Chacune relance votre dé.", 3, { fait: [{ k: "relance", sur: "soi" }] }),
  o("contrepoison", "Contrepoison", "potion", "Efface poison et malédictions, pour tous. Deux doses.", 2, { fait: [{ k: "purge" }] }),
  o("geant", "Sang de géant", "potion", "Votre dé devient une double Force.", 1, { fait: [{ k: "tourne", t: "F", d: true }] }),
  o("renard", "Salive de renard", "potion", "Votre dé devient une double Ruse.", 1, { fait: [{ k: "tourne", t: "R", d: true }] }),
  o("hibou", "Larme de hibou", "potion", "Votre dé devient une double Sagesse.", 1, { fait: [{ k: "tourne", t: "S", d: true }] }),
  // --- Relics
  o("os", "Phalange d’un saint", "relique", "Une fois par combat : relance le dé de l’un de vous.", -1, { parCombat: true, fait: [{ k: "relance", sur: "un" }], tags: ["relique"] }),
  o("calice", "Calice vide", "relique", "Trois fois : rend un point de vie à chacun.", 3, { fait: [{ k: "soin", n: 1, sur: "tous" }], tags: ["relique", "or"] }),
  o("suaire", "Coin de suaire", "relique", "Ni poison ni malédiction pour qui le porte.", -1, { passif: { pur: true }, tags: ["relique"] }),
  o("clou", "Clou de la grande porte", "relique", "Frappe la première : une Sagesse avant chaque combat.", -1, { passif: { ouvre: "S" }, tags: ["relique"] }),
  o("chapelet", "Chapelet de dents", "relique", "Le repos rend un point de vie de plus.", -1, { passif: { repos: 1 }, tags: ["relique"] }),
  o("cierge", "Cierge qui ne fond pas", "relique", "Deux fois : votre dé devient ce qu’il vous faut.", 2, { fait: [{ k: "tourne" }], tags: ["relique", "lumiere"] }),
  // --- Devices
  o("anneau", "Anneau de protection", "artefact", "Une fois par combat : pare la riposte.", -1, { parCombat: true, fait: [{ k: "pare", sur: "soi" }], tags: ["or"] }),
  o("sablier", "Sablier renversé", "artefact", "Deux fois : relance le dé de l’un de vous.", 2, { fait: [{ k: "relance", sur: "un" }] }),
  o("lentille", "Lentille de l’astronome", "artefact", "Trois fois : dit ce qu’il y a derrière la prochaine porte.", 3, { fait: [{ k: "regarde" }], tags: ["lumiere"] }),
  o("miroir", "Miroir de poche", "artefact", "Une fois : tous les symboles de l’ennemi changent.", 1, { fait: [{ k: "rebat" }], tags: ["lumiere"] }),
  o("boite", "Boîte à musique", "artefact", "Une fois : il écoute. Il ne frappe pas.", 1, { fait: [{ k: "fige" }] }),
  o("clef", "Clé ancienne", "artefact", "Ouvre ce qui est fermé. Et parfois ce qui ne l’est pas.", -1, { tags: ["cle"] }),
  o("rossignols", "Trousse de rossignols", "artefact", "Ouvre les serrures. Une fois par combat : retire une Ruse.", -1, { parCombat: true, fait: [{ k: "coup", t: "R", n: 1 }], tags: ["cle"] }),
  // --- Talismans
  o("tforce", "Talisman de force", "talisman", "Une fois par combat : votre dé devient Force.", -1, { parCombat: true, fait: [{ k: "tourne", t: "F" }] }),
  o("truse", "Talisman de ruse", "talisman", "Une fois par combat : votre dé devient Ruse.", -1, { parCombat: true, fait: [{ k: "tourne", t: "R" }] }),
  o("tsagesse", "Amulette de sagesse", "talisman", "Une fois par combat : votre dé devient Sagesse.", -1, { parCombat: true, fait: [{ k: "tourne", t: "S" }] }),
  o("trefle", "Trèfle séché", "talisman", "Une fois par combat : relance votre dé.", -1, { parCombat: true, fait: [{ k: "relance", sur: "soi" }] }),
  o("pie", "Plume de pie", "talisman", "Après un combat gagné, on trouve parfois deux objets.", -1, { passif: { pie: true } }),
  o("jumeaux", "Pièce des jumeaux", "talisman", "Une fois par combat : votre dé simple devient double.", -1, { parCombat: true, fait: [{ k: "double" }], tags: ["or"] }),
  // --- Cursed ones: strong, and not for free
  o("sacrifice", "Dague sacrificielle", "maudit", "Contre deux points de vie : retire deux symboles. Une fois par combat.", -1, { parCombat: true, prix: 2, fait: [{ k: "coup", n: 2 }], tags: ["arme"] }),
  o("grimoire", "Grimoire interdit", "maudit", "Contre un point de vie : votre dé devient ce qu’il vous faut. Une fois par combat.", -1, { parCombat: true, prix: 1, fait: [{ k: "tourne" }], tags: ["livre"] }),
  o("masque", "Masque de chagrin", "maudit", "Contre un point de vie : tout le monde relance. Une fois par combat.", -1, { parCombat: true, prix: 1, fait: [{ k: "relance", sur: "tous" }] }),
  o("couronne", "Couronne de clous", "maudit", "Contre trois points de vie : pare la riposte pour tous. Une fois par combat.", -1, { parCombat: true, prix: 3, fait: [{ k: "pare", sur: "tous" }], tags: ["or"] }),
  o("main", "Main de gloire", "maudit", "Contre deux points de vie : il ne frappe pas. Deux fois.", 2, { prix: 2, fait: [{ k: "fige" }], tags: ["lumiere"] }),
  // --- Used once, and gone
  o("fumee", "Pot de fumée", "consommable", "Une fois : on quitte le combat. Sans rien ramasser. Pas face à un gardien.", 1, { fait: [{ k: "fuite" }] }),
  o("huile", "Fiole d’huile bouillante", "consommable", "Retire deux Forces.", 1, { fait: [{ k: "coup", t: "F", n: 2 }] }),
  o("poivre", "Sachet de poivre", "consommable", "Retire deux Ruses.", 1, { fait: [{ k: "coup", t: "R", n: 2 }], tags: ["vivres"] }),
  o("sel", "Sel béni", "consommable", "Retire deux Sagesses.", 1, { fait: [{ k: "coup", t: "S", n: 2 }], tags: ["relique"] }),
  o("pain", "Pain de prisonnier", "consommable", "Deux bouchées. Chacune vous rend deux points de vie.", 2, { fait: [{ k: "soin", n: 2, sur: "soi" }], tags: ["vivres"] }),
  o("fromage", "Fromage de cave", "consommable", "Rend trois points de vie. Ne sent pas la victoire.", 1, { fait: [{ k: "soin", n: 3, sur: "soi" }], tags: ["vivres"] }),
  o("corde", "Corde de cloche", "consommable", "Passe les gouffres. Une fois en combat : il ne frappe pas.", 1, { fait: [{ k: "fige" }], tags: ["corde"] }),
  o("torche", "Torche goudronnée", "consommable", "Éclaire. Une fois en combat : retire n’importe quel symbole.", 1, { fait: [{ k: "coup", n: 1 }], tags: ["lumiere"] }),
  o("bourse", "Bourse du trésorier", "consommable", "De l’or. Quelqu’un, ici, en voudra.", -1, { tags: ["or"] }),
];
