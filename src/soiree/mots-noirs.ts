// What is whispered below: Patrick, who is too tall; a plumber who has been dead since 1987; a lift that counts the people inside.

export const DIT_CAVE_NOIRE = {
  // --- La panne --------------------------------------------------------------------------------
  torches: [
    "Ah. Les plombs. Vos téléphones sont des lampes : visez le mur, et laissez le pouce dessus. Il me faut cinq fusibles. Et le monsieur, dans le coin... c'est Patrick. Éclairez-le de temps en temps. Dans le noir, il avance.",
    "Plus de courant. Visez le mur, gardez le pouce appuyé, et trouvez-moi cinq fusibles. Si vous voyez un homme très grand, ne le perdez pas de vue. Il habite là. Je crois.",
  ],
  torches_trouve: ["Un fusible. Bien.", "Et un de plus. Le crâne, par contre, reposez-le.", "Voilà. Ne me dites pas où il était.", "Encore un. Parlez moins fort."],
  torches_nain: ["Il est face au mur. ... Laissez-le face au mur.", "C'est lui. ... Ne dites rien. ... C'est lui.", "Il était pas plus loin, tout à l'heure ?", "Gardez la lumière dessus. S'il vous plaît."],
  torches_oui: ["La lumière ! ... Et Patrick ? ... Où est Patrick ?", "Ah, ça va mieux. ... Attendez. Il était là. Il était juste là."],
  torches_non: ["Il ne fait pas de mal. ... Il ne lâche pas, c'est tout.", "Bon. Il est derrière vous, maintenant. Ne bougez pas trop, il s'attache."],
  nain_approche: ["J'entends mieux dans le noir.", "Vous avez laissé la porte ouverte. En haut.", "Ne vous dérangez pas. J'avance.", "Il fait chaud, près de vous.", "J'étais là quand vous êtes arrivés.", "Vous respirez fort. J'aime bien.", "Éteignez. On sera mieux.", "Je connais votre chambre."],
  nain_la: ["Voilà. On est bien, là.", "Vous sentez la lessive. La même qu'avant.", "Ne criez pas. Ça les réveille."],

  // --- Ne clignez pas --------------------------------------------------------------------------
  clin: [
    "Je vous présente Patrick. Il ne bouge pas. Tant que vous le regardez. Mais à chaque fois que l'un de vous cligne des yeux... il est plus près. Quarante secondes. Bon courage.",
    "C'est très simple. Vous regardez Patrick. Vous ne clignez pas. Si quelqu'un cligne, il avance. Je ne sais pas ce qu'il fait quand il arrive. Personne n'a pu me raconter.",
  ],
  nain_cligne: ["Ça pique ?", "Cligne. Ça restera entre nous.", "Il y a une poussière. Juste là.", "Moi, je ne cligne jamais. Je ne peux plus.", "Vous êtes fatigués. Fermez.", "J'ai vu une paupière bouger.", "Un des deux va céder. Je sais lequel."],
  clin_go: ["Attention. Grands yeux. ... C'est parti.", "À partir de maintenant, on ne ferme plus rien."],
  clin_oui: ["C'est bon, vous pouvez cligner. ... Il est parti. ... Je n'aime pas quand il est parti.", "Quarante secondes. ... Quelqu'un a entendu la porte ?"],
  clin_non: ["Il est arrivé. ... Il ne dit rien. ... C'est ça, le pire.", "Il voulait vous voir de près. ... C'est fait."],

  // --- Ça dort ---------------------------------------------------------------------------------
  dort: [
    "Chut. Il dort. Je ne sais pas qui c'est, il était dans le lit quand j'ai acheté. Faites ce qui est écrit. En vrai. Et sans un bruit. Quand c'est fait, appuyez.",
    "Moins fort. Quelqu'un dort, là. Vous allez faire des choses toutes simples, en vrai, à côté de lui. Si la barre est pleine, il ouvre les yeux. ... Je préfère quand il les ferme.",
  ],
  dort_oui: ["Il dort toujours. Reculez. Doucement. Ne lui tournez pas le dos.", "Pas un bruit. Vous feriez de très bons cambrioleurs. Ou de très mauvais invités."],
  dort_non: ["Il est réveillé. ... Il a vu vos têtes. Il oublie rarement une tête.", "Bravo. Il a les yeux ouverts. Et moi, maintenant, je fais quoi ?"],

  // --- Le couloir ------------------------------------------------------------------------------
  couloir: [
    "Il y a cinq étages à descendre. L'un marche, l'autre regarde. Le premier couloir est normal : retenez tout. Après, si un détail a changé, demi-tour. Tous les deux. Sinon, avancez. Et n'écoutez pas Patrick.",
    "Un couloir. Regardez-le bien, vous allez le revoir. Rien n'a changé, vous allez au bout. Quelque chose a changé, demi-tour, ensemble. Trois erreurs, et je mets vos noms sur une porte.",
  ],
  couloir_encore: ["On y retourne.", "Encore lui.", "Voilà le couloir. Enfin... je crois."],
  couloir_oui: ["Voilà. On part d'ici. Et on ne regarde pas derrière.", "La sortie. ... Vous l'avez refermée, la porte ?"],
  couloir_non: ["Vous allez rester ici. ... Le petit déjeuner est à sept heures.", "On est perdus. ... Vos noms sont déjà sur la porte."],
  couloir_vu: ["Bien vu. C'était pas normal, ça.", "Demi-tour. Ne courez pas.", "Vous avez l'œil. ... Lui aussi."],
  couloir_calme: ["Rien à signaler. Pour l'instant.", "Pareil. On avance. On ne touche à rien."],
  couloir_rate: ["Regardez mieux. ... Là. ... Voilà.", "Et ça ? Ça, c'était normal, pour vous ?"],
  couloir_peur: ["Non. C'était le même. Vous avez fui un couloir.", "Rien n'avait bougé. ... C'est vous, qui bougez."],
  nain_conseil: ["Avancez.", "C'est pareil. Tout est pareil. Avancez.", "Faites demi-tour. Vite.", "Je n'ai touché à rien.", "Vous vous souvenez de moi ? J'étais là. Ou pas.", "Celui qui regarde ne regarde pas bien.", "Je suis derrière. Mais avancez."],

  // --- Derrière toi ----------------------------------------------------------------------------
  hante: [
    "Regardez-vous dans le téléphone. Il fait sombre. C'est normal. Quelqu'un va venir derrière vous : tournez vite la tête vers lui, et il s'en va. Il paraît que ça marche aussi en vrai.",
    "Chacun son écran. Quelqu'un arrive derrière vous, par un côté. Tournez la tête de ce côté-là, et il recule. Le premier qui se fait toucher trois fois a perdu.",
  ],
  hante_eu: ["Il a touché tes cheveux.", "Trop tard. Il a eu le temps de te sentir.", "Il était là. Il était vraiment là."],
  hante_ok: ["Vu. Il recule.", "Il repart. ... Il n'est pas parti loin."],
  hante_fin: ["C'est fini. Vous pouvez rallumer. ... Il y en a un qui est resté. Ne le cherchez pas.", "Voilà. Ce soir, vous dormirez la lumière allumée. Et c'est très bien."],

  // --- Esprit, es-tu là ? ----------------------------------------------------------------------
  esprit: [
    "Chacun un doigt sur la goutte. Chacun un mot secret, sur son téléphone. Tirez vers vos lettres, dans l'ordre. ... Si ça tire tout seul, c'est qu'il y a quelqu'un. Retenez-le à deux.",
    "Vous avez chacun un mot. Quelqu'un d'autre en a un aussi. Le premier qui l'écrit gagne. ... Ne le laissez pas gagner, lui.",
  ],
  fantome_salut: ["Oui. ... Je suis là.", "Vous n'êtes pas deux, autour de cette table.", "Posez vos doigts. ... Non. À côté des miens.", "Vous avez demandé s'il y avait quelqu'un. ... C'est gentil. D'habitude, personne ne demande."],
  fantome_tire: ["Laissez. J'écris.", "Ce n'est pas votre mot.", "J'ai quelque chose à dire, moi aussi.", "Vos mains sont tièdes.", "Un peu plus loin. ... Voilà.", "Ne forcez pas. On m'a déjà beaucoup forcé.", "Il me manque des lettres. ... Il me manque d'autres choses."],
  fantome_fin: ["C'est un joli mot. ... Je le garde.", "D'habitude, on dit au revoir.", "Vous pouvez éteindre. Moi, ça ne me change rien.", "Je n'ai pas fini ma phrase. ... Ce n'est pas grave. On vous la dira."],
  esprit_fin: ["Personne n'a poussé, hein ? ... Non. Personne. Jamais.", "Il est parti. ... J'ai compté les doigts, sur la planche. Il y en avait trois.", "On range la planche. Face contre la table. C'est une superstition. J'y tiens."],
  esprit_lui: ["Il a fini son mot. ... Je ne l'ai pas lu. J'ai regardé ailleurs, et je vous conseille d'en faire autant.", "Quand il écrit, il faut tenir à deux. Je le dis maintenant. J'aurais dû le dire avant.", "Il avait quelque chose à vous dire. Voilà. C'est dit. On boit."],

  // --- Le hurlement muet -----------------------------------------------------------------------
  hurle: [
    "Il est là, derrière la chaudière. Il faut lui faire peur. Hurlez ! Avec la bouche, les yeux, les sourcils, tout ! Mais sans un bruit : ça l'attire. Et quand c'est lui qui hurle, fermez les yeux.",
    "On va hurler. En silence. Ouvrez tout ce qui s'ouvre. Plus vous êtes affreux, plus il recule. Et quand il ouvre la bouche, vous, vous fermez les yeux. Il ne prend que ceux qui regardent.",
  ],
  hurle_va: ["Plus grand ! Je vois à peine vos plombages !", "Il recule ! Continuez, vous êtes horribles !", "Voilà ! Cette tête-là !"],
  hurle_gare: ["Il inspire ! Fermez les yeux !", "Attention, c'est à lui ! Cachez-vous !"],
  hurle_oui: ["Il est parti. ... Il a laissé ses chaussures. ... Pourquoi il a laissé ses chaussures ?", "Il a eu peur. ... De vous. ... Moi, je les vois tous les soirs, je le comprends."],
  hurle_non: ["Il n'a pas eu peur du tout. Il vous trouve bien. Il veut vous garder.", "Raté. ... Il a votre tête, maintenant. Il va s'en servir."],

  // --- Le sous-sol -----------------------------------------------------------------------------
  sous_noir: ["Ah. ... Les plombs. ... Ils sont au sous-sol. Bon. Je vous accompagnerais bien, mais je n'ai que deux pattes, et j'en utilise une.", "Coupure. ... Le tableau électrique est en bas. Tout en bas. Personne n'en est revenu avec le sourire. Allez-y."],
  sous_regle: [
    "Cinq étages. Trois bougies. Une épreuve ratée, une bougie s'éteint, et vous payez. Et il y a une photo souvenir, comme au grand huit. Vous êtes prévenus.",
    "Vous avez trois bougies. Quand ça se passe mal, j'en souffle une. S'il n'en reste plus... on verra. Enfin non. On ne verra plus.",
  ],
  gps_etage: ["Étage moins un. Effets personnels. Personne n'est venu les réclamer.", "Étage moins deux. Les caves. Ne touchez pas au bocal.", "Étage moins trois. Il n'y a pas de moins trois. ... Bonne visite.", "Étage moins quatre. Chambres. Merci de ne pas réveiller.", "Étage moins cinq. La chaufferie. Il est là. ... Il sait que vous êtes là."],
  gps_monte: ["Rez-de-chaussée. Lumière, chauffage, et problèmes habituels.", "On remonte. Ne laissez rien derrière vous. Ni personne."],
  nain_lift: ["Bonsoir. Vous descendez aussi ?", "J'ai appuyé sur tous les boutons.", "Il n'y a plus beaucoup d'air. ... Je n'en ai pas besoin.", "Vous étiez trois, en montant.", "Ne vous retournez pas.", "On est déjà passés, à cet étage. ... Vous ne vous souvenez pas ?", "Regardez la porte. Pas moi."],
  sous_souffle: ["Une bougie en moins. C'était ma préférée.", "Et on souffle. ... Ce n'était pas moi, cette fois.", "Il fait plus sombre. ... Il aime bien."],
  sous_tient: ["Aucune bougie perdue. Je suis presque vexé.", "Bien. Vous avez encore vos deux bras ? ... Comptez."],
  sous_courant: ["Le disjoncteur ! Baissez le levier ! Ensemble !", "C'est lui ! Le gros levier ! Tous les deux, d'un coup !"],
  sous_oui: ["La lumière est revenue ! ... Vous êtes tout blancs. C'est la peur, ou c'est la cave ?"],
  sous_perdu: ["Plus de bougie. ... Vous êtes là ? ... Il y a quelqu'un ? ... Pourquoi j'ai trois mains dans la mienne ?"],
  maman_sous: ["Marcel ? C'est maman ! J'ai remis le courant, c'était le bouton ! ... Pourquoi vous transpirez ?", "Marcel ! Tu joues encore dans la cave ? Il est minuit ! Et qui est ce grand monsieur, derrière vous ?"],
  nain_fin: ["Merci de m'avoir remonté.", "Vous partez ? ... Je connais l'adresse.", "Dormez. ... Je garde la porte."],
  gps_urssaf: ["Bonsoir. Urssaf. Nous avons remarqué que vous existez.", "Contrôle de routine. Le monsieur de la cave est-il déclaré ?"],
  sous_boutique: ["Et voici la boutique ! Vos photos souvenirs ! ... Mon Dieu.", "On sort par la boutique, comme partout. Regardez-moi ces têtes."],
  sous_photo: ["Celle-ci, je la fais encadrer. Pour la salle d'attente.", "Quatorze euros la photo. Quinze avec le cri.", "Regardez bien l'arrière-plan. ... Non, ne regardez pas."],
} as const;
