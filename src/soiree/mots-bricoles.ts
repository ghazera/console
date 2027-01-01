// Words for the games with strange controllers: a tape recorder, two knobs, a kiss, a lost chick.

/** Said by Marcel, played from the end, imitated by somebody, and turned round again. Short: a tongue has its limits. */
export const VERLAN = ["Où est le fromage ?", "J'aime les flamants roses.", "Maman, j'ai faim !", "Passe-moi le saucisson.", "Il pleut dans ma chaussure.", "Qui a pété ?", "Rends-moi mon slip !", "On mange à quelle heure ?", "C'est pas moi, c'est lui.", "J'ai perdu mon dentier.", "Embrasse-moi, idiot.", "Vive la raclette !", "Il y a un canard chez moi.", "Arrête de me regarder.", "Un café, et l'addition.", "Tu sens bon la frite.", "Ma tante est un pirate.", "J'ai deux mains gauches.", "Où sont mes lunettes ?", "Bonne nuit, mon poulet.", "Je t'aime, mais pas avant midi.", "C'est qui, le papa ?", "Appelle les pompiers !", "J'ai caché le chocolat.", "Ton pantalon est à l'envers.", "Je peux dormir ici ?", "Il manque une chaussette.", "Mamie conduit trop vite.", "On a perdu le chien.", "Encore un verre, merci.", "J'ai rien compris.", "C'est la faute du voisin.", "Ne touche pas à ma frite.", "Le facteur est amoureux.", "Mon chat vote à gauche.", "Allume la lumière !", "Tu ronfles comme un tracteur.", "J'ai avalé un moustique.", "On divorce après le dessert.", "Il est où, le tire-bouchon ?", "Ma voiture parle toute seule.", "Mets un pull, il fait froid.", "J'ai rêvé d'un cornichon.", "Dis bonjour à la dame.", "Le camembert a bougé.", "Je n'ai jamais dit ça.", "Tu veux voir mes orteils ?", "Trois kilos de moules.", "C'est quoi, cette odeur ?", "J'épouse le premier qui rit.", "Au secours, un clown !", "Rappelle-moi ton prénom.", "Le bébé a mes clés.", "On est où, là ?", "Tout le monde descend !", "J'ai payé pour ça ?", "Un flamant, ça ne rit pas.", "Garde-moi une part.", "Ferme la porte, il y a mon ex.", "Je suis tombé dans la soupe."] as const;
/** Who else left a message on the tape: how they look is in papier.ts, and each has a voice of their own. */
export const INVERSES = {
  mamie: ["J'ai fait trop de gratin.", "T'as maigri, mange.", "Qui a touché à mon tricot ?", "À mon époque, on criait.", "J'ai mordu le facteur.", "Baisse ta musique, voyou !", "Le loto, c'est truqué.", "Où est passé mon dentier ?", "Encore une petite prune ?", "J'ai cent ans, pousse-toi."],
  vache: ["L'herbe est tiède, ce matin.", "Arrête de me traire.", "J'ai vu passer un train.", "Ta salade me regarde.", "Je rumine, laisse-moi.", "Meuh, comme on dit.", "J'ai quatre estomacs, et toi ?", "Le fermier chante faux.", "On m'a volé ma cloche.", "Je vais au pré, sans toi."],
  gendarme: ["Papiers du véhicule, et du chien.", "Soufflez dans le ballon.", "Vous rouliez en arrière.", "Je reconnais cette moustache.", "Circulez, y a tout à voir.", "Mon sifflet est bouché.", "C'est mon cheval qui conduit.", "Les mains sur le fromage !", "Vous avez le droit de vous taire.", "Je verbalise ma belle-mère."],
  gamin: ["C'est pas moi, c'est le chat.", "J'ai plus de batterie !", "Maman, il m'a regardé !", "J'ai mis les clés dans la soupe.", "On arrive quand ?", "J'aime pas les légumes verts.", "Ton téléphone fait des bulles.", "J'ai collé papa au canapé.", "Je veux un poney !", "J'ai rien fait, j'étais mort."],
  cure: ["Mes frères, à table !", "Qui a bu le vin de messe ?", "Le ciel est en travaux.", "Pardonnez-lui, il danse.", "La quête, c'est par carte.", "Un ange a pété.", "Je bénis cette saucisse.", "Le diable habite au troisième.", "Chantons, mais moins fort.", "J'ai confessé un pigeon."],
  boulangere: ["Une baguette bien cuite ?", "Et avec ceci, mon chou ?", "Le croissant est timide.", "J'ai pétri toute la nuit.", "Ma brioche a doublé !", "Touchez pas à mes miches !", "Il reste un chausson.", "La farine, ça rend folle.", "Le pain d'hier boude.", "Un euro dix, sans le sourire."],
  docteur: ["Dites trente-trois, mais vite.", "C'est grave, mais c'est joli.", "J'ai oublié un gant dedans.", "Toussez, c'est une fleur.", "Votre genou ne m'aime pas.", "Deux gouttes, et on danse.", "Je n'ai jamais fini médecine.", "Respirez, enfin, essayez.", "Votre foie demande le divorce.", "Ça se soigne avec du beurre."],
  tonton: ["Passe-moi une merguez !", "Le barbecue, c'est un métier.", "Je conduis mieux pieds nus.", "J'ai connu un gars, il est mort.", "Tire sur mon doigt.", "Qui veut voir ma cicatrice ?", "De mon temps, l'eau était sèche.", "J'ai garé la voiture dans la mer.", "Un petit dernier, le premier.", "Ta tante m'a caché la sauce."],
  coach: ["Respire avec les oreilles !", "Tu es une montagne, mange !", "Visualise un gros jambon.", "Ta peur, c'est du beurre.", "Lâche prise, et lâche-moi !", "Allez, dix pompes du cœur !", "Ton aura sent le chien.", "Dis oui à ton genou !", "L'échec, c'est mon prénom.", "Aime-toi, c'est cent euros."],
  pigeon: ["T'as pas une miette ?", "Cette statue, c'est chez moi.", "J'ai fait sur ton pare-brise.", "Roucoule, et on verra.", "Le rebord, c'est réservé.", "J'ai mangé un mégot, c'est bon.", "Les mouettes, quelles snobs !", "Je vole, mais en bus.", "Ta tête me plaît, je vise.", "Rends-moi ma frite."],
  maire: ["Votez pour moi, ou pour moi.", "Le rond-point sera carré.", "Je n'ai pas volé, j'ai rangé.", "La piscine aura de l'eau.", "Mon cousin est innocent.", "J'inaugure cette poubelle.", "Les impôts, c'est de l'amour.", "Coupez le ruban, pas le doigt !", "J'ai serré la main d'un poteau.", "Vive la commune, et vive moi !"],
  stagiaire: ["J'ai renversé le café, pardon.", "C'est où, les toilettes ?", "Je remplace quelqu'un, mais qui ?", "On m'a dit d'attendre ici.", "J'ai supprimé internet.", "Je suis payée en biscuits.", "Le fax me fait peur.", "J'ai pleuré dans la photocopieuse.", "C'est mon premier jour, en mars.", "Je note tout, sauf ça."],
} as const;
export type Inverse = keyof typeof INVERSES;
/** Lines from -1 to 1, for two knobs. The first ones never slant. */
export const FIGURES: { mot: string; l: [number, number][] }[] = [
  { mot: "L’escalier", l: [[-0.9, 0.8], [-0.45, 0.8], [-0.45, 0.3], [0, 0.3], [0, -0.2], [0.45, -0.2], [0.45, -0.7], [0.9, -0.7]] },
  { mot: "Le créneau du château", l: [[-0.9, 0.7], [-0.9, -0.5], [-0.5, -0.5], [-0.5, 0], [-0.15, 0], [-0.15, -0.5], [0.25, -0.5], [0.25, 0], [0.6, 0], [0.6, -0.5], [0.9, -0.5], [0.9, 0.7]] },
  { mot: "La maison", l: [[-0.6, 0.85], [-0.6, -0.1], [0, -0.85], [0.6, -0.1], [0.6, 0.85], [-0.6, 0.85]] },
  { mot: "L’éclair", l: [[0.3, -0.9], [-0.45, 0.1], [0.1, 0.1], [-0.3, 0.9], [0.55, -0.15], [0, -0.15], [0.3, -0.9]] },
  { mot: "Le slip", l: [[-0.85, -0.6], [0.85, -0.6], [0.75, -0.05], [0.25, 0.55], [-0.25, 0.55], [-0.75, -0.05], [-0.85, -0.6]] },
  { mot: "Le sapin", l: [[0, -0.9], [-0.4, -0.3], [-0.2, -0.3], [-0.65, 0.35], [-0.15, 0.35], [-0.15, 0.85], [0.15, 0.85], [0.15, 0.35], [0.65, 0.35], [0.2, -0.3], [0.4, -0.3], [0, -0.9]] },
  { mot: "L’étoile", l: [[0, -0.9], [0.24, -0.25], [0.9, -0.25], [0.38, 0.17], [0.56, 0.82], [0, 0.43], [-0.56, 0.82], [-0.38, 0.17], [-0.9, -0.25], [-0.24, -0.25], [0, -0.9]] },
  { mot: "Le poisson", l: [[-0.9, 0], [-0.45, -0.45], [0.15, -0.45], [0.5, 0], [0.9, -0.45], [0.9, 0.45], [0.5, 0], [0.15, 0.45], [-0.45, 0.45], [-0.9, 0]] },
  { mot: "Le cœur", l: [[0, 0.85], [-0.55, 0.3], [-0.82, -0.2], [-0.7, -0.62], [-0.38, -0.74], [0, -0.38], [0.38, -0.74], [0.7, -0.62], [0.82, -0.2], [0.55, 0.3], [0, 0.85]] },
  { mot: "Le bateau", l: [[-0.9, 0.4], [-0.1, 0.4], [-0.1, -0.85], [0.6, 0.15], [-0.1, 0.15], [-0.1, 0.4], [0.9, 0.4], [0.6, 0.85], [-0.6, 0.85], [-0.9, 0.4]] },
];
export const OU_BISOU: { mot: string; epice?: true }[] = [{ mot: "sur la joue" }, { mot: "sur le front" }, { mot: "sur le bout du nez" }, { mot: "sur la main" }, { mot: "sur l’épaule" }, { mot: "sur le coude" }, { mot: "sur le menton" }, { mot: "dans le cou", epice: true }, { mot: "sur la bouche", epice: true }, { mot: "au coin des lèvres", epice: true }];
export const DIT_BRICOLES = {
  verlan: ["Je dis une phrase, à l'envers. Vous imitez. Je remets à l'endroit. Et là, miracle. Ou pas.", "Répétez ce charabia. Je le retourne, et on voit si ça veut dire quelque chose.", "Aujourd'hui, cours de langue. La langue, c'est du français, mais vu de dos.", "Je parle à reculons. Vous répétez à reculons. On se retrouve au milieu.", "Écoutez bien. Ça ne veut rien dire. Ensuite, ça voudra dire quelque chose. C'est toute ma vie."],
  ardoise: ["Deux boutons, un crayon. L'un fait les côtés, l'autre la hauteur. Et personne ne crie. Haha.", "Chacun son bouton. Dessinez la même chose. En même temps. Bonne chance au couple.", "Un dessin à quatre mains. Dont deux qui ne servent à rien."],
  smack: ["Concours de bisous ! Le plus fort, le plus long, le plus vite. Le téléphone écoute. Moi aussi.", "Un bisou, ça se mesure. En décibisous. Approchez le micro.", "Embrassez-vous, mais avec méthode."],
  piou: ["Un téléphone se cache. Il fait cui-cui. L'autre le cherche. C'est tout. C'est déjà beaucoup.", "J'ai perdu un poussin. Il est dans votre salon. Il est dans un téléphone. C'est compliqué.", "Cache-cache ! Mais c'est le téléphone qui se cache. Et il ne sait pas se taire."],
  verlan_retourne: ["Et maintenant... à l'endroit !", "Je retourne la bande !", "Attention, marche arrière !", "On rembobine. Demandez à vos parents ce que ça veut dire.", "Je remets dans le bon sens. Mettez-vous dans le bon sens aussi.", "Ne bougez plus. On vous écoute de face."],
  verlan_oui: ["Mais c'était parfait ! À l'envers, vous parlez mieux.", "On comprend tout ! Enfin, presque. Enfin, vous.", "Impeccable. On vous embauche à la radio, le dimanche, quand il n'y a personne.", "Vous avez déjà fait ça. Dites-le. Vous avez déjà parlé à l'envers à quelqu'un.", "C'est net. C'est propre. C'est inquiétant."],
  verlan_non: ["C'était du norvégien, ça ?", "Même à l'endroit, c'est à l'envers.", "Là, vous venez d'invoquer quelqu'un.", "J'ai entendu un phoque. Un phoque triste.", "On dirait mon oncle au téléphone. Il a perdu le procès.", "Le chien du voisin vient de se lever.", "Vous avez dit un mot. Un seul. Je ne peux pas le répéter."],
  verlan_mot: VERLAN,
  vlmamie_mot: INVERSES.mamie,
  vlvache_mot: INVERSES.vache,
  vlgendarme_mot: INVERSES.gendarme,
  vlgamin_mot: INVERSES.gamin,
  vlcure_mot: INVERSES.cure,
  vlboulangere_mot: INVERSES.boulangere,
  vldocteur_mot: INVERSES.docteur,
  vltonton_mot: INVERSES.tonton,
  vlcoach_mot: INVERSES.coach,
  vlpigeon_mot: INVERSES.pigeon,
  vlmaire_mot: INVERSES.maire,
  vlstagiaire_mot: INVERSES.stagiaire,
  verlan_invite: ["On a laissé un message. Dans le mauvais sens.", "Quelqu'un d'autre voulait essayer. Je n'ai pas su dire non.", "Changement de voix. Je vais boire un coup.", "Un invité ! Il est entré par la sortie.", "Celle-là, je ne la dis pas moi-même. J'ai ma dignité.", "Écoutez cette personne. À reculons, elle est charmante.", "J'ai trouvé cette cassette derrière le frigo."],
  ardoise_oui: ["Quelle ligne ! On dirait une seule main. Un peu ivre.", "Ça ressemble ! J'ai reconnu tout de suite. J'ai lu le titre."],
  ardoise_non: ["C'est... abstrait.", "Je vois un canard. Ce n'était pas un canard."],
  smack_fort: ["Le plus sonore ! Je veux que les voisins applaudissent."],
  smack_long: ["Le plus long ! Sans respirer du nez, ce serait dommage."],
  smack_vite: ["La rafale ! Le plus de bisous possible. Comme une grand-mère à Noël."],
  smack_bravo: ["Ça a fait trembler ma chope !", "On l'a entendu en Camargue !", "Quelle ventouse !"],
  smack_mou: ["C'était un bisou, ou une limace ?", "J'ai déjà vu des timbres plus passionnés."],
  smack_egal: ["Pareil ! Même bouche, même combat."],
  perdu_ferme: ["Fermez les yeux ! Tout de suite ! Je vous vois.", "On ferme les yeux, et on ne triche pas. Je connais votre genre."],
  perdu_cherche: ["Il est caché ! Tendez l'oreille !", "C'est parti ! Il chante, quelque part."],
  perdu_froid: ["Froid. Très froid. Je dis ça au hasard.", "Vous avez regardé sous l'autre ?", "Il s'inquiète. Enfin, moi, je m'inquiète.", "Écoutez... Non, ça, c'était mon ventre."],
  perdu_oui: ["Retrouvé ! Sa mère pleure. C'est moi, sa mère.", "Le voilà ! Il sent la chaussette."],
  perdu_non: ["Il vit là, maintenant.", "Tant pis. Il écrira."],
} as const;
