// An estate agency, five houses nobody wants, and those who never moved out. Marcel is on the radio; the others are closer.
import type { Espece, Outil, Preuve, Relique, Signe } from "./vice.ts";
import type { Genre, Maison } from "./vice-plan.ts";

export const LIGNES_VICE = {
  // --- The agency ---
  vice_entre: ["Flamant Immobilier. On vend des maisons. Certaines sont déjà habitées. C’est là que vous intervenez.", "Flamant Immobilier, bonsoir. La loi impose le diagnostic amiante, plomb, termites. Et présence. Personne ne lit jamais la dernière ligne."],
  vice_revient: ["Vous revoilà. J’ai encore des clefs. Et encore des plaintes.", "Flamant Immobilier. J’ai gardé votre gilet. Il a bougé tout seul, mais je l’ai gardé."],
  vice_pavillon: ["Un pavillon. Trois chambres, quartier calme. Les voisins sont partis. Tous. Le même jour."],
  vice_appartement: ["Un appartement, quatrième étage. Les anciens propriétaires ont laissé les meubles. Et les assiettes. Pleines."],
  vice_ferme: ["Une ferme. Beaucoup de charme. Beaucoup de terrain. On n’a pas tout retourné."],
  vice_clinique: ["Une ancienne clinique. Idéal pour en faire des chambres. C’en était déjà. On ne sortait pas."],
  vice_manoir: ["Un manoir. Neuf pièces. J’en ai compté dix, de l’extérieur."],
  vice_encore: ["Encore une clef. Celle-là, on me l’a rendue par la poste. Sans la main.", "Une maison de plus. Le propriétaire n’a pas raccroché. Je l’entends encore respirer."],
  vice_regle: ["L’un entre. L’autre reste au fourgon, avec le plan. Trouvez qui est resté, rendez-lui ce qui lui manque, et dites son nom."],
  vice_signes: ["Chacun d’eux laisse trois signes. Celui qui est dedans mesure. Celui du fourgon coche."],
  vice_porte: ["Je referme derrière vous. C’est pour les courants d’air. La maison garde la clef."],
  // --- While they look ---
  vice_froid: ["En dessous de zéro. Le chauffage est pourtant compris dans les charges.", "Il gèle dans cette pièce. En été, c’est un argument."],
  vice_champ: ["L’aiguille est au bout. Soit il y a quelqu’un, soit c’est le micro-ondes. Il n’y a pas de micro-ondes."],
  vice_traces: ["Des empreintes. Petites. Et au plafond.", "Des mains sur le mur. Le peintre jure que ce n’est pas lui."],
  vice_photo: ["Il y a quelqu’un sur la photo. Il pose. On va la garder pour l’annonce.", "Vous voyez ça ? Moi, je ne vois rien. Je ne regarde pas."],
  vice_ecrit: ["On a écrit dans le cahier. Belle écriture. On n’apprend plus ça.", "Le cahier est rempli. Vous l’aviez laissé fermé."],
  vice_preuve: ["Gardez ça. Ça appartenait à quelqu’un.", "Un souvenir. Le fourgon a la liste des anciens occupants. Barrez."],
  vice_relique: ["C’est à quelqu’un, ça. Posez-le chez son propriétaire. Pas chez un autre.", "Un objet de famille. Vérifiez que c’est la bonne famille."],
  vice_nerfs: ["Vous respirez fort. Je l’entends. Je ne suis pas le seul.", "Votre cœur passe dans la radio. C’est joli. C’est un peu rapide."],
  vice_pret: ["Trois signes, un seul coupable. Il ne reste qu’à lui parler."],
  vice_aide: ["La pièce la plus froide, en général, c’est la bonne. Prenez le thermomètre.", "Commencez par le thermomètre. Et laissez les portes tranquilles."],
  vice_fourgon: ["On frappe au fourgon. Ne bougez pas. Votre moitié est à l’intérieur, vous la voyez à l’écran."],
  vice_ouvert: ["Vous avez ouvert. Il n’y avait personne. Maintenant, vous êtes deux dans le fourgon."],
  vice_plomb: ["Trois lampes. Pas quatre. L’électricité date d’avant l’électricité."],
  // --- It comes out ---
  vice_chasse: ["Ça vient vers vous.", "Courez, ou cachez-vous. Ne faites pas les deux.", "Ne vous retournez pas. Si. Non."],
  vice_calme: ["C’est passé. Ça s’est recouché. Dans la pièce d’à côté.", "Plus rien. Comptez vos doigts."],
  vice_perdue: ["Ça vous a perdu de vue. Profitez-en, ça ne dure pas."],
  vice_pris: ["Ah.", "Bon. Il y a maintenant deux occupants.", "La caméra tourne toujours. Je préférerais pas."],
  vice_releve: ["Votre moitié est dans une armoire. En vie, si vous courez. Prenez l’autre gilet.", "À vous d’entrer. La même maison, le même problème. Il y a juste quelqu’un en plus dans l’armoire."],
  vice_sauve: ["Vous l’avez. Refermez l’armoire. On ne sait jamais ce qui reste.", "Deux personnes sur deux. C’est au-dessus de la moyenne de l’agence."],
  // --- The name ---
  vice_rite: ["Tenez l’objet. L’autre dit le nom, trois fois, sur le battement. À voix haute. Et on ne lâche rien."],
  vice_refuse: ["Mauvais objet, ou mauvais nom. C’est très mal pris.", "Mauvais nom. Imaginez, vous, qu’on vous appelle Gérard. Pendant soixante ans."],
  vice_rompt: ["Vous avez lâché. On n’attendait que ça."],
  vice_fuite: ["Ça s’en va. Et ça emporte la maison. Sortez. Maintenant."],
  vice_dehors: ["Vous êtes dehors. Je mets « rénové récemment ».", "Sortis. La maison est saine. Je n’ai pas dit confortable.", "Signé. J’ajoute « lumineux ». Il faisait noir partout."],
  vice_avale: ["Le noir vous a attrapé un pied. Il l’a rendu. Il a gardé la chaussure."],
  vice_perdu: ["On ferme le dossier. On dira « vendue avec les meubles ». Vous êtes les meubles.", "Contrat annulé. Je vous garde sur l’annonce. Au deuxième étage, à la fenêtre."],
  vice_boutique: ["Votre commission. Je me suis servi avant. Achetez du matériel, il en revient toujours.", "Du sel, une meilleure lampe. Je ne vends pas de courage, je n’en ai plus."],
  vice_fin: ["Cinq maisons. Toutes vendues. Il reste un bien. Vous le connaissez, vous y êtes assis."],
  // --- Those who stayed. She, he, and somebody with your voice. ---
  defunte_ici: ["Ici.", "Derrière toi.", "Ferme la porte.", "Tu as mis longtemps.", "Pas si fort. Il dort.", "Elle est à toi, cette main ?"],
  defunt_ici: ["Ici.", "Derrière toi.", "Ferme la porte.", "Tu as mis longtemps.", "Pas si fort. Elle dort.", "Rends-moi mes clefs."],
  defunte_chasse: ["Je t’ai trouvé.", "Reste.", "C’est chez moi."],
  defunt_chasse: ["Je t’ai trouvé.", "Reste.", "C’est chez moi."],
  defunte_nom: ["Oui.", "C’était mon nom."], defunt_nom: ["Oui.", "C’était mon nom."],
  // The wrong name, twice; then the right one, with something that belongs to somebody else.
  defunte_non: ["Qui ça ?", "Ce n’est pas moi.", "Ce n’est pas à moi, ça."], defunt_non: ["Qui ça ?", "Ce n’est pas moi.", "Ce n’est pas à moi, ça."],
  autre_fourgon: ["Ouvre. C’est moi.", "Ouvre-moi. Il fait froid.", "J’ai oublié quelque chose. Ouvre.", "Pourquoi tu n’ouvres pas ? C’est moi."],
} satisfies Record<string, readonly string[]>;

