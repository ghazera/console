// A game found at a car boot sale. Marcel watches it from the sofa; the manager is behind his desk; the others are on the stairs.
import type { Evt } from "./pension-plan.ts";
import type { Article, Tueur } from "./pension.ts";

export const LIGNES_PENSION = {
  // --- The disc ---
  pen_entre: ["J’ai trouvé ce disque dans un vide-grenier. Je voulais payer deux euros. Le monsieur m’en a donné cinq pour que je l’emporte.", "Un jeu de mille neuf cent quatre-vingt-seize. La notice est brûlée, la boîte est vide, et le disque est tiède."],
  pen_revient: ["La carte mémoire est toujours là. Elle a gagné un bloc. Personne n’a joué.", "Vous reprenez. Le jeu a continué un peu sans vous. Il ne s’est rien passé, d’après lui."],
  pen_regle: ["Cinquante portes. L’ascenseur est derrière la dernière. Elles ne s’ouvrent que si vous êtes deux. Restez deux."],
  pen_depart: ["Une nuit, pension complète. Petit-déjeuner compris. Personne ne l’a jamais pris."],
  // --- The first time ---
  pen_groom: ["Les lampes tremblent, c’est le groom. Une armoire, vite. Il ne fait pas la différence entre un client et une valise."],
  pen_dame: ["Il y a une dame assise. Ne la regardez pas. Elle a mis des années à se calmer."],
  pen_petit: ["L’un de vous porte quelqu’un sur le dos, et ne sent rien. L’autre le voit très bien."],
  pen_double: ["Vous êtes deux. J’en compte trois."],
  pen_epoux: ["Un long couloir. Restez à portée de main. Et quand le téléphone dit demi-tour, on ne discute pas."],
  pen_eau: ["Un dégât des eaux. Il y a quelqu’un dedans. Elle entend les pas. Marchez lentement, ou montez sur un banc."],
  pen_yeux: ["Ce papier peint dort. Lampes éteintes, et on ne court pas. J’ai le même dans l’entrée."],
  pen_mains: ["Restez au milieu. Les murs ont le bras long."],
  pen_mannequins: ["Ils ne bougent pas quand on les regarde. C’est la seule chose qu’on leur demande."],
  pen_renverse: ["Le disque est rayé. Vu d’ici, la rayure avance.", "Ça, ce n’est pas la console. La console est éteinte depuis tout à l’heure."],
  pen_diner: ["Le dîner. Le chef de rang n’a plus d’yeux, mais il entend une fourchette à trente mètres. Un chiffre sous chaque cloche, dans l’ordre du menu."],
  pen_lessive: ["C’est le linge. Il est propre. Courez."],
  pen_bassin: ["Trois vannes pour vider le bassin. Elle n’aime pas. Que l’un sonne la cloche pendant que l’autre tourne."],
  pen_separes: ["Deux couloirs. La bonne porte de l’un est écrite dans le couloir de l’autre. Parlez-vous, c’est important dans un couple."],
  pen_fin: ["L’ascenseur est au bout. Deux leviers, tirés ensemble, trois fois. Le personnel va monter vous aider. Cachez-vous du personnel."],
  pen_fausse: ["Ce n’était pas une porte. C’était quelqu’un qui fait la porte.", "Mauvais numéro. Comptez. Après douze, il n’y a pas vingt."],
  pen_armoire: ["Cette armoire était occupée. Il l’avait dit. Tout bas.", "On frappe avant d’entrer dans une armoire. C’est la base."],
  // --- When it goes wrong ---
  pen_mort: ["Un client en moins. Le jeu a mis à jour les draps.", "Pas d’inquiétude, on revient deux portes plus loin. Quelque chose revient, en tout cas.", "Une mort dans le jeu. Touchez quand même l’épaule à côté de vous, pour voir.", "Cette mort n’est pas dans la notice. Je l’aurais lu dans les cendres.", "L’un reste en bas, l’autre voit tout d’en haut. C’est le moment de se parler."],
  pen_retour: ["De retour. Un peu pâle. On garde.", "De retour, sans prénom, mais avec les clefs."],
  pen_tousmorts: ["Tous les deux. La chambre est libre. Le concierge a déjà changé la serviette.", "Plus personne. Le jeu continue tout seul encore un peu. Regardez, il est content.", "On recharge la partie. Eux aussi, ils rechargent."],
  pen_ouf: ["Raté. Il est reparti avec un oreiller.", "Vous respirez encore. Le jeu a marqué une croix à côté."],
  // --- On the way up ---
  pen_dix: ["Dix portes. Vous montez d’un étage. L’étage, lui, est descendu un peu."],
  pen_vingt: ["Vingt portes. Troisième étage : les bains. L’eau vient de quelqu’un."],
  pen_trente: ["Trente portes. Cet étage est fermé depuis l’incendie. L’incendie est au quatrième, sur rendez-vous."],
  pen_quarante: ["Quarante. Les combles. On y range ce que les clients laissent. Et les clients."],
  pen_note: ["Il y a de la lecture dans ce tiroir. Personne ne lit jamais les consignes, et après on s’étonne.", "Un mot. L’encre n’est pas sèche. Le jeu a trente ans."],
  pen_seul: ["Votre salon fait un bruit. Ce n’est pas le jeu. J’ai vérifié, j’ai coupé le son il y a une minute.", "Ne vous retournez pas maintenant. Il n’y a rien. Justement.", "Dans ce couloir, il y a une porte de plus qu’hier. Et hier, je n’avais pas le disque.", "Il paraît qu’en mettant sur Pause, on entend les voisins. Je dis ça, je n’ai pas de voisins."],
  // --- The bill ---
  pen_ascenseur: ["Il descend. Cinquante étages. L’hôtel en a cinq."],
  pen_salon: ["C’est un salon. C’est très bien fait, pour l’époque. Il y a même vous."],
  pen_fini: ["Voilà. C’est fini. J’éteins. Je suis en train d’appuyer. J’appuie."],
  pen_rend: ["Vous rendez la clef. Elle est chaude. Le concierge garde l’empreinte.", "On s’arrête là. Votre chambre reste à votre nom. Elle l’était déjà."],
  // --- Behind the desk ---
  tenancier_bonsoir: ["Bonsoir. Vous êtes deux ? Nous verrons bien.", "Bonsoir. Une chambre avec vue ? Elles vous voient toutes."],
  tenancier_palier: ["Vous voilà. J’avais déjà rangé vos affaires.", "Encore vous. Encore deux. Je vais devoir refaire les comptes.", "Un petit quelque chose ? Tout est d’occasion.", "On s’est plaint de vous. Le client d’en dessous. Il n’y a pas d’en dessous.", "Achetez. Là où vous allez, l’argent ne sert à rien."],
  tenancier_vendu: ["Merci. Il ne servait plus à son propriétaire.", "Bon choix. L’autre client avait hésité."],
  tenancier_pauvre: ["Il manque des pièces. Il vous manque toujours quelque chose, à vous deux."],
  tenancier_fin: ["Vous partez déjà ? Et le petit-déjeuner ?"],
  // --- On the stairs ---
  groom_bagages: ["Bagages ?", "Je monte vos affaires.", "Chambre combien ?", "Vous pesez lourd, pour deux."],
  rang_bruit: ["Qui a parlé ?", "J’entends une cuillère.", "Monsieur n’a pas fini son assiette.", "On ne court pas en salle."],
  double_viens: ["C’est par ici.", "Tu viens ?", "Attends-moi.", "Donne-moi la main."],
} as const;

