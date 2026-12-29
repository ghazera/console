// What goes round the table, what is mimed under the lamp, and what Marcel says about both.

/** Drawn, guessed, drawn again: a small scene, never quite reasonable. */
export const MESSAGES = `Un pigeon qui passe son permis
Un croissant qui a peur du beurre
Un crabe à l’entretien d’embauche
Une grand-mère qui vole une moto
Un escargot en retard
Un poulpe qui joue de l’accordéon
Le Père Noël coincé dans l’ascenseur
Un dentiste chez le requin
Une vache sur un trampoline
Un vampire à la plage
Un chat qui repasse
Un homme qui épouse son grille-pain
Une girafe dans une Twingo
Un fantôme qui a le hoquet
Une baguette qui fait du yoga
Un homard qui commande un steak
Un mouton chez le coiffeur
Un facteur qui mord un chien
Une licorne aux impôts
Un cactus qui veut un câlin
Un ours qui fait de la trottinette
Un pingouin perdu dans un sauna
Une saucisse qui fuit un barbecue
Un roi sur les toilettes
Un hérisson qui gonfle des ballons
Un extraterrestre qui rate son créneau
Une taupe chez l’opticien
Un bébé qui conduit un bus
Un camembert à la salle de sport
Une chauve-souris qui a le vertige
Un cochon qui saute en parachute
Une sorcière en panne d’aspirateur
Un squelette au régime
Un éléphant qui se cache
Un plombier chez les sirènes
Une limace qui gagne un marathon
Un pirate qui a peur de l’eau
Un canard chez le notaire
Un lion qui mange une salade
Un moustique qui donne son sang
Une armoire qui tombe amoureuse
Un toréador face à un hamster
Un astronaute qui a oublié ses clés
Un juge avec un nez de clown
Une raclette qui explose
Un dinosaure qui prend le métro
Un fakir sur un oursin
Une poule qui couve une bombe
Un parachute qui a peur
Un zombie qui suit un régime sans cerveau
Un flamant rose qui a mal au genou
Un poisson rouge qui a tout oublié
Un cow-boy sur un caniche
Une tortue en excès de vitesse
Un moine en trottinette électrique
Un oignon qui pleure
Une abeille allergique au pollen
Un ninja qui a mis des tongs
Une momie qui se déroule
Un kangourou qui a perdu ses clés dans sa poche`.split("\n");

export interface MimeB {
  dit: string;
  epice?: true;
  m?: "verre" | "nuage" | "eau";
}
const M = (s: string, o: Omit<MimeB, "dit"> = {}): MimeB[] => s.trim().split("\n").map((dit) => ({ dit, ...o }));
/** To be shown without a word: what everybody has done, and hopes nobody saw. */
export const MIMES: MimeB[] = [
  ...M(`Une guêpe dans la voiture
Le vélo d’appartement
Changer une couette
Un créneau raté
Marcher sur un Lego
Le tapis de bagages
Un selfie de groupe
Des lentilles de contact
Le premier cours de ski
La porte qu’il fallait tirer
Un bébé dans l’avion
Le détecteur de fumée
Un éternuement qui ne vient pas
Monter un meuble en kit
Une raclette
Le portique de l’aéroport
Une statue
La photo d’identité
Un cheveu dans la soupe
Le prof de gym
La cabine d’essayage
Une crampe
Le karaoké
Un drone
Ouvrir des huîtres
La machine à pinces
Un ascenseur en panne
Le chat sur le clavier
Un somnambule
Mettre un jean trop petit
La piñata
Un arbitre
Le chewing-gum sous la chaussure
Une fuite d’eau
Se brûler avec une pizza
Une perruque
Un gendarme au rond-point
Un tricheur au poker
Un clown triste
Le dentiste
Une autruche
Un homard dans la casserole
Une machine à laver
Le parasol qui s’envole
Un yaourt sans cuillère
Le voisin qui fait des travaux
Un sushi avec des baguettes
Une oie en colère
Le tapis roulant qui s’arrête
Un tuyau d’arrosage
Un pigeon qui veut une frite
L’eau de la douche qui devient froide
La limbo
Un mammouth
Une trottinette qui n’a plus de batterie
Le facteur et le chien
La file d’attente à la Poste
Un mariage qui tourne mal
Un matelas pneumatique
La glace qui coule`),
  ...M(`Le strip-tease raté
La marche de la honte
Un slow avec son ex
Le soutien-gorge qui résiste
Un massage avec de l’huile
Se cacher dans un placard
Envoyer un message à la mauvaise personne
Le premier bisou`, { epice: true }),
  ...M(`Un bouchon qui casse
La gueule de bois
Porter quatre verres
Le dernier métro
Un cocktail trop fort
Le videur
Un cubi de vin`, { m: "verre" }),
  ...M(`Rouler un joint
Chercher un briquet
La fringale de trois heures
Le canapé qui avale
Une quinte de toux
Oublier ce qu’on disait
Des yeux très, très lourds`, { m: "nuage" }),
];

