// Everything Marcel says, and everything he asks. Read aloud ahead of time by tools/soiree/voix.py:
// a line is known by its place here ("gagne.3"), so its recording and its text stay together.

import { CONNAIS, DIT_DUELS, GAGES_DUEL, PATATES } from "./mots-duels.ts";
import { DIT_COMPTOIR, ENCHERES, SECONDES } from "./mots-comptoir.ts";
import { DIT_SALLE } from "./mots-salle.ts";
import { DIT_TETES, DUOS } from "./mots-tetes.ts";
import { DIT_LOOKS } from "./mots-look.ts";
import { CARTONS, DICTEE, DIT_IMPREVUS, METEOS, PAIRES, PUBS, REGLAGES } from "./mots-imprevus.ts";
import { DIT_BRICOLES } from "./mots-bricoles.ts";
import { DIT_ETATS } from "./mots-etats.ts";
import { DIT_CORPS } from "./mots-corps.ts";
import { DIT_FUMETTE, PENSEES } from "./mots-fumette.ts";
import { DIT_JURY } from "./mots-jury.ts";
import { DIT_BRAISE } from "./mots-braise.ts";
import { DIT_COMBAT } from "./mots-combat.ts";
import { DIT_CUISINE } from "./mots-cuisine.ts";
import { DIT_MAISON, GENS } from "./mots-maison.ts";
import { DIT_TABLE } from "./mots-table.ts";
import { DIT_VILLAGE } from "./mots-village.ts";
import { DIT_CAVE } from "./mots-cave.ts";
import { DIT_CESTQUI } from "./mots-cestqui.ts";
import { DIT_SOUS } from "./mots-sous.ts";
import { LIGNES_ABRI } from "./mots-abri.ts";
import { LIGNES_BOBINE } from "./mots-bobine.ts";
import { LIGNES_PENSION } from "./mots-pension.ts";
import { LIGNES_VICE } from "./mots-vice.ts";
import { LIGNES_LOGIS } from "./mots-logis.ts";
import { LIGNES_RECRE } from "./mots-recre.ts";
import { DIT_ACCUEIL } from "./mots-accueil.ts";
import { DIT_CHATEAU } from "./mots-chateau.ts";
import { DIT_TRAIN } from "./mots-train.ts";
import { DIT_TAULE } from "./mots-taule.ts";
import { DIT_ENQUETE } from "./mots-enquete.ts";
import { BILLETS, COMBIEN, DESIGNE, DIT_BANDE, DUOS_B, GAGES_B, LOIS, MOUTONS, QUIZ, TOURNEES } from "./bande/mots-bande.ts";
import { MESSAGES } from "./bande/mots-salon.ts";
import { DIT_DER } from "./mots-der.ts";
import { DIT_FLOTTE } from "./mots-flotte.ts";
import { DIT_VANNES } from "./mots-vannes.ts";
import { DIT_TORDUS } from "./mots-tordus.ts";
import { BLAGUES_MINO, CHAINES, DIT_VERSIONS, VERSIONS } from "./mots-versions.ts";
import { DIT_CAVE_NOIRE } from "./mots-noirs.ts";
import { DIT_NUIT } from "./mots-nuit.ts";
import { DIT_MONDE, VILLAGES } from "./mots-monde.ts";
import { DIT_GAGS, GARNITURES, INTERDITS, repliquesDialogues, SOUVENIRS } from "./mots-gags.ts";
import * as encore from "./mots-encore.ts";
import * as plus from "./mots-plus.ts";
import { DIT_TROMBINES } from "./mots-trombines.ts";
import { COURSES, DECORS, DIT_PALAIS, LUBIES } from "./mots-palais.ts";

export { TETES, type Tete } from "./mots-tetes.ts";

export type Mode = "verre" | "nuage" | "eau";
export type Ronde = "guet" | "allo" | "flash" | "judas" | "service" | "alliance" | "armada" | "telepathie" | "shaker" | "plateau" | "rire" | "mime" | "nous" | "flan" | "monstre" | "dessin" | "souffle" | "question" | "mot" | "prout" | "memory" | "labyrinthe" | "soleil" | "zapping" | "bruiteur" | "clown" | "envers" | "louche" | "detecteur" | "coussin" | "bombe" | "buffet" | "regard" | "gobe" | "signes" | "sourire" | "louvre" | "chante" | "cartes" | "nenuphars" | "lifting" | "guimauve" | "colonel" | "front" | "levres" | "secondes" | "statues" | "verlan" | "ardoise" | "philo" | "roule" | "fringale" | "episode" | "gps" | "pompiers" | "clin" | "dort" | "couloir" | "torches" | "hurle" | "broyeur" | "film" | Duel;
/** One against the other. */
export type Duel = "bataille" | "flotte" | "cestqui" | "western" | "sumo" | "colle" | "saucisson" | "boites" | "connais" | "patate" | "barbichette" | "goutte" | "garcon" | "pong" | "enchere" | "photo" | "limbo" | "jacques" | "smack" | "piou" | "escargots" | "intrus" | "vannes" | "doublage" | "proces" | "rot" | "caddie" | "traite" | "sourcils" | "hante" | "esprit" | "foot";

