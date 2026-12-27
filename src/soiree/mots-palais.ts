// The labyrinth of Astérion: where, what for, under which stupid rule. Never the same evening twice.
export const DECORS = {
  palais: ["Le palais", "Le palais. Des trous partout. Il a refait le parquet lui-même."],
  frigo: ["Le frigo géant", "Le frigo géant. Ça glisse. Et ça sent le reblochon."],
  jardin: ["Le jardin", "Le jardin. Les haies bougent quand on ne les regarde pas. Et aussi quand on les regarde."],
  manoir: ["Le manoir", "Le manoir. Il y a un fantôme. Il est collant. Il veut juste un câlin."],
  metro: ["Le métro", "Le métro. Les portes vous emmènent ailleurs. Comme le vrai."],
  egouts: ["Les égouts", "Les égouts. Suivez le courant. Vous n'avez pas le choix."],
  musee: ["Le musée", "Le musée, la nuit. Il y a un gardien. Il y a une porte. Et il y a une clé."],
  boite: ["La boîte de nuit", "La boîte de nuit. Quand le sol est rouge, on ne bouge plus. Le videur est tatillon."],
  grenier: ["Le grenier", "Le grenier. Des toiles d'araignée. Et mamie, qui veut parler."],
} as const;
export type Decor = keyof typeof DECORS;
/** What is missing, what one calls it, what one does with it; Marcel's word, then his. */
export const COURSES = {
  papier: ["le papier", "Au trône !", "Astérion est sur le trône. Sans papier. C'est une tragédie grecque.", "Triple épaisseur ! Je me sens humain !"],
  cles: ["les clés", "À sa porte !", "Astérion est enfermé dehors. Ses clés sont dedans. Et lui, il est tout nu. Enfin, presque.", "Mes clés ! Merci ! Et maintenant, j'ai perdu la porte."],
  telecommande: ["la télécommande", "Au canapé !", "Astérion a perdu la télécommande. Ça fait six heures qu'il regarde le télé-achat.", "La télécommande ! J'ai commandé quatre barbecues."],
  chargeur: ["le chargeur", "À son téléphone !", "Astérion est à un pour cent de batterie. Un pour cent. Courez.", "Du courant ! Vite ! J'ai une partie en cours !"],
  slip: ["son caleçon", "À la douche !", "Astérion sort de la douche. Son caleçon, lui, est sorti sans prévenir.", "Mon caleçon à cœurs ! Fermez les yeux ! Non, ouvrez ! Non, fermez !"],
  pizza: ["la pizza", "À table !", "La pizza d'Astérion s'est perdue. Quatre fromages. Zéro patience.", "Elle est tiède ! Je pleure ! C'est la plus belle pizza du monde !"],
  doudou: ["son doudou", "Au lit !", "Astérion ne dort pas sans son doudou. Il a trente-quatre ans. On ne juge pas.", "Monsieur Mouton ! Tu m'as manqué ! Éteignez la lumière !"],
  cafe: ["le café", "À la cuisine !", "Il est sept heures du matin dans la tête d'Astérion. Il lui faut un café. Avant qu'il parle.", "Ah. Je vois les couleurs. Bonjour."],
  briquet: ["le briquet", "Aux bougies !", "C'est l'anniversaire d'Astérion. Le gâteau est là. Le briquet, non.", "Joyeux anniversaire moi ! J'ai soufflé ! J'ai aussi soufflé le gâteau."],
  lunettes: ["ses lunettes", "Sur son nez !", "Astérion a perdu ses lunettes. Il fait la conversation à un portemanteau.", "Oh ! C'est vous ! Vous avez vieilli !"],
  croquettes: ["les croquettes", "Au chat !", "Le chat d'Astérion a faim. Et c'est le chat qui commande.", "Minou est content. Minou m'autorise à dormir sur le lit."],
  tirebouchon: ["le tire-bouchon", "À l'apéro !", "L'apéro d'Astérion est bloqué. La bouteille est fermée. Ses amis arrivent. Enfin, son ami.", "Le tire-bouchon ! J'allais essayer avec la corne !"],
} as const;
export type Course = keyof typeof COURSES;
/** On the last floor, there is always something. */
export const LUBIES = {
  miroir: ["Plan à l’envers", "Le plan est imprimé à l'envers. La gauche, c'est la droite. Bon courage à votre couple."],
  tourne: ["Plan retourné", "Le plan est tête en bas. Non, ne retournez pas le téléphone. Il triche aussi."],
  siamois: ["Une moitié chacun", "Plus de plan ! L'un fait gauche et droite. L'autre fait haut et bas. Vous êtes siamois."],
  somnambule: ["Il marche tout seul", "Attention, somnambule ! Il marche tout seul. Vous ne faites que tourner."],
  boussole: ["Juste une boussole", "Le plan a pris l'eau. Il reste une boussole. Et votre sixième sens."],
  meugle: ["Interdit de parler", "Pour guider, interdit de parler. Vous pouvez meugler. Un meuh à gauche, deux meuh à droite. Débrouillez-vous."],
  relais: ["On échange !", "Au gong, on échange. Le plan devient les jambes. Les jambes deviennent le plan. Ne pleurez pas."],
} as const;
export type Lubie = keyof typeof LUBIES;
export const MAMIE = ["Tu as mangé ?", "Mets un pull.", "Tu te souviens de Gisèle ?", "Je te fais un petit sac ?", "Et le travail ?", "Tu as minci. Non ?", "C’est qui, sur la photo ?", "Reprends du gratin.", "De mon temps, le mur était là.", "Vous dormez dans la même chambre ?"];
export const DIT_PALAIS = {
  palais_etage: ["Et ce n'est pas fini. Il y a un étage.", "Vous l'avez ! Maintenant, l'escalier l'a avalée. On monte.", "Bravo. C'était la partie facile.", "Deuxième étage. Lingerie, Minotaures, désespoir."],
  palais_fantome: ["Il est derrière ! Il est derrière !", "Oh, il vous aime bien !", "Bouh ! Pardon. Réflexe."],
  palais_perdu: ["On vous retrouvera au printemps.", "Le labyrinthe : un. Votre couple : zéro.", "Même le plan est déçu."],
  mino_attend: ["C'est long !", "Je compte jusqu'à dix ! ... Dix !", "Vous êtes où ? Moi aussi ?", "J'entends des pas ! Ou c'est mon ventre !", "Prenez votre temps ! Non ! Ne le prenez pas !"],
};
export const TROUVAILLES = { lampe: "Tout est allumé !", sablier: "+ 12 secondes", sifflet: "Plus personne ne bouge", pioche: "Le prochain mur casse", cadeau: "Marcel paiera double" } as const;
export type Trouvaille = keyof typeof TROUVAILLES;
/** Who lives there. */
export type Habitant = "mamie" | "souris" | "mouton" | "facteur" | "double" | "fantome" | "gardien";