export const DIT_SALON = {
  bande_camps: ["Deux champions, et chacun a son camp. S'il perd, vous payez avec lui. C'est ça, l'amitié.", "Je coupe la salle en deux. Regardez bien votre moitié. Elle va vous décevoir.", "Choisissez votre camp. Non. Je choisis votre camp."],
  bande_montee: ["Je fais monter une table du fond. Deux d'entre vous, contre moi. Les autres regardent, et parient.", "La petite table. Deux chaises, et moi. J'ai déjà gagné, mais jouons.", "On apporte la table du fond. Elle colle un peu. Ne demandez pas."],
  b_carrelage: ["Mon carrelage est posé sur du vide. L'artisan était mon cousin. Restez en haut.", "La salle de bains du premier. Elle ne tient plus. Et vous êtes beaucoup trop.", "Poussez-vous. Non, vraiment. Poussez-vous."],
  b_carrelage_fin: ["Monsieur Lenoir, du dessous, mangeait sa soupe. Il en a vu d'autres.", "J'appelle le plombier. Il va encore pleurer.", "En bas, vous avez un voisin, un tapis, et des explications à donner."],
  b_frigo: ["Trois heures du matin. Je dors. Mon frigo, non. N'y pensez même pas.", "Je ferme les yeux. Cinq minutes. Personne ne touche à la raclette.", "J'ai compté les tranches de jambon. Il y en a trois. Bonne nuit."],
  b_frigo_vu: ["Qui est là ?", "Je vous ai vu.", "Retournez vous coucher !", "J'ai le sommeil léger. Et une lampe.", "C'est moi, ou le parquet a marché ?", "Lâchez ce cornichon."],
  b_frigo_fin: ["Mon frigo est vide. Vide ! Il restait une olive. C'était la mienne.", "On m'a volé ma raclette. Dans mon sommeil. Par des amis.", "Vous avez laissé un pot de moutarde. Et le pot est vide."],
  b_message: ["Je vous donne une phrase. Vous la dessinez. Le suivant devine. Et ça tourne. Et ça se dégrade.", "Dessinez, faites passer, devinez, faites passer. À la fin, on cherche le coupable.", "Un message, plusieurs mains. C'est comme ça qu'on perd des guerres."],
  b_message_tour: ["On fait passer !", "Et hop, au voisin. Pas de commentaire.", "Donnez. Oubliez. Recommencez.", "Ça tourne. Ça tourne mal."],
  b_message_voir: ["L'exposition est ouverte. N'approchez pas les enfants.", "Regardons ce que vous avez fait. Ensemble. C'est ça, le pire."],
  b_quarante: ["Deux équipes. L'un mime, son camp devine. Quarante secondes, et pas un mot.", "Un corps, quarante secondes, et des gens qui crient. C'est tout ce que je demande."],
  b_chaises: ["Des chaises, de la musique, et une chaise de moins. On a tous perdu un ami comme ça.", "Quand la musique s'arrête, vous vous asseyez. Quand elle ne s'arrête pas, vous ne vous asseyez pas. J'ai simplifié.", "Il manque une chaise. C'est fait exprès. C'est même tout le jeu."],
  b_chaises_feinte: ["Le disque saute. Il est vieux. Comme moi.", "Non, non. Continuez.", "C'était pour voir.", "Une poussière. Tournez."],
  b_chaises_dehors: ["Debout ? Dans ma salle ? Non.", "Une trappe, ça s'entretient. Je l'entretiens.", "Ils sont en bas. Il y a des coussins. Je crois.", "On resserre. Tournez."],
  b_chaises_fin: ["Une seule paire de fesses. Bravo à elle.", "Voilà quelqu'un de bien assis. C'est rare, à cette heure-ci.", "Gardez la chaise. Non, reposez-la."],
  b_pont: ["Un pont de verre. À chaque rangée, une dalle tient, l'autre non. Chacun de vous en connaît une. Dites la vérité. Ou autre chose.", "Vous savez tous quelque chose. Quelqu'un va tomber quand même. C'est ça, une bande.", "Regardez votre téléphone. Retenez. Et gardez votre tête habituelle, celle qui ment."],
  b_pont_pousse: ["Trop long. J'ai poussé.", "On avance ! Voilà, c'est fait.", "Un petit coup dans le dos. Ça aide."],
  b_pont_savait: ["Et pourtant, c'était su. Regardez-vous.", "Quelqu'un ici connaissait la réponse. Quelqu'un ici mange une olive.", "On me dit que c'était connu. Expliquez-vous.", "Tiens. Il y avait un témoin."],
  b_pont_ok: ["Vous êtes de l'autre côté. Moins nombreux, mais de l'autre côté.", "Applaudissez-les. Ils ont marché sur vos erreurs.", "Le pont est ouvert. Il était temps, il n'en reste rien."],
  b_pont_fin: ["Personne. Le pont a gagné. C'est un pont.", "Tout le monde est en bas. Au moins, vous êtes ensemble."],
  b_quarante_suite: ["Au tour des autres. Levez-vous. Dignement.", "Stop ! C'était très laid. Aux autres !", "On échange. Essuyez-vous.", "Bien. J'ai tout filmé. Au camp d'en face."],
} as const;