/** What he says, by occasion. */
export const DIT = {
  ...DIT_DUELS,
  ...DIT_TROMBINES,
  ...DIT_SALLE,
  ...DIT_GAGS,
  ...DIT_VERSIONS,
  ...DIT_COMPTOIR,
  ...DIT_TETES,
  ...DIT_LOOKS,
  ...DIT_PALAIS,
  ...DIT_IMPREVUS,
  ...DIT_JURY,
  ...DIT_TABLE,
  ...DIT_BRAISE,
  ...DIT_CUISINE,
  ...DIT_COMBAT,
  ...DIT_MAISON,
  ...DIT_CAVE,
  ...DIT_CESTQUI,
  ...DIT_SOUS,
  ...DIT_ACCUEIL,
  ...DIT_CHATEAU,
  ...DIT_TRAIN,
  ...DIT_TAULE,
  ...DIT_ENQUETE,
  ...DIT_BANDE,
  ...LIGNES_ABRI,
  ...LIGNES_BOBINE,
  ...LIGNES_VICE,
  ...LIGNES_PENSION,
  ...LIGNES_LOGIS,
  ...LIGNES_RECRE,
  ...DIT_DER,
  ...DIT_FLOTTE,
  ...DIT_VILLAGE,
  ...DIT_VANNES,
  ...DIT_TORDUS,
  ...DIT_CORPS,
  ...DIT_BRICOLES,
  ...DIT_ETATS,
  ...DIT_FUMETTE,
  ...DIT_MONDE,
  ...DIT_CAVE_NOIRE,
  ...DIT_NUIT,
  pensee: PENSEES.map((x) => x.dit),
  pensee_suite: PENSEES.map((x) => x.suite),
  ...DICTEE,
  duo: DUOS,
  deja_vu: plus.DEJA_VU,
  ouverture_verre: [
    "Bonsoir ! Moi, c'est Marcel. Flamant rose, animateur, légende. Ce soir, c'est vous deux contre moi. Vous réussissez, je bois. Vous ratez, vous trinquez. Que le meilleur foie gagne !",
    "Bonsoir bonsoir ! Marcel, pour vous servir. J'avais demandé une salle pleine. On m'a donné un canapé. Tant pis ! Vous jouez ensemble. Vous réussissez, je bois. Vous ratez, vous trinquez.",
  ],
  ouverture_nuage: [
    "Oh... Bonsoir. Il est tard, non ? Ou tôt. Moi, c'est Marcel. Ce soir, rien ne presse. Vous jouez ensemble. Et quand vous réussissez... c'est moi qui plane.",
    "Bonsoir, vous deux. Installez-vous. Non, mieux que ça. Voilà. Je suis Marcel. Je tiens sur une patte depuis ce matin, et je ne sais plus laquelle. On joue ensemble. Tranquille.",
  ],
  ouverture_eau: [
    "Bonsoir ! Moi, c'est Marcel. Ce soir, on tourne à l'eau, et c'est excellent pour mes plumes. Vous jouez ensemble. Vous réussissez, je bois un grand verre. Vous ratez, vous avez un gage.",
    "Bonsoir ! Marcel, flamant rose, frais comme un gardon. Ce soir, pas une goutte. On va quand même faire n'importe quoi.",
  ],
  attente: ["Prenez vos téléphones, et visez le carré. Avec l'appareil photo. Pas avec le pouce.", "J'attends encore quelqu'un. Je ne suis pas pressé. Enfin, un peu.", "Et de un ! Il m'en faut deux. Je suis flamant, pas magicien."],
  // --- Before each round -----------------------------------------------------------------
  telepathie: ["Télépathie ! Choisissez la même réponse, sans vous parler. Et sans froncer les sourcils, je vous vois.", "Télépathie. Une question, deux cerveaux, une seule réponse. Silence total."],
  shaker: ["Le shaker piégé ! L'un tient les bouteilles. L'autre tient la recette. Et personne ne montre son écran. Parlez vite, ça va sauter !", "Attention, cocktail explosif ! Un qui verse, un qui lit. Il faut tout se dire. Tout. Très vite."],
  plateau: ["Le plateau ! Chacun tient un bout. Penchez votre téléphone pour monter ou descendre. Et ne cassez rien, c'est à ma mère.", "On débarrasse ! Un plateau, deux serveurs. À vous de rester droits. Moi, j'ai arrêté d'essayer."],
  rire: ["Interdit de rire ! Allongez-vous, le téléphone posé sur le ventre. Si ça bouge, je le saurai.", "Interdit de rire. Téléphone sur le ventre, visage de marbre. Je vais raconter des blagues. Mes préférées, hélas."],
  mime: ["Le mime ! L'un voit les mots et les joue, sans un bruit. L'autre devine. Debout ! Ou presque.", "On mime ! Pas de mots, pas de sons, pas de dignité."],
  nous: ["Qui de nous deux ? Je pose la question, vous répondez en secret. Soyez d'accord. Ou soyez honnêtes.", "Qui de nous deux ! Répondez sans vous regarder. On réglera les comptes après."],
  flan: ["Vrai, ou flan ? Je vous raconte un truc. Mettez-vous d'accord. J'ai le droit de mentir, c'est mon métier.", "Vrai, ou flan ! Une seule réponse pour deux. Discutez, chuchotez, mais décidez."],
  monstre: ["Le monstre ! L'un dessine le haut, l'autre dessine le bas. Sans regarder. Ensuite, on assemble... et on assume.", "Dessinons un monstre. À deux, chacun sa moitié. La nature a fait pareil avec moi."],
  dessin: ["Dessin éclair ! L'un dessine, l'autre devine. Pas de lettres. Pas de chiffres. Pas de honte.", "Dessin ! Un artiste, un critique d'art. On échange au milieu."],
  souffle: ["Le souffle. Posez votre pouce. Suivez la lune. Quand elle grandit, inspirez. Quand elle se vide, laissez partir.", "On respire. Ensemble. Votre pouce sur l'écran, vos yeux sur la lune. C'est tout. C'est déjà beaucoup."],
  question: ["La grande question. Chacun défend son camp. Même si c'est absurde. Surtout si c'est absurde.", "Une grande question. Vous avez trente secondes chacun pour convaincre. Après, on vote. Et l'humanité avance."],
  mot: ["Petit mot. Finissez ma phrase, pour l'autre. Je lirai par-dessus votre épaule.", "Un petit mot. Écrivez, l'autre verra ça sur le mur. En très grand."],
  prout: ["Le prout furtif ! Je récite un poème. Vous, vous avez des choses à exprimer. Attendez un grand bruit, et lâchez tout dessous.", "Discrétion absolue ! Quand ça fait du bruit dehors, faites-en dedans. Si je vous entends, je me vexe."],
  memory: ["Le mémory du prout ! Retrouvez les paires. À l'oreille. Oui, à l'oreille.", "Dix cartes, cinq prouts. Écoutez bien, et retrouvez les paires."],
  labyrinthe: ["Urgence ! Astérion, le Minotaure, est coincé aux toilettes. Sans papier. L'un a le plan, l'autre a les jambes. Vite !", "Un labyrinthe, un Minotaure, un trône, zéro papier. Guidez-vous à la voix. Il compte sur vous."],
  soleil: ["Un, deux, trois, Minotaure ! Quand il danse, secouez le téléphone pour avancer. Quand il se retourne, statue !", "Volez-lui sa pizza ! Bougez pendant la musique. Et quand elle s'arrête... plus un poil."],
  zapping: ["Le zapping ! Le téléphone sur le ventre. Je lance des vidéos, vous ne riez pas. Bonne chance.", "Des vidéos, deux ventres, aucun sourire. C'est très scientifique."],
  bruiteur: ["Le bruiteur ! L'un fait le bruit, avec la bouche. L'autre devine. Et on respecte les voisins. Un peu.", "Faites-moi des bruits ! Pas de mots, pas de gestes, juste la bouche. Et beaucoup de courage."],
  clown: ["Fais-moi rire ! L'un s'allonge, l'autre fait le clown. Un ventre qui bouge, et c'est gagné.", "Ce soir, l'humoriste, c'est vous. Je prends des notes. Je prends surtout peur."],
  photo: ["Photomaton ! Faites-moi une tête. Pire que ça. Je m'occupe du reste du corps.", "Souriez ! Enfin non, grimacez. C'est pour le musée."],
  envers: ["J'ai un petit souci de voix. Écoutez bien, et dites-moi ce que j'ai dit. Moi, j'ai oublié.", "Mon micro fait n'importe quoi. À vous de traduire. Ensemble."],
  louche: ["À la louche ! Un chiffre chacun. Moi, je fais la moyenne de vos erreurs.", "Des chiffres ! Personne ne sait. C'est là que ça devient beau."],
  detecteur: ["Vrai, ou pipeau ? L'un raconte, l'autre renifle le mensonge.", "Le détecteur de mensonges ! Il est tout neuf. Enfin, il est à moi, donc il est cassé."],
  coussin: ["Le coussin péteur ! Un mot chacun, à tour de rôle. Si vous traînez, il explose.", "Un thème, un coussin, et la honte au bout. Parlez vite !"],
  bombe: ["Une bombe ! L'un l'a sous les yeux, l'autre a le journal. Personne ne montre son écran. Parlez, vite, et ne coupez pas n'importe quoi !", "On a livré un colis. Il fait tic tac. L'un le tient, l'autre lit le journal. Mettez-vous dos à dos. Moi, je serai derrière le rideau."],
  buffet: ["Touche pas au buffet ! Tout le marais a faim, et ça arrive par le chemin. Posez vos pièges, ensemble. Sauvez le saucisson !", "On attaque le pique-nique ! Chacun ses pièges, une seule caisse. Et je ne vous parle pas du gros, à la fin."],
  // --- With the eyes and the ears of the telephones ------------------------------------------------
  regard: ["Un œil sur Marcel ! Tant qu'un de vous deux me regarde, je ne bouge pas. Fermez les yeux chacun votre tour, et parlez-vous.", "Surveillez-moi ! Il me faut deux yeux ouverts, en permanence. Sinon... j'ai très envie de vos cacahuètes."],
  gobe: ["Gobe tout ! Votre tête, c'est la manette. Ouvrez grand la bouche, et mangez ce qui tombe. Mais pas le slip !", "À table ! J'envoie, vous gobez. Avec la bouche. La vraie. La vôtre."],
  signes: ["Marcel a dit ! Faites le signe avec la main, devant le téléphone. Mais seulement si je dis : Marcel a dit.", "Montrez-moi vos mains ! Elles sont propres ? Bon. Marcel a dit, vous faites. Marcel n'a pas dit... vous ne faites rien."],
  sourire: ["Qui rit, boit ! Je vous surveille dans le téléphone. Un sourire, un carton. Et j'ai préparé des numéros.", "Faites la gueule ! La caméra regarde vos bouches. Et moi, je vais être très drôle. C'est mathématique."],
  louvre: ["Le casse du Louvre ! Le monte-meuble marche à la voix. Faites : vrrr. Ensemble, pareil, et pas trop fort. Le gardien dort.", "On va chercher ma couronne ! Vous êtes les moteurs. Vrrr, chacun son côté. Et si je dis chut... plus un souffle."],
  chante: ["La grosse voix ! Je vous tourne le dos. Chantez, en suivant la ligne. Si c'est beau, je me retourne.", "Un fauteuil rouge, une ligne à suivre, et votre dignité. Chantez !"],
  // --- As at the fair --------------------------------------------------------------------------------
  cartes: ["Le grand bonneteau ! Regardez bien les cartes. Elles se retournent, elles se mélangent, et moi, je ricane.", "Des cartes ! Retenez tout. Ensuite, je triche. Mais avec élégance."],
  nenuphars: ["Tous sur le bon nénuphar ! J'annonce, vous sautez, et le reste coule. Vous aussi, si vous traînez.", "Le grand plouf ! Écoutez bien, sautez vite. L'eau est froide, et elle est habitée."],
  lifting: ["Le lifting ! Voilà le modèle, voilà ma tête. Tirez-moi la peau, jusqu'à ce que ça se ressemble.", "On me refait le visage ! Chacun sa moitié. Sans anesthésie. Et sans rire, si possible."],
  guimauve: ["Soirée guimauve ! Tournez la broche, tout doucement. Dorée, oui. Cramée, non.", "Le feu de camp ! Une guimauve chacun. Et si ça flambe, vous lâchez tout !"],
  colonel: ["Euh... J'ai un invité. Il est petit, il est roulé, et il crie. Voici le colonel Toncar.", "Je vous laisse avec le colonel. Faites tout ce qu'il dit. Moi, j'ai fait mon service dans un cendrier."],
  melange: ["Je mélange. Suivez bien ma plume.", "Et hop ! Et hop ! Et re-hop !", "Celle-ci passe là. Ou là. Je ne sais plus.", "Abracadabra ! C'est tout ce que je connais."],
  oeil: ["Quel œil !", "Quelle mémoire ! Moi, j'ai oublié la question.", "Les deux ! Vous avez marqué mes cartes ?", "Je suis ruiné. Bravo."],
  oeil_non: ["Perdu ! Elle était juste à côté.", "Non. Mais elle est jolie aussi.", "C'est ce que je voulais que vous pensiez."],
  plouf: ["Plouf !", "Elle est bonne ?", "Ne buvez pas la tasse. Pas celle-là.", "Mais non, ce n'est pas profond. Enfin, un peu."],
  accelere: ["On accélère !", "Plus vite ! Sans réfléchir ! Comme d'habitude !", "Attention, je deviens vicieux."],
  chacun: ["Un seul par nénuphar ! Séparez-vous. C'est temporaire."],
  tire_moi: ["Aïe ! Pas le bec !", "Ça tire ! Ça tire !", "Doucement ! C'est de la vraie peau !", "Je sens que je rajeunis. D'un seul côté."],
  lifte: ["C'est moi ! C'est tout moi !", "Magnifique. Je me demande en mariage.", "On dirait mon passeport."],
  lifte_non: ["Qui est ce monsieur ?", "On dirait ma tante. Celle qu'on n'invite plus.", "Appelez un chirurgien. Un vrai."],
  de_memoire: ["Et le dernier... de mémoire !"],
  flambe: ["Attention, ça va flamber !", "Oups ! J'ai remis de l'huile. Lâchez !", "Je sens que ça monte !"],
  dore: ["Dorée ! Comme moi, en août.", "Croustillante dehors, émue dedans.", "Parfaite. Je peux goûter ?"],
  crame: ["Ça sent le pneu.", "Ce n'est plus une guimauve. C'est un fusain.", "Repose en paix, petit nuage."],
  vent: ["Tiens, le vent se lève. Je dis ça, je ne dis rien."],
  // --- Chance ----------------------------------------------------------------------------------------
  machine: ["Une machine à sous ! Elle est à moi. Elle est truquée. Tirez !", "Qui veut jouer au bandit manchot ? C'est comme moi, sans les plumes."],
  machine_rien: ["Rien du tout ! La maison vous remercie.", "Perdu ! Rassurez-vous, elle a déjà mangé mon salaire."],
  machine_encore: ["Encore ! Elle a presque dit oui."],
  roue: ["La roue de l'infortune ! Lancez-la, tous les deux. Fort !", "On fait tourner ! ... La roue. Je parlais de la roue."],
  lot_marcel: ["C'est pour moi. Évidemment, que c'est pour moi.", "Cette machine ne m'aime pas.", "Encore moi ? Je demande un nouveau tirage !"],
  lot_vous: ["C'est pour vous ! Félicitations. Ou pardon.", "Ah ! Pour une fois que ce n'est pas moi !"],
  lot_tous: ["Tournée générale ! Personne n'est puni, tout le monde y passe."],
  lot_double: ["La prochaine épreuve compte double ! Ce n'est pas moi qui décide. Enfin, si."],
  lot_prout: ["Trois prouts ! Chez moi, c'est le gros lot."],
  lot_mino: ["Trois Minotaures ! Oh non. Il a entendu."],
  lot_bisou: ["Un bisou ! C'est le règlement. Je tiens la chandelle.", "Un bisou ! Sur la bouche, ou sur le front. Pas sur moi."],
  lot_gage: ["Un gage ! Le destin a parlé. Il a un petit cheveu sur la langue."],
  lot_rien: ["Rien ! C'est reposant, aussi, rien."],
  jackpot: ["Jackpot ! Non ! Mes économies ! Mes crevettes !"],
  apres_colonel: ["Il est parti ? ... Il me doit vingt euros.", "C'est un grand soldat. Il mesure neuf centimètres.", "Il s'est consumé trois fois pour la France."],
  // --- Colonel Toncar, a rolled one: another voice again ----------------------------------------------
  col_entre: ["Garde à vous ! Colonel Toncar ! Trente ans de feuilles, et toujours debout !", "Repos ! Non ! Pas repos ! Qui a dit repos ?", "Soldats ! Vous êtes tout mous ! C'est bien ! Continuez, mais au pas !"],
  col_sort: ["Rompez ! ... Non, revenez ! ... Non, rompez !", "Je vous laisse. J'ai une guerre à finir. Contre un paquet de chips.", "Repos ! Et aérez-moi cette pièce !"],
  col_secoue: ["Secouez-moi ça !"],
  col_statue: ["Plus un geste !"],
  col_retourne: ["Face contre terre ! Le téléphone ! Pas vous !"],
  col_debout: ["Garde à vous ! Téléphone debout !"],
  col_coups: ["Deux coups ! Pas trois !", "Trois coups ! Pas quatre !", "Cinq coups !"],
  col_rien: ["Ne touchez à rien !"],
  col_feuille: ["Trouvez-moi la feuille !"],
  col_roule: ["Roulez !"],
  col_tourne: ["Faites tourner !"],
  col_boulettes: ["Alerte ! Boulettes sur le canapé !"],
  col_chips: ["Ravitaillement ! Des chips !"],
  col_chacun: ["Chacun sa mission !"],
  col_oui: ["Bien !", "Exécution parfaite !", "Pas mal, les mollusques !", "J'ai une larme. C'est la fumée."],
  col_non: ["Zéro pointé, soldats !", "Lamentable !", "J'ai connu des plantes vertes plus rapides !", "Au trou ! ... On a un trou ?"],
  col_vite: ["Plus vite, les mollusques !", "On accélère ! Au pas de course ! Assis !"],
  col_gagne: ["Soldats ! Je vous remets la feuille d'honneur ! Ne la roulez pas."],
  col_perdu: ["Débandade ! Tous au canapé ! ... Vous y êtes déjà. C'est bien."],
  col_quiz: ["Instruction militaire ! Vrai, ou faux ?", "Question de culture ! Et de cultures !"],
  col_juste: ["Exact, soldat !", "Bonne réponse ! Marcel, une taffe ! C'est un ordre !"],
  col_faux: ["Négatif !", "Faux ! Vous me copierez cent fois : je suis un mollusque !"],
  col_ordre: ["Ordre du jour !", "Soldats, une mission !"],
  col_taffe: ["Une taffe, soldats ! Tranquille ! Ou un gage. Je ne juge pas. Enfin, si.", "Deux taffes ! Et entre les deux, on respire ! C'est l'air qui fait les hommes !", "Trois taffes ! Lentement ! Le premier arrivé n'a rien gagné !"],
  refus_camera: ["Pas de caméra ? D'accord. Je ferme les yeux, on fait autre chose."],
  refus_micro: ["Pas de micro ? Très bien. On va jouer sans vos cris."],
  cherche: ["Approchez. Encore. Je veux voir vos deux têtes.", "Je ne vois rien ! Allumez une petite lumière."],
  bouge: ["Je n'ai pas bougé.", "Quoi ? J'étais déjà là.", "Continuez, continuez. Fermez les yeux.", "C'est la pièce qui avance."],
  vole: ["Cacahuètes ! Elles sont à moi !"],
  garde: ["Vous n'avez pas cligné. C'est malsain.", "Mes yeux piquent, rien que de vous voir."],
  miam: ["Quel appétit !", "On dirait moi, à Noël.", "Et ça mâche, au moins ?"],
  beurk: ["Pas le slip !", "C'était à Astérion, ça.", "Recrachez !"],
  signe_oui: ["Marcel a dit : pouce en l'air !", "Marcel a dit : le V de la victoire !", "Marcel a dit : un doigt en l'air. Pas n'importe lequel !", "Marcel a dit : du métal !", "Marcel a dit : allô ?", "Marcel a dit : tope là !", "Marcel a dit : le poing !", "Marcel a dit : le signe de Jul ! Une moitié chacun.", "Marcel a dit : parfait !", "Marcel a dit : un cœur ! À deux, une main chacun, devant le même téléphone."],
  signe_non: ["Pouce en l'air !", "Le V de la victoire !", "Un doigt en l'air !", "Du métal !", "Allô ?", "Allez, tope là !", "Le poing !", "Le signe de Jul !", "Parfait !", "Un cœur, vite !"],
  piege: ["Je n'ai pas dit : Marcel a dit !", "Perdu ! C'était un piège. Il était gros, en plus."],
  resiste: ["Bien. Vous écoutez. C'est rare.", "Même pas une phalange ! Bravo."],
  doigt: ["Pardon ? Ce doigt-là ? À moi ?", "Oh ! Devant ma mère !"],
  carton: ["Carton jaune ! J'ai vu des dents !", "Carton ! Ça, c'était un sourire.", "Carton jaune ! Et une fossette !"],
  carton_rouge: ["Carton rouge ! Au vestiaire !"],
  marbre: ["Rien. Pas un sourire. Vous êtes morts à l'intérieur."],
  code: ["Il faut un code secret. ... Attendez. Essayez : Louvre."],
  code_oui: ["C'était vraiment Louvre. Je n'invente rien."],
  chut: ["Chut !", "Plus un bruit !"],
  couronne: ["J'ai ma couronne ! Je suis le roi de la crevette !"],
  bijou: ["Oups. Ça, c'était à Napoléon.", "Pas grave. Il en reste."],
  tourne: ["Je me retourne ! Qui a fait ça ?", "Je veux travailler avec vous !", "J'ai eu un frisson. Dans la patte."],
  tourne_non: ["Je reste de dos. C'est mieux pour tout le monde.", "Un chat est passé. Il pleurait.", "Merci. On vous rappellera. Non."],
  censure: ["Non, non, non. Article quarante-neuf, alinéa trois. Cette épreuve n'a jamais eu lieu."],
  censure_appel: ["Une motion de censure ? Il faudrait crier non. Ensemble. Très fort. Vous n'oseriez pas."],
  censure_oui: ["Renversé ! Je suis renversé ! Bon. Je paie double."],
  censure_non: ["Adopté ! La démocratie, c'est fatigant."],
  quoi: ["Au fait. Vous savez ce qu'on m'a dit, ce matin ?"],
  quoicoubeh: ["Quoicoubeh ! ... J'attendais ça depuis des années."],
  apagnan: ["Apagnan ! ... Je ne sais pas ce que ça veut dire. Mais ça fait du bien."],
  quoi_non: ["Rien ? Même pas un petit quoi ? ... Bon. Je bois pour oublier."],
  oeuf: ["Un œuf ? Sur ma scène ? ... Attendez. Il porte mon nœud papillon."],
  chauve: ["Il n'est pas chauve. Il est aérodynamique.", "Chauve ? Non. C'est son front qui est ambitieux."],
  prenom: ["On l'appelle comment ?"],
  prenom_ok: ["Adjugé ! Il a déjà honte."],
  prenom_deux: ["Vous n'êtes pas d'accord ? Alors les deux. Il s'en remettra."],
  fils: ["Ferme les yeux, fiston. Papa travaille.", "Ne regarde pas, mon fils. Enfin si, mais apprends.", "Il a applaudi ! Vous avez vu ? Il a applaudi !"],
  rouge: ["Mes yeux ? Quoi, mes yeux ? C'est le chlore.", "Je ne suis pas rouge. Je suis rose, en mieux.", "J'ai deux tomates cerises à la place des yeux. C'est la saison."],
  toux: ["Pardon. J'ai avalé un nuage.", "Ce n'est rien. C'est le nuage qui a fumé Marcel."],
  cravate: ["Ma cravate est sur mon front ? C'est pour aérer le cou.", "Vous êtes quatre. C'est bien, on va pouvoir jouer à la belote.", "J'ai le bec qui chauffe. On peut y faire des tartines."],
  num_sure: ["Bonjour. ... For sure. ... For sure, for sure, for sure.", "Avec ces lunettes, je ne vois rien. Mais quelle allure. For sure."],
  num_roule: ["Pour économiser le chauffage, j'ai mis un col roulé.", "J'ai un très, très long cou.", "Il fait noir. C'est normal ?"],
  num_bleu: ["Je suis tout bleu. Je suis tout nu. ... Comme d'habitude, en fait.", "C'est pour les Jeux de Paris. ... Comment ça, c'est fini ?"],
  num_laurent: ["Eh oh ! Ça va pas, de pousser les gens ? Tu veux qu'on s'explique ?", "Oh putain, Laurent ! ... Pardon, Laurent."],
  num_pharaon: ["Les pyramides ? C'était des prises de courant. Je l'ai entendu à la télé.", "J'ai reçu la facture. Quatre mille ans de retard."],
  num_marcel: ["C'est pas la capitale. ... C'est Marcel, bébé !", "Aïe. Mon genou."],
  num_louvre: ["Le mot de passe du Louvre ? ... Louvre.", "J'ai essayé avec ma banque. J'ai tapé : banque. ... Je suis riche."],
  num_age: ["Moi, tu me parles pas d'âge.", "J'ai mal au dos. J'ai mal à une patte. J'ai mal à l'autre. Mais tu me parles pas d'âge."],
  num_dissous: ["J'ai bien réfléchi. ... Je dissous.", "Ah ! Ça pique le nez !"],
  num_everest: ["Je l'ai fait. L'Everest. ... Enfin, le tabouret.", "J'en ai fait un documentaire. Il dure six heures."],
  mino_laurent: ["C'est moi. C'est Laurent."],
  mino_veau: ["Ce n'est pas le mien ! ... Il a mes yeux."],
  mino_chauve: ["Marcel ! ... Ton fils est chauve !"],
  mino_reveil: ["Hein ? Qui est là ? ... Ah. C'est la Joconde.", "J'ai entendu un moteur. Ou alors j'ai faim."],
  // --- What is at stake ----------------------------------------------------------------------
  double: ["Attention ! Celle-là compte double.", "Double mise ! Je sens que je vais le regretter.", "On double ! C'est écrit en tout petit dans mon contrat."],
  triple: ["Fois trois ! Qui a signé ça ?", "Triple ! Prévenez ma mère.", "Encore ? Ça fait beaucoup, là, non ?"],
  derniere: ["Dernière épreuve ! Et elle compte double."],
  gorgee: ["Une gorgée chacun. Une vraie, pas une piscine.", "Deux gorgées chacun. Et on trinque !", "Trois gorgées chacun ! Trinquez, doucement, c'est cher.", "Quatre gorgées chacun. Des petites !", "Cinq gorgées chacun. Je compte.", "Six gorgées chacun ! Prenez votre temps, la nuit est longue."],
  bouffee: ["Une taffe chacun, si le cœur vous en dit. Sinon, un gage. Personne ne juge, ici.", "Deux taffes chacun. Tranquillement. Ou un gage. C'est vous qui voyez.", "Trois taffes chacun. On respire entre les deux. Entre les trois."],
  quitte: ["Quitte, ou double ? Vous effacez tout, ou vous prenez deux fois plus.", "Je vous propose un marché. Quitte, ou double !"],
  quitte_oui: ["Quitte ! Je n'ai rien vu.", "Effacé ! Quel sang-froid."],
  quitte_non: ["Et voilà. Ça double.", "Double ! Ne dites pas que je ne vous avais pas prévenus."],
  // --- After ---------------------------------------------------------------------------------
  gagne: ["Bravo ! C'est pour moi.", "Bien joué. Je bois, puisqu'il le faut.", "Mais c'est qu'ils sont forts, ces deux-là !", "Vous avez triché. Je ne sais pas comment, mais avec élégance.", "Quelle équipe ! J'en ai la plume qui frise.", "D'accord. D'accord, d'accord, d'accord. À la vôtre.", "Magnifique ! Je suis vexé.", "Réussi ! Qui a autorisé ça ?", "Sublime. On dirait moi, jeune.", "Pas mal, non ? C'est français.", "For sure. C'est gagné. For sure."],
  perdu: ["Oh là là. Oh là là là là.", "C'est raté ! Mais c'était beau.", "Perdu ! Ne vous regardez pas comme ça, c'est de votre faute à tous les deux.", "Aïe. Même moi, j'ai eu mal.", "Raté ! On en rira demain. Moi, j'en ris maintenant.", "C'est non. Un non tendre, mais un non.", "Bon. On dira que c'était l'échauffement.", "Perdu. Ensemble. C'est ça, l'amour.", "Cheh ! ... Pardon. C'est sorti tout seul.", "Ce n'est pas que j'en ai marre, mais je suis un peu fatigué."],
  gage_annonce: ["Pour vous, ce sera un gage.", "J'ai un gage. Il est petit, mais il est vicieux.", "Un gage ! Je l'ai choisi avec amour."],
  pause: ["Pause ! Un grand verre d'eau pour tout le monde. Ce n'est pas une question.", "On s'arrête une minute. De l'eau. Je suis un oiseau des marais, je sais de quoi je parle.", "De l'eau, et un truc à grignoter. Marcel prend soin de vous. Marcel est formidable."],
  // --- As the night goes on -------------------------------------------------------------------
  verre_1: ["Je me sens très bien. Très, très bien.", "Ce projecteur est chaud. C'est le projecteur, hein.", "Je vous préviens, je tiens l'alcool. Je le tiens là, dans l'aile."],
  verre_2: ["Vous êtes beaux. Tous les quatre.", "J'ai failli être danseur, vous savez. J'avais la jambe. J'avais que ça.", "Pourquoi le sol fait ça ? Il ne faisait pas ça tout à l'heure.", "Je vous aime bien. Non mais je vous aime vraiment bien."],
  verre_3: ["Je ne suis pas saoul. C'est le décor qui penche.", "Je vais vous dire un secret. Je ne suis pas rose. C'est les crevettes.", "Qui a mis deux jambes au bout de moi ?", "Appelez ma mère. Dites-lui que j'ai réussi.", "J'ai gravi l'Everest, ce matin. ... Il y avait un tabouret, au sommet."],
  nuage_1: ["C'est joli, le silence. Oh pardon, je l'ai cassé.", "J'ai les plumes qui font des petites vagues.", "Vous avez remarqué que la lune, elle nous regarde aussi ?"],
  nuage_2: ["Attendez. Si je suis sur une patte... l'autre, elle est où ?", "J'ai oublié ce que je disais. C'était magnifique.", "Je pensais à un truc. Et le truc pensait à moi.", "Un nénuphar, est-ce que ça sait que ça flotte ?", "Les pyramides, c'était des prises de courant. Réfléchissez."],
  nuage_3: ["Je crois que je suis un étang.", "Le temps, c'est juste des moments qui font la queue.", "J'ai faim. J'ai faim depuis mille neuf cent quatre-vingt-sept.", "Chut. Écoutez. C'est mon genou. Il chante.", "Quelqu'un a des chips ? ... Quelqu'un est une chips ?"],
  eau_1: ["Je me sens hydraté comme jamais.", "Que de l'eau, ce soir. Je fais flic floc quand je marche."],
  eau_2: ["Je suis un aquarium avec un nœud papillon.", "Il faudra que je m'absente un instant. Un long instant."],
  eau_3: ["Si on me secoue, il pleut.", "Je ne marche plus, je clapote."],
  // --- Small words during a round -------------------------------------------------------------
  pareil: ["Pareil !", "La même !", "Un seul cerveau pour deux !", "Synchro !"],
  different: ["Ah non.", "Pas du tout.", "On s'est ratés de peu. De très loin.", "Vous vous connaissez ?"],
  vite: ["Plus que dix secondes !", "Vite, vite, vite !", "Dépêchez-vous, ça chauffe !"],
  encore: ["On inverse !", "Échangez les rôles !"],
  accord: ["Mettez-vous d'accord. Je peux attendre. J'ai une patte de rechange."],
  echange: ["On échange ! Et celle-ci est plus grosse.", "Deuxième colis ! Changez de place. Moi, je garde mon rideau."],
  faute: ["Non ! Pas ça !", "Ça a fait bip. Ça ne devait pas faire bip.", "Moins dix secondes ! Bravo.", "Je crois que c'était important, ça."],
  presse: ["Trente secondes ! Je ne dis pas ça pour vous presser. Si.", "Ça va sauter ! Je tiens à mes plumes !", "Trente secondes ! Respirez ! Mais vite !"],
  // The draw, what hangs on the hook, and what is wrong with it.
  bombe_tire: ["On ne choisit pas sa bombe. C'est elle.", "Messieurs-dames, les bombes ! Elles sont toutes fraîches.", "Le tapis tourne. Je ne regarde pas.", "Arrivage du jour !"],
  bombe_colis: ["Un colis. Il n'y a pas d'expéditeur. Il y a un tic.", "Livraison ! Signez ici. Courez là."],
  bombe_gateau: ["Un gâteau ! Ne soufflez surtout pas.", "Joyeux anniversaire. À qui ? On ne saura jamais."],
  bombe_cocotte: ["La cocotte. Ça mijote depuis mardi.", "Une cocotte-minute. Il vous reste un peu plus d'une minute."],
  bombe_canard: ["Le canard. Il a l'air gentil. C'est tout le problème.", "Un canard de bain. Dedans, ce n'est pas du savon."],
  bombe_jukebox: ["Le juke-box ! Il ne connaît qu'un morceau. C'est le dernier.", "Un juke-box. Ne mettez pas de pièce."],
  bombe_nain: ["Un nain de jardin. Il me fixe depuis tout à l'heure.", "Le nain. Il a tué un parterre de tulipes."],
  bombe_grille: ["Un grille-pain. Position huit.", "Le grille-pain. Les tartines sont au courant de tout."],
  bombe_gaz: ["Et elle gonfle. Comme moi à Noël. Lâchez la pression !", "Elle a du gaz. Je ne juge pas."],
  bombe_jus: ["Elle fait de l'électricité. Gardez le doigt dessus, parfois.", "Celle-ci pique. Déchargez-la, ou c'est elle qui vous décharge."],
  bombe_sonde: ["Elle pose des questions. Lisez bien avant de dire oui.", "Elle est bavarde. Et elle ne supporte pas qu'on l'ignore."],
  bombe_noir: ["Elle n'a pas de lumière. Cherchez avec le doigt.", "On n'y voit rien. Comme dans ma loge."],
  bombe_bougeotte: ["Elle ne tient pas en place. Je lui ai parlé, rien à faire.", "Elle a la bougeotte. Visez bien."],
  bombe_fond: ["Elle a un double fond. Je dis ça, je n'ai rien dit.", "Il y a autre chose dedans. Il y a toujours autre chose dedans."],
  bombe_tiroir: ["Un tiroir ! Je le savais. Je ne l'ai pas dit.", "Elle en avait gardé une pour la fin !", "Surprise ! Ce n'était pas fini."],
  // The record, at the end of the song.
  chante_disque: ["J'ai tout enregistré. Ne me remerciez pas.", "Et maintenant, le disque ! Pressé cette nuit, regretté demain.", "Silence, on écoute. Ce que vous allez entendre est vraiment sorti de vous.", "J'avais laissé le micro ouvert. Exprès."],
  chante_remix: ["Et voici la version pour la radio.", "J'ai fait un petit arrangement. Je n'ai pas le diplôme.", "Attendez, j'ai mieux. J'ai touché aux boutons."],
  chante_adieu: ["Le disque est brûlé. Il n'en reste aucune trace. Merci qui ?", "Je l'aurais bien gardé. Le voisin a préféré que non.", "Je n'ai rien à ajouter. Mes oreilles non plus."],
  desamorce: ["Un drapeau ? J'ai eu peur d'un drapeau ? Bravo !", "Désamorcée ! Je peux rouvrir les yeux ?", "Elle ne fait plus tic. Elle ne fait plus tac. Vous êtes des génies !"],
  saute: ["J'ai perdu mes sourcils. J'en avais, des sourcils ?", "Voilà. Je suis cuit. À point.", "Tout va bien. Ça sent juste un peu le poulet."],
  gros: ["Oh non. Il a senti la pizza.", "Cachez le fromage ! C'est lui !", "Astérion ! On avait dit : pas ce soir !"],
  vague: ["Il y en a d'autres !", "Ça continue !", "Regardez-moi ces petites pattes."],
  mange: ["Mon saucisson !", "Pas la tarte !", "Ils ont pris mon sandwich !"],
  buffet_oui: ["Le buffet est sauf ! Qui veut une chips ?", "Tout est là ! Même l'olive !"],
  buffet_non: ["Il ne reste que la nappe.", "Tout. Ils ont tout mangé. Même les serviettes."],
  casse: ["Ça, c'était un cadeau.", "Oups !", "Du cristal !", "Personne n'a rien vu."],
  explose: ["Boum ! J'en ai partout."],
  reussi_shaker: ["Ah ! C'est imbuvable. J'adore."],
  ri: ["Ah ! Ça a bougé !", "J'ai vu un ventre !", "Quelqu'un a ri, là-bas !"],
  chute: ["C'est à vous de parler.", "Changez de côté !", "Et maintenant... votez."],
  devine: ["Bien vu !", "Exactement !", "En plein dans le mille !", "Quel talent !"],
  devine_non: ["Eh non.", "Raté, détective.", "Pas du tout. Mais j'aime l'idée."],
  repere: ["Qui a fait ça ?", "J'ai entendu quelque chose.", "Ce n'était pas le parquet, ça.", "Je sens comme une présence."],
  paire: ["Une paire !", "De la même famille !", "Celui-là, je le connais !", "Quelle oreille !"],
  pardon: ["Pardon. C'était le parquet.", "Excusez-moi. C'est les crevettes.", "Ce n'était pas moi. C'était la plante.", "Celui-là, je le dédie à ma mère.", "Oh. Il est sorti tout seul."],
  flop: ["Merci, merci. Je suis là jusqu'à jeudi.", "J'en ai d'autres. C'est bien ça, le problème.", "Personne ? Bon.", "En Camargue, elle marche très bien.", "Riez pas, ça m'arrange."],
  clip: ["Attention, celle-là est dangereuse.", "On lance. Mâchoires serrées.", "Suivante ! Respirez par le nez."],
  clip_panne: ["La vidéo boude. Tant pis, je m'en charge.", "Pas de vidéo. Mais vous avez moi. Désolé."],
  clic: ["Magnifique ! Je pleure. De joie, je crois.", "Oh, les beaux mariés !", "Ça, c'est pour le frigo.", "Le musée vient de fermer. Exprès."],
  telephone: ["Allô, maman ? ... Oui, je travaille. ... Non, ils ne sont pas venus pour moi. Ils avaient un canapé. ... Moi aussi. Bisous.", "Allô ? ... Non, vous êtes chez Marcel. ... Non, je ne vends pas de trottinette. ... Combien ?", "Allô, docteur ? ... Oui, ça a recommencé. ... Rose, toujours. ... D'accord. J'arrête les crevettes. Demain.", "Allô ? ... Mon compte formation ? ... Monsieur, je suis un oiseau.", "Allô ? ... Mon colis ne rentre pas dans la boîte aux lettres ? ... Normal. C'est un piano."],
  apres_mino: ["C'était Astérion. Il vit dans les murs.", "Avant, il avait un autre nom. Il a changé pour celui-là. Ça lui va mieux.", "On ne l'a pas invité. On ne l'invite jamais. Il est toujours très bon.", "Il faut aérer. Quelqu'un peut aérer ?", "Quel artiste. Quelle odeur, mais quel artiste."],
  // --- Astérion, the Minotaur: another voice ------------------------------------------------------
  mino_entre: ["Meuh ! Pardon. Bonsoir.", "C'est moi ! Astérion ! J'ai mis mon plus beau caleçon.", "Quelqu'un a commandé un Minotaure ?", "Musique ! J'ai les hanches qui chauffent."],
  mino_sort: ["Voilà. C'était l'artiste.", "Je vous le laisse. C'est cadeau.", "Deux euros, ce caleçon ! Au vide-grenier ! Deux euros !", "Merci, public ! Je retourne dans mon labyrinthe."],
  mino_secours: ["Y a quelqu'un ? Y a plus de papier !", "Dépêchez-vous ! J'ai les sabots qui gonflent !", "Je suis assis là depuis l'Antiquité !", "Je sens que vous approchez. Enfin, je sens surtout moi."],
  mino_merci: ["Merci ! Vous êtes des héros. Ne respirez pas.", "Triple épaisseur ! Vous me gâtez."],
  mino_vu: ["Toi ! Tu as bougé !", "J'ai vu une fesse !", "Une statue, ça ne transpire pas !", "Hop hop hop ! On recule !"],
  mino_faim: ["Ça sent la pizza ! C'est pour qui ?", "Je viens juste goûter !"],
  mino_repart: ["D'accord, d'accord ! Je vais commander.", "Aïe ! Bon. Je n'avais pas si faim."],
  mino_vole: ["Ma pizza ! ... Bon. D'accord. Mais on partage."],
  // --- The end ---------------------------------------------------------------------------------
  fin_verre: ["Stop ! Je me rends. Vous m'avez vidé, au sens propre. Vous avez gagné. Vous êtes la meilleure équipe de ce canapé.", "C'est fini. C'est moi qui gagne, et ce n'est pas glorieux. Dernier gage, le grand, pour vous deux."],
  fin_nuage: ["Je crois... que je m'endors. Vous avez gagné. Gardez la lune. Elle est à vous.", "C'est la fin. Ou le début, à l'envers. Dernier gage pour vous. Le plus doux."],
  fin_eau: ["Je déborde ! Vous avez gagné. Je vais dormir dans la baignoire.", "C'est fini, et c'est Marcel qui gagne, à jeun, avec panache. Dernier gage pour vous deux."],
  bilan: ["Voilà votre nuit. Encadrez-la.", "Et voilà le tableau de la soirée. Il est beau. Il est un peu penché, mais il est beau."],
  adieu: ["Personne ne conduit ce soir. Bonne nuit, les amoureux.", "Buvez de l'eau, fermez la porte, et ne me réveillez pas. Bonne nuit."],
  sommeil: ["Non... Encore cinq minutes, maman."],
} as const satisfies Record<string, readonly string[]>;
export type Occasion = keyof typeof DIT;

