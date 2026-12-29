// What is said at the manor: names, and what Inspector Marcel and the others say out loud. Told straight, whatever is on the plate.
import type { Affaire, Arme, Carte, Piece, Suspect } from "./affaire.ts";

export const GENS_M: Record<Suspect, [nom: string, metier: string]> = {
  veuve: ["la Veuve", "trois fois, déjà"], chirurgien: ["le Chirurgien", "suspendu depuis mars"], pharmacienne: ["la Pharmacienne", "goûte tout avant de vendre"], boucher: ["le Boucher", "livre à domicile"],
  comtesse: ["la Comtesse", "chez elle partout"], violoniste: ["la Violoniste", "change ses cordes elle-même"], heritier: ["l’Héritier", "pressé"], garde: ["le Garde-chasse", "tire d’abord"],
  cuisiniere: ["la Cuisinière", "ne jette rien"], notaire: ["le Notaire", "partage tout"], jardinier: ["le Jardinier", "creuse la nuit"], medium: ["la Médium", "n’a rien vu venir"],
};
export const PIECES_M: Record<Piece, [nom: string, dans: string]> = {
  cuisine: ["la cuisine", "dans la cuisine"], bains: ["la salle de bains", "dans la salle de bains"], buanderie: ["la buanderie", "dans la buanderie"], froide: ["la chambre froide", "dans la chambre froide"], biblio: ["la bibliothèque", "dans la bibliothèque"], salon: ["le salon", "dans le salon"],
  chambre: ["la chambre", "dans la chambre"], manger: ["la salle à manger", "dans la salle à manger"], cave: ["la cave", "dans la cave"], serre: ["la serre", "dans la serre"], garage: ["le garage", "dans le garage"], chapelle: ["la chapelle", "dans la chapelle"],
};
export const ARMES_M: Record<Arme, [le: string, un: string]> = {
  hachoir: ["le hachoir", "un hachoir"], rasoir: ["le rasoir", "un rasoir"], tronconneuse: ["la tronçonneuse", "une tronçonneuse"], scie: ["la scie circulaire", "une scie circulaire"], pic: ["le pic à glace", "un pic à glace"], crochet: ["le crochet de boucher", "un crochet de boucher"],
  perceuse: ["la perceuse", "une perceuse"], cloueuse: ["la cloueuse", "une cloueuse"], masse: ["la masse", "une masse"], fer: ["le fer à repasser", "un fer à repasser"], broyeur: ["le broyeur à branches", "un broyeur à branches"], moulin: ["le moulin à viande", "un moulin à viande"],
};
export const maj = (s: string) => s[0].toUpperCase() + s.slice(1);
export const nomS = (a: Pick<Affaire, "gens">, s: number) => GENS_M[a.gens[s]][0];
export const nomP = (a: Pick<Affaire, "pieces">, p: number) => PIECES_M[a.pieces[p]][0];
export const dansP = (a: Pick<Affaire, "pieces">, p: number) => PIECES_M[a.pieces[p]][1];
export const nomT = (a: Pick<Affaire, "trucs">, o: number) => ARMES_M[a.trucs[o]][0];
/** The name on a card. */
export const nomC = (a: Pick<Affaire, "gens" | "pieces" | "trucs">, c: Carte) => (c[0] === "s" ? nomS(a, +c[1]) : c[0] === "p" ? nomP(a, +c[1]) : nomT(a, +c[1]));
const ELLES = new Set<Suspect>(["veuve", "pharmacienne", "comtesse", "violoniste", "cuisiniere", "medium"]);
/** « innocent » or « innocente ». */
export const accord = (a: Pick<Affaire, "gens">, c: Carte, mot = "innocent") => mot + ((c[0] === "s" ? ELLES.has(a.gens[+c[1]]) : c[0] === "p" ? /^la |^l’/.test(nomP(a as Affaire, +c[1])) : /^la /.test(nomT(a as Affaire, +c[1]))) ? "e" : "");

