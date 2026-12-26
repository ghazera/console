// Everything Marcel says, and everything he asks. Read aloud ahead of time by tools/soiree/voix.py:
// a line is known by its place here ("gagne.3"), so its recording and its text stay together.

export type Mode = "verre" | "nuage" | "eau";
export type Ronde = "telepathie" | "shaker" | "plateau" | "rire" | "mime" | "nous" | "flan" | "monstre" | "dessin" | "souffle" | "question" | "mot";

/** What he says, by occasion. */
export const DIT = {
  ouverture_verre: [
    "Bonsoir ! Moi, c'est Marcel. Flamant rose, animateur, légende. Ce soir, c'est vous deux contre moi. Vous réussissez, je bois. Vous ratez, vous trinquez. Que le meilleur foie gagne !",
    "Bonsoir bonsoir ! Marcel, pour vous servir. J'avais demandé une salle pleine. On m'a donné un canapé. Tant pis ! Vous jouez ensemble. Vous réussissez, je bois. Vous ratez, vous trinquez.",
  ],
  ouverture_nuage: [
    "Oh... Bonsoir. Il est tard, non ? Ou tôt. Moi, c'est Marcel. Ce soir, rien ne presse. Vous jouez ensemble. Et quand vous réussissez... c'est moi qui plane.",
    "Bonsoir, vous deux. Installez-vous. Non, mieux que ça. Voilà. Je suis Marcel. Je tiens sur une patte depuis ce matin, et je ne sais plus laquelle. On joue ensemble. Tranquille.",
  ],
  ouverture_eau: [
    "Bonsoir ! Moi, c'est Marcel. Ce soir, on tourne à l'eau, et c'est excellent pour mes plumes. Vous jouez ensemble. Vous réussissez, je bois un grand verre. Vous ratez, vous avez un gage.",
    "Bonsoir ! Marcel, flamant rose, frais comme un gardon. Ce soir, pas une goutte. On va quand même faire n'importe quoi.",
  ],
  attente: ["Prenez vos téléphones, et visez le carré. Avec l'appareil photo. Pas avec le pouce.", "J'attends encore quelqu'un. Je ne suis pas pressé. Enfin, un peu.", "Et de un ! Il m'en faut deux. Je suis flamant, pas magicien."],
  // --- Before each round -----------------------------------------------------------------
  telepathie: ["Télépathie ! Choisissez la même réponse, sans vous parler. Et sans froncer les sourcils, je vous vois.", "Télépathie. Une question, deux cerveaux, une seule réponse. Silence total."],
  shaker: ["Le shaker piégé ! L'un tient les bouteilles. L'autre tient la recette. Et personne ne montre son écran. Parlez vite, ça va sauter !", "Attention, cocktail explosif ! Un qui verse, un qui lit. Il faut tout se dire. Tout. Très vite."],
  plateau: ["Le plateau ! Chacun tient un bout. Penchez votre téléphone pour monter ou descendre. Et ne cassez rien, c'est à ma mère.", "On débarrasse ! Un plateau, deux serveurs. À vous de rester droits. Moi, j'ai arrêté d'essayer."],
  rire: ["Interdit de rire ! Allongez-vous, le téléphone posé sur le ventre. Si ça bouge, je le saurai.", "Interdit de rire. Téléphone sur le ventre, visage de marbre. Je vais raconter des blagues. Mes préférées, hélas."],
  mime: ["Le mime ! L'un voit les mots et les joue, sans un bruit. L'autre devine. Debout ! Ou presque.", "On mime ! Pas de mots, pas de sons, pas de dignité."],
  nous: ["Qui de nous deux ? Je pose la question, vous répondez en secret. Soyez d'accord. Ou soyez honnêtes.", "Qui de nous deux ! Répondez sans vous regarder. On réglera les comptes après."],
  flan: ["Vrai, ou flan ? Je vous raconte un truc. Mettez-vous d'accord. J'ai le droit de mentir, c'est mon métier.", "Vrai, ou flan ! Une seule réponse pour deux. Discutez, chuchotez, mais décidez."],
  monstre: ["Le monstre ! L'un dessine le haut, l'autre dessine le bas. Sans regarder. Ensuite, on assemble... et on assume.", "Dessinons un monstre. À deux, chacun sa moitié. La nature a fait pareil avec moi."],
  dessin: ["Dessin éclair ! L'un dessine, l'autre devine. Pas de lettres. Pas de chiffres. Pas de honte.", "Dessin ! Un artiste, un critique d'art. On échange au milieu."],
  souffle: ["Le souffle. Posez votre pouce. Suivez la lune. Quand elle grandit, inspirez. Quand elle se vide, laissez partir.", "On respire. Ensemble. Votre pouce sur l'écran, vos yeux sur la lune. C'est tout. C'est déjà beaucoup."],
  question: ["La grande question. Chacun défend son camp. Même si c'est absurde. Surtout si c'est absurde.", "Une grande question. Vous avez trente secondes chacun pour convaincre. Après, on vote. Et l'humanité avance."],
  mot: ["Petit mot. Finissez ma phrase, pour l'autre. Je lirai par-dessus votre épaule.", "Un petit mot. Écrivez, l'autre verra ça sur le mur. En très grand."],
  // --- After ---------------------------------------------------------------------------------
  gagne: ["Bravo ! C'est pour moi.", "Bien joué. Je bois, puisqu'il le faut.", "Mais c'est qu'ils sont forts, ces deux-là !", "Vous avez triché. Je ne sais pas comment, mais avec élégance.", "Quelle équipe ! J'en ai la plume qui frise.", "D'accord. D'accord, d'accord, d'accord. À la vôtre.", "Magnifique ! Je suis vexé.", "Réussi ! Qui a autorisé ça ?", "Sublime. On dirait moi, jeune."],
  perdu: ["Oh là là. Oh là là là là.", "C'est raté ! Mais c'était beau.", "Perdu ! Ne vous regardez pas comme ça, c'est de votre faute à tous les deux.", "Aïe. Même moi, j'ai eu mal.", "Raté ! On en rira demain. Moi, j'en ris maintenant.", "C'est non. Un non tendre, mais un non.", "Bon. On dira que c'était l'échauffement.", "Perdu. Ensemble. C'est ça, l'amour."],
  trinquez: ["Une gorgée chacun. Et on trinque avec les téléphones ! Doucement, c'est cher.", "Petite gorgée, les amis. Trois, deux, un, tchin !", "Allez, on trinque ! Une gorgée. Une vraie, pas une piscine."],
  bouffee: ["Une petite taffe, si le cœur vous en dit. Sinon, un gage. Personne ne juge, ici.", "C'est le moment de faire tourner. Ou pas. C'est vous qui voyez."],
  gage_annonce: ["Pour vous, ce sera un gage.", "J'ai un gage. Il est petit, mais il est vicieux.", "Un gage ! Je l'ai choisi avec amour."],
  pause: ["Pause ! Un grand verre d'eau pour tout le monde. Ce n'est pas une question.", "On s'arrête une minute. De l'eau. Je suis un oiseau des marais, je sais de quoi je parle.", "De l'eau, et un truc à grignoter. Marcel prend soin de vous. Marcel est formidable."],
  // --- As the night goes on -------------------------------------------------------------------
  verre_1: ["Je me sens très bien. Très, très bien.", "Ce projecteur est chaud. C'est le projecteur, hein.", "Je vous préviens, je tiens l'alcool. Je le tiens là, dans l'aile."],
  verre_2: ["Vous êtes beaux. Tous les quatre.", "J'ai failli être danseur, vous savez. J'avais la jambe. J'avais que ça.", "Pourquoi le sol fait ça ? Il ne faisait pas ça tout à l'heure.", "Je vous aime bien. Non mais je vous aime vraiment bien."],
  verre_3: ["Je ne suis pas saoul. C'est le décor qui penche.", "Je vais vous dire un secret. Je ne suis pas rose. C'est les crevettes.", "Qui a mis deux jambes au bout de moi ?", "Appelez ma mère. Dites-lui que j'ai réussi."],
  nuage_1: ["C'est joli, le silence. Oh pardon, je l'ai cassé.", "J'ai les plumes qui font des petites vagues.", "Vous avez remarqué que la lune, elle nous regarde aussi ?"],
  nuage_2: ["Attendez. Si je suis sur une patte... l'autre, elle est où ?", "J'ai oublié ce que je disais. C'était magnifique.", "Je pensais à un truc. Et le truc pensait à moi.", "Un nénuphar, est-ce que ça sait que ça flotte ?"],
  nuage_3: ["Je crois que je suis un étang.", "Le temps, c'est juste des moments qui font la queue.", "J'ai faim. J'ai faim depuis mille neuf cent quatre-vingt-sept.", "Chut. Écoutez. C'est mon genou. Il chante."],
  eau_1: ["Je me sens hydraté comme jamais.", "Trois verres d'eau. Je fais flic floc quand je marche."],
  eau_2: ["Je suis un aquarium avec un nœud papillon.", "Il faudra que je m'absente un instant. Un long instant."],
  eau_3: ["Si on me secoue, il pleut.", "Je ne marche plus, je clapote."],
  // --- Small words during a round -------------------------------------------------------------
  pareil: ["Pareil !", "La même !", "Un seul cerveau pour deux !", "Synchro !"],
  different: ["Ah non.", "Pas du tout.", "On s'est ratés de peu. De très loin.", "Vous vous connaissez ?"],
  vite: ["Plus que dix secondes !", "Vite, vite, vite !", "Dépêchez-vous, ça chauffe !"],
  encore: ["On inverse !", "Échangez les rôles !"],
  accord: ["Mettez-vous d'accord. Je peux attendre. J'ai une patte de rechange."],
  casse: ["Ça, c'était un cadeau.", "Oups !", "Du cristal !", "Personne n'a rien vu."],
  explose: ["Boum ! J'en ai partout."],
  reussi_shaker: ["Ah ! C'est imbuvable. J'adore."],
  ri: ["Ah ! Ça a bougé !", "J'ai vu un ventre !", "On a ri, là-bas !"],
  chute: ["C'est à vous de parler.", "Changez de côté !", "Et maintenant... votez."],
  // --- The end ---------------------------------------------------------------------------------
  fin_verre: ["Stop ! Je me rends. Vous m'avez vidé, au sens propre. Vous avez gagné. Vous êtes la meilleure équipe de ce canapé.", "C'est fini. C'est moi qui gagne, et ce n'est pas glorieux. Dernier gage, le grand, pour vous deux."],
  fin_nuage: ["Je crois... que je m'endors. Vous avez gagné. Gardez la lune. Elle est à vous.", "C'est la fin. Ou le début, à l'envers. Dernier gage pour vous. Le plus doux."],
  fin_eau: ["Je déborde ! Vous avez gagné. Je vais dormir dans la baignoire.", "C'est fini, et c'est Marcel qui gagne, à jeun, avec panache. Dernier gage pour vous deux."],
  bilan: ["Voilà votre nuit. Encadrez-la.", "Et voilà le tableau de la soirée. Il est beau. Il est un peu penché, mais il est beau."],
  adieu: ["Personne ne conduit ce soir. Bonne nuit, les amoureux.", "Buvez de l'eau, fermez la porte, et ne me réveillez pas. Bonne nuit."],
  sommeil: ["Non... Encore cinq minutes, maman."],
} as const satisfies Record<string, readonly string[]>;
export type Occasion = keyof typeof DIT;