/** Who one can be tonight, and how he greets them. */

/** Same question, same answer. The last word is for the odd ones, after midnight. */
export const TELEPATHIE: { dit: string; choix: [string, string, string, string]; nuage?: true }[] = [
  { dit: "Il est trois heures du matin. On mange quoi ?", choix: ["Des pâtes", "Un kebab", "Du fromage", "Rien, on dort"] },
  { dit: "Un animal qui ferait un très mauvais serveur.", choix: ["Le poulpe", "L'éléphant", "Le chat", "Le paresseux"] },
  { dit: "On part demain. Où ça ?", choix: ["Au soleil", "À la montagne", "Au Japon", "Sous la couette"] },
  { dit: "Le bruit le plus agaçant du monde.", choix: ["Le moustique", "Le réveil", "La perceuse du voisin", "Quelqu'un qui mâche"] },
  { dit: "On ouvre un restaurant. On sert quoi ?", choix: ["Des crêpes", "Des burgers", "Des sushis", "Que des desserts"] },
  { dit: "Le super pouvoir le plus inutile.", choix: ["Parler aux pigeons", "Voler, mais très bas", "Être invisible la nuit", "Deviner l'heure"] },
  { dit: "Une chose à sauver de l'incendie. Les gens sont déjà dehors.", choix: ["Le téléphone", "La console", "Les photos", "Le fromage"] },
  { dit: "La meilleure odeur.", choix: ["Le pain chaud", "La pluie", "L'essence", "Le café"] },
  { dit: "Qui invite-t-on à dîner ?", choix: ["Un pirate", "Un fantôme", "Un président", "Un pingouin"] },
  { dit: "Le pire endroit pour éternuer.", choix: ["Un enterrement", "Un baiser", "Un selfie", "Une bibliothèque"] },
  { dit: "On adopte un animal. Lequel ?", choix: ["Un chat", "Un chien", "Une chèvre", "Un truc à écailles"] },
  { dit: "La chanson du réveil idéale.", choix: ["Du rock", "Du piano", "Un générique de dessin animé", "Le silence"] },
  { dit: "Que met-on sur la pizza ?", choix: ["De l'ananas", "Trois fromages de plus", "Des frites", "Un œuf"] },
  { dit: "On cambriole une banque. Quel déguisement ?", choix: ["Des clowns", "Des grands-mères", "Des bananes", "Des policiers"] },
  { dit: "La couleur d'un lundi.", choix: ["Gris", "Marron", "Bleu", "Transparent"], nuage: true },
  { dit: "Quel légume dirigerait le monde ?", choix: ["Le poireau", "L'aubergine", "La patate", "Le chou"], nuage: true },
  { dit: "Si la lune avait un goût.", choix: ["Le citron", "Le beurre", "La craie", "Le camembert"], nuage: true },
  { dit: "Que se disent les poissons quand on tourne le dos ?", choix: ["Ils se moquent", "Ils prient", "Ils comptent", "Glou"], nuage: true },
  { dit: "Le meuble le plus gentil de la maison.", choix: ["Le canapé", "Le frigo", "Le lit", "Le petit tabouret"], nuage: true },
  { dit: "De quoi rêve un escargot ?", choix: ["De vitesse", "De salade", "D'un appartement", "De pluie"], nuage: true },
  { dit: "Le son d'un nuage qui se cogne.", choix: ["Pouf", "Plop", "Fuit", "Rien du tout"], nuage: true },
  { dit: "On devient une plante. Laquelle ?", choix: ["Un cactus", "Un saule", "Un tournesol", "De la mousse"], nuage: true },
  { dit: "Le pire endroit pour péter.", choix: ["L'ascenseur", "Le cours de yoga", "Un mariage", "Sous la couette"] },
  { dit: "Le Minotaure vient dîner. On lui sert quoi ?", choix: ["Des lentilles", "Une pizza", "Tout, sauf du steak", "Du foin"] },
  { dit: "Le meilleur cri de guerre.", choix: ["Meuh", "À table", "Maman", "Prout"] },
  { dit: "On appelle notre chien comment ?", choix: ["Jean-Pierre", "Croquette", "Brutus", "Le chien"] },
  { dit: "Un trésor à deux euros, au vide-grenier.", choix: ["Une lampe moche", "Un vieux jeu vidéo", "Un nain de jardin", "Une seule botte"] },
  { dit: "La tenue idéale pour danser.", choix: ["En caleçon", "En costume", "En peignoir", "En Minotaure"] },
  { dit: "Le prout parfait dure combien de temps ?", choix: ["Une seconde", "Dix secondes", "Toute la nuit", "Il ne finit jamais"], nuage: true },
  { dit: "Le Minotaure pense à quoi, le soir ?", choix: ["À sa mère", "À la sortie", "À un gratin", "À rien, meuh"], nuage: true },
  { dit: "Le Louvre change son mot de passe. Il met quoi ?", choix: ["Louvre2", "Joconde", "1234", "Azerty"] },
  { dit: "On grimpe l'Everest. On emmène qui ?", choix: ["Un cuisinier", "Un caméraman", "Maman", "Personne, on reste"] },
  { dit: "Le pire appel de la journée.", choix: ["Le compte formation", "La banque", "Maman", "Le numéro masqué"] },
  { dit: "On nous donne un ministère. Lequel ?", choix: ["Les siestes", "Les fromages", "Les câlins", "La raclette"] },
  { dit: "Le fils de Marcel est chauve. On lui offre quoi ?", choix: ["Un bonnet", "Une perruque", "De la crème solaire", "Un miroir"] },
];

