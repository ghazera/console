// What is asked, said and ordered when there are more than two of you. One or the other, who among you, how many of you; dares, laws, and what Marcel says about it.
import { DIT_SALON } from "./mots-salon.ts";

/** Two things nobody wants, or everybody does. */
export const MOUTONS = `Des mains à la place des pieds|Des pieds à la place des mains
Une raclette en plein mois d’août|Une glace dehors en janvier
Savoir quand on meurt|Savoir comment on meurt
Perdre son téléphone|Perdre ses clés
Des pâtes tous les jours, à vie|De la pizza tous les jours, à vie
Son historique lu à voix haute|Ses vocaux diffusés en gare
Invisible dix minutes par jour|Voler, mais à deux mètres du sol
Dormir chez son ex|Dormir chez son chef
Un coloc qui fait du poisson le matin|Un coloc qui fait du djembé le soir
Comprendre tous les chats|Être compris par un seul chien
Vivre sans fromage|Vivre sans chocolat
Un caillou dans la chaussure, toujours|Une chaussette mouillée, toujours
Être célèbre pour une grosse honte|Rester inconnu toute sa vie
Noël à l’aéroport|Noël chez le voisin
Dix mille euros tout de suite|Cent euros par mois, à vie
Ne plus jamais avoir froid|Ne plus jamais faire la queue
Sa mère lit ses messages|Lire les messages de sa mère
Toujours une heure d’avance|Toujours dix minutes de retard
Se réveiller chauve|Se réveiller avec une moustache
Chanter tout ce qu’on dit|Mimer tout ce qu’on dit
Un canapé dans la salle de bains|Une baignoire dans le salon
Se battre contre une oie géante|Se battre contre cent petites oies
Camper sous la pluie|L’hôtel avec les beaux-parents
Rire aux enterrements|Pleurer aux anniversaires
Le hoquet pendant un an|Le nez qui coule pendant dix ans
Refaire le collège|Refaire son pire entretien
Une cuillère de moutarde|Un verre d’eau de cornichons
Être le plus bête du groupe|Être le seul qui ne rit jamais
Un mariage sans musique|Un mariage sans nourriture
Savoir tout réparer|Savoir tout cuisiner
Un chien qui parle|Un chien qui juge en silence
Vivre au-dessus d’une boîte de nuit|Vivre à côté d’une porcherie
Perdre contre un enfant|Tricher contre un enfant
L’ascenseur avec un bavard|L’ascenseur avec quelqu’un qui fixe
Avoir tort devant tout le monde|Avoir raison tout seul
En costume tous les jours|En pyjama tous les jours
Renoncer au pain|Renoncer au café
Une semaine sans internet|Une semaine sans douche
Une doublure pour le travail|Une doublure pour la famille
Mauvais perdant|Mauvais gagnant
Toujours dire la vérité|Ne plus poser de question
Le dernier étage sans ascenseur|Le rez-de-chaussée sans volets
Un tatouage choisi par sa grand-mère|Une coupe choisie par son petit cousin
Pain au chocolat|Chocolatine
Le bout de la baguette|Le milieu de la baguette
Réveillé par un coq|Réveillé par une perceuse
Payer pour tout le monde, une fois|Compter qui a pris l’entrée, toute sa vie
La voix d’un canard|La démarche d’un canard
Une nuit au musée|Une nuit au supermarché
Trois vœux maintenant|Un vœu par an
Savoir ce qu’on pense de soi|Ne jamais le savoir
Parler à un répondeur|Que le répondeur réponde
Un seul ami, mais fidèle|Cent amis, mais en retard
Oublier tous les prénoms|Que personne ne retienne le sien
Un voisin qui chante bien|Un voisin qui se tait mal
Manger froid toute sa vie|Boire tiède toute sa vie
Vivre dans un film d’horreur|Vivre dans une publicité pour yaourts
Des sourcils en moins|Des sourcils en trop
Un petit don inutile|Un grand don honteux
Toujours gagner aux cartes|Toujours trouver une place`.split("\n").map((l) => l.split("|") as [string, string]);

