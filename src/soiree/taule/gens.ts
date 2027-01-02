// Who is inside, and for what. Names and faces are one line each: change them here, nowhere else.
export type PersoId = "comptable" | "armoire" | "cousin" | "baronne" | "clafoutis" | "bricole" | "pepe" | "meteo";
export type Stat = "force" | "tete" | "charme" | "adresse";
export const STATS: Record<Stat, string> = { force: "Force", tete: "Tête", charme: "Charme", adresse: "Adresse" };
export interface Perso { nom: string; mot: string; c: string; stats: Record<Stat, number>; /** Always there. */ don: string; /** Once a day. */ pouvoir: string; pdit: string; cible?: "ami" | "objet"; faible: string }
export const PERSOS: Record<PersoId, Perso> = {
  comptable: { nom: "La Comptable", mot: "Dix ans pour une virgule.", c: "#5fb4c9", stats: { force: 1, tete: 7, charme: 2, adresse: 4 }, don: "Les épreuves de groupe sont plus faciles avec elle.", pouvoir: "Tout est calculé", pdit: "La prochaine épreuve de groupe passe beaucoup mieux.", faible: "Se fatigue vite." },
  armoire: { nom: "L’Armoire", mot: "A tenu une porte. Trop longtemps.", c: "#d9773c", stats: { force: 8, tete: 1, charme: 2, adresse: 2 }, don: "Se fatigue deux fois moins.", pouvoir: "C’est moi", pdit: "Prend sur lui les soupçons de quelqu’un.", cible: "ami", faible: "On le voit de loin." },
  cousin: { nom: "Le Cousin", mot: "Le cousin de tout le monde.", c: "#7fbf5a", stats: { force: 3, tete: 3, charme: 4, adresse: 4 }, don: "Ses cadeaux comptent double.", pouvoir: "T’inquiète", pdit: "Rend toute son énergie à quelqu’un, et le fait oublier un moment.", cible: "ami", faible: "Ne dit jamais non." },
  baronne: { nom: "La Baronne", mot: "N’est pas baronne.", c: "#b27ad1", stats: { force: 1, tete: 4, charme: 8, adresse: 1 }, don: "Personne ne ment mieux. Un objectif secret de plus.", pouvoir: "Mon cher…", pdit: "Le garde le plus proche l’écoute pendant vingt-cinq secondes.", faible: "Ne porte rien de lourd." },
  clafoutis: { nom: "Don Clafoutis", mot: "Possède la moitié de la cantine.", c: "#c9514a", stats: { force: 3, tete: 3, charme: 6, adresse: 1 }, don: "Trois timbres chaque matin, et tout est moins cher.", pouvoir: "Un coup de fil", pdit: "Fait livrer un objet dont le plan a besoin.", faible: "Ne court pas." },
  bricole: { nom: "Bricole", mot: "A réparé la porte. Dans le mauvais sens.", c: "#e3b53f", stats: { force: 2, tete: 4, charme: 1, adresse: 7 }, don: "Une épreuve ratée par jour ne compte pas.", pouvoir: "Ça peut servir", pdit: "Change un objet de son sac en ce qui manque au plan.", cible: "objet", faible: "Parle toute seule." },
  pepe: { nom: "Pépé Perpète", mot: "Il était là avant les murs.", c: "#a9a7a0", stats: { force: 1, tete: 6, charme: 4, adresse: 3 }, don: "Sait toujours où sont les gardes.", pouvoir: "De mon temps…", pdit: "Un vieux passage : aucun garde ne le voit pendant vingt-cinq secondes.", faible: "Marche lentement." },
  meteo: { nom: "Miss Météo", mot: "Avait dit « grand soleil ».", c: "#4d8fd6", stats: { force: 2, tete: 5, charme: 5, adresse: 3 }, don: "Connaît les événements avant tout le monde.", pouvoir: "Avis contraire", pdit: "Annule le prochain ennui.", faible: "Se trompe de saison." },
};
export const LISTE_P = Object.keys(PERSOS) as PersoId[];
/** The others: they were here before, they will be here after. */
export type PnjId = "sieste" | "tarif" | "tricot" | "soupe" | "opera" | "silence" | "pigeon" | "jumeau";
export interface Pnj { nom: string; mot: string; /** Where he likes to be when nobody asks anything of him. */ aime: string; c: string }
export const PNJS: Record<PnjId, Pnj> = {
  sieste: { nom: "Jojo la Sieste", mot: "Dort debout. Entend tout.", aime: "gym", c: "#d98a4a" }, tarif: { nom: "Tarif", mot: "Vend de tout. Garde le ticket.", aime: "cour", c: "#d8a13c" }, tricot: { nom: "Gros Tricot", mot: "Une maille à l’endroit, un coup à l’envers.", aime: "biblio", c: "#8f6fc0" }, soupe: { nom: "Louche", mot: "Cuisinier. C’est lui, la punition.", aime: "cantine", c: "#e6e0d0" },
  opera: { nom: "Madame Contre-Ut", mot: "Chante à vingt-trois heures.", aime: "chapelle", c: "#d1567a" }, silence: { nom: "Silence", mot: "…", aime: "buanderie", c: "#6f8f8c" }, pigeon: { nom: "Roger Pigeon", mot: "Ses pigeons ne reviennent jamais.", aime: "cour", c: "#8aa0b4" }, jumeau: { nom: "Le Jumeau", mot: "C’était son frère. C’est toujours son frère.", aime: "atelier", c: "#b06a4a" },
};
export const LISTE_N = Object.keys(PNJS) as PnjId[];
/** What they say when they lie, and when they do not: the phone must tell one from the other. */
export const BRIGADIER = "Le brigadier Grinchard", DIRECTEUR = "M. Paisible", DOCTEUR = "Dr Compresse";
