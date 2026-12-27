// The bar's own games: what he says about them, and what they ask. Read aloud like the rest.

export const DIT_COMPTOIR = {
  // --- Before each one ---------------------------------------------------------------------------
  goutte: ["La goutte de trop ! Chacun son tour, on verse. Au moins une goutte. Qui fait déborder a perdu.", "Un verre plein. Presque trop. Versez encore un peu. Moi, je tiens l'éponge."],
  garcon: ["Garçon ! Le téléphone à plat, sur la main. C'est votre plateau. Obéissez à tout, et ne renversez rien.", "Vous êtes de service, ce soir. Un plateau, un verre, et moi en client. Je suis un client affreux."],
  pong: ["Flamant-pong ! Tirez en arrière, lâchez, et visez les gobelets. Le vent vient de moi. Pardon d'avance.", "Une balle, six gobelets, et mon ventre au milieu. Tenez compte du vent."],
  front: ["Sur le front ! Le téléphone sur le front. L'autre fait deviner. Tête en bas, trouvé. Tête en arrière, on passe.", "Vous avez un mot sur le front. Tout le monde le voit, sauf vous. Comme d'habitude."],
  levres: ["Sans le son ! L'un articule, sans un bruit. L'autre lit sur ses lèvres. Et le téléphone écoute.", "Parlez, mais sans la voix. Oui, comme un poisson. Un poisson amoureux."],
  enchere: ["Surenchère ! J'en cite trois. Moi, cinq. Moi, dix. Et puis, un jour, il faut les citer.", "Vantez-vous. Montez. Et priez pour que personne ne vous demande de preuves."],
  secondes: ["Sept secondes ! Comptez dans votre tête, et appuyez au bon moment. Je vais vous aider. Enfin, non.", "Pas de montre, pas de chrono. Juste vous deux, et le temps qui passe. Comptez bien."],
  // --- The glass ---------------------------------------------------------------------------------
  ajout: ["Un glaçon ? C'est offert.", "Une petite olive ? Avec plaisir.", "Oh. Mon dentier est tombé dedans."],
  tremble: ["Ça tremble. J'adore.", "Plus personne ne respire.", "Une goutte. Une seule.", "Il est bombé, là. Comme moi."],
  trop: ["Et ça déborde !", "Inondation ! Sauvez les cacahuètes !", "La moquette avait soif, elle aussi."],
  avare: ["Rien du tout ? Alors c'est moi qui verse. Et je verse mal."],
  // --- The tray ----------------------------------------------------------------------------------
  service: ["Un tour sur vous-même !", "Sur un pied ! Et on sourit.", "Accroupi ! Et debout !", "Dansez ! Avec le plateau.", "Saluez la clientèle. Bien bas.", "Marchez comme un canard !", "Changez de main ! Vite !", "Trois petits sauts !", "Faites-vous la bise. Sans renverser.", "Marchez en arrière !", "Assis ! Debout ! Assis !", "Au ralenti, maintenant. Très au ralenti."],
  service_epice: ["Un baiser. Long. Et pas une goutte par terre.", "Une main autour de l'autre. Et l'autre main reste au travail."],
  renverse: ["Renversé ! C'est retenu sur la paie.", "Un verre en moins, un client mouillé.", "Splendide. Tout est sur mes plumes."],
  mou: ["Personne n'a bougé ! Allez, une petite secousse."],
  // --- The cups ----------------------------------------------------------------------------------
  dedans: ["Dedans !", "En plein gobelet !", "Et la balle prend son bain !", "Quel poignet !"],
  dehors: ["À côté. Très à côté.", "La table a adoré.", "Celle-là, elle est pour le voisin.", "C'était un gobelet, qu'il fallait viser."],
  brise: ["Oh. Je sens venir une brise.", "J'ai mangé des lentilles. Bonne chance.", "Attention, le vent tourne. Pardon."],
  // --- On the forehead ---------------------------------------------------------------------------
  maniere: ["Comme un commentateur de foot !", "En chuchotant !", "En chantant !", "Comme si c'était très grave !", "Avec un accent. N'importe lequel.", "Sans bouger les mains !", "Comme à un bébé !", "Comme un robot en panne !", "En colère ! Mais très poliment."],
  maniere_epice: ["D'une voix de velours. Très lentement."],
  echange_front: ["On échange les fronts !"],
  front_oui: ["Quel front ! Il y a du monde, là-dedans.", "Que de mots, sur une si petite tête !"],
  front_non: ["C'était écrit en énorme. Sur votre tête.", "Le mot était là. À deux centimètres du cerveau."],
  // --- Without a sound -----------------------------------------------------------------------------
  bruit: ["J'ai entendu ! Sans le son, j'ai dit.", "Chut ! Les lèvres. Rien que les lèvres.", "Ça, c'était de la voix. Je la reconnais."],
  levres_oui: ["Lu ! Sur les lèvres, comme dans un livre.", "Compris ! C'est presque de la magie.", "Oui ! À force de les regarder, aussi."],
  levres_non: ["Raté. Et la vérité était pire.", "Pas du tout. Mais c'était très joli, à voir.", "Non. Et maintenant, je m'inquiète."],
  // --- Bidding -------------------------------------------------------------------------------------
  preuves: ["Des preuves ! Et à voix haute.", "Bluff ? On va voir ça. Allez, citez !"],
  enchere_oui: ["Tout y est ! Respect.", "Mais d'où ça sort, tout ça ?", "Le compte est bon. L'autre a eu tort de douter."],
  enchere_non: ["Grande bouche, petite mémoire !", "Et voilà ce que c'est, de se vanter.", "Il en manque ! Il en manque beaucoup."],
  // --- Seconds -------------------------------------------------------------------------------------
  top: ["Top !"],
  compte_faux: ["Un. Deux. Quatre. Crevette.", "Trois. Dix-huit. Deux.", "Et sept ! Ah non. Six. Enfin, bientôt.", "Tic. Tac. Tic. Toc. Tac. Mince."],
  secondes_oui: ["Quelle horloge ! Vous êtes suisses ?", "Pile ! À deux cœurs près.", "Le temps vous obéit. C'est agaçant."],
  secondes_non: ["C'était long. Ou court. Je ne sais plus.", "Votre horloge retarde. Votre amour, non.", "Le temps passe vite, quand on se trompe."],
} as const;