/** Everybody points at somebody. */
export const DESIGNE: { dit: string; epice?: true }[] = [
  ...`Qui va s'endormir en premier ?
Qui répond « j'arrive » depuis la douche ?
Qui a déjà fait semblant de reconnaître quelqu'un pendant vingt minutes ?
Qui survivrait le moins longtemps à une attaque d'oies ?
Qui pourrait vendre un frigo vide à quelqu'un qui a faim ?
Qui se fera arrêter un jour, pour une bêtise ?
Qui garderait tout le butin, après le braquage ?
Qui pleure devant les publicités ?
Qui a la conduite la plus inquiétante ?
Qui lit le menu une demi-heure, pour prendre des pâtes ?
Qui parlerait en premier, au commissariat ?
Qui a un dossier sur tout le monde ici ?
Qui rappelle son ex à trois heures du matin ?
Qui remet la brique vide au frigo ?
Qui serait le pire président ?
Qui ferait le meilleur fantôme ?
Qui lance une machine, et l'oublie trois jours ?
Qui dit « plus jamais » tous les dimanches ?
Qui raconte la même histoire à chaque soirée ?
Qui tiendrait le moins longtemps sans téléphone ?
Qui se ferait avoir par un mail d'un prince ruiné ?
Qui pourrait disparaître un an sans prévenir ?
Qui se vexe, et dit « non non, ça va » ?
Qui a le plus de tasses sales dans sa chambre ?
Qui adopterait un pigeon ?
Qui négocie au supermarché ?
Qui ouvre les chips avant que les gens arrivent ?
Qui pense déjà à partir ?
Qui a le rire le plus reconnaissable ?
Qui finirait à la tête d'une secte, sans le faire exprès ?
Qui mangerait un truc tombé par terre il y a longtemps ?
Qui a le plus changé depuis le collège ?
Qui écrit une lettre au voisin, au lieu de sonner ?
Qui se perdrait dans un magasin de meubles ?
Qui part aux toilettes quand l'addition arrive ?
Qui a cherché son propre nom sur internet cette semaine ?
Qui meurt en premier, dans un film d'horreur ?
Qui est le tueur, dans un film d'horreur ?
Qui a déjà parlé à une plante ?
Qui met le chauffage, et ouvre la fenêtre ?
Qui donnerait son rein ? Un seul. À contrecœur.
Qui a les pires goûts en musique ?
Qui commande une salade, et mange vos frites ?
Qui ne rend jamais les livres ?
Qui envoie des vocaux de sept minutes ?
Qui a l'air le plus innocent, et c'est faux ?
Qui va regretter cette soirée demain ?
Qui ferait un scandale pour un café tiède ?
Qui s'excuse auprès des meubles ?
Qui pourrait vivre au camping toute l'année ?
Qui garde les petits sachets de sauce ?
Qui a déjà inventé une autre soirée, pour ne pas venir ?
Qui gagnerait une émission de survie ?
Qui se ferait virer d'une chorale ?
Qui danse comme si le sol était brûlant ?
Qui a le même mot de passe partout ?
Qui connaît le prénom de tous les serveurs ?
Qui applaudit quand l'avion atterrit ?
Qui appellerait son enfant comme un fromage ?
Qui prendra la dernière part sans demander ?
Qui a peur du monsieur du gaz ?
Qui explique les blagues ?
Qui regarde un mode d'emploi comme un roman ?
Qui aurait survécu au Moyen Âge ? Un mardi, maximum ?
Qui a déjà gagné une dispute, tout seul, sous la douche ?
Qui dit bonjour aux chiens, et pas aux gens ?`.split("\n").map((dit) => ({ dit })),
  ...`Qui embrasse le mieux ? À vue de nez.
Qui a le plus gros dossier amoureux ?
Qui drague sans s'en rendre compte ?
Qui serait capable de sortir avec deux cousins ?
Qui a du succès, et ne comprend pas pourquoi ?
Qui tomberait amoureux d'une voix au téléphone ?
Qui embrasserait quelqu'un pour une part de pizza ?
Qui a le regard le plus dangereux ?
Qui a le plus de contacts sans nom de famille ?
Qui dit « on reste amis », et ne reste pas ami ?`.split("\n").map((dit) => ({ dit, epice: true as const })),
];

/** « How many here have already… » Nobody will know who. */
export const COMBIEN: { dit: string; epice?: true }[] = [
  ...`fait semblant de dormir
chanté dans un ascenseur
volé du papier toilette dans un bar
fait pipi dans une piscine
écrit « je suis en route » depuis un lit
pleuré au travail
aimé une vieille photo de quelqu’un, par accident
raté un train à cause d’un sandwich
mangé un truc périmé, en le sachant
ri à une blague sans la comprendre
cassé un objet, puis accusé un animal
envoyé un message à la personne dont ça parlait
porté les mêmes chaussettes trois jours
répété une dispute sous la douche
inventé une maladie pour ne pas travailler
vomi dans un endroit élégant
dormi jusqu’au terminus
dit d’un film « c’était bien » sans rien comprendre
applaudi au mauvais moment
oublié le prénom de quelqu’un en le présentant
gardé un cadeau affreux, par peur
offert un cadeau déjà reçu
fait demi-tour dans la rue, en faisant semblant d’avoir oublié un truc
mangé au-dessus de l’évier
répondu « vous aussi » à un serveur
eu peur d’une oie
fouillé dans l’armoire à pharmacie de quelqu’un
lu un message par-dessus une épaule
poussé une porte marquée « tirez », deux fois
demandé deux fourchettes pour un repas en solo
dansé dans une cuisine cette semaine
triché à un jeu de société
fait semblant de téléphoner pour éviter quelqu’un
refusé une photo de groupe à cause d’un menton
bu dans le verre d’un inconnu
perdu une chaussure en soirée
parlé à un appareil ménager
signé un papier sans le lire
dit bonjour à quelqu’un qui saluait derrière
mis du parfum au lieu de se laver
quitté une fête sans dire au revoir
regardé la fin d’abord
caché de la nourriture à des amis
googlé un symptôme, et préparé un testament`.split("\n").map((dit) => ({ dit })),
  ...`embrassé quelqu’un qui est dans cette pièce
rêvé de quelqu’un qui est dans cette pièce
écrit à un ex après minuit
oublié un prénom au réveil
embrassé deux personnes le même soir
fait croire à un célibat
menti sur le nombre d’ex
embrassé quelqu’un pour en énerver un autre`.split("\n").map((dit) => ({ dit, epice: true as const })),
];

