// What the days bring, down there. Everything is true, nothing is explained; and what is decided on Tuesday knocks again on Friday.
import { joueurs, la, mange, OUTILS, peut, qui, type Abri, type Hote, type Id, type Outil } from "./abri.ts";

export type Dessin = "vendeur" | "gerard" | "faux" | "scouts" | "pizza" | "voleurs" | "apotre" | "robe" | "camion" | "helico" | "syndic" | "file" | "poulain" | "fuite" | "telephone" | "coin" | "bar" | "radio" | "dedans" | "banc" | "lit" | "roue" | "traces" | "mots" | "noir" | "voix";
/** What the two of you must do with your hands. */
export type Epreuve = "toque" | "radio" | "tiens" | "crevettes";
export interface Suite {
  /** What is read on the wall. */
  dit: string;
  eau?: number; vivres?: number; blues?: number; de?: Partial<Record<Id, number>>;
  casse?: Outil; gagne?: Outil; repare?: boolean; malade?: Id; guerit?: boolean; sort?: { id: Id; n: number };
  armee?: number; poulain?: number; glaces?: number; plus?: { id: string; dans: number };
  /** Sips, or puffs: for both. */
  bu?: number; bien?: boolean;
}
export interface Choix { dit: string; outil?: Outil; /** Or it cannot be chosen. */ si?: (a: Abri) => boolean; fait: (a: Abri, h: () => number, vrai: boolean) => Suite; epreuve?: { quoi: Epreuve; oui: Suite; non: Suite } }
export interface Fait {
  id: string; dessin: Dessin | ((vrai: boolean) => Dessin); ou: "trappe" | "mur" | "salon"; qui?: Hote;
  texte: string;
  /** One of you alone knows this. */
  indice?: (vrai: boolean) => string;
  /** From which day; what it asks for; how often. */
  des?: number; si?: (a: Abri) => boolean; poids?: number; encore?: boolean; choix: Choix[];
}
const ici = (a: Abri, k: Hote) => la(a).some((p) => p.id === k), un = (h: () => number, n: number) => h() < n;
const casse = (a: Abri, h: () => number): Outil | undefined => { const l = a.outils.filter((k) => !a.casses.includes(k)); return l.length ? l[Math.floor(h() * l.length)] : undefined; }, manque = (a: Abri, h: () => number): Outil | undefined => { const l = OUTILS.filter((k) => !a.outils.includes(k)); return l.length ? l[Math.floor(h() * l.length)] : undefined; };
export const FAITS: Fait[] = [
  { id: "vendeur", dessin: "vendeur", ou: "trappe", texte: "Un vendeur d’aspirateurs. Dehors, il n’y a plus de moquette.", choix: [
    { dit: "Voir la démonstration", fait: () => ({ dit: "L’abri est propre. Il est reparti avec des raviolis.", vivres: -1, blues: -1 }) },
    { dit: "Faire les morts", fait: (_, h) => un(h, 0.5) ? { dit: "Il a glissé un catalogue. Page 12, il y a votre canapé." } : { dit: "Il a attendu six heures. Il connaît le métier.", blues: 1 } },
    { dit: "Lui vendre la poêle", outil: "poele", fait: () => ({ dit: "Il l’a payée trois bouteilles. Il pleurait un peu.", casse: "poele", eau: 3, bien: true }) } ] },
  { id: "gerard", dessin: (v) => (v ? "gerard" : "faux"), ou: "trappe", texte: "Un homme dit qu’il est votre cousin Gérard. Personne n’a de cousin Gérard.", indice: (v) => (v ? "Dans le périscope : il tient un plat avec du papier alu." : "Dans le périscope : quelque chose bouge sous sa casquette."), encore: true, choix: [
    { dit: "Ouvrir à Gérard", fait: (_, __, v) => v ? { dit: "C’était Gérard. Il a apporté un gratin.", vivres: 4, blues: -1, bien: true } : { dit: "Ce n’était pas Gérard. Il a mangé debout, avec dix pattes.", vivres: -3, blues: 1, bu: 1 } },
    { dit: "Dire qu’on est sortis", fait: (_, __, v) => v ? { dit: "Il a laissé un mot : « Tant pis pour le gratin. »", blues: 1 } : { dit: "Il a répondu : « Moi aussi. » Et il est reparti dans la mer.", bien: true } } ] },
  { id: "fuite", dessin: "fuite", ou: "salon", texte: "Le plafond goutte. C’est rose. Ça sent la mayonnaise.", choix: [
    { dit: "Mettre la poêle dessous", outil: "poele", fait: () => ({ dit: "La poêle est différente, maintenant. Elle ronronne.", bien: true }) },
    { dit: "Lire le manuel", outil: "manuel", fait: () => ({ dit: "Page 40 : « Bouchez avec un scout. » Vous avez improvisé.", bien: true }) },
    { dit: "S’écarter", fait: (a, h) => { const p = la(a)[Math.floor(h() * la(a).length)]; return { dit: "Quelqu’un ne s’est pas assez écarté.", malade: p?.id, eau: -1, bu: 1 }; } } ] },
  { id: "file", dessin: "file", ou: "trappe", des: 2, encore: true, texte: "Des crevettes attendent devant la trappe. Elles ont pris un ticket.", choix: [
    { dit: "Les recevoir à la main", fait: () => ({ dit: "" }), epreuve: { quoi: "crevettes", oui: { dit: "Le guichet est fermé. Il en reste deux dans la poêle.", vivres: 2, bien: true }, non: { dit: "Elles sont entrées. Elles ont tout tamponné.", vivres: -2, eau: -2, bu: 2 } } },
    { dit: "L’insecticide", outil: "insecticide", fait: () => ({ dit: "Elles ont toussé, puis porté plainte.", casse: "insecticide", bien: true }) } ] },
  { id: "poulain1", dessin: "poulain", ou: "mur", des: 2, poids: 3, si: (a) => a.poulain === 0, texte: "On tape dans le mur. C’est Mme Poulain, la voisine. Elle a la même cuillère depuis 1974.", choix: [
    { dit: "Répondre pareil", fait: () => ({ dit: "" }), epreuve: { quoi: "toque", oui: { dit: "Elle a ri. Elle commence à creuser de son côté.", poulain: 1, blues: -1, bien: true, plus: { id: "poulain2", dans: 3 } }, non: { dit: "Vous venez d’insulter son mari. Elle rappellera.", bu: 1, plus: { id: "poulain1", dans: 2 } } } },
    { dit: "Monter le son", fait: () => ({ dit: "Elle tape au balai, maintenant. En rythme.", blues: 1, plus: { id: "poulain1", dans: 3 } }) } ] },
  { id: "poulain2", dessin: "poulain", ou: "mur", des: 4, poids: 4, si: (a) => a.poulain === 1, encore: true, texte: "Mme Poulain passe un mot par le trou : « J’ai une pelle. J’ai soif. »", choix: [
    { dit: "Lui passer deux gourdes", si: (a) => a.eau >= 2, fait: () => ({ dit: "On l’entend boire. Puis on entend la pelle.", eau: -2, poulain: 1, bien: true, plus: { id: "poulain3", dans: 3 } }) },
    { dit: "Lui passer la hache", outil: "hache", fait: () => ({ dit: "Elle a dit merci. Le mur a dit autre chose.", casse: "hache", poulain: 1, bien: true, plus: { id: "poulain3", dans: 2 } }) },
    { dit: "Lui passer un mot d’excuse", fait: () => ({ dit: "Elle a corrigé les fautes et l’a renvoyé.", blues: 1, plus: { id: "poulain2", dans: 3 } }) } ] },
  { id: "poulain3", dessin: "poulain", ou: "mur", des: 6, poids: 5, si: (a) => a.poulain === 2, encore: true, texte: "Il ne reste qu’une brique. Mme Poulain demande de pousser quand elle tire.", choix: [
    { dit: "Pousser", fait: () => ({ dit: "" }), epreuve: { quoi: "tiens", oui: { dit: "La brique est tombée. Derrière, il y a une cave à vin.", poulain: 1, bien: true }, non: { dit: "La brique vous a poussés. On réessaiera.", bu: 1, plus: { id: "poulain3", dans: 2 } } } },
    { dit: "Attendre demain", fait: () => ({ dit: "Elle aussi attend. On l’entend attendre.", plus: { id: "poulain3", dans: 1 } }) } ] },
  { id: "radio1", dessin: "radio", ou: "salon", des: 2, poids: 4, si: (a) => a.armee === 0 && peut(a, "radio"), encore: true, texte: "La radio crache. Un général cherche des survivants. Il cherche aussi ses clés.", choix: [
    { dit: "Caler la fréquence", fait: () => ({ dit: "" }), epreuve: { quoi: "radio", oui: { dit: "« Tenez bon. Je rappelle dès que je trouve la voiture. »", armee: 1, blues: -1, bien: true, plus: { id: "radio2", dans: 3 } }, non: { dit: "Vous avez eu la météo marine. Elle ne souhaite pas commenter.", bu: 1, plus: { id: "radio1", dans: 2 } } } },
    { dit: "Garder les piles", fait: () => ({ dit: "Kévin les a mises dans autre chose.", plus: { id: "radio1", dans: 3 } }) } ] },
  { id: "radio2", dessin: "radio", ou: "salon", des: 4, poids: 4, si: (a) => a.armee === 1 && peut(a, "radio"), encore: true, texte: "Le général demande où vous êtes. Il a une carte. Elle est de l’Espagne.", choix: [
    { dit: "Lire votre carte", outil: "carte", fait: () => ({ dit: "« Reçu. Vous êtes à côté du pli. »", armee: 1, bien: true, plus: { id: "helico", dans: 3 } }) },
    { dit: "« Chez nous »", fait: (_, h) => un(h, 0.4) ? { dit: "« Ah oui, je vois. » Il voyait.", armee: 1, bien: true, plus: { id: "helico", dans: 3 } } : { dit: "Il est allé chez lui. Il vous a cherchés partout.", bu: 1, plus: { id: "radio2", dans: 2 } } } ] },
  { id: "helico", dessin: "helico", ou: "trappe", des: 6, poids: 6, si: (a) => a.armee === 2, encore: true, texte: "Un hélicoptère tourne au-dessus du jardin. Il cherche un signal. Ou une place.", choix: [
    { dit: "La lampe", outil: "lampe", fait: () => ({ dit: "« Vu ! On revient avec l’échelle. Préparez vos affaires. »", armee: 1, bien: true }) },
    { dit: "Un grand feu de catalogue", fait: (_, h) => un(h, 0.45) ? { dit: "Il a vu la page 12. Il revient.", armee: 1, bien: true } : { dit: "Il a cru à un barbecue. Il n’a pas voulu déranger.", blues: 1, plus: { id: "helico", dans: 2 } } } ] },
  { id: "camion", dessin: "camion", ou: "trappe", des: 3, poids: 3, si: (a) => a.glaces < 3 && joueurs(a).length > 0, encore: true, texte: "Un camion de glaces, sans roues et sans glacier. Il joue encore sa musique.", choix: [
    { dit: "Aller le bricoler", outil: "manuel", fait: () => ({ dit: "Il y avait une roue dans le congélateur. Vous n’avez pas posé de questions.", glaces: 1, bien: true }) },
    { dit: "Se servir une glace", fait: (a, h) => un(h, 0.6) ? { dit: "Pistache. Ou rose. C’était frais.", blues: -2, eau: 1, bien: true } : { dit: "Ce n’était pas de la pistache.", malade: joueurs(a)[Math.floor(h() * joueurs(a).length)]?.id, bu: 1 } },
    { dit: "Rester couchés", fait: () => ({ dit: "La musique a duré jusqu’à mercredi.", blues: 1 }) } ] },
  { id: "coin", dessin: "coin", ou: "salon", qui: "chat", si: (a) => ici(a, "chat"), texte: "Le chat fixe le coin. Depuis quatre heures. Le coin aussi.", choix: [
    { dit: "Fixer avec lui", fait: () => ({ dit: "Vous l’avez vu. Vous n’en parlerez pas.", blues: -1 }) },
    { dit: "Donner à manger au coin", si: (a) => a.vivres > 0, fait: () => ({ dit: "La gamelle est vide. Le chat n’a pas bougé.", vivres: -1, plus: { id: "coin2", dans: 2 } }) } ] },
  { id: "coin2", dessin: "coin", ou: "salon", des: 99, texte: "Le coin a rendu la gamelle. Il y a quelque chose dedans.", choix: [
    { dit: "Dire merci", fait: (a, h) => { const k = manque(a, h); return k ? { dit: "C’est utile. C’est encore tiède.", gagne: k, bien: true } : { dit: "Trois bouteilles, bien alignées.", eau: 3, bien: true }; } },
    { dit: "Ne plus regarder le coin", fait: () => ({ dit: "Il l’a mal pris. Il fait plus froid de ce côté.", blues: 1 }) } ] },
  { id: "inventaire", dessin: "dedans", ou: "salon", qui: "mamie", si: (a) => ici(a, "mamie") && a.vivres > 1, texte: "Mamie Huguette a refait l’inventaire. Il manque une boîte. Elle a posé son tricot.", choix: [
    { dit: "Accuser Kévin", si: (a) => ici(a, "kevin"), fait: () => ({ dit: "C’était lui. Il a dit « première nouvelle » la bouche pleine.", de: { kevin: 2, mamie: -2 }, vivres: -1 }) },
    { dit: "Accuser Marcel", si: (a) => ici(a, "marcel"), fait: () => ({ dit: "Il a sorti la boîte. Il s’en servait de tabouret.", de: { marcel: 1, mamie: -1 }, vivres: 1, bien: true }) },
    { dit: "Avouer", fait: () => ({ dit: "Elle savait. Elle voulait juste l’entendre.", de: { mamie: -2 }, bu: 1 }) } ] },
  { id: "tricot", dessin: "dedans", ou: "salon", qui: "mamie", des: 3, si: (a) => ici(a, "mamie"), texte: "Mamie Huguette n’a plus de laine. Elle regarde le reste de la pièce.", choix: [
    { dit: "Donner vos ceintures de peignoir", fait: () => ({ dit: "Un pull pour deux. Il faut lever les bras en même temps.", blues: -2, bien: true }) },
    { dit: "Cacher le chat", si: (a) => ici(a, "chat"), fait: () => ({ dit: "Le chat a son propre pull. Il ne vous parle plus.", de: { chat: 1, mamie: -1 } }) },
    { dit: "Lui dire d’arrêter", fait: () => ({ dit: "Elle a arrêté. Elle n’a pas cligné depuis.", blues: 1 }) } ] },
  { id: "reseau", dessin: "dedans", ou: "salon", qui: "kevin", si: (a) => ici(a, "kevin"), texte: "Kévin a du réseau. Une barre. Il a commandé une pizza.", choix: [
    { dit: "Laisser faire", fait: () => ({ dit: "« Livraison estimée : entre deux et quatre jours. »", plus: { id: "pizza", dans: 2 } }) },
    { dit: "Appeler les secours", fait: (_, h) => un(h, 0.35) ? { dit: "Un répondeur. Il vous rappelle. Il a une voix douce.", blues: -2 } : { dit: "Vous êtes 40 216e dans la file. La musique est bonne.", de: { kevin: 1 }, blues: -1 } } ] },
  { id: "pizza", dessin: "pizza", ou: "trappe", des: 99, texte: "C’est le livreur. Il a six bras. Il est quand même en retard.", choix: [
    { dit: "Payer en liquide", fait: () => ({ dit: "Il voulait du liquide. Quatre parts chacun.", eau: -1, vivres: 5, blues: -1, bien: true }) },
    { dit: "Dire que c’est froid", fait: (_, h) => un(h, 0.5) ? { dit: "Il a soufflé dessus. C’est redevenu chaud. C’est offert.", vivres: 5, bien: true } : { dit: "Il vous a donné un point. Puis deux. Il a six mains.", bu: 2, blues: 1 } } ] },
  { id: "bar", dessin: "bar", ou: "salon", qui: "marcel", si: (a) => ici(a, "marcel") && a.eau > 2, texte: "Marcel a ouvert un bar. C’est votre eau. Il a mis des petits parasols.", choix: [
    { dit: "Prendre un verre", fait: () => ({ dit: "Très bonne soirée. L’addition est salée.", eau: -2, blues: -2, bu: 1 }) },
    { dit: "Fermer l’établissement", fait: () => ({ dit: "Il a mis un écriteau : « Fermé pour cause de vous ».", de: { marcel: 2 } }) },
    { dit: "Jouer la caisse aux cartes", outil: "cartes", fait: (_, h) => un(h, 0.65) ? { dit: "Vous possédez un bar. Il y avait des réserves.", eau: 3, de: { marcel: 1 }, bien: true } : { dit: "Il possède vos pantoufles.", eau: -1, bu: 1 } } ] },
  { id: "chante", dessin: "dedans", ou: "salon", qui: "marcel", des: 2, si: (a) => ici(a, "marcel"), encore: true, texte: "Marcel s’ennuie. Quand il s’ennuie, il chante. Il a respiré très fort.", choix: [
    { dit: "Sortir les cartes", outil: "cartes", fait: () => ({ dit: "Il triche. Mais en silence.", blues: -2, bien: true }) },
    { dit: "L’accompagner", outil: "harmonica", fait: () => ({ dit: "Une crevette a pleuré derrière la trappe. Elle a laissé deux bouteilles.", eau: 2, blues: -1, bien: true }) },
    { dit: "Le laisser chanter", fait: () => ({ dit: "Onze couplets. Dehors, ça commence à faire la queue.", blues: 1, plus: { id: "file", dans: 1 } }) } ] },
  { id: "telephone", dessin: "telephone", ou: "salon", texte: "Le téléphone fixe sonne. Il n’est pas branché.", encore: true, choix: [
    { dit: "Décrocher", fait: (_, h) => un(h, 0.6) ? { dit: "C’était un sondage. Vous êtes plutôt satisfaits.", blues: -1 } : { dit: "C’était vous. Vous aviez l’air de savoir où sont les bouteilles.", eau: 2, bien: true } },
    { dit: "Laisser sonner", fait: () => ({ dit: "Il a sonné jusqu’à quatre heures. Puis il a soupiré.", blues: 1 }) } ] },
  { id: "scouts", dessin: "scouts", ou: "trappe", texte: "Trois scouts. Ils vendent le calendrier de l’année d’avant.", choix: [
    { dit: "Montrer le manuel", outil: "manuel", fait: () => ({ dit: "Ils ont salué. Ils ont réparé tout l’abri, et un peu votre couple.", repare: true, blues: -1, bien: true }) },
    { dit: "En acheter un", si: (a) => a.vivres > 0, fait: () => ({ dit: "Il y a une photo de vous en novembre. Vous dormiez.", vivres: -1, blues: -1 }) },
    { dit: "Refuser", fait: (a, h) => ({ dit: "Ils ont fait un nœud avec ce qu’ils ont trouvé.", casse: casse(a, h), bu: 1 }) } ] },
  { id: "syndic", dessin: "syndic", ou: "trappe", des: 3, texte: "Le syndic. Réunion des copropriétaires, en surface, dans dix minutes. Présence obligatoire.", choix: [
    { dit: "Envoyer Kévin", si: (a) => ici(a, "kevin"), fait: () => ({ dit: "Il a voté pour tout. Il rentre dans deux jours. Vous avez un ascenseur.", sort: { id: "kevin", n: 2 }, plus: { id: "ascenseur", dans: 2 } }) },
    { dit: "Donner un pouvoir", fait: (_, h) => un(h, 0.5) ? { dit: "Vous êtes élus présidents. Ça ne change rien.", blues: 1 } : { dit: "Le nuage a été refusé à l’unanimité. Il est resté.", blues: -1 } },
    { dit: "Payer l’amende", si: (a) => a.vivres > 1, fait: () => ({ dit: "Deux conserves. Il a fait un reçu. Très beau.", vivres: -2 }) } ] },
  { id: "ascenseur", dessin: "dedans", ou: "salon", des: 99, texte: "L’ascenseur est installé. Il ne descend pas jusqu’à vous. Il y avait quelque chose dedans.", choix: [{ dit: "Le vider", fait: (a, h) => ({ dit: "Une plante, quatre bouteilles, et le voisin du troisième.", eau: 4, gagne: un(h, 0.5) ? manque(a, h) : undefined, bien: true }) }] },
  { id: "voleurs", dessin: "voleurs", ou: "trappe", des: 4, encore: true, poids: 2, texte: "Trois voisins en peignoir veulent « emprunter du sucre ». Ils ont une hache.", choix: [
    { dit: "Le cadenas", outil: "cadenas", fait: () => ({ dit: "Ils ont essayé 1-2-3-4. Puis 1-2-3-5. Vous avez bien dormi.", bien: true }) },
    { dit: "Tenir la trappe", fait: () => ({ dit: "" }), epreuve: { quoi: "tiens", oui: { dit: "Ils sont repartis. Ils ont oublié la hache.", gagne: "hache", bien: true }, non: { dit: "Ils ont pris le sucre. Et ce qui était autour.", vivres: -3, eau: -2, bu: 2 } } },
    { dit: "Donner du sucre", si: (a) => a.vivres > 1, fait: () => ({ dit: "Ils n’en voulaient pas vraiment. Ils ont un peu honte.", vivres: -1, blues: -1 }) } ] },
  { id: "fievre", dessin: "dedans", ou: "salon", poids: 9, encore: true, si: (a) => la(a).some((p) => p.mal > 0), texte: "Quelqu’un ici est rose, et parle aux ampoules.", choix: [
    { dit: "La trousse", outil: "trousse", fait: () => ({ dit: "Il restait un pansement et une aspirine de 1998. Ça a suffi.", guerit: true, casse: "trousse", bien: true }) },
    { dit: "Un bain froid", si: (a) => a.eau >= 2, fait: (_, h) => un(h, 0.7) ? { dit: "Le rose est parti. L’eau, il ne faut plus y toucher.", eau: -2, guerit: true, bien: true } : { dit: "Une crevette très propre reste une crevette.", eau: -2, blues: 1 } },
    { dit: "Répondre à sa place", fait: () => ({ dit: "Les ampoules sont de bon conseil.", blues: 1 }) } ] },
  { id: "rencontre", dessin: "dedans", ou: "salon", des: 3, si: (a) => joueurs(a).length === 2 && !joueurs(a).some((p) => p.dehors), texte: "D’après le calendrier, c’est votre anniversaire de rencontre. Ou la Saint-Rodolphe. Le papier a fondu.", choix: [
    { dit: "Un bisou, maintenant", fait: () => ({ dit: "Mamie a applaudi. Même si elle n’est pas là.", de: { a: -3, b: -3 }, bien: true }) },
    { dit: "Fêter la Saint-Rodolphe", fait: () => ({ dit: "Rodolphe est venu. Il avait apporté à boire.", eau: 2, bu: 1 }) } ] },
  { id: "apotre", dessin: "apotre", ou: "trappe", des: 3, texte: "Une crevette en cravate demande si vous avez cinq minutes pour parler de la mer.", choix: [
    { dit: "L’écouter", fait: (a, h) => un(h, 0.5) ? { dit: "Ce n’est pas idiot, en fait. Vous vous sentez plus légers.", blues: -2 } : { dit: "Trois heures. Elle a des diapositives.", malade: joueurs(a)[0]?.id, blues: 1 } },
    { dit: "« On est déjà abonnés »", fait: () => ({ dit: "Elle vous a laissé une bouteille d’eau de mer. Et une d’eau.", eau: 1, bien: true }) } ] },
  { id: "robe", dessin: "robe", ou: "trappe", des: 5, texte: "Une crevette porte votre robe de chambre. Celle du dimanche. Elle vous fait signe.", choix: [
    { dit: "Lui faire signe", fait: () => ({ dit: "Elle arrose vos plantes. Elle a vos horaires.", blues: -1, plus: { id: "robe2", dans: 3 } }) },
    { dit: "La réclamer", fait: (_, h) => un(h, 0.4) ? { dit: "Il y avait des raviolis dans la poche.", vivres: 3, bien: true } : { dit: "Elle a demandé une pièce d’identité. Vous n’en avez plus.", bu: 1 } } ] },
  { id: "robe2", dessin: "robe", ou: "trappe", des: 99, texte: "La crevette en robe de chambre frappe. Elle a fait trop de soupe.", choix: [{ dit: "Accepter la soupe", fait: () => ({ dit: "C’est la recette de Mamie. Personne ne dit rien.", vivres: 4, eau: 2, bien: true }) }, { dit: "Dire qu’on a déjà mangé", fait: () => ({ dit: "Elle a posé la soupe devant la trappe. Elle attend le bol.", vivres: 2, blues: 1 }) }] },
  // --- What nobody mentions at breakfast ---
  { id: "banc", dessin: "banc", ou: "salon", des: 2, poids: 2, texte: "Vous vous comptez. Il y en a un de trop sur le banc.", choix: [
    { dit: "La lampe", outil: "lampe", fait: () => ({ dit: "Il n’aime pas la lumière. Il est rentré dans le mur, poliment.", bien: true }) },
    { dit: "Recompter", fait: () => ({ dit: "Cette fois, le compte est bon. Quelqu’un a dû sortir.", eau: -1, blues: 1 }) },
    { dit: "Lui faire une place", fait: (_, h) => un(h, 0.5) ? { dit: "Il a tenu une main toute la nuit. Il a laissé deux boîtes.", vivres: 2, blues: 1, bien: true } : { dit: "Il a pris ses aises. Vous dormez assis, maintenant.", blues: 1, bu: 1, plus: { id: "lit", dans: 2 } } } ] },
  { id: "lit", dessin: "lit", ou: "salon", des: 3, poids: 2, texte: "Quelqu’un dort dans le lit du haut. Il dort très bien.", choix: [
    { dit: "Le border", fait: () => ({ dit: "Au matin, le lit était fait. Au carré. Il y avait de l’eau dessous.", eau: 2, bien: true }) },
    { dit: "Le réveiller", fait: () => ({ dit: "Il a ouvert les yeux. Tous. Il a demandé cinq minutes.", bu: 2, blues: 1 }) },
    { dit: "Jouer de l’harmonica", outil: "harmonica", fait: () => ({ dit: "Il s’est levé, il a plié la couverture, il est parti par le plafond.", bien: true, blues: -1 }) } ] },
  { id: "roue", dessin: "roue", ou: "trappe", des: 2, poids: 2, encore: true, texte: "La roue de la trappe tourne toute seule. Personne n’est debout.", choix: [
    { dit: "Tenir la trappe", fait: () => ({ dit: "" }), epreuve: { quoi: "tiens", oui: { dit: "Ça a lâché. On a entendu : « Bon. Demain, alors. »", bien: true }, non: { dit: "Il y avait des mains. Elles ont pris ce qu’elles ont touché.", vivres: -2, eau: -2, bu: 2 } } },
    { dit: "Le cadenas", outil: "cadenas", fait: () => ({ dit: "La roue a encore bougé. D’un cran. Pour voir.", bien: true }) },
    { dit: "Demander qui c’est", fait: () => ({ dit: "On a répondu : « C’est moi. » Avec votre voix.", blues: 1, plus: { id: "voix", dans: 1 } }) } ] },
  { id: "voix", dessin: "voix", ou: "trappe", des: 3, poids: 2, si: (a) => joueurs(a).length > 1, texte: "On appelle derrière la trappe. C’est la voix de quelqu’un qui est assis ici.", choix: [
    { dit: "Ouvrir", fait: () => ({ dit: "Il n’y avait personne. Depuis, vous vous trouvez un peu changés.", malade: "a", bu: 2 }) },
    { dit: "Demander un souvenir", fait: () => ({ dit: "La voix s’est souvenue de tout. Même de ce que vous n’avez jamais dit.", blues: 2 }) },
    { dit: "« On est au complet »", fait: () => ({ dit: "Un silence. Puis : « Vous êtes sûrs ? »", bien: true, plus: { id: "banc", dans: 2 } }) } ] },
  { id: "traces", dessin: "traces", ou: "salon", des: 2, poids: 2, texte: "Des pieds mouillés, de l’échelle jusqu’au lit. Ils ne repartent pas.", choix: [
    { dit: "Regarder sous le lit", fait: (_, h) => un(h, 0.5) ? { dit: "Une paire de bottes. Vides. Avec deux bouteilles dedans.", eau: 2, bien: true } : { dit: "Il y avait déjà quelqu’un qui regardait dessus.", bu: 2, blues: 1 } },
    { dit: "Passer la serpillière", fait: () => ({ dit: "Elles sont revenues. Avec des chaussettes, cette fois.", blues: -1 }) },
    { dit: "Suivre jusqu’au bout", fait: () => ({ dit: "Elles s’arrêtent devant votre oreiller. Les orteils tournés vers vous.", blues: 1, plus: { id: "lit", dans: 1 } }) } ] },
  { id: "mots", dessin: "mots", ou: "salon", des: 2, poids: 2, encore: true, texte: "Quelqu’un a écrit sur le mur, cette nuit. C’est votre écriture.", choix: [
    { dit: "Effacer", fait: () => ({ dit: "C’est revenu au matin. La faute était corrigée.", blues: 1 }) },
    { dit: "Répondre en dessous", fait: () => ({ dit: "Le lendemain, il y avait : « D’accord. » Et une bouteille.", eau: 1, bien: true }) },
    { dit: "Accuser Kévin", si: (a) => ici(a, "kevin"), fait: () => ({ dit: "Il a dit qu’il ne savait pas écrire à la main. C’est vrai.", de: { kevin: 1 } }) } ] },
  { id: "noir", dessin: "noir", ou: "salon", des: 2, poids: 2, encore: true, texte: "L’ampoule s’est éteinte. Comptez les respirations. Il y en a une de trop.", choix: [
    { dit: "Retenir son souffle", fait: () => ({ dit: "Tout le monde s’est tu. Sauf un.", blues: 1 }) },
    { dit: "La lampe", outil: "lampe", fait: () => ({ dit: "Personne. Mais l’ampoule était dévissée. Et encore chaude.", bien: true }) },
    { dit: "Dire bonne nuit", fait: (_, h) => un(h, 0.5) ? { dit: "On vous a répondu du plafond : « Bonne nuit. » C’était sincère.", blues: -1, bien: true } : { dit: "On vous a bordés. Tous en même temps.", bu: 1, blues: 1 } } ] },
  { id: "doigt", dessin: "dedans", ou: "salon", des: 2, si: (a) => a.vivres > 1, texte: "Dans les raviolis, il y a un doigt. Il montre la trappe.", choix: [
    { dit: "Regarder la trappe", fait: () => ({ dit: "Elle n’était pas bien fermée. Merci, le doigt.", bien: true }) },
    { dit: "Le retourner", fait: () => ({ dit: "Il montre votre lit, maintenant.", vivres: -1, plus: { id: "lit", dans: 1 } }) },
    { dit: "Faire réchauffer", fait: () => ({ dit: "Vous avez mangé autour. Sauf une personne.", malade: "b", bu: 1 }) } ] },
  { id: "photo", dessin: "voix", ou: "trappe", des: 3, texte: "On glisse une photo sous la trappe. C’est vous, cette nuit. Vous dormez.", choix: [
    { dit: "La retourner", fait: () => ({ dit: "Au dos : « Très réussie. J’en ai d’autres. »", blues: 1, plus: { id: "photo2", dans: 2 } }) },
    { dit: "L’accrocher", fait: () => ({ dit: "On y voit mieux le fond. Il y a quelqu’un derrière, qui sourit.", bu: 1 }) },
    { dit: "La renvoyer dédicacée", fait: () => ({ dit: "Elle est revenue encadrée. Avec du sel.", vivres: 1, bien: true }) } ] },
  { id: "photo2", dessin: "voix", ou: "trappe", des: 99, texte: "Une autre photo. L’abri est vide. Elle est datée de demain.", choix: [
    { dit: "Ne pas dormir", fait: () => ({ dit: "Vous êtes restés assis jusqu’au matin. La photo était floue.", blues: 2, bien: true }) },
    { dit: "Changer les meubles de place", outil: "hache", fait: () => ({ dit: "On ne vous a pas reconnus. On s’est excusé.", bien: true }) },
    { dit: "Prendre la pose", fait: () => ({ dit: "Flash. Il manque deux boîtes, et une minute.", vivres: -2, bu: 1 }) } ] },
  { id: "dessin", dessin: "coin", ou: "salon", des: 3, texte: "Un dessin d’enfant, dans le coin. C’est votre abri. Vu du coin.", choix: [
    { dit: "Le mettre au mur", fait: () => ({ dit: "Il y en a un nouveau chaque matin. Vous êtes de plus en plus ressemblants.", blues: -1, bien: true }) },
    { dit: "Compter les bonshommes", fait: () => ({ dit: "Il y en a un grand, sans visage, qui vous tient par les épaules.", blues: 1, plus: { id: "banc", dans: 1 } }) },
    { dit: "Laisser un crayon", fait: () => ({ dit: "Il a disparu. On a entendu tailler toute la nuit.", bu: 1 }) } ] },
  { id: "liste", dessin: "radio", ou: "salon", des: 3, si: (a) => peut(a, "radio"), texte: "La radio lit une liste de noms. Les vôtres sont au milieu.", choix: [
    { dit: "Éteindre", fait: () => ({ dit: "Elle a continué. Les piles étaient sur la table.", blues: 1 }) },
    { dit: "Répondre « présents »", fait: (_, h) => un(h, 0.5) ? { dit: "« Merci. Livraison devant la porte. » C’était de l’eau.", eau: 3, bien: true } : { dit: "« Merci. On arrive. »", bu: 1, plus: { id: "roue", dans: 1 } } } ] },
  { id: "sel", dessin: "voix", ou: "trappe", des: 3, poids: 3, texte: "C’est la dame du sel. Elle voudrait récupérer sa pince. Elle ne vous en veut pas.", choix: [
    { dit: "La lui rendre", fait: () => ({ dit: "On a entendu un clic. Elle a dit : « Vous êtes gentils. Je me souviendrai de vos têtes. »", blues: -1, bien: true, plus: { id: "sel2", dans: 3 } }) },
    { dit: "Dire qu’on ne l’a pas vue", fait: () => ({ dit: "« Elle est sous votre table. » Elle était sous votre table.", bu: 1, blues: 1 }) },
    { dit: "Avouer qu’on l’a mangée", fait: () => ({ dit: "Un silence. « Avec quoi ? »", vivres: 1, plus: { id: "sel2", dans: 2 } }) } ] },
  { id: "sel2", dessin: "voix", ou: "trappe", des: 99, texte: "Elle rapporte le sel. Celui qu’elle vous avait pris. Elle demande si elle peut attendre en bas.", choix: [
    { dit: "Prendre le sel par la fente", fait: () => ({ dit: "Un doigt est resté dans la fente. Il a dit au revoir tout seul.", vivres: 3, bien: true }) },
    { dit: "La poêle", outil: "poele", fait: () => ({ dit: "Bong. « Entre voisins ! » Elle a laissé le sac.", vivres: 2, eau: 1, bien: true }) },
    { dit: "La laisser attendre", fait: () => ({ dit: "Elle n’a touché à rien. Elle a juste tout regardé. De près.", bu: 2, blues: 1 }) } ] },
  { id: "dents", dessin: "dedans", ou: "salon", qui: "chat", des: 2, si: (a) => ici(a, "chat"), texte: "Le chat a rapporté un dentier. Il claque. À heure fixe.", choix: [
    { dit: "S’en servir de réveil", fait: () => ({ dit: "Très ponctuel. Il manque une dent, le mardi.", blues: -1, bien: true }) },
    { dit: "Le rendre à Mamie", si: (a) => ici(a, "mamie"), fait: () => ({ dit: "Ce n’est pas le sien. Elle a souri, pour prouver.", de: { mamie: 1 } }) },
    { dit: "Le jeter dehors", fait: () => ({ dit: "Il est revenu par le tuyau. Il avait mordu quelqu’un.", bu: 1 }) } ] },
];
/** What today brings: what was promised first, then what has not been seen for longest. */
export function tireFait(a: Abri, vus: Record<string, number>, h: () => number = Math.random): Fait {
  const p = a.file.findIndex((x) => x.jour <= a.jour);
  if (p >= 0) { const [x] = a.file.splice(p, 1), f = FAITS.find((q) => q.id === x.id)!; if (!f.si || f.si(a)) return f; }
  const l = FAITS.filter((f) => (f.des ?? 1) <= a.jour && (!f.si || f.si(a)) && !a.file.some((x) => x.id === f.id) && (f.encore ? a.vus[a.vus.length - 1] !== f.id && a.vus[a.vus.length - 2] !== f.id : !a.vus.includes(f.id)));
  const poids = l.map((f) => (f.poids ?? 1) / (1 + 0.7 * (vus[f.id] ?? 0)) / (a.vus.includes(f.id) ? 2.5 : 1));
  let r = h() * poids.reduce((x, y) => x + y, 0);
  for (const [i, w] of poids.entries()) if ((r -= w) <= 0) return l[i];
  return l[l.length - 1];
}
export const possible = (a: Abri, c: Choix) => (!c.outil || peut(a, c.outil)) && (!c.si || c.si(a));
/** It is so. Gives back who has changed, to be shown. */
export function applique(a: Abri, s: Suite) {
  (a.eau = Math.max(0, a.eau + (s.eau ?? 0))), (a.vivres = Math.max(0, a.vivres + (s.vivres ?? 0)));
  const b = (id: Id, n: number) => { const p = qui(a, id); if (p && !p.fin) p.blues = Math.max(0, Math.min(5, p.blues + n)); };
  if (s.blues) for (const p of la(a)) b(p.id, s.blues);
  for (const [id, n] of Object.entries(s.de ?? {})) b(id as Id, n!);
  if (s.casse && a.outils.includes(s.casse) && !a.casses.includes(s.casse)) a.casses.push(s.casse);
  if (s.repare) a.casses = [];
  if (s.gagne) a.outils.includes(s.gagne) ? (a.casses = a.casses.filter((k) => k !== s.gagne)) : a.outils.push(s.gagne);
  if (s.malade) { const p = qui(a, s.malade); if (p && !p.fin && !p.mal) p.mal = 1; }
  if (s.guerit) { const p = la(a).find((q) => q.mal > 0); if (p) p.mal = 0; }
  if (s.sort) { const p = qui(a, s.sort.id); if (p && !p.fin) p.dehors = a.jour + s.sort.n; }
  (a.armee += s.armee ?? 0), (a.poulain += s.poulain ?? 0), (a.glaces += s.glaces ?? 0);
  if (s.plus) a.file.push({ id: s.plus.id, jour: a.jour + s.plus.dans });
}
export { mange };