/** The one who asks looks at both. The last ones are for when the children are not there. */
export const NOUS: { dit: string; epice?: true }[] = [
  { dit: "Qui met le plus de temps à être prêt ?" }, { dit: "Qui prend toute la couette ?" }, { dit: "Qui s'endort devant le film ?" }, { dit: "Qui a dit je t'aime en premier ?" }, { dit: "Qui survivrait le plus longtemps sur une île déserte ?" },
  { dit: "Qui parle aux animaux dans la rue ?" }, { dit: "Qui boude le mieux ?" }, { dit: "Qui a toujours froid ?" }, { dit: "Qui perd toujours ses clés ?" }, { dit: "Qui mange dans l'assiette de l'autre ?" },
  { dit: "Qui chante le plus fort, et le plus faux ?" }, { dit: "Qui répond jamais, quand le téléphone sonne ?" }, { dit: "Qui rit à ses propres blagues ?" }, { dit: "Qui pleurerait devant un dessin animé ?" }, { dit: "Qui dit cinq minutes, et revient dans une heure ?" },
  { dit: "Qui aurait le premier rôle dans le film de votre vie ?" }, { dit: "Qui se ferait avoir par une arnaque ?" }, { dit: "Qui cuisine le mieux ?" }, { dit: "Qui a le plus mauvais caractère au réveil ?" }, { dit: "Qui demande son chemin ?" },
  { dit: "Qui a craqué en premier ?" }, { dit: "Qui ronfle, et dit que non ?" }, { dit: "Qui finirait président ?" }, { dit: "Qui finirait en prison ?" },
  { dit: "Qui fait le premier pas ?", epice: true }, { dit: "Lequel de vous deux embrasse le mieux ?", epice: true }, { dit: "Qui a les mains les plus baladeuses ?", epice: true }, { dit: "Qui envoie les messages les plus osés ?", epice: true }, { dit: "Qui a les idées les plus coquines ?", epice: true }, { dit: "Qui regarde l'autre sous la douche ?", epice: true }, { dit: "Qui dit j'ai mal à la tête ?", epice: true }, { dit: "Qui craque au moindre bisou dans le cou ?", epice: true },
  { dit: "Qui pète au lit, et accuse l'autre ?" }, { dit: "Qui finirait perdu dans un labyrinthe ?" }, { dit: "Qui revient du vide-grenier avec n'importe quoi ?" }, { dit: "Qui passe le plus de temps aux toilettes ?" }, { dit: "Qui aurait un fou rire à un enterrement ?" },
  { dit: "Qui parle en dormant ?" }, { dit: "Qui mangerait un truc tombé par terre ?" }, { dit: "Qui ferait le meilleur Minotaure ?" }, { dit: "Qui danse en caleçon quand personne ne regarde ?" }, { dit: "Qui se réveille en premier, et fait du bruit exprès ?" },
  { dit: "Qui a le mot de passe le plus nul ?" }, { dit: "Qui cliquerait sur le faux message du colis ?" }, { dit: "Qui mettrait un col roulé, plutôt que d'allumer le chauffage ?" }, { dit: "Qui tombe toujours dans le piège du quoi ?" },
];