/** The first answer is the right one. All checked. */
export const QUIZ: [string, string, string, string, string][] = `Combien de cœurs a une pieuvre ?|Trois|Un|Deux|Huit
La capitale de l’Australie ?|Canberra|Sydney|Melbourne|Perth
Combien de touches a un piano ?|88|76|92|100
La « boîte noire » d’un avion est…|Orange|Noire|Rouge|Blanche
Combien d’os a un adulte ?|206|186|226|306
Le premier pas sur la Lune ?|1969|1965|1972|1959
Le plus grand désert du monde ?|L’Antarctique|Le Sahara|Le Gobi|L’Atacama
Combien de cartes pour jouer à la belote ?|32|52|36|40
Quel métal est liquide chez vous ?|Le mercure|Le plomb|L’étain|Le zinc
Tombouctou, c’est…|Au Mali|Au Maroc|Au Tchad|Au Soudan
Combien sur le terrain, dans une équipe de handball ?|Sept|Six|Cinq|Huit
Le plus long fleuve de France ?|La Loire|La Seine|Le Rhône|La Garonne
Combien de dents de lait ?|20|24|28|16
Dans le houmous, il y a…|Des pois chiches|Des lentilles|Des fèves|Du regret
Un anémomètre mesure…|Le vent|La pluie|Le bruit|L’anémie
Le petit du lièvre ?|Le levraut|Le lapereau|Le marcassin|Le lièvreton
Un bombyx, c’est…|Un papillon|Un serpent|Un singe|Un médicament
Combien d’yeux ont la plupart des araignées ?|Huit|Deux|Quatre|Six
Sur un dé, deux faces opposées font…|Sept|Six|Huit|Neuf
Au Brésil, on parle surtout…|Portugais|Espagnol|Brésilien|Italien
« La Nuit étoilée », c’est de…|Van Gogh|Monet|Picasso|Dalí
Le pays qui a le plus de fuseaux horaires ?|La France|La Russie|Les États-Unis|La Chine
Un philatéliste collectionne…|Des timbres|Des pièces|Des papillons|Des philatélies
Combien de litres de sang, chez un adulte ?|Cinq|Deux|Dix|Quinze
Le plus petit pays du monde ?|Le Vatican|Monaco|Saint-Marin|Malte
Combien de pattes a un crabe, avec les pinces ?|Dix|Huit|Six|Douze
La tour Eiffel est inaugurée en…|1889|1900|1870|1912
La monnaie du Japon ?|Le yen|Le yuan|Le won|Le baht
L’oiseau qui vole à reculons ?|Le colibri|Le moineau|L’hirondelle|Le pigeon ivre
Ses empreintes ressemblent aux nôtres :|Le koala|Le chat|L’ours|Le castor
Napoléon est né à…|Ajaccio|Bastia|Marseille|Austerlitz
Combien de départements en France ?|101|95|99|110
La lumière du Soleil met combien de temps ?|8 minutes|8 secondes|1 heure|1 jour
Le plus grand organe du corps ?|La peau|Le foie|Le cerveau|Les poumons
Le Machu Picchu, c’est…|Au Pérou|En Bolivie|Au Mexique|Au Chili
La femelle du sanglier ?|La laie|La truie|La biche|La sanglière
Les Celsius et les Fahrenheit se croisent à…|Moins 40|Zéro|32|100
Un quintal, c’est…|100 kilos|50 kilos|500 kilos|Une tonne
La plus grande île du monde ?|Le Groenland|Madagascar|Bornéo|La Corse, selon les Corses
Pour un botaniste, c’est un fruit :|La courgette|La carotte|Le poireau|Le radis
Le bananier, en vrai, c’est…|Une herbe géante|Un arbre|Un cactus|Une liane
Combien de cordes a un violon ?|Quatre|Cinq|Six|Sept
Avant, le do s’appelait…|Ut|Da|So|Bernard
La capitale de la Turquie ?|Ankara|Istanbul|Izmir|Antalya
La capitale du Canada ?|Ottawa|Toronto|Montréal|Vancouver
La capitale du Maroc ?|Rabat|Casablanca|Marrakech|Fès
Le gouvernement suisse est à…|Berne|Genève|Zurich|La banque
Combien de zéros dans un milliard ?|Neuf|Six|Huit|Douze
Le vrai prénom de Molière ?|Jean-Baptiste|Victor|Pierre|François
L’hippocampe, c’est aussi…|Un bout du cerveau|Un muscle|Un nuage|Une danse
Il y a de la quinine dans…|Le tonic|La limonade|Le café|Le cidre
La tequila vient de…|L’agave|Du maïs|De la canne à sucre|Du Pérou
Le rhum vient de…|La canne à sucre|L’agave|La betterave|L’orge
Sur une bière, l’IBU mesure…|L’amertume|L’alcool|La couleur|Les bulles
Quelle plante rend la bière amère ?|Le houblon|Le trèfle|La sauge|Le lin
Le cannabis est de la même famille que…|Le houblon|La tomate|Le thé|La menthe
Un flamant rose est rose à cause…|De ce qu’il mange|Du soleil|De ses parents|De la honte
Le koala dort environ…|20 heures par jour|8 heures par jour|12 heures par jour|4 heures par jour
Dans un pouce, il y a…|2,54 centimètres|1 centimètre|3,5 centimètres|5 centimètres
Odessa est au bord de…|La mer Noire|La mer Rouge|La Baltique|La Caspienne
Le muscle le plus long du corps est…|Dans la cuisse|Dans le bras|Dans le dos|Dans la bouche
Quelle est la femelle du singe ?|La guenon|La babouche|La singette|La macaque
« Les Misérables », c’est de…|Victor Hugo|Émile Zola|Balzac|Dumas
Le tofu est fait avec…|Du soja|Du riz|Du lait|De la patience
Combien de bras a une étoile de mer, d’habitude ?|Cinq|Quatre|Sept|Huit`.split("\n").map((l) => l.split("|") as [string, string, string, string, string]);

