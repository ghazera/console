// The house at the end of the road: what is said through the door, and what the radio says about it.
// Nobody jokes in here. Nobody in here exists, either.

export const GENS = ["nadia", "moussa", "armand", "solene", "linh", "yvon", "odette", "ferrand", "ingrid", "bruno"] as const;
export type Gens = (typeof GENS)[number];
/** What may be wrong, and where. */
export const MARQUES = {
  yeux_rouges: "Les yeux injectés de sang", yeux_laiteux: "Un voile blanc sur les yeux", yeux_derive: "Un œil qui regarde ailleurs", yeux_vides: "Les yeux entièrement noirs",
  dents_neuves: "Des dents trop blanches, toutes pareilles", dents_noires: "Les dents noires", dents_trop: "Trop de dents",
  mains_lisses: "Les mains lisses comme de la cire", mains_ridees: "Les mains blanches et fripées", mains_terre: "De la terre sous les ongles", mains_doigt: "Les doigts trop longs",
  souffle_rien: "Pas de buée quand ils soufflent", coeur_lent: "Le cœur beaucoup trop lent", coeur_double: "Deux cœurs", coeur_rien: "Pas de cœur",
  recit_faux: "Ils se trompent sur leur propre vie", face_miroir: "La cicatrice du mauvais côté",
} as const;
export type Marque = keyof typeof MARQUES;
export type Cle = "salut" | "yeux" | "dents" | "mains" | "souffle" | "coeur" | "recit" | "erreur" | "esquive" | "presse" | "merci" | "refus" | "siffle" | "table" | "perdu" | "appel";
interface Personne {
  nom: string;
  age: number;
  metier: string;
  vu: string;
  /** Written in the register, when there is one to look for. */
  cicatrice?: string;
  dit: Record<Cle, string[]>;
  /** What is wrong with them, and why it is nothing. */
  excuse: Partial<Record<Marque, string>>;
}
export const PERSONNES: Record<Gens, Personne> = {
  nadia: {
    nom: "Nadia", age: 27, metier: "infirmière", vu: "à la gare de triage, jeudi",
    cicatrice: "à la lèvre",
    dit: {
      salut: ["Bonsoir. J'ai vu la lumière. J'ai marché depuis la gare. Je ne sens plus mes pieds.", "Excusez-moi. L'hôpital a fermé les portes. On nous a dit de rentrer chez nous. Je n'y arrive pas.", "Ne dites pas mon nom trop fort. Il y a quelqu'un, dehors, qui le répète."],
      yeux: ["Mes yeux ? Allez-y. Ne m'éblouissez pas."], dents: ["D'accord. Voilà."], mains: ["Mes mains. Elles tremblent, c'est normal."], souffle: ["Je souffle. Voilà."], coeur: ["Mettez l'oreille contre la porte. Je ne bouge pas."],
      recit: ["Nadia. Je suis infirmière, de nuit. J'ai attendu un train, jeudi. Il n'est pas passé."], erreur: ["Nadia. Je suis... je tiens la boulangerie. Avec ma sœur. Depuis toujours."],
      esquive: ["Pourquoi vous me demandez ça ?", "C'est rien. C'est la lumière."], presse: ["S'il vous plaît. Je l'entends sur le gravier.", "Vous parlez de moi, derrière la porte ?"],
      merci: ["Merci. Fermez. Fermez vite."], refus: ["Je comprends. J'aurais fait pareil. Bonne nuit."], siffle: ["Je connais vos deux prénoms. Je reviendrai avec."],
      table: ["Quelqu'un a marché, cette nuit. Ce n'était pas moi.", "J'ai compté les tasses, hier soir. Il y en avait une de moins."], perdu: ["J'ai soigné des gens toute ma vie. Regardez-moi au moins partir."],
      appel: ["Allô ? C'est Nadia. Je suis toujours à la gare. Je n'ai pas bougé d'ici. Qui est chez vous ?"],
    },
    excuse: { yeux_rouges: "Trois gardes de suite. Vous auriez les mêmes.", mains_ridees: "On se lave les mains cent fois par jour, à l'hôpital.", dents_noires: "C'est la réglisse. Je n'ai mangé que ça depuis jeudi.", coeur_lent: "J'ai pris quelque chose pour me calmer. Je sais doser." },
  },
  moussa: {
    nom: "Moussa", age: 24, metier: "livreur", vu: "sur la départementale, vendredi",
    cicatrice: "au front",
    dit: {
      salut: ["Désolé, il est tard. Mon scooter est dans le fossé. Y a quelqu'un qui marche derrière moi. Il court pas. Il marche.", "Bonsoir. J'ai une commande pour cette adresse. Elle date de mardi. Je crois que vous n'avez rien commandé.", "Éteignez la lampe du perron, s'il vous plaît. Il voit mieux avec."],
      yeux: ["Vas-y. Mais faites vite, je veux garder un œil sur la route."], dents: ["Mes dents ? OK. Voilà."], mains: ["J'enlève mes gants. Tenez."], souffle: ["Comme ça ?"], coeur: ["Il tape fort. J'ai couru."],
      recit: ["Moussa. Je livre. Vendredi j'étais sur la départementale, et la route a continué plus longtemps que d'habitude."], erreur: ["Moussa. Je suis maître-nageur. À la piscine. J'aime bien quand il n'y a personne."],
      esquive: ["Vous me regardez bizarre.", "Je sais pas quoi vous dire."], presse: ["Il s'est arrêté. Juste là, à la barrière.", "Je vais pas pouvoir rester là longtemps."],
      merci: ["Merci. Vraiment. Je dormirai par terre."], refus: ["OK. Je vais courir, alors. Laissez la lumière un petit peu."], siffle: ["Il n'y avait personne derrière moi. Il n'y a jamais eu personne."],
      table: ["J'ai mis une chaise contre ma porte. Ce matin, elle était rangée.", "Y en a un qui respire pas quand il dort. Je l'ai entendu ne pas respirer."], perdu: ["J'ai rien fait. Regardez ma tête. J'ai rien fait."],
      appel: ["Allô ? C'est Moussa. Je suis à l'hôpital, là. Depuis vendredi. Pourquoi vous me demandez si j'ai bien dormi ?"],
    },
    excuse: { mains_terre: "J'ai essayé de sortir le scooter. À la main.", yeux_rouges: "Quatorze heures de route. Et j'ai pleuré, un peu.", coeur_double: "J'ai mon téléphone dans la poche. Il vibre. Il vibre sans arrêt.", dents_neuves: "J'ai pris un guidon dans la bouche, à seize ans. Elles sont fausses." },
  },
  armand: {
    nom: "Armand", age: 78, metier: "notaire à la retraite", vu: "dans son jardin, dimanche",
    cicatrice: "à la joue",
    dit: {
      salut: ["Chers voisins, bonsoir. Armand, du bout du chemin. Ma chaudière a rendu l'âme. J'apporte une bouteille.", "Je me permets d'insister. J'ai frappé à toutes les portes. Il n'y a plus que la vôtre qui répond.", "Vous avez refait la porte. Elle était verte, avant. Je m'en souviens très bien, j'y ai frappé souvent."],
      yeux: ["Mes yeux ? Quelle attention."], dents: ["Voilà. Elles me ruinent."], mains: ["Mes mains. Elles ont signé la moitié du village."], souffle: ["Je souffle. Ce n'est plus ce que c'était."], coeur: ["Écoutez, écoutez. Il fait ce qu'il peut."],
      recit: ["Armand. Notaire, quarante ans. J'ai rédigé l'acte de cette maison. Il y manque une pièce, d'ailleurs."], erreur: ["Armand. J'étais dans la marine. Trente ans sans voir la terre. Quel plaisir, la terre."],
      esquive: ["Allons. Entre voisins.", "À mon âge, on n'explique plus."], presse: ["La bouteille se réchauffe, mes amis.", "Je ne voudrais pas avoir à demander autrement."],
      merci: ["Vous êtes des anges. Où est-ce que je m'assois ?"], refus: ["Je laisse la bouteille devant la porte. Elle est bonne. Au revoir."], siffle: ["Un acte, ça se signe à deux. Vous signerez."],
      table: ["J'ai très bien dormi. Vous aussi, je vous ai regardés.", "Il y avait un couvert de trop. J'ai pris la liberté de l'enlever."], perdu: ["Laissez-moi au moins mon manteau. C'est ma femme qui l'avait choisi."],
      appel: ["Allô ? C'est Armand, le voisin. Je vois votre lumière de chez moi. Vous avez du monde ? Il y a un homme à votre fenêtre, il me fait signe."],
    },
    excuse: { dents_neuves: "Un dentier. Onze cents euros. Je ne souris plus gratuitement.", yeux_laiteux: "La cataracte. On m'opère en mars. Enfin, on devait.", coeur_double: "J'ai une pile, là. Elle a sa propre idée du rythme.", mains_terre: "Je plantais des bulbes. Avant." },
  },
  solene: {
    nom: "Solène", age: 20, metier: "étudiante", vu: "dans une voiture grise, samedi",
    cicatrice: "au menton",
    dit: {
      salut: ["Il y a quelqu'un ? J'étais avec mes amis, dans la voiture. Ils sont sortis voir. J'ai compté jusqu'à mille.", "S'il vous plaît. Je ne ferai pas de bruit. Je peux rester dans l'entrée. Je peux rester debout.", "J'ai déjà frappé, tout à l'heure. C'est vous qui m'avez dit de revenir. Non ?"],
      yeux: ["Comme ça ? Vous me faites peur."], dents: ["Mes dents. Pourquoi mes dents ?"], mains: ["Elles sont gelées. Regardez."], souffle: ["D'accord. Je souffle."], coeur: ["Vous l'entendez ? Moi je n'entends que ça."],
      recit: ["Solène. J'ai vingt ans. Je suis en histoire de l'art. On rentrait d'un anniversaire, samedi."], erreur: ["Solène. J'ai... je ne sais plus. J'ai trois enfants. Ils sont très sages."],
      esquive: ["Je ne sais pas. Je ne sais pas, d'accord ?", "Arrêtez avec la lampe."], presse: ["Ils m'appellent. Mais ce ne sont pas leurs voix.", "Je recompte. Un. Deux. Trois."],
      merci: ["Merci. Merci. Je peux garder mes chaussures ?"], refus: ["Je vais retourner dans la voiture. Si quelqu'un me cherche, je suis dans la voiture."], siffle: ["Mille."],
      table: ["J'ai entendu quelqu'un compter, cette nuit. Dans le mur.", "Hier il s'est assis à gauche. Ce matin il mange de l'autre main."], perdu: ["Il fait encore nuit. Vous aviez dit jusqu'au jour."],
      appel: ["Allô ? C'est Solène. On est rentrés, tout va bien. Maman demande qui a répondu avec ma voix."],
    },
    excuse: { yeux_rouges: "J'ai pleuré pendant mille secondes.", mains_terre: "Je suis tombée. J'ai couru sans regarder.", yeux_derive: "J'ai un œil paresseux depuis toute petite. On se moquait assez à l'école.", coeur_double: "Il va trop vite. Il se marche dessus." },
  },
  linh: {
    nom: "Linh", age: 41, metier: "professeure de piano", vu: "chez une élève, mercredi",
    cicatrice: "au sourcil",
    dit: {
      salut: ["Bonsoir. Votre portail était ouvert. Je l'ai refermé.", "Je donnais un cours, à côté. La petite n'est jamais venue. J'ai joué quand même.", "Il y a un piano dans votre cave. Je l'ai entendu depuis la route. Vous ne le saviez pas ?"],
      yeux: ["Si vous voulez."], dents: ["Voilà."], mains: ["Faites attention. Ce sont mes mains."], souffle: ["Une mesure. Deux mesures."], coeur: ["Soixante à la noire. Vérifiez."],
      recit: ["Linh. J'enseigne le piano. Mercredi j'étais chez une élève. Sa mère m'a dit : quelle élève ?"], erreur: ["Linh. Je conduis des poids lourds. J'aime la nuit. Je ne sais pas lire la musique."],
      esquive: ["Ce n'est pas la bonne question.", "Vous tremblez. Pas moi."], presse: ["Je peux attendre. C'est vous qui ne pouvez pas.", "Quelqu'un joue. Écoutez."],
      merci: ["Merci. Je ne toucherai à rien."], refus: ["C'est une décision. Je la respecte."], siffle: ["Je suis déjà entrée une fois. Vous dormiez."],
      table: ["On a joué du piano, cette nuit. Il n'y a pas de piano.", "Le monsieur à côté de moi ne mange pas. Il déplace."], perdu: ["Vous vous trompez. Ce n'est pas grave. Ça le sera."],
      appel: ["Allô ? Ici Linh. Je suis en répétition, à la ville. Je vous entends mal, il y a du piano derrière vous."],
    },
    excuse: { mains_lisses: "Des brûlures, enfant. La peau est revenue sans les lignes.", coeur_lent: "Je respire lentement. C'est mon métier.", yeux_derive: "Je lis deux portées à la fois. C'est resté.", dents_trop: "Elles ont poussé en double. Dans la famille, on ne rit pas beaucoup." },
  },
  yvon: {
    nom: "Yvon", age: 62, metier: "pêcheur", vu: "au port, lundi",
    cicatrice: "au sourcil",
    dit: {
      salut: ["Ouvrez. Je suis trempé. Yvon, le bateau bleu. Vous l'avez déjà vu.", "Le bateau est rentré. Moi j'étais à terre. Il est rentré tout seul, avec mes bottes dedans.", "J'ai besoin d'une chaise et d'un truc chaud. Et fermez bien derrière moi. Hein. Fermez bien."],
      yeux: ["Regardez donc."], dents: ["Pas de quoi pavoiser."], mains: ["Elles sentent le poisson. Tenez."], souffle: ["Pfff. Voilà."], coeur: ["Il est là. Aux dernières nouvelles."],
      recit: ["Yvon. Pêcheur, comme mon père. Lundi j'étais au port. J'y ai vu mon père."], erreur: ["Yvon. J'ai jamais vu la mer. Je suis de la montagne, moi. Je sais pas nager."],
      esquive: ["Et alors ?", "J'ai une gueule qui te revient pas ?"], presse: ["Ça monte. Je sais pas quoi. Mais ça monte.", "Bon. Vous vous décidez ?"],
      merci: ["Bien. Tirez le verrou. Les deux."], refus: ["Vous avez raison. Moi non plus, je m'ouvrirais pas."], siffle: ["On était quatorze, sur ce bateau. On est tous devant."],
      table: ["Y a de l'eau dans l'escalier. De l'eau salée.", "Il s'est levé à trois heures. Il est resté debout. Jusqu'au matin."], perdu: ["J'ai connu pire patron que la nuit. Allez."],
      appel: ["Allô ? Yvon. Je suis en mer. On capte mal. Dites à celui qui est chez vous de me rendre mon manteau."],
    },
    excuse: { mains_ridees: "Six heures dans l'eau. Vous voulez y mettre les vôtres ?", yeux_rouges: "Le sel.", dents_noires: "Quarante ans de tabac à chiquer.", mains_terre: "C'est du goudron. Ça part plus." },
  },
  odette: {
    nom: "Odette", age: 86, metier: "retraitée", vu: "à la maison de repos, mardi",
    dit: {
      salut: ["C'est toi, Michel ? Non. Pardon. Je cherche ma maison. Elle était là.", "J'ai habité ici, vous savez. Il y avait un pommier. On y accrochait la balançoire. On y accrochait tout.", "Je suis fatiguée. Vous me laissez m'asseoir ? Je connais le chemin de la cuisine."],
      yeux: ["Ils ont beaucoup vu, les pauvres."], dents: ["Oh. Je ne sais plus où je les ai mises."], mains: ["Tenez-les un peu. Elles ont froid."], souffle: ["Comme pour les bougies ?"], coeur: ["Il est là. Il s'arrête un peu, et il revient."],
      recit: ["Odette. J'ai quatre-vingt-six ans. Mardi, je suis partie de la maison de repos. Personne ne m'a retenue."], erreur: ["Odette. J'ai trente ans. Michel rentre ce soir. Il faut que je mette la table."],
      esquive: ["Vous dites, mon petit ?", "On ne demande pas ça à une dame."], presse: ["Je vais m'asseoir par terre, alors.", "Il y a une clé sous la troisième marche. Vous le saviez ?"],
      merci: ["Ça n'a pas changé. Ça sent pareil."], refus: ["Ce n'est pas grave. Je vais attendre sous le pommier."], siffle: ["Michel est encore dans la cave. Descendez-lui quelque chose."],
      table: ["Michel est passé me voir, cette nuit. Il avait un autre visage.", "Il manque quelqu'un, je crois. Il manque toujours quelqu'un."], perdu: ["Je connais la route. Je l'ai déjà faite. Mettez une bougie à la fenêtre."],
      appel: ["Allô ? C'est la maison de repos ? Non, c'est moi qui appelle. C'est Odette. Je suis dans ma chambre. Il y a une dame, chez vous, qui porte mon gilet."],
    },
    excuse: { yeux_laiteux: "Le docteur dit que c'est l'âge. Je vois surtout ceux qui ne sont plus là.", coeur_lent: "Il prend son temps. Il a tout son temps.", mains_ridees: "Ah, ça. Ça vous arrivera.", mains_terre: "J'ai voulu voir si le pommier avait des racines." },
  },
  ferrand: {
    nom: "Ferrand", age: 45, metier: "adjudant de gendarmerie", vu: "au barrage, samedi",
    cicatrice: "à la mâchoire",
    dit: {
      salut: ["Gendarmerie. Adjudant Ferrand. Mon véhicule est en panne et ma radio ne répond plus. Ouvrez.", "Je dois vérifier votre maison. C'est la procédure. Ne me demandez pas laquelle.", "On est partis à six sur le barrage. Il me faut un téléphone. Il me faut une porte fermée."],
      yeux: ["Faites. C'est ce que je ferais."], dents: ["Sérieusement ? Très bien."], mains: ["Mains en évidence. Je connais."], souffle: ["J'ai déjà soufflé pour moins que ça."], coeur: ["Vous avez dix secondes."],
      recit: ["Ferrand. Vingt ans de service. Samedi, je tenais le barrage. On n'a laissé passer personne. Personne n'est venu."], erreur: ["Ferrand. Je suis instituteur. J'ai une classe de trente. Ils sont tous là, derrière moi."],
      esquive: ["C'est moi qui pose les questions.", "Ne vous occupez pas de ça."], presse: ["Il me reste deux cartouches. Je ne vous dis pas pour qui.", "Dernière sommation. S'il vous plaît."],
      merci: ["Reçu. Éloignez-vous des fenêtres."], refus: ["C'est exactement ce qu'on dit aux gens de faire. Bravo. Bon courage."], siffle: ["Nous sommes six. Nous sommes toujours six."],
      table: ["J'ai fait une ronde. Un des lits est froid. Il n'a pas servi.", "Personne ne sort. Personne n'entre. On est un de moins, c'est tout ce que je constate."], perdu: ["Je signe où ? Non. Laissez. Je connais la sortie."],
      appel: ["Ici l'adjudant Ferrand, au poste. On nous signale un homme en uniforme dans le secteur. Il n'est pas de chez nous. N'ouvrez pas."],
    },
    excuse: { yeux_rouges: "Gaz lacrymogène. Le nôtre. Le vent a tourné.", dents_neuves: "Une intervention. Un cendrier. La mutuelle a été correcte.", mains_terre: "On a creusé. Ne me demandez pas quoi.", coeur_lent: "Je cours vingt kilomètres par semaine." },
  },
  ingrid: {
    nom: "Ingrid", age: 38, metier: "géologue", vu: "à la station du plateau, vendredi",
    cicatrice: "à la joue",
    dit: {
      salut: ["Bonsoir. Je suis Ingrid, de la station. Mes appareils ont enregistré quelque chose. Ça frappe. À intervalles réguliers.", "J'ai marché onze kilomètres. J'ai vu neuf maisons allumées. Vous êtes les seuls à avoir une ombre.", "Ne laissez personne entrer après moi. Je suis sérieuse. Même si c'est moi."],
      yeux: ["Bien. Vous êtes méthodiques."], dents: ["Bonne idée. Regardez."], mains: ["Les deux ? Les deux."], souffle: ["Il fait moins quatre. Vous devriez voir quelque chose."], coeur: ["Comptez sur dix secondes. Multipliez par six."],
      recit: ["Ingrid. Géologue. J'étais à la station, vendredi. Le sol a bougé de quatre centimètres. Vers le haut."], erreur: ["Ingrid. Je suis fleuriste. En ville. La terre, je ne l'ai jamais regardée de près."],
      esquive: ["Je n'ai pas d'explication. Notez-le.", "C'est une donnée, pas une réponse."], presse: ["Ça se rapproche. Toutes les onze secondes.", "Décidez avec ce que vous avez. On n'a jamais tout."],
      merci: ["Merci. Ne me tournez pas le dos, par principe."], refus: ["C'est rationnel. Je vous en veux quand même."], siffle: ["Onze secondes. Comptez, maintenant."],
      table: ["J'ai mesuré la maison. Le couloir a pris trente centimètres.", "Statistiquement, l'un de nous ment. Je ne dis pas ça pour l'ambiance."], perdu: ["Vous avez raisonné. Mal. Mais vous avez raisonné."],
      appel: ["Ici la station du plateau. Ingrid. Je n'ai pas quitté mon poste. Mes capteurs disent que vous êtes un de plus que vous ne croyez."],
    },
    excuse: { mains_terre: "Géologue. C'est ma carte de visite.", yeux_laiteux: "Des lentilles. Contre la neige.", mains_lisses: "L'acide. Au laboratoire. Je n'ai plus d'empreintes, c'est pratique.", dents_neuves: "Une chute, à vingt ans. Une paroi. Très bon dentiste." },
  },
  bruno: {
    nom: "Bruno", age: 35, metier: "chauffeur routier", vu: "à la station-service, dimanche",
    cicatrice: "au front",
    dit: {
      salut: ["Oh. Y a du monde ? Mon camion est en travers, là-bas. J'ai heurté quelque chose. Je suis descendu, y avait rien.", "Je vais pas vous faire peur. Je suis costaud, c'est tout. J'ai juste pas envie d'être seul.", "Faut m'ouvrir. J'ai mis ma remorque devant la route. Rien passe plus. Je crois que rien passe plus."],
      yeux: ["Hé, doucement. Voilà."], dents: ["J'ai mangé un sandwich, je préviens."], mains: ["Ouais. Elles sont grosses."], souffle: ["Haaa. Ça va ?"], coeur: ["Il est gros aussi, il paraît."],
      recit: ["Bruno. Je fais la route, le frigo, surtout. Dimanche, j'ai fait le plein. Y avait personne à la caisse. La caisse a dit merci."], erreur: ["Bruno. Je suis coiffeur. Pour dames. J'ai jamais eu le permis."],
      esquive: ["Quoi ? Qu'est-ce que j'ai ?", "Bah. Je suis comme ça."], presse: ["Je tape pas fort exprès. Je pourrais.", "J'ai entendu ma radio s'allumer. Dans le camion. Y a personne dans le camion."],
      merci: ["Merci. Je prends le coin. Je prends pas de place."], refus: ["Bon. Je vais dormir dans la cabine. Je fermerai de l'intérieur."], siffle: ["Ce que j'ai heurté, c'était moi."],
      table: ["J'ai pas dormi. Y en a un qui souriait dans le noir.", "Il reste du café pour cinq. On est combien ?"], perdu: ["Ah ouais. D'accord. Moi j'aurais fait confiance à moi."],
      appel: ["Allô ? Bruno, du trente-huit tonnes. Je suis à la frontière, moi. Vous dites que je dors dans votre canapé ?"],
    },
    excuse: { dents_noires: "Le café. Dix-sept par jour.", mains_terre: "J'ai changé une roue dans le noir. Et c'était pas la bonne.", yeux_derive: "Un airbag. En deux mille dix-neuf. Il a jamais repris sa place.", coeur_lent: "Le docteur dit qu'il est trop gros. Alors il fait des pauses." },
  },
};
/** What the radio knows, or thinks it knows. */
const SIGNES: Record<Marque, string> = {
  yeux_rouges: "Regardez leurs yeux. Le blanc est rouge.", yeux_laiteux: "Regardez leurs yeux. Il y a un voile blanc.", yeux_derive: "Leurs deux yeux ne regardent pas la même chose. L'un des deux vous regarde.", yeux_vides: "Leurs yeux sont noirs. Entièrement. Ne les regardez pas longtemps.",
  dents_neuves: "Leurs dents sont trop blanches, et toutes pareilles. Elles n'ont jamais servi.", dents_noires: "Leurs dents sont noires, jusqu'à la gencive.", dents_trop: "Ils ont trop de dents. Prenez le temps de compter.",
  mains_lisses: "Leurs mains sont lisses, comme de la cire. Personne n'y a jamais rien écrit.", mains_ridees: "Leurs mains sont blanches et fripées, comme restées longtemps dans l'eau.", mains_terre: "Ils ont de la terre sous les ongles. Ils viennent d'en dessous.", mains_doigt: "Leurs doigts sont trop longs. Demandez à voir la main ouverte.",
  souffle_rien: "Faites-les souffler sur le judas. Chez eux, la vitre reste claire.", coeur_lent: "Écoutez leur cœur. Il bat, mais beaucoup trop lentement.", coeur_double: "Écoutez leur cœur. S'il y en a deux, n'ouvrez pas.", coeur_rien: "Écoutez leur cœur. S'il n'y a rien, n'insistez pas.",
  recit_faux: "Ils se trompent sur leur propre vie. Faites-les parler, et vérifiez dans le registre.", face_miroir: "Leurs cicatrices sont du mauvais côté. Ils n'ont vu ce visage que dans un miroir.",
};
const ERREURS: Partial<Record<Marque, string>> = {
  yeux_rouges: "Nous avions parlé d'yeux rouges. C'était une erreur. Ce sont des gens qui ont pleuré.", yeux_laiteux: "Oubliez le voile sur les yeux. C'est une maladie. Elle est humaine.", yeux_derive: "Un œil qui part de côté ne prouve rien. Nous présentons nos excuses aux familles.",
  dents_neuves: "Les dents blanches, c'était une erreur. Il s'agissait d'un dentier.", dents_noires: "Les dents noires ne veulent rien dire. Nous l'avons appris trop tard.", dents_trop: "Pour les dents en trop, nous nous étions trompés de fichier.",
  mains_lisses: "Les mains lisses, ce sont des brûlures. Seulement des brûlures.", mains_ridees: "Les mains fripées sont des mains mouillées. Rien d'autre. Pardon.", mains_terre: "La terre sous les ongles ne veut rien dire. Tout le monde creuse, en ce moment.",
  coeur_lent: "Un cœur lent est un cœur en bonne santé. Notre médecin a insisté.", coeur_double: "Le double battement venait du poste, pas des gens. Nous avons changé de micro.",
};
export type Theme = "brume" | "crue" | "neige" | "antenne";
export const THEMES: Record<Theme, { titre: string; dit: string; image: "brume" | "crue" | "neige" | "radio"; marques: Marque[] }> = {
  brume: { titre: "La brume", dit: "Elle est montée du cimetière.", image: "brume", marques: ["yeux_laiteux", "mains_terre", "dents_noires", "coeur_rien", "souffle_rien", "recit_faux", "mains_doigt", "yeux_rouges"] },
  crue: { titre: "La crue", dit: "La rivière rend ce qu’elle a pris.", image: "crue", marques: ["mains_ridees", "yeux_laiteux", "coeur_lent", "souffle_rien", "dents_noires", "recit_faux", "yeux_vides", "mains_terre"] },
  neige: { titre: "Le froid", dit: "Rien ne bouge depuis neuf jours.", image: "neige", marques: ["souffle_rien", "coeur_lent", "mains_lisses", "yeux_vides", "dents_neuves", "yeux_derive", "mains_doigt", "coeur_rien"] },
  antenne: { titre: "Le signal", dit: "L’antenne émet. Personne ne l’a rallumée.", image: "radio", marques: ["yeux_derive", "coeur_double", "recit_faux", "face_miroir", "dents_trop", "mains_doigt", "dents_neuves", "mains_lisses"] },
};
/** What an attentive eye could have caught, without asking. */
export const TICS: Record<Theme, string> = { brume: "Ils ne clignaient pas des yeux.", crue: "Ils ne respiraient pas.", neige: "Leur bouche ne bougeait pas quand ils parlaient.", antenne: "Leur image sautait, par moments." };

