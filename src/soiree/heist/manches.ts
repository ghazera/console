// The rounds: how many turns, which ones are in the dark, and what happens once everybody has acted. The numbers are those of the board game; the names and the words are ours.
/** One card each, seen; hidden; two in a row; the other way round. */
export type Tour = "plein" | "tunnel" | "double" | "retour";
export type EvenementId = "marshal" | "potence" | "frein" | "mallette" | "revolte" | "tire" | "vengeance" | "otage" | Surprise;
/** Ours, for the ways of playing that are ours: never in the classic game. */
export type Surprise = "sable" | "pont" | "canyon" | "cheval" | "gang" | "feu" | "gare" | "orage" | "mine" | "attelage" | "embuscade" | "ronde";
export const SURPRISES: readonly Surprise[] = ["sable", "pont", "canyon", "cheval", "gang", "feu", "gare", "orage", "mine", "attelage", "embuscade"];
export interface Manche { id: string; nom: string; tours: readonly Tour[]; ev?: EvenementId; gare?: true }
const P: Tour = "plein", T: Tour = "tunnel", D: Tour = "double", R: Tour = "retour";
export const EVENEMENTS: Record<EvenementId, { nom: string; dit: string }> = {
  marshal: { nom: "Le marshal perd patience", dit: "Il tire sur le toit de son wagon, puis avance d’un wagon vers la queue." },
  potence: { nom: "La potence à courrier", dit: "Tous ceux du toit se retrouvent sur le dernier wagon." },
  frein: { nom: "Coup de frein", dit: "Tous ceux du toit glissent d’un wagon vers la locomotive." },
  mallette: { nom: "La deuxième mallette", dit: "Une seconde mallette est posée dans le wagon du marshal." },
  revolte: { nom: "Les voyageurs se fâchent", dit: "Tous ceux qui sont à l’intérieur prennent une balle." },
  tire: { nom: "Les poches des autres", dit: "Qui est seul à sa place ramasse une bourse, s’il en reste une." },
  vengeance: { nom: "Le marshal se venge", dit: "Sur le toit de son wagon, chacun perd sa plus petite bourse." },
  otage: { nom: "Le mécanicien paie", dit: "Dans la locomotive ou dessus : 250 $ chacun." },
  sable: { nom: "Tempête de sable", dit: "Le vent pousse tous ceux du toit d’un wagon vers la queue." },
  pont: { nom: "Le pont tangue", dit: "Sur le toit, chacun perd sa plus petite bourse dans la rivière." },
  canyon: { nom: "Un rocher trop bas", dit: "Tous ceux du toit rentrent dans leur wagon." },
  cheval: { nom: "Des chevaux en queue de train", dit: "Qui est dans le dernier wagon remonte au galop sur le premier." },
  gang: { nom: "Une bande rivale", dit: "Dernier wagon : le butin au sol disparaît, et chacun prend une balle." },
  feu: { nom: "Un wagon brûle", dit: "Personne ne tient dedans jusqu’à la fin de la prochaine manche." },
  gare: { nom: "Arrêt en gare", dit: "De nouveaux voyageurs : une bourse de plus dans chaque wagon." },
  orage: { nom: "Orage", dit: "La foudre tombe sur le toit le plus occupé : une balle chacun." },
  mine: { nom: "À travers la mine", dit: "À la prochaine manche, toutes les cartes se jouent cachées." },
  attelage: { nom: "L’attelage casse", dit: "Le dernier wagon s’en va avec son butin. Ses occupants sautent devant." },
  embuscade: { nom: "Embuscade", dit: "Qui est seul à sa place prend une balle." },
  ronde: { nom: "La ronde", dit: "Chaque garde avance vers le bandit le plus proche." },
};
export const TOURS: Record<Tour, { nom: string; dit: string }> = { plein: { nom: "À découvert", dit: "Une carte chacun, à la vue de tous." }, tunnel: { nom: "Tunnel", dit: "Une carte chacun, face cachée." }, double: { nom: "Pleine vapeur", dit: "Deux cartes chacun, coup sur coup." }, retour: { nom: "Aiguillage", dit: "On joue dans l’autre sens." } };
export const MANCHES: Record<"petites" | "grandes" | "gares", readonly Manche[]> = {
  petites: [
    { id: "p1", nom: "Le soleil tape", tours: [P, P, T, R], ev: "marshal" }, { id: "p2", nom: "Le sac postal", tours: [P, T, P, P], ev: "potence" }, { id: "p3", nom: "Une vache sur la voie", tours: [P, P, P, P], ev: "frein" }, { id: "p4", nom: "Le wagon-lit", tours: [P, T, D, P], ev: "mallette" },
    { id: "p5", nom: "La soupe était froide", tours: [P, P, T, P, P], ev: "revolte" }, { id: "p6", nom: "Pleine vapeur", tours: [P, D, P] }, { id: "p7", nom: "Sous la montagne", tours: [P, T, P, T, P] },
  ],
  grandes: [
    { id: "g1", nom: "Le soleil tape", tours: [P, P, R], ev: "marshal" }, { id: "g2", nom: "Le sac postal", tours: [P, T, P], ev: "potence" }, { id: "g3", nom: "Une vache sur la voie", tours: [P, T, P, P], ev: "frein" }, { id: "g4", nom: "Le wagon-lit", tours: [P, D, R], ev: "mallette" },
    { id: "g5", nom: "La soupe était froide", tours: [P, T, P, R], ev: "revolte" }, { id: "g6", nom: "Pleine vapeur", tours: [P, D] }, { id: "g7", nom: "Sous la montagne", tours: [P, T, P, T] },
  ],
  gares: [{ id: "s1", nom: "Terminus : les pickpockets", tours: [P, P, T, P], ev: "tire", gare: true }, { id: "s2", nom: "Terminus : le shérif attend", tours: [P, P, T, P], ev: "vengeance", gare: true }, { id: "s3", nom: "Terminus : on négocie", tours: [P, P, T, P], ev: "otage", gare: true }],
};
/** What each of them is secretly asked for, on every one of the last three trains. */
export type ButId = "tete" | "queue" | "propre" | "feu" | "poing" | "vols" | "bijou" | "toit" | "chemin" | "mallette";
export const BUTS: Record<ButId, string> = { tete: "Finir ce train sur la locomotive", queue: "Finir ce train dans le dernier wagon", propre: "Ne prendre aucune balle sur ce train", feu: "Toucher deux fois avec votre arme", poing: "Donner deux coups de poing", vols: "Ramasser trois butins", bijou: "Finir ce train avec un bijou", toit: "Finir ce train sur un toit", chemin: "Traverser huit wagons", mallette: "Finir ce train avec une mallette" }, VAUT_BUT = 500;
const TOUTES = new Map([...MANCHES.petites, ...MANCHES.grandes, ...MANCHES.gares].map((m) => [m.id, m]));
export const laManche = (id: string) => TOUTES.get(id)!;
/** What lies on the floor of each car: purses, jewels. */
export const WAGONS: readonly { id: string; nom: string; bourses: number; bijoux: number }[] = [
  { id: "bagages", nom: "Les bagages", bourses: 1, bijoux: 0 }, { id: "seconde", nom: "La seconde", bourses: 1, bijoux: 1 }, { id: "salon", nom: "Le salon", bourses: 0, bijoux: 3 },
  { id: "resto", nom: "Le restaurant", bourses: 3, bijoux: 0 }, { id: "courrier", nom: "Le courrier", bourses: 4, bijoux: 1 }, { id: "couchettes", nom: "Les couchettes", bourses: 3, bijoux: 1 },
];
export const BOURSES = [250, 250, 250, 250, 250, 250, 250, 250, 300, 300, 350, 350, 400, 400, 450, 450, 500, 500], BIJOU = 500, MALLETTE = 1000, PRIME = 1000;