/** What all of them have, and what the other one has. */
export const INFILTRE = `Raclette|Fondue
Métro|Tramway
Piscine|Baignoire
Moustache|Barbe
Camping|Festival
Coiffeur|Dentiste
Kebab|Burger
Pigeon|Mouette
Réveil|Sonnette
Mariage|Enterrement
Canapé|Lit
Karaoké|Concert
Perceuse|Tondeuse
Fantôme|Vampire
Noël|Anniversaire
Belle-mère|Patron
Vélo|Trottinette
Chips|Cacahuètes
Plage|Désert
Pyjama|Jogging
Bière|Champagne
Téléphone|Télécommande
Ascenseur|Escalator
Aspirateur|Sèche-cheveux
Policier|Contrôleur
Banquier|Voleur
Cimetière|Musée
Toilettes|Douche
Catcheur|Danseur
Poulet rôti|Dinde
Valise|Sac à dos
Ketchup|Mayonnaise
École|Prison
Prof|Juge
Tatouage|Cicatrice
Grand-mère|Nounou
Ski|Patinage
Moustique|Guêpe
Selfie|Photo d’identité
Gueule de bois|Grippe
Sieste|Méditation
Horoscope|Météo
Licorne|Cheval
Crêpe|Gaufre
Baiser|Câlin
Clown|Magicien
Sirène|Poisson
Bougie|Lampe de poche
Voisin|Colocataire
Discothèque|Salle de sport`.split("\n").map((l) => l.split("|") as [string, string]);

