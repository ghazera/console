// What lives in there. For each: what must be taken from it (F, R, S; `par`, so many dice of the castle for each prisoner), what it costs to be late, and what it does that the others do not.
export type Don =
  | "hate" | "esquive" | "vise" | "peur" | "essaim" | "travers" | "vole" | "venin" | "vorace" | "repousse" | "mue"
  // The lords have habits of their own.
  | "visages" | "releve" | "hache" | "souffle" | "interdit" | "peste" | "serrures";
export const DONS: Record<Don, [nom: string, dit: string]> = {
  hate: ["Hâte", "Frappe avant vous : celui qui a ouvert la porte."],
  esquive: ["Esquive", "Un tour sur deux, évite le premier coup simple. Pas les doubles."],
  vise: ["Acharné", "Ne frappe que le plus faible de ceux qui se battent."],
  peur: ["Effroi", "Personne ne se repose devant lui."],
  essaim: ["Essaim", "Plus il en reste, plus ça mord."],
  travers: ["Spectral", "Traverse les objets : seul un double protège."],
  vole: ["Pillard", "Qui est blessé perd un objet."],
  venin: ["Venin", "Qui est blessé perd un point aux deux portes suivantes."],
  vorace: ["Vorace", "S’il blesse quelqu’un, un symbole repousse."],
  repousse: ["Tenace", "Tous les trois tours, un symbole repousse."],
  mue: ["Changeant", "À chaque tour, ses symboles changent."],
  visages: ["Il porte vos visages", "Ce que vous avez le plus lancé ne comptera pas au tour d’après."],
  releve: ["Relève les morts", "Un tour sur deux, un servant se lève."],
  hache: ["La hache", "À chaque tour, il désigne quelqu’un : double blessure s’il ne pare pas."],
  souffle: ["Le souffle", "Tous les trois tours, il crache : trois blessures de plus."],
  interdit: ["La page arrachée", "À chaque tour, un symbole ne compte plus."],
  peste: ["La peste", "Qui est blessé perd encore un point au tour suivant."],
  serrures: ["Trois serrures", "Il faut finir un symbole avant de toucher au suivant."],
};
/** How it holds itself, and moves. */
export type Allure = "droit" | "quatre" | "araignee" | "serpent" | "vol" | "flotte" | "coffre" | "masse" | "nuee";
export interface Bete { id: string; nom: string; s: string; par: number; deg: number; dons?: readonly Don[]; allure: Allure; /** How tall, in metres. */ h: number; /** One line for the book. */ dit: string; boss?: true; /** Never met by itself in the book. */ cache?: true }
const b = (id: string, nom: string, s: string, par: number, deg: number, allure: Allure, h: number, dit: string, dons?: readonly Don[]): Bete => ({ id, nom, s, par, deg, allure, h, dit, ...(dons ? { dons } : {}) });
export const BETES: readonly Bete[] = [
  b("rats", "La Rataille", "", 1.5, 1, "nuee", 0.5, "Trente rats, un seul avis.", ["essaim"]),
  b("sergent", "Le Sergent d’os", "F", 1, 2, "droit", 1.85, "Mort depuis trois rois. Jamais relevé de sa garde."),
  b("goule", "La Goule", "R", 1, 1, "droit", 1.6, "Elle a faim. Elle a toujours eu faim.", ["vorace"]),
  b("tisseuse", "La Tisseuse", "RR", 1, 2, "araignee", 1.7, "Huit pattes, aucune excuse.", ["venin"]),
  b("chevalier", "Le Chevalier sans pardon", "FF", 1, 3, "droit", 2.1, "Il cherche quelqu’un à qui s’excuser. Il n’écoute pas."),
  b("contrefort", "Le Contrefort", "FF", 1, 3, "droit", 2.6, "Il tenait un mur. Le mur tient sans lui.", ["repousse"]),
  b("gargouille", "La Gargouille", "FS", 1, 2, "droit", 1.7, "Elle a craché de l’eau quatre cents ans. Elle change.", ["esquive"]),
  b("aveugle", "La Sorcière aveugle", "SS", 1, 2, "droit", 1.75, "Elle ne vous voit pas. Elle vous compte.", ["mue"]),
  b("spectre", "Le Spectre", "S", 1, 2, "flotte", 2.1, "Il répète votre nom comme s’il était à lui.", ["travers"]),
  b("loup", "Le Loup galeux", "FR", 1, 2, "quatre", 1.35, "Il est entré par la forêt. Il n’y a pas de forêt.", ["hate"]),
  b("armure", "L’Armure vide", "F", 1.5, 2, "droit", 2, "Il n’y a personne dedans. On a vérifié. Une fois."),
  b("dechu", "Le Moine déchu", "SS", 0.5, 2, "droit", 1.85, "Il prie à l’envers. Ça marche.", ["peur"]),
  b("tourmenteur", "Le Tourmenteur", "FF", 1, 3, "droit", 2.05, "Très consciencieux. C’est tout ce qu’on lui reproche.", ["vise"]),
  b("mimique", "La Mimique", "R", 1, 3, "coffre", 1.1, "Un coffre. Avec des dents. Donc pas un coffre.", ["mue"]),
  b("egout", "L’Abomination des égouts", "FR", 1, 2, "masse", 2.2, "On a jeté beaucoup de choses. Elles se sont entendues.", ["vorace"]),
  b("ossuaire", "Le Gardien des catacombes", "FS", 1.5, 2, "serpent", 2.4, "Mille morts, une seule colonne."),
  b("chauves", "Les Pipistrelles", "", 1.5, 1, "vol", 1.9, "Elles dormaient.", ["essaim", "esquive"]),
  b("charognard", "Le Charognard", "RS", 0.5, 2, "vol", 1.6, "Il attend. Il n’attend jamais très longtemps.", ["vole"]),
  b("vouivre", "La Vouivre", "RS", 1, 2, "serpent", 1.9, "Regardez ailleurs.", ["venin"]),
  b("cuisinier", "Le Cuisinier", "FF", 1, 2, "droit", 2, "Le plat du jour, c’est le jour qui le décide.", ["vorace"]),
  b("pantin", "Le Pantin", "RR", 0.5, 2, "droit", 1.7, "Les fils montent. On ne voit pas jusqu’où.", ["mue"]),
  b("pleureuse", "La Pleureuse", "SS", 1, 2, "flotte", 1.9, "Elle pleure quelqu’un. Bientôt.", ["peur"]),
  b("racine", "La Racine", "FFS", 0.5, 2, "droit", 2.5, "Le jardin n’a pas été arrosé. Il a trouvé autre chose.", ["repousse"]),
  b("bolet", "Le Bolet", "S", 1, 1, "masse", 1.5, "Ne respirez pas. Trop tard.", ["venin"]),
  b("follet", "Les Feux follets", "", 1, 1, "vol", 1.7, "Suivez-les. Tout le monde les a suivis.", ["essaim", "travers"]),
  b("ange", "L’Ange de plomb", "FSS", 0.5, 3, "droit", 2.4, "Il ne bouge que quand on parle de lui."),
  b("crapaud", "Le Crapaud du puits", "F", 1, 2, "quatre", 1.3, "Il a avalé la clé. Et celui qui la cherchait.", ["vole"]),
  b("ver", "Le Ver des murs", "FR", 0.5, 2, "serpent", 1.8, "Le château a des trous. Ils sont habités.", ["hate"]),
  b("grimoires", "Les Grimoires", "SS", 0.5, 1, "vol", 1.8, "Ils mordent la main qui les feuillette.", ["mue"]),
  b("veilleur", "Le Veilleur", "RSS", 0.5, 3, "flotte", 1.9, "Un œil. Pas de paupière. Il est très fatigué.", ["vise"]),
  b("reflets", "Vos Reflets", "", 1.5, 2, "droit", 1.8, "Ils ont votre tête, et moins de scrupules."),
  b("geolier", "Le Geôlier", "FR", 1, 2, "droit", 1.9, "Il a toutes les clés, et aucune envie.", ["peur"]),
  b("dogues", "Les Dogues", "FR", 0, 1, "quatre", 0.95, "Ils ont mangé le précédent maître-chien."),
  b("servant", "Un Servant", "", 0.5, 1, "droit", 1.65, "Il se lève. Il s’excuse presque."),
];
const g = (id: string, nom: string, s: string, par: number, deg: number, allure: Allure, h: number, dit: string, dons: readonly Don[]): Bete => ({ ...b(id, nom, s, par, deg, allure, h, dit, dons), boss: true });
export const GARDIENS: readonly Bete[] = [
  g("roi", "Le Roi sans visage", "FRS", 2, 3, "droit", 2.5, "On a oublié son visage. Il en cherche un.", ["visages"]),
  g("reine", "La Reine des morts", "SS", 2, 2, "droit", 2.6, "Sa cour est au complet. Il reste des tabourets.", ["releve"]),
  g("bourreau", "Le Bourreau éternel", "FFF", 2, 2, "droit", 2.9, "Il n’a jamais manqué personne. Personne ne lui a manqué.", ["hache"]),
  g("dragon", "Le Dragon des profondeurs", "FFR", 2, 2, "serpent", 3.4, "Le château a été construit dessus. Par politesse.", ["souffle"]),
  g("archiviste", "L’Archiviste maudit", "SSR", 2, 2, "flotte", 2.7, "Il a déjà écrit comment ça finit.", ["interdit"]),
  g("devoreur", "Le Dévoreur d’âmes", "RS", 2, 2, "masse", 3, "Il ne mâche pas.", ["vorace"]),
  g("peste", "Le Seigneur de la peste", "RSS", 2, 2, "droit", 2.6, "Il ne serre la main à personne. Il préfère les joues.", ["peste"]),
  g("porte", "Le Gardien de l’ultime porte", "FRS", 1.5, 3, "droit", 3.2, "Trois serrures, un seul trousseau : lui.", ["serrures"]),
];
export const adversaire = (id: string): Bete => (BETES.find((x) => x.id === id) ?? GARDIENS.find((x) => x.id === id))!;