/** True things and tall tales. `suite` is what he answers when the truth comes out. */
export const FLAN: { dit: string; vrai: boolean; suite: string }[] = [
  { dit: "À la naissance, les flamants roses sont gris.", vrai: true, suite: "C'est vrai. Et je ne veux pas en parler." },
  { dit: "Le wombat fait des crottes en forme de cube.", vrai: true, suite: "Vrai ! Ça s'empile très bien." },
  { dit: "La pieuvre a trois cœurs.", vrai: true, suite: "Vrai. Et elle se fait plaquer trois fois." },
  { dit: "L'animal national de l'Écosse, c'est la licorne.", vrai: true, suite: "Vrai ! Avec la jupe, tout s'explique." },
  { dit: "La tour Eiffel est plus grande en été.", vrai: true, suite: "Vrai. Le fer se dilate. Quelques centimètres de fierté." },
  { dit: "Sur Vénus, une journée dure plus longtemps qu'une année.", vrai: true, suite: "Vrai. Et le lundi, là-bas, c'est interminable." },
  { dit: "Il y a plus d'arbres sur Terre que d'étoiles dans la Voie lactée.", vrai: true, suite: "Vrai. Environ trois mille milliards d'arbres. J'ai recompté." },
  { dit: "Cléopâtre est plus proche de nous que de la grande pyramide.", vrai: true, suite: "Vrai ! La pyramide avait déjà deux mille cinq cents ans." },
  { dit: "Les homards font pipi par la tête.", vrai: true, suite: "Vrai. Et ils trouvent ça séduisant." },
  { dit: "En Suisse, on n'a pas le droit d'avoir un seul cochon d'Inde.", vrai: true, suite: "Vrai. Il lui faut un copain, c'est la loi." },
  { dit: "Les chats ne sentent pas le goût du sucre.", vrai: true, suite: "Vrai. Voilà pourquoi ils sont comme ça." },
  { dit: "La banane est une baie, mais pas la fraise.", vrai: true, suite: "Vrai. Les botanistes boivent plus que moi." },
  { dit: "Nintendo est né la même année que la tour Eiffel.", vrai: true, suite: "Vrai ! Et au début, ils faisaient des cartes à jouer." },
  { dit: "Les loutres de mer se tiennent la patte pour dormir.", vrai: true, suite: "Vrai. Prenez-en de la graine." },
  { dit: "Le poisson rouge a trois secondes de mémoire.", vrai: false, suite: "Flan ! Il se souvient des mois. Et il vous en veut." },
  { dit: "Les Vikings portaient des casques à cornes.", vrai: false, suite: "Flan ! C'est l'opéra qui a inventé ça." },
  { dit: "On voit la muraille de Chine depuis la Lune, à l'œil nu.", vrai: false, suite: "Flan ! Elle est longue, mais elle est toute fine." },
  { dit: "L'autruche met la tête dans le sable quand elle a peur.", vrai: false, suite: "Flan ! C'est ma cousine, elle est vexée." },
  { dit: "Le taureau déteste la couleur rouge.", vrai: false, suite: "Flan ! Il la voit à peine. C'est le chiffon qui bouge." },
  { dit: "On n'utilise que dix pour cent de son cerveau.", vrai: false, suite: "Flan ! On utilise tout. Mal, mais tout." },
  { dit: "La girafe a plus d'os dans le cou que vous.", vrai: false, suite: "Flan ! Sept, comme vous. Moi, j'en ai bien plus." },
  { dit: "Un chewing-gum avalé reste sept ans dans le ventre.", vrai: false, suite: "Flan ! Il ressort comme tout le monde." },
  { dit: "Un petit verre, ça réchauffe quand il fait froid.", vrai: false, suite: "Flan ! On croit avoir chaud, et on se refroidit." },
  { dit: "Un café bien serré, ça dessaoule.", vrai: false, suite: "Flan ! On est juste saoul, et réveillé." },
  { dit: "La foudre ne tombe jamais deux fois au même endroit.", vrai: false, suite: "Flan ! La tour Eiffel la prend plusieurs fois par an." },
  { dit: "Les carottes font voir dans le noir.", vrai: false, suite: "Flan ! C'est une vieille ruse de guerre des Anglais." },
  { dit: "Les harengs se parlent en pétant.", vrai: true, suite: "Vrai ! C'est très sérieux. Des chercheurs ont eu un prix pour ça." },
  { dit: "Dans la légende, le Minotaure s'appelait Astérion.", vrai: true, suite: "Vrai ! Et il n'avait rien demandé à personne." },
  { dit: "Un pet, ça peut prendre feu.", vrai: true, suite: "Vrai. N'essayez pas. J'ai essayé." },
  { dit: "Les flamants roses mangent la tête à l'envers.", vrai: true, suite: "Vrai ! Et je digère à l'endroit. En général." },
  { dit: "Les vaches ont des meilleures amies.", vrai: true, suite: "Vrai. Et quand on les sépare, elles stressent. Comme vous." },
  { dit: "On a longtemps mis du cachalot dans le parfum.", vrai: true, suite: "Vrai ! Ça s'appelle l'ambre gris. Et ça vient de son ventre." },
  { dit: "Les chauves-souris sont aveugles.", vrai: false, suite: "Flan ! Elles voient très bien. Elles vous ont vus." },
  { dit: "Le caméléon change de couleur pour se cacher du décor.", vrai: false, suite: "Flan ! C'est surtout pour séduire. Moi, j'ai choisi rose, et j'attends." },
  { dit: "La nuit, les vaches dorment toujours debout.", vrai: false, suite: "Flan ! Pour bien dormir, elles se couchent. Et personne ne les pousse." },
  { dit: "Un audit l'a révélé : le mot de passe des caméras du Louvre, c'était Louvre.", vrai: true, suite: "Vrai ! Le mien, c'est crevette. Oubliez ce que je viens de dire." },
  { dit: "E.D.F. s'est déclaré, dans le journal, fournisseur officiel des pharaons.", vrai: true, suite: "Vrai ! Une pleine page, pour répondre à un chanteur." },
  { dit: "Un ministre a remplacé sa cravate par un col roulé, pour économiser le chauffage.", vrai: true, suite: "Vrai ! Et on lui en parle encore." },
  { dit: "La mascotte des Jeux de Paris était un camembert.", vrai: false, suite: "Flan ! C'était un bonnet. Avec des baskets. Le camembert a été recalé." },
];

/** Every kind of wind there is, each with its own recording. */
export const PETS = { trompette: "La trompette", tuba: "Le tuba", rafale: "La mitraillette", timide: "Le timide", mouille: "Le risqué", ballon: "Le ballon", question: "La question", moteur: "Le moteur", fantome: "Le fantôme", cathedrale: "La cathédrale", canard: "Le canard", bouquet: "Le bouquet final" } as const;
export type Pet = keyof typeof PETS;

/** Jokes for faces of marble. A pause is worth more than a word; sometimes the last word is not one. */
export const BLAGUES: (string | { dit: string; pet: Pet })[] = [
  "Que fait une fraise sur un cheval ? ... Tagada, tagada, tagada.",
  "C'est l'histoire d'un pingouin qui respire par les fesses. ... Un jour il s'assoit. ... Voilà.",
  "Quel est le comble pour un électricien ? ... De ne pas être au courant.",
  "Pourquoi les plongeurs plongent-ils en arrière ? ... Parce que sinon, ils tombent dans le bateau.",
  "J'ai connu un flamant qui avait deux pattes gauches. ... Il tournait. ... Il tourne encore.",
  "Que dit un citron qui braque une banque ? ... Pas un zeste. Je suis pressé.",
  "Deux grains de sable arrivent à la plage. ... Ouh là. C'est blindé, aujourd'hui.",
  "Quel est l'animal le plus heureux ? ... Le hibou. Parce que sa femme est chouette.",
  "C'est un steak haché qui marche dans la forêt. ... Il voit un autre steak haché. Il dit : oh ! Un steak haché. ... L'autre répond : oh ! Un steak haché qui parle.",
  "Qu'est-ce qui est jaune, et qui attend ? ... Jonathan.",
  "Ma mère m'a dit : tiens-toi droit. ... Je suis un flamant, maman. Regarde mon cou.",
  "Pourquoi les flamants lèvent une patte ? ... Parce que s'ils levaient les deux, ils tomberaient.",
  "Quel est le fruit préféré des profs d'histoire ? ... Les dates.",
  "Un jour, j'ai voulu faire un régime de crevettes. ... Je suis devenu rose. ... De honte.",
  "Que fait une vache qui ferme les yeux ? ... Du lait concentré.",
  "J'ai un ami canard. Il est médecin. ... Tout le monde le consulte, et tout le monde dit : quoi ? ... Lui aussi.",
  "Que dit une imprimante dans l'eau ? ... J'ai papier. ... J'ai papier !",
  "Bruit de pet. ... Non, rien. ... J'annonçais juste le programme. ... Prout.",
  "Regardez votre partenaire. ... Maintenant, imaginez une loutre, avec exactement cette tête. ... Avec un petit cartable.",
  "Je vais maintenant imiter un pigeon amoureux. ... Rou. Rourou. ... Rourourourou. ... Il est seul, le pauvre.",
  { dit: "Toc, toc. ... Qui est là ?", pet: "tuba" },
  { dit: "C'est l'histoire d'un pet qui voulait rester discret.", pet: "timide" },
  { dit: "J'ai retenu un pet pendant tout un dîner. ... Le lendemain, j'étais en Belgique.", pet: "bouquet" },
  { dit: "Et maintenant, une minute de silence.", pet: "question" },
  { dit: "Mon psy m'a dit : videz votre sac. ... Il a regretté.", pet: "mouille" },
  { dit: "Que dit un flamant qui a mangé du cassoulet ?", pet: "cathedrale" },
  { dit: "Écoutez. C'est le chant de la crevette, au lever du soleil.", pet: "canard" },
  { dit: "Regardez-vous amoureusement. ... Plus près. ... Voilà. Et là, l'un de vous fait ça.", pet: "ballon" },
  "Quel est le comble, pour un Minotaure ? ... Se perdre dans un magasin de meubles. ... Il y est encore.",
  "J'ai demandé à Astérion de garder le labyrinthe. ... Il l'a vendu. Au vide-grenier. ... Deux euros.",
  "Comment appelle-t-on un chien sans pattes ? ... On ne l'appelle pas. On va le chercher.",
  "Que fait un yaourt dans un musée ? ... Rien. Mais il est très cultivé.",
  "J'ai un ami qui a peur des ascenseurs. ... Il fait tout pour les éviter. ... Il prend des mesures. Enfin, des marches.",
  "Que dit un Minotaure qui a trouvé la sortie ? ... Meuh. ... Il dit toujours meuh. C'est un Minotaure.",
  "Vous connaissez l'histoire du lit vertical ? ... C'est une histoire à dormir debout.",
  "Mon dentiste est un crocodile. ... C'est lui qui a peur.",
  "On m'a appelé pour mon compte formation. ... J'ai pris : coiffure. ... C'est pour mon fils.",
  "Quel est le mot de passe de Marcel ? ... Marcel. ... Ne le dites à personne.",
];