/** `q`: alone, with somebody, or everybody; `m`: only with that in the glass, or in the hand. */
export const GAGES_B: { dit: string; q?: "deux" | "tous"; m?: "verre" | "nuage"; epice?: true }[] = [
  ...`Faites la météo de la pièce. Il y a un orage au-dessus de quelqu'un.
Vendez votre voisin de gauche aux enchères. Mise à prix : une chips.
Racontez votre journée comme une étape du Tour de France. Il y a une chute.
Appelez quelqu'un, et souhaitez-lui un joyeux anniversaire. Ce n'est pas son anniversaire.
Parlez avec un glaçon dans la bouche, jusqu'à ce qu'il n'y ait plus de glaçon.
Faites le tour de la pièce comme si le sol coûtait très cher.
Donnez un métier à chaque personne ici. Trois secondes chacun.
Lisez votre dernier message envoyé, comme au théâtre. Mourez à la fin.
Imitez quelqu'un d'ici, sans parler. Les autres devinent.
Demandez un objet en mariage. À genoux. Il a le droit de refuser.
Excusez-vous auprès de la plante la plus proche. Elle sait pourquoi.
Dansez vingt secondes, sans musique. Qui sourit paie.
Échangez un vêtement avec votre voisin de droite. Jusqu'à la prochaine épreuve.
Faites deviner un film, rien qu'avec des bruits.
Expliquez le hors-jeu à une lampe.
Faites votre discours de remerciement. Vous venez de gagner un jambon.
Montrez comment vous vous levez le matin. Au ralenti.
Imitez le rire de chaque personne ici. Une par une.
Choisissez quelqu'un. Vous êtes son ombre, jusqu'à la prochaine épreuve.
Chuchotez un secret à quelqu'un. Cette personne crie « non ! », et ne dira jamais pourquoi.
Placez le mot « ornithorynque » dans une phrase très triste.
Faites votre plus beau bruit de moteur. De la première à la cinquième.
Inventez un proverbe. Les autres hochent la tête, longtemps.
Montrez à tout le monde les issues de secours de ce salon. Avec les bras.
Vous avez votre banquier au téléphone. Négociez.
Dites du bien de quelqu'un ici pendant vingt secondes. Sans ironie. C'est dur.
Faites la statue d'un héros. Tenez, jusqu'à ce qu'on vous dépose une fleur. Ou un truc.
Goûtez un verre d'eau comme un grand vin. Donnez l'année.
Racontez la fin d'un film que vous n'avez pas vu.
Montrez la dernière photo de votre téléphone. Commentez-la comme au musée.
Fermez les yeux. On vous met un objet dans la main. Vous avez une seule réponse.
Faites visiter le couloir. C'est un bien rare.
Laissez un message vocal à un ami. Uniquement des bruits de vache.
Faites trois pompes. Ou dites « pompe » trois fois, avec énormément d'effort.
Parlez de vous à la troisième personne, jusqu'à la prochaine épreuve.
Lisez une étiquette de la cuisine, comme une lettre d'amour.
Faites l'arbitre. Sortez un carton rouge à quelqu'un, et expliquez.
Vous êtes un guide de haute montagne. Emmenez-nous jusqu'au frigo.`.split("\n").map((dit) => ({ dit })),
  ...`Vous et votre voisin de gauche : un vieux couple cherche une place de parking.
Vous et la personne d'en face : dix secondes les yeux dans les yeux. Qui rit paie.
Vous et votre voisin de droite : une grande scène d'amour. Uniquement avec des noms de fromages.
Choisissez quelqu'un, et disputez-vous à propos d'un tournevis.
Dos à dos avec quelqu'un, relevez-vous sans les mains.
Vous parlez. La personne à votre gauche fait vos bras.
Inventez une poignée de main secrète avec votre voisin de droite. Cinq étapes, minimum.
Bras de fer avec la personne de votre choix. Vous commentez.
Vous et quelqu'un : l'un est un chat, l'autre est le vétérinaire.
Avec votre voisin de gauche : annoncez une mauvaise nouvelle, en vous coupant la parole.`.split("\n").map((dit) => ({ dit, q: "deux" as const })),
  ...`Tout le monde change de place. Le dernier assis paie.
Tout le monde fait la ola. Elle doit faire deux tours.
Tout le monde pose un pouce sur la table. Le dernier paie.
Photo de groupe. Thème : plan de licenciement.
Tout le monde se tait. Le premier qui parle paie.
Un mot chacun, à tour de rôle, et ça fait une phrase. Sur le voisin du dessus.
Tout le monde imite un animal, à trois, sans se concerter. Ceux qui font le même paient.
Debout. On chante l'hymne d'un pays qui n'existe pas.
À trois, tout le monde montre du doigt la personne la mieux habillée.
Minute de silence, pour quelqu'un qui est encore là. Choisissez qui.`.split("\n").map((dit) => ({ dit, q: "tous" as const })),
  ...`Un baiser sur la joue de la personne de votre choix. Avec sa permission, et beaucoup de cérémonie.
Déclarez votre flamme à votre voisin de gauche. Sans dire « amour », ni « fromage ».
Racontez votre pire rendez-vous. Donnez une note.
Dites qui, ici, vous emmèneriez sur une île. Et qui ferait la vaisselle.
Faites le regard qui tue à quelqu'un, dix secondes. Sans rire.
Lisez le dernier cœur que vous avez envoyé. Avec le contexte.`.split("\n").map((dit) => ({ dit, epice: true as const })),
  ...`Trinquez avec chaque personne ici, dans les yeux. Une par une.
Portez un toast qui rime avec « jambon ».
Servez quelqu'un, comme dans un palace. Il n'est jamais content.
Reniflez votre verre, et dites d'où il vient. La rue, si possible.`.split("\n").map((dit) => ({ dit, m: "verre" as const })),
  ...`Dites une évidence, comme si c'était une révélation.
Regardez votre main. Dites ce qu'elle pense de vous.
Inventez un en-cas avec trois choses de cette cuisine. Donnez-lui un nom.
Expliquez pourquoi les poissons ne savent pas qu'ils sont mouillés.
Racontez une histoire. Oubliez la fin, exprès. Ou pas.`.split("\n").map((dit) => ({ dit, m: "nuage" as const })),
];

/** Until the end of the next round. Then somebody denounces somebody. */
export const LOIS: { dit: string; m?: "verre" | "nuage" }[] = [
  ...`Interdit de dire « oui ».
Interdit de dire un prénom.
On ne montre plus du doigt. Le coude, seulement.
Tout le monde se vouvoie.
Chaque phrase finit par « monsieur le juge ».
Interdit de croiser les bras. Ou les jambes.
Interdit de toucher ses cheveux. Ou ceux d'un autre.
On rit sans montrer les dents.
Interdit de dire « non ».
Interdit de dire « attends ».
Les questions sont interdites. Sauf les miennes.
On applaudit chaque bâillement.
Qui se lève salue la salle.
Interdit de dire « moi ».
Tout le monde parle à voix basse. Même pour gagner.
On appelle tout le monde « Patrick ».
Interdit de dire « téléphone ». C'est « le petit rectangle ».
Interdit de regarder quelqu'un et de sourire.`.split("\n").map((dit) => ({ dit })),
  { dit: "Le verre se tient de la main gauche.", m: "verre" }, { dit: "Interdit de dire « boire ». C'est « étudier ».", m: "verre" }, { dit: "Petit doigt en l'air, à chaque gorgée.", m: "verre" },
  { dit: "Interdit de dire « briquet ».", m: "nuage" }, { dit: "On passe à gauche. Et on dit « tenez, cher ami ».", m: "nuage" }, { dit: "Interdit de dire « j'ai faim ».", m: "nuage" },
];