/** What happened, in one sentence: on the half of whoever it happened to. */
export const LECONS: Record<Tueur, string> = {
  groom: "Lampes qui tremblent : une armoire, ou sous un lit. Un chacun.", armoire: "Une armoire se partage mal, et on n’y reste pas longtemps.", fausse: "Lisez le numéro. La bonne porte, c’est celle qui suit.", dame: "La dame assise : on passe en regardant ailleurs, ou les yeux fermés.",
  petit: "Quand l’autre a quelqu’un sur le dos, on le lui arrache. Ou on se retourne trois fois.", double: "Votre moitié a une lampe, une voix, et elle vous répond. Pas lui.", epoux: "Moins de trois pas entre vous. Et demi-tour dès que le téléphone le dit.", baigneuse: "Dans l’eau, on marche. Si elle vient : un banc, une cabine.",
  yeux: "Le papier peint se réveille avec la lumière et les pas pressés.", mains: "Au milieu du couloir. Et loin du mur qui s’agite.", mannequins: "Un qui les regarde, l’autre qui cherche.", chef: "Il est aveugle. S’il s’arrête, arrêtez-vous.", linge: "Suivez la flèche du téléphone, et courez.", couloir: "La bonne porte est écrite chez l’autre. Demandez-lui.",
};
/** The first time, for both. */
export const REGLES: Partial<Record<Evt, string>> = { groom: "Les lampes tremblent : cachez-vous.", dame: "Ne la regardez pas.", petit: "Il est sur son dos. Arrachez-le.", double: "Un de trop.", epoux: "Restez collés.", eau: "Marchez doucement.", yeux: "Lampes éteintes. Ne courez pas.", mains: "Restez au milieu.", mannequins: "Ne les quittez pas des yeux.", renverse: "", diner: "Lisez sous les cloches. Sans bruit.", lessive: "Courez.", bassin: "Une cloche, trois vannes.", separes: "Parlez-vous.", fin: "Deux leviers. Ensemble. Trois fois." };
export const NOM_TUEUR: Record<Tueur, string> = { groom: "Le Groom", armoire: "L’armoire", fausse: "La fausse porte", dame: "La Dame assise", petit: "Le Petit Monsieur", double: "L’autre", epoux: "Les Époux", baigneuse: "La Baigneuse", yeux: "Le papier peint", mains: "Les murs", mannequins: "Les mannequins", chef: "Le Chef de rang", linge: "Le Linge", couloir: "Le couloir" };
export const RAYON_P: Record<Article, [nom: string, dit: string]> = { pile: ["Pile", "Votre lampe tient plus longtemps."], pancarte: ["« Ne pas déranger »", "Le personnel passe son chemin. Une fois."], fiole: ["Fiole", "Une vie. Ne sentez pas."], patins: ["Patins", "On vous entend moitié moins. Pour toute la nuit."] };
export const BUTINS: Record<string, string> = { clef: "La clef", pile: "Une pile", pancarte: "« Ne pas déranger »", fiole: "Une fiole", note: "Un mot", rien: "" };
/** Found in the drawers. */
export const BILLETS = [
  "Chambre 12. Le client dit que le lit respire. Prévu au tarif.", "Ne plus donner la 31. Elle rend mal.", "Si le téléphone sonne, c’est la chambre d’à côté. Il n’y a pas de chambre d’à côté.", "Le groom a encore monté une cliente dans le mauvais étage. Elle s’y plaît.", "Oublié ici : un chapeau, deux gants, les mains.",
  "Merci de ne pas nourrir le papier peint.", "La dame du salon attend son mari. Ne lui dites pas l’année.", "Avis : hôtel calme, personnel attentif, je suis toujours là.", "Le menu change tous les jours. Le cuisinier aussi.", "Je suis passé par cette porte hier. Elle avait le numéro d’avant.",
  "Compter les clients le soir. Compter les clients le matin. Ne pas comparer.", "L’armoire de la 24 ferme de l’intérieur. Qui a la clef ?", "On m’a changé de chambre pendant que je dormais. Puis on m’a changé.", "La piscine est chauffée par quelqu’un.", "Maman dit que le petit monsieur est lourd. Moi je ne vois rien.",
  "À l’attention du personnel : on ne court pas après les clients. On marche vite.", "Il y a cinquante portes. J’en ai ouvert cinquante et une.", "Votre avis nous intéresse. Écrivez-le ici. Plus gros. Avec l’autre main.", "Le docteur est venu pour la fièvre. Il a pris la 18. Il l’a toujours.", "Rappel : le miroir du couloir est une fenêtre.",
  "Si vous lisez ceci, c’est que vous êtes venus à deux. Regardez l’autre.", "Le linge propre se reconnaît : il ne vous suit pas.", "Petit-déjeuner de 7 h à 7 h.", "J’ai demandé une chambre sans vue. Ils m’ont pris les yeux.",
] as const;
/** At night, in the small hours: how each floor is called when one arrives. */
export const ARRIVEES = ["La réception", "Les chambres", "Les bains", "L’étage fermé", "Les combles"] as const;
