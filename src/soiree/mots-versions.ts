// Rounds one has already played, with something changed in them: said in one line, and written on a ribbon.
import type { Ronde } from "./textes.ts";

export interface Version {
  r: Ronde;
  id: string;
  mot: string;
  regle: string;
  dit: string;
}
export const VERSIONS: Version[] = [
  { r: "telepathie", id: "trio", mot: "Tous différents", regle: "Vous deux et Marcel : trois réponses différentes.", dit: "Aujourd'hui, je joue aussi. Et il nous faut trois réponses différentes. Moi, j'ai déjà choisi." },
  { r: "shaker", id: "tourne", mot: "Ça tourne !", regle: "Toutes les douze secondes, le livre change de main.", dit: "Le shaker, mais toutes les douze secondes, le livre change de main. Si vous aviez pris l'habitude, perdez-la." },
  { r: "plateau", id: "chat", mot: "Un chat à bord", regle: "Un chat sur le plateau. Il fait ce qu’il veut.", dit: "Le même plateau, et le chat du voisin dessus. Il a déjà choisi le verre qu'il va pousser." },
  { r: "rire", id: "asterion", mot: "Astérion raconte", regle: "Téléphone sur le ventre. Ce soir, les blagues sont de lui.", dit: "Ce soir, les blagues sont d'Astérion. Il les a écrites lui-même. Je décline toute responsabilité." },
  { r: "mime", id: "style", mot: "Avec les formes", regle: "Un mot, aucun bruit, et le style écrit sur le mur.", dit: "Un mime, mais avec les formes. Le style est écrit sur le mur, et je note la conviction." },
  { r: "dessin", id: "efface", mot: "L'encre magique", regle: "L'un dessine, l'autre devine. L'encre s'efface toute seule.", dit: "J'ai acheté l'encre la moins chère. Elle s'efface au bout de quatre secondes. Dessinez vite, et mal." },
  { r: "nous", id: "rafale", mot: "En rafale", regle: "Sept questions, cinq secondes chacune. Soyez d'accord cinq fois.", dit: "Sept questions, cinq secondes chacune. Si vous réfléchissez, c'est que vous cachez quelque chose." },
  { r: "flan", id: "trois", mot: "Trois infos, un flan", regle: "Trois affirmations. Trouvez la fausse, ensemble.", dit: "Trois informations. Deux sont vraies. La troisième, c'est ma cousine." },
  { r: "question", id: "veste", mot: "Retournez vos vestes", regle: "À mi-parcours, chacun défend l'autre camp. Avec la même conviction.", dit: "Vous défendez votre camp. Et à la cloche, vous retournez votre veste. Comme à l'Assemblée." },
  { r: "mot", id: "facon", mot: "À la façon de…", regle: "Finissez la phrase, dans le style écrit sur le mur.", dit: "Un petit mot doux. Mais avec un style imposé, sinon c'est trop facile d'être sincère." },
  { r: "soleil", id: "ment", mot: "La musique ment", regle: "La musique ne veut plus rien dire. Regardez Astérion, et lui seul.", dit: "Astérion a parlé au DJ. La musique ne veut plus rien dire. Ne quittez pas son dos des yeux." },
  { r: "gobe", id: "piment", mot: "Le piment", regle: "Mangez tout. Le piment inverse votre gauche et votre droite.", dit: "J'ai ajouté du piment. Qui l'avale ne sait plus où est sa gauche. Ni sa droite. Ni son nom." },
  { r: "western", id: "nuit", mot: "Duel de nuit", regle: "On ne voit rien. Lâchez quand Marcel dit : prout.", dit: "Il fait nuit. On ne voit que vos yeux. N'écoutez que moi, et lâchez au mot : prout." },
  { r: "sumo", id: "givre", mot: "Pizza surgelée", regle: "Ça glisse. Poussez l'autre à l'eau, si vous arrivez à freiner.", dit: "La pizza sort du congélateur. Ça glisse. Beaucoup. Freinez hier." },
  { r: "patate", id: "theme", mot: "Le thème change", regle: "Tous les trois lancers, un nouveau thème. Suivez.", dit: "La même patate. Mais tous les trois lancers, je change de thème. Parce que je m'ennuie." },
  { r: "secondes", id: "horloge", mot: "L'horloge qui ment", regle: "Comptez dans votre tête. L'horloge du mur raconte n'importe quoi.", dit: "J'ai mis une horloge, pour vous aider. Elle est fausse. Elle le sait. Elle s'en fiche." },
  { r: "goutte", id: "cache", mot: "Le verre caché", regle: "On ne voit plus le verre. Il faut l'écouter se remplir.", dit: "J'ai mis un torchon sur le verre. Tendez l'oreille : il chante de plus en plus aigu." },
  { r: "pong", id: "bouge", mot: "Gobelets baladeurs", regle: "Tirez en arrière, lâchez. Les gobelets ne vous attendent pas.", dit: "Ce soir, les gobelets se promènent. C'est leur droit. Visez là où ils seront." },
  { r: "guimauve", id: "tempete", mot: "Le vent se lève", regle: "Dorée partout, cramée nulle part. Et le vent tourne.", dit: "Une guimauve, au milieu d'une tempête. La météo l'avait dit. C'est moi, la météo." },
  { r: "lifting", id: "memoire", mot: "De mémoire", regle: "Regardez bien le modèle : il disparaît tout de suite.", dit: "Je vous montre le modèle une seule fois. Après, vous me refaites la tête de mémoire. Et je sors avec." },
  { r: "ardoise", id: "mains", mot: "On échange", regle: "Un dessin, deux boutons. Et on échange les boutons en route.", dit: "Chacun son bouton. Jusqu'à la cloche. Après, chacun celui de l'autre." },
  { r: "fringale", id: "echange", mot: "On change d'assiette", regle: "L'un le sucré, l'autre le salé. Et ça s'inverse sans prévenir.", dit: "L'un mange sucré, l'autre salé. Et quand je siffle, on échange. Le corps humain est formidable." },
  { r: "nenuphars", id: "croco", mot: "Le crocodile", regle: "Marcel crie, vous sautez. La feuille qui bouge a des dents.", dit: "Un crocodile s'est inscrit. Il se met sous une feuille, et elle frétille. Ne soyez pas dessus." },
  { r: "louche", id: "duel", mot: "Mieux que Marcel", regle: "Marcel donne son chiffre. Votre moyenne doit être plus près.", dit: "Je donne aussi mon chiffre. Il suffit que votre moyenne soit meilleure que moi. Ma mère y arrive." },
  { r: "coussin", id: "marabout", mot: "Marabout", regle: "Chaque mot commence par la fin du précédent. Oubliez le thème.", dit: "Marabout, bout de ficelle, selle de cheval. Chaque mot commence par la fin du précédent. Et ne vous asseyez pas dessus." },
];
/** How it must be mimed. */
export const STYLES: string[] = ["Au ralenti", "En robot", "En grand opéra", "Comme si c’était très triste", "En star de cinéma", "Avec deux grammes", "En danseuse étoile", "Comme un pingouin", "En présentateur météo", "Très amoureux", "En colère noire", "Sur un seul pied", "En agent secret", "Comme un bébé", "En chef d’orchestre", "Gravement constipé", "En culturiste", "Dans la tempête"];
/** How a sweet word may be written. */
export const FACONS: string[] = ["Façon petite annonce", "Façon facture", "Façon chevalier du Moyen Âge", "Façon commentateur de foot", "Façon notice de médicament", "Façon bulletin météo", "Façon avis en ligne", "Façon enfant de six ans", "Façon bande-annonce de film", "Façon horoscope", "Façon recette de cuisine", "Façon message de la banque", "Façon guide touristique", "Façon grand-mère"];
/** First words, for a chain. */
export const CHAINES: string[] = ["Marabout", "Chocolat", "Coloc", "Raclette", "Pyjama", "Bateau", "Camembert", "Flamant", "Canapé", "Moustache", "Pantoufle", "Saucisson"];

