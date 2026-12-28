// What is said at the manor: names, statements built from a case, and what Inspector Marcel says out loud.
import { BETES, TRUCS, type Affaire, type Bete, type Indice, type Piece, type Truc } from "./affaire.ts";
import type { Mode } from "./textes.ts";

const F = new Set<Bete>(["autruche", "caille", "girafe", "taupe"]);
export const GENS_M: Record<Bete, [nom: string, metier: string]> = {
  autruche: ["l’Autruche", "héritière de rien"], paon: ["le Paon", "beau-frère de quelqu’un"], corbeau: ["le Corbeau", "notaire en congé"], caille: ["la Caille", "voyante, mais mal"],
  girafe: ["la Girafe", "chanteuse d’opéra enrouée"], elan: ["l’Élan", "général d’aucune armée"], blaireau: ["le Blaireau", "docteur en quelque chose"], taupe: ["la Taupe", "critique de cinéma"],
  morse: ["le Morse", "amiral de lac"], rhino: ["le Rhino", "professeur de danse"], escargot: ["l’Escargot", "champion de sprint, 1987"], cameleon: ["le Caméléon", "comédien, personne ne sait dans quoi"],
};
export const PIECES_M: Record<Piece, [nom: string, dans: string]> = {
  cuisine: ["la cuisine", "dans la cuisine"], bains: ["la salle de bains", "dans la salle de bains"], buanderie: ["la buanderie", "dans la buanderie"], veranda: ["la véranda", "sous la véranda"], biblio: ["la bibliothèque", "dans la bibliothèque"], billard: ["le billard", "au billard"],
  musique: ["la salle de musique", "dans la salle de musique"], armes: ["la salle d’armes", "dans la salle d’armes"], salon: ["le salon", "dans le salon"], chambre: ["la chambre", "dans la chambre"], bureau: ["le bureau", "dans le bureau"], boudoir: ["le boudoir", "dans le boudoir"],
};
export const TRUCS_M: Record<Truc, [le: string, un: string]> = {
  entonnoir: ["l’entonnoir", "un entonnoir"], arrosoir: ["l’arrosoir", "un arrosoir"], louche: ["la louche", "une louche"], trompette: ["la trompette", "une trompette"], perceuse: ["la perceuse", "une perceuse"], ventilateur: ["le ventilateur", "un ventilateur"],
  paille: ["la paille", "une paille"], pistolet: ["le pistolet à eau", "un pistolet à eau"], tuyau: ["le tuyau d’arrosage", "un tuyau d’arrosage"], poire: ["la poire à jus", "une poire à jus"], aspirateur: ["l’aspirateur", "un aspirateur"], seche: ["le sèche-cheveux", "un sèche-cheveux"], casque: ["le casque de moto", "un casque de moto"],
  eponge: ["l’éponge", "une éponge"], botte: ["la botte", "une botte"], chaussette: ["la chaussette", "une chaussette"], cornemuse: ["la cornemuse", "une cornemuse"], soufflet: ["le soufflet de cheminée", "un soufflet de cheminée"],
};
export const maj = (s: string) => s[0].toUpperCase() + s.slice(1);
export const nomS = (a: Affaire, s: number) => GENS_M[a.gens[s].id][0];
export const nomP = (a: Affaire, p: number) => PIECES_M[a.pieces[p]][0];
const dans = (a: Affaire, p: number) => PIECES_M[a.pieces[p]][1];
export const nomT = (a: Affaire, o: number) => TRUCS_M[a.trucs[o]][0];
const un = (a: Affaire, o: number) => TRUCS_M[a.trucs[o]][1];
const glou = (a: Affaire) => (a.mode === "nuage" ? "Ça toussait" : "Ça faisait glouglou"), OU = { haut: "juste au-dessus", bas: "juste en dessous", cote: "dans la pièce d’à côté", loin: "loin. Ni dessus, ni dessous, ni à côté" };
const et = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} et ${l[l.length - 1]}`);
/** What that witness answers. The one who has had too much says it backwards, or an hour late: it is for you to put it right. */
export function dit(a: Affaire, x: Indice): string {
  if (!("s" in x)) return trouve(a, x);
  const f = F.has(a.gens[x.s].id), seul = f ? "seule" : "seul", v = (x.s + a.no) % 3, ivre = a.flou === x.s && a.mode !== "nuage", lent = a.flou === x.s && a.mode === "nuage", autreP = (p: number) => (p + 2 + (a.no % 3)) % 6, autreO = (o: number) => (o + 1 + (a.no % 4)) % 6;
  if (x.k === "alibi") {
    const p = dans(a, x.p), q = et(x.avec.map((s) => nomS(a, s)));
    if (ivre) return q ? `J’étais partout, sauf ${p}. Et surtout pas avec ${q}.` : `J’étais partout, sauf ${p}. Et surtout pas ${seul}.`;
    if (lent) return `À 22 h, j’étais ${p}, ${q ? `avec ${q}` : seul}. À 23 h, ${dans(a, autreP(x.p))}. Je crois.`;
    return q ? [`À 23 h ? ${maj(p)}, avec ${q}. On ne se parlait pas.`, `${maj(p)}. ${maj(q)} ${x.avec.length > 1 ? "peuvent" : "peut"} vous le dire.`, `J’étais ${p} avec ${q}. C’était long.`][v] : [`À 23 h ? ${maj(p)}. ${maj(seul)}. Ça m’arrive souvent.`, `J’étais ${p}. Personne d’autre. Je sais ce que vous pensez.`, `${maj(p)}, ${seul}. J’avais besoin de réfléchir.`][v];
  }
  if (x.k === "bruit") {
    if (ivre) return `Je n’étais pas ${dans(a, x.p)}. Et ${{ haut: "juste au-dessus, un silence total", bas: "juste en dessous, un silence total", cote: "dans la pièce d’à côté, un silence total", loin: "le bruit, c’était tout près" }[x.ou]}.`;
    if (lent) return `À 22 h, j’étais ${dans(a, x.p)}. ${glou(a)} ${OU[x.ou]}. À 23 h, plus rien.`;
    return [`J’étais ${dans(a, x.p)}, et j’ai entendu. ${glou(a)} ${OU[x.ou]}.`, `Oui, du bruit. ${glou(a)}. ${maj(OU[x.ou])}. Moi, j’étais ${dans(a, x.p)}.`, `${glou(a)} ${OU[x.ou]}. J’étais ${dans(a, x.p)}, j’ai monté le son.`][v];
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
  "peau.plume": "Une plume, collée au bouchon.", "peau.poil": "Des poils. Partout. Vraiment partout.", "peau.lisse": "Une trace humide. Ni poil, ni plume.",
  "taille.grand": "Des traces de doigts tout en haut de l’armoire. Quelqu’un de grand.", "taille.petit": "Des traces de doigts à un mètre du sol. Quelqu’un de petit.",
  "porte.haut": "Un ruban de haut-de-forme.", "porte.echarpe": "Un fil de laine rouge. Une écharpe.", "porte.monocle": "Un éclat de verre, tout rond. Un monocle.",
};
/** What was found on the floor. Always true. */
export function trouve(a: Affaire, x: Indice): string {
  switch (x.k) {
    case "trait": return TRAITS[`${x.t}.${x.v}`];
    case "sol": return { carrelage: "De la poussière de carrelage sous le flacon. Ça s’est passé sur du carrelage.", parquet: "Une écharde sous le flacon. Ça s’est passé sur du parquet.", tapis: "Des fils de tapis sous le flacon. Ça s’est passé sur un tapis." }[x.v];
    case "etage": return x.v ? "Pas une trace dans l’escalier. Ça s’est passé en bas." : "Des gouttes dans l’escalier. Ça s’est passé à l’étage.";
    case "matiere": return { metal: "Une rayure sur le goulot. L’objet est en métal.", plastique: "Une trace de plastique sur le goulot.", mou: "Des peluches sur le goulot. L’objet est mou." }[x.v];
    case "vacarme": return x.v ? "Un mot du voisin : « Moins fort. » L’objet fait du bruit." : "Le chat dort encore. L’objet ne fait pas de bruit.";
    case "intact": return `${maj(nomT(a, x.o))}, sous dix ans de poussière. Ça n’a pas servi.`;
    case "ensemble": return `Pendant la coupure, ${et(x.l.map((s) => nomS(a, s)))} étaient dans la même pièce. Ni l’un, ni l’autre.`;
    default: return "";
  }
}
/** Why it cannot be that, once it has been acted out. */
export function refus(a: Affaire, x: Indice | null, [c, r, o]: readonly number[]): string {
  if (!x) return "Les témoins ne racontent pas ça";
  switch (x.k) {
    case "trait": return ({ "peau.plume": "Il faut des plumes", "peau.poil": "Il faut des poils", "peau.lisse": "Ni poil ni plume, on a dit", "taille.grand": "Trop court sur pattes", "taille.petit": "Bien trop grand", "porte.haut": "Pas de haut-de-forme", "porte.echarpe": "Pas d’écharpe", "porte.monocle": "Pas de monocle" } as Record<string, string>)[`${x.t}.${x.v}`] ?? "";
    case "sol": return { carrelage: "Il n’y a pas de carrelage ici", parquet: "Il n’y a pas de parquet ici", tapis: "Il n’y a pas de tapis ici" }[x.v];
    case "etage": return x.v ? "C’était en bas" : "C’était à l’étage";
    case "matiere": return { metal: "Ce n’est pas du métal", plastique: "Ce n’est pas du plastique", mou: "Ce n’est pas mou" }[x.v];
    case "vacarme": return x.v ? "Trop silencieux" : "Ça aurait réveillé le chat";
    case "intact": return "Il y a dix ans de poussière dessus";
    case "ensemble": return `${maj(nomS(a, c))} n’était pas ${dans(a, r)}`;
    case "alibi": return x.avec.includes(c) || x.s === c ? `${maj(nomS(a, c))} n’était pas là` : `${maj(nomS(a, x.s))} y était, et n’a rien vu`;
    case "bruit": return `${maj(nomS(a, x.s))} aurait entendu autre chose`;
    default: return `${maj(nomT(a, o))} : quelqu’un d’autre l’avait`;
  }
}
export const matiere = (t: Truc) => `${{ metal: "métal", plastique: "plastique", mou: "mou" }[TRUCS[t].m]}, ${TRUCS[t].bruit ? "bruyant" : "silencieux"}`;
export const allure = (a: Affaire, s: number) => `${{ plume: "plumes", poil: "poils", lisse: "ni poil ni plume" }[BETES[a.gens[s].id].peau]}, ${BETES[a.gens[s].id].grand ? "grand" : "petit"}, ${{ haut: "haut-de-forme", echarpe: "écharpe", monocle: "monocle" }[a.gens[s].porte]}`;
export const FLOU: Record<Mode, [mot: string, regle: string]> = { verre: ["ivre", "Dit tout à l’envers."], eau: ["ivre", "Dit tout à l’envers."], nuage: ["défoncé", "Une heure de retard : son 22 h, c’est 23 h."] };
export const SAUF: Record<Mode, string> = { verre: "Vidé", eau: "Vidé", nuage: "Fumé" };

/** What has been emptied: its name for the poster, then what the inspector says, in the same order. */
export const VICTIMES: Record<Mode, readonly string[]> = {
  verre: ["Le rhum du capitaine", "Le vin de la cave du fond", "La poire de tonton", "Le vert, au fond du placard", "La vodka du congélateur", "Le whisky du notaire", "Le rosé d’août", "Le calva de 1968", "La liqueur sans étiquette", "Le gin de la voisine"],
  nuage: ["Le bocal du dimanche", "La réserve de Noël", "Le bocal « thé vert »", "Le bocal derrière la farine", "La récolte de tatie", "Le bocal pour la route", "Le bocal « ne pas ouvrir »", "Le cadeau de mariage"],
  eau: ["L’eau de la source", "L’eau pétillante du comte", "La dernière gourde", "L’eau bénite", "L’eau de pluie, 2019"],
};
export const DIT_ENQUETE = {
  enq_debut: ["Inspecteur Marcel. Brigade des Fonds de Verre. Personne ne sort.", "J'ai été réveillé pour ça. J'espère que c'est grave.", "Bonsoir. Je suis l'inspecteur. L'imperméable est loué, ne le tachez pas.", "On m'a appelé à vingt-trois heures douze. J'étais déjà dans le jardin. Ne cherchez pas pourquoi.", "Beau manoir. Mauvaise ambiance. Quelqu'un ici a très soif.", "Deux adjoints. On m'avait promis des chiens."],
  enq_regle: ["Il me faut trois choses. Qui. Où. Avec quoi. Fouillez, faites parler, et dites-vous tout.", "Six suspects, six pièces, six objets. Un seul de chaque. Et un seul qui ment."],
  enq_verre: ["Victime : un rhum vieux. Soixante-quinze centilitres. Il n'en reste rien.", "Victime : un vin rouge. Il attendait depuis douze ans. On ne l'a pas laissé respirer.", "Victime : une eau-de-vie de poire. La poire est encore dedans. Elle n'a rien voulu dire.", "Victime : la bouteille verte, au fond du placard. Personne ne sait ce que c'était. Quelqu'un l'a bu quand même.", "Victime : une vodka. Retrouvée vide au congélateur, remplie avec de l'eau. L'eau a gelé. Amateur.", "Victime : un whisky de vingt ans. À peine majeur. C'est moche.", "Victime : un rosé. On était en novembre. Le coupable n'a aucune limite.", "Victime : un calvados de soixante-huit. Il avait fait la révolution. Il n'a pas fait la soirée.", "Victime : une liqueur sans étiquette. Le coupable y voit encore. C'est déjà une piste.", "Victime : un gin. Emprunté à la voisine. Elle est au courant. Elle attend dehors."],
  enq_nuage: ["Victime : un bocal. Celui du dimanche. On est jeudi.", "Victime : la réserve de Noël. Le sapin n'est même pas sorti.", "Victime : un bocal marqué « thé vert ». Quelqu'un a lu entre les lignes.", "Victime : le bocal caché derrière la farine. Il y a de la farine partout. Et un gâteau. Personne n'explique le gâteau.", "Victime : la récolte de tatie. Un an de travail. Tatie est dans la voiture. Elle a une pelle.", "Victime : le bocal pour la route. Personne n'a pris la route. Personne n'a retrouvé la porte.", "Victime : un bocal marqué « ne pas ouvrir ». Il a été ouvert, puis refermé, puis salué.", "Victime : un cadeau de mariage. Les mariés sont là. Ils n'ont rien vu. Ils ne voient plus grand-chose."],
  enq_eau: ["Victime : une eau de source. Un litre. Pure jusqu'au bout.", "Victime : l'eau pétillante du comte. On n'entend plus une bulle.", "Victime : la dernière gourde. En plein hiver, avec un robinet à deux mètres. C'est personnel.", "Victime : l'eau bénite. Le coupable a peut-être déjà payé.", "Victime : de l'eau de pluie. Récoltée à la main. Par quelqu'un de patient, qui ne l'est plus."],
  enq_rang: ["Les voilà. Regardez les tailles, les poils, les chapeaux. Tout servira.", "En ligne. De face. Non, de face. Merci.", "Six têtes de coupable. Il va falloir choisir.", "Observez bien. Il y en a un qui a la bouche sèche."],
  enq_ivre: ["Attention. Ce témoin-là est ivre. Il dit tout à l'envers. Il dit non, c'est oui.", "Lui, il a goûté au punch. Retournez chaque phrase avant de la noter."],
  enq_lent: ["Attention. Ce témoin-là est défoncé. Il a une heure de retard. Quand il dit vingt-deux heures, c'est vingt-trois.", "Lui, il vit dans le passé. Une heure en arrière. Corrigez en l'écoutant."],
  enq_tour: ["Au travail. Une pièce chacun.", "Séparez-vous. Dans les films, c'est là que ça tourne mal.", "Allez-y. Je surveille le buffet.", "Encore. Quelqu'un va craquer. J'espère que ce n'est pas moi.", "Fouillez. Moi, je garde le jardin.", "Posez les bonnes questions. Ou les mauvaises, mais longtemps.", "Personne n'a l'air tranquille. C'est bon signe.", "Continuez. Je prends des notes. Je dessine un cheval.", "On avance. Dans quelle direction, je ne sais pas."],
  enq_coupure: ["Coupure de courant. Regardez bien qui est avec qui.", "Ah. Le noir. Un deuxième flacon va y passer."],
  enq_deux: ["Et de deux. Ceux qui étaient ensemble n'ont pas pu le faire.", "Un deuxième flacon. Vide. Au moins, on sait qui ne l'a pas fait."],
  enq_dernier: ["Dernier tour. Après, il faudra accuser quelqu'un.", "Une dernière question chacun. Choisissez bien."],
  enq_accuse: ["C'est l'heure. Qui, où, avec quoi. Mettez-vous d'accord.", "Tout le monde au salon. C'est là qu'on accuse. J'ai lu ça quelque part."],
  enq_accuse_duel: ["C'est l'heure. Chacun son coupable. En secret.", "Accusez. Sans regarder le téléphone d'à côté."],
  enq_reco: ["Reconstitution. Silence.", "On refait la scène. Lumière.", "Voyons si ça tient debout.", "Montrez-moi. Je prends du pop-corn."],
  enq_faux: ["Non. Ça ne tient pas.", "Stop. C'est impossible. Et un peu vexant pour lui.", "Non. Relâchez-le. Présentez vos excuses.", "J'ai accusé une chaise, un jour. J'étais plus près que vous.", "Non. Mais c'était joliment raconté."],
  enq_vrai: ["Voilà ce qui s'est vraiment passé.", "La vérité, maintenant. Elle n'est pas belle.", "Je vais vous montrer. Asseyez-vous."],
  enq_juste: ["C'est exactement ça. Emmenez-le.", "Parfait. Je n'aurais pas fait mieux. J'aurais fait moins bien, même.", "Affaire classée. Je mets mon nom sur le rapport.", "Tout est bon. Je suis ému. Personne n'en parle.", "Bravo. On m'avait promis des chiens, je suis content d'avoir eu mieux."],
  enq_presque: ["Le coupable est bon. Le reste, on dira que c'est l'émotion.", "Vous y étiez presque. Au tribunal, presque, c'est dommage."],
  enq_rate: ["Le vrai coupable était au buffet. Il vous a fait coucou.", "Un innocent a passé une mauvaise soirée. Le coupable, une excellente.", "On ne le dira à personne. Mais on va le boire."],
  enq_gagne_duel: ["Un seul de vous deux est inspecteur. L'autre paie.", "Il y a un cerveau dans cette pièce. L'autre va boire."],
  enq_egal_duel: ["Aussi forts l'un que l'autre. Ou aussi mauvais.", "Égalité. Personne ne se vante."],
  enq_motif: ["J'avais soif.", "Je voulais savoir si elle était pleine. Elle l'était.", "On m'avait dit : fais comme chez toi. J'ai fait comme chez moi.", "Je l'ai fait pour la planète. Le verre, ça se recycle.", "C'était elle ou moi.", "Je croyais que c'était un concours.", "Mon médecin m'a dit de finir ce que je commence.", "Je l'ai regardée. Elle m'a regardé. La suite nous appartient.", "J'ai trébuché. La bouche ouverte. Pendant six minutes.", "Il restait un fond. Un grand fond.", "Je voulais libérer le bouchon.", "Personne ne me parlait, à cette soirée. Elle, si.", "J'ai voulu en sentir une goutte. Mon nez est entré tout entier.", "C'était pour en faire un vase.", "J'ai cru que c'était mon anniversaire. C'est en mars.", "Je remplaçais quelqu'un.", "On m'a dit que ça portait bonheur de la finir. C'est moi qui l'ai dit.", "Je voulais goûter avant les invités. J'étais l'invité.", "J'ai compté jusqu'à trois. À trois, c'était vide.", "J'avais une boule dans la gorge. Il fallait la faire descendre.", "C'est l'objet. Il m'a donné l'idée.", "Je l'ai fait en souvenir de quelqu'un. J'ai oublié qui.", "Je regrette. Je regrette qu'il n'y en ait qu'une.", "Vous ne pouvez pas comprendre. Moi non plus."],
  enq_encore: ["Le téléphone sonne. Une autre bouteille est tombée. On y va ?", "J'ai une autre affaire. Elle est tiède. On la prend ?", "Il se passe toujours quelque chose, dans ce manoir. Une autre ?"],
  enq_fin: ["Bon travail. Je rends l'imperméable.", "L'enquête est finie. Je rentre à pied. Je n'ai pas de voiture. Je n'ai pas de permis. Je suis un oiseau."],
  enq_paye: ["Il se détend. Il a autre chose à dire.", "Ça délie les langues.", "Voilà. Maintenant, il parle.", "Les frais d'enquête. Ne gardez pas le reçu."],
} as const;
