// What a room is made of: rolls, choices, fights, small trials; and short words to write them with.
import type { Mal } from "./regles.ts";
import type { Tag } from "./objets.ts";

export type Lieu = "cellules" | "crypte" | "catacombes" | "bibliotheque" | "torture" | "chapelle" | "laboratoire" | "cimetiere" | "cuisine" | "trone" | "pont" | "jardin" | "couloir" | "miroirs" | "sanctuaire" | "egouts" | "armurerie" | "observatoire" | "cellier" | "galerie" | "horloge" | "puits" | "chenil" | "escalier";
export type CatC = "combat" | "piege" | "enigme" | "rencontre" | "marchand" | "tresor" | "malediction" | "force" | "ruse" | "sagesse" | "soin" | "dilemme" | "risque";
export const NOM_C: Record<CatC | "gardien", string> = { combat: "Quelque chose de vivant", piege: "Un piège", enigme: "Une énigme", rencontre: "Quelqu’un", marchand: "Un marchand", tresor: "Un trésor", malediction: "Une malédiction", force: "Une épreuve de force", ruse: "Une épreuve de ruse", sagesse: "Une épreuve de sagesse", soin: "Un peu de repos", dilemme: "Un choix difficile", risque: "Un pari", gardien: "Le gardien du château" };
export type A = "ouvre" | "tous" | "autres" | "faible" | "fort" | "rates" | "hasard";
export type Fx = { pv: number; a?: A } | { mal: Mal; n?: number; a?: A } | { guerit: 1; a?: A } | { objet: number } | { donne: string } | { perd: 1; tag?: Tag; a?: A } | { avance: number } | { revele: 1 };
/** Which of the small trials done with the telephones. */
export type JeuO = "runes" | "souffle" | "serrure" | "cierges" | "devinette" | "equilibre";
export interface Option { dit: string; fait: Noeud; /** What it takes to be allowed. */ si?: { tag?: Tag; heros?: string; pv?: number; sac?: true }; /** What it uses up. */ prend?: Tag | "*" }
export type Noeud =
  | { k: "recit"; dit: string; fx?: Fx[]; suite?: Noeud }
  | { k: "choix"; l: Option[] }
  /** `but`: the faces that will do (D: any double); for the whole party, every symbol that is needed. `par`: that many of each for every prisoner. `tous`: one who fails is enough to fail. */
  | { k: "jet"; qui: "ouvre" | "volontaire" | "chacun" | "groupe"; but: string; essais: number; rate?: Fx[]; par?: number; tous?: true; oui: Noeud; non?: Noeud }
  | { k: "jeu"; j: JeuO; dur: 1 | 2 | 3; oui: Noeud; non: Noeud }
  | { k: "combat"; l: [string, number?][]; gagne?: Noeud; fuite?: Noeud; butin?: false };
export interface Chapitre { id: string; titre: string; lieu: Lieu; cat: CatC; /** What Marcel says as the door opens. */ recit: string; noeud: Noeud; /** What stands there before anything is chosen. */ la?: string }

export const dit = (s: string, fx?: Fx[], suite?: Noeud): Noeud => ({ k: "recit", dit: s, ...(fx ? { fx } : {}), ...(suite ? { suite } : {}) });
export const choix = (...l: Option[]): Noeud => ({ k: "choix", l });
export const op = (d: string, fait: Noeud, x: Omit<Option, "dit" | "fait"> = {}): Option => ({ dit: d, fait, ...x });
export const jet = (qui: "ouvre" | "volontaire" | "chacun" | "groupe", but: string, essais: number, oui: Noeud, x: { non?: Noeud; rate?: Fx[]; par?: number; tous?: true } = {}): Noeud => ({ k: "jet", qui, but, essais, oui, ...x });
export const jeu = (j: JeuO, dur: 1 | 2 | 3, oui: Noeud, non: Noeud): Noeud => ({ k: "jeu", j, dur, oui, non });
export const lutte = (l: [string, number?][], x: { gagne?: Noeud; fuite?: Noeud; butin?: false } = {}): Noeud => ({ k: "combat", l, ...x });
export const mal = (n: number, a: A = "ouvre"): Fx => ({ pv: -n, a }), bien = (n: number, a: A = "tous"): Fx => ({ pv: n, a });