export const NOM_E: Record<Espece, string> = { veilleuse: "La Veilleuse", locataire: "Le Locataire", noyee: "La Noyée", aveugle: "L’Aveugle", plafond: "Celle du plafond", visiteur: "Le Visiteur", couturiere: "La Couturière", semblable: "Le Semblable" };
/** What it does, and what saves. */
export const MOEURS: Record<Espece, [string, string]> = {
  veilleuse: ["Elle n’avance que si on ne la regarde pas.", "Gardez-la à l’écran."], locataire: ["Il défend sa chambre.", "Sortez de chez lui."], noyee: ["Elle suit les tuyaux.", "Coupez l’eau."], aveugle: ["Il n’a plus d’yeux. Il écoute.", "Ne bougez plus."],
  plafond: ["Elle suit la lumière.", "Éteignez la lampe."], visiteur: ["Il n’ouvre pas les portes.", "Fermez-les."], couturiere: ["Elle traverse les murs. Lentement.", "Marchez toujours."], semblable: ["Il porte votre gilet.", "Allumez la pièce où il est."],
};
export const NOM_S: Record<Signe, [string, string]> = { froid: ["Froid", "Sous zéro"], champ: ["Champ", "L’aiguille au bout"], traces: ["Traces", "Des mains, à la lampe noire"], voix: ["Voix", "On répond à la radio"], ecrit: ["Écrit", "Le cahier se remplit"], image: ["Image", "Quelqu’un sur la photo"] };
export const NOM_R: Record<Relique, string> = { bougie: "la bougie", clef: "la clef", coquille: "le coquillage", cloche: "la clochette", miroir: "le miroir", clou: "le clou", ciseaux: "les ciseaux", boutons: "les boutons" };
export const NOM_P: Record<Preuve, string> = { lettre: "Un mouchoir brodé", outil: "Un outil de travail", date: "Une médaille" };
export const NOM_O: Record<Outil, string> = { lampe: "Lampe", froid: "Thermomètre", champ: "Compteur", traces: "Lampe noire", image: "Photo", voix: "Radio", ecrit: "Cahier", sel: "Sel" };
export const NOM_M: Record<Maison, [string, string]> = { pavillon: ["12, impasse des Lilas", "Pavillon"], appartement: ["4, rue du Puits, 4e étage", "Appartement"], ferme: ["Lieu-dit Le Fond du pré", "Ferme"], clinique: ["Clinique Sainte-Agathe", "Ancienne clinique"], manoir: ["Domaine des Hautes Haies", "Manoir"] };
export const NOM_G: Record<Genre, string> = { couloir: "Couloir", hall: "Entrée", salon: "Salon", cuisine: "Cuisine", manger: "Salle à manger", chambre: "Chambre", bains: "Bains", bureau: "Bureau", linge: "Lingerie", debarras: "Débarras" };
/** Him, her, and the tool one kept. */
export const TRAVAIL: [string, string, string][] = [["Horloger", "Horlogère", "une loupe"], ["Coiffeur", "Coiffeuse", "un peigne"], ["Boulanger", "Boulangère", "un rouleau"], ["Facteur", "Factrice", "une sacoche"], ["Médecin", "Médecin", "un stéthoscope"], ["Chef d’orchestre", "Cheffe d’orchestre", "une baguette"], ["Cordonnier", "Cordonnière", "une semelle"], ["Serrurier", "Serrurière", "un trousseau"]];
export const TREPAS = ["Une chute dans l’escalier. Vers le haut.", "Une sieste. Depuis 1958.", "Une dispute avec un placard.", "Un courant d’air, très insistant.", "Une soupe. La même, pendant neuf ans.", "Une visite qui ne partait pas.", "Un bain. Il coule encore.", "Une ampoule à changer.", "Un voisin serviable.", "Quelqu’un a refermé la cave. Poliment."];
export const ANNONCES: Record<Maison, string[]> = {
  pavillon: ["Sept pièces, quartier très calme.", "Cuisine équipée. Assiettes sur la table.", "Libre de suite, en principe."],
  appartement: ["Quatrième étage, sans vis-à-vis.", "On vous voit quand même.", "Meubles compris. Vêtements compris."],
  ferme: ["Du caractère, et du terrain.", "Le terrain a été retourné. Deux fois.", "Chien de garde. On cherche le chien."],
  clinique: ["Neuf pièces, larges couloirs.", "Les lits sont fixés au sol.", "Les portes ferment de l’extérieur."],
  manoir: ["Belles hauteurs, belles cheminées.", "Personnel de maison, à l’année.", "À toutes les années."],
};
export type Achat = "lampe" | "sel" | "semelles" | "fusible" | "tisane" | "patte";
/** What a commission buys: name, what it does, what it costs, how many one may have. */
export const RAYON: Record<Achat, [string, string, number, number]> = { lampe: ["Lampe neuve", "On y voit plus loin.", 4, 1], sel: ["Paquet de sel", "Une ligne de plus par maison.", 2, 2], semelles: ["Semelles", "On court plus longtemps.", 4, 1], fusible: ["Fusible", "Quatre pièces allumées.", 3, 1], tisane: ["Tisane", "Les nerfs tiennent mieux.", 3, 1], patte: ["Patte de lapin", "Il vous rate, une fois par maison.", 5, 1] };