/** Two of them, always. */
export const DUOS_B: { dit: string; epice?: true }[] = [
  ...`Quel duo finirait au poste avant minuit ?
Quel duo cambriolerait une boulangerie, pour les chouquettes ?
Quel duo ouvrirait un restaurant, et le fermerait le lendemain ?
Quel duo se perdrait dans un magasin de meubles ?
Quel duo tiendrait le moins longtemps sous la même tente ?
Quel duo monterait un canapé au cinquième, sans se parler ?
Quel duo se moque de quelqu'un, ici, depuis tout à l'heure ?
Quel duo commanderait beaucoup trop, et finirait tout ?
Quel duo ferait le pire groupe de musique ?
Quel duo survivrait à la fin du monde, en se disputant ?
Quel duo achèterait un bateau, sans savoir nager ?
Quel duo aurait un fou rire à l'enterrement ?
Quel duo fonderait une secte, par politesse ?
Quel duo élèverait très mal un hamster ?
Quel duo se battrait pour la place de devant ?
Quel duo raterait un avion, en étant déjà à l'aéroport ?
Quel duo ferait peur à un ours ?
Quel duo s'endormirait avant le dessert ?
Quel duo monterait un meuble à l'envers, et le garderait comme ça ?
Quel duo donnerait un faux nom au restaurant ?
Quel duo reviendrait de vacances avec un âne ?
Quel duo peut parler une heure de fromage ?
Quel duo se ferait refouler d'un mariage ?
Quel duo mentirait le mieux à la police ?
Quel duo a déjà un plan pour ce soir, et ne nous le dit pas ?
Quel duo devrait arrêter le karaoké ?
Quel duo casserait un musée, sans courir ?
Quel duo tiendrait une émission de cuisine, sans savoir cuire un œuf ?`.split("\n").map((dit) => ({ dit })),
  { dit: "Quel duo se tourne autour depuis l'apéro ?", epice: true }, { dit: "Quel duo ferait le plus beau baiser de cinéma ?", epice: true }, { dit: "Quel duo s'est déjà embrassé ? Ou y a pensé.", epice: true }, { dit: "Quel duo se marierait à Las Vegas, et l'apprendrait au réveil ?", epice: true },
];
/** A line to finish for one's neighbour. Nothing that hurts. */
export const BILLETS: { dit: string; epice?: true }[] = [
  ...`Sans toi, cette soirée serait...
En prison, ton surnom serait...
Ton vrai métier, en secret, c'est...
Si tu étais un fromage, tu serais...
Ton superpouvoir inutile, c'est...
Si on t'arrête un jour, ce sera pour...
Au vide-grenier, je te vendrais comme...
Le titre du film de ta vie...
Si tu avais un parfum, il sentirait...
Ton cri de guerre, c'est...
Ce que tu fais mieux que tout le monde, ici...
Quand tu entres dans une pièce, on pense...
Ton pire ennemi, c'est...
Sur ta boîte, il serait écrit : attention...
Dans vingt ans, je te vois...
Les pigeons disent de toi...
Ton excuse préférée, c'est...
Merci d'avoir, un jour...
Si tu ouvrais un restaurant, il s'appellerait...
Ta statue, sur la place, tiendra dans la main...`.split("\n").map((dit) => ({ dit })),
  { dit: "Ton arme de séduction, c'est...", epice: true }, { dit: "Un rendez-vous avec toi finit toujours par...", epice: true },
];

/** « One sip for those who… » On one's honour. */
export const TOURNEES = `portent du noir
ont des chaussettes dépareillées
ont déjà regardé l'heure
ont un prénom qui finit par une voyelle
ont dormi moins de six heures
ont un animal, et lui parlent
sont venus sans rien apporter
ont plus de trois mille messages non lus
ont mangé des chips ce soir
ont un tatouage
sont assis sur un coussin
se sont trouvés beaux, tout à l'heure, dans un miroir
ont dit « je reste pas tard »
savent siffler
ont peur des oiseaux. Je prends des noms.
ont déjà ri sans comprendre, ce soir
habitent le plus loin. Les deux premiers.
ont oublié un anniversaire cette année
sont en train de tenir un verre vide
ont une photo d'eux en fond d'écran`.split("\n");

