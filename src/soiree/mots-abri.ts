// What is said about the end of the world, by somebody who had plans for the weekend. Read in the tone of a weather report.
import type { Fin, Hote, Issue, Nouvelle } from "./abri.ts";
import { FAITS } from "./abri-faits.ts";

export const NOMS_G: Record<Hote, string> = { mamie: "Mamie Huguette", kevin: "Kévin", marcel: "Marcel", chat: "Le chat" };
const MORT: Record<Fin, string[]> = {
  soif: ["{} n’a plus soif.", "{} a fini par boire la peinture."], faim: ["{} a mangé sa ceinture. Puis plus rien.", "{} regardait les raviolis. Les raviolis ont gagné."], fievre: ["{} est resté{e} rose. Très paisible. Très rose.", "{} a éclos cette nuit."],
  dehors: ["{} n’est pas rentré{e}. Ses pantoufles, si.", "{} a trouvé mieux, ou pire."], parti: ["{} est parti{e} dans la nuit. Il manque aussi la cuillère.", "{} a claqué la trappe. Deux fois, pour qu’on entende."], crevette: ["{} a cessé de lutter. {} a dix pattes, maintenant.", "{} est parti{e} vivre avec les autres. On entend des claquettes."],
};
let k = 0;
/** One night's news. Nobody here is a he or a she: only a name. */
export function nouvelle(n: Nouvelle, nom: string, fin: Fin | null): string {
  if (n.quoi === "revient") return `${nom} est de retour. Tout le monde a compté les pattes.`;
  if (n.quoi === "guerit") return `${nom} n’est plus rose. Juste un peu saumon.`;
  if (n.quoi === "malade") return `${nom} est rose.`;
  const l = MORT[fin ?? "soif"], s = l[k++ % l.length]; return s.replace(/\{\}/g, nom).replace(/é\{e\}/g, n.id === "mamie" ? "ée" : n.id === "a" || n.id === "b" ? "é·e" : "é").replace(/i\{e\}/g, n.id === "mamie" ? "ie" : n.id === "a" || n.id === "b" ? "i·e" : "i");
}
export const FINS: Record<Issue, [court: string, long: string]> = {
  armee: ["Sauvés.", "Le général a retrouvé ses clés. Elles étaient dans l’hélicoptère."], poulain: ["Derrière le mur…", "Mme Poulain a 1 400 bouteilles et aucune question. Vous habitez là, maintenant."], glaces: ["Il démarre.", "Le camion fait du 30. Les crevettes courent derrière. Elles veulent pistache."],
  soleil: ["Il fait beau.", "Le nuage est parti. Les voisins vont bien. Ils ont juste plus de pattes qu’avant."], morts: ["Plus personne.", "L’abri est en parfait état. Il est à louer."], crevettes: ["Dix pattes chacun.", "Vous avez une petite maison au fond de la baie. Vous êtes très heureux. Vous ne savez plus lire."],
};
/** What is in a drawer where there is nothing. */
export const VIDES = ["Des sachets, dans un sachet.", "Un pull. Il respire.", "Votre acte de naissance. Barré.", "Des boutons. Tous pareils.", "Une seule chaussure. Mouillée.", "Un mot : « Pas ici. »", "Une photo de vous, endormis.", "Des piles mortes, bien rangées.", "Des clés. Aucune porte.", "Un tiroir plus petit.", "Une perruque. Votre coupe.", "Des dents de lait. Beaucoup.", "La télécommande de quelqu’un d’autre.", "Un menu de Noël, daté de demain.", "Du papier bulle. Déjà éclaté.", "Un bruit. Il est parti.", "Un dessin d’enfant. Vous êtes dessus.", "Des bougies « 7 ». Que des 7.", "Une liste de courses : « eux ».", "Une main courante. De qui ?", "Rien. Mais c’est tiède.", "Un autre peignoir. Encore chaud.", "Le double de vos clés. Usé.", "Un carnet. Vos horaires."];
export const LIGNES_ABRI = {
  min_debut: ["La crevetterie de Saint-Glinglin vient d’exploser. Le nuage est rose. Il sent la mayonnaise. Il arrive.", "Mesdames, messieurs, la crevetterie a sauté. La mairie parle d’un incident très localisé. Elle en parle de loin.", "Bon. La crevetterie. On savait. Il y avait un panneau « Ne pas empiler ». Ils ont empilé.", "Ceci n’est pas un exercice. L’exercice était prévu jeudi."],
  min_regle: ["Belle soirée. Faites le tour de la maison. Regardez bien où est la trappe, dans l’entrée. On ne sait jamais. Enfin, moi, si."],
  min_boum: ["Soixante secondes ! Tout est dans les placards. L’eau, les boîtes, les gens. Dans le trou ! Et soyez dedans avant qu’elle se ferme !", "Ouvrez tout ! Prenez tout ! Jetez tout dans la trappe ! Et sautez avant qu’elle se ferme !", "La crevetterie a sauté ! Videz les placards dans la trappe ! Elle ne vous attendra pas !"],
  min_refus: ["Je suis en peignoir. Redemandez.", "Je n’ai pas fini mon verre."], mamie_min: ["Attendez. Je finis ma grille. En six lettres, « fin du monde » ?", "Je ne pars pas sans mon tricot."], kevin_min: ["Deux minutes. C’est en ligne, je peux pas mettre pause.", "Attends, y a un boss."],
  voisine_entre: ["Ne vous levez pas. Je connais la maison.", "Bonsoir. C’est pour du sel."], voisine_prend: ["Je vous le rends demain.", "C’est juste pour dépanner."], voisine_rien: ["Vous n’avez rien ? Je repasse."], pyjama_occupe: ["Occupé."],
  min_visse: ["Vissez ! Vissez, ils arrivent !", "La roue ! Tournez la roue !"], voisine_trappe: ["Vous êtes là ?... Je vois la lumière.", "Ouvrez. J’ai oublié mon bras."], min_ferme: ["Voilà. Elle est fermée. Ils sont dehors. Normalement.", "Fermée. Comptez-vous. Recomptez-vous."],
  min_vite: ["Vous connaissez la maison. Elle a changé. Repérez vite.", "Quelqu’un a encore déplacé les meubles. Je ne dirai pas qui.", "Regardez bien où est l’eau. La dernière fois, vous avez sauvé un harmonica."],
  min_trente: ["Trente secondes. Le nuage est chez le boulanger.", "Trente secondes. On ne trie pas, on prend.", "Il reste la moitié. De temps. Pas de vous."],
  min_dix: ["Au trou ! Au trou ! Tout le monde au trou !", "Laissez ça ! Sautez !", "Le nuage est dans l’entrée. Il s’essuie les pieds."],
  min_rien: ["Vous n’avez rien pris. Je répète : rien. J’admire presque."], min_peu: ["C’est léger. Ce sera une aventure intime.", "J’ai vu des pique-niques mieux préparés."], min_bien: ["Beau travail. On dirait un déménagement, avec moins de cris.", "Vous avez de quoi voir venir. Et ça va venir."],
  min_marcel_oui: ["Vous m’avez pris sous le bras. Personne ne m’avait jamais sauvé en peignoir.", "Merci de m’avoir emmené. J’ai aussi pris mon verre. C’est lui qui comptait."], min_marcel_non: ["Vous avez pris les raviolis. Et moi, je suis resté dans le salon. Très bien. Je commente d’ici. Il fait rose.", "Personne ne m’a pris. Ce n’est rien. Le nuage, lui, m’a serré la main."],
  min_jour: ["Le nuage est encore là. Il a posé ses affaires.", "Ce matin, les oiseaux ont chanté. Puis ils ont parlé.", "Bulletin du matin : rose, puis rose, avec des éclaircies roses.", "La mairie conseille de rester chez soi. La mairie a des antennes.", "Il n’y a plus de lundi. C’est le premier point positif.", "Le facteur est passé. Par le mur.", "Quelqu’un a gratté toute la nuit. Il a fini par trouver.", "Le journal est arrivé. Il est mouillé. Il parle de nous.", "La mer est montée jusqu’au rond-point. Elle a mis son clignotant.", "On a marché sur la trappe à quatre heures. Avec beaucoup de pieds."],
  min_tranche: ["Vous n’êtes pas d’accord. Je tranche. Ne me remerciez pas.", "Pile, c’est moi. Face aussi.", "On ne va pas y passer la fin du monde. J’ai choisi."], min_troc: ["Marché conclu. Je ne reprends pas la marchandise.", "Un plaisir de faire des affaires avec des gens qui ont soif.", "Santé. Et voilà votre dû."],
  min_sort: ["Peignoir fermé, tuba droit. En haut, on ne voit rien. En bas, on voit tout, et on parle.", "Celui qui reste a le périscope. Celui qui court a les pantoufles. Chacun son métier.", "Ne touchez à rien de rose. Ça vous laisse le ciel. Non. Pas le ciel."],
  min_rentre: ["Retour au complet. Essuyez-vous les pieds. Tous les pieds.", "Vous sentez la mer. C’est inquiétant, elle est à cent kilomètres."], min_rate: ["On a retrouvé une pantoufle, puis l’autre, puis le reste.", "C’était courageux. Et très court."],
  min_mort: ["On va garder sa place. Et sa part.", "Une minute de silence. Bon, vingt secondes. On n’a pas le stock."], min_part: ["Un départ. Je note l’heure. Et l’odeur.", "Ça fait une bouche de moins. Ou dix pattes de plus, dehors."],
  min_fin_armee: ["L’armée ! Ils ont mis une échelle de corde. Mamie passe devant. Discutez avec elle si vous voulez.", "Vous êtes sauvés. On vous dépose où ? Il ne reste que Limoges."], min_fin_poulain: ["Derrière la brique, une cave à vin. Mme Poulain nous attendait. Elle avait mis la table en 1974."], min_fin_glaces: ["Trois roues, un cornet, plus de freins. On ne reviendra pas. Quelqu’un veut une gaufrette ?"],
  min_fin_soleil: ["Le nuage est parti sans dire au revoir. Ouvrez la trappe. Dites bonjour aux voisins. Ne regardez pas leurs pieds."], min_fin_morts: ["L’abri est très calme, tout à coup. J’ai retrouvé la dernière boîte. J’étais assis dessus."], min_fin_crevettes: ["Regardez-les. Vingt pattes à eux deux, et aucune ne se marche dessus. C’est ça, l’amour."],
  min_encore: ["Une autre maison, un autre nuage ? J’ai remis de l’eau dans les placards."], min_salue: ["On remonte. Doucement. Une marche, puis dix pattes."],
  min_fait: FAITS.map((f) => f.texte),
};
export const faitNo = (id: string) => FAITS.findIndex((f) => f.id === id);