/** Astérion's jokes: his own voice, and his own idea of what a joke is. */
export const BLAGUES_MINO: string[] = [
  "C'est un Minotaure qui entre dans un bar. Il cherche la sortie. Trois mille ans.",
  "Toc toc. Qui est là ? Personne. J'habite seul.",
  "Pourquoi j'ai pas de tapis rouge ? Parce que je fonce dedans.",
  "Ma mère m'a dit : sors un peu. J'ai mis six ans. C'était la cuisine.",
  "J'ai demandé mon chemin. Le gars a crié. Il court encore. Il est perdu aussi, maintenant.",
  "C'est l'histoire d'une vache et d'un homme. Voilà. C'est moi. Fin.",
  "J'ai fait un régime. Que des légumes. Enfin, ils bougeaient pas.",
  "Le coiffeur m'a dit : je coupe où ? J'ai dit : pas les cornes, c'est mes antennes.",
  "J'ai une bonne mémoire des visages. Je les revois. Pas eux.",
  "J'ai joué à cache-cache avec Thésée. J'ai gagné. Il a triché, il avait une pelote.",
  "Qu'est-ce qui a quatre pattes le matin, et zéro patience le soir ? Une chaise, chez moi.",
  "J'ai testé le yoga. La posture du taureau. J'étais déjà en place.",
  "On m'a offert un GPS. Il a dit : faites demi-tour. Il a pleuré.",
  "Mon psy m'a dit : vous tournez en rond. Je lui ai dit : c'est un labyrinthe, monsieur.",
  "J'ai mangé un clown. Ça avait un drôle de goût.",
  "Je suis mi-homme, mi-taureau. Le lundi, les deux moitiés sont absentes.",
  "J'ai pris l'ascenseur. Toute la famille est descendue. On était au quinzième.",
  "J'ai essayé d'être végétarien. Le steak a rien dit. C'est là que j'ai compris.",
  "J'ai un cousin en Camargue. Il a un ruban sur la tête. Il dit que c'est un travail.",
  "J'ai demandé une table pour un. On m'a donné la table, le serveur, et les clés.",
  "Une fois, j'ai trouvé la sortie. Il pleuvait. Je suis rentré.",
  "Tu connais la blague du papier toilette ? Moi non plus. J'en ai jamais eu.",
  "J'ai fait un puzzle. Deux pièces. J'ai perdu la deuxième. C'était le chien.",
  "J'ai appelé mon labyrinthe Kevin. Comme ça, je dis : je suis coincé dans Kevin. Et les gens raccrochent.",
];
export const DIT_VERSIONS = {
  /** Marcel's own answer, his own number, his own clock. */
  trio_moi: ["Et moi, j'avais mis ça !", "Ma réponse à moi : tadam !"],
  trio_oui: ["Trois réponses, trois cerveaux. Enfin, deux et demi."],
  trio_non: ["Quelqu'un a répondu comme quelqu'un. Quelle honte.", "On pense pareil. Ça m'inquiète pour vous."],
  troc: ["On échange !", "Et on inverse !", "Changement de propriétaire !"],
  veste: ["Retournez vos vestes ! Même conviction, autre camp !", "Et maintenant, le contraire ! Sans rougir !"],
  piment: ["Du piment ! La gauche est à droite !", "Ça chauffe ! Tu tournes à l'envers !"],
  chat: ["Le chat est monté.", "Il pousse ! Il pousse, et il vous regarde !", "Ne le grondez pas, il prend des notes."],
  croco_la: ["Il est là-dessous !", "Une feuille qui frétille, c'est jamais bon signe."],
  croco_miam: ["Croqué !", "Il a eu un bout. Il dit que ça va."],
  mieux_oui: ["Vous êtes meilleurs que moi. Je demande un recomptage."],
  mieux_non: ["Battus par un oiseau. Sur un chiffre.", "Marcel, un. L'école de la République, zéro."],
  nuit_prout: ["Prout !"],
  nuit_leurre: ["Proust !", "Trousse !", "Poutre !", "Brousse !", "Proue !", "Croûte !", "Troupe !", "Prune !"],
  mino_raconte: ["Bon. Celle-là, elle est bien.", "J'en ai une autre. Pardon."],
} as const;