/** Who one can be tonight, and how he greets them. */
export const TETES = [
  { id: "loutre", nom: "la Loutre", dit: "La Loutre ! Douce, joueuse, un peu humide." },
  { id: "homard", nom: "le Homard", dit: "Le Homard ! Élégant. Attention aux pinces." },
  { id: "chevre", nom: "la Chèvre", dit: "La Chèvre ! Elle va manger le scénario." },
  { id: "hibou", nom: "le Hibou", dit: "Le Hibou ! Il ne dort jamais, et ça se voit." },
  { id: "meduse", nom: "la Méduse", dit: "La Méduse ! Pas de cerveau. Beaucoup de charme." },
  { id: "ours", nom: "l'Ours", dit: "L'Ours ! Enfin quelqu'un qui aime les canapés." },
] as const;
export type Tete = (typeof TETES)[number]["id"];

/** Same question, same answer. The last word is for the odd ones, after midnight. */
export const TELEPATHIE: { dit: string; choix: [string, string, string, string]; nuage?: true }[] = [
  { dit: "Il est trois heures du matin. On mange quoi ?", choix: ["Des pâtes", "Un kebab", "Du fromage", "Rien, on dort"] },
  { dit: "Un animal qui ferait un très mauvais serveur.", choix: ["Le poulpe", "L'éléphant", "Le chat", "Le paresseux"] },
  { dit: "On part demain. Où ça ?", choix: ["Au soleil", "À la montagne", "Au Japon", "Sous la couette"] },
  { dit: "Le bruit le plus agaçant du monde.", choix: ["Le moustique", "Le réveil", "La perceuse du voisin", "Quelqu'un qui mâche"] },
  { dit: "On ouvre un restaurant. On sert quoi ?", choix: ["Des crêpes", "Des burgers", "Des sushis", "Que des desserts"] },
  { dit: "Le super pouvoir le plus inutile.", choix: ["Parler aux pigeons", "Voler, mais très bas", "Être invisible la nuit", "Deviner l'heure"] },
  { dit: "Une chose à sauver de l'incendie. Les gens sont déjà dehors.", choix: ["Le téléphone", "La console", "Les photos", "Le fromage"] },
  { dit: "La meilleure odeur.", choix: ["Le pain chaud", "La pluie", "L'essence", "Le café"] },
  { dit: "Qui invite-t-on à dîner ?", choix: ["Un pirate", "Un fantôme", "Un président", "Un pingouin"] },
  { dit: "Le pire endroit pour éternuer.", choix: ["Un enterrement", "Un baiser", "Un selfie", "Une bibliothèque"] },
  { dit: "On adopte un animal. Lequel ?", choix: ["Un chat", "Un chien", "Une chèvre", "Un truc à écailles"] },
  { dit: "La chanson du réveil idéale.", choix: ["Du rock", "Du piano", "Un générique de dessin animé", "Le silence"] },
  { dit: "Que met-on sur la pizza ?", choix: ["De l'ananas", "Trois fromages de plus", "Des frites", "Un œuf"] },
  { dit: "On cambriole une banque. Quel déguisement ?", choix: ["Des clowns", "Des grands-mères", "Des bananes", "Des policiers"] },
  { dit: "La couleur d'un lundi.", choix: ["Gris", "Marron", "Bleu", "Transparent"], nuage: true },
  { dit: "Quel légume dirigerait le monde ?", choix: ["Le poireau", "L'aubergine", "La patate", "Le chou"], nuage: true },
  { dit: "Si la lune avait un goût.", choix: ["Le citron", "Le beurre", "La craie", "Le camembert"], nuage: true },
  { dit: "Que se disent les poissons quand on tourne le dos ?", choix: ["Ils se moquent", "Ils prient", "Ils comptent", "Glou"], nuage: true },
  { dit: "Le meuble le plus gentil de la maison.", choix: ["Le canapé", "Le frigo", "Le lit", "Le petit tabouret"], nuage: true },
  { dit: "De quoi rêve un escargot ?", choix: ["De vitesse", "De salade", "D'un appartement", "De pluie"], nuage: true },
  { dit: "Le son d'un nuage qui se cogne.", choix: ["Pouf", "Plop", "Fuit", "Rien du tout"], nuage: true },
  { dit: "On devient une plante. Laquelle ?", choix: ["Un cactus", "Un saule", "Un tournesol", "De la mousse"], nuage: true },
];

