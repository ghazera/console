// What is behind the doors. Each room is written out in full: what may be done, on what condition, and what it costs, before anybody chooses.
import { bien, choix, dit, jet, jeu, lutte, mal, op, type Chapitre } from "./noeuds.ts";
import { chapitres2 } from "./chapitres-2.ts";
export * from "./noeuds.ts";

export const CHAPITRES: readonly Chapitre[] = [
  // --- Fights, and what goes with them
  { id: "ronde", titre: "La dernière ronde", lieu: "cellules", cat: "combat", la: "sergent", recit: "Un garde fait sa ronde. Il n’a plus de peau, mais il a gardé l’horaire.", noeud: choix(
    op("Se battre", lutte([["sergent"]])),
    op("Attendre qu’il passe", jet("groupe", "R", 1, dit("Il passe. Il salue. Vous saluez."), { par: 0.5, non: dit("Quelqu’un a éternué.", undefined, lutte([["sergent"]])) })),
  ) },
  { id: "faim", titre: "Ce qui grattait", lieu: "crypte", cat: "combat", la: "goule", recit: "Ça grattait depuis le début de l’escalier. Ça a fini de gratter.", noeud: lutte([["goule"]]) },
  { id: "toile", titre: "La grande toile", lieu: "couloir", cat: "combat", la: "tisseuse", recit: "Le couloir est tendu de soie. Au milieu, quelqu’un vous attend, avec beaucoup de mains.", noeud: choix(
    op("Se battre", lutte([["tisseuse"]])),
    op("Brûler la toile", dit("La soie part d’un coup. Elle, un peu moins vite.", undefined, lutte([["goule"]])), { si: { tag: "lumiere" }, prend: "lumiere" }),
    op("Ramper dessous", jet("chacun", "RD", 1, dit("Vous avez rampé. Elle vous a regardés ramper."), { rate: [{ mal: "poison", n: 3, a: "rates" }] })),
  ) },
  { id: "pardon", titre: "Le duel", lieu: "armurerie", cat: "combat", la: "chevalier", recit: "Un chevalier vous salue bien bas. En se relevant, il a sorti l’épée.", noeud: lutte([["chevalier"]], { gagne: dit("Il pose un genou. Son armure se vide, comme une cruche.", [bien(1, "tous")]) }) },
  { id: "murquimarche", titre: "Le mur manquant", lieu: "couloir", cat: "combat", la: "contrefort", recit: "Il manque un pilier. Il est derrière vous.", noeud: lutte([["contrefort"]]) },
  { id: "gouttiere", titre: "La gouttière", lieu: "chapelle", cat: "combat", la: "gargouille", recit: "Il pleut dans la chapelle. La gargouille regarde le plafond, puis vous, puis le plafond.", noeud: lutte([["gargouille"]]) },
  { id: "comptine", titre: "La femme qui compte", lieu: "jardin", cat: "combat", la: "aveugle", recit: "Une vieille femme compte des cailloux. Elle en a un par personne ici. Elle en a un de trop.", noeud: choix(
    op("Se battre", lutte([["aveugle"]])),
    op("Lui rendre un caillou", jet("ouvre", "S", 2, dit("Le compte est bon. Elle range tout, elle est presque déçue.", [bien(2, "faible")]), { rate: [mal(1)], non: dit("Ce n’était pas le bon caillou.", undefined, lutte([["aveugle"]])) })),
  ) },
  { id: "votrenom", titre: "Votre nom", lieu: "cimetiere", cat: "combat", la: "spectre", recit: "Une tombe ouverte, une pierre neuve. Le nom de celui qui a poussé la porte est déjà gravé.", noeud: lutte([["spectre"]]) },
  { id: "meute", titre: "La meute", lieu: "jardin", cat: "combat", la: "loup", recit: "Les ronces ont des yeux. Deux par deux.", noeud: lutte([["loup"]]) },
  { id: "parade", titre: "La salle d’armes", lieu: "armurerie", cat: "combat", la: "armure", recit: "Douze armures vides, en rang. Onze ne bougent pas.", noeud: choix(
    op("Se battre", lutte([["armure"]], { gagne: dit("Dans le râtelier, tout n’est pas rouillé.", [{ objet: 1 }]) })),
    op("Marcher au pas avec elles", jeu("souffle", 2, dit("Gauche, droite. La treizième armure, c’était vous."), dit("Vous êtes parti du mauvais pied.", [mal(1, "tous")], lutte([["armure"]])))),
  ) },
  { id: "matines", titre: "Les matines", lieu: "sanctuaire", cat: "combat", la: "dechu", recit: "Quelqu’un chante l’office. À l’envers. L’écho, lui, le chante à l’endroit.", noeud: lutte([["dechu"]]) },
  { id: "ouvrage", titre: "L’heure supplémentaire", lieu: "torture", cat: "combat", la: "tourmenteur", recit: "L’atelier est propre, les outils rangés par taille. L’artisan lève la tête : il n’attendait plus personne ce soir.", noeud: lutte([["tourmenteur"]]) },
  { id: "coffre", titre: "Le beau coffre", lieu: "cellier", cat: "tresor", la: "coffre", recit: "Un coffre magnifique, seul au milieu de la pièce. Rien autour. Pas même de la poussière.", noeud: choix(
    op("L’ouvrir", dit("Il s’ouvre tout seul. Il a des dents.", [mal(2)], lutte([["mimique"]], { gagne: dit("À l’intérieur, il y avait quand même un trésor.", [{ objet: 1 }]) }))),
    op("Le piquer d’abord", dit("Il a crié. Les coffres ne crient pas.", undefined, lutte([["mimique"]], { gagne: dit("À l’intérieur, il y avait quand même un trésor.", [{ objet: 1 }]) })), { si: { tag: "arme" } }),
    op("Le laisser", dit("Vous sortez. Derrière vous, le coffre soupire.")),
  ) },
  { id: "bouche", titre: "La bouche d’égout", lieu: "egouts", cat: "combat", la: "egout", recit: "L’eau monte. L’eau a des doigts.", noeud: lutte([["egout"]]) },
  { id: "colonne", titre: "La colonne", lieu: "catacombes", cat: "combat", la: "ossuaire", recit: "Les crânes sont empilés jusqu’à la voûte. La pile respire.", noeud: lutte([["ossuaire"]]) },
  { id: "plafond", titre: "Le plafond", lieu: "escalier", cat: "combat", la: "chauves", recit: "N’applaudissez pas. Le plafond dort.", noeud: choix(
    op("Passer sans un bruit", jeu("souffle", 1, dit("Vous êtes passés. Le plafond a changé d’épaule."), dit("Le plafond s’est réveillé.", undefined, lutte([["chauves"]])))),
    op("Courir", jet("chacun", "FD", 1, dit("On ne court jamais assez vite sous un plafond."), { rate: [mal(2, "rates")] })),
  ) },
  { id: "corniche", titre: "Celui qui attend", lieu: "pont", cat: "combat", la: "charognard", recit: "Un grand oiseau est perché sur le pont. Il vous regarde comme on lit un menu.", noeud: lutte([["charognard"]]) },
  { id: "regard", titre: "Le nid de pierre", lieu: "puits", cat: "combat", la: "vouivre", recit: "La salle est pleine de statues très réussies. Toutes ont l’air surpris.", noeud: lutte([["vouivre"]], { gagne: dit("Une statue vous remercie. À sa façon, elle s’effrite.", [bien(2, "faible")]) }) },
  { id: "service", titre: "Le service du soir", lieu: "cuisine", cat: "combat", la: "cuisinier", recit: "Le feu ronfle, la marmite chante. Le cuisinier s’essuie les mains : il lui manquait justement quelque chose.", noeud: choix(
    op("Se battre", lutte([["cuisinier"]], { gagne: dit("La soupe est très bonne. Personne ne demande la recette.", [bien(2)]) })),
    op("Goûter et le féliciter", jet("ouvre", "RS", 2, dit("Il rougit. Il vous ressert.", [bien(2)]), { rate: [mal(2)], non: dit("Vous avez demandé du sel.", undefined, lutte([["cuisinier"]])) })),
  ) },
  { id: "fils", titre: "Le petit théâtre", lieu: "galerie", cat: "combat", la: "pantin", recit: "Un théâtre de marionnettes. La pièce raconte votre évasion. Elle s’arrête à ce soir.", noeud: lutte([["pantin"]]) },
  { id: "veuve", titre: "La chaise vide", lieu: "chapelle", cat: "combat", la: "pleureuse", recit: "Au premier rang, une femme en noir. Elle pleure depuis si longtemps que le banc a pris la forme.", noeud: choix(
    op("Se battre", lutte([["pleureuse"]])),
    op("S’asseoir à côté d’elle", jet("ouvre", "S", 2, dit("Elle se mouche. Elle vous laisse quelque chose sur le banc.", [{ objet: 1 }]), { rate: [mal(1)], non: dit("Vous avez ri. C’était nerveux.", undefined, lutte([["pleureuse"]])) })),
  ) },
  { id: "verger", titre: "Le verger", lieu: "jardin", cat: "combat", la: "racine", recit: "Un seul arbre. Les fruits ont des bottes.", noeud: lutte([["racine"]]) },
  { id: "spores", titre: "La cave qui tousse", lieu: "cellier", cat: "combat", la: "bolet", recit: "Des champignons, jusqu’au plafond. Ils ont arrêté de pousser quand vous êtes entrés.", noeud: lutte([["bolet"]], { gagne: dit("Sous le chapeau, il restait un bout de prisonnier. Et son sac.", [{ objet: 1 }]) }) },
  { id: "lueurs", titre: "Les petites lumières", lieu: "cimetiere", cat: "combat", la: "follet", recit: "Des petites lumières dansent entre les tombes. Elles vous font signe d’approcher. Elles sont très polies.", noeud: choix(
    op("Se battre", lutte([["follet"]])),
    op("Les suivre", jet("groupe", "S", 1, dit("Elles vous ramènent au chemin. Avec trois heures d’avance.", [{ avance: 1 }]), { par: 0.5, non: dit("Elles vous ont menés à elles.", [mal(1, "tous")], lutte([["follet"]])) })),
  ) },
  { id: "statue", titre: "Ne parlez pas de lui", lieu: "sanctuaire", cat: "combat", la: "ange", recit: "Un ange de plomb, les mains sur le visage. Je n’en dirai pas plus : il écoute.", noeud: lutte([["ange"]]) },
  { id: "margelle", titre: "La margelle", lieu: "puits", cat: "combat", la: "crapaud", recit: "Le puits est bouché. Par quelqu’un.", noeud: lutte([["crapaud"]]) },
  { id: "galeriever", titre: "Le trou dans le mur", lieu: "couloir", cat: "combat", la: "ver", recit: "Il y a un trou rond dans le mur. Puis un autre. Puis un autre, beaucoup plus près.", noeud: lutte([["ver"]]) },
  { id: "rayonnages", titre: "Le rayon interdit", lieu: "bibliotheque", cat: "combat", la: "grimoires", recit: "Silence, dans une bibliothèque. Les livres y tiennent. Ils ont des dents pour ça.", noeud: choix(
    op("Se battre", lutte([["grimoires"]])),
    op("Lire à voix haute", jet("ouvre", "S", 2, dit("Les livres se calment. L’un d’eux s’ouvre à la bonne page.", [{ revele: 1 }, { objet: 1 }]), { rate: [mal(1, "tous")], non: dit("Vous avez corné une page.", undefined, lutte([["grimoires"]])) })),
  ) },
  { id: "oeil", titre: "La lucarne", lieu: "observatoire", cat: "combat", la: "veilleur", recit: "Au bout du télescope, il y a un œil. Il ne regarde pas les étoiles.", noeud: lutte([["veilleur"]]) },
  { id: "glaces", titre: "Le cabinet des glaces", lieu: "miroirs", cat: "combat", la: "reflets", recit: "Dans le miroir, vous êtes tous là. Dans le miroir, vous n’avez pas arrêté d’avancer.", noeud: choix(
    op("Se battre", lutte([["reflets"]])),
    op("Fermer les yeux et avancer", jeu("souffle", 2, dit("Quelqu’un vous a tenu la porte. Personne ne demande qui."), dit("Vous avez regardé. Eux aussi.", undefined, lutte([["reflets"]])))),
  ) },
  { id: "trousseau", titre: "Le trousseau", lieu: "cellules", cat: "combat", la: "geolier", recit: "Le geôlier fait l’inventaire. Il lui manque des prisonniers. Il vient de les retrouver.", noeud: lutte([["geolier"]], { gagne: dit("Il avait bien toutes les clés.", [{ donne: "clef" }]) }) },
  { id: "chiens", titre: "Le chenil", lieu: "chenil", cat: "combat", la: "dogues", recit: "La laisse est là. Le collier est là. Le chien est là. Les trois ne sont plus ensemble.", noeud: choix(
    op("Se battre", lutte([["dogues", -1]])),
    op("Leur lancer de quoi manger", dit("Ils se couchent. L’un d’eux rapporte la gamelle.", [bien(1)]), { si: { tag: "vivres" }, prend: "vivres" }),
  ) },
  { id: "nid", titre: "Le nid", lieu: "egouts", cat: "combat", la: "rats", recit: "Un rat, ça va. C’est à partir du trentième que ça devient une assemblée.", noeud: lutte([["rats"]]) },
  { id: "levee", titre: "La relève", lieu: "crypte", cat: "combat", la: "sergent", recit: "Les morts font la queue pour prendre leur service. Vous êtes dans la file.", noeud: lutte([["servant"], ["sergent"]]) },
  ...chapitres2,
];
