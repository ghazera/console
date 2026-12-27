// What runs through a whole evening: a shrimp, the man upstairs, a pizza, messages, a forbidden word, secret missions, stories told in five times, and what Marcel has not forgotten.
import type { Miam, Picto } from "./pictos.ts";
import type { Chose } from "./choses.ts";
import type { Ronde } from "./textes.ts";

/** Can be switched off, one by one. */
export const GAGS = {
  crevette: "La crevette cachée", voisin: "Le voisin du dessus", pizza: "La pizza en livraison", textos: "Les textos de Marcel", interdit: "Le mot interdit", missions: "Les missions secrètes", suites: "Les histoires à suivre de Marcel", souvenirs: "Marcel se souvient",
};
export type Gag = keyof typeof GAGS;

/** Those who drop in, with voices of their own: the man upstairs, the one with the pizza, his mother. */
export const INVITES = ["voisin", "livreur", "maman"] as const;
export type Invite = (typeof INVITES)[number];

export const DIT_GAGS = {
  // --- La crevette -----------------------------------------------------------------------------
  crevette_loi: ["Ah, au fait ! Une crevette se cache dans le décor, ce soir. Le premier qui la voit, il tape. Et l'autre trinque.", "Elle est revenue. La crevette. Ouvrez l'œil, avant chaque épreuve. Le premier pouce envoie l'addition à l'autre.", "Règle de la maison : si une crevette passe, on tape. Vite. Et si on tape pour rien, on paye."],
  crevette_oui: ["Crevette ! Et bim, pour l'autre.", "Attrapée ! Quel œil !", "Elle avait pourtant mis une moustache.", "L'un a vu. L'autre a soif. Ça tombe bien.", "Démasquée ! Elle va encore bouder.", "Bien vu ! On dirait moi, au buffet."],
  crevette_non: ["Où ça, une crevette ? ... Non. Ça, c'est une erreur. Et ça se paye.", "Il n'y avait rien. Rien du tout. Mais bravo pour le réflexe. À la tienne.", "Tu vois des crevettes partout ? Moi aussi. Ça ne se soigne pas."],
  crevette_ratee: ["Elle est passée, elle a fait coucou, et vous lisiez la règle.", "Quatre yeux, et pas une crevette.", "Trop tard. Elle rit. Je l'entends."],

  // --- Le voisin du dessus ---------------------------------------------------------------------
  plafond_1: ["Ah. Ça, c'est le voisin du dessus. Monsieur Plafond. Oui, c'est son vrai nom.", "Oh là. On a réveillé Monsieur Plafond. Il habite juste au-dessus de ma tête, et il le fait savoir."],
  plafond_choix: ["Bon. On fait quoi ? On est polis, ou on est nous-mêmes ?"],
  plafond_excuse: ["Voilà. Des gens bien élevés. Ça me change."],
  plafond_fort: ["Allez ! Tous en chœur ! Plus fort que son balai !"],
  plafond_lettre: ["Tiens. Une enveloppe, sous la porte. Elle est repassée. Ça sent le conflit.", "Monsieur Plafond nous a écrit. À la main. Avec une règle."],
  plafond_double: ["Vous n'êtes pas d'accord ? Alors j'envoie la pire des deux."],
  plafond_jambe: ["Il y a une jambe dans mon plafond. Je répète : il y a une jambe, dans mon plafond."],
  plafond_reste: ["Bon. On la laisse là. Ça fait un lustre.", "On va jouer autour. Personne ne regarde la jambe. Elle est timide."],
  plafond_rythme: ["Écoutez ! Il tape du pied. C'est un message. Répétez-le, chacun son côté.", "Il s'ennuie, là-haut. Il veut jouer. Refaites son rythme, à deux."],
  plafond_tombe: ["Et voilà. Il est tombé. En entier, cette fois.", "Monsieur Plafond ! Vous êtes passé par le plafond ! C'est très cohérent."],
  plafond_invite: ["Alors ? On le garde, ou on le remonte ?"],
  plafond_adieu: ["Quel homme. Quel pyjama. Quelqu'un peut reboucher le trou ?", "Il est reparti par l'escalier. C'est moins drôle, mais c'est plus sûr."],
  voisin_crie: ["C'est pas bientôt fini, ce cirque ? Il y a des gens qui dorment ! Enfin, qui dormaient !", "Moins fort ! J'entends tout ! Même les blagues ! Et elles sont nulles !", "Je vous préviens, j'ai un balai, et je n'ai pas peur de m'en servir !"],
  voisin_pardon: ["Ah. Bon. Merci. ... C'est très poli. ... Et sinon, vous riez de quoi ?"],
  voisin_vexe: ["Ah oui ? C'est comme ça ? Très bien ! Je vais chercher le grand balai !"],
  voisin_lettre: [
    "Chers voisins. Cela fait trois soirs que j'entends rire un flamant rose. Soit je suis fou, soit vous avez un flamant rose. Dans les deux cas : moins fort. Monsieur Plafond.",
    "Chers voisins. Votre musique fait danser mon lustre. Mon lustre a soixante ans. Il n'a plus l'âge. Monsieur Plafond.",
    "Chers voisins. Quelqu'un, chez vous, meugle. Je ne juge pas. Mais je note les heures. Monsieur Plafond.",
  ],
  /** One answer to each kind of reply: polite, rude, welcoming, absurd. */
  voisin_repond: ["Bon. J'accepte vos excuses. Elles sont mal écrites, mais je les accepte.", "Ah, d'accord ! Je sors le tuba ! J'ai un tuba, figurez-vous !", "Venir ? Moi ? Ce soir ? ... Non. Je suis en pyjama. ... Il y a à manger ?", "Je n'ai rien compris. Je l'ai lu trois fois. Je l'ai montré au chat."],
  voisin_coince: ["Ça, c'est de votre faute ! Je sautais, pour vous faire taire !"],
  /** What was done to the leg: pulled, pushed, tickled, used as a coat stand. */
  voisin_jambe: ["Ma pantoufle ! Rendez-moi ma pantoufle ! Elle est à ma femme !", "Ne poussez pas ! Je suis coincé par le milieu !", "Ah non ! Pas ça ! Ah ah ! Pas la plante ! Pas la plante !", "Qu'est-ce que vous accrochez ? C'est lourd ! C'est une veste ? C'est une veste !"],
  voisin_bravo: ["Mais vous avez le sens du rythme ! J'étais batteur, vous savez. Dans les mariages.", "Magnifique ! On monte un groupe ! Moi, je suis déjà en haut !"],
  voisin_rate: ["Ah non. Non, non, non. C'était une valse. Vous avez fait une machine à laver."],
  voisin_arrive: ["Aïe. ... Bonsoir. ... Ah. C'est vraiment un flamant rose."],
  voisin_avoue: ["Je ne dormais pas. Je n'ai jamais dormi. Je vous écoutais. Personne ne m'invite, moi.", "En vérité, je connais toutes vos blagues. J'en ris, là-haut. Tout seul. Dans mon oreiller."],
  voisin_danse: ["C'est vrai ? Je peux rester ? Alors, musique ! Et poussez la table !"],
  voisin_reste: ["Trop tard. J'ai pris un coussin."],
  voisin_part: ["C'était la plus belle soirée de ma vie. Je remonte. Moins fort, hein. ... Non. Plus fort.", "Bon. Je rentre. Quelqu'un a mes clés ? ... Ah. Elles sont en haut."],

  // --- La pizza --------------------------------------------------------------------------------
  pizza_faim: ["J'ai faim. On commande une pizza. Choisissez un ingrédient chacun. En secret.", "Mon ventre a parlé. Il a dit : pizza. Un ingrédient chacun. Et on ne montre pas."],
  pizza_allo: ["Allô ? Bonsoir. Une grande pizza, s'il vous plaît. Avec...", "Allô, la pizzeria ? Oui, c'est encore moi. Je voudrais une grande, avec..."],
  pizza_avec: ["Et aussi..."],
  pizza_deux: ["Et... la même chose. Double portion. Ils sont d'accord. C'est inquiétant."],
  pizza_moi: ["Et des anchois. Beaucoup d'anchois. ... Comment ça, c'est là que vous dites non ?"],
  pizza_attente: ["Il arrive. Dans un sens, ou dans l'autre.", "Il est jeune. Il est plein de courage. Il est à Dijon."],
  pizza_guide: ["Il a un scooter, et aucun sens de l'orientation. Guidez-le ! L'un fait gauche et droite, l'autre fait haut et bas. Attention aux poules !"],
  pizza_pari: ["Combien de parts vont arriver ? Pariez. Le plus loin du compte trinque."],
  pizza_sonne: ["On sonne ! C'est la pizza ! Ou la police. Dans les deux cas, cachez les chips."],
  pizza_ouvre: ["Ouvrez la boîte. Doucement. Elle a vécu."],
  pizza_derniere: ["La plus belle part, c'est pour le plus rapide. Attendez mon signal. ... Attendez...", "Une seule part est encore chaude. À mon signal. Pas avant. ... Doucement..."],
  pizza_top: ["Maintenant !"],
  pizza_tot: ["Trop tôt ! La main dans la boîte ! Ça se paye."],
  pizza_fin: ["Elle a un goût de route. J'adore.", "J'ai mangé une chaussette. Je crois. Elle était bien cuite."],
  livreur_perdu: ["Allô ? Bonsoir, c'est la pizza ! Je suis devant un hippopotame. C'est bien chez vous ?", "Allô ? C'est pour la livraison ! Alors, chez vous, il y a la mer. C'est normal ?", "Allô ? Mon G.P.S. m'a dit : faites demi-tour. Et après, il a pleuré."],
  livreur_suit: ["Tout droit ? D'accord ! ... Tout droit, c'est dans une piscine. ... J'y suis.", "Je lui ai demandé. Il ne sait pas. Il est en vacances.", "L'odeur du flamant ? ... Ah oui. ... Ah oui, quand même. C'est par là !", "Je ne bouge plus. Il fait froid. ... Je peux prendre une part ?"],
  livreur_la: ["Je vois une fenêtre rose ! Et une vache qui danse ! C'est chez vous, ça !"],
  livreur_poule: ["Aïe ! Une poule ! Pardon, madame la poule !", "Encore une poule ! Elles sont organisées !"],
  livreur_tard: ["Bon. Je ne sais pas où je suis. Mais c'est joli. Je vous rappelle."],
  livreur_mange: ["Allô ? J'ai une bonne et une mauvaise nouvelle. La bonne : elle est délicieuse.", "Allô ? Il y a eu un ralentisseur. La pizza a fait un salto. Elle est sur mon genou. Il est très bon, mon genou."],
  livreur_arrive: ["Bonsoir ! C'est la pizza ! Elle est froide, mais elle est fière !", "Pizza ! Ne regardez pas mon casque. Il y a du fromage dedans."],
  livreur_part: ["Ça fera douze euros. ... Non ? Une danse, alors ? ... Bon. Bonne soirée.", "Mettez-moi cinq étoiles ! J'ai traversé trois départements !"],

  // --- Le téléphone de Marcel ------------------------------------------------------------------
  texto_bip: ["Oh, un message. Répondez pour moi. Moi, je n'ai que des pattes.", "Ça vibre ! Aidez-moi. Il me faut une réponse élégante.", "C'est qui, ça ? ... Ah. Oh non. Choisissez ma réponse."],
  texto_pas: ["Vous n'êtes pas d'accord ? Alors j'envoie la pire."],
  texto_bien: ["Mais vous avez du talent ! Je vous laisse aussi mes impôts.", "Merci. Vous venez de sauver ma vie privée. C'est moi qui trinque."],
  texto_mal: ["Qu'est-ce que vous avez fait ? ... Bon. Je déménage demain. Trinquez, au moins.", "C'est un désastre. Un très beau désastre. À votre santé."],

  // --- Le mot interdit -------------------------------------------------------------------------
  interdit_loi: ["Chut ! À partir de maintenant, un mot est interdit. Comptez les fautes de l'autre, dans votre tête. Je demanderai les comptes.", "Nouvelle loi ! Un mot est interdit, jusqu'à nouvel ordre. Écoutez l'autre. Et comptez."],
  interdit_compte: ["L'heure des comptes ! Combien de fois l'autre a dit le mot interdit ? Honnêtement. Ou presque.", "La police des mots ! Dénoncez-vous l'un l'autre. C'est pour ça qu'on s'aime."],
  interdit_zero: ["Zéro ? Tous les deux ? Vous n'avez pas parlé, ou vous vous protégez. Dans les deux cas, c'est louche."],
  interdit_paye: ["C'est beaucoup. On vide sa conscience, puis son verre.", "Coupable ! La loi est dure, mais elle désaltère."],
  interdit_plus: ["Trop facile. J'en change. Le nouveau mot...", "On garde la loi, on change le mot. Et maintenant..."],

  // --- Les missions secrètes -------------------------------------------------------------------
  mission_donne: ["Regardez vos téléphones. Et cachez-les ! Vous avez chacun une mission secrète. Pour toute la soirée. Pas un mot.", "Agents ! Une mission chacun, sur vos téléphones. L'autre ne doit rien savoir. Jusqu'à la fin."],
  mission_rappel: ["Je ne dis rien. Mais vos missions secrètes ne vont pas se faire toutes seules.", "L'un de vous deux est louche, ce soir. Peut-être les deux. Continuez."],
  mission_fin: ["Avant de partir : les missions secrètes ! Chacun devine celle de l'autre.", "On rallume la lumière, agents. Que manigançait l'autre, toute la soirée ?"],
  mission_oui: ["Réussie, et sans se faire prendre ! Du grand art. L'autre trinque.", "Personne n'a rien vu. C'était pourtant sous vos yeux. Chapeau."],
  mission_vu: ["Grillé ! Ça se voyait depuis le parking.", "Démasqué. L'espionnage, ce n'est pas pour tout le monde."],
  mission_non: ["Pas faite ? Un agent dormant. Très dormant."],

  // --- À suivre : cinq fois chacune, dans l'ordre ----------------------------------------------
  suite_table: ["La table six redemande du sel. ... On n'a pas de table six.", "La table six veut le plat du jour. Je n'ai pas de plat. J'ai à peine un jour.", "J'ai servi la table six. Il n'y avait personne. Mais le verre est revenu vide.", "La table six a laissé un pourboire. En francs. De mille neuf cent douze.", "J'ai retrouvé la table six. C'était un miroir. ... C'est moi qui demandais du sel."],
  suite_jambon: ["On a volé le jambon. Celui du frigo. Je n'accuse personne. Mais je vous regarde.", "L'enquête avance. J'ai trouvé une miette. Elle a demandé un avocat.", "J'ai interrogé le fromage. Il transpire. Il sait quelque chose.", "Nouveau témoin : le cornichon. Il était dans le noir, mais il a tout entendu.", "Affaire classée. Le jambon était derrière le lait. Depuis le début. Je dois des excuses au cornichon."],
  suite_cygne: ["Demain, j'ai procès. Contre un cygne. Il dit que mon cou est une copie.", "Mon avocat a rappelé. C'est un pigeon. Mais il a une mallette.", "Mauvaise nouvelle. Le cygne a pris le même pigeon.", "Le juge a demandé : qui a le plus beau cou ? Tout le monde a regardé la girafe. Elle venait pour une amende.", "Verdict ! C'est la garde partagée. J'ai le cou en semaine, et un week-end sur deux."],
  suite_roman: ["J'écris un roman. Première phrase : il pleuvait. ... Je suis épuisé.", "J'ai avancé. Deuxième phrase : il pleuvait encore. Je tiens un style.", "Rebondissement, dans mon roman ! Il ne pleut plus. J'ai pleuré en l'écrivant.", "Un éditeur m'a répondu. Il dit : c'est court. J'ai dit : c'est dense.", "Mon roman est sorti ! À la bibliothèque, il est rangé avec la météo."],
  suite_sport: ["Je me suis mis au sport. J'ai acheté les chaussures. Je les regarde.", "Deuxième séance. J'ai mis une chaussure. J'ai des courbatures.", "Mon coach m'a dit : écoute ton corps. Mon corps a dit : raclette.", "J'ai couru ! Trois mètres. La raclette partait.", "J'ai eu une médaille ! De participation. Au concours de raclette."],
  suite_plante: ["J'ai adopté une plante. Elle s'appelle Brigitte. Elle est très calme.", "Brigitte perd ses feuilles. Je lui chante des chansons. Elle les perd plus vite.", "J'ai emmené Brigitte chez le vétérinaire. Il m'a dit : monsieur, c'est du persil.", "J'ai fait une omelette. Elle était délicieuse. ... Je ne veux pas parler de Brigitte.", "J'ai adopté un cactus. On ne se touche pas. C'est plus sain."],
  suite_permis: ["Je passe mon permis. Le moniteur est très jeune. Enfin, il l'était lundi.", "J'ai eu mon code ! Quarante fautes sur quarante. Ils m'ont dit : c'est complet.", "Première leçon de conduite. J'ai confondu le frein et le moniteur.", "Le créneau, c'est fait. Il manque le trottoir. Et la boulangerie.", "J'ai le permis ! ... De rester chez moi. C'est signé du préfet."],
  suite_josiane: ["L'autre jour, je suis entré dans un rond-point. J'y ai rencontré Josiane. Elle tournait depuis mars.", "Avec Josiane, on s'est mariés. Dans le rond-point. Le maire tournait aussi.", "On s'est disputés, avec Josiane. Elle a pris la deuxième sortie.", "J'ai refait le tour, pour la retrouver. Dix fois. J'ai le cou en spirale.", "Josiane est revenue ! On a ouvert une crêperie, au milieu. Tout est rond. Tout est lié."],
} as const;
/** Each of these is a story: which families, in no particular order. */
export const SUITES = ["suite_table", "suite_jambon", "suite_cygne", "suite_roman", "suite_sport", "suite_plante", "suite_permis", "suite_josiane"] as const satisfies readonly (keyof typeof DIT_GAGS)[];