/** The one who asks looks at both. The last ones are for when the children are not there. */
export const NOUS: { dit: string; epice?: true }[] = [
  { dit: "Qui met le plus de temps à être prêt ?" }, { dit: "Qui prend toute la couette ?" }, { dit: "Qui s'endort devant le film ?" }, { dit: "Qui a dit je t'aime en premier ?" }, { dit: "Qui survivrait le plus longtemps sur une île déserte ?" },
  { dit: "Qui parle aux animaux dans la rue ?" }, { dit: "Qui boude le mieux ?" }, { dit: "Qui a toujours froid ?" }, { dit: "Qui perd toujours ses clés ?" }, { dit: "Qui mange dans l'assiette de l'autre ?" },
  { dit: "Qui chante le plus fort, et le plus faux ?" }, { dit: "Qui répond jamais, quand le téléphone sonne ?" }, { dit: "Qui rit à ses propres blagues ?" }, { dit: "Qui pleurerait devant un dessin animé ?" }, { dit: "Qui dit cinq minutes, et revient dans une heure ?" },
  { dit: "Qui aurait le premier rôle dans le film de votre vie ?" }, { dit: "Qui se ferait avoir par une arnaque ?" }, { dit: "Qui cuisine le mieux ?" }, { dit: "Qui a le plus mauvais caractère au réveil ?" }, { dit: "Qui demande son chemin ?" },
  { dit: "Qui a craqué en premier ?" }, { dit: "Qui ronfle, et dit que non ?" }, { dit: "Qui finirait président ?" }, { dit: "Qui finirait en prison ?" },
  { dit: "Qui fait le premier pas ?", epice: true }, { dit: "Lequel de vous deux embrasse le mieux ?", epice: true }, { dit: "Qui a les mains les plus baladeuses ?", epice: true }, { dit: "Qui envoie les messages les plus osés ?", epice: true }, { dit: "Qui a les idées les plus coquines ?", epice: true }, { dit: "Qui regarde l'autre sous la douche ?", epice: true }, { dit: "Qui dit j'ai mal à la tête ?", epice: true }, { dit: "Qui craque au moindre bisou dans le cou ?", epice: true },
];