export const DIT_ENQUETE = {
  enq_debut: ["Inspecteur Marcel. J'ai reçu un appel. Et un doigt.", "Bonsoir. Personne ne sort. Ceux qui sont entiers, levez la main.", "Beau manoir. Ça sent le fer. Et le gratin.", "On m'a dit : venez vite, c'est un carnage. J'ai mangé avant.", "Inspecteur Marcel. Brigade des Morceaux. Où est le reste ?", "Je suis l'inspecteur. L'imperméable est loué. S'il y a des taches, on partage les frais.", "Edmond Lecorps donnait un dîner. Il l'a eu.", "On m'a appelé pour monsieur Lecorps. On m'a dit de venir avec un seau.", "Monsieur Lecorps ne pourra pas nous recevoir. Pas en une fois."],
  // One for each evening, in order.
  enq_recit: ["Monsieur Lecorps faisait chanter tout le monde. Quelqu'un a trouvé qu'il prenait trop de place. Alors on l'a plié.", "Il allait lire son testament ce soir. Tout le monde y était. Personne n'a aimé la page douze.", "Un bal masqué. Au moment de tomber les masques, il est tombé un peu plus.", "Il se fiançait ce soir. Il devait sortir du gâteau. Il est bien dans le gâteau.", "On chassait le cerf. On a trouvé mieux. Quinze ans d'attente, pour ce trophée.", "On appelait un mort. Il a répondu tout de suite. Il était dans la pièce.", "Une vente aux enchères. Monsieur Lecorps, en trois lots. Le deuxième cligne encore.", "Le piano sonnait faux, depuis le dessert. On a regardé dedans.", "Il a soixante ans aujourd'hui. On a voulu lui faire une surprise. Bravo. Je suis surpris.", "Monsieur Lecorps est sur le toit. Il indique le nord."],
  enq_regle: ["Trois cartes dans l'enveloppe. Un nom, une pièce, une arme. Les autres sont dans vos mains, dans les miennes, et sous les meubles.", "Entrez quelque part, accusez quelqu'un. Si j'ai la carte, je vous la montre. Si personne ne dit rien, commencez à courir."],
  enq_rang: ["Les voilà. Six têtes de coupable. Encore attachées.", "En ligne. De face. Et on arrête de goutter.", "Observez bien. Il y en a un qui a du sang jusque dans les oreilles.", "Personne n'a rien vu. Ils l'ont dit tous ensemble. En rythme.", "Ils étaient tous aux toilettes. Il n'y a qu'une toilette."],
  enq_tour: ["À moi. Je réfléchis. Ne me regardez pas les genoux.", "Laissez faire un professionnel. J'ai lu la moitié d'un livre.", "J'ai un pressentiment. Ou c'est le gratin.", "Je note tout. Là, j'ai dessiné un cheval.", "Je vais interroger le buffet.", "Mon carnet est plein. J'ai commencé la nappe.", "Je soupçonne tout le monde. Surtout la lampe.", "On avance. Dans quoi, je préfère ne pas savoir."],
  enq_hyp: ["J'ai une théorie. Elle est sale.", "Je le vois comme si j'y étais. Vous allez voir aussi.", "Suivez-moi bien. Éloignez les enfants.", "Voilà comment je l'aurais fait. Enfin. Comment on l'a fait.", "Je propose ceci. Mettez une serviette.", "Imaginons. J'imagine très bien.", "C'est une simple supposition. Avec beaucoup de sauce.", "Fermez les yeux. Non, ouvrez. C'est mieux ouvert."],
  enq_doit: ["Montrez-moi une carte. Je ne dirai rien. Je le dessinerai.", "Vous avez quelque chose pour moi. Je le vois à votre nez.", "Une carte. Doucement. Gardez vos mains visibles.", "Allez. Entre collègues."],
  enq_refute: ["Non. J'ai la preuve ici. Elle colle.", "Ça ne tient pas. C'était pourtant joli.", "Raté. Mais on a bien vu les détails. Merci.", "Non. Présentez vos excuses. Et rendez-lui son oreille.", "J'ai accusé une chaise, un jour. J'étais plus près que vous.", "Non. Et quelqu'un va devoir passer la serpillière pour rien.", "Bien tenté. La victime n'est pas d'accord non plus.", "C'est non. Rangez ça. Avec le manche vers le haut."],
  enq_passe: ["Personne ne dit rien. J'adore quand personne ne dit rien.", "Tiens. Tout le monde regarde ses chaussures.", "Ah. Là, on brûle. Quelqu'un, en tout cas.", "Aucune carte. Je note. Je souligne. Je perce le papier."],
  enq_trouve: ["Beau morceau.", "C'est encore tiède.", "Pas sur la table. J'ai dit pas sur la table.", "Ça se mange, dans certaines régions.", "On sent que c'était quelqu'un.", "Ne le secouez pas, il en reste.", "Vous avez quelque chose sur le menton. C'est à lui.", "Une carte. Entre deux côtes. C'est bien rangé, ici."],
  // One for each thing that happens, in order.
  enq_ev: ["Le majordome est tombé. Ne regardez pas mes cartes. Trop tard. Vous les avez vues.", "Le téléphone. À cette heure-ci, c'est soit un indice, soit une mutuelle.", "Une lettre anonyme. Les lettres viennent du programme télé. Je reconnais le mardi.", "N'ouvrez pas ce placard. Voilà. On l'a ouvert.", "Bon chien. Qu'est-ce que tu as dans la gueule ? Lâche. Lâche la main.", "Là. À la fenêtre. Quelqu'un regarde. Et il ne pleut que sur lui.", "La table se lève. Monsieur Lecorps veut nous dire quelque chose. Il articule moins bien qu'avant.", "On a écrit sur le miroir. C'est du rouge. Ce n'est pas du rouge à lèvres.", "Chacun fait passer une carte à son voisin. C'est la tradition. Je viens de l'inventer.", "Je ferme les yeux deux minutes. Je dors d'un œil. L'autre aussi.", "Ne vous retournez pas. Il est très près. Il sent la menthe.", "Quelqu'un entend grincer ? Moi, j'entends grincer.", "Un petit punch, pour se remettre. Il est vert. C'est frais, le vert.", "La police. Enfin des gens sérieux. Il va tout prendre en main. Tant qu'il en a.", "Il avoue. Il pleure. Il n'a rien fait. Il voulait juste qu'on le regarde.", "Le monte-plats. Je n'ai rien commandé. Ça me parle.", "Ce portrait vous suit des yeux. Il vous suit aussi des mains."],
  enq_ouf: ["Parti. On respire.", "Il renifle, et il s'en va. Il reviendra.", "Bien. J'ai fait dans l'imperméable. Il est loué."],
  enq_touche: ["Raté. Appuyez fort, ça va s'arrêter.", "C'est superficiel. Enfin, je crois que c'est l'os.", "Il a pris un souvenir.", "Ça pique un peu. C'est la lame."],
  enq_coupure: ["Plus de lumière. Comptez-vous.", "Ah. Le noir. Quelqu'un va y laisser quelque chose."],
  enq_second: ["Un de moins. Au moins, on sait que ce n'est pas lui. Rayez.", "Je raye son nom. Je raye aussi son dessert.", "Voilà un innocent. Il l'est à plusieurs endroits."],
  enq_dernier: ["Dernier tour. À minuit, il faudra accuser quelqu'un. Un vivant, de préférence.", "Bientôt minuit. Après, je suis payé double, et je n'ai pas le droit."],
  enq_accuse: ["Minuit. Qui, où, avec quoi. Mettez-vous d'accord.", "Tout le monde au salon. C'est là qu'on accuse. J'ai lu ça quelque part."],
  enq_accuse_duel: ["Minuit. Chacun son coupable. En secret.", "Accusez. Sans regarder le téléphone d'à côté."],
  enq_enveloppe: ["L'enveloppe. Elle est tiède. J'étais assis dessus.", "On ouvre. Reculez un peu. Des fois, ça gicle.", "Voyons ça. Si c'est bon, vous partez. Si c'est faux, vous restez aussi, mais triste."],
  enq_elimine: ["Faux. Vous venez d'envoyer quelqu'un en prison. Il avait une belle voix.", "Non. L'accusé demande des excuses, et un sandwich.", "C'est faux. Rendez l'imperméable.", "Mauvaise réponse. Je remets les cartes dedans, et vous, vous sortez."],
  enq_marcel_tort: ["Ah. J'étais sûr de moi. C'est souvent comme ça que ça commence.", "Faux. On n'en parle pas dans le rapport. Je bois, et je me tais.", "Bon. J'ai accusé quelqu'un de très bien. Je lui enverrai des fleurs."],
  enq_marcel_gagne: ["Et voilà. Trouvé par un oiseau. Réfléchissez à ça, cette nuit.", "Affaire résolue. Par moi. Je vais l'encadrer.", "J'ai trouvé avant vous. Avec un cerveau gros comme une noix."],
  enq_vrai: ["Voilà ce qui s'est vraiment passé. Éloignez le dessert.", "La vérité, maintenant. Elle tache.", "Je vais vous montrer. Asseyez-vous. Pas là, c'est mouillé."],
  enq_juste: ["C'est exactement ça. Emmenez-moi ça. Avec un seau.", "Parfait. Je n'aurais pas fait mieux. J'aurais fait moins bien, même.", "Affaire classée. Je mets mon nom sur le rapport.", "Tout est bon. Je suis ému. Personne n'en parle."],
  enq_rate: ["Le vrai coupable vous a tenu la porte. Il avait un sac. Le sac gouttait.", "Un innocent va en prison. Le coupable passe l'aspirateur.", "On ne le dira à personne. La victime non plus."],
  enq_gagne_duel: ["Un seul de vous deux est inspecteur. L'autre paie.", "Il y a un cerveau dans cette pièce. Je parle du vôtre, pas de celui qui est par terre."],
  enq_egal_duel: ["Aussi forts l'un que l'autre. C'est louche.", "Égalité. Personne ne se vante."],
  enq_encore: ["Le téléphone sonne. On a trouvé une jambe. Elle n'est à personne d'ici. On y va ?", "J'ai une autre affaire. Elle est encore tiède. On la prend ?", "Il se passe toujours quelque chose, dans ce manoir. Une autre ?"],
  enq_fin: ["Bon travail. Je rends l'imperméable. Ils ne vont pas être contents.", "L'enquête est finie. Je rentre à pied. J'ai le choix, on en a retrouvé trois."],
  // Those who are asked, in their own voices.
  enq_x_veuve: ["Encore un enterrement. J'ai déjà la robe.", "Mon troisième mari aussi est tombé en morceaux. On s'habitue.", "Je ne pleure pas. J'ai un rhume.", "Attention. Vous marchez dans quelqu'un."],
  enq_x_chirurgien: ["Très belle coupe. Je parle en professionnel.", "J'ai voulu recoudre. Il manquait des pièces.", "Ce sang n'est pas à moi. C'est déjà ça.", "Je n'ai perdu personne, ce soir. Enfin, si."],
  enq_x_pharmacienne: ["J'ai quelque chose pour ça. Pour ça aussi. Pour ça, non.", "Deux cachets, et on n'entend plus les cris.", "Ne touchez pas ce flacon. Il est vivant.", "Je note tout ce que les gens avalent. Vous, ça fait beaucoup."],
  enq_x_boucher: ["C'est du travail d'amateur. Regardez-moi cette tranche.", "On me regarde toujours en premier. C'est le tablier.", "Moi, je pèse. Et là, il manque quatre kilos.", "Je ne mélange jamais le travail et les gens."],
  enq_x_comtesse: ["On a saigné sur mon tapis persan. Quel manque d'éducation.", "Je n'ai pas crié. Une comtesse ne crie pas. Elle hausse.", "Faites vite, j'ai quelqu'un dans la perruque.", "Dans ma famille, on s'empoisonne. C'est plus propre."],
  enq_x_violoniste: ["J'ai entendu le cri. C'était un la. Un peu bas.", "J'ai joué plus fort, pour couvrir. C'est tout ce que j'ai fait.", "Il y a un cheveu dans mon archet. Ce n'est pas du cheval.", "Je joue mieux quand quelqu'un meurt."],
  enq_x_heritier: ["Avant toute chose. Est-ce que ça change le testament ?", "J'étais très proche de la victime. Cinq, six mètres.", "J'ai marché sur une oreille. Vous remboursez les chaussures ?", "Je suis en deuil. Ça se voit au cocktail."],
  enq_x_garde: ["Un sanglier ne fait pas ça. Un sanglier a de la dignité.", "J'ai suivi la piste. Elle allait dans les deux sens.", "Ça, c'est une morsure. Ah non. Pardon. C'est moi.", "Vingt ans que je vide des bêtes. Là, j'ai posé ma fourchette."],
  enq_x_cuisiniere: ["Qui a touché à mon congélateur ?", "Goûtez-moi ça. Dites-moi si c'est quelqu'un.", "J'ai compté mes couteaux. Il y en a un de trop.", "On ne gâche pas, dans cette maison."],
  enq_x_notaire: ["Je peux certifier le décès. C'est cent vingt euros.", "Chaque morceau doit être inventorié. En trois exemplaires.", "Je n'ai rien vu. Lu et approuvé.", "Vous saignez sur un document officiel."],
  enq_x_jardinier: ["C'est bon pour les rosiers, le sang. Je ne dis rien, j'informe.", "J'ai trouvé un pied dans les bégonias. Je l'ai arrosé.", "La terre est meuble, ce soir. C'est tout ce que je dirai.", "Moi, je creuse. Je ne demande pas pour qui."],
  enq_x_medium: ["La victime me parle. Elle dit aïe.", "Je sens une présence. Ah non, c'est vous.", "Les esprits sont formels. Ils ont vu un couteau. Ou une fourchette.", "Je vois un long voyage. En plusieurs sacs."],
  enq_m_veuve: ["J'avais déjà la tenue.", "J'aime les enterrements. Il en manquait un, cet hiver.", "On m'a dit : refais ta vie. J'ai commencé par défaire celle de quelqu'un."],
  enq_m_chirurgien: ["Je voulais juste enlever l'appendice. J'avais un bon rythme.", "On m'a retiré mon permis d'opérer. Pas mes instruments.", "C'était une simple consultation. Elle a duré."],
  enq_m_pharmacienne: ["Il fallait bien tester les dosages. Après, il fallait ranger.", "Personne ne lit la notice. C'était écrit dessus.", "C'était ça, ou faire l'inventaire."],
  enq_m_boucher: ["On m'a demandé un rôti pour douze. Personne n'a dit de quoi.", "Végétarien. On m'a dit ça, à ma table. Végétarien.", "Quand j'ai commencé, je finis. C'est de famille."],
  enq_m_comtesse: ["On a posé un verre sur le piano. Sans dessous-de-verre.", "On m'a appelée madame. C'est comtesse.", "Je m'ennuyais. La télévision ne marche plus depuis mars."],
  enq_m_violoniste: ["On a applaudi entre deux mouvements.", "Il me fallait des cordes neuves. Le boyau, c'est ce qu'il y a de mieux.", "On m'a demandé si je connaissais quelque chose de plus connu."],
  enq_m_heritier: ["J'étais deuxième sur le testament.", "Je n'avais jamais rien fait de mes mains. J'ai adoré.", "J'avais promis de faire le ménage. J'ai vu grand."],
  enq_m_garde: ["J'ai crié : attention, sanglier. Personne ne s'est baissé.", "La saison ouvrait à minuit. J'ai pris un peu d'avance.", "J'avais une place libre au-dessus de la cheminée."],
  enq_m_cuisiniere: ["On a mis du ketchup sur ma blanquette.", "Il restait de la place au congélateur.", "Je voulais juste faire un bouillon. C'est parti tout seul."],
  enq_m_notaire: ["J'ai partagé en parts égales. C'est mon métier.", "On refusait de signer. J'ai pris la main.", "Quarante ans de paperasse. Un soir, on déborde."],
  enq_m_jardinier: ["C'était une mauvaise herbe. Ça revenait tous les dimanches.", "On m'a dit : taille dans le vif. J'ai demandé confirmation. On a ri. J'ai taillé.", "Les rosiers avaient faim."],
  enq_m_medium: ["J'avais prédit un drame. À onze heures, toujours rien. J'ai une réputation.", "Les esprits m'ont dit de le faire. Après, ils ont dit que c'était une blague.", "Je voulais un nouveau contact de l'autre côté."],
};