/** On the pizza: how it is written, how it is said, what it looks like. */
export const GARNITURES: { mot: string; dit: string; miam?: Miam; picto?: Picto; chose?: Chose }[] = [
  { mot: "Une chaussette", dit: "Une chaussette.", miam: "chaussette" }, { mot: "Un slip en coton", dit: "Un slip. En coton.", chose: "slip" }, { mot: "Des crevettes", dit: "Des crevettes. Non. Pas ma famille.", miam: "crevette" }, { mot: "Un cactus", dit: "Un cactus. Sans les épines. Ou avec. Surprenez-nous.", picto: "cactus" },
  { mot: "Un canard en plastique", dit: "Un canard. En plastique.", picto: "canard" }, { mot: "La lune", dit: "La lune. Oui. Entière.", picto: "lune" }, { mot: "Une moustache", dit: "Une moustache. Frisée, si possible.", picto: "moustache" }, { mot: "Une couronne", dit: "Une couronne. C'est pour la croûte.", picto: "couronne" },
  { mot: "Des croquettes", dit: "Des croquettes. Goût saumon.", chose: "croquettes" }, { mot: "La télécommande", dit: "La télécommande. On sait enfin où elle est.", chose: "telecommande" }, { mot: "Des lunettes", dit: "Des lunettes. Pour qu'elle y voie clair.", chose: "lunettes" }, { mot: "Un café", dit: "Un café. Sur la pizza. Oui, sur.", chose: "cafe" },
  { mot: "Un doudou", dit: "Un doudou. Bien cuit.", chose: "doudou" }, { mot: "Du papier toilette", dit: "Du papier toilette. Triple épaisseur.", chose: "papier" }, { mot: "Un poisson entier", dit: "Un poisson. Entier. Avec son avis.", miam: "poisson" }, { mot: "Un tire-bouchon", dit: "Un tire-bouchon. On ne sait jamais.", chose: "tirebouchon" },
  { mot: "Des clés", dit: "Des clés. Pas les nôtres.", chose: "cles" }, { mot: "Encore du fromage", dit: "Du fromage. Sur le fromage. Et du fromage dessous.", miam: "fromage" }, { mot: "Une petite pizza", dit: "Une pizza. Une petite pizza, sur la pizza.", chose: "pizza" }, { mot: "Des cacahuètes", dit: "Des cacahuètes. Avec la coque. Pour le bruit.", miam: "cacahuete" },
];