/** Seconds to live through, and what to do with them. */
export const SECONDES: { dit: string; n: number; court: string; epice?: true }[] = [
  { dit: "Les yeux dans les yeux. Sept secondes. Et on ne rit pas.", n: 7, court: "Les yeux dans les yeux" },
  { dit: "Un câlin. Dix secondes. Oui, c'est long, dix secondes.", n: 10, court: "Un câlin" },
  { dit: "Main dans la main. Cinq secondes.", n: 5, court: "Main dans la main" },
  { dit: "Retenez votre souffle. Huit secondes.", n: 8, court: "Sans respirer" },
  { dit: "Front contre front. Six secondes.", n: 6, court: "Front contre front" },
  { dit: "Votre pire grimace. Quatre secondes. Tenez-la.", n: 4, court: "La pire grimace" },
  { dit: "Dansez un slow. Onze secondes. Sans musique.", n: 11, court: "Un slow" },
  { dit: "Nez contre nez. Six secondes. Essayez de ne pas loucher.", n: 6, court: "Nez contre nez" },
  { dit: "Chatouillez-vous. Cinq secondes. Et comptez quand même.", n: 5, court: "Chatouilles" },
  { dit: "Un baiser. Sept secondes. Je me retourne.", n: 7, court: "Un baiser", epice: true },
  { dit: "Un baiser dans le cou. Cinq secondes. Chacun le sien.", n: 5, court: "Dans le cou", epice: true },
  { dit: "Un secret, à l'oreille. Huit secondes. Du genre inavouable.", n: 8, court: "Un secret à l’oreille", epice: true },
];
/** "I can name…": what one brags about. */
export const ENCHERES: { dit: string; epice?: true }[] = [
  { dit: "Des fromages !" }, { dit: "Des mots qui riment avec « prout » !" }, { dit: "Des choses qu'on trouve sous un canapé !" }, { dit: "Des excuses pour arriver en retard !" },
  { dit: "Des animaux plus bêtes que moi !" }, { dit: "Des sauces !" }, { dit: "Des choses qui collent !" }, { dit: "Des pays qui commencent par un A !" }, { dit: "Des cocktails !" },
  { dit: "Des choses qu'il ne faut pas dire à un mariage !" }, { dit: "Des chansons avec le mot « amour » !" }, { dit: "Des choses qui sentent mauvais !" }, { dit: "Des prénoms de grand-père !" },
  { dit: "Des façons de dire « dormir » !" }, { dit: "Des ingrédients de pizza !" }, { dit: "Des films où quelqu'un meurt !" }, { dit: "Des choses que l'autre perd tout le temps !" }, { dit: "Des qualités de l'autre !" },
  { dit: "Des surnoms d'amoureux !", epice: true }, { dit: "Des endroits où s'embrasser !", epice: true }, { dit: "Des façons de séduire un flamant rose !", epice: true },
];
/** Four sentences that look the same on a pair of lips. */
export const LEVRES: { l: [string, string, string, string]; epice?: true }[] = [
  { l: ["J’ai pété dans l’ascenseur", "J’ai prié dans l’ascenseur", "J’ai bêlé devant ta sœur", "J’ai pêché un aspirateur"] },
  { l: ["Ta mère a mangé le chien", "Ta mère a marché trop loin", "Ton frère a changé de coin", "Ta grand-mère vend du foin"] },
  { l: ["Passe-moi le beurre", "Passe-moi la pelle", "Pas sous le meuble", "Embrasse le maire"] },
  { l: ["Je veux du fromage", "Je veux un massage", "Je vends mon garage", "Je vis sur la plage"] },
  { l: ["Qui a bu ma bière ?", "Qui a vu ma mère ?", "Qui a mis le père ?", "Tu as pris un verre ?"] },
  { l: ["Marcel est un génie", "Marcel a bien vieilli", "Martine est partie", "Marcel sent le riz"] },
  { l: ["Il y a un poulpe dans le bain", "Il y a un loup dans le jardin", "Il y a un pou dans le pain", "Il y a une loupe dans ta main"] },
  { l: ["J’ai dansé avec un crabe", "J’ai mangé tout un kebab", "J’ai changé de cartable", "J’ai lancé une table"] },
  { l: ["Tes pieds sentent la mort", "Tes pieds sont en or", "Tais-toi, je m’endors", "Ton thé vient du Nord"] },
  { l: ["On va se faire virer", "On va se marier", "On va se faire griller", "On va tout nettoyer"] },
  { l: ["J’ai perdu mon slip", "J’ai mordu Philippe", "J’ai vendu ta pipe", "J’ai fendu la tulipe"] },
  { l: ["Rends-moi ma moustache", "Rends-moi ma pistache", "Prends-moi cette vache", "Vends-moi ta cravache"] },
  { l: ["Le chat a vomi", "Le chat a dormi", "Le chef est parti", "Le chou est pourri"] },
  { l: ["C’est toi qui conduis", "C’est toi qui cuisines", "C’est moi le cousin", "C’est froid, les coussins"] },
  { l: ["Viens dans mon lit", "Viens, j’ai tout dit", "Bien, c’est fini", "Tiens, un radis"], epice: true },
  { l: ["J’ai envie de toi", "J’ai envie de noix", "J’ai appris le chinois", "J’habite sur un toit"], epice: true },
  { l: ["Embrasse-moi", "En face de moi", "On passe au bois", "En basse-cour, à trois"], epice: true },
  { l: ["Mords-moi l’oreille", "Sors la bouteille", "Dors, ma merveille", "Dehors, les abeilles"], epice: true },
];
/** What may be written on a forehead. */
export const FRONTS: { l: string[]; epice: string[] } = {
  l: ["Le camembert", "Un flamant rose", "La belle-mère", "Une moustache", "Le contrôle technique", "Un pet", "La raclette", "Dracula", "Une trottinette", "Le dentiste", "Un hamster", "La tour Eiffel", "Une chaussette sale", "Le karaoké", "Un pigeon", "Le lundi matin", "Une perruque", "Le Père Noël", "Un kebab", "La sieste", "Un crocodile", "Le permis de conduire", "Une licorne", "Le tire-bouchon", "Un pyjama", "La gueule de bois", "Un fantôme", "Le couscous", "Une cravate", "Un tracteur", "Le voisin du dessus", "Une crevette", "Un ronflement", "Le facteur", "La Joconde", "Un cornichon", "Une araignée", "Le yoga", "Un ascenseur", "La machine à laver", "Un barbecue", "Le mariage", "Un poisson rouge", "Une fourchette", "Le Tour de France", "Un parapluie", "La galère du métro", "Un aspirateur"],
  epice: ["Un baiser volé", "Le string", "Un massage", "La nuit de noces", "Le bain moussant", "Un suçon", "Les menottes", "Un strip-tease raté"],
};