/** Two camps, thirty seconds each. */
export const QUESTIONS: { dit: string; camps: [string, string] }[] = [
  { dit: "Est-ce que la soupe froide, c'est du jus ?", camps: ["C'est du jus", "C'est de la soupe"] },
  { dit: "Est-ce que les poissons savent qu'ils sont mouillés ?", camps: ["Ils le savent", "Ils l'ignorent"] },
  { dit: "Si on dort dans un magasin de lits, est-ce qu'on est chez soi ?", camps: ["On est chez soi", "On est au magasin"] },
  { dit: "Un trou, est-ce que c'est quelque chose, ou rien ?", camps: ["Quelque chose", "Rien"] },
  { dit: "Est-ce que le reflet, dans le miroir, a une vie quand on part ?", camps: ["Oui, une belle vie", "Non, il attend"] },
  { dit: "Vaut-il mieux être une très bonne chaise, ou un trône moyen ?", camps: ["Très bonne chaise", "Trône moyen"] },
  { dit: "Est-ce que les pâtes sont tristes d'être mangées ?", camps: ["Elles sont tristes", "C'est leur rêve"] },
  { dit: "Si le canapé pouvait parler, est-ce qu'il faudrait l'écouter ?", camps: ["Il faut l'écouter", "Il faut le vendre"] },
  { dit: "Est-ce que demain existe déjà ?", camps: ["Il est prêt", "On l'invente"] },
  { dit: "Qui a dressé l'autre : l'humain, ou le chat ?", camps: ["L'humain", "Le chat"] },
  { dit: "Est-ce qu'un nuage est un objet ?", camps: ["C'est un objet", "C'est une idée"] },
  { dit: "Faut-il dire bonne nuit à la lune ?", camps: ["Évidemment", "Elle travaille"] },
  { dit: "Un pet que personne n'entend, est-ce qu'il a existé ?", camps: ["Il a existé", "Pas de preuve"] },
  { dit: "Le Minotaure, c'est un homme à tête de vache, ou une vache à corps d'homme ?", camps: ["Un homme", "Une vache"] },
  { dit: "Le caleçon, est-ce que c'est une tenue de soirée ?", camps: ["Évidemment", "Jamais de la vie"] },
  { dit: "Peut-on être ami avec un aspirateur ?", camps: ["Meilleurs amis", "Il me déteste"] },
  { dit: "Faut-il applaudir un très beau prout ?", camps: ["On applaudit", "On ouvre la fenêtre"] },
  { dit: "Un flamant chauve, il lui faut un bonnet, ou de la crème solaire ?", camps: ["Un bonnet", "De la crème"] },
  { dit: "Peut-on encore dire quoi, sans danger ?", camps: ["On peut", "Trop risqué"] },
];

/** A sentence to finish, for the other one. */
export const MOTS: { dit: string; epice?: true }[] = [
  { dit: "Si tu étais un plat, tu serais..." }, { dit: "La première fois que je t'ai vu(e), j'ai pensé..." }, { dit: "Un truc que tu fais, et qui me fait fondre..." }, { dit: "Dans une autre vie, on était sûrement..." }, { dit: "Si on avait un bateau, il s'appellerait..." },
  { dit: "Ton superpouvoir secret, c'est..." }, { dit: "Un souvenir de nous, que je garde dans ma poche..." }, { dit: "Quand on sera vieux, on..." }, { dit: "Le titre du film de notre histoire..." }, { dit: "La prochaine fois qu'on part, on va..." },
  { dit: "Ce soir, tu ressembles à...", epice: true }, { dit: "Là, tout de suite, j'ai envie de...", epice: true }, { dit: "L'endroit où je préfère t'embrasser...", epice: true }, { dit: "Demain matin, je te réveille avec...", epice: true },
  { dit: "J'ai su que c'était toi, le jour où..." }, { dit: "Au vide-grenier, je te vendrais comme..." }, { dit: "Si tu étais un prout, tu serais..." }, { dit: "Dans un labyrinthe, toi et moi, on..." },
];

/** Small and silly. Never a chore, never a glass. */
export const GAGES: { dit: string; epice?: true }[] = [
  { dit: "Parlez avec l'accent de votre choix, jusqu'à la prochaine épreuve. Le même, tous les deux." }, { dit: "Dansez un slow, sans musique. Je compte jusqu'à vingt." }, { dit: "Regardez-vous dans les yeux, trente secondes. Le premier qui rit fait un compliment." }, { dit: "Dites-vous un compliment. Un vrai. Avec le regard." }, { dit: "Tenez sur une patte, comme moi, pendant vingt secondes. En vous tenant la main." },
  { dit: "Chantez une chanson que vous connaissez tous les deux. Au moins un couplet." }, { dit: "Échangez un vêtement. Oui, maintenant." }, { dit: "Massez-vous les épaules. Une minute chacun. Marcel ferme les yeux." }, { dit: "Inventez votre poignée de main secrète. Elle servira toute la soirée." }, { dit: "Faites la statue des amoureux les plus ridicules du monde. Et prenez une photo." },
  { dit: "Racontez votre pire honte. Chacun la sienne. Ça reste entre nous. Et les voisins." }, { dit: "Imitez l'autre au réveil." }, { dit: "Appelez-vous par un surnom affreux, jusqu'à la prochaine épreuve." }, { dit: "Allez chercher un truc à grignoter. À cloche-pied." },
  { dit: "Un bisou. À l'endroit que l'autre choisit.", epice: true }, { dit: "Embrassez-vous comme dans un vieux film. Avec le bras qui tient la tête.", epice: true }, { dit: "Dites à l'oreille de l'autre un truc que Marcel ne doit pas entendre.", epice: true }, { dit: "Un baiser dans le cou. Très lent. Trop lent.", epice: true },
  { dit: "Faites un concours de prouts, avec le bras. Marcel écoute." }, { dit: "Meuglez en canon. L'un commence, l'autre suit. Avec émotion." }, { dit: "Vendez-moi un objet du salon, comme au vide-grenier. Deux euros. Pas plus." }, { dit: "La danse du Minotaure ! Les mains en cornes, et tout dans les hanches. Vingt secondes." }, { dit: "Reniflez l'autre, et décrivez-le comme un grand vin." },
  { dit: "Racontez votre rencontre, un mot chacun, à tour de rôle." }, { dit: "Front contre front. Et meuglez, très doucement." }, { dit: "Dites votre plat préféré à l'oreille de l'autre, comme un secret d'État." }, { dit: "Portez un slip sur la tête, jusqu'à la prochaine épreuve. Propre, si possible." },
  { dit: "Faites une déclaration d'amour à une seule partie du corps de l'autre. À voix haute.", epice: true }, { dit: "Un slow, en sous-vêtements. Astérion serait fier.", epice: true },
  { dit: "Dites for sure à la fin de chaque phrase, jusqu'à la prochaine épreuve." }, { dit: "Faites le signe de Jul, une moitié chacun. Et prenez la photo." }, { dit: "Vendez une formation à l'autre, au téléphone. Il ne peut pas raccrocher." },
];
/** The last one, if Marcel is still standing. */
export const GRAND_GAGE: string[] = ["Inventez une danse à vous, et donnez-lui un nom. Marcel jugera, depuis le sol.", "Portez un toast l'un à l'autre. Debout. Avec un mot que vous n'avez jamais dit."];

/** What Marcel calls what you have drawn. */
export const MONSTRES: string[] = ["Je l'appelle : Jean-Michel Tentacule.", "Oh. C'est Mamie Croûton.", "Il s'appelle Kévin. Il cherche un appartement.", "Je le reconnais. C'est mon ex.", "C'est le comte Raclette ! Il vit la nuit.", "On dirait Bernard, mais mouillé.", "Voici Patricia. Patricia mord.", "Il est magnifique. Éteignez-le.", "C'est donc ça, votre enfant.", "Je l'appelle : Gérard des profondeurs.", "On dirait Astérion, au réveil.", "Oh, un prout avec des yeux."];
/** What is written under each, on the poster. */
export const LEGENDES: string[] = ["Jean-Michel Tentacule", "Mamie Croûton", "Kévin", "Mon ex", "Le comte Raclette", "Bernard, mouillé", "Patricia", "Éteignez-le", "Votre enfant", "Gérard des profondeurs", "Astérion, au réveil", "Prout avec des yeux"];

/** Prizes of the night. */
export const PRIX = {
  telepathes: { titre: "Un seul cerveau", dit: "Prix du cerveau unique : vous pensez pareil, c'est inquiétant." },
  mimes: { titre: "Mimes d'or", dit: "Prix du mime : vous parlez mieux sans parler." },
  barmans: { titre: "Barmans démineurs", dit: "Prix du barman : rien n'a explosé. Ou presque." },
  marbre: { titre: "Visages de marbre", dit: "Prix du marbre : pas un sourire. Vous êtes effrayants." },
  equilibre: { titre: "Bras droits", dit: "Prix de l'équilibre : ma mère vous remercie." },
  artistes: { titre: "Grands artistes", dit: "Prix des beaux-arts : le musée a appelé. Il a raccroché." },
  poetes: { titre: "Poètes du canapé", dit: "Prix de poésie : j'ai une plume dans l'œil, c'est tout." },
  zen: { titre: "Deux nénuphars", dit: "Prix du calme : j'ai cru que vous étiez partis." },
  nez: { titre: "Nez d'or", dit: "Prix du nez d'or : vous reconnaissez un prout les yeux fermés." },
  amis: { titre: "Amis d'Astérion", dit: "Prix du labyrinthe : Astérion vous offre son caleçon. Il est tiède." },
  clowns: { titre: "Clowns officiels", dit: "Prix du rire : même le canapé a souffert." },
  espions: { titre: "Agents secrets", dit: "Prix du secret : silencieux, mais redoutables." },
  savants: { titre: "Grosses têtes", dit: "Prix de la science : vous savez des choses inutiles, et c'est magnifique." },
  mannequins: { titre: "Top modèles", dit: "Prix de beauté : le miroir a demandé une pause." },
  demineurs: { titre: "Démineurs", dit: "Prix du sang-froid : le quartier vous remercie. Il ne saura jamais pourquoi." },
  gardiens: { titre: "Gardiens du buffet", dit: "Prix du buffet : pas une miette aux fourmis. Le saucisson vous embrasse." },
  vigiles: { titre: "Quatre yeux", dit: "Prix du regard : vous ne clignez pas. Allez voir quelqu'un." },
  gloutons: { titre: "Grandes bouches", dit: "Prix de la grande bouche. Dans tous les sens du terme." },
  voleurs: { titre: "Cambrioleurs", dit: "Prix du casse : le Louvre a changé son mot de passe. C'est Louvre deux." },
  divas: { titre: "Voix d'or", dit: "Prix de la chanson : les voisins ont voté. Contre." },
  forains: { titre: "Rois de la foire", dit: "Prix de la foire : vous repartez avec un poisson rouge. Il s'appelle Marcel." },
  soldats: { titre: "Feuille d'honneur", dit: "Prix du soldat : le colonel vous a décorés. Puis il a oublié pourquoi." },
  rivaux: { titre: "Meilleurs ennemis", dit: "Prix des meilleurs ennemis : vous vous êtes tout fait. Et vous êtes encore là." },
  courage: { titre: "Prix du courage", dit: "Prix du courage : vous avez tout raté, mais ensemble." },
} as const;