/** What must not be said. `mot`: as written on the wall. */
export const INTERDITS: { mot: string; dit: string; epice?: true }[] = [
  { mot: "Oui", dit: "Le mot : oui !" }, { mot: "Non", dit: "Le mot : non !" }, { mot: "Quoi", dit: "Le mot : quoi ! ... Quoi ? ... Oui, quoi !" }, { mot: "Attends", dit: "Le mot : attends ! Vous allez souffrir." }, { mot: "Marcel", dit: "Le mot... c'est mon nom. Désolé. Vous allez devoir m'appeler autrement." },
  { mot: "D'accord", dit: "Le mot : d'accord ! D'accord ?" }, { mot: "Mais", dit: "Le mot : mais ! Tout petit, et partout." }, { mot: "Pourquoi", dit: "Le mot : pourquoi ! Ne demandez pas." }, { mot: "Un chiffre", dit: "Aucun chiffre ! Ni un, ni deux, ni trois." }, { mot: "Un prénom", dit: "Aucun prénom ! Débrouillez-vous." },
  { mot: "C'est", dit: "Le mot : c'est ! Bon courage, c'est tout." }, { mot: "Téléphone", dit: "Le mot : téléphone ! Celui que vous tenez, là." }, { mot: "Je", dit: "Le mot : je ! Plus personne ne parle de soi. Enfin, un peu de calme." }, { mot: "Un gros mot", dit: "Plus un seul gros mot ! Ça va être long." },
  { mot: "Pardon", dit: "Le mot : pardon ! On assume, ce soir." }, { mot: "Un petit nom doux", dit: "Aucun petit nom ! Ni mon cœur, ni mon chat, ni mon jambon.", epice: true },
];