/** True things and tall tales. `suite` is what he answers when the truth comes out. */
export const FLAN: { dit: string; vrai: boolean; suite: string }[] = [
  { dit: "À la naissance, les flamants roses sont gris.", vrai: true, suite: "C'est vrai. Et je ne veux pas en parler." },
  { dit: "Le wombat fait des crottes en forme de cube.", vrai: true, suite: "Vrai ! Ça s'empile très bien." },
  { dit: "La pieuvre a trois cœurs.", vrai: true, suite: "Vrai. Et elle se fait plaquer trois fois." },
  { dit: "L'animal national de l'Écosse, c'est la licorne.", vrai: true, suite: "Vrai ! Avec la jupe, tout s'explique." },
  { dit: "La tour Eiffel est plus grande en été.", vrai: true, suite: "Vrai. Le fer se dilate. Quelques centimètres de fierté." },
  { dit: "Sur Vénus, une journée dure plus longtemps qu'une année.", vrai: true, suite: "Vrai. Et le lundi, là-bas, c'est interminable." },
  { dit: "Il y a plus d'arbres sur Terre que d'étoiles dans la Voie lactée.", vrai: true, suite: "Vrai. Environ trois mille milliards d'arbres. J'ai recompté." },
  { dit: "Cléopâtre est plus proche de nous que de la grande pyramide.", vrai: true, suite: "Vrai ! La pyramide avait déjà deux mille cinq cents ans." },
  { dit: "Les homards font pipi par la tête.", vrai: true, suite: "Vrai. Et ils trouvent ça séduisant." },
  { dit: "En Suisse, on n'a pas le droit d'avoir un seul cochon d'Inde.", vrai: true, suite: "Vrai. Il lui faut un copain, c'est la loi." },
  { dit: "Les chats ne sentent pas le goût du sucre.", vrai: true, suite: "Vrai. Voilà pourquoi ils sont comme ça." },
  { dit: "La banane est une baie, mais pas la fraise.", vrai: true, suite: "Vrai. Les botanistes boivent plus que moi." },
  { dit: "Nintendo est né la même année que la tour Eiffel.", vrai: true, suite: "Vrai ! Et au début, ils faisaient des cartes à jouer." },
  { dit: "Les loutres de mer se tiennent la patte pour dormir.", vrai: true, suite: "Vrai. Prenez-en de la graine." },
  { dit: "Le poisson rouge a trois secondes de mémoire.", vrai: false, suite: "Flan ! Il se souvient des mois. Et il vous en veut." },
  { dit: "Les Vikings portaient des casques à cornes.", vrai: false, suite: "Flan ! C'est l'opéra qui a inventé ça." },
  { dit: "On voit la muraille de Chine depuis la Lune, à l'œil nu.", vrai: false, suite: "Flan ! Elle est longue, mais elle est toute fine." },
  { dit: "L'autruche met la tête dans le sable quand elle a peur.", vrai: false, suite: "Flan ! C'est ma cousine, elle est vexée." },
  { dit: "Le taureau déteste la couleur rouge.", vrai: false, suite: "Flan ! Il la voit à peine. C'est le chiffon qui bouge." },
  { dit: "On n'utilise que dix pour cent de son cerveau.", vrai: false, suite: "Flan ! On utilise tout. Mal, mais tout." },
  { dit: "La girafe a plus d'os dans le cou que vous.", vrai: false, suite: "Flan ! Sept, comme vous. Moi, j'en ai bien plus." },
  { dit: "Un chewing-gum avalé reste sept ans dans le ventre.", vrai: false, suite: "Flan ! Il ressort comme tout le monde." },
  { dit: "Un petit verre, ça réchauffe quand il fait froid.", vrai: false, suite: "Flan ! On croit avoir chaud, et on se refroidit." },
  { dit: "Un café bien serré, ça dessaoule.", vrai: false, suite: "Flan ! On est juste saoul, et réveillé." },
  { dit: "La foudre ne tombe jamais deux fois au même endroit.", vrai: false, suite: "Flan ! La tour Eiffel la prend plusieurs fois par an." },
  { dit: "Les carottes font voir dans le noir.", vrai: false, suite: "Flan ! C'est une vieille ruse de guerre des Anglais." },
];

