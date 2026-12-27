// Still more for the rounds one already knows: always added at the end of the lists, so that every line keeps its number and its recording.
const l = (s: string) => s.split("|").map((dit) => ({ dit }));
const lE = (s: string) => s.split("|").map((dit) => ({ dit, epice: true as const }));

export const DIT_ENCORE: Record<string, string[]> = {
  gagne: ["Gagné ! Je vous préviens, je bois mal.", "C'est réussi. Je vais devoir rappeler ma mère.", "Mais arrêtez d'être bons ! C'est mon métier, de briller.", "Bravo ! Applaudissez-vous. Moi, j'ai les ailes prises.", "Gagné. Je ne suis pas jaloux. Je suis rose, c'est différent.", "Alors là, chapeau. Je n'en ai pas, mais chapeau."],
  perdu: ["Perdu. Et pourtant, vous aviez l'air sûrs de vous.", "Raté. Je vais dire aux voisins que ce n'est pas ici.", "Ah ! Voilà le niveau que j'aime.", "Perdu ! Ma cousine l'a réussi. Et c'est un flan.", "C'est raté, mais personne n'est mort. Enfin, je vérifie.", "On va garder ça entre nous. Et le mur."],
  devine: ["Mais oui ! Je n'aurais pas trouvé, moi.", "Trouvé ! Vous me faites peur.", "Exact ! Quelqu'un a mangé du poisson."],
  pareil: ["Pareil ! Je me sens de trop.", "La même chose ! Sortez de sa tête.", "Synchro ! Vous partagez aussi la brosse à dents ?"],
  different: ["Alors là, non. Mais avec conviction.", "On dirait deux inconnus dans un ascenseur.", "Ah. Ce soir, quelqu'un dort dans la baignoire."],
  clic: ["Celle-là, je la mets en fond d'écran. De mon médecin.", "Cadrée, floue, parfaite.", "Oh ! On dirait vous. En mieux coiffés."],
  flop: ["Bon. Elle marchait mieux dans ma tête.", "Je sens que ça monte. Non ? Chez moi, si.", "Vous rirez demain. Vers onze heures. Sous la douche.", "Un silence. Un vrai. Je peux le garder ?"],
  ri: ["Il y a eu un séisme abdominal !", "Un ventre vient de craquer !", "J'ai vu passer un ricanement !"],
  casse: ["C'était à ma grand-mère. Elle détestait ce verre.", "Aïe. Je note : un verre, un dessert, une dignité.", "Celui-là, il était en plastique. Et il s'est quand même cassé."],
  vite: ["Le temps presse ! Moi aussi, j'ai envie !", "Accélérez ! Faites semblant de savoir !"],
  encore: ["À l'autre ! On va enfin rire !", "Changement de côté ! Même gêne !"],
  double: ["Double ! Vous sentez la goutte, là, dans le dos ?", "Ça compte double. Comme les gâteaux du dimanche."],
  triple: ["Triple ! Quelqu'un a éternué sur ma calculette !", "Fois trois ! C'est la faute de personne. C'est la vôtre."],
  duel: ["Duel ! Rangez les sentiments, sortez les coudes.", "Un contre un. Que le moins honnête gagne.", "Souvenez-vous que vous dormez dans le même lit. Et bagarre !"],
  deja_vu: ["Encore elle ! Elle me suit partout.", "Vous connaissez. Alors vite, avant que je me souvienne des règles."],
  attente: ["Je connais une blague sur l'attente. Attendez.", "Le téléphone. Le carré. L'amour. Dans cet ordre."],
  telephone: ["Allô ? ... Oui, c'est moi. ... Non, je n'ai pas commandé de mari. ... Il est comment ?", "Allô ? ... La banque ? ... Mon compte est à découvert ? ... Mettez-lui un plaid.", "Allô, chéri ? ... Ah. Faux numéro. ... Restez quand même.", "Allô, Astérion ? ... Tu es où ? ... Dans un couloir. ... D'accord. Et sinon ?"],
};