/** For one telephone, and one only. Never read aloud. */
export const SECRETS: { dit: string; epice?: true }[] = [
  ..."Fais dire « fromage » à l’autre.|Touche l’oreille de l’autre trois fois, l’air de rien.|Place « c’est pas faux » dans cinq phrases.|Bâille jusqu’à ce que l’autre bâille.|Vole les coussins un par un. Construis ton trône.|Regarde le plafond jusqu’à ce que l’autre regarde aussi. Trois fois.|Appelle Marcel « patron » toute la soirée.|Invente un mot. Fais-le répéter à l’autre.|Finis trois phrases par « comme dirait ma tante ».|Demande « tu as entendu ? » trois fois. Il n’y a rien.|Chuchote pendant une épreuve entière.|Compte quelque chose à voix haute. Ne dis jamais quoi.|Fais un long compliment sur un coude.|Rapproche-toi d’un centimètre à chaque épreuve.|Parle de toi à la troisième personne pendant dix minutes.|Cache un objet de l’autre. Rends-le à la fin.|Fais chanter l’autre, sans jamais le demander.|Fais croire que tu connais Marcel depuis l’école.|Dis « ah, comme en 2014 » deux fois, avec émotion.|Dis merci à un meuble. Trois fois.|Fais dire « je te l’avais dit » à l’autre.|Pose un objet sur ta tête. N’explique rien.|Apporte de l’eau à l’autre, comme un majordome.|Applaudis chaque fois que l’autre se lève.|Tape dans la main de l’autre cinq fois. Avec cinq raisons.|Raconte un faux souvenir de vacances. Fais-le valider.|Copie la position de l’autre, toute la soirée.|Dis « j’y pense souvent » trois fois, l’air sombre.|Fais lever l’autre deux fois. Jamais pour une vraie raison.|Donne un prénom au canapé. Utilise-le.".split("|").map((dit) => ({ dit })),
  ..."Obtiens un bisou dans le cou, sans le demander.|Frôle la main de l’autre à chaque épreuve.|Fais rougir l’autre avec une seule phrase.|Dis un mot coquin à l’oreille, au pire moment.|Vole trois bisous avant la fin.|Regarde ses lèvres un peu trop longtemps. Cinq fois.".split("|").map((dit) => ({ dit, epice: true as const })),
];