/** Jokes for faces of marble. A pause is worth more than a word. */
export const BLAGUES: string[] = [
  "Que fait une fraise sur un cheval ? ... Tagada, tagada, tagada.",
  "C'est l'histoire d'un pingouin qui respire par les fesses. ... Un jour il s'assoit. ... Voilà.",
  "Quel est le comble pour un électricien ? ... De ne pas être au courant.",
  "Pourquoi les plongeurs plongent-ils en arrière ? ... Parce que sinon, ils tombent dans le bateau.",
  "J'ai connu un flamant qui avait deux pattes gauches. ... Il tournait. ... Il tourne encore.",
  "Que dit un citron qui braque une banque ? ... Pas un zeste. Je suis pressé.",
  "Deux grains de sable arrivent à la plage. ... Ouh là. C'est blindé, aujourd'hui.",
  "Quel est l'animal le plus heureux ? ... Le hibou. Parce que sa femme est chouette.",
  "C'est un steak haché qui marche dans la forêt. ... Il voit un autre steak haché. Il dit : oh ! Un steak haché. ... L'autre répond : oh ! Un steak haché qui parle.",
  "Qu'est-ce qui est jaune, et qui attend ? ... Jonathan.",
  "Ma mère m'a dit : tiens-toi droit. ... Je suis un flamant, maman. Regarde mon cou.",
  "Pourquoi les flamants lèvent une patte ? ... Parce que s'ils levaient les deux, ils tomberaient.",
  "Quel est le fruit préféré des profs d'histoire ? ... Les dates.",
  "Un jour, j'ai voulu faire un régime de crevettes. ... Je suis devenu rose. ... De honte.",
  "Que fait une vache qui ferme les yeux ? ... Du lait concentré.",
  "J'ai un ami canard. Il est médecin. ... Tout le monde le consulte, et tout le monde dit : quoi ? ... Lui aussi.",
  "Que dit une imprimante dans l'eau ? ... J'ai papier. ... J'ai papier !",
  "Bruit de pet. ... Non, rien. ... J'annonçais juste le programme. ... Prout.",
  "Regardez votre partenaire. ... Maintenant, imaginez une loutre, avec exactement cette tête. ... Avec un petit cartable.",
  "Je vais maintenant imiter un pigeon amoureux. ... Rou. Rourou. ... Rourourourou. ... Il est seul, le pauvre.",
];