/** What he says. Each occasion has its lines; never twice the same evening, as long as there are others. */
export const DIT_BANDE = {
  ...DIT_SALON,
  bande_bonsoir: ["Tout ce monde ! Je n'ai pas assez de chaises. Je n'ai pas assez de foie non plus.", "Bonsoir, la bande ! Je ne connais pas vos prénoms. Je vais faire comme si.", "Vous êtes nombreux. C'est bien. Ça fait plus de coupables.", "Installez-vous. Ceux qui sont venus en voiture : l'eau, c'est à droite."],
  bande_arrive: ["Encore quelqu'un ! Poussez-vous.", "Ah ! Une chaise de plus.", "Entrez, entrez. La porte coûte une fortune en chauffage.", "Et un de plus. On va manquer de cacahuètes.", "Tiens, vous. Je vous avais oublié. C'est réparé."],
  bande_manque: ["Il me faut trois personnes. À deux, c'est un dîner.", "Il manque du monde. Appelez quelqu'un. N'importe qui. Votre dentiste."],
  bande_suite: ["Suivant !", "On enchaîne. Personne n'a le droit de réfléchir.", "Allez. Autre chose.", "Bien. Changeons de catastrophe.", "Ne refroidissez pas."],
  b_moutons: ["Deux enclos. Vous choisissez. Le plus petit troupeau paie.", "L'un, ou l'autre. Et surtout, faites comme les autres.", "Bêlez avec le troupeau. Ceux qui sont seuls paient."],
  b_moutons_seul: ["Tout seul, dans son pré. C'est triste. C'est bon.", "Un mouton noir ! Un vrai !", "Personne ne vous a suivi. Personne."],
  b_moutons_tous: ["Tous ensemble. Vous me faites peur.", "Unanimes. On dirait une élection truquée."],
  b_moutons_egal: ["Égalité. Donc tout le monde paie. C'est la démocratie."],
  b_designe: ["Je pose une question. Vous montrez quelqu'un du doigt. En silence. Et sans pitié.", "Qui, parmi vous ? Vous votez. Le plus désigné paie.", "C'est anonyme. Enfin, presque. Je dirai tout."],
  b_designe_fort: ["Ah oui. Là, c'est clair. C'est très clair.", "On ne peut pas dire que la salle hésite.", "Vous voulez dire quelque chose pour votre défense ? Non ? Bien."],
  b_designe_soi: ["Il y en a un qui a voté pour lui-même. C'est beau, l'honnêteté."],
  b_combien: ["Je demande un secret. Vous dites oui, ou non. Personne ne saura qui. Mais on saura combien.", "Répondez en secret. Puis devinez combien d'autres ont dit oui."],
  b_combien_zero: ["Zéro. Zéro ! Il y a au moins trois menteurs dans cette pièce."],
  b_combien_tous: ["Tout le monde ! Vous êtes des animaux. J'en sais quelque chose."],
  b_combien_dit: ["Voyons ça. Une boule dorée, c'est un aveu.", "Le bocal ne ment pas. Lui."],
  b_cocotte: ["Une cocotte. Elle va sauter. Vissez le couvercle, et passez-la à quelqu'un que vous aimez.", "Elle siffle. Elle chauffe. Débarrassez-vous-en.", "La règle est simple : ne l'ayez pas dans les mains."],
  b_cocotte_boum: ["Voilà. Il y a du bœuf sur le plafond.", "C'était presque prêt.", "On reconnaîtra la personne à ses dents."],
  b_metro: ["Le dernier métro ! Un pied, l'autre pied. Et sautez, s'il y a un truc.", "Les portes vont se fermer. Courez ! Un pouce, puis l'autre.", "Il part. Sans vous, si possible."],
  b_metro_ferme: ["Attention à la fermeture des portes. Bonne nuit, les autres.", "Et voilà. À pied. Sous la pluie. Avec vos remords."],
  b_hisse: ["Deux équipes, une corde, et une mare de soupe à l'oignon. Tirez sur « hisse ». Pas avant. Pas après.", "Tirez ensemble. Un seul qui réfléchit, et tout le monde nage."],
  b_hisse_fin: ["Plouf. C'est de l'oignon. Ça ne part pas.", "À la soupe !"],
  b_quiz: ["Culture générale. Cinq questions. Les plus lents paient, les plus bêtes aussi.", "On va voir qui a eu son diplôme dans une tombola."],
  b_quiz_facile: ["Personne ? Personne. C'était pourtant écrit sur la question.", "Aucune bonne réponse. Je vous laisse un instant avec vous-mêmes."],
  b_vestiaire: ["Le vestiaire ! Chacun pend son manteau. Le plus petit crochet gagne. Mais à deux dessus, il casse.", "Choisissez un numéro. Le plus petit. Celui que personne d'autre n'aura pris."],
  b_vestiaire_casse: ["Deux manteaux, un crochet. On connaît la fin.", "Crac. C'était un héritage."],
  b_vestiaire_rien: ["Personne n'est seul ! Tous les manteaux sont par terre. On dirait chez vous."],
  b_replique: ["Je donne une phrase. Vous la finissez. La salle juge. La salle est méchante.", "Écrivez une bêtise. La meilleure fait payer les autres."],
  b_replique_vote: ["Votez pour la meilleure. Pas pour la vôtre. Je vous vois.", "Alors ? Laquelle vous a fait honte de rire ?"],
  b_infiltre: ["Vous avez tous le même mot. Sauf quelqu'un. Qui ne le sait pas. Un indice chacun, à voix haute.", "Un mot pour tous. Un autre mot pour le traître. Parlez peu. Mentez bien."],
  b_infiltre_vote: ["Alors ? Qui a dit n'importe quoi ? À part moi.", "Montrez le traître. Regardez comme tout le monde sue."],
  b_infiltre_oui: ["C'était bien ce traître-là ! Vous n'êtes pas si bêtes. C'est vexant."],
  b_infiltre_non: ["Un innocent ! Vous avez condamné un innocent. Comme d'habitude."],
  b_connu: ["L'un de vous répond en secret. Les autres devinent. On va voir qui écoute, ici.", "Vous dites que vous êtes amis. On va vérifier."],
  b_connu_tous: ["Tout le monde a trouvé. Plus aucun mystère. Une vitre.", "Tous ! C'est touchant. C'est un peu inquiétant."],
  b_connu_rien: ["Personne ne vous connaît. Qui vous a laissé entrer ?", "Zéro. Il y a un inconnu à table depuis le début."],
  b_duo: ["Je décris un duo. Vous montrez deux personnes. Les élus sont menottés.", "Deux noms, à chaque fois. Choisissez bien. Ou mal. Surtout mal."],
  b_duo_clic: ["Clic. Ne tirez pas, ça serre.", "Menottés. La clé ? Quelle clé ?", "Vous êtes liés. C'est beau. C'est du métal."],
  b_duo_chaine: ["Ah, ça tire sur la chaîne ! Tout le monde vient.", "Ils étaient déjà attachés. Eh bien, la famille s'agrandit."],
  b_billet: ["Un petit mot pour quelqu'un. Sans signer. Le courage, c'est surfait.", "Écrivez à la personne que je vous donne. Elle devinera. Ou elle accusera n'importe qui."],
  b_billet_voir: ["J'ai le courrier. J'ai tout lu avant vous.", "Distribution ! J'ai ouvert les enveloppes. Par conscience professionnelle."],
  b_billet_su: ["Démasqué ! On a reconnu le style. Ce n'est pas un compliment.", "Trouvé. La prochaine fois, changez d'écriture. Et de pays."],
  bande_duel: ["Il me faut deux volontaires. Ne levez pas la main. Je choisis.", "Deux noms. Pas le vôtre, j'espère. Si. Le vôtre.", "Que les autres parient ! C'est moins fatigant."],
  bande_duo: ["Deux d'entre vous vont jouer pour leur honneur. Les autres, pariez. Contre eux, c'est permis.", "Un petit couple de hasard. Faites-leur confiance. Ou de l'argent."],
  bande_paris: ["Les paris sont fermés !", "Rien ne va plus.", "Trop tard pour changer d'avis. C'est comme pour les tatouages.", "On ne touche plus à rien. Surtout vous."],
  bande_gagne: ["Quelle maîtrise ! Quelle élégance ! Quel ennui pour les autres.", "Victoire ! Ceux qui ont parié dessus peuvent faire les malins. Dix secondes.", "Ça, c'est du sport. Enfin, c'est quelque chose.", "Bravo. Vraiment. Je le dis rarement, et jamais à jeun."],
  bande_perd: ["Raté ! Et devant tout le monde, en plus.", "Il y avait une chance sur mille d'échouer aussi mal. Bravo.", "C'est perdu. Ne les applaudissez pas, ils pourraient recommencer."],
  bande_nul: ["Égalité. Personne ne gagne. Tout le monde a perdu du temps.", "Ex æquo. Dans le fond, bien sûr."],
  bande_gage: ["Un gage. Pour quelqu'un. Ce quelqu'un, c'est vous.", "J'ai une petite mission. Elle est ridicule.", "Ne me remerciez pas."],
  bande_loi: ["Nouvelle loi ! Elle dure jusqu'à la fin de la prochaine épreuve.", "J'ai fait voter une loi. J'étais seul. Elle est passée."],
  bande_tribunal: ["L'épreuve est finie. Qui a craqué ? Dénoncez. C'est une tradition.", "La loi ! Quelqu'un l'a violée. Je veux un nom."],
  bande_innocent: ["Personne ? Vous mentez tous, ou vous êtes très forts. C'est tous.", "Aucun coupable. La police, ici, c'est quelque chose."],
  bande_reflexe: ["Le dernier paie. Attendez le signal. Et attention : je mens.", "Un bouton. Quand il est vert. Pas avant. Le dernier paie."],
  bande_tournee: ["Tournée ! Pour certains.", "Sur l'honneur. Je sais que vous n'en avez pas."],
  bande_sers: ["À la vôtre.", "Et ça, c'est pour vous.", "On ne discute pas. On obéit.", "Petite peine, grands coupables.", "Servez-vous. C'est un ordre."],
  bande_repos: ["Certains ont déjà eu leur part. Ils se reposent. Un verre d'eau, ça ne se refuse pas."],
  bande_donne: ["Distribuez. Soyez injustes.", "À qui le tour ? C'est vous qui choisissez. C'est grisant, hein."],
  bande_eau: ["Pause. Un grand verre d'eau pour tout le monde. C'est moi qui régale, c'est le robinet.", "De l'eau. Pour tous. Un flamant y passe sa vie, regardez comme il est frais."],
  bande_fin: ["C'est fini. Regardez-vous. On dirait une photo d'archives.", "Rideau ! Je vais dire des noms. Il y aura des larmes."],
  bande_roi: ["Le roi de la soirée ! Ou la reine. Je ne vois plus très bien.", "Applaudissez. Demain, personne ne s'en souviendra."],
  bande_adieu: ["Personne ne prend le volant. Vous dormez ici, vous marchez, ou vous appelez quelqu'un qui vous aime encore.", "Bonne nuit, la bande. Buvez de l'eau. Pas celle de la soupe."],
} as const;
/** For those nobody has noticed: that is worth something too. */
export const DISCRETS = ["A gardé les chips", "Sait où est la sortie", "A ri au mauvais moment", "N’a rien signé", "Témoin principal", "A tenu le mur", "Connaît le voisin", "Dit « j’y vais » depuis minuit", "A compris les règles à la fin", "Propriétaire du bon briquet", "Va rater son train", "Innocent, sur le papier"];
/** Little titles, for the end. */
export const TITRES: Record<string, string> = {
  roi: "A gagné la soirée", soif: "Le gosier de l’année", mouton: "Mouton noir", cible: "Sous tous les doigts", scene: "Bête de scène", donneur: "La main lourde", pari: "Flair de bookmaker", sage: "Resté digne", bavard: "Lanceur de tomates",
};