/** What is on the cards, on the lily pads, on the reels: its name, as he calls it. */
export const NOMS_PICTOS = { crevette: "La crevette !", slip: "Le slip !", moustache: "La moustache !", pizza: "La pizza !", cactus: "Le cactus !", canard: "Le canard !", fromage: "Le fromage !", couronne: "La couronne !", chaussette: "La chaussette !", lune: "La lune !" } as const;
export const COULEURS_EAU = [["rouge", "#ff4358"], ["bleu", "#3d8bff"], ["vert", "#2fc46b"], ["jaune", "#ffcc2e"], ["violet", "#a56bff"]] as const;
/** What the wheel decides, until the next round. */
export const DECRETS: string[] = ["Jusqu'à la prochaine épreuve, interdit de dire oui.", "Jusqu'à la prochaine épreuve, parlez comme quelqu'un de très important.", "Jusqu'à la prochaine épreuve, vous n'avez plus de pouces.", "Jusqu'à la prochaine épreuve, chuchotez. Le canapé dort.", "Appelez-moi Majesté. Jusqu'à la prochaine épreuve, au moins.", "Échangez vos places. Et vos caractères.", "Tenez-vous la main jusqu'à la prochaine épreuve. Même si ça gratte.", "Jusqu'à la prochaine épreuve, toutes vos phrases sont des questions. D'accord ?"];
/** The colonel's lessons. Every one of them was looked up. */
export const CHANVRE: { dit: string; vrai: boolean; suite: string }[] = [
  { dit: "Le houblon de la bière est un cousin du cannabis.", vrai: true, suite: "Vrai ! Même famille ! Les repas de Noël sont très longs." },
  { dit: "La France est le premier producteur de chanvre d'Europe.", vrai: true, suite: "Vrai ! Pour des cordes, du papier, des maisons ! Pas pour toi, soldat !" },
  { dit: "Quatre heures vingt, c'était un code de la police.", vrai: false, suite: "Faux ! C'était un rendez-vous de lycéens, en Californie, en mille neuf cent soixante et onze ! Ils cherchaient un champ ! Ils ne l'ont jamais trouvé !" },
  { dit: "Baudelaire et Dumas fréquentaient le club des Haschischins.", vrai: true, suite: "Vrai ! À Paris ! On y mangeait de la confiture verte ! Et après, on écrivait !" },
  { dit: "Votre cerveau fabrique son propre petit cannabis.", vrai: true, suite: "Vrai ! Ça s'appelle l'anandamide ! Ça vient du sanskrit ! Ça veut dire : la joie !" },
  { dit: "On en a retrouvé des traces dans des tombes de deux mille cinq cents ans.", vrai: true, suite: "Vrai ! Dans les montagnes du Pamir ! On cherche encore le briquet !" },
  { dit: "Les cordages des vaisseaux du roi étaient en chanvre.", vrai: true, suite: "Vrai ! Toute la marine tenait à un fil !" },
  { dit: "Une souris qui en a pris sent mieux l'odeur de la nourriture.", vrai: true, suite: "Vrai ! Des chercheurs de Bordeaux l'ont montré ! La souris a repris du fromage !" },
  { dit: "Une feuille de cannabis a toujours sept doigts.", vrai: false, suite: "Faux ! Cinq, sept, neuf, ça dépend ! Comme mes hommes, au retour des manœuvres !" },
  { dit: "Un joint, ça ne fait pas de goudron.", vrai: false, suite: "Faux ! Ça en fait plein ! C'est de la fumée, soldat, pas du parfum !" },
  { dit: "Une heure après un joint, on peut conduire.", vrai: false, suite: "Faux ! Personne ne conduit ! Ce soir, la seule route, c'est celle du frigo !" },
  { dit: "Le mot canevas vient du mot chanvre.", vrai: true, suite: "Vrai ! La toile des peintres était en chanvre ! Voilà pourquoi les montres sont molles !" },
  { dit: "Les graines de chanvre font planer.", vrai: false, suite: "Faux ! Ça se met dans la salade ! Déception générale !" },
];
/** His orders of the day: how many puffs, if any. */
export const ORDRES: { dit: string; taffes: number }[] = [
  { dit: "Une taffe chacun ! De l'autre main ! Celle qui ne sait rien faire !", taffes: 1 },
  { dit: "Une taffe chacun, les yeux dans les yeux ! Le premier qui rit fait la vaisselle !", taffes: 1 },
  { dit: "Concours de ronds de fumée ! Le plus raté a gagné !", taffes: 1 },
  { dit: "Une taffe silencieuse ! Pas un mot tant que la fumée est là !", taffes: 1 },
  { dit: "Une taffe, le petit doigt en l'air ! On est des gens bien !", taffes: 1 },
  { dit: "Hydratation ! Un grand verre d'eau chacun ! Ce n'est pas une question !", taffes: 0 },
  { dit: "Ravitaillement ! Que quelqu'un rapporte à manger ! Et sans dire : c'est ton tour !", taffes: 0 },
  { dit: "Inspection des coussins ! Secouez-les tous ! J'ai perdu mon briquet !", taffes: 0 },
  { dit: "Ouvrez une fenêtre ! On ne voit plus le général !", taffes: 0 },
  { dit: "Rampez jusqu'au frigo ! Et revenez avec du butin !", taffes: 0 },
  { dit: "Trois grandes respirations ! Par le ventre ! Doucement... Voilà. J'ai failli pleurer.", taffes: 0 },
];

/** Not read aloud: only one of the two may see them. */
export const MIMES = "un flamant rose|une perceuse|un bébé qui a faim|un karaoké|une pieuvre|un selfie raté|un toboggan|un vampire|une moustache|un barbecue|un moustique|une trottinette|un DJ|un yaourt|la statue de la Liberté|un escargot|un parapluie retourné|un haltérophile|la tondeuse|un crabe|un paparazzi|un ascenseur|le sable brûlant|un spaghetti trop long|un kangourou|un chewing-gum sous la chaussure|un chef d'orchestre|une valise trop pleine|un éternuement|un cow-boy|la machine à laver|un surfeur|un robot sans batterie|une girafe|un gardien de but|un tatoueur|le dentiste|un fantôme|un œuf au plat|un photographe de mariage|une poule|un astronaute|un marteau piqueur|une sirène|un livreur perdu|un hamster dans sa roue|une douche froide|un ninja|une danseuse étoile|un camembert|un zombie|un skieur débutant|un magicien|un pingouin|un hélicoptère|le métro bondé|un popcorn|un lutteur de sumo|un chat qui juge|une guitare|un pirate|un volcan|une crêpe|un détective|une limace|un Minotaure|quelqu'un qui retient un prout|un caleçon trop petit|une vache timide|un flamant qui glisse|un vendeur de vide-grenier|les toilettes occupées|un taureau amoureux|une danse en chaussettes|un canard fâché|un chewing-gum dans les cheveux|un coussin péteur|un casse au Louvre|un col roulé trop serré|un influenceur sur l’Everest|un appel pour le compte formation".split("|");
export const DESSINS = "un ananas|un cactus|une girafe|un fantôme|un sous-marin|un kebab|une moustache|un parachute|une pieuvre|un igloo|un dragon|une pizza|un château|un escargot|une guitare|un robot|un hérisson|un volcan|un hamburger|une sirène|un vélo|un sapin|une couronne|un crocodile|un parapluie|une fusée|un pingouin|une clé|un aquarium|un sorcier|une île|un croissant|une méduse|un camping-car|une cheminée|un arc-en-ciel|un éléphant|un cornet de glace|une montgolfière|un crabe|un piano|un œil|une baignoire|un tracteur|un nid|une échelle|un requin|un champignon|une valise|une chauve-souris|un Minotaure|un caleçon|des toilettes|un labyrinthe|un rouleau de papier toilette|un prout|une vache|un flamant rose|un nain de jardin|un aspirateur|un micro|une chaussette|une pyramide avec une prise|la Joconde en gilet jaune|un flamant chauve".split("|");

/** Solemn, and meant to be covered by something else. */
export const POEMES: string[] = ["Ô crevette... petite virgule de la mer.", "Le silence est un fromage qui ne dit pas son nom.", "La nuit tombe. Personne ne la ramasse.", "J'ai aimé une autruche. Elle ne m'a jamais regardé en face.", "Sur l'étang gelé, mon cœur fait du patin. Il tombe.", "Automne... tu perds tes feuilles, et moi, mes clés."];

/** Noises to make with the mouth. Not read aloud. */
export const BRUITAGES = "un prout timide|une mobylette|une poule qui pond|un moustique|une machine à café|un cheval au galop|une porte qui grince|un bébé qui rote|un dauphin|une fermeture éclair|un feu d'artifice|une chasse d'eau|un sabre laser|un cochon content|un train à vapeur|une bouilloire|un canard fâché|un pneu crevé|une perceuse|un loup|un robot qui tombe|un ronfleur|une vache|un chat qui crache|les pompiers|du popcorn|un vieux modem|une goutte d'eau|un Minotaure amoureux|un singe|une tondeuse en panne|un baiser baveux|un monte-meuble|un flamant qui tousse".split("|");
/** Faces to pull in front of the camera. Not read aloud. */
export const GRIMACES = "Un homard qui a perdu ses clés|Le matin, avant le café|Vous venez de marcher sur un jouet|Vous sentez le prout d’Astérion|Vous mentez très mal|Fâché contre un yaourt|Vous avez gagné deux euros|Un poisson qui réfléchit|Vous retenez un prout à un mariage|Le plus beau jour de votre vie|Un Minotaure amoureux|On vous a volé votre pizza|Vous avez dit « quoi ». Trop tard.|Le gardien du Louvre, un lundi|On vous appelle pour votre compte formation|Vous recevez la facture des pyramides".split("|");
/** How to make the other one laugh. Not read aloud. */
export const MISSIONS = "Expliquez les impôts avec la voix d'un canard|Déclarez votre amour à la télécommande|Racontez votre journée comme un match de foot|Vendez votre partenaire au vide-grenier|Interviewez un coussin|Marchez comme si le sol était en fromage|Appelez votre mère avec une chaussette|Demandez le frigo en mariage|Dansez comme un oncle à trois heures du matin|Donnez la météo, très amoureux de la pluie|Faites la bande-annonce d'un film sur un yaourt|Imitez l'autre qui cherche ses clés|Donnez un cours de sport à un flan|Chantez joyeux anniversaire en prouts de bouche|Imitez un Minotaure qui a une écharde|Faites un défilé de mode avec ce qui traîne|Commentez la vie d'une chips|Racontez un film d'horreur avec une voix de bébé".split("|");
/** To answer out loud: the truth, or not. */
export const AVEUX: { dit: string; epice?: true }[] = [
  { dit: "Raconte la dernière fois que tu as pété en public." }, { dit: "As-tu déjà fait semblant de dormir ?" }, { dit: "Quel est l'achat le plus bête de ta vie ?" }, { dit: "Quel est ton pire râteau ?" }, { dit: "As-tu déjà recraché un plat, en cachette ?" }, { dit: "De quoi as-tu peur, alors que c'est ridicule ?" },
  { dit: "As-tu déjà accusé le chien ?" }, { dit: "Quelle chanson honteuse connais-tu par cœur ?" }, { dit: "As-tu déjà fait pipi dans une piscine ?" }, { dit: "Quel surnom avais-tu à l'école ?" }, { dit: "As-tu déjà menti sur un cadeau que je t'ai fait ?" }, { dit: "Quelle est ta pire coupe de cheveux ?" },
  { dit: "As-tu déjà marché dans la rue avec la braguette ouverte ?" }, { dit: "Qu'as-tu pensé de moi, la première minute ?" }, { dit: "As-tu déjà cassé un truc, sans jamais le dire ?" }, { dit: "Combien de temps as-tu déjà passé sans te laver ?" },
  { dit: "Raconte un rêve un peu coquin.", epice: true }, { dit: "Quel est ton endroit préféré, sur moi ?", epice: true }, { dit: "As-tu déjà eu une envie folle, au pire moment ?", epice: true },
];
/** One word each, in turn. */
export const THEMES: { dit: string; epice?: true }[] = [
  { dit: "Des trucs qu'on trouve sous un canapé." }, { dit: "Des excuses pour arriver en retard." }, { dit: "Des choses qui sentent mauvais." }, { dit: "Des mots doux ridicules." }, { dit: "Des fromages." }, { dit: "Des prénoms de poney." }, { dit: "Des trucs qu'on achète au vide-grenier." }, { dit: "Des endroits où il ne faut pas péter." }, { dit: "Des garnitures de crêpe." },
  { dit: "Des trucs mous." }, { dit: "Des gros mots inventés." }, { dit: "Des animaux qui feraient de mauvais colocataires." }, { dit: "Des métiers qui font du bruit." }, { dit: "Des choses à ne pas dire à un mariage." }, { dit: "Des trucs ronds." }, { dit: "Des vieux jeux vidéo." },
  { dit: "Des endroits où s'embrasser.", epice: true }, { dit: "Des raisons de rester au lit.", epice: true },
  { dit: "Des mots de passe trop faciles." }, { dit: "Des façons de raccrocher au nez d'un démarcheur." }, { dit: "Des compliments à faire à un chauve." },
];
export type Effet = "helium" | "eau" | "lent" | "envers" | "bouche" | "abeille" | "robot" | "caverne" | "telephone" | "ivre" | "hoquet" | "hache" | "regle";
/** What Marcel really said comes first; then what one may believe. */
export const BIZARRE: { dit: string; effet: Effet; faux: [string, string, string] }[] = [
  { dit: "Mon cousin a épousé sa tondeuse.", effet: "helium", faux: ["Mon coussin a mangé la tondeuse.", "Mon cousin a poussé sa danseuse.", "Mon coussin est tout poussiéreux."] },
  { dit: "J'ai retrouvé mon slip dans la salade.", effet: "eau", faux: ["J'ai retrouvé mon chien dans la baignade.", "J'ai repassé mon slip en promenade.", "J'ai retrouvé Philippe, il est malade."] },
  { dit: "Le Minotaure a peur des trottinettes.", effet: "lent", faux: ["Le Minotaure a peint les toilettes.", "Le Minotaure a deux sœurs coquettes.", "Le Minotaure adore les cacahuètes."] },
  { dit: "Passe-moi le sel.", effet: "envers", faux: ["Il pleut des grenouilles sur le périphérique, et personne ne fait rien.", "Ma sœur vend des parapluies aux poissons de la rivière.", "Je cherche un appartement avec une piscine et un cochon."] },
  { dit: "Mamie a battu un crocodile au bras de fer.", effet: "eau", faux: ["Mamie a perdu un crocodile au bord de mer.", "Mamie a vendu un crocodile à mon grand-père.", "Mamie a un nouveau style, elle a grand air."] },
  { dit: "Je voudrais parler au directeur de la lune.", effet: "helium", faux: ["Je voudrais manger un éclair sous la lune.", "Je voudrais garder ton facteur dans la brume.", "Je voudrais pleurer dans les fleurs de la dune."] },
  { dit: "Ce fromage me regarde depuis mardi.", effet: "lent", faux: ["Ce garage me retarde depuis midi.", "Ce fromage se bagarre avec Mamie.", "Ce nuage me regarde faire pipi."] },
  { dit: "Qui a pété dans l'ascenseur ?", effet: "helium", faux: ["Qui a jeté mon aspirateur ?", "Qui a chanté avec ta sœur ?", "Qui a fêté mes vingt-cinq heures ?"] },
  { dit: "Le facteur a mordu le chien.", effet: "bouche", faux: ["Le docteur a tordu le frein.", "Le facteur a perdu le train.", "Le tracteur a fondu, c'est bien."] },
  { dit: "Au secours, un canard m'a volé mon sandwich, et il court très vite !", effet: "envers", faux: ["J'ai froid.", "Merci, maman.", "Bonjour."] },
  { dit: "Ma chaussette gauche a demandé le divorce.", effet: "bouche", faux: ["Ma charrette rouge a démarré en Corse.", "Ma chouette rauque a mangé de l'écorce.", "Ma chaussette bouge, elle a de la force."] },
  { dit: "Rendez-moi mon genou.", effet: "lent", faux: ["Vendez-moi vos bijoux.", "Rendez-moi mon hibou.", "Prenez-moi pour un fou."] },
  { dit: "Astérion a grillé le grille-pain.", effet: "eau", faux: ["Astérion a brillé ce matin.", "Attention, il est vieux, le sapin.", "Astérion a crié sur un nain."] },
];
/** Numbers nobody knows. `suite` gives the answer away. */
export const CHIFFRES: { dit: string; vrai: number; max: number; unite: string; suite: string }[] = [
  { dit: "Combien de fois par jour pète un humain ?", vrai: 14, max: 200, unite: "prouts", suite: "Environ quatorze. Moi, j'ai fait la moyenne avant midi." },
  { dit: "Combien y a-t-il d'os dans un squelette d'adulte ?", vrai: 206, max: 2000, unite: "os", suite: "Deux cent six. Comptez-les, si vous êtes intimes." },
  { dit: "Combien pèse le cœur d'une baleine bleue ?", vrai: 180, max: 5000, unite: "kilos", suite: "Environ cent quatre-vingts kilos. Ne la quittez pas par message." },
  { dit: "Combien de dents a un escargot ?", vrai: 14000, max: 100000, unite: "dents", suite: "Environ quatorze mille ! Et il ne sourit jamais." },
  { dit: "Combien de kilos de crottes fait un éléphant, chaque jour ?", vrai: 100, max: 1000, unite: "kilos", suite: "Une centaine de kilos ! Et personne ne lui dit rien." },
  { dit: "Combien d'heures dort un koala, par jour ?", vrai: 20, max: 24, unite: "heures", suite: "Une vingtaine. C'est mon modèle." },
  { dit: "Combien de marches pour monter en haut de la tour Eiffel ?", vrai: 1665, max: 10000, unite: "marches", suite: "Mille six cent soixante-cinq. J'ai pris l'ascenseur." },
  { dit: "Combien de touches sur un piano ?", vrai: 88, max: 500, unite: "touches", suite: "Quatre-vingt-huit. Astérion en utilise une." },
  { dit: "Combien de fois bat un cœur, en une journée ?", vrai: 100000, max: 2000000, unite: "fois", suite: "Environ cent mille fois. Un peu plus, si vous vous regardez." },
  { dit: "La Lune est à combien de kilomètres ?", vrai: 384000, max: 5000000, unite: "kilomètres", suite: "Trois cent quatre-vingt-quatre mille. Prévoyez un pull." },
  { dit: "Le paresseux descend faire caca tous les combien de jours ?", vrai: 7, max: 60, unite: "jours", suite: "Une fois par semaine ! Il en parle encore à ses petits-enfants." },
  { dit: "À quel âge est mort le plus vieux flamant rose du monde ?", vrai: 83, max: 300, unite: "ans", suite: "Au moins quatre-vingt-trois ans ! Il ne buvait pas. C'est triste." },
  { dit: "Combien de grains dans un kilo de riz ?", vrai: 50000, max: 1000000, unite: "grains", suite: "Autour de cinquante mille. Un stagiaire a compté. Il est parti." },
  { dit: "Quelle est la longueur de l'intestin grêle ?", vrai: 6, max: 100, unite: "mètres", suite: "Environ six mètres. Un prout, c'est un grand voyageur." },
  { dit: "À quelle vitesse court un guépard ?", vrai: 110, max: 500, unite: "kilomètres heure", suite: "Environ cent dix. Plus vite, s'il a mangé des lentilles." },
  { dit: "Combien de pays sont membres de l'O.N.U. ?", vrai: 193, max: 1000, unite: "pays", suite: "Cent quatre-vingt-treize. Le canapé n'est pas reconnu. C'est injuste." },
  { dit: "Combien de mètres fait l'Everest ?", vrai: 8849, max: 50000, unite: "mètres", suite: "Huit mille huit cent quarante-neuf. Moi, sur une patte, j'ai déjà le vertige." },
];