/** What he brings up again, much later. `ok`: only if it was won, or lost. */
export const SOUVENIRS: { r: Ronde; ok?: boolean; dit: string }[] = [
  { r: "shaker", ok: false, dit: "Au fait, j'ai goûté votre cocktail de tout à l'heure. Je ne sens plus ma langue. Merci." },
  { r: "shaker", ok: true, dit: "J'ai servi votre cocktail au canapé. Il s'est levé. Il est parti." },
  { r: "plateau", ok: false, dit: "Je repense aux verres que vous avez cassés. Je les compte, la nuit. Comme des moutons. Qui coupent." },
  { r: "plateau", ok: true, dit: "Le plateau a demandé votre numéro. Il ne s'était jamais senti aussi soutenu." },
  { r: "rire", ok: false, dit: "Tout à l'heure, vous avez ri. Je l'ai noté. Avec l'heure, et la dent." },
  { r: "rire", ok: true, dit: "Tout à l'heure, vous n'avez pas ri à mes blagues. J'y pense. Ça va. Ça va très bien." },
  { r: "mime", ok: false, dit: "J'ai décrit votre mime à un médecin. Il a dit : filmez, la prochaine fois." },
  { r: "mime", ok: true, dit: "Je refais votre mime dans ma tête, depuis tout à l'heure. J'ai mal au genou." },
  { r: "nous", dit: "J'ai relu vos réponses, sur vous deux. Je ne dis rien. Mais l'un de vous sourit trop." },
  { r: "flan", ok: false, dit: "Rappel : tout à l'heure, vous avez cru n'importe quoi. J'ai un pont à vendre. Il est beau." },
  { r: "flan", ok: true, dit: "J'ai répété vos vérités de tout à l'heure à un pigeon. Il est parti faire des études." },
  { r: "monstre", dit: "Votre monstre s'est échappé. Il est dans la cuisine. Il fait la vaisselle. On le garde." },
  { r: "dessin", ok: false, dit: "J'ai encadré votre dessin. À l'envers. Il est mieux." },
  { r: "dessin", ok: true, dit: "Un musée a appelé, pour vos dessins. Ils voulaient l'adresse. Pour porter plainte." },
  { r: "souffle", dit: "Depuis que vous avez respiré, tout à l'heure, les plantes ont pris dix centimètres." },
  { r: "question", dit: "Je repense à votre grand débat. Vous aviez tort tous les deux. C'est rare." },
  { r: "mot", dit: "J'ai relu votre petit mot. Il y a une larme dessus. C'est la mienne. Elle est rose." },
  { r: "prout", ok: false, dit: "Il y a encore l'odeur, vous savez. De tout à l'heure. Elle s'est installée. Elle paye un loyer." },
  { r: "memory", dit: "J'ai encore votre concert dans la tête. Surtout les vents." },
  { r: "labyrinthe", ok: true, dit: "Astérion m'a écrit. Il dit merci, pour le papier. Il s'en est fait une écharpe." },
  { r: "labyrinthe", ok: false, dit: "Astérion attend toujours son papier. Il a lu l'étiquette du shampoing. Quarante fois." },
  { r: "soleil", dit: "Le Minotaure a relevé des empreintes, autour de sa pizza. Je n'ai rien dit. J'ai chanté." },
  { r: "bruiteur", dit: "Quelqu'un a appelé, pour vos bruits de tout à l'heure. Il demande si la vache va mieux." },
  { r: "clown", dit: "Je n'oublierai jamais ce que vous avez fait avec votre visage. J'ai essayé, pourtant." },
  { r: "photo", dit: "J'ai fait tirer votre photo en grand. Le camion arrive demain." },
  { r: "louche", ok: false, dit: "Après vos chiffres de tout à l'heure, un conseil : ne remplissez jamais votre déclaration tout seuls." },
  { r: "detecteur", dit: "J'ai repensé à ton mensonge. Oui, toi. Tu sais très bien." },
  { r: "coussin", ok: false, dit: "Le coussin a porté plainte. Il s'est senti pété." },
  { r: "bombe", ok: false, dit: "On retrouve encore des morceaux de la bombe. J'en avais un dans mon café." },
  { r: "bombe", ok: true, dit: "J'ai gardé la bombe que vous avez désarmée. Elle fait réveil. On ne se rendort jamais." },
  { r: "buffet", ok: false, dit: "Les fourmis ont laissé un avis, sur le pique-nique. Cinq étoiles. Elles reviennent dimanche." },
  { r: "buffet", ok: true, dit: "Les fourmis ont créé un syndicat. À cause de vous. Je négocie." },
  { r: "gobe", dit: "Au fait. Dans ce que vous avez gobé, tout à l'heure, il y avait mon bouton de manchette. Prévenez-moi." },
  { r: "louvre", ok: true, dit: "La police cherche une nacelle. J'ai dit que vous faisiez du jardinage. Très haut." },
  { r: "chante", dit: "Le voisin a beaucoup aimé votre chanson. Il a frappé le rythme. Avec sa tête." },
  { r: "nenuphars", ok: false, dit: "Tu as encore une algue. Là. ... Non, là. ... Laisse. Ça te va bien." },
  { r: "lifting", dit: "J'ai mis ma nouvelle photo de profil. Trois personnes m'ont demandé si j'avais mal." },
  { r: "guimauve", ok: false, dit: "J'ai fini vos guimauves. L'une était bonne. L'autre était un charbon. Je suis les deux." },
  { r: "goutte", dit: "La table colle encore, depuis tout à l'heure. Je ne dirai pas qui a fait déborder. Mais je regarde." },
  { r: "saucisson", dit: "Le saucisson vous salue. Enfin, ce qu'il en reste. Il dit : aïe." },
  { r: "sumo", dit: "J'ai retrouvé de la sauce tomate sur le lustre. Le combat était beau." },
  { r: "western", dit: "Depuis votre duel, il y a un trou dans mon chapeau. Je n'avais pas de chapeau." },
  { r: "vannes", dit: "Je repense à une de vos réponses, tout à l'heure. Laquelle ? La pire. Elle me suit." },
  { r: "colonel", dit: "Le colonel a appelé. Il vous a mis une note. Il a oublié laquelle." },
];