/** Two camps, thirty seconds each. */
export const QUESTIONS: { dit: string; camps: [string, string] }[] = [
  { dit: "Est-ce que la soupe froide, c'est du jus ?", camps: ["C'est du jus", "C'est de la soupe"] },
  { dit: "Est-ce que les poissons savent qu'ils sont mouillés ?", camps: ["Ils le savent", "Ils l'ignorent"] },
  { dit: "Si on dort dans un magasin de lits, est-ce qu'on est chez soi ?", camps: ["On est chez soi", "On est au magasin"] },
  { dit: "Un trou, est-ce que c'est quelque chose, ou rien ?", camps: ["Quelque chose", "Rien"] },
  { dit: "Est-ce que le reflet, dans le miroir, a une vie quand on part ?", camps: ["Oui, une belle vie", "Non, il attend"] },
  { dit: "Vaut-il mieux être une très bonne chaise, ou un trône moyen ?", camps: ["Très bonne chaise", "Trône moyen"] },
  { dit: "Est-ce que les pâtes sont tristes d'être mangées ?", camps: ["Elles sont tristes", "C'est leur rêve"] },
  { dit: "Si le canapé pouvait parler, est-ce qu'il faudrait l'écouter ?", camps: ["Il faut l'écouter", "Il faut le vendre"] },
  { dit: "Est-ce que demain existe déjà ?", camps: ["Il est prêt", "On l'invente"] },
  { dit: "Qui a dressé l'autre : l'humain, ou le chat ?", camps: ["L'humain", "Le chat"] },
  { dit: "Est-ce qu'un nuage est un objet ?", camps: ["C'est un objet", "C'est une idée"] },
  { dit: "Faut-il dire bonne nuit à la lune ?", camps: ["Évidemment", "Elle travaille"] },
];