export const BLAGUES_ENCORE: (string | { dit: string; pet: string })[] = [
  "J'ai commandé un sosie sur internet. ... Il est arrivé. ... Il m'a demandé de partir.",
  "Que fait un chat dans une pharmacie ? ... Il cherche du sirop pour matou.",
  "Mon GPS m'a dit : faites demi-tour. ... On était dans le salon.",
  "C'est l'histoire d'un mec qui entre dans un café. ... Plouf.",
  "J'ai prêté mon parapluie au Minotaure. ... Il me l'a rendu. ... En kit.",
  "Que dit un œuf qui entre chez le coiffeur ? ... Brouillé, s'il vous plaît.",
  "J'ai fait un test de personnalité. ... Résultat : huître.",
  "Ma balance m'a parlé, ce matin. ... Elle a dit : un seul à la fois.",
  "Quel est le poisson le plus poli ? ... Le mérou. ... Il dit toujours : mérou, je vous en prie. ... Je l'ai inventée. Ça se voit ?",
  "J'ai pris des cours de tango. ... Seul. ... J'ai quand même réussi à me quitter.",
  "Deux tomates traversent la route. ... La première se fait écraser. ... La deuxième dit : tu viens, ketchup ?",
  "Mon voisin est somnambule. ... Cette nuit, il a fait ma vaisselle. ... Je lui ai laissé le repassage.",
  "Que dit une chaise à une autre chaise ? ... Tu as l'air assise. ... Ça va pas ?",
  "J'ai voulu adopter un caméléon. ... Je l'ai. ... Je crois. ... Quelque part.",
  "Le médecin m'a dit : tirez la langue. ... J'ai tiré. ... Il n'a plus de lunettes.",
  "Qu'est-ce qui est petit, vert, et très dangereux ? ... Un cornichon, avec un pistolet.",
  "J'ai offert un puzzle à Astérion. ... Il a dit : c'est quoi, cette pizza ?",
  "Une limace croise un escargot. ... Il lui dit : et ta maison ? ... Elle dit : vendue. ... Je voyage léger.",
  "J'ai eu un entretien d'embauche. ... On m'a dit : vos défauts ? ... J'ai dit : rose. ... Vos qualités ? ... Rose, aussi.",
  "Comment appelle-t-on un boomerang qui ne revient pas ? ... Un bâton. ... Ou mon père.",
  "J'ai mis de l'ail partout, contre les vampires. ... Ça marche. ... Aucun vampire. ... Aucun ami, non plus.",
  "Mon assurance m'a demandé : vous avez déjà eu un accident ? ... J'ai dit : non. ... Tout était volontaire.",
  "Pourquoi le squelette ne va jamais au bal ? ... Parce qu'il n'a personne avec qui danser. ... Et parce qu'il a perdu son bassin.",
  "J'ai essayé la méditation. ... On m'a dit : faites le vide. ... Je suis arrivé en avance. C'était déjà fait.",
  { dit: "J'ai un message de mon ventre, pour vous deux. ... Il a répété toute la journée.", pet: "tuba" },
  { dit: "On m'a dit : Marcel, exprime-toi avec le cœur. ... Il est descendu.", pet: "cathedrale" },
  { dit: "Et maintenant, le résumé de ma vie, en une seconde.", pet: "fantome" },
  { dit: "Mon professeur de musique disait : tout vient du ventre.", pet: "trompette" },
];
export const NOUS_ENCORE: { dit: string; epice?: true }[] = [
  ...l("Qui dit bonjour à la serveuse avec un accent bizarre ?|Qui a déjà mangé un yaourt périmé, et l'a défendu ?|Qui lit les panneaux à voix haute, en voiture ?|Qui met une heure à choisir le film, puis s'endort ?|Qui aurait peur de sa propre ombre ?|Qui fait la meilleure imitation de l'autre ?|Qui répond ok à un message de quinze lignes ?|Qui saluerait quelqu'un qui saluait quelqu'un d'autre ?|Qui range en poussant du pied ?|Qui a la plus belle démarche en claquettes ?|Qui se met à courir pour un bus déjà parti ?|Qui garderait un secret cinq minutes ?|Qui goûterait la nourriture du chat ?|Qui parle le plus fort au téléphone ?|Qui a déjà pleuré à cause d'un oignon, mais pas que ?|Qui ferait la course avec un enfant, pour gagner ?|Qui laisse un fond de bouteille, pour ne pas la jeter ?|Qui négocie avec le réveil ?|Qui tient le plus mal l'alcool ?|Qui finirait chef de secte, sans faire exprès ?"),
  ...lE("Qui fait semblant d'avoir froid, pour se rapprocher ?|Qui vole des bisous en passant ?|Qui a les plus belles fesses ? Soyez honnêtes.|Qui met le plus longtemps à se rhabiller ?|Qui ferait un strip-tease raté ?|Qui a déjà envoyé un message coquin à la mauvaise personne ?|Qui tient le moins longtemps sans un câlin ?"),
];
/** Each looked at twice before it was written. */
export const FLAN_ENCORE: { dit: string; vrai: boolean; suite: string }[] = [
  { dit: "Un Français a mangé un avion. Entier.", vrai: true, suite: "Vrai ! Un petit avion, en deux ans. On l'appelait Monsieur Mangetout." },
  { dit: "Les bananes sont un tout petit peu radioactives.", vrai: true, suite: "Vrai. Un tout petit peu. Ne léchez pas le compteur." },
  { dit: "L'Australie est plus large que la Lune.", vrai: true, suite: "Vrai ! Et il y a plus de kangourous." },
  { dit: "Une banque italienne garde des milliers de meules de parmesan.", vrai: true, suite: "Vrai ! Le fromage sert de garantie. Voilà une banque sérieuse." },
  { dit: "Un escargot collé dans un musée s'est réveillé au bout de quatre ans.", vrai: true, suite: "Vrai ! Tout le monde le croyait mort. Il faisait une sieste." },
  { dit: "Aux États-Unis, on a fait exploser une baleine à la dynamite.", vrai: true, suite: "Vrai. Il a plu de la baleine. Une voiture ne s'en est pas remise." },
  { dit: "Il y a eu des médailles olympiques de peinture.", vrai: true, suite: "Vrai ! Jusqu'en mille neuf cent quarante-huit. Et aucun contrôle de pinceau." },
  { dit: "Les pingouins savent voler.", vrai: true, suite: "Vrai ! C'est le manchot qui ne sait pas. Il fait semblant d'avoir le vertige." },
  { dit: "Les Romains lavaient leur linge avec du pipi.", vrai: true, suite: "Vrai. Il y avait même un impôt dessus. L'argent n'a pas d'odeur, ça vient de là." },
  { dit: "En France, on a servi du vin aux enfants, à la cantine.", vrai: true, suite: "Vrai ! Jusque dans les années cinquante. Ça explique mon grand-père." },
  { dit: "Une nuit, la Suède entière a changé de côté de la route.", vrai: true, suite: "Vrai ! En mille neuf cent soixante-sept. Tout le monde s'est arrêté, et hop. À droite." },
  { dit: "Chez les hippocampes, c'est le papa qui accouche.", vrai: true, suite: "Vrai ! Et il ne parle que de ça." },
  { dit: "La crevette-mante donne des coups de poing plus vite qu'un champion de boxe.", vrai: true, suite: "Vrai ! Quatre-vingts kilomètres heure, dans l'eau. C'est pour ça que je les mange cuites." },
  { dit: "Le plus grand désert du monde, c'est le Sahara.", vrai: false, suite: "Flan ! C'est l'Antarctique. Un désert, c'est sec. Pas forcément chaud." },
  { dit: "Marie-Antoinette a dit : qu'ils mangent de la brioche.", vrai: false, suite: "Flan ! On n'a aucune trace. Pas même une miette." },
  { dit: "Les dromadaires stockent de l'eau dans leur bosse.", vrai: false, suite: "Flan ! C'est du gras. Un peu comme moi, après les fêtes." },
  { dit: "Les poux préfèrent les cheveux sales.", vrai: false, suite: "Flan ! Ils s'en fichent. Ils ne sont pas difficiles. Ce sont des poux." },
  { dit: "Dom Pérignon a inventé le champagne.", vrai: false, suite: "Flan ! Il faisait du vin, et il se battait contre les bulles." },
  { dit: "Bière puis vin, ou vin puis bière : l'ordre change la gueule de bois.", vrai: false, suite: "Flan ! Des chercheurs ont testé, très sérieusement. C'est la quantité, le problème." },
  { dit: "On perd presque toute sa chaleur par la tête.", vrai: false, suite: "Flan ! Par la tête, pas plus qu'ailleurs. Mais gardez le bonnet, il est joli." },
];
export const TELEPATHIE_ENCORE: { dit: string; choix: [string, string, string, string]; nuage?: true }[] = [
  { dit: "On se réincarne ensemble. En quoi ?", choix: ["Deux loutres", "Une paire de chaussettes", "Deux pigeons", "Un tandem"] },
  { dit: "Le premier objet qu'on lance dans une dispute.", choix: ["Un coussin", "Une biscotte", "Une chaussure", "Un regard"] },
  { dit: "Marcel vient vivre chez nous. Il dort où ?", choix: ["La baignoire", "Le frigo", "Entre nous deux", "Sur le balcon"] },
  { dit: "Le mot de passe de notre cabane.", choix: ["Crevette", "Mot de passe", "Prout", "Ouvre, c'est moi"] },
  { dit: "On devient riches. Premier achat ?", choix: ["Un château", "Du beurre salé", "Un lama", "Des chaussettes neuves"] },
  { dit: "Une chanson qu'on interdit à partir de demain.", choix: ["La danse des canards", "Joyeux anniversaire", "Le générique du vingt heures", "La nôtre"] },
  { dit: "On rate le dernier train. On fait quoi ?", choix: ["On dort là", "On marche", "On pleure", "On épouse le chef de gare"] },
  { dit: "Le pire métier pour un flamant rose.", choix: ["Ninja", "Funambule", "Chirurgien", "Gardien de but"] },
  { dit: "Il pleut des objets. On espère quoi ?", choix: ["Des croissants", "Des parapluies", "Des billets", "Des coussins"] },
  { dit: "Le nom de notre groupe de rock.", choix: ["Les Pantoufles", "Deux Poneys", "Raclette Rouge", "Silence"] },
  { dit: "On cache un secret. Où ?", choix: ["Dans le congélateur", "Sous le tapis", "Chez ta mère", "On l'oublie"] },
  { dit: "La phrase qu'il ne faut jamais dire au restaurant.", choix: ["Il y a un cheveu", "C'est qui, Gérard ?", "On partage ?", "Je suis allergique à tout"] },
  { dit: "On a une machine à remonter le temps. On va où ?", choix: ["Chez les dinosaures", "Hier soir", "Au Moyen Âge", "À l'heure du goûter"] },
  { dit: "Le fantôme de la maison s'appelle…", choix: ["Jean-Claude", "Mamie", "Bouh", "Kévin"] },
  { dit: "Le bruit que fait l'amour.", choix: ["Boum", "Plouf", "Miaou", "Un frigo qu'on ouvre"] },
  { dit: "On nous filme en secret. Le titre de l'émission ?", choix: ["Les Marmottes", "Danger public", "Canapé, saison douze", "Mais que font-ils ?"] },
  { dit: "L'excuse parfaite pour partir d'une fête.", choix: ["Le chat est malade", "On n'est pas là", "Il est tard", "On a un flamant au four"] },
  { dit: "Le meilleur endroit pour lire un livre.", choix: ["Aux toilettes", "Au lit", "Dans le bain", "Quel livre ?"] },
  { dit: "Un extraterrestre arrive. On lui montre quoi ?", choix: ["Le fromage", "Un canard", "Le rond-point", "La sortie"] },
  { dit: "À quoi pense la fumée, quand elle monte ?", choix: ["À la lune", "À rien", "Au plafond", "Elle a oublié"], nuage: true },
  { dit: "Le tapis nous parle. Il dit quoi ?", choix: ["Essuie tes pieds", "Reste encore", "J'ai faim", "Je suis une pelouse"], nuage: true },
  { dit: "On ouvre le placard. Il y a quoi derrière ?", choix: ["Un autre placard", "La mer", "Des gâteaux", "Nous, hier"], nuage: true },
  { dit: "La texture d'un bon souvenir.", choix: ["Moelleux", "Croustillant", "Velours", "Un peu collant"], nuage: true },
  { dit: "Combien de temps dure cette minute ?", choix: ["Une minute", "Une saison", "Elle est finie", "Quelle minute ?"], nuage: true },
  { dit: "Le meilleur ami d'un paquet de chips.", choix: ["Un autre paquet", "Le canapé", "Notre main", "Le silence"], nuage: true },
];
export const QUESTIONS_ENCORE: { dit: string; camps: [string, string] }[] = [
  { dit: "Un croissant trempé dans le café, c'est un crime, ou un droit ?", camps: ["C'est un crime", "C'est un droit"] },
  { dit: "Le papier toilette, il se déroule par devant, ou par derrière ?", camps: ["Par devant", "Par derrière"] },
  { dit: "Pain au chocolat, ou chocolatine ? On va au bout, ce soir.", camps: ["Pain au chocolat", "Chocolatine"] },
  { dit: "L'ananas, sur la pizza. On en parle, ou on appelle la police ?", camps: ["On en mange", "On appelle"] },
  { dit: "Le lait d'abord, ou les céréales d'abord ?", camps: ["Le lait d'abord", "Les céréales"] },
  { dit: "Un nudiste qui porte des chaussettes, est-ce qu'il est nu ?", camps: ["Il est nu", "Il est habillé"] },
  { dit: "Si un vampire mord un zombie, qui a perdu ?", camps: ["Le vampire", "Le zombie"] },
  { dit: "Le Père Noël qui entre sans frapper, c'est un cadeau, ou un cambriolage ?", camps: ["Un cadeau", "Un cambriolage"] },
  { dit: "Faut-il dormir avec les pieds dehors, ou dedans ?", camps: ["Les pieds dehors", "Les pieds dedans"] },
  { dit: "Si on clone Marcel, qui paie les crevettes ?", camps: ["L'original", "Le clone"] },
  { dit: "Une montre arrêtée, elle est cassée, ou elle est zen ?", camps: ["Elle est cassée", "Elle est zen"] },
  { dit: "Un escargot sans coquille, il est nu, ou il est à la rue ?", camps: ["Il est nu", "Il est à la rue"] },
];
export const MOTS_ENCORE: { dit: string; epice?: true }[] = [
  ...l("Si tu étais une notice, il y aurait écrit : attention...|Le jour où tu seras célèbre, ce sera pour...|La plus belle chose que tu aies ratée...|Si on se disputait en opéra, tu chanterais...|Ce que ton oreiller sait de toi...|Le truc que je ferais semblant de ne pas voir...|Dans notre maison de vieux, il y aura...|Ce que je dirais de toi à un extraterrestre..."),
  ...lE("Ce soir, je te laisse gagner, si...|Le meilleur endroit pour se réconcilier...|Si je te fais un clin d'œil, ça veut dire..."),
];
export const AVEUX_ENCORE: { dit: string; epice?: true }[] = [
  ...l("Quel est le pire cadeau que tu aies fait semblant d'aimer ?|As-tu déjà parlé à une plante ? Elle a répondu ?|Quelle est la dernière chose que tu as cherchée sur internet ?|As-tu déjà fait croire que tu étais malade ? Avec la voix ?|Quel est ton talent le plus inutile ?|As-tu déjà répété une dispute, tout seul, sous la douche ?|Quelle odeur bizarre aimes-tu, en secret ?"),
  ...lE("Quel vêtement de moi as-tu déjà reniflé ?|À quel moment, ce soir, as-tu pensé à autre chose ?|Quel est ton signal, quand tu veux un bisou ?"),
];
export const CHIFFRES_ENCORE: { dit: string; vrai: number; max: number; unite: string; suite: string }[] = [
  { dit: "Combien d'années a duré la guerre de Cent Ans ?", vrai: 116, max: 1000, unite: "ans", suite: "Cent seize ! Ils ne savaient pas compter, mais ils savaient s'occuper." },
  { dit: "Combien de mois dure la grossesse d'une éléphante ?", vrai: 22, max: 200, unite: "mois", suite: "Vingt-deux mois ! Et après, il faut trouver une poussette." },
  { dit: "Combien de minutes met la lumière du Soleil pour arriver jusqu'ici ?", vrai: 8, max: 1000, unite: "minutes", suite: "Un peu plus de huit minutes. Sans bouchons." },
  { dit: "En haut de l'Everest, l'eau bout à combien de degrés, à peu près ?", vrai: 70, max: 300, unite: "degrés", suite: "Autour de soixante-dix. Les pâtes, là-haut, c'est un drame." },
  { dit: "Combien de trous sur un grand parcours de golf ?", vrai: 18, max: 200, unite: "trous", suite: "Dix-huit ! Et aucun pour les toilettes." },
  { dit: "Combien de mètres de haut fait la statue de la Liberté, avec son socle ?", vrai: 93, max: 1000, unite: "mètres", suite: "Quatre-vingt-treize mètres. Et le bras en l'air depuis le début. Quel gainage." },
  { dit: "Combien de dents a un humain adulte, avec toutes ses dents de sagesse ?", vrai: 32, max: 300, unite: "dents", suite: "Trente-deux. Recomptez l'autre, pour voir." },
  { dit: "Combien de kilomètres fait un marathon ?", vrai: 42, max: 500, unite: "km", suite: "Quarante-deux, et des poussières. Ce sont les poussières qui font mal." },
];
export const THEMES_ENCORE: { dit: string; epice?: true }[] = [
  ...l("Des choses qu'on fait quand on est seul à la maison.|Des mauvaises idées de tatouage.|Des trucs qu'on dit à l'apéro.|Des animaux en trois lettres, ou presque.|Des choses qu'on promet le premier janvier.|Des noms pour un canapé.|Des choses à ne pas mettre dans un micro-ondes.|Des mots qui font plus chic en anglais.|Des raisons de klaxonner.|Des trucs qu'on trouve dans une poche de manteau."),
  ...lE("Des endroits où on peut se faire surprendre.|Des mots qu'on dit en soupirant."),
];
export const PATATES_ENCORE: { dit: string; epice?: true }[] = [
  ...l("Des légumes.|Des choses qui coupent.|Des trucs qu'on dit au chat.|Des marques de gâteaux.|Des choses bleues.|Des sports où on transpire.|Des mots en « oche ».|Des prénoms démodés."),
  ...lE("Des endroits où on peut chatouiller.|Des façons de dire : viens là."),
];
export const CONNAIS_ENCORE: { dit: string; moi: string; options: string[]; epice?: true }[] = [
  { dit: "Dans un parc d'attractions ?", moi: "Vous, dans un parc d'attractions ?", options: ["Tout de suite le grand huit", "La barbe à papa", "Garder les sacs", "Vomir, mais content"] },
  { dit: "Quand on lui dit : calme-toi ?", moi: "Quand on vous dit : calme-toi ?", options: ["Ça explose", "Ça boude", "Ça rit", "Ça marche, bizarrement"] },
  { dit: "Sa technique, pour réveiller l'autre ?", moi: "Votre technique, pour réveiller l'autre ?", options: ["Un bisou", "Du bruit exprès", "Les pieds froids", "Ne réveille personne"] },
  { dit: "Au supermarché ?", moi: "Vous, au supermarché ?", options: ["La liste, rien d'autre", "Tout ce qui brille", "Perdu au rayon fromage", "Pousse le caddie, et saute dessus"] },
  { dit: "Une chose qu'il ne faut pas lui emprunter ?", moi: "Une chose qu'il ne faut pas vous emprunter ?", options: ["Le chargeur", "Le plaid", "La brosse", "Le dernier carré de chocolat"] },
  { dit: "Dans un ascenseur en panne ?", moi: "Vous, dans un ascenseur en panne ?", options: ["Panique", "Chante", "Organise tout", "S'endort"] },
  { dit: "Sa réaction, quand on chante son anniversaire ?", moi: "Votre réaction, quand on chante votre anniversaire ?", options: ["Sourire gêné", "Chante plus fort", "Se cache", "Regarde le gâteau"] },
  { dit: "Le détail qui trahit une envie de bisou ?", moi: "Chez vous, le détail qui trahit une envie de bisou ?", options: ["Le regard", "La petite voix", "Les pieds qui se rapprochent", "Rien. C'est l'attaque surprise"], epice: true },
  { dit: "Ce qui le ou la fait rougir ?", moi: "Ce qui vous fait rougir ?", options: ["Un compliment", "Un regard trop long", "Un mot à l'oreille", "Deux verres"], epice: true },
];
export const ENCHERES_ENCORE: { dit: string; epice?: true }[] = [
  ...l("Des choses qui flottent !|Des fromages qui puent !|Des mots qui finissent en « ouille » !|Des choses qu'on crie dans un stade !|Des séries qu'on n'a jamais finies !|Des sortes de pâtes !|Des trucs qu'on trouve chez un dentiste !|Des chansons qu'on connaît sans le vouloir !|Des choses plus grandes que Marcel !"),
  ...lE("Des endroits où poser un bisou !"),
];
export const GAGES_ENCORE: { dit: string; epice?: true }[] = [
  ...l("Doublez l'autre. Il bouge les lèvres, vous faites la voix. Vingt secondes.|Faites entrer l'autre en boîte de nuit. Vous êtes le videur. Soyez dur.|Mimez votre dernière dispute, en pingouins.|Présentez vos excuses à un objet que vous avez maltraité aujourd'hui.|Tenez une conversation entière, avec seulement le mot : crevette.|Le premier qui trouve un objet rouge a droit à un massage de la main. Partez !|Racontez votre journée, mais tout le monde y est mort. Sauf vous.|Faites le bruit du frigo de l'autre. Il corrige.|Marchez jusqu'à la porte, comme sur un tapis rouge. Avec les photographes.|Faites deviner un film à l'autre, avec un seul mot."),
  ...lE("Un bisou par bonne réponse. Posez trois questions sur vous.|Déposez un bisou quelque part, les yeux fermés. Là où ça tombe, ça compte.|Dites à l'autre ce que vous regardez, quand il a le dos tourné.|Enlevez-lui une chaussette. Lentement. Avec une musique de votre choix."),
];
export const DECRETS_ENCORE = ["Jusqu'à la prochaine épreuve, vous éternuez à la fin de chaque phrase.", "Jusqu'à la prochaine épreuve, celui qui boit doit d'abord faire un vœu à voix haute.", "Jusqu'à la prochaine épreuve, vous êtes deux espions. Et le canapé est sur écoute.", "Jusqu'à la prochaine épreuve, Marcel s'appelle Monsieur le Directeur. Et vous voulez une augmentation.", "Jusqu'à la prochaine épreuve, on se vouvoie. Avec tendresse.", "Jusqu'à la prochaine épreuve, interdit de toucher votre visage. Vous y pensez, là. Hein."];
export const GAGES_DUEL_ENCORE: { dit: string; epice?: true }[] = [
  ...l("Dire trois fois : tu avais raison. Avec trois émotions différentes.|Être le repose-pieds de l'autre, pendant une épreuve.|Aller chercher à boire à l'autre, en majordome. Avec la révérence.|Laisser l'autre envoyer un emoji à quelqu'un, avec son téléphone. Un seul."),
  ...lE("Un bisou à chaque victoire de l'autre. Jusqu'à la fin de la soirée.|Fermer les yeux dix secondes. L'autre choisit quoi en faire."),
];
export const BIZARRE_ENCORE: { dit: string; effet: "abeille" | "robot" | "caverne" | "telephone" | "ivre" | "hoquet" | "helium" | "envers" | "hache"; faux: [string, string, string] }[] = [
  { dit: "Mon poisson rouge a passé le permis.", effet: "robot", faux: ["Mon garçon bouge et casse le tapis.", "Mon poisson louche a cassé le verni.", "Mon hérisson a mangé des radis."] },
  { dit: "Qui a mis du beurre dans mes pantoufles ?", effet: "ivre", faux: ["Qui a vu l'heure dans ma moustache ?", "Qui a mis des fleurs dans la soucoupe ?", "Qui a peur du loup et de la touffe ?"] },
  { dit: "Le notaire est tombé dans la fondue.", effet: "caverne", faux: ["Le notaire a trouvé sa verrue.", "Le vicaire est monté dans la rue.", "Le cochon est tombé dans la glu."] },
  { dit: "J'ai perdu ma moustache au casino.", effet: "helium", faux: ["J'ai pendu ma sacoche au piano.", "J'ai vendu ma vache à un domino.", "J'ai connu un apache au casino."] },
  { dit: "Ce canard ne veut pas me rendre la monnaie.", effet: "telephone", faux: ["Ce panard ne peut pas entendre la mélodie.", "Ce renard ne veut plus vendre de poulet.", "Ce bavard ne veut pas prendre de café."] },
  { dit: "Ta grand-mère fait du skate avec un évêque.", effet: "hache", faux: ["Ta grand-mère fait des pâtes avec un steak.", "Ton grand-père a la rate dans la bibliothèque.", "Ma belle-mère est très plate, avec des claquettes."] },
  { dit: "On m'a volé mon ombre pendant la sieste.", effet: "abeille", faux: ["On m'a collé un concombre sur la veste.", "On a trouvé un ombre près de Brest.", "On m'a soufflé une ombre pendant la peste."] },
  { dit: "Le yaourt a menacé de démissionner.", effet: "hoquet", faux: ["Le yacht a commencé à se retourner.", "Le vautour a demandé à déjeuner.", "Le tambour a cessé de résonner."] },
];
export const POEMES_ENCORE = ["Le radiateur gargouille. Est-ce la vie qui passe ? Non. C'est le radiateur.", "J'ai aimé une vague. Elle est repartie. J'ai gardé le sel, et une facture.", "Un parapluie fermé, c'est un oiseau qui boude.", "La nuit est noire. Mon pied trouve la table basse. La nuit est longue."];
export const MIMES_ENCORE = "quelqu’un qui a une abeille dans le pull|un chat devant une porte fermée|une crevette qui danse|quelqu’un qui cherche le bouton de la douche|un serveur débordé|une méduse|quelqu’un qui dort dans le train|un robot qui tombe amoureux|un poussin qui sort de l’œuf|quelqu’un qui monte un meuble sans la notice|une girafe qui boit|un touriste perdu|quelqu’un qui a un chewing-gum sous la semelle|une statue qui a une crampe|un vampire chez le dentiste|quelqu’un qui salue la mauvaise personne|un DJ dans un ascenseur|un chien qui fait semblant de dormir|une mamie qui fait du surf|quelqu’un qui essaie un jean trop petit".split("|");
export const DESSINS_ENCORE = "une crevette avec des lunettes|un canapé|un trampoline|un bonhomme qui éternue|une perruque|un château hanté|une chaussette trouée|un avocat|un parapluie retourné|une boule de neige|un cactus amoureux|un mille-pattes en baskets|un épouvantail|un toréador|un pigeon amoureux|un toboggan|une corde à linge|une tour qui penche|un bouquet|un frigo ouvert".split("|");
export const BRUITAGES_ENCORE = "une porte de château|un bébé dinosaure|une bouteille qu’on débouche|un dentiste au travail|un pneu qui se dégonfle|du pop-corn qui éclate|une poule qui voit un renard|un robinet qui goutte|un chat vexé|une baleine qui bâille|un store qui remonte|une foule qui voit un but".split("|");
export const GRIMACES_ENCORE = "Un chat qui voit un concombre|Vous avez mordu dans le savon|On chante « Joyeux anniversaire » et vous ne savez pas où regarder|Un poisson qui apprend une mauvaise nouvelle|Vous retenez un éternuement en plein mariage|Le selfie de votre oncle|Vous sentez le lait. Il n’est plus bon|Un gardien de but qui a vu la balle passer".split("|");
export const MISSIONS_ENCORE = "Interviewez une chips avant qu’elle soit mangée|Annoncez une grève des chaussettes|Vendez de l’air, très cher|Donnez un cours de sieste|Soyez le guide d’un musée de cailloux|Commentez une course d’escargots|Faites la demande en mariage à un radiateur|Expliquez internet à un chevalier|Soyez une bouteille qu’on n’a pas finie|Racontez la fin du monde, mais c’est mignon".split("|");