/** On the phone with somebody: who speaks, and what. */
export const DIALOGUES: [Invite | "marcel", string][][] = [
  [["maman", "Allô, mon poussin ? Tu as mangé ?"], ["marcel", "Maman, je suis en direct."], ["maman", "En direct de où ? Tu es à l'hôpital ?"], ["marcel", "Non, maman. Je suis à la télé."], ["maman", "La mienne est éteinte. Je ne te vois pas. Tu as maigri ?"], ["marcel", "Bisous, maman."], ["maman", "Et mets un slip propre !"]],
  [["maman", "Marcel, c'est ta mère. J'appuie où, pour raccrocher ?"], ["marcel", "Mais, maman, tu viens d'appeler."], ["maman", "Oui. Et maintenant, je voudrais raccrocher. Ça coûte."], ["marcel", "C'est le bouton rouge."], ["maman", "Il n'y a pas de rouge. Il y a ma tête. ... Je suis dans un film ?"], ["marcel", "Oui, maman. Et tu es très bien dedans."]],
  [["maman", "Marcel ! Le fils de Josette est devenu chirurgien. Et toi, tu fais quoi ?"], ["marcel", "J'anime, maman. Je fais rire des gens sur un canapé."], ["maman", "Le fils de Josette aussi, il endort les gens."], ["marcel", "J'ai dit : rire, maman."], ["maman", "Oui, mon poussin. Bien sûr."]],
  [["maman", "Mon poussin, j'ai gagné un téléphone ! Il faut juste envoyer ma carte bleue !"], ["marcel", "Non ! Maman ! N'envoie rien du tout !"], ["maman", "Trop tard. Je l'ai mise dans une enveloppe. Avec un petit mot, et du gâteau."], ["marcel", "Tu as posté ta carte ? Avec du gâteau ?"], ["maman", "Ils ont répondu. Ils disent : merci madame, on arrête ce métier."]],
  [["maman", "Marcel, ton père et moi, on a essayé le yoga. À deux."], ["marcel", "Maman. Non. Pas ce soir."], ["maman", "On est coincés. Depuis mardi."], ["marcel", "Mais comment tu téléphones ?"], ["maman", "Avec le nez, mon poussin. Avec le nez."]],
  [["maman", "Tu as une amoureuse, mon poussin ?"], ["marcel", "Maman ! Il y a des gens !"], ["maman", "Des gens ? Bonjour, les gens ! Il a dormi avec une bouée jusqu'à trente ans !"], ["marcel", "Elle était confortable !"], ["maman", "Elle s'appelait Sylvie."]],
  [["livreur", "Allô, bonsoir ! C'est la pizza. Vous vous souvenez de moi ?"], ["marcel", "On n'a rien commandé, ce soir."], ["livreur", "Non, c'est celle de l'année dernière. J'ai trouvé la rue !"], ["marcel", "Et elle est comment ?"], ["livreur", "Elle a des opinions, monsieur. Elle vote."]],
];
/** Lines of a conversation: `dialogue`, `maman_dialogue`… each with its own number. */
export const repliquesDialogues = () => DIALOGUES.flatMap((d, k) => d.map(([qui, dit], i) => [`${qui === "marcel" ? "" : `${qui}_`}dialogue_${k}.${i}`, dit] as [string, string]));