/** A sentence to finish, for the other one. */
export const MOTS: { dit: string; epice?: true }[] = [
  { dit: "Si tu étais un plat, tu serais..." }, { dit: "La première fois que je t'ai vu(e), j'ai pensé..." }, { dit: "Un truc que tu fais, et qui me fait fondre..." }, { dit: "Dans une autre vie, on était sûrement..." }, { dit: "Si on avait un bateau, il s'appellerait..." },
  { dit: "Ton superpouvoir secret, c'est..." }, { dit: "Un souvenir de nous, que je garde dans ma poche..." }, { dit: "Quand on sera vieux, on..." }, { dit: "Le titre du film de notre histoire..." }, { dit: "La prochaine fois qu'on part, on va..." },
  { dit: "Ce soir, tu ressembles à...", epice: true }, { dit: "Là, tout de suite, j'ai envie de...", epice: true }, { dit: "L'endroit où je préfère t'embrasser...", epice: true }, { dit: "Demain matin, je te réveille avec...", epice: true },
];

/** Small and silly. Never a chore, never a glass. */
export const GAGES: { dit: string; epice?: true }[] = [
  { dit: "Parlez avec l'accent de votre choix, jusqu'à la prochaine épreuve. Le même, tous les deux." }, { dit: "Dansez un slow, sans musique. Je compte jusqu'à vingt." }, { dit: "Regardez-vous dans les yeux, trente secondes. Le premier qui rit fait un compliment." }, { dit: "Dites-vous un compliment. Un vrai. Avec le regard." }, { dit: "Tenez sur une patte, comme moi, pendant vingt secondes. En vous tenant la main." },
  { dit: "Chantez une chanson que vous connaissez tous les deux. Au moins un couplet." }, { dit: "Échangez un vêtement. Oui, maintenant." }, { dit: "Massez-vous les épaules. Une minute chacun. Marcel ferme les yeux." }, { dit: "Inventez votre poignée de main secrète. Elle servira toute la soirée." }, { dit: "Faites la statue des amoureux les plus ridicules du monde. Et prenez une photo." },
  { dit: "Racontez votre pire honte. Chacun la sienne. Ça reste entre nous. Et les voisins." }, { dit: "Imitez l'autre au réveil." }, { dit: "Appelez-vous par un surnom affreux, jusqu'à la prochaine épreuve." }, { dit: "Allez chercher un truc à grignoter. À cloche-pied." },
  { dit: "Un bisou. À l'endroit que l'autre choisit.", epice: true }, { dit: "Embrassez-vous comme dans un vieux film. Avec le bras qui tient la tête.", epice: true }, { dit: "Dites à l'oreille de l'autre un truc que Marcel ne doit pas entendre.", epice: true }, { dit: "Un baiser dans le cou. Très lent. Trop lent.", epice: true },
];
/** The last one, if Marcel is still standing. */
export const GRAND_GAGE: string[] = ["Inventez une danse à vous, et donnez-lui un nom. Marcel jugera, depuis le sol.", "Portez un toast l'un à l'autre. Debout. Avec un mot que vous n'avez jamais dit."];

/** What Marcel calls what you have drawn. */
export const MONSTRES: string[] = ["Je l'appelle : Jean-Michel Tentacule.", "Oh. C'est Mamie Croûton.", "Il s'appelle Kévin. Il cherche un appartement.", "Je le reconnais. C'est mon ex.", "C'est le comte Raclette ! Il vit la nuit.", "On dirait Bernard, mais mouillé.", "Voici Patricia. Patricia mord.", "Il est magnifique. Éteignez-le.", "C'est donc ça, votre enfant.", "Je l'appelle : Gérard des profondeurs."];
/** What is written under each, on the poster. */
export const LEGENDES: string[] = ["Jean-Michel Tentacule", "Mamie Croûton", "Kévin", "Mon ex", "Le comte Raclette", "Bernard, mouillé", "Patricia", "Éteignez-le", "Votre enfant", "Gérard des profondeurs"];

