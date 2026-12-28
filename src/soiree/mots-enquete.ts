// What is said at the manor: names, statements built from a case, and what Inspector Marcel and the others say out loud. Told straight, whatever is on the plate.
import { ARMES, SUSPECTS, type Affaire, type Arme, type Indice, type Piece, type Suspect } from "./affaire.ts";
import type { Mode } from "./textes.ts";

const F = new Set<Suspect>(["veuve", "pharmacienne", "comtesse", "violoniste", "cuisiniere", "medium"]);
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
export const nomS = (a: Affaire, s: number) => GENS_M[a.gens[s]][0];
export const nomP = (a: Affaire, p: number) => PIECES_M[a.pieces[p]][0];
const dans = (a: Affaire, p: number) => PIECES_M[a.pieces[p]][1];
export const nomT = (a: Affaire, o: number) => ARMES_M[a.trucs[o]][0];
const un = (a: Affaire, o: number) => ARMES_M[a.trucs[o]][1];
const cri = "Un moteur, et des hurlements", OU = { haut: "juste au-dessus", bas: "juste en dessous", cote: "dans la pièce d’à côté", loin: "loin. Ni dessus, ni dessous, ni à côté" };
const et = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} et ${l[l.length - 1]}`);
/** What that witness answers. The one who has had too much says it backwards, or an hour late: it is for you to put it right. */
export function dit(a: Affaire, x: Indice): string {
  if (!("s" in x)) return trouve(a, x);
  const f = F.has(a.gens[x.s]), seul = f ? "seule" : "seul", v = (x.s + a.no) % 3, ivre = a.flou === x.s && a.mode !== "nuage", lent = a.flou === x.s && a.mode === "nuage", autreP = (p: number) => (p + 2 + (a.no % 3)) % 6, autreO = (o: number) => (o + 1 + (a.no % 4)) % 6;
  if (x.k === "alibi") {
    const p = dans(a, x.p), q = et(x.avec.map((s) => nomS(a, s)));
    if (ivre) return q ? `J’étais partout, sauf ${p}. Et surtout pas avec ${q}.` : `J’étais partout, sauf ${p}. Et surtout pas ${seul}.`;
    if (lent) return `À 22 h, j’étais ${p}, ${q ? `avec ${q}` : seul}. À 23 h, ${dans(a, autreP(x.p))}. Je crois.`;
    return q ? [`À 23 h ? ${maj(p)}, avec ${q}. On ne se parlait pas.`, `${maj(p)}. ${maj(q)} ${x.avec.length > 1 ? "peuvent" : "peut"} vous le dire.`, `J’étais ${p} avec ${q}. C’était long.`][v] : [`À 23 h ? ${maj(p)}. ${maj(seul)}. Ça m’arrive souvent.`, `J’étais ${p}. Personne d’autre. Je sais ce que vous pensez.`, `${maj(p)}, ${seul}. J’avais besoin de réfléchir.`][v];
  }
  if (x.k === "bruit") {
    if (ivre) return `Je n’étais pas ${dans(a, x.p)}. Et ${{ haut: "juste au-dessus, un silence total", bas: "juste en dessous, un silence total", cote: "dans la pièce d’à côté, un silence total", loin: "le bruit, c’était tout près" }[x.ou]}.`;
    if (lent) return `À 22 h, j’étais ${dans(a, x.p)}. ${cri}, ${OU[x.ou]}. À 23 h, plus rien.`;
    return [`J’étais ${dans(a, x.p)}, et j’ai entendu. ${cri}, ${OU[x.ou]}.`, `Oui, du bruit. ${cri}. ${maj(OU[x.ou])}. Moi, j’étais ${dans(a, x.p)}.`, `${cri}, ${OU[x.ou]}. J’étais ${dans(a, x.p)}, j’ai monté le son.`][v];
  }
  if (x.k === "moi") {
    if (ivre) return `${maj(nomT(a, x.o))} ? Jamais eu ça entre les mains. Jamais de la vie.`;
    if (lent) return `À 22 h, j’avais ${nomT(a, x.o)}. À 23 h, ${nomT(a, autreO(x.o))}. On s’attache.`;
    return [`${maj(nomT(a, x.o))}, c’est moi qui l’avais. Toute la soirée. Ne demandez pas pourquoi.`, `À 23 h, je tenais ${nomT(a, x.o)}. Il fallait bien que quelqu’un le fasse.`, `J’avais ${nomT(a, x.o)} sur moi. C’est un cadeau.`][v];
  }
  if (x.k === "lui") {
    const q = nomS(a, x.q);
    if (ivre) return `${maj(q)} avec ${un(a, x.o)} ? Ah non. Ça, je ne l’ai pas vu.`;
    if (lent) return `À 22 h, ${q} avait ${un(a, x.o)}. À 23 h, ${un(a, autreO(x.o))}. Je crois.`;
    return [`À 23 h, ${q} se promenait avec ${un(a, x.o)}. J’ai rien dit.`, `J’ai vu ${q} avec ${un(a, x.o)}. Chacun ses soirées.`, `${maj(q)} avait ${un(a, x.o)} à la main. Très à l’aise.`][v];
  }
  return "";
}
const TRAITS: Record<string, string> = {
  "poil.noir": "Des cheveux noirs, arrachés par poignées. La victime s’est défendue.", "poil.roux": "Des cheveux roux, arrachés par poignées. La victime s’est défendue.", "poil.gris": "Des cheveux gris, arrachés par poignées. La victime s’est défendue.",
  "taille.grand": "Le pied est à la victime. La chaussure, non : du 46. L’assassin est grand.", "taille.petit": "Le pied est à la victime. La chaussure, non : du 37. L’assassin est petit.",
  "acc.lunettes": "Un éclat de verre et de monture, planté dans l’œil. L’assassin porte des lunettes.", "acc.gants": "La victime a mordu très fort. C’est un bout de gant. L’assassin porte des gants.", "acc.foulard": "De la laine rouge sous les ongles. L’assassin porte un foulard.",
};
/** What was got out of somebody. Always true. */
export function trouve(a: Affaire, x: Indice): string {
  switch (x.k) {
    case "trait": return TRAITS[`${x.t}.${x.v}`];
    case "sol": return { carrelage: "Des éclats de carrelage dans le pied. Ça s’est passé sur du carrelage.", parquet: "Des échardes plein le pied. Ça s’est passé sur du parquet.", pierre: "Des cailloux dans le pied. Ça s’est passé sur de la pierre." }[x.v];
    case "etage": return x.v ? "La victime a avalé une clé. Étiquette : « En bas ». Ça s’est passé en bas." : "La victime a avalé une clé. Étiquette : « Étage ». Ça s’est passé à l’étage.";
    case "plaie": return { tranche: "C’est net, jusqu’à l’os. Une arme qui coupe.", perce: "Des trous. On voit la table à travers. Une arme qui perce.", ecrase: "Rien n’est coupé, tout a éclaté. Une arme qui écrase." }[x.v];
    case "vacarme": return x.v ? "Sur la bande : un moteur, puis un cri. L’arme a un moteur." : "Sur la bande : un cri, et c’est tout. L’arme n’a pas de moteur.";
    case "intact": return `${maj(nomT(a, x.o))} : pas une goutte de sang. Ça n’a pas servi.`;
    case "ensemble": return `Dans le noir, la maison a perdu ${nomS(a, x.l[0])}, et un bras de ${nomS(a, x.l[1]).replace(/^le /, "@")}. Aucun des deux n’est l’assassin.`.replace("de @", "du ");
    default: return "";
  }
}
/** Why it cannot be that, once it has been acted out. */
export function refus(a: Affaire, x: Indice | null, [c, , o]: readonly number[]): string {
  if (!x) return "Les témoins ne racontent pas ça";
  switch (x.k) {
    case "trait": return ({ "poil.noir": "Il faut des cheveux noirs", "poil.roux": "Il faut des cheveux roux", "poil.gris": "Il faut des cheveux gris", "taille.grand": "Trop court sur pattes", "taille.petit": "Bien trop grand", "acc.lunettes": "Il faut des lunettes", "acc.gants": "Il faut des gants", "acc.foulard": "Il faut un foulard" } as Record<string, string>)[`${x.t}.${x.v}`] ?? "";
    case "sol": return { carrelage: "Il n’y a pas de carrelage ici", parquet: "Il n’y a pas de parquet ici", pierre: "Il n’y a pas de pierre ici" }[x.v];
    case "etage": return x.v ? "C’était en bas" : "C’était à l’étage";
    case "plaie": return { tranche: "Ça ne coupe pas", perce: "Ça ne perce pas", ecrase: "Ça n’écrase pas" }[x.v];
    case "vacarme": return x.v ? "Il faut un moteur" : "On aurait entendu le moteur";
    case "intact": return "Il n’y a pas une goutte de sang dessus";
    case "ensemble": return a.coupure[0] === c ? "L’assassin est encore en vie" : "Il lui manque un bras";
    case "alibi": return x.avec.includes(c) || x.s === c ? `${maj(nomS(a, c))} n’était pas là` : `${maj(nomS(a, x.s))} y était, et n’a rien vu`;
    case "bruit": return `${maj(nomS(a, x.s))} aurait entendu autre chose`;
    default: return `${maj(nomT(a, o))} : quelqu’un d’autre l’avait`;
  }
}
export const matiere = (t: Arme) => `${{ tranche: "coupe", perce: "perce", ecrase: "écrase" }[ARMES[t].m]}, ${ARMES[t].bruit ? "avec moteur" : "sans moteur"}`;
export const allure = (a: Affaire, s: number) => { const q = SUSPECTS[a.gens[s]]; return `cheveux ${{ noir: "noirs", roux: "roux", gris: "gris" }[q.poil]}, ${q.grand ? "grand" : "petit"}${F.has(a.gens[s]) ? "e" : ""}, ${{ lunettes: "lunettes", gants: "gants", foulard: "foulard" }[q.acc]}`; };
export const FLOU: Record<Mode, [mot: string, regle: string]> = { verre: ["ivre", "Dit tout à l’envers."], eau: ["ivre", "Dit tout à l’envers."], nuage: ["défoncé", "Une heure de retard : son 22 h, c’est 23 h."] };
/** « ivre », « défoncée »… */
export const flou = (a: Affaire, s: number) => FLOU[a.mode][0] + (a.mode === "nuage" && F.has(a.gens[s]) ? "e" : "");
/** In the order of `enq_mort`. */
export const MORTS = Object.keys(SUSPECTS) as Suspect[];

export const DIT_ENQUETE = {
  enq_debut: ["Inspecteur Marcel. J'ai reçu un appel. Et un doigt.", "Bonsoir. Personne ne sort. Ceux qui sont entiers, levez la main.", "Beau manoir. Ça sent le fer. Et le gratin.", "On m'a dit : venez vite, c'est un carnage. J'ai mangé avant.", "Inspecteur Marcel. Brigade des Morceaux. Où est le reste ?", "Il pleut, il est tard, et quelqu'un a repeint la salle à manger en rouge.", "Je suis l'inspecteur. L'imperméable est loué. S'il y a des taches, on partage les frais."],
  enq_mort: ["Le dîner est servi. C'est la Veuve. Elle a rejoint ses maris. Une partie d'elle, en tout cas.", "Le dîner est servi. C'est le Chirurgien. Il opérait à cœur ouvert. Ce soir, c'était le sien.", "Le dîner est servi. C'est la Pharmacienne. À prendre en trois fois, pendant les repas.", "Le dîner est servi. C'est le Boucher. Coupé dans l'épaisseur. Il aurait trouvé ça mal fait.", "Le dîner est servi. C'est la Comtesse. Elle a perdu la tête. C'est la seule chose qu'on ait retrouvée.", "Le dîner est servi. C'est la Violoniste. Elle jouait à deux mains. On cherche les deux.", "Le dîner est servi. C'est l'Héritier. Il voulait sa part. On lui a laissé la tête.", "Le dîner est servi. C'est le Garde-chasse. Vingt ans à viser des sangliers, et c'est lui qui a la pomme dans la bouche.", "Le dîner est servi. C'est la Cuisinière. Dans ce plat, elle a mis tout ce qu'elle avait.", "Le dîner est servi. C'est le Notaire. Il partageait les biens des autres. On l'a partagé aussi.", "Le dîner est servi. C'est le Jardinier. Le reste a été semé un peu partout.", "Le dîner est servi. C'est la Médium. Elle n'a rien vu venir. C'est marqué dans le rapport."],
  enq_regle: ["Il manque des morceaux. Ils sont dans la maison. Chaque morceau dit quelque chose. Trouvez qui, où, et avec quoi.", "Fouillez les pièces, rassemblez le corps, faites parler les vivants. Un seul ment. Celui qui a découpé."],
  enq_rang: ["Les voilà. Regardez les cheveux, les tailles, les mains. Tout servira.", "En ligne. De face. Et on arrête de goutter.", "Six têtes de coupable. Encore attachées.", "Observez bien. Il y en a un qui a du sang jusque dans les oreilles."],
  enq_ivre: ["Attention. Ce témoin-là est ivre. Il dit tout à l'envers. Il dit non, c'est oui.", "Celui-là a goûté au punch. Retournez chaque phrase avant de la noter."],
  enq_lent: ["Attention. Ce témoin-là est défoncé. Il a une heure de retard. Quand il dit vingt-deux heures, c'est vingt-trois.", "Celui-là vit dans le passé. Une heure en arrière. Corrigez en l'écoutant."],
  enq_tour: ["Au travail. Une pièce chacun.", "Séparez-vous. Dans les films, c'est là que ça tourne mal.", "Allez-y. Je surveille le buffet. Il bouge encore.", "Fouillez. Et lavez-vous les mains après. Avant aussi.", "Encore un effort. Il manque de quoi remplir une valise.", "Posez les bonnes questions. Ou les mauvaises, mais longtemps.", "Si c'est mou, c'est un indice.", "Continuez. Je prends des notes. Je dessine un cheval.", "Ne mettez pas les morceaux dans vos poches. On m'a déjà fait le coup.", "On avance. Dans quoi, je préfère ne pas savoir."],
  enq_trouve: ["Beau morceau.", "C'est encore tiède.", "Posez ça avec les autres.", "Pas sur la table. J'ai dit pas sur la table.", "Ça se mange, dans certaines régions.", "On sent que c'était quelqu'un.", "Ne le secouez pas, il en reste.", "Vous avez quelque chose sur le menton. C'est à lui.", "Emballez-le. Pour emporter.", "Il en manque encore. On dirait un meuble."],
  enq_ombre: ["Quelqu'un vient d'entrer. On ne bouge plus.", "On lâche tout. C'est derrière.", "Plus un geste. J'entends des pas mouillés.", "Chut. Ça respire, et ce n'est pas nous.", "La porte. Regardez la porte. Non, ne regardez pas."],
  enq_touche: ["Raté. Appuyez fort, ça va s'arrêter.", "C'est superficiel. Enfin, je crois que c'est l'os.", "Il a pris un souvenir.", "Ça pique un peu. C'est la lame."],
  enq_ouf: ["Parti. On respire.", "Il renifle, et il s'en va. Il reviendra.", "Bien. J'ai fait dans l'imperméable. Il est loué."],
  enq_coupure: ["Plus de lumière. Comptez-vous.", "Ah. Le noir. Quelqu'un va y laisser quelque chose."],
  enq_deux: ["Un mort, et un bras en moins. Ces deux-là, on peut les rayer. L'un des deux l'est déjà.", "Ça fait un innocent et demi. Au moins, on sait que ce n'est pas eux."],
  enq_dernier: ["Dernier tour. Après, il faudra accuser quelqu'un. Un vivant, de préférence.", "Une dernière question chacun. Choisissez bien."],
  enq_accuse: ["C'est l'heure. Qui, où, avec quoi. Mettez-vous d'accord.", "Tout le monde au salon. C'est là qu'on accuse. J'ai lu ça quelque part."],
  enq_accuse_duel: ["C'est l'heure. Chacun son coupable. En secret.", "Accusez. Sans regarder le téléphone d'à côté."],
  enq_reco: ["Reconstitution. J'ai demandé de fausses lames. Il n'y en avait plus.", "On refait la scène. Les premiers rangs seront mouillés.", "Voyons si ça tient debout. La victime, non.", "Montrez-moi. Je prends du pop-corn."],
  enq_faux: ["Non. Ça ne tient pas.", "Stop. C'est impossible. Rangez ça.", "Non. Présentez vos excuses. Et rendez-lui son oreille.", "J'ai accusé une chaise, un jour. J'étais plus près que vous.", "Non. Mais c'était joliment découpé."],
  enq_vrai: ["Voilà ce qui s'est vraiment passé. Éloignez le dessert.", "La vérité, maintenant. Elle tache.", "Je vais vous montrer. Asseyez-vous. Pas là, c'est mouillé."],
  enq_juste: ["C'est exactement ça. Emmenez-moi ça. Avec un seau.", "Parfait. Je n'aurais pas fait mieux. J'aurais fait moins bien, même.", "Affaire classée. Je mets mon nom sur le rapport.", "Tout est bon. Je suis ému. Personne n'en parle."],
  enq_presque: ["Le coupable est bon. Le reste, on dira que c'est l'émotion.", "Vous y étiez presque. Au tribunal, presque, c'est dommage."],
  enq_rate: ["Le vrai coupable vous a tenu la porte. Il avait un sac. Le sac gouttait.", "Un innocent va en prison. Le coupable passe l'aspirateur.", "On ne le dira à personne. La victime non plus."],
  enq_gagne_duel: ["Un seul de vous deux est inspecteur. L'autre paie.", "Il y a un cerveau dans cette pièce. Je parle du vôtre, pas de celui qui est par terre."],
  enq_egal_duel: ["Aussi forts l'un que l'autre. Ou aussi mauvais.", "Égalité. Personne ne se vante."],
  enq_encore: ["Le téléphone sonne. On a trouvé une jambe. Elle n'est à personne d'ici. On y va ?", "J'ai une autre affaire. Elle est encore tiède. On la prend ?", "Il se passe toujours quelque chose, dans ce manoir. Une autre ?"],
  enq_fin: ["Bon travail. Je rends l'imperméable. Ils ne vont pas être contents.", "L'enquête est finie. Je rentre à pied. J'ai le choix, on en a retrouvé trois."],
  enq_paye: ["La langue se délie. Elle est encore attachée, c'est bien.", "Voilà. Maintenant, on parle.", "Les frais d'enquête. Ne gardez pas le reçu.", "Ça aide. Je ne sais pas à quoi, mais ça aide."],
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