/** A conversation on Marcel's telephone. Each step: what the other one writes; then three answers, what they bring back, and what they are worth. */
export interface Texto {
  qui: string;
  /** Colour of the contact, and what is written in the circle. */
  c: string;
  rond: string;
  pas: { lui: string[]; choix: [mot: string, retour: string, vaut: -1 | 0 | 1][] }[];
  bien: string;
  mal: string;
}
export const TEXTOS: Texto[] = [
  { qui: "Solange ♥ (NE PAS RÉPONDRE)", c: "#9b7bff", rond: "S", pas: [
    { lui: ["Marcel.", "Tu dors ?"], choix: [["Je dors", "Tu réponds en dormant. Comme avant.", -1], ["Non, je pense à toi", "Moi aussi. Surtout à mon aspirateur.", 1], ["C’est qui ?", "SOLANGE. Huit ans de vie commune.", -1]] },
    { lui: ["Tu as toujours mon aspirateur ?"], choix: [["Il a refait sa vie", "Avec QUI ??", 0], ["Il te ressemble, je le garde", "… Il est beau ?", 1], ["Quel aspirateur ?", "Je l’entends derrière toi, Marcel.", -1]] },
    { lui: ["Bon.", "On se voit quand ?"], choix: [["Demain. J’apporte les crevettes", "Tu te souviens que j’aime ça…", 1], ["Je t’envoie l’aspirateur seul", "Il sait prendre le bus ?", 0], ["Quand les poules auront un permis", "Josiane est une poule. Elle a un permis.", -1]] },
  ], bien: "À demain. Mets le gilet qui brille.", mal: "Tu es bloqué. L’aspirateur, non." },
  { qui: "Maman", c: "#ff8fb1", rond: "M", pas: [
    { lui: ["MARCEL C EST MAMAN", "COMMENT ON FAIT LES PETITES LETTRES"], choix: [["Appuie sur la flèche", "J AI APPUYE J AI APPELE LES POMPIERS", 0], ["Reste comme ça, c’est très beau", "MERCI MON POUSSIN", 1], ["Tu cries, maman", "JE NE CRIE PAS J ECRIS", -1]] },
    { lui: ["ILS SONT LA", "ILS SONT SIX", "ILS VEULENT DU CAFE"], choix: [["Fais-leur du café", "ILS RESTENT DINER", 1], ["Qui ça ??", "LES POMPIERS SUIS UN PEU", -1], ["Ferme la porte", "ILS ONT UNE HACHE MARCEL", 0]] },
    { lui: ["LE GRAND EST CELIBATAIRE", "JE LUI DONNE TON NUMERO"], choix: [["Maman, NON", "C EST FAIT", -1], ["Dis-lui que je tiens sur une patte", "IL TROUVE CA FASCINANT", 1], ["Il est grand comment ?", "IL TOUCHE LE LUSTRE", 1]] },
  ], bien: "TU VOIS MAMAN EST LA. BISOUS POINT", mal: "JE LUI AI MONTRE TA PHOTO DE COMMUNION" },
  { qui: "Numéro inconnu", c: "#8d99ae", rond: "?", pas: [
    { lui: ["Bonjour, votre colis est bloqué. Payez 1,99 € ici."], choix: [["C’est quoi, dans le colis ?", "Euh… une surprise.", 1], ["Laissez-le, il l’a cherché", "Monsieur ? C’est un colis.", 1], ["Voici ma carte bleue", "Vraiment ? C’est la première fois que ça marche.", -1]] },
    { lui: ["Il faut payer aujourd’hui monsieur"], choix: [["Je peux payer en crevettes ?", "On n’a pas de case pour ça.", 1], ["Tu as mangé, toi ?", "… Non. Personne ne demande jamais.", 1], ["Je paye deux fois, au cas où", "Monsieur, arrêtez, j’ai honte.", -1]] },
    { lui: ["Je peux vous poser une question ?", "C’est bien, animateur ?"], choix: [["Lâche tout. Viens", "J’ai posé ma démission. J’ai pleuré.", 1], ["C’est comme arnaquer, mais debout", "Je suis assis depuis six ans.", 0], ["Non. Reste malhonnête", "D’accord monsieur.", -1]] },
  ], bien: "Merci Marcel. Vous avez changé une vie. Le colis, c’était moi.", mal: "Merci. Votre compte est vide. Bonne soirée." },
  { qui: "Astérion", c: "#c98a4b", rond: "A", pas: [
    { lui: ["T’as du papier ?"], choix: [["Il t’en reste où ?", "J’en suis au carton", 0], ["J’ai un vieux Télé Z", "Quelle page", 1], ["Encore ??", "C’est un métier", -1]] },
    { lui: ["Et sinon j’ai un rencard ce soir"], choix: [["Avec qui ?", "La sortie. On se cherche depuis longtemps", 1], ["Lave-toi les sabots", "Lesquels", 0], ["Elle est au courant, pour les cornes ?", "Je lui ai dit que c’était un serre-tête", 1]] },
    { lui: ["Je mets quoi"], choix: [["Un pantalon", "Un quoi", 1], ["Ton caleçon à cœurs", "Je l’ai déjà. Je n’ai que lui", 0], ["Reste chez toi", "Je ne trouve pas mon chez-moi", -1]] },
  ], bien: "Merci frérot. Je t’invite au mariage. Prends du fil", mal: "Je me suis perdu dans mon propre couloir. Merci pour rien" },
  { qui: "Proprio", c: "#3a86ff", rond: "P", pas: [
    { lui: ["Bonsoir Marcel.", "J’ai reçu 14 plaintes."], choix: [["14 seulement ?", "C’est par heure.", 0], ["Je les ai écrites moi-même", "Ça explique les crevettes dessinées.", 1], ["Ce sont des fans", "Ils ont des fourches.", -1]] },
    { lui: ["On me parle d’un Minotaure sur le palier."], choix: [["C’est mon cousin", "Il a mangé le paillasson.", 0], ["C’est une peinture", "Elle m’a dit bonsoir.", -1], ["Il paye la moitié du loyer", "Ah. Dans ce cas, embrassez-le.", 1]] },
    { lui: ["Et le loyer ?"], choix: [["Je l’ai mis dans un gâteau", "J’ai mangé le gâteau.", 1], ["Quel mot étrange", "Marcel.", -1], ["Venez trinquer, on en parle", "J’arrive. Je monte des glaçons.", 1]] },
  ], bien: "Soirée formidable. J’ai baissé le loyer. Je crois que j’ai aussi vendu l’immeuble.", mal: "Je vous envoie l’huissier. C’est ma mère. Bon courage." },
  { qui: "Flora, 34 ans, cygne", c: "#ff5d8f", rond: "F", pas: [
    { lui: ["Coucou. Sur la photo c’est vraiment toi ?"], choix: [["Oui, à l’angle près", "Quel angle ?", 0], ["C’est mon frère. Il est chauve", "Il est mignon.", 0], ["Non. En vrai, je suis plus rose", "Oh. J’aime l’audace.", 1]] },
    { lui: ["Tu cherches quoi dans la vie ?"], choix: [["Mes clés", "Ah ! Moi aussi. Tout le temps.", 1], ["L’amour, et un parking", "Dans quel ordre ?", 1], ["Une mutuelle", "C’est… concret.", -1]] },
    { lui: ["On va où, pour un premier verre ?"], choix: [["Dans mon étang. Il est chauffé", "Chauffé comment ?", -1], ["Où tu veux, j’ai une patte de libre", "Tu es bête. J’adore.", 1], ["Chez ma mère, elle a des pompiers", "PARDON ?", 0]] },
  ], bien: "Samedi. Mets-toi sur ton 31. Et sur tes deux pattes.", mal: "Je viens de me souvenir que je pars vivre en Norvège. Ce soir." },
  { qui: "Mauvais numéro", c: "#2ec4a6", rond: "!", pas: [
    { lui: ["Docteur c’est urgent", "C’est normal si c’est vert ?"], choix: [["Vert comment ?", "Vert petit pois. Mais qui clignote.", 0], ["Oui. Le jaune, c’est grave", "AH. Il y a du jaune.", -1], ["Buvez de l’eau et asseyez-vous", "Ça va déjà mieux. Merci docteur.", 1]] },
    { lui: ["Et si ça parle ?"], choix: [["Répondez poliment", "Il dit qu’il s’appelle Bruno.", 1], ["Ça dit quoi ?", "Il veut du gratin.", 0], ["Alors c’est votre mari", "Ah oui. C’est lui.", 1]] },
    { lui: ["Je vous dois combien docteur ?"], choix: [["Rien. Je suis un flamant", "Le docteur est un flamant. Tout s’explique.", 1], ["Douze crevettes", "En chèque ?", 1], ["Rappelez demain", "Bruno s’impatiente.", -1]] },
  ], bien: "Je suis guérie ! Bruno vous embrasse.", mal: "C’était pour la peinture du salon en fait. Tant pis, j’ai tout léché." },
  { qui: "Famille Flamant (27)", c: "#ff9f1c", rond: "FF", pas: [
    { lui: ["Tonton Gérard : une vidéo de chaton", "Cousine Maud : une photo de pied"], choix: [["C’est à qui, le pied ?", "Tonton Gérard : au chaton", 1], ["Pouce en l’air", "Cousine Maud : on ne parle pas de pouce ici", -1], ["Je quitte le groupe", "Tonton Gérard a ajouté Marcel au groupe", 0]] },
    { lui: ["Mamie Rose : qui vient à Noël ?", "Tonton Gérard : moi. Avec l’accordéon"], choix: [["Je serai malade", "Mamie Rose : tu l’étais déjà en 2019 2020 2021", -1], ["Je viens si Gérard vient sans", "Tonton Gérard : sans quoi ?", 1], ["Je ramène un Minotaure", "Mamie Rose : enfin quelqu’un de solide", 1]] },
    { lui: ["Cousine Maud : on fait un cadeau commun ?", "Papa : j’ai pris une bouée"], choix: [["Pour qui, la bouée ?", "Papa : pour moi", 0], ["Je mets cinq euros", "Mamie Rose : quel prince", 1], ["On est des oiseaux d’eau, papa", "Papa : et alors, je coule", 1]] },
  ], bien: "Mamie Rose : on t’aime Marcel. Ramène le Minotaure.", mal: "Le groupe « Famille Flamant sans Marcel » a été créé" },
  { qui: "Ma banque", c: "#0f8f6a", rond: "€", pas: [
    { lui: ["Bonjour. Une dépense inhabituelle : 412 € de crevettes."], choix: [["C’est très habituel", "C’est vrai. Pardon.", 1], ["On m’a volé ma carte", "Le voleur a votre taille, et votre bec.", -1], ["C’était un cadeau", "Pour qui ?", 0]] },
    { lui: ["Avez-vous pensé à épargner ?"], choix: [["J’épargne les gens", "C’est une belle réponse.", 1], ["J’ai pensé à dormir", "Moi aussi. Je finis à 18 h.", 1], ["C’est quoi ?", "Je préviens ma collègue. Elle voulait voir ça.", -1]] },
    { lui: ["Il vous reste 3 €. Que souhaitez-vous faire ?"], choix: [["Les encadrer", "Le cadre coûte 4 €.", -1], ["Une fête", "Je peux venir ?", 1], ["Les doubler au casino", "Monsieur, on parle de trois euros.", 0]] },
  ], bien: "Votre découvert est autorisé. Votre découvert est même encouragé.", mal: "Nous avons vendu votre patte gauche. Merci de votre confiance." },
];