const RADIO = {
  radio_brume: ["Il est vingt-trois heures. La brume a dépassé le cimetière. Des personnes disparues rentrent chez elles. Vérifiez que ce sont bien elles.", "Bulletin de nuit. On ne voit plus la route. Si quelqu'un frappe, c'est qu'il voit votre lumière. Ce n'est pas forcément une bonne nouvelle."],
  radio_crue: ["Il est vingt-trois heures. La rivière a quitté son lit. Les noyés de l'hiver dernier n'ont pas tous été retrouvés. Certains sont en chemin.", "Bulletin de nuit. L'eau monte jusqu'aux perrons. Des gens arrivent à pied. Demandez-vous comment."],
  radio_neige: ["Il est vingt-trois heures. Moins trente et un degrés. Personne ne survit dehors plus d'une heure. Des gens marchent depuis hier.", "Bulletin de nuit. Les routes sont coupées depuis neuf jours. Vous n'attendez personne. Gardez cela en tête."],
  radio_antenne: ["Il est vingt-trois heures. L'antenne du plateau émet de nouveau. Certains habitants ont été entendus à deux endroits à la fois.", "Bulletin de nuit. Ceci n'est pas un enregistrement. Si vous entendez un enregistrement, ce n'est pas nous."],
  radio_regle: ["Un signe seul ne prouve rien. Deux signes, n'ouvrez pas.", "Tout le monde peut avoir un signe. Personne n'en a deux par hasard."],
  radio_nuit: ["Deuxième nuit. Nous avons du nouveau. Prenez votre carnet.", "Vous êtes toujours là. Bien. Il y a du nouveau."],
  radio_derniere: ["Dernière nuit. Demain, les secours arrivent. Ils frapperont deux fois. Eux aussi.", "Dernière nuit. Il fera jour à sept heures. Ne tenez pas compte des lueurs avant."],
  radio_coupure: ["Nous allons perdre le courant. Ne montez pas à l'étage. Si quelqu'un marche là-haut, ce n'est pas quelqu'un qui dort."],
  radio_conseil: ["Ici la radio. Vous pouvez ouvrir au prochain. Nous le connaissons. Ouvrez au prochain.", "Allô. Ne raccrochez pas. Le prochain est quelqu'un de bien. Il nous l'a dit lui-même."],
  radio_matin: ["Il est sept heures. Comptez-vous.", "Il est sept heures. Le jour est là. Comptez-vous, puis recomptez."],
  radio_propre: ["Fin de l'alerte. Votre maison est l'une des dernières maisons normales. Nous vous remercions."],
  radio_perte: ["Fin de l'alerte. Des noms manquent. Nous les lirons à vingt heures."],
  radio_dedans: ["Fin de l'alerte. Les secours sont passés devant chez vous. Quelqu'un leur a fait signe que tout allait bien. Ce n'était pas vous."],
  radio_vide: ["Fin de l'alerte. Vous n'avez ouvert à personne. C'était prudent. Il faudra vivre avec le silence."],
  maison_marcel: ["Non. Cette maison-là, je ne la présente pas. J'ai lu le dossier. Bonne nuit.", "Je vous laisse à la barrière. Après la barrière, je ne suis plus assuré.", "Je connais cette maison. J'y ai laissé une plume. Elle, elle y est encore."],
  maison_retour: ["J'ai entendu frapper aussi. J'ai mis la musique plus fort.", "Vous revoilà. Montrez vos mains, pour voir. Bon. L'autre côté.", "Comptez-vous. Deux. C'est ce que j'avais. On n'en parle plus."],
  judas: ["On frappe. Je n'attends personne, et je connais tout le monde.", "Il y a trois personnes sur le palier. Il n'y a pas de palier.", "Ne bougez pas. On frappe. Et moi, j'ai fermé la grille à clé."],
  judas_oui: ["Bon. La porte est fermée, et vous êtes toujours deux. C'est tout ce que je demandais.", "Du bon travail. Je dormirai quand même debout."],
  judas_non: ["Vous avez ouvert à ça. À ça. Je vais dormir chez ma sœur.", "Il y a quelqu'un dans la cuisine, maintenant. Je ne fais pas la vaisselle avec ça."],
  radio_vous: ["Une dernière précision. Ils ne savent pas ce qu'ils sont. Ils vont par deux. Ils sont assis dans le noir. Ils regardent un mur."],
} as const;
type Phrases = Record<`${Gens}_${Cle}`, readonly string[]> & Record<`${Gens}_excuse`, readonly string[]> & typeof RADIO & Record<"radio_signe" | "radio_faux", readonly string[]>;
export const LISTE = Object.keys(MARQUES) as Marque[];
/** Which excuse is which, for one of them. */
export const excuses = (q: Gens) => Object.keys(PERSONNES[q].excuse) as Marque[];
export const DIT_MAISON: Phrases = {
  ...RADIO,
  radio_signe: LISTE.map((m) => SIGNES[m]),
  radio_faux: LISTE.map((m) => ERREURS[m] ?? "Restez chez vous."),
  ...Object.fromEntries(GENS.flatMap((q) => [...Object.entries(PERSONNES[q].dit).map(([k, l]) => [`${q}_${k}`, l]), [`${q}_excuse`, excuses(q).map((m) => PERSONNES[q].excuse[m]!)]])),
} as Phrases;
/** The radio never takes back what it never says. */
export const retire = (m: Marque) => m in ERREURS;