// --- And more of each, always at the end: a line keeps its number ------------------------------------
for (const [k, l] of Object.entries(plus.DIT_PLUS)) (DIT as unknown as Record<string, string[]>)[k].push(...l);
const ajoute = <T>(a: T[], b: readonly T[]) => void a.push(...b);
ajoute(TELEPATHIE, plus.TELEPATHIE_PLUS), ajoute(NOUS, plus.NOUS_PLUS), ajoute(FLAN, plus.FLAN_PLUS), ajoute(BLAGUES, plus.BLAGUES_PLUS as typeof BLAGUES), ajoute(QUESTIONS, plus.QUESTIONS_PLUS), ajoute(MOTS, plus.MOTS_PLUS);
ajoute(GAGES, plus.GAGES_PLUS), ajoute(GRAND_GAGE, plus.GRAND_GAGE_PLUS), ajoute(POEMES, plus.POEMES_PLUS), ajoute(AVEUX, plus.AVEUX_PLUS), ajoute(THEMES, plus.THEMES_PLUS), ajoute(DECRETS, plus.DECRETS_PLUS), ajoute(CHANVRE, plus.CHANVRE_PLUS), ajoute(ORDRES, plus.ORDRES_PLUS);
ajoute(CONNAIS, plus.CONNAIS_PLUS), ajoute(PATATES, plus.PATATES_PLUS), ajoute(GAGES_DUEL, plus.GAGES_DUEL_PLUS), ajoute(ENCHERES, plus.ENCHERES_PLUS), ajoute(SECONDES, plus.SECONDES_PLUS), ajoute(BIZARRE, plus.BIZARRE_PLUS), ajoute(CHIFFRES, plus.CHIFFRES_PLUS);
ajoute(MIMES, plus.MIMES_PLUS), ajoute(DESSINS, plus.DESSINS_PLUS), ajoute(BRUITAGES, plus.BRUITAGES_PLUS), ajoute(GRIMACES, plus.GRIMACES_PLUS), ajoute(MISSIONS, plus.MISSIONS_PLUS), ajoute(MONSTRES, plus.MONSTRES_PLUS.map(([dit]) => dit)), ajoute(LEGENDES, plus.MONSTRES_PLUS.map(([, l]) => l));
for (const [k, l] of Object.entries(encore.DIT_ENCORE)) (DIT as unknown as Record<string, string[]>)[k].push(...l);
ajoute(BLAGUES, encore.BLAGUES_ENCORE as typeof BLAGUES);
ajoute(TELEPATHIE, encore.TELEPATHIE_ENCORE), ajoute(NOUS, encore.NOUS_ENCORE), ajoute(FLAN, encore.FLAN_ENCORE), ajoute(QUESTIONS, encore.QUESTIONS_ENCORE), ajoute(MOTS, encore.MOTS_ENCORE), ajoute(GAGES, encore.GAGES_ENCORE);
ajoute(POEMES, encore.POEMES_ENCORE), ajoute(AVEUX, encore.AVEUX_ENCORE), ajoute(THEMES, encore.THEMES_ENCORE), ajoute(DECRETS, encore.DECRETS_ENCORE), ajoute(CONNAIS, encore.CONNAIS_ENCORE), ajoute(PATATES, encore.PATATES_ENCORE);
ajoute(GAGES_DUEL, encore.GAGES_DUEL_ENCORE), ajoute(ENCHERES, encore.ENCHERES_ENCORE), ajoute(BIZARRE, encore.BIZARRE_ENCORE), ajoute(CHIFFRES, encore.CHIFFRES_ENCORE);
ajoute(MIMES, encore.MIMES_ENCORE), ajoute(DESSINS, encore.DESSINS_ENCORE), ajoute(BRUITAGES, encore.BRUITAGES_ENCORE), ajoute(GRIMACES, encore.GRIMACES_ENCORE), ajoute(MISSIONS, encore.MISSIONS_ENCORE);

/** Who speaks: Astérion has a voice of his own. */
export const estMino = (id: string) => id.startsWith("mino_");
/** So has the colonel. */
export const estColonel = (id: string) => id.startsWith("col_");
/** Somebody passing by: the man upstairs, the one with the pizza, a mother. */
const INVITES = new RegExp(`^(vl[a-z]+|voisin|livreur|maman|mamie|gps|vache|nain|fantome|radio|speaker|sourire|soleil|defunte|defunt|autre|tenancier|groom|rang|double|comm|broy|affiche|${GENS.join("|")})_(?!table$)`);
export const estInvite = (id: string) => INVITES.test(id);
/** Every line that is read aloud: its name, and its words. */
export function repliques(): Record<string, string> {
  const out: Record<string, string> = {}, list = (name: string, l: readonly (string | { dit: string })[]) => l.forEach((x, i) => (out[`${name}.${i}`] = typeof x === "string" ? x : x.dit));
  for (const [name, l] of Object.entries(DIT)) list(name, l);
  for (const [name, p] of Object.entries(PRIX)) out[`prix.${name}`] = p.dit;
  list("pensee", TELEPATHIE);
  list("qui", NOUS);
  list("fait", FLAN);
  FLAN.forEach((f, i) => (out[`suite.${i}`] = f.suite));
  list("blague", BLAGUES);
  list("grande", QUESTIONS);
  list("petit", MOTS);
  list("gage", GAGES);
  list("grand_gage", GRAND_GAGE);
  list("nom", MONSTRES);
  list("poeme", POEMES);
  list("aveu", AVEUX);
  list("theme", THEMES);
  list("bizarre", BIZARRE);
  list("chiffre", CHIFFRES);
  CHIFFRES.forEach((c, i) => (out[`reponse.${i}`] = c.suite));
  for (const [name, dit] of Object.entries(NOMS_PICTOS)) out[`picto.${name}`] = dit;
  list("teinte", COULEURS_EAU.map(([c]) => `Le ${c} !`));
  list("sauf", COULEURS_EAU.map(([c]) => `Tout, sauf le ${c} !`));
  list("decret", DECRETS);
  list("col_fait", CHANVRE);
  CHANVRE.forEach((f, i) => (out[`col_suite.${i}`] = f.suite));
  list("col_mission", ORDRES);
  list("seconde", SECONDES);
  list("enchere_q", ENCHERES);
  list("connais_q", CONNAIS);
  list("patate_mot", PATATES);
  list("gage_duel", GAGES_DUEL);
  list("meteo", METEOS), list("pub", PUBS), list("carton", CARTONS), list("reglage_voix", REGLAGES);
  list("paire_a", PAIRES.map((p) => p[0])), list("paire_b", PAIRES.map((p) => p[1]));
  list("course", Object.values(COURSES).map((c) => c[2]));
  list("mino_course", Object.values(COURSES).map((c) => c[3]));
  list("decor", Object.values(DECORS).map((d) => d[1]));
  list("lubie", Object.values(LUBIES).map((d) => d[1]));
  list("version", VERSIONS), list("mino_blague", BLAGUES_MINO), list("chaine", CHAINES.map((c) => `${c} !`));
  list("gps_vers", VILLAGES.map((v) => `Suivez le panneau ${v}.`));
  list("garniture", GARNITURES), list("interdit_mot", INTERDITS), list("souvenir", SOUVENIRS);
  // What is asked of a whole table.
  list("mouton_q", MOUTONS.map(([a, b]) => `${a}, ou ${/^No/.test(b) ? b : b[0].toLowerCase() + b.slice(1)} ?`)), list("designe_q", DESIGNE), list("duo_q", DUOS_B), list("billet", BILLETS), list("combien_q", COMBIEN.map(({ dit }) => `Combien, ici, ont déjà ${dit} ?`)), list("quiz_q", QUIZ.map(([q]) => q));
  list("message_q", MESSAGES), list("gage_b", GAGES_B), list("loi_b", LOIS), list("tournee_b", TOURNEES.map((x) => `Pour ceux qui ${x} !`));
  for (const [id, dit] of repliquesDialogues()) out[id] = dit;
  return out;
}
