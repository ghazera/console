// What is whispered by the watchman, by the one who calls, and by Marcel, who would rather not look.

export const DIT_NUIT = {
  // --- La traversée ----------------------------------------------------------------------------
  dort: [
    "Il ne voit rien. Il entend tout. Vos deux téléphones écoutent pour lui. Traversez la maison, sortez par la porte. Et surtout... non. Rien. Chut.",
    "Un monsieur habite ici. Il a perdu ses yeux, il a gardé ses oreilles. Traversez chez lui sans un bruit. S'il tourne la tête vers vous, vous êtes déjà en retard.",
    "Je parle maintenant, parce qu'après, je ne parle plus. Il vous entend respirer. Faites ce qui est écrit, et sortez.",
  ],
  dort_oui: ["Vous êtes dehors. ... Il est à la fenêtre. Il vous écoute partir.", "Voilà. Refermez doucement. ... Il a gardé une chaussette.", "Sortis. ... Moi je serais mort au salon."],
  dort_non: ["Il vous a trouvés. ... Il touche les visages, il paraît. Pour se souvenir.", "C'est fini. ... Quelqu'un a respiré comme un phoque. Je ne donnerai pas de nom.", "Il vous tient. ... Il est content, il a de la visite."],

  // --- Derrière toi ----------------------------------------------------------------------------
  hante: [
    "Regardez-vous dans le téléphone. Ils sont quatre. Il y en a un qu'on regarde, une qu'on ne regarde pas, un devant qui on ne bouge plus, et un qu'on évite. Je vous laisse découvrir l'ordre.",
    "Quelqu'un va venir derrière vous. Puis quelqu'un d'autre. Ils n'aiment pas les mêmes choses. Lisez vite. Trois bougies chacun.",
  ],
  hante_eu: ["Il a touché tes cheveux.", "Trop tard. Il a eu le temps de te sentir.", "Il était là. Il était vraiment là.", "Ça, c'était pour les photos."],
  hante_ok: ["Vu. Il recule.", "Il repart. ... Il n'est pas parti loin.", "Bien. Au suivant.", "Voilà. Il va voir l'autre."],
  hante_cables: ["Quelqu'un a mélangé les câbles. ... Vous voyez l'autre. Prévenez-vous !", "Les écrans sont inversés ! Parlez-vous ! Vite !"],
  hante_fin: ["C'est fini. Vous pouvez rallumer. ... Il y en a un qui est resté. Ne le cherchez pas.", "Voilà. Ce soir, vous dormirez la lumière allumée. Et c'est très bien."],

  // --- Les caméras -----------------------------------------------------------------------------
  guet: [
    "Vous êtes veilleurs de nuit. Six caméras, une maison vide. Regardez bien comment c'est rangé. Après minuit, des choses changent. Vous les signalez, et elles se remettent. Si vous en laissez trop... on ne sait pas. Le dernier veilleur n'a pas laissé de mot.",
    "Une maison, six caméras, personne dedans. Retenez tout : les portes, les meubles, les lampes. Dès qu'un détail change, trouvez ce que c'est. Jusqu'à six heures.",
  ],
  guet_tard: ["Trois heures. ... À partir de maintenant, ce n'est plus seulement les meubles.", "Il est trois heures. ... Il paraît que c'est l'heure où on compte les gens."],
  guet_oui: ["Six heures. ... Vous pouvez rentrer. ... La sept, je l'avais débranchée.", "C'est le matin. ... Ne vous retournez pas tout de suite. Laissez-lui le temps de partir."],
  guet_non: ["Vous avez laissé faire. ... La maison ne ressemble plus à rien. Lui, il s'y plaît.", "Trop de choses ont bougé. ... À la fin, c'est vous qui n'étiez plus à votre place."],

  // --- Allô ? ----------------------------------------------------------------------------------
  allo: [
    "Quelqu'un appelle. Un de vous écoute, le téléphone à l'oreille, et répète. L'autre a le plan, et un seul verrou. Il va vous dire où il est. Il est poli.",
    "Le téléphone sonne. Ça vient de la maison. L'un écoute, l'autre ferme la bonne porte. Il en a quatre. Vous avez un verrou.",
  ],
  allo_oui: ["Il a raccroché. ... Il a dit bonne nuit. Avec vos prénoms.", "Plus personne au bout du fil. ... Vérifiez les fenêtres."],
  allo_non: ["Il est entré. ... Il tient encore le téléphone. Il ne sait pas quoi dire, en vrai.", "Voilà. Il est là. ... Il est plus petit que sa voix. ... Non. Il se redresse."],
  nain_allo_salut: ["Allô ? ... Ne raccrochez pas. ... Je suis déjà dans la maison.", "C'est moi. ... Vous ne me connaissez pas. ... Je vois vos chaussures.", "Bonsoir. ... Je voulais savoir si c'était fermé.", "Ne parlez pas. ... Je vous entends déjà respirer."],
  nain_allo_ferme: ["C'est fermé. ... J'ai le temps.", "Ah. ... Vous écoutez bien.", "Tant pis. ... Il y a d'autres portes."],
  nain_allo_ouvert: ["Merci. ... C'était ouvert.", "Vous aviez l'air surpris.", "J'ai essuyé mes pieds."],
  nain_allo_horloge: ["J'entends une horloge. ... Elle retarde.", "Tic. ... Tac. ... C'est tout près de moi."],
  nain_allo_gaz: ["Ça sent le gaz. ... Un petit peu.", "J'ai la main sur la gazinière. Elle est encore tiède."],
  nain_allo_bain: ["La baignoire est pleine. ... Quelqu'un l'a fait couler.", "Je suis dans la baignoire. Tout habillé."],
  nain_allo_lit: ["Je suis assis sur le lit. ... Il est encore chaud.", "Je suis sous le lit. ... Il y a de la place."],
  nain_allo_manteaux: ["Je suis derrière les manteaux. ... J'ai mis le vôtre.", "Il y a des manteaux. ... Je compte les manches."],
  nain_allo_piano: ["Il y a un piano. ... J'ai peur qu'on m'entende.", "J'ai le doigt sur une touche du piano. ... J'attends."],
  nain_allo_fenetre: ["Je regarde par la fenêtre. ... Il y a quelqu'un dehors. ... Il me ressemble.", "J'ai soufflé sur la fenêtre. J'ai écrit vos noms."],
  nain_allo_miroir: ["Il y a un miroir. ... Je n'y suis pas.", "Je me regarde dans le miroir. ... Il cligne avant moi."],
  nain_allo_carrelage: ["J'ai enlevé mes chaussures. ... Le carrelage est froid.", "Mes ongles glissent sur le carrelage."],
  nain_allo_frigo: ["Le frigo fait du bruit. ... Ça couvre le mien.", "J'ai ouvert le frigo. ... Il ne vous reste plus grand-chose."],
  nain_allo_poupees: ["Il y a des poupées. ... Elles m'ont fait une place.", "Les poupées regardent toutes la porte. ... La vôtre."],
  nain_allo_livres: ["Il y a beaucoup de livres. ... Il en manque un. ... Je l'ai.", "Je suis entre les livres et le mur. ... Je suis très mince."],
  nain_allo_lessive: ["Ça sent la lessive. ... J'ai mis mon visage dedans.", "Le linge est encore mouillé. ... Il sent vous."],
  nain_allo_bougies: ["J'ai soufflé les bougies. ... Toutes sauf une.", "Il y a des bougies. ... Personne ne les a allumées."],
  nain_allo_tapis: ["Je marche sur un tapis. ... Vous ne m'entendrez pas venir.", "Il y a une bosse, sous le tapis. ... C'est moi."],

  // --- Le noir ---------------------------------------------------------------------------------
  flash: [
    "Plus de lumière du tout. L'un de vous a un flash. L'autre a les jambes, et une bougie. La flamme se couche à l'opposé de la sortie. Allez contre elle. Sauf s'il y est déjà.",
    "Il fait noir. Il bouge dans le noir. Écoutez-le, éclairez un coup, et décidez. Chaque éclair lui montre aussi où vous êtes.",
  ],
  flash_oui: ["Dehors. ... Regardez vos photos, demain. Pas ce soir.", "La sortie. ... Il était derrière vous depuis la troisième porte."],
  flash_non: ["Il vous a pris par la main. ... Vous pensiez que c'était l'autre.", "Plus de bougie, plus de flash. ... Il connaît le chemin. Suivez-le."],
} as const;