/** Prizes of the night. */
export const PRIX = {
  telepathes: { titre: "Un seul cerveau", dit: "Prix du cerveau unique : vous pensez pareil, c'est inquiétant." },
  mimes: { titre: "Mimes d'or", dit: "Prix du mime : vous parlez mieux sans parler." },
  barmans: { titre: "Barmans démineurs", dit: "Prix du barman : rien n'a explosé. Ou presque." },
  marbre: { titre: "Visages de marbre", dit: "Prix du marbre : pas un sourire. Vous êtes effrayants." },
  equilibre: { titre: "Bras droits", dit: "Prix de l'équilibre : ma mère vous remercie." },
  artistes: { titre: "Grands artistes", dit: "Prix des beaux-arts : le musée a appelé. Il a raccroché." },
  poetes: { titre: "Poètes du canapé", dit: "Prix de poésie : j'ai une plume dans l'œil, c'est tout." },
  zen: { titre: "Deux nénuphars", dit: "Prix du calme : j'ai cru que vous étiez partis." },
  courage: { titre: "Prix du courage", dit: "Prix du courage : vous avez tout raté, mais ensemble." },
} as const;

/** Not read aloud: only one of the two may see them. */
export const MIMES = "un flamant rose|une perceuse|un bébé qui a faim|un karaoké|une pieuvre|un selfie raté|un toboggan|un vampire|une moustache|un barbecue|un moustique|une trottinette|un DJ|un yaourt|la statue de la Liberté|un escargot|un parapluie retourné|un haltérophile|la tondeuse|un crabe|un paparazzi|un ascenseur|le sable brûlant|un spaghetti trop long|un kangourou|un chewing-gum sous la chaussure|un chef d'orchestre|une valise trop pleine|un éternuement|un cow-boy|la machine à laver|un surfeur|un robot sans batterie|une girafe|un gardien de but|un tatoueur|le dentiste|un fantôme|un œuf au plat|un photographe de mariage|une poule|un astronaute|un marteau piqueur|une sirène|un livreur perdu|un hamster dans sa roue|une douche froide|un ninja|une danseuse étoile|un camembert|un zombie|un skieur débutant|un magicien|un pingouin|un hélicoptère|le métro bondé|un popcorn|un lutteur de sumo|un chat qui juge|une guitare|un pirate|un volcan|une crêpe|un détective|une limace".split("|");
export const DESSINS = "un ananas|un cactus|une girafe|un fantôme|un sous-marin|un kebab|une moustache|un parachute|une pieuvre|un igloo|un dragon|une pizza|un château|un escargot|une guitare|un robot|un hérisson|un volcan|un hamburger|une sirène|un vélo|un sapin|une couronne|un crocodile|un parapluie|une fusée|un pingouin|une clé|un aquarium|un sorcier|une île|un croissant|une méduse|un camping-car|une cheminée|un arc-en-ciel|un éléphant|un cornet de glace|une montgolfière|un crabe|un piano|un œil|une baignoire|un tracteur|un nid|une échelle|un requin|un champignon|une valise|une chauve-souris".split("|");

/** Every line that is read aloud: its name, and its words. */
export function repliques(): Record<string, string> {
  const out: Record<string, string> = {}, list = (name: string, l: readonly (string | { dit: string })[]) => l.forEach((x, i) => (out[`${name}.${i}`] = typeof x === "string" ? x : x.dit));
  for (const [name, l] of Object.entries(DIT)) list(name, l);
  for (const t of TETES) out[`tete.${t.id}`] = t.dit;
  for (const [name, p] of Object.entries(PRIX)) out[`prix.${name}`] = p.dit;
  list("pensee", TELEPATHIE);
  list("qui", NOUS);
  list("fait", FLAN);
  FLAN.forEach((f, i) => (out[`suite.${i}`] = f.suite));
  list("blague", BLAGUES);
  list("grande", QUESTIONS);
  list("petit", MOTS);
  list("gage", GAGES);
  list("grand_gage", GRAND_GAGE);
  list("nom", MONSTRES);
  return out;
}
