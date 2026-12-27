// What happens between two rounds: the tickets, the claw, the fly, the power cut, the junk sale, the weather, the adverts; and an egg.
export const DIT_IMPREVUS = {
  gratte: ["Un ticket chacun ! Grattez. Avec le doigt. Pas avec les dents.", "Les jeux d'argent, sans l'argent ! Grattez !", "Trois pareils, et le destin s'en mêle."],
  gratte_rien: ["Perdu. Comme à la maison.", "Rien du tout. Le ticket vous embrasse."],
  pince: ["La pince ! L'un la déplace, l'autre la lâche. Et tous les deux, vous pleurez.", "La pince de la fête foraine. Elle n'attrape rien. Elle caresse.", "Trois essais. Elle est réglée comme les vraies : mal."],
  pince_oui: ["Elle l'a ! Elle l'a ! Ne respirez plus !", "Attrapé ! Je n'y crois pas !"],
  pince_non: ["Ah. Elle l'a chatouillé.", "Raté. Elle a les mains grasses.", "Oh ! Presque ! Non, même pas presque."],
  plinko: ["Une bille chacun. Là où elle tombe, on obéit.", "Lâchez la bille ! La gravité fera le reste. Elle a l'habitude."],
  panne: ["Oh. Qui a branché le grille-pain ?", "Noir total ! Personne ne bouge ! ... C'est qui, là ?", "Plus de courant. J'ai pourtant payé. Enfin, j'ai promis."],
  panne_aide: ["Secouez les téléphones ! Faites du courant ! Allez !"],
  panne_noir: ["Je sens une main. C'est la mienne.", "Je vois une lumière. C'est mon téléphone.", "Quelqu'un a mangé les crevettes. Dans le noir. Ce n'est pas moi."],
  panne_oui: ["Et la lumière fut ! Merci, les mollets !", "Ah ! Je préférais dans le noir. J'étais plus beau."],
  panne_non: ["Laissez. On appellera quelqu'un. Un adulte."],
  mouche: ["Une mouche ! Elle est entrée dans un téléphone ! Écrasez-la !", "Bzz... Non, ce n'est pas moi. Attrapez-la ! Elle saute d'un téléphone à l'autre !"],
  mouche_oui: ["Paix à ses ailes. L'autre boit à sa mémoire.", "Splatch ! Et maintenant, essuyez l'écran."],
  mouche_non: ["Elle est repartie. Elle a dit que l'ambiance était bof."],
  brocante: ["Vide-grenier ! Trois cartons, mystère total. Vous en prenez un. Ensemble.", "Tout doit disparaître ! Choisissez un carton. Aucun remboursement."],
  brocante_non: ["Pas d'accord ? Alors je garde tout. Même l'odeur."],
  marche: ["Topez là ! Ni repris, ni échangé !", "Belle affaire. Pour moi."],
  // --- The egg --------------------------------------------------------------------------------------
  couve: ["Il va prendre froid ! Couvez-le ! Le téléphone contre vous, et on ne bouge plus.", "Il faut le tenir au chaud. Contre le ventre. Doucement."],
  couve_froid: ["Il grelotte ! Arrêtez de gigoter !", "Hé ! C'est un œuf, pas un shaker !"],
  casse_oeuf: ["Il toque ! Aidez-le ! Tapez sur la coquille !"],
  naissance: ["Un flamant. Chauve. Comme son père. Je suis ému.", "C'est un dragon ! Éloignez-le de l'apéro !", "Un veau ? Astérion ! Il faut qu'on parle !", "Un canard ! Avec des lunettes ! Il a déjà un manager.", "Il brille ! C'est une boule à facettes ! Avec des pattes !", "Une crevette. Ah. C'est... embarrassant.", "Un fantôme ! Il est né déjà mort. C'est un gain de temps."],
  faim: ["Il a faim ! Lancez-lui à manger ! Dans la bouche, pas dans l'œil !", "Il ouvre le bec ! C'est l'heure du goûter !"],
  faim_oui: ["Il a rebondi. C'est bon signe.", "Rassasié. Il a roté. Je suis fier."],
  faim_non: ["Il a tout reçu dans l'œil. Il s'en souviendra.", "Il va manger le rideau. Tant pis."],
  dodo: ["Il pleure ! Bercez-le ! Les téléphones, doucement, de gauche à droite. Ensemble."],
  dodo_oui: ["Il dort. Plus un bruit. ... Bon. On reprend ?"],
  dodo_non: ["Il est réveillé pour trois jours. Merci."],
  premier_mot: ["Chut ! Il va dire son premier mot ! Vas-y, mon grand !", "Il ouvre la bouche ! C'est son premier mot ! Je filme !"],
  mot_petit: ["Il a dit... Astérion. Je vais pleurer dans la cuisine.", "Il a dit : apéro. C'est bien mon fils.", "Il a dit un gros mot. Un très gros. On l'applaudit.", "Il a dit : bof. Il est prêt pour l'école."],
  grandit: ["Il a grandi. Hier, il tenait dans un verre.", "Regardez-le ! Il a une casquette ! On ne se parle plus.", "Il a un costume. Il a un travail. Il a une meilleure situation que moi."],
  betise: ["Qui a mangé les bougies ? ... Il a mangé les bougies.", "Il a dessiné sur le mur. C'est vous. C'est ressemblant. C'est vexant.", "Il a trouvé mes vieilles photos. Il a ri vingt minutes.", "Il a vendu mon nœud papillon. À Astérion. Deux euros."],
  tir: ["Il a commandé quarante pizzas. À votre nom."],
};
/** The weather, tonight and between you. */
export const METEOS = [
  { dit: "La météo ! Ce soir, grand soleil sur le canapé. Risque d'averses de chips en soirée.", titre: "Averses de chips", ciel: "chips" },
  { dit: "La météo ! Un front de câlins arrive par la gauche. Il vous touchera avant minuit.", titre: "Front de câlins", ciel: "coeur" },
  { dit: "La météo ! Vent fort sous la couette. Origine : inconnue. Je regarde personne.", titre: "Rafales sous la couette", ciel: "vent" },
  { dit: "La météo ! Brouillard épais dans le salon. On me signale un joint. On me signale mon joint.", titre: "Brouillard au salon", ciel: "brume" },
  { dit: "La météo ! Demain matin, gueule de bois sur toute la moitié ouest du lit.", titre: "Lit : alerte orange", ciel: "bois" },
  { dit: "La météo ! Il va pleuvoir des crevettes. Je confirme. Je suis dehors avec un seau.", titre: "Pluie de crevettes", ciel: "crevette" },
  { dit: "La météo ! Températures en hausse. L'un de vous a déjà enlevé ses chaussettes.", titre: "Canicule locale", ciel: "soleil" },
  { dit: "La météo ! Verglas dans la cuisine. Quelqu'un a renversé. Quelqu'un n'a rien dit.", titre: "Verglas en cuisine", ciel: "neige" },
  { dit: "La météo ! Tempête de coussins sur le salon. Accrochez vos lunettes.", titre: "Tempête de coussins", ciel: "coussin" },
  { dit: "La météo ! Grosse chaleur, entre vous deux. Ouvrez une fenêtre. Ou pas.", titre: "Ça chauffe", ciel: "soleil" },
  { dit: "La météo ! Nuit étoilée. Une étoile est tombée dans la cuisine. C'était une assiette.", titre: "Chute d’assiettes", ciel: "assiette" },
  { dit: "La météo ! Pluie fine de miettes, sur tout le canapé. Ça va durer jusqu'à dimanche.", titre: "Miettes éparses", ciel: "miette" },
  { dit: "La météo ! Pour demain : flou. Pour ce soir : flou aussi, mais plus joyeux.", titre: "Flou général", ciel: "brume" },
] as const;
/** A word from the sponsors. */
export const PUBS = [
  { dit: "Une page de pub ! Le flan en spray. Un coup sous les bras, et la journée peut commencer.", nom: "Flan en Spray", prix: "4,99", objet: "spray" },
  { dit: "Une page de pub ! Le Canapé Deux Mille. Il vous garde. Pour toujours.", nom: "Canapé 2000", prix: "Votre liberté", objet: "canape" },
  { dit: "Une page de pub ! Les tongs d'hiver. Mêmes tongs. Plus chères.", nom: "Tongs d’hiver", prix: "89,90", objet: "tong" },
  { dit: "Une page de pub ! Le silencieux à prout. Pour lui. Pour elle. Pour l'ascenseur.", nom: "Prout Silencieux", prix: "Pschitt", objet: "nuage" },
  { dit: "Une page de pub ! Astérion Déménagement. On casse tout. Mais avec le sourire.", nom: "Astérion & Fils", prix: "2 euros", objet: "corne" },
  { dit: "Une page de pub ! La télécommande pour conjoint. Pause. Retour. Volume.", nom: "Conjoint Contrôle", prix: "Hors stock", objet: "telecommande" },
  { dit: "Une page de pub ! L'eau. Goûtez l'eau. C'est comme rien, mais mouillé.", nom: "L’Eau", prix: "Au robinet", objet: "eau" },
  { dit: "Une page de pub ! La crème anti-lundi. Étalez-la sur le réveil.", nom: "Crème Anti-Lundi", prix: "Un dimanche", objet: "creme" },
  { dit: "Une page de pub ! La crevette sans fil. Un an de batterie. Aucune utilité.", nom: "Crevette sans fil", prix: "Avec câble", objet: "crevette" },
  { dit: "Une page de pub ! Les excuses en bouteille. Une goutte, et c'était pas toi.", nom: "C’est pas moi", prix: "Pardon", objet: "flacon" },
  { dit: "Une page de pub ! Le pull pour deux. Entrez ensemble. Sortez si vous pouvez.", nom: "Le Pull à Deux", prix: "2 têtes", objet: "pull" },
  { dit: "Une page de pub ! Le réveil lâche. Il sonne une fois, tout bas, et il s'excuse.", nom: "Réveil Lâche", prix: "Désolé", objet: "reveil" },
] as const;
/** What was in the box. */
export const CARTONS = [
  { nom: "Un caleçon à cœurs", dit: "Un caleçon à cœurs, porté une fois. Une longue fois. Celui qui l'a choisi fait un défilé.", sort: "gage" },
  { nom: "Une bouteille à moitié pleine", dit: "Une bouteille à moitié pleine ! Je suis optimiste. Donc je bois.", sort: "marcel" },
  { nom: "Un miroir vexant", dit: "Un miroir vexant. Il dit la vérité. Vous buvez, il se tait.", sort: "vous" },
  { nom: "Une poule", dit: "Une poule ! Vivante ! Elle s'appelle Brigitte. Elle double la mise.", sort: "double" },
  { nom: "Un prout en bocal", dit: "Un prout en bocal. Année deux mille douze. Un grand cru.", sort: "prout" },
  { nom: "Une loi oubliée", dit: "Une vieille loi oubliée. Et elle s'applique encore.", sort: "decret" },
  { nom: "Un bon pour un bisou", dit: "Un bon pour un bisou. Valable une fois. Expire dans dix secondes.", sort: "bisou" },
  { nom: "La dette de Marcel", dit: "Oh non. Pas ça. C'est ma dette. Vous avez trouvé ma dette.", sort: "marcel" },
] as const;
export const REGLAGES = ["Allô ? Allô ? Un, deux. Un, deux. Crevette. Est-ce que ma voix est belle ? Dites-le. Crevette. Un, deux. Tournez encore. Là. Non. Là.", "Un, deux, un, deux. Les chaussettes de l'archiduchesse sont sales. Archi-sales. Je les ai vues. Un, deux. Encore un peu. Doucement. Là."];
export const PAIRES: [string, string][] = [
  ["Mon dentiste joue du trombone.", "J'ai mis du dentifrice au citron."], ["Il pleut dans ma chaussure.", "J'ai une anguille dans la voiture."], ["Le pape a pris mon vélo.", "Ma tante a perdu son bateau."],
  ["Un pigeon m'a fait un clin d'œil.", "Mon voisin parle à son fauteuil."], ["La baguette est trop timide.", "Le congélateur est vide."], ["Mon chat a un avocat.", "Ton chien connaît le karaté."],
];
export const DICTEE = { reglage: ["Mon micro est déréglé ! Un bouton chacun. Tournez, jusqu'à ce que je redevienne beau.", "Un bouton pour la hauteur, un bouton pour le brouillard. Rendez-moi ma voix !"], reglage_oui: ["Ah ! Me revoilà ! Écoutez-moi ça ! Du velours !", "Parfait. On dirait moi. En mieux."], reglage_non: ["Bon. Je resterai un grille-pain."], paire: ["Oh ! Le micro a un écho ! Je suis deux ! Écoutez-en un chacun !", "Deux Marcel d'un coup ! Un pour chacun. Partagez-vous."] };
